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
