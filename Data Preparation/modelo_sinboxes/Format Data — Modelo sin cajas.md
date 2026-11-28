<div align="center">

**INSTITUTO TECNOLÓGICO Y DE ESTUDIOS SUPERIORES DE MONTERREY**

<img src="media/Format Data — Modelo sin cajas/media/image1.png" alt="Logo del Tecnológico de Monterrey" width="170">

**ESCUELA DE INGENIERÍA Y CIENCIAS**<br>*Campus Querétaro (QRO)*

**Inteligencia artificial avanzada para la ciencia de datos**<br>*TC3009C.601*

**Data Preparation**

<h1>Format Data</h1>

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

- **[1. Objetivo](#1-objetivo)**
- **[2. Formato persistente de las imágenes](#2-formato-persistente-de-las-imágenes)**
- **[3. Organización y nomenclatura](#3-organización-y-nomenclatura)**
- **[4. Esquema del manifiesto](#4-esquema-del-manifiesto)**
- **[5. Entrada del modelo](#5-entrada-del-modelo)**
- **[6. Aumento de datos](#6-aumento-de-datos)**
- **[7. Etiquetas y salida](#7-etiquetas-y-salida)**
- **[8. Carga y muestreo](#8-carga-y-muestreo)**
- **[9. Validaciones de formato](#9-validaciones-de-formato)**
- **[10. Salida final](#10-salida-final)**

---

# 1. Objetivo

Documentar la representación final de imágenes, etiquetas y manifiestos utilizada por el clasificador BCS sin cajas. El formato busca reproducibilidad y evita recortar partes de la vaca antes de la inferencia.

# 2. Formato persistente de las imágenes

Los originales permanecen intactos. Las copias de trabajo se almacenan como JPEG RGB, con orientación corregida, calidad 95 y redimensionamiento proporcional hasta 1024 píxeles en el lado mayor.

# 3. Organización y nomenclatura

La organización lógica es conjunto/vaca_id/imagen_id.jpg, acompañada de un manifiesto por fotografía. Los nombres procesados se derivan de identificadores estables y la igualdad del contenido se comprueba mediante SHA-256.

vaca_id se usa únicamente para trazabilidad, agrupación, partición y agregación de resultados; no se entrega como característica al clasificador.

# 4. Esquema del manifiesto

- imagen_id: identificador del registro visual.

- vaca_id: identificador del animal para agrupación.

- archivo_original y ruta_original: procedencia de la fotografía.

- ruta_imagen: copia procesada que lee el modelo.

- dimensiones y sha256_original: controles técnicos y de unicidad.

- bcs: etiqueta externa vigente de la vaca.

- conjunto: ENTRENAMIENTO, VALIDACION o PRUEBA.

- estado y motivo: inclusión o exclusión documentada.

# 5. Entrada del modelo

Cada JPEG se transforma a 224 × 224 píxeles mediante letterbox: la fotografía se escala conservando su proporción y el espacio restante se completa con relleno. No se realiza un recorte central ni se estira la imagen.

Después se convierte a tensor y se normaliza con los valores utilizados por los pesos ImageNet de ResNet18.

# 6. Aumento de datos

Los aumentos se aplican únicamente al conjunto de entrenamiento. Se utiliza reflexión horizontal y ajustes leves de color. No se emplean giros verticales ni transformaciones que representen una vaca en una posición físicamente improbable.

Validación y prueba usan transformaciones deterministas. Ninguna variante aumentada se comparte entre particiones.

# 7. Etiquetas y salida

Las siete clases BCS se codifican en el orden 2.25, 2.50, 2.75, 3.00, 3.25, 3.50 y 3.75. El modelo produce siete puntuaciones y softmax genera una distribución por fotografía.

La predicción final no se toma directamente por imagen. Para cada vaca se promedian las probabilidades de todas sus fotografías y se selecciona la clase con mayor probabilidad promedio.

# 8. Carga y muestreo

Los cargadores utilizan lotes de 16 imágenes. Durante entrenamiento, cada imagen recibe un peso inverso al número de fotografías de su vaca para reducir el dominio de los animales con más capturas.

Validación y prueba conservan un orden determinista y se evalúan por vaca.

# 9. Validaciones de formato

- Existencia de cada archivo registrado.

- BCS incluido en las siete clases autorizadas.

- Una sola etiqueta BCS por vaca.

- Una sola partición por vaca.

- Ausencia de imágenes aprobadas fuera del manifiesto.

- Letterbox sin recorte y tamaño final de 224 × 224.

# 10. Salida final

El formato final contiene 335 imágenes de 66 vacas y un manifiesto fijo con 243 imágenes de entrenamiento, 36 de validación y 56 de prueba.

Format Data queda cerrado para el modelo sin cajas. Cualquier modificación futura deberá producir una nueva versión del dataset y no sustituir silenciosamente esta versión.
