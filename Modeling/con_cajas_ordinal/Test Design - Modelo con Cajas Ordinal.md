<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Test Design - Modelo con Cajas Ordinal/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Test Design</h1>

*Modelo ordinal EfficientNet-B0 + CORAL*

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
- **[4. Partición fija](#4-partición-fija)**
- **[5. Protocolo de entrenamiento y selección](#5-protocolo-de-entrenamiento-y-selección)**
- **[6. Métricas](#6-métricas)**
- **[7. Referencias de comparación](#7-referencias-de-comparación)**
- **[8. Controles contra fuga](#8-controles-contra-fuga)**
- **[9. Reproducibilidad](#9-reproducibilidad)**
- **[10. Limitaciones del diseño](#10-limitaciones-del-diseño)**

---

# 1. Objetivo de la prueba

Definir un procedimiento reproducible para determinar si el modelo ordinal estima el BCS de vacas no observadas durante el entrenamiento mejor que una referencia constante. El sistema evaluado es: localización de las cajas cow y ass, asociación de la grupa con su vaca, recorte de la grupa, EfficientNet-B0 con salida CORAL y agregación de probabilidades por vaca.

La prueba usa las cajas de Roboflow, que dan una localización ideal, y se ejecutó una vez sobre las 10 vacas de prueba.

La evaluación se diseña antes de interpretar la prueba. Toda selección (entrada, salida, tasa de aprendizaje, épocas) se hace con validación cruzada por vaca. El conjunto de prueba no participa en ninguna decisión y sus resultados no se usan para modificar el modelo.

# 2. Pregunta experimental

¿El modelo con recorte de la grupa, EfficientNet-B0 y salida CORAL, con agregación de probabilidades por vaca, reduce el MAE por vaca frente a la referencia constante BCS 3.00 en vacas con las que no se entrenó?

**Preguntas secundarias:**

- ¿El recorte de la grupa supera a la imagen completa con la misma red y la misma salida?

- ¿CORAL mejora a las salidas softmax, CORN y regresión sobre la misma base?

La comparación evalúa capacidad predictiva y magnitud del error. No se plantea una conclusión clínica ni productiva.

# 3. Unidad de análisis

La unidad principal es la vaca. Cada fotografía aceptada y su reflejo horizontal producen cinco probabilidades P_k, una por umbral CORAL. Las P_k de todas las fotografías de una vaca y de sus reflejos horizontales se promedian y después se decodifican:

$`BCS = 2.50 + 0.25 \cdot \#\{ k:P_{k} > 0.5\}`$

$`Valor\ continuo = 2.50 + 0.25\sum_{k=0}^{4}P_{k}\ \ \ \ P(BCS \leq 2.75) = 1 - P_{1}`$

En la aplicación, con cajas de YOLO26, una fotografía se rechaza (abstención) si no hay caja ass con confianza ≥ 0.50, si su centro no cae dentro de la caja cow de mayor confianza o si el recorte es inválido. Una vaca con todas sus fotografías rechazadas recibe la predicción de respaldo BCS 3.00 y se cuenta en todas las métricas, para no inflar el desempeño eliminando casos difíciles. Con cajas de Roboflow las 331 fotografías tienen un par válido, así que no hay abstenciones.

**Niveles secundarios de diagnóstico, que no sustituyen la evaluación por vaca:**

- **Por fotografía:** BCS predicho antes de agregar, para comparar con candidatos que se miden por foto (por ejemplo DINOv2 + LDL).

- **Por nivel de BCS:** MAE en cada nivel y en los extremos.

# 4. Partición fija

Se usa la misma partición por vaca del equipo, para comparar con los demás candidatos sobre los mismos animales. Entrenamiento y validación se juntan en una validación cruzada (VC) de 5 pliegues sobre 56 vacas, estratificada por BCS, con todas las fotografías de una vaca en el mismo pliegue.

| **Conjunto** | **Vacas** | **Imágenes** | **Uso** |
|----|----|----|----|
| Entrenamiento | 46 | 239 | Validación cruzada (selección) y modelo final |
| Validación | 10 | 36 | Validación cruzada (selección) y modelo final |
| Prueba | 10 | 56 | Una sola evaluación, con cajas de Roboflow |
| Total | 66 | 331 |  |

Dentro de cada pliegue, 20 % de las vacas de entrenamiento forman una validación interna para la parada temprana; nunca se usan las vacas del pliegue evaluado. El modelo final se reentrena con las 56 vacas de desarrollo. Ningún animal aparece en más de un conjunto ni tiene dos BCS distintos; el código lo verifica antes de entrenar.

Las imágenes IMG_0633 a IMG_0636, todas de entrenamiento, se excluyen. *Select Data* las había dejado en la vaca 1548 (BCS 2.75), pero en la hoja de calificaciones están registradas para dos vacas con BCS distinto: 2107 (3.00) y 1548 (2.75). Por eso quedan 239 imágenes de entrenamiento con BCS; YOLO26 sí las usa, porque sus cajas no dependen del BCS.

Seis de las 66 vacas (2076, 2101, 2115, 2123, 2150 y 5704) tienen dos calificaciones que difieren 0.25; se usa la menor, como decidió *Select Data*. *Select Data* menciona siete porque incluye a la vaca 1510, que después se excluyó en Construct Data.

La única vaca con BCS 2.25 (2 fotografías) está en desarrollo y se entrena como 2.50; prueba no contiene ese nivel, y 3.50 y 3.75 tienen una vaca de prueba cada uno.

| **BCS** | **Vacas en VC** | **Fotos en VC** | **Vacas en prueba** | **Fotos en prueba** |
|----|----|----|----|----|
| 2.25 | 1 | 2 | 0 | 0 |
| 2.50 | 11 | 66 | 2 | 9 |
| 2.75 | 10 | 46 | 2 | 10 |
| 3.00 | 14 | 71 | 2 | 17 |
| 3.25 | 9 | 37 | 2 | 10 |
| 3.50 | 6 | 22 | 1 | 7 |
| 3.75 | 5 | 31 | 1 | 3 |
| Total | 56 | 275 | 10 | 56 |

# 5. Protocolo de entrenamiento y selección

Toda selección se hace con validación cruzada por vaca y la prueba se abre solo con el modelo final fijado. El orden es fijo: experimento A, experimento B, modelo final y prueba.

**Etapa A: Experimento A (base congelada)**

1.  Extraer las 1280 características de EfficientNet-B0 (pesos ImageNet) para el recorte de la grupa y para la imagen completa.

2.  Entrenar solo la salida con cuatro variantes: softmax, CORAL, CORN y regresión con pérdida MAE.

3.  Repetir con tres semillas y elegir entrada y salida por MAE por vaca y su mejora frente a la constante (bootstrap pareado).

**Etapa B: Experimento B (ajuste fino con recorte)**

1.  Fase 1: base congelada, solo la salida (1,285 parámetros), AdamW con tasa 1e-3.

2.  Fase 2: block7a y top_conv entrenables (1.12 millones de parámetros), BatchNorm congelado.

3.  Elegir la tasa de la fase 2 entre 1e-5, 3e-5 y 1e-4. Regla fijada antes de correr: en caso de empate se elige la de menor MAE por vaca.

4.  Ambas fases: AdamW con weight decay 1e-4, lote de 16, máximo 30 épocas, paciencia 8 sobre MAE por vaca del valor continuo en la validación interna, tasa a la mitad tras 3 épocas sin mejora y restauración de los mejores pesos.

5.  Peso por fotografía = 1 / fotografías de su vaca. Aumentos solo en entrenamiento: reflejo horizontal, rotación de 5°, brillo y contraste de 10 %, margen de 5 % a 15 % y desplazamiento de hasta 5 %.

**Etapa C: Modelo final**

1.  Reentrenar CORAL con la configuración elegida sobre las 56 vacas de desarrollo.

2.  Guardar modelo_final_coral.keras y fijar recorte (10 % por lado), decodificación y umbral de alerta (P(BCS ≤ 2.75) \> 0.5).

**Etapa D: Prueba**

Una sola evaluación de las 10 vacas con cajas de Roboflow.

No se modifican arquitectura, niveles, umbrales, transformaciones ni hiperparámetros con base en resultados de prueba. Cualquier cambio posterior se mide con la misma validación cruzada o con vacas nuevas y se registra como otra versión experimental.

# 6. Métricas

La métrica principal es el MAE por vaca; las demás describen tolerancias, extremos y la alerta de vaca delgada. Los errores se calculan contra el BCS real de la hoja, incluida la vaca de 2.25; el BCS reportado es el conteo de umbrales con P_k \> 0.5, no el valor continuo redondeado.

| **Nivel** | **Métrica** | **Definición** | **Rol** |
|----|----|----|----|
| BCS por vaca | MAE | Promedio del error absoluto, en unidades BCS; cada vaca pesa igual | Principal |
| BCS por vaca | Mejora frente a la constante | MAE de la constante menos MAE del modelo, con IC 95 % por bootstrap pareado sobre vacas (5,000 remuestreos) | Principal |
| BCS por vaca | Acierto exacto | Proporción de vacas cuyo BCS predicho coincide con el real | Principal |
| BCS por vaca | Acierto dentro de ±0.25 y ±0.50 | Proporción de vacas con error absoluto ≤ 0.25 y ≤ 0.50 | Principal |
| BCS por vaca | Acierto en tres niveles | Baja (≤ 2.75), adecuada (3.00 a 3.25) y alta (≥ 3.50) | Principal |
| BCS por vaca | MAE en extremos | MAE solo en vacas con BCS ≤ 2.50 o ≥ 3.50 | Diagnóstico |
| BCS por vaca | MAE por nivel y matriz de confusión | Error y confusiones en cada nivel de BCS | Diagnóstico |
| BCS por vaca | Pendiente predicho vs. real | Pendiente de la recta entre BCS predicho y real; 1 = sin compresión al centro | Diagnóstico |
| Alerta | AUC de P(BCS ≤ 2.75) | Separación de vacas delgadas; 0.5 = azar | Diagnóstico |
| Alerta | Sensibilidad y especificidad | Con P(BCS ≤ 2.75) \> 0.5 | Diagnóstico |
| Orden | Spearman | Correlación entre valor continuo y BCS real | Diagnóstico |
| BCS por fotografía | MAE, acierto exacto, ±0.25, ±0.50 | Mismas definiciones antes de agregar; solo en prueba | Comparación |

En el experimento A cada métrica se reporta como media de tres semillas, con su variación entre semillas. Si el intervalo de una diferencia no cruza cero, se toma como diferencia sostenida con estas vacas; si lo cruza, no se declara mejora.

Criterios de éxito del Memorandum of understanding, medidos por vaca como los define Business Understanding: al menos 50 % de las vacas dentro de ±0.25 y al menos 75 % dentro de ±0.50. Como la constante 3.00 también los cumple, la evidencia de utilidad es la mejora frente a la constante, no el cumplimiento de estas tolerancias.

# 7. Referencias de comparación

El modelo se compara contra la constante en las mismas vacas y contra variantes de la misma red en validación cruzada.

| **Referencia** | **Qué predice** | **Qué responde** | **Dónde** |
|----|----|----|----|
| Constante 3.00 (línea base) | BCS 3.00 para todas las vacas (mediana de entrenamiento de cada pliegue) | Si la red aporta valor frente a la categoría central más frecuente | VC y prueba |
| Imagen completa | La misma red y salida con la foto completa, reducida a 448 px y llevada a 224 × 224 | Si recortar la grupa mejora la estimación | VC (experimento A) |
| Otras salidas | Softmax, CORN y regresión sobre la misma base y recorte | Si la salida ordinal aporta frente a las alternativas | VC (experimentos A y B) |
| DINOv2 + LDL | Candidato paralelo del equipo | Si otro extractor y salida superan a este modelo | Se hizo después en Evaluate Results, con validación cruzada por vaca sobre 66 vacas: MAE 0.296 de este modelo contra 0.226 de DINOv2 + LDL |

El modelo se considera superior a una referencia solo si mejora el MAE por vaca con un intervalo bootstrap del 95 % que no cruza cero, y no empeora el acierto dentro de ±0.25. Se reporta también la diferencia pareada por vaca (gana, pierde, empata).

La comparación con DINOv2 + LDL solo es válida con las mismas vacas y pliegues, las mismas cajas, métricas por vaca y por fotografía y la misma constante. No se fijó un umbral de uso clínico. Esa comparación con un mismo protocolo se hizo en la fase de Evaluation (*Evaluate Results*).

# 8. Controles contra fuga

- Agrupación obligatoria por vaca en la partición, en los pliegues y en la validación interna; el código verifica que ninguna vaca esté en dos conjuntos ni tenga dos BCS.

- Validación interna para la parada temprana tomada solo de las vacas de entrenamiento del pliegue, nunca del pliegue evaluado.

- Sesgos iniciales de CORAL calculados con las proporciones de entrenamiento de cada pliegue.

- Constante 3.00 calculada como mediana de las vacas de entrenamiento de cada pliegue.

- Aumentos aplicados después de definir particiones y pliegues, solo en entrenamiento.

- Transformaciones deterministas al evaluar: margen fijo de 10 %, relleno negro, promedio con el reflejo horizontal.

- Prueba excluida de la elección de entrada, salida, tasa, épocas, decodificación y umbral de alerta.

- Conservación de la partición aprobada, la lista de imágenes excluidas, los pliegues y las semillas.

# 9. Reproducibilidad

Cada ejecución registra semillas (tres en el experimento A y una en el B), versiones de Keras (3.15.1), motor (PyTorch 2.14.1 con CUDA 13.0; réplica del experimento A con TensorFlow 2.21 en CPU), dispositivo (RTX 4060 de laptop), configuración, pliegues, historial por época y checkpoints.

Por fotografía se guardan las cajas cow y ass con su confianza, la decisión de asociación o abstención y su motivo, y las cinco P_k. Por vaca se guardan bcs_pred, bcs_cont y p_baja. Los archivos de salida son predicciones_A.csv, predicciones_B.csv, historial_B.csv, resumen_A.xlsx, resumen_B_lr1e-5.xlsx, comparacion_LR_ETAPA2.xlsx, prueba_final.csv, prueba_por_foto.csv y grad_cam_prueba.png. El código está en Vacones/Modelos_BCS, carpeta modelos/con_cajas_ordinal; fotografías, etiquetas, predicciones por vaca y el archivo .keras no se suben al repositorio.

Cada paso de la canalización se verifica con pruebas automatizadas:

| **Componente** | **Caso de prueba** | **Resultado esperado** |
|----|----|----|
| Lectura de clases | data.yaml con cow y ass en distinto índice | Clases leídas por nombre, mismo resultado |
| Transformación de coordenadas | Caja YOLO (centro, ancho, alto relativos) sobre foto con orientación EXIF | Coordenadas correctas en la imagen original |
| Límites del recorte | Caja con margen que excede el borde | Recorte restringido al tamaño de la imagen |
| Asociación | Centro de ass dentro y fuera de cow | Asociada solo cuando el centro está dentro |
| Varias detecciones | Dos cajas cow y dos ass | Se elige la cow de mayor confianza y la ass de mayor confianza dentro de ella |
| Abstención | Sin ass, confianza \< 0.50 o caja vacía | Fotografía sin BCS, con motivo registrado |
| Ajuste a la entrada | Recorte no cuadrado | 224 × 224 × 3 con relleno negro, sin deformación |
| Mapeo de niveles | BCS 2.25 a 3.75 | 6 niveles y 5 objetivos binarios; 2.25 se mapea a 2.50 |
| Salida CORAL | Cualquier entrada | P_0 ≥ P_1 ≥ … ≥ P_4 (probabilidades ordenadas) |
| Decodificación | P_k conocidas | BCS, valor continuo y P(BCS ≤ 2.75) iguales a los calculados a mano |
| Agregación | Vaca con fotografías aceptadas, rechazadas y sus reflejos | Promedio de P_k solo de las aceptadas y sus reflejos; respaldo 3.00 si no hay ninguna |
| Peso por fotografía | Vaca con 14 fotografías y vaca con 1 | Suma de pesos igual a 1 por vaca |
| Partición | Manifiesto de 331 fotografías | Ninguna vaca en dos conjuntos ni con dos BCS |
| Métricas | Predicciones conocidas | MAE, acierto exacto, ±0.25, ±0.50 y tres niveles iguales a los calculados a mano |
| Carga del modelo | modelo_final_coral.keras tras importar bcs_ordinal.py | Mismas probabilidades que la ejecución original |

# 10. Limitaciones del diseño

La prueba contiene diez vacas: cada acierto mueve la exactitud diez puntos porcentuales y cada vaca mueve el MAE 0.025. Por eso la validación cruzada con 56 vacas es la evidencia principal y la prueba confirma la dirección, sin bastar para concluir por sí sola.

Hay pocos extremos: una vaca de 2.25 (entrenada como 2.50), cinco de 3.75 en desarrollo y una de 3.50 y otra de 3.75 en prueba. El modelo no puede predecir fuera de 2.50 a 3.75 y las métricas por nivel en los extremos son inestables. Seis vacas tienen dos calificaciones que difieren 0.25 y se usa la menor, lo que pone un techo al acierto exacto.

Los intervalos bootstrap no corrigen por comparaciones múltiples ni por haber elegido varias veces sobre la misma validación cruzada. El experimento B usa una sola semilla.

El modelo solo se probó con cajas de Roboflow, así que no se midió cuánto error agrega el detector. La regla del centro dentro de la caja no garantiza una asociación correcta cuando se superponen animales. Por fotografía, la vaca 2123 aporta 14 de las 56 imágenes de prueba y domina esas métricas.

Las probabilidades CORAL no están calibradas y la confianza del detector tampoco. Los resultados describen este dataset del CAETEC y esta partición; no prueban generalización a otros ranchos, cámaras, periodos ni evaluadores.
