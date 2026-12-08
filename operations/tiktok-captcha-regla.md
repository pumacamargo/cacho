---
title: TikTok — captcha: es señal de peligro, detener todo y avisar
created: 2026-12-07
updated: 2026-12-07
type: operation
tags: [ttchop, tiktok, seguridad, regla]
status: active
confidence: high
related: hardware-raspberry-pi5, ttchop
---

# Captcha de TikTok: es una señal de peligro, no un estorbo

**Regla de Arturo (2026-12-07), textual:** *«el Captcha es muy peligroso porque nos pueden
bloquear o banear, entonces que se detecte, detengan todo y me avisan lo antes posible.»*

Si aparece un captcha o una verificación en TikTok: **detener TODO de inmediato** (nada de clics,
nada de reintentos, nada de resolverlo por código) y **avisarle lo antes posible**. Un captcha no
es un obstáculo técnico: es TikTok diciendo que **sospecha de la cuenta** ✗.

## Por qué es grave

- Las cuentas son el activo ✗ (Hamaca Azul, Hamaca Shop, Totocha): un baneo se lleva seguidores,
  alcance y ventas ✓, y recuperarlas es incierto ✗.
- Resolver el captcha "por fuera" (scripts, servicios de terceros) es justo lo que **empeora** la
  sospecha ✗.
- Los reintentos y los clics a ciegas suman señales ✗: cada intento cuenta en contra.

## Cómo se detecta (sin tocar nada)

En una página de TikTok el captcha se ve así:

- Texto: «**Drag the slider to fit the puzzle**» ✗ (o `captcha`, `unusual traffic`,
  `verify to continue` ✓; en japonés 「認証」「スライダー」).
- Un modal con un **rompecabezas** o un **deslizador** ✗, encima de la rejilla o del video.
- A veces en vez de captcha aparece un **login wall** ✗ o una página en blanco ✓.

El chequeo va **antes** de cualquier otra cosa y también **después** de cada navegación.

## Qué hacer (el procedimiento)

1. **Parar en seco** ✗: no clics, no scroll, no reintentos, **no recargar, no hacer refresh**
   (Arturo: *«cuando tengas el captcha no intentes el refresh, solo me avisas»*). Ni un refresh
   "para ver si se quita" ✗: eso es justo lo que suma señales en contra.
2. **Avisarle a Arturo ya** ✗ (Telegram) con: **qué cuenta** ✓, **qué URL** ✓, **qué se estaba
   haciendo** ✓ y una **captura** ✓.
3. **No intentar resolverlo** ✗ — ni a mano, ni con código, ni con servicios de terceros, **ni
   refrescando** ✗.
4. **Esperar su indicación** ✗. Él decide: lo resuelve él ✓, se espera ✓ o se cambia de enfoque ✓.
   El refresh lo hace **él**, no el agente ✓.
5. Dejar la sesión **como está** ✗ (el navegador quieto o cerrado ✓). **No** borrar cookies ni
   perfiles ✗: perder la sesión puede empeorar el bloqueo ✗.

## Dónde aplica

- El navegador del **Pi** (perfil `chromium-kalodata` ✗) — es el que tiene la sesión de TikTok.
- Cualquier lectura automatizada de TikTok (perfil propio, **Kalodata**, scraping, la extensión
  de ttchop3, y cualquier agente que entre a TikTok).

## Fragmento de guarda (para los scripts)

Antes de leer nada, y otra vez después de cada navegación:

```js
(() => {
  const b = document.body ? document.body.innerText : '';
  return /slider to fit|puzzle|captcha|unusual traffic|verify to continue|認証/i.test(b);
})()
```

Si devuelve `true` → **parar**, avisarle a Arturo y salir del script ✗ (no seguir con el trabajo ✗).
Los lectores del Pi (`/root/leer_perfil_h3.py`, `/root/leer_post_nuevo.py`) ya traen este chequeo ✓.

## El último que salió (2026-12-07)

**2026-12-08 — @atraccionfemenina (lectura de referencia para un carrusel de Totocha):** misma modal
«Drag the slider to fit the puzzle» ✗. Se detectó al leer el perfil (la cabecera cargaba normal — 2 314
seguidores — y la **cuadrícula venía vacía, 0 posts**). El agente **se detuvo y avisó con captura** ✓, sin
clic, sin scroll, sin refresh ✓. Probable causa acumulada: **muchas navegaciones del mismo Chromium** (toda la
tanda de Kalodata del mismo día). Pendiente de que Arturo lo resuelva por VNC.

Modal «Drag the slider to fit the puzzle» ✗ sobre el perfil de @hamaca.azul, justo después de
arreglar el navegador del Pi ✓. Se detuvo todo y se le avisó ✓. Arturo lo resolvió con un
**refresh** ✓ y no volvió a salir ✓.

Y otra vez el **2026-12-07** ✗, al leer el perfil de **Totocha (@menteclara64)** para subir su
información a ttchop3: salió el mismo rompecabezas ✗ y el guardia del script lo cazó ✓ — no se
hizo clic, ni scroll, ni refresh ✗. Causa probable: **la sesión del Pi está sin login** ✗, y TikTok
reta a los perfiles leídos sin sesión ✗.

## Pendientes al 2026-12-07 (Arturo: «déjalo pendiente, lo resuelvo más tarde»)

1. ~~**Captcha sin resolver en Totocha**~~ ✓ **RESUELTO** (Arturo, 2026-12-07: *«si el captcha ya está
   corregido»*). Ya se puede volver a tocar TikTok. Verificado además en la misma fecha: una lectura del
   perfil de referencia `@atraccionfemenina` desde el Chromium del Pi (37 posts, orden Popular) y un
   SnapTik de su carrusel **no dispararon captcha** ✓. Causa probable del anterior: la sesión del Pi
   estaba **sin login** ✗.
2. **Subir a ttchop3 los 15 posts de Hamaca Azul** ✗ (ya leídos ✓: ids, títulos y likes; el más
   nuevo es `7716370544265809172`, 19 likes). **No toca TikTok** ✓ — son escrituras a Firestore ✓ —
   así que se puede hacer en cuanto él diga ✓. Totocha espera al captcha ✗.
