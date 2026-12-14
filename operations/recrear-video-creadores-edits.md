---
title: Recrear un video de creador (tiktok/hamaca/edits)
created: 2026-11-01
updated: 2026-12-10
type: runbook
tags: [runbook, almacen, red, tailscale, pipeline]
status: active
confidence: high
related: [estudio-creadores-fuentes-datos, acceso-nas-polaris, ttchop-raw-asset-manual-edit, ttchop-video-generation]
---

> **ARCHIVO GRANDE (~123 KB): NO lo leas completo — se lee por TRAMOS con `offset`.**
> Índice (una línea por sección + su nº de línea): `operations/recrear-video-creadores-edits.indice.md`.
> Flujo: `read_file` del índice → abrir solo el tramo que necesites con
> `read_file path="operations/recrear-video-creadores-edits.md" offset=<L>`.
> Si editas este archivo, **regenera el índice** (no lo edites a mano):
> `python3 scripts/indice-md.py operations/recrear-video-creadores-edits.md --max-level 3 --out operations/recrear-video-creadores-edits.indice.md`.
> (Este archivo fue el más caro del repo: ~88 lecturas completas ≈ 11 MB de contexto.)

> **Vía / punto de entrada:** [[ttchop-video-paths]] — cuál de las vías usar y qué comparten.

# Recrear un video de creador (tiktok/hamaca/edits)

Procedimiento repetible para **recrear un video de Asu/Sora**: partir del video de
referencia, sacar su guion y su desglose audiovisual, escribir una variación del guion,
generar los audios y montar el video con el pipeline de `ttchop-server`.
Caso verificado de punta a punta: `01_squishy01` (2026-11-01). Ver también
[[estudio-creadores-fuentes-datos]], [[acceso-nas-polaris]] y
[[ttchop-raw-asset-manual-edit]].

**Publicación:** ttchop_robot termina al crear, verificar y entregar los archivos (NAS/chat) y, si corresponde, el título; nunca publica el video en TikTok, aunque Arturo haya aprobado el archivo o dado autorización excepcional. Arturo siempre publica manualmente. Registra «entregado»/«guardado» y solo «publicado» si Arturo confirma que él mismo lo publicó. Publicar la lista HTML/GIFs de revisión por FTPS cuando se solicita sí está permitido y no es publicación en TikTok.

## Estructura de carpetas en el NAS

`\\Polaris\Projects\Tiktok\hamaca\edits\<NN_nombre>\`

- `input/` — el video de referencia (p. ej. `snaptik_<id>_v3.mp4`) **y** los entregables del
  análisis (transcript + desgloses), más la lista de shots (`<NN_nombre>_shots.html` + `shots/` con
  los GIFs) cuando se preparó la grabación.
- **Original del desmenuzado:** antes de recrear, busca el MP4 exacto en `input/`, fuera de `recordings/`. Si falta, recupéralo desde el insumo del desmenuzado (workspace/manifiesto o adjunto original), no desde GIFs ni desde un montaje. Copia el MP4 sin transcodificar ni sobrescribir, y verifica tamaño y SHA-256 por lectura de vuelta desde el NAS. No confundir este respaldo de la referencia con subir los montajes finales.
- `assets/audio/` — los audios generados (TTS), por línea y unidos.
- `assets/video/` — el material propio (clips grabados por Arturo).
- Raíz de la carpeta — el montaje final (`<NN_nombre>_edit*.mp4`), la portada
  (`<NN_nombre>_cover.png`), el **frame del thumbnail** (`<NN_nombre>_endcard_frame.png`) y los
  artefactos reproducibles: `<NN_nombre>_props.json` y `<NN_nombre>_recipe_matched.json`.

## Herramienta y artefactos de referencia

- **Toolkit versionado:** `ttchop-server/scripts/creators/` (rama del repo: **`master`**, que es su
  rama por defecto) — `build_recipe_from_plan.py` (receta desde un plan duración→clip, mide las
  duraciones con `ffprobe`), `measure_caption_style.py` (mide la banda del caption del creador),
  `extract_clip_frames.sh` (un frame por clip para la hoja de contacto) y `nas/{put,get,list_dir}.py`
  (SMB al NAS con credenciales validadas y hash de vuelta). El `README.md` de esa carpeta dice qué
  corre en qué host; los helpers SMB corren en **vps-tools** con el venv
  `/root/.venvs/nas-smb/bin/python` (trae `smbclient` — probado en vivo contra el NAS:
  `list_dir` y `get` funcionan y el hash bajado coincide). Usarlos en vez de reescribirlos.
  Verificado: `build_recipe_from_plan.py` **reproduce exactamente** el recetario del caso
  `01_squishy01` (los 17 clips con sus `trimStart`/`trimEnd`, delta 0).
- **Ejemplos reales por caso** (en la raíz de la carpeta del caso, en el NAS): `<NN_nombre>_props.json`
  (props completos de la composición `caption-overlay`) y `<NN_nombre>_recipe_matched.json` (recetario
  del montaje emparejado, plano↔clip). Copiarlos como plantilla para el video siguiente.
- **Toolkit de la lista de shots (para grabar):** `ttchop-server/scripts/creators/shotlist/` —
  transcripción del caso, cortes + frames, GIFs por shot, HTML y publicación por FTPS; con
  `shotlist.example.json` como plantilla real. Procedimiento en **§3b**.

## 0. Dónde corre cada cosa (infra)

- **Transcripción + frames de inspección:** en la PC `PumaDeskAsus` (tiene faster-whisper con
  GPU). Los medios no se copian al VPS.
- **Montaje:** en `vps-projects` con `ttchop-server`. Ese host **no** tiene credenciales del NAS,
  así que se monta el share (abajo).
- Crear el montaje una sola vez y reutilizarlo; el paso 5 lo documenta.

### Montar el NAS en vps-projects (una vez; read-only)

`ttchop-server` corre en `vps-projects`, que hoy no tenía cliente CIFS ni credenciales del NAS.
Consecuencia: para renderizar clips del NAS sin descargarlos hay que montar el share.

```bash
# 1) cliente
apt-get install -y cifs-utils

# 2) credenciales: pasar user/pass de /root/.config/pumassh/polaris.json (vps-tools)
#    por stdin de SSH cifrado a un archivo 600 en vps-projects. Nunca imprimirlas.
#    (en vps-tools) python3 -c "...print('username=…'); print('password=…')" | ssh … "umask 077; cat > /root/.smb-polaris.cred"

# 3) montaje
mount -t cifs //100.91.254.118/Projects /mnt/polaris \
  -o credentials=/root/.smb-polaris.cred,ro,vers=3.0,seal,uid=0,gid=0,noserverino
```

- **No usar `iocharset=utf8`**: falta el módulo `nls_utf8` y el mount falla con *error 79*
  (“Can not access a needed shared library”). Sin ese flag monta bien.
- TCP/445 del NAS ya responde desde vps-projects y el kernel 6.8 sí trae CIFS.
- Verificar leyendo un archivo y comparando su SHA-256 con una copia conocida.

## 1. Transcribir el audio del video de referencia (en la PC)

Se reutiliza el entorno del estudio de creadores: venv `D:\staging\hermes-transcription\venv`,
modelo `faster-whisper small` en `…\model`, `language=ja`, `beam_size=5`, `vad_filter=True`,
`device=cuda`. Las credenciales del NAS viajan por **stdin cifrado** y el script las lee con
`sys.stdin.read()` (con `readline()` falla porque el JSON es multilínea).

- Salida: transcript plano + segmentos con `start/end` (los tiempos del ASR son la base de todo
  lo que sigue).
- **Conservar el texto dudoso tal cual** y marcar los avisos de ASR; no corregir en silencio.
- Duración del audio de referencia = la referencia para ritmo (en `01_squishy01`: 25.82 s).

## 2. Desglose del original: script · recordings · video editing

Mismo formato que el estudio (ver [[estudio-creadores-fuentes-datos]] y el workspace
`creator-recording-editing` de Developer):

1. **Cortes candidatos:** detección de cambio de contenido
   (`ffmpeg -vf "select=gt(scene\,0.27),showinfo"`) → intervalos con sus duraciones.
   Son candidatos automáticos, **no** una EDL confirmada.
2. **Script:** movimientos por línea (hook, problem/desire, product introduction,
   feature→benefit, experience/proof, offer/urgency, closing/CTA) + avisos de ASR.
   Lo que se afirma en el audio (precios, descuentos, stock, “lo compré N veces”) son **claims
   del habla, no hechos verificados**.
3. **Recordings** por intervalo: `Shot`, `Angle`, `Camera Movement`, `DOF`, `Description`.
4. **Video editing** por intervalo: `Duration`, `Sequence`, `Post Movement`, `Video Speed`,
   `Subtitles`, `Headlines`, `Placement`, `Graphics/Images`, `Transitions`.
5. Si no es medible, se marca `NOT_ASSESSABLE`/`UNKNOWN` (velocidad y zoom digital casi siempre
   lo son). Muestrear 2 fps basta para clasificar y deja evidencia (frame + tiempo).
6. **Entrega del desmenuzado (regla de Arturo, 2026-11-29): la pieza se PUBLICA y se le manda el LINK.**
   Si Arturo encarga desmenuzar un video público, el encargo incluye esta entrega; no se pide otro OK.
   Respeta cualquier instrucción de no publicar. Esta regla no cubre material privado, el MP4 fuente ni publicaciones en TikTok.
   No termina en el chat: se sube la lista de shots a `creators-research/<caso>/` por FTPS (con sus GIF),
   se refresca el Dashboard Central y **se le manda el link directo** del caso en el mensaje de entrega.
   Sin el link, la entrega está incompleta.

## 3. Escribir la variación del guion

### 3a. Idioma de salida y tratamiento de la referencia

**Idioma predeterminado de salida para todos los videos: japonés.** Solo usa otro
idioma si Arturo lo pide explícitamente. El idioma hablado en la referencia, el
país aparente del creador y el idioma de las grabaciones propias **no cambian**
este valor predeterminado. Primero transcribe la referencia en su idioma real;
después escribe el guion final en japonés y añade traducción al español para
revisión. Si Arturo especifica otro idioma, todo el guion/voz y los textos
visibles siguen ese idioma, salvo que pida una combinación distinta.

- **Referencia en español:** se puede conservar/clonar su estructura, beats y orden, pero el
  guion de salida se traduce/adapta al japonés; no se conserva el español salvo petición expresa.
  **El guion se deja CASI LITERAL** (regla de Arturo, 2026-12-08): se conserva la redacción casi
  palabra por palabra; lo **único** que cambia es lo mínimo para que tenga sentido con el producto
  propio (por ejemplo, una característica que el producto no tiene se sustituye por la que sí
  respalda su ficha). No es una reescritura ni una variación: es el mismo guion, traducido.
- **Referencia en japonés:** se varía la redacción para que el resultado sea propio, conservando
  la estructura y ajustando el orden cuando haga falta.

El idioma de la referencia determina el idioma de la transcripción, **no** el de la salida. Casos
`18_shaver`, `19_dualshaver` y `20_dualshaver` confirman el precedente: referencias con audio en
español (en 19/20) terminaron en japonés. La regla anterior que mandaba clonar referencias mexicanas
en español era incorrecta y queda reemplazada por esta.

- Una línea por idea, en japonés, con traducción al español para revisión.
- Sustituir lo que no se puede sostener: quitar testimonios personales no verificados
  (p. ej. “lo compré 4 veces”) y **no inventar porcentajes de descuento** — dejar la oferta
  genérica (“muy buena oferta”) o usar el % real de la campaña vigente.

## 3c. Entregar el guion: el original al lado del propuesto (regla de Arturo, 2026-12-06)

Cuando se le manda un guion a Arturo, va **con el original al lado del propuesto**, comparado
**enunciado por enunciado** (una línea del guion a la vez). Palabras suyas: *«cuando me mandes
un guion debe de venir el original a un lado del propuesto slide por slide o enunciado por
enunciado en el caso de los videos»*.

```
Enunciado 1
ORIGINAL:  <línea del molde, tal cual>
PROPUESTO: <nuestra línea>
```

Mandar solo el propuesto, o solo el propuesto con la nota del porcentaje de cercanía, **no**
es la entrega.

**Los dos lados van en ESPAÑOL** (regla de Arturo, 2026-12-08). Arturo **no lee japonés**: el
`ORIGINAL` **y** el `PROPUESTO` se le muestran **en español**, aunque el idioma de producción del
video sea el japonés. El japonés es **solo texto de producción** (el guion final que se sintetiza y
monta): no es la versión que él revisa ni se le manda como propuesta. Lo que él aprueba es la
propuesta en español; la traducción japonesa se hace **después** de su visto bueno. Si el canal es JP
y la referencia es mexicana, primero se le presenta la adaptación en español y solo entonces se
traduce.

## 3b. Lista de shots para grabar (HTML con GIFs)

Cuando hay que **grabar material propio**, antes del montaje se produce una **lista de shots**: un
recorte animado del original por cada intervalo, con qué grabar y cuánto debe durar. Se publica como
HTML para consultarlo desde el celular durante la grabación. Resultado real de `02_blanket`: 25
tomas · 26.6 s · 6 grupos · ~4 MB de GIFs.

Herramientas: `ttchop-server/scripts/creators/shotlist/` (con `shotlist.example.json` como plantilla
real del caso `02_blanket`).

1. **Transcripción** (PC): `transcribe_creator_ref.py <caso>` — baja la referencia del NAS por SMB
   (credenciales por `stdin`) y hace el ASR.
2. **Cortes y frames** (PC con ffmpeg): `analyze_ref_shots.py <video> <dir_salida> [umbral=0.27]` →
   `intervals.json` + **un frame en el punto medio de cada intervalo** + hoja de contacto.
   Los cortes son candidatos automáticos, no una EDL confirmada.
3. **Revisar y describir** (esto es criterio, no automatizable): mirar los frames uno por uno y
   escribir, por intervalo, `encuadre · ángulo · acción corta`, y **agrupar por tipo de toma** en un
   `shotlist.json` (parte de `shotlist.example.json`).
4. **GIFs**: `make_shot_gifs.py <video> <dir_shots> <dir_salida> 180 6` → `sNN.gif`
   (6 fps · 180 px · 64 colores · dither bayer). Fusiona los cortes falsos igual que el HTML.
5. **HTML**: `build_shotlist_html.py <dir_shots> <salida.html> <caso>` → tarjetas pequeñas con
   `duración · encuadre` + una línea de acción, **número rojo = su lugar en la edición**, selector
   **Agrupado / Por orden**, y el GIF animado con una miniatura embebida como respaldo.
6. **Publicar** (vps-tools): `publish_ftp.py put` (HTML) y `putmany` (los GIFs) en
   `/public_html/uploads/vps2/creators-research/<caso>/`, con lectura de vuelta; después verificar la
   URL por HTTP (200 + tamaño) y abrirla. **Tres detalles que cuestan una ronda:**
   - **Los GIF van JUNTO al HTML**, no en `shots/`, cuando el builder los sirve como `sNN.gif`
     (leer la línea de resumen: `se sirven como sNN.gif (subirlos junto al HTML)`); si se suben a otra
     carpeta la página cae en silencio a la miniatura embebida y **no anima**.
   - Subir además una copia del HTML como **`index.html`** en la carpeta del caso: el escaneo del
     dashboard busca ese nombre. Cuidado con `put`: si se pasa `…/<caso>/index.html` como **carpeta**,
     crea un directorio `index.html/` dentro del caso — hay que subir el archivo a la carpeta del caso.
   - **Refrescar el Dashboard Central** (`/root/central/build_central.py`) tras publicar y verificar el grupo «Desmenuzados de video»; y
     **mandarle el link directo** en el chat (misma regla que §2.6).
7. **Guardar copia en el NAS**: `input/<caso>_shots.html` + `input/shots/`.

Ejemplo publicado:
`https://lemonsushi.com/uploads/vps2/creators-research/02_blanket/02_blanket_shots.html`

Pitfalls:
- **Los frames van en el punto medio del shot**, no al inicio. Verificación usada: comparar el frame
  guardado con el del inicio y con el de la mitad (diferencia media de píxeles: ~1 = mismo cuadro,
  >10 = otro momento).
- **Un corte falso de 0.03 s desfasa la numeración**: si las descripciones se indexan por el número
  ya fusionado, cada shot se describe con la toma siguiente (en `02_blanket` apareció “celular” donde
  había un **libro** y un “unboxing” que no existía). Describir siempre por **frame del original**.
- **No inventar tomas que el original no tiene.** Si una línea habla de algo que no se ve (p. ej.
  「丸洗いもOK」 y no hay lavadora en el video), la lista refleja solo lo que hay; si se quiere añadir
  una toma propia, se marca como **extra**.
- Los GIFs van como archivos aparte (el HTML queda ligero) **con respaldo embebido**, para que el
  archivo suelto siga sirviendo sin conexión.

## 4. Generar los audios

> **DOS CONVENCIONES — no confundirlas.** **ttchop3** (los videos de TikTok de Hamaca Shop que se hacen a
> mano): **PumaVoice01**, **una sola toma continua**, **`atempo=1.25×`** (otra velocidad **solo si Arturo la
> pide**). **ttchop_bot** (el pipeline automático): **por línea**, `atempo` 1.4/1.5, y **sí** se permiten otras
> voces (**Charon / Announcer**). Lo que sigue en esta sección describe el flujo **ttchop_bot**; para un video
> de ttchop3 aplica la convención de arriba.

- Voz **PumaVoice01** (`ve7BOdejheJbgrBriBx4`) y los **defaults del server**
  (`eleven_v3`, `mp3_44100_128`, `speed 0.5`), una toma por línea.
- **La otra voz del catálogo es la Announcer JP**: `gU0LNdkMOQCOrPrwtbee` (modelo `eleven_v3`) — la que
  llevan las versiones de `21_nanoglass` (`atempo=1.5`) y las variaciones del `19/20_dualshaver`. El helper
  acepta el id como tercer argumento: `node scripts/creators/tts/tts_lines.mjs <lines.json> <dir> <voiceId>`.
  **La voz es un parámetro, no una decisión de quien monta**: si Arturo pide una u otra se regenera con el
  mismo guion y el mismo criterio de atempo, y cada voz queda en su carpeta (`vN_announcer` / `vN_pumavoice`)
  sin pisar la anterior.
- Subir por línea (`line_NN.mp3`) y un unido, a `assets/audio/`.
- El default sale lento; para acercarse al ritmo del creador se acelera por línea con
  **`atempo`** (preserva el tono) y se une:
  - `1.4×` y `1.5×` unidos sin pausas ≈ ritmo del original;
  - “un poco más de espacio”: insertar **0.3 s** de silencio real (`anullsrc`) entre líneas.
- Medir siempre con `ffprobe`; comparar contra el audio de referencia.

## 5. Montar el video con ttchop-server

El builder es `ttchop-server/scripts/collage_builder.py`; recibe un **recipe JSON**:

```json
{"ffmpegRecipe": {
  "meta":  {"outputPath": "/root/<work>/out/<nombre>.mp4", "width": 1080, "height": 1920},
  "audio": {"src": "/mnt/polaris/…/assets/audio/<audio>.mp3"},
  "clips": [{"clipId":"s01","role":"body","src":"/mnt/polaris/…/assets/video/<clip>.mp4",
             "trimStart":2.664,"trimEnd":4.864,"speed":1.0}, …]}}
```

Reglas aprendidas:

1. **Duraciones:** para imitar el original, usar las duraciones de sus intervalos. Si el audio
   dura distinto, **escalar todas las duraciones por `audio_dur / suma_original`** (así el total
   cuadra y `-shortest` no recorta nada), o absorber la diferencia en el último plano.
2. **Velocidad natural (`1.0`)** cuando el original no tiene rampas.
3. **Empatar por contenido, no por orden de archivo:** extraer un fotograma de cada clip
   propio, verlos en una hoja de contacto e igualar cada plano del original con el clip que más
   se le parece (caja, presentación en mano, apretar, mesa, cadena, colgado de mochila…).
   Si no existe la toma (p. ej. “estirar”), usar la más cercana y **decirlo**.
4. `trimStart` ~0.5 s si al clip le sobra metraje (evita arranques en falso movimiento).
5. Comprobar que `/media/collage_temp` esté libre antes de lanzar (el builder usa ese directorio
   compartido y lo borra al terminar; no correr dos a la vez).
6. El builder escala/recorta a **1080×1920 (crop central)**: los clips horizontales 1920×1080 se
   recortan a vertical. Guardar los originales.

Ejecutar: `python3 scripts/collage_builder.py <recipe.json>` desde el repo.
Es **lento** cuando lee por CIFS; lanzarlo siempre en segundo plano. Con el escalado
**lanczos** (que el builder usa hoy para el ajuste a 1080×1920, commit `370d022`) tarda del
orden de **40 s por clip**: 25 tomas ≈ **16–18 min**.

**Alternativa ~20× más rápida (verificada 2026-11-19):** el mismo builder en **la PC**
(PumaDeskAsus), que lee el NAS en segundos en lugar de los ~0,12 MB/s del CIFS del VPS. Misma
receta y misma salida (SSIM 0.987 entre ambas). Requisitos, montador adaptado y trampas en
[[montaje-video-en-pc]].

**Nombres de los clips propios.** Arturo suele **numerar sus grabaciones por el número de shot**
de la lista (`1A`, `1B`, `2A`… `25A`). Cuando lo haga, el recetario es directo: **shot N → `<N>A.mp4`**;
si algún número no tiene archivo, se reutiliza el clip más parecido (él autoriza repetir tomas).
Verificar la asignación **contra el contenido** (hoja de contacto) antes de montar: el nombre no
garantiza que el plano coincida con el de la referencia.

> **El nombre no es de fiar en general** (Arturo, 2026-12-08: *«generalmente no va a venir bien
> nombrado»*). El caso 36 fue la excepción: 01, 02, 03A, 04A, 05A, 06A y 07A **sí** venían en el orden
> de los shots. La regla es la contraria: **identificar cada toma por su contenido** (varios cuadros
> por clip, no uno solo) y **comparar contra la lista de shots**; el nombre, como mucho, propone.
> En ese caso las tomas **A/B/C no son tres versiones del mismo shot: son tres productos distintos**
> que repiten todos los shots, así que un set completo (solo las A, solo las B…) es un video por producto.

## 6. QA y entrega

- `ffprobe` de ambos streams, decodificación completa, `volumedetect` (pico sin clipping),
  hoja de contacto y comparación de secuencia contra el original.
- Dejar el MP4 en la raíz de la carpeta del caso en el NAS y verificar el hash de vuelta.
- Es un **artefacto del builder directo**, no un render de Firestore. El caso se entregó sin publicar; la regla vigente es que ttchop_robot nunca publica en TikTok y Arturo siempre lo hace manualmente.

## 7. Subtítulos y overlays

Estilo del original (medido píxel a píxel en 8 fotogramas a 720×1280): **no** es texto blanco con
contorno.

- **El caption es un sticker**: caja **blanca con esquinas redondeadas** y **texto oscuro** en
  negrita; ancho = texto + `2·padX`, alto = línea + `2·padY`, `borderRadius ≈ alto·0.42`, sombra suave.
- **Un solo renglón** y texto **corto** (4–10 caracteres), no la frase hablada completa.
- Centro vertical del caption en **≈26.3 % del alto** (a 1080×1920 → `y≈505`), centrado en x.
- Tamaños de referencia a 1080 de ancho: fuente ≈48, `padX` 26, `padY` 16.
- Al final del video: etiqueta «ここからチェック» (blanca con contorno oscuro, a la izquierda),
  **flecha roja con contorno blanco apuntando hacia abajo** y un **disclaimer** pequeño al pie
  («※クーポンや価格、割引率は投稿時点での情報です»).
- Los tiempos de cada caption se sacan del **audio real** (p. ej. `silencedetect` para localizar
  las pausas), no de estimaciones.

### Cómo se derivan los captions (regla)

- **Un caption por LÍNEA del guion**, no por plano: en `01_squishy01` hay 12 líneas → 12 captions,
  aunque el montaje tenga 17 planos. Dos o tres planos seguidos comparten caption.
- Texto = **frase-clave corta que resume esa línea** (4–10 caracteres: 「在庫復活」「ぷにぷに」
  「チェーン付き」「無くなる前にゲット」), no la frase hablada completa ni su traducción literal.
- Tiempos = **límites de la línea en el audio final**, y **encadenados**: cada caption dura hasta el
  inicio del siguiente (`end` de uno = `start` del próximo) para que no parpadee durante las pausas.
- Referencia real y completa: `01_squishy01_props.json` en la carpeta del caso en el NAS (props
  enteros de la composición, con los 12 captions, `tag`, `arrow`, `disc` y `endCard`).

### Opción elegida: Remotion (composición `caption-overlay`)

`ttchop-post_templates` incorpora una composición genérica **`caption-overlay`** en `main`:

- `src/CaptionOverlay.jsx` + registro en `src/Root.jsx` (1080×1920, fps 30, `durationInFrames`
  = fps × duración).
- **Props (lista completa y única):** `videoSrc` (archivo dentro de `public/`, que está **gitignored** — nunca se commitea media), `captions: [{start,end,text}]` en segundos, `pill` (caja blanca `#ffffff` + texto `#141414`, fontSize 48, `centerY` 505, `fontWeight` 400), `tag: {start,end,x,y,fontSize,lines[]}`, `arrow{start,end,x,y}`, `disc: {start,end,x,y,text,fontSize}` (el aviso pequeño; en japonés el estándar honesto es 「個人の感想です」) y `endCard: {image,frames,scrim{color,opacity},text{lines[],fontSize,outlineColor,outlineWidth,centerY}}`. El ancho del texto cuenta caracteres ASCII como medio ancho (el `7` de «おまけが7個…»).
- Render: copiar el video base (p. ej. desde el NAS montado) a `public/` y ejecutar

  ```bash
  cd /root/projects/ttchop/ttchop-post_templates
  npx remotion render index.ts caption-overlay <salida>.mp4 --props=/tmp/props.json --crf=18
  ```

- Ventajas: queda **versionado y reutilizable** (para la siguiente recreación solo cambian los
  props) y permite animaciones por frame.
- **Audio:** Remotion entrega el audio en **estéreo y ~3 dB más bajo** que el base. La solución
  aplicada es **remuxear el audio original** (copia bit-exacta) sobre el render, no un ajuste de la
  composición:

  ```bash
  npx remotion render index.ts caption-overlay out_raw.mp4 --props=props.json   # render (video + overlays)
  ffmpeg -i out_raw.mp4 -i <video_base>.mp4 -map 0:v -map 1:a -c:v copy -c:a copy out.mp4
  ```

  Resultado verificado: mono, mean −18.2 dB / pico −1.8 dB (idéntico al base). Conservar el `_raw`.
- **Flecha del tag:** se ancla **por construcción** al bloque de texto (centro horizontal = centro
  del texto; borde superior `gap`≈18 px por debajo del texto), con `arrow.dx`/`dy` opcionales para
  ajustes. Antes usaba una `x/y` fija y quedaba desalineada.
- **Tipografía:** la pila de fuentes empieza por `KeinannMaruPOPjp` («けいなん丸ポップ体JP»,
  redondeada, la más parecida al original). Esa familia **solo tiene peso Regular**, así que el
  caption y el tag usan **`fontWeight: 400`** (configurable por prop): con `700` el navegador
  **sintetiza** la negrita (faux bold) y los trazos se ven engrosados y sucios. `Noto Sans CJK JP`
  sí tiene Bold real si en algún momento se quiere negrita auténtica.

### Thumbnail / portada al final (`endCard`)

Arturo pidió una **portada al estilo de las de Asu** (producto + texto) visible **en el último frame**
del video. Estilo de referencia: texto **blanco con contorno oscuro, sin caja**, 2 líneas centradas
en la zona media-alta.

- Prop opcional **`endCard`** que dibuja, en los últimos `frames` (default **1** = solo el último
  frame): la **imagen** a pantalla completa → una **capa negra translúcida** (`scrim.opacity` ≈0.35) →
  el **texto** con contorno.
  ```json
  "endCard": { "image": "<frame>.png", "frames": 1,
               "scrim": { "color": "#000000", "opacity": 0.35 },
               "text": { "lines": ["…","…"], "fontSize": 80, "centerY": 700,
                         "color": "#ffffff", "outlineColor": "#141414", "outlineWidth": 6 } }
  ```
- El frame base es un PNG extraído del montaje (en `public/`, gitignored); el `<OffthreadVideo>` se
  mantiene montado, así que **el audio no cambia**.
- **El PNG del frame ES la imagen del thumbnail** (el fondo de la portada): se guarda **también en el
  NAS**, junto al caso, como `<NN_nombre>_endcard_frame.png` — no basta con dejarlo en `public/`.
  **Registrar de qué cuadro salió:** en `01_squishy01` es el frame de **t=4.0 s** del montaje
  (`ffmpeg -ss 4.0 -i 01_squishy01_edit_matched.mp4 -frames:v 1 01_squishy01_endcard_frame.png`),
  elegido porque muestra la caja con los mini squishies y deja libre la zona del texto.
- **Antes de renderizar** hacen falta **dos archivos en `public/`** (los dos gitignored, no se
  commitean): el **video base** (copia del montaje del NAS) y el **PNG del frame**. El nombre del PNG
  debe coincidir con `endCard.image` de los props (en `01_squishy01`: `squishy01_endcard_frame.png`).
- **Cómo elegir ese frame:** uno donde el **producto se lea claro** y quede **espacio libre** para el
  texto (en `01_squishy01`: la caja con los mini squishies, t=4.0 s). Se extrae con
  `ffmpeg -ss <t> -i <montaje>.mp4 -frames:v 1 frame.png`, se revisa a ojo y se copia a `public/`.
  Sacar 5–6 candidatos en una hoja de contacto y elegir es más rápido que probar uno por uno.
- Para sacar la portada suelta: extraer el último frame del render a PNG
  (`ffmpeg -i final.mp4 -vf "select='eq(n,833)'" -frames:v 1 cover.png`).

- **REGLA (Arturo, 2026-12-10; precisada 2026-12-14): la portada/thumbnail SIEMPRE debe mostrar el producto, y
  va en UN SOLO CUADRO.** El «último frame» solo vale si el video **termina** con el producto a la vista. Si el
  cierre termina señalando sin producto (lo típico), **elige un frame donde el producto se lea claro** (p. ej. el
  shot donde lo sostiene en mano) y **agrégalo como ÚLTIMO cuadro del video: UN SOLO FOTOGRAMA** — **nunca un
  still de ~1.5 s** (una cola de la misma imagen repite el cuadro y **no es el estándar**; Arturo lo corrigió:
  «el thumbnail solo va en el último frame…. 1 solo frame!»). Coincide con `frames: 1` de
  [[estandar-thumbnail-video]]. El cuadro es la **portada COMPUESTA** (ese frame + el **título JP** con el
  formato del estándar — **NO el frame pelado**), a pantalla completa, y con un frame **sin subtítulo quemado**
  (del material crudo).
  Método (un solo cuadro, sin cola): el cuadro de portada entra como **1 fotograma final** —
  `ffmpeg -loop 1 -i frame.png -frames:v 1 -vf "scale=1080:1920,setsar=1,fps=30,format=yuv420p" -c:v libx264 -crf 20 portada1f.mp4`
  (**un solo `-frames:v 1`; sin `-t`, sin `anullsrc`**) y se concatena por copia al final del montaje
  (`ffmpeg -f concat -safe 0 -i lista.txt -c copy final.mp4`). Extrae la portada con
  `ffmpeg -sseof -0.05 -i final.mp4 -frames:v 1 cover.png` y **comprueba que el cuadro extraído sea el de
  portada** (con `-sseof` sobre un archivo que ya no termina en el cuadro de portada puede salir otro).
  Ver [[estandar-thumbnail-video]].
- **Manda 2–3 candidatos** de portada (frame + segundo) y **que Arturo elija**; no elegir tú la final.
- **Por qué se documenta:** en el caso 43 armé el video sin portada con producto (usé el último frame
  del cierre, que señala y no muestra el producto) y Arturo lo corrigió. La regla ya estaba en el skill
  pero **no la apliqué**: al armar el montaje, verificar la portada ANTES de dar por terminado el video.

- **Estándar fijo de portada:** la posición, tipografía, tamaño, colores y mecanismo de la portada
  están fijados en [[estandar-thumbnail-video]] — **`fontSize 80`, `lineHeight 1.15`, `#ffffff` +
  contorno `#101010` (6), bloque centrado en `x=540` con centro en `y=378` (19.7 %), `frames: 1`**.
  Este ejemplo usa `centerY: 700` por ser el primer caso; a partir del estándar, `centerY` va en
  **378**.

### Alternativa one-off: PIL + ffmpeg

Stickers PNG generados con PIL (caja redondeada + texto oscuro) y superpuestos con
`overlay=x:y:enable='between(t,a,b)'`. Conserva el audio original **intacto**, pero no queda
versionado.

- Pitfall: **no** intentar la caja redondeada con dibujo vectorial ASS (`\p1`) — quedó
  desalineada; y con `BorderStyle=3` la caja usa el color de *outline*, no el de fondo.
- Fuente CJK disponible en vps-tools: `Noto Sans CJK JP`
  (`/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc`).

### Fotos superpuestas: sincronizar con la voz final

Al recrear en otro idioma, usa los tiempos de la referencia como punto de partida,
no como tiempos definitivos. Si cambia el fraseo, alinea cada foto con la frase
o gesto correspondiente del montaje final. En `22_shavers` el escalado de la
referencia a 1.25× dejó tarde las dos primeras fotos: las entradas aprobadas
fueron **1.10, 2.73 y 5.43 s**. Para un montaje a FPS constante, fija la ventana
con `enable='between(n,inicio,fin)'`, usando índices de cuadro desde cero e
inclusivos. Comprueba el cuadro anterior, primero, último y posterior a cada
ventana; si solo cambia el overlay, copia y compara el hash de la pista de audio.
Véase `references/photo-overlays.md` del skill `ttchop-content-ops`.

### Checklist: una edición, varios productos (A/B/C)

1. **Fija caso, letra, referencia y ficha.** Inventaría `input/recordings` del NAS en solo lectura y cruza número + sufijo con el shotlist. Una toma de otra letra solo se reutiliza si, al verla, confirma la acción común y no muestra otro producto. Si la copia paralela falla con `SMB credits ... available`, verifica las copias completas y reintenta solo el archivo faltante en serie, comprobando tamaño y decodificación.
2. **Guion → voz → montaje.** Transcribe y coteja el MP4 original. Conserva el guion línea por línea: gancho, frases, orden y cierre. Cambia únicamente las palabras imprescindibles cuando una función del producto sea distinta y la ficha y las tomas respalden el cambio. No parafrasees por estilo, no reescribas bloques completos ni uses el guion de otra variante como original. Si una afirmación no se puede sostener, márcala y consulta antes de modificarla. Entrega original y adaptación en español, línea por línea, con los cambios puntuales señalados; al traducir conserva el sentido y el orden sin sumar ideas. El máster sale en japonés salvo petición explícita. Genera una toma continua con la voz acordada; si Arturo pide `1.25×`, aplica `atempo=1.25` a esa toma sin volver a sintetizar ni cambiar el tono. Manda el audio y espera el OK antes de montar. Ancla cortes y rótulos al audio aprobado y a los gestos reales.
3. **Gancho de comparación.** Si la referencia es fotográfica, usa fotos fotorrealistas distintas por evento, no dibujos. En este formato Arturo pidió insertos grandes, más abajo, con vello bien visible y **sin texto sobre las imágenes**. Conserva los subtítulos de narración separados y no presentes las ilustraciones como resultados reales del producto. Verifica cara, dedos y rótulos a resolución final; reutiliza las fotos para cambios de tamaño, posición o texto, sin regenerar.
4. **Reseñas.** Cuando Arturo entrega el clip, úsalo como **único overlay** de ese bloque: no añadas otra tarjeta. Conserva el scroll sin audio de la captura, recorta la interfaz innecesaria y sincroniza con la mención de la ficha. Ajusta tamaño y posición mirando el plano real; revisa entrada, salida y avance del scroll. Con FFmpeg, normaliza PTS y, si un desplazamiento de PTS deja el inserto sin cubrir el intervalo, alinea con `tpad` y habilita por ventana.
5. **Parche y entrega.** Parte del montaje limpio, recompón solo el tramo afectado y, si sus fronteras coinciden con keyframes, concatena el resto por copia. Verifica conteo de cuadros, hashes decodificados fuera del parche y paquetes de audio (PTS/DTS, duración y hash). Extrae el último cuadro del **MP4 que realmente se envía** y adjúntalo también como PNG; no alargues la portada de un solo cuadro. Conserva máster y manifiesto de versión vigente con fuentes, coordenadas, ventanas, hashes y mensajes de Telegram. El recibo de `sendVideo` no demuestra coincidencia de bytes: si `getFile` rechaza el tamaño, distingue ese límite de un fallo de envío. Cuando el archivo permita lectura de vuelta, coteja SHA-256. Entrega manual por Telegram; no subas el video al NAS ni publiques en TikTok.

**Primer caso verificado: `23_shavers` C.** [Enchenal Lab 2 en 1](https://ttchop2.web.app/p/prod_5k79pno); orden `01A → 02A → 03C → 04C → 05A → 06C`. PumaVoice01 en japonés, una toma a `1.25×`; video de **43 s, 1080×1920, 30 fps, 1290 cuadros**. Cuatro fotos del gancho de **500×376**, `y=220`, sin texto; único overlay de reseñas en la toma 5 de **410×580**, `x=24`, `y=240`, aprox. **32.2–35.5 s**. Estas medidas son del caso, no valores universales. Entrega final **6654** y PNG extraído del cuadro **1289** en **6657**, ambos cotejados con Telegram. Manifiesto vigente local: `workspace/23_shavers_C/manifest_vigente.json` del perfil `ttchop_robot`.


**Verificación (2026-12-02; entregas 23A/24B):** 23A, producto `prod_hli50yi`, se entregó como Telegram 7040 con seis rótulos; las reseñas C de `prod_5k79pno` son de otro producto y aparecen rotuladas como referencia en shot 5 (0:24–0:26.93). 24B, producto `prod_c6ftp5t`, se entregó como 7070 más portada 7071; reseñas C del mismo otro producto, autorizadas y rotuladas como referencia en shot 8 (0:17.67–0:20.37). Las fichas de reseñas no son afirmaciones de reseñas del producto editado. Manifiestos: `workspace/23_shavers_A/revision_rotulos_convencion_8u63ejwy/manifest.json` y `workspace/24_shavers_B/revision_7063_reviews_C/manifest.json` del perfil `ttchop_robot`.

**Verificación (2026-12-03; 22C):** la entrega vigente es Telegram **7158**. Según la corrección explícita de Arturo, la toma 4 usa `04A.mp4` en 0:09.07–0:12.53, no otro rango de `02A.mp4`. El parche aprovechó fronteras de keyframe y conservó todos los cuadros fuera de la toma, la portada existente y los paquetes AAC. Receta: `workspace/22_shavers_C/revision_04A/recipe.json`. Si una toma de la receta plantea dudas de identidad, señálalas antes del render en lugar de sustituir la toma por tu cuenta.

## 8. Hacer una VARIACIÓN de un video ya entregado

Un caso entregado se puede volver a editar (mismo material propio, guion/voz/edición nuevos) porque
**todo queda en su carpeta del NAS**. Cada caso entregado lleva un **`<caso>_MANIFEST.md`** en la raíz
de su carpeta con: la referencia, el material propio, **la tabla plano→clip de la receta** (con
`trimStart`/`trimEnd`), la voz, el guion, los captions con sus tiempos, los entregables y **la cadena de
comandos exacta** para rehacerlo. Empezar por leerlo: es el índice del caso.

- **Ubicación (los 3 casos recreados se movieron el 2026-11-05):** viven en
  **`tiktok/hamaca/edits/<NN>_<caso>/`** → **`10_squishy01`**, **`11_blanket`** y **`12_suitcase`**
  (antes en `creators_research/edits/`). Los **archivos internos conservan su prefijo viejo**
  (`01_squishy01_*`, `02_blanket_*`, `03_suitcase_*`), así que el manifiesto de cada uno avisa de su
  número nuevo. **Las recetas se reescribieron a la ruta nueva** (`/mnt/polaris/tiktok/hamaca/edits/…`)
  y sus rutas se verificaron una por una; si algún caso se vuelve a mover, reescribir
  `ffmpegRecipe.clips[].src` y `audio.src` de la receta y volver a verificar antes de montar.

Piezas y dónde viven:

| Pieza | Archivo | Para qué sirve en una variación |
|---|---|---|
| Referencia | `input/snaptik_*.mp4` (+ transcripción) | rehacer el guion o los tiempos |
| **Receta** | `<caso>_recipe*.json` | **el mapeo plano→clip y los recortes** (pieza crítica) |
| Material propio | `recordings/` o `assets/video/` | los clips; no se tocan |
| Voz | `assets/audio/` (por línea + unida) | reemplazarla si cambia el guion |
| Guion | `input/<caso>_script.md` o `script_*.json` | variar el diálogo |
| Captions | `props*.json` (o el `.fcproj` de FilmCraft) | rehacer los subtítulos |
| Entregables | `<caso>_final.mp4`, `*_endcard.png`, `*_cover.png` | comparar y como portada |

Pasos (detalle en el manifiesto del caso):

1. **Guion** → JSON de líneas → voz con el helper versionado
   `ttchop-server/scripts/creators/tts/tts_lines.mjs` (PumaVoice01), unir con `atempo` + pausas y medir
   (§4).
2. **Edición** → editar `clips[]` de la receta (orden, `trimStart`/`trimEnd`, `src`) y cambiar
   `meta.outputPath` para no pisar el render anterior.
3. **Montaje** → `python3 scripts/collage_builder.py <receta.json>` en vps-projects, en background
   (~18 min por corrida).
4. **Captions** → copiar el montaje a `public/` de `ttchop-post_templates`, actualizar el `props.json` y
   `npx remotion render index.ts caption-overlay … --props=… --crf=18` (§7).
5. **Audio final** → remux de la voz **en AAC y sin `-shortest`** (si no, se pierde el `endCard`).
6. **QA** → `ffprobe` + `volumedetect` + hoja de contacto + el último frame.

- **No** volver a correr `build_recipe_from_plan.py` si solo se ajusta un clip: recalcula los cortes por
  defecto y deshace el ajuste.
- **`01_squishy01` es el caso frágil:** sus clips conservan el **nombre de cámara**
  (`20261031_234928.mp4`…), así que **la única copia del mapeo plano→clip es la receta** (está en el NAS
  y su SHA-256 quedó anotado en el manifiesto). No borrar ni mover ese archivo.
- Los casos con **varios productos** (`03_suitcase`: `cicilife/` y `other/`) llevan un subdirectorio por
  producto; el guion y los captions se ajustan a las funciones de cada uno.

### 8a. La base correcta: el render que Arturo TERMINÓ manda (FilmCraft)

Un mismo caso puede tener **dos renders del mismo video**: el del pipeline (`production\vN\<caso>.mp4`) y
el de **FilmCraft** (`filmcraft-<fecha>\…`). **No son la misma edición**, y Arturo termina los videos en
FilmCraft: **ese es *su* video y la base de todo lo que derives** (voz nueva, paneo, hook, portadas).
Derivar sobre el render del pipeline produce algo que él rechaza — literal: «no coincide lo que apunta la
mano con las imágenes» (caso 19/20, 2026-11-23).

Cómo distinguirlos antes de tocar nada (medido en 19/20):

- **mtime:** en la carpeta de FilmCraft, el **último modificado** es su versión vigente (p. ej.
  `20_dualshaver_ja_v2_arturo_v3_FINAL.mp4` por encima de `…_render.mp4` / `…_export.mp4`).
- **Audio:** los renders de **FilmCraft salen 48 kHz estéreo**; los del **pipeline, 44,1 kHz mono**. Es la
  señal más rápida.
- **Duración/cuadros:** pueden diferir (19: **1335 vs 1334** cuadros, **44,501 vs 44,477 s**). El proyecto
  de FilmCraft aplica **velocidades por clip del recipe** (en el 20: `02A` al **71,43 %** y `5A` al
  **80 %**) y su reconstrucción **deriva hasta ~6 cuadros (0,2 s)** hacia el final; también mide distinto los
  rótulos. El `README.md` del proyecto FilmCraft del caso lo documenta — **leerlo**, no prometer «idéntico».
- **Cortes:** detectarlos **en su archivo** (`ffmpeg -i <suyo> -vf "scdet=s=1:t=5" -f null -`, picos
  `scd.score ≥6`). No reutilizar los del pipeline: con las velocidades cambiadas el primer bloque dura
  **8,067 s** en su render contra 7,367 s en el del pipeline.
- Su render **no se modifica**: la derivada va con **nombre nuevo** junto al suyo, y su nota dice **sobre
  qué archivo** se construyó.

### 8b. Variación con guion nuevo y reorden de tomas (sobre su render)

Pedido típico: «cambia el diálogo y **un poco el orden de los shots**, todos menos en shot 1». Se hace
**cortando su render por las fronteras de toma** y rearmándolo — así se conservan sus rótulos nativos, su
nivel y su portada. Verificado en 19/20 el 2026-11-23.

1. **Fronteras exactas:** `scdet` (ver 8a) y comprobar que cada tiempo × fps da **entero** (`<t>*30`), para
   cortar por cuadro con `trim=start_frame/end_frame`.
2. **Qué muestra cada toma:** un cuadro del centro de cada tramo en una hoja de contactos
   (`scale=220:-1` + `hstack`/`vstack`) y **leerla con visión**, anotando el rótulo japonés quemado de cada
   toma. Esa tabla (toma → rótulo → contenido) decide el reorden y el guion: no se inventa.
3. **Reorden:** dejar el **primer bloque intacto** («todos menos en shot 1») y el **último** también si es
   el que lleva CTA/flecha/portada; reordenar solo tomas intermedias (p. ej. el agua antes del vello denso;
   en los 3 chequeos del 19, reseñas antes de ventas).
4. **Guion:** un renglón por toma, escrito para **el rótulo que viaja con esa toma** (los rótulos van
   quemados: se mueven con su segmento). La línea del shot 1 se conserva **literal**; las cifras y claims
   verificados no cambian.
5. **Audio por tramos:** `tts_lines.mjs` (una línea por renglón → `line_01..NN.mp3`), un `atempo` por línea
   para que quepa en su tramo (techo práctico **≈1,45×**; si sale más, **acortar el renglón**, no
   acelerarlo) y cada línea colocada al inicio de su tramo con `adelay`, mezclada sobre un `anullsrc` de la
   duración total (`amix=inputs=N:normalize=0:duration=first`). Salida **48 kHz estéreo** (el formato de sus
   renders).
6. **Video:** `trim=start_frame=A:end_frame=B,setpts=PTS-STARTPTS` por segmento en el orden nuevo +
   `concat=n=K:v=1:a=0` (recodifica: cortar en fronteras no-keyframe no permite `-c copy`) y mux final
   `-map 0:v -map 1:a -c copy` con `-an` en el paso del video.
7. **Verificación:** mismos cuadros y duración que su render; **md5 del stream de audio** del máster igual al
   de la pista armada; el orden confirmado **viendo** la hoja de la versión nueva; y
   `silencedetect=n=-40dB:d=1.0` sobre el máster: los únicos silencios ≥1 s deben ser el final (un hueco
   grande = una línea corta para su tramo → **regenerar esa línea más larga** y rearmar solo el audio con
   remux `-c copy`, sin recodificar el video).
8. **Nota junto al archivo** (`*_nota.json`): sobre qué render se construyó, cortes en segundos, orden
   original → nuevo, guion usado y verificación. Es lo que hace auditable la variación.

### 8c. Hook visual al inicio (prepend)

El hook va **antes** del comercial, no reemplazando cuadros: es un **JOIN, no una re-edición** (no se
re-monta el cuerpo, no se re-renderiza el comercial). Receta, trampas y verificación en
[[hooks-para-inicio-de-video]] §«Empalmar el hook». Lo esencial: audio **en una sola pasada de filtro**,
**medir el offset por mínimo del RMS de la diferencia** (no por onset ni correlación cruda, que dan falsos
+36/+50 ms) y fijar el audio del comercial con **`adelay` exacto** en vez de confiar en el `concat`.

### 8d. Portada de una variación

- **La portada de una variación tiene que ser una variación: otro cuadro y otro texto.** Copiar el último
  cuadro de un render que ya trae la portada horneada **repite la original** — Arturo lo rechaza
  (2026-11-23: «debería ser una variación, no el mismo, diferente imagen diferente texto»).
- **Mismo formato obligatorio:** fuente **`KeinannMaruPOPjp`** (no el *fallback* Noto: sale recto y delgado
  y rompe el formato), `fontSize 80`, `lineHeight 1.15`, `#ffffff` + contorno `#101010` (6), bloque
  centrado en **x=540** con centro en **y=378**, scrim 0.22. Detalle y medición: [[estandar-thumbnail-video]].
- Elegir un cuadro **con el producto visible y sin flecha ni CTA**; si el último cuadro sale **negro** (caso
  19: el `endCard` del proyecto quedó vacío, y también en su render original), usar otro fotograma final.

## Caso verificado — `10_squishy01` (archivos `01_squishy01_*`)

- Referencia: `input/snaptik_7685601865454587154_v3.mp4` — 25.83 s, 720×1280, 30 fps, audio ja.
- Transcripción ASR (12 segmentos) → `snaptik_…_v3.transcript.txt`.
- Desgloses → `01_squishy01_script.md` (offer-led) y `01_squishy01_recordings-editing.md`
  (16 cortes candidatos → 17 intervalos).
- Audios: `line_01..12.mp3` (defaults), `…_1p4x_joined` (26.31 s), `…_1p5x_joined` (24.56 s) y
  `…_1p5x_spaced` (27.85 s, con pausas de 0.3 s).
- Montajes: `01_squishy01_edit.mp4` (17 clips en orden de archivo, duraciones escaladas ×1.078)
  y `01_squishy01_edit_matched.mp4` (17 clips **empatados por contenido**, planos 1–16 con la
  duración exacta del original y el 17º absorbiendo los 2.01 s del audio). 27.81 s, 1080×1920.
- 33 clips propios en `assets/video/`; el **mapeo plano↔clip** queda en
  `01_squishy01_recipe_matched.json` (raíz de la carpeta del caso) y los **props completos** de la
  composición en `01_squishy01_props.json` — ya no solo en el chat de la sesión.
- **Subtítulos/overlays:** `01_squishy01_subs.ass` (versión one-off) y
  `01_squishy01_edit_matched_subs.mp4` (ffmpeg + stickers PNG, audio intacto). Versión **elegida
  por Arturo: Remotion** → `01_squishy01_remotion.mp4` (composición `caption-overlay`, audio
  remuxeado bit-exacto).
- **Portada final:** `01_squishy01_cover.png` (último frame del video: frame del producto +
  capa negra translúcida + texto blanco con contorno «1個買ったらおまけ7個 / 人気スクイーズ再入荷»),
  generado con el prop `endCard` de la composición.
- **Frame del thumbnail:** `01_squishy01_endcard_frame.png` — es el **fondo** de esa portada (frame de
  t=4.0 s del montaje, **sin** texto ni capa oscura: eso lo añade la composición). Es el archivo que
  hay que copiar a `public/` para re-renderizar.

## Caso verificado — `11_blanket` (archivos `02_blanket_*`, 2026-11-02/03)

- Referencia: `input/snaptik_7703402548501187847_v3.mp4` — 26.63 s, **720×1280 (vertical)**, audio ja.
- Transcripción: **11 líneas**. Guion variado aprobado por Arturo: 11 líneas / 207 caracteres, sin
  nombrar el color (la referencia decía “rosa”), sin nombre de marca y **sin ningún % de descuento**
  (la oferta quedó genérica).
- Voz: PumaVoice01, una toma por línea (`line_01..11.mp3`). Natural 33.41 s → **1.4× + pausas de
  0.3 s = 26.645 s** (referencia 26.633 s: +0.01 s). También se guardó la variante 1.5× (25.05 s).
- Lista de shots: **25 tomas · 6 grupos · GIFs 6 fps**, publicada en
  `https://lemonsushi.com/uploads/vps2/creators-research/02_blanket/02_blanket_shots.html`
- Grabación propia: **27 clips** en `recordings/`, **1920×1080 horizontales** a 30 fps (≈3.8 min de
  material). Arturo los **renombró por número de shot** (`1A`, `1B`, `2A`… `25A`).
- Montaje: `02_blanket_recipe.json` (shot N → `<N>A.mp4`; los shots **12 y 13** no tienen archivo y
  reutilizan `10A`/`11A` en otro tramo) → `02_blanket_edit.mp4`: **26.615 s, 1080×1920, 30 fps**,
  audio mono, pico −1.5 dB.
- **Lección de formato:** la referencia es vertical y el material propio se grabó horizontal; al
  recortar el centro a 9:16 solo se conservan 607×1080 y se amplían a 1080×1920 (**1.8×**). Por eso
  el builder pasó a usar **lanczos**. Grabar en vertical (o en 4K horizontal, que sí aguanta el
  recorte) evita esa pérdida.
- Continuación (cerrada el 2026-11-03): los captions/overlays y la portada del último frame se hicieron
  **dentro de FilmCraft** sobre este montaje, y el proyecto se migró al **layout escalonado en 3 pistas**.
  Todo el detalle —API de gráficos, trampa de `background_color`, relink a `P:` del paquete portable—
  está en [[ttchop-filmcraft-video-tests]].

## Caso verificado — `12_suitcase` (archivos `03_suitcase_*`, 2026-11-03/04)

- **Dos productos en un mismo caso:** `recordings/cicilife/` y `recordings/other/` (ambas maletas; el
  `cicilife` es la H1 de la ficha de TikTok Shop). Arturo confirmó a mitad del trabajo que el cicilife
  **tampoco** tiene soporte de móvil en la manija ni freno en las ruedas — de ahí la corrección del guion.
- Referencia: `snaptik_7690535153034202369_v3.mp4` — 31.767 s, 720×1280, 30 fps. ASR: 9 segmentos / 240
  caracteres (con errores esperables: 「超のメラカー」→「超滑らか」, 「クック」→「フック」, 「トッパー」→
  「ストッパー」, 「サイズでも」→「Sサイズでも」).
- **Cortes:** 28 intervalos (umbral 0.27) → **1 falso de 0.133 s (el 11)** → **27 tomas**.
- **Lista de shots (HTML en inglés, pedido explícito de Arturo):** 27 tomas · 6 grupos · GIFs 6 fps.
  El toolkit trae los textos de interfaz **fijos en español**: para entregarlo en inglés se traduce
  `shotlist.json` (grupos, `hint`, `enc`, `act`) y luego se sustituyen las cadenas de la UI al generar
  (título, `Grouped` / `By edit order`, `shots`, `No group`…). Comprobar que no quede ninguna en español.
- **Voz:** PumaVoice01, una toma por línea; natural 39.52 s → **`atempo 1.353` + pausas de 0.34 s =
  31.765 s** (referencia 31.743 s). Subida a `assets/audio/`.
- **Montaje:** `build_recipe_from_plan.py` (duraciones de la referencia) → `collage_builder.py`; 27 clips,
  31.76 s, ~18 min por corrida (lanczos leyendo por CIFS).
- **Captions:** 10 (uno por línea), tiempos de `silencedetect` sobre el audio final y **encadenados**;
  etiqueta + flecha + disclaimer + `endCard` (que es el thumbnail: el último frame).
- **Guion entregado (v3):** 10 líneas **reordenadas para que cada una caiga sobre la toma que le
  corresponde** (ver pitfalls), sin precio ni descuento, y sin las afirmaciones no verificables de la
  referencia («日本ブランド», «アルミ合金»).
- **Entregado:** `03_suitcase_cicilife_final.mp4` (953 frames, 1080×1920 a 30 fps, AAC mono 44.1 kHz,
  31.77 s, −17.7/−1.3 dB) + `03_suitcase_cicilife_endcard.png` (el thumbnail) + guion, plan, props y
  receta finales. Sin publicar.

## Caso verificado — `13_NachoShampoo01` (shampoo KIROKU, 2026-11-05)

- **Referencia:** 10.9 s, 720×1280, 30 fps, **15 tomas** (sin cortes falsos). El ASR en ja solo detectó
  **1 segmento de 13 caracteres** (`おー!キロブラウディース!`) → la referencia es **música con una frase
  suelta al inicio**, así que el guion se escribe libre (no hay narración que parafrasear) y la música
  se generó nueva (instrumental ~132 BPM al estilo de la original).
- **Reparto final:** **8 planos con video generado con IA** (1, 3, 5, 10, 11, 12, 13, 14) + **7 con material
  propio o piezas ya aprobadas** (2, 4, 6, 7, 8, 9, 15). Producto: **KIROKU Shampoo + Treatment**.
- **Cadena completa** (todas las piezas quedan guardadas en la carpeta del caso en el NAS):
  1. Transcripción de la referencia en la PC (faster-whisper ja) — ver [[acceso-remoto-pumadeskasus]].
  2. **Shotlist**: 15 tomas, tarjetas HTML con GIFs (grupos A-E: antes / producto / mojado / secado / botella),
     publicada en el FTP de Lemon Sushi.
  3. **Imágenes de los planos sin producto** (`google/nano-banana-edit`, ≈4 créditos por imagen): cada
     generación recibe **el fotograma de la referencia de ESE plano** y el prompt pide **recrear esa misma
     imagen con cambios mínimos** (borrar texto/emoji/insignia, el estado del pelo, la ropa). Hicieron falta
     **6 rondas** hasta el visto bueno de Arturo — las reglas están en los pitfalls y el método completo en
     el skill `ttchop-content-ops` → `references/ai-video-generation-kie.md`.
  4. **Video de IA** (`wan/2-6-flash-image-to-video`, **720p** por costo, 5 s, `image_urls` = la imagen
     aprobada como primer cuadro): 8 clips, **~20 créditos cada uno**. Uno falló con `Internal Error`
     y **se relanzó sin costo** (las tareas fallidas no se cobran).
  5. **Montaje**: `build_recipe_from_plan.py` (duraciones reales de la referencia) → `collage_builder.py`.
    15 piezas normalizadas a **1080×1920 / SAR 1:1 / 30 fps**; resultado **11.13 s**.
  6. **Overlays**: composición Remotion `caption-overlay` para el cierre (aviso legal 「個人の感想です」 y
     portada); los **emojis y las insignias ①②③ se queman después con ffmpeg**, porque van medidos en
     píxeles y en ventanas de tiempo por corte.
  7. **Portada**: el **último fotograma** del render es el thumbnail (se exporta aparte en PNG 1080×1920).
- **Sistema de overlays de la referencia (medido, no estimado):** bloque gris de aviso legal arriba a la
  izquierda; **emojis que alternan en cada corte** — **impares 😢 / pares 😊**, centrados al **50%** del
  cuadro y a **9.2% del ancho** (66 px de 720 → 99 px en 1080), con sombra suave para que se lean sobre el
  pelo rubio; **insignias ①②③** (aro blanco fino + número blanco en negrita) sobre el lavado, el mechón y
  el secado; y un caption de **precio** al final que **no se copia**.
- **El plano 15 (toma de Arturo) está en HORIZONTAL:** se **rota 90° a vertical** (`transpose=1`) en vez de
  recortarla → las botellas quedan **paradas** y sus etiquetas **legibles**; recortando el centro se perdían.
  La toma rotada se guarda suelta en el NAS por si se necesita aparte.
- **Entregado:** `13_NachoShampoo01_final_musica.mp4` y `13_NachoShampoo01_final_sin_musica.mp4` (11.13 s,
  1080×1920, audio bit-exacto −13.3 dB) + `13_NachoShampoo01_thumbnail.png` + la música
  (`assets/audio/musica_take1.mp3`) + `_comparacion_interna_no_publicar/` (la versión con el audio original,
  hecha solo para comparar y **no publicable**). Gasto del caso: **321.5 créditos ≈ $1.61** (saldo 1150 →
  828.46). Sin publicar en TikTok.
- **Carpeta del caso ordenada al estilo de las anteriores** (2026-11-05, a petición de Arturo): la entrega y
  los documentos clave en la raíz (`13_NachoShampoo01_final_musica.mp4`, `..._final_sin_musica.mp4`,
  `13_NachoShampoo01_thumbnail.png`, el manifiesto, `CASE_NOTES.md`, `plan_final.json`, `props_caso13.json`,
  `recipe_final.json`, `script_jp_draft.md`) y el material en subcarpetas: `input/` (+`shots/`),
  `recordings/{arturo,ia,piezas_v1}/`, `final_pieces/`, `assets/audio/`, `shotlist/`, `thumbnails/`,
  `_revision/`, `_versiones_anteriores/`, `_comparacion_interna_no_publicar/` y `ai-test/`. Las versiones
  viejas del montaje **no se borran**: se guardan en `_versiones_anteriores/`.
  El `tools/` que **no existía y se añadió al cerrar el caso** (2026-11-05): los **29 scripts con los que se
  construyó** (spikes de kie.ai, lotes de imágenes y video, música, publicación/subida al NAS, transcriptores
  y armadores de shotlist). Vivían solo en la caché del agente, **que se autolimpia a las 24 h** — sin ellos
  el caso no se reproduce. El manifiesto también registra las **páginas de revisión publicadas** (URL base,
  cada página y su para qué) y el resultado de verificarlas en vivo con `curl`.
- Detalle reproducible completo: el **manifiesto** `13_NachoShampoo01_MANIFEST.md` (tabla plano→clip, overlays
  con tiempos, SHA-256 de las entregas y una sección **«Cómo reconstruirlo o modificarlo»** con los dos
  comandos del builder, el render de Remotion y **las trampas del entorno**), el skill `ttchop-content-ops`
  (`references/ai-video-generation-kie.md` y `references/creators-research-video-breakdown.md`) y
  `CASE_NOTES.md`. **Auditoría de cierre del mismo día** (a pregunta de Arturo): la receta se validó contra
  el disco — los **15 `src` existen** (0 faltantes) ✓ y el audio de la receta es una **URL del FTP** (con
  copia local en `assets/audio/` por si el FTP no responde ✓); y se descubrió que el montaje `/mnt/polaris`
  de vps-projects es de **solo-lectura**, así que organizar/subir la carpeta del caso se hace por **SMB**.

## Caso verificado — `17_carpet` (alfombra IroDori Plus, 2026-11-18)

- **Referencia:** video de creador **en japonés** — audio ja confirmado por `/root/video-breakdown-235f/transcript_ja.json` y `translation_es.txt` (corrige la inferencia previa «mercado MX», que no tenía respaldo); 720×1280, objetivo ~30.6 s. El archivo de referencia **no quedó registrado con nombre** en los artefactos locales — solo su SHA-256 (`dffcadfcd56076e88627f86ff1fe8ca97e71bf1d8017877110717059089bba5b`, «no es input del montaje») y la medición de la píldora del caption (filas 280–333 a 1280, centro 306.5 = 23.945 %). El guion de producción es una **copia en español aprobada (7 partes) traducida fielmente al japonés** (no el borrador de 166 caracteres del preflight).
- **Producto:** `ttchop2/prod_6p2fbfh` — **IroDori Plus 高反発ラグマット** (10 fotos de listado). Solo título + descripción como fuente; la ficha dice **撥水加工** (repelente, no impermeable) y **no** se copió 防水.
- **Material propio:** 24 clips numerados `01A.mp4` y `2A.mp4`…`24A.mp4` en `…/17_carpet/input/recordings/` (28 fuentes en total: 24 A + 2 alternativas B + 2 extras del perro). 1280×720 con `rotation=−90` (presentación 720×1280 vertical), ~417.4 s / 627 MB; **16A y 20A** elegidas; las B y los extras **no** se usaron. El original **no** se renombra (`01A`, no `1A`). **Ojo con `24A`: muestra a la esposa de Arturo → no se usa** (2026-12-07). En la variación 2 se sustituyó por el **extra del perro** (`extraB`, desde 4.0 s, 52 cuadros); el resto de las tomas con gente (7A, 22A, 21A, 8A, 01A, 20A) **sí** se usan, por indicación suya.
- **Mapeo toma→clip (receta `recipe.json`, 24 segmentos a 1×; ventanas `trimStart`–`trimEnd` en s → frames):** 01→01A 10.9–11.6 (21) · 02→2A 2.0–2.533 (16) · 03→3A 6.8–7.8 (30) · 04→4A 3.2–3.7 (15) · 05→5A 3.0–3.733 (22) · 06→6A 2.0–3.533 (46) · 07→7A 6.2–8.367 (65) · 08→8A 8.4–10.333 (58) · 09→9A 2.8–4.967 (65) · 10→10A 2.1–3.3 (36) · 11→11A 6.1–6.467 (11) · 12→12A 2.1–2.433 (10) · 13→13A 2.8–3.633 (25) · 14→14A 2.8–3.267 (14) · 15→15A 3.1–3.533 (13) · 16→16A 6.4–7.533 (34) · 17→17A 6.4–7.9 (45) · 18→18A 2.3–3.667 (41) · 19→19A 3.1–3.733 (19) · 20→20A 9.6–10.4 (24) · 21→21A 8.1–8.667 (17) · 22→22A 14.1–15.8 (51) · 23→23A 3.0–4.167 (35) · 24→24A 1.2–2.933 (52). Total **765 frames = 25.500 s** (los shots cortos 11/12 son b-roll deliberado). Salida 1080×1920 = **ampliación Lanczos** (no captura nativa 1080).
- **Voz:** PumaVoice01 (`ve7BOdejheJbgrBriBx4`), `eleven_v3`, **una sola toma continua** (287 caracteres de entrada, incl. signos y saltos); MP3 base 38.269 s → **un solo `atempo=1.5`** → PCM 25.483696 s; sin otro cambio de velocidad, cortes, música ni normalización. `voice_1p5.wav`.
- **Rótulos/overlays (props.json):** 18 captions (píldora blanca `#ffffff` + texto `#101010`, `fontSize 48`, `radiusRatio 0.24`, centro vertical `y=460`), encadenados; p. ej. 0–1.58 「ベストセラー再入荷」 · 9.1–10.16 「ジュースをこぼしても」 · 10.16–11.26 「撥水加工」 · 17.52–19.04 「裏面は滑り止め加工」 · 22.62–24.16 「左下のリンクから」 · 24.16–25.467 「色とサイズを選んでね」 (la lista completa con ventanas está en `props.json`). Cierre: etiqueta 「ここから / チェック」 (22.62–25.467), **flecha roja** anclada al bloque (gap 48) y **descargo** 「※床の状態により滑る場合があります」 (17.52–20.34, `y=1770`). El audio de Remotion **se descarta** (se remuxea el AAC original del base).
- **Portada:** `endCard` `frames:1` (frame **764**), texto 「ふんわり心地いい / くつろぎラグ」, KeinannMaruPOPjp Regular 400, `fontSize 80`, `lineHeight 1.15`, `#ffffff` + `#101010` (6), `centerY 650`, scrim 0.22, fondo `hero.jpg`. **Desviación del estándar:** medido con PIL, el bloque cae en **x 250–833 (cx 50.1 %)** y **y 574–729 (cy ≈651 = 33.9 %)** → **no cumple** el `y=378`. **Arturo decidió (2026-11-19) dejarlo como está.**
- **Entrega (NAS `…\17_carpet\production\v1\`, readback SHA-256 OK):** `carpet17_ja_final_v1.mp4` (41 841 973 B · `3b8bd61a…`), `cover.png` (1 495 703 B · `a512faf2…`), `carpet17_ja_audio_1p5.mp3` (613 190 B · `79fdbe43…`), `voice_base_continuous.mp3`, `voice_1p5.wav`, `script_es.txt` / `script_ja.txt` / `script_review_ja_es.txt`, `timeline.csv/.json`, `recipe.json`, `props.json`, `QA.json` / `QA_contact.jpg`, `README_REBUILD.txt`, `REPORT.md`, `SOURCES.zip`. Copia local: `/root/carpet17-final-v1/`. **Entregado, sin publicar.**
- **Variación `variation_ja_1` (2026-11-20, autorizada con «si dale»):** mismo producto, mismo tipo de video, **orden de tomas propio** (abre con `23A`/panorámica y cierra con `20A`; bloques tacto → limpieza diaria → pisadas/antideslizante → derrames → descanso → CTA) y guion japonés nuevo de 7 partes (240 caracteres) tomando `撥水加工` y sin cifras; entra **`16B`** (paso lateral descalzo, ventana 11.600–12.333 s validada a 6 fps) en el bloque de pisadas. Voz **PumaVoice01**, una toma continua y una sola pasada `atempo=1.5` (32.444 s base → 21.603 s PCM). Resultado: **649 frames / 21.633 s / 1080×1920 a 30 fps / 34 598 552 B · `ea3d97e2…`**, portada en el **estándar** (`x=540`, `centerY 378`) con 「素足で気持ちいい / くつろぎラグ」，y los mismos 16 rótulos + CTA + descargo antideslizante. Entrega en `…\17_carpet\variation_ja_1\` (**23 archivos, readback `allMatch=true`**); `production/v1` y los originales intactos.
- **Variación `variation_ja_2` (2026-12-07):** guion nuevo (7 bloques) y orden nuevo de 20 tomas; el derrame pasa al gancho y el reabastecimiento baja a segundo; fuera la toma `24A` (**es su esposa**) sustituida por `extraB`. Voz en una sola toma (218 caracteres) y un único `atempo=1.5` → 622 cuadros / 20.74 s. Máster `carpet17_ja_var2.mp4` (34.1 MB · `15f047c2…`). Detalle en [[log]].
- **Variación `variation_ja_3` (2026-12-14):** reordenamiento **con el gancho intacto** — el cuadro 1 sigue siendo la toma `01A` @10.9 s del video publicado y **su audio se recicla** del máster (corte en el primer silencio, 1.66 s), y la mención de precio se cae — más guion nuevo de 7 partes. Orden: 01A · 15A · 12A · 6A · 3A · 7A · 22A · 8A · 24A · 11A · 5A · 13A · 14A · 9A · 10A · 16A · 17A · 18A · 19A · 21A · extraB · 23A (recupera las tomas **3, 11, 15 y 21** que dejó fuera la v2). Montaje en la PC con `pc_montaje_v3.ps1` → **702 cuadros · 23.400 s**; rótulos con `props_carpet17_v3.json` (12 + etiqueta + flecha + descargo antideslizante); **render a `--crf=12`** porque el crf por defecto caía a 2.8 Mbps, y máster re-codificado a 12 Mbps. Portada = **un solo fotograma** (el último) con la toma 5A y 「厚手でふわふわ / くつろぎラグ」. Máster `carpet17_ja_var3.mp4` (36 070 438 B · `c14c9f58…`); entregado por Telegram (9845 vídeo · 9846 portada · 9847 gancho), **sin publicar**. Título: 「再入荷の厚手ラグ。ふわふわでお手入れも簡単」 + `#TikTokShopこれ買い #ラグ #カーペット #厚手ラグ`.
- **Título/hashtags entregados para publicar** (canal JP, listos para copiar): 「再入荷した人気ラグ。ふわふわの肌触りと、滑り止め付き」 + `#TikTokShopこれ買い #ラグ #カーペット #ラグマット`. Sin precio, sin porcentaje, sin urgencia, sin color ni grosor; 「再入荷」 es la frase del propio video (voz y rótulo) heredada de la copia aprobada.
- **Ajuste post-QA de un rótulo (sin costo):** el rótulo de 5.833–6.433 s decía 「素足でも気持ちいい」 sobre la toma panorámica `5A`, donde no hay pies. Se cambió **solo el texto** a 「お部屋に馴染む」 y se re-renderizó **únicamente la capa de rótulos** (Remotion `caption-overlay`, misma plantilla y commit) + remux del audio del base: sin TTS nuevo ni cambios en guion, audio, orden, timeline ni portada. Queda documentado en `CHANGELOG_caption_fix.md` dentro del paquete, con la copia previa (`props.json.bak`) fuera de la entrega.
- **Cadena de comandos:** `D:\staging\hermes-transcription\venv\Scripts\python.exe D:\staging\carpet17-final-v1\render_pc.py` (montaje en la PC, case-isolated) → copiar `base.mp4` + `hero.jpg` a `public/carpet17-final-v1/` → `npx remotion compositions index.ts --props=/root/carpet17-final-v1/props.json` → `npx remotion render index.ts caption-overlay overlay_raw.mp4 --props=… --crf=18` → `ffmpeg -i overlay_raw.mp4 -i base.mp4 -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart carpet17_ja_final_v1.mp4` (**sin `-shortest`**) → `qa_server.py`.

## Caso verificado — `18_shaver` (Enchenal Lab, entrega **v7**, 2026-11-18)

- **Referencia:** `input/snaptik_7700379374889078034_v3.mp4` (copia de archivo `input/reference.mp4`, 4 647 336 B · `5bc06332…`), **47.200 s / 1416 frames**, 1080×1920, SAR 1:1, **audio en español** (ASR literal; 9 tomas, 8 cortes, 3 grupos de grabación).
- **Producto:** `ttchop2/prod_hli50yi` — Enchenal Lab, **una malla exterior**. Datos verificados de la ficha: **5.5K vendidos · 4.2 ★ · 283 reseñas totales** (no cinco estrellas). Sin precios ni % de descuento.
- **Material propio:** `…/18_shaver/input/recordings/01A.mp4`…`09A.mp4` (+ **`08B`** para la toma 8, que retiene mejor el producto); 9 IDs. Todas **3840×2160 con display matrix +90°** → autorrotan a 1080×1920 antes de la escala Lanczos. Originales no renombrados/recortados/rotados.
- **Mapeo toma→clip (`shotmap_voice_aligned.json`; 12 segmentos internos para 9 IDs, con repeticiones internas en 7 y 9 para conservar el producto):** 1→01A 0–196 (0–6.533 s) adv [24–220] · 2→02A 196–437 (6.533–14.567) producto [30–271] · 3→03A 437–505 (14.567–16.833) riesgo [60–128] · 4→04A 505–629 (16.833–20.967) ventas [45–169] · 5→05A 629–814 (20.967–27.133) reseñas [39–224] · 6→06A 814–944 (27.133–31.467) vendedor [45–175] · 7→07A 944–1323 (31.467–44.1) enlace/motor/cuchilla [30–330]+[180–259] · 8→08B 1323–1473 (44.1–49.1) piel [60–210] · 9→09A 1473–1801 (49.1–60.033) oferta/CTA [0–130]+[40–130]+[22–130]. Total **1801 frames = 60.033 s**.
- **Voz:** audio **aprobado** `shaver18_clone_ja_v2_1p5x.mp3` (`b83e4b2b…`), PCM decodificado 60.0087 s; **el sufijo `1p5x` forma parte de la versión aprobada** — **no** se regeneró TTS ni se aplicó otro `atempo`/ganancia. Voz PumaVoice01, `eleven_v3`.
- **Overlays (v7; FFmpeg PNG, no Remotion — `caption-overlay` no acepta paneles arbitrarios):** `hook_card1` 0.5–2.0 s (670,260) · `hook_card2` 2.0–4.0 (650,620) · `hook_card3` 4.0–6.533 (810,1390) · `hook_headline` 0–6.533 (115,1090) · `sales` 16.833–20.967 (60,1500) · `reviews` 20.967–27.133 (60,1500) · `seller` 27.133–31.467 (60,1500) · `claims_note` 36.26–49.1 (40,1540) · `conditions` 49.1–60.0 (75,1610) · `cta_left` 53.4–57.4 (60,1300). **v7 = solo `overlays[0].start` 0.8 → 0.5 s (frame 24 → 15)**; las tres tarjetas siguen estáticas, sin fade/zoom/keyframes; **no** hay `-shortest` y el AAC se **copia** del máster v6 (2586 paquetes idénticos en payload/PTS/DTS).
  - **El shot 1 NO se puede revozar (2026-12-07).** Verificado en la hoja de contacto `production/v3/contact_group1.jpg`: las tres tarjetas cambian en los **cuadros 0 / 34 / 70** (0 / 1.133 / 2.333 s) y **la mano del presentador las apunta en esos mismos cuadros** (33 → tarjeta 1, 52 → tarjeta 2, 70–195 → tarjeta 3). Ese sync está **atado a las tres frases del audio original** («これは偽物 / これも偽物 / こっちは高く買ったけど»): con otra voz, o con la misma voz a otra velocidad, los cambios dejan de caer sobre frases y **no se puede recalcular** (el cambio de tarjeta y el apunte están grabados juntos en el material). Para una variación: **dejar el shot 1 intacto con su audio**, o **sustituir la toma entera** por otra (todas las tomas son del presentador con el producto en mano; no hay planos de producto solo). Los overlays 2/4/5/6/7/8/9 sí se pueden recolocar, porque su sync es con el panel y no con una frase.
  - **Todas las tomas llevan al presentador:** no hay un plano limpio de producto sin él. Alternativas limpias para un bloque de producto: la toma 3 (sostiene la afeitadora en alto con las dos manos) y la 7 (la gira y muestra el cabezal).
  - **Ojo con el producto (2026-12-07):** la afeitadora es un aparato negro/plata **con pantallita**, y **parece un celular**. En las nueve tomas se ve ese mismo aparato; **no hay ningún celular** en el material. No confundirlo (me pasó dos veces y Arturo tuvo que corregirlo).
- **Portada:** `cover.png` (331 819 B · `ef36cae8…`), **frame 1800** (último), texto blanco con contorno negro en **Noto Sans CJK JP Bold real** (sin faux bold). Medido con PIL: **x 134–843 (cx 45.2 %)** y **y 262–494 (cy 378)** → la posición vertical es la correcta pero **falta el centrado horizontal** y es un **PNG horneado** (no prop-driven): **no cumple** el estándar. **Arturo decidió (2026-11-19) dejarlo como está.**
- **Entrega (NAS `…\18_shaver\production\v7`, readback 57 archivos):** `shaver18_ja_clone_final_v7.mp4` (70 115 425 B · `aa708f5e…`), `…_v7_chat.mp4` (22 273 383 B · `5da89cb9…`), `cover.png`, `shaver18_overlays_v7_patch.zip` (6 833 739 B · `0c7e7e81…`). La v2 (voz aprobada) quedó en `…\production\v2\`. **Entregado, sin publicar.**
- **Cadena de comandos:** `…\venv\Scripts\python.exe D:\staging\shaver18-overlays-v7\pc_render_v7.py --v3-case … --approved-video …v6.mp4` (render desde la base limpia de v3, H.264 CRF18, 1080×1920, 1801 frames; luego remux del AAC copiado del máster v6, sin `-shortest`).

## Caso verificado — `19_dualshaver` (2026-11-19)

- **Referencia:** `input/snaptik_7708161937099525384_v3.mp4` (`9eb19373…`), **44.467 s / 10 tomas**, HEVC 1080×1920 · SAR 1:1 · 30 fps, **audio español (MX)**. Cortes confirmados (s): 5.000 · 11.900 · 15.100 · 20.400 · 22.933 · 26.833 · 30.667 · 33.100 · 36.867.
- **Producto:** `ttchop2/prod_5k79pno` — Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー (2in1). Datos verificados usados: **4.3K vendidos · 3.8 ★ · 130 reseñas** (ficha 2026-11-06).
- **Material propio:** `input/recordings/` — 10 clips `1A.mp4`…`10A.mp4`. Guardados **1920×1080 con `rotation=90`** → autorrotan a **1080×1920 (9:16)**; **no** hizo falta recortar. Clip extra `20261118_222255.mp4` (X1) **no usado**.
- **Mapeo toma→clip (`19_dualshaver_ja_recipe.json`; 12 segmentos, multicorte interno en T7 y T10; cada segmento dura su bloque de audio para que cada rótulo caiga sobre su toma):** s01→1A [0.68–5.68] · s02→2A [2.40–5.04] · s03→3A [0.60–4.63] · s04→4A [2.00–5.56] · s05→5A [0.70–4.16] · s06→6A [0.80–3.43] · s07→7A [2.20–5.38] · s08→7A [5.40–8.60] · s09→8A [0.80–6.12] · s10→9A [0.80–4.72] · s11→10A [0.55–4.30] · s12→10A [3.90–7.75]. Video 44.478 s = audio.
- **Voz:** PumaVoice01 (`ve7BOdejheJbgrBriBx4`), **1 llamada TTS** (las 10 líneas en un único string), crudo **50.442 s** → **un** `atempo=1.133538` → **44.513 s**. Límites de bloque por envolvente RMS 10 ms (`tools_align_lines.py`): 0.000 / 5.000 / 7.640 / 11.670 / 15.230 / 18.690 / 21.320 / 27.700 / 33.020 / 36.940 / 44.478.
- **Rótulos/overlays con tiempos:** 10 captions (píldora blanca, texto `#141414`, centro `y=1660`): 0–5 「これも偽物？」 · 5–7.64 「買う前に確認」 · 7.64–11.67 「3つのポイント」 · 11.67–15.23 「販売数で確認」 · 15.23–18.69 「評価とレビュー」 · 18.69–21.32 「公式ショップか」 · 21.32–27.70 「本物はこちら」 · 27.70–33.02 「ネット刃でやさしい」 · 33.02–36.94 「ニセモノは肌荒れ」 · 36.94–44.478 「今が最大キャンペーン」. **Banda roja** 「偽物に注意」 0.30–5.00 (`y=1150`). **3 imágenes de producto** del propio listado (aparato/cabezal/caja, 300×300, `y=90`): 0.30 / 1.20 / 2.10 → 5.00. **Panel de reseñas** ★3.8 · 130件のレビュー 15.23–18.69. **Panel del vendedor** Enchenal Lab PersonalCare · 公式 18.69–21.32. **Tag CTA** 「リンクは / 画面下」 36.94–44.478 (`x=60 y=1120`) + **flecha** + **descargo** `※クーポンや価格、割引率は投稿時点での情報です` (`y=1830`). La composición `caption-overlay` se **extendió** con props opcionales nuevas `warningBand`, `productImages`, `panels` (retrocompatibles; commit+push TTC-41, sin deploy).
- **Portada:** `endCard` `frames:1` (frame 1333), texto 「1台2役で全身ケア / 顔・ワキ・腕・脚・VIO」, x=540 / y=378, scrim 0.28. `cover.png` (1 007 320 B · `1437b591…`). Medido con PIL: **cx 540.0 / cy 380.0** → **cumple el estándar**; fondo con el **producto visible** (confirmado a ojo).
- **Overlays nuevos del 19 (aplicados el 2026-11-19 primero a una copia del proyecto FilmCraft y luego al proyecto real con respaldo previo):** **tarjeta de producto** (11.9–15.1 s: `Enchenal Lab 電動シェーバー 男女兼用` + `★3.8 ・ 130件のレビュー ・ 4,300件販売`), **panel de reseñas** (15.1–20.4) y **panel del vendedor** (20.4–22.933). Ver [[ttchop-filmcraft-video-tests]].
- **Entrega (NAS `…\19_dualshaver\production\v1\`, 18 archivos con readback SHA-256 OK):** `19_dualshaver_ja_v1.mp4` (17.31 MB · `568f818d…`, 1334 frames · 44.478 s · AAC 44.1 kHz mono), `19_dualshaver_ja_v1_cover.png` (`1437b591…`), `guion.md`, `plan.json`, `recipe.json`, `props.json`, `audio/…_voice_raw.mp3` y `…_voice_final.mp3`, `assets/d19_img_*.png`, `tools_align_lines.py`, `qa/`. **Entregado, sin publicar.**
- **Cadena de comandos:** voz con `ttchop-server/scripts/creators/tts/tts_lines.mjs` → montaje en la **PC** (`collage_builder_win.py recipe_pc.json`, ver [[montaje-video-en-pc]]) → `npx remotion compositions index.ts --props=props19.json` (1334 frames) → render `caption-overlay` + **remux `-c copy` del audio original del base, sin `-shortest`** → portada por número de cuadro `select=eq(n,1333)`.
- **Base vigente = el render de FilmCraft (2026-11-23):** `filmcraft-20261119\19_dualshaver_ja_v1_overlays345_render.mp4` — **1335 cuadros · 44,501 s · AAC 48 kHz estéreo** (el v1 de `production\` es 44,1 kHz mono y 1334 cuadros: **no es la misma edición**, ver §8a). Todo lo de abajo se construyó sobre **ese** archivo, sin modificarlo.
- **Derivadas (2026-11-23, todas con su `SHA256SUMS.txt` y su nota junto al archivo):**
  - `production\v3_pumavoice\19_dualshaver_ja_v3_pumavoice.mp4` — **guion reescrito** (10 líneas, 283 car.) con **PumaVoice01**; y `…_v3_pumavoice_drift.mp4` (36 840 678 B · 16 946 737 B de chat) con **paneo** (1,10×) — el paneo se retiró del shot 1 (respaldo `…_v1_paneo_completo.mp4`).
  - `production\v4_hook\19_dualshaver_ja_v4_hook.mp4` — **hook `hook02_gorila`** (ventana 1,4–3,2 s) al inicio, 46,267 s / 1388 cuadros (54 del hook + 1334).
  - `filmcraft-20261119\19_dualshaver_ja_v1_overlays345_paneo.mp4` (47 489 586 B) — paneo sobre **su** render con el **shot 1 intacto** (150 cuadros, sin recorte); el shot 1 de la versión anterior quedaba recortado ~10 % y se comía el borde donde está el producto.
  - `…_var_orden.mp4` (47 542 193 B) — **guion nuevo + reorden de tomas** (1-2-3-**5-4**-6-7-**9-8**-10-11, los rótulos viajan con su toma), una línea de TTS por tramo (atempo 1,00–1,40) colocada con `adelay`; cuadros y duración idénticos a su render.
  - `…_var_orden_hook.mp4` (46 428 550 B) — **+ hook `hook02_gorila` 1,800 s** al inicio; offset del audio del comercial **0 ms** medido por mínimo del RMS de la diferencia.
  - `…_var_orden_hook_cover.png` (916 689 B) — **portada de la variación**: otro cuadro (t=35,5 s, producto junto a la cara) y otro texto (「本物はどれ？」 / 「3つのポイントで見分ける」); bloque medido en **x=540,0 · y=377,5** (su `endCard` original llevaba 「1台2役で全身ケア / 顔・ワキ・腕・脚・VIO」).
  - Notas: `…_paneo_nota.json`, `…_var_orden_nota.json`, `…_var_orden_hook_hook.json`, `…_var_orden_hook_cover.json`.
- **Aviso pendiente:** el `endCard` del proyecto de FilmCraft del 19 sale en **cuadro negro** (también en su render), por eso su portada no puede ser el último cuadro; la vía limpia sería arreglar el `endCard` y re-exportar (decisión de Arturo).
- **Título/hashtags entregados (2026-11-23):** 「それ、偽物かも。買う前にチェックしたい3つのポイント」 + `#電動シェーバー` `#偽物注意` `#買う前にチェック` `#TikTokショップ`.

## Caso verificado — `20_dualshaver` (v1 → v2 → v3, 2026-11-19)

- **Referencia:** `input/reference_20_dualshaver.mp4` (`7c57da3c…`), **35.524 s / 7 tomas**, H.264 720×1280 · 30 fps, **audio español**. Cortes: 7.367 · 10.367 · 18.633 · 22.033 · 25.400 · 28.900.
- **Producto:** `ttchop2/prod_5k79pno` — **el mismo del caso 19** (Enchenal Lab 電動シェーバー).
- **Material propio:** `input/recordings/` — `01A.mp4`…`7A.mp4`. **1920×1080 con `rotation=90`** (02A con `rotation=−90`) → autorrotan a 1080×1920.
- **Mapeo toma→clip (`20_dualshaver_ja_recipe.json`; 10 segmentos, s03 y s07 con `speedDuration`):** s01→01A [2.5–6.5] 1× · s02→01A [17.6–20.92] 1× · s03→02A [0.3–3.0] **0.7143×** · s04→3A [0.2–3.2] 1× · s05→3A [5.4–8.775] 1× · s06→4A [9.4–12.135] 1× · s07→5A [6.35–9.0] **0.8006×** · s08→6A [1.0–3.69] 1× · s09→7A [0.6–3.265] 1× · s10→7A [3.5–10.65] 1×. Video 35.567 s = audio (35.571 s).
- **Voz:** PumaVoice01, **1 llamada TTS** (8 líneas en un string), crudo **41.482 s** → **un** `atempo=1.16524` → **35.605 s**.
- **Rótulos/overlays:** 8 captions (centro `y=1560`): 0–7.32 「剃る向きで肌トラブル」 · 7.32–11.1 「そんなカミソリはもう不要」 · 11.1–17.475 「1台で全身ケア」 · 17.475–20.21 「濃いムダ毛も一発OK」 · 20.21–23.52 「ネット刃で肌にやさしい」 · 23.52–26.21 「防水でお風呂でもOK」 · 26.21–28.875 「電動で買い替え不要」 · 28.875–35.55 「クーポンはお早めに」. **Tag** 「詳細は / 画面左下」 29.2–35.55 (`x=60 y=1120`) + **flecha** (29.5–) + **descargo** (`y=1830`).
- **v2 = v1 + 3 insertos de imagen (fotos de piel):** generados con **Kie.ai seedream-v4 en 1 tarea (15 créditos, 2048×2048)** y colocados en las cajas/tiempos medidos en la referencia: **1.100–1.967 s** (66,99,474,381) · **3.200–4.033 s** (45,51,495,435) · **5.467–6.867 s** (75,57,630,423). Solo video (overlay FFmpeg); **audio idéntico** (streamhash MD5 `9f339f10…`) y **portada byte-idéntica** a v1.
- **v3 = solo audio:** se **intercambiaron dos líneas** de la toma de voz y se **eliminó 「防水」**: la frase del baño pasó al tramo del **vaso de agua** (20.21–23.52 s → 「お風呂でも使えるので、そのままケアできます。」) y la del cabezal de red al tramo siguiente (23.52–26.21 → 「ネット刃だから…」). Ensamblado sobre el PCM con fundido de 40 ms en los empalmes (caen en silencios); mux con `-c:v copy` **sin `-shortest`**. El **stream de video es byte-idéntico** a v2 (MD5 `5f295a13…`). **Fix de solo-audio:** verificar el **md5 del stream de video** contra la versión anterior para demostrar que la imagen no cambió.
- **Portada:** `endCard` `frames:1` (frame 1066), 「1台2役で全身ケア / 顔・ワキ・腕・脚・VIO」, x=540 / y=378, scrim 0.28. `cover.png` (1 424 811 B · `86d0048e…`). Medido con PIL: **cx 540.0 / cy 380.0** → **cumple**; producto visible.
- **Entrega (NAS `…\20_dualshaver\production\`):** **v1** (`…_v1.mp4` 12.96 MB · `16c66057…`), **v2** (`…_v2.mp4` 28.4 MB · `144fae65…` + `overlay_recipe.json` + `assets/skin_*.jpeg`), **v3** (`…_v3.mp4` 28.95 MB · `751b720c…` + `audio/…voice_v3.mp3` + `build.json` + QA). Cada versión con su `SHA256SUMS.txt`. **Entregado, sin publicar.**
- **Cadena de comandos:** voz `tts_lines.mjs` → montaje `collage_builder_win.py` (PC) → `caption-overlay` + remux sin `-shortest` → **v2** overlay FFmpeg de los 3 insertos → **v3** `ffmpeg -y -i v2.mp4 -i audio_nuevo -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart v3.mp4`.
- **Base vigente = el render de FilmCraft (2026-11-23):** `filmcraft-20261119\20_dualshaver_ja_v2_arturo_v3_FINAL.mp4` — **1067 cuadros · 35,5667 s · AAC 48 kHz estéreo** (el v3 de `production\` es 44,1 kHz mono). **No son la misma edición**: el proyecto de FilmCraft lleva `02A` al 71,43 % y `5A` al 80 %, deriva hasta ~6 cuadros hacia el final y su primer bloque dura 8,067 s (ver §8a). Todo lo de abajo se construyó sobre **ese** archivo, sin modificarlo.
- **Derivadas (2026-11-23, todas con su `SHA256SUMS.txt` y su nota junto al archivo):**
  - `production\v5_pumavoice\20_dualshaver_ja_v5_pumavoice.mp4` — **guion reescrito** (8 líneas, 271 car.) con **PumaVoice01**; y `…_v5_pumavoice_drift.mp4` (29 509 054 B · 13 097 511 B de chat) con **paneo** — retirado del shot 1 (respaldo `…_v1_paneo_completo.mp4`).
  - `production\v6_hook\20_dualshaver_ja_v6_hook.mp4` — **hook `hook11_tobogan_agua`** (ventana 2,6–4,4 s) al inicio, 37,367 s / 1121 cuadros (54 + 1067).
  - `filmcraft-20261119\20_dualshaver_ja_v2_arturo_FINAL_paneo.mp4` (39 366 663 B) — paneo sobre **su** render con el **shot 1 intacto** (242 cuadros = 8,067 s).
  - `…_var_orden.mp4` (38 066 220 B) — **guion nuevo + reorden de tomas** (1-2-3-**5-4**-6-7; el agua antes del vello denso), una línea de TTS por tramo (atempo 1,00–1,44) con `adelay`; cuadros y duración idénticos a su render.
  - `…_var_orden_hook.mp4` (36 950 075 B) — **+ hook `hook11_tobogan_agua` 1,800 s**; offset del audio del comercial **0 ms**.
  - `…_var_orden_hook_cover.png` (1 265 900 B) — **portada de la variación**: otro cuadro (t=11,0 s, primer plano del cabezal) y otro texto (「剃るたび肌が荒れる人へ」 / 「電動1台で全身お手入れ」); bloque medido en **x=540,0 · y=378,0**. Su `endCard` original (el último cuadro de su render) lleva 「1台2役で全身ケア / 顔・ワキ・腕・脚・VIO」 — **copiarlo no es una variación** (§8d).
  - Notas: `…_paneo_nota.json`, `…_var_orden_nota.json`, `…_var_orden_hook_hook.json`, `…_var_orden_hook_cover.json`.
- **Título/hashtags entregados (2026-11-23):** 「剃るたびに肌が荒れてた人へ。これ1台で全身ツルツルお手入れ」 + `#電動シェーバー` `#全身ケア` `#ムダ毛処理` `#TikTokショップ`.

### Auditoría del agua del producto `prod_5k79pno` (casos 19 y 20)

Verificado contra el listado en vivo y el scrape de `ttchop2` (2026-11-19):

- La **descripción** del listado (PDP `shop.tiktok.com/jp/pdp/1735290027543529248`) **no menciona agua ni 「防水」**; habla de 2in1, doble 3D flotante, 113 g / 155 mm, Type-C (1.5 h → 90 min) y garantía de 1 año.
- Una **reseña de comprador verificado (2026-06-28)** pregunta si se puede mojar y señala que la información del producto dice **「水洗い不可」**, mientras otros anuncios dicen lo contrario; sigue sin respuesta.
- La **única mención de 「防水」** en el scrape corresponde a **otro producto** de la misma marca (shaver de hombre 3in1).
- El **título** del vendedor **sí incluye 「お風呂剃り」**, en contradicción con su propia descripción.
- **Decisión aplicada:** se **retiró 「防水」 del audio del 20**; la idea del baño queda apoyada **solo en el título del vendedor**. **En el 19 quedó sin cambiar por decisión expresa de Arturo** (el audio y el rótulo conservan la mención del original) — **desviación conocida y aceptada**.
- **Datos en vivo (19-nov):** 3.8 ★ · 137 reseñas · 4.4K vendidos (el 6-nov eran 4.3K / 3.8 / 130).
- Precedente del mismo producto ya documentado en [[ttchop-popup-book-commercial]] y [[ttchop-vox-collage-commercial]] («sin inmersión ni promesa de impermeabilidad»).

## Pitfalls

- `pumassh` (wrapper Windows `P:`) hoy falla por memoria; no es la ruta.
- `P:` no existe en la sesión SSH de Windows: usar SMB con credenciales por stdin.
- En la PC, el venv de transcripción falla si las credenciales se leen con `readline()`.
- `ffprobe` por CIFS es lento: medir duraciones una vez y reutilizarlas en el recetario.
- Al añadir subtítulos, **medir el estilo en el original** (posición/tamaño/caja); es fácil asumir
  “blanco con contorno” cuando en realidad es caja blanca con texto oscuro.
- En FilmCraft la caja de fondo de un texto sale **negra por defecto**: si se usa `background: true` sin
  fijar `background_color`, el caption queda ilegible (letras oscuras sobre caja negra). Detalle en
  [[ttchop-filmcraft-video-tests]].
- **El builder recorta el CENTRO de los clips horizontales** (de 1920×1080 toma los 607 px centrales y los
  escala a 1080×1920): un sujeto en el borde **desaparece**. Revisar cada clip **con el recorte del
  builder** (`scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920`), no el
  clip completo. Si el sujeto queda fuera de cuadro, **ningún `trimStart` lo arregla**: hay que **cambiar
  el clip** (Arturo autoriza repetir una toma en otro punto, con un `trimStart` distinto al ya usado).
- **Los captions van por LÍNEA de voz, no por plano.** Si las tomas propias no siguen el orden de la
  referencia, el texto acaba contradiciendo la imagen (caso real: 「仕切り付き」 sobre el candado). El
  arreglo es **reescribir/reordenar el guion** para que cada línea corresponda a lo que se ve en su ventana
  de tiempo — no retocar los tiempos a mano.
- **No usar `-shortest` al remuxear el audio del render de Remotion:** recorta el último frame, que es
  justo donde va el `endCard` (el thumbnail del video). Entregar el audio en **AAC** (si se muxea el `.mp3`
  de la voz tal cual, el MP4 queda con pista mp3).
- **La duración de `caption-overlay` ya sale de los props** (`props.duration` o el máximo `end`; commit
  `81d0a04`). Antes estaba fija en 834 frames (27.8 s) y **cortaba cualquier video más largo**.
- Para tareas de código en `ttchop-post_templates`, el perfil `developer` puede estar
  **rate-limited**; en ese caso `developer_ds` sí corrió. Verificar siempre el commit en `origin/main`.
- No dejar credenciales en el wiki, en commits ni en el chat.

### Pitfall: clips "horizontales" que en realidad son verticales por metadata

Al medir el material propio, un MP4 puede reportar `1920x1080` en el contenedor y traer
**`rotation=90` en la metadata** de la pista de video: al autorrotar es **1080x1920 (9:16)**. En
`20_dualshaver` el mapa de clips lo dio por horizontal y el montaje concluyó lo contrario, así que no
hizo falta recorte lateral. Antes de recortar o pedir tomas nuevas, comprobar
`ffprobe -show_streams` (campo `side_data` / `rotation`) **y** mirar un fotograma de verdad.

### Pitfalls de los planos generados con IA y de los overlays (caso 13)

- **Recrear una referencia con IA = recrear la MISMA imagen con cambios mínimos.** Nunca pedir «otra
  mujer» (el modelo inventa una distinta en cada plano y el pelo cambia de tono y largo, con lo que el set
  deja de leerse como un mismo video) y **nunca describir el pelo como «largo a la cintura»** (el modelo
  abre el plano para encuadrarlo y rompe el recorte de la referencia). Pedir en su lugar *«keep the exact
  same crop and zoom, do not zoom out»* y **respetar la pose de la referencia**: si la creadora mira de
  frente con parte de su cara en cuadro, la recreación también (forzar «de espaldas» fue un invento que
  provocó rechazos).
- **Verificar cada imagen generada ampliada** (recortes de la zona de cara y de manos) y **no deducir los
  rótulos de la referencia desde hojas de contactos reducidas**: en este caso se «leyó» un rótulo blanco
  que no existía, se construyó un sistema de 6 captions inventado y hubo que quitarlo; lo que sí tenía era
  un bloque gris de aviso legal, emojis y insignias.
- **Los overlays de la referencia se miden por color, no a ojo.** Un barrido con detector de píxeles sobre
  ~55 fotogramas del original (buscando el amarillo saturado del emoji) da la línea de tiempo y el centro y
  tamaño exactos: así se descubrió que los emojis **alternan en cada corte** (impares 😢 / pares 😊), que van
  **centrados al 50%** y que miden **9.2% del ancho**. Estimarlos desde paneles reducidos costó dos rechazos
  seguidos (descentrados al 31% y a 15% de tamaño). El emoji necesita **sombra suave** para no camuflarse
  sobre el pelo claro.
- **Al reemplazar una imagen ya publicada, cambiarle el nombre** (`_pair_v2`, `_v5`…) y **verificar bajando
  la URL pública y comparando el SHA-256**, no solo que la imagen cargue: el host sirve por caché y con el
  mismo nombre sigue entregando el archivo viejo (Arturo lo vio antes que yo: «no se actualizaron las
  imágenes»). Lo mismo vale para páginas HTML regeneradas.
- **Un clip horizontal del propio Arturo se ROTA a vertical, no se recorta.** El recorte del centro pierde
  el sujeto y la etiqueta del producto; `ffmpeg -vf transpose=1` (horario) deja las botellas paradas y
  legibles. En el caso 13 el plano 15 era horizontal y el recorte dejaba solo un pedazo de etiqueta.
- **`build_recipe_from_plan.py` exige `--audio-duration` cuando el audio es una URL**, y si la música dura
  más que el video calcula un `extra_al_ultimo`: el montaje sigue quedando del largo del plan porque el
  `-shortest` del builder corta el audio, pero conviene comprobarlo.
- **La música de la referencia no se publica nunca.** Sí se puede generar una instrumental propia parecida
  (`ttchop-music-generation`), y la versión con el audio original se guarda **solo para comparar** en
  `_comparacion_interna_no_publicar/`.


## Detalle operativo del skill (movido del skill `ttchop-content-ops`, 2026-12-08)

> Detalle operativo (comandos, props de `caption-overlay`, trampas de SAR, reglas de stills) que vivía en el SKILL.md del skill `ttchop-content-ops` y que no estaba en este runbook. Se movió aquí para aligerar el SKILL.md; **esta página es su fuente única en Cacho**.

## Recreating a creator-research video (paraphrase + voice assets)

When Arturo asks to recreate one of a creator's videos with a paraphrased script (the project folder is under `tiktok/hamaca/edits/<NN_name>/`), see `references/creators-research-video-breakdown.md` for how the source video gets analysed first, then:

- **Locate the case folder from the live series before doing anything else.** The recreations live in the NAS edits folder, readable from vps-projects as `/mnt/polaris/tiktok/hamaca/edits/<NN_name>/` (the same tree is `tiktok/hamaca/edits/` on Polaris/`P:`), and the folder name is a numbered series — when Arturo says he dropped a new one, list that directory and take the **newest by mtime**, since a fresh case starts with nothing but `input/` and its reference video. `ffprobe` that reference at once and report duration, resolution, fps, SAR and audio streams: the runtime decides how many shots to expect and whether it is unusually long for the chain. Do not create the working subfolders or start transcribing before he has picked the next step. The canonical shot-list/analysis toolkit is versioned at `ttchop-server/scripts/creators/shotlist/` (`transcribe_creator_ref.py`, `analyze_ref_shots.py`, `make_shot_gifs.py`, `build_shotlist_html.py`, `publish_ftp.py`, `shotlist.example.json`) — re-fetch from there rather than writing throwaways. **Para un video suelto que Arturo manda por chat** (no es un caso con carpeta del NAS) usa el transcriptor local `D:\staging\hermes-transcription\transcribe_local.py` (mismo venv y modelo GPU, `language=ja`), en vez del transcriptor de casos, que exige la estructura del NAS: reconfigura stdout a UTF-8, porque la consola cp1252 de Windows mata el `print` con UnicodeEncodeError y el script termina **sin escribir** el `.txt`/`.json` — escribe los archivos antes de imprimir.

- **Separa idioma de revisión e idioma de producción antes de TTS.** En un comercial japonés, la versión española puede ser solo para que Arturo apruebe el contenido; aprobar ese texto no cambia el idioma de la voz a español. Conserva el japonés como idioma de producción salvo cambio explícito. Tras aprobar una adaptación en español, presenta primero su traducción japonesa exacta y genera esa versión cuando la autorice; si el idioma no se puede recuperar del contexto, pregunta antes de gastar. Cuando Arturo confirme el idioma para varios videos activos, aplica esa confirmación a cada caso y corrige los encabezados o briefs pendientes antes de entregarlos: un resultado de Developer que aún diga «idioma por confirmar» está desactualizado, no exige volver a preguntarle. No confundas el idioma del chat ni el de la referencia con el del entregable.
- **Aprueba también la sonoridad antes de fijar el master.** Si Arturo percibe la voz baja, mide LUFS integrados y true peak; el volumen medio y el pico de muestra no describen por sí solos el volumen percibido. Propón el ajuste y obtén aprobación antes de normalizar una voz ya aprobada. Tras aprobarlo, la versión con velocidad y volumen finales reemplaza a las audiciones anteriores como reloj del storyboard y la animación; identifica el archivo por hash y no vuelvas a procesarlo durante cambios solo visuales. Sigue la receta de `references/product-video-edit-constraints.md`.
- **Aprueba la velocidad con audio antes de cerrar el video.** Cuando Arturo pide escuchar el guion completo para decidir el ritmo, entrega primero la narración unida, sin música y sin aceleración posterior no solicitada; informa duración medida y configuración TTS real, sin llamar «velocidad natural» a un default lento del servidor. Conserva esa base y genera comparativas de velocidad por procesamiento local, no pagando otra síntesis del mismo texto. La solicitud de una prueba no aprueba automáticamente ese ritmo para el montaje final.
- **Elige la unidad de síntesis según el uso aprobado.** Para colocar frases independientemente sobre sus shots, entrega archivos por línea en `assets/audio/` (`line_NN.mp3`) y una pista unida. Si Arturo pide habla continua o rechaza la prosodia fragmentada, sintetiza el guion completo en una sola solicitud autorizada; concatenar tomas por línea no reproduce las transiciones prosódicas de una toma continua. Tras aprobar esa toma y su velocidad, consérvala como master indivisible y alinea los cortes/captions a ella, sin reconstruirla con las tomas anteriores ni volver a sintetizar. Identifica el archivo exacto aprobado para no confundir una prueba continua con una concatenación anterior.
- When per-line synthesis is appropriate, generate the takes with the **versioned helper** `ttchop-server/scripts/creators/tts/tts_lines.mjs` (runs on vps-projects; reads the key from `.env`, never prints it) — do not write a throwaway `.mjs` again.
- Change speed locally with FFmpeg `atempo`, preserving pitch and writing a new file. For a quick audition of an existing complete narration, use `ffmpeg -i base.mp3 -af atempo=1.5 -c:a libmp3lame -b:a 192k prueba_1p5x.mp3`; do not regenerate TTS or change the text. If approved pauses must keep their original length, apply `atempo` to each spoken line first and reinsert the unchanged pauses before joining. Probe the actual output duration, decode it fully and measure peaks before attaching the audio; do not claim listening from those metrics. The versioned server helper has used `speed: 0.5`, below the provider's documented range; inspect the current settings and report them rather than assuming 1× synthesis or claiming how the provider clamps them.
- Before claiming to match the reference's pacing, **measure it**: `ffmpeg -i ref.wav -af silencedetect=noise=-20dB:d=0.12 -f null -`. No interior gaps found means the creator talks continuously, so join with no added silence. When he asks for a bit more space between utterances, insert an explicit silent segment between lines (0.3 s default, the documented "small silence" convention) rather than re-synthesizing the lines.
- Report the joined duration against the reference's and the exact factor that would match (for example "1.26 s short; 1.44× matches") instead of asserting equivalence.
- **When the reference carries no usable narration, generate a similar track rather than reusing its audio** (the creator's music cannot be reused anyway): measure the reference's tempo first so the description carries the real style, then follow `references/music-for-recreations.md` — the API needs `force_instrumental` plus a length, and take variations come from a changed prompt, never a seed.
- Match the shots to the reference **by content, not by filename order.** Extract one representative frame per own clip (`ffmpeg -ss <~35% of clip> -frames:v 1`), tile them into a contact sheet, look at it, and assign the clip that actually resembles each reference interval (box, hand-held presentation, squeeze, tabletop, chain, hanging-from-bag…). When no footage exists for a beat (for example a "stretching" shot), use the closest one and say so instead of passing it off as a match.
- In the paraphrase keep the structural moves, the genuine product facts and the tone, but drop the creator's unverifiable personal testimonials and any specific discount figure — replace them with claim-free wording. Arturo explicitly rejects carrying those over, noting such offers are usually best left to the real listing.
- Sub-titles and visual overlays are a **separate finishing pass on the already-rendered MP4** (do not re-run the builder). **Measure the reference's caption style on its own frames before styling anything** — never assume white-text-with-outline. When the reference uses keyword captions, Arturo expects them in **one single line and short**, not the whole spoken sentence wrapped over two rows. Reproduce only the overlay types actually present: a reference with an opening headline and intermittent listing/review panels does not authorize full-time caption pills or an inherited end-of-clip overlay set from another case. **Lay the script lines against the shot timeline before writing the captions**: the reference's captions track its own shots because it was shot and narrated together, so a newly written script drifts and a caption ends up describing something the image does not show — order the lines so each one's measured voice window lands on the shot whose content it describes (procedure in `references/creators-research-video-breakdown.md`), and re-check the final render frame by frame. **Verify every caption magnified on the rendered PNG, never on a scaled contact sheet**: a wrong box colour (dark text on a black box) is invisible at thumbnail scale and once reached a delivered export. Recipe, measurement pitfalls and the PNG-sticker generator: `references/creators-research-video-breakdown.md` and `scripts/caption_stickers.py`. **Receta completa del tramo final (captions, remux del audio, emojis e insignias quemados con ffmpeg, y qué hacer con las tomas crudas que él manda): `references/recreated-video-montage-and-captions.md`.**
- **Preferred implementation: the prop-driven Remotion composition `caption-overlay`** in `ttchop-post_templates` (`src/CaptionOverlay.jsx`, registered in `Root.jsx`) — Arturo picked it over the one-off ffmpeg stickers because it is versioned and re-usable. One composition covers captions, the end-of-clip tag, the arrow, the disclaimer and the `endCard` (closing cover frame: product frame + translucent black scrim + outlined text, stored FULL-FRAME as a still, default only the last frame) — **when that closing frame already carries the product's own brand label on screen, the overlay brand text is redundant and he asks for it to go: leave `endCard.text.lines` empty and `endCard.scrim.opacity` at 0 so the cover is just the product**, and export that last frame as the standalone cover PNG (the same rule applies to any label or price text the reference does not show). Base video goes in `public/` (gitignored) and only props change between recreations.
- Verify the closing card by extracting the **exact last frame** (`-vf "select='eq(n,<frames-1>)'" -vsync 0 -frames:v 1`); `-sseof` and `select='gte(n,…)'` return a different frame and make a present card look missing. Keep `<OffthreadVideo>` mounted when adding overlays so the audio timeline is untouched, and export the closing frame as a standalone PNG cover. **The composition's length comes from the props, not from the template**: before rendering a video longer than the previous case, run `npx remotion compositions index.ts --props=props.json` and check the reported frame count, passing `"duration": <base seconds>` in the props — a stale hardcoded `durationInFrames` truncates the render (Remotion refuses to render past it, and a mid-length video looks fine until it doesn't). **Los props base están en §«Opción elegida: Remotion»; `caption-overlay` admite además props OPCIONALES y retrocompatibles** para las referencias que traen esos overlays: `warningBand` (banda de aviso con fondo de color, p. ej. el 「CUIDADO」/「偽物に注意」), `productImages` (imágenes del listado con su caja x/y/w/h y tiempos escalonados) y `panels` (reseñas/vendedor con los datos verificados) — pásalos en vez de hornear PNG aparte. **Si un caso necesita un overlay que la composición todavía no tiene** (una banda de aviso, imágenes del listado, paneles de reseñas/vendedor), **extiéndela con props OPCIONALES retrocompatibles** en `ttchop-post_templates` —default `null`/`[]`, de modo que los props de los casos anteriores sigan renderizando igual—, commit+push (TTC-41) **sin deploy**, y dilo en el informe como un cambio de código compartido. **La banda de rótulos no es fija:** el default `centerY 505` está pensado para el plano de la referencia; en un material más cerrado tapa cara y producto y hay que bajarla (se usó 1560 y 1660 según el caso) — elige la altura mirando el material real, verifícala ampliada y comprueba que no choque con los insertos ni con la flecha. Su `calculateMetadata` saca la duración del **máximo de los `end`**: cerrar captions/tag/disc **exactamente en la duración del base** (redondeado a fotogramas) o el render trunca el cierre o deja cola. **Y `build_recipe_from_plan.py` exige `--audio-duration <segundos>` siempre que `--audio` sea una URL** (si falta, aborta con "`--audio-duration` is required when `--audio is a URL`"); con un archivo local no hace falta. **When only the script or the voice changes, never re-run the montage**: rebuild the base (the existing montage's video stream + the new voice, AAC) and re-run only the caption pass — the ~18 min `collage_builder` run is untouched, so a mid-flight script fix costs minutes instead of half an hour, and it is safe to send him the caption-less cut as soon as the montage lands while the caption render runs in parallel.
- When he is about to **shoot his own footage** for a recreation, the deliverable is the **HTML shot list** (`scripts/shotlist_html.py`): one small card per shot with minimal text (número, duración, encuadre, una línea de acción), switchable in-page between **`Grouped`** (by shot type, so he films each group in one pass) and **`By edit order`** (edit order), and also published to the Lemon Sushi FTPS with the public link. **Deliver the page in English** — Arturo asked for it: the builder's UI strings are hardcoded in Spanish, so translate the `shotlist.json` (groups, hints, `enc`, `act`) *and* post-process the generated HTML (`lang="en"` plus the fixed strings), then grep the result for Spanish leftovers before publishing; keep the Spanish JSON beside it if he wants it later. Show each shot as a **6 fps GIF cut from the reference** (`scripts/make_shot_gifs.py`) rather than a still whenever the shots carry motion: serve the GIFs as separate lazy-loaded files beside the HTML and keep the embedded still as the offline fallback, because inlining them all takes the page past 10 MB. Snapshots come from the **middle** of each shot; label contact-sheet tiles with their frame number before reading them and key every annotation to the original frame index (merging false cuts renumbers shots and shifts descriptions onto the wrong photo). **Verify the published page animates for real** — every `img` resolving to a `.gif` and zero fallbacks — because the builder's 5th argument is the GIF *route prefix*, and a wrong value makes every `src` 404 and silently falls back to the embedded stills; and keep the English pass as the re-runnable `scripts/translate_shotlist_html.py`, since each rebuild regenerates the HTML and wipes it. See `references/creators-research-video-breakdown.md`.
- **The published post's title and hashtags are the last deliverable of a recreation.** When he asks for them, answer with the **plain copy-paste block** (title in the target language, hashtags on the next line) — no options list, no explanation, no translation unless he asks for one. Derive it from the reference post's structure but **never carry over the reference's claims**: no inventory claims, no price or discount, and **no colour if the recreation's script deliberately does not name one**. Keep the campaign hashtag the reference uses (that is what marks the post as affiliate) plus the product tags, ~5 total; if his affiliate programme mandates a specific tag, that wins and say so.
- **To decide whether a recreated shot works, deliver the paired GIF review page instead of arguing it in prose.** Arturo judges visually and asks for exactly this kind of artefact; when the question is "does this shot work", build one side-by-side animation per shot (**left = the reference, right = our cut**, same length and framing, grouped like the shot list, with the shot's `enc`/`act` as the label) and let him call it. Cut our half out of the **finished montage** at the builder's **measured** segment durations (not the theoretical ones — frame rounding shifts them), then `hstack` both sides at one height, publish with lazy-loaded GIFs under `sbs/`, and verify every `img` resolves to a `.gif` before sending the link. Recipe, labelling and what the pairing typically reveals: `references/creators-research-video-breakdown.md`. The same page pattern carries the **stills** review (reference frame | our still, grouped, with your own doubts flagged in orange), and that is the page he approves the stills from. It also extends to the **status board of all shots** he asks for mid-case ("the original gifs side by side of all the shots, the approved videos and the approved images"): reference GIF | that shot's real asset — the corrected `recordings/` piece when the shot is approved as video, the exact approved still otherwise, stills turned into static clips of the shot's length so they stack — each card tagged `approved video` / `approved image` / `pending decision`.
- **A failed shot fails on its LOOK or on its ACTION — ask which, and never animate before the stills are approved.** After the paired-GIF review Arturo names the shots that did not pass, and he wants the fix in that order: **one approved still per shot first, and the video only after he approves the stills**. Build each still from **that shot's own reference frame** (`google/nano-banana-edit`, `image_urls: [<public URL of the frame>]`, `aspect_ratio` and `image_size` `9:16`; kie fetches the input by URL, so publish the frames publicly under `refs/`), **after checking that each extracted frame really belongs to its own shot** — the analysed cut boundaries drift by up to a few tenths of a second, so a window can capture the NEXT shot's action (two adjacent frames came out swapped: the "stretch the strand" base was actually the blow-dry). When you hand him a still batch, say plainly that only images are being generated, no video, and what it costs — he asks for that reassurance explicitly. asking in one pass for the creator's burned overlays to go (top caption line, emoji sticker, numbered step badge) while framing, crop, background and lighting stay identical, **the same woman and the same hair as that frame** appear, now fully clothed in a plain black t-shirt that covers her shoulders and chest — what he rejects is a bare shoulder, a bare chest, a low neckline or bare forearms, while a sleeve ending above the elbow is fine (the last still he approved wears a short-sleeve black tee) and only the hands show when the action needs them — **keeping the pose and head angle of the reference frame: do not force her head away and do not hide it, a visible cheek or a profile is what the reference itself shows and he accepts it**, and the hair carries the shot's real state (dry and frizzy for the "before" group, glossy for the "after"). Copy-ready batch script with the fidelity, clothing and face locks already written: `templates/still_batch_kie.mjs`. Send the stills as individual PNGs, state plainly which came back usable (shots whose reference frame shows hands or bare skin are the risky ones and may need your own footage instead), and run image-to-video only on what he approved. **Al animar, el modelo abre el plano y descubre la cara aunque el prompt diga `Camera completely still`:** el primer cuadro fija el encuadre del still, pero el movimiento mete la cabeza y el perfil en cuadro (siete clips salieron así). Si eso no se quiere, añadir *"her head and face stay exactly as in the first frame, only the hair moves"*. Y un `state: fail` con `failMsg: Internal Error` es transitorio y **no se cobra**: relanzar el mismo plano tal cual (pasó con uno de ocho) en vez de cambiar el prompt. Diagnose the ACTION as well as the look before spending video credits — the per-shot action strip in `references/creators-research-video-breakdown.md` is what makes that call, and **every video prompt must reproduce that shot's real action**, not a generic "the hair sways slightly": a shot where the reference stretches a lock, moves a dryer or brushes the hair does not match a vague motion even when the framing matches. **When your own material cannot perform the action** — an approved AI clip with no hands, a still with no brush — say so before animating and offer the three honest options (let the model invent it, keep it subtle, or he records it); never promise movement the material cannot produce. He asks this directly ("did you review the movements of each one?"), so answer with the per-shot review, not reassurance. **Quote the price lever before a video batch**: the cheapest resolution tier runs about two thirds of 1080p (≈20 vs ≈30 credits per 5 s clip, 1 credit ≈ $0.005) and since each clip is used for 0.4–1.1 s in the cut, the low tier passes on short b-roll. **Rule a still pass or fail only after looking at it magnified, region by region — never on a contact sheet.** Faces, bare skin and hands are exactly what a 4-up sheet hides: on the scaled sheet one image looked face-free and another looked mildly compromised, and magnified quadrant crops showed the opposite (a full face with eye and nose in one, nothing in the other). Crop the top band and the hand region per image, read those, and only then give him a verdict — and correct yourself out loud when the close look contradicts what you already told him. Two domain calls that follow: a **darker hair tone on wet or blow-dry shots is natural**, so it is not a defect — only a colour jump between **dry** shots is; and the model returns about **768×1344** even when asked for 9:16, so normalize before any montage.
- **A still set has to read as ONE film: lock a canonical look before generating, and never ask the model for "a different young woman" per shot.** `nano-banana-edit` invents a fresh subject from a loose noun phrase, so a per-shot "different woman" produced four hair tones and two lengths across one batch of eight and six of them were rejected — consistency outranks variety because the set is what sells. **Take the canon from the reference's own frames — the hair tone, length and texture as they actually appear there — never from a spec you invent**, and repeat that wording in every prompt; where the model takes several inputs pass the canonical image as a **second** `image_urls` entry with "same woman as the reference image", because text alone does not hold the tone (a cool-ash tone locked by hand became the outlier he rejected). **Name the exact file version you inspected** (`shot10_v2` versus `shot10_v3`): every shot exists in several passes, and a verdict quoted from the wrong one is a false verdict — a face-free claim came from the previous batch while the published file carried the face. **When he answers "these did not pass" without reasons, ask which shots and on what — look, action, exposed skin, or hair — before spending another round**: his bar differs from yours (he rejected two you had passed and approved two you had flagged), and guessing the reason is what turns one pass into five. Make the "before" visibly dry and dull and the "after" glossy, or the transformation does not read. Before sending a batch, tile **the outputs against each other** — a per-pair comparison hides exactly that drift. If he asks whether the model was fed the same input image, answer with hashes at both ends (local frames, each public URL, each output): identical-file suspicion is settled by data, never by reassurance.
- **Before building the montage, `ffprobe` every clip Arturo delivers** and report resolution, fps, **SAR** and total runtime: that is what decides the crop/upscale and whether the frame rates are uniform. **AI-generated clips (Wan 2.6 / Seedance via kie.ai) carry an undefined SAR that is almost but not exactly 1:1** (`sample_aspect_ratio=N/A` in the container, `10240:10239` in the frames), while phone recordings and ffmpeg-made cards are `1:1`. ffmpeg's `concat` demands identical size **and** SAR, so mixing them aborts the whole montage (`Input link in0:v0 parameters (size 1080x1920, SAR 10240:10239) do not match the corresponding output link ... SAR 1:1`). Normalise every AI piece with `ffmpeg -vf "setsar=1"` before uploading it to `recordings/` and re-verify with `ffprobe -select_streams v:0 -show_entries stream=width,height,sample_aspect_ratio,r_frame_rate -of csv=p=0 clip.mp4` (want `...,1:1,30/1`); the builder's own pre-pass does **not** correct it because `scale` preserves the input SAR. The same failure hits a **landscape take** even when its own SAR is 1:1: the builder scales any 16:9 source to cover 1080×1920, which needs a **fractional width** (1280×720 → 3413.33 px, 1920×1080 → 3413.33 too) and ffmpeg compensates by stamping `SAR 10240:10239` on that segment, so `concat` aborts with exactly one mismatching input. Fix it as data, without touching the builder: pre-crop and pre-scale the landscape piece yourself to 1080×1920 with `setsar=1` (`-vf "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1"`); the builder's pass then becomes an identity scale and keeps SAR 1:1. Diagnose by ffprobing the builder's own segments — a failed run leaves them in `/media/collage_temp/trim_*.mp4`, so one quick loop over them names the guilty clip in seconds. Use the folder the clips actually landed in (he has dropped them in `recordings/` instead of `assets/video/`). **When a case folder moves or is renamed, repoint every hardcoded path, not just the recipes:** the on-PC helper `D:\staging\hermes-transcription\transcribe_creator_ref.py` builds the case path from a constant too (now `Tiktok\hamaca\edits`), and a stale one dies with SMB `NtStatus 0xc000003a` before transcription starts, which looks like a broken transcribe setup rather than a moved folder. Landscape 1920×1080 input crops to 607×1080 and is upscaled ~1.8× to 1080×1920 — flag it and use the best scaler, and never mix frame rates: the builder concatenates clips as-is (it sets no `-r`), so a 60 fps clip yields a 60 fps montage that the 30 fps Remotion pass then conforms back. **Check the trimmed window of every shot on the finished render before delivering**: the recipe's default cut lands ~35% into each clip, which can be after the product has left the frame (his clips keep rolling), so the shot plays as an empty room while a caption sits on top — re-cut that clip to where the product is visible, often the clip's START, editing the recipe JSON and re-running only the builder (then base + caption pass again). **If instead the product sits at the EDGE of a landscape clip, no trim window can save that shot**: the builder keeps only the centre 607 px of 1920, so a take where the person is centred and the product hugs the frame edge cannot show both. **Resolve display orientation before deciding to rotate or crop a landscape raster.** Inspect `side_data_list`/Display Matrix and a decoded frame: 3840×2160 with ±90° rotation can already display as native portrait. Do not rotate it twice or crop its centre as if it were a true landscape composition. Only when the decoded image remains sideways and visual evidence confirms the intended portrait orientation, rotate a separate derivative rather than cropping: `ffmpeg -vf transpose=1` (clockwise) turns the 16:9 take into a full-height 9:16 piece in which the product stands upright and its label stays readable, whereas cropping the centre loses both the subject and the label; a shot of two product bottles that arrived landscape was only usable this way. Rotate it, then normalise it like every other piece (`scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,setsar=1`), keep the rotated source beside the case so it can be sent on its own, and only fall back to replacing the take (a different time window of the same product, so it does not look duplicated) when rotation genuinely cannot save the shot — proving any candidate window by extracting frames with the builder's own crop filter BEFORE paying the ~18 min rebuild; procedure in `references/creators-research-video-breakdown.md`.
- **Antes de regenerar un análisis, búscalo en el caso.** Si Arturo avisa que un dato «seguro ya se hizo antes», revisa primero el caso (`shotlist.json`, `intervals.json`, recetas, `variation_prep/`, `input/clip_map/`) y no repitas el trabajo; si de verdad no existe, hazlo una vez y guárdalo en el caso. Un análisis que solo quedó en la caché temporal se perdió y hay que rehacerlo: eso es lo que él quiere evitar.
- **Mide la cobertura de tus grabaciones contra el desglose de la referencia, no contra un comercial ideal.** Antes de decir qué le falta al material propio (afeitado sobre la piel, aparato encendido, inserto de baño), comprueba que esas tomas existan en el desglose: no son «faltantes» si la referencia tampoco las tiene. Arturo graba siguiendo el HTML —«yo seguí el desglose del html, compáralo con eso»—, así que la comparación es toma de la referencia → clip propio, con su ventana útil. Si una toma que sí está en la referencia no tiene equivalente, propón el sustituto concreto con su ventana y deja que él elija entre las alternativas; no lo des por resuelto ni cambies el escenario por iniciativa propia. **Sus recordings van numerados con el número de la toma del desglose** (`01A`/`1A`… = toma 1…): trátalos como la toma de esa referencia, no como un «sustituto» de ella, y no anuncies una sustitución solo porque tu clip ocurre en su casa en lugar del escenario del original — lo que se clona es el tipo de toma y su función, y él graba justamente para cubrirla. **Y su numeración manda sobre tu criterio de contenido:** si tu mapa sugiere cruzar tomas porque el detalle del cabezal o la caja encajan mejor en otra posición, no lo apliques por tu cuenta — propón el cruce como una opción explícita en una línea y entrega con el mapeo 1:1 por nombre (`8→8A`, `10→10A`); él corrige el cruce y espera que el nombre gane.
- **El texto del desglose es una lectura asistida: verifica el GIF antes de citarlo como hecho.** Cuando le expliques qué muestra una toma «según el HTML», extrae un fotograma de su GIF y míralo primero; si la descripción publicada es aproximada, corrígela al explicarla en vez de repetir la etiqueta. Confirma también dónde vive esa descripción (qué número de toma y en qué vista del HTML) para que él pueda abrirla directamente.
- **Keep every re-usable artefact with the case or in the versioned toolkit** — props, recipe, thumbnail frame,  `shotlist.json`, helper scripts, the copy of the delivered audio, and the contact sheet plus per-clip
  content descriptions of his own recordings (`<caso>/variation_prep/`, y `input/clip_map/` con `clip_meta.json`, `clips_por_idea.json` y hojas de contacto) — a variation that reorders shots
  cannot be redone without that map. **El mapa debe registrar, por clip, la ventana útil** (tramo en % donde el producto se ve bien) y los defectos que la recortan: arranque sin producto, cola muerta en la que la persona sale del encuadre, acción que solo ocurre en la segunda mitad, o dos objetos en mano. Los `trimStart`/`trimEnd` de la receta se eligen DENTRO de esa ventana; un recorte a ciegas deja el producto fuera del cuadro mientras el caption sigue encima. Anota también la **orientación real de despliegue**: un MP4 puede reportar raster `1920x1080` y llevar `rotation=90`, o sea que al decodificar es 1080×1920 — un mapa que lo dé por horizontal manda a recortar algo que no hacía falta. **Leer mucho del NAS desde vps-tools es lentísimo (~0.1 MB/s)**: para
  volúmenes usar el montaje CIFS de vps-projects (`/mnt/polaris`, solo lectura) o la PC con el share
  montado, y traer a vps-tools solo los fotogramas; así se hizo el mapa de clips de `12_suitcase` sin
  copiar los 432 MB. El montaje corre en vps-projects leyendo el montaje CIFS, pero ese enlace rinde **~0,12 MB/s** (243 ms de latencia medidos), así que allí el montaje está dominado por la lectura del NAS. **La PC es la vía rápida y ya está probada:** mismo montador y misma receta dieron **10.4 s en la PC frente a 213 s en el VPS** (~20×) con salidas equivalentes (SSIM 0.987). Requisitos, montador adaptado a Windows, runner `psrun.py` y trampas en `references/montage-on-pc.md`; si Arturo pregunta si la PC sería más rápida, contesta con esas cifras **medidas** de ambas máquinas, no con una estimación. Profile scratch is pruned mid-task and `public/` is gitignored, so an artefact left only there (or a runbook that says "documented in the session chat") is not reproducible: re-fetch the helper from `ttchop-server/scripts/creators/` when a local copy disappears.


---

### Copiar los overlays de la referencia: medirlos, no estimarlos (2026-12-09, caso 41_xbx)

Antes de escribir los overlays de una recreación, **mide los de la referencia sobre sus propios cuadros**:
extrae un cuadro cada 0.5 s (`fps=2`), móntalos en hojas de 16 con el segundo quemado y localiza cada
overlay (tarjetas, paneles); después saca el cuadro exacto **a tamaño completo con una rejilla al 10 %**
dibujada (`drawgrid=w=iw/10:h=ih/10`) y lee su caja en **porcentaje** del cuadro. En el caso 41 quedó así:
3 tarjetas en x5–33/70–96 % (y12–36 %) y x32–68 % (y57–88 %) durante 0.4–5.2 s; panel de listado
x17–84 % (y57–67 %) en 13.2–18.5 s y 18.9–23.9 s; rótulo con centro en **y 51 %** (979 px a 1080×1920).
A 1080×1920 eso son cajas exactas que se pasan tal cual a los props (`productImages` con `x/y/w/h` y
ventana, y `pill.centerY` para el rótulo).

### Las tarjetas del gancho van donde apunta el dedo (2026-12-09, caso 42)

Arturo lo repite seguido: las imágenes overlay que aparecen **cuando el presentador las está señalando**
tienen que quedar **en la dirección en que apunta el dedo** y **en el cuadro en que las apunta**, no en una
posición fija heredada del caso anterior. El gancho «esta es falsa» del caso 42 quedó así, medido cuadro a
cuadro sobre el shot 1 ya montado (20 cuadros cada ~0.23 s):

| Cuadro | Dedo | Tarjeta |
|---|---|---|
| 0.1–0.8 s | arriba-izquierda | `42b_img_1` · `x=40 y=90` · start **0.15** |
| 1.7–2.6 s | arriba-derecha | `42b_img_3` · `x=740 y=90` · start **1.70** |
| 2.9–4.5 s | abajo (pecho) | `42b_img_4` · `x=390 y=1180` · start **2.90** |

Reglas que salieron de ahí: (1) el `start` de cada tarjeta cae en el **señalamiento**, no en el comienzo de
su frase; (2) con una tarjeta abajo hay que **subir la `warningBand`** (se usó `centerY 950` en vez de 1150)
para no encimarse; (3) el layout del precedente `props19` (`y=90`, `x=40/390/740`, `0.3/1.2/2.1 s`) es un
punto de partida, **no** un valor universal — el material propio señala distinto. Verifica con stills
(`npx remotion still index.ts caption-overlay out.png --frame=N --props=props_42B.json`) antes del render
completo: 4 stills cuestan segundos y evitan repetir un render de 4 minutos.

**Procedimiento reproducible (lo que funcionó, paso a paso):**

1. **Leer la doc antes de actuar** (esta sección + §«Copiar los overlays de la referencia» + `props19.json`).
2. **Extraer el shot cuadro a cuadro de TU montaje ya armado** (no del bruto ni de la referencia): ~20
   cuadros cada ~0.23 s (`ffmpeg -ss $t -i <BASE>.mp4 -frames:v 1 -vf scale=200:-1 sf_$i.jpg`) y montarlos en
   una rejilla `hstack=5` × `vstack=4`. Abrirla con visión y anotar por cuadro hacia dónde apunta el dedo.
   Repetir sobre el shot 1 de la referencia para ver el patrón buscado (las tarjetas **siguen al dedo**:
   arriba cuando señala arriba, y bajan al pecho cuando señala abajo).
3. **Traducir cada dirección a `x/y` a 1080×1920** y poner el `start` en el cuadro del señalamiento.
4. **Verificar con stills** (`npx remotion still index.ts caption-overlay out.png --frame=N --props=…` para
   los frames de cada tarjeta, montarlos en hoja y mirarlos) **antes** del render completo; ajustar y repetir.
5. **Render final** + remux del AAC por copia (`-map 0:v -map 1:a -c:v copy -c:a copy`) + QA (duración,
   cuadros, `volumedetect`, decode). Recortar el shot 1 aparte (`-t 4.6`) para mandarlo solo.
6. **Documentar** el caso aquí y en el skill (`references/photo-overlays.md`).

- **La referencia puede NO tener CTA.** El caso 41 no lleva etiqueta ni flecha al final (verificado en su
  último cuadro). Se reproduce igual y **se dice**; no se le añade el cierre de otro caso.
- **Trampa de muestreo:** `-ss` **antes** de `-i` (búsqueda rápida) puede devolver **otro cuadro** — me dio un
  «verde» que no existía y casi me hizo reportar un cuadro malo del material. Para verificar y medir, `-ss`
  **después** de `-i` (búsqueda exacta) o extraer con el filtro `trim`/`select`.
- **Trampa de Pillow:** en esta versión, dibujar con relleno **semitransparente** sobre una imagen RGBA
  (`ImageDraw.Draw(im, "RGBA")` + `fill=(255,255,255,18)`) **reemplaza** el píxel en vez de mezclarlo: dejó
  las tres tarjetas del gancho **en blanco**. Se hace con `Image.alpha_composite` (o se omite el velo).
- **Clips verticales por metadata:** un MP4 puede reportar 1280×720 en el contenedor y traer la rotación en
  la matriz de la pista, así que **al decodificar sale 720×1280**. `ffprobe -show_entries stream=width,height`
  **no** lo muestra: se comprueba extrayendo un cuadro y midiéndolo. En el caso 41 esto evitó el recorte
  (no había pérdida) y corrigió un diagnóstico mío equivocado («tus grabaciones son horizontales»).
