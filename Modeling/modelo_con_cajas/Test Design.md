<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Test Design/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Test Design</h1>

*Modelo con cajas*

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

- **[1. Objetivo de la prueba](#1-objetivo-de-la-prueba)**
- **[2. Pregunta experimental](#2-pregunta-experimental)**
- **[3. Unidad de análisis](#3-unidad-de-análisis)**
- **[4. Partición fija](#4-partición-fija)**
- **[5. Protocolo de entrenamiento y selección](#5-protocolo-de-entrenamiento-y-selección)**
- **[6. Métricas](#6-métricas)**
- **[7. Referencias de comparación](#7-referencias-de-comparación)**
- **[8. Controles contra fuga](#8-controles-contra-fuga)**
- **[9. Reproducibilidad](#9-reproducibilidad)**
- **[10. Limitaciones del diseño](#10-limitaciones-del-diseño)**

---

# 1. Objetivo de la prueba

Definir el procedimiento con el que se probó si el sistema completo con cajas estima el BCS de vacas que no participaron en el entrenamiento. El sistema evaluado es: detección con YOLO26, asociación de la caja *ass* con su caja *cow*, recorte y clasificación con EfficientNet-B0.

La prueba mide el sistema completo, no solo el clasificador. Por eso el resultado principal se obtiene con cajas predichas por YOLO26; las cajas anotadas en Roboflow se usan solo para aislar el error del clasificador.

En esta iteración la evaluación se hizo con el conjunto de validación. El conjunto de prueba quedó reservado y no se consultó.

# 2. Pregunta experimental

La referencia principal es la constante BCS 3.00 y no el modelo sin cajas, porque este no la superó: en la prueba obtuvo un MAE de 0.450 contra 0.325 de la constante (*Assess Model — Modelo sin cajas*, sección 5). La constante es, por tanto, la referencia más exigente.

¿El sistema YOLO26 + EfficientNet-B0, con recortes de la grupa, supera a la referencia constante BCS 3.00 en las 36 fotografías de validación?

*Preguntas secundarias:*

- ¿Cuánto desempeño se pierde por usar cajas predichas en lugar de cajas anotadas? Esta comparación separa el error del detector del error del clasificador.

- ¿El ajuste fino de las últimas 20 capas mejora al modelo entrenado con la base congelada (fase 1)?

La comparación con el modelo sin cajas bajo un mismo protocolo se hizo después, en la fase de Evaluation (*Evaluate Results*). La comparación evalúa capacidad predictiva y magnitud del error. No se plantea una conclusión clínica ni productiva.

# 3. Unidad de análisis

La unidad principal es la fotografía de validación. Cada fotografía aceptada produce un vector de 7 probabilidades y su predicción es la categoría con mayor probabilidad. Como dato secundario se reporta el acierto medio por vaca, en el que cada animal pesa lo mismo aunque tenga distinto número de fotografías.

Una fotografía no recibe BCS (abstención) si el detector no produce un par vaca–grupa válido: la caja *ass* debe tener confianza de al menos 0.25, su centro debe estar dentro de una caja *cow*, al menos el 80 % de su área debe quedar dentro de esa caja, y el par debe ser único. Si no hay par, el estado es «sin par válido»; si hay más de uno, «asociación ambigua». Las abstenciones se cuentan como no aciertos en las métricas globales, para no inflar el desempeño eliminando casos difíciles.

Niveles de diagnóstico, que no sustituyen la evaluación principal:

- **Por detección:** calidad de las cajas *cow* y *ass*.

- **Por clasificación con cajas anotadas:** desempeño del clasificador sin errores del detector.

- **Por fotografía clasificada:** métricas solo sobre las fotografías que recibieron BCS.

# 4. Partición fija

Se usa la misma partición por vaca que el modelo sin cajas.

| **Conjunto** | **Vacas** | **Imágenes** | **Uso** |
|----|----|----|----|
| Entrenamiento | 46 | 243 (239 para EfficientNet-B0) | Ajuste de YOLO26 y de EfficientNet-B0 |
| Validación | 10 | 36 | Selección de checkpoints, parada temprana y comparación de variantes |
| Prueba | 10 | 56 | Reservada; no se evaluó en esta iteración |

La misma partición aplica al detector y al clasificador: YOLO26 no se entrena con vacas de validación ni de prueba. Ningún animal aparece en más de un conjunto.

Las imágenes IMG_0633 a IMG_0636, todas de entrenamiento, se excluyen del clasificador. *Select Data* las había dejado en la vaca 1548 (BCS 2.75), pero en la hoja de calificaciones están registradas para dos vacas con BCS distinto: 2107 (3.00) y 1548 (2.75). El detector sí las usa, porque sus cajas no dependen del BCS; por eso YOLO26 se entrena con 243 imágenes y EfficientNet-B0 con 239. BCS 2.25 solo está en entrenamiento, por lo que validación y prueba no estiman desempeño para esa clase.

# 5. Protocolo de entrenamiento y selección

Cada etapa se ajusta solo con entrenamiento y se selecciona con validación. El orden es: detector, clasificador y sistema completo. Se hizo una sola ejecución, con semilla 42.

**Etapa A: Detector YOLO26**

1.  Ajustar YOLO26 nano (pesos preentrenados yolo26n.pt) con las cajas de Roboflow de entrenamiento: entrada de 640 píxeles, hasta 80 épocas, lote 4 y paciencia 15.

2.  Conservar el mejor checkpoint que guarda Ultralytics según su desempeño en validación.

3.  Generar los recortes de validación con confianza mínima de 0.25 y la regla de asociación de la sección 3.

**Etapa B: Clasificador EfficientNet-B0**

1.  Entrenar con recortes de las cajas *ass* anotadas en Roboflow, recortados exactamente a la caja y llevados a 224 × 224 con relleno, sin deformar.

2.  Fase 1 (entrenamiento de la cabeza, es decir, de las capas de salida sobre la base congelada): base EfficientNet-B0 con pesos ImageNet congelada, agrupación global promedio, Dropout 0.20 y capa densa de 7 salidas con softmax; Adam con tasa 0.001, hasta 30 épocas, lote 4.

3.  Fase 2 (ajuste fino): se liberan las últimas 20 capas de la base, con BatchNormalization congelada; Adam con tasa 0.00001, hasta 20 épocas, lote 4.

4.  En ambas fases: entropía cruzada categórica dispersa (*sparse categorical cross-entropy*) con pesos de clase N / (K × frecuencia), donde N es el número de imágenes de entrenamiento y K el número de clases; aumentos solo en entrenamiento (volteo horizontal, rotación 0.03 y zoom 0.05) y parada temprana con paciencia 8 sobre la pérdida de validación; se conserva el checkpoint con menor pérdida de validación.

**Etapa C: Sistema completo**

1.  Pasar las 36 fotografías de validación por el detector, la asociación, el recorte y el clasificador de cada fase.

2.  Comparar el sistema completo con el clasificador alimentado con cajas anotadas y con la referencia constante.

El conjunto de prueba no se usó en ninguna etapa. No se hicieron repeticiones con otras semillas ni validación cruzada; quedan propuestas para la siguiente iteración (*Model Assessment*, sección 12).

# 6. Métricas

Las métricas principales son las de BCS sobre las fotografías de validación; las del detector y la cobertura explican de dónde viene el error. Las 7 categorías se convierten a su valor BCS (2.25 a 3.75, pasos de 0.25) para calcular errores.

| **Nivel** | **Métrica** | **Definición** | **Rol** |
|----|----|----|----|
| BCS por fotografía | Acierto exacto global | Predicciones idénticas a la referencia / todas las fotografías elegibles | Principal |
| BCS por fotografía | Acierto global dentro de ±0.25 | Predicciones con error absoluto ≤ 0.25 BCS / todas las fotografías elegibles | Principal |
| BCS por fotografía | Acierto global dentro de ±0.50 | Predicciones con error absoluto ≤ 0.50 BCS / todas las fotografías elegibles | Principal |
| BCS por fotografía | MAE y RMSE condicionados | Error absoluto medio y raíz del error cuadrático medio, solo sobre fotografías clasificadas | Principal |
| BCS por fotografía | F1 macro | Promedio del F1 de las 7 categorías, con cero si una categoría carece de soporte o predicciones | Secundaria |
| BCS por fotografía | Kappa cuadrática | Concordancia entre la categoría predicha y la real; penaliza más los errores entre niveles lejanos y descuenta el acuerdo esperado por azar | Secundaria |
| BCS por vaca | Acierto medio por vaca dentro de ±0.50 | Promedio de los porcentajes de cada vaca | Secundaria |
| Sistema | Cobertura y abstenciones | Fotografías clasificadas / fotografías elegibles, y motivo de cada abstención | Diagnóstico |
| Detector | Precisión, exhaustividad (recall), mAP50 y mAP50-95 | Calidad de las cajas *cow* y *ass* frente a Roboflow | Diagnóstico |

En las métricas globales, una abstención cuenta como no acierto. Se hizo una sola ejecución, por lo que no se reporta variación entre semillas.

# 7. Referencias de comparación

El sistema con cajas se compara contra las siguientes referencias en las mismas 36 fotografías de validación.

| **Referencia** | **Qué predice** | **Qué responde** |
|----|----|----|
| Constante 3.00 (línea base) | BCS 3.00 para todas las fotografías (mediana de entrenamiento) | Si la red aporta valor frente a la categoría central más frecuente |
| Clasificador con cajas anotadas | El mismo EfficientNet-B0 con recortes de las cajas de Roboflow | Cuánto error se atribuye al detector y no al clasificador |
| Fase 1 (base congelada) contra fase 2 (ajuste fino) | Las dos fases del clasificador, con cajas anotadas y con cajas predichas | Si liberar las últimas capas mejora la predicción |

El sistema se considera superior a una referencia solo si mejora de forma consistente el MAE, el acierto exacto y el acierto dentro de ±0.25. No se fijó un umbral de uso clínico. Además se reportan los criterios de éxito del Memorandum of understanding (sección 3): al menos 75 % de las estimaciones dentro de ±0.50 y al menos 50 % dentro de ±0.25.

# 8. Controles contra fuga

- Agrupación obligatoria por vaca, compartida por detector y clasificador.

- YOLO26 se entrena solo con cajas de vacas de entrenamiento.

- Los recortes del sistema completo se generan únicamente con cajas predichas; la asociación no usa las cajas anotadas ni el BCS para elegir el par.

- Aumentos aplicados después de definir las particiones, solo en entrenamiento; validación usa transformaciones deterministas.

- Prueba excluida de checkpoints, parada temprana y comparación de variantes.

- Comprobaciones previas al entrenamiento: se rechaza una vaca que aparezca en dos particiones, una fotografía idéntica entre particiones y una fotografía faltante.

# 9. Reproducibilidad

La ejecución de referencia es noche_20261028_032148_WLyisH, con semilla 42 en TensorFlow y en Ultralytics (deterministic = True). Cada ejecución registra su configuración (settings.json), los pesos de clase (class_weights.json), el entorno con las versiones de las bibliotecas y el dispositivo (environment.json), el historial por época y los checkpoints de ambas fases.

Por fotografía se guardan las cajas *cow* y *ass* con su confianza, el estado de asociación (válido, sin par válido o asociación ambigua), el recorte generado y la predicción. Por vaca se guarda el acierto dentro de ±0.50.

La canalización cuenta con pruebas automatizadas para los pasos críticos:

| **Componente** | **Caso de prueba** | **Resultado esperado** |
|----|----|----|
| Asociación | Varias cajas que forman más de un par válido | Estado de asociación ambigua, sin BCS |
| Conversión y relleno | Cajas YOLO sobre una imagen y recorte no cuadrado | Coordenadas correctas y 224 × 224 × 3 con relleno, sin deformación |
| Detección faltante | Fotografía sin par válido | Cuenta como no acierto en las métricas globales |
| Particiones | Vaca en dos particiones o fotografía idéntica entre particiones | Se rechaza y no se crea la salida |
| Fotografías | Fotografía faltante, o con más de un identificador de vaca y más de un BCS | Se rechaza, o se marca como no utilizable para el BCS |
| Origen de los datos | Preparación de la entrada | El COCO original no se modifica |

# 10. Limitaciones del diseño

Validación contiene diez vacas y 36 fotografías; cada fotografía modifica los porcentajes en casi tres puntos. Como validación también se usó para elegir checkpoints y comparar variantes, sus resultados son de desarrollo y no una prueba independiente. La ausencia de BCS 2.25 en validación y el bajo soporte de las clases extremas producen métricas inestables.

Con una sola semilla no se puede estimar cuánto cambian los resultados entre ejecuciones. La unidad principal es la fotografía, mientras que el rancho califica animales; el acierto medio por vaca solo lo compensa en parte.

Los errores del detector y del clasificador se acumulan. La regla de asociación no garantiza un par correcto cuando se superponen animales. La confianza del detector y las probabilidades del clasificador no están calibradas. Los resultados describen este dataset y esta partición; no prueban generalización a otros ranchos, cámaras, periodos ni protocolos de evaluación.
