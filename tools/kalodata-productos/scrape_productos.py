#!/usr/bin/env python3
"""Kalodata /product (v4, final): filtros de Arturo + 50/Page + volcado de todas las columnas.
Filtros: Dates = Yesterday · Item Sold > 200 · Creator Number > 10 · Commission Rate < 10%
Uso: kalodata_productos4.py <salida.json> [salida.jpg]
"""
import asyncio, base64, json, sys, urllib.request, urllib.parse

SALIDA = sys.argv[1] if len(sys.argv) > 1 else "/tmp/kalodata_productos.json"
CAPTURA = sys.argv[2] if len(sys.argv) > 2 else "/tmp/kalodata_productos.jpg"
URL = "https://www.kalodata.com/product"

HELP = r"""
window.__f = (re, exact) => {
  const rx = re ? new RegExp(re, 'i') : null;
  let els=[...document.querySelectorAll('*')].filter(e=>e.offsetParent!==null && e.children.length<4);
  els = els.filter(e=>{const t=(e.textContent||'').trim(); if(!t) return false;
     if(exact!==undefined && exact!==null) return t===exact; return rx.test(t);});
  els.sort((a,b)=>(a.textContent||'').length-(b.textContent||'').length);
  return els.map(e=>{const r=e.getBoundingClientRect(); return {t:(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,60), x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2)};}).slice(0,12);
};
window.__panel = () => { const el=[...document.querySelectorAll('div')].find(e=>(e.innerText||'').trim().startsWith('Filters'));
  return el ? el.innerText.trim().replace(/\n+/g,' | ') : 'SIN PANEL'; };
'ok'
"""

req = urllib.request.Request("http://localhost:9222/json/new?" + urllib.parse.quote(URL, safe=""), method="PUT")
tab = json.load(urllib.request.urlopen(req, timeout=25))
tid = tab["id"]
print("pestana:", tid, flush=True)


async def main():
    import websockets
    async with websockets.connect(tab["webSocketDebuggerUrl"], max_size=120 * 1024 * 1024) as ws:
        i = 0
        async def cmd(m, **p):
            nonlocal i
            i += 1
            await ws.send(json.dumps({"id": i, "method": m, "params": p}))
            while True:
                r = json.loads(await ws.recv())
                if r.get("id") == i:
                    return r
        async def ev(e):
            r = await cmd("Runtime.evaluate", expression=e, returnByValue=True, awaitPromise=True)
            return r.get("result", {}).get("result", {}).get("value")
        async def click(x, y):
            for t in ("mousePressed", "mouseReleased"):
                await cmd("Input.dispatchMouseEvent", type=t, x=int(x), y=int(y), button="left", clickCount=1)
            await asyncio.sleep(0.5)
        async def key(k, code=None, vk=0):
            await cmd("Input.dispatchKeyEvent", type="rawKeyDown", key=k, code=code or k, windowsVirtualKeyCode=vk)
            await cmd("Input.dispatchKeyEvent", type="keyUp", key=k, code=code or k, windowsVirtualKeyCode=vk)
        async def first(re, exact=None):
            v = await ev("JSON.stringify(window.__f(%s,%s))" % (json.dumps(re), json.dumps(exact)))
            return json.loads(v) if v else []
        async def panel():
            return await ev("window.__panel()")

        async def escribir(ph, valor):
            v = await ev("""(() => {
              const inp=[...document.querySelectorAll('input')].filter(e=>e.placeholder===%s && e.getBoundingClientRect().width>0);
              if(!inp.length) return null; const e=inp[inp.length-1]; const r=e.getBoundingClientRect();
              return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});
            })()""" % json.dumps(ph))
            if not v:
                print(f"    !! sin input {ph}", flush=True); return False
            o = json.loads(v); await click(o["x"], o["y"])
            await cmd("Input.insertText", text=str(valor)); await asyncio.sleep(0.7)
            return True

        async def aplicar(nombre, minimo=None, maximo=None, token=None, preset=None):
            for intento in (1, 2):
                c = await ev("""(() => {
                  const els=[...document.querySelectorAll('*')].filter(e=>{
                    const r=e.getBoundingClientRect();
                    return r.width>0 && r.height>0 && e.children.length<4 && (e.textContent||'').trim()===%s && (r.x+r.width/2)<300;
                  });
                  if(!els.length) return null;
                  const e=els[0]; e.scrollIntoView({block:'center'});
                  const r=e.getBoundingClientRect();
                  return JSON.stringify([{x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}]);
                })()""" % json.dumps(nombre))
                c = json.loads(c) if c else []
                if not c:
                    print(f"  !! no encontré {nombre}", flush=True); return False
                o = c[0]
                await click(o["x"], o["y"]); await asyncio.sleep(2.5)
                if preset is not None:
                    vp = await ev("""(() => {
                      const it=[...document.querySelectorAll('[role="menuitem"], li')].filter(e=>{
                        const r=e.getBoundingClientRect();
                        return r.width>0 && r.height>0 && (e.innerText||'').trim()===%s && (r.x+r.width/2)<400;
                      });
                      if(!it.length) return null;
                      const e=it[0]; const r=e.getBoundingClientRect();
                      return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});
                    })()""" % json.dumps(preset))
                    if vp:
                        oo = json.loads(vp); await click(oo["x"], oo["y"]); await asyncio.sleep(1.5)
                        print(f"    preset {preset} clicado", flush=True)
                    else:
                        print(f"    !! preset {preset} no encontrado", flush=True)
                if minimo is not None: await escribir("Min", minimo)
                if maximo is not None: await escribir("Max", maximo)
                v = await ev("""(() => {
                  const ov=[...document.querySelectorAll('[class*="DropdownSelectWithRangeOverlay"]')].filter(e=>e.getBoundingClientRect().width>0);
                  if(!ov.length) return null;
                  const cands=[...ov[ov.length-1].querySelectorAll('button,div,span,a')].filter(e=>(e.innerText||'').trim()==='Apply');
                  const vis=cands.filter(e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0;});
                  if(!vis.length) return null;
                  const e=vis[vis.length-1]; const r=e.getBoundingClientRect();
                  return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2,w:Math.round(r.width)});
                })()""")
                if v:
                    o2 = json.loads(v); await click(o2["x"], o2["y"]); await asyncio.sleep(2.5)
                p = await panel()
                ok = (token is None) or (token in p)
                print(f"  {nombre} intento {intento}: {'OK' if ok else 'sin aplicar'} | {p[:150]}", flush=True)
                if ok:
                    return True
                await key("Escape", "Escape", 27); await asyncio.sleep(1)
            return False

        await cmd("Page.enable"); await cmd("Runtime.enable")
        for _ in range(40):
            await asyncio.sleep(1.5)
            if (await ev("document.readyState")) == "complete":
                break
        await asyncio.sleep(13)
        await ev(HELP)
        print("url:", await ev("location.href"), flush=True)

        # 1) fecha — disparador real del popup (la fila "Dates …") y opción "Yesterday"
        trig = await ev("""(() => {
          const els=[...document.querySelectorAll('[class*="group/hasvalue"],[class*="group/novalue"]')]
            .filter(e=>e.getBoundingClientRect().width>0 && /^Dates/i.test((e.innerText||'').trim()));
          if(!els.length) return null;
          const e=els[0]; const r=e.getBoundingClientRect();
          return JSON.stringify({x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2),
                                 t:(e.innerText||'').trim().replace(/\\s+/g,' ')});
        })()""")
        if trig:
            o = json.loads(trig); await click(o["x"], o["y"]); await asyncio.sleep(3)
            print("  disparador fechas:", o["t"], flush=True)
        else:
            print("  !! no encontré el disparador de fechas", flush=True)
        yy = await first(r"^yesterday")
        if yy:
            o = yy[0]; await click(o["x"], o["y"]); await asyncio.sleep(3)
            print("  opción elegida:", o["t"], flush=True)
        else:
            print("  !! la opción Yesterday no estaba en el popup", flush=True)
        sb = await first(None, "Submit") or await first(r"^submit$")
        if sb:
            o = sb[0]; await click(o["x"], o["y"]); await asyncio.sleep(10)
        etiqueta = await ev("(()=>{const m=(document.body.innerText).replace(/\\s+/g,' ').match(/Yesterday \\(\\d+\\/\\d+\\)/);return m?m[0]:'(no)';})()")
        print("fecha:", etiqueta, flush=True)

        # 2) numéricos
        await aplicar("Item Sold", minimo=200, token=">200")
        await aplicar("Creator Number", minimo=10, token=">10")
        await aplicar("Commission Rate", preset="<10%", token="<10%")
        print("PANEL:", await panel(), flush=True)

        # 3) Submit
        sb = await first(None, "Submit") or await first(r"^submit$")
        if sb:
            o = sb[0]; await click(o["x"], o["y"]); await asyncio.sleep(14)

        # 4) 50 / Page
        await ev("""(() => { const b=[...document.querySelectorAll('button')].find(e=>/\\/ Page/.test(e.innerText||'')); if(b) b.focus(); return true; })()""")
        await asyncio.sleep(1)
        await key("ArrowDown", "ArrowDown", 40)
        await asyncio.sleep(2.5)
        v = await ev("""(() => {
          const c=[...document.querySelectorAll('[role="option"]')].filter(e=>/^50\\s*\\/\\s*Page$/.test((e.innerText||'').trim()));
          if(!c.length) return null; const e=c[0]; const r=e.getBoundingClientRect();
          return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});
        })()""")
        print("opción 50:", v, flush=True)
        if v:
            o = json.loads(v); await click(o["x"], o["y"]); await asyncio.sleep(15)
        print("page size ahora:", await ev("""(() => { const s=document.querySelector('[data-slot="select-value"]'); return s?s.innerText.trim():'(?)'; })()"""), flush=True)

        # 5) lectura
        heads = await ev("""(() => JSON.stringify([...document.querySelectorAll('th')].map(e=>(e.innerText||'').trim().replace(/\\n+/g,' '))))()""")
        datos = await ev("""(() => {
          const out=[];
          for (const tr of [...document.querySelectorAll('tbody tr')]) {
            const celdas=[...tr.querySelectorAll('td')].map(td=>(td.innerText||'').trim());
            const a=tr.querySelector('a[href*="detail"], a[href*="product"]');
            const img=tr.querySelector('img');
            const imgs=[...tr.querySelectorAll('img')].map(e=>e.getAttribute('src')||e.getAttribute('data-src')||'');
            const bgs=[...tr.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(s=>s&&s.includes('http')).map(s=>s.slice(5,-2));
            const idm=((a&&a.getAttribute('href'))||'').match(/id=([0-9]+)/);
            out.push({celdas, href:a?a.getAttribute('href'):'', id:idm?idm[1]:'',
                      img:img?(img.getAttribute('src')||''):'', imgs, bgs: bgs.slice(0,3)});
          }
          return JSON.stringify({filas:out.length,datos:out});
        })()""")
        d = json.loads(datos)
        print("FILAS:", d["filas"], flush=True)
        shot = await cmd("Page.captureScreenshot", format="jpeg", quality=88)
        b64 = shot.get("result", {}).get("data")
        if b64:
            open(CAPTURA, "wb").write(base64.b64decode(b64)); print("captura:", CAPTURA, flush=True)
        json.dump({"panel": await panel(), "fecha_label": etiqueta,
                   "headers": json.loads(heads), "filas": d["datos"]},
                  open(SALIDA, "w"), ensure_ascii=False, indent=1)
        print("json:", SALIDA, flush=True)

    try:
        urllib.request.urlopen(f"http://localhost:9222/json/close/{tid}", timeout=15).read()
        print("pestana cerrada", flush=True)
    except Exception as e:
        print("no pude cerrar:", e, flush=True)

asyncio.run(main())
