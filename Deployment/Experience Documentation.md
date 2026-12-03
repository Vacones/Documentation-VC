<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Experience Documentation/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Deployment**

<h1>Experience Documentation</h1>

*Documentación de la experiencia del proyecto BCS*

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
- **[4. Resumen de la experiencia para proyectos futuros](#4-resumen-de-la-experiencia-para-proyectos-futuros)**
- **[5. Reflexiones individuales del equipo](#5-reflexiones-individuales-del-equipo)**
  - [Jacob Espejel Guiza](#jacob-espejel-guiza)
  - [Sebastian Osorio Arteaga](#sebastian-osorio-arteaga)
  - [Ximena Pérez Escalante](#ximena-pérez-escalante)
  - [Aron Cortez Villafuerte](#aron-cortez-villafuerte)
  - [Jose Eduardo Perez Abundiz](#jose-eduardo-perez-abundiz)
- **[Referencias](#referencias)**

---

# 1. Objetivo del documento

En este documento revisamos cómo se desarrolló el proyecto de estimación del Body Condition Score (BCS) de las vacas Holstein del CAETEC y dejamos por escrito las experiencias que pueden servir a proyectos parecidos \[1\]. El proyecto estima el BCS a partir de tres fotos traseras de cada vaca tomadas con un iPhone. El modelo final detecta la grupa con YOLO26n, la describe con DINOv2-S congelado \[2\] y estima el BCS con una regresión ridge \[3\] y una calibración lineal. El modelo corre en un servicio en la nube que usan las aplicaciones para Android e iOS, que guardan el historial de cada vaca por su arete.

Lo hacemos porque muchas decisiones del proyecto se tomaron con información incompleta y se corrigieron sobre la marcha. Lo que aprendimos al corregirlas se pierde si no se escribe. Primero respondemos qué salió bien, qué salió mal, qué hicimos bien y qué necesitamos mejorar. Después listamos las trampas, los enfoques engañosos y las pistas para elegir técnicas en condiciones similares. Al final resumimos la experiencia para proyectos futuros y dejamos un espacio para la reflexión de cada integrante.

# 2. Revisión del proyecto

## 2.1 Qué salió bien

El objetivo principal se cumplió. Medimos el sistema completo con validación cruzada por vaca sobre las 66 vacas calificadas por el equipo veterinario, con el detector buscando la grupa en cada foto, porque así funciona en la aplicación. El 98 % de las vacas queda dentro de ±0.50 puntos del BCS veterinario y el 86 % dentro de ±0.25, frente a las metas de 75 % y 50 %. El error medio por vaca (MAE) es de 0.196, contra 0.318 de una predicción constante de 3.00. Cuando el único hiperparámetro de la regresión se elige solo con las vacas de entrenamiento de cada pliegue, el error sube a 0.205, y ningún criterio cambia.

La segunda visita al CAETEC, el 14 de octubre, nos dio la base del proyecto. En ella fotografiamos 77 vacas desde atrás, con la misma vista que usa la aplicación, y el equipo veterinario calificó a 69 de ellas a partir de esas fotos. Es la única fuente en la que la foto y el BCS corresponden al mismo animal y a la misma fecha. Después de la depuración quedaron 335 fotos de 66 vacas.

El detector que entrenamos encontró la grupa en las 331 fotos del dataset con cajas. En las 20 vacas cuyas fotos no vio al entrenar, el error del sistema completo fue de 0.206, casi igual al del modelo con las cajas dibujadas a mano. Esto nos dio confianza en que el paso automático no agrega error.

El despliegue resultó sencillo porque el modelo es ligero. La extracción de características tarda cerca de 0.12 segundos por foto en CPU, así que el servicio de inferencia no necesita GPU: corre en AWS Lambda dentro de AWS Academy Learner Lab, y el resto del sistema en la capa gratuita de Railway. Las aplicaciones piden tres fotos por análisis, igual que en la evaluación, y guardan cada resultado en el historial de la vaca.

Por último, probamos la aplicación con 8 vacas sin calificación veterinaria, que no se usaron para entrenar ni evaluar y que calificó el agrónomo que apoyó al equipo. En varias de ellas la aplicación dio exactamente el mismo BCS.

El sábado 28 de noviembre de 2026 visitamos el CAETEC y usamos la aplicación con vacas del hato. La aplicación funcionó como esperábamos. Una de las vacas fotografiadas estaba en nuestro dataset. La Dra. Guadalupe López Rendón, del CAETEC, nos comentó que esa vaca se había enfermado y había bajado de condición corporal, aunque no conocía su BCS exacto. La aplicación le dio un BCS menor que el que tenía registrado en el dataset. Es un solo caso y sin una calificación de referencia, así que no mide el error del modelo, pero el cambio va en la misma dirección que lo que observó la Dra. López Rendón.

## 2.2 Qué salió mal

La primera visita al CAETEC no sirvió como dataset. Las fotos no tenían la cantidad, la calidad ni el encuadre necesarios, muchas no tenían el arete de la vaca asociado y las calificaciones estaban en una hoja escrita a mano. Tuvimos que rehacer el análisis de los datos cuando llegó la segunda visita, y las conclusiones quedaron repartidas entre dos momentos.

El plan de trabajo inicial solo cubría las dos primeras fases de CRISP-DM. Como no había una vista completa del proyecto, el modelado empezó sin un protocolo de evaluación común. Cada modelo se midió de otra forma, por foto o por vaca, en validación o en prueba, y no los pudimos comparar hasta el final. Para hacerlo tuvimos que volver a entrenar cuatro modelos con los mismos pliegues.

Los tres primeros modelos no superaron a la constante 3.00 en su propia evaluación. El caso más claro fue ResNet18 con la foto completa, que tuvo un MAE por vaca de 0.150 en validación y de 0.450 en prueba, contra 0.325 de la constante. Su configuración se había ajustado con las mismas 10 vacas de validación y no generalizó a vacas nuevas.

Invertimos tiempo en datasets públicos que al final no usamos. Descargamos y organizamos más de 140 GB de tres conjuntos externos. Al probar el más parecido, el de Huang et al., agregar 3,000 de sus fotos empeoró el error en el CAETEC con cualquier peso. Sus veterinarios califican cerca de 0.8 puntos más alto, con otro rango y otro ángulo de cámara, así que el modelo aprendía una escala que no es la del CAETEC.

Hubo una ligera escasez de vacas en los extremos de la escala. Solo 14 vacas tienen BCS de 2.50 o menos, 13 de 3.50 o más y una sola tiene 2.25. Por eso el modelo acerca sus estimaciones al centro. Entre 2.75 y 3.25 el error está entre 0.13 y 0.16, pero sube a 0.38 en 3.50.

Durante las pruebas del despliegue, al terminar una sesión de AWS Academy Learner Lab la predicción dejó de responder hasta que se restableció la configuración. Como el laboratorio es temporal, después de cada sesión hay que repetir la prueba completa (*Deployment documentation*, «Consideraciones de operación»).

En el despliegue, la versión actual de la aplicación muestra solo el BCS redondeado y no el rango de ±0.25 que fijamos como condición al aprobar el modelo. El servicio ya devuelve el valor continuo, así que el rango se puede agregar sin tocar el modelo. Tampoco registramos las cifras de la prueba en línea con las 8 vacas del agrónomo ni las de la visita al CAETEC del 28 de noviembre, por lo que esas pruebas son una comprobación inicial y no una medición del error.

## 2.3 Qué hicimos bien

Separamos siempre los datos por vaca. Las fotos de una misma vaca se parecen mucho, y si unas quedan en entrenamiento y otras en evaluación el modelo la reconoce y su error parece menor. Usar el arete como variable de agrupación y no como dato de entrada evitó esa fuga de información en todos los modelos.

Detectamos a tiempo que los criterios de éxito se cumplían sin usar la imagen. La mayoría de las vacas del CAETEC está entre 2.50 y 3.50, y la constante 3.00 deja 89 % de las vacas dentro de ±0.50 y 59 % dentro de ±0.25. Por eso agregamos una comprobación adicional, que no forma parte de los criterios del MoU: que el error del modelo sea menor que el de la constante con un intervalo de confianza de 95 %. Sin esa comparación habríamos aprobado modelos que no aprendieron nada de la imagen.

Hicimos la preparación de los datos de forma trazable. Cada foto tiene su huella SHA-256 y un manifiesto la liga con su archivo original, su vaca y su BCS. Cada exclusión quedó documentada con su motivo y los originales no se modificaron. Esto nos permitió reconstruir los conteos cada vez que no cuadraban.

Recortamos la grupa antes de estimar el BCS. Con la foto completa ningún modelo superó a la constante en vacas nuevas, probablemente porque el fondo del corral distrae al modelo. El agrónomo definió qué región encierra la caja de la grupa y aprobó las anotaciones, así que el recorte sigue el mismo criterio que la evaluación visual del BCS.

Elegimos el modelo más sencillo que funcionó. Con 66 vacas, cualquier modelo con muchos parámetros entrenables se sobreajusta. DINOv2 se usa congelado y solo la regresión ridge aprende de nuestras vacas, con un único hiperparámetro. En la comparación con un mismo protocolo fue el mejor de los seis enfoques en todas las métricas.

Congelamos el modelo antes de desplegarlo. La configuración y los pesos quedaron en el repositorio con sus huellas SHA-256, y el servicio de inferencia se niega a arrancar si alguna no coincide. Así sabemos que la aplicación usa exactamente el modelo que evaluamos.

Acordamos con el socio formador cómo entregar las aplicaciones. Como el proyecto es una prueba de concepto, no las publicamos en tiendas: el equipo las instala con Xcode y Android Studio, y el APK de Android quedará en una página web. También preparamos un aviso de privacidad para la aplicación, que explica qué datos se guardan, dónde y para qué.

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

**Un servicio que responde no prueba el sistema completo.** La función de inferencia devolvía *ready* aunque eso solo demostraba que el modelo había cargado. Después de cada despliegue o reinicio del laboratorio hay que repetir la prueba completa: crear un análisis, subir tres fotos y obtener el BCS. Además, la primera predicción después de un arranque tarda más, porque el servicio descarga y verifica los pesos.

## 3.2 Enfoques engañosos

**Cumplir los umbrales no demuestra utilidad.** La constante 3.00 cumple los dos umbrales sin usar la imagen. Un modelo que solo cumple los umbrales puede no haber aprendido nada. La prueba de que aprendió es que supere a la constante en el error y en las métricas que valen cero para ella, como el QWK y el R².

**Un buen detector no garantiza un buen BCS.** El modelo de regresión con EfficientNet-B0 tenía un detector casi perfecto y aun así, en su propia evaluación, tuvo más error que la constante. Que la pérdida de entrenamiento baje o que la grupa se localice bien no dice nada sobre si el BCS es correcto.

**Más datos externos no siempre ayudan.** Miles de fotos de otro país parecían la solución a tener pocas vacas. Como sus veterinarios usan otra escala y otro ángulo, empeoraron el modelo. Antes de mezclar datasets hay que comprobar que la calificación significa lo mismo en ambos.

**Una salida más compleja no siempre es mejor.** Sobre las mismas características de DINOv2, una red de 128 neuronas con Label Distribution Learning empezaba a sobreajustarse en unas seis épocas. La regresión ridge, con un solo hiperparámetro, tuvo menor error (0.206 contra 0.244 antes de calibrar).

**Elegir y reportar con las mismas vacas.** Si la configuración se elige con las mismas vacas con las que se reporta el error, el resultado sale optimista \[4\]. En nuestro caso la diferencia fue pequeña (0.196 contra 0.205), pero en los primeros modelos la brecha entre el error con que se eligieron y el error en vacas nuevas llegó a 0.300.

## 3.3 Pistas para elegir la técnica en condiciones similares

Estas pistas aplican a proyectos que estiman una calificación visual de animales con pocas decenas de individuos calificados y fotos tomadas con celular.

Conviene empezar por una red preentrenada y congelada como extractor de características, con una regresión ridge encima. Con pocos animales, ajustar las capas de la red o usar una red con muchos parámetros sobre las características se sobreajusta, mientras que una regresión ridge tiene un solo hiperparámetro y deja poco margen para acomodarse a las vacas de validación. En nuestro caso, DINOv2 congelado superó a EfficientNet-B0 y a ResNet18 ajustadas con nuestras fotos.

Conviene recortar la región anatómica que usa el experto antes de estimar. Un detector de objetos entrenado con pocas centenas de fotos anotadas basta para localizarla, y quita el fondo, que no tiene relación con la calificación.

Conviene evaluar por animal, con validación cruzada agrupada y repetida, y comparar siempre contra una predicción constante igual a la mediana. Con pocos animales, una sola partición fija engaña, y la constante revela si los criterios de éxito se pueden cumplir sin aprender de la imagen.

Conviene promediar varias fotos de cada animal y calibrar la salida. El promedio reduce la variación de una sola foto, y la calibración corrige en parte la tendencia de la regresión a acercar los extremos al centro. Como el error queda cerca de un paso de la escala, la aplicación debe mostrar un rango y no solo un número.

Antes de usar un dataset público hay que revisar su escala, su rango y el ángulo de la cámara. Si alguno difiere, es mejor no mezclarlo con los datos propios.

Para una prueba de concepto con un solo socio, instalar las aplicaciones directamente (con Xcode, Android Studio o un APK) evita la revisión de las tiendas, pero hay que planear cómo llegan las actualizaciones y, en iOS, con qué cuenta de Apple se instalan.


# 4. Resumen de la experiencia para proyectos futuros

Estimamos el BCS de vacas Holstein a partir de fotos traseras con 66 vacas calificadas. El modelo que funcionó fue el más sencillo: un detector de la grupa, una red preentrenada y congelada y una regresión ridge calibrada, con un error medio de 0.20 puntos por vaca contra 0.32 de una predicción constante.

Lo que más nos costó no fue el modelo sino los datos y la forma de medir. Una primera visita sin protocolo de captura, etiquetas sin procedencia clara, una ligera escasez de vacas en los extremos y protocolos de evaluación distintos entre modelos retrasaron el proyecto más que cualquier decisión de arquitectura.

Para un proyecto similar recomendamos, en este orden, definir el protocolo de captura y de registro de etiquetas antes de ir al establo, fijar desde el inicio la evaluación por animal con validación cruzada y una línea base constante, probar primero un extractor congelado con una regresión ridge y guardar cada artefacto con su huella desde el día en que se crea.

# 5. Reflexiones individuales del equipo

Cada integrante describe las fases y tareas en las que participó, qué aprendió y qué haría distinto.

## Jacob Espejel Guiza

Durante el proyecto Vacones aprendí que desarrollar una solución de inteligencia artificial implica mucho más que entrenar un modelo. También requiere entender el problema, trabajar con datos confiables y conectar los resultados con una aplicación que pueda utilizarse en un contexto real. Trabajar con la estimación del BCS de las vacas del CAETEC me permitió comprender cómo las decisiones de cada fase afectan al resto del sistema y por qué es necesario revisar lo que hacemos conforme encontramos nueva información.

Mi participación en el desarrollo de Android y del backend me ayudó a ver el proyecto desde la perspectiva de quien utiliza la herramienta. No bastaba con obtener una predicción: también teníamos que permitir la captura de fotografías, comunicar la aplicación con los servicios y guardar los resultados para consultar el historial de cada vaca. Esto me enseñó la importancia de definir con claridad cómo se conectan los componentes y de probar el recorrido completo, porque una parte puede funcionar por separado y aun así presentar problemas al integrarse con las demás.

Otro aprendizaje importante fue entender que un buen resultado depende tanto de los datos y de la evaluación como de la técnica elegida. Durante el proyecto probamos diferentes enfoques y vimos que una arquitectura más compleja no necesariamente ofrecía mejores predicciones. También comprendí por qué era indispensable separar las fotografías por vaca y comparar los modelos con una predicción constante. Estas decisiones permiten distinguir entre un resultado que parece bueno y uno que realmente aporta información útil para animales nuevos.

El trabajo en equipo también me dejó aprendizajes sobre organización y comunicación. Los cambios en el modelo, los servicios o las aplicaciones podían afectar el trabajo de otros compañeros, por lo que era necesario compartir las decisiones y mantener la documentación actualizada. Si empezara nuevamente, propondría definir desde el inicio el flujo completo de la aplicación y realizar una integración básica desde las primeras semanas. Así podríamos identificar antes los problemas de conexión y dejar más tiempo para probar la herramienta en campo.

Me quedo con la experiencia de haber contribuido a transformar un problema del sector ganadero en una herramienta funcional, pero también con una visión más crítica de lo que significa entregar software con inteligencia artificial. El proyecto logró resultados favorables dentro de la evaluación realizada, aunque todavía requiere más datos y pruebas para conocer su desempeño en otras condiciones. Como futuro ingeniero de software, esta experiencia me enseñó a prestar atención tanto al funcionamiento técnico como a la utilidad de lo que construimos y a reconocer los límites de los resultados que presentamos.

## Sebastian Osorio Arteaga

En Business Understanding creo fue el documento en donde todos colaboramos en todas las partes, pero más en especifico, hice el plan del proyecto, la evaluación inicial de herramientas y técnicas, el One Page y el Memorandum of understanding. El MoU es un resumen de Business Understanding que le entregamos a Aurelio, nuestro socio formador, y que él firmó. Lo que no vi en ese momento fue que el plan solo cubría las dos primeras fases de CRISP-DM. Sin una vista completa del proyecto, las fases siguientes se planearon sobre la marcha.

Fui a todas las visitas al CAETEC. En la primera aprendí lo difícil que es tomar fotos útiles en un corral: las vacas se mueven, la luz cambia y, si no se anota el arete en el momento, después no hay forma de saber qué vaca es. A la segunda fuimos con más orden, y de ella salió el dataset, que mas adelante en la fase de Data Preparation escribí el documento de Dataset_nuevas, donde se describe ese conjunto de fotos.

En Modeling primero tomamos como referencia una constante que predice 3.00 para todas las vacas. Después hicimos un modelo de clasificación con ResNet18 sobre la foto completa. Luego recortamos la grupa con YOLO y probamos tres líneas en paralelo con EfficientNet-B0: clasificación, regresión y clasificación ordinal. Con lo que aprendimos de ellas llegamos a los modelos con DINOv2 y, al final, al modelo final, DINOv2 con regresión ridge, en esta fase o procedimiento aprendí que es bueno llevar ese orden: empezar por lo más simple y agregar complejidad poco a poco, porque así se entiende qué aporta cada cambio y observas como puedes ir mejorando los modelos que estés haciendo

De las tres líneas con cajas, yo trabajé la de regresión: YOLO26n localiza la grupa y EfficientNet-B0 estima el BCS como un valor continuo. Lo programé, escribí sus cuatro documentos y lo evalué. El detector localizaba la grupa casi sin errores y el error en validación era de 0.23, así que pensé que el modelo funcionaba. En la prueba con 10 vacas nuevas, el error del sistema completo subió a 0.58 por foto, contra 0.27 de la constante 3.00. Ahí aprendí que un buen detector y una pérdida que baja no dicen si el BCS es correcto, y que una partición de 10 vacas puede engañar. Después, en Evaluate Results, el mismo enfoque medido con validación cruzada por vaca sí superó a la constante (0.282 contra 0.318). La misma idea llevó a dos conclusiones distintas según cómo se midió, y por eso creo que el protocolo de evaluación importa tanto como el modelo.

En la fase de Evaluation escribí Review Process, pero antes de escribirlo le pedí retroalimentación al equipo sobre qué salió bien, qué salió mal y qué se pudo mejorar en cada fase, y con eso armé el documento. Para la aplicación hice las historias de usuario y la matriz de trazabilidad de requisitos (RTM) a partir del diseño que habían creado mis compañeros. Tuve que analizar cómo queriamos que funcionara cada parte de la aplicación para definir qué funcionalidades específicas teníamos que agregar. 

En la fase de Deployment escribí los dos reportes finales, el técnico y el del socio formador, y el equipo los revisó. 

El 28 de noviembre volví al CAETEC a probar la aplicación con vacas del rancho.

También estuve a cargo de revisar la documentación durante todo el proyecto. Cada vez que terminábamos una fase, revisaba sus documentos. Muchas veces, en la fase actual cambiábamos el enfoque o tomábamos una decisión que había que mencionar en los documentos anteriores. Entonces actualizaba tanto los documentos de la fase actual como los de las fases anteriores, para que fueran consistentes entre sí y tuvieran la información nueva.

Si empezara otra vez, haría varias cosas distintas, para empezar haría un plan que cubriera las seis fases desde la primera semana, aunque las últimas fueran aproximadas siento que da una big picture del proyecto importante para tomar en cuenta, también antes de la primera visita definiría el protocolo de captura o, por lo menos, lo ensayaría: aunque no tuviéramos las vacas de frente, un ensayo que simulara la captura nos habría preparado mejor, igualmente probaría un enfoque que nos sugirió Aurelio Guevara-Escobar, el socio formador: construir la aplicación desde el inicio y pedirle al personal del CAETEC que la descargara y la usara al calificar a las vacas, para entrenar el modelo con sus fotos y sus calificaciones. Con unas 5 capturas al día durante las 8 o 9 semanas que trabajamos, habríamos juntado entre 280 y 315 capturas. No sé si habría sido factible con el tiempo que teníamos, pero valdría la pena intentar este approach si alguien hace uno parecido.

<img src="media/Experience Documentation/plan_trabajo_sebastian_1.png" alt="Plan de trabajo: tareas de Business Understanding, Data Understanding y Big Data con Sebastian Osorio como responsable">

<img src="media/Experience Documentation/plan_trabajo_sebastian_2.png" alt="Plan de trabajo: tareas de Data Preparation, Modeling, Evaluation, Deployment y Aplicación con Sebastian Osorio como responsable">

## Ximena Pérez Escalante

_Business Understanding_

Trabajo colaborativo con todo el equipo para establecer los objetivos del negocio, criterios de éxito, etc. Redactar los documentos de manera colaborativa también.

_Data Understanding_

Ir por segunda vez al CAETEC para una nueva recolección de fotos

Data Quality Report

_Data Preparation_

Encargada de la parte de investigar cómo usar Roboflow para después guiar al equipo, realizar la exportación de las imágenes anotadas, anonimizar las fotos en las que salían personas y el reformatted data.

_Modeling_

Test Design del modelo con cajas, verificar documentación del modelo yolo con regresión, test design del modelo yolo con clasificación ordinal.

_Evaluation_

List of Possible Actions y Decision

_Deployment_

Deployment Plan, Diagrama de Paquetes iOS, ajustar el diseño inicial de stitch de la app, HU de iOS: 2,3,7,8,9,10. Ir al CAETEC por tercera vez para validar la app.

A lo largo del proyecto documenté las reuniones que se tuvieron con el SF.

Lo que haría diferente sería tener roles desde el inicio, ya que en este proyecto a pesar de tener la disciplina de sexto semestre, eso nos hizo querer llevar todo un poco menos estricto, pero eso pudo haber hecho las cosas un poco más sencillas. De igual manera hubiera mejorado las reuniones con el SF, para que fueran un poco más claras sobre nuestro avance, costo y valor total por etapa.

## Aron Cortez Villafuerte

Cuando empezamos creía que lo difícil iba a ser el modelo. Terminé el proyecto pensando lo contrario. Después de la primera visita al CAETEC estaba convencido de que no íbamos a volver, así que mientras escribía los primeros reportes de Data Understanding pasé días descargando datasets públicos de BCS, más de 140 GB, con la idea de que ahí estaba la solución a tener pocas vacas. Al final ninguno sirvió, cada uno calificaba con otra escala, tomaba las fotos desde otro ángulo o ni siquiera era ganado lechero. Muchos papers los usaban para problemas similares pero no iguales.

Algo parecido me pasó con las etiquetas cuando escribí Select Data. Decidir qué fotos entraban y cuáles no parecía una tarea de una tarde, pero había vacas con dos calificaciones, vacas que compartían fotos y una que aparecía con dos aretes. Cada caso era pequeño y cada uno movía los conteos de todos los documentos que venían después. Ahí empecé a entender que en un proyecto con 66 vacas una sola decisión sobre los datos pesa más que cualquier capa de la red.

El modelado lo confirmó. Trabajé el modelo ordinal con EfficientNet-B0 y después el modelo final con DINOv2, entrené en mi computadora el detector de la grupa porque no teníamos los pesos del primero, y pasé semanas probando redes cada vez más grandes. Ganó una regresión lineal sobre características congeladas. Me costó aceptarlo, pero con tan pocas vacas no había datos para algo más complicado.

Del trabajo en equipo aprendí que avanzar en paralelo rinde más cuando todos comparten desde el inicio la misma forma de medir. Probar varias ideas al mismo tiempo nos dejó explorar mucho en pocas semanas, pero solo pudimos elegir con confianza cuando comparamos todos los modelos con el mismo protocolo. También aprendí que explicar un resultado es parte del trabajo. Un documento técnico tiene que entenderse sin conocer todo lo que hay detrás, y escribir así me obligó a entender mejor mi propio método. Y entendí que entregar un sistema como este no termina en el modelo. Cuidar la privacidad de los datos, mantener limpio el repositorio y pensar en cómo alguien entra a la aplicación por primera vez también son parte de que la herramienta se pueda usar.

Si empezara otra vez, fijaría desde la primera semana cómo íbamos a medir, por vaca y contra la constante 3.00, y llevaría a la primera visita una hoja para anotar el arete de cada vaca junto a sus fotos. Ahora parece obvio. En ese momento no lo era. Me llevo un modelo que funciona mejor de lo que esperaba al inicio y la costumbre de preguntar primero por los datos y por la forma de medir antes de pensar en la arquitectura.

**Evidencias del plan de trabajo**

<img src="media/Experience%20Documentation/Act-Aron/Acts1.png" alt="Actividades de comprensión del negocio">

<img src="media/Experience%20Documentation/Act-Aron/Act2.png" alt="Actividades de recolección, exploración y limpieza de datos">

<img src="media/Experience%20Documentation/Act-Aron/Acts3.png" alt="Actividades de desarrollo y evaluación del modelo ordinal">

<img src="media/Experience%20Documentation/Act-Aron/Acts4.png" alt="Actividades de gestión de cuentas en Android">

## Jose Eduardo Perez Abundiz

Cuando empezó Vacones yo pensaba principalmente en hacer un modelo que pudiera estimar la condición corporal de una vaca a partir de fotografías. Conforme fuimos avanzando me di cuenta de que había mucho más detrás. Teníamos que entender el problema, conseguir datos que nos sirvieran y después pensar cómo llevar el modelo a una aplicación que alguien pudiera usar en el rancho.

Una de las cosas que más recuerdo son las visitas al CAETEC. La verdad estar dentro de los corrales y tan cerca de las vacas sí me hizo sentir incómodo. No estaba acostumbrado a ese ambiente y tenía que estar pendiente de cómo se movían los animales. Aun así sabía que necesitábamos las fotos para avanzar, así que seguí apoyando en la recolección junto con mi equipo. Para mí fue una experiencia que requirió valentía y me ayudó a salir de mi zona de confort.

Cuando nos pusimos a revisar las fotografías nos dimos cuenta de que no era tan sencillo como tomarlas y meterlas al modelo. Encontramos duplicados y dudas sobre qué imágenes correspondían a cada vaca o calificación. También apoyé etiquetando imágenes en Roboflow para colocar las cajas en las regiones de interés y a volver a procesar las fotografías. En un momento pensamos que ya teníamos listo el dataset, pero al revisarlo otra vez vimos que todavía había cosas por resolver. Ahí entendí que vale la pena regresar a los datos y revisarlos bien antes de seguir avanzando.

Trabajé en el modelo sin cajas con ResNet-18, desde la selección de la técnica hasta el entrenamiento y la evaluación. En validación obtuvimos un error medio de 0.150 por vaca, pero cuando lo probamos con otras vacas subió a 0.450. Al principio el resultado de validación se veía muy bien, pero la prueba nos mostró que el modelo todavía tenía dificultades. Eso me ayudó a entender que no basta con quedarse con el número que se ve mejor y que hay que revisar cómo responde el modelo con datos que no ha visto.

Aunque al final el equipo seleccionó otro modelo, trabajar con ResNet-18 me dejó mucho aprendizaje y nos sirvió como punto de comparación. Después entendí mejor por qué era importante separar las fotos por vaca y comparar todos los modelos bajo las mismas condiciones. También aprendí a usar una predicción constante como referencia para saber si el modelo realmente estaba aportando algo.

Antes de este proyecto yo no conocía CRISP-DM. Usar esta metodología me ayudó a entender cómo se relacionan las fases de un proyecto de datos y cómo podemos generar nuevo conocimiento a partir de los resultados y las dificultades. El plan de trabajo también nos ayudó a organizarnos, saber qué le tocaba a cada quien y dar seguimiento a lo que íbamos haciendo.

Las revisiones con nuestro socio formador, Aurelio, también nos ayudaron bastante. Él nos mencionaba cosas que nosotros no habíamos visto o que necesitábamos revisar mejor. Gracias a su retroalimentación pudimos ajustar partes del proyecto y entender mejor qué necesitaba la solución. Me di cuenta de que escuchar a alguien que conoce el problema desde otra perspectiva puede ayudarte a ver detalles que como equipo se te pasan.

En la aplicación iOS trabajé en funciones relacionadas con el inicio y cierre de sesión, el perfil y el registro y edición de vacas. También participé en los cambios del backend para registrar el peso y consultar la edad y los días de lactancia. Esa parte me permitió ver cómo todo el trabajo con los datos y el modelo se iba conectando con una aplicación. Además entendí que hasta un cambio como agregar el peso necesita revisarse con cuidado para que los demás datos y funciones sigan trabajando bien.

Si volviera a empezar el proyecto, me gustaría que desde el principio definiéramos mejor cómo tomar las fotos, cómo registrar las calificaciones y cómo evaluar todos los modelos. También creo que hubiera sido buena idea hacer una aplicación sencilla para recolectar las fotos y dársela a los colaboradores del CAETEC desde las primeras semanas. Quizás así ellos nos habrían podido ayudar a reunir más imágenes y calificaciones durante el proyecto, lo que nos habría dado más datos para entrenar y evaluar el modelo.

Me quedo con la satisfacción de haber formado parte de Vacones y de haber visto cómo una idea fue tomando forma hasta convertirse en una herramienta. Aprendí sobre inteligencia artificial y desarrollo de software. También aprendí a enfrentar algo que me daba incomodidad, a trabajar con mi equipo y a escuchar la retroalimentación para ir mejorando lo que hacíamos.


**Evidencias del plan de trabajo**

![Actividades de comprensión del negocio y los datos](media/Experience%20Documentation/evidencias-eduardo/plan-trabajo-01.png)

![Actividades de preparación de datos y selección del modelo sin cajas](media/Experience%20Documentation/evidencias-eduardo/plan-trabajo-02.png)

![Actividades de modelado, evaluación y aplicación iOS](media/Experience%20Documentation/evidencias-eduardo/plan-trabajo-03.png)

![Actividades de desarrollo de la aplicación iOS](media/Experience%20Documentation/evidencias-eduardo/plan-trabajo-04.png)

# Referencias

\[1\] Chapman, P., Clinton, J., Kerber, R., Khabaza, T., Reinartz, T., Shearer, C. y Wirth, R. (2000). CRISP-DM 1.0: Step-by-step data mining guide. SPSS Inc.

\[2\] Oquab, M., Darcet, T., Moutakanni, T., et al. (2024). DINOv2: Learning Robust Visual Features without Supervision. Transactions on Machine Learning Research. https://arxiv.org/abs/2304.07193

\[3\] Hoerl, A. E. y Kennard, R. W. (1970). Ridge Regression: Biased Estimation for Nonorthogonal Problems. Technometrics, 12(1), 55-67.

\[4\] Cawley, G. C. y Talbot, N. L. C. (2010). On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation. Journal of Machine Learning Research, 11, 2079-2107.
