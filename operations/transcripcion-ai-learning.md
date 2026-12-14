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

Destino: **`AI\video\Learning\DYYHOANG AI\transcripts\`** (plano, sin subcarpetas):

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
| Origen → destino | NAS `…\Learning\DYYHOANG AI\10_video_tutorials\*.mp4` → NAS `…\Learning\DYYHOANG AI\transcripts\<nombre>.txt` |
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

## Guía práctica de «The Pipeline» (10 gates) — publicada

Arturo aceptó (*«si dale»*) la oferta de sacar el texto del PDF y armarle la guía. Las dos cosas están hechas.

- **El manual, extraído:** `material/DYYHOANG_handbook.txt` — «The Pipeline — AI Animation Production
  Handbook v2.1», **39 páginas / ~11 100 palabras**, en texto de imprenta (no escaneado), con **13 capítulos
  (uno por gate)** y la película de caso `DROP-OFF` (53 s). Herramientas del pipeline: **Midjourney / GPT
  Image → Seedance 2.5 → CapCut / Canva**.
  Para sacarlo hizo falta un venv nuevo (`/root/.venvs/pdf`, `pypdf` + `pdfplumber`): en el VPS no había
  ninguna herramienta de PDF.
- **La guía:** https://lemonsushi.com/uploads/vps2/ai-video-gates/index.html (**288 302 B**, SHA-256
  `375e6c39…4998`) + `assets/` (los **tres prompts maestros originales** en `.md`, descargables, y
  `citations.json`). **Verificado por mí**: HTTP 200 con UA y **hash idéntico** en local
  (`/root/ai-learning/guia/`), hosting y NAS (`AI\video\Learning\DYYHOANG AI\guia\`).
- **Qué trae:** el pipeline en una página → **un capítulo por gate** (qué produce, la regla citada, pasos,
  **prompt/plantilla copiable**, checklist de salida y cómo se ve cuando sale mal) → los **tres prompts
  maestros íntegros** → stack y alternativas → **lo que el corpus no cubre** (costos, derechos, música,
  doblaje, plataformas, métricas).
- **Verificación mía de la evidencia:** el registro `assets/citations.json` declara 155 fragmentos
  comprobados; **los busqué uno por uno en el manual y en las 10 transcripciones → 155/155 literales,
  cero fallos**. Además comprobé a mano afirmaciones sueltas contra el manual (p. ej. «Five sentences. If a
  beat will not fit in one sentence…», «Five beats, one sentence each, every sentence shootable»).
- **Ejecutado por `developer`** con brief propio (`/root/ai-learning/BRIEF-guia.md`), **11 m 13 s**. Ojo: a
  mitad de la corrida **cayó el entitlement de `gpt-6.1-sol` y siguió con `deepseek-v4.1-flash`** (la cadena
  de respaldo funcionó); el resultado es de ese segundo modelo.
- **Discrepancias que la guía conserva sin corregir:** el manual dice 11 s donde la transcripción dice 13 s
  (Gate 08), ruido de ASR y la mezcla de columnas de la extracción del PDF.


## 2026-12-14 — Arturo reorganizó la carpeta: todo bajo `Learning\DYYHOANG AI\`

Movió el material a **`P:\AI\video\Learning\DYYHOANG AI\`** (una sola carpeta por autor), y quedó así:

```
DYYHOANG AI\
├── 10_video_tutorials\   (los 10 MP4)
├── DYYHOANG AI Animation Handbook.pdf
├── Prompt_skills\        (los 3 .md de prompts maestros)
├── transcripts\          (los 10 .txt que hicimos)
└── guia\                 (index.html + citations.json + assets\)
```

- **Comprobado por hash:** las **10 transcripciones** de la carpeta nueva son **idénticas** a las que
  generamos (10/10, mismas SHA-256) y el `guia\index.html` es **exactamente el publicado**
  (`375e6c39…`, 288 302 B). Las rutas viejas quedaron vacías: no hay copias sueltas.
- **Runner actualizado** a las rutas nuevas (`SRC_ROOT`/`DST_ROOT`) y **copiado a la PC**
  (`D:\staging\ai-learning\runner.py`), para que un relanzamiento futuro —p. ej. con un modelo mejor—
  escriba donde corresponde y no vuelva a crear `Learning\transcripts\`.
- La copia **publicada** en el hosting no cambia: sigue en `/uploads/vps2/ai-video-gates/`.

## Checklist para un comercial de TikTok Shop con el pipeline (2026-12-14)

Arturo: *«me gustaría hacer un video como el de él pero para un comercial de TikTok Shop; ayúdame a
preparar un checklist para ver lo que necesito y ponlo ahí en el NAS con la otra información.»*

- **Dónde quedó:** `\\100.91.254.118\Projects\AI\video\Learning\DYYHOANG AI\CHECKLIST - comercial TikTok Shop.md`
  (8 693 B; copia local en `/root/ai-learning/CHECKLIST-comercial-tiktok-shop.md`). Subida y **verificada por
  lectura de vuelta** (mismo SHA-256).
- **Qué trae:** insumos que deben existir **antes** del Gate 01 (producto físico, ficha verificada, claim
  único, CTA, público y dolor, gancho, duración, referencia, música, locución, presupuesto de créditos);
  decisiones a cerrar antes de empezar (tamaño del kit, locaciones, shots, style block, qué no puede
  aparecer); **los 10 gates adaptados a comercial** en una tabla (qué produce, qué insumo pide y qué cambia
  respecto a la película del autor); revisión antes de publicar (precios y claims verificados, el producto
  que se ve es el que se vende, sin marcas ni personas reales, vertical 9:16, CTA claro, **no lo publica el
  agente**); lo que el corpus **no** cubre (costos, música, doblaje, reglas publicitarias de TikTok Shop,
  fiscalidad, métricas) y los **riesgos propios**: producto IA ≠ producto real, cifras heredadas de otro
  creador, kit demasiado grande para el primer intento, y "un video bonito que no vende".
- Apunta a las herramientas de `Prompt_skills\` para los gates 04–08 y marca con ⚠️ todo lo que hay que
  verificar fuera del corpus.
