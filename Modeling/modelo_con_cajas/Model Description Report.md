<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Model Description Report/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Model Description Report</h1>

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

- **[1. Identificación y estado del modelo](#1-identificación-y-estado-del-modelo)**
- **[2. Arquitectura general](#2-arquitectura-general)**
- **[3. Descripción del detector YOLO26](#3-descripción-del-detector-yolo26)**
  - [3.1 Función y representación de salida](#31-función-y-representación-de-salida)
  - [3.2 Asociación entre las dos regiones](#32-asociación-entre-las-dos-regiones)
  - [3.3 Extracción del recorte](#33-extracción-del-recorte)
- **[4. Descripción del clasificador EfficientNet-B0](#4-descripción-del-clasificador-efficientnet-b0)**
  - [4.1 Estructura implementada](#41-estructura-implementada)
  - [4.2 Adaptación mediante aprendizaje por transferencia](#42-adaptación-mediante-aprendizaje-por-transferencia)
- **[5. Parámetros y configuración técnica](#5-parámetros-y-configuración-técnica)**
- **[6. Comportamiento e interpretación de las salidas](#6-comportamiento-e-interpretación-de-las-salidas)**
- **[7. Precisión esperada y estado de la evidencia](#7-precisión-esperada-y-estado-de-la-evidencia)**
- **[8. Dificultades encontradas y hallazgos](#8-dificultades-encontradas-y-hallazgos)**

---

# 1. Identificación y estado del modelo

El modelo integra YOLO26 para localizar la vaca completa y su grupa mediante cajas delimitadoras, y EfficientNet para clasificar el recorte de la grupa en una categoría BCS. Se trata de una solución de aprendizaje supervisado con dos componentes aprendidos y una etapa de asociación y recorte.

Este documento describe el modelo construido: su arquitectura, su funcionamiento y su configuración técnica. La sección 5 registra los valores con los que se produjo el modelo. Los resultados de desempeño se reportan en *Model Assessment*.

# 2. Arquitectura general

| **Componente** | **Entrada** | **Procesamiento** | **Salida** |
|----|----|----|----|
| Detector YOLO26 | Fotografía del animal | Localización de objetos de las clases cow y ass | Cajas delimitadoras, clases y puntuaciones de confianza |
| Recorte y preparación | Imagen original y caja de la grupa asociada | Recorte de la grupa y relleno hasta 224 × 224 | Recorte RGB de 224 × 224 píxeles |
| Clasificador EfficientNet | Recorte preparado | Extracción de características y clasificación multiclase | Vector de puntuaciones y categoría BCS seleccionada |

# 3. Descripción del detector YOLO26

### 3.1 Función y representación de salida

YOLO26 procesa la fotografía para localizar el animal completo y la grupa. Se partió de los pesos preentrenados de YOLO26 nano y se adaptó a las dos clases del proyecto, *cow* y *ass*.

Cada detección se representa mediante una clase, una puntuación de confianza y las coordenadas de una caja rectangular. Para el procesamiento posterior se utiliza la representación (x_min, y_min, x_max, y_max) en el sistema de coordenadas de la imagen.

| **Clase** | **Significado** | **Uso** |
|----|----|----|
| Cow | La vaca completa, en la parte visible de la fotografía | Referencia espacial para seleccionar el animal y asociar su grupa |
| Ass | Grupa del animal, normalmente de menor extensión. | Delimitación del recorte que recibe el clasificador |

Cada caja se identifica por su clase, no por su tamaño. Las dos cajas son objetos de detección distintos, no dos predicciones de BCS.

### 3.2 Asociación entre las dos regiones

La asociación exige que el centro de la caja de la grupa esté dentro de la caja del animal, que al menos el 80 % de la caja de la grupa quede contenida en ella y que el par vaca–grupa sea único; si no hay par, o si hay más de uno, la fotografía no recibe BCS (sección 5). Estos criterios no garantizan una asociación correcta cuando se superponen animales.

### 3.3 Extracción del recorte

La grupa se recorta de la imagen original, conservando la correspondencia entre las coordenadas detectadas y sus píxeles. Si el detector modifica la escala o añade bordes durante su procesamiento, las coordenadas se transforman antes del recorte.

Los límites se restringen al tamaño de la imagen. Una caja vacía, inválida o sin asociación aceptable no genera una clasificación BCS.

# 4. Descripción del clasificador EfficientNet-B0

### 4.1 Estructura implementada

El clasificador utiliza EfficientNet-B0 como base convolucional con pesos preentrenados en ImageNet, retirando su capa original de clasificación. TensorFlow/Keras permite reutilizar esta base y obtener una representación mediante agrupación global promedio.

Su estructura para adaptar las características a las categorías del proyecto es la siguiente:

| **Bloque** | **Especificación** | **Función** |
|----|----|----|
| Entrada | Imagen RGB 224 × 224 píxeles | Uniformar las dimensiones de los recortes |
| Base convolucional | EfficientNet-B0 con pesos ImageNet | Extraer características visuales. |
| Agrupación | Promedio global de las características espaciales. | Obtener un vector de representación por recorte. |
| Salida | Capa densa de 7 unidades con activación softmax | Producir una probabilidad para cada una de las 7 categorías BCS |

Las 7 categorías van de 2.25 a 3.75. El modelo no añade una rama de regresión de BCS.

La entrada de 224 × 224 píxeles es una decisión de diseño, no un valor optimizado. El recorte se ajusta conservando su relación de aspecto y se completa con relleno, para evitar deformaciones geométricas por estiramiento.

### 4.2 Adaptación mediante aprendizaje por transferencia

El entrenamiento comenzó con la base convolucional congelada, entrenando solo la cabeza de clasificación, es decir, las capas que se entrenan sobre la base (fase 1). Después se ajustaron las últimas 20 capas de la base, con BatchNormalization congelada (fase 2). Las capas entrenables y su configuración están registradas en la sección 5.

La función de pérdida es entropía cruzada categórica dispersa (*sparse categorical cross-entropy*), porque las etiquetas se codifican mediante índices enteros, con pesos de clase inversos a su frecuencia (sección 5).

# 5. Parámetros y configuración técnica

La tabla registra los valores con los que se produjo el modelo evaluado en *Model Assessment* (ejecución noche_20261028_032148_WLyisH). Cuando un valor es el predeterminado de la biblioteca, se indica así.

| **Componente** | **Parámetro** | **Valor usado** |
|----|----|----|
| YOLO26 | Modelo base | yolo26n, pesos preentrenados en COCO |
| YOLO26 | Clases | 0: cow, 1: ass (lectura por nombre de clase) |
| YOLO26 | Tamaño de entrada | 640 px |
| YOLO26 | Épocas / paciencia / lote | Hasta 80 / 15 / 4 |
| YOLO26 | Optimizador, tasa de aprendizaje y aumentos | Valores predeterminados de Ultralytics (no se fijaron) |
| YOLO26 | Semilla | 42; deterministic = True |
| YOLO26 | Umbral de confianza de ass | 0.25 |
| Recorte | Regla de asociación | Centro de la caja *ass* dentro de la caja *cow* y al menos el 80 % de su área contenida en ella |
| Recorte | Varias detecciones | Solo se acepta un par válido; si hay más de uno, «asociación ambigua» |
| Recorte | Rechazo | Sin par válido, asociación ambigua o caja *ass* con confianza menor a 0.25 |
| Recorte | Límites | Restringidos al tamaño de la imagen |
| Recorte | Margen | Ninguno: recorte exacto a la caja |
| Recorte | Origen de las cajas | Entrenamiento: cajas de Roboflow; evaluación: cajas predichas por YOLO26 y, para aislar el clasificador, cajas de Roboflow |
| Recorte | Ajuste a la entrada | Relleno a 224 × 224 conservando la proporción |
| EfficientNet-B0 | Base | EfficientNetB0, include_top = False, pesos de ImageNet |
| EfficientNet-B0 | Entrada | 224 × 224 × 3, RGB, valores de 0 a 255 |
| EfficientNet-B0 | Cabeza | Agrupación global promedio, Dropout 0.20 y Dense(7, softmax), BCS de 2.25 a 3.75 |
| EfficientNet-B0 | Función de pérdida | Entropía cruzada categórica dispersa |
| EfficientNet-B0 | Ponderación | Pesos de clase N / (K × frecuencia), con N = imágenes de entrenamiento y K = 7 clases |
| EfficientNet-B0 | Fase 1, cabeza | Base congelada; Adam, tasa 0.001, hasta 30 épocas |
| EfficientNet-B0 | Fase 2, ajuste fino | Últimas 20 capas de la base, BatchNormalization congelada; Adam, tasa 0.00001, hasta 20 épocas |
| EfficientNet-B0 | Lote, parada y checkpoint | Lote 4; paciencia 8 sobre la pérdida de validación; se guarda el de menor pérdida de validación |
| EfficientNet-B0 | Aumentos | Solo en entrenamiento: volteo horizontal, rotación 0.03 y zoom 0.05 (factores de Keras) |
| EfficientNet-B0 | Semilla | 42, una sola ejecución |
| Datos y validación | Partición | Por vaca: 46 / 10 / 10 vacas (243 / 36 / 56 imágenes para YOLO26; 239 / 36 / 56 para EfficientNet-B0) |
| Datos y validación | Selección | Con las 36 fotografías de validación, sin validación cruzada |
| Datos y validación | Prueba | Reservada; no se evaluó en esta iteración |
| Datos y validación | Imágenes excluidas | IMG_0633 a IMG_0636, solo del clasificador: en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75) |

# 6. Comportamiento e interpretación de las salidas

Para una fotografía aceptada, el sistema localiza el animal y su grupa, asocia ambas cajas, prepara el recorte y asigna una categoría BCS. La salida conserva la relación con la imagen de origen y las cajas utilizadas, de modo que es posible revisar qué contenido recibió el clasificador.

La predicción es la categoría con mayor probabilidad softmax. El resultado expresa una decisión del clasificador entre las categorías disponibles; no es una estimación numérica continua ni demuestra que la diferencia entre categorías se haya aprendido como una distancia ordinal.

La confianza del detector y las puntuaciones del clasificador tienen significados distintos. La primera acompaña una predicción de localización y clase de objeto; las segundas corresponden a categorías BCS. Ninguna debe interpretarse automáticamente como probabilidad calibrada de que la predicción final sea correcta.

La fotografía no recibe BCS (abstención) si no hay una grupa con confianza de al menos 0.25 o si no existe un único par vaca–grupa válido (sección 5); su estado queda como «sin par válido» o «asociación ambigua». La trazabilidad del recorte permite revisar errores, pero no explica por sí sola qué características internas produjeron la clasificación.

# 7. Precisión esperada y estado de la evidencia

Se espera que la localización y el recorte proporcionen entradas más consistentes para el clasificador. También se espera que el aprendizaje por transferencia facilite su adaptación al conjunto propio. Estas expectativas son hipótesis de diseño y no permiten anticipar un porcentaje de acierto.

Evaluar únicamente recortes manuales correctos describiría al clasificador bajo entradas controladas, pero no demostraría el desempeño del sistema completo. Por ello, la precisión del detector no puede utilizarse como precisión final de BCS. Los resultados publicados en conjuntos generales tampoco constituyen resultados del proyecto.

En la validación, el sistema completo obtuvo 44.44 % dentro de ±0.25 y 47.22 % dentro de ±0.50, y no emitió BCS en 6 de las 36 fotografías; no cumple los criterios de éxito (*Model Assessment*, sección 6).

# 8. Dificultades encontradas y hallazgos

Durante el diseño, las dificultades fueron la consolidación del conjunto final, la confirmación de las anotaciones de ambas regiones y la definición de las categorías BCS de salida. También había que concretar la asociación de cajas cuando aparecen varios animales y verificar la integración del procesamiento entre las dos bibliotecas.

Al construir y evaluar el modelo se encontraron seis abstenciones (dos sin par válido y cuatro por asociación ambigua), el sobreajuste visible en validación y una clase 2.25 con solo dos fotografías de entrenamiento. Su análisis está en *Model Assessment*, secciones 4 y 9.
