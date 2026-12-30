---
title: Tokens de Claude por video (YT Video, WhyIsTogether)
created: 2026-12-30
updated: 2026-12-30
type: runbook
tags: [costos, tokens, hermes, video, youtube, runbook]
status: active
confidence: medium
related: [costo-tokens-ia]
---

# Tokens de Claude por video (YT Video, WhyIsTogether)

Arturo pidió saber **cuántos tokens de Claude gasta cada video**. Aquí está la medición de las pruebas del
2026-12-30 y cómo repetirla. El modelo mental general (costo = llamadas × contexto) está en [[costo-tokens-ia]].

## Cómo se mide (re-ejecutable)

```bash
python3 -I /root/.hermes/profiles/yt_video/work/tools/token_report.py SESSION_ID phases.json salida.json
```

- **Fuente de tokens:** `logs/agent.log` del perfil. Cada llamada a Claude deja una línea
  `API call #N: ... in=X out=Y ... cache=R/X ... write=W` con su hora. `in` es la entrada **total**
  (incluye lo leído de caché); `cache` = leído de caché; `write` = escrito en caché.
- **Fases:** `phases.json` = `[["nombre", "inicio ISO", "fin ISO"], ...]`, con la hora de los mensajes de
  Arturo (tabla `messages` de `state.db`, `role='user'`).
- **Reparto por kit:** cada llamada se clasifica por la respuesta que produjo (el mensaje `assistant`
  siguiente): palabras de la vía A (Blender, `studio.py`, `test-a04`…) o de la vía B (Enigmatik, Docker…).
  Si empatan, va a «compartido» (voz, documentación, reportes). **Es aproximado**: la voz de las dos vías
  se generó en una sola llamada y quedó contada en B.
- **Dólares:** Hermes solo guarda el estimado **por sesión** (`sessions.estimated_cost_usd`, a precio de
  API). Con la suscripción de Claude no se paga por token: se gasta **cuota**. El reparto en dólares de
  abajo es proporcional a los tokens procesados y sirve solo para comparar.

## La medición (2026-12-30, sesión `local-f0f8…51e`, modelo `claude-opus-5-5[1m]`)

| Trabajo | Llamadas | Tokens procesados (entrada + salida) | De ellos, salida | Leídos de caché | ≈ USD a precio API |
|---|---:|---:|---:|---:|---:|
| Preparación: instalar Blender/Python, kit A, estilo de tinta y 2 cuadros + borrador de prueba | 71 | 8.92 M | 69 K | 8.45 M | $3.21 |
| **Video 10 s, vía A (Hidden Logic)** | 16 | 4.63 M | 9.5 K | 4.59 M | **$1.66** |
| **Video 10 s, vía B (Enigmatik)** | 50 | 13.56 M | 38 K | 13.42 M | **$4.87** |
| Video 10 s, compartido (guiones, reportes, NAS, docs) | 16 | 4.11 M | 7 K | 4.05 M | $1.47 |
| **Los dos videos de 10 s, total** | **82** | **22.29 M** | **54 K** | **22.07 M** | **$8.00** |
| Este reporte de tokens | 9 | 3.04 M | 7 K | 3.01 M | $1.09 |
| **Video 7 s, vía C (ricksclips3000 / UDNIA)**, misma sesión, más tarde | 21 | 8.55 M | 14.5 K | 8.49 M | **≈ $3.07** |

Estimado de Hermes para toda la sesión con Opus: **$12.31** (`cost_status=estimated`, `provider_cost_api`).
El 23-dic la misma sesión revisó el vault con 27 llamadas (1.94 M tokens) en Haiku: no entra en la tabla.

## Qué explica los números

- **La entrada es el 99.7 %** y casi todo sale del caché (≥ 97 % por llamada). La salida es mínima.
- **Cada llamada reenvía todo el contexto**, que al final de la sesión ya pasaba de **330 K tokens**. Un
  video hecho en una sesión nueva costaría bastante menos que en una sesión larga como esta.
- **La vía B costó ~3 veces la A** porque el kit Enigmatik se atascó en el VPS (Mesa viejo) y hubo que
  diagnosticarlo y armar un contenedor Docker, además de leer sus documentos por primera vez. Una
  segunda vez, con el procedimiento ya en el skill `whyistogether-route-a`, debería costar mucho menos.
- **Gasto fuera de Claude** en esas pruebas: ElevenLabs 238 caracteres (cuenta de ttchop). El render
  usa la GPU de PumaDeskAsus y la CPU del VPS: no gasta tokens.

## Para bajar el costo por video

1. **Una sesión nueva por video** (`/new`): el contexto empieza chico.
2. **Renders largos con un solo aviso al terminar**, sin consultar el avance a cada rato.
3. Los pasos fijos (voz → render → montaje → chequeo) en un script que devuelva una línea, como
   `run_a04.ps1`.

## Comparación justa: el mismo video en las 3 vías (2026-12-30, 15:56-16:12)

Arturo aclaró que la prueba debía ser **el mismo video** en los 3 kits. Las pruebas B (`test-b01`) y C (`test-c01`) de arriba usaron la escena de ejemplo de cada kit: no se comparan. Se rehicieron con el termo, el mismo guion y la misma toma de voz que la vía A, y se contaron desde cero:

| Vía | Video | Llamadas | Tokens procesados | ≈ USD a precio API |
|---|---|---:|---:|---:|
| A Hidden Logic | `test-a04`, 10 s | 16 | 4.63 M | $1.66 |
| B Enigmatik | `test-b02`, 10.5 s (termo con `OBJETOS.md`) | 24 | 9.80 M | $3.46 |
| C ricksclips3000 | `test-c02`, 9.2 s (modelos GLB por código) | 12 | 1.62 M | $0.57 |

Ojo: la vía C corrió justo después de compactar la conversación (~130 K por llamada contra ~400 K de la B), así que parte de su ahorro es eso. Comparar también por llamadas. Archivos: `P:\contentCreation\projects\whyIsTogether\tests\route-*\claude-tokens.md`.

## Mismo video A con otros modelos (2026-12-30, 17:00-19:43)

Haiku y Sonnet, cada uno en una sesión nueva de Hermes con razonamiento alto, recibieron solo el guion, la voz y los tiempos de palabra (brief en `tests\route-a\models\model-test_brief.md`), sin ver los intentos anteriores:

| Modelo | Llamadas | Tokens | ≈ USD (todo incluido) | Resultado |
|---|---:|---:|---:|---|
| Opus 5.5 (`test-a04`) | 16 | 4.63 M | $1.66 + parte de $3.21 de preparación | 3 planos, kit tal cual |
| Haiku, high (`test-a05`) | 43 | 5.56 M | **$0.48** | 4 planos, brillos en las palabras; resolvió solo el render cortado (WMI) |
| Sonnet, high (`test-a06`) | 47 | 4.96 M | **$1.50** | 4 planos + flechas de calor; ensanchó el hueco para que se lea |

Costo por sesión: `sessions.estimated_cost_usd` en `state.db`. Para lanzarlos: `hermes chat --query-file brief.md -m haiku|sonnet --reasoning high --provider claude-subscription-directsdk-experimental --oneshot --format stream-json` (`--run-budget` no se admite en ese modo).

