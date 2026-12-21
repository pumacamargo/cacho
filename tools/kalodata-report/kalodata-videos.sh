#!/bin/bash
# kalodata-videos.sh — baja los N videos del top de Kalodata SIN LLM y los manda.
#
# Baja + envia (regla de Arturo: los videos se mandan sin preguntar). El unico paso que
# necesita modelo (traducir el titulo JP->ES) queda fuera del camino normal.
# Pensado para un cron `no_agent`.
#
# Uso: kalodata-videos.sh [N] [OUTDIR] [--no-send]
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
N="${1:-5}"

# Tunel CDP al Chromium del Pi. Reintenta conectividad, nunca el scrape/captcha.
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

python3 "$HERE/kalodata-videos.py" "$@"
