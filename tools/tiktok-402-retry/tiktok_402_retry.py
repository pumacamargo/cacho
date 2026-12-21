#!/usr/bin/env python3
"""Reintento ÚNICO y fuera del agente de los jobs diarios de `tiktok_jr`.

Motivo (medido 2026-12-21): Hermes **no** reintenta a propósito un HTTP 402 — en
`bots/failure_reasons.py` la cuota (`provider_quota_limit`) queda FUERA de `AUTO_RETRYABLE`
(«never auto-retried — it can't be fixed by a retry and only burns quota»), y el fallback
tampoco dispara con cuota. Así que un tropiezo transitorio de saldo tumbaba la corrida entera
del día (`099091d255e9`, 04:50 → `HTTP 402: Insufficient credits`, sin reintento; minutos
después el mismo perfil respondía OK). Este script cubre ese hueco POR FUERA del turno.

Qué hace (patrón vigilante, cron `no_agent`):
  1. Lee el ÚLTIMO run de hoy (día JST) de cada job en el ledger durable
     `<perfil>/cron/executions.db`.
  2. Si ese run no falló → SILENCIO (stdout vacío, no manda nada).
  3. Si falló con cuota/402 o un error TRANSITORIO → lo relanza UNA vez
     (`hermes -p tiktok_jr cron run <job_id>`) y avisa por Telegram.
  4. Máximo UN reintento por job y por día (marca en `<perfil>/cron/tiktok-402-retries.json`
     ANTES de lanzar, bajo flock: dos ticks simultáneos no pueden duplicarlo).

El relanzamiento va DESPRENDIDO (`start_new_session=True`, salida a
`<perfil>/cron/output/<job_id>/retry-<fecha>.log`) porque `hermes cron run` es síncrono:
esperarlo bloquearía el vigilante los 20–50 min del job y el runner de scripts de cron mata
el árbol a los 3600 s. Tras lanzarlo se confirma en el ledger que el reintento abrió su
propia ejecución, y eso —no un `rc=0`— es lo que se reporta.

Criterio: el de `bots/failure_reasons.py` — reintentable = `AUTO_RETRYABLE` ∪
{`provider_quota_limit`}. Todo lo que un reintento NO arregla se deja en paz: captcha /
verificación de TikTok (regla dura de Arturo, `cacho:operations/tiktok-captcha-regla.md`),
auth/401/403, config faltante, contexto, modelo no soportado, cancelado por petición.

Un fallo NO reintentable también queda en silencio: el job ya avisó por su propio camino y
repetirlo sólo hace ruido.

Uso:
  tiktok_402_retry.py            # corrida normal (cron)
  tiktok_402_retry.py --dry-run  # no lanza, no manda, no marca; imprime lo que haría
  tiktok_402_retry.py --day 2026-12-21   # fuerza el día JST a mirar

Variables (para pruebas): TIKTOK_RETRY_HERMES_ROOT, TIKTOK_RETRY_LEDGER, TIKTOK_RETRY_STATE,
TIKTOK_RETRY_HERMES_BIN, TIKTOK_RETRY_TG_SEND, TIKTOK_RETRY_LOCK.
"""
from __future__ import annotations

import argparse
import fcntl
import importlib.util
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

# ---------------------------------------------------------------- configuración

HERMES_ROOT = Path(os.environ.get("TIKTOK_RETRY_HERMES_ROOT", "/root/.hermes"))
PROFILE = "tiktok_jr"
PROFILE_DIR = HERMES_ROOT / "profiles" / PROFILE

LEDGER = Path(os.environ.get("TIKTOK_RETRY_LEDGER", PROFILE_DIR / "cron" / "executions.db"))
STATE = Path(os.environ.get("TIKTOK_RETRY_STATE", PROFILE_DIR / "cron" / "tiktok-402-retries.json"))
LOCK = Path(os.environ.get("TIKTOK_RETRY_LOCK", str(STATE) + ".lock"))
TG_SEND = os.environ.get("TIKTOK_RETRY_TG_SEND", "/root/cacho/tools/kalodata-report/tg_send_text.py")
CLASSIFIER = HERMES_ROOT / "hermes-agent" / "bots" / "failure_reasons.py"

TZ = ZoneInfo("Asia/Tokyo")
KEEP_DAYS = 10  # poda del marcador

JOBS = {
    "b5b2ff60955b": "Carrusel diario (Totocha + Hamaca Azul)",
    "099091d255e9": "Responder comentarios Hamaca Azul (10am)",
}

# Un reintento NO arregla esto: captcha/verificación de TikTok, login wall, auth, config, modelo.
DENY_RE = re.compile(
    r"captcha|slider to fit|puzzle|unusual traffic|verify to continue|security check"
    r"|challenge_required|human verification|verification required|認証|スライダー"
    r"|log ?in \| tiktok|not logged in|login required"
    r"|authentication_error|invalid api key|unauthorized"
    r"|missing config|no llm provider configured|no access token"
    r"|context length|context_overflow|maximum context"
    r"|model_not_found|model .*(not found|does not exist)"
    r"|cancelled on request|stopped:",
    re.I,
)

# Texto transitorio que el clasificador canónico deja como `unknown` (no es un código de estado).
TRANSIENT_RE = re.compile(
    r"timed out|timeout|connection (?:reset|refused|closed|aborted|error)"
    r"|temporary failure|network is unreachable|temporarily unavailable"
    r"|remote end closed|eof occurred|broken pipe|read timed out"
    r"|runtime_offline|delivery_timeout",
    re.I,
)


def _load_canonical():
    """Carga `bots/failure_reasons.py` por ruta (sin ejecutar el paquete `bots`)."""
    try:
        spec = importlib.util.spec_from_file_location("_hermes_failure_reasons", CLASSIFIER)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module
    except Exception:  # noqa: BLE001 — mejor degradar que morir
        return None


_CANON = _load_canonical()

# Reintentable = AUTO_RETRYABLE ∪ {provider_quota_limit}; se deriva del módulo para no divergir.
if _CANON is not None:
    RETRYABLE_REASONS = set(_CANON.AUTO_RETRYABLE) | {_CANON.PROVIDER_QUOTA_LIMIT}
else:  # respaldo mínimo si el fuente de Hermes no está
    RETRYABLE_REASONS = {
        "provider_quota_limit", "provider_rate_limit", "provider_server_error",
        "runtime_offline", "delivery_timeout",
    }


def classify(text: str) -> tuple[bool, str, str]:
    """(reintentable, motivo, explicación) para el texto de error de un run fallido."""
    raw = (text or "").strip()
    if not raw:
        return False, "empty", "sin texto de error"
    if DENY_RE.search(raw):
        return False, "final", "captcha/verificación/auth/config: un reintento no lo arregla"
    reason = _CANON.classify_agent_error(raw) if _CANON is not None else "unknown"
    if reason in RETRYABLE_REASONS:
        return True, reason, "transitorio o cuota: un reintento sí puede arreglarlo"
    if TRANSIENT_RE.search(raw):
        return True, "transient_text", "texto transitorio (red/timeout)"
    return False, reason, "sin señal de transitoriedad"


# ---------------------------------------------------------------- lectura del ledger


def latest_run_today(job_id: str, today: str) -> dict | None:
    """El run MÁS RECIENTE de `job_id` cuyo día JST sea `today` (None si no hay)."""
    if not LEDGER.exists():
        return None
    con = sqlite3.connect(f"file:{LEDGER}?mode=ro", uri=True, timeout=10)
    con.row_factory = sqlite3.Row
    try:
        rows = [dict(r) for r in con.execute(
            "SELECT id, job_id, status, claimed_at, finished_at, error"
            " FROM executions WHERE job_id=? ORDER BY rowid DESC LIMIT 50",
            (job_id,),
        )]
    finally:
        con.close()

    best, best_at = None, None
    for row in rows:
        try:
            at = datetime.fromisoformat(row["claimed_at"])
        except (TypeError, ValueError):
            continue
        if at.tzinfo is None:
            at = at.replace(tzinfo=TZ)
        if at.astimezone(TZ).date().isoformat() != today:
            continue
        if best_at is None or at > best_at:
            best, best_at = row, at
    return best


# ---------------------------------------------------------------- estado (1/día)


def _load_state() -> dict:
    try:
        data = json.loads(STATE.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def _prune(state: dict, today: str) -> dict:
    cutoff = (datetime.fromisoformat(today) - timedelta(days=KEEP_DAYS)).date()
    keep = {}
    for key, val in state.items():
        day = key.split(":", 1)[0]
        try:
            if datetime.fromisoformat(day).date() >= cutoff:
                keep[key] = val
        except ValueError:
            continue
    return keep


# ---------------------------------------------------------------- acciones


def _hermes_bin() -> str:
    return os.environ.get("TIKTOK_RETRY_HERMES_BIN") or shutil.which("hermes") \
        or str(HERMES_ROOT / "hermes-agent" / ".hermes" / "bin" / "hermes")


def _notify(text: str) -> tuple[bool, str]:
    """Aviso por la Bot API; devuelve (ok, salida). Verifica `ok: true`."""
    result = subprocess.run(["python3", TG_SEND, text], capture_output=True, text=True, timeout=90)
    out = (result.stdout or "").strip()
    return ("ok: True" in out) and result.returncode == 0, out or (result.stderr or "").strip()


def _launch(job_id: str, previous_execution: str, today: str, wait_s: int | None = None) -> tuple[bool, str]:
    """Relanza el job DESPRENDIDO y confirma en el ledger que arrancó.

    `hermes cron run` es SÍNCRONO (espera a que el job termine): llamarlo normal bloquearía
    este vigilante los 20–50 min que dura el job — y como el runner de scripts de cron
    mata el árbol a los 3600 s, un job largo se llevaría por delante el propio reintento.
    Por eso se lanza con `start_new_session=True` y stdio a un log, y se sale de inmediato:
    verificado en vivo que el hijo desprendido sobrevive (queda con PPID 1 y su propia sesión).
    """
    wait_s = wait_s if wait_s is not None else int(os.environ.get("TIKTOK_RETRY_WAIT_S", "45"))
    # Colgar el log del propio ledger (no de PROFILE_DIR) mantiene la ruta real
    # (<perfil>/cron/output/<job_id>/) y hace hermética la prueba, que sustituye LEDGER
    # por un directorio temporal: sin esto los tests escriben en el perfil de producción.
    log_dir = LEDGER.parent / "output" / job_id
    log_dir.mkdir(parents=True, exist_ok=True)
    log = log_dir / f"retry-{today}.log"
    env = dict(os.environ)
    env["PATH"] = os.path.dirname(_hermes_bin()) + os.pathsep + env.get("PATH", "/usr/bin:/bin")
    with log.open("ab") as fh:
        fh.write(f"\n===== reintento {datetime.now(TZ).isoformat()} (por {previous_execution}) =====\n".encode())
        proc = subprocess.Popen(
            [_hermes_bin(), "-p", PROFILE, "cron", "run", job_id],
            stdin=subprocess.DEVNULL, stdout=fh, stderr=subprocess.STDOUT,
            start_new_session=True, cwd="/root", env=env,
        )

    # Confirmación real: el reintento abre su propia fila en el ledger durable.
    deadline = time.monotonic() + wait_s
    while time.monotonic() < deadline:
        run = latest_run_today(job_id, today)
        if run and run["id"] != previous_execution:
            return True, f"pid {proc.pid} · ejecución {run['id']} ({run['status']}) · log {log}"
        if proc.poll() is not None:
            return False, f"el CLI salió rc={proc.returncode} sin ejecución nueva · log {log}"
        time.sleep(2)
    return False, f"sin ejecución nueva en {wait_s}s (pid {proc.pid}) · log {log}"


def process(today: str | None = None, dry_run: bool = False) -> list[str]:
    today = today or datetime.now(TZ).date().isoformat()
    notices: list[str] = []

    STATE.parent.mkdir(parents=True, exist_ok=True)
    with LOCK.open("a+") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return []  # otra corrida en curso → silencio

        state = _prune(_load_state(), today)
        for job_id, name in JOBS.items():
            key = f"{today}:{job_id}"
            if key in state:
                continue  # ya se reintentó hoy: máximo uno por job y por día

            run = latest_run_today(job_id, today)
            if run is None or run.get("status") != "failed":
                continue  # sin fallo (o el job sigue corriendo) → nada que hacer

            retryable, reason, why = classify(run.get("error") or "")
            if not retryable:
                continue  # final (captcha/auth/config/modelo): no se reintenta, sin ruido

            when = ""
            try:
                when = datetime.fromisoformat(run["claimed_at"]).astimezone(TZ).strftime("%H:%M JST")
            except (TypeError, ValueError):
                pass

            if dry_run:
                notices.append(
                    f"[dry-run] reintentaría {name} ({job_id}) por {reason} — run {run['id']} de {when}"
                )
                continue

            # Marca ANTES de lanzar: un segundo tick no puede duplicar el reintento.
            state[key] = {
                "execution": run["id"],
                "reason": reason,
                "claimed_at": datetime.now(TZ).isoformat(),
            }
            STATE.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

            launched, detail = _launch(job_id, run["id"], today)
            head = "🔁 tiktok_jr · reintento único" if launched else "⚠️ tiktok_jr · NO arrancó el reintento"
            notice = (
                f"{head} ({today} JST)\n"
                f"· {name} — {job_id}\n"
                f"  fallo {when}: {reason} · {(run.get('error') or '')[:200]}\n"
                f"  {why}\n"
                f"  hermes -p {PROFILE} cron run {job_id} → {detail}"
            )
            sent, sent_out = _notify(notice)
            if not sent:
                notice += f"\n  (aviso Telegram FALLÓ: {sent_out[:200]})"
            notices.append(notice)

    return notices


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--day", help="día JST a mirar (AAAA-MM-DD); por defecto hoy")
    ap.add_argument("--dry-run", action="store_true", help="no lanza, no manda, no marca")
    args = ap.parse_args(argv)

    try:
        for line in process(today=args.day, dry_run=args.dry_run):
            print(line)
    except Exception as exc:  # noqa: BLE001 — dejar rastro visible en el historial del cron
        print(f"tiktok_402_retry error: {exc!r}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
