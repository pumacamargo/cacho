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
- **Material EN EL NAS**: `Clipping\Aato\02\input\Episode 3.mp4` — **887 148 397 bytes**,
  SHA-256 `f98ed7942637592bb38cf6a898713fe9e87a7e9f375d779e4790f5d7ba9b80d2`, **960×540 · h264 + aac ·
  52:40** de duración. Es el **proxy 540p** de Frame.io (el original era 1080p y 3.93 GB; para clipear sobra).
  Verificado por **hash completo leído por la PC** contra la copia de trabajo: idéntico.
- Cómo se bajó (2026-12-18): el share de Frame.io abre sin cuenta y su menú *Download* ofrece Original y proxies
  MP4 con su tamaño. Se descargó en el VPS y se escribió **directo al NAS por SMB** (~4.5 MB/s: 887 MB en ~3.5
  min); el `rename` del temporal se hizo **desde la PC** porque la lectura del NAS en el VPS es lenta.
  *(Corrección: al principio se creyó que el `scp` VPS→PC fallaba por el tamaño del archivo — el error real era
  que faltaba la llave `-i /root/.ssh/id_ed25519_pumadeskasus` en el comando. Detalle y trampas: skill
  `clipping-autoclip`.)*
- Sin clips hechos. El pipeline ya está probado (ver [[clipping-campana-01-tastebuds]]): transcripción sobre el
  `.srt` → autoclip en cero-key → hook propio en la zona segura ([[video-vertical-zonas-seguras]]) → `clips\` →
  canal `Aato Clips` en ttchop3.
