import json,urllib.request,asyncio,websockets,base64,sys
out=sys.argv[1]
async def main():
    tabs=json.load(urllib.request.urlopen("http://localhost:9223/json"))
    t=[x for x in tabs if x.get("type")=="page" and "flow.google.com" in x["url"]][0]
    async with websockets.connect(t["webSocketDebuggerUrl"], max_size=None) as ws:
        await ws.send(json.dumps({"id":1,"method":"Page.captureScreenshot","params":{"format":"png"}}))
        while True:
            r=json.loads(await ws.recv())
            if r.get("id")==1: break
        open(out,"wb").write(base64.b64decode(r["result"]["data"]))
        print("saved",out)
asyncio.run(main())
