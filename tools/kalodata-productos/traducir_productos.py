#!/usr/bin/env python3
"""Traduce/condensa los nombres de producto de una corrida de /product (JP -> EN). **Idioma: inglés.**

Uso: traducir_productos.py <json> <salida_en.json>
Salida: {"<n>": "<descripción EN>", ...}  -> la usan la PÁGINA publicada y el REPORTE de Telegram.

El sidecar se llama `<fecha>_en.json` (el mismo nombre que esperan `build_productos_dia.py` y
`kalodata-productos-cron.py`).
"""
import json
import re
import sys
import urllib.error
import urllib.request

JSON = sys.argv[1]
OUT = sys.argv[2]
ENV = "/root/.hermes/.env"
MODEL = "google/gemini-2.5-flash-lite"
CHUNK = 12

PIDE = ("Translate and CONDENSE these Japanese TikTok Shop product titles into English. "
        "For each one return a short description (max 90 characters) saying WHAT IT IS and keeping "
        "brand/model when there is one; no prices, no emojis, no marketing copy. "
        "Return ONLY a JSON array of strings, one per element, in the same order, no text outside the JSON.\n\n")


def key():
    for ln in open(ENV, encoding="utf-8"):
        ln = ln.strip()
        if ln.startswith("OPENROUTER_API_KEY="):
            return ln.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("sin OPENROUTER_API_KEY")


def traducir(titulos, K):
    """Una llamada al modelo barato. Devuelve una lista de cadenas (misma longitud que `titulos`)."""
    cuerpo = json.dumps({"model": MODEL, "temperature": 0, "max_tokens": 2000,
                         "messages": [{"role": "user", "content": PIDE + json.dumps(titulos, ensure_ascii=False)}]}).encode()
    req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", data=cuerpo,
                                 headers={"Authorization": "Bearer " + K, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            resp = json.load(r)
        txt = ((resp.get("choices") or [{}])[0].get("message") or {}).get("content") or ""
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as e:
        print("  fallo el trozo", e)
        txt = "[]"
    txt = txt.strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```[a-zA-Z]*\s*|\s*```$", "", txt).strip()
    try:
        arr = json.loads(txt)
    except ValueError:
        m = re.search(r"\[.*\]", txt, re.S)
        arr = json.loads(m.group(0)) if m else []
    return arr if isinstance(arr, list) else []


d = json.load(open(JSON, encoding="utf-8"))
items = []
for pos, f in enumerate(d["filas"], 1):
    c = f.get("celdas") or []
    if len(c) < 12:
        continue
    n = int(c[0]) if c[0].strip().isdigit() else pos
    items.append((n, c[1].split("\n")[0].strip()))

K = key()
res = {}
for i in range(0, len(items), CHUNK):
    trozo = items[i:i + CHUNK]
    for (n, _), out in zip(trozo, traducir([t for _, t in trozo], K)):
        res[str(n)] = str(out).strip()[:110]
    print("  trozo %d/%d ok" % (i // CHUNK + 1, (len(items) + CHUNK - 1) // CHUNK))

json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("traducidos EN:", len(res), "->", OUT)
for n in sorted(res, key=int)[:6]:
    print(" ", n, res[n])
