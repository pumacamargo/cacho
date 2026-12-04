---
title: Cortes por toma y ffmpeg portátil en la PC
created: 2026-12-04
updated: 2026-12-04
type: runbook
tags: [runbook, cli, almacen]
status: active
related: [desmenuzado-recordings, acceso-remoto-pumadeskasus, acceso-nas-polaris]
---

# Cortes por toma y ffmpeg portátil en la PC


> **Terminologia:** donde este documento diga *offset* o *punto de inicio*, significa el **punto de corte**: el segundo dentro de la grabacion donde empieza la toma. El desmenuzado da la duracion; el punto de corte lo aprueba Arturo.

Complementa [[desmenuzado-recordings]]: primero identificar y renombrar las grabaciones. Acceso Windows: [[acceso-remoto-pumadeskasus]]; almacenamiento: [[acceso-nas-polaris]].

## 1. Qué hace y dónde vive

- Código operativo: `/root/recording-cuts/`; entrada del toolkit: `/root/video-breakdown-235f/tools/nas/cut_recordings.py`, symlink a `/root/recording-cuts/cut_recordings.py`.
- Respaldo versionado en Cacho: `tools/recording-cuts/`, copia del commit local de origen `8e9fc78c543b9924059f8010d200d4672db810a8`. El repo original no tiene remoto; la persistencia remota se hace con Cacho, no con ese repo.
- `cut_recordings.py`: planificador Python estándar y ejecutor local; `cut-recordings.ps1`: ejecutor Windows sin Python; `run_on_puma.py`: puente por pumassh que transfiere solo runner y plan de texto.
- La tabla depurada `Recordings por intervalo` de `breakdown_es.md` manda sobre `shots/intervals.json`. En 27 hay 7 filas frente a 8 detecciones; se asignan `01A`–`07A` por orden de filas, conservando el ID histórico en `reference_id`. En 28 son 5 filas.
- Los tiempos de referencia definen la duración, NO el inicio del crudo: es obligatorio `--start` o `--offsets`. No detecta la acción, no transcribe ni sincroniza diálogo.

## 2. Comandos exactos del HANDOFF

Ayuda (sin cortar):

```bash
/root/.venvs/nas-smb/bin/python /root/video-breakdown-235f/tools/nas/cut_recordings.py --help
python3 /root/recording-cuts/run_on_puma.py --help
```

Elegir offsets después de revisar las grabaciones: JSON como `{"01A":1.0,"02A":0.6}`. Sin `--start`, el JSON debe cubrir todas las tomas seleccionadas. Se puede seleccionar con `--shot 1 --shot 2` y nombrar otra variante con `--variant B` (B no probada). No reutilizar un nombre de plan existente.

Plan Windows y ejecución desde VPS (ejemplo reutilizable; sustituir los archivos de offsets/plan, no presupone aprobación editorial):

```bash
python3 /root/recording-cuts/cut_recordings.py /root/desmenuzados-video/27_creatine-coffee_mx --recordings 'P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\input\recording' --output 'P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\cuts-aprobados-v1' --offsets /ruta/offsets-aprobados.json --mode exact --plan /ruta/plan-nuevo.json
python3 /root/recording-cuts/run_on_puma.py --plan /ruta/plan-nuevo.json
```

No añadir `--execute` al plan de rutas Windows desde Linux. Para ejecución local, usar rutas locales existentes y `--execute`. Ejemplo histórico exacto de prueba Linux (no repetir sobre destinos existentes):

```bash
python3 /root/recording-cuts/cut_recordings.py /root/desmenuzados-video/27_creatine-coffee_mx --recordings /root/recording-cuts/fixtures/recordings --output /root/recording-cuts/evidence/linux-exact --shot 1 --start 1 --mode exact --execute
ffprobe -v error -show_streams -show_format -of json /root/recording-cuts/evidence/linux-exact/01A_corte.mp4
```

Invocación PowerShell exacta usada mediante pumassh para el lote de prueba; `run_on_puma.py` automatiza el envío del runner/JSON y usa `plan.json` en su ejecución normal:

```powershell
& "$env:LOCALAPPDATA\Arturo\recording-cuts\cut-recordings.ps1" -Plan "$env:LOCALAPPDATA\Arturo\recording-cuts\windows-batch-plan.json"
```

El puente usa `/root/.local/bin/pumassh` por defecto. No llama `get.py`, `put.py` ni publica nada. En una recuperación desde Cacho pueden invocarse los scripts bajo `/root/cacho/tools/recording-cuts/`; el runner `.ps1` debe permanecer junto a `run_on_puma.py`. Fixtures y medios de evidencia no están en Git: no esperar poder repetir el ejemplo Linux solo con un clon.

## 3. Exact frente a copy y rotación 4K

- `exact` es predeterminado: H.264 libx264, preset fast, CRF18, yuv420p, 2 threads, AAC192k. Recomprimiendo aplica autorrotación a resolución nativa, sin `scale` ni `crop`, y elimina dependencia de la bandera: salida real **2160x3840**.
- Los crudos del teléfono almacenan **3840x2160 + rotación**. Escalar ese raster como si ya fuera vertical fue el pitfall del recorte de pared del flujo previo. Para estos cortes, exact evita ese escalado; no confundirlo con la receta histórica de GIF/PIL.
- `copy` evita recompresión y conserva la matriz de rotación, pero inicio/fin son aproximados por keyframes: **3.4 s pedidos desde el segundo 1 → 4.416 s reales**. No sirve cuando importa precisión editorial; emite advertencia y no hay fallback silencioso.
- Exact valida duración con tolerancia de **0.15 s** por contenedor/audio y cuantización a cuadros: el tramo pedido de 0.27 s dio 0.30 s. No es una garantía de duración matemáticamente exacta.
- Cada MP4 produce `.mp4.jpg` decodificado a resolución nativa y `.mp4.probe.json` con job y probes completos; se comparan las dimensiones visibles de entrada, salida y JPG.

## 4. Preflight y pruebas

Antes de cortar, se revisa el lote completo: fuentes legibles, duración suficiente y destinos MP4/JPG/JSON inexistentes. Si alguno existe, falla antes del primer corte. FFmpeg además usa `-n`; los planes nuevos se crean de forma exclusiva. No sobrescribe ni modifica crudos. Si falla a mitad de lote, deja parciales para inspección: no hay borrado automático ni rollback.

Los 12 tests unitarios cubren fallback JSON; prioridad de tabla y renumeración; Markdown malformado; offset obligatorio; offsets por grabación; inicios inválidos; toma desconocida; rutas Windows; modos sin scale y con `-n`; rotación; fuente corta sin escritura; destino existente preservado.

Para repetirlos sobre la copia versionada, sin medios ni conexión a la PC:

```bash
cd /root/cacho/tools/recording-cuts
python3 -m unittest -v test_cut_recordings
python3 -m py_compile cut_recordings.py run_on_puma.py test_cut_recordings.py
```

## 5. FFmpeg portátil en PumaDeskAsus

- Ruta exacta: `C:\Users\puma_\AppData\Local\Arturo\ffmpeg-portable\bin\`, con `ffmpeg.exe` y `ffprobe.exe`.
- Versión ejecutada en la entrega original: **ffmpeg 9.1 essentials (Gyan)**. No hay instalación global, cambios de PATH, admin, registro, WinGet, pip ni cambio de ExecutionPolicy.
- Runner y planes: `C:\Users\puma_\AppData\Local\Arturo\recording-cuts\`.
- **El video NO sale del NAS: se corta en la PC, del NAS al NAS.** Windows lee y escribe por SMB; no se copia MP4 al VPS ni al disco local de Windows. El PSDrive `P:` de pumassh se resuelve a `\\Polaris\Projects\...` para los procesos nativos. El puente restringe input/output al NAS. La evidencia original solo trajo al VPS un JPG de 179898 bytes; la prueba Linux usó un crudo que ya existía localmente.
- Setup ya realizado: `python3 /root/recording-cuts/run_on_puma.py --setup`. No repetir: rechaza el destino existente. La ejecución normal no descarga binarios.
- Fuente: `https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip`; ZIP original de 119467219 bytes. SHA256 cotejado con el proveedor: `B9BBBB3ACECE000CBEEC994F856649354E52C773807841E78908374B24D658FD`; procedencia local en `ffmpeg-portable\download.json`. URL móvil: una instalación futura puede dar otra versión; checksum del proveedor no equivale a firma independiente.

## 6. Criterio de aceptación y estado real

Aceptación técnica respaldada por `tools/recording-cuts/HANDOFF.md` y evidencia textual conservada (pruebas originales; no se volvieron a ejecutar cortes durante esta documentación):

- Lectura del plan real: 7 tomas de 27, planificación de 5 de 28; exact/copy ejercitados en Linux y Windows.
- Lote real de las 7 tomas de 27 en Windows, lectura posterior independiente de los 7 MP4/probes y JPGs 2160x3840. Ubicación: `P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\_cuts-test-v1\batch\`.
- Prueba de sobrescritura rechazada con `Destination exists` antes de cortar; evidencia `windows-no-clobber.log`.
- Revisión visual de **01A solamente** en Linux y Windows, vertical completo sin recorte. No se revisaron visualmente los otros seis cuadros.
- Portátil descargado, checksum cotejado y ejecutado sin instalación global/admin. Los 12 tests se vuelven a ejecutar al respaldar el código en Cacho.

**Los cortes actuales empiezan en el segundo 1 y NO son selecciones editoriales aprobadas.** La aceptación técnica no implica aprobación del contenido: Arturo debe elegir/aprobar offsets por toma y comprobar que cabe toda la acción/diálogo.

Pendiente/no probado:

- **28 está planeado, pero sin cortar**; no dar su planificación por entrega de clips.
- No se implementó generador de GIF nuevo: la entrega probada son cortes + cuadros, no GIFs en PC.
- Variantes B, HDR, otros codecs fuera de H.264/AAC actuales, interrupción SMB y rollback automático no probados.
- Medios de prueba siguen fuera de Git; se conservan localmente/en NAS, sin borrarlos ni reemplazarlos.

## 7. Respaldo y trazabilidad

`tools/recording-cuts/` conserva código, tests, `.gitignore`, HANDOFF y evidencia textual ligera del commit origen `8e9fc78`; excluye `.git`, `fixtures/`, `__pycache__/`, MP4 y JPG según el ignore original. No es submódulo y no depende del remoto inexistente del repo local. Las rutas absolutas de los logs/planes son históricas, no portables automáticamente.

El HANDOFF se preserva como fuente histórica: su pendiente de «falta remoto/autorización para subir» queda resuelto por el respaldo pedido a Cacho; no afirma un push del repo `/root/recording-cuts`. El commit y push de Cacho se verifican contra `origin/main`, con árbol limpio. Esta tarea no instala, corta, publica, despliega ni consume créditos.
