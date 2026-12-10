# Incubadora Creadores — accesos

Comunidad/plataforma de formación de creadores de TikTok Shop de Arturo. Es un **client portal** hospedado
(`clientportal.ludicrous.cloud`, front en Nuxt, tras Cloudflare).

## URLs

| Para qué | URL |
|---|---|
| **El curso** («INCUBADORA CREADORES», 1k–5k USD/mes) | `https://app.incubadoracreadores.com/courses/products/5fe16589-bc9b-47c0-8002-0eaef617d54e?template_id=NeoClassic` |
| **La página que Arturo usa** (grupo/comunidad) | `https://app.incubadoracreadores.com/communities/groups/incubadora-creadores/about` |
| Panel principal (tras entrar) | `https://app.incubadoracreadores.com/dashboard` |
| Login | `https://app.incubadoracreadores.com/login` |

- El **login** redirige a `/login?redirect=/dashboard` cuando no hay sesión.
- **Ojo:** la página del grupo (`/communities/groups/…/about`) es **pública** — se ve sin cuenta y **no**
  sirve para saber si hay sesión. Para comprobarla, ir a `/dashboard`: si **no** salta a `/login`, hay sesión.

## Qué contiene

Módulos de formación (*Mentalidad*, *Fitness before Business*, *El Manual del Creador*, *El Creador Top*),
sesiones grabadas con fechas y material de estrategia de TikTok Shop (embudo de ventas, infracciones,
contenido replicado, RFC…). Es material **privado de Arturo** — no se copia a repos compartidos.

## Acceso

- **La sesión vive en el perfil del Chromium del Pi** (`/home/pi/.config/chromium-kalodata`), igual que
  Kalodata. Se entra **una vez a mano por VNC** y queda guardada.
- **Credenciales de respaldo:** `/home/pi/credenciales.txt` (bloque `[incubadora-creadores]`). Es respaldo de
  Arturo — **el agente no teclea credenciales**.
- Si la sesión se pierde: ver `navegador-pi-cdp.md` §«La sesión vive en el PERFIL».
