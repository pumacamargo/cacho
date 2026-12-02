---
title: Kalodata — acceso diario desde el Pi (runbook)
created: 2026-12-02
updated: 2026-12-02
type: runbook
tags: [tiktok-shop, kalodata, runbook, raspberry-pi, diario]
status: active
confidence: high
related: [creator-search-insights-acceso, keywords-tiktok-shop-jp-hamaca-shop, cuentas-tiktok-shop-affiliate]
---

# Kalodata — acceso diario desde el Pi

**Kalodata** (kalodata.com) es la analítica de TikTok Shop: **volumen de búsqueda, competencia,
ingresos, unidades vendidas, comisión y si el producto es de afiliado**. Es el dato que le faltaba al
autocompletado de Shop en [[keywords-tiktok-shop-jp-hamaca-shop]]. Se usa **a diario**.

## Cadena de acceso (la que funciona)

```
vps-tools --SSH--> Raspberry Pi 5 (100.117.79.114) --Chromium con CDP--> kalodata.com
```

**El navegador del VPS está descartado** para Kalodata. Probado y fallido: política de Chrome, proxy
SOCKS saliendo por la casa de Arturo, y quitar el headless con Xvfb. Cloudflare detecta la
automatización (banderas del harness, `navigator.webdriver`, CDP). **El Chromium del Pi sí pasa**:
IP residencial + navegador real.

## Rutina diaria (3 pasos)

```bash
# 1. Comprobar que Chromium vive y el túnel está arriba
ssh root@100.117.79.114 'pgrep -c chromium; ss -ltn | grep -c 9222'
curl -s http://localhost:9222/json | head -5

# 2. Si el túnel no está: levantarlo
ssh -f -N -L 9222:localhost:9222 root@100.117.79.114

# 3. Si Chromium no está: relanzarlo (usuario pi, sesión Wayland)
ssh root@100.117.79.114 'sudo -u pi env XDG_RUNTIME_DIR=/run/user/1000 \
  WAYLAND_DISPLAY=wayland-0 DISPLAY=:0 setsid nohup chromium \
  --remote-debugging-port=9222 --remote-allow-origins=* \
  --user-data-dir=/home/pi/.config/chromium-kalodata --no-first-run --start-maximized \
  "https://www.kalodata.com/" >/tmp/chromium.log 2>&1 < /dev/null &'
```

**La sesión persiste** en `/home/pi/.config/chromium-kalodata` — el login se hace **una sola vez**.
**Regla de oro: no cerrar esa ventana.** Chromium escribe la sesión al salir ordenadamente; si se mata
el proceso, se pierde.

## Control por CDP

Con el túnel arriba, se maneja con `websockets` en Python (CDP sobre `localhost:9222`). Patrón:
`Page.navigate` → `Runtime.evaluate` para leer o hacer clic → `Page.captureScreenshot` para capturas.
Scripts de referencia en el VPS: `/root/kalodata_login.py` y `/root/kalodata_login2.py`. Rutas útiles:
`/login`, `/product` (Product Rank), `/explore`.

**Indicador de sesión**: la portada muestra «Log in» **aunque haya sesión**. El indicador real es
`/product`: si no aparecen `$••••` y sí «My Custom Filters», hay sesión.

## Credenciales

`/home/pi/credenciales.txt` — permisos **600**, dueño `pi`. **Es para Arturo, no para el agente**: el
agente **nunca** lee ni teclea contraseñas. Si algún día hace falta automatizar un login, el patrón
correcto es un script que lea el archivo por **stdin** y teclee por `Input.insertText`, sin que el
valor entre al contexto (nunca por argumentos, nunca impreso).

## Pitfalls aprendidos (no repetir)

- **wayvnc usa RSA-AES** (usuario+contraseña cifrados) y **TightVNC no lo soporta** — da «No security
  types supported». Funciona con **RealVNC Viewer** (pide cuenta, se puede omitir). El puente
  noVNC + websockify se instaló pero **no conectó**.
- Al wayvnc se le quitó el TLS (`/etc/wayvnc/config`; copia del original en `config.bak`).
- El Chromium debe lanzarse **como `pi`, con `XDG_RUNTIME_DIR` y `WAYLAND_DISPLAY`** — si no, cae en
  otra sesión y no se ve en el escritorio.
- El navegador del VPS, tras reiniciar Chrome, puede fallar una vez con un error de `_stdout_get`;
  se arregla reintentando.

## Estado de lo instalado (2026-12-02)

- **En el Pi**: `novnc` + `websockify` (no funcionó; se puede desinstalar), Xvfb (no se usa), wayvnc
  sin TLS, Chromium con perfil dedicado `chromium-kalodata`, y `credenciales.txt`.
- **En el VPS**: el intento fallido quedó **revertido** (Chromium del harness restaurado, políticas
  borradas, `BH_CHROME_PATH` fuera del `.env`, Xvfb apagado, SOCKS 1080 cerrado).
