---
title: Carruseles de frases para hamaca azul (desmenuzar + recrear)
created: 2026-11-26
updated: 2026-12-09
type: runbook
tags: [runbook, proceso, negocio]
status: active
confidence: high
related: [cuentas-tiktok-shop-affiliate, nicho-cabello-tiktok, ttchop-carousel-creation, dashboards-hosting]
---

# Carruseles de frases para hamaca azul (desmenuzar + recrear)

Runbook para **desmenuzar un carrusel de imágenes** de otra cuenta y **recrearlo con
una variación** (contenido propio) para publicarlo. Es el formato con el que
**arranca [[cuentas-tiktok-shop-affiliate]] (hamaca azul)**: primero crecer
seguidores con carruseles, después vender. **Se van a hacer más** — este documento
es el método reutilizable, no el registro de un caso suelto.

> **Regla de Arturo (2026-11-26): el desmenuzado de un CARRUSEL NO se mezcla con el
> desmenuzado de un VIDEO.** Son procedimientos y artefactos distintos: el de video
> mide script + recordings + video editing con audio y tiempos (ver
> [[recrear-video-creadores-edits]] y [[estudio-creadores-fuentes-datos]]); el de
> carrusel es slide por slide, sin audio ni edición de video. Van en carpetas e
> índices separados para que no se revuelvan.

## Regla fija: el desmenuzado público (entrega directa al hosting)

**Un desmenuzado público se entrega directo, sin pedir otra «luz verde»:** descarga → sube el **HTML+GIF
al FTPS** → **verifica** la página (que abra y que los GIFs animen) → **regístralo en el Dashboard
Central** → entrega el **enlace directo**. La única excepción es que Arturo pida **no publicar**: ahí no
se sube. El **ZIP** de la referencia es material de **respaldo**, **no la fuente** — la fuente es la
página publicada. Esta autorización NO se extiende a material privado, MP4 originales ni a publicar en
TikTok. Detalle de hosting y Central: [[acceso-ftps-lemon-sushi]] y [[dashboards-hosting]].

## Dónde se guarda (separado del video)

- **Artefacto local:** `/root/desmenuzados-carrusel/<caso>/` (hermana de
  `/root/desmenuzados`, **no** dentro). Un caso contiene:
  - `desmenuzado.md` — el análisis (Fase 1) + la entrega (Fase 2).
  - `slides/01.jpg…NN.jpg` — los slides de la referencia, en orden.
  - `fondos/` — las imágenes de fondo usables (elegida + alternativas) + `README.md`
    con el comando para re-montar con otra.
  - `ai/` — generación de fondos con IA (`gen_backgrounds.py`) + `manifest.json`.
  - `final_<letra>/01.png…` — la salida montada (una carpeta por fondo).
  - `perfil/` — avatar/bio propuestos (si se hicieron).
  - `build_slides.py` (renderizador) y `build_carrusel.py` (CLI).
- **Copia de los slides:** imprescindible, porque los adjuntos entrantes viven en la
  caché del gateway (se autolimpia). El nombre de carpeta que asigna el gateway es el
  **SHA-256 del archivo** — no da orden ni nombre original.
- **Herramientas compartidas (reusar, no reescribir):** `/root/desmenuzados-carrusel/_tools/`
  → `build_slides.py` (renderizador), `build_carrusel.py` (CLI) y `gen_backgrounds.py`
  (fondos con IA). Se **copian** a cada caso nuevo; ver `_tools/README.md`.
- **Conocimiento:** esta página de Cacho.
- **Publicación del artefacto (opcional, solo si Arturo lo pide):** en su propia
  carpeta/índice del hosting (p. ej. `uploads/vps2/carruseles/`), **nunca** dentro de
  `creators-research` (índice de desmenuzados de video). Ver [[dashboards-hosting]].

### Elegir la referencia (y no dejar basura) — 2026-12-06

- El perfil de TikTok trae un control de orden **Latest / Popular / Oldest**: hay que pulsar
  **Popular** *antes* de leer. Sin eso la lista sale por fecha, no por vistas, y elegir de ahí es
  a ciegas. Arturo: *«sigues sin organizarlo por popular. te ahorrarías mucho tiempo y de ahí solo
  scrapeas las primeras»*.
- Con el orden puesto, **solo se scrapean los primeros ~20**. Leer el perfil completo (354 posts,
  diez scrolls) tarda minutos y no aporta nada.
- De ahí se eligen los que **no** se hayan hecho ya: comparar contra los casos de Cacho y contra las
  publicaciones de ttchop3 (candidatas del módulo 1).
- **Antes de proponer, consultar la blacklist de la cuenta de referencia — y escribirla en cuanto
  rechaza uno.** El registro vive **en la app**, no en un archivo suelto: cada **cuenta de referencia**
  del canal (subcolección `references`, con `url`, `platform`, `tags`) lleva adentro su propia
  `blacklist` (`{postId, url, reason, at}`), así que un post rechazado queda rechazado para **esa**
  cuenta y nada se duplica en el documento del canal. Motivos que usa: `no me gusta` (él lo descartó) y
  `ya lo hicimos` (ya salió una publicación de ese post). Escribir con los normalizadores de la app
  (`normalizeBlacklist` de `src/lib/reference-accounts.js`) y **sin tocar `url`/`platform`/`tags`**:
  un PATCH con `updateMask.fieldPaths=blacklist` los conserva. Estado al 2026-12-06: Totocha →
  @atraccionfemenina (1), Hamaca Shop → @elcapitanc1 (3), Hamaca Azul → @mottoapp (8). El botón
  **Blacklist** se abre dentro de la tarjeta de cada cuenta en el canal; no hay nada de esto en
  Visual identity.
- **Los dos pasos son obligatorios:** consultarla **antes de proponer** y **agregar la entrada en cuanto el
  post se hace o se publica** (`ya lo hicimos`). Si solo se hace el primero, el post se vuelve a proponer por
  descuido. **Cerrar un carrusel incluye esa marca:** no se dice «listo» sin haberla escrito y leído de vuelta,
  y se reporta el conteo antes → después ([[blacklist-posts]] §Checklist de cierre). Resumen y mecanismo: [[blacklist-posts]].
- **Si la cuadrícula sale vacía, es el captcha de TikTok, no el perfil.** Con navegaciones repetidas el Chromium
  del Pi recibe un **captcha de slider** («Drag the slider to fit the puzzle»): la página carga la **cabecera**
  (nombre, bio, seguidores, likes) pero **sin posts** — solo recuadros grises. El agente **no** resuelve
  captchas: **se detiene y le avisa SIEMPRE a Arturo** (regla 18 de [[correcciones-arturo]]), con la captura si
  la tiene; **no se reintenta** hasta que él lo pase por VNC en el Pi (o inicie sesión de TikTok en ese
  navegador, que además reduce los retos) — seguir navegando con el captcha puesto es lo que puede acabar en
  bloqueo. Para no dispararlo: leer **pocos perfiles por corrida** y cerrar cada pestaña.
- **Cerrar las pestañas** que abra la lectura por CDP (`Target.closeTarget`), y reusar una que ya
  exista cuando se pueda. Arturo: *«dejas basura de pestañas»*. Vale para cualquier lectura del
  Chromium del Pi, no solo para carruseles.
- El `alt` / la descripción de los items del perfil suele ser **el mismo texto de promoción** en
  todos: para saber de qué va cada post hay que abrirlo, no leer la lista.

## Fase 1 — desmenuzar (slide por slide)

Nada de script/recordings/video-editing: eso es del video.

1. **Inventario de entrada:** cuántos slides llegan y cuál(es) se ignoran (suele haber
   un slide final de anuncio/CTA de la cuenta ajena). Confirmarlo con Arturo.
2. **Ficha técnica del formato** (medida, no estimada):
   - nº de slides de contenido, px reales, si el **fondo se repite** o cambia por slide
     (comparar regiones sin texto por diferencia de píxeles),
   - color/estilo del texto, con caja o sin caja, sombra, familia tipográfica,
   - **cuerpo e interlineado** por detección de bandas de texto (filas con píxeles
     claros) y **centro vertical del bloque** (no siempre anclado arriba),
   - extras: números, flechas, stickers, contador, atribución fija.
3. **Por cada slide:** nº, **rol narrativo** (hook / definición / mecanismo / tesis /
   juicio / consecuencia / consejo / mandato / reencuadre / cierre-CTA), descripción de
   la imagen y el **texto original (JP) + traducción ES de revisión**.
4. **Arco narrativo:** cómo encadenan (a veces las frases continúan de un slide al
   siguiente) y dónde está el gancho y el cierre.

## Regla del fondo propio (nunca reutilizar imagen) — 2026-12-04

**Cada carrusel estrena su propia imagen de fondo.** Palabras de Arturo: *"Ese viejito ya lo habíamos usado, nunca uses la misma imagen, genera una nueva"*.

- Aunque el **estilo** se repita (retrato B/N con viñeta, duotono rosa, etc.), la **foto se genera nueva** en cada caso.
- Reutilizar el archivo de un caso anterior es un **error**, no un ahorro: se detecta a simple vista y el material pierde originalidad.
- El prompt debe **variar** (edad, rostro, pose, iluminación, escenario) para que el resultado sea claramente distinto del anterior.
- **No basta con que la foto sea «nueva»: tiene que verse DISTINTA.** Regla de Arturo (2026-12-07): *«documenta hacer el esfuerzo que no sean parecidas los fondos»*. Dos generaciones distintas del mismo concepto (p. ej. **señor japonés de perfil escribiendo junto a una ventana**, que salió dos veces el mismo día en Hamaca Azul) se leen como el mismo fondo aunque el archivo y el prompt no coincidan. **Antes de generar, mira el fondo del último caso de esa cuenta y cambia el CONCEPTO, no solo la semilla:** otra escena (calle, parque, mercado, estación), otro encuadre (de espaldas, de lejos) y otra luz. Cuando haya duda, genera 2–3 conceptos, móntalos con el slide real encima y deja que elija.
- Costo: cada caso paga su propio fondo (Seedream 5 créditos · GPT-image 6 créditos por imagen).
- **Sin imagen disponible ⇒ reusar un fondo no usado guardado (0 créditos).** Regla de Arturo (2026-12-08): *«se puede usar esos cuando no se tenga imagen»*. Cuando no se pueda generar (p. ej. `kie.ai` caído) o no haya presupuesto, **usa uno de los fondos B/C ya guardados de casos anteriores de la MISMA cuenta** (`<caso>/fondos/`) en vez de bloquear la entrega o improvisar. Elige el que mejor calce con el tema y, sobre todo, **el que tenga una zona oscura/despejada donde cae el texto**. Dilo en la entrega (fondo reusado, no generado) y anota de qué caso salió. **Por eso no se borran las no elegidas:** son el banco de respaldo de la cuenta.

## Regla del CTA (todo carrusel lo lleva) — 2026-12-03

**Todo carrusel recreado termina con un slide de CTA propio.** Palabras de Arturo: *"algo importante: todos carruseles tienen que tener CTA"*.

- El último slide **nunca** queda mudo, y **nunca** se copia el de la cuenta molde (su app es suya ✗).
- El cierre lleva las dos acciones:
  - **Suscríbete para más contenido como este** (en japonés: チャンネル登録をお願いします / こんな内容をもっと見たい方はフォロー)
  - **Deja tu like si te gusta este contenido** (en japonés: いいねで応援してください)
- Entregar un carrusel **sin** ese slide es una **entrega incompleta**.

## Regla del número de orden (TODO carrusel va NUMERADO) — 2026-12-10

**Todos los carruseles llevan el número de orden «N / total» en cada lámina, salvo que Arturo diga lo
contrario.** Palabras suyas: *«No están numerados… que todos los carruseles estén numerados»* — lo dijo al
ver el carrusel de Totocha «5 señales de que estás más fuerte de lo que crees», que salió sin numerar
porque el precedente del modo `complete` (C26) tampoco lo llevaba.

- **Modo `background-only`** (Hamaca Azul; el texto se compone en local): el número se dibuja en el render
  — arriba a la derecha en los formatos vertical/giro/retrato, abajo al centro en el horizontal.
- **Modo `complete`** (Totocha; la IA genera la lámina **con** el texto): la IA **no** lo añade de forma
  fiable, así que **se compone encima después de generar** con `numerar.py`
  (`numerar.py <carpeta> <salida> <slug> [fy]`): píldora oscura con texto blanco, **abajo al centro a
  fy ≈0.89**. El «N / total» **no** se le pide al modelo dentro del prompt.
- **No sustituye a la numeración del copy:** si la lámina dice «1. …», «2. …» (las cinco señales), eso es el
  contenido; la insignia «N / total» es el orden del carrusel y va **igual**.
- Al registrar en ttchop3: el **módulo 14** lleva el set numerado y la **portada** (`coverUrl`) es la
  lámina 1 **numerada**.

## Fase 2 — recrear con variación

- Misma **estructura, ritmo y arco**; **contenido propio**: frases **reescritas** y
  **fondo propio** (no reciclar texto ni foto ajena).
- Fijar antes de generar: **tema** de las frases, **fondo** (generado vs. reutilizado) y
  **título/hashtags**.
- **Publicación en TikTok:** ttchop_robot **nunca** publica; Arturo publica a mano.

## Antes de generar: el concepto del canal y sus parámetros de imagen (2026-12-06)

El canal de ttchop3 guarda, en su identidad visual, las condiciones que aplican a **todo** guion o
imagen de esa cuenta. Se leen **antes** de escribir o de gastar un crédito:

- **`concept`** — las reglas del canal. Hoy:
  - **Totocha:** agregar CTA si no hay uno.
  - **Hamaca Azul (人生の知恵):** quitar la publicidad del final del molde y ponerle un CTA propio;
    la portada, de preferencia un **adulto mayor japonés y todo en blanco y negro**; y la imagen debe
    ser **candid** — una foto documental espontánea, **no** un retrato posado: que la persona **no
    mire a la cámara**, que esté **en medio de una acción** (leyendo, escribiendo, caminando), en un
    escenario real y con luz natural, y con la **parte baja del encuadre en sombra** para que el texto
    blanco se lea encima. Los retratos formales de frente se ven acartonados y se repiten entre sí
    (dos retratos posados del mismo perfil se leen como «el mismo viejito»).
  - **No se firma** (2026-12-07): las láminas **no llevan firma ni marca** — ni la del molde ni una
    propia. Arturo: *«los firmaste Hamaca Azul y nadie pidió firmarlos»*. Al pie quedan solo la
    etiqueta de categoría y el número de orden.
- **`imageTextMode`** — **quién pone el texto del slide**: `'complete'` (la IA crea el slide entero,
  con el texto) o `'background-only'` (la IA crea **solo el fondo** y el texto se compone aparte, en
  el post). **`null` o ausente = «sin definir»: se pregunta, no se decide.**
- **`imageModel`** — con qué modelo se genera. Totocha: `nano-banana-2` (el único que acepta
  `image_input`). Hamaca Azul: `seedream-v4` (**no** acepta imágenes de referencia).

Se releen **justo antes de generar** (igual que las imágenes de identidad, que cambian de URL al
reemplazarse). **Error real:** se generó una portada con `nano-banana-2` dibujando el texto cuando
Hamaca Azul pedía `seedream-v4` con el texto compuesto aparte — 12 créditos tirados y la imagen
rehecha. El flujo correcto (`background-only`) además es más barato: el fondo cuesta 5 créditos y el
texto 0.

## Entregar el guion: el original al lado del propuesto (regla de Arturo, 2026-12-06)

Cuando se le manda un guion a Arturo, va **con el original al lado del propuesto**, comparado
**slide por slide**. Mandar solo el propuesto con una nota de cuánto se parece **no** es la
entrega: él juzga la variación viendo las dos columnas de un vistazo. Palabras suyas:
*«cuando me mandes un guion debe de venir el original a un lado del propuesto slide por slide
o enunciado por enunciado en el caso de los videos»*.

```
SLIDE 1
ORIGINAL:  <texto del molde, tal cual>
PROPUESTO: <nuestro texto>
```

Tampoco sirve el formato de máquina con rótulos internos (`SLIDE 1 — Portada / TEXTO: … /
VISUAL: …`): eso es el registro que va en la app, no lo que se le manda. La imagen va aparte.

## Pipeline reproducible — hacer el siguiente (paso a paso)

```bash
mkdir -p /root/desmenuzados-carrusel/<caso> && cd /root/desmenuzados-carrusel/<caso>
cp /root/desmenuzados-carrusel/_tools/build_slides.py \
   /root/desmenuzados-carrusel/_tools/build_carrusel.py .
mkdir -p ai && cp /root/desmenuzados-carrusel/_tools/gen_backgrounds.py ai/

# 0) Guardar los slides de referencia FUERA de la caché (ver Pitfalls) y analizarlos
#    -> desmenuzado.md
#    Editar SLIDES / SLIDES_REESCRITO en build_slides.py con el texto del caso.

# 1) (Opcional) Generar fondos con IA. Editar CONCEPTS en ai/gen_backgrounds.py.
export KIEAI_API_KEY=$(ssh root@100.68.238.117 \
  'grep -m1 "^KIEAI_API_KEY=" /root/projects/ttchop/ttchop-server/.env | cut -d= -f2-' \
  | tr -d '"'"'"'\r\n')          # nunca imprimir la clave
python3 ai/gen_backgrounds.py     # crea manifiesto ANTES de poll-ear (no re-cobra timeouts)

# 2) Montar el set completo (10 slides) con el fondo elegido y el texto reescrito
python3 build_carrusel.py --fondo fondos/A_retrato.jpg --texto reescrito --out final_A
#    --texto: reescrito | original     --out: carpeta nueva (no pisar entregas)
#    Para publicar el mismo post con otra foto:
#    python3 build_carrusel.py --fondo fondos/B_ventana.jpg --texto reescrito --out final_B

# 3) QA antes de entregar
#    - hoja de contacto 5x2 y revisión con visión
#    - medir márgenes: ninguna línea puede salirse del ancho (a 64 px, ≤16 caracteres/línea)
# 4) Entregar los PNG individuales en orden por Telegram (no ZIP). Nunca publica el bot.
```

**Especificación de diseño vigente** (la del caso 01, reutilizable):

| Pieza | Valor |
| --- | --- |
| Lienzo | **1080×1440** (3:4) |
| Fondo | imagen B/N recortada a 3:4 + viñeta/oscurecido para legibilidad |
| Tipografía | **`Noto Sans CJK JP` Bold 64 px**, interlineado 98 px |
| Texto | blanco **#ffffff** centrado, **sin caja**, sombra suave |
| Bloque | centrado vertical a **≈53 %** de la altura |
| Atribución | 「アドラー心理学」 (o la que corresponda al tema) debajo |
| Número de orden | **«N / 10»** abajo al centro |
| Salida | PNG individuales, 1080×1440 |

**Fuentes japonesas disponibles** (son las únicas 3 familias reales en los hosts; DejaVu/
Liberation no traen japonés):
`KeinannMaruPOPjp` (redondeada, estándar de portadas ttchop, `/root/dualshaver-announcer/`),
`Noto Sans CJK JP`, `Noto Serif CJK JP` (+ `Noto Sans Mono CJK JP`, monoespaciada).

**Avatar y bio de la cuenta** (propuestas del 2026-11-26, en `perfil/` del caso 01):
avatar **tipográfico** — un kanji fijo (p. ej. 「心」) blanco sobre fondo oscuro: se lee a
tamaño diminuto y mantiene la identidad B/N + texto blanco. Bio propuesta:
「心を軽くする言葉を、ひとつずつ。／人間関係やマインドセットのヒントを発信しています🌿／
フォローしてもらえると嬉しいです。」

**Costos:** generar fondos = **5 créditos por imagen** (kie.ai, `bytedance/seedream-v4-text-to-image`).
Los fallos del proveedor **no se cobran**. **La corrida diaria del carrusel está pre-autorizada por Arturo
(2026-12-21): no se pide autorización de gasto** para ella ni para completar el carrusel que él pida ese día
— se mide el saldo para saber qué cabe, se genera el set completo y se le dice la cifra al entregar. Solo si
el saldo no alcanza materialmente se reporta con la cifra exacta y se entrega lo que sí alcance. La *recarga*
de créditos sí requiere su «sí».

## Caso 01 — Frases de psicología (Adler) · 2026-11-26

Primer caso. Cuenta japonesa de frases con retrato vintage en B/N.

- **Entrada:** 11 imágenes (960×1280). **10 de contenido** + **1 final de anuncio de la app
  Motto**, que Arturo pidió **ignorar** (guardado solo como referencia).
- **Formato medido:** fondo **idéntico en los 10 slides** (retrato B/N con viñeta); texto
  blanco **#ffffff** centrado sin caja con sombra; gothic/rounded sans; cuerpo ≈48 px de
  tinta e interlineado ≈83 px (a 960 de ancho); atribución 「アドラー心理学」; bloque centrado
  vertical a **≈53 %**.
- **Arco:** hook (el mal humor es el mayor pecado) → definición (inmaduro) → mecanismo
  (busca atención) → tesis (controla al otro) → juicio (niño de 3 años) → consecuencia
  (tratarles en serio hace perder) → consejo (ignorar) → mandato (no gastar tu tiempo) →
  compasión (pobre persona) → cierre (concéntrate en lo tuyo).
- **Entrega final:** texto **reescrito** (propio, mismo arco) + fondo **A** (retrato de
  época generado con IA, B/N) → `final_A/01..10.png` (1080×1440).
- **Fondos guardados** en `fondos/`: `A_retrato` (elegido), `B_ventana`, `C_textura`,
  `D_adler_dominio-publico` (la foto original de Adler) + `README.md`.
  Generación: `ai/gen_backgrounds.py`; gastado **15 créditos** (A, B y C — el C falló en el
  primer intento sin cobro y se reintentó). El texto de referencia se conserva también: para
  volver a él, `--texto original`.
- **Título/hashtags entregados:** 不機嫌で周りを振り回す人には、関わらなくていい。 +
  `#名言 #心理学 #人間関係 #マインドセット #人生 #アドラー心理学 #気づき`. **No** se copia el CTA
  de la app de la cuenta de referencia (es de ellos y no tenemos esa app).
- **Nota de coherencia:** el [[nicho-cabello-tiktok|research de nicho]] había elegido
  *accesorios y herramientas de peinado*; el contenido que se está produciendo para hamaca
  azul es **carruseles de frases**. Encaja con «crecer seguidores primero» (las frases crecen
  rápido), pero **queda pendiente confirmar** si el nicho de producto sigue siendo cabello o
  cambió.

## Segundo formato: texto vertical (tategaki) — casos 02 y 03

La misma cuenta de referencia (Motto) publica **otro diseño**: **frases sueltas en texto vertical**
sobre fondo crema. Es el formato de los casos 02 y 03 (ver `desmenuzado.md` de cada uno).

| Pieza | Valor |
| --- | --- |
| Lienzo | **1180×1574** o **1080×1440** (3:4) |
| Fondo | **crema liso `#F4EDDB`** |
| Texto | **vertical (tategaki)**, columnas **de derecha a izquierda**, tinta `#2C231A` |
| Cuerpo | ≈**66–72 px** (ancho de columna ≈63–79 px) |
| Intercolumnas | paso ≈78 px |
| Etiqueta / atribución | vertical, ≈**35 px**, al pie **a la izquierda**, en dos columnas |
| Marca | **ninguna**: no se firma (regla 2026-12-07). Ni la del molde ni una propia |
| Número de orden | **«N / 10» arriba a la derecha** (lo pide Arturo; el molde no lo trae) |
| Extras | sin flechas ni contador (el molde no numera) |

- **Qué lleva cada cuenta como "etiqueta"**: el caso 02 atribuye cada frase a **personas reales**
  (nombre + rol) — y varias son **misatribuciones conocidas**; el caso 03 usa una **etiqueta de
  categoría** (「ムカついた時に読みたい言葉»). Para lo nuestro: **frases propias** con etiqueta de
  categoría, o citas **verificadas** si se quiere atribuir.
- **La portada es el punto delicado**: el caso 02 abría con una **obra con copyright** (Magritte);
  el 03 **no tiene portada** (10 frases + CTA). Si un molde trae una imagen ajena, **hay que
  hacer una propia**.
- **El renderizador de este formato es nuevo**: PIL no trae maquetación vertical; hay que
  **dibujar carácter por carácter**, por columna, de derecha a izquierda (ojo con 、。「」 y con el
  centrado del bloque).
- **La fuente la define Arturo, no el molde**: aunque la referencia use **mincho**, para lo
  nuestro va **la fuente definida del proyecto** (`Noto Sans CJK JP`, **gothic**,
  `NotoSansCJK-Bold.ttc` index 0). Dijo explícitamente que la mincho "no es la fuente que
  definimos" (2026-11-26).
- **Vale para TODOS los formatos, incluido el de frase/retrato (Motto).** El **mincho no se usa
  en ninguna lámina**: aunque el molde de frase con retrato B/N lo traiga —y su compositor
  `build_frase_retrato.py` lo use por defecto— el **cuerpo de la frase y el rótulo van en
  gothic**. Arturo lo volvió a corregir el **2026-12-08** al ver un set compuesto en
  `NotoSerifCJK`. Solo el **número de orden** puede ir en serif discreto (Liberation Serif Bold).
- **El fondo puede ser una FOTO propia** (no solo el crema): el renderizador acepta foto y
  entonces el texto va **en claro con sombra**. El C03 usó el **papel arrugado en B/N** que mandó
  Arturo (`fondos/fondo-papel-negro.jpg`), recortado a 1180×1574 y oscurecido ×0.86.
- **Casos:** **C02** (`C02_motto-meigen`) — 12 de contenido + CTA; traía la portada de Magritte y
  atribuciones a personas. **C03** (`C03_motto-mukatsuita`) — el **molde más limpio** (10 frases +
  CTA, etiqueta de categoría, sin portada ni duplicados) y **el primer formato ENTREGADO**: 10
  frases propias, fondo de papel propio, pie «Hamaca Azul», etiqueta 「自分を守る言葉» →
  `final_foto/01..10.png`, scripts `build_tategaki.py` + `build_c03.py` (copia en `_tools/`).

## Formato histórico: carrusel en español con fondo IA — C04 (Totocha)

**No usar su tema para nuevos posts.** Desde el 2026-12-04, Totocha hace contenido en español de México **sin temática religiosa** (ver [[nicho-totocha]]). Se conserva C04 para rastrear el trabajo anterior. Su composición visual es separable del tema.

Caso de la primera etapa de Totocha, a partir del molde «Davi».
Molde: **2 slides** (collage B/N + «La biblia dice:» y una foto de Biblia con cita + mensaje).

Lo que quedó como formato propio:

| Pieza | Valor |
| --- | --- |
| Lienzo | **1080×1920 (9:16)** — el fondo es 9:16 y entra **completo, sin recorte** (pantalla completa) |
| Fondo | **UNA imagen generada con IA** reutilizada en todos los slides, **a sangre**; velo mínimo (≈58/255 solo arriba). El C04 usó un **amanecer vertical hecho a medida** (cielo oscuro arriba para el texto). Se ofrecen **varias opciones** y él elige |
| Tipografía | **profesional (fuentes variables OFL)**: `Playfair Display` (referencia y gancho), `Lora` (versículo y reflexión), `Inter` (rótulo). **Sombra suave en capas**, nunca contorno duro (`stroke_width`) |
| Texto | blanco cálido, alineado a la izquierda (salvo el gancho, centrado); `Lora` a 0.2 pt de interletrado natural; márgenes x=96 |
| Slides | **3**: gancho (“Es solo un verso de la biblia…”) → **cita bíblica real** (texto RVR1960; el C04 terminó con **Isaías 41:10**) → **reflexión propia** (el C04 la llevó **sin rótulo**, por pedido de Arturo) |
| Cuenta en ese caso | **Totocha** (ES-MX); el C04 usó **RVR1960**. No es una instrucción editorial vigente. |
| Marca | **sin marca** en los slides (el nombre de la cuenta va en el perfil) |

- **Lección histórica de atribución:** C04 distinguió la cita verificada de la reflexión propia. No atribuir una paráfrasis o reflexión a su fuente como cita literal.
- **Idioma español** ⇒ tipografías latinas (las JP de los otros formatos no aplican).
- Coste: **5 créditos por imagen IA**. Ojo: ofrecer **varias opciones de fondo** es lo que Arturo
  espera (pidió «otras imágenes como opciones» y luego descartar la cruz de una); el C04 gastó
  **25 créditos** en 5 fondos. Artefacto: `/root/desmenuzados-carrusel/C04_davi-biblia/`
  (`final/01..03.png`, `ai/`, `build_c04.py`).

## Pitfalls

- **No mezclar** con el desmenuzado de video ni con su índice (`creators-research`).
- **No copiar atribuciones del molde sin verificarlas.** En el C04, el molde atribuía a Romanos 8:28 una frase que no era una cita literal.
- **Copiar los slides fuera de la caché** antes de 24 h: los adjuntos entrantes se
  autolimpian y con ellos se pierde la fuente.
- El nombre de carpeta que da el gateway a cada adjunto es su **SHA-256**: no contiene el
  orden ni el nombre original.
- El **fondo puede ser una sola imagen** repetida en todos los slides: comprobarlo por
  diferencia de píxeles, no a ojo (el zoom aparente engaña).
- **Dos líneas largas se salen del ancho:** a 64 px, cada carácter CJK mide 64 px y el `assert` del compositor
  corta en `W − 150` (= 930 px a 1080 de ancho), así que ninguna línea puede pasar de **14 caracteres**
  (medido: dos líneas de 15 reventaron el render en el carrusel «心に効く心理学11の話»). Medir los márgenes
  antes de entregar.
- Al centrar texto en PIL, **no** usar `anchor="mm"` y restar `ancho/2` a la vez: se
  desplaza a la izquierda. Con `anchor="mm"`, la x es el centro del lienzo.
- La **traducción es de revisión**, no un hecho verificado: marcar matices (p. ej. 不機嫌 =
  mal humor/estar de mal genio; 「幼稚」 = inmaduro/infantil).
- **La cuenta ajena puede promocionar su propia app**: ese CTA no se copia.
- Los fondos generados salen **1600×2848** (9:16); al montar se recorta el centro a **3:4**.
- **Los fondos de IA pueden traer TEXTO quemado aunque el prompt pida «no letters».** Medido el
  27-nov con `bytedance/seedream-v4-text-to-image` (kie): **las dos** generaciones de un papel
  arrugado salieron con rótulos inventados («HOTONE' & PROURG», «MASHA PASHI» + subtítulo).
  **Regla:** mirar con visión **cada** fondo generado antes de montarlo y, si el rótulo está en una
  franja (casi siempre arriba), **recortar por debajo** (escalar a 1180 de ancho y recortar con el
  offset que deje el texto fuera). No basta con confiar en el prompt.
- El formato **tategaki se puede repetir con tema hermano** cuando el molde llega dos veces: en vez
  de republicar lo mismo (caso C03 → C05), se cambia **la etiqueta de categoría y las 10 frases**
  manteniendo lienzo, fuente, etiqueta y pie.
- **Si el fondo lleva una persona, pide la etnia en el prompt y compruébala con visión.** Medido el
  27-nov: sin decirlo, `seedream` devolvió **rasgos europeos**; con «japanese» en el prompt, un señor
  mayor japonés (C05). Se generan 2 y se elige.
- **Con fondo de retrato, el bloque de texto centrado del molde tapa la cara.** Solución aplicada en el
  C05: bajar el bloque (`CY_Q 0.63`), la etiqueta (`CY_L 0.78`) y el pie (`FOOT_Y 0.945`; el
  renderizador `build_tategaki.py` ahora expone `FOOT_Y`, antes fijo en 0.845) para que el texto vertical
  caiga sobre la ropa oscura y la cara quede libre. (En el C01, aprobado, el texto sí cae sobre la cara:
  el criterio admite ambas, pero en vertical se lee mejor despejada.)

## Descripción larga para carruseles (regla de Arturo, 2026-11-28)

Arturo: «dice TikTok que una descripción larga es mejor para el carrusel». **A partir de ahora, todo
carrusel se entrega con descripción larga**, no solo con el título:

- **Qué se entrega, en el mismo mensaje de entrega y en bloques de código listos para pegar:**
  1. el **título** solo, en su propio bloque, y
  2. la **descripción larga CON los hashtags juntos en UN SOLO bloque de código** (los hashtags como **última línea de la misma descripción**), para copiar de un jalón — **no** en bloques separados (corrección de Arturo, 2026-12-10).
- **Anatomía de la descripción larga** (probada en el C08): **gancho empático** en una línea (la frase que
  el lector diría de sí mismo) → una línea por bloque/slide del carrusel (ídem si son frases o giros) →
  una frase que baje el tono («no son palabras difíciles…») → **cierre que pida guardado y comentario**
  (las dos señales que empujan alcance) → **hashtags**.
- **Idioma:** el de la cuenta de destino confirmada (japonés para Hamaca Azul / Hamaca Shop; español de México para Totocha). No deducir la cuenta a partir del idioma de la revisión o del archivo.
- **Nunca** el CTA de la app ajena ni hashtags de afiliado en un post de contenido.

## Sacar las imágenes de una referencia guardada como `.mht`

Cuando Arturo manda la página del descargador (`snaptik.fi`, «Saved by Blink») en vez del ZIP:

- El `.mht` es MIME multipart: `email` de Python lo parsea. La parte `text/html` trae el **copy del post**
  (con los hashtags y **las métricas: vistas / ❤ / comentarios**) y las partes `image/*` traen los slides.
- **Las partes de imagen pueden venir destruidas:** con `Content-Transfer-Encoding: binary` pero el binario
  convertido a texto (cada byte inválido → el literal `\ufffd`), así que **no decodifican** como JPEG.
- **Lo que sí sirve:** las cabeceras `Content-Location:` llevan las **URLs firmadas del CDN de TikTok**;
  se descargan con `urllib` + `User-Agent` normal y salen en HD (comprobado 8/8, con ~5 días de validez).
- Copiar el `.mht` fuera de la caché del gateway antes de trabajarlo.

## Relacionado

- [[cuentas-tiktok-shop-affiliate]] — las cuentas (hamaca shop / hamaca azul).
- [[nicho-cabello-tiktok]] — research de nicho para hamaca azul.
- [[ttchop-carousel-creation]] — creación de carruseles (Kie.ai/local, QA).
- [[dashboards-hosting]] — dónde viven los dashboards publicados (video).
- [[recrear-video-creadores-edits]] — el equivalente para VIDEO (no mezclar).

## Espera el OK antes de gastar créditos (kie.ai)

- **Nunca corras una generación sin OK explícito.** Di cuántas láminas y cuántos créditos serán y espera el
  *«dale»*. `nano-banana-2` en modo `complete` a 3:4/2K cuesta **12 créditos por lámina**.
- **Un comentario de Arturo no es una orden.** *«Las manos se atraviesan el fondo rosa»* o *«el fondo se parece al
  de la mañana»* son **observaciones**: acúsalas, propón el arreglo y **pregunta** si lo quiere cambiado. El
  2026-12-08 se tiraron **~24 créditos** regenerando dos láminas que él no había pedido rehacer.
- Si pide rehacer, rehaz **solo la pieza pedida**, verifica con visión (**0 créditos**) y no vuelvas a tocar el set.
- Saldo: `curl -s -H "Authorization: Bearer $KIEAI_API_KEY" https://api.kie.ai/api/v1/chat/credit` (la key vive en
  `/root/projects/ttchop/ttchop-server/.env`; **nunca imprimirla**).


## Correcciones 2027-01-01 (vigentes; mandan sobre lo anterior)
- Captcha o login: aviso por Telegram siempre; no cambiar de formato; contenido propio solo con OK de Arturo.
- TikTok y navegador: solo desde el Pi. Nunca desde el VPS.
- Listas reiniciadas cuando Arturo lo pide: sin filtros; casos de disco también repetibles (orden pendiente).
- Fondo de Hamaca Azul: persona en acción (no retrato), dos conceptos, CY medido con visión, CTA en CY 0.20 si ocupa 4 líneas.
- Registro: módulos 1, 2, 3, 8, 12-15 (y 4 si la salida existe) + marca en blacklist «ya lo hicimos», con conteo antes → después.
