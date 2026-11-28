<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/asses model/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Model Assessment Report</h1>

*Modelo con cajas de regresión*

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
- **[2. Alcance de la evaluación](#2-alcance-de-la-evaluación)**
- **[3. Resultados de validación](#3-resultados-de-validación)**
- **[4. Resultados de prueba](#4-resultados-de-prueba)**
  - [4.1 Detector](#41-detector)
  - [4.2 Estimación del BCS](#42-estimación-del-bcs)
  - [4.3 ¿Cumple los criterios de éxito?](#43-cumple-los-criterios-de-éxito)
- **[5. Comparación con la referencia](#5-comparación-con-la-referencia)**
- **[6. Interpretación de las métricas](#6-interpretación-de-las-métricas)**
- **[7. Asociación, recortes y errores](#7-asociación-recortes-y-errores)**
- **[8. Generalización y sobreajuste](#8-generalización-y-sobreajuste)**
- **[9. Evaluación del modelo](#9-evaluación-del-modelo)**
- **[10. Parámetros revisados y decisión](#10-parámetros-revisados-y-decisión)**
- **[11. Próximos pasos](#11-próximos-pasos)**
- **[12. Anexo: todas las observaciones de prueba](#12-anexo-todas-las-observaciones-de-prueba)**

---

# 1. Objetivo

> Evaluar la capacidad del modelo YOLO26n + EfficientNet-B0 para estimar BCS en test, compararla con una referencia constante y separar fallos de detección, asociación y regresión. La evaluación describe el resultado obtenido, sin presentar una canalización técnicamente funcional como un modelo predictivo suficiente.

# 2. Alcance de la evaluación

> Test contiene 56 fotos de diez animales no compartidos con entrenamiento ni validación. Se utiliza el detector v2 y la cabeza de regresión elegida por menor MAE de validación. Los umbrales permanecen fijos. Las métricas son por foto; no se promedian predicciones por vaca.
>
> El BCS real en test va de 2.50 a 3.75. El regresor con caja anotada evalúa las 56 fotos; el pipeline solo produce BCS en 46. Las otras diez son abstenciones que permanecen en los reportes.

# 3. Resultados de validación

> Antes de evaluar en la prueba se compararon dos versiones del modelo en las 36 fotos de validación. Se eligió V2 por su mayor cobertura, aunque su error fue casi igual.

| **Indicador (validación, 36 fotos)** | **V1** | **V2 (elegida)** | **Qué significa** |
|----|----|----|----|
| MAE del regresor con caja anotada | 0.2273 | 0.2346 | Error medio si la grupa está bien recortada |
| Fase seleccionada del regresor | Ajuste fino | Cabeza | La fase con menor error en validación |
| MAE del sistema completo, en las fotos con predicción | 0.2926 | 0.2935 | Error medio usando el detector |
| Fotos con predicción | 26 de 36 (72.22 %) | 29 de 36 (80.56 %) | Cobertura del sistema |
| mAP50–95 del detector | 0.8203 | 0.8245 | Calidad de las cajas del detector |

> V2 no mejoró el MAE del regresor, aunque aumentó cobertura. Los MAE del pipeline corresponden a subconjuntos diferentes y también se reentrenó YOLO; no son una comparación aislada del efecto de la regresión.

# 4. Resultados de prueba

### 4.1 Detector

| **Métrica del detector (prueba)** | **Valor** | **Qué significa** |
|----|----|----|
| Precisión | 0.9733 | De las cajas que encontró, 97 % eran correctas |
| Recall | 0.9464 | Encontró 95 % de las cajas que había |
| mAP50 | 0.9908 | Calidad de las cajas con un traslape mínimo de 50 % |
| mAP50–95 | 0.8049 | Calidad de las cajas con traslapes más exigentes |

> El detector localiza bien la vaca y la grupa; estas métricas no miden el BCS.

### 4.2 Estimación del BCS

| **Método** | **Fotos evaluadas** | **MAE** | **RMSE** | **Sesgo** | **R²** | **Error ≤ 0.25** | **Error ≤ 0.50** |
|----|----|----|----|----|----|----|----|
| Constante 3.00 (referencia) | 56 | 0.2723 | 0.3520 | −0.0223 | −0.0040 | 66.07 % | 94.64 % |
| Regresor con caja anotada | 56 | 0.5533 | 0.6657 | 0.0103 | −2.5920 | 30.36 % | 50.00 % |
| Sistema completo (detector + regresor) | 46 con predicción | 0.5822 | 0.6752 | 0.0031 | −2.7758 | 19.57 % | 43.48 % |

> **Cómo leer la tabla:**
>
> - **MAE:** error medio en puntos de BCS; cuanto menor, mejor.
>
> - **RMSE:** como el MAE, pero castiga más los errores grandes.
>
> - **Sesgo:** si es positivo, el modelo sobreestima en promedio; si es negativo, subestima. Un sesgo cercano a cero no significa que acierte, porque los errores hacia arriba y hacia abajo se cancelan.
>
> - **R²:** 0 equivale a la constante; un valor negativo significa más error que predecir siempre la media.
>
> - **Error ≤ 0.25 y ≤ 0.50:** porcentaje de fotos que quedan a esa distancia del BCS real o menos. En el sistema completo se calcula sobre las 46 fotos con predicción. Las 10 fotos sin predicción (abstenciones, 17.86 % de las 56) no cuentan aquí; se cuentan en la sección 4.3.

### 4.3 ¿Cumple los criterios de éxito?

> Los criterios de éxito del Memorandum of understanding piden al menos 50 % de las estimaciones dentro de ±0.25 y al menos 75 % dentro de ±0.50. Aquí se miden sobre las 56 fotos de prueba, y una foto sin predicción cuenta como no acierto.

| **Método** | **Dentro de ±0.25 (meta: ≥ 50 %)** | **Dentro de ±0.50 (meta: ≥ 75 %)** | **¿Cumple?** |
|----|----|----|----|
| Constante 3.00 | 66.07 % (37 de 56) | 94.64 % (53 de 56) | ✅ Sí, los dos |
| Regresor con caja anotada | 30.36 % (17 de 56) | 50.00 % (28 de 56) | ❌ No |
| Sistema completo | 16.07 % (9 de 56) | 35.71 % (20 de 56) | ❌ No |

> **Conclusión:** el modelo no cumple ninguno de los dos criterios. Ni siquiera con la grupa bien recortada a mano llega a la meta: queda en 50 % dentro de ±0.50, frente al 75 % que pide el criterio, y la constante 3.00 los cumple los dos sin mirar la foto. Los criterios de minería de datos de *Business Understanding* se definen por vaca; aquí se aplican por foto porque el anexo no identifica a las vacas, así que la comparación es aproximada. Los porcentajes de la constante y los de las 56 fotos se calcularon a partir del anexo.

# 5. Comparación con la referencia

| **Método (46 fotos con predicción)** | **MAE** | **Diferencia con la constante** | **RMSE** | **Sesgo** | **R²** |
|----|----|----|----|----|----|
| Constante 3.00 | 0.2717 | — | 0.3536 | −0.0652 | −0.0352 |
| Regresor con caja anotada | 0.5435 | +0.2718 (el doble de error) | 0.6665 | −0.0397 | −2.6792 |
| Sistema completo | 0.5822 | +0.3105 (114 % más error) | 0.6752 | 0.0031 | −2.7758 |

> La referencia usa BCS 3.00, mediana de entrenamiento. En las mismas 46 fotos, el MAE del pipeline (0.582217) supera al de la referencia (0.271739) en 0.310477 BCS, aproximadamente 114.3% más error. El regresor con caja anotada también tiene más error que la referencia en las 56 fotos: 0.553334 frente a 0.272321. No se demuestra una ventaja predictiva sobre la referencia constante.

# 6. Interpretación de las métricas

> La precisión y mAP altas del detector indican buena localización global; no son exactitud de BCS. El sesgo del pipeline (0.003102) es cercano a cero, pero su MAE es 0.582217: errores grandes positivos y negativos se cancelan en el promedio firmado.
>
> R² negativo en regresión y pipeline indica que el error cuadrático supera al de predecir la media del BCS real del subconjunto evaluado. Esta referencia matemática de R² es distinta de la mediana de entrenamiento usada como baseline del experimento.
>
> F1 multiclase y matriz de confusión de categorías BCS no corresponden directamente a una salida continua. No se redondearon resultados para producir métricas categóricas favorables. Las matrices de confusión de YOLO describen cow/ass, no categorías de condición corporal.

# 7. Asociación, recortes y errores

| **Estado de la foto (56 de prueba)** | **Fotos** |
|----|----|
| Con predicción | 46 |
| Asociación ambigua: varios pares vaca–grupa válidos | 6 |
| Sin par: no se detectó la grupa | 3 |
| Sin par: no se detectó la vaca | 1 |

> El diagnóstico confirma que en los seis casos ambiguos hay múltiples cajas de al menos una clase: un caso con una vaca y dos grupas, tres con dos vacas y una grupa, y dos con dos vacas y dos grupas. Como las anotaciones aprobadas esperan una vaca y una grupa por foto, esto es compatible con detecciones adicionales; confirmar si son duplicados o falsos positivos requiere revisión visual. No se forzó la selección del mayor score.
>
> En las mismas 46 fotos, cambiar de caja anotada a predicha eleva el MAE de 0.543547 a 0.582217, una diferencia de 0.038670. La localización añade error, pero el fallo principal persiste incluso con la caja correcta. Corregir solo la asociación no resuelve la mala generalización del regresor.
>
> Los mayores errores absolutos fueron 1.297248 BCS con caja anotada y 1.276521 en el pipeline. El caso 31 presenta BCS real 3.50 y predicción del pipeline 2.2235; el caso 55, 3.50 y 2.2741. La tabla del anexo conserva todos los casos sin seleccionar únicamente ejemplos favorables.

# 8. Generalización y sobreajuste

> El MAE con caja anotada pasa de 0.234605 en validación a 0.553334 en test: aumenta aproximadamente 2.36 veces. El MAE del pipeline pasa de 0.293458 a 0.582217, sobre grupos cubiertos diferentes. La detección mantiene mAP50 alto, pero no evita esta degradación de BCS.
>
> El patrón es compatible con sobreajuste, una validación pequeña poco representativa o diferencias de pose, iluminación y animales. Los resultados no permiten identificar una causa única. No hay evidencia suficiente para afirmar que el early stopping haya sido el problema: eliminarlo y entrenar más no mejoró la validación.

# 9. Evaluación del modelo

> **Conclusión:** la canalización es funcional y permite localizar regiones y producir BCS con trazabilidad, pero el modelo v2 no generaliza satisfactoriamente en esta prueba y no supera la referencia constante. Debe conservarse como resultado experimental, no como herramienta confiable para decisiones clínicas o productivas.
>
> No se declara superioridad frente al modelo sin cajas: sus documentos usan evaluación por vaca y agregación de probabilidades, mientras esta rama evalúa por foto y puede abstenerse. Una comparación justa requiere igual unidad, selección, partición y tratamiento de cobertura. Tampoco se comparó en esta fase con el clasificador con cajas; la comparación de todos los modelos con un mismo protocolo está en *Evaluate Results*.

# 10. Parámetros revisados y decisión

> Los modelos, fase cabeza, confianza 0.25 y contención 0.80 se fijaron antes de test y no se modificaron en la evaluación reportada. Se conserva este resultado aunque sea desfavorable. No se cambia a v1 basándose en test ni se presentan resultados futuros como parte de esta ejecución.
>
> Test ya fue observado. Cualquier experimento posterior debe declarar este antecedente y reservar evidencia independiente para una nueva evaluación final. Los números por foto no tienen intervalos por animal ni pruebas de significación.

# 11. Próximos pasos

- Revisar consistencia de etiquetas y dominio visual usando entrenamiento y validación, sin ajustar con el conjunto de prueba.

- Ampliar animales y cobertura de BCS; estudiar evaluación y muestreo por animal para reducir el peso desigual de sus fotos.

- Probar una modificación por experimento y conservar una referencia constante.

- Estudiar pérdidas alternativas o clasificación ordinal; ninguna mejora está demostrada todavía.

- Inspeccionar cajas adicionales y probar reglas de asociación en validación, comparando error y cobertura a la vez.

- Para comparar con el modelo sin cajas, definir una agregación por vaca y un protocolo común antes de una nueva evaluación.

> **Evidencia de esta documentación.** Configuración, selección, métricas, diagnóstico y tabla CSV incluidos en *bcs_secuencial_v2_regresion_test_resultados.zip*; salidas de los notebooks entrenados v1, v2 y v2-test. Evaluación registrada el 2 de noviembre de 2026 a las 16:57 UTC. Los valores se redondean solo para presentación. No se ejecutaron nuevos entrenamientos ni se cambiaron decisiones a partir de test.

# 12. Anexo: todas las observaciones de prueba

> Los números de foto siguen el CSV exportado. No se incluyen nombres de imagen ni identificadores de animal. «Predicción con caja anotada» usa la caja anotada en Roboflow; «Predicción del sistema» usa el detector. El error del sistema es predicho − real; «—» significa que el sistema no dio predicción (abstención), no un error de cero. La tabla conserva las 56 fotos; el CSV original contiene la precisión completa y también los errores con caja anotada.

| **Foto** | **BCS real** | **Predicción con caja anotada** | **Predicción del sistema** | **Error del sistema (predicho − real)** | **Error absoluto** | **Estado** |
|----|----|----|----|----|----|----|
| 1 | 3.75 | 2.8338 | 2.9012 | -0.8488 | 0.8488 | Con predicción |
| 2 | 3.00 | 2.6430 | 2.6090 | -0.3910 | 0.3910 | Con predicción |
| 3 | 3.50 | 2.6647 | 2.6694 | -0.8306 | 0.8306 | Con predicción |
| 4 | 3.00 | 3.1276 | 3.1604 | +0.1604 | 0.1604 | Con predicción |
| 5 | 3.00 | 2.2326 | — | — | — | Sin par |
| 6 | 3.25 | 2.8830 | 4.0359 | +0.7859 | 0.7859 | Con predicción |
| 7 | 3.50 | 2.8347 | 2.7875 | -0.7125 | 0.7125 | Con predicción |
| 8 | 3.25 | 3.7402 | 3.9300 | +0.6800 | 0.6800 | Con predicción |
| 9 | 3.00 | 2.3724 | 2.6696 | -0.3304 | 0.3304 | Con predicción |
| 10 | 2.75 | 3.9728 | 3.7091 | +0.9591 | 0.9591 | Con predicción |
| 11 | 2.75 | 3.7309 | 3.4275 | +0.6775 | 0.6775 | Con predicción |
| 12 | 3.75 | 3.2160 | 3.0627 | -0.6873 | 0.6873 | Con predicción |
| 13 | 3.25 | 3.0014 | 2.9377 | -0.3123 | 0.3123 | Con predicción |
| 14 | 3.50 | 2.4185 | 2.2804 | -1.2196 | 1.2196 | Con predicción |
| 15 | 3.00 | 2.2188 | — | — | — | Sin par |
| 16 | 3.25 | 2.6339 | 2.8331 | -0.4169 | 0.4169 | Con predicción |
| 17 | 3.50 | 3.1742 | 3.2762 | -0.2238 | 0.2238 | Con predicción |
| 18 | 2.75 | 3.2043 | 3.0765 | +0.3265 | 0.3265 | Con predicción |
| 19 | 3.00 | 3.0157 | 3.0747 | +0.0747 | 0.0747 | Con predicción |
| 20 | 2.75 | 3.0589 | 2.4253 | -0.3247 | 0.3247 | Con predicción |
| 21 | 2.50 | 3.4102 | 3.4784 | +0.9784 | 0.9784 | Con predicción |
| 22 | 3.00 | 2.8376 | 2.7109 | -0.2891 | 0.2891 | Con predicción |
| 23 | 2.50 | 3.7552 | 3.3584 | +0.8584 | 0.8584 | Con predicción |
| 24 | 2.50 | 2.7452 | 3.4149 | +0.9149 | 0.9149 | Con predicción |
| 25 | 3.00 | 3.4533 | 3.5740 | +0.5740 | 0.5740 | Con predicción |
| 26 | 2.50 | 3.2059 | — | — | — | Asociación ambigua |
| 27 | 2.75 | 3.5100 | 3.1521 | +0.4021 | 0.4021 | Con predicción |
| 28 | 2.75 | 2.7359 | 2.7006 | -0.0494 | 0.0494 | Con predicción |
| 29 | 2.75 | 2.8040 | 2.6811 | -0.0689 | 0.0689 | Con predicción |
| 30 | 2.50 | 3.5785 | 3.4757 | +0.9757 | 0.9757 | Con predicción |
| 31 | 3.50 | 2.2028 | 2.2235 | -1.2765 | 1.2765 | Con predicción |
| 32 | 3.25 | 3.0422 | 2.6852 | -0.5648 | 0.5648 | Con predicción |
| 33 | 3.25 | 2.8757 | 3.1070 | -0.1430 | 0.1430 | Con predicción |
| 34 | 2.50 | 3.3926 | — | — | — | Asociación ambigua |
| 35 | 3.25 | 3.6008 | — | — | — | Asociación ambigua |
| 36 | 3.00 | 2.9791 | 3.0521 | +0.0521 | 0.0521 | Con predicción |
| 37 | 3.00 | 3.4965 | 3.9951 | +0.9951 | 0.9951 | Con predicción |
| 38 | 2.50 | 3.0898 | — | — | — | Asociación ambigua |
| 39 | 3.25 | 2.4863 | 2.3890 | -0.8610 | 0.8610 | Con predicción |
| 40 | 2.50 | 3.4288 | — | — | — | Asociación ambigua |
| 41 | 3.00 | 3.0562 | 3.4918 | +0.4918 | 0.4918 | Con predicción |
| 42 | 3.00 | 3.7243 | — | — | — | Sin par |
| 43 | 3.75 | 2.9279 | 2.7776 | -0.9724 | 0.9724 | Con predicción |
| 44 | 3.50 | 2.8290 | 2.9027 | -0.5973 | 0.5973 | Con predicción |
| 45 | 3.00 | 2.0346 | 2.3064 | -0.6936 | 0.6936 | Con predicción |
| 46 | 2.75 | 2.6596 | — | — | — | Asociación ambigua |
| 47 | 3.00 | 3.0431 | 3.2941 | +0.2941 | 0.2941 | Con predicción |
| 48 | 3.00 | 2.9348 | 2.7517 | -0.2483 | 0.2483 | Con predicción |
| 49 | 3.00 | 3.4788 | 3.2780 | +0.2780 | 0.2780 | Con predicción |
| 50 | 3.00 | 2.7955 | 2.9687 | -0.0313 | 0.0313 | Con predicción |
| 51 | 3.25 | 4.3465 | 4.0440 | +0.7940 | 0.7940 | Con predicción |
| 52 | 2.50 | 3.4137 | 3.4107 | +0.9107 | 0.9107 | Con predicción |
| 53 | 3.25 | 3.0977 | — | — | — | Sin par |
| 54 | 2.75 | 2.5841 | 3.4527 | +0.7027 | 0.7027 | Con predicción |
| 55 | 3.50 | 2.3954 | 2.2741 | -1.2259 | 1.2259 | Con predicción |
| 56 | 2.75 | 2.8981 | 3.3260 | +0.5760 | 0.5760 | Con predicción |
