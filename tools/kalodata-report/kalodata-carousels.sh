#!/bin/bash
# kalodata-carousels.sh — CARRUSELES más vendidos de Kalodata (/video) SIN LLM.
#
# Aísla los posts foto (Duration Max=2), filtra Yesterday, ordena por Item Sold desc.
# NO envía nada: deja el JPEG y el JSON en OUTDIR y reporta las rutas.
# El envío a Telegram y la traducción JP->ES son pasos aparte
# (tools/kalodata-report/kalodata-carousels-cron.py). Pensado para un cron `no_agent`.
#
# Uso: kalodata-carousels.sh [OUTDIR]
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
DATE="$(TZ=Asia/Tokyo date +%F)"
OUTDIR="${1:-/root/kalodata-report/carruseles/$DATE}"
mkdir -p "$OUTDIR"

# 1) Túnel CDP al Chromium del Pi (la IP del VPS recibe 403 de Cloudflare; hay que salir por casa).
if ! curl -s --max-time 4 http://localhost:9222/json/version > /dev/null 2>&1; then
    ssh -o BatchMode=yes -f -N -L 9222:localhost:9222 root@100.117.79.114 \
        || { echo "ERROR: no pude abrir el túnel CDP al Pi (¿sigue viva la sesión de Chromium?)"; exit 1; }
    sleep 1
fi

# 2) Scrape (escribe JPEG + JSON y devuelve un resumen de una línea).
python3 "$HERE/scrape_carousels_yesterday.py" "$OUTDIR/top-carousels.jpg" "$OUTDIR/top-carousels.json"
rc=$?
echo "$OUTDIR"
exit $rc
