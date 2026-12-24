---
title: Acceso a Polaris desde el VPS y orden de alternativas
created: 2026-10-28
updated: 2026-10-28
type: runbook
tags: [runbook, almacen, tailscale, cli]
status: active
confidence: high
related: [acceso-remoto-pumadeskasus, hardware-desktop-puma, transcripcion-curso-gerardo-santiago]
---

# Acceso a Polaris: elegir la ruta según el trabajo

Arturo pidió conservar los métodos anteriores y actualizar su prioridad. **Para operar sobre archivos de `Projects`, probar primero SMB directo VPS→NAS por Tailscale.** Windows no es intermediario obligatorio. La unidad `P:` pertenece a Windows; no es la carpeta compartida en sí. Reparar esa unidad o usar FilmCraft/otras aplicaciones Windows sigue siendo un trabajo distinto: ver [[acceso-remoto-pumadeskasus]] y [[hardware-desktop-puma]].

## Orden de opciones

1. **SMB directo desde vps-tools a `\\100.91.254.118\Projects`.** Usa las mismas credenciales protegidas que el wrapper anterior; no necesita SSH al NAS ni la computadora de Arturo encendida. Autenticación, listado y lectura con hash están verificados. El 2026-10-28 también se verificó por lectura de vuelta una escritura nueva de un MP4 de 3 303 002 bytes en `tiktok\hamaca\edits\07_ellis_if01`; esto prueba esa operación y destino, no rendimiento general con archivos grandes. Verifica cada destino nuevo antes de afirmar entrega.
2. **Windows por SSH, con recurso SMB por IP Tailscale o FQDN**, solo cuando el trabajo necesite Windows o el cliente directo no esté disponible. El adaptador temporal `/root/.hermes/cache/scratch/pumassh-nas-ip.py` cambia en memoria la raíz UNC del wrapper seguro, sin alterar el wrapper global ni el mapeo del escritorio. Se verificaron lectura/escritura por esa ruta en tareas anteriores; el 2026-10-28 también se copió el paquete FilmCraft Ellis if01 y se leyeron de vuelta proyecto, preview y 14 medios para comparar hashes (ver [[ttchop-filmcraft-video-tests]]). Esta verificación cubre ese destino; validar cada destino nuevo. FQDN probado en diagnóstico: `\\polaris.tail639785.ts.net\Projects`, con lectura/hash correctos. No confundir una prueba de lectura de ese FQDN con escritura verificada; esta copia tampoco prueba escritura del cliente SMB directo ni corrige el fallo por nombre corto de la opción 3.
3. **Wrapper histórico `/root/.local/bin/pumassh` con `\\Polaris\Projects`.** Se conserva para compatibilidad, diagnóstico y recuperación; actualmente falla en `New-PSDrive` por nombre corto. No reintentar indefinidamente ni tratar ese fallo como caída de todas las rutas. El acceso `\\192.168.0.2\Projects` también dio lectura/hash correctos desde Windows en el diagnóstico, pero la IP LAN debe verificarse de nuevo antes de usarla y no sustituye una ruta accesible directamente desde el VPS.

No cambiar DNS, credenciales, mappings, servicios o firewall para elegir una alternativa ya autorizada. No eliminar conexiones existentes para probar. La elección de transporte no amplía permisos de lectura/escritura de una tarea.

## Prueba directa ejecutada

- Origen: `vps-tools` (`100.116.242.53`). NAS: `100.91.254.118`, TCP/445 accesible por Tailscale.
- Entorno aislado: `/root/.hermes/cache/scratch/nas-direct-smb-venv/`, creado con `/usr/bin/python3.10 -m venv`; instalado `smbprotocol`, que expone el módulo Python `smbclient`. No se instaló un cliente global ni se montó un filesystem de Linux.
- Sesión directa con `encrypt=True`: autenticación exitosa usando el archivo privado ya existente. Se enumeraron los Markdown del curso y `reporte-curso.html`.
- Se leyó `\\100.91.254.118\Projects\tiktok\learning\gerardoSantiago_course\01TiktokShop.md`: **21277 bytes**, SHA-256 `f7b2908fdbd602633d329999027620b9570f6eb09936e89c120f8fe5d4738f47`, coincidente con la copia anterior.
- La prueba inicial de lectura no modificó ningún archivo. El 2026-10-28 se verificaron por SMB directo y lectura de vuelta en `P:\Tiktok\hamaca\edits\07_ellis_if01` cinco MP4s (la primera versión, tres clips actualizados y un montaje con música) y tres PNGs 540×540. Tamaños y hashes exactos están en [[ttchop-raw-asset-manual-edit]]. Son operaciones verificadas en ese destino; no se probó rendimiento de archivos grandes ni recuperación tras reboot.

El venv y el adaptador viven en **scratch sujeto a limpieza**, no son herramientas persistentes desplegadas para todos los agentes. Verificar existencia, dependencias y host real antes de delegar. Clonar Cacho no instala nada automáticamente. Para nuevas instalaciones aisladas, revisar compatibilidad y dependencias; no modificar Python global ni los entornos de transcripción ya usados en [[transcripcion-curso-gerardo-santiago]].

**Actualización 2026-11-17 — usar el entorno persistente.** La limpieza automática de `/root/.hermes/cache/scratch/` **borró** el venv de SMB (`nas-direct-smb-venv`) y otros directorios de trabajo, y un agente se detuvo porque el entorno ya no existía. El entorno vigente vive **fuera de scratch**:

```
/root/.hermes/tools/course-stt-venv/bin/python   # smbclient (smbprotocol) + faster-whisper 1.2.1
```

No volver a crear entornos de trabajo dentro de `scratch`; ahí solo van archivos temporales. Si se necesita otro entorno, crearlo bajo `/root/.hermes/tools/`.

Para transcribir en la **PC con GPU** (lo recomendado con audio largo) hay un procedimiento propio con sus trampas: [[transcripcion-gpu-pumadeskasus]].

## Reproducir lectura sin revelar credenciales

Esta receta lee el archivo privado solo internamente, nunca lo imprime ni coloca usuario/contraseña en argumentos. Requiere ejecutar con el Python del venv anterior. Las rutas de destino deben estar dentro del alcance autorizado.

```python
import os
import stat
import json
import hashlib
import smbclient

fd = os.open('/root/.config/pumassh/polaris.json', os.O_RDONLY | os.O_NOFOLLOW)
with os.fdopen(fd, 'r', encoding='utf-8') as handle:
    info = os.fstat(handle.fileno())
    if (not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid()
            or stat.S_IMODE(info.st_mode) & 0o077):
        raise RuntimeError('Unsafe credential permissions')
    credentials = json.load(handle)

server = '100.91.254.118'
root = r'\\100.91.254.118\Projects'
try:
    smbclient.register_session(server, username=credentials['username'],
        password=credentials['password'], encrypt=True, connection_timeout=10)
    credentials.clear()
    digest = hashlib.sha256()
    path = root + r'\tiktok\learning\gerardoSantiago_course\01TiktokShop.md'
    with smbclient.open_file(path, mode='rb') as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(block)
    print(digest.hexdigest())
finally:
    smbclient.reset_connection_cache()
```

El archivo privado y sus permisos siguen documentados en [[acceso-remoto-pumadeskasus]]; reutilizarlo no requiere copiarlo a repositorios, otros hosts o chats. No bajar a conexión sin cifrado por conveniencia. Ante un error, informar etapa, tipo y código sin volcar credenciales o payloads.

## Diagnóstico del nombre corto: conservar la distinción

El diagnóstico de Developer localizó el error nativo Windows **8** en `New-PSDrive` sobre `\\Polaris\Projects`, antes de leer archivos. El nombre corto resolvía a la misma IP Tailscale que sí funcionó; IP Tailscale, IP LAN y FQDN devolvieron el mismo hash. Por tanto no se confirmó cambio de IP, fallo general del NAS ni agotamiento de RAM física.

La hipótesis principal es estado de sesión, mapping o autenticación SMB ligado al alias corto; **la causa raíz sigue sin confirmarse**. El mapping global `P:` figuraba `Unavailable`, pero ya había aparecido así antes del wrapper, por lo que no demuestra qué cambió. No se limpiaron sesiones ni se reparó Windows. Informe privado local: `/root/.hermes/profiles/developer/workspace/nas-diagnostico/informe-2026-10-27.md`.

La ruta directa evita ese intermediario para archivos del NAS, pero **no repara `P:` ni acredita medios online en FilmCraft**. Si un `.fcproj` usa rutas Windows, siguen siendo necesarias verificación de esas rutas desde Windows y reapertura del proyecto. Tampoco convierte entregables pendientes de copiar al NAS en entregados: cada operación conserva su estado hasta lectura/hash de vuelta.

## Montar el share en un host Linux, cuando el que lo necesita es un navegador (2026-12-08)

El cliente SMB directo del VPS sirve para leer y escribir archivos, pero **no le da a un navegador un
selector de archivos** sobre el NAS. Cuando el trabajo es «subir grabaciones desde el NAS a la app»
(ttchop3, módulo 5), el share tiene que estar montado **en la máquina donde corre ese navegador**.
Verificado en el Pi (`100.117.79.114`, Raspberry Pi OS / Debian 13) con la **misma cuenta protegida**
del NAS (`username=vps`; el archivo privado no se imprime, no se copia al repo y no se teclea en ningún
lado — se pasa por **stdin**):

1. `sudo apt-get install -y -qq cifs-utils` (el Pi no lo traía). Ojo: después de instalarlo,
 `which mount.cifs` **sigue saliendo vacío** para el usuario normal — vive en `/sbin` y `sudo mount`
 lo encuentra igual.
2. Credenciales a un archivo protegido, leído del archivo privado y pasado por tubería:
 `python3 <script que imprime username/password> | ssh <host> "sudo tee /root/.smbcreds > /dev/null ; sudo chmod 600 /root/.smbcreds"`.
3. `sudo mkdir -p /mnt/nas && sudo mount -t cifs //100.91.254.118/Projects /mnt/nas -o credentials=/root/.smbcreds,uid=<usuario>,gid=<usuario>,iocharset=utf8,vers=3.0,file_mode=0644,dir_mode=0755`
4. Verifica con **tres** comprobaciones: `mount | grep /mnt/nas`, `df -h /mnt/nas` (dio 11 T, 8.6 T
 libres) y una **lectura real** del archivo que se va a usar (`dd if=… of=/dev/null bs=200000 count=1`).

El montaje **no sobrevive un reinicio** del host. No se dejó nada en el arranque ni se tocaron servicios.
El Pi quedó trabajando así el 2026-12-08 y con eso se subieron las grabaciones de los casos
`34_pechoabierto` (17 archivos) y `33_pelapapas` (19) al módulo 5 de ttchop3 — ver
[[ttchop3-llenar-publicacion]] para esa subida y su trampa.

## Escribir al NAS desde el VPS (el montaje `/mnt/polaris` es de SOLO LECTURA)

En vps-projects `/mnt/polaris` está montado **`ro`** (`//100.91.254.118/Projects on /mnt/polaris type cifs
(ro,…)`, cuenta `vps`), así que copiar ahí falla. Y **`smbclient` no está instalado** en el VPS. Lo que sí
funciona es un **segundo montaje, en lectura-escritura, sobre un punto aparte** (2026-12-11):

```bash
ssh vps-projects 'mkdir -p /mnt/polaris_rw && \
  mount -t cifs //100.91.254.118/Projects /mnt/polaris_rw \
  -o credentials=/root/.smb-polaris.cred,vers=3.0,uid=0,gid=0,file_mode=0755,dir_mode=0755'
# copiar, `sync`, verificar con sha256sum de origen y destino
ssh vps-projects 'umount /mnt/polaris_rw && rmdir /mnt/polaris_rw'
```

- El archivo de credenciales es **`/root/.smb-polaris.cred`** (claves `username` / `password`; **no
  imprimir su contenido**). No hay `/root/.config/pumassh/polaris.json` en el VPS.
- **Desmontar al terminar** y no dejarlo en el arranque: es un punto temporal, como el del Pi.
- Verifica siempre con **SHA-256 de origen y destino** antes de dar la copia por hecha.

## Carpetas nuevas para grabaciones (2026-12-21)

Arturo pidió 6 carpetas para subir sus grabaciones. Se crearon en `Tiktok/hamaca/edits/` con el siguiente número libre y sufijo provisional (el nombre del producto se pone cuando lo diga; renombrar antes de generar medios no cuesta nada):

- `57_grabacion_pendiente` · `58_grabacion_pendiente` · `59_grabacion_pendiente` · `60_grabacion_pendiente` · `61_grabacion_pendiente` · `62_grabacion_pendiente`

Estructura en cada una: `input/recordings/` (grabaciones crudas), `editables/`, `breakdown/`, `tools/`. Verificado por lectura de vuelta desde el montaje rw temporal; desmontado después.

## Incidente 2026-12-24: montaje rw colgado y reinicio de vps-projects

- `mount -t cifs … rw` se quedó en estado D (bloqueado) en vps-projects; fallo interno del cliente cifs del kernel (oops previo el 23-dic en `_cifsFileInfo_put`). Los procesos D no se pueden matar: solo un reinicio los libera.
- Acciones autorizadas por Arturo: 1) borrar carpetas falsas creadas en el disco local bajo `/mnt/polaris_rw` (sin montaje activo; no tocó el NAS); 2) reiniciar vps-projects.
- Tras el reinicio: `ttchop-server` y `ttchop-post` online (3002/3001); `ttchop-bot` estaba **parado antes del incidente** y sigue parado (no se arrancó). Montaje ro OK; rw OK con prueba de escritura.
- Carpetas 68–71 creadas en el NAS y verificadas (`input/recordings`, `editables`, `breakdown`, `tools`).
- Procedimiento para montar rw: `mount -t cifs … rw` con timeout; si se cuelga, no reintentar en bucle (cada intento deja un proceso D).
