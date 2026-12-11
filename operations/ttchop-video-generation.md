---
title: Generación de videos en TTChop2
created: 2026-10-19
updated: 2026-11-30
type: runbook
tags: [sistema, runbook, pipeline]
status: active
confidence: high
related: [ttchop-webapps, ttchop-automatizaciones, ttchop-filmcraft-video-tests, ttchop-raw-asset-manual-edit]
---

> **Vía / punto de entrada:** [[ttchop-video-paths]] — cuál de las vías usar y qué comparten.

# Flujos de creación y render de video

Esta página separa dos procesos distintos: la creación iniciada desde la UI de
TTChop2 y la producción manual tipo Producer basada en un producto de catálogo y
clips grabados. Crear o renderizar un video **no lo publica en TikTok**. Ver
[[ttchop-webapps]] y [[ttchop-automatizaciones]]. Para generación manual de
canciones con ElevenLabs Music, sin integración de servidor, consulta
[[ttchop-music-generation]]. Si Arturo entrega solo audio y videos originales,
sin producto/sesión en Firestore, sigue [[ttchop-raw-asset-manual-edit]].

Para traducir un video existente con la voz PumaVoice y alinear el inicio/fin de la narración sin usar ElevenLabs Dubbing, consultar [[traduccion-video-pumasvoice-sincronizada]]. Es una operación manual separada: transcripción/traducción, TTS único y ajuste local de tiempos; no integra Producer ni hace lip-sync.

> **Experimento separado, no flujo de producción:** pruebas locales con FilmCraft
> 0.9.0 —incluida una edición manual con canción y voz pre-generadas— están en
> [[ttchop-filmcraft-video-tests]]. El Producer actual sigue usando
> `ttchop-server`/FFmpeg; no usa FilmCraft.

## A. Crear video desde la UI de TTChop2

Usa esta sección solo para lo que está confirmado de la UI: **Create Video** es
el flujo guion → voz → render. No mezcles aquí los prerrequisitos ni parámetros
del Producer/collage.

1. En TTChop2, abre **Create Video** y sigue el flujo de guion, voz y render que
   ofrece la interfaz. Revisa el resultado en la UI antes de darlo por terminado.
2. **Products → producto → Renders** permite consultar renders del producto,
   según la UI documentada en [[ttchop-webapps]].
3. No asumas una ubicación universal para los archivos renderizados desde la UI.
   La documentación confirma la colección `renders`, pero no una ruta universal
   para los archivos de la UI.

Esta sección no especifica defaults de Producer, almacenamiento de archivos ni
pasos de publicación.

## B. Video manual de producto con clips y trims guardados en TTChop2

Para un pedido manual de un solo producto, usa `POST /collage/create` en
`ttchop-server`. **No ejecutes `runProducer`**: Producer es un proceso por lotes
que puede generar tres slots y seleccionar productos o sesiones distintos de los
pedidos. El collage manual no ejecuta el scheduler ni aplica sus cooldowns. En
este flujo, resuelve producto, sesiones, plantilla y render en TTChop2; no
reutilices allí IDs ni datos del proyecto original `ttchop`.

### 1. Resolver producto, proyecto y clips

1. Confirma que el pedido corresponde a un único producto y determina el Firebase
   project correcto de TTChop2. Resuelve allí el producto completo, su `userId`,
   las sesiones asociadas y los clips. No reutilices IDs ni datos de otro proyecto.
2. Comprueba que cada sesión seleccionada incluye el ID del producto en
   `session.productIds`. Confirma las URLs de video HTTPS y la duración real de
   cada archivo.
3. Conserva los `trimStart` y `trimEnd` guardados por la app para cada video y
   envíalos en el payload; no los sustituyas por el rango completo. Valida
   `0 <= trimStart < trimEnd <= duración real`. Si la duración guardada en
   Firestore o la app falta o es 0, mide el archivo fuente con `ffprobe` para
   este trabajo. No alteres el registro fuente solo para corregir el dato de
   trabajo.
4. Los cooldowns pertenecen al Producer automatizado: bloquea un producto
   producido en los últimos 3 días; para sesiones prefiere las nunca usadas y,
   cuando todas ya se usaron, permite reutilizar las que no se produjeron en los
   últimos 20 días. `/collage/create` manual no ejecuta esos filtros ni escribe
   `bot_productions`; no consultes el proyecto original `ttchop` solo para
   simularlos durante un trabajo manual de TTChop2. Mantén los trims como
   instrucciones de este job; no alteres el registro fuente ni la plantilla
   guardada. Una solicitud explícita de un rerender tras cambiar trims se limita
   a ese único render y no borra ni crea registros de cooldown.

### 2. Defaults: distinguir proyectos

Los IDs de plantillas y proyectos son propios de cada Firebase project:

- `temp_y3w17i3` (plantilla llamada “25 sec”) y `projectId=ttchop` son del
  Producer/proyecto original. No asumas que aplican a TTChop2.
- En TTChop2, localiza de nuevo dentro del proyecto correcto la plantilla
  equivalente del usuario y revisa su contenido, no solo el título. En un render
  reciente se usó la plantilla local `temp_s6m3u02`; es solo una referencia de
  ese render, no un ID universal.
- Envía explícitamente `projectId=ttchop2` para este flujo TTChop2: si omites el
  campo, `ttchop-server` usa `ttchop` como proyecto predeterminado.
- Defaults automáticos actuales del Producer: voz PumaVoice01, ID
  `ve7BOdejheJbgrBriBx4`; idioma `ja` para `region=jp` y `es` en otros casos.
  **Ese default del código no cambia aquí.** Para un video solicitado por Arturo,
  envía explícitamente `language=ja`, salvo que él pida otro idioma (ver
  [[ttchop-video-paths]]).
  overlay apagado (`needsOverlay:false`) salvo pedido explícito.

“25 sec” es el nombre de una plantilla; **no fuerza** un video de 25 segundos.
El audio y el guion pueden producir un video más corto.

### 3. Preparar y aprobar el diálogo

Para diálogo nuevo, usa hechos respaldados del producto. No inventes testimonios,
efectos ni precios. Si solicitas un borrador con `POST /collage/dialogue`, envía
el producto completo, la plantilla del proyecto y el idioma; trátalo como
borrador, no como texto aprobado. Presenta el guion y espera aprobación antes de
TTS o render.
Si Arturo pide explícitamente repetir un render con un guion ya aprobado,
reutiliza literalmente ese mismo guion: no lo regeneres ni pidas otra aprobación
del texto.

### 4. Enviar y seguir el trabajo

Envía `POST /collage/create` con un `renderId` único y payload explícito que
incluya `projectId`, voz, diálogo aprobado, idioma, plantilla correcta del
proyecto, objeto completo del producto y clips con URL, duración, `trimStart` y
`trimEnd`. Establece `needsOverlay:false`, salvo que se haya pedido overlay
explícitamente. Añade `userId` solo si hace falta asociar el render a la
biblioteca del usuario.

El endpoint encola internamente el trabajo y devuelve estado pendiente y
`jobId`; la respuesta no significa que terminó. No hay callback separado de
collage: no esperes `/collage/callback` ni lo confundas con `/ai/callback`.
Consulta `renders/{renderId}` en el proyecto correcto hasta verificar
`status=done` y `videoUrl`.

### 5. Montar clips con una canción ya generada

Prueba real del 2026-10-20: se envió manualmente una canción ya generada a
`POST /collage/create` mediante `audioBase64`; no fue una integración con Music
API ni se usó Producer. Se reutilizaron clips/sesiones y trims actuales del
producto. `dialogue` llevaba la letra como contexto de edición; `voiceId` siguió
siendo obligatorio por validación, pero no se sintetizó voz. Se usaron
`language=ja`, `projectId=ttchop2`, `needsOverlay:false` y
`needsCharacter:false`. El job terminó y el MP4 resultó H.264 vertical 1080×1920,
con AAC estéreo 48 kHz. La fuente y el audio final midieron 16.032 s; no se
recortó la canción y el resultado no se publicó.

1. Mide la canción fuente con `ffprobe` y pasa su duración real en
   `audioDurationSeconds`, junto con `audioBase64`; no supongas que el audio por
   sí solo evita truncamientos. Conserva `dialogue`, `voiceId`, sesiones, trims
   y demás campos requeridos por la ruta.
2. Si una duración guardada de clip es 0, mide el archivo fuente y usa ese valor
   solo en el payload, sin modificar Firestore.
3. Tras `status=done`, descarga el MP4 y compara con `ffprobe` la duración del
   stream de audio final con la fuente (no solo la duración del contenedor). Si
   el audio final es más corto, extiende o rellena el video; nunca recortes la
   pista. El route intenta rellenar huecos mayores de 0.5 s, pero el builder usa
   `-shortest`; verifica la duración real del audio final.

### 6. QA y entrega

1. Compara en los logs los IDs de clips realmente usados y sus límites de trim
   contra la selección de la app. Si se omitió algún clip, identifica cuál. Si
   Arturo pidió usar todos, no declares éxito mientras falte alguno.
2. Descarga el MP4 y revisa audio, video, dimensiones y duración con `ffprobe`;
   inspecciona fotogramas representativos y reproduce el archivo.
3. Compara el empaque y la marca visibles con la ficha del catálogo; señala
   cualquier discrepancia en vez de darla por correcta.
4. Entrega el MP4 por el canal solicitado e indica que quedó entregado/guardado, no publicado. **ttchop_robot nunca publica en TikTok**, aunque haya aprobación del video o autorización excepcional; Arturo publica manualmente y solo su confirmación permite registrar el estado «publicado».

## C. Montaje manual con FilmCraft (no integrado al Producer)

Usa este flujo solo cuando el pedido sea una edición manual en FilmCraft. No
ejecutes `runProducer()` ni `POST /collage/create`: son rutas distintas y no
convierten el proyecto FilmCraft en parte del pipeline. Para la secuencia CLI,
mezcla, exportación y un ejemplo verificado de canción más narración, sigue
[[ttchop-filmcraft-video-tests]].

Cuando traduzcas un render de `ttchop-server` a FilmCraft, usa **tres pistas de video por defecto**: asigna los segmentos secuenciales en ciclo V1→V2→V3, conserva sus inicios y duraciones, y evita clips contiguos o solapados en la misma pista. El procedimiento y la variante verificada están en [[ttchop-filmcraft-video-tests]] §5.

- Genera/aprueba la narración por separado con el servicio TTS habitual e impórtala
  como audio; FilmCraft fue validado para montar MP3 ya generados, no para sintetizar
  esa voz. Si ya hay canción, usa su archivo y duración real; “25 sec” no obliga a
  extender el video.
- Para archivos del NAS prioriza SMB directo desde el VPS según [[acceso-nas-polaris]]; no requiere Windows intermediario. La lectura está probada y la escritura por ese cliente aún no. Para el trabajo propio de FilmCraft, se conserva la alternativa Windows: `pumassh` expone `P:` solo a PowerShell dentro de esa conexión. Copia los medios a
  `D:\staging\<id>` en Windows para FilmCraft; al final copia MP4, proyecto y audios a
  la carpeta de edición usando el wrapper. Verifica hashes/rutas y las limitaciones
  de reapertura del proyecto portable en [[acceso-remoto-pumadeskasus]].
- Revisa imagen y audio, entrega el MP4 y registra «entregado»/«guardado», no «publicado». **ttchop_robot nunca publica en TikTok**, aunque el video esté aprobado o exista autorización excepcional; Arturo publica manualmente y confirma si lo hizo.

### Del render de `ttchop-server` a FilmCraft

Si el pedido es traducir a FilmCraft un render ya creado por `ttchop-server`, sigue
el flujo manual de [[ttchop-filmcraft-video-tests]] §5: usa el
`inputs.collage.editManifest`, descarga sus fuentes, reconstruye una secuencia
independiente y valida el MP4 exportado. El `.fcproj` no forma parte del Producer
y los tiempos de su secuencia se cuantizan a frames.


## Detalle de guiones y video (movido del skill `ttchop-content-ops`, 2026-12-08)

> Bloques por tema (fotos/ficha del producto, motion graphics, curso Gerardo Santiago, Vox, scripts con referencia, EffectCraft, FilmCraft, carruseles/Reddit) que vivían en el SKILL.md del skill `ttchop-content-ops`. Se movieron aquí para aligerar el SKILL.md; **esta página es su fuente única en Cacho**, y cada tema tiene además su runbook.

## Procedure


**Fotos y ficha del producto antes del diseño.** Si Arturo pide confirmar la descripción y las fotos antes de escribir un guion, trata esa revisión como una puerta independiente: responde primero qué producto encontraste, cuántas imágenes recuperaste y qué advertencias o contradicciones afectan al futuro guion; no incluyas todavía el guion ni inicies TTS o producción. Si Arturo dice que subió fotos a TTChop2, búscalas allí antes de pedir que las reenvíe. Consulta Cacho y el esquema vivo, identifica el producto dentro del usuario autorizado, descarga sus imágenes con un manifiesto y revisa una hoja numerada seguida de ampliaciones de cabezales, puertos, instrucciones y advertencias. Usa esa evidencia para conservar forma, colores y disposición reales incluso al convertir el producto en cartulina; no heredes funciones de productos recomendados dentro del texto scrapeado ni del anuncio de referencia. Sigue `references/product-media-review.md` para la consulta acotada y la revisión.

**Del template aprobado al plan completo.** Si elige una prueba y pide el plan de qué mostrar, conserva su identidad visual y motor; entrega escenas con voz/idea, acción visible, mecanismo, cámara, texto breve y transición, sin iniciar renders ni TTS por una solicitud de planificación. Usa el audio de velocidad aprobada como reloj y marca como provisionales los tiempos no alineados al archivo final. La referencia aporta la secuencia persuasiva y el template la gramática visual; no reduzcas la adaptación a cambiar ilustraciones detrás de la voz. Sigue `references/motion-graphics-art-direction.md`.

**Fuente del curso Gerardo Santiago.** Los TXT están en `P:\Tiktok\Learning\gerardoSantiago_course\transcripts\`; el runbook es `operations/transcripcion-curso-gerardo-santiago.md` en Cacho. Consultar esos textos antes de abrir videos o relanzar ASR. Verificar la cobertura actual de los reportes contra el inventario de TXT: un resumen incompleto no demuestra ausencia de transcripciones.

**Guiones comerciales con lenguaje Vox.** Usa Vox como gramática visual, no como sustituto del motivo de compra. Antes de escribir, define comprador → situación reconocible → necesidad/deseo → beneficio principal → demostración sustentable → CTA concreto. Un acertijo técnico y una explicación del mecanismo no bastan si no conectan con esa necesidad. Prioriza un beneficio por anuncio en lugar de sumar usos secundarios. Conserva advertencias y evita que el gancho prometa uso inmediato cuando la ficha exige una prueba previa. Si Arturo pide aplicar el curso de Gerardo Santiago, revisa su documentación y las transcripciones existentes antes de reescribir; no abras ni retranscribas videos por rutina. Comprueba cobertura de los resúmenes contra el inventario de TXT, distingue enseñanzas del curso de inferencias propias y entrega primero la auditoría solicitada, sin editar el curso ni cambiar aún el guion.

**Reference-led product video scripts.** When Arturo supplies a commercial as a reference, inspect the whole reference and separate spoken audio from visible captions; extract its specific pacing and shot beats (for example, hook, product macro, wear/fit demonstration, styling or layering, CTA) instead of writing generic category copy. Adapt those beats to the target product's verified catalog facts. Treat claims in the reference as reference-only: do not transfer water-resistance, durability, allergy, efficacy, price, or discount claims unless the target listing supports them, and attribute seller claims rather than strengthening them. Present the exact target-language script for approval before TTS/render; include a translation when Arturo needs to review a language he does not speak.

- **El idioma del original decide si se clona o se varía.** Si la referencia viene en español (mercado de México) se puede clonar tal cual: misma estructura, mismos beats y mismo orden, sobre el producto propio, sin forzar que quede más único. Si viene en japonés hay que variarla para que quede un poco más única: se conserva la estructura y se cambian la redacción y el orden cuando haga falta. Caso cruzado: si el producto se vende en Japón y la referencia es mexicana, se traduce el clon en vez de variarlo. Regla en Cacho `operations/recrear-video-creadores-edits.md` §3a. **Un chiste o eufemismo se recrea con el recurso equivalente del idioma destino, no literal:** si el original evita nombrar algo (un eufemismo casero para una parte del cuerpo), la versión japonesa juega el mismo juego (dejar la palabra sin decir, p. ej. 「そこ」) en vez de usar el término real o una traducción plana — avísale cuál es el recurso elegido y ofrécele una alternativa. **Cuando pregunte si el guion «es igual al original», contesta mostrando el original y tu versión alineados línea por línea más la lista explícita de diferencias** (idioma de producción, ausencia de cifras, y cualquier claim reformulado para que lo respalde la ficha del producto); las excepciones que él decida dejar abiertas se aplican tal cual — por ejemplo conservar la línea cualitativa de oferta («si te aparece con descuento… vuelve a su precio normal») sin ninguna cifra.
- **Distingue clon fiel, variación y sustitución de datos antes de escribir.** Si Arturo pide «el mismo guion» o «básicamente un clon», traduce fielmente el discurso al idioma de producción y conserva gancho, comprobaciones, orden de argumentos, demostraciones y CTA. Si precisa «cambia solo los números», toma como base la transcripción original, no tu adaptación anterior: congela sus líneas, registra una tabla de sustituciones autorizadas y comprueba el diff antes de presentar el resultado. Conserva literalmente todo lo demás, incluido el gancho, las repeticiones y el CTA; no llames «mismo guion» a conservar solo la estructura. Cambia únicamente el calificador indispensable cuando la cifra nueva mida otra cosa, como reseñas totales en lugar de reseñas de cinco estrellas. Guarda por separado original, versión con datos y traducción para que las correcciones no vuelvan a partir de un borrador rechazado. No suavices el gancho, añadas un posicionamiento de viaje/segunda afeitadora, elimines argumentos ni insertes limpieza o instrucciones porque aparezcan en la ficha. Revisa las instrucciones para evitar demostraciones incorrectas, no para sustituir el mensaje comercial. Si una cifra cambia de significado —reseñas totales frente a cinco estrellas—, cambia también ese calificador indispensable y explica por qué. Si el original contiene afirmaciones no respaldadas, identifica las frases exactas y pide una decisión puntual sobre esas excepciones antes de generar voz; no reescribas todo ni mantengas acusaciones o garantías como si hubieran sido verificadas. Entrega cualquier excepción factual separada del texto, sin llamar «solo cambié los números» a una adaptación. Si pide cambiarlo un poco, parafrasea dentro de la misma secuencia; si pide una idea nueva, desarrolla otro concepto.
- **Identifica el producto por imagen y publicación, no por el apodo.** Si Arturo dice «no es la mini, es la otra shaver», no cambies automáticamente al modelo de dos cabezales: contrasta su captura con fotos, título, URL y product ID. Un mismo producto puede recibir apodos distintos. Para «el más nuevo», revisa tanto `createdAt` como `updatedAt` y `scrapedAt`: una reimportación puede actualizar un documento existente sin crear uno nuevo. Si la captura confirma la ficha ya localizada, reconoce la coincidencia sin inventar que apareció otro producto.
- **Cómo leer el catálogo de TTChop2 (solo lectura).** Copia un `.mjs` temporal a `/root/projects/ttchop/ttchop-server/`, importa `./pipeline/firebase.js` y usa `getDb('ttchop2')`: las credenciales ya están en el `.env` del servidor (`FIREBASE_SERVICE_ACCOUNT_PATH_TTCHOP2`) y el proceso inicializa Firebase al importar. Lista con `db.listCollections()`, vuelca `products` y filtra por nombre en Python/`grep` sobre el dump antes de decidir; quédate con `name`, `sourceId`, `sourceUrl`, `modelSheetUrls` y `description` (el HTML raspado del PDP trae precio, %, vendidos, reseñas y vendedor). `createdAt`/`scrapedAt` pueden venir como cadena ISO, no como Timestamp, así que ordénalos convirtiendo a texto. Ojo: ese `description` contiene el HTML del PDP **y los listados del carril de recomendados**, así que un título, un precio o un número de reseñas pueden pertenecer a otro producto del mismo vendedor —el par 3,998→3,198 ¥ aparecía en dos afeitadoras Enchenal distintas y «レディースシェーバー» solo existe ahí como recomendado—; identifica la ficha por `sourceId`/`sourceUrl` y por la foto, nunca por el precio ni por el vendedor. Borra los `tmp_*.mjs` al terminar y comprueba que el repo compartido quede limpio.
- **Decide la ficha comparando la FOTO del catálogo con el aparato del video de referencia**, no por el título ni por «el más nuevo»: el mismo vendedor tiene varios modelos parecidos y sus títulos cambian. Descarga la foto (`modelSheetUrls`) y monta un lado a lado con `vision_analyze` junto a un fotograma de la referencia. Anclas reales: `prod_5k79pno` (Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー 2in1, 3,998→3,198 ¥) es el producto de `19_dualshaver`, `20_dualshaver` y de la escena «Alaska» del vox; `prod_hli50yi` (メンズシェーバー 往復式 1枚刃) fue el de `18_shaver`. Guarda la ficha verificada del caso en `<caso>/input/catalog/` (JSON + captura + comparación visual).
- **Bloquea el producto y el texto exacto antes de pagar TTS.** Vincula el caso al ID de producto, URL de la publicación, apariencia observada en las fotos y recordings, idioma y versión del guion. Registra el texto exacto enviado al proveedor y vincula cada audio al hash de ese texto; para el render identifica también el hash del audio y su velocidad aprobada. Una traducción debe conservar el significado y la secuencia de cada línea, no introducir argumentos o calificadores comerciales nuevos. Si Arturo aprueba el texto español y pide expresamente traducirlo y enviar el audio a una velocidad concreta, esa petición autoriza esa traducción fiel y esa audición: ejecútalas sin reabrir preguntas de idioma o velocidad ya resueltas. Si aparece una excepción factual aún sin decidir, resuelve solo esa excepción antes del gasto. Una aprobación del concepto, una corrección de datos o una petición de terminar no aprueban automáticamente una adaptación nueva. Si Arturo rechaza el guion o corrige el modelo, marca la voz anterior como descartada para producción y detén voz, overlays y montaje dependientes; conserva los originales y reutiliza solo lo que siga siendo válido. Resuelve primero la identidad o el texto en discusión, sin gastar en otra toma ni presentar el guion rechazado como aprobado. Para traducir al español un audio ya generado, lee el texto exacto enviado a TTS, no un borrador previo.
- **Actualiza las pruebas sociales del producto, no las heredes de la referencia.** Cuando el guion o las capturas mencionen ventas, calificación, reseñas o vendedor, comprueba la publicación actual del modelo correcto antes de fijar voz y overlays. Distingue reseñas totales de reseñas de cinco estrellas y cifras abreviadas de recuentos exactos; no presentes el import de TTChop2 como una consulta en vivo. Si no puedes actualizar una cifra, dilo y usa una formulación sin números en lugar de conservar datos del creador. **Si pide «cámbiale los números a los míos», usa sus cifras verificadas tal cual —el recuento real, no un redondeo más conservador— y dile de qué fecha es la instantánea y qué seguiría siendo cierto si la cifra sube o baja** (una cifra «más de X» aguanta que suba; una calificación puede caer). Sigue `references/product-media-review.md` para registrar fuente y evidencia.
- **Conserva la lógica persuasiva cuando pide una variación similar.** Cambia las frases y simplifica repeticiones, no el tipo de gancho ni la secuencia problema → explicación → limitación → solución/producto → CTA. No conviertas un relato de origen en «imagina…» ni añadas «¿sabías que…?» sin pedirlo: eso cambia la estructura, no solo la redacción. Mantén el grado de certeza en lenguaje natural: traduce «se cuenta / se dice» donde corresponda, sin añadir un preámbulo académico de «existe una anécdota» ni afirmar como probado lo que no lo está.
- **Separa traducción fiel, adaptación y edición puntual.** Si pide el original traducido, conserva también sus cifras y ofertas, atribuyéndolas a la referencia; si pide una variación sin precios, omítelos allí. Arturo prefiere omitir precios y porcentajes concretos en los guiones comerciales; acepta expresiones generales como «está a un súper precio» o «tiene un descuento muy bueno». Esa preferencia no autoriza inventar urgencia ni una promoción activa: fundamenta la oferta en información vigente o invita a consultar los descuentos. Entrega el guion limpio en el idioma pedido, sin notas de dirección ni traducciones no solicitadas. Si pide quitar un párrafo, cambia solo eso y devuelve el texto restante sin reescrituras extra. No generes TTS ni el video completo durante la aprobación del texto.

**EffectCraft product videos.** When Arturo asks to build a recreation *inside EffectCraft* — a different app from FilmCraft, with a scriptable CLI/control channel — follow `references/effectcraft-local-video.md` (portable install, JSX build, the 3D-camera and `add(duration)` traps, measuring the reference before placing layers).

**Local FilmCraft product videos.** Before treating a desktop or NAS access step as unrelated to ttchop, check whether Cacho documents it as part of the requested ttchop deliverable. Read the current `ttchop-filmcraft-video-tests`, `ttchop-video-generation`, and remote-access runbooks, then follow `references/filmcraft-local-video.md`. Keep FilmCraft editing separate from the Producer/server pipeline; approve the script before TTS and preserve the requested music track. A local `D:\staging` folder or Telegram attachment is not the documented delivery location: copy the project, export, and required media to the documented Polaris `P:\TikTok\Hamaca\edits\<product-folder>` destination, update the `.fcproj` to persistent destination media paths, and verify the exact destination files and hashes before reporting delivery complete. Attachments may supplement, not substitute for, the Polaris handoff. Build and overlay projects headless through the CLI (`run` a JSONL script, tick timebase, `graphics.newText` + `graphics.set`, bake anything that must be positioned into a full-frame PNG) and verify a relinked project without the drive mounted by rewriting its `File.path` nodes, stat-ing every referenced file on the NAS and opening it with `inspect project` / `media.status` — see `references/filmcraft-local-video.md`. **Publishing to TikTok is not the agent's job and never happens, even with approval** — Arturo publishes himself; hand over the files and stop there. **Cuando devuelve un video ya entregado pidiendo «recréamelo en FilmCraft porque lo tengo que arreglar», el encargo es una reconstrucción editable de ESA entrega**, no un proyecto nuevo desde cero: se traducen a elementos nativos la receta, los props de caption/tag/descargo y los insertos de imagen del caso cerrado, y se entrega `.fcproj` + `assets/` + portable relinkeado, reportando la validación de medios online como pendiente de su GUI. Detalle y la forma de hornear los insertos en `references/filmcraft-local-video.md`. **Y cuando él ya editó el proyecto y pide «renderéalo y mándamelo», copia SU `.fcproj` a un nombre nuevo antes de exportar** (el suyo no se toca), identifica la copia por sus rutas de medios (`D:\staging` = online desde SSH; `P:` = hay que montar el share en la misma sesión), avisa si FilmCraft sigue abierto, y reporta el delta de su edición junto con la duración/frames **medidos** (pueden no ser los del master si él movió velocidades).

**Continuity, originality, and story-slide preferences.** If Arturo asks for ideas “like yesterday,” first retrieve the actual prior carousel/template from session history or the saved script; do not guess its format. Distinguish “more in the same style” from “new/original concepts.” When he asks for original ideas, propose materially different creative mechanics (for example, a mystery reveal, interactive choice, object point of view, reverse chronology, or audience-driven sequel), not several topic variations of the same letter. Give each idea a distinct premise, hook, slide mechanic, and natural reason to return/follow; describe growth potential as a testable hypothesis, never a guarantee. For story carousels, keep public slide copy narrative-only: do not add “fiction” disclaimers or Reddit/source labels unless Arturo asks for them; never invent or expose an author handle. Keep source provenance internal in Cacho. Preserve the previously used visual language when making another carousel or translating its copy: if the established style used AI-generated cinematic/photo-like scenes and a consistent character, do not silently replace it with handmade vectors or a different art style just to avoid generation; ask before changing the visual approach when credits, access, or the exact prior preset are unavailable. Before rendering, check Cacho/session history and distinguish the script template from the visual-style template; never present a script seed as the design template. Record the actual visual direction, style-template ID if any, and image model when known; if a prior identifier/model was not recorded, say so rather than guessing. Keep the established artwork language when translating copy for review—the request to translate does not itself mean the images should switch languages; ask only if the intended image language is genuinely unclear. Treat the cover title as optional: when Arturo asks for no title, remove the headline and reflow the opening as a readable first-person story hook rather than leaving an empty heading area.

**Reddit-inspired story workflow — source first.** When Arturo asks for another Reddit-based carousel, search and select a public post before drafting; do not substitute an invented premise. Prefer a post with enough character/context, a legible conflict, escalating consequences, and a satisfying reversal. Save its permalink, subreddit, and publication date as internal provenance in Cacho; a username/handle is not needed. Summarize what the post claims, but do not treat anonymous content as verified. Rewrite it as an original first-person story in one language, usually seven connected slides: hook, protagonist/context, injustice or secret, escalation, evidence/decision, execution/build to turn, satisfying resolution. Preserve only the premise; do not copy prose or present adapted details as established facts. Show Arturo the adapted story first and wait for approval before translating it or generating images, unless he explicitly authorizes proceeding directly. For a finished visual carousel, get authorization before spending image-generation credits, record the actual provider/model and spend in internal notes, use consistent character references across scenes where supported, and add typography as a separate overlay. Inspect a contact sheet plus the cover, dense slides, and ending; for Japanese/CJK use phrase-aware wrapping that keeps punctuation attached. Deliver individual PNGs in slide order (ZIP optional). Never publish the carousel to TikTok; Arturo handles that himself.

> Checklist editorial genérico (audiencia/fuentes/guías locales/derechos de imagen) movido a `references/editorial-generic-checklist.md` para bajar el SKILL.md por debajo del límite de 100 000 caracteres.

## Metadata: los videos NO deben llevar rastro que parezca IA

**Regla dura (Arturo, 2026-12-11).** Ningún video que salga del pipeline debe llevar metadata que
pueda hacer que una plataforma lo clasifique como contenido de IA. **TikTok está penalizando los
videos por esto — incluso los que no se editan**, así que esto es dinero, no estética.

### Lo que se midió (evidencia, no suposición)

- Un video editado por el pipeline llevaba **`comment = Made with Remotion 4.0.488`** (atribución del
  motor de render) y `encoder = Lavf60.16.100`.
- Los **materiales base** del catálogo llevaban **`location = +34.5986+135.5885/`** — o sea
  **coordenadas GPS de Osaka**. Si el montaje remuxea con `-c copy`, ese tag **viaja hasta el video
  publicado**.
- **No** había C2PA / `DigitalSourceType` / `trainedAlgorithmicMedia` (los marcadores formales de IA)
  — pero el `comment` de Remotion y el `location` son rastros que la plataforma sí puede leer.

### Regla operativa

1. **Al cerrar cualquier render, limpiar la metadata del archivo final:**
   ```bash
   ffmpeg -i in.mp4 -map_metadata -1 -c copy out.mp4
   ```
   Con `-fflags +bitexact` si además se reencoda. Eso borra `comment`, `location`, `encoder` y
   cualquier tag heredado del material base.
2. **Verificarlo antes de entregar**, como parte del QA:
   ```bash
   ffprobe -v error -show_format out.mp4 | grep -i TAG
   ```
   Solo deben quedar las marcas técnicas indispensables (`major_brand`, `minor_version`,
   `compatible_brands`).
3. **No estampar** `DigitalSourceType` ni ningún marcador de IA. Si la plataforma quiere etiquetar,
   que lo decida ella — nosotros no le damos la señal.
4. **Material base**: al entrar al pipeline, limpiar también su metadata (sobre todo `location`) para
   que el tag no se propague al video final.
5. Aplica igual a **carruseles/imágenes** exportadas: sin `comment` de herramienta ni EXIF heredado.
