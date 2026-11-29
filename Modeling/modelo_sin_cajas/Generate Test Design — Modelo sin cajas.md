<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Generate Test Design — Modelo sin cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Modeling**

<h1>Test Design</h1>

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

- **[1. Objetivo de la prueba](#1-objetivo-de-la-prueba)**
- **[2. Pregunta experimental](#2-pregunta-experimental)**
- **[3. Unidad de análisis](#3-unidad-de-análisis)**
- **[4. Partición fija](#4-partición-fija)**
- **[5. Protocolo de entrenamiento y selección](#5-protocolo-de-entrenamiento-y-selección)**
- **[6. Métricas](#6-métricas)**
- **[7. Referencia de comparación](#7-referencia-de-comparación)**
- **[8. Controles contra fuga](#8-controles-contra-fuga)**
- **[9. Reproducibilidad](#9-reproducibilidad)**
- **[10. Limitaciones del diseño](#10-limitaciones-del-diseño)**

---

# 1. Objetivo de la prueba

Definir un procedimiento reproducible para determinar si un clasificador entrenado con fotografías completas puede estimar el BCS de vacas no observadas durante el entrenamiento.

La evaluación se diseña antes de interpretar los resultados de prueba. El conjunto de prueba se utiliza una sola vez después de seleccionar el mejor checkpoint con validación.

# 2. Pregunta experimental

¿Un clasificador ResNet18 con imágenes completas y agregación conjunta por vaca supera a la constante 3.00, que siempre predice BCS 3.00?

La comparación evalúa capacidad predictiva y magnitud del error. No se plantea una conclusión clínica ni productiva.

# 3. Unidad de análisis

La unidad principal es la vaca. Cada fotografía produce una distribución de probabilidades, pero las probabilidades de todas las fotografías de la misma vaca se promedian para obtener una sola predicción.

Las métricas por imagen se conservan como diagnóstico secundario; no sustituyen la evaluación por animal.

# 4. Partición fija

- Entrenamiento: 46 vacas y 243 imágenes.

- Validación: 10 vacas y 36 imágenes.

- Prueba: 10 vacas y 56 imágenes.

La partición es grupal por vaca. Ningún animal puede aparecer en más de un conjunto. BCS 2.25 solo está presente en entrenamiento, por lo que validación y prueba no permiten estimar desempeño para esa clase.

# 5. Protocolo de entrenamiento y selección

El modelo se ajusta únicamente con entrenamiento. Después de cada época se calcula el desempeño por vaca en validación.

El checkpoint se selecciona por menor MAE de validación; el acierto exacto funciona como desempate. La parada temprana se activa después de siete épocas consecutivas sin mejora.

Prueba permanece cerrada hasta terminar la selección. No se modifican arquitectura, clases, transformaciones o hiperparámetros con base en sus resultados.

# 6. Métricas

- Acierto exacto: proporción de vacas cuya categoría predicha coincide con el BCS real.

- Acierto dentro de ±0.25: proporción con error absoluto máximo de 0.25 BCS.

- Acierto dentro de ±0.50: proporción con error absoluto máximo de 0.50 BCS.

- MAE: promedio del error absoluto en unidades BCS.

- Macro-F1: promedio del F1 de las siete clases declaradas, con cero cuando una clase carece de soporte o predicciones.

- Weighted-F1: promedio de F1 ponderado por el soporte real de cada clase.

- Matriz de confusión y soporte por clase: distribución de aciertos y confusiones.

# 7. Referencia de comparación

Se utiliza como línea base la constante 3.00, que predice BCS 3.00 para todas las vacas de prueba. Esta referencia permite comprobar si la red aporta valor frente a seleccionar la categoría central más frecuente.

El modelo se considera superior a la constante 3.00 únicamente si presenta una mejora consistente en MAE, acierto exacto y acierto dentro de ±0.25. No se fijó un umbral de uso clínico. Además se reportan los criterios de éxito del Memorandum of understanding (sección 3): al menos 75 % de las estimaciones dentro de ±0.50 y al menos 50 % dentro de ±0.25.

# 8. Controles contra fuga

- Agrupación obligatoria por vaca.

- Aumentos aplicados después de definir las particiones.

- Transformaciones deterministas en validación y prueba.

- Prueba excluida de checkpoint, parada temprana y ajuste de parámetros.

- Conservación del manifiesto aprobado y la semilla experimental.

# 9. Reproducibilidad

La ejecución registra semilla, versiones de bibliotecas, dispositivo, configuración, historial por época, checkpoint, probabilidades por imagen, predicciones por vaca y matrices de confusión.

El código cuenta con pruebas automatizadas para carga de datos, partición, formato, agregación, métricas, checkpoint y generación de reportes.

# 10. Limitaciones del diseño

Validación y prueba contienen diez vacas cada una; cada acierto modifica la exactitud en diez puntos porcentuales. La ausencia de BCS 2.25 y el bajo soporte de clases extremas producen métricas inestables.

Los resultados describen este dataset y esta partición. No prueban generalización a otros ranchos, cámaras, periodos ni protocolos de evaluación.
