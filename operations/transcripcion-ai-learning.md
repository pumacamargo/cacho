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

## Guía práctica publicada (2026-12-14)

El manual escrito (`DYYHOANG_handbook.txt`, 39 páginas) se convirtió en una **guía operativa de los 10
Gates**: [https://lemonsushi.com/uploads/vps2/ai-video-gates/](https://lemonsushi.com/uploads/vps2/ai-video-gates/index.html).
HTML autónomo mobile-first (sin CDN), con copiar-al-portapapeles, citas desplegables, checklists con
`localStorage` y los **tres prompts maestros íntegros** (`assets/*.md`, descargables).

- **Generador:** `/root/ai-learning/guia/build.py` — compila `batch-01-03.json`, `batch-04-07.json`,
  `batch-08-10.json` y `stack-gaps.json` a `index.html` + `gates.json` + `assets/`.
  **Prueba de literalidad:** el build **aborta** si una cita no aparece tal cual en el archivo que declara
  (y en la página del manual que declara) o si un texto de plantilla no está en el corpus.
  Resultado: **155 citas comprobadas, 0 fallos** (120 fragmentos distintos), **10/10 gates**.
- **Copias verificadas:** hosting (`put` con lectura de vuelta + SHA-256, HTTP 200 y hash idéntico),
  local `/root/ai-learning/guia/` y NAS `Projects\AI\video\Learning\guia\` (lectura de vuelta OK).
  `index.html` final: **288 302 B** · SHA-256 `375e6c3919f5e6a63f114998666ef839734145da75c3f942c3eb94b420dc3a92`;
  el detalle por archivo queda en `guia/verification.json`.
- **Navegador (Chrome móvil 390 px):** 10 gates, 155 figuras de cita, 27 bloques de prompt, 55 casillas,
  **0 recursos externos**, 0 desbordamiento horizontal y 0 errores de consola. Si el navegador no da foco
  (headless) el copiado cae a un *fallback* que **abre el prompt y deja el texto seleccionado** avisando;
  con foco, `navigator.clipboard.writeText` copia de verdad (comprobado leyendo el portapapeles).
- **Criterios que quedaron fijados** (para no repetirlos): el build **advierte** si no hay 10 gates o si una
  checklist no trae 3–6 puntos. Por eso no sirve dejar defectos en el wiki para que alguien los parchee.
- **Lo que el corpus no cubre** (sección honesta en la guía, no rellenada): música (solo presencia parcial:
  columna AUDIO, música provisional, `audio edit`), doblaje (solo `re-voice` e idioma por personaje),
  plataformas (nombradas, sin upload/API), **costos**, **derechos y licencias de música**, TTS/mezcla y
  métricas de publicación. No se inventaron umbrales: los que hay (cinco frases, tres pasadas, 60:30:10,
  3–4 referencias por clip, rampa de 6–8 fotogramas) van citados; el resto dice «sin umbral en el corpus».
- **Números del caso de estudio ≠ reglas:** 30 s por render, 53 s finales, 5 plates, 30 planos y el kit de
  DROP-OFF son del ejemplo y así se marcan en cada capítulo.
