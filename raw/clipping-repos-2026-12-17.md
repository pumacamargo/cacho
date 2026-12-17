---
title: Herramientas de clipping — reporte crudo del agente research (2026-12-17)
created: 2026-12-17
updated: 2026-12-17
type: raw
tags: [proyecto, negocio, cli]
status: active
confidence: high
related: [clipping-herramientas, proyecto-clipping]
---

> Reporte crudo del agente **research** (perfil Hermes), pedido por Arturo el 2026-12-17. El resumen curado y
> **verificado** está en [[clipping-herramientas]]; aquí queda el texto completo con sus fuentes.
> Verificación del padre: los 5 repos clave se releyeron contra la API de GitHub (coinciden con el reporte) y
> los README de `autoclip` y `openshorts` contra el archivo crudo del repo; el `LICENSE` de `supoclip` se leyó
> del repo (ver el matiz en [[clipping-herramientas]]).

# Reporte: herramientas de código abierto para clipping de video (estilo ClipsAI)

Preparado por el agente `research` (Hermes) para Arturo · host `vps-tools`
Fecha del levantamiento: 2026-12-17 · Todos los números de GitHub fueron leídos de la API en vivo (`api.github.com`), no de blogs.

---

## 0. Veredicto en una línea

**ClipsAI está abandonado (última actividad enero 2024) y no es una buena base.**
Para el caso (video largo ya transcrito → clips 9:16 con subtítulos, material en inglés y posiblemente japonés, sin GPU en este host)
las mejores opciones son **zhouxiaoka/autoclip** (la más completa y acepta un SRT ya hecho), **mutonby/openshorts**
(la mejor probada por la comunidad, pero pide ~8 GB de RAM para Docker) y **modelscope/FunClip** (la más madura y estable; no hace el reencuadre 9:16 por sí sola).

---

## 1. Ranking por utilidad real para ESTE caso (no por estrellas)

Criterios aplicados: ¿detecta momentos sola? ¿hace 9:16 con encuadre al sujeto? ¿subtítulos? ¿sirve sin GPU? ¿exige API de pago? ¿licencia usable para clipping pagado? ¿inglés/japonés? ¿madurez?

1. **zhouxiaoka/autoclip — MEJOR GLOBAL.** Detecta momentos con LLM, reencuadre 9:16 con seguimiento de hablante, subtítulos, cubiertas y títulos; acepta **tu SRT ya hecho** o transcribe local (Whisper/SenseVoice/FunASR); 20 idiomas de UI (incl. japonés); CLI + MCP + app de escritorio + Docker; funciona con API propia **o 100 % offline con Ollama**. MIT. `24435★ · push 2026-12-17 · release v1.7.8`.
2. **mutonby/openshorts — MÁS RECOMENDADA (con salvedad de RAM).** Pipeline completo y **muy probado por la comunidad** (varios posts del autor con comentarios reales en r/selfhosted, r/automation, r/webdev). Face tracking con MediaPipe+YOLOv8, layouts de 1 y 2 hablantes, subtítulos, MCP + API + n8n. Corre en **CPU** (5–8 min por cada 8 min de video; ~50 s en GPU). **Pide Docker 8 GB+ de RAM** → no cabe cómodo en `vps-tools` (3.8 GB); hay que correrlo en la PC. MIT.
3. **modelscope/FunClip — RESPALDO MADURO.** De Alibaba/FunASR, la más antigua y estable de la lista (desde 2023, aún activa). ASR propio multilingüe (SenseVoice cubre japonés), clustering por hablante, clipping asistido por LLM (Qwen/GPT). Interfaz Gradio + CLI. MIT. **Pero no reencuadra a 9:16 por sí sola**: recorta y quema subtítulos y el vertical lo harías con ffmpeg aparte. `6711★ · release v2.2.1`.
4. **haziqahmedqasmi/PeakCut — PROMETEDORA (inglés).** App local con dashboard, pipeline con LLM, seguimiento de hablante, subtítulos, y hasta publicación a TikTok/YouTube/Instagram. Instalación trivial (`pip install` + `python -m studio.server`), CPU, MIT. **ASR solo inglés y árabe** (sin japonés) y descarga un modelo de ~480 MB. `2351★ · push 2026-12-17`.
5. **iamajmeena/neonclipping — PROMETEDORA.** "Audio-first": bajísima latencia (85 min → ~97 s), **52 idiomas de subtítulos** (japonés incluido), 11 layouts de gaming, ranking por señales de audio + LLM local (Ollama). Windows/Mac/Linux. AGPL-3.0. **Muy nuevo** (creado 2026-11-19, ya con 90 issues abiertos) → úsalo con cautela. `3668★ · release v1.1.0`.
6. **SamurAIGPT / Anil-matcha · AI-Youtube-Shorts-Generator — ÚTIL COMO LIBRERÍA.** Script Python: LLM (OpenAI/Gemini) elige highlights + Whisper + crop con OpenCV. Fácil de embeber en un pipeline propio (`generate_shorts(...)`, salida JSON). MIT. **Ojo**: su modo por defecto llama a la API de pago **MuAPI** (el repo ahora vende mucho ese servicio); el modo local igual manda el *transcript* al LLM de OpenAI/Gemini. `6821★ · push 2026-12-11`. (El repo vive en dos rutas idénticas: `SamurAIGPT/…` y `Anil-matcha/…`.)
7. **ColinGPT9/clips-studio (Clips Kitty) — BUENA PARA GAMING/WINDOWS.** App de escritorio (Microsoft Store) + Docker; Gemma local o key propia; 9:16 con hablante centrado, subtítulos; ~11 ¢ por video de 2 h usando cloud barato. Apache-2.0. `888★ · push 2026-12-17`.
8. **NaufalRizqullah/opensource-clipping — DECENTE.** Face tracking (MediaPipe), subtítulos karaoke, diarización Pyannote, B-roll/watermark, subida opcional a YouTube/Facebook. MIT, pero requiere key de Gemini/NIM y varios pasos. `653★`.
9. **louisedesadeleer/clipify — LIGERA (skill de Claude Code).** Sin OpenCV, sin APIs de nube: Whisper + ffmpeg; 9:16 con "pan" al hablante o pantalla dividida; subtítulos estilo Opus. MIT, muy liviana. `729★`. Buena si ya trabajas dentro de Claude Code.
10. **osbytes/reelsaw — PROMETEDORA (nueva).** Docker, Postgres, MCP, ranking de momentos por rúbrica + comparación head-to-head, face tracking. AGPL-3.0. Del autor que respondió en el issue de ClipsAI. **Muy nueva** (`35★ · creada 2026-10-15`). `https://github.com/osbytes/reelsaw`

Mención aparte: **WyattBlue/auto-editor** (`6483★`, dominio público) es una herramienta excelente y madura, pero **no elige momentos ni reencuadra**: solo corta silencio/movimiento y exporta a Premiere/Resolve/etc. Sirve como complemento (limpiar tomas), no como clipper.

---

## 2. Recomendaciones concretas para probar (2–3)

**A) zhouxiaoka/autoclip — probar primero.**
Por qué esta y no otra: es la única que **parte de un SRT ya existente** (tu material ya está transcrito → te ahorra re-transcribir y el costo/tiempo del ASR), hace reencuadre 9:16 con seguimiento del hablante, quema subtítulos, es multilingüe (japonés), y corre con tu propia key **o totalmente offline con Ollama**. Encaja con tu forma de trabajar: tiene **CLI y servidor MCP** (hay incluso un skill de Hermes/Claude Code), así que se puede orquestar desde tus agentes. Licencia MIT (usable para el clipping pagado). Contra: mantenedor único (respuestas lentas) y muchas de sus estrellas podrían ser recientes/hype (no pude verificar el crecimiento orgánico).

**B) mutonby/openshorts — el más probado.**
Por qué esta y no las demás: es la que tiene **evidencia pública de uso real** (varios hilos del autor con comentarios de usuarios en Reddit; un usuario reporta ~1 mes de uso en una máquina de bajos recursos). Reencuadre con **MediaPipe+YOLOv8**, maneja 2 hablantes (los apila y pone subtítulos en la junta), MCP + API + webhook de finalización (encaja en n8n/cron). Licencia MIT. Contra importante: **documenta Docker con 8 GB+ de RAM** — en `vps-tools` (3.8 GB, swap ya presionado) no correría bien; **hay que instalarlo en la PC con GPU**, no en este VPS.

**C) modelscope/FunClip — el respaldo estable (y el más seguro a futuro).**
Por qué esta y no ClipsAI: FunClip **sí está mantenido** (release v2.2.1, push 2026-12-14) y trae ASR industrial multilingüe (SenseVoice → incluye japonés) y clustering por hablante, que ClipsAI nunca terminó de resolver. Útil si tu flujo es "transcribo → elijo por hablante/frase → corto". Contra: **no reencuadra a 9:16** (eso lo resuelves con ffmpeg o con otro de esta lista) y su peso está en el ecosistema chino (aunque hay ASR en inglés y multi).

> Sugerencia de ruta corta para el primer video (Tastebuds, 16 min, inglés, ya con `.srt`):
> **autoclip** para elegir momentos + 9:16 + subtítulos → publicar. Si quieres verificar la calidad del reencuadre antes de comprometerte, **PeakCut** (inglés, instalación de 1 comando) es el "hola mundo" más rápido. Deja **openshorts** para cuando lo corras en la PC con recursos.

---

## 3. Descartes, con el motivo

- **ClipsAI/clipsai (el punto de partida) — ABANDONADO.** Última actividad **2024-01-17** (~2 años). Su propio issue #17 ("Is this project abandoned?", abierto en 2026) lo confirma: los usuarios reportan que **las dependencias ancladas no instalan en Python actual** (p. ej. falla en 3.14 por `Pillow<10.3` vía `facenet-pytorch`). Además **no es una app, es una librería**: tú escribes el código; el reencuadre **necesita un token de HuggingFace** por la diarización con Pyannote. `864★ · MIT · sin releases`. → No es base viable; sirve solo como referencia de ideas.
- **FujiwaraChoki/supoclip — LICENCIA INCOMPATIBLE (riesgo).** Es el clipper "self-hosted" más pulido y popular después de los de arriba (`4563★`, Docker, API/MCP, iOS). **Pero** su licencia es la *SupoClip Noncommercial Source License 1.1*, no un open source estándar: permite self-host no comercial y a **creadores individuales** (incluso monetizando sus propios canales y campañas de clipping), pero **empresas, agencias, trabajo para clientes o uso en equipo requieren permiso escrito**. Como Arturo *dirige empresas*, entra en zona gris → descartar (o pedir permiso) salvo uso estrictamente personal.
- **kurbaitaev/ghost-editor — no corre en este host.** `1423★ · MIT`, pero **solo Mac con Apple Silicon**, requiere **Claude Code de pago** + key de Gemini, y está probado **solo en inglés y ruso**. Windows "no probado desde v0.3.0", Linux/Intel "untested". → Descartado.
- **harry0703/MoneyPrinterTurbo — fuera de alcance.** `149581★ · MIT`, el repo más popular de la lista, pero **genera video desde un tema/texto** (faceless con TTS), no recorta un video existente. No es un clipper.
- **RayVentura/ShortGPT — fuera de alcance y semiparado.** `8273★ · MIT`, framework para automatizar canales de Shorts/TikTok (TTS, faceless); última actividad **2025-02-10**. No detecta momentos en un video dado.
- **xixihhhh/clipforge (y su hermano hotclip) — otro propósito.** `clipforge` (1706★) **genera** videos de producto desde una foto; `hotclip` (586★) sí es un clipper local chino. Ambos AGPL-3.0. No son la mejor primera opción para material en inglés.
- **Avalancha de repos promocionados por IA / SEO (descartados por falta de sustancia).** En la búsqueda de GitHub aparecieron **>120 repos** con descripciones casi idénticas ("Open-source alternative to Opus Clip… Next.js SaaS…") y **0–20 estrellas** (`ai-clipping-generator`, `ClipForge-AI`, `reelweave`, `viral-clip-maker`, etc.). Son clones plantilla, sin tracción ni mantenimiento → ignorar.

---

## 4. Tabla de datos verificados (API de GitHub, 2026-12-17)

| Repo | ★ | Licencia | Último push | Creado | Issues abiertos | Último release |
|---|---:|---|---|---|---:|---|
| ClipsAI/clipsai | 864 | MIT | **2024-01-17** | 2023-12-16 | 18 | — (ninguno) |
| zhouxiaoka/autoclip | 24435 | MIT | 2026-12-17 | 2025-07-08 | 37 | v1.7.8 (2026-12-17) |
| mutonby/openshorts | 10649 | MIT | 2026-12-17 | 2025-12-19 | 45 | — (ninguno) |
| Anil-matcha / SamurAIGPT · AI-Youtube-Shorts-Generator | 6821 | MIT | 2026-12-11 | 2024-06-28 | 36 | — (ninguno) |
| modelscope/FunClip | 6711 | MIT | 2026-12-14 | 2023-05-17 | 24 | v2.2.1 (2026-09-01) |
| WyattBlue/auto-editor | 6483 | Unlicense | 2026-12-17 | 2020-04-30 | 0 | 31.12.0 (2026-12-07) |
| FujiwaraChoki/supoclip | 4563 | Noncommercial (propia) | 2026-12-17 | 2025-07-28 | 174 | — |
| iamajmeena/neonclipping | 3668 | AGPL-3.0 | 2026-12-06 | 2026-11-19 | 90 | v1.1.0 (2026-11-21) |
| haziqahmedqasmi/PeakCut | 2351 | MIT | 2026-12-17 | 2026-11-14 | 36 | — (ninguno) |
| kurbaitaev/ghost-editor | 1423 | MIT | 2026-12-17 | 2026-09-24 | 8 | — |
| ColinGPT9/clips-studio | 888 | Apache-2.0 | 2026-12-17 | 2026-06-11 | 48 | — |
| louisedesadeleer/clipify | 729 | MIT | 2026-12-04 | 2026-05-05 | 2 | — |
| NaufalRizqullah/opensource-clipping | 653 | MIT | 2026-12-16 | 2026-04-04 | 1 | — |
| artbyjazi/autoclip | 677 | MIT | 2026-08-01 | 2026-07-31 | 16 | — |
| xixihhhh/hotclip | 586 | AGPL-3.0 | 2026-12-07 | 2026-07-04 | 10 | — |
| openclaw-easy/ViralMint | 236 | AGPL-3.0 | 2026-12-15 | 2026-05-07 | 7 | v1.4.0 (2026-11-15) |
| osbytes/reelsaw | 35 | AGPL-3.0 | 2026-12-17 | 2026-10-15 | 0 | — |
| RayVentura/ShortGPT | 8273 | MIT | 2025-02-10 | 2023-06-27 | 86 | — |
| harry0703/MoneyPrinterTurbo | 149581 | MIT | 2026-12-17 | 2024-03-11 | 106 | — |
| m-bain/whisperX (utilidad base, no clipper) | 26908 | BSD-2 | 2026-11-21 | 2022-12-09 | 243 | — |

**Advertencia sobre las estrellas:** los números de arriba son reales de la API, pero **no pude verificar que sean orgánicos**. Varios repos (autoclip, openshorts, neonclipping, PeakCut) tienen miles de estrellas a las pocas semanas/meses de haberse creado; eso es compatible con *hype* real, pero también con inflado artificial. Por eso el ranking de la sección 1 se ordenó por **capacidad y ajuste al caso**, no por estrellas. El único con evidencia comunitaria pública revisada (Reddit) es **openshorts**.

---

## 5. Notas de compatibilidad con el caso concreto

- **Material ya transcrito:** solo **zhouxiaoka/autoclip** documenta explícitamente "usa un archivo SRT o transcribe el audio". Los demás re-transcriben (aunque varios aceptan `--language en`). Como el `.srt` ya existe, autoclip es el que más te ahorra.
- **Inglés + japonés:** Whisper/faster-whisper (que usan la mayoría) es multilingüe. **PeakCut es la excepción: solo inglés y árabe** (no japonés). **FunClip** cubre japonés vía SenseVoice; **autoclip** ofrece SenseVoice/FunASR; **neonclipping** ofrece 52 idiomas de subtítulos.
- **Sin GPU / poca RAM:** el ASR pesado ya lo hiciste en la PC. El corte y el reencuadre son ffmpeg + detección de rostro (MediaPipe/YOLO, ligeros de CPU). Lo que **no** cabe en `vps-tools` (3.8 GB) son los stacks Docker que piden **8 GB+** (openshorts, reelsaw) → córrelos en la PC.
- **API de pago:** openshorts/PeakCut/autoclip/nativo exigen *alguna* key de LLM para elegir momentos, pero **todas admiten Ollama/LM Studio local** (coste $0), y algunas funcionan con un modelo local pequeño. El que más empuja su API de pago por defecto es **AI-Youtube-Shorts-Generator (MuAPI)**.
- **Licencias:** MIT/Apache/Unlicense = libre para uso comercial (autoclip, openshorts, FunClip, PeakCut, AI-Youtube-Shorts-Generator, clips-studio). **AGPL-3.0** (neonclipping, reelsaw, hotclip, ViralMint) = puedes usarlo y modificarlo, pero si ofreces una versión modificada *como servicio a terceros* debes publicar tus cambios. **SupoClip = no comercial** (riesgo para uso de empresa/cliente).

---

## 6. Fuentes

Actividad y popularidad (leídas de la API de GitHub el 2026-12-17):
- `https://api.github.com/repos/ClipsAI/clipsai`
- `https://api.github.com/repos/zhouxiaoka/autoclip` · `…/autoclip/releases/latest`
- `https://api.github.com/repos/mutonby/openshorts`
- `https://api.github.com/repos/Anil-matcha/AI-Youtube-Shorts-Generator` (= `SamurAIGPT/AI-Youtube-Shorts-Generator`)
- `https://api.github.com/repos/modelscope/FunClip` · `…/FunClip/releases/latest`
- `https://api.github.com/repos/WyattBlue/auto-editor` · `…/auto-editor/releases/latest`
- `https://api.github.com/repos/FujiwaraChoki/supoclip`
- `https://api.github.com/repos/iamajmeena/neonclipping` · `…/neonclipping/releases/latest`
- `https://api.github.com/repos/haziqahmedqasmi/PeakCut`
- `https://api.github.com/repos/kurbaitaev/ghost-editor`
- `https://api.github.com/repos/ColinGPT9/clips-studio`
- `https://api.github.com/repos/louisedesadeleer/clipify`
- `https://api.github.com/repos/NaufalRizqullah/opensource-clipping`
- `https://api.github.com/repos/artbyjazi/autoclip`
- `https://api.github.com/repos/xixihhhh/hotclip` · `…/xixihhhh/clipforge`
- `https://api.github.com/repos/openclaw-easy/ViralMint` · `…/viralMint/releases/latest`
- `https://api.github.com/repos/osbytes/reelsaw`
- `https://api.github.com/repos/RayVentura/ShortGPT`
- `https://api.github.com/repos/harry0703/MoneyPrinterTurbo`
- `https://api.github.com/repos/m-bain/whisperX`

Documentación / funcionalidad (README crudos del repo, leídos 2026-12-17):
- `https://raw.githubusercontent.com/ClipsAI/clipsai/HEAD/README.md`
- `https://raw.githubusercontent.com/zhouxiaoka/autoclip/HEAD/README.md`
- `https://raw.githubusercontent.com/mutonby/openshorts/HEAD/README.md`
- `https://raw.githubusercontent.com/Anil-matcha/AI-Youtube-Shorts-Generator/HEAD/README.md`
- `https://raw.githubusercontent.com/modelscope/FunClip/HEAD/README.md`
- `https://raw.githubusercontent.com/WyattBlue/auto-editor/HEAD/README.md`
- `https://raw.githubusercontent.com/FujiwaraChoki/supoclip/HEAD/README.md`
- `https://raw.githubusercontent.com/haziqahmedqasmi/PeakCut/HEAD/README.md`
- `https://raw.githubusercontent.com/iamajmeena/neonclipping/HEAD/README.md`
- `https://raw.githubusercontent.com/kurbaitaev/ghost-editor/HEAD/README.md`
- `https://raw.githubusercontent.com/artbyjazi/autoclip/HEAD/README.md`
- `https://raw.githubusercontent.com/louisedesadeleer/clipify/HEAD/README.md`
- `https://raw.githubusercontent.com/osbytes/reelsaw/HEAD/README.md`

Evidencia de abandono de ClipsAI:
- Issue #17 "Is this project abandoned?" → `https://github.com/ClipsAI/clipsai/issues/17`

Comparativas de terceros (contexto, no usadas como fuente de números):
- `https://scrutator.ai/opus-clip-alternatives/` (tabla de clippers open source y estado de ClipsAI: "not updated since January 2024")
- `https://varg.ai/how-to/best-open-source-opusclip-alternatives` (eligió OpenShorts como "pick")
- `https://quickreel.io/blog/best-clip-tools-for-clips-com-users` (señala FunClip como sucesor activo de ClipsAI)

Tracción / experiencia de usuario (Reddit):
- `https://www.reddit.com/r/selfhosted/comments/1w3vn9v/` (autor de OpenShorts; comentarios de usuarios)
- `https://www.reddit.com/r/automation/comments/1vgmm3r/` · `https://www.reddit.com/r/vibecoding/comments/1vg5gzo/` (OpenShorts + MCP)

---

## 7. Qué NO hice (para que quede claro)

- No instalé paquetes pesados, no cloné modelos ni descargué pesos/datasets. Todo el análisis salió de leer el repo, su documentación y la API de GitHub (con un par de lecturas crudas de README vía `raw.githubusercontent.com`).
- **No se instaló nada en `vps-tools`.** Solo se crearon archivos temporales de trabajo en `~/.hermes/profiles/research/cache/scratch/` (lista de repos, JSON de la API y READMEs crudos). Este reporte está en `/root/research-clipping-repos.md`.
- No escribí en el wiki (`/root/cacho`) ni en repos de Arturo.
- Los datos de estrellas/fechas son los que devolvió la API; **no verifiqué que el crecimiento de estrellas sea orgánico** (no tuve acceso a la historia de estrellas). Queda marcado.
