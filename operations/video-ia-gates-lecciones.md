# Lecciones de producir un video de IA con The Pipeline (caso «La gaviota»)

**Qué es esto:** lo que aprendimos haciendo un comercial completo (61 s, 24 shots) con **kie.ai** —
generación de imagen, video y audio— siguiendo los **10 gates** del manual *The Pipeline* (DYYHOANG).
Los números están **medidos con recibo**, no estimados. El caso vive en
`\\Polaris\Projects\Tiktok\hamaca\edits\52_gaviota\` (espejo local: `/root/gaviota/`).

---

## 1 · Tiempos: estirar es lo que hace que se vea natural

- El manual da una referencia de **1,77 s por shot** (30 shots en 53 s) y pide ráfagas de 1–2 s. Copiada
  literal, la película se lee **forzada**: con 2,08 s/shot Arturo la vio apresurada.
- **A ~3,0 s por shot se lee natural.** Regla que queda: **la referencia del manual es suelo, no objetivo**;
  ráfagas de 1,5–2,5 s, tomas largas de 4–6 s, y **estirar el cálculo** antes de escribir el prompt.
- Efecto secundario bueno: si una mitad queda a 3,0 s/shot y la otra a 2,2, **la película acelera sola**.
- **Los tiempos del render superan a los del shotlist.** El shotlist planifica; el render manda. Cuando se
  alarga una mitad, hay que reescribir la tabla *beats → runtime*.

## 2 · Audio: se genera con el clip (y en HappyWan no cuesta extra)

- El manual **da por hecho** que el clip trae audio: sus reparaciones dicen *«Keep: … style and audio,
  unchanged»* y *«Edit @CLIP audio only … Keep dialogue, lip sync, ambience and effects»*.
- Los modelos lo traen **encendido por defecto** (`generate_audio` en Seedance, `audio` en HappyWan).
  **Apagarlo es un error**: la columna AUDIO del shotlist es lo que el clip debe traer de ambiente y efectos.
- **Medido:** en HappyWan Prime a 480P **el audio no añade costo** — 30 s con audio = 408,0 créditos =
  30 × 13,6, idéntico a la versión muda (dos mediciones independientes).
- **El título NO se genera:** Gate 09 cierra con *«title composited by hand»*. El clip sale sin una letra
  (`NEVER: any text on screen`) y el nombre se compone en Canva, sobre una toma con **campo limpio para la letra**.

## 3 · Separar la música de los efectos: probado y barato

Los clips vuelven con **una sola pista** donde la música del modelo, el ambiente y los efectos están pegados.
La herramienta que funciona (probada en las dos mitades):

**`bytedance/seed-audio-1-5-audio-separation`** en kie → devuelve **tres pistas etiquetadas**:
`speaker` (voz) · `sfx` (**efectos y ambiente**) · `bgm` (música). Se conserva `sfx`, se tira `bgm`.

- **Precio: 9 créditos por minuto de pistas de salida** (se suman las tres). 30 s → 13,52 cr; 31 s → 13,97 cr.
- **La música era lo más fuerte de la mezcla** (−24,0 y −23,6 dB) contra el ambiente (−29,2 / −27,3).
- **Los efectos sobreviven:** el pico del original es −10,2 dB y el de la mezcla −11,6 dB (parte 1);
  −0,0 contra −0,3 dB (parte 2). En el espectrograma el manto continuo desaparece y quedan los impulsos.
- **No funciona:** Demucs/Spleeter/MDX/UVR (su «otros» es acompañamiento musical, no ambiente) ni los
  filtros de FFmpeg (música y efectos **comparten frecuencias y tiempo**).
- **Verificación obligatoria:** espectrograma antes/después + RMS por segundo + escuchar. Que devuelva una
  pista `sfx` no garantiza que el ambiente salga intacto.

## 4 · Música: el script y los dos motores

- **Un solo motivo, nueve disfraces.** El script (`MUSICA - La gaviota (script).md`) define **una melodía
  base de cinco notas** (grados 5-6-5-3-1, ritmo de paso cojo, 120 BPM) y la repite cambiando tempo, modo,
  instrumento y dinámica. Los dos motores **respetaron el motivo único**.
- **El audio manda sobre la partitura.** Midiendo el video real aparecieron tres hechos que ningún análisis
  «de oído» da: los **cinco golpes** (12,0 · 22,0 · 42,0 · 48,0 · 51,0 s), **un vacío de casi 3 s en
  0:38–0:41** (el salto en cámara lenta baja a **−74 dB** → la música es lo único que lo sostiene) y un
  final muy callado.
- **Precios medidos (misma pista, dos motores):**
  - **Suno por kie: 12,0 créditos por DOS variaciones** (61 s). Endpoint `POST /api/v1/jobs/createTask`,
    `model: ai-music-api/generate` **+ `input.model: "V6_1"`**.
  - **ElevenLabs Music: 762 créditos** de suscripción por una sola toma de 61 s (~**60× más caro**).
    `POST https://api.elevenlabs.io/v1/music` con `prompt`, `music_length_ms`, `force_instrumental: true`.
- **Elegir entre variaciones: gana la que coincide con la duración del corte.** La elegida fue la de
  61,22 s contra los 61,09 del video → entra completa, sin recortar ni estirar.

## 5 · Reglas de prompt que se ganaron a golpes

- **El bloque de estilo se pega verbatim** en todos los prompts; no se reescribe ni se «mejora».
- **La cámara se nombra en cada shot** (ángulo, altura, movimiento). Un shot sin cámara es una decisión que
  el modelo toma por ti, distinta en cada render.
- **El candado de vestuario pierde contra la acción.** Escribir `never shirtless` en CONSTRAINTS **no basta**
  si la acción implica desvestirse («se pone la ropa a tirones»): salió sin camisa igual. **Se arregla
  cambiando la ACCIÓN** (que duerma con camiseta y se ponga la camisa encima), no repitiendo el negativo.
- **El producto no se genera: se fotografía.** Un producto generado «parecido» es una devolución. El master
  sale de la **foto real** (recorte por relleno de inundación) y solo se genera la versión estilizada usando
  la foto como forma.
- **Los planos de manos y de producto son del humano.** El modelo deforma manos y etiquetas; esos shots se
  generan solo como *preview* para el ritmo y se reemplazan por metraje real en el montaje.
- **El prop del master del personaje no debe ser el producto**: si se hornea, el modelo lo repite «parecido»
  en todos los shots.

## 6 · Verificación: lo que hay que mirar SIEMPRE

1. **Tira de fotogramas** (1 por segundo, `ffmpeg -vf fps=1,tile`) — la secuencia completa de un golpe de vista.
2. **Tira de la franja SUPERIOR** (`crop=iw:260:0:0`) — es donde los modelos imprimen una **línea de texto
   borrosa** que la hoja de contacto completa **no muestra**.
3. **`ffprobe`**: resolución, fps, duración y pistas. Los clips de IA salen a **24 fps** y el proyecto monta a 30.
4. **Triple verificación antes de mandar a kie**: documentación + manual + lo que se manda, impresas.
5. **Manifiesto con el `taskId` guardado ANTES de sondear**; el sondeo corre de fondo.
6. **Trazar de vuelta:** los picos de los efectos, los niveles por segundo, la continuidad del audio.

**Y ojo con las comprobaciones propias:** dos veces una verificación «falló» y el error era **de la
comprobación**, no del prompt (una condición `índice > 0` cuando el primer bloque está en índice 0; contar
`SHOT` cuando el bloque de cámara también los nombra). Una comprobación que falla **se revisa antes de
culpar al artefacto**.

## 7 · Trampas de las APIs (todas pagadas con tiempo)

- **La subida de archivos de kie es gratis y borra a las 24 h** (`kieai.redpandaai.co/api/file-stream-upload`).
  Es el camino para darle a kie una URL que sí puede leer.
- **Una URL propia puede fallar por *user-agent*:** el FTP respondía 200 a `curl` y **403 a `python-urllib`**
  (WAF). No apostar a que el servicio externo pueda bajar tu archivo: súbelo a su API.
- **Suno:** el submodelo va **dentro de `input`** (`input.model`), y **`duration` solo lo aceptan
  V5_5/V6/V6_*/V6_1/V6_1_WILD** — con el modelo genérico devuelve **422**. Para bajar la pista usar
  **`audio_url`**; los `stream_audio_url` dan **403**.
- **ElevenLabs:** la clave vive en el **`.env` de `ttchop-server` en vps-projects** — se corre allí y
  **nunca se copia ni se imprime**. El gasto se mide leyendo `/v1/user/subscription` antes y después.
- **El formato de píxel decide si la plataforma acepta el archivo.** Una cadena con `xfade` puede devolver
  **4:4:4** (`yuv444p`) **aunque las entradas fijen `format=yuv420p`**; TikTok, Instagram y X solo aceptan
  **4:2:0**, y el rechazo es **silencioso** («couldn't decode»). Se fuerza en la **salida** (`-pix_fmt yuv420p
  -profile:v high -level 4.0`) y se comprueba con `ffprobe -show_entries stream=pix_fmt,profile` **en todas** las
  versiones que se entreguen.
- **No cortar música con silencios secos.** Automatizar huecos (bajar a −60 dB en un instante, subir +8 dB
  de golpe) **se oye como trabas**. Si el montaje necesita un hueco, va con **fundido**, no con un corte.
- **Este host no tiene `numpy`** y su `ffmpeg` no trae `aspectralstats`: el análisis de audio se hace con
  **`wave` + `struct` + `math`** (RMS y cruces por cero por segundo) — suficiente para medir energía,
  detectar el vacío del pico y **identificar una pista por su firma** (correlación 1,000 en el caso real).

## 8 · Costos medidos del caso (para presupuestar el siguiente)

| Concepto | Modelo | Costo |
|---|---|---|
| Imagen (masters, placas, hojas, producto) | GPT Image vía kie | ≈ 82 cr |
| Video parte 1 (30 s, 480P, con audio) | HappyWan `video-prime` | **408,0 cr** |
| Video parte 2 (31 s, 480P, con audio) | HappyWan `video-prime` | **421,6 cr** |
| Versiones superadas (19 s y 31 s mudas) | HappyWan | 680,0 cr |
| Separar música de efectos (61 s) | `seed-audio-1-5-audio-separation` | **27,49 cr** |
| Música (2 variaciones, 61 s) | Suno vía kie | **12,0 cr** |
| Música (1 toma, 61 s) | ElevenLabs Music | **762 cr** (suscripción) |

**Regla de oro del presupuesto: 13,6 créditos por segundo de video a 480P**, con audio incluido. Lo caro es
**volver a tirar el video**; lo barato es todo lo demás (audio, música, separación).

## 9 · Rótulos sobre el video (título, marca de agua, lámina de cierre)

- **Se componen en HTML y se capturan con el navegador**, no con ffmpeg `drawtext`: así la tipografía y el
  color son exactos y se rehacen en segundos. Para transparencia real: fondo `transparent` **y**
  `Emulation.setDefaultBackgroundColorOverride` con alfa 0, más el tamaño del video y `Page.captureScreenshot`.
- **⚠️ Trampa de ffmpeg que cuesta un render silencioso:** una imagen como entrada es **un fotograma con PTS 0**,
  así que `overlay=enable`, `fade=st=…` y `xfade` **nunca se activan y no dan error** — el video sale sin el
  rótulo y parece que funcionó. Se arregla con **`-loop 1`**.
- **El rótulo de presentación** (logo + «@usuario presents») entra con fundido y **desaparece antes del corte**
  (en el caso: 0:06,05 → 0:08,20, 0,3 s antes del cambio de shot). Se coloca en la **zona limpia** del shot,
  buscada con los fotogramas delante.
- **Logo circular** desde una imagen rectangular: cuadrado centrado + máscara `geq`/`hypot`.
- **Marca de agua móvil** (seguridad de autoría): el texto salta de posición cada X–Y segundos; disimulada pero
  legible (17–22 px en 854×480, blanco al 45–66 % con sombra). Dos implementaciones: PNGs concatenados con
  `qtrle`, o una pasada de `drawtext` con expresión de tiempo leída de `-filter_script:v`.
- **⚠️ El cgroup del worker mata los renders grandes:** el OOM killer corta ffmpeg sin mensaje (`Killed`, 137)
  y un render que ayer funcionó hoy falla. **Trocear** (render por segmentos + concatenar) y bajar hilos
  (`-threads 2 -filter_threads 1 -preset veryfast`).

## 10 · El kit reutilizable

- `gen_kie.py` — generación de imagen con la clave leída de `/root/.config/kie/key` (los procesos de fondo
  **no heredan** las variables de entorno).
- `mezclar.py <dir_stems> <video> <salida>` — mezcla `speaker`+`sfx` y las pega al video.
- `editar_musica_simple.py <musica> <salida>` — pega una pista **sin edición** (música tal cual + bed de
  efectos, con limitador para que la suma no sature).
- `poll_stems.py` / `poll_musica.py` — sondeo de tareas de kie con descarga de resultados.
- `poll_*.py` + manifiestos: **el `taskId` se guarda antes de sondear**, siempre.


---

**Estado del caso y pendientes con el comando exacto:** `52_gaviota\ESTADO - La gaviota.md` (en el NAS y en el
espejo local `/root/gaviota/`). Ahí está el índice de todos los assets, los créditos gastados y lo que falta.

---

## 11 · Caso 53 («Gaviota Liveaction», foto-real de acción) — lecciones nuevas

- **Un error de continuidad de un clip generado se ARREGLA CORTANDO, no re-generando.** En «La gaviota» la
  gaviota soltaba la rasuradora y la pieza se teletransportaba de vuelta al pico. Se localizaron los cuadros
  exactos (35,00 sujeta · 35,25 pico vacío · 35,75 suelta en el aire · 36,00 otra vez firme) y el shot se
  recortó para arrancar donde ya la lleva. **Cuesta 0 créditos** y se ve mejor que el clip original.
- **El corte se localiza midiendo:** detección de escena (`select='gt(scene,0.1..0.25)',showinfo`) para los
  límites del plano, y tiras de fotogramas **con el tiempo quemado** para el instante exacto. Después el
  usuario nombra el corte sobre una numeración acordada (`A10`, `B06`) — para eso se le mandan **cuadros
  etiquetados**, 10 del final del primer shot y 10 del inicio del segundo.
- **Al cortar trozos de una película, rearmarla en UNA SOLA PASADA** (`trim` + `concat` en el mismo comando):
  los empalmes hechos con `-c copy` sobre pedazos cortados mid-GOP dejan cuadros sin referencia y se ve un
  parpadeo o un micro-congelamiento **que no da error en ninguna parte**.
- **La marca de agua móvil por la vía del `.mov` RGBA la mata el OOM killer** (60 s de RGBA son gigabytes).
  La vía que funciona en este host es **una sola pasada de `drawtext` leída de `-filter_script:v`** con las
  posiciones como `enable='between(t,a,b)'` por tramo: 16 tramos en **11 segundos**.
- **El rótulo de presentación va donde el usuario dice, y su texto se confirma.** El de este caso acabó sobre
  el **shot del producto** (segundo 7) y con el texto **japonés + « / » + inglés** (`@hamaca.shop 提供 /
  presents`): el `提供` es la fórmula de credenciales japonesa.
- **La música generada viene ~9 dB por encima del bed** (medido: −15,3/−16,1 contra −24,2 dB). Ajustarla es
  **un solo número**; si el usuario la quiere «más arriba», se sube y se comprueba que **los golpes que no se
  negocian** sigan por encima de la media de picos por segundo.
- **ttchop3: la media suelta en Storage NO se ve en la app.** El orden es **primero la publicación (su id),
  después los archivos**, cada módulo en su carpeta (`media/imagenes/`, `media/musica/`, `media/poster/`…) y la
  URL con el **`downloadTokens` que devuelve el objeto** (inventarlo da 403). Se verifica con `GET` + `Range`
  (206 = sirve; un `HEAD` da 403 incluso en las buenas).
- **La lámina de CTA en un corto foto-real se apoya en una placa de la propia película** (apagada + velo
  pizarra + grano + viñeta) en vez de un degradado pintado: así el cierre se lee como del mismo mundo.
