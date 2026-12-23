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

## Cómo llegar al NAS (probado 2026-12-23)

El NAS **no es una ruta del VPS**. Se alcanza por la PC de casa (PumaDeskAsus), que monta la unidad `P:` apuntando a `\\Polaris\Projects`.

- **Comando PowerShell en la PC:** `/root/.local/bin/pumassh "<comando>"`. El wrapper monta `P:` solo, con credenciales guardadas en `/root/.config/pumassh/polaris.json` (no se imprimen). Sin argumentos lista `P:\`.
- **Copiar un archivo del VPS a la PC (intermedio):**
  `scp -i /root/.ssh/id_ed25519_pumadeskasus -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=12 <archivo.zip> 'puma_@100.126.157.51:D:/staging/vault/'`
  - Archivos grandes (GB): correr el `scp` en segundo plano (`background=true`, `notify=true`) y esperar la notificación; no bloquear el turno.
- **Copiar de la PC al NAS:**
  `pumassh "New-Item -ItemType Directory -Force -Path 'P:\Tiktok\hamaca\vault' | Out-Null; Copy-Item -LiteralPath 'D:\staging\vault\<archivo>.zip' -Destination 'P:\Tiktok\hamaca\vault\' -Force"`
- **Verificar SHA-256** en la PC y en el VPS, y comparar los dos:
  - VPS: `sha256sum <archivo>.zip`
  - PC/NAS: `pumassh "(Get-FileHash -LiteralPath 'P:\Tiktok\hamaca\vault\<archivo>.zip' -Algorithm SHA256).Hash"`
  - Deben ser idénticos (sin distinguir mayúsculas).
- **Limpiar el intermedio** al final: `pumassh "Remove-Item -LiteralPath 'D:\staging\vault\<archivo>.zip' -Force"`.

**Trampas conocidas:**
- Las rutas con espacios o `$` rompen el quoting de PowerShell. Usar comillas simples y evitar variables dentro del comando.
- `Get-ChildItem -Directory` no existe en esta versión de PowerShell: usar `Where-Object { $_.PSIsContainer }`.
- Nunca imprimir el contenido de `polaris.json`.

## Procedimiento

1. **Empaquetar en el VPS** (carpeta de trabajo del video): `zip -r` con los 4 grupos anteriores.
2. **Copiar al NAS** siguiendo "Cómo llegar al NAS" (scp a `D:\staging\vault\`, luego `Copy-Item` a `P:\Tiktok\hamaca\vault\`).
3. **Verificar SHA-256** del zip en origen (VPS) y en destino (NAS). Deben coincidir. Si no, no seguir.
4. **Confirmar que el zip se puede abrir** (`zip -T` en el VPS, o listar el contenido en el NAS).
5. **Solo entonces** borrar del VPS la carpeta del proyecto y los renders descartados. Dejar constancia en el reporte: qué se borró y el SHA-256 del zip.
6. Anotar en la bitácora del caso (`log.md` de Cacho) la ruta del zip en el NAS y el SHA-256.

## Variaciones de un video pasado

Cuando se quiere hacer una variación de un video ya archivado, el ciclo es:

1. **Traer el video pasado del NAS al VPS.** Descargar el zip desde `P:\Tiktok\hamaca\vault\` a la PC (`Copy-Item` a `D:\staging\vault\`), luego scp de la PC al VPS. Verificar SHA-256 contra el registrado en la bitácora antes de usarlo.
2. **Descomprimir en una carpeta de trabajo nueva** del VPS y hacer la variación. No modificar el zip original.
3. **Archivar la variación nueva** con el procedimiento de arriba (zip, NAS, SHA-256, verificación).
4. **Borrar del VPS el video pasado** (la carpeta descomprimida y el zip traído). Es seguro porque ya vive archivado en el NAS: antes de borrar, confirmar que su SHA-256 en el NAS sigue igual al registrado. Si no coincide, no borrar y avisar.
5. Anotar en la bitácora del caso: de qué video pasado sale la variación, su zip de origen y el SHA-256 de la nueva.

## Lo que NO se hace

- No borrar del VPS antes de verificar el hash en el NAS.
- No borrar renders que sean la entrega aprobada.
- No archivar material de terceros sin derecho (ver reglas de copyright de cada perfil).

## Papelera temporal (`/root/papelera_temp/`)

Proyectos pasados que no están en uso activo se mueven a `papelera_temp/sin_usar/`. Regla de Arturo (2026-12-23): cada vez que se use información de un proyecto de `sin_usar/`, se mueve a `papelera_temp/usado/` antes de trabajar con él. Mover no borra; borrar sigue requiriendo la confirmación de Arturo y una copia verificada en el NAS. Detalle en `/root/papelera_temp/README.md`.
