---
title: ttchop3 — base de datos de videos y dashboard
created: 2026-12-05
updated: 2026-12-05
type: entity
tags: [sistema, proyecto, negocio]
status: active
confidence: high
related: [ttchop-webapps, ttchop3-plan, ttchop3-llenar-publicacion]
---

# ttchop3 — base de datos de videos y dashboard

La tercera webapp del proyecto ttchop (ver [[ttchop-webapps]]). A diferencia de `ttchop` y
`ttchop2`, que **producen** video, **ttchop3 es la base de datos de los videos**: dónde se guardan
y se organizan, con un dashboard de resultados. Primera etapa: **TikTok Shop**.

**El plan y las decisiones de diseño viven en [[ttchop3-plan]].** Esta página es lo que está
**construido**, no lo que se quiere construir — cuando las dos se contradigan, manda el plan y hay
que actualizar esta.

## Dónde vive

| Qué | Dónde |
|---|---|
| Código | `github.com/pumacamargo/ttchop3` (**público**), rama `main` |
| Copia de trabajo | vps-projects (`100.68.238.117`), `/root/projects/ttchop/ttchop3` |
| App en vivo | **https://ttchop3.web.app** |
| Firebase | proyecto `ttchop3` · Hosting site `ttchop3` · bucket `ttchop3.firebasestorage.app` |
| Reglas | `firestore.rules` y `storage.rules`, en el repo |

**El `.env` está ignorado por git** (el repo es público) y guarda el `firebaseConfig`. Esos valores
**no son secretos** (viajan en el bundle); lo que protege son los dominios autorizados y las reglas.

## La jerarquía de datos

```
usuario                        (correo y contraseña)
 └── canal                     UNA cuenta propia: hamaca shop, hamaca azul, totocha
      ├── plataforma           tiktok / youtube / instagram  (por ahora todo tiktok)
      ├── Estilo visual        logo + imagenes de referencia de color, estilo y tipografia
      ├── cuentas de referencia (URL + tags; pueden cruzar plataforma)
      └── publicaciones        cada una con sus 17 modulos
```

En Firestore: `users/{uid}` → `channels/{cid}` → `publications/{pid}`. En Storage:
`users/{uid}/channels/{cid}/identity/...` y `.../publications/{pid}/media/...`.

## Los 17 módulos de una publicación

> **Cambio hecho (2026-12-05):** se agregó el módulo **15 `Title and description`** entre el
> **14 (Post)** y la publicación. Al numerarse, el anterior **15 (Publicación)** pasó a **16** y
> el **16 (Auditar)** a **17**. La app tiene **17 módulos**; el detalle está en [[ttchop3-plan]].

Van en orden, y **muchos son opcionales**. La app misma dice qué falta en cada uno (hay una
función `missingInputs`), así que no hay que adivinarlo.

| # | Módulo | | # | Módulo |
|---|---|---|---|---|
| 1 | Buscar media *(opcional)* | | 10 | Música *(opcional)* |
| 2 | Descargar media *(opcional)* | | 11 | Overlays *(opcional)* |
| 3 | Organizar media **(obligatorio)** | | 12 | Imágenes *(opcional)* |
| 4 | Desmenuzar media *(opcional)* | | 13 | Crear media **(obligatorio)** |
| 5 | Grabar / registrar media *(opcional)* | | 14 | Crear post *(opcional)* |
| 6 | Definir producto *(opcional)* | | 15 | Título y descripción del post *(opcional)* |
| 7 | Relacionar grabaciones *(opcional)* | | 16 | Estado y URL de publicación **(obligatorio)** |
| 8 | Crear script / concepto **(obligatorio)** | | 17 | Auditar resultados *(opcional)* |
| 9 | Voice over *(opcional)* | | | |

**Ojo con las dos rutas:** los módulos **5, 7, 9, 10 y 11 son de video** (grabar, relacionar tomas,
voz, música, overlays). **Un carrusel no los usa**: su camino es **2 → 3 → 4 → 8 → 12 → 13 → 14 →
15 → 16 → 17**.

El **módulo 15 (`Title and description`)** guarda `title` y `description` del post; los hashtags
van **dentro** de la descripción, no en un campo aparte. La forma sigue al tipo guardado en el
contenido (`modules['3'].data.type`): en **video** solo pide el título con hashtags; en **carrusel**
añade la descripción larga con hashtags. Se llena **a mano** en el formulario o **por un agente**
vía `updateModule`, sin botón de IA.

El **módulo 4 tiene dos formas**, según el tipo que se definió en el módulo 3: una de **video**
(tomas, guion por línea, transcripción, plan de edición) y una de **carrusel** (por slide: rol
narrativo, fondo, texto original + traducción, estilo y detalles, más la ficha del formato y el
arco narrativo).

## Lo que la app SÍ y NO hace

- **Registra** el trabajo: fichas, estados, rutas, decisiones, qué opciones ofreció el agente.
- **NO genera**: no llama a ningún servicio de imágenes, voz o video. La generación la hace el
  agente **desde fuera** y luego se registra aquí. El módulo 12 lo dice con esas palabras.
- **No inventa métricas**: las analíticas del dashboard son un placeholder honesto hasta que se
  definan.

## Parámetros de canal (heredables por cada contenido)

Los tres se definen en **el canal** como punto de partida, y cada **contenido** puede tener el suyo
(el del contenido manda):

| Parámetro | Qué es |
|---|---|
| `referenceClosenessPercent` | qué tan cerca queda lo recreado de la referencia (Totocha: 95) |
| quién pone el texto | la IA crea la **imagen completa**, o **solo el fondo** (el texto va en el post) |
| modelo de imagen / video | qué modelo se prefiere para generar |

## Tecnología y cómo se trabaja

React 19 + Vite + Firebase 12, con `lucide-react` para iconos. El estilo es el **de ttchop2**
(copiado entero a `src/ttchop2-style.css`, como pidió Arturo: el estilo se reusa, la lógica no).
Todo el estado de navegación vive en `src/pages/Workspace.jsx` (~1,150 líneas) y las rutas en
`src/lib/routing.js`.

```bash
npm run dev       # servidor local
npm run build     # construye a dist/
npm test          # pruebas (node --test)
npm run test:live # suite contra el sitio publicado (Playwright)
npm run format    # prettier
firebase deploy --project ttchop3 --only hosting --non-interactive
```

- **Rutas de verdad**: `/`, `/channels`, `/channel/<id>` + sus secciones, y
  `/channel/<id>/publication/<pid>`. **Refrescar conserva el lugar** (era un pedido explícito de
  Arturo). El `firebase.json` ya tiene el rewrite de SPA, así que los enlaces profundos funcionan.
- **Prioridad al móvil**, siempre: cuando una decisión ayuda al escritorio y perjudica al celular,
  gana el celular. Arturo revisa en el **iPhone SE (375×667)**.
- Las **reglas** aíslan por dueño en Firestore y en Storage, con **límite de 200 MB** y tipo
  `image/*` o `video/*` en Storage. `delete` va **separado** de `create, update` (al borrar,
  `request.resource` es null).

## Cómo se comprueba que está bien

- **Manejándola**, con una cuenta desechable (`hermes-dummy@ttchop3.test`), no leyendo el código.
- Comprobando que **lo servido es lo construido**: `sha256sum` del bundle en el host contra el que
  sirve el sitio.
- Y para datos: comparar la forma del documento contra una publicación **hecha por la app**, no
  darla por buena porque "se ve bien".

El procedimiento para que un agente llene una publicación está en
[[ttchop3-llenar-publicacion]], y **cómo obtiene acceso** un agente (el token del CLI,
no una contraseña) en [[ttchop3-acceso-agentes]].
