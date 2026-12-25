---
title: Proyecto Lemon Sushi
created: 2026-10-10
updated: 2026-12-16
type: entity
tags: [proyecto, negocio, monetizacion]
status: active
confidence: medium
related: [categoria-tts, tiktok-shop-seller-cumplimiento, acceso-nas-polaris, proyecto-ttchop]
---

# Proyecto Lemon Sushi

Marca de **playeras impresas a mano** que Arturo vende como **seller** en **TikTok Shop Japón**:
compra blancos, imprime y plancha él mismo, y publica contenido. Es la mitad **seller** de la categoría
[[categoria-tts]] — la otra mitad es [[ttchop]], que es **affiliate** (scout→producer, comisiones) y no se
rige por las reglas de esta página.

El cumplimiento (ley japonesa + términos de TikTok) vive aparte, en
[[tiktok-shop-seller-cumplimiento]]: **leer esa página antes de imprimir, publicar o prometer plazos.**

## Objetivo

Empresa de playeras de diseño («estilo Threadless» en el sentido de **muchos diseños, impresión sobre
pedido y arte llamativo**, no de diseños de la comunidad), con diseños **propios** y producción casera.

## Decisiones fijadas (2026-12-16, dichas por Arturo)

- **Mercado: Japón.** Diseños **en japonés y para japoneses** — con esto queda cubierta la exigencia de
  contenido localizado de la plataforma.
- **Los diseños son suyos.** No hay concurso ni artistas externos, así que no hay cesión de derechos que
  cuidar. El «estilo Threadless» describía el modelo, no la fuente del arte.
- **Vende como 個人事業主, ya dado de alta en Hacienda.** Eso cubre el requisito de «actuar como empresario,
  no como consumidor» de los términos del seller.
- **Imprime y plancha él mismo** (sobre pedido), no un taller externo.

## Marca y catálogo (decidido por Arturo, 2026-12-25)

- **Marca: Lemon Sushi** (con espacio; el nombre técnico `LemonSushi` de carpetas y dominio `lemon-sushi.com` no cambia).
- **Dentro de la marca** habrá **categorías** de producto.
- **Línea general: playeras de humor.** Ese es el hilo de los diseños; las categorías se definen dentro de ese tono.
- Pendiente: verificar que «Lemon Sushi» sea registrable (商標, clase 25) antes de invertir en la marca. La decisión de marca paraguas ya está tomada; la comprobación legal no.

## Estado: pre-arranque

No hay tienda abierta, ni producto publicado, ni primer pedido. Lo que existe es **material de diseño en el
NAS** y el repaso de cumplimiento de esta sesión.

## Material que existe (NAS, `\\Polaris\Projects`, verificado 2026-12-16)

- **`Playeras\`** — 18 imágenes: 16 `ComfyUI_0xxxx.png` (numeración 01615→01680, o sea que se conservaron
  ~16 de ~65 generaciones) + 2 «Triforce» fechados 2025-07-11, más un webp suelto y `bkp\` con 4 repetidos.
  **Todas son 1024×1024, RGB y sin canal alfa** → a 300 dpi miden 8.7 cm de ancho: **no sirven para un
  estampado de pecho** (~3000 px) y el fondo blanco opaco saldría como cuadro sobre playera de color.
- **`LemonSushi\`** — `Logo\logo.jpg` (rodaja de limón sobre un nigiri, cartoon, 1024²) y, mezclado en el
  mismo árbol, material de otros experimentos: `AI\`, `Peaches01\` (render 3D) y `Youtube\main characters`.
- La serie de `Playeras\` tiene **nombres en español** (Hipopótamo, Capibara) en tipografía script de jersey
  de béisbol. **Quedó fuera de la decisión de arte en japonés**: es material previo, no el catálogo.

## Marca

- Dominio **lemon-sushi.com** (el mismo hosting FTPS de [[acceso-ftps-lemon-sushi]] que publica los
  dashboards; el dominio no implica que la marca ya esté registrada).
- **Marca paraguas decidida**: Lemon Sushi (ver arriba). Queda pendiente **verificar que el nombre sea
  registrable** (商標, clase 25) antes de invertir en él.

## Lo que falta para que sea negocio

1. **Etiqueta de la prenda** (composición + símbolos JIS + 表示者): ver
   [[tiktok-shop-seller-cumplimiento]]. Es el trámite con más fricción y no se salta.
2. **Blancos definidos**: tela, tallas, proveedor y su documentación (aminas azo / seguridad de la tinta).
3. **Arte listo para imprimir**: 300 dpi al tamaño final, con canal alfa.
4. **Licencia de la tipografía** japonesa que permita imprimir el texto en el producto.
5. **Costos y precio**: blanco + tinta + merma + **12% de comisión** + envío + devoluciones.
6. **Alta del seller** en TikTok Shop (documentos y cuenta bancaria con 屋号).
7. **Fotos y video reales** de la prenda impresa y del proceso de impresión/planchado.
8. **PL保険** y decisión sobre la **dirección publicada** (ver la página de cumplimiento).

## Decisión de riesgo (2026-12-16)

Vender como individuo **no es el riesgo** del proyecto: lo que puede pasar (devoluciones, métricas de
TikTok, un reclamo de IP, los datos personales en las etiquetas) no lo arregla una 法人, y el daño físico de
un estampado en playera de adulto es improbable. La cobertura real es **PL保険** (~¥500/mes), la etiqueta
correcta y la licencia de la fuente; la 法人 se abre cuando el volumen o el crédito la pidan. Números y
razonamiento en [[tiktok-shop-seller-cumplimiento]].

## Relaciones

- Categoría: [[categoria-tts]] (junto a [[ttchop]] affiliate y [[proyecto-ttchop]] software).
- Cumplimiento: [[tiktok-shop-seller-cumplimiento]].
- Almacén del material: [[acceso-nas-polaris]]. Hosting y dominio: [[acceso-ftps-lemon-sushi]].
- Parte de las [[categorias-proyectos]].
