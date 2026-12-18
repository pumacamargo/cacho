---
title: Campaña de clipping 02 — Beast Games 3 · Episode 3 (MrBeast) · Vyro
created: 2026-12-18
updated: 2026-12-18
type: runbook
tags: [proyecto, negocio, runbook, monetizacion]
status: active
confidence: high
related: [proyecto-clipping, clipping-campana-01-tastebuds, video-vertical-zonas-seguras]
---

# Campaña 02 — Beast Games 3 · Episode 3 (MrBeast) · Vyro

Reglas de la campaña de clipping **02** de [[proyecto-clipping]] (cliente Aato, carpeta
`\\Polaris\Projects\Clipping\Aato\02\`). Registradas el 2026-12-18 desde el brief de Vyro, pegado por Arturo.
**Texto completo del brief**: `Clipping\Aato\02\REGLAS-campana-02.md` (NAS, SHA-256 `8c7ba33e…`).

- **Estado al registrarla: LIVE** — «Open now. Submit posts and start earning.» (La campaña 01 ya había cerrado,
  así que comprobar esto antes de producir dejó de ser opcional.)
- **Material fuente**: Frame.io — `Episode 3.mov` → https://f.io/QbEfsmJj
- **Ciclo**: lanzan **una campaña nueva por episodio, cada semana** → conviene revisar Vyro seguido.

## Lo que pide (resumen operativo)

- **Hashtag obligatorio: `#beastgames3`** + **divulgación FTC: `#mrbeastpartner`**.
  - TikTok: hashtag **o** `#AD` en el video (con eso, hasta 3x views; watermark en https://app.vyro.com/watermark).
  - YouTube e Instagram: hashtag **o** etiqueta de paid partnership.
- **Pago: $0.75 CPM por vista** · mínimo **5,000 views por post** · tope **$1,000 por post** · reparto equitativo
  si el total supera el presupuesto. Las views cuentan **desde que se envía el post en Vyro**, aunque la revisión
  tarde días.
- **Collab NO permitido** y **prohibido etiquetar cuentas que no estén en el brief** (a diferencia de la 01, aquí
  no hay ninguna cuenta obligatoria).
- **Story NO permitido** (solo posts normales). **Likes y comentarios activados.**
- **Nada negativo** ni ediciones que tergiversen Beast Games, MrBeast o quien aparezca; **nada de farming ni
  brainrot**; sin logos/hashtags/marcas de agua ajenas; **no boostear** (un clip como anuncio se rechaza).
- **Largo mínimo: 10 s** (aplica a Reels, no a feed).
- **Formatos**: TikTok videos · YouTube Shorts · Instagram **Reels y feed** (carruseles e imágenes también).
- **Sin bots, sin robar, sin repostear**; el mismo post no se sube dos veces en la misma cuenta.
- Content Policy: https://www.vyro.com/content-requirements

## Diferencias con la campaña 01 (no confundirlas)

| | Campaña 01 (Tastebuds) | Campaña 02 (Beast Games 3) |
|---|---|---|
| Pago | hasta $1,000 por post | **$0.75 CPM por vista** (tope $1,000) |
| Hashtag obligatorio | — | **`#beastgames3`** |
| Cuentas a etiquetar | `@tastebuds` obligatorio | **ninguna** (prohibido etiquetar fuera del brief) |
| Collab | permitido con colaboradores del post | **no permitido** |
| Largo mínimo | — | **10 s** |
| Instagram | solo Reels | Reels **y feed** |
| Material | `OV MASTER_YT Kitchens3.0.mp4` | **`Episode 3.mov`** |

## Estado del trabajo

- **2026-12-18**: carpeta `02\` creada en el NAS (`input\`, `clips\`) y reglas registradas (NAS + esta página).
- **Material EN EL NAS**: `Clipping\Aato\02\input\Episode 3.mp4` — **proxy 1080p** (1 601 224 159 bytes,
  1920×1080, 52:40) y `Episode 3_540p.mp4` (el proxy 540p, archivado: **no sirve** para cortar vertical, el zoom
  se come la nitidez). Transcripción en `Episode 3.srt` / `.txt` (1 159 cues).
  ⚠️ **El master es cinemascope dentro de un contenedor 16:9**: 1920×1080 con **130 px de banda negra arriba y
  129 abajo** → contenido real **1920×821**. Todo recorte vertical se hace después de quitar las bandas; si no,
  el clip sale con franjas (ver skill `clipping-autoclip`).
- **Clip 02 hecho y registrado**: `clips\clip02_a_he-forgot-the-button.mp4` (v7, 19.13 s, 1080×1920) — cold open
  de 2.4 s con MrBeast preguntando *«did you not hit the button?»*, el resto del shot sobre WALI y el concursante
  de Francia, hook *BEAST GAMES / HE FORGOT / THE BUTTON*, **`#AD` quemado** (hasta 3x views en TikTok según el
  brief) y subtítulos en la banda media. En `clips\` quedan también la cover, el `post.txt` con el copy y
  `clip02_a_montaje.py` (el script del montaje), más las versiones descartadas archivadas con su motivo.
  - **En ttchop3**: publicación `rDjiKce5tVE6XJW7E3rN` en el canal `Aato Clips` (módulos 2, 3, 13, 14 y 15;
    media y previsualización subidas a Storage).
  - ⚠️ **El clip montado desde este material trae un track de timecode (`tmcd`) que YouTube rechaza**
    («unable to preview video»). Se entrega **sin** ese track: al exportar, `-write_tmcd 0` (mapear solo video y audio
    no basta, el contenedor lo reescribe) y `-bsf:v h264_metadata=level=4.1` porque el material deja el nivel en 5.0.
    Comprobación: `ffprobe` debe listar solo video y audio. El clip de la campaña 01 no lo tenía y por eso subió a
    YouTube sin problema. Detalle en el skill `clipping-autoclip`.
- **Clip 03 hecho y registrado**: `clips\clip03_a_million-dollar-prizes.mp4` (**35.5 s**, 1080×1920) — MrBeast
  anunciando los premios (un Lamborghini, **$400,000** y más de un millón en premios) con las reacciones de los
  equipos. **El encuadre lo hizo la herramienta** (AutoClip, layout **`blur`**: el plano completo dentro del marco
  vertical con fondo desenfocado — Arturo no quería los close-ups que daba el modo `auto`), dándole un **master sin
  las bandas cinemascope** y su `.srt` del tramo. Textos nuestros: hook `BEAST GAMES / MILLION DOLLAR / PRIZES`,
  `#AD` quemado y subtítulos en la banda media.
  **En ttchop3**: publicación `UV55abo6InfEzbcb9N8i` — «Beast Games 3 Ep3 — Million dollar prizes».
- Sin publicar: lo publica Arturo. Reglas de publicación de esta campaña: `#beastgames3` obligatorio +
  `#mrbeastpartner`, **no etiquetar ninguna cuenta**, sin collab ni historia, mínimo 10 s (Reels), likes y
  comentarios activados, nada de boostear.
- Cómo se bajó (2026-12-18): el share de Frame.io abre sin cuenta y su menú *Download* ofrece Original y proxies
  MP4 con su tamaño. Se descargó en el VPS y se escribió **directo al NAS por SMB** (~4.5 MB/s: 887 MB en ~3.5
  min); el `rename` del temporal se hizo **desde la PC** porque la lectura del NAS en el VPS es lenta.
  *(Corrección: al principio se creyó que el `scp` VPS→PC fallaba por el tamaño del archivo — el error real era
  que faltaba la llave `-i /root/.ssh/id_ed25519_pumadeskasus` en el comando. Detalle y trampas: skill
  `clipping-autoclip`.)*
- **Clips hechos: 02 y 03** (los dos en `clips\`, registrados en ttchop3 y **sin publicar**). El pipeline quedó
  probado de punta a punta; para el siguiente clip se sigue el runbook `clipping-autoclip`
  (`references/proceso-completo.md`): transcripción sobre el `.srt` → elegir el momento (los candidatos los decide
  Arturo) → master sin bandas → encuadre `blur` de AutoClip → hook/`#AD`/subtítulos con ffmpeg → `clips\` → canal
  `Aato Clips` en ttchop3.
