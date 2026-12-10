#!/usr/bin/env python3
"""Vigilante de costo de IA.

Dos partes:
  1) El gasto de tokens de HERMES (todas las cuentas/perfiles), medido en sus DBs.
     Se compara contra la corrida anterior y avisa SOLO si algo empeoró.
  2) El gasto de IA que Hermes NO mide: ElevenLabs (voz) y kie.ai (imagen/video),
     leído del libro local `ia-gasto-ledger.jsonl` que llenan el pipeline de
     ttchop-server (vps-projects) y el muestreador de saldos. Este script es sin LLM:
     solo lee, suma y reporta. No cambia nada.

Uso:  costo-ia-check.py            (reporte normal)
      costo-ia-check.py --baseline (fija la línea base sin reportar deltas)
"""
from __future__ import annotations

import glob
import hashlib
import json
import os
import re
import sqlite3
import subprocess
import sys
import time

BASE = "/root/scripts/costo-ia-baseline.json"
# Libro del gasto de IA fuera de Hermes (ElevenLabs + kie.ai).
LEDGER_LOCAL = "/root/scripts/ia-gasto-ledger.jsonl"
LEDGER_REMOTE = "root@100.68.238.117:/root/scripts/ia-gasto-ledger.jsonl"
# Umbrales: si se cruzan, el reporte lo marca como ALERTA.
UMBRAL_COSTO_DIA = 6.0        # USD por día (ventana de 24 h)
UMBRAL_API_CALLS_DIA = 2500   # llamadas API por día
UMBRAL_ARCHIVO_KB = 60        # KB: página/skill que se pasó de tamaño
UMBRAL_SESION_MSGS = 200      # mensajes: sesión que se volvió gigante
UMBRAL_DISCO_PCT = 85         # % de uso de disco que ya avisa (el 2026-12-10 tronó al 80% con un render)

# Divergencias de skills ENTRE PERFILES ya conocidas y aceptadas (base 2026-12-10). Las copias por perfil
# existen porque los perfiles se clonaron en momentos distintos; en varias la diferencia es legítima o
# histórica. No se arreglan solas y no vale la pena listarlas cada semana: se cuentan, y el aviso queda
# reservado para las NUEVAS. Regla de aquí en adelante: **un skill se edita en UNA copia canónica y se
# copia a los demás perfiles** (ver operations/mapa-documentacion.md).
DIVERGENCIAS_CONOCIDAS = {
    "autonomous-ai-agents/computer-use",
    "autonomous-ai-agents/hermes-agent",
    "creative/songwriting-and-ai-music",
    "research/git-backed-knowledge-wiki",
    "software-development/hermes-agent-skill-authoring",
    "software-development/test-driven-development",
    "ttchop-content-ops",
    "ttchop-producer-ops",
    "ttchop-server-ops",
    "ttchop-webapp-development",
    "ttchop/ttchop-hosting-dashboards",
}
UMBRAL_KIE_CREDITOS = 20.0    # créditos restantes de kie.ai por debajo: ALERTA
UMBRAL_ELEVEN_CHARS = 20000   # caracteres disponibles de ElevenLabs por debajo: ALERTA

DBS = glob.glob("/root/.hermes/profiles/*/state.db") + ["/root/.hermes/state.db"]
# Los perfiles tienen COPIAS de los skills (no enlaces): un mantenimiento en una sola copia deja a los
# agentes con versiones distintas sin que nadie se entere. Aquí se compara el contenido y se avisa.
SKILLS_RAIZ = "/root/.hermes/profiles"
# Directorios que Hermes NO carga como skills (espejo de agent.skill_utils.EXCLUDED_SKILL_DIRS):
# sin esto, `skills/.archive/` (skills retirados por el curador) metería ruido en cada corrida.
DIRS_EXCLUIDOS = frozenset((
    "node_modules", "__pycache__", ".git", ".github", ".venv", "venv", "site-packages",
    ".archive", ".curator_backups", ".hub", ".locks", ".mypy_cache", ".nox",
    ".pytest_cache", ".ruff_cache", ".tox",
))


def skills_divergentes() -> list[str]:
    """Skills que viven en >1 perfil con copias que NO coinciden (por CONTENIDO, no por fecha).

    Devuelve una línea por skill divergente, agrupando los perfiles cuya copia es idéntica:
    `categoria/skill: (p1,p2) | (p3)` → p1 y p2 coinciden entre sí, p3 difiere. Sin divergencias: [].
    """
    perfiles = sorted(d for d in os.listdir(SKILLS_RAIZ)
                      if os.path.isdir(os.path.join(SKILLS_RAIZ, d, "skills")))
    por_skill: dict[str, dict[str, str]] = {}
    for p in perfiles:
        raiz = os.path.join(SKILLS_RAIZ, p, "skills")
        for dp, dirs, ficheros in os.walk(raiz):
            dirs[:] = [d for d in dirs if d not in DIRS_EXCLUIDOS]  # no bajar a .archive, __pycache__, etc.
            if "SKILL.md" not in ficheros:
                continue
            rel = os.path.relpath(dp, raiz)
            h = hashlib.sha256()
            for f in sorted(os.path.join(dp2, x) for dp2, _, xs in os.walk(dp) for x in xs
                            if not any(part in DIRS_EXCLUIDOS for part in os.path.relpath(
                                os.path.join(dp2, x), dp).split(os.sep))):
                h.update(os.path.relpath(f, dp).encode())
                h.update(b"\0")
                with open(f, "rb") as fh:
                    h.update(fh.read())
                h.update(b"\0")
            por_skill.setdefault(rel, {})[p] = h.hexdigest()

    lineas = []
    for rel in sorted(por_skill):
        copias = por_skill[rel]
        if len(copias) < 2:
            continue
        grupos: dict[str, list[str]] = {}
        for perfil, huella in copias.items():
            grupos.setdefault(huella, []).append(perfil)
        if len(grupos) > 1:  # más de un contenido distinto: divergen
            lineas.append(rel + ": " + " | ".join(
                "(" + ",".join(sorted(g)) + ")" for _, g in sorted(grupos.items())))
    return lineas


def perfiles() -> dict:
    """Gasto/tokens/llamadas por perfil (all-time) y por día en la ventana de 24 h."""
    total = {"costo": 0.0, "api_calls": 0, "input": 0, "cache": 0}
    por_perfil: dict[str, dict] = {}
    ahora = time.time()
    ventana = {"costo": 0.0, "api_calls": 0, "sesiones": 0}
    sesiones_grandes = []

    for db in DBS:
        if not os.path.exists(db):
            continue
        nombre = "default" if "/profiles/" not in db else db.split("/profiles/")[1].split("/")[0]
        try:
            con = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
            filas = con.execute(
                "select started_at, title, message_count, api_call_count, input_tokens, "
                "cache_read_tokens, estimated_cost_usd, actual_cost_usd from sessions"
            ).fetchall()
            con.close()
        except Exception as e:  # DB ocupada o corrupta: no reventar el reporte
            print(f"(aviso: no pude leer {nombre}: {e})")
            continue

        p = {"costo": 0.0, "api_calls": 0, "input": 0, "cache": 0, "sesiones": 0}
        for ts, titulo, msgs, calls, inp, cache, ec, ac in filas:
            costo = (ec or 0) or (ac or 0) or 0
            p["costo"] += costo
            p["api_calls"] += calls or 0
            p["input"] += inp or 0
            p["cache"] += cache or 0
            p["sesiones"] += 1
            for k in ("costo", "api_calls", "input", "cache"):
                total[k] += p[k] if k in ("costo", "api_calls", "input", "cache") else 0
            try:
                edad = ahora - float(ts)
            except (TypeError, ValueError):
                edad = 1e9
            if edad <= 86400:
                ventana["costo"] += costo
                ventana["api_calls"] += calls or 0
                ventana["sesiones"] += 1
            if (msgs or 0) >= UMBRAL_SESION_MSGS:
                sesiones_grandes.append((msgs or 0, nombre, str(titulo or "")[:60]))
        por_perfil[nombre] = p

    # El acumulado por perfil ya quedó sumado; recalculo el total de forma explícita.
    total = {
        "costo": sum(v["costo"] for v in por_perfil.values()),
        "api_calls": sum(v["api_calls"] for v in por_perfil.values()),
        "input": sum(v["input"] for v in por_perfil.values()),
        "cache": sum(v["cache"] for v in por_perfil.values()),
    }
    return {"total": total, "por_perfil": por_perfil, "ventana24h": ventana,
            "sesiones_grandes": sorted(sesiones_grandes, reverse=True)[:5]}


def archivos_gordos() -> list[tuple[int, str]]:
    """Páginas del wiki y SKILL.md que pasaron del umbral (se leen caros).

    Se excluyen las bitácoras (`log.md` / `log-*.md`): son append-only **a propósito** y su costo ya se
    evita leyendo `log-resumen.md`. Avisar de ellas sería llorar lobo en cada corrida.
    """
    gordos = []
    for pat in ("/root/cacho/**/*.md", "/root/.hermes/skills/**/SKILL.md"):
        for f in glob.glob(pat, recursive=True):
            if "/.git/" in f:
                continue
            base = os.path.basename(f)
            if base == "log.md" or (base.startswith("log-") and base.endswith(".md")):
                continue
            # Si ya tiene índice hermano (`<nombre>.indice.md`), el costo de leerlo ya está mitigado:
            # no vale la pena avisar cada semana. Solo se avisa de lo que de verdad falta por partir.
            if os.path.exists(f[:-3] + ".indice.md"):
                continue
            kb = os.path.getsize(f) // 1024
            if kb >= UMBRAL_ARCHIVO_KB:
                gordos.append((kb, f))
    return sorted(gordos, reverse=True)[:8]


def _leer_ledger() -> tuple[list[dict], list[str]]:
    """Lee el libro local y, si se puede, el de vps-projects (el pipeline corre allí)."""
    lineas: list[dict] = []
    avisos: list[str] = []
    try:
        with open(LEDGER_LOCAL, encoding="utf-8") as fh:
            for ln in fh:
                if ln.strip():
                    lineas.append(json.loads(ln))
    except FileNotFoundError:
        pass
    except Exception as e:
        avisos.append(f"{LEDGER_LOCAL}: {e}")
    # El pipeline (ElevenLabs + kie.ai) corre en vps-projects; su libro se lee por ssh.
    host, _, ruta = LEDGER_REMOTE.partition(":")
    try:
        out = subprocess.run(
            ["ssh", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=no",
             "-o", "ConnectTimeout=6", host, "cat", ruta],
            capture_output=True, text=True, timeout=25,
        )
        if out.returncode == 0:
            for ln in out.stdout.splitlines():
                if ln.strip():
                    lineas.append(json.loads(ln))
        else:
            avisos.append(f"remoto {LEDGER_REMOTE}: exit {out.returncode}")
    except Exception as e:
        avisos.append(f"remoto {LEDGER_REMOTE}: {e}")
    return lineas, avisos


def gasto_ia() -> dict:
    """Suma el libro: ElevenLabs (USD real por character-cost) y kie.ai (créditos).

    kie.ai cobra en créditos y NO hay una tasa pública de crédito→USD en el repo, así
    que se reporta en créditos y el costo en USD queda `null` — se dice, no se inventa.
    """
    lineas, avisos = _leer_ledger()
    el = {"llamadas": 0, "caracteres": 0, "costo": 0.0, "sin_unidades": 0}
    kie_est: dict[str, float] = {}   # task_id -> créditos estimados por catálogo
    kie_real: dict[str, float] = {}  # task_id -> créditos reales (recordInfo)
    kie_sin_id = 0.0
    saldos = {"kie.ai": [], "elevenlabs": []}

    for l in lineas:
        serv = l.get("servicio")
        op = l.get("operacion")
        if serv == "elevenlabs" and op == "tts":
            el["llamadas"] += 1
            u = l.get("unidades")
            if u is None:
                el["sin_unidades"] += 1
            else:
                el["caracteres"] += u
            el["costo"] += l.get("costo_usd") or 0
        elif serv == "kie.ai" and op == "imagen":
            tid = l.get("task_id")
            if tid:
                kie_est[tid] = max(kie_est.get(tid, 0), l.get("unidades") or 0)
            else:
                kie_sin_id += l.get("unidades") or 0
        elif serv == "kie.ai" and op == "confirmacion":
            rid = l.get("task_id")
            if rid:
                kie_real[rid] = l.get("unidades") or 0
        elif serv in saldos and op == "saldo":
            saldos[serv].append((l.get("ts"), l.get("unidades"), l.get("unidad"),
                                 l.get("caracteres_disponibles")))

    # Preferimos el número REAL (recordInfo) sobre el estimado del catálogo, por task_id.
    kie_creditos = sum(kie_real.values())
    kie_medidas = len(kie_real)
    for tid, creditos in kie_est.items():
        if tid not in kie_real:  # sin confirmación todavía: usamos la estimación
            kie_creditos += creditos

    def ultimo(serv):
        filas = sorted(saldos[serv], key=lambda x: str(x[0]))
        return filas[-1] if filas else None

    return {
        "avisos": avisos,
        "lineas": len(lineas),
        "elevenlabs": el,
        "kie": {"creditos": kie_creditos, "tareas_medidas": kie_medidas,
                "tareas_estimadas": len([t for t in kie_est if t not in kie_real]),
                "creditos_sin_id": kie_sin_id},
        "kie_saldo": ultimo("kie.ai"),
        "el_saldo": ultimo("elevenlabs"),
    }


def disco_lleno() -> list[str]:
    """Sistemas de archivos por encima del umbral (aviso).

    Por qué: el 2026-12-10 un render de `ttchop_robot2` chocó con `No space left on device` y se veía
    «intermitente» — el disco estaba al 80% y el temporal del render lo empujaba al límite. El aviso tiene
    que llegar **antes** de eso, no cuando ya truena.
    """
    avisos = []
    try:
        salida = subprocess.run(["df", "-P", "-x", "tmpfs", "-x", "devtmpfs"],
                                capture_output=True, text=True, timeout=30).stdout
    except Exception:
        return avisos
    vistos = set()   # un dispositivo puede estar montado muchas veces (las capas de Docker repiten /dev/sda3)
    for linea in salida.splitlines()[1:]:
        partes = linea.split()
        if len(partes) < 6:
            continue
        dispositivo, uso, punto = partes[0], partes[4], partes[5]
        if not dispositivo.startswith("/dev/"):   # overlay/tmpfs/none no son discos propios
            continue
        try:
            pct = int(uso.rstrip("%"))
        except ValueError:
            continue
        if dispositivo in vistos:
            continue
        vistos.add(dispositivo)
        if pct >= UMBRAL_DISCO_PCT:
            avisos.append(f"{punto} al {pct}% ({partes[3]} libres de {partes[1]})")
    return avisos


def indices_atrasados() -> list[str]:
    """Índices derivados que quedaron atrás de su fuente (aviso, no se arregla solo).

    Los índices se **regeneran** tras editar lo indexado, nunca a mano — pero nada lo obliga, así que se
    atrasan en silencio. Aquí solo se detecta.
    """
    avisos = []
    pares = [
        ("/root/cacho/log.md", "/root/cacho/log-resumen.md", r"^## "),
        ("/root/cacho/operations/recrear-video-creadores-edits.md",
         "/root/cacho/operations/recrear-video-creadores-edits.indice.md", r"^## "),
    ]
    for fuente, indice, patron in pares:
        if not (os.path.exists(fuente) and os.path.exists(indice)):
            continue
        n = len(re.findall(patron, open(fuente, encoding="utf-8", errors="ignore").read(), re.M))
        txt = open(indice, encoding="utf-8", errors="ignore").read()
        m = re.search(r"(\d+)\s+entradas", txt)
        if not m:
            continue
        declaradas = int(m.group(1))
        if n - declaradas > 2:
            avisos.append(f"{os.path.basename(indice)}: declara {declaradas} entradas, la fuente tiene {n} "
                          f"→ regenéralo con scripts/indice-md.py")
    return avisos


def main() -> int:
    datos = perfiles()
    gordos = archivos_gordos()
    ia = gasto_ia()
    div = skills_divergentes()
    div_nuevas = [l for l in div if l.split(":", 1)[0].strip() not in DIVERGENCIAS_CONOCIDAS]
    idx_atras = indices_atrasados()
    discos = disco_lleno()
    base = None
    if os.path.exists(BASE):
        try:
            base = json.load(open(BASE, encoding="utf-8"))
        except Exception:
            base = None

    t = datos["total"]
    v = datos["ventana24h"]
    alertas = []

    if v["costo"] > UMBRAL_COSTO_DIA:
        alertas.append(f"gasto de las últimas 24h = ${v['costo']:.2f} (umbral ${UMBRAL_COSTO_DIA:.2f})")
    if v["api_calls"] > UMBRAL_API_CALLS_DIA:
        alertas.append(f"llamadas API en 24h = {v['api_calls']:,} (umbral {UMBRAL_API_CALLS_DIA:,})")
    if gordos:
        alertas.append(f"{len(gordos)} archivo(s) pasados de {UMBRAL_ARCHIVO_KB}KB "
                       f"(el mayor: {gordos[0][1]} = {gordos[0][0]}KB)")
    if datos["sesiones_grandes"]:
        alertas.append(f"{len(datos['sesiones_grandes'])} sesión(es) con ≥{UMBRAL_SESION_MSGS} mensajes")
    if div_nuevas:
        alertas.append(f"{len(div_nuevas)} skill(s) con copias divergentes NUEVAS entre perfiles")
    for a in idx_atras:
        alertas.append(f"índice atrasado — {a}")
    for d in discos:
        alertas.append(f"disco — {d}")

    # Alertas del libro de IA (ElevenLabs + kie.ai).
    if ia["kie_saldo"] and (ia["kie_saldo"][1] or 0) < UMBRAL_KIE_CREDITOS:
        alertas.append(f"créditos restantes de kie.ai = {ia['kie_saldo'][1]} "
                       f"(umbral {UMBRAL_KIE_CREDITOS})")
    if ia["el_saldo"] and (ia["el_saldo"][3] or 0) < UMBRAL_ELEVEN_CHARS:
        alertas.append(f"caracteres disponibles de ElevenLabs = {ia['el_saldo'][3]} "
                       f"(umbral {UMBRAL_ELEVEN_CHARS})")

    if "--baseline" in sys.argv:
        json.dump({"ts": time.time(), "total": t, "ventana24h": v}, open(BASE, "w", encoding="utf-8"))
        print(f"Línea base fijada: ${t['costo']:.2f} · {t['api_calls']:,} llamadas API")
        return 0

    print(f"COSTO IA — {time.strftime('%Y-%m-%d %H:%M')}")
    print(f"Total acumulado: ${t['costo']:.2f} · {t['api_calls']:,} llamadas API · "
          f"entrada {t['input']/1e6:.1f}M · caché {t['cache']/1e9:.2f}B")
    print(f"Últimas 24h: ${v['costo']:.2f} · {v['api_calls']:,} llamadas · {v['sesiones']} sesiones")
    if base:
        d = t["costo"] - base["total"]["costo"]
        dc = t["api_calls"] - base["total"]["api_calls"]
        print(f"Desde la corrida anterior: +${d:.2f} · +{dc:,} llamadas API")
    top = sorted(datos["por_perfil"].items(), key=lambda kv: -kv[1]["costo"])[:4]
    print("Top perfiles: " + " · ".join(f"{k} ${v2['costo']:.2f}" for k, v2 in top))

    # ── Gasto de IA fuera de Hermes (libro compartido) ──────────────────────────
    print()
    print(f"GASTO IA — ElevenLabs + kie.ai (libro: {ia['lineas']} línea(s))")
    el = ia["elevenlabs"]
    print(f"  ElevenLabs: {el['llamadas']} TTS · {el['caracteres']:,} caracteres · "
          f"${el['costo']:.4f} (character-cost × $0.08/1k)"
          + (f" · {el['sin_unidades']} sin cabecera" if el["sin_unidades"] else ""))
    kie = ia["kie"]
    print(f"  kie.ai: {kie['creditos']:.0f} créditos · {kie['tareas_medidas']} medidos (recordInfo) "
          f"+ {kie['tareas_estimadas']} estimados (catálogo)"
          + (f" + {kie['creditos_sin_id']:.0f} sin task_id" if kie["creditos_sin_id"] else "")
          + " · costo USD: no expuesto (kie.ai cobra en créditos)")
    if ia["kie_saldo"]:
        print(f"  saldo kie.ai: {ia['kie_saldo'][1]} créditos restantes ({ia['kie_saldo'][0]})")
    if ia["el_saldo"]:
        print(f"  saldo ElevenLabs: {ia['el_saldo'][1]:,} caracteres usados · "
              f"{ia['el_saldo'][3]:,} disponibles ({ia['el_saldo'][0]})")
    for aviso in ia["avisos"]:
        print(f"  (aviso: {aviso})")

    # ── Skills con copias divergentes entre perfiles (aviso, no se arregla solo) ─
    # Silencioso si todo coincide (patrón vigilante); una línea por skill si no.
    # Las divergencias ya conocidas (base 2026-12-10) no se listan: se cuentan. Solo las NUEVAS
    # se listan y alertan — si no, el aviso llora lobo cada semana con las mismas de siempre.
    if div:
        def _nombre(linea: str) -> str:
            return linea.split(":", 1)[0].strip()

        nuevas = [l for l in div if _nombre(l) not in DIVERGENCIAS_CONOCIDAS]
        conocidas = len(div) - len(nuevas)
        print()
        if nuevas:
            print(f"SKILLS DIVERGENTES NUEVAS ({len(nuevas)}) — revisa cuál copia quedó atrás:")
            for l in nuevas:
                print(f"  - {l}")
        if conocidas:
            print(f"(+{conocidas} divergencia(s) ya conocidas y aceptadas — ver "
                  f"operations/costo-tokens-ia.md)")

    print()
    if alertas:
        print("ALERTAS:")
        for a in alertas:
            print(f"  - {a}")
    else:
        print("Sin alertas: nada cruzó los umbrales.")

    json.dump({"ts": time.time(), "total": t, "ventana24h": v}, open(BASE, "w", encoding="utf-8"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
