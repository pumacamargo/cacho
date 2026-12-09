---
title: Códigos de video (ad authorization) — hamaca.shop
created: 2026-12-09
updated: 2026-12-09
type: runbook
tags: [tiktok, affiliate, shop-ads, codigos, hamaca-shop]
status: active
confidence: medium
related: [mensajes-a-marcas-tiktok, cuentas-tiktok-shop-affiliate, creator-search-insights-acceso]
---

# Códigos de video (ad authorization) — hamaca.shop

Los **códigos de video** («video code», autorización de anuncio) de los videos publicados por
**@hamaca.shop** en los últimos 2 días, para mandárselos a las marcas y que puedan correr anuncios
(Spark Ads / Shop Ads) sobre esos videos.

Cómo se sacan: skill `tiktok-shop-affiliate` (share → scroll horizontal → Ad settings → Ad
authorization ON → periodo → Save → Video code → Manage → Copy code) y
[[mensajes-a-marcas-tiktok]] para el texto que se envía.

## Estado (2026-12-09)

Recolectados **5 de 8**. Falta cerrar los 3 más antiguos (la app mueve la UI y cuesta automatizarlo).

| # | Producto del video | Antigüedad | Código | Tienda |
| --- | --- | --- | --- | --- |
| 0 | ARグラス XREAL xbx a01+ | 5 h | `#eVylws1tkGao7TOz62VGQmfVF3MHZ6QysMRGz6mXo5PF0xbWluQJLfhIeGr7+I0=` | **XREAL Japan公式** |
| 1 | メンズ電動ボディシェーバー VIO対応 | 7 h | `#25vkJaObDeQ2O+yeklaQtYzVW+jBgaiN9bnCniPPws386fvfcPN+E/9LM3/cyos=` | **Enchenal Lab** |
| 2 | 往復式1枚刃 電動シェーバー | 11 h | `#I54YeRerjaaK+K5IjofxF/m1KKo4klFCrzoraKg+e53ixMfO2d/OhgEZT9B+7t4=` | **Enchenal Lab** |
| 3 | メンズ電動ボディシェーバー VIO対応 | 1 d | `#LfwPOEdvyonwYsoTiCV1ab3KfpaxYAmOlrsDcLtPy7nH2o8OPJ9LUZ4BkwVsJnk=` | **Enchenal Lab** |
| 4 | 往復式1枚刃 電動シェーバー | 1 d | `#SdYdiqq0MGgnWNDXiGxTiF8vzpNAl/KXMRUZSnCpTNvudttgx8ws+rMfPM6iO4Q=` | **Enchenal Lab** |
| 5 | 往復式1枚刃 電動シェーバー (毛深い髪も…) | 1 d | *pendiente* | Enchenal Lab |
| 6 | 小型電動シェーバー (毎日ブルブル…) | 2 d | *pendiente* | por confirmar |
| 7 | (こはてますます…ラウンジ) | 2 d | *pendiente* | por confirmar |

(#8, de 3 días, queda **fuera** del rango de 2 días.)

## Tiendas

- **XREAL Japan公式** — producto ARグラス. Ya se le mandó el primer mensaje (2026-12-09) con el
  código del video #0 (chat: producto → tienda → ☰ → Message shop).
- **Enchenal Lab** — todas las afeitadoras (videos #1–#5). 1.1K+ seguidores, 69.2K+ vendidos.
  **Mensaje enviado el 2026-12-09** con los **4 códigos** de #1–#4 (un solo mensaje, en japonés).
  Los códigos de #5–#7 (cuando se saquen) van en un mensaje de seguimiento.

## Cómo se llegó a cada tienda

Desde el video: tocar la **tarjeta del producto** (chip «Shop · …») → página del producto → tocar el
**nombre de la tienda** (arriba a la izquierda) → página de la tienda → **☰** (arriba a la derecha,
junto al carrito) → **«Message shop»** → chat.

## Pendiente

- Cerrar los códigos de #5, #6 y #7 y confirmar su tienda.
- Mandar **un mensaje por tienda** con todos sus códigos (no uno por video).

## Nota (2026-12-10)

La lista **Creator Center → Videos → Manage** (la que usa Arturo) solo trae **4 videos** — los que tienen
producto enlazado — con su **fecha exacta** y un **⋯** por fila:

| Fila | Video | Producto | Fecha | Código |
| --- | --- | --- | --- | --- |
| 1 | 偽物に注意… | ARグラス XREAL | Dec 9, 6:09 PM | ✅ |
| 2 | それ、偽物かも… | 全身用ボディシェーバー | Dec 9, 5:00 PM | ✅ |
| 3 | 返品する理由は商品じゃない… | 定価で買った… | Dec 9, 12:43 PM | ✅ |
| 4 | 牛乳ひげと3本だけ… | シェーバー極小ヘッド | Dec 8, 9:16 PM | ✗ **no leído** (Arturo dijo dejarlo) |

**Flujo nuevo (el que funciona):** Creator Center → **Videos** → **Manage** → tocar el **thumbnail** →
se abre el video → **•••** (en el riel, justo debajo del guardado) → abre el share sheet → **scroll
horizontal** → **Ad settings**. Ahí: Ad authorization → periodo → **Save** → bajar → **Video code →
Manage → Copy code**.

**Leer el código (sigue siendo el cuello de botella):** el único truco que funciona es pegar el código
en un campo de texto y leerlo con `uiautomator dump`; el «Copy code» a veces **no** aplica (el
portapapeles conserva el código anterior), y hay que verificarlo contra el código esperado.
