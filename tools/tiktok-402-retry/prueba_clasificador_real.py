#!/usr/bin/env python3
"""Prueba sobre datos REALES (solo lectura): clasifica los errores que hay en el ledger
durable de tiktok_jr y el texto de captcha documentado en Cacho."""
from __future__ import annotations

import importlib.util
import sqlite3
from pathlib import Path

SCRIPT = Path("/root/cacho/tools/tiktok-402-retry/tiktok_402_retry.py")
LEDGER = "/root/.hermes/profiles/tiktok_jr/cron/executions.db"

spec = importlib.util.spec_from_file_location("_r", SCRIPT)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

print("=== errores REALES del ledger tiktok_jr (executions.db) ===")
con = sqlite3.connect(f"file:{LEDGER}?mode=ro", uri=True)
con.row_factory = sqlite3.Row
seen = set()
for r in con.execute("SELECT job_id, status, claimed_at, error FROM executions ORDER BY rowid"):
    err = r["error"]
    if not err:
        continue
    key = err[:60]
    if key in seen:
        continue
    seen.add(key)
    retry, reason, why = mod.classify(err)
    print(f"\n  job={r['job_id']} status={r['status']} claimed_at={r['claimed_at']}")
    print(f"  error : {err[:150]}")
    print(f"  → clasificador canónico : {mod._CANON.classify_agent_error(err)}")
    print(f"  → ¿REINTENTAR?          : {'SÍ' if retry else 'NO'}  (motivo={reason} · {why})")
con.close()

print("\n=== textos REALES de captcha/verificación (cacho:operations/tiktok-captcha-regla.md) ===")
for t in ["TikTok: modal «Drag the slider to fit the puzzle» sobre el perfil; cuadrícula vacía",
          "Security Check — «Drag the puzzle piece into place» (PDP abierto en el navegador)",
          'title: "Log in | TikTok" · el texto que dispara la guarda (認証) → captcha: true',
          "unusual traffic / verify to continue (japonés 「認証」「スライダー」)"]:
    retry, reason, why = mod.classify(t)
    print(f"\n  error : {t[:110]}")
    print(f"  → clasificador canónico : {mod._CANON.classify_agent_error(t)}")
    print(f"  → ¿REINTENTAR?          : {'SÍ' if retry else 'NO'}  (motivo={reason} · {why})")
