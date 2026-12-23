---
title: Archivado de proyectos de video en el NAS (vault)
created: 2026-12-23
updated: 2026-12-23
type: runbook
tags: [runbook, disco, nas, video]
status: active
related: [diagnostico-espacio-disco-vps, archivo-nas-smb]
---

# Archivado de proyectos de video en el NAS (vault)

**Regla de Arturo (2026-12-23):** el VPS no es almacén. Al terminar cada video se empaqueta todo lo
necesario, se archiva en el NAS y **después** se borra del VPS.

## Qué se empaqueta (un zip por video)

1. **Videos de grabación** (las tomas originales con las que se grabó).
2. **Assets**: música, logos, tipografías, overlays, imágenes y cualquier insumo usado.
3. **Recetas**: guion, shotlist, plan de edición, comandos/scripts usados y el JSON de montaje.
4. **Solo el último render** (el que se entregó o está aprobado).

**No se archivan:** los renders descartados. Esos se borran del VPS sin archivar.

## Destino

`P:\Tiktok\hamaca\vault\` (en el NAS, vía `/root/.local/bin/pumassh`).

Nombre del zip: `AAAA-MM-DD_<canal>_<tema-corto>.zip` (ej. `2026-12-23_hamaca-azul_soltar-tendencia.zip`).

## Procedimiento

1. **Empaquetar en el VPS** (carpeta de trabajo del video): `zip -r` con los 4 grupos anteriores.
2. **Copiar al NAS** por la PC (`D:\staging\` como paso intermedio, como en el rescate de Gerardo).
3. **Verificar SHA-256** del zip en origen (VPS) y en destino (NAS). Deben coincidir. Si no, no seguir.
4. **Confirmar que el zip se puede abrir** (`zip -T` en el VPS, o listar el contenido en el NAS).
5. **Solo entonces** borrar del VPS la carpeta del proyecto y los renders descartados. Dejar constancia en el reporte: qué se borró y el SHA-256 del zip.
6. Anotar en la bitácora del caso (`log.md` de Cacho) la ruta del zip en el NAS y el SHA-256.

## Lo que NO se hace

- No borrar del VPS antes de verificar el hash en el NAS.
- No borrar renders que sean la entrega aprobada.
- No archivar material de terceros sin derecho (ver reglas de copyright de cada perfil).
