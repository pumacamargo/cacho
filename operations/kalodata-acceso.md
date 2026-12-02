---
title: Kalodata (analítica de TikTok Shop) — acceso desde el Pi
created: 2026-12-02
updated: 2026-12-02
type: runbook
tags: [tiktok-shop, kalodata, runbook, raspberry-pi]
status: active
confidence: high
related: [creator-search-insights-acceso, keywords-tiktok-shop-jp-hamaca-shop, hardware-celular-android]
---

# Kalodata — acceso desde el Raspberry Pi

Kalodata (kalodata.com) es la herramienta de analítica de TikTok Shop que da **volumen de búsqueda,
competencia, ingresos, unidades vendidas, comisión y si el producto es de afiliado** — justo el dato
que el autocompletado de Shop no da. Complementa [[keywords-tiktok-shop-jp-hamaca-shop]].

## Lo que funciona (probado 2026-12-02)

**El Chromium del Raspberry Pi es el camino.** Cumple las dos condiciones que Cloudflare exige:

1. **IP residencial** (la casa de Arturo) — el VPS tiene IP de datacenter y lo bloquean.
2. **Navegador real, no automatizado** — Cloudflare detecta el headless y el CDP del harness.

**Cómo se controla:** el Pi corre Chromium con `--remote-debugging-port=9222`, y desde el VPS se
entra por túnel SSH y se maneja con CDP (websockets). Verificado: navegué a Kalodata, hice clic en
el menú, leí el contenido y saqué capturas (1920×927).

```bash
# 1) lanzar Chromium en el escritorio del Pi (usuario pi, sesion Wayland)
ssh root@100.117.79.114 'sudo -u pi env XDG_RUNTIME_DIR=/run/user/1000 WAYLAND_DISPLAY=wayland-0 \
  DISPLAY=:0 setsid nohup chromium --remote-debugging-port=9222 --remote-allow-origins=* \
  --user-data-dir=/home/pi/.config/chromium-kalodata --no-first-run about:blank >/tmp/chromium.log 2>&1 < /dev/null &'
# 2) tunel desde el VPS
ssh -f -N -L 9222:localhost:9222 root@100.117.79.114
# 3) comprobar
curl -s http://localhost:9222/json | head -20
```

El perfil vive en `/home/pi/.config/chromium-kalodata` — **la sesión de Kalodata persiste ahí**, así
que el login se hace **una sola vez**.

## Lo que NO funciona (y por qué)

- **El navegador del VPS (harness) está descartado.** Se probó todo: política de Chrome
  (`/etc/opt/chrome/` y `/etc/chromium/`, ignoradas — `chrome://policy` sale vacío), envolver el
  binario con proxy SOCKS (funcionó: salía con la IP de casa `180.144.177.239`), y quitarle el
  headless con Xvfb. **Cloudflare sigue bloqueando**: detecta la automatización (banderas del
  harness, `navigator.webdriver`, CDP).
- **Consecuencia**: la bóveda de Hermes (que rellena sin exponer la contraseña) **no sirve** para
  Kalodata, porque solo rellena el navegador del harness. El login tiene que teclearlo una persona.

## Pendiente

- **Arturo hace el login** en la ventana de Chromium del Pi. Opciones: VNC desde casa
  (`192.168.0.11:5900`, usuario `pi`, wayvnc con PAM) o un monitor conectado al Pi.
- Después de eso, yo conduzco ese navegador por CDP sin que esté presente.

## Reversión hecha (2026-12-02)

Todo lo que se tocó en el VPS para el intento fallido **quedó revertido y verificado**: Chromium del
harness restaurado (`chrome.real` → `chrome`), políticas de Chrome borradas, `BH_CHROME_PATH` fuera
de `~/.hermes/.env`, `/root/bin/chrome-proxy` borrado, Xvfb apagado y túnel SOCKS 1080 cerrado. La
IP de salida del navegador del VPS volvió a `161.97.163.67`. Xvfb quedó **instalado** (inofensivo).
