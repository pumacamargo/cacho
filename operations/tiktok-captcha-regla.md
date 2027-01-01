---
title: TikTok — captcha: es señal de peligro, detener todo y avisar
created: 2026-12-07
updated: 2026-12-18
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

**2026-12-12 — @mottoapp (lectura de referencia para un carrusel de Hamaca Azul):** al abrir el perfil, la
página quedó en **`title: "Log in | TikTok"`** (pantalla de login / reto, no la rejilla) con el texto que
dispara la guarda (`認証`) → `captcha: true`. El agente **se detuvo en seco** ✓ (sin clic, sin scroll, sin
refresh), **cerró la pestaña** que había abierto y **avisó por Telegram y no cambió a contenido propio** (corrección 2026-12-31),
avisándolo en la entrega. Pendiente de que Arturo **inicie sesión de TikTok** en el Chromium del Pi para
volver a poder desmenuzar `@mottoapp` (la sesión parece caída, no solo un reto puntual).

Y otra vez el **2026-12-07** ✗, al leer el perfil de **Totocha (@menteclara64)** para subir su
información a ttchop3: salió el mismo rompecabezas ✗ y el guardia del script lo cazó ✓ — no se
hizo clic, ni scroll, ni refresh ✗. Causa probable: **la sesión del Pi está sin login** ✗, y TikTok
reta a los perfiles leídos sin sesión ✗.

**2026-12-18 — @mottoapp (lectura de referencia para un carrusel de Hamaca Azul):** el perfil cargó la cabecera
y una captura mostró miniaturas, pero los lectores (`perfil_tiktok.py`, `leer_grilla_abierta.py`,
`leer_perfil_frente.py`) devolvieron **0 posts** y, a fuerza de lecturas, apareció el modal
«Drag the slider to fit the puzzle» ✓ (captura tomada por CDP **sin navegar**). Se **detuvo todo** y se siguió
**sin cambiar de formato**; corrección 2026-12-31: se avisa por Telegram, no se hace contenido propio sin OK de Arturo ✓. ⚠️ **Error propio a no repetir:**
esa corrida hizo **scroll** en la pestaña cuando el captcha **ya estaba presente** (una expresión de lectura
lanzada antes de saberlo) — suma señales en contra. **Regla añadida:** el chequeo de captcha va **antes de
cualquier scroll o clic**, y si el lector devuelve 0 posts no se insiste más de 1–2 veces.

**2026-12-18 — @hamaca.shop (la cuenta propia, para cruzar los posts con ttchop3):** a pedido de Arturo
(«hazlo en el Pi») se abrió el perfil por CDP con un lector nuevo (`/root/tiktok-tools/leer_mi_perfil.py`) que
**chequea antes de cualquier scroll o clic**. La guarda devolvió `captcha: true` con **0 miniaturas** (título
«TikTok - Make Your Day»): el script **cerró su pestaña, no hizo scroll, no hizo clic y no refrescó** ✓ y se le
avisó ✓. No se borraron cookies ni se tocó el perfil ni la ventana ✓. Lección de diseño: el lector debe
**capturar la pantalla antes de cerrar su pestaña** (esa captura es la que acompañaba el aviso) — este se cerró
primero y el aviso fue sin captura.
⚠️ Antes, la misma sesión había lanzado `tiktok-driver list` por el **celular** y devolvió **0 videos**: el
teléfono estaba **bloqueado** (`mDreamingLockscreen=true`, el PIN no se maneja desde el VPS), no era captcha.

## Pendientes al 2026-12-07 (Arturo: «déjalo pendiente, lo resuelvo más tarde»)

1. ~~**Captcha sin resolver en Totocha**~~ ✓ **RESUELTO** (Arturo, 2026-12-07: *«si el captcha ya está
   corregido»*). Ya se puede volver a tocar TikTok. Verificado además en la misma fecha: una lectura del
   perfil de referencia `@atraccionfemenina` desde el Chromium del Pi (37 posts, orden Popular) y un
   SnapTik de su carrusel **no dispararon captcha** ✓. Causa probable del anterior: la sesión del Pi
   estaba **sin login** ✗.
2. **Subir a ttchop3 los 15 posts de Hamaca Azul** ✗ (ya leídos ✓: ids, títulos y likes; el más
   nuevo es `7716370544265809172`, 19 likes). **No toca TikTok** ✓ — son escrituras a Firestore ✓ —
   así que se puede hacer en cuanto él diga ✓. Totocha espera al captcha ✗.

## NUNCA se revisa un producto en el navegador (2026-12-09) ⛔

**Regla dura: la ficha de un producto NO se abre en ningún navegador.** Ni en el Chromium del Pi, ni
con el perfil de Kalodata/TikTok, ni «solo para leer los números». **La información ya está scrapeada**
y se lee de la base, no de la página.

- **Dónde está la ficha (sin tocar TikTok):** en **ttchop3**, dentro del canal:
  `users/{uid}/channels/{cid}/products/{productId}` — trae `name` (el título del vendedor, que ya
  incluye las especificaciones: peso, resolución, compatibilidad…), `price`, `image`, `url`,
  `productId`, `savedAt/savedBy` e `ideas`. Para un caso viejo, el scrape completo del PDP
  (con vendidos, reseñas y vendedor dentro del HTML) vive en **ttchop2** → `products` campo
  `description` (solo lectura, con `getDb('ttchop2')` desde ttchop-server; ver
  [[ttchop-video-generation]]).
- **Qué pasó el 2026-12-09 (el error que esta regla evita):** para los números de la ficha del
  XREAL xbx a01+ (`shop.tiktok.com/jp/pdp/1736405219281372416`) se abrió el PDP en el Chromium del Pi
  ✗ — la página contestó **`Security Check` / «Drag the puzzle piece into place»** ⛔, es decir una
  verificación. El agente la detectó, **cerró la pestaña y se detuvo** ✓, sin refresh, sin resolverla y
  sin tocar cookies ni el perfil ✓; se le avisó a Arturo de inmediato ✓. Los datos que buscaba
  (vendidos, reseñas, calificación, vendedor) **no hacían falta**: el título guardado ya trae las
  especificaciones y el resto se decide con lo que hay.
- **Cómo se pidió (Arturo):** *«nunca se revisa un producto en el browser, la información ya está
  scrapeada»*.
- **Si falta un dato de la ficha:** se pide a Arturo o se usa lo que ya está guardado ✗ — **no** se
  navega. Y si de verdad hay que leer una página del sitio, **eso es trabajo de la extensión/lector
  autorizado con su sesión**, no de un agente abriendo pestañas a mano.


## Correcciones 2027-01-01 (vigentes; mandan sobre lo anterior)
- Captcha o login: aviso por Telegram siempre; no cambiar de formato; contenido propio solo con OK de Arturo.
- TikTok y navegador: solo desde el Pi. Nunca desde el VPS.
- Listas reiniciadas cuando Arturo lo pide: sin filtros; casos de disco también repetibles (orden pendiente).
- Fondo de Hamaca Azul: persona en acción (no retrato), dos conceptos, CY medido con visión, CTA en CY 0.20 si ocupa 4 líneas.
- Registro: módulos 1, 2, 3, 8, 12-15 (y 4 si la salida existe) + marca en blacklist «ya lo hicimos», con conteo antes → después.
