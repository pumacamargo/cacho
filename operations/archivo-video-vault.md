---
title: Archivado de proyectos de video en el NAS (vault)
created: 2026-12-23
updated: 2026-12-23
type: runbook
tags: [runbook, disco, nas, video]
status: active
related: [diagnostico-espacio-disco-vps, papelera-temp]
---

# Archivado de proyectos de video en el NAS (vault)

**Regla de Arturo (2026-12-23):** el VPS no es almacén. Al cerrar cada caso se empaqueta, se copia al NAS, se verifica y **solo después** se borra del VPS. Esta página es la **fuente única**: el procedimiento completo vive aquí (no en una copia suelta de una skill). Las skills de los agentes de video apuntan a esta página.

Script: `/root/cacho/tools/vault/archivar_zip.py` (`python3 -I archivar_zip.py <carpeta> <proyecto>`: ZIP_STORED, zip64, `testzip()` y SHA-256 en una pasada, y marca `completo: true` solo si entradas y tamaños cuadran con la carpeta).

## Qué entra en el zip

1. Grabaciones originales (las tomas tal como llegaron).
2. Assets: voces, portada, música, overlays, imágenes usadas.
3. Recetas: guion, lista de tomas, plan de edición, scripts, JSON de montaje y props.
4. **Solo el último render aprobado.** Los renders intermedios o descartados no se archivan: se borran con el resto del VPS.

Nombre: `AAAA-MM-DD_<canal>_<tema-corto>.zip`. Dentro del zip, carpetas por grupo: `1_grabaciones_originales/`, `2_assets/`, `3_recetas/`, `4_render_aprobado/`.

**Destino:** `P:\Tiktok\hamaca\vault\` (NAS, vía la PC de casa).

## Procedimiento

0. **Orden del cierre:** el caso va primero registrado en ttchop3 y con su bitácora hecha (Arturo pide «bitácora y tt3» antes de archivar). El archivo es lo último, no sustituye al registro.
1. **Identificar el host** donde están las carpetas (`find / -xdev -maxdepth 4 -name <carpeta>`) y anotarlo. Inventario, zip y borrado se hacen en ese mismo host.
2. **Empaquetar** con `archivar_zip.py`, o con `zip -r` seguido de `zip -T`. **Antes de seguir, compara** el número de entradas del zip con `find <carpeta> -type f | wc -l` y la suma de tamaños con la de la carpeta. Si no coinciden, para. Un lote: una carpeta por llamada, cada una con su verificación antes de la siguiente.
3. **Hash de origen:** `sha256sum <zip>` en el host donde está el archivo.
4. **Llegar a la PC:** el NAS no es una ruta del VPS. Se alcanza por la PC de casa (PumaDeskAsus). Si el `scp` directo falla con `Identity file not accessible` o `Host key verification failed`, haz el salto VPS → host del agente → PC. Para copias de GB usa `terminal(background=true, notify_on_complete=true)` y espera la notificación con `process_manage`.
   - Copiar del VPS a la PC (intermedio): `scp -i /root/.ssh/id_ed25519_pumadeskasus -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=12 <zip> 'puma_@100.126.157.51:D:/staging/vault/'`
5. **Destino en la PC:** `D:\staging\vault\` (intermedio). Luego `/root/.local/bin/pumassh "Copy-Item -LiteralPath 'D:\staging\vault\<zip>' -Destination 'P:\Tiktok\hamaca\vault\' -Force"`. `pumassh` monta `P:` por sí solo; una sesión SSH plana puede ver `P:` como `Unavailable`.
6. **Hash en destino:** `pumassh "(Get-FileHash -LiteralPath 'P:\Tiktok\hamaca\vault\<zip>' -Algorithm SHA256).Hash"`. Debe coincidir con el de origen (sin distinguir mayúsculas) y con el intermedio de la PC.
7. **Prueba de lectura desde el NAS:** `Expand-Archive` a una carpeta temporal en `D:\` y contar archivos y bytes. No ejecutes `zip -T` ni `unzip -t` directamente sobre el zip del NAS: por CIFS tardan minutos y bloquean la sesión.
8. **Solo con los hashes iguales y la lectura OK:** borra el intermedio de la PC (`Remove-Item`), luego la carpeta de trabajo y el zip del VPS.
9. **Bitácora:** ruta en el NAS, SHA-256, qué se borró y qué se descartó, en `log.md`. Commit y push en una llamada aparte, solo los paths tocados.

## Trampas

- **El hash prueba que la copia es igual al zip, no que el zip tenga todo.** Antes de borrar la carpeta de origen exige `completo: true` de `archivar_zip.py`. Un zip de 16 MB para una carpeta de 444 MB es señal de archivos perdidos, aunque el hash coincida.
- **Nombra el host en cada paso.** Inventario, zip y borrado en el mismo host, y el reporte dice cuál. Confundir dos máquinas hizo que se borraran copias parciales y se diera por archivado algo que no lo estaba.
- **Lectura desde el NAS es un control aparte.** Si la lectura falla con `unexpected network error`, el archivo no está verificado: no borres la carpeta ni el intermedio, y reintenta antes de sustituir el zip.
- **Un zip del NAS que ya no es el bueno se renombra, no se borra.** Si una copia parcial ocupa el nombre, renómbrala `_vps-parcial` antes de subir la completa; puede ser el único registro de esos bytes.
- **Reporta «borrado» solo después de comprobar que ya no existe** (`ls -d`). Un borrado que falló se reporta como fallido.
- **Si un hash no coincide, para y avisa.** No borres nada con un hash distinto o sin verificar.
- **Montaje temporal RW en el VPS** (`mount -t cifs` con las credenciales del runbook) solo si la vía de la PC no sirve. Una copia grande con `cp` excede el límite de 180 s: lánzala en segundo plano. Al terminar, `umount` (usa `umount -l` si se cuelga) y `rmdir`.
- **Matar procesos colgados:** por PID concreto, nunca `pkill -f` por patrón.
- **Comillas en PowerShell:** rutas con espacios o `$` rompen el quoting. Comillas simples, sin variables dentro del comando. `Get-ChildItem -Directory` no existe en esta versión: usa `Where-Object { $_.PSIsContainer }`.
- **Carpeta que no aparece en el VPS:** no la des por archivada. Búscala con `find / -xdev -name <nombre>`; si tampoco aparece, repórtalo y no toques nada.
- **Lote con fallo a mitad:** para en esa carpeta y deja el estado tal cual.
- **Nunca imprimir** `/root/.config/pumassh/polaris.json` ni las credenciales de montaje.

## Variaciones de un video pasado

1. **Traer el video pasado del NAS:** `Copy-Item` a `D:\staging\vault\`, luego scp de la PC al VPS. Verificar SHA-256 contra el registrado en la bitácora antes de usarlo.
2. **Descomprimir en una carpeta de trabajo nueva** y hacer la variación. No modificar el zip original.
3. **Archivar la variación nueva** con el procedimiento de arriba.
4. **Borrar del VPS el video pasado** (la carpeta descomprimida y el zip traído), solo si su SHA-256 en el NAS sigue igual al registrado. Si no coincide, no borrar y avisar.
5. Anotar en la bitácora de qué video pasado sale la variación, su zip de origen y el SHA-256 de la nueva.

## Papelera temporal

Proyectos pasados que no están en uso activo se mueven a `papelera_temp/sin_usar/`. Cada vez que se use información de un proyecto de `sin_usar/`, se mueve a `papelera_temp/usado/` antes de trabajar con él. Mover no borra; borrar requiere la confirmación de Arturo y una copia verificada en el NAS. Detalle en [[papelera-temp]].

## Lo que NO se hace

- No borrar del VPS antes de verificar el hash en el NAS y la lectura.
- No borrar renders que sean la entrega aprobada.
- No archivar material de terceros sin derecho (ver reglas de copyright de cada perfil).
