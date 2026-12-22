---
title: Vías para hacer un video (punto de entrada)
created: 2026-11-05
updated: 2026-12-03
type: runbook
tags: [sistema, runbook, video, indice]
status: active
confidence: high
related: [ttchop-video-generation, recrear-video-creadores-edits, ttchop-raw-asset-manual-edit, ttchop-filmcraft-video-tests, traduccion-video-pumasvoice-sincronizada, ttchop-music-generation, ttchop-carousel-creation]
---

# Vías para hacer un video (punto de entrada)

**Empezar por aquí.** Hay **3 vías distintas** para producir un video (más 1 sub-caso, 1 entorno
alternativo y el **tipo «video traducción»** — tu propia grabación hablada doblada al idioma del canal,
[[video-traduccion]]), y todas comparten piezas. Esta página dice **cuál usar, qué necesitas y dónde está el
paso a paso**; cada vía sigue teniendo su runbook propio.

## Las 3 herramientas (y cómo se combinan)

Lo que cambia entre vías es de dónde vienes y cuántos pasos previos haces; las **herramientas** que
hacen el video son tres (más una de efectos):

| Herramienta | Qué aporta | Dónde vive |
|---|---|---|
| **`ttchop-server` (FFmpeg)** | el **montaje**: une los clips según la receta (`scripts/collage_builder.py`); además orquesta el Producer | repo `ttchop-server` (vps-projects) |
| **Remotion** | los **captions/overlays, carruseles y clips de personaje**: composiciones React (`caption-overlay`, `CarouselSlide`, `CharacterClip`, `AutoOverlay`…) que se renderizan con `npx remotion` o a través del overlay-server | repo **`ttchop-post_templates`** (composiciones) + repo **`ttchop-post`** (`overlay-server`, :3001 — expone `/render`, `/character/render`, carruseles) |
| **FilmCraft** | **editar a mano** en la PC: timeline, overlays nativos, paquete portable (hace de los dos anteriores) | app local en PumaDeskAsus (no es repo) |
| *(`ttchop-effects`)* | *efectos*: blur de rostros/ojos, disclaimer (*Python, repo `ttchop-effects`*) | repo `ttchop-effects` |

**El camino por defecto usa dos de ellas en secuencia:** montaje con **ttchop-server/FFmpeg** →
captions/overlays con **Remotion**. **FilmCraft** reemplaza a las dos cuando la edición se hace a mano
(casos MAGINA Tagiras, Ellis if01, 02_blanket) — está documentado que *«el Producer actual sigue usando
`ttchop-server`/FFmpeg; no usa FilmCraft»*.

Y la diferencia entre vías son los **pasos previos al montaje**:

| Vía | Pasos previos | Automatización |
|---|---|---|
| 1 · Automática | ninguno: los crons recorren scout→producer y renderizan | total |
| 2 / 3b · Manuales | resolver producto y clips → diálogo/canción o voz → receta | media |
| 3 · Recrear un creador | transcripción → **lista de shots** → **grabar** → plan → receta → tiempos de captions | la cadena más larga |
| **5 · Video traducción** | **su grabación hablada** (skit propio) → producto → guion → **doblaje por línea** a las ventanas medidas de su audio → rótulos y portada | media (voz por línea) |
| 4 · FilmCraft | lo mismo que 2/3, pero la edición final se hace en la PC a mano | manual |

## Las vías

| # | Vía | Para qué | Qué necesitas | Paso a paso |
|---|---|---|---|---|
| **1** | **Automática (Producer / pipeline + UI)** | producción diaria de catálogo: scout→producer, o crear un video desde la UI de TTChop2 | producto con ficha, sesión de clips, plantilla y diálogo aprobado | [[ttchop-video-generation]] §A · skills `ttchop-producer-ops`, `ttchop-pipeline-status` |
| **2** | **Manual con clips y trims de TTChop2** | cuando ya tienes los clips en el sistema y quieres montar collage + canción sin pasar por el Producer | producto, proyecto, clips resueltos y una canción ya generada | [[ttchop-video-generation]] §B |
| **3** | **Recrear el video de un creador** | partir del video de un creador (ASU/Sora) y hacer tu propia versión: transcripción → **lista de shots** → tus grabaciones → montaje → captions | el video de referencia + tus grabaciones (y la lista de shots para grabar) | [[recrear-video-creadores-edits]] (incluye **§8 variaciones** de un video ya entregado) |
| **3b** | *(sub-caso de 2)* **Manual Producer-style sin catálogo** | cuando **no hay catálogo/ficha**, solo audio y videos (casos Juice Discount, ELLISS, Ellis if01) | audio aprobado + clips, sin producto en sistema | [[ttchop-raw-asset-manual-edit]] |
| **4** | *(entorno alternativo)* **FilmCraft en la PC** | editar el timeline/overlays **a mano** en FilmCraft en vez del CLI (layout de pistas, texto nativo, paquete portable) | el material y el montaje de la vía 2 o 3 | [[ttchop-filmcraft-video-tests]] |
| **5** | **Video traducción** | tu **grabación hablada** (skit propio, una o varias tomas completas) que sale **doblada al idioma del canal**, línea por línea y con **una voz por personaje** | la grabación + el producto (ficha) + el reparto de voces | [[video-traduccion]] |

## Cómo elegir

- ¿Es la **producción de siempre** del pipeline (catálogo, crons, renders)? → **1**
- ¿Tienes ya los clips y una canción, y quieres el montaje tú? → **2**
- ¿**No hay catálogo**, solo el audio y los videos? → **3b** (sub-caso de 2)
- ¿Partes del **video de un creador** que quieres recrear? → **3**; si ya existe y quieres **cambiarle guion/voz/edición**, su **§8** (y su manifiesto en el NAS)
- ¿Quieres **tocar el timeline o los overlays a mano** (o el paquete portable)? → **4**, sobre el material de la 2 o la 3
- ¿Ya tienes **tu grabación hablada** y quieres el doblaje al idioma del canal, frase por frase? → **5** ([[video-traduccion]]); no lo trates como recreación: aquí **no se imita a nadie** y no se remonta el video

## Dónde montar el video (VPS o PC)

El **montaje** (el paso de `collage_builder`) puede correr en **dos sitios con la misma receta y el mismo
resultado** — es una elección de entorno, no una vía nueva:

- **VPS (`vps-projects`)** — el camino original: lee el NAS por **CIFS** y es **lento** (~0,12 MB/s por los
  ~243 ms de latencia Tailscale; del orden de **18 min** por corrida).
- **PC (`PumaDeskAsus`)** — lee el NAS en segundos (**~20× más rápido**, verificado 2026-11-19, SSIM 0.987
  entre ambas). **Usarlo cuando el cuello de botella del CIFS del VPS domine el tiempo** (muchos clips o
  material pesado). Requisitos, montador adaptado y trampas en **[[montaje-video-en-pc]]**.

Las demás etapas (transcripción, captions con Remotion, FilmCraft) no cambian con esto.

## Piezas compartidas (no reinventarlas)

- **El montaje:** `ttchop-server/scripts/collage_builder.py` — recibe una **receta** (`ffmpegRecipe`) con los clips y sus recortes. Para armarla desde un plan de duraciones: `scripts/creators/build_recipe_from_plan.py`. **Dónde correrlo:** en el **VPS** (por CIFS, lento) o en la **PC** (~20× más rápido) — ver [[montaje-video-en-pc]].
- **Subtítulos/overlays:** la composición Remotion **`caption-overlay`** en `ttchop-post_templates` (prop-driven: captions, tag, flecha, disclaimer, endCard). Detalle en [[recrear-video-creadores-edits]] §7.
- **Portada/thumbnail:** el estándar fijo (posición, tipografía, tamaño, mecanismo y **fondo con el producto visible**) vive en [[estandar-thumbnail-video]]; se implementa con el prop `endCard` de `caption-overlay` (`frames: 1`, el último frame) y se exporta el PNG final como `cover.png`.
- **La voz:** **PumaVoice01** (`ve7BOdejheJbgrBriBx4`) con el helper ya versionado `ttchop-server/scripts/creators/tts/tts_lines.mjs`; se ajusta el ritmo con `atempo` + pausas ([[recrear-video-creadores-edits]] §4).
- **Para variar un video ya entregado:** el **manifiesto** de su carpeta en el NAS (`<caso>_MANIFEST.md`) tiene el mapeo plano→clip, la voz, los captions y los comandos ([[recrear-video-creadores-edits]] §8).

## Clips generados con IA (opcional, para planos sin producto)

Existe una vía de **generación con IA** (kie.ai) ya integrada en `ttchop-server`, útil para los planos
**sin producto ni manos** (agua, espuma, vapor, texturas, ambientes). Dos reglas fijas: el clip debe
**coincidir con el encuadre del shot** (se logra dando el **fotograma de la referencia como primer cuadro**)
y la persona debe ir **siempre con ropa**. Detalle, precios y trampas en el skill `ttchop-content-ops`
(`references/ai-video-generation-kie.md`) y en la bitácora del 2026-11-05.

**Flujo verificado de punta a punta (caso 13, `13_NachoShampoo01`):** los planos de persona se generan
**primero como imagen** (`google/nano-banana-edit`, cada una recreando **fielmente** el fotograma de su
propio plano — ver los pitfalls del runbook) → Arturo las aprueba → **solo entonces** se animan
(`wan/2-6-flash-image-to-video`, 720p o 1080p, 5 s, usando la imagen aprobada como primer cuadro) → montaje
normal. Documentado paso a paso en [[recrear-video-creadores-edits]] → «Caso verificado —
13_NachoShampoo01».

## Animación programada con libro pop-up (flujo manual adicional)

Para un comercial ilustrado, en lugar de montar clips: **[[ttchop-popup-book-commercial]]** documenta el caso Enchenal `14_shaverAfter`, con Lemo-Opuscar / Paper Pop-up Book, Three.js + Canvas2D, poses aprobadas, voz japonesa, storyboard, cámara y entrega reproducible. Es un flujo manual adicional, **fuera de EffectCraft/FilmCraft y no integrado al Producer**; no cambia las herramientas ni el camino por defecto descritos arriba. El runbook identifica el MP4 final `enchenal_book_camera_v3_fixed.mp4` y su paquete fuente en el NAS.

## Collage editorial VOX (flujo manual adicional)

**[[ttchop-vox-collage-commercial]]** documenta la otra recreación de `14_shaverAfter`: ocho escenas sobre negro, HyperFrames/GSAP y el kit Vox Collage, narración Announcer JP e integración de imágenes distintas aprobadas. No usa el libro ni EffectCraft y no está conectado al Producer. Su entrega final es `vox_shaver_full_announcer_images_v2.mp4`; el runbook identifica fuentes, NAS, coste de la generación única y reconstrucción offline. No intercambiar su voz completa de 47.4 s con el Book recortado de 34.5 s.

## Neon Tubes con WebGL (flujo manual adicional)

**[[ttchop-neon-tubes-webgl]]** documenta cómo pasar de una prueba de Lemo-Opuscar a una pieza narrativa completa: letreros que reaccionan a la voz, render reanudable, Saori JP a 1.25× y subtítulos sincronizados añadidos sin volver a renderizar WebGL ni recodificar el audio. Es un flujo distinto de Book y VOX; no está integrado al Producer.

## Pasos de apoyo (se usan dentro de las vías)

- **Voz / traducción de un video ya hecho** (ES→JA, alinear inicio/fin): [[traduccion-video-pumasvoice-sincronizada]]
- **Música** (canto con ElevenLabs Music): [[ttchop-music-generation]]
- **Carruseles** (imágenes, no video): [[ttchop-carousel-creation]]
- **Segmentar** un video del NAS por cortes: [[separar-videos-nas-por-cortes]]

## Reglas que aplican a todas las vías

- **Idioma de salida predeterminado de cualquier video: japonés.** Usa otro solo si Arturo lo pide
  explícitamente. No infieras el idioma final del idioma de la referencia, del audio de las
  grabaciones ni de la región del producto/cuenta. En la vía de recreación, transcribe en el idioma
  original y redacta/adapta la salida en japonés; el detalle está en
  [[recrear-video-creadores-edits]] §3a. En la UI/Producer, selecciona y envía `language=ja` para
  los videos pedidos por Arturo, sin confundirlo con el default automático que el código pueda
  aplicar a trabajos del pipeline.
- **Decide el agente, no se pregunta (regla de Arturo, 2026-11-27).** Al hacer un video, ttchop_robot elige
  **por su cuenta** guion, voz, velocidad, overlays, hook y título, con su mejor recomendación, y los aplica
  **sin abrir el wizard de preguntas**. El wizard (`clarify`) se usa **solo si Arturo lo pide** («hazme las
  preguntas en wizard»). Su frase: «todas las respuestas son las que tú me recomiendes, a menos que te pida
  preguntas por wizard» y «por lo menos haciendo videos que sea así». Tampoco hay que volver a preguntar lo ya
  recomendado en el video anterior: se repite la recomendación (p. ej. voz Charon a 1.25×) salvo que él diga otra cosa.
- **Regla de publicación:** ttchop_robot nunca publica videos ni carruseles en TikTok; Arturo siempre realiza la publicación manualmente. La aprobación de un video/carrusel o una autorización excepcional no delega esa acción. El agente termina al crear, verificar y entregar los archivos (NAS/chat) y, cuando corresponda, el título. El estado es «entregado»/«guardado»; solo se registra «publicado» si Arturo confirma que él mismo lo publicó. La publicación de HTML/GIFs de revisión en FTPS sí puede ejecutarse cuando se solicita y es distinta de TikTok.
- **Sin precio, sin % inventado** y sin afirmaciones que la ficha del producto no respalde (los claims del habla del creador no están verificados).
- **Verificar en vivo** lo entregado (`ffprobe`/`volumedetect`/decode + hoja de contacto + el último frame) y reportar lo que falte.
- Los cambios de código en repos van **committeados y pusheados** (regla TTC-41) y verificados por cuenta propia.

## Videos sin referencia (solo grabación propia)

Arturo (2026-12-22): los videos que se arman **solo con grabaciones propias** se llaman **«sin referencia»**. La única referencia es la grabación; no hay video de creador ni desmenuzado. Procedimiento completo: skill `ttchop-content-ops` → `references/video-sin-referencia.md`. Los videos IA no se varían (ver `[2026-12-21] regla`).
