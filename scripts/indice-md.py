#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""indice-md.py — índice de un markdown grande: una línea por encabezado, con su
número de línea, para leer el archivo con `read_file offset=` en vez de entero.

Re-ejecutable: vuelve a generar el índice cuando el archivo cambie.

    indice-md.py <archivo.md> [--out SALIDA.md] [--max-level N]

Por defecto imprime el índice a stdout; con --out lo escribe en un archivo con
cabecera y nota de re-generación. Pensado para los archivos que se releen mucho
(log.md, operations/recrear-video-creadores-edits.md): el agente lee ESTE índice
(una línea por entrada) y luego abre sólo el tramo que necesita con offset.
"""
import argparse
import re
import sys

HEAD = re.compile(r"^(#{1,6})\s+(.*?)\s*$")


def build(path, max_level):
    lines = open(path, encoding="utf-8", errors="replace").read().splitlines()
    n = len(lines)
    heads = []
    fence = False
    for i, l in enumerate(lines, 1):
        if l.lstrip().startswith("```"):
            fence = not fence
            continue
        if fence:
            continue
        m = HEAD.match(l)
        if m and len(m.group(1)) <= max_level:
            heads.append((i, len(m.group(1)), m.group(2)))
    return lines, n, heads


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("path")
    ap.add_argument("--out")
    ap.add_argument("--max-level", type=int, default=2,
                    help="nivel máximo de encabezado a incluir (default 2 = ##)")
    a = ap.parse_args()

    lines, n, heads = build(a.path, a.max_level)
    total_bytes = len("\n".join(lines).encode("utf-8"))
    out = []
    out.append(f"# Índice de {a.path}")
    out.append("")
    out.append(f"{len(heads)} entradas · {n} líneas · {total_bytes // 1024} KB. "
               f"Cada línea es `L<n> · encabezado`; abrir el tramo con `read_file path=\"{a.path}\" offset=<n>`.")
    out.append("")
    # tamaño de cada sección (hasta el próximo encabezado)
    for k, (ln, lvl, txt) in enumerate(heads):
        end = heads[k + 1][0] - 1 if k + 1 < len(heads) else n
        body = "\n".join(lines[ln:end])
        kb = len(body.encode("utf-8")) // 1024
        pad = "  " * (lvl - 1)
        out.append(f"L{ln:<5} · {kb:>3}KB · {pad}{txt}")

    text = "\n".join(out) + "\n"
    if a.out:
        open(a.out, "w", encoding="utf-8").write(text)
        print(f"escrito {a.out} ({len(heads)} entradas)")
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main()
