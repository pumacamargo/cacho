---
title: Transcripción de AI/video/Learning (10 tutoriales, «Gates») — PC con GPU
created: 2026-12-14
updated: 2026-12-14
type: runbook
tags: [runbook, transcripcion, nas, gpu, asr, ai-video]
status: done
confidence: high
related: [transcripcion-dus-davis, transcripcion-curso-gerardo-santiago, transcripcion-gpu-pumadeskasus, acceso-nas-polaris]
---

# Transcripción de `AI/video/Learning` (10 tutoriales)

Arturo (2026-12-14): *«ayúdame a hacer transcripts de los videos de aquí: `P:\AI\video\Learning`… igual
déjalo en el fondo.»*

**Corpus:** `\\100.91.254.118\Projects\AI\video\Learning\10_video_tutorials\` — **10 MP4, 140,8 MB**
(26,4 min de audio). La carpeta también trae un PDF (`DYYHOANG AI Animation Handbook`, 12,3 MB) y
`Prompt_skills\` con 3 `.md` — **no son video, no se tocaron**.

## Resultado

**10/10 transcritos**, verificados leyendo el NAS, en **62,7 s de cómputo** en la RTX 2060 (≈25× tiempo real).
Los 10 salieron en **`en`**.

Destino: **`AI\video\Learning\transcripts\`** (plano, sin subcarpetas):

```
Gate 01_Story Blueprint.txt      Gate 06_Location Plates.txt
Gate 02_Shotlist.txt             Gate 07_Location Sheets.txt
Gate 03_Style Lock.txt           Gate 08_Seedance Prompt.txt
Gate 04_Character Masters.txt    Gate09_Edit Finishing.txt
Gate 05_Vehicle Props.txt        Gate 10_Thumbnail Captions.txt
```

Son los 10 pasos («Gates») de un flujo de producción de video con IA: guion → shotlist → estilo →
personajes → vehículos/props → locaciones → hojas de locación → prompt de Seedance → edición → miniaturas
y textos.

## Cómo corrió

Mismo patrón que [[transcripcion-dus-davis]] (PC con GPU, runner reanudable, `Invoke-CimMethod …
Win32_Process Create` para que sobreviva a la sesión SSH):

| Pieza | Dónde |
|---|---|
| Runner / lanzador / vigilante | `D:\staging\ai-learning\{runner.py,launch.ps1,watch.ps1}` |
| Estado y logs | `D:\staging\ai-learning\{state.json,events.jsonl,stdout.log,stderr.log}` |
| Origen → destino | NAS `…\Learning\10_video_tutorials\*.mp4` → NAS `…\Learning\transcripts\<nombre>.txt` |
| Copia del patrón | `/root/cacho/tools/gerardo-transcripcion/pi/` |

- **Idioma auto-detectado** por archivo (`lang` + `lang_prob` en el estado).
- **Resumible**: salta el `.txt` cuyo hash ya está verificado.
- **Sin vigilante en cron**: el job duró ~2 min, así que se comprobó a mano en vez de dejar un cron
  avisando de algo ya terminado (la regla es al revés: el vigilante se pone a lo largo y se quita al cerrar).
- **El pitfall del `mkdir` sin padre** ya viene resuelto en este runner (crea la carpeta destino y **aborta**
  si no puede), que fue lo que tumbó el primer intento de `dus_davis`.
