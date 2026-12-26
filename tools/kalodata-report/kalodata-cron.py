#!/usr/bin/env python3
"""Cron sin LLM: reporte diario de Kalodata → Telegram de Arturo.

Corre `tools/kalodata-report/kalodata-report.sh` (scrape + formateo, sin modelo) y **envía el JPEG**
por la Bot API, verificando la entrega. Imprime UNA línea para que el cron `no_agent` la entregue.

Los títulos del top vienen **en japonés dentro de la imagen**. Antes de enviar, el script traduce esos
títulos JP→**EN** con **UNA llamada directa** a un modelo barato por OpenRouter (no una sesión de agente:
un turno de agente reenviaría todo su contexto; una llamada suelta son unos cientos de tokens) y los
pone en el **caption** del JPEG (tipo `1. <título EN>`). El JPEG sigue siendo la evidencia visual.

**Idioma del reporte: INGLÉS** (Arturo pidió que la información salga en inglés, no en español). Todo
el texto que ve el usuario —caption, etiquetas y avisos— va en inglés.

Reglas de robustez:
  - Si el modelo falla, **se manda el reporte igual** (sin traducción) y queda constancia en la línea
    de recibo. Un fallo de traducción nunca deja a Arturo sin su lista ni sus videos.
  - Nunca se inventan traducciones: si el JSON no trae el título de una fila, se marca `(no title)`.

Si el scrape falla o sale CAPTCHA, NO envía y sale con código ≠ 0 (el cron manda el aviso de error).
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

TOOL = "/root/cacho/tools/kalodata-report"
SENDER = os.path.join(TOOL, "tg_send_photo.py")

# Traducción JP→EN: UNA llamada directa a un modelo barato (OpenRouter), NO una sesión de agente.
ENV_OPENROUTER = "/root/.hermes/.env"
MODELO_TRAD = "google/gemini-2.5-flash-lite"
TOP_TITULOS = 6            # cuántos títulos del top se traducen y van en el caption
CAPTION_MAX = 1024         # límite de caption de Telegram (sendPhoto)
LINEA_MAX = 140            # por línea: para que los 6 títulos quepan dentro del caption

RE_FILA = re.compile(r"^\d+\s+[\dms]+\s+(.*)$")   # "1 34s <resto>" — fila de datos de la tabla
RE_AD = re.compile(r"^#ad\s+", re.I)
RE_HASH = re.compile(r"#\S+")                     # hashtags: decoración, fuera del título útil


def _openrouter_key() -> str | None:
    try:
        for ln in open(ENV_OPENROUTER, encoding="utf-8"):
            ln = ln.strip()
            if ln.startswith("OPENROUTER_API_KEY="):
                return ln.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        pass
    return os.environ.get("OPENROUTER_API_KEY") or None


def titulo_de_fila(fila: str) -> str:
    """Saca el título (en JP) de una fila de la tabla. '' si la fila no es de datos o no trae título."""
    m = RE_FILA.match((fila or "").strip())
    if not m:
        return ""
    resto = RE_AD.sub("", m.group(1))            # quita el "#ad " inicial
    corte = resto.find("Video Create")           # el título termina donde empieza la info del creador
    if corte > 0:
        resto = resto[:corte]
    resto = re.sub(r"\s+AD\s*$", "", resto).strip()
    # Los hashtags son decoración: se quitan para que el título (y su traducción) quepan limpios.
    return re.sub(r"\s+", " ", RE_HASH.sub(" ", resto)).strip()


def titulos_top(json_path: str, n: int = TOP_TITULOS) -> tuple[list[str], int]:
    """Devuelve (hasta n títulos JP de las primeras filas, total de filas de datos).

    Un título puede salir '' cuando la fila existe pero no se le puede sacar el texto: se dice, no se
    inventa. Si no hay JSON (o no trae filas), devuelve ([], 0).
    """
    try:
        data = json.load(open(json_path, encoding="utf-8"))
    except (OSError, ValueError):
        return [], 0
    titulos: list[str] = []
    total = 0
    for fila in data.get("rows", []):
        if not RE_FILA.match((fila or "").strip()):
            continue                             # encabezado u otra fila no de datos
        total += 1
        if len(titulos) < n:
            titulos.append(titulo_de_fila(fila))
    return titulos, total


def traducir(titulos: list[str], timeout: int = 45) -> list[str] | None:
    """UNA llamada directa al modelo barato por OpenRouter. Devuelve EN (misma longitud) o None si falla."""
    if not titulos:
        return []
    key = _openrouter_key()
    if not key:
        return None
    pide = ("Translate these Japanese TikTok Shop video titles into English. "
            "Return ONLY a JSON array of strings, exactly one translation per element, "
            "in the same order, with no text outside the JSON.\n\n" + json.dumps(titulos, ensure_ascii=False))
    cuerpo = json.dumps({
        "model": MODELO_TRAD,
        "temperature": 0,
        "max_tokens": 900,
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
    en = None
    try:
        en = json.loads(txt)
    except ValueError:
        m = re.search(r"\[.*\]", txt, re.S)
        if m:
            try:
                en = json.loads(m.group(0))
            except ValueError:
                en = None
    if not isinstance(en, list):
        return None
    out = []
    for i in range(len(titulos)):
        v = en[i] if i < len(en) else None
        s = str(v).strip() if isinstance(v, (str, int, float)) else ""
        out.append(s or "(no translation)")
    return out


def _corta(t: str) -> str:
    """Recorta una línea para que los 6 títulos quepan en el caption de Telegram."""
    t = t.strip()
    return t if len(t) <= LINEA_MAX else t[:LINEA_MAX - 1].rstrip() + "…"


def lineas_titulos(titulos: list[str]) -> tuple[list[str], bool | None]:
    """Traduce (una llamada) y arma las líneas `N. <título EN>`. Devuelve (líneas, trad_ok)."""
    if not titulos:
        return [], None
    idx = [i for i, t in enumerate(titulos) if t]
    en = traducir([titulos[i] for i in idx]) if idx else []
    lineas = []
    if en is None:
        for i, t in enumerate(titulos):
            lineas.append(f"{i + 1}. " + ("(no translation)" if t else "(no title)"))
        return lineas, False
    for i, t in enumerate(titulos):
        if not t:
            lineas.append(f"{i + 1}. (no title)")
        else:
            lineas.append(f"{i + 1}. {_corta(en[idx.index(i)])}")
    return lineas, True


def caption(filtro: str, orden: str, lineas: list[str], total: int, nota: str) -> str:
    cabe = [f"Kalodata · {filtro} · {orden}"] + lineas
    if total > len(lineas):
        cabe.append(f"(+{total - len(lineas)} more rows)")
    if nota:
        cabe.append(nota)
    return "\n".join(cabe)[:CAPTION_MAX]


def causa_fallo(r) -> str:
    """Causa real de un fallo: la última línea JSON del scraper (p.ej. DATOS_ENMASCARADOS),
    no la última línea de stdout, que es la carpeta de salida y oculta el motivo."""
    for ln in reversed((r.stdout or "").strip().splitlines()):
        if ln.strip().startswith("{"):
            return ln.strip()[:300]
    return ((r.stderr or r.stdout or "").strip().splitlines() or ["no output"])[-1][:300]


def main() -> int:
    r = subprocess.run(["bash", os.path.join(TOOL, "kalodata-report.sh")],
                       capture_output=True, text=True, timeout=900)
    salida = (r.stdout or "").strip().splitlines()
    if r.returncode != 0:
        print("KALODATA FAILED: " + causa_fallo(r))
        return 1

    outdir = salida[-1] if salida else ""
    resumen = {}
    for ln in salida:
        if ln.strip().startswith("{"):
            try:
                resumen = json.loads(ln)
            except Exception:
                pass
    if resumen.get("error"):
        print(f"KALODATA: {resumen['error']} — nothing sent")
        return 1

    jpg = resumen.get("jpeg") or os.path.join(outdir, "top-videos.jpg")
    if not os.path.isfile(jpg):
        print(f"KALODATA: JPEG not found at {jpg}")
        return 1

    # Títulos del top + traducción JP→EN (una sola llamada al modelo; si falla, se manda igual).
    jpath = resumen.get("json") or os.path.join(outdir, "top-videos.json")
    titulos, total = titulos_top(jpath)
    lineas, trad_ok = lineas_titulos(titulos)
    nota = "" if trad_ok in (True, None) else "· JP→EN translation: FAILED (sent untranslated)"
    cap = caption(resumen.get("filtro", "?"), resumen.get("orden", "?"), lineas, total, nota)

    env = subprocess.run([sys.executable, SENDER, jpg, cap], capture_output=True, text=True, timeout=300)
    ok = "ok: True" in (env.stdout or "")

    # Los VIDEOS del top (regla de Arturo: la lista Y los videos). Baja y manda sin preguntar.
    videos = ""
    try:
        v = subprocess.run(["bash", os.path.join(TOOL, "kalodata-videos.sh"), "5"],
                           capture_output=True, text=True, timeout=1500)
        vlin = [l for l in (v.stdout or "").strip().splitlines() if l.strip().startswith("{")]
        videos = vlin[-1] if vlin else f"rc={v.returncode}"
    except subprocess.TimeoutExpired:
        videos = "timeout downloading the videos"

    trad = "n/a" if trad_ok is None else ("yes" if trad_ok else "NO (failed)")
    print(f"KALODATA {'LIST SENT' if ok else 'SEND ERROR'}: {resumen.get('filtro','?')} · "
          f"{total or resumen.get('filas','?')} rows · {len(titulos)} EN titles: {trad} · videos: {videos}"
          + ("" if ok else f" · {(env.stdout or env.stderr or '').strip()[:200]}"))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
