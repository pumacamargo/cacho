---
title: Tareas de canal en ttchop3 (checklist a mano)
created: 2026-12-07
updated: 2026-12-07
type: operacion
tags: [ttchop3, tareas, checklist]
status: active
confidence: high
related: [ttchop3, ttchop3-llenar-publicacion, correcciones-arturo]
---

# Tareas de canal en ttchop3

La app tiene una pestaña **Tareas** por canal: un checklist **a mano**, no un job. Cada tarea vive **dentro del
canal**:

```
users/{uid}/channels/{cid}/tasks/{tid}
{ title, slot, lastDoneAt, createdAt, updatedAt }
```

- `slot` = `morning` / `afternoon` / `daily` (cuándo toca; la lista se pinta en ese orden).
- `lastDoneAt` = instante ISO del último tick, o `''` si nunca.
- **Nada se ejecuta solo.** `doneToday` compara el día **local** del tick con hoy, así que una tarea diaria
  vuelve a estar pendiente al día siguiente y se puede marcar otra vez. No hay temporizador ni reset.
- El shape es un **contrato** compartido con `firestore.rules`: toda escritura lleva los **cinco campos**.

## Tareas vivas (leídas de la app el 2026-12-09)

| Canal | Tareas |
|---|---|
| **Totocha** | Carrusel de la mañana (`morning`) · Carrusel de la tarde (`afternoon`) |
| **Hamaca Azul** | Revisar los comentarios (`morning`) · Carrusel de la mañana (`morning`) · Carrusel de la tarde (`afternoon`) |
| **Hamaca Shop** | `morning`: Buscar en Kalodata los mejores productos · Revisar los videos más vendidos en Kalodata. `afternoon`: Editar y publicar video 1/2/3 · Tener listo un desmenuzado de 4 videos. `evening`: Grabar video 1/2/3 · Mandar mensajes a las marcas de los videos que hicimos en el día |

Los `id` de las tareas de Hamaca Shop: `kalodata-products`, `kalodata-top`, `publish-video-1/2/3`,
`video-breakdown`, `record-1/2/3`, `brand-messages` (evening — «Mandar mensajes a las marcas de los videos
que hicimos en el día», creada 2026-12-10).

**Creada el 2026-12-09:** *Buscar en Kalodata los mejores productos* en Hamaca Shop (`morning`,
`id=kalodata-products`) — la app permite editar el momento desde la pestaña Tareas.

## Cómo las marca un agente

En `vps-projects:/root`:

```bash
node tot3_tarea_marcar.mjs <cid> <tid>     # marca/desmarca (toggle) y lee de vuelta
```

Usa `toggleDone` / `taskRecord` del propio repo (`src/lib/tasks.js`) para no romper el contrato con las reglas,
escribe los cinco campos y **lee de vuelta** para confirmar `doneToday: true`.

Marcar significa **«hecha hoy»**: si el trabajo del día ya se hizo, se marca; si no, se deja pendiente y se dice.
El `cid` de cada canal: Totocha `7TLUfw9lTfP7PYVUj4ID`, Hamaca Azul `myBVTyPzu5Z5Rg0OKyOg`,
Hamaca Shop `Fbf0gEmVBtRtNbe6NP6M`.

**Marcado el 2026-12-07:** Totocha → *Carrusel de la mañana* (el carrusel «Cómo actuar cuando un hombre te
ignora») y Hamaca Azul → *Carrusel de la mañana* («Frases para una noche cansada de amor»). Las de la tarde
quedaron pendientes. Regla relacionada: [[correcciones-arturo]] 20 (todo se registra en la app al mismo tiempo
que se va haciendo).
