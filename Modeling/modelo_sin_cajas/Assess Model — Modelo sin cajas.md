<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Assess Model — Modelo sin cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Model Assessment Report</h1>

*Modelo sin cajas*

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
- **[5. Comparación con la referencia](#5-comparación-con-la-referencia)**
- **[6. Interpretación de F1](#6-interpretación-de-f1)**
- **[7. Matriz de confusión y errores](#7-matriz-de-confusión-y-errores)**
- **[8. Generalización y sobreajuste](#8-generalización-y-sobreajuste)**
- **[9. Evaluación del modelo](#9-evaluación-del-modelo)**
- **[10. Parámetros revisados y decisión](#10-parámetros-revisados-y-decisión)**
- **[11. Próximos pasos](#11-próximos-pasos)**

---

# 1. Objetivo

Evaluar el modelo sin cajas a nivel de vaca, compararlo con la constante 3.00 y determinar si su desempeño justifica continuar con esta representación.

# 2. Alcance de la evaluación

El análisis utiliza el mejor checkpoint seleccionado exclusivamente con validación. Validación y prueba contienen diez vacas cada una. La clase BCS 2.25 no aparece en ninguno de estos conjuntos.

Las métricas se calculan después de promediar probabilidades por vaca.

# 3. Resultados de validación

- Acierto exacto: 40 %.

- Dentro de ±0.25: 100 %.

- Dentro de ±0.50: 100 % (se deduce del 100 % dentro de ±0.25; la ejecución no reportó esta métrica).

- MAE: 0.150 BCS.

- Macro-F1 sobre siete clases: 0.310.

- Weighted-F1: 0.367.

El resultado de validación favoreció la época 7. Sin embargo, el tamaño reducido impide interpretar estas cifras como una estimación estable.

# 4. Resultados de prueba

- Acierto exacto: 10 %.

- Dentro de ±0.25: 40 %.

- Dentro de ±0.50: 70 % (calculado a partir de la distribución de errores de la sección 7; la ejecución no reportó esta métrica).

- MAE: 0.450 BCS.

- Macro-F1 sobre siete clases: 0.036.

- Weighted-F1: 0.050.

El modelo acertó exactamente una de las diez vacas de prueba.

# 5. Comparación con la referencia

La constante 3.00 obtuvo en prueba 20 % de acierto exacto, 60 % dentro de ±0.25, 90 % dentro de ±0.50 (calculado a partir de su acierto exacto, su acierto dentro de ±0.25 y su MAE) y MAE de 0.325.

ResNet18 quedó por debajo de esta referencia en las tres métricas principales. Por tanto, la red no aportó una mejora demostrable sobre predecir siempre la categoría central. Con los criterios de éxito del Memorandum of understanding (al menos 75 % dentro de ±0.50 y al menos 50 % dentro de ±0.25), ResNet18 no cumple ninguno (70 % y 40 %) y la constante cumple ambos (90 % y 60 %).

# 6. Interpretación de F1

En prueba, la única clase con F1 distinto de cero fue BCS 3.00, con F1 de 0.25. Las demás clases presentes tuvieron F1 de cero porque no consiguieron verdaderos positivos.

Macro-F1 se calculó sobre las siete clases declaradas con zero_division igual a cero. Esto incluye BCS 2.25, ausente en prueba. Weighted-F1 pondera únicamente mediante el soporte real, pero continúa siendo muy bajo.

F1 complementa MAE y exactitud, pero no representa la distancia ordinal: confundir 3.00 con 3.25 y confundir 3.00 con 3.75 cuentan como errores categóricos. Por eso MAE permanece como métrica principal.

# 7. Matriz de confusión y errores

Las predicciones de prueba se concentraron en BCS 2.75 y 3.00. No se predijeron 2.50, 3.25 ni 3.75 aunque estaban presentes.

Los mayores errores absolutos fueron 0.75 BCS en tres vacas. Otras tres vacas tuvieron error de 0.50. La concentración en valores centrales muestra separación insuficiente entre categorías.

# 8. Generalización y sobreajuste

La pérdida de entrenamiento disminuyó fuertemente, mientras que la diferencia entre validación y prueba fue amplia. Este patrón es compatible con sobreajuste y con una validación pequeña que no representa completamente prueba.

El uso de imágenes completas permite que fondo, posición, corral, iluminación u objetos cercanos influyan en la predicción.

# 9. Evaluación del modelo

El proceso de entrenamiento y evaluación es funcional y reproducible, y sirve como punto de partida técnico. El modelo no ofrece una estimación confiable para vacas nuevas y no debe utilizarse para decisiones clínicas o productivas.

Se conservan best_model.pt y toda la evidencia como resultado oficial del modelo sin cajas. El resultado no se descarta ni se presenta como exitoso.

# 10. Parámetros revisados y decisión

No se modificaron parámetros después de observar prueba y no se realizará un nuevo ajuste con las mismas vacas de prueba. Hacerlo convertiría prueba en una fuente indirecta de entrenamiento.

Las mejoras futuras deberán definirse con entrenamiento y validación: regularización, congelamiento gradual, ponderación por clase, otras arquitecturas o recopilación adicional. Toda nueva comparación deberá declarar que este conjunto de prueba ya fue observado.

# 11. Próximos pasos

- Construir el modelo con bounding boxes utilizando la misma partición por vaca.

- Mantener las mismas métricas y la agregación conjunta por animal.

- Comparar ambos enfoques contra la constante 3.00.

- Ampliar el número de vacas y la cobertura de clases extremas.

- Mantener el dataset chino fuera de la comparación inicial; decidir su uso después de comparar los modelos locales.
