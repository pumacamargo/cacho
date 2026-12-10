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

- **Enviar a Telegram.** `kalodata-report.sh` sólo deja los archivos: el cron `no_agent`
  (`~/.hermes/scripts/kalodata-cron.py`) manda el JPEG + los 5 videos y verifica la entrega
  (ver `operations/crons-sin-llm.md`).

## Traducción JP→ES de los títulos — la hace `kalodata-cron.py`

Los títulos del top vienen en japonés **dentro de la imagen**. Antes de enviar, el cron traduce los
6 primeros títulos al español con **UNA llamada directa** a un modelo barato por OpenRouter
(`google/gemini-2.5-flash-lite`, `OPENROUTER_API_KEY` de `/root/.hermes/.env`) — **no** una sesión de
agente: una llamada suelta son unos cientos de tokens, un turno de agente reenvía todo su contexto.
El cron **sigue siendo `no_agent`**. Los títulos traducidos van en el **caption** del JPEG
(`1. <título ES>` …); el JPEG sigue siendo la evidencia visual de la tabla.

- Si el modelo falla, **se manda el reporte igual** (sin traducción) y la línea de recibo lo dice
  (`… títulos ES: NO (falló) …`): un fallo de traducción **nunca** deja a Arturo sin su lista ni sus videos.
- Si una fila existe pero no se le puede sacar el título, el caption dice `(sin título)` — no se inventa.
- Los hashtags se quitan del título (son decoración) para que los 6 quepan dentro del límite de caption
  de Telegram (1,024 caracteres).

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
- El único paso que necesita modelo (traducir los títulos JP→ES) queda **fuera** de este script: lo hace
  `kalodata-cron.py` con una llamada directa al modelo, sólo para el caption del JPEG.

## Requisitos / pitfalls

- `websockets` en el VPS (probado con 15.0.1) y `curl` para sondear el túnel.
- La sesión de Kalodata la deja iniciada **Arturo**; el scraper **nunca teclea credenciales**.
- Si el `body` trae «captcha / unusual traffic», el script **para** con `{"error":"CAPTCHA"}`
  (no reintenta): avisar a Arturo.
- El readme del runbook completo está en `operations/kalodata.md` y el skill
  `kalodata-tiktok-shop-jp` (`references/cdp-y-filtros.md`).
