<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Monitoring and maintenance plan/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Monitoring and maintenance plan</h1>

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

- **[1. Propósito y alcance](#1-propósito-y-alcance)**
- **[2. Objetivo inicial del negocio](#2-objetivo-inicial-del-negocio)**
- **[3. Cambios del ambiente que se deben vigilar](#3-cambios-del-ambiente-que-se-deben-vigilar)**
- **[4. Monitoreo operativo](#4-monitoreo-operativo)**
- **[5. Monitoreo de precisión y utilidad](#5-monitoreo-de-precisión-y-utilidad)**
- **[6. Criterios para dejar de usar un resultado](#6-criterios-para-dejar-de-usar-un-resultado)**
- **[7. Respuesta y mantenimiento](#7-respuesta-y-mantenimiento)**
- **[8. Responsables y revisión del plan](#8-responsables-y-revisión-del-plan)**

---

# 1. Propósito y alcance

El modelo de condición corporal bovina (BCS) apoya el seguimiento individual de las vacas y la lectura general del rancho. El usuario selecciona la vaca y toma tres fotografías; el sistema estima el BCS mediante detección de la región de interés, extracción de características y una regresión ridge. El resultado es una ayuda para el registro y la revisión del ganado. Una evaluación confirmada por el usuario se conserva en el historial.

Este plan aplica al backend, la base de datos y el almacenamiento desplegados en Railway, y al servicio de inferencia ejecutado en AWS Lambda. Su objetivo es detectar a tiempo fallas del servicio, cambios en las fotografías o en la población de vacas y pérdida de precisión. Las reglas siguientes son criterios operativos propuestos; deben aprobarse y ajustarse con datos de uso real antes de automatizar decisiones.

# 2. Objetivo inicial del negocio

El problema inicial es dar seguimiento consistente al BCS de cada vaca y disponer de una visión agregada del rancho. El modelo busca reducir el trabajo manual de estimación a partir de fotografías de grupa y facilitar la detección de animales con condición corporal baja. La app registra quién hizo el análisis, a qué vaca corresponde, cuándo se obtuvo y si el usuario confirmó el resultado.

La predicción no identifica a la vaca ni reemplaza por sí sola el criterio del personal responsable. El producto debe conservar una vía de evaluación manual cuando la foto no sirve, el servicio falla o el modelo queda fuera de su ámbito válido. Si el objetivo cambia —por ejemplo, pasar de seguimiento a decisiones clínicas automáticas o a otra escala de BCS— se revisarán datos, criterios de aceptación y riesgo antes de reutilizar el modelo.

# 3. Cambios del ambiente que se deben vigilar

- **Fotografías:** cámara nueva, iluminación, distancia, ángulo, resolución, compresión, formato o presencia de lodo, pelo y obstrucciones que dificulten ver la grupa.
- **Población:** nuevas razas, edades, estados de lactancia, ranchos o condiciones corporales poco representadas en los datos utilizados para desarrollar el modelo.
- **Operación:** usuarios nuevos, cambios en la forma de seleccionar la vaca, variaciones en el número o calidad de fotos y discrepancias entre el animal elegido y las imágenes cargadas.
- **Software e infraestructura:** nuevas versiones del backend, Lambda, dependencias, pesos, permisos del bucket, credenciales y sesiones de AWS Academy Learner Lab.
- **Distribución de las aplicaciones:** las aplicaciones no están en App Store ni en Play Store. El equipo las instala con Xcode (iOS) y Android Studio (Android), y el APK de Android se publica en una página web. Hay que vigilar qué versión tiene cada usuario y, en iOS, cuándo vence la instalación hecha con Xcode.
- **Criterio de negocio:** cambios en el significado de las alertas, en la escala de evaluación o en el procedimiento usado por el personal para asignar el BCS de referencia.

El modelo publicado redondea el BCS en pasos de 0.25 dentro del intervalo 2.25 a 3.75 y activa una alerta de vaca delgada con un umbral continuo configurado en 2.9. Si las evaluaciones humanas muestran animales fuera de ese intervalo, el valor recortado del modelo no debe interpretarse como una medición precisa de esos casos. El recorte solo aplica al BCS redondeado; el servicio también devuelve el valor calibrado continuo, sin recortar.

# 4. Monitoreo operativo

El backend registrará, sin exponer fotos ni secretos, identificador de análisis, versión del modelo, fecha, estado de la solicitud, tiempo de respuesta y causa de rechazo. Los registros de Railway y AWS se consultarán por el mismo identificador para reconstruir un incidente. La base de datos conservará el historial de intentos y distinguirá los resultados confirmados de los fallidos o no evaluables.

| **Señal** | **Revisión** | **Acción** |
|----|----|----|
| Disponibilidad del backend, base de datos y Lambda | Diaria durante uso del piloto; después de cada despliegue o reinicio del laboratorio. | Si un componente falla, detener nuevas predicciones y mostrar que el servicio no está disponible. |
| Errores, tiempos de respuesta y arranques fríos | Diaria; comparar con la semana anterior. | Investigar aumentos sostenidos y consultar logs del servicio afectado. |
| Fotos rechazadas o análisis sin resultado | Semanal, por cámara, rancho y motivo. | Revisar captura, formato, permisos de lectura y detección de la grupa. |
| Integridad y versión de artefactos | En cada arranque y cada actualización. | Rechazar el servicio si un peso falta o no coincide con su SHA-256. |

Se abrirá un registro de incidente cuando falle una comprobación operativa, con hora, impacto, responsable, causa y fecha de recuperación. Un estado ready solo demuestra que el modelo cargó: no sustituye una prueba completa con fotografías.

# 5. Monitoreo de precisión y utilidad

La precisión se medirá contra un BCS de referencia asignado por personal capacitado, idealmente sin ver la predicción antes de evaluar. Se documentarán escala utilizada, evaluador, fecha y condiciones de captura. Para el piloto se revisarán mensualmente al menos 20 vacas distintas o todas las disponibles si hay menos; se incluirán casos con alerta de vaca delgada, resultados normales y fotografías rechazadas. Cuando el número de casos sea pequeño se reportará el tamaño de muestra y se evitarán conclusiones firmes sobre subgrupos.

Las métricas principales serán el error absoluto medio en unidades BCS, la proporción de casos con error mayor a 0.5 BCS, la sensibilidad y los falsos positivos de la alerta de vaca delgada, y la tasa de casos no evaluables. Se calcularán por vaca, no tratando las tres fotografías del mismo animal como observaciones independientes. También se revisarán por rancho, cámara, raza y etapa de lactancia cuando haya suficientes casos.

La línea base es la de la validación cruzada por vaca sobre las 66 vacas: MAE por vaca de 0.196, 98 % de las vacas dentro de ±0.50 y 86 % dentro de ±0.25, frente a un MAE de 0.318 de la constante 3.00 (*Evaluate Results*, sección 3). Antes de fijar una meta definitiva, se confirmará con un grupo de vacas no utilizadas para ajustar el modelo. Como disparador provisional de revisión se propone: error absoluto medio superior a la línea base en más de 0.25 BCS durante dos evaluaciones consecutivas, o más del 20 % de los casos revisados con error superior a 0.5 BCS. Estos valores son umbrales de gestión del piloto, no resultados observados del modelo. Se ajustarán al validar la línea base y el costo de cada error para el rancho. Además, se revisará el modelo si en una evaluación deja de cumplir los criterios del *Memorandum of understanding* (al menos 75 % de las vacas dentro de ±0.50 y 50 % dentro de ±0.25) o si su MAE por vaca deja de ser menor que el de la constante 3.00.

Si se detectan pocos casos de condición baja, la sensibilidad de la alerta se reportará con su número de casos positivos y se revisará cada caso de forma individual; no se declarará una mejora o deterioro a partir de una muestra insuficiente.

# 6. Criterios para dejar de usar un resultado

Un resultado individual no se utilizará como evaluación BCS cuando no corresponda a la vaca seleccionada, no haya fotografías válidas, la región de interés no sea detectable, el procesamiento falle o el personal advierta que la imagen no permite una valoración confiable. El análisis se conservará con su causa, pero no se confirmará como evaluación. Mientras la aplicación no muestre el rango de ±0.25, cada BCS se leerá como ese valor un cuarto de punto arriba o abajo, que es una de las condiciones con que se aprobó el modelo (*Evaluate Results*, sección 4).

El servicio completo dejará de entregar nuevos resultados hasta revisión técnica si hay discrepancia de huellas del modelo, imposibilidad de leer el bucket, alteración de la asociación entre vaca y análisis, respuesta incompatible entre backend y Lambda o evidencia de un error sistemático que pueda inducir decisiones incorrectas. También se suspenderá el uso para un grupo nuevo de animales si sus características quedan fuera del ámbito evaluado y la revisión humana muestra errores importantes.

Ante el disparador de precisión del apartado 5, el responsable del modelo abrirá una investigación y aumentará la revisión humana. Si el deterioro se confirma o afecta casos de condición baja, se suspenderá la presentación del BCS como resultado confiable hasta corregirlo. No se borrarán los análisis anteriores; se marcará qué versión produjo cada uno y se informará a los usuarios afectados cuando corresponda.

# 7. Respuesta y mantenimiento

- **Contener:** detener la predicción afectada o retirar la versión problemática. Mostrar un mensaje claro en la app y permitir registrar el BCS mediante el procedimiento manual del rancho.
- **Diagnosticar:** revisar logs, fotografías autorizadas, versión del modelo, integridad de pesos, cambios de cámara y datos de referencia. Determinar si el problema es de infraestructura, captura, sesgo de datos o modelo.
- **Corregir:** restaurar el servicio o volver a la versión anterior si la falla es técnica. Si cambió la distribución de datos, reunir ejemplos representativos y evaluar recalibración o reentrenamiento.
- **Reentrenar con datos nuevos:** cuando haya más vacas calificadas, sobre todo con BCS de 2.50 o menos y de 3.50 o más, se reentrenan la regresión ridge y la calibración. DINOv2 queda congelado, así que solo se recalculan las características. Cada versión nueva se congela con sus huellas SHA-256 y se compara con la versión 1.0 con el mismo protocolo, la validación cruzada por vaca, antes de sustituirla (*Reporte final — Técnico*, sección 7).
- **Validar:** comparar la versión candidata con la anterior en vacas independientes, incluidos casos de condición baja. Confirmar precisión, tasas de rechazo y tiempos de respuesta antes de publicarla.
- **Publicar y seguir:** versionar código, artefactos y configuración; desplegar en Railway o ECR/Lambda según el componente; ejecutar una prueba completa y vigilar de cerca los primeros resultados.
- **Actualizar las aplicaciones:** como no están en tiendas, cada versión nueva se instala con Xcode o Android Studio, o se publica como un APK nuevo en la página web. Se registra qué versión tiene cada usuario.

Se mantendrá un registro de versiones con fecha, responsable, datos utilizados, métricas, cambios, decisión de aprobación y ruta de reversión. Los pesos y fotos no se incorporarán al repositorio. Las copias de seguridad de PostgreSQL y del bucket, así como la restauración, deberán probarse antes de considerar el sistema permanente.

# 8. Responsables y revisión del plan

El responsable técnico supervisa disponibilidad, logs, despliegues y recuperación. El responsable del modelo revisa métricas, deriva, recalibración y validación de nuevas versiones. El responsable del rancho aporta el BCS de referencia, decide si un resultado puede usarse en la operación y documenta cambios en el objetivo de negocio. Durante el piloto se revisará el plan cada mes y después de cualquier incidente grave o cambio de población, cámara, escala o flujo de trabajo.

**Fin del curso y escalamiento.** Mientras el proyecto sea una prueba de concepto, el backend, la base de datos y el almacenamiento se quedan en la capa gratuita de Railway, y el servicio de inferencia en AWS Academy Learner Lab. Como Learner Lab es temporal, después de cada sesión o reinicio del laboratorio se repite la prueba completa. Si se decide escalar el proyecto (por ejemplo, porque se suman más ranchos, porque el uso supera la capa gratuita o porque el servicio debe estar disponible de forma permanente), la arquitectura se migrará fuera de Railway, por ejemplo a AWS, o a una cuenta del socio formador, y se repetirá la prueba completa antes de usarla.

El plan se considera ejecutado cuando cada revisión deja evidencia de datos observados, decisión tomada, responsable y fecha. Si los objetivos del negocio cambian de forma que el modelo actual ya no responde a la pregunta original, se documentará el nuevo problema y se iniciará una evaluación de proyecto antes de reutilizar sus resultados.
