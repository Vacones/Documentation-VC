<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Reporte final — Socio Formador/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">


**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Experience Documentation</h1>

**Documentación de la experiencia del proyecto BCS**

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

- **[1. Objetivo del documento](#1-objetivo-del-documento)**
- **[2. Revisión del proyecto](#2-revisión-del-proyecto)**
  - [2.1 Qué salió bien](#21-qué-salió-bien)
  - [2.2 Qué salió mal](#22-qué-salió-mal)
  - [2.3 Qué hicimos bien](#23-qué-hicimos-bien)
  - [2.4 Qué necesitamos mejorar](#24-qué-necesitamos-mejorar)
- **[3. Experiencias importantes](#3-experiencias-importantes)**
  - [3.1 Trampas que encontramos](#31-trampas-que-encontramos)
  - [3.2 Enfoques engañosos](#32-enfoques-engañosos)
  - [3.3 Pistas para elegir la técnica en condiciones similares](#33-pistas-para-elegir-la-técnica-en-condiciones-similares)
- **[4. Retroalimentación de los involucrados](#4-retroalimentación-de-los-involucrados)**
  - [4.1 Profesor del curso](#41-profesor-del-curso)
  - [4.2 Agrónomo](#42-agrónomo)
  - [4.3 Socio formador y personal del CAETEC](#43-socio-formador-y-personal-del-caetec)
  - [4.4 Resumen de la retroalimentación](#44-resumen-de-la-retroalimentación)
- **[5. Resumen de la experiencia para proyectos futuros](#5-resumen-de-la-experiencia-para-proyectos-futuros)**
- **[6. Reflexiones individuales del equipo](#6-reflexiones-individuales-del-equipo)**
  - [Jacob Espejel Guiza](#jacob-espejel-guiza)
  - [Sebastian Osorio Arteaga](#sebastian-osorio-arteaga)
  - [Ximena Pérez Escalante](#ximena-pérez-escalante)
  - [Aron Cortez Villafuerte](#aron-cortez-villafuerte)
  - [Jose Eduardo Perez Abundiz](#jose-eduardo-perez-abundiz)
- **[Referencias](#referencias)**

---

# 1. Objetivo del documento

En este documento revisamos cómo se desarrolló el proyecto de estimación del Body Condition Score (BCS) de las vacas Holstein del CAETEC y dejamos por escrito las experiencias que pueden servir a proyectos parecidos \[1\]. El proyecto estima el BCS a partir de tres fotos traseras de cada vaca tomadas con un iPhone. El modelo final detecta la grupa con YOLO26n, la describe con DINOv2-S congelado \[2\] y estima el BCS con una regresión ridge \[3\] y una calibración lineal. El modelo corre en un servicio en la nube que usan las aplicaciones para Android e iOS, que guardan el historial de cada vaca por su arete.

Lo hacemos porque muchas decisiones del proyecto se tomaron con información incompleta y se corrigieron sobre la marcha. Lo que aprendimos al corregirlas se pierde si no se escribe. Primero respondemos qué salió bien, qué salió mal, qué hicimos bien y qué necesitamos mejorar. Después listamos las trampas, los enfoques engañosos y las pistas para elegir técnicas en condiciones similares. Al final resumimos la retroalimentación de los involucrados y dejamos un espacio para la reflexión de cada integrante.

# 2. Revisión del proyecto

## 2.1 Qué salió bien

El objetivo principal se cumplió. Medimos el sistema completo con validación cruzada por vaca sobre las 66 vacas calificadas por el equipo veterinario, con el detector buscando la grupa en cada foto, porque así funciona en la aplicación. El 98 % de las vacas queda dentro de ±0.50 puntos del BCS veterinario y el 86 % dentro de ±0.25, frente a las metas de 75 % y 50 %. El error medio por vaca (MAE) es de 0.196, contra 0.318 de una predicción constante de 3.00. Cuando el único hiperparámetro de la regresión se elige solo con las vacas de entrenamiento de cada grupo, el error sube a 0.205, y ningún criterio cambia.

La segunda visita al CAETEC, el 14 de octubre, nos dio la base del proyecto. En ella fotografiamos 77 vacas desde atrás, con la misma vista que usa la aplicación, y el equipo veterinario calificó a 69 de ellas a partir de esas fotos. Es la única fuente en la que la foto y el BCS corresponden al mismo animal y a la misma fecha. Después de la depuración quedaron 335 fotos de 66 vacas.

El detector que entrenamos encontró la grupa en las 331 fotos del dataset con cajas. En las 20 vacas cuyas fotos no vio al entrenar, el error del sistema completo fue de 0.206, casi igual al del modelo con las cajas dibujadas a mano. Esto nos dio confianza en que el paso automático no agrega error.

El despliegue resultó sencillo porque el modelo es ligero. La extracción de características tarda cerca de 0.12 segundos por foto en CPU, así que el servicio de inferencia no necesita GPU y cabe en las capas gratuitas de Railway y Amazon Web Services. Las aplicaciones piden tres fotos por análisis, igual que en la evaluación, y guardan cada resultado en el historial de la vaca.

Por último, probamos la aplicación con 8 vacas sin calificación veterinaria, que no se usaron para entrenar ni evaluar y que calificó el agrónomo que apoyó al equipo. En varias de ellas la aplicación dio exactamente el mismo BCS.

## 2.2 Qué salió mal

La primera visita al CAETEC no sirvió como dataset. Las fotos no tenían la cantidad, la calidad ni el encuadre necesarios, muchas no tenían el arete de la vaca asociado y las calificaciones estaban en una hoja escrita a mano. Tuvimos que rehacer el análisis de los datos cuando llegó la segunda visita, y las conclusiones quedaron repartidas entre dos momentos.

El plan de trabajo inicial solo cubría las dos primeras fases de CRISP-DM. Como no había una vista completa del proyecto, el modelado empezó sin un protocolo de evaluación común. Cada modelo se midió de otra forma, por foto o por vaca, en validación o en prueba, y no los pudimos comparar hasta el final. Para hacerlo tuvimos que volver a entrenar cuatro modelos con los mismos grupos de vacas.

Los tres primeros modelos no superaron a la constante 3.00 en su propia evaluación. El caso más claro fue ResNet18 con la foto completa, que tuvo un MAE por vaca de 0.150 en validación y de 0.450 en prueba, contra 0.325 de la constante. Su configuración se había ajustado con las mismas 10 vacas de validación y no generalizó a vacas nuevas.

Invertimos tiempo en datasets públicos que al final no usamos. Descargamos y organizamos más de 140 GB de tres conjuntos externos. Al probar el más parecido, el de Huang et al., agregar 3,000 de sus fotos empeoró el error en el CAETEC con cualquier peso. Sus veterinarios califican cerca de 0.8 puntos más alto, con otro rango y otro ángulo de cámara, así que el modelo aprendía una escala que no es la del CAETEC.

El manejo de los datos tuvo descuidos. Las fotos del iPhone guardan la ubicación GPS del establo y algunas muestran personas. La carpeta compartida de fotos llegó a estar abierta como editor para cualquiera con el enlace, y el repositorio público llegó a tener un archivo con los aretes reales de las vacas, que tuvimos que retirar.

Hubo una ligera escasez de vacas en los extremos de la escala. Solo 14 vacas tienen BCS de 2.50 o menos, 13 de 3.50 o más y una sola tiene 2.25. Por eso el modelo acerca sus estimaciones al centro. Entre 2.75 y 3.25 el error está entre 0.13 y 0.16, pero sube a 0.38 en 3.50.

En el despliegue, la versión actual de la aplicación muestra solo el BCS redondeado y no el rango de ±0.25 que fijamos como condición al aprobar el modelo. El servicio ya devuelve el valor continuo, así que el rango se puede agregar sin tocar el modelo. Tampoco registramos las cifras de la prueba con las 8 vacas del agrónomo, por lo que esa prueba es una comprobación inicial y no una medición del error.

## 2.3 Qué hicimos bien

Separamos siempre los datos por vaca. Las fotos de una misma vaca se parecen mucho, y si unas quedan en entrenamiento y otras en evaluación el modelo la reconoce y su error parece menor. Usar el arete como variable de agrupación y no como dato de entrada evitó esa fuga de información en todos los modelos.

Detectamos a tiempo que los criterios de éxito se cumplían sin mirar la foto. La mayoría de las vacas del CAETEC está entre 2.50 y 3.50, y la constante 3.00 deja 89 % de las vacas dentro de ±0.50 y 59 % dentro de ±0.25. Por eso agregamos un tercer criterio, que el error del modelo sea menor que el de la constante con un intervalo de confianza de 95 %. Sin esa comparación habríamos aprobado modelos que no aprendieron nada de la imagen.

Hicimos la preparación de los datos de forma trazable. Cada foto tiene su huella SHA-256 y un manifiesto la liga con su archivo original, su vaca y su BCS. Cada exclusión quedó documentada con su motivo y los originales no se modificaron. Esto nos permitió reconstruir los conteos cada vez que no cuadraban.

Recortamos la grupa antes de estimar el BCS. Con la foto completa ningún modelo superó a la constante en vacas nuevas, probablemente porque el fondo del corral distrae al modelo. El agrónomo definió qué región encierra la caja de la grupa y aprobó las anotaciones, así que el recorte sigue el mismo criterio que la evaluación visual del BCS.

Elegimos el modelo más sencillo que funcionó. Con 66 vacas, cualquier modelo con muchos parámetros entrenables se sobreajusta. DINOv2 se usa congelado y solo la regresión ridge aprende de nuestras vacas, con un único hiperparámetro. En la comparación con un mismo protocolo fue el mejor de los seis enfoques en todas las métricas.

Congelamos el modelo antes de desplegarlo. La configuración y los pesos quedaron en el repositorio con sus huellas SHA-256, y el servicio de inferencia se niega a arrancar si alguna no coincide. Así sabemos que la aplicación usa exactamente el modelo que evaluamos.

## 2.4 Qué necesitamos mejorar

Fijar desde el inicio un protocolo de evaluación y un conjunto de métricas comunes, incluida la comparación con una predicción constante. Con ese protocolo cada modelo nuevo se compara de forma justa en el momento en que se construye y no semanas después.

Definir un protocolo de captura antes de la primera visita, con el arete visible o registrado en cada foto, la vista trasera, la distancia, el encuadre y la luz. La primera visita se habría aprovechado y el análisis de los datos se habría hecho una sola vez.

Registrar la procedencia de cada calificación: quién la dio, en qué fecha y si es individual o de consenso. No sabemos cuántos veterinarios calificaron ni cuánto difieren entre sí. Siete vacas tenían dos registros separados por 0.25, lo que sugiere que esa variación existe. Sin medirla no sabemos qué parte del error de 0.20 es del modelo y qué parte es variación natural entre evaluadores.

Guardar en un lugar compartido los pesos, las configuraciones y las predicciones de cada modelo desde que se entrena. Perder el primer detector y tener que reentrenar los modelos para compararlos nos costó tiempo que pudimos usar en el despliegue.

# 3. Experiencias importantes

## 3.1 Trampas que encontramos

**Validaciones pequeñas.** Con 10 vacas de validación, una sola vaca mueve el acierto 10 puntos porcentuales. El modelo con la foto completa tuvo 100 % de sus vacas dentro de ±0.25 en validación y 40 % en prueba. Un buen resultado en un grupo tan pequeño no dice si el modelo generaliza, y por eso pasamos a validación cruzada repetida por vaca.

**La unidad de análisis.** Medir por foto o por vaca puede invertir la conclusión. En el modelo ordinal, sobre las 10 vacas de prueba, el modelo superó a la constante por vaca (0.300 contra 0.325) y perdió por foto (0.295 contra 0.272), porque una sola vaca aportaba 14 de las 56 fotos. Como el rancho califica animales, decidimos medir siempre por vaca.

**Fotos y aretes duplicados.** Seis fotos estaban registradas para dos vacas distintas, y cuatro más aparecían en la hoja de calificaciones con dos aretes y dos BCS diferentes. Si no se revisan, el modelo aprende con etiquetas contradictorias. Las excluimos de la supervisión del BCS.

**Índices de clase.** Dos copias de las mismas anotaciones tenían las clases vaca y grupa con índices invertidos. Un código que lee la clase por su número recorta la región equivocada sin dar error. Por eso el código lee la clase por su nombre.

**Cajas duplicadas del detector.** Un detector con buena precisión media dejaba fotos sin predicción, porque a veces encontraba dos grupas o dos vacas y el emparejamiento fallaba. Lo resolvimos tomando siempre la vaca de mayor confianza y, dentro de ella, la grupa de mayor confianza.

## 3.2 Enfoques engañosos

**Cumplir los umbrales no demuestra utilidad.** La constante 3.00 cumple los dos umbrales sin usar la imagen. Un modelo que solo cumple los umbrales puede no haber aprendido nada. La prueba de que aprendió es que supere a la constante en el error y en las métricas que valen cero para ella, como el QWK y el R².

**Un buen detector no garantiza un buen BCS.** El modelo de regresión con EfficientNet-B0 tenía un detector casi perfecto y aun así, en su propia evaluación, tuvo más error que la constante. Que la pérdida de entrenamiento baje o que la grupa se localice bien no dice nada sobre si el BCS es correcto.

**Más datos externos no siempre ayudan.** Miles de fotos de otro país parecían la solución a tener pocas vacas. Como sus veterinarios usan otra escala y otro ángulo, empeoraron el modelo. Antes de mezclar datasets hay que comprobar que la calificación significa lo mismo en ambos.

**Una salida más compleja no siempre es mejor.** Sobre las mismas características de DINOv2, una red de 128 neuronas con Label Distribution Learning empezaba a sobreajustarse en unas seis épocas. La regresión ridge, con un solo hiperparámetro, tuvo menor error (0.206 contra 0.244 antes de calibrar).

**Elegir y reportar con las mismas vacas.** Si la configuración se elige con las mismas vacas con las que se reporta el error, el resultado sale optimista \[4\]. En nuestro caso la diferencia fue pequeña (0.196 contra 0.205), pero en los primeros modelos la brecha entre el error con que se eligieron y el error en vacas nuevas llegó a 0.300.

## 3.3 Pistas para elegir la técnica en condiciones similares

Estas pistas aplican a proyectos que estiman una calificación visual de animales con pocas decenas de individuos calificados y fotos tomadas con celular.

Conviene empezar por una red preentrenada y congelada como extractor de características, con una salida lineal regularizada. Con pocos animales, ajustar las capas de la red o usar una salida con muchos parámetros se sobreajusta, mientras que una regresión ridge tiene un solo hiperparámetro y deja poco margen para acomodarse a las vacas de validación. En nuestro caso, DINOv2 congelado superó a EfficientNet-B0 y a ResNet18 ajustadas con nuestras fotos.

Conviene recortar la región anatómica que usa el experto antes de estimar. Un detector de objetos entrenado con pocas centenas de fotos anotadas basta para localizarla, y quita el fondo, que no tiene relación con la calificación.

Conviene evaluar por animal, con validación cruzada agrupada y repetida, y comparar siempre contra una predicción constante igual a la mediana. Con pocos animales, una sola partición fija engaña, y la constante revela si los criterios de éxito se pueden cumplir sin aprender de la imagen.

Conviene promediar varias fotos de cada animal y calibrar la salida. El promedio reduce la variación de una sola foto, y la calibración corrige en parte la tendencia de la regresión a acercar los extremos al centro. Como el error queda cerca de un paso de la escala, la aplicación debe mostrar un rango y no solo un número.

Antes de usar un dataset público hay que revisar su escala, su rango y el ángulo de la cámara. Si alguno difiere, es mejor no mezclarlo con los datos propios.

# 4. Retroalimentación de los involucrados

Recogimos la retroalimentación del profesor del curso, del agrónomo que apoyó al equipo y del socio formador. Cada uno vio una parte distinta del proyecto, así que sus comentarios se complementan.

## 4.1 Profesor del curso

En la retroalimentación del documento de evaluación, el profesor Benjamín Valdés Aguirre señaló tres puntos. No se entendía el párrafo que explicaba cómo comparamos los modelos, no quedaba claro por qué reportar tantas métricas si la decisión se centraba en el MAE y uno de los hallazgos no se entendía. Reescribimos la metodología paso a paso y agrupamos las métricas en cuatro preguntas: cuánto se equivoca el modelo, si cumple las metas, si aprendió de la foto y si detecta a las vacas delgadas. La lección para nosotros es que un documento técnico debe poder leerse sin conocer el trabajo que hay detrás.

## 4.2 Agrónomo

El agrónomo definió la regla para dibujar la caja de la grupa, aprobó las anotaciones y calificó las 8 vacas de la prueba de la aplicación. En varias de ellas la aplicación coincidió exactamente con su calificación. No registramos las cifras, así que de esta prueba solo podemos decir que el sistema se comporta de forma razonable con vacas nuevas.

## 4.3 Socio formador y personal del CAETEC

Al revisar la evaluación de los modelos, el socio formador pidió una sola tabla con todas las métricas de cada modelo, incluidos el F1 y el RMSE, y una gráfica del BCS predicho contra el real. También pidió una referencia de RMSE de 0.25 que concordara con la meta de ±0.25. Para responder volvimos a medir los seis modelos con el mismo protocolo. El modelo final fue el mejor en todas las métricas y el único con RMSE de 0.25.

*\[Pendiente. Resumen de la entrevista con el socio formador y el personal del CAETEC: si están satisfechos con el sistema, qué pudo hacerse mejor y qué apoyo adicional necesitan para usarlo.\]*

## 4.4 Resumen de la retroalimentación

*\[Pendiente de completar cuando esté la sección 4.3.\]*

Hasta ahora, la retroalimentación coincide en dos puntos. El primero es que los resultados deben explicarse de forma que cualquier lector pueda seguir el método. El segundo es que cada prueba con vacas nuevas debe quedar registrada con números.

# 5. Resumen de la experiencia para proyectos futuros

Estimamos el BCS de vacas Holstein a partir de fotos traseras con 66 vacas calificadas. El modelo que funcionó fue el más sencillo: un detector de la grupa, una red preentrenada y congelada y una regresión ridge calibrada, con un error medio de 0.20 puntos por vaca contra 0.32 de una predicción constante.

Lo que más nos costó no fue el modelo sino los datos y la forma de medir. Una primera visita sin protocolo de captura, etiquetas sin procedencia clara, una ligera escasez de vacas en los extremos y protocolos de evaluación distintos entre modelos retrasaron el proyecto más que cualquier decisión de arquitectura.

Para un proyecto similar recomendamos, en este orden, definir el protocolo de captura y de registro de etiquetas antes de ir al establo, fijar desde el inicio la evaluación por animal con validación cruzada y una línea base constante, probar primero un extractor congelado con una salida lineal y guardar cada artefacto con su huella desde el día en que se crea.

# 6. Reflexiones individuales del equipo

Cada integrante describe las fases y tareas en las que participó, qué aprendió y qué haría distinto.

## Jacob Espejel Guiza

*\[Reflexión individual pendiente.\]*

## Sebastian Osorio Arteaga

*\[Reflexión individual pendiente.\]*

## Ximena Pérez Escalante

*\[Reflexión individual pendiente.\]*

## Aron Cortez Villafuerte

Mi trabajo empezó en los datos. Después de la primera visita al CAETEC pensé que no íbamos a volver, así que pasé varios días buscando datasets públicos de BCS, descargándolos y revisando si servían. Ninguno sirvió para entrenar. Hoy sé que antes de descargar 140 GB hay que leer cómo calificaron los veterinarios y desde qué ángulo tomaron las fotos. Me habría ahorrado mucho tiempo.

En Data Preparation escribí Select Data, y ahí entendí cuánto pesa una sola decisión sobre las etiquetas. Siete vacas tenían dos calificaciones, dos vacas compartían fotos y otra aparecía con dos aretes. Cada caso parecía pequeño, pero cada uno cambiaba los conteos de todos los documentos que venían después.

De igual manera en Data Preparation se seleccionaron las imágenes que funcionaban para el modelo, se excluyeron del conjunto de datos y se documento todo en el reporte con los criterios de aceptación para las fotos

En Modeling trabajé el modelo ordinal con EfficientNet-B0 y CORAL, y después el modelo final con DINOv2 y regresión ridge. Entrené en mi computadora el detector de la grupa y volví a entrenar los modelos del equipo con los mismos grupos de vacas para poder compararlos. Lo que más me sorprendió fue que ganara el modelo más simple. Pasé semanas probando redes más grandes y al final una regresión lineal sobre características congeladas les ganó a todas. Con 66 vacas no había datos para algo más complicado.

También me tocó la parte que casi no se ve: limpiar el repositorio cuando encontramos un archivo con aretes reales, revisar la seguridad de las fotos y agregar a la aplicación de Android el flujo de primeros pasos.

Si empezara otra vez, haría dos cosas distintas. Fijaría desde la primera semana cómo íbamos a evaluar, por vaca y contra la constante 3.00, porque hacer la comparación al final nos costó casi un día entero de entrenamiento. Y llevaría a la primera visita una hoja para anotar el arete de cada vaca junto a sus fotos. Ahora parece obvio. En ese momento no lo era. Me quedo con un modelo que funciona mejor de lo que esperaba al inicio, y con la idea de que en un proyecto así los datos importan más que la arquitectura.

## Jose Eduardo Perez Abundiz

*\[Reflexión individual pendiente.\]*

# Referencias

\[1\] Chapman, P., Clinton, J., Kerber, R., Khabaza, T., Reinartz, T., Shearer, C. y Wirth, R. (2000). CRISP-DM 1.0: Step-by-step data mining guide. SPSS Inc.

\[2\] Oquab, M., Darcet, T., Moutakanni, T., et al. (2024). DINOv2: Learning Robust Visual Features without Supervision. Transactions on Machine Learning Research. https://arxiv.org/abs/2304.07193

\[3\] Hoerl, A. E. y Kennard, R. W. (1970). Ridge Regression: Biased Estimation for Nonorthogonal Problems. Technometrics, 12(1), 55-67.

\[4\] Cawley, G. C. y Talbot, N. L. C. (2010). On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation. Journal of Machine Learning Research, 11, 2079-2107.
