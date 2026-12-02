<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Deployment documentation/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Deployment documentation</h1>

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

- **[Objetivo de negocio](#objetivo-de-negocio)**
- **[Arquitectura implementada](#arquitectura-implementada)**
- **[Proceso de despliegue realizado](#proceso-de-despliegue-realizado)**
  - [1. Separación del proyecto](#1-separación-del-proyecto)
  - [2. Base de datos y almacenamiento en Railway](#2-base-de-datos-y-almacenamiento-en-railway)
  - [3. Publicación del backend](#3-publicación-del-backend)
  - [4. Preparación del modelo para Lambda](#4-preparación-del-modelo-para-lambda)
  - [5. Publicación de la imagen en AWS](#5-publicación-de-la-imagen-en-aws)
  - [6. Creación y conexión de Lambda](#6-creación-y-conexión-de-lambda)
  - [7. Pruebas del despliegue](#7-pruebas-del-despliegue)
- **[Operación de una predicción](#operación-de-una-predicción)**
- **[Consideraciones de operación](#consideraciones-de-operación)**

---

# Objetivo de negocio

Estimar el Body Condition Score (BCS) en vacas Holstein del CAETEC con imágenes traseras capturadas en iPhone y guardar el historial de cada vaca por su arete. El resultado es una herramienta de apoyo y no sustituye la valoración veterinaria.

# Arquitectura implementada

| **Componente** | **Plataforma** | **Función** |
|----|----|----|
| Aplicación móvil | iOS y Android | Identifica al usuario, permite seleccionar la vaca y captura las fotografías. |
| Backend | Railway (capa gratuita) | Expone la API HTTPS, aplica permisos y coordina análisis, fotos y resultados. |
| Datos y archivos | Railway (capa gratuita) | PostgreSQL guarda los registros; el bucket privado guarda fotos y artefactos del modelo. |
| Inferencia BCS | AWS Lambda (AWS Academy Learner Lab) | Carga YOLO, DINOv2 y Ridge, procesa las imágenes y devuelve la estimación. |
| Imagen del servicio | Amazon ECR | Conserva la versión del contenedor que ejecuta Lambda. |

<img src="media/Deployment documentation/media/image2.png" style="width:6.78646in;height:3.43369in" />

# Proceso de despliegue realizado

## 1. Separación del proyecto

Se mantuvieron dos repositorios: uno para el backend Node.js y otro para el microservicio FastAPI. El backend quedó responsable de autenticación, datos y orquestación. El microservicio quedó responsable únicamente de la inferencia BCS. Se usó el flujo de ramas main, develop y feat para integrar los cambios antes de publicarlos.

## 2. Base de datos y almacenamiento en Railway

Se provisionó PostgreSQL para la información de usuarios, ranchos, vacas y análisis. Después se creó un bucket privado compatible con S3. El backend guarda allí las fotografías y registra en la base de datos las referencias necesarias para recuperarlas. El mismo bucket contiene los archivos del modelo bajo un prefijo separado.

## 3. Publicación del backend

El repositorio del backend se vinculó al servicio de Railway, que construye y ejecuta la aplicación. Se configuró su dominio HTTPS para que las apps móviles puedan alcanzarlo. Las conexiones a PostgreSQL y al bucket, junto con el secreto de los tokens de usuario, se establecieron mediante variables privadas del servicio.

## 4. Preparación del modelo para Lambda

Se empaquetó el código de FastAPI en una imagen Docker basada en Python para AWS Lambda. La imagen contiene dependencias, lógica de inferencia y un manifiesto de huellas digitales. Los cinco artefactos del pipeline YOLO, DINOv2 y Ridge se almacenaron de forma privada y se verifican por SHA-256 antes de cargar el modelo.

## 5. Publicación de la imagen en AWS

La imagen se construyó para la arquitectura compatible con Lambda y se subió al repositorio vacones-bcs de Amazon ECR en us-east-1. La versión preparada fue lambda-20261120-v2. Se corrigió el formato de publicación para que ECR entregara un manifiesto de imagen individual, apto para crear la función Lambda.

## 6. Creación y conexión de Lambda

Se creó la función vacones-bcs a partir de la imagen de ECR y se configuraron los parámetros de ejecución, acceso al bucket y ubicación de los artefactos. Se habilitó una dirección HTTPS de Lambda. El backend se configuró para invocarla con un token de servicio compartido; las aplicaciones móviles nunca necesitan llamar a Lambda directamente.

## 7. Pruebas del despliegue

Se comprobó que el backend respondiera con conexión a PostgreSQL y que Lambda cargara el modelo correctamente. La función devolvió estado ready mediante su dirección HTTPS el 20 de noviembre de 2026. La validación integral consiste en crear un análisis, subir tres fotos, obtener una estimación y guardar el resultado confirmado. Esta validación se hizo con la aplicación en 8 vacas que no se usaron para entrenar ni evaluar el modelo y que calificó el agrónomo. En varias de ellas la aplicación dio el mismo BCS; no se registraron las cifras (*Experience Documentation*, sección 2.1).

**Prueba en el CAETEC.** El sábado 28 de noviembre de 2026 el equipo visitó el CAETEC y usó la aplicación con vacas del hato. La aplicación funcionó como se esperaba. Una de las vacas fotografiadas estaba en el dataset del proyecto. La Dra. Guadalupe López Rendón, del CAETEC, comentó que esa vaca se había enfermado y había bajado de condición corporal, aunque no conocía su BCS exacto. La aplicación le dio un BCS menor que el que tenía registrado en el dataset. Es un solo caso y sin una calificación de referencia, así que no mide el error del modelo, pero el cambio va en la misma dirección que lo que observó la Dra. López Rendón.

# Operación de una predicción

El usuario elige una vaca registrada y toma tres fotografías. El backend crea el análisis, almacena las imágenes en el bucket y envía a Lambda solo el identificador del análisis y las referencias de esas imágenes. Lambda recupera las fotos, ejecuta YOLO para localizar la región de interés, usa DINOv2 para extraer características y aplica Ridge para calcular el BCS. El resultado vuelve al backend, que lo asocia al análisis. La respuesta incluye el BCS redondeado, el valor calibrado continuo y las fotos rechazadas con su motivo; si ninguna foto sirve, el BCS es nulo. La evaluación final se conserva cuando el usuario confirma que desea guardarla.

# Consideraciones de operación

Los pesos del modelo y las fotos permanecen fuera del repositorio y de la imagen Docker. Los secretos se administran en Railway y Lambda, nunca en la app. Un arranque nuevo de Lambda puede requerir descargar y verificar los artefactos antes de responder, por lo que la primera predicción puede tardar más que las siguientes.

AWS Academy Learner Lab es un entorno temporal. Durante las pruebas, al finalizar una sesión del laboratorio la predicción dejó de responder hasta que se restableció la configuración. Por ello, la disponibilidad permanente no debe asumirse a partir de una prueba aislada: después de reiniciar o terminar el laboratorio se debe repetir la comprobación completa.

Para publicar una nueva versión, primero se integra y prueba el cambio en el repositorio correspondiente. Railway despliega el backend desde su rama de integración; el microservicio requiere construir una nueva imagen, subirla a ECR, actualizar Lambda y repetir la prueba con fotografías reales.

**Instalación de las aplicaciones.** Las aplicaciones no se publican en App Store ni en Play Store, por acuerdo con el socio formador. Un integrante del equipo las instala desde su computadora: con Xcode en el iPhone del usuario y con Android Studio en el dispositivo Android. Además, el APK de Android quedará disponible en una página web. Cada versión nueva de una aplicación se instala de la misma forma o se publica como un APK nuevo (*Deployment Plan*, secciones 3 y 4).
