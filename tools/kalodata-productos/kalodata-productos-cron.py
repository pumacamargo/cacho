#!/usr/bin/env python3
"""Cron sin LLM: INVESTIGACIÓN DE PRODUCTOS de Kalodata (/product) → página + Telegram de Arturo.

Reproduce el pipeline documentado en Cacho `operations/kalodata.md` §«Investigación de productos»:

  1) scrape por CDP al Chromium del Pi  → <fecha>_50.json + <fecha>_tabla.jpg
  2) thumbnails 160×160                  → /root/kalodata/productos/thumbs/<fecha>/<pid>.jpg
  3) títulos JP→EN                       → <fecha>_en.json
  4) página del día                      → /root/central/kalodata/productos/<fecha>.html
  5) categoría (publica por FTPS)        → /kalodata/productos.html
  6) estáticos (CSV + thumbs) por FTPS   → /kalodata/productos/…
  7) dashboard central                   → /central/index.html

Después **envía**: el JPEG de la tabla (evidencia) + un mensaje de TEXTO con el enlace de la
página y el top N por score v2. Imprime UNA línea para que el cron `no_agent` la entregue.

**Idioma: INGLÉS** (Arturo pidió que la información salga en inglés). El mensaje de Telegram y la
PÁGINA publicada van los dos en inglés, y comparten los títulos del sidecar `<fecha>_en.json`.

**La fecha de los datos sale del filtro aplicado, no del reloj.** Kalodata publica el día con
retraso: a las 9:25 JST su «Yesterday» puede seguir siendo el día anterior (visto 2026-12-14:
«Yesterday (12/12)»). Por eso el script lee la etiqueta `Yesterday (MM/DD)` que deja el scrape y
**si ese día ya está publicado no toca nada** — así nunca se republica un día duplicado ni se
etiqueta un día con los datos de otro. `--forzar` salta esa comprobación (reparar/republish).

**No solapa CDP**: antes de scrapear espera a que terminen los jobs de videos y carruseles
(`scrape_video_yesterday.py`, `kalodata-videos.py`, `scrape_carousels_yesterday.py`) — dos scripts
CDP a la vez cierran el popup de filtros y el filtro «no commitea».

Uso:  kalodata-productos-cron.py [N] [--no-send] [--forzar]
"""
from __future__ import annotations

import csv
import datetime
import json
import os
import re
import subprocess
import sys
import time

TOOL = "/root/cacho/tools/kalodata-productos"
SCRAPE = os.path.join(TOOL, "scrape_productos.py")
THUMBS = os.path.join(TOOL, "baja_thumbs_productos.py")
TRAD = os.path.join(TOOL, "traducir_productos.py")
PUB = "/root/desmenuzados-video/_tools/publish_ftp.py"
BUILD_DIA = "/root/central/build_productos_dia.py"
BUILD_CAT = "/root/central/build_kalodata.py"
BUILD_CENTRAL = "/root/central/build_central.py"

SENDER_PHOTO = "/root/cacho/tools/kalodata-report/tg_send_photo.py"
SENDER_TEXT = "/root/cacho/tools/kalodata-report/tg_send_text.py"

WORK = "/root/kalodata/productos"
DIAS = "/root/central/kalodata/productos"
DEST_DIR = "/public_html/uploads/vps2/kalodata/productos/"
PAGE = "https://lemonsushi.com/uploads/vps2/kalodata/productos.html"

PI = "root@100.117.79.114"
CDP_OTROS = r"scrape_video_yesterday\.py|kalodata-videos\.py|scrape_carousels_yesterday\.py"
ESPERA_CDP_MAX = 1800          # 30 min
SCORE_COL = "SCORE v2 (composite)"
RELABEL = re.compile(r"Yesterday \((\d{2})/(\d{2})\)")

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
FLAGS = [a for a in sys.argv[1:] if a.startswith("--")]
N = int(ARGS[0]) if ARGS and ARGS[0].isdigit() else 5
SEND = "--no-send" not in FLAGS
FORZAR = "--forzar" in FLAGS
SOLO_ENVIAR = "--solo-enviar" in FLAGS
FECHA_FIJA = next((a for a in ARGS if re.fullmatch(r"\d{4}-\d{2}-\d{2}", a)), None)


def log(msg: str) -> None:
    print(msg, flush=True)


def hoy_jst() -> datetime.date:
    return (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date()


def fecha_de_etiqueta(label: str):
    """«Yesterday (12/13)» → '2026-12-13' (el año se deduce del mes, por el cruce de año)."""
    m = RELABEL.search(label or "")
    if not m:
        return None
    mm, dd = int(m.group(1)), int(m.group(2))
    hoy = hoy_jst()
    year = hoy.year - 1 if (mm == 12 and hoy.month == 1) else hoy.year
    return "%04d-%02d-%02d" % (year, mm, dd)


def esperar_cdp_libre() -> bool:
    t0 = time.time()
    while time.time() - t0 < ESPERA_CDP_MAX:
        r = subprocess.run(["pgrep", "-f", CDP_OTROS], capture_output=True, text=True)
        if r.returncode != 0:      # 1 = ninguno corriendo
            return True
        time.sleep(20)
    return False


def abrir_tunel() -> bool:
    """Abre y verifica el túnel CDP; reintenta sólo conectividad al Pi."""
    import urllib.request

    def cdp_disponible() -> bool:
        try:
            with urllib.request.urlopen("http://localhost:9222/json/version", timeout=5) as r:
                return r.status == 200 and bool(r.read())
        except Exception:          # noqa: BLE001
            return False

    if cdp_disponible():
        return True
    for intento in range(1, 6):
        try:
            alcance = subprocess.run(
                ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", PI, "true"],
                capture_output=True, text=True, timeout=15)
            if alcance.returncode == 0:
                tunel = subprocess.run(
                    ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10",
                     "-f", "-N", "-L", "9222:localhost:9222", PI],
                    capture_output=True, text=True, timeout=20)
                if tunel.returncode == 0:
                    for _ in range(5):
                        if cdp_disponible():
                            return True
                        time.sleep(1)
        except (subprocess.TimeoutExpired, OSError):
            pass
        if intento < 5:
            espera = 20 + (intento - 1) * 10
            log("Pi/CDP no disponible (intento %d/5); reintentando en %ds" % (intento, espera))
            time.sleep(espera)
    log("KALODATA PRODUCTS FAILED: Pi inalcanzable tras 5 intentos (SSH/CDP localhost:9222)")
    return False


def run(cmd, timeout=900):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


def ruta_en(fecha: str) -> str:
    """Sidecar con los títulos en inglés del día (lo escribe `traducir_productos.py`)."""
    return os.path.join(WORK, "%s_en.json" % fecha)


def top_del_csv(csv_path: str, n: int):
    """Lee el CSV del día (ya ordenado por score v2) y devuelve el top N.

    El título sale de la columna `Product (EN)`; si el CSV fuera viejo, cae a `Product (JP)`.
    """
    out = []
    with open(csv_path, encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            out.append({
                "titulo": (row.get("Product (EN)") or row.get("Product (JP)") or "").strip(),
                "sold": (row.get("Item Sold") or "").strip(),
                "cread": (row.get("Creator Count") or "").strip(),
                "ccr": (row.get("CCR%") or "").strip(),
                "com": (row.get("Commission% (n/a=unknown)") or "").strip(),
                "score": (row.get(SCORE_COL) or "").strip(),
            })
            if len(out) >= n:
                break
    return out


def reportar(fecha: str, etiqueta: str, n_filas: int, jcsv: str, jpg: str, trad_ok: bool) -> int:
    """Arma el mensaje (foto + lista con el top N) y lo manda. Devuelve el código de salida."""
    top = top_del_csv(jcsv, N)
    cab = ("Product research · Kalodata /product · %s · Item Sold>200 · Creator Number>10 · "
           "Commission <10%% · %d products") % (etiqueta, n_filas)
    lineas = [cab, PAGE, ""]
    for k, it in enumerate(top, 1):
        lineas.append("%d. %s" % (k, it["titulo"][:110]))
        lineas.append("   %s u · %s creators · CCR %s%% · commission %s%% · score %s"
                      % (it["sold"], it["cread"], it["ccr"], it["com"], it["score"]))
    lineas.append("")
    lineas.append("Photo: Kalodata table for the day · EN titles: %s" % ("yes" if trad_ok else "NO (failed)"))
    texto = "\n".join(lineas)
    caption = texto[:1024]

    if not SEND:
        log("KALODATA PRODUCTS (dry-run): day %s · %s · %d rows\n%s" % (fecha, etiqueta, n_filas, texto))
        return 0

    p = run([sys.executable, SENDER_PHOTO, jpg, caption], timeout=300)
    ok_photo = "ok: True" in (p.stdout or "")
    t = run([sys.executable, SENDER_TEXT, texto], timeout=120)
    ok_text = "ok: True" in (t.stdout or "")

    log("KALODATA PRODUCTS %s: %s · day %s · %d products · EN titles: %s · photo: %s · list: %s · %s"
        % ("SENT" if (ok_photo and ok_text) else "SEND ERROR", etiqueta, fecha, n_filas,
           "yes" if trad_ok else "NO (failed)", "ok" if ok_photo else "FAIL",
           "ok" if ok_text else "FAIL", PAGE))
    return 0 if (ok_photo and ok_text) else 1


def solo_enviar(fecha: str) -> int:
    """Manda el reporte de un día YA generado, sin scrapear ni publicar (repórtame el día X)."""
    jcsv = os.path.join(WORK, "%s_productos.csv" % fecha)
    jpg = os.path.join(WORK, "%s_tabla.jpg" % fecha)
    for p in (jcsv, jpg):
        if not os.path.isfile(p):
            log("KALODATA PRODUCTS FAILED: no files for day %s (%s)" % (fecha, p))
            return 1
    mm, dd = int(fecha[5:7]), int(fecha[8:10])
    return reportar(fecha, "Yesterday (%02d/%02d)" % (mm, dd), len(top_del_csv(jcsv, 10**6)),
                    jcsv, jpg, os.path.isfile(ruta_en(fecha)))


def main() -> int:
    os.makedirs(WORK, exist_ok=True)
    tmp_json = os.path.join(WORK, "_scrape_actual.json")
    tmp_jpg = os.path.join(WORK, "_scrape_actual.jpg")

    if SOLO_ENVIAR:
        if not FECHA_FIJA:
            log("KALODATA PRODUCTS FAILED: --solo-enviar needs --fecha YYYY-MM-DD")
            return 1
        return solo_enviar(FECHA_FIJA)

    if not esperar_cdp_libre():
        log("KALODATA PRODUCTS: the CDP video/carousel jobs did not release Chromium in 30 min — nothing done")
        return 1
    if not abrir_tunel():
        log("KALODATA PRODUCTS FAILED: could not open the CDP tunnel to the Pi (is the Chromium session alive?)")
        return 1

    # 0) scrape a nombres temporales: hasta saber QUÉ día devolvió el filtro
    r = run([sys.executable, SCRAPE, tmp_json, tmp_jpg], timeout=900)
    if r.returncode != 0 or not os.path.isfile(tmp_json):
        ult = ((r.stderr or r.stdout or "no output").strip().splitlines() or ["no output"])[-1][:300]
        log("KALODATA PRODUCTS FAILED in the scrape: " + ult)
        return 1
    bruto = (r.stdout or "").strip()
    if re.search(r"captcha|verify", bruto, re.I):
        log("KALODATA PRODUCTS: the scrape reported captcha/verification — NOT retrying. Check the Pi session.")
        return 1
    try:
        datos = json.load(open(tmp_json, encoding="utf-8"))
    except ValueError:
        log("KALODATA PRODUCTS FAILED: the scrape JSON came out unreadable")
        return 1

    etiqueta = datos.get("fecha_label") or "(no)"
    fecha = fecha_de_etiqueta(etiqueta)
    hoy = hoy_jst().strftime("%Y-%m-%d")
    if not fecha:
        log("KALODATA PRODUCTS FAILED: could not apply the date filter (label: %s)" % etiqueta)
        return 1
    if fecha == hoy:
        log("KALODATA PRODUCTS FAILED: the label says TODAY (%s) — the filter did not stay on Yesterday" % etiqueta)
        return 1
    n_filas = len(datos.get("filas", []))

    dia_html = os.path.join(DIAS, fecha + ".html")
    if os.path.isfile(dia_html) and not FORZAR:
        # Silencio a propósito: con `no_agent`, stdout vacío = no se manda nada al chat.
        # El día todavía no existe en Kalodata (o ya está publicado): no hay nada que entregar.
        print("KALODATA PRODUCTS: no new data — Kalodata is still on %s (already published). Nothing touched."
              % etiqueta, file=sys.stderr, flush=True)
        return 0

    jjson = os.path.join(WORK, "%s_50.json" % fecha)
    jpg = os.path.join(WORK, "%s_tabla.jpg" % fecha)
    jen = ruta_en(fecha)
    jcsv = os.path.join(WORK, "%s_productos.csv" % fecha)
    os.replace(tmp_json, jjson)
    os.replace(tmp_jpg, jpg)

    # 2) thumbnails
    run([sys.executable, THUMBS, jjson, fecha], timeout=900)

    # 3) títulos EN (los usan la página y el reporte)
    trad = run([sys.executable, TRAD, jjson, jen], timeout=300)
    trad_ok = os.path.isfile(jen) and trad.returncode == 0

    # 4) página del día
    r = run([sys.executable, BUILD_DIA, jjson, fecha], timeout=300)
    if r.returncode != 0 or not os.path.isfile(jcsv):
        log("KALODATA PRODUCTS FAILED building the day: " +
            ((r.stderr or r.stdout or "?").strip().splitlines() or ["?"])[-1][:200])
        return 1

    # 5) categoría publicada por FTPS (build_kalodata.py publica solo)
    run([sys.executable, BUILD_CAT], timeout=600)

    # 6) estáticos: CSV + thumbs del día
    run([sys.executable, PUB, "put", jcsv, DEST_DIR], timeout=300)
    thumbs_dir = os.path.join(WORK, "thumbs", fecha)
    thumbs = sorted((os.path.join(thumbs_dir, f) for f in os.listdir(thumbs_dir)
                     if f.endswith(".jpg")), key=lambda p: int(re.sub(r"\D", "", os.path.basename(p)) or 0)) \
        if os.path.isdir(thumbs_dir) else []
    if thumbs:
        run([sys.executable, PUB, "putmany", DEST_DIR + "thumbs/%s/" % fecha] + thumbs, timeout=900)

    # 7) central
    run([sys.executable, BUILD_CENTRAL], timeout=900)

    return reportar(fecha, etiqueta, n_filas, jcsv, jpg, trad_ok)


if __name__ == "__main__":
    raise SystemExit(main())
