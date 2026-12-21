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

# 1) Túnel CDP al Chromium del Pi. Reintenta sólo conectividad, nunca el scrape/captcha.
PI="root@100.117.79.114"
CDP_URL="http://localhost:9222/json/version"
if ! curl -fsS --max-time 4 "$CDP_URL" > /dev/null 2>&1; then
    for intento in 1 2 3 4 5; do
        if ssh -o BatchMode=yes -o ConnectTimeout=10 "$PI" true >/dev/null 2>&1 && \
           ssh -o BatchMode=yes -o ConnectTimeout=10 -f -N -L 9222:localhost:9222 "$PI" >/dev/null 2>&1; then
            for _ in 1 2 3 4 5; do
                curl -fsS --max-time 4 "$CDP_URL" > /dev/null 2>&1 && break
                sleep 1
            done
            curl -fsS --max-time 4 "$CDP_URL" > /dev/null 2>&1 && break
        fi
        if [ "$intento" -lt 5 ]; then
            espera=$((20 + (intento - 1) * 10))
            echo "Pi/CDP no disponible (intento $intento/5); reintentando en ${espera}s" >&2
            sleep "$espera"
        fi
    done
    if ! curl -fsS --max-time 4 "$CDP_URL" > /dev/null 2>&1; then
        echo "ERROR: Pi inalcanzable tras 5 intentos (SSH/CDP localhost:9222)" >&2
        exit 1
    fi
fi

# 2) Scrape (escribe JPEG + JSON y devuelve un resumen de una línea).
python3 "$HERE/scrape_carousels_yesterday.py" "$OUTDIR/top-carousels.jpg" "$OUTDIR/top-carousels.json"
rc=$?
echo "$OUTDIR"
exit $rc
