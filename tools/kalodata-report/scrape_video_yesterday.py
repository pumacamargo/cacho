#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Kalodata /video — reporte diario SIN LLM: filtro Yesterday + orden Item Sold +
vista de lista + captura (JPEG) + filas (JSON).

Base: `/root/tiktok-tools/kalodata_final.py` (probado). Corre en el VPS con el túnel
CDP al Chromium del Pi; NO teclea credenciales (Arturo deja la sesión iniciada).

    scrape_video_yesterday.py <salida.jpg> <salida.json>

NO envía nada: sólo scrapea y escribe archivos. El envío (Telegram) y la traducción
JP→ES de los títulos son pasos aparte (ver tools/kalodata-report/README.md).
"""
import asyncio
import base64
import json
import sys
import urllib.parse
import urllib.request

JPEG = sys.argv[1] if len(sys.argv) > 1 else "/tmp/kalodata_lista.jpg"
JSON_OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/kalodata_lista.json"
URL = "https://www.kalodata.com/video"
CDP = "http://localhost:9222"
T = 25


async def main():
    req = urllib.request.Request(f"{CDP}/json/new?" + urllib.parse.quote(URL, safe=""), method="PUT")
    tab = json.load(urllib.request.urlopen(req, timeout=25))
    ws_url, tid = tab["webSocketDebuggerUrl"], tab["id"]
    print("pestana:", tid, flush=True)

    import websockets
    async with websockets.connect(ws_url, max_size=80 * 1024 * 1024, open_timeout=15) as c:
        i = 0

        async def cmd(m, **p):
            nonlocal i
            i += 1
            await c.send(json.dumps({"id": i, "method": m, "params": p}))
            while True:
                r = json.loads(await asyncio.wait_for(c.recv(), timeout=T))
                if r.get("id") == i:
                    return r

        async def ev(e):
            r = await cmd("Runtime.evaluate", expression=e, returnByValue=True)
            return r.get("result", {}).get("result", {}).get("value")

        async def click(x, y):
            for t in ("mousePressed", "mouseReleased"):
                await cmd("Input.dispatchMouseEvent", type=t, x=int(x), y=int(y), button="left", clickCount=1)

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
            v = await ev(js)
            return v

        await cmd("Page.enable")
        await cmd("Runtime.enable")
        for _ in range(30):
            await asyncio.sleep(1.5)
            if (await ev("document.readyState")) == "complete":
                break
        await asyncio.sleep(12)

        body = (await ev("(document.body?document.body.innerText:'').slice(0,400).replace(/\\s+/g,' ')")) or ""
        if any(k in body.lower() for k in ("captcha", "unusual traffic", "verify to continue", "puzzle")):
            print(json.dumps({"error": "CAPTCHA", "body": body[:200]}))
            sys.exit(4)

        # fecha -> Yesterday
        sel = await first(r"(\d{2}/\d{2}\s*[~-]\s*\d{2}/\d{2}|Last \d+ Days|Yesterday)")
        if sel:
            o = json.loads(sel)[0]
            await click(o["x"], o["y"])
            await asyncio.sleep(3)
            d = await first(r"^dates$")
            if d:
                o = json.loads(d)[0]
                await click(o["x"], o["y"])
                await asyncio.sleep(3)
            yy = await first(r"yesterday")
            if yy:
                o = json.loads(yy)[0]
                await click(o["x"], o["y"])
                await asyncio.sleep(3)
            sb = (await first(None, "Submit")) or (await first(r"^submit$"))
            if sb:
                o = json.loads(sb)[0]
                await click(o["x"], o["y"])
                await asyncio.sleep(9)
        filtro = await ev("(()=>{const m=(document.body.innerText).replace(/\\s+/g,' ').match(/Yesterday \\(\\d+\\/\\d+\\)/);return m?m[0]:'(no)';})()")

        # orden por Item Sold
        so = await first(r"[·•]\s*(high|low)")
        if so and not json.loads(so)[0]["t"].lower().startswith("item sold"):
            o = json.loads(so)[0]
            # El menú de orden a veces tarda en renderizar: reintentar apertura (no asumir "[]" = encontrado).
            op = []
            for intento in range(1, 4):
                await click(o["x"], o["y"])
                await asyncio.sleep(2 + 2 * intento)
                isold = await first(r"item sold")
                op = json.loads(isold) if isold else []
                if op:
                    break
                await ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))")
                await asyncio.sleep(2)
            if not op:
                print(json.dumps({"error": "ORDEN_ITEM_SOLD_NO_ENCONTRADO"}))
                sys.exit(5)
            cand = [x for x in op if x["y"] > o["y"] and abs(x["y"] - o["y"]) < 400] or op
            await click(cand[0]["x"], cand[0]["y"])
            await asyncio.sleep(8)
        orden = await ev("(()=>{const m=(document.body.innerText).replace(/\\s+/g,' ').match(/(Revenue|Item Sold|Views)\\s*[·•]\\s*(High|Low)[^A-Za-z]{0,3}to[^A-Za-z]{0,3}(High|Low)/i);return m?m[0]:'(no)';})()")

        # vista de lista
        seg = await ev("""(() => {
          const s=document.querySelector('[class*="view-mode-segmented"]');
          if(!s) return null;
          const kids=[...s.querySelectorAll('[data-slot="tabs-trigger"]')].map(e=>{const r=e.getBoundingClientRect();
            return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),act:e.getAttribute('data-active')};});
          return JSON.stringify(kids);
        })()""")
        if seg:
            kids = json.loads(seg)
            inact = [k for k in kids if k.get("act") == "false"] or kids
            k = inact[0]
            await click(k["x"], k["y"])
            await asyncio.sleep(9)

        shot = await cmd("Page.captureScreenshot", format="jpeg", quality=90)
        d = shot.get("result", {}).get("data")
        if d:
            open(JPEG, "wb").write(base64.b64decode(d))

        rows = await ev("""(() => {
          const rs=[...document.querySelectorAll('tr')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').trim()).filter(t=>t.length>20);
          return JSON.stringify(rs.slice(0,14));
        })()""")

    try:
        urllib.request.urlopen(f"{CDP}/json/close/{tid}", timeout=15).read()
    except Exception:
        pass

    filas = json.loads(rows or "[]")
    # Guard: si Kalodata enmascara las métricas (plan/suscripción), NO mandar una tabla de "****".
    datos = [f for f in filas if "Revenue" not in f[:80] and f.strip()]
    if datos and all("****" in f for f in datos):
        print(json.dumps({"error": "DATOS_ENMASCARADOS: Kalodata oculta métricas (****); revisar plan/suscripción"}))
        sys.exit(7)
    data = {"filtro": filtro, "orden": orden, "jpeg": JPEG, "rows": filas}
    open(JSON_OUT, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=1))
    print(json.dumps({"filtro": filtro, "orden": orden, "jpeg": JPEG, "json": JSON_OUT,
                      "filas": len(data["rows"])}, ensure_ascii=False))


asyncio.run(main())
