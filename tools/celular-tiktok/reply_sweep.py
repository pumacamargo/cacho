#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Responde comentarios de TikTok (celular por adb) en LOTE, con ritmo humano.

Uso:
    reply_sweep.py <serial_adb> <tsv autor<TAB>texto> [--dry-run] [--reply-one RUTA]

- Sube al inicio de la lista y baja en pasos pequenos, verificando con `uiautomator dump`.
- Antes de responder asegura que la fila NO quede pegada al borde inferior
  (si su `y` > 1150, la sube): el boton Reply vive DEBAJO de la fila y quedaria
  fuera de pantalla -> NOBTN.
- Responde reutilizando `reply_one.sh` (mismo directorio por defecto).
- Ritmo humano: pausas aleatorias (~30-110 s, y una larga cada ~8), el IME helper
  se activa UNA sola vez por lote y al final se devuelve el teclado de Samsung.
- Reporta por autor: ENVIADO / NO ENCONTRADO / NOBTN.

`--dry-run`: localiza la fila y muestra la fila + el boton Reply SIN pulsar, sin
escribir y sin tocar el teclado. No se envia nada.

Antes de correr: estar en  Inbox -> Activity & new followers -> menu v -> Comments.
Cadena: VPS -> Pi 5 -> USB -> Samsung SC-53F.  Detalle: references/celular-tiktok-adb.md
y Cacho operations/creator-search-insights-acceso.md.
"""
import argparse
import os
import random
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

AUTHOR_RE = re.compile(r"\u2068(.*?)\u2069")
BTN_RE = re.compile(r"^@\d+$")
BOUNDS_RE = re.compile(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]")
BOTTOM_EDGE = 1150          # si la fila pasa de aqui, su boton Reply queda fuera de pantalla
SAMSUNG_IME = "com.samsung.android.honeyboard/.service.HoneyBoardService"
ADB_IME = "com.android.adbkeyboard/.AdbIME"


def adb(serial, args, t=120):
    return subprocess.run(["adb", "-s", serial] + args, capture_output=True,
                          text=True, stdin=subprocess.DEVNULL, timeout=t)


def dump(serial):
    adb(serial, ["shell", "uiautomator", "dump", "/sdcard/rs.xml"], 60)
    return adb(serial, ["shell", "cat", "/sdcard/rs.xml"], 60).stdout


def swipe(serial, y1, y2, d):
    adb(serial, ["shell", "input", "swipe", "360", str(y1), "360", str(y2), str(d)])


def parse_rows(xml):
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
            continue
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
        swipe(serial, 480, 1300, 150)
    time.sleep(1.2)


def find_author(serial, author, steps=30):
    """Sube al inicio y baja paso a paso hasta hallar la fila del autor."""
    to_top(serial)
    for _ in range(steps):
        for r in parse_rows(dump(serial)):
            if author in r["author"]:
                return r
        swipe(serial, 1300, 520, 650)
        time.sleep(1.0)
    return None


def settle_row(serial, author, row, tries=3):
    """Asegura que la fila NO quede pegada al borde inferior: su boton Reply vive
    DEBAJO de la fila y quedaria fuera de pantalla -> NOBTN. Sube y RELEE la
    pantalla actual (no vuelve a subir al inicio, que la dejaria igual)."""
    used = 0
    while row["y"] is not None and row["y"] > BOTTOM_EDGE and used < tries:
        before = row["y"]
        swipe(serial, 1300, 900, 400)
        time.sleep(1.5)
        cur = None
        for r in parse_rows(dump(serial)):
            if author in r["author"]:
                cur = r
        if cur is None or cur["y"] == before:
            break        # no se pudo subir mas (la lista ya esta en su fondo)
        row = cur
        used += 1
    if used:
        print("fila subida (estaba al borde inferior): y=%s" % row["y"], flush=True)
    return row


def main():
    ap = argparse.ArgumentParser(description="Responde comentarios de TikTok (adb) en lote.")
    ap.add_argument("serial")
    ap.add_argument("tsv", help="archivo con lineas  autor<TAB>texto")
    ap.add_argument("--dry-run", action="store_true",
                    help="solo localiza la fila y muestra fila + boton Reply; no toca la cuenta")
    ap.add_argument("--reply-one", default=None,
                    help="ruta a reply_one.sh (por defecto, junto a este script)")
    ap.add_argument("--min-pause", type=float, default=30.0)
    ap.add_argument("--max-pause", type=float, default=110.0)
    args = ap.parse_args()

    here = os.path.dirname(os.path.abspath(__file__))
    reply_one = args.reply_one or os.path.join(here, "reply_one.sh")

    items = []
    with open(args.tsv, encoding="utf-8") as fh:
        for line in fh:
            line = line.rstrip("\n")
            if not line.strip():
                continue
            parts = line.split("\t", 1)
            items.append((parts[0], parts[1] if len(parts) > 1 else ""))
    if not items:
        print("TSV vacio", file=sys.stderr)
        return 1

    if not args.dry_run:
        # Ritmo humano: el IME helper se pone UNA vez por lote (reply_one.sh lo respeta
        # con SKIP_IME=1). Antes de abrir cualquier cuadro.
        adb(args.serial, ["shell", "ime", "set", ADB_IME])
        time.sleep(2)

    results = []
    total = len(items)
    for i, (author, text) in enumerate(items, 1):
        print("########## [%s] (%d/%d)" % (author, i, total), flush=True)

        row = find_author(args.serial, author)
        if row is None:
            print("NO ENCONTRADO (revisa el nombre real en un dump): [%s]" % author, flush=True)
            results.append((author, "NO ENCONTRADO"))
            continue

        row = settle_row(args.serial, author, row)

        if args.dry_run:
            btn = row["btn"]
            print("fila   : y=%s  estado=%s  autor=%r  comentario=%r"
                  % (row["y"], row["state"], row["author"], row["comment"]), flush=True)
            print("boton  : %s" % (("tap %d,%d" % btn) if btn else "NO VISIBLE (fuera de pantalla)"),
                  flush=True)
            print("DRY-RUN: nada pulsado ni escrito", flush=True)
            results.append((author, "DRY-RUN"))
            continue

        env = dict(os.environ, SKIP_IME="1")      # el IME ya quedo puesto una vez
        r = subprocess.run(["sh", reply_one, args.serial, author, text],
                           capture_output=True, text=True,
                           stdin=subprocess.DEVNULL, timeout=180, env=env)
        out = (r.stdout or "").strip()
        print(out, flush=True)
        if "ENVIADO" in out:
            res = "ENVIADO"
        elif "NOBTN" in out:
            res = "NOBTN"
        elif "NO ENVIADO" in out:
            res = "NO ENVIADO"
        elif "NOFOUND" in out:
            res = "NO ENCONTRADO"
        else:
            res = "?"
        results.append((author, res))
        if res != "ENVIADO":
            print("  (NOBTN -> subir la fila; NO ENVIADO -> reintenta sin el emoji)", flush=True)

        if i < total:
            pause = random.uniform(180, 330) if i % 8 == 0 else random.uniform(args.min_pause, args.max_pause)
            print("    pausa %.0fs" % pause, flush=True)
            time.sleep(pause)

    if not args.dry_run:
        # Regresar el teclado de Samsung al terminar el lote.
        adb(args.serial, ["shell", "ime", "set", SAMSUNG_IME])
        print("== teclado de Samsung restaurado", flush=True)

    print("\n== RESULTADO (%d autores)" % total)
    for author, res in results:
        print("  %-14s %s" % (res, author))
    envio = sum(1 for _, r in results if r == "ENVIADO")
    print("== ENVIADO %d | NO ENCONTRADO %d | NOBTN %d | otros %d"
          % (envio,
             sum(1 for _, r in results if r == "NO ENCONTRADO"),
             sum(1 for _, r in results if r == "NOBTN"),
             sum(1 for _, r in results if r not in ("ENVIADO", "NO ENCONTRADO", "NOBTN"))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
