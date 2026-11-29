<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Select modelling technique/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Modeling Technique Report</h1>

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

- **[1. Selección de la técnica](#1-selección-de-la-técnica)**
- **[2. Definición de los componentes seleccionados](#2-definición-de-los-componentes-seleccionados)**
- **[3. Justificación de YOLO26 para la detección con cajas](#3-justificación-de-yolo26-para-la-detección-con-cajas)**
  - [3.1 Correspondencia con las regiones que se necesitan localizar](#31-correspondencia-con-las-regiones-que-se-necesitan-localizar)
  - [3.2 Obtención de una entrada localizada para el clasificador](#32-obtención-de-una-entrada-localizada-para-el-clasificador)
  - [3.3 Representación suficiente para generar recortes](#33-representación-suficiente-para-generar-recortes)
  - [3.4 Disponibilidad de una familia adaptable](#34-disponibilidad-de-una-familia-adaptable)
- **[4. Justificación de EfficientNet como clasificador](#4-justificación-de-efficientnet-como-clasificador)**
  - [4.1 Adecuación a la predicción de una categoría](#41-adecuación-a-la-predicción-de-una-categoría)
  - [4.2 Aprendizaje por transferencia](#42-aprendizaje-por-transferencia)
  - [4.3 Capacidad y costo computacional](#43-capacidad-y-costo-computacional)
  - [4.4 Compatibilidad con el entorno de trabajo](#44-compatibilidad-con-el-entorno-de-trabajo)
- **[5. Justificación de seleccionar clasificación como única salida BCS](#5-justificación-de-seleccionar-clasificación-como-única-salida-bcs)**
- **[6. Supuestos de modelado](#6-supuestos-de-modelado)**
- **[Referencias](#referencias)**

---

# 1. Selección de la técnica

Se selecciona una solución de aprendizaje profundo supervisado que integra detección de objetos con YOLO26 y clasificación de imágenes con EfficientNet mediante transferencia de aprendizaje.

YOLO26 se utilizará para localizar dos tipos de regiones mediante cajas delimitadoras: la vaca completa y su grupa. EfficientNet se utilizará como único modelo de predicción de la categoría de condición corporal, tomando como entrada el recorte de la grupa correspondiente a la vaca.

La propuesta establece funciones complementarias. La detección resuelve la localización del animal y de la región que será analizada; la clasificación asigna una categoría BCS al recorte. Esta separación permite seleccionar un solo enfoque para la predicción final sin exigir que una misma red realice todas las tareas del procesamiento.

# 2. Definición de los componentes seleccionados

| **Aspecto** | **Selección** |
|----|----|
| Enfoque de aprendizaje | Aprendizaje profundo supervisado |
| Técnica de localización | Detección de objetos con cajas delimitadoras |
| Modelo de detección | YOLO26 |
| Tipos de objeto que se localizarán | Vaca completa y grupa |
| Técnica de predicción de BCS | Clasificación multiclase |
| Modelo predictivo | EfficientNet adaptada mediante aprendizaje por transferencia |
| Entrada del clasificador | Recorte de la grupa de la vaca seleccionada |
| Salida final | Categoría BCS con mayor puntuación de salida. |
| Herramientas previstas | Python, TensorFlow/Keras y Ultralytics. |


# 3. Justificación de YOLO26 para la detección con cajas

### 3.1 Correspondencia con las regiones que se necesitan localizar

Se selecciona YOLO26 en su modalidad de detección porque permite obtener la ubicación, la clase y una puntuación de confianza para cada objeto identificado. Estas salidas son adecuadas para localizar tanto al animal completo como a su grupa y extraer posteriormente el recorte destinado a clasificación.

Las dos cajas tienen funciones distintas:

| Caja Delimitadora | Región que representa | Función dentro de la solución |
|----|----|----|
| Caja del animal completo | La vaca en la imagen, dentro de los límites observables | Ubicar al animal y proporcionar una referencia espacial para asociar la grupa |
| Caja de la grupa | La grupa del mismo animal, que ocupa una región más pequeña | Delimitar el contenido que se recortará y entregará a EfficientNet |

Cada caja se identifica por su clase, no por su tamaño. Las dos cajas son objetos de detección distintos, no dos predicciones de BCS.

### 3.2 Obtención de una entrada localizada para el clasificador

La caja de la grupa permite extraer una región concreta antes de asignar la categoría BCS. La razón para introducir este paso es reducir la variación de encuadre y la presencia de contenido ajeno al área seleccionada para el análisis.

Se espera que el recorte facilite el aprendizaje de patrones dentro de esa región. Esta es una hipótesis de diseño: una caja conserva parte del fondo y su utilidad dependerá de que incluya el contenido relevante sin excluir información necesaria.

La caja de la vaca completa aporta contexto espacial para asociar cada grupa con el animal correspondiente. Esa asociación no queda garantizada por YOLO26 y requerirá una regla explícita, especialmente cuando aparezcan varios animales o cajas superpuestas. Las dos detecciones no proporcionan por sí mismas una identidad individual del animal.

### 3.3 Representación suficiente para generar recortes

Se eligen cajas porque el producto que necesita el clasificador es un recorte rectangular. La detección ofrece una representación directa para obtenerlo sin requerir que el contorno del animal se describa píxel por píxel.

La segmentación de instancias proporciona máscaras o contornos más detallados \[1\]. Para la propuesta actual, ese nivel de delimitación no se considera indispensable como punto de partida. Además, anotar cajas requiere menos trabajo que dibujar máscaras. Esta diferencia justifica su viabilidad inicial, aunque no demuestra una mayor precisión para predecir BCS.

### 3.4 Disponibilidad de una familia adaptable

YOLO26 cuenta con modelos de detección preentrenados y variantes de distinto tamaño \[2\]. Estas opciones permiten partir de una arquitectura existente y adaptarla a las regiones de interés del proyecto.

Su selección se sustenta en la disponibilidad de un flujo documentado de detección, adaptación e inferencia. La elección de una variante concreta de tamaño se reserva para la construcción del modelo, de acuerdo con los recursos disponibles. No se atribuye a YOLO26 una superioridad ya comprobada en las fotografías del proyecto.

# 4. Justificación de EfficientNet como clasificador

### 4.1 Adecuación a la predicción de una categoría

Se propone EfficientNet para clasificación multiclase porque el resultado seleccionado para esta versión de la solución es una categoría BCS.

El modelo recibirá el recorte de la grupa y producirá puntuaciones para las categorías establecidas.

La adaptación conceptual consiste en utilizar EfficientNet como base de extracción de características y una salida de clasificación con activación softmax. La categoría con mayor puntuación será la predicción del modelo. La puntuación de salida no debe interpretarse automáticamente como una probabilidad calibrada de acierto.

Esta formulación permite mantener una correspondencia explícita entre las etiquetas utilizadas para supervisar el aprendizaje y las categorías entregadas como resultado. La recomendación resulta apropiada para una salida categórica; si el objetivo se redefiniera como una estimación numérica continua, habría que reconsiderar la técnica.

### 4.2 Aprendizaje por transferencia

EfficientNet está disponible en TensorFlow/Keras con pesos preentrenados en ImageNet y permite utilizar la base sin su capa original de clasificación. Esto facilita adaptar una arquitectura existente a las categorías propias del proyecto.

Se selecciona aprendizaje por transferencia para aprovechar características visuales aprendidas previamente y reducir la necesidad de aprender todas las representaciones desde una inicialización aleatoria. Esta decisión es pertinente mientras se consolida un conjunto de imágenes propio de alcance limitado, aunque no garantiza que su volumen o diversidad sean suficientes.

El preentrenamiento tampoco implica que la red conozca las categorías BCS. La relación entre los recortes y esas categorías se aprenderá mediante las etiquetas específicas del proyecto.

### 4.3 Capacidad y costo computacional

EfficientNet fue desarrollada como una familia de redes convolucionales que estudia el equilibrio entre profundidad, anchura y resolución de entrada \[3\]. Se selecciona como una base inicial de menor tamaño dentro de esa familia, adecuada para comenzar con una capacidad contenida antes de justificar arquitecturas mayores.

La razón de esta elección es mantener una relación manejable entre complejidad, recursos de entrenamiento y capacidad de representación. No se utiliza como fundamento una supuesta precisión ya alcanzada sobre las vacas del proyecto. El tamaño de la red tampoco elimina el riesgo de sobreajuste.

### 4.4 Compatibilidad con el entorno de trabajo

La disponibilidad de EfficientNet en TensorFlow/Keras permite integrar el clasificador al trabajo previsto en Python y cuadernos de Colab o Jupyter Notebook. Esto evita desarrollar desde cero una arquitectura convolucional completa y permite concentrar la adaptación en la tarea de clasificación.

# 5. Justificación de seleccionar clasificación como única salida BCS

Para la propuesta actual se define un único clasificador EfficientNet, sin incorporar simultáneamente una rama de regresión de BCS. Esto establece un resultado final concreto y mantiene acotada la primera construcción de la solución.

No existe una obligación técnica de incluir clasificación y regresión al mismo tiempo. La decisión debe responder al tipo de salida que se necesita. En este caso se comenzará con categorías explícitas, siempre que correspondan con las etiquetas finales y con el objetivo del proyecto.

La clasificación también tiene una limitación relevante: las categorías BCS tienen un orden, y una salida softmax convencional no representa por sí sola la distancia entre ellas. Este aspecto deberá considerarse al desarrollar el modelo y no permite afirmar que la clasificación sea intrínsecamente superior a la regresión.

La selección de clasificación es una recomendación de diseño para esta versión. Su justificación es la claridad de la salida categórica y la delimitación de un único modelo predictivo, no una comparación experimental todavía inexistente.

# 6. Supuestos de modelado

La técnica seleccionada parte de los siguientes supuestos sobre los datos. La tercera columna los compara con *Data Description Report* y con Data Preparation.

| **Supuesto** | **Qué supone la técnica** | **Comparación con los datos** |
|----|----|----|
| Identidad | Cada fotografía corresponde al Cow ID registrado, que solo se usa para que todas las fotografías de una vaca queden en la misma partición; no es una variable de entrada. | *Data Description Report*, sección 6: el Cow ID es categórico y define el grupo de partición. IMG_0633 a IMG_0636 están registradas para dos vacas y se excluyen del clasificador. |
| Una etiqueta por vaca | Cada vaca tiene un solo BCS. | Seis vacas tienen dos calificaciones que difieren 0.25; *Select Data* conserva la menor. |
| Categorías | El BCS se trata como siete categorías (2.25 a 3.75); la salida softmax no representa la distancia entre ellas. | *Data Description Report*, sección 6: el BCS es ordinal; sección 7: los datos del CAETEC van de 2.25 a 3.75. El modelo no puede predecir fuera de ese rango. |
| Cajas | Cada fotografía tiene una caja delimitadora *cow* (vaca) y una *ass* (grupa). | *Data Description Report*, sección 7, decía que faltaban anotaciones espaciales; se crearon en Data Preparation (*Format Data — Modelo con cajas*: 670 cajas en 335 fotografías). |
| Región útil | La grupa contiene la información visual del BCS. | *Data Description Report*, sección 6: todas las fotografías son de la región posterior. |
| Formato | Entrada RGB de 224 × 224 con relleno, sin deformar. | *Data Description Report*, sección 6: las imágenes son RGB; los HEIC se convirtieron a JPEG en Data Preparation. |
| Aprendizaje por transferencia | Las características aprendidas con ImageNet son útiles para la grupa, aunque no conocen el BCS. | Se comprueba en *Model Assessment*. |

Los supuestos son consistentes con los datos. La única diferencia, las cuatro fotografías con dos vacas registradas, se resuelve en este modelo sin regresar a Data Preparation.

# Referencias

\[1\] Ultralytics. Segmentación de instancias, documentación. https://docs.ultralytics.com/tasks/segment/

\[2\] Ultralytics. YOLO26, documentación del modelo. https://docs.ultralytics.com/models/yolo26/

\[3\] Tan, M. y Le, Q. V. (2019). EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks. ICML 2019. arXiv:1905.11946. https://arxiv.org/abs/1905.11946
