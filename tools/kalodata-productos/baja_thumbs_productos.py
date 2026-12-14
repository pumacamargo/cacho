#!/usr/bin/env python3
"""Baja los thumbnails de los productos de una corrida de /product y los deja recortados.

Uso: baja_thumbs_productos.py <json> <fecha>
Salida: /root/kalodata/productos/thumbs/<fecha>/<pid>.jpg (160×160, JPG q85)

**El nombre del archivo es el ID del producto** (`/tiktok.product/<pid>/cover.png`), no el lugar
que ocupó en la tabla: el ranking se mueve entre corridas y con el nombre por lugar el archivo se
pisaba con OTRO producto (y el navegador seguía sirviendo la imagen vieja → el thumb no cuadraba
con el título ni con el enlace). Si una fila no trae `pid`, se cae al número de fila.
"""
import io
import json
import os
import re
import sys
import urllib.request

JSON = sys.argv[1]
FECHA = sys.argv[2]
OUT = "/root/kalodata/productos/thumbs/%s" % FECHA
os.makedirs(OUT, exist_ok=True)

from PIL import Image  # noqa: E402

d = json.load(open(JSON, encoding="utf-8"))
filas = d["filas"]
ok = miss = 0
for pos, f in enumerate(filas, 1):
    c = f.get("celdas") or []
    if len(c) < 12:
        continue
    n = int(c[0]) if c[0].strip().isdigit() else pos
    bg = (f.get("bgs") or [""])[0]
    if "kalocdn.com" not in bg:
        miss += 1
        print("  sin cover:", n)
        continue
    m = re.search(r"/tiktok\.product/(\d+)/", bg)
    nombre = m.group(1) if m else str(n)
    try:
        req = urllib.request.Request(bg, headers={"User-Agent": "Mozilla/5.0"})
        raw = urllib.request.urlopen(req, timeout=30).read()
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        w, h = im.size
        s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2)).resize((160, 160), Image.LANCZOS)
        im.save(os.path.join(OUT, "%s.jpg" % nombre), "JPEG", quality=85)
        ok += 1
    except Exception as e:                       # noqa: BLE001
        miss += 1
        print("  fallo", nombre, type(e).__name__, str(e)[:80])
print("thumbs ok=%d sin=%d en %s" % (ok, miss, OUT))
