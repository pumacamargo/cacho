---
title: Códigos de video (ad authorization) — hamaca.shop
created: 2026-12-09
updated: 2026-12-10
type: runbook
tags: [tiktok, affiliate, shop-ads, codigos, hamaca-shop]
status: active
confidence: high
related: [mensajes-a-marcas-tiktok, cuentas-tiktok-shop-affiliate, creator-search-insights-acceso]
---

# Códigos de video (ad authorization) — hamaca.shop

Los **códigos de video** («video code», autorización de anuncio) de los videos publicados por
**@hamaca.shop**, para mandárselos a las marcas y que puedan correr anuncios (Spark Ads / Shop Ads)
sobre esos videos.

## Los 6 videos de los últimos 2 días (Dec 8–9) y sus códigos (COMPLETO)

Fuente de la lista: **Creator Center → Videos → Manage** (trae todos los videos con su fecha exacta).

| # | Video | Producto | Fecha | Código | Tienda |
| --- | --- | --- | --- | --- | --- |
| 1 | 偽物に注意。ARグラスを買う前に見る2つ #… | ARグラス XREAL xbx a01+ | Dec 9, 6:09 PM | `#eVylws1tkGao7TOz62VGQmfVF3MHZ6QysMRGz6mXo5PF0xbWluQJLfhIeGr7+I0=` | **XREAL Japan公式** |
| 2 | それ、偽物かも。全身用ボディシェーバーを… | 全身用ボディシェーバー | Dec 9, 5:00 PM | `#25vkJaObDeQ2O+yeklaQtYzVW+jBgaiN9bnCniPPws386fvfcPN+E/9LM3/cyos=` | **Enchenal Lab** |
| 3 | 返品する理由は商品じゃない。定価で買った… | シェーバー極小ヘッド | Dec 9, 12:43 PM | `#I54YeRerjaaK+K5IjofxF/m1KKo4klFCrzoraKg+e53ixMfO2d/OhgEZT9B+7t4=` | **Enchenal Lab** |
| 4 | 牛乳ひげと3本だけのひげが気になるなら。… | シェーバー極小ヘッド | Dec 8, 9:16 PM | `#LfwPOEdvyonwYsoTiCV1ab3KfpaxYAmOlrsDcLtPy7nH2o8OPJ9LUZ4BkwVsJnk=` | **Enchenal Lab** |
| 5 | 0.05mm極薄メッシュで肌にやさしい小型シ… | 0.05mm極薄メッシュシェーバー | Dec 8, 6:09 PM | `#SdYdiqq0MGgnWNDXiGxTiF8vzpNAl/KXMRUZSnCpTNvudttgx8ws+rMfPM6iO4Q=` | **Enchenal Lab** |
| 6 | 毛深い髪もこれ1台。往復式1枚刃で全身ツル… | 往復式1枚刃シェーバー | Dec 8, 5:04 PM | `#wYFnN67AYSaAdDf1dGnh96P2okn7rBmt0lIeixC11MKst2JP0d4VMhAn1sVd4hs=` | **Enchenal Lab** |

(La lista *Manage* sigue hasta Nov 27; solo estos 6 caen en los últimos 2 días.)

## Envíos hechos

- **XREAL Japan公式** — 2026-12-09, mensaje con el código del video **1**.
- **Enchenal Lab** — 2026-12-09, mensaje con los códigos de los videos **2, 3, 4 y 5**.
- **Enchenal Lab (seguimiento)** — 2026-12-10, mensaje con el código del video **6** (毛深い髪も).
  **Todos los códigos enviados.**

## Cómo se llega al código (flujo de Arturo, verificado)

> **Automatizado:** `tools/tiktok-driver/tiktok-driver code <fila>` hace este flujo completo (el
> flujo manual de abajo es la referencia). Ubica la fila **por su fecha** (no contando botones),
> confirma el título y lee el código con AdbClipboard. Verificado en vivo 2026-12-10 con la fila 1
> (video del 2026-12-09 18:09): devuelve el mismo código de la tabla de arriba.

**Creator Center → Videos → Manage → tocar el thumbnail** del video → se abre el video →
**•••** (en el riel derecho, justo **debajo del guardado**) → abre el share sheet → **scroll horizontal**
hasta **Ad settings** → **Ad authorization** ON → periodo → **Authorize** → **Save** → bajar →
**Video code → Manage → Copy code**.

Pitfall: el toque al thumbnail debe caer en el **centro de la miniatura**; si cae entre filas no abre
el video.

## Cómo se llegó a cada tienda

Desde el video: tocar la **tarjeta del producto** (chip «Shop · …») → página del producto → tocar el
**nombre de la tienda** (arriba a la izquierda) → página de la tienda → **☰** (arriba a la derecha,
junto al carrito) → **«Message shop»** → chat.

## Leer el código del portapapeles (RESUELTO 2026-12-10)

El cuello de botella era **leer** el código: en Android moderno no hay comando adb para leer el
portapapeles (`cmd clipboard` no existe) y el truco de pegarlo en un campo de texto es frágil.

**Solución instalada:** la app **AdbClipboard** (`ch.pete.adbclipboard`, v3.2, APK de IzzyOnDroid) +
permiso de overlay por adb:

```bash
adb shell appops set ch.pete.adbclipboard SYSTEM_ALERT_WINDOW allow
# escribir (para pruebas):
adb shell am broadcast -a ch.pete.adbclipboard.WRITE -n ch.pete.adbclipboard/.WriteReceiver -e text "…"
# leer: tocar la ventanita flotante "ADB" y luego
adb shell cat /sdcard/Android/data/ch.pete.adbclipboard/files/clipboard.txt
```

- La app muestra una **ventanita flotante**; al tocarla lee el portapapeles y lo escribe en ese archivo.
- **Prueba de que el «Copy code» de TikTok SÍ funciona:** se puso un centinela en el portapapeles
  (`SENTINEL-XYZ`), se tocó «Copy code» y el archivo devolvió el código → el copiado sí ocurre. Los
  «fallos» anteriores eran en realidad aciertos: devolvía un código **que ya teníamos** y se leía como
  «viejo».
- Scripts (en el scratch del VPS): `getcode8.py <tag> <thumb_y>` (asume la lista *Manage* abierta),
  `dorow.sh <tag> <y>` y `dorow2.sh <tag> <y>` (navegan a *Manage*, con 0 y 1 scroll respectivamente).
- **Cambio en el dispositivo de Arturo:** queda instalada AdbClipboard con permiso de overlay; si ya no
  se usa, se desinstala (`adb uninstall ch.pete.adbclipboard`) y se revoca el overlay.
