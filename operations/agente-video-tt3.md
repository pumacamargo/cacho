---
title: Agente de video — tt3_video (videos para ttchop3)
created: 2026-12-21
updated: 2026-12-21
type: runbook
tags: [sistema, hermes, agente, video, ttchop]
status: active
confidence: high
related: [hermes-agentes, ttchop-video-paths, recrear-video-creadores-edits, video-traduccion, estandar-thumbnail-video]
---

# Agente de video — `tt3_video`

Agente persistente de Hermes (perfil `~/.hermes/profiles/tt3_video/`) cuyo **único trabajo** es **hacer
los videos para ttchop3**: producirlos por cualquiera de las **vías documentadas**, **verificarlos** y
**registrarlos en la app**.

## Qué cubre

**Todas las vías** de [[ttchop-video-paths]] (el punto de entrada), y elige la que toca según lo que ya
existe:

| Vía | Cuándo |
| --- | --- |
| 1 · Automática (Producer / pipeline + UI) | producción diaria de catálogo, con producto/ficha |
| 2 · Manual con clips y trims de TTChop2 | ya hay clips resueltos y una canción |
| 3 · Recrear el video de un creador | se parte del video de un creador (transcripción → shotlist → grabación → montaje → captions) |
| 3b · Manual sin catálogo | solo hay audio y clips, sin producto en sistema |
| 4 · FilmCraft (PC) | se edita el timeline a mano |
| 5 · Video traducción | su grabación hablada, doblada al japonés línea por línea, **una voz por personaje** |

## Piezas compartidas (no se reinventan)

- **Montaje:** `ttchop-server/scripts/collage_builder.py` + receta `ffmpegRecipe` (en vps-projects por CIFS,
  lento; o en la PC, ~20× más rápido) — [[montaje-video-en-pc]].
- **Captions/overlays/carruseles:** Remotion `caption-overlay` en `ttchop-post_templates`, renderizado por
  `ttchop-post` (`overlay-server` :3001).
- **Voz:** `PumaVoice01` (`ve7BOdejheJbgrBriBx4`) con `ttchop-server/scripts/creators/tts/tts_lines.mjs`.
- **Portada:** [[estandar-thumbnail-video]] vía el prop `endCard`.
- **Clips con IA (sin producto):** kie.ai — imagen primero y aprobada, y solo entonces se anima; persona
  siempre con ropa.
- **Variar un entregado:** el `<caso>_MANIFEST.md` del caso en el NAS.

## Cierre (no opcional)

1. **Verifica en vivo:** `ffprobe` (duración/resolución/audio), `volumedetect`, decode + hoja de contacto y el
   último cuadro.
2. **Limpia la metadata** del máster (`-map_metadata -1`) — TikTok penaliza las señales de IA.
3. **Registra en ttchop3:** la publicación del canal con sus **módulos de video** ([[ttchop3-modulos-video]]).
4. **Documenta** el caso y, cuando amerite, la entrada al final de `/root/cacho/log.md`.

## Configuración

| Pieza | Valor |
| --- | --- |
| Modelo | `anthropic/claude-haiku-5.5` (`openrouter`) — el de la flota |
| Trabajo | **A demanda** (sin cron): reacciona a lo que Arturo le pida |
| SOUL | `~/.hermes/profiles/tt3_video/SOUL.md` |
| Registro en la app | [[ttchop3-modulos-video]], `ttchop-content-ops → references/registro-ttchop3-desmenuzado-video.md` |

## Reglas del canal (heredadas de los runbooks)

- **Japonés por defecto** en cualquier video, salvo que Arturo pida otro idioma.
- **Decide el agente, no se pregunta** (regla de Arturo para videos): elige guion, voz, overlays, hook y
  título y avanza sin wizard; el wizard solo si él lo pide.
- **Nunca publica en TikTok** — publica Arturo. El trabajo termina en «creado, verificado y entregado».
- **Sin precio, sin % inventado**; sin claims que la ficha del producto no respalde.
- **Créditos (kie.ai/ElevenLabs):** no se gastan sin un «sí» explícito.

## Trampas

- `[[recrear-video-creadores-edits]]` pesa **123 KB**: se lee **por tramos** (`offset`), con el índice en
  `recrear-video-creadores-edits.indice.md`.
- El **Producer sigue usando `ttchop-server`/FFmpeg**, no FilmCraft; FilmCraft es un entorno de edición a mano.
- La caja de clips de IA **no** sustituye el encuadre: el clip debe coincidir con el shot (se logra dando el
  fotograma de la referencia como primer cuadro).
