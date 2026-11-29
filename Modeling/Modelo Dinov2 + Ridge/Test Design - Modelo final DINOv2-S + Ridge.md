<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/02. Descripción del modelo final BCS/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Test Design</h1>

*Modelo final DINOv2-S + Ridge*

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

- **[1. Objetivo de la prueba](#1-objetivo-de-la-prueba)**
- **[2. Pregunta experimental](#2-pregunta-experimental)**
- **[3. Unidad de análisis](#3-unidad-de-análisis)**
- **[4. Partición y esquema de validación](#4-partición-y-esquema-de-validación)**
- **[5. Protocolo de entrenamiento y selección](#5-protocolo-de-entrenamiento-y-selección)**
- **[6. Métricas](#6-métricas)**
- **[7. Referencias de comparación](#7-referencias-de-comparación)**
- **[8. Controles contra fuga](#8-controles-contra-fuga)**
- **[9. Reproducibilidad](#9-reproducibilidad)**
- **[10. Limitaciones del diseño](#10-limitaciones-del-diseño)**

---

# 1. Objetivo de la prueba

Definir el procedimiento con el que se probó el modelo final (detector YOLO26n, DINOv2-S congelado y regresión ridge calibrada) en vacas que no participaron en el entrenamiento. La prueba responde tres preguntas: si el modelo reduce el error por vaca frente a una predicción constante, si supera a las alternativas de los modelos anteriores del equipo cuando se miden igual y si el detector automático le resta precisión.

Este diseño cambia la forma de evaluar respecto a los modelos anteriores. El modelo con cajas y el modelo DINOv2 + LDL eligieron su mejor época o configuración con las mismas 10 vacas de validación con las que después reportaron su resultado, por lo que ese resultado es optimista. El modelo sin cajas, la regresión y el modelo ordinal reportaron la prueba de 10 vacas, que ya se había consultado en varias líneas de trabajo. Además, con solo 10 vacas una sola vaca mueve el acierto 10 puntos y una diferencia de error menor a 0.18 no se puede distinguir del azar. Por eso la prueba usa validación cruzada por vaca sobre las 66 vacas.

# 2. Pregunta experimental

¿El modelo final obtiene un MAE por vaca menor que la constante 3.00, con un intervalo de 95 % que no incluya el cero?

*Preguntas secundarias:*

- ¿Supera a los modelos anteriores del equipo medidos con los mismos pliegues, en especial al modelo de clasificación ordinal, que fue el primero en superar a la constante en su propia evaluación (*03. Evaluación del modelo ordinal y revisión de parámetros*: MAE por vaca de 0.250 contra 0.317), y al modelo DINOv2 + LDL?

- ¿Cuánto error agrega el detector frente a las cajas anotadas, incluidas las vacas con las que el detector no entrenó?

- ¿Cómo se reparte el error entre los niveles de BCS y cuánto acerca el modelo los extremos al centro?

- ¿Qué tan bien detecta la alerta a las vacas con BCS de 2.75 o menos?

No se plantea una conclusión clínica ni productiva.

# 3. Unidad de análisis

La unidad principal es la vaca, porque el negocio califica vacas y no fotos. El modelo predice un BCS continuo por fotografía; la predicción de la vaca es el promedio de sus fotografías, al que se aplica la calibración lineal y después el redondeo a pasos de 0.25. Cada vaca pesa lo mismo en las métricas, sin importar cuántas fotos tenga.

En el sistema completo, el detector toma la vaca de mayor confianza y, dentro de ella, la grupa de mayor confianza; si no encuentra vaca, usa la grupa de mayor confianza. Una fotografía solo se rechaza si no hay ninguna grupa con confianza de 0.25 o más. Una vaca sin fotografías útiles contaría como abstención.

# 4. Partición y esquema de validación

Se usan las 331 fotografías de 66 vacas. Son las 335 del dataset aprobado menos IMG_0633 a IMG_0636, que se excluyen del BCS: *Select Data* las había dejado en la vaca 1548 (BCS 2.75), pero en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75). El detector sí las usa, porque sus cajas no dependen del BCS.

| **BCS** | 2.25 | 2.50 | 2.75 | 3.00 | 3.25 | 3.50 | 3.75 | **Total** |
|----|----|----|----|----|----|----|----|----|
| Vacas | 1 | 13 | 12 | 16 | 11 | 7 | 6 | 66 |

Se usa validación cruzada agrupada por vaca, de 5 pliegues, con todas las fotografías de una vaca en el mismo pliegue. En cada pliegue se entrena con los otros cuatro y se evalúa en él, de modo que cada vaca se predice con un modelo que no se entrenó con ella. La validación cruzada se repite 10 veces (repeticiones), cada una con una asignación distinta de vacas a pliegues. Todos los modelos comparados usan las mismas particiones, así que las diferencias entre modelos son pareadas.

El detector se entrena aparte, con las fotografías de entrenamiento originales (243 fotografías de 46 vacas). Las 20 vacas de validación y prueba quedan fuera de su entrenamiento; las de validación solo se usan para la parada temprana. Así se puede reportar el sistema completo en vacas con las que el detector no entrenó.

El modelo final que se entrega se entrena con las 66 vacas, porque las de validación y prueba ya no daban una evaluación independiente. Su desempeño es el de la validación cruzada.

# 5. Protocolo de entrenamiento y selección

**Detector**

1.  YOLO26n con pesos iniciales yolo26n.pt, imágenes de 640 píxeles, entrenado con las 243 fotografías de entrenamiento y parada temprana con las de validación.

**Extractor y salida**

1.  Recortar la grupa con 10 % de margen por lado, llevarla a 224 × 224 y normalizarla como espera DINOv2.

2.  Extraer con DINOv2-S congelado el token CLS y el promedio de los parches (768 valores) de la fotografía y de su reflejo horizontal, y promediarlos.

3.  En cada pliegue, estandarizar con la media y la desviación del entrenamiento y ajustar la salida. Los hiperparámetros, como el alfa de ridge, se eligen con una validación cruzada interna de tres pliegues sobre las vacas de entrenamiento, nunca con las vacas evaluadas. Para el modelo final, el alfa se fijó en 100, el valor que esa validación interna eligió con más frecuencia. Como se fijó después de ver la validación cruzada, el resultado final puede ser un poco optimista (sección 10).

4.  Calibración lineal sobre el promedio de cada vaca, ajustada con las predicciones fuera de pliegue (de vacas con las que el modelo no se entrenó).

5.  Umbral de la alerta: entre los umbrales que detectan al menos el 80 % de las vacas con BCS de 2.75 o menos, el que tiene mejor especificidad.

**Rondas de experimentos**

Los experimentos se hicieron en cuatro rondas, cada una con una regla de decisión fijada antes de correrla:

1.  Comparar extractores congelados (DINOv2-S, DINOv2-B y EfficientNet-B0 a 224 y 320 píxeles) con cinco salidas cada uno (modelos que se entrenan sobre las características: ridge, ridge con reducción de dimensión, regresión multinomial, multinomial con etiquetas suaves y ordinal tipo CORAL).

2.  Decidir entre DINOv2 y EfficientNet: cambiar solo si la mejora es de al menos 0.03 con un intervalo que excluya el cero.

3.  Probar datos externos (Huang et al.) agregados al entrenamiento de cada pliegue, evaluando solo en vacas del CAETEC.

4.  Comparar el modelo final con el modelo DINOv2 + LDL del equipo y medir el sistema completo con el detector. En esta ronda, ridge se entrena con las cajas anotadas de las vacas de entrenamiento y las vacas evaluadas se predicen con las cajas del detector.

# 6. Métricas

| **Nivel** | **Métrica** | **Definición** | **Rol** |
|----|----|----|----|
| BCS por vaca | MAE | Diferencia absoluta promedio entre el BCS predicho y el veterinario; cada vaca pesa lo mismo | Principal |
| BCS por vaca | Dentro de ±0.25 y ±0.50 | Porcentaje de vacas a esa distancia o menos; son los criterios de éxito del Memorandum of understanding | Principal |
| BCS por vaca | Mejora frente a la constante | MAE de la constante menos MAE del modelo, con intervalo de 95 % | Principal |
| BCS por vaca | Error por nivel de BCS | MAE en cada valor real de BCS | Diagnóstico |
| BCS por vaca | Pendiente | Pendiente de la recta entre el BCS predicho y el real; 1 indica que el modelo no comprime sus predicciones hacia el centro | Diagnóstico |
| Alerta | Sensibilidad, especificidad y AUC (área bajo la curva ROC) | Detección de las vacas con BCS de 2.75 o menos | Secundaria |
| Detector | Cobertura e IoU | Fotografías en que se encontró la grupa, e IoU (intersección sobre unión) entre la caja predicha y la anotada | Diagnóstico |
| Detector | mAP50 y mAP50–95 | Calidad de las cajas en validación y prueba | Diagnóstico |

Las métricas se calculan en cada repetición y se reporta su promedio. El MAE por vaca decide qué modelo es mejor; el acierto dentro de ±0.25 y ±0.50 responde a los criterios de éxito del Memorandum of understanding, y las métricas de diagnóstico explican dónde falla el modelo (por nivel de BCS, compresión hacia el centro, alerta y detector).

# 7. Referencias de comparación

| **Referencia** | **Qué predice** | **Qué responde** |
|----|----|----|
| Constante 3.00 | La mediana del entrenamiento de cada pliegue, que salió 3.00 en todos | Si el modelo aporta valor frente a no usar la imagen |
| Modelo DINOv2 + LDL del equipo | Su red de 128 neuronas con pérdida LDL sobre las características de dos vistas (y de una), reimplementada desde el repositorio | Si la regresión ridge supera a la red de 128 neuronas |
| Ridge sobre las dos vistas del equipo | Ridge con las 1536 características del modelo DINOv2 + LDL | Si la mejora viene de la regresión ridge o de las características de DINOv2-S |
| EfficientNet-B0 congelado con cinco salidas | El extractor de los modelos anteriores con las mismas salidas | Si DINOv2-S es mejor extractor |
| Modelo de clasificación ordinal | EfficientNet-B0 + CORAL en las mismas 56 vacas y pliegues | Si el modelo final supera al mejor modelo anterior |
| Cajas anotadas contra detector | El mismo modelo con las cajas de Roboflow y con las del detector | Cuánto error agrega el detector |

Los intervalos de 95 % se calculan por bootstrap sobre vacas. Si el intervalo de una diferencia no incluye el cero, se considera sostenida por los datos; si lo incluye, se reporta como empate.

# 8. Controles contra fuga

- Todas las fotografías de una vaca quedan en el mismo pliegue; si dos identificadores corresponden al mismo animal, se unifican antes de asignar las vacas a los pliegues.

- Los hiperparámetros se eligen con una validación cruzada interna sobre las vacas de entrenamiento de cada pliegue.

- La estandarización usa solo el entrenamiento del pliegue.

- La calibración se ajusta con predicciones fuera de pliegue.

- El detector se entrena solo con las fotografías de entrenamiento.

- El identificador de la vaca no es una característica del modelo.

# 9. Reproducibilidad

Las corridas se hicieron el 12 de noviembre de 2026 en una laptop con RTX 4060 (el detector en GPU y el resto en CPU), con PyTorch 2.15, timm 1.0.31, scikit-learn 1.9.1 y Ultralytics 8.4.211.

El código está en Vacones/Modelos_BCS, carpeta modelos/Modelo final DINOv2 ridge BCS: extraer_features.py y evaluar_cabezas.py (extractores y salidas), evaluar_externos.py (datos externos), comparar_ldl.py y comparar_b0.py (comparación con los modelos del equipo), evaluar_sistema.py (sistema completo), entrenar_final.py (modelo final, calibración y umbral) y entrenar_detector.py. La configuración final está en modelo/config.json y cada archivo de pesos tiene su huella SHA-256 en modelo/HUELLAS.txt.

Los resultados de cada ronda se guardan en resultados.json, oof_metricas.json, sistema_metricas.json, resultados_cierre.json y resultados_externos.json, sin identificadores de vacas ni nombres de fotos.

# 10. Limitaciones del diseño

Varias decisiones, como fijar el alfa en 100, se tomaron con las mismas 66 vacas con las que se mide el modelo. Aunque las reglas se fijaron antes de cada ronda, el resultado final puede ser un poco optimista; la estimación prudente es un MAE por vaca cercano a 0.21. No hay una prueba independiente con vacas nuevas.

Todos los datos vienen de un solo hato, una sola visita y el mismo equipo veterinario. Hay pocas vacas en los extremos (una de 2.25 y 13 de 3.50 o más), así que el error por nivel en los extremos es poco estable. Las vacas de validación se usaron para la parada temprana del detector, por lo que el resultado en las 20 vacas sin entrenamiento del detector es casi, pero no del todo, independiente para el detector.
