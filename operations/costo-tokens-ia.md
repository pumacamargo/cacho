---
title: Costo de tokens de IA — dónde se va y cómo bajarlo
created: 2026-12-10
updated: 2026-12-10
type: runbook
tags: [costos, tokens, hermes, optimizacion, runbook, infraestructura]
status: active
confidence: high
related: [hermes-agentes, ttchop-server-ops, cuentas-tiktok-shop-affiliate, tokens-claude-por-video]
---

# Costo de tokens de IA — dónde se va y cómo bajarlo

Medición del gasto real de IA en vps-tools y el plan para bajarlo. **Todo lo de abajo sale de las
DBs de Hermes** (`~/.hermes/state.db` y `~/.hermes/profiles/*/state.db`), no de estimaciones.

## Cómo se mide (re-ejecutable)

```bash
# gasto y llamadas por perfil (all-time)
python3 - <<'PY'
import glob, sqlite3
tot = 0
for db in glob.glob('/root/.hermes/profiles/*/state.db') + ['/root/.hermes/state.db']:
    con = sqlite3.connect(f'file:{db}?mode=ro', uri=True)
    v = con.execute('select sum(estimated_cost_usd),sum(api_call_count),sum(input_tokens),sum(cache_read_tokens) from sessions').fetchone()
    print(f'{db:60} ${v[0] or 0:8.2f}  api_calls={v[1] or 0:>7,}  in={v[2] or 0:>12,}  cache={v[3] or 0:>15,}')
    tot += v[0] or 0
print(f'TOTAL all-time: ${tot:.2f}')
PY
```

Tablas útiles: `sessions` (`api_call_count`, `input_tokens`, `cache_read_tokens`, `estimated_cost_usd`,
`title`) y `messages` (`tool_name`, `content`, `active`). El `token_count` de `messages` suele venir 0:
para pesar una herramienta se usa `length(content)` como proxy (~4 caracteres = 1 token).
**No hay binario `sqlite3` en el host: usar Python.**

## La medición (2026-12-10)

- **Gasto all-time: $81.95.** Por perfil: **ttchop_robot $35.55**, **default $28.49**, developer_ds
  $11.82, ttchop_robot2 $6.09; developer / jr_developer / research $0 facturado (van por la suscripción
  ChatGPT, pero **gastan cuota**). Pico oculto: **2026-10-26, $21.28 en una sola sesión**.
- **40,103 llamadas API all-time.** Solo ttchop_robot acumula **3.63 mil millones** de tokens de
  `cache_read`. Desde el 20-nov: 16,613 llamadas, **~200,478 tokens de contexto por llamada**.
- **La entrada es ~99.7% del volumen**; la salida es despreciable.
- Peso de cada herramienta en el contexto (mensajes activos desde el 20-nov):
  **`terminal` 54%** (5,141 llamadas, 2.9KB promedio) · **`read_file` 25.9%** (901, 7.9KB) · `patch` 6.9% ·
  **`skill_view` 5.3%** (13KB promedio) · `search_files` 1.8% · `execute_code` 1.7%.
- **45% de las llamadas `terminal` son SSH** (5,640 de 12,395).
- **Relecturas medidas:** `operations/recrear-video-creadores-edits.md` (125KB) leído **88 veces** =
  11.1 MB — es el archivo más leído del repo; `log.md` (241KB) 55 veces = 13.3 MB. En skills:
  `ttchop-content-ops/SKILL.md` (101KB) visto **78 veces**.

Medición por video (YouTube): [[tokens-claude-por-video]].

## El modelo mental correcto

**Costo = (número de llamadas API) × (tamaño del contexto que se reenvía en cada una).**

Cada tool-call reenvía **todo** el contexto. Por eso «usar un modelo más barato» no es la palanca
principal. Las tres palancas reales:

1. **Menos llamadas por tarea.** Una tarea trivial hoy son 50-200 llamadas (cada `screencap`, cada
   `uiautomator dump`, cada SSH). La meta es **una llamada que haga todo**: los flujos del celular en
   un script que devuelva una línea, y los flujos fijos en cron **sin LLM**.
2. **Contexto más chico.** Lo que entra al contexto se queda y se reenvía para siempre: no leer
   archivos completos (usar resúmenes + `offset`), filtrar la salida dentro del script, partir los
   skills gigantes en `references/` que se cargan solo al pedirse, y `/new` por tarea (la sesión peor
   medida: 47 mensajes con **3,434 llamadas API** = 73 por mensaje).
3. **Costo por token.** El caché ya trabaja (miles de millones de tokens cacheados) y lo mecánico ya
   va en deepseek-flash. El punto es **no romperlo**: no tocar el system prompt a cada rato. (El
   prompt de sistema son 42-45KB de esquemas de herramientas, reenviados siempre: irreducible, pero
   estable = cacheado.)

## Cambios ya aplicados (2026-12-10)

- **Cron del sistema APAGADO.** `crontab -l` tenía `*/30 6-23 * * * /root/scripts/check-telegram.sh`,
  que lanzaba `claude --channels plugin:telegram` en tmux cada 30 min. El log
  (`/root/scripts/check-telegram.log`) mostraba **100 «New session created»** con
  `tmux session not found — starting fresh`: **tmux mata la sesión cuando su comando termina**, así que
  el proceso Claude moría enseguida y cada media hora arrancaba una sesión **nueva desde cero** —
  quemando cuota de Claude Code 36 veces al día. La línea quedó comentada; respaldo en
  `/root/scripts/crontab.backup-20261210.txt`. **Efecto lateral: el puente Telegram↔Claude quedó
  apagado.** Si se quiere de vuelta, lo correcto **no es cron** sino un servicio (systemd) que
  mantenga la sesión viva.
- **Cadena de respaldo de proveedor** en los tres perfiles de suscripción ChatGPT (`developer`,
  `research`, `jr_developer`):
  `fallback_providers: [{provider: openrouter, model: deepseek/deepseek-v4.1-flash, key_env: OPENROUTER_API_KEY}]`
  — respaldos del `config.yaml` en `*.bak-20261210`. Probado con llamada real (respondió con el
  primario caído).
  **Por qué hacía falta:** el límite de uso de ChatGPT/Codex es **de cuenta, no de perfil** — cuando
  se agota, **todos** los perfiles de esa cuenta fallan a la vez, y el fallo es **silencioso**: la
  sesión queda con 2 mensajes y la respuesta «Your request was not processed». Así quedaron 6 tareas
  despachadas al developer sin que nadie se enterara.

## Pendiente (en manos del developer)

1. **`tiktok-driver`** — CLI que hace los flujos del celular (códigos de video, listar publicados,
   cambiar de cuenta, comentarios) y **devuelve una línea**. Es la palanca 1 y el 54% del contexto.
2. **Crons sin LLM** para los pasos fijos (reporte diario de Kalodata, pasos deterministas del
   pipeline ttchop).
3. **Resúmenes** para los archivos que se releen (`recrear-video-creadores-edits.md` y `log.md`) y
   partir los skills gigantes.
4. **Instrumentar el gasto fuera de Hermes**: ✅ **hecho el 2026-12-10** — ver §«Gasto de IA fuera de
   Hermes» más abajo (libro `ia-gasto-ledger.jsonl` + el vigilante lo lee).

## Gasto fuera de Hermes (ElevenLabs + kie.ai) — Arturo lo ve él

**Decisión de Arturo (2026-12-10):** *«lo externo como kie no te preocupes, eso yo lo veo»*. Así que **esta
línea no se persigue**: no se reinicia `ttchop-server` para activar el libro en vivo, ni se cablea el cron del
muestreador de saldos.

- Lo que **sí** queda hecho y documentado por si algún día se quiere: el libro append-only
  `/root/scripts/ia-gasto-ledger.jsonl`, el helper del pipeline (`iaGasto.js`) y el muestreador de saldos
  (`ia-gasto-saldos.mjs`), respaldados en `tools/costo-ia/`. **La instrumentación del pipeline está
  commiteada pero DORMIDA** (commit `f8408d5` en ttchop-server): solo escribiría el libro si alguien reinicia
  el servicio. No molesta dejarla así.
- El **vigilante** sí lee el libro si existe, y su bloque `GASTO IA — ElevenLabs + kie.ai` es informativo.
- El foco de costo vuelve a lo que **sí** controlamos: llamadas × contexto (las palancas 1 y 2).

## Skills: copias por perfil y la regla de editar en UNA sola

Cada perfil tiene su **copia** de los skills (los perfiles se clonaron en momentos distintos), así que un
cambio hecho en una sola copia deja a los agentes con **versiones distintas sin que nadie se entere**. De ahí
salió el «clobber» del 2026-12-10 (un clon actuó sobre una copia mientras la otra existía al lado).

**Decisión de Arturo (2026-12-10):** se quedan las copias, **con un chequeo** que avise si divergen.

- **Regla de aquí en adelante:** un skill se edita en **UNA copia canónica** y **se copia a los demás
  perfiles**. Nunca se edita dos veces a mano (así fue como `ttchop-content-ops` quedó en 16KB en un perfil y
  12KB en el otro el mismo día).
- **El vigilante** (`costo-ia-check.py`, lunes) compara por **contenido** las copias que existen en más de un
  perfil y reporta **solo las divergencias NUEVAS**; las ya conocidas se cuentan en una línea.
- **Base conocida y aceptada (2026-12-10, 11 skills):** `autonomous-ai-agents/computer-use`,
  `autonomous-ai-agents/hermes-agent`, `creative/songwriting-and-ai-music`,
  `research/git-backed-knowledge-wiki`, `software-development/hermes-agent-skill-authoring`,
  `software-development/test-driven-development`, `ttchop-content-ops`, `ttchop-producer-ops`,
  `ttchop-server-ops`, `ttchop-webapp-development`, `ttchop/ttchop-hosting-dashboards`.
  **No se sincronizaron a propósito:** en varias la diferencia puede ser legítima (un perfil con su variante),
  y sincronizar a lo bruto perdería eso. Quedan como aviso, para revisarlas cuando se toquen.

## El vigilante (siempre midiendo, sin LLM)

Para que esto no se vuelva a degradar en silencio: **`/root/scripts/costo-ia-check.py`** (copia en
`~/.hermes/scripts/`, que es donde el cron la busca).

- Mide todas las DBs, compara contra la corrida anterior (`/root/scripts/costo-ia-baseline.json`) y
  **solo avisa si algo cruzó un umbral**: gasto en 24 h > $6 · llamadas API en 24 h > 2,500 · algún
  archivo (página de cacho o `SKILL.md`) pasado de 60KB · sesión con ≥200 mensajes.
- `python3 /root/scripts/costo-ia-check.py --baseline` fija la línea base sin reportar deltas.
- **Programado con `cronjob_manage` en modo `no_agent`** (job `5a958fa3c980`, «Vigilante de costo de
  IA», lunes 9:00): el planificador corre el script y **entrega su salida tal cual, sin gastar un solo
  token de LLM**. Ese es el patrón correcto para un vigilante: **mide y reporta; nunca cambia nada solo**
  (un agente que se auto-modifica rompe cosas en silencio — como los 6 despachos que murieron sin avisar).
- Para verlo: `cronjob_manage action=list`.
- **Desde el 2026-12-10 también lee el libro del gasto fuera de Hermes** (§siguiente): abre
  `/root/scripts/ia-gasto-ledger.jsonl` (local) y, por `ssh`, el mismo archivo en **vps-projects**
  (donde corre el pipeline y viven las llaves); suma ElevenLabs y kie.ai, y alerta si los saldos bajan
  de umbral (kie.ai < 20 créditos · ElevenLabs < 20,000 caracteres disponibles).
- **Desde el 2026-12-10 también vigila los skills divergentes:** los perfiles tienen **copias** de los
  skills (no enlaces), así que un mantenimiento hecho en una sola copia deja a los agentes con versiones
  distintas sin que nadie se entere. El vigilante compara el **contenido** (sha256 de todos los archivos
  del skill, no la fecha) de los skills que existen en **más de un perfil** y, **sólo** si divergen,
  imprime una línea por skill agrupando los perfiles que coinciden:
  `ttchop-producer-ops: (ttchop_robot2) | (ttchop_robot) | (developer,developer_ds,jr_developer,research)`.
  Si todo coincide, no imprime nada (patrón vigilante). **Sólo avisa: no arregla las copias** (decisión de
  Arturo: se quedan las copias). Ignora los directorios que Hermes no carga (`.archive/`, `__pycache__`, …).

## Gasto de IA fuera de Hermes — ElevenLabs (`eleven_v3`) y kie.ai (2026-12-10)

Las dos **fugas invisibles**: el TTS de ElevenLabs y la generación de kie.ai **no se medían en ninguna
DB de Hermes** ni en ningún log de costo. Ahora se anotan en un **libro append-only**,
`/root/scripts/ia-gasto-ledger.jsonl`, una línea JSON por llamada: `ts, host, servicio, modelo,
operacion, unidades, unidad, costo_usd, fuente` (+ `task_id`/`voz` cuando aplica).

- **Dónde se llaman de verdad** (las llaves `ELEVENLABS_API_KEY` y `KIEAI_API_KEY` viven SOLO en
  `ttchop-server/.env`, en **vps-projects** — por eso TODA llamada real ocurre allí):
  - **ElevenLabs** → `ttchop-server/pipeline/elevenlabs.js` (`textToSpeech` + `…WithTimestamps`; lo usa
    `scripts/creators/tts/tts_lines.mjs`, el helper versionado que citan los casos como `/root/vox_full_images_v2`).
  - **kie.ai** → `ttchop-server/pipeline/kieai.js` (`generateImage` para las **imágenes de carrusel** de
    `carouselImages.js`; `generateVeo3`/`generateSeedance` para video). El precio de catálogo
    (`creditsPerImage`) vive también en la app: `ttchop3/src/lib/model-preference.js`.
- **Cómo se mide cada una (nada de cifras inventadas):**
  - **ElevenLabs = real.** La respuesta trae la cabecera **`character-cost`** (caracteres facturados de
    ESA llamada); el costo se deriva del precio público de Eleven v3 (**$0.08 / 1,000 caracteres**).
    Verificado en vivo: `text="prueba"` → `character-cost=2` → `$0.00016`.
  - **kie.ai = real por tarea.** `GET /jobs/recordInfo?taskId=…` trae **`data.creditsConsumed`** (créditos
    que cobró la tarea); se anota al confirmar. Verificado en vivo con 3 tareas reales: `creditsConsumed=5`
    (seedream-v4, coincide con el catálogo). En `generateImage` se anota además una **estimación** de
    `creditsPerImage×n` por si la confirmación no llega; el libro **prefiere el número medido** por `task_id`.
  - **kie.ai NO expone costo en USD** (cobra en créditos, sin tasa pública en el repo): se reporta en
    **créditos** y el `costo_usd` queda `null` — se dice, no se inventa.
  - **Red de seguridad:** `ttchop-server/scripts/ia-gasto-saldos.mjs` muestrea los saldos **a nivel
    cuenta** (`GET /api/v1/chat/credit` de kie.ai y `GET /v1/user/subscription` de ElevenLabs) y los
    anota como `operacion:"saldo"`. Restando dos muestras queda el gasto **real del intervalo**, pase por
    donde pase (cubre scripts ad-hoc que peguen directo a la API sin pasar por el pipeline). Verificado:
    kie.ai `86.71` créditos; ElevenLabs `6,203 / 138,732` caracteres.
- **Se ve en el reporte:** el vigilante imprime un bloque `GASTO IA — ElevenLabs + kie.ai` con llamadas,
  caracteres, USD (ElevenLabs), créditos (kie.ai), saldos y avisos.
- **Requiere reiniciar `ttchop-server` para tomar efecto** (el pipeline es el que escribe). Falta el OK
  de Arturo para el reinicio/despliegue. Mientras tanto, el libro ya mide con el muestreo de saldos.

Respaldo del helper y del muestreador: `tools/costo-ia/` en este repo; los módulos del pipeline viven en
el repo `ttchop-server` (commit `f8408d5`).
