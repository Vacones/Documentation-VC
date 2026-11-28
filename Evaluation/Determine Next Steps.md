<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Determine Next Steps/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Evaluation**

<h1>Determine Next Steps</h1>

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

- **[1. Lista de posibles acciones](#1-lista-de-posibles-acciones)**
  - [A1. Aprobar la versión 1.0 y pasar a la fase de despliegue.](#a1-aprobar-la-versión-10-y-pasar-a-la-fase-de-despliegue)
  - [A2. Continuar mejorando el modelo.](#a2-continuar-mejorando-el-modelo)
  - [A3. Entrenar el modelo con datasets externos.](#a3-entrenar-el-modelo-con-datasets-externos)
  - [A4. Regresar al modelo con la foto completa.](#a4-regresar-al-modelo-con-la-foto-completa)
  - [A5. Ampliar el conjunto de datos con más vacas etiquetadas.](#a5-ampliar-el-conjunto-de-datos-con-más-vacas-etiquetadas)
  - [A6. Iniciar un proyecto nuevo sobre BCS y producción.](#a6-iniciar-un-proyecto-nuevo-sobre-bcs-y-producción)
- **[2. Revisión de recursos restantes](#2-revisión-de-recursos-restantes)**
- **[3. Decisión](#3-decisión)**

---

# 1. Lista de posibles acciones

Con base en las actividades de la fase actual, *Evaluate Results* y *Review Process*, se presentan las posibles acciones para lo que queda de la metodología de CRISP-DM, correspondiente a la fase de despliegue. Por cada acción se describen las razones a favor y en contra de seleccionar.

## A1. Aprobar la versión 1.0 y pasar a la fase de despliegue. 

**A favor:** cumple los dos criterios de éxito del Memorandum of understanding (MoU) con margen y supera a la constante 3.00 y a todos los modelos del equipo con el mismo protocolo (*Evaluate Results*, Tabla 2), está congelado, es reproducible y la extracción de características tarda alrededor de 0.12 segundos por imagen en CPU.

**En contra:** es menos preciso en los extremos de la escala y todavía no se ha probado dentro de la aplicación.

## A2. Continuar mejorando el modelo. 

**A favor:** podría reducir el error en las vacas de 3.50 o más.

**En contra:** todas las variantes que se probaron quedaron iguales o peores, con 66 vacas no será posible distinguir mejoras considerables, mientras que seguir ajustando con las mismas vacas aumenta el riesgo de sobreajustar en la validación.

## A3. Entrenar el modelo con datasets externos. 

**A favor:** agregaría miles de fotos.

**En contra:** esto fue probado y empeoró el error con cualquier peso, porque la escala de BCS de los veterinarios y el ángulo de la cámara son distintos, por lo que implicaría hacer múltiples modificaciones o incluso la creación de un modelo distinto.

## A4. Regresar al modelo con la foto completa. 

**A favor:** no necesita detector.

**En contra:** en la prueba quedó peor que la constante, probablemente porque el fondo del corral distrae al modelo.

## A5. Ampliar el conjunto de datos con más vacas etiquetadas.

**A favor:** ampliaría el tamaño de muestra, de ser posible buscando capturar fotos de vacas con un BCS en ambos extremos. Esto mejoraría el desempeño en los extremos de la escala.

**En contra:** depende del acceso al CAETEC y del tiempo de captura y etiquetado por los veterinarios, que no es viable antes del fin del semestre para que se pueda acabar el proyecto en tiempo y forma.

## A6. Iniciar un proyecto nuevo sobre BCS y producción.

**A favor:** respondería las preguntas de negocio 1 a 4 sobre leche, producción y ganancias.

**En contra:** queda fuera del alcance del periodo AD-2026.

# 2. Revisión de recursos restantes

Quedan 2 semanas del periodo AD-2026. Con 5 integrantes y 20 horas de trabajo por integrante a la semana, el equipo dispone de 200 horas. Por otro lado, el acceso al CAETEC para nuevas capturas está sujeto a la respuesta de las autoridades correspondientes.

# 3. Decisión

Después de revisar la lista, el equipo decidió escoger la acción 1: Aprobar el modelo final versión 1.0 y pasar a la fase de despliegue.

Se ordenaron las acciones por lo que aportan al objetivo del MoU dentro del tiempo que queda: la acción 1 es la única que ya cumple los criterios y deja el tiempo restante para construir la aplicación, que es el entregable que falta. Las acciones 2, 3 y 4 ya se probaron y no mejoran el resultado. La acción 5 sería ideal pero no es viable y la acción 6 es valiosa, pero corresponde a otro proyecto que queda fuera del alcance establecido.

En la entrega se construirá un servicio que reciba las fotos de una vaca y devuelva el BCS. El prototipo para iOS asociará el resultado al ID de la vaca y guardará su historial.
