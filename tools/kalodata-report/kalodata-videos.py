#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Baja de Kalodata los N videos del top (por Item Sold, ayer) SIN LLM y los manda.

POR QUE EXISTE
Bajar los videos del reporte diario de Kalodata era una sesion de agente. Es
determinista: abrir la lista -> sacar los IDs -> por cada ID leer la URL del MP4 del
detalle -> bajarla -> mandarla. La regla de Arturo: **se bajan y se mandan sin
preguntar** (2026-12-09). El unico paso que necesita modelo (traducir el titulo JP->ES)
queda FUERA del camino normal.

Camino verificado (skill ttchop-kalodata): la URL directa del MP4 que ya usa el
reproductor del detalle (`document.querySelector('video').src`), no el boton Download.
La firma de la URL caduca: se baja en el momento.

USO
    kalodata-videos.py [N] [OUTDIR] [--no-send] [--storage-cid <cid|nombre> --storage-pub <pid|nombre>]

    N        cuantos videos (default 5, los primeros del ranking).
    OUTDIR   default /root/kalodata-videos/<YYYY-MM-DD JST>.
    --no-send    baja pero NO manda por Telegram (para probar).
    --storage-cid/--storage-pub  ademas, sube los MP4 al Storage de ttchop3 dentro de la
                 carpeta `media/molde/` de esa publicacion y los apunta en el `files` del
                 modulo 2 (regla: lo que Arturo pida descargar tambien va al Storage de
                 ttchop3). Sin estos dos flags NO sube nada.

Corre en el VPS con el tunel CDP al Chromium del Pi. NO teclea credenciales (Arturo
deja la sesion iniciada). Imprime UNA linea con lo que bajo.
"""
from __future__ import annotations

import asyncio
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

CDP = "http://localhost:9222"
LISTA = "https://www.kalodata.com/video"
T = 25
HERE = os.path.dirname(os.path.abspath(__file__))
SENDER = os.path.join(HERE, "tg_send_video.py")

args = [a for a in sys.argv[1:] if not a.startswith("--")]
flags = [a for a in sys.argv[1:] if a.startswith("--")]


def _flag_value(name):
    if name in sys.argv and sys.argv.index(name) + 1 < len(sys.argv):
        return sys.argv[sys.argv.index(name) + 1]
    return None


N = int(args[0]) if args and args[0].isdigit() else 5
DATE = subprocess.run(["bash", "-c", "TZ=Asia/Tokyo date +%F"], capture_output=True, text=True).stdout.strip()
OUTDIR = args[1] if len(args) > 1 else f"/root/kalodata-videos/{DATE}"
SEND = "--no-send" not in flags
STORAGE_CID = _flag_value("--storage-cid")
STORAGE_PUB = _flag_value("--storage-pub")

UID = "o5FEYE85OOfn6KRYBdGO6TIKPmy1"
BUCKET = "ttchop3.firebasestorage.app"


class Conn:
    def __init__(self, ws):
        self.ws, self.i = ws, 0

    async def cmd(self, m, **p):
        self.i += 1
        await self.ws.send(json.dumps({"id": self.i, "method": m, "params": p}))
        while True:
            r = json.loads(await asyncio.wait_for(self.ws.recv(), timeout=T))
            if r.get("id") == self.i:
                return r

    async def ev(self, e):
        r = await self.cmd("Runtime.evaluate", expression=e, returnByValue=True, awaitPromise=True)
        return r.get("result", {}).get("result", {}).get("value")

    async def click(self, x, y):
        for t in ("mousePressed", "mouseReleased"):
            await self.cmd("Input.dispatchMouseEvent", type=t, x=int(x), y=int(y), button="left", clickCount=1)


async def conectar(ws_url):
    import websockets
    c = Conn(await websockets.connect(ws_url, max_size=80 * 1024 * 1024, open_timeout=15))
    await c.cmd("Page.enable")
    await c.cmd("Runtime.enable")
    return c


def nueva_pestana(url):
    req = urllib.request.Request(f"{CDP}/json/new?" + urllib.parse.quote(url, safe=""), method="PUT")
    return json.load(urllib.request.urlopen(req, timeout=25))


def cerrar(tid):
    try:
        urllib.request.urlopen(f"{CDP}/json/close/{tid}", timeout=15).read()
    except Exception:
        pass


# Los covers traen el ID del video en su background-image. NO dependemos del contenedor
# (`group/video` cambia): recorremos los elementos con esa imagen y deduplicamos por ID en
# orden de DOM, que es el orden del ranking ya mostrado.
JS_FILAS = r"""(() => {
  const out=[], vistos=new Set();
  for (const x of document.querySelectorAll('*')) {
    const m=(getComputedStyle(x).backgroundImage||'').match(/tiktok\.video\/(\d+)\//);
    if(!m) continue;
    const id=m[1]; if(vistos.has(id)) continue; vistos.add(id);
    let cont=x; for(let k=0;k<7&&cont;k++){ if((cont.innerText||'').replace(/\s+/g,' ').trim().length>60) break; cont=cont.parentElement; }
    out.push({id, txt:(cont?.innerText||'').replace(/\s+/g,' ').trim().slice(0,400)});
  }
  return JSON.stringify(out);
})()"""

JS_VIDEO_SRC = (
    "(() => {"
    " const id=%s;"
    " const srcs=[...document.querySelectorAll('video')].map(v=>v.src||v.currentSrc||'').filter(Boolean);"
    " return srcs.find(s=>s.includes(id)) || srcs.find(s=>/kalocdn\\.com\\/video|tiktok\\.video/.test(s)) || '';"
    " })()"
)


async def main():
    os.makedirs(OUTDIR, exist_ok=True)
    tab = nueva_pestana(LISTA)
    print("pestana lista:", tab["id"], flush=True)
    c = await conectar(tab["webSocketDebuggerUrl"])
    for _ in range(30):
        await asyncio.sleep(1.5)
        if (await c.ev("document.readyState")) == "complete":
            break
    await asyncio.sleep(12)

    async def ev(e):
        return await c.ev(e)

    async def first(re, exact=None):
        js = """
        window.__f = (re, exact) => {
          const rx = re ? new RegExp(re, 'i') : null;
          let els=[...document.querySelectorAll('*')].filter(e=>e.offsetParent!==null && e.children.length<4);
          els = els.filter(e=>{const t=(e.textContent||'').trim(); if(!t) return false;
             if(exact!==undefined && exact!==null) return t===exact; return rx.test(t);});
          els.sort((a,b)=>(a.textContent||'').length-(b.textContent||'').length);
          return els.map(e=>{const r=e.getBoundingClientRect(); return {t:(e.textContent||'').trim().slice(0,60), x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2)};}).slice(0,12);
        };
        JSON.stringify(window.__f(%s,%s))""" % (json.dumps(re), json.dumps(exact))
        return await ev(js)

    body = (await ev("(document.body?document.body.innerText:'').slice(0,400).replace(/\\s+/g,' ')")) or ""
    if any(k in body.lower() for k in ("captcha", "unusual traffic", "verify to continue", "puzzle")):
        print(json.dumps({"error": "CAPTCHA", "body": body[:200]}))
        cerrar(tab["id"])
        sys.exit(4)

    # Modal promocional: sin cerrarlo TODOS los clics caen encima.
    for _ in range(2):
        await c.cmd("Input.dispatchKeyEvent", type="keyDown", key="Escape", code="Escape", windowsVirtualKeyCode=27)
        await c.cmd("Input.dispatchKeyEvent", type="keyUp", key="Escape", code="Escape", windowsVirtualKeyCode=27)
        await asyncio.sleep(0.6)

    # Fecha -> Yesterday (mismo camino probado del reporte).
    sel = await first(r"(\d{2}/\d{2}\s*[~-]\s*\d{2}/\d{2}|Last \d+ Days|Yesterday)")
    if sel:
        o = json.loads(sel)[0]
        await c.click(o["x"], o["y"])
        await asyncio.sleep(3)
        d = await first(r"^dates$")
        if d:
            o = json.loads(d)[0]
            await c.click(o["x"], o["y"])
            await asyncio.sleep(3)
        yy = await first(r"yesterday")
        if yy:
            o = json.loads(yy)[0]
            await c.click(o["x"], o["y"])
            await asyncio.sleep(3)
        sb = (await first(None, "Submit")) or (await first(r"^submit$"))
        if sb:
            o = json.loads(sb)[0]
            await c.click(o["x"], o["y"])
            await asyncio.sleep(9)
    filtro = await ev("(()=>{const m=(document.body.innerText).replace(/\\s+/g,' ').match(/Yesterday \\(\\d+\\/\\d+\\)/);return m?m[0]:'(no)';})()")
    print("filtro:", filtro, flush=True)

    # Orden por Item Sold con el DESPLEGABLE (en tarjetas no hay cabecera).
    so = await first(r"[·•]\s*(high|low)")
    if so and not json.loads(so)[0]["t"].lower().startswith("item sold"):
        o = json.loads(so)[0]
        await c.click(o["x"], o["y"])
        await asyncio.sleep(3)
        isold = await first(r"item sold")
        if isold:
            op = json.loads(isold)
            cand = [x for x in op if x["y"] > o["y"] and abs(x["y"] - o["y"]) < 400] or op
            await c.click(cand[0]["x"], cand[0]["y"])
            await asyncio.sleep(8)
    orden = await ev("(()=>{const m=(document.body.innerText).replace(/\\s+/g,' ').match(/(Revenue|Item Sold|Views)\\s*[·•]\\s*(High|Low)[^A-Za-z]{0,3}to[^A-Za-z]{0,3}(High|Low)/i);return m?m[0]:'(no)';})()")
    print("orden:", orden, flush=True)

    filas = json.loads((await ev(JS_FILAS)) or "[]")
    elegidas = filas[:N]
    print("IDs:", [f["id"] for f in elegidas], flush=True)
    if not elegidas:
        print(json.dumps({"error": "SIN_FILAS"}))
        cerrar(tab["id"])
        sys.exit(5)

    bajados, rutas, fallos, enviados = [], [], [], 0
    for k, f in enumerate(elegidas, 1):
        vid = f["id"]
        det = nueva_pestana(f"https://www.kalodata.com/video/detail?id={vid}&language=en-US")
        d = await conectar(det["webSocketDebuggerUrl"])
        for _ in range(20):
            await asyncio.sleep(1.5)
            if (await d.ev("document.readyState")) == "complete":
                break
        await asyncio.sleep(8)
        src = ""
        for intento in range(5):
            src = (await d.ev(JS_VIDEO_SRC % json.dumps(vid))) or ""
            if src.startswith("http"):
                break
            await asyncio.sleep(8)
        if not src.startswith("http"):
            diag = await d.ev("(()=>{const n=document.querySelectorAll('video').length;const v=document.querySelector('video');return JSON.stringify({n, childs:v?v.childElementCount:null, ready:v?v.readyState:null, poster:v?(v.poster||'').slice(0,40):null, body:(document.body.innerText||'').slice(0,120).replace(/\\s+/g,' ')});})()")
            cerrar(det["id"])
            fallos.append(vid)
            print(f"  {k}/{len(elegidas)} id={vid} SIN video.src (probable carrusel) diag={diag}", flush=True)
            continue
        destino = os.path.join(OUTDIR, f"video{k}_{vid}.mp4")
        r = subprocess.run(["curl", "-sL", "-A", "Mozilla/5.0", "-o", destino, src], capture_output=True, text=True)
        if r.returncode != 0 or not os.path.isfile(destino) or os.path.getsize(destino) < 10000:
            fallos.append(vid)
            print(f"  {k}/{len(elegidas)} id={vid} fallo el curl", flush=True)
            cerrar(det["id"])
            continue
        try:
            probe = subprocess.run(
                ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                 "stream=width,height", "-show_entries", "format=duration", "-of", "json", destino],
                capture_output=True, text=True, timeout=60)
            meta = json.loads(probe.stdout or "{}")
            w = meta.get("streams", [{}])[0].get("width", "?")
            h = meta.get("streams", [{}])[0].get("height", "?")
            dur = round(float(meta.get("format", {}).get("duration", 0) or 0), 1)
            rutas.append({"id": vid, "ruta": destino, "bytes": os.path.getsize(destino),
                          "res": f"{w}x{h}", "dur": dur, "titulo": f["txt"][:60], "enviado": False})
            print(f"  {k}/{len(elegidas)} id={vid} {os.path.getsize(destino)//1024}KB {w}x{h} {dur}s", flush=True)
        except Exception as e:
            fallos.append(vid)
            print(f"  {k}/{len(elegidas)} id={vid} ffprobe fallo: {e}", flush=True)
        cerrar(det["id"])

    cerrar(tab["id"])

    # Envio (regla de Arturo: sin preguntar). Verifica ok+message_id en cada uno.
    if SEND and rutas and os.path.isfile(SENDER):
        for idx, v in enumerate(rutas, 1):
            cap = f"Kalodata {DATE} · #{idx} · {v['res']} {v['dur']}s\n{v['titulo']}"
            env = subprocess.run([sys.executable, SENDER, v["ruta"], cap], capture_output=True, text=True, timeout=300)
            v["enviado"] = "ok: True" in (env.stdout or "")
            if v["enviado"]:
                enviados += 1

    # Storage opcional (regla del repo).
    subidos = 0
    if STORAGE_CID and STORAGE_PUB and rutas:
        try:
            subidos = subir_a_storage(rutas)
        except Exception as e:
            print(f"  (aviso: no pude subir al Storage: {e})", flush=True)

    resumen = {
        "fecha": DATE, "n": len(rutas), "fallos": fallos, "enviados": enviados,
        "storage_subidos": subidos, "outdir": OUTDIR, "rutas": rutas,
    }
    with open(os.path.join(OUTDIR, "videos.json"), "w", encoding="utf-8") as fh:
        json.dump(resumen, fh, ensure_ascii=False, indent=1)
    print(json.dumps({"fecha": DATE, "bajados": len(rutas), "enviados": enviados,
                      "fallos": len(fallos), "storage": subidos, "outdir": OUTDIR}, ensure_ascii=False))


def encode(value):
    if value is None:
        return {"nullValue": None}
    if isinstance(value, bool):
        return {"booleanValue": value}
    if isinstance(value, int):
        return {"integerValue": str(value)}
    if isinstance(value, float):
        return {"doubleValue": value}
    if isinstance(value, str):
        return {"stringValue": value}
    if isinstance(value, list):
        return {"arrayValue": {"values": [encode(v) for v in value]}}
    if isinstance(value, dict):
        return {"mapValue": {"fields": {k: encode(v) for k, v in value.items()}}}
    raise TypeError(type(value))


def subir_a_storage(rutas):
    """Sube los MP4 a `media/molde/` de la publicacion y los apunta en el `files` del modulo 2."""
    cfg_path = os.path.expanduser("~/.config/configstore/firebase-tools.json")
    tok = json.load(open(cfg_path))["tokens"]["access_token"]

    def api(path, method="GET", body=None):
        data = json.dumps(body).encode() if body else None
        req = urllib.request.Request("https://firestore.googleapis.com/v1/" + path, method=method, data=data)
        req.add_header("Authorization", "Bearer " + tok)
        req.add_header("Content-Type", "application/json")
        return json.load(urllib.request.urlopen(req, timeout=120))

    def nom(doc):
        return (doc.get("fields", {}).get("name", {}) or {}).get("stringValue", "")

    canales = api(f"projects/ttchop3/databases/(default)/documents/users/{UID}/channels?pageSize=50").get("documents", [])
    cid = next((d["name"].split("/")[-1] for d in canales if d["name"].split("/")[-1] == STORAGE_CID or STORAGE_CID.lower() in nom(d).lower()), None)
    if not cid:
        raise RuntimeError(f"canal {STORAGE_CID} no encontrado")
    pubs = api(f"projects/ttchop3/databases/(default)/documents/users/{UID}/channels/{cid}/publications?pageSize=200").get("documents", [])
    pid = next((d["name"].split("/")[-1] for d in pubs if d["name"].split("/")[-1] == STORAGE_PUB or STORAGE_PUB.lower() in nom(d).lower()), None)
    if not pid:
        raise RuntimeError(f"publicacion {STORAGE_PUB} no encontrada")

    files = []
    for v in rutas:
        nombre = os.path.basename(v["ruta"])
        sp = f"users/{UID}/channels/{cid}/publications/{pid}/media/molde/{nombre}"
        with open(v["ruta"], "rb") as fh:
            data = fh.read()
        req = urllib.request.Request(
            f"https://firebasestorage.googleapis.com/v0/b/{BUCKET}/o?uploadType=media&name={urllib.parse.quote(sp, safe='')}",
            method="POST", data=data)
        req.add_header("Authorization", "Bearer " + tok)
        req.add_header("Content-Type", "video/mp4")
        up = json.load(urllib.request.urlopen(req, timeout=300))
        t = (up.get("downloadTokens") or "").split(",")[0]
        w, h = (v["res"].split("x") + ["0"])[:2]
        files.append({"url": f"https://firebasestorage.googleapis.com/v0/b/{BUCKET}/o/{urllib.parse.quote(sp, safe='')}?alt=media&token={t}",
                      "name": nombre, "kind": "video", "width": int(w), "height": int(h), "bytes": v["bytes"]})

    doc = api(f"projects/ttchop3/databases/(default)/documents/users/{UID}/channels/{cid}/publications/{pid}")
    prev = []
    try:
        prev = (doc["fields"]["modules"]["mapValue"]["fields"]["2"]["mapValue"]["fields"]["data"]["mapValue"]["fields"].get("files") or {}).get("arrayValue", {}).get("values", [])
    except Exception:
        prev = []
    prev.extend(encode(f) for f in files)
    path = f"projects/ttchop3/databases/(default)/documents/users/{UID}/channels/{cid}/publications/{pid}?updateMask.fieldPaths=modules.%602%60.data"
    api(path, method="PATCH", body={"fields": {"modules": {"mapValue": {"fields": {"2": {"mapValue": {"fields": {"data": {"mapValue": {"fields": {"files": {"arrayValue": {"values": prev}}}}}}}}}}}}})
    return len(files)


if __name__ == "__main__":
    asyncio.run(main())
