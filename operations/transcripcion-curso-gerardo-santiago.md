---
title: Transcripción del curso Gerardo Santiago
created: 2026-10-27
updated: 2026-11-17
type: runbook
tags: [runbook, pipeline, almacen]
status: active
confidence: high
related: [acceso-remoto-pumadeskasus, hermes-agentes, acceso-nas-polaris, transcripcion-gpu-pumadeskasus]
---

# Transcripción del curso Gerardo Santiago

**Estado al 2026-11-17: el curso está transcrito por completo (24 de 24).** Tras la ampliación de Arturo hay **24 MP4** en `videos\` y **24 TXT** en `transcripts\`, emparejados uno a uno, sin faltantes. Los dos últimos se hicieron **en la PC con GPU** ([[transcripcion-gpu-pumadeskasus]]): 239,5 s y 111,0 s de cómputo respectivamente.

Historial de esta ampliación:

- 2026-11-16: primer intento en el VPS. Publicó los dos del Manual del Creador (`05ManualDelCreador_04ComoEvitarYApelarInfracciones.txt` 5 571 B y `05ManualDelCreador_05ComoIngresarTuRFC.txt` 3 172 B), pero **murió por falta de memoria** con el video de 1,93 GB: el kernel registró `Memory cgroup out of memory: Killed process (python) anon-rss: 1891760kB`. Whisper cargaba los 70 minutos de audio completos en una máquina de 3,9 GB.
- 2026-11-17: los dos `06ElCreadorTop` se transcribieron en **PumaDeskAsus** con `device='cuda'`, reutilizando el runner del curso que ya existía ahí. Descarga a ~37 MB/s y transcripción a ~13× el tiempo real. Verificado por lectura directa del NAS con SHA-256, y los 22 TXT preexistentes revalidados antes y después para demostrar que no se tocaron.

**Regla que sale de esto:** para audio largo, transcribir en la PC con GPU; en el VPS solo con el audio **cortado en trozos de ~5 minutos**.

Los 22 TXT están verificados por lectura directa del NAS con SHA-256. Los MP4 originales se conservan intactos.

## Inventario verificado

Las 22 filas anteriores se verificaron el 2026-10-31; las dos últimas (`06ElCreadorTop`) el 2026-11-17.

| Video (MP4 en `videos\`) | Bytes MP4 | TXT en `transcripts\` | Bytes TXT | SHA-256 del TXT |
| --- | ---: | --- | ---: | --- |
| `01TiktokShop_01QueEsTiktokShop.mp4` | 212 984 048 | `01TiktokShop_01QueEsTiktokShop.txt` | 7 362 | `626866b66c6b089eab2c3a81cd9097f9575a8f661d462e207ae35db3b3c4f6c8` = |
| `01TiktokShop_02ComoFuncionaTiktokShop.mp4` | 118 614 256 | `01TiktokShop_02ComoFuncionaTiktokShop.txt` | 4 694 | `c540ffe5bec78686c1740922929e29c2bf473ae696552a3cd261efbf5119d075` = |
| `01TiktokShop_03ComoCrearVideosQueFacturen.mp4` | 265 588 848 | `01TiktokShop_03ComoCrearVideosQueFacturen.txt` | 9 115 | `c3278d748259c1a17d1eee4cfee9e83d207cc16491881450b994d2b739e4d6bb` = |
| `02SubeDeSeguidores_01CreaTuCuenta.mp4` | 40 013 436 | `02SubeDeSeguidores_01CreaTuCuenta.txt` | 3 580 | `74af0525be2a69567166b0ddf01bb7a9023ee15734057ab20377a638af315c31` = |
| `02SubeDeSeguidores_02ComoSubirDeSeguidores.mp4` | 144 943 272 | `02SubeDeSeguidores_02ComoSubirDeSeguidores.txt` | 9 158 | `ad75ed16edfa56f8031748fdac6110fdd763cfb3382fce808ee08bef799d6615` = |
| `02SubeDeSeguidores_03DesbloqueaTiktokShop.mp4` | 58 031 360 | `02SubeDeSeguidores_03DesbloqueaTiktokShop.txt` | 4 772 | `54387577804189935ac582c1caadaea917073d9b11b8c55eb56351f2166841d2` = |
| `02SubeDeSeguidores_04LoQueNoTienesQueHacer.mp4` | 194 410 684 | `02SubeDeSeguidores_04LoQueNoTienesQueHacer.txt` | 6 654 | `b8f4a4c1551feb2932788c764cbd7b83b6ab9f939eaa43d6eac38a021cd0a605` = |
| `03VentasYTiktoShop_01ComoCrearContenidoQueVenda.mp4` | 729 834 896 | `03VentasYTiktoShop_01ComoCrearContenidoQueVenda.txt` | 22 859 | `972b4cdb9a0294c88a9107efffe45e8300960cccef09bb84c61a4dfcdb897822` = |
| `03VentasYTiktoShop_02ComoEstudiarYReplicarContenido.mp4` | 334 019 334 | `03VentasYTiktoShop_02ComoEstudiarYReplicarContenido.txt` | 21 798 | `be4125e9a1ae3254b4c4d8d8b7e472cf31cb7a96d6905625f85b14f37493963a` = |
| `03VentasYTiktoShop_03MasterclassVentasEnTiktokShop.mp4` | 859 412 131 | `03VentasYTiktoShop_03MasterclassVentasEnTiktokShop.txt` | 24 443 | `c76cd14c44ae10f428e748ef4aa4ef8dc5470309b43a71120d90b38e07715dae` = |
| `03VentasYTiktoShop_04TemporadasEnTiktokShop.mp4` | 496 907 328 | `03VentasYTiktoShop_04TemporadasEnTiktokShop.txt` | 14 678 | `1768404f72cf9ab36c607587870a1df776eec409200f54e218c130220d5db165` = |
| `03VentasYTiktoShop_05MasterClassEscalaTuCuenta.mp4` | 668 586 047 | `03VentasYTiktoShop_05MasterClassEscalaTuCuenta.txt` | 27 215 | `c6c21dc6b3a1b65fe62057d2cb30e1d1882fe366f9a9535535c6d4e5415bdb05` = |
| `04Mentalidad_01ComoAsegurarResultadosEnTiktok.mp4` | 217 635 673 | `04Mentalidad_01ComoAsegurarResultadosEnTiktok.txt` | 7 368 | `9758febfadec5c8dfa90a11621f7bdf105b3573fdb572c0a848affbc48c8ccb8` = |
| `04Mentalidad_02ElProcesoDeCrearLaVidaQueDeseas.mp4` | 763 107 834 | `04Mentalidad_02ElProcesoDeCrearLaVidaQueDeseas.txt` | 16 967 | `0a70020c3c72cccd66a24a136d3500304514ba8811d5837ee945c7f328ab3485` = |
| `04Mentalidad_03ComoConvertirteEnElNumero1.mp4` | 1 065 636 223 | `04Mentalidad_03ComoConvertirteEnElNumero1.txt` | 24 051 | `af4d3b6cfd80494395726b91a44a3ace29393ac5612348d51c372baf80a5412e` = |
| `04Mentalidad_04ConstruyePerseveranciaYLograTusDeseos.mp4` | 1 307 418 043 | `04Mentalidad_04ConstruyePerseveranciaYLograTusDeseos.txt` | 27 334 | `983cba3d64b7066f95cefb109d73331042dbb91dae6ac7ed893831a268ed9d9d` = |
| `04Mentalidad_05FitnessOverBuisness.mp4` | 1 064 834 868 | `04Mentalidad_05FitnessOverBuisness.txt` | 22 931 | `b29159362ffcbf5cc562fa7786a01f74103130aa59c429215a6c310b5b98c49c` = |
| `05ManualDelCreador_01OrganizaTuTrabajo.mp4` | 1 265 730 163 | `05ManualDelCreador_01OrganizaTuTrabajo.txt` | 49 313 | `8f2b399def8decc4e8401d6c90b3562d127e7e81a3d021701ec605583a6e0a80` = |
| `05ManualDelCreador_02ManualParaCreadoresDeContenido.mp4` | 412 965 104 | `05ManualDelCreador_02ManualParaCreadoresDeContenido.txt` | 35 068 | `429caa46cf037b4dec51d44959145bf4d531b1c76cd2d7ee9cbafc9b0324ebe2` = |
| `05ManualDelCreador_03EstrategiaParaGanerEnTiktok.mp4` | 259 424 420 | `05ManualDelCreador_03EstrategiaParaGanerEnTiktok.txt` | 19 939 | `462fa567e141fbb35a44d9446ae0060c6d11939e77cba30428c137715d875429` = |
| `06ElCreadorTop_01ConvierteteEnUnCreadorTop.mp4` | 1 933 075 596 | `06ElCreadorTop_01ConvierteteEnUnCreadorTop.txt` | 54 177 | `d98e0fa7b44770f6aa6984ca621a62d6dbadfaec2dfa092a3082c4d00443ef06` |
| `06ElCreadorTop_02Masterclass.mp4` | 1 007 219 844 | `06ElCreadorTop_02Masterclass.txt` | 40 345 | `2150f1332316d6f1083b01d42727c715b3d1ebc2b2ad82a4c84e82c398b3f681` |

## Cómo se llegó ahí

La primera corrida documentada cubrió **ocho** MP4 (módulos 01TiktokShop, 02SubeDeSeguidores y el primer video de 03VentasYTiktoShop); cerró el 2026-10-26 a las 17:59:32 +0100 con `FINISHED processed=5 verified=8/8`. Después siguieron los demás lotes hasta completar los 20:

| Lote | Videos | Cierre |
| --- | ---: | --- |
| `gerardoSantiago_transcription` (original) | 8 | 2026-10-26 17:59 |
| `new_batch` | 2 | 2026-10-27 03:01 |
| `queued_batch` | 1 | 2026-10-27 04:54 |
| `mentalidad_batch` | 3 | 2026-10-27 11:30 |
| `mentalidad04_queue` | 1 | 2026-10-27 14:34 |
| `fitness05_batch` | 1 | 2026-10-28 02:49 |
| `developer/workspace/course-transcription` (Manual del Creador) | 3 | 2026-10-28 |

- La carpeta `transcripts\` es la ubicación **final** de los TXT. El primer lote publicó en `videos\`; después los archivos se organizaron en `transcripts\`. Al publicar algo nuevo, confirmar la carpeta destino en vez de asumir `videos\`.
- Alcance histórico a mencionar por precisión: el primer encargo listaba ocho MP4 explícitos en `manifest.json`; `2026-10-26 22-57-34.mp4` apareció después y quedó fuera de aquel lote, pero **ese archivo ya no está en la carpeta** y los 20 MP4 actuales sí tienen transcripción.
- Un TXT es una transcripción **automática** (faster-whisper small, CPU int8, `language='es'`, sin marcas de tiempo); los hashes prueban identidad de bytes, no fidelidad literal. Para exactitud habría que escuchar y revisar a mano.

## Dónde quedó el detalle técnico del primer lote

- Worker: `/root/.hermes/profiles/jr_developer/cache/scratch/gerardoSantiago_transcription/` (`pipeline.py`, `progress.json`, `pipeline.log`, `staging/`, `venv/` 3.10, `models/`), con los lotes siguientes como subcarpetas. No son parte de Cacho; no copiar aquí videos, audio ni el texto íntegro del curso.
- Python 3.10.12 aislado con `faster-whisper` 1.2.1 (el 3.14 de Hermes no soportaba sus dependencias) y `/usr/bin/ffmpeg` para convertir a WAV PCM mono 16 kHz. El STT global de [[hermes-agent]] no se tocó.
- Acceso al NAS de ese pipeline histórico: PowerShell por [[acceso-remoto-pumadeskasus]] con `FileStream` remoto (la unidad `P:` es un PSDrive de esa invocación, no una unidad nativa). **Para lecturas nuevas, usar la ruta SMB directa de [[acceso-nas-polaris]]**: así se releyeron y hashearon los 20 TXT el 2026-10-31.
- Publicación: fragmentos de 3072 bytes a un temporal, verificación de tamaño y SHA-256, movimiento sin sobrescribir y relectura del destino; estado con reemplazo atómico en `progress.json` y `flock` en `pipeline.lock` para evitar dos instancias.

## Inspección segura (no relanzar por rutina)

Para los pendientes de 2026-11-17, la ruta es **la PC con GPU** ([[transcripcion-gpu-pumadeskasus]]): el runner vive en `D:\staging\hermes-transcription-course\runner.py` y deja eventos en `events.jsonl` / `events2.jsonl`. Lo de abajo documenta el pipeline histórico del VPS.

```bash
# 1) Cualquier proceso activo
ps -eo pid,cmd | grep '[p]ipeline.py' || true
# 2) Últimos hitos del primer lote
tail -30 /root/.hermes/profiles/jr_developer/cache/scratch/gerardoSantiago_transcription/pipeline.log
# 3) Estado real en el NAS (SMB directo, cifrado): contar MP4 en videos\ y TXT en transcripts\
#    Se usó el venv aislado /root/.hermes/cache/scratch/nas-direct-smb-venv con smbclient.
```

Si en el futuro falta un TXT o su hash no coincide con esta tabla, investigar antes de ejecutar o sustituir nada. No leer ni imprimir el archivo de credenciales; no usar `continue_remaining.py` ni `copy_small.py` (herramientas preparatorias antiguas con garantías inferiores). Comprobar `df -h /root` y `free -h` antes de cualquier reanudación: copiar un MP4 y su WAV ocupa disco local.

Relacionado con el inventario de hardware [[hardware-desktop-puma]] y la operación de agentes [[hermes-agentes]].

## 2026-12-11 — `transcripcion_pi\` y lo que falta de verdad (las 38 sesiones)

Arturo pidió transcribir **todos** los videos que quedaron en `pi_videos\`. Al revisarlo se aclaró:

- **Las 24 lecciones del curso YA estaban transcritas** (arriba, nov 2026) en `transcripts\`, con nombres
  planos. Se volvieron a transcribir 17 en `transcripcion_pi\` (estructura por módulo, que es lo que pidió
  Arturo) **antes de descubrir que ya existían** → **1 h 36 min de cómputo redundante**. Lección: leer esta
  página ANTES de despachar el trabajo a un agente.
- **Lo que falta de verdad son las 38 sesiones** de `pi_videos\SesionesGrabadas\` (~54 h de audio): **no
  tienen transcripción en ninguna parte**. Van a `transcripcion_pi\SesionesGrabadas\`.
- **Camino de transferencia (verificado):** el VPS **lee y escribe el NAS por SMB** —
  `/root/.venvs/nas-smb/bin/python` + credenciales en `/root/.config/pumassh/polaris.json`, servidor
  `100.91.254.118`, `smbclient.register_session(..., encrypt=True)`. El audio se extrae **en la PC** con su
  ffmpeg (que lee `P:` **solo vía `pumassh`**, no por `ssh` crudo), se deja en el NAS y el VPS lo lee.
  **Nunca copiar los videos completos** (26 GB).
- **Memoria:** partir los audios en **trozos de 8–10 min**. El OOM de arriba se repitió el 2026-12-11 con
  un video de 32 min (`anon-rss: 1887540kB`).
- **Mapeo 18–24 (verificado byte a byte):** 6 de 7 coinciden por tamaño exacto; `20.mp4` local **no sirve**
  (es el video equivocado) — el bueno es `pi_videos\05ManualDelCreador\03EstrategiaParaGanerEnTiktok.mp4`.
## 2026-12-13 — El job de la PC murió a los 3 min (bug de scope) y se relanzó

- **Qué pasó:** el runner de la PC (`D:\staging\gerardo-pi\runner.py`, lanzado el 2026-12-12 08:38 JST)
  **murió a los 3 min** con `NameError: name 'smbclient' is not defined` dentro de `remote_verify()`.
  Causa: ese helper es **de módulo**, pero usaba el global `smbclient`, que se importaba **dentro de
  `run()`** (scope local) → el global nunca existía. Alcanzó a transcribir el primer video (3 774 s,
  964 segmentos) y **no publicó nada**: dejó un `.tmp` huérfano en el NAS. Nadie lo notó hasta 27 h
  después porque **no había vigilante**.
- **Arreglo:** `import smbclient` a nivel de módulo (y fuera el import interno). Lección de código:
  **un helper de módulo no ve un import hecho dentro de otra función** — el import va donde lo vea
  quien lo usa.
- **Limpieza y relanzamiento (2026-12-13):** se borró el `.tmp`, se archivó `events.jsonl` →
  `events.run1.jsonl`, se limpió `state.json`/`stage`, y se relanzó con `Win32_Process.Create`.
  **Verificado:** publicó `05ManualDelCreador/01OrganizaTuTrabajo.txt` (49 913 B) y siguió con el 02.
- **Vigilante nuevo (para no repetir el silencio):** cron `no_agent` **`7b32db8fd948`** («Vigilante:
  transcripciones Gerardo Santiago (PC GPU)»), **cada 30 min**, script
  `~/.hermes/scripts/gerardo-pi-watchdog.py` → corre `D:\staging\gerardo-pi\watch.ps1` en la PC;
  **silencioso mientras el runner vive**; cuando ya no está manda UNA línea (n/N verificados + cierre o
  error) y deja un marcador para callarse. **Quitar el cron cuando reporte.**
- **Pitfall:** el shell por defecto por SSH de la PC es **cmd.exe** y destroza las comillas anidadas de
  un `powershell -Command "…"` → para leer estado hay que dejar un **`.ps1` en la PC** y llamarlo con
  `-File`.

### Cierre 2026-12-13 — el curso quedó transcrito por completo en `transcripcion_pi\`

El job relanzado (ver arriba) **terminó bien**: `finished: 45 hechas, 0 saltadas` en **2,29 h** (14:40 → 17:00 JST
del 2026-12-13). Inventario verificado leyendo el NAS:

| Carpeta | `.txt` | Tamaño |
| --- | ---: | ---: |
| `05ManualDelCreador` | 5 | 98 KB |
| `06ElCreadorTop` | 2 | 92 KB |
| `SesionesGrabadas` | 38 | 2 020 KB |
| **Total** | **45** | **2,2 MB** |

- **Sin temporales huérfanos** (se revisó que no quede ningún archivo que no sea `.txt`).
- Formato: segmentos unidos por espacios, igual que los 17 que ya existían en esa carpeta.
- **El vigilante se quitó al cerrar** (cron `7b32db8fd948`), como manda la regla: un vigilante que sigue avisando
  de algo ya terminado entrena a ignorar las alertas.

## 2026-12-14 — Reporte de estudio del curso (encargo a `developer`)

Arturo: *«imagínate que eres un vendedor de TikTok Shop affiliate profesional, te paso las
transcripciones… hazme un reporte de en cuál video está la información más importante, el orden en que
debo verlos, y dame esa información importante, en un reporte con buen layout en HTML. Y tú evalúalo.»*

- **Entregable publicado:** https://lemonsushi.com/uploads/vps2/curso-gerardo/index.html
  (431 583 B, SHA-256 `251329c0…9ed9`) + `datos-reporte.json`. **Verificado por HTTP 200 con User-Agent
  de navegador y hash idéntico al local**; copia local en `/root/curso-gerardo/reporte/` y copia en el
  NAS (`…\gerardoSantiago_course\reporte\`), las dos con el mismo hash. QA en Chrome local (CDP) a
  360/390/768/1280 px, sin errores JS ni desbordes móviles.
- **Qué trae:** decisión de estudio → ruta por fases → «solo 3 horas» (135 min de pasajes + 45 de
  aplicación) → **ranking de los 62 archivos con buscador y tiers** (10 imprescindibles · 29 muy útiles ·
  8 útiles · 15 opcionales) → información por 12 temas con cita literal y archivo → 5 contradicciones
  entre sesiones → evaluación → qué aplicaría primero → método y límites.
- **Corrección al inventario:** el corpus son **62 archivos únicos** (24 lecciones + 38 sesiones), no 45 —
  los 45 eran el último lote de transcripción (7 lecciones de los módulos 05–06 + las 38 sesiones).
- **Cómo se hizo:** despacho al perfil `developer` (`hermes -p developer chat -c "TAREA: …" -q "$(cat
  /root/curso-gerardo/BRIEF-developer.md)"`, 22 m 55 s, 79 llamadas). El brief, el corpus copiado y los
  intermedios viven en `/root/curso-gerardo/` (`analisis/` con `notas*.jsonl`, `sintesis.json`,
  `build_report.py`, `test_report.py`).
- **Pendiente menor:** los scripts del reporte no son repo Git; si se quiere reproducir, `build_report.py`
  + los `.jsonl` de `analisis/` son la entrada.

## 2026-12-14 — Los scripts, respaldados en el repo

Los dos runners ya no viven solo en un `workspace` o en el `D:\` de la PC (que se pueden podar o perderse):
quedaron en **`tools/gerardo-transcripcion/`** con un `README.md` que dice cuál es cuál y cómo relanzarlos.

- **`pi/runner.py`** (+ `watch.ps1`, `launch.ps1`, `status.ps1`, `probe.py`) — el que hizo los 45 de
  `transcripcion_pi\`: reanudable, corre en la **PC con GPU**, con el arreglo del bug de scope
  (`import smbclient` a nivel de módulo). Copia viva en la PC: `D:\staging\gerardo-pi\` (verificado por
  listado: `runner.py` 9 386 B, mismo tamaño que la copia del VPS).
- **`curso24/`** — el histórico de las 24 lecciones (`runner.py`, `launch-vps.py`, `verify.py`, `HANDOFF.md`,
  `verification.json`).
