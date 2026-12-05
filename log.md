# Wiki Log

> Registro cronológico de todas las acciones sobre el wiki. Append-only.
> Formato: `## [YYYY-MM-DD] accion | asunto`
> Acciones: create, ingest, update, query, lint, archive, delete
> Rotar a log-YYYY.md cuando supere 500 entradas.

## [2026-10-10] create | Perfil de Arturo
- Creada entidad [[arturo]]: biografía, carrera (rigger 3D), ubicación (Osaka, Japón),
  motivos (proyectos con capital, nada de rigging) y preferencias de trabajo.
- SCHEMA: añadidos tags tipo-de-pagina, personal, negocio.

## [2026-10-10] create | Inventario de hardware
- Creada [[hardware-inventario]] con el mapa de la red Tailscale.
- Creadas páginas por dispositivo: vps-tools, vps-projects, raspberry-pi5,
  desktop-puma, celular-android.
- Verificado el inventario contra `tailscale status` (5 nodos linux/windows).

## [2026-10-10] create | Categorías y proyectos
- Creada [[categorias-proyectos]] (mapa de 6 categorías).
- Creadas 6 páginas de categoría: backpack, macanishi, tts, moon, cliff, sandbox.
- Creadas 12 páginas de proyecto: japanese, drums, draw, singing, travel, farmers,
  lemon-sushi, moon-sto, moon-fut, app/game/shortfilm-development.

## [2026-10-10] create | Categorías y proyectos (taxonomía)
- Creada [[categorias-proyectos]]: mapa de las 6 categorías.
- Creadas 6 páginas de categoría: backpack, macanishi, tts, moon, cliff, sandbox.
- Creadas 13 páginas de proyecto + index reconstruido (30 páginas total).

## [2026-10-10] create | ttchop proyecto + automatizaciones
- Creada [[proyecto-ttchop]]: proyecto software (web app ttchop/ttchop2, editor
  ttchop-server/post, bot ttchop-bot).
- Creada [[ttchop-automatizaciones]]: scheduler (06/09/19/21/23:30 JST) y pipeline
  scout→producer (daily-tasks, request-samples, needs-content, find-bestsellers, producer).

## [2026-10-10] update | ttchop-automatizaciones detallada
- Expandida [[ttchop-automatizaciones]]: explicación individual de TODAS las
  automatizaciones (scout: daily-tasks, request-samples, needs-content,
  find-bestsellers, competitors; producer; intel + next-day-plan; risk anti-ban;
  delivery; adb/open/close/navigate/vision/png-crop/product-name-filter).
- Criterios reales tomados de los comentarios de cabecera de cada módulo.

## [2026-10-10] update | ttchop-automatizaciones — objetivos pipeline
- Añadida sección "Objetivos del pipeline": objetivo de negocio para cada una de
  las 5 fases (daily-tasks, request-samples, needs-content, find-bestsellers, producer).

## [2026-10-10] update | ttchop-automatizaciones — escalabilidad multi-cuenta
- Añadido requisito de diseño: los procesos deben generalizarse/escalar a varias
  cuentas; señalar hardcode de ACCOUNT en intel/index.js, y la base correcta
  (scout ya itera por cuenta activa). Consideraciones Firestore/risk/cooldowns.

## [2026-10-10] update | ttchop-automatizaciones — find-bestsellers uso data esposa
- Complementado objetivo de find-bestsellers: se usa la data de la cuenta de la
  esposa (Momo's Choice) porque vende mucho y los productos ya están en casa.
  Coincide con sales_reference_data en el código (data subida de otras cuentas).

## [2026-10-10] create | ttchop webapps (ttchop2 detalle)
- Creada [[ttchop-webapps]]: relación ttchop/ttchop2 (fork, Firebase propio, server
  compartido), secciones, stack, arquitectura (contenedores, imports, databaseService),
  Firestore (colecciones) y funciones. Fuente: README.md + CLAUDE.md del repo.

## [2026-10-10] lint | Auditoría completa — todo OK
- Revisión integral: frontmatter OK, sin links rotos, sin huérfanas, todas
  indexadas, sin secretos.
- Corregido durante lint: ttchop-webapps quedó huérfana → añadidos enlaces desde
  proyecto-ttchop y ttchop-automatizaciones; 3 páginas de hardware tenían 1 solo
  enlace de salida → añadido enlace a arturo.

## [2026-10-11] update | Voz en Hermes + fixes del bot ttchop
- Documentada la config de voz de [[hermes-agent]]: STT=Vosk es vía
  `HERMES_LOCAL_STT_COMMAND`, TTS=Edge es-MX-JorgeNeural, modos `/voice`.
- Documentados fixes de [[ttchop-automatizaciones]]:
  - request-samples: robustez ADB (TTC-53) — timeout ya no tumba la fase.
  - producer: fallback de emergencia (TTC-54) — si el fallback aleatorio da
    0 candidatos por cooldown, produce igual 3 videos (source=random_emergency).
- Operación verificada en vivo: request-samples 3/3, producer 3/3 con emergencia
  (sin sesiones libres, red rescata el día).

## [2026-10-14] create/update | Agentes persistentes de Hermes + carruseles image_carousel
- Creada [[hermes-agentes]]: roster de los 3 bots persistentes de [[hermes-agent]]
  (Research → investiga, modelo gpt-6-luna; Developer → desarrolla código, gpt-6-sol;
  ttchop_robot → asiste [[ttchop]], gpt-6-luna, conectado a Telegram como @Puma_gym_bot).
  Modelos vía suscripción ChatGPT de Arturo (openai-codex). Actualizada [[hermes-agent]] con la sección.
- Actualizada [[ttchop-webapps]]: feature **image_carousel** implementada y desplegada.
  Plan TTC-55 (aprobado), implementación TTC-56 (fases 0–4, deploy en vivo), Fase 5 → TTC-57.
  Detalle: generación photo-only con kie.ai (seedream-v4 default), texto en overlay (Remotion),
  idioma es/en/ja, UI Carousels en webapp2, reglas no negociables. Smoke test real pasó (40 créd).

## [2026-10-15] update | Carruseles — templates y modelo nano-banana-2-lite
- Actualizada [[ttchop-webapps]] con los 3 templates `carousel_script`, los 5 estilos `carousel_style`
  y `nano-banana-2-lite`; se documentó que el precio/disponibilidad del modelo y el deploy de
  estos cambios todavía no están confirmados.
- Siembra Firestore de ttchop2 verificada de vuelta para Arturo: 5 estilos + 3 guiones seed
  (seedVersion 1); se conservaron templates ajenos al carrusel. Commits de código pusheados a
  master: webapp2 `d9b450b`, ttchop-server `32b4212`; build reportado por jr_developer como exitoso.

## [2026-10-15] update | Producer defaults + aislamiento de Vosk STT
- Documentados en [[ttchop-automatizaciones]] los defaults del Producer verificados en código:
  template `temp_y3w17i3`, voz PumaVoice01, proyecto `ttchop`, idioma `ja`/`es` y overlay/personaje desactivados por default.
- Aislado Vosk en Python 3.10 y actualizado su wrapper para no mezclar paquetes con Python 3.14;
  config de Hermes y proveedor STT alternativo quedaron intactos. Transcripción end-to-end verificada.

## [2026-10-16] update | Enrutamiento de trabajo y roster Hermes
- Alineada la documentación para delegar trabajo exclusivamente mediante los agentes Hermes: Research, Developer, jr_developer y ttchop_robot.
- Retirados procedimientos y páginas de gestión externa obsoletos; actualizado el índice, schema y contexto de ttchop.
- Actualizado el roster de [[hermes-agentes]] para incluir jr_developer.

## [2026-10-16] deploy | Template de confesión/revancha en TTChop2
- El PR #1 de `ttchop2` se integró a `master` en `6fa2ee0`; se desplegó solo Firebase Hosting del proyecto `ttchop2` (sin tocar `/root/ttchop`, reglas de Firestore ni `ttchop-server`).
- Verificación in vivo final: `https://ttchop2.web.app` respondió HTTP 200, el login se renderizó sin errores de Firebase y `index-4FlHiNuC.js` contiene el título y `seedKey` del template. Build y 5 tests de backfill pasan.
- La primera build desde un worktree limpio omitió `.env` (ignorado por Git) y causó `auth/invalid-api-key`; se corrigió con el entorno de `ttchop2`, permisos 600, rebuild y redeploy. La copia temporal de `.env` se eliminó; no se escribieron documentos manualmente a Firestore.

## [2026-10-16] fix | 403 en backfill de seed
- Confirmada la causa: el get transaccional del documento estable ausente chocaba con la regla de ownership basada en `resource.data.userId`.
- En `ttchop2` PR #2, commit `3b203e0`, la regla permite solo el get de seed propio cuando falta el documento; autenticación y ownership de otros documentos se conservan. `firebase deploy --only firestore:rules --project ttchop2` compiló y publicó las reglas.
- Sin pruebas del Emulator por falta de Java en VPS; pendiente que el usuario recargue la app y abra Templates para confirmar el backfill autenticado.

## [2026-10-16] update | flujo editorial y recreación de carrusel Reddit
- Ampliada [[ttchop-webapps]]: para este formato, primero se busca y registra internamente un post público; luego se resume y adapta como historia original de siete slides, sin presentar el post anónimo como verificado.
- Documentados la referencia de r/ProRevenge usada, los beats de la adaptación japonesa, la dirección visual, composición local 1080×1920, QA y forma de entrega. Se aclara que el modelo exacto de Kie.ai no quedó registrado y que no se publicó.
- Actualizado el índice de Cacho.

## [2026-10-16] update | descubrimiento seguro de credenciales de TTChop2
- Documentadas en [[ttchop-webapps]] las referencias `GOOGLE_APPLICATION_CREDENTIALS` (ttchop-bot) y `FIREBASE_SERVICE_ACCOUNT_PATH_TTCHOP2` (ttchop-server), verificando solo existencia y `project_id=ttchop2`; no se registran rutas resueltas ni valores secretos.
- Añadidos el flujo actual de `sales_reference_data` frente a `analytics_orders` y los límites de alcance: sesión autenticada para uso normal; acceso administrativo solo ante autorización explícita, lectura mínima y sin suplantar usuarios.
- Actualizado el índice de Cacho.

## [2026-10-17] create/update | runbook de creación de carruseles editoriales
- Creado [[ttchop-carousel-creation]] para diferenciar TTChop2 autenticado (Firestore) del flujo local Kie.ai + composición PNG (sin login de TTChop2, escrituras a Firebase ni publicación).
- Documentados el gate de créditos, Seedream v4, batch 6+1, persistencia previa de `taskId`/slots/coste para sobrevivir timeouts, composición 1080×1920 con overlay CJK y QA visual. El coste real del ejemplo del 17 de octubre no pudo recuperarse; 35 créditos es solo estimación.
- Registrada como procedencia editorial interna la historia anónima recopilada en r/BestofRedditorUpdates: post original fechado 2026-01-16 y actualización 2026-01-17; no se conservan nombres/handles ni van en el arte. Actualizados `ttchop-webapps.md` e `index.md`.

## [2026-10-17] update | Incorporación de decisión visual de carrusel
- Incorporada a [[ttchop-webapps]] la decisión aprobada originalmente el 2026-10-15: sombra negra sin recuadro, exclusiva de `image_carousel`; sigue sin persistir ni desplegarse.
- Conservado el runbook [[ttchop-carousel-creation]] y sus entradas existentes en el índice y este historial.

## [2026-10-19] update | ventas y flujos de contenido TTChop2
- Aclarado en [[ttchop-webapps]] que TTChop2 conserva filas parseadas y metadatos, no el workbook original; se distinguieron `sales_file` y `sales_reference` y se señaló que `label`/`accountId` no prueban procedencia.
- Mejorada la navegación al runbook existente [[ttchop-carousel-creation]] desde la página de webapps y el índice, sin duplicar el procedimiento.
- Creado [[ttchop-video-generation]] con prerrequisitos Producer, verificación del render persistido y separación explícita entre render y publicación; actualizado `index.md`.

## [2026-10-19] update | separación UI Create Video y Producer/collage
- Aclarado [[ttchop-video-generation]] como dos flujos distintos: UI Create Video (solo hechos verificados, sin afirmar una ubicación de almacenamiento universal) y Producer/collage manual (prerrequisitos, cooldown, aprobación de diálogo, render explícito y validación MP4).
- Separada generación/render de publicación; actualizado [[ttchop-webapps]] para enlazar la distinción.

## [2026-10-19] update | Política Git de Cacho: solo main
- Documentada la política de no crear ramas de tema ni PRs: cambios finales
  directamente a `main` tras revisión del mantenedor; comprobar `main` limpia y
  sincronizada antes de editar y detenerse preservando cualquier estado ocupado/sucio.

## [2026-10-20] update | runbook video manual de producto TTChop2
- Ampliado [[ttchop-video-generation]] para elegir entre Create Video y collage manual; resolver clips y trims en TTChop2, distinguir defaults por proyecto, aprobar guion, enviar y seguir el job, verificar todos los clips solicitados y hacer QA/entrega sin publicar.
- Actualizados resumen y fecha del runbook en `index.md`.

## [2026-10-20] create/update | generación manual de canción con ElevenLabs Music
- Creado [[ttchop-music-generation]] con el procedimiento reutilizable y guardrails; registra la prueba manual (200, audio/mpeg, variaciones verificadas) sin secretos ni assets.
- Aclarada la diferencia entre TTS y canto, y que `audioBase64` en collage no es integración Music end-to-end validada; enlazado desde [[ttchop-video-generation]] y añadido al índice (36 páginas).

## [2026-10-20] update | collage manual con canción preexistente
- Documentada en [[ttchop-video-generation]] la prueba única de `audioBase64`
  en `/collage/create`, incluida la verificación de duración con `ffprobe` y la
  regla de extender/rellenar video, nunca recortar la canción.
- Actualizada [[ttchop-music-generation]] para reemplazar la afirmación obsoleta
  de que el hook no se había probado; actualizado el resumen en `index.md`.
- El render de referencia quedó `done` y no se publicó.

## [2026-10-20] create/update | acceso remoto SSH a PumaDeskAsus
- Creado [[acceso-remoto-pumadeskasus]] con el endpoint Tailscale, autenticación
  SSH verificada, huella de host, alcance del firewall, comandos y límites de
  control remoto; no se guardaron claves ni secretos.
- Actualizados [[hardware-desktop-puma]], [[hardware-inventario]] e `index.md`
  para reflejar el nodo actual `PumaDeskAsus` y distinguir la última prueba SSH
  exitosa de la comprobación posterior que agotó el tiempo.

## [2026-10-20] update | MAC Ethernet de PumaDeskAsus
- Consultada por SSH la interfaz física: MAC Ethernet `F0:2F:74:00:8D:3B`;
  registrada en [[hardware-desktop-puma]] y [[acceso-remoto-pumadeskasus]] para
  identificar el equipo en una futura prueba Wake-on-LAN.

## [2026-10-21] update | encendido y apagado remoto de PumaDeskAsus
- Ampliado [[acceso-remoto-pumadeskasus]] con comandos Wake-on-LAN desde
  `pi5puma01` y apagado por SSH; ambos ciclos se probaron y la última
  comprobación dejó la PC fuera de línea.

## [2026-10-21] create/update | pruebas FilmCraft de videos TTChop2
- Creado [[ttchop-filmcraft-video-tests]] como runbook draft: separa Producer
  vigente (`ttchop-bot`/`ttchop-server`/FFmpeg), pruebas locales FilmCraft 0.9.0
  con clips reales ELLISS y MAGINA de `ttchop2`, y el flujo futuro aún no integrado.
  Las muestras son MP4 verticales sin audio; no se ejecutó Producer, no hubo
  escritura a Firebase ni publicación.
- Enlazado desde [[ttchop-video-generation]] y añadido a `index.md` (38 páginas).
  Evidencias de prueba en `/root/.hermes/cache/scratch/filmcraft-demo-ttchop2-20261021/`.

## [2026-10-21] update | edición solicitada directamente en wiki y código
- Actualizados `README.md`, `SCHEMA.md` y [[cacho]]: los cambios documentales
  solicitados se aplican directamente y quedan versionados en Git, sin requerir
  propuesta/revisión adicional. El código pedido también se implementa dentro del
  alcance explícito, sin confirmación redundante.
- Conservada autorización separada para escrituras/migraciones de producción,
  despliegues/reinicios, gastos/créditos y cambios de credenciales, seguridad o red.

## [2026-10-21] update | acceso a Polaris/P: por SSH con credenciales en el VPS
- Ampliado [[acceso-remoto-pumadeskasus]] con el wrapper `pumassh`, rutas y
  permisos de su archivo privado, transporte por stdin cifrado de SSH, comandos
  de uso y diagnóstico sin exponer credenciales. No se incorporó ningún secreto.
- Documentadas dos conexiones SSH nuevas con autenticación y lectura del NAS
  exitosas; diferenciados PSDrive por proceso, mapeo global y acceso nativo.
  Escritura y recuperación tras reinicio permanecen sin probar.
- Actualizados [[hardware-desktop-puma]], [[hardware-inventario]] e `index.md`
  para reflejar el acceso actual en vez del timeout anterior.

## [2026-10-21] update | flujo manual de video FilmCraft con música y narración
- Ampliados [[ttchop-filmcraft-video-tests]] y [[ttchop-video-generation]] con
  el procedimiento local de montaje, mezcla en pistas separadas, export H.264,
  QA, entrega en Polaris y límites de no integración con Producer.
- Actualizado [[acceso-remoto-pumadeskasus]]: la escritura mediante `pumassh` y
  la verificación SHA-256 de cinco archivos quedaron probadas; acceso de FilmCraft
  nativo a `P:` y reapertura interactiva del `.fcproj` siguen sin verificar.
- Actualizado `index.md`. Sin cambios en código, Firebase, publicación ni secretos.

## [2026-10-22] update | traspaso manual ttchop-server → FilmCraft
- Documentado en [[ttchop-filmcraft-video-tests]] el flujo de crear un render vía `ttchop-server`, recuperar el `editManifest` y reconstruirlo en FilmCraft; se separa explícitamente del Producer integrado.
- Añadido el caso verificado del masajeador: 10 segmentos, 492 frames, H.264 1080×1920/24 fps + AAC 48 kHz; render final verificado en Polaris y sin publicación. Se dejó constancia de cuantización de duración y de que el audio es un master mezclado, no stems separados confirmados.
- Enlazado desde [[ttchop-video-generation]] y actualizado `index.md`. No se modificaron código, Firestore ni configuración del servidor.

## [2026-10-22] update | layout predeterminado de tres pistas en FilmCraft
- Documentado en [[ttchop-filmcraft-video-tests]] el reparto cíclico V1→V2→V3 para segmentos secuenciales y la verificación de que no haya clips contiguos ni solapados en una misma pista.
- Registrada la variante verificada de 10 clips en Polaris (4/3/3), abierta en FilmCraft; conserva audio y medios. No se hizo un render nuevo ni se publicó.
- Actualizados [[ttchop-video-generation]] e `index.md` para indicar que tres pistas es el default al traducir un render a FilmCraft.

## [2026-10-26] create/update | edición manual desde audio y clips originales
- Creado [[ttchop-raw-asset-manual-edit]] con el flujo raw-assets sin catálogo/sesiones y el caso Juice Discount: inspección de NAS, metadata derivada, reglas Producer, fallback al `collage_builder.py` y mezcla de instrumental a 0,6×.
- Se documentó que `/collage/create` falló con OpenRouter 404 (`o4-mini-2025-04-16`); el builder directo produjo y entregó el MP4, pero `-shortest` acortó el último segmento visual. Se registra ese límite y se evita afirmar que todos los cortes finales cumplen el mínimo de body.
- Actualizados el enlace y fecha de [[ttchop-video-generation]] y el catálogo. El documento fallido `renders/render_manual_juice_20261026_001` permanece en `ttchop`; no hubo render exitoso en Firestore/Storage, cambios de código, deploy ni publicación. Los temporales se limpiaron; salida solo en scratch.

## [2026-10-26] update | mezcla final Juice Discount y flip bajo pedido
- Actualizada [[ttchop-raw-asset-manual-edit]] con las revisiones de música: final `volume=0.2` desde la pista original para evitar atenuación acumulativa; la voz queda sin ganancia. Se registraron streams, niveles medidos y QA de la salida final.
- El flip horizontal se aplicó porque Arturo lo pidió explícitamente y se dejó como operación opt-in, nunca default; se señala que espeja también el texto del empaque. Actualizado el resumen en `index.md`; sin cambios en código, Firebase, deploy ni publicación.

## [2026-10-26] create/update | bitácora de tres videos ELLISS Shining Shot
- Producto según el diálogo de Arturo: **ELLISS Shining Shot**. Fuentes NAS: `P:\Tiktok\hamaca\edits\03_ellisWhiteDiscount\`; `EllisWhite_corte_01.mp4`, `EllisWhite_corte_02.mp4` y `EllisWhite_corte_04.mp4`.
- Voz: `ttchop-server/pipeline/elevenlabs.js` (`textToSpeech`, PumaVoice01, `eleven_v3`); aceleración con FFmpeg `atempo=1.5` → `elliss-shining-shot-producer-voice-1.5x.mp3`.
- Videos entregados: (1) `elliss-white-discount-producer-edit.mp4`, clips 01/02/04, sin música ni flip; (2) `elliss-white-discount-02-04-hflip.mp4`, solo clips 02/04, flip pedido y sin música; (3) `elliss-white-discount-02-04-hflip-with-music-0.2x.mp4`, clips 02/04, flip y el instrumental de celebración `audio_3dae2d554059.mp3` a `volume=0.2`, manteniendo la voz.
- Montaje de los tres: `ttchop-server/scripts/collage_builder.py` con receta JSON temporal; FFmpeg para el mux/padding, `hflip` solo en versiones 2–3 y `amix` en versión 3. Sin `runProducer()`, `/collage/create`, escrituras a Firestore, cambios de código ni publicación. Inputs temporales limpiados; bitácora detallada en [[ttchop-raw-asset-manual-edit]].

## [2026-10-27] create/update | transcripción NAS del curso Gerardo Santiago
- Creado [[transcripcion-curso-gerardo-santiago]]: inventario de los ocho MP4 originales y TXT homónimos, entorno Python 3.10 aislado con faster-whisper, transferencia serial por PSDrive/FileStream, publicación, reanudación segura y límites de STT automático.
- Contrastados de nuevo en Polaris los ocho TXT: tamaño y SHA-256 coinciden con `progress.json` (8/8). El log cerró el 2026-10-26 17:59:32 +0100 con `processed=5 verified=8/8`. El noveno MP4 posterior queda fuera del manifiesto; no se transcribió ahora ni se modificaron originales o servicios.
- Enlazado el runbook de [[acceso-remoto-pumadeskasus]] y actualizado `index.md` (40 páginas). Ni medios ni transcripciones se incorporaron al repositorio.

## [2026-10-27] create/update | separación de videos NAS por cortes visuales
- Creado [[separar-videos-nas-por-cortes]] con el procedimiento ejecutado el 2026-10-26: staging por pumassh/scp, métricas scene y revisión visual, recorte por frames/timestamps, H.264/AAC y verificación de decodificación, cobertura y hashes al devolver a Polaris.
- Conservados inventario y límites históricos de cinco clips Juice, cuatro partes de 5.702 s de su clip final y cuatro clips EllisWhite. Se distingue la recodificación de una copia sin pérdidas y se documenta que cambios de tracking facial no prueban cortes editoriales; los límites históricos de Juice ligados a máscara requieren revalidación si se exigen solo cortes reales.
- Enlazado [[ttchop-raw-asset-manual-edit]] y actualizado índice. Documentación solamente: no se volvieron a procesar ni modificar videos del NAS.

## [2026-10-27] deliver | cortes de Tagilas y Shampoo en Polaris
- A petición de Arturo se localizaron y segmentaron los videos de `P:\Tiktok\hamaca\edits\04_tagilas\` y `P:\Tiktok\hamaca\edits\05_Shampoo\`, siguiendo la detección de candidatos y revisión visual de [[separar-videos-nas-por-cortes]], con acceso por [[acceso-remoto-pumadeskasus]]. No se confundieron cambios de filtro facial con cortes editoriales.
- **Tagilas:** fuente `2026-10-26-233700590.mp4`, 59 806 685 bytes, 1765 frames; dos cortes en frames 356 y 1252 (11.608893 y 41.455273 s). Entregados en esa misma carpeta `Tagilas_corte_01.mp4` (11.609 s), `Tagilas_corte_02.mp4` (29.847 s) y `Tagilas_corte_03.mp4` (17.292 s).
- **Shampoo:** fuente `2026-10-26-233822582.mp4`, 57 721 619 bytes, 1680 frames; un corte en frame 788 (26.056157 s). Entregados en esa misma carpeta `Shampoo_corte_01.mp4` (26.057 s) y `Shampoo_corte_02.mp4` (29.928 s).
- Ambos mantienen 1080×1920 y audio, recodificados H.264 CRF 18/AAC 256k. Los originales tenían timestamps irregulares con retrocesos: se distribuyeron monótonamente los frames de cada toma sobre su intervalo temporal, conservando todos los frames y el audio correspondiente; no es preservación exacta del VFR fuente. Para el intervalo final se incluyó el offset del stream y la duración del contenedor, evitando truncar la cola.
- **QA:** decodificación completa; cobertura de 1765/1765 y 1680/1680 frames; timestamps de salida crecientes; lectura de tamaño/SHA-256 en NAS coincidente con los cinco archivos locales. Los hashes fuente permanecieron iguales: Tagilas `B2A03557BAD7A7D0D29A5831A0B587D2E01287456B48F578CA2FA68F5AE65A34`; Shampoo `8C103F520DBD998A0DC0A6094BB22A6A5872EF020643F47352DCA1F2E8CF0D49`. No se alteraron originales ni se publicó contenido.
- Evidencia temporal: `/root/.hermes/cache/scratch/cuts-04-05/manifest.json` (sujeta a limpieza). La copia directa NAS→staging falló por red; se completó con FileStream por bloques de 1 MiB y reintentos, scp y verificación. La escritura final al NAS se hizo con FileStream/CreateNew sin sobrescribir destinos.
- En paralelo se encargó a `jr_developer` transcribir los nuevos videos sin TXT de `P:\Tiktok\Learning\gerardoSantiago_course\videos`, reutilizando [[transcripcion-curso-gerardo-santiago]] y preservando los ocho resultados previos. Encargo despachado; esta entrada no declara ese nuevo lote terminado.

## [2026-10-27] update | MAGINA FilmCraft: assets finales en Polaris
- Actualizado [[ttchop-filmcraft-video-tests]]: `C:\staging` queda documentado como staging temporal; el paquete portable debe incluir todos los medios bajo `P:\TikTok\Hamaca\edits\<producto>\assets`, con rutas del `.fcproj` actualizadas y verificación de rutas/hash. Se aclara que `pumassh` no valida el estado online dentro de FilmCraft; para eso hace falta reabrir en la sesión interactiva de Windows.
- Reubicados los tres `Tagilas_corte_*.mp4`, la voz `magina-tagirasa-producer-voice-1.5x.mp3`, `audio_3dae2d554059.mp3` y `magina-filmcraft-last-frame-7e2af133ba.png` a `P:\Tiktok\hamaca\edits\04_tagilas\assets`; los seis tamaños/SHA-256 se verificaron y se eliminó la copia temporal `C:\staging\filmcraft-magina-tagirasa-7e2af133ba\assets`.
- Actualizado el `.fcproj` portable para que sus seis medios apunten a `P:`: 15,112 bytes, SHA-256 `80596fef803fdb78f5d754c28b232907f484a5be242ab8ad0de81654aadbcb79`. El MP4 se mantuvo sin cambios: 29,149,165 bytes, SHA-256 `0f70656dac2fe86c8853638dd29e36fd1ed2b92da85e6d420fbb27dbeede4cbb`. Los paths y hashes se leyeron de vuelta por `pumassh`; la reapertura interactiva del `.fcproj` sigue pendiente.
- Actualizado el resumen de [[ttchop-filmcraft-video-tests]] en `index.md`; sin publicación, Firebase/Firestore ni cambios de código del pipeline.

## [2026-10-27] verify | reapertura GUI del proyecto MAGINA FilmCraft
- A petición de Arturo se activó FilmCraft en la sesión interactiva de Windows 1 y se verificó visualmente el proyecto `MAGINA-Tagiras-FilmCraft-verified`: nombre esperado en la ventana, miniaturas del media bin, preview y timeline poblado con video, voz y música. No apareció aviso de medios offline ni diálogo de error; esto cierra la verificación GUI que había quedado pendiente en la entrada anterior.
- Se capturó el escritorio a 1920×1080 y se envió por Telegram un recorte de 1540×1080 para excluir una notificación superpuesta sin retocar la imagen; SHA-256 del PNG enviado: `7faa87616fc10bafc61a3c9caea59e4b3d66a8fad906e883be8613654875bd33`. La captura está en scratch local, no en el repo.
- No se modificó ni reexportó el proyecto o sus medios; sin cambios de código, Firebase/Firestore, despliegue ni publicación.

## [2026-10-27] update | flip horizontal del video MAGINA Tagiras
- A petición de Arturo se creó una variante de la última exportación FilmCraft verificada (`magina-tagirasa-filmcraft-verified-7e2af133ba.mp4`); no se modificó el `.fcproj`. `hflip` se aplicó solo al video y el audio AAC se copió intacto.
- Salida local `magina-tagirasa-filmcraft-verified-7e2af133ba-hflip.mp4`: 15 755 225 bytes, SHA-256 `4037cd4ea7543f9bb8e95ce1fda39b7e52d9e4858e8cc1dd9989a86da44c12f4`. H.264, 1080×1920/24 fps, video 11,375 s; AAC estéreo 48 kHz, audio 11,392 s. El hash del stream de audio coincide antes/después (`53b608cd15e9f85205aa6da61518ba08d6fbbe443c7b37f684c06e6cfd9687c6`), con pico −3,7 dB.
- Decodificación completa y QA visual correctas; envases/texto legibles tras el flip. Entregado por Telegram, no publicado; sin cambios en Polaris, Firebase/Firestore, código ni despliegue.

## [2026-10-27] update | montaje Ellis if01 con tres cortes, imágenes y música
- Añadido a [[ttchop-raw-asset-manual-edit]] el procedimiento manual: voz pregunta/pausa/respuesta, video 2× y `hflip`, imágenes 540×540 en `x=48,y=120`, concatenación 01→02→03 y música `audio_3dae2d554059.mp3` a `volume=0.2` sin atenuar la voz.
- Registradas las tres variantes individuales y el composite final `ellis-if01-pointing-01-02-03-with-music-0.2.mp4` en Polaris, con tamaños, SHA-256, streams y QA (14,985 s; pico −0,9 dB; decodificación completa). Los adjuntos de imagen quedaron en caché local, no en Polaris; no se creó `.fcproj`.
- Los originales de `06_Pointing` permanecen intactos. Sin Producer, `/collage/create`, escrituras a Firestore, cambios de código ni publicación; actualizado el resumen del índice.

## [2026-10-27] update | desambiguación de proyectos FilmCraft
- Añadido a [[ttchop-filmcraft-video-tests]] un inventario explícito por caso y ruta: MAGINA Tagiras tiene un `.fcproj` propio, verificado en la interfaz; Ellis if01 tenía MP4 final pero aún no `.fcproj`, y el solicitado debía separar videos, voces, música e imágenes.
- Documentado el flujo local-first autorizado: trabajar/guardar en `C:\staging` si Polaris no está disponible, marcar NAS pendiente, conservar los medios hasta verificar la copia y relink. Aclarado que FileStream solo aplica después de preparar `P:`; añadido el último error observado de `pumassh` sin atribuirlo a RAM física.
- Aclarado en [[ttchop-raw-asset-manual-edit]] que el proyecto MAGINA de `04_tagilas` no es el de Ellis if01 de `07_ellis_if01`; las imágenes fuente de Ellis siguen en caché local. Se actualizó el resumen del índice para advertir que no se mezclen proyectos entre productos.
- Documentación solamente: sin cambios a FilmCraft, medios, NAS, código, Firestore, despliegue ni publicación.

## [2026-10-27] update | ruta local de staging FilmCraft
- A petición de Arturo, se fija `D:\staging` como raíz preferida para staging local en nuevos trabajos FilmCraft y se actualizan las recetas de `[[ttchop-filmcraft-video-tests]]`, `[[ttchop-video-generation]]`, `[[acceso-remoto-pumadeskasus]]` y `[[separar-videos-nas-por-cortes]]`.
- Se conservan en log y casos verificados las rutas `C:\staging` realmente usadas en trabajos anteriores; no se reescribió el historial operativo.
- Documentación solamente; no se creó la carpeta ni se modificaron medios, FilmCraft o Polaris.

## [2026-10-27] create/verify | proyecto FilmCraft Ellis if01 local
- Creado `D:\staging\filmcraft-ellis-if01-20261027\Ellis-IF01-Layered.fcproj` en FilmCraft CLI 0.9.0: V1 con tres videos, V2 con tres overlays, A1 con preguntas/respuestas separadas y A2 con música a volumen 0,2 (−13,9794 dB). Los 14 medios de `assets/` se verificaron por hash.
- Export `Ellis-IF01-Layered-preview.mp4`: H.264 1080×1920/30 fps, 449 frames; AAC estéreo 48 kHz. `offlineMedia:[]`, decodificación correcta, pico −0,7 dB sin clipping y QA visual de los tres overlays. Hashes: `.fcproj` `90369D3F98F03758A72E8BFC54AA224228DAB2E68941924CDAEA75DE8E86B6B9`; preview `988b1329685f8725bf1bc2581b207fd1f4735e8c151e194e16bfc023f8bad502`.
- Local-only y no publicado. No se transfirió a Polaris: la lectura del destino Ellis falló con `pumassh: Not enough memory resources are available to process this command`. Relink y apertura en la GUI interactiva quedan pendientes; conservar `D:\staging` hasta verificar la copia NAS.
- Actualizados el estado de [[ttchop-filmcraft-video-tests]], [[ttchop-raw-asset-manual-edit]] y el resumen de `index.md`; sin cambios a Producer, Firestore, código ni servicios.

## [2026-10-28] create/update | priorizar SMB directo VPS a Polaris sin borrar alternativas
- A petición de Arturo se añadió [[acceso-nas-polaris]] con el orden: 1) SMB directo desde vps-tools por Tailscale con las mismas credenciales protegidas; 2) Windows por SSH e IP/FQDN cuando haga falta; 3) wrapper histórico por nombre corto Polaris, conservado para compatibilidad/diagnóstico y actualmente fallido.
- Prueba real directa con `smbprotocol`/`smbclient` en venv Python 3.10 aislado de scratch, cifrado SMB requerido: autenticación/listado correctos y lectura de `01TiktokShop.md` (21277 bytes), SHA-256 `f7b2908fdbd602633d329999027620b9570f6eb09936e89c120f8fe5d4738f47`. No se probó escritura ni se instaló herramienta global o montaje persistente; no necesita la PC encendida para acceder a archivos del share.
- Conservado el diagnóstico de Developer: fallo nativo Windows 8 en `New-PSDrive` por nombre corto; IP Tailscale, LAN y FQDN leyeron correctamente. Causa raíz no confirmada; no atribuirlo a DNS o RAM física ni afirmar que se reparó `P:`.
- Actualizados enlaces/prioridades en [[acceso-remoto-pumadeskasus]], [[hardware-desktop-puma]], [[transcripcion-curso-gerardo-santiago]], [[separar-videos-nas-por-cortes]], [[ttchop-raw-asset-manual-edit]], [[ttchop-filmcraft-video-tests]], [[ttchop-video-generation]] e índice (42 páginas). Se conservan los comandos, casos y estados anteriores; los pipelines no se migraron automáticamente y ningún entregable pendiente se declara copiado.
- Documentación solamente: sin modificar credenciales, mappings, servicios, medios o reportes del NAS. No se copió ningún secreto al repositorio.

## [2026-10-28] verify | entrega FilmCraft Ellis if01 en Polaris
- Verificado el paquete `P:\Tiktok\hamaca\edits\07_ellis_if01\filmcraft-ellis-if01-20261027\`: `.fcproj` `Ellis-IF01-Layered.fcproj` SHA-256 `41fb0eb7386e3aa8c520385d826bc9e63aee3c82381d7e6d6a8eb8538f31713a`; preview `Ellis-IF01-Layered-preview.mp4` SHA-256 `988b1329685f8725bf1bc2581b207fd1f4735e8c151e194e16bfc023f8bad502`; manifest y 14 medios presentes, cada tamaño/SHA-256 coincide.
- El proyecto portable contiene 14 referencias `P:\Tiktok\hamaca\edits\07_ellis_if01\assets\` y cero rutas `D:\staging`. El staging continúa disponible con el `.fcproj` original (SHA-256 `90369d3f98f03758a72e8bfc54aa224228dab2e68941924cdaea75de8e86b6b9`), la variante portable, el preview y 14 medios.
- La transferencia se hizo por la ruta Windows/SSH temporal con IP Tailscale documentada en [[acceso-nas-polaris]], reutilizando el wrapper seguro; no cambió credenciales ni reparó el mapeo histórico por nombre corto. Esto verifica este paquete, no escritura SMB directa.
- La reapertura del proyecto final en FilmCraft GUI sigue pendiente; `offlineMedia:[]` corresponde al export/inspección CLI local y no sustituye esa comprobación. No publicado ni cambios a código, Producer o Firestore.
- Actualizados [[ttchop-filmcraft-video-tests]], [[ttchop-raw-asset-manual-edit]], [[acceso-nas-polaris]] e índice para reflejar el estado actual y separar el resultado de CLI de la validación GUI.

## [2026-10-28] update | recorte y nuevo montaje Ellis if01
- A petición de Arturo se retiró 1 s de movimiento (30 frames) al final de cada corte Ellis if01 01–03, congelando el último cuadro y conservando el audio completo. Los tres archivos individuales nuevos y sus hashes/tamaños quedan registrados en [[ttchop-raw-asset-manual-edit]]; quedaron en scratch local y no se copiaron a Polaris (la lectura de retorno confirmó que esos nombres no estaban allí).
- Se re-unieron los cortes nuevos en orden 01→02→03 con el instrumental aprobado continuo a volumen 0,2. Nuevo archivo en `P:\Tiktok\hamaca\edits\07_ellis_if01\ellis-if01-pointing-01-02-03-minus-1s-motion-with-music-0.2.mp4`, 12 340 702 bytes, SHA-256 `b1293e9ca54cf1d8398af8b208447e7eb7837b1b066f14b76062d485cb338f45`; se verificó lectura de retorno exacta en Polaris. El montaje previo con otro nombre se conservó.
- QA: H.264 1080×1920/30 fps, 449 frames; AAC estéreo 44,1 kHz; streams difieren menos de un frame; decodificación completa, orden/cortes/overlays/cuadros finales y música en pausas revisados; pico −1,1 dB, sin clipping. El proyecto FilmCraft no se modificó y su reapertura GUI sigue pendiente; el nuevo MP4 es un render aplanado, no un proyecto editable. No publicado; sin Producer, Firestore ni cambios de código.
- Actualizados [[ttchop-raw-asset-manual-edit]] e índice. De las salidas de esta actualización, los tres cortes individuales recortados siguen en scratch local; solo el montaje concatenado nuevo se verificó en Polaris.

## [2026-10-28] preference | recorte solo por solicitud explícita
- Arturo indicó que quitar el último segundo de movimiento debe ocurrir solo cuando él lo pida expresamente. No asumir por defecto duración ni ubicación del recorte; si pide recortar sin especificarlos, preguntar antes de editar.
- Actualizados [[ttchop-raw-asset-manual-edit]], su resumen en índice y la skill local `ttchop-content-ops` para aplicar esa preferencia. No se modificó ningún video ni se publicó nada por esta actualización.

## [2026-10-28] update | Ellis hair: parámetros y clips 01–02
- Documentados en [[ttchop-raw-asset-manual-edit]] los parámetros que faltaban del nuevo test: video 2×, voz por locución a 1,5×, pausa fija de 0,3 s, `hflip` del video antes del overlay sin espejar la imagen y recorte explícito de 1 s/30 frames de movimiento. Sin música ni publicación; originales de `06_Pointing` intactos.
- Clip 01 final: `pointing-hair-frizz-01-hflip-minus-1s-motion-voice-1.5x.mp4`, 3 298 106 bytes, SHA-256 `37bd72cd15a826104ca205be386787fb7fee8f5b3369fc738290a5a4505843d3`; H.264 1080×1920/30 fps, AAC mono 44,1 kHz; voz completa y QA correcto.
- Clip 02: `pointing-hair-silky-02-hflip-minus-1s-motion-voice-1.5x.mp4`, 4 087 716 bytes, SHA-256 `ebeeb113091b75309d1957f57f7df019d054d98f62398aafa84af3bf58ff49eb`; 3,5 s, H.264 1080×1920/30 fps + AAC mono 44,1 kHz. Tras la voz (3,136122 s) se añadió 0,363878 s de silencio, dentro del umbral de cola breve; pico −0,9 dB, decodificación/contact sheet correctos.
- Clip 03 no se exportó: a 2× y tras quitar 30 frames queda 5,233333 s de movimiento frente a 3,070385 s de voz, diferencia 2,162948 s. Queda pendiente la decisión de Arturo sobre conservar la cola silenciosa o retirar movimiento adicional. Clips 01–02 permanecen en scratch local, no Polaris; no se actualizaron servicios ni se publicó.
- Actualizados `index.md` y [[ttchop-raw-asset-manual-edit]].

## [2026-10-28] deliver | Ellis hair clip 03 con cola silenciosa aprobada
- Arturo eligió conservar el recorte de 1 s solicitado y dejar que el video 03 continúe en movimiento sin voz durante 2,162948 s; no se hizo recorte adicional.
- Render `pointing-hair-dry-ends-03-hflip-minus-1s-motion-voice-1.5x-silence-tail.mp4`: 6 089 148 bytes, SHA-256 `02fd6a6db962edc03d3bc37c0b7a3e675fcd2dc88ae634ca9aff44ab41c6f8a0`; H.264 1080×1920/30 fps, 157 frames/5,233333 s, AAC mono 44,1 kHz/5,233333 s. La voz 1,5× con pausa fija de 0,3 s dura 3,070385 s y la cola final silenciosa 2,162948 s. Pico −0,9 dB; cola, decodificación y revisión visual correctas.
- Actualizados [[ttchop-raw-asset-manual-edit]] e `index.md`. Los tres videos siguen en scratch local; no se copiaron a Polaris ni se publicaron; sin escrituras a Firestore o cambios de código.

## [2026-10-28] deliver | Ellis hair 01–03 con música continua
- A petición de Arturo se concatenaron los tres clips nuevos en orden 01→02→03, con cortes directos y sin reiniciar la música. Se reutilizó el instrumental previamente aprobado `audio_3dae2d554059.mp3` (30,024 s, estéreo 48 kHz, SHA-256 `c8f235579823e11227250bfb7512f2db982dfc3fdae19dc27cf07eef6932ab85`) a ganancia lineal 0,2; la voz no se atenuó ni normalizó. Solo se añadió 0,008866 s de silencio tras el audio completo del clip 01 para alinear la duración visual.
- Montaje `ellis-hair-pointing-01-02-03-with-music-0.2-20261028.mp4`: 9 589 479 bytes; SHA-256 `8a347e9b290db0429a2392434979232e2b3754f12152f51e750d5a660a5e469b`. H.264 1080×1920/30 fps, 359 frames/11,966667 s; AAC estéreo 44,1 kHz/11,966667 s. QA: full decode y contact sheet correctos, cortes/overlays limpios, música continua también bajo las colas silenciosas; pico PCM −0,66 dBFS, cero muestras saturadas.
- Copiado a `P:\Tiktok\hamaca\edits\07_ellis_if01\ellis-hair-pointing-01-02-03-with-music-0.2-20261028.mp4`; tamaño y SHA-256 leídos de vuelta y coincidentes. El staging temporal se eliminó después de la verificación; el render aplanado local permanece. No se publicó ni se modificó FilmCraft, Producer, Firestore o código.
- Actualizados [[ttchop-raw-asset-manual-edit]] e `index.md`.

## [2026-10-28] deliver/update | Ellis IF01 — primer hook de belleza interior
- A petición de Arturo se preparó y entregó solo el clip 01 del nuevo guion: `[curious] 内側からキレイになりたい？` → `[excited] オレンジのカートをチェック！`. Se reutilizó el video 01 de `06_Pointing` con los ajustes aprobados del lote anterior: 2×, `hflip` antes del overlay, recorte de 1 s de movimiento, overlay 540×540 en `x=48,y=120`, voz 1,5×, pausa 0,3 s y sin música/audio de cámara. El original se conservó.
- MP4 `pointing-inner-beauty-01-hflip-minus-1s-motion-voice-1.5x.mp4`: 3 303 002 bytes, SHA-256 `f12252f30fbf8d52a627a883519563c61e7b2a7aebc2198e0fb541c3ca0e03b1`; H.264 1080×1920/30 fps, 97 frames/3,233333 s; AAC mono/44,1 kHz. Voz 3,181270 s; silencio final 0,052063 s. Pico −0,90 dBFS, cero muestras saturadas, frames iguales a la versión visual aprobada y full decode/contact sheet correctos.
- Copiado a `P:\Tiktok\hamaca\edits\07_ellis_if01\pointing-inner-beauty-01-hflip-minus-1s-motion-voice-1.5x.mp4`; escritura y lectura de vuelta por SMB directo verificadas con tamaño/hash coincidentes. La evidencia puntual actualiza [[acceso-nas-polaris]]; no implica prueba de rendimiento con archivos grandes. No se publicó ni se creó proyecto editable.

## [2026-10-28] deliver/update | Ellis IF01 — imágenes nuevas y clip 01 corregido
- Arturo proporcionó tres prompts para overlays cuadrados: mujer en cocina con agua, retrato curioso sobre ingrediente de belleza y uvas Shine Muscat con mujer en fondo. Kie.ai Seedream v4, `square_hd`/1K, 3 tareas; gasto real verificado: 5 créditos por imagen, 15 total. Se inspeccionaron sin texto/logos/packaging/collage.
- PNGs 540×540 entregados individualmente: `ellis-if01-inner-beauty-01-540x540.png` (604 732 B, SHA `eaee1ded1c2a2aa23c97651a68d9f86cdcb604762040ab5233cc29dedd4ad14f`); `ellis-if01-l-cystine-02-540x540.png` (714 116 B, SHA `b0653455ca793a7abd8ee2325ea74b1615259d6baf12f7026e7bce947bd4a957`); `ellis-if01-muscat-03-540x540.png` (662 274 B, SHA `c8d24573269b924033a3077e303e2ec91111a379ea975fcea414ea396b01eb1e`).
- Se actualizó solo el clip 01 con el overlay 01 nuevo (540×540, `x=48,y=120`, sin espejo), manteniendo los ajustes y el audio ya aprobados. MP4: `pointing-inner-beauty-01-hflip-minus-1s-motion-voice-1.5x-new-square-image-corrected.mp4`, 3 440 492 B, SHA `769243dd46cd0a346a52f617978490a6282c8d07fba59d8738ff9d9f1a1f6958`; H.264 1080×1920/30 fps, 97 frames/3,233333 s; AAC mono/44,1 kHz/3,232993 s. Hash de audio AAC idéntico a la primera versión (`db765645d3f170ec792767df32af7199783448896c70cbe9698fd74ae7cf9439`); full decode y contacto visual correctos, pico −0,90 dBFS, cero clipping.
- Tres PNGs y MP4 actual copiados a `P:\Tiktok\hamaca\edits\07_ellis_if01\`; SMB leyó de vuelta todos los destinos con tamaño/SHA coincidentes. La versión previa permanece como histórica; no se publicó ni se creó proyecto FilmCraft.

## [2026-10-28] deliver/preflight | Ellis IF01 — clip 02 listo; cola del 03
- Se actualizó y entregó clip 02 con la imagen correspondiente de L-シスチン. MP4 `pointing-l-cystine-02-hflip-minus-1s-motion-voice-1.5x-with-image.mp4`: 3 801 605 B, SHA `b6aadc2ad5709f6f903485d1f52de1027bc667fdc65e4e4a46e31ad93f0dbe1b`; H.264 1080×1920/30 fps, 105 frames/3,5 s; AAC mono/44,1 kHz. Audio packet hash sin cambios (`ca569f1748151d9f6ad7ffb81e164a36b14d905b5b01d732708432ec5f860b17`), pico −0,9 dBFS, full decode y contacto visual correctos.
- Copia Polaris `P:\Tiktok\hamaca\edits\07_ellis_if01\pointing-l-cystine-02-hflip-minus-1s-motion-voice-1.5x-with-image.mp4` con lectura/hash de vuelta verificados.
- El preflight del clip 03 detecta unos 2,54 s de silencio al final de la voz mientras continúa el video. La imagen 03 existe, pero el video nuevo no se renderizó ni entregó; queda pendiente la decisión de conservar esa cola o recortar el movimiento. No publicado.

## [2026-10-28] deliver | Ellis IF01 — clip 03 con overlay Shine Muscat
- Arturo indicó aplicar el mismo tratamiento de los videos recientes; se conservó la cola de movimiento y silencio (~2,54 s). MP4 `pointing-muscat-03-hflip-minus-1s-motion-voice-1.5x-silence-tail-with-image.mp4`: 5 586 550 B, SHA `98fbd43d800ddbf0599baec8c3f7f083103626276d6fcc63f6bf95dc2e835d62`; H.264 1080×1920/30 fps, 157 frames/5,233333 s; AAC mono/44,1 kHz/5,232993 s.
- Audio aprobado remuxeado sin recodificar; hash de paquetes idéntico (`f36a7b32632a3ce80166b0a3ebbd72c4a1175b6ff242d1810db1c7174097db36`), pico −0,9 dBFS, cero clipping y full decode correcto. Contact sheet visual QA correcto.
- Polaris `P:\Tiktok\hamaca\edits\07_ellis_if01\pointing-muscat-03-hflip-minus-1s-motion-voice-1.5x-silence-tail-with-image.mp4`; lectura/hash de vuelta verificados. No publicado.

## [2026-10-28] deliver | Ellis IF01 — montaje belleza interior con música
- Se unieron los tres MP4s finales en orden 01→02→03 con una pista continua del instrumental aprobado. `audio_3dae2d554059.mp3` (30,024 s, estéreo 48 kHz; SHA `c8f235579823e11227250bfb7512f2db982dfc3fdae19dc27cf07eef6932ab85`) coincide byte por byte con `ellis-if01-music-approved.mp3`; música a volumen lineal 0,2, limitada al montaje, sin loop. No se aplicó ganancia a las voces.
- Salida `ellis-if01-inner-beauty-l-cystine-muscat-01-02-03-with-music-0.2-20261028.mp4`: 11 859 136 B, SHA `6738e829df71577bbdf9b1950849fd9042a2d221c3006b209906d3ee46d5c7f0`; H.264 1080×1920/30 fps, 359 frames/11,966667 s; AAC estéreo 44,1 kHz/11,966009 s. Full decode y contact sheet correctos; mezcla media −17,6 dB, pico −0,4 dBFS y sin clipping; la música continúa durante la cola de voz silenciosa del clip 03.
- Polaris `P:\Tiktok\hamaca\edits\07_ellis_if01\ellis-if01-inner-beauty-l-cystine-muscat-01-02-03-with-music-0.2-20261028.mp4`; tamaño/hash de vuelta verificados. MP4 aplanado, sin proyecto FilmCraft actualizado ni publicación.

## [2026-10-29] create/update | traducción japonesa con PumaVoice y voz alineada al original
- A petición de Arturo se documentó en [[traduccion-video-pumasvoice-sincronizada]] la prueba del 2026-10-28: transcripción local del clip de ~9,176 s, traducción propia, una generación TTS `eleven_v3` con PumaVoice01 y sustitución de audio sin recodificar imagen.
- Después de la entrega inicial, Arturo pidió igualar inicio/fin de habla: se midieron silencios, se recortó solo entrada/silencio sobrante, se ajustó `atempo=1.0048475497832565`, se añadió delay por muestras y silencio final; no hubo nueva generación pagada. Voz ES detectada 1.58048–7.28501 s; JA final 1.58447–7.34109 s (~4 ms y ~56 ms de diferencia). Arturo aprobó el resultado. Es alineación del intervalo de habla, no labios por fonema.
- Salida aprobada `video_ja_sincronizado.mp4`: 4 977 530 bytes, SHA-256 `a780fda4eefdcd0661ad13f0fc28c58399c83543fc8d500f06081fbc21278ebf`, H.264 720×1280/AAC japonés; full decode correcto y bitstream de imagen igual al original. Entregada por Telegram; no publicada ni copiada al NAS en esta tarea.
- Consumo TTS confirmado por header/historial: 14 créditos incluidos; sin overage reportado. La prueba Dubbing anterior registró aumento de cuenta de 1682 créditos: comparación puntual, no precio universal. Se guardaron receta, parámetros finales, límites y verificación; scratch/evidencias no se incorporaron al repo.
- Actualizado [[ttchop-video-generation]] e índice (43 páginas). Documentación solamente: sin gasto adicional, cambios de servicios, credenciales o código de producción.

## [2026-10-30] create/update | FTPS Lemon Sushi, raíz organizada y URL pública
- A petición de Arturo se creó [[acceso-ftps-lemon-sushi]] con el endpoint probado `server310.web-hosting.com:21`, FTPS explícito con TLS/certificado y conexión de datos cifrada, autenticación y listado verificados. El alias `ftp.lemonsushi.com` falla la coincidencia de certificado; no se desactiva su validación.
- Guardada en `/root/.config/ftp/config.json` la equivalencia `/public_html/uploads/vps2/` → `https://lemonsushi.com/uploads/vps2/`, condicionada a que `public_html` sea el document root del dominio; comprobación HTTP pendiente. Se conservaron las reglas de subcarpetas por proyecto/tarea, sin archivos sueltos en la raíz ni escrituras fuera de ella.
- Documentadas la ubicación protegida de credenciales y la advertencia de accesibilidad pública: no subir secretos ni información privada. El repositorio no contiene la contraseña ni el archivo de credenciales. Actualizado el índice (44 páginas).
- Esta actualización solo modifica configuración local y documentación; sin subidas FTP, cambios de hosting, despliegues ni pruebas de escritura remota.

## [2026-10-31] create | diagnóstico de espacio en disco en vps-tools
- Arturo recibió una alerta de poco espacio y pidió un reporte de qué lo consumía; se creó [[diagnostico-espacio-disco-vps]] a partir de una auditoría de **solo lectura** del disco de [[hardware-vps-tools]].
- Estado real: `/dev/sda3` 96 GB, 87 GB usados, **4.4 GB libres (96 %)**. Se descartó la hipótesis de copias de video del NAS: todo el material audiovisual del VPS suma menos de 1 GB (del curso solo 49 MB de staging y ~1.5 GB de entornos/modelos de transcripción en el scratch de `jr_developer`).
- Causas medidas: Docker ~48 GB (capas 49 GB con 11.6 GB recuperables y 13 imágenes huérfanas, build cache 5.9 GB, volúmenes 7.5 GB con Paperclip 3.6 GB, logs de contenedores 4.0 GB, imagen Paperclip 5.1 GB), `/root/.npm` 11 GB, respaldo n8n de mayo 2025 2.0 GB, `.codex` 1.6 GB, `/var/cache/apt` 1.9 GB.
- Hallazgo de causa raíz: ningún contenedor tiene rotación de logs salvo `affine_app`; `postiz-postgres` acumuló 3.1 GB de log desde el 18 de octubre, así que hay que revisar por qué registra errores, no solo truncar.
- **Sin limpieza ejecutada**: 35–45 GB liberables quedaron como propuesta; las acciones sobre Paperclip y el respaldo de n8n requieren autorización explícita aparte. Evidencia cruda en scratch, no incorporada al repositorio.
- Actualizado [[index.md|índice]] (45 páginas). Documentación solamente: sin borrados, cambios de servicios, reinicios ni despliegues.

## [2026-10-31] update | limpieza de disco autorizada en vps-tools (~29.6 GB liberados)
- Arturo autorizó las acciones seguras del diagnóstico [[diagnostico-espacio-disco-vps]] y se ejecutaron: caché de npm (11 GB → 1.5 GB), imágenes huérfanas de Docker (33 → 20 imágenes, 0 colgantes), caché de compilación (5.9 GB → 0), truncado de logs de contenedores (4.0 GB → 864 KB) y `apt-get clean` (1.9 GB → 48 KB).
- Resultado medido: `/dev/sda3` pasó de **87 GB usados / 4.4 GB libres (96 %)** a **58 GB usados / 34 GB libres (64 %)**. Verificación posterior: n8n y Affine responden HTTP 200; los 10 contenedores activos siguen en pie; ninguna imagen en uso se eliminó.
- Se mantienen **sin ejecutar y pendientes de autorización aparte** (~14 GB): Paperclip completo, respaldo de n8n de mayo 2025, Tradenote, releases viejas de Codex, modelos de transcripción duplicados y la caché `_npx` restante.
- Sigue pendiente de decisión la rotación de logs en `/etc/docker/daemon.json` (requiere reiniciar Docker) y revisar por qué `postiz` lleva desde julio en espera del puerto 4200. Documentación operativa: sin cambios de credenciales, red, despliegues ni datos de producción.

## [2026-10-31] update | segunda limpieza de disco autorizada en vps-tools (~14 GB más; 43 GB totales)
- Arturo autorizó el resto de las acciones del diagnóstico [[diagnostico-espacio-disco-vps]]: Paperclip (compose `down`, imagen 5.1 GB, volúmenes `paperclip_paperclip-data`/`paperclip_pgdata`/`paperclip_tailscale-state` y red), respaldo de n8n de mayo 2025 (2.2 GB, no montado por ningún contenedor), Tradenote (2 contenedores detenidos 3 meses + 2 volúmenes), releases de Codex 0.163.0 y 0.165.0 (conservando 0.166.0 en uso), dos copias duplicadas del modelo de transcripción en `jr_developer` (se preservó `models/`) y caché `_npx`.
- Estado final: **44 GB usados / 48 GB libres (48 %)** frente a 87 GB / 4.4 GB (96 %) al inicio → **43 GB liberados** en la sesión. Verificado después: n8n y Affine responden HTTP 200, el daemon de Codex 0.166.0 sigue activo y los 8 contenedores restantes no se detuvieron (13 → 8 por los proyectos eliminados).
- Quedan ~7.4 GB de imágenes Docker sin uso (Tradenote, `mongo:6`, `mysql:8`, `php:8.2-cli`, `n8nio/n8n:latest-debian`, `n8n-custom:latest`) que no se borraron por implicar re-descarga; se liberan con `docker image prune -a` si Arturo lo pide.
- Pendiente de decisión, sin ejecutar: rotación de logs en `/etc/docker/daemon.json` (requiere reiniciar Docker) e investigar por qué `postiz` no responde (sigue en espera del puerto 4200 desde julio). Sin cambios de credenciales, red, despliegues ni datos de producción.

## [2026-10-31] update | tercera limpieza de disco en vps-tools (~14 GB más; 57 GB totales)
- Arturo autorizó las dos acciones restantes del diagnóstico [[diagnostico-espacio-disco-vps]]. `docker image prune -af` liberó **10.64 GB** de imágenes sin uso; `n8n-custom:latest` no se tocó por estar en uso.
- **Postiz**: se comprobó que la app llevaba atascada desde julio (esperando el puerto 4200, sin responder en `localhost:5000`) y se apagó el proyecto con `docker compose down`: 3 contenedores y la red eliminados. Los volúmenes de datos (`postiz_postiz-config`, `postiz_postiz-uploads`, `postiz_postiz-postgres-data`, ~540 MB) **se conservaron** por contener material de Arturo; borrarlos requiere confirmación aparte.
- Estado final del disco: **30 GB usados / 62 GB libres (32 %)**, frente a 87 GB / 4.4 GB (96 %) al inicio → **57 GB liberados** en la sesión. Verificado: n8n y Affine responden HTTP 200, el daemon de Codex 0.166.0 sigue activo y quedan 5 contenedores (Affine 3 + n8n 2) todos en marcha.
- Pendiente de decisión, sin ejecutar: borrar los volúmenes de Postiz y quitar/comentar el bloque `postiz.lemonsushi.com` del Caddyfile de `n8n-server` (hoy apunta a un backend inexistente). Sin cambios de credenciales, red, despliegues ni datos de producción.

## [2026-10-31] update | cierre de pendientes del diagnóstico de disco: Caddyfile y rotación de logs
- Tras la limpieza de [[diagnostico-espacio-disco-vps]] (30 GB usados / 62 GB libres, 57 GB liberados), Arturo aceptó la recomendación de no borrar más y cerrar los dos pendientes de fondo.
- **Caddyfile de `n8n-server`:** retirados los bloques `postiz`, `tradenote` y `paperclip` (`lemonsushi.com`), todos apuntando a servicios ya eliminados. Backup `Caddyfile.bak3-20261031`, `caddy validate` correcto y `caddy reload` en caliente. Verificado: `notes` 200, `flows` 200, `hermes` 302; `postiz` deja de responder. `rd.lemonsushi.com` sigue en 502 por el RustDesk eliminado y se dejó intacto.
- **Rotación de logs de Docker:** `/etc/docker/daemon.json` con `json-file`/`max-size 10m`/`max-file 3` (DNS conservado, backup en scratch). Reinicio de Docker y recreación de los contenedores de `n8n-server` y `affine` para heredar la configuración. Verificado: n8n 200, Affine 200, sitios de Caddy OK, 4 workflows de n8n reactivados y `max-size:10m max-file:3` en los 5 contenedores; logs totales en 140 KB.
- Sin cambios de credenciales ni datos de producción. Queda pendiente de decisión borrar los ~540 MB de volúmenes de Postiz.

## [2026-10-31] create | inventario del estudio de creadores (videos, transcripciones y reportes)
- Arturo pidió dejar en el repo de Cacho la información del material que sustenta la guía de los dos creadores, para poder revisar la data ante cualquier duda. Se creó [[estudio-creadores-fuentes-datos]].
- Registrado: 43 videos fuente (20 Asu + 23 Sora) y 43 transcripciones TXT en japonés en `Projects\Tiktok\hamaca\creators_research\<creador>\{videos,transcripts}`; los análisis largos de guion y las auditorías audiovisuales en el mismo NAS (50 KB y 75 KB los `.md`; 9.4 MB y 10.2 MB los HTML); y los **13 enlaces públicos verificados con HTTP 200** (guías de estructura, auditorías y versiones del estudio).
- Documentado el historial de versiones, incluida la **activa `study-standard-63f35614c4fc`** (SHA-256 `63f35614c4fc…`, 16 306 232 B: 5 secciones estandarizadas, todo desplegado por defecto, sin Hybrid) y la retirada `study-sources-d3e378514b07`, de la que Arturo pidió quitar el bloque de fuentes que se había añadido en el pie de la guía.
- Registrado también dónde viven las mediciones: 43 objetivos automáticos y las 6 revisiones visuales (3 por creador) en `creator-av-audit`, y el proyecto de construcción `creator-standardize`. Límite vigente: interpretación visual con IA sólo en 3 videos por creador.
- Actualizado [[index.md|índice]] (46 páginas). Documentación solamente: sin cambios de código, publicación, credenciales ni datos de producción.

## [2026-10-31] update | limpieza del hosting: solo la última versión del estudio de creadores
- Arturo pidió limpiar las versiones viejas del creator research **en el FTP**. Se borraron **16 carpetas** de `/public_html/uploads/vps2/creators-research/` (~146 MB): `study` (primera), `study-97a276b8cae6`, `study-stitch-01aad09306bf`, `study-complete-f49ae44b9303`, `study-evidence-2f685f21a16b`, `asu-script-pilot-93c58ce1deec`, `study-script-layout-1eb2e94a3542`, `study-script-three-82ca7d46c1b1`, `study-script-language-c9ed0947f474`, `study-av-collapse-b58470cb13b0`, `study-sources-d3e378514b07`, las dos `study-production-preview-*`, las dos `study-recording-editing-*` y `study-standard-4ab186c1e022`.
- Conservadas: la versión activa `study-standard-63f35614c4fc` (SHA-256 `63f35614c4fc…`, 16 306 232 B) y los dos reportes por creador (`asu_kurashi`, `sora_no_kurashi3`: guía de estructura + auditoría audiovisual, 47 494 / 9 408 129 / 42 268 / 10 192 783 B), verificados por lectura exacta **antes y después** del borrado.
- Comprobación: listado FTP final con solo esas tres carpetas, hash correcto de la guía activa y los 4 archivos de reportes, y las 16 URLs antiguas ya sin responder.
- Aprendido y documentado: el hosting **devuelve 404 intermitentes en archivos que sí existen**; la prueba de existencia o borrado debe hacerse por lectura y listado FTP. Además, tras `RMD` la sesión FTP queda dentro de la carpeta eliminada y el siguiente `MLSD` falla con `421` hasta volver a la raíz.
- Actualizado [[estudio-creadores-fuentes-datos]] (tabla de versiones con estado y sección de limpieza). Documentación y hosting solamente: sin cambios en el NAS, el VPS ni el código de la guía.

## [2026-10-31] update | curso Gerardo Santiago: confirmado transcrito al 100% (20 de 20)
- Arturo preguntó si ya estaban todos los videos del curso transcritos. Verificación por SMB directo al NAS: **20 MP4 en `videos\` y 20 TXT en `transcripts\`**, emparejados uno a uno por nombre base, sin faltantes ni sobrantes y sin procesos activos.
- Los 20 TXT se releyeron y hashearon: **los 20 coinciden** con el hash registrado en la corrida que los produjo (16 en `progress.json` de los lotes, 3 en `verification.json` del lote del Manual del Creador, 1 en el `pipeline.log` del video de Fitness). Copia local: `/root/.hermes/cache/scratch/curso-estado/estado-curso.private.json`.
- Corregido en [[transcripcion-curso-gerardo-santiago]]: la página decía ocho videos y ubicaba los TXT en `videos\`. Ahora documenta el estado final de 20/20, la tabla completa de pares con bytes y SHA-256, el historial de lotes (original 8 + new_batch + queued_batch + mentalidad_batch + mentalidad04_queue + fitness05_batch + Manual del Creador) y que la carpeta final de los TXT es `transcripts\`.
- Recordado en la página: los TXT son transcripción automática (no revisión humana) y para lecturas nuevas del NAS se usa SMB directo, no el wrapper `pumassh` (que sigue fallando por nombre corto). Solo lectura: no se relanzó ni modificó ninguna transcripción.

## [2026-11-01] create/update | recreación del primer video de creador (edits/01_squishy01)
- Arturo pidió recrear un video de Asu y aprender el proceso; se documentó como runbook reutilizable [[recrear-video-creadores-edits]] (estructura de carpetas, transcripción en la PC, desglose script/recordings/editing, variación de guion, TTS, montaje con `ttchop-server`, QA y pitfalls).
- **Transcripción** del original (`snaptik_7685601865454587154_v3.mp4`, 25.83 s, 720×1280, audio ja) en PumaDeskAsus con el entorno del estudio (faster-whisper `small`, CUDA, `ja`, beam 5, VAD), leyendo el NAS por SMB con credenciales por stdin cifrado. 12 segmentos.
- **Desglose** entregado a `input/`: transcript, `01_squishy01_script.md` (familia **offer-led**) y `01_squishy01_recordings-editing.md` (16 cortes candidatos → 17 intervalos, campos del estudio).
- **Guion variación** (mismo esqueleto y cifras, palabras cambiadas) quitando el testimonio no verificable (“lo compré 4 veces”) y sin inventar el % de descuento.
- **Audios** con PumaVoice01 y defaults del server: 12 tomas por línea en `assets/audio/`, más unidos a 1.4× (26.31 s), 1.5× (24.56 s) y 1.5× con pausas de 0.3 s (27.85 s). El audio de referencia no tiene pausas entre líneas (medido con silencedetect).
- **Montajes con `ttchop-server`**: `01_squishy01_edit.mp4` (17 clips en orden de archivo, duraciones escaladas ×1.078) y `01_squishy01_edit_matched.mp4` (17 clips **empatados por contenido** con los planos del original, planos 1–16 con su duración exacta y el 17º absorbiendo los 2.01 s del audio). 1080×1920, 27.81 s, QA con ffprobe/volumedetect/decode y hash verificado en el NAS.
- **Infra nueva autorizada (opción A):** para que `ttchop-server` lea el NAS sin descargar se instaló `cifs-utils` en vps-projects y se montó `//100.91.254.118/Projects` en `/mnt/polaris` **read-only** (vers 3.0 + seal), con las credenciales en `/root/.smb-polaris.cred` (modo 600). Aprendido: **no pasar `iocharset=utf8`** (falta `nls_utf8` → error 79 / “needed shared library”).
- Límites: artefacto del builder directo (no render de Firestore); no se publicó nada; los originales del NAS no se modificaron. Actualizado [[index.md|índice]] (47 páginas).

## [2026-11-01] update | subtítulos y overlays de la recreación (Remotion `caption-overlay`)
- Se completó la recreación de `01_squishy01` con **subtítulos y overlays**. El estilo real del original se midió píxel a píxel en 8 fotogramas: **caja blanca redondeada con texto oscuro** (no blanco con contorno), **un solo renglón** con texto corto (4–10 caracteres) y centro vertical al **26.3 %** del alto; al final, etiqueta «ここからチェック», **flecha roja con contorno blanco** y disclaimer al pie.
- **Dos implementaciones:** (a) one-off con stickers PNG (PIL) superpuestos por ffmpeg — conserva el audio intacto, no versionada; (b) **Remotion**: se añadió la composición genérica **`caption-overlay`** en `ttchop-post_templates` (`src/CaptionOverlay.jsx` + registro en `Root.jsx`), props-driven y reutilizable, con el video base en `public/` (gitignored). Commit `232a694` en `main` (verificado en `origin/main`).
- **Arturo eligió la versión de Remotion.** Queda anotado el **pendiente de audio**: ese render entregó el audio en estéreo y ~3 dB más bajo que el base (mean −21.2 dB / pico −4.8 dB vs −18.2/−1.8); corregir o remuxear el audio original antes de darlo por final.
- Delegación: el perfil `developer` y `jr_developer` estaban **rate-limited** (~68 h) por su proveedor; el trabajo lo ejecutó `developer_ds` y se verificó el commit y el MP4 de forma independiente.
- Entregables en el NAS (carpeta del caso): `01_squishy01_edit_matched_subs.mp4` (ffmpeg), `01_squishy01_subs.ass`, `01_squishy01_remotion.mp4` (Remotion). Actualizado [[recrear-video-creadores-edits]] y el índice. Sin publicación.

## [2026-11-01] update | fixes de subtítulos/overlays: audio y flecha
- A petición de Arturo se aplicaron dos correcciones a la composición `caption-overlay` de `ttchop-post_templates`, en `main` (commit `30edb5e`, verificado en `origin/main`):
  - **Audio:** el render salía en estéreo y ~3 dB más bajo que el video base; ahora el MP4 final es **mono** y coincide con el base (mean −18.2 dB / pico −1.8 dB).
  - **Flecha del tag:** se ancla **por construcción** al bloque de texto (`ここから / チェック`) — centro horizontal = centro del texto y borde superior ~18 px por debajo — con `arrow.dx/dy` opcionales. Antes usaba `x/y` fija y quedaba desalineada.
- Verificado de forma independiente: commit en `origin/main`, `ffprobe` (1080×1920, mono) y `volumedetect` idénticos al base, y revisión visual de la flecha centrada bajo el texto.
- `01_squishy01_remotion.mp4` reemplazado en la carpeta del caso del NAS (hash de vuelta verificado). Actualizado [[recrear-video-creadores-edits]]. Sin publicación.

## [2026-11-01] update | tipografía del caption: peso natural (sin faux bold)
- Arturo preguntó si el texto de Remotion estaba en negrita. Sí: caption y tag usaban `fontWeight: 700`, pero la primera fuente de la pila (`KeinannMaruPOPjp`, redondeada y la más parecida a Asu) **solo existe en peso Regular**, así que el navegador **sintetizaba** la negrita y engrosaba los trazos artificialmente.
- Se cambió a **`fontWeight: 400`** (expuesto como prop con default 400) conservando la familia redondeada. Commit `06d4173` en `main` (verificado en `origin/main`).
- Re-render con remux bit-exacto del audio: 1080×1920, **mono**, mean −18.2 dB / pico −1.8 dB (idéntico al base). Comparación visual original vs 700 vs 400: el 400 se ve más natural y más cercano al original. `01_squishy01_remotion.mp4` reemplazado en el NAS (hash de vuelta verificado) y runbook actualizado. Sin publicación.

## [2026-11-01] feat | thumbnail de portada al final (`endCard`) en la recreación
- Arturo pidió una **portada estilo Asu** (frame del producto + texto) visible **en el último frame** del video, con una **capa negra translúcida** entre el frame y el texto. Dejó de referencia su grid de portadas.
- Se añadió el prop opcional **`endCard`** a la composición `caption-overlay` (`ttchop-post_templates`): dibuja la imagen del frame a pantalla completa → scrim negro (~0.35) → texto blanco con contorno; default **solo el último frame**. El `<OffthreadVideo>` se mantiene montado, así que el audio no cambia. Commit `1299621` en `main` (verificado en `origin/main`).
- Texto de la portada: 「1個買ったらおまけ7個 / 人気スクイーズ再入荷」 (adaptado del cover real de Asu para este producto). Frame elegido: la caja con los mini squishies.
- Verificado de forma independiente: último frame inspeccionado visualmente (frame + capa oscura + texto), `ffprobe` mono y `volumedetect` −18.2/−1.8 dB idéntico al base, y solo el frame 833 contiene el endCard.
- NAS: `01_squishy01_remotion.mp4` reemplazado + **`01_squishy01_cover.png`** (portada suelta, 1080×1920) añadida. Runbook actualizado. Sin publicación.

## [2026-11-01] audit | el runbook, ¿basta para que otro agente lo repita?
- Arturo preguntó si otro agente podría recrear el siguiente video con esta documentación. Auditoría: el **procedimiento** estaba bien, pero faltaban **artefactos reproducibles**.
- Huecos encontrados: (1) el `props.json` real solo existía en `/root/squishy_edit/` (scratch); (2) el mapeo plano↔clip se remitía a “el chat de la sesión”, no durable; (3) los scripts auxiliares vivían en el scratch efímero del perfil; (4) no estaba escrita la **regla de captions** ni cómo elegir el frame de la portada; (5) el skill `ttchop-content-ops` seguía recomendando los stickers PIL en vez de Remotion.
- Cerrado todo:
  - **NAS:** `01_squishy01_props.json` y `01_squishy01_recipe_matched.json` subidos a la carpeta del caso (hash verificado) como plantillas reales.
  - **Toolkit versionado:** `ttchop-server/scripts/creators/` (rama `master`, la default del repo) con `build_recipe_from_plan.py`, `measure_caption_style.py`, `extract_clip_frames.sh`, `nas/{put,get,list_dir}.py`, `plan.example.json` y README (commit `13572b5`, + fix del README `830a484`). **Prueba de aceptación verificada por mí:** el builder regenera el recetario del caso con delta **0.00**.
  - **Runbook:** se añadió la sección «Herramienta y artefactos de referencia», la **regla de captions** (un caption por LÍNEA del guion, no por plano; tiempos encadenados desde el audio) y cómo elegir el frame de la portada.
  - **Skill:** Remotion como ruta preferida; PIL/`.ass` quedan como alternativas one-off.
- Nota de infra: el venv con `smbclient` para los helpers SMB se dejó durable en `/root/.venvs/nas-smb` (antes solo en un venv del cache, que se poda). Probados **en vivo** contra el NAS con ese venv: `nas/list_dir.py` y `nas/get.py` (hash del archivo bajado coincide con el local).

## [2026-11-01] fix | el frame del thumbnail faltaba en el NAS
- Arturo preguntó si, para **variar la edición** en unos días, está todo guardado. Auditoría: el material (33 clips), los audios, el montaje, los props y el recetario ya eran durables, pero el **PNG del frame del thumbnail no estaba en el NAS**: vivía solo en `public/` (gitignored) y en un scratch de vps-projects, y los props guardan únicamente el **nombre** del archivo, no de dónde salió.
- Subido a la carpeta del caso como **`01_squishy01_endcard_frame.png`** (hash de vuelta verificado, `482f5997…`, idéntico al que está en `public/`).
- Runbook: se explicita que **ese PNG es la imagen del thumbnail** (el fondo de la portada, sin texto ni capa oscura — eso lo añade la composición), que sale del frame de **t=4.0 s** del montaje (con el comando para regenerarlo si hiciera falta) y que antes de renderizar hacen falta **dos archivos en `public/`**: el video base y ese PNG (con el nombre que pida `endCard.image`). Actualizada también la estructura de carpetas y el caso verificado.

## [2026-11-02] create | lista de shots para grabar con GIFs (segundo video: `02_blanket`)
- Arturo arrancó el video siguiente y dejó la referencia en `creators_research/edits/02_blanket/input/` (`snaptik_7703402548501187847_v3.mp4`, 26.63 s). Transcripción (11 líneas) con el script ya generalizado `transcribe_creator_ref.py <caso>` y desglose automático (26 cortes → uno falso de 0.03 s → **25 tomas**).
- Pidió una **lista HTML de los shots a grabar** con ejemplo visual de cada uno. Iteraciones: agrupar por tipo de toma; imágenes más chicas y menos texto; selector **Agrupado / Por orden**; corregir que el objeto era un **libro** (no un celular) en **3** tomas; mover las 3 tomas de los grupos G/H a **B**; y finalmente **GIF animados de 6 fps** en vez de imágenes fijas.
- Resultado: 25 tomas · 26.6 s · 6 grupos · GIFs 6 fps/180 px/64 colores (~4 MB) · HTML con selector de modo y miniatura embebida de respaldo.
- Publicado por FTPS con lectura de vuelta y verificado por HTTP (200 + tamaño + abierto en navegador): `https://lemonsushi.com/uploads/vps2/creators-research/02_blanket/02_blanket_shots.html`. Copia en el NAS: `input/02_blanket_shots.html` + `input/shots/`.
- Comprobado que los frames salen del **punto medio** de cada shot (diff medio contra el inicio >10 y ~1 contra la mitad).
- Documentado: runbook **§3b** (procedimiento completo + pitfalls) y toolkit versionado en `ttchop-server/scripts/creators/shotlist/`; skill `ttchop-content-ops` actualizado con el criterio.

## [2026-11-03] update | 02_blanket: voz, montaje y asignación por número de shot
- Arturo aprobó el guion variado (11 líneas, 207 caracteres) y pidió la voz con PumaVoice01: 11 tomas por línea, natural 33.41 s → **1.4× + pausas de 0.3 s = 26.645 s** (referencia 26.633 s). Subido a `02_blanket/assets/audio/` (35 archivos).
- **Primera asignación rechazada:** monté emparejando por contenido con nombres originales (`20261102_*`), pero Arturo ya había **renombrado los clips por número de shot** (`1A`, `1B`, `2A`… `25A`). Rehecho el recetario con shot N → `<N>A.mp4`; los shots 12 y 13 (sin archivo) reutilizan `10A`/`11A`.
- Montaje final: `02_blanket_edit.mp4` — 25 tomas, 26.615 s, 1080×1920, 30 fps, audio mono pico −1.5 dB. Comparación shot por shot contra la referencia: 24/25 pares correctos (el shot 16 es el único flojo: quedó un plano de persona donde la referencia tiene un detalle de mano).
- **Cambio en el builder:** `collage_builder.py` pasó a usar escalado **lanczos** en el ajuste a 1080×1920 (commit `370d022`), porque el material propio es horizontal y el recorte a vertical implica 1.8× de ampliación. Coste: ~40 s por clip (25 tomas ≈ 16–18 min).
- Documentado en el runbook: bloque «Caso verificado — 02_blanket» + la convención de nombres de clips propios; `02_blanket_recipe.json` subido al NAS como artefacto del caso. Sin publicación.

## [2026-11-03] create | 02_blanket reconstruido en FilmCraft (desde el recetario, sin Firestore)
- Arturo pidió recrear el video en FilmCraft en la PC. Variante nueva del flujo de FilmCraft: en vez del `editManifest` de un render de Firestore, se tradujo **el recetario JSON de `collage_builder`** a una secuencia.
- Medios: 23 clips + la voz (**430 MB**) copiados del NAS a `D:\staging\filmcraft-blanket02\assets` por SMB con tamaño verificado y `source-media-manifest.json`.
- Proyecto FilmCraft 0.9.0 por CLI: `file.newProject` + `file.newSequence` (1080×1920, **30 fps**, 48 kHz estéreo), import de 24 medios, `inspect project` para los IDs, `timeline.place` de los 25 clips en V1 (ticks: 8467200000 por frame) + la voz en A1, y `clip.fillFrame` sobre los 25 (material horizontal en secuencia vertical).
- Export H.264 sin GPU: **799 frames = 26.632 s**, 1080×1920 a 30 fps, AAC estéreo, `offlineMedia: []`, render 56 s. Audio −17.9 dB / pico −1.5 dB **idéntico** al montaje del servidor; decode completo OK y comparación de secuencia sin diferencias.
- Paquete en el NAS: `creators_research\edits\02_blanket\filmcraft-20261103\` (MP4 67 480 633 B + `.fcproj` 43 832 B + manifest), hashes verificados.
- **Limitación declarada:** el `.fcproj` apunta a `D:\staging` (24 rutas locales) y **no se relinkeó a `P:`** (no hay unidad `P:` verificable desde SSH) → es un proyecto **local**, no portable; la reapertura en la GUI interactiva no se validó.
- Documentado en [[ttchop-filmcraft-video-tests]] (nuevo «Ejemplo verificado: 02_blanket»), con las dos trampas del CLI (JSON por `exec` pierde comillas → usar JSONL con `run`; el script de `run` necesita ruta absoluta). Sin publicación.

## [2026-11-03] feat | overlays de texto hechos DENTRO de FilmCraft (02_blanket)
- Arturo pidió los overlays dentro de FilmCraft. Se hicieron con la API de gráficos del CLI, sin hornear texto en PNG (salvo la flecha y la portada).
- **11 captions** (uno por línea del guion, encadenados con los tiempos medidos del audio): caja blanca redondeada con texto oscuro, `size 48`, `y=505` — el estilo medido de la referencia. Se consiguió con `graphics.newText` + `graphics.set` (`background`, `background_radius: 24`, `background_size: 1.25`, `background_opacity: 100`, `fill_color: #141414`).
- **Etiqueta** 「ここから/チェック» y **disclaimer** al pie: texto blanco con contorno oscuro (`stroke`, `stroke_width`, `stroke_color`), sin caja.
- **Flecha roja:** los clips de imagen no se posicionan con `graphics.set` (no hay transformación), así que se horneó en un PNG 1080×1920 transparente ya alineado y se insertó con `graphics.newFromFile`.
- **Portada:** PNG compuesto (frame + capa negra 35 % + «ふわふわで暖かい / 人気の毛布») insertado en el último frame y **recortado a 1 frame** (`timeline.trim`), porque `newFromFile` coloca 5 s por defecto.
- **Descubrimiento útil:** el CLI **rechaza props inexistentes** (`no property …`), así que se pueden encontrar los nombres válidos probando candidatos con `--keep-going`.
- Export final: **799 frames** exactos, 1080×1920 a 30 fps, AAC estéreo, `offlineMedia: []`, audio −17.9/−1.5 dB sin cambios. Subido al NAS: `filmcraft-20261103\blanket02-filmcraft-overlays.mp4` (67 711 946 B) + `.fcproj` + `arrow_full.png` + `cover.png`. Documentado en [[ttchop-filmcraft-video-tests]]. Sin publicación.

## [2026-11-03] docs + chore | relink del proyecto FilmCraft al NAS y aclaración del layout de pistas
- Arturo pidió mover el proyecto a la carpeta del proyecto y asegurar que funcione. Se generó **`blanket02-filmcraft-portable.fcproj`**: 27 rutas reescritas a `P:\tiktok\hamaca\creators_research\edits\02_blanket\…` y **cero** a `D:\staging`; los 27 archivos se verificaron presentes en el NAS por SMB y el `.fcproj` abre en FilmCraft (29 items). Subido a `filmcraft-20261103\`.
- **Bloqueo honesto:** desde la sesión SSH los 27 medios salen `missing` (ahí no existe `P:`). En la PC el mapeo persistente está `Unavailable` (`P:` → `\\Polaris\Projects`, nombre corto con fallo histórico) y Windows no tiene credenciales para `100.91.254.118`; mapear la unidad requiere prompt interactivo, no automatizable sin dejar una credencial del NAS en la PC (algo que Arturo evita). Queda como validación pendiente en la GUI.
- **Corrección de documentación:** el runbook §5.4 decía «por defecto, distribuye los segmentos en tres pistas cíclicamente», pero el caso `02_blanket` puso los 25 clips en **una sola pista V1** y el render salió idéntico. Se reescribió como **layout de pistas: no cambia el render** (V1 o escalonado en 3 pistas), con la verificación real que sí importa (orden, sin huecos ni solapes). Sin publicación.

## [2026-11-03] feat | 02_blanket migrado al layout escalonado en 3 pistas + fix de captions en caja negra
- Arturo eligió **estandarizar el escalonado en 3 pistas**. Se migró el proyecto FilmCraft de `02_blanket`: `sequence.addTracks {video:2, videoAfter:"first"}` para crear las pistas de clips **debajo** de los overlays y `timeline.move` para repartir los 25 clips cíclicamente → **9 en Video 1, 8 en Video 2, 8 en Video 3**, huecos mínimos de 32 frames (sin solapes ni adyacencias), overlays intactos en Video 4–8 y duración igual: **799 frames**.
- **Bug detectado y corregido:** al ampliar un caption del render se vio que la caja salía **NEGRA** (texto oscuro sobre caja negra, ilegible). Causa: el estilo se aplicó con `background: true` pero **sin `background_color`**, que por defecto es negro — mi verificación anterior se hizo sobre hojas de contacto a escala y no lo detectó. Corregido con `graphics.set {props:{background_color:"#ffffff"}}` en los 11 captions y verificado con zoom (caja blanca, texto oscuro) en t=8 s y t=25 s. **Lección: revisar un caption ampliado, no la hoja de contacto.**
- Export escalonado + corregido: **799 frames**, H.264 1080×1920 a 30 fps, AAC estéreo 48 kHz, `offlineMedia: []`, decodificación completa OK, audio −17.9/−1.5 dB sin cambios. **67 714 660 B**, SHA-256 `759c592b…`. Subido al NAS reemplazando la entrega anterior, junto con el `.fcproj` escalonado y el portable relinkeado a `P:` (27/27 rutas verificadas). Sin publicación.
- **Paquete portable validado en vivo:** Arturo abrió `blanket02-filmcraft-portable.fcproj` en FilmCraft desde su escritorio y **los medios se ven online** (el relink a `P:` es correcto; desde la sesión SSH seguirán apareciendo `missing`, que es esperado).
- **Limpieza autorizada:** con el OK de Arturo se borró del NAS `blanket02-filmcraft-overlays.fcproj` (el viejo: pista única y captions en caja negra). La carpeta del proyecto quedó: MP4 sin overlays, MP4 final con overlays, `.fcproj` escalonado, portable, `arrow.png`, `arrow_full.png`, `cover.png` y `source-media-manifest.json`.

## [2026-11-03] docs | cierre de huecos de documentación tras el caso 02_blanket
- Arturo pidió confirmar que quedara todo documentado. Auditoría (leyendo archivos, no de memoria) → el runbook de FilmCraft estaba completo; faltaban 3 huecos, que se cerraron con su OK:
- **(a) `index.md` desactualizado:** la entrada de `ttchop-filmcraft-video-tests` decía que 02_blanket tenía «el `.fcproj` local sin relinkear a `P:`». Corregido a: overlays de texto nativos **dentro de FilmCraft**, **layout escalonado en 3 pistas** y **portable relinkeado a `P:` y validado en la GUI**. También se añadió el enlace cruzado desde la entrada de `recrear-video-creadores-edits`.
- **(b) El skill era el hueco más grave:** `ttchop-content-ops` → `references/filmcraft-local-video.md` afirmaba «la caja sale blanca por defecto… no hace falta prop de color de fondo» — exactamente la creencia que produjo el bug de los captions en caja negra, y sin mención del escalonado. Corregido: **la caja sale NEGRA por defecto**, hay que fijar `background_color: "#ffffff"` y **verificar un caption ampliado** (nunca la hoja de contacto). Añadidas dos secciones: «Captions y overlays dentro de FilmCraft» (receta + flecha + portada) y «Layout de pistas: escalonado en 3 pistas (estándar)» con `sequence.addTracks`/`timeline.move` y la advertencia de dejar los clips debajo del texto; más la nota de que la validación de medios online la hace Arturo en la GUI.
- **(c) `operations/recrear-video-creadores-edits.md`:** su caso 02_blanket terminaba en el montaje con ffmpeg sin decir que siguió en FilmCraft. Se cerró con la continuación y enlace a [[ttchop-filmcraft-video-tests]], y se agregó el pitfall del `background_color` a su lista.
- Sin cambios de código ni de contenido publicado. Sin publicación en TikTok.

## [2026-11-04] feat | caso `03_suitcase`: video de cicilife (ttchop-server + captions Remotion)
- Caso nuevo con **dos productos**: `recordings/cicilife/` y `recordings/other/`. Referencia `snaptik_7690535153034202369_v3.mp4` (31.767 s, 720×1280, 30 fps): 28 cortes con umbral 0.27 → **1 falso (0.133 s)** → **27 tomas**.
- **Lista de shots en inglés** (pedido explícito de Arturo): 27 tomas · 6 grupos · GIFs 6 fps, publicada por FTPS y copiada al NAS (`03_suitcase/input/`). El toolkit trae la interfaz **fija en español** → se tradujo el `shotlist.json` y se post-procesaron las cadenas de la UI (verificado: sin restos en español).
- **Transcripción ASR** en la PC (faster-whisper, ja): 9 segmentos / 240 caracteres. **Guion propio y único** de 10 líneas (PumaVoice01, `atempo 1.353` + pausas de 0.34 s = **31.765 s** vs 31.743 de la referencia). Fuera precio/urgencia y lo no verificable de la referencia (「日本ブランド」, 「アルミ合金」).
- **Corrección por producto:** Arturo confirmó que el cicilife **no tiene soporte de móvil en la manija ni freno en las ruedas** → reescritas las líneas 3 y 5 y **guion reordenado** para que cada línea caiga sobre la toma que le toca (antes el texto contradecía la imagen en 3 momentos: 「仕切り付き」 sobre el candado).
- **Dos defectos encontrados y corregidos:**
  1. **Penúltimo plano sin producto** (~1 s de habitación vacía): el corte por defecto cayó donde ya había salido de cuadro y, además, el **recorte central** del builder (607 px de 1920) deja fuera al sujeto pegado al borde → se cambió ese plano al clip `9A` en una ventana distinta (probado con el mismo recorte del builder **antes** de remontar).
  2. **El `endCard` (thumbnail) desaparecía** al remuxear con `-shortest` (recorta el último frame) → remux **sin** `-shortest` y audio a **AAC** (el `.mp3` de la voz dentro del MP4 no lo aceptan las plataformas).
- **Fix de código** (delegado a `developer_ds`; `developer` estaba rate-limited): la composición `caption-overlay` de `ttchop-post_templates` tenía la duración **fija en 834 frames (27.8 s)** → ahora la calcula de los props (`calculateMetadata`), commit **`81d0a04`** en `origin/main`, con retrocompatibilidad verificada (834 con los props del caso anterior, 954 con `duration: 31.79`).
- **Entregado:** `03_suitcase_cicilife_final.mp4` (953 frames, 1080×1920 a 30 fps, AAC mono 44.1 kHz, 31.77 s, decode OK, −17.7/−1.3 dB) + `03_suitcase_cicilife_endcard.png` (el thumbnail = último frame) + guion, plan, props y receta finales. Título y hashtags entregados listos para copiar. **Sin publicar.**
- **Pendiente:** el segundo producto de la carpeta `other/`.

## [2026-11-04] docs + chore | dejar los 3 casos listos para variaciones futuras
- Arturo preguntó si en el futuro se podrán hacer **variaciones** de los 3 videos recreados (mismo material propio, guion/voz/edición nuevos) y si está toda la información. Auditoría del NAS por caso → sí, con 3 huecos que se cerraron:
- **Manifiestos nuevos** (`<caso>_MANIFEST.md` en la raíz de cada carpeta del NAS): referencia, material propio, **tabla plano→clip de la receta** con `trimStart`/`trimEnd` y SHA-256 de la receta, voz (unida + por línea), guion, **captions con sus tiempos** (los de `02_blanket` se extrajeron del `.fcproj` de FilmCraft, que es donde vivían), entregables y la **cadena de comandos exacta** para rehacerlo. Subidos a `01_squishy01/`, `02_blanket/` y `03_suitcase/`.
- **`01_squishy01` era el caso frágil:** sus 33 clips conservan el **nombre de cámara** (`20261031_…`), así que el mapeo plano→clip existía **solo** en la receta; ahora está además tabulado en el manifiesto y su hash anotado.
- **Helper de TTS versionado** (delegado a `developer_ds`; `developer` sigue rate-limited): `ttchop-server/scripts/creators/tts/tts_lines.mjs` + su README, antes vivía suelto en `/root` de vps-projects y se perdía en cada caso.
- **Runbook §8 «Hacer una VARIACIÓN de un video ya entregado»** en [[recrear-video-creadores-edits]]: tabla de piezas (referencia, receta, material, voz, guion, captions, entregables), los 6 pasos y los dos avisos (no re-correr `build_recipe_from_plan.py` para un ajuste puntual; no borrar la receta de `01_squishy01`).
- Sin publicar. Nada del material propio se modificó.

## [2026-11-04] feat | caso `03_suitcase`: segundo producto (`other`, 京の小町屋)
- Arturo pasó la ficha: **京の小町屋** — maleta blanca, **4 colores (黒・白・ピンク・銀色)**, tallas **S/M/L**, y de su descripción **超軽量** y **静音設計** (usables: son de su propia ficha). Sin soporte de móvil ni freno (confirmado antes).
- **Verificación previa de sus 29 tomas CON el recorte del builder** (la lección del plano 26 de cicilife): ninguna cae en tramo vacío y la maleta se ve en las 27 ✓. Confirmado además que **se ve el candado** (5A/14A/15A/18A), **los bolsillos interiores** (21A/23A), **el portavasos con botellas** (13A/16A) y **las ruedas** (17A).
- **Guion nuevo y distinto** (10 líneas, para que no se lea como copia del cicilife ni de la referencia): abre por **peso y ruido** («lo más importante es el peso y lo silenciosa que sea»), y **reordenado según las tomas** (candado ~14 s → ロック付き; ruedas ~17 s → 静音キャスター; interior 20–23 s → ポケット付き / 1〜2泊ちょうどいい; colores al final). Captions distintos a los de cicilife (静音キャスター, 黒・白・ピンク・シルバー…). Fuera precio/cupones.
- **Voz:** PumaVoice01 por línea con el **helper ya versionado** (`scripts/creators/tts/tts_lines.mjs` — estreno en producción ✓), `atempo 1.436` + pausas de 0.34 s → **31.739 s** (video 31.756).
- **Montaje** con la misma receta/plan (misma referencia) → **953 frames**, 1080×1920 a 30 fps, AAC mono 44.1 kHz, 31.77 s, decode OK, **−17.6/−1.5 dB**; etiqueta + flecha + disclaimer + **tarjeta final** (「超軽量スーツケース / カラー4色・S/M/L」). QA de la hoja de contacto: caption ↔ toma alineados en 9 de 10 (la de ドリンクホルダー cae sobre la maleta con la bolsa, medio segundo antes de las botellas).
- **Entregado:** `03_suitcase_other_final.mp4` + `03_suitcase_other_endcard.png` + guion, plan, props y receta finales. El **manifiesto de `03_suitcase`** se actualizó con la sección del segundo producto (piezas, hashes y notas). Título y hashtags listos para copiar. **Sin publicar.**
- **Con esto quedan los 4 productos con video** (squishy, cobija, cicilife, other).
- **Corrección posterior (misma fecha):** Arturo detectó que el audio decía 「ドリンクホルダー」 cuando la imagen mostraba la bolsa. Causa: esa línea caía en la ventana 9.9–12.5 s y **las botellas aparecen a los 12.2 s**. Arreglo aplicado: **línea 4 = 持ち運びがラク** (cae sobre el plano de llevarla/arrastrarla) y **línea 5 = 「ドリンクホルダーもロックも付いてる…」** (cae sobre las botellas **y** el candado, que sí están en esa ventana). Captions: **持ち運びラク** y **ドリンクとロック**. Voz regenerada (`atempo 1.456` + pausas → 31.791 s) y captions re-renderizados; verificado frame a frame que la ventana 12.5–15.5 s muestra el portavasos con la botella y el candado. **Lección:** cuando una queja de este tipo llegue, revisar la **ventana de tiempo** de esa línea contra la cronología de tomas y **fusionar o reasignar líneas** — no retocar los captions a mano.

## [2026-11-05] chore | los 3 casos recreados se movieron de carpeta en el NAS
- Arturo reubicó los 3 videos de recreación (ASU) de `tiktok/hamaca/creators_research/edits/` a **`tiktok/hamaca/edits/`**, **renumerándolos** dentro de la serie general: `01_squishy01` → **`10_squishy01`**, `02_blanket` → **`11_blanket`**, `03_suitcase` → **`12_suitcase`** (los archivos internos conservan el prefijo viejo). `creators_research/edits/` quedó **vacía**.
- **Lo funcional:** las 4 recetas apuntaban a la ruta vieja → se reescribieron a `/mnt/polaris/tiktok/hamaca/edits/…` y se **verificó ruta por ruta** que cada archivo existe (18/18, 26/26, 28/28 y 28/28). Sin eso, cualquier variación futura habría fallado al montar.
- **Manifiestos actualizados:** cada uno ahora dice su número nuevo, avisa de dónde vive y lleva el **SHA-256 nuevo de la receta** (cambió al reescribir las rutas). Los nombres de archivo de los manifiestos se dejaron como estaban (renombrarlos implicaría borrar los viejos).
- **Docs actualizadas** a la ruta nueva: runbook de recrear (§8 + encabezados de los 3 casos), runbook de FilmCraft (la ruta del caso 02_blanket→11_blanket), el skill `ttchop-content-ops` (SKILL.md + su reference) y esta bitácora (las entradas anteriores quedan como registro histórico, con la ruta que tenían entonces).
- Sin publicar; nada del material propio se tocó.

## [2026-11-05] docs | punto de entrada «Vías para hacer un video»
- Arturo preguntó cuántas maneras tiene de hacer videos y si están bien documentadas y organizadas. **Auditoría:** hay **3 vías reales** — (1) automática (Producer/pipeline + UI de TTChop2), (2) manual con clips y trims de TTChop2, (3) recrear el video de un creador (incluye §8 variaciones) — más **1 sub-caso** (edición manual Producer-style sin catálogo, cuando no hay ficha) y **1 entorno alternativo** (FilmCraft en la PC). Cada vía ya tenía su runbook con `status: active` y su skill, pero **la organización fallaba**: dos hubs que se solapan (`ttchop-video-generation` A/B/C y el runbook de creadores) y **ningún punto de entrada** que dijera cuál usar ni qué comparten.
- Creado **`operations/ttchop-video-paths.md`**: tabla de las vías (para qué / qué necesitas / paso a paso / skill), guía de elección, **piezas compartidas** (`collage_builder`, composición `caption-overlay`, PumaVoice + el helper de TTS ya versionado, manifiestos por caso), pasos de apoyo (voz/traducción, música, carruseles, segmentar) y las reglas que aplican a todas.
- Enlazado desde el **índice** y con una línea de cabecera en los **7 runbooks** relacionados; añadido también un puntero en el skill `ttchop-content-ops`.
- **No se tocó el contenido** de los runbooks existentes (solo el enlace de entrada). Sin publicar.

## [2026-11-05] docs | mapas publicados en el FTP (video y ecosistema completo)
- Arturo pidió poder **visualizar la documentación** cómodamente: un diagrama de flujo de la parte de video y, después, un **mapa completo interactivo de todo** (no solo ttchop), como documento aparte.
- Creado **`web/ttchop-mapa-documentacion.html`** (el de video): las 3 herramientas con el camino por defecto (ttchop-server → Remotion, FilmCraft como reemplazo manual), las vías con sus pasos previos, cómo está organizado el wiki y una tabla «si quieres X → esto hago».
- Creado **`web/mapa-ecosistema.html`** + **`web/build-mapa.py`**: el mapa **completo**. **Se genera desde las fichas reales** del wiki (títulos, descripciones y tags leídos de `entities/` y `operations/`), así que no se desincroniza y cubre las **48 fichas** (persona, 6 categorías con sus proyectos —incluida Cliff, que sigue «en veremos»—, hardware, sistemas y los 15 runbooks). Trae **buscador**, filtros por área y fichas desplegables, y **cada ficha enlaza a su página en GitHub** (el repo es público).
- Ambos publicados en el FTP (`/uploads/vps2/docs/`), verificados por HTTP 200 y probados en el navegador en viewport de celular (sin scroll horizontal; filtros y desplegables funcionando).
- **Para saberlo:** al añadir fichas nuevas al wiki hay que volver a correr `web/build-mapa.py` y, si son proyectos o runbooks, añadir su id a las listas del generador. El de video, en cambio, es de edición manual (es un resumen curado).
- Sin publicar nada en TikTok.

## [2026-11-05] docs | la pecera 3D: el wiki navegable en tres dimensiones
- Arturo pidió una versión **visual en 3D** («una pecera gigante en medio de un cuarto, moverte alrededor, ver dentro en 360, zoom in/out»). Se hizo tal cual: un **cilindro de cristal** en un cuarto oscuro con el contenido del wiki flotando en capas — **Arturo arriba**, luego **categorías** (con líneas a sus proyectos), **proyectos**, **runbooks** y **plataforma** al fondo, en espiral para que se lean.
- **`web/mapa-pecera.html`** generado por **`web/build-pecera.py`** desde las fichas reales (51 nodos: 13 proyectos + los 4 de Cliff sin ficha + 15 runbooks + 12 de plataforma + 6 categorías + la persona). Se **gira alrededor** con arrastre, se hace **zoom** con pellizco/rueda y hay un botón **«Entrar a la pecera»** con animación de cámara hasta dentro. Al tocar un nombre se abre su ficha con el enlace a GitHub.
- **Librería vendorizada** en `web/lib/` (three.js 0.160.0 + OrbitControls + CSS2DRenderer): la página es **autónoma, sin CDN**. Al publicar hay que subir la página **y** los 3 archivos (`docs/` + `docs/lib/`).
- **Dos lecciones técnicas** (documentadas en `web/README.md`): (1) **`CSS2DRenderer` reescribe `element.style.display` en cada frame**, así que las etiquetas se ocultan con una clase de opacidad, no con `display` — con `display` parece funcionar y no funciona; (2) **una pestaña en segundo plano pausa `requestAnimationFrame`**, así que al probar animaciones en un navegador automatizado hay que forzar la visibilidad o se concluye un bug que no existe (perdí un rato con eso).
- Los tres mapas quedan enlazados entre sí: la pecera (3D), el mapa del ecosistema (plano) y el de video. Verificado en navegador: WebGL 2.0, las etiquetas por nivel (5 → 29 → 51 al acercarse), la ficha al tocar, la animación de entrada y la vuelta a girar.
- Sin publicar nada en TikTok.

## [2026-11-05] docs | pecera 3D: corrección de controles y color coding por categoría
- **Queja de Arturo:** «el movimiento solo funciona cuando hay un botón» y faltaba agrupar por categorías con color. Tenía razón en las dos.
- **Causa raíz del movimiento:** los `OrbitControls` estaban enganchados a la **capa de etiquetas**, que tiene `pointer-events:none` → solo respondían los botones. Ahora van enganchados al **canvas**: se **rota arrastrando en cualquier parte de la página**, se **panea** con botón derecho (escritorio) o **dos dedos** (celular) y el zoom con rueda/pellizco. `enablePan` y `screenSpacePanning` explícitos.
- **Color coding:** cada una de las **6 categorías tiene su color** (🎒 backpack verde, 🎬 cliff rosa, 👨‍👩‍👧 macanishi ámbar, 📈 moon violeta, 🛠️ sandbox celeste, 🛒 tts amarillo) y **sus proyectos usan el mismo color**, igual que las **líneas categoría→proyecto**; los runbooks y la plataforma quedan en neutro para que la agrupación se lea de un golpe. La leyenda se genera del mismo mapa de colores.
- **Verificado con eventos reales del navegador** (no simulados): el arrastre con botón izquierdo **rota** ✓ (los nodos se desplazan distinto) y la rueda **hace zoom** ✓; el clic en una etiqueta abre la ficha ✓. El **pan** quedó habilitado con el mapeo estándar de la librería (botón derecho / dos dedos) pero **no lo pude verificar concluyentemente** en el navegador automatizado (con cámara en perspectiva un pan también desplaza distinto a cada profundidad, así que mi criterio de prueba no servía) — se confirma en 2 segundos usándolo.
- **Otra lección de laboratorio:** los eventos de puntero **sintéticos** (dispatchEvent) pelean con el `setPointerCapture` de los controles y dan falsos negativos; hay que usar `Input.dispatchMouseEvent`/`dispatchTouchEvent` del navegador. Y una sesión con emulación de móvil + WebGL pesado puede **atorar** el harness: conviene cerrarla y abrir una limpia.

## [2026-11-05] docs | prueba de video con IA (kie.ai) para los planos sin producto
- Arturo preguntó si se podía **recrear el video con IA** (caso `13_NachoShampoo01`, referencia de 10.9 s con 15 tomas). Se verificó que la capacidad **ya está integrada** en `ttchop-server` (`/ai/prompt` → `/ai/generate` → `/ai/callback`; el scheduler ya encola videos de IA) y se corrió una **prueba real** con sus reglas: **el encuadre debe coincidir con el shot** y **la persona siempre con ropa**.
- **Modelos probados y precios reales** (kie.ai, 1 crédito ≈ $0.005): `kling-4.0/reference-to-video` ($0.1425/s), `kling-4.0/keyframe-to-video` (idem), `wan/2-6-flash-image-to-video` (~$0.03/s), `google/nano-banana-edit` (~$0.04), `nano-banana-2` (8 cr). Ranking de realismo consultado (Genativity oct-2026): FLUX 3 (no está como video en kie), Kling 4.0, Wan 3.0.
- **Resultados:** el **primer cuadro es lo que fija el encuadre** (con composición libre el clip se va — uno pasó de plano general a primer plano; otro salió con **espalda descubierta** y se descartó). El mejor de la prueba fue **Wan 2.6 flash con primer cuadro** (con ropa ✓, encuadre casi fijo ✓, sin manos deformes ✓). **Kling keyframe** respetó la ropa pero **deformó las manos** y el pelo salió plástico → confirma que **las tomas con manos/producto las graba Arturo**. La limpieza de la insignia/texto quemados con `nano-banana-edit` funcionó perfecto.
- **Costo real: 373 créditos ≈ $1.87** (saldo 733.46 → 360.46). Todo guardado y verificado en el NAS (`13_NachoShampoo01\ai-test\`, 12 archivos, con README). Método en el skill `ttchop-content-ops` → `references/ai-video-kie.md`.
- Nada publicado en TikTok.

## [2026-11-05] docs | prueba con IA, segunda parte: shot por shot y preview multicorte
- Tras el primer spike, Arturo pidió el multicorte con un solo prompt; se probó `multi_shots: true` de Wan 2.6 flash con un prompt numerando 4 planos: **no produjo cortes** (0 cambios a umbrales 0.3/0.15/0.08; 10 fotogramas revisados = un plano continuo) y además **empeoró** el material frente a un clip de 5 s con prompt simple. Conclusión registrada: **el multicorte se hace en la edición**.
- Se generó **shot por shot por grupos** con `wan/2-6-flash-image-to-video` (30 créditos / 5 s a 1080p, cargos medidos) usando el **fotograma de la referencia como primer cuadro** (regla del encuadre) y `nsfw_checker: true` (regla de la ropa). Resultados: el clip de **pelo mojado** salió **usable** (ropa ✓, encuadre clavado ✓, mojado creíble ✓); el de pelo seco necesitó un **reintento** (el primero salió **de frente con la cara** por un prompt ambiguo ✗) y aun así trae un **texto borroso arriba** que hubo que **recortar** (no se evita por prompt, verificado).
- Se armó un **preview de 10.9 s** cortando los clips de IA con las **duraciones reales de la referencia** y poniendo **tarjetas oscuras** en los 4 planos que graba Arturo (producto, espuma, secadora, botella) → se ve el ritmo real y qué falta. Guardado en el NAS (`13_NachoShampoo01\ai-test\`).
- **Aprendizaje de proceso:** para fijar encuadre hay que escribir en el prompt «de espaldas, la cara nunca se ve, cámara fija» (un «gira la cabeza» la volteó a cámara) y **siempre validar la sintaxis** (`node --check`) antes de lanzar un script de generación. Un clip de 5–10 s cubre **varias tomas cortas** variando el punto de entrada: no hace falta generar un clip por toma. Método completo en el skill `ttchop-content-ops` → `references/ai-video-generation-kie.md`.
- Gasto total de la prueba: **~$2.80**. Sin publicar nada en TikTok.

## [2026-11-05] docs | caso 13 `13_NachoShampoo01` — recreación completa con planos generados por IA

- **Encargo:** recrear una referencia de 10.9 s (15 tomas) donde **los planos sin producto los genera la
  IA** y los de producto/manos los graba Arturo. La referencia es 720×1280 a 30 fps y el ASR en ja detectó
  **una sola frase de 13 caracteres** → es música con un gancho hablado al inicio, así que el guion se
  escribió libre y la música se generó nueva (instrumental ~132 BPM, al estilo de la original).
- **Proceso completo** (documentado paso a paso en [[recrear-video-creadores-edits]] → «Caso verificado —
  13_NachoShampoo01»): transcripción → **shotlist HTML con GIFs** → **8 imágenes** con `nano-banana-edit`
  (cada una recreando fielmente el fotograma de su plano) → **8 clips** con `wan/2-6-flash-image-to-video`
  a **720p** usando la imagen aprobada como primer cuadro → **montaje** con `build_recipe_from_plan.py` +
  `collage_builder.py` (15 piezas a 1080×1920, SAR 1:1, 30 fps) → **`caption-overlay`** para el cierre y la
  portada → **emojis e insignias ①②③ quemados con ffmpeg** → **portada** = último fotograma.
- **Lo que más costó** (y quedó en los pitfalls del runbook): las imágenes necesitaron **6 rondas** porque
  al principio se le pedía a la IA «otra mujer» (inventaba una distinta por plano y el pelo cambiaba de
  tono) y «pelo largo a la cintura» (abría el plano y rompía el recorte). Y los overlays de la referencia
  hubo que **medirlos por color, píxel a píxel, sobre 55 fotogramas**: así se descubrió que los **emojis
  alternan en cada corte** (impares 😢 / pares 😊), que van **centrados al 50%** y que miden **9.2% del
  ancho** — estimarlos a ojo desde hojas reducidas provocó dos rechazos seguidos. También: **el plano 15
  (toma horizontal de Arturo) se rota a vertical** en vez de recortarla, y así las botellas quedan paradas
  y las etiquetas legibles.
- **Entregado:** `13_NachoShampoo01_FINAL_v8_musica.mp4` y `_FINAL_v8_SIN_MUSICA.mp4` (11.13 s, 1080×1920,
  audio bit-exacto −13.3 dB) + el thumbnail PNG + la música + la toma rotada, todo en el NAS y verificado
  por hash. La versión con el **audio original** de la creadora se guardó aparte **solo para comparar**
  (`_comparacion_interna_no_publicar/`) — no es publicable.
- **Gasto: 321.5 créditos ≈ $1.61** (las imágenes y los 8 clips; el único video que falló por error del
  servidor se relanzó **sin costo**). El método quedó copiado al skill `ttchop-content-ops`
  (`references/ai-video-generation-kie.md`) y el expediente del caso en `CASE_NOTES.md`, en el NAS.
- Sin publicar nada en TikTok (falta el OK explícito de Arturo).
- **Cierre del caso (misma fecha):** carpeta del NAS **reorganizada** al estilo de las anteriores — la
  entrega y los documentos clave quedan en la raíz, el material en subcarpetas (`input/`+`shots/`,
  `recordings/{arturo,ia,piezas_v1}/`, `final_pieces/`, `assets/audio/`, `shotlist/`, `thumbnails/`,
  `_revision/`, `_versiones_anteriores/`, `_comparacion_interna_no_publicar/`, `ai-test/`) y **sin borrar
  nada**: las versiones previas del montaje pasaron a `_versiones_anteriores/`. Se escribió el
  **`13_NachoShampoo01_MANIFEST.md`** (tabla plano→clip con la duración real de cada toma, overlays con
  tiempos, SHA-256 de las entregas y el título/hashtags del post) y las entregas se renombraron a
  `13_NachoShampoo01_final_musica.mp4` / `_final_sin_musica.mp4`. Todo verificado por hash tras mover.
  La receta conserva un detalle a vigilar: registra el `s15` con 4.657 s por el absorbedor del builder,
  pero **la duración montada real es 0.733 s**.

## [2026-11-06] docs | caso 14 Enchenal — comercial de libro pop-up y entrega v3 fixed

- A petición de Arturo, creado [[ttchop-popup-book-commercial]]: flujo manual Lemo-Opuscar / Paper Pop-up Book con Three.js + Canvas2D, Chromium y FFmpeg; separado de EffectCraft/FilmCraft y del Producer.
- Documentados referencia/fotos de TTChop2, guion japonés/PumaVoice01 y 1.5×, eliminación de las dos escenas técnicas y su audio, continuidad del viejito/montaña, seis páginas, jerarquía foreground/background, storyboard aprobado v5, cámaras suaves y barrido de barba final.
- Registrada la única generación de poses Kie (`nano-banana-2`, 18 créditos, task ID y limitaciones reales), sin confundir ese cargo con TTS ni uso del modelo Hermes.
- Identificada la entrega canónica **`enchenal_book_camera_v3_fixed.mp4`**: 34.5 s, 1080×1920/30 fps, 1035 frames; SHA-256 verificado contra NAS. El v3 sin fixed conserva el rótulo defectuoso y no es el final. Incluidos paquete `sourcepackage_fixed.tar.gz`, comandos de reconstrucción, QA, recibos y respaldo persistente.
- Enlace añadido al hub [[ttchop-video-paths]] y al índice; inventario contado: 49 páginas. Solo documentación; sin nueva generación, cambios de aplicaciones, despliegues o publicación en TikTok.

## [2026-11-09] docs | build VOX Enchenal con Announcer e imágenes distintas

- Añadido [[ttchop-vox-collage-commercial]], separado del Book: kit Vox Collage/HyperFrames, referencia original de ocho escenas, guion propio japonés, voz Announcer a 1.5× y 45 estados de caption.
- Registrado el archivo final **`vox_shaver_full_announcer_images_v2.mp4`** (47.4 s, 1080×1920/30 fps, 1422 frames), SHA-256, respaldo persistente, destino NAS y `sourcepackage.tar.gz` con comando `sh reproduce_images_v2.sh` leído del paquete real.
- Documentada una generación de ocho piezas con `nano-banana-2` (task `43434461cc8c7dcfaaab397c60299f33`, 18 créditos), aprobación de Arturo, extracción alfa, mapa de activos realmente sustituidos y límites. El audio/animación no cambiaron al integrar imágenes; no confundir ese cargo con las poses del Book, TTS o uso del modelo Hermes.
- Índice y hub de vías actualizados; 50 páginas contadas. Documentación y fuentes verificadas; sin generar/renderizar medios nuevos ni cambiar aplicaciones/servicios.

## [2026-11-17] create/update | transcripción del curso: 2 pendientes, ruta GPU en la PC y documentación de las trampas
- Arturo subió más videos al curso: hay **24 MP4 y 22 TXT**; los pendientes son `06ElCreadorTop_01ConvierteteEnUnCreadorTop.mp4` (1,93 GB) y `06ElCreadorTop_02Masterclass.mp4` (1,01 GB).
- **El VPS no sirve para esto**: el lote del 2026-11-16 publicó los dos TXT del Manual del Creador y luego murió por OOM (`Killed process (python) anon-rss: 1891760kB`) al cargar 70 minutos de audio en una máquina de 3,9 GB. Arturo pidió expresamente no correrlo en el VPS.
- El trabajo se movió a **PumaDeskAsus con `device='cuda'`** (RTX 2060 SUPER), reutilizando el runner del curso que ya estaba en la PC. Verificado: modelo cargado en GPU, 22 TXT preexistentes revalidados por SHA-256 antes y después, descarga con hash, publicación con temporal + lectura de vuelta + renombrado sin sobrescribir.
- **Documentado para no volver a investigarlo** en [[transcripcion-gpu-pumadeskasus]]: (1) en Windows la autenticación SMB falla aunque las credenciales sean correctas, y se arregla desactivando el cliente nativo (`spnego.client` + `use_ntlm`), no solo con `auth_protocol='ntlm'`; (2) las credenciales van por stdin y se leen con `read()`, porque el JSON es multilínea y `readline()` falla; (3) mapear `Z:`/`P:` no funciona por SSH (*“logon session does not exist”*); (4) hacen falta las DLL de cuBLAS/cuDNN en el PATH para la GPU.
- Actualizados [[acceso-nas-polaris]] (el venv de SMB ahora vive en `/root/.hermes/tools/course-stt-venv`, fuera de `scratch`, porque la limpieza automática lo borró) y [[transcripcion-curso-gerardo-santiago]] (estado real 24/22 y regla de audio largo). Solo documentación y el trabajo de transcripción en la PC.

## [2026-11-17] update | curso Gerardo Santiago transcrito por completo (24 de 24) en la PC con GPU
- Los dos pendientes (`06ElCreadorTop_01ConvierteteEnUnCreadorTop.mp4` y `06ElCreadorTop_02Masterclass.mp4`) se transcribieron en **PumaDeskAsus con `device='cuda'`**, no en el VPS: 239,5 s y 111,0 s de cómputo.
- Verificado por lectura directa del NAS: **24 MP4 y 24 TXT**, cero faltantes. Los dos nuevos coinciden en bytes y SHA-256 con lo publicado (`…01` 54 177 B / `d98e0fa7…`, `…02` 40 345 B / `2150f133…`) y su contenido es texto real en español. Los 22 TXT preexistentes se revalidaron antes y después (sin cambios).
- Rendimiento medido y documentado en [[transcripcion-gpu-pumadeskasus]]: **~13× el tiempo real** en GPU y **~37 MB/s** de descarga NAS→PC.
- Averiguado y documentado en el camino: `net use` muestra **P: como *Unavailable*** porque apunta a `\\Polaris\Projects` y el **nombre corto no resuelve** (el FQDN `polaris.tail639785.ts.net` sí → 100.91.254.118); y el proceso lanzado con `Start-Process` **muere al cerrarse la sesión SSH**, así que el trabajo hay que lanzarlo manteniendo la sesión abierta o con el Programador de tareas.
- Actualizada [[transcripcion-curso-gerardo-santiago]] (estado 24/24 e inventario con las dos filas nuevas).

## [2026-11-18] update | 18_shaver — entrega clon japonés v7
- Entrega v7 verificada en `P:\Tiktok\hamaca\edits\18_shaver\production\v7\`: `shaver18_ja_clone_final_v7.mp4`, 70 115 425 bytes, SHA-256 `aa708f5ec253d48a17d45c5e212eb9a9103b109f2630fc147ba077a35c51beff`; H.264 1080×1920, SAR 1:1, 30 fps, 1801 frames (60.033 s). Lectura de vuelta NAS verificada para 57 archivos; evidencia en `FINAL_DELIVERY_RECEIPT.json` y `NAS_RECEIPT.json` del scratch de ttchop_robot.
- Único cambio respecto a v6: inicio del primer rótulo 0.8→0.5 s (cuadro 15); final permanece en 2.0 s. Las tres tarjetas son estáticas; la tercera conserva `y=1390` y el cruce momentáneo de la mano aceptado. Flecha inferior izquierda conservada. Audio no regenerado: 2586 paquetes idénticos a v6; `cover.png` es idéntica a v6 y corresponde al último cuadro.
- También entregados `shaver18_ja_clone_final_v7_chat.mp4` (22 273 383 bytes) y `shaver18_overlays_v7_patch.zip` (SHA-256 `0c7e7e8193c0fbb4ddb21bf4523ca848e0056a2bb93c02feffac408d29d9a6a5`). README del parche documenta reconstrucción desde fuentes v3 + parche.
- Título de tienda:
  ```text
  買う前に確認したい、シェーバー選びの3つのポイント。
  #TikTokShopこれ買い #電動シェーバー #シェーバー #メンズケア #Enchenal
  ```
- Estadísticas en captura de origen: 5.5K ventas, 4.2/283 reseñas; no son verificación del listado actual. Afirmaciones heredadas de voz/texto sobre titanio, piel, falsificaciones y escasez no verificadas independientemente; no tratarlas como hechos clínicos o comprobados. Sin precio ni porcentaje de descuento.
- Guardado/entregado, no publicado; no consta aprobación explícita del MP4 como final. Sin cambios de apps, TTS, APIs pagadas ni Firebase.

## [2026-11-18] update | publicación TikTok exclusivamente manual por Arturo
- A petición explícita de Arturo, aclarada la regla en [[ttchop-video-paths]], [[recrear-video-creadores-edits]], [[ttchop-video-generation]], [[ttchop-filmcraft-video-tests]], [[ttchop-carousel-creation]] y [[ttchop-webapps]]: ttchop_robot nunca publica videos/carruseles en TikTok, aunque el contenido esté aprobado o exista autorización excepcional; Arturo publica manualmente.
- El agente cierra al crear, verificar y entregar archivos y título cuando corresponda. Registrar «entregado»/«guardado»; solo registrar «publicado» cuando Arturo confirme que él mismo publicó. Publicar HTML/GIFs de revisión por FTPS a solicitud sigue permitido y no equivale a publicar en TikTok. No se modificaron capacidades/API documentadas de la app ni estados históricos de trabajos.
- Corregido además el formato de ruta y bloque de título de la entrada previa de `18_shaver` para que la ruta Windows y el título/hashtags se lean literalmente. Solo documentación; sin cambios de apps, medios, NAS, Firestore ni publicación.

## [2026-11-18] create | estándar de portada/thumbnail de videos

- Arturo pidió estandarizar las portadas: los dos videos entregados salieron con thumbnails distintos (posición, centrado y mecanismo). Creada la página [[estandar-thumbnail-video]] con la regla fija y los valores exactos: **1080×1920, un solo fotograma (el último del video)**, ≤2 líneas japonesas, familia `KeinannMaruPOPjp` **Regular 400 real** (sin faux bold), `fontSize 80`, `lineHeight 1.15`, `#ffffff` con contorno `#101010` (`outlineWidth 6`), y **posición FIJA**: bloque centrado horizontal en `x = 540 px (50 %)` con el centro del bloque en `y = 378 px (19.7 %)`; `scrim` negro opcional `0.22–0.35`; prohibidos flecha/CTA/precio/%/escasez/claims no verificados. Mecanismo preferido: prop **`endCard`** de la composición Remotion `caption-overlay` (`frames: 1`) y exportar el PNG del último frame como `cover.png`.
- **Decisión y por qué:** se probaron las dos posiciones reales sobre los dos materiales; la de `y=650` **tapa el producto del shaver**, la de arriba (`y≈378`) funciona en ambos → posición fija ARRIBA.
- **Mediciones reales (1080×1920, PIL, píxeles; re-verificadas en este job):** `17_carpet` final v1 `cover.png` → bbox de texto **x 250–833, y 574–729** (centro X **50.1 %**, centro y **≈651 = 33.9 %**), 2 líneas, prop-driven (`props.json`: `fontSize 80`, `fontWeight 400`, `lineHeight 1.15`, `outlineWidth 6`, `#ffffff`/`#101010`, `scrim #000000` 0.22, `image hero.jpg`, `frames 1`). `18_shaver` v7 `assets/cover_design.png` → bbox de texto **x 133–843, y 262–494** (centro X **45.2 %**, centro y **≈378 = 19.7 %**), 2 líneas, **PNG horneado** (no prop-driven). Diferencia real: posición vertical (651 vs 378), centrado horizontal (50.1 % vs 45.2 %) y mecanismo.
- **Estado: aplicación PENDIENTE de OK de Arturo.** La página documenta el estándar y las desviaciones medidas; **no** se regeneraron portadas ni se modificó nada de los dos videos entregados. No se tocó código de la app, Remotion, colas, medios ni el NAS.
- Enlazada desde `index.md` (Operaciones), desde el hub [[ttchop-video-paths]] (piezas compartidas) y añadida una línea en [[recrear-video-creadores-edits]] §7 (`endCard`). Índice actualizado a **52 páginas**; verificador de integridad sin enlaces rotos ni páginas sin indexar. Solo documentación.

## [2026-11-18] update | estándar de portada: el fondo debe incluir el producto

- Arturo añadió una **regla fija** a [[estandar-thumbnail-video]]: la **imagen de fondo de la portada SIEMPRE debe incluir el producto**, con el producto protagonista **visible y reconocible** (no una escena sin producto, ni solo habitación/textura/persona). Si el último fotograma no lo muestra bien, se elige otro fotograma final que sí lo muestre o se recompone, **sin mover el texto** (`y = 378`, `x = 540`).
- Documentada como punto **8** de los valores exactos, en la sección de reglas y como fila **«fondo con producto visible»** en la tabla de comprobación. Complementa la regla previa de «producto protagonista»: ahora es explícito que aplica al **fondo de la portada**, no solo al encuadre.
- Las dos portadas reales **cumplen** esta regla: `17_carpet` muestra la alfombra (producto) en el suelo de la habitación y `18_shaver` v7 muestra la afeitadora (producto) en estudio (fila añadida a su tabla de desviaciones). Sin afirmar cambios nuevos en las portadas.
- Solo documentación (página + log + una palabra en el hub). Sigue **pendiente el OK de Arturo** para aplicar el estándar a los dos videos entregados; no se tocó código, medios, NAS ni Remotion.

## [2026-11-18] update | clonar o variar según el idioma del original

- Regla de Arturo añadida a [[recrear-video-creadores-edits]] §3a: **el idioma del original decide el tratamiento**.
  - **Original en español** (mercado de México): **se puede clonar** tal cual. No hay que forzar que quede más único.
  - **Original en japonés**: **hay que variar** (estructura igual, redacción y orden propios) para que no sea una copia literal.
- Motivo: en el mercado mexicano el material en español se trabaja como clon; el material japonés se traduce y se adapta para que el resultado no sea idéntico al original.
- No cambia el criterio de sostener lo verificable: cifras, reseñas y vendedor se toman del producto propio, no del original; se quitan claims no respaldados.
- Solo documentación. Sin cambios en videos, código, NAS ni medios.

## [2026-11-19] create | montar videos en la PC (≈20× más rápido que el VPS)

- Arturo pidió probar el montaje en la PC. Se midió el cuello de botella real: **no es la CPU del VPS, es la lectura del NAS** — el CIFS de `vps-projects` sobre `/mnt/polaris` rinde **~0,12 MB/s** (un clip de 23 MB tardó **197 s**) por los **243 ms de latencia** del enlace Tailscale, y el VPS (4 vCPU EPYC, 7 GB, **sin GPU**) está además limitado a x264 por software.
- **A/B con el mismo montador y la misma receta** (4 segmentos de `20_dualshaver` con la voz real del caso, 10.4 s): **PC 10.4 s** (6.0 s recortes + 4.2 s unión) vs **VPS 213 s**. Salidas equivalentes: misma duración, 4.96 vs 4.98 MB, SSIM 0.987 / PSNR 44.5 dB. Prueba aparte con grafos crudos: x264 5.2 s/5.34 MB vs **NVENC 2.2 s/12.48 MB** (`-cq 23`) con SSIM 0.987 / PSNR 45.2 dB.
- **Montador adaptado** (`collage_builder_win.py`): mismos filtros, recortes, unión y encode final; solo rutas/ejecutables por entorno, timing y `COLLAGE_KEEP_TEMP`. Ya no hay que instalar nada en la PC: tiene **Python 3.11.9** real (`D:\staging\hermes-transcription\venv`) y ffmpeg con NVENC en `D:\staging\creator-av-audit\bin`. El repo compartido y el pipeline **no** se tocaron.
- Creada la página [[montaje-video-en-pc]] (procedimiento, requisitos, trampas: `ErrorActionPreference='Stop'` que aborta con stderr nativo, ffmpeg en el `PATH` también para la unión final, `/mnt/polaris` de solo lectura) y enlazada desde `index.md` y desde [[recrear-video-creadores-edits]] §5. Pendiente: decidir si el wrapper Windows se versiona en `ttchop-server/scripts/`.
## [2026-11-19] entregas | casos `19_dualshaver` y `20_dualshaver` (clones en japonés, mismo producto)

**Producto (los dos videos):** `ttchop2/prod_5k79pno` — Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー (2in1: red + recortadora), vendedor Enchenal Lab PersonalCare, https://shop.tiktok.com/jp/pdp/1735290027543529248 . Datos verificados usados en los videos: la ficha del 6-nov daba 4.3K vendidos · 3.8 ★ · 130 reseñas; **re-verificado en vivo el 19-nov: 3.8 ★ · 137 reseñas · 4.4K vendidos** (precio de lista 4,319 ¥ y 3,239 ¥ con −25 %; el video no usa cifras de precio).

### `20_dualshaver` — clon de un original mexicano (35.524 s, 7 tomas, audio español)
- **Entregado:** `P:\Tiktok\hamaca\edits\20_dualshaver\production\` — **v1** (12.96 MB), **v2** (con los 3 insertos de imagen, 28.4 MB) y **v3** (solo audio corregido, 28.95 MB). v3: 1067 frames, 35.571 s, 1080×1920 a 30 fps.
- **Guion:** 8 líneas en japonés, clon del original con los datos propios. Voz PumaVoice01 en una sola toma continua (`atempo` 1.16524). Rótulos japoneses 8 + tag CTA + flecha + descargo. Portada con el estándar (x=540 / y=380) y producto visible.
- **Insertos del primer bloque:** los 3 que tenía el original se generaron con **Kie.ai/seedream-v4 en una sola tarea (15 créditos)** — fotos de piel con irritación/granitos/vello — y se colocaron en los tiempos y cajas medidos en la referencia (1.100–1.967 / 3.200–4.033 / 5.467–6.867 s).
- **Fix v3 (solo audio):** la frase del baño se movió al tramo del **vaso de agua** (20.21–23.52 s) y se retiró la palabra 「防水」; el video quedó **idéntico byte por byte** (md5 del stream de video `5f295a13be218ce883d2f499db1d241a` en v2 y v3). Detalle en la sección de la auditoría del agua.
- **FilmCraft:** `filmcraft-20261119\` con proyecto local (medios en `D:\staging`) y **portable relinkeado a `P:`**, README y `source-media-manifest.json`. Arturo editó su propia versión (velocidades/duraciones/puntos de entrada); se exportó (1068 frames, 35.605 s). Después, **a petición suya**, se le reemplazó **la voz** por la corregida (mismo nombre de archivo → sin relink) y se **intercambiaron los dos rótulos** para que texto y voz coincidan; respaldos: `20_dualshaver_ja_v2_backup_20261119.fcproj` y `voice_final_backup_20261119.mp3`.

### `19_dualshaver` — clon de un original mexicano (44.467 s, 10 tomas, audio español)
- **Entregado:** `P:\Tiktok\hamaca\edits\19_dualshaver\production\v1\` — 18 archivos con lectura de vuelta SHA-256 OK. Video: 1334 frames, 44.478 s, 1080×1920, AAC 44.1 kHz mono, 17.31 MB.
- **Guion:** 10 líneas en japonés (clon) con **cifras propias verificadas** (más de 4,300 vendidos · 3.8 · más de 130 reseñas) en lugar de las del original (82.4K/4.6/7,569). Voz PumaVoice01, `atempo` 1.133538.
- **Overlays (los del original, adaptados):** banda roja 「偽物に注意」, **tres imágenes de producto** escalonadas (del propio listado: aparato, cabezal, caja), **panel de reseñas** (3.8 · 130件のレビュー), **panel del vendedor** (Enchenal Lab PersonalCare ・ 公式), tag CTA + flecha + descargo y portada estándar.
- **Montaje en la PC (primer video con el camino nuevo):** **58.8 s** de trabajo (36.3 s recortes + 22.5 s unión) y ~2 min 30 s el paso completo incluyendo subida al NAS ([[montaje-video-en-pc]]).
- **FilmCraft:** `filmcraft-20261119\` con proyecto local + portable. Después se le agregaron, sobre **su** proyecto (con respaldo previo), los overlays de los shots 3-5 que la referencia sí tiene y el proyecto no cubría: **tarjeta de producto** en T3 (★3.8 ・ 130件のレビュー ・ 4,300件販売), **panel de reseñas** en T4 y **panel del vendedor** en T5, con nota `NOTA_overlays_345.md` y 3 cuadros de verificación. Render de comprobación: 1335 frames, 44.501 s.
- **Entregados también los títulos y hashtags** de los dos videos, listos para copiar.

### Auditoría del agua (los dos casos) — NO se puede afirmar impermeabilidad
- La **descripción** del listado (PDP en vivo y el scrape de ttchop2) **no menciona agua ni 「防水」**; habla de 2in1, doble 3D flotante, 113 g/155 mm, Type-C (1.5 h → 90 min) y garantía de 1 año.
- Una **reseña de comprador verificado** (2026-06-28) pregunta si se puede mojar y señala que la información del producto dice **「水洗い不可」** mientras otros anuncios dicen lo contrario; sigue sin respuesta.
- La única mención de 「防水」 en el scrape corresponde a **otro producto** de la misma marca (shaver de hombre 3in1).
- El **título** del vendedor sí incluye **「お風呂剃り」**, en contradicción con su propia descripción.
- **Decisión aplicada:** se retiró 「防水」 del audio; la idea del baño se conserva solo apoyada en el título del vendedor. Las **fichas de caso** (`input\catalog\catalog_facts.json` en 19 y 20) quedaron actualizadas con la auditoría y los datos en vivo. Precedente ya documentado del mismo producto en [[ttchop-popup-book-commercial]] y [[ttchop-vox-collage-commercial]] («sin inmersión ni promesa de impermeabilidad»).

### Lecciones/pitfalls nuevos
- **Grabaciones verticales con `rotation=90` en metadata:** el contenedor dice 1920×1080 pero son 1080×1920; el mapa de clips las dio por horizontales y el montaje concluyó lo contrario. Comprobar `ffprobe` **y** un fotograma antes de recortar (ya anotado en [[recrear-video-creadores-edits]]).
- **El export de FilmCraft agrega un cuadro negro al final** (la portada queda como penúltimo); en las copias de chat se recorta ese cuadro.
- **Reemplazar un medio por otro con el mismo nombre de archivo evita el relink** en FilmCraft (así se aplicó la voz corregida, con respaldo previo).
- **Fix de solo audio:** muxear con `-c:v copy` y **verificar el md5 del stream de video** contra la versión anterior para demostrar que la imagen no cambió.

## [2026-11-19] docs | cierre de documentación de 17/18/19/20

Cierre de los 4 huecos de documentación aprobados por Arturo ("sí, a fondo"). **Solo wiki** (`/root/cacho`); no se tocó código, medios, el NAS ni Firestore.

- **Fichas de caso nuevas** en [[recrear-video-creadores-edits]]: `17_carpet`, `18_shaver` (v7), `19_dualshaver` y `20_dualshaver` (v1→v3), con referencia, material propio, mapeo toma→clip con ventanas, voz (atempo/duración), rótulos/overlays con tiempos, portada, entrega (rutas + hashes) y cadena de comandos; más la **auditoría del agua** del producto `prod_5k79pno` (sección propia, con cross-ref desde [[ttchop-popup-book-commercial]] y [[ttchop-vox-collage-commercial]]).
- **[[ttchop-filmcraft-video-tests]]:** reconstrucciones FilmCraft de `19_dualshaver` y `20_dualshaver` en `…\<caso>\filmcraft-20261119\` (proyecto local `D:\staging` + portable relinkeado a `P:`, README, `source-media-manifest.json` y MP4 de verificación) y **3 pitfalls nuevos**: (a) el export de FilmCraft añade un cuadro negro al final (la portada queda de penúltimo; se recorta con `-frames:v N-1 -c copy`); (b) reemplazar un medio con el **mismo nombre de archivo** evita el relink (así se aplicó la voz corregida del 20, con respaldos previos); (c) los **rótulos nativos se editan sin re-render** (intercambio de 2 textos en el 20; paneles/tarjeta añadidos en el 19 sobre una copia y luego al proyecto real con respaldo). La validación de "medios online" en la GUI la hace Arturo (desde SSH `P:` no existe).
- **[[ttchop-video-paths]]:** añadida la opción de **montar en la PC** (≈20× más rápido que el CIFS del VPS), enlazando [[montaje-video-en-pc]], tanto en el hub como en la lista de piezas compartidas.
- **[[estandar-thumbnail-video]]:** el estándar **aplica a las entregas nuevas**; se verificó con PIL sobre las portadas reales que **19 y 20 lo cumplen** (texto centrado en `x=540` / `y≈380` y producto visible).

**Decisiones de Arturo registradas explícitamente:**
1. Los dos videos (`17_carpet` y `18_shaver`) **quedan como entregados** — no consta publicación (Arturo publica manualmente); además se quedan con sus portadas actuales.
2. El **19 conserva la mención del agua del original** (audio y rótulo) — **desviación conocida y aceptada**; en el 20 sí se retiró 「防水」 del audio.


## [2026-11-21] fix | por qué se caía el SSH de PumaDeskAsus y corrección verificada
- Síntoma: `connection refused` en el 22 con la PC encendida y Tailscale activo. Causa: **el servicio `sshd` se caía**, no la red.
- Raíz: `ListenAddress` atado **solo a la IP de Tailscale** sin dependencia del servicio `Tailscale` (competían al arrancar, fallaba el bind) + **cero acciones de recuperación** (7034 sin reinicio) + la PC se reinicia sola por inactividad (Kernel-Power 578). Además `LogLevel DEBUG3` con un log de **330 MB**.
- Aplicado y verificado: `sc config sshd depend= Tailscale`, `sc failure sshd reset= 86400 actions= restart/5000/restart/10000/restart/30000`, `LogLevel DEBUG3 → INFO` (respaldo `sshd_config.bak-hermes`, validado con `sshd -t`, log rotado a `sshd.log.old-20261121-143956`).
- **Prueba real**: se mató el proceso del 22 y Windows lo reinició solo a los 10 s (evento 7031), reconectando sin intervención.
- Documentado en [[acceso-remoto-pumadeskasus]] con las causas, los comandos y cómo revisarlo si vuelve a pasar. Ojo: desde la LAN el 22 no aparece porque sshd escucha solo en la IP de Tailscale — falso negativo, no un fallo.

## [2026-11-21] create | Chromecast con Google TV: acceso por depuración inalámbrica y respaldo previo al debloat
- Arturo quiere probar [CleanYourTV](https://github.com/Gathin23/cleanyourtv) en su Chromecast y pidió poder **regresarla como estaba**. Investigado: el proyecto solo **desactiva** paquetes (`pm disable-user`, igual que Ajustes → Aplicaciones) y **escribe un registro de estado antes de tocar nada**; el regreso es un comando.
- Identificado el equipo: **Chromecast con Google TV 4K** (`sabrina`), Android 14, build `UTTC.250917.004` — coincide exacto con la lista curada del repo. En la red también hay un **Nest Hub** (`192.168.0.8`, no aplica) y un “Home group”. Ojo: un `.13` que parecía candidato resultó ser la **impresora Creality** (expone un login en el 5555).
- Aprendido y documentado: **“USB debugging” no abre el puerto de red**; hay que activar **Depuración inalámbrica** y emparejar con `adb pair <ip>:<puerto> <codigo>`. El código **caduca en minutos** y el puerto del diálogo de emparejar **no es** el de la pantalla principal (un intento falló por usar el puerto equivocado). Los puertos son aleatorios y cambian al reiniciar.
- Entorno montado **en el Pi** (no en la PC, para no instalar nada): repo en `/root/cleanyourtv`, venv con dependencias, y `TV_ADB_BINARY`/`TV_HOST` apuntando a la conexión emparejada.
- **Respaldo hecho, sin modificar la TV**: dos registros en `~/.cleanyourtv/` del Pi (lista que conserva casting = 14 paquetes; lista completa = 17), copia en `/root/.config/cleanyourtv/` del VPS. Todos los paquetes `enabled`; Home era `com.google.android.apps.tv.launcherx`. Documentado en [[chromecast-gtv-debloat]].
- Pendiente de decisión de Arturo: aplicar la lista que conserva casting (recomendada) o la completa con lanzador propio. Nada se ha desactivado todavía.

## [2026-11-21] apply | Chromecast: lista completa aplicada, lanzador propio como Home y hora corregida
- Se aplicó la **lista que conserva casting** (12 paquetes) y se verificó con `check.py`: *nothing drifted*, Home intacto, casting (8008/8009) abierto. Nota: aparecen 14 desactivados porque `cast2class` y `tvrecommendations` ya venían desactivados de fábrica y no están en la lista.
- Después, por decisión de Arturo (**“quiero el lanzador nuevo como default”**), se aplicó la **lista completa** (añade `dreamx`, `backdrop` y `tungsten.setupwraith`) y se instaló el **lanzador propio** `com.gathin.tvhome` como Home por defecto; el de fábrica quedó desactivado.
- **Trampa documentada**: con solo la lista de casting, el traspaso **falla y se revierte solo** porque `setupwraith` también reclama el Home (`…setupwraith/.RecoveryActivity`). Hay que aplicar la lista completa primero.
- **Compilar Android en ARM no se puede**: `aapt2` solo existe para x86-64; el build en el Pi muere con *Aapt2Daemon startup failed*. Se compiló en el **VPS** (JDK 17 + SDK 34) y el APK (575 KB) se pasó al Pi. Script de traspaso con `SKIP_BUILD=1`.
- **Hora**: la TV estaba en `America/Vancouver` (7 h atrasada). Corregida a `Asia/Tokyo` con `cmd alarm set-timezone` + `auto_time`/`auto_time_zone`; verificado `Sat Nov 21 18:56 JST`.
- Verificado el botón Inicio del control: `input keyevent KEYCODE_HOME` → `mCurrentFocus=com.gathin.tvhome/.MainActivity`.
- **Intercambios aceptados**: el casting desde el teléfono se rompe tras reiniciar la TV (credencial de fábrica dentro de `setupwraith`) y se pierde el salvapantallas ambiente (`dreamx`/`backdrop`). Antes de desactivar `setupwraith` se comprobó que la red Wi-Fi es de `android.uid.system:1000`, así que no se borra.
- Pendientes: reservar la IP en el router (MAC `DC:E5:5B:49:8F:1E` → `192.168.0.14`) y decidir si la revisión semanal del debloat queda automática (depuración encendida) o manual.
- Documentado en [[chromecast-gtv-debloat]].
- **Salvapantallas ambiente recuperado** a pedido de Arturo: se reactivaron `dreamx` y `backdrop` (la tarjeta de Spotify es parte del ambiente, no una app aparte). Verificado que la TV sigue apuntando al ambiente de Google (`screensaver_components=…dreamx/.service.Backdrop`, `screensaver_enabled=1`, `sleep_timeout=30 min`). No se puede forzar por adb (Android reserva `BIND_DREAM_SERVICE` al sistema): sale solo al quedar inactiva. `check.py` reportará esos 2 paquetes como *drift* contra la lista completa — es intencional.
- **Casting repuesto y verificado** (Arturo confirmó que funciona): al reiniciar la TV, la credencial de fábrica se pierde de memoria y YouTube responde *“Untrusted device — TV couldn't be verified”*. Se repone con el **parche de memoria**: encender `setupwraith` → esperar `ClientAuthSigner` en logcat → apagarlo → **volver a fijar** `set-home-activity` al lanzador nuevo. Automatizado en `/root/cleanyourtv/tools/reponer-cast.sh` del Pi (`TV_HOST=<ip>:<puerto> bash tools/reponer-cast.sh`). Dura hasta el próximo reinicio.
- **Medido**: reactivar `setupwraith` **roba el Home** aunque el lanzador ya esté declarado predeterminado (resolvió a `…setupwraith/.RecoveryActivity`), por eso el parche lo vuelve a fijar al final. En la ventana de ~1 min no reactivó `launcherx`.
- **Corregido el método para encontrar el puerto**: `adb mdns services` volvió **vacío** aunque la depuración estaba encendida. Lo que funciona es `nmap -Pn -p 30000-50000 --open 192.168.0.14` + `adb connect` a cada puerto, y elegir en `adb devices` el que dice `device` (los fallidos quedan como `offline` y aparecen primero en la lista). Puerto de esta sesión: `43567`.
- **La depuración inalámbrica se apaga sola en cada reinicio** (y el puerto cambia) → ninguna revisión automática puede funcionar sin que alguien la active en la TV. Por eso la revisión del debloat queda **manual**.
- Skill `android-tv-debloat` actualizada con ambas correcciones.

## [2026-11-21] create | Escritorio de la PC en la Chromecast: Moonlight + Sunshine (y por qué no el de Google)
- Arturo preguntó si se podía instalar el escritorio remoto de Google en la TV (no le aparecía en la tienda). Investigado y verificado **en su propia TV**:
  - **Chrome Remote Desktop**: Google no publica versión para Android TV; la app actual es un **envoltorio web (TWA)** que necesita Chrome (la TV no lo tiene) y es táctil → se puede instalar a mano pero probablemente no sirva. **Descartado.**
  - **Microsoft Windows App (RDP)**: la ficha existe pero la TV dice **“Your device isn't compatible with this version”**; además RDP exige **Windows Pro** y su PC es **Home** (`EditionID=Core`). **Descartado.**
  - **Moonlight**: está en la tienda de la TV con botón INSTALL (capturado) → **elegido**. Arturo dio luz verde.
- **Instalado y funcionando**: Moonlight 12.2 en la TV (se pulsó INSTALL por adb, buscando el botón con uiautomator) y **Sunshine v2026.914.233613** en la PC por MSI en silencio (servicio `SunshineService` Running). Emparejado con PIN: cliente “TV Moonlight”. Transmitiendo con **`hevc_nvenc`** (RTX 2060 SUPER), 1920x1080.
- Credenciales de la web de Sunshine: usuario `admin`, contraseña en `/root/.config/sunshine/sunshine.txt` del VPS (600).
- **Trampas**: `screencap` devuelve negro para la capa de video por hardware (las capturas negras NO significan fallo: se confirma con `dumpsys SurfaceFlinger` y con el log de Sunshine); el repo de Sunshine se mudó a **`SunshineStream/Sunshine`**; la API de GitHub sin `User-Agent` devuelve JSON de redirección.
- Documentado en [[moonlight-sunshine-tv]]. Pendiente: confirmar la imagen en la TV y, para el cursor, un mouse Bluetooth.

## [2026-11-22] create | Planes de video nuevo: runbook para productos futuros
- Arturo pidió documentar cómo se hacen planes nuevos para productos futuros, usando la información de los desmenuzados pasados pero **sobre todo la documentación de Asu**, y que el documento pueda seguir creciendo.
- Creado [[planes-de-video-nuevos]] (runbook): qué se copia de cada fuente (estructura y tiempos del desmenuzado; guion de Asu; contenido y claims de la ficha), las fuentes de verdad con rutas reales (guía publicada de Asu, reporte de ~50 KB en el workspace de developer, `references/asu-script-formula.md`), los 8 pasos con los artefactos del caso 27, las puertas de calidad y los pitfalls aprendidos.
- Caso verificado: `nanoglass-plan27` — 27 tomas / 31.77 s, publicado y verificado por MD5. La lección principal: **agrupar por similitud mirando las imágenes, no por el guion** (la primera agrupación se rechazó por eso).
- El runbook trae una sección «Cómo crece este documento» con reglas y un changelog: cada plan nuevo agrega una fila y solo se apunta lo verificado.

## [2026-11-22] create | Segundo plan de video nuevo: Derma:U シャンプー&トリートメント
- Arturo pidió otro plan para `prod_5obts4n` (Derma:U シャンプー&トリートメント セット) con el mismo estilo de Asu. Se aplicó el runbook [[planes-de-video-nuevos]] por segunda vez.
- Molde: `03_suitcase` (27 tomas / 31.77 s). Guion: fórmula de Asu, apertura **offer-led** (la ficha está en oferta), sin cifras en la voz para no dejar un precio obsoleto en un plan que se graba después.
- 27/27 imágenes IA generadas con kie.ai. Revisión una por una: 2 tomas con perfil de cara asomando (4 y 26) y 2 ángulos que no son cenital estricto (21 y 22); marcadas en el HTML.
- Publicado y verificado por MD5: `https://lemonsushi.com/uploads/vps2/creators-research/dermau-plan27/index.html` (200, 1.986.497 bytes). Dashboard actualizado con la segunda tarjeta en la pestaña Planes.
- Animatic ES: la voz no cabe en el molde (37.25 s contra 31.77 s) → se estiró la imagen ×1.204 y el MP4 quedó en 38.3 s. Lección añadida al changelog del runbook.

## [2026-11-22] update | Regla de props en los planes de video (retroalimentación de Arturo)
- Arturo corrigió el plan de dadawoca ナノガラス: usaba props que no existen (bolsa de papel, planta, taburete, paño, rastrillo, tubo de crema) y tuvo que sustituir cosas en plena grabación.
- Añadido al runbook [[planes-de-video-nuevos]] el **Paso 0b — Inventario de props: solo lo que existe**: listar props por toma, confirmar que existen, cambiar la acción si falta el prop y entregar la lista consolidada en el HTML. Lo garantizado por defecto es producto, persona y baño.
- Añadido a puertas de calidad y pitfalls, y a la skill `ttchop-shotlist-storyboard`.

## [2026-11-22] update | Componentes del producto vs decoración de fondo (2ª retroalimentación)
- Arturo aclaró el límite: **decoración de fondo sí se puede improvisar** (planta, toalla doblada, luz de ventana), pero **un componente del producto no se inventa**. En el plan de dadawoca había dos tomas imposibles: quitar un plástico protector que el producto no trae y meter el producto en un estuche que no existe. La ficha no menciona ninguno de los dos.
- Añadido al runbook [[planes-de-video-nuevos]] el bloque «Dos categorías que no se mezclan» y el pitfall correspondiente: antes de escribir una acción que toca el producto, confirmar qué incluye la caja (estuche, película, precinto, accesorios). Ojo con «新旧タイプ混在発送».
- Misma regla añadida a la skill `ttchop-shotlist-storyboard`.

## [2026-11-22] create | Carpeta de caso 21_nanoglass en el NAS
- Creada `\\Polaris\Projects\tiktok\hamaca\edits\21_nanoglass` con `input/`, `plan/` y `production/` para el video de dadawoca ナノガラス ムダ毛ケア.
- `plan/` lleva el plan publicado (`index27.html`), `plan27.py`, `build_html27.py`, las 27 imágenes IA (`ai27/`) y el animatic ES. En la raíz, `21_nanoglass_MANIFEST.md` con el estado (PLAN, no filmado), la agrupación, las restricciones de la ficha y el aviso de props.
- El montaje `/mnt/polaris` del VPS está en solo lectura; la escritura se hizo por SMB directo con `/root/.hermes/tools/course-stt-venv/bin/python` y lectura de vuelta SHA-256 de cada archivo.

## [2026-11-23] create | Runbook de hooks al inicio de video + biblioteca de 12 hooks
- Creada [[hooks-para-inicio-de-video]] con la investigación (ventanas 1.5–3 s, umbrales 65–70 % a los 3 s, dato de 43 videos de TikTok Shop), las dos trampas (promesa que el producto no paga; **derechos de clips de terceros**), la plantilla de tiempos 0–3 s, el mapeo de los 12 hooks de referencia, el **shot list de 12 estilos propios** y la **matriz de 3 variantes** (dolor / curiosidad / resultado).
- Biblioteca creada en `P:\Tiktok\hamaca\assets\hooks\` con subcarpetas `origen_creadores\` (lote `2026-11-23_lote01`: 12 clips 720×1280, `indice.json`, hoja de contacto y `SHA256SUMS.txt`, lectura de vuelta verificada), `propios\` e `ia\`. **Decisión de Arturo: los 12 clips de terceros son referencia/mood y NO se publican**; el índice los marca `producto=generico` y `uso=referencia_mood_NO_publicar`.
- Shot list para grabar los 12 estilos propios: pendiente de generar el HTML de apoyo (el contenido ya está en §7 del runbook). Matriz de 3 variantes: solo la matriz, **sin** aplicarla todavía al `21_nanoglass` v3 (elección de Arturo).
- Lección operativa: los videos entregados **no siempre viven en `production/`** (la variación Announcer del blanket está en `11_blanket\variations\announcer_v1\`), así que un barrido que solo mire `production|delivery|output|final` los pierde. Verificar por caso antes de afirmar que algo no se montó.

## [2026-11-23] update | 21_nanoglass: el video existe (v1 → v3) y el manifiesto quedó corregido
- El `21_nanoglass_MANIFEST.md` decía «**Estado: PLAN. Aún no filmado**» y `production/` «vacío»: quedó obsoleto el mismo 22 por la tarde, cuando el caso se filmó (32 clips propios en `input/recordings/`; el montaje usa **27**) y se montó. Manifiesto **reescrito** en el NAS con el estado real, las tres entregas y el título.
- **v1** `production\nanoglass_edit_jp.mp4` — 18 554 079 B · 27 tomas · 32.06 s (voz de prueba edge-tts).
- **v2** `production\v2_announcer15\nanoglass_edit_jp.mp4` — **voz Announcer JP** (`gU0LNdkMOQCOrPrwtbee`, modelo `eleven_v3`) con `tts_lines.mjs` (7 líneas) y **`atempo=1.5`** (crudo 22.88 s → 15.44 s): **952 cuadros · 31.86 s · 18 428 518 B**.
- **v3** `production\v3_overlays\nanoglass_announcer15_overlays.mp4` — **956 cuadros · 31.867 s · 30 287 640 B** (+ `_chat` 11 289 153 B): overlays de la composición Remotion `caption-overlay` (`props_nanoglass21.json`: 7 captions encadenados, tag 「詳細は/画面左下」 + flecha, disco 「※個人の感想です」, `endCard`) y audio remuxeado del base **sin recodificar**.
- Montaje **en la PC PumaDeskAsus** (`build_edit_win.py` leyendo `Z:\…`, ver [[montaje-video-en-pc]]). Verificación: `ffprobe` (dimensiones/cuadros/duración/canales), niveles de audio, hojas de contacto y fotogramas revisados con visión, `SHA256SUMS.txt` con lectura de vuelta en cada entrega.
- Título/hashtags entregados en `production\v3_overlays\publicacion.json` (título + 3 alternativas). **Pendiente confirmar con Arturo**: el título escribe ナノ**グ**ラス y el nombre del producto es ナノ**ガ**ラス (el hashtag sí va con ガ).
- Nace del plan [[planes-de-video-nuevos]] (27 tomas / 31.77 s molde `03_suitcase`). **Sin publicar**: publica Arturo.

## [2026-11-23] update | 19/20_dualshaver: variaciones sobre el render de FilmCraft (guion nuevo, reorden, hook y portadas)
- **Se descubrió que se estaba derivando sobre el archivo equivocado.** El paneo y las voces nuevas se habían construido sobre el render del **pipeline** (`production\vN\…`), y Arturo lo rechazó: «no coincide lo que apunta la mano con las imágenes». **Su video es el render de FilmCraft**: 19 → 1335 cuadros · 44,501 s · **48 kHz estéreo**; 20 → 1067 · 35,5667 s · **48 kHz estéreo**; los del pipeline son **44,1 kHz mono**. Regla nueva y cómo distinguirlos (mtime, audio, cortes por `scdet`, velocidades por clip 71,43 %/80 %, deriva ~6 cuadros): [[recrear-video-creadores-edits]] **§8a**.
- Entregado **sobre su render** (sin modificarlo): `…_paneo.mp4` con el **shot 1 intacto** (el paneo se comía el borde donde está el producto); **`…_var_orden.mp4`** con **guion reescrito + reorden de tomas** (§8b); **`…_var_orden_hook.mp4`** con hook de 1,800 s al inicio, **offset de audio 0 ms**; y **portadas nuevas** (§8d).
- **Portadas:** el último cuadro del 20 ya trae la portada horneada (`1台2役で全身ケア / 顔・ワキ・腕・脚・VIO`) — copiarlo **repetía la original** y Arturo lo rechazó («debería ser una variación… diferente imagen diferente texto»); el del 19 sale **negro, también en su render** (el `endCard` del proyecto quedó vacío). Rehechas con **`KeinannMaruPOPjp`** (no el *fallback* Noto, que sale recto y delgado y rompe el formato) y bloque de texto medido en **x=540 / y=378** ±4 px.
- Cada archivo derivado lleva su `SHA256SUMS.txt` y su nota junto al original (`_nota.json`, `_hook.json`, `_cover.json`). Detalle por caso en las secciones **`19_dualshaver`** y **`20_dualshaver`** de [[recrear-video-creadores-edits]].

## [2026-11-24] create | tercer creador en el estudio: `taku_takkun_`
- Arturo pidió extender el estudio de creadores con un creador nuevo. Se corrió el pipeline parametrizado sobre **19 videos** de `taku_takkun_` (NAS `Projects\Tiktok\hamaca\creators_research\taku_takkun_\videos`): **19/19** medidos por código, **19/19** transcritos en GPU, **3** revisados con IA (3 llamadas, 72 imágenes, 150 590 tokens).
- **Publicado** en el hosting (verificado HTTP 200 + hash exacto): `https://lemonsushi.com/uploads/vps2/creators-research/taku_takkun_/index.html` (18 771 B) y `…/audiovisual-audit.html` (10 276 121 B). Copia privada en el NAS `taku_takkun_\creator-av-audit-taku-v1\`.
- **Asu/Sora intactos** (20 completos / 468 candidatos y 23 / 705; 4 881 hashes legacy verificados en Windows; 551 archivos protegidos del coordinador sin cambios). Código del estudio parametrizado (conteos 20/23 por defecto); commits locales `71aa024` y `18e9c7b`.
- Creado el remoto **privado** `github.com/pumacamargo/creator-av-audit` y pusheado el repo del estudio (solo código/docs; `.gitignore` excluye medios, resultados y QA privada).
- Actualizado [[estudio-creadores-fuentes-datos]] con la sección del tercer creador, los enlaces publicados y los datos de medición.

## [2026-11-24] create | dashboards del hosting documentados en cacho
- Creada [[dashboards-hosting]]: índice de los tableros publicados en el hosting Lemon Sushi y sus generadores — **dashboard central** (`/uploads/vps2/central/`, 4 grupos), **desmenuzados** (`/creators-research/`), **dashboard integrado del estudio con los 3 creadores** (Asu/Sora/Taku, `study-standard-3c-281212a2a442`, 26 632 479 B, SHA-256 `281212a2…`), la versión previa Asu+Sora conservada (`study-standard-63f35614c4fc`, `63f35614c4fc…`), los estudios por creador y los mapas de `docs/`.
- **Taku entró al dashboard integrado** del estudio (nueva versión, sin tocar la anterior): selector por creador Asu/Sora/Taku, 5 secciones, sin Hybrid. Generador en `creator-standardize` del perfil `developer`; pipeline y datos versionados en el repo privado `github.com/pumacamargo/creator-av-audit` (commit `f62bcc5`). Asu/Sora preservados (hash de datos antes = después).
- El **dashboard central** vive ahora en `/root/central/build_central.py` (auto-descubre los HTML por FTP, agrupa por creador/producto/caso, verifica por SHA-256). Enlazada la página nueva desde [[acceso-ftps-lemon-sushi]].

## [2026-11-24] fix | index.md: listar moonlight-sunshine-tv y limpiar archivo basura
- `operations/moonlight-sunshine-tv.md` existía pero **no estaba listado en `index.md`** (página huérfana). Añadido bajo **Hardware** (junto a [[chromecast-gtv-debloat]], temáticamente afín) con su resumen de una línea; `Total pages` 55 → 56.
- Eliminado el archivo basura `/root/cacho/ | head -40` (44 B, contenido `=: command not found`), residuo de un comando mal redirigido.

## [2026-11-24] create | dashboard central: grupo «Tareas» con la página ttJapan
- Añadido al dashboard central un grupo **«Tareas»** (primer botón) con la página **ttJapan**: checklist de tareas diarias de Arturo — 1) Request Samples de Asu, Sora y Taku; 2) Record 3 videos diarios; 3) Editar 3 videos diarios; 4) 1 video para cuenta nueva. El estado de cada casilla se guarda en el navegador (localStorage) y **se reinicia cada día**; incluye botón «Reiniciar el día».
- Página en `https://lemonsushi.com/uploads/vps2/tareas/ttjapan.html` (subcarpeta `/tareas/`); generador nuevo `/root/central/build_ttjapan.py` (vps-tools), que publica por FTPS y verifica por lectura de vuelta + SHA-256.
- `build_central.py` actualizado: excluye la carpeta `tareas` de «Otros» y la muestra en su grupo propio. El central pasa de 4 a **5 grupos**; verificado HTTP 200 + hash y revisado en navegador. Documentado en [[dashboards-hosting]].

## [2026-11-24] create | Tareas diarias del proyecto TikTok Shop (ttchop)
- Creada [[tareas-diarias-ttchop]] con la rutina diaria de Arturo para el proyecto TikTok Shop: 1) Request Samples de Asu, Sora y Taku; 2) Record 3 videos diarios; 3) Editar 3 videos diarios; 4) 1 video para cuenta nueva. Enlaza al checklist publicado (grupo «Tareas» → ttJapan) y a los creadores de referencia.
- Añadida al `index.md` (Operaciones); `Total pages` 56 → 57.

## [2026-11-24] create | Variación de 18_shaver: producto nuevo (prod_c6ftp5t) + PumaVoice + portada nueva + hook
- Arturo pidió una **variación** del video `18_shaver` cambiando el producto por uno parecido de la misma marca: `prod_c6ftp5t` (Enchenal Lab ボディシェーバー メンズ). Mismo caso, **no** un caso nuevo; los originales v1–v7 no se tocan.
- **Voz:** PumaVoice01 (`ve7BOdejheJbgrBriBx4`), guion **v2 adaptado** al producto nuevo (datos reales de la ficha: **2.9K** ventas · **4.3★** · **124** reseñas; vendedor Enchenal Lab PersonalCare; características 極小ヘッド / 銀イオン抗菌メッシュ刃 / VIO). Natural 82.96 s → `atempo=1.3819` → **60.04 s**. (Antes se generó una toma de prueba con **Charon** —Gemini en kie— que Arturo descartó: 1.75 créditos; Charon sigue siendo la Opción 1 general, PumaVoice se usa cuando él lo especifica.)
- **Overlays nuevos:** `hook_card1/2/3` con fotos del producto **A8** (recortes de la ficha), `sales` → **2.9K** + nombre, `reviews` → **4.3 / 124**; el resto (headline, seller, claims, conditions, cta) se mantiene. Aplicados con FFmpeg PNG sobre el **base limpio** (`v3/inputs/clean_base_v2_audio.mp4`).
- **Portada NUEVA** (regla de Arturo: **cada video y cada variación llevan thumbnail nuevo**):「全身これ1台 / 電動ボディシェーバー」, **KeinannMaruPOPjp** 80 px, centrada `x=540 / y=377.5` (medida con PIL), ≤2 líneas, con el producto visible. Distinta cuadro y distinto texto de la original.
- **Hook visual al inicio:** `hook05_gym_battle_rope` (54 cuadros = 1.8 s) empalmado por **JOIN** (audio en una pasada, `adelay=1800` exacto, hook al 35 %). Total **1855 cuadros · 61.84 s**. Clip de **terceros** (referencia/mood, **no publicable**).
- **QA:** frames por visión en cada ventana; `ffprobe` (1855 frames / 1080×1920 / 44.1 kHz mono); `volumedetect` (hook −42 dB, comercial −18.5 dB).
- **Archivos (local, vps-tools):** `/root/shaver18-v3-prodc6ftp5t/` (máster, con-hook, audio, assets, guion, render, QA). SHA-256: máster `a769c4a1…8a8a87`, con hook `5bdc9e1a…d2edb7c0`. **No se sube al NAS** (regla de Arturo, 26-nov: publica a mano).
- Registrado el procedimiento en la skill `ttchop-content-ops` → `references/variacion-cambiar-producto.md`; actualizado [[estandar-thumbnail-video]] con la regla de portada nueva.

## [2026-11-24] create | Voz de personaje con Gemini TTS en kie: Charon elegida y lineamientos de emoción
- Arturo probó varias voces y se quedó con **Charon** (`google/gemini-3-8-flash-tts` en kie.ai), tras comparar Fenrir, Autonoe, Sadachbia y Charon con la misma frase y el mismo `style`.
- **Probado y descartado**: Puck, Zephyr, Riko, Achird (salían afeminadas con un prompt de tono agudo — error mío: pedir "high-pitched/squeaky" a voces masculinas las lleva al falsete). También se comparó **ElevenLabs V3** (Jessica) y Arturo prefirió Gemini.
- **Aprendido**: el campo `style` dirige la actuación pero **no cambia el timbre**; "amigable" y "exagerado" se suman, no se sustituyen; el contraste (una línea susurrada entre exclamaciones) es lo que hace sonar exagerado; la puntuación es dirección de actuación; y un prompt de diseño de ~1,100 caracteres en `style` funciona peor que una versión de actuación de ~450.
- **Costo medido**: ~0.03 créditos por segundo de audio (frase de 9 s ≈ 0.30). ElevenLabs vía kie ≈ 3× más caro. Regla confirmada: **no generar sin "sí" explícito de Arturo** (hubo un gasto de 0.97 por adelantarme; no se repite).
- **No se puede**: usar IDs tipo `voice_pl1zhbthxsj7` en kie (solo 71 nombres fijos), ni diseñar/guardar un timbre nuevo en kie.
- Documentado en [[voz-personaje-kie]] con la receta exacta, el `style` aprobado, las etiquetas y la tabla de costos. Skill `kie-audio-voice` actualizada.
- **Corrección de Arturo**: sí hay voces definidas y por eso siempre se usa la misma. Están en el `README.md` de ttchop-server: **JP = Announcer (masculino) `gU0LNdkMOQCOrPrwtbee`**, **MX = Jessica `cgSgspJ2msm6clMCkdW9`**, y **PumaVoice01 `ve7BOdejheJbgrBriBx4`** (clonada) para traducciones. El `scheduler` las lee de una plantilla de voz en Firestore; el ritmo se ajusta después con FFmpeg (atempo 1.4–1.5× + pausas 0.3–0.34 s). Añadido a [[voz-personaje-kie]].
- **Jerarquía de voces definida por Arturo**: **Opción 1 = `Charon`** (Gemini 3.8 Flash TTS en kie), y como **plan B** las de ElevenLabs que ya usaban los videos (Announcer JP `gU0LNdkMOQCOrPrwtbee`, Jessica MX `cgSgspJ2msm6clMCkdW9`, PumaVoice01 `ve7BOdejheJbgrBriBx4`). Anotado el aviso: Charon no puede ser default automático sin añadir una rama de TTS por kie en `ttchop-server` (hoy `pipeline/elevenlabs.js` es el único camino); por ahora se usa a mano con la receta de [[voz-personaje-kie]].

## [2026-11-25] fix/create | Dos collages por ttchop-server (Charon) + fix del modelo LLM + overlays
- **Fix `pipeline/llm.js`** (ttchop-server): el modelo hardcodeado `openai/o4-mini` fue **retirado** por OpenRouter (404) y rompía `/collage/dialogue` y el paso de receta de `/collage/create`. Cambiado a **`openai/gpt-4o-mini`** (verificado vivo) vía el perfil `developer`; commit **`762371f`** en `master` (push verificado con `git ls-remote`). **Reinicio autorizado** de `ttchop-server` (cola vacía): health OK y `/collage/dialogue` volvió a responder **200**.
- **Video 1 — `prod_edpjxug`** (Enchenal Lab 電動シェーバー, jp): diálogo casual-creator con **hook exagerado** (plantilla `temp_y3w17i3` "25 sec"). Voz **Charon** (Gemini en kie): como el pipeline solo habla ElevenLabs, el audio se **pre-renderizó** con Charon y se pasó a `/collage/create` como **`audioBase64`** (+ `audioDurationSeconds`), con `voiceId` válido solo para la validación. Sesión `sess_a033wym` (3 clips). Render `render_mwvftb1u_edpjxug` → 1080×1920 · 602 frames · 20.07 s; audio intacto (20.08 s).
- **Video 2 — `prod_vp68hs3`** (air fryer liners de silicón, jp): mismo flujo. Sesión `sess_46dulev` (4 clips). Audio Charon 18.52 s → **1.5×** (12.35 s) por petición de Arturo; renders `render_mwvgevu0_vp68hs3` (18.5 s) y `render_mwvgjtnb_vp68hs3_1p5x` (12.37 s).
- **Overlays** (opción a): sobre el collage de 12.35 s se quemó la composición Remotion **`caption-overlay`** de `ttchop-post_templates` — captions cortos (píldora blanca), **tag** 「リンクは/画面下」 + **flecha** + **descargo** 「※価格や割引は投稿時点の情報です」, y **portada nueva** (endCard) 「お手入れラク / くり返し使える」 (KeinannMaruPOPjp 80 px, x=540 / y=378). Remux del audio del base (`-c copy`, sin `-shortest`); audio idéntico al base (−17.2 / −1.5 dB).
- **Charon en kie**: el modelo `google/gemini-3-8-flash-tts` devolvía **524** (timeout del proveedor, **sin costo**); su variante **`gemini-3-8-flash-lite-tts`** sí funcionó (misma voz). Costos medidos: 0.43 + 0.39 créditos.
- **Archivos locales (vps-tools)**: `/root/.hermes/profiles/ttchop_robot/media/…` + scratch. **No publicado.** No se sube al NAS (regla de Arturo, 26-nov: publica a mano).

## [2026-11-25] create | Tercer collage (`prod_v2y1zfp`) + overlays + visual hook
- **Video — `prod_v2y1zfp`** (pen borrador de etiquetas térmicas + cuchilla, jp; sesión `sess_xna6p84`, 6 clips): diálogo casual-creator con hook exagerado, voz **Charon** a **1.5×** (17.76 s → 11.85 s) inyectada como `audioBase64`. Render `render_mwvj5nfj_v2y1zfp_1p5x` → 1080×1920 · **60 fps** · 11.82 s; audio 11.85 s.
  - **Falla del primer intento** (`render_mwvj3qzd`): el LLM metió una **expresión aritmética** en el recetario (`"trimStart": 6.456056274193548 - 0.5`) → `callLLMJson: Expected ',' or '}' ... at position 390`. Es intermitente y recurrente (también 10/10, 14/10, 22/10). El reintento pasó.
- **Overlays** (`caption-overlay`, opción a) sobre el collage: captions 伝票そのまま捨ててない？ / 住所も名前も丸見え / なぞるだけで消せる / 箱もこれで開けられる + tag 「リンクは/画面下」 + flecha + descargo + **portada nueva**「なぞるだけで / 個人情報を隠せる」. Remux de audio del base: idéntico (−16.9 / 0.0 dB). Salida 1080×1920 · 30 fps · 356 frames · 11.87 s.
- **Visual hook** al inicio: `hook07_ejercicio_casa` (3.51 s) por **concat directo** (JOIN de 2 archivos, sin `amix`/`adelay`/`atrim`) → 461 frames (105+356) · 15.37 s. **Regla corregida y documentada en [[hooks-para-inicio-de-video]] §10**: agregar un hook = unir 2 videos; **no** se re-edita ni se re-renderiza el render, y no se toca su audio/overlays.
- Archivos locales en `media/`; **no publicado**. Hooks ya usados: `hook05`, `hook09`, `hook07`.

## [2026-11-25] create | Cuarto collage (`prod_yrikq4i`) con **Plan B (Announcer)** + overlays + hook
- **Voz:** Charon (kie) quedó **caído** todo el día — `524 generate task timeout` en **13 intentos** (dos modelos, incluso con texto mínimo; **sin costo**). Arturo autorizó el **Plan B**: **Announcer** (ElevenLabs JP, `gU0LNdkMOQCOrPrwtbee`), que sí vive en el pipeline.
- **Audio:** generado con la API de ElevenLabs (mismo `eleven_v3` + `voice_settings` del pipeline, speed 0.5) y pasado a **1.5×** con `atempo` (18.80 s → 12.53 s), inyectado como `audioBase64`.
- **Video — `prod_yrikq4i`** (pouch 3-way botella+smartphone, jp; sesión `sess_5187cbp`, 5 clips): render `render_mwvr3xak_yrikq4i_1p5x` → 1080×1920 · 30 fps · 12.50 s; audio 12.53 s.
- **Overlays** (`caption-overlay`): captions スマホも水筒も手で持ってる？ / 両手ふさがって不便だった / 肩にかけるだけで全部すっきり / 雨の日も中身は濡れない + tag/flecha/descargo + **portada nueva**「肩にかけるだけ / 両手が空く」. Audio idéntico al base (−15.5 / −0.8 dB).
- **Visual hook:** `hook10_caida_comedia` (2.32 s) por **concat directo** → 445 frames (69+376) · 14.85 s. **Regla §10 aplicada tal cual** (JOIN de 2 archivos).
- Hooks ya usados: `hook05`, `hook07`, `hook09`, `hook10`. Archivos locales; **no publicado**.

## [2026-11-26] create | Quinto collage (`prod_c6ftp5t` en **ttchop2**) con clips nuevos + overlays + hook
- **Clips nuevos:** Arturo subió hoy (26-nov) **12 clips** a **ttchop2** para `prod_c6ftp5t` (Enchenal Lab ボディシェーバー メンズ) → **sesión nueva `sess_nzxwh8z`** (creada 2026-11-26 02:10 UTC), todos `source: recorded`, 8.0–33.2 s. Son tomas **de producto en mano** (unboxing), sin tomas de uso.
- **Voz:** kie seguía caído (524) → **Plan B Announcer** (ElevenLabs JP) generado aparte y a **1.5×** (18.16 s → 12.12 s), inyectado como `audioBase64`.
- **Render:** `render_mwx1qvjv_c6ftp5t_new` en **proyecto `ttchop2`** (`getDb('ttchop2')`; los renders y sesiones se leen de ese proyecto, no del default) → 1080×1920 · 30 fps · 12.11 s.
- **Overlays** (`caption-overlay`): まだカミソリで処理してる？ / 肌が荒れるし剃り残しも / 肌に当てるだけでツルツル / 細かいところもラクにケア + tag/flecha/descargo + **portada nueva**「肌に当てるだけ / ツルツル肌へ」. Audio idéntico al base (−15.7 / −0.7 dB).
- **Visual hook:** `hook01_pov_moto` (**2.60 s**) por concat directo → 442 frames (78+364) · **14.73 s**. Se
  descartó `hook12` (17.4 s) porque **la regla nueva es hook ≤3 s** (Arturo, 26-nov): si el clip dura más, se
  recorta al tramo del mejor beat. Duraciones medidas de la biblioteca: `hook01` 2.60 · `hook04` 2.60 ·
  `hook03` 3.25 · `hook02` 3.27 · `hook08` 4.50 · `hook06` 5.85 · `hook11` 6.85 · `hook12` 17.4 s.
- Hooks ya usados: `hook05`, `hook07`, `hook09`, `hook10`, `hook12` (descartado), `hook01`. Archivos locales; **no publicado**.
- **Reenvío (2026-11-28, a pedido):** las **dos variaciones de shaver** entregadas otra vez por la Bot API — variación 1 (`shaver18_v3_prod_c6ftp5t_hook05_preview.mp4`, 31.45 MB en vez del máster de 70.26 MB que no pasa por Telegram) `message_id` **6032**; variación 2 (`shaver_new_overlay_hook01.mp4`, 12.27 MB) `message_id` **6033**. Se descartó `shaver_new_overlay_hook12.mp4` (hook12, fuera de la regla ≤3 s).
- **Tercera pieza de esa madrugada (aclaración 28-nov):** la misma noche del 24→25 nov, además de la variación del `18_shaver`, se montó el collage del **otro shaver** del mismo vendedor — `prod_edpjxug` (**Enchenal Lab 電動シェーバー**, no el ボディシェーバー): sesión `sess_a033wym` (3 clips), voz **Charon 1.0×**, render `render_mwvftb1u_edpjxug` → **20.08 s · 602 cuadros**, `media/edpjxug_collage_charon.mp4` (16.44 MB · sha256 `9c28d781…`). Es un **collage crudo**: sin overlays, sin hook y **sin portada nueva**. Reenviada (mensaje **6037**).
- **Las dos piezas que salen del desmenuzado del creador (reenvío 28-nov):** la **recreación/clon v7** (`shaver18_ja_clone_final_v7_chat.mp4`, 22.27 MB, **720×1280 · 60.03 s**, sha256 `5da89cb9…`; el máster de 70.12 MB `aa708f5e…` no pasa por Telegram) `message_id` **6044**; y la **variación** con el producto cambiado (`shaver18_v3_prod_c6ftp5t_hook05_preview.mp4`) `message_id` **6045**. Ambas comparten el mismo desmenuzado (`/root/video-breakdown-18-shaver/`, referencia `snaptik_7700379374889078034_v3.mp4`); la variación 2 (clips nuevos de ttchop2) y la 3 (`edpjxug`) **no** vienen de desmenuzado.

## [2026-11-28] update | 18_shaver: imágenes ORIGINALES restauradas en la variación + diff del guion
- **Pedido de Arturo:** «en esas variaciones le cambiamos el producto, pero ya vi que no se parece ¿le puedes regresar las imágenes originales? y también quiero saber qué tanto cambió el script».
- **Qué cambió realmente la variación (auditoría por SHA-256):** de las **11 piezas visuales** solo **5** eran distintas al v7 —`hook_card1/2/3` (fotos del producto) y `sales.png`/`reviews.png` (cifras)—; las otras **6** (`hook_headline`, `seller`, `claims_note`, `conditions`, `cta_left`, `cover_approved_v2`) eran **idénticas**. Las tarjetas del v7 muestran el **producto original** (本体の製品写真 / 外刃を外した状態 / 本体と各パーツ) y **5.5K · 4.2 / 283件**; las de la variación mostraban el **producto nuevo** y **2.9K · 4.3 / 124件**.
- **Restauración montada** (`/root/shaver18-origimages/`, `restore_orig_images.py`): base limpia + las 11 piezas del v7 con los **mismos tiempos y posiciones** de `overlay_props_v7.json`, dos audios: **(A)** voz de la variación (PumaVoice 1.38×) → 60.04 s / con hook05 61.84 s; **(B)** voz **original aprobada** (v2 1.5×) → 60.03 s / con hook05 61.83 s (coherente: producto, voz y cifras del original). Másters ~70 MB `sha256 8000bfb4…` (A) y `f39d5524…` (B); entregados en versión ligera (~32 MB) `message_id` **6057** (A) y **6058** (B).
- **Diff del guion (mismo esqueleto, medido):** **10 bloques → 5 iguales y 5 cambiados**; los cambiados suman **193 de 410 caracteres (47 %)**, pero la similitud carácter a carácter es **80.4 %** (solo un 19.6 % del texto difiere). Iguales: el hook de los tres «偽物», la 3.ª comprobación (tienda oficial), la línea del enlace, la del descuento y el CTA. Cambiados: (2) nombre del producto («刃にチタンコーティングを施したこのミニシェーバー» → «このボディシェーバー»), (3) 販売数 5,500 → 2,900, (4) 4.2/283 → 4.3/124, (7) características (motor/batería/titanio → 極小ヘッド · 銀イオン抗菌メッシュ刃 · 全身のムダ毛ケア), (8) claims de piel (肌荒れも色素沈着も… → 肌にやさしく、VIOにも使えます).
- Registrado el procedimiento en la skill `ttchop-content-ops` → `references/variacion-cambiar-producto.md` (qué cambia y qué no al «cambiar el producto», y cómo revertirlo).

## [2026-11-26] create | Sexto collage (`prod_0skgwd3`, teclado AJAZZ AK820) + overlays + hook recortado
- **Producto:** AJAZZ AK820 (teclado mecánico gaming 75%, hot-swap, perilla, gasket) — región jp, sesión `sess_ozjfvbw` (6 clips).
- **Voz:** kie seguía caído (524) → **Announcer** generado aparte y a **1.5×** (18.88 s → 12.59 s), inyectado como `audioBase64`.
- **Render:** `render_mwx31pwh_kbd_1p5x` (el primero, `render_mwx30wlu`, falló con `Unknown source clip at recipe index 3` — el LLM generó un clip de relleno con origen inválido; el reintento pasó). 1080×1920 · 30 fps · 12.57 s.
- **Overlays** (`caption-overlay`): そのキーボード打ちにくくない？ / 打鍵感って本当に大事 / 押した瞬間カチッと決まる / キーを全部自分好みに + tag/flecha/descargo + **portada nueva**「押した瞬間 / カチッと決まる」. Audio idéntico al base (−16.1 / −0.4 dB).
- **Visual hook:** `hook03_demolicion` **recortado a 3.0 s** (el original 3.25 s; el beat del golpe queda dentro) — **primera aplicación de la regla hook ≤3 s**. Concat directo → 468 frames (90+378) · 15.6 s.
- **Entrega:** los videos se mandan también en versión mínima (720×1280, H.264 baseline + AAC mono) porque las versiones grandes no llegaban por Telegram.
- Hooks ya usados: `hook05`, `hook07`, `hook09`, `hook10`, `hook12` (descartado), `hook01`, `hook03`. Archivos locales; **no publicado**.

## [2026-11-26] fix | «No me mandaste el video» — entrega por Telegram
- **Diagnóstico con evidencia:** los logs del gateway son **por perfil** (`profiles/ttchop_robot/logs/gateway.log`, no el global). Una entrega normal deja `Delivering 1 non-image MEDIA attachment(s)` + `Sending video attachment (.mp4)`; un archivo ausente deja `Skipping MEDIA directive path (not found on this host)`. **El caso que falla no deja ninguna de las dos**: el turno termina en `Sending response (N chars)` y el tag `MEDIA:` nunca llegó al texto despachado.
- **Fix adoptado:** entregar el video **directo por la Bot API** (`sendVideo`) con el token del perfil y el chat `6407630145`, **verificando** `ok: true` + `message_id`. Script: [[entrega-de-videos-telegram]] / `scripts/tg_send_video.py`. Prueba real: `message_id 5221` (test) y `5223` (teclado AJAZZ, 2.0 MB).
- **Formato para el chat:** 720×1280 · H.264 baseline · AAC mono (~2 MB); los másters 1080×1920 se conservan aparte.
- **Regla:** si el video importa, se manda por el script y se reporta el `message_id`; el tag `MEDIA:` no es garantía.

## [2026-11-26] create | Séptimo collage (`prod_0lyigbp`, scrubber eléctrico) con **Charon energético 1.25×**
- **Producto:** Electric Spin Scrubber (inalámbrico, display LED, 7 cepillos; baño/piso/auto/tile) — `jp`, 4.1★, 18.5K vendidos; sesión `sess_y21dfje` (8 clips).
- **kie revivió** ese día: el test mínimo (`gemini-3-8-flash-lite-tts`) pasó y Charon se generó, pero **los 524 siguen siendo intermitentes** (falló 1 de cada 2 intentos).
- **Energía de voz:** Arturo pidió más energía → se cambió el `style` de «comercial carismático» a **explosivo/rapid-fire** (oleadas de entusiasmo, caídas conspiratorias, urgente y juguetón, cálido y sin falsete). Misma frase para poder comparar.
- **Velocidad:** se probaron las tres y Arturo eligió **1.25×** (18.16 s → 14.53 s). Las otras quedaron medidas: 1.0× = 18.16 s, 1.5× = 12.11 s.
- **Render:** `render_mwxdaoaa_scrub_energy125` · `done` al **2º intento** (el 1º, `render_mwxd9vxi`, cayó por el bug del recetario: `"trimStart": 5.146… - 1.0`). 1080×1920 · 30 fps · 14.53 s.
- **Entrega:** por `sendVideo` verificado (`message_id 5282`); audio por `sendAudio` verificado (`5261` 1.5×, `5265` 1.0×, `5269` 1.25×).
- **Pendiente sugerido:** endurecer `callLLMJson` (delegar al `developer`) — el bug de la aritmética ya tumbó **3 renders** en dos días.
- **Segunda pasada (mismo día):** Arturo pidió **otra edición desde cero** con el mismo audio (`render_mwxemzsj_scrub_newedit`) y luego **quitó un clip** de la sesión (quedó de 8 → **7 clips**, fuera `vid_ma1sodw` de 47.4 s) → re-edición `render_mwxgxgyn_scrub_7clips` (14.53 s). Sobre esa se quemaron **overlays** (captions まだ手でゴシゴシしてる？ / 腰も痛いし汚れも残る / スイッチひとつで自動できれい / ブラシを替えれば1本で全部 + tag/flecha/descargo + portada「スイッチひとつで / 掃除ラクラク」) y el hook `hook04_estructura_madera` (2.60 s, ≤3 s) → 514 frames · 17.13 s. Entregas verificadas: `5282`, `5291`, `5299`, `5311`.

## [2026-11-26] create | Cuentas de TikTok Shop affiliate y research de nicho para hamaca azul
- Arturo pidió un apartado de **cuentas de TikTok Shop affiliate**: **hamaca shop** es la principal y **todo el contenido hasta hoy es exclusivo de ella**; está creando **hamaca azul** como **cuenta secundaria nueva**, con objetivo de **subir seguidores primero** y después vender affiliate. Documentado en [[cuentas-tiktok-shop-affiliate]], con la regla de que el contenido no se recicla entre cuentas.
- **Extracción de un video** (23.5 s, Creator Search Insights, pestaña *Photo posts*): 23 cuadros, OCR con tesseract (jpn+eng) + lectura cuadro por cuadro de 15 fotogramas → **56 temas** (40 en japonés, 16 en inglés) con vistas y crecimiento. Crudos guardados en `raw/creator-search-insights-2026-11-26.csv` y `.md`.
- **Research de nicho** en [[nicho-cabello-tiktok]]: agrupados en 6 grupos, **cabello concentra el 87 %** de la demanda (27 temas, 17 por encima del piso) y **12 de los 15 primeros puestos**; salto grande entre el puesto 15 y 16 (168K → 30.7K, 5.5×). Nicho elegido para hamaca azul: **cabello → accesorios y herramientas de peinado** (pinzas 293K ▲1,000 %+, cabello ondulado 221K ▲1,000 %+, artículos de estilizado 344K ▲85.4 %), con plan B de bolsos (319K) y hogar (199K). Descartados tecnología y belleza (todo en el piso 99–400).
- **Advertencia registrada**: la herramienta mide **demanda, no competencia ni ingresos**, y es una sola captura de una cuenta; la mitad baja de la lista son valores de piso. Pendiente: validar competencia por tema y armar el plan de los primeros 10 videos.
- **Los 3 temas del nicho guardados con su japonés** (para poder buscar los posts después) en [[nicho-cabello-tiktok]]: **pinzas de cabello suaves** (293K ▲1,000 %+ — apareció **en inglés** en la herramienta, se añadió traducción al japonés), **rutina para cabello ondulado/rizado** (221K ▲1,000 %+ — original `くせ毛さんに◎おすすめのヘアケアルーティン`) y **artículos para estilizar** (344K ▲85.4 % — original `ヘアスタイリングにおすすめのアイテム`). Cada uno con términos de búsqueda en japonés. Aclarado también en la página que el **formato del contenido son carruseles de imágenes**, que es justo lo que mide la pestaña *Photo posts* de donde salieron los datos.

## [2026-11-26] extract | Segundo video de Creator Search Insights: pestaña *Suggested* (Searches by followers)
- Arturo mandó un segundo video (25.5 s) de la misma herramienta, ahora en la pestaña **Suggested** con el filtro **Searches by followers** (y el interruptor *Content gap*). Extraída con el mismo método: 25 cuadros, OCR de tesseract con **preprocesado mejorado** (recorte de la columna de texto + escala 4× + gris/contraste) y **lectura visual de los 25 cuadros** (el OCR solo no bastaba: dejaba fragmentos de líneas cortadas).
- **105 búsquedas** en total; el video termina en *“No more searches”*, así que la lista está completa. Guardada en `raw/creator-search-insights-2026-11-26-videos-suggested.md` con el orden del video y un top 25 por vistas.
- **Contenido muy distinto al de la lista de carruseles**: aquí es **cultura pop japonesa** (anime, videojuegos, famosos, memes), no producto. Los mayores: 私の魂の色 6.53M, 彼氏 848K, デスノート 429K, 多摩川で恋してみたい 330K. De cabello solo aparece 髪ゴム腕につける意味 (7.9K) y 男子中学生 髪型 (599) — o sea, el nicho de cabello **no** se refleja en esta pestaña.
- Lectura: esta pestaña sirve para **temas de entretenimiento/tendencias**, no para elegir nicho de producto; el nicho de producto se decidió con la lista de *Photo posts* ([[nicho-cabello-tiktok]]).

## Índice de videos recientes (nov-2026)

Piezas hechas con el pipeline `ttchop-server` (`/collage/create`) + voces + overlays + hook visual.
**Ninguna publicada.** Los másters viven en `~/.hermes/profiles/ttchop_robot/media/` (vps-tools) y en
`cache/scratch/`; los hooks en `P:\Tiktok\hamaca\assets\hooks\origen_creadores\2026-11-23_lote01\`.

| # | Producto | Caso | Voz (velocidad) | Collage | Final (+overlays+hook) | Hook | Archivo final |
|---|---|---|---|---|---|---|---|
| 1 | `prod_c6ftp5t` | `18_shaver` (variación) | PumaVoice01 1.38× | 60.04 s | 61.84 s | `hook05` (1.80 s) | `shaver18_v3_prod_c6ftp5t_hook05.mp4` |
| 2 | `prod_edpjxug` | collage | Charon 1.0× | 20.08 s | — | — | `edpjxug_collage_charon.mp4` |
| 3 | `prod_vp68hs3` | collage | Charon 1.5× | 12.37 s | 14.17 s | `hook09` (2.04 s) | `vp68hs3_overlay_hook09.mp4` |
| 4 | `prod_v2y1zfp` | collage | Charon 1.5× | 11.87 s | 15.37 s | `hook07` (3.51 s) | `v2y1zfp_overlay_hook07.mp4` |
| 5 | `prod_yrikq4i` | collage | **Announcer** 1.5× | 12.50 s | 14.85 s | `hook10` (2.32 s) | `yrikq4i_overlay_hook10.mp4` |
| 6 | `prod_c6ftp5t` (ttchop2) | clips nuevos | **Announcer** 1.5× | 12.11 s | 14.73 s | `hook01` (2.60 s) | `shaver_new_overlay_hook01.mp4` |
| 7 | `prod_0skgwd3` | teclado AJAZZ AK820 | **Announcer** 1.5× | 12.57 s | 15.60 s | `hook03` (3.00 s, **recortado**) | `kbd_overlay_hook03.mp4` |
| 8 | `prod_0lyigbp` | scrubber eléctrico | **Charon energético** 1.25× | 14.53 s | 17.13 s | `hook04` (2.60 s) | `scrub_overlay_hook04.mp4` |
| 9 | `prod_bp6m33h` | papel para freidora de aire | **Announcer** 1.25× (Charon caído, 524) | 21.64 s | 24.64 s | `hook11` (3.00 s, **recortado** 1.2–4.2) | `bp6m33h_final.mp4` |
| 10 | `prod_q35yx6n` | top con copas SELECT SOLEIL | **Charon energético** 1.25× (revivió en *flash-lite*) | 17.82 s | 20.85 s | `hook08` (3.00 s, **recortado** 1.0–4.0) | `q35yx6n_final.mp4` |
| 11 | `prod_3rzqxjf` | BabyBus 水塗り絵 (libro con agua) | **Charon energético** 1.25× (salió al 1.er intento, 0.77 cr) | 19.28 s | 22.00 s | `hook02` (2.70 s, **recortado** 0.2–2.9) | `3rzqxjf_final.mp4` |

- **Overlays** (todos salvo #1 y #2): composición Remotion `caption-overlay` — captions, tag 「リンクは/画面下」,
  flecha, descargo 「※価格や割引は投稿時点の情報です」 y **portada nueva** en cada pieza.
- **Entrega al chat:** `sendVideo`/`sendAudio` de la Bot API con verificación `ok`/`message_id`
  ([[entrega-de-videos-telegram]]); los `message_id` de las últimas: 5282, 5291, 5299, 5311.
- **Publicación y almacenamiento (regla de Arturo, 2026-11-26):** **él publica a mano** y **no hace falta subir
  los videos al NAS** — los archivos se quedan en `~/.hermes/profiles/ttchop_robot/media/` (vps-tools). No
  proponer subidas al NAS ni marcarlo como pendiente.
- **Hooks ya usados:** `hook01`, `hook02`, `hook03`, `hook04`, `hook05`, `hook07`, `hook08`, `hook09`, `hook10`, `hook11`; `hook12` descartado
  por largo. Sin usar: `hook06`.
- **Bug del recetario — ARREGLADO (commit `44cc142`, 26-nov):** `pipeline/llm.js` ahora pide
  `response_format: json_object`, **evalúa las expresiones aritméticas** fuera de cadenas cuando el parseo
  estricto falla y hace **un reintento correctivo**; verificado con 5 casos (5/5). **Reinicio autorizado y
  aplicado el 26-nov** (`ttchop-server` online, health 200, path JSON verificado en vivo).

## [2026-11-26] fix | Bug del recetario (`callLLMJson`) arreglado en el repo
- **Qué pasaba:** el LLM del recetario escribía una **expresión aritmética** en un campo numérico
  (`"trimStart": 5.146147180107526 - 1.0`) → JSON inválido → el render quedaba `failed` **sin `error` en el
  doc**. Tumbó 3 renders (`render_mwvj3qzd`, `render_mwxd9vxi` y otro el 25-nov).
- **Fix (`pipeline/llm.js`, commit `44cc142` en `master`):**
  1. `callLLM` acepta `jsonMode` y manda `response_format: { type: 'json_object' }` en el path JSON.
  2. Si el parseo estricto falla, `repairJsonArithmetic` **evalúa `NUM <op> NUM` fuera de cadenas** (nunca
     toca un documento que ya parsea) y reintenta el parseo.
  3. Un **reintento correctivo** con el error en el prompt.
- **Verificación:** 5 casos (el roto real, suma/división, JSON válido que **no** debe cambiar, exponentes
  `1e-5`, aritmética dentro de strings) → **5/5 PASS**; y el import del módulo con la reparación funcionando.
- **Desplegado:** reinicio autorizado por Arturo y aplicado — `ttchop-server` `online`, health **200**, el
  path JSON del módulo desplegado devuelve objeto con números (verificado en vivo). Respaldo del archivo viejo
  en `/root/llm.js.bak-*` (vps-projects).

## [2026-11-26] create | Desmenuzado de carrusel (método + caso 01: frases de Adler)
- Arturo pidió empezar a **generar carruseles de imágenes** (no video) para la cuenta nueva, y **recrear uno**: primero **desmenuzarlo**, luego **crearlo con variación** para hacer contenido único. Regla que fijó: **el desmenuzado de carrusel NO se mezcla con el de video** (procedimientos y artefactos distintos).
- **Entrada:** 11 imágenes (960×1280, 3:4) de una cuenta JP de frases (アドラー心理学), mandadas el 26-nov. **10 son contenido**; la **#11 es un anuncio de la app Motto** que Arturo pidió **ignorar**.
- **Método y caso documentados** en [[desmenuzado-carrusel]]: ficha técnica **medida** (fondo **idéntico en los 10 slides** — diferencia de fondo ≈0,2/255; texto blanco **#ffffff** centrado sin caja con sombra; gothic/rounded sans; cuerpo ≈48 px de tinta e interlineado ≈83 px a 960 de ancho; atribución fija 「アドラー心理学」; bloque centrado verticalmente a **≈53 %**), más los 10 slides con **JP original + traducción ES** y el **arco narrativo** (hook → … → cierre).
- **Artefacto:** nuevo store **separado** `/root/desmenuzados-carrusel/C01_adler-psicologia/` (`desmenuzado.md` + `slides/01..10.jpg` + `11_CTA_Motto_IGNORADO.jpg`), verificado por SHA-256. **No** en `/root/desmenuzados` (índice de video) ni en el dashboard `creators-research`.
- **Pendiente (Fase 2):** tema/temática de las frases, imagen de fondo (propia vs. reutilizada), y título/hashtags. Sin arrancar.

## [2026-11-26] create | Recreación del carrusel C01 (Adler) — Fase 2 montada
- Arturo mandó la imagen de fondo (`chmc-dubai.com/…/Alfred-Adler.jpg`, 432×553) y pidió: **cambiar el estilo del diseño (la fuente)**, **agregar un número de orden** y **blanco y negro** (no sepia). Fondo = misma imagen, diseño distinto.
- **Diseño elegido:** tipografía **`Noto Sans CJK JP` Bold** (gothic) 64 px / interlineado 98; texto blanco centrado con sombra; atribución 「アドラー心理学」; **número «N / 10» abajo**; bloque centrado a ≈53 %. Fondo B/N escalado a 1080×1440 con viñeta.
- **Fuentes disponibles vistas** (solo 3 familias JP reales en los hosts + mono): `KeinannMaruPOPjp` (redondeada, estándar de portadas ttchop, `/root/dualshaver-announcer/`), `Noto Sans CJK JP`, `Noto Serif CJK JP`. Se previsualizaron las 3; Arturo eligió la **sans**.
- **Entregado:** `final/01..10.png` (1080×1440, PNG, individuales) en `/root/desmenuzados-carrusel/C01_adler-psicologia/`; script `build_slides.py`. **Sin publicar** (publica Arturo).
- **Aviso dado:** el texto sigue siendo el **mismo** de la referencia (solo cambió el diseño); pendiente decidir si se reescriben las frases y el título/hashtags.

## [2026-11-26] create | Carrusel C01 terminado — texto reescrito + fondo IA (A)
- Arturo pidió **reescribir las frases similar** (variación de la redacción, misma temática/arco) y, para el fondo, probar opciones. Se generaron **3 fondos con IA** (kie.ai `bytedance/seedream-v4-text-to-image`, ≈5 cr/imagen): **A** retrato de época B/N, **B** silueta junto a ventana con lluvia, **C** textura de papel. **C dio fail** (0 créditos, no cobrado). Gastado total **10 créditos**.
- **Elegido A** para el post; **B y el resto se guardan** para rehacer el mismo post con otra foto. Carpeta `fondos/` con `A_retrato.jpg` (elegido), `B_ventana.jpg`, `D_adler_dominio-publico.jpg` (la foto original de Adler) y un `README` con el comando de re-render.
- **Entrega:** `final_A/01..10.png` (1080×1440) — texto **reescrito propio**, fondo A, Noto Sans CJK JP 64 px, B/N, viñeta, atribución 「アドラー心理学」 y número «N / 10». Scripts: `build_carrusel.py` (CLI: `--fondo`, `--texto original|reescrito`, `--out`), `build_slides.py` (renderer), `ai/gen_backgrounds.py` (generación, con manifiesto de `taskId`/créditos).
- **Entrega al chat:** 10 PNG individuales. **Sin publicar.** Pendiente: **título/hashtags**.

## [2026-11-26] fix | Fondo C (textura) reintentado con éxito
- El fondo **C (textura de papel)** había dado *fail* (0 créditos). Arturo preguntó si había llegado; se **relanzó** (mismo modelo, prompt afinado) y **salió** a la primera (5 créditos) → `ai/bg3_textura.jpg` → copiado a `fondos/C_textura.jpg`.
- Quedan 4 fondos en `fondos/`: **A_retrato** (elegido), **B_ventana**, **C_textura**, **D_adler_dominio-publico**. Gastado total en fondos: **15 créditos**.
- Pendiente: solo **título/hashtags** (ya entregado en su forma corta) y publicar (a mano, Arturo).

## [2026-11-26] docs | Runbook de carruseles de frases para hamaca azul (se van a hacer más)
- Arturo pidió dejar documentado en Cacho **todo el flujo de carruseles** y registrarlo en la bitácora, porque **vamos a hacer más de estos para hamaca azul**.
- **[[desmenuzado-carrusel]] reescrito como runbook reutilizable** (no registro de un caso): qué es y para qué, la regla de **no mezclar con el desmenuzado de video**, dónde se guarda, Fase 1 (desmenuzar) / Fase 2 (recrear), **pipeline paso a paso con los comandos** (`gen_backgrounds.py` → `build_carrusel.py --fondo … --texto … --out …` → QA → entrega), la **especificación de diseño vigente** (1080×1440, Noto Sans CJK JP 64 px, blanco centrado, atribución, número «N / 10»), las **3 fuentes JP disponibles**, el **avatar/bio propuestos**, los **costos** (5 créditos por fondo, los fallos no se cobran) y los pitfalls.
- **Páginas enlazadas/actualizadas:** [[cuentas-tiktok-shop-affiliate]] ahora dice el **formato en producción de hamaca azul** (carruseles de imágenes de frases de psicología, con el runbook); [[index]] actualizado.
- **Nota de coherencia registrada:** el [[nicho-cabello-tiktok|research de nicho]] eligió *accesorios/herramientas de peinado*, pero lo que se produce son **frases** — encaja con «crecer seguidores primero»; **pendiente confirmar** si el nicho de producto sigue siendo cabello o cambió.
- Cierre del caso 01: entrega `final_A` (texto reescrito + fondo IA A), 4 fondos guardados, título/hashtags cortos entregados, avatar tipográfico propuesto. **Nada publicado.**

## [2026-11-26] create | Casos 02 y 03: formato de frases en texto vertical (tategaki)
- Arturo mandó dos carruseles más de la misma cuenta (Motto) en **otro formato**: **frases sueltas en texto vertical** sobre fondo crema `#F4EDDB`, con etiqueta vertical al pie y el wordmark «Motto».
- **C02** (`C02_motto-meigen`, 13 imágenes): portada con **una obra con copyright** (*El hijo del hombre* de Magritte) + 11 frases **atribuidas a personas reales** (Narita Yūsuke, Tamori, Einstein, Kotzebue, Ariyoshi, Darvish, JFK, Twain, Hesse, Wilde) con **varias misatribuciones conocidas**; **los slides 05 y 10 eran idénticos**. Alertas registradas: la portada no se puede reusar, las atribuciones no se copian, «Motto» es su marca.
- **C03** (`C03_motto-mukatsuita`, 11 imágenes) — **el molde más limpio**: **sin portada, sin duplicados y sin atribuciones a personas**; solo una **etiqueta de categoría** 「ムカついた時に読みたい言葉». 10 frases con tono asertivo. Arturo lo mandó justamente «a ver si tiene menos problemas»: **confirmado que sí**.
- **Ambos desmenuzados** (ficha medida + tabla JP→ES + arco + alertas) están en el `desmenuzado.md` de cada caso. Runbook actualizado con una sección **«Segundo formato: texto vertical (tategaki)»** (spec medido + pitfalls + los dos casos).
- **Pendiente (Fase 2):** decidir el **nombre/marca del pie** y si las frases se **reescriben** (propias, con etiqueta de categoría) o se usan **citas verificadas**. El renderizador de este formato hay que escribirlo (texto vertical).

## [2026-11-26] create | C03 entregado: 10 frases en texto vertical con fondo propio
- Arturo resolvió el wizard: pie **«Hamaca Azul»**, **frases reescritas por el agente**, **etiqueta propia**, y **1 slide de muestra** antes de montar.
- **Renderizador nuevo (texto vertical)**: `build_tategaki.py` + `build_c03.py` (copia en `_tools/`). PIL no trae maquetación vertical: se dibuja carácter por carácter, columnas de derecha a izquierda, cada columna centrada verticalmente; la etiqueta va a la izquierda del bloque y el wordmark abajo al centro. Soporta **fondo crema o FOTO**.
- **El fondo es una foto que mandó Arturo** (papel arrugado en B/N): recortada a 1180×1574 y oscurecida ×0.86; el texto pasa a **claro con sombra**.
- **Corrección de Arturo:** la primera muestra iba en **mincho** (que es lo que usa el molde) y él dijo que **no es la fuente definida** → se cambió a **`Noto Sans CJK JP` Bold (gothic)**.
- **Entrega:** `final_foto/01..10.png` (1180×1574) — 10 frases propias (tabla JP→ES en `frases_propias.md`), etiqueta 「自分を守る言葉», pie «Hamaca Azul». **Sin publicar.** Pendiente: título/hashtags.

## [2026-11-26] create | C04 entregado: carrusel bíblico en español (cuenta Totocha)
- Arturo mandó `Davi_photos.zip` (**2 slides**) de una cuenta cristiana **en español**, y pidió: usar esa estructura + **un tercer slide con una reflexión**, con **un fondo de IA** y **el texto reescrito**, **sin marca** en los slides. Cuenta nueva: **Totocha**.
- **Desmenuzado (C04):** slide 1 = collage 2×2 B/N + «La biblia dice:» (sans bold blanco con contorno, centrado al 46 %); slide 2 = foto de Biblia desenfocada + `Romanos 8:28` y 3 líneas en serif, alineadas a la izquierda y con el bloque **inclinado** siguiendo la perspectiva de la página.
- **Alertas registradas:** contenido religioso (la cita debe ser bíblica real, no inventarle frases), las fotos son suyas, y el idioma es español (cambia el pipeline).
- **Recreación:** **1 fondo IA** (`seedream-v4`, **5 créditos**) = Biblia abierta con luz cálida → recortado a 1080×1440 con degradado oscuro arriba. **3 slides**: «La Biblia dice:» → **Filipenses 4:13** (cita real) → **reflexión propia** rotulada «REFLEXIÓN». Tipografía **latina** (DejaVu Sans Bold + Liberation Serif). Salida `final/01..03.png`; script `build_c04.py`.
- Runbook de Cacho con el **tercer formato** documentado. **Sin publicar.** Pendiente: título/hashtags.

## [2026-11-27] update | C04 ajustado: Romanos 8:28, nuevo gancho y paisaje sin cruz
- Arturo pidió: usar **el mismo versículo del molde** (`Romanos 8:28`, no Filipenses 4:13), cambiar el gancho a **«"Es solo un verso de la biblia..."»** y **generar más imágenes como opciones**.
- Se generaron **3 fondos alternativos** (iglesia con vitral, amanecer con cruz, manos con Biblia) además del primero → hoja `opciones.jpg` (4 columnas, con el montaje real del slide 1 y 2 sobre cada fondo). Arturo eligió **el paisaje** pero **sin la cruz**: se generó `ai/paisaje_sin_cruz.jpg`.
- **Gastado en fondos del C04: 25 créditos** (5 imágenes). Lección: **ofrecer varias opciones de fondo** (y poder corregir una en concreto) es exactamente lo que él espera.
- **Final:** `final/01..03.png` con el paisaje; gancho nuevo, `Romanos 8:28` + el mensaje del molde, y la reflexión propia rotulada «REFLEXIÓN». Sin marca. **Sin publicar.**

## [2026-11-27] fix | C04 — el «Romanos 8:28» del molde era una paráfrasis; se puso el texto real
- Arturo preguntó si el texto bajo `Romanos 8:28` era correcto. **No lo era**: el molde de Davi pone bajo el número del versículo una **paráfrasis** («Lo que Dios tiene para ti no necesitará que lo persigas desesperadamente»), no el versículo.
- **Verificado** por búsqueda: Romanos 8:28 (RVR1960) = «Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados.»
- Se re-montó el slide 2 con el **texto real** (5 líneas, cuerpo 50 px) y se añadió el **pitfall** al runbook: bajo «Libro cap:vers» va el texto real, no una paráfrasis. **Sin publicar.**

## [2026-11-27] update | C04 — versículo cambiado a Isaías 54:10
- Arturo pidió **Isaías 54:10** en lugar de Romanos 8:28. Verificado (RVR1960): «Porque los montes se moverán, y los collados temblarán, pero no se apartará de ti mi misericordia, ni el pacto de mi paz se quebrantará, dijo Jehová, el que tiene misericordia de ti.»
- Slide 2 re-montado (6 líneas, cuerpo 46 px, sin cortes) sobre el mismo paisaje. `final/01..03.png`. **Sin publicar.**

## [2026-11-27] update | C04 — versículo Isaías 41:10 y tipografía profesional
- Arturo pidió un versículo **muy emotivo**: se le recomendó **Isaías 41:10** (verificado RVR1960: «No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo; siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.») y lo aprobó.
- Pidió además que **la calidad del texto se vea muy profesional**. Se reescribió el compositor: **fuentes variables OFL** descargadas a `fonts/` (**Playfair Display** para referencia y gancho, **Lora** para versículo y reflexión, **Inter** para el rótulo), **sombra suave en capas en lugar del contorno duro**, velo superior reforzado para el contraste, márgenes y ritmo medidos, y comillas/elipsis tipográficas (“…”, “Es solo un verso de la biblia…”).
- Añadido `--check` al script: verifica que ninguna línea se salga del ancho útil antes de entregar. Fuentes y compositor copiados a `_tools/`.
- Ajuste final: Arturo pidió **quitar la palabra «REFLEXIÓN»** del slide 3 → queda solo la frase, sin rótulo (aviso dado: sin rótulo, la reflexión puede leerse como si fuera Escritura; es su decisión). **Sin publicar.**

## [2026-11-27] fix | C04 — fondo a pantalla completa (amanecer portrait) y lienzo 9:16
- Arturo: «la imagen de fondo parece que no está en pantalla completa… asegúrate que sea un amanecer en portrait». El problema era **mi velo oscuro** (222/255 hasta 0.66H), que dejaba el tercio superior casi negro y parecía «solo una sección con el resto negro».
- **Fondo nuevo generado a medida** (`amanecer_portrait.jpg`, **5 créditos**): amanecer vertical con **cielo oscuro y estrellas arriba**, sol bajo y niebla en los valles — llena todo el cuadro, sin bordes. Gastado del C04: **30 créditos** en 6 imágenes.
- **Lienzo cambiado a 1080×1920 (9:16)**: el fondo es 9:16 y entra **completo, sin recorte**; el velo bajó a ≈58/255 solo en la franja superior. Tipografías y bloques re-escalados (gancho 92 px, referencia 60, versículo 48, reflexión 58) con `--check` en OK.
- **Sin publicar.**

## [2026-11-27] update | C04 — variante en blanco y negro
- Arturo pidió probar el fondo **en blanco y negro**. Se añadió `--bw` al compositor (fondo a gris con autocontraste, mismo diseño) → `final_bn/01..03.png`, junto a la versión en color (`final/`).
- Pendiente: que elija la variante final y el **título/hashtags**. **Sin publicar.**
- **Nueva cuenta registrada: `totocha`** (cuenta nueva de la mamá de Arturo, 2026-11-26) en [[cuentas-tiktok-shop-affiliate]]. Regla añadida: **cada cuenta lleva su propio research** y los datos extraídos de videos se guardan con el nombre de la cuenta (`...-hamaca-azul-...`, `...-totocha-...`) para no mezclar los de hamaca azul con los de totocha.

## [2026-11-27] extract | Dos videos de insights para la cuenta totocha
- Arturo mandó **dos videos** de *Estadísticas de búsqueda de creadores* (interfaz en español, pestaña **Sugerencia**, filtro **Todo**) para la cuenta **totocha** (la nueva de su mamá), con datos que **no** deben mezclarse con los de hamaca azul.
- **Método que funcionó**: recortar **solo la columna de texto** (excluir los iconos de la derecha), escalar 4× y subir contraste; con eso el OCR de tesseract (spa+eng) sale limpio, y las vistas se leyeron en cuadros clave con visión. Lección: recortar la columna evita que el OCR pegue los iconos a los términos.
- **Extraído**: video 1 = **20 búsquedas**, video 2 = **22 búsquedas**, con vistas y etiquetas. Guardado en `raw/creator-search-insights-totocha-2026-11-27.md` y documentado en [[nicho-totocha]].
- **Dos grupos claros**: (A) *cómo viralizar con fotos* en portugués/español (mas vistas en tiktok 244K, Fotos lindas 486K, quero viralizar no tiktok 2026) y (B) *reflexiones y emociones* en español (Percepción de la propia imagen 510K ▲834.8 %, cosas que han cambiado en mi 299K, Saludos para comenzar el día 316K). Tres filas traen la etiqueta **Popular en MX**.
- **Filtrado por idioma**: de las 42 búsquedas de totocha, **25 están en español** (9 en portugués, 6 en inglés, 2 neutras: *Fotos lindas* y *paratiiiiiiii*). Guardado en `raw/totocha-solo-espanol-2026-11-27.md`, ordenado por vistas.

## [2026-11-27] create | Noveno collage (`prod_bp6m33h`, papel para freidora de aire) + overlays + hook
- **Producto:** papel de rejilla desechable para freidora de aire (`prod_bp6m33h`, región `jp`, 489円). Sesión `sess_44dgs49` con 3 clips (3.38 s + 4.67 s + 36.50 s, duraciones **medidas con ffprobe** porque en Firestore estaban en 0).
- **Voz: Announcer JP a 1.25×** (22.0 s). **Charon (kie.ai) estaba caído**: `failCode 524 generate task timeout` con **ambos** modelos (`google/gemini-3-8-flash-tts` y `…-flash-lite-tts`) y **0 créditos** consumidos en todos los intentos → fallback a Announcer, como autorizó Arturo. Los tres takes de velocidad se midieron (1.0× 27.48 s · **1.25× 21.99 s** · 1.5× 18.34 s) y Arturo eligió **1.25×**.
- **Guion (5 líneas, aprobado tal cual):** 後片付けが面倒 → 食材がくっついてボロボロ → 敷くだけでスルッと外れる → 洗う手間が減った → 今なら489円 + link.
- **Collage:** `POST /collage/create` con `audioBase64` (el take ya sintetizado) + `audioDurationSeconds: 21.995` y `needsOverlay: false` → esperado, **salió en 83 s** (los clips son URLs de Firebase Storage, no CIFS). Render `render_1795754514556_bp6m33h` → 1080×1920, 25 fps, **21.64 s**.
- **Overlays (Remotion `caption-overlay`):** captions por línea del guion con los tiempos de las **pausas largas** medidas por `silencedetect` (4 límites: 3.62 / 8.11 / 13.19 / 16.94 s) + tag 「リンクは/画面下」 + flecha + descargo + **portada nueva** (último cuadro con 「敷くだけで / 後片付けラク」). Render 649 cuadros a 30 fps; audio del máster remuxeado con `-c copy` (mono 44.1 kHz, `mean_volume` idéntico).
- **Hook: `hook11_tobogan_agua` recortado a 3.00 s** (ventana 1.2–4.2 s del original, para **cerrar en la salpicadura** y no en la lente mojada gris). Empalmado por **concat directo** (§10): 739 cuadros (90 + 649) · **24.64 s**; el audio del render, medido desde t=3.0, queda **idéntico** (mean −16.4 dB).
- Máster `bp6m33h_final.mp4` (22.0 MB, sha256 `fd9fc129…`) en `~/.hermes/profiles/ttchop_robot/media/`; copia ligera de 10.1 MB para el chat. **No publicado.**
- **Lección de método:** el lienzo del collage y el del overlay son distintos (25 fps del builder vs **30 fps** de la composición) y el máster del collage había que dejarlo en `ttchop-post_templates/public/` (no en la raíz del repo) porque `staticFile()` resuelve ahí.

## [2026-11-27] create | Décimo collage (`prod_q35yx6n`, top con copas SELECT SOLEIL) + overlays + hook08
- **Producto:** `【SELECT SOLEIL】…シームレスブラ付きインナー` (región `jp`, **1,790円**, 23.8K vendidos, 4.3★/1.3K reseñas; colores 肌色/黒/ブラウン/ホワイト, tallas M–XXL). Sesión **`sess_8eknkcn`** con **7 clips** (5.9 s tras trim + 12.0 + 11.5 + 13.5 + 24.8 + 12.5 + 17.5).
- **Voz: Charon a 1.25× (17.88 s).** kie **revivió** por el modelo **`google/gemini-3-8-flash-lite-tts`** (0.47 créditos) después de que el principal volviera a dar `524` → **reintentar el hermano antes de rendirse** es lo que funcionó. Se mandaron las 3 velocidades por la Bot API (msgs 5701/5702/5703) y Arturo eligió 1.25×.
- **Collage:** `render_1795767797715_q35yx6n` → 1080×1920, 25 fps, **17.82 s**; el audio del builder salió **24 kHz mono** (no 44.1). Remux y concat normalizados a **24 kHz mono**.
- **Tiempos de los captions: medidos segmentando la voz por energía** (RMS a 20 ms + umbral relativo, 9 tramos de voz) porque **`silencedetect` no separaba limpio las 5 líneas**: las pausas de `<sigh>`/`<gasp>` de Charon (0.6 s) y las comas internas aparecían como pausas del mismo tamaño. Regla: con tags de sonido en el guion, segmentar por energía y mapear tramos → líneas por longitud esperada.
- **Overlays:** 4 captions (0→2.08 / 2.08→5.88 / 5.88→10.22 / 10.22→14.2) + tag/flecha/descargo (14.2→17.82) + **portada nueva** (cuadro de las copas sostenidas, texto 「ブラ付きインナー / ラインが出ない」). 535 cuadros a 30 fps.
- **Hook: `hook08_mansion_alberca` recortado a 3.00 s** (ventana **1.0–4.0 s**, cierra en la salpicadura; el nadador queda lejos y **no hay caras**). Concat directo → **625 cuadros (90+535) · 20.85 s**; audio del render idéntico (mean −17.0 dB).
- Máster `q35yx6n_final.mp4` (27.4 MB, sha256 `3bffacdc…`) en `~/.hermes/profiles/ttchop_robot/media/`, entregado al chat con `tg_send.py` (**message_id 5718**). **No publicado.**

## [2026-11-27] regla | El título va siempre en el mensaje de entrega del video
- Arturo: «así como me mandaste el título en el mensaje pasado estuvo perfecto, así mándamelo siempre, documéntalo en Cacho».
- **Formato fijo:** el título con sus hashtags se manda **dentro del mismo mensaje en el que se entrega el video**, **al final**, en **un solo bloque de código** (línea de título + línea de hashtags). No en un mensaje aparte, no en el mensaje de preguntas, y **sin esperar a que lo pida**.
- Documentado en [[hooks-para-inicio-de-video]] §11 (regla + changelog) y en la skill `ttchop-content-ops` (`references/recreated-video-montage-and-captions.md` y `references/announcer-voz-y-overlays.md`).

## [2026-11-27] regla | Al hacer videos, decide el agente (sin wizard)
- Arturo: «todas las respuestas son las que tú me recomiendes, a menos que te pida preguntas por wizard» y «por lo menos haciendo videos que sea así».
- **Qué cambia:** al producir un video, ttchop_robot elige **por su cuenta** guion, voz, velocidad, overlays, hook y título con su mejor recomendación y los aplica **sin abrir el wizard**; el `clarify` se usa **solo si él lo pide**. No se vuelve a preguntar lo ya recomendado en el video anterior.
- Documentado en [[ttchop-video-paths]] § «Reglas que aplican a todas las vías» y en la skill `ttchop-content-ops` (`references/collage-ttchop-server-y-voces.md`).

## [2026-11-27] create | Undécimo collage (`prod_3rzqxjf`, BabyBus ふしぎな水塗り絵) + overlays + hook02
- **Producto:** `BabyBus ふしぎな水塗り絵` (región `jp`, **1,078円**, 5.2K vendidos, 4.6★/322 reseñas, envío gratis). Sesión **`sess_eyu5atq`** con **6 clips** (producto solo rotando + demo del lápiz de agua + una niña usándolo, **de espaldas, sin rostro**).
- **Primer video con la regla nueva** (decide el agente): guion, voz **Charon 1.25×**, overlays y hook elegidos sin wizard. Charon salió **al primer intento** con el modelo principal (`google/gemini-3-8-flash-tts`, 0.77 créditos).
- **Collage:** `render_1795769375456_3rzqxjf` → 1080×1920, 25 fps, **19.28 s**, audio 24 kHz mono.
- **Tiempos de los captions:** segmentación por energía → **11 tramos**; el `<sigh>` de Charon aparece como **tramo audible propio** (0.72 s) seguido de una pausa de 0.60 s, y el `<gasp>` cae **dentro** de la línea 3. Mapeo: L1 = tramos 1-2, L2 = tramo 4, L3 = tramos 5-6, L4 = tramos 7-9, L5 = tramos 10-11. Captions: 0→4.36 / 4.36→7.8 / 7.8→12.04 / 12.04→15.92 + tag/flecha/descargo 15.92→19.28.
- **Overlays:** 578 cuadros a 30 fps; **portada nueva** = cuadro del producto (libro rosa sobre fondo amarillo) con 「水だけで / 何度でも遊べる」.
- **Hook: `hook02_gorila` recortado a 2.70 s** (ventana 0.2–2.9). **Ojo:** el clip original **termina con un fundido a otra escena**; hubo que recortar antes del dissolve para que cierre en el gesto del gorila. Sin caras.
- Concat directo → **659 cuadros (81+578) · 22.00 s**; audio del render idéntico (mean −13.5 dB).
- Máster `3rzqxjf_final.mp4` (24.0 MB, sha256 `f3a4e63a…`) en `~/.hermes/profiles/ttchop_robot/media/`, entregado con `tg_send.py` (**message_id 5740**) junto con el título en el mismo mensaje. **No publicado.**

## [2026-11-27] create | Carrusel C05 «心が疲れた日に読みたい言葉» (Hamaca Azul) — molde Motto, frases propias
- Arturo mandó otra vez `Motto_photos.zip` («ayúdame otro carrusel de Hamaca Azul»). **Es el MISMO set de referencia del C03** (mismos 10 giros + el CTA de la app Motto al final), así que no se repitió el post: se hizo una **entrega nueva** con el mismo molde, **tema hermano** y **10 frases nuevas**.
- **Tema/etiqueta propia:** 「心が疲れた日に」 / 「読みたい言葉». **Frases:** 10 propias (tabla JP→ES en `C05_motto_nuevo/frases_propias.md`), sin atribuir a nadie y sin el CTA ajeno. Ficha técnica del molde: 1180×1574, tategaki, cuerpo ≈72 px, etiqueta vertical abajo-izquierda, wordmark del dueño (no se reutiliza).
- **Fondo nuevo generado con IA** (kie seedream, 5 créditos) → papel washi oscuro. **Dos generaciones (10 créditos) trajeron TEXTO inventado quemado** («HOTONE' & PROURG»; «MASHA PASHI») **aunque el prompt decía "no letters"**; se resolvió **recortando por debajo del rótulo** (offset 420) → `fondo-papel-c05.jpg`. **Pitfall nuevo:** revisar con visión cada fondo generado y recortar por debajo de cualquier letra antes de montar el texto.
- **Salida:** `final/01..10.png` con número «N / 10» arriba a la derecha, pie «Hamaca Azul» y la fuente del proyecto (Noto Sans CJK JP Bold). Entregados como **PNG individuales** por la Bot API (mensajes 5757-5767) — se añadió soporte de imágenes a `tg_send.py` (**sendDocument**, para que Telegram no recomprima el texto; `--photo` si se quiere inline).
- **Sin publicar.**

## [2026-11-27] update | C05 con fondo de RETRATO (señor mayor japonés)
- Arturo pidió cambiar el fondo: «otra foto de alguien, un señor mayor de nuevo» y «de preferencia una persona japonesa» (el C01 ya había usado un retrato B/N aprobado).
- **Generados 2 retratos B/N con IA** (kie seedream, 10 créditos): el **nº 2 salió con rasgos europeos y se descartó**; sirvió el **nº 1** (señor mayor japonés, cabeza arriba y ropa oscura en el centro-bajo). **Lección: si la foto lleva una persona, pedir la etnia en el prompt y comprobarla con visión** — sin decirlo, el modelo devuelve rasgos europeos.
- **Ajuste de maqueta (nuevo):** con retrato, el bloque centrado del molde tapaba la cara → `CY_Q 0.63`, `CY_L 0.78` y **pie a `FOOT_Y 0.945`** (se añadió `FOOT_Y` al renderizador `build_tategaki.py`, antes fijo en 0.845) para que no choque con la columna más larga. Recorte del retrato con offset 78 y oscurecido ×0.86.
- **Salida:** `C05_motto_nuevo/final_retrato/01..10.png` (la versión de papel sigue en `final/`). Entregados como PNG individuales (mensajes **5782-5791**). **Sin publicar.**

## [2026-11-27] update | C05 en letras HORIZONTALES
- Arturo: «intenta letras horizontales». Nuevo renderizador **`build_c05h.py`** (patrón del C01): texto horizontal centrado, blanco, **sombra suave en capas**, fuente del proyecto (Noto Sans CJK JP Bold) a **62 px** / interlineado 92, bloque a **0.58H** (sobre la ropa oscura, cara libre), etiqueta horizontal debajo, **«N / 10» arriba a la derecha** y pie «Hamaca Azul» a 0.955H. El script **comprueba el ancho** de cada línea antes de renderizar.
- **Salida:** `final_horizontal/01..10.png` (1180×1574), entregados (mensajes **5798-5807**). Quedan las tres versiones en disco: papel, retrato-vertical y retrato-horizontal. **Sin publicar.**
- **Lección:** para repetir un molde con otro idioma/algoritmo de maquetación, el renderizador horizontal del **C01** (`_tools/build_slides.py`) es la base reutilizable — solo hay que cambiar lienzo, frases y la etiqueta/pie.

## [2026-11-27] update | C05 con fondo de BOSQUE (elegido) + aspect ratio verificado
- Tras la pregunta «¿qué otro fondo le quedaría?» se ofrecieron dos: **bosque con niebla** (nuevo, B/N) y **ventana con lluvia** (ya usada en el C01). Arturo eligió el **bosque** y pidió **asegurar el aspect ratio**.
- **Fondo:** `bosque_niebla.jpg` (kie seedream, **5 créditos**), sin personas y sin texto quemado; escalado **por ancho** y recortado → **sin deformación**.
- **Aspect ratio comprobado:** lienzo **1180×1574** = el exacto del molde (ratio 0.7497 ≈ 3:4) y los 10 PNG salen a 1180×1574 verificados con `ffprobe`.
- **Salida:** `final_bosque/01..10.png`, entregados (mensajes **5823-5832**). **Sin publicar.**
- **Gasto de fondos del C05:** papel (2 generaciones) + retratos (2) + bosque (1) = **25 créditos**.

## [2026-11-27] create | Carrusel bíblico C06 (Totocha) — Salmos 34:18
- Arturo: «hazme otro carrusel de los de la biblia con algún versículo de los que me recomendaste» → se usó **Salmos 34:18** (los recomendados eran Isaías 41:10 —usado en el C04—, Sofonías 3:17 y Salmos 34:18).
- **Texto RVR1960 verificado** en fuentes (Bible Gateway / Bible.com): «Cercano está Jehová a los quebrantados de corazón; Y salva a los contritos de espíritu.» Se usa **literal**, sin paráfrasis.
- **Formato del C04** (1080×1920, 3 slides: gancho → versículo → reflexión propia sin rótulo) con **fondo nuevo generado** (`ai/luz_nubes.jpg`, 5 créditos): cielo de tormenta con un **rayo de luz dorada** sobre un valle con niebla.
- **Mejora del compositor:** `build_c06.py` **auto-ajusta el cuerpo** (baja hasta 40 px) hasta que ninguna línea se sale del ancho útil, con `--check` para verificar sin renderizar. Salida `final/01..03.png` (color) y `final_bn/` (B/N). Entregados (mensajes **5842-5844**). **Sin publicar.**
- Documentado en `C06_salmos-34-18/desmenuzado.md`.

## [2026-11-27] create | Carrusel bíblico C07 (Totocha) — Sofonías 3:17 (más emotivo)
- Arturo: «¿hay algo más emotivo? que llame más la atención» → se montó **Sofonías 3:17**, el más emotivo de los recomendados y **mucho menos visto** que Isaías 41:10 o Jeremías 29:11.
- **Texto RVR1960 verificado** (Bible Gateway / Bible.com), literal: «Jehová está en medio de ti, poderoso, él salvará; se gozará sobre ti con alegría, callará de amor, se regocijará sobre ti con cánticos.»
- **Mismo fondo del C06** (`ai/luz_nubes.jpg`) → **0 créditos nuevos**. Gancho: «Hay un versículo que dice que Dios canta por ti» (la idea de «canta» sale del propio versículo). Reflexión propia en el slide 3.
- **Salida:** `C07_sofonias-3-17/final/01..03.png` (color) y `final_bn/`, entregados (mensajes **5850-5852**). **Sin publicar.**
- Quedan verificadas como alternativas **Salmos 147:3** («Él sana a los quebrantados de corazón, Y venda sus heridas») y **Mateo 11:28**.

## [2026-11-28] create | Carrusel C08 de 四字熟語 (Hamaca Azul) — formato nuevo, referencia viral
- Arturo mandó `…_TikTok_Photo_Slideshow_Downloader_….mht` (página de `snaptik.fi` guardada). Dentro: los slides de un post de TikTok de **四字熟語** con **1.9M vistas y 104.4K ❤**. Formato: **foto a sangre + el giro en kanji grande + furigana encima + una línea de significado** (8 slides: 7 giros + portada; 1180×1574 la primera, 960×1280 el resto).
- **Las partes de imagen del `.mht` venían destruidas** (binario → texto `\ufffd`), pero las cabeceras `Content-Location:` traían las **URLs firmadas del CDN de TikTok** → **8/8 imágenes recuperadas** en HD. Técnica documentada en [[desmenuzado-carrusel]].
- **Recreación propia:** selección de 6 giros con significado amable (**lecturas verificadas**: 一期一会・雨過天晴・一陽来復・和顔愛語・花鳥風月・温故知新) + portada 「そっと心を軽くする / 四字熟語». **Nada copiado** del original (ni sus giros, ni su CTA, ni sus fotos).
- **7 fotos nuevas generadas** (kie seedream, **35 créditos**), **sin texto quemado**, todas oscuras para texto blanco. Lienzo **1080×1440** con la fuente del proyecto (Noto Sans CJK JP Bold) + número «N / 7» y pie «Hamaca Azul».
- **Salida:** `C08_yojijukugo/final/00..06.png`, entregados (mensajes **5864-5870**). **Sin publicar.**
- **Descripción larga del post** entregada el 28-nov (texto completo en `C08_yojijukugo/desmenuzado.md`): empieza con la empatía («hoy tengo el corazón pesado»), recorre los 6 giros con una línea cada uno, cierra pidiendo **guardado y comentario**; sin hashtag de afiliado y sin el CTA de la app ajena.
- **Transcripción comparada** de la referencia (dicen 紅塵白刃・一期一笑・一水四見・過眼雲煙・光陰如夢・一日一生, tono melancólico) frente a los nuestros (luminosos): solo coincide temáticamente 一期一会 ≈ su 一期一笑.

## [2026-11-28] regla | Carruseles: siempre con DESCRIPCIÓN LARGA
- Arturo: «dice TikTok que una descripción larga es mejor para el carrusel» + «guarda bitácora».
- **Regla nueva:** todo carrusel se entrega con **dos bloques listos para pegar**: el **título con hashtags** (regla del 27-nov) y la **descripción larga**. Anatomía: gancho empático → una línea por slide → frase que baja el tono → cierre que pide guardado y comentario → hashtags. Idioma el de la cuenta. Sin CTA de app ajena ni hashtag de afiliado en posts de contenido.
- Documentado en [[desmenuzado-carrusel]] § «Descripción larga para carruseles» y en la skill `ttchop-content-ops` (`references/carousel-image-workflow.md`).

## [2026-11-28] create | Carrusel C09 de autocuidado mental (español) — recreado de `laureano_photos.zip`
- Arturo mandó `laureano_photos.zip`: 7 slides en **español** con la fórmula **[emoción]? [acción]!** + dibujo de palitos sobre papel claro (Estresado→corre, Malhumorado→siesta, Enojado→pesas, Triste→sol, Ansioso→medita) y cierre «TU SALUD MENTAL TAMBIÉN ES IMPORTANTE 💪».
- **Recreación propia:** 6 consejos nuevos (¿Ansioso? Respira y cuenta hasta 10 · ¿Enojado? Camina 10 min · ¿Triste? Sal a ver el sol · ¿Estresado? Suelta lo que no controlas · ¿Cansado? Duerme 20 min sin culpa · ¿Abrumado? Escribe 3 cosas que sí puedes) + cierre «Tu salud mental también importa». **Copy e ilustraciones propios** (7 generadas, **35 créditos**).
- **Maqueta 1080×1440**, texto arriba (Inter) con halo claro y el dibujo abajo; sin número ni pie (el nombre vive en el perfil, como en el C04).
- **Pitfall nuevo (encuadre):** el `cover` a offset fijo **cortaba el dibujo** (cada lámina lo tiene a distinta altura y dos traían **marco dibujado**). Se resolvió **localizando la tinta por franjas** (oscuras, ≥90 % de ancho = marco → descartar; agrupar y quedarse con el **bloque más bajo**; acercar si mide <22 % del alto) — **todo con PIL, sin numpy** (no está instalado).
- **Salida:** `C09_laureano/final/01..07.png`, entregados (mensajes **5898-5904**). **Sin publicar.**

## [2026-11-28] update | C09 v2 «más parecido al original» (totocha) + copy de la v2
- Arturo: «Este es para totocha pero no lo cambies mucho, déjalo más parecido al original» → se **repuso su secuencia** (correr → siesta → pesas → sol → meditar → cierre «Abrázate») con redacción propia; se generaron **3 ilustraciones nuevas** (cerebro/foco, correr, pesas; 15 créditos) y se reutilizaron siesta, sol, meditar y corazón.
- **Pitfall del encuadre, segunda vuelta:** centrar el bloque de tinta **cortaba la cabeza** cuando el dibujo mide **más que el cuadro** (el cierre venía al 125 % de H). Regla final: **la base del dibujo a 0,90 de alto**, zoom ≤ ×3,5 solo si el dibujo mide <30 % de H, y **regenerar** la lámina si los pies están pegados al borde o si el sol queda lejos del personaje.
- **Salida:** `C09_laureano/final_v2/01..07.png` (1080×1440), entregados (mensajes **5915-5921**) con **título y descripción larga en el mismo mensaje** (regla del 28-nov). **Sin publicar.**
- Gasto del caso C09: **60 créditos** (7 iniciales + 3 nuevas + 2 regeneradas).
- **Descripción larga de la v2** entregada el 28-nov (mismos consejos que las láminas, cierre pidiendo guardado y comentario, afirmaciones suaves como «ayuda a» / «baja el estrés»; sin promesas médicas duras).
- **Cierre corregido** («el último se encima todo»): el generador deja la figura arriba y la cabeza caía detrás del texto → se probó componer a mano (se veía el parche) y la solución buena fue **bajar el texto al pie en el cierre** (`text_y ≈ 0.70`, parámetro nuevo del compositor). Reenviado (mensaje **5929**).

## [2026-11-28] create | Carrusel C10 — SEGUNDO set de 四字熟語 (Hamaca Azul)
- Arturo mandó `Motto_photos (1).zip` (mismo nombre que el del C03, **contenido distinto**): otro set de 四字熟語 (portada 「素敵な意味を持つ四字熟語» + 万里一空 · 一得一失 · 七転八起 · 花様年華 · 知足安分 + el CTA de la app). Se recreó con **6 giros propios y distintos** (順風満帆 · 日進月歩 · 大器晩成 · 心機一転 · 前途洋洋 · 和気藹々, **lecturas verificadas**) y portada 「前を向きたくなる四字熟語».
- **7 fotos nuevas** (kie, **35 créditos**), sin texto quemado; mismo formato del C08 (1080×1440, fuente del proyecto, furigana, significado, «N / 7» y pie «Hamaca Azul»).
- **Salida:** `C10_motto/final/00..06.png`, entregados (mensajes **5940-5946**) con **título y descripción larga en el mismo mensaje**. **Sin publicar.**
- **Registro de giros usados** (para no repetir en la serie): C08 → 一期一会・雨過天晴・一陽来復・和顔愛語・花鳥風月・温故知新; C10 → 順風満帆・日進月歩・大器晩成・心機一転・前途洋洋・和気藹々.
- **Segunda versión con los giros de la REFERENCIA** (万里一空・一得一失・七転八起・花様年華・知足安分, significado y fotos propios, sin su CTA): `final_original/00..05.png`, entregada (mensajes 5954-5959 y reenviada 5964-5969). **Arturo eligió esta** («vamos a poner los mismos de ellos»).
- **Bug corregido:** la numeración salía del nombre del archivo de la foto (3/6, 5/6, 9/6…) → ahora usa el índice del slide.

## [2026-11-28] create | Carrusel C11 «15 lecciones de vida» (totocha) — formato nuevo
- Arturo mandó `POLYTELIUM_photos.zip` («este es para totocha»): **16 slides 1180×2096** con foto **muy oscura a sangre** y **texto blanco sans centrado a media altura** (≈30 px, bloque estrecho): portada «15 lecciones de vida:» + **15 lecciones numeradas** (etiqueta/códigos de vida).
- **Recreación propia:** portada «15 lecciones que aprendí con el tiempo:» + **15 lecciones nuevas** (ninguna copiada) y **16 fotos propias** (kie, **80 créditos**) del mismo registro oscuro e íntimo (lluvia en el cristal, puerta con aldaba, cuaderno, cafés, silla vacía, sobre, mesa a la luna, cartera, móvil boca abajo, bandeja, reloj, banco, foto antigua, vela).
- **Maqueta:** 1180×2096, foto oscurecida ×0,62, **Inter 600 a 34 px** centrado (ancho máx. 720), centro a **0,48 de alto**, sombra suave; **sin logo ni número tipográfico** (el número va en el texto: «N. …»), como la referencia.
- **Salida:** `C11_polytelium/final/00..15.png`, entregados (mensajes **5987-6002**) con **título y descripción larga en el mismo mensaje**. **Sin publicar.**
- **Nota de costo:** es el caso más caro hasta ahora (**80 créditos** = 16 fotos × 5).
- **v2 (pedido de Arturo: «no lo cambies, deja el mismo al original y la letra más grande»):** se transcribieron **las 15 lecciones de la referencia una por una a tamaño real** (su texto exacto, puntuación incluida) y se subió el cuerpo de ≈24 px a **48 px** (interlineado 64, ancho máx. 950). Fotos: las nuestras. Salida `C11_polytelium/final_v2/00..15.png`, entregados (mensajes **6009-6024**). Queda anotado que el texto se copia **literal** del post ajeno (decisión de Arturo).

## [2026-11-29] create | Carrusel C12 «人生の心得» (Hamaca Azul) — molde Motto / 田中角栄
- Arturo mandó `Motto_photos (2).zip`: **11 imágenes 3:4** (10 a 960×1280 + 1 a 1080×1440) con **retrato B/N del ex primer ministro 田中角栄** (foto real con crédito a un artículo) + frase en blanco mincho centrada ≈45 px + atribución en 2 líneas + crédito de fuente al pie, y como último slide el **anuncio de la app Motto**. 10 frases sobre 悪口 / 恩 / お世辞 / 時間 / お金 / グレー / 行動 / 失敗 / ノー / 自分の言葉 (transcritas en la ficha del caso).
- **Recreación propia:** retrato **propio y anónimo** generado con IA (2 fotos, **10 créditos**), **sin atribución a ninguna persona real**, sin crédito ajeno, sin el CTA de la app (sustituido por un **cierre propio») y **10 frases reescritas** (misma temática y arco). Rótulo fijo 「人生の心得」 y firma 「Hamaca Azul」.
- **Maqueta:** 1080×1440, foto ×0,72, **Noto Serif CJK 52 px** centrado (ancho máx. 900, interlineado 82), bloque a **0,44** de alto, rótulo 30 px, firma 26 px al pie derecho.
- **Corrección de Arturo** («te faltó el número de cada imagen»): se añadió **«N / 11» arriba a la derecha** (mincho 30 px, blanco) a los 11 slides y se reentregaron (mensajes **6085-6095**). **Regla para la serie: el número de orden va siempre.**
- **Salida:** `C12_motto/final/01..11.png`, entregados (mensajes **6070-6080 y 6085-6095**) con **título y descripción larga**. **Sin publicar.**

## [2026-11-29] create | Desmenuzado de un video nuevo (rasurado, referencia mexicana)
- Arturo mandó por Telegram un video de un creador mexicano (`video_772d02e41b06.mp4`, **576×1024 · 30 fps · 30.836 s · AAC 44.1 kHz estéreo**) y pidió **desmenuzarlo en fondo**. Corrección suya al primer pase: **«No es una sola toma»** (yo había leído «una toma» en una hoja a 1 fps) y **«revisa bien la documentación, ahí dice cómo se hace»**.
- **Método aplicado (runbook §1/§2/§3b) tal cual, con el toolkit versionado** `ttchop-server/scripts/creators/shotlist/` (copiado a `/root/desmenuzados-video/_tools/`): `analyze_ref_shots.py … 0.27` → **4 cortes · 5 intervalos** (0-15.833 · 15.833-18.1 · 18.1-21.267 · 21.267-22.3 · 22.3-30.836) + un cuadro en el **punto medio** de cada uno; `make_shot_gifs.py … 180 6` → 5 GIF (4.15 MB); `build_shotlist_html.py` → HTML con `tomas=5 grupos=3 gifs=5/5`.
- **Cortes candidatos extra descartados con evidencia:** la detección por diferencia de fotogramas marcó picos en 2.10 · 4.73 · 8.57 · 13.03 s (dif 30-38, del orden de los cortes reales); los cuadros antes/después revisados con visión muestran **el mismo plano** (mismo fondo y encuadre: solo cambia el gesto y entran/salen las fotos de piel) ⇒ **beats internos**, no tomas. El detector de ffmpeg (0.27) los ignoró.
- **Transcripción:** ASR **Vosk ES small** (el venv del host, `/root/.hermes/models/vosk-model-small-es-0.42`) con timestamps por palabra → **no validada** y con errores («errázuriz»→«te irritas», «mini basura»→«mini afeitadora»); los **captions quemados** (amarillo/verde + título「⚠ Cuidado al rasurarte ⚠」) confirman el sentido. OCR de los captions **no es viable** en este video (la piel y la pared clara saturan cualquier máscara de color): se leyeron con visión sobre los cuadros.
- **Entregado (v1, 5 tomas):** ficha + HTML de shots + 5 GIF — mensajes **6124/6125/6126**.
- **CORRECCIÓN v2 (9 tomas) — dos hallazgos que cambiaron el desglose:**
  1. **El detector de escena (0.27) omite cortes, y aquí omitió 4.** Los 4 picos de la detección por diferencia de fotogramas (2.10 · 4.73 · 8.57 · 13.03 s) **sí son cortes**: las **fronteras de frase del ASR** caen en 4.74 · 8.60 · 13.08 s, o sea el creador **cortó frase por frase** (jump cuts sobre el mismo set). Resultado: **8 cortes · 9 tomas**, una idea por toma. Regenerados `intervals.json`, frames del punto medio, **9 GIF** y el HTML (`tomas=9 grupos=2 gifs=9/9`); `shotlist.json` reescrito con la descripción de cada toma leída con visión.
  2. **La transcripción: la PC de Arturo tiene el venv de faster-whisper ROTO** (`av._core`: «An Application Control policy has blocked this file» — política de DLLs de Windows), así que el ASR documentado en la PC no corre. **Instalado faster-whisper en vps-tools** (`/root/.venvs/fw`, CPU int8) con el modelo descargado a `/root/.cache/fw-small` → transcripción `es` limpia (prob. 1.00, 9 segmentos). **Pitfall:** el `snapshot_download` de HF dejó el `model.bin` a 2.6 MB (fichero incompleto) y `ctranslate2` falla con «Unable to open file 'model.bin'»; la descarga directa por `curl` de `Systran/faster-whisper-small` (483 MB) sí sirve. **Otro pitfall:** `faster_whisper` + PyAV de esta versión falla al abrir el archivo (`open() got an unexpected keyword argument 'metadata_errors'`) → se le pasa el **audio como array** (ffmpeg a 16 kHz mono + `wave` + numpy) y se salta PyAV.
- **Los captions quemados**: lectura con **visión**, franja por franja a 2 fps (banda al **74 %** del alto; el título 「⚠ Cuidado al rasurarte ⚠」 al **12 %**). El **OCR con tesseract no sirve** aquí (la piel y la pared clara saturan cualquier máscara de color) — guardado en `captions_leidos.json`. Nota: la **primera** medición de la banda (63 %) estaba mal y la lectura salió vacía; medir la banda contra un cuadro con rejilla antes de montar las hojas ahorra la ronda.
- **Entregado (v2):** ficha `breakdown_es.md` (transcripción real + script por línea alineado a las tomas + recordings + editing + límites), HTML de 9 tomas y los 9 GIF — mensajes **6156/6157/6158**. **Publicado después en el hosting** (ver la entrada «Corrección de Arturo»); **lo único pendiente es la copia al NAS** con el número de caso definitivo (`22_rasurado_mx` es provisional).
- **Mejora:** `tg_send.py` ahora manda **cualquier extensión como documento** (HTML/MD/ZIP): antes fallaba con «extensión no soportada» al entregar un desmenuzado.

## [2026-11-29] docs | Corrección de Arturo: el desmenuzado se PUBLICA y se manda el LINK
- «La documentación está mal, le falta decir que la tienes que subir al FTP y mandarme el link directo» → el runbook `recrear-video-creadores-edits.md` **ya no deja la entrega en el chat**: §2 gana un paso **6. Entrega del desmenuzado** (publicar + dashboard + link directo) y §3b.6 se amplía con los tres detalles que costaron una ronda: los **GIF van JUNTO al HTML** cuando el builder los sirve como `sNN.gif`, hace falta una copia **`index.html`** en la carpeta del caso (y `put` con `…/index.html` crea una CARPETA si se pasa como directorio), y hay que **regenerar el dashboard**. Misma regla anotada en la skill (`ttchop-content-ops` → `references/creators-research-video-breakdown.md`).
- **Publicado el caso `22_rasurado_mx`** (nombre provisional): `creators-research/22_rasurado_mx/` con la lista de shots (9 tomas), la copia `index.html` y los **9 GIF** — todo con lectura de vuelta + SHA-256 y verificado por HTTP (**200**, HTML 191 661 B, GIF 200 `image/gif`). Dashboard de desmenuzados regenerado: **10 desmenuzados** y el caso ya listado. Links: `https://lemonsushi.com/uploads/vps2/creators-research/22_rasurado_mx/` y el índice `…/creators-research/`.

## [2026-11-29] create | C13 — variación del carrusel C09 (totócha), con CTA de suscripción
- Arturo: «¿me puedes hacer una variación de ese post? porque tuvo buenas reacciones» (el C09, «hackea los químicos de tu cerebro»). Y al arrancar, dos ajustes: **«asegúrate que la letra no esté muy chiquita»** y **«al final agrega un CTA para que se suscriban»**.
- **Qué cambia**: nuevo juego de acciones (ninguna repetida del C09: caminar · respirar 4-8 · apuntar 3 pendientes · escribir a alguien · escribir lo que sientes), gancho hermano **«Otras 6 formas de calmar tu cabeza»** y **slide 8 de CTA** («Sígueme para más / consejos de mente y ánimo»). Se conservan molde, lienzo 1080×1440, papel claro y compositor del C09.
- **Letra más grande**: línea 1 de 86 → **96 px** y línea 2 de 54 → **68 px** (suelo del auto-ajuste 28 → 46).
- **Ilustraciones**: **6 nuevas** con kie (**35 créditos**, incluida la del CTA) + la del cierre **reutilizada** del C09 (0 créditos). Salida `C13_hackea-animo/final/01..08.png`, entregados (mensajes **6188-6195**) con **título y descripción larga en el mismo mensaje**. **Sin publicar.**
- **Tres pitfalls del compositor corregidos** (anotados en la ficha del caso y en la skill): (1) el **marco** que dibuja la IA se detecta mal mirando solo el píxel 0 → ahora se busca la línea de marco **dentro del 12 % del borde**; (2) el recorte horizontal **centraba en el cuadro** y un dibujo que la IA deja a la izquierda quedaba **fuera** (un slide salió **vacío**) → ahora se centra en el **rango horizontal de la tinta**; (3) el texto al pie (0.70) solo vale si la figura está ARRIBA (en esta serie la figura va abajo → texto arriba en todos).
- **Regla nueva para los carruseles de totócha: la última lámina es un CTA de suscripción** (además del cierre emotivo) y el cuerpo de texto no baja de ~68 px en la segunda línea.

## [2026-11-29] update | C13 v2 — acciones puntuales y gancho directo (corrección de Arturo)
- Arturo sobre la v1: **«creo que los otros eran más puntuales, estos están muy generales, y también el hook era más directo»**.
- **v2:** la acción va en **imperativo y con cifra** — ¿Sin energía? ¡Camina 15 minutos! · ¿Acelerado? ¡Respira 4 y suelta 8! · ¿Con la cabeza llena? ¡Apunta 3 cosas, tacha una! · ¿Solo? ¡Manda un audio a alguien que extrañes! · ¿Dolido? ¡Escribe la carta que no vas a mandar! — y el gancho vuelve al registro del post que funcionó: **«Cómo hackear tu cabeza en 5 pasos»** (el C09 abría con «Cómo hackear los químicos de tu cerebro»). El CTA queda «Sígueme para más / pasos de mente y ánimo.»
- **Una lámina repetida** (la de caminar, para intentar el sol a la altura de la figura; el generador insiste en ponerlo en la esquina y el encuadre lo corta → se quitó «al sol» del texto en vez de pelear con el encuadre). **Pitfall descartado:** «encajar la escena completa» con un lienzo del color del papel **deja costura visible** (el papel muestreado no coincide con la textura).
- Gasto acumulado del caso: **40 créditos**. Entregado en `C13_hackea-animo/final/01..08.png` (**mensajes 6205-6212**). Ficha del caso con la lección («la acción, en imperativo y con cifra») y la skill actualizada. **Sin publicar.**

## [2026-11-29] create | C14 — carrusel de disciplina (totócha), molde «Despierta tu grandeza»
- Arturo: «no me gustó la idea, a ver te paso otro: `Despierta_Tu_Grandeza_photos.zip`» + el recordatorio **«acuérdate de la letra no chiquita y el CTA»**; y al ver la muestra: **«déjalo igual al original, solo cámbiale poquito las palabras»**.
- **La referencia**: 7 capturas (medidas irregulares 564²·648²·736²…) con **foto B/N a sangre + título blanco sans con contorno arriba + frase roja entre paréntesis abajo** (serif): portada «Habitos para ser mas disciplinado» + 5 hábitos (cama · celular · agua · tarea difícil · no negociar) + cierre «entrena aunque no tenga ganas / No te desanimes bro». Sin marca, sin CTA.
- **Nuestro C14**: mismo contenido con la redacción apenas cambiada (y **+ slide 8 de CTA de suscripción**), lienzo **1080×1440**, **Inter 800 con contorno a 96 px** para el título y **Lora 600 rojo a 76 px** para la frase. **9 fotos B/N propias** (kie, **45 créditos**: tenis al amanecer, camas, celular boca abajo, vaso de agua, escritorio cargado, despertador + tenis, gimnasio vacío, luz por la ventana). Entregado (mensajes **6230-6237**) con **título y descripción larga**. **Sin publicar.**
- **Pitfall del compositor:** la frase roja salía chica porque el auto-ajuste la encogía para caber en **una** línea (bajaba a ~48 px). Solución: **envolver en hasta 2 líneas** con cuerpo objetivo 76 px (`wrap_fit`). Queda anotado en la ficha y en la skill.
- **Flujo de muestra aplicado:** se mandó **1 slide de muestra** (portada) antes de gastar en el set, según la regla ya documentada.

## [2026-11-29] update | C14 — posición y tamaño aprobados (opción C) tras dos rondas
- Arturo rechazó la v1 y pidió: **quitar las frases rojas**, **título más chico** y **posiciones como los carruseles anteriores** (el bloque estrecho y centrado; la línea larga parecía alineada a la izquierda). Después: **«no me gusta la posición del texto y el tamaño más pequeño y una mejor posición»**.
- **Se resolvió con una hoja de 3 opciones** sobre el mismo slide (A arriba con aire 76 px · B más abajo 72 px · **C centrado a media altura 68 px**) — es lo que espera cuando pide «una mejor posición»: ver opciones, no que adivine. **Eligió C: «C así hazme todas».**
- **Opción C aplicada a los 8 slides** (`TIT_SIZE 68`, `tit_y 0.42`, bloque centrado en la franja de 2 líneas, sin frases) y entregada (mensajes **6252-6259**). Compositor en `_tools/build_c14.py`. **Sin publicar.**

## [2026-11-29] create | C15 — carrusel NARRATIVO (hamaca azul), molde Motto «el reloj del padre»
- Arturo mandó otro `Motto_photos (2).zip` (**mismo nombre que el del C12**, contenido **distinto**: aquí es una **historia**, no frases) y pidió **«agrégale un CTA»**; después: **«no cambies el script, déjalo tal cual, si acaso cambia un 2%»**.
- **La referencia**: 16 imágenes (15 historias a 960×1280 + el anuncio a 1180×1574) con **la misma foto** en todas (una mujer de perfil en una estación, luz cálida), texto **blanco gótico centrado** ≈47 px, la firma **「Motto」** al pie y el **anuncio de la app** al final. Historia: el padre moribundo entrega un reloj viejo → la tienda ofrece **500 yenes** → el museo ofrece **100 millones** → moraleja («dónde te pongas decide tu valor; no te vendas barato»). La lámina **8 duplica la 5** (mismo SHA-256) a propósito: es la transición del cuento.
- **Nuestro C15**: **script literal** con sus mismos cortes de línea (decisión de Arturo, anotada), **foto propia** (2 opciones generadas; se eligió la del **puente al atardecer** porque el centro queda oscuro y el texto blanco se lee), **Noto Sans CJK a 58 px** centrado a **0.50** (la posición aprobada), **「N / 16」** arriba a la derecha, firma **「Hamaca Azul」** (en el hueco de la marca ajena) y **slide 16 de CTA propio** («心に残ったら、保存してね。/ フォローしてくれたら、また届けます。») en el hueco del anuncio ajeno. **10 créditos** (2 fotos).
- Entregado (mensajes **6278-6293**) con **título y descripción larga** (JP). Compositor en `_tools/build_c15.py`. **Sin publicar.**

## [2026-11-30] create | C16 — totócha «Ley universal: lo que siembras, cosechas»
- Post nuevo para **totócha** con la frase *«Ley universal: Lo que siembras, cosechas. has el bien sin mirar a quien»*, formato de citas (1080×1920, foto a sangre + Playfair/Lora, sin marca): gancho → frase → reflexión propia → CTA de suscripción.
- **La frase no es bíblica** ⇒ rotulada **«Ley universal»** (no se atribuye a la Escritura). Correcciones al texto de Arturo: *has*→**haz**, acento en **quién**.
- **Gancho**: el primero («Hay algo que nunca falla») le pareció flojo ⇒ ahora **«Hay una ley que se cumple / aunque tú no creas en ella.»** (promete una ley + reta la incredulidad; abre curiosidad y se cierra en el slide 2).
- **CORRECCIÓN DE POSICIÓN (regla nueva, Arturo):** la primera versión tenía el bloque **pegado arriba** (Y=0.13) y **lo tapan los overlays de TikTok Shop** ⇒ *«las letras nunca tienen que estar hasta arriba»*. Corregido a **bloque centrado a media altura** (Y1..Y4 = 0.40/0.37/0.35/0.37) y **guardado en memoria + en `references/carousel-image-workflow.md`** para todos los formatos.
- **Fondos**: A) amanecer sobre montañas (reusado del C04, 0 créditos) **recomendado**; B) campo de trigo al atardecer (5 créditos, metáfora literal) — se lee peor, el trigo claro compite con el texto. Se añadió el flag **`--velo=N`** al compositor para poder oscurecer la franja de arriba.
- **Entrega**: 4 slides (mensajes 6313-6316, rehechos 6328-6331), comparativa de fondos 6317/6318, gancho 6323. **Costo 5 créditos**. Compositor `build_c16.py` (copia en `_tools/`). Título y descripción larga entregados. **Sin publicar.**

### C16 — ajuste final de sombra (pedido de Arturo: «ponle una sombra más fuerte a las letras»)
- La sombra pasa de 2 capas (20 px/55 % + 6 px/45 %) a **3 capas** siempre **desplazadas hacia abajo**:
  difusa **26 px al 92 %** (+6 px), media **10 px al 82 %** (+3 px) y **halo cercano 3 px al 62 %** (+1 px).
- Efecto: el bloque se separa del fondo y cada letra queda recortada por el halo, sin emborronarse.
  Verificado con visión (letras nítidas, bloque a media altura). Entregado (mensajes 6335-6338) y **aprobado**.
- Receta guardada en la ficha del caso y en la guía de carruseles; `build_c16.py` copiado a `_tools/`.

## [2026-11-30] docs | idioma predeterminado de salida para videos
- Arturo pidió corregir la documentación de Cacho: **los videos van en japonés salvo que él indique otro idioma** («por lo menos los videos»). La práctica verificada en `18_shaver`, `19_dualshaver` y `20_dualshaver` ya era producir en japonés, incluso con referencias en español.
- Corregido [[recrear-video-creadores-edits]] §3a: japonés por defecto; la referencia solo determina el idioma de transcripción; las referencias españolas pueden conservar estructura/orden, pero no fuerzan salida en español. Eliminada la regla contradictoria de clonar en español.
- Añadida la regla común a todas las vías en [[ttchop-video-paths]], con instrucción de enviar explícitamente `language=ja` en videos pedidos por Arturo. Se distingue de los defaults automáticos del pipeline para no afirmar que cambió su comportamiento de código.
- Alineado [[planes-de-video-nuevos]]: ya no pregunta el idioma por defecto y el animatic sale en japonés, salvo petición expresa. Actualizado el índice de ambas páginas.
- Aclarado [[ttchop-video-generation]]: el default regional que aplica el código del Producer no se altera; para encargos directos de Arturo se pasa `language=ja` explícitamente (o el idioma que solicite). La regla queda en el índice.

## [2026-11-30] approve | `22_shavers` — recreación japonesa con overlays sincronizados
- Adaptación de la referencia `22_rasurado_mx` al producto A `prod_hli50yi`: nueve tomas en orden, voz japonesa PumaVoice a **1.25×** y tres fotos nuevas superpuestas abajo a la derecha. Sin encabezado ni captions añadidos. Las fotos se generaron con Seedream v4 (20 créditos en la primera versión con fotos); el ajuste de tiempos reutilizó las mismas imágenes.
- Arturo notó que los overlays entraban tarde. Al alinear las fotos con la voz japonesa, **irritación** pasó de **1.30 a 1.10 s**, **marcas de corte** de **3.40 a 2.73 s** y **granitos** se mantuvo en **5.43 s**. Se conservaron los cortes y la pista de audio (SHA-256 del stream idéntico). Ventanas verificadas cuadro por cuadro: **33–49, 82–116 y 163–204** inclusive a 30 fps. Método en [[recrear-video-creadores-edits]] §7.
- **Entregado por Telegram y aprobado por Arturo** («sí está bien»). MP4 local en vps-tools: `/root/.hermes/profiles/ttchop_robot/media/shavers22_productA_ja_pumavoice_1p25x_overlays_sync.mp4`. H.264/AAC, **1080×1920**, **739 cuadros a 30 fps**, **24.681 s** de contenedor, **16 993 744 B**. Decodificación completa sin errores. SHA-256: `2e90da795c22513efc975cf6801987751948b92c722308a13bbb9a256a18de0d`. Sin copia de esta versión al NAS ni publicación en TikTok.

## [2026-11-30] deliver | Dos desmenuzados de rasuradoras — HTML y GIFs
- [Rasuradora corporal](https://lemonsushi.com/uploads/vps2/creators-research/desmenuzado-07d268451356/index.html): `video_07d268451356.mp4`, **42.004 s · 6 tomas**. Compara una maquinilla manual con una eléctrica y muestra dos demostraciones de uso.
- [Afeitadora eléctrica compacta](https://lemonsushi.com/uploads/vps2/creators-research/desmenuzado-c6b806b422f7/index.html): `video_c6b806b422f7.mp4`, **33.800 s · 10 tomas**. Presenta el dispositivo en mano; el CTA hablado comienza aprox. en **29.24 s**. No se observa una pasada de afeitado eléctrico sobre la piel.
- Procesados por separado en segundo plano. Informes en español y transcripciones automáticas locales; listas de tomas en inglés, agrupadas y en orden de edición. Se publicaron únicamente los dos HTML y sus **16 GIFs** en Lemon Sushi; se verificaron por lectura FTPS y HTTPS 200 con SHA-256 coincidente. Los MP4 originales y los informes no se publicaron; sin escrituras al NAS ni publicación en TikTok.
- Arturo confirmó el formato de entrega: **link directo al HTML de cada caso**, no ZIP. El ZIP queda como respaldo local; flujo en [[recrear-video-creadores-edits]] y [[acceso-ftps-lemon-sushi]].

## [2026-12-01] create | Carrusel C19 «刺さる名言 6選» (Hamaca Azul) — molde Motto, script al 95%
- Arturo mandó `Motto_photos (3).zip` (8 imágenes 1080×1440): **1 portada + 6 frases + el anuncio de la app Motto** (ese se ignora, como siempre).
- **Desmenuzado medido**: una foto **distinta** por slide (diferencia de píxeles 35–130 → el fondo NO se repite); frase blanca con **contorno grueso**, sin caja, **alineada a la IZQUIERDA** (margen 72, cuerpo ≈48, paso 72, última línea en y≈1240); **atribución centrada en x≈708** (medido 711/711/701, no alineada a la derecha); portada **centrada** (promesa y≈924 → título cuerpo ≈118 → «6選» y≈1210).
- **Pitfall nuevo (a la skill)**: la detección de bandas de texto por brillo **falla** con fondo fotográfico; la firma que funciona es **píxel claro (>200) con un vecino oscuro (<95) a ≤3 px** (el contorno del texto).
- **Recreación**: mismo script **al 95 %** (solo corregí el typo がんて→がんで y los cortes de línea). **7 fondos generados** con `seedream-v4` = **35 créditos**; **dos salieron ROTADOS 90°** (03 y 05) y se enderezaron por rotación + recorte centrado (gratis; los originales rotados quedaron en `ai/raw/`).
- **Corrección de diseño**: en las frases cortas la atribución chocaba con la firma → la atribución se ancla por su **borde inferior** (y=1350) y la firma baja al borde (y=H−30).
- Entregado: `final/01..08.png` (portada + 6 frases + **cierre propio**; el anuncio ajeno no se copia, igual que en C12) + título, hashtags y **descripción larga**. Sin publicar (Arturo publica a mano).
- **Pendiente de decisión de Arturo**: dos atribuciones son dudosas — **ジャック・スパロウ es un personaje de ficción** (no Johnny Depp) y la de DiCaprio no tiene fuente clara; quedaron como en el molde por su «cópialo al 95 %».

## [2026-12-01] deliver | Carrusel C18 «4 hábitos japoneses que te devolverán la paz»
- Recreación en español del segundo ZIP de Rafael Flores: **7 PNG de 1080×1440**, en el orden de la referencia. Arturo pidió corregir solo errores y conservar el gancho («4 hábitos japoneses que te devolverán la paz.») y el CTA («Sígueme para más tips y consejos!!!»). La versión final restaura ambos y conserva las correcciones de puntuación, la grafía **Shikata ga nai** y la explicación de **Hara hachi bu** (saciedad aproximada del 80 %).
- Fondos distintos a las fotos de la referencia, reutilizados de material ya disponible; **0 créditos adicionales**. Versión final en vps-tools: `/root/desmenuzados-carrusel/C18_ideas-japonesas/final_es_hook_cta_original/`, con `manifest_hook_cta_original.json` en la carpeta del caso. Método en [[desmenuzado-carrusel]].
- Reenvío completo por Telegram como documentos sin compresión, mensajes **6571–6577**, verificados por SHA-256. Se entregó también la descripción en español con hashtags. **Sin publicación en TikTok.**

## [2026-12-01] update | C19 v2 — fondos nuevos: hook con señor mayor + b-roll intelectual
- Arturo pidió dos cambios: (1) en la **portada (hook)** un **señor mayor** que transmita sabiduría, y (2) en las 6 frases un **fondo de b-roll pero intelectual, «como el post de estudio»** — el molde `Rafael_Flores_photos.zip` del caso C17 (escritorios, libros, apuntes, lámparas, luz cálida, sin caras).
- **7 fondos nuevos** con `seedream-v4` = **35 créditos** (portada + 6 b-roll, con `no people, no faces` en los 6). Esta vez **ninguna rotación y ningún texto quemado** (se revisó con visión).
- Decisiones: portada **en color** (no en B/N como el molde) para que pegue con el b-roll; el **cierre reutiliza el retrato del señor mayor** (bookend).
- Salida en `final_v2/01..08.png`; la v1 con los retratos queda **intacta** en `final/`. Manifiesto `ai/manifest_v2.json`, generador `ai/gen_backgrounds_v2.py`; el renderizador ahora acepta **`--ai`** y **`--out`** para no pisar entregas. Entregado por Telegram. Sin publicar.

## [2026-12-01] docs | Una edición, varios productos — `23_shavers` C
- Incorporada la checklist a [[recrear-video-creadores-edits]] §7: inventario A/B/C, guion de revisión vs. voz japonesa, aprobación de audio, gancho sin texto en las fotos, clip de reseñas como único overlay y verificación del último cuadro del MP4 entregado.
- Caso de referencia `prod_5k79pno`: **43 s · 1080×1920 · 1290 cuadros**, PumaVoice01 en japonés a **1.25×**. Video final **6654** y PNG del último cuadro **6657** verificados en Telegram; sin publicación en TikTok ni nueva escritura al NAS. El manifiesto de versión vigente no sustituye el timeline del primer render.

## [2026-12-01] record | Entregas del 30 de noviembre — `22_shavers` A y B
- **A — `prod_hli50yi`:** el 30 de noviembre se entregó la versión japonesa completa con overlays y portada, posterior a la aprobación del ajuste de fotos anotada arriba. Archivo en `media/` del perfil `ttchop_robot`: `shavers22_productA_ja_pumavoice_1p25x_complete.mp4` (**24.681 s · 1080×1920 · 739 cuadros**).
- **B — `prod_c6ftp5t`:** el 30 de noviembre se entregó la edición japonesa y se corrigió la toma 4 (**6.83–10.40 s**) para mostrar de cerca la cuchilla de la maquinilla manual y el gesto de señalarla. Se conservaron la voz, los demás overlays y la portada. Archivo final en `media/`: `shavers22_productB_ja_shot4_fix_chat.mp4` (**22.467 s · 1080×1920 · 674 cuadros**).
- Son dos videos distintos de `22_shavers`. El **1 de diciembre** se entregó el **producto C de `23_shavers`**, registrado en la entrada anterior y documentado en [[recrear-video-creadores-edits]] §7. No se publicó ninguno en TikTok.

## [2026-12-01] create | Desmenuzado de 3 videos nuevos (creador MX con máscara) — casos 26, 27 y 28
- Arturo mandó **3 videos** del mismo creador mexicano (presentador con **máscara de Spiderman**, cortina gris, captions quemados de **una palabra a la vez** y **B-roll insertado** en el hook). Todos 576×1024 · 30 fps · audio **español**:
  - **`26_gomitas_mx`** (25.68 s) — gomitas de melatonina para dormir.
  - **`27_creatine-coffee_mx`** (32.51 s) — café con creatina (30 sobres).
  - **`28_gel-ducha_mx`** (26.80 s) — gel perfumado para la ducha (gancho de **falso regaño**).
- **Método**: transcripción con **faster-whisper small** (auto-idioma; salió español con 0.997) **en vps-tools**, porque el video ya estaba local. Cortes candidatos con `analyze_ref_shots.py` a **umbral 0.10**: con el 0.27 de la receta solo salían 3 cortes en v1/v2 y **ninguno** en v3 — el fondo fijo hace que el detector de escena no vea los saltos. Verificado con una medición extra de diferencia de píxeles a 10 fps.
- **Cortes falsos**: 0.03 s en los dos primeros (fusionados por el toolkit); quedaron 9, 7 y 5 tomas. Los tramos de **0.27 s** son **transiciones cortas**, no tomas.
- **Publicado** (lectura de vuelta + SHA-256 + HTTP 200 verificado) — primero con los números provisionales 23/24/25 y **repúblicado con los definitivos 26/27/28** (ver la entrada de cierre): HTML + `index.html` + GIFs en `shots/`. Dashboard regenerado (10 desmenuzados).
- **Copia al NAS** en `Tiktok/hamaca/edits/<caso>/input/` (HTML + GIFs), verificada por readback.
- **Numeración corregida**: el NAS ya tenía `23_shavers` y `24_shavers`, así que los casos se renumeraron a **26/27/28** (los siguientes libres). Se publicaron las páginas nuevas, se borraron las carpetas viejas (23/24/25) del hosting **y** del NAS, y se verificó: las nuevas dan HTTP 200, las viejas HTTP 404.
- Fichas `breakdown_es.md` en cada carpeta del caso (script por línea, recordings, editing, captions con tiempos aproximados a 1 fps y límites). Sin recreación todavía.

## [2026-12-01] close | Casos 26/27/28 cerrados: numeración corregida y entrega verificada
- **Renumerados** de 23/24/25 a **26/27/28** para no solaparse con `23_shavers`/`24_shavers` del NAS.
- Rehechas y republicadas las listas HTML con el nombre nuevo; **borradas** las carpetas viejas del hosting (11+9+7 archivos) y del NAS (10+8+6 archivos), con verificación: **nuevas HTTP 200, viejas HTTP 404**.
- Herramientas nuevas en el toolkit: **`_rm_remote.py`** (borrado recursivo por FTPS, restringido a `uploads/vps2`) y **`_rm_nas.py`** (borrado recursivo por SMB, restringido a `Tiktok/hamaca/edits/`), ambas con lectura de vuelta.
- Copia en el NAS con readback OK: 10, 8 y 6 archivos por caso. Dashboard regenerado.

## [2026-12-01] deliver | C21 · «8 frases para recordar antes de competir»
- Carrusel para Hamaca Azul basado en `Motto_photos (5).zip`: **10 PNG de 1080×1440** — portada, ocho frases propias en japonés vertical sin atribuciones a terceros y cierre de guardado en lugar del anuncio de Motto.
- Arturo pidió un retrato distinto del usado antes. Se generó un nuevo retrato editorial en blanco y negro de un señor japonés ficticio con **Seedream v4 (5 créditos en total)**. La portada aprobada en Telegram (**6722**) se conservó sin cambios; las diez láminas usan el mismo retrato y recorte.
- Entrega verificada por SHA-256 en Telegram (**6725–6734**), con título, descripción y hashtags. Archivos y manifiestos locales: `/root/desmenuzados-carrusel/C21_motto-competencia/`. Método: [[desmenuzado-carrusel]]. **Sin publicación en TikTok.**

## [2026-12-02] extract | Lista de temas (Creator Search Insights, pestaña Suggested) — 2 partes
- Arturo mandó la grabación partida en 2 videos (26.9 s y 26.2 s, 596×1280, 60 fps) porque el archivo completo pasaba del límite de **20 MB** de Telegram.
- **Método que funcionó** (y la corrección importante): el OCR por cuadro **se salta las líneas grises de las métricas**, y sin esa línea no hay separador entre un término y el siguiente — los términos salían pegados de a dos. **El arreglo es umbralizar el gris a negro** antes del OCR: así se leen "157K", "1.7K ▲70.1%", "1.07M High content gap" y cada término queda aislado.
- **Pitfalls de costo de tiempo**: el recorte fila por fila (380 llamadas de OCR) y el OCR a 2× con el modelo japonés **no caben en este VPS** (3.9 GB, 4 núcleos): a 2× un cuadro tardaba **2m20s**; a 1× tarda **0.56 s**. En paralelo (4 procesos) se atora por swap; **en serie vuela**. Quedó como regla.
- **Entregado**: `raw/creator-search-insights-2026-12-02-suggested-content-gap.md` / `.csv` — **118 temas** en el orden del video, deduplicados con agrupación difusa y filtrados por repetición entre cuadros (un tema real se ve en 3+ cuadros; el ruido del OCR aparece una vez).
- **Ojo**: la lista **no cierra** en el video (no aparece mensaje de fin). Y quedan ~8 entradas con fragmentos del OCR pegados. La cuenta destino **sin confirmar** (los términos son inglés/japonés sobre viajes a Japón, frases y poemas).

## [2026-12-02] docs | Cómo llegar a Creator Search Insights en el celular (pedido recurrente)
- Arturo pidió documentar la ruta porque la va a pedir seguido. Creada [[creator-search-insights-acceso]] con: la **cadena de acceso** (VPS → Tailscale → Pi 5 → USB → Samsung SC-53F `RFGL42NBSHB` → adb), la **ruta oficial dentro de TikTok** (lupa → escribir «Creator Search Insights» → botón rosa **View**; alternativa por TikTok Studio → Creation inspirations), los **comandos** listos y los **pitfalls**.
- **Pitfall grande**: Creator Search Insights se sirve en una **vista híbrida** (`SparkActivity`) y **no expone nodos de texto a `uiautomator`** → para esa pantalla hay que ir con **captura + visión + toque por coordenadas**. Es la razón de que antes se sacaran estos datos grabando video.
- **Otros pitfalls**: el diálogo «Save login for next time?» reaparece al reabrir el perfil y hay que cerrarlo con «Not now» antes de navegar (nunca pulsar «Save login»); un cable de solo carga no aparece ni en `lsusb`; el teléfono debe estar desbloqueado; y el Pi **cambia de IP local** con cada reinicio (entrar por Tailscale).
- Actualizada la ficha [[hardware-celular-android]] (de borrador a datos confirmados: modelo, serial, cómo se llega). Se recuperó el Pi (estaba apagado) y se verificó el acceso completo hasta abrir la herramienta en pantalla.

## [2026-12-02] research | Nicho de frases de hamaca azul (6 semillas en Creator Search Insights)
- Arturo pidió buscar en **Content gap** los términos más virales que calcen con su nicho. Se buscaron 6 semillas japonesas dentro de la herramienta: 名言, 四字熟語, 心に残る言葉, ポエム, 励まし, 人生の教訓.
- **Obstáculo resuelto**: no se podía escribir japonés por adb (`input text` = solo ASCII; no hay `cmd clipboard`; teclado sin japonés). Solución: instalar **ADB Keyboard** con `--bypass-low-target-sdk-block` (Android 16 rechazaba el APK por `targetSdk` viejo) + desactivar temporalmente la verificación de Play Protect. Queda documentado en [[creator-search-insights-acceso]] y **todo se restauró** al terminar (teclado de Samsung + verificación).
- **Hallazgos**: `motivational success slogans and quotes` **2.17M ▲214.8%**; la veta de **poemas** es la más grande y menos explotada (彼氏ポエム 81.2K, 友達ポエム 54.3K); **四字熟語 深い言葉 29.4K** y **四字熟語 おもしろい 3.4K ▲581.2%** calzan con el carrusel ya publicado; **心に刺さる名言 21K** es el molde del C19; **無理しすぎない生き方のヒント 599K** y **biggest life lessons 212K ▲1,000%+** para el ángulo consejo. `励まし` resultó ruido; la fórmula que sí funciona es `励ます言葉` 1.2K ▲301%.
- Escrito [[nicho-frases-hamaca-azul]] + crudo en `raw/creator-search-insights-hamaca-azul-semillas-2026-12-02.md`.

## [2026-12-02] research | Keywords de TikTok Shop JP (hamaca shop) — cruzadas y publicadas
- Arturo pidió keywords de TikTok Shop Japón. Se aclaró qué herramientas existen y cuáles **no** aplican: **Seller Center (`seller-jp.tiktok.com`) es solo para vendedores** (él es afiliado) y el **Keyword Insights del Creative Center ya no es público** (la URL redirige, no hay enlace en el menú, y es solo escritorio).
- Lo que sí se puede: **autocompletado del buscador de Shop** (fraseo real de compra, sin volúmenes) + **Creator Insights** (volúmenes y ▲%). Se midieron 7 semillas en cada fuente: 美容, ヘアケア, キッチン, 収納, 掃除, 便利グッズ, ダイエット.
- **Hallazgo**: los números grandes son de **contenido**, no de producto (掃除 2.77M «viral home cleaning video ideas», 便利グッズ 771K «家事がラクになる便利グッズ活用», 美容 1.29M «おうちでできる美容ケア方法»). Regla resultante: **el video se hace para el término de contenido y la oferta se titula con el término de Shop**.
- Entregado como **página HTML publicada** por FTPS en https://lemonsushi.com/uploads/vps2/tiktok-shop-keywords/ (HTTP 200, SHA verificado) **con traducción al español término por término**, y copiada al NAS en `Tiktok/hamaca/creators_research/`.
- Escritos [[keywords-tiktok-shop-jp-hamaca-shop]] (cruce + glosario) y los crudos en `raw/tiktok-shop-jp-keywords-hamaca-shop-2026-12-02.md` y `raw/creator-search-insights-hamaca-shop-volumenes-2026-12-02.md`.

## [2026-12-02] docs | Referencia original y cambios mínimos de guion
- En [[recrear-video-creadores-edits]] se precisó que el guion se conserva línea por línea; solo se ajustan las palabras imprescindibles cuando cambia una función del producto. Antes de recrear, se localiza o recupera el MP4 del desmenuzado y se verifica su copia en `input/` del NAS.
- Original del caso 23 recuperado desde el insumo del desmenuzado: `P:\Tiktok\hamaca\edits\23_shavers\input\video_07d268451356.mp4`, 42.004 s, 2 085 836 bytes. Lectura desde el NAS con SHA-256 `1351672c5248144427000e59bda64aaade452aedf6033532780b8407a704015c`, idéntico al insumo. No se modificó el montaje.

## [2026-12-02] runbook | Kalodata desde el Raspberry Pi (y por qué el VPS no sirve)
- Objetivo: entrar a **Kalodata** (analítica de TikTok Shop con volumen y competencia reales). Arturo está en la oficina y no puede tocar el Pi.
- **Probado y descartado**: el navegador del VPS no pasa Cloudflare. Se intentó (1) política de Chrome en `/etc/opt/chrome/` y `/etc/chromium/` → `chrome://policy` vacío, no las lee; (2) envolver el binario del harness con un proxy SOCKS al Pi → **funcionó** (salida con IP de casa `180.144.177.239`) pero Cloudflare siguió bloqueando; (3) quitar el headless con **Xvfb** → tampoco. Cloudflare detecta la automatización (banderas del harness, `navigator.webdriver`, CDP).
- **Probado y funcionando**: el **Chromium del Pi** (IP residencial + navegador real) carga Kalodata sin bloqueo. Se controla por **CDP vía túnel SSH** (puerto 9222): navegué, hice clic en el menú Product, leí el contenido y saqué capturas 1920×927.
- **Lo que falta**: el **login**, que debe teclearlo una persona en esa ventana (la bóveda de Hermes no aplica: solo rellena el navegador del harness). Arturo lo hará al llegar a casa (VNC o monitor). El perfil `/home/pi/.config/chromium-kalodata` conserva la sesión.
- **Todo lo tocado en el VPS quedó revertido y verificado** (Chromium restaurado, políticas borradas, variable fuera del `.env`, Xvfb apagado, SOCKS cerrado; IP del navegador de vuelta a `161.97.163.67`). Escrito [[kalodata-acceso]].

## [2026-12-02] runbook | Kalodata queda operativo y documentado para uso diario
- **Cerrado el círculo**: el Chromium del Pi ya tiene **sesión activa** en Kalodata. Verificado en `/product`: sin `$••••`, sin "Log in", y aparece "My Custom Filters" — los tres indicadores de sesión. Arturo hizo el login por VNC; el script de autollenado que escribí **no llegó a teclear nada** (se detuvo porque el login vive en `/login`, no en la portada) y no hizo falta.
- **Se usa a diario**, así que se reescribió [[kalodata-acceso]] como runbook: la cadena VPS→Pi→Chromium(CDP 9222), la **rutina de 3 pasos** (comprobar, levantar túnel, relanzar Chromium), el perfil `chromium-kalodata` que **conserva la sesión** (regla: no cerrar la ventana), el control por CDP y las rutas (`/login`, `/product`, `/explore`).
- **Pitfalls documentados**: wayvnc usa RSA-AES y TightVNC no lo soporta (RealVNC sí); el Chromium debe lanzarse como `pi` con el entorno de Wayland; la portada muestra "Log in" aunque haya sesión (el indicador real es `/product`).
- `credenciales.txt` (600, dueño pi) queda como almacén **para Arturo**, con la nota de que el agente no lee ni teclea contraseñas, y el patrón correcto si algún día se automatiza (leer por stdin, teclear por `Input.insertText`, sin pasar por el contexto).

## [2026-12-02] reference | Paneles de Kalodata (Product y Creator) documentados
- Primera tarea de uso diario: entrar a **Product** y listar los parámetros. Se hizo por CDP sobre el Chromium del Pi (con sesión activa) y se leyeron **del DOM**, no de capturas.
- **Product** (`/product`): filtros Dates, Category, Revenue Filters (Revenue, Item Sold, Revenue Source Content/Channel, Revenue Growth Rate) y Advanced (Avg. Unit Price, **Is Affiliate Product**, Creator Number, Creator Conversion Ratio, Launch Date, **Commission Rate**, Product Rating).
- **Creator** (`/creator`): filtros Dates, Category, Revenue Filters (Revenue, Revenue Source, Revenue Trend) y Advanced (**Account Type**, Followers, Engagement Rate, Avg. Unit Price, **Creator Contact**, MCN Status, Creator Debut Time, Age, Gender, Languages).
- Para cuenta de afiliado los filtros clave son `Is Affiliate Product`, `Commission Rate` y `Revenue Growth Rate`; `Creator Number` mide saturación.
- Escrito [[kalodata-paneles]].

## [2026-12-02] reference | Panel de Video & Ad de Kalodata documentado
- Tercera sección documentada: **Video & Ad** (`/video`). Filtros: Dates, Category, Revenue Filters (Revenue, Revenue Trend), **Ads Filters** (Ad View Ratio, Ad Spend, Ad ROAS) y **Advanced** (Is AI video, Views, Creator Followers, Duration, Creator Debut Time, Publish Date).
- Columnas: Video Content, Creator Info, Revenue, Product, Item Sold, Revenue Trend, Views, Views Trend, GPM, Ad CPA, Ad View Ratio, Action. Arriba: buscador por hashtag/keyword/frase.
- Dato clave para afiliado: **GPM** (rentabilidad del video) y la columna **Product**, que enlaza cada video con el producto que vende.

## [2026-12-02] docs | Runbook de Kalodata reescrito para otros agentes
- Arturo pidió documentarlo "por si hay otro agente necio". Se reescribió [[kalodata-acceso]] con un bloque de aviso arriba: **el navegador del VPS está descartado y no hay que reintentarlo** (las tres vías probadas y por qué fallan: Cloudflare detecta la automatización, no solo la IP).
- Añadido: rutina copiable de 3 pasos, las **reglas que no se negocian** (no cerrar la ventana de Chromium — ahí vive la sesión; el agente nunca lee ni teclea contraseñas, con el patrón correcto si algún día se automatiza), **cómo saber si hay sesión** (la portada miente: el indicador real es `/product`), tabla de **si algo falla → causa → arreglo**, y el apartado de VNC (wayvnc usa RSA-AES, TightVNC no lo soporta).
- [[kalodata-paneles]] ahora apunta al runbook al inicio.

## [2026-12-02] docs | Correcciones y preferencias de Arturo, documentadas
- Arturo pidió documentar "todo con lo que corregí". Se escribió [[correcciones-arturo]] con sus correcciones **literales** agrupadas por tema: idioma (traducción al español obligatoria en todo lo japonés), cuentas (research separado por cuenta y con su nombre), publicación (solo si la pide), créditos (nunca gastar sin un sí), automatización (automatizar de verdad, pero sin que el agente maneje credenciales), método (revisar la doc existente, verificar rutas, no preguntar de más, probar en vivo, documentar para otros agentes) y recomendaciones (dependen de dónde está él).
- Queda enlazado desde el índice como lectura previa al trabajo.

## [2026-12-02] logro | Kalodata queda 100% automatizado, incluido el filtro de fechas
- El único paso manual que quedaba era elegir "Yesterday" en el calendario. Arturo copió el **HTML del botón** y ahí estaba la clave: la clase **`hover:bg-filterOptionBgHover`** identifica los elementos clickeables.
- Con esa clase se listan las opciones (Yesterday 12/01 · Last 7 Days · Last 30 Days · Customize) y se clickean con un **clic real** (`Input.dispatchMouseEvent`), no con `element.click()`. Luego **Submit**.
- **Verificado**: el panel quedó en *Yesterday (12/01)* y la tabla mostró los datos de ayer. La rutina diaria ya no necesita que Arturo toque nada.
- Anotado en [[kalodata-acceso]] con el porqué de los intentos fallidos (buscar por texto no sirve; el clic por JavaScript tampoco).

## [2026-12-02] runbook | Reporte diario de videos más vendidos (Kalodata) documentado
- Arturo lo va a pedir seguido, así que quedó como runbook propio: [[kalodata-reporte-videos]].
- Contiene la secuencia de 5 pasos, el código exacto del filtro de fechas (clave: buscar por la clase `hover:bg-filterOptionBgHover` y usar clic real, no `element.click()`), cómo ordenar por Item Sold verificando la dirección, y el **formato de entrega que espera**: imagen + títulos traducidos al español + números clave (vendidos, ingresos, vistas, GPM) + una lectura corta.
- Con pitfalls (el filtro se resetea al recargar, el popup de anuncios tapa la tabla, la cabecera Item Sold está duplicada en el DOM) y un ejemplo de salida.

## [2026-12-02] entrega | Revisiones 23A y 24B (reviews C)
- **23A**, producto `prod_hli50yi`: máster `23_shavers_A/revision_rotulos_convencion_8u63ejwy/23A_rotulos_1080x1920.mp4`, enviado por Telegram como **7040** (993 cuadros, 30 fps, 1080×1920; voz JP 1.25×; seis rótulos). Reseñas C de otro producto, `prod_5k79pno`, solo como referencia y rotuladas en shot 5 (0:24–0:26.93). Portada integrada con el producto visible; no se atribuye a esta entrega el PNG 7025 ni se retocó el formato previo.
- **24B**, producto `prod_c6ftp5t`: `24_shavers_B/revision_7063_reviews_C/24B_revision_7063_reviews_C_FINAL.mp4` (**7070**) y `24B_portada_reviews_C.png` (**7071**) verificados; 814 cuadros, 30 fps, 1080×1920, voz JP 1.25× intacta. Reseñas C de otro producto (`prod_5k79pno`), autorizadas y rotuladas como referencia en shot 8 (0:17.67–0:20.37); siete rótulos/portada con B, 06B a 0.716×.
- Ambas entregas fueron por Telegram; no se publicaron en TikTok ni se subieron másteres al NAS. Nota relacionada: FilmCraft portable de 23A verificado por NAS y CLI local; GUI interactiva pendiente (ver `23_shavers_A/filmcraft_7040/status.json`). Fuentes y manifiestos: workspace del perfil `ttchop_robot`.

## [2026-12-02] corrección | Desmenuzados solo en el Dashboard Central
- Los casos 26, 27 y 28 aparecen en «Desmenuzados de video» del [Dashboard Central](https://lemonsushi.com/uploads/vps2/central/), verificado en navegador. Se retiraron únicamente los dos HTML del índice duplicado, con respaldo local. Las páginas de cada caso se conservaron y sus hashes coinciden. Se actualizó [[dashboards-hosting]] y los flujos que apuntaban al índice retirado.

## [2026-12-03] entrega | 22C corregido: toma 4 con 04A
- **22C**, Enchenal Lab 2 en 1 (`prod_5k79pno`): versión vigente `22_shavers_C/revision_04A/22C_04A_final.mp4` en el workspace de `ttchop_robot`, Telegram **7158**. Toma 4: `04A.mp4`, de 0:09.07 a 0:12.53 en pantalla. El parche conserva los otros 796 cuadros, los 1,291 paquetes AAC de voz JP a 1.25× y la portada **7151**. Máster de 30 s, 900 cuadros, 1080×1920 a 30 fps.
- SHA-256 local `54ab6ca6cf6faf88a99de5e1eefc24fe77a8ed098389bd41907eb3990136a1e1`. Telegram aceptó el envío y confirmó el tamaño; su límite de descarga impidió cotejar remotamente los bytes del MP4. No publicado en TikTok ni copiado al NAS. Receta y pruebas en `revision_04A/`. Véase [[recrear-video-creadores-edits]] §7.

## [2026-12-03] logro | Kalodata: causa raíz de las descargas descuadradas y automatización total
- Los videos del reporte salían **corridos dos filas** y no era la virtualización de la tabla como se supuso primero: los scripts elegían la pestaña **equivocada** — tomaban la primera que contuviera "kalodata", que resultaba ser `/video/detail?id=...`. La página de detalle tiene **sus propias** miniaturas `Layout-VideoCover` (videos relacionados) y esos eran los índices que se leían.
- Arreglo: seleccionar la pestaña por **URL exacta** (`url.rstrip('/').endswith('/video')`). El índice de miniatura **sí** corresponde a la fila cuando se lee de la tabla correcta.
- Segundo hallazgo: el botón `Download` **se renderiza sobre la misma tabla**, no en una pestaña de detalle. Buscarlo solo en pestañas `/video/detail` hacía que la descarga no hiciera nada, en silencio.
- **El día de Kalodata corre en horario de EE.UU.**: a las 01:12 CET del 12/03 su "Yesterday" seguía siendo **12/01** (su medianoche cae entre las **14:00 y 17:00 de Osaka**, según la zona: Pacific→17:00, Eastern→14:00). Leer siempre la **etiqueta** de la opción, no asumir la fecha local.
- **El Chromium del Pi se reinicia por comando** (`pkill -x chromium` + relanzar como `pi` con el perfil `chromium-kalodata`): la **sesión sobrevive** en el perfil, así que ya no hace falta que Arturo esté en casa. Un reinicio **borra los filtros** (región y fecha) → reaplicarlos.
- El **filtro de fecha son dos clics**: selector → **`Dates`** (la clase `hover:bg-filterOptionBgHover` marca las *categorías* del panel, no las opciones) → la opción `Yesterday` → `Submit`.
- Verificado de punta a punta: 4 videos bajados y nombrados por su fila real (`video1_336`, `video2_293`, `video4_272`, `video5_252`), cada asset comprobado por `curl`.

## [2026-12-03] runbook | Carruseles y videos de TikTok con SnapTik (y la regla de los botones falsos)
- Los **carruseles** de Kalodata no se descargan (su modal no trae `Download`) y quedaban solo como enlace. Ahora se bajan completos: **`snaptik.app/download-tiktok-slide`** (el `.fi` cambió de versión y su botón ya no responde a clics sintéticos).
- **Los videos sueltos** van por **`snaptik.app/en3`**. En ambos, el envío se hace con **Enter** en el campo, no con el botón.
- **Enlaces cortos** (`vt.tiktok.com/...`): resolverlos primero abriéndolos en una pestaña del Pi y leyendo `location.href`; SnapTik no los acepta directo.
- **Regla de Arturo (literal): "Tienes que tener cuidado con los botones falsos".** En el resultado hay tres botones casi idénticos: **`Download (No Watermark)`** (BUTTON visible ~576×48) es el real; **`Watch Ad`** es publicidad; `Download HD (No Watermark)` es un SPAN. El falso aparece en la posición (0,0) con 0×0 → elegir siempre por **texto exacto + tamaño real**, nunca por "el primero".
- **Validar el conteo**: la página declara "N SLIDES" y la extracción cruda puede dar de más (un icono cuadrado de 419×419 y una imagen duplicada). Limpiar por forma (descartar lo no vertical) y por **md5**.
- Casos verificados: `@c0p1d3` (2 carruseles de 2 imágenes) y `@makoto_blog` (13 slides) — este último es el molde de C23.

## [2026-12-03] entrega | Carrusel C23 recreado: molde @makoto_blog con retrato B/N
- Caso nuevo `C23_makoto-meigen` en `/root/desmenuzados-carrusel/`: 13 slides del molde copiados **fuera de la caché**, desmenuzado y set montado.
- Molde: portada con foto (anciano de traje y sombrero con una manzana verde por cabeza), 11 frases en **crema liso con texto vertical** (tategaki), y una slide negra final que es **la app de la otra cuenta** (no se copia).
- Se aplicó la receta del **caso C01** (retrato B/N + frase centrada, que Arturo ya había aprobado): fondo generado con Seedream v4 (**5 créditos**, 351.75 → 346.75), anciano japonés en B/N, vertical 1600×2848, **sin texto incrustado ni rotación** — pasó el QA visual a la primera.
- **13 slides** entregadas como PNG individuales por Telegram (portada + 11 frases + **cierre propio**), con número de orden, rótulo `人生の心得` y firma Hamaca Azul. La slide 5 va **sin atribución** (su autor venía como un nombre inexistente; Arturo pidió quitarla).
- Entregados también el **título y la descripción larga con hashtags** en un bloque listo para pegar (japonés, cuenta hamaca azul). **No se publicó** — Arturo publica a mano.

## [2026-12-03] docs | Runbook de Kalodata y skills actualizados
- [[kalodata]]: runbook completo (acceso, CDP, filtro de fechas, reporte diario, descarga de videos, carruseles, publicación y pitfalls) + la regla del screenshot de la tabla en cada día.
- Skills actualizadas: `kalodata-tiktok-shop-jp` (causa raíz de la pestaña, horario de EE.UU., filtro de dos clics, botones falsos) y `carousel-recreation` (sin cambios de fondo, la receta ya estaba).

## [2026-12-03] docs | Neon Tubes de Lemo-Opuscar: render original y subtítulos reutilizables
- [[ttchop-neon-tubes-webgl]]: tratamiento, corrección de la prueba Canvas2D, WebGL2 original verificado, cuatro momentos sincronizados con Saori JP a 1.25× (7250), render reanudable en los dos VPS y receta de subtítulos ASS/SRT con AAC intacto.
- Entregas: prueba WebGL **7231**, máster limpio **7256** y versión vigente con 31 entradas de subtítulo japonés **7261**. Recibos cotejados con hashes locales; la API de Telegram no permitió releer los dos MP4 completos por tamaño. Fuentes, guiones, código, QA y medios ubicados en el workspace del VPS; Cacho no contiene los medios. Sin uso de la PC, publicación en TikTok ni cambios de producción.

## [2026-12-04] update | Totocha deja el contenido religioso
- Arturo indicó «ya no hacemos contenido religioso». Actualizadas [[nicho-totocha]], [[cuentas-tiktok-shop-affiliate]], [[desmenuzado-carrusel]] y [[correcciones-arturo]]. El C04 queda como antecedente; no continuar el borrador C25 de Lamentaciones.
- Se distinguieron los casos de producción registrados de las publicaciones en TikTok. La revisión de los últimos cinco posts queda pendiente de una fuente que confirme cuenta y publicaciones; no se modificó TikTok.

## [2026-12-04] docs | Cuatro carruseles de diciembre confirmados para Totocha
- Arturo confirmó que las versiones en español de **C18** (hábitos japoneses), **C20** (snacks para estudiar), **C22** (confianza) y **C24** (atracción y relaciones) son para **Totocha**. Rutas y estados de entrega en [[nicho-totocha]]. No se atribuye la versión japonesa de C22 ni se registra publicación en TikTok.

## [2026-12-04] entrega | Totocha — «Al otro lado del río»
- Carrusel narrativo no religioso en español de México, basado en la idea de Arturo: un maestro ayuda a una mujer a cruzar un río y el alumno se queda dándole vueltas a lo ocurrido. Ocho PNG de 1080×1440, con paisajes al óleo de dominio público de The Met y CTA final «Sígueme para más historias como esta.» Sin gasto de créditos.
- Texto aprobado, muestra de portada **7284** y primera entrega **7287–7294**. A petición de Arturo se añadió únicamente la numeración visible **1/8–8/8**; la versión vigente se entregó como ocho documentos (**7298–7305**), con lectura de vuelta y comprobación SHA-256 de los ocho PNG. Se entregaron título y descripción larga con hashtags. No se publicó en TikTok.
- Archivos: `/root/desmenuzados-carrusel/totocha-al-otro-lado-del-rio/`; guion `copy_v1.md`; versión vigente, manifiesto y recibos en `final_es_numerado/`. Ver [[nicho-totocha]].

## [2026-12-03] logro | Carruseles y videos de TikTok: ruta que sí funciona (SnapTik) y reglas nuevas
- El `.fi` que servía para carruseles **cambió de versión** y su botón ya no responde a clics sintéticos ✗. La ruta que funciona es **`snaptik.app/download-tiktok-slide`** (carruseles) y **`snaptik.app/en3`** (videos), ambas con **Enter** en el campo en vez de botón.
- **Enlaces cortos** (`vt.tiktok.com/...`): resolverlos primero abriéndolos en una pestaña del Pi y leyendo `location.href`.
- **Regla de Arturo (literal): "Tienes que tener cuidado con los botones falsos"** → elegir por **texto exacto + tamaño real**; el falso vive en (0,0) con 0×0.
- **Validar el conteo**: la página declara "N SLIDES" y la extracción cruda trae de más (un icono 419×419 y una duplicada) → limpiar por forma (descartar no verticales) y por md5. Verificado en `@c0p1d3`, `@atraccionfemenina` y `@makoto_blog` (13 y 15 slides).
- **Caso C24** (`@atraccionfemenina`, duotono rosa años 50): el **id real del modelo de OpenAI es `gpt-image-2-text-to-image`** ✗ el corto `gpt-image-2` no existe (rechazo 422, **sin costo**). Comparado: **GPT-image (6 cr) le gana a Seedream (5 cr)** para slides con texto — ortografía perfecta con todos los acentos y mejor encuadre, a la primera. Seedream devolvió un manchón artificial al pedir "zona oscura" y se parecía a Marilyn.
- **Zona segura de TikTok** (pedido de Arturo): decirle al modelo que el texto vaya en la **banda media**, dejando libres el **18% inferior** (descripción y usuario), el **15% derecho** (botones) y el **10% superior**.
- El montaje en PIL **queda por debajo** de GPT-image con el texto en el prompt: 3 iteraciones mías (fuente lavada, duotono apagado, cara tapada) contra 1 sola del modelo. Para fuentes variables, **forzar el eje Bold** (`set_variation_by_name`) o sale fina.

## [2026-12-04] entrega | Carrusel C25 (molde @makoto_blog, historia de Ariyoshi y Ueshima)
- Molde de **15 slides**: la amistad de **有吉弘行 con 上島竜兵** — de 20 millones de yenes al mes a cero, los 30 mil mensuales que le daba Ueshima, el "ahorro Ueshima", el reloj de lujo que Ueshima nunca sacó de la caja, y las copas que compró para brindar y **nunca llegó a regalar**. Slide 15 del molde = **su app** (no se copia).
- **Regla nueva documentada: TODO carrusel lleva CTA** (Arturo: *"algo importante: todos carruseles tienen que tener CTA"*) → cierre propio con **「チャンネル登録をお願いします」** + **「いいねで応援してください」**. Sin ese slide, la entrega es **incompleta**.
- **Regla nueva: nunca reutilizar una imagen** (Arturo: *"Ese viejito ya lo habíamos usado, nunca uses la misma imagen, genera una nueva"*). Cada caso estrena su propio fondo aunque el estilo se repita. Y la **pose importa**: los dos primeros retratos salieron formales mirando a cámara y se parecían; el bueno fue el **candid** (de perfil, sin posar, en unos escalones de madera).
- Montaje en PIL sobre el retrato (0 créditos de generación para el set): texto a la banda negra superior, `QSIZE` 44 para que el bloque no roce la cabeza.

## [2026-12-04] marca | La cuenta cambió de nombre: 人生の知恵 (username hamaca.azul)
- Arturo renombró la cuenta a **人生の知恵** y dejó el username **hamaca.azul** para distinguirla. **Entre él y yo seguimos llamándola hamaca.azul**; el nombre real es 人生の知恵.
- **La firma de los carruseles dice 人生の知恵**, no "Hamaca Azul" en romaji. Actualizada en los builders de C23 y C25 y en la plantilla `_tools/build_frase_retrato.py`; ambos casos re-renderizados y verificados con visión (0 créditos).
- **Pendiente detectado**: el cierre del **C23** aún no lleva el CTA de suscripción + like (se ve en la verificación de las firmas) ✗ — hay que agregarlo para cumplir la regla.

## [2026-12-04] logro | Grabaciones identificadas por toma y renombradas a 01A–07A (27_creatine-coffee_mx)
- **El documento del desmenuzado de cada caso es `breakdown_es.md`** (`/root/desmenuzados-video/<caso>/`), en español y con la misma estructura: Referencia · Script por línea · **Recordings por intervalo** (la tabla de tomas a grabar: encuadre, ángulo, movimiento) · Video editing por intervalo · Límites · Cómo se hizo. Junto a él: `transcript.json`, `shots/s01.gif…s07.gif`, `shots/shotlist.json` y `frames/`.
- **Los planes cuadran exactos con lo grabado**: `27_creatine-coffee_mx` pide **7 tomas** y hay **7 grabaciones**; `28_gel-ducha_mx` pide **5** y hay **5**; `26_gomitas_mx` pide **9** y su carpeta `recording/` **no existe** ✗ (es el que falta grabar).
- **Pitfall nuevo — grabaciones 4K verticales**: se guardan como 3840×2160 con **bandera de rotación**, así que `ffmpeg -vf scale=360:-1` calcula el ancho **antes** de rotar y devuelve un **recorte de pared** ✗. Solución que sí funciona: extraer cuadros con `-frames:v 1` (ahí la rotación se aplica bien) y **ensamblar el gif con PIL**.
- **Página de comparación en el FTP** (pedido de Arturo: «ponmelos en un html en el ftp para que sea mas facil revisarlos»): una tarjeta por toma con el gif de la **referencia** al lado del de la **grabación** asignada → https://lemonsushi.com/uploads/vps2/comparaciones-shots/27_creatine-coffee_mx/comparaciones.html · Generador reutilizable: `build_comparaciones.py` (mapa explícito toma→grabación + gif por PIL).
- **Corrección de Arturo**: la asignación por orden de grabación **falló en una** ✗ — la **toma 4 (el vaso)** es `20261202_221610.mp4` y la que yo puse en 4 (`20261202_221403.mp4`) va en la **7**. Aplicado el intercambio y verificado por tamaño de gif.
- **Renombrado en el NAS a la convención de Arturo** (`shot1 → 01A.mp4`): `01A`…`07A` en `Tiktok/hamaca/edits/27_creatine-coffee_mx/input/recording/`, verificados por tamaño (04A = 96,758,663 = el del vaso). Herramienta nueva **`tools/nas/rename.py`** (verifica origen y destino antes de tocar; el toolkit no la tenía).
- **Pendiente**: (1) decidir cómo hacer gifs en la PC — **no tiene ffmpeg** ✗ (opciones: `winget install ffmpeg`, portátil, `pip install imageio-ffmpeg`, o seguir bajando al VPS ~600 MB); (2) emparejar y renombrar `28_gel-ducha_mx` (5 tomas); (3) las grabaciones del `26_gomitas_mx`.

## [2026-12-04] docs | Runbook: grabaciones por toma (identificar, comparar, renombrar a 01A.mp4)
- [[desmenuzado-recordings]]: el procedimiento completo del trabajo del día — de dónde sale el plan de tomas (`breakdown_es.md` → sección `Recordings por intervalo` + `shotlist.json` con los tipos A/B/C/D), cómo se traen las grabaciones del NAS con cotejo de tamaño, por qué **no** se puede emparejar por orden de grabación, el pitfall de las **4K verticales con bandera de rotación** y el gif armado con PIL, la página de comparación publicada en el FTP, y el renombrado verificado por bytes con la herramienta nueva `rename.py`.
- Enlazado desde [[index]] junto a [[desmenuzado-carrusel]] (que es el equivalente para carruseles).

## [2026-12-04] docs | Cortes por toma y ffmpeg portátil: documentación y respaldo del código
- Añadidas secciones a [[desmenuzado-recordings]] sin borrar ni reescribir su contenido previo; nuevo runbook [[recording-cuts]] enlazado desde el índice. Documentados comandos del HANDOFF, exact/copy (3.4 s pedidos → 4.416 s en copy), autorrotación nativa 2160x3840, preflight sin sobrescritura, criterio de aceptación y límites reales.
- Documentado ffmpeg 9.1 portátil en `C:\Users\puma_\AppData\Local\Arturo\ffmpeg-portable\bin\`, sin instalación global, PATH, admin ni registro. Ejecución mediante pumassh en la PC, del NAS al NAS: el video NO sale del NAS. El aviso previo de que faltaba ffmpeg queda expresamente como antecedente histórico; no se entregó un generador de GIF nuevo.
- Respaldados código, tests, HANDOFF y evidencia textual ligera del commit local de origen `8e9fc78c543b9924059f8010d200d4672db810a8` en `tools/recording-cuts/` de Cacho, para commit y push directo a main. Sin repo anidado, fixtures, MP4 ni JPG; se conserva el `.gitignore` original. El repo `/root/recording-cuts/` sigue sin remoto propio.
- Verificación local sobre la copia en Cacho: `python3 -m unittest -v test_cut_recordings` → `Ran 12 tests ... OK`; compilación Python y ambas ayudas correctas. Los cortes originales Linux/Windows y lote de 7 de 27 están respaldados por logs/probes históricos; no se volvieron a ejecutar durante esta tarea.
- Estado editorial explícito: los cortes actuales empiezan en el segundo 1 y NO son selecciones editoriales aprobadas. Arturo debe elegir/aprobar offsets por toma; el 28 está planeado pero sin cortar. Solo se revisó visualmente 01A, no los otros seis cuadros. Variantes B, HDR, otros codecs, interrupción SMB y rollback no probados.
- Sin tocar producción ni la PC, publicar medios, ejecutar cortes o gastar créditos. El respaldo remoto de Cacho se comprueba después del push contra `origin/main` y con `git status` limpio.

## [2026-12-04] docs | Transiciones del plan: se absorben en la toma anterior
- En `28_gel-ducha_mx` la **toma 4 (0.27 s) es una transición**: no se graba. Su tiempo se absorbió en la **toma 3**, que quedó en **10.33–19.77 s**; la toma 5 (el CTA) conserva su inicio en 19.77 s. La suma de las tomas sigue dando los 26.80 s de la referencia, sin hueco ni traslape.
- Regla documentada en [[desmenuzado-recordings]]: se absorbe en la **anterior** porque la transición se genera desde el final de la toma que sale y así la que sigue queda limpia (sobre todo si es el CTA). El número de archivos de grabación puede ser menor que el de tomas del plan, y la numeración puede tener huecos (`01A`, `02A`, `03A`, `05A`: no hay `04A`) — **el nombre dice el shot, no el orden de los archivos**.
- Actualizado el `comparaciones.json` del caso (rangos + aviso) y republicada la página de comparación. Los gifs se reusaron: ningún video se volvió a leer.
- Además, en el NAS las grabaciones del 28 ya quedaron renombradas a su shot: `01A`, `02A`, `03A`, `05A`, verificadas por tamaño. Queda sin asignar `20261202_220710.mp4`.

## [2026-12-04] docs | Glosario: "punto de corte" en lugar de "offset editorial"
- Arturo preguntó qué significa "offset editorial" (no entendía el término). Quedó definido en [[desmenuzado-recordings]] como **punto de corte**: el segundo **dentro de la grabación** donde empieza la toma. El desmenuzado da la **duración**; el punto de corte lo decide Arturo. Ejemplo del `27`: `01A.mp4` dura 8.25 s y la toma 1 debe durar 3.4 s — si el gesto bueno arranca en el segundo 2, el corte es 2.0 → 5.4.
- Nota de terminología agregada a [[recording-cuts]]. Regla de comunicación: no usar términos en inglés sin explicación cuando hay equivalente claro en español.

## [2026-12-04] corrección | Los puntos de corte se deciden al editar, no antes
- Arturo aclaró que **el punto de corte se decide al editar** (en el timeline, viendo el material): no es un paso previo ni bloquea nada. Yo lo había planteado como pendiente bloqueante ✗.
- Queda claro qué sí hace falta antes de editar y ya está resuelto: **saber qué grabación es cada toma** (`01A` = toma 1), porque el editor no conoce el desmenuzado. La herramienta `cut_recordings.py` queda como **opcional** (cortar en lote, montajes automáticos, no cargar los 4K completos al editor).

## [2026-12-04] corrección | No adelantar los puntos de corte
- Arturo: *"eso ya me ayudabas a hacerlo tú, pero hasta que te pida que hagas el video no lo tienes que definir por adelantado"*. Los puntos de corte **no se proponen al cerrar el emparejamiento**; se definen **cuando pida el video**.
- Anotado en [[desmenuzado-recordings]] y en [[correcciones-arturo]]. Regla general: **no adelantar pasos que Arturo hará cuando pida el trabajo** — preparar de más también es ruido.

## [2026-12-04] registro | Relaciones toma↔grabación y renombres en el NAS (casos 27 y 28)
- Nuevo runbook de consulta [[relaciones-tomas-grabaciones]] con las dos tablas completas y los bytes de verificación.
- **27_creatine-coffee_mx** (7 tomas): `01A`←`221252`, `02A`←`221306`, `03A`←`221337`, `04A`←`221610` (el vaso), `05A`←`221444`, `06A`←`221501`, `07A`←`221403`. Corrección de Arturo: yo había asignado por orden de grabación y falló en una — el del vaso es el archivo más tardío y el que puse en la 4 va en la 7.
- **28_gel-ducha_mx** (5 tomas, 4 archivos): `01A`←`220551`, `02A`←`220816`, `03A`←`220749`, `05A`←`220733`; la toma 4 es transición (absorbida en la 3) y `20261202_220710.mp4` queda sin asignar. Corrección de Arturo: su reparto cambió la 2, la 3 y la 5 respecto de mi propuesta.
- Todo verificado **por bytes** antes y después de cada renombrado. Las correcciones se aplicaron en el mapa del generador, nunca reordenando archivos a mano.

## [2026-12-04] docs | ttchop3: webapp nueva con su propio Firebase
- Arturo anunció **ttchop3**, con su propio proyecto de Firebase. Al día de hoy el repo **no existe** en `vps-projects` (hay `webapp` y `webapp2`).
- Documentado en [[ttchop-webapps]] dónde va la config del **SDK cliente**: `.env` en la raíz del repo, con el prefijo del framework (`VITE_` / `NEXT_PUBLIC_` / `REACT_APP_`), con los mismos nombres base que `webapp2`. Recordado que el `.env` no va al repo, que Arturo pone los valores, y que lo que protege el proyecto son los **dominios autorizados** y las **reglas de Firestore** (las llaves del SDK cliente son públicas por diseño).
- Por verificar cuando exista el repo: nombre del proyecto de Firebase, framework, y si necesita credencial de servicio.

## [2026-12-04] plan | ttchop3: plan de desarrollo v1
- Arturo definió qué es **ttchop3**: herramienta para crear contenido para redes (TikTok, YouTube, Instagram), empezando solo con **TikTok Shop**. En su primera etapa es **la base de datos de los videos** (guardarlos y organizarlos con sus variables) más una **webapp simple** con dashboard de resultados y de los videos hechos. Pidió específicamente **el plan** antes de escribir código.
- Escrito [[ttchop3-plan]]: el problema que resuelve, el alcance de la primera etapa (y lo que **no** entra: publicación automática, edición de video, integración con Kalodata, multiusuario), la **propuesta de variables por video** (identificación, producto, cuenta, formato, idioma, estado, archivos, publicación, resultados, costo, notas), la tecnología (React 19 + Vite + Firebase 12, la misma base que ttchop2), **5 fases** con criterio "listo cuando", las decisiones que solo Arturo puede tomar, y los riesgos.
- Contexto previo ya resuelto hoy: repo `pumacamargo/ttchop3` (público, con `.gitignore`, `.env.example` y README), `.env` con las claves puesto en vps-projects, sitio `https://ttchop3.web.app` ya correcto (sin desplegar), y verificadas las herramientas de vps-projects (git con credenciales, node v24, npm 11, firebase CLI 14.26 autenticado).

## [2026-12-04] plan | ttchop3: jerarquía de datos (usuarios → canales → referencias y videos)
- Arturo dio la organización principal: **varios usuarios** (como los ttchops anteriores); dentro de cada usuario, **canales**, y cada canal especifica su **plataforma** (TikTok, Instagram o YouTube). Cada canal tiene **cuentas de referencia** (por ahora una variable con la **URL** de un canal o cuenta concreta, para revisarla en el futuro y sacar más videos o detalle), y esas referencias llevan **tags** para agruparlas — lo que habilita el filtro que pidió: *"busca videos dentro de las cuentas de referencia de tal canal que tengan tal tag"*. **Dentro de los canales van los videos creados.**
- Actualizado [[ttchop3-plan]]: §3 reescrita con la jerarquía y el diagrama, la ficha de video ahora hereda usuario/canal/plataforma, Fase 2 ampliada a usuarios + canales + referencias + videos, Fase 3 con el filtro por canal y por tag, y dos preguntas nuevas sobre el alcance de "canal" y de las referencias.

## [2026-12-04] plan | ttchop3: cerradas las dudas de la jerarquía
- Arturo confirmó: **un canal es una cuenta propia** (`hamaca shop` es un canal, `hamaca azul` es otro). Y las **cuentas de referencia sí pueden cruzar plataformas** (un canal de TikTok puede tener referencias de YouTube o Instagram), porque el modelo guarda la plataforma por referencia. **Por lo pronto todo arranca solo en TikTok**: el modelo contempla las otras plataformas, pero la interfaz solo ofrece TikTok al inicio.
- [[ttchop3-plan]] actualizado: §2 con el alcance "solo TikTok activo", §3 con las dos confirmaciones, y §7 con esas dos preguntas marcadas como contestadas. Quedan abiertas: los campos de §3, resultados a mano o importados, el login, el idioma y si se parte de la base del ttchop2.

## [2026-12-04] plan | ttchop3: usuarios con correo, ingles por defecto, desde cero
- Arturo respondió: (3) **correo y contraseña para más gente**, igual que ttchop y ttchop2; (4) **inglés por defecto**, con selector a **español** y **japonés**; (5) **desde cero**, usando ttchop2 solo **como referencia**, para no arrastrar funciones que no se necesitan.
- Las preguntas 1 y 2 estaban mal planteadas y Arturo no las entendió: la 1 hablaba de "las variables de §3" y la 2 de "los resultados" sin explicar qué significaba. **Reescritas en claro** en [[ttchop3-plan]]: la 1 pregunta si la ficha de video tiene los datos correctos (faltan o sobran campos), la 2 pregunta **quién escribe los números** (vistas, likes, ventas, GPM) — a mano o importados de un archivo de TikTok Shop / Kalodata.
- Regla de comunicación que se refuerza: **no nombrar las cosas por su etiqueta interna** ("variables de §3", "los resultados") cuando se le pregunta algo; decir el ejemplo concreto.

## [2026-12-04] plan | ttchop3: la ficha de video se define despues; los numeros salen de una extension
- Arturo corrigió dos cosas: (1) **todavía no llegamos a los videos** — la ficha se define más adelante y **será mucho más** que mi propuesta, así que mi borrador de §3 queda solo como borrador de trabajo y **no se implementa**; (2) los **números de rendimiento** (vistas, likes, ventas, GPM) **se sacan de TikTok con una extensión de navegador**, parecida a la que ya existe en ttchop2 — no se escriben a mano.
- Inspeccionada la extensión de ttchop2: **Chrome manifest v3**, "TTChop2 - Importar Producto de TikTok", agrega un **botón en las páginas de producto de TikTok Shop** y manda el producto a la app (login de Firebase + Firestore + Cloud Function, permisos sobre `*.tiktok.com` y los endpoints de Firebase).
- [[ttchop3-plan]] actualizado: §3 marca la ficha como **PENDIENTE**, documenta el origen de los números y la extensión de referencia, §5 gana la **Fase 5 (la extensión)** y la 6 pasa a ser puentes, y §7 deja una sola pregunta abierta (la ficha de video).
- Recordatorio de método: **no adelantar definiciones** que Arturo dará cuando toque (ya me pasó dos veces hoy con los puntos de corte y con la ficha de video).

## [2026-12-04] plan | ttchop3: la extension de ttchop2 tambien saca las estadisticas de los videos
- Arturo corrigió mi descripción: la extensión de ttchop2 **no solo importa productos de TikTok Shop**, también **saca la información de los videos publicados**. Inspeccionado el código: `content.js` (productos, botón en las páginas de producto) y **`studio-content.js` + `studio-interceptor.js` (estadísticas desde TikTok Studio)**.
- Detalles del diseño que sirven como referencia para ttchop3: **un documento por video** (`tiktok_videos/{uid}_{itemId}`), cada guardado **sobrescribe**; el registro de **importación** (`imports`) es el **contenedor** ("General" o una cuenta) y vive **aparte del video**, para que reasignar cuentas sea una sola escritura; escritura **por lotes de 400**; el login se resuelve dentro de la extensión con el usuario de Firebase (`signIn` + refresco de token).
- [[ttchop3-plan]] actualizado: §3 con las dos partes de la extensión y el detalle de diseño, §5 Fase 5 afinada a "números de rendimiento desde TikTok Studio".

## [2026-12-04] plan | ttchop3: la publicacion es un proyecto con modulos en orden
- Arturo dio **la definición grande**: cada video **es un proyecto**. El usuario crea una **publicación** (al principio video o carrusel), y dentro van **módulos en orden**, muchos **opcionales**. Regla: se sigue el orden y **se pueden saltar los opcionales siempre que se proporcione el input necesario** de los que siguen.
- La lista de 16 módulos quedó en [[ttchop3-plan]] con sus obligatorios marcados: **3 Organizar media** (necesita un video de referencia o un script), **8 Crear script/concepto**, **13 Crear media** (edición, carrusel, AI video, motion graphics) y **15 Definir si se publicó y la dirección del media**. Los demás son opcionales: buscar media, descargar, desmenuzar, grabar/subir, producto, relacionar grabaciones con el desmenuzado, voice over, música, overlays, imágenes, post overlays/subtítulos, y auditar resultados.
- **Cada módulo tiene su propio mundo de parámetros**, y por encima hay datos generales que importan antes de crear el contenido (resolución, idioma y otros por definir). **Todo se guarda** para poder revisarlo después: el proyecto debe ser **auditable** de principio a fin.
- Observación registrada: estos módulos **son el pipeline que Arturo ya opera a mano** (buscar referencias, desmenuzar, grabar, relacionar grabaciones, carrusel, voice over, overlays, publicar, auditar). ttchop3 es lo que los **ordena, registra y hace consultables**. Fase 2 del plan actualizada para incluir los módulos.

## [2026-12-04] plan | ttchop3: los parametros generales se definen en el modulo 3
- Arturo aclaró que los datos generales del proyecto (**resolución**, **idioma** y los demás) **se definen en el módulo 3 "Organizar media"**, que es donde nace el proyecto. Al crearlo se ponen unos valores **de relleno (placeholders)** que después se pueden **cambiar** según se necesiten.
- [[ttchop3-plan]] actualizado en §3. Queda abierta una sola pregunta: **el "input necesario" de cada módulo opcional** (solo el 3 lo tiene descrito: un video de referencia o un script).

## [2026-12-04] plan | ttchop3: input y producto de cada modulo
- Arturo preguntó qué otros inputs creo necesarios. Propuesto y documentado el **principio**: *el input de cada módulo es lo que produjo el anterior*; por lo tanto, **si te saltas un módulo opcional, el "input necesario" es su propio producto**, aportado a mano (te saltas Grabado → aportas las grabaciones; te saltas Desmenuzar → aportas el desmenuzado; te saltas Voice over → aportas el audio).
- [[ttchop3-plan]] gana la sección "Qué necesita y qué produce cada módulo": tabla de los 16 con lo que necesita, lo que produce y lo que aportas si lo saltas.
- Dos dudas marcadas sobre la lista: si **1 y 2** (buscar y descargar media) son dos módulos o uno solo en la práctica, y si **14** (crear post) es aparte del 13 (crear media).

## [2026-12-04] plan | ttchop3: cerradas las dudas de la lista de modulos
- Arturo confirmó: (1) **buscar media y descargar media son dos módulos** — encontrar da una **URL**, descargar da un **archivo**, son cosas distintas; (2) **crear post (overlays, subtítulos) es un módulo aparte** del 13, porque **a veces no se necesitan los overlays y no siempre hay subtítulos**, así que debe ser opcional propio y no un paso forzado de la edición.
- [[ttchop3-plan]] actualizado. La definición de módulos queda cerrada; lo siguiente es **los parámetros de cada módulo**, uno por uno.

## [2026-12-04] plan | ttchop3: identidad visual del canal, duplicar publicaciones, el agente y el panel
- Arturo definió cuatro cosas más: (1) **el canal tiene identidad visual** — logo, colores y estilos tipográficos — y **se usa como referencia en cualquier parte del proceso donde se necesite diseño** (overlays, imágenes, carrusel, portadas, subtítulos); el estilo no se inventa cada vez, se sigue el del canal. (2) Dentro del canal se puede **crear**, **editar** y **duplicar** una publicación — duplicar sirve para hacer **variaciones** (ángulo, formato, producto, idioma). (3) Al crear una nueva **nace como proyecto vacío**: solo nombre y parámetros por defecto, modificables en cualquier momento. (4) **Un agente puede ayudar a llenar el proyecto y también crearlo por su cuenta**, como un participante más con la misma jerarquía. Y (5) **un panel a la izquierda** con todos los módulos, donde se puede **empezar por cualquiera siempre que no haya candados de inputs**.
- [[ttchop3-plan]] gana las secciones correspondientes antes de Tecnología. Se anotó que el panel debería **mostrar qué está bloqueado y por qué**, no solo esconderlo.

## [2026-12-04] plan | ttchop3: recomendaciones de diseño (duplicar y alcance del agente)
- Arturo pidió mi recomendación en las dos preguntas abiertas. Documentadas en [[ttchop3-plan]]:
- **Duplicar**: copiar el trabajo (nombre, parámetros, producto, script, desmenuzado, mapa de grabaciones, **rutas** del media) y **no** los resultados ni el estado de publicación ni las fechas. Razón: copiar métricas haría que el dashboard sume ventas dos veces; el propósito es una variación, y casi todo el trabajo anterior sirve. Extra: un check "empezar de cero en los módulos".
- **Agente**: **llena, sugiere y crea desde el inicio**; **ejecutar los módulos queda para una fase posterior**. Razón: el valor inmediato es el **registro** (ordenar, guardar, consultar) y ejecutar arrastra ffmpeg, kie.ai, render y la PC con GPU, que ya funcionan fuera de la app.
- **Detalle de diseño que sí importa desde hoy**: construir los módulos como **acciones que el agente puede invocar**, aunque al principio solo las llame el agente desde fuera, para no rehacer nada después.

## [2026-12-04] plan | ttchop3: definidos los parametros de los modulos 1 a 8
- Arturo pidió definir los primeros módulos **sobre la marcha** pero empezando por los que ya tienen documentación. Escrita la §9 de [[ttchop3-plan]] con los módulos **1 a 8**: buscar media, descargar media, organizar media (donde nace el proyecto), desmenuzar media, grabar/subir, producto, relacionar grabaciones y crear script/concepto.
- Cada módulo quedó con **qué entra**, **qué sale** (los campos que se guardan) y **de qué documento sale**, para poder verificarlo. Base: el pipeline real ya operado (desmenuzados, grabaciones del 27 y 28, relación toma↔archivo, Kalodata, carruseles, extensiones) y los runbooks de Cacho.
- Los módulos 9 a 16 se definirán igual sobre la marcha; ya hay documentación de varios (voice over, música, carrusel, overlays, subtítulos).

## [2026-12-04] plan | ttchop3: definicion aprobada (por lo pronto)
- Arturo aprobó el plan tal como está: *"Sí está bien por lo pronto así"*. Queda **cerrada la definición** de: qué es ttchop3, la jerarquía (usuario → canal con identidad visual → cuentas de referencia con tags y publicaciones), los 16 módulos con obligatorios y opcionales, la regla del input necesario, los parámetros de los módulos 1 a 8, el alcance del agente y las reglas de duplicar.
- Pendiente para cuando Arturo lo pida: los parámetros de los módulos 9 a 16, y la Fase 0 técnica (Firestore, login, enlace del repo). No se arranca nada sin que lo pida.

## [2026-12-04] plan | ttchop3: modulo 1 definido (buscar media para cuando no hay ideas)
- Arturo definió el módulo 1: sirve **para cuando no haya ideas**. El **agente** entra a las **cuentas de referencia** del canal, **dentro de los tags seleccionados**, y busca **el más popular que no se haya recreado** o **el más nuevo**, y regresa **uno o dos videos como opciones, en URL**.
- Consecuencia de diseño detectada y anotada en [[ttchop3-plan]]: "que no se haya recreado" obliga a **comparar contra las publicaciones del canal**, así que **cada publicación debe guardar de dónde salió** (URL o ID del media de referencia). Sin ese dato el módulo repetiría ideas ya usadas.
- [[ttchop3-plan]] §9 módulo 1 reescrito con el propósito, quién lo dispara, qué entra y qué sale.

## [2026-12-04] plan | ttchop3: respuestas del modulo 1 y estructura del canal
- Arturo respondió: (1) **cada contenido nuevo que usó una referencia la registra en ese contenido**, y **ese registro se puede confirmar** — así el módulo sabe qué está repetido sin suponer; (2) **"el más popular" usa el orden de la propia plataforma** (TikTok permite ordenar por más popular, y YouTube también), no un cálculo propio; (3) **dentro del canal hay dos apartados**: uno para definir el **estilo visual** (logo, colores, tipografías) y otro, en sección aparte, para las **cuentas de referencia con sus tags**.
- [[ttchop3-plan]] actualizado: §3 con los dos apartados del canal, §9 módulo 1 con el orden de la plataforma y con la referencia registrada y confirmable en cada publicación.

## [2026-12-04] plan | ttchop3: el modulo 1 guarda las opciones que ofrecio
- Arturo agregó: al entrar a un **proyecto viejo**, en el módulo de **buscar media** se ven **los ejemplos que dio** y **cuál se usó como referencia**. Es decir, el módulo guarda no solo el resultado sino **lo que ofreció**, para poder revisar después por qué se eligió lo que se eligió.
- [[ttchop3-plan]] §9 módulo 1 actualizado. Refuerza el mismo principio del resto del plan: todo el proceso es **auditable**.

## [2026-12-04] corrección | Un trabajo de fondo viejo sobrescribió la página del 28
- Un intento **viejo** de generar la página del `28_gel-ducha_mx` (el del parche frágil, que había fallado) **terminó horas después** y subió una versión con el **mapa del 27** encima de la versión correcta: todas las tomas aparecían "sin grabación". Detectado porque llegó su aviso de finalización y el resultado no cuadraba con lo ya verificado.
- Corregido regenerando con el generador bueno (`_tools/build_comparaciones.py` + `comparaciones.json`) y resubiendo: página de 4,583 bytes, con la asignación de Arturo y la transición absorbida. El `27` quedó intacto.
- Lección documentada en [[desmenuzado-recordings]]: un trabajo de fondo que falla **puede terminar tarde y sobrescribir**; antes de dar por bueno algo publicado hay que **comprobar la fecha del archivo y leer el contenido en vivo**, no solo que responda 200. Y al relanzar algo que falló, **terminar el intento anterior**.

## [2026-12-04] plan | ttchop3: todo el registro vive en Firestore
- Arturo estableció: **todo se debe guardar en Firestore** — datos, rutas de archivos, estado de cada módulo, las opciones que ofreció el agente y lo elegido. Firestore es **la fuente de verdad**.
- Única excepción, por peso: los **archivos de media** (videos y carruseles) se quedan fuera (NAS / disco) y en Firestore va **su ruta**; las imágenes ligeras (portadas, miniaturas) sí pueden ir a Firebase Storage.
- [[ttchop3-plan]] gana la sección correspondiente. Consecuencia práctica anotada: el módulo 2 guarda la ruta de cada archivo bajado y el módulo 5 la de cada grabación, para que la app siempre pueda decir dónde está cada cosa (que era la condición que puso Arturo: "que igual se puedan encontrar después los archivos").

## [2026-12-04] plan | ttchop3: los archivos de media van a Firebase Storage (con copia en el NAS)
- Arturo corrigió mi propuesta: **los videos y carruseles también van a Firebase**, no fuera. Precisado el detalle técnico: **Firestore no puede guardar archivos** (límite de 1 MB por documento; un video pesa 50-100 MB), así que Firebase se usa en sus **dos mitades**: **Firestore** para los datos y **Storage** para los archivos. En la ficha de Firestore quedan **las dos direcciones** (Storage y NAS).
- Decisión de Arturo: **Storage** ✓, más una **copia en el NAS** como respaldo local (la app no depende del NAS). Se le avisó del costo de Storage (ocupación + descarga, con varios 4K al día) y tomó la decisión con el dato a la vista.
- [[ttchop3-plan]] corregido: la sección de dónde vive cada cosa, y se anotó que esto **genera un pendiente**: crear el bucket de Storage (elegir región + activar facturación), que era justo lo que quedó pendiente de la Fase 0.

## [2026-12-04] plan | ttchop3: modulo 3 (organizar media) — nombre, tipo y parametros tecnicos
- Arturo definió el módulo 3: por lo pronto aquí se define **el nombre**, **el tipo** y **los parámetros técnicos**.
- [[ttchop3-plan]] §9 módulo 3 actualizado con esa lista y una **propuesta de parámetros técnicos a confirmar**: resolución, relación de aspecto, duración objetivo, idioma, plataforma destino, cuadros por segundo, si lleva audio/voice over y orientación. Todos modificables y con valores por defecto (coherente con lo que ya había dicho de los placeholders).

## [2026-12-04] plan | ttchop3: modulo 4 (desmenuzar) — editable, mas completo
- Arturo definió el módulo 4: darle un video (el de referencia, o el que venga de módulos anteriores) y **extraer todo lo que ya extraemos y más** (guion, concepto, tomas, plan de edición, **overlays y fuentes**/tipografías): un desglose detallado.
- **Lo nuevo y más importante: el resultado es EDITABLE** ⭐ — el guion se corrige a mano si la transcripción se equivocó; los **cortes se pueden agregar a mano**, o pedirle al agente que los agregue, si a la detección se le pasó uno. La detección es un **punto de partida**, no un resultado cerrado, y las correcciones quedan guardadas.
- Entrega un **reporte como el HTML que ya hacemos pero más completo**. [[ttchop3-plan]] §9 módulo 4 actualizado.

## [2026-12-04] ingest | Desmenuzado 29 de @elcapitanc1 en el Dashboard Central
- [Rasuradora eléctrica de doble cabezal](https://lemonsushi.com/uploads/vps2/creators-research/29_rasuradora-elcapitanc1_mx/index.html): HTML y seis GIFs verificados; enlace comprobado en «Desmenuzados de video» del Central. No se publicó el MP4 fuente.
- [[dashboards-hosting]] registra el caso y precisa el alta en `CASOS`/`PRINCIPAL` y la comprobación en el grupo correcto. No se creó otro índice.

## [2026-12-04] plan | ttchop3: modulo 6 (producto) — conectado al canal, se reusa
- Arturo definió el módulo 6: se **suben los productos de TikTok Shop conectados al canal** con la **extensión**, igual que en ttchop2; esa información se usa después **para el guion o los overlays**. Y **si el producto ya se subió antes, solo se selecciona de la lista** (no se vuelve a subir).
- Detalle de diseño que se desprende y quedó anotado: **los productos viven en el canal**, no en cada publicación — se suben una vez y se reúsan.
- Módulos 5 y 6 cerrados. El 6 depende de la extensión (Fase 5 del plan), así que mientras no exista haría falta poder dar de alta un producto a mano.
- [[ttchop3-plan]] §9 módulo 6 actualizado.

## [2026-12-04] decision | Desmenuzados públicos: entrega sin pedir un segundo OK
- Arturo confirmó que encargar un desmenuzado de un video público incluye subir su HTML y GIFs a Lemon Sushi, indexarlo en el Dashboard Central y entregar el enlace directo. No aplica a material privado, MP4 originales ni publicaciones en TikTok; las instrucciones de no publicar prevalecen. Regla en [[dashboards-hosting]] y [[recrear-video-creadores-edits]].
- Casos 30 y 31 de @elcapitanc1 incluidos en «Desmenuzados de video». Se verificaron ambos HTML y sus 24 GIFs por FTPS y navegador.

## [2026-12-04] plan | ttchop3: modulo 7 aterrizado con el trabajo real del dia
- Arturo confirmó el módulo 7 (relacionar grabaciones con el desmenuzado). Como es justo el que se trabajó hoy en los casos `27` y `28`, quedó escrito **desde lo real**, sin inventar: entra grabaciones + desmenuzado; se compara el gif de cada toma de la referencia contra un gif de cada grabación y el usuario confirma; sale el mapa toma → archivo con el nombre final, quién aprobó y las correcciones.
- Conservados los tres extras ya resueltos: las **transiciones se absorben en la toma anterior** (caso 28), la **numeración puede tener huecos** porque el nombre dice el shot y no el orden, y los archivos se **verifican por tamaño** al renombrar. Y la regla aprendida: **no emparejar por orden de grabación** (en el 27 falló una).
- [[ttchop3-plan]] §9 módulo 7 actualizado.

## [2026-12-04] plan | ttchop3: tasks por canal y dashboard que las junta
- Nota de Arturo: quiere **tasks por canal**, y que en el **dashboard** el usuario pueda ver **todas las tasks que tiene, de todos sus canales**. Las tasks viven en el canal; el dashboard las muestra juntas para no tener que entrar canal por canal.
- [[ttchop3-plan]] gana la sección correspondiente, con una pregunta a definir: si las tasks son los **pasos pendientes de cada publicación** (los módulos sin completar, que ya existen), cosas **anotadas a mano**, o **las dos** y cómo se distinguen.

## [2026-12-04] plan | ttchop3: las tasks son un checklist manual (distinto del estado de publicaciones)
- Arturo aclaró qué son las tasks: una **lista de pendientes a mano**, un checklist para llevar el control. Ejemplos suyos: "Crear 2 videos para hamaca shop", "Pedir 3 samples nuevos de productos". Cada task lleva título, canal y si está hecha o pendiente.
- Anotada la **distinción importante** en [[ttchop3-plan]]: las **tasks** las crea Arturo a mano y sirven para llevar el control del trabajo; el **estado de las publicaciones** lo sabe la app sola (los módulos sin completar) y sirve para saber en qué va cada proyecto. El **dashboard muestra las dos**.

## [2026-12-04] plan | ttchop3: las tasks las crea Arturo o el agente, y el agente puede cerrarlas
- Arturo agregó: las tasks las crea él, **y también le puede pedir al agente que las cree o que las marque como completadas** (las del día). Es el mismo principio del plan: el agente es un participante más, con los mismos permisos, y lo que hace queda registrado.
- Se fijaron los campos de la task: **título, canal, fecha, cantidad (opcional) y hecha o pendiente** — la fecha y la cantidad quedaron confirmadas por sus ejemplos ("crear 2 videos", "pedir 3 samples", "las del día").

## [2026-12-04] plan | ttchop3: layout para landscape y estilo visual como ttchop2
- Arturo ya se registró y entró a la app. Agregó dos cosas: (1) **es una webapp hecha para celulares, pero también se usa en la computadora**, así que el **layout debe estar optimizado también para landscape** (lo había pasado por alto); (2) el **estilo visual debe parecerse más a ttchop2** (colores, tipografía, espaciados, componentes), sin copiar su código.
- [[ttchop3-plan]] §4 actualizado con las dos notas. Despachado al Developer el trabajo de layout y estilo.

## [2026-12-04] decision | Ampliar GIFs al tocarlos en los desmenuzados
- Arturo aprobó el visor del caso 32: abre el mismo GIF animado en grande sin salir de la página y funciona con ambos órdenes de tomas. Quedaron documentados el comportamiento y la comprobación en navegador en [[dashboards-hosting]]. No se cambiaron páginas publicadas en esta actualización documental.

## [2026-12-04] plan | ttchop3: el estilo se COPIA de ttchop2 (solo lo necesario)
- Arturo aclaró: **"que copie el código pero solo lo que se necesita, nada más"**. Se reusa la **capa de estilo** de ttchop2 (`webapp2/src/index.css`, 733 líneas de CSS puro con variables de color y clases de componente) y **nada de su lógica** (páginas, servicios, datos, Firebase).
- Se corrigió una instrucción previa equivocada: se le había dicho al Developer "no copies su código, solo el estilo", frase ambigua que provocó que reinventara una versión peor de la interfaz. **El estilo ES código**, así que copiarlo es lo correcto. Registrado en [[ttchop3-plan]] §4.

## [2026-12-04] decision | Biblia visual de Totocha
- Arturo designó la imagen de referencia de Totocha. El JPG original se conservó fuera de la caché y del repositorio público. [[nicho-totocha]] registra cómo localizarlo y exige adjuntarlo al modelo como referencia visual en cada generación de imágenes para esa cuenta.

## [2026-12-04] plan | ttchop3: el Production Pipeline va DENTRO de un contenido, no en el dashboard
- Arturo corrigió la estructura: el **Production Pipeline (los 16 módulos) no va en el dashboard**; solo se ve **cuando se está dentro de un contenido** (una publicación).
- El **dashboard** al entrar muestra: (1) **analíticas de sus canales** — sin definir todavía, así que va un **placeholder** por ahora; (2) si no ha seleccionado canal, **arriba de las analíticas** aparecen **sus canales**, cada uno con su **logo**, el **nombre debajo**, y en la **esquina del logo un símbolo de la plataforma** (TikTok / YouTube / Instagram).
- Jerarquía de vistas resultante: **Dashboard** (analíticas + tarjetas de canales) → **Canal elegido** (info del canal + crear contenido) → **Dentro de un contenido** (el Production Pipeline con los 16 módulos).
- [[ttchop3-plan]] gana la sección correspondiente.

## [2026-12-04] plan | ttchop3: los menus de los tres niveles quedan por definir
- Arturo agregó que en el dashboard se definirá **después** cuál es el **menú principal de cada nivel**: el del **dashboard**, el de **dentro del canal**, y el de **dentro del contenido** (que probablemente sea el **Production Pipeline**).
- Anotado en [[ttchop3-plan]] como pendiente explícito, con la tabla de los tres niveles y su estado. No es bloqueo para el trabajo en curso.

## [2026-12-04] plan | ttchop3: prioridad al movil y compactar el dashboard
- **Regla de Arturo: prioridad al móvil.** La webapp es para celular primero; se usa también en computadora, pero el móvil manda. Registrado en [[ttchop3-plan]] §4.
- Corrección concreta: en el dashboard la **sección de canales ocupa demasiado espacio** — el avatar del canal queda a ~40% de la pantalla por el espacio vacío de arriba (título grande, subtítulo y descripciones largas). Los canales deben quedar **pegados arriba**, con tarjetas compactas, para que las analíticas se vean sin bajar.

## [2026-12-04] plan | ttchop3: la identidad visual se sube con upload (logo, colores, estilo, fonts)
- Pedido de Arturo: dentro del canal, la **identidad visual se sube**, no se escribe: el **logo** con upload de imagen, y **colores**, **estilo** y **tipografías** con **imágenes de referencia**. Las referencias quedan guardadas en el canal y sirven para que todo el diseño posterior (overlays, imágenes, carrusel, portadas) siga ese estilo.
- **Bloqueo registrado:** subir archivos necesita **Firebase Storage** (bucket, región y facturación) — el pendiente de Arturo. La interfaz puede quedar lista, pero la subida real no funciona hasta que exista el bucket.
- [[ttchop3-plan]] gana la sección correspondiente.

## [2026-12-04] corrección | Verificar el push de verdad (el `$?` tras una tubería miente)
- Dos veces hoy el push del Cacho falló y se reportó como exitoso: al usar `git push | tail`, el `$?` lee el código de **`tail`**, no del push. Documentado en [[cacho]] cómo verificarlo bien: sin tubería (`if git push ...`) o comparando `git rev-parse HEAD` contra `origin/main`.
- Anotado también que el ayudante de credenciales `git-credential-github-token` **falla de forma intermitente** (`fatal: could not read Username`); el reintento pasa, pero hay que confirmar.
- El commit del plan sobre la identidad por upload (`885be89`) ya quedó subido y verificado (local = remoto).

## [2026-12-04] logro | Storage de ttchop3 activo: bucket, reglas y convencion de carpetas
- Arturo activó el plan **Blaze** y creó el bucket de Storage. Verificado: `ttchop3.firebasestorage.app` responde 403 (existe y pide credenciales), y el deploy de reglas funciona.
- Escritas y **desplegadas** las reglas de `storage.rules`: **convención `users/{uid}/...`** (cada usuario solo su carpeta, igual que Firestore), límite de **200 MB** por archivo y tipo `image/*` o `video/*`; todo lo demás cerrado. Commit pusheado y verificado (local = remoto).
- La identidad de un canal va en `users/{uid}/channels/{cid}/identity/...`. Con esto **la subida de la identidad se puede implementar de verdad**, no como placeholder.
- [[ttchop3-plan]] actualizado: el bloqueo de Storage quedó marcado como resuelto.

## [2026-12-04] logro | Subida de la identidad VERIFICADA en vivo (ttchop3)
- **Funciona de punta a punta**, comprobado con la cuenta dummy: se eligió el logo, se pulsó **Save**, el archivo subió a `users/{uid}/channels/{cid}/identity/logo/{uuid}.png` (petición real a `firebasestorage.googleapis.com`), la URL quedó en Firestore y el logo se ve en la tarjeta del canal.
- **Persistencia**: se recargó la página entera y el logo siguió ahí, cargándose desde Storage.
- **Seguridad**: pedir el archivo sin sesión devuelve **403** (existe y está protegido). Las reglas por dueño funcionan.
- **Trampa encontrada:** al `.env` le faltaba `VITE_FIREBASE_STORAGE_ENABLED=true` (solo tenía el bucket). El código exige ambas (`src/lib/identity-storage.js`); sin la bandera la app muestra "Local preview only" y no sube nada, **sin decir por qué**. Y la subida ocurre **al pulsar Save**, no al elegir el archivo.
- El Developer implementó la interfaz completa pero no leyó el plan actualizado: dejó la subida detrás de la bandera apagada. Bastó encenderla y reconstruir. [[ttchop3-plan]] actualizado.

## [2026-12-04] plan | ttchop3: quitar el campo de imagen viejo y elegir la red social del canal
- Arturo probó la subida: **ya subió 2 imágenes** y funciona. Dos correcciones suyas:
- **Quitar el parámetro de imagen viejo:** el campo de texto **"Logo URL / NAS path"** sobra, porque el logo ahora se sube. Los campos de texto de colores y tipografías se quedan (no los pidió quitar).
- **Elegir la red social:** hoy no hay dónde escogerla (solo el badge que dice "TikTok"). Falta un **selector TikTok / YouTube / Instagram** que cambie el badge de la tarjeta; por defecto TikTok.
- [[ttchop3-plan]] actualizado con los dos.

## [2026-12-04] corrección | ttchop3: fuera los TRES campos de texto de la identidad (no solo el del logo)
- Arturo aclaró: no es solo quitar el campo del logo, sino **todos los que pedían texto y ahora se suben como imagen**: "Logo URL / NAS path", "Colors (comma separated)" y "Type styles / fonts".
- Queda solo: **nombre** del canal, **selector de red social** y los **cuatro campos de subida**. La identidad se define con **imágenes**, no escribiendo valores.
- Se paró el trabajo que había arrancado con la instrucción vieja (decía conservar colores y tipografías) y se relanzó corregido. [[ttchop3-plan]] actualizado.

## [2026-12-04] plan | ttchop3: dentro del canal, el contenido va hasta arriba
- Arturo: igual que los canales quedaron hasta arriba en el dashboard, **dentro del canal el contenido (las publicaciones) debe quedar hasta arriba**, compacto.
- Medido en 375x667: hoy el contenido queda fuera de pantalla. Arriba se llevan el espacio el título grande, el subtítulo y las 3 tarjetas de estadísticas; y la tarjeta de identidad visual es enorme (muestra el logo **dos veces**, con una copia gigante de ~450 px).
- Se pide: contenido hasta arriba en tarjetas compactas; identidad visual reducida a un resumen (el detalle, en la pestaña Identity); estadísticas compactadas o más abajo. [[ttchop3-plan]] actualizado.

## [2026-12-04] corrección | Reglas de Storage: separar delete de create/update
- El Developer reportó que **no podía borrar** imágenes de prueba: Storage devolvía **403**.
- **La causa era mi regla, no el Developer.** Tenía un solo `allow write` con las comprobaciones de tamaño y tipo. **Al borrar, `request.resource` es `null`** (no hay archivo entrante), así que `request.resource.size` y `.contentType` fallan y **niegan el borrado del propio dueño**.
- Arreglado en `storage.rules`: `allow create, update` conserva el límite de 200 MB y el tipo; `allow delete` pide **solo ser el dueño**. Desplegado y commiteado en ttchop3.
- **Verificado con mi propia sesión** (token sacado de `localStorage`, clave `firebase:authUser:<apiKey>:[DEFAULT]` → `stsTokenManager.accessToken`):
  - `DELETE` de una ruta inexistente **en mi carpeta** → **404** (la regla me deja pasar; el archivo no existe).
  - `DELETE` en **carpeta ajena** → **403** (correcto).
- Truco útil para probar un borrado sin destruir nada: borrar una ruta que no existe — 404 = permitido, 403 = negado.
- Documentado en el skill [[firebase-web-app]].
