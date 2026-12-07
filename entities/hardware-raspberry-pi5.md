---
title: Raspberry Pi 5
created: 2026-10-10
updated: 2026-12-07
type: entity
tags: [infra]
status: active
confidence: high
---

# Hardware: Raspberry Pi 5

Raspberry Pi 5 de Arturo, en la red Tailscale como nodo `pi5puma01`.

## Red

- **IP Tailscale**: `100.117.79.114`
- **Nodo**: `pi5puma01`
- **OS**: Debian 13 (trixie), kernel `6.18.50+rpt-rpi-2712`. Escritorio Wayland/labwc con
  **salida virtual headless** (`NOOP-1`, 1920x1080) — **sin monitor físico**. lightdm con
  **autologin** (`autologin-user=pi`, sesión `rpd-labwc`).

## Uso

Disponible como dispositivo para **proyectos** de Arturo. Detalles de modelo,
RAM y servicios por documentar. Parte del inventario: [[hardware-inventario]].
Uso típico en proyectos de [[arturo]].

## Pendiente

- Completar modelo/RAM/modelo 4GB/8GB y qué corre.

## 2026-12-07 — su Chromium dejó de cargar páginas

### Síntoma

Tras un reinicio, el Chromium del Pi (build `+rpt` de Raspberry Pi en Debian 13 trixie)
dejó de cargar **cualquier** página: carga archivos locales ✓, hace sus propias peticiones
internas ✓, pero las páginas quedan **en blanco** ✗ — la petición nunca completa
(`--dump-dom` con timeout devuelve un body vacío). `curl`/`wget`/`openssl`/`nc`/python sí
funcionan ✓.

**Probado y descartado** (NO es la causa): DNS del sistema, DoH, IP fija,
`--host-resolver-rules`, proxy (ninguno), firewall y Tailscale, extensiones del sistema
(ninguna), lanzador vs binario directo, sandbox, GPU, `--single-process`,
`--in-process-gpu`, sin QUIC, `/dev/shm` (4 GB libres), políticas (ninguna), reinstalar el
paquete (153→156) y reiniciar. Tampoco es DNS/TLS/QUIC/IPv6: el netlog muestra que
`example.com` resuelve, completa el handshake TLS y hasta el TCP a `http://127.0.0.1`.

### Causa raíz (confirmada con evidencia)

El **keyring por defecto del usuario `pi` (`Default_Keyring`) está bloqueado** (locked) y
no hay forma de desbloquearlo: la Pi es headless (sin monitor) y arranca con **autologin**,
así que `pam_gnome_keyring` no recibe contraseña con la que desbloquearlo. Chromium en
Linux usa por defecto el backend **`gnome-libsecret`** (OSCrypt + gestor de contraseñas)
por el bus de sesión D-Bus; al necesitar el keyring durante la navegación, `libsecret`
llama a `org.freedesktop.secrets` → `ReadAlias("default")` → `Unlock(Default_5fKeyring)` →
`Secret.Prompt` y **se queda esperando indefinidamente** el prompt de desbloqueo, que nadie
responde. Mientras esa llamada D-Bus está pendiente, la navegación se atasca: la petición
se crea pero nunca arranca su job (se cuelga justo tras `COMPUTED_PRIVACY_MODE` en el
netlog). Por eso fallan TODAS las páginas (incluida `http://127.0.0.1`) y sí funcionan los
`file:`/`data:` y las peticiones internas de Chromium que no tocan el keyring.

### Evidencia

- Bisecando el entorno de `pi`: **solo** añadir
  `DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus` hace que falle; una ruta
  inexistente no. Con `env -i` funciona; como `root`/`nobody` funciona.
- `--password-store=basic` **lo arregla**; `--password-store=gnome-libsecret`/`detect` fallan.
- `dbus-monitor`: Chromium hace `ReadAlias`→`Unlock`→`Prompt` y luego **nada más**.
- `Properties.Get Locked` sobre `/org/freedesktop/secrets/collection/Default_5fKeyring`
  → `boolean true`.
- `gcr-prompter` se queda en `creating new GcrPromptDialog prompt`.

### Fix (demostrado)

`--dump-dom https://example.com` pasa de 40 bytes (vacío) a HTML real (2375 bytes,
`<title>Example Domain</title>`) con `--password-store=basic`. Verificado también por la
vía del lanzador (`/etc/chromium.d`). **Pendiente de aplicar** (el entorno de esta sesión
no permite escribir en `/etc` sin aprobación): crear
`/etc/chromium.d/50-password-store` con:

    export CHROMIUM_FLAGS="$CHROMIUM_FLAGS --password-store=basic"

Alternativa (raíz): desbloquear el keyring — requiere la contraseña del keyring y **no
persiste** entre reinicios con autologin. Revertir el fix = borrar ese archivo.

**Consecuencia práctica:** TikTok **no** se puede leer desde el Pi mientras esto siga. La
lectura **pública** del perfil sí funciona desde el VPS (seguidores, likes, número de
posts, bio), pero la **lista de posts** la pide con login → para eso hoy solo queda la app
del celular o arreglar el navegador.
