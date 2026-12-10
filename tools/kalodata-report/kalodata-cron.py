#!/usr/bin/env python3
"""Cron sin LLM: reporte diario de Kalodata → Telegram de Arturo.

Corre `tools/kalodata-report/kalodata-report.sh` (scrape + formateo, sin modelo) y **envía el JPEG**
por la Bot API, verificando la entrega. Imprime UNA línea para que el cron `no_agent` la entregue.

Si el scrape falla o sale CAPTCHA, NO envía y sale con código ≠ 0 (el cron manda el aviso de error).
"""
from __future__ import annotations

import json
import os
import subprocess
import sys

TOOL = "/root/cacho/tools/kalodata-report"
SENDER = os.path.join(TOOL, "tg_send_photo.py")


def caption(filtro: str, orden: str, filas: list) -> str:
    lineas = [f"Kalodata · {filtro} · {orden}"]
    for f in filas[:6]:
        if isinstance(f, dict):
            # toma los primeros valores no vacíos, en orden de aparición
            vals = [str(v) for v in f.values() if v not in (None, "", [], {})]
            lineas.append(" · ".join(vals[:4])[:180])
        elif isinstance(f, (list, tuple)):
            lineas.append(" · ".join(str(v) for v in f[:4])[:180])
        else:
            lineas.append(str(f)[:180])
    if len(filas) > 6:
        lineas.append(f"(+{len(filas) - 6} filas más)")
    return "\n".join(lineas)[:1000]


def main() -> int:
    r = subprocess.run(["bash", os.path.join(TOOL, "kalodata-report.sh")],
                       capture_output=True, text=True, timeout=900)
    salida = (r.stdout or "").strip().splitlines()
    if r.returncode != 0:
        print("KALODATA FALLO: " + ((r.stderr or r.stdout or "").strip().splitlines() or ["sin salida"])[-1][:300])
        return 1

    outdir = salida[-1] if salida else ""
    resumen = {}
    for ln in salida:
        if ln.strip().startswith("{"):
            try:
                resumen = json.loads(ln)
            except Exception:
                pass
    if resumen.get("error"):
        print(f"KALODATA: {resumen['error']} — no se envió nada")
        return 1

    jpg = resumen.get("jpeg") or os.path.join(outdir, "top-videos.jpg")
    if not os.path.isfile(jpg):
        print(f"KALODATA: no encuentro el JPEG en {jpg}")
        return 1

    filas = resumen.get("filas") or []
    if isinstance(filas, int):
        filas = []
    cap = caption(resumen.get("filtro", "?"), resumen.get("orden", "?"), filas)
    env = subprocess.run([sys.executable, SENDER, jpg, cap], capture_output=True, text=True, timeout=300)
    ok = "ok: True" in (env.stdout or "")

    # Los VIDEOS del top (regla de Arturo: la lista Y los videos). Baja y manda sin preguntar.
    videos = ""
    try:
        v = subprocess.run(["bash", os.path.join(TOOL, "kalodata-videos.sh"), "5"],
                           capture_output=True, text=True, timeout=1500)
        vlin = [l for l in (v.stdout or "").strip().splitlines() if l.strip().startswith("{")]
        videos = vlin[-1] if vlin else f"rc={v.returncode}"
    except subprocess.TimeoutExpired:
        videos = "timeout bajando los videos"

    print(f"KALODATA {'LISTA ENVIADA' if ok else 'ERROR DE ENVÍO'}: {resumen.get('filtro','?')} · "
          f"{len(filas) if filas else resumen.get('filas','?')} filas · videos: {videos}"
          + ("" if ok else f" · {(env.stdout or env.stderr or '').strip()[:200]}"))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
