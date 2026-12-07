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

Posts que Arturo **no quiere hacer** (no le gustan) o que **ya se hicieron**. Es la lista que decide qué
referencias se pueden proponer para un carrusel o un video.

## LA REGLA (los dos pasos, siempre)

1. **Antes de proponer una candidata:** leer la blacklist **del canal** (la de su cuenta de referencia). Si el
   post está ahí —por **`no me gusta`** o por **`ya lo hicimos`**—, **no se propone**.
2. **Cuando un post se hace o se publica:** agregar **esa entrada** a la blacklist del canal con
   `reason: "ya lo hicimos"` (mismo `postId` y `url`, con `at` de la fecha). Así no se vuelve a proponer ni se
   repite por descuido.

Vale para carruseles y videos, de cualquier canal.

## Dónde vive (la fuente de verdad es la app)

En ttchop3 hay **una blacklist por cuenta de referencia**:

```
users/{uid}/channels/{cid}/references/{refId}.blacklist[] = { postId, url, reason, at }
```

- `reason` es **`no me gusta`** o **`ya lo hicimos`**.
- El documento `references/{refId}` lleva la `url` de la cuenta de referencia (p. ej. `@atraccionfemenina`).
- Lectura y escritura con el token del CLI de Firebase ([[ttchop3-acceso-agentes]]); en la app se cargan con el
  botón **Blacklist** de cada cuenta de referencia.

## Estado al 2026-12-06 (leído de la app)

| Canal | Cuenta de referencia | `refId` | Entradas |
|---|---|---|---|
| Totocha | `@atraccionfemenina` | `rayfIVZ0qzW0dPZCk8Cq` | **1** |
| Hamaca Azul | `@mottoapp` | `4rQunQzSchcs1646QLgN` | **8** (6 «no me gusta» + 2 «ya lo hicimos») |
| Hamaca Shop | `@elcapitanc1` | `fMZWiESIjJFyJhT1sxK8` | **3** («ya lo hicimos») |

Ejemplo de entrada: `7623339270215879944` (104.5K, @mottoapp) es **«no me gusta»** — es un 四字熟語 con
significados «feos» (醜い意味をもつ四字熟語), portada de crepúsculo con luna (Arturo, 2026-12-06).

## Pendiente: paso 2 sin hacer

- **Totocha:** `7713027309367823617` («Energía femenina oscura») **ya se hizo** y no está marcado; tampoco la 4.1K
  `7712867998146596117` (descartada) ni `7712956738693057813` (dark feminine energy: carrusel de 3 láminas
  hecho y entregado el 2026-12-06, Telegram 7465–7467). Detalle por post: [[nicho-totocha]].
- **La regla aplicada (2026-12-06):** al registrar el carrusel «Cómo actuar cuando un hombre te ignora»
  (`7716027411292327188`) se agregó su entrada al blacklist **en el mismo paso**: de **1 a 2** entradas, con
  `url`/`platform`/`tags` intactos (PATCH con `updateMask.fieldPaths=blacklist`).
