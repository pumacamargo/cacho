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

## Requisitos / pitfalls

- `websockets` en el VPS (probado con 15.0.1) y `curl` para sondear el túnel.
- La sesión de Kalodata la deja iniciada **Arturo**; el scraper **nunca teclea credenciales**.
- Si el `body` trae «captcha / unusual traffic», el script **para** con `{"error":"CAPTCHA"}`
  (no reintenta): avisar a Arturo.
- El readme del runbook completo está en `operations/kalodata.md` y el skill
  `kalodata-tiktok-shop-jp` (`references/cdp-y-filtros.md`).
