<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Review Process/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Evaluation**

<h1>Review Process</h1>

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

- **[1. Panorama general del proceso de minería de datos](#1-panorama-general-del-proceso-de-minería-de-datos)**
- **[2. Revisión retrospectiva de cada fase de CRISP-DM](#2-revisión-retrospectiva-de-cada-fase-de-crisp-dm)**
  - [2.1 Business Understanding](#21-business-understanding)
  - [2.2 Data Understanding](#22-data-understanding)
  - [2.3 Data Preparation](#23-data-preparation)
  - [2.4 Modeling](#24-modeling)
- **[3. Fallas identificadas durante el proceso](#3-fallas-identificadas-durante-el-proceso)**
- **[4. Pasos engañosos y supuestos incorrectos](#4-pasos-engañosos-y-supuestos-incorrectos)**
- **[5. Acciones alternativas y caminos inesperados](#5-acciones-alternativas-y-caminos-inesperados)**
- **[6. Revisión de los resultados frente a los criterios de éxito del negocio](#6-revisión-de-los-resultados-frente-a-los-criterios-de-éxito-del-negocio)**
  - [6.1 Conclusión](#61-conclusión)

---

# 1. Panorama general del proceso de minería de datos

El proyecto siguió la metodología CRISP-DM para desarrollar una solución de visión computacional que estime el Body Condition Score de vacas lecheras Holstein a partir de fotografías de la región posterior del animal, capturadas en CAETEC.

El proceso comenzó con la definición de la necesidad de negocio: hacer que la valoración del BCS sea más accesible, consistente y trazable mediante un prototipo de aplicación móvil para iOS, sin sustituir la valoración veterinaria. Después, el equipo recopiló y analizó las fotografías y las calificaciones BCS de dos visitas a CAETEC, preparó un dataset versionado de 66 vacas y desarrolló varios modelos:

- **Modelo sin cajas:** ResNet18 con la fotografía completa.

- **Modelo con cajas (clasificación):** un detector YOLO26 localiza la vaca y su grupa, y EfficientNet-B0 clasifica el recorte de la grupa.

- **Modelo con cajas (regresión):** el mismo esquema, con EfficientNet-B0 estimando un valor numérico de BCS.

- **Modelo con cajas ordinal:** EfficientNet-B0 con una salida ordinal (CORAL) sobre el recorte de la grupa.

- **DINOv2 + LDL:** un extractor de características DINOv2 con una salida de Label Distribution Learning.

- **DINOv2-S + Ridge (modelo final):** el extractor DINOv2 con una regresión ridge y una predicción por vaca.

Después del modelo sin cajas, el equipo desarrolló en paralelo tres líneas con cajas (clasificación, regresión y clasificación ordinal) y, al mismo tiempo que la ordinal, el candidato DINOv2 + LDL. Los primeros modelos no lograron superar a la constante 3.00 en su propia evaluación. El modelo ordinal confirmó que recortar la grupa funciona mejor que usar la imagen completa y fue el primero en superar a la constante. DINOv2-S + Ridge, que usó una regresión ridge en lugar de la red de 128 neuronas del modelo DINOv2 + LDL, resultó el mejor modelo cuando todas las alternativas se compararon bajo un mismo protocolo.

El proyecto se encuentra actualmente en la fase Evaluation, de la cual forma parte este Review Process. La fase Deployment todavía no ha comenzado.

# 2. Revisión retrospectiva de cada fase de CRISP-DM

Esta sección revisa las fases concluidas: Business Understanding, Data Understanding, Data Preparation y Modeling. La fase Evaluation es la fase en curso y Deployment se realizará después de ella, por lo que ninguna de las dos se revisa aquí.

## 2.1 Business Understanding

En esta fase se estableció el objetivo principal del proyecto: estimar el BCS de vacas Holstein mediante un sistema de visión computacional que utilice imágenes capturadas con iPhone desde la parte trasera del animal.

También se definió el uso previsto de la solución. El modelo se integraría en un prototipo de aplicación iOS en el que el usuario podría capturar o cargar una imagen y obtener un BCS estimado. La aplicación apoyaría el registro y seguimiento de cada animal por Cow ID, sin sustituir la valoración ni el diagnóstico veterinario.

El criterio formal de éxito, recogido en el Business Understanding, el Memorandum of understanding y el One Page, fue:

- Al menos 75 % de las estimaciones dentro de ±0.50 unidades BCS respecto de la referencia.

- Al menos 50 % de las estimaciones dentro de ±0.25 unidades BCS.

**¿La fase era necesaria y se ejecutó de forma óptima?**

Sí era necesaria. Definir el uso previsto y criterios medibles evitó que el proyecto se centrara solo en la precisión del modelo sin considerar su propósito real. Esta fase fijó qué problema se quería resolver, para quién y con qué límites: la solución es una herramienta de apoyo para el seguimiento de la condición corporal y no un sustituto del veterinario. También estableció con el socio formador una meta concreta de desempeño, que sirvió como referencia para juzgar cada modelo, y permitió validar los objetivos del proyecto con los distintos interesados antes de invertir tiempo en los datos y en el modelado.

En general, la fase se ejecutó bien: los documentos resultaron claros, concretos y útiles, y la comunicación con los interesados fue adecuada. Sin embargo, hubo aspectos metodológicos y de planeación que debieron atenderse mejor, descritos a continuación.

**Posibles mejoras:**

- Planear desde el inicio todas las fases de CRISP-DM. El plan de trabajo solo contemplaba actividades de Business Understanding y Data Understanding, por lo que no ofrecía a los interesados una vista de alto nivel de todo el proyecto.

- Traducir uno a uno los criterios de éxito de negocio en criterios de éxito de minería de datos. Los criterios de minería de datos quedaron bien planteados, pero los criterios de negocio necesitaban más trabajo.

- Fortalecer la sección de beneficios, para que muestre con claridad el valor del proyecto para el socio formador.

## 2.2 Data Understanding

Esta fase se realizó en dos momentos. Primero se analizó el dataset de la primera visita a CAETEC. Cuando llegó el dataset de la segunda visita, con nuevas fotografías y nuevas calificaciones veterinarias, los reportes de Data Understanding se rehicieron con él, y son los que se conservan. El equipo también revisó varios conjuntos de datos externos (Huang et al., Ruchay et al. en Zenodo y el conjunto de ganado Criollo de Dryad).

El análisis identificó varios problemas relevantes:

- El número de fotografías no correspondía directamente con el número de registros ni de animales calificados: se reportaron 403 fotografías nuevas, mientras que la hoja calificada contenía 83 registros de 69 animales.

- Siete animales tenían dos registros BCS que diferían en 0.25 unidades.

- Había siete nombres de archivo repetidos, algunos vinculados con animales o valores BCS diferentes.

- La distribución de BCS estaba desbalanceada, sobre todo en los extremos: 2.25 (1 registro), 2.50 (15), 2.75 (13), 3.00 (21), 3.25 (16), 3.50 (10) y 3.75 (7).

- Las etiquetas no indicaban el número de evaluadores ni si representaban evaluaciones individuales o un consenso.

El equipo también identificó la importancia de usar el Cow ID como variable de agrupación y no como predictor, para evitar que fotografías de la misma vaca aparecieran en entrenamiento y evaluación (data leakage).

Un hallazgo relevante fue que, con los 83 registros disponibles, una predicción constante de BCS 3.00 alcanzaba aproximadamente 90.4% dentro de ±0.50 y 60.2% dentro de ±0.25 (cálculo provisional por registro). Es decir, ambos umbrales de negocio podían superarse sin utilizar la imagen.

Los conjuntos externos se dejaron fuera de la comparación inicial porque no coincidían con las condiciones de CAETEC: Huang no cubre valores por debajo de 3.25 y usa cámaras fijas con vistas distintas; Zenodo usa una vista cenital con profundidad; y Dryad corresponde a otra población y a una escala de nueve puntos.

**¿La fase era necesaria y se ejecutó de forma óptima?**

Sí. Esta fase fue especialmente importante porque permitió entender qué datos se tenían realmente antes de construir cualquier modelo. El análisis del primer dataset mostró que no era suficiente para el objetivo del proyecto: se necesitaban más imágenes, de mayor calidad y con un mejor encuadre de la región posterior del animal. Gracias a ello se planeó la segunda visita a CAETEC, cuyo dataset se convirtió en la base del proyecto.

La ejecución no fue del todo óptima, porque el análisis tuvo que retomarse cuando llegó el segundo dataset y las conclusiones quedaron repartidas entre ambas etapas. Además, la Data Exploration dejó planteada una segunda parte para medir la calidad visual de las fotografías (brillo, contraste, desenfoque, encuadre, oclusiones y visibilidad anatómica), pero no se hizo como documento separado: la revisión visual se aplicó en Data Preparation, sin mediciones cuantitativas (*Select Data*, sección 4). Tampoco se resolvió la procedencia de las etiquetas BCS: la documentación no establece cuántos veterinarios participaron ni si las etiquetas representan un consenso.

**Posibles mejoras:**

- Definir, antes de la primera visita, un protocolo de captura con requisitos de cantidad, calidad, encuadre, distancia, ángulo e iluminación, para que el primer dataset ya fuera útil.

- Revisar la calidad de las imágenes desde la primera recolección, de modo que la necesidad de nuevas capturas se detectara lo antes posible.

- Integrar el análisis de ambos datasets en un mismo reporte, con la misma estructura y los mismos indicadores, para poder compararlos.

- Completar la medición cuantitativa de la calidad visual que quedó planteada en la Data Exploration.

- Registrar la fuente, la fecha y el evaluador asociados con cada etiqueta BCS.

- Mantener una distinción clara entre imágenes, registros y animales únicos en todos los reportes.

## 2.3 Data Preparation

La preparación de datos requirió varias iteraciones para obtener un dataset utilizable y trazable.

Al inicio de esta fase, el equipo investigó qué tipos de modelos podían aplicarse al problema. Como punto de partida se eligieron modelos de clasificación sobre las imágenes, y se descartaron alternativas como la segmentación o los autoencoders; esta investigación no quedó registrada en los documentos de Data Preparation. También permitió identificar que, para enfocar el modelo en la región relevante del animal, era necesario anotar bounding boxes en Roboflow.

El equipo seleccionó las fotografías de la segunda visita a CAETEC como fuente principal, porque es la única en la que la imagen y el BCS corresponden al mismo animal y a la misma visita (los veterinarios calificaron a partir de estas fotografías, días después), con la vista que usará la aplicación. Se decidió no integrar el dataset de Huang, por lo que se omitió la actividad Merge Data.

El procesamiento incluyó corrección de orientación mediante EXIF, conversión de HEIC, HEIF, JPG, JPEG y PNG a JPEG en espacio RGB, redimensionamiento proporcional hasta 1024 píxeles en el lado mayor, cálculo de huellas SHA-256 para identificar copias exactas y generación de un inventario y manifiestos trazables entre archivo original, copia procesada, vaca y etiqueta BCS. Los originales se conservaron sin alteraciones.

A lo largo de esta fase el dataset se fue depurando de forma progresiva, por lo que el número de imágenes disminuye de un documento a otro:

- Data Understanding reportó 403 fotografías nuevas.

- El inventario del documento Dataset contabilizó 386 imágenes en 77 carpetas de vacas.

- Select Data eliminó las copias exactas (377 fotografías con Cow ID) y excluyó las vacas sin calificación BCS y las fotografías compartidas entre dos vacas, con lo que quedaron 348 fotografías de 67 vacas.

- Construct Data excluyó además la vaca 1510 por conflicto entre calificaciones BCS, y el dataset aprobado quedó en 335 fotografías de 66 vacas.

En total, Construct Data documenta 51 exclusiones sobre las 386 fotografías, sin borrar los originales:

- 23 fotografías de vacas sin calificación BCS disponible.

- 13 fotografías de la vaca 1510, por conflicto entre calificaciones BCS vigentes.

- 9 copias exactas duplicadas dentro de la misma vaca.

- 6 fotografías duplicadas entre las vacas 1527 y 2085.

El dataset aprobado se dividió por vaca en entrenamiento (46 vacas, 243 imágenes), validación (10 vacas, 36 imágenes) y prueba (10 vacas, 56 imágenes). Para el enfoque con cajas, las imágenes IMG_0633 a IMG_0636 se excluyeron de la supervisión BCS, porque en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75), con lo que quedaron 331 fotografías. La categoría BCS 2.25 solo tiene una vaca (dos fotografías), ubicada en entrenamiento.

Para el modelo sin cajas, las imágenes completas se ajustaron a 224 × 224 píxeles mediante letterbox. Para el enfoque con cajas no fue necesario repetir toda la fase: como se usarían las mismas imágenes que en el modelo de clasificación sin cajas, el trabajo partió del dataset ya seleccionado y limpio, y solo se agregaron las actividades propias de las cajas. Las fotografías se anotaron en Roboflow con las clases cow (vaca) y ass (grupa) y se exportaron en formato COCO JSON, conservando el Cow ID y el BCS como etiquetas de la imagen.

**¿La fase era necesaria y se ejecutó de forma óptima?**

Sí. Data Preparation fue una de las fases más importantes del proyecto. El uso de manifiestos, huellas SHA-256, exclusiones documentadas y particiones por animal mejoró la reproducibilidad y redujo el riesgo de data leakage. Reutilizar el dataset del modelo sin cajas para el enfoque con cajas también ahorró tiempo y garantizó que ambos enfoques partieran de las mismas imágenes.

Sin embargo, la preparación también dejó ver algunos puntos que debieron documentarse mejor:

- Seguir la depuración exigió revisar varias veces los documentos, porque cada uno reporta el conteo de su propia etapa. La diferencia entre las 403 fotografías de Data Understanding y las 386 del inventario son las 17 de la carpeta de descarte, pero eso solo se aclaró en una revisión posterior (*Dataset_nuevas*, sección 3).

- El tratamiento de los BCS en conflicto cambió entre documentos. Select Data conservó el valor menor para las siete vacas con doble registro; *Data cleaning report* estableció que estas diferencias no debían resolverse automáticamente; y Construct Data excluyó a la vaca 1510.

- Existen dos copias de la exportación de anotaciones con los índices de clase invertidos, lo que obliga a identificar las clases por nombre y no por índice.

**Posibles mejoras:**

- Automatizar la verificación de conteos después de cada paso. El equipo tuvo que revisar varias veces los documentos de esta fase porque los conteos de imágenes no cuadraban.

- Comprobar que cada filtro y transformación se aplique a todas las imágenes. En algunos casos, al aplicar un filtro, ciertas imágenes no lo recibían, y esto solo se detectó en revisiones posteriores.

- Documentar explícitamente la regla usada para los BCS en conflicto y aplicarla de la misma forma en todos los documentos.

## 2.4 Modeling

El proyecto desarrolló seis modelos. Cuatro usaron la misma partición fija por vaca (46/10/10 vacas); el modelo ordinal y el modelo final usaron validación cruzada por vaca. Las métricas reportadas variaron entre modelos (por foto o por vaca, en validación o en prueba, con salidas categóricas o continuas), pero en todos se comparó el resultado con una predicción constante de BCS 3.00, que sirvió como referencia mínima.

**Modelo sin cajas (ResNet18)**

Usó la fotografía completa de la vaca para clasificar el BCS. Obtuvo un buen resultado en validación, pero en el conjunto de prueba su error fue mayor que el de la predicción constante (MAE por vaca de 0.450 frente a 0.325). El modelo se sobreajustó al entrenamiento y no generalizó a vacas nuevas.

**Modelo con cajas: clasificación**

Un detector YOLO26 localizó la vaca y su grupa, y EfficientNet-B0 clasificó el recorte de la grupa. En validación no superó a la predicción constante, ni siquiera cuando se usaron las cajas anotadas manualmente. Además, el detector no logró emparejar la vaca y la grupa en algunas fotos, que quedaron sin predicción.

**Modelo con cajas: regresión**

Con el mismo esquema de detección, EfficientNet-B0 se adaptó para estimar el BCS como un valor numérico. Su resultado en validación fue prometedor, pero en prueba su error fue aproximadamente el doble que el de la predicción constante.

**Modelo con cajas ordinal (EfficientNet-B0 + CORAL)**

Este modelo trató el BCS como una escala ordenada y cambió la forma de medir el desempeño: evaluó por vaca y con validación cruzada. Fue el primero en superar a la predicción constante en validación cruzada (MAE de 0.250 frente a 0.317) y confirmó que recortar la grupa funciona mejor que usar la imagen completa. En el conjunto de prueba también fue mejor que la constante por vaca, aunque con una diferencia pequeña y no concluyente.

**DINOv2 + LDL**

Se desarrolló al mismo tiempo que el modelo ordinal. Usó DINOv2, un extractor de características preentrenado, en lugar de EfficientNet-B0, y predijo una distribución de probabilidad sobre los niveles de BCS. En las mismas 36 fotos de validación redujo el error frente al modelo con cajas y al modelo ordinal, y cumplió los umbrales de negocio, aunque con un margen muy estrecho con el sistema completo.

**DINOv2-S + Ridge (modelo final)**

El modelo final combina el detector de la grupa, el extractor DINOv2 y una regresión ridge, y entrega una predicción por vaca a partir de varias fotos. Para elegirlo, el equipo comparó con el mismo protocolo de validación cruzada por vaca las técnicas de los modelos anteriores: EfficientNet-B0 congelado con sus salidas, la red con pérdida LDL y el modelo ordinal. La comparación de todos los modelos completos, incluido ResNet18, se hizo después, en *Evaluate Results*. Obtuvo el menor error del proyecto (MAE por vaca de 0.196 frente a 0.318 de la constante) y fue mejor que la constante en todas las configuraciones probadas. Como el conjunto de prueba ya se había consultado con los modelos anteriores, el modelo final se entrenó con las 66 vacas.

**¿La fase era necesaria y se ejecutó de forma óptima?**

Sí era necesaria, y la secuencia de modelos permitió llegar a uno que supera de forma clara a la predicción constante. Los aprendizajes más importantes fueron que recortar la grupa mejora el resultado, que con tan pocas vacas la extracción de características con una red preentrenada y congelada generaliza mejor que el ajuste fino y que, con este volumen de datos, un modelo sencillo generaliza mejor que uno más complejo.

Sin embargo, la fase no se ejecutó de forma óptima:

- Cada modelo se evaluó con métricas distintas, lo que impidió compararlos de forma justa hasta la última iteración.

- Los primeros modelos mostraron sobreajuste: funcionaban muy bien con los datos de entrenamiento y mal con vacas nuevas.

- No se conservaron todos los artefactos de los modelos; por ejemplo, el modelo final tuvo que entrenar un nuevo detector porque no se tenían los pesos del anterior.

**Posibles mejoras:**

- Fijar desde el inicio un mismo protocolo de evaluación y las mismas métricas para todos los modelos, incluida la comparación con la predicción constante.

- Cambiar un solo elemento por experimento y registrar cualquier desviación respecto del diseño de pruebas.

- Conservar los pesos, configuraciones y predicciones de cada modelo.

- Priorizar la calidad de las etiquetas y la cantidad de vacas en los extremos de la escala antes de aumentar la complejidad del modelo.

# 3. Fallas identificadas durante el proceso

- **Plan de trabajo incompleto:** el plan inicial sólo cubría las primeras fases de CRISP-DM.

- **Primer dataset insuficiente:** las imágenes de la primera visita no tenían la cantidad, la calidad ni el encuadre necesarios, lo que obligó a realizar una segunda visita.

- **Seguimiento de conteos y filtros:** fue difícil seguir los conteos conforme se excluían imágenes y algunos filtros no se aplicaron a todas las imágenes, lo que obligó a revisar varias veces la preparación de datos.

- **Modelos que no superaron a la constante:** el modelo sin cajas, el clasificador con cajas y el modelo de regresión quedaron por debajo de la constante 3.00 en su propia evaluación. Con el protocolo común de *Evaluate Results*, la regresión sí supera a la constante (MAE por vaca de 0.282 contra 0.318).

- **Sobreajuste:** los primeros modelos tuvieron buenos resultados en entrenamiento y validación, pero no en vacas nuevas.

- **Métricas distintas entre modelos:** cada modelo se midió de forma diferente, lo que dificultó compararlos.

- **Dataset pequeño y etiquetas inciertas:** 66 vacas, una sola con BCS 2.25 y sin documentar cuántos evaluadores asignaron las etiquetas.

# 4. Pasos engañosos y supuestos incorrectos

- **Validaciones pequeñas:** Con sólo diez vacas de validación, varios modelos parecían funcionar bien y después fallaron en prueba. Por ejemplo, el modelo sin cajas tuvo 100% de sus predicciones dentro de ±0.25 en validación y solo 40% en prueba. Un buen resultado en una validación pequeña no garantiza que el modelo generalice.

- **Cumplir los umbrales no demuestra utilidad:** La predicción constante BCS 3.00 cumple ambos umbrales de negocio sin usar la imagen. Por eso, cumplir los umbrales no basta para afirmar que un modelo aporta valor; también debe superar a la constante.

- **Unidad de análisis:** Medir por foto o por vaca puede cambiar la conclusión. En el modelo ordinal, el resultado en prueba fue mejor que la constante por vaca, pero no por foto, porque una sola vaca aportaba muchas de las fotografías.

- **Cajas anotadas frente a cajas del detector:** Evaluar con cajas anotadas manualmente puede sobreestimar el desempeño del sistema completo, que en la práctica depende del detector automático.

- **Selección sobre los mismos datos:** El modelo final se eligió después de comparar muchas configuraciones con las mismas 66 vacas, por lo que su resultado puede ser ligeramente optimista. El propio equipo estima un error prudente cercano a 0.21.

- **Resultados de entrenamiento:** Que la pérdida de entrenamiento baje o que el detector localice bien la grupa no significa que el BCS estimado sea correcto. El modelo de regresión tuvo un detector casi perfecto y, aun así, más error que la predicción constante.

# 5. Acciones alternativas y caminos inesperados

El camino del proyecto no fue lineal. Durante el proceso surgieron varios caminos inesperados que obligaron a cambiar el plan original:

- El dataset de la primera visita a CAETEC resultó insuficiente en cantidad, calidad y encuadre, y fue reemplazado por el de una segunda visita.

- La investigación sobre los tipos de modelos aplicables llevó a anotar bounding boxes en Roboflow. Este trabajo se integró a la preparación de datos sin repetir toda la fase, porque se usaron las mismas imágenes del modelo sin cajas.

- La vaca 1510 y las imágenes IMG_0633 a IMG_0636 se excluyeron por conflictos de etiqueta e identidad.

- Los primeros modelos no superaron a la constante 3.00 en su propia evaluación, lo que llevó a probar enfoques distintos: una salida ordinal y el extractor DINOv2 con LDL, desarrollados en paralelo, y finalmente una regresión ridge sobre DINOv2, que resultó el mejor modelo.

- El dataset de Huang, que inicialmente se contemplaba utilizar, se dejó fuera de la preparación de datos. Al probarlo en el modelado final empeoró el error, porque sus evaluadores parecen usar otra escala de BCS.

- Como el conjunto de prueba ya se había consultado con los modelos anteriores, el modelo final se entrenó con todas las vacas y se evaluó con validación cruzada.

Alternativas que siguen abiertas:

- Conseguir más vacas en los extremos de la escala (2.50 o menos y 3.50 o más).

- Anotar una región anatómica con apoyo de expertos en lugar de una caja geométrica.

- Obtener un nuevo grupo de vacas para confirmar el desempeño del modelo final.

# 6. Revisión de los resultados frente a los criterios de éxito del negocio

Los criterios de negocio establecieron dos requisitos:

- Al menos 75 % de las estimaciones dentro de ±0.50 unidades BCS.

- Al menos 50 % de las estimaciones dentro de ±0.25 unidades BCS.

**Modelos que no cumplieron los criterios:**

- El modelo sin cajas obtuvo 40 % dentro de ±0.25 y 70 % dentro de ±0.50 en prueba (10 vacas). El 70 % se calculó a partir de la distribución de errores, porque la ejecución no reporta esa métrica (*Assess Model — Modelo sin cajas*, sección 4).

- El modelo con cajas de clasificación obtuvo 44.44% dentro de ±0.25 y 47.22% dentro de ±0.50 en validación (36 fotos).

- El modelo con cajas de regresión obtuvo 16.07% dentro de ±0.25 y 35.71% dentro de ±0.50 en prueba (56 fotos), contando como no acertadas las fotos sin predicción.

**Modelos que cumplieron los criterios:**

- El modelo ordinal los cumplió en validación cruzada (73.2% y 96.4%) y en prueba por vaca (80% y 90%), aunque su ventaja sobre la constante en prueba no fue concluyente.

- DINOv2 + LDL los cumplió en validación con el detector automático (69.44% y 75.00%), justo en el límite del umbral de ±0.50.

- El modelo final DINOv2-S + Ridge los cumplió con amplio margen en validación cruzada por vaca: 86% dentro de ±0.25 y 98% dentro de ±0.50.

La predicción constante BCS 3.00 también cumple ambos umbrales (59% y 89% en la validación cruzada final). Por eso, la evidencia de que el modelo final aporta valor no es solo el cumplimiento de los umbrales, sino la reducción del error por vaca de 0.318 a 0.196 frente a la constante.

Estas conclusiones tienen límites importantes:

- Los resultados del modelo final provienen de validación cruzada sobre las mismas 66 vacas con las que se tomaron las decisiones, no de un conjunto de prueba independiente.

- Todos los datos provienen de un solo hato, una sola visita y el mismo equipo veterinario.

- El modelo solo se entrenó con BCS entre 2.25 y 3.75 y es menos preciso en los extremos de la escala.

- Su MAE por vaca (cercano a 0.20) es casi un paso de la escala, por lo que es adecuado como apoyo al seguimiento y no como sustituto de la valoración veterinaria.

## 6.1 Conclusión

El proceso CRISP-DM permitió pasar de modelos que no superaban a una predicción constante a un modelo final que reduce de forma clara el error por vaca y cumple los criterios de éxito en validación cruzada. El camino tuvo fallas de planeación, de recolección de datos y de consistencia en la evaluación de los modelos, que limitan la evidencia independiente disponible. Después, el modelo final se probó con la aplicación en las 8 vacas sin BCS veterinario, que no se usaron para entrenarlo ni evaluarlo y que calificó el agrónomo que apoyó al equipo. En varias de ellas la aplicación dio exactamente el mismo BCS que el agrónomo. No se registraron cifras, y el agrónomo es un evaluador distinto del equipo veterinario, así que esta prueba es una comprobación inicial y no una medición del error. Conviene repetirla con más vacas y registrar los resultados durante Deployment.
