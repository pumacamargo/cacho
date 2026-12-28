# ttchop3 — Plan de desarrollo (v1)

Herramienta para crear contenido para redes sociales (TikTok, YouTube, Instagram).
**Primera etapa: solo TikTok Shop.**

Al inicio, ttchop3 es la **base de datos de los videos**: donde se guardan y organizan,
con sus variables, más una **webapp simple** con un dashboard de resultados y de los
videos hechos.

Estado al escribir esto (2026-12-04): repo creado y vacío, `.env` con las claves del
proyecto Firebase `ttchop3`, sitio `https://ttchop3.web.app` listo, sin nada desplegado.

---

## 1. Qué resuelve (el problema)

Hoy los videos viven **repartidos**: los archivos en el NAS (`Tiktok/hamaca/edits/`),
los datos de ventas en Kalodata, los productos en planillas, el estado de cada video en
la cabeza de quien lo hizo. No hay **un solo lugar** donde ver "qué videos existen, en
qué van, cómo les fue".

ttchop3 es ese lugar: **una ficha por video** con todas sus variables, y un dashboard
que las resume.

## 2. Alcance de la primera etapa

**Entra:**
- La base de datos con la jerarquía de §3 (usuarios, canales, referencias, videos)
- **Solo TikTok como plataforma activa**: el modelo contempla Instagram y YouTube, pero
  en la interfaz al principio solo se ofrece TikTok
- Un dashboard simple: lista de videos, filtros y un resumen de resultados
- **Varios usuarios**, cada uno con **correo y contraseña**, igual que ttchop y ttchop2

**No entra (por ahora):**
- Publicar automáticamente en TikTok/YouTube/Instagram
- Generar o editar video dentro de la app
- Integración automática con Kalodata (los resultados se cargan a mano o por importación)
- Multiusuario con roles

## 3. Los datos: la jerarquía ⭐

Esta es **la decisión más importante del proyecto** ✓. Definida por Arturo el 2026-12-04:

```
usuario                                  (varios, como los ttchops anteriores)
 └── canal                               (plataforma: tiktok | instagram | youtube)
      ├── cuentas de referencia          (URL + tags[])
      │     └── sirven para revisarlas después y sacar más videos o más detalle
      └── videos creados                 (los que produce ese canal)
```

**Usuario** — cada quien tiene su espacio, con sus canales adentro.

**Canal** — **una cuenta propia del usuario** en una plataforma. Confirmado por Arturo
(2026-12-04): un canal es `hamaca shop`, otro canal es `hamaca azul`. Cada canal declara
su plataforma (TikTok, Instagram o YouTube) y ahí es donde se crean y se guardan sus videos.

**Dentro del canal hay dos apartados** (confirmado por Arturo, 2026-12-04):

1. **Estilo visual** — donde el usuario define la identidad del canal (logo, colores,
   tipografías).
2. **Cuentas de referencia** — con sus tags.

**Cuenta de referencia** — dentro de un canal, una cuenta ajena que interesa seguir.
Por ahora es **una variable con la URL** del canal o de la cuenta concreta; sirve para
**revisarla en el futuro** y sacar de ahí más videos o más detalle.

Confirmado por Arturo (2026-12-04): las referencias **sí pueden cruzar plataformas** —un
canal de TikTok puede tener referencias de YouTube o Instagram— porque el modelo guarda la
plataforma por referencia, no solo por canal.

**Tags en las cuentas de referencia** — para agruparlas. Esto habilita el filtro que
Arturo describió: *"busca videos dentro de las cuentas de referencia de tal canal que
tengan tal tag"*. Es decir: las referencias se pueden consultar **por canal** y
**por tag**, y más adelante esa consulta puede alimentar la búsqueda de videos.

### La publicación = un proyecto con módulos (definido por Arturo, 2026-12-04)

Cada video **es un proyecto** ✓: el usuario **crea una publicación nueva**, que puede ser
un **video**, un **carrusel** u otra media. Dentro de esa publicación van **módulos en
orden**; muchos son **opcionales**.

**La regla**: se sigue el orden, y **te puedes saltar los opcionales** siempre que
**proporciones el input necesario** de los que siguen.

| # | Módulo | ¿Opcional? | Qué necesita |
|---|---|---|---|
| 1 | Buscar media (en los canales de referencia) | opcional | — |
| 2 | Descargar media | opcional | — |
| 3 | **Organizar media** (nombre, primeros datos, tipo) | **obligatorio** | un video de referencia **o** un script |
| 4 | Desmenuzar media | opcional | — |
| 5 | Grabar / subir media | opcional | — |
| 6 | Definir o subir producto | opcional | — |
| 7 | Relacionar grabaciones con el desmenuzado | opcional | — |
| 8 | **Crear script / concepto** | **obligatorio** | — |
| 9 | Crear voice over | opcional | — |
| 10 | Crear música | opcional | — |
| 11 | Crear overlays | opcional | — |
| 12 | Crear imágenes para carrusel, o imágenes AI para video AI | opcional | — |
| 13 | **Crear media** (edición, carrusel, AI video, motion graphics) | **obligatorio** | — |
| 14 | Crear post: overlays, subtítulos | opcional | — |
| 15 | **Definir si se publicó y la dirección del media** | **obligatorio** | — |
| 16 | Auditar resultados | opcional | — |

**Cada módulo tiene además su propio mundo de parámetros** ✓.

**Los datos generales del proyecto se definen en el módulo 3 ("Organizar media")**, que es
donde nace el proyecto: ahí van el nombre, los primeros datos, el tipo de media, y los
parámetros que importan **antes de crear el contenido** — **resolución**, **idioma** y otros.
Confirmado por Arturo (2026-12-04): al crear el proyecto se pueden poner unos valores
**de relleno (placeholders)** y **después cambiarlos** según haga falta.

**Todo se guarda** ✓: cada paso y cada parámetro, para poder **revisarlo después**. Eso es
justamente el sentido de la herramienta: que el proyecto sea **auditable** de principio a
fin, no solo el resultado final.

Nota de contexto: estos módulos **no son inventados** — son el pipeline que Arturo ya opera
a mano (buscar referencias, desmenuzar, grabar, relacionar grabaciones, carrusel, voice
over, overlays, publicar, auditar). ttchop3 es lo que los **ordena, registra y hace
consultables**.

### Otros datos que guarda cada proyecto (lista parcial, por completar)

Además de los módulos, cada proyecto guarda datos generales. Esta lista es **parcial**:
Arturo dijo que hay "un mundo de parámetros" más, sobre todo los que importan **antes** de
crear el contenido (resolución, idioma y otros por definir).

| Grupo | Variables |
|---|---|
| **Identificación** | `id`, título, fecha de creación, fecha de publicación |
| **Dónde vive** | usuario, canal, plataforma (heredados del canal) |
| **Producto** | nombre, SKU, tienda, enlace de afiliado |
| **Formato** | video / carrusel |
| **Idioma** | español / japonés |
| **Estado** | idea → guion → grabado → editado → aprobado → publicado |
| **Archivos** | rutas en el NAS y/o URLs de Firebase Storage |
| **Publicación** | URL del post, ID del post |
| **Resultados** | vistas, likes, comentarios, ventas, GPM, ingresos |
| **Costo** | créditos gastados (kie.ai, TTS, etc.) |
| **Notas** | texto libre |

**De dónde salen los números** (confirmado por Arturo, 2026-12-04): **de TikTok, con una
extensión de navegador** que se parece mucho a la que ya existe en **ttchop2**. No se
escriben a mano.

La extensión de ttchop2 (Chrome, manifest v3) hace **dos cosas**, y las dos nos sirven:

1. **Productos de TikTok Shop** — un botón en las páginas de producto; el producto se manda
   a la app (`createProduct` / `updateProduct`, buscando por `sourceId` para no duplicar).
2. **Estadísticas de los videos publicados** — se capturan **desde TikTok Studio**
   (`studio-content.js` + `studio-interceptor.js`). Guarda **un documento por video**
   (`tiktok_videos/{uid}_{itemId}`) y **cada guardado sobrescribe** el anterior.

Un detalle de diseño que vale copiar: el registro de **importación** (`imports`) es el
**contenedor** —"General" o una cuenta— y vive **aparte del video**, para que reasignar un
video a otra cuenta sea **una sola escritura**. Los videos se escriben en lotes de 400
(bajo el límite de 500 por commit). El login lo resuelve dentro de la extensión con el
usuario de Firebase (`signIn` + refresco de token).

La de ttchop3 seguirá el mismo patrón, apuntando a **los números de rendimiento** de los
videos, que es justo la parte 2.

### El canal tiene identidad visual ⭐

Cada canal tiene su **identidad visual**: **logo**, **colores** y **estilos tipográficos**.
Define el estilo propio del canal, y se usa como **referencia en cualquier parte del proceso
donde se necesite diseño** — overlays, imágenes, carrusel, portadas, subtítulos. La regla es
que **el estilo no se inventa cada vez**: se sigue el del canal.

### La identidad visual se SUBE, no se escribe

**Pedido de Arturo (2026-12-04):** dentro del canal, la identidad visual debe poder **subirse
con upload**, no solo escribirse a mano:

| Campo | Hoy | Debe ser |
|---|---|---|
| **Logo** | campo de URL o ruta del NAS | **subir la imagen** |
| **Colores** | texto (`#0d1017, #25f4ee`) | **subir imagen de referencia** |
| **Estilo** | — | **subir imagen de referencia** |
| **Tipografías** | texto (`Inter, system-ui`) | **subir imagen de referencia** |

Las **imágenes de referencia** quedan guardadas en el canal y sirven para que todo el diseño
que se genere después (overlays, imágenes, carrusel, portadas) siga ese estilo — es la
identidad del canal aplicada donde haga falta.

**RESUELTO (2026-12-04):** Arturo activó el plan Blaze y creó el bucket. **Storage ya
funciona.** Reglas desplegadas y verificadas:

- Bucket: `ttchop3.firebasestorage.app`
- **Convención de carpetas: `users/{uid}/...`** — cada usuario solo su carpeta, igual que en
  Firestore. La identidad de un canal va en `users/{uid}/channels/{cid}/identity/...`
- Las reglas permiten leer y escribir **solo al dueño**, con **límite de 200 MB** por archivo y
  tipo `image/*` o `video/*`. Todo lo demás está cerrado.
- Archivo: `storage.rules` en el repo (commit pusheado).

**VERIFICADO EN VIVO (2026-12-04)** — subida real, no simulada:
1. Se eligió el logo y se pulsó **Save** → el archivo subió a
   `users/{uid}/channels/{cid}/identity/logo/{uuid}.png`.
2. La URL quedó en Firestore y **el logo se ve en la tarjeta del canal**.
3. **Se recargó la página entera** y el logo **persistió**, cargándose desde Storage.
4. **Prueba de seguridad**: pedir el archivo **sin sesión** devuelve **403** (existe y está
   protegido; un extraño no lo puede leer).

**Trampa que costó tiempo:** el `.env` tenía `VITE_FIREBASE_STORAGE_BUCKET` pero **le faltaba
`VITE_FIREBASE_STORAGE_ENABLED=true`**. El código exige las dos cosas
(`src/lib/identity-storage.js`). Sin la bandera, la app muestra "Local preview only" y **no sube
nada** — sin decir por qué. Si la subida "no hace nada", revisar esa bandera primero. Ojo
también: **la subida ocurre al pulsar Save**, no al elegir el archivo.

### La identidad se define con IMAGENES, no escribiendo valores

**Pedido de Arturo (2026-12-04), despues de probar la subida (ya subio 2 imagenes):**

**1. Fuera TODOS los campos de texto que ahora se suben como imagen.** No es solo el del logo,
son **los tres** — los que pedian texto y ahora reciben una imagen:

- **"Logo URL / NAS path"** (el logo ahora se sube)
- **"Colors (comma separated)"** (ahora es imagen de referencia)
- **"Type styles / fonts"** (ahora es imagen de referencia)

**Queda solo**: el **nombre** del canal, el **selector de red social** y los **cuatro campos de
subida** (logo, color, estilo, tipografia). La identidad visual del canal se define con
**imagenes**, no escribiendo valores.

**2. Poder elegir la red social del canal.** Hoy **no hay donde** escogerla: solo aparece el
badge con "TikTok". Hace falta un **selector** con **TikTok / YouTube / Instagram**, junto al
nombre, que **cambie el badge** de la tarjeta. Por defecto **TikTok** (es con el que se
empieza), pero debe poder cambiarse en cualquier momento.

### Modelo de imagen y de video preferidos (parametro de canal, ajustable por contenido)

**Pedido de Arturo (2026-12-05):** *"vamos a agregar tambien un parametro de canal si hay alguna
preferencia en el modelo de imagenes y modelo de video ia en el canal y que se pueda especificar
tambien en cada publicacion"*.

- **En el CANAL**: el **modelo de imagen** y el **modelo de video** que prefiere por defecto.
- **En cada CONTENIDO**: se puede especificar el suyo, con la misma regla que los otros dos
  parametros — hereda el del canal y **el del contenido manda**.
- Donde se usa: el modelo de **imagen** en el **modulo 12** (las imagenes del carrusel) y el de
  **video** en el **modulo 13** (la media).

**Lo que sabemos hoy (y lo que NO):**
- Modelos de **imagen** (kie.ai), con su precio real de hoy: **Seedream v4** (5 creditos),
  **GPT-image-2** (6, es el que escribe texto bien), **nano-banana-2** (8, acepta **imagenes de
  referencia** — el unico de los tres que sirve para generar con la identidad del canal).
- Modelos de **video**: **NO tenemos ids ni precios confirmados.** No inventarlos. La lista debe
  quedar **configurable** y marcada como *por definir*, para llenarla cuando se use uno de verdad
  (y entonces anotar su id y su precio aqui).
- El precio que se muestre es **el que conocemos hoy**; puede cambiar. La etiqueta debe decirlo.
### La identidad del canal ALIMENTA cada generacion (y quien pone el texto es un parametro)

**Definido por Arturo (2026-12-05):** *"es muy importante en carruseles usar el arte definido en el
canal; el canal de totocha ya tiene definido su estilo, entonces cada generacion de IA tienes que
agregarle las imagenes como referencia para que sepa la IA que es lo que esta haciendo y en que
estilo. Y tambien la IA tiene que hacer la imagen completa. De hecho este deberia de ser otro
parametro de canal que se pueda modificar en cada publicacion: si la IA crea la imagen completa o
solo el fondo, y en post se puede agregar el texto. Pero en Totocha quiero que la IA genere todo."*

**Dos cosas, y la primera es la que hace que la identidad sirva de algo:**

1. **Las imagenes de referencia del canal se adjuntan a CADA generacion.** El canal ya tiene su
   **Estilo visual** (logo, y las imagenes de referencia de color, estilo y tipografia). Esas
   imagenes son la **entrada** de la generacion: sin ellas la IA no sabe que esta haciendo ni en
   que estilo, y sale arte generico que no es del canal. Esto es exactamente para lo que existe la
   identidad — *"que se use en cualquier parte del proceso que se necesite diseño"*.
   - El modulo 12 debe **mostrar las imagenes de referencia del canal** al lado, para tenerlas a
     mano al generar (ya viven en Storage, con su URL).

2. **Parametro nuevo: quien pone el texto.** `AI crea la imagen completa` o `AI crea solo el fondo`
   (y el texto se agrega despues, en el post).
   - **En el CANAL** (junto al valor de cercania) y **modificable en cada CONTENIDO** (modulo 12),
     con la misma regla que el resto: el contenido nuevo **hereda** el del canal y el del contenido
     manda.
   - **Para Totocha: la IA genera todo** (imagen completa, con el texto puesto).
   - Etiqueta honesta en los tres idiomas: si es "solo el fondo", el texto se agrega en el post.
### El guion lleva el concepto visual de cada slide (no solo el texto)

**Correccion de Arturo (2026-12-05):** *"esos 4 conceptos ya deberian venir desde el desmenuzado y
se debieron de pasar al script"*. Tenia razon, y el error fue del agente: el desmenuzado (modulo 4)
**si** trae el fondo de cada slide (`carousel.slides[].background.description`), y el guion **v1**
los mencionaba **en notas al pie**; al reescribir la **v2**, el agente **los tiro** y no quedo
ninguno.

**Regla:** el guion lleva, **por cada slide**, dos cosas juntas:
1. **el texto** (el que se ve en el slide), y
2. **el concepto visual del fondo**, tomado del desmenuzado.

Asi el modulo 12 (las imagenes del carrusel) tiene todo lo que necesita **sin volver a leer el
modulo 4**, y no se puede perder por el camino. Y como el fondo de la referencia **no se puede
reutilizar** (regla), el concepto se acompania de la instruccion de **generar uno propio**.

**Pitfall que esto deja:** reescribir una version **no puede perder lo que ya tenia** la anterior.
La v2 quedo "mas limpia" y por eso mismo **mas pobre**. Al sacar una version nueva, comparar con
la anterior campo por campo antes de guardarla.
### El valor de cercania se COMPRUEBA, no se afirma

**Leccion del 2026-12-05:** el agente escribio un guion diciendo "95%" y **no lo era** — medido,
quedaba en **91.7%**. Nadie lo noto hasta que Arturo pidio ver el original y la copia al lado. El
numero era una **afirmacion**, no una medicion.

**La correccion (dos partes, en el modulo 8):**

1. **Mostrar la referencia al lado.** El modulo 8 debe mostrar el **texto de la referencia**
   (que ya vive en el modulo 4: `carousel.slides[].text.original` para carrusel, `lines` o
   `transcription` para video) junto al guion. Escribir "a 95%" es imposible si la referencia no
   esta a la vista.

2. **Medir la cercania y ensenarla.** Calcular, con el guion escrito y la referencia, **que
   porcentaje de las palabras de la referencia siguen intactas** (y en el mismo orden), y
   ponerlo al lado del **valor configurado** (el del contenido, o el del canal si no tiene
   propio): algo como `medido 91% / objetivo 95%`, marcando claro cuando **no** se cumple.

**Detalles del metodo que hay que respetar:**
- Se mide **contra las palabras de la referencia** (cuantas sobreviven), **no** una similitud
  simetrica: asi, **agregar cosas obligatorias no baja el numero**. El CTA que nuestras reglas
  exigen **no** debe penalizar.
- Es una **aproximacion honesta** por palabras, no una medida de significado: la etiqueta debe
  decir que es orientativa.
- Nada de esto decide por si solo: **el guion lo aprueba Arturo** (el modulo ya tiene
  `approvedVersion`, y el agente la deja vacia a proposito).
### Cuanto se parece lo recreado a la referencia (valor por canal, ajustable por contenido)

**Pedido de Arturo (2026-12-05):** *"quiero definir por canal un valor de cuando se recrea
contenido que tanto cambia del original. Que tan cercano a la referencia o al contrario que
tanto unico es."*

- **Un solo numero, en porcentaje**, que dice **que tan cerca queda lo recreado de la
  referencia**: `100%` = casi identico; `0%` = totalmente distinto.
- **Para Totocha: 95%** — *"que cambien unas palabras pero siga siendo la misma idea"*.
- **El valor del canal es solo un punto de partida.** Cada **contenido** puede tener su propio
  numero, y ese manda sobre el del canal.
- El valor del canal se define en **el canal**; el del contenido, en **el modulo 3 (Organizar
  media)**, que es donde ya viven los parametros. Un contenido nuevo **hereda** el del canal y se
  puede cambiar en cualquier momento.

**Ojo con lo que significa:** no es una medida automatica de similitud que la app calcule sola —
es una **instruccion** para quien escribe el guion y arma el diseno: a 95% se cambian unas
palabras y se conserva la idea y la estructura; a un numero bajo, se toma el tema y se hace algo
propio. Conviene que la etiqueta lo diga asi de claro, en los tres idiomas.
### El modulo 4 (Desmenuzar) tiene DOS formas: video y carrusel

**Definido por Arturo (2026-12-05):** *"este tiene que funcionar uno para video y otro para
carruseles y cada uno con sus parametros unicos. En el desmenuce es entender que pasa en cada
slide, fondo, texto, estilo, todos los detalles importantes."*

Hoy el modulo 4 solo tiene la forma de **video** (tomas, guion por linea, transcripcion, plan de
edicion). Un carrusel **no tiene nada de eso**: no hay tomas, ni cortes, ni velocidad, ni
transiciones, y el texto **esta dentro de los slides**, no aparte. Hay que agregar la forma de
**carrusel**, tomada del runbook [[desmenuzado-carrusel]] (que ya la tiene escrita y probada).

**Forma de carrusel** — por cada slide:
- **numero**
- **rol narrativo**: hook / definicion / mecanismo / tesis / juicio / consecuencia / consejo /
  mandato / reencuadre / cierre-CTA
- **fondo**: que se ve, y si se **repite** o cambia respecto a los otros slides
- **texto**: el original **y** la traduccion de revision (la referencia puede venir en otro idioma)
- **estilo**: tipografia, cuerpo, color, con caja o sin caja, sombra, alineacion
- **detalles**: todo lo importante que no entre en los campos de arriba

**Mas la ficha del formato** (medida, no estimada): cuantos slides de contenido, pixeles reales,
si el fondo se repite, y el estilo comun del texto.
**Mas el arco narrativo**: como encadenan y donde estan el gancho y el cierre.

**Dos cosas que esto obliga:**
1. **El editor muestra la forma que toque** segun el **tipo** que se definio en el modulo 3
   (video -> la de video; carrusel -> la nueva). Las dos formas conviven; no se borra ninguna.
2. **La logica de "esta completo" tambien** — hoy el modulo 4 se da por bueno mirando `shots`, y
   un carrusel **nunca** tendria `shots`: con la forma nueva, un carrusel debe poder completarse
   con sus slides.
3. Sigue valiendo la regla del modulo: **el resultado es editable** (punto de partida, no
   resultado cerrado).
### La media se MUESTRA: miniaturas arriba, clic para verla grande

**Pedido de Arturo (2026-12-05):** *"lo mas importante cuando bajas el media es mostrarlo"*. Al
abrir un contenido, lo primero tiene que ser **la media**, no los datos.

**Que se pide:**
- **Miniaturas hasta arriba** en la vista del contenido: la media descargada se ve de inmediato,
  en fila (deslizable en el celular), con el mismo tratamiento compacto del resto.
- **Clic en una miniatura -> se abre grande** (visor a pantalla completa, con su boton de
  cerrar). **Lo mismo para los videos**: al abrirse, se **reproducen** con controles.
- **Los datos tecnicos van DESPUES**: el formulario del modulo (URL, formato, tamano, resolucion,
  metodo...) queda **debajo** de la media. La media manda; el dato acompania.
- Si **no hay media**, no se inventa nada: se ve el estado vacio donde irian las miniaturas.

**Cambio de modelo que esto obliga (importante):** hoy el modulo 2 guarda una **ruta** (`path`) y
no una lista de archivos, asi que la app **no puede** mostrar la media. Hay que agregar al modulo
2 un campo **`files`** (tipo `json`, como `candidates` del modulo 1) con la lista:

```
files: [ { url, name, kind: 'image' | 'video', width, height, bytes } ]
```

`url` es la URL de descarga del archivo en Storage; `kind` decide si se muestra como imagen o
como video reproducible. El visor y las miniaturas se alimentan de ahi.

**Diseno para crecer:** la galeria debe leerse desde los modulos que producen media, no con el
modulo 2 cableado a mano — hoy el 2 (descargar), y mas adelante el 5 (grabaciones), el 12
(imagenes) y el 13 (media final) alimentan la misma galeria sin rehacerla.
### La direccion (URL) lleva el lugar: refrescar no regresa al dashboard

**Pedido de Arturo (2026-12-04):** hoy la app vive en **estado interno**, asi que al dar refresh
siempre cae en el dashboard. Quiere que **la direccion lleve el lugar** y que al refrescar lo
devuelva **al canal** o **dentro del canal** donde estaba, no al dashboard.

**Como esta hoy:** no hay router; `section`, `channel` y `selected` son `useState` en
`Workspace.jsx`. El `firebase.json` **ya** tiene el rewrite de SPA (`**` -> `/index.html`), asi
que las direcciones profundas van a funcionar sin tocar Hosting.

**Esquema de direcciones propuesto:**

| Direccion | Que muestra |
|---|---|
| `/` | dashboard |
| `/channels` `/tasks` `/analytics` `/settings` | los menus del dashboard |
| `/channel/<id>` | el canal, Overview |
| `/channel/<id>/publications` | canal, Publicaciones |
| `/channel/<id>/references` | canal, Cuentas de referencia |
| `/channel/<id>/products` | canal, Productos |
| `/channel/<id>/tasks` | canal, Tasks |
| `/channel/<id>/identity` | canal, Identidad |
| `/channel/<id>/settings` | canal, Settings |
| `/channel/<id>/publication/<pid>` | dentro del contenido (Production Pipeline) |

**Requisitos:** refrescar restaura el lugar; atras/adelante del navegador funcionan; un enlace
profundo abierto en otra pestana cae bien; un id que ya no existe **no rompe** (cae al dashboard
con aviso); la app no cambia de idioma ni de estilo por esto.
### Dentro del canal, el CONTENIDO va hasta arriba

**Pedido de Arturo (2026-12-04):** igual que en el dashboard los canales quedaron hasta arriba,
**dentro del canal el contenido (las publicaciones) debe quedar hasta arriba**, compacto, para
que sea lo primero que se vea y se pueda entrar o crear contenido sin bajar.

**Como esta hoy (medido en 375x667):**
- Arriba se llevan el espacio el titulo grande, el subtitulo de dos lineas y las **3 tarjetas de
  estadisticas** (publicaciones / cuentas de referencia / canales).
- Luego la tarjeta de **identidad visual**, que es **enorme**: muestra el logo dos veces (el
  avatar chiquito y **una copia gigante de ~450 px**).
- Resultado: **las publicaciones quedan fuera de la pantalla**, hay que bajar mucho para verlas.

**Que se pide:**
- **El contenido hasta arriba**, como tarjetas compactas (mismo tratamiento que las tarjetas de
  canal del dashboard): si hay publicaciones se ven de inmediato; si no hay, se ve el estado
  vacio y el boton de crear.
- **La identidad visual, compacta**: un resumen (logo + badge) y el detalle **solo en la
  pestana Identity**. Fuera la copia gigante del logo.
- Las **3 tarjetas de estadisticas**: compactarlas o bajarlas, que no empujen el contenido.
- **No romper**: los tres niveles, los menus, el pipeline dentro del contenido, la subida de
  imagenes de la identidad, el badge de plataforma y el marcador de inicial.
### La publicación: crear, editar, duplicar

Dentro de un canal, el usuario puede:

- **Crear** una publicación nueva
- **Editar** una publicación existente
- **Duplicar** una publicación para hacer una **variación** (cambiar el ángulo, el formato,
  el producto, el idioma…)

Al crear una nueva, **nace como un proyecto vacío**: solo un **nombre** y **parámetros por
defecto**, que se pueden **modificar en cualquier momento**. No hay que llenarlo todo para
empezar — la misma idea de los placeholders del módulo 3.

### El agente

Un **agente** (como el asistente de Hermes) puede **ayudar a llenar** el proyecto, y también
**crear el proyecto nuevo** por su cuenta. Es un participante más del sistema, con la misma
jerarquía: entra al canal, crea o completa publicaciones, y todo lo que hace queda guardado
igual que si lo hubiera hecho una persona.

### Tasks por canal, y el dashboard que las junta

**Nota de Arturo (2026-12-04):** quiere **tasks por canal** — y que en el **dashboard** el
usuario pueda ver **todas las tasks que tiene, de todos sus canales**.

- Las tasks **viven en el canal** (cada canal tiene las suyas)
- El **dashboard** las muestra **juntas**, de todos los canales del usuario
- El propósito: no tener que entrar canal por canal a ver qué está pendiente

**Qué son** (Arturo, 2026-12-04): una **lista de pendientes a mano** — un checklist para
llevar el control. Ejemplos suyos:

- "Crear 2 videos para hamaca shop"
- "Pedir 3 samples nuevos de productos"

Cada task lleva: **título**, **canal**, **fecha**, **cantidad** (opcional) y si está **hecha
o pendiente**.

**Quién las crea y las cierra** (Arturo, 2026-12-04): las crea él a mano — **y también le
puede pedir al agente** que las **cree**, o que las **marque como completadas** (las del día).

Es el mismo principio del resto del plan: **el agente es un participante más**, con los
mismos permisos que Arturo, y lo que hace queda registrado igual que si lo hubiera hecho él.

**Ojo con una distinción importante** ⭐ — no es lo mismo que el **estado de las
publicaciones**:

| | Tasks | Estado de las publicaciones |
|---|---|---|
| Quién lo crea | Arturo, a mano | La app, sola |
| Qué dice | "crear 2 videos", "pedir 3 samples" | "el 27 va en desmenuzado, falta grabar" |
| Para qué | Llevar el control del trabajo | Saber en qué va cada proyecto |

El **dashboard muestra las dos**: las tasks de todos los canales, y el avance de las
publicaciones.

### El dashboard es la entrada: analíticas + canales

**Corrección de Arturo (2026-12-04):** el **Production Pipeline NO va en el dashboard**. Los 16
módulos solo se ven **cuando se está dentro de un contenido** (una publicación). En el
dashboard el usuario ve otra cosa.

**Al entrar, el usuario ve su dashboard con:**

1. **Analíticas de sus canales** — todavía **sin definir**, así que por ahora va un
   **placeholder**.
2. **Si todavía no ha seleccionado un canal**, arriba de las analíticas aparecen **sus
   canales**, cada uno con:
   - el **logo** del canal
   - **debajo** del logo, el **nombre**
   - en la **esquina del logo**, un **símbolo de la plataforma** (TikTok / YouTube / Instagram)
     según sea el canal

El objetivo: que lo primero que haga el usuario sea **ver su dashboard** y de ahí **seleccionar
un canal** para ver información más específica o **crear contenido**.

**La jerarquía de vistas queda así:**

| Vista | Qué muestra |
|---|---|
| **Dashboard** (sin canal elegido) | Analíticas (placeholder) + las tarjetas de sus canales |
| **Canal elegido** | Información de ese canal + crear contenido |
| **Dentro de un contenido** | El **Production Pipeline** con los módulos (17, con `Title and description` incluido) |

### El panel de módulos

A la izquierda, un **panel con todos los módulos posibles**. Se puede **empezar por el primero
o por cualquier otro**, siempre que **no haya candados de inputs**: un módulo está disponible
cuando lo que necesita ya existe (la tabla de §3 dice qué necesita cada uno).

Así se puede seguir el orden natural del proyecto, o saltar directo a lo que falta — y el
panel debería mostrar **qué está bloqueado y por qué**, no solo esconderlo.

### Decisiones de diseño recomendadas (a confirmar)

**Duplicar una publicación** — se copia el **trabajo**, no los resultados:

| Se copia | No se copia |
|---|---|
| nombre (con "copia"), parámetros, producto | **resultados / métricas** |
| script, desmenuzado, mapa de grabaciones | **estado de publicación** (vuelve a "sin publicar") |
| **rutas** del media (no los archivos) | fechas (nuevas) |

Por qué: copiar los resultados haría que el dashboard **mienta** (sumaría las mismas ventas
dos veces), y como el propósito es hacer una **variación**, casi todo el trabajo anterior
sirve. Extra sugerido: un check *"empezar de cero en los módulos"* para una variación limpia.

**Alcance del agente** — **llena y crea ahora, ejecuta después**:

- **Desde el inicio**: llenar campos, sugerir, crear el proyecto.
- **Fase posterior**: ejecutar los módulos (buscar media, desmenuzar, editar…).

Por qué: el valor inmediato de ttchop3 es el **registro** (ordenar, guardar, consultar), y
ejecutar arrastra ffmpeg, kie.ai, render y la PC con GPU, que **ya funcionan fuera** de la app.
Retrasarlo permitiría lo útil sin perderlo.

**Detalle de diseño que sí importa desde hoy** ⭐: construir los módulos como **acciones que el
agente puede invocar**, aunque al principio solo las llame el agente desde fuera. Así, cuando
se quiera que la app los ejecute, la puerta ya existe y no hay que rehacer nada.

### Dónde vive cada cosa (confirmado por Arturo, 2026-12-04)

- **Los datos** — fichas, estados, rutas, decisiones, las opciones que ofreció el agente —
  van a **Firestore**. Es **la fuente de verdad**: lo que no está ahí no existe para la app.
- **Los archivos de media** (videos, carruseles, imágenes) van a **Firebase Storage**.
  *(Firestore no puede guardarlos: tiene un límite de 1 MB por documento y un video pesa
  50-100 MB. Por eso Firebase se usa en sus dos mitades: Firestore para los datos, Storage
  para los archivos.)*
- **Y una copia en el NAS**, como respaldo local. La app **no depende** de él.

En la ficha de Firestore quedan **las dos direcciones** de cada archivo (la de Storage y la
del NAS), para poder encontrarlo por cualquiera de los dos caminos.

**Aviso de costo:** Storage se paga por lo que ocupa y por lo que se descarga. Con varios
videos 4K al día se acumula. Arturo tomó la decisión con el dato a la vista.

Consecuencia práctica: el **módulo 2** sube cada archivo bajado a Storage y guarda su
dirección, y el **módulo 5** hace lo mismo con cada grabación. La app siempre puede decir
**dónde está** cada cosa.

**Pendiente que esto genera:** hay que **crear el bucket de Storage** (elegir región y
activar facturación). Era el pendiente que dejó la Fase 0; ahora sí hace falta.

## 4. Tecnología

La misma base que ttchop2, para reusar lo que ya funciona y no aprender dos cosas:

- **React 19 + Vite** (interfaz y build)
- **Firebase 12**: Firestore (la base de datos), Auth (el login), Hosting (publicar)
- **Se construye desde cero**, usando **ttchop2 como referencia** de cómo hacer las cosas
  (no se copia su código ni se arrastran funciones que no necesitamos)
- **Idioma**: **inglés por defecto**, con selector para cambiar a **español** y **japonés**
  (los tres desde el inicio)

Firestore es una base de datos de **documentos**: cada video es un documento con sus
variables. Encaja bien aquí porque las fichas cambian de forma con el tiempo.

## 5. Las fases

Cada fase termina en algo que **se puede ver funcionando**, no en código a medias.

**Fase 0 — Preparación** (tú y yo)
- Crear Firestore y activar Authentication en la consola de Firebase
- Agregar `ttchop3.web.app` a los dominios autorizados
- Enlazar el repo (`.firebaserc`), configurar `firebase.json`, reglas básicas
- **Listo cuando:** un "hola mundo" se despliega en `https://ttchop3.web.app`

**Fase 1 — Esqueleto con login**
- Proyecto React + Vite, pantalla de login, sesión
- **Listo cuando:** entras con tu cuenta y ves una pantalla vacía con tu nombre

**Fase 2 — La base de datos** ⭐
- **Usuarios** y, dentro, **canales** con su plataforma (tiktok / instagram / youtube)
- **Cuentas de referencia** por canal, con su URL y sus **tags**
- La **publicación** (el proyecto) dentro de su canal, con sus **módulos en orden**:
  obligatorios y opcionales, con la regla de saltarse los opcionales **si se aporta el
  input necesario**, y **cada módulo guardando sus parámetros**
- Alta, edición y baja de cada cosa; subir una imagen de portada
- **Listo cuando:** creas tu usuario, un canal de TikTok, metes 3 cuentas de referencia
  con tags, y das de alta 3 publicaciones reales recorriendo sus módulos

**Fase 3 — El dashboard**
- Lista con filtros (canal, plataforma, estado, formato, fecha, tag) y búsqueda
- Vista de detalle por video; lista de cuentas de referencia filtrable **por canal y por tag**
- **Listo cuando:** encuentras cualquier video en menos de 10 segundos, y puedes ver
  "las cuentas de referencia de tal canal que tengan tal tag" 

**Fase 4 — Resultados**
- Captura de métricas por video y resumen (totales por cuenta y por mes)
- **Listo cuando:** el dashboard responde "¿qué cuenta va mejor este mes?" con datos reales

**Fase 5 — La extensión de navegador** ⭐
- Extensión de Chrome (manifest v3) que lee **los números de rendimiento de los videos
  publicados** desde TikTok Studio y los manda a la app, con el patrón ya probado en la
  extensión de ttchop2 (login de Firebase, un documento por video, contenedor de importación
  aparte, escritura por lotes)
- **Listo cuando:** abres TikTok, le das al botón de la extensión, y el video correspondiente
  aparece con sus números actualizados en el dashboard

**Fase 6 — Puentes** (solo si hace falta)
- Conectar con el pipeline ttchop para crear fichas automáticamente

## 6. Cómo se trabaja

- **El plan primero, el código después** (esto es este documento)
- Cada fase se divide en **subtareas pequeñas y verificables**; se revisa funcionando antes de seguir
- Todo se **commitea y pushea** a GitHub (`pumacamargo/ttchop3`)
- Los **despliegues** se hacen **solo cuando tú lo pides**, y se avisa qué se va a subir
  (hosting / reglas / functions) antes de hacerlo
- La documentación vive en esta wiki

## 7. Lo que necesito que decidas

**Abiertas:**

1. **La ficha de video** — Arturo la define más adelante (será mucho más que el borrador de
   §3). No se implementa hasta entonces. Es el bloqueo real de la Fase 2.

**Ya contestadas (2026-12-04):**
- ~~¿Quién escribe los números?~~ → **una extensión de navegador** que los saca de TikTok,
  parecida a la de ttchop2 (no se escriben a mano).
- ~~¿Qué tamaño tiene un canal?~~ → **un canal es una cuenta propia**: `hamaca shop` es un
  canal, `hamaca azul` es otro canal.
- ~~¿Las referencias cruzan plataformas?~~ → **sí**; el modelo lo soporta. Por lo pronto
  todo arranca **solo en TikTok**.
- ~~¿El login?~~ → **correo y contraseña**, para más gente, igual que ttchop y ttchop2.
- ~~¿El idioma?~~ → **inglés por defecto**, con selector a **español** y **japonés**.
- ~~¿Desde cero o sobre ttchop2?~~ → **desde cero**, usando ttchop2 solo como referencia,
  para no arrastrar funciones que no se necesitan.
2. **Los resultados a mano o importados** (§3)
3. **El login**: ¿solo tu cuenta, o también correo/contraseña para más gente?
4. **El idioma de la interfaz**: español (propuesto) o japonés también
5. **Si partimos de la base del ttchop2** (ya trae login y estructura) o de cero

## 8. Riesgos y cosas a cuidar

- **El repo es público**: nunca subir valores ni datos de clientes; las reglas de
  Firestore son las que cierran la puerta, hay que escribirlas con cuidado
- **Los videos pesan**: los archivos se quedan en el NAS; en Firebase solo metadatos y,
  si acaso, las portadas. No subir los 4K a Storage
- **Los resultados cambian de forma**: TikTok Shop agrega métricas; conviene guardar las
  métricas como un registro por fecha, no como campos fijos, para no rehacer la base
- **No duplicar el trabajo**: lo que ya resuelve Kalodata o el pipeline ttchop no se
  reconstruye aquí

### Qué necesita y qué produce cada módulo

**Principio** (propuesto por el asistente, 2026-12-04, a confirmar): **el input de cada
módulo es lo que produjo el anterior**. Por lo tanto, **si te saltas un módulo opcional, el
"input necesario" es su propio producto**, aportado a mano en lugar de generado por la app.

| # | Módulo | Qué necesita | Qué produce | Si te lo saltas, aportas |
|---|---|---|---|---|
| 1 | Buscar media | el canal y sus tags | lista de media candidata | una URL |
| 2 | Descargar media | la URL | el archivo | el archivo |
| 3 | **Organizar media** | un video de referencia **o** un script | **el proyecto** (nombre, tipo, parámetros) | — |
| 4 | Desmenuzar media | el media de referencia | el desmenuzado (tomas, guion, tiempos) | el desmenuzado ya hecho |
| 5 | Grabar / subir media | el desmenuzado (lista de tomas) | las grabaciones | las grabaciones |
| 6 | Definir producto | la URL o el ID | los datos del producto | los datos del producto |
| 7 | Relacionar grabaciones | grabaciones + desmenuzado | el mapa toma → archivo | el mapa |
| 8 | **Crear script/concepto** | el tema | el script | — |
| 9 | Voice over | el script | el audio | el audio |
| 10 | Música | el tono y la duración | la pista | la pista |
| 11 | Overlays | el script (textos) | los gráficos | los gráficos |
| 12 | Imágenes | el script (prompts) | las imágenes | las imágenes |
| 13 | **Crear media** | todo lo anterior | el media final | — |
| 14 | Post (overlays, subtítulos) | el media final | la versión publicable | la versión publicable |
| 15 | **Definir publicación y dirección** | la URL publicada | el enlace | — |
| 16 | Auditar resultados | los datos de la extensión | las métricas | las métricas |

**Dudas de la lista, ya resueltas (Arturo, 2026-12-04):**
- ~~¿1 y 2 son dos módulos o uno?~~ → **dos módulos**: encontrar media produce una **URL**,
  descargarla produce un **archivo**. Son cosas distintas.
- ~~¿14 (crear post) es aparte del 13?~~ → **aparte**: a veces no se necesitan overlays y no
  siempre hay subtítulos, así que es un módulo opcional propio, no un paso forzado del 13.

## 9. Parámetros de cada módulo (se van definiendo sobre la marcha)

Los primeros se definen **a partir de lo que ya se hace a mano** y está documentado en esta
wiki. Cada módulo dice de qué documento sale, para poder verificarlo.

### Módulo 1 — Buscar media *(opcional)*

**Para qué sirve** (definido por Arturo, 2026-12-04): **para cuando no haya ideas**. El
agente entra a las **cuentas de referencia** del canal, **dentro de los tags seleccionados**,
y busca contenido:

- **el más popular que no se haya recreado todavía**, o
- **el más nuevo**

y regresa **uno o dos videos como opciones, en URL** (no los archivos: bajarlos es el módulo 2).

- **Quién lo dispara:** el agente, o el usuario desde el panel
- **Entra:** el canal, los tags seleccionados, y el criterio (más popular / más nuevo)
- **El "más popular" usa el orden de la propia plataforma** (confirmado por Arturo,
  2026-12-04): en TikTok se puede organizar por más popular, y también en YouTube
- **Sale:** una o dos URLs candidatas con sus datos visibles (autor, métricas, fecha), más el
  criterio con que se eligieron
- **Las opciones que dio quedan guardadas en el proyecto** (confirmado por Arturo,
  2026-12-04). Al volver a un proyecto viejo, el módulo **muestra los ejemplos que propuso y
  cuál de ellos se usó como referencia**. O sea: el módulo no solo guarda el resultado, guarda
  también lo que ofreció — así se puede revisar después por qué se eligió lo que se eligió.

**Consecuencia de diseño importante** ⭐: "que **no se haya recreado**" obliga a comparar
contra lo ya hecho — es decir, contra las publicaciones del canal. Por eso **cada publicación
guarda la referencia que usó** (la URL o el ID del media), y **ese dato se puede confirmar**
(confirmado por Arturo, 2026-12-04). Sin eso, el módulo no puede saber qué está repetido y
te regresaría ideas ya usadas.

O sea: **si un contenido usó una referencia, queda registrado en ese contenido** — y se puede
confirmar, para que el registro sea confiable y no una suposición.

- **Fuente:** [[kalodata]] (búsqueda de videos por producto), [[nicho-cabello-tiktok]],
  [[creator-search-insights-acceso]], y la extensión de ttchop2 como referencia de cómo se
  leen datos de TikTok desde el navegador

### Módulo 2 — Descargar media *(opcional)*

Bajar el archivo de una candidata. **Es distinto del 1**: aquí el producto es un archivo.

- **Entra:** la `url`
- **Sale:** el archivo, con `ruta`, formato, tamaño, resolución, duración, si trae audio,
  y **método** con que se bajó (SnapTik para carruseles y videos, Kalodata para el top diario)
- **Fuente:** [[kalodata]] (sección SnapTik), [[desmenuzado-carrusel]]

### Módulo 3 — Organizar media *(obligatorio)*

Aquí **nace el proyecto**. Es el único obligatorio de la primera mitad.

- **Entra:** un **video de referencia** *o* un **script**
**Qué se define aquí** (Arturo, 2026-12-04): **el nombre**, **el tipo** y **los parámetros
técnicos**.

- **Sale:** el proyecto con
  1. **nombre**
  2. **tipo** (video / carrusel / otra media)
  3. **parámetros técnicos** — lista propuesta, a confirmar y completar:
     - resolución (por ejemplo 1080×1920)
     - relación de aspecto (9:16 vertical)
     - duración objetivo
     - idioma del contenido
     - plataforma destino (por ahora TikTok)
     - cuadros por segundo
     - si lleva audio / voice over
     - orientación (vertical / horizontal / cuadrada)

Todos se pueden dejar **en valores por defecto** y cambiarlos después.
- **Fuente:** [[planes-de-video-nuevos]], [[recrear-video-creadores-edits]]

### Módulo 4 — Desmenuzar media *(opcional)*

Analizar el media de referencia para sacar de ahí la estructura del video propio. Es el
módulo con más trabajo documentado.

- **Qué es** (definido por Arturo, 2026-12-04): darle un video —el de referencia, o el que
venga de módulos anteriores— y **extraer todo lo que ya extraemos, y más**: el guion, el
concepto, las tomas, el plan de edición, **los overlays y las fuentes** (tipografías). Un
**desglose detallado**.

**Lo nuevo y lo más importante: el resultado es EDITABLE** ⭐
- El **guion** se puede corregir a mano, por si la transcripción se equivocó
- Los **cortes** se pueden **agregar a mano** si a la detección se le pasó uno — o pedirle al
  agente que los agregue

Es decir: la detección es un **punto de partida**, no un resultado cerrado. Todo lo que
produzca el módulo se puede corregir, y esa corrección queda guardada.

**Entrega un reporte** como el HTML que ya hacemos, **pero más completo**.

- **Entra:** el media de referencia
- **Sale:** el desmenuzado, que incluye
  - **tomas**: número, rango de tiempo, encuadre, ángulo, movimiento, profundidad de campo,
    descripción de qué hay que grabar
  - **guion por línea** (lo que se dice, con su tiempo)
  - **transcripción** del audio original
  - **gifs o cuadros por toma** (para comparar después)
  - **plan de edición por intervalo**: duración, orden, velocidad, subtítulos, titulares,
    posición, gráficos, transiciones
  - **límites**: lo que no se pudo medir
- **Fuente:** [[desmenuzado-recordings]], [[desmenuzado-carrusel]],
  [[recrear-video-creadores-edits]], `video-reference-breakdown`

### Módulo 5 — Grabar / subir media *(opcional)*

Producir o aportar el material propio, toma por toma.

- **Entra:** el desmenuzado (lista de tomas)
- **Sale:** por cada toma, el archivo con `ruta`, `toma`, `variante` (A, B…), fecha,
  tamaño, resolución y duración
- **Fuente:** [[desmenuzado-recordings]], [[relaciones-tomas-grabaciones]]

### Módulo 6 — Definir o subir producto *(opcional)*

**Qué es** (Arturo, 2026-12-04): se **suben los productos de TikTok Shop conectados al canal**
con la **extensión** (igual que en ttchop2). Esa información se usa después **para el guion o
los overlays** — el nombre, el precio, los beneficios, la imagen.

**Si el producto ya se subió antes, solo se selecciona de la lista**: no se vuelve a subir.

- **Entra:** la página del producto en TikTok Shop (vía la extensión) **o** la selección de
  uno ya guardado
- **Sale:** el producto guardado en el canal (nombre, SKU, tienda, precio, enlace de
  afiliado, imagen) y el **producto elegido para esta publicación**
- **Los productos viven en el canal**, no en cada publicación: se suben una vez y se reúsan
- **Fuente:** la extensión de ttchop2 (`createProduct` / `updateProduct`, con el botón en las
  páginas de producto), [[ttchop-webapps]]

### Módulo 7 — Relacionar grabaciones con el desmenuzado *(opcional)*

**Qué es**: decir **qué archivo es cada toma**. Es el paso que hoy se hace comparando gifs a
mano, y que ya se trabajó completo en los casos `27_creatine-coffee_mx` y `28_gel-ducha_mx`.

- **Entra:** las grabaciones (módulo 5) y el desmenuzado (módulo 4)
- **Cómo:** comparar **el gif de cada toma de la referencia** contra **un gif de cada
  grabación**, lado a lado, y que el usuario confirme
- **Regla aprendida:** **no** emparejar por orden de grabación ✗ — en el `27` falló una (la
  toma 4, "el vaso", era el archivo **más tardío**). El orden es **hipótesis**, no hecho.
- **Sale:** el **mapa toma → archivo**, con el nombre final de cada archivo, quién lo aprobó
  y las correcciones que hubo
- **Extras que ya se resolvieron y deben conservarse:**
  - Las **transiciones** del plan no se graban: su tiempo se **absorbe en la toma anterior**
    (caso `28`: la toma 4 se absorbió en la 3, que quedó en 10.33–19.77 s)
  - La **numeración puede tener huecos** (`01A`, `02A`, `03A`, `05A`): **el nombre dice el
    shot, no el orden de los archivos**
  - Los archivos se **verifican por tamaño** antes y después de renombrar
- **Fuente:** [[relaciones-tomas-grabaciones]] (el registro de los casos 27 y 28),
  [[desmenuzado-recordings]]

### Módulo 8 — Crear script / concepto *(obligatorio)*

- **Entra:** el tema o el concepto
- **Sale:** el guion, con sus versiones y cuál quedó aprobada
- **Fuente:** [[recrear-video-creadores-edits]], [[hooks-para-inicio-de-video]],
  [[planes-de-video-nuevos]]

**Los módulos 9 a 16 se definen igual, sobre la marcha.** Ya hay documentación de varios
(voice over en [[voz-personaje-kie]] y [[ttchop-music-generation]], carrusel en
[[ttchop-carousel-creation]] y [[desmenuzado-carrusel]], overlays y subtítulos en
[[ttchop-video-paths]] y [[estandar-thumbnail-video]]).

### Módulo 15 — Título y descripción del post (NUEVO, 2026-12-05 — construido)

**Lo que dice Arturo (sus palabras):** *«nos falta agregar un módulo que va entre el módulo 14 y 15
que se llame title and description. En este como su nombre lo dice va a tener el título y
descripción del post para ponerlo en su red social; en este caso para los carruseles se usa una
descripción larga con hashtags y en videos simplemente un título con hashtags»*.

- **Nombre:** `Title and description`.
- **Dónde:** entre el **14 (Post)** y el **15 (Publicación)**.
- **Qué lleva:** el **título** y la **descripción** que se pegan en la red social.
- **Carruseles:** descripción **larga, con hashtags**.
- **Videos:** **título con hashtags**; sin descripción larga.

**Consecuencia que esto obliga (lo que no se ve desde el pedido):** los módulos van **numerados**,
y el número está escrito en el código (`n >= 1 && n <= 16` en `moduleAction`), en la tabla de
campos, en las pruebas, en este plan y en [[ttchop3]]. Meter uno en medio **renumera los de atrás**:

| antes | después |
|---|---|
| 15 · Publicación | **16** |
| 16 · Auditar | **17** |

**Lo que NO se rompe:** las publicaciones ya escritas usan los módulos **1 a 14** (la de Totocha
tiene el 2, 3, 4, 8 y 12), así que **sus datos siguen válidos**; solo hay que cambiar el número de
los tres últimos en el código, la tabla de campos, las pruebas, el plan y la página de la app.

**El campo cambia de forma según el tipo de contenido.** Lo dijo él en la misma frase: *carruseles*
piden **descripción larga con hashtags** y *videos* solo **título con hashtags**. O sea que el módulo
**no es el mismo formulario** en los dos casos, y el tipo ya está guardado en el contenido
(`modules['3'].data.type` = `carousel` | `video`), así que la app puede decidirlo sola sin preguntar.

**Confirmado por Arturo (2026-12-05):** la renumeración **sí** (el nuevo es el **15**, y el 15 y el
16 corren a 16 y 17). Y el título y la descripción se pueden escribir **a mano** o **llenarlos un
agente** — las dos formas, así que el módulo tiene que aceptar las dos y no obligar a ninguna.

## Nota 2026-12-28: extracción desde TikTok Studio (procedimiento)

- Procedimiento y modelo de datos (`tiktok_videos/{uid}_{itemId}`, contenedor `imports`, lotes de 400): `ttchop-content-ops` → `references/studio-extraer-y-subir-firebase.md`.
- Estado (corregido): la extensión de ttchop3 **ya tiene** la captura de Studio (`/root/projects/ttchop/ttchop3/extension/`, v1.1.5: studio-interceptor, studio-content, studio-button, studio-upload). La lógica viene de ttchop2 (referencia).
- Lectura desde el Chromium del Pi (perfil `chromium-tiktok-cuenta`, sesión de Arturo, `https://www.tiktok.com/tiktokstudio/content`, 378 publicaciones el 2026-12-28).

- Caso 61 (2026-12-28): publicado por Arturo; `published: true` en `0wiEIytXjmzm3Gp0nNZy`. Pack en NAS con hash igual; lectura desde NAS pendiente (ver log).
