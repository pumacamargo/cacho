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

# Tunel CDP al Chromium del Pi (la IP del VPS recibe 403 de Cloudflare; hay que salir por casa).
if ! curl -s --max-time 4 http://localhost:9222/json/version > /dev/null 2>&1; then
    ssh -o BatchMode=yes -f -N -L 9222:localhost:9222 root@100.117.79.114 \
        || { echo "ERROR: no pude abrir el tunel CDP al Pi (¿sigue viva la sesion de Chromium?)"; exit 1; }
    sleep 1
fi

python3 "$HERE/kalodata-videos.py" "$@"
