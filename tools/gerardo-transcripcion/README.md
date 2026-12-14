# Scripts de transcripción del curso Gerardo Santiago (respaldo)

Dos épocas, dos carpetas. El detalle del curso (inventario, hashes, historial) está en el runbook
`operations/transcripcion-curso-gerardo-santiago.md` de Cacho.

## `pi/` — el que transcribió los 45 archivos (dic 2026, `transcripcion_pi\`)

Corre **en la PC de Arturo con GPU** (Windows), no en el VPS. Lee del NAS (`pi_videos\`) y escribe en
`transcripcion_pi\`, ambos bajo `\\100.91.254.118\Projects\Tiktok\Learning\gerardoSantiago_course`.

| Archivo | Qué es |
|---|---|
| `runner.py` | El runner (reanudable: salta el `.txt` cuyo hash ya coincide). Cargó los 5 de `05ManualDelCreador`, los 2 de `06ElCreadorTop` y las 38 `SesionesGrabadas` en 2,29 h. **Lleva el arreglo del bug de scope**: `import smbclient` a nivel de módulo porque `remote_verify()` es una función de módulo y usaba el global. |
| `watch.ps1` | Chequeo de «sigue vivo» para el cron vigilante (silencioso mientras corre). **Hay que borrar el cron cuando ya reportó.** |
| `launch.ps1`, `status.ps1`, `probe.py` | Lanzamiento, estado y sonda. |

- **Dónde vive en la PC:** `D:\staging\gerardo-pi\` (junto a `state.json`, `events*.jsonl`, `stdout.log`).
  El entorno (venv + modelos) queda en `D:\staging\hermes-transcription`.
- **Para relanzar en la PC**: copiar `runner.py` a `D:\staging\gerardo-pi\` y lanzarlo con
  `Invoke-CimMethod -ClassName Win32_Process -MethodName Create` — **`Start-Process` no sirve**: su hijo se
  desmonta al cerrar la sesión SSH y reporta un PID fantasma. Confirmar supervivencia re-listando el proceso
  desde una conexión nueva. El shell por defecto por SSH es `cmd.exe` y destroza las comillas de un
  `powershell -Command "…"`: dejar los `.ps1` en la máquina y llamarlos con `-File`.
- **Memoria**: en el VPS (3,9 GB) esto muere por OOM con audio largo; va en la PC con GPU y, si toca el VPS,
  en trozos de 8–10 min.

## `curso24/` — el histórico de las 24 lecciones (oct 2026, `transcripts\`)

- `runner.py`, `launch-vps.py`, `verify.py`, `HANDOFF.md`, `verification.json` (evidencia de la corrida:
  8/8 verificados, `FINISHED processed=5`). Los dos últimos videos se hicieron en la PC con GPU al
  reventar la memoria del VPS (`Memory cgroup out of memory`, 1,9 GB de RSS).
