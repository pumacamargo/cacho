# tiktok-402-retry — reintento fuera del agente para un 402/transitorio de `tiktok_jr`

**Problema medido:** Hermes **no** reintenta a propósito un HTTP 402. En
`bots/failure_reasons.py` la cuota se clasifica `provider_quota_limit` y `AUTO_RETRYABLE =
{runtime_offline, delivery_timeout, provider_rate_limit, provider_server_error}` **la deja
fuera** («never auto-retried — it can't be fixed by a retry and only burns quota»). El
fallback tampoco dispara con cuota.

Consecuencia real: el job `099091d255e9` («Responder comentarios Hamaca Azul») murió el
2026-12-21 a las 04:50 con `HTTP 402: Insufficient credits` **sin reintento**, y minutos
después el mismo perfil respondía `OK` — era transitorio. Hermes incluso lo archivó en
`cron_incidents` como `Type: unknown`, así que ni el sistema de incidencias lo etiquetaba.

**Solución:** un vigilante **fuera del turno** (cron `no_agent`) que, después de cada job,
mira el último run del día y **relanza una sola vez** si el fallo era de cuota o transitorio.

## Archivos

| Dónde | Qué |
|---|---|
| `tiktok_402_retry.py` | El script (canónico; se copia a los `scripts/` de Hermes). |
| `test_tiktok_402_retry.py` | 10 pruebas: clasificador + flujo completo con ledger sintético y shims. |
| `prueba_clasificador_real.py` | Clasifica los errores **reales** del ledger y los textos de captcha de Cacho. |

**Despliegue** (los dos, porque el runner de cron resuelve los `--script` contra el
`HERMES_HOME` del PERFIL — `cron/scheduler_script.py:_resolve_script_path`):

```
/root/.hermes/profiles/tiktok_jr/scripts/tiktok_402_retry.py   # el que usa el job
/root/.hermes/scripts/tiktok_402_retry.py                      # copia global (convención)
```

```sh
install -m 0755 /root/cacho/tools/tiktok-402-retry/tiktok_402_retry.py \
  /root/.hermes/profiles/tiktok_jr/scripts/tiktok_402_retry.py
install -m 0755 /root/cacho/tools/tiktok-402-retry/tiktok_402_retry.py \
  /root/.hermes/scripts/tiktok_402_retry.py
```

## Criterio (el de Hermes, no uno propio)

Reintentable = `AUTO_RETRYABLE` **∪** `{provider_quota_limit}`, leído del módulo real
(`importlib` sobre `bots/failure_reasons.py`, sin ejecutar el paquete `bots`). Encima hay dos
redes:

- **DENY primero** (regex): captcha / «Drag the slider to fit the puzzle» / `Security Check` /
  `unusual traffic` / `verify to continue` / `認証` / `Log in | TikTok`, auth (`401/403`,
  `invalid api key`), config, contexto, modelo inexistente, cancelado a petición.
  Va antes que todo: un captcha es señal de peligro (regla dura de Arturo,
  `cacho:operations/tiktok-captcha-regla.md`) y **nunca** se reintenta.
- **Transitorio por texto** (`timed out`, `connection reset`, …) para lo que el clasificador
  canónico deja como `unknown`, porque `runtime_offline` / `delivery_timeout` son códigos de
  plataforma que el clasificador por texto **no puede** producir.

Sin señal de transitoriedad → `unknown` → **no** se reintenta (conservador).

## Comportamiento

- Último run del día (día **JST**) por job en `<perfil>/cron/executions.db`.
  Si no falló (o sigue `running`) → **silencio total** (stdout vacío, patrón vigilante).
- Fallo reintentable → relanza y avisa. Fallo **final** (captcha/auth/…) → silencio: el job ya
  avisó por su propio camino y repetirlo solo hace ruido.
- **Máximo un reintento por job y por día.** La marca (`cron/tiktok-402-retries.json`) se
  escribe **antes** de lanzar, bajo `flock`: dos ticks simultáneos no pueden duplicarlo.

## Pitfalls que costaron trabajo

- **`hermes cron run` es SÍNCRONO** (espera a que el job termine; `hermes_cli/cron.py:_job_action`
  fuerza el modo stateless para que no se quede orfanado). Llamarlo normal bloquearía al
  vigilante los 20–50 min del job; y el runner de scripts mata el árbol a los **3600 s**
  (`_DEFAULT_SCRIPT_TIMEOUT`), así que un job largo se llevaría por delante el reintento.
  → Se lanza **desprendido** (`start_new_session=True`, stdio a
  `cron/output/<job_id>/retry-<fecha>.log`) y se sale. **Verificado en vivo**: el hijo
  desprendido sobrevive (queda con `PPID 1` y su propia sesión) porque el runner solo hace
  tree-kill en cancel/timeout, no en salida normal.
- **No confíes en `rc=0`** como prueba de que el reintento arrancó: tras lanzarlo se confirma
  en el ledger que apareció una **ejecución nueva** distinta de la fallida, y eso es lo que se
  reporta (hasta 45 s de ventana). Si no aparece, el aviso dice `NO arrancó`.
- El ledger usa `status='failed'` (no `'error'`, que es lo que muestra `jobs.json`).
- `sqlite3` CLI no está instalado en vps-tools: leer el ledger con `python3 -c` / la stdlib.
- Escribir el aviso con emoji + acentos: `tg_send_text.py` va en UTF-8, sin problema.

## Cron compañero

Job **`d8631e13df63`** — «tiktok_jr: reintento 402/transitorio (sin LLM)», perfil `tiktok_jr`,
`0 9,12 * * *` **Asia/Tokyo** (`--no-agent --script tiktok_402_retry.py --deliver local`).
Va **después** de los dos jobs (07:00 y 10:00 JST) y `--deliver local` evita un segundo
mensaje: el aviso lo manda el script por `tg_send_text.py`.

```sh
hermes -p tiktok_jr cron list                    # verlo
hermes -p tiktok_jr cron run d8631e13df63        # probarlo (no gasta créditos: no_agent)
hermes -p tiktok_jr cron runs d8631e13df63       # historial ("delivery=nothing sent" = silencio)
```

## Pruebas

```sh
python3 test_tiktok_402_retry.py           # 10 casos, ~20 s (sin tocar producción)
python3 prueba_clasificador_real.py        # clasifica los errores reales del ledger
python3 tiktok_402_retry.py --dry-run      # qué haría hoy, sin lanzar ni marcar
```

Variables de entorno (solo pruebas): `TIKTOK_RETRY_LEDGER`, `TIKTOK_RETRY_STATE`,
`TIKTOK_RETRY_LOCK`, `TIKTOK_RETRY_HERMES_BIN`, `TIKTOK_RETRY_TG_SEND`, `TIKTOK_RETRY_WAIT_S`.
