---
title: Kalodata — runbook de uso diario (leer antes de tocar nada)
created: 2026-12-02
updated: 2026-12-02
type: runbook
tags: [tiktok-shop, kalodata, runbook, raspberry-pi, diario, para-agentes]
status: active
confidence: high
related: [kalodata-paneles, keywords-tiktok-shop-jp-hamaca-shop, creator-search-insights-acceso]
---

# Kalodata — runbook de uso diario

> ## ⛔ PARA CUALQUIER AGENTE QUE LEA ESTO: NO REPITAS LOS EXPERIMENTOS
>
> **El navegador del VPS NO puede entrar a Kalodata. Está probado y descartado. No lo vuelvas a
> intentar.** Se probaron las tres vías y las tres fallan:
>
> 1. **Política de Chrome** (`/etc/opt/chrome/policies/managed/` y `/etc/chromium/…`) → el Chromium
>    del harness **no lee políticas** (`chrome://policy` sale vacío).
> 2. **Proxy SOCKS saliendo por la casa de Arturo** (envolver el binario con `--proxy-server`) →
>    **sí funcionó** (la IP de salida pasó a ser la residencial) pero **Cloudflare siguió bloqueando**.
> 3. **Quitar el headless con Xvfb** para que renderizara de verdad → **tampoco**.
>
> **Por qué falla**: Cloudflare no solo mira la IP; detecta la **automatización** (banderas del
> harness, `navigator.webdriver`, CDP). El Chromium del Pi pasa porque es un **navegador real en una
> IP residencial**, sin marcas de automatización.
>
> **No pierdas horas ahí. Ve directo a la cadena de abajo.**

## Lo único que funciona

```
vps-tools --SSH--> Raspberry Pi 5 (100.117.79.114) --Chromium con CDP--> kalodata.com
```

Kalodata da **volumen de búsqueda, competencia, ingresos, unidades, comisión y si el producto es de
afiliado** — el dato que el autocompletado de Shop no da (ver [[keywords-tiktok-shop-jp-hamaca-shop]]).

## Rutina (copiar y pegar, en este orden)

```bash
# PASO 1 — ¿está vivo el navegador del Pi y su puerto?
ssh root@100.117.79.114 'pgrep -c chromium; ss -ltn | grep -c 9222'

# PASO 2 — ¿está el túnel desde el VPS?
curl -s -m 10 http://localhost:9222/json/version
#   si no responde, levantarlo:
ssh -f -N -L 9222:localhost:9222 root@100.117.79.114

# PASO 3 — si Chromium NO está corriendo, relanzarlo así (el entorno es obligatorio)
ssh root@100.117.79.114 'sudo -u pi env XDG_RUNTIME_DIR=/run/user/1000 \
  WAYLAND_DISPLAY=wayland-0 DISPLAY=:0 setsid nohup chromium \
  --remote-debugging-port=9222 --remote-allow-origins=* \
  --user-data-dir=/home/pi/.config/chromium-kalodata --no-first-run --start-maximized \
  "https://www.kalodata.com/" >/tmp/chromium.log 2>&1 < /dev/null &'
```

**El usuario debe ser `pi` y el entorno (`XDG_RUNTIME_DIR`, `WAYLAND_DISPLAY`, `DISPLAY`) es
obligatorio.** Si se lanza como root o sin ese entorno, el navegador arranca en otra sesión, no se ve
en el escritorio del Pi y el control por CDP queda inútil.

## Reglas que NO se negocian

1. **No cerrar la ventana de Chromium.** La sesión de Kalodata vive en el perfil
   `/home/pi/.config/chromium-kalodata` y Chromium la escribe **solo al salir ordenadamente**. Si se
   mata el proceso, se pierde el login y hay que volver a entrar a mano.
2. **El agente NUNCA lee ni teclea contraseñas.** Ni del archivo, ni del chat, ni del formulario.
   `/home/pi/credenciales.txt` (permisos 600, dueño `pi`) es de **Arturo**, no del agente.
   Si algún día hace falta automatizar un login, el patrón correcto es un script que lea el archivo
   por **stdin** y teclee con `Input.insertText`, **sin que el valor entre al contexto** del agente:
   nunca por argumentos de comando, nunca impreso, nunca en un log.
3. **No tocar la sesión de Chrome personal de Arturo** en su PC (PumaDeskAsus). Si se usa ese equipo,
   siempre con `--user-data-dir` aparte.

## Cómo saber si hay sesión (esto confunde a todos)

**La portada muestra «Log in» AUNQUE haya sesión iniciada.** El indicador real es `/product`:

- ❌ Sin sesión: los valores salen enmascarados (`$••••`) y hay botón «Log in».
- ✅ Con sesión: **cero** `$••••`, sin «Log in», y aparece **«My Custom Filters»** en la barra.

## El filtro de fechas SÍ se automatiza (clave: la clase del elemento)

**El 2026-12-02 se logró automatizar por completo**, incluido el calendario. La clave la dio Arturo
al copiar el HTML del botón:

```html
<div class="h-[22px] hover:bg-filterOptionBgHover rounded-[4px] ...">Last 30 Days (11/02 ~ 12/01)</div>
```

**La clase `hover:bg-filterOptionBgHover` marca los elementos clickeables** (el botón de fecha y cada
opción del desplegable). Buscando por esa clase en vez de por texto se resuelve todo:

```python
# abrir y leer las opciones del calendario
[...document.querySelectorAll('div')].filter(e => /hover:bg-filterOptionBgHover/.test(e.className||''))
# -> Yesterday (12/01) · Last 7 Days · Last 30 Days · Customize, cada una con su getBoundingClientRect()
```

Después: **clic real** con `Input.dispatchMouseEvent` sobre el centro de la opción, y **Submit**.
Secuencia completa verificada: botón de fecha → opción `Yesterday (12/01)` → `Submit` → el panel
queda en *Yesterday (12/01)*.

**Por qué fallaban los intentos anteriores** (no repetirlos): buscar por texto no encuentra esas
opciones porque el nodo con el texto no es el que recibe el clic; hay que buscar por la clase. Y el
clic por JavaScript (`element.click()`) no funciona en estos componentes: hace falta el clic real.

## Control por CDP

Python con `websockets` sobre `localhost:9222`. Patrón: `Page.enable` → `Page.navigate` →
`Runtime.evaluate` (leer o hacer clic) → `Page.captureScreenshot` para capturas.
Scripts de referencia en el VPS: `/root/kalodata_login.py`, `/root/kalodata_login2.py`.
Rutas: `/product` (Product Rank), `/creator` (Creator Rank), `/video` (Video & Ad), `/explore`, `/login`.

## Si algo falla

| Síntoma | Causa | Arreglo |
|---|---|---|
| `curl localhost:9222` no responde | túnel caído | Paso 2 |
| `pgrep chromium` da 0 | navegador cerrado o matado | Paso 3 |
| El navegador arranca pero no se ve en el escritorio | se lanzó sin el entorno de Wayland | Paso 3, con el `env` completo |
| Vuelve a pedir login | se cerró/mató la ventana | Entrar a mano una vez por VNC |
| El navegador del VPS tira `_stdout_get` | estado viejo tras reiniciar Chrome | Reintentar la llamada |

## VNC del Pi (solo para que Arturo entre a mano)

- **wayvnc usa RSA-AES** (usuario+contraseña cifrados). **TightVNC NO lo soporta** → da «No security
  types supported». **RealVNC Viewer sí** (pide cuenta, se puede omitir).
- El puente **noVNC + websockify** se instaló y **no conectó** — no insistir.
- Al wayvnc se le quitó el TLS (`/etc/wayvnc/config`; original en `config.bak`).
- Dirección: `192.168.0.11:5900` (LAN) o `100.117.79.114:5900` (Tailscale). Usuario `pi`.

## Estado de lo instalado (2026-12-02)

- **En el Pi**: `novnc` + `websockify` (no funcionó, se puede desinstalar), Xvfb (no se usa), wayvnc
  sin TLS, Chromium con perfil dedicado `chromium-kalodata`, `credenciales.txt` (600).
- **En el VPS**: el intento fallido quedó **revertido** — Chromium del harness restaurado
  (`chrome.real` → `chrome`), políticas borradas, `BH_CHROME_PATH` fuera de `~/.hermes/.env`,
  Xvfb apagado, SOCKS 1080 cerrado.

- **Cerrar la pestaña que se abra por CDP.** Cada lectura deja una pestaña abierta; si no se
  cierra se acumulan y Arturo las ve como basura (*«dejas basura de pestañas»*). Reusar una que ya
  exista y cerrar la propia con `Target.closeTarget` al terminar.
