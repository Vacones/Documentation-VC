<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Format Data — Modelo con cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Format Data</h1>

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

- **[1. Objetivo](#1-objetivo)**
- **[2. Datos de entrada](#2-datos-de-entrada)**
- **[3. Formateo de los datos mediante Roboflow](#3-formateo-de-los-datos-mediante-roboflow)**
- **[4. Organización de los archivos exportados](#4-organización-de-los-archivos-exportados)**
- **[5. Estructura del formato COCO JSON](#5-estructura-del-formato-coco-json)**
- **[6. Representación de las cajas delimitadoras](#6-representación-de-las-cajas-delimitadoras)**
- **[7. Representación de las etiquetas ID y BCS](#7-representación-de-las-etiquetas-id-y-bcs)**
- **[8. Resultado del formateo](#8-resultado-del-formateo)**

---

# 1. Objetivo

Documentar las modificaciones de formato realizadas sobre el conjunto de datos obtenido durante la etapa Construct Data, con el propósito de representar las imágenes y sus anotaciones mediante una estructura estandarizada para ser utilizadas en un modelo con bounding boxes.

En este caso, las fotografías de las vacas y las anotaciones de sus regiones de interés se organizaron y exportaron en formato COCO JSON (*Common Objects in Context*) mediante la plataforma Roboflow.

# 2. Datos de entrada

Se utilizaron las imágenes provenientes de la etapa Construct Data, correspondientes a fotografías de vacas capturadas desde una perspectiva posterior.

Las fotografías fueron incorporadas a Roboflow, donde se realizaron anotaciones mediante cajas delimitadoras (*bounding boxes*) para identificar dos regiones:

- **cow:** región correspondiente al cuerpo visible de la vaca.

- **ass:** región correspondiente a la grupa de la vaca.

Adicionalmente, cada fotografía cuenta con etiquetas que permiten identificar al animal y su calificación de condición corporal (*Body Condition Score*, BCS).

Estas etiquetas contienen dos datos principales:

- **ID de la vaca:** identificador que permite relacionar diferentes fotografías de un mismo animal.

- **BCS:** calificación de la condición corporal asociada a la vaca.

Una vez completado el etiquetado, se procedió a organizar y exportar los datos en un formato estructurado.

Todo el equipo anotó las cajas en Roboflow. En cada fotografía se dibujó primero la caja *cow*, alrededor de la vaca completa, y después la caja *ass*. La regla para la caja *ass* la dio un agrónomo que apoyó al equipo, a partir de las partes en las que se fija al calificar el BCS: el borde superior va donde se ven los huesos de la columna y el borde inferior llega justo por encima de la ubre, donde terminan los muslos. El equipo revisó las cajas entre todos y, al final, el agrónomo confirmó que eran correctas. La exportación aprobada tiene exactamente una caja *cow* y una *ass* por fotografía (sección 8), y antes de entrenar el código de cada modelo comprueba que cada caja corresponda a una imagen existente, quede dentro de la fotografía y tenga una clase válida.

# 3. Formateo de los datos mediante Roboflow

Para realizar el formateo se utilizó Roboflow, una plataforma que permite administrar imágenes, almacenar etiquetas y exportar anotaciones en diferentes formatos.

Se seleccionó el formato **COCO JSON**, el cual permite representar las anotaciones de múltiples imágenes dentro de un mismo archivo JSON.

Esta conversión permitió pasar de una representación visual de las cajas delimitadoras a una representación estructurada mediante identificadores, categorías, coordenadas numéricas y metadatos asociados a las fotografías.

El proceso de formateo consistió en:

1.  Organizar las imágenes etiquetadas dentro del proyecto de Roboflow.

2.  Mantener las categorías cow y ass asociadas a sus respectivas cajas delimitadoras.

3.  Conservar las etiquetas correspondientes al ID de la vaca y su BCS.

4.  Seleccionar COCO JSON como formato de exportación.

5.  Exportar las fotografías junto con sus anotaciones y metadatos.

6.  Obtener los archivos \_annotations.coco.json correspondientes a las particiones del dataset.

Este procedimiento permitió obtener una representación estandarizada de los datos sin modificar el significado de las anotaciones ni de las etiquetas originales.

# 4. Organización de los archivos exportados

El dataset exportado desde Roboflow se organizó en tres directorios:

- **train:** contiene las imágenes correspondientes a la partición de entrenamiento.

- **valid:** contiene las imágenes correspondientes a la partición de validación.

- **test:** contiene las imágenes correspondientes a la partición de prueba.

Cada directorio incluye las fotografías y un archivo denominado \_annotations.coco.json, que almacena la información de las anotaciones y los metadatos de las imágenes.

La estructura general del conjunto de datos es la siguiente:

dataset/

├── train/

│ ├── \_annotations.coco.json

│ └── \[imágenes JPG\]

│

├── valid/

│ ├── \_annotations.coco.json

│ └── \[imágenes JPG\]

│

└── test/

├── \_annotations.coco.json

└── \[imágenes JPG\]

Esta organización permite relacionar las fotografías con sus respectivas anotaciones y etiquetas mediante una estructura de archivos consistente.

# 5. Estructura del formato COCO JSON

El archivo COCO JSON contiene la información de las imágenes y sus anotaciones organizada mediante diferentes campos.

Los tres componentes principales son:

**images**

Contiene los registros de las fotografías, incluyendo:

- Identificador de la imagen (id).

- Nombre del archivo (file_name).

- Ancho de la imagen (width).

- Alto de la imagen (height).

- Metadatos adicionales (extra).

- Etiquetas del animal (extra.user_tags).

Dentro de extra.user_tags se almacenan el identificador de la vaca y su calificación BCS, que se explican en la sección 7.

**categories**

Define las categorías utilizadas para identificar las regiones anotadas.

En el archivo exportado se encuentran las siguientes categorías:

| **ID** | **Categoría** | **Descripción**  |
|--------|---------------|------------------|
| 1      | ass           | Grupa de la vaca |
| 2      | cow           | Vaca             |

El ID 0 corresponde a la categoría general del proyecto (Vacones-BCS-Cajas-v2-Aprobado), que no se usa en ninguna anotación. Todos los modelos con cajas usan esta misma exportación. Para entrenar YOLO hay dos copias en ese formato, con las mismas fotografías, cajas y particiones, pero con las clases numeradas al revés: la que convirtió el equipo (carpeta Vacones_BCS_YOLO_20261028_013347_UTC_d1ca63ab_VERIFICADO), con 0 = cow y 1 = ass, y la que genera Roboflow en formato YOLO, con 0 = ass y 1 = cow. Por eso los documentos de Modeling pueden mostrar números distintos y los modelos identifican las clases por su nombre, no por su número.

**annotations**

Contiene las anotaciones de las cajas delimitadoras y su relación con las fotografías.

Cada registro incluye:

| **Campo**    | **Descripción**                     |
|--------------|-------------------------------------|
| id           | Identificador de la anotación       |
| image_id     | Identificador de la fotografía      |
| category_id  | Categoría de la región anotada      |
| bbox         | Coordenadas de la caja delimitadora |
| area         | Área de la caja delimitadora        |
| iscrowd      | Indicador de agrupación de objetos  |
| segmentation | Información de segmentación         |

Las anotaciones se relacionan con los registros de images mediante el campo image_id, lo que permite asociar las cajas delimitadoras con las etiquetas del animal correspondiente.

# 6. Representación de las cajas delimitadoras

Una de las características principales del formato COCO JSON es la representación numérica de las cajas delimitadoras.

Cada caja se almacena mediante cuatro valores:

\[x, y, width, height\]

Donde:

- **x:** posición horizontal de la esquina superior izquierda.

- **y:** posición vertical de la esquina superior izquierda.

- **width:** ancho de la caja.

- **height:** alto de la caja.

Los valores se expresan en píxeles con respecto a las dimensiones de la fotografía.

La representación mediante coordenadas permite almacenar la ubicación de las regiones de interés sin modificar directamente los píxeles de la fotografía para incorporar las cajas.

# 7. Representación de las etiquetas ID y BCS

Además de las cajas delimitadoras, el archivo COCO JSON exportado conserva información adicional sobre las fotografías mediante el campo extra.

Dentro de este campo se encuentra user_tags, que contiene las etiquetas asignadas en Roboflow.

Estas etiquetas permiten conservar dos características importantes del conjunto de datos:

**Identificador de la vaca**

Permite reconocer a qué animal pertenece cada fotografía, incluso cuando existen múltiples imágenes de una misma vaca.

**Calificación BCS**

Representa la condición corporal asignada al animal y se almacena mediante una etiqueta con el formato BCS_valor.

Por ejemplo:

- BCS_2_5 representa un BCS de 2.50.

- BCS_2_75 representa un BCS de 2.75.

- BCS_3 representa un BCS de 3.00.

- BCS_3_25 representa un BCS de 3.25.

De esta manera, la información de cada fotografía queda representada mediante dos componentes relacionados:

- **Anotaciones espaciales:** identifican las regiones cow y ass mediante cajas delimitadoras.

- **Etiquetas de la imagen:** conservan el identificador de la vaca y su calificación BCS.

La relación entre ambos componentes se establece mediante el identificador de la imagen.

Las etiquetas ID y BCS se asocian a la fotografía, no a cada caja delimitadora.

# 8. Resultado del formateo

Como resultado de la etapa Format Data, se obtuvo un conjunto de imágenes y anotaciones estructurado en formato COCO JSON.

Las fotografías conservaron la información visual de las vacas, mientras que las regiones etiquetadas quedaron representadas mediante coordenadas numéricas y categorías identificables.

Adicionalmente, se conservaron las etiquetas correspondientes al identificador de cada animal y su calificación BCS dentro de los metadatos de las imágenes.

El conjunto de datos resultante contiene:

- Fotografías de las vacas en formato JPG.

- Anotaciones de las regiones cow y ass.

- Coordenadas de las cajas delimitadoras en formato COCO.

- Identificadores de las vacas mediante etiquetas.

- Calificaciones BCS asociadas a las fotografías.

- Archivos JSON que relacionan imágenes, categorías, anotaciones y metadatos.

- Organización de los archivos en las particiones train, valid y test.

En total son 335 fotografías de 66 vacas con 670 cajas (una cow y una ass por fotografía). La partición es por vaca y es la misma de Construct Data: entrenamiento (carpeta train) con 243 fotografías (46 vacas), validación (valid) con 36 (10 vacas) y prueba (test) con 56 (10 vacas).

De esta manera, se realizaron las modificaciones sintácticas necesarias para representar los datos en un formato estandarizado, sin alterar el significado de las imágenes, las regiones identificadas ni las etiquetas asociadas a cada animal.

Dataset exportado en COCO [<u>Vacones BCS - Cajas v2 Aprobado</u>](https://drive.google.com/drive/u/2/folders/1sviTa5XX8OIknEeYEVx3nV5plC8Gz1uN)
