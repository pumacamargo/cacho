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

### Montaje del producto B (reusa la receta del A)

1. **Clips**: bajar de Storage las 5 grabaciones de la serie B (`05B…09B`) a `clips/`, junto con las 4
   «pelapapas» (que no cambian) y la **misma voz** (`audio/voz_1p2x.mp3`, PumaVoice01 1.2×).
2. **Receta**: copia de la del A con los `src` de los shots 5–9 apuntando a la serie B. **Los `trimStart`
   son por CONTENIDO**: los del A sirven casi todos, pero hay que mirar la hoja de contacto de cada clip B;
   en esta corrida **solo el shot 8 hubo que moverlo** (en A el cabezal está a 0.3 s; en 08B a ~2.5 s → se
   usó 2.5–3.57). Los **durations de cada corte están fijados por el shot** (el audio manda): solo se mueve
   el inicio.
3. **Base**: `collage_builder.py recipe.json` → 1080×1920 · 30 fps · **932 cuadros · 31.098 s** (idéntico al
   base A final: mismo número de cuadros).
4. **Rótulos**: copiar la base a `ttchop-post_templates/public/<caso>_B_base.mp4` y `props.json` con
   `videoSrc` cambiado; `npx remotion render index.ts caption-overlay <raw> --props=props.json --crf=18`
   (~5 min). Misma voz ⇒ mismos tiempos de caption.
5. **Remux**: `ffmpeg -i <raw> -i <base> -map 0:v -map 1:a -c copy final` → **933 cuadros · 31.1 s · 36.3 MB**;
   audio **media −17.6 dB / pico −0.9 dB** (idéntico al A).
6. **Preview**: `-ss 0.4 -t 3 -vf scale=480:-2 -r 15 -an -crf 31` (~100 KB).
7. **Registro**: subir el MP4 a `modules/13/` y el preview a `media/preview/`, escribir **13** (con
   `inputs` = 01–04 + 05B–09B) y **14**, y `previewUrl`. Verificar con `Range: 0-99` (206).

**Pendiente para que el video B sea real (no es parte de la prueba):** el **guion (8)**, el **producto (6)**
y el **copy (15)** siguen siendo los del producto A — sus afirmaciones (p. ej. «0.05mm極薄メッシュ») no
aplican a B y hay que reescribirlos; igual la portada si el claim cambia.

**Entregado** por Telegram como video (`message_id` 9314).
