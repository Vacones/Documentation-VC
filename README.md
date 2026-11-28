# Estimación del Body Condition Score (BCS) en vacas Holstein

Documentación del proyecto del equipo **Vacones** para *Inteligencia artificial avanzada para la ciencia de datos* (TC3009C.601, Tecnológico de Monterrey, Campus Querétaro), con Aurelio Guevara-Escobar como socio formador. El proyecto estima el BCS de vacas Holstein del CAETEC a partir de fotografías traseras tomadas con un iPhone, como apoyo al seguimiento de la condición corporal; no sustituye la valoración veterinaria.

La documentación sigue la metodología CRISP-DM. Cada documento es un archivo Markdown con su portada e índice.

## Resumen de resultados

- **Criterios de éxito** (*Memorandum of understanding*): al menos 75 % de las estimaciones dentro de ±0.50 BCS y al menos 50 % dentro de ±0.25 BCS.
- **Modelo final:** detector YOLO26n, DINOv2-S congelado y regresión ridge calibrada.
- **Resultado** (validación cruzada agrupada por vaca, 5 pliegues y 10 repeticiones, 66 vacas y 331 fotografías): 98 % de las vacas dentro de ±0.50 y 86 % dentro de ±0.25, con un MAE por vaca de 0.196 frente a 0.318 de la constante 3.00 (línea base).
- El código de los modelos está en el repositorio [Vacones/Modelos_BCS](https://github.com/Vacones/Modelos_BCS).

## Documentos por fase

### 1. Business Understanding

1. [Business Understanding](Business%20Understanding/Business%20Understanding.md)
2. [Memorandum of understanding](Business%20Understanding/Memorandum%20of%20understanding.md)
3. [One Page](Business%20Understanding/One%20Page.md)

### 2. Data Understanding

Se sigue CRISP-DM sin adaptaciones.

1. [Initial Data Collection Report](Data%20Understanding/Initial%20Data%20Collection%20Report.md)
2. [Data Description Report](Data%20Understanding/Data%20Description%20Report.md)
3. [Data Exploration Report](Data%20Understanding/Data%20Exploration.md)
4. [Data Quality Report](Data%20Understanding/Data%20Quality%20Report.md)

### 3. Data Preparation

Adaptaciones de CRISP-DM: el entregable «Base lógica para la inclusión/exclusión» se llama *Select Data*, como la actividad, y se omitió *Merge Data* porque no se integró el dataset de Huang. *Construct Data* y *Format Data* tienen un documento por enfoque (sin cajas y con cajas).

1. [Select Data](Data%20Preparation/doc%20compartida%20entre%20modelos/Select%20Data.md)
2. [Data Cleaning Report](Data%20Preparation/doc%20compartida%20entre%20modelos/Data%20cleaning%20report.md)
3. Construct Data: [modelo sin cajas](Data%20Preparation/modelo_sinboxes/Construct%20Data%20-%20Modelo%20sin%20cajas.md) · [modelo con cajas](Data%20Preparation/modelo_conboxes/Construct%20Data%20%E2%80%94%20Modelo%20con%20cajas.md)
4. Format Data: [modelo sin cajas](Data%20Preparation/modelo_sinboxes/Format%20Data%20%E2%80%94%20Modelo%20sin%20cajas.md) · [modelo con cajas](Data%20Preparation/modelo_conboxes/Format%20Data%20%E2%80%94%20Modelo%20con%20cajas.md)
5. Dataset Description Report: [fotografías del CAETEC](Data%20Preparation/doc%20compartida%20entre%20modelos/Dataset_nuevas.md) · [dataset de Huang et al.](Data%20Preparation/doc%20compartida%20entre%20modelos/Dataset_chino.md)

### 4. Modeling

Seis modelos, en el orden en que se desarrollaron. Después del modelo sin cajas, el equipo trabajó en paralelo tres líneas con cajas (clasificación, regresión y ordinal), y el candidato DINOv2 + LDL al mismo tiempo que el ordinal. Cada modelo tiene sus cuatro entregables. La comparación de todos los modelos con un mismo protocolo está en *Evaluate Results*.

| Modelo | Técnica de modelado | Diseño de las pruebas | Descripción del modelo | Evaluación del modelo |
|---|---|---|---|---|
| **Modelo sin cajas (ResNet18)**: clasifica el BCS a partir de la fotografía completa. | [Abrir](Modeling/modelo_sin_cajas/Select%20Modelling%20Technique%20%E2%80%94%20Modelo%20sin%20cajas.md) | [Abrir](Modeling/modelo_sin_cajas/Generate%20Test%20Design%20%E2%80%94%20Modelo%20sin%20cajas.md) | [Abrir](Modeling/modelo_sin_cajas/Build%20Model%20%E2%80%94%20Modelo%20sin%20cajas.md) | [Abrir](Modeling/modelo_sin_cajas/Assess%20Model%20%E2%80%94%20Modelo%20sin%20cajas.md) |
| **Modelo con cajas (YOLO26 + EfficientNet-B0, clasificación)**: un detector localiza la vaca y la grupa, y EfficientNet-B0 clasifica el recorte de la grupa. | [Abrir](Modeling/modelo_con_cajas/Select%20modelling%20technique.md) | [Abrir](Modeling/modelo_con_cajas/Test%20Design.md) | [Abrir](Modeling/modelo_con_cajas/Model%20Description%20Report.md) | [Abrir](Modeling/modelo_con_cajas/Model%20Assessment.md) |
| **Modelo con cajas de regresión (YOLO26 + EfficientNet-B0)**: el mismo esquema, con EfficientNet-B0 estimando el BCS como valor numérico. | [Abrir](Modeling/modelo_mejorquesincajas/Select%20modelling%20technique.md) | [Abrir](Modeling/modelo_mejorquesincajas/generate%20test%20design.md) | [Abrir](Modeling/modelo_mejorquesincajas/build%20model.md) | [Abrir](Modeling/modelo_mejorquesincajas/asses%20model.md) |
| **Modelo ordinal (EfficientNet-B0 + CORAL)**: trata el BCS como escala ordenada y evalúa por vaca con validación cruzada. | [Abrir](Modeling/con_cajas_ordinal/01.%20Selecci%C3%B3n%20de%20la%20t%C3%A9cnica%20del%20modelo%20ordinal%20BCS.md) | [Abrir](Modeling/con_cajas_ordinal/Test%20Design%20-%20Modelo%20con%20Cajas%20Ordinal.md) | [Abrir](Modeling/con_cajas_ordinal/02.%20Descripci%C3%B3n%20del%20modelo%20ordinal%20BCS.md) | [Abrir](Modeling/con_cajas_ordinal/03.%20Evaluaci%C3%B3n%20del%20modelo%20ordinal%20y%20revisi%C3%B3n%20de%20par%C3%A1metros.md) |
| **Candidato DINOv2 + LDL**: extractor DINOv2 congelado con una red que predice una distribución sobre los niveles de BCS. No se aprobó. | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/01.%20Selecci%C3%B3n%20de%20la%20t%C3%A9cnica%20%E2%80%94%20Modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/Test%20Design%20-%20Modelo%20DINOv2%20%2B%20LDL.md) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/02.%20Descripci%C3%B3n%20del%20modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/03.%20Evaluaci%C3%B3n%20del%20modelo%20y%20revisi%C3%B3n%20de%20par%C3%A1metros.md) |
| **Modelo final DINOv2-S + Ridge**: detector propio, DINOv2-S congelado y regresión ridge calibrada; da un BCS por vaca a partir de varias fotos. **Aprobado para Deployment.** | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/01.%20Selecci%C3%B3n%20de%20la%20t%C3%A9cnica%20del%20modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/Test%20Design%20-%20Modelo%20final%20DINOv2-S%20%2B%20Ridge.md) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/02.%20Descripci%C3%B3n%20del%20modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/03.%20Evaluaci%C3%B3n%20del%20modelo%20final%20y%20revisi%C3%B3n%20de%20par%C3%A1metros.md) |

### 5. Evaluation

Adaptación de CRISP-DM: un reporte por actividad, cada uno con sus entregables.

1. [Evaluate Results](Evaluation/Evaluate%20Results.md)
2. [Review Process](Evaluation/Review%20Process.md)
3. [Determine Next Steps](Evaluation/Determine%20Next%20Steps.md)

### 6. Deployment

1. [Deployment Plan](Deployment/Deployment%20Plan.md) (en elaboración)

## Otros

- **[archivo/](archivo/)**: versiones anteriores de los documentos en `.docx` y PDF, con su historial, y otros PDF del proyecto: el *Memorandum of understanding* firmado, *Reto de datos* y *Privacidad y seguridad de los datos*. La versión vigente de cada documento es la de Markdown.
- **Plan de Valor Ganado:** https://docs.google.com/spreadsheets/d/1ZqNfubbgyAbldh54Ei35J-rivGl8psI5vl03O0GcuvM/edit?gid=847488610#gid=847488610
