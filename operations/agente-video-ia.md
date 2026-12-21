---
title: Agente de video con IA — tt3_ai_video (pipeline de 10 gates)
created: 2026-12-21
updated: 2026-12-21
type: runbook
tags: [sistema, hermes, agente, video, ia, animacion, gates]
status: active
confidence: high
related: [hermes-agentes, ai-animation-video-production, video-ia-gates-lecciones, agente-video-tt3]
---

# Agente de video con IA — `tt3_ai_video`

Agente persistente de Hermes (perfil `~/.hermes/profiles/tt3_ai_video/`) cuyo **único trabajo** es
**producir videos generados con IA** por el pipeline de **10 gates de DYYHOANG** — el caso de referencia es
**«La gaviota»**.

## Qué NO es

**No** hace los videos de ttchop3 por las vías normales (recrear creador, video-traducción, producto/pipeline):
eso es del agente [[agente-video-tt3|`tt3_video`]]. Este nace de **generar** con el modelo, no de las vías.

## Su procedimiento

- **Skill `ai-animation-video-production`** — el pipeline completo: los 10 gates en orden, los tres generadores
  de prompts, reglas de style lock, masters/placas/hojas, prompts de animación, montaje, audio y portada; con
  sus `references/` por gate y sus `scripts/` (verificación del payload, generación en kie, separación de audio,
  marca de agua, recorte de prop desde foto). **Se copió al perfil** (el skill vivía solo en el perfil default).
- **`[[video-ia-gates-lecciones]]`** — todo lo aprendido produciendo «La gaviota», con **costos medidos**.
- `[[separacion-audio-clips-ia]]`, `elevenlabs-budgeted-video-dubbing`, `kie-audio-voice` para el audio/música.

## Dónde vive el material

| Qué | Dónde |
| --- | --- |
| El **método** (manual por gate, 10 tutoriales ya transcritos, `Prompt_skills\`) | NAS `P:\AI\video\Learning\DYYHOANG AI\` |
| La **producción de un video** (checklist, historia, shotlist, `ref\`, `render\`, `cta\`, `index.html`) | NAS `P:\Tiktok\hamaca\edits\<NN>_<nombre>\` (p. ej. `52_gaviota`) |
| La guía publicada | `https://lemonsushi.com/uploads/vps2/ai-video-gates/` |

## Las reglas que gobiernan su trabajo

- **No hay Midjourney** → **GPT Image en kie.ai**.
- **El arte del producto se recorta de una foto real; jamás se genera.** Los planos con **manos o el producto en
  la mano los graba Arturo**.
- **El audio se genera CON el clip** (no cuesta extra); la música que trae se **tira** con
  `bytedance/seed-audio-1-5-audio-separation` y se conserva **`sfx`** (ambiente + efectos).
- **Gate 08B: si el render sale *casi* bien, se repara — no se vuelve a tirar.** Y aquí reparar un clip es
  **re-renderizarlo** (~13,6 cr/s), así que **se dice el precio y decide Arturo**.
- **Cotiza antes de lanzar** y reporta los `creditsConsumed` reales. La clave de kie vive en
  **`/root/.config/kie/key`** (no en el entorno: un job en segundo plano no hereda los `export`).
- **Último chequeo de todo montaje: `pix_fmt yuv420p` + `profile`** (las plataformas solo aceptan 4:2:0 y el
  rechazo es silencioso).
- **Congela cada versión en el NAS con SHA-256** (local/FTP/NAS) antes de seguir tocando; los masters no se
  sobrescriben.
- **Japonés por defecto**; el texto se compone a mano (el clip **no lleva letras**). **Nunca publica** en TikTok.
- Los puntos que decide Arturo (duración, actor real o IA, voz, CTA, nombre) **se proponen como decisiones
  numeradas y se espera su respuesta** — no se adelantan.

## Configuración

| Pieza | Valor |
| --- | --- |
| Modelo | `anthropic/claude-haiku-5.5` (`openrouter`) — el de la flota |
| Trabajo | **A demanda** (sin cron) |
| SOUL | `~/.hermes/profiles/tt3_ai_video/SOUL.md` |
| Nacimiento | clonado de `tt3_video`; renombrado de `ai_video` a `tt3_ai_video` (2026-12-21) |

## Trampas heredadas (las caras)

- **Los renders grandes mueren por OOM en vps-tools** (`Killed`, exit 137), incluso en primer plano: se trocean
  o se mueven al **vps-projects** (~7,9 GB) lanzados desacoplados.
- **Una imagen como entrada de ffmpeg es un solo fotograma con PTS 0**: sin `-loop 1`, `overlay enable`, `fade`
  y `xfade` **nunca se activan y no dan error** → la capa sale invisible.
- **`smbclient.mkdir` no crea rutas anidadas**: nivel por nivel, y al copiar filtrar con `os.path.isfile`
  (`__pycache__` corta el bucle con `IsADirectoryError` a media copia).
- **No prometer parecido al del autor**: el corpus trae el método, no los assets — hay que rehacer los propios.
