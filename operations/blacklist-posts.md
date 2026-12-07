---
title: Blacklist de posts (por canal de referencia)
created: 2026-12-06
updated: 2026-12-07
type: operacion
tags: [tiktok, blacklist, ttchop3, por-canal]
status: active
related: [ttchop3, nicho-totocha, cuentas-tiktok-shop-affiliate]
---

# Blacklist de posts (por canal de referencia)

Posts que Arturo **no quiere hacer** (no le gustan) o que **ya se hicieron**. Es la lista que decide qué
referencias se pueden proponer para un **carrusel**.

## LA REGLA (los dos pasos, siempre)

1. **Antes de proponer una candidata:** leer la blacklist **del canal** (la de su cuenta de referencia). Si el
   post está ahí —por **`no me gusta`** o por **`ya lo hicimos`**—, **no se propone**.
2. **Cuando un post se hace o se publica:** agregar **esa entrada** a la blacklist del canal con
   `reason: "ya lo hicimos"` (mismo `postId` y `url`, con `at` de la fecha). Así no se vuelve a proponer ni se
   repite por descuido.

Vale **solo para carruseles** (de cualquier canal). Los **videos NO se blacklistean** (corrección de
Arturo, 2026-12-07): la blacklist marca posts de referencia que ya se rehicieron **como carrusel**.

## Checklist de cierre (no des nada por terminado sin esto)

Cuando termines un **carrusel** basado en un post de referencia —**antes** de decir «listo»—:

1. Agrega la entrada a la blacklist **del canal**: `reason: "ya lo hicimos"`, con el `postId` y la `url` del post.
2. **Léelo de vuelta** y confirma: la entrada está, y `url` / `platform` / `tags` siguen intactos.

> **Alcance:** esto aplica a **carruseles**. Un **video** hecho a partir de una referencia **no** se marca
> (los videos no entran a la blacklist).
3. Dilo en el mensaje de cierre con el conteo **antes → después** (p. ej. «9 → 10 entradas»).

**La marca es parte de la entrega, no un extra.** Si el trabajo se entregó y el post no está marcado, la
entrega está **incompleta**. El paso 2 es el que se olvida, y sin él el post se vuelve a proponer y se repite
el trabajo. Arturo lo tuvo que preguntar («¿ya lo taggeaste como terminado?», 2026-12-07): ningún agente debe
cerrar un trabajo sin haber escrito esa entrada.

## Dónde vive (la fuente de verdad es la app)

En ttchop3 hay **una blacklist por cuenta de referencia**:

```
users/{uid}/channels/{cid}/references/{refId}.blacklist[] = { postId, url, reason, at }
```

- `reason` es **`no me gusta`** o **`ya lo hicimos`**.
- El documento `references/{refId}` lleva la `url` de la cuenta de referencia (p. ej. `@atraccionfemenina`).
- Lectura y escritura con el token del CLI de Firebase ([[ttchop3-acceso-agentes]]); en la app se cargan con el
  botón **Blacklist** de cada cuenta de referencia.

## Estado al 2026-12-07 (leído de la app)

| Canal | Cuenta de referencia | `refId` | Entradas |
|---|---|---|---|
| Totocha | `@atraccionfemenina` | `rayfIVZ0qzW0dPZCk8Cq` | **2** («ya lo hicimos») |
| Hamaca Azul | `@mottoapp` | `4rQunQzSchcs1646QLgN` | **10** (6 «no me gusta» + 4 «ya lo hicimos») |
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
- **Hamaca Azul (2026-12-07):** quedaron marcados los dos que se hicieron de `@mottoapp` — `7390699215510326545`
  (el retrato B/N de DiCaprio, que Arturo avisó que ya había hecho) y `7469337063662406930` (el carrusel de 9
  láminas de esa sesión): de **8 a 10** entradas. Arturo tuvo que preguntar si ya estaban marcados → de ahí
  sale el **Checklist de cierre** de arriba.
