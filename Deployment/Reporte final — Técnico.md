<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Reporte final — Técnico/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Reporte final — Técnico</h1>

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
- **[2. Reportes del proyecto y su audiencia](#2-reportes-del-proyecto-y-su-audiencia)**
- **[3. Objetivos y criterios de éxito](#3-objetivos-y-criterios-de-éxito)**
- **[4. Nivel de logro de los objetivos de minería de datos](#4-nivel-de-logro-de-los-objetivos-de-minería-de-datos)**
  - [4.1 Protocolo de evaluación](#41-protocolo-de-evaluación)
  - [4.2 Resultado frente a los criterios](#42-resultado-frente-a-los-criterios)
  - [4.3 Comparación de los modelos](#43-comparación-de-los-modelos)
  - [4.4 Validez de los resultados](#44-validez-de-los-resultados)
  - [4.5 Comportamiento del modelo final](#45-comportamiento-del-modelo-final)
- **[5. Descripción del proceso](#5-descripción-del-proceso)**
- **[6. Explicación del modelo final](#6-explicación-del-modelo-final)**
- **[7. Recursos y costos](#7-recursos-y-costos)**
- **[8. Desviaciones del plan original](#8-desviaciones-del-plan-original)**
- **[9. Plan de implementación](#9-plan-de-implementación)**
- **[10. Lecciones aprendidas](#10-lecciones-aprendidas)**
- **[11. Recomendaciones de trabajo futuro](#11-recomendaciones-de-trabajo-futuro)**
- **[Referencias](#referencias)**

---

# 1. Resumen ejecutivo

El proyecto estima el Body Condition Score (BCS) de vacas Holstein del CAETEC a partir de fotos traseras tomadas con iPhone. Siguió las seis fases de CRISP-DM \[1\] y terminó con un modelo aprobado y una aplicación para Android e iOS que guarda el historial por Cow ID.

El modelo final, versión 1.0, tiene cuatro componentes:

- un detector YOLO26n entrenado por el equipo, que localiza la grupa;
- DINOv2-S congelado \[2\] como extractor de características;
- una regresión ridge con α = 100 \[3\];
- una calibración lineal.

Con validación cruzada por vaca sobre las 66 vacas (5 pliegues × 10 repeticiones), el sistema completo obtiene:

- 98 % de las vacas dentro de ±0.50 y 86 % dentro de ±0.25, frente a las metas de 75 % y 50 % del *Memorandum of understanding*;
- un MAE por vaca de 0.196, contra 0.318 de la constante 3.00 (línea base);
- un RMSE de 0.250;
- un QWK de 0.73.

Es el mejor de los seis enfoques en todas las métricas cuando se miden con el mismo protocolo (*Evaluate Results*, `Evaluation/Evaluate Results.md`, Tablas 1 y 2).

El objetivo de minería de datos se cumple. El objetivo de negocio también se cumple dentro del alcance acordado: están el modelo, la aplicación, el dataset y la documentación. Las preguntas de negocio sobre producción y ganancias quedan fuera, porque no hubo datos de producción por vaca. La principal limitación es que toda la evidencia viene de las mismas 66 vacas, de un solo hato y de una sola visita.

# 2. Reportes del proyecto y su audiencia

El proyecto tiene dos audiencias con necesidades distintas. Por eso se identificaron estos reportes:

| Reporte | Audiencia | Propósito | Contenido |
|----|----|----|----|
| *Reporte final — Técnico* (este documento) | Profesores del curso | Mostrar cómo se cumplieron los objetivos de negocio y de minería de datos, con la evidencia y el método | Protocolo de evaluación, métricas completas, validez, explicación del modelo, proceso por fase, desviaciones, implementación y trabajo futuro |
| [*Reporte final — Socio Formador*](Reporte%20final%20%E2%80%94%20Socio%20Formador.md) | Socio formador (zootecnista, con nociones de aprendizaje automático) | Decir si se cumplió lo acordado y cómo se usa el sistema | Criterios del MoU, las cuatro cifras principales explicadas en términos del rancho, dónde funciona el modelo, uso de la aplicación y recomendaciones |
| Documentación CRISP-DM por fase | Profesores y equipo | Registrar cada tarea de la metodología | Los documentos de las carpetas `Business Understanding/` a `Deployment/` |
| [`README.md`](../README.md) | Cualquier lector del repositorio | Índice de la documentación | Liga a cada documento, ordenados por fase |
| Repositorio `Vacones/Modelos_BCS` | Profesores y quien mantenga el modelo | Reproducir los resultados | Código de cada modelo y de la comparación con un mismo protocolo |

**Criterios para elegir los hallazgos.** Este reporte incluye los hallazgos que sostienen o limitan la conclusión sobre los objetivos:

- el resultado frente a cada criterio;
- la comparación justa entre modelos;
- la evidencia de que el resultado no es optimista;
- el comportamiento por nivel de BCS;
- las decisiones que cambiaron el plan.

Las cifras de los documentos de Modeling no se repiten, porque cada modelo usó un protocolo distinto y no se pueden comparar entre sí. La comparación se toma de *Evaluate Results*, que midió todos los modelos de la misma forma. El reporte del socio formador conserva solo los criterios del MoU, el MAE, la alerta de vaca delgada y la gráfica de valor predicho contra valor real. Esas cifras responden directamente a lo acordado y se pueden explicar sin términos técnicos.

# 3. Objetivos y criterios de éxito

**Objetivo de negocio.** Estimar el BCS de vacas Holstein (*Business Understanding*, `Business Understanding/Business Understanding.md`, sección 3.1) con fotos traseras de iPhone, e integrarlo en un prototipo de aplicación que asocie cada estimación con el Cow ID. La aplicación es una herramienta de apoyo y no sustituye la valoración veterinaria (*Memorandum of understanding*, `Business Understanding/Memorandum of understanding.md`, secciones 3 y 4). El MoU compromete cuatro entregables:

- el modelo y sus resultados;
- el prototipo de aplicación;
- el dataset organizado;
- la documentación.

**Objetivo de minería de datos.** Estimar el BCS como un valor continuo entre 1.00 y 5.00, redondeado a incrementos de 0.25 para su presentación, a partir de imágenes traseras con la región pélvica visible (*Business Understanding*, sección 10).

**Criterios de éxito.** Son los mismos en el MoU, sección 3, y en *Business Understanding*, secciones 4 y 11:

| Criterio | Métrica | Meta |
|----|----|----|
| Precisión | Porcentaje de vacas dentro de ±0.50 del BCS veterinario | Al menos 75 % |
| Precisión estricta | Porcentaje de vacas dentro de ±0.25 del BCS veterinario | Al menos 50 % |

**Traducción a métricas.** Los criterios se evalúan **por vaca**: la predicción de una vaca es el promedio de sus fotos, porque el rancho califica animales y no fotos. Para el acierto, la predicción se redondea al cuarto de punto más cercano, como la mostrará la aplicación.

**Comprobación adicional.** Al revisar los criterios, el equipo encontró que la constante 3.00 los cumple sin usar la imagen: 89 % dentro de ±0.50 y 59 % dentro de ±0.25. Esto pasa porque casi todas las vacas del CAETEC están entre 2.50 y 3.50. Por eso se agregó una comprobación que no forma parte de los criterios del MoU: el MAE por vaca del modelo debe ser menor que el de la constante, con un intervalo de confianza del 95 % que lo confirme (*Evaluate Results*, sección 2).

# 4. Nivel de logro de los objetivos de minería de datos

## 4.1 Protocolo de evaluación

Todos los modelos se midieron con el mismo esquema de validación cruzada agrupada por vaca, sobre las 66 vacas y 331 fotos del dataset aprobado para los enfoques con cajas (*Evaluate Results*, sección 3, "Cómo comparamos los modelos"):

1. Las 66 vacas se dividen en 5 pliegues, con todas las fotos de una vaca en el mismo pliegue. Así se evita el *data leakage*.
2. Dentro del entrenamiento de cada pliegue, 20 % de las vacas forma un conjunto de validación, que solo se usa para la parada temprana o para elegir el checkpoint.
3. La validación cruzada se repite 10 veces, cada repetición con otra asignación de vacas a pliegues. Todos los modelos usan las mismas particiones, así que las diferencias entre modelos son pareadas.
4. Cada métrica se calcula en cada repetición y se reporta el promedio de las 10.

Se dejó de usar la partición fija 46/10/10 por dos razones. Con 10 vacas, una sola vaca mueve el acierto 10 puntos. Además, las vacas de prueba ya se habían consultado durante el desarrollo de los primeros modelos.

## 4.2 Resultado frente a los criterios

| Criterio | Meta | Constante 3.00 | Modelo final (sistema completo) | Cumple |
|----|----|----|----|----|
| Vacas dentro de ±0.50 | Al menos 75 % | 89 % | 98 % | Sí |
| Vacas dentro de ±0.25 | Al menos 50 % | 59 % | 86 % | Sí |
| MAE por vaca | Menor que la constante (comprobación adicional) | 0.318 | 0.196 | Sí |

*Tabla 1. Criterios de éxito por vaca con el sistema completo (Evaluate Results, Tabla 1).*

El sistema completo se mide con el detector buscando la grupa en cada foto, no con las cajas anotadas, porque así funcionará en la aplicación. El modelo cumple los dos criterios del MoU con un margen de 23 y 36 puntos porcentuales, y supera a la constante con un MAE 38 % menor.

## 4.3 Comparación de los modelos

La Tabla 2 resume la comparación de *Evaluate Results*, Tabla 2. Los modelos están ordenados de menor a mayor MAE.

| Modelo | MAE | RMSE | R² | ±0.25 | ±0.50 | QWK | F1 vaca delgada | AUC vaca delgada | Pendiente |
|----|----|----|----|----|----|----|----|----|----|
| Modelo final con detector (sistema completo) | **0.196** | **0.250** | **0.60** | 86 % | **98 %** | **0.73** | 0.77 | 0.92 | **0.59** |
| Modelo final DINOv2-S + ridge (cajas anotadas) | 0.199 | 0.251 | **0.60** | **87 %** | **98 %** | **0.73** | **0.79** | **0.93** | **0.59** |
| YOLO + DINOv2, LDL con 2 vistas | 0.226 | 0.286 | 0.48 | 81 % | 97 % | 0.60 | 0.65 | 0.84 | 0.43 |
| YOLO + EfficientNet-B0, regresión | 0.282 | 0.349 | 0.22 | 68 % | 93 % | 0.45 | 0.59 | 0.74 | 0.35 |
| YOLO + EfficientNet-B0, CORAL | 0.296 | 0.359 | 0.18 | 67 % | 92 % | 0.36 | 0.43 | 0.70 | 0.26 |
| YOLO + EfficientNet-B0, clasificación | 0.328 | 0.406 | -0.05 | 64 % | 88 % | 0.37 | 0.39 | 0.65 | 0.32 |
| ResNet18, foto completa | 0.354 | 0.454 | -0.32 | 60 % | 82 % | 0.19 | 0.46 | 0.60 | 0.15 |
| Constante 3.00 (línea base) | 0.318 | 0.396 | 0.00 | 59 % | 89 % | 0.00 | 0.00 | 0.50 | 0.00 |

*Tabla 2. Métricas por vaca, promedio de 10 repeticiones de validación cruzada sobre las 66 vacas. MAE y RMSE en puntos de BCS. Vaca delgada: BCS de 2.75 o menos. En negritas el mejor valor de cada columna. La tabla completa, con exactitud, precisión, recall y F1 por nivel, está en Evaluate Results, Tabla 2.*

Cuatro observaciones salen de la tabla:

1. **El modelo final es el mejor en todas las columnas**, con cajas anotadas o con el detector. Las dos filas dan prácticamente lo mismo, así que el detector no agrega error. Es también el único modelo que llega a la referencia de RMSE de 0.25, que pidió el socio formador como equivalente del margen de ±0.25.
2. **Cumplir los criterios del MoU no separa a los modelos.** La constante cumple ambos y la clasificación con EfficientNet-B0 cumple ±0.50 con 88 %. Las métricas que sí separan a los modelos que aprendieron de la imagen son las que valen 0 o casi 0 para la constante: QWK, R², F1 y la pendiente.
3. **La clasificación con EfficientNet-B0 y ResNet18 tienen R² negativo.** Su QWK es mayor que 0, así que aprendieron algo de la imagen, pero cuando fallan lo hacen por mucho.
4. **El segundo lugar, DINOv2 + LDL, usa el mismo extractor.** La diferencia está en la salida: una red de 128 neuronas se sobreajusta más que la regresión ridge con 66 vacas.

Tampoco mejoraron al modelo final las variantes probadas con el mismo protocolo (*Evaluate Results*, sección 3):

- DINOv2-B dio un MAE de 0.225 a 0.256;
- combinar DINOv2 con EfficientNet dio 0.213;
- agregar 3,000 fotos del dataset de Huang empeoró el error con cualquier peso.

<img src="../Evaluation/media/Evaluate%20Results/media/image4.png" style="width:6.29921in;height:4.56693in" />

*Figura 1. RMSE por vaca de cada modelo. El punto es el promedio de las 10 repeticiones y la línea va de la repetición con menor RMSE a la de mayor. La línea punteada es la referencia de 0.25 (Evaluate Results, Figura 1).*

## 4.4 Validez de los resultados

Con 66 vacas, el riesgo principal es reportar un error optimista. Pasa cuando la configuración se elige con las mismas vacas con que después se reporta el error \[4\]. Se hicieron cuatro comprobaciones (*Evaluate Results*, sección 3, "Resultado frente a los criterios" y "Validez de los resultados"):

1. **Intervalo de confianza.** Con las cajas anotadas, el intervalo del 95 % del MAE del modelo va de 0.173 a 0.241. Queda completamente por debajo del 0.318 de la constante.
2. **Selección anidada.** El 0.196 es un poco optimista, porque algunas decisiones, como fijar α = 100, se tomaron después de ver el resultado de las 66 vacas. Cuando α se elige solo con las vacas de entrenamiento de cada pliegue (validación cruzada interna), el MAE sube a 0.205. Ningún criterio cambia. *Review Process* (`Evaluation/Review Process.md`, sección 4) estima un error prudente cercano a 0.21.
3. **Brecha entre selección y evaluación.** El modelo final perdió solo 0.009 de MAE entre el error con que se eligió y el error en vacas que no se usaron para elegirlo. En los primeros modelos la brecha fue grande. ResNet18 tuvo 0.150 en validación y 0.450 en prueba, porque su configuración se ajustó con las mismas 10 vacas de validación. La regresión con EfficientNet-B0 perdió 0.161. La regresión ridge tiene un único hiperparámetro y no depende de épocas ni de semillas, así que deja poco margen para ajustarse a las vacas de validación.
4. **Detector en vacas nuevas.** El detector encontró la grupa en las 331 fotos. En las 20 vacas con las que no entrenó, el MAE del sistema completo fue de 0.206.

<img src="../Evaluation/media/Evaluate%20Results/media/image6.png" style="width:6.29921in;height:3.14961in" />

*Figura 2. Error con el que se eligió cada modelo contra su error en vacas que no se usaron para elegirlo. La línea punteada es la constante 3.00 (Evaluate Results, Figura 2).*

## 4.5 Comportamiento del modelo final

<img src="../Evaluation/media/Evaluate%20Results/media/image5.png" style="width:4.70254in;height:4.37822in" />

*Figura 3. BCS predicho contra BCS veterinario del modelo final, una vaca por punto. La franja es la tolerancia de ±0.25 (Evaluate Results, Figura 3).*

<img src="../Evaluation/media/Evaluate%20Results/media/image2.png" style="width:4.70254in;height:4.05391in" />

*Figura 4. Matriz de confusión del modelo final con la predicción redondeada a 0.25, promedio de las 10 repeticiones (Evaluate Results, Figura 5).*

En la matriz de confusión, 26 de las 66 vacas aciertan el nivel exacto, 32 quedan a un nivel y 8 a dos niveles. Ninguna queda más lejos. Los errores van hacia el centro de la escala, como muestra la pendiente de 0.59 (*Evaluate Results*, sección 3, "Valor predicho contra valor real"):

- la mitad de las vacas de 2.75 se predice como 3.00;
- 6 de las 13 vacas de 2.50 se predicen como 2.75;
- las 7 vacas de 3.50 se predicen como 3.00 o 3.25.

**Error por nivel.** De 2.75 a 3.25, el MAE está entre 0.13 y 0.16. Sube a 0.38 en 3.50 y a 0.42 en la única vaca de 2.25. La causa principal es la distribución de los datos: solo 14 vacas tienen BCS de 2.50 o menos y 13 de 3.50 o más. La calibración lineal reduce la tendencia hacia el centro, pero no la elimina. Por la misma razón, el F1 macro es bajo en todos los modelos (0.33 en el sistema completo): en los niveles extremos hay muy pocas vacas y el promedio macro les da el mismo peso que a los centrales (*Evaluate Results*, sección 3, "Comparación de los modelos" y "Dónde falla el modelo").

**Alerta de vaca delgada.** Se activa cuando el BCS calibrado, sin redondear, es de 2.90 o menos. El umbral se eligió en Modeling para compensar la tendencia hacia el centro. Con el sistema completo:

- marca 77 % de las vacas delgadas;
- 81 % de las vacas marcadas sí están delgadas;
- el F1 es de 0.79.

Con cajas anotadas, las cifras son 79 %, 83 % y 0.81.

**Conclusión sobre el objetivo de minería de datos.** Se cumple. El modelo estima el BCS como valor continuo, lo redondea a 0.25 y cumple los dos criterios con margen. También supera a la constante con un intervalo que no la incluye y se sostiene en la selección anidada. El modelo no debe usarse fuera del rango de 2.25 a 3.75, y en 3.50 o más es menos preciso.

# 5. Descripción del proceso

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

**Modeling.** Se construyeron seis modelos, en este orden de desarrollo. Las cifras de la última columna son las de cada documento de Modeling, medidas con protocolos distintos. La comparación justa está en la Tabla 2.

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

**Evaluation.** Se volvieron a medir los seis modelos con el mismo protocolo (sección 4.1), se revisó el proceso y se evaluaron seis acciones posibles (*Determine Next Steps*, `Evaluation/Determine Next Steps.md`, sección 1). Se eligió la acción 1, aprobar la versión 1.0 y pasar a Deployment, por tres razones:

- era la única que ya cumplía los criterios;
- las acciones 2 a 4 ya se habían probado sin mejora;
- ampliar el dataset no era viable antes del fin del semestre.

**Deployment.** El modelo se integró en un servicio de inferencia en la nube, consumido por las aplicaciones para iOS y Android (sección 9). El modelo final se probó con la aplicación en las 8 vacas sin BCS veterinario que calificó el agrónomo que apoyó al equipo, y que no se usaron para entrenar ni evaluar. En varias de ellas la aplicación dio el mismo BCS. No se registraron cifras, así que es una comprobación inicial y no una medición del error (*Review Process*, sección 6.1).

# 6. Explicación del modelo final

El modelo final está descrito en *02. Descripción del modelo final BCS* (`Modeling/Modelo Dinov2 + Ridge/02. Descripción del modelo final BCS.md`) y aprobado en *Evaluate Results*, sección 4. Cada foto pasa por cuatro pasos, y después la vaca recibe un solo valor:

1. **Detección.** YOLO26n, a 640 píxeles, busca la vaca y su grupa. Se toma la vaca de mayor confianza y, dentro de ella, la grupa de mayor confianza. La caja de la vaca solo sirve para asociar la grupa al animal. Una foto se rechaza si no hay ninguna grupa con confianza de al menos 0.25.
2. **Recorte.** La caja de la grupa se recorta con 10 % de margen por lado, respetando la orientación EXIF. Se lleva a 224 × 224 con la normalización de ImageNet.
3. **Extracción de características.** DINOv2 ViT-S/14 congelado, con los pesos oficiales, convierte el recorte en 768 valores: el token CLS de 384 valores concatenado con el promedio de los parches. Esto se hace para el recorte y su reflejo horizontal, y se promedian los dos vectores.
4. **Regresión.** Las características se estandarizan con la media y la desviación del entrenamiento, y una regresión ridge con α = 100 da un BCS continuo por foto.
5. **Predicción por vaca.** Se promedian las fotos de la vaca y se aplica la calibración lineal: BCS = 1.2027 × promedio − 0.6043. El resultado se redondea a 0.25. La configuración aprobada lo acompaña de un rango de ±0.25, que la versión actual de la aplicación todavía no muestra (sección 9). La alerta de vaca delgada se activa si el valor calibrado es de 2.90 o menos.

**Por qué esta técnica.** Con 66 vacas y 331 fotos, cualquier modelo con muchos parámetros entrenables se sobreajusta. DINOv2 se entrenó sin etiquetas sobre millones de imágenes y se usa congelado, así que no aprende nada de nuestras vacas. Solo la regresión ridge se ajusta, con un único hiperparámetro. α = 100 fue el valor que eligió con más frecuencia la validación cruzada interna de cada pliegue. La calibración corrige en parte la tendencia de ridge a acercar los extremos al centro.

**Reproducibilidad y costo de cómputo.** El modelo quedó congelado en `Vacones/Modelos_BCS` con su configuración y las huellas SHA-256 de cada archivo. El servicio de inferencia se niega a arrancar si alguna huella no coincide. La extracción de características con reflejo horizontal tarda cerca de 0.12 s por foto en CPU, así que el modelo no necesita GPU (*Determine Next Steps*, sección 1).

# 7. Recursos y costos

Los costos se presentan por tipo de recurso. Los recursos planeados están en *Business Understanding*, secciones 5 y 9.

| Categoría | Recursos usados |
|----|----|
| Personal | Cinco integrantes del equipo; asesorías de los profesores del curso. |
| Expertos | Socio formador; equipo veterinario que calificó las fotos de la segunda visita; un agrónomo que definió la regla de la caja de la grupa, aprobó las cajas y calificó las 8 vacas de la prueba de la aplicación. |
| Datos | Dos visitas al CAETEC; 403 fotos de la segunda visita y la hoja de calificaciones; dataset de Huang et al. (probado y descartado); CSVs de DeLaval (recibidos, no usados). |
| Hardware | iPhones para la captura; computadoras del equipo; inferencia en CPU. |
| Software y cómputo | Python, Google Colab y Kaggle, PyTorch, TensorFlow/Keras, timm, scikit-learn, Ultralytics y Roboflow para el modelado; Kotlin y Swift para las aplicaciones; Node.js, Express, PostgreSQL y FastAPI para el backend y el servicio de inferencia. |
| Nube | Railway (backend) y Amazon Web Services (AWS Lambda para la inferencia y S3 para pesos y fotos), con capas gratuitas, sin gasto en dinero. |

> **Nota:** las horas de trabajo planeadas y reales por fase se agregarán cuando esté actualizado el Plan de trabajo del equipo (enlazado en el [`README.md`](../README.md)).

# 8. Desviaciones del plan original

| Plan original | Lo que pasó | Motivo | Impacto |
|----|----|----|----|
| Tres fuentes de datos: primera visita, imágenes adicionales y dataset de Huang (*Business Understanding*, sección 1) | Solo se usó la segunda visita | La primera visita no tenía la cantidad, la calidad, el encuadre ni el Cow ID necesarios | Dataset más pequeño (66 vacas), pero imagen y BCS del mismo animal y la misma visita |
| Usar el dataset de Huang | Descartado en Data Preparation; probado en Modeling | Sus calificaciones son ≈ 0.8 puntos más altas y usa otros ángulos de cámara | Agregarlo empeoró el error con cualquier peso |
| Capturas RGB y de profundidad con LiDAR | Solo RGB | La profundidad no se integró al dataset | Ninguno en las métricas; queda como línea futura |
| Segunda evaluación humana independiente (*Business Understanding*, sección 1) | No se obtuvo; no está documentado cuántos veterinarios calificaron ni si hubo consenso | Disponibilidad de evaluadores | No se conoce la variación entre evaluadores, que acota el error mínimo alcanzable |
| Datos de DeLaval como recurso | Recibidos, no usados | Correspondían al problema de colas de ordeño | Las preguntas 1 a 4 quedan fuera del alcance |
| Plan de trabajo del proyecto | Solo cubría Business Understanding y Data Understanding | Planeación inicial incompleta | Las fases siguientes se planearon sobre la marcha |
| Primeros modelos como clasificadores de 7 clases | El modelo final es una regresión, como pedía el objetivo de minería de datos | Los clasificadores tenían más error y no respetaban el orden de la escala | Mejor MAE y pendiente |
| Partición fija 46/10/10 | Validación cruzada por vaca, 5 × 10 | Con 10 vacas una vaca mueve el acierto 10 puntos, y la prueba ya se había consultado | Evaluación más estable, sin conjunto de prueba independiente |
| Métricas propias de cada modelo | Protocolo común en *Evaluate Results* | Los modelos no se podían comparar | Comparación justa; las cifras de Modeling no se alinean con Evaluation |
| Reutilizar el detector del modelo con cajas | Se entrenó un nuevo detector YOLO26n | No se conservaron los pesos del anterior | Trabajo adicional; el nuevo detector no agrega error |
| Prototipo para iOS (MoU, sección 4) | Aplicaciones para iOS y Android | Ampliación del alcance del equipo | Mayor cobertura de dispositivos |
| Mostrar el BCS con un rango de ±0.25 (condición de aprobación de *Evaluate Results*, sección 4) | La aplicación muestra solo el BCS redondeado | No se implementó en la versión actual de la aplicación | El usuario puede leer el BCS como exacto cuando el error típico es casi un paso; queda como ajuste pendiente |

# 9. Plan de implementación

**Arquitectura.** El sistema tiene cuatro piezas:

1. **Aplicaciones móviles** para iOS (Swift) y Android (Kotlin). El usuario entra a su rancho, elige la vaca, toma tres fotos traseras con la cámara desde la aplicación y consulta el historial.
2. **Backend** en Node.js con Express y PostgreSQL, desplegado en Railway. Maneja usuarios, ranchos, corrales, vacas, lactancias, análisis y evaluaciones. Recibe las tres fotos JPEG de cada análisis y llama al servicio de inferencia. Las aplicaciones solo se comunican con el backend.
3. **Servicio de inferencia** en FastAPI, desplegado en AWS Lambda. Implementa el modelo final (sección 6) y expone `POST /v1/predict`, que recibe el identificador del análisis y las claves de entre 1 y 5 fotos (el backend envía 3). Devuelve:
   - el BCS redondeado;
   - el valor calibrado continuo;
   - las fotos rechazadas con su motivo.

   Si ninguna foto sirve, el BCS es nulo. El servicio no identifica vacas ni escribe en la base de datos.
4. **Almacenamiento** en un bucket privado de S3. Ahí están los pesos del modelo, que el servicio descarga y verifica con SHA-256 al arrancar, y las fotos de cada análisis. La llamada entre el backend y el servicio lleva un token secreto que no se guarda en el código ni en la aplicación.

**Cómo se aplican las condiciones de aprobación** (*Evaluate Results*, sección 4):

| Condición | Implementación |
|----|----|
| Varias fotos por vaca (al menos tres) | La aplicación pide tres fotos por análisis y el servicio promedia las que pasan el detector |
| Mostrar el rango y no solo el número | **No se cumple todavía.** La aplicación muestra solo el BCS redondeado. El servicio ya devuelve el valor calibrado continuo, así que el rango se puede agregar en la aplicación sin cambiar el modelo |
| Rechazar fotos sin grupa con confianza de al menos 0.25 | El servicio devuelve las fotos rechazadas con su motivo. La aplicación avisa que la foto se rechazó y pide tomarla de nuevo, sin mostrar el motivo |
| Indicar que es apoyo y no diagnóstico | Aviso en la aplicación |

**Resultados entregados.**

| Resultado | Tipo | Usuario principal |
|----|----|----|
| Modelo de estimación del BCS versión 1.0 (detector YOLO26n, DINOv2-S congelado, regresión ridge con α = 100 y calibración lineal) | Modelo | Socio formador y personal del CAETEC |
| Aplicaciones para iOS y Android, backend y servicio de inferencia | Software | Personal del CAETEC |
| Documentación CRISP-DM, dataset organizado y código en `Vacones/Modelos_BCS` | Conocimiento | Socio formador, profesores y futuros equipos |

**Monitoreo y mantenimiento propuestos.**

- Guardar junto a cada análisis la calificación veterinaria cuando exista, para medir el MAE por vaca en operación y compararlo con el 0.196 de la validación cruzada.
- Revisar periódicamente el error por nivel de BCS y la tasa de fotos rechazadas. Un aumento de cualquiera de los dos indica un cambio en las condiciones de captura o en el hato.
- Reentrenar la regresión ridge cuando haya más vacas calificadas, sobre todo en los extremos. DINOv2 queda congelado, así que solo se recalculan las características y se ajustan la regresión y la calibración. Cada versión nueva se congela con sus huellas SHA-256 y se compara con el mismo protocolo de la sección 4.1 antes de sustituir a la versión 1.0.

# 10. Lecciones aprendidas

Las lecciones vienen de *Review Process*, secciones 3 y 4, y de *Evaluate Results*, sección 3, "Hallazgos nuevos":

1. **Cumplir los umbrales no demuestra utilidad.** La constante 3.00 cumple los criterios del MoU. Siempre hay que compararse con una línea base que no use la imagen.
2. **Las validaciones pequeñas engañan.** Con 10 vacas, el modelo sin cajas tuvo 100 % dentro de ±0.25 en validación y 40 % en prueba. Elegir la configuración con las mismas vacas con que se reporta produce resultados optimistas.
3. **La unidad de análisis cambia la conclusión.** Medir por foto o por vaca puede dar resultados opuestos cuando una vaca aporta muchas fotos.
4. **Recortar la grupa importa más que la red.** Con la foto completa, ningún modelo superó a la constante en vacas nuevas, probablemente porque el fondo del corral distrae al modelo.
5. **Con pocos datos, lo simple generaliza mejor.** La extracción de características con la red congelada superó al ajuste fino, y la regresión ridge superó a la red de 128 neuronas.
6. **Un buen detector no garantiza un buen BCS.** El modelo de regresión tenía un detector casi perfecto y aun así más error que la constante. Además, un detector con mAP alto dejaba fotos sin predicción por cajas duplicadas, lo que se resolvió eligiendo siempre la caja de mayor confianza.
7. **Los datasets públicos no se trasladan al rancho.** Una escala de calificación distinta y otros ángulos de cámara enseñan al modelo una escala que no es la del CAETEC.
8. **Hay que fijar el protocolo de evaluación desde el inicio** y conservar los pesos, las configuraciones y las predicciones de cada modelo.

# 11. Recomendaciones de trabajo futuro

1. **Prueba independiente.** Capturar y calificar un grupo nuevo de vacas que el modelo nunca haya visto, de preferencia en otra visita, para confirmar el MAE de 0.196 a 0.21 fuera de la validación cruzada.
2. **Más vacas en los extremos.** Priorizar vacas con BCS de 2.50 o menos y de 3.50 o más, para reducir el error en esos niveles y la tendencia hacia el centro (pendiente de 0.59).
3. **Calidad de las etiquetas.** Registrar la fuente, la fecha y el evaluador de cada BCS, y obtener una segunda calificación independiente para medir la concordancia entre evaluadores (por ejemplo, con ICC). Esa concordancia es el techo realista del modelo.
4. **Calidad de la captura.** Medir de forma cuantitativa el efecto del brillo, el desenfoque, el ángulo y la distancia. En la aplicación, agregar el rango de ±0.25 junto al BCS, mostrar el motivo cuando se rechaza una foto (el servicio ya lo devuelve) y agregar avisos en el momento de la captura.
5. **Región anatómica.** Probar una anotación de la región pélvica guiada por expertos, en lugar de una caja geométrica, y evaluar si la profundidad de LiDAR aporta información sobre las prominencias óseas.
6. **BCS y producción.** Cruzar el historial de BCS por Cow ID con los registros de producción del CAETEC en un proyecto nuevo, para responder las preguntas 1 a 4.

# Referencias

\[1\] Chapman, P., Clinton, J., Kerber, R., Khabaza, T., Reinartz, T., Shearer, C. y Wirth, R. (2000). CRISP-DM 1.0: Step-by-step data mining guide. SPSS Inc.

\[2\] Oquab, M., Darcet, T., Moutakanni, T., et al. (2024). DINOv2: Learning Robust Visual Features without Supervision. Transactions on Machine Learning Research. https://arxiv.org/abs/2304.07193

\[3\] Hoerl, A. E. y Kennard, R. W. (1970). Ridge Regression: Biased Estimation for Nonorthogonal Problems. Technometrics, 12(1), 55-67.

\[4\] Cawley, G. C. y Talbot, N. L. C. (2010). On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation. Journal of Machine Learning Research, 11, 2079-2107.

**Documentos del proyecto.**

- *Business Understanding* y *Memorandum of understanding* (`Business Understanding/`).
- *Select Data* y *Construct Data* (`Data Preparation/`).
- *02. Descripción del modelo final BCS* (`Modeling/Modelo Dinov2 + Ridge/`).
- *Evaluate Results*, *Review Process* y *Determine Next Steps* (`Evaluation/`).
- En el repositorio `Vacones/Modelos_BCS`:
  - la carpeta `modelos/Modelo final DINOv2 ridge BCS`, con el código y los resultados del modelo final;
  - la carpeta `evaluacion/comparacion_validacion_cruzada`, con la comparación con un mismo protocolo.
