<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Dataset_nuevas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Dataset Description Report</h1>

*Fotografías del CAETEC*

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
- **[5. Variable objetivo y distribución de BCS](#5-variable-objetivo-y-distribución-de-bcs)**
- **[6. Correspondencia entre imágenes, registros y animales](#6-correspondencia-entre-imágenes-registros-y-animales)**
- **[7. Calidad y consistencia de los datos](#7-calidad-y-consistencia-de-los-datos)**
- **[8. Preparación y uso durante el modelado](#8-preparación-y-uso-durante-el-modelado)**
- **[9. Alcance y limitaciones](#9-alcance-y-limitaciones)**

---

# 1. Objetivo del reporte

Este reporte describe el origen, la composición, la organización y las características del dataset de imágenes de vacas Holstein de CAETEC, así como su relación con las calificaciones de condición corporal disponibles. El conjunto constituye la fuente principal del proyecto para desarrollar y comparar modelos de visión por computadora orientados a estimar el Body Condition Score (BCS).

La descripción integra los resultados de Data Understanding, la hoja de identificación y calificación de los animales y el inventario actual de las fotografías organizadas por carpeta. Se distinguen las unidades de fotografía, registro y animal para representar correctamente el volumen disponible y su estado de preparación para el modelado.

# 2. Origen y adquisición de las imágenes

Las fotografías corresponden a la segunda sesión de recolección realizada por el equipo en el rancho de CAETEC, el 14 de octubre de 2026. Esta colección reemplaza las imágenes de la primera sesión para el experimento actual, porque las fotografías de la primera sesión no estaban asociadas en su mayoría a un Cow ID y no tenían la cantidad, la calidad ni el encuadre necesarios (*Initial Data Collection Report*, sección 3.1).

Durante la captura se incluyeron vacas de distintos corrales, entre ellas animales con una dieta experimental y animales de alta producción de leche. Esta composición incorpora diferentes condiciones corporales dentro del entorno de aplicación, aunque no garantiza una distribución equilibrada de las categorías de BCS.

La adquisición priorizó la vista posterior de las vacas, de acuerdo con el criterio documentado por el equipo y la orientación del socio formador. El propósito fue obtener imágenes de la región anatómica considerada relevante para la evaluación visual de la condición corporal.

Las fotografías fueron tomadas de forma manual dentro del rancho. Por tanto, la iluminación, la distancia, la posición del animal y el fondo son aspectos que deben considerarse durante la revisión de calidad y la preparación de los datos.

# 3. Composición y volumen del dataset

El directorio actual contiene 77 carpetas con identificadores numéricos de vaca. Dentro de ellas se contabilizaron 386 archivos de imagen, distribuidos en cantidades que van de una a dieciséis imágenes por carpeta.

La colección combina dos formatos: 362 archivos HEIC/HEIF y 24 archivos JPEG. Esta diferencia deberá contemplarse en la lectura y el procesamiento de las imágenes durante el modelado.

| **Elemento** | **Cantidad** | **Interpretación** |
|----|----|----|
| Carpetas con identificador numérico | 77 | Grupos de fotografías organizados por identificador de vaca. |
| Imágenes dentro de las carpetas numéricas | 386 | Inventario actual de archivos de la colección organizada. |
| Imágenes HEIC/HEIF | 362 | Archivos almacenados en este formato. |
| Imágenes JPEG | 24 | Archivos almacenados en este formato. |
| Registros originales en la hoja | 83 | Registros de identificación y calificación BCS. |
| Animales únicos registrados en la hoja | 69 | Identificadores distintos, tanto antes como después de apartar las filas señaladas. |

Los reportes de Data Understanding mencionan 403 fotografías nuevas: las 386 de las carpetas numéricas más 17 de la carpeta de descarte, que se excluyen en Select Data.

# 4. Organización y estructura de la información

El dataset combina fotografías, como datos visuales no estructurados, con una hoja de registro que proporciona información para identificar a los animales y relacionarlos con sus calificaciones.

La organización actual por carpetas facilita localizar las fotografías de una misma vaca. La hoja contiene los siguientes campos:

| **Campo** | **Tipo de información** | **Función dentro del dataset** |
|----|----|----|
| Consecutivo | Numérica | Identifica la posición del registro en la hoja. |
| ID de vaca | Categórica | Identifica al animal y permite agrupar sus registros. |
| Hora/minuto | Temporal | Registra una referencia del momento de captura cuando está disponible. |
| BCS | Numérica ordinal | Representa la variable objetivo del modelo. |
| Foto | Texto | Indica el nombre de una fotografía de referencia. |
| Carpeta | Texto | Señala la ubicación asociada con el registro. |
| Observaciones | Texto | Contiene indicaciones de revisión o depuración. |

El identificador de vaca debe conservarse para la trazabilidad y la separación de los datos por animal. No debe emplearse como predictor de BCS. Para identificar cada fotografía se necesita considerar conjuntamente el animal, la carpeta y el archivo, ya que el nombre del archivo por sí solo no es único en toda la colección.

# 5. Variable objetivo y distribución de BCS

La variable objetivo es el Body Condition Score, expresado en una escala de uno a cinco puntos. En la hoja se observan siete valores: 2.25, 2.50, 2.75, 3.00, 3.25, 3.50 y 3.75.

Los 83 registros originales contienen una calificación BCS numérica. Seis de ellos están señalados con la observación “Duplicada eliminar”. Para describir el posible subconjunto depurado, se calcularon también las frecuencias sin esas filas. Esta separación es analítica y no implica que los registros hayan sido eliminados de la hoja original.

| **BCS** | **Registros originales** | **Registros sin las seis filas marcadas** |
|----|----|----|
| 2.25 | 1 | 1 |
| 2.50 | 15 | 15 |
| 2.75 | 13 | 12 |
| 3.00 | 21 | 21 |
| 3.25 | 16 | 12 |
| 3.50 | 10 | 9 |
| 3.75 | 7 | 7 |
| **Total** | **83** | **77** |

La distribución presenta una concentración en las categorías centrales, especialmente en BCS 3.00. La categoría 2.25 cuenta con un solo registro, lo que limita la evidencia disponible para aprender y evaluar esa clase.

# 6. Correspondencia entre imágenes, registros y animales

Los 77 registros sin marca de duplicación corresponden a 69 animales únicos. Por su parte, la colección visual contiene 77 carpetas numéricas. La coincidencia entre ambas cantidades no implica una correspondencia directa.

Al comparar los identificadores se encontró lo siguiente:

| **Relación entre fuentes** | **Cantidad** |
|----|----|
| Identificadores presentes en la hoja y en las carpetas numéricas | 68 |
| Identificadores de carpeta sin registro en la hoja proporcionada | 9 |
| Identificadores de la hoja sin carpeta numérica en el nivel principal | 1 |

Las nueve carpetas cuyos identificadores no aparecen en la hoja son: 7094, 1527, 1533, 1561, 1591, 2116, 2143, 8756 y 1223. Esto indica que no existe una calificación asociada a esos identificadores en la hoja revisada; no demuestra que dicha información no exista en otra fuente.

El identificador 2107 aparece en la hoja, pero su carpeta se encuentra dentro de la carpeta de descarte («basurero»). Su exclusión se documentó en *Select Data*, sección 4, Datos excluidos.

Asimismo, algunos nombres de carpeta registrados en la hoja contienen sufijos como “j” o “\_j”, mientras que las carpetas actuales utilizan únicamente el identificador numérico. El sufijo indica que las fotografías se tomaron con el celular de Jacob Espejel. Estas diferencias deben contemplarse al vincular ambas fuentes, verificando también la fotografía de referencia.

Por estas razones, todavía no puede afirmarse que las 386 imágenes cuenten con una etiqueta BCS verificada.

# 7. Calidad y consistencia de los datos

La organización de las imágenes por carpeta ya está realizada. Sin embargo, la validación de identidad, las etiquetas y la calidad visual requiere controles adicionales.

Las seis filas marcadas como duplicadas corresponden a animales que conservan otros registros en la hoja. Al apartarlas, permanece un caso con dos calificaciones distintas: la vaca 1510 presenta BCS 3.25 y 3.00. Este caso debe revisarse antes de asignar una calificación única a sus fotografías.

La calidad visual deberá evaluarse mediante criterios de nitidez, iluminación, encuadre, orientación, oclusión y visibilidad de la región anatómica de interés. Hasta completar esa evaluación, ninguna fotografía se considera apta para el entrenamiento. La evaluación se aplicó después en Select Data (sección 4, Datos excluidos).

Para consolidar el dataset se requiere un manifiesto por fotografía que registre su identificador de animal, ruta, archivo, BCS verificado y estado de inclusión o exclusión. Las transformaciones posteriores deberán conservar la relación con el archivo original.

# 8. Preparación y uso durante el modelado

El experimento contempla comparar dos enfoques. El primero utilizará imágenes completas; el segundo empleará las mismas fotografías después de localizar o recortar la vaca o la región de interés mediante anotaciones en Roboflow.

Las anotaciones espaciales definirán la región utilizada por el segundo enfoque, mientras que el BCS continuará siendo la etiqueta objetivo. Su elaboración y validación deberán documentarse cuando se realicen.

Ambos modelos deberán utilizar los mismos animales y las mismas particiones de entrenamiento, validación y prueba. Todas las fotografías de una vaca deberán permanecer en una sola partición para evitar que el mismo individuo aparezca durante el entrenamiento y la evaluación.

La lectura de los formatos HEIC/HEIF y JPEG, el redimensionamiento, la normalización y cualquier aumento de datos deberán definirse como parte del procesamiento. Estas operaciones no se consideran realizadas únicamente por contar con las fotografías organizadas.

# 9. Alcance y limitaciones

Las principales limitaciones del conjunto actual son el número reducido de animales con calificación, el desbalance de BCS, la falta de correspondencia completa entre la hoja y las carpetas y la presencia de un caso con calificaciones diferentes después de apartar los registros señalados.

El dataset disponible comprende 386 imágenes organizadas en 77 carpetas numéricas y una hoja con 83 registros de 69 animales. Al apartar provisionalmente las seis filas marcadas como duplicadas, quedan 77 registros de esos mismos 69 animales. El subconjunto final para aprendizaje supervisado deberá definirse a partir de la correspondencia verificada entre fotografía, animal y BCS, junto con los criterios de calidad e inclusión.
