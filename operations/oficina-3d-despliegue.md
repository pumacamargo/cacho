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

## Publicada (2026-12-21): `https://office.lemonsushi.com`

- **URL**: `https://office.lemonsushi.com` — detrás de **Cloudflare** (proxied) y con **`basic_auth` de Caddy**
  delante (usuario **`puma.camargo@gmail.com`**, que Arturo pidió cambiar desde `arturo` el mismo día; la contraseña
  está en `/root/n8n-server/oficina-basicauth.txt`, permisos 600, para que la lea Arturo — **nunca por el chat**).
  Verificado: `HTTP 401` + `www-authenticate: Basic realm="restricted"` desde internet, y `HTTP 200` en
  `http://100.116.242.53:3000` por Tailscale (los **dos accesos conviven**).
- **El registro DNS lo creó Arturo** como **`office`** (nube naranja, IP `161.97.163.67`).
- **Bloque en el proxy**: `/root/n8n-server/Caddyfile` (el Caddy en contenedor `n8n-server-caddy-1`), `reverse_proxy`
  a `100.116.242.53:3000` — comprobado antes con `wget` desde dentro del contenedor que llega a la IP de Tailscale.
- **`ALLOWED_ORIGINS`** de la oficina incluye `office.lemonsushi.com` (sin eso, cada botón que cambia algo da 403).

### Dos trampas del 21-12 (documentadas también en el skill `vps-service-hosting`)

1. **Error 525 de Cloudflare = el nombre no coincidía.** El registro es **`office`** y el Caddyfile decía `oficina`:
   Caddy servía su certificado por defecto y el handshake entre Cloudflare y el origen fallaba. Se renombró el bloque
   al nombre que el usuario ya había creado (más rápido que pedirle rehacer el registro).
2. **El contenedor leía una versión vieja del Caddyfile.** El montaje es **de un solo archivo**
   (`/root/n8n-server/Caddyfile:/etc/caddy/Caddyfile`) y editarlo con una herramienta que escribe y renombra deja al
   contenedor aferrado al **inodo anterior**: `caddy reload` decía que sí mientras el sitio nuevo no existía.
   Se probó con `docker exec n8n-server-caddy-1 tail -8 /etc/caddy/Caddyfile` y se arregló con
   `docker restart n8n-server-caddy-1` (**solo el proxy**, nunca el stack entero, que se lleva los dominios).

## Idioma: está en indonesio y nadie lo ha traducido (investigado el 2026-12-21)

Arturo dudó de que «lo dejen en indonesio para todos» y pidió buscarlo. **Comprobado: así es.**

- **No hay i18n**: ninguna variable de entorno controla el idioma, no existen ficheros de traducción ni selector, y
  los textos están escritos dentro de los componentes (`grep` de `i18n|locale|useTranslation|navigator.language`
  solo devuelve falsos positivos). Muestreo: **78** cadenas indonesias solo con ocho palabras comunes (`Tugas`, `Papan`,
  `Sistem`, `Ruang rapat`, `memuat`, `Simpan`, `Hapus`, `Batal`, `Kirim`).
- **Y no es un descuido, es indonesio-first**: hay prompts en el código que **obligan** el idioma — `src/lib/hermes/soul.ts`
  pide los SOUL «ringkas, **Bahasa Indonesia**», y `meeting-a2a.ts` pide las actas «dalam **Bahasa Indonesia**» —, así que
  también las reuniones y los perfiles saldrían en indonesio.
- **Nadie lo ha traducido**: los **5 issues/PRs** del repo son todos de bugs (ninguno de idioma), los **59 forks** llevan la
  descripción del original sin anunciar traducción, y el repo va lento (último commit 2026-10-09 según la API).
- **Lo único en español que apareció no sirve**: `ruloCode/hermes-os` (17★, MIT, activo, **UI y docs en español**, con una
  **oficina 3D en vista aérea** de agentes) está construido sobre el **Claude Agent SDK** (usa la suscripción de Claude
  Code, no Hermes). Es otra liga, no un fork traducible.
- **Precedente para pedirlo**: en el repo de Hermes ya hay un issue pidiendo traducir la interfaz al español
  (`NousResearch/hermes-agent#118085`) y existe `SECURITY.es.md` en español.

**Plan acordado con Arturo (pendiente de su OK)**: traducir interfaz + prompts en la copia local **como parche** en
`docs/patches/` (para no perderlo al actualizar) y abrir un issue al autor pidiendo i18n nativo.

## Traducida al inglés (2026-12-21)

Arturo pidió (primero español, luego) **inglés**. Se tradujo **la interfaz y los prompts** — no solo las etiquetas.

- **Interfaz**: ~480 cambios en **64 archivos** (`src/components` y los mensajes de las rutas de API): botones, títulos
  de panel, estados vacíos, confirmaciones (`+ Tasks`, `Meeting room`, `Board`, `System`, `Chat`, `agents · running ·
  released`…).
- **Prompts**: el **SOUL** que recibe cada perfil de la oficina (`src/lib/hermes/soul.ts`) pedía «ringkas, Bahasa
  Indonesia» y ahora pide **inglés**; `MINUTES_SYSTEM` (`meeting.ts`) y el moderador A2A (`meeting-a2a.ts`) piden las
  actas en inglés con `## DECISIONS` / `## FOLLOW-UPS` / `## RISKS`.
- **Parser** (`action-items.ts`): acepta `## FOLLOW-UPS` **y sigue** entendiendo el viejo `## TINDAK LANJUT`, para que
  las actas anteriores no se rompan.
- **Método (lección)**: el reemplazo **por número de línea** metió traducciones en `className="…"` (rompe el CSS) y el
  reemplazo de **texto desnudo** tocó identificadores (`desksForDivision` → `desksForDivisionon`). Lo que funciona:
  reemplazar **solo** el texto entre `>` y `<`, los atributos de interfaz (`aria-label`, `placeholder`, `title`) y, para
  los textos con variables, **por texto exacto con `sed`**. Verificar siempre con `npx tsc --noEmit` y `npm run build`.
- **Guardado como parche**: `docs/patches/traduccion-ingles.patch` (+ `traduccion-ingles.README.md`), aplicable con
  `git apply` tras un `git pull`. **El parche salvó el trabajo** cuando una pasada agresiva rompió el código: revertir
  `src/` y reaplicarlo devolvió el estado bueno.
- **Verificado**: typecheck limpio, build correcto, servicio activo, `/api/hermes/agents` devolviendo los 6 perfiles.
  Quedan algunos textos secundarios (mensajes internos de error y los nombres de las salas de la oficina).

## Retirada (2026-12-21): se prefiere Claw3D

Arturo decidió **quitar la oficina traducida**: mantener un parche de traducción sobre el código de un tercero es
deuda eterna (cada `git pull` lo rompe). Se retiró todo y se pasó a buscar una app con **inglés nativo** (→ Claw3D).

- **Borrado**: `hermes-office.service` (stop + disable + unidad eliminada), el bloque de `office.lemonsushi.com` en el
  Caddyfile (con la nota de retirada, y `docker restart` del proxy para que no leyera el inode viejo), la contraseña
  `oficina-basicauth.txt`, y el código `/root/hermes-virtual-office` (**708 MB**, de los que 587 eran `node_modules`).
- **Respaldado antes** en `~/.hermes/cache/scratch/oficina-respaldo/`: `data/office.db` (posibles actas) y el parche
  `traduccion-ingles.patch` + su README, por si alguna vez se quiere reinstalar la versión traducida.
- **Verificado**: la unidad «could not be found», el puerto 3000 libre, y **los otros dominios intactos**
  (`hermes.lemonsushi.com` sigue respondiendo 302).
- **Queda en manos de Arturo**: el registro DNS `office` en Cloudflare. **A 2026-12-21 02:50 sigues viendo
  `office.lemonsushi.com → A 172.67.132.193`, TTL 300, preguntando a 1.1.1.1 y 8.8.8.8** (y no hay comodín: dos
  subdominios inventados no resuelven). Arturo dijo haberlo borrado; o no se guardó, o se borró otro registro, o es
  caché del TTL. Hasta que no resuelva, ese nombre da 525.

## Comparado: `GENERAL009/Agent-Office` (Agent Office 3D) — 2026-12-21

Arturo lo propuso como alternativa. **61★, MIT, TypeScript, actualizado 2026-12-06** (vivo). Es un **plugin de Claude
Code y Codex CLI** que da un escritorio en una oficina 3D a cada subagente: **vista aérea** por portada («Top view of
the 3D office…»), **modo jefe** (tecla `B` para caminar por la oficina y `E` en el escritorio para leer la terminal del
agente), etiquetas `CLAUDE`/`CODEX` y cielo real según el sol de tu ubicación. Visualmente está más trabajado que la de
Hermes.

- **No usa Hermes**: el README no menciona `NousResearch`, `hermes-agent`, el CLI `hermes`, `~/.hermes` ni perfiles.
  Sus agentes son subagentes de Claude Code (`.claude/agents/*.md`); habría que escribirlo aparte para engancharlo.
- **Memoria**: **no tiene servidor de memoria**. Persiste configuración en `.agent-office.json` por proyecto (agentes,
  contenedores/logs a vigilar, reglas) y el puerto en `<temp>/agent-office/server.json`; la memoria conversacional es
  la de **Claude Code / Codex** (el plugin solo escucha sus hooks: `SessionStart`, `PreToolUse`, `SubagentStart`…).
  Contraste con Hermes Virtual Office, que **sí lee el store de sesiones de Hermes** y chatea como el perfil real.
- **Modelo de negocio**: **no es freemium del autor**. El plugin es gratis y completo; la «premium office» (edificio
  grande y amueblado, cocina, lounge, sala de servidores) requiere comprar **una vez** el pack de modelos **Synty
  POLYGON Office** + Blender + animaciones de Mixamo (gratis) y se construye en tu propia máquina.
- **Idioma**: documentación en **inglés** (con una sección en uzbeko, de donde es el autor).
- **Conclusión**: no sustituye a la oficina de Hermes (no ve sus perfiles, ni cron, ni kanban), pero **puede convivir**
  con ella para las sesiones de Claude Code / Codex de Arturo. Probarlo implica instalarlo donde vive Claude Code (su
  PC), no en el VPS.

## Pendiente

1. **A2A y reuniones reales**: `platforms.a2a` no está configurado en Hermes todavía; las reuniones en modo `simulasi`
   funcionan con el modelo de `AI_*`, las de modo `a2a` necesitan ese platform encendido y agentes servidos.
2. **Selector de modelos vacío** (`/api/hermes/models` → 503): consulta `custom_providers`, clave que el
   `config.yaml` de Arturo no tiene (su proveedor vive en `model.provider`). **Es aditivo pero es su config de
   producción: propuesto, no aplicado.**
3. **Endurecer el acceso** (opcional): cambiar el `basic_auth` por **Cloudflare Access** (autentica con su cuenta de
   Google y el tráfico ni llega al VPS si no es él).
4. **Firewall del VPS**: sigue **sin ufw activo** (iptables en ACCEPT), por eso lo que escuche en `0.0.0.0` es público
   desde internet — así estaban affine (3010) y n8n (5678) hasta que se apagaron el 2026-12-20.
