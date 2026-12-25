import json,urllib.request,asyncio,websockets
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
        for typ in ("mouseMoved","mousePressed","mouseReleased"):
            await call("Input.dispatchMouseEvent",{"type":typ,"x":1257,"y":796,"button":"left","clickCount":1})
        print("submitted")
asyncio.run(main())
