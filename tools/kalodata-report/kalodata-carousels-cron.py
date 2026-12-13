#!/usr/bin/env python3
"""Cron sin LLM: CARRUSELES más vendidos de Kalodata → Telegram de Arturo.

Corre `tools/kalodata-report/kalodata-carousels.sh` (scrape + formateo, sin modelo) y **envía**:
  1) el JPEG de la tabla, con un caption (encabezado + los títulos del top traducidos JP→ES);
  2) un mensaje de TEXTO con la lista (creador, vendidos, ingresos, vistas, GPM) y el enlace
     `tiktok.com/@usuario/photo/<ID>` de cada carrusel.
Imprime UNA línea para que el cron `no_agent` la entregue.

Los carruseles **no se descargan de Kalodata** (su modal no trae Download): el entregable es el
enlace. Las láminas se bajan aparte con tikwm (skill `ttchop-kalodata`).

Los títulos vienen en japonés **dentro de la imagen**: se traducen con **UNA llamada directa** a un
modelo barato por OpenRouter (no una sesión de agente). Si el modelo falla, se manda igual.

**Orden respecto al cron de videos:** antes de scrapear, espera a que el job de videos termine
(poll de `scrape_video_yesterday.py` / `kalodata-videos.py`) para no solapar dos scripts CDP — el
skill avisa que scripts CDP solapados cierran el popup y el filtro «no commitea».

Uso:  kalodata-carousels-cron.py [N] [--no-send]
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

TOOL = "/root/cacho/tools/kalodata-report"
SH = os.path.join(TOOL, "kalodata-carousels.sh")
SENDER_PHOTO = os.path.join(TOOL, "tg_send_photo.py")
SENDER_TEXT = os.path.join(TOOL, "tg_send_text.py")

ENV_OPENROUTER = "/root/.hermes/.env"
MODELO_TRAD = "google/gemini-2.5-flash-lite"
CAPTION_MAX = 1024
LINEA_MAX = 90
ESPERA_VIDEOS_MAX = 1800   # segundos a esperar a que el cron de videos suelte el Chromium

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
FLAGS = [a for a in sys.argv[1:] if a.startswith("--")]
N = int(ARGS[0]) if ARGS and ARGS[0].isdigit() else 10
SEND = "--no-send" not in FLAGS


def _openrouter_key():
    try:
        for ln in open(ENV_OPENROUTER, encoding="utf-8"):
            ln = ln.strip()
            if ln.startswith("OPENROUTER_API_KEY="):
                return ln.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        pass
    return os.environ.get("OPENROUTER_API_KEY") or None


def esperar_al_cron_de_videos():
    """Espera a que el job de videos termine, para no solapar dos scripts CDP."""
    pat = r"scrape_video_yesterday\.py|kalodata-videos\.py"
    t0 = time.time()
    while time.time() - t0 < ESPERA_VIDEOS_MAX:
        r = subprocess.run(["pgrep", "-f", pat], capture_output=True, text=True)
        if r.returncode != 0:          # pgrep: 1 = ninguno corriendo
            return True
        time.sleep(20)
    return False


def limpiar_titulo(s: str) -> str:
    s = re.sub(r"\s*(AI\s+)?AD\s*Video\s*Create\s*$", "", s or "")
    s = re.sub(r"\s*Video\s*Create\s*$", "", s)
    return re.sub(r"\s+", " ", s).strip()


def _corta(t: str, n: int = LINEA_MAX) -> str:
    t = t.strip()
    return t if len(t) <= n else t[:n - 1].rstrip() + "…"


def items(rows, n):
    """De las filas crudas saca los N primeros carruseles con sus datos."""
    out = []
    for r in rows:
        tds = r.get("tds") or []
        vid = r.get("id")
        if not vid or len(tds) < 10:
            continue
        creador = tds[2] or ""
        user = creador.split()[0].lstrip("@") if creador else ""
        out.append({
            "id": vid,
            "titulo": limpiar_titulo(tds[1]),
            "creador": creador,
            "user": user,
            "ingresos": tds[3] or "",
            "vendidos": tds[5] or "",
            "vistas": tds[7] or "",
            "gpm": tds[9] or "",
            "link": f"https://www.tiktok.com/@{user}/photo/{vid}" if user else "",
        })
        if len(out) >= n:
            break
    return out


def traducir(titulos, timeout=45):
    """UNA llamada directa al modelo barato por OpenRouter. Devuelve ES (misma longitud) o None."""
    if not titulos:
        return []
    key = _openrouter_key()
    if not key:
        return None
    pide = ("Traduce al español (México) estos títulos de posts de TikTok Shop japoneses. "
            "Devuelve SOLO un arreglo JSON de cadenas, exactamente una traducción por elemento, "
            "en el mismo orden y sin texto fuera del JSON.\n\n" + json.dumps(titulos, ensure_ascii=False))
    cuerpo = json.dumps({
        "model": MODELO_TRAD, "temperature": 0, "max_tokens": 1200,
        "messages": [{"role": "user", "content": pide}],
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions", data=cuerpo,
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            resp = json.load(r)
        txt = ((resp.get("choices") or [{}])[0].get("message") or {}).get("content") or ""
    except (urllib.error.URLError, TimeoutError, OSError, ValueError, KeyError, IndexError):
        return None
    txt = txt.strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```[a-zA-Z]*\s*|\s*```$", "", txt).strip()
    es = None
    try:
        es = json.loads(txt)
    except ValueError:
        m = re.search(r"\[.*\]", txt, re.S)
        if m:
            try:
                es = json.loads(m.group(0))
            except ValueError:
                es = None
    if not isinstance(es, list):
        return None
    out = []
    for i in range(len(titulos)):
        v = es[i] if i < len(es) else None
        s = str(v).strip() if isinstance(v, (str, int, float)) else ""
        out.append(s or "(sin traducción)")
    return out


def main() -> int:
    esperar_al_cron_de_videos()

    r = subprocess.run(["bash", SH], capture_output=True, text=True, timeout=900)
    salida = (r.stdout or "").strip().splitlines()
    if r.returncode != 0:
        print("KALODATA CARRUSELES FALLO: " +
              (((r.stderr or r.stdout or "").strip().splitlines() or ["sin salida"])[-1][:300]))
        return 1
    outdir = salida[-1] if salida else ""
    resumen = {}
    for ln in salida:
        if ln.strip().startswith("{"):
            try:
                resumen = json.loads(ln)
            except ValueError:
                pass
    if resumen.get("error"):
        print(f"KALODATA CARRUSELES: {resumen['error']} — no se envió nada")
        return 1
    jpg = resumen.get("jpeg") or os.path.join(outdir, "top-carousels.jpg")
    if not os.path.isfile(jpg):
        print(f"KALODATA CARRUSELES: no encuentro el JPEG en {jpg}")
        return 1

    jpath = resumen.get("json") or os.path.join(outdir, "top-carousels.json")
    try:
        data = json.load(open(jpath, encoding="utf-8"))
    except (OSError, ValueError):
        data = {"rows": []}
    top = items(data.get("rows", []), N)
    total = len(data.get("rows", []))
    filtro = data.get("filtro", "?")

    # Traducción JP→ES (una sola llamada; si falla, se manda igual).
    es = traducir([i["titulo"] for i in top if i["titulo"]])
    trad_ok = es is not None
    if trad_ok:
        for it, tr in zip([i for i in top if i["titulo"]], es):
            it["titulo_es"] = tr
    for it in top:
        it.setdefault("titulo_es", it["titulo"] or "(sin título)")

    cab = f"Kalodata · carruseles más vendidos · {filtro} · Duration {data.get('duracion','?')} · Item Sold ↓"
    pie = []
    if total > len(top):
        pie.append(f"(+{total - len(top)} carruseles más en la tabla)")
    if not trad_ok:
        pie.append("· traducción JP→ES: FALLO (títulos en japonés)")
    # Reparte el límite del caption (1024) entre las N líneas de título.
    fijo = len(cab) + sum(len(p) + 1 for p in pie) + 1
    cap_linea = max(40, min(LINEA_MAX, (CAPTION_MAX - fijo) // max(1, len(top)) - 4))
    lineas = [cab] + [f"{k}. {_corta(it['titulo_es'], cap_linea)}" for k, it in enumerate(top, 1)] + pie
    caption = "\n".join(lineas)[:CAPTION_MAX]

    # Lista con enlaces (mensaje de texto aparte: el caption no da para tanto).
    def _corta_lista(t):
        t = t.strip()
        return t if len(t) <= 120 else t[:119].rstrip() + "…"
    lista = [f"Carruseles más vendidos · {filtro}"]
    for k, it in enumerate(top, 1):
        lista.append(f"{k}. {_corta_lista(it['titulo_es'])}")
        lista.append(f"   @{it['user']} · {it['vendidos']} vendidos · {it['ingresos']} · "
                     f"{it['vistas']} vistas · GPM {it['gpm']}")
        lista.append(f"   {it['link']}")
    texto = "\n".join(lista)

    ok_photo = ok_text = None
    if SEND:
        p = subprocess.run([sys.executable, SENDER_PHOTO, jpg, caption],
                           capture_output=True, text=True, timeout=300)
        ok_photo = "ok: True" in (p.stdout or "")
        t = subprocess.run([sys.executable, SENDER_TEXT, texto],
                           capture_output=True, text=True, timeout=120)
        ok_text = "ok: True" in (t.stdout or "")

    trad = "sí" if trad_ok else "NO (falló)"
    if not SEND:
        print(f"KALODATA CARRUSELES (dry-run): {filtro} · {total} filas · {len(top)} carruseles · "
              f"títulos ES: {trad}\nCAPTION:\n{caption}\nTEXTO:\n{texto}")
        return 0
    print(f"KALODATA CARRUSELES {'ENVIADO' if (ok_photo and ok_text) else 'ERROR DE ENVÍO'}: "
          f"{filtro} · {total} filas · {len(top)} carruseles · títulos ES: {trad} · "
          f"foto: {'ok' if ok_photo else 'FALLO'} · lista: {'ok' if ok_text else 'FALLO'}")
    return 0 if (ok_photo and ok_text) else 1


if __name__ == "__main__":
    raise SystemExit(main())
