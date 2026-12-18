---
title: Clipping — clips pagados de campañas (Vyro)
created: 2026-12-17
updated: 2026-12-18
type: entity
tags: [proyecto, negocio, monetizacion, almacen]
status: active
confidence: high
related: [clipping-campana-01-tastebuds, acceso-nas-polaris, categorias-proyectos]
---

# Clipping — clips pagados de campañas

Proyecto nuevo de Arturo (registrado el 2026-12-17): hacer **clips** de videos de campañas y cobrar por las
views que generen. La primera campaña es **[[clipping-campana-01-tastebuds]]** (marca Tastebuds de MrBeast),
gestionada en la plataforma **Vyro**.

## Dónde vive el material

En el NAS, bajo la carpeta `Clipping`:

```
\\Polaris\Projects\Clipping\<cliente>\<número-de-campaña>\
    input\                    # material fuente de la campaña (el video a clipear)
    REGLAS-campana-<nn>.md    # las reglas de la campaña tal como las publica la plataforma
```

- Cliente **Aato**, campaña **01**: `\\Polaris\Projects\Clipping\Aato\01\` — creada el 2026-12-17. Contiene
  `REGLAS-campana-01.md` (SHA-256 `0e6edaa8…`) y, en `input\`, el material de la campaña
  `OV MASTER_YT Kitchens3.0.mp4` (520 185 854 bytes, 16:42) **ya transcrito**: `OV MASTER_YT Kitchens3.0.txt`
  (16 432 bytes, SHA-256 `4f72eda8…`) y `.srt` con tiempos (36 063 bytes). Verificado por lectura de vuelta vía
  SMB directo. *(Corrección 2026-12-17: una versión anterior de esta página decía que `input\` estaba vacío —
  el listado que lo sustentaba se hizo con profundidad insuficiente y no mostró el archivo.)*
- Campaña **02**: `\\Polaris\Projects\Clipping\Aato\02\` — creada el 2026-12-18 con `input\` y `clips\`. Tiene
  `REGLAS-campana-02.md` (las reglas de Beast Games 3 · Episode 3), el **material fuente en `input\`**
  (`Episode 3.mp4` = proxy 1080p de Frame.io, 1 601 224 159 bytes, 52:40, con su `.srt`/`.txt` de 1 159 cues; el
  proxy 540p quedó archivado como `Episode 3_540p.mp4`) y **el clip 02** en `clips\` (más las versiones
  descartadas archivadas con su motivo). Ver [[clipping-campana-02-beastgames3]].
  ⚠️ El master de Frame.io de esta campaña **es cinemascope dentro de un contenedor 16:9** (1920×1080 con 130 px
  de banda negra): todo recorte vertical va después de quitar las bandas.
- Cómo llegar al share desde el VPS: [[acceso-nas-polaris]] — la receta y las credenciales no se repiten aquí.

## Campañas registradas

- **01 — Tastebuds (MrBeast) · Vyro** → [[clipping-campana-01-tastebuds]]. Video a clipear: *I Asked MrBeast
  To Cook In His Kitchen*; el material fuente está en Frame.io; paga por views con mínimo de 5,000 views por
  post y tope de $1,000 por post. **Cerró el 2026-12-18** para nuevos posts.
- **02 — Beast Games 3 · Episode 3 (MrBeast) · Vyro** → [[clipping-campana-02-beastgames3]]. **Live** al
  registrarla; paga **$0.75 CPM por vista** (mínimo 5,000 views, tope $1,000 por post); hashtag obligatorio
  `#beastgames3` + divulgación `#mrbeastpartner`; **prohibido etiquetar cuentas** y sin collab; mínimo 10 s
  (solo Reels); lanzan **una campaña por episodio, cada semana**.

## Canal en ttchop3

- **`Aato Clips`** — creado el 2026-12-18 en ttchop3 con la sesión del CLI de Firebase (vps-projects), con la
  misma forma que la app: id **`3ueswFrM2ul00Z7L0631`**, `platform: tiktok`, `imageTextMode: complete`,
  `referenceClosenessPercent: 95`, `identity.assets: {}` y el `concept` vacío (lo llena Arturo cuando quiera).
  El POST pasó las reglas de Firestore (exigen `name`, `platform` e `identity`) y el canal aparece en el
  listado junto a Totocha, Hamaca Shop y Hamaca Azul.
- **Primera publicación**: `8H5uDAHZRZgdeq1G2nCt` — «Tastebuds 01 — Honey mustard hot take» (el clip 01 de la
  campaña, con su media, portada y clip de previsualización). Ver [[clipping-campana-01-tastebuds]] §Registro.
- **Segunda publicación**: `rDjiKce5tVE6XJW7E3rN` — «Beast Games 3 Ep3 — He forgot the button» (el clip 02, con
  su media, portada y previsualización; el archivo de Storage es el **sin track de timecode**, el que YouTube
  acepta). Ver [[clipping-campana-02-beastgames3]].
- **Tercera publicación**: `UV55abo6InfEzbcb9N8i` — «Beast Games 3 Ep3 — Million dollar prizes» (el clip 03, el
  anuncio de premios; `coverUrl` y `previewUrl` fijados y las tres URLs verificadas con 206).

## Cómo se hace un clip (el proceso definido, 2026-12-18)

El runbook de punta a punta vive en el **skill `clipping-autoclip`** (`references/proceso-completo.md`), con el
detalle por tema en sus otras referencias. Resumen del reparto que definió Arturo con los últimos videos:

1. **Registrar la campaña** — en el NAS `Clipping\<cliente>\<nn>\` con `input\` y `clips\` y el brief en
   `REGLAS-campana-<nn>.md`, más su página en Cacho; **confirmar que la campaña siga Live** antes de producir.
2. **Material** — bajar el proxy **1080p** de Frame.io (el 540p no aguanta el recorte vertical); verificar hash
   desde la PC.
3. **Transcribir** con la GPU (salen el `.txt` para leer el episodio y el `.srt` con tiempos).
4. **Elegir el momento** — se cortan 2–3 candidatos y **los decide Arturo** viéndolos; de preferencia con la
   persona famosa en cuadro.
5. **Encuadre: lo hace la herramienta** (AutoClip), sobre un **master sin las bandas negras** del cinemascope y
   con `portrait_layout: "blur"` (plano completo con fondo desenfocado). Con `auto` la herramienta recorta y
   sigue al hablante, y esos close-ups son los que Arturo rechazó.
6. **Textos: los quemamos nosotros** en un pase de ffmpeg — hook de 2–3 palabras arriba, `#AD` arriba a la
   derecha y subtítulos en la banda media ([[video-vertical-zonas-seguras]]).
7. **Guardar y registrar** — el clip al NAS (`clips\`, con portada, hook, script del montaje y `post.txt` con el
   copy listo para pegar) y la publicación en ttchop3.
8. **Publicar** — lo hace Arturo a mano (checklist en el skill, `references/publicar-clip-campana.md`); el
   módulo 16 (URL publicada, ID del post, fecha) se cierra cuando manda los links.

## Pendiente / por definir

- **La campaña 01 (Tastebuds) CERRÓ el 2026-12-18 para nuevos posts** → el clip 01 ya no es elegible a pago y
  **su metraje no se publica** (la autorización venía de la campaña). El canal `Aato Clips` y el flujo completo
  (transcripción → clip → hook → zonas seguras → NAS → ttchop3) quedan **probados y listos** para la siguiente
  campaña que sí acepte envíos.
- Si las reglas de la campaña 01 son la **plantilla** de las siguientes (Arturo lo define).
- Con qué cuentas y plataformas se publica cada campaña.
- Bajo qué categoría de proyectos entra Clipping: **no** está todavía en [[categorias-proyectos]]; lo más
  cercano es *cliff* (creación de contenido), pero no se ha decidido.
