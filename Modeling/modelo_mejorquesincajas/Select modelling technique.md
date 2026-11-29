<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Select modelling technique/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Modeling Technique Report</h1>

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

- **[1. Selección de la técnica](#1-selección-de-la-técnica)**
- **[2. Definición de los componentes seleccionados](#2-definición-de-los-componentes-seleccionados)**
- **[3. Justificación de YOLO26 para la detección con cajas](#3-justificación-de-yolo26-para-la-detección-con-cajas)**
  - [3.1 Correspondencia con las regiones que se necesitan localizar](#31-correspondencia-con-las-regiones-que-se-necesitan-localizar)
  - [3.2 Obtención de una entrada localizada para el regresor](#32-obtención-de-una-entrada-localizada-para-el-regresor)
  - [3.3 Anotación y gestión del conjunto de imágenes](#33-anotación-y-gestión-del-conjunto-de-imágenes)
  - [3.4 Disponibilidad de una familia adaptable](#34-disponibilidad-de-una-familia-adaptable)
- **[4. Justificación de EfficientNet-B0 como regresor](#4-justificación-de-efficientnet-b0-como-regresor)**
  - [4.1 Adaptación a la predicción de un valor numérico](#41-adaptación-a-la-predicción-de-un-valor-numérico)
  - [4.2 MAE como función de pérdida](#42-mae-como-función-de-pérdida)
  - [4.3 Aprendizaje por transferencia y costo computacional](#43-aprendizaje-por-transferencia-y-costo-computacional)
  - [4.4 Compatibilidad con el entorno de trabajo](#44-compatibilidad-con-el-entorno-de-trabajo)
- **[5. Justificación de seleccionar regresión como salida BCS](#5-justificación-de-seleccionar-regresión-como-salida-bcs)**
- **[6. Requisitos, restricciones y supuestos](#6-requisitos-restricciones-y-supuestos)**
  - [6.1 Requisitos institucionales](#61-requisitos-institucionales)
  - [6.2 Restricciones](#62-restricciones)
  - [6.3 Supuestos](#63-supuestos)

---

# 1. Selección de la técnica

Se selecciona una solución de aprendizaje profundo supervisado con una arquitectura de dos etapas: detección de objetos con YOLO26 y regresión sobre imágenes con EfficientNet-B0 mediante transferencia de aprendizaje.

YOLO26 se utilizará para localizar dos tipos de regiones mediante cajas delimitadoras: la vaca completa y su grupa. EfficientNet-B0 se utilizará como modelo de regresión, tomando como entrada el recorte de la grupa y produciendo un único valor numérico de condición corporal (BCS).

La propuesta establece funciones complementarias. La detección resuelve la localización del animal y de la región que será analizada; la regresión estima el BCS a partir del recorte. Esta separación evita exigir que una misma red realice todas las tareas del procesamiento.

La elección se presenta como una decisión técnica para orientar la construcción del modelo. Su desempeño deberá determinarse cuando se disponga del conjunto de datos final; las ventajas expuestas son fundamentos de selección y beneficios esperados, no resultados obtenidos.

# 2. Definición de los componentes seleccionados

| **Aspecto** | **Selección** |
|----|----|
| Enfoque de aprendizaje | Aprendizaje profundo supervisado |
| Anotación y gestión de imágenes | Roboflow, con cajas de vaca y grupa |
| Técnica de localización | Detección de objetos con cajas delimitadoras |
| Modelo de detección | YOLO26 con Ultralytics y pesos preentrenados |
| Tipos de objeto que se localizarán | Vaca completa y grupa |
| Técnica de predicción de BCS | Regresión (un único valor numérico) |
| Modelo predictivo | EfficientNet-B0 preentrenada, mediante Keras Applications |
| Entrada del regresor | Recorte de la grupa de la vaca seleccionada |
| Función de pérdida | Mean Absolute Error (MAE) |
| Salida final | Valor numérico de BCS estimado |
| Formato de etiquetas | CSV o JSON con imagen, caja de grupa, ID de vaca y BCS real |
| Herramientas previstas | Python, TensorFlow/Keras, Ultralytics y Roboflow |

El rango de valores de BCS que deberá estimar el regresor se establecerá a partir de las etiquetas del conjunto final.

# 3. Justificación de YOLO26 para la detección con cajas

### 3.1 Correspondencia con las regiones que se necesitan localizar

Se selecciona YOLO26 en su modalidad de detección porque permite obtener la ubicación, la clase y una puntuación de confianza para cada objeto identificado. Estas salidas son adecuadas para localizar tanto al animal completo como a su grupa y extraer posteriormente el recorte que recibirá el regresor.

Las dos cajas tienen funciones distintas:

| **Caja delimitadora** | **Región que representa** | **Función dentro de la solución** |
|----|----|----|
| Caja de la vaca | El animal completo dentro de los límites observables de la imagen | Proporcionar una referencia espacial del animal para asociar su grupa |
| Caja de la grupa | La grupa del mismo animal, más pequeña | Delimitar el recorte que se entregará a EfficientNet-B0 para estimar el BCS |

Cada caja se identifica por su clase, no por su tamaño. Las dos cajas son objetos de detección distintos, no dos estimaciones de BCS.

### 3.2 Obtención de una entrada localizada para el regresor

La caja de la grupa permite extraer una región concreta antes de estimar el BCS. La razón para introducir este paso es reducir la variación de encuadre y la presencia de contenido ajeno al área de análisis.

Se espera que el recorte facilite el aprendizaje de patrones dentro de esa región. Esta es una hipótesis de diseño: una caja conserva parte del fondo y su utilidad dependerá de que incluya el contenido relevante sin excluir información necesaria.

La asociación entre la caja de la vaca y la caja de la grupa no es automática y requerirá una regla explícita, además de la revisión de casos ambiguos, especialmente cuando aparezcan varios animales o cajas superpuestas. Las cajas tampoco proporcionan por sí mismas la identidad individual del animal.

### 3.3 Anotación y gestión del conjunto de imágenes

Se selecciona Roboflow para gestionar las imágenes y anotar las cajas de vaca y grupa. Las cajas son la representación suficiente para generar un recorte rectangular, por lo que no se requiere describir el contorno del animal píxel por píxel.

Las etiquetas de BCS se conservarán en un archivo CSV o JSON que mantenga la relación entre imagen, caja de grupa, ID de vaca y BCS real. El ID de vaca es necesario para realizar particiones por animal y evitar que imágenes de una misma vaca aparezcan en entrenamiento y evaluación.

### 3.4 Disponibilidad de una familia adaptable

YOLO26 cuenta con modelos de detección preentrenados en Ultralytics. Estas opciones permiten partir de una arquitectura existente y adaptarla a las dos clases del proyecto.

La elección de una variante concreta de tamaño se reserva para la construcción del modelo, de acuerdo con los recursos disponibles. No se atribuye a YOLO26 una superioridad ya comprobada en las fotografías del proyecto.

# 4. Justificación de EfficientNet-B0 como regresor

### 4.1 Adaptación a la predicción de un valor numérico

Se propone EfficientNet-B0 adaptada con una salida de un único valor numérico, sin softmax. El modelo recibirá el recorte de la grupa y producirá directamente el BCS estimado.

| **Etapa** | **Descripción** |
|----|----|
| 1\. Recorte de grupa | Región obtenida a partir de la caja detectada por YOLO26 |
| 2\. EfficientNet-B0 | Base preentrenada que extrae características visuales |
| 3\. GlobalAveragePooling2D | Resume los mapas de características en un vector |
| 4\. Dense(1), activación lineal | Produce un único valor numérico sin restringirlo a categorías |
| 5\. BCS estimado | Salida final del modelo |

La activación lineal permite que la salida tome valores continuos dentro del rango de BCS, en lugar de asignar una categoría.

### 4.2 MAE como función de pérdida

Se utilizará Mean Absolute Error (MAE) como función de pérdida porque penaliza de forma proporcional la diferencia entre la calificación real y la predicción. Por ejemplo, si el BCS real es 3.00 y la predicción es 3.25, el error absoluto es 0.25.

Esta medida se expresa en las mismas unidades que el BCS, lo que facilita interpretar el error del modelo directamente sobre la escala de condición corporal.

### 4.3 Aprendizaje por transferencia y costo computacional

EfficientNet-B0 está disponible en Keras Applications con pesos preentrenados, lo que permite aprovechar características visuales previamente aprendidas y reducir la necesidad de aprender todas las representaciones desde una inicialización aleatoria. Esta decisión es pertinente dado el tamaño limitado del conjunto de imágenes, aunque no garantiza que su volumen o diversidad sean suficientes.

Se selecciona la variante B0 por ser la de menor tamaño dentro de la familia, adecuada para comenzar con una arquitectura de capacidad contenida antes de justificar modelos mayores. El preentrenamiento no implica que la red conozca la escala de BCS; esa relación se aprenderá con las etiquetas del proyecto, y el tamaño de la red tampoco elimina el riesgo de sobreajuste.

### 4.4 Compatibilidad con el entorno de trabajo

La disponibilidad de EfficientNet-B0 en TensorFlow/Keras permite integrar el regresor al trabajo previsto en Python y cuadernos de Colab o Jupyter Notebook, y cumple con el requisito de utilizar Keras o PyTorch. Esto evita desarrollar desde cero una arquitectura convolucional completa y permite concentrar la adaptación en la tarea de regresión.

# 5. Justificación de seleccionar regresión como salida BCS

La regresión permite estimar directamente un score numérico y considerar la distancia entre valores de BCS. A diferencia de una salida categórica convencional, un error de 0.25 se penaliza menos que uno de 1.00, lo que es coherente con el carácter ordenado de la escala.

Además, se selecciona para compararla con el modelo de clasificación con cajas (`modelo_con_cajas`), sin asumir previamente que obtendrá mejores resultados. Para aislar esta diferencia, ambos estimadores utilizarán los mismos recortes, el mismo backbone, las mismas particiones por vaca y un presupuesto de ajuste comparable.

Idealmente se compartirá el mismo detector. Si se utilizan implementaciones distintas de YOLO, la comparación principal de los estimadores se realizará sobre recortes compartidos. Esa comparación no se hizo en la fase de Modeling; se hizo después, con un mismo protocolo, en *Evaluate Results*, donde la regresión obtuvo un MAE por vaca de 0.282 y la clasificación de 0.328.

La selección de regresión es una recomendación de diseño para esta versión. Su justificación es la naturaleza numérica y ordenada del BCS y la posibilidad de una comparación controlada, no un resultado experimental todavía inexistente.

# 6. Requisitos, restricciones y supuestos

### 6.1 Requisitos institucionales

El requisito establecido es utilizar Keras o PyTorch, por ser los frameworks vistos en clase. No se han identificado otros requisitos institucionales específicos.

### 6.2 Restricciones

Por el momento no se han detectado restricciones institucionales. Sin embargo, debe considerarse una limitación técnica relevante: se dispone de 335 imágenes de 66 vacas (331 para el regresor, porque se excluyen IMG_0633 a IMG_0636). Esta cantidad puede limitar la generalización y aumentar el riesgo de sobreajuste.

### 6.3 Supuestos

La técnica seleccionada parte de los siguientes supuestos sobre los datos. La tercera columna los compara con *Data Description Report* y con Data Preparation.

| **Supuesto** | **Qué supone la técnica** | **Comparación con los datos** |
|----|----|----|
| Anotación consistente | Las imágenes tendrán cajas de vaca y de grupa anotadas de forma consistente. | *Data Description Report*, sección 7, decía que faltaban anotaciones espaciales; se crearon en Data Preparation (*Format Data — Modelo con cajas*: 670 cajas en 335 fotografías). |
| Información suficiente | La región de la grupa contendrá información visual suficiente para estimar el BCS. | *Data Description Report*, sección 6: todas las fotografías son de la región posterior. Se comprueba en *asses model*. |
| Identidad | Cada fotografía corresponde al Cow ID registrado, que solo se usa para que todas las fotografías de una vaca queden en la misma partición; no es una variable de entrada. | *Data Description Report*, sección 6: el Cow ID es categórico y define el grupo de partición. IMG_0633 a IMG_0636 están registradas para dos vacas y se excluyen del regresor. |
| Valor continuo | El BCS se puede estimar como un número continuo, sin restringirlo a categorías. | *Data Description Report*, sección 6: el BCS es ordinal, en pasos de 0.25; sección 7: los datos van de 2.25 a 3.75. La salida lineal no está acotada a ese rango. |

Los supuestos son consistentes con los datos. La única diferencia, las cuatro fotografías con dos vacas registradas, se resuelve en este modelo sin regresar a Data Preparation.
