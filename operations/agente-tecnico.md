---
title: Agente técnico — technician (vigilancia de crons)
created: 2026-12-21
updated: 2026-12-21
type: runbook
tags: [sistema, hermes, agente, cron, automatizacion, infraestructura]
status: active
confidence: high
related: [hermes-agentes, agente-carrusel-tiktok-jr, costo-tokens-ia]
---

# Agente técnico — `technician`

Agente persistente de Hermes (perfil `~/.hermes/profiles/technician/`) cuyo **único trabajo** es
**vigilar que todos los cron jobs de Hermes se ejecuten bien** — de **todos** los perfiles —, detectar
errores como el de Kalodata del 2026-12-21 y **arreglarlos**. Reporta a Arturo por Telegram.

## Qué hace (el barrido)

1. **Recorre todos los perfiles**: `hermes cron list` (default) y `hermes -p <p> cron list` para cada uno;
   los jobs viven en `~/.hermes/cron/jobs.json` y `~/.hermes/profiles/<p>/cron/jobs.json`. El scheduler es
   el **multiplexor del gateway**, que sirve todos los perfiles.
2. **Salud**: `hermes cron runs --limit 40`, `hermes cron incidents`, `hermes cron doctor`.
3. Confirma que cada job **corrió** (`completed`) y **entregó**; un job que no aparece también es hallazgo.
4. **Diagnostica** cada fallo con evidencia real (output en `/root/.hermes/cron/output/<job_id>/<fecha>.md`,
   log del perfil) y lo **clasifica** antes de tocar nada:
   *transitorio de red/host · código · config · bloqueo de dinero · captcha*.
5. **Arregla** lo acotado (código del script canónico → copia a `/root/.hermes/scripts/`; config de perfil;
   añadir reintentos/backoff) y **verifica con ejecución real**.
6. **Avisa** cuando es bloqueo de dinero, captcha o algo que toca producción — no lo fuerza.

## Automatización

| Pieza | Valor |
| --- | --- |
| Cron | `dd4ca81e278e` — `0 12,17,23 * * *` **Asia/Tokyo**, en el perfil `technician` — **3 barridos al día**: 12:00 (tras los crons de la mañana), 17:00 (tarde) y 23:00 (noche, cierra el día) |
| Delivery | `local` (el agente manda él mismo por Telegram) |
| Modelo | `gpt-6-luna` (`openai-codex`) — es el único que la suscripción ChatGPT acepta hoy (no depende de OpenRouter) |
| Envío | texto: `tg_send_text.py`; archivos: `tg_send.py` (bot @Puma_gym_bot, token del `.env` de `ttchop_robot`) |

## Reporte

- **Todo bien** → una línea: cuántos jobs revisó y que salió.
- **Hubo fallos** → por cada uno: job + qué pasó + qué hizo (arreglado / pendiente de OK) + evidencia.

## Por qué existe (el caso que lo motivó, 2026-12-21)

Los 3 crons de Kalodata fallaron a las 09:05–09:20 JST con `ssh: connect to host 100.117.79.114 port 22:
Connection timed out`. El Pi **no se reinició** (10 días arriba): un corte **transitorio** de red y los
scripts **no reintentaban** → se perdió el día entero. Nadie se enteró hasta que Arturo lo notó. Ese es
exactamente el hueco que este agente cierra: **un fallo de cron no puede volver a pasar en silencio.**

## Relacionado

- [[hermes-agentes]] — el roster.
- [[agente-carrusel-tiktok-jr]] — los crons de carrusel y comentarios que este agente vigila.
- [[costo-tokens-ia]] — el otro vigilante (gasto de IA).

## Cómo se prueba un fix de reintento SSH (receta verificada 2026-12-21)

`developer_ds` la usó para validar el fix de Kalodata sin tocar el Pi real:

1. **Copia el `.sh` a un temporal** y reemplaza el host del Pi por una dirección inalcanzable (TEST-NET: `192.0.2.1`). Así se ejercita el **camino de reintento** sin depender de que el Pi se caiga.
2. **Córrelo midiendo el tiempo**: debe reintentar **5×** con backoff (20→60 s, ≈140 s en total) y salir con **rc=1** y el mensaje claro (*"Pi inalcanzable tras N intentos"*) — no con rc=0 ni en silencio.
3. **Comprueba que no tocaste el fix durante la prueba**: `git diff --stat <commit_del_fix> HEAD -- tools/` debe salir **vacío**.

Y al revisar un fix así, el defecto grave a descartar es que el reintento se aplique **al scrape** (o a un captcha): solo debe reintentar **conectividad**.

## Trampas

- **El carrusel diario y los comentarios NO tienen vigilante propio**: su comprobación está **dentro** del barrido del `technician` (marca en `entrega-diaria.log` + que el run de comentarios haya terminado y entregado). No volver a crear un cron aparte para eso.
- **Un `grep` por `running` en `hermes cron runs` se miente a sí mismo** (el proceso que espera se ve a sí mismo): lee la tabla entera.
- **No todos los fallos son código**: un `HTTP 402 Insufficient credits` (OpenRouter) o un 400 de modelo no
  se arreglan con un parche — son decisión de Arturo.
- `~/.hermes/scripts/` **no es repo git**: la copia canónica vive en `cacho/tools/<tema>/`; se edita la
  canónica y se copia, y se commitea **solo lo propio**.
