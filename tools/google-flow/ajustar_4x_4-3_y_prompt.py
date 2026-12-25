import json,urllib.request,asyncio,websockets
PROMPT=("Graphic t-shirt print design in the Threadless style: a surfer riding a big curling wave, "
"bold flat vector illustration, thick clean black outlines, limited vibrant palette of coral, teal, mustard and cream, "
"retro-modern, with a small sun and palm leaves; a short catchy slogan 'RIDE THE WAVE' integrated into the artwork. "
"Isolated on a plain white background, centered composition, no mockup, no shirt, print-ready artwork.")
async def main():
    tabs=json.load(urllib.request.urlopen("http://localhost:9223/json"))
    t=[x for x in tabs if x.get("type")=="page" and "flow.google.com" in x["url"]][0]
    async with websockets.connect(t["webSocketDebuggerUrl"], max_size=None) as ws:
        i=0
        async def call(m,p=None):
            nonlocal i; i+=1
            await ws.send(json.dumps({"id":i,"method":m,"params":p or {}}))
            while True:
                r=json.loads(await ws.recv())
                if r.get("id")==i: return r
        async def click(x,y):
            for typ in ("mouseMoved","mousePressed","mouseReleased"):
                await call("Input.dispatchMouseEvent",{"type":typ,"x":x,"y":y,"button":"left","clickCount":1})
            await asyncio.sleep(1.2)
        async def key(k,c,vk):
            for typ in ("keyDown","keyUp"):
                await call("Input.dispatchKeyEvent",{"type":typ,"key":k,"code":c,"windowsVirtualKeyCode":vk})
        # 1) open settings popover, 2) open aspect dropdown, 3) pick 4:3
        await click(1109,796)
        await click(932,462)
        await click(969,355)
        r=await call("Runtime.evaluate",{"expression":"JSON.stringify([...document.querySelectorAll('button,[role=button],div,span')].filter(e=>/^4:3/.test((e.innerText||'').trim())).map(e=>(e.innerText||'').trim().slice(0,30)))","returnByValue":True})
        print("aspect_options_text:",r["result"]["result"]["value"])
        await key("Escape","Escape",27)
        await asyncio.sleep(1)
        # 4) type prompt
        await click(760,796)
        await call("Input.insertText",{"text":PROMPT})
        await asyncio.sleep(2)
        r=await call("Runtime.evaluate",{"expression":"JSON.stringify((document.querySelector('.ProseMirror')||{}).innerText||'')","returnByValue":True})
        txt=json.loads(r["result"]["result"]["value"])
        print("prompt_len:",len(txt), "starts:", txt[:50])
asyncio.run(main())
