---
title: Herramientas para clipear — comparativa de repos (verificado 2026-12-17)
created: 2026-12-17
updated: 2026-12-17
type: comparison
tags: [proyecto, negocio, cli]
status: active
confidence: high
related: [proyecto-clipping, clipping-campana-01-tastebuds, clipping-repos-2026-12-17]
---

# Herramientas para clipear: qué usar (2026-12-17)

Estudio pedido por Arturo para [[proyecto-clipping]]: qué repos de código abierto sirven para convertir un
video largo en clips 9:16 con subtítulos. Lo levantó el agente **research**; el padre verificó los datos
clave (API de GitHub + README crudos) y **corrigió un veredicto** (SupoClip, ver abajo). Reporte completo con
sus fuentes: [[clipping-repos-2026-12-17]].

## Veredicto

**ClipsAI — el punto de partida — está abandonado** (última actividad 2024-01-17; su propio issue #17 pregunta
si lo está, y las dependencias ancladas ya no instalan en Python actual). No es base viable.

Las tres que valen: **`zhouxiaoka/autoclip`** (la más completa y **acepta un SRT ya hecho**), **`mutonby/openshorts`**
(la que tiene evidencia pública de uso; pide Docker con 8 GB+ → va en la PC, no en `vps-tools`), y
**`modelscope/FunClip`** (la más madura; **no** reencuadra a 9:16 por sí sola).

## Ranking (★ y fecha de último push leídos de la API de GitHub el 2026-12-17)

1. `zhouxiaoka/autoclip` ★24 435 · MIT · push 2026-12-17 — **mejor global**: elige momentos con LLM, 9:16 con
   seguimiento del hablante, subtítulos, cubiertas; **usa tu `.srt` o transcribe local** (Whisper/SenseVoice);
   **CLI + MCP** (se puede orquestar desde Hermes); key propia **o 100 % offline con Ollama**.
2. `mutonby/openshorts` ★10 649 · MIT · push 2026-12-17 — **la más probada por la comunidad** (hilos de Reddit
   con comentarios reales). MediaPipe+YOLOv8, 1–2 hablantes, MCP + API + webhook. CPU: 5–8 min por cada 8 min
   de video. **Docker 8 GB+ de RAM.**
3. `modelscope/FunClip` ★6 711 · MIT · push 2026-12-14 — de Alibaba/FunASR, activa desde 2023, ASR multilingüe
   (SenseVoice → japonés) y clustering por hablante. Gradio + CLI. **Sin reencuadre 9:16** (el vertical lo haría
   ffmpeg aparte).
4. `haziqahmedqasmi/PeakCut` ★2 351 · MIT · push 2026-12-17 — «hola mundo» rápido (`pip install` + un comando),
   dashboard, publica a TikTok/YouTube/IG. **ASR solo inglés y árabe** (sin japonés); baja un modelo de ~480 MB.
5. `iamajmeena/neonclipping` ★3 668 · AGPL-3.0 — «audio-first», 52 idiomas de subtítulos. **Muy nuevo y con 90
   issues abiertos**: con cautela.
6. `Anil-matcha` / `SamurAIGPT` · AI-Youtube-Shorts-Generator ★6 821 · MIT — útil **como librería** Python
   (`generate_shorts(...)`); ojo: su modo por defecto empuja la API de pago **MuAPI**.
7. `ColinGPT9/clips-studio` ★888 · Apache-2.0 — app de escritorio + Docker, pensada para gaming/Windows.
8. `NaufalRizqullah/opensource-clipping` ★653 · MIT — MediaPipe, subtítulos karaoke, diarización Pyannote; pide
   key de Gemini/NIM y varios pasos.
9. `louisedesadeleer/clipify` ★729 · MIT — ligerísima, sin OpenCV ni nube (Whisper + ffmpeg); es una *skill* de
   Claude Code.
10. `osbytes/reelsaw` ★35 · AGPL-3.0 — muy nueva (creada 2026-10-15), autor que respondió en el issue de ClipsAI.

Aparte: `WyattBlue/auto-editor` ★6 483 · dominio público — excelente y madura, pero **no elige momentos ni
reencuadra**: corta silencios/movimiento. Complemento, no clipper.

## Recomendación para el primer video (Tastebuds, 16 min, inglés, ya con `.srt`)

1. **`autoclip` primero**: es la única que parte de un SRT existente (no re-transcribe), reencuadra a 9:16,
   quema subtítulos y se puede llamar por CLI o MCP. Contra: un solo mantenedor.
2. **`openshorts` cuando lo corras en la PC** (necesita Docker con 8 GB+): es la que tiene usuarios reales.
3. **`FunClip`** como respaldo maduro si el reencuadre lo quieres resolver aparte.

## Descartes y matices

- **`FujiwaraChoki/supoclip` ★4 563 — el hijo lo descartó por licencia, y hay que matizarlo.** Su licencia es
  propia (no comercial en general), **pero su texto contempla explícitamente el caso de Arturo**: define
  *Individual Creator* («una persona natural que la usa por su cuenta»), permite **monetizar sin pedir permiso**
  a quien participa en una **Authorized Clipping Campaign** —campaña de clipping pagada por resultados, como
  Vyro— y aclara que sigue siendo Individual Creator quien cobra a través de una empresa que **solo él controla**
  y donde nadie más usa el software. Es decir: para este proyecto **es usable**; lo que no permite es compartirlo
  o distribuirlo con fines comerciales (equipo/agencia usándolo para terceros). Leído del `LICENSE` del repo.
- `kurbaitaev/ghost-editor` ★1 423 · MIT — solo Mac con Apple Silicon + Claude Code de pago; probado solo en
  inglés/ruso. No aplica.
- `harry0703/MoneyPrinterTurbo` ★149 581 y `RayVentura/ShortGPT` ★8 273 — **no son clippers**: generan video
  desde un tema/texto. Fuera de alcance.
- **Avalancha de repos plantilla**: >120 repos con descripción idéntica («alternativa open source a Opus Clip»)
  y 0–20 estrellas. Ignorar.

## Lo que verifiqué yo (no el hijo)

- API de GitHub, mismos 5 repos: `ClipsAI/clipsai` 864★ · push **2024-01-17**; `autoclip` 24 435★ · 2026-12-17;
  `openshorts` 10 649★ · 2026-12-17; `FunClip` 6 711★ · 2026-12-14; `supoclip` 4 563★ · licencia `NOASSERTION`
  (su propia licencia). **Coinciden con el reporte.**
- README crudo de `autoclip`: confirma «Use an SRT file or transcribe the audio», el reencuadre 9:16 y
  «For automated workflows, use the CLI or MCP».
- README crudo de `openshorts`: confirma Docker **8 GB+**, MCP/API y «5 to 8 min per 8-min video on CPU».
- **No verificado por nadie**: si el crecimiento de estrellas de los repos nuevos es orgánico (varios tienen
  miles con semanas de vida). El ranking se ordenó por capacidad y ajuste al caso, no por estrellas.
