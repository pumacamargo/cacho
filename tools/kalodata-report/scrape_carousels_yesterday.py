#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Kalodata /video — CARRUSELES más vendidos (ayer, JP) SIN LLM.

Aísla los posts foto con el filtro **Duration (s) Max = 2** (los carruseles tienen
duración ≈0 s y Kalodata SÍ les cuenta las ventas), filtra Yesterday, ordena por
Item Sold desc, cambia a vista de lista y guarda captura (JPEG) + filas (JSON).

Corre en el VPS con el túnel CDP al Chromium del Pi; NO teclea credenciales.

    scrape_carousels_yesterday.py <salida.jpg> <salida.json>

NO envía nada: sólo scrapea y escribe archivos.

Receta CDP del input React (lo que costó tiempo, ver skill `ttchop-kalodata`):
  - el `Max` es controlado por React: hay que teclear con `Input.dispatchKeyEvent`
    tipo `char` (el setter nativo + `input` y `insertText` NO commitean);
  - el botón `Apply` real del popup es el nodo **más estrecho** (los anchos son
    contenedores) — elegir por `w` mínimo, no por cercanía en `y`;
  - después, `Submit` del panel aplica fecha + duración.
"""
import asyncio
import base64
import json
import sys
import urllib.parse
import urllib.request

JPEG = sys.argv[1] if len(sys.argv) > 1 else "/tmp/kalodata_carruseles.jpg"
JSON_OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/kalodata_carruseles.json"
URL = "https://www.kalodata.com/video"
CDP = "http://localhost:9222"
T = 25
DUR_MAX = "2"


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
            r = await cmd("Runtime.evaluate", expression=e, returnByValue=True, awaitPromise=True)
            return r.get("result", {}).get("result", {}).get("value")

        async def click(x, y, pause=1.6):
            for t in ("mousePressed", "mouseReleased"):
                await cmd("Input.dispatchMouseEvent", type=t, x=int(x), y=int(y), button="left", clickCount=1)
                await asyncio.sleep(0.13)
            await asyncio.sleep(pause)

        async def rect_of(js):
            v = await ev(js)
            try:
                return json.loads(v)
            except (TypeError, ValueError):
                return None

        await cmd("Page.enable")
        await cmd("Runtime.enable")
        await cmd("Emulation.setDeviceMetricsOverride", width=1600, height=1500,
                  deviceScaleFactor=1, mobile=False)
        for _ in range(30):
            await asyncio.sleep(1.5)
            if (await ev("document.readyState")) == "complete":
                break
        await asyncio.sleep(14)

        body = (await ev("(document.body?document.body.innerText:'').slice(0,400).replace(/\\s+/g,' ')")) or ""
        if any(k in body.lower() for k in ("captcha", "unusual traffic", "verify to continue", "puzzle")):
            print(json.dumps({"error": "CAPTCHA", "body": body[:200]}))
            sys.exit(4)

        # 0) cerrar el modal promocional (si no, TODOS los clics caen encima)
        for _ in range(2):
            await cmd("Input.dispatchKeyEvent", type="keyDown", key="Escape", code="Escape",
                      windowsVirtualKeyCode=27, nativeVirtualKeyCode=27)
            await cmd("Input.dispatchKeyEvent", type="keyUp", key="Escape", code="Escape",
                      windowsVirtualKeyCode=27, nativeVirtualKeyCode=27)
            await asyncio.sleep(0.9)

        # 1) Fechas -> Yesterday (sin Submit: se aplica junto con la duración al final)
        r = await rect_of("""(()=>{const e=[...document.querySelectorAll('div')].find(x=>/cursor-pointer/.test(x.className||'')&&/^Dates/.test((x.innerText||'').trim()));if(!e)return null;const b=e.getBoundingClientRect();return JSON.stringify({x:b.x+b.width/2,y:b.y+b.height/2});})()""")
        if not r:
            print(json.dumps({"error": "NO_DATE_SELECTOR"}))
            sys.exit(5)
        await click(r["x"], r["y"], 2.2)
        opts = await rect_of("""JSON.stringify([...document.querySelectorAll('[class*="filterOptionBgHover"]')].map(e=>{const b=e.getBoundingClientRect();return{t:(e.innerText||'').trim().replace(/\\s+/g,' ').slice(0,40),x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}}).filter(o=>o.t&&o.x>0))""")
        opy = next((o for o in (opts or []) if "yesterday" in o["t"].lower()), None)
        if not opy:
            print(json.dumps({"error": "NO_YESTERDAY", "opts": opts}))
            sys.exit(5)
        await click(opy["x"], opy["y"], 1.6)

        # 2) Duration (s): Max = 2  (evento char + Apply del popup)
        r = await rect_of("""(()=>{const e=[...document.querySelectorAll('*')].find(x=>/^Duration/.test((x.innerText||'').trim())&&(x.innerText||'').trim().length<20);if(!e)return null;const b=e.getBoundingClientRect();return JSON.stringify({x:b.x+b.width/2,y:b.y+b.height/2});})()""")
        if not r:
            print(json.dumps({"error": "NO_DURATION_ROW"}))
            sys.exit(5)
        await click(r["x"], r["y"], 1.6)
        mx = await rect_of("""(()=>{const i=[...document.querySelectorAll('input')].find(x=>x.placeholder==='Max');if(!i)return null;const b=i.getBoundingClientRect();return JSON.stringify({x:b.x+b.width/2,y:b.y+b.height/2});})()""")
        if not mx:
            print(json.dumps({"error": "NO_MAX_INPUT"}))
            sys.exit(5)
        await click(mx["x"], mx["y"], 0.4)
        await cmd("Input.dispatchKeyEvent", type="char", text=DUR_MAX, key=DUR_MAX,
                  code="Digit" + DUR_MAX, unmodifiedText=DUR_MAX)
        await asyncio.sleep(0.6)
        aps = await rect_of("""JSON.stringify([...document.querySelectorAll('button,span,div')].filter(x=>(x.innerText||'').trim()==='Apply').map(e=>{const b=e.getBoundingClientRect();return{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),x1:Math.round(b.x),w:Math.round(b.width)}}))""")
        panel = [o for o in (aps or []) if o["x1"] < 420 and o["y"] > mx["y"] - 140] or (aps or [])
        ap = sorted(panel, key=lambda o: o["w"])[0] if panel else None
        if ap:
            await click(ap["x"], ap["y"], 1.3)

        # 3) Submit (aplica fecha + duración)
        r = await rect_of("""(()=>{const e=[...document.querySelectorAll('button,span,div')].find(x=>/^Submit$/i.test((x.innerText||'').trim()));if(!e)return null;const b=e.getBoundingClientRect();return JSON.stringify({x:b.x+b.width/2,y:b.y+b.height/2});})()""")
        if r:
            await click(r["x"], r["y"], 9)
        lt2 = await ev("[...document.querySelectorAll('*')].some(e=>/^<\\s*2$/.test((e.innerText||'').trim()))")
        dur_panel = await ev("""(()=>{const e=[...document.querySelectorAll('*')].find(x=>/^Duration/.test((x.innerText||'').trim())&&(x.innerText||'').trim().length<40);return e?e.innerText.replace(/\\n/g,' '):'?';})()""")
        filtro = await ev("(()=>{const m=(document.body.innerText).replace(/\\s+/g,' ').match(/Yesterday \\(\\d+\\/\\d+\\)/);return m?m[0]:'(no)';})()")

        # 4) vista de lista
        seg = await ev("""(()=>{const s=document.querySelector('[class*="view-mode-segmented"]');if(!s)return null;const tr=[...s.querySelectorAll('[data-slot="tabs-trigger"]')];const ina=tr.find(x=>x.getAttribute('data-active')==='false')||tr[tr.length-1];const b=ina.getBoundingClientRect();return JSON.stringify({x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)});})()""")
        if seg:
            k = json.loads(seg)
            await click(k["x"], k["y"], 2.5)

        # 5) orden por Item Sold (UN clic -> descendente)
        r = await rect_of("""(()=>{const e=[...document.querySelectorAll('th,div')].find(x=>/^Item Sold/.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>0);if(!e)return null;const b=e.getBoundingClientRect();return JSON.stringify({x:b.x+b.width/2,y:b.y+8});})()""")
        if r:
            await click(r["x"], r["y"], 3.5)

        # 6) captura
        shot = await cmd("Page.captureScreenshot", format="jpeg", quality=90, captureBeyondViewport=True)
        d = shot.get("result", {}).get("data")
        if d:
            open(JPEG, "wb").write(base64.b64decode(d))

        # 7) filas (id del cover + celdas)
        rows = await ev("""(() => {
          const trs=[...document.querySelectorAll('tbody tr')];
          const out=trs.map(tr=>{
            const tds=[...tr.querySelectorAll('td')].map(x=>(x.innerText||'').replace(/\\s+/g,' ').trim());
            const bg=[...tr.querySelectorAll('div')].map(d=>d.getAttribute('style')||'').join(' ');
            const m=bg.match(/tiktok\\.video\\/(\\d+)\\//);
            return {id:m?m[1]:null, tds};
          }).filter(x=>x.tds.length && x.tds.some(t=>t));
          return JSON.stringify(out);
        })()""")

    try:
        urllib.request.urlopen(f"{CDP}/json/close/{tid}", timeout=15).read()
    except Exception:
        pass

    data = {"filtro": filtro, "duracion": f"0 ~ {DUR_MAX}" if lt2 else "(NO aplicado)",
            "orden": "Item Sold · High to Low", "jpeg": JPEG, "rows": json.loads(rows or "[]")}
    open(JSON_OUT, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=1))
    print(json.dumps({"filtro": filtro, "duracion": data["duracion"], "jpeg": JPEG,
                      "json": JSON_OUT, "filas": len(data["rows"])}, ensure_ascii=False))
    if not lt2:
        sys.exit(6)


asyncio.run(main())
