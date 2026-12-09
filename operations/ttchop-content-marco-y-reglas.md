---
title: Marco y reglas de content-ops (movido del skill)
created: 2026-12-09
updated: 2026-12-09
type: runbook
tags: [runbook, pipeline]
status: active
related: [ttchop-video-paths, recrear-video-creadores-edits, ttchop-content-detalle-operativo]
---

# Marco y reglas de content-ops

> Marco, reglas fijas y punteros que vivían en el SKILL.md del skill `ttchop-content-ops`. El skill quedó como **índice puro**; el contenido vive aquí.

## Punto de entrada (leer primero)

Antes de elegir cómo producir un video, mirar la página **[[ttchop-video-paths]]** del wiki cacho: tabla de las vías (automática/Producer, manual con clips de TTChop2, recrear el video de un creador, FilmCraft como entorno alternativo, y el sub-caso sin catálogo), cuándo usar cada una y las piezas compartidas (`collage_builder`, composición `caption-overlay`, PumaVoice + helper de TTS, manifiestos por caso del NAS).


## Regla fija: alcance — «continúa» no es «siguiente»

Cuando Arturo dice **«continúa»** o «sigue», se refiere a **terminar lo que está en curso** (el shot, el
trozo o el paso que se acaba de entregar), **no** a avanzar al siguiente. Caso real: tras aprobar las
piezas del shot 1, «si están bien continúa» se leyó como «haz el shot 2» y se gastaron 28 créditos en
material que no había pedido. Si no está claro a qué se refiere, preguntar en una línea **antes** de
generar; y si se adelantó trabajo, no borrar nada por cuenta propia: decir cuánto costó y ofrecer
aparcarlo o quitarlo.


## Regla fija: publicar no es trabajo del agente

**El agente ttchop_robot NUNCA publica en TikTok** (ni con autorización, ni "solo esta vez"): la publicación
la hace Arturo por su cuenta. El entregable del agente termina en el archivo y en su carpeta del NAS. Si algo
parece pedir publicación, recordar la regla y entregar los archivos; publicar páginas HTML en el FTP para
revisión sí es trabajo del agente (eso no es TikTok), y nada de credenciales en el chat ni en los commits.


## Regla fija: el chat con Arturo es SIEMPRE en español

**El chat con Arturo va siempre en español.** El japonés aparece solo como **cita** —siempre con su
traducción al lado— y como **texto de producción** (guion, overlays, títulos, disclaimers). Si un
mensaje salió en otro idioma, reconocerlo en una línea y **reescribir el contenido completo en español**.
Véase también [[correcciones-arturo]].


## When to Use

- Choosing timely themes or formats to increase profile followers.
- Planning local guides, releases, events, recommendations, or recurring carousel series.
- Producing carousel copy or reviewable PNG assets.
- Translating user-supplied short videos; follow `references/video-translation.md` to distinguish visible-caption translation from audio transcription.
- Creating or locally finishing ttchop product videos with FilmCraft/FFmpeg; follow `references/filmcraft-local-video.md` and the current Cacho runbooks.
- Explaining what happens in a reference shot ("explícame a detalle qué pasa en el shot N") or fitting a recreation to the original; follow `references/reference-shot-measurement.md` — event timeline, push-in factor by template match, label/caption geometry, and aligning the new voice to the original's narration windows.

Never publish videos or carousels to TikTok: Arturo alone does that, even after approving the content. Deploys require separate explicit approval. Publishing review HTML/GIFs to the documented FTP remains allowed within the authorized review task.


## Product-video edit constraints

Editing and finishing rules for ttchop product videos (trim/concat scope, prepending a hook, narration
and music handling, image overlays, speed interpretation, batch limits) live in
`references/product-video-edit-constraints.md`. **Load it before any trim, join, overlay, speed or
music job on an approved edit.** Two rules that must never be bypassed: approved narration stays at
its approved speed unless Arturo explicitly asks otherwise, and ttchop_robot never publishes to TikTok—Arturo does. Deploys still require his separate explicit OK.




## Recreating a creator-research video (paraphrase + voice assets)

El **procedimiento completo vive en Cacho**: `operations/recrear-video-creadores-edits.md` (transcripción → desglose → guion → voz → montaje → captions → portada), con `estudio-creadores-fuentes-datos.md`, `traduccion-video-pumasvoice-sincronizada.md` y `ttchop-music-generation.md`. El **detalle operativo** (comandos, props de `caption-overlay`, trampas de SAR, reglas de stills) está ahora en Cacho `operations/recrear-video-creadores-edits.md` §«Detalle operativo del skill». En el skill: `references/creators-research-video-breakdown.md`, `references/recreated-video-montage-and-captions.md` y `references/clone-video-rules.md`.

**Revísalos antes de empezar.** Reglas duras que no cambian (el resto, en los runbooks): referencia en español → **guion casi literal** (solo se adapta al producto); en japonés → se varía; idioma de producción JP salvo petición; guion con el original al lado **en español**; sin cifras inventadas y claims verificados contra la ficha en vivo; **ttchop_robot nunca publica en TikTok**.


## Procedure

Los temas que vivían aquí están cada uno en su runbook/reference — **revísalos antes de actuar**. El detalle de cada tema está en Cacho `operations/ttchop-video-generation.md` §«Detalle de guiones y video»; además:

- Fotos y ficha del producto → `references/product-media-review.md`.
- Motion graphics / del template al plan → `references/motion-graphics-art-direction.md` y Cacho `operations/ttchop-video-paths.md`.
- Curso Gerardo Santiago → Cacho `operations/transcripcion-curso-gerardo-santiago.md`.
- Vox / guiones comerciales → Cacho `operations/ttchop-vox-collage-commercial.md`.
- EffectCraft → `references/effectcraft-local-video.md`.
- FilmCraft → `references/filmcraft-local-video.md` + Cacho `operations/ttchop-filmcraft-video-tests.md`.
- Recrear videos / referencia comercial → Cacho `operations/recrear-video-creadores-edits.md` + `references/clone-video-rules.md`.
- Continuidad/originalidad de carruseles y relatos Reddit → Cacho `operations/ttchop-carousel-creation.md`.


## Verification

A content task is ready to hand off when the list basis and audience are clear, every current/local claim has a source and check date, image reuse is rights-cleared or avoided, the requested files exist and pass visual inspection, and the user is told exactly what remains unapproved or unpublished.

## Detalle operativo — en Cacho (no aquí)

Todo el detalle que antes vivía en este SKILL.md está en Cacho. **Léelo antes de actuar:**

- **[[ttchop-content-detalle-operativo]]** (`operations/ttchop-content-detalle-operativo.md`) — el grueso movido: **kie.ai (video/imagen con IA)**, **overlays fieles a la referencia**, **motion graphics**, **varios videos en paralelo / carpetas NAS**, **cierre y thumbnail**, **retomar un caso / describir un shot**, **clasificación de encargos**, **Pitfalls**, **documentar una entrega**, **publicar páginas web/FTP**, **guardar los scripts del caso**, **carrusel IA local**.
- **`operations/recrear-video-creadores-edits.md`** — recrear el video de un creador (y §«Detalle operativo del skill»).
- **`operations/ttchop-video-generation.md`** — generación de video y §«Detalle de guiones y video».
- **`operations/ttchop-video-paths.md`** — punto de entrada de las vías de video.
- **`operations/estandar-thumbnail-video.md`**, **`operations/acceso-nas-polaris.md`**, **`operations/ttchop-carousel-creation.md`**, **`operations/desmenuzado-carrusel.md`**, **`operations/creator-search-insights-acceso.md`** (celular/Inbox/Activity/Comments).
