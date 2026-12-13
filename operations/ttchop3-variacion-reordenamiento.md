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
- **Estado**: video **montado y renderizado**, publicación -B **creada**; **NO registrado en módulos ni
  entregado** (detenido por Arturo el 2026-12-13).

## Bloqueo abierto

El repo **`ttchop3`** en vps-projects quedó **vacío** el **2026-12-13 13:08** (antes tenía `src/lib/…`).
De él dependen `duplicatePublication` (`src/lib/project.js`) y el registrador de montaje, así que:

- El **duplicado** sí se pudo hacer con un script propio (structuredClone + campos, sin importar el repo).
- El **registro del montaje** (`tot3_registrar_montaje.mjs`) **no se puede correr** hasta que el repo vuelva.

## Lecciones

- **La receta del NAS puede estar desactualizada** → validar el mapeo contra el video final (41B).
- **Confirmar que el repo `ttchop3` existe antes de variar**: si está vacío, el duplicado se puede improvisar,
  pero el **registro de módulos no**.
- Al reordenar, **los rótulos no se recalculan solos**: hay que reescribir los `start/end` siguiendo el orden nuevo.
- Al reordenar, la **duración de cada toma sigue a su línea de voz**; si la línea nueva es más larga que la
  toma, **alargar la toma** (los clips de `recs/` tienen margen).
