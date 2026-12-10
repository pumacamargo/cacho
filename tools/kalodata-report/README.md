# kalodata-report — reporte diario de Kalodata sin LLM

Reporte diario de **Kalodata /video** (los videos que más vendieron **ayer**) sin agente:
scrape → formateo → archivos. Es la palanca «pasos deterministas fuera del agente» del
plan de costo ([[costo-tokens-ia]], [[crons-sin-llm]]).

## Qué hace

`kalodata-report.sh [OUTDIR]` — por defecto `OUTDIR=/root/kalodata-report/<YYYY-MM-DD>`:

1. Abre (si hace falta) el **túnel CDP** al Chromium del Pi (`ssh -L 9222`). Kalodata se
   automatiza **siempre desde el Chromium del Pi**: la IP del VPS recibe 403 de Cloudflare.
2. `scrape_video_yesterday.py` entra a `/video`, aplica el filtro **Yesterday**, ordena por
   **Item Sold** desc., cambia a **vista de lista** y guarda:
   - `top-videos.jpg` (captura de la tabla),
   - `top-videos.json` (`filtro`, `orden`, y las filas de la tabla).
3. Imprime **una línea** JSON de resumen. **No envía nada.**

## Verificado en vivo (2026-12-10)

```
{"filtro": "Yesterday (12/09)", "orden": "Item Sold · High to Low",
 "jpeg": ".../top-videos.jpg", "json": ".../top-videos.json", "filas": 11}
```
JPEG 1920×856, 11 filas. (Base del scraper: `/root/tiktok-tools/kalodata_final.py`, probado.)

## Lo que NO hace (y por qué)

- **Enviar a Telegram.** Es un efecto externo: se cablea con un cron `no_agent` que corra
  este script y entregue el JPEG — **pendiente del OK de Arturo** (ver `operations/crons-sin-llm.md`).
- **Traducir los títulos JP→ES.** Es el único paso que necesita modelo; lo hace el agente
  *si* se quiere — no es scrape. Por eso el agente puede quedar fuera del camino normal.

## Bajar los videos del top y mandarlos — `kalodata-videos.sh`

`kalodata-videos.sh [N] [OUTDIR] [--no-send]` (default N=5). Abre `/video`, aplica
**Yesterday** + orden **Item Sold** desc (mismo camino que el reporte), saca los **IDs** de
los covers, y por cada uno lee la **URL directa del MP4** del detalle
(`document.querySelector('video').src` → `live.kalocdn.com/video/<id>.mp4`), la baja con
`curl` y la **manda por Telegram** con `tg_send_video.py` (verifica `ok` + `message_id`).
**Sin preguntar** (regla de Arturo: los videos se mandan). Imprime **una línea** JSON.

- **Verificado en vivo (2026-12-10):** `{"bajados":2,"enviados":1,"fallos":0}` (720x1280).
- **Pitfall:** `document.querySelector('video')` devuelve el video del **banner promocional**
  (readyState 4, sin `src`). Hay que elegir el `<video>` cuyo `src` **contiene el ID**; el
  contenedor `[class*="group/video"]` ya no existe (los IDs salen del `background-image`).
- `--storage-cid / --storage-pub`: sube además los MP4 a `media/molde/` de esa publicación y
  los apunta en el `files` del módulo 2 (regla del repo). **Sin esos flags no sube nada.**
- El único paso que necesita modelo (traducir los títulos JP→ES) queda **fuera** del camino.

## Requisitos / pitfalls

- `websockets` en el VPS (probado con 15.0.1) y `curl` para sondear el túnel.
- La sesión de Kalodata la deja iniciada **Arturo**; el scraper **nunca teclea credenciales**.
- Si el `body` trae «captcha / unusual traffic», el script **para** con `{"error":"CAPTCHA"}`
  (no reintenta): avisar a Arturo.
- El readme del runbook completo está en `operations/kalodata.md` y el skill
  `kalodata-tiktok-shop-jp` (`references/cdp-y-filtros.md`).
