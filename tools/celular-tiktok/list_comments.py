#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Lista los comentarios de la vista Comments de TikTok en el celular (por adb).

Uso:
    list_comments.py <serial_adb> [--pending]

- Recorre la lista de ARRIBA ABAJO en pasos pequenos, verificando con `uiautomator dump`
  en cada paso (la lista cambia sola: entran comentarios arriba y algunos desaparecen).
- Por cada fila imprime el nombre EXACTO del autor tal cual sale en el dump (emoji
  incluidos; el nombre vive entre los marcadores FSI/PDI que pone la app) y su estado:
      PENDIENTE   -> el boton de la fila dice "Reply"      (sin responder)
      RESPONDIDO  -> el boton de la fila dice "View reply" (ya respondido)
- `--pending` muestra solo los pendientes.
- NO toca la cuenta: es solo lectura (dumps + swipes de scroll).

Antes de correr: estar en  Inbox -> Activity & new followers -> menu v -> Comments.
Cadena: VPS -> Pi 5 -> USB -> Samsung SC-53F.  Detalle: references/celular-tiktok-adb.md
y Cacho operations/creator-search-insights-acceso.md.
"""
import argparse
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

AUTHOR_RE = re.compile(r"\u2068(.*?)\u2069")   # nombre entre FSI ... PDI
BTN_RE = re.compile(r"^@\d+$")                  # boton Reply: content-desc="@2131830215"
BOUNDS_RE = re.compile(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]")

STATE_LABEL = {"Reply": "PENDIENTE", "View reply": "RESPONDIDO", None: "?"}


def adb(serial, args, t=90):
    return subprocess.run(["adb", "-s", serial] + args, capture_output=True,
                          text=True, stdin=subprocess.DEVNULL, timeout=t)


def dump(serial):
    adb(serial, ["shell", "uiautomator", "dump", "/sdcard/lc.xml"], 60)
    return adb(serial, ["shell", "cat", "/sdcard/lc.xml"], 60).stdout


def swipe(serial, y1, y2, d):
    adb(serial, ["shell", "input", "swipe", "360", str(y1), "360", str(y2), str(d)])


def parse_rows(xml):
    """Filas de comentario: author, comentario, estado y el boton de la fila."""
    rows = []
    if not xml or "<node" not in xml:
        return rows
    try:
        root = ET.fromstring(xml)
    except ET.ParseError:
        return rows
    parent = {c: p for p in root.iter("node") for c in p}

    for node in root.iter("node"):
        t = node.get("text") or ""
        if "commented:" not in t or "commented on your post" in t:
            continue                                   # no es un comentario (aviso de actividad)
        m = AUTHOR_RE.search(t)
        if not m:
            continue
        author = m.group(1)
        comment = t.split("commented:", 1)[1].split("\u200e", 1)[0].strip()

        bm = re.search(r"\[(\d+),(\d+)\]", node.get("bounds") or "")
        y = int(bm.group(2)) if bm else -1

        state, btn = None, None
        cont = parent.get(node)
        if cont is not None:
            for d in cont.iter("node"):
                if not BTN_RE.match(d.get("content-desc") or ""):
                    continue
                st = None
                for sub in d.iter("node"):
                    s = (sub.get("text") or "").strip()
                    if s in ("Reply", "View reply"):
                        st = s
                if st:
                    state = st
                    bb = BOUNDS_RE.search(d.get("bounds") or "")
                    if bb:
                        btn = ((int(bb.group(1)) + int(bb.group(3))) // 2,
                               (int(bb.group(2)) + int(bb.group(4))) // 2)
                    break
        rows.append({"author": author, "comment": comment, "state": state,
                     "y": y, "btn": btn})
    return rows


def to_top(serial):
    for _ in range(10):
        swipe(serial, 480, 1300, 150)   # dedo hacia abajo = subir al inicio
    time.sleep(1.2)


def collect(serial, max_steps=30):
    """Recorre de arriba abajo; dedupe por (autor, comentario) quedandose con el mejor estado."""
    to_top(serial)
    seen = {}
    order = []
    stale = 0
    for _ in range(max_steps):
        found = parse_rows(dump(serial))
        nuevos = 0
        for r in found:
            key = (r["author"], r["comment"])
            if key not in seen:
                seen[key] = r
                order.append(key)
                nuevos += 1
            elif seen[key]["state"] is None and r["state"] is not None:
                seen[key]["state"] = r["state"]      # fila leida mejor en otra pasada
                seen[key]["btn"] = r["btn"]
        stale = stale + 1 if nuevos == 0 else 0
        if stale >= 3:                                # 3 pasos sin nada nuevo = fin de lista
            break
        swipe(serial, 1300, 520, 650)                 # dedo hacia arriba = bajar un poco
        time.sleep(1.0)
    return [seen[k] for k in order]


def main():
    ap = argparse.ArgumentParser(description="Lista los comentarios de TikTok (adb) con su estado.")
    ap.add_argument("serial")
    ap.add_argument("--pending", action="store_true", help="solo los pendientes (Reply)")
    args = ap.parse_args()

    rows = collect(args.serial)
    if not rows:
        print("No lei comentarios. Confirma que la vista Comments esta abierta "
              "(Inbox -> Activity & new followers -> menu v -> Comments).", file=sys.stderr)

    pend = [r for r in rows if r["state"] == "Reply"]
    shown = pend if args.pending else rows
    for r in shown:
        label = STATE_LABEL.get(r["state"], str(r["state"]))
        print("[%-10s] %s  \u2014  %s" % (label, r["author"], r["comment"]))

    print("-" * 48)
    print("TOTAL %d comentarios  |  PENDIENTES %d  |  RESPONDIDOS %d"
          % (len(rows), len(pend), len(rows) - len(pend)))


if __name__ == "__main__":
    main()
