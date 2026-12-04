# Corte de recordings + ffmpeg portátil en PumaDeskAsus

## Entrega y alcance

Código: `/root/recording-cuts/`.
Entrada junto al toolkit existente: `/root/video-breakdown-235f/tools/nas/cut_recordings.py` (symlink al script versionado).
Runbook leído: `/root/cacho/operations/desmenuzado-recordings.md`.
No se modificaron los crudos, los breakdowns ni los servicios de producción. No se publicaron videos ni se usaron APIs de pago. No hay instalación global, cambio de PATH, registro, WinGet, pip ni permisos de administrador.

Archivos:
- `cut_recordings.py`: planificador Python estándar y ejecutor Linux/local.
- `cut-recordings.ps1`: ejecutor Windows sin dependencia de Python; `Get-Help ... -Full`.
- `run_on_puma.py`: envía únicamente texto (runner/plan) mediante pumassh; nunca descarga/sube video. Restringe las rutas de medios al NAS.
- `test_cut_recordings.py`: 12 pruebas unitarias.
- `evidence/`: planes, logs, ffprobe y medios de prueba locales. Los videos/cuadros no se incluyen en Git.

## Decisiones importantes

1. La tabla `Recordings por intervalo` depurada tiene prioridad sobre `shots/intervals.json`. En 27 hay 8 detecciones automáticas pero 7 filas válidas (IDs históricos 1,2,3,4,6,7,8). Se asignan archivos 01A..07A según ORDEN de las filas; se conserva `reference_id` en el plan. Esto coincide con el mapa confirmado en `build_comparaciones.py`. En 28 son 5 filas.
2. Los tiempos de referencia definen la DURACIÓN, no la posición en el crudo. Es obligatorio `--start` o `--offsets`. Los ensayos usaron explícitamente segundo 1 para todas las tomas: son pruebas técnicas, NO selecciones editoriales aprobadas. No se detecta automáticamente el inicio de la acción.
3. `exact` es el modo predeterminado: H.264 libx264, preset fast, CRF18, yuv420p, 2 threads, AAC192k. Aplica autorrotación a resolución nativa, SIN scale ni crop. Salida real 2160x3840 sin depender de bandera de rotación.
4. `copy` evita recompresión y conserva la matriz de rotación, pero es aproximado por keyframes. En la prueba real, pedir 3.4 s desde 1 s produjo 4.416 s. Hay advertencia explícita. NO usarlo cuando importe precisión editorial. No hay fallback silencioso de un modo al otro.
5. Preflight de todo el lote: entradas legibles, duración suficiente, destinos MP4/JPG/JSON inexistentes. No sobrescribe. `-n` también protege ffmpeg. Si ffmpeg falla a mitad de lote, los resultados/parciales quedan para inspección, sin borrado automático ni rollback.
6. Cada salida se decodifica a un JPG nativo. Se cotejan dimensiones visibles de entrada, salida y JPG. Se escribe `<clip>.probe.json` con los ffprobe completos y el job. En exact se toleran 0.15 s de diferencia contenedor/audio; el ejemplo corto de 0.27 s quedó en 0.30 s por cuantización a cuadros. No equivale a garantía de duración matemáticamente exacta.

## Windows: opción menos invasiva implementada y probada

Binarios:
`C:\Users\puma_\AppData\Local\Arturo\ffmpeg-portable\bin\ffmpeg.exe`
`C:\Users\puma_\AppData\Local\Arturo\ffmpeg-portable\bin\ffprobe.exe`
Runner y planes:
`C:\Users\puma_\AppData\Local\Arturo\recording-cuts\`

Versión ejecutada: ffmpeg 9.1 essentials (Gyan).
Fuente: https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip
ZIP descargado EN LA PC: 119467219 bytes.
SHA256 cotejado con `.zip.sha256` del proveedor:
`B9BBBB3ACECE000CBEEC994F856649354E52C773807841E78908374B24D658FD`
Registro de procedencia: `ffmpeg-portable\download.json`.
La URL de release es móvil: otro setup futuro puede descargar otra versión. El checksum del mismo proveedor detecta corrupción, no es una firma independiente.

Setup explícito (YA HECHO; repetir falla porque existe destino):

    python3 /root/recording-cuts/run_on_puma.py --setup

La ejecución normal nunca descarga binarios. No se cambió ExecutionPolicy. Para revertir, quitar exclusivamente las carpetas `Arturo\ffmpeg-portable` y `Arturo\recording-cuts` del usuario, después de conservar cualquier plan que interese; no se ejecutó esa limpieza.

Detalle necesario descubierto/probado: P: es un PSDrive de la sesión de pumassh, no necesariamente una unidad visible a programas nativos. El runner resuelve P: a `\\Polaris\Projects\...` antes de llamar a ffmpeg. Los videos permanecen en el share, se leen por SMB desde Windows y se escriben directamente al share. No hay copia de MP4 al disco local de Windows ni al VPS. El VPS solo recibió un JPG de evidencia de 179898 bytes; la prueba Linux usa un crudo que YA existía localmente antes de esta tarea.

## Uso reutilizable

Ver ayuda:

    /root/.venvs/nas-smb/bin/python /root/video-breakdown-235f/tools/nas/cut_recordings.py --help
    python3 /root/recording-cuts/run_on_puma.py --help

Crear un JSON de offsets elegidos tras revisar las grabaciones, por ejemplo `{"01A":1.0,"02A":0.6}`. Para un lote completo sin `--start` hacen falta todos sus nombres; para seleccionar tomas, repetir `--shot 1 --shot 2`. Se admite `--variant B`. No reutilizar un nombre de plan existente.

Plan Windows (sin abrir ni transferir los videos en VPS):

    python3 /root/recording-cuts/cut_recordings.py /root/desmenuzados-video/27_creatine-coffee_mx --recordings 'P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\input\recording' --output 'P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\cuts-aprobados-v1' --offsets /ruta/offsets-aprobados.json --mode exact --plan /ruta/plan-nuevo.json
    python3 /root/recording-cuts/run_on_puma.py --plan /ruta/plan-nuevo.json

No incluir `--execute` en el plan con rutas Windows desde Linux. Para ejecutar localmente, usar rutas locales ya existentes y añadir `--execute`. El script nunca invoca `get.py`, `put.py` ni publicación alguna. El alias junto al toolkit usa su mismo venv sin dependencias adicionales.

## Prueba real 1: herramienta Linux

Comando exacto ejecutado (stdout/stderr en `evidence/linux-exact.log`):

    python3 /root/recording-cuts/cut_recordings.py /root/desmenuzados-video/27_creatine-coffee_mx --recordings /root/recording-cuts/fixtures/recordings --output /root/recording-cuts/evidence/linux-exact --shot 1 --start 1 --mode exact --execute

Fixture: `fixtures/recordings/01A.mp4` es symlink al crudo preexistente `/root/desmenuzados-video/27_creatine-coffee_mx/recordings/toma1__20261202_221252.mp4` (50106387 bytes). No se descargó un video para esta prueba.

Resultado real:
- `/root/recording-cuts/evidence/linux-exact/01A_corte.mp4`: 20663982 bytes; ffprobe 2160x3840; duración 3.400000 s; sin matriz de rotación residual.
- Sus archivos `.mp4.jpg` y `.mp4.probe.json` son el cuadro extraído y los probes completos. Cuadro 2160x3840; inspeccionado visualmente: presentador de rojo señalando, vertical completo, no pared recortada.
- Ensayo adicional `evidence/linux-copy/01A_corte.mp4`: 26870623 bytes; dimensiones codificadas 3840x2160 + rotación 90; cuadro visible 2160x3840; duración 4.416000. Log `linux-copy.log`.
- Resumen independiente: `evidence/linux-summary.json`.

Comando ffprobe para repetir lectura:

    ffprobe -v error -show_streams -show_format -of json /root/recording-cuts/evidence/linux-exact/01A_corte.mp4

## Prueba real 2: Windows leyendo/escribiendo NAS, lote de 7

Planificación exacta ejecutada:

    python3 /root/recording-cuts/cut_recordings.py /root/desmenuzados-video/27_creatine-coffee_mx --recordings 'P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\input\recording' --output 'P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\_cuts-test-v1\batch' --start 1 --mode exact --plan /root/recording-cuts/evidence/windows-batch-plan.json

Se transfirió solo el JSON y se ejecutó este comando PowerShell mediante pumassh:

    & "$env:LOCALAPPDATA\Arturo\recording-cuts\cut-recordings.ps1" -Plan "$env:LOCALAPPDATA\Arturo\recording-cuts\windows-batch-plan.json"

Cada comando ffmpeg exacto y cada `OK <ruta> <bytes>` están en `evidence/windows-batch.log`. Lectura independiente posterior de 7 archivos/probes, con comprobación del conteo: `evidence/windows-batch-readback.log`.

Carpeta base NAS:
`P:\Tiktok\hamaca\edits\27_creatine-coffee_mx\_cuts-test-v1\batch\`
Equivalente UNC: `\\Polaris\Projects\Tiktok\hamaca\edits\27_creatine-coffee_mx\_cuts-test-v1\batch\`

| Archivo | Bytes MP4 | ffprobe ancho×alto | Duración s | Bytes JPG |
|---|---:|---|---:|---:|
| 01A_corte.mp4 | 20592233 | 2160×3840 | 3.400000 | 179898 |
| 02A_corte.mp4 | 17323734 | 2160×3840 | 2.733333 | 190019 |
| 03A_corte.mp4 | 54683168 | 2160×3840 | 8.100000 | 183942 |
| 04A_corte.mp4 | 36750484 | 2160×3840 | 5.575000 | 179704 |
| 05A_corte.mp4 | 54772773 | 2160×3840 | 7.000000 | 198973 |
| 06A_corte.mp4 | 1702087 | 2160×3840 | 0.300000 | 180735 |
| 07A_corte.mp4 | 35365995 | 2160×3840 | 5.425000 | 171767 |

Cada MP4 tiene además `.mp4.jpg` (todos 2160x3840) y `.mp4.probe.json` en la misma carpeta. El cuadro 01A se leyó por el toolkit NAS y se inspeccionó visualmente; copia local `evidence/windows-frame.jpg`. No se hizo revisión visual de los otros seis cuadros.

También se produjo una prueba exacta individual en `_cuts-test-v1\exact\01A_corte.mp4` (20592233 bytes), y copy en `_cuts-test-v1\copy\01A_corte.mp4` (26870623 bytes, 4.416000 s).

El puente reutilizable se ejercitó realmente con:

    python3 /root/recording-cuts/run_on_puma.py --plan /root/recording-cuts/evidence/windows-bridge-plan.json

Salida `evidence/windows-bridge.log`: WARNING por keyframes + OK del clip `_cuts-test-v1\bridge-copy\01A_corte.mp4`, 26870623 bytes. Readback posterior: `windows-bridge-readback.log` y `windows-bridge-ffprobe.json`. El SHA256 leído desde la PC del runner coincide con el archivo local.

Repetir el lote existente con el puente devolvió error `Destination exists` ANTES de cortar nada: `evidence/windows-no-clobber.log`. Para repetir pruebas positivas, elegir otra carpeta de salida y un nombre de plan nuevo.

## Criterios de aceptación y pendientes

Verificado:
- Lectura de tabla real depurada y JSON alternativo; mapeo ordinal 7 tomas de 27, planificación de 5 tomas de 28.
- Modos exact/copy reales en Linux y Windows.
- Lote real de las 7 grabaciones de 27 en Windows, sin mover MP4 al VPS.
- Dimensiones reales con ffprobe, JPGs decodificados y revisión visual de 01A en ambas plataformas.
- Rechazo de sobrescritura, offset obligatorio, fuente corta sin escribir, entradas inválidas: `python3 -m unittest -v test_cut_recordings` → `Ran 12 tests ... OK` (`evidence/tests.log`). Compilación Python y ayudas ejecutadas.
- ffmpeg portátil descargado, checksum validado y ejecutado sin admin/instalación global.

Pendiente/no probado:
- Arturo debe elegir/aprobar offsets editoriales por toma. El segundo 1 de estas pruebas no certifica que todo el diálogo/acción quepa en cada corte. La herramienta ajusta longitud al plan, no transcribe, sincroniza ni selecciona mejores acciones.
- 28 solo se planificó, no se cortaron sus crudos.
- No se implementó generador de GIF nuevo: el ejecutable portátil ya puede soportar el flujo existente, pero la entrega probada aquí son cortes + cuadros.
- No se probaron variantes B, HDR, codecs distintos de los crudos H.264/AAC actuales, interrupción SMB ni rollback automático.
- Código commiteado localmente; no hay remoto configurado para este directorio nuevo. No se creó repositorio remoto ni se subió nada, por el alcance de no publicación. Para aplicar commit+push falta indicar/autorizar el remoto de destino.
- Los artefactos de prueba se conservan; no se borró ni reemplazó material existente.
