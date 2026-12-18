---
title: Llenar una publicación de ttchop3 desde un agente
created: 2026-12-05
updated: 2026-12-05
type: runbook
tags: [runbook, cli, almacen]
status: active
related: [ttchop3, ttchop3-plan, kalodata-acceso]
---

# Llenar una publicación de ttchop3 desde un agente

Cómo un agente (Hermes) **descarga media, la sube al Storage de ttchop3 y llena los módulos** de
una publicación, sin romper nada. Es lo que se hizo con los carruseles de Totocha
([[ttchop3]] es la app; [[ttchop3-plan]] es el diseño).

## ⛔ Lo que NO funciona (no lo reintentes)

- **Escribir el documento de Firestore "a mano" con la forma que parece.** La app espera campos
  exactos y un objeto distinto por módulo. Se comprueba comparando contra una publicación **hecha
  por la app**; si no coinciden los campos, está mal.
- **Subir la media antes de tener el id de la publicación.** Cae en una carpeta `nuevo/` que hay
  que limpiar después. **Primero el id, después los archivos.**
- **Deduplicar los slides por URL.** El mismo slide puede llegar con **dos URLs distintas**: hay
  que deduplicar por **md5** (caso real: declaraba 4, bajaron 5, uno era copia exacta).
- **Dar un porcentaje de cercanía "a ojo".** Medido con `difflib` puede estar 3-4 puntos abajo.
  **Se mide, no se afirma.**
- **Confiar en que la medición se rompe al agregar cosas.** No: se mide **cuántas palabras de la
  referencia sobreviven**, así que **agregar el CTA no baja el número**.
- **Lanzar dos trabajos del Developer a la vez.** Se pisan los archivos. Y **nunca revertir** el
  checkout mientras uno trabaja.

**Antes de nada:** el acceso autorizado a los datos de Arturo se explica en
[[ttchop3-acceso-agentes]] — **no** se entra a la web con su cuenta.

## La rutina (en orden)

### 1. Bajar la media

Las URLs cortas de TikTok (`vt.tiktok.com/...`) **no se resuelven con `curl`** (TikTok contesta
200 sin redirigir): hay que abrirla en el **Chromium del Pi**, que es un navegador real en IP
residencial. Ver [[kalodata-acceso]] para el túnel y el navegador.

```bash
ssh -f -N -L 9222:localhost:9222 root@100.117.79.114      # túnel, si no está
python3 /root/tiktok-tools/resolver_url.py "https://vt.tiktok.com/XXXXXXX/"
```

Dice la URL real y si es **CARRUSEL** (`/photo/`) o **VIDEO** (`/video/`), y deja el `TARGET`.

```bash
python3 /root/tiktok-tools/bajar_carrusel.py <TARGET> "<url real>" <carpeta>
```

Deja `slide01.jpg`, `slide02.jpg`… **Valida el conteo** contra el "N SLIDES" que declara SnapTik y
**deduplica por md5** y renumera.

### 2. Construir el documento con el código de la app

Lo que hace que la forma cuadre: **importar las funciones del propio repo** en vez de escribir el
objeto a mano.

```js
import { newPublication, moduleAction } from '/root/projects/ttchop/ttchop3/src/lib/project.js'
let p = newPublication('Nombre de la publicación')
p = moduleAction(p, 2, { url, path, format, size, resolution, duration, audio, method, files }, 'complete')
```

`moduleAction(project, n, data, status)` es el que valida: exige los inputs del módulo y que el
módulo tenga su salida. Si algo falta, **truena** — y eso es bueno.

### 3. Subir la media a Storage (ya con el id)

```
users/{uid}/channels/{cid}/publications/{pid}/media/{archivo}
```

Y **guardar la lista de archivos** en el módulo 2, campo `files`:

```js
files: [ { url, name, kind: 'image' | 'video', width, height, bytes } ]
```

`kind` es lo que decide si la galería lo muestra como imagen o como **video reproducible**.

### 4. Escribir en Firestore

Con el token de admin del CLI de Firebase (`~/.config/configstore/firebase-tools.json` en
vps-projects), contra la API REST:

```
PATCH https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/users/{uid}/channels/{cid}/publications/{pid}
```

Los valores van **tipados**: `{stringValue}`, `{integerValue}`, `{booleanValue}`, `{nullValue}`,
`{arrayValue:{values:[…]}}`, `{mapValue:{fields:{…}}}`.

⚠️ **La envoltura de MÁS también truena (2026-12-18).** El cuerpo de un documento es
`{fields: {<campo>: <Value>}}`: si le pasas el resultado del codificador de un objeto entero —o sea
`{fields: {mapValue: {fields: …}}}`— Firestore responde **400 «Invalid JSON payload … Unknown name \"fields\" at
'document.fields[0].value': Cannot find field»**, que suena a campo inexistente y es la capa de más. En los
scripts, un helper `docFields(obj) = Object.entries(obj).map(([k, v]) => [k, enc(v)])` y el cuerpo queda
`JSON.stringify({fields: docFields(doc)})`. El `enc` solo sirve para *valores*, no para el documento.

## Cómo saber que SÍ quedó

1. **Leer el documento de vuelta** y comparar los **nombres de los campos** contra una publicación
   hecha por la app (mismos campos, **17 módulos** — las claves van de `"1"` a `"17"` —, cada módulo
   con su estado y `data`).
2. **Comprobar que las URLs sirven la media de verdad**: `GET` de cada URL debe dar **200**,
   `image/jpeg` (o `video/mp4`) y el tamaño esperado. Esto es lo que decide si los thumbnails
   cargan o salen rotos.
3. **Manejarla** con una cuenta desechable si hace falta ver la pantalla.

## Si algo falla

| Síntoma | Causa | Arreglo |
|---|---|---|
| `curl` de la URL corta da 200 sin destino | TikTok no redirige a un `curl` | Abrirla en el Chromium del Pi |
| El conteo de slides no cuadra | Un slide vino duplicado con otra URL | Deduplicar por md5 |
| Un slide mide 0×0 | La miniatura aún no cargaba al medir | El archivo baja igual: comprobar el md5 |
| Firestore responde 200 pero la app no muestra la media | Falta el campo `files` (solo había `path`) | Agregar `files` y volver a escribir |
| La app dice "no configurado" y no sube | Falta `VITE_FIREBASE_STORAGE_ENABLED=true` | Ver [[ttchop3-plan]] |
| Los slides caen en `nuevo/` | Se subió antes de tener el id | Generar el id primero y limpiar |

## Reglas que no se negocian

- **Renombrar al desmenuzar (regla de Arturo, 2026-12-10):** apenas una publicación queda **desmenuzada (módulo 4)**,
  **cámbiale el nombre a algo fácil de identificar**: `tema corto — idea clave` (p. ej. «Rasuradora 2en1 — ¿Cuál es
  la FALSA?»). **No** dejes el nombre automático «Referencia @creador · …» ni un «(caso XX_…)»: al desmenuzar ya
  sabes de qué trata y el nombre debe decirlo de un vistazo. Cambia `name` **y** `modules.3.data.name` (que
  coincidan).
- **Blacklist:** antes de proponer una candidata, **revisar la blacklist del canal**; y **cuando un post se hace
  o se publica, agregarlo a esa blacklist** como `ya lo hicimos` (ver [[blacklist-posts]]).
- **La media que Arturo pida descargar va SIEMPRE al Storage de ttchop3**, además del NAS.
- **No se reutilizan las imágenes de la referencia**: los fondos se generan propios.
- **El CTA en carruseles es obligatorio**, aunque la referencia no lo traiga.
- **Los datos de Arturo no se tocan**: para probar se usa la cuenta desechable; las publicaciones
  reales solo se llenan cuando él lo pide.
- **No se gastan créditos** (imágenes, voz, video) sin un "sí" explícito.

## HTML del desmenuzado en tt3: URLs absolutas y sin lazy (2026-12-10)

El HTML del desmenuzado (módulo 4, `data.html`) se sirve **desde Firebase Storage**, no desde la carpeta del caso en el hosting. Por eso:
- Las imágenes **NO** pueden ir con rutas relativas (`gifs/sNN.gif`): en Storage esos archivos no existen al lado del HTML y salen rotas. **Sube cada imagen a Storage y usa su URL absoluta** (`?alt=media&token=…`) en el `<img src>`.
- **Quita `loading="lazy"`**: en el visor de tt3 el lazy no se dispara igual y las imágenes quedan en blanco. Carga eager.
- Verificación real: abrir el HTML en el navegador y contar `img.complete && naturalWidth>0` = total de imágenes (no basta el 200 por `curl`, que no prueba el render).
- En el hosting (Lemon Sushi) el mismo HTML también va sin `loading="lazy"` para que no dependa del scroll (y ojo con la **caché del navegador**: recargar con `?v=N`).

Los módulos se llaman `"1"` … `"16"`. Al escribir con la API REST de Firestore **por campo**
(`PATCH … ?updateMask.fieldPaths=…`) la ruta `modules.8.data.versions` devuelve **HTTP 400**:
un segmento que no es un identificador válido tiene que ir **entre comillas invertidas**.

```
mal :  updateMask.fieldPaths=modules.8.data.versions        -> 400
bien:  updateMask.fieldPaths=modules.`8`.data.versions      -> 200
```

En `encodeURIComponent` las comillas invertidas viajan tal cual; el resto de la ruta no cambia.
**Y siempre leer de vuelta**: el 200 dice que el PATCH entró, no que el texto quedó como querías.
Comprobar con una condición sobre el valor releído (p. ej. «¿sigue apareciendo el número viejo?»
debe dar que no).

## El token del CLI se vence cada hora (2026-12-06)

Los scripts que escriben en Firestore leen el token de
`/root/.config/configstore/firebase-tools.json`. Ese access token **dura ~1 hora** y, cuando vence,
el fallo no lo dice: la respuesta llega **sin `fields`** y el script muere con un error confuso
(`TypeError: Cannot convert undefined or null to object`), o con un 401 si usa el endpoint REST.

**Refrescarlo antes de correr cualquier script de escritura:**

```bash
ssh root@100.68.238.117 'cd /root/projects/ttchop/ttchop3 && npx --yes firebase-tools projects:list'
```

Cualquier llamada al CLI renueva el token en el mismo archivo. Comprobarlo con:

```bash
python3 -c "import json,datetime; t=json.load(open('/root/.config/configstore/firebase-tools.json'))['tokens']; print('VENCIDO' if (t.get('expires_at') or 0) < datetime.datetime.now().timestamp()*1000 else 'vigente')"
```

## Nunca reusar la misma ruta de objeto entre módulos (2026-12-06)

**Síntoma:** en la vista de publicación la media de un módulo no se ve; las URLs responden
**403 Forbidden** aunque los datos estén bien y el archivo exista.

**Causa:** dos módulos distintos subieron sus archivos con **el mismo nombre de objeto**
(`.../publications/<pid>/media/slide01.jpg` en el 2 y otra vez en el 12). Firebase Storage
**invalida el token de descarga anterior** cuando el objeto se sobrescribe, así que las URLs que
quedaron guardadas en el primer módulo dejan de servir. El segundo módulo se ve bien; el primero,
no.

**Regla:** cada módulo sube a **su propia carpeta** dentro de `.../media/`:

```
módulo 2   → media/molde/        (lo bajado de la referencia)
módulo 12  → media/              (nuestros slides limpios)
módulo 14  → numerados/          (los mismos con el índice)
```

Y **verificar siempre** después de escribir: pedir cada URL con `Range: bytes=0-99` y confirmar
`200/206` + `content-type` correcto. Un `403` ahí es esto.

**Barrido rápido de todas las publicaciones** (por si ya pasó antes): recorrer los canales, leer
`modules['2'|'5'|'12'|'13'|'14'].data.files[]` y probar cada URL. En el barrido del 2026-12-06
salió **1 publicación con 10 URLs rotas** (`Frases de Kakuei Tanaka`, Hamaca Azul, módulo 2) y
**61 URLs sanas**; se arregló resubiendo a `media/molde/`.

## Poner el `contentType` al subir (2026-12-06)

Con `uploadType=multipart` el objeto queda como **`application/octet-stream`** aunque los bytes sean
correctos: la media se ve, pero la verificación por MIME falla y algunos visores no la pintan. Hay que
ponerlo explícito después de subir:

```
PATCH https://storage.googleapis.com/storage/v1/b/{bucket}/o/{ruta-encodeada}
  { "contentType": "image/png" }     # o image/jpeg
```

Verificado el 2026-12-06: 11 objetos subidos así se corrigieron y las 11 URLs pasaron a responder
`206` con `image/png` / `image/jpeg`.

## Al terminar: marca la referencia en la blacklist (paso 2)

Registrar la publicación en la app **no cierra el trabajo**. Antes de decir «listo», agrega el post de
referencia a la blacklist de esa cuenta de referencia con `reason: "ya lo hicimos"`, **léelo de vuelta** y
dilo en el cierre con el conteo antes → después ([[blacklist-posts]] §Checklist de cierre). Si no, la
siguiente corrida lo vuelve a proponer y se repite el trabajo.

## El registro va al mismo tiempo que el trabajo (regla 20)

No se junta para el final: cada módulo se llena **cuando se produce su artefacto** — el molde al bajarlo, el
desglose al desmenuzar, el guion al aprobarlo, las láminas al montarlas, el post al escribirlo. La app es el
registro **vivo**; un carrusel terminado y sin registrar cuenta como incompleto ([[correcciones-arturo]]).

## Candados de inputs y la trampa del módulo 15

`missingInputs` de `src/lib/project.js` valida al marcar `complete`. Lo que pide cada módulo:

| Módulo | Pide |
|---|---|
| 2 | `url` (o la salida del 1) |
| 3 | `reference` o `script` |
| 4 | `reference` |
| 8 | `theme` |
| 12 | `script` (la salida del 8, o `m3.script`) |
| 13 | `inputs` **y `command`** (el comando de ffmpeg que hizo el video) |
| 14 | el `path` del módulo 13 |
| 15 | **`title` siempre** (+ `description` salvo si el 3 es `video`) |
| 16 | `url` |

**Trampa real (2026-12-07):** con `title: ''` en el 15 la app truena con un **«Missing input»** que **no dice
de qué módulo**. Para encontrarlo, envuelve el bucle de `moduleAction` en try/catch y reporta el número; si
Arturo no pidió título, usa la etiqueta del carrusel y avísale para que lo ajuste.

## Subir las grabaciones del módulo 5 sin navegador (2026-12-08)

Cuando pide que las grabaciones «aparezcan en mi cuenta» y no quiere loguearse, **la sesión del CLI basta
y el trabajo lo hace el agente**: sin navegador y sin su contraseña. (La app tiene **una sola cuenta**, la
suya, y no existe cuenta de agente — por eso la vía por la UI siempre termina necesitando que él teclee.)

Receta verificada con 17 y 19 videos reales:

1. **Traer los videos al host del repo** (vps-projects). Con el NAS montado en el Pi, un `tar` por tubería
   evita el disco intermedio:
   `ssh pi@… "tar -C <carpeta> -cf - ." | ssh root@vps-projects "mkdir -p <destino> && tar -C <destino> -xf -"`.
   Los casos viven en `/mnt/nas/Tiktok/hamaca/edits/<caso>/input/recordings/` (montaje: [[acceso-nas-polaris]]).
2. **Medir con `ffprobe`** en el Pi (`width`, `height`, `format.duration`) — es lo mismo que la app lee de
   un `<video>` en el navegador.
3. **Importar el código de la app tal cual** — `src/lib/recordings.js` es **lógica pura** (sin React, sin
   red, sin Firestore): `await import('file://…/src/lib/recordings.js')`. De ahí salen
   `moduleRecordingReference` (la ruta de Storage), `buildRecording` (el documento) y `parseShotVariant`
   (el shot y la variante desde `01A.mp4`).
4. **Subir a Storage** por REST (`uploadType=media`, token del CLI); el `downloadTokens` que devuelve es
   el `token=` del `downloadUrl`.
5. **Escribir el módulo 5** con el PATCH y su máscara (`modules.\`5\`.data.recordings`).

**LA TRAMPA:** `buildRecording(stub, { url, width, height, duration })` **no** deduce el shot del nombre.
El widget le pasa `shot: measured.shot ?? proposed.shot` con `parseShotVariant(file.name)`. Sin eso las
grabaciones quedan con `shot` y `variant` **vacíos** — pasó con las 17 primeras y se corrigió con un PATCH
del mismo arreglo (sin resubir archivos). Los nombres sin letra (`01.mp4`) quedan sin número **a propósito**
(es lo que hace la app): avisarle y ofrecerle ponérselo a mano.

**Verificación:** leer de vuelta el documento **y pedir cada URL** (`Range: bytes=0-99` → 200/206), y contar
los que traen shot asignado, no solo el total. Resultado del 2026-12-08: `34_pechoabierto` → **17 videos /
264 MB** (tomas 3–7 con A/B/C) a «Rasuradora 2 en 1»; `33_pelapapas` → **19 videos / 320 MB** (tomas 5–9 con
A/B/C) a «Mini rasuradora»; 17/17 y 19/19 URLs vivas.

**SEGUNDA TRAMPA (2026-12-08): `duration` en `null` rompe el PATCH.** Al corregir el shot con un PATCH que
releía el documento, `duration` venía de un `nullValue` y se reescribió como `{doubleValue: null}`: Firestore
responde **400 «Cannot convert firestore.v1.Value with type unset»** — y si se escribe `nullValue`, la
duración se pierde. **Nunca reescribas un campo leyéndolo sin comprobar su tipo**: para las duraciones, usa
los valores reales (los de `ffprobe`) y escribe `{doubleValue: <número>}`. Lo mismo con `size` (entero) y con
cualquier campo que pueda faltar: ponle su valor por defecto explícito antes de mandarlo.

**El módulo 7 se llena con el código de la app.** `mappingRows(project, [])` + `mappingFromRows(rows)`
(ambas en `src/lib/recordings.js`) arman **una fila por grabación** con su `shot`, su `finalName` (el nombre
del archivo) y `approvedBy`/`corrections` vacíos. No lo escribas a mano ni inventes las filas: el widget hace
exactamente eso al abrirse (`Seed mapping once from what module 5 offers`).

## Módulo 13: el comando de ffmpeg (2026-12-08)

El módulo 13 guarda ahora **el comando de ffmpeg con el que se hizo el video**, en el campo `command`
(texto multilínea, se guarda **tal cual** — un comando trae `$`, `{`, `;` y `|` —, con etiquetas
`ffmpeg command` / `Comando ffmpeg` / `ffmpeg コマンド`). Así lo pidió: **solo el campo**, sin botón de
copiar ni nombre de receta. Se ve en la edición y en la vista estándar del módulo.

## La media suelta en Storage NO se ve en la app (2026-12-15)

**Síntoma:** se sube un video (o imágenes) al Storage de ttchop3, la subida responde bien y el archivo
**se lee de vuelta** con su tamaño correcto — y **en la app no aparece por ningún lado**.

**Causa:** la app **no muestra lo que hay suelto en el Storage**. Lee la media **de los módulos de una
publicación** (`modules."2".data.files[]`). Un archivo subido a una carpeta cualquiera
(`users/{uid}/gaviota/…`) existe de verdad, pero es **invisible para la interfaz**. Por eso la regla de
arriba —*primero el id, después los archivos*— no es un capricho de orden: **es la diferencia entre que
se vea o no**.

**Receta verificada (caso real: la película «La gaviota» → publicación 52 de Hamaca Shop):**

1. **Crear la publicación copiando la forma de una hecha por la app** (la vía buena sigue siendo importar
   `newPublication` del repo; copiar un documento real es el plan B y funcionó):
   `GET` de una publicación existente → reusar **todos** sus campos y su `modules` entero (el mapa
   `"1"`…`"17"`, vacío) → cambiar `name` (el número de caso), `status: "idea"`, `schemaVersion`, las fechas
   y vaciar `postUrl`/`notes`/`coverUrl`/`postId` + `metrics`/`costs` → `POST …/publications?documentId=<id>`.
2. **Subir la media a la carpeta de ESA publicación:**
   `users/{uid}/channels/{cid}/publications/{pid}/media/{archivo}` (`uploadType=media`, token del CLI).
3. **Escribir el módulo 2** con la forma que usa la app — claves de `data`: `format`, `method`,
   `resolution`, `duration`, `url`, `files[]`, `path`, `audio`, `size`; y cada archivo con
   `url`, `name`, `kind` (`image`/`video`), `bytes`, `width`, `height`.
   **Cada entrada de módulo es `{status, data}`** — `status` es una **cadena** (`"pending"`,
   `"complete"`…), **no** un campo `type`: poner `type` deja el módulo mal formado y **la publicación
   no se ve en la app** (error real del 2026-12-15, corregido copiando los módulos de una publicación
   hecha por la app). Y `createdAt`/`updatedAt` van como **texto** (`{stringValue: "2026-…Z"}`), **no**
   como `{timestampValue: …}`.
4. **⚠️ LA TRAMPA DEL TOKEN (costó un 403):** la URL de cada archivo es
   `…/o/{ruta-encodeada}?alt=media&token=<uuid>`, y **ese uuid NO se inventa**. Si uno hace
   `PATCH {downloadTokens: <uuid propio>}` y arma la URL con el suyo, el objeto termina con **otro**
   token y la URL responde **403** aunque el archivo exista. **Hay que leer el objeto después de subirlo**
   (`GET …/o/{ruta}` → campo **`downloadTokens`**) y construir la URL **con el que devuelve**.
5. **Verificar:** `GET` de cada URL con `Range: bytes=0-99` → **206** = sirve; **403** = roto. Un `200` de
   la subida **no** prueba nada, y un `HEAD` da 403 incluso en las URLs buenas: **se comprueba con `GET`**.

**Nota:** el token se invalida cuando el objeto se **sobrescribe** (ver la sección de rutas repetidas):
por eso, si se resube un archivo, **hay que volver a leer el token y reescribir la URL**.

## Llenar los 17 módulos de una publicación de video (2026-12-15)

**El mapa `modules` va de `"1"` a `"17"`** y el nombre de cada uno (`src/lib/modules.js`, `moduleNames`):
Buscar media · Descargar media · Organizar media · Desmenuzar media · Grabar/registrar · Definir producto ·
Relacionar grabaciones · Crear script/concepto · Voice over · Música · Overlays · Imágenes · Crear media ·
Crear post · Título y descripción · Estado y URL · Auditar resultados.

**La forma de CADA módulo, tal como la exige Firestore (esta es la trampa que costó un 400):**

```json
{"mapValue": {"fields": {
   "status": {"stringValue": "complete"},        // o "pending"
   "data":   {"mapValue": {"fields": { … }}}     // los campos del módulo
}}}
```
Faltar la envoltura `{"mapValue": {"fields": …}}` da **400 «Unknown name \"status\" … Cannot find field»**.
`status` es **texto** (`pending`/`complete`), **no** un campo `type`.

**Formas reales por módulo** (sacadas de publicaciones hechas por la app — cópialas, no las inventes):
- **2** media: `format` (`MP4`), `method`, `resolution` (**con `×`**: `854×480`), `duration`, `url`, `files[]`
  (`url,name,kind,bytes,width,height`), `path`, `audio` (**`Sí`**), `size`.
- **3**: `name, resolution, aspectRatio, language, type, targetDuration, script, reference`.
- **6** producto: `name, productId, url, price, store, sku, affiliateUrl, image` (copia del catálogo
  `channels/{cid}/products/p_<productId>`).
- **8**: `theme, versions[{id, script}], approvedVersion`.
- **9** voz: `inputs, model, voice, voiceId, speed, script, url, path`.
- **10** música: `duration, tone, model, inputs, url, path, note`.
- **11** overlays y **12** imágenes: **exigen `data.path` como salida** (`hasOutput`) — sin él quedan vacíos
  aunque el PATCH dé 200.
- **13** crear media: `path` (una **URL**), **`command`** (el comando de ffmpeg, tal cual), `bytes, duration,
  fps, frames, width, height, speed, inputs, note`.
- **14** post: `path` y `postPath` (para un video es el mismo MP4 del 13, sin re-render).
- **15**: `title`, `title_es`, `hashtags`, `nota` — la app usa un **titular que vende**, no el nombre del caso.
- **16**: `published` (booleano), `url`, `postId`, `date`, `nota`.
- **17**: `at, atJst, source, views, likes, comments, saves, shares` (se **acumulan**: se agrega una entrada
  por medición, no se pisa).

**La tarjeta de la publicación necesita dos campos del documento** (si no, sale en blanco o pesada):
`coverUrl` = un **póster** (`ffmpeg -i v.mp4 -frames:v 1 -vf scale=720:-2 poster.jpg`, 20-60 KB, subido a
`…/publications/<pid>/media/poster/poster.jpg`) y `previewUrl` = un **clip ligero** (3 s, 480 px de ancho,
15 fps, sin audio, ~60-180 KB, en `…/media/preview/preview.mp4`).

**⚠️ Y la lección más caras de hoy: un script de PRUEBA no se corre sobre la publicación real.** Para
averiguar por qué fallaba un PATCH hice sondeos que escribían módulos de prueba… y con eso **borré la media
del módulo 2** (los archivos sobrevivieron en Storage, así que se pudo reconstruir leyendo sus tokens, pero
por poco). Las pruebas van sobre un **documento de scratch** o sobre un campo inofensivo — nunca sobre el
mapa `modules` de un trabajo real.
