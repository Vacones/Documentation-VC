<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Dataset_chino/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Dataset Description Report</h1>

*Dataset de Huang et al.*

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

- **[1. Objetivo del reporte](#1-objetivo-del-reporte)**
- **[2. Origen y adquisición de las imágenes](#2-origen-y-adquisición-de-las-imágenes)**
- **[3. Composición y volumen del dataset](#3-composición-y-volumen-del-dataset)**
- **[4. Organización y estructura de la información](#4-organización-y-estructura-de-la-información)**
- **[5. Variable objetivo y cobertura de BCS](#5-variable-objetivo-y-cobertura-de-bcs)**
- **[6. Cámaras, vistas e identidad de los animales](#6-cámaras-vistas-e-identidad-de-los-animales)**
- **[7. Calidad y consistencia de los datos](#7-calidad-y-consistencia-de-los-datos)**
- **[8. Preparación y uso durante el modelado](#8-preparación-y-uso-durante-el-modelado)**
- **[9. Alcance y limitaciones](#9-alcance-y-limitaciones)**
- **[Referencias](#referencias)**

---

# 1. Objetivo del reporte

Este reporte describe el origen, la composición, la organización y las características del dataset chino de vacas lecheras publicado por Huang et al. y distribuido mediante Science Data Bank. El conjunto se documenta como la segunda fuente en orden de prioridad del proyecto, después de las nuevas fotografías de CAETEC.

El propósito es establecer qué contiene el dataset, cómo se relacionan sus imágenes con las anotaciones y las clases BCS, qué limitaciones presenta y bajo qué condiciones podría incorporarse después de comparar los dos modelos desarrollados inicialmente con CAETEC.

# 2. Origen y adquisición de las imágenes

El recurso se publica con el título Dairy cow body condition score target detection data set. Su objetivo original es apoyar tareas de detección de vacas y estimación de Body Condition Score (BCS) mediante imágenes de ganado lechero obtenidas con tres configuraciones de cámara.

La fuente oficial se encuentra en Science Data Bank y el artículo descriptivo fue publicado en China Scientific Data. El equipo descargó y revisó la estructura local del conjunto. Este reporte conserva los resultados de esa revisión, pero no interpreta la publicación como autorización automática para redistribuir los archivos; las condiciones de uso deberán confirmarse antes de cualquier liberación externa.

# 3. Composición y volumen del dataset

El conjunto local revisado contiene imágenes JPG y archivos XML en formato Pascal VOC. La estructura presenta una anotación XML correspondiente para cada imagen y utiliza cinco valores discretos de BCS.

| **Elemento** | **Cantidad** | **Interpretación** |
|----|----|----|
| Imágenes JPG | 53,566 | Datos visuales utilizados como entrada. |
| Anotaciones XML | 53,566 | Archivos Pascal VOC asociados con las imágenes. |
| Pares imagen-anotación | 53,566 | Correspondencia uno a uno reportada en la revisión local. |
| Clases BCS | 5 | Valores discretos entre 3.25 y 4.25. |
| Cámaras | 3 | GS, L y R. |
| Resolución inspeccionada | 1,920 x 1,080 | Dimensiones observadas en los archivos revisados. |

Las imágenes inspeccionadas tienen resolución de 1,920 x 1,080 píxeles. Esta observación describe los archivos revisados por el equipo y deberá verificarse de forma automatizada sobre el inventario completo antes de fijar un procesamiento único.

# 4. Organización y estructura de la información

Las imágenes y los XML se organizan como pares. Los nombres de archivo codifican la clase BCS, la cámara, un consecutivo y, cuando el patrón lo permite, una referencia de identidad. Los XML almacenan la información necesaria para localizar la vaca dentro de la imagen.

| **Campo o señal** | **Tipo** | **Función dentro del dataset** |
|----|----|----|
| Archivo JPG | Imagen RGB | Entrada visual para detección y clasificación. |
| filename / path | Texto | Relaciona el XML con la imagen correspondiente. |
| class / object name | Ordinal | Representa la clase BCS del objeto anotado. |
| width, height, depth | Numérica | Describe las dimensiones registradas en el XML. |
| bndbox | Coordenadas | Localiza la vaca mediante xmin, ymin, xmax y ymax. |
| camera / filename | Categórica | Identifica la vista GS, L o R y la secuencia. |
| Identidad en nombre | Categórica | Permite agrupar por animal cuando el patrón es recuperable. |

La caja delimitadora define una región espacial y no reemplaza la etiqueta BCS. Para el enfoque con recorte o región de interés, la clase seguirá siendo el objetivo del clasificador, mientras que bndbox servirá para localizar el animal.

# 5. Variable objetivo y cobertura de BCS

La variable objetivo es el Body Condition Score expresado en una escala de cinco puntos. El dataset contiene cinco clases: 3.25, 3.50, 3.75, 4.00 y 4.25. El rango está concentrado en condiciones corporales medias y altas y no incluye las clases 2.25, 2.50, 2.75 y 3.00 observadas actualmente en CAETEC.

| **BCS** | **Presencia en Huang** | **Relación con CAETEC actual** |
|----|----|----|
| 3.25 | Sí | Clase compartida. |
| 3.50 | Sí | Clase compartida. |
| 3.75 | Sí | Clase compartida. |
| 4.00 | Sí | No observada en los registros actuales de CAETEC. |
| 4.25 | Sí | No observada en los registros actuales de CAETEC. |

La coincidencia parcial de clases impide asumir que ambos datasets pueden combinarse directamente. Las clases 3.25, 3.50 y 3.75 se superponen; 4.00 y 4.25 solo aparecen en Huang dentro de los datos revisados, mientras que las cuatro clases inferiores observadas en CAETEC no están representadas en Huang.

# 6. Cámaras, vistas e identidad de los animales

El conjunto utiliza tres identificadores de cámara. GS corresponde a una vista cenital y concentra la mayor parte de los archivos. L y R representan vistas diagonales laterales. La distribución de BCS no es idéntica entre cámaras, por lo que la cámara puede quedar asociada con la etiqueta y funcionar como un atajo no deseado para el modelo.

| **Cámara** | **Vista** | **Consideración para el modelado** |
|----|----|----|
| GS | Cenital | Concentra la mayoría; puede incluir marca temporal. |
| L | Diagonal lateral izquierda | La identidad no siempre se recupera del nombre. |
| R | Diagonal lateral derecha | La identidad no siempre se recupera del nombre. |

El análisis local recuperó 5,403 identificadores distinguibles a partir de los nombres de archivo. Esta cifra no debe interpretarse como un conteo confirmado de animales únicos. Además, 8,972 archivos de las cámaras L o R utilizan un patrón que no permite relacionarlos de manera segura con una vaca específica.

Cuando la identidad no pueda recuperarse, esos archivos no deberán distribuirse aleatoriamente entre entrenamiento y prueba. Podrán utilizarse únicamente bajo una estrategia que controle secuencia, cámara y origen, o excluirse de la evaluación de generalización por animal.

# 7. Calidad y consistencia de los datos

La relación uno a uno entre JPG y XML facilita verificar completitud y utilizar las cajas delimitadoras. Sin embargo, la calidad del conjunto no depende solo de que ambos archivos existan. Deben comprobarse dimensiones, coordenadas válidas, cajas dentro de los límites de la imagen, correspondencia entre class y object/name, y ausencia de pares duplicados.

También se observan factores contextuales que podrían introducir sesgo: marcas de pintura, elementos de la instalación, diferencias de iluminación y una marca temporal en imágenes GS. Si estos elementos se correlacionan con las clases, un modelo podría utilizarlos en lugar de aprender la morfología corporal.

La cobertura de BCS es limitada y no representa vacas con condición inferior a 3.25. La procedencia, cámaras y entorno difieren de las fotografías manuales de CAETEC. Por ello, un buen resultado interno en Huang no demuestra generalización al dominio objetivo.

# 8. Preparación y uso durante el modelado

El dataset Huang no se utilizará en la comparación inicial. Primero se entrenarán y evaluarán con CAETEC dos modelos BCS: uno con imágenes completas y otro con la vaca o región de interés localizada mediante anotaciones en Roboflow.

Después de identificar el enfoque con mejor desempeño, Huang se preparará en la representación compatible: imágenes completas si funciona mejor el primer modelo, o imágenes recortadas a partir de sus cajas Pascal VOC si funciona mejor el segundo. Las alternativas posteriores serán combinar datos compatibles, utilizar Huang para preentrenamiento y ajuste con CAETEC, o excluirlo si la transferencia empeora el desempeño.

La preparación deberá convertir los XML a una tabla o manifiesto reproducible, validar las cajas, estandarizar dimensiones y normalización, conservar cámara e identidad cuando estén disponibles y definir particiones que eviten compartir animales, secuencias o contextos entre entrenamiento y evaluación. Cualquier combinación deberá documentar la política aplicada a clases que existen solo en uno de los datasets.

# 9. Alcance y limitaciones

Este documento describe la estructura y el uso previsto del dataset; no certifica todavía que cada imagen, XML, identificador o caja haya superado una auditoría automatizada completa. Tampoco establece que Huang sea equivalente a CAETEC ni que deba combinarse con él.

Las limitaciones principales son la cobertura restringida de BCS, la identidad incompleta en parte de los nombres, el posible sesgo por cámara y contexto, la diferencia de dominio respecto a CAETEC y la necesidad de validar las condiciones de uso antes de redistribuir imágenes. El conjunto conserva valor por su volumen y sus anotaciones espaciales, pero su incorporación dependerá de la evidencia obtenida con los modelos de CAETEC.

# Referencias

Huang, H. et al. (2025). A dataset of target detection for dairy cow body condition scores. China Scientific Data. https://doi.org/10.11922/11-6035.csd.2024.0126.zh

Science Data Bank. Dairy cow body condition score target detection data set. https://doi.org/10.57760/sciencedb.16704

Science Data Bank. Página de distribución utilizada por el equipo. https://www.scidb.cn/en/detail?dataSetId=16b8bdaf31ee4c8b9891fc7e9df6e41c
