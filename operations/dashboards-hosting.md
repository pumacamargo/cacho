---
title: Dashboards publicados en el hosting Lemon Sushi
created: 2026-11-24
updated: 2026-12-04
type: runbook
tags: [runbook, almacen, red, integracion, proceso]
status: active
confidence: high
related: [acceso-ftps-lemon-sushi, estudio-creadores-fuentes-datos, ttchop-webapps]
---

# Dashboards publicados en el hosting Lemon Sushi

Índice de los **tableros** que viven en el hosting de [[proyecto-lemon-sushi]] (raíz autorizada `/public_html/uploads/vps2`, acceso en [[acceso-ftps-lemon-sushi]]) y de sus generadores en [[hardware-vps-tools]]. Todos verificados por HTTP (200) y hash el 2026-11-24.

## Dashboard central (índice de todo el hosting)

- **URL:** https://lemonsushi.com/uploads/vps2/central/
- Página con **5 botones** (grupos colapsables): *Tareas* · *Tableros y mapas* · *Estudios de creadores* · *Planes de video nuevo* · *Desmenuzados de video*. Dentro de cada grupo los documentos son enlaces (no botones); el enlace principal de un desmenuzado abre el desmenuzado real y lo demás queda anidado. Abajo lleva un índice plano de respaldo con **todos** los HTML.
- **Generador:** `/root/central/build_central.py` (vps-tools). **Auto-descubre** los HTML del FTP, agrupa por creador / producto / caso y publica en `/central/index.html` verificando por lectura de vuelta + SHA-256. Se re-ejecuta para refrescar.
- Vive en subcarpeta porque la política del hosting no admite archivos sueltos en la raíz de `vps2`.
- Ubicación del archivo local: `/root/central/index.html`.

## Grupo de tareas (ttJapan)

- **URL:** https://lemonsushi.com/uploads/vps2/tareas/ttjapan.html
- Página de **tareas diarias** de Arturo, como checklist: 1) Request Samples de Asu, Sora y Taku; 2) Record 3 videos diarios; 3) Editar 3 videos diarios; 4) 1 video para cuenta nueva. El estado de cada casilla se guarda en el navegador (localStorage) y **se reinicia cada día**; hay un botón «Reiniciar el día».
- Vive en el **grupo «Tareas»** del dashboard central (primer botón), en su propia subcarpeta `/tareas/` (la raíz de `vps2` no admite archivos sueltos).
- **Generador:** `/root/central/build_ttjapan.py` (vps-tools): publica la página por FTPS y verifica por lectura de vuelta + SHA-256. El central lo excluye de «Otros» y lo pone en su propio grupo.

## Desmenuzados de video

- Cuando Arturo pide desmenuzar un video público, entrega directamente su página y GIFs en el hosting y registra el caso en el Central, sin pedir otra «luz verde». Si pide no publicar, no lo subas. Esta autorización no se extiende a material privado, MP4 originales ni publicaciones en TikTok. Véase [[recrear-video-creadores-edits]].
- El **Dashboard Central** es el único índice público de desmenuzados, en su grupo «Desmenuzados de video». No publicar ni regenerar un tablero independiente.
- Las páginas de cada caso y sus GIF siguen en `creators-research/<caso>/`. Tras agregar un caso, verifica que el enlace directo figure en el grupo correcto del Central.
- Para dar de alta un caso, registra el nombre exacto de su carpeta en `CASOS` de `/root/desmenuzados/build_dashboard.py` y, si tiene un HTML principal, fija ese archivo en `PRINCIPAL`. Ejecuta solo `/root/central/build_central.py`. Comprueba en el navegador que el enlace esté dentro de «Desmenuzados de video», no solo en el índice plano. Si ya está en el grupo, no regeneres ni dupliques la entrada.
- **Caso 29:** [Rasuradora eléctrica de doble cabezal · @elcapitanc1](https://lemonsushi.com/uploads/vps2/creators-research/29_rasuradora-elcapitanc1_mx/index.html). Referencia en español, seis GIFs, enlace verificado en el grupo el 2026-12-04. El MP4 fuente no se publicó.
- **Casos 30 y 31:** [Rasuradora 2 en 1](https://lemonsushi.com/uploads/vps2/creators-research/30_rasuradora-2en1-elcapitanc1_mx/index.html) y [Kit 4 en 1](https://lemonsushi.com/uploads/vps2/creators-research/31_kit-4en1-elcapitanc1_mx/index.html), de @elcapitanc1. Referencias en español, 12 GIFs animados por caso y ambos enlaces verificados en el Central. Los MP4 fuente no se publicaron.

### Formato de la página del caso (el que Arturo prefiere)

- El formato aprobado es el del generador del toolkit: `/root/desmenuzados-video/_tools/build_shotlist_html.py` (idéntico al versionado en vps-projects, `ttchop-server/scripts/creators/shotlist/`). Ejemplo de referencia: [27_creatine-coffee_mx](https://lemonsushi.com/uploads/vps2/creators-research/27_creatine-coffee_mx/index.html); caso nuevo con el mismo formato: [36_rasuradora-2en1-cuerpo](https://lemonsushi.com/uploads/vps2/creators-research/36_rasuradora-2en1-cuerpo-elcapitanc1_mx/index.html).
  ```
  python3 /root/desmenuzados-video/_tools/build_shotlist_html.py <dir_shots> <salida.html> <caso> <shotlist.json> shots/
  ```
  - `dir_shots` necesita `intervals.json`, `fNN.jpg` (un frame por toma) y `sNN.gif`.
  - `shotlist.json`: `{case, by_frame: {"<frame del original>": {enc, ang, act}}, groups: [{id, name, hint, frames}]}`. `by_frame` y `groups[].frames` van **por índice de frame del original**, nunca por el número ya fusionado (fusionar corre las descripciones de lugar).
  - Salida: encabezado «Shots a grabar — <caso>», línea `N tomas · Xs · vertical 1080×1920`, botones **Agrupado / Por orden**, tarjetas con el número rojo, `duración · encuadre` y una línea de acción. Miniaturas incrustadas en base64; los GIF se sirven como `shots/sNN.gif` y no se incrustan.
- **Enlace a la fuente:** este generador no lo trae y la regla del hosting lo exige, así que se añade después con `add_ref_link.py <index.html> <url>` (workspace del perfil `ttchop_robot`), que lo inserta en la línea `.sub` y es idempotente.
- **No** aplicarle a este formato el requisito del visor `<dialog>` de «Ampliar el GIF al tocarlo»: ese requisito nace del formato anterior de vistas derivadas (casos 32–35). Para los desmenuzados nuevos Arturo pidió el formato del toolkit (2026-12-07).

### Ampliar el GIF al tocarlo

- Cada GIF de una toma se puede tocar o seleccionar con el teclado para abrir **el mismo GIF animado, más grande, dentro de la página**. El visor se adapta a la pantalla, conserva la proporción y se cierra con un botón o con Escape. No sustituir el GIF por una imagen fija ni regenerarlo para añadir el visor.
- Usar un botón en la miniatura y un visor `<dialog>` con `showModal()`. Definir una altura de visualización adaptable, no solo `max-height`: limitar el alto no amplía por sí solo el tamaño natural. Verificar en navegador que el GIF mide más que la miniatura, que el visor cierra y que sigue funcionando al alternar «Agrupado» y «Por orden».
- **Ejemplo aprobado:** [caso 32 · Gyro Ball](https://lemonsushi.com/uploads/vps2/creators-research/32_gyro-ball-elcapitanc1_mx/index.html). Conserva sus ocho GIFs y el selector de orden.
- **Casos 33–35 de Hamaca Shop:** [ranking de depilación](https://lemonsushi.com/uploads/vps2/creators-research/33_ranking-depilacion-elcapitanc1_mx/index.html), [rasuradora de doble cabezal](https://lemonsushi.com/uploads/vps2/creators-research/34_doble-cabezal-elcapitanc1_mx/index.html) y [sérum con gotero](https://lemonsushi.com/uploads/vps2/creators-research/35_serum-gotero-elcapitanc1_mx/index.html). Son vistas públicas derivadas del módulo 4 de [[ttchop3]]: resumen del guion, notas por toma y 5/8/9 GIFs, sin MP4 fuente ni enlaces de Storage. Los tres se verificaron en Central y con visor y selector en navegador móvil.
- Al importar `publish_ftp.py` como módulo, pasar `pf.norm(ruta_relativa)` a `ensure_dir` y comprobar `ftp.pwd()` antes de subir. El helper espera la ruta absoluta bajo `ROOT`; pasarle la relativa directamente recorta parte del nombre y deja carpetas fuera de `creators-research`.

## Dashboard integrado del estudio de creadores (los 3 creadores)

- **URL (activa, 3 creadores):** https://lemonsushi.com/uploads/vps2/creators-research/study-standard-3c-281212a2a442/index.html
  - 26 632 479 B · SHA-256 `281212a2a442b7134ac327dd726335a2c8edaa61c781c9ee527652fa0a069d6d`
  - Selector por creador **Asu · Sora · Taku** (`perspectives: ["asu_kurashi","sora_no_kurashi3","taku_takkun_"]`), 5 secciones colapsables (Script, Video Recording, Video Editing, Audio) y sin «Hybrid».
- **Versión previa (Asu + Sora), conservada:** `study-standard-63f35614c4fc/index.html` — 16 306 232 B · SHA-256 `63f35614c4fc39508c20e4ff5a236ecdef77e36c57738162b91a3a0fc0137a03`.
- **Generador:** workspace `creator-standardize/` del perfil `developer` (`build.py` parametrizado para los 3 creadores); el pipeline y los datos del estudio se versionan en el repo **privado** `github.com/pumacamargo/creator-av-audit` (commit `f62bcc5`). Los datos de Taku vienen del estudio ya hecho en `creator-av-audit/taku-run` (ver [[estudio-creadores-fuentes-datos]]).
- Al agregar a Taku se preservó Asu/Sora (hash de datos antes = después) y no se tocó la versión anterior.

## Estudios por creador (páginas individuales)

En `creators-research/<creador>/`: `index.html` (guía de estructura de guion) + `audiovisual-audit.html` (auditoría audiovisual).

- Asu (`asu_kurashi`), Sora (`sora_no_kurashi3`), Taku (`taku_takkun_`).

## Mapas de documentación

En `docs/`: `ttchop-mapa-documentacion.html` (índice de la documentación), `mapa-ecosistema.html` (ecosistema wiki cacho) y `mapa-pecera.html` (wiki cacho en 3D).

## Reglas y límites

- Publicar solo en la raíz autorizada y en subcarpeta; verificar el archivo final por lectura de vuelta + hash y comprobar la URL por HTTP **antes** de afirmar que está disponible (el hosting da 404 intermitentes: comprobar por lectura FTP, no solo por HTTP).
- Nunca publicar secretos ni material privado (transcripciones, QA, medios fuente).
- Regenerar tras publicar o quitar desmenuzados/estudios; el generador del central auto-descubre, así que refleja altas y bajas.
- **No borrar** la versión previa del estudio sin autorización explícita de Arturo.

## Relacionado

- [[acceso-ftps-lemon-sushi]] — acceso y organización del hosting.
- [[estudio-creadores-fuentes-datos]] — inventario del estudio de creadores (fuentes, versiones y datos).
- [[planes-de-video-nuevos]] — planes de video nuevo (pestaña *Planes*).
- [[ttchop-webapps]] — las webapps del proyecto (distintas de estos dashboards estáticos).
