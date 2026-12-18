---
title: Campaña de clipping 01 — Tastebuds (MrBeast) · Vyro
created: 2026-12-17
updated: 2026-12-17
type: runbook
tags: [proyecto, negocio, runbook, monetizacion]
status: active
confidence: high
related: [proyecto-clipping, acceso-nas-polaris]
---

# Campaña 01 — Tastebuds (MrBeast) · Vyro

Reglas de la campaña de clipping **01** de [[proyecto-clipping]] (cliente Aato, carpeta
`\\Polaris\Projects\Clipping\Aato\01\`). Registradas el 2026-12-17 desde el brief de la plataforma Vyro,
pegado por Arturo.

- **Texto completo del brief** (dirección creativa incluida, en el idioma original): en el NAS, junto al
  material → `Clipping\Aato\01\REGLAS-campana-01.md`. Aquí queda lo **operativo y verificable**; si el brief
  cambia, se corrige el archivo del NAS y se actualiza esta página.
- **Video a clipear**: *"I Asked MrBeast To Cook In His Kitchen"* (Tastebuds).
- **Material fuente**: Frame.io — `OV MASTER_YT Kitchens3.0.mp4 - Tastebuds 1` → https://f.io/sQ7rwrqG

## Requisitos duros (un post que falle cualquiera de estos se rechaza)

- **Etiquetar `@tastebuds` en cada post**, en la plataforma donde se publique.
- **Prohibido hacer collab con otras cuentas.** (Collab posting queda permitido solo con colaboradores del
  mismo post; la regla del brief es no colaborar con otras cuentas ajenas a la campaña.)
- **No son posts de historia.** Solo cuentan publicaciones normales.
- **Likes y comentarios activados** en la publicación.
- **Prohibido boostear el clip como anuncio pagado** — un clip promocionado se rechaza.
- **Sin logos, hashtags ni marcas de agua ajenas a la campaña** en el video.
- **Divulgación FTC obligatoria**: hashtag/etiqueta de paid partnership en YouTube e Instagram; en TikTok
  hashtag o `#AD` **en el video** (el brief dice que esto además da hasta 3x views y apunta al watermark de
  Vyro: https://app.vyro.com/watermark).
- **Prohibido inflar views con bots** (revisan cada post): ban de la campaña y de Vyro.
- **Nada de engagement farming** ni posts de baja calidad: el contenido tiene que entretener de verdad.

## Formatos aceptados por plataforma

- **TikTok**: videos.
- **YouTube**: Shorts.
- **Instagram**: Reels. **Carruseles y posts de imagen no se aceptan.**

## Reglas de pago

- **Se paga solo por posts aprobados**: el cliente revisa cada post contra los requisitos, a su criterio.
- **Cada post necesita 5,000 views** para ser elegible a pago. **Tope de $1,000 por post.**
- Si se publica el mismo post varias veces **en la misma cuenta**, no se acepta; los posts deben ser propios
  (no se puede repostear el de otro).
- **Cerca del final de la campaña**, si las ganancias de todos los clips superan el presupuesto restante, los
  pagos se reparten por igual entre los clips elegibles — es decir, el payout por post no está garantizado por
  el tope: depende del reparto.
- Todo debe cumplir la Content Policy de Vyro: https://www.vyro.com/content-requirements

## Dirección creativa (resumen del brief)

- Empezar por un momento que de verdad dé risa y dar motivo para quedarse desde el **primer frame**.
- Buscar **opiniones rarísimamente específicas, punchlines inesperados, reacciones** que mejoren el chiste.
- Que se entienda **con el audio apagado**: hook fuerte en pantalla o un zoom bien puesto si hace pegar más el chiste.
- Se permiten **memes, compilados** y el formato **tweet-reply** (hook arriba, clip en medio, respuesta estilo
  tuit abajo, para invitar a comentar).

## Estado

- 2026-12-17: reglas registradas (NAS + esta página) y **material transcrito**: `input\` tiene el video
  (`OV MASTER_YT Kitchens3.0.mp4`, 16:42, inglés) más `OV MASTER_YT Kitchens3.0.txt` (texto, 564 segmentos) y
  `.srt` (con tiempos, para cortar los clips). Transcripción en la PC con GPU (RTX 2060, whisper `small`,
  inglés forzado), 74 s de cómputo; verificada por lectura de vuelta en el NAS.
- 2026-12-17: **clip 01 hecho** con **AutoClip** en la PC (ver [[clipping-herramientas]] y el skill
  `clipping-autoclip`), en modo **cero API key** (el agente elige los cortes leyendo el `.srt`; `llm_calls: 0`).
  Momento elegido: **la opinión de MrBeast sobre la mostaza de miel** (15:21 → 15:41) — «Everyone knows honey
  mustard's the best sauce. If you don't like honey mustard, you're just wrong» + la reacción «that's kind of a
  hot take».
- **Hook: el de AutoClip se descartó y el clip lleva uno propio.** Arturo vio el hook de la herramienta y lo
  rechazó por calidad (con texto largo el estilo *classic* lo despliega en 3 líneas gigantes que tapan media
  pantalla; con texto corto queda una caja muy simple). Se quitó de la herramienta (`"hook": ""` en el plan) y
  se quemó uno propio: **MRBEAST / HONEY MUSTARD / EXPLOSION** (amarillo y blanco, contorno negro), con
  **Pillow + ffmpeg** — no Remotion: el PNG del texto se superpone con `overlay`, la animación es una expresión
  de tiempo en `y` (deslizamiento de 40 px) y un `fade` de salida. Visible **~6.9 s** (antes 3.5 s: Arturo pidió
  más tiempo) y luego el clip queda limpio con sus subtítulos.
  Dos defectos corregidos en el camino: el canvas se calculaba a mano y **cortaba la última línea por abajo**
  («algo está cortando el texto»), y el texto llegaba a los bordes — ahora se recorta al contenido real y queda
  con 94 px de margen a cada lado. Los estilos `editorial`/`street` de AutoClip **no aplican** en esta
  instalación (caen a `classic`).
- Versión final: **20.2 s, 1080×1920**, subtítulos quemados **en la banda media** y hook en la zona segura.
  Artefactos en el NAS, `Clipping\Aato\01\clips\` (verificados con hash):
  `clip01_tiktok_honey-mustard.mp4` (17 709 659 B, SHA-256 `29956b45…`), `…_cover.jpg`, `…_kit.zip` (clip,
  portada, `clip01_post.txt`, el plan, el PNG del hook, los dos scripts y el ASS de subtítulos),
  `clip01_post.txt` (caption sugerido + el checklist de la campaña y de zonas seguras), `clip01_hook.png`,
  `clip01_compose_final.py` y `clip01_subs.ass`.
- **Zonas seguras aplicadas (2026-12-18)**: el hook arranca en **y = 288** (15 % del alto) y los subtítulos van
  en la **banda media** (y 1000–1240). Los subtítulos de AutoClip caían al pie, **fuera** de la banda segura
  (medido: y ≈ 1710–1790, cuando el límite es 1240), así que el clip se renderiza con **`--no-subtitles`** y los
  subtítulos se queman desde el `.srt` con un ASS propio. Regla y fuentes: [[video-vertical-zonas-seguras]].
- Versiones anteriores archivadas, no borradas: con el hook de AutoClip (`…_v1-hook-autoclip.mp4`), con el
  primer hook propio de 3.5 s (`…_v2-hook-3.5s.mp4`) y con el hook a 150 px (`…_v3-hook-150px.mp4`).
- **Todo el proceso corrió sin gastar créditos de IA**: ingest + render + el hook son locales.
- **Sin publicar**: los clips los publica Arturo. Falta decidir con qué cuenta de TikTok se sube.
- **2026-12-18: la campaña CERRÓ para nuevos posts** (Arturo lo vio en Vyro). Consecuencias:
  - El clip 01 (y todo el trabajo hecho para esta campaña) **queda como trabajo terminado y registrado, pero ya
    no es elegible a pago**: la campaña no acepta posts nuevos.
  - **No publicar el metraje fuera de la campaña.** La autorización para usar el material de Tastebuds venía de
    la propia campaña; sin ella no hay derechos sobre el video ajeno → riesgo de reclamo o strike. El clip se
    conserva como material y como demostración del flujo, **no** como pieza publicable.
  - No se borra nada: el registro en ttchop3, los artefactos del NAS y esta página quedan como están.

## Registro en ttchop3

- **Publicación `8H5uDAHZRZgdeq1G2nCt`** — «Tastebuds 01 — Honey mustard hot take», subida el 2026-12-18 al canal
  `Aato Clips`. Se creó con el código de la app (`newPublication` + `moduleAction`) leyendo el repo en
  vps-projects, así que la forma del documento cuadra. Módulos **completos: 2, 3, 13, 14, 15** (media, ficha,
  montaje, post y copy); el resto queda `pending` a propósito porque no aplican a un clip de campaña (no hay
  desmenuzado, grabaciones, guion ni voz propios). Lleva `coverUrl` (póster de 54 KB) y `previewUrl` (clip de
  3 s / 97 KB) para que la tarjeta no salga en blanco ni pesada.
- La media vive en Storage: `…/publications/8H5uDAHZRZgdeq1G2nCt/media/clip01_tiktok_honey-mustard.mp4`
  (17.71 MB), `…/media/poster/poster.jpg` y `…/media/preview/preview.mp4`; las tres URLs responden 206 con su
  `content-type` verificado.
