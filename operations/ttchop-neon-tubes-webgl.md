---
title: Motion Graphics Video — Neon Tubes con Lemo-Opuscar
created: 2026-12-03
updated: 2026-12-03
type: runbook
tags: [runbook, pipeline, arte, cli]
status: active
confidence: high
related: [ttchop-video-paths, ttchop-popup-book-commercial, ttchop-vox-collage-commercial, entrega-de-videos-telegram]
---

# Neon Tubes — de la referencia al MP4 subtitulado

Plantilla de **Motion Graphics Video** para narraciones con letreros de vidrio, iluminación de fachada y reflejos en pavimento mojado. Es un flujo manual, no el [[ttchop-popup-book-commercial|Book]], no [[ttchop-vox-collage-commercial|VOX]], ni un proyecto EffectCraft/FilmCraft. No está integrado al Producer. Para escoger una vía, empezar en [[ttchop-video-paths]].

## Caso de referencia y entregas

Caso `neon_23e913c9506e`, en **vps-tools**, raíz `/root/.hermes/profiles/ttchop_robot/workspace/neon_23e913c9506e/` (rutas relativas de esta página). `input/video_23e913c9506e.mp4` conserva el original de 66.375 s, SHA-256 `ed88c520b1d02fecaa937f85f10cbaed6d03bc92356b645d9d97aecd3d8e9943`. `qa/transcript.json` y `qa/captions_full.jpg` permiten cotejar voz y pantalla; el ASR de apertura no es transcripción literal. Tema: mariposas, diferencias de personalidad y compatibilidad; es una reflexión, no un diagnóstico ni una afirmación científica. El guion se reescribió conservando el arco, se revisó en ES y se adaptó a JP en `guion_neon_jp.json`. No se midió un porcentaje de similitud.

| Entrega Telegram | Archivo relativo | Qué representa |
|---|---|---|
| 7222 | `prueba_neon_tubes.mp4` | Prueba de 6.4 s, adaptación estilizada **Canvas2D propia**, no renderer original. El rótulo manual no se leía bien. Histórica; no reutilizar como muestra de WebGL. |
| 7231 | `webgl_v1/prueba_webgl.mp4` | Prueba real WebGL2 de 6.4 s, 540×960, 30 fps, 192 cuadros. Voz original 0–4.88 s, sin música. |
| 7256 | `full_neon/Neon_Tubes_Saori_JP_7250_720x1280.mp4` | Máster limpio; 720×1280, 24 fps, 1,773 cuadros, 73.875 s, H.264/AAC. |
| **7261** | `full_neon/subtitulos_jp/Neon_Tubes_Saori_JP_subtitled.mp4` | **Versión vigente con subtítulos JP incrustados**, mismo audio y tiempos. |

- SHA-256 WebGL 7231: `d3bc610962fbd4c2e5fe91090addbbcbbae93e38841dfceafdd37a8378050dc1`.
- SHA-256 limpio 7256: `39c592bb9a20be9e21f6d68e7374d6d5ea3b0cda07400c19c51b0b7c21fd8302` (36,889,778 bytes).
- SHA-256 subtitulado 7261: `949590e1c0e6452b9ac5ed4b5a1277c173e1b6f02b65ab8f7e7bf441c1880fa5` (34,034,553 bytes).
- Telegram aceptó las dos versiones completas con tamaños correctos; `getFile` devolvió `file is too big`, por lo que **no** se comprobó su hash remoto. Las dos pruebas cortas y el audio aprobado sí tuvieron lectura de vuelta. Ver [[entrega-de-videos-telegram]]; no recomprimir/repetir un envío aceptado solo para forzar esa comprobación.

## Receta reutilizable

1. **Referencia y tratamiento.** Preserva el adjunto fuera del caché, muestrea cuadros, transcribe y coteja los rótulos. Presenta el guion para revisión, luego el tratamiento y la prueba. Antes de leer la demo, redacta tratamiento propio (`TREATMENT.md` en el caso). Documentación del [upstream fijado](https://github.com/lemomo-ai/lemo-opuscar/tree/439b98af08b04400f8fd8a8dd19cd773c0c96532/styles/neon-tubes): `STYLE.md`, `DEMO.md` después del tratamiento, guías, scripts y licencias. No copies narrativa, personajes ni audio de la demo.
2. **Prueba auténtica.** Aísla la escena del caso y verifica un styleframe antes de animar. `gl.js`, `lib.js` y `world.js` se conservaron byte por byte desde upstream, commit `439b98af08b04400f8fd8a8dd19cd773c0c96532`. Comprueba en Chromium `getContext('webgl2')`, `getError() === 0`, contexto no perdido, shader activo y evidencia visual. Canvas2D fuera de pantalla prepara texturas de materiales, perfiles, emisión y lluvia; no es el renderer de salida. Revisa tubo visible apagado, soportes, luz en muro y reflejo que responda al encendido. Para 「ドキドキ」 se usaron contornos de **Noto Sans CJK JP**, índice JP del TTC, cotejados con la fuente, incluidos los dakuten. No usar trazos a mano si son ilegibles. Un FFmpeg antiguo en el `PATH` o las fuentes faltantes de la demo no prueban que el motor no funcione: localizar el binario versionado y usar fuentes verificadas del caso.
3. **Voz y sincronía.** Aprobar el archivo, no solo el nombre de la voz. En este caso, PumaVoice01 (7245) quedó descartada; Saori JP a velocidad natural (7248) dio origen a la toma aprobada **7250**, una toma continua con `atempo=1.25` aplicado una sola vez. No regenerar TTS ni retocar ganancia, tempo o tono en el montaje. No se añadió música. Archivo `full_neon/saori_v1/Neon_Tubes_Saori_JP_1p25x.mp3`; SHA-256 `29ab1f44d786cd1861d6761102f908cf1787fe7946a8d62a30a8ee4882817640`; corroborar `approval_gate.json` y recibo junto al MP3. Si se pide escuchar la narración primero, pausar el render y entregar solo el audio. Al cambiar toma o tempo, invalidar cues y cuadros provisionales; no sustituir solamente el audio en el mux.
4. **Cuatro momentos del caso.** Primera ignición roja al oír 「ドキドキ」 (0.46 s); azul responde (6.78 s). En 16.92 s abrir cámara para mostrar ambos lados de la calle; desde 22.18 s uno se apaga al responder el otro. En 50.26 s bajar al charco y sostener azul, sin hacerlo sentir aburrido. En 65.60 s regresa rojo y se cruzan los reflejos; corte sin resolver sobre el cierre. Los límites vienen de `full_neon/timeline_saori_7250.json` y ASR JP de Saori (`full_neon/saori_7250/asr.json`); los tiempos de palabra son estimaciones, cotejar con el audio, sus pausas y los cuadros.
5. **Render y reanudación.** En `full_neon/` se comprobó Node + Playwright Core (`../render/playwright-core`), Chromium bajo `xvfb-run`, ANGLE OpenGL/llvmpipe y FFmpeg 9.0.1 (`~/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/`). La prueba SwiftShader funcionó, pero el benchmark del caso fue ~2–3 s/cuadro frente a ~0.5–0.7 con ANGLE/OpenGL. No instalar global ni cambiar servicios. Se dividió `0–850` en vps-tools y `850–1773` en staging aislado de vps-projects, fin excluido. No se usó la PC. Usa ID de render derivado de entradas, directorios separados y escritura atómica: no mezclar los JPEG de pruebas, del provisional o de otro audio. Ver `README_SAORI.txt` para configuración exacta y rutas. Si se usa otra máquina, comprobar contexto WebGL y hacer benchmark antes de despachar el lote.

### Reconstrucción del máster limpio

Desde `full_neon/`, con dependencias y timeline ya resueltos; no lanzar ambos rangos en el mismo host por defecto:

```sh
/root/.hermes/tools/course-stt-venv/bin/python asr_saori.py
START_FRAME=0 END_FRAME=850 MACHINE=vps-tools xvfb-run -a node capture_gl_bench.mjs
# En staging aislado de vps-projects, con Chromium local verificado:
# START_FRAME=850 END_FRAME=1773 MACHINE=vps-projects CHROME=<ruta> xvfb-run -a node capture_gl_bench.mjs
# Recuperar el segundo rango al directorio del mismo ID, sin archivos parciales.
python assemble_saori.py
/root/.hermes/tools/course-stt-venv/bin/python audio_qa_saori.py
python qa_supplement_saori.py
node test_saori.mjs
```

El ensamblado comprueba cuadros decodificados por tramo de seis segundos antes de reusar clips. El audio aprobado contiene **3,257,250 muestras útiles mono a 44,100 Hz** (73.860544 s), todas presentes en AAC; correlación PCM global 0.999997527 sin desfase. El video llega al siguiente cuadro de 24 fps; no truncar el final para igualar duraciones. Antes de entregar: decodificar completamente, revisar los cuatro momentos y comparar el audio con el aprobado.

### Agregar subtítulos después del render

- Partir del máster limpio cotejado con el recibo, no volver a renderizar WebGL ni locutar. Alinear el **texto exacto del guion aprobado** con ASR de esa misma voz; el ASR da tiempos, no el copy. En esta versión: **31 entradas JP**, hasta dos líneas, respetar cortes naturales en japonés, conservar el cierre, sin karaoke ni solapamientos.
- `full_neon/subtitulos_jp/` contiene `build_subtitles.py`, `verify.py`, `alignment.json`, `Neon_Tubes_JP.ass`, `Neon_Tubes_JP.srt`, `Neon_Tubes_clean.mp4` (idéntico al limpio), `caption_contact_sheet.jpg` y `QA.json`. Preset del caso: ASS 720×1280, Noto Sans CJK JP 42 px, blanco cálido, trazo 1.7 px y sombra discreta; revisar texto sobre letrero/reflejos y zona segura, no copiar altura a ciegas.
- Ejecutar `python build_subtitles.py` y `python verify.py` dentro de esa carpeta. Libass solo modifica imagen; `-c:a copy`. La prueba con el muxer FFmpeg 4.4 redondeó la duración del último paquete AAC: remultiplexar **desde el limpio** con FFmpeg 9.0.1, copiando ambas pistas del remux y sin `-shortest`; `build_subtitles.py` preserva esa pasada. Verificar los **3,182 paquetes AAC** por contenido, PTS/DTS y duración. Cotejar 1,773 cuadros, FPS, PTS de presentación y rango de color. La recodificación de imagen puede reordenar B-frames en el bitstream; no confundirlo con cambio de cronología. Revisar la tira de todas las entradas desde el MP4 final, no solo la vista previa del filtro.

## Evidencia, repos y límites

- Prueba: `webgl_v1/README.md`, `webgl_v1/qa/manifest.json`, verificación de tipografía y contexto; commit local `c0e9a06`.
- Video completo: `full_neon/README_SAORI.txt`, `STATUS.json` y `full_neon/saori_7250/saori7250-170e656168a72a03/` con `manifest.json`, `original_engine_proof.json`, `engine-vps-tools.json`, `engine-vps-projects.json`, `audio_QA.json`, tiras `four_beat_contact_sheet.jpg` / `exchange_proof_contact_sheet.jpg` y `SHA256SUMS`. Commit local de código `4940788c6c2047bfba635e2261c4b9f8d951c622`. Revisar `MIT.txt` / `OFL-1.1.txt` y conservar atribuciones; el código editable no es un `.ecproj`.
- Cacho guarda **la receta y el inventario**, no los medios ni el repositorio de código privado. Los archivos comprobados están en el workspace persistente del VPS; no se verificó un respaldo NAS. No se tocó producción, no se desplegó ni se publicó en TikTok.
