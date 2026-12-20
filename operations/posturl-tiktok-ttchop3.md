---
title: postUrl de un post de TikTok → publicación de ttchop3
created: 2026-12-10
updated: 2026-12-10
type: runbook
tags: [tiktok, ttchop3, posturl, metricas, hamaca-shop, automatizacion]
status: active
confidence: high
related: [ttchop3-acceso-agentes, ttchop3-pasos-sin-llm, codigos-video-hamaca-shop, costo-tokens-ia, tiktok-captcha-regla]
---

# postUrl de un post de TikTok → publicación de ttchop3

Para **cruzar un post real de TikTok con su caso en ttchop3** y ver después **cuál video funcionó
mejor**. Hasta hoy era imposible: la publicación de ttchop3 guarda en **`postUrl` el link del video de
REFERENCIA** (el del creador que se recreó, p.ej. `@elcapitanc1`) y **`metrics` vacío**. Es la
**palanca 1** del plan de costo ([[costo-tokens-ia]]): sacar la URL a mano es mecánico y repetitivo.

Son **dos herramientas**, una para cada mitad:

## 1. Sacar la URL — `tiktok-driver post-url <fila>` (repo **cacho**)

`cacho/tools/tiktok-driver/tiktok-driver`. Del **celular** (VPS → Pi → adb). Flujo verificado:
**Perfil → icono de la cuadrícula → miniatura de la fila N → se abre el video → Share (riel
derecho) → «Copy link» → portapapeles con AdbClipboard → redirección a la URL canónica.**

```sh
$ tiktok-driver post-url 1
{"row": 1, "url": "https://www.tiktok.com/@hamaca.shop/video/7717601883342294292", "id": "7717601883342294292", "handle": "@hamaca.shop"}
```

- La **cuadrícula del perfil** es la de los videos publicados, **más nuevo primero** (fila 1 = el último).
- Filas y columnas se **detectan en la captura** (bandas de contenido separadas por líneas blancas),
  no con coordenadas fijas: el encabezado del perfil cambia de alto según cargue la sección de Shop.
- TikTok copia una URL **corta** (`vt.tiktok.com/...`); el driver sigue la redirección para la
  canónica `https://www.tiktok.com/@<cuenta>/video/<id>`.
- El «Share» del riel y «Copy link» se ubican **por OCR** (su `x`/`y` cambian entre videos).
- La hoja de Share dispara un **diálogo de contactos**: se cierra con **«Don't allow»** (nunca conceder).

### Pitfalls del teléfono (medidos)

- **La cuadrícula está detrás de un icono**, no en el scroll: en el perfil, el **primer icono de la
  fila** (≈`64,710`) la abre; el scroll normal lleva al escaparate.
- **Las vistas híbridas de Shop atrapan el ATRÁS:** la página de campaña del Creator Center no se
  cierra con BACK **ni relanzando**; se sale con **`am force-stop com.zhiliaoapp.musically`** (por eso
  `post-url` relanza al inicio).
- El **thumbnail** se toca en el **centro**; entre filas no abre nada.
- **Captcha = PARAR y avisar** ([[tiktok-captcha-regla]]); todo este flujo va por el **celular**, no
  por el navegador del Pi.

## 2. Escribir el `postUrl` — `scripts/posturl-set.mjs` (repo **ttchop3**)

Entrada **explícita** (el emparejamiento post ↔ publicación **lo confirma Arturo**, no se adivina):

```sh
# ver las publicaciones del canal (para confirmar cuál es cuál)
node scripts/posturl-set.mjs --channel "Hamaca Shop" --list
# dry-run por defecto: dice qué escribiría y el postUrl ANTERIOR
node scripts/posturl-set.mjs --channel <cid|nombre> --publication <pid|nombre> \
     --url "https://www.tiktok.com/@hamaca.shop/video/<id>" [--metrics '<json>'] [--write]
```

- **`--dry-run` por defecto**; `--write` aplica. Escribe **solo** `postUrl` (+`metrics` si se pasa)
  con **`updateMask`** — no pisa el resto del documento — y **guarda el valor anterior** (es el link
  de referencia, no se pierde).
- **Verifica con lectura de vuelta.** Token: la **sesión local de `firebase login`** en vps-projects
  (lo refresca `qa/admin.mjs`), igual que [[ttchop3-acceso-agentes]] y [[ttchop3-pasos-sin-llm]].

## Estado (2026-12-10)

- **Extracción verificada en vivo** para los 3 posts de hoy de @hamaca.shop (cuadrícula, más nuevo primero):

  | fila | hora JST | título JP | id del post |
  | --- | --- | --- | --- |
  | 1 | 18:17 | 2in1シェーバーの偽物に注意。本物の見分け | `7717601883342294292` |
  | 2 | 15:49 | 男の2台目にメッシュの電動シェーバー | `7717563861850770709` |
  | 3 | 13:09 | 2in1シェーバーの偽物に注意。本物の見分け | `7717522686301277460` |

- **Camino de escritura verificado** con un **PATCH idempotente** (escribe el valor que ya estaba) +
  lectura de vuelta en `tiktok-7716596478952738066` — sin cambiar datos.
- **PENDIENTE: la escritura de los 3 `postUrl`.** El emparejamiento post ↔ publicación es **lectura
  por contenido y Arturo debe confirmarlo** antes de escribir. Propuesto (publicación actual del link
  de `@elcapitanc1` → nuevo link propio):

  | post (id) | publicación ttchop3 | postUrl nuevo |
  | --- | --- | --- |
  | 18:17 · `7717601883342294292` | `tiktok-7716592916902268178` «Rasuradora 2en1 — Cómo saber si es la ORIGINAL» | `https://www.tiktok.com/@hamaca.shop/video/7717601883342294292` |
  | 15:49 · `7717563861850770709` | `tiktok-7716596478952738066` «Rasuradora 2en1 (rosa) — la vieja con bacterias» | `https://www.tiktok.com/@hamaca.shop/video/7717563861850770709` |
  | 13:09 · `7717522686301277460` | `tiktok-7677875555370339605` «Rasuradora 2en1 — ¿Cuál es la FALSA? (el cabezal que no corta)» | `https://www.tiktok.com/@hamaca.shop/video/7717522686301277460` |

  Nota: los dos posts de las 13:09 y 18:17 tienen el **mismo título JP** y se distinguen solo por el
  contenido del video — ahí está la ambigüedad que Arturo confirma. Existe además
  `tiktok-7716592916902268178-copy` («...la ORIGINAL (copia)») con el mismo `postUrl` viejo; **no se
  toca** salvo que él lo pida.

## Vía nueva (2026-12-20): la extensión de ttchop3 + TikTok Studio

Este runbook sigue sirviendo para sacar la URL a mano desde el celular, pero desde el 2026-12-20 hay un camino
mucho más corto y sin adb: la **extensión de ttchop3** captura la respuesta de TikTok Studio
(`/creator/manage/item_list`), que trae por video **el item_id (el link), la fecha de publicación con hora, la
duración y los contadores** (views, likes, comentarios, compartidos, favoritos).

- **Emparejamiento** post ↔ publicación: por **duración** (±0.03 s) y **fecha** (el post sale el mismo día o
  después de crear la ficha); en los empates manda el orden de las fechas. Con eso cuadraron las 26 fichas con
  montaje del canal Hamaca Shop (0 duplicados).
- **Escritura**: `ttchop3/scripts/metricas-tiktok-set.mjs` — escribe `postUrl`, `postId`, `published: true`,
  `publishedAt` y **`metrics`** (array `[{capturedAt, source, publishedAt, durationS, views, likes, comments,
  shares, favorites}]`, una captura por subida, para tener histórico) con `updateMask`, dry-run por defecto y
  verificación leyendo de vuelta.
- **Estado**: 23 publicaciones ya escritas y verificadas (2026-12-20); 3 quedaron pendientes de que Arturo
  confirme el emparejamiento (los casos «49 B», «33 B» y «40 B»).
- **Pendiente de código (fase 2)**: el **botón en la extensión** para subir esas métricas a Firebase sin pasar el
  JSON a mano.

## Dónde vive la información (para que cualquier agente la encuentre sin preguntar)

- **El dato está en ttchop3**, en las publicaciones: `postUrl`, `postId`, `published`, `publishedAt` y **`metrics`**
  (array con una captura por subida: `{capturedAt, source, publishedAt, durationS, views, likes, comments, shares,
  favorites}`). Con eso, cualquier agente que lea Firestore saca el ranking y el **delta** de cada video.
- **Cómo se lee sin agente**: `ttchop3/scripts/metricas-tiktok-ranking.mjs <cid>` (repo, commit `0e06f87`) imprime,
  por canal, el ranking por vistas usando la captura **más reciente** de cada publicación, con el **delta** desde la
  primera lectura y el total del canal. Canal Hamaca Shop: `Fbf0gEmVBtRtNbe6NP6M`.
- **Cómo se escribe**: `ttchop3/scripts/metricas-tiktok-set.mjs <archivo.json> [--write]` (dry-run por defecto,
  `updateMask`, verificación leyendo de vuelta) y, a diario, el **botón flotante** de la extensión en TikTok Studio.
- **La forma de `metrics` es la decisión de modelo** que faltaba desde el diseño de ttchop3; quedó fijada el
  2026-12-20 y es la que hay que respetar al añadir capturas (el histórico no se pisa: se añade).
- Estado al 2026-12-20: canal Hamaca Shop con **26 publicaciones conectadas** (todas las que tienen montaje) y
  **455.705 views** acumuladas en el canal; el mejor video es el de la referencia @elcapitanc1 (361.556 views).
