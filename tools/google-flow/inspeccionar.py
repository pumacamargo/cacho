import json,urllib.request,asyncio,websockets
JS="""JSON.stringify({url:location.href,title:document.title,
dialogs:[...document.querySelectorAll('[role=dialog],[aria-modal=true],dialog')].map(d=>(d.innerText||'').slice(0,300)),
signin:/Sign in|Iniciar sesi/i.test(document.body.innerText.slice(0,2000)),
body:document.body.innerText.slice(0,400)})"""
async def main():
    tabs=json.load(urllib.request.urlopen("http://localhost:9223/json"))
    for t in tabs:
        if t.get("type")!="page": continue
        async with websockets.connect(t["webSocketDebuggerUrl"], max_size=None) as ws:
            await ws.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{"expression":JS,"returnByValue":True}}))
            while True:
                r=json.loads(await ws.recv())
                if r.get("id")==1: break
            print("TAB:",t["url"][:80]); print(r["result"]["result"].get("value")); print("---")
asyncio.run(main())
