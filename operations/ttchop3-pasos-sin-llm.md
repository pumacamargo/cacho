---
title: Pasos deterministas sin LLM de ttchop3 (tareas, módulo 5) y Kalodata (videos)
created: 2026-12-10
updated: 2026-12-10
type: runbook
tags: [ttchop3, kalodata, cron, automatizacion, tokens, runbook]
status: active
confidence: high
related: [crons-sin-llm, ttchop3-tareas, ttchop3-llenar-publicacion, kalodata-reporte-videos, costo-tokens-ia]
---

# Pasos deterministas sin LLM

Tres pasos fijos del pipeline que **antes eran sesiones de agente** y ahora son
scripts de una sola línea de salida (patrón de `tools/kalodata-report/`, ver
[[crons-sin-llm]] y el porqué del gasto en [[costo-tokens-ia]]). Todos **verificados
en seco**; la **primera corrida que escribe va con el OK de Arturo**.

## 1. Marcar la tarea de un canal (ttchop3)

`vps-projects:/root/projects/ttchop/ttchop3` → `scripts/tasks-mark.mjs`
(commiteado: `2cbe9dc`, repo **ttchop3**).

```bash
node scripts/tasks-mark.mjs <canal> <tarea> [--dry-run] [--unmark]
```

- `<canal>`: id o parte del nombre (p. ej. `Totocha`). `<tarea>`: el id
  (`carousel-morning`) o el momento (`morning`/`afternoon`/`evening`; **`daily` = el
  valor viejo que cae en `slot: ''`**).
- Usa **el mismo registro de la app** (`src/lib/tasks.js`): los cinco campos
  (`title, slot, lastDoneAt, createdAt, updatedAt`) que valida `firestore.rules`.
- **Idempotente**: si ya está hecha hoy no reescribe; correr dos veces no la
  des-marca. `--unmark` la deja pendiente.
- Si un momento tiene **varias tareas**, truena y pide el id (p. ej. `morning` en
  Hamaca Shop = `kalodata-products` + `kalodata-top`).
- **Una `daily` vuelve a estar pendiente al día siguiente y NO es un error**: el
  script sólo lee de vuelta y reporta el estado. Detalle: [[ttchop3-tareas]].

## 2. Subir las grabaciones de un caso al módulo 5 (ttchop3)

Mismo repo → `scripts/module5-recordings.mjs` (commiteado: `2cbe9dc`).

```bash
node scripts/module5-recordings.mjs --caso <caso> --channel <cid|nombre> \
     --publication <pid|nombre> [--write] [--multiproducto] [--dir <ruta>]
```

- **Sin `--write` es dry-run**: lista que subiría y **autocomprueba el contrato**
  (arma el módulo 5 con `project.js` sobre el documento real y dice con qué `status`
  quedaría). No sube ni escribe.
- Lee el NAS en `/mnt/polaris/tiktok/hamaca/edits/<caso>/input/recordings`
  (o `input/recording`; `--dir` fuerza una ruta). Un nivel de **subcarpetas = caso
  multiproducto**: cada subcarpeta (A/B/C) es un producto y va como **`tag`** de sus
  grabaciones (convención de `recordings.js`).
- Mide con `ffprobe` **la resolución de presentación** (aplica la rotación ±90°),
  sube a Storage por REST (`moduleRecordingReference`: siempre la carpeta del 5) y
  escribe con `moduleAction`. **Verifica**: lectura de vuelta + `Range: 0-99` en cada
  URL (200/206).
- El **NAS es muy lento** por CIFS (~12-26 s por `ffprobe`; sin caché de metadatos):
  las mediciones van **en paralelo** (4), pero un lote de 22 clips tardó ~6 min. No es
  el script: es el NAS (`/mnt/polaris`, ~0.3 MB/s). La subida real lee cada archivo
  completo, así que un caso de 600 MB tarda ~30+ min.
- El módulo 5 pide las **tomas del módulo 4** para quedar `complete`; si la
  publicación aún no las tiene, queda `pending` con un AVISO (no truena).

## 3. Bajar los videos del top de Kalodata y mandarlos

`vps-tools:/root/cacho/tools/kalodata-report/` → `kalodata-videos.sh` +
`kalodata-videos.py` + `tg_send_video.py` (repo **cacho**).

```bash
tools/kalodata-report/kalodata-videos.sh [N] [OUTDIR] [--no-send]
```

- Corre en **vps-tools** con el túnel CDP al Chromium del Pi (como el reporte).
- Abre `/video`, aplica **Yesterday** + orden **Item Sold** desc (mismo camino probado
  de `scrape_video_yesterday.py`), saca los **IDs** de los covers, y por cada uno lee
  la **URL directa del MP4** del detalle (`document.querySelector('video').src` →
  `live.kalocdn.com/video/<id>.mp4`), la baja (`curl`) y la manda por Telegram
  **sin preguntar** (regla de Arturo). `--no-send` para probar.
- **Pitfall (2026-12-10):** `document.querySelector('video')` devuelve el video del
  **banner promocional** (readyState 4, sin `src`). Hay que elegir el `<video>` cuyo
  `src` **contiene el ID** de Kalodata; el contenedor `[class*="group/video"]` ya no
  existe (los IDs salen del `background-image` de los covers).
- `--storage-cid/--storage-pub`: sube además los MP4 a `media/molde/` de esa
  publicación y los apunta en el `files` del módulo 2 (regla: lo que Arturo pida
  descargar también va al Storage de ttchop3). **Sin esos flags no sube nada**: el
  destino en Storage de una bajada suelta queda a decisión de Arturo.

## Pitfall de token (aplica a los tres)

El refresco del token del CLI de firebase usaba
`accounts.google.com/o/oauth2/v3/token`, que **quedó muerto (404 en HTML)**. El
intercambio de refresh token vive en **`oauth2.googleapis.com/token`**. Arreglado en
`ttchop3/qa/admin.mjs` (misma commit). Con la URL vieja el refresco fallaba y parecía
un problema de permisos; los scripts que escriben pasan por `adminAccessToken()`.

## Lo que falta

- **Primera corrida real** de los tres (subir / marcar / descargar+subir a Storage) —
  con el OK de Arturo.
- Cablear crons `no_agent` **si aplica** (los tres son a pedido; el reporte diario de
  Kalodata ya tiene su cron).
- Estado de los **módulos 4** de las publicaciones destino (el 5 necesita sus tomas
  para `complete`).
