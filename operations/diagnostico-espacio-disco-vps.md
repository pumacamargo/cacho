---
title: Diagnóstico de espacio en disco en vps-tools
created: 2026-10-31
updated: 2026-10-31
type: runbook
tags: [runbook, docker, vps, almacen, hermes]
status: active
confidence: high
---

# Diagnóstico de espacio en disco en vps-tools

Auditoría de solo lectura del disco de [[hardware-vps-tools]] tras la alerta de poco espacio. Complementa la operación de [[hermes-agent]] y el inventario de [[hardware-inventario]]. **No se ejecutó ninguna limpieza ni borrado en esta tarea.**

## Situación detectada (2026-10-31)

`/dev/sda3` (raíz `/`): 96 GB totales, 87 GB usados, **4.4 GB libres (96 %)**.

Confirmado en la revisión: **el espacio NO lo consumen copias de videos del NAS**. Todo el material audiovisual del VPS —clips de ttchop_robot, salidas de n8n y postiz— suma menos de 1 GB.

**Corrección 2026-12-23:** lo anterior no contemplaba `/root/gerardo_videos/` (11 GB, 70 carpetas). Se revisó contra el NAS (`Tiktok\Learning\gerardoSantiago_course`, 86 videos): 25 mp4 tenían copia exacta por tamaño y se borraron del VPS (~7 GB); 6 mp4 sin copia se subieron a `vps_rescate_2026-12-23\` con SHA-256 verificado y luego se borraron del VPS. Quedan en el VPS 297 fragmentos `.ts` (~0.13 GB), sin copia en el NAS. Disco tras la limpieza: 82 % usado, 17 GB libres.

## Consumidores principales

| Causa | Tamaño | Detalle |
|---|---|---|
| Docker (`/var/lib/docker`) | ~48 GB | Más de la mitad del disco |
| └ Capas de imágenes (`overlay2`) | 49 GB | 33 imágenes; 11.6 GB recuperables y 13 imágenes huérfanas `<none>` (tres de 2.2 GB) |
| └ Build cache | 5.9 GB | 100 % recuperable |
| └ Volúmenes | 7.5 GB | `paperclip_paperclip-data` 3.6 GB (servicio obsoleto), `n8n_n8n_data` 2.4 GB, `tradenote_mongo` 509 MB, `postiz-uploads` 493 MB |
| └ Logs de contenedores | 4.0 GB | `postiz-postgres` 3.1 GB + `postiz` 479 MB + otros |
| └ Imagen Paperclip | 5.1 GB | `ghcr.io/paperclipai/paperclip:latest` |
| `/root/.npm` | 11 GB | `_cacache` 9.3 GB + `_npx` 1.5 GB (caché pura) |
| `/root/n8n-server/n8n-backup` | 2.2 GB | `database.sqlite` de mayo 2025 |
| `/root/.codex` | 1.6 GB | Varias releases del binario (0.163.0 a 0.166.0) |
| `/var/cache/apt` | 1.9 GB | Paquetes `.deb`, incluido `linux-firmware` de 300 MB |
| `/root/.hermes` | 8.6 GB | `jr_developer` 2.0 GB, `ttchop_robot` 1.0 GB, caché global 697 MB |
| Otros en `/root` | — | `.cache` 819 MB, `.nvm` 768 MB, `cacho_inmotion` 717 MB, `.local` 552 MB (`opencode.db` 0.4 GB), `.claude` 301 MB, `.opencode` 238 MB |

## Causa raíz de los logs gigantes

Ningún contenedor tiene rotación de logs salvo `affine_app` (`max-size: 500m`). El daemon no configura log driver en `/etc/docker/daemon.json` (solo DNS). `postiz-postgres` acumuló 3.1 GB desde el 18 de octubre, lo que indica que ese contenedor está registrando errores de forma continua: **conviene investigar el motivo, no solo truncar el archivo**, porque el problema se repetirá.

## Acciones y su estado de autorización

| # | Acción | Ahorro | Estado |
|---|---|---|---|
| 1 | `npm cache clean --force` | ~11 GB | **Ejecutada 2026-10-31** (11 GB → 1.5 GB) |
| 2 | `docker builder prune -af` | ~5.9 GB | **Ejecutada 2026-10-31** (caché a 0) |
| 3 | `docker image prune -f` (huérfanas) | ~11.6 GB | **Ejecutada 2026-10-31** (33 → 20 imágenes, 0 huérfanas) |
| 4 | Truncar logs de contenedores | ~4.0 GB | **Ejecutada 2026-10-31** (4.0 GB → 864 KB) |
| 5 | `apt-get clean` | ~1.9 GB | **Ejecutada 2026-10-31** (1.9 GB → 48 KB) |
| 6 | Eliminar Paperclip (imagen + volumen + `pgdata`) | ~8.5 GB | **Ejecutada 2026-10-31** (compose `down`, imagen, 3 volúmenes y la red borrados) |
| 7 | Borrar respaldo de n8n de mayo 2025 | 2.0 GB | **Ejecutada 2026-10-31** (no lo montaba ningún contenedor) |
| 8 | Tradenote (contenedores detenidos 3 meses + volumen mongo) | ~0.5 GB | **Ejecutada 2026-10-31** (2 contenedores y 2 volúmenes borrados) |
| 9 | Releases viejas de Codex (0.163.0, 0.165.0) | ~0.9 GB | **Ejecutada 2026-10-31** (se conserva 0.166.0, que usa el daemon activo) |
| 10 | Modelos de transcripción duplicados en `jr_developer` | ~1 GB | **Ejecutada 2026-10-31** (se conserva `models/`; solo se borraron las 2 copias) |
| 11 | Caché `_npx` restante | 1.5 GB | **Ejecutada 2026-10-31** |

### Resultado de la limpieza autorizada (2026-10-31)

Ejecutadas las acciones 1–5 tras autorización de Arturo: el disco pasó de **87 GB usados / 4.4 GB libres (96 %)** a **58 GB usados / 34 GB libres (64 %)** — unos **29.6 GB liberados**. Servicios verificados después: n8n y Affine responden HTTP 200 y ningún contenedor se detuvo.

### Segunda limpieza autorizada (2026-10-31, mismo día)

Arturo autorizó también las acciones 6–11 y se ejecutaron: Paperclip (contenedores, imagen, `paperclip_paperclip-data`, `paperclip_pgdata`, `paperclip_tailscale-state` y red), respaldo de n8n de mayo 2025, Tradenote (2 contenedores y 2 volúmenes), releases de Codex 0.163.0/0.165.0, copias duplicadas del modelo de transcripción en `jr_developer` y la caché `_npx`.

Estado final del disco: **44 GB usados / 48 GB libres (48 %)**, frente a los 87 GB usados / 4.4 GB libres (96 %) del inicio — **43 GB liberados en total**. Comprobaciones posteriores: n8n y Affine responden HTTP 200, el daemon de Codex 0.166.0 sigue activo y ninguno de los 8 contenedores que quedan se detuvo.

### Tercera limpieza autorizada (2026-10-31, mismo día)

Arturo autorizó también las imágenes Docker sin uso y apagar Postiz:

- **Imágenes sin uso:** `docker image prune -af` liberó **10.64 GB** (Tradenote, `mongo:6`, `mysql:8`, `php:8.2-cli`, `n8nio/n8n:latest`, `n8nio/n8n:latest-debian`, `postgres:17-alpine`, `alpine`, etc.). `n8n-custom:latest` **no** se borró: está en uso por el contenedor de n8n.
- **Postiz:** verificado que la app llevaba atascada desde julio esperando el puerto 4200 y que no respondía en `localhost:5000`; se apagó el proyecto (`docker compose down`) y se eliminaron sus 3 contenedores y su red. **Se conservaron los volúmenes de datos** (`postiz_postiz-config`, `postiz_postiz-uploads`, `postiz_postiz-postgres-data`, ~540 MB) porque contienen material suyo; borrarlos requiere confirmación aparte.

Estado final: **30 GB usados / 62 GB libres (32 %)**, frente a 87 GB usados / 4.4 GB libres (96 %) al inicio → **57 GB liberados en total**. Quedan 5 contenedores (3 de Affine + 2 de n8n) y 5 imágenes, todas en uso. n8n y Affine responden HTTP 200 y el daemon de Codex sigue activo.

### Cierre de las dos acciones de fondo (2026-10-31)

Siguiendo la recomendación aceptada por Arturo, no se borró nada más y se cerraron los dos pendientes que no eran de espacio:

- **Caddyfile de `n8n-server`:** se retiraron los bloques `postiz.lemonsushi.com`, `tradenote.lemonsushi.com` y `paperclip.lemonsushi.com`, cuyos servicios ya no existen (todos apuntaban a backends muertos). Backup en `Caddyfile.bak3-20261031`. Configuración validada con `caddy validate` y recargada en caliente con `caddy reload`. Verificado después: `notes` 200, `flows` 200, `hermes` 302 (su login), `postiz` ya no responde. Nótese que `rd.lemonsushi.com` sigue devolviendo 502 (RustDesk eliminado); se dejó sin tocar.
- **Rotación de logs de Docker:** `/etc/docker/daemon.json` ahora fija `log-driver: json-file` con `max-size: 10m` y `max-file: 3` (se conservó la configuración de DNS; backup en `disk-audit/daemon.json.bak-20261031`). Se reinició Docker y se recrearon los contenedores de `n8n-server` y `affine` para que heredaran la rotación. Verificado tras el reinicio: n8n 200, Affine 200, sitios de Caddy OK, n8n reactivó sus 4 workflows (`VideoCloner`, `ttchop_videoGen`, `ttchop_analizer`, `ttchop_webapp`) y los 5 contenedores reportan `max-size:10m max-file:3`. El total de logs de contenedores quedó en 140 KB.

Pendiente de decisión: los 540 MB de volúmenes de Postiz

Evidencia cruda de la auditoría: `/root/.hermes/cache/scratch/disk-audit/disk-report.md` (escaneo completo) y `Reporte-espacio-disco-vps.md` (resumen entregado). No se incorporaron al repositorio.

## Segunda pasada (2026-12-10) — el "No space left" intermitente

**Síntoma:** `ttchop_robot2` reportó `Error while filtering: No space left on device` varias veces el
2026-12-10 entre 03:42 y 03:57, mientras renderizaba con ffmpeg, y lo describió como **intermitente**
(«algo está llenando disco a ratos»). No es que falte siempre: el disco estaba al **80% (19 GB libres)** y un
render escribe GBs temporales → choca; al irse el temporal, «se arregla solo».

**Estado:** vps-tools `/dev/sda3` 96 GB, **73 GB usados / 19 GB libres (80%)**. Las otras máquinas sanas
(vps-projects 58%, Pi 5 13%).

**Consumidores medidos:**

| Qué | Tamaño |
| --- | --- |
| `ttchop_robot/workspace` | **11 GB** — carpetas por caso (`23_shavers_A` 1.6G, `24_shavers_B` 927M, `22_shavers_C` 843M…) del 1-dic y más viejo |
| Scratch de más de 24 h | **7.0 GB** en 73 carpetas |
| Docker (`/var/lib/docker`) | 11 GB (overlay2 7.5G + volúmenes 2.9G) |
| `/root/.cache` | 4 GB (huggingface 2.1G, pip 877M, whisper 464M ×2) |
| `state.db` por perfil | 1.2 GB (ttchop_robot 631M, default 257M, developer_ds 219M) |

### Causa raíz (el hallazgo)

El podador de scratch de Hermes **corre por perfil, cuando ese perfil arranca una sesión**. Los logs de poda
lo confirman: `ttchop_robot` (627 líneas) y `ttchop_robot2` (45) podan; **`jr_developer` y `developer_ds` NO
tienen ni un log de poda** — y acumulaban **2.9 GB y 1.6 GB**. Tiene sentido: `jr_developer` vive en la
suscripción ChatGPT y muere en 429 antes de llegar al podador. **La limpieza dependía de que el agente
arrancara bien; cuando no arranca, la basura crece en silencio.**

### Lo aplicado (2026-12-10, con OK de Arturo)

1. **Podado el scratch de todos los perfiles** con la **función de poda de Hermes**
   (`hermes_constants.prune_scratch_dir`, que reapea procesos y worktrees antes de borrar — no un `rm` a
   mano): **7.04 GB → 0.99 GB (−6.05 GB)**. `jr_developer` 2985→0 MB, `developer_ds` 1595→355 MB,
   `ttchop_robot2` 1510→422 MB, `ttchop_robot` 668→2 MB. Respetó las sesiones vivas.
2. **Cachés de paquetes:** pip 877→616 MB, npm 934→365 MB (el builder de Docker ya estaba en 0).
3. **Cron del sistema** para que no vuelva a depender de cada perfil:
   `0 5 * * * /usr/bin/python3 /root/scripts/podar-scratch.py >> /root/scripts/podar-scratch.log 2>&1`
   (respaldo del crontab en `crontab.backup-20261210-poda.txt`). Script: **`/root/scripts/podar-scratch.py`**
   (trae `--dry-run`).
4. **Pendiente (necesita el ojo de Arturo):** los **11 GB del `workspace`** de `ttchop_robot` — son
   artefactos por caso; los originales están en el NAS, pero hay que confirmar cuáles casos ya están cerrados
   antes de borrar.

**Resultado:** disco **80% → 73%** (26 GB libres) y la causa cerrada.

## Reglas para futuras limpiezas

- Ejecutar las limpiezas de caché/logs con autorización dentro de la misma conversación; **no borrar respaldos, volúmenes ni imágenes de servicios** sin autorización aparte.
- Antes de vaciar una caché de `npx`/Docker, verificar que no haya un worker o build en curso.
- Al añadir contenedores nuevos, fijar rotación de logs desde el inicio para no repetir este caso.
