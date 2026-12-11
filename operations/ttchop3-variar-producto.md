---
title: Variar una publicación por producto (caso multiproducto) en ttchop3
created: 2026-12-11
updated: 2026-12-11
type: runbook
tags: [ttchop3, video, runbook, automatizacion]
status: active
confidence: high
related: [ttchop3-pasos-sin-llm, ttchop3-llenar-publicacion, ttchop3-acceso-agentes]
---

# Variar una publicación por producto (caso multiproducto)

Un **caso multiproducto** (módulo 3 con `multiproduct: true`) trae en el **módulo 5** las grabaciones de
**tres productos** en series **A/B/C** — no son variantes de la misma toma, son **tres productos distintos**
— y por eso da **hasta tres videos**, uno por producto. Para producir el del otro producto **sin rehacer
nada** se **duplica** la publicación y se **cambia la serie** de grabaciones.

## Regla (lo que copia y lo que no)

- **Duplicar** copia el trabajo —nombre, parámetros, producto, guion, desmenuzado, **mapa de grabaciones**
  (7) y **rutas** del media (5)— y **no** el resultado de publicación: `status`, `published`, `postUrl`,
  `metrics`, `costs` y los módulos **16 y 17**. Es la función **`duplicatePublication`** de la app
  (`ttchop3/src/lib/project.js`); el script la usa tal cual para que la forma del documento cuadre.
- ⚠️ **El montaje (13) y el 14 SÍ se copian** (la función no los limpia): la copia **nace apuntando al
  video del producto anterior**. Hay que **re-renderizarlo** para el producto nuevo. Consecuencia visible:
  en el estado del canal la copia sale como **`TERMINADO`** aunque su video todavía sea el del otro
  producto — no es un fallo del script.
- **Nombre e id**: `<nombre> A` para el original y `<nombre> B` para la copia; id `<pid>-B`
  (precedente de id legible: `tiktok-7716592916902268178-copy`). *La app, al duplicar desde la UI, pone
  `«<nombre> (copia)»`; aquí el sufijo es la letra del producto.*

## Procedimiento

Script **`tools/ttchop3/tot3_variar_producto.mjs`** (copia en `vps-projects:/root/tot3_variar_producto.mjs`).
Corre en **vps-projects** (necesita el token del CLI de Firebase y el `src/lib/project.js` de la app):

```bash
node tot3_variar_producto.mjs <srcId> <letraOrigen> <letraDestino> <sufijoId> [--write]
# ejemplo — caso 33, del producto A al B:
node tot3_variar_producto.mjs tiktok-7713361824346852626 A B -B            # dry-run
node tot3_variar_producto.mjs tiktok-7713361824346852626 A B -B --write    # escribe
```

Qué hace, en orden:

1. **Renombra el original** (`<nombre> A`) — campo `name` y `modules.3.data.name`.
2. **Duplica** con `duplicatePublication(source, 'B')` y le pone el nombre `<nombre> B`.
3. **Quita del módulo 5** las grabaciones de la serie **origen** y **del módulo 7** las filas que
   apuntaban a esa serie. Se casan **por la ruta del objeto** (el `path`), **no** por el nombre del
   archivo: en el 7 el nombre puede faltar (`finalName` vacío).
4. **Escribe**: PATCH del original (`name`, `modules`, `updatedAt`) y creación de la copia con
   `documentId` explícito.
5. **Relee** ambas publicaciones y reporta nombre, series del módulo 5 y filas del 7.

## Qué NO cambia (decisión de Arturo, 2026-12-11: «dejándole todo igual»)

- **Producto (6)**, **guion (8)**, **desmenuzado (4)** y **copy (15)** se quedan como estaban: son del
  producto anterior y hay que rehacerlos para el nuevo.
- Las **otras series se conservan**: en el caso 33 la copia quedó con `pelapapas + B + C` (el C ya estaba
  en el original). Si se quiere el duplicado **solo** con la serie del producto, se quitan también.

## Pitfalls

- **Token del CLI de Firebase vencido (~1 h)** → el GET devuelve un cuerpo sin `fields` y el script parece
  fallar con «cannot read properties of null». Refrescar (`firebase projects:list`) **antes** de la tanda.
- **El `dec` de los scripts decodifica UN valor, no el mapa de campos**: hay que mapear
  `Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, dec(v)]))`. Sin eso, `fields` entero cae en
  el `return null` del decodificador y el síntoma es «documento nulo», no un error de decodificación.
- **El montaje heredado** (arriba): la copia hay que re-renderizarla; no cerrar el caso sin eso.

## Primera corrida (2026-12-11) — caso 33, producto A → B

- **Original** `tiktok-7713361824346852626` → «Mini rasuradora — adiós a las cuchillas que irritan **A**»
  (m5 19 grabaciones: sin serie, A, B, C).
- **Copia** `tiktok-7713361824346852626-B` → «…**B**» (m5 **14**: 4 pelapapas + 5 B + 5 C; m7 14 filas).
- Enlaces: `ttchop3.web.app/channel/Fbf0gEmVBtRtNbe6NP6M/publication/<id>` (los dos 200).
- Pendiente de la prueba: re-renderizar el montaje con la serie B y rehacer producto/guion/copy.
