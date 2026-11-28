<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Select Data/media/image2.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Select Data</h1>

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
- **[2. Criterios de selección](#2-criterios-de-selección)**
- **[3. Datos incluidos](#3-datos-incluidos)**
- **[4. Datos excluidos](#4-datos-excluidos)**
- **[5. Pruebas de significancia y correlación](#5-pruebas-de-significancia-y-correlación)**
- **[6. Subconjuntos y muestreo](#6-subconjuntos-y-muestreo)**
- **[7. Datos adicionales y revisión de criterios](#7-datos-adicionales-y-revisión-de-criterios)**

---

# 1. Objetivo

Definimos qué datos usaremos para entrenar y evaluar el primer modelo de estimación del BCS, cuáles excluimos y cómo los dividiremos. Las cifras corresponden a la carpeta del equipo después de eliminar duplicados exactos (27 de octubre de 2026) y a la hoja de BCS de los veterinarios. Partimos de las 403 fotografías de la carpeta vacas_nuevas: las 17 de la carpeta de descarte quedan fuera (ver la sección 4, Datos excluidos) y se eliminaron 9 copias exactas (7 en la carpeta 1221 y 2 en la 1510), lo que deja 377 fotografías en 77 carpetas (Tabla 1).

# 2. Criterios de selección

**Relevancia.** La fotografía debe mostrar la región posterior de la vaca, donde se evalúan la base de la cola, los isquiones y los ganchos (Edmonson et al., 1989; Ferguson et al., 1994).

**Identidad.** La fotografía debe estar en la carpeta de un Cow ID que exista en la hoja veterinaria. Las fotografías ya asignadas a una carpeta no se mueven; solo se eliminan copias exactas (SHA-256).

**Etiqueta.** La vaca debe tener BCS en la hoja maestra (Copia de data_vaconesbcs), que tiene un solo valor por vaca. Siete vacas (1510, 2076, 2101, 2115, 2123, 2150 y 5704) tenían dos registros que diferían en 0.25; se conservó el valor menor. Después, en Construct Data, la vaca 1510 se excluyó por el conflicto entre sus calificaciones, lo que deja 66 vacas y 335 fotografías.

**Calidad visual.** La región posterior debe verse completa, sin obstrucciones ni contraluz fuerte, y con una vaca principal.

**Restricciones técnicas.** De las fotografías seleccionadas, 324 están en HEIC y 24 en JPG, tomadas con al menos dos modelos de iPhone. Todas se convertirán a RGB de 1024px en el lado mayor y sin metadatos EXIF, que incluyen la ubicación GPS. Los originales no se modifican.

# 3. Datos incluidos

Usamos las fotografías de la segunda visita al CAETEC (14 de octubre de 2026), porque es la única fuente donde la imagen y el BCS corresponden al mismo animal y a la misma visita (los veterinarios calificaron a partir de estas fotografías, días después), con la vista que usará la aplicación. El conjunto final es de **348 fotografías de 67 vacas** (Tabla 1).

| **Grupo** | **Vacas** | **Fotos** | **Uso** |
|----|----|----|----|
| Con BCS en la hoja maestra | 67 | 348 | Entrenamiento y evaluación |
| Sin BCS en la hoja | 8 | 23 | Excluidas |
| 1527 y 2085 (fotos compartidas) | 2 | 6 | Excluidas |
| **Total con Cow ID** | **77** | **377** |  |

*Tabla 1. Grupos del conjunto de la segunda visita.*

Cada vaca tiene entre 1 y 14 fotografías (mediana 4). La Figura 1 muestra su distribución por BCS.

<img src="media/Select Data/media/image6.png" style="width:5.6in;height:2.66667in" />

*Figura 1. Vacas seleccionadas por BCS.*

Solo hay una vaca con BCS 2.25 (6157, dos fotografías). La conservamos, pero el desempeño en ese nivel no podrá evaluarse.

# 4. Datos excluidos

**Sin BCS:** 1223, 1533, 1561, 1591, 2116, 2143, 7094 y 8756 (23 fotografías).

**Identidad ambigua:** 1527 y 2085 comparten las mismas fotografías (6).

**Sin fotografías propias:** 2107 tiene BCS 3.00, pero su carpeta está en la carpeta de descarte y solo contiene copias de IMG_0633 a IMG_0636, que también están en la carpeta 1548. En la hoja, IMG_0633 aparece registrada para las dos vacas. Las cuatro fotografías permanecen en 1548 con BCS 2.75.

**Sin Cow ID:** la carpeta general de la visita (208 archivos, alrededor de 64 tomas únicas).

**Descarte visual:** 17 archivos de la carpeta de descarte, incluidas las 5 fotografías de la Figura 2.

**Otras fuentes:** la primera visita al CAETEC, por los motivos de *Initial Data Collection Report*, sección 3.1, y porque sus calificaciones no forman parte de la evaluación veterinaria del 14 de octubre; Huang et al. (2025), que se reserva para una etapa posterior; Ruchay et al. (2026) y el conjunto de ganado criollo de Dryad, por ser de vista cenital o de profundidad.

| <img src="media/Select Data/media/image1.jpg" style="width:1.6in;height:2.13333in" /> | <img src="media/Select Data/media/image3.jpg" style="width:1.6in;height:2.13333in" /> | <img src="media/Select Data/media/image7.jpg" style="width:1.6in;height:2.13333in" /> | <img src="media/Select Data/media/image5.jpg" style="width:1.6in;height:2.13333in" /> | <img src="media/Select Data/media/image4.jpg" style="width:1.6in;height:2.13333in" /> |
|----|----|----|----|----|
| *5709: vista oblicua y pared.* | *2076: animal pequeño, oblicua.* | *2117: contraluz y otra vaca.* | *8768: tubos del corral.* | *8737: contraluz, vista incompleta.* |

*Figura 2. Fotografías rechazadas por calidad visual.*

# 5. Pruebas de significancia y correlación

**Fotografías por vaca vs. BCS.** Spearman ρ = −0.11 (p = 0.37, 67 vacas). No hay relación; aun así, en el entrenamiento cada vaca tendrá el mismo peso total.

**Grupo «j».** Las 13 vacas con sufijo «j» en la hoja veterinaria tienen BCS promedio de 3.27, contra 2.94 del resto (Mann-Whitney U = 509.5, p = 0.011). Además, 6 de esas 13 tienen mayoría de fotografías JPG, contra 2 de las otras 54. El formato por sí solo no se relaciona con el BCS (ρ = 0.07, p = 0.18), pero existe el riesgo de que el modelo aprenda la cámara o el entorno. Por ello unificamos formato y tamaño y repartimos estas vacas entre todas las particiones. El error por grupo no se llegó a medir en Modeling.

**Cow ID.** Es un identificador categórico; no se correlaciona ni se usa como entrada, solo para agrupar.

**Referencia mínima.** Asignar siempre BCS 3.00 a las 67 vacas da 89.6 % dentro de ±0.50, 59.7 % dentro de ±0.25 y MAE de 0.31. El modelo debe superar estos valores.

# 6. Subconjuntos y muestreo

Dividimos por vaca, no por fotografía, para que el modelo no vea al mismo animal en entrenamiento y prueba. Después de excluir la vaca 1510 en Construct Data, se fijó una partición de 46 vacas para entrenamiento, 10 para validación y 10 para prueba (Construct Data, sección 7). Es la misma para el modelo sin cajas y el modelo con cajas, para compararlos con los mismos animales. El error se reporta por fotografía y por vaca.

No reducimos el conjunto ni hacemos submuestreo, porque 348 fotografías ya son pocas. El desbalance se manejará con pesos en la pérdida, y el aumento de datos solo se aplicará en entrenamiento.

**Campos:** imagen RGB como entrada; BCS como objetivo; Cow ID para dividir; nombre y formato de archivo solo para trazabilidad.

**Esquemas usados al final.** La partición fija (243, 36 y 56 fotografías) la usaron el modelo sin cajas, el modelo con cajas, el modelo con cajas de regresión y el modelo DINOv2 + LDL. Con tan pocas vacas, 10 vacas de prueba dan resultados poco estables: cada vaca mueve el acierto 10 puntos. Por eso los modelos posteriores pasaron a la validación cruzada agrupada por vaca (Pedregosa et al., 2011). El modelo ordinal usó 5 pliegues sobre las 56 vacas de entrenamiento y validación y conservó las 10 de prueba para una prueba final, y el modelo final (DINOv2 + Ridge) usó 5 pliegues, con 10 repeticiones, sobre las 66 vacas. En Evaluation se midieron todos los modelos con este último esquema (*Evaluate Results*, sección 1). El Test Design o la evaluación de cada modelo indica qué esquema usa.

# 7. Datos adicionales y revisión de criterios

Las 8 vacas sin registro (23 fotografías) no tienen BCS en la hoja de los veterinarios. Después las calificó el agrónomo que apoyó al equipo (*Format Data — Modelo con cajas*, sección 2). Como esa calificación no viene de la misma evaluación veterinaria, estas vacas no se usaron para entrenar ni evaluar los modelos; se usaron para probar la aplicación en la fase de Deployment. La principal carencia son las vacas delgadas: solo una tiene BCS menor a 2.50.

Si se confirman nuevas etiquetas, se aplicarán los mismos criterios.

**Referencias**

> Chapman, P., Clinton, J., Kerber, R., Khabaza, T., Reinartz, T., Shearer, C. y Wirth, R. (2000). CRISP-DM 1.0: Step-by-step data mining guide. SPSS Inc.
>
> Edmonson, A. J., Lean, I. J., Weaver, L. D., Farver, T. y Webster, G. (1989). A body condition scoring chart for Holstein dairy cows. Journal of Dairy Science, 72(1), 68–78.
>
> Ferguson, J. D., Galligan, D. T. y Thomsen, N. (1994). Principal descriptors of body condition score in Holstein cows. Journal of Dairy Science, 77(9), 2695–2703.
>
> Huang, H. et al. (2025). Dairy cow body condition score target detection data set \[conjunto de datos\]. Science Data Bank. https://doi.org/10.57760/sciencedb.16704
>
> Winkler, Z. y Boucheron, L. (2023). Labeled RGB and depth images for cattle body condition score prediction \[conjunto de datos\]. Dryad. https://doi.org/10.5061/dryad.tqjq2bw4s
>
> Pedregosa, F. et al. (2011). Scikit-learn: Machine learning in Python. Journal of Machine Learning Research, 12, 2825–2830.
>
> Ruchay, A., Kolpakov, V. y Riazanov, V. (2026). RGB-D Image Dataset for Automated Body Condition Scoring of Dairy Cows in Rotary Milking Parlors \[conjunto de datos\]. Zenodo. https://zenodo.org/records/20290988
