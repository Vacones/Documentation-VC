<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Data cleaning report/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Data Cleaning Report</h1>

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
- **[2. Alcance y selección del conjunto de trabajo](#2-alcance-y-selección-del-conjunto-de-trabajo)**
- **[3. Correcciones realizadas a partir del reporte de calidad](#3-correcciones-realizadas-a-partir-del-reporte-de-calidad)**
  - [3.1 Organización de las referencias y trazabilidad](#31-organización-de-las-referencias-y-trazabilidad)
  - [3.2 Tratamiento de referencias repetidas](#32-tratamiento-de-referencias-repetidas)
  - [3.3 Manejo de las calificaciones BCS](#33-manejo-de-las-calificaciones-bcs)
  - [3.4 Tratamiento de valores faltantes](#34-tratamiento-de-valores-faltantes)
  - [3.5 Organización de la revisión visual](#35-organización-de-la-revisión-visual)
  - [3.6 Prevención de fuga de información](#36-prevención-de-fuga-de-información)
- **[4. Aspectos pendientes de validación](#4-aspectos-pendientes-de-validación)**
- **[5. Conclusión](#5-conclusión)**

---

## **1. Objetivo del reporte**

En este reporte documentamos las correcciones y decisiones de limpieza que realizamos a partir de los problemas identificados en el Data Quality Report. Nuestro propósito fue mejorar la organización, consistencia y trazabilidad de los datos de las imágenes tomadas en el CAETEC, con el fin de preparar la comparación de dos modelos de Body Condition Score (BCS): uno con imágenes completas y otro con la vaca o región de interés localizada mediante cuadros delimitadores en Roboflow.

Concentramos el trabajo en seleccionar la recopilación correspondiente al experimento actual, establecer una asociación verificable entre animales, fotografías y calificaciones, y definir el tratamiento de referencias repetidas, etiquetas y metadatos incompletos. También delimitamos los aspectos que requieren validación antes de considerar cerrado el conjunto de entrenamiento.

## **2. Alcance y selección del conjunto de trabajo**

Seleccionamos las nuevas fotografías de CAETEC como fuente principal del proyecto porque corresponden al entorno en el que buscamos utilizar el modelo. Dejamos fuera de la comparación inicial las fotografías de la recopilación anterior para evitar mezclar sesiones que no forman parte del mismo alcance experimental.

Tomamos como referencia el volumen reportado de 403 fotografías nuevas y los 83 registros asociados con 69 identificadores distintos de animal descritos en el Data Quality Report. Durante la organización distinguimos estas unidades: una fotografía es un archivo de imagen, un registro es una entrada del manifiesto y un identificador representa a un animal.

Esta distinción nos permitió evitar que varias fotografías de una misma vaca se interpretaran como animales independientes. También establecimos que la cantidad de registros de la hoja no debe utilizarse como equivalente al total de fotografías disponibles.

Mantuvimos los conjuntos externos separados de CAETEC. Reservamos Huang para una evaluación posterior a la comparación inicial y dejamos Zenodo y Dryad fuera del experimento actual. Con ello delimitamos una base de trabajo correspondiente al dominio objetivo y evitamos incorporar etiquetas de otras fuentes sin comprobar primero su compatibilidad.

## **3. Correcciones realizadas a partir del reporte de calidad**

### **3.1 Organización de las referencias y trazabilidad**

Para atender el riesgo de asociar incorrectamente fotografías y calificaciones, establecimos como criterio de correspondencia la combinación del identificador del animal, la carpeta y el archivo. Dejamos de considerar el nombre aislado de la fotografía o su posición en la hoja como referencias suficientes.

Conservamos las rutas y los nombres originales para mantener la posibilidad de revisar cada asociación. Asimismo, diferenciamos el identificador del animal de los nombres de sus carpetas, incluidos los sufijos utilizados durante la organización de las capturas.

De esta manera, corregimos el criterio de identificación de los registros: la relación entre imagen y BCS debe apoyarse en referencias verificables y no en coincidencias de nombre o de orden. Para los derivados, establecimos que debe conservarse la relación con la fotografía de origen.

### **3.2 Tratamiento de referencias repetidas**

Corregimos la interpretación de los nombres repetidos señalados en el Data Quality Report. Un archivo con el mismo nombre en dos carpetas no representa necesariamente una imagen duplicada, por lo que evitamos utilizar esa coincidencia como motivo automático de eliminación.

Diferenciamos las referencias repetidas de las fotografías múltiples de un mismo animal. Estas últimas pueden aportar vistas o capturas útiles y no deben descartarse únicamente porque comparten Cow ID.

También establecimos que las copias exactas y las asociaciones ambiguas deben tratarse por separado. Una copia exacta puede excluirse del subconjunto de uso conservando su trazabilidad; una referencia ambigua requiere confirmar primero a qué animal y captura pertenece.

Con esta corrección evitamos confundir repetición de nombres, repetición de animales y duplicidad de contenido.

### **3.3 Manejo de las calificaciones BCS**

Conservamos las calificaciones como información procedente de la evaluación externa.

Establecimos que una diferencia de BCS entre registros del mismo animal no debe resolverse automáticamente mediante un promedio. Antes de modificar una etiqueta, necesitamos distinguir si la diferencia corresponde al momento de captura, al evaluador, a una corrección o a una asociación incorrecta.

Asimismo, adoptamos el criterio de conservar la procedencia de cualquier cambio. La etiqueta original y la calificación finalmente aprobada deben poder distinguirse, junto con el motivo de la corrección.

Así, el tratamiento de las etiquetas mantiene su significado y evita que una operación administrativa produzca una calificación sin respaldo.

### **3.4 Tratamiento de valores faltantes**

Los registros sin una etiqueta confirmada deben permanecer identificados como pendientes y no incorporarse al entrenamiento supervisado como si estuvieran calificados. Tampoco consideramos suficiente trasladar un valor desde otra versión sin verificar su correspondencia.

Para los metadatos, diferenciamos la ausencia de información de una respuesta negativa. Por ejemplo, un campo vacío en la columna “Cola” no permite concluir por sí solo que esa característica esté ausente.

También corregimos la interpretación de la cobertura de clases: no disponer de vacas con determinados BCS extremos representa un rango de observación limitado, no valores faltantes que debamos completar.

### **3.5 Organización de la revisión visual**

Incorporamos la calidad visual como condición para seleccionar las fotografías que se utilizarán en el modelado. Establecimos que la evaluación debe considerar nitidez, iluminación, oclusión, encuadre y visibilidad de la región anatómica necesaria para estimar BCS.

Diferenciamos las imágenes aceptables, las que requieren revisión y las que deben excluirse del subconjunto de entrenamiento, previamente reportadas en [<u>Select Data</u>](https://docs.google.com/document/d/1QZk9Vvxz8eyIthQ9ch5KwqFCnAuFYgJ_EEGPa7DG9_U/edit?tab=t.0).

Separamos también las correcciones de formato de las transformaciones experimentales. La conversión de una imagen debe mantener su orientación y contenido; los ajustes de brillo o contraste deben evaluarse como variantes de procesamiento, sin reemplazar la captura original.

Respecto al aumento de datos, mantuvimos la indicación de evitar transformaciones que coloquen a la vaca de cabeza, porque no representan las condiciones previstas de captura.

### **3.6 Prevención de fuga de información**

Corregimos el criterio de separación del conjunto al establecer al animal como unidad de agrupación. Todas las fotografías de una misma vaca, así como sus recortes y versiones aumentadas, deben permanecer en una sola partición.

Esta decisión atiende el riesgo de que el modelo encuentre durante la evaluación imágenes de animales utilizados en entrenamiento. El Cow ID se utilizará para organizar los grupos y no como una variable predictora del BCS.

Para comparar ambos modelos, establecimos que deben compartir los mismos animales y fotografías de origen elegible. La diferencia experimental será la representación de la imagen: completa o localizada mediante las anotaciones espaciales.

## **4. Aspectos pendientes de validación**

Aunque corregimos criterios de selección, asociación y tratamiento de los datos, todavía debemos completar la evidencia necesaria para cerrar la limpieza.

Para un modelo con bounding boxes, falta verificar que las anotaciones y los recortes correspondan a la fotografía y al animal correctos, y que conserven la información anatómica necesaria. Esta verificación se hizo al anotar las cajas (*Format Data — Modelo con cajas*, sección 2).

Finalmente, debemos registrar los conteos definitivos de imágenes aceptadas, excluidas y pendientes, así como la distribución de clases y la composición de las particiones. Estos resultados permitirán demostrar el efecto de la limpieza sin confundir decisiones adoptadas con verificaciones todavía abiertas. Los conteos se registraron después en *Select Data* (secciones 3, 4 y 7) y en los dos *Construct Data* (secciones 5 a 7).

## **5. Conclusión**

A partir del Data Quality Report, corregimos la forma de seleccionar, identificar y organizar los datos del experimento. Delimitamos el trabajo a las nuevas capturas de CAETEC, distinguimos fotografías, registros y animales, y establecimos referencias compuestas para relacionar las imágenes con sus calificaciones.

También definimos un tratamiento diferenciado para nombres repetidos, etiquetas inconsistentes y valores faltantes, conservando la procedencia de los datos. Incorporamos criterios de calidad visual y establecimos la separación por animal para prevenir fuga de información.

Estas correcciones fortalecen la preparación de los dos modelos. El cierre de la limpieza dependerá de completar las validaciones pendientes y documentar el inventario final que utilizaremos en entrenamiento, validación y prueba.
