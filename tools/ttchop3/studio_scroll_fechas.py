import json, time, re, urllib.request, websocket, datetime
STOP = datetime.date(2026, 10, 28)
MON = {m: i for i, m in enumerate(["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], 1)}
LOG = "/root/scroll_log.txt"
lst = json.load(urllib.request.urlopen("http://127.0.0.1:9224/json/list"))
p = [t for t in lst if t.get("type") == "page" and "tiktok" in t.get("url", "")][0]
ws = websocket.create_connection(p["webSocketDebuggerUrl"], timeout=30)
mid = [10]

def ev(expr):
    mid[0] += 1
    ws.send(json.dumps({"id": mid[0], "method": "Runtime.evaluate", "params": {"expression": expr, "returnByValue": True}}))
    while True:
        r = json.loads(ws.recv())
        if r.get("id") == mid[0]:
            return r.get("result", {}).get("result", {}).get("value")

def oldest():
    t = ev("document.body.innerText") or ""
    ds = re.findall(r"([A-Z][a-z]{2}) (\d{1,2}), \d{1,2}:\d{2}\s?[AP]M", t)
    if not ds:
        return None, 0
    m, d = ds[-1]
    return datetime.date(2026, MON[m], int(d)), len(ds)

SCROLL = ("window.scrollTo(0, document.body.scrollHeight); "
          "document.querySelectorAll('*').forEach(e => { if (e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = e.scrollHeight; }); true")

ws.send(json.dumps({"id": 9, "method": "Page.reload", "params": {"ignoreCache": True}}))
time.sleep(14)
with open(LOG, "w") as f:
    f.write("paso | scrolls | fecha_mas_antigua | fechas_visibles\n")
scrolls = 0
for step in range(1, 151):
    ev(SCROLL)
    scrolls += 1
    time.sleep(2.5)
    if scrolls % 2 == 0:
        d, n = oldest()
        line = f"{step} | {scrolls} | {d} | {n}"
        with open(LOG, "a") as f:
            f.write(line + "\n")
        print(line, flush=True)
        if d and d <= STOP:
            print("LLEGO al 28 oct o antes; paro", flush=True)
            break
d, n = oldest()
with open(LOG, "a") as f:
    f.write(f"FIN | {scrolls} scrolls | {d} | {n}\n")
print("FIN", scrolls, d, n, flush=True)
