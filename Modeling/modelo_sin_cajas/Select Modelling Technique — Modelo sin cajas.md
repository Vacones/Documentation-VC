<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Select Modelling Technique — Modelo sin cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Modeling Technique Report</h1>

*Modelo sin cajas*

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

- **[1. Objetivo](#1-objetivo)**
- **[2. Formulación del problema](#2-formulación-del-problema)**
- **[3. Técnica seleccionada](#3-técnica-seleccionada)**
- **[4. Justificación de ResNet18](#4-justificación-de-resnet18)**
- **[5. Alternativas consideradas](#5-alternativas-consideradas)**
- **[6. Unidad de predicción](#6-unidad-de-predicción)**
- **[7. Herramientas](#7-herramientas)**
- **[8. Supuestos](#8-supuestos)**
- **[9. Restricciones y riesgos](#9-restricciones-y-riesgos)**
- **[10. Criterio de selección del modelo](#10-criterio-de-selección-del-modelo)**

---

# 1. Objetivo

Seleccionar y justificar la técnica utilizada para construir un primer modelo de clasificación del BCS a partir de fotografías completas, sin cajas delimitadoras.

# 2. Formulación del problema

La salida objetivo contiene siete valores discretos de BCS en incrementos de 0.25. Para esta primera versión se formuló el problema como clasificación multiclase supervisada.

Aunque las clases tienen orden, una salida softmax convencional no representa directamente la distancia entre categorías. Por ello la evaluación incorpora MAE además de exactitud.

# 3. Técnica seleccionada

Se seleccionó aprendizaje por transferencia con ResNet18 y pesos IMAGENET1K_V1. La capa final fue adaptada para producir siete clases BCS.

El modelo recibe la fotografía completa. No se utiliza YOLO, segmentación, bounding boxes ni recortes anatómicos en esta rama.

# 4. Justificación de ResNet18

- Es una red convolucional preentrenada que puede adaptarse a clasificación sin diseñar una arquitectura desde cero.

- Su capacidad y costo computacional son adecuados para un primer modelo con un dataset reducido.

- Permite entrenamiento local con PyTorch y aceleración Apple MPS.

- Facilita una comparación posterior con el modelo con cajas.

La selección no implica que ResNet18 sea superior para BCS; esa afirmación requeriría comparar varias arquitecturas bajo el mismo diseño experimental.

# 5. Alternativas consideradas

La regresión no se utilizó en este primer modelo porque las etiquetas disponibles son categorías discretas en pasos de 0.25 y para esta primera versión se eligió un clasificador. El objetivo de minería de datos (Business Understanding, sección 10) es estimar el BCS como un valor continuo redondeado a incrementos de 0.25; la regresión se probó en los modelos posteriores.

La segmentación y la detección de objetos no corresponden al modelo sin cajas. El entrenamiento desde cero se descartó por el número limitado de vacas y el riesgo de sobreajuste.

EfficientNet y otras redes preentrenadas son alternativas válidas, pero no fueron construidas ni comparadas en esta ejecución.

# 6. Unidad de predicción

El modelo genera probabilidades por fotografía y después las promedia por vaca. La predicción conjunta responde a la decisión de que varias fotografías representan al mismo animal y deberían producir una sola estimación BCS.

La vaca, no la fotografía, es la unidad principal de validación y prueba.

# 7. Herramientas

- Python 3.12.14.

- PyTorch 2.14.1 y torchvision 0.29.1.

- NumPy, Pillow y Matplotlib.

- Apple MPS como dispositivo de entrenamiento.

# 8. Supuestos

La técnica seleccionada parte de los siguientes supuestos sobre los datos. La tercera columna los compara con *Data Description Report* y con Data Preparation.

| **Supuesto** | **Qué supone la técnica** | **Comparación con los datos** |
|----|----|----|
| Identidad | Las imágenes incluidas corresponden al identificador de vaca registrado, que solo se usa para que todas las fotografías de una vaca queden en la misma partición; no es una variable de entrada. | *Data Description Report*, sección 6: el Cow ID es categórico y define el grupo de partición. IMG_0633 a IMG_0636 están registradas para dos vacas; este modelo las conserva en la vaca 1548, como *Select Data*. |
| Una etiqueta por vaca | Cada vaca incluida tiene un único BCS vigente. | Seis vacas tienen dos calificaciones que difieren 0.25; *Select Data* conserva la menor. |
| Categorías | El BCS se trata como siete categorías (2.25 a 3.75); la salida softmax no representa la distancia entre ellas. | *Data Description Report*, sección 6: el BCS es ordinal; sección 7: los datos van de 2.25 a 3.75. |
| Región útil | La vista posterior contiene información visual relacionada con el BCS. | *Data Description Report*, sección 6: todas las fotografías son de la región posterior. |
| Formato | Fotografía completa RGB, llevada a 224 × 224 con letterbox. | *Data Description Report*, sección 6: las imágenes son RGB; los HEIC se convirtieron a JPEG en Data Preparation. |
| Aprendizaje por transferencia | El preentrenamiento en ImageNet ofrece características iniciales útiles, aunque no conoce el BCS. | Se comprueba en *Assess Model — Modelo sin cajas*. |
| Agregación por vaca | Promediar probabilidades por vaca es una regla experimental, no una calibración clínica. | Las vacas tienen entre 1 y 14 fotografías (*Select Data*, sección 3). |

Los supuestos son consistentes con los datos, sin necesidad de regresar a Data Preparation.

# 9. Restricciones y riesgos

El dataset contiene 66 vacas, presenta desbalance entre clases y solo una vaca con BCS 2.25. Validación y prueba contienen diez vacas cada una y no incluyen la clase 2.25.

Las fotografías completas incluyen fondo, iluminación y elementos del entorno que pueden convertirse en señales accidentales. También existe riesgo de sobreajuste por el tamaño del conjunto.

# 10. Criterio de selección del modelo

Durante entrenamiento se selecciona el checkpoint con menor MAE de validación por vaca. El acierto exacto se utiliza como desempate. El conjunto de prueba permanece fuera de la selección.

La técnica queda seleccionada como primer modelo reproducible. Su utilidad debe determinarse mediante Generate Test Design y Assess Model, no mediante beneficios esperados.
