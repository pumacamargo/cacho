---
title: Kalodata — acceso, reporte diario, descarga de videos y publicación
created: 2026-12-02
updated: 2026-12-17
type: runbook
tags: [runbook, kalodata, tiktok, research, automatizacion, proceso]
status: active
confidence: high
related: [acceso-ftps-lemon-sushi, dashboards-hosting, cuentas-tiktok-shop-affiliate, hardware-celular-android]
---

# Kalodata — runbook completo

> **Idioma: INGLÉS (2026-12-16).** Arturo pidió que **todo** salga en inglés, no en español: los reportes de
> Telegram, la página del día, las páginas de categoría, el CSV y el dashboard central del grupo Kalodata.
> Los títulos japoneses se traducen JP→**EN**, el sidecar de títulos es **`<fecha>_en.json`** (antes `_es.json`)
> y las cabeceras del CSV van en inglés (`Product (JP)`, `Product (EN)`, `Commission% (n/a=unknown)`,
> `SCORE v2 (composite)`…). Si renombras una columna, actualiza `top_del_csv()` en `kalodata-productos-cron.py`.
> Nombres de variables, comentarios y logs internos siguen en español: no los ve el usuario.

Todo lo necesario para sacar datos de **Kalodata** (TikTok Shop Japón) sin intervención manual repetida: entrar, filtrar, sacar el reporte diario, **descargar los videos** y **publicarlos** en el dashboard central.

Kalodata se automatiza **desde el Chromium del Raspberry Pi**, nunca desde el VPS ni desde la PC de Arturo: la IP de casa pasa Cloudflare, la del VPS recibe 403.

## Cadena de acceso

```
vps-tools --SSH/Tailscale--> Pi 5 (100.117.79.114) --Chromium (perfil kalodata)--> kalodata.com
```

- El Pi **siempre por Tailscale** (su IP local cambia: era `.15`, luego `.11`).
- Chromium del Pi: perfil `/home/pi/.config/chromium-kalodata`, lanzado **como `pi`** (si el perfil es de `root` no persiste la sesión), puerto de depuración **9222**.
- Túnel desde el VPS: `ssh -L 9222:localhost:9222 root@100.117.79.114` (o `-D 1080` para SOCKS).
- La sesión de Kalodata la deja iniciada **Arturo**. El asistente **no teclea ni lee contraseñas**: existe `/root/kalodata_login.py`, que lee de **STDIN** y nunca imprime el valor. El archivo `/home/pi/credenciales.txt` (600) es **de Arturo**, no del asistente.

## Control del navegador (CDP)

Todo se maneja por **CDP sobre websockets** (`http://localhost:9222/json` para listar pestañas). Dos reglas que costaron tiempo:

1. **Clic real, no `element.click()`** → `Input.dispatchMouseEvent` con `mousePressed` + `mouseReleased`.
2. **Buscar por CLASE CSS, no por texto** → los componentes usan clases estables (`hover:bg-filterOptionBgHover`, `Layout-VideoCover`, `group/video`); el texto cambia con el idioma.

## Filtro de fechas (la clave: `hover:bg-filterOptionBgHover`)

1. Abrir el selector de fechas (clic real).
2. Las opciones se localizan por la clase **`hover:bg-filterOptionBgHover`** (no por texto).
3. Clic real sobre **`Yesterday (12/01)`** y luego **`Submit`**.
4. **El filtro se resetea al recargar** — reaplicarlo siempre.

Opciones del popup: `Yesterday` · `Last 7 Days` · `Last 30 Days` · `Customize`.

## Reporte diario (videos con más productos vendidos)

1. Ir a `/video`.
2. Aplicar el filtro de fechas (arriba) → `Yesterday`.
3. Ordenar por **Item Sold** descendente. **La cabecera alterna el orden en cada clic** → verificar los valores (no asumir); el primero debe ser el mayor.
4. Capturar la tabla (JPEG 88–90).
5. Entregar: **imagen + traducción de los títulos al inglés + números clave** (vendidos, ingresos 円, vistas, **GPM**).

## Descargar un video

El thumbnail **no es un `<img>`**: es un `<div class="Component-Image Layout-VideoCover …">` con `background-image`. Por eso buscar `<img>` no encuentra nada.

**Para abrir el detalle hay que dar clic al contenedor del título, no al texto.** El HTML del título trae `group-hover/video:text-kds-accent`: eso significa que el elemento clickeable es el **ancestro con `group/video`**. El `<span>` del texto no tiene handler; clicar el texto (o su ancestro `<div>` inmediato) no abre nada.

Pasos:

1. **Cerrar cualquier popup** (Escape ×2). Si queda un popup encima, el clic cae sobre él.
2. Localizar el ancestro con **`group/video`** del título de la fila y **clic real** en su centro.
3. Se abre una **pestaña nueva**: `kalodata.com/video/detail?id=<ID>&language=en-US`.
4. En esa pestaña, botón **`Download`** (arriba a la derecha del modal). **Ojo — la UI cambió (medido 2026-12-09):**
   ya **NO despliega el submenú** con `Download` / `No Watermark`; el clic **descarga directo**. Al clicar solo se
   añaden 3 nodos al DOM y no aparece ningún menú (ni por clic ni por hover).
5. El archivo cae en la **carpeta de descargas del navegador** (`/home/pi/Downloads`) como **`<ID>.mp4`**; si se
   repite la bajada queda como **`<ID> (1).mp4`**. Redirigir con `Browser.setDownloadBehavior` → `downloadPath`
   **no surte efecto** en esta UI (probado: el archivo salió igual en `~/Downloads`), así que **leer de ahí**.
6. **Alternativa verificada** (sin clicar nada): la página de detalle expone la **URL directa del MP4** en su
   reproductor — `document.querySelector('video').src` → `https://live.kalocdn.com/video/<ID>.mp4?key=…&time=…`
   (la firma **caduca**, hay que bajarlo al momento). Sirve igual con los **AD**.
7. Traerlo al VPS con `scp` y verificar con `ffprobe` (720×1280, ~19–90 s, H.264 + AAC). **Sale limpio, sin marca
   de agua ni handle** (revisado un fotograma el 2026-12-09).

**Esperas que funcionan:** 14 s tras abrir el detalle y ~20 s tras clicar `Download` (con menos, el modal no
termina de cargar y el botón `Download` no aparece).

**No se puede descargar:** los **carruseles** y los videos con pauta (**AD**). En esos el modal no trae `Download`.

**Atajo verificado (2026-12-08) — no hace falta el botón:** la página de detalle
(`/video/detail?id=<ID>`) expone la **URL directa del MP4** en su reproductor:
`document.querySelector('video').src` → `https://live.kalocdn.com/video/<ID>.mp4?key=…&time=…`
(la firma **caduca**, hay que bajarlo al momento). Funciona igual con los **AD**. Se baja con `fetch` desde un
script en el Pi o con `curl`. Arturo: *«no importa la marca de agua»* → se entrega el MP4 tal cual, sin
perseguir el submenú «No Watermark» (los desplegables de Kalodata son **Ant Design** y no abren por CDP ni con
clic ni con hover en la práctica). **Pitfall:** los textos de los botones traen un **icono en área privada
(U+E624)** delante; el `innerText` es `"\uE624\nDownload"`, así que hay que comparar con **«contiene»**, no por
igualdad (`trim()` no quita el PUA).

## Carruseles (no hay descarga → se manda el enlace)

**Para rankearlos** (los que más venden), aislarlos con el filtro **`Duration (s)` Max = 2** — los posts
foto tienen duración ≈0 s y Kalodata **sí** les cuenta las ventas. La receta CDP exacta (input React: evento
`char` + `Apply` del popup + `Submit` del panel; el `Apply` real es el nodo **más estrecho**) vive en el
skill `ttchop-kalodata` §«Receta que sí aplica el Duration Max=2». Verificado 2026-12-12.

Un carrusel abre un modal **sin botón `Download`**, pero **con `View on TikTok`**. El enlace se puede **construir sin abrir nada**:

1. El **ID** está en la URL de la portada: `https://img.kalocdn.com/tiktok.video/<ID>/cover.png`.
2. El **usuario** está en la tabla (ojo: puede venir recortado; el real se confirma en el detalle).
3. El enlace es **`https://www.tiktok.com/@<usuario>/photo/<ID>`** (para carrusel) o `/video/<ID>` si fuera video.

**Verificado** contra el botón real: Kalodata abre `…/photo/<ID>?image_index=3`, o sea la misma URL con el índice de imagen.

Vía alternativa (más lenta): `group/video` → detalle → **`View on TikTok`** → abre la pestaña real de TikTok → leer esa URL.

## Descargar las imágenes de un carrusel (SnapTik)

Kalodata **no** descarga carruseles, pero las imágenes se bajan con **SnapTik**, desde el mismo Chromium del Pi:

1. Abrir `https://snaptik.fi/en/download-tiktok-photo-slideshow` — carga **limpia** desde el Pi, sin captcha ni Cloudflare.
2. Pegar la URL del carrusel (`https://www.tiktok.com/@<usuario>/photo/<ID>`) en el campo *"Paste TikTok photo slideshow or carousel URL here"* (usar `Input.insertText` por CDP).
3. Clic en **Extract Photos** → aparecen las imágenes del CDN (`p16-common-sign.tiktokcdn-eu.com/...~tplv-photomode-image.jpeg`), más los botones *Download* y *Download All Photos (ZIP)*.
4. Tomar los `img.src` que contengan `/photomode-image/` y bajarlos **al momento**: `curl -sL -A "Mozilla/5.0" -o carousel_NN.jpg <url>`. Las URLs llevan **firma que expira** (`x-expires`), así que **no sirven guardadas** para después.
5. El número de imágenes sale del resultado — **no asumir 6**. Verificar cada una con `ffprobe` (el carrusel de ejemplo dio 6 imágenes de 960×960).

Sirve para cualquier carrusel, no solo los del reporte diario: si Arturo pasa una URL de TikTok con `/photo/`, este es el camino.

## Publicación: estructura y generadores

**Un archivo por categoría, un contenedor por día.**

```
/public_html/uploads/vps2/kalodata/
├── videosmasproductos.html          ← la categoría (contenedores colapsables por día)
└── 2026-12-02/                      ← los medios del día
    ├── index.html                   ← la ficha del día (tabla + videos embebidos)
    ├── video1_336.mp4               ← 336 vendidos
    ├── video2_293.mp4
    └── video4_272.mp4
```

- **Generador de categorías:** `/root/central/build_kalodata.py`
  - Origen: `/root/central/kalodata/<categoria>/<fecha>.html`
  - Salida: `vps2/kalodata/<categoria>.html` (plantilla: `/root/central/kalodata_plantilla.html`)
  - **Agregar categoría** = crear la carpeta y re-ejecutar. **Agregar día** = dejar `<fecha>.html` y re-ejecutar.
- **Grupo «Kalodata» en el dashboard central:** `/root/central/build_central.py` (respaldo `build_central.py.bak-1510`). Una tarjeta por categoría; título desde `KALO_TITULOS`.
- **Publicar:** `python3 /root/desmenuzados-video/_tools/publish_ftp.py put <local> <destino>` (verifica por lectura de vuelta + SHA-256). Comandos: `list`, `put`, `putmany`. Credenciales en `/root/.config/ftp/ftpAccess.txt`, nunca se imprimen.
- Regenerar el central después de publicar.

**Cuidado con las rutas de los assets:** la ficha del día se **incrusta** en la página de la categoría, que vive un nivel arriba (`kalodata/`). Por eso **todo** asset (videos, imágenes) debe llevar el prefijo de la fecha en su ruta: `2026-12-02/video1_336.mp4`, `2026-12-02/tabla-2026-12-02.jpg`. Sin el prefijo la ruta resuelve a `kalodata/…` y da 404 — pasó dos veces (videos y luego el screenshot). **Verificar siempre con `curl` la URL final de cada asset publicado, no solo la de la página.**

**Regla de Arturo:** cada día que se suben los videos hay que subir **también el screenshot de la tabla de Kalodata** y embeberlo arriba en la ficha del día (`<fecha>/tabla-<fecha>.jpg`, enlazado para ampliar). El screenshot es la evidencia del reporte.

**Verificar los datos contra el screenshot, no de memoria:** los handles y el GPM se leen de la tabla (el `Creator Info` es el handle real; el GPM es su propia columna, no confundir con `Ad CPM`). En el reporte del 2026-12-02 los handles #1 y #2 y el GPM del #2 estaban mal y se corrigieron contra la captura.

## Pitfalls

- **`pkill -f` se mata a sí mismo** → usar `pkill -x`.
- **La tabla virtualiza las miniaturas**: el índice del arreglo **no** corresponde al número de fila. Localizar por el contenido de la fila, no por posición.
- **El filtro de fechas y la sesión se pierden al recargar** → reaplicar.
- **Verificar siempre por lectura de vuelta + HTTP** antes de decir que algo quedó publicado (el hosting da 404 intermitentes).
- **Antes de borrar artefactos**: mostrar la lista de candidatos y esperar autorización.

## Investigación de productos (`/product`) — pipeline para refrescar la página

Página pública: **https://lemonsushi.com/uploads/vps2/kalodata/productos.html** (una categoría del dashboard,
un contenedor colapsable por día). El pipeline completo, en orden:

1. **Scrape** (`tools/kalodata-productos/scrape_productos.py`, antes `tiktok-tools/kalodata_productos13.py`):
   CDP por el túnel al Pi sobre `/product` con los filtros de Arturo — **Dates = Yesterday · Item Sold > 200 ·
   Creator Number > 10 · Commission Rate < 10% · 50 / Page** — y volcado de todas las columnas + `bgs` (la
   portada `img.kalocdn.com/tiktok.product/<pid>/cover.png`). Deja `<fecha>_50.json` + `<fecha>_tabla.jpg`.
2. **Thumbnails** (`baja_thumbs_productos.py`): baja cada cover, recorta 160×160 y guarda en
   `thumbs/<fecha>/<n>.jpg`. **La carpeta es POR DÍA** — la página del día se embebe en `productos.html` y los
   días anteriores siguen visibles: un nombre plano pisaría sus imágenes (era el comportamiento viejo).
3. **Títulos EN** (`traducir_productos.py`): traduce/condensa los nombres JP con **UNA llamada** a
   `google/gemini-2.5-flash-lite` por OpenRouter (12 por llamada) → `<fecha>_en.json`. `build_productos_dia.py`
   lo lee como **sidecar**; el diccionario `TITULOS` hardcodeado quedó solo de respaldo del día viejo.
4. **Página del día**: `python3 /root/central/build_productos_dia.py <json> <fecha> [universo]` →
   `/root/central/kalodata/productos/<fecha>.html`.
   - **`<fecha>` es la fecha de los DATOS** (la del filtro `Yesterday`), no la de la corrida: la plantilla
     imprime `Yesterday (<fecha>)` y el nombre del día.
5. **Categoría**: `python3 /root/central/build_kalodata.py` → arma `/root/central/productos.html` (embebe cada
   día) y **lo publica** solo por FTPS.
6. **Estáticos**: `publish_ftp.py put` del CSV a `…/kalodata/productos/` y `putmany` de los thumbs a
   `…/kalodata/productos/thumbs/<fecha>/`.
7. **Central**: `python3 /root/central/build_central.py` (regenera y publica `central/index.html`).

**Cron diario (2026-12-14) — job `559ae816f3e6`**, perfil `default`, `no_agent`, **`20 1 * * *`**
(09:20 JST = un minuto después del de carruseles; la expresión se evalúa en la zona del perfil,
Europe/Berlin — en verano europeo cae a las 08:20 JST). Script: `~/.hermes/scripts/kalodata-productos-cron.py`
(copia en `tools/kalodata-productos/`), que corre **todo el pipeline** (scrape → thumbs → títulos EN →
página del día → categoría → CSV+thumbs por FTPS → central) y **manda por Telegram la foto de la tabla
+ la lista con el top 5 por score v2** y el enlace de la página.

- **La fecha de los datos sale del filtro aplicado, no del reloj.** Kalodata **ancla sus presets al
  filtro guardado** (`localStorage.pageListCategory-dateRange`, p. ej. `["2026-11-13","2026-12-12"]`): el navegador
  puede estar en Asia/Tokyo y la etiqueta del popup seguir diciendo **«Yesterday (12/12)»** un día después.
  Medido el 2026-12-14 09:30 JST: su «Yesterday» era **12/12**, o sea **todavía no existía el día 12/13**.
  Por eso el scrape **graba la etiqueta** en el JSON (`fecha_label`) y el cron deriva de ahí el día:
  **si ese día ya está publicado no toca nada** (silencio, ni página ni mensaje). Antes de esto, un
  scrape que no re-aplicaba el filtro republicó el día 12/12 **etiquetado como 13 dic** (se detectó por
  el SHA-256 idéntico al del día anterior) y hubo que retirarlo.
- **La deriva de Kalodata no es fija, y el silencio del cron es la conducta correcta.** Medido de nuevo el
  **2026-12-17 09:56 JST**: el rango del panel era `Last 30 Days (11/16 ~ 12/15)` y «Yesterday» resolvía a
  **12/15**, o sea el día 16 **no existía** todavía (el 12/16 el más nuevo era 12/14: dos días de atraso;
  el 12/17, uno). Por eso el job de productos no mandó mensaje ese día: su guardián vio que el 12/15 ya
  estaba publicado y se calló a propósito (`print` a *stderr* → con `no_agent`, stdout vacío = no se envía
  nada). **No es una falla y no hay que «arreglarlo»**; el día se reenvía cuando se pida con
  `--solo-enviar --fecha 2026-12-15`.
- **Los otros dos jobs NO tienen ese guardián.** El de videos y el de carruseles mandan la etiqueta que
  salga, así que en un día con deriva **repiten un día ya enviado** (el 12/16 mandaron «(12/14)» otra vez y
  el 12/17 «(12/15)») y a esos dos sí les llega mensaje mientras el de productos calla. Pendiente de
  decidir con Arturo si se les pone el mismo guardián y si la corrida se mueve más tarde en el día para
  alcanzar los datos el mismo día.
- **Orden y CDP:** los tres jobs de Kalodata (videos 09:05, carruseles 09:10, productos 09:20 JST) van
  escalonados y **cada uno espera a los otros** (`pgrep` de los scrapers) porque dos scripts CDP
  solapados cierran el popup de filtros y el filtro «no commitea».
- **El paso de fecha del scrape** (arreglado el 2026-12-14) abre el popup con el disparador real —el
  elemento con clase `group/hasvalue` / `group/novalue` cuya etiqueta empieza con «Dates»— y de ahí
  elige la opción `^Yesterday`. Antes buscaba por texto suelto y podía clicar cualquier cosa.
- **El thumbnail se llama por el ID del producto, no por su lugar en la tabla** (arreglado el 2026-12-14):
  antes el archivo era `<n>.jpg` con `n` = lugar en el ranking, así que al re-scrapear el mismo día el
  nombre se **pisaba con OTRO producto** y el navegador/CDN —`cache-control: max-age=604800`, **7 días**—
  seguía sirviendo la imagen vieja: el thumb no cuadraba con el título ni con el enlace de TikTok. Ahora
  es `thumbs/<fecha>/<pid>.jpg` (un nombre = un producto para siempre) y la URL lleva **`?v=<hash>`** del
  archivo, así que un cambio de contenido se revalida. Comprobación de que quedó bien: en la página, el
  `pid` del thumb debe ser **el mismo** que el del enlace `shop.tiktok.com/jp/pdp/<pid>` (medido: 58/58
  tarjetas del día 12/13 en orden).
- `--forzar` reconstruye y republica el día aunque ya exista (reparar o refrescar datos de un día ya
  publicado); `--no-send` hace el pipeline sin mandar nada a Telegram; **`--solo-enviar --fecha AAAA-MM-DD`**
  manda el reporte de un día ya generado, sin scrapear ni publicar (es el “repórtame el día X”).

**Verificación (obligatoria):** leer la página **renderizada** (no solo el HTTP): que el día nuevo sea el
abierto, que los `img[src*="thumbs/<fecha>/"]` carguen (`naturalWidth>0`) y que el día anterior siga ahí.
Además, que el **`pid` del thumbnail sea el mismo que el del enlace** `shop.tiktok.com/jp/pdp/<pid>` de
su tarjeta (así se detecta cualquier descuadre entre imagen, título y enlace).

**Pitfalls:** Cloudflare cachea 4 h los estáticos → enlazarlos con `?v=<hash>` (ya lo hace el generador) y
comprobar `cf-cache-status`; el scraping toma ~2.5 min por corrida y **no correr dos CDP solapados**.
