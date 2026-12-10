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
import json
import os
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
UMBRAL_KIE_CREDITOS = 20.0    # créditos restantes de kie.ai por debajo: ALERTA
UMBRAL_ELEVEN_CHARS = 20000   # caracteres disponibles de ElevenLabs por debajo: ALERTA

DBS = glob.glob("/root/.hermes/profiles/*/state.db") + ["/root/.hermes/state.db"]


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


def main() -> int:
    datos = perfiles()
    gordos = archivos_gordos()
    ia = gasto_ia()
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
