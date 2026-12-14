---
title: Transcripción de dus_davis (curso/videos en inglés) — PC con GPU
created: 2026-12-14
updated: 2026-12-14
type: runbook
tags: [runbook, transcripcion, nas, gpu, asr, dus_davis]
status: active
confidence: high
related: [transcripcion-curso-gerardo-santiago, transcripcion-gpu-pumadeskasus, acceso-nas-polaris, remote-computer-operations]
---

# Transcripción de `dus_davis` (videos en inglés)

Arturo (2026-12-14): *«necesito que me hagas unas nuevas transcripciones pero ahora están en inglés y están
en el NAS en `Projects/Tiktok/Learning/dus_davis` — ¿me ayudas a transcribir todos los videos?»*

**Corpus:** `\\100.91.254.118\Projects\Tiktok\Learning\dus_davis\` — **130 MP4 en 3 carpetas**
(`01` 50 · 683 MB, `02` 50 · 403 MB, `03` 30 · 197 MB ≈ 1,28 GB). No había transcripciones previas.
Los nombres sugieren contenido de TikTok Shop affiliate (`…tiktokshopaffiliate…`, `…strategy…`,
`Replying_to_Melinda_Nicole…`).

## Cómo corre

Mismo patrón ya probado del curso ([[transcripcion-curso-gerardo-santiago]]): **en la PC con GPU**, nunca
en el VPS (3,9 GB → OOM con audio largo).

| Pieza | Dónde |
|---|---|
| Runner | `D:\staging\dus-davis\runner.py` (copia en `tools/gerardo-transcripcion/` como patrón) |
| Lanzar | `powershell -File D:\staging\dus-davis\launch.ps1` (usa `Invoke-CimMethod … Win32_Process Create`; **`Start-Process` no sirve**) |
| Estado / log | `D:\staging\dus-davis\{state.json,events.jsonl,stdout.log,stderr.log}` |
| Origen → destino | NAS `dus_davis\{01,02,03}\*.mp4` → NAS `dus_davis\transcripts\{01,02,03}\<nombre>.txt` |
| Modelo | el estagiado en `D:\staging\hermes-transcription\model` (`small`, 486 MB), GPU RTX 2060 SUPER |
| Credenciales NAS | `C:\Users\puma_\.gerardo-nas-cred.json` (mismas del curso) |

- **Idioma: auto-detectado por archivo** (`language=None`); el idioma detectado y su confianza quedan en
  `state.json`/`events.jsonl` (`lang`, `lang_prob`) para revisar los que salgan raros. Los primeros salieron
  `en` con normalidad.
- **Resumible**: salta el `.txt` cuyo hash ya está verificado en el estado; no sobrescribe un `.txt` ajeno.
- **Rendimiento medido:** 495 s de audio (8,25 min) en 32 s de cómputo ≈ **15× tiempo real**. Con ~42 h de
  audio estimadas (≈0,5 MB/min) el total cae del orden de **3 horas**.
- **Vigilante:** cron `no_agent` **`de4e743edfbb`** cada 30 min (`~/.hermes/scripts/dus-davis-watchdog.py`
  → `D:\staging\dus-davis\watch.ps1`), silencioso mientras el runner vive, **una línea** al terminar o morir.
  Probado: primera corrida en silencio con el runner vivo ✓. **Quitarlo cuando reporte.**

## Pitfall (el que costó un relanzamiento)

**`smbclient.mkdir` no crea la jerarquía: si el padre no existe, falla.** El destino `transcripts\` no
existía, así que el `mkdir` de `transcripts\01` falló; el error se registraba como `mkdir_skip` y se
ignoraba, y el runner **murió al escribir el primer `.txt`, con la transcripción ya hecha**. Arreglado:
se crea primero `transcripts\`, luego cada subcarpeta, y **si alguna queda faltando el runner aborta antes
de transcribir nada**. Lección general: un paso preparatorio que falla no debe seguir de largo — o se
reintenta, o se aborta ruidosamente.
