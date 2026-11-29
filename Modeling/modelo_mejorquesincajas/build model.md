<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/build model/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Model Description Report</h1>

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

- **[1. Objetivo y estado](#1-objetivo-y-estado)**
- **[2. Datos de entrada](#2-datos-de-entrada)**
- **[3. Arquitectura](#3-arquitectura)**
- **[4. Preprocesamiento](#4-preprocesamiento)**
- **[5. Parámetros utilizados](#5-parámetros-utilizados)**
- **[6. Muestreo y agregación](#6-muestreo-y-agregación)**
- **[7. Ejecución del entrenamiento](#7-ejecución-del-entrenamiento)**
- **[8. Selección y almacenamiento](#8-selección-y-almacenamiento)**
- **[9. Controles automatizados](#9-controles-automatizados)**
- **[10. Entorno reproducible](#10-entorno-reproducible)**
- **[11. Archivos producidos y trazabilidad](#11-archivos-producidos-y-trazabilidad)**

---

# 1. Objetivo y estado

> Documentar la construcción efectiva del experimento bcs_secuencial_v2_regresion. Se completaron los entrenamientos y se evaluó en el conjunto de prueba el modelo seleccionado con validación. El notebook es secuencial y autocontenido; no necesita generar ni importar módulos Python del proyecto.

# 2. Datos de entrada

> Se utilizó el export COCO con clases cow y ass, fotografías y etiquetas extra.user_tags. Las particiones contienen 243/36/56 fotos y 46/10/10 animales. Las etiquetas como BCS_2_75 se convierten a 2.75. Los IDs no se proporcionan a la red.
>
> Las cuatro fotos de entrenamiento IMG_0633 a IMG_0636 se excluyen de la regresión porque en la hoja de calificaciones están registradas para dos vacas con BCS distinto, 2107 (3.00) y 1548 (2.75); quedan 239 recortes para aprender el BCS. Se requiere una caja de cada clase por foto. La categoría contenedora de Roboflow no se convierte en objeto entrenable.

# 3. Arquitectura

> YOLO26n usa pesos iniciales yolo26n.pt y aprende dos clases. La inferencia produce cajas, clases y scores. Después de filtrar por confianza se enumeran pares vaca–grupa: el centro de la grupa debe estar dentro de la vaca y al menos 80% de su área dentro de ella. Solo un par válido permite continuar.
>
> EfficientNet-B0 usa include_top=False y pesos ImageNet. El flujo es entrada RGB → aumentos → base congelada → GlobalAveragePooling2D → Dropout(0.2) → Dense(1, linear). La base se invoca con training=False para conservar BatchNormalization en inferencia. No existe capa de clasificación BCS.

# 4. Preprocesamiento

> Se verifican dimensiones, integridad de imágenes, identidades, BCS y cajas finitas. Los desbordamientos de redondeo de hasta 0.02 píxeles se limitan al borde y se registran; errores mayores detienen la preparación. Las cajas COCO xywh se convierten a formato YOLO normalizado.
>
> El regresor aprende con recortes de grupa anotada. Se redondea la caja hacia fuera, se convierte a RGB y se aplica ImageOps.pad con interpolación bilineal y relleno negro a 224 × 224 sin deformar proporciones. La misma transformación se usa con cajas predichas. Los píxeles permanecen en 0–255 porque EfficientNet integra el escalado.
>
> Solo entrenamiento incorpora reflexión horizontal, rotación 0.03 y zoom 0.05. Validación y test no aplican aumentos.

# 5. Parámetros utilizados

<table style="width:97%;">
<colgroup>
<col style="width: 47%" />
<col style="width: 49%" />
</colgroup>
<thead>
<tr>
<th style="text-align: center;"><blockquote>
<p><strong>Componente / parámetro</strong></p>
</blockquote></th>
<th style="text-align: center;"><blockquote>
<p><strong>Valor v2</strong></p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Semilla</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>42</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>YOLO: épocas / imagen / lote</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>80 / 640 / 4</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>YOLO: pesos / dispositivo</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>yolo26n.pt / GPU 0</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>YOLO: paciencia / workers / save_period</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>0 (sin parada) / 2 / 5</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Regresión: pérdida / optimizador</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>MAE / Adam</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Regresión: tamaño / lote</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>224 × 224 / 8</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Cabeza: épocas / LR inicial</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>60 / 0.0003</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Ajuste: épocas / LR inicial</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>80 / 0.000005</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Ajuste: últimas capas habilitadas</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>40, excluyendo BatchNormalization</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Reducción de LR</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>factor 0.5; paciencia 8; min_delta 0.0001</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>LR mínima</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>0.0000001</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>EarlyStopping regresión</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>No utilizado</p>
</blockquote></th>
</tr>
<tr>
<th style="text-align: left;"><blockquote>
<p>Detección / asociación</p>
</blockquote></th>
<th style="text-align: left;"><blockquote>
<p>confianza 0.25 / contención 0.80</p>
</blockquote></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

> La configuración de YOLO no fija manualmente todos sus parámetros internos; se emplean los valores predeterminados de Ultralytics 8.4.0 para los argumentos omitidos. No se atribuye Adam al detector: corresponde al regresor.

# 6. Muestreo y agregación

> Las particiones de entrenamiento, validación y prueba están separadas por identidad de vaca: todas las fotografías de un animal permanecen en una sola partición. Dentro de entrenamiento, las fotografías se barajan y se agrupan en lotes de ocho. Cada fotografía elegible constituye una muestra, sin equilibrar su contribución según el número de fotos de cada animal. Las predicciones y métricas se calculan por fotografía; no se agregan para producir una única estimación de BCS por vaca.

# 7. Ejecución del entrenamiento

> V1 utilizó lotes de cuatro, cabeza 30 épocas y ajuste 20, con paciencia ocho; terminó en 9 y 14 épocas y seleccionó el ajuste fino (MAE 0.227324). V2 redujo tasas iniciales, amplió el lote a ocho y habilitó 40 capas finales para ajuste. Se ejecutaron las 60 y 80 épocas completas.
>
> En v2 la mejor cabeza fue la época 7 (MAE 0.234605). El mejor ajuste fino fue la época 1 (0.236572). Por lo tanto, se seleccionó el modelo de la fase de cabeza (base congelada). Entrenar más no mejoró el MAE observado frente a v1. Se cambiaron varios parámetros a la vez, así que no se puede atribuir el resultado a uno solo.
>
> El detector v2 se entrenó de nuevo durante 80 épocas y no se reutilizó el de v1. Su mAP50–95 de validación fue 0.824478.

# 8. Selección y almacenamiento

> Cada fase guarda best.keras por menor val_mae, last.keras con optimizador, history.csv y un marcador de fase completa. ReduceLROnPlateau se ejecuta antes del guardado. TerminateOnNaN conserva la interrupción ante pérdidas no finitas; no es parada por estancamiento.
>
> La reanudación carga last.keras y el contador de épocas del CSV, pero el contador del reductor de LR se reinicia. No se garantiza recuperación transaccional si la sesión termina al guardar. YOLO puede eliminar el optimizador de checkpoints finales: no todo last.pt es reanudable.
>
> La selección final usa detector/weights/best.pt y regresor/cabeza/best.keras. El ZIP de test contiene evidencia y configuración, pero excluye los pesos y los recortes para reducir tamaño; los modelos deben conservarse en los outputs de entrenamiento.

# 9. Controles automatizados

> Durante la preparación del flujo se verificaron sintaxis, lectura del dataset y recortes RGB 224 × 224; las pruebas locales incluyeron 12 casos del flujo Kaggle y cinco del notebook de test: ausencia de llamadas de entrenamiento, carga de fase seleccionada, rechazo de selección inválida, bloqueo por huellas y conservación de la asociación. No equivalen a una nueva prueba de entrenamiento GPU ni demuestran exactitud predictiva.

# 10. Entorno reproducible

> Las salidas registran Python 3.13.15, Ultralytics 8.4.0, PyTorch 2.11.0+cu128 y TensorFlow 2.20.0 en Tesla T4 de Kaggle. El modelo YOLO26n fusionado reporta 2,375,226 parámetros y 5.2 GFLOPs. No hay un inventario completo de versiones de todas las dependencias dentro del ZIP de test; esa limitación debe mantenerse al replicar.

# 11. Archivos producidos y trazabilidad

> Los outputs de entrenamiento contienen modelos, historiales y selección. Los de test contienen métricas de detección y BCS, tabla por observación, informe Markdown y cajas de diagnóstico. La tabla mantiene las 56 fotos, incluidas diez sin salida del pipeline.
