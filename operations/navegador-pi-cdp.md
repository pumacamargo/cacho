---
title: Navegador del Pi (Chromium) — leer TikTok y bajar carruseles por CDP
created: 2026-12-07
updated: 2026-12-07
type: runbook
tags: [runbook, tiktok, chromium, cdp, pi, carruseles, referencia]
status: active
confidence: high
related: [kalodata, desmenuzado-carrusel, acceso-remoto-pumadeskasus, cuentas-tiktok-shop-affiliate]
---

# Navegador del Pi (Chromium) — leer TikTok y bajar carruseles por CDP

**Regla:** las lecturas de **TikTok** (perfiles de referencia, cuadrículas de posts, SnapTik) se hacen desde el
**Chromium del Raspberry Pi**, nunca desde el VPS ni desde la PC de Arturo. La IP del VPS **falla**: el perfil
carga la cabecera pero la cuadrícula responde *«Something went wrong»* / sale vacía. Desde el Pi, con su sesión
de casa, carga normal.

Esto complementa [[kalodata]] (mismo navegador, para Kalodata) y [[desmenuzado-carrusel]] (el flujo de carruseles).

## Cadena de acceso

```
vps-tools --SSH/Tailscale--> Pi 5 (100.117.79.114) --Chromium (perfil kalodata)--> tiktok.com / snaptik
```

- Chromium del Pi: perfil `/home/pi/.config/chromium-kalodata`, lanzado **como `pi`**, puerto de depuración **9222**.
- El VPS entra por **Tailscale**: `ssh root@100.117.79.114` (sin clave; Tailscale SSH).
- Verificar que el navegador vive: `curl -s http://127.0.0.1:9222/json/version` (devuelve el JSON con `webSocketDebuggerUrl`).

## Manejar el CDP desde el VPS (sin instalar nada)

El Pi **no** tiene `websocket-client` ni `websockets` en Python, y **no** trae `ws` en Node. Pero **Node 20 tiene
`WebSocket` global** con el flag `--experimental-websocket`:

```bash
ssh root@100.117.79.114 'node --experimental-websocket -e "console.log(typeof WebSocket)"'   # -> function
```

Con eso, un script Node pequeño habla CDP **por sí solo** (WebSocket + `fetch`), sin dependencias. Ese es el
camino probado.

> **Nota (2026-12-07):** [[tiktok-captcha-regla]] menciona unos lectores del Pi
> (`/root/leer_perfil_h3.py`, `/root/leer_post_nuevo.py`); **no se encontraron ahí** al revisar el Pi ese
> día (el `ls` no los ve). El camino que sí corrió de punta a punta es el driver de abajo. Si aparecen,
> úsense y actualícese esta nota.

### Driver mínimo (abrir pestaña, navegar, evaluar JS, cerrar la pestaña)

`cdp_read.mjs` — conecta al endpoint del navegador, `Target.createTarget` (pestaña nueva), `Target.attachToTarget`
(`flatten: true`), `Page.enable`, `Page.navigate`, espera, `Runtime.evaluate` con `awaitPromise: true`, imprime el
valor y **cierra la pestaña** (`Target.closeTarget`). Patrón del esqueleto:

```js
const ver = await (await fetch('http://127.0.0.1:9222/json/version')).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const pend = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { const {res} = pend.get(m.id); pend.delete(m.id); res(m); } };
const send = (method, params = {}, sessionId) => new Promise(res => {
  const id = ++seq; pend.set(id, {res});
  ws.send(JSON.stringify({id, method, params, ...(sessionId ? {sessionId} : {})})); });
const t = await send('Target.createTarget', {url: 'about:blank'});
const tid = t.result.targetId;
const sid = (await send('Target.attachToTarget', {targetId: tid, flatten: true})).result.sessionId;
await send('Page.enable', {}, sid);
await send('Page.navigate', {url}, sid);
await new Promise(r => setTimeout(r, 13000));
const ev = await send('Runtime.evaluate',
  {expression: expr, returnByValue: true, awaitPromise: true, timeout: 120000}, sid);
console.log(ev.result?.result?.value ?? JSON.stringify(ev.result).slice(0, 2000));
await send('Target.closeTarget', {targetId: tid});
```

Se sube al Pi con `cat cdp_read.mjs | ssh root@100.117.79.114 'cat > /tmp/cdp_read.mjs'` y se corre
`node --experimental-websocket /tmp/cdp_read.mjs "<url>" /tmp/<expr>.js`.

### Leer la cuadrícula de un perfil (orden Popular)

- El perfil trae el control **Latest / Popular / Oldest**: hay que **pulsar Popular antes de leer** (si no, sale por
  fecha). Se pulsa por JS (`[...document.querySelectorAll('*')].find(e => /^Popular$/i.test(...))` → `.click()`).
- Los posts son `[data-e2e="user-post-item"]` con un `a[href*="/photo/"]` y las vistas en `[data-e2e="video-views"]`.
- Con el orden puesto basta **scrollear unas 8 veces** y leer; no hace falta recorrer los 354 posts.
- Cerrar **cada pestaña** que se abra (`Target.closeTarget`) — Arturo: *«dejas basura de pestañas»*.
- **Si la cuadrícula sale vacía, es el captcha de TikTok, no el perfil.** No se resuelve: se detiene y se le avisa a
  Arturo. Leer pocos perfiles por corrida y cerrar cada pestaña para no dispararlo.

### Si el Chromium está cerrado (puerto 9222 rechaza)

Síntoma: `curl http://127.0.0.1:9222/json/version` da **`ECONNREFUSED`** y `pgrep -u pi chromium` no devuelve nada
(el usuario lo cerró desde el escritorio del Pi). Relanzarlo **con su mismo perfil y como `pi`** — si el perfil se
abre como root, la sesión de Kalodata/TikTok no persiste:

```bash
ssh root@100.117.79.114 'setsid sudo -u pi env DISPLAY=:0 XAUTHORITY=/home/pi/.Xauthority nohup \
  /usr/bin/chromium --user-data-dir=/home/pi/.config/chromium-kalodata \
  --remote-debugging-port=9222 --remote-debugging-address=127.0.0.1 \
  --no-first-run --no-default-browser-check about:blank > /tmp/chromium_hermes.log 2>&1 < /dev/null &'
sleep 12; ssh root@100.117.79.114 'curl -s -m 6 http://127.0.0.1:9222/json/version | head -3'
```

El binario es **`/usr/bin/chromium`** (no hay `chromium-browser` ni autostart/cron que lo levante). Tras
relanzarlo **puede reaparecer el captcha** en cuanto se abre el primer perfil: es el momento de pedirle a Arturo
que lo pase por VNC.

### Reutilizar una pestaña ya abierta (en vez de recargar)

**Lección (2026-12-08):** con la cuadrícula ya cargada en una pestaña, **abrir otra pestaña nueva al mismo perfil
puede devolver 0 posts** (TikTok la limita o vuelve a retar) aunque la primera esté completa. Cuando ya hay una
pestaña abierta con el perfil, **adjuntarse a ella** (`Target.getTargets` → buscar por subcadena de URL →
`Target.attachToTarget` → click en *Popular* → scroll → leer) **sin navegar**. Script: `attach_grid.mjs`.

### Dejar una pestaña abierta para que Arturo resuelva el captcha

`open_keep.mjs <url> [espera-ms]` abre la URL, hace **`Page.bringToFront`**, guarda captura en `/tmp/pi_ventana.jpg`
y **no cierra la pestaña** (imprime su `targetId`). Es lo que se usa cuando Arturo dice *«abre la ventana que
necesitas»*: la pestaña queda a la vista en su VNC para que pase el slider. **Nunca** resolver el captcha por CDP.

### Bajar las imágenes de un carrusel (SnapTik)

`cdp_snap.mjs <url-tiktok> <dir>` — abre `https://snaptik.fi/en/download-tiktok-photo-slideshow`, enfoca el input
(*«Paste TikTok photo slideshow or carousel URL here»*), pega la URL con **`Input.insertText`**, da **clic real**
(`Input.dispatchMouseEvent` `mousePressed`+`mouseReleased` sobre el centro del botón **Extract Photos**), espera ~20 s
y junta los `img.src` que contengan `/photomode-image/`.

- Luego se bajan **al momento** con `curl -sL -A "Mozilla/5.0" -o slideNN.jpg "<url>"`: las URLs del CDN llevan
  **firma que expira** (`x-expires`) y no sirven guardadas.
- **El número de imágenes sale del resultado — no asumir 6.** Aquí el carrusel de ejemplo trajo 6 (1122×1402).
- Ojo con el `while read` de shell: si la última línea del archivo de URLs no trae salto de línea, **se salta la
  última imagen** (pasó: 5 de 6). Usar `while read -r u || [ -n "$u" ]`.
- En la página de resultados también vienen las métricas del post (vistas / ❤ / 💬) y sus hashtags: sirven para el
  desmenuzado.

## Pitfalls

- **La IP del VPS no sirve para la cuadrícula de TikTok.** Cargar el perfil desde aquí da cabecera + *«Something went
  wrong»* / cuadrícula vacía. No es captcha: es el IP. Usar el Pi.
- **El banner de cookies** del Pi puede tapar el botón; cerrarlo antes de interactuar (buscarlo por texto
  `Allow all`, o por coordenadas si no lo encuentra el JS).
- **No cerrar el Chromium del Pi ni tocar su sesión de Kalodata** (la deja iniciada Arturo).
- `pkill -f` se mata a sí mismo → usar `pkill -x`.
- Los scripts se **copian** a cada corrida (`/tmp/...` en el Pi) y se borran solos al reiniciar; guardar la versión
  buena en el caso o en este skill.
