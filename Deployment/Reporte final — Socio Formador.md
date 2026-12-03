<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Reporte final — Socio Formador/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Reporte final — Socio Formador</h1>

**Socio Formador:** Aurelio Guevara-Escobar

**Profesor:** Eduardo Daniel Juárez Pineda

**Miembros del equipo:**

| Integrante | Matrícula |
|:--|:--:|
| Jacob Espejel Guiza | A01712021 |
| Sebastian Osorio Arteaga | A01706119 |
| Ximena Pérez Escalante | A01751827 |
| Aron Cortez Villafuerte | A01666725 |
| Jose Eduardo Perez Abundiz | A01666860 |

</div>

---

## Índice

- **[1. Resumen ejecutivo](#1-resumen-ejecutivo)**
- **[2. Qué nos propusimos](#2-qué-nos-propusimos)**
- **[3. ¿Se cumplieron los objetivos?](#3-se-cumplieron-los-objetivos)**
  - [3.1 Los criterios de éxito](#31-los-criterios-de-éxito)
  - [3.2 Por qué no basta con cumplir los criterios](#32-por-qué-no-basta-con-cumplir-los-criterios)
  - [3.3 Detección de vacas delgadas](#33-detección-de-vacas-delgadas)
  - [3.4 Lo que predice el modelo contra lo que calificó el veterinario](#34-lo-que-predice-el-modelo-contra-lo-que-calificó-el-veterinario)
- **[4. Dónde funciona bien y dónde no](#4-dónde-funciona-bien-y-dónde-no)**
- **[5. Cómo lo hicimos](#5-cómo-lo-hicimos)**
  - [5.1 Cómo funciona el sistema](#51-cómo-funciona-el-sistema)
  - [5.2 Cómo se desarrolló](#52-cómo-se-desarrolló)
- **[6. Descripción del proceso](#6-descripción-del-proceso)**
- **[7. Recursos utilizados](#7-recursos-utilizados)**
- **[8. Cómo se va a usar](#8-cómo-se-va-a-usar)**
- **[9. Recomendaciones y trabajo futuro](#9-recomendaciones-y-trabajo-futuro)**
- **[10. Glosario](#10-glosario)**

---

# 1. Resumen ejecutivo

El proyecto cumple lo que acordamos en el Memorandum of understanding. Construimos un sistema que estima el Body Condition Score (BCS) de las vacas Holstein del CAETEC a partir de fotos traseras tomadas con el celular, y lo llevamos a una aplicación para Android e iOS que guarda el historial de cada vaca por su arete.

Medimos el sistema con las 66 vacas calificadas por el equipo veterinario, siempre evaluando a cada vaca con un modelo que nunca la había visto. Estos son los resultados principales:

| Indicador | Resultado | Qué significa |
|----|----|----|
| Vacas dentro de ±0.50 del BCS veterinario | **98 %** | La meta era 75 %. Solo 1 de cada 50 vacas queda a más de medio punto. |
| Vacas dentro de ±0.25 del BCS veterinario | **86 %** | La meta era 50 %. Casi 9 de cada 10 vacas quedan a un cuarto de punto o menos. |
| Error promedio por vaca | **0.20 puntos** | Menos de un paso de la escala (0.25). |
| Vacas delgadas (BCS de 2.75 o menos) que detecta la alerta | **77 %** | De cada 10 vacas delgadas, la aplicación avisa de casi 8. |

El sistema es una herramienta de apoyo para el seguimiento de la condición corporal y no sustituye la valoración del veterinario.

# 2. Qué nos propusimos

El objetivo de negocio fue estimar el BCS de vacas Holstein con fotos de la parte trasera tomadas con un iPhone, y entregar un prototipo de aplicación que asocie cada estimación con el Cow ID de la vaca (*Business Understanding*, `Business Understanding/Business Understanding.md`, secciones 1 y 3.1).

En el Memorandum of understanding (`Business Understanding/Memorandum of understanding.md`, sección 3) acordamos dos criterios de éxito, medidos contra la calificación del equipo veterinario:

1. Al menos 75 % de las estimaciones dentro de ±0.50 puntos de BCS.
2. Al menos 50 % de las estimaciones dentro de ±0.25 puntos de BCS.

El objetivo de minería de datos traduce esto al modelo: estimar el BCS de cada vaca como un valor continuo y redondearlo a pasos de 0.25 para mostrarlo, usando fotos de la región pélvica vista desde atrás (*Business Understanding*, secciones 10 y 11). Los dos criterios se miden por vaca, no por foto, porque en el rancho se califica al animal.

# 3. ¿Se cumplieron los objetivos?

## 3.1 Los criterios de éxito

Sí. El modelo final cumple los dos criterios con margen amplio. Lo medimos tal como va a funcionar en la aplicación: el detector localiza la grupa en cada foto de forma automática, sin cajas anotadas a mano.

| Criterio | Meta | Constante 3.00 (línea base) | Modelo final | ¿Cumple? |
|----|----|----|----|----|
| Vacas dentro de ±0.50 | Al menos 75 % | 89 % | **98 %** | Sí |
| Vacas dentro de ±0.25 | Al menos 50 % | 59 % | **86 %** | Sí |
| Error promedio por vaca | Menor que el de la constante | 0.32 | **0.20** | Sí |

*Tabla 1. Resultados por vaca sobre las 66 vacas (Evaluate Results, `Evaluation/Evaluate Results.md`, Tabla 1).*

## 3.2 Por qué no basta con cumplir los criterios

Al revisar los criterios encontramos una limitación. En el CAETEC casi todas las vacas están entre 2.50 y 3.50, y la mediana es 3.00. Una predicción constante de BCS 3.00 para todas las vacas, sin usar la imagen, deja 89 % de las vacas dentro de ±0.50 y 59 % dentro de ±0.25. Es decir, cumple por sí sola los dos criterios del Memorandum of understanding.

Por eso usamos esa predicción, la constante 3.00, como línea base: el desempeño mínimo que un modelo debe superar para demostrar que extrae información útil de la imagen. El modelo final la supera con claridad: su error promedio es de 0.20 puntos contra 0.32 de la constante, 38 % menos. La diferencia es estadísticamente significativa: el intervalo de confianza de 95 % del error del modelo va de 0.17 a 0.24, completamente por debajo de 0.32 (*Evaluate Results*, sección 3, "Resultado frente a los criterios").

## 3.3 Detección de vacas delgadas

Para el manejo del hato, lo más útil es encontrar a tiempo a las vacas que están perdiendo condición. Por eso la aplicación tiene una **alerta de vaca delgada**, que se activa cuando el BCS estimado es de 2.90 o menos.

De las 66 vacas, 26 tienen BCS de 2.75 o menos. Con el sistema completo, la alerta marca a 77 % de esas vacas delgadas, y de las vacas que marca, 81 % sí están delgadas. Además, el modelo ordena muy bien a las vacas delgadas antes que a las demás, con un AUC de 0.92, donde 1 es una separación perfecta y 0.5 equivale a una clasificación al azar (*Evaluate Results*, sección 3, "Dónde falla el modelo" y Tabla 2).

## 3.4 Lo que predice el modelo contra lo que calificó el veterinario

En la Figura 1 cada punto es una vaca. En el eje horizontal está el BCS que dio el veterinario y en el vertical el que estimó el modelo. Si el modelo fuera perfecto, todos los puntos estarían sobre la diagonal. La franja sombreada marca la tolerancia de ±0.25.

<img src="../Evaluation/media/Evaluate%20Results/media/image5.png" style="width:4.70254in;height:4.37822in" />

*Figura 1. BCS estimado contra BCS veterinario, una vaca por punto (Evaluate Results, Figura 3).*

La mayoría de las vacas cae dentro de la franja. Ninguna vaca queda a más de dos pasos (0.50) de su calificación: 26 aciertan el nivel exacto, 32 quedan a un paso y 8 a dos pasos (*Evaluate Results*, sección 3, "Valor predicho contra valor real").

# 4. Dónde funciona bien y dónde no

El modelo es más confiable en el rango donde está la mayoría del hato:

- **Entre 2.75 y 3.25**, el error promedio está entre 0.13 y 0.16 puntos.
- **En 3.50**, el error sube a 0.38. El modelo tiende a estimar estas vacas como 3.00 o 3.25.
- **En los extremos** hay muy pocas vacas: solo una de 2.25, y ninguna por debajo de 2.25 ni por arriba de 3.75.

La causa es la distribución de los datos: con pocos ejemplos en los extremos de la escala, el modelo tiende a acercar sus estimaciones al centro. En la práctica, el sistema separa bien a una vaca delgada de una en buena condición, pero distingue con menos precisión entre una vaca de 3.50 y una de 3.75. Tampoco debe usarse en vacas que a simple vista estén muy delgadas o muy gordas, fuera del rango de 2.25 a 3.75, porque no tenemos evidencia de cómo se comporta ahí (*Evaluate Results*, sección 3, "Dónde falla el modelo").

# 5. Cómo lo hicimos

## 5.1 Cómo funciona el sistema

El sistema reproduce el criterio de la evaluación visual del BCS desde atrás. Analiza solo la región pélvica, donde se observan los ganchos, los isquiones, el ligamento sacro y la base de la cola, y descarta el resto de la imagen.

```mermaid
flowchart LR
    A["3 fotos traseras"] --> B["Detección y recorte<br>de la grupa (YOLO)"]
    B --> C["Extracción de<br>características (DINOv2)"]
    C --> D["Estimación del BCS<br>por foto (regresión ridge)"]
    D --> E["Promedio por vaca<br>y calibración"]
    E --> F["BCS en pasos de 0.25<br>y alerta de vaca delgada"]
```

1. **Detección de la grupa.** Un modelo de detección de objetos (YOLO), entrenado con las fotos del CAETEC anotadas por el equipo, localiza a la vaca y su grupa y recorta esa región. Si no identifica la grupa con una confianza mínima, la foto se rechaza y la aplicación pide repetirla.
2. **Extracción de características.** DINOv2 es una red neuronal preentrenada sobre millones de imágenes. Convierte el recorte en 768 valores numéricos que describen la forma y la textura de la región. La red se usa congelada, es decir, sin reentrenarla con nuestras vacas.
3. **Estimación del BCS.** Una regresión ridge, un modelo lineal con una penalización que limita el peso de cada variable, se ajustó con las calificaciones del equipo veterinario y convierte esos 768 valores en un BCS. Elegimos un modelo lineal porque, con 66 vacas, los modelos con más parámetros presentaron sobreajuste: reproducían bien las vacas de entrenamiento, pero fallaban con vacas nuevas.
4. **Promedio y calibración.** El BCS de la vaca es el promedio de sus fotos. Después se aplica una calibración lineal que corrige la tendencia del modelo a acercar los valores extremos al centro de la escala. El resultado se redondea a pasos de 0.25, y la alerta de vaca delgada se activa cuando el valor calibrado es de 2.90 o menos.

El detalle de cada paso está en *02. Descripción del modelo final BCS* (`Modeling/Modelo Dinov2 + Ridge/02. Descripción del modelo final BCS.md`).

## 5.2 Cómo se desarrolló

El proyecto siguió la metodología CRISP-DM, que organiza un proyecto de ciencia de datos en seis fases: comprensión del negocio, comprensión de los datos, preparación de los datos, modelado, evaluación e implementación.

**Definición del problema y de los datos.** Con usted definimos el objetivo, los criterios de éxito y las condiciones de captura. Al analizar los datos, las fotos de la primera visita al CAETEC resultaron insuficientes en cantidad, calidad y encuadre, y muchas no tenían el arete asociado. Por eso el dataset se construyó con la segunda visita (14 de octubre), cuyas fotos calificó el equipo veterinario. La depuración llevó de 403 fotos a 335 fotos de 66 vacas. Se excluyeron:

- copias exactas;
- fotos de vacas sin calificación;
- fotos asociadas a dos vacas distintas;
- una vaca con calificaciones contradictorias.

Todas las exclusiones quedaron documentadas, y los originales se conservaron (*Review Process*, `Evaluation/Review Process.md`, secciones 2.2 y 2.3).

**Enfoque en la región anatómica relevante.** Los primeros modelos usaban la imagen completa y no lograron superar a la constante 3.00 (línea base). Es probable que el fondo del corral introdujera información irrelevante. Por eso anotamos la grupa en cada foto, con el criterio que definió el agrónomo, y entrenamos el detector que la recorta de forma automática. Con el recorte de la grupa el error bajó, y los primeros modelos que superaron a la constante trabajaban sobre ese recorte (*Evaluate Results*, sección 3, "Hallazgos nuevos").

**Selección del modelo.** Probamos seis enfoques: redes convolucionales ajustadas con nuestras fotos, salidas de clasificación, de regresión y ordinales, y modelos sobre DINOv2. Con solo 66 vacas, los modelos más complejos presentaron sobreajuste. El mejor resultado fue el del enfoque más sencillo: DINOv2 congelado como extractor de características y una regresión ridge (*Review Process*, sección 2.4).

**Evaluación e implementación.** Comparamos los seis enfoques con el mismo protocolo, la validación cruzada por vaca. Las 66 vacas se dividen en cinco grupos, y cada grupo se evalúa con un modelo entrenado solo con los otros cuatro, de modo que ninguna vaca se evalúa con un modelo que la vio durante el entrenamiento. El procedimiento se repitió 10 veces con distintas asignaciones de vacas. El modelo final fue el mejor en todas las métricas (*Evaluate Results*, Tabla 2), se aprobó y se integró a las aplicaciones para Android e iOS. En una primera prueba con 8 vacas que no participaron en el desarrollo, calificadas por el agrónomo, la aplicación coincidió exactamente con su calificación en varias de ellas.

# 6. Descripción del proceso

**Business Understanding.** Se definieron el objetivo, las diez preguntas de negocio, los criterios de éxito acordados con el socio formador, el inventario de recursos, las condiciones óptimas de captura y el objetivo de minería de datos. La fase fijó desde el inicio que el sistema es de apoyo y no sustituye al veterinario. Su principal debilidad fue que el plan de trabajo solo cubría Business Understanding y Data Understanding (*Review Process*, sección 2.1).

**Data Understanding.** Se hizo en dos momentos. Primero con la primera visita al CAETEC, que resultó insuficiente en cantidad, calidad, encuadre y Cow ID. Después, los reportes se rehicieron con la segunda visita (14 de octubre), que es la base del proyecto. El análisis encontró:

- 403 fotos frente a 83 registros de 69 animales;
- siete animales con dos BCS distintos;
- nombres de archivo repetidos;
- una distribución desbalanceada, con un solo registro en 2.25.

También encontró que la constante 3.00 ya cumplía los umbrales de negocio. Ese hallazgo, confirmado en Evaluation, cambió la forma de juzgar los modelos (*Review Process*, sección 2.2).

**Data Preparation.** El dataset se depuró de forma trazable: 403 fotos → 386 en 77 carpetas por vaca → 377 sin copias exactas → 348 de 67 vacas → **335 fotos de 66 vacas**. Las exclusiones fueron:

- 23 fotos de vacas sin BCS;
- 6 fotos compartidas entre dos vacas;
- 9 copias exactas;
- 13 fotos de la vaca 1510, por conflicto entre calificaciones.

El procesamiento incluyó:

- corrección de orientación EXIF;
- conversión a JPEG RGB;
- redimensionamiento a 1024 píxeles en el lado mayor;
- huellas SHA-256;
- manifiestos que ligan archivo original, copia, vaca y etiqueta.

Para los enfoques con cajas se anotaron las clases vaca (*cow*) y grupa (*ass*) en Roboflow. Se excluyeron IMG_0633 a IMG_0636, que en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75), y quedaron 331 fotos. No se integró el dataset de Huang, así que no hubo Merge Data (*Review Process*, sección 2.3; *Select Data*, `Data Preparation/doc compartida entre modelos/Select Data.md`).

**Modeling.** Se construyeron seis modelos, en este orden de desarrollo. Las cifras de la última columna son las de cada documento de Modeling, medidas con protocolos distintos. La comparación justa está en *Evaluate Results*, Tabla 2.

| Modelo | Técnica | Partición | Resultado en su propia evaluación |
|----|----|----|----|
| Modelo sin cajas | ResNet18 con la foto completa, clasificación de 7 clases | Fija 46/10/10 | MAE por vaca de 0.450 en prueba, contra 0.325 de la constante: sobreajuste |
| Modelo con cajas | YOLO26 + EfficientNet-B0 sobre la grupa, clasificación | Fija 46/10/10 | No superó a la constante en validación, ni con cajas anotadas |
| Modelo con cajas de regresión | YOLO26 + EfficientNet-B0, regresión | Fija 46/10/10 | Prometedor en validación; en prueba, cerca del doble del error de la constante |
| Modelo ordinal | EfficientNet-B0 + CORAL | Validación cruzada sobre 56 vacas y prueba con 10 | Primero en superar a la constante (MAE de 0.250 contra 0.317) |
| Candidato DINOv2 + LDL | DINOv2 + red de 128 neuronas con *Label Distribution Learning* | Fija 46/10/10 | Mejor que los anteriores en las 36 fotos de validación; ventaja que desapareció con las 66 vacas |
| Modelo final | YOLO26n + DINOv2-S + regresión ridge + calibración | Validación cruzada 5 × 10 sobre 66 vacas | MAE por vaca de 0.196 |

*Fuente: Review Process, sección 2.4.*

Después del modelo sin cajas, el equipo desarrolló en paralelo las tres líneas con cajas. El candidato DINOv2 + LDL se hizo al mismo tiempo que el modelo ordinal.

**Evaluation.** Se volvieron a medir los seis modelos con el mismo protocolo (sección 5.2), se revisó el proceso y se evaluaron seis acciones posibles (*Determine Next Steps*, `Evaluation/Determine Next Steps.md`, sección 1). Se eligió la acción 1, aprobar la versión 1.0 y pasar a Deployment, por tres razones:

- era la única que ya cumplía los criterios;
- las acciones 2 a 4 ya se habían probado sin mejora;
- ampliar el dataset no era viable antes del fin del semestre.

**Deployment.** El modelo se integró en un servicio de inferencia en la nube, consumido por las aplicaciones para iOS y Android (sección 8). El modelo final se probó con la aplicación en las 8 vacas sin BCS veterinario que calificó el agrónomo que apoyó al equipo, y que no se usaron para entrenar ni evaluar. En varias de ellas la aplicación dio el mismo BCS. No se registraron cifras, así que es una comprobación inicial y no una medición del error (*Review Process*, sección 6.1). El 28 de noviembre también se probó la aplicación en el CAETEC (sección 8).

# 7. Recursos utilizados

La tabla compara los recursos del *Inventario de recursos* de *Business Understanding* (sección 5), con los que contábamos al inicio, con los que realmente se usaron.

| Tipo | Inventario de recursos (inicio del proyecto) | Recursos utilizados |
|----|----|----|
| Expertos | Socio formador, profesores del curso y personal del CAETEC | Los mismos, más el equipo veterinario que calificó las fotos y un agrónomo que definió el criterio de anotación de la grupa y revisó las anotaciones |
| Datos | 196 imágenes de la primera visita, BCS asignado por expertos, CSVs de DeLaval y un dataset externo | Fotos de la segunda visita con su BCS veterinario (335 fotos de 66 vacas tras la depuración). Los CSVs de DeLaval y el dataset externo no se usaron |
| Hardware | iPhones con sensor LiDAR, 5 computadoras y sensores del CAETEC | iPhones (solo imágenes RGB) y las computadoras del equipo; el modelo corre en CPU |
| Software | Python, Colab, Kaggle, PyTorch, TensorFlow/Keras, timm, scikit-learn, Ultralytics, Roboflow y Swift | Los mismos, más Kotlin para la aplicación de Android |
| Infraestructura en la nube | No contemplada | Railway, en su capa gratuita, y AWS Lambda en AWS Academy Learner Lab, sin costo |

| Etapa | Horas planeadas | Horas invertidas |
|----|--:|--:|
| Business Understanding | 31.8 | 26.7 |
| Data Understanding | 38.0 | 8.4 |
| Data Preparation | 28.5 | 17.6 |
| Modeling | 75.6 | 50.2 |
| Evaluation | 7.4 | 6.7 |
| Deployment | 8.9 | 7.8 |
| Aplicación (backend, Android e iOS) | 107.4 | 102.9 |
| Big Data (reto de datos del curso) | 31.7 | 13.2 |
| **Total** | **329.3** | **233.3** |

# 8. Cómo se va a usar

El modelo final ya está integrado en la aplicación, disponible para **Android e iOS**. El uso es así:

1. El usuario entra a su rancho y elige la vaca por su arete.
2. Abre la cámara desde la aplicación y toma **tres fotos traseras** de la vaca.
3. Las fotos se envían a un servicio en la nube que localiza la grupa en cada foto, estima el BCS y promedia las tres.
4. La aplicación muestra el **BCS redondeado a 0.25** y, si corresponde, la **alerta de vaca delgada**. Si una foto no sirve porque no se encuentra la grupa, la aplicación avisa que se rechazó y pide tomarla de nuevo.
5. El resultado queda guardado en el **historial de la vaca**, con la fecha, para seguir su condición a lo largo de la lactancia.

Como acordamos con usted, la aplicación no se publica en App Store ni en Play Store. Si el proyecto continúa, nosotros la instalamos en sus dispositivos desde nuestras computadoras, con Xcode para iPhone y con Android Studio para Android. Además, el archivo de instalación para Android (APK) quedará disponible en una página web. Mientras el proyecto sea una prueba de concepto, el sistema se queda en los servicios gratuitos que usa hoy; si se decide escalar, lo migraremos a otra infraestructura o a una cuenta suya (*Deployment Plan*, secciones 3 y 7).

Al aprobar el modelo fijamos cuatro condiciones de uso, para que la estimación sea tan confiable como en nuestras pruebas (*Evaluate Results*, sección 4). La aplicación ya cumple tres:

- **Pide varias fotos de la misma vaca**, porque el error se midió promediando fotos y una sola foto tiene más variación.
- **Rechaza las fotos donde no encuentra la grupa** con suficiente seguridad y pide repetirlas.
- **Indica que el resultado es de apoyo** y no un diagnóstico veterinario.
- **Mostrar el rango de ±0.25 y no solo el número**, porque el error promedio es casi un paso de la escala. Esta condición falta: la versión actual de la aplicación muestra solo el BCS redondeado. Mientras no se agregue, conviene leer cada resultado como «este BCS, un cuarto de punto arriba o abajo».

Las fotos deben tomarse en las condiciones que definimos al inicio (*Business Understanding*, sección 6): vista trasera, región pélvica completa y sin obstáculos, buena luz, sin movimiento y con una sola vaca en primer plano.

Ya hicimos una primera prueba con la aplicación en 8 vacas que no se usaron para entrenar ni evaluar el modelo y que calificó el agrónomo. En varias de ellas la aplicación dio exactamente el mismo BCS. No registramos las cifras, así que es una comprobación inicial y no una medición del error (*Review Process*, sección 6.1).

El sábado 28 de noviembre de 2026 visitamos el CAETEC y usamos la aplicación con vacas del hato. La aplicación funcionó como esperábamos. Una de las vacas fotografiadas estaba en nuestro dataset. La Dra. Guadalupe López Rendón, del CAETEC, nos comentó que esa vaca se había enfermado y había bajado de condición corporal, aunque no conocía su BCS exacto. La aplicación le dio un BCS menor que el que tenía registrado en el dataset. Es un solo caso y sin una calificación de referencia, así que no mide el error del modelo, pero el cambio va en la misma dirección que lo que observó la Dra. López Rendón.

# 9. Recomendaciones y trabajo futuro

1. **Registrar los resultados en el uso diario.** Guardar junto a cada estimación de la aplicación la calificación del veterinario cuando la haya. Con eso se puede medir el error en condiciones reales y detectar a tiempo si el modelo empieza a fallar.
2. **Fotografiar más vacas en los extremos.** El modelo mejora donde tiene ejemplos. Conviene juntar vacas de 2.50 o menos y de 3.50 o más, que hoy son pocas, para reducir el error en esos niveles.
3. **Relacionar el BCS con la producción.** Con el historial de BCS por vaca y los registros de producción del CAETEC, un proyecto nuevo podría estudiar la relación entre la condición corporal, la calidad de la leche, la producción y la rentabilidad.

# 10. Glosario

- **BCS por vaca:** el BCS que estima el sistema para una vaca, promediando sus fotos. Todas las cifras del reporte son por vaca.
- **Error promedio (MAE):** cuántos puntos de BCS se equivoca el modelo en promedio, sin importar si estima de más o de menos.
- **Constante 3.00 (línea base):** predicción constante de BCS 3.00 para todas las vacas, sin usar la imagen. Es el desempeño mínimo que un modelo debe superar.
- **Validación cruzada por vaca:** la prueba en que las vacas se dividen en grupos y cada grupo se evalúa con un modelo que no lo vio al entrenar.
- **Alerta de vaca delgada:** aviso de la aplicación cuando el BCS estimado es de 2.90 o menos.
- **Grupa:** la región pélvica vista desde atrás, que el sistema recorta de cada foto para estimar el BCS.
