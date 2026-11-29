<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Evaluate Results/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Evaluation**

<h1>Evaluate Results</h1>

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

- **[1. Objetivo y alcance de la evaluación](#1-objetivo-y-alcance-de-la-evaluación)**
- **[2. Objetivos y criterios de éxito del negocio](#2-objetivos-y-criterios-de-éxito-del-negocio)**
- **[3. Evaluación de los resultados de minería de datos](#3-evaluación-de-los-resultados-de-minería-de-datos)**
  - [Resultado frente a los criterios](#resultado-frente-a-los-criterios)
  - [Cómo comparamos los modelos](#cómo-comparamos-los-modelos)
  - [Métricas que reportamos](#métricas-que-reportamos)
  - [Comparación de los modelos](#comparación-de-los-modelos)
  - [Validez de los resultados](#validez-de-los-resultados)
  - [Valor predicho contra valor real](#valor-predicho-contra-valor-real)
  - [Dónde falla el modelo](#dónde-falla-el-modelo)
  - [Respuesta a las preguntas de negocio](#respuesta-a-las-preguntas-de-negocio)
  - [Hallazgos nuevos](#hallazgos-nuevos)
  - [Conclusión sobre los objetivos de negocio](#conclusión-sobre-los-objetivos-de-negocio)
- **[4. Modelos aprobados](#4-modelos-aprobados)**
- **[Referencias](#referencias)**

---

# 1. Objetivo y alcance de la evaluación

En este documento evaluamos si el modelo cumple los objetivos de negocio y cuáles modelos aprobamos, que es la primera actividad de la fase de evaluación de CRISP-DM \[1\]. La revisión del proceso y la decisión sobre los siguientes pasos están en los documentos Review Process y Determine Next Steps. Revisamos los seis enfoques que construyó el equipo: ResNet18 con la foto completa, YOLO con EfficientNet-B0 en clasificación, en regresión y con CORAL ordinal, YOLO con DINOv2 y LDL, y el modelo final DINOv2-S con regresión ridge.

Esta versión incluye lo que nos pidió el Socio Formador en la retroalimentación: una sola tabla con todas las métricas, una fila por modelo, el RMSE frente al 0.25 de los objetivos y la gráfica de valor predicho contra valor real. Para que esa tabla fuera justa volvimos a entrenar los cuatro modelos con ResNet18 y EfficientNet-B0 con el mismo protocolo que los modelos con DINOv2, porque sus resultados anteriores venían de 8 a 10 vacas de validación y de protocolos distintos.

Toda la evidencia es por vaca, porque el rancho califica animales y no fotos. Medimos con validación cruzada por vaca sobre las 66 vacas y 331 fotos del dataset aprobado, con cinco pliegues, 10 repeticiones y las mismas particiones para todos los modelos. No nos quedamos con las 10 vacas de validación y las 10 de prueba por dos razones. Con 10 vacas una sola mueve el acierto 10 puntos, y las vacas de prueba ya se habían consultado durante el desarrollo.

# 2. Objetivos y criterios de éxito del negocio

El objetivo de negocio es estimar el Body Condition Score de vacas Holstein del CAETEC a partir de fotos traseras tomadas con un iPhone. El Memorandum of understanding (MoU) agrega un prototipo para iOS, la asociación de cada estimación con el ID de la vaca y la posibilidad de usarlo antes del ordeño. El sistema es una herramienta de apoyo y no sustituye la valoración veterinaria.

Los criterios de éxito del MoU son que al menos 75% de las estimaciones queden dentro de ±0.50 puntos del BCS veterinario y al menos 50% dentro de ±0.25. Al revisarlos encontramos un problema. Si a todas las vacas les asignamos un BCS de 3.00 sin usar la imagen, 89% queda dentro de ±0.50 y 59% dentro de ±0.25, así que los dos criterios se cumplen sin ningún modelo. Esto pasa porque casi todas las vacas del CAETEC están entre 2.50 y 3.50, y 3.00 es su mediana. En el resto del documento llamamos a esta regla la constante 3.00 y la usamos como línea base, que es el mínimo que cualquier modelo debe superar para demostrar que aprendió algo de la imagen. Por eso agregamos una comprobación adicional, que no forma parte de los criterios del MoU: el error medio por vaca del modelo debe ser menor que el de la constante, con un intervalo de confianza de 95 % que lo confirme.

# 3. Evaluación de los resultados de minería de datos

### Resultado frente a los criterios

El modelo final cumple los dos criterios del MoU con margen y también supera a la constante. Medimos el sistema completo, con el detector propio buscando la grupa en cada foto y no con las cajas dibujadas a mano, porque así funcionará en la aplicación.

| **Criterio** | **Meta** | **Constante 3.00** | **Modelo final** | **Cumple** |
|----|----|----|----|----|
| Vacas dentro de ±0.50 | Al menos 75% | 89% | 98% | Sí |
| Vacas dentro de ±0.25 | Al menos 50% | 59% | 86% | Sí |
| MAE por vaca | Menor que la constante (comprobación adicional) | 0.318 | 0.196 | Sí |

*Tabla 1. Criterios de éxito por vaca con el sistema completo, validación cruzada sobre las 66 vacas.*

La diferencia con la constante no se explica por azar. Con las cajas anotadas, el intervalo de 95% del error del modelo va de 0.173 a 0.241, completamente por debajo del 0.318 de la constante. El 0.196 de la tabla es un poco optimista, porque algunas decisiones, como fijar alfa en 100, se tomaron después de ver el resultado de las 66 vacas. Al elegir alfa solo con las vacas de entrenamiento de cada pliegue el error fue de 0.205, que no cambia ningún criterio. El detector encontró la grupa en las 331 fotos, y en las 20 vacas con las que el detector no entrenó (las de validación solo se usaron para la parada temprana) el error fue de 0.206.

### Cómo comparamos los modelos

Además de los seis enfoques, la comparación tiene dos filas más. La constante 3.00 es la línea base. El sistema completo es el modelo final con nuestro detector buscando la grupa en lugar de las cajas anotadas.

Todos los modelos se midieron con el mismo esquema de validación cruzada agrupada por vaca:

1.  Las 66 vacas se dividen en 5 pliegues, con todas las fotos de una vaca en el mismo pliegue. En cada pliegue, las vacas de ese pliegue forman el conjunto de prueba y las de los otros cuatro, el de entrenamiento.

2.  Dentro del entrenamiento, el 20 % de las vacas forma un conjunto de validación, que se usa solo para la parada temprana o para elegir el checkpoint.

3.  La validación cruzada se repite 10 veces, cada repetición con otra asignación de vacas a pliegues. Todos los modelos usan las mismas particiones, así que las diferencias entre modelos son pareadas.

Los modelos que recortan la grupa usaron las cajas anotadas, para medir el modelo y no el detector.

La predicción de una vaca es el promedio de sus fotos. Cada métrica se calculó en cada repetición y reportamos el promedio de las 10. Mantuvimos la configuración de cada modelo y solo cambiamos lo necesario para medirlos con el mismo protocolo. ResNet18 y CORAL promediaban probabilidades por vaca y aquí promedian la predicción de cada foto, como los demás. CORAL conserva su catálogo, que junta los niveles 2.25 y 2.50.

### Métricas que reportamos

El MAE por vaca es la métrica que decide qué modelo es mejor. El acierto dentro de ±0.25 y ±0.50 responde a los criterios de éxito del MoU, y el RMSE frente a 0.25 lo pidió el Socio Formador. Las demás métricas (QWK, F1 y las de vaca delgada) sirven para separar a los modelos que aprendieron algo de la imagen de la constante, que también cumple los criterios del MoU.

Las métricas de error se miden en puntos de BCS. El MAE es el error absoluto medio y dice cuánto se equivoca el modelo en promedio. El RMSE eleva cada error al cuadrado antes de promediar, así que castiga más a las vacas donde el modelo falla por mucho. Tomamos un RMSE de 0.25 como referencia, porque quiere decir que el error típico del modelo es de un cuarto de punto, el mismo margen de ±0.25 que piden los objetivos. El R² dice qué parte de la diferencia entre vacas explica el modelo. La constante tiene un R² de 0, y un valor negativo significa que el modelo se equivoca más que la constante.

Para las métricas de acierto redondeamos la predicción al cuarto de punto más cercano, como la mostrará la aplicación. La exactitud (accuracy) es el porcentaje de vacas con el mismo nivel que dio el veterinario. Con la predicción redondeada cada vaca cae en uno de siete niveles, de 2.25 a 3.75, y el modelo se puede evaluar como un clasificador. La precisión dice, de las vacas que el modelo puso en un nivel, cuántas eran de ese nivel. El recall dice, de las vacas de un nivel, cuántas encontró. El F1 combina las dos. Usamos el promedio macro, que da el mismo peso a cada nivel, porque casi todas las vacas están entre 2.75 y 3.25 y un promedio simple premiaría a un modelo que solo acierte esos niveles. El F1 ponderado pesa cada nivel por su número de vacas. El kappa cuadrático ponderado (QWK) \[5\] mide el acuerdo con el veterinario descontando el que se esperaría por azar, y castiga más un error de dos niveles que uno de un nivel, lo que respeta el orden de la escala. Vale 0 para la constante y 1 para un acuerdo perfecto.

También medimos qué tan bien encuentra cada modelo a las vacas delgadas, con BCS de 2.75 o menos, que son 26 de las 66. Una vaca cuenta como marcada si su predicción redondeada es de 2.75 o menos. Con eso calculamos precisión, sensibilidad y F1. El AUC mide qué tan bien ordena el modelo a las vacas delgadas antes que a las demás, sin depender de un umbral. Por último, la pendiente de lo predicho contra lo real dice si el modelo sigue toda la escala, con valor 1, o si junta sus predicciones hacia el centro, con valor cercano a 0.

### Comparación de los modelos

La Tabla 2 reúne todas las métricas. Los modelos están ordenados de menor a mayor MAE, con la constante al final como línea base. El mejor valor de cada columna está en negritas y las dos filas del modelo final están sombreadas.

<table style="width:100%;">
<colgroup>
<col style="width: 15%" />
<col style="width: 4%" />
<col style="width: 4%" />
<col style="width: 3%" />
<col style="width: 6%" />
<col style="width: 4%" />
<col style="width: 4%" />
<col style="width: 6%" />
<col style="width: 5%" />
<col style="width: 4%" />
<col style="width: 6%" />
<col style="width: 4%" />
<col style="width: 6%" />
<col style="width: 7%" />
<col style="width: 3%" />
<col style="width: 4%" />
<col style="width: 6%" />
</colgroup>
<thead>
<tr>
<th style="text-align: center;"></th>
<th colspan="3" style="text-align: center;"><strong>Error</strong></th>
<th colspan="3" style="text-align: center;"><strong>Acierto</strong></th>
<th colspan="5" style="text-align: center;"><strong>Clasificación por nivel</strong></th>
<th colspan="4" style="text-align: center;"><strong>Vaca delgada</strong></th>
<th style="text-align: center;"><strong>Escala</strong></th>
</tr>
<tr>
<th style="text-align: center;"><strong>Modelo</strong></th>
<th style="text-align: center;"><strong>MAE</strong></th>
<th style="text-align: center;"><strong>RMSE</strong></th>
<th style="text-align: center;"><strong>R²</strong></th>
<th style="text-align: center;"><strong>Exactitud</strong></th>
<th style="text-align: center;"><strong>±0.25</strong></th>
<th style="text-align: center;"><strong>±0.50</strong></th>
<th style="text-align: center;"><strong>Precisión macro</strong></th>
<th style="text-align: center;"><strong>Recall macro</strong></th>
<th style="text-align: center;"><strong>F1 macro</strong></th>
<th style="text-align: center;"><strong>F1 ponderado</strong></th>
<th style="text-align: center;"><strong>QWK</strong></th>
<th style="text-align: center;"><strong>Precisión</strong></th>
<th style="text-align: center;"><strong>Sensibilidad</strong></th>
<th style="text-align: center;"><strong>F1</strong></th>
<th style="text-align: center;"><strong>AUC</strong></th>
<th style="text-align: center;"><strong>Pendiente</strong></th>
</tr>
<tr>
<th style="text-align: left;">Modelo final DINOv2-S + ridge</th>
<th style="text-align: center;">0.199</th>
<th style="text-align: center;">0.251</th>
<th style="text-align: center;"><strong>0.60</strong></th>
<th style="text-align: center;">39%</th>
<th style="text-align: center;"><strong>87%</strong></th>
<th style="text-align: center;"><strong>98%</strong></th>
<th style="text-align: center;">0.41</th>
<th style="text-align: center;">0.30</th>
<th style="text-align: center;">0.30</th>
<th style="text-align: center;">0.38</th>
<th style="text-align: center;"><strong>0.73</strong></th>
<th style="text-align: center;"><strong>0.85</strong></th>
<th style="text-align: center;"><strong>0.75</strong></th>
<th style="text-align: center;"><strong>0.79</strong></th>
<th style="text-align: center;"><strong>0.93</strong></th>
<th style="text-align: center;"><strong>0.59</strong></th>
</tr>
<tr>
<th style="text-align: left;">Modelo final con detector (sistema completo)</th>
<th style="text-align: center;"><strong>0.196</strong></th>
<th style="text-align: center;"><strong>0.250</strong></th>
<th style="text-align: center;"><strong>0.60</strong></th>
<th style="text-align: center;"><strong>41%</strong></th>
<th style="text-align: center;">86%</th>
<th style="text-align: center;"><strong>98%</strong></th>
<th style="text-align: center;"><strong>0.44</strong></th>
<th style="text-align: center;"><strong>0.32</strong></th>
<th style="text-align: center;"><strong>0.33</strong></th>
<th style="text-align: center;"><strong>0.41</strong></th>
<th style="text-align: center;"><strong>0.73</strong></th>
<th style="text-align: center;">0.83</th>
<th style="text-align: center;">0.72</th>
<th style="text-align: center;">0.77</th>
<th style="text-align: center;">0.92</th>
<th style="text-align: center;"><strong>0.59</strong></th>
</tr>
<tr>
<th style="text-align: left;">YOLO + DINOv2, LDL con 2 vistas</th>
<th style="text-align: center;">0.226</th>
<th style="text-align: center;">0.286</th>
<th style="text-align: center;">0.48</th>
<th style="text-align: center;">36%</th>
<th style="text-align: center;">81%</th>
<th style="text-align: center;">97%</th>
<th style="text-align: center;">0.32</th>
<th style="text-align: center;">0.27</th>
<th style="text-align: center;">0.25</th>
<th style="text-align: center;">0.32</th>
<th style="text-align: center;">0.60</th>
<th style="text-align: center;">0.73</th>
<th style="text-align: center;">0.60</th>
<th style="text-align: center;">0.65</th>
<th style="text-align: center;">0.84</th>
<th style="text-align: center;">0.43</th>
</tr>
<tr>
<th style="text-align: left;">YOLO + EfficientNet-B0, regresión</th>
<th style="text-align: center;">0.282</th>
<th style="text-align: center;">0.349</th>
<th style="text-align: center;">0.22</th>
<th style="text-align: center;">28%</th>
<th style="text-align: center;">68%</th>
<th style="text-align: center;">93%</th>
<th style="text-align: center;">0.31</th>
<th style="text-align: center;">0.22</th>
<th style="text-align: center;">0.22</th>
<th style="text-align: center;">0.27</th>
<th style="text-align: center;">0.45</th>
<th style="text-align: center;">0.58</th>
<th style="text-align: center;">0.59</th>
<th style="text-align: center;">0.59</th>
<th style="text-align: center;">0.74</th>
<th style="text-align: center;">0.35</th>
</tr>
<tr>
<th style="text-align: left;">YOLO + EfficientNet-B0, CORAL</th>
<th style="text-align: center;">0.296</th>
<th style="text-align: center;">0.359</th>
<th style="text-align: center;">0.18</th>
<th style="text-align: center;">23%</th>
<th style="text-align: center;">67%</th>
<th style="text-align: center;">92%</th>
<th style="text-align: center;">0.21</th>
<th style="text-align: center;">0.16</th>
<th style="text-align: center;">0.16</th>
<th style="text-align: center;">0.20</th>
<th style="text-align: center;">0.36</th>
<th style="text-align: center;">0.54</th>
<th style="text-align: center;">0.37</th>
<th style="text-align: center;">0.43</th>
<th style="text-align: center;">0.70</th>
<th style="text-align: center;">0.26</th>
</tr>
<tr>
<th style="text-align: left;">YOLO + EfficientNet-B0, clasificación</th>
<th style="text-align: center;">0.328</th>
<th style="text-align: center;">0.406</th>
<th style="text-align: center;">-0.05</th>
<th style="text-align: center;">21%</th>
<th style="text-align: center;">64%</th>
<th style="text-align: center;">88%</th>
<th style="text-align: center;">0.17</th>
<th style="text-align: center;">0.16</th>
<th style="text-align: center;">0.16</th>
<th style="text-align: center;">0.20</th>
<th style="text-align: center;">0.37</th>
<th style="text-align: center;">0.49</th>
<th style="text-align: center;">0.32</th>
<th style="text-align: center;">0.39</th>
<th style="text-align: center;">0.65</th>
<th style="text-align: center;">0.32</th>
</tr>
<tr>
<th style="text-align: left;">ResNet18, foto completa</th>
<th style="text-align: center;">0.354</th>
<th style="text-align: center;">0.454</th>
<th style="text-align: center;">-0.32</th>
<th style="text-align: center;">25%</th>
<th style="text-align: center;">60%</th>
<th style="text-align: center;">82%</th>
<th style="text-align: center;">0.20</th>
<th style="text-align: center;">0.19</th>
<th style="text-align: center;">0.19</th>
<th style="text-align: center;">0.24</th>
<th style="text-align: center;">0.19</th>
<th style="text-align: center;">0.48</th>
<th style="text-align: center;">0.45</th>
<th style="text-align: center;">0.46</th>
<th style="text-align: center;">0.60</th>
<th style="text-align: center;">0.15</th>
</tr>
<tr>
<th style="text-align: left;">Constante 3.00 (línea base)</th>
<th style="text-align: center;">0.318</th>
<th style="text-align: center;">0.396</th>
<th style="text-align: center;">0.00</th>
<th style="text-align: center;">24%</th>
<th style="text-align: center;">59%</th>
<th style="text-align: center;">89%</th>
<th style="text-align: center;">0.03</th>
<th style="text-align: center;">0.14</th>
<th style="text-align: center;">0.06</th>
<th style="text-align: center;">0.09</th>
<th style="text-align: center;">0.00</th>
<th style="text-align: center;">0.00</th>
<th style="text-align: center;">0.00</th>
<th style="text-align: center;">0.00</th>
<th style="text-align: center;">0.50</th>
<th style="text-align: center;">0.00</th>
</tr>
</thead>
<tbody>
</tbody>
</table>

*Tabla 2. Métricas por vaca de cada modelo, promedio de 10 repeticiones de validación cruzada sobre las 66 vacas. MAE y RMSE en puntos de BCS. Acierto en porcentaje de vacas. Vaca delgada es BCS de 2.75 o menos. En negritas el mejor valor de cada columna.*

El modelo final, con cajas anotadas o con el detector, es el mejor en todas las métricas de la tabla. Con cajas anotadas tiene MAE de 0.199 y RMSE de 0.251, explica 60% de la diferencia entre vacas, deja 87% de las vacas dentro de ±0.25 y tiene el mayor acuerdo con el veterinario, con QWK de 0.73. También es el que mejor encuentra a las vacas delgadas, con F1 de 0.79 y AUC de 0.93. El segundo lugar es DINOv2 con LDL, que usa el mismo extractor y queda por debajo en todas las columnas, con MAE de 0.226 y RMSE de 0.286. El sistema completo con el detector da prácticamente lo mismo que el modelo con cajas anotadas, así que el detector no agrega error.

Los modelos con EfficientNet-B0 quedan lejos. Regresión y CORAL superan a la constante en error y en acuerdo, pero su MAE es entre 42% y 49% mayor que el del modelo final y su RMSE de 0.349 y 0.359 está muy por encima de 0.25. Clasificación y ResNet18 con la foto completa tienen más error que la constante en MAE y en RMSE, y su R² es negativo. Sí aprendieron algo de la imagen, porque su QWK es mayor que 0, pero cuando fallan lo hacen por mucho. La constante cumple los dos criterios del MoU aunque no aprendió nada. Por eso el QWK, el F1 y las métricas de vaca delgada, donde la constante vale 0 o casi 0, son las que mejor separan a los modelos que sí aprendieron.

Los valores de F1 macro son bajos en todos los modelos, incluso en el final con 0.30. Esto pasa porque hay pocas vacas en los extremos de la escala: 1 de 2.25, 7 de 3.50 y 6 de 3.75, y en esos niveles el modelo final acierta el nivel exacto en 1 de 14 vacas. Como el promedio macro da el mismo peso a cada nivel, esos niveles bajan el F1 aunque tengan pocas vacas. Además, en una escala ordinal el F1 por nivel cuenta igual un error de 0.25 que uno de 1.00. Por eso lo usamos para comparar modelos entre sí y no como medida de utilidad, que es lo que mide el QWK.

Probamos también variantes del modelo final con el mismo protocolo, y ninguna lo superó. DINOv2-B dio entre 0.225 y 0.256, combinar DINOv2 con EfficientNet dio 0.213 y agregar 3,000 fotos del dataset de Huang empeoró el error con cualquier peso.

La Figura 1 muestra el RMSE de cada modelo y cuánto cambia entre las 10 repeticiones. Solo el modelo final llega a la referencia de 0.25. En promedio queda en 0.250 con el detector y en 0.251 con las cajas anotadas, y según la partición de vacas en pliegues va de 0.23 a 0.27. La mejor repetición de DINOv2 con LDL queda en 0.276 y la de los modelos con EfficientNet-B0 y ResNet18 en 0.32 o más. Los modelos de clasificación y ResNet18 son además los que más cambian de una repetición a otra, así que su resultado depende mucho de qué vacas les tocan.

<img src="media/Evaluate Results/media/image4.png" style="width:6.29921in;height:4.56693in" />

*Figura 1. RMSE por vaca de cada modelo. El punto es el promedio de las 10 repeticiones y la línea va de la repetición con menor RMSE a la de mayor. La línea punteada es la referencia de 0.25.*

### Validez de los resultados

Antes de aprobar revisamos si el error de cada modelo se sostiene en vacas que no se usaron para elegirlo. Con pocas vacas este es el sobreajuste que más engaña: elegir la configuración o la época con las mismas vacas con que después se reporta el error \[4\]. La Figura 2 compara los dos números para cada modelo.

<img src="media/Evaluate Results/media/image6.png" style="width:6.29921in;height:3.14961in" />

*Figura 2. Error con el que se eligió cada modelo contra su error en vacas que no se usaron para elegirlo. En los tres primeros es la prueba de 10 vacas, en la LDL la validación cruzada de 66 vacas y en el modelo final la validación cruzada anidada. La línea punteada es la constante 3.00.*

ResNet18 tuvo 0.150 en validación, el mejor número del proyecto, y 0.450 en prueba, peor que la constante, porque su configuración se ajustó mirando las mismas 10 vacas de validación. YOLO con regresión perdió 0.161 de MAE por vaca entre validación y prueba (su evaluación en Modeling, *asses model*, reporta el error por foto: de 0.235 a 0.553). La Tabla 2 confirma lo mismo con el protocolo común, donde ResNet18 queda en 0.354 y regresión en 0.282, lejos de lo que prometía su validación. El modelo DINOv2 + LDL del equipo eligió su mejor época con las mismas 10 vacas de validación (36 fotos) con que reportó su error, y al medirlo con las 66 vacas su ventaja desapareció. Además, en la validación cruzada alcanzaba su mejor época alrededor de la sexta y cambiaba con la semilla, señales de que la red de 128 neuronas se sobreajustaba con tan pocas vacas. El modelo final solo perdió 0.009. Ridge tiene un único parámetro y no depende de épocas ni de semillas, así que deja poco que ajustar a la medida de las vacas de validación.

### Valor predicho contra valor real

En la Figura 3 cada punto es una vaca, con su BCS veterinario en el eje horizontal y el BCS que predijo el modelo final en el vertical, promediado sobre las 10 repeticiones. Si el modelo fuera perfecto todos los puntos estarían sobre la diagonal. La franja muestra la tolerancia de ±0.25.

<img src="media/Evaluate Results/media/image5.png" style="width:4.70254in;height:4.37822in" />

*Figura 3. BCS predicho contra BCS veterinario del modelo final, una vaca por punto. Los puntos tienen un pequeño desplazamiento horizontal para que no se encimen.*

La mayoría de las vacas queda dentro de la franja. Las que salen forman dos grupos. Cerca de la mitad de las vacas de 2.50 queda arriba de la diagonal, cerca de 2.75, y todas las vacas de 3.50 quedan abajo, entre 2.9 y 3.3. Es el efecto que mide la pendiente de 0.59: el modelo junta sus predicciones hacia el centro de la escala. Las vacas de 3.75 son la excepción, porque el modelo las separa del resto y las predice entre 3.3 y 3.7. La Figura 4 repite la gráfica para todos los modelos, con las mismas vacas y los mismos ejes.

<img src="media/Evaluate Results/media/image3.png" style="width:6.29921in;height:3.14961in" />

*Figura 4. BCS predicho contra BCS veterinario de cada modelo, promedio de las 10 repeticiones.*

La constante es una línea horizontal en 3.00. ResNet18 forma una nube casi plana, con pendiente de 0.15, y predice casi todas las vacas entre 2.6 y 3.3 sin importar su BCS. EfficientNet de clasificación es el más disperso, con vacas de 2.50 que reciben 3.00 o más y vacas de 3.50 que reciben menos de 3.00. Regresión sigue la diagonal en las vacas delgadas, pero baja de más a varias vacas de 3.00 a 3.50. CORAL se aplana arriba de 3.25. DINOv2 con LDL y el modelo final son los que más se acercan a la diagonal en toda la escala, y el final es el que deja menos vacas fuera de la franja.

La Figura 5 muestra la matriz de confusión del modelo final con la predicción redondeada a 0.25.

<img src="media/Evaluate Results/media/image2.png" style="width:4.70254in;height:4.05391in" />

*Figura 5. Matriz de confusión del modelo final. Las filas son el BCS veterinario y las columnas el BCS predicho redondeado, promedio de las 10 repeticiones.*

La diagonal tiene 26 de las 66 vacas. De las 40 vacas restantes, 32 quedan a un nivel de su BCS veterinario y 8 a dos niveles, es decir a 0.50, y ninguna queda más lejos. Los errores van hacia el centro: la mitad de las vacas de 2.75 se predice como 3.00, 6 de las 13 vacas de 2.50 como 2.75 y las 7 vacas de 3.50 como 3.00 o 3.25. Por eso el nivel 3.50 no tiene ningún acierto exacto, aunque 4 de esas vacas quedan dentro de ±0.25.

### Dónde falla el modelo

El error no es parejo en toda la escala. En las vacas de 2.75 a 3.25 el error medio está entre 0.13 y 0.16, pero sube a 0.38 en las vacas de 3.50 y a 0.42 en la única vaca de 2.25. La pendiente es de 0.59 en el modelo final, que ya incluye la calibración lineal, y de 0.15 a 0.43 en los demás modelos. La calibración reduce la tendencia hacia el centro, pero no la elimina.

La causa principal es que hay pocas vacas en los extremos. De las 66 vacas, solo 14 tienen BCS de 2.50 o menos y 13 de 3.50 o más, y ninguna está fuera del rango de 2.25 a 3.75. Esta misma tendencia explica por qué la alerta de vaca delgada usa un umbral de 2.90 sobre la predicción sin redondear, que elegimos en la fase de Modeling. Con ese umbral el modelo final marca 79% de las vacas delgadas, 83% de las vacas marcadas sí están delgadas y el F1 es de 0.81. Con el detector los valores son 77%, 81% y 0.79. Para el negocio esto significa que el modelo es confiable para separar a una vaca delgada de una normal, pero menos preciso para distinguir entre una vaca de 3.50 y una de 3.75, y que no debe usarse en vacas que a simple vista estén fuera de ese rango.

### Respuesta a las preguntas de negocio

De las diez preguntas de negocio, el modelo responde dos de forma directa. La pregunta 7, sobre qué tan cercanas son las predicciones a la evaluación humana, queda respondida: el MAE por vaca es de 0.20 puntos y 86% de las vacas caen a un cuarto de punto o menos del veterinario. La pregunta 10, sobre detectar a tiempo a los animales en condición crítica, queda respondida en parte con la alerta de vaca delgada, que con el sistema completo detecta 77% de las vacas de 2.75 o menos con F1 de 0.79.

Las preguntas 5, 6, 8 y 9 dependen de la aplicación y se resolverán en la fase de despliegue. Tratan sobre la captura en vivo contra la carga de fotos, la integración antes del ordeño, las condiciones de captura que dan resultados confiables y el seguimiento por ID de la vaca. Las preguntas 1 a 4, sobre la relación del BCS con la calidad de la leche, la producción y las ganancias, no se pueden responder con estos datos, porque el proyecto no cuenta con registros de producción por vaca.

### Hallazgos nuevos

El proceso dejó cuatro aprendizajes que no conocíamos al iniciar. El primero es que recortar la grupa importa más que la red que se use. Con la foto completa ningún modelo superó a la constante en vacas que no se usaron para ajustarlo, probablemente porque el fondo del corral distrae al modelo. El segundo es que, con 66 vacas, el ajuste fino de las últimas capas de EfficientNet-B0 no mejoró frente a la extracción de características con la red congelada, y la regresión ridge superó a la red de 128 neuronas del modelo DINOv2 + LDL.

El tercero es que los datasets públicos no se pueden trasladar a nuestro rancho. Sus veterinarios califican en promedio 0.8 puntos más alto y sus cámaras miran desde otros ángulos, así que esos datos enseñan al modelo una escala que no es la del CAETEC. El cuarto es que un buen detector no garantiza un buen BCS. El detector del equipo tenía un mAP alto, pero dejaba sin predicción 12 de 36 fotos de validación, la mayoría por cajas duplicadas. Lo resolvimos eligiendo siempre la caja con mayor confianza.

### Conclusión sobre los objetivos de negocio

El proyecto cumple el objetivo de minería de datos y sus criterios de éxito. El modelo estima el BCS de cada vaca a partir de fotos traseras con un MAE por vaca de 0.20 puntos, supera a la constante con margen y es el único modelo del equipo que llega a la referencia de RMSE de 0.25. El objetivo de negocio se cumple en parte. Falta el prototipo para iOS con la asociación al ID de la vaca, que es el trabajo de la fase de despliegue, y las preguntas sobre producción y ganancias quedan fuera del alcance de este proyecto.

# 4. Modelos aprobados

Aprobamos el modelo final versión 1.0 para el prototipo. Está formado por el detector YOLO26n entrenado por nosotros, el recorte de la grupa con 10% de margen, DINOv2-S congelado \[2\], la regresión ridge con alfa 100 \[3\] y la calibración lineal. Califica a la vaca con el promedio de sus fotos, redondea a pasos de 0.25, entrega un rango de ±0.25 y activa la alerta de vaca delgada cuando el valor calibrado es de 2.90 o menos. El modelo quedó congelado en el repositorio del equipo con su configuración y las huellas SHA-256 de cada archivo, así que cualquier integrante puede reproducir el mismo resultado.

La aprobación tiene condiciones que salen de cómo medimos el error. La aplicación debe pedir varias fotos de la misma vaca, al menos tres, porque el error se midió promediando fotos y una sola foto tiene más ruido. Debe mostrar el rango y no solo el número, porque el MAE por vaca es casi un paso de la escala. Debe rechazar las fotos donde el detector no encuentra la grupa con confianza de al menos 0.25. Por último, debe indicar que el resultado es de apoyo y no un diagnóstico veterinario.

No aprobamos los demás modelos. DINOv2 con LDL es el segundo lugar, pero usa el mismo extractor que el modelo final con una red de 128 neuronas que se equivoca más y es menos estable. Regresión y CORAL con EfficientNet-B0 superan a la constante, pero quedan lejos del modelo final en todas las métricas. Clasificación con EfficientNet-B0 y ResNet18 con la foto completa se equivocan más que la constante. No dejamos un modelo alterno, porque el modelo final corre en CPU y no necesita equipo especial. Si en el despliegue no se pudiera usar DINOv2, el mejor modelo sin DINOv2 en la Tabla 2 es YOLO con EfficientNet-B0 en regresión.

# Referencias

\[1\] Chapman, P., Clinton, J., Kerber, R., Khabaza, T., Reinartz, T., Shearer, C. y Wirth, R. (2000). CRISP-DM 1.0: Step-by-step data mining guide. SPSS Inc.

\[2\] Oquab, M., Darcet, T., Moutakanni, T., et al. (2024). DINOv2: Learning Robust Visual Features without Supervision. Transactions on Machine Learning Research. https://arxiv.org/abs/2304.07193

\[3\] Hoerl, A. E. y Kennard, R. W. (1970). Ridge Regression: Biased Estimation for Nonorthogonal Problems. Technometrics, 12(1), 55-67.

\[4\] Cawley, G. C. y Talbot, N. L. C. (2010). On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation. Journal of Machine Learning Research, 11, 2079-2107.

\[5\] Cohen, J. (1968). Weighted kappa: Nominal scale agreement with provision for scaled disagreement or partial credit. Psychological Bulletin, 70(4), 213-220.

**Documentos del proyecto.** Memorandum of understanding, Business Understanding, los tres reportes de Modeling del modelo final (selección de la técnica, descripción y evaluación), Review Process y Determine Next Steps. En el repositorio Vacones/Modelos_BCS, la carpeta Modelo final DINOv2 ridge BCS tiene el código y los resultados del modelo final, y la carpeta evaluacion/comparacion_validacion_cruzada tiene el código y los resultados agregados de la Tabla 2.
