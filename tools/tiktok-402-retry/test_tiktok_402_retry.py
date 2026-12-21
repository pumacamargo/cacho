#!/usr/bin/env python3
"""Pruebas de `tiktok_402_retry.py` (sin tocar producción: ledger sintético + shims).

Corre cada caso como subproceso con su propio entorno, así se prueba el script tal cual lo
invocará el cron. Los textos de error son REALES (ledger/errors.log de tiktok_jr y la regla de
captcha de Cacho).

El shim de `hermes` imita lo que hace `hermes cron run`: abre una ejecución NUEVA en el ledger
(que es lo que el script usa para confirmar que el reintento arrancó de verdad).

Uso:  python3 test_tiktok_402_retry.py
"""
from __future__ import annotations

import json
import os
import sqlite3
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
SCRIPT = HERE / "tiktok_402_retry.py"
TZ = ZoneInfo("Asia/Tokyo")
WAIT = "4"  # TIKTOK_RETRY_WAIT_S: ventana de confirmación corta para las pruebas

FAIL = 0


def check(name: str, ok: bool, detail: str = "") -> None:
    global FAIL
    print(f"  {'PASS' if ok else 'FAIL'}  {name}" + (f"  → {detail}" if detail and not ok else ""))
    if not ok:
        FAIL += 1


# ------------------------------------------------------------------ textos REALES

E_402_LEDGER = ("RuntimeError: HTTP 402: Insufficient credits. Add more using "
                "https://openrouter.ai/settings/credits")
E_402_OPENROUTER = ("openai.APIStatusError: Error code: 402 - {'error': {'message': 'This request "
                    "requires more credits, or fewer max_tokens. You requested up to 131072 tokens, "
                    "but can only afford 22481.', 'code': 402, 'metadata': "
                    "{'limit_source': 'openrouter_credits'}}}")
E_CAPTCHA_SLIDER = "TikTok: modal «Drag the slider to fit the puzzle» sobre el perfil; captcha: true"
E_CAPTCHA_SECCHECK = "Security Check — «Drag the puzzle piece into place»"
E_CAPTCHA_LOGIN = 'title: "Log in | TikTok" · texto que dispara la guarda (認証)'
E_429 = "openai.RateLimitError: Error code: 429 - rate limit exceeded, please retry"
E_500 = "openai.InternalServerError: Error code: 500 - Internal server error"
E_TIMEOUT = "httpx.ConnectTimeout: timed out while connecting to openrouter.ai"
E_RESET = "httpx.ReadError: Connection reset by peer"
E_AUTH = "openai.AuthenticationError: Error code: 401 - invalid api key"
E_MODEL = "Error: The model `gpt-5-ultra` does not exist"
E_CANCELLED = ("RuntimeError: RuntimeError: Cron job 'Carrusel diario' was stopped: "
               "cancelled on request (hermes cron cancel)")

CASES_RETRY = [("402 (ledger real)", E_402_LEDGER), ("402 (openrouter real)", E_402_OPENROUTER),
               ("429 rate limit", E_429), ("500 server error", E_500),
               ("timeout de red", E_TIMEOUT), ("connection reset", E_RESET)]
CASES_FINAL = [("captcha slider", E_CAPTCHA_SLIDER), ("security check", E_CAPTCHA_SECCHECK),
               ("login wall 認証", E_CAPTCHA_LOGIN), ("auth 401", E_AUTH),
               ("modelo inexistente", E_MODEL), ("cancelado a petición", E_CANCELLED)]

SCHEMA = """CREATE TABLE executions (id TEXT PRIMARY KEY, job_id TEXT NOT NULL, source TEXT NOT NULL,
    process_id TEXT NOT NULL, pid INTEGER NOT NULL, process_started_at INTEGER, status TEXT NOT NULL,
    handoff_pending INTEGER NOT NULL DEFAULT 0, handoff_started_at REAL, claimed_at TEXT NOT NULL,
    started_at TEXT, finished_at TEXT, error TEXT, delivery_outcome TEXT, scheduled_instant TEXT,
    progress_at TEXT)"""

# ------------------------------------------------------------------ utilidades


def classify_direct(text: str):
    """Clasifica con el módulo del script (mismo criterio), sin subproceso."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("_r", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.classify(text), mod._CANON.classify_agent_error(text) if mod._CANON else "n/a"


def make_env(tmp: Path, rows: list[dict], shim: str = "ok") -> dict:
    """Ledger sintético con el esquema real + shims de `hermes` y de Telegram."""
    db = tmp / "executions.db"
    con = sqlite3.connect(db)
    con.execute(SCHEMA)
    for i, r in enumerate(rows):
        con.execute("INSERT INTO executions (id,job_id,source,process_id,pid,status,claimed_at,error)"
                    " VALUES (?,?,?,?,?,?,?,?)",
                    (r.get("id", f"exec{i}"), r["job_id"], "direct", "p", 1, r["status"],
                     r["claimed_at"], r.get("error")))
    con.commit()
    con.close()

    (tmp / "launches.log").write_text("")
    (tmp / "tg.log").write_text("")

    # Shim de `hermes`: registra la invocación y (modo ok) abre una ejecución nueva, como el real.
    hermes = tmp / "hermes"
    hermes.write_text(
        '#!/usr/bin/env python3\n'
        'import datetime, sqlite3, sys, uuid\n'
        f'open("{tmp}/launches.log","a").write(" ".join(sys.argv[1:])+"\\n")\n'
        f'if "{shim}" == "ok":\n'
        f'    con = sqlite3.connect("{db}")\n'
        '    con.execute("INSERT INTO executions (id,job_id,source,process_id,pid,status,claimed_at)'
        ' VALUES (?,?,?,?,?,?,?)", (uuid.uuid4().hex, sys.argv[-1], "direct", "p", 1, "running",'
        ' datetime.datetime.now().astimezone().isoformat()))\n'
        '    con.commit(); con.close()\n'
        '    print("Triggered job:", sys.argv[-1])\n'
        '    print("  Ran now: succeeded.")\n'
        'else:\n'
        '    print("boom", file=sys.stderr); sys.exit(1)\n')
    hermes.chmod(0o755)

    tg = tmp / "tg.py"
    tg.write_text('import json,sys\n'
                  f'open("{tmp}/tg.log","a").write(json.dumps(sys.argv[1])+"\\n")\n'
                  'print("ok: True | message_id: 1")\n')

    env = dict(os.environ)
    env.update({
        "TIKTOK_RETRY_LEDGER": str(db),
        "TIKTOK_RETRY_STATE": str(tmp / "state.json"),
        "TIKTOK_RETRY_LOCK": str(tmp / "state.lock"),
        "TIKTOK_RETRY_HERMES_BIN": str(hermes),
        "TIKTOK_RETRY_TG_SEND": str(tg),
        "TIKTOK_RETRY_WAIT_S": WAIT,
    })
    return env


def run(env: dict, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(SCRIPT), *args], capture_output=True, text=True, env=env)


def claimed(offset_hours: int = 0) -> str:
    """claimed_at en +01:00 (formato real del ledger) para una hora JST de hoy."""
    now_jst = datetime.now(TZ)
    target = (now_jst + timedelta(hours=offset_hours)).replace(minute=5, second=0, microsecond=0)
    return target.astimezone(ZoneInfo("Europe/Berlin")).isoformat()


def launches(tmp: Path) -> list[str]:
    return [l for l in (tmp / "launches.log").read_text().splitlines() if l.strip()]


def tgs(tmp: Path) -> list[str]:
    """Mensajes de Telegram enviados (una entrada por mensaje, ya decodificada)."""
    return [json.loads(l) for l in (tmp / "tg.log").read_text().splitlines() if l.strip()]


def job(job_id="099091d255e9", status="failed", error=E_402_LEDGER, off=0):
    return {"job_id": job_id, "status": status, "error": error, "claimed_at": claimed(off)}


def retry_rows(tmp: Path, job_id: str) -> list[tuple]:
    con = sqlite3.connect(tmp / "executions.db")
    out = list(con.execute("SELECT status, claimed_at FROM executions WHERE job_id=? AND id<>'exec0'",
                           (job_id,)))
    con.close()
    return out

# ------------------------------------------------------------------ pruebas


def test_classifier() -> None:
    print("\n[1] Clasificador (textos REALES)")
    for label, text in CASES_RETRY:
        (ok, reason, _), canon = classify_direct(text)
        check(f"reintentable · {label} (canónico={canon}, motivo={reason})", ok)
    for label, text in CASES_FINAL:
        (ok, reason, _), canon = classify_direct(text)
        check(f"NO reintentable · {label} (canónico={canon}, motivo={reason})", not ok)


def test_silence_ok_day() -> None:
    print("\n[2] Día sin fallos → SILENCIO")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="completed", error=None),
                             job("b5b2ff60955b", "completed", None)])
        r = run(env)
        check("rc=0", r.returncode == 0, r.stderr)
        check("stdout vacío", r.stdout.strip() == "", repr(r.stdout[:200]))
        check("sin lanzamientos", launches(tmp) == [])
        check("sin Telegram", tgs(tmp) == [])


def test_silence_captcha() -> None:
    print("\n[3] Día con CAPTCHA (final) → no reintenta y calla")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="failed", error=E_CAPTCHA_SLIDER)])
        r = run(env)
        check("rc=0", r.returncode == 0, r.stderr)
        check("stdout vacío", r.stdout.strip() == "", repr(r.stdout[:200]))
        check("sin lanzamientos", launches(tmp) == [])
        check("sin Telegram", tgs(tmp) == [])


def test_silence_running() -> None:
    print("\n[4] Job EN VUELO hoy → no se toca")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="running", error=None)])
        r = run(env)
        check("stdout vacío", r.stdout.strip() == "", repr(r.stdout[:200]))
        check("sin lanzamientos", launches(tmp) == [])


def test_402_retries_once() -> None:
    print("\n[5] Día con 402 → relanza UNA vez + avisa; segundo tick NO duplica")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="failed", error=E_402_LEDGER)])
        r1 = run(env)
        check("rc=0", r1.returncode == 0, r1.stderr)
        check("1 lanzamiento", len(launches(tmp)) == 1, str(launches(tmp)))
        check("comando correcto", launches(tmp)[0] == "-p tiktok_jr cron run 099091d255e9",
              str(launches(tmp)))
        check("confirma ejecución nueva en el ledger", len(retry_rows(tmp, "099091d255e9")) == 1,
              str(retry_rows(tmp, "099091d255e9")))
        check("el log del reintento queda DENTRO del temporal (hermético)",
              bool(list((tmp / "output" / "099091d255e9").glob("retry-*.log"))),
              str(list(tmp.rglob("retry-*.log"))))
        check("1 aviso Telegram", len(tgs(tmp)) == 1, str(len(tgs(tmp))))
        check("aviso dice reintento", "reintento único" in (tgs(tmp) or [""])[0])
        check("aviso trae motivo", "provider_quota_limit" in (tgs(tmp) or [""])[0])
        check("aviso confirma arranque", "ejecución" in (tgs(tmp) or [""])[0])
        check("stdout trae recibo", "reintento único" in r1.stdout)

        r2 = run(env)
        check("2º tick silencioso", r2.stdout.strip() == "" and r2.returncode == 0, repr(r2.stdout[:200]))
        check("sigue habiendo 1 lanzamiento", len(launches(tmp)) == 1, str(launches(tmp)))
        check("sigue habiendo 1 aviso", len(tgs(tmp)) == 1)


def test_transient_retries() -> None:
    print("\n[6] Error transitorio (timeout) → relanza")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="failed", error=E_TIMEOUT)])
        run(env)
        check("1 lanzamiento", len(launches(tmp)) == 1, str(launches(tmp)))
        check("1 aviso", len(tgs(tmp)) == 1)


def test_two_jobs_same_day() -> None:
    print("\n[7] Dos jobs fallidos el mismo día → un reintento por cada uno")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job("099091d255e9", "failed", E_402_LEDGER),
                             job("b5b2ff60955b", "failed", E_500)])
        run(env)
        check("2 lanzamientos", len(launches(tmp)) == 2, str(launches(tmp)))
        check("los dos jobs", sorted(l.split()[-1] for l in launches(tmp)) ==
              ["099091d255e9", "b5b2ff60955b"], str(launches(tmp)))


def test_launch_failure_alerts() -> None:
    print("\n[8] El relanzamiento NO arranca → avisa (y no lo repite)")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="failed", error=E_402_LEDGER)], shim="fail")
        r = run(env)
        check("intenta lanzar", len(launches(tmp)) == 1, str(launches(tmp)))
        check("avisa del fallo", "NO arrancó" in r.stdout, repr(r.stdout[:200]))
        check("1 aviso Telegram", len(tgs(tmp)) == 1, str(len(tgs(tmp))))
        check("el aviso dice que no arrancó", "NO arrancó" in (tgs(tmp) or [""])[0])
        run(env)
        check("no lo reintenta otra vez", len(launches(tmp)) == 1, str(launches(tmp)))


def test_old_failure_not_retried() -> None:
    print("\n[9] Fallo de AYER → no se toca hoy")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        yesterday = (datetime.now(TZ) - timedelta(days=1)).replace(hour=10, minute=0).isoformat()
        env = make_env(tmp, [{"job_id": "099091d255e9", "status": "failed",
                              "error": E_402_LEDGER, "claimed_at": yesterday}])
        r = run(env)
        check("stdout vacío", r.stdout.strip() == "", repr(r.stdout[:200]))
        check("sin lanzamientos", launches(tmp) == [])


def test_dry_run() -> None:
    print("\n[10] --dry-run no lanza ni marca")
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        env = make_env(tmp, [job(status="failed", error=E_402_LEDGER)])
        r = run(env, "--dry-run")
        check("no lanza", launches(tmp) == [])
        check("no manda", tgs(tmp) == [])
        check("no marca estado", not (tmp / "state.json").exists())
        check("reporta en stdout", "[dry-run]" in r.stdout, repr(r.stdout[:200]))


if __name__ == "__main__":
    test_classifier()
    test_silence_ok_day()
    test_silence_captcha()
    test_silence_running()
    test_402_retries_once()
    test_transient_retries()
    test_two_jobs_same_day()
    test_launch_failure_alerts()
    test_old_failure_not_retried()
    test_dry_run()
    print(f"\n{'TODO OK' if FAIL == 0 else f'{FAIL} FALLOS'}")
    raise SystemExit(1 if FAIL else 0)
