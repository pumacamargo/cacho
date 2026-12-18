# Wiki Index

> Catálogo de contenido. Toda página listada bajo su tipo con un resumen de una línea.
> Léeme primero para encontrar páginas relevantes para cualquier consulta.
> Last updated: 2026-12-18 | Total pages: 124

## Persona
- [[arturo]] — perfil: biografía, carrera (rigger), ubicación, gustos y preferencias

## Categorías de proyectos
- [[categorias-proyectos]] — mapa de las 6 categorías de proyectos de Arturo
- [[categoria-backpack]] — aprendizaje/práctica (Japanese, Drums, Draw, Singing)
- [[categoria-macanishi]] — proyectos familiares (Travel, Farmers)
- [[categoria-tts]] — TikTok Shop (ttchop affiliate, Lemon Sushi seller)
- [[categoria-moon]] — proyectos financieros (moon-sto, moon-fut)
- [[categoria-cliff]] — creación de contenido (Apex, Papa, Tacosdepulpo, Chava)
- [[categoria-sandbox]] — desarrollo (App, Game, Shortfilm)

## Proyectos
- [[proyecto-japanese]] — aprendizaje de japonés (Backpack)
- [[proyecto-drums]] — práctica de batería (Backpack)
- [[proyecto-draw]] — dibujo (Backpack)
- [[proyecto-singing]] — canto (Backpack)
- [[proyecto-travel]] — automatización de viajes + potencial vlog (Macanishi)
- [[proyecto-farmers]] — booth de tacos en farmers markets (Macanishi)
- [[ttchop]] — TikTok Shop affiliate, pipeline scout→producer (TT's)
- [[proyecto-lemon-sushi]] — **TikTok Shop seller: playeras impresas a mano** (TT's). Mercado **Japón**, arte en japonés y **diseños propios**; vende como 個人事業主 y produce sobre pedido. Estado **pre-arranque**: material de diseño en el NAS (1024² sin alfa, inservible para imprimir) y ninguna tienda abierta
- [[proyecto-moon-sto]] — portafolio de inversiones (Moon)
- [[proyecto-moon-fut]] — daytrading de futuros (Moon)
- [[proyecto-app-development]] — desarrollo de apps (Sandbox)
- [[proyecto-game-development]] — desarrollo de videojuegos (Sandbox)
- [[proyecto-shortfilm-development]] — desarrollo de cortometrajes (Sandbox)
- [[proyecto-ttchop]] — proyecto software ttchop: web app + editor de video + bot
- [[ttchop-automatizaciones]] — automatizaciones del bot (scheduler, pipeline scout→producer, defaults de render)
- [[ttchop3-plan]] — **plan de desarrollo de ttchop3** (v1): herramienta de contenido para redes (primera etapa: TikTok Shop). Al inicio es la **base de datos de los videos** con sus variables más un dashboard simple. Incluye la propuesta de campos de la ficha (§3), la tecnología (React 19 + Vite + Firebase 12, igual que ttchop2), **5 fases** cada una con criterio de "listo cuando", las decisiones pendientes de Arturo y los riesgos (repo público, peso de los videos, métricas que cambian de forma).
- [[ttchop-webapps]] — webapps ttchop/ttchop2: dashboard, productos, video, Analytics, distinción sales_file/sales_reference y límites de archivos fuente, acceso seguro y carruseles
- [[proyecto-clipping]] — **clips pagados de campañas (Vyro)**: proyecto nuevo (2026-12-17); el material vive en el NAS bajo `Clipping\<cliente>\<campaña>\`, la campaña 01 es Tastebuds (MrBeast) y todavía no hay clips hechos

## Hardware
- [[hardware-inventario]] — resumen de todo el hardware + red Tailscale
- [[hardware-vps-tools]] — VPS principal (este host), corre Hermes
- [[hardware-vps-projects]] — segundo VPS para proyectos
- [[hardware-raspberry-pi5]] — Raspberry Pi 5 (pi5puma01)
- [[hardware-desktop-puma]] — desktop Windows (PumaDeskAsus)
- [[hardware-celular-android]] — celular Android (draft)
- [[chromecast-gtv-debloat]] — runbook: limpiar la Chromecast con Google TV 4K (CleanYourTV); acceso por depuración inalámbrica, respaldo previo y regreso con una línea
- [[moonlight-sunshine-tv]] — runbook: poner el escritorio de la PC en la Chromecast con Moonlight (TV) + Sunshine (PC); por qué se descartaron Chrome Remote Desktop y RDP, instalación, emparejado y verificación NVENC

## Sistemas
- [[ttchop3]] — **base de datos de videos y dashboard**: la tercera webapp de ttchop. React 19 + Vite + Firebase 12, en https://ttchop3.web.app. Jerarquía usuario → canal → publicaciones con 16 módulos; la app **registra** el trabajo (no genera) y las reglas aíslan por dueño
- [[hermes-agent]] — agente Hermes en vps-tools; voz local Vosk aislada y TTS es-MX
- [[hermes-agentes]] — agentes persistentes de Hermes (research, developer, jr_developer, ttchop_robot)

## Operaciones
- [[mapa-documentacion]] — **MAPA: dónde LEER y dónde ESCRIBIR** (para cualquier agente). Empieza aquí: el orden de lectura (skill → index → página → log → repo → doc de Hermes), la tabla de qué va dónde (procedimiento → skill · conocimiento → cacho · código → repo · producto → se enlaza), el estándar de documentación que exige Arturo, y la **regla de oro: búscalo antes de preguntarle** (casi siempre ya está escrito)
- [[ttchop3-acceso-agentes]] — **cómo un agente obtiene acceso autorizado a ttchop3** en la cuenta de Arturo: el token del CLI de Firebase en vps-projects (no una contraseña), cómo refrescarlo, cómo habilitarlo en otro perfil y qué NO se hace
- [[ttchop3-llenar-publicacion]] — **cómo un agente llena una publicación de ttchop3**: bajar la media (Chromium del Pi + SnapTik), subirla a Storage y llenar los módulos con el código de la app; con lo que NO funciona y la tabla de síntomas
- [[ttchop3-tareas]] — **tareas de canal en ttchop3**: el checklist a mano que vive en `channels/{cid}/tasks/{tid}` (`title`, `slot` morning/afternoon/daily, `lastDoneAt`), por qué una diaria vuelve a estar pendiente al día siguiente, las tareas vivas por canal y cómo las marca un agente con el código del repo (toggle + lectura de vuelta)
- [[ttchop3-agente-en-la-app]] — **idea para después**: conectar un agente de Hermes a ttchop3 para pedirle cosas desde el browser y que las haga y las guarde (o consultarle). Sí se puede: las piezas que ya trae Hermes (API Server, Webhooks, Bot Mode), las tres formas de hacerlo, lo que haría falta y los frenos (nada de publicar, créditos solo con «sí», escribir solo en el canal del solicitante)
- [[kalodata]] — Kalodata: acceso, reporte diario, descarga de videos, **investigación de productos (`/product`) con su cron diario**, publicación y el pitfall de la fecha anclada al filtro guardado
- [[navegador-pi-cdp]] — **navegador del Pi (Chromium)**: leer TikTok y bajar carruseles por CDP
- [[incubadora-creadores]] — **Incubadora Creadores**: URLs, qué contiene y cómo se entra (sesión en el Pi)
- [[costo-tokens-ia]] — **costo de tokens de IA**: dónde se va el gasto (medido en las DBs de Hermes), el modelo mental (costo = llamadas × contexto), los cambios aplicados (cron de Claude apagado, cadena de respaldo de proveedor) y el plan de optimización
- [[video-ia-gates-lecciones]] — todo lo aprendido produciendo «La gaviota»: tiempos, audio con el clip, separación música/efectos, música (Suno vs ElevenLabs), reglas de prompt, verificación y costos medidos
- [[separacion-audio-clips-ia]] — separar la música de los efectos/ambiente en el audio de un clip de IA (kie `seed-audio-1-5-audio-separation`, Bandit v2 local)
- [[recording-cuts]] — cortes por toma exact/copy, preflight sin sobrescritura, 12 tests y ffmpeg 9.1 portátil en la PC (NAS→PC→NAS sin copiar MP4 al VPS); código respaldado en `tools/recording-cuts/`, aceptación técnica y pendientes editoriales.
- [[cuentas-tiktok-shop-affiliate]] — las cuentas de TikTok Shop affiliate: **hamaca shop** (principal; **todo el contenido hasta el 2026-11-26 es exclusivo de ella**), **hamaca azul** (secundaria, **nueva**, arranca desde cero con objetivo de **crecer seguidores primero** y vender después) y **totocha** (cuenta nueva de su mamá)
- [[mensajes-a-marcas-tiktok]] — **plantillas de mensaje a las marcas** (TikTok Shop afiliado): el tono fan/casual sin presión, las reglas (no decir «hace unos días» porque el historial muestra que publica casi a diario; enviar en japonés) y los dos textos — primer contacto y segundo video
- [[tiktok-shop-seller-cumplimiento]] — **cumplimiento del seller de TikTok Shop JP para las playeras impresas**: la etiqueta de la prenda que exige la 家庭用品品質表示法 (composición + símbolos JIS L0001:2024 + 表示者; imprimir la activa y la etiqueta del blanco no se reusa), plazos de despacho (2/3 días hábiles), devoluciones de 30 días, comisión de 12% en ropa, licencia perpetua del contenido, la regla AIGC con su matiz, y el análisis de riesgo de vender como individuo (PL保険 vs 法人) con las fuentes capturadas
- [[codigos-video-hamaca-shop]] — **códigos de video (ad authorization) de @hamaca.shop**: los «video codes» de los videos de los últimos 2 días con su tienda (XREAL Japan公式 / Enchenal Lab), cómo se sacan y cómo se llega a la tienda por el chat (☰ → «Message shop»)
- [[blacklist-posts]] — **blacklist de posts por canal de referencia** (vive en ttchop3, `channels/{cid}/references/{refId}.blacklist`): **la regla de dos pasos** — revisarla antes de proponer una candidata y marcarla como «ya lo hicimos» cuando el post se hace o se publica —, el mecanismo, el `refId` de cada canal y el estado al 2026-12-06
- [[nicho-cabello-tiktok]] — research de nicho para hamaca azul: extracción y agrupación de **56 temas** de Creator Search Insights (video del 2026-11-26); cabello concentra el **87 %** de la demanda y los 12 de los 15 primeros puestos; nicho elegido = **accesorios y herramientas de peinado** (pinzas 293K ▲1,000 %+, cabello ondulado 221K ▲1,000 %+), plan B bolsos/hogar, y las advertencias (mide demanda, no competencia)
- [[creator-search-insights-acceso]] — **cómo abrir Creator Search Insights en el celular** (ruta oficial dentro de TikTok + la cadena VPS→Pi→adb, con los pitfalls: la herramienta es una vista híbrida que no expone nodos a `uiautomator`, y el diálogo «Save login» hay que cerrarlo antes de navegar). Incluye **cómo llegar al Inbox, a Activity y a Comments** por adb (coordenadas verificadas y el menú ▾ de Activity) y **cómo responder comentarios** en japonés con `ADB_INPUT_B64`
- [[kalodata-reporte-videos]] — **RUNBOOK DEL REPORTE DIARIO**: videos con más productos vendidos (Kalodata) — la secuencia de 5 pasos, la clave del filtro de fechas (buscar por la clase `hover:bg-filterOptionBgHover` y clic real) y el formato de entrega con traducción
- [[correcciones-arturo]] — **correcciones y preferencias de Arturo** (traducciones obligatorias, research separado por cuenta, publicación solo si la pide, automatizar sin manejar credenciales, documentar para otros agentes). **Leer antes de trabajar**
- [[kalodata-paneles]] — **parámetros reales de los paneles de Product y Creator de Kalodata** (leídos del DOM, no de memoria), con los filtros que importan para una cuenta de afiliado
- [[kalodata-acceso]] — **Kalodata (analítica de TikTok Shop) — RUNBOOK DE USO DIARIO**: cadena VPS→Pi→Chromium(CDP), rutina de 3 pasos, el perfil que conserva la sesión, y los pitfalls (Cloudflare bloquea el VPS; wayvnc usa RSA-AES y TightVNC no lo soporta): el Chromium del Raspberry Pi sí pasa Cloudflare (IP de casa + navegador real); el navegador del VPS no, ni con proxy ni con pantalla virtual. Falta el login de Arturo
- [[keywords-tiktok-shop-jp-hamaca-shop]] — **keywords de TikTok Shop JP (hamaca shop)**: cruce del autocompletado de Shop con los volúmenes de Creator Insights, la regla de uso (video = término de contenido, oferta = término de Shop) y un glosario de traducciones. Publicado en `lemonsushi.com/uploads/vps2/tiktok-shop-keywords/`
- [[nicho-frases-hamaca-azul]] — **research del nicho de frases/reflexiones (hamaca azul)**: 6 semillas japonesas buscadas en Creator Search Insights; los términos más grandes y qué ángulo usar (poemas de relación, 四字熟語 «palabras profundas», «刺さる»)
- [[nicho-totocha]] — **Totocha: español de México, sin contenido religioso** desde el 2026-12-04. Inventario de carruseles, incluidos C18, C20, C22 y C24, y research histórico.
- [[relaciones-tomas-grabaciones]] — **registro de consulta**: qué grabación es cada toma y cómo quedó renombrada en el NAS, caso por caso, con los bytes de verificación (`27_creatine-coffee_mx`: 7 tomas `01A`–`07A`; `28_gel-ducha_mx`: 4 archivos `01A`, `02A`, `03A`, `05A` y la transición absorbida en la 3). Incluye las correcciones de Arturo y cómo llenarlo para un caso nuevo.
- [[desmenuzado-recordings]] — runbook para dejar las **grabaciones crudas** de un caso nombradas con el **número de toma** del desmenuzado (`01A.mp4`, `02A.mp4`, …): leer el plan de `Recordings por intervalo`, traerlas del NAS, **emparejar contra la referencia** (el orden de grabación **no** es confiable ✗ — en el `27` falló una), el pitfall de las **4K verticales con bandera de rotación** (ffmpeg escala antes de rotar y devuelve un recorte ✗ → gif con PIL desde cuadros), la **página de comparación** en el FTP para que Arturo confirme, y el **renombrado verificado por tamaño** con `tools/nas/rename.py`.
- [[desmenuzado-carrusel]] — **runbook reutilizable** para los carruseles de **hamaca azul**: desmenuzar un carrusel ajeno (ficha técnica medida, slide por slide con rol + JP + ES, arco) y **recrearlo con texto y fondo propios** (pipeline paso a paso, especificación de diseño, fondos B/N generados con IA y guardados para reusar, costo y pitfalls); **separado** del desmenuzado de video. Primer caso: frases de Adler (10 slides).
- [[tareas-diarias-ttchop]] — rutina diaria del proyecto TikTok Shop: Request Samples de Asu/Sora/Taku, grabar 3 videos, editar 3 videos, 1 video para cuenta nueva; checklist publicado en el hosting
- [[acceso-ftps-lemon-sushi]] — FTPS verificado al hosting; raíz /public_html/uploads/vps2, subcarpetas obligatorias, URL base y límites de privacidad pública
- [[dashboards-hosting]] — Dashboard Central (5 grupos, único índice de desmenuzados), estudio integrado (Asu/Sora/Taku), estudios por creador y mapas; generadores y reglas
- [[acceso-nas-polaris]] — orden de acceso: SMB directo VPS→NAS primero; 5 MP4s y 3 PNGs escritos y verificados con hash de vuelta; Windows por IP/FQDN si se necesita; wrapper corto histórico conservado
- [[acceso-remoto-pumadeskasus]] — alternativa Windows: SSH por Tailscale, encendido/apagado y PowerShell a Polaris/P: con pumassh; mantiene historial y límites, no habilita acceso nativo global
- [[diagnostico-espacio-disco-vps]] — auditoría de solo lectura del disco: 96 % usado; Docker (~48 GB), caché npm (11 GB) y logs de contenedores sin rotación; 35–45 GB liberables, limpieza pendiente de autorización
- [[estandar-thumbnail-video]] — **estándar fijo de portada/thumbnail**: 1080×1920, último fotograma, ≤2 líneas JP, KeinannMaruPOPjp Regular 400, fontSize 80 / lineHeight 1.15 / #ffffff + contorno #101010 (6), texto **siempre centrado (x=540) con centro del bloque en y=378** (19.7 %) vía `endCard` prop-driven; incluye las mediciones reales de `17_carpet` y `18_shaver` (se quedan como están, Arturo 2026-11-19) y la verificación de que **19 y 20 sí cumplen**; desde el **2026-11-23** añade la trampa del **último cuadro en negro** (el `endCard` puede quedar vacío, también en el render de Arturo), cómo **recomponer** una portada a mano con **KeinannMaruPOPjp** (no el *fallback* Noto: rompe el formato) y **la portada de una variación** (otro cuadro y otro texto)
- [[estudio-creadores-fuentes-datos]] — inventario del estudio de creadores (Asu, Sora y desde 2026-11-24 Taku): 43+19 videos y transcripciones en el NAS, reportes publicados, historial de 11 versiones del estudio y dónde vive cada medición
- [[montaje-video-en-pc]] — montar con `collage_builder` en la PC: causa real (CIFS del VPS a ~0,12 MB/s por 243 ms de latencia), comparación medida **10.4 s vs 213 s** para la misma receta, montador adaptado a Windows, requisitos que ya existen en la máquina y las trampas resueltas
- [[recrear-video-creadores-edits]] — runbook de recreación: japonés por defecto, transcripción, shotlist HTML/GIF, TTS, montaje y overlays. §7: sincronización con la voz y checklist **una edición, varios productos (A/B/C)**, verificada con `23_shavers` C. §8: variaciones y manifiestos reproducibles. **⚠️ 123 KB — NO leer completo: por tramos con `offset` (índice: `operations/recrear-video-creadores-edits.indice.md`).**
- [[video-traduccion]] — **tipo de video**: grabación propia hablada (skit, una o varias tomas completas) doblada al idioma del canal **línea por línea**, encajada en la ventana de habla medida de su audio y con **una voz por personaje** (caso 50). Distinto de recrear a un creador y del video de producto.
- [[transcripcion-curso-gerardo-santiago]] — **curso completo transcrito (45 archivos) y REPORTE DE ESTUDIO publicado** (ranking de los 62 archivos con tiers, ruta por fases y evaluación): transcripción NAS→TXT, hashes, reanudación, límites del STT e historial del pipeline
- [[transcripcion-dus-davis]] — **130 transcripciones, reporte de estudio y guía práctica separados**: guía de 8 etapas con plantillas copiables, decisiones, riesgos y límites Japón; 298 citas literales (170 distintas), cobertura 130/130 y copias hosting/local/NAS verificadas. Conserva el reporte anterior y el pipeline GPU.
- [[transcripcion-ai-learning]] — **transcripción de los 10 tutoriales de `P:\AI\video\Learning\10_video_tutorials`** (los 10 «Gates» de un flujo de video con IA): corre en la PC con GPU, salida plana en `AI\video\Learning\transcripts\`, 10/10 en 62,7 s, idioma auto-detectado; **y la guía práctica de los 10 Gates publicada** (manual → HTML mobile-first con pasos, plantillas copiables, 155 citas literales comprobadas, prompts maestros íntegros; hosting + NAS + local)
- [[guia-the-pipeline]] — **guía práctica de «The Pipeline» (10 gates de animación con IA)**: el manual de DYYHOANG extraído del PDF (39 pp) + las 10 transcripciones, convertidos en pasos, plantillas copiables, checklists de salida y los tres prompts maestros íntegros; publicada y con la evidencia verificada (155/155 citas literales)
- [[transcripcion-gpu-pumadeskasus]] — runbook: transcribir en la PC con GPU leyendo el NAS por SMB; las tres trampas (parche spnego/ntlm, credenciales multilínea por stdin, mapeo imposible por SSH) y por qué el VPS muere con audio largo
- [[separar-videos-nas-por-cortes]] — FFmpeg y revisión visual para segmentar Juice/EllisWhite, cuatro partes iguales y QA de entrega al NAS; entregas Tagilas/Shampoo registradas en log.md el 2026-10-27
- [[ttchop-carousel-creation]] — runbook: Kie.ai local, composición de carruseles, créditos, autenticación y QA
- [[ttchop3-generar-imagenes-carrusel]] — **generar las imágenes de un carrusel de ttchop3 con IA**: la API de nano-banana-2 con las imágenes de identidad del canal y la referencia como plantilla de layout y tipografía, el prompt que funcionó, los costos reales por resolución, y **los errores a no repetir**
- [[ttchop-popup-book-commercial]] — comercial Enchenal con Lemo-Opuscar/Three.js: cuento continuo, poses Kie en una generación, voz japonesa a 1.5×, storyboard, cámara sutil y reconstrucción de la entrega final `v3_fixed`
- [[ttchop-vox-collage-commercial]] — build VOX Enchenal separado del Book: HyperFrames, ocho escenas, Announcer JP, variación de imágenes Kie aprobadas y reproducción offline de `vox_shaver_full_announcer_images_v2.mp4`
- [[ttchop-neon-tubes-webgl]] — Neon Tubes original WebGL2: prueba, render reanudable en dos VPS, Saori JP a 1.25×, subtítulos sin cambiar el audio y archivos verificados para retomar.
- [[ttchop-video-paths]] — **punto de entrada**: las vías para hacer un video y sus reglas compartidas, incluido **japonés como idioma de salida predeterminado**; incluye herramientas, cuándo usar cada flujo y dónde montar (VPS por CIFS o PC ~20× más rápida).
- [[planes-de-video-nuevos]] — runbook para planear un video aún no filmado: shot list HTML, imágenes IA y animatic; **japonés por defecto** para voz/guion, salvo que Arturo pida otro idioma; estructura/tiempos de desmenuzados y guion propio basado en Asu.
- [[hooks-para-inicio-de-video]] — runbook: **cómo usar un clip de hook al inicio** (visual + texto + VO apuntando a la misma idea), las ventanas y umbrales de retención, el dato de 43 videos de Shop (los ganadores abren con una persona/momento/resultado, no con el producto), las dos trampas (promesa que el producto no paga y **derechos de clips de terceros**), la plantilla de tiempos 0–3 s, el mapeo de los **12 hooks de referencia** de la biblioteca (no publicables), el **shot list de 12 estilos propios** para grabar en una sesión y la **matriz de 3 variantes** (dolor / curiosidad / resultado) para A/B; **§10 el empalme (prepend)** con la receta y las trampas medidas (audio en una sola pasada de filtro con `adelay` exacto, y el offset medido por **mínimo del RMS de la diferencia**)
- [[ttchop-video-generation]] — runbook: flujos UI/collage y traducción manual `ttchop-server` → FilmCraft con 3 pistas por defecto; distingue el default automático regional del Producer del japonés predeterminado para videos pedidos por Arturo; Producer no usa FilmCraft
- [[ttchop-raw-asset-manual-edit]] — edición Producer-style sin catálogo; casos Juice Discount/ELLISS y Ellis if01; tres overlays nuevos, clips IF01 01–03 y montaje continuo 01–02–03 con instrumental aprobado actualizados en Polaris
- [[ttchop-filmcraft-video-tests]] — runbook FilmCraft (flujo local-first autorizado en `D:\staging`, transferencia a Polaris, relink/export/QA) y estado por caso: MAGINA Tagiras completado; Ellis if01 portable copiado y hash-verificado en Polaris, con reapertura GUI pendiente; **02_blanket** reconstruido desde el recetario de `collage_builder` (799 frames, 1080×1920 a 30 fps, sin medios offline) con **overlays de texto nativos dentro de FilmCraft**, **layout escalonado en 3 pistas** y el **portable relinkeado a `P:` y validado en la GUI**; **`19_dualshaver`** y **`20_dualshaver`** reconstruidos en `filmcraft-20261119` (proyecto local + portable a `P:`) con 3 pitfalls nuevos; no mezclar proyectos entre productos
- [[ttchop-music-generation]] — runbook: canto manual con ElevenLabs Music, montaje vía `audioBase64`, QA de duración y límites de publicación
- [[traduccion-video-pumasvoice-sincronizada]] — traducir ES→JA con TTS PumaVoice, alinear inicio/fin de voz mediante atempo/adelay, conservar imagen y medir créditos reales; no lip-sync
- [[voz-personaje-kie]] — voz **Charon** con Gemini TTS en kie.ai: receta exacta (`createTask` + sondeo + descarga), el `style` aprobado, jerarquía de voces (Charon → Announcer/Jessica/PumaVoice01) y reglas de gasto
- [[entrega-de-videos-telegram]] — por qué a veces «no llega el video»: el tag `MEDIA:` puede no llegar al texto despachado; entrega verificable por `sendVideo` de la Bot API (`scripts/tg_send_video.py`), logs del gateway **por perfil** y formato ligero para el chat
- [[tiktok-captcha-regla]] — captcha de TikTok: es señal de peligro, detener todo y avisar a Arturo ya
- [[ttchop-content-marco-y-reglas]] — **marco y reglas fijas de content-ops** (movidas del skill `ttchop-content-ops`): alcance «continúa» ≠ «siguiente», **publicar no es trabajo del agente**, **el chat con Arturo es siempre en español**, When to Use, Product-video edit constraints y Verification
- [[ttchop-content-detalle-operativo]] — **detalle operativo de content-ops** (movido del skill `ttchop-content-ops`): video/imagen con IA (kie.ai), overlays fieles a la referencia, motion graphics, varios videos/carpetas del NAS, cierre y thumbnail, describir un shot, clasificación de encargos, Pitfalls, documentar una entrega, publicar páginas/FTP, scripts del caso y carrusel IA local
- [[crons-sin-llm]] — pasos fijos fuera del agente: `check-telegram.sh` arreglado (reutiliza la sesión tmux) y propuesta de cron `no_agent` para el reporte diario de Kalodata (a OK de Arturo)
- [[ttchop3-pasos-sin-llm]] — **pasos deterministas sin LLM (scripts, no agente)**: marcar la tarea de un canal (`tasks-mark.mjs`), subir las grabaciones de un caso del NAS al módulo 5 (`module5-recordings.mjs`, incluye multiproducto A/B/C → `tag`) y bajar los videos del top de Kalodata y mandarlos (`kalodata-videos.sh`); el uso, el modo dry-run, los pitfalls (NAS lento por CIFS, el `<video>` del banner promocional, el endpoint de token muerto) y la primera corrida real a OK
- [[ttchop3-variar-producto]] — **variar una publicación por producto (caso multiproducto)**: un caso con `multiproduct: true` trae las series A/B/C (tres productos) y da hasta tres videos; **checklist completo** — duplicar y cambiar la serie (5/7) → producto (6) → guion (8, solo las líneas con claims del anterior) → voz (9, regenerar solo esas líneas y cuadrarlas con `atempo`) → rótulos (11, captions y tiempos) → **thumbnail nuevo** en el último cuadro (12) → montaje (13/14) → copy (15); los 3 scripts (`tot3_variar_producto`, `tot3_cambiar_producto`, `tot3_registrar_montaje`) con dry-run y los pitfalls (token vencido, el `dec` del mapa de campos, 412 del preview, PyAV en faster-whisper, `-shortest` que corta la portada)
- [[ttchop3-variacion-reordenamiento]] — **variación de reordenamiento** (nombre acordado con Arturo): mismo material, **guion nuevo + orden nuevo**, **shot 1 intacto**; el procedimiento (validar el mapeo contra el video final, ajustar la voz por línea con `atempo`, armar el base reordenando segmentos, retimar rótulos, limpiar metadata) y dos ejemplos — **41B** (completo) y **38B** (montado y renderizado pero **sin registrar ni entregar**, con el **bloqueo del repo `ttchop3` vacío** desde el 2026-12-13)
- [[ttchop3-variaciones-pendientes]] — **variaciones multiproducto: qué está hecho y qué falta** (estado del 2026-12-17): los 4 casos (33, 36, 40, 42), qué series A/B/C existen en cada uno, y las **2 variaciones pendientes que ya tienen el material subido** — **40 B** (ボディシェーバー VIO; sin regrabar voz) y **42 C** (多機能トリマー; sí hay que reescribir las líneas de números y regenerar voz); incluye la regla de Arturo **«no comiences con variaciones que no te pida»** y el malentendido del `name` vs el `title` del post
- [[posturl-tiktok-ttchop3]] — **postUrl del PROPIO post → publicación de ttchop3**: el problema (ttchop3 guarda el link de referencia, `metrics` vacío), `tiktok-driver post-url <fila>` (cuadrícula del celular → Share → Copy link → URL canónica), el escritor `ttchop3/scripts/posturl-set.mjs` (PATCH de solo `postUrl`, dry-run por defecto, guarda el valor anterior), pitfalls y el **estado: extracción verificada; escritura de los 3 pendiente de que Arturo confirme el emparejamiento**
- [[clipping-campana-01-tastebuds]] — **campaña 01 de clipping (Tastebuds / MrBeast · Vyro)**: etiquetar `@tastebuds`, sin stories, sin boostear, FTC con `#AD`, likes y comentarios abiertos, solo videos/Shorts/Reels, 5,000 views por post para cobrar (tope $1,000) y reparto del presupuesto al final; el brief completo vive en el NAS (`Clipping\Aato\01\REGLAS-campana-01.md`)
- [[clipping-herramientas]] — **qué repos usar para clipear (estudio del 2026-12-17, verificado)**: ClipsAI está **abandonado**; el ranking de 10 candidatos (autoclip / openshorts / FunClip / PeakCut…), qué hace cada uno (¿elige momentos? ¿9:16 con seguimiento? ¿subtítulos? ¿CLI/MCP?), el matiz de la licencia de SupoClip y lo que el padre comprobó contra la API de GitHub
- [[video-vertical-zonas-seguras]] — **dónde poner título, subtítulos y overlays en video vertical 1080×1920**: la regla única (15 % arriba = 288 px / 35 % abajo / 11 % a los lados, rail derecho de 300 px bajo y 840; 42 % abajo con ancla de Shop), la tabla por plataforma (TikTok 240/660/120 · Reels 269/672/65 · Shorts 192/480/108 y la plantilla estricta 288/672/48/192), qué corrige de la regla vieja 18/15/10 y qué cifras circulan y NO se deben usar
- [[clipping-campana-02-beastgames3]] — **campaña 02 de clipping (Beast Games 3 · Episode 3 · Vyro)**: estado **LIVE**; hashtag obligatorio `#beastgames3` + `#mrbeastpartner`, **$0.75 CPM por vista** (5,000 views mínimo, tope $1,000), sin collab ni etiquetar cuentas, sin stories, mínimo 10 s, TikTok/Shorts/Reels y feed de IG; material en el NAS (proxy 1080p; **cinemascope**: hay que quitar las bandas negras) y el **clip 02 hecho y registrado en ttchop3**

## Repositorio
- [[cacho]] — wiki versionada: aplicar documentación y código pedidos directamente en main; preservar autorización separada para producción/infra

## Datos crudos
- [[zonas-seguras-vertical-2026-12-18]] — reporte crudo del agente research sobre zonas seguras en video vertical 1080×1920 (tablas por plataforma, reglas, fuentes y lo que no pudo verificar); el resumen curado va en [[video-vertical-zonas-seguras]]
- [[clipping-repos-2026-12-17]] — **reporte crudo del agente research** sobre repos de clipping (estilo ClipsAI): ranking, notas de compatibilidad con el caso (SRT ya hecho, inglés/japonés, sin GPU), tabla de datos de la API de GitHub y todas las fuentes; el resumen curado va en [[clipping-herramientas]]
- [[creator-search-insights-2026-11-26]] — datos crudos: Creator Search Insights, captura del 2026-11-26
- [[creator-search-insights-2026-11-26-videos-suggested]] — datos crudos: videos sugeridos por Creator Search Insights (2026-11-26)
- [[creator-search-insights-2026-12-02-suggested-content-gap]] — datos crudos: huecos de contenido sugeridos (2026-12-02)
- [[creator-search-insights-hamaca-azul-2026-12-02]] — datos crudos: Creator Search Insights de la cuenta hamaca.azul (2026-12-02)
- [[creator-search-insights-hamaca-azul-semillas-2026-12-02]] — datos crudos: semillas de busqueda de hamaca.azul (2026-12-02)
- [[creator-search-insights-hamaca-shop-volumenes-2026-12-02]] — datos crudos: volumenes de busqueda de hamaca shop (2026-12-02)
- [[creator-search-insights-totocha-2026-11-27]] — datos crudos: Creator Search Insights de la cuenta totocha (2026-11-27)
- [[tiktok-shop-jp-keywords-hamaca-shop-2026-12-02]] — datos crudos: palabras clave de TikTok Shop JP para hamaca shop (2026-12-02)
- [[totocha-solo-espanol-2026-11-27]] — datos crudos: contenido solo en espanol para totocha (2026-11-27)
- [[tiktok-shop-terminos-2026-12-16]] — datos crudos: términos y políticas del seller de TikTok Shop JP (12 documentos, captura 2026-12-16, con versión y hash de cada uno)

## Concepts

## Comparisons

## Queries
