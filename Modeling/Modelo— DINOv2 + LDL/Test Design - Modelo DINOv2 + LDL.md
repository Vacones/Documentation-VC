<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/02. Descripción del modelo final BCS/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Test Design</h1>

*Candidato DINOv2 + LDL*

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

Definir el procedimiento con el que se probó si el candidato YOLO26 + DINOv2 + LDL estima el BCS de vacas que no participaron en el entrenamiento con menos error que el modelo de clasificación ordinal y que la constante 3.00. El sistema evaluado es: detección con YOLO26, asociación de la grupa con su vaca, recorte, extracción de características con DINOv2 congelado y estimación con la cabeza LDL (la red pequeña que se entrena sobre las características de DINOv2).

La prueba separa dos niveles: el predictor con cajas anotadas en Roboflow, que mide la cabeza LDL sin errores del detector, y el sistema completo con cajas predichas, que mide el uso real e incluye las abstenciones.

La evaluación se hizo con el conjunto de validación. El conjunto de prueba quedó reservado y no se consultó.

# 2. Pregunta experimental

¿El candidato DINOv2 + LDL obtiene un MAE categórico menor que el modelo de clasificación ordinal en las mismas 36 fotografías de validación, con cajas anotadas?

La referencia principal es el modelo de clasificación ordinal porque fue el primer modelo del equipo que superó a la constante 3.00 en error en su propia evaluación (*03. Evaluación del modelo ordinal y revisión de parámetros*: MAE por vaca de 0.250 contra 0.317). La constante se conserva como referencia mínima.

*Preguntas secundarias:*

- ¿Cómo cambian el error y la cobertura al usar el sistema completo con cajas predichas, frente al mismo sistema con el modelo de clasificación ordinal?

- ¿Cuántas fotografías quedan sin predicción y por qué motivo?

- ¿El candidato reduce el error frente a la constante 3.00 con cajas anotadas y en las fotografías que acepta?

La comparación de todos los modelos con un mismo protocolo se hizo después, en la fase de Evaluation (*Evaluate Results*). No se plantea una conclusión clínica ni productiva.

# 3. Unidad de análisis

La unidad principal es la fotografía de validación. Cada fotografía aceptada produce una distribución sobre los siete niveles de BCS; de ella se obtienen la esperanza continua y la categoría más cercana a esa esperanza (con desempate hacia el nivel inferior). Como dato secundario se reporta el acierto medio por vaca dentro de ±0.50, en el que cada animal pesa lo mismo aunque tenga distinto número de fotografías.

Una fotografía no recibe BCS (abstención) si el detector no produce un par vaca–grupa válido: la caja *ass* debe tener confianza de al menos 0.25, su centro debe estar dentro de una caja *cow*, al menos el 80 % de su área debe quedar dentro de esa caja y el par debe ser único. Si no hay par, el estado es «sin par válido»; si hay más de uno, «asociación ambigua». En las métricas globales, las abstenciones cuentan como no aciertos.

# 4. Partición fija

Se usa la misma partición por vaca del equipo. Este candidato se desarrolló al mismo tiempo que el modelo ordinal y conservó el protocolo del modelo con cajas (partición fija, 36 fotografías de validación y medición por foto), para compararse con el modelo con cajas y con el modelo ordinal en las mismas fotografías. La validación cruzada por vaca se aplicó después a todos los modelos en *Evaluate Results*.

| **Conjunto** | **Vacas** | **Imágenes detección** | **Imágenes BCS** | **Uso** |
|----|----|----|----|----|
| Entrenamiento | 46 | 243 | 239 | Ajuste del detector y de la cabeza LDL; estadísticas de normalización |
| Validación | 10 | 36 | 36 | Selección del checkpoint y comparación con las referencias |
| Prueba | 10 | 56 | 56 | Reservada; no se evaluó |

La misma partición aplica al detector y al predictor. Ningún animal aparece en más de un conjunto.

Las imágenes IMG_0633 a IMG_0636, todas de entrenamiento, se excluyen del predictor BCS. *Select Data* las había dejado en la vaca 1548 (BCS 2.75), pero en la hoja de calificaciones están registradas para dos vacas con BCS distinto: 2107 (3.00) y 1548 (2.75). El detector sí las usa, porque sus cajas no dependen del BCS; por eso el detector se entrena con 243 imágenes y el predictor con 239.

La clase 2.25 tiene solo dos fotografías de entrenamiento y ninguna de validación; 3.50 tiene una sola fotografía de validación.

# 5. Protocolo de entrenamiento y selección

Cada etapa se ajusta solo con entrenamiento y se selecciona con validación.

**Etapa A: Detector YOLO26**

1.  Ajustar YOLO26 nano (pesos iniciales yolo26n.pt) a las clases 0 cow y 1 ass: entrada de 640 píxeles, lote 4 y 80 épocas, en PyTorch con MPS.

2.  Generar los recortes de validación con la regla de asociación de la sección 3.

**Etapa B: Características DINOv2**

1.  Preparar el recorte de la grupa a 224 × 224 conservando la proporción, y una segunda vista con el 65 % superior del recorte.

2.  Extraer con DINOv2 ViT-S/14 congelado, por cada vista, el token CLS y el promedio de los tokens espaciales: 1536 características por fotografía.

3.  Normalizar con la media y la desviación de las fotografías originales de entrenamiento. Una sola versión de cada fotografía, sin copias aumentadas.

**Etapa C: Cabeza LDL**

1.  Cabeza: LayerNorm → Dense(128) → GELU → Dropout(0.30) → Dense(7).

2.  Objetivo suave gaussiano con σ = 0.125; pérdida de entropía cruzada más 0.5 veces el error cuadrático medio entre las distribuciones acumuladas predicha y objetivo.

3.  AdamW con tasa 0.001 y decaimiento 0.0001, lote 32, hasta 100 épocas, paciencia 15 y semilla 42. Cada vaca aporta el mismo peso total a la pérdida.

4.  Seleccionar el checkpoint con menor MAE continuo de validación.

**Etapa D: Evaluación**

1.  Evaluar en las 36 fotografías de validación con cajas anotadas y con el sistema completo.

2.  Comparar con las referencias de la sección 7.

El conjunto de prueba no se usó en ninguna etapa. Se hizo una sola ejecución, sin repeticiones por semilla ni validación cruzada.

# 6. Métricas

Las métricas principales son las de BCS sobre las fotografías de validación; las del detector y la cobertura explican de dónde viene el error.

| **Nivel** | **Métrica** | **Definición** | **Rol** |
|----|----|----|----|
| BCS por fotografía | MAE y RMSE categóricos | Distancia entre la categoría predicha y la referencia; solo fotografías clasificadas | Principal |
| BCS por fotografía | MAE y RMSE continuos | Distancia entre la esperanza de la distribución y la referencia; solo fotografías clasificadas | Principal |
| BCS por fotografía | Acierto global dentro de ±0.25 y ±0.50 | Fotografías dentro de la tolerancia / fotografías elegibles; son las tolerancias de los criterios de éxito del Memorandum of understanding | Principal |
| BCS por fotografía | Acierto exacto global | Categoría predicha igual a la referencia / fotografías elegibles | Secundaria |
| BCS por fotografía | F1 macro | Promedio del F1 de las siete clases; las clases sin F1 definido aportan cero | Secundaria |
| BCS por fotografía | Kappa cuadrática | Concordancia con ponderación ordinal | Secundaria |
| BCS por vaca | Acierto medio por vaca dentro de ±0.50 | Promedio de los porcentajes de cada vaca; cada vaca pesa lo mismo | Secundaria |
| Sistema | Cobertura y abstenciones | Fotografías clasificadas / fotografías elegibles, y motivo de cada abstención | Diagnóstico |
| Detector | Precisión, exhaustividad (recall), mAP50 y mAP50–95 | Calidad de las cajas *cow* y *ass*; no miden el BCS | Diagnóstico |

Las métricas categóricas y las continuas se reportan por separado. Los criterios de éxito del Memorandum of understanding (al menos 50 % de las estimaciones dentro de ±0.25 y al menos 75 % dentro de ±0.50) se aplican por fotografía, con las abstenciones como no aciertos.

# 7. Referencias de comparación

| **Referencia** | **Qué predice** | **Qué responde** |
|----|----|----|
| Modelo de clasificación ordinal | EfficientNet-B0 + CORAL en las mismas 36 fotografías, con cajas anotadas y con su sistema completo | Si DINOv2 + LDL supera al modelo ordinal, desarrollado en paralelo |
| Constante 3.00 | BCS 3.00 para todas las fotografías (mediana de entrenamiento) | Si el candidato aporta valor frente a no usar la imagen |
| Cajas anotadas contra cajas predichas | El mismo candidato con las cajas de Roboflow y con las del detector | Cuánto error y cuántas abstenciones agrega el detector |

La comparación con el modelo de clasificación ordinal es pareada por fotografía. Las diferencias de acierto se acompañan de un intervalo de 95 % por bootstrap pareado sobre vacas (2,000 remuestreos), que respeta que las fotografías de una misma vaca están relacionadas. Como los dos sistemas no aceptan las mismas fotografías, la comparación del sistema completo mide el cambio del sistema y no solo del clasificador; por eso también se reporta la intersección de fotografías aceptadas por ambos.

La comparación de todos los modelos con un mismo protocolo, por vaca y con validación cruzada, está en *Evaluate Results*.

# 8. Controles contra fuga

- Agrupación obligatoria por vaca, compartida por detector y predictor.

- Antes de entrenar se rechazan identidades de vaca y archivos idénticos compartidos entre particiones.

- La normalización de las características usa solo fotografías de entrenamiento.

- Los identificadores de vaca se usan para partición, ponderación y trazabilidad; no son características del predictor.

- El checkpoint se elige solo con validación; el conjunto de prueba no se evalúa.

- Los recortes del sistema completo se generan con cajas predichas; las cajas anotadas solo se usan para el nivel de predictor con cajas anotadas.

# 9. Reproducibilidad

La ejecución de referencia es mac_20261103_112530_hGbsPu, con semilla 42 y el código de Vacones/Modelos_BCS, carpeta modelos/con_cajas_yolo/dinov2_ldl_mac, revisión 56d11cbdfe93d34a562fc650471e5f69ac14864b. DINOv2 se carga desde facebookresearch/dinov2, revisión 7764ea0f912e53c92e82eb78a2a1631e92725fc8.

Se guardan la configuración, la selección, el estado y el entorno de la cabeza (settings.json, seleccion.json, estado.json y entorno.json), su historial por época, las métricas y predicciones por fotografía con cajas anotadas y con el sistema completo, las comparaciones con el modelo de clasificación ordinal, los resultados del detector y los mapas de sensibilidad por oclusión.

El código cuenta con pruebas automatizadas con datos ficticios: la comparación pareada, la fórmula de la pérdida LDL en TensorFlow frente a NumPy, los gradientes, el guardado y la reanudación del modelo, el flujo completo de preparación, entrenamiento, evaluación y oclusión, el caso en que todas las fotografías quedan sin predicción y el rechazo de una evaluación de prueba no autorizada.

# 10. Limitaciones del diseño

Validación contiene diez vacas y 36 fotografías; cada fotografía modifica los porcentajes en casi tres puntos. Como validación también se usó para elegir el checkpoint y comparar con el modelo de clasificación ordinal, sus resultados son de desarrollo y no una prueba independiente.

La unidad principal es la fotografía, mientras que el rancho califica animales; el promedio por vaca solo lo compensa en parte. Con una sola semilla no se mide cuánto cambian los resultados entre ejecuciones.

La segunda vista usa una franja fija del 65 % superior del recorte, que es una aproximación geométrica y no una localización de huesos. Los errores del detector y del predictor se acumulan, y las probabilidades de la cabeza LDL no están calibradas. Los resultados describen este dataset y esta partición; no prueban generalización a otros ranchos, cámaras ni periodos.
