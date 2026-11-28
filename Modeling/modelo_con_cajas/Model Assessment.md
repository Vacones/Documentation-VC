<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Model Assessment/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Model Assessment Report</h1>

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

- **[1. Objetivo, alcance y procedencia de la evidencia](#1-objetivo-alcance-y-procedencia-de-la-evidencia)**
- **[2. Datos y estrategia de pruebas aplicada](#2-datos-y-estrategia-de-pruebas-aplicada)**
- **[3. Métricas y reglas de interpretación](#3-métricas-y-reglas-de-interpretación)**
- **[4. Lista de resultados de las pruebas](#4-lista-de-resultados-de-las-pruebas)**
- **[5. Comparación e interpretación de los resultados](#5-comparación-e-interpretación-de-los-resultados)**
- **[6. Clasificación de calidad y cumplimiento de criterios de éxito](#6-clasificación-de-calidad-y-cumplimiento-de-criterios-de-éxito)**
- **[7. Selección de los mejores modelos](#7-selección-de-los-mejores-modelos)**
- **[8. Interpretación en términos de negocio](#8-interpretación-en-términos-de-negocio)**
- **[9. Razones de los resultados: evidencia e hipótesis](#9-razones-de-los-resultados-evidencia-e-hipótesis)**
- **[Parte II. Parámetros revisados y ajustados para la siguiente construcción](#parte-ii-parámetros-revisados-y-ajustados-para-la-siguiente-construcción)**
- **[10. Estado de la revisión](#10-estado-de-la-revisión)**
- **[11. Parámetros de referencia y ajustes propuestos](#11-parámetros-de-referencia-y-ajustes-propuestos)**
- **[12. Diseño de experimentos para la siguiente iteración](#12-diseño-de-experimentos-para-la-siguiente-iteración)**
- **[13. Alternativas si persiste el resultado insuficiente](#13-alternativas-si-persiste-el-resultado-insuficiente)**
- **[14. Registro de iteraciones y decisión de continuidad](#14-registro-de-iteraciones-y-decisión-de-continuidad)**
- **[Referencias técnicas](#referencias-técnicas)**

---

# 1. Objetivo, alcance y procedencia de la evidencia

El objetivo técnico es determinar si el sistema puede asignar una categoría BCS a fotografías de animales que no formaron parte del entrenamiento, manteniendo trazabilidad de las detecciones, los recortes y las abstenciones. La evaluación distingue la calidad de localización de objetos de la calidad de la predicción BCS.

Se consideran tres niveles:

1.  **Detección:** localización de las clases “cow” y “ass”, correspondientes a la vaca y a la grupa.

2.  **Clasificación con cajas anotadas:** predicción del BCS usando recortes obtenidos de las anotaciones de referencia. Esto aísla parcialmente el comportamiento del clasificador.

3.  **Sistema completo:** fotografía original, detección, asociación, recorte y clasificación.

La evidencia numérica procede de las salidas del ETL (extracción, transformación y carga de los datos) y del EDA (análisis exploratorio de datos), los registros de entrenamiento y los archivos de métricas transcritos por el responsable del experimento. La ejecución de referencia es noche_20261028_032148_WLyisH. Se revisó además el código de evaluación para precisar los denominadores y el tratamiento de las abstenciones.

**Alcance:** no se recibió para este informe el paquete completo de predicciones individuales, matrices de confusión, pesos y archivos de configuración de la ejecución. Las cifras experimentales se reproducen a partir de los registros compartidos; los cálculos derivados se identifican expresamente. No se atribuyen métricas a clases concretas sin disponer de sus resultados individuales.

# 2. Datos y estrategia de pruebas aplicada

**Población disponible y particiones**

| **Elemento** | **Entrenamiento** | **Validación** | **Prueba reservada** | **Total** |
|----|----|----|----|----|
| Imágenes disponibles para detección | 243 | 36 | 56 | 335 |
| Imágenes con supervisión BCS inequívoca | 239 | 36 | 56 | 331 |
| Imágenes excluidas de clasificación por etiquetas ambiguas | 4 | 0 | 0 | 4 |
| Vacas con metadatos inequívocos según la revisión disponible | 46 | 10 | 10 | 66 |

Las cuatro exclusiones son IMG_0633 a IMG_0636: en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75). Sus anotaciones de localización pueden utilizarse para el detector, pero sus etiquetas no se asignan al clasificador.

El ETL conserva las particiones de origen y verifica consistencia entre fotografías, cajas YOLO, anotaciones COCO y metadatos. También comprueba coincidencias de identidad y duplicados exactos entre particiones. La salida compartida no reportó solapamientos. Estas comprobaciones dependen de que las identidades estén correctamente anotadas y no equivalen a detectar todos los duplicados visuales o errores de identificación.

**Distribución BCS relevante para interpretar la evaluación**

| **BCS** | **Imágenes de entrenamiento utilizables** | **Imágenes de validación** |
|----|----|----|
| 2.25 | 2 | 0 |
| 2.50 | 56 | 10 |
| 2.75 | 39 | 7 |
| 3.00 | 66 | 5 |
| 3.25 | 28 | 9 |
| 3.50 | 21 | 1 |
| 3.75 | 27 | 4 |
| **Total** | **239** | **36** |

Existe un claro desbalance y la categoría 2.25 carece de ejemplos de validación; además, solo una imagen representa la categoría 3.50 en esta partición. Por esta razón, no se puede afirmar que todas las categorías quedaron evaluadas de manera suficiente.

**Separación de funciones de las particiones**

| **Partición o prueba** | **Uso** | **Estado de la evidencia** |
|----|----|----|
| Entrenamiento | Aprender pesos y calcular pesos de clase y la constante 3.00. | Ejecutado. |
| Validación | Seleccionar checkpoints y comparar las dos variantes. | Resultados disponibles. |
| Prueba | Evaluación final después de cerrar decisiones. | Reservado; sin resultados aportados para este informe. |
| Comparaciones repetidas por semilla | Estimar la variación del entrenamiento. | No realizadas en la evidencia disponible. |
| Validación cruzada por vaca | Estimar estabilidad entre grupos de animales. | Propuesta para la siguiente iteración. |
| Validación externa | Evaluar nuevas condiciones de captura o población. | Pendiente. |

Las conclusiones corresponden a una evaluación de desarrollo. El conjunto de validación ya intervino en selección y comparación, por lo que no constituye una prueba final independiente.

**Configuración experimental de referencia**

La implementación utiliza YOLO26 nano con entrada de 640 píxeles y dos clases de detección. EfficientNet-B0 parte de pesos ImageNet y recibe imágenes RGB de 224 × 224, conservando el aspecto mediante relleno. Su salida es una clasificación de siete categorías mediante softmax; no es una regresión continua.

La cabeza (las capas que se entrenan sobre la base) incorpora agrupación global promedio y Dropout de 0.20. La primera fase congela la base; la segunda permite ajustar las últimas 20 capas candidatas manteniendo BatchNormalization congelada. Se utilizan entropía cruzada dispersa y ponderación inversa a la frecuencia de entrenamiento. Las tasas de aprendizaje usadas en la ejecución son 0.001 y 0.00001, respectivamente; el lote es de 4.

La configuración del código constituye una referencia de reproducibilidad. Para acreditar la configuración exacta de la ejecución deben conservarse sus settings.json, class_weights.json, historiales y registros de entorno, sin sustituirlos por los valores predeterminados de otra versión del programa.

# 3. Métricas y reglas de interpretación

Para cada imagen elegible se dispone de una referencia BCS. Si existe clasificación aceptada, el error absoluto es la distancia entre la categoría predicha y la referencia.

| **Indicador** | **Interpretación y denominador** |
|----|----|
| Acierto exacto global | Predicciones idénticas a la referencia / todas las imágenes elegibles. |
| Acierto global dentro de ±0.25 o ±0.50 | Predicciones dentro de la tolerancia / todas las imágenes elegibles. Una abstención no cuenta como acierto. |
| Cobertura | Imágenes clasificadas / imágenes elegibles. |
| Exactitud condicionada a clasificación | Aciertos exactos / imágenes efectivamente clasificadas. |
| F1 macro del catálogo | Promedio no ponderado del F1 de las siete categorías, calculado únicamente sobre casos clasificados. |
| MAE y RMSE condicionados | Error medio absoluto y raíz del error cuadrático medio, en unidades BCS, únicamente sobre casos clasificados. |
| Kappa cuadrática | Concordancia con ponderación ordinal, ajustada por acuerdo esperado a partir de las distribuciones marginales. |
| Acierto medio por vaca | Promedio de los porcentajes individuales por vaca; cada animal pesa lo mismo, aunque tenga distinto número de fotos. |
| Precisión, exhaustividad (recall) y mAP de YOLO | Calidad de detección y localización; no expresan acierto BCS. |

El campo macro_f1_all_catalog incluye el catálogo completo, pero no incluye las abstenciones como una octava clase ni como penalización directa en su cálculo. La implementación asigna cero a clases sin F1 definido mediante zero_division=0. Este comportamiento debe acompañar cualquier comparación con otro reporte de F1 \[R1\].

En consecuencia, F1 = 0.1769 puede expresarse como 17.69 puntos sobre una escala de 0 a 100, pero no significa que el sistema acertó 17.69 % de las fotografías. El acierto exacto global se informa mediante otro indicador.

El catálogo de siete categorías se mantiene para comparar las ejecuciones. Como la categoría 2.25 no tiene soporte en validación, su contribución al F1 registrado es cero. Esto limita el indicador, pero no explica por sí solo los bajos resultados restantes.

# 4. Lista de resultados de las pruebas

**Detector YOLO26**

Los fragmentos compartidos permiten examinar las épocas 20 a 30 sobre 36 imágenes y 72 instancias anotadas.

| **Época** | **Precisión de cajas** | **Recall** | **mAP@0.50** | **mAP@0.50:0.95** |
|-----------|------------------------|------------|--------------|-------------------|
| 20        | 0.895                  | 0.942      | 0.970        | 0.780             |
| 23        | 0.882                  | 0.958      | 0.975        | 0.798             |
| 27        | 0.987                  | 0.875      | 0.972        | 0.798             |
| 30        | 0.892                  | 0.944      | 0.963        | 0.791             |

En ese intervalo, la pérdida de clasificación del detector disminuyó de 1.315 a 0.9508 y la pérdida de cajas pasó de 0.7459 a 0.7064, con oscilaciones. Los resultados son compatibles con aprendizaje de localización en esta partición.

**Restricción:** son métricas agregadas y parciales. No se dispone en los registros aportados de la tabla final del mejor checkpoint ni del detalle por clase. No deben rotularse como resultados definitivos de la época 80 ni trasladarse al desempeño BCS.

**EfficientNetB0 con recortes anotados**

Se comparan 36 imágenes clasificadas en ambas variantes; por ello las métricas se refieren al mismo conjunto completo de validación.

| **Métrica** | **Cabeza con base congelada** | **Ajuste fino** |
|----|----|----|
| Cobertura | 100.00 % | 100.00 % |
| Acierto exacto | 22.22 % — 8/36 | 27.78 % — 10/36 |
| Dentro de ±0.25 BCS | 52.78 % — 19/36 | 55.56 % — 20/36 |
| Dentro de ±0.50 BCS | 61.11 % — 22/36 | 61.11 % — 22/36 |
| F1 macro, siete categorías | 0.1885 | 0.2233 |
| MAE | 0.4514 | 0.4306 |
| RMSE | 0.5818 | 0.5743 |
| Kappa cuadrática | 0.0559 | −0.0166 |
| Acierto medio por vaca dentro de ±0.50 | 61.43 % | 61.43 % |

El ajuste fino mejora el acierto exacto, el F1 y el error medio respecto de la cabeza congelada. No mejora el indicador dentro de ±0.50 y presenta una kappa ligeramente inferior. Por tanto, la mejora es parcial y depende del criterio examinado.

**Sistema completo con cajas predichas**

| **Métrica** | **YOLO + cabeza congelada** | **YOLO + ajuste fino** |
|----|----|----|
| Imágenes elegibles | 36 | 36 |
| Imágenes clasificadas | 30 | 30 |
| Abstenciones | 6 | 6 |
| Cobertura | 83.33 % | 83.33 % |
| Acierto exacto global | 11.11 % — 4/36 | 19.44 % — 7/36 |
| Dentro de ±0.25 BCS, global | 33.33 % — 12/36 | 44.44 % — 16/36 |
| Dentro de ±0.50 BCS, global | 44.44 % — 16/36 | 47.22 % — 17/36 |
| Exactitud en imágenes clasificadas | 13.33 % — 4/30 | 23.33 % — 7/30 |
| F1 macro en imágenes clasificadas | 0.0879 | 0.1769 |
| MAE en imágenes clasificadas | 0.5667 | 0.4917 |
| RMSE en imágenes clasificadas | 0.6892 | 0.6439 |
| Kappa cuadrática en imágenes clasificadas | −0.2527 | −0.2159 |
| Acierto medio por vaca dentro de ±0.50 | 49.85 % | 51.10 % |

Las abstenciones se distribuyen en dos casos sin par válido y cuatro casos con asociación ambigua. Son estados técnicos de detección o asociación y no confusiones entre categorías BCS.

La kappa negativa del sistema completo indica que la concordancia ordinal observada quedó por debajo de la esperada a partir de las distribuciones marginales utilizadas por ese indicador. No permite concluir que cada predicción sea peor que una elección aleatoria ni identificar por sí sola la causa del error.

**Constante 3.00 (mediana de entrenamiento)**

Se utiliza como referencia una predicción constante BCS 3.00, obtenida de la mediana de entrenamiento. No se eligió buscando el mejor valor sobre validación.

| **Métrica sobre las 36 imágenes de validación** | **Constante 3.00** |
|-------------------------------------------------|----------------------|
| Cobertura                                       | 100.00 %             |
| Acierto exacto                                  | 13.89 % — 5/36       |
| Dentro de ±0.25 BCS                             | 58.33 % — 21/36      |
| Dentro de ±0.50 BCS                             | 88.89 % — 32/36      |
| MAE                                             | 0.3472               |
| RMSE                                            | 0.4082               |

El acierto exacto y el RMSE de esta tabla se derivaron de la distribución agregada de referencias; los demás valores coinciden con el diagnóstico compartido. Se identifican como cálculos de la referencia, no como una nueva ejecución de entrenamiento.

Esta regla no utiliza imágenes ni distingue animales. Su resultado alto dentro de tolerancias amplias se explica por la concentración de referencias alrededor de 3.00. Constituye un control necesario para evitar atribuir utilidad visual a una solución que todavía no supera una predicción constante.

**Evolución del aprendizaje del clasificador**

| **Variante y punto del historial** | **Época** | **Pérdida train** | **Exactitud train** | **Pérdida val** | **Exactitud val** |
|----|----|----|----|----|----|
| Cabeza: primera época | 1 | 2.2007 | 27.20 % | 2.0356 | 25.00 % |
| Cabeza: menor val_loss | 2 | 1.5595 | 49.37 % | 2.0098 | 22.22 % |
| Cabeza: última época registrada | 10 | 0.5154 | 83.68 % | 2.0453 | 30.56 % |
| Ajuste fino: primera y mejor por val_loss | 1 | 1.0212 | 69.04 % | 2.0105 | 27.78 % |
| Ajuste fino: última época registrada | 9 | 0.7455 | 74.90 % | 2.1834 | 25.00 % |

Las métricas de evaluación corresponden al checkpoint seleccionado por menor val_loss, no necesariamente a la última época ni a la mayor exactitud de validación observada. Esto explica que la evaluación de la cabeza registre 22.22 % de acierto y su última época muestre 30.56 %.

La mejora sostenida en entrenamiento sin mejora equivalente en validación constituye evidencia de sobreajuste. Las pérdidas de entrenamiento y validación no son directamente idénticas en su cálculo, porque intervienen ponderaciones de clase y operaciones activas solo durante entrenamiento; el diagnóstico se apoya en sus tendencias y en la brecha de exactitud \[R2\].

# 5. Comparación e interpretación de los resultados

**Efecto del ajuste fino**

Frente al sistema completo con la cabeza congelada, el ajuste fino aumenta el acierto exacto global en 8.33 puntos porcentuales, el acierto dentro de ±0.25 en 11.11 puntos y el acierto dentro de ±0.50 en 2.78 puntos. Reduce el MAE condicionado de 0.5667 a 0.4917 y eleva el F1 de 0.0879 a 0.1769.

Es la mejor variante del sistema completo observada, pero las diferencias representan solo tres aciertos exactos adicionales y un acierto adicional dentro de ±0.50. Con esta muestra no se ha establecido que esas mejoras sean estables entre distintas selecciones de animales o semillas.

**Clasificador y errores del sistema completo**

El ajuste fino obtiene 61.11 % dentro de ±0.50 con recortes anotados y 47.22 % en el sistema completo: una diferencia descriptiva de 13.89 puntos. Su MAE pasa de 0.4306 sobre 36 recortes anotados a 0.4917 sobre los 30 casos aceptados automáticamente.

Esta comparación muestra degradación del sistema completo, pero no aísla cuánto corresponde a cajas menos precisas, asociaciones, abstenciones o cambios en la composición del subconjunto aceptado. Para atribuir causas deben compararse ambos tipos de recorte sobre las mismas 30 imágenes y revisar visualmente los seis rechazos.

El clasificador ya presenta limitaciones con cajas anotadas. Por ello, resolver únicamente la detección o eliminar las abstenciones no garantiza alcanzar el objetivo BCS.

**Comparación con la referencia constante**

Con recortes anotados, ambas redes y la constante 3.00 se evalúan sobre las mismas 36 imágenes. En esa comparación, la constante tiene menor MAE y mejores porcentajes dentro de ambas tolerancias. La red con ajuste fino mejora el acierto exacto —27.78 % frente a 13.89 %—, pero esa mejora no se traduce en menor distancia BCS promedio.

En el sistema completo, los indicadores globales conservan un denominador de 36 y también quedan por debajo de la constante dentro de tolerancias. Sin embargo, el MAE del sistema completo se calcula sobre 30 casos: no debe tratarse como una comparación emparejada con el MAE de la constante sobre las 36 imágenes. Falta calcular la referencia constante sobre ese mismo subconjunto para una comparación condicionada justa.

No se identifica un colapso completo hacia una sola categoría: las distribuciones de predicciones compartidas contienen seis categorías distintas en ambas variantes. La falta de generalización requiere otras comprobaciones además de revisar la clase mayoritaria.

# 6. Clasificación de calidad y cumplimiento de criterios de éxito

**Criterios utilizados**

Se conservan los objetivos iniciales de al menos 50 % dentro de ±0.25 y al menos 75 % dentro de ±0.50 BCS. Para autorizar el sistema completo deben aplicarse a todas las imágenes elegibles, incluyendo las abstenciones como no aciertos.

No existe un umbral previamente aprobado de F1, kappa, cobertura o latencia. Estos indicadores apoyan el diagnóstico, pero no se inventa retroactivamente un criterio de aceptación para ellos.

| **Resultado** | **≥50 % dentro de ±0.25** | **≥75 % dentro de ±0.50** | **Clasificación de esta iteración** |
|----|----|----|----|
| Constante 3.00 (línea base) | Cumple: 58.33 % | Cumple: 88.89 % | Referencia fuerte por distribución; sin capacidad visual individual. |
| Cabeza, recortes anotados | Cumple: 52.78 % | No cumple: 61.11 % | Clasificador insuficiente. |
| Ajuste fino, recortes anotados | Cumple: 55.56 % | No cumple: 61.11 % | Mejor candidato del clasificador; insuficiente. |
| YOLO + cabeza | No cumple: 33.33 % | No cumple: 44.44 % | Sistema completo no aprobado. |
| YOLO + ajuste fino | No cumple: 44.44 % | No cumple: 47.22 % | Mejor sistema completo observado; no aprobado. |
| Detector YOLO aislado | No aplica | No aplica | Componente prometedor de localización; validación final pendiente. |

**Implicación para los criterios**

El mejor sistema completo queda 5.56 puntos porcentuales por debajo del objetivo dentro de ±0.25 y 27.78 puntos por debajo del objetivo dentro de ±0.50. Con 36 imágenes, alcanzar esos umbrales exige al menos 18 y 27 aciertos, respectivamente; se obtuvieron 16 y 17. Faltan, por tanto, dos aciertos en la tolerancia estrecha y diez en la amplia, sobre esta misma partición.

Que la constante supere ambos umbrales demuestra que cumplirlos es necesario, pero insuficiente para demostrar utilidad del modelo visual en esta distribución. Los umbrales no se modifican para convertir el resultado actual en satisfactorio.

Para la siguiente iteración se propone agregar, sujeto a aprobación, la exigencia de superar a la constante en MAE sobre los mismos casos y mantener una revisión por categoría y por vaca. Esto evita que un buen promedio oculte errores sistemáticos en categorías poco frecuentes.

# 7. Selección de los mejores modelos

| **Elemento** | **Selección y justificación** | **Condición de uso** |
|----|----|----|
| Detector | Conservar el checkpoint best.pt generado por la ejecución para nuevas comparaciones. Las métricas parciales respaldan investigar su utilidad. | Experimental; completar métricas finales y revisión por clase. |
| Clasificador | Seleccionar provisionalmente el checkpoint de ajuste fino por sus mejores MAE, F1 y acierto exacto frente a la cabeza. | Desarrollo; no es superior en todos los indicadores. |
| Sistema completo | Seleccionar YOLO + ajuste fino como candidato de referencia de la siguiente iteración. | No cumple los criterios de éxito; no desplegar para decisiones. |
| Referencia de control | Mantener la constante 3.00 como línea base calculada con entrenamiento. | Comparación técnica; no sustituye una valoración individual. |

Se distingue el mejor modelo dentro de los candidatos probados de modelo aceptable para el objetivo. Se ha identificado el primero, pero todavía no el segundo. Tampoco se ha demostrado un óptimo entre todas las arquitecturas o configuraciones posibles.

# 8. Interpretación en términos de negocio

De las 36 imágenes de validación, el sistema completo produjo 7 clasificaciones exactas, 16 dentro de ±0.25 y 17 dentro de ±0.50. En 6 imágenes no emitió BCS. Por tanto, 19 de las 36 imágenes quedaron fuera de la tolerancia ±0.50 o sin clasificación.

Estos resultados no respaldan utilizar el sistema para automatizar decisiones individuales de alimentación, seguimiento o manejo. No se han medido los costos de sus errores ni el beneficio económico de su uso. Tampoco se ha comprobado su rendimiento sobre nuevos periodos de captura o explotaciones.

La abstención puede servir para dirigir fotografías a revisión humana, pero la proporción aceptada no garantiza una clasificación correcta: entre las 30 imágenes aceptadas, solo 7 tuvieron BCS exacto. La interfaz o el informe operativo deberán diferenciar una localización aceptada de una estimación BCS validada.

El valor actual es metodológico: existe una cadena reproducible de procesamiento y evaluación que permite localizar fallos. La utilidad productiva de sus predicciones permanece sin demostrar.

# 9. Razones de los resultados: evidencia e hipótesis

| **Factor** | **Qué respalda la evidencia** | **Qué todavía debe comprobarse** |
|----|----|----|
| Sobreajuste | Mejora train con estancamiento o deterioro val. | Cuánto responde a datos, regularización o capacidad entrenable. |
| Pocos animales y desbalance | 239 imágenes utilizables de 46 vacas; una clase con dos imágenes. | Rendimiento al incorporar animales nuevos y ampliar clases poco representadas. |
| Ponderación inversa | El código da mayor peso a clases escasas. | Si mejora o perjudica esta distribución respecto de no ponderar. |
| Asociación y cajas predichas | Seis abstenciones y menor acierto global del sistema completo. | Exactitud de cada asociación aceptada y efecto de calidad del recorte sobre los mismos casos. |
| Recorte anatómico | El uso de cajas anotadas no resuelve la clasificación. | Si el recorte omite información, incluye fondo irrelevante o varía demasiado. |
| Clasificación nominal | La pérdida no penaliza explícitamente la distancia ordinal entre BCS. | Si una formulación ordinal o de regresión reduce MAE. |
| Tasas de aprendizaje | Mejor checkpoint temprano y deterioro posterior. | Si una tasa menor o menos capas entrenables mejoran estabilidad. |
| Calidad de etiquetas | Existen cuatro casos ambiguos reconocidos y excluidos. | Consistencia de las demás etiquetas mediante revisión experta. |

No se concluye que la arquitectura sea la causa única, que las etiquetas restantes estén equivocadas o que el problema se resolverá simplemente aumentando épocas. Son hipótesis que requieren comparaciones controladas.

# Parte II. Parámetros revisados y ajustados para la siguiente construcción

# 10. Estado de la revisión

La evaluación sustenta revisar los parámetros y diseñar una segunda iteración. No hay evidencia de que los ajustes de esta sección se hayan aplicado y entrenado. Por ello se documentan como configuración propuesta y criterios de verificación, sin asignarles métricas futuras.

La revisión prioriza el clasificador porque sus limitaciones persisten con recortes anotados. Se conserva inicialmente el detector para evitar confundir cambios de localización con cambios de clasificación.

# 11. Parámetros de referencia y ajustes propuestos

| **Elemento** | **Referencia de la primera iteración** | **Ajuste o decisión propuesta** | **Justificación y verificación** |
|----|----|----|----|
| Detector | YOLO26 nano; entrada 640; lote 4; hasta 80 épocas. | Conservar pesos y resolución en los primeros ensayos. | Aislar cambios del clasificador; no asumir que otro entrenamiento resolverá BCS. |
| Confianza de detección | 0.25 en generación de recortes. | Mantener inicialmente; después comparar 0.15, 0.25 y 0.40. | Medir cobertura, asociación correcta y error final, sin seleccionar solo por cobertura. |
| Asociación | Centro posterior dentro de vaca y contención mínima de 0.80; exigir par único. | Revisar primero los seis rechazos; ajustar solo con casos auditados. | Evitar reducir abstenciones asignando la grupa a otro animal. |
| Tamaño del clasificador | 224 × 224 RGB con relleno. | Mantener para aislar experimentos. | Cambiar resolución o recorte altera simultáneamente información y costo. |
| Pesos de clase | Frecuencia inversa: N / (K × frecuencia). | Comparar sin ponderación frente a la referencia. | Determinar si los pesos extremos perjudican generalización. |
| Aprendizaje de cabeza | Adam; 0.001. | Comparar 0.0001 desde los mismos pesos iniciales. | Evaluar adaptación más gradual, sin asumir mejora. |
| Dropout | 0.20. | Comparar 0.40. | Probar mayor regularización ante sobreajuste. |
| Aumento existente | Inversión horizontal; rotación 0.03; zoom 0.05. | Mantenerlo en la referencia; probar brillo y contraste leves en otro ensayo. | Ya existe aumento geométrico; las variaciones nuevas deben conservar información útil. |
| Ajuste fino | Hasta 20 últimas capas candidatas; BatchNormalization congelada; tasa 0.00001. | Comparar base congelada y ajuste de hasta 10 últimas capas candidatas. | Reducir capacidad adaptable y contrastar estabilidad. Registrar número real de capas y parámetros entrenables. |
| Lote | 4\. | Mantener inicialmente. | Evitar atribuir a otro parámetro un efecto causado por el tamaño de lote. |
| Épocas y parada | Máximos 30 para cabeza y 20 para ajuste fino; paciencia 8. | Conservar como límite y usar parada temprana; no prolongar por defecto. | La mejor validación apareció temprano. |
| Selección de checkpoint | Menor val_loss. | Mantener en la primera comparación; estudiar selección por MAE en un ensayo separado. | Alinear selección con distancia BCS sin cambiar silenciosamente el protocolo. |
| Catálogo BCS | Siete categorías ordenadas. | Mantenerlo durante las comparaciones iniciales. | No fusionar ni eliminar categorías para mejorar métricas sin justificación del dominio. |

Los valores 0.03 de rotación y 0.05 de zoom corresponden a factores de las capas Keras del código, no a grados ni a dimensiones de salida. Los rangos exactos de cualquier aumento fotométrico deben registrarse antes de entrenar y revisarse visualmente.

Con N = 239 y K = 7, la regla inversa produce aproximadamente un peso de **17.07** para la clase con dos imágenes y **0.52** para la clase con 66: una razón de 33 a 1. Es un cálculo de la configuración, no una prueba de causalidad. Motiva la comparación con ponderación desactivada, pero no autoriza descartar la clase escasa.

# 12. Diseño de experimentos para la siguiente iteración

**Revisión previa de datos**

Antes de nuevos entrenamientos se revisarán recortes, correspondencia entre imagen y BCS, iluminación, ángulo y errores grandes. Se documentará cada corrección y se generará una nueva versión de datos y ETL cuando cambien etiquetas o recortes. No se corregirá una referencia por el simple hecho de que la predicción sea diferente.

Para ampliar datos se priorizarán nuevas vacas y condiciones representativas, especialmente en categorías escasas. Generar copias aumentadas de las fotografías existentes no incrementa el número de animales independientes. El aumento se aplicará exclusivamente en entrenamiento, después de separar los grupos \[R2\].

**Comparaciones controladas**

| **Experimento** | **Cambio respecto de la referencia** | **Pregunta que responde** |
|----|----|----|
| E0 | Repetir configuración original. | ¿Se reproducen los resultados de referencia? |
| E1 | Desactivar los pesos de clase. | ¿La ponderación inversa es beneficiosa en este dataset? |
| E2 | Reducir la tasa de la cabeza a 0.0001. | ¿Un aprendizaje más gradual mejora generalización? |
| E3 | Aumentar Dropout a 0.40. | ¿Mayor regularización reduce la brecha entre entrenamiento y validación? |
| E4 | Incorporar brillo y contraste leves revisados. | ¿Mayor variación fotométrica mejora el comportamiento? |
| E5 | Ajuste fino más conservador, hasta 10 capas candidatas. | ¿Menor capacidad entrenable estabiliza el resultado? |

Cada ensayo E1–E5 cambia un factor respecto de E0. Después de identificar efectos reproducibles podrá evaluarse una combinación, registrándola como un experimento adicional. No se atribuirá el efecto de una combinación a un parámetro aislado.

El programa actual permite configurar tasa, lote, épocas y capas candidatas desde terminal. La desactivación de pesos de clase, el cambio de Dropout y las variaciones de aumento requieren extender su configuración. No se proporcionan comandos con opciones inexistentes ni se considera aplicado un ajuste por haberlo descrito.

**Validación interna por animales**

Se propone comparar configuraciones mediante tres particiones internas del conjunto de entrenamiento, agrupadas por identidad de vaca. Todas las fotos de un animal permanecerán en el mismo lado de cada división. Esta estrategia busca evaluar generalización a grupos no vistos \[R3\].

Antes de fijar tres particiones se comprobará cuántas vacas independientes existen por categoría. Con clases extremadamente escasas no se garantiza una estratificación completa. Se registrarán las clases ausentes por partición y se revisará el diseño si algún entrenamiento queda sin soporte para categorías necesarias; no se moverán fotos de la misma vaca entre grupos para resolverlo.

Los pesos de clase, las referencias constantes y cualquier estadístico aprendido se calcularán de nuevo usando únicamente el subconjunto de entrenamiento de cada división. Los aumentos no se aplicarán a sus validaciones internas.

Se propone utilizar las mismas divisiones y semillas en todas las configuraciones. Una vez reducidos los candidatos, se repetirán al menos tres semillas para los finalistas si los recursos lo permiten. El catálogo de métricas y el tratamiento de clases sin soporte se mantendrán documentados.

**Regla de selección y cierre**

> 1\. Seleccionar candidatos principalmente por menor MAE de validación interna, informando variabilidad entre divisiones y semillas.
>
> 2\. Verificar simultáneamente acierto exacto, tolerancias, F1, soporte por clase y promedio por vaca. No elegir por un solo promedio favorable.
>
> 3\. Reentrenar los finalistas con el entrenamiento original y compararlos en la validación original de 36 imágenes, separada de las divisiones internas. Sigue siendo una validación de desarrollo porque ya fue consultada; no equivale a validación externa en otra población.
>
> 4\. Evaluar el candidato con cajas anotadas y con cajas predichas. Para separar efectos, incluir comparación emparejada sobre las mismas imágenes aceptadas.
>
> 5\. Cerrar pesos, umbrales, procesamiento y criterios antes de evaluar prueba.
>
> 6\. Evaluar una vez el candidato cerrado sobre las 56 imágenes reservadas y reportar también la referencia constante. Si se ajusta el modelo a partir de ese resultado, prueba deja de ser una evaluación independiente para la nueva versión.

La constante debe calcularse en cada entrenamiento correspondiente y compararse sobre el mismo conjunto de casos. No se reutilizará automáticamente BCS 3.00 en divisiones internas si su mediana de entrenamiento cambia.

# 13. Alternativas si persiste el resultado insuficiente

Si las configuraciones anteriores no superan a la constante de manera consistente, se propone comparar las alternativas de la tabla. La regresión y la clasificación ordinal ya se desarrollaban en paralelo a este modelo, como líneas propias (sección 14):

| **Alternativa** | **Cambio conceptual** | **Condición para interpretarla** |
|----|----|----|
| Regresión de BCS | Sustituir salida multiclase y pérdida por una formulación numérica apropiada. | Definir rango de salida, pérdida, redondeo y métricas antes de entrenar. |
| Clasificación ordinal | Incorporar explícitamente el orden entre categorías. | Documentar codificación, salida y pérdida; mantener particiones y evaluación comparables. |
| Representación congelada y modelo sencillo | Usar características fijas con un predictor de menor capacidad. | Ajustar el predictor y sus hiperparámetros solo con entrenamiento interno. |
| Revisión del campo visual | Comparar recorte posterior actual con un contexto más amplio autorizado por expertos. | Cambiar el procesamiento de forma trazable y evitar información ajena al objetivo. |

Regresión y clasificación ordinal modifican la formulación del clasificador inicialmente documentada; requieren actualizar su descripción y no se presentan como la arquitectura ya utilizada. Ninguna alternativa puede declararse superior sin ejecutar las mismas pruebas.

# 14. Registro de iteraciones y decisión de continuidad

Cada nueva ejecución debe registrar versión de datos y código, divisiones por vaca, semilla, arquitectura, parámetros, pesos iniciales, checkpoint seleccionado, métricas y observaciones de revisión. Los artefactos privados se conservarán en el almacenamiento autorizado del proyecto.

| **Iteración** | **Estado** | **Resultado o decisión** |
|----|----|----|
| I1: cabeza y ajuste fino con cajas anotadas y predichas | Ejecutada; evaluada en este informe. | Ajuste fino es el mejor candidato del sistema completo, pero no cumple objetivos. |
| I2: auditoría y experimentos E0–E5 | Propuesta; no ejecutada. | Resultado pendiente. |
| I3: comparación ordinal, regresión u otra representación | Se desarrollaron en paralelo a este modelo, como líneas propias (`modelo_mejorquesincajas` y `con_cajas_ordinal`), sin esperar a I2. | Sus resultados están en sus propios documentos; la comparación de todos los modelos con un mismo protocolo está en *Evaluate Results*. |
| Evaluación final en prueba | No se hizo: esta línea no continuó. | *Evaluate Results* midió todos los modelos con validación cruzada por vaca sobre las 66 vacas. |

La siguiente decisión no debe basarse en entrenar hasta obtener una cifra favorable. Se requiere mejora reproducible, comparación justa con la constante, revisión de errores y evidencia sobre datos reservados. Si no se cumplen estas condiciones, corresponde ampliar o corregir los datos y reconsiderar la formulación.

**Estado final de los entregables:** la evaluación de la primera iteración y la revisión razonada de parámetros quedan documentadas. La retroalimentación experta, la aplicación de los ajustes, la nueva construcción y la evaluación final permanecen abiertas. No existe todavía un modelo aprobado para despliegue.

# Referencias técnicas

**\[R1\]** Scikit-learn. *f1_score*. Definición de F1, promedio macro, etiquetas y tratamiento de divisiones indefinidas. https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html

**\[R2\]** TensorFlow. *Overfit and underfit*. Generalización, tendencias de entrenamiento y validación, regularización y cobertura de los datos. https://www.tensorflow.org/tutorials/keras/overfit_and_underfit

**\[R3\]** Scikit-learn. *Cross-validation: evaluating estimator performance*, sección de datos agrupados. https://scikit-learn.org/stable/modules/cross_validation.html

**Consulta de referencias:** 29 de octubre de 2026. Las referencias sustentan la interpretación metodológica; los resultados numéricos del proyecto proceden de los registros experimentales compartidos por su responsable.
