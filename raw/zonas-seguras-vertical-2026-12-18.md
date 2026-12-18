---
title: Zonas seguras en video vertical — reporte crudo del agente research (2026-12-18)
created: 2026-12-18
updated: 2026-12-18
type: raw
tags: [referencia, video, tiktok]
status: active
confidence: high
related: [video-vertical-zonas-seguras, clipping-campana-01-tastebuds]
---

> Reporte crudo del agente **research**, pedido por Arturo el 2026-12-18. El resumen curado —y **verificado por
> el padre**— está en [[video-vertical-zonas-seguras]]; aquí queda el texto completo con sus fuentes y sus
> propias salvedades sobre lo que no pudo comprobar.

# Zonas seguras de texto en video vertical 9:16 (1080×1920)

Investigación para clips que se publican en TikTok, Instagram Reels y YouTube Shorts a la vez.
Fecha del reporte: 2026-12-18. Host: vps-tools. Todas las cifras en píxeles sobre lienzo 1080×1920,
con el porcentaje del alto (1920) o del ancho (1080) al lado.

**Hallazgo que ordena todo lo demás:** ninguna plataforma publica una zona segura "orgánica".
Todas las cifras oficiales que existen son de **anuncios** (TikTok Ads Manager, Meta Ads Guide,
Google Ads Help). Para un clip orgánico la referencia correcta es la de anuncios, porque la interfaz
que tapa el video (rail derecho, caption abajo, tabs arriba) es la misma, solo que el anuncio añade
el botón CTA y por eso su zona es *más* restrictiva — es el lado seguro del error.
Fuente: https://www.solidlabs.com/social-safe-zones ("There is no official organic safe zone.
Every safe-zone figure any platform publishes is scoped to advertising.")

---

## 1. Tabla de zonas seguras por plataforma

Margen = franja que hay que dejar **libre de texto, logos y caras**. "Caja útil" es lo que queda.

| Plataforma | Margen arriba | Margen abajo | Margen izq. | Margen der. | Caja útil resultante |
|---|---|---|---|---|---|
| **TikTok** (in-feed / Spark, plantilla oficial abr-2025) | 240 px · 12,5 % | 660 px · 34,4 % | 120 px · 11,1 % | 120 px · 11,1 %; **300 px (27,8 %) por debajo de y=840** | x 120–960, y 240–1260 = **840 × 1020** (arriba de y 840); x 120–780 (abajo) |
| **Instagram Reels / FB Reels** (Meta Ads Guide, 9:16) | 269 px · 14 % | 672 px · 35 % | 65 px · 6 % | 65 px · 6 %; esquina inf. der. **227 × 768 px** (21 % ancho × 40 % alto) desde x 853 / y 1152 | x 65–1015, y 269–1248 = **950 × 979** |
| **Instagram Reels con disclaimer** | 269 px · 14 % | **768 px · 40 %** | 65 px · 6 % | 65 px · 6 % | y 269–1152 |
| **YouTube Shorts** (cifra oficial del FAQ de Shorts Ads) | 192 px · 10 % | 480 px · 25 % | 0 | 108 px · 10 % | x 0–972, y 192–1440 = 972 × 1248 |
| **YouTube Shorts** (plantilla PNG de Google Ads Help, más estricta) | 288 px · 15 % | 672 px · 35 % | 48 px · 4,4 % | 192 px · 17,8 % | x 48–888, y 288–1248 = **840 × 960** |
| **TikTok Shop / con ancla de producto** (plantilla "In-Feed with Anchor", medida) | 252 px · 13,1 % | **812 px · 42,3 %** | 120 px · 11,1 % | 120 px; **240 px por debajo de y=360** | x 120–960, y 252–1108 = 840 × 856 |

Notas de la tabla:

- **TikTok.** Las cifras 240/660/120 salen de **su propia plantilla descargable** ("In-Feed Standard
  Version LTR"), leída por conteo de píxeles transparentes. Dos lectores independientes coinciden
  (solidlabs y clipsdk, ambos con script propio), y los rótulos impresos en la plantilla en su lienzo
  nativo 720×1280 dicen 160/440/80/120 — que escalados a 1080×1920 dan exactamente 240/660/120/180.
  **Las cifras 254/707/122/242 que circulan por todas partes son la plantilla retirada**: TikTok la
  cambió en abril de 2025 sin anunciarlo. Si encuentras esas cifras en una guía, está desactualizada.
- **TikTok, escalón derecho.** El rail de botones no es una franja vertical constante: de y=840 hacia
  abajo ocupa 300 px de ancho (27,8 %). Por eso la caja útil es una **L**, no un rectángulo.
- **YouTube: hay dos juegos de cifras y ambos son de Google.** El FAQ oficial de Shorts Ads dice
  literalmente "top 10 %, bottom 25 %, right-hand 10 %" (192/480/108). La plantilla PNG de Google Ads
  Help marca 288/672/48/192 (15 %/35 %/4,4 %/17,8 %). La plantilla es más restrictiva porque cubre
  también el title de dos líneas, el botón Suscribirse y el CTA de anuncio. **Recomiendo la estricta.**
- **TikTok Shop.** Desde julio 2025 GMV Max es el único tipo de campaña para Shop y **TikTok no publica
  specs propias de Shop**; lo que hay es la plantilla "In-Feed with Anchor", cuya lectura da 812 px
  abajo con una línea de caption (1 014 px con cuatro líneas: **el margen inferior crece con el largo
  del caption**). Ese dato es medición de tercero sobre archivo oficial → tratarlo como "medido, no
  publicado". Otras fuentes citan 450–480 px; son estimaciones, no lecturas del archivo.

### Por elemento

| Elemento | TikTok | Instagram Reels | YouTube Shorts | Valor conjunto recomendado |
|---|---|---|---|---|
| **(a) Hook / título arriba** | empieza en **y ≥ 240** (arriba de eso, tabs Following/For You + barra de estado) | **y ≥ 269** | **y ≥ 288** (estricto) | **y = 288 (15 %)**; dos líneas a 84–96 px caben hasta y≈480 |
| **(b) Subtítulos / captions** | banda media: **y 1000–1240**, nunca debajo de **y = 1260** | nunca debajo de **y = 1248** (1152 con disclaimer) | nunca debajo de **y = 1248** | **y 1000–1240**, x 120–780 (660 px de ancho) |
| **(b') Subtítulos automáticos de la app** | la pista nativa de TikTok cae **cerca del borde inferior**, justo sobre la descripción → choca con subtítulos quemados abajo | el sticker de captions se pone donde lo arrastres | subtítulos automáticos abajo, mismo problema | **quemar subtítulos en banda media y apagar los automáticos** al publicar |
| **(c) Overlays / CTA / stickers** | por encima de y 1248 y a la izquierda de x 780 (abajo de y 840) | dentro de x 65–1015, y 269–1248 | dentro de x 48–888, y 288–1248 | **x 120–780, y 288–1240**; el CTA nunca en la esquina inferior derecha |
| **(d) Zona prohibida derecha** | x > 960 (arriba de y 840) y x > 780 (debajo) | x > 1015 (+ esquina 227×768) | x > 888 | **nada de texto a la derecha de x = 888**, y **nada a la derecha de x = 780 por debajo de y 840** |
| **(d) Zona prohibida abajo** | y > 1260: usuario, descripción, música, "See more" | y > 1248: usuario, caption, audio, CTA | y > 1248: canal, Suscribirse, título, sound, barra de progreso | **nada de texto por debajo de y = 1240** |

### La caja común (el número que hay que memorizar)

Intersección estricta de las tres plataformas, con la plantilla de YouTube:

```
  y = 288  (15 % del alto)   ← arriba de aquí: tabs, búsqueda, notch
  x = 120  (11,1 % del ancho) ← izquierda: recorte de pantallas altas
  x = 888  (17,8 %)           ← derecha arriba de y 840
  x = 780  (27,8 %)           ← derecha debajo de y 840 (rail de botones)
  y = 1240 (64,6 %)           ← abajo de aquí: usuario, caption, música, CTA
```

- **Banda de títulos:** 768 × 552 px → x 120–888, y 288–840.
- **Banda de subtítulos:** 660 × 240 px → x 120–780, y 1000–1240.
- En porcentajes, la regla única es **15 % arriba / 35 % abajo / 11 % a los lados**, con el rail
  derecho ensanchado al 28 % en el tercio inferior. Eso sustituye al 10/15/18 % antiguo.

---

## 2. Reglas prácticas para un clip que va a las tres plataformas

1. **Diseña con la caja única: 15 % / 35 % / 11 %.** 1080×1920 → 288 px arriba, 672 px abajo,
   120 px a cada lado. Si el clip respeta eso, cumple TikTok, Reels y Shorts sin variantes. Cualquier
   otro número obliga a hacer dos versiones.
2. **El hook vive entre y 288 y y 560.** Ese es el único hueco que las tres plataformas dejan libre
   arriba *y* lejos del rail. Poner el hook "a 150 px del borde superior", como hacíamos, lo mete
   dentro de la franja de tabs en TikTok (240 px) y de la barra de estado en Reels (269 px): se ve en
   el editor y desaparece en el teléfono.
3. **Los subtítulos van a media altura, no al pie.** Banda y 1000–1240, x 120–780, dos líneas máximo.
   El reflejo de "subtítulo de televisión abajo" es el error más caro: el pie de las tres apps está
   ocupado entre 660 y 672 px. Con la banda media también evitas que los subtítulos automáticos de
   TikTok (que caen abajo) se encimen con los tuyos.
4. **Quema los subtítulos y apaga los automáticos al subir.** Si dejas los dos encendidos se
   superponen y ambos se vuelven ilegibles. Los quemados son los únicos que sobreviven al reposteo.
5. **Título de dos líneas: sube, no encojas.** Dos líneas de 84–96 px ocupan ~190 px y caben hasta
   y≈480 sin problema; si necesitas tres líneas, baja el cuerpo o acorta el texto, pero **no** muevas
   el bloque hacia arriba de y 288 ni hacia el rail derecho. En este formato el ancho útil es 768 px,
   así que a 90 px de cuerpo caben ~15 caracteres por línea (~17 a 84 px, ~19 a 72 px): si un título no
   cabe en dos líneas de ese ancho, el título es demasiado largo, no el espacio demasiado chico.
6. **Todo lo interactivo (CTA, precio, sticker) va en x 120–780 y arriba de y 1240, nunca en la
   esquina inferior derecha.** Ahí se apilan el rail de botones, el audio y el CTA de la plataforma;
   es además la zona que Meta reserva explícitamente (227 × 768 px, 21 % × 40 %).
7. **Deja 120 px a los lados no por estética, sino por recorte.** En un teléfono 20:9 el video 9:16
   se amplía para llenar el alto y se recortan ~108 px de cada lado; en 21:9, ~129 px. Con 65 px de
   margen (lo que pide Meta) el texto *ya está* fuera de cuadro en un Samsung alto. 120 px es la
   cifra que sobrevive a 21:9.
8. **Un clip de Shop es otro clip.** Si el mismo video lleva ancla de producto en TikTok Shop, el
   margen inferior salta de 660 a **812 px** (y el rail derecho arranca desde y 360): los subtítulos
   y el precio tienen que subir ~150 px más. No recicles el render de las tres plataformas para Shop.

---

## 3. Fuentes

### Oficiales (documento de la plataforma)

| Cifra | Fuente | Qué dice exactamente |
|---|---|---|
| TikTok 240/660/120 y escalón de 300 px | TikTok Ads Manager Help — *TikTok Auction In-Feed Ads* `https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads` | **Oficial el archivo, no las cifras.** Publica las plantillas .zip "In-Feed Standard LTR" y dice: "Please ensure that the key elements such as text and logos are within the safe zone… The safe zone size is determined by the dimension, the ad caption length and any additional formats used". **No imprime píxeles en el texto.** |
| TikTok, cifras en píxeles | solidlabs `https://www.solidlabs.com/social-safe-zones/tiktok` y clipsdk `https://clipsdk.com/guides/tiktok-safe-zones` | **Terceros.** Ambos leen la plantilla oficial por canal alfa y coinciden en 12,5 % / 34,375 % / 11,111 % = 240/660/120, con escalón a 300 px. Convierten los rótulos 160/440/80/120 del lienzo 720×1280. |
| Instagram/FB Reels 14 % / 35 % / 6 % | Meta Ads Guide (todas las páginas de placement Reels): `https://business-auth.facebook.com/business/ads-guide/update/video/instagram-reels/outcome-engagement/post` | **Oficial, literal:** "Consider leaving roughly 14% of the top, 35% of the bottom, and 6% on each side of your asset free from text, logos, or other key creative elements". |
| Reels con disclaimer 40 % abajo | Meta Business Help Center — *About text overlays and the safe zone for ads on Facebook and Instagram* `https://business.facebook.com/business/help/980593475366490/` | **Oficial:** "If you're including disclaimers on your Reels ads, you should leave the bottom 40% of your ad free from text, logos and other key creative elements." También explica el guardrail amarillo de Ads Manager. **No da porcentajes de los otros márgenes.** |
| Esquina 21 % × 40 % | Meta Ads Guide (misma página de Reels) + lectura en maestrogtm `https://maestrogtm.com/instagram-reels-safe-zone/` | El diagrama de Meta la muestra; los píxeles (227 × 768) son cómputo de terceros sobre las cifras de Meta. |
| YouTube Shorts 10 % / 25 % / 10 % | Google — *YouTube Shorts Ads* FAQ "What are the creative requirements" `https://business.google.com/us/ad-solutions/youtube-ads/shorts-ads/` | **Oficial, literal (leído en la página, FAQ desplegado):** "Avoid placing critical elements in the top 10%, the bottom 25%, and the right-hand 10% of the frame, where the channel name, caption, and engagement buttons reside." |
| YouTube 288/672/48/192 | Google Ads Help — *Use square and vertical video to engage mobile customers* `https://support.google.com/google-ads/answer/9128498` | **Oficial la plantilla**, no las cifras: "Use this image as a reference to ensure important elements… are within the red safe area" + PNG descargable con medidas (el diagrama rotula el lienzo 1080×1920). Los píxeles los lee quien mira el PNG. |
| TikTok Shop sin specs propias | adsandassets `https://adsandassets.com/articles/tiktok-ad-specs` + aliakbarfakhri `https://aliakbarfakhri.com/tiktok-ads-specs/` | **Terceros, coincidentes:** "TikTok publishes no separate file specs for Shop ads… Build the videos to In-Feed specs". Desde julio 2025 GMV Max es el único tipo de campaña Shop. |
| Shop 252/812 | ugc.live `https://ugc.live/tools/tiktok-safe-zone` | **Tercero**, medición de la plantilla oficial "In-Feed with Anchor" (una línea de caption: 252/812/120; cuatro líneas: bottom 1 014). |

### Guías de terceros usadas solo como contraste

- `https://clear-cortex.com/insights/tiktok-safe-zones` — tabla comparada TikTok/Reels/Shorts, coincide con las cifras oficiales.
- `https://www.solidlabs.com/social-safe-zones` — la mejor explicación del asunto "no hay zona orgánica oficial" y del cambio de plantilla de abril 2025.
- `https://quickreel.io/blog/what-are-safe-zones-vertical-video` — admite explícitamente que sus cifras orgánicas están "measured from the rendered interface… not an official spec".
- `https://plastic.audio/instagram-reels-safe-zone/` y `https://dusken.io/tools/instagram-reels-safe-zone` — separan Reels orgánico (220/420/140/60) de Reels ad (269/672/65/65). Útil como referencia, **no oficial**.
- `https://socialk.it/en/blog/tiktok-auto-captions-guide`, `pictory.ai/blog/tiktok-captions`, `cuecaps.com/tiktok-captions` — documentan que los subtítulos automáticos de TikTok caen abajo por defecto y chocan con texto quemado; recomiendan banda media (50–62 % del alto).

### Cifras que circulan y NO debes usar

- **254 / 707 / 122 / 242 px** (TikTok): plantilla retirada en abril 2025.
- **130 / 484 / 140 / 44 px** (TikTok "2025"): aparece en decenas de guías y es una medición de UI orgánica sin plantilla detrás. Subestima el margen inferior real (660–812 px) en más de 170 px.
- **100 px arriba / 150 px abajo / 120 px derecha** (TikTok "regla del pulgar"): demasiado optimista, no cubre ni el rail ni el caption.

---

## 4. Veredicto sobre nuestra regla 18 % / 15 % / 10 %

**Sí, está desactualizada y además es solo para imágenes.** La entrada de bitácora (2026-12-03) la
registra textualmente como pedido para carruseles estáticos 1080×1440 — no dice "video", y con esas
tres franjas se resolvía el problema de entonces. Aplicada hoy a video vertical se queda corta en las
tres franjas:

| Franja | Regla actual | Necesidad real (video 1080×1920) | Déficit |
|---|---|---|---|
| Inferior | 18 % = **346 px** | 660 px (TikTok) a 672 px (Reels/Shorts); 812 px con ancla Shop | **faltan 314–326 px** (una banda entera de subtítulos) |
| Derecha | 15 % = **162 px** | 192 px (YouTube estricto) a 300 px (rail TikTok bajo y 840) | **faltan 30–138 px** |
| Superior | 10 % = **192 px** | 240 px (TikTok) a 288 px (YouTube estricto) | **faltan 48–96 px** |

El 18 % inferior es el error grave: deja el pie de subtítulos exactamente donde la app dibuja usuario,
descripción, música y CTA. En carrusel de imágenes eso pasaba porque el layout de foto de TikTok tiene
una barra inferior más delgada; en video es un tercio del cuadro.

**Corrección propuesta (una sola regla, sustituye a la anterior):**

> **Video vertical 1080×1920 — zona segura: 15 % arriba (288 px), 35 % abajo (672 px), 11 % a los
> lados (120 px), con el rail derecho ensanchado a 300 px (28 %) por debajo de y = 840.
> Con ancla de producto en TikTok Shop: 42 % abajo (812 px).**

Y para carrusel/foto estático, donde el layout inferior es más delgado, mantener la regla vieja está
bien **como aproximación**, pero conviene subirla al menos a **12 % arriba / 22 % abajo / 11 % derecha**
para quedar alineados con el rail real de TikTok (120 px) en vez de los 162 px del 15 %.

---

## 5. Lo que no pude verificar (y por qué)

- **Cifras exactas de píxeles de la plantilla de TikTok**: no las leí yo la plantilla (son .zip de
  PNG; el conteo de alfa lo hicieron solidlabs y clipsdk, y coinciden entre sí y con los rótulos del
  lienzo 720×1280). **No es cita textual de TikTok, es lectura de su archivo.**
- **Zona segura orgánica de cualquier plataforma**: no existe. Ninguna de las tres publica una.
  Todo lo "orgánico" que aparece en guías es medición de pantalla o invención.
- **GMV Max / TikTok Shop**: TikTok no publica specs de Shop. El 812 px viene de leer la plantilla
  "In-Feed with Anchor"; algunas fuentes dicen 450–480 px. Dirección segura: 812.
- **Notch / Dynamic Island**: no hay cifra oficial por dispositivo. Lo que sí es calculable: en un
  iPhone moderno la barra de estado ocupa ~5,8 % del alto (≈111 px a escala 1920) y el gesto inferior
  ~3,6 % (≈70 px); los tres márgenes superiores oficiales (240 / 269 / 288 px) los cubren con holgura,
  así que **el notch no cambia la regla**, solo la confirma.
- **Recorte lateral en pantallas > 9:16**: calculado por geometría (20:9 → ~108 px por lado; 21:9 →
  ~129 px), no citado de una fuente. Explica por qué TikTok pide 120 px de lado y Meta solo 65: Meta
  asume que el video no se recorta, TikTok asume que sí.
- **El archivo `cacho/operations/hooks-para-inicio-de-video.md`**: confirmado que **no** tiene tabla
  de zonas por plataforma para video vertical. Solo una regla de grabación ("sin texto quemado, el
  texto lo pone el montaje") y el banco de 12 hooks a 1080×1920 30 fps. La tabla de este reporte es
  nueva; no duplica nada de ese archivo.