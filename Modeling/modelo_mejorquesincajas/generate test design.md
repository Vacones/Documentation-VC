<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/generate test design/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Test Design</h1>

*Modelo con cajas de regresión*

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
- **[7. Referencia de comparación](#7-referencia-de-comparación)**
- **[8. Controles contra fuga](#8-controles-contra-fuga)**
- **[9. Reproducibilidad y entregables](#9-reproducibilidad-y-entregables)**
- **[10. Limitaciones del diseño](#10-limitaciones-del-diseño)**

---

# 1. Objetivo de la prueba

> Comprobar si el modelo estima la condición corporal (BCS) de vacas con las que no se entrenó con menor error que una predicción constante. El modelo trabaja en dos pasos: un detector (YOLO26n) localiza la vaca y su grupa en la foto, y un regresor (EfficientNet-B0) estima el BCS a partir del recorte de la grupa.
>
> La prueba evalúa cada paso por separado y después el sistema completo, para saber de dónde viene el error:

- **Detector:** qué tan bien encuentra la vaca y la grupa.

- **Regresor:** qué tan bien estima el BCS cuando la grupa está bien recortada (caja anotada).

- **Sistema completo:** qué tan bien estima el BCS usando las cajas del detector, incluidas las fotos en las que no puede dar un resultado.

# 2. Pregunta experimental

> **Pregunta principal:** ¿el sistema completo obtiene un MAE menor que la constante 3.00 (mediana de entrenamiento) al evaluarse sobre las mismas fotos de prueba?
>
> **Preguntas secundarias:**
>
> - ¿Cuánto aumenta el error al usar la caja del detector en lugar de la caja anotada?
>
> - ¿En qué proporción de fotos el sistema no da un resultado y por qué?
>
> - ¿Cuáles son los errores más grandes y en qué fotos ocurren?
>
> No se fija un umbral clínico ni una exactitud por clase como criterio principal. Que el entrenamiento termine sin errores no se toma como evidencia de que el modelo predice bien.

# 3. Unidad de análisis

> La unidad principal es la foto: cada foto de prueba elegible recibe una predicción y un error. Como una misma vaca puede tener varias fotos, estas no son observaciones independientes y las vacas con más fotos pesan más en el resultado.
>
> En esta ejecución no se calculó un MAE por animal: todas las métricas son por foto (*asses model*, sección 2). Por eso las vacas con más fotos pesan más en el resultado, una limitación que se registra en la sección 10. La identidad del animal se usa solo para separar las particiones.

# 4. Partición fija

> La división se hace por animal: ninguna vaca aparece en más de una partición. Se conserva la división train/valid/test del conjunto COCO original.

| **Partición** | **Animales** | **Fotos detector** | **Fotos regresor** | **Uso** |
|----|----|----|----|----|
| Entrenamiento | 46 | 243 | 239 | Ajustar los pesos de ambos modelos |
| Validación | 10 | 36 | 36 | Elegir el mejor checkpoint de cada modelo |
| Prueba | 10 | 56 | 56 | Evaluación final, una sola vez |

> Cuatro fotos de entrenamiento, IMG_0633 a IMG_0636, se usan para entrenar el detector (sus cajas son válidas), pero se excluyen del regresor porque en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75). Las vacas de prueba tienen BCS entre 2.50 y 3.75, por lo que la prueba no cubre la escala completa de 1 a 5.

# 5. Protocolo de entrenamiento y selección

> El proceso se divide en cuatro etapas. Todas las decisiones se toman con entrenamiento y validación; la prueba solo se usa en la última etapa.
>
> **Etapa A. Detector:** Se entrena YOLO26n durante 80 épocas con las fotos de entrenamiento y se guarda el checkpoint con mejor desempeño en validación.
>
> **Etapa B. Regresor:** EfficientNet-B0 se entrena con recortes de grupa obtenidos de las cajas anotadas. Primero se entrena solo la capa final (60 épocas) y después se ajustan las últimas 40 capas de la red, sin BatchNormalization (80 épocas). Si el error de validación deja de mejorar, se reduce la tasa de aprendizaje (ReduceLROnPlateau), pero el entrenamiento no se detiene antes. Los aumentos de datos se aplican solo a entrenamiento. Se guarda el checkpoint con menor error en validación.
>
> **Etapa C. Reglas que unen ambos modelos:** Antes de la prueba se fijan dos reglas para decidir si una foto recibe BCS:
>
> - El detector solo acepta cajas con confianza ≥ 0.25.
>
> - La caja de la grupa debe quedar al menos 80 % dentro de la caja de la vaca (contención ≥ 0.80), para asegurar que la grupa pertenece a esa vaca.
>
> Si no se cumple alguna regla, el sistema no da BCS para esa foto (abstención) y registra el motivo.
>
> **Etapa D. Prueba:** Un notebook separado carga los modelos y reglas ya fijados y solo genera predicciones: no entrena ni ajusta nada. Ningún parámetro, umbral o checkpoint se cambia después de ver los resultados de prueba.

# 6. Métricas

> La métrica principal es el MAE (error absoluto medio, en unidades BCS), siempre acompañado de la cobertura. Las demás métricas ayudan a entender dónde y cómo se equivoca el modelo.

| **Paso** | **Métrica** | **Definición** | **Rol** |
|----|----|----|----|
| Detector | Precisión y recall | Cajas predichas que son correctas y cajas reales que se encontraron | Diagnóstico |
| Detector | mAP50 y mAP50–95 | Calidad de las cajas con distintos niveles de traslape exigido; no mide BCS | Diagnóstico |
| BCS | MAE | Promedio de \|predicho − real\| | Principal |
| BCS | Mejora frente a la referencia | MAE de la constante menos MAE del modelo, en las mismas fotos | Principal |
| Sistema | Cobertura | Fotos con predicción / fotos elegibles | Principal |
| BCS | RMSE | Raíz del error cuadrático medio; castiga más los errores grandes | Secundaria |
| BCS | Sesgo | Promedio de predicho − real; indica si sobreestima o subestima | Secundaria |
| BCS | R² | 1 − SSE/SST; un valor negativo indica más error que predecir la media de las etiquetas evaluadas | Secundaria |
| BCS | Error ≤ 0.25 y ≤ 0.50 | Proporción de fotos dentro de cada tolerancia; son las tolerancias de los criterios de éxito del Memorandum of understanding (al menos 50 % dentro de ±0.25 y al menos 75 % dentro de ±0.50) | Secundaria |
| Sistema | Abstenciones por motivo | Fotos sin predicción según la regla que no se cumplió | Diagnóstico |

> La mejora frente a la referencia se reporta como un valor puntual; no se calcularon intervalos de confianza ni pruebas de significación (*asses model*, sección 10). A las fotos con abstención no se les asigna error cero: se excluyen del MAE y se reportan en la cobertura.

# 7. Referencia de comparación

> Se comparan tres métodos. La diferencia entre el regresor con caja anotada y el sistema completo muestra cuánto error agrega el detector. La referencia es la constante y no los modelos anteriores, porque ni el modelo sin cajas ni el clasificador con cajas la superaron (*Assess Model — Modelo sin cajas*, sección 5; *Model Assessment* de `modelo_con_cajas`, sección 6).

| **Método** | **Qué representa** | **Fotos evaluadas** |
|----|----|----|
| Constante 3.00 (mediana de entrenamiento) | Predecir siempre el mismo valor; es el mínimo que el modelo debe superar | Las 56 y las 46 cubiertas |
| Regresor con caja anotada | Capacidad del regresor si la grupa está bien localizada | Las 56 y las 46 cubiertas |
| Sistema completo | Uso real: detector + regresor con las reglas de la etapa C | Las 46 cubiertas (46/56) |

> La constante se calcula una sola vez con la mediana de las etiquetas de entrenamiento y se usa igual en validación y prueba; nunca se obtiene de las etiquetas de prueba. Como el sistema completo solo predice en 46 de las 56 fotos, la comparación justa se hace con los tres métodos sobre esas mismas 46 fotos.
>
> **Criterio de decisión:** El sistema completo supera a la referencia si su MAE en las 46 fotos cubiertas es menor que el de la constante en esas mismas fotos. Como no se calcularon intervalos, no se puede afirmar que una diferencia pequeña se sostenga con otros animales. La cobertura se reporta siempre junto al resultado.

# 8. Controles contra fuga

> Estos controles evitan que información de prueba llegue al entrenamiento o a la selección del modelo:

| **Riesgo** | **Control** |
|----|----|
| La misma vaca en dos particiones | Se verifica que ninguna identidad se repita entre particiones, incluidas las fotos excluidas del regresor |
| La misma foto en dos particiones | Se compara la huella digital (SHA-256) de cada archivo |
| Anotaciones con errores | Se revisan las anotaciones COCO: referencias a imágenes, tamaños, clases y cajas |
| Elegir el modelo con la prueba | Checkpoints y reglas se eligen solo con validación; la prueba no participa en el entrenamiento |
| Cambiar el modelo después de ver la prueba | Antes de predecir se registran las huellas de los modelos y de la configuración; el notebook de prueba no entrena |

> Revisar que los datos de prueba estén completos y bien anotados no es lo mismo que usarlos para ajustar el modelo. Las huellas detectan archivos idénticos, pero no fotos casi iguales ni identidades mal anotadas.

# 9. Reproducibilidad y entregables

Todo el proceso usa la semilla 42, y el código y los resultados se guardan para que cualquier integrante pueda repetir la evaluación y obtener los mismos números.

| **Entregable** | **Contenido** |
|----|----|
| Configuración | Datos usados, parámetros de entrenamiento y huellas de los modelos |
| Registro de selección | Checkpoints elegidos con validación y reglas fijadas antes de la prueba |
| Métricas de prueba | Resultados del detector, del regresor con caja anotada y del sistema completo |
| Tabla de predicciones | Una fila por foto de prueba: BCS real, BCS predicho, error y si hubo abstención |
| Diagnóstico de detecciones | Cajas encontradas y motivo de cada abstención |
| Notebook de prueba | Código y salidas de la evaluación final |

# 10. Limitaciones del diseño

- **Pocos animales:** Prueba y validación tienen 10 vacas cada una, y las 56 fotos de prueba no equivalen a 56 animales independientes. Como las métricas son por foto y no se calcularon intervalos, las vacas con más fotos pesan más en el resultado y no se mide cuánto cambiaría con otros animales.

- **Rango limitado de BCS:** La prueba solo incluye BCS de 2.50 a 3.75, así que no hay evidencia sobre vacas muy delgadas o muy gordas (BCS en ambos extremos).

- **Una sola partición:** No se mide cuánto cambiarían los resultados con otra asignación de vacas a entrenamiento, validación y prueba.

- **Alcance:** Los resultados describen este conjunto de datos; no prueban que el modelo funcione en otros ángulos de captura.
