# Oficina 3D de Hermes (Hermes Virtual Office) — despliegue en vps-tools

**Qué es**: la oficina 3D que Arturo pidió el 2026-12-20: se ve a los agentes trabajar en un entorno 3D y se puede
chatear con ellos. Elegida por ser **gratis (MIT)** y **conducir Hermes por su CLI oficial** — no lleva adaptador
propio, así que no hay un subconjunto del potencial de Hermes: ver [[oficinas-3d-agentes]] para la comparativa con
Claw3D / My Virtual Office / DeskRPG.

## Dónde vive

- **Código**: `/root/hermes-virtual-office` (clon de `JuniorXcoder/hermes-virtual-office`, MIT, Next.js 15 + Three.js).
- **Servicio**: `hermes-office.service` (systemd, `enable --now`), reinicia solo (`Restart=always`).
- **Arranque real**:
  `/root/.hermes/tools/node-26.12.1-linux-x64/bin/node node_modules/next/dist/bin/next start --hostname <IP> --port 3000`
- **Configuración**: `/root/hermes-virtual-office/.env.local`
  - `HERMES_BIN=/root/.hermes/hermes-agent/.hermes/bin/hermes` (la oficina conduce el CLI, no una API HTTP)
  - `AI_BASE_URL=https://openrouter.ai/api/v1`, `AI_MODEL=deepseek/deepseek-v4.1-flash`, `AI_API_KEY` = la clave de
    OpenRouter **copiada del `/root/.hermes/.env` con `sed`, sin imprimirla nunca** (solo para las **reuniones**; la
    oficina corre sin ella y devuelve un error claro al intentar una reunión)
  - `ALLOWED_ORIGINS` — **imprescindible**: el guard de escritura rechaza cualquier origen que no esté aquí, así que
    sin la dirección real *todos* los botones que cambian algo (matar/lanzar agentes, tareas, chat, reuniones)
    devuelven **403**.
- **URL de prueba**: **`http://100.116.242.53:3000`** (la IP de Tailscale: accesible en la tailnet, **no** en
  internet). Se eligió `--hostname` de Tailscale **a propósito**.

## Trampas que costaron tiempo (y su arreglo)

1. **El `npm ci` del entorno bloquea el postinstall de esbuild** («not covered by allowScripts») y sin el binario
   **el build de Next falla**. Arreglo: `npm install-scripts approve esbuild` + `npm rebuild esbuild`.
2. **`node`/`npm` viven en el árbol de herramientas de Hermes** (`/root/.hermes/tools/node-26.12.1-linux-x64/bin`),
   fuera del PATH de systemd: el servicio moría con `status=127` («`/usr/bin/env: 'node': No such file`»). Arreglo:
   `Environment=PATH=/root/.hermes/tools/node-26.12.1-linux-x64/bin:...` en la unidad.
3. **`npm start` fuerza `--hostname 127.0.0.1`** (viene en el `package.json`), lo que la deja inalcanzable desde
   Tailscale o desde el proxy. Arreglo: lanzar Next **directo** (`node node_modules/next/dist/bin/next start
   --hostname ...`) en vez de por `npm start`, sin tocar el repo.
4. La API de la app (`/api/hermes/office`) devuelve los avatares; los nombres de división son genéricos
   (Content/MKT/Dev + recepción) y la interfaz viene **en indonesio** — pendiente buscar si hay selector de idioma.

## Comprobado

- `systemctl is-active` → **active**; `curl http://100.116.242.53:3000/` → **HTTP 200**; loopback cerrado (bien).
- La UI carga en el navegador y el panel declara **«6 agent»** — los **6 perfiles** del VPS (`developer`,
  `developer_ds`, `jr_developer`, `research`, `ttchop_robot`, `ttchop_robot2`).
- Consumo: **~100 MB de RAM** (de 3,9 GB totales, con el VPS en ~1,3 GB tras apagar affine y n8n).
- Rutas que expone (del build): `/api/hermes/{board,chat,control,cron,doctor,gateway-restart,meeting,models,
  observability,office,selfrepair,tasks,toolsets}`.

## Pendiente para abrirlo desde cualquier navegador (sin Tailscale)

1. **Registro DNS** de `oficina.lemonsushi.com` en Cloudflare (`oficina` → el VPS, con proxy naranja). No existe
   todavía y **no hay comodín** `*.lemonsushi.com`: sin el registro, Caddy no puede emitir el certificado.
2. **Login delante, obligatorio**: la oficina ejecuta el CLI de Hermes, así que quien entre maneja los agentes y con
   ellos la PC, los repos, ttchop y el NAS. Opciones: **Cloudflare Access** (lo más limpio; lo configura Arturo con
   su cuenta) o **`basic_auth` de Caddy** con una contraseña generada que quede **en un archivo con permisos 600**
   (nunca por el chat, ver la regla en `operations/chromecast-gtv-debloat.md` sobre no manejar secretos).
3. **Firewall**: el VPS **no tiene ufw activo** (iptables en ACCEPT), por eso lo que escuche en `0.0.0.0` es público
   desde internet — así estaban affine (3010) y n8n (5678) hasta que se apagaron el mismo día. Para publicar por
   Caddy hay que decidir si se activa ufw (con la regla del 22 y de Tailscale puestas antes) o si se deja la oficina
   escuchando en la red de Docker (`172.17.0.1`) para que **solo el proxy** la alcance.
4. **A2A y reuniones reales**: `platforms.a2a` no está configurado en Hermes todavía; las reuniones en modo `simulasi`
   funcionan con el modelo de `AI_*`, las de modo `a2a` necesitan ese platform encendido y agentes servidos.
