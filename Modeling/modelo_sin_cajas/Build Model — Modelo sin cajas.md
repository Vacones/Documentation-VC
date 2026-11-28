<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Build Model — Modelo sin cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Model Description Report</h1>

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
- **[11. Archivos producidos](#11-archivos-producidos)**

---

# 1. Objetivo y estado

Documentar cómo se construyó el primer modelo de BCS, sin cajas delimitadoras. El modelo fue entrenado de principio a fin y se conservó el mejor checkpoint seleccionado con validación.

Este documento describe valores utilizados, no configuraciones hipotéticas.

# 2. Datos de entrada

Se utilizó dataset_sin_cajas_v2_aprobado: 335 imágenes de 66 vacas, con particiones fijas de 243 imágenes de entrenamiento, 36 de validación y 56 de prueba.

Las clases de salida fueron 2.25, 2.50, 2.75, 3.00, 3.25, 3.50 y 3.75.

# 3. Arquitectura

La base fue ResNet18 con pesos ResNet18_Weights.IMAGENET1K_V1. La capa final se adaptó a siete salidas y las puntuaciones se transformaron mediante softmax.

La arquitectura recibe fotografías completas. La agregación por vaca ocurre después de la inferencia y no modifica los pesos de la red.

# 4. Preprocesamiento

Las imágenes se cargaron como RGB y se transformaron a 224 × 224 mediante letterbox, conservando proporción y contenido completo.

Entrenamiento incluyó reflexión horizontal y ajustes leves de color. Validación y prueba usaron transformaciones deterministas, sin aumentos: letterbox y la normalización de los pesos de ImageNet.

# 5. Parámetros utilizados

- Función de pérdida: CrossEntropyLoss.

- Optimizador: AdamW.

- Tasa de aprendizaje: 0.0001.

- Tamaño de lote: 16.

- Épocas máximas: 30.

- Paciencia: 7 épocas sin mejora.

- Semilla: 20261026.

- Dispositivo: Apple MPS.

- Trabajadores de carga: 0.

# 6. Muestreo y agregación

El muestreo de entrenamiento asignó a cada imagen un peso inverso al número de fotografías de su vaca. Esto reduce el dominio de animales con más capturas sin modificar validación ni prueba.

Durante evaluación se promediaron las probabilidades por fotografía de cada vaca y se eligió la clase con mayor promedio.

# 7. Ejecución del entrenamiento

La pérdida de entrenamiento descendió de 1.5221 en la época 1 a 0.0607 en la época 7. La época 7 alcanzó el menor MAE de validación, 0.15, y se guardó como mejor checkpoint.

La ejecución finalizó en la época 14 debido a siete épocas consecutivas sin mejora según el criterio de selección. Después se recargó el mejor checkpoint antes de evaluar prueba.

# 8. Selección y almacenamiento

El criterio de selección fue validation_by_cow: menor MAE por vaca y acierto exacto como desempate. El checkpoint contiene la época seleccionada, las métricas de validación y el estado del modelo.

El resultado se almacenó como best_model.pt junto con config.json y versions.json.

# 9. Controles automatizados

Antes y durante la construcción se ejecutaron 36 pruebas automatizadas. Se verificaron lectura y validación del manifiesto, existencia de archivos, consistencia BCS, separación por vaca, clases autorizadas, letterbox, conjuntos de datos, muestreo, agregación, métricas, dispositivo, checkpoint, parada temprana, CLI y reportes.

La aprobación de las pruebas demuestra consistencia técnica del código; no demuestra desempeño predictivo suficiente.

# 10. Entorno reproducible

- Python 3.12.14.

- PyTorch 2.14.1.

- torchvision 0.29.1.

- NumPy 2.5.4.

- Pillow 13.0.0.

- Matplotlib 3.11.2.

- macOS 26.6.2, arquitectura arm64.

# 11. Archivos producidos

La ejecución produjo historial por época, métricas de validación y prueba, predicciones por imagen y por vaca, matrices de confusión en CSV y PNG, configuración, versiones y checkpoint.

El conjunto de prueba fue evaluado una sola vez en esta versión. Cualquier experimento posterior deberá conservar este hecho en su interpretación.
