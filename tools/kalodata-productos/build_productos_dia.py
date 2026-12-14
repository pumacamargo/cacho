#!/usr/bin/env python3
"""Genera el HTML del día de «Investigación de productos» (Kalodata /product).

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

ES = {
 1:"Alfombra antideslizante extra gruesa IroDori Plus (hasta 185×240 cm), lavable",
 2:"Bolso 3 en 1 retro de gran capacidad Zzmm Select (tote / hombro / cruzado)",
 3:"Mini squishies antiestrés «PuniPuni», pack de 7",
 4:"Butter squishy GIGANTE taonini (juguete antiestrés de silicona)",
 5:"Perfume Sound Skin #SAYU 50 ml / 8 ml (AHRES)",
 6:"Chocolate troceado «con desperfecto» 200 g (Ohama Sweets Academy)",
 7:"Limpiaparabrisas SoftExPure con 4 paños de microfibra y mango extensible",
 8:"Dock para Switch 2 Lemorele L100 (USB-C→HDMI 2 m, 4K@60Hz, PD 100W)",
 9:"Colorete JOOCYEE «AURA» (brillo perlado, alta pigmentación)",
 10:"Aceite limpiador desmaquillante Skin Clear Cleanse Oil",
 11:"Alga nori sazonada de Ariake, 200 hojas (envío tipo carta)",
 12:"Mandarinas Arida (Wakayama) 10 kg — 50% 1.ª compra / 45% repetidores",
 13:"Pasta de dientes blanqueadora V CRYSTAL (marca japonesa con dentista)",
 14:"Repuestos de cepillo de WC desechables, hasta 108 uds (≈1 año), con detergente",
 15:"Botas de nieve de invierno para mujer (3 colores, forro polar)",
 16:"Dadawoca Nanoglass: cuidado del vello «nanovidrio» (2×1, sin electricidad)",
 17:"Squishies de animales «PuniPuni» (vuelven rápido a su forma)",
 18:"Set champú + tratamiento Derma:U (oficial)",
 19:"Gyoza de cerdo negro, 100 uds / 1,9 kg / ~17 raciones (Ichiryudo)",
 20:"Butter squishy taonini (versión normal, 299円)",
 21:"Vieira cocida gigante de Hokkaido 800 g (Kōragumi)",
 22:"Tinte de labios en 2 minutos chamini (6 colores nuevos, con CICA)",
 23:"Chocolates Lindor surtidos, 60 uds · 7 sabores",
 24:"Plantillas amortiguadoras unisex (1+1 gratis, envío gratis)",
 25:"Memoria USB doble USB-A / Type-C 3.0 (OTG)",
 26:"Mascarillas 3D bifásicas HANAMI (22 o 56 uds)",
 27:"Rizador automático TYMO CURLPRO (32 mm, 1 año de garantía)",
 28:"Cangrejo de nieve cortado, 600 g / 750 g (apto sashimi)",
 29:"Snack de borde de vieira asado de Hokkaido, 200 g",
 30:"Arroz blanco «Tochigi no Hoshi» (nueva cosecha, envase neutro)",
 31:"Juguete antiestrés SnowCake (capas tipo «soufflé», pasta de arroz)",
}

# Títulos ES por día: si hay un sidecar `<fecha>_es.json` junto al JSON de la corrida, manda él
# (el diccionario de arriba es el del 2026-12-09 y queda solo como respaldo).
_side = os.path.join(os.path.dirname(os.path.abspath(JSON)), "%s_es.json" % FECHA)
if os.path.exists(_side):
    ES = {int(k): v for k, v in json.load(open(_side, encoding="utf-8")).items()}


def num(s):
    s = (s or "").strip().replace("円", "").replace(",", "").replace("%", "")
    m = re.match(r"^([\d.]+)\s*([kKmM]?)$", s)
    if not m:
        return None
    v = float(m.group(1)); u = m.group(2).lower()
    return v * (1000 if u == "k" else 1000000 if u == "m" else 1)


def yen(v):
    if v is None:
        return "n/d"
    if v >= 1_000_000:
        return ("%.1f" % (v / 1_000_000)).replace(".0", "") + " M円"
    if v >= 1000:
        return ("%.1f" % (v / 1000)).replace(".0", "") + "k円"
    return "%d円" % v


def f2(v, d=1):
    return ("%%.%df" % d) % v if v is not None else "n/d"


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
        n=n, jp=c[1].split("\n")[0].strip(), es=ES.get(n, ""),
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
    w.writerow(["#", "Producto (JP)", "Producto (ES)", "Revenue円(aprox)", "Crecimiento%", "Item Sold",
                "Valoracion", "Precio medio円", "Comision%(n/d=desconocida)", "Creator Count", "CCR%",
                "Video Revenue円(aprox)", "% ingresos de video", "Unidades por creador", "Creadores vendiendo",
                "Ingreso por creador円", "SCORE v2 (compuesto)", "SCORE v1 (CCR x u/creador)",
                "Score original (CCR / creadores)", "Thumbnail"])
    for r in todos:
        w.writerow([r["n"], r["jp"], r["es"], r["rev"], r["growth"], r["sold"], r["rating"],
                    r["precio"], ("n/d" if r["com_nd"] else r["com"]), r["cread"], r["ccr"], r["vidrev"],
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
            extra += '<span class="c w">comisión n/d → score parcial</span>'
        if r["pct_video"] is not None and r["pct_video"] >= 60:
            extra += '<span class="c w">%d%% de sus ingresos es video/pauta</span>' % round(r["pct_video"])
        link = ('<a class="shop" href="%s" target="_blank" rel="noopener">TikTok Shop ↗</a>' % r["shop"]) if r.get("shop") else ""
        out.append("""<article class="card">
  <div class="left">%s</div>
  <div class="body">
    <h3>%s</h3>
    <p class="jp">%s</p>
    <div class="chips">
      <span class="c b">%s u</span>
      <span class="c">%s creadores</span>
      <span class="c g">CCR %s%%</span>
      <span class="c">%s u/creador</span>
      <span class="c e">%s por creador</span>
      <span class="c s">score %s</span>
      %s
    </div>
    %s
  </div>
</article>""" % (img(r, "th", 72), html.escape(r["es"]),
                 html.escape(r["jp"][:60]) + ("…" if len(r["jp"]) > 60 else ""),
                 f2(r["sold"], 0), f2(r["cread"], 0), f2(r["ccr"], 1), f2(r["upc"]),
                 yen(r["eco"]), f2(r["score"], 1), extra, link))
    return "\n".join(out)


def lista():
    out = []
    for i, r in enumerate(todos, 1):
        kv = [
            "<b>%s</b> uds" % f2(r["sold"], 0),
            "<b>%s</b> creadores" % f2(r["cread"], 0),
            "<b>CCR %s%%</b>" % f2(r["ccr"], 2),
            "<b>%s</b> u/creador" % f2(r["upc"]),
            "<b>%s</b> creadores vendiendo" % f2(r["vendiendo"], 0),
            '<span class="sc"><b>score %s</b></span>' % f2(r["score"], 1),
            "<b>%s</b> por creador" % yen(r["eco"]),
            "%s ingresos (aprox)" % yen(r["rev"]),
            "%s%% crec." % f2(r["growth"]),
            "%s precio medio" % yen(r["precio"]),
            ("comisión n/d" if r["com_nd"] else "%s%% comisión" % f2(r["com"], 0)),
            "%s ★" % f2(r["rating"]),
            "%s en video (%s%%)" % (yen(r["vidrev"]), f2(r["pct_video"], 0)),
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
</article>""" % (img(r, "th sm", 56), i, html.escape(r["es"]),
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
<h1>Investigación de productos — Kalodata</h1>
<p class="mut">TikTok Shop Japón · ranking <b>/product</b> · filtro <b>Yesterday (@@FECHA@@)</b> (horario de Kalodata, EE.UU.) · consulta hecha el @@CONSULTA@@ · <b>versión 2</b> (ranking rehecho tras la auditoría)</p>

<h2>1 · Filtros usados (los que pediste)</h2>
<div class="chips">
  <span class="c ok">Dates: Yesterday (@@FECHA@@)</span>
  <span class="c ok">Item Sold: 200 ~ ∞</span>
  <span class="c ok">Creator Number: 10 ~ ∞</span>
  <span class="c ok">Commission Rate: &lt; 10%</span>
  <span class="c ok">50 / Page</span>
</div>
<p class="mut">Con estos filtros el día trae <b>@@UNIVERSO@@ productos</b> (la página completa de 50; puede haber más).</p>
<div class="box warn">
<p><b>Aviso sobre los filtros (importante para el objetivo):</b></p>
<ul>
<li><b>Commission Rate &lt; 10% va contra el objetivo</b> de un afiliado: deja fuera justo lo que <i>mejor paga</i> por venta — en el top de esta corrida todas las comisiones son ≤10% — y recorta el conjunto (aquí quedan <b>@@UNIVERSO@@</b> productos). Para un afiliado lo normal es <code>&gt; 10%</code>.</li>
<li>Faltan tres filtros que ya existen en Kalodata y apuntan justo a «probabilidad de funcionar»: <b>Is Affiliate Product</b> (¿se puede promocionar?), <b>Revenue Growth Rate</b> (¿está subiendo o ya explotó?) y <b>Product Rating</b>.</li>
<li>El filtro quedó como <b>200 ~ ∞</b> (lo normaliza Kalodata), así que un producto con exactamente 200 u entra.</li>
</ul>
</div>

<h2>2 · Cómo se elige ahora (y qué cambió)</h2>
<div class="box">
<p><b>Tu fórmula</b> <code>CCR / Creator Count</code>: descartada — es una tasa dividida por un conteo, así que la domina el denominador y ordena casi solo por «menos creadores».</p>
<p><b>La v1</b> <code>CCR × (Item Sold / Creator Count)</code>: premiaba el reparto por creador, pero <b>castigaba el volumen absoluto</b> (entraba al top-4 un producto de 525 u y solo 53k円) y no miraba la economía. Se conserva como columna de referencia.</p>
<p><b>La v2 (la que ordena esta página)</b>: compuesto por percentiles sobre los @@UNIVERSO@@ del día —<br>
<code>score = 0.40·P(unidades) + 0.30·P(CCR) + 0.30·P(ingreso por creador)</code></p>
<ul>
<li><b>P(unidades)</b> = se está vendiendo mucho.</li>
<li><b>P(CCR)</b> = casi cualquiera que lo promociona vende.</li>
<li><b>P(ingreso por creador)</b> = comisión × precio medio × unidades por creador → lo que se lleva un creador medio, ya con el reparto y la economía dentro.</li>
</ul>
<p class="f">Los percentiles (0-100) evitan que una sola cifra aplaste al resto. Si un producto no tiene comisión publicada, su score sale <b>parcial</b> (se avisa en su tarjeta).</p>
</div>

@@TOP1@@

<h2>4 · Top 12 por el score v2</h2>
@@CARDS@@

<h2>5 · Los @@LEIDAS@@ productos, con todas las columnas</h2>
@@LISTA@@

<h2>6 · Qué NO dice este reporte (límites reales)</h2>
<div class="box warn">
<ul>
<li><b>No separa pauta de orgánico.</b> «Video Revenue» es un agregado: un producto con mucho video puede estar vendiendo por videos de afiliados o por anuncios, y eso cambia si tú podrías replicarlo. Se muestra el <b>% de ingresos que viene de video</b> como señal de riesgo.</li>
<li><b>No conoce tu margen neto</b> (falta coste y comisiones de plataforma) ni el stock disponible.</li>
<li><b>No sabe si saturará:</b> sin historial no se ve si el pico es de hoy o lleva meses; el <b>crecimiento %</b> es solo el del día.</li>
<li><b>Los ingresos vienen redondeados</b> por Kalodata (k/m), así que no cuadran exactos con unidades × precio medio.</li>
<li><b>Comisión n/d</b> en los productos donde Kalodata no la publica (se marcan).</li>
</ul>
<p class="f">Para cerrarlo: filtrar con <b>Is Affiliate Product</b>, comisión <b>&gt;10%</b> y crecimiento; y para el top-3 abrir su ficha (stock, nº de videos, si el video es ad o afiliado).</p>
</div>

<h2>7 · Evidencia de la consulta</h2>
<details><summary>Captura de la tabla tal como salió de Kalodata</summary>
@@IMG@@
<p class="f">Consulta hecha por CDP en el Chromium del Pi; los cuatro filtros se verificaron leyendo el panel antes de leer la tabla.</p>
</details>

<h2>8 · Datos</h2>
<p><a href="@@CSV@@">Descargar el CSV con todas las columnas</a> (JP + ES, más <code>u/creador</code>, <code>creadores vendiendo</code>, <code>ingreso por creador</code>, <code>% video</code>, <code>SCORE v2</code>, <code>SCORE v1</code>, tu <code>score original</code> y la ruta del thumbnail).</p>

<h2>9 · Si quieres…</h2>
<div class="box">
<p class="f">· <b>el mismo reporte con <code>Commission Rate &gt; 10%</code></b> (y con <code>Is Affiliate Product</code> + <code>Revenue Growth Rate</code>) → 5 minutos, misma página.<br>
· <b>otra fecha</b> (día concreto o rango) → se reaplica el filtro en el Pi y se regenera.<br>
· <b>otro peso</b> (p. ej. más unidades y menos reparto) → cambio los coeficientes y reordeno sin volver a consultar Kalodata.<br>
· <b>el top-3 a fondo</b> (stock, nº de videos, ad vs afiliado, comisión exacta) → abro cada ficha y te lo resumo.</p>
</div>
</div>
"""

TOP1 = ""
if top1:
    TOP1 = """<h2>3 · La recomendación</h2>
<div class="box">
<p><b>#1 — %s</b> (score %s de 100)</p>
<p class="mut">%s u · %s creadores · CCR %s%% · %s u/creador · %s por creador · %s ingresos · comisión %s · ★ %s</p>
<p><b>Por qué:</b> %s.</p>
<p><b>Riesgos a mirar antes de decidir:</b></p>
<ul>%s</ul>
</div>""" % (html.escape(top1["es"]), f2(top1["score"], 1), f2(top1["sold"], 0), f2(top1["cread"], 0),
             f2(top1["ccr"], 1), f2(top1["upc"]), yen(top1["eco"]), yen(top1["rev"]),
             ("n/d" if top1["com_nd"] else "%s%%" % f2(top1["com"], 0)), f2(top1["rating"]),
             " · ".join(x for x in [
                 "percentil %s en volumen del día" % f2(pct(PU, top1["sold"]), 0),
                 "percentil %s en facilidad (CCR)" % f2(pct(PC, top1["ccr"]), 0),
                 ("percentil %s en ingreso por creador" % f2(pct(PE, top1["eco"]), 0)) if pct(PE, top1["eco"]) is not None
                 else "sin percentil de ingreso (comisión no publicada)",
             ]),
             "".join("<li>%s</li>" % x for x in [
                 ("<b>Comisión %s</b> sobre un precio medio de %s: el ingreso por creador es %s." %
                  ("n/d (no publicada)" if top1["com_nd"] else "%s%%" % f2(top1["com"], 0), yen(top1["precio"]), yen(top1["eco"]))),
                 ("<b>Dependencia de video/pauta:</b> el %s%% de sus ingresos viene de video." % f2(top1["pct_video"], 0)
                  if top1["pct_video"] is not None else "Sin dato de video."),
                 ("<b>Crecimiento %s%%</b> en el día: puede ser un pico reciente (riesgo de saturación)." % f2(top1["growth"], 0)),
                 "<b>Reposición:</b> revisar si el producto se recompra o si el valor está solo en la primera venta.",
                 "<b>Competencia:</b> %s creadores ya lo están moviendo; %s están vendiendo con él." % (f2(top1["cread"], 0), f2(top1["vendiendo"], 0)),
             ]))

doc = CSS + (BODY
              .replace("@@FECHA@@", FECHA)
              .replace("@@CONSULTA@@", datetime.datetime.now().strftime("%d/%m/%Y %H:%M"))
              .replace("@@UNIVERSO@@", uni)
              .replace("@@LEIDAS@@", str(len(filas)))
              .replace("@@TOP1@@", TOP1)
              .replace("@@CARDS@@", cards())
              .replace("@@LISTA@@", lista())
              .replace("@@CSV@@", CSVURL + "?v=" + __import__("hashlib").sha256(open(csv_path,"rb").read()).hexdigest()[:8])
              .replace("@@IMG@@", ('<img class="shot" src="%s" alt="Tabla de Kalodata">' % cap_b64) if cap_b64 else "<p class='f'>sin captura</p>"))

os.makedirs(OUTDIR, exist_ok=True)
open(OUT, "w", encoding="utf-8").write(doc)
print("día:", OUT, len(doc), "bytes | productos:", len(filas), "| thumbs:", sum(1 for r in filas if r["tiene_thumb"]))
print("top5 v2:", [(r["n"], round(r["score"], 1)) for r in rank[:5]])
print("top5 v1:", [(r["n"], round(r["score_v1"], 2)) for r in sorted([x for x in filas if x["score_v1"]], key=lambda x: -x["score_v1"])[:5]])
