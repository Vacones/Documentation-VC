<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Construct Data — Modelo con cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Construct Data</h1>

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
- **[2. Fuentes y alcance](#2-fuentes-y-alcance)**
- **[3. Transformaciones ejecutadas](#3-transformaciones-ejecutadas)**
- **[4. Atributos derivados](#4-atributos-derivados)**
- **[5. Resolución de exclusiones](#5-resolución-de-exclusiones)**
- **[6. Dataset aprobado](#6-dataset-aprobado)**
- **[7. Partición experimental](#7-partición-experimental)**
- **[8. Registros y controles generados](#8-registros-y-controles-generados)**
- **[9. Criterio de cierre](#9-criterio-de-cierre)**

---

# 1. Objetivo

Documentar la construcción del dataset utilizado para entrenar y evaluar el clasificador de Body Condition Score (BCS) con cajas delimitadoras. Se parte de los mismos registros que el modelo sin cajas; las cajas se agregan en Format Data.

# 2. Fuentes y alcance

La fuente principal fue la colección final de fotografías nuevas capturadas en CAETEC y organizada por identificador de vaca. Las calificaciones BCS provinieron de la hoja calificada por veterinarios externos, con la coordinación del socio formador, a partir de las fotografías.

No se ha confirmado documentalmente cuántos evaluadores participaron ni si las calificaciones representan una evaluación individual o un consenso. Por ello se conservan como etiquetas externas recibidas y no se describen como consenso veterinario.

La colección anterior de fotografías y el dataset chino quedaron fuera del entrenamiento, la validación y la prueba de este modelo.

# 3. Transformaciones ejecutadas

- Corrección de orientación mediante metadatos EXIF.

- Eliminación de los metadatos EXIF, incluida la ubicación GPS, después de corregir la orientación.

- Conversión de HEIC, HEIF, JPG, JPEG y PNG a imágenes JPEG en espacio RGB.

- Redimensionamiento proporcional hasta un máximo de 1024 píxeles en el lado mayor.

- Guardado JPEG con calidad 95.

- Cálculo de huellas SHA-256 para identificar contenido idéntico.

- Generación de un inventario trazable entre archivo original, copia procesada, vaca y etiqueta BCS.

# 4. Atributos derivados

Cada registro conserva imagen_id, vaca_id, archivo y ruta de origen, ruta procesada, dimensiones originales y procesadas, huella SHA-256, BCS, estado de inclusión y conjunto experimental.

imagen_id identifica el registro procesado. La huella SHA-256 se utiliza para comprobar igualdad exacta del contenido. vaca_id se conserva para agrupación y trazabilidad, pero no se utiliza como variable predictora.

# 5. Resolución de exclusiones

La versión final recibida contenía 386 fotografías: las 403 de la carpeta vacas_nuevas menos las 17 de la carpeta de descarte (ver Select Data, sección 4, Datos excluidos). Se excluyeron 51 registros del dataset supervisado sin borrar los originales:

- 23 fotografías pertenecientes a vacas sin una calificación BCS disponible.

- 13 fotografías de la vaca 1510, debido al conflicto entre calificaciones BCS vigentes.

- 9 copias exactas duplicadas dentro de la misma vaca.

- 6 fotografías duplicadas entre las vacas 1527 y 2085.

Las exclusiones quedaron registradas por separado para mantener trazabilidad. No se reasignó automáticamente la identidad de una imagen ni se promediaron calificaciones contradictorias.

# 6. Dataset aprobado

El resultado aprobado contiene 335 fotografías correspondientes a 66 vacas con un único BCS vigente.

Las clases autorizadas son 2.25, 2.50, 2.75, 3.00, 3.25, 3.50 y 3.75. La escala se trata como clasificación multiclase con orden natural entre categorías.

# 7. Partición experimental

La división se realizó por vaca para impedir que fotografías del mismo animal aparecieran en conjuntos diferentes.

- Entrenamiento: 46 vacas y 243 imágenes.

- Validación: 10 vacas y 36 imágenes.

- Prueba: 10 vacas y 56 imágenes.

Todas las imágenes, versiones transformadas y predicciones de una misma vaca permanecen dentro de una sola partición.

# 8. Registros y controles generados

El modelo con cajas usa los mismos registros que el modelo sin cajas. Están en la carpeta [<u>procesadas</u>](https://drive.google.com/drive/u/2/folders/1lQRZ5NLFHOhFJUHXTOKOTLKbc0x1A-XP).

# 9. Criterio de cierre

Construct Data queda cerrado para el modelo con cajas porque el conjunto utilizado por el entrenamiento está versionado, las exclusiones están documentadas, cada registro incluido tiene BCS y partición, y la separación por vaca fue validada.

El siguiente paso es Format Data, donde se anotan las fotografías con cajas delimitadoras.
