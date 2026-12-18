---
title: Zonas seguras para texto en video vertical 9:16 (1080×1920)
created: 2026-12-18
updated: 2026-12-18
type: runbook
tags: [runbook, negocio, video, tiktok, referencia]
status: active
confidence: high
related: [clipping-campana-01-tastebuds, hooks-para-inicio-de-video, proyecto-clipping]
---

# Zonas seguras para títulos, subtítulos y overlays en video vertical

Dónde poner el texto en un clip **1080×1920** para que la interfaz de la app no lo tape. Nace de que Arturo
preguntó si esto ya estaba documentado: **estaba, pero desactualizado y solo para carruseles** (ver abajo).

Investigación del agente `research` (2026-12-18), **verificada por el padre**: la cita de Meta y la de YouTube
se comprobaron en las fuentes oficiales, y las cifras de TikTok se confirmaron en cuatro mediciones
independientes de su plantilla (ver «Fuentes y niveles de confianza»).

> **Hecho que ordena todo: ninguna plataforma publica una zona segura "orgánica".** Todas las cifras oficiales
> son de **anuncios**, y para un clip orgánico la referencia correcta *es* la de anuncios: la interfaz que tapa
> el cuadro es la misma (rail derecho, caption abajo, tabs arriba); el anuncio solo añade el botón CTA, así que
> su zona es más restrictiva = el lado seguro del error.

## La regla única (lo que hay que memorizar)

```
15 % arriba (288 px)   35 % abajo (672 px)   11 % a los lados (120 px)
rail derecho ensanchado a 300 px (28 %) por debajo de y = 840
con ancla de producto en TikTok Shop: 42 % abajo (812 px)
```

Caja útil: **x 120–888, y 288–840** para títulos (768 × 552 px) y **x 120–780, y 1000–1240** para subtítulos
(660 × 240 px). Respetando eso, el mismo master sirve para TikTok, Reels y Shorts sin variantes.

## Tabla por plataforma

| Plataforma | Arriba | Abajo | Izq. | Der. |
|---|---|---|---|---|
| **TikTok** (plantilla oficial In-Feed, abr-2025) | 240 px · 12,5 % | 660 px · 34,4 % | 120 px · 11,1 % | 120 px; **300 px por debajo de y 840** |
| **Instagram / FB Reels** (Meta Ads Guide) | 269 px · 14 % | 672 px · 35 % | 65 px · 6 % | 65 px · 6 %; esquina inf. der. 227 × 768 px |
| **Reels con disclaimer** | 269 px | **768 px · 40 %** | 65 px | 65 px |
| **YouTube Shorts** (FAQ oficial de Shorts Ads) | 192 px · 10 % | 480 px · 25 % | 0 | 108 px · 10 % |
| **YouTube, plantilla estricta** (Google Ads Help) | **288 px · 15 %** | **672 px · 35 %** | 48 px · 4,4 % | 192 px · 17,8 % |
| **TikTok Shop** (plantilla «In-Feed with Anchor») | 252 px · 13,1 % | **812 px · 42,3 %** | 120 px | 240 px por debajo de y 360 |

El margen de TikTok Shop **crece con el largo del caption**: 4 líneas → 1 014 px abajo.

## Por elemento

- **Hook / título:** empieza en **y ≥ 288** y vive hasta y ≈ 560. Dos líneas de 84–96 px caben de sobra.
- **Subtítulos:** banda media, **y 1000–1240**, x 120–780, máximo dos líneas. **Quemados**, y **apagar los
  automáticos** de la app al publicar (los nativos de TikTok caen al pie y se enciman con los quemados).
- **Overlays / CTA / stickers:** dentro de **x 120–780, y 288–1240**; **nunca** en la esquina inferior derecha
  (ahí se apilan el rail de botones, el audio y el CTA de la plataforma).
- **Prohibido:** texto a la derecha de **x 888** (y de x 780 por debajo de y 840); texto por debajo de **y 1240**.

## Reglas prácticas

1. Diseña con la caja única (**15 / 35 / 11**): cumple las tres plataformas sin versiones extra.
2. El hook **no** va «a 150 px del borde»: en TikTok eso cae bajo la franja de tabs (240 px) y en Reels bajo la
   barra de estado (269 px) — se ve en el editor y desaparece en el teléfono.
3. Los subtítulos van a **media altura**, no al pie: el pie de las tres apps está ocupado entre 660 y 672 px.
4. Deja **120 px a los lados** por recorte, no por estética: en un 21:9 se recortan ~129 px por lado (los 65 px
   que pide Meta ya están fuera de cuadro en un Samsung alto).
5. Un clip **con ancla de Shop es otro render**: sube el margen inferior a 812 px y el rail derecho arranca en
   y 360.
6. El **notch no cambia la regla** (la barra de estado ~111 px y el gesto inferior ~70 px quedan dentro de los
   márgenes oficiales); solo la confirma.

## Lo que esta página corrige

La regla anterior —**18 % abajo / 15 % derecha / 10 % arriba**, registrada el 2026-12-03 para carruseles
estáticos 1080×1440— **está desactualizada y es solo para imágenes**:

| Franja | Antes | Necesidad real en video 1080×1920 | Déficit |
|---|---|---|---|
| Abajo | 18 % = 346 px | 660–672 px (812 con ancla Shop) | **314–326 px** |
| Derecha | 15 % = 162 px | 192–300 px | 30–138 px |
| Arriba | 10 % = 192 px | 240–288 px | 48–96 px |

Para **carrusel/foto** la vieja sigue sirviendo como aproximación, pero conviene subirla a
**12 % arriba / 22 % abajo / 11 % derecha**.

## Fuentes y niveles de confianza

**Oficial, cita literal (verificada por el padre):**

- Meta, Ads Guide de Reels: *«Consider leaving at least 14 % of the top, 35 % of the bottom, and 6 % on each
  side…»* → 269/672/65 px en 1080×1920. Y su Help Center: *«if you're including disclaimers… leave the bottom
  40 %»*.
- Google, FAQ de YouTube Shorts Ads: *«Avoid placing critical elements in the top 10 %, the bottom 25 %, and the
  right-hand 10 % of the frame»* → 192/480/108 px. La **plantilla estricta** (Google Ads Help, «square and
  vertical video») marca 288/672/48/192 px; la página oficial confirma que existe la imagen del *«red safe
  area»* para vertical.
- TikTok **publica plantillas descargables, no píxeles en texto**; su propia nota dice que la zona depende del
  largo del caption.

**Medido por terceros sobre el archivo oficial (coinciden entre sí — cuatro fuentes independientes):**
TikTok 240/660/120 y el rail de 300 px bajo y 840. La plantilla de TikTok cambió en **abril 2025**: las cifras
**254 / 707 / 122 / 242** que circulan por todas partes son la **retirada** (si aparecen en una guía, está
vieja). TikTok Shop (252/812) es medición de la plantilla «with Anchor», no una cifra publicada.

**Cifras que NO se deben usar:** 254/707/122/242 (retirada) · 130/484/140/44 («regla del pulgar», no cubre el
rail) · 100/150/120 (demasiado optimista).

## Cómo se usa en nuestro pipeline

- El hook propio de los clips se compone con Pillow + ffmpeg (ver [[clipping-campana-01-tastebuds]] y el skill
  `clipping-autoclip`): **`TOP_Y` = 288** (15 % del alto). Con 150 px —lo que se usó en la primera versión— el
  hook cae bajo la franja de tabs de TikTok y desaparece en el teléfono.
- **Los subtítulos que quema AutoClip caen al pie: están FUERA de la banda segura.** Medido en el clip 01:
  el bloque blanco quedaba en y ≈ 1710–1790 cuando el límite es 1240 (ahí dibujan usuario, descripción y
  música). Desde el clip 01 se renderiza con **`--no-subtitles`** y los subtítulos se queman nosotros desde el
  `.srt`, en la banda media, con un **ASS** (`MarginV = 690` → el bloque se apoya en y 1230, dos líneas máximo,
  x 120–780). Script: `D:\staging\autoclip\compose_final.py`.
- Los **captions automáticos de la app deben quedar apagados** al publicar: los quemados ya están en cuadro.
