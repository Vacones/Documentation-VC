<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Initial Data Collection Report/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Understanding**

<h1>Initial Data Collection Report</h1>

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

- **[1. Propósito y alcance](#1-propósito-y-alcance)**
- **[2. Fuentes recopiladas](#2-fuentes-recopiladas)**
- **[3. Procedimiento de adquisición](#3-procedimiento-de-adquisición)**
  - [3.1 Datos propios de CAETEC](#31-datos-propios-de-caetec)
  - [3.2 Conjuntos externos](#32-conjuntos-externos)
- **[4. Incidencias de recopilación y respuesta](#4-incidencias-de-recopilación-y-respuesta)**
- **[5. Estado de la recopilación](#5-estado-de-la-recopilación)**
- **[Referencias](#referencias)**

---

*Para la fase de Data Understanding, se sigue la metodología CRISP-DM en su forma original, sin ninguna adaptación.*

# 1. Propósito y alcance

Este reporte documenta la obtención y consolidación inicial de los datos que sostienen el proyecto del equipo Vacones. La fuente principal está formada por las nuevas fotografías de vacas Holstein capturadas en CAETEC y por las calificaciones de Body Condition Score (BCS) recibidas posteriormente. El objetivo experimental inmediato es desarrollar y comparar dos modelos BCS: uno con imágenes completas y otro con la vaca o región de interés localizada mediante anotaciones en Roboflow.

La recopilación se organiza de manera jerárquica. Las nuevas fotografías de CAETEC constituyen el dataset principal porque representan el entorno de aplicación. El conjunto Huang o dataset chino se conserva como la fuente externa secundaria y podrá evaluarse después de comparar los dos modelos con CAETEC. Zenodo y Dryad permanecen como referencias complementarias y no forman parte del experimento inicial.

# 2. Fuentes recopiladas

| **Fuente** | **Contenido reunido** | **Papel en el proyecto** |
|----|----|----|
| CAETEC | Se reportan 403 fotografías nuevas. La hoja calificada contiene 83 registros con BCS correspondientes a 69 animales; la relación exacta entre fotografías, registros y animales todavía debe reconciliarse. | Dataset principal: dominio objetivo para desarrollar y comparar los dos modelos BCS. |
| Huang et al. / ScienceDB | 53,566 imágenes JPG y 53,566 anotaciones Pascal VOC en XML. Clases de 3.25 a 4.25. | Dataset externo secundario. Se conserva para una evaluación posterior al comparar los dos modelos de CAETEC. |
| Ruchay et al. / Zenodo | 25,700 pares RGB-profundidad descritos en Dataset.xlsx, correspondientes a 1,025 animales. | Referencia complementaria con identidad por animal, sesiones y un intervalo de BCS más amplio; fuera del experimento inicial. |
| Winkler y Boucheron / Dryad | 5,940 imágenes DGE y 156 archivos de video RGB-D de ganado Criollo, con escala corporal de 1 a 9. | Fuente revisada y descartada como base principal por diferencias de especie productiva, escala y formato. |
| DeLaval | CSVs de las máquinas de ordeño (datos AMS), entregados por el socio formador. | Se recibieron, pero no se usaron: servían para el problema de colas de ordeño, y el proyecto eligió la estimación del BCS. |

# 3. Procedimiento de adquisición

## 3.1 Datos propios de CAETEC

La colección vigente corresponde a nuevas fotografías capturadas en CAETEC y reemplaza la colección anterior para el experimento actual. Se reportan 403 fotografías nuevas. El archivo con calificaciones contiene 83 registros con BCS y 69 animales identificados. La primera visita (196 capturas) no se usó: muchas fotografías no estaban asociadas a un Cow ID y no tenían la cantidad, la calidad ni el encuadre de la región posterior necesarios. Por eso el equipo hizo una segunda visita el 14 de octubre.

Las calificaciones fueron asignadas por veterinarios externos, con la coordinación del socio formador. Los veterinarios calificaron a partir de la hoja de captura y de las fotografías, días después de la visita del 14 de octubre. Cada fotografía está relacionada con Cow ID, carpeta, nombre de archivo, vista y BCS. La unidad independiente continúa siendo el animal, por lo que todas las fotografías de una misma vaca deberán permanecer en una sola carpeta.

## 3.2 Conjuntos externos

El conjunto de Huang se descargó desde Science Data Bank. La estructura recibida separa imágenes y archivos XML, con correspondencia uno a uno entre ambos tipos de archivo. Los nombres codifican la clase de BCS, el identificador cuando está disponible, la cámara y un consecutivo. La cámara GS corresponde a una vista cenital, mientras que L y R corresponden a vistas diagonales laterales. Este trabajo se conserva, pero Huang no se utilizará hasta concluir la comparación inicial con CAETEC.

El conjunto de Zenodo se obtuvo en cinco archivos comprimidos y una hoja Dataset.xlsx. Las carpetas representan cuatro sesiones de captura. La sesión del 27 de marzo se distribuye en dos volúmenes. La hoja de cálculo proporciona animal, sesión, BCS, número de frame y rutas de los archivos RGB y de profundidad. Durante la revisión se comprobó que todas las rutas declaradas en la hoja existen.

El conjunto de Dryad se descargó y revisó como alternativa para aprendizaje de representaciones. Su población corresponde a ganado Criollo de carne y usa una escala de nueve puntos, por lo que no se integrará directamente con las etiquetas de cinco puntos del proyecto.

# 4. Incidencias de recopilación y respuesta

| **Incidencia** | **Efecto** | **Tratamiento adoptado o pendiente** |
|----|----|----|
| Las 403 fotografías reportadas todavía no están reconciliadas con los 83 registros calificados y los 69 animales. | Impide afirmar que todas las fotografías nuevas tienen una etiqueta BCS verificada y que están listas para entrenamiento. | Consolidar un manifiesto por fotografía con Cow ID, carpeta, archivo, vista, BCS y estado de uso, conservando los originales. |
| El manifiesto activo mantiene vacía la columna BCS, mientras que una copia contiene las calificaciones recibidas. | Existe riesgo de asociar etiquetas por orden de fila o por nombre de archivo sin una llave suficientemente verificada. | Definir el manifiesto maestro e integrar las calificaciones mediante Cow ID, carpeta, archivo y registro de captura, conservando la procedencia. |
| Zenodo distribuye una sesión en dos archivos y conserva frames no incluidos en Dataset.xlsx. | Un conteo directo de PNG no coincide con los 25,700 pares etiquetados. | Usar Dataset.xlsx como manifiesto de referencia y separar los 880 pares sin etiqueta. |
| La descripción de Zenodo indica profundidad normalizada a 8 bits, pero los archivos inspeccionados son PNG de 16 bits en milímetros. | Puede producir transformaciones incorrectas si se confía únicamente en la página del repositorio. | Leer el tipo y rango de los archivos antes de normalizar. Documentar la discrepancia. |
| La licencia del conjunto de Huang no está indicada de forma suficientemente visible en los archivos locales. | Existe incertidumbre para redistribuir imágenes o integrarlas en un producto. | Confirmar por escrito las condiciones de uso antes de una liberación externa. |
| El conjunto de Dryad no es directamente comparable con el dominio objetivo. | La mezcla de etiquetas introduciría ambigüedad biológica. | Mantenerlo fuera del entrenamiento supervisado principal y documentar cualquier uso auxiliar. |

# 5. Estado de la recopilación

La recopilación actual permite continuar Data Understanding con CAETEC como dataset principal: existen nuevas fotografías y un primer conjunto completo de 83 registros calificados. Antes del modelado deben reconciliarse las 403 fotografías, los 83 registros y los 69 animales, revisar duplicados y documentar la procedencia de las etiquetas. El trabajo de Huang se conserva como segunda prioridad y su incorporación se decidirá después de comparar los dos modelos de CAETEC. Zenodo y Dryad permanecen como referencias complementarias.

# **Referencias**

Chapman, P. et al. (2000). CRISP-DM 1.0: Step-by-step data mining guide. [<u>https://www.dataprix.com/files/CRISP-DM.pdf</u>](https://www.dataprix.com/files/CRISP-DM.pdf)

IBM. Data Understanding overview, CRISP-DM for SPSS Modeler. [<u>https://www.ibm.com/docs/en/spss-modeler/saas?topic=understanding-data-overview</u>](https://www.ibm.com/docs/en/spss-modeler/saas?topic=understanding-data-overview)

Huang, H. et al. (2025). A dataset of target detection for dairy cow body condition scores. China Scientific Data. [<u>https://doi.org/10.11922/11-6035.csd.2024.0126.zh</u>](https://doi.org/10.11922/11-6035.csd.2024.0126.zh)

Science Data Bank. Dairy cow body condition score target detection data set. [<u>https://doi.org/10.57760/sciencedb.16704</u>](https://doi.org/10.57760/sciencedb.16704)

Ruchay, A., Kolpakov, V. y Riazanov, V. (2026). RGB-D Image Dataset for Automated Body Condition Scoring of Dairy Cows in Rotary Milking Parlors. [<u>https://doi.org/10.5281/zenodo.20290988</u>](https://doi.org/10.5281/zenodo.20290988)

Winkler, Z. y Boucheron, L. (2023). Labeled RGB and depth images for cattle body condition score prediction [Dataset]. Dryad. [<u>https://doi.org/10.5061/dryad.tqjq2bw4s</u>](https://doi.org/10.5061/dryad.tqjq2bw4s)
