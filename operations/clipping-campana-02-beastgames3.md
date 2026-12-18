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
- **Falta el material en `input\`.** El share de Frame.io es público (abre sin cuenta) y ofrece:
  **Original 1920×1080 · 3.93 GB** y proxies MP4 H264: **1920×1080 · 1.6 GB**,
  1280×720 · 1.2 GB, 960×540 · 887 MB, 640×360 · 564 MB.
  Para clipear basta el **proxy 1080p (1.6 GB)** — el original es la misma resolución con más peso.
  Se pidió a Arturo subirlo al NAS: bajarlo desde el VPS no es buena idea (8.5 GB libres y la escritura
  VPS→NAS por SMB es lenta).
- Sin clips hechos. El pipeline ya está probado (ver [[clipping-campana-01-tastebuds]] y el skill
  `clipping-autoclip`): transcripción sobre el `.srt` → autoclip en cero-key → hook propio en la zona segura
  ([[video-vertical-zonas-seguras]]) → `clips\` → canal `Aato Clips` en ttchop3.
