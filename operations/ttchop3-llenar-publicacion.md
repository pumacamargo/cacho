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

## Cómo saber que SÍ quedó

1. **Leer el documento de vuelta** y comparar los **nombres de los campos** contra una publicación
   hecha por la app (mismos campos, 16 módulos, cada módulo con `status` y `data`).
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

- **Blacklist:** antes de proponer una candidata, **revisar la blacklist del canal**; y **cuando un post se hace
  o se publica, agregarlo a esa blacklist** como `ya lo hicimos` (ver [[blacklist-posts]]).
- **La media que Arturo pida descargar va SIEMPRE al Storage de ttchop3**, además del NAS.
- **No se reutilizan las imágenes de la referencia**: los fondos se generan propios.
- **El CTA en carruseles es obligatorio**, aunque la referencia no lo traiga.
- **Los datos de Arturo no se tocan**: para probar se usa la cuenta desechable; las publicaciones
  reales solo se llenan cuando él lo pide.
- **No se gastan créditos** (imágenes, voz, video) sin un "sí" explícito.

## Trampa: escribir un campo cuyo nombre es un NÚMERO (módulos)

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
| 13 | `inputs` |
| 14 | el `path` del módulo 13 |
| 15 | **`title` siempre** (+ `description` salvo si el 3 es `video`) |
| 16 | `url` |

**Trampa real (2026-12-07):** con `title: ''` en el 15 la app truena con un **«Missing input»** que **no dice
de qué módulo**. Para encontrarlo, envuelve el bucle de `moduleAction` en try/catch y reporta el número; si
Arturo no pidió título, usa la etiqueta del carrusel y avísale para que lo ajuste.
