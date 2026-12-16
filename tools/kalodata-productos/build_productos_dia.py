#!/usr/bin/env python3
"""Genera el HTML del día de «Product research» (Kalodata /product). **Idioma: INGLÉS.**

Lee el JSON de la corrida (con la imagen de cada fila), calcula las métricas y escribe
/root/central/kalodata/productos/<fecha>.html — autónoma y mobile-first, SIN tabla ancha:
tarjetas para el top y una lista responsiva con TODAS las columnas.
Los thumbnails viven en /kalodata/productos/thumbs/<fecha>/<pid>.jpg (mismo hosting, ruta relativa,
con `?v=<hash>` para vencer el caché de 7 días del CDN).

Ranking (v2, tras la auditoría): compuesto por percentiles sobre los N del día
  0.40·P(unidades) + 0.30·P(CCR) + 0.30·P(ingreso por creador = comisión × precio medio × u/creador)
El compuesto anterior `CCR × (sold/creadores)` quedó como referencia: premiaba demasiado el reparto
por creador y castigaba el volumen absoluto (un producto de 525 u/53k円 entraba al top-4).

Uso: build_productos_dia.py <json> <fecha> [universo]
"""
import base64, csv, datetime, hashlib, html, json, os, re, sys

JSON = sys.argv[1] if len(sys.argv) > 1 else "/root/kalodata/productos/2026-12-09_con_imagenes.json"
FECHA = sys.argv[2] if len(sys.argv) > 2 else "2026-12-09"
UNIVERSO = sys.argv[3] if len(sys.argv) > 3 else ""
CAPTURA = "/root/kalodata/productos/%s_tabla2.jpg" % FECHA
if not os.path.exists(CAPTURA):
    CAPTURA = "/root/kalodata/productos/%s_tabla.jpg" % FECHA
CSVURL = "productos/%s_productos.csv" % FECHA
# Cloudflare cachea los estáticos 4 h (cache-control: max-age=14400): se enlaza con ?v=<hash>
# del contenido para que el enlace sirva SIEMPRE la versión recién publicada.
THUMB = "productos/thumbs/%s/%%d.jpg" % FECHA
THUMBS_DIR = "/root/kalodata/productos/thumbs/%s" % FECHA
OUTDIR = "/root/central/kalodata/productos"
OUT = os.path.join(OUTDIR, FECHA + ".html")

# Fallback titles for the old 2026-12-09 run. The real source is the `<fecha>_en.json` sidecar
# written by `traducir_productos.py`; this dict only survives as a backup for that one day.
TITULOS = {
 1:"Extra-thick non-slip rug IroDori Plus (up to 185×240 cm), washable",
 2:"Zzmm Select retro 3-in-1 large-capacity bag (tote / shoulder / crossbody)",
 3:"«PuniPuni» mini stress squishies, 7-pack",
 4:"GIANT taonini butter squishy (silicone stress toy)",
 5:"Sound Skin #SAYU perfume 50 ml / 8 ml (AHRES)",
 6:"«Imperfect» chopped chocolate 200 g (Ohama Sweets Academy)",
 7:"SoftExPure squeegee with 4 microfiber cloths and extendable handle",
 8:"Lemorele L100 dock for Switch 2 (USB-C→HDMI 2 m, 4K@60Hz, PD 100W)",
 9:"JOOCYEE «AURA» blush (pearl shimmer, high pigmentation)",
 10:"Skin Clear Cleanse Oil cleansing oil",
 11:"Ariake seasoned nori seaweed, 200 sheets (letter-type shipping)",
 12:"Arida mandarins (Wakayama) 10 kg — 50% first purchase / 45% repeat buyers",
 13:"V CRYSTAL whitening toothpaste (Japanese brand with a dentist)",
 14:"Disposable toilet-brush refills, up to 108 pcs (≈1 year), with detergent",
 15:"Women's winter snow boots (3 colors, fleece lining)",
 16:"Dadawoca Nanoglass: «nanoglass» hair removal (2×1, no electricity)",
 17:"«PuniPuni» animal squishies (bounce back fast)",
 18:"Derma:U shampoo + treatment set (official)",
 19:"Black pork gyoza, 100 pcs / 1.9 kg / ~17 servings (Ichiryudo)",
 20:"taonini butter squishy (regular version, 299円)",
 21:"Hokkaido giant cooked scallop 800 g (Kōragumi)",
 22:"chamini 2-minute lip tint (6 new colors, with CICA)",
 23:"Lindor assorted chocolates, 60 pcs · 7 flavors",
 24:"Unisex cushioning insoles (1+1 free, free shipping)",
 25:"Dual USB-A / Type-C 3.0 flash drive (OTG)",
 26:"HANAMI 3D two-phase masks (22 or 56 pcs)",
 27:"TYMO CURLPRO automatic curler (32 mm, 1-year warranty)",
 28:"Cut snow crab, 600 g / 750 g (sashimi grade)",
 29:"Hokkaido roasted scallop-edge snack, 200 g",
 30:"«Tochigi no Hoshi» white rice (new crop, plain package)",
 31:"SnowCake stress toy («soufflé»-style layers, rice paste)",
}

# Títulos EN por día: si hay un sidecar `<fecha>_en.json` junto al JSON de la corrida, manda él
# (el diccionario de arriba es el del 2026-12-09 y queda solo como respaldo).
_side = os.path.join(os.path.dirname(os.path.abspath(JSON)), "%s_en.json" % FECHA)
if os.path.exists(_side):
    TITULOS = {int(k): v for k, v in json.load(open(_side, encoding="utf-8")).items()}


def num(s):
    s = (s or "").strip().replace("円", "").replace(",", "").replace("%", "")
    m = re.match(r"^([\d.]+)\s*([kKmM]?)$", s)
    if not m:
        return None
    v = float(m.group(1)); u = m.group(2).lower()
    return v * (1000 if u == "k" else 1000000 if u == "m" else 1)


def yen(v):
    if v is None:
        return "n/a"
    if v >= 1_000_000:
        return ("%.1f" % (v / 1_000_000)).replace(".0", "") + " M円"
    if v >= 1000:
        return ("%.1f" % (v / 1000)).replace(".0", "") + "k円"
    return "%d円" % v


def f2(v, d=1):
    return ("%%.%df" % d) % v if v is not None else "n/a"


def pct(vals, v):
    """Percentil 0-100 de v dentro de vals (None si no hay datos)."""
    xs = sorted(x for x in vals if x is not None)
    if v is None or not xs:
        return None
    if len(xs) == 1:
        return 100.0
    lo = sum(1 for x in xs if x < v)
    eq = sum(1 for x in xs if x == v)
    return 100.0 * (lo + (eq - 1) / 2.0) / (len(xs) - 1)


d = json.load(open(JSON, encoding="utf-8"))
filas = []
for pos, f in enumerate(d["filas"], 1):
    c = f["celdas"]
    if len(c) < 12:
        continue                      # fila vacía de relleno de la tabla virtualizada
    n = int(c[0]) if c[0].strip().isdigit() else pos
    com_cruda = c[9].strip()
    filas.append(dict(
        n=n, jp=c[1].split("\n")[0].strip(), en=TITULOS.get(n, ""),
        rev=num(c[2]), growth=num(c[4]), sold=num(c[5]), rating=num(c[6]), precio=num(c[7]),
        com=num(c[9]), com_nd=not bool(re.match(r"^[\d.]+%?$", com_cruda)),
        cread=num(c[10]), ccr=num(c[11]), vidrev=num(c[12]),
        thumb=None, tiene_thumb=False, n_rank=n,
        bg=((f.get("bgs") or [""])[0]),
    ))

for r in filas:
    r["upc"] = (r["sold"] / r["cread"]) if (r["sold"] and r["cread"]) else None
    r["vendiendo"] = (r["cread"] * r["ccr"] / 100) if (r["cread"] and r["ccr"] is not None) else None
    r["eco"] = ((r["com"] or 0) / 100 * (r["precio"] or 0) * r["upc"]) if (r["upc"] and r["com"] and r["precio"]) else None
    r["pct_video"] = (100.0 * r["vidrev"] / r["rev"]) if (r["vidrev"] is not None and r["rev"]) else None
    r["score_v1"] = (r["ccr"] / 100 * r["upc"]) if (r["ccr"] and r["upc"]) else None
    r["orig"] = (r["ccr"] / r["cread"]) if (r["ccr"] and r["cread"]) else None
    mm = re.search(r"/tiktok\.product/(\d+)/", r.get("bg") or "")
    r["pid"] = mm.group(1) if mm else ""
    r["shop"] = ("https://shop.tiktok.com/jp/pdp/" + r["pid"]) if r["pid"] else ""
    # El thumbnail se nombra por el **ID del producto**, no por el lugar que ocupó en la tabla:
    # el ranking se mueve entre corridas y con el nombre por lugar (`1.jpg`) el archivo se pisaba
    # con OTRO producto → el navegador/CDN (max-age 7 días) seguía sirviendo la imagen vieja y el
    # thumb no cuadraba con el título ni con el enlace. Con el `pid` un nombre = un producto, y
    # `?v=<hash>` fuerza a revalidar el archivo cuando su contenido cambia.
    nombre_thumb = r["pid"] or str(r["n_rank"])
    ruta = os.path.join(THUMBS_DIR, nombre_thumb + ".jpg")
    r["tiene_thumb"] = os.path.exists(ruta)
    if r["tiene_thumb"]:
        v = hashlib.sha1(open(ruta, "rb").read()).hexdigest()[:8]
        r["thumb"] = "productos/thumbs/%s/%s.jpg?v=%s" % (FECHA, nombre_thumb, v)
    else:
        r["thumb"] = ""

PU = [r["sold"] for r in filas]
PC = [r["ccr"] for r in filas]
PE = [r["eco"] for r in filas]
for r in filas:
    parts = [(0.40, pct(PU, r["sold"])), (0.30, pct(PC, r["ccr"])), (0.30, pct(PE, r["eco"]))]
    tot_w = sum(w for w, p in parts if p is not None)
    r["score"] = (sum(w * p for w, p in parts if p is not None) / tot_w) if tot_w else None
    r["score_parcial"] = (r["eco"] is None)

rank = sorted([r for r in filas if r["score"] is not None], key=lambda r: -r["score"])
todos = sorted(filas, key=lambda r: -(r["score"] or 0))
uni = UNIVERSO or str(len(filas))
top1 = rank[0] if rank else None

csv_path = "/root/kalodata/productos/%s_productos.csv" % FECHA
with open(csv_path, "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh)
    w.writerow(["#", "Product (JP)", "Product (EN)", "Revenue (approx)", "Growth%", "Item Sold",
                "Rating", "Avg price", "Commission% (n/a=unknown)", "Creator Count", "CCR%",
                "Video Revenue (approx)", "% video revenue", "Units per creator", "Creators selling",
                "Revenue per creator", "SCORE v2 (composite)", "SCORE v1 (CCR x u/creator)",
                "Original score (CCR / creators)", "Thumbnail"])
    for r in todos:
        w.writerow([r["n"], r["jp"], r["en"], r["rev"], r["growth"], r["sold"], r["rating"],
                    r["precio"], ("n/a" if r["com_nd"] else r["com"]), r["cread"], r["ccr"], r["vidrev"],
                    round(r["pct_video"], 1) if r["pct_video"] is not None else "",
                    round(r["upc"], 2) if r["upc"] else "",
                    round(r["vendiendo"], 1) if r["vendiendo"] else "",
                    round(r["eco"]) if r["eco"] else "",
                    round(r["score"], 1) if r["score"] is not None else "",
                    round(r["score_v1"], 2) if r["score_v1"] else "",
                    round(r["orig"], 4) if r["orig"] else "", r["thumb"]])


def img(r, cls, size):
    if not r["tiene_thumb"]:
        return ""
    return ('<img class="%s" src="%s" alt="" loading="lazy" width="%d" height="%d">'
            % (cls, r["thumb"], size, size))


def cards():
    out = []
    for i, r in enumerate(rank[:12], 1):
        extra = ""
        if r["score_parcial"]:
            extra += '<span class="c w">commission n/a → partial score</span>'
        if r["pct_video"] is not None and r["pct_video"] >= 60:
            extra += '<span class="c w">%d%% of its revenue comes from video/ads</span>' % round(r["pct_video"])
        link = ('<a class="shop" href="%s" target="_blank" rel="noopener">TikTok Shop ↗</a>' % r["shop"]) if r.get("shop") else ""
        out.append("""<article class="card">
  <div class="left">%s</div>
  <div class="body">
    <h3>%s</h3>
    <p class="jp">%s</p>
    <div class="chips">
      <span class="c b">%s u</span>
      <span class="c">%s creators</span>
      <span class="c g">CCR %s%%</span>
      <span class="c">%s u/creator</span>
      <span class="c e">%s per creator</span>
      <span class="c s">score %s</span>
      %s
    </div>
    %s
  </div>
</article>""" % (img(r, "th", 72), html.escape(r["en"]),
                 html.escape(r["jp"][:60]) + ("…" if len(r["jp"]) > 60 else ""),
                 f2(r["sold"], 0), f2(r["cread"], 0), f2(r["ccr"], 1), f2(r["upc"]),
                 yen(r["eco"]), f2(r["score"], 1), extra, link))
    return "\n".join(out)


def lista():
    out = []
    for i, r in enumerate(todos, 1):
        kv = [
            "<b>%s</b> units" % f2(r["sold"], 0),
            "<b>%s</b> creators" % f2(r["cread"], 0),
            "<b>CCR %s%%</b>" % f2(r["ccr"], 2),
            "<b>%s</b> u/creator" % f2(r["upc"]),
            "<b>%s</b> creators selling" % f2(r["vendiendo"], 0),
            '<span class="sc"><b>score %s</b></span>' % f2(r["score"], 1),
            "<b>%s</b> per creator" % yen(r["eco"]),
            "%s revenue (approx)" % yen(r["rev"]),
            "%s%% growth" % f2(r["growth"]),
            "%s avg price" % yen(r["precio"]),
            ("commission n/a" if r["com_nd"] else "%s%% commission" % f2(r["com"], 0)),
            "%s ★" % f2(r["rating"]),
            "%s in video (%s%%)" % (yen(r["vidrev"]), f2(r["pct_video"], 0)),
            "score v1 %s" % f2(r["score_v1"], 2),
        ]
        if r.get("shop"):
            kv.append('<a class="shop" href="%s" target="_blank" rel="noopener">TikTok Shop ↗</a>' % r["shop"])
        out.append("""<article class="row">
  <div class="left">%s<div class="rk sm">%d</div></div>
  <div class="body">
    <h3>%s</h3>
    <p class="jp">%s</p>
    <div class="kv">%s</div>
  </div>
</article>""" % (img(r, "th sm", 56), i, html.escape(r["en"]),
                 html.escape(r["jp"][:80]) + ("…" if len(r["jp"]) > 80 else ""),
                 "".join("<span>%s</span>" % k for k in kv)))
    return "\n".join(out)


cap_b64 = ""
if os.path.exists(CAPTURA):
    cap_b64 = "data:image/jpeg;base64," + base64.b64encode(open(CAPTURA, "rb").read()).decode()

CSS = """<style>
:root{--bg:#0e1116;--card:#161b22;--line:#252c37;--fg:#e8edf3;--mut:#96a1b1;--b:#3b82f6;--g:#22c55e;--y:#eab308;--w:#f97316}
*{box-sizing:border-box}
.wrap{background:var(--bg);color:var(--fg);font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans JP",sans-serif;margin:0;padding:18px 14px 48px;max-width:100%;overflow-x:hidden}
.wrap h1{font-size:22px;margin:0 0 6px}
.wrap h2{font-size:17px;margin:30px 0 10px;padding-bottom:6px;border-bottom:1px solid var(--line)}
.wrap h3{font-size:15.5px;margin:0 0 4px;line-height:1.35}
.wrap p{margin:8px 0}
.mut{color:var(--mut);font-size:14px}
.f{font-size:13px;color:var(--mut)}
.jp{color:var(--mut);font-size:12px;margin:0 0 8px;word-break:break-word}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.c,.chip{border:1px solid var(--line);background:#1f2732;border-radius:999px;padding:3px 10px;font-size:12.5px;white-space:nowrap}
.c.b{border-color:var(--b);color:#bfdbfe}.c.g,.ok{border-color:var(--g);color:#bbf7d0}.c.s{border-color:var(--y);color:#fde68a}
.c.e{border-color:var(--g);color:#bbf7d0}.c.w{border-color:var(--w);color:#fed7aa}
.shop{display:inline-block;margin-top:8px;border:1px solid var(--b);background:#1e293b;color:#bfdbfe;border-radius:999px;padding:4px 12px;font-size:13px;text-decoration:none}
.kv a.shop{margin-top:0}
.card,.row{display:flex;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}
.card.first{border-color:var(--y);box-shadow:0 0 0 1px rgba(234,179,8,.25)}
.left{display:flex;flex-direction:column;align-items:center;gap:6px;flex:0 0 auto}
.th{width:72px;height:72px;border-radius:10px;object-fit:cover;background:#0b0e12;border:1px solid var(--line);display:block}
.th.sm{width:56px;height:56px}
.rk{width:34px;height:34px;border-radius:10px;background:var(--b);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:15px}
.rk.sm{width:26px;height:26px;font-size:12.5px;background:#273040}
.body{min-width:0;flex:1 1 auto}
.kv{display:flex;flex-wrap:wrap;gap:5px}
.kv span{border:1px solid var(--line);background:#1b222c;border-radius:8px;padding:2px 8px;font-size:12px;color:var(--mut)}
.kv span.sc{color:#fde68a;border-color:var(--y)}
.box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0}
.box.warn{border-color:var(--w)}
details{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:10px 0}
summary{cursor:pointer;font-weight:600}
img.shot{width:100%;height:auto;border-radius:10px;border:1px solid var(--line)}
a{color:#93c5fd}
code{background:#1b222c;padding:1px 5px;border-radius:5px;font-size:13px}
ul{margin:6px 0 6px 18px;padding:0}
li{margin:3px 0}
</style>"""

BODY = """
<div class="wrap">
<h1>Product research — Kalodata</h1>
<p class="mut">TikTok Shop Japan · <b>/product</b> ranking · filter <b>Yesterday (@@FECHA@@)</b> (Kalodata time, US) · run on @@CONSULTA@@ · <b>version 2</b> (ranking rebuilt after the audit)</p>

<h2>1 · Filters used (the ones you asked for)</h2>
<div class="chips">
  <span class="c ok">Dates: Yesterday (@@FECHA@@)</span>
  <span class="c ok">Item Sold: 200 ~ ∞</span>
  <span class="c ok">Creator Number: 10 ~ ∞</span>
  <span class="c ok">Commission Rate: &lt; 10%</span>
  <span class="c ok">50 / Page</span>
</div>
<p class="mut">With these filters the day brings <b>@@UNIVERSO@@ products</b> (the full 50-per-page view; there may be more).</p>
<div class="box warn">
<p><b>Warning about the filters (important for the goal):</b></p>
<ul>
<li><b>Commission Rate &lt; 10% goes against the goal</b> for an affiliate: it leaves out exactly what <i>pays best</i> per sale — in this run's top every commission is ≤10% — and shrinks the set (here it leaves <b>@@UNIVERSO@@</b> products). For an affiliate the normal thing is <code>&gt; 10%</code>.</li>
<li>Three filters that already exist in Kalodata and point right at «chance of working» are missing: <b>Is Affiliate Product</b> (can it be promoted?), <b>Revenue Growth Rate</b> (is it rising or has it already blown up?) and <b>Product Rating</b>.</li>
<li>The filter ended up as <b>200 ~ ∞</b> (Kalodata normalizes it), so a product with exactly 200 u slips in.</li>
</ul>
</div>

<h2>2 · How it is picked now (and what changed)</h2>
<div class="box">
<p><b>Your formula</b> <code>CCR / Creator Count</code>: discarded — it is a rate divided by a count, so the denominator dominates and it orders almost only by «fewest creators».</p>
<p><b>v1</b> <code>CCR × (Item Sold / Creator Count)</code>: it rewarded spread per creator, but <b>punished absolute volume</b> (a product with 525 u and only 53k円 entered the top 4) and ignored the economics. Kept as a reference column.</p>
<p><b>v2 (the one ordering this page)</b>: a percentile composite over the @@UNIVERSO@@ of the day —<br>
<code>score = 0.40·P(units) + 0.30·P(CCR) + 0.30·P(revenue per creator)</code></p>
<ul>
<li><b>P(units)</b> = it is selling a lot.</li>
<li><b>P(CCR)</b> = almost anyone promoting it sells.</li>
<li><b>P(revenue per creator)</b> = commission × average price × units per creator → what an average creator takes home, with both the spread and the economics inside.</li>
</ul>
<p class="f">Percentiles (0-100) keep a single figure from crushing the rest. If a product has no published commission, its score comes out <b>partial</b> (flagged on its card).</p>
</div>

@@TOP1@@

<h2>4 · Top 12 by score v2</h2>
@@CARDS@@

<h2>5 · All @@LEIDAS@@ products, with every column</h2>
@@LISTA@@

<h2>6 · What this report does NOT say (real limits)</h2>
<div class="box warn">
<ul>
<li><b>It does not separate paid ads from organic.</b> «Video Revenue» is an aggregate: a product with lots of video may be selling through affiliate videos or through ads, and that changes whether you could replicate it. The <b>% of revenue coming from video</b> is shown as a risk signal.</li>
<li><b>It does not know your net margin</b> (cost and platform fees are missing) or the available stock.</li>
<li><b>It does not know whether it will saturate:</b> without history there is no way to see whether the spike is today's or has been running for months; the <b>growth %</b> is only for the day.</li>
<li><b>Revenues come rounded</b> by Kalodata (k/m), so they do not match units × average price exactly.</li>
<li><b>Commission n/a</b> on the products where Kalodata does not publish it (they are flagged).</li>
</ul>
<p class="f">To close it out: filter with <b>Is Affiliate Product</b>, commission <b>&gt;10%</b> and growth; and for the top 3 open each listing (stock, number of videos, whether the video is an ad or an affiliate).</p>
</div>

<h2>7 · Query evidence</h2>
<details><summary>Screenshot of the table exactly as it came out of Kalodata</summary>
@@IMG@@
<p class="f">Query run over CDP in the Pi's Chromium; the four filters were verified by reading the panel before reading the table.</p>
</details>

<h2>8 · Data</h2>
<p><a href="@@CSV@@">Download the CSV with every column</a> (JP + EN, plus <code>u/creator</code>, <code>creators selling</code>, <code>revenue per creator</code>, <code>% video</code>, <code>SCORE v2</code>, <code>SCORE v1</code>, your <code>original score</code> and the thumbnail path).</p>

<h2>9 · If you want…</h2>
<div class="box">
<p class="f">· <b>the same report with <code>Commission Rate &gt; 10%</code></b> (and with <code>Is Affiliate Product</code> + <code>Revenue Growth Rate</code>) → 5 minutes, same page.<br>
· <b>another date</b> (a specific day or a range) → the filter is re-applied on the Pi and the page is rebuilt.<br>
· <b>different weights</b> (e.g. more units and less spread) → I change the coefficients and re-sort without querying Kalodata again.<br>
· <b>the top 3 in depth</b> (stock, number of videos, ad vs affiliate, exact commission) → I open each listing and summarize it for you.</p>
</div>
</div>
"""

TOP1 = ""
if top1:
    TOP1 = """<h2>3 · The pick</h2>
<div class="box">
<p><b>#1 — %s</b> (score %s out of 100)</p>
<p class="mut">%s u · %s creators · CCR %s%% · %s u/creator · %s per creator · %s revenue · commission %s · ★ %s</p>
<p><b>Why:</b> %s.</p>
<p><b>Risks to look at before deciding:</b></p>
<ul>%s</ul>
</div>""" % (html.escape(top1["en"]), f2(top1["score"], 1), f2(top1["sold"], 0), f2(top1["cread"], 0),
             f2(top1["ccr"], 1), f2(top1["upc"]), yen(top1["eco"]), yen(top1["rev"]),
             ("n/a" if top1["com_nd"] else "%s%%" % f2(top1["com"], 0)), f2(top1["rating"]),
             " · ".join(x for x in [
                 "percentile %s in volume for the day" % f2(pct(PU, top1["sold"]), 0),
                 "percentile %s in ease (CCR)" % f2(pct(PC, top1["ccr"]), 0),
                 ("percentile %s in revenue per creator" % f2(pct(PE, top1["eco"]), 0)) if pct(PE, top1["eco"]) is not None
                 else "no revenue percentile (commission not published)",
             ]),
             "".join("<li>%s</li>" % x for x in [
                 ("<b>Commission %s</b> on an average price of %s: revenue per creator is %s." %
                  ("n/a (not published)" if top1["com_nd"] else "%s%%" % f2(top1["com"], 0), yen(top1["precio"]), yen(top1["eco"]))),
                 ("<b>Video/ads dependence:</b> %s%% of its revenue comes from video." % f2(top1["pct_video"], 0)
                  if top1["pct_video"] is not None else "No video data."),
                 ("<b>Growth %s%%</b> on the day: this may be a recent spike (saturation risk)." % f2(top1["growth"], 0)),
                 "<b>Repurchase:</b> check whether the product is bought again or whether the value is only in the first sale.",
                 "<b>Competition:</b> %s creators are already pushing it; %s are selling with it." % (f2(top1["cread"], 0), f2(top1["vendiendo"], 0)),
             ]))

doc = CSS + (BODY
             .replace("@@FECHA@@", FECHA)
             .replace("@@CONSULTA@@", datetime.datetime.now().strftime("%d/%m/%Y %H:%M"))
             .replace("@@UNIVERSO@@", uni)
             .replace("@@LEIDAS@@", str(len(filas)))
             .replace("@@TOP1@@", TOP1)
             .replace("@@CARDS@@", cards())
             .replace("@@LISTA@@", lista())
             .replace("@@CSV@@", CSVURL + "?v=" + __import__("hashlib").sha256(open(csv_path, "rb").read()).hexdigest()[:8])
             .replace("@@IMG@@", ('<img class="shot" src="%s" alt="Kalodata table">' % cap_b64) if cap_b64 else "<p class='f'>no screenshot</p>"))

os.makedirs(OUTDIR, exist_ok=True)
open(OUT, "w", encoding="utf-8").write(doc)
print("day:", OUT, len(doc), "bytes | products:", len(filas), "| thumbs:", sum(1 for r in filas if r["tiene_thumb"]))
print("top5 v2:", [(r["n"], round(r["score"], 1)) for r in rank[:5]])
print("top5 v1:", [(r["n"], round(r["score_v1"], 2)) for r in sorted([x for x in filas if x["score_v1"]], key=lambda x: -x["score_v1"])[:5]])
