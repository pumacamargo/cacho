#!/bin/bash
# kalodata-report.sh — reporte diario de Kalodata (/video) SIN LLM.
#
# Scrape + formateo. NO envía nada: deja el JPEG y el JSON en OUTDIR y reporta las rutas.
# El envío a Telegram y (opcional) la traducción JP->ES de los títulos son pasos aparte
# — ver tools/kalodata-report/README.md. Pensado para un cron `no_agent`.
#
# Uso: kalodata-report.sh [OUTDIR]
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
DATE="$(TZ=Asia/Tokyo date +%F)"
OUTDIR="${1:-/root/kalodata-report/$DATE}"
mkdir -p "$OUTDIR"

# 1) Túnel CDP al Chromium del Pi (la IP del VPS recibe 403 de Cloudflare; hay que salir por casa).
if ! curl -s --max-time 4 http://localhost:9222/json/version > /dev/null 2>&1; then
    ssh -o BatchMode=yes -f -N -L 9222:localhost:9222 root@100.117.79.114 \
        || { echo "ERROR: no pude abrir el túnel CDP al Pi (¿sigue viva la sesión de Chromium?)"; exit 1; }
    sleep 1
fi

# 2) Scrape (escribe JPEG + JSON y devuelve un resumen de una línea).
python3 "$HERE/scrape_video_yesterday.py" "$OUTDIR/top-videos.jpg" "$OUTDIR/top-videos.json"
rc=$?
echo "$OUTDIR"
exit $rc
