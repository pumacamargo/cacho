---
title: Crons sin LLM — pasos fijos fuera del agente
created: 2026-12-10
updated: 2026-12-10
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
traducción de los títulos JP→ES **sí** necesita modelo.

- **`tools/kalodata-report/`** (hecho y probado): `kalodata-report.sh` + `scrape_video_yesterday.py`
  no usan LLM. Abren el túnel CDP al Chromium del Pi, filtran **Yesterday**, ordenan por
  **Item Sold**, cambian a vista de lista y guardan `top-videos.jpg` + `top-videos.json`.
  **Verificado en vivo (2026-12-10):** `{"filtro":"Yesterday (12/09)","orden":"Item Sold · High to Low","filas":11}`.
  Detalle y pitfalls: `tools/kalodata-report/README.md`.
- **Pendiente (= pide OK):** crear el **`cronjob_manage` en modo `no_agent`** que corra ese
  script y entregue el JPEG por Telegram. No se programó porque el envío va al **Telegram de
  Arturo** (efecto externo de producción, SCHEMA §9 / TTC-41) y depende de que su sesión de
  Kalodata siga viva. El agente **sólo entra si el scrape falla** (o si se quiere la
  traducción al español de los títulos, el único paso con IA).
