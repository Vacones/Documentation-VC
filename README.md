# Documentation-VC

Documentación del proyecto de estimación del Body Condition Score (BCS) de vacas Holstein del CAETEC a partir de fotografías, organizada por las fases de la metodología CRISP-DM. Cada fase tiene su carpeta y cada documento es un archivo Markdown.

**Página del proyecto:** https://vacones.github.io/Documentation-VC/ (qué hace la aplicación, cómo se midió, descarga del APK de Android y aviso de privacidad)

## 1. [Business Understanding](Business%20Understanding/)

Qué problema se quiere resolver y por qué: el contexto del CAETEC, los objetivos de negocio y de minería de datos, los criterios de éxito acordados con el socio formador, los recursos, riesgos y el plan del proyecto.

- [Business Understanding](Business%20Understanding/Business%20Understanding.md): documento completo de la fase.
- [Memorandum of understanding](Business%20Understanding/Memorandum%20of%20understanding.md): acuerdo con el socio formador.
- [One Page](Business%20Understanding/One%20Page.md): resumen del proyecto en una página.

## 2. [Data Understanding](Data%20Understanding/)

Qué datos hay: cómo se recolectaron las fotografías y las calificaciones de BCS, qué contienen, qué se observa al explorarlos y qué problemas de calidad tienen.

1. [Initial Data Collection Report](Data%20Understanding/Initial%20Data%20Collection%20Report.md)
2. [Data Description Report](Data%20Understanding/Data%20Description%20Report.md)
3. [Data Exploration Report](Data%20Understanding/Data%20Exploration.md)
4. [Data Quality Report](Data%20Understanding/Data%20Quality%20Report.md)

## 3. [Data Preparation](Data%20Preparation/)

Cómo se pasó de los datos crudos al dataset de modelado: qué fotografías se incluyeron o excluyeron, cómo se limpiaron, qué se construyó para cada enfoque (con y sin cajas delimitadoras) y en qué formato se entregó a los modelos. También describe los datasets considerados.

1. [Select Data](Data%20Preparation/doc%20compartida%20entre%20modelos/Select%20Data.md)
2. [Data Cleaning Report](Data%20Preparation/doc%20compartida%20entre%20modelos/Data%20cleaning%20report.md)
3. Construct Data: [modelo sin cajas](Data%20Preparation/modelo_sinboxes/Construct%20Data%20-%20Modelo%20sin%20cajas.md) · [modelo con cajas](Data%20Preparation/modelo_conboxes/Construct%20Data%20%E2%80%94%20Modelo%20con%20cajas.md)
4. Format Data: [modelo sin cajas](Data%20Preparation/modelo_sinboxes/Format%20Data%20%E2%80%94%20Modelo%20sin%20cajas.md) · [modelo con cajas](Data%20Preparation/modelo_conboxes/Format%20Data%20%E2%80%94%20Modelo%20con%20cajas.md)
5. Dataset Description Report: [fotografías del CAETEC](Data%20Preparation/doc%20compartida%20entre%20modelos/Dataset_nuevas.md) · [dataset de Huang et al.](Data%20Preparation/doc%20compartida%20entre%20modelos/Dataset_chino.md)

## 4. [Modeling](Modeling/)

Los modelos que se construyeron, en el orden en que se desarrollaron. Cada modelo tiene su carpeta con cuatro documentos: por qué se eligió la técnica, cómo se diseñaron las pruebas, cómo se construyó el modelo y cómo se evaluó.

| Modelo | Técnica de modelado | Test Design | Descripción del modelo | Evaluación del modelo |
|---|---|---|---|---|
| [Modelo sin cajas](Modeling/modelo_sin_cajas/) | [Abrir](Modeling/modelo_sin_cajas/Select%20Modelling%20Technique%20%E2%80%94%20Modelo%20sin%20cajas.md) | [Abrir](Modeling/modelo_sin_cajas/Generate%20Test%20Design%20%E2%80%94%20Modelo%20sin%20cajas.md) | [Abrir](Modeling/modelo_sin_cajas/Build%20Model%20%E2%80%94%20Modelo%20sin%20cajas.md) | [Abrir](Modeling/modelo_sin_cajas/Assess%20Model%20%E2%80%94%20Modelo%20sin%20cajas.md) |
| [Modelo con cajas](Modeling/modelo_con_cajas/) | [Abrir](Modeling/modelo_con_cajas/Select%20modelling%20technique.md) | [Abrir](Modeling/modelo_con_cajas/Test%20Design.md) | [Abrir](Modeling/modelo_con_cajas/Model%20Description%20Report.md) | [Abrir](Modeling/modelo_con_cajas/Model%20Assessment.md) |
| [Modelo con cajas de regresión](Modeling/modelo_mejorquesincajas/) | [Abrir](Modeling/modelo_mejorquesincajas/Select%20modelling%20technique.md) | [Abrir](Modeling/modelo_mejorquesincajas/generate%20test%20design.md) | [Abrir](Modeling/modelo_mejorquesincajas/build%20model.md) | [Abrir](Modeling/modelo_mejorquesincajas/asses%20model.md) |
| [Modelo ordinal EfficientNet-B0 + CORAL](Modeling/con_cajas_ordinal/) | [Abrir](Modeling/con_cajas_ordinal/01.%20Selecci%C3%B3n%20de%20la%20t%C3%A9cnica%20del%20modelo%20ordinal%20BCS.md) | [Abrir](Modeling/con_cajas_ordinal/Test%20Design%20-%20Modelo%20con%20Cajas%20Ordinal.md) | [Abrir](Modeling/con_cajas_ordinal/02.%20Descripci%C3%B3n%20del%20modelo%20ordinal%20BCS.md) | [Abrir](Modeling/con_cajas_ordinal/03.%20Evaluaci%C3%B3n%20del%20modelo%20ordinal%20y%20revisi%C3%B3n%20de%20par%C3%A1metros.md) |
| [Candidato DINOv2 + LDL](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/01.%20Selecci%C3%B3n%20de%20la%20t%C3%A9cnica%20%E2%80%94%20Modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/Test%20Design%20-%20Modelo%20DINOv2%20%2B%20LDL.md) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/02.%20Descripci%C3%B3n%20del%20modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%E2%80%94%20DINOv2%20%2B%20LDL/03.%20Evaluaci%C3%B3n%20del%20modelo%20y%20revisi%C3%B3n%20de%20par%C3%A1metros.md) |
| [Modelo final DINOv2-S + Ridge](Modeling/Modelo%20Dinov2%20%2B%20Ridge/) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/01.%20Selecci%C3%B3n%20de%20la%20t%C3%A9cnica%20del%20modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/Test%20Design%20-%20Modelo%20final%20DINOv2-S%20%2B%20Ridge.md) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/02.%20Descripci%C3%B3n%20del%20modelo%20final%20BCS.md) | [Abrir](Modeling/Modelo%20Dinov2%20%2B%20Ridge/03.%20Evaluaci%C3%B3n%20del%20modelo%20final%20y%20revisi%C3%B3n%20de%20par%C3%A1metros.md) |

## 5. [Evaluation](Evaluation/)

Si los resultados cumplen los objetivos de negocio: la comparación de todos los modelos con un mismo protocolo, la revisión de cómo se llevó el proceso y la decisión sobre los siguientes pasos.

1. [Evaluate Results](Evaluation/Evaluate%20Results.md)
2. [Review Process](Evaluation/Review%20Process.md)
3. [Determine Next Steps](Evaluation/Determine%20Next%20Steps.md)

## 6. [Deployment](Deployment/)

Cómo se pone en uso el modelo: el plan para llevarlo a la aplicación, lo que se va a entregar, cómo se desplegó, cómo se va a monitorear y mantener, el reporte final del proyecto, en dos versiones según su audiencia, la presentación final, y lo que el equipo aprendió de la experiencia.

1. [Deployment Plan](Deployment/Deployment%20Plan.md)
2. [Deployment documentation](Deployment/Deployment%20documentation.md)
3. [Monitoring and maintenance plan](Deployment/Monitoring%20and%20maintenance%20plan.md)
4. Reporte final: [para el socio formador](Deployment/Reporte%20final%20%E2%80%94%20Socio%20Formador.md) · [técnico, para los profesores](Deployment/Reporte%20final%20%E2%80%94%20T%C3%A9cnico.md) · [presentación final (PDF)](Deployment/Final%20Presentation%20-%20Vacones%20AI.pdf)
5. [Experience Documentation](Deployment/Experience%20Documentation.md)

## Otros

- **[archivo/](archivo/)**: versiones anteriores en PDF de algunos documentos y otros documentos del proyecto: el *Memorandum of understanding* firmado, *Reto_Datos.pdf* y *Privacidad_Seguridad_Vacones.pdf*.
- **Plan de Valor Ganado:** https://docs.google.com/spreadsheets/d/1ZqNfubbgyAbldh54Ei35J-rivGl8psI5vl03O0GcuvM/edit?gid=847488610#gid=847488610
