---
title: Variación de reordenamiento de un video ya entregado (ttchop3)
created: 2026-12-13
updated: 2026-12-13
type: runbook
tags: [ttchop3, video, runbook, variacion, automatizacion]
status: active
confidence: high
related: [ttchop3-variar-producto, recrear-video-creadores-edits, estandar-thumbnail-video]
---

# Variación de reordenamiento de un video ya entregado (ttchop3)

## Qué es

**Variación de reordenamiento** (nombre acordado con Arturo, 2026-12-12): **mismo material**, **guion nuevo
+ orden nuevo**, y el **gancho (shot 1) intacto**. No confundir con la **variación por producto** del
multiproducto ([[ttchop3-variar-producto]]), donde lo que cambia es el **producto/serie** (A/B/C).

Instrucciones de Arturo (verbatim, 2026-12-12):

> puedes hacer una version B cambiando solo el guion y el orden de las tomas? no quiero que cambie la
> cantidad de las tomas, las tomas las puedes hacer mas largas un poco pero no mas cortas. pero lo mas
> importante, el shot1 dejalo intacto. osea no cambies nada del shot1

## Procedimiento (resumen)

El procedimiento completo vive en el skill `ttchop-content-ops` → `references/variacion-de-video.md`.
En corto:

1. **Reunir el caso**: guion (m8), voz (m9), overlays (m11), montaje (m13) y clips (m5). La receta
   (`recipe_v*.json`) y los `props_*.json` dan el mapeo y los tiempos.
2. **Validar el mapeo de tomas contra el video FINAL**, no contra la receta (puede estar vieja — lección del 41B).
3. **Diseñar el orden nuevo** (shot 1 intacto) **+ el guion nuevo**.
4. **Generar la voz** y **ajustar cada línea a la duración de su toma** (`atempo`).
5. **Armar el base** reordenando los segmentos de las tomas (mismo material).
6. **Retimar los rótulos**: los `start/end` de los captions/productImages/tag/arrow/disc **siguen a las tomas**.
7. **Renderizar**, **limpiar la metadata de herramienta**, registrar y entregar.

## Ejemplo canónico 1 — caso 41B (XREAL xbx a01+)

8 tomas, shot 1 intacto, tomas 2–8 reordenadas, voz **reciclada** + 1 línea regenerada. Detalle en `log.md`.

**Variante C del mismo caso 41 (2026-12-20) — COMPLETA.** Tercera vuelta del mismo material, esta vez **cortando los bloques del montaje del A por cuadro** (`trim=start_frame=N:end_frame=M` sobre `public/41_xbx/base.mp4`, siguiendo los offsets del 41B) y con **duración total IDÉNTICA** al A (958 fr · 31.933 s; el 41B, en cambio, alargó su bloque 2 a 1019 fr porque su línea nueva era más larga).

- **Orden:** `1 · 2 · 6 · 4 · 3 · 5 · 7 · 8` — hook · presenta · **demo** · marcas · specs · vendedor · carrito · cierre. La **demo pasa al 3.º** (en el A estaba 6.º, en el B 4.º) y specs/marcas invierten su orden respecto al A. El B solo había movido 2 bloques; esta variante sí reordena.
- **Gancho intacto = bloque 1 entero** (las 3 tarjetas de listados + su audio, reciclado **del propio montaje del A** con `ffmpeg -i base.mp4 -t 6.133333`): mismos tiempos de tarjeta (0.45 / 1.5 / 3.0) y misma píldora.
- **Voz:** línea 1 reciclada del A; las **7 nuevas** con PumaVoice01 y **una `atempo` por bloque** (1.0222 / 1.0627 / 1.0 / 1.0 / 1.0286 / 1.1305 / 1.0) + respiro antes del corte. `apad -t <duración del bloque>` deja cada línea clavada en su bloque → el audio total da **exactamente** la duración del montaje. Si una línea no cabe, **se acorta el texto**, no se acelera la voz.
- **Rótulos y paneles:** las píldoras y los paneles **siguen a su bloque** (specs 13.1–18.9 y 19.1–23.1, vendedor 23.4–28.5); las tarjetas del gancho no se tocan.
- **Portada nueva:** último cuadro del render + endCard propio (「かけたら147インチ / ARグラス XREAL a01+」).
- **Registro:** copia con `duplicatePublication` (rápida y segura: ya limpia `metrics`, `postId`, `published`…) + `tot3_registrar_montaje.mjs` (media y m9/m11/m12/m13/cover/preview) + el script m8/m15 (guion v2/v2_es y copy propios). Scripts en `tools/ttchop3/41C_*`.
- **Entrega:** el máster salió de 13.6 MB (`--crf` del render), así que **se entregó el máster tal cual** (remux `-c copy` + `+faststart` + limpieza de metadata en la misma pasada), sin recomprimir.

## Ejemplo canónico 2 — caso 38B (Rasuradora 2en1 rosa) — INCOMPLETO

Origen: `tiktok-7716596478952738066` «38 · Rasuradora 2en1 (rosa) — la vieja con bacterias».
Duplicado: `tiktok-7716596478952738066-B` «… B».

- **10 tomas**; shot 1 = gancho **intacto** (`recs/02.mp4` @0.05).
- **Orden nuevo**: T1(02) · T5(08) · T6(05) · T7(07) · T8(06) · T4(04) · T2(03) · T3(09) · T9(01) · T10(10).
  (producto primero, luego el problema, después reseñas y CTA.)
- **Guion nuevo** (10 líneas JP) en `guion_B.json` — solo L1 se conserva igual.
- **Voz**: 10 líneas `PumaVoice01`; cada una ajustada con `atempo` (0.95–1.25) a la **duración de su toma**.
- **Base**: 961 cuadros · **32.03 s** · 1080×1920.
- **Archivos** (vps-projects): `/root/work/38_rasuradora_B/` — `out/38B_final_clean.mp4` (64.9 MB, sin
  metadata de herramienta), `out/38B_final_web.mp4` (30 MB), `out/portada38B.jpg`; `props_38B.json` en
  `ttchop-post_templates/`.
- **Estado**: **COMPLETO (CORREGIDO)** — el primer intento rompió la regla más importante: Arturo aclaró que **el gancho de este video son los shots 1, 2 y 3** (no solo el 1), y el 38B los había reordenado. Versión buena: **shots 1–3 intactos** (grabaciones 02·03·09, del video final del 38A) + **reordenamiento solo de 4 a 10** (08·05·07·06·04·01·10); **voz de las líneas 1–3 reciclada del 38A** (no regenerada); base 962 fr · 32.07 s; render Remotion `--crf=14`. Publicación **re-registrada** y **entregada** el 2026-12-13 (copia ligera 1080×1920 limpia, **msg 3009**; portada **3010**; side-by-side shots 1–3 **3011**). Copy (m15): **título propio de la B** 「その刃、菌だらけ。2台目のメッシュ電気シェーバー」 + hashtags `#メンズシェーバー #電気シェーバー #髭剃り #身だしなみ #TikTokショップ` (2026-12-13).

## Registro cuando el repo `ttchop3` no está en vps-projects

El lugar natural es `/root/projects/ttchop/ttchop3` (vps-projects). Si ese repo está **vacío/ausente**, el
registro **sí se puede correr** desde **vps-tools** con la copia local **`/root/work/ttchop3`** (trae
`src/lib/project.js`) y el token de Firebase del CLI, que se refresca antes con
`npx --yes firebase-tools projects:list` (el access token caduca ~1 h). Así se cerraron el desmenuzado del
video 44 y el 38B. El registrador del 38B es `vps-projects:/root/reg38B.mjs` (dry-run por defecto, `--write`
para escribir); su modelo es `cacho/tools/ttchop3/tot3_registrar_montaje.mjs`.

## Lecciones

- **El GANCHO se mantiene IDÉNTICO, sea de UNO o de VARIOS shots.** No asumas que es solo el shot 1: en el 38 fueron los shots **1, 2 y 3**. Todos los shots del gancho quedan intactos (footage, ventana, rótulos y línea) y el reordenamiento empieza después. Si no sabes cuántos shots son el gancho, **confírmalo con Arturo**.
- **Al dejar shots intactos, RECICLA su voz** (no la regeneres): el audio del gancho debe ser el original. En el 38B previo se regeneró la línea del gancho y se notó.
- **De preferencia, las IMÁGENES (los insertos del gancho) SÍ cambian** entre la original y su variación: el gancho queda igual **salvo las fotos**, que se sustituyen (nuevos assets IA, u otros aprobados) conservando tamaño, posición y ventana. Así la variación se distingue de la original.
- **El registrador debe construir la ruta de Storage con el prefijo COMPLETO** `users/<uid>/channels/<cid>/publications/<pid>/modules/<n>/…`. Sin ese prefijo los objetos caen en la **raíz del bucket** (`modules/<n>/…`): los URLs siguen sirviendo (206), pero la publicación queda con rutas fuera de convención → **revisa la ruta, no solo el status HTTP**. Pasó al primer intento del 38B; se re-subió con el prefijo y se borraron los 6 objetos huérfanos.
- **La receta del NAS puede estar desactualizada** → validar el mapeo contra el video final (41B).
- ⚠️ **Cortar con `trim`+`concat` SIN `fps=30` deja el render a 25 fps** (el 41C salió con **798 cuadros en vez de 958**): pon `…,concat=n=8:v=1:a=0,fps=30[v]` **y** `-r 30` en la salida, y verifica el conteo con `ffprobe -count_frames` antes de seguir.
- ⚠️ **No recomprimas la copia de chat si el máster ya cabe** (<50 MB): forzar 15 Mb/s sobre un máster de 13.6 MB produjo una copia de **62 MB** (más grande que el máster). Si el máster ya entra en Telegram, entrega **el máster** (remux `-c copy` + `-movflags +faststart` + la limpieza de metadata en la misma pasada).
- ⚠️ `ffprobe -count_frames … -of csv=p=0` devuelve `958,` (con coma) → `| head -1 | tr -dc '0-9'` antes de usarlo en aritmética de shell (si no, truena con `syntax error: operand expected`).
- **Confirmar que el repo `ttchop3` existe antes de variar**: si está vacío/ausente en vps-projects, el **duplicado se improvisa** (structuredClone + campos) y el **registro de módulos se corre desde vps-tools** con la copia local `/root/work/ttchop3` (ver §«Registro cuando el repo ttchop3 no está…»); no es un bloqueo real.
- Al reordenar, **los rótulos no se recalculan solos**: hay que reescribir los `start/end` siguiendo el orden nuevo.
- Al reordenar, la **duración de cada toma sigue a su línea de voz**; si la línea nueva es más larga que la
  toma, **alargar la toma** (los clips de `recs/` tienen margen).

## Ejemplo canónico 3 — caso 43B (Rasuradora 2en1 «¿cuál es la FALSA?») — COMPLETO

Origen: `tiktok-7677875555370339605` «43 · Rasuradora 2en1 — ¿Cuál es la FALSA? (el cabezal que no corta)».
Duplicado: `tiktok-7677875555370339605-B` (`dup_43B.mjs`).

- **6 tomas** (clips `20261209_2044xx.mp4` en `/root/43rec`), una línea de voz por toma. **Gancho = toma 1**
  (el gesto «falsa, falsa, falsa» con las 3 tarjetas de listado).
- **Orden nuevo:** `T1 · T5 · T2 · T6 · T3 · T4` (T5 = la prueba de la zanahoria sube al 2.º lugar; la ficha del
  producto y el CTA quedan al final). Duraciones de toma: 4.467 · 4.023 · 2.717 · 3.239 · 3.631 · 4.728 s.
- **Guion nuevo** (6 líneas JP, solo la 1 se conserva). Se quitó el descuento/urgencia; se conservaron las
  cifras del caso (7万本 / 6000件) y el CTA al carrito naranja.
- **Voz:** la del gancho se **recicla** del original (`tts/line1_x.mp3`); las otras 5 se regeneran
  (PumaVoice01) y se cuadran con `atempo` 1.16–1.28 + `apad=whole_dur` a la duración EXACTA de su toma
  (probando 2-3 largos de texto por línea hasta caer cerca de 1.25×). Máster 22.805 s.
- **Insertos nuevos** (mismas medidas/posiciones/ventanas): 3 tarjetas de listado del gancho + comentario + ficha,
  compuestos con PIL desde las fotos del catálogo del canal.
- **Montaje:** FFmpeg puro (no Remotion): trim + `scale/crop` 1080×1920 + overlays + `drawtext` del subtítulo por
  segmento → concat → still de portada **de 1.5 s** → **24.28 s · 724 fr**; limpieza `-map_metadata -1`.
  ⚠️ **Ese still de 1.5 s fue un ERROR**: la portada va en **UN SOLO fotograma** (Arturo, 2026-12-14:
  «el thumbnail solo va en el último frame…. 1 solo frame!»), y además el cuadro elegido (un frame del gancho,
  señalando) **no mostraba el producto**. Reglas vigentes en [[estandar-thumbnail-video]]: **1 fotograma** y
  **fondo con el producto visible**.
- **Módulo 11 SÍ se llenó** (el 43A lo tenía `pending`): captions con sus tiempos, con la nota de que van
  quemados en el montaje (no hay archivo de overlay aparte).
- **Estado:** **COMPLETO** — registrado (2,3,4,5,6,8,9,11,12,13,14,15) y entregado el 2026-12-14 (video 9815,
  portada 9816, comparación del gancho 9817). Archivos en `vps-projects:/root/work/43_rasuradora/`
  (`ttsB/`, `out/43B_final_clean.mp4`, `out/43B_final_web.mp4`, `portadaB_v2.png`); scripts `build_full_43b.py`,
  `gen_insertos_43b.py`, `compose_portada_43b.py`, `fit_voice_43b.py`, `dup_43B.mjs`, `reg43B.mjs`.

## Ejemplo canónico 4 — recreación del corrector de postura (`tiktok-7684309639982337301`) — COMPLETO

- **Origen:** una publicación **ya publicada** (la **#1 del canal** por vistas: 361 556 al 2026-12-20),
  «Referencia @elcapitanc1 · Corrector de postura: la joroba, el precio y el envío gratis (gancho de «la voy a
  regresar»)» — una **recreación** (familia `recrear-video-creadores-edits.md`), no un caso numerado:
  22.53 s · 676 cuadros · **5 tomas** · voz **continua** PumaVoice01 1.25× (21.11 s).
- **Duplicado:** `…-B`, mismo nombre + « B» (la familia de recreaciones usa el nombre automático
  «Referencia @<creador> · …», así que la variación se distingue por el sufijo).
- **Gancho = toma 1** (lo dice el nombre de la publicación: «gancho de «la voy a regresar»») y **cierre
  (toma 5, la del CTA) también intacto**.
- **Orden nuevo:** T1 · **T4** · **T2** · **T3** · T5 — cada línea se queda en la toma que le queda bien
  (frontal/puño → el precio · perfil/espaldas con la correa → la postura · frontal señalando → la ropa); lo que
  rota es el orden de las **tres de en medio**. Duración **idéntica**: 676 fr · 22.533 s.
- **Guion:** el chiste contado **al revés** — primero la razón real (el precio) y después las «falsas razones»
  (postura, ropa). Solo la 1 y la 5 se conservan; las 2–4 son nuevas. Sin cifras ni urgencia.
- **Voz:** gancho y cierre **reciclados** del mp3 de la v2 (segmentos `0→2.054` y `19.275→21.061`); las 3 nuevas
  generadas con PumaVoice01 y ajustadas con `atempo` a la duración EXACTA de su toma (1.1433 / 1.1734 / 1.1682)
  con un **respiro de 0.30 s** antes de cada corte. Total 22.5333 s.
- **Rótulos** re-timados a las fronteras de **cuadro** (62/217/409/579/676 → 0 · 2.0667 · 7.2333 · 13.6333 ·
  19.3 · 22.5333 s).
- **Portada nueva:** cuadro del gancho a 1.1 s (el corrector en las manos) + 「着けるだけで / 姿勢が変わる」.
- **Sin insertos que cambiar**: ese molde no trae tarjetas ni fichas (solo píldoras quemadas).
- Máster 57 MB (`--crf=14`) + **copia de chat recomprimida a 15 Mb/s = 43 MB** (el máster pasa de 50 MB).
- Scripts: `tools/ttchop3/{build_base_7684B.sh, props_7684B.json, gen_voz_7684B.mjs, registrar_7684B.mjs,
  reparar_7684B.mjs}`.

### Pitfalls nuevos (4.º ejemplo)

- ⚠️ **Al crear la copia A MANO por REST, no decodifiques `modules` con el decodificador de `fields`.** `modules`
  es un **VALOR de campo** (`{mapValue:{fields:{…}}}`): hay que entrar por **`.mapValue.fields`**. Si le pasas el
  objeto tal cual a un `campos()` / `Object.entries(...).map(dec)`, **se pierde el mapa entero** (queda una clave
  basura `mapValue` y los módulos 2–7 desaparecen) y el `PATCH` los borra **sin error**. Al crear la copia hay que
  escribir también la **raíz completa** (`schemaVersion`, `costs`, `notes`, `metrics` —**vacío: una copia NO hereda
  las vistas del original**—, `previewUrl`, `postId`, `postUrl`, `publishedAt`) y los **17 módulos** tal como los
  deja el duplicador de la app. Reparación: `reparar_7684B.mjs`.
- ⚠️ **`-sseof -0.05` para sacar el último cuadro (la portada) puede no escribir NADA** aunque `ffmpeg` salga con
  0. Usar el índice: `-vf "select=eq(n\,N-1)" -frames:v 1` (N = cuadros del render).
- La **limpieza de metadata va en su PROPIA pasada `-c copy`** (`-map_metadata -1 -map_metadata:s -1 -bsf:v
  filter_units=remove_types=6 -fflags +bitexact -flags +bitexact`) **después** de recomprimir la copia de chat; si
  se mete en el mismo `ffmpeg` que recomprime, la salida **conserva `encoder=Lavf…`**.
