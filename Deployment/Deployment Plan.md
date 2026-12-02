<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Deployment Plan/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Deployment Plan</h1>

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

- **[1. Objetivo de negocio](#1-objetivo-de-negocio)**
- **[2. Resultados a entregar](#2-resultados-a-entregar)**
- **[3. Alternativas de entrega y su evaluación](#3-alternativas-de-entrega-y-su-evaluación)**
- **[4. Cómo se entrega cada resultado](#4-cómo-se-entrega-cada-resultado)**
- **[5. Condiciones de uso del modelo](#5-condiciones-de-uso-del-modelo)**
- **[6. Monitoreo y medición de beneficios](#6-monitoreo-y-medición-de-beneficios)**
- **[7. Compromisos con el socio formador](#7-compromisos-con-el-socio-formador)**

---

# 1. Objetivo de negocio

Estimar el Body Condition Score (BCS) en vacas Holstein del CAETEC con imágenes traseras capturadas en iPhone y guardar el historial de cada vaca por su arete. El resultado es una herramienta de apoyo y no sustituye la valoración veterinaria

En la fase de Evaluation se aprobó el modelo final versión 1.0 para el prototipo (*Evaluate Results*, sección 4) y se decidió pasar a esta fase (*Determine Next Steps*, sección 3). Este plan define qué se entrega, cómo llega a los usuarios y qué puede fallar en la entrega.

# 2. Resultados a entregar

| **id** | **Resultado** | **Tipo** | **Usuario principal** |
|----|----|----|----|
| R1 | Modelo de estimación del BCS versión 1.0: detector YOLO26n, DINOv2-S congelado, regresión ridge con alfa 100 y calibración lineal | Modelo | Socio formador y personal del CAETEC |
| R2 | Aplicaciones para iOS y Android, backend y servicio de inferencia | Software | Personal del CAETEC |
| R3 | Documentación CRISP-DM, dataset organizado y código en `Vacones/Modelos_BCS` | Conocimiento | Socio formador, profesores y futuros equipos |

# 3. Alternativas de entrega y su evaluación

**R1. Modelo.** El modelo no se entrega por separado. Corre dentro del servicio de inferencia (R2), de modo que el usuario lo usa a través de la aplicación sin instalar nada adicional. Sus archivos y su configuración quedan congelados en el repositorio del equipo con sus huellas SHA-256 (*Evaluate Results*, sección 4).

**R2. Aplicaciones.** Para entregar las aplicaciones se evaluaron dos alternativas:

| **Alternativa** | **Ventajas** | **Desventajas** | **Decisión** |
|----|----|----|----|
| Publicar en App Store y Play Store | Instalación y actualización automáticas para cualquier usuario | Requiere cuentas de desarrollador, revisión de las tiendas y un aviso de privacidad para el público general. Es más de lo que necesita una prueba de concepto con un solo rancho | Descartada |
| Instalación directa por el equipo: iOS con Xcode y Android con Android Studio desde las computadoras del equipo, y el APK de Android en una página web | No depende de las tiendas y basta para los usuarios del CAETEC | Las actualizaciones no llegan solas y la instalación depende del equipo | **Elegida** |

La decisión se tomó con el socio formador, Aurelio Guevara: las aplicaciones no se publican en tiendas mientras el proyecto sea una prueba de concepto.

**R3. Conocimiento.** La documentación se entrega en Markdown en el repositorio de GitHub del equipo, y el código de los modelos en `Vacones/Modelos_BCS`. Ese repositorio no incluye fotos, etiquetas ni resultados por vaca.

# 4. Cómo se entrega cada resultado

**Arquitectura.** Las aplicaciones móviles se comunican solo con el backend. El backend, la base de datos PostgreSQL y el almacenamiento de fotos y pesos están en Railway. El servicio de inferencia corre en AWS Lambda y lo llama solo el backend. El detalle de cada componente y de cómo se publicó está en *Deployment documentation* (`Deployment/Deployment documentation.md`), secciones «Arquitectura implementada» y «Proceso de despliegue realizado».

**Integración con los sistemas de la organización.** El sistema es independiente y no se integra con los sistemas del CAETEC. Los usuarios, ranchos, vacas y análisis se registran en la propia aplicación.

**Instalación de las aplicaciones.**

- **iOS:** un integrante del equipo instala la aplicación desde su computadora con Xcode en el iPhone del usuario.
- **Android:** un integrante del equipo instala la aplicación desde su computadora con Android Studio en el dispositivo del usuario. Además, el APK queda disponible en una página web para que el usuario lo instale por su cuenta.

**Uso.** El usuario entra a su rancho, elige la vaca por su arete, toma tres fotos traseras y recibe el BCS, que queda guardado en el historial de la vaca.

# 5. Condiciones de uso del modelo

| **Condición** | **Estado** |
|----|----|
| Pedir varias fotos de la misma vaca, al menos tres | Se cumple. La aplicación pide tres fotos y el servicio promedia las que pasan el detector |
| Rechazar las fotos sin grupa con confianza de al menos 0.25 | Se cumple. La aplicación avisa que la foto se rechazó y pide tomarla de nuevo |
| Indicar que el resultado es de apoyo y no un diagnóstico | Se cumple, con un aviso en la aplicación |

# 6. Monitoreo y medición de beneficios

El monitoreo del servicio y de la precisión se detalla en *Monitoring and maintenance plan* (`Deployment/Monitoring and maintenance plan.md`). En resumen, los beneficios se miden así:

| **Beneficio** | **Cómo se mide** | **Referencia** |
|----|----|----|
| Estimación cercana a la del veterinario | MAE por vaca y porcentaje de vacas dentro de ±0.25 y ±0.50, con las vacas que tengan calificación veterinaria | Validación cruzada: MAE de 0.196, 86 % y 98 %. Constante 3.00: MAE de 0.318 (*Evaluate Results*, sección 3) |
| Detección de vacas delgadas | Vacas con BCS de 2.75 o menos que activaron la alerta | 77 % con el sistema completo (*Evaluate Results*, sección 3) |
| Seguimiento por vaca | Número de vacas con historial y frecuencia de las evaluaciones | Sin referencia previa; se mide desde el inicio del uso |
| Fotos útiles | Porcentaje de fotos rechazadas por el detector | El detector encontró la grupa en las 331 fotos del dataset con cajas |

# 7. Compromisos con el socio formador

Con el socio formador se acordó lo siguiente:

1. Las aplicaciones no se publican en App Store ni en Play Store.
2. Si el proyecto continúa, el equipo se compromete a instalar las aplicaciones desde sus computadoras, con Xcode para iOS y Android Studio para Android.
3. El APK de Android quedará disponible en una página web, que está en construcción.
4. La infraestructura se queda como está mientras el proyecto sea una prueba de concepto: el backend en la capa gratuita de Railway y el servicio de inferencia en AWS Academy Learner Lab. Si se decide escalar el proyecto, la arquitectura se migrará fuera de Railway, por ejemplo a AWS, o a una cuenta del socio formador.
