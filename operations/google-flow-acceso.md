---
title: Google Flow en el Pi — cómo queda la sesión de Google guardada
created: 2026-12-25
updated: 2026-12-25
type: runbook
tags: [google-flow, chromium, raspberry-pi, sesion, para-agentes]
status: active
confidence: high
related: [kalodata-acceso]
---

# Google Flow en el Pi — sesión de Google recordada

> **Regla base:** el agente NUNCA lee, escribe ni teclea la contraseña de Arturo. El login lo hace Arturo a mano en la ventana del Pi. El agente solo lanza el navegador y verifica que la sesión existe.

## Qué se verificó (2026-12-25)

- Arturo inició sesión con su cuenta de Google en la ventana de Chromium del Pi.
- La ventana se cerró con cierre ordenado (SIGTERM al proceso principal, no kill -9).
- Al volver a abrirla con el mismo perfil, Arturo confirmó que la sesión se recordó.
- Antes del cierre, el perfil tenía cookies de autenticación de Google (`SID`, `SAPISID`, `LSID`, `__Secure-1PSID`); el recuento de cookies de google.com fue 26.

## Perfil y lanzamiento

Perfil dedicado a Flow, separado del de Kalodata (`/home/pi/.config/chromium-kalodata`, no tocar para esto):

```bash
ssh root@100.117.79.114 'sudo -u pi env XDG_RUNTIME_DIR=/run/user/1000 WAYLAND_DISPLAY=wayland-0 DISPLAY=:0 setsid nohup chromium \
  --user-data-dir=/home/pi/.config/chromium-flow-visible --password-store=basic \
  --no-first-run --no-default-browser-check --start-maximized \
  "https://myaccount.google.com/" >/tmp/chromium-flow.log 2>&1 < /dev/null &'
```

- El entorno (`XDG_RUNTIME_DIR`, `WAYLAND_DISPLAY`, `DISPLAY=:0`) es obligatorio para que la ventana aparezca en la pantalla del Pi. Sin él, la ventana se lanza en otra sesión y no se ve.
- `--password-store=basic` guarda las credenciales dentro del perfil (no depende del keyring D-Bus de `pi`, que no existe cuando se lanza desde root).
- Para control por CDP (lo que usan los scripts de generación), relanzar con depuración solo en localhost, puerto 9223, con el mismo perfil:

```bash
ssh root@100.117.79.114 'sudo -u pi env XDG_RUNTIME_DIR=/run/user/1000 WAYLAND_DISPLAY=wayland-0 DISPLAY=:0 setsid nohup chromium \
  --user-data-dir=/home/pi/.config/chromium-flow-visible --password-store=basic \
  --no-first-run --no-default-browser-check --start-maximized \
  --remote-debugging-port=9223 --remote-debugging-address=127.0.0.1 --remote-allow-origins=* \
  "https://flow.google.com/" >/tmp/chromium-flow3.log 2>&1 < /dev/null &'
```

- Desde el VPS: `ssh -f -N -L 9223:127.0.0.1:9223 root@100.117.79.114` (comprobar con `curl localhost:9223/json/version`).
- Si la ventana ya está abierta sin puerto, cerrarla con SIGTERM y relanzarla con este comando (la sesión sobrevive en el perfil).

## Cómo cerrar y reabrir sin perder la sesión

1. Cierre ordenado: enviar `SIGTERM` al proceso principal de `chromium-flow-visible` (el que no lleva `--type=`), esperar a que termine. **No** usar `kill -9` ni `pkill -9`: se pierde la escritura del perfil.
2. Reabrir con el comando de arriba.
3. Verificar: que el proceso exista (`pgrep -u pi -f chromium-flow-visible`) y que el perfil tenga las cookies de Google (lectura de una copia de `Default/Cookies`, solo nombres de cookie, nunca valores).

## Cómo comprobar la sesión

- Sin control CDP, la comprobación es visual: en `myaccount.google.com` debe aparecer la cuenta de Arturo, no el formulario de «Iniciar sesión».
- Si aparece el formulario: la sesión no se guardó. Causas probables: se cerró con kill -9, se lanzó sin `--password-store=basic`, o se abrió con otro `--user-data-dir`.

## Trampas

- El login de Google puede pedir verificación en dos pasos o confirmación en el móvil: la aprueba Arturo.
- Pedir el login con un navegador automatizado (CDP o headless) puede disparar bloqueos de Google. Por eso el login se hace en la ventana visible, a mano.
- El perfil contiene cookies y sesiones: no compartirlo ni copiarlo fuera del Pi.
- Lanzar Flow no afecta a Kalodata (puerto 9222, perfil distinto), pero no conviene reutilizar su perfil.

## Estado

- Sesión de Google: **activa y recordada** en `chromium-flow-visible` (verificado 2026-12-25 con reapertura).
- Ventana de Flow: se lanzó en la pantalla del Pi; Arturo la cierra y reabre según necesite.
