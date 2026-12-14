---
title: Transcripción de dus_davis (curso/videos en inglés) — PC con GPU
created: 2026-12-14
updated: 2026-12-14
type: runbook
tags: [runbook, transcripcion, nas, gpu, asr, dus_davis]
status: done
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

## Cierre — 130/130 (2026-12-14)

Terminó sola en **23 min de reloj** (arrancó 04:14 CET, último evento 04:37). Verificado leyendo el NAS:

| Carpeta | `.txt` | Tamaño |
|---|---:|---:|
| `01` | 50 | 249 KB |
| `02` | 50 | 142 KB |
| `03` | 30 | 70 KB |
| **Total** | **130** | **462 KB** |

- **5,43 h de audio** transcritas en **21,2 min de cómputo** ≈ **15× tiempo real**. Sin un solo archivo
  extraviado: en `transcripts\{01,02,03}\` **no hay nada que no sea `.txt`**.
- **Idioma: los 130 salieron `en`**, ninguno con confianza < 0,9 (así que no hace falta revisar dudosos).
  El más largo: 495 s (8,25 min) en 32 s de GPU.
- **El vigilante reportó a las 05:00** («130/130 verificados · finished: 130 hechas, 0 saltadas») y después
  quedó **callado** (corridas con salida vacía). **Cron `de4e743edfbb` eliminado** al cerrar, como manda la
  regla: un vigilante que sigue avisando de algo terminado entrena a ignorar las alertas.
- Estado y logs en la PC: `D:\staging\dus-davis\{state.json,events.jsonl,stdout.log}`.

## Reporte de estudio publicado — 2026-12-14

- URL: https://lemonsushi.com/uploads/vps2/dus-davis/index.html — mismo enfoque editorial que el reporte del curso: ranking completo, ruta por fases, seis fichas para una hora, manual de 11 temas, ocho tensiones y evaluación crítica.
- Local (vps-tools): `/root/dus-davis/reporte/{index.html,datos-reporte.json}`.
- NAS: `\\100.91.254.118\Projects\Tiktok\Learning\dus_davis\reporte\`, solo esos dos archivos; copia cifrada por SMB y lectura de vuelta con SHA-256.
- Cobertura verificada: **130/130**, **88 333 palabras**, sin faltantes ni filas repetidas. Tiers globales: **18 imprescindibles / 45 muy útiles / 56 útiles / 11 opcionales**. Son prioridades editoriales, no módulos originales ni resultados garantizados.
- HTML: **499 741 bytes**, SHA-256 `11bcffd311473eb34b83ae04a6ab96a694cbfae04b5251429b4f0fc8e444340d`. JSON: **340 010 bytes**, SHA-256 `d3af031601012bc9050d81edc0679c859b2c19203c085fd315e1c8ff630025f1`.
- Ambos recursos: FTPS readback OK y HTTP **200** con `curl -A "Mozilla/5.0"`, bytes/hash idénticos al local. Sin User-Agent puede responder 403; no confundirlo con enlace roto.
- Navegador: 130 fichas y 11 temas; sin errores JS detectados. Pruebas a 320/390/768/1280 px con los 130 desplegables abiertos: sin desbordamiento horizontal; buscador, tiers, progreso persistente y enlaces internos comprobados.
- Análisis privado: `/root/dus-davis/analisis/` — `lote-{a,b,c,d}.jsonl`, `notas.jsonl`, `inventario.json`, `editorial.json`, `build_report.py`, `auditoria.json`, `verificacion-publicacion.json`. **683 comprobaciones literales de citas**, incluidas repeticiones y síntesis internas; hashes de las 130 fuentes intactos.
- Generador respaldado en `tools/dus-davis-report/build_report.py`; entradas permanecen en vps-tools. No se publica el corpus completo ni se re-transcribe.
- Límites: solo ASR, sin comprobar audio/gráficos/duración; testimonios no auditados; reglas, fiscalidad, enlaces de socios y funciones de Japón pendientes de verificación. Una hora es presupuesto de lectura de fichas españolas más ejercicio, no duración certificada de seis vídeos.
- La lista completa de ocho motivaciones **sí aparece** en `02/20251120_Understanding_this_has_made_me_hundreds_of_thousan.txt`; no inferir su ausencia global porque otros clips solo remitan a la imagen.
- Transporte documentado en [[acceso-ftps-lemon-sushi]] y [[acceso-nas-polaris]].

## Reporte de estudio (2026-12-14)

Arturo: *«¿me puedes hacer un reporte de las transcripciones como el reporte que me hiciste del curso?»* —
mismo tipo de entregable, esta vez sobre los 130 videos.

- **Publicado:** https://lemonsushi.com/uploads/vps2/dus-davis/index.html (**499 741 B**, SHA-256
  `11bcffd3…340d`) + `datos-reporte.json`. **Verificado por mí**: HTTP 200 con User-Agent y **hash idéntico
  en los tres lados** (local `/root/dus-davis/reporte/`, hosting y NAS `dus_davis\reporte\`); layout revisado
  en navegador (escritorio).
- **Qué trae:** «el ciclo» (no coleccionar trucos) → ruta de estudio en 5 fases (producto y problema →
  motivación del comprador → guion, demostración y objeciones → diagnóstico con datos → variaciones y
  operación) → **«si solo tienes 1 hora: lee estas 6 fichas»** (36 min de lectura + 24 de ejercicio) →
  **los 130 archivos por prioridad** (18 imprescindibles · 45 muy útiles · 56 útiles · 11 opcionales) →
  **manual de 11 temas** con cita literal en inglés y el archivo de origen → evaluación → decisión escrita.
- **Comprobación fuerte (hecha por mí, no por el hijo):** extraje **las 502 citas** del HTML y las busqué
  literalmente en las 130 transcripciones → **502/502 coinciden, cero inventadas**.
- **Ejecutado por `developer`** vía despacho con brief (`/root/dus-davis/BRIEF-developer.md`), **25 m 54 s**.
  Intermedios y generador en `/root/dus-davis/analisis/`.
- **Lo que el reporte deja explícitamente sin verificar:** el audio, las gráficas y los resultados
  económicos del autor, además de políticas, fiscalidad y reglas vigentes de la plataforma.

## Guía práctica separada — 2026-12-14

- Arturo pidió un manual para decidir qué hacer hoy, no otra ruta de estudio. URL: https://lemonsushi.com/uploads/vps2/dus-davis-guia/index.html . El reporte anterior no se reemplazó; sus dos hashes locales siguen intactos.
- Local: `/root/dus-davis/guia/`. NAS: `Projects\Tiktok\Learning\dus_davis\guia\` — `index.html`, `datos-guia.json`, `auditoria-guia.json`; solo la guía, no el corpus.
- Ocho etapas: selección, investigación, guion/gancho, grabación, publicación, diagnóstico, variación y operación/marcas. Todas traen pasos, cifras contextualizadas, plantilla copiable, checklist, errores, señal y decisión. Incluye ciclo compacto, Japón, riesgos e índice de fuentes.
- Cobertura: inventario 130/130 conciliado con la extracción; 59 archivos citados y 71 identificados individualmente sin paso nuevo seleccionado. **298 referencias literales comprobadas, 170 pares archivo/cita distintos, cero fallos**. Hashes de las 130 fuentes sin cambios.
- HTML: **249 518 bytes**, SHA-256 `62ef2ab8b617ec4cba4f3f793e939920d54806a1070db1e75032923f025c1238`. Los tres recursos dieron HTTP 200 con User-Agent y coincidieron en bytes/hash con local; FTPS y SMB cifrado verificaron lectura de vuelta.
- Navegador real: 320/390/768/1280 px, todos los desplegables cerrados/abiertos sin overflow; 8 botones copian texto exacto, marcas persistentes y 28 destinos internos válidos, sin errores JS. Evidencias locales: `verificacion-navegador.json` y `verificacion-publicacion.json`.
- Generador y entradas editoriales respaldados en `tools/dus-davis-guide/`; ejecución: `python /root/dus-davis/guia/build_guide.py` y `node /root/dus-davis/guia/test_guide.cjs`. La revisión semántica corrigió condiciones de muestras pequeñas, repetición con ventas, identificación comercial y demostración frente a eficacia.
- Límites explícitos: no audio/gráficas ni resultados económicos verificados; CTR/CTOR, políticas/lista oficial de claims y condiciones de Japón sin datos suficientes. Los riesgos son cautelas editoriales, no prohibiciones oficiales atribuidas al autor. No se gastaron créditos ni se tocó TikTok/Pi/ttchop3.

## Guía práctica — «Qué hago hoy» (2026-12-14)

Arturo, después del reporte de estudio: *«ahora un reporte de la información, no de cómo estudiarla. Toma la
transcripción y haz una guía para poner en práctica lo que enseña.»*

- **Publicada:** https://lemonsushi.com/uploads/vps2/dus-davis-guia/index.html (**249 518 B**, SHA-256
  `62ef2ab8…c1238`) + `datos-guia.json` y `auditoria-guia.json`. Carpeta **nueva**: no pisa el reporte
  anterior. **Verificado por mí**: HTTP 200 con UA y **hash idéntico** en local (`/root/dus-davis/guia/`),
  hosting y NAS (`dus_davis\guia\`).
- **Qué es:** un **manual de trabajo**, no un mapa de estudio. Ocho etapas —selección de producto ·
  investigación de audiencia y producto · guion y gancho · grabación y formato · publicación · diagnóstico
  con datos · variar y replicar ganadores · operar la cuenta y trabajar con marcas— y **cada una** trae:
  pasos numerados, los umbrales que el autor da con su cita, **una plantilla copiable** (ficha de
  oportunidad, matriz de dolores/objeciones, estructura de guion, registro de retención y ventas, ficha de
  variación, mensaje para negociar comisión…), checklist de salida, errores y la señal de si funcionó.
  Más: el ciclo en una página, **«qué cambia para tu mercado: Japón»**, errores y riesgos, e índice de
  fuentes (etapa → archivos).
- **Verificación mía de las citas:** extraje las **165 citas en inglés** del HTML y las busqué literalmente
  en las 130 transcripciones → **165/165 coinciden, cero inventadas**.
- **Cobertura honesta:** 130/130 archivos conciliados; **59 aportan citas** y los otros 71 están marcados
  uno por uno como «sin datos utilizables para la guía» (no se inventó contenido para cubrirlos).
- **Ejecutado por `developer`** con brief propio (`/root/dus-davis/BRIEF-guia.md`), **21 m 10 s**; generador
  y auditoría en `/root/dus-davis/guia/`.
- **Dudoso, según la propia guía:** no puede confirmar políticas, programas, fiscalidad ni umbrales de
  Japón, ni una lista oficial de claims prohibidos, ni referencias suficientes de CTR/CTOR.
