import json,urllib.request,asyncio,websockets,base64,sys
OUT=sys.argv[1]
JS="""(async()=>{const imgs=[...document.querySelectorAll('img')].filter(i=>i.naturalWidth>300&&i.src.startsWith('http')).map(i=>i.src);const uniq=[...new Set(imgs)];const res=[];for(const u of uniq){try{const b=await (await fetch(u)).blob();const buf=new Uint8Array(await b.arrayBuffer());let s='';for(let k=0;k<buf.length;k+=32768)s+=String.fromCharCode.apply(null,buf.subarray(k,k+32768));res.push({src:u.slice(0,60),type:b.type,b64:btoa(s)});}catch(e){res.push({src:u.slice(0,60),err:String(e)})}}return JSON.stringify(res);})()"""
async def main():
    tabs=json.load(urllib.request.urlopen("http://localhost:9223/json"))
    t=[x for x in tabs if x.get("type")=="page" and "flow.google.com" in x["url"]][0]
    async with websockets.connect(t["webSocketDebuggerUrl"], max_size=None) as ws:
        await ws.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{"expression":JS,"returnByValue":True,"awaitPromise":True}}))
        while True:
            r=json.loads(await ws.recv())
            if r.get("id")==1: break
        items=json.loads(r["result"]["result"]["value"])
        print("found:",len(items))
        for n,it in enumerate(items[:4],1):
            if "err" in it: print("err",n,it["err"][:120]); continue
            ext="png" if "png" in it["type"] else "jpg" if "jpeg" in it["type"] or "jpg" in it["type"] else "webp" if "webp" in it["type"] else "bin"
            p=f"{OUT}/flow_{n}.{ext}"; open(p,"wb").write(base64.b64decode(it["b64"])); print(p, it["type"])
asyncio.run(main())
