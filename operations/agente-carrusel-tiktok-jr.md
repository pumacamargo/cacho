---
title: Agente de carruseles diarios — tiktok_jr (Totocha + Hamaca Azul)
created: 2026-12-21
updated: 2026-12-21
type: runbook
tags: [sistema, hermes, agente, carrusel, ttchop, automatizacion]
status: active
confidence: high
related: [hermes-agentes, desmenuzado-carrusel, nicho-totocha, nicho-frases-hamaca-azul, ttchop3-llenar-publicacion]
---

# Agente de carruseles diarios — `tiktok_jr`

Agente persistente de Hermes (perfil `~/.hermes/profiles/tiktok_jr/`) cuyo **único trabajo** es hacer
**todos los días** el carrusel de **Totocha** (primero) y el de **Hamaca Azul** (después), registrarlos
en ttchop3 y entregárselos a Arturo por **Telegram a las 8:00 hora Osaka**.

## Qué hace (orden fijo)

**Primero Totocha, después Hamaca Azul.** Por cuenta:

1. Lee el canal en ttchop3 **fresco** (`concept`, `imageTextMode`, `imageModel`, identidad visual):
   - **Totocha** — `7TLUfw9lTfP7PYVUj4ID`: `complete` + `nano-banana-2` (la IA genera la lámina **con** el texto, ≈12 cr/lámina).
   - **Hamaca Azul** — `myBVTyPzu5Z5Rg0OKyOg`: `background-only` + `seedream-v4` (solo el fondo, ≈5 cr; el texto se compone en local).
2. Elige un **tema nuevo** que no repita los ya hechos (mira `log.md` + `/root/desmenuzados-carrusel/` + su memoria). **No pregunta el tema**: el default documentado es **contenido propio**.
3. Genera con `gen_slide_ttchop3.py` corriendo **en `vps-projects`** (clave kie.ai + token Firebase viven allá).
4. Numera cada lámina «N / total» (`numerar.py`), comprime a **JPG q90**.
5. **Registra en ttchop3** (módulos 3, 8, 12, 13, 14, 15; con contenido propio 1/2/4 quedan `pending`).
6. **Entrega por Telegram** con `tg_send.py` (`--photo`, verifica `ok:true` + `message_id`).
7. **Marca la tarea del canal como hecha hoy** (pedido de Arturo, 2026-12-21): en vps-projects `node tot3_tarea_marcar.mjs <cid> carousel-morning` — Totocha `cid=7TLUfw9lTfP7PYVUj4ID`, Hamaca Azul `cid=myBVTyPzu5Z5Rg0OKyOg` — y lee de vuelta que quede `doneToday:true`. Mecanismo: [[ttchop3-tareas]].
8. **Documenta**: caso autocontenido en `/root/desmenuzados-carrusel/<caso>/` + entrada al FINAL de `/root/cacho/log.md` (`## [YYYY-MM-DD] create | <título>`); commit solo de sus paths.

**No publica en TikTok** — publica Arturo.

## Entrega (lo que le llega a Arturo)

Un solo mensaje: láminas en orden + **título** (bloque de código) + **descripción larga con los hashtags
juntos en UN bloque de código** (listo para pegar) + los **sha256** en bloque de código. Eso es **todo** lo
que se le manda. La descripción lleva su **traducción ES de revisión** cuando la cuenta es japonesa.

## Automatización

| Pieza | Valor |
| --- | --- |
| Cron del job | `b5b2ff60955b` — `0 7 * * *`, **timezone Asia/Tokyo**, en el **perfil `tiktok_jr`** |
| Arranca | **07:00 JST** (para que el mensaje llegue ~8:00; generar tarda 20–40 min) |
| Delivery del job | `local` (el agente manda él mismo por Telegram; el cron no añade mensaje) |
| Vigilante | **Retirado el 2026-12-21** (`f26332fb1fe3` eliminado): su comprobación la absorbió el agente [[agente-tecnico]], que revisa la marca del día. |
| Cron comentarios | `099091d255e9` — `0 10 * * *` **Asia/Tokyo**, en `tiktok_jr`: responde los comentarios de @hamaca.azul (ver abajo) |
| Marca de entrega | El agente escribe una línea al día en `/root/desmenuzados-carrusel/entrega-diaria.log` (fecha JST + pids). El `technician` la lee en su barrido: si falta, avisa. |

- El scheduler es el **multiplexor del gateway** (sirve todos los perfiles); los jobs del perfil `tiktok_jr`
  los tickea ese proceso. Comprobado: `hermes -p tiktok_jr cron status` → «1 active job(s)», heartbeat fresco.
- **Entrega sin bot propio:** usa el bot **@Puma_gym_bot** (el de `ttchop_robot`); `tg_send.py` lee el token
  del `.env` de `ttchop_robot` y manda al DM de Arturo (`chat_id 6407630145`). No se puso el token en el
  `.env` de `tiktok_jr` para **no** pelearse con el gateway del robot. Verificado con `getChat` → `ok:True`.
- No hay que **reiniciar** el gateway al crear el perfil ni el job: el multiplexor lo sirve en caliente.

## Costo y autorización

- **Te decha autorizado: ~150 créditos/día.** Coste medido del día: Totocha ≈84–120 + Hamaca Azul ≈5–15.
- El agente **mide el saldo ANTES** (`GET https://api.kie.ai/api/v1/chat/credit`) y, si no alcanza, **avisa
  con la cifra exacta y se detiene** (no genera un set a medias).

## Decisiones de Arturo (2026-12-21)

- Autoriza **~150 cr/día** con aviso si no alcanza.
- Telegram: **con @Puma_gym_bot** (no un bot nuevo).
- Nombre del agente: **`tiktok_jr`** (él dijo «Titkok jr»).
- Hora: 8am Osaka (arranque 07:00 JST para entregar ~8).

## Procedimiento e insumos (no duplicar)

- El **cómo** está en el skill del agente `ttchop-content-ops` (`references/carousel-image-workflow.md`,
  `registro-ttchop3-carrusel.md`, `carrusel-totocha-recreacion.md`, `reglas-por-canal.md`) y en el runbook
  [[desmenuzado-carrusel]] — esta página **enlaza**, no lo repite.
- SOUL del agente: `~/.hermes/profiles/tiktok_jr/SOUL.md`. Memoria: `…/memories/MEMORY.md` (temas ya usados).

## Responder comentarios de @hamaca.azul (10:00 JST, diario)

Segundo trabajo del agente (pedido de Arturo, 2026-12-21): **todos los días a las 10am Osaka** responde
los comentarios de @hamaca.azul.

- **Cadena:** VPS → Pi 5 (`root@100.117.79.114`) → adb `RFGL42NBSHB` (teléfono). Los scripts corren **en el Pi**:
  `/root/cacho/tools/celular-tiktok/` (`list_comments.py`, `reply_sweep.py`, `reply_one.sh`).
- **Flujo:** `list_comments.py RFGL42NBSHB --pending` → el agente redacta una respuesta **breve y amable en
  japonés** (+ traducción ES) → `reply_sweep.py … --dry-run` → `reply_sweep.py … replies.tsv` (corre de fondo).
  **Verifica en el hilo del post** (la lista `Activity > Comments` **no** marca las respuestas).
- **Cierre:** marca `review-comments` del canal `myBVTyPzu5Z5Rg0OKyOg` como hecho hoy y manda a Arturo el
  resumen (quién + texto JP + ES) por Telegram.
- **Guardas:** omite spam/insultos/dudas que necesiten decisión de Arturo (y lo dice); si el teléfono está
  **bloqueado**, adb no lo ve, o sale **captcha/bloqueo**: avisa y **se detiene** sin reintentar.
- Procedimiento y pitfalls completos: [[creator-search-insights-acceso]] §«Responder comentarios»; la versión
  corta vive en el skill del agente `ttchop-content-ops` → `references/celular-tiktok-adb.md`.
- **Nota:** antes la regla era «esperar el OK de Arturo» antes de responder; con el encargo diario la corrida
  responde **sola** y le manda el registro después.

## Trampas

- **Si el agente no escribe la marca de entrega, el vigilante da falsa alarma.** La marca es parte del cierre.
- El cron arranca a las 07:00 JST, no a las 08:00: si se cambia a 08:00 exacto, el mensaje llega ~08:30–09:00.
- **Con `--no-agent` un script silencioso no manda nada** (patrón vigilante): stdout vacío = sin mensaje.
