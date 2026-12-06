---
title: Blacklist de posts (por canal de referencia)
created: 2026-12-06
updated: 2026-12-06
type: operacion
tags: [tiktok, blacklist, ttchop3, por-canal]
status: active
related: [ttchop3, nicho-totocha, cuentas-tiktok-shop-affiliate]
---

# Blacklist de posts (por canal de referencia)

Posts que Arturo **no quiere hacer** (porque no le gustan o porque ya se hicieron). El agente la consulta
**antes de proponer candidatas** para un carrusel o un video.

## Dónde vive (la fuente de verdad es la app)

En ttchop3 hay **una blacklist por cuenta de referencia**:

```
users/{uid}/channels/{cid}/references/{refId}.blacklist[] = { postId, url, reason, at }
```

- `reason` es **`no me gusta`** o **`ya lo hicimos`**.
- El documento `references/{refId}` lleva la `url` de la cuenta de referencia (p. ej. `@atraccionfemenina`).
- Se cargan con el botón **Blacklist** de cada cuenta de referencia en la app. **El agente las lee**; no las
  carga ni las edita sin que Arturo lo pida. Lectura con el token del CLI ([[ttchop3-acceso-agentes]]).

## Estado al 2026-12-06 (leído de la app)

| Canal | Cuenta de referencia | `refId` | Entradas |
|---|---|---|---|
| Totocha | `@atraccionfemenina` | `rayfIVZ0qzW0dPZCk8Cq` | **1** — `7712690550285028629` «ya lo hicimos» |
| Hamaca Azul | `@mottoapp` | `4rQunQzSchcs1646QLgN` | **8** — 6 «no me gusta» + 2 «ya lo hicimos» |
| Hamaca Shop | `@elcapitanc1` | `fMZWiESIjJFyJhT1sxK8` | **3** — 3 «ya lo hicimos» |

Notas de las entradas de Hamaca Azul: `7623339270215879944` (104.5K) es **«no me gusta»** porque es un
四字熟語 con significados «feos» (醜い意味をもつ四字熟語), portada de crepúsculo con luna (Arturo, 2026-12-06).

## Huecos detectados al 2026-12-06 (pendientes de que Arturo decida)

- **Totocha:** la referencia que **sí** usamos, `7713027309367823617` («Energía femenina oscura»), **no está**
  marcada como «ya lo hicimos» en la app. La descartada por ahora (`7712867998146596117`, 4.1K, «la mujer que
  no persigue ni suplica») tampoco: solo vivía en [[nicho-totocha]] como idea apartada.
- Arturo dijo que las referencias que mandó «o ya las hicimos o están en el blacklist»; verificado en la app,
  **dos de ellas no aparecen ni hechas ni bloqueadas**: `7712956738693057813` (1.7K, dark feminine energy) y
  `7714438649877679366` (2.2K, «4 actitudes para hacer que un hombre te extrañe»). Estado real y qué falta:
  ver [[nicho-totocha]].
