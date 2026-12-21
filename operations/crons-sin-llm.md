---
title: Crons sin LLM — pasos fijos fuera del agente
created: 2026-12-10
updated: 2026-12-21
type: runbook
tags: [cron, automatizacion, tokens, kalodata, telegram, runbook]
status: active
confidence: high
related: [costo-tokens-ia, kalodata, entrega-de-videos-telegram]
---

# Crons sin LLM — pasos fijos fuera del agente

Todo paso **determinista** (scrape → formateo → envío) debe correr como **script + cron
`no_agent`**, no como sesión de agente: cada turno de agente reenvía todo su contexto y
multiplica el gasto. El agente **sólo entra si el paso falla**. Contexto del gasto:
[[costo-tokens-ia]].

## 1. `check-telegram.sh` (puente Telegram↔Claude) — ARREGLADO

- **Qué pasaba (medido 2026-12-10):** el cron `*/30 6-23 * * *` lanzaba
  `claude --channels plugin:telegram@…` con `tmux new-session -d -s S "<comando>"`. Cuando
  claude terminaba, **tmux mataba la sesión**; en la corrida siguiente `tmux has-session`
  fallaba y se arrancaba **otra sesión Claude nueva desde cero** (`check-telegram.log`:
  100 «New session created» con `tmux session not found — starting fresh`) = cuota quemada
  hasta 36 veces/día.
- **Arreglo aplicado:** `/root/scripts/check-telegram.sh` ahora crea la sesión tmux con un
  **shell vivo** (no con el comando claude) y le manda el comando por `send-keys`. Así la
  sesión **sobrevive** a la salida de claude y las corridas siguientes **la reutilizan**:
  relanzan claude dentro de la MISMA sesión sólo si murió, o mandan `/reload-plugins` si sigue vivo.
- **Verificado** con un stub (`CLAUDE_CMD='sh -c "sleep 6"' PGREP_PAT='sleep 6'`): corrida 1
  crea la sesión + lanza; corridas 2 y 3 **reutilizan la misma sesión** (log:
  `sesión reutilizada; …`), ya **no** aparece «starting fresh».
- **Estado del cron:** la línea quedó **desactivada** (respaldo en `crontab.backup-20261210.txt`).
  El cron cada 30 min es un parche — si Arturo quiere el puente de vuelta de forma robusta, lo
  correcto es un **servicio systemd** que mantenga la sesión. Al reactivar el cron, este script
  ya no recrea la sesión cada vez. **Queda a decisión de Arturo.**

## 2. Reporte diario de Kalodata — script LISTO (falta cablear el cron, requiere OK)

Hoy se hace como **sesión de agente**. El scrape y el formateo son deterministas; la
traducción de los títulos JP→EN necesita modelo — pero **una llamada suelta**, no un agente.

- **`tools/kalodata-report/`** (hecho y probado): `kalodata-report.sh` + `scrape_video_yesterday.py`
  no usan LLM. Abren el túnel CDP al Chromium del Pi, filtran **Yesterday**, ordenan por
  **Item Sold**, cambian a vista de lista y guardan `top-videos.jpg` + `top-videos.json`.
  **Verificado en vivo (2026-12-10):** `{"filtro":"Yesterday (12/09)","orden":"Item Sold · High to Low","filas":11}`.
  Detalle y pitfalls: `tools/kalodata-report/README.md`.
- **CABLEADO (2026-12-10, con OK de Arturo):** cron `cronjob_manage` en modo **`no_agent`**, job
  **`f52a69b90c76`** («Kalodata: reporte diario (sin LLM)»), **diario a las 9:05 de Osaka (JST)**.
  - **Cambio de horario (2026-12-11, a petición de Arturo):** antes corría a las **2:00 CET = 10:00 JST**; se movió a
    **9:05 JST** con la expresión **`5 1 * * *`** (hora del servidor, Europe/Berlin). El job vive en el perfil
    **`default`** (`/root/.hermes/cron/jobs.json`), no en `ttchop_robot`; se edita con
    `env -u HERMES_HOME hermes cron edit f52a69b90c76 --schedule "5 1 * * *"` (la herramienta `cronjob_manage` de
    `ttchop_robot` **no** lo ve: está acotada a su perfil).
  - ⚠️ **DST:** el horario se evalúa en la zona del perfil (por defecto, la del servidor, Europe/Berlin), y Japón no
    tiene DST. En verano europeo (CEST, ≈ finales de marzo–finales de octubre) la misma expresión `5 1 * * *` cae a las
    **8:05 JST**. Para clavarlo a las 9:05 JST todo el año hay que poner `timezone: Asia/Tokyo` en el `config.yaml` del
    perfil `default` (afecta también al otro job de ese perfil, el vigilante de costos, que pasaría a las 9:00 JST);
    el parser **no** acepta `TZ` dentro de la expresión ni hay flag de zona en `hermes cron edit`.
  - **Corrida de estreno (2026-12-11 09:05 JST):** `KALODATA LISTA ENVIADA: Yesterday (12/10) · 10 filas · 6 títulos ES: sí · videos: {bajados 5, enviados 5, fallos 0}` — lista + 5 videos entregados.
  - **Fuga de pestañas corregida (2026-12-11):** `kalodata-videos.py` abría una pestaña de detalle por video
    (`nueva_pestana(.../video/detail?id=…)`, línea ~221) y **solo la cerraba en la ruta de fallo**; en la de éxito
    quedaba colgada — tras la corrida de estreno había **5 pestañas de Kalodata abiertas** en el Chromium del Pi.
    Se añadió `cerrar(det["id"])` en las tres rutas del bucle (sin `video.src`, fallo del `curl`, y fin normal de
    cada iteración). **Regla general:** todo `nueva_pestana()` del flujo debe tener su `cerrar()` en *todas* las
    salidas (éxito, `continue`, excepción) — el cierre de la pestaña LISTA no cubre las de detalle.
  El script del cron es **`~/.hermes/scripts/kalodata-cron.py`** (copia en `tools/kalodata-report/`):
  corre `kalodata-report.sh` y **envía el JPEG él mismo** por la Bot API
  (`tools/kalodata-report/tg_send_photo.py`, con verificación de `ok`+`message_id`), imprimiendo
  **una línea** de recibo que el cron entrega. **Cero tokens de LLM.**
  - **Probado en vivo (2026-12-10):** `KALODATA ENVIADO: Yesterday (12/09) · 11 filas` → foto entregada.
  - **La LISTA y los VIDEOS (2026-12-10, corregido):** Arturo aclaró que necesita **las dos cosas** — la
    lista sola no le sirve. El cron ahora, después de mandar el JPEG, corre **`kalodata-videos.sh 5`**
    (baja los 5 videos del top y **los manda él mismo** con `tg_send_video.py`, verificando `ok`+`message_id`)
    e incluye su resultado en la misma línea de recibo. Es el camino de [[crons-sin-llm]] §«bajar videos».
    Los videos se bajan y se mandan sin LLM; la única llamada a modelo es la traducción del caption (§abajo).
  - Si el scrape falla o sale CAPTCHA, **no envía** y sale con código ≠ 0 → el cron manda el aviso de error.
  - **Traducción de los títulos (2026-12-10; JP→EN desde el 2026-12-16, en el mismo script):** los títulos del top vienen en
    japonés **dentro de la imagen**. El script los traduce con **UNA llamada directa** a un modelo barato
    por OpenRouter (`google/gemini-2.5-flash-lite`, `OPENROUTER_API_KEY` de `~/.hermes/.env`) y los pone en
    el **caption** (`1. <título EN>`, los 6 primeros). El idioma del reporte es INGLÉS: el prompt al
    modelo y todas las etiquetas van en inglés (`JP→EN translation: FAILED`, `(+N more rows)`…). Sigue siendo `no_agent` y sin sesión de agente: una
    llamada suelta son unos cientos de tokens; un turno de agente reenviaría todo su contexto.
    - Si el modelo falla, **se manda el reporte igual** (sin traducción) y la línea de recibo lo dice
      (`EN titles: NO (failed)`) — nunca deja a Arturo sin su lista ni sus videos.
    - Si una fila no trae título, el caption dice `(sin título)`; no se inventa.
    - Se quitan los hashtags del título (decoración) para que los 6 quepan en el caption (límite 1,024).

## 3. Carruseles más vendidos de Kalodata — cron LISTO (job `95166098f89b`)

Encargo de Arturo: el reporte de **carruseles** más vendidos, que corra **en cuanto termine** el de videos.

- **Aislamiento**: los posts foto tienen duración ≈0 s → filtro **`Duration (s)` Max = 2** (Kalodata **sí** les
  cuenta las ventas). Receta CDP en el skill `ttchop-kalodata` §«Receta que sí aplica el Duration Max=2»
  (input React: evento `char`; el `Apply` real es el nodo **más estrecho**).
- **Scripts** (en `tools/kalodata-report/`, copiados a `~/.hermes/scripts/`):
  - `scrape_carousels_yesterday.py` — CDP por el túnel al Pi: Yesterday + Duration 0–2 + vista de lista +
    Item Sold ↓ → JPEG + JSON (con el ID de cada cover).
  - `kalodata-carousels.sh` — abre el túnel y corre el scraper.
  - `kalodata-carousels-cron.py` — orquesta: espera a que el cron de videos suelte el Chromium, scrapea,
    traduce los títulos JP→EN (UNA llamada a `gemini-2.5-flash-lite`), manda el **JPEG** (caption =
    encabezado + títulos EN en inglés) y un **mensaje de texto** con la lista (creador, vendidos, ingresos, vistas,
    GPM) y el enlace `tiktok.com/@usuario/photo/<ID>`; imprime una línea de recibo.
  - `tg_send_text.py` — envío de texto verificable (`ok` + `message_id`), hermano de `tg_send_photo.py`.
- **Cron**: `cronjob_manage` `no_agent`, job **`95166098f89b`**, **`10 1 * * *`** (9:10 JST, 5 min después del
  de videos). Vive en el perfil `default`.
- **N por defecto = 10 carruseles** (a petición de Arturo, 2026-12-13; antes 5). El script acepta `[N]` como
  argumento, y el **caption reparte el límite de 1 024** entre las N líneas de título para que ninguno se corte.
- **Sin solape CDP**: antes de scrapear espera (poll de `scrape_video_yesterday.py` / `kalodata-videos.py`,
  hasta 30 min) a que el job de videos termine — dos scripts CDP solapados cierran el popup y el filtro «no
  commitea». Por eso la hora fija es un **piso**, no una promesa: si el de videos se alarga, éste espera.
- **Entregable**: el JPEG (evidencia) + la lista con **enlaces** — Kalodata **no** descarga carruseles. Las
  láminas se bajan aparte con tikwm.
- **Verificado en vivo (2026-12-13)**: corrida real → `KALODATA CARRUSELES ENVIADO: Yesterday (12/12) ·
  10 filas · 5 carruseles · títulos ES: sí · foto: ok · lista: ok`.

## 4. Investigación de productos de Kalodata — cron LISTO (job `559ae816f3e6`)

Encargo de Arturo (2026-12-14): *«puedes agregar a ese cron el proceso de
https://lemonsushi.com/uploads/vps2/kalodata/productos.html para que me mandes uno actualizado diario»* —
o sea, la página de **investigación de productos** (`/product`) refrescada sola cada día.

- **Cron**: `cronjob_manage` `no_agent`, job **`559ae816f3e6`** («Kalodata: investigación de productos»),
  **`20 1 * * *`** = **09:20 JST**, un minuto después del de carruseles; perfil `default`.
  A las 09:20 JST ya corrieron videos (09:05) y carruseles (09:10) y ninguno lo solapa (espera por `pgrep`
  a los tres scrapers, hasta 30 min).
- **Script**: `~/.hermes/scripts/kalodata-productos-cron.py` (copia en `tools/kalodata-productos/`).
  Corre el pipeline completo —scrape CDP → thumbs → títulos EN → página del día → categoría publicada por
  FTPS → CSV + thumbs → central— y **manda la foto de la tabla + la lista con el top 5 por score v2 y el
  enlace**. Detalle del pipeline y del pitfall de la fecha: [[kalodata]] §«Investigación de productos».
- **Silencio cuando no hay nada nuevo**: si el día que devuelve el filtro ya está publicado, el script no
  imprime nada en stdout (con `no_agent`, stdout vacío = no se manda nada) y sale 0. Así el día que Kalodata
  todavía no publica el día anterior no llega un mensaje repetido ni se republica un día duplicado.
- **La fecha sale de la etiqueta del filtro, no del reloj** (`--forzar` para republicar un día ya publicado,
  `--no-send` para el pipeline sin Telegram, `--solo-enviar --fecha AAAA-MM-DD` para mandar el reporte de
  un día ya generado sin scrapear). Ver el pitfall completo en [[kalodata]].
- **Los thumbnails se llaman por el ID del producto** (`thumbs/<fecha>/<pid>.jpg` + `?v=<hash>`): con el
  nombre por lugar en la tabla la imagen de un producto se pisaba con la de otro y el CDN (7 días) seguía
  sirviendo la vieja → el thumb no cuadraba con el título ni con el enlace. Detalle en [[kalodata]].

## 5. Reintento de un job caído por cuota (402) o transitorio — job `d8631e13df63`

El agente **no** reintenta un 402 a propósito: en `bots/failure_reasons.py` la cuota queda
fuera de `AUTO_RETRYABLE` («only burns quota»), y el fallback tampoco dispara con cuota.
Medido el 2026-12-21: el job de comentarios de `tiktok_jr` (`099091d255e9`) murió a las 04:50 con
`HTTP 402: Insufficient credits` **sin reintento** — y era transitorio (minutos después el mismo
perfil respondía `OK`). Hermes lo archivó en `cron_incidents` como `Type: unknown`.

- **Cron**: `cronjob_manage`/CLI `no_agent`, job **`d8631e13df63`** («tiktok_jr: reintento
  402/transitorio (sin LLM)»), **`0 9,12 * * *` Asia/Tokyo** — o sea **09:00 y 12:00 JST**,
  después del carrusel (07:00) y de los comentarios (10:00). Perfil **`tiktok_jr`**, `--deliver local`
  (el aviso lo manda el script él mismo; así no llegan dos mensajes).
- **Script**: `/root/.hermes/profiles/tiktok_jr/scripts/tiktok_402_retry.py` (canónico y pruebas en
  `tools/tiktok-402-retry/`, con README). ⚠️ El runner de cron resuelve `--script` contra el
  `HERMES_HOME` **del perfil** (`cron/scheduler_script.py`), así que hay que copiarlo al `scripts/`
  del perfil **además** del global.
- **Criterio**: el de Hermes — reintentable = `AUTO_RETRYABLE` ∪ `{provider_quota_limit}`, leído del
  módulo real por `importlib`. **NO** reintenta lo que un reintento no arregla: captcha/verificación de
  TikTok (regla dura: [[tiktok-captcha-regla]]), auth, config, contexto, modelo inexistente, cancelado.
- **Un reintento por job y por día**, marcado bajo `flock` **antes** de lanzar (sin bucles). Si el día
  salió bien —o el fallo es final— **silencio**: stdout vacío, el cron no entrega nada
  (`delivery=nothing sent`).
- ⚠️ **`hermes cron run` es SÍNCRONO** y el runner de scripts mata el árbol a los **3600 s**: lanzarlo
  esperando bloquearía al vigilante todo el job. Se lanza **desprendido** y se confirma en el ledger que
  apareció una ejecución nueva (eso, no un `rc=0`, es lo que se reporta). Detalle y pruebas en el README
  del tool.
- **Probado**: `python3 test_tiktok_402_retry.py` → 10 casos OK (402/429/500/timeout relanzan;
  captcha/auth/modelo/cancelado no y quedan en silencio; un solo reintento por día; día sin fallos
  sin mensaje). `prueba_clasificador_real.py` clasifica los errores reales del ledger.

