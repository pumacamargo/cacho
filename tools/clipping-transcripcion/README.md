# Transcripción del material de una campaña de clipping

Runner para transcribir el video de una campaña de clipping en la **PC con GPU** (`PumaDeskAsus`,
`100.126.157.51`, usuario `puma_`), leyendo el material del NAS por SMB. El procedimiento y los pitfalls
viven en el skill **`nas-gpu-transcription`**; esto es el artefacto.

## Piezas

| Archivo | Qué es |
| --- | --- |
| `runner_clipping.py` | El runner: credenciales por stdin (o `NAS_CRED_FILE`), copia con hash, GPU, publica `.txt` + `.srt` junto al video con `tmp` + rename y lectura de vuelta. |
| `inventory.json` | El inventario congelado: la campaña, la ruta `input\`, el idioma y el video con sus bytes/mtime. |
| `run.bat` | Lanzador por `cmd` (redirige credenciales, stdout y stderr). |

## Uso (una campaña por corrida)

1. Copia los tres archivos a `D:\staging\hermes-transcription-clipping\` en la PC y edita `inventory.json`
   (video, bytes, mtime, idioma).
2. Deja las credenciales del NAS en `C:\Users\puma_\.nas-cred.json` (ACL restringida; nunca en argumentos).
3. Lanza **desprendido**: `Invoke-CimMethod -ClassName Win32_Process -MethodName Create` con
   `cmd.exe /c D:\staging\hermes-transcription-clipping\run.bat`. Para trabajos de pocos minutos también vale
   `Start-Process … -PassThru` + `Wait-Process` en la misma sesión SSH.
4. Sigue el avance por `events.jsonl`; el resultado verificado queda en `manifest.json`.

## Estado de la primera corrida (campaña Aato 01, Tastebuds)

- `OV MASTER_YT Kitchens3.0.mp4` (520 185 854 bytes, 16:42, inglés) → `.txt` 16 432 bytes
  (SHA-256 `4f72eda8…`, 564 segmentos) y `.srt` 36 063 bytes, en `Clipping\Aato\01\input\` del NAS.
- 74 s de inferencia en la RTX 2060 (~13.5× el tiempo real).
