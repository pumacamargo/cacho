---
title: Pruebas de edición de video con FilmCraft para TTChop2
created: 2026-10-21
updated: 2026-12-11
type: runbook
tags: [runbook, pipeline, cli]
status: draft
confidence: high
related: [ttchop-video-generation, ttchop-automatizaciones, ttchop-webapps]
---

> **Vía / punto de entrada:** [[ttchop-video-paths]] — cuál de las vías usar y qué comparten.

# FilmCraft: muestras locales, no pipeline integrado

Esta página distingue la implementación vigente del Producer, las pruebas locales de FilmCraft del 2026-10-21 y una posible integración futura. Para los otros flujos manuales y sus límites, consulta [[ttchop-video-generation]]; para scheduler y cooldowns, [[ttchop-automatizaciones]]. TTChop2 y `ttchop` son proyectos Firebase distintos: [[ttchop-webapps]]. Las exportaciones ELLISS/MAGINA no se publicaron ni se guardaron como renders en Firebase; el estado de entrega por Telegram se registra por caso. La prueba manual de aretes descrita abajo sí se guardó en Polaris y se envió como adjunto por Telegram; no se publicó ni escribió en Firebase.

## Estado por proyecto (no mezclar entregables)

**Orden de acceso NAS actualizado:** [[acceso-nas-polaris]] prioriza SMB directo VPS→NAS para archivos; Windows por SSH queda para ejecutar FilmCraft, verificar rutas del escritorio o reparar `P:`. La nota inicial del 2026-10-28 reflejaba el estado al documentar esa alternativa; la transferencia posterior de Ellis if01 está registrada abajo. El acceso directo no hace que FilmCraft vea automáticamente `P:` ni demuestra escritura por el cliente SMB.

Cada producto/carpeta tiene su propio `.fcproj`; un proyecto FilmCraft existente es solo precedente de flujo y no acredita que otro video ya tenga proyecto.

| Caso | Estado al 2026-10-28 | Proyecto FilmCraft | Qué verificar |
|---|---|---|---|
| MAGINA Tagiras | Completado y reabierto en la interfaz interactiva; sin medios offline visibles. | `P:\Tiktok\hamaca\edits\04_tagilas\filmcraft-magina-tagirasa-20261027\MAGINA-Tagiras-FilmCraft-verified.fcproj` | Este `.fcproj` pertenece únicamente a MAGINA Tagiras. |
| Ellis if01 | Paquete portable copiado a Polaris y verificado por hash; reapertura en GUI pendiente. | `P:\Tiktok\hamaca\edits\07_ellis_if01\filmcraft-ellis-if01-20261027\Ellis-IF01-Layered.fcproj` | 14 medios con hashes/tamaños del manifest verificados; el proyecto tiene 14 rutas `P:` y cero rutas `D:`. No afirmar que FilmCraft GUI lo haya abierto ni que no haya medios offline en la interfaz. No confundir con MAGINA. |

### Ellis if01 — paquete FilmCraft en Polaris (2026-10-28)

- Destino del paquete: `P:\Tiktok\hamaca\edits\07_ellis_if01\filmcraft-ellis-if01-20261027\`. Proyecto editable: `Ellis-IF01-Layered.fcproj`; preview: `Ellis-IF01-Layered-preview.mp4`; manifest en la misma carpeta. Los medios están en `P:\Tiktok\hamaca\edits\07_ellis_if01\assets\`.
- SHA-256 del `.fcproj` portable: `41fb0eb7386e3aa8c520385d826bc9e63aee3c82381d7e6d6a8eb8538f31713a`; del preview: `988b1329685f8725bf1bc2581b207fd1f4735e8c151e194e16bfc023f8bad502`. Los 14 archivos de `assets/` coinciden con los tamaños y hashes del manifest. El proyecto portable contiene 14 referencias a `P:` y ninguna a `D:\staging`.
- La copia se hizo por la ruta Windows/SSH con IP Tailscale documentada en [[acceso-nas-polaris]], usando el adaptador temporal sobre el wrapper existente. Esto verifica esta transferencia, no repara el fallo histórico de `pumassh` por nombre corto ni demuestra escritura del cliente SMB directo.
- El staging `D:\staging\filmcraft-ellis-if01-20261027` se conserva con el `.fcproj` original (SHA-256 `90369d3f98f03758a72e8bfc54aa224228dab2e68941924cdaea75de8e86b6b9`), la variante portable y 14 medios. La exportación/inspección CLI local no sustituye abrir el proyecto final en la GUI: esa reapertura sigue pendiente. No publicado.

Antes de afirmar que un video ya está en FilmCraft, confirma el `.fcproj` de ese mismo caso, su ruta y la verificación correspondiente. El nombre o la existencia de otro proyecto FilmCraft no basta.

### `19_dualshaver` y `20_dualshaver` — reconstrucciones FilmCraft (2026-11-19)

Dos reconstrucciones nuevas (misma metodología que 02_blanket: **proyecto local** con medios en `D:\staging` + **portable relinkeado a `P:`** autocontenido), en `\\100.91.254.118\Projects\Tiktok\hamaca\edits\<caso>\filmcraft-20261119\`. Las dos llevan `README.md`, `source-media-manifest.json` (procedencia + SHA-256 de cada medio) y el **MP4 de verificación** del export.

- **`19_dualshaver`** — reproduce la entrega `19_dualshaver_ja_v1.mp4` (1080×1920, 30 fps, 1334 frames, 44.467 s) de forma editable: los **12 cortes** del montaje en **3 pistas** (4/4/4) + la voz, los **10 rótulos** (texto nativo), la banda roja de aviso, las **3 imágenes de producto**, el panel de reseñas, el panel del vendedor, el tag CTA, la flecha, el descargo y la portada del último fotograma → **13 pistas de video + 1 de audio**. Ticks 254 016 000 000/s. `19_dualshaver_ja_v1.fcproj` (local, `D:\staging\filmcraft-dualshaver19`) + `19_dualshaver_ja_v1_portable.fcproj` (relinkeado a `P:`; **18 rutas `P:`, 0 `D:`**). Export de verificación `19_dualshaver_ja_v1_filmcraft.mp4` (112 705 722 B · `A43A7FD2…`): **1334 frames · 44.4667 s**, H.264 1080×1920@30, AAC 48 kHz estéreo, `offlineMedia: []`. 16 medios en `assets/`.
  - **Overlays de los shots 3/4/5 (trabajo adicional, 2026-11-19):** se añadió una **copia** del proyecto con la **tarjeta de producto** (11.9–15.1 s), el **panel de reseñas** (15.1–20.4) y el **panel del vendedor** (20.4–22.933) en la pista Video 9 (mismos datos verificados de NUESTRA ficha: 3.8 / 130 / 4,300 / Enchenal Lab PersonalCare). El proyecto original y su portable **no se tocaron** (mismo SHA-256). Archivos: `19_dualshaver_ja_v1_overlays345(.fcproj|_portable.fcproj)`, `NOTA_overlays_345.md`, 3 cuadros + 6 de frontera, y el export corto `overlays345_verify_11.5-15.4s.mp4` (3.904 s, `301B68F5…`). Render de comprobación: 1335 frames, 44.501 s.
- **`20_dualshaver`** — reproduce la entrega `20_dualshaver_ja_v2.mp4` (1080×1920, 30 fps, 1067 frames, 35.567 s): **10 cortes** en 3 pistas (4/3/3) + voz, **8 rótulos**, tag CTA, descargo, flecha, **3 insertos de imagen** y portada → **9 pistas de video + 1 de audio**. `20_dualshaver_ja_v2.fcproj` (local, `D:\staging\filmcraft-dualshaver20`) + `20_dualshaver_ja_v2_portable.fcproj` (**15 rutas `P:`, 0 `D:`**). Export de verificación `20_dualshaver_ja_v2_filmcraft.mp4` (89 720 117 B · `93468E61…`): **1067 frames · 35.5667 s**, H.264 1080×1920@30, AAC 48 kHz estéreo, `offlineMedia: []`. 13 medios en `assets/`.
  - **Edición de Arturo (posterior):** Arturo editó **su propia** versión (velocidades/duraciones/puntos de entrada) y se exportó (`20_dualshaver_ja_v2_arturo_export.mp4`, 1068 frames, 35.605 s). Después, **a petición suya**, se le **reemplazó la voz** por la corregida (**mismo nombre de archivo → sin relink**) y se **intercambiaron los dos rótulos** para que texto y voz coincidan. Respaldos en la carpeta: `20_dualshaver_ja_v2_backup_20261119.fcproj` y `assets/voice_final_backup_20261119.mp3`. Render final: `20_dualshaver_ja_v2_arturo_v3_FINAL.mp4`.

**Diferencia real (no es idéntica):** FilmCraft cuantiza a frames los trims en coma flotante del montaje → desfase de hasta ~4–6 frames (0.13–0.2 s) hacia el final (el total coincide); el audio del export es **AAC 48 kHz estéreo** (re-codificado) frente al **44.1 kHz mono** de la entrega; y los paneles / badge 「公式」 van como **texto nativo** (no PNG idéntico). La portada (último frame) sí sale **idéntica** (PSNR 44.3 / 43.0 dB).

**Validación pendiente (GUI):** los portables se relinkearon a `P:` y cada ruta se verificó en el NAS, pero **la comprobación de «medios online» la hace Arturo abriendo el `.fcproj` en la sesión interactiva con `P:` montado**: **desde SSH `P:` no existe** y los medios saldrían como *missing*. El export local (`D:`) sí salió con `offlineMedia: []`.

#### Pitfalls nuevos (2026-11-19)

- **(a) El export de FilmCraft agrega un cuadro negro al final.** La portada (`endCard` de 1 frame) queda como **penúltimo** cuadro y el último sale negro. En las **copias de chat** se recorta ese cuadro con `ffmpeg -i in.mp4 -frames:v N-1 -c copy out.mp4` (N = frames del export). Evidencia: los exports de reconstrucción traen la cola de 1 frame (con el harness `--end` exacto el exporter añade 1 frame y da 1335 / 1068 en vez de 1334 / 1067).
- **(b) Reemplazar un medio por otro con el MISMO nombre de archivo evita el relink.** Así se aplicó la **voz corregida** del 20: se sobrescribió `assets/voice_final.mp3` (mismo nombre) y el `.fcproj` siguió apuntando a él sin relinkear. **Antes de sobrescribir** se respaldó el archivo (`voice_final_backup_20261119.mp3`) **y** el `.fcproj` (`20_dualshaver_ja_v2_backup_20261119.fcproj`). Es un atajo útil y también un riesgo: un reemplazo silencioso no avisa de que cambió el medio.
- **(c) Los rótulos nativos del proyecto se editan SIN re-render del video.** Son **texto nativo** (no PNG): en el 20 se **intercambiaron dos textos** para que coincidieran con la voz corregida, y en el 19 se **añadieron** paneles/tarjeta **sobre una copia** del proyecto y luego se aplicaron al **proyecto real con respaldo previo** (originales intactos, mismo SHA-256). Editar el texto no obliga a re-encodear los clips.

### REGLA: la edición va DENTRO del proyecto, nunca pre-aplicada a los medios (2026-12-06)

Al convertir un render/máster a FilmCraft, **el corte y el cambio de velocidad tienen que quedar dentro del
`.fcproj`**, hechos con las herramientas del proyecto. Pre-cortar o pre-retimar los medios con FFmpeg y luego
importarlos **hornea la edición en el archivo**: Arturo ya no puede cambiar la velocidad ni el corte en la app,
y el proyecto deja de ser editable. Fallo cometido en `29A` y en `30_carpet` (los cortes se derivaron a CFR con
FFmpeg y se importaron como clips «limpios»); Arturo lo corrigió: «esa edición del video debe estar dentro de
FilmCraft para poder editarlo, o sea cambiarle la velocidad y cortarlo dentro de FilmCraft, no antes».

Receta verificada (FilmCraft 0.9.0 CLI, 2026-12-06, en un proyecto de prueba):

1. **Importar los originales tal cual** (`filmcraft-cli import <clips>`). FilmCraft **sí respeta** la metadata
   `rotation=-90` de los brutos (verificado exportando un cuadro: sale de pie), así que **no** hacen falta copias
   autorrotadas ni conversiones previas.
2. Colocar con `timeline.place`: `sourceIn` = inicio del tramo en la fuente (ticks) y `duration` = **el tramo de
   FUENTE** (ticks), no la duración final en el timeline.
3. `clip.speedDuration {clips:[id], speed:<porcentaje>, ripple:<bool>}` → cambia la velocidad **dentro del
   proyecto**: la duración en el timeline se acorta (fuente ÷ velocidad) y `sourceIn`/`sourceOut` se conservan
   (medido: 205 cuadros de fuente a 137.59 % → 148 cuadros en el timeline). Revisa el resultado y ajusta ±1
   cuadro la `duration` de origen si quieres clavar el número exacto de cuadros de salida.
4. `clip.fitToFrame {clips:[id]}` (o `clip.scaleToFrameSize`) → FilmCraft **no escala solo**: el bruto 720×1280
   quedaba con barras negras dentro del 1080×1920; `fitToFrame` devolvió `scale: 150.0` y llenó el cuadro.
5. Opcional: `clip.setTimeInterpolation {clips:[id], mode:"frameSampling|frameBlending|opticalFlow"}`.
6. Otros comandos útiles: `clip.makeSubclip` / `clip.editSubclip` (subclips con nombre), `timeline.rateStretch`
   (estirar un borde), `timeline.trim` / `timeline.razor` / `timeline.slip` / `timeline.slide`.

Lo único que se sigue pre-produciendo son las **capas** (fondos de píldora, tarjetas del gancho, portada) y el
audio aprobado, porque FilmCraft los consume como medios; el video de las tomas va crudo. El export de FilmCraft
re-codifica video y audio: eso es inevitable; lo que no se acepta es pre-editar los medios.

### `29_shavers` A — proyecto FilmCraft (2026-12-05)

Caso **29A** (`prod_hli50yi`), convertido del máster aprobado con el mismo flujo manual que 23A: **proyecto
local** `D:\staging\filmcraft-29A\29A-final.fcproj` + **portable relinkeado a `P:`**
`P:\Tiktok\hamaca\edits\29_shaver\filmcraft-29A\29A-portable.fcproj` (31 archivos, 295 697 734 bytes). La única
diferencia entre local y portable son las **17 rutas de medios**; el portable no contiene ninguna ruta `D:`.

> **Defecto conocido (2026-12-06):** los seis cortes de este proyecto se **pre-retimaron con FFmpeg** (CFR 30 fps
> a partir de los brutos VFR) y se importaron como clips ya cortados. Se ve bien, pero la velocidad y el corte
> **no son editables dentro de la app**; ver la REGLA de arriba. Pendiente de rehacer con los originales y
> `clip.speedDuration` + `clip.fitToFrame` si Arturo lo pide.

- Secuencia **1080×1920 · 30 fps · 1037 cuadros**: seis cortes escalonados 2/2/2 en V1–V3 (toma 1 a 1.3577×
  pre-retime, el resto ≈1×), dos fotos del gancho en V4 ([14,92) y [92,151)), siete fondos de píldora sin letras
  en V5, **siete textos JP nativos editables** en V6 (`KeinannMaruPOPjp` Regular 48 px, #101010, línea base 522),
  portada en V7 (cuadro 1036) y la voz aprobada separada en A1. Los seis originales completos viajan en `assets/raw/`.
- **QA del export por CLI**: `offlineMedia: []`; voz correlación 0.999855 / SNR 35.37 dB; SSIM medio 0.9612
  (0.944–0.972 por toma); sin desfase sistemático (comparar con el máster desplazado un cuadro baja a 0.753).
  En **349 de 1037 cuadros** el conformado VFR→CFR de los cortes derivados elige un **cuadro vecino** del que usó
  el máster: misma toma y encuadre, ±1 cuadro de origen. Se midió y se reporta; no se afirma igualdad binaria.
- El **bug del cuadro negro final sí se reprodujo** (export de 1038 cuadros, el último con luma 0.01); se recortó
  solo en la copia de evidencia (`29A-verification-1037.mp4`), nunca en el `.fcproj`.
- **Reapertura GUI CONFIRMADA por Arturo (2026-12-05)**: el portable abre en el FilmCraft de su sesión
  interactiva, así que `P:` resuelve fuera del CLI. SHA-256: máster `46e4f43e…`, portable `.fcproj` `6fb566bd…`,
  export crudo `8981cbe6…`, copia de evidencia `b12f1be3…`. Sin publicación.

### `30_carpet` — proyecto FilmCraft (2026-12-06)

Caso **30_carpet** (alfombra iroDori Plus), convertido del máster aprobado
(SHA-256 `2eaea5c6c674…` → ver `log.md` del 2026-12-06; 1149 cuadros, 1080×1920, 30 fps) con el mismo flujo
manual que 29A: **proyecto local** `D:\staging\filmcraft-30\30carpet-final.fcproj` (61 716 B, SHA-256
`b5b96e1c…`) + **portable** `P:\Tiktok\hamaca\edits\30_carpet\filmcraft-30\30carpet-portable.fcproj`
(62 241 B, SHA-256 `bb6b3191…`), paquete de **37 archivos / 291 235 799 B**.

> **Defecto conocido (2026-12-06):** los ocho cortes se **pre-retimaron con FFmpeg** (CFR 30 fps muestreado de los
> brutos) y se importaron ya cortados, así que la velocidad y el corte **no se editan dentro de la app**; ver la
> REGLA de arriba. Arturo lo señaló aquí: «esa edición del video debe estar dentro de FilmCraft para poder
> editarlo». Pendiente de rehacer con los originales y `clip.speedDuration` + `clip.fitToFrame`.

- Portable y local son **idénticos salvo las 21 rutas de medios** (verificado por diff del JSON, no por
  confianza en el informe): 21 referencias únicas, todas bajo `P:\...\filmcraft-30\assets\` y **0 rutas `D:`**.
- 7 pistas de video + 1 de audio: cortes **3/3/2** en V1–V3 (toma 1 a 1.3759×), 3 tarjetas del gancho en V4,
  8 fondos de píldora sin letras en V5, **8 textos JP nativos editables** en V6, portada en V7 (cuadro 1148) y
  voz separada en A1. `assets/raw/` con los 8 brutos completos.
- **Lección reutilizable:** derivar los cortes muestreando **exactamente los cuadros de origen que usó el máster**
  (mapeo `output_to_source_frame` de la receta) en vez del filtro `fps` de FFmpeg sube el SSIM de **0.948 a
  0.986** y evita el cuadro negro final. Úsalo por defecto en la próxima conversión.
- QA: `offlineMedia: []`, 1149 cuadros exactos, SSIM medio **0.98611**, voz correlación 0.999863 / SNR 35.63 dB.
  **Reapertura GUI pendiente** (la hace Arturo). Sin publicación.

### `31_elcapitanc1_7716304472443473159` (caso 36, Hamaca Shop) — proyecto FilmCraft (2026-12-08)

Caso **36** (ttchop3 `cid Fbf0gEmVBtRtNbe6NP6M`, publicación `tiktok-7716304472443473159`, producto
Hamaca Shop), reconstruido del montaje aprobado `caso36_con_rotulos2.mp4` (1080×1920, 30 fps,
**756 frames, 25.217 s**) con el flujo 19/20: **proyecto local** `D:\staging\filmcraft-caso36\caso36_hamaca.fcproj`
+ **portable relinkeado a `P:`** autocontenido, `README.md`, `source-media-manifest.json` y **MP4 de
verificación**, en `\\100.91.254.118\Projects\Tiktok\hamaca\edits\31_elcapitanc1_7716304472443473159\filmcraft-20261208\`.

- **7 cortes** escalonados 3/2/2 en V1–V3 (**shot 1 a 1.5×** vía `clip.speedDuration speed:150`), los **2
  parches del gag** del torso en V4, los **10 rótulos** (texto nativo) en V5 y la voz en A1 → **5 pistas de
  video + 1 de audio**. Brutos 1280×720 importados **crudos** (FilmCraft respeta `rotation=-90`) y encuadre
  con `clip.fitToFrame` (escala 150 %). Cortes/velocidad como **propiedades de clip**, no pre-aplicados.
- Portable: **10 rutas `P:`, 0 `D:`**. SHA-256: portable `7E5B14CA…`, local `0BA40521…`; `caso36_filmcraft.mp4`
  (verificación, 756 frames, 25.218 s, audio del montaje **remuxeado bit-exacto** — MD5 del stream de audio
  idéntico al del montaje) `3143C7B3…`; export crudo de FilmCraft `caso36_filmcraft_export.mp4`
  (AAC 48 kHz estéreo) `AA9285ED…`. `offlineMedia: []`. PSNR por frame 22–27 dB vs el montaje.
  Los 7 brutos entregados coinciden por SHA-256 con los del NAS. **Reapertura GUI pendiente** (la hace Arturo).
- **Pitfalls nuevos (2026-12-08):** (a) `clip.speedDuration` con `ripple:true` **corre los clips siguientes**
  y deja un hueco al final (la duración de la secuencia no cambia) → usar `ripple:false` y colocar cada clip
  en su frame absoluto. (b) FilmCraft **pisa a la baja** la duración del clip al aplicar velocidad (136
  frames de fuente ÷ 1.5 → 90, no 91) → ajustar la `duration` de origen ±1 frame para clavar el número de
  frames de salida. (c) Los parches (imágenes 440×409 **sin alfa**) se colocan con
  `effects.setParam {effect:"motion", param:"position"}`: la `position` es el **centro** y el `anchor` es el
  centro de la imagen, así que para dejarla en la esquina (328, 920) hay que poner la posición en (548, 1124.5).

### `42_rasuradora_2en1` (caso 42B, Hamaca Shop) — proyecto FilmCraft (2026-12-11)

Caso **42B** (`prod_c6ftp5t`, Enchenal Lab ボディシェーバー 3in1), convertido del máster aprobado
`42B_final.mp4` (1080×1920, 30 fps, **1085 cuadros, 36.167 s**, SHA-256 `7282a6bd…`) con el flujo de
19/20 y del caso 36: **proyecto local** `D:\staging\filmcraft-42B\` + **portable relinkeado a `P:`**,
en `\\100.91.254.118\Projects\Tiktok\hamaca\edits\42_rasuradora_2en1\filmcraft-20261211\`
(130 archivos / 301 191 938 B), con `README.md`, `source-media-manifest.json`, `EDL.json`, QA,
`construction/` y MP4 de verificación.

- **Los 8 cortes van crudos y la edición dentro del proyecto** (regla vigente): `assets/raw/` con los
  ocho MP4 completos (1280×720 con `rotation=-90`), `timeline.place` + `clip.speedDuration` (100 %) +
  `clip.fitToFrame` (150 %). Dos de los ocho pares verificados **byte-idénticos** a
  `input/recordings/` por SHA-256 (los ocho con el mismo tamaño).
- **15 pistas de video + A1**, clips `3/3/2/1/1/1/15/15/3/3/1/1/1/1/1`: cortes escalonados en V1–V3
  (0/138/382/457/661/719/776/891/1085), tres tarjetas del gancho (V4–V6), 15 fondos de píldora sin
  letras (V7), **15 rótulos JP nativos** (V8, `centerY 1560` — la excepción de este caso), banda +
  paneles (V9–V10), CTA (V11), flecha (V12), descargo (V13), portada en V14 (imagen) y V15 (scrim
  negro nativo 28 % + título nativo) en el cuadro 1084. **24 capas de texto nativo** en total.
- **Portable vs local: idénticos salvo las rutas de medios** (remap + comparación profunda del JSON);
  **0 rutas `D:`**, 47 referencias `P:` (35 únicas) y **las 35 existen en el NAS**. SHA-256 leídos del
  NAS: local `9ba97fc8…`, portable `128d3561…`.
- **QA del export:** `offlineMedia: []`; **1085 cuadros · 36.1667 s** (video) + AAC 48 kHz estéreo
  36.152 s; **sin cuadro negro final** (el cuadro 1084 es la portada, luma media 73). Audio:
  correlación **0.9999** a lag 0 contra `voz_1p25x.mp3` con ganancia **−3 dB** de clip (mono→estéreo).
  SSIM global **0.9028** frente al máster (reconstrucción, no identidad píxel a píxel; desfases modales
  de hasta 4 cuadros por la cuantización de los límites de receta).
- **Reapertura GUI pendiente** (la hace Arturo). Sin publicación, sin Firestore/Storage, originales y
  proyectos previos intactos.

## 1. Producer vigente (referencia; no ejecutar para un pedido manual)

Código inspeccionado en `vps-projects:/root/projects/ttchop`: `ttchop-bot` commit `706529b` (`modules/producer/index.js`, `modules/delivery/index.js`) y `ttchop-server` commit `d45332a` (`routes/collage.js`, `scripts/collage_builder.py`). Confirma los commits antes de reutilizar estos detalles. Esta ruta no llama a FilmCraft: usa generación de receta y FFmpeg/Python.

1. `runProducer()` prepara hasta tres slots. Lee `ttchop2/recording_plans/{fecha JST}`, busca productos en `ttchop2/products` primero por `sourceId` y luego por coincidencia de palabras, y busca `ttchop2/sessions` que incluyan el producto y clips con `videos[].downloadUrl`.
2. El bot consulta `ttchop/bot_productions` para los cooldowns de producto (3 días) y sesión (20 días). Completa slots con productos JP aleatorios de `ttchop` cuando el plan no alcanza; el fallback de emergencia puede ignorar cooldowns si el fallback normal no encuentra candidatos. El proyecto `ttchop` y `ttchop2` no deben confundirse.
3. Por slot, pide diálogo a `POST /collage/dialogue` y envía `POST /collage/create` con el producto, plantilla, voz y sesiones completas. El Producer no selecciona cortes individuales ni trims. El servidor pide al LLM una receta de montaje (hook de 3–5 cortes breves, cuerpo acelerado típicamente 1.5–4×), corrige algunos límites y huecos, y entrega la receta al builder.
4. `scripts/collage_builder.py` descarga los clips seleccionados, aplica trims y velocidad con FFmpeg, escala/recorta a 1080×1920, concatena y agrega audio; el servidor sube el MP4 a Storage y actualiza `renders`.
5. El Producer consulta el estado del render cada 8 s, hasta 5 min. Cuando está listo, descarga el MP4, lo manda con `sendVideo` del bot de Telegram y registra `bot_productions`. Esto no es la publicación en TikTok ni prueba la entrega del perfil Hermes `ttchop_robot`.

Para pedidos manuales no ejecutes `runProducer()`: puede escoger hasta tres productos/slots distintos. El procedimiento manual de `/collage/create` está en [[ttchop-video-generation]].

## 2. Prueba local con FilmCraft 0.9.0

FilmCraft está instalado en PumaDeskAsus. Por SSH documentado en [[acceso-remoto-pumadeskasus]], `C:\Program Files\FilmCraft\filmcraft-cli.exe --version` devolvió `filmcraft-cli 0.9.0`. El MCP local por stdio respondió a `initialize`, `notifications/initialized` y `tools/list`; se observaron herramientas como `command_run`, `command_batch`, `project_inspect`, `sequence_inspect` y `media_import`. Esto prueba el servidor MCP de la aplicación, no que Hermes en el VPS ya lo pueda controlar de forma remota.

La viabilidad de edición se probó con clips reales existentes en Firestore/Storage de `ttchop2` (`ttchop2.firebasestorage.app`), en modo lectura. Se usaron planes históricos; `recording_plans/2026-10-21` no existía al momento de la consulta. No se comprobó cooldown ni selección efectiva del Producer porque estos datos viven en el proyecto `ttchop`.

| Muestra | Plan → producto → sesión | Clips | Edición local | Exportación verificada |
| --- | --- | --- | --- | --- |
| ELLISS | `recording_plans/2026-10-09` → `products/prod_dvjf4oy` → `sessions/sess_oaslrwm` | `vid_l216dsr`, `vid_i63nf5r`, `vid_rr0ryje`, `vid_rufls9o` | Cuatro cortes de hook de 0.75 s a 1×; cuatro de cuerpo de 2 s a 2×; `clip.fillFrame` en ocho clips para llenar el encuadre. | `elliss-final.mp4`: H.264, 1080×1920, 24 fps, 11.0 s, sin audio. Proyecto: `elliss-fill.fcproj`. |
| MAGINA | `recording_plans/2026-10-15` → `products/prod_9q8wzve` → `sessions/sess_awpv63q` | `vid_a8r3vu1`, `vid_3uy8jvn`, `vid_qcn1zf9`, `vid_odz256y` | Cuatro cortes de hook de 0.75 s a 1×; cuerpo de 2, 2, 2 y 1.5 s a 2×; encuadre por defecto. | `magina-final.mp4`: H.264, 1080×1920, 24 fps, 10.5 s, sin audio. Proyecto: `magina.fcproj`. |

Los artefactos de prueba están en `/root/.hermes/cache/scratch/filmcraft-demo-ttchop2-20261021/`: `manifest.json` (parámetros, probe y hashes), `sources.json` (documentos, rutas de Storage sin tokens, nombres, tamaños y hashes), `assets/`, recetas JSONL, proyectos y exportaciones. Los proyectos referencian clips en `C:\Users\puma_\AppData\Local\Temp\FilmCraftTTChop2Demo_20261021\assets`; si se mueven, hay que reubicar/reimportar los medios. Son copias temporales, no almacenamiento permanente.

## 3. Repetir la prueba local de forma controlada

1. Confirma autorización para usar los clips y consulta solo datos de `ttchop2`. Trabaja en un directorio temporal nuevo y aislado. No registres URLs con tokens ni credenciales. Para reproducir exactamente las muestras, usa las copias `assets/` y verifica sus SHA-256 contra `sources.json`; no es necesario volver a descargar desde Firebase.
2. En PumaDeskAsus, verifica la versión con `"C:\Program Files\FilmCraft\filmcraft-cli.exe" --version`. Crea un proyecto/secuencia con `file.newProject` y `file.newSequence` en JSONL, con `width:1080`, `height:1920`, `fps:24`, pistas de video/audio y `--data-dir` aislado. Guarda una copia `.fcproj` en la misma carpeta de prueba.
3. Importa los clips y consulta `inspect project` para conocer los IDs de media de ese proyecto: los IDs cambian entre proyectos. Coloca cortes en `V1` con `timeline.place`, especificando `sourceIn` y `duration` en ticks (en estas pruebas: 254016000000 ticks/s). Aplica `clip.speedDuration` a segmentos de cuerpo con `speed:200`, `ripple:true`, `interpolation:"frameSampling"`. En ELLISS se usó `exec clip.fillFrame clips=[...]` para llenar el encuadre; inspecciona visualmente el crop, ya que puede quitar contenido relevante.
4. Reabre el proyecto, exporta con `export <archivo.mp4> --format h264 --gpu-rendering off --no-audio`, comprueba que no haya media offline y valida el resultado con `ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate,nb_frames:format=duration -of json <archivo.mp4>`. Revisa también la reproducción y el encuadre. Las recetas `elliss-edit.jsonl` y `magina-edit.jsonl` son evidencia de esta prueba, no plantillas universales ni la receta del Producer.

## 4. Caso manual: producto, canción preexistente y narración

Prueba local del 2026-10-21 para aretes: montaje y exportación con FilmCraft 0.9.0, fuera de Producer y sin escribir a Firebase. Se usaron cinco clips de `P:\TikTok\Hamaca\recordings\aretes-prod_3adbqgd`, la canción #3 y una narración japonesa previamente sintetizada con el servicio TTChop (`PumaVoice01`, `eleven_v3`). FilmCraft importó los dos MP3; no generó la voz. El guion se aprobó antes de TTS. El archivo de guion, música y voz se conservaron junto con el render en el destino de edición.

Procedimiento probado:

1. Resuelve clips autorizados y audios de un único producto. Mide por separado la canción, la voz y los clips con `ffprobe`; conserva el audio fuente completo. “25 sec” es el nombre de una plantilla, no una duración mínima. En esta prueba se consultó la plantilla local TTChop2 `temp_s6m3u02`; no la confundas con el ID de plantilla del proyecto `ttchop` ni la reutilices sin revisar su contenido.
2. `pumassh` crea `P:` únicamente dentro de su proceso PowerShell; FilmCraft/FFmpeg lanzados por SSH no acceden a esa unidad. Usa `D:\staging\<id>` para el trabajo local (ruta preferida indicada por Arturo el 2026-10-27). Si Polaris no está disponible y Arturo autorizó el flujo local-first, puedes crear y exportar allí; conserva el paquete mientras la transferencia al NAS esté pendiente y márcalo como **local, pendiente de NAS**. No lo presentes como paquete portable/entregado ni borres el staging antes de verificar la copia. La carpeta final de medios es `P:\TikTok\Hamaca\edits\<producto>\assets` (respeta literalmente la ruta que indicó Arturo); incluye todo lo que referencia el `.fcproj`, también voz, música e imágenes derivadas. Antes de copiar, `pumassh` debe preparar `P:` y debes inspeccionar el destino exacto; no sobrescribas. Luego copia `.fcproj` y assets por `pumassh`, verifica nombres/tamaños/SHA-256, actualiza las rutas del `.fcproj` a `P:` y vuelve a leerlas. Solo después de verificar la transferencia y el relink elimina el staging D. Si `pumassh` falla antes de preparar `P:` —por ejemplo, `pumassh: Not enough memory resources are available to process this command`— la transferencia no puede empezar; ese mensaje no demuestra por sí solo falta de memoria física. FileStream por bloques solo sirve para copiar/leer datos después de preparar `P:`; no resuelve esa falla previa. El proyecto portable solo se considera abierto/online si se abre desde la sesión interactiva de Windows con `P:` accesible; el CLI de SSH Session 0 no valida esas rutas. Si no hay GUI, reporta esa validación pendiente y no afirmes que el proyecto portable está online. Wrapper y patrón de copia: [[acceso-remoto-pumadeskasus]].
3. En un `--data-dir` aislado, crea proyecto y secuencia vertical en FilmCraft con `file.newProject` y `file.newSequence` (ver §3): 1080×1920, 24 fps, 48 kHz, estéreo; importa cinco videos, canción y voz. En el ejemplo, nueve cortes de video se colocaron en `V1` entre 0 y 16 s, con audio original de cámara desactivado. La canción va en `A1` desde 0 s; la narración, en `A2` desde 0 s. `clip.fillFrame` se aplicó a los nueve cortes tras revisar el recorte.
4. Para esta mezcla de referencia, la canción quedó en −12 dB y la narración en −2 dB. Son niveles de este trabajo, no defaults universales; escucha ambos audios juntos y ajusta según el material.
5. Exporta con `export <archivo.mp4> --format h264 --gpu-rendering off` (sin `--no-audio` para conservar música y voz), confirma que el proyecto no tenga medios offline y revisa el archivo con `ffprobe`, escucha/reproducción y fotogramas representativos. Compara la duración del stream de audio final con cada fuente: en esta prueba, canción 16.032 s, voz 12.669 s y MP4 aproximadamente 16.042 s (AAC estéreo, video 1080×1920 a 24 fps).
6. Cuando `P:` esté disponible y el destino inspeccionado, copia a `P:\TikTok\Hamaca\edits\<carpeta-del-producto>` el MP4, el `.fcproj` y todos los medios que este referencia dentro de `assets/`; el proyecto portable no debe apuntar a `D:\staging` ni a otras rutas temporales locales. Si se trabajó local-first, la copia a Polaris y el relink siguen pendientes hasta completar este paso. Actualiza el `.fcproj` a las rutas definitivas de `P:`, comprueba que cada ruta exista y lee de vuelta tamaños/SHA-256. El staging D solo se limpia después de esa verificación. Confirma el estado online del proyecto abriéndolo en FilmCraft desde la sesión interactiva de Windows; una comprobación de rutas mediante `pumassh` no equivale a reabrir el proyecto en FilmCraft. El paquete de referencia fue `aretes-20261021-song3-ja.mp4`, `aretes-20261021-song3-ja.fcproj`, `aretes-20261021-song3-ja-script.txt`, `aretes-20261021-song3-ja-song.mp3` y `aretes-20261021-song3-ja-voice.mp3`.

En el `.fcproj` portable de esta prueba, se cambiaron las rutas de los siete medios importados para apuntar a `P:`; `pumassh` confirmó que las siete rutas existen y los hashes de los entregables coinciden con los locales. **No se volvió a abrir ese proyecto portable en la interfaz interactiva de FilmCraft**, así que su reapertura desde el escritorio sigue pendiente de validar. Esto no afecta la exportación MP4, que sí se produjo desde el staging local con los medios online.

### Caso verificado: MAGINA Tagiras, 2026-10-27

- Los seis medios usados por el proyecto están en `P:\Tiktok\hamaca\edits\04_tagilas\assets`: `Tagilas_corte_01.mp4`, `Tagilas_corte_02.mp4`, `Tagilas_corte_03.mp4`, `magina-tagirasa-producer-voice-1.5x.mp3`, `audio_3dae2d554059.mp3` y `magina-filmcraft-last-frame-7e2af133ba.png`. Se copiaron con `pumassh`; tamaño/SHA-256 de los seis coincidieron con staging. Se eliminó `C:\staging\filmcraft-magina-tagirasa-7e2af133ba\assets`; los clips originales en la carpeta padre NAS no se modificaron.
- El proyecto `P:\Tiktok\hamaca\edits\04_tagilas\filmcraft-magina-tagirasa-20261027\MAGINA-Tagiras-FilmCraft-verified.fcproj` ahora referencia esos seis medios en `P:` (15,112 bytes; SHA-256 `80596fef803fdb78f5d754c28b232907f484a5be242ab8ad0de81654aadbcb79`). El MP4 existente no cambió: 29,149,165 bytes, SHA-256 `0f70656dac2fe86c8853638dd29e36fd1ed2b92da85e6d420fbb27dbeede4cbb`. La lectura posterior por `pumassh` confirmó las seis rutas y sus hashes.
- **Estado previo:** al cerrar la copia de los medios, la apertura interactiva seguía pendiente; esa era la conclusión en ese momento.
- **Verificación GUI posterior (2026-10-27):** se abrió el proyecto portable `P:\Tiktok\hamaca\edits\04_tagilas\filmcraft-magina-tagirasa-20261027\MAGINA-Tagiras-FilmCraft-verified.fcproj` en la sesión interactiva de Windows (sesión 1). FilmCraft mostró el nombre de proyecto esperado, miniaturas en el media bin, el preview y un timeline poblado con video y pistas separadas de voz/música; no se observó aviso de medios offline ni diálogo de error. Se capturó la pantalla a 1920×1080 y se entregó por Telegram un recorte 1540×1080 que conserva el preview y el contenido relevante del timeline y excluye una notificación superpuesta, sin alterar píxeles. SHA-256 del PNG entregado: `7faa87616fc10bafc61a3c9caea59e4b3d66a8fad906e883be8613654875bd33`. La captura queda en scratch local, no se incorporó a Cacho.

- **Variante con flip horizontal (2026-10-27):** desde la exportación FilmCraft verificada `magina-tagirasa-filmcraft-verified-7e2af133ba.mp4` se creó `magina-tagirasa-filmcraft-verified-7e2af133ba-hflip.mp4` en el scratch local. FFmpeg aplicó `hflip` solo al video y copió el audio AAC sin recodificar; H.264 1080×1920/24 fps, video 11,375 s; AAC estéreo 48 kHz, audio 11,392 s. El stream hash de audio antes y después coincide (`53b608cd15e9f85205aa6da61518ba08d6fbbe443c7b37f684c06e6cfd9687c6`), pico −3,7 dB. Decodificación completa y QA visual correctas; el texto del envase quedó legible. Salida: 15 755 225 bytes, SHA-256 `4037cd4ea7543f9bb8e95ce1fda39b7e52d9e4858e8cc1dd9989a86da44c12f4`. Se entregó por Telegram y no se publicó; el `.fcproj`, medios Polaris y Firebase/Firestore quedaron sin cambios.

## 5. Flujo verificado: render de `ttchop-server` → reconstrucción en FilmCraft

Este es un traspaso manual de dos etapas, **no una integración del Producer con FilmCraft**. La primera etapa crea el MP4 y manifiesto con `ttchop-server`; la segunda traduce el `editManifest` a un proyecto FilmCraft nuevo. Para crear el render del servidor, usa el flujo manual y la aprobación de guion de [[ttchop-video-generation]]. No ejecutes `runProducer()` para sustituir un pedido manual. **ttchop_robot nunca publica el resultado en TikTok**, aunque el MP4 esté aprobado o exista autorización excepcional; Arturo publica manualmente.

1. En el proyecto Firebase correcto, prepara producto, sesión, clips, plantilla y diálogo aprobado; crea un render nuevo con `projectId` explícito y espera `renders/{renderId}.status == done` y `videoUrl`. Descarga el MP4 final. Verifica que el render guarde `inputs.collage.editManifest`; el manifiesto documenta IDs de fuente, intervalos de entrada/salida, velocidad y offsets previstos del timeline. No reconstruyas cortes exactos desde el MP4 si falta el manifiesto. Los offsets son planeados por el builder: pueden diferir de los tiempos medidos por segmento y de la duración cuantizada a frames.
2. Resuelve en Storage los clips indicados por `sessionId` y `sourceClipId`. Descarga esos medios, conserva un `source-media-manifest.json` con procedencia, nombres y SHA-256, y verifica los hashes antes de editar. Trabaja en scratch y en un directorio Windows temporal nuevo; incluye el MP4 original como referencia. **No uses el contenido de un proyecto FilmCraft antiguo como fuente.**
3. Si no hay pista de audio original separada disponible, extrae una sola mezcla master del MP4 del servidor y documéntala como tal; no la presentes como stems de voz/música. En el ejemplo de abajo se usó un WAV estéreo de 48 kHz extraído del render; no se confirmaron stems separados en Storage.
4. En `--data-dir` aislado, crea un proyecto FilmCraft 0.9.0 y una secuencia 1080×1920, 24 fps, 48 kHz estéreo. Importa las fuentes y coloca los segmentos del manifiesto en orden usando `sourceStartSeconds`, `sourceEndSeconds`, `speed` y `timelineStartSeconds`; redondea a frames y registra la duración resultante. **Layout de pistas: estándar = escalonado en 3 pistas; no cambia el render.** Los segmentos son secuenciales y nunca se solapan, así que el MP4 sale igual con una sola pista `V1` o **escalonado cíclicamente en tres pistas** (1→V1, 2→V2, 3→V3, 4→V1…). **Arturo fijó el escalonado como estándar (2026-11-03)** — era el layout de las reconstrucciones desde `editManifest` y de la variante `massager-…-3-tracks-no-adjacent`, y `02_blanket` se migró a él (9/8/8 clips). Herramientas: `sequence.addTracks {video:n, videoAfter}` para crear pistas y `timeline.move {moves:[{clip, track, time}]}` para repartir conservando el tiempo (`time` en ticks). **Si vas a poner overlays encima, primero deja los clips en las pistas inferiores y añade las pistas de texto arriba**; si no, un clip tapa el texto. Verifica el orden y que no haya huecos ni solapes (`next.start >= previous.start + previous.duration`). Mantén el audio master en una pista de audio separada (A1). Aplica `clip.fillFrame` solo tras revisar el recorte. Guarda y reabre el `.fcproj`; inspecciona timeline, preview y medios offline.
5. Exporta H.264 con audio (no añadas `--no-audio` si quieres conservar el master), GPU desactivada para el modo probado: `filmcraft-cli.exe --data-dir "<data-dir>" --project "<project.fcproj>" export "<output.mp4>" --format h264 --gpu-rendering off`. Para el paquete portable, coloca en `P:\TikTok\Hamaca\edits\<producto>\assets` todos los medios referenciados por el `.fcproj`, actualiza el proyecto a esas rutas y valida sus archivos por tamaño/SHA-256. Si `P:` no está disponible y Arturo autorizó local-first, conserva el paquete en `D:\staging` como local-only y marca la entrega NAS como pendiente; no afirmes que el paquete portable está listo. Después de restablecer acceso a `P:`, transfiere, verifica y relinkea antes de limpiar staging (ver §4, paso 2). La unidad PSDrive creada por `pumassh` no se hereda a FilmCraft en SSH Session 0: la comprobación final de medios online requiere abrir el `.fcproj` en la sesión interactiva de Windows. Si esa GUI no está disponible, reporta la validación pendiente. Copia los entregables y lee de vuelta las rutas con el flujo de [[acceso-remoto-pumadeskasus]].
6. Valida el MP4 con `ffprobe` (H.264/AAC, dimensiones, fps, frames, duración de ambas pistas), reproduce/escucha el resultado e inspecciona fotogramas representativos. No declares la reconstrucción idéntica a la salida del servidor: FilmCraft cuantiza a frames y el manifiesto contiene tiempos planeados. Mantén el render de servidor como referencia, no publiques y reporta cualquier limitación de audio.

### Ejemplo verificado: 02_blanket (2026-11-03) — desde el **recetario** de `collage_builder`

Variante del flujo §5 que **no** pasa por Firestore: el montaje se hizo manual con
`collage_builder.py` (ver `operations/recrear-video-creadores-edits.md`), así que en vez del
`editManifest` se traduce **el recetario JSON** a una secuencia FilmCraft. Verificado de punta a punta.

- **Entrada:** `02_blanket_recipe.json` (25 segmentos con `trimStart`/`trimEnd`) + los clips propios
  (`recordings/`, horizontal 1920×1080) + la voz ya generada
  (`02_blanket_voice_1p4x_spaced.mp3`). Sin `runProducer()`, sin escritura a Firebase.
- **Medios a la PC:** 23 clips + la voz (**430 MB**) a `D:\staging\filmcraft-blanket02\assets` por SMB
  directo desde el NAS (credenciales por `stdin`), con tamaño verificado uno por uno y
  `source-media-manifest.json` de salida.
- **Proyecto:** `file.newProject` + `file.newSequence` (`width:1080, height:1920, fps:30,
  sampleRate:48000, mix:"Stereo"`) vía JSONL; `import` de los 24 medios; `inspect project` para
  obtener los IDs de medio (cambian por proyecto); `timeline.place` de los 25 clips y la voz en **A1**, con
  `sourceIn`/`duration` en ticks y `time` por `frame`. Luego se migró al **layout estándar escalonado**
  (§5.4): `sequence.addTracks {video:2, videoAfter:"first"}` para crear las pistas de clips **debajo** de
  los overlays y `timeline.move` para repartir los 25 clips cíclicamente → **9 en Video 1, 8 en Video 2,
  8 en Video 3**, con huecos mínimos de 32 frames (sin solapes) y las pistas de texto (4–8) intactas
  encima.
- **Ticks:** 254016000000 por segundo → **8467200000 por frame a 30 fps**; `duration = frames × 8467200000`.
  Redondear la duración de cada segmento a frames (el total quedó en **799 frames = 26.632 s**).
- **Encuadre:** `clip.fillFrame clips=[…]` sobre los 25 clips, porque el material es horizontal y la
  secuencia vertical (sin él quedarían barras). Verificado renderizando frames con
  `render --seconds S --out f.png`.
- **Export:** `export <out.mp4> --format h264 --gpu-rendering off` → **799 frames**, H.264 High
  1080×1920 a 30 fps + AAC estéreo 48 kHz, `offlineMedia: []`, 56 s de render. Audio **−17.9 dB /
  pico −1.5 dB**, idéntico al montaje del servidor; decodificación completa OK y comparación de
  secuencia contra el MP4 de `collage_builder` sin diferencias.
- **Paquete en el NAS:** `edits\11_blanket\filmcraft-20261103\` con el MP4 sin overlays
  (`blanket02-filmcraft.mp4`, 67 480 633 B), el MP4 final **con overlays** en layout escalonado
  (`blanket02-filmcraft-overlays.mp4`, 67 714 660 B, SHA-256 `759c592b…`), los `.fcproj` y
  `source-media-manifest.json`. Hashes verificados tras la copia.
- **Bug corregido (importante):** la primera entrega de overlays salió con los **captions en caja negra**
  porque el estilo se aplicó con `background: true` pero **sin `background_color`** (negro por defecto).
  Se detectó al ampliar un caption del render y se corrigió con
  `graphics.set {props:{background_color:"#ffffff"}}` sobre los 11 captions; el MP4 del NAS ya es el
  corregido (caja blanca con texto oscuro). Ver la sección de overlays.
- **Relink al NAS (hecho):** existe `blanket02-filmcraft-portable.fcproj`; sus **27 rutas** apuntan a
  `P:\tiktok\hamaca\edits\11_blanket\…` (23 clips en `recordings\`, la voz en
  `assets\audio\`, flecha y portada en la carpeta del proyecto) y **ninguna** a `D:\staging`. Los 27
  archivos se verificaron por SMB en el NAS y el `.fcproj` abre bien en FilmCraft (29 items, secuencia
  activa). El proyecto de `D:\staging` se conserva como **local** (es el que renderiza hoy).
- **Relink validado en la GUI (2026-11-03):** Arturo abrió `blanket02-filmcraft-portable.fcproj` en
  FilmCraft desde su sesión de escritorio y **los medios se ven correctamente (online)**: el relink y las
  rutas `P:` son correctos. Ojo con el matiz que sigue vigente: desde la **sesión SSH** los 27 medios
  salen `missing` porque ahí no existe `P:` (el mapeo persistente figura `Unavailable` — `P:` →
  `\\Polaris\Projects`, el nombre corto con fallo histórico — y Windows no tiene credenciales guardadas
  para `100.91.254.118`). Por eso: **la comprobación de medios online del paquete portable solo se puede
  hacer en la sesión interactiva**; si esa GUI no está disponible, reporta la validación como pendiente y
  no afirmes que está online.
- **Dos trampas del CLI (costaron intentos):** (1) `exec <id> '<json>'` pierde las comillas a través de
  las capas bash→ssh→cmd y el parser lo interpreta como `key=value`; usar **archivo JSONL con `run`**.
  (2) El script pasado a `run` debe ir con **ruta absoluta**; la relativa no se resuelve.

### Overlays de texto dentro de FilmCraft (probado en 02_blanket, 2026-11-03)

Los overlays se pueden hacer **dentro** del proyecto (nada de PNG con texto horneado, salvo la flecha y la
portada). API usada y lo aprendido:

- **Crear texto:** `graphics.newText {text, position:[x,y], size, font, fontStyle, seconds, time}`.
  `position` es el punto de anclaje (centro de la primera línea en texto "point"). Va a una pista de
  video nueva encima de V1 (aquí "Video 2") y devuelve `{clip, layer}`.
- **Estilo:** `graphics.set {clip, props:{…}}`. Props válidas comprobadas: `font`, `font_style`, `size`,
  `align`, `tracking`, `leading`, `fill_color`, `stroke`, `stroke_width`, `stroke_color`,
  **`background`** (bool: dibuja la caja), **`background_color`**, **`background_radius`**,
  **`background_size`** (agranda la caja = padding), **`background_opacity`**, `position`, `scale`,
  `rotation`, `opacity`.
  ⚠️ **La caja sale NEGRA por defecto** (`background_color` = negro): con `background: true` y texto
  oscuro el caption queda ilegible (letras casi negras sobre caja negra). Hay que fijar
  **`background_color: "#ffffff"`** explícitamente — ése es el estilo de la referencia (caja blanca,
  texto oscuro). Este descuido produjo un render entregable con los captions en caja negra: **revisa
  siempre un caption ampliado (zoom sobre el PNG del render, no la hoja de contacto a escala) antes de
  exportar.**
- **El CLI rechaza props inexistentes** (`no property …`). Eso permite *descubrir* nombres válidos
  probando candidatos con `--keep-going` y leyendo cuáles pasan: así se encontraron
  `background_radius`, `background_size` y `background_opacity`.
- **Captions:** un texto por **línea del guion** (11 en este caso), encadenados con los tiempos medidos
  del audio, `size: 48`, `fill_color: #141414`, `background: true`, **`background_color: #ffffff`**,
  `background_radius: 24`, `background_size: 1.25`, centrados en `y=505`.
- **Etiqueta y disclaimer:** mismo `graphics.newText` pero con `background: false`, `fill_color: #ffffff`,
  `stroke: true`, `stroke_width: 6` (etiqueta) / `4` (disclaimer) y `stroke_color: #141414`.
- **Flecha roja:** los clips de **imagen no se posicionan** con `graphics.set` (falla con *no graphic
  clip*); no hay comando de transformación para ellos. Solución: **hornear la flecha en un PNG
  1080×1920 transparente** ya colocada en su sitio y meterla con
  `graphics.newFromFile {path, time}`.
- **Portada:** PNG compuesto aparte (frame + capa negra al 35 % + texto blanco con contorno) e insertado
  con `graphics.newFromFile` en el **último frame**. Ojo: `newFromFile` coloca **150 frames (5 s)** por
  defecto y estira la secuencia; hay que recortar con
  `timeline.trim {clip, edge:"out", mode:"regular", deltaFrames:-N}` hasta dejarla en **1 frame**.
- **Borrar un clip:** `timeline.select {clips:[id]}` + `edit.clear`.
- **Resultado:** 799 frames exactos, 1080×1920 a 30 fps, AAC estéreo, `offlineMedia: []`, audio
  −17.9 dB / pico −1.5 dB (idéntico al montaje sin overlays). Render ~58 s.

### Ejemplo verificado: masajeador, 2026-10-22

- `projectId=ttchop2`, producto `prod_t6mr0j8`, sesión `sess_v02pwoi`, render del servidor `massager_server_prod_t6mr0j8_1792621245766_75ae9caf`; plantilla local `temp_s6m3u02` (“25 sec”), idioma `ja`, PumaVoice01 (`ve7BOdejheJbgrBriBx4`), overlay desactivado.
- El manifiesto tiene 10 segmentos: cuatro hooks de 0.75 s a 2.5× y seis segmentos de cuerpo a 2×. Se verificaron 9 archivos fuente del inventario Firebase (6 IDs distintos usados) y sus hashes; el paquete mantuvo el render original como referencia y el audio master mezclado.
- La secuencia FilmCraft quedó en 492 frames (20.50 s) a 24 fps, frente a 20.48 s del MP4 del servidor por cuantización. El MP4 exportado final mide 20.501 s: H.264 1080×1920/24 fps + AAC estéreo 48 kHz; 46,486,597 bytes. La captura interactiva mostró el proyecto cargado; no había indicación visible de medios offline ni diálogo de error. La inspección de seis muestras no mostró barras negras ni cortes vacíos.
- El proyecto `massager-render-1792621245766-portable.fcproj`, fuentes y export se guardaron en `P:\TikTok\Hamaca\edits\massager-render-1792621245766`. El render final es `massager-render-1792621245766-filmcraft-final-20261022.mp4` (46,486,597 bytes; SHA-256 `7ea27f3f48b2b38ddfef377ef21bcfacca7dbf10afa29c35181734c78dd70944`); tamaño y hash se verificaron después de copiarlo a Polaris. No se publicó en TikTok.
- Se creó y abrió en FilmCraft la variante `massager-render-1792621245766-3-tracks-no-adjacent.fcproj`: clips 1/4/7/10 en V1, 2/5/8 en V2 y 3/6/9 en V3. La verificación confirmó 10 segmentos en orden, 3 pistas (4/3/3), audio conservado y 11 medios online; los siete pares de clips de una misma pista tienen espacio positivo entre sí. Es un cambio de layout del proyecto, no un nuevo render.

## 6. Límites y posible integración futura

Producer→FilmCraft sigue sin integrarse. El ejemplo manual de aretes confirma importar y mezclar música y una narración ya generadas; no confirma TTS dentro de FilmCraft ni sincronización automática de voz, música o cortes. Siguen sin probarse la receta LLM, overlays/personajes, polling, escritura a Storage/Firestore, cooldowns, reintentos/idempotencia y entrega automática por `ttchop_robot`. Tampoco se demostró un cliente Hermes remoto que invoque el MCP de Windows. ELLISS/MAGINA siguen siendo muestras video-only. Ningún caso prueba que el nombre “25 sec” haga que el render dure 25 segundos.

Si Arturo autoriza desarrollo posterior, separar el pedido manual del Producer diario: resolver assets autorizados, transportar clips a un worker temporal de PumaDeskAsus, traducir una receta aprobada a una secuencia FilmCraft, crear el `.fcproj`, exportar y validar MP4/proyecto, devolver archivos y enviarlos al chat de origen. Diseñar estado durable, reintentos e idempotencia antes de conectar producción. Probar en sandbox y obtener aprobación antes de tocar el Producer, desplegar, reiniciar servicios o gastar créditos. La cola en memoria de `ttchop-server` y el `sendVideo` del bot no prueban por sí solos una entrega confiable de Hermes.

No ejecutes `runProducer()` para una petición manual. **ttchop_robot nunca publica videos ni carruseles en TikTok**: Arturo siempre publica manualmente; aprobación del archivo o autorización excepcional no delega la publicación. Registra «entregado»/«guardado» y solo «publicado» cuando Arturo confirma que él publicó. Publicar HTML/GIFs de revisión por FTPS cuando se solicita sí está permitido y es distinto de TikTok. Nunca copies al wiki URLs de Storage que incluyan tokens.

## Procedencia

- Código leído en `vps-projects:/root/projects/ttchop/ttchop-bot` (`706529b`) y `ttchop-server` (`d45332a`); los repos no se modificaron.
- Evidencias FilmCraft y artefactos locales del 2026-10-21: `/root/.hermes/cache/scratch/filmcraft-demo-ttchop2-20261021/{manifest.json,sources.json,elliss-edit.jsonl,magina-edit.jsonl}`.
- Pruebas CLI/MCP previas: sesiones Hermes Developer `20261021_030813_be6d71` y `20261021_032003_e55bd2`.
