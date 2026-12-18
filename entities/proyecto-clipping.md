---
title: Clipping — clips pagados de campañas (Vyro)
created: 2026-12-17
updated: 2026-12-17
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
- Campaña **02**: `\\Polaris\Projects\Clipping\Aato\02\` — creada el 2026-12-18 con `input\` y `clips\` (la misma
  estructura que la 01), **vacía**: falta el material fuente en `input\` y, si es campaña nueva, sus reglas
  (`REGLAS-campana-02.md`).
- Cómo llegar al share desde el VPS: [[acceso-nas-polaris]] — la receta y las credenciales no se repiten aquí.

## Campañas registradas

- **01 — Tastebuds (MrBeast) · Vyro** → [[clipping-campana-01-tastebuds]]. Video a clipear: *I Asked MrBeast
  To Cook In His Kitchen*; el material fuente está en Frame.io; paga por views con mínimo de 5,000 views por
  post y tope de $1,000 por post.

## Canal en ttchop3

- **`Aato Clips`** — creado el 2026-12-18 en ttchop3 con la sesión del CLI de Firebase (vps-projects), con la
  misma forma que la app: id **`3ueswFrM2ul00Z7L0631`**, `platform: tiktok`, `imageTextMode: complete`,
  `referenceClosenessPercent: 95`, `identity.assets: {}` y el `concept` vacío (lo llena Arturo cuando quiera).
  El POST pasó las reglas de Firestore (exigen `name`, `platform` e `identity`) y el canal aparece en el
  listado junto a Totocha, Hamaca Shop y Hamaca Azul.
- **Primera publicación**: `8H5uDAHZRZgdeq1G2nCt` — «Tastebuds 01 — Honey mustard hot take» (el clip 01 de la
  campaña, con su media, portada y clip de previsualización). Ver [[clipping-campana-01-tastebuds]] §Registro.

## Pendiente / por definir

- **La campaña 01 (Tastebuds) CERRÓ el 2026-12-18 para nuevos posts** → el clip 01 ya no es elegible a pago y
  **su metraje no se publica** (la autorización venía de la campaña). El canal `Aato Clips` y el flujo completo
  (transcripción → clip → hook → zonas seguras → NAS → ttchop3) quedan **probados y listos** para la siguiente
  campaña que sí acepte envíos.
- Si las reglas de la campaña 01 son la **plantilla** de las siguientes (Arturo lo define).
- Con qué cuentas y plataformas se publica cada campaña.
- Bajo qué categoría de proyectos entra Clipping: **no** está todavía en [[categorias-proyectos]]; lo más
  cercano es *cliff* (creación de contenido), pero no se ha decidido.
