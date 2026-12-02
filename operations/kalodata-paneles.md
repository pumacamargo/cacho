---
title: Kalodata — paneles de Product y Creator (parámetros reales)
created: 2026-12-02
updated: 2026-12-02
type: reference
tags: [tiktok-shop, kalodata, referencia]
status: active
confidence: high
related: [kalodata-acceso, keywords-tiktok-shop-jp-hamaca-shop]
---

> **Antes de tocar Kalodata, lee [[kalodata-acceso]]** — ahí están las reglas (no cerrar la ventana
> de Chromium, no leer ni teclear contraseñas) y los caminos ya descartados que no hay que repetir.

# Kalodata — paneles de Product y Creator

Parámetros leídos **en vivo** de la interfaz (no de memoria), con sesión activa en el Chromium del Pi.
Acceso: [[kalodata-acceso]].

## `/product` — Product Rank in Japan

**Filtros (panel izquierdo)**

- **Dates** — por defecto: Last 30 Days (11/02 ~ 12/01)
- **Category**
- **Revenue Filters**: Revenue(円) · Item Sold · Revenue Source(Content) · Revenue Source(Channel) · Revenue Growth Rate
- **Advanced**: Avg. Unit Price(円) · **Is Affiliate Product** · Creator Number · Creator Conversion Ratio · Launch Date · **Commission Rate** · Product Rating

**Columnas de la tabla**: Product Info · Revenue · Revenue Trend · Revenue Growth Rate · Item Sold ·
Highest Revenue Videos · Product Rating · Avg. Unit Price · Action

**Para una cuenta de afiliado, los tres filtros que importan**: `Is Affiliate Product` (que se pueda
promocionar), `Commission Rate` (que valga la pena) y `Revenue Growth Rate` (que esté subiendo, no que
ya explotó). `Creator Number` mide la competencia: muchos creadores = saturado.

## `/creator` — Creator Rank in Japan

**Filtros (panel izquierdo)**

- **Dates** — Last 30 Days (11/02 ~ 12/01)
- **Category**
- **Revenue Filters**: Revenue(円) · Revenue Source · Revenue Trend
- **Advanced**: **Account Type** · **Followers** · **Engagement Rate** · Avg. Unit Price(円) ·
  **Creator Contact** · **MCN Status** · Creator Debut Time · Age · Gender · Languages

**Columnas de la tabla**: Creator Info · Revenue · Item Sold · Followers · Follower Change ·
Best-selling Products · Revenue Trend · Content Views · Views Trend · Creator Debut Time ·
Avg. Unit Price · Engagement Rate · Action

**Lo útil aquí**: `Creator Contact` y `MCN Status` sirven para saber si un creador es contactable
(para colaboraciones); `Account Type` separa cuentas de afiliado de vendedores; `Follower Change` y
`Views Trend` distinguen al que está creciendo del que ya está estancado.

## `/video` — Video & Ad (ranking de videos)

**Filtros (panel izquierdo)**

- **Dates** — Last 30 Days (11/02 ~ 12/01)
- **Category**
- **Revenue Filters**: Revenue(円) · Revenue Trend
- **Ads Filters**: Ad View Ratio · Ad Spend · Ad ROAS
- **Advanced**: **Is AI video** · Views · Creator Followers · Duration (s) · Creator Debut Time · Publish Date

**Columnas de la tabla**: Video Content · Creator Info · Revenue · Product · Item Sold ·
Revenue Trend · Views · Views Trend · GPM · Ad CPA · Ad View Ratio · Action

**Arriba**: buscador por *hashtag, keyword o frase* (sirve para ver qué videos mueven un término
concreto), botón *One-click Video Creation*, *Batch Actions* y *Export*.

**Lo útil aquí**: `Is AI video` separa el contenido generado por IA del grabado — sirve para ver qué
está funcionando en cada formato. `Duration (s)` permite filtrar por duración (los cortos suelen
dominar). `GPM` (ingresos por mil vistas) es la métrica de rentabilidad del video, y `Ad ROAS`/
`Ad Spend` revelan si el video va con pauta pagada. `Product` enlaza cada video con el producto que
vende: el puente directo entre contenido y venta.

## Notas de método

- La portada muestra «Log in» **aunque haya sesión**: el indicador real es `/product` (sin `$••••` y
  con «My Custom Filters»).
- Los parámetros se leen del DOM con CDP (`Runtime.evaluate` sobre el panel que empieza con
  «Filters»), así que no dependen de capturas ni de lectura visual.
