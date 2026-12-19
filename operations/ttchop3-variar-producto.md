---
title: Variar una publicación por producto (caso multiproducto) en ttchop3
created: 2026-12-11
updated: 2026-12-11
type: runbook
tags: [ttchop3, video, runbook, automatizacion]
status: active
confidence: high
related: [ttchop3-pasos-sin-llm, ttchop3-llenar-publicacion, ttchop3-acceso-agentes]
---

# Variar una publicación por producto (caso multiproducto)

> ⚠️ **REGLA DE ARTURO (2026-12-17, literal): «No comiences con variaciones que no te pida».**
> Las variaciones A/B/C **no se arrancan por iniciativa propia**, ni siquiera cuando el material ya está subido y
> la variación sea «barata» (mismo guion, solo montaje): si detectas que falta una variante, **propónsela y espera
> su OK**. Aplica a esta familia (multiproducto) y a cualquier otra variación (reordenamiento, idioma, producto).
> Motivo: una variación son horas de trabajo y publicaciones extra que él no pidió; el reparto de qué se produce
> lo decide él, no el agente.

Un **caso multiproducto** (módulo 3 con `multiproduct: true`) trae en el **módulo 5** las grabaciones de
**tres productos** en series **A/B/C** — no son variantes de la misma toma, son **tres productos distintos**
— y por eso da **hasta tres videos**, uno por producto. La variación **no se hace de cero**: se **duplica**
la publicación y se cambia solo lo que depende del producto.

Scripts (en `tools/ttchop3/`, copia en `vps-projects:/root/`): `tot3_variar_producto.mjs`,
`tot3_cambiar_producto.mjs`, `tot3_registrar_montaje.mjs`. Corren **en vps-projects** (token del CLI de
Firebase + el `src/lib/project.js` de la app). Todos son **dry-run por defecto** (`--write` para escribir).

## Checklist completo (lo que hay que cambiar, en orden)

| # | Módulo | Qué se hace | Script / cómo |
|---|---|---|---|
| 1 | 5 y 7 | **Duplicar** y dejar la serie del producto nuevo | `tot3_variar_producto.mjs` |
| 2 | **6 producto** | Poner la ficha del producto de esa serie | `tot3_cambiar_producto.mjs` |
| 3 | **8 guion** | Reescribir **solo las líneas con claims del producto anterior** | a mano (ver abajo) |
| 4 | **9 voz** | Regenerar **solo esas líneas** y cuadrarlas a la duración de las viejas | `tts_lines.mjs` + `atempo` |
| 5 | **11 overlays** | Corregir los captions de esas líneas y **reajustar sus tiempos** | `props.json` + Remotion |
| 6 | **12 portada** | **Thumbnail nuevo** (fotograma propio + texto nuevo) en el **último cuadro** | ver abajo |
| 7 | **13/14 montaje** | Re-render con la receta, remux y subir | `collage_builder` + Remotion + `tot3_registrar_montaje.mjs` |
| 8 | **15 copy** | Título y hashtags nuevos (sin precio, % ni urgencia) | aparte, lo pide Arturo |

## 1. Duplicar y cambiar la serie (módulos 5 y 7)

```bash
node tot3_variar_producto.mjs <srcId> <letraOrigen> <letraDestino> <sufijoId> [--write]
# caso 33: A -> B
node tot3_variar_producto.mjs tiktok-7713361824346852626 A B -B --write
```

- Usa la función **`duplicatePublication`** de la app (misma forma que el botón «duplicar»): copia nombre,
  parámetros, producto, guion, desmenuzado, mapa (7) y **rutas** del media (5); resetea `status`,
  `published`, `postUrl`, `metrics`, `costs` y los módulos **16/17**.
- Renombra el original con la letra (`… A`) y la copia con la otra (`… B`); id `<pid>-B`.
- **Quita del 5 las grabaciones de la serie origen** y **del 7 las filas que apuntaban a ella**. Se casan
  **por la ruta del objeto**, no por el nombre del archivo (en el 7 el `finalName` puede faltar).
- ⚠️ **El montaje (13) y el 14 SÍ se copian** → la copia nace con el video del producto anterior y sale
  como `TERMINADO` en el estado del canal. Es lo esperado: el 13 se reemplaza en el paso 7.

## 2. Cambiar el producto (módulo 6)

```bash
node tot3_cambiar_producto.mjs <pid> <letraSerie> [--write]
node tot3_cambiar_producto.mjs tiktok-7713361824346852626-B B --write
```

- Toma el **nombre completo del producto del `tag` de la serie** (186 chars en el caso 33) — **sin el
  prefijo de campaña** (p. ej. `【年末大感謝祭！】`) — y la ficha del **catálogo del canal**.
- Del catálogo usa **la entrada que trae `description`** (regla: para claims), no la marcada `top`.
- Escribe `name`, `productId`, `url`, `store`, `price`, `image`, `sold`, `reviews` y una `note` con de dónde
  salió. `hasOutput(6)` exige `name`; `missingInputs(6)` exige `url` **o** `productId`.
- Ojo: el **precio cambia según la campaña** (el mismo PDP estaba a ¥3,730 en la entrada de Black Friday y a
  ¥2,818 en la de 年末大感謝祭). Se anota en la `note`.

## 3. Guion (módulo 8): solo las líneas con claims del producto anterior

No se reescribe el guion entero: se marcan las líneas que dicen algo **exclusivo** del producto anterior.
En el caso 33 (mini afeitadora → body shaver VIO) fueron **2 de 6**:

- L3 `0.05mmの極薄メッシュ … この小型シェーバー` → malla de **0.05 mm** (claim de A) y «pequeña».
- L4 `長い毛用のトリマー付き …` → trimmer «para pelo largo» (matiz de A).

Las líneas 1, 2, 5 y 6 (problema genérico, gancho, oferta y CTA) **no** se tocan. Se anota el par
antes → después para la bitácora.

## 4. Voz (módulo 9): regenerar solo las líneas cambiadas y cuadrarlas

```bash
node tts_lines.mjs lines_new.json /ruta/audio_new      # PumaVoice01, eleven_v3, ve7BOdejheJbgrBriBx4
```

- **Las líneas van a 1.0× y el máster a 1.2×**: la duración objetivo de cada línea nueva es
  `duración_original / 1.2`. En el caso 33: L3 **7.549 s** → 6.291 s; L4 **5.878 s** → 4.898 s.
- Se ajusta con **`atempo`** (conserva el tono): `atempo = dur_nueva / dur_objetivo`. Si sale fuera de
  ~0.85–1.15, **reescribir la línea** (más corta o más larga) en vez de forzar la velocidad; en la corrida
  real se probaron 3 variantes de L3 y se eligió la de 7.628 s (atempo 1.01).
- **Precisión**: el mp3 corta en cuadros de 26 ms, así que ±30 ms es el límite real; basta (1 cuadro de
  video a 30 fps = 33 ms).
- **Reconstruir el máster desde los 6 segmentos** (cada uno con `atempo 1.2`; los nuevos ya a 1.2×),
  **no** cortando el mp3 viejo por tiempo: al cortar por tiempo se comen milisegundos del final de la línea
  anterior y se cuela un trozo de la vieja.
- El total debe quedar **≥ la duración del video** (31.1 s): si queda corto, `apad=whole_dur=<video>`.
  Motivo: `collage_builder` cierra con **`-shortest`** y una voz más corta **corta el último cuadro**, que
  es la portada.
- **Verificar por transcripción** (faster-whisper `small`; ver el pitfall de PyAV) que el orden y las
  fronteras siguen bien.

## 5. Overlays (módulo 11): captions y tiempos

- Se cambia el texto de los captions de las líneas tocadas (uno por línea del guion, frase clave corta):
  L3 → `銀イオン抗菌メッシュ`, L4 → `VIOも全身もこれ1台`.
- **Se reajustan los tiempos a las fronteras reales del máster nuevo** (no se dejan los del anterior): en el
  caso 33 quedaron `0 · 7.48 · 12.02 · 18.30 · 23.17 · 25.64` (antes 7.52/12.09/18.42/23.33/25.84).
- El tag `「ここからチェック」`, la `arrow` y el `disc` del cierre se mueven **con el último tramo**.

## 6. Portada / thumbnail (módulo 12)

- La portada es un **fotograma crudo** del propio material (1080×1920, **sin texto**) + el texto que dibuja
  Remotion (`endCard.text.lines`, `fontSize 80`, `centerY 378`, blanco con contorno `#101010`, scrim 0.28).
- **Elegir el fotograma donde el producto se reconoce** y la parte de arriba queda despejada (pared). En el
  caso 33 se usó **09B a 4 s** (producto en la mano, cabeza centrada). No sirve el último cuadro del
  montaje: ahí el producto sale diminuto.
- Texto nuevo por producto: caso 33 → `全身これ1台 / ボディシェーバー`.
- **Va en el último cuadro** (endCard de 1 frame): comprobarlo extrayendo el frame final del MP4.

## 7. Montaje (13/14) y registro

1. Base: si solo cambió el audio, **no hace falta re-cortar** —
   `ffmpeg -i base.mp4 -i vozNueva.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -shortest base_new.mp4`.
   **Excepción:** si el montaje original lleva algo horneado en los primeros cortes (p. ej. el parche del
   gag del caso 36), se reusan esos cortes **del propio módulo 13** en vez de rehacerlos: ahí están el
   parche, la velocidad y el encuadre exactos. En el 36C se reusaron los 242 primeros cuadros (s01+s02).
2. Copiar la base a `ttchop-post_templates/public/<caso>_base.mp4` y renderizar:
   `npx remotion render index.ts caption-overlay <raw> --props=props.json --crf=18` (~5 min).
3. **Remux** del video del render con el audio de la base: `-map 0:v -map 1:a -c copy`.
4. Preview (3 s · 480 px · 15 fps · sin audio · ~100 KB) y **póster** (último cuadro, `-q:v 2`).
5. Registrar con `tot3_registrar_montaje.mjs`:

```bash
node tot3_registrar_montaje.mjs <pid> <config.json> [--write]
```

`config.json` lleva `video`, `overlay`, `voz`, `portada`, `preview`, `poster`, `props` (para captions/tag/
arrow/disc/endCard), `inputs` y `notas`. Sube cada archivo con **nombre nuevo**, escribe **9, 11, 12, 13,
14** y `coverUrl`/`previewUrl`, y **verifica con `Range: 0-99`**.

## Convención del número de caso en el nombre (2026-12-11)

**El número de caso NO existe como campo en ttchop3.** Sale del **pipeline de producción**: el nombre de la
carpeta de trabajo en vps-projects (`/root/work/NN_slug/`, p. ej. `33_pelapapas`, `42_rasuradora_2en1`,
`43_rasuradora`) y, cuando la carpeta ya no está, de la **bitácora** (`log.md`). ⚠️ No confundirlo con el
número de la **carpeta del desmenuzado** (`creators-research/NN_slug_mx`): es otra serie y a veces coincide
por casualidad (el caso 33 tiene desmenuzado 22, el 36 tiene 36).

**Regla:** el nombre de toda publicación con caso empieza por `NN · ` — número, espacio, `·`, espacio — y luego
el nombre descriptivo. Ejemplo: `33 · Mini rasuradora — adiós a las cuchillas que irritan B`.

Script: `tools/ttchop3/tot3_numero_caso.mjs` (dry-run por defecto; reescribe `name` y `modules.3.data.name`
y guarda los nombres anteriores en `/root/backup_nombres_<fecha>.json`):

```bash
node tot3_numero_caso.mjs tiktok-…=33 tiktok-…-B=33 tiktok-…=36 [--write]
```

Aplicado el 2026-12-11 a 8 publicaciones de Hamaca Shop: 33 (A y B), 36, 38 (la rosa), 40, 42 y 42-copy,
43. **Sin número confirmado:** Gyro Ball (`…900232`, su desmenuzado es `32_gyro-ball`), Corrector de postura
(`…533287`) y Rasuradora 12 en 1 (`…029650`) — estas dos últimas de @geradesantia no tienen número en el
desmenuzado ni en la bitácora.

## Cuando NO hay receta del montaje original

En varios casos (36, 40) el montaje se hizo en la PC de edición y **la receta no queda en el servidor**;
hay que reconstruirla. Recursos:

- **El propio módulo 13 es la referencia**: la hoja de contactos del punto medio de cada corte dice qué
  debe mostrar cada toma, y en el `command`/`note` de los scripts de subida suele estar la tabla de cortes.
- **Fronteras de los cortes**: `ffmpeg -i <m13> -vf "select=gt(scene\,0.15),showinfo" -f null -` da los
  tiempos de cada corte (con 0.15 salieron las 8 tomas del caso 40).
- **Fronteras de la voz**: duración de cada mp3 + pausas; los cortes van alineados a los inicios de línea.
- **Los trim son por contenido**: el mismo instante del clip del producto anterior sirve de punto de partida,
  pero hay que mirar los clips nuevos (hoja de contactos) y ajustar. Los `durations` los fija la voz.

Plantillas listas para adaptar en `tools/ttchop3/`: `plantilla_voz_variante.py` (voz + `fronteras.json`),
`plantilla_montaje_variante.py` (corte por cuadro + concat + mux) y `plantilla_qa_montaje.py` (hoja de
contactos para QA y para elegir el cuadro de la portada).

## Pitfalls

- **Token del CLI de Firebase vencido (~1 h)** → el GET devuelve un cuerpo sin `fields` y el script muere con
  «cannot read properties of null». Refrescar (`firebase projects:list`) **antes** de la tanda.
- **`dec` decodifica UN valor, no el mapa de campos**: hay que mapear
  `Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, dec(v)]))`. Sin eso, `fields` cae en el
  `return null` del decodificador y el síntoma es «documento nulo», no un error de decodificación.
- **`ifGenerationMatch=0` da 412** si el objeto ya existe (p. ej. `media/preview/preview.mp4` de una corrida
  anterior): subir con **nombre nuevo** (`preview_v2.mp4`) o sin la precondición.
- **faster-whisper + PyAV**: `av.open() got an unexpected keyword argument 'metadata_errors'`. Pasar el audio
  como **array float32** (wav mono 16 kHz con `wave` + numpy) en vez de la ruta del archivo.
- **`collage_builder.py` usa `/media/collage_temp` fijo y borra la carpeta al terminar**: dos corridas a la
  vez se destruyen. Comprobar que no haya otra `python … collage_builder` antes de lanzar.
- **Los trim son por CONTENIDO**: los del producto anterior sirven casi todos, pero hay que mirar la hoja de
  contacto de cada clip nuevo. Los `durations` los fija el shot (manda el audio): solo se mueve el inicio.
  En el caso 33 solo cambió el shot 8 (en 08B el cabezal está a ~2.5 s, no a 0.3).

- **El catálogo del canal puede traer `productId` vacío y la URL con slug** (`…/pdp/<slug>/<id numérico>`):
  el script toma el id de los dígitos finales de la URL. Sin eso escribía `productId: ""` y una URL
  truncada (`https://shop.tiktok.com/jp/pdp/`).
- **Al registrar, codificar `undefined` revienta**: si el props del render no trae `tag`/`arrow`/`disc`,
  esos campos llegan como `undefined` y `Object.entries(undefined)` truena. Filtrar `undefined` antes de
  codificar.
- **MIME por extensión**: el registro fijaba `image/png` para la portada; si es JPG se sube con el MIME
  equivocado y el `<img>` no carga.
- **Captions sin tiempos**: en el caso 36 el módulo 11 traía `start`/`end` en `null` (los tiempos vivían
  solo en el props del render). Hay que recalcularlos con las duraciones de las líneas + las pausas.
- **Cortar con `-t` redondea a cuadro** y arrastra ~0.1 s por corte: usar `-frames:v N` con las fronteras
  convertidas a cuadros, o los cortes se desalinean de la voz.

## Primera corrida (2026-12-11) — caso 33, producto A → B (VIO)

- **Original** `tiktok-7713361824346852626` → «…irritan **A**» (m5 19: sin serie, A, B, C; m7 19).
- **Copia** `tiktok-7713361824346852626-B` → «…irritan **B**» (m5 **14**: 4 pelapapas + 5 B + 5 C; m7 14).
- **Producto (6)**: `Enchenal Lab ボディシェーバー メンズ … VIO対応 … 3in1` (`1736656134341756704`,
  ¥2,818, 3.2K vendidas, 150 reseñas).
- **Guion (8)**: 2 de 6 líneas cambiadas (L3 y L4). **Voz (9)**: L3 6.32 s y L4 4.91 s (objetivo
  6.29 / 4.90); máster **31.19 s**. **Rótulos (11)**: `銀イオン抗菌メッシュ` y `VIOも全身もこれ1台`.
  **Portada (12)** nueva: 09B a 4 s + 「全身これ1台 / ボディシェーバー」.
- **Montaje (13/14)**: 1080×1920 · 30 fps · **933 cuadros · 31.1 s · 36.3 MB**; audio −17.7 / −0.3 dB.
  Registrado y verificado (6 medios 206). Entregado por Telegram como video (`message_id` 9374).
- **Pendiente:** el **copy (15)** sigue siendo el del producto A (título con claim de 0.05 mm).

## Segunda corrida (2026-12-11) — caso 40, producto A → C (多機能トリマー)

Caso que había quedado **a medias** y se cerró. `tiktok-7715482989517458695` → «…A»; copia
`tiktok-7715482989517458695-C` (m5 16: sin A + B + C).

- **Producto (6)**: `Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー … アタッチメント付き`
  (`1735290027543529248`, ¥2,998, 4.7K vendidas, 146 reseñas; entrada `p_yreh0bj7r`, scrape 2026-12-09).
- **Guion (8) y voz (9): SIN CAMBIOS.** A diferencia del 33, el guion del A **no** tenía claims exclusivos
  del producto A («lo que toca la piel es la malla/red y no la cuchilla», «sin rastrillos», «recargable»:
  los tres valen para el C). **Regla que sale de aquí: revisar los claims uno por uno antes de decidir que
  hay que rehacer la voz — a veces la respuesta es que no cambia nada**, y entonces no se regenera ni la
  voz, ni los rótulos (11), ni el texto de la portada. Solo el **producto (6)** y el **montaje** cambian.
- **Montaje (13/14)**: mismas 8 tomas y duraciones que el A (`39·61·91·168·90·180·75·67 = 771 cuadros ·
  25.7 s · 1080×1920 · 30 fps`). Se reconstruyó con los clips C eligiendo el inicio **por contenido**.
  Cadena: FFmpeg (Lanczos + concat por cuadro) → `remotion caption-overlay` con `props_40C.json` → remux.
- **Reparto real de las tomas** (el orden NO es el de los archivos): s01 222028@0.5 · s02 222051@0.5 ·
  s03 222135@0.5 · s04 222016@0.2 · s05 222121@0.5 · s06 222147@0.5 · s07 222039@0.5 · s08 222039@2.5.
  `20261208_222103.mp4` quedó **sin usar**: es el único clip donde el producto sale de cuadro casi todo el
  tiempo (0.5-1.0 y 2.9-3.8 s, nada en medio).
- **La portada manda sobre la toma 8.** Como la portada (12) es **el último cuadro del montaje**, la toma 8
  tiene que **terminar** con el producto en cuadro: se eligió un inicio (2.5 s) tal que el último cuadro
  muestre la rasuradora. Con el inicio «natural» (0.5) el último cuadro era la cara y la portada salía sin
  producto — y se detecta mirando el cuadro final extraído, no el `endCard` del props.
- Registrado (9·11·12·13·14 + póster y preview, 6 medios 206) y entregado por Telegram (`message_id` 9484).
  Archivos en el NAS: `Tiktok/hamaca/edits/40_dobleCabezal/variante-C-20261211/` (SHA-256 verificado).
- **Copy (15):** propuesta del C con `#ボディシェーバー #電動シェーバー #多機能トリマー #ムダ毛処理 #TikTokショップ`
  (sin precio, sin porcentaje, sin urgencia). Los hashtags del A (`#メンズシェーバー #髭剃り`) son del producto
  masculino y **no** sirven para el C (男女兼用, cara y cuerpo): al variar de producto hay que revisar los hashtags
  aunque el guion no cambie.
  ⚠️ **Corregido el 2026-12-17:** el C quedó con **el título exacto del A** (`返品する理由は商品じゃない。定価で
  買った日にセールになってた`), es decir dos publicaciones distintas con el mismo título. Ahora lleva el suyo:
  `顔も全身もこれ1台。返品する理由は商品じゃなくて、定価で買った日にセールになってただけ` (mismo gag + gancho del
  producto C). **Aunque el guion no cambie, el título sí tiene que ser propio de cada variante.**
- **Guion (8): aclarado el mismo 2026-12-17.** El C solo tenía la versión `v1` (la del A) y su `theme` decía
  «producto A» → se añadió **`v2`** con el mismo guion y la nota de que se revisó claim por claim. **Si el guion no
  cambia, hay que dejarlo dicho igual**: si no, en la app parece «guion pendiente» y meses después nadie sabe si se
  revisó.

## Cómo revisar los clips sin equivocarse (lección del caso 40)

La revisión «por contenido» es lo que decide los `trim`, y es donde es fácil autoengañarse:

- **La hoja de contacto de rejilla con la etiqueta en una banda aparte se lee mal.** Se construyó una
  rejilla de 8 clips × tiempos y las filas quedaron desfasadas respecto a las etiquetas: se dio por bueno
  un clip «con producto» cuando en realidad la fila que se estaba mirando era otra. Costó una corrida
  entera de montaje con tres tomas sin producto.
- **Lo fiable es una tira por clip, con la etiqueta pintada SOBRE cada celda** (`d.text` en la misma
  coordenada del `paste`), y **confirmar el instante dudoso con una extracción puntual** (`ffmpeg -ss <t>`
  a un solo archivo). Si la rejilla y la extracción puntual no coinciden, manda la extracción puntual.
- **Ojo con el `pad`**: `scale=W:H:force_original_aspect_ratio=decrease,pad=W:H` **falla** cuando el escalado
  ya da exactamente W×H («Padded dimensions cannot be smaller than input dimensions») y el `try/except`
  esconde el fallo pegando imágenes viejas de una corrida anterior. Usar `scale=-1:H` y borrar los
  temporales antes de generar.
- Los clips de Arturo son 1280×720 con `rotation=-90`: el cuadro real es **720×1280** y ffmpeg lo autorrota,
  así que `scale=1080:1920` no recorta nada (verificado contra el montaje A cuadro a cuadro).

## Tercera corrida (2026-12-12) — caso 42, producto B → A (メンズシェーバー)

Caso donde **la base es el producto B** (la publicación sin letra, `tiktok-7716592916902268178`), así que la
variación va **B → A**: `tot3_variar_producto.mjs <id> B A -A` renombra la base «… B» y crea `…-A` con la serie
A (quedan raíz + A + C; se quitan las B del módulo 5).

- **Producto (6):** `Enchenal Lab メンズシェーバー 往復式 1枚刃 … 0.05mm極薄メッシュ` (catálogo `p_a2snf4dp7`,
  6.2K vendidas, ¥2,248, 4.2★/310 reseñas). `tot3_cambiar_producto.mjs <pid> A` lo toma del `tag` de la serie.
- **Guion (8):** 5 de 15 líneas cambiadas (4, 7, 9, 11, 12): descriptor del producto (全身用ミニシェーバー →
  メンズシェーバー), nº de ventas (2.9千本 → 6.2千本), rating/reseñas (4.3/124 → 4.2/310) y características
  (極小ヘッド → 0.05mm極薄メッシュ; 長い毛 → 濃いヒゲ).
- **⚠️ Voz: la base del 42 NO es por línea, es UNA TOMA CONTINUA** (a diferencia de 33/36/40). No se pueden
  reusar líneas sueltas: se **regeneró la toma completa** del guion A (PumaVoice01/eleven_v3) y se ajustó con un
  **`atempo` global** (1.0× 45.949 s → **1.27** = 36.206 s) para caer en la duración del montaje (36.167 s).
  Con eso **se conservan los tiempos del 42B** (captions, paneles y duraciones de toma).
- **Rótulos (11):** los del 42B con los textos de las líneas cambiadas (`6.2千本販売`, `極薄メッシュ`,
  `濃いヒゲもOK`) y el panel de reseñas a `4.2` / `310件のレビュー`. **Las 3 tarjetas del gancho** se
  reemplazaron por imágenes del **producto A** (catálogo `images`, recortadas a 600²) porque las del 42B eran del
  body shaver B (銀イオン抗菌刃/3in1/VIO).
- **Montaje (13/14):** **mismas 8 tomas y mismas duraciones que el 42B** (138+243+75+205+58+58+114+194 =
  **1085 cuadros · 36.167 s · 1080×1920**); solo se reconstruyó con los **clips de la serie A**, eligiendo el
  inicio **por contenido**. Cadena: FFmpeg (Lanczos + concat por cuadro) → `remotion caption-overlay` con
  `props_42A.json` → remux con el audio de la base.
- **Portada (12):** último cuadro + 「極薄メッシュの / メンズシェーバー」.
- Registrado (módulos **2,3,4,5,6,8,9,11,12,13,14,15** complete; media 206) y **entregado por Telegram**
  (`message_id` 2809; copia ligera CRF 22 = 28.6 MB — el máster registrado es 68 MB).
- **Copy (15):** `本物はどれ？メンズシェーバー、偽物の見分け方3つ` +
  `#メンズシェーバー #電動シェーバー #髭剃り #偽物注意 #TikTokショップ` — **aprobado por Arturo (2026-12-12)**.

## Cuarta corrida (2026-12-13) — caso 36, producto A → B (ボディシェーバー 3in1)

Caso **por línea** (como 33/40): la base es el producto A (`tiktok-7716304472443473159`), así que la variación va
**A → B**: `tot3_variar_producto.mjs <id> A B -B` renombra la base «… A» y crea `…-B` con la serie B (m5).

- **⚠️ Trampa del nombre (esta base ya llevaba la letra A):** el script hace `nameA = src.name + ' ' + letraO`, y
  como `src.name` ya terminaba en «… A», el resultado era «… A A» y la copia «… A B». **Fix:** quitar el sufijo
  de letra antes de componer el nombre (`nameBase = name.replace(/\s+[ABC]$/, '')`) o renombrar la base a sin letra.
  Es el caso normal al variar **por segunda vez una publicación ya multicase**.
- **Producto (6):** `Enchenal Lab ボディシェーバー メンズ 電動 ボディトリマー 男性用` (`p_1736656134341756704`,
  3in1, 銀イオン抗菌刃, VIO対応, 2段階スピード, ¥2,818; 3.2K vendidas, 150 reseñas).
- **Guion (8) → v3:** 3 líneas cambiadas (4, 5, 6) por las del producto B; el resto (1-3, 7-10) no dependen del
  producto y van igual.
- **Voz (9):** líneas 1-3 y 7-10 **reusadas** del 36A (puma 1.5x); 4-6 **regeneradas** y cuadradas con
  `atempo = dur_1.0x / dur_A` (salió **~1.45**, cerca del 1.5x de la base) **+ `apad=whole_dur=<T>, -t <T>`** para
  clavar la duración EXACTA de A (1.907 / 3.553 / 2.168 s). Sin el `apad`/`-t` la línea sale ~25 ms corta y las
  fronteras se van desplazando. **Ojo al elegir el texto:** si la línea nueva es más corta/larga que la de A te
  queda un atempo muy lejos de 1.45 (sonaba a 1.04 = lentísima o 1.78 = rapidísima); hay que **ajustar el texto**
  (probar 2-3 largos) hasta que el atempo caiga en ~1.45. Pausas 0.3 s.
- **Montaje (13):** s01+s02 **reusados del montaje A** (llevan horneado el parche del gag pelo→liso, cuadros 0-247),
  s03..s07 desde **03B..07B**; **mismo timing que el A** (su m13 = **755 cuadros · 25.167 s**, cortes en 3.033 /
  8.233 / 10.467 / 16.8 / 19.533 / 21.7 s). Los inicios de clip se eligen **por contenido** (revisar hojas de
  contacto); el 04B hubo que moverlo de 3.0 → 0.3 s porque a mitad de toma no se veía el producto.
- **Overlays (11):** captions con L4/L5/L6 (`ボディシェーバー` / `銀イオン抗菌メッシュ` / `3in1ヘッド`), tiempos a
  las fronteras de la voz; pill blanco `centerY 505`. El **endCard es de 1 frame** = el **último cuadro** (ahí va
  la portada), no se ve durante la reproducción.
- **⚠️ Cola negra:** si el máster de voz (padded, ~25.6 s) es más largo que el video (25.167 s) y **no** se pone
  `-shortest` también en el pase de limpieza (`-map 0 -c copy`), el contenedor queda en 25.6 s y **el final se ve
  negro**. Poner `-shortest` en ambos pases (remux y limpieza).
- Registrado (módulos **1-9, 11-15** complete; media 206) y **entregado** (video 3091 = 29.8 MB, portada 3092).
- **Copy (15):** `全身のムダ毛もこれ1台。3in1ヘッドのボディシェーバー` +
  `#ボディシェーバー #電動シェーバー #ムダ毛処理 #メンズシェーバー #TikTokショップ` — **aprobado por Arturo (2026-12-13)**.

## Quinta corrida (2026-12-17) — caso 33, producto A → C (多機能トリマー)

Tercera variante del caso 33 (ya existían A y B), pedida por Arturo («haz la 33C completa»).

- **Duplicado:** `tiktok-7713361824346852626-C`. ⚠️ **El script original habría compuesto «… A A» / «… A C»** porque la
  base ya terminaba en su letra: se usó una copia con el fix (`variar_33C.mjs`, `name.replace(/\s+[ABC]$/, '')`).
- **Producto (m6):** `Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー … アタッチメント付き` (`1735290027543529248`,
  ¥2,998, 4.7K vendidas; catálogo `p_1735290027543529248`).
- **Guion (m8) → v3:** 2 de 6 líneas (L3 mesh 0.05 mm + 小型 → 低刺激のネット刃/顔まわりも全身も; L4 trimmer de pelo
  largo → アタッチメント/お風呂).
- **Voz (m9):** L3/L4 regeneradas y **clavadas a la duración EXACTA** de las del A (6.291 s y 4.898 s) con
  `atempo=1.088 / 1.051` + `apad=whole_dur` + `-t`; L1/L2/L5/L6 recicladas del máster del A. Máster 31.451 s.
- **Montaje (m13):** mismos cuadros por toma que el A (**64·81·117·135·85·69·96·33·253 = 933**) y 31.100 s. Clips de
  la serie C con arranques elegidos por contenido. 1080×1920 · 30 fps · `yuvj420p` (igual que el A).
- **Portada (m12) nueva:** fotograma de 09C a 3 s + 「低刺激のネット刃 / 多機能シェーバー」.
- **Copy (m15):** `剃り方で荒れる肌に。低刺激ネット刃の多機能シェーバー` + `#電動シェーバー #多機能トリマー #男女兼用 #TikTokショップ` (propuesta).
- **Entregado:** video Telegram `3590` (copia ligera 36.1 MB) + portada `3591`. Máster registrado 79.7 MB.

### Pitfalls nuevos (5ª corrida)

- **`recipe.json` de un caso puede estar DESACTUALIZADO: manda el video.** En el 33 el `recipe.json` decía arranques
  1.1/0.3/0.2/0.3/0.5/2.0/4.6/0.3/1.0 y el `build.log` otros distintos (1.0/0.3/3.0/1.5/…), y **ninguno de los dos**
  coincide con las duraciones reales del MP4 del m13. **Saca los cuadros por toma del m13 con detección de escena**
  (`select='gt(scene,0.12)',metadata=print`) y confirma los arranques **comparando cuadros** contra el video (en el 33
  los del `recipe.json` eran los buenos para el hook y los del `build.log` no).
- **`-shortest` se come el último cuadro cuando el audio es más largo que el video.** Si la voz va `apad`-eada (o
  simplemente dura más), `-shortest` puede dejar **932 cuadros en vez de 933** y la portada (endCard del último
  cuadro) **desaparece**. Fija **`-t <duración del video>` en el mux Y en la limpieza** y comprueba con
  `-count_frames` que el final tenga los mismos cuadros que el render. (Es el primo del pitfall de la cola negra.)
- **`eleven_v3` no es determinista: la duración natural de una línea varía ~25 % entre corridas.** No reescribas el
  texto para "cuadrar" el atempo: genera el texto definitivo, **mide su duración natural** y **clávala** con
  `atempo + apad + -t`. (En el 33 C el atempo quedó 1.088 / 1.051 contra el 1.2 del resto, ~10 % de diferencia:
  aceptable; el texto es lo que no se negocia.)
- **`yuvj420p` es el estándar de este canal** (así sale del render de Remotion y así están los másteres del 33 A/B):
  no lo "arregles" a `yuv420p`. El que rompía TikTok era el **4:4:4** (`yuv444p`).

## Sexta corrida (2026-12-18) — caso 40, producto A → B (ボディシェーバー メンズ 3in1/VIO)

Segunda variante del caso 40 (ya existían A y C), pedida por Arturo (*«has la 40B»*).

- **Duplicado:** `tiktok-7715482989517458695-B` con `variar_40B.mjs` (copia de `tot3_variar_producto.mjs` **con el
  fix del nombre**: la base ya terminaba en « A» → `nameBase = name.replace(/\s+[ABC]$/, '')`). La copia queda con
  **m5 = 16 [B, C]** y m7 = 0 (igual que el 40C: solo se quita la serie origen).
- **Producto (m6):** `Enchenal Lab ボディシェーバー メンズ 電動 ボディトリマー 男性用 … 銀イオン抗菌刃 3in1 …`
  (`productId 1736656134341756704`, catálogo `p_1736656134341756704`, ¥2,818, **3.2K vendidas, 150 reseñas**,
  scrape 2026-12-09). `tot3_cambiar_producto.mjs tiktok-…-B B --write`.
- **Guion (m8) → v2:** mismos 5 enunciados. Los tres claims del vídeo («lo que toca la piel es la malla y no la
  cuchilla», «カミソリ不要», «充電式») **valen para el B** → **sin cambios de guion, voz (9), rótulos (11) ni texto de
  portada**. ⚠️ Aun así se **fija la v2** con la nota claim-por-claim: si no, en la app parece «guion pendiente».
- **Montaje (m13/14):** mismas 8 tomas y mismas duraciones que el A (`39·61·91·168·90·180·75·67` = **771 cuadros ·
  25.7 s**); solo se reconstruyó con los **8 clips de la serie B**, inicio elegido **por contenido** con tiras de **12
  fotogramas por clip** (etiqueta pintada SOBRE la celda):

| toma | clip B | inicio | cuadros | por qué |
|---|---|---|---|---|
| s01 | `221945` | 0.0 | 39 | hook: producto en mano con el display a cámara |
| s02 | `221808` | 0.0 | 61 | producto levantado |
| s03 | `221826` | 0.0 | 91 | producto en mano |
| s04 | `221918` | 0.0 | 168 | malla en close-up (caption 「メッシュの刃」) |
| s05 | `221850` | 0.0 | 90 | producto en mano |
| s06 | `221931` | 0.0 | 180 | el más largo con producto (0-1.5 y 3.6-5.2 s) |
| s07 | `221904` | 2.6 | 75 | producto en mano |
| s08 | `221839` | **0.7** | 67 | arranca a 0.7 s para que el ÚLTIMO cuadro (portada) traiga el producto |

- ⚠️ **Los clips de la serie B son cortos (4.9-8.7 s)**: las tomas largas (168 y 180 cuadros) **no caben en
  cualquier clip** — comprobar `inicio + duración ≤ duración del clip` ANTES de asignar. Con 8 clips y 8 tomas sale
  una por clip, pero eso obliga a aceptar que en las tomas de 5.6/6 s el producto se vea solo en parte.
- ⚠️ **El cuadro final hay que MIRARLO, no deducirlo.** El primer intento (s08 = `221904`@2.5) dio una portada **sin
  producto y con la cara justo en la banda del texto**: se detectó extrayendo el PNG del último cuadro. Elegir el
  arranque de la última toma para que el cuadro final traiga el producto y la banda de arriba quede libre (aquí
  `221839`@0.7, producto en mano + pared arriba).
- **Cadena:** FFmpeg (recorte central Lanczos + concat por cuadro) → `remotion caption-overlay --crf=14` → remux y
  limpieza con **`-t 25.7`** (no `-shortest`, para no perder el cuadro de portada). Máster **1080×1920 · 771 cuadros ·
  25.700 s · 74.8 MB · `yuvj420p`**; copia ligera CRF 22 = **24.2 MB** (la que va por Telegram).
- **Portada (m12)** nueva: último cuadro del montaje B + `定価で買ったのに / 今日セールになってた`, y=378 (el texto de la
  portada **no** cambia de variante a variante en este caso: no menciona el producto).
- **Copy (m15):** `VIOも全身もこれ1台。返品する理由は商品じゃなくて、定価で買った日にセールになってただけ` +
  `#ボディシェーバー #メンズシェーバー #ムダ毛処理 #VIO #TikTokショップ` (**propuesta**; título PROPIO, no el del A/C;
  sin precio, sin %, sin urgencia).
- Registrado (módulos **2,3,4,5,6,8,9,11,12,13,14,15** complete; media 206) y **sin publicar** (publica Arturo).
- Los clips B salen del **Storage** con `receta_40.py` + `/root/grabaciones-40_dobleCabezal.jsonl` (23 grabaciones:
  7 A, 8 B, 8 C con su `storagePath`/URL); se bajan a `/root/caso40B/clips/` verificando el `bytes` del jsonl.

### Pitfalls de proceso (6ª corrida)

- **`pkill -f "remotion render"` se mata a SÍ MISMO** cuando el patrón aparece en la propia línea de comando del ssh
  (el `bash -c '… npx remotion render …'` lo contiene y pkill -f casa el shell entero): usar el truco del corchete
  (`pkill -f "remotion rende[r]"`) o matar en un ssh aparte.
- **Un render lanzado por ssh con `nohup … &` muere al cerrarse la sesión** (se quedó en el cuadro 286 de 771). Lanzar
  con **`setsid nohup … > log 2>&1 < /dev/null & disown`** y comprobar desde otra sesión que sigue avanzando.
- **`scale=480:-1` da alto impar** (480×853) y libx264 **falla** («height not divisible by 2»): usar **`scale=480:-2`**
  para el preview.

## Séptima corrida (2026-12-19) — caso 42, producto B → C (多機能トリマー)

Tercera y última variante del caso 42 (ya existían **B** —la base— y **A**), pedida por Arturo (*«ahora Caso 42 — falta
la variante C»*).

- **La base del caso 42 es la publicación del producto B** (`tiktok-7716592916902268178`, nombre «… ORIGINAL B»): la
  variación es **B → C** con `variar_42C.mjs` (mismo fix del nombre). La copia queda `tiktok-…-C` con **m5 = 15
  [(sin serie), A, C]**, igual que el m5 del A.
- **Producto (m6):** `Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー …` (`productId 1735290027543529248`,
  catálogo `p_1735290027543529248`, ¥2,998 · **4.7K vendidas · 146 reseñas**).
- **Este caso SÍ cambia guion y voz** (a diferencia del 40B): cambian **5 líneas (4, 7, 9, 11, 12)** y la **voz se
  regenera ENTERA** (el 42 es de **toma continua**): natural **39.811 s → atempo 1.0996 = 36.206 s**, que cae en el
  montaje del caso (1085 cuadros · 36.167 s) y conserva las ventanas de rótulos.
- ⚠️ **La ficha del C no trae calificación.** El campo `rating` del catálogo viene vacío y **ningún m6 hermano** del
  producto C la tiene: la línea 9 queda 「評価とレビューが多いこと。レビューは146件。」 y **el panel de reseñas se
  registra con la estrella sin número** + 「146件のレビュー」. **No se inventa la nota**: si Arturo la da, se mete en el
  campo `rating` del panel y se re-renderiza.
- ⚠️ **Los tiempos de las píldoras NO se heredan del A/B.** Medidos con `silencedetect` (`noise=-40dB:d=0.04`) sobre
  **la voz de la C**: `1.13 · 2.32 · 5.74 · 8.72 · 11.77 · 12.53 · 16.63 · 17.22 · 20.48 · 23.42 · 25.66 · 28.43 ·
  31.15 · 34.96` → **hasta 1.2 s de diferencia** con los del A (que venían de la voz del A). La banda 「偽物に注意」 y
  las tarjetas cierran en **4.6 s** (el corte s01→s02), no al final de la línea 3.
- **Las tarjetas del gancho** (`productImages`) son **recortes 1:1 de las imágenes de la ficha**: ⚠️ las `images[]` del
  catálogo **incluyen banners de precio** («42% OFF 3998円→2998円») **y láminas de servicio** (envío/soporte): hay que
  **mirarlas en rejilla y descartar** esas; el encuadre del producto se recorta a mano con PIL (aquí: la mano con el
  producto en la maleta, el producto en el coche, el cabezal de red).
- **Montaje:** mismas 8 tomas y mismas duraciones que el A/B (el audio manda): `138+243+75+205+58+58+114+194` =
  **1085 cuadros · 36.167 s · 30 fps · 1080×1920**. Se reconstruye con los **7 clips de la serie C** + el clip
  compartido `root_222522` para el hook (no muestra producto y va tapado por las tarjetas + la banda). Máster
  **106 MB · `yuvj420p` · `DECODE_OK`**; copia ligera CRF 22 = **31.3 MB**.
- **m8 → v3** (con `approvedVersion: v3`, si no la copia hereda la aprobada de la madre) y **m15 propio**.
- Registrado (módulos **2,3,4,5,6,8,9,11,12,13,14,15** complete; media 206) y **sin publicar**.
- **Cabo suelto del caso 42:** la base **B** sigue con el **m11 `pending`** (nunca se le registraron los rótulos), y
  `tiktok-…-copy` (el duplicado viejo) sigue con **m15 `pending`**.

### Pitfalls nuevos (7ª corrida)

- **El venv de ASR es `/root/.venvs/whisper/bin/python`** (no `fw`, como dice el docstring de `asr_caso.py`), y
  `faster_whisper.decode_audio` **está roto** con el `av` del venv (`TypeError: open() got an unexpected keyword
  argument 'metadata_errors'`). Solución: convertir a **WAV 16k mono** y pasarle el array **leído con `wave` +
  numpy** a `transcribe()` (así lo hace `asr_caso.py`).
- **Nada de heredocs anidados en `ssh '…'`**: un `python3 - <<'PY' … PY` dentro del argumento de `ssh` rompe el
  entrecomillado (`unexpected EOF while looking for matching '`). Escribir el script en local y **`scp`**-lo.
- **`silencedetect` con `-v error` no imprime nada** (su salida es nivel *info*): usar `-hide_banner` sin `-v error`.
- Ya visto en la 6ª: `scale=480:-2` (alto par) y **medir el cuadro final** de la portada.

### Regla: ¿la voz base es continua o por línea?

Antes de variar hay que **mirar el módulo 9 de la base**: si la `note` dice «una sola toma continua» (caso 42),
la voz se **regenera entera** y se ajusta con un `atempo` global; si el caso se hizo por línea (33/36/40), se
pueden **reusar las líneas que no cambian** y cuadrar solo las nuevas. Las líneas sueltas, si existen, están en
el work dir del caso (`/root/work/<caso>/tts/line_XX.mp3`).

### NAS de solo lectura (vps-projects)

El NAS en vps-projects (`/mnt/polaris`, CIFS `//100.91.254.118/Projects`) está montado **`ro`**: **no se puede
archivar ahí** desde vps-projects (`Read-only file system`). La copia al NAS del caso quedó pendiente; la
entrega real es la publicación en ttchop3 + el video por Telegram.