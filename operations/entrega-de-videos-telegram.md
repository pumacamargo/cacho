---
title: Entrega de videos por Telegram (por qué a veces no llegan)
created: 2026-11-26
updated: 2026-12-09
type: runbook
tags: [runbook, telegram, entrega, videos, ttchop, gateway]
status: active
confidence: high
owners: [arturo, ttchop_robot]
related: [hooks-para-inicio-de-video, estandar-thumbnail-video, tareas-diarias-ttchop]
---

# Entrega de videos por Telegram (por qué a veces no llegan)

Runbook de la falla recurrente «**no me mandaste el video**»: el agente respondía con el tag
`MEDIA:<ruta>` y el video nunca aparecía en el chat.

## Síntoma

- El agente escribe `MEDIA:/root/.hermes/profiles/ttchop_robot/media/<archivo>.mp4` en la respuesta.
- El archivo **existe** en disco, es un MP4 válido y pesa pocos MB.
- En el chat **no llega nada** (ni el video ni un error).

## Cómo se diagnosticó (con evidencia)

Los logs del gateway **son por perfil**: `/root/.hermes/profiles/ttchop_robot/logs/gateway.log`
(el `/root/.hermes/logs/gateway.log` global no registra los turnos del perfil).

Ahí, una entrega normal se ve así:

```
INFO gateway.platforms.base: [Telegram] Delivering 1 non-image MEDIA attachment(s)
INFO gateway.platforms.base: [Telegram] Sending video attachment (.mp4) to 6407630145
```

Y cuando el tag se escribe pero el archivo no está, avisa:

```
WARNING gateway.platforms.base: Skipping MEDIA directive path (not found on this host): <ruta>
```

**El caso que falla no deja NINGUNA de las dos líneas**: el turno termina con
`Sending response (N chars)` y nada más — o sea, el tag `MEDIA:` **no llegó al texto final** que se
despacha, y el gateway no tiene nada que entregar. (El código sí tiene un respaldo —`_append_auto_media_tags`
en `gateway/run_turn_runner.py`— que añade tags `MEDIA:` que aparezcan en resultados de herramientas del
turno, pero no cubre un tag que sólo venía en el texto del modelo.)

## Solución adoptada (verificable)

Mandar el video **directo por la Bot API de Telegram** (`sendVideo`) con el token del perfil
(`TELEGRAM_BOT_TOKEN` en `<HERMES_HOME>/.env`, **nunca** imprimirlo) y el chat
`6407630145`, y **verificar la respuesta**: `ok: true` + `message_id` es la única prueba real de entrega.

> **Cada perfil de Hermes tiene SU bot y su propio chat con Arturo.** Usar el token del perfil vecino
> entrega el archivo **en otro chat** aunque el `chat_id` sea el mismo (pasó el 2026-12-07: las láminas
> de Totocha salieron por el bot de `ttchop_robot` y Arturo las vio en el chat equivocado). El token debe
> leerse del **perfil activo** — en la práctica `HERMES_HOME` / `HERMES_SESSION_PROFILE`
> (`env | grep HERMES_HOME`), nunca de una ruta fija a otro perfil.

Script: `scripts/tg_send_video.py` (copia de trabajo en
`~/.hermes/profiles/ttchop_robot/cache/scratch/tg_send_video.py`).

```
python3 tg_send_video.py <ruta.mp4> "caption"
# -> ok: True | message_id: 5223 | size: 2007076
```

Con eso la entrega queda **comprobada**, no supuesta. El tag `MEDIA:` se puede seguir usando (cuando
funciona, evita duplicar), pero **no** es garantía: si el video importa, se manda por el script.

## Detalles que importan

- **Manda el máster (1080×1920) por defecto.** La Bot API acepta hasta 50 MB, así que no hace falta
  degradar: la versión ligera (720×1280) es **sólo un respaldo** si el máster falla o si se pidió algo
  muy liviano. Mandar la ligera sin avisar se percibe como «se ve más cuadrado / peor», aunque el
  aspecto (9:16) sea idéntico.
- **El video va SIEMPRE como media (`sendVideo`), nunca como documento.** El **2026-12-09** se interpretó un
  «llegaron mal los videos» como problema de recompresión de Telegram y se empezaron a mandar con
  `--doc`; Arturo lo corrigió ese mismo día: *«mándame bien el video, como media no como documento»*. El
  documento **solo** si él lo pide («en documento»). El diagnóstico de «llegaron mal» era otro problema, no el
  formato.
- **Verifica el aspecto antes de culpar al archivo:** `ffprobe -select_streams v:0 -show_entries
  stream=width,height,sample_aspect_ratio,display_aspect_ratio` → un vertical correcto da `9:16` con
  `SAR 1:1`. Un `N/A` en SAR/DAR es normal (se deduce del ancho/alto).
- **Formato del respaldo ligero:** `scale=720:1280`, `libx264 -profile:v baseline -level 3.1 -crf 30`,
  `-pix_fmt yuv420p`, `aac -b:a 96k -ac 1`, `-movflags +faststart` (≈2 MB para ~15 s).
- **Los archivos se crean antes de responder:** si el `ffmpeg` que produce el video todavía está
  corriendo en segundo plano cuando se escribe la respuesta, el archivo puede no existir aún.
- **Los logs son la fuente de verdad:** ante cualquier «no llegó», revisar
  `profiles/ttchop_robot/logs/gateway.log` buscando `Delivering` / `Skipping` / `Sending video`.

## Changelog

- **2026-12-09 — corrección: el video va como media, no como documento.** Se revierte el `--doc` para videos
  («llegaron mal» no era el formato). Regla: `sendVideo` por defecto; documento solo si él lo pide.
- **2026-11-26 — resolución.** Por defecto se manda el máster 1080×1920; la ligera 720×1280 es respaldo.
  Se documenta cómo verificar el aspecto (9:16, SAR 1:1) antes de atribuir un problema al archivo.
- **2026-11-26 — creación.** Diagnóstico con evidencia (logs por perfil) y solución: envío directo por
  `sendVideo` con verificación `ok`/`message_id`.
- **2026-12-09 — regla permanente de compresión.** Las **imágenes** al chat van **siempre** con compresión
  moderada (JPG `quality=88–90`); antes la sección lo trataba como preferencia puntual («cuando lo pide») y un
  set de carrusel se entregó como PNG de ~5 MB, que es justo lo que él no quiere.

## Imágenes al chat: SIEMPRE con compresión (regla permanente, Arturo)

**Toda imagen que se entregue al chat va con compresión moderada, por defecto — no solo cuando él lo pide.**

- **Formato:** **JPG `quality=88–90`, `optimize=True`, `progressive=True`**, a la resolución nativa (no
  achicar). Medido en el set de Totocha: cada lámina baja de **~5 MB (PNG) a 0.4–0.7 MB** (≈8× menos), sin
  diferencia visible a tamaño de chat.
- **Envío:** con **`--photo`** cuando son slides que quiere ver en el feed del chat (van **inline**) y **sin
  caption** si pide «puros slides»; con un caption corto de orden si ayuda. Si él pide «en documento», mandar
  el **JPG comprimido** como documento (no el PNG).
- **El PNG original se conserva** en el caso (`final/`, `final_es_numerado/`…) y es el que se registra en
  ttchop3 (módulo 14); el JPG es **solo para el chat**.
- **Excepción única:** PNG tal cual (sin recomprimir) **solo si él lo pide explícitamente** («sin
  recomprimir», «el PNG original»).
- **Historial:** lo pidió primero el **2026-12-08** («mándame los puros slides con un poco de compresión») y lo
  elevó a **regla permanente** el **2026-12-09** («documenta que siempre las mandes con compresión»), después
  de recibir un set entregado como PNG de ~5 MB.

## Antes de entregar/publicar: QUITAR la metadata de herramienta (regla, 2026-12-12)

Los videos montados con **ffmpeg + Remotion** salen con metadata que delata que son de herramienta:
`encoder=Lavf60.16.100`, `comment=Made with Remotion 4.0.488` y la **cadena de x264 dentro del bitstream**
(`x264 - core 165 … options: cabac=1 …`). Para TikTok eso es una señal de contenido automatizado.

**Limpieza (SIN recodificar — 0 pérdida de calidad)** — remux con el bitstream filter que borra los SEI y
`+bitexact` para que el muxer **no vuelva a escribir** el tag `encoder`:

```
ffmpeg -i master.mp4 -c copy \
  -map_metadata -1 -map_metadata:s -1 \
  -bsf:v filter_units=remove_types=6 \
  -fflags +bitexact -flags +bitexact \
  final_clean.mp4
```

- `-bsf:v filter_units=remove_types=6` → tira los NAL **SEI** (ahí va la cadena de x264).
- `-map_metadata -1` → borra los tags de formato/stream (`encoder`, `comment`).
- **`-fflags +bitexact` es la clave:** sin él, el muxer de mp4 **reescribe** `encoder=Lavf…` aunque hayas
  borrado el tag (por eso el primer intento seguía mostrándolo).
- Se conservan `major_brand`/`compatible_brands` y los `handler_name=VideoHandler/SoundHandler` (genéricos, no
  delatan herramienta).

**Verificación (obligatoria):**

```
ffprobe -v error -show_entries format_tags,stream_tags -of default=nw=1 final_clean.mp4
strings final_clean.mp4 | grep -iE "lavf|libav|ffmpeg|remotion|encoder|x264"
ffmpeg -v error -i final_clean.mp4 -f null -      # decodifica sin errores
```

Debe quedar **sin** `Lavf`/`Remotion`/`x264` y decodificar entero. **Aplica a TODO video que salga para
publicar** (da igual que sea un máster o una copia recomprimida). No aplica a lo que se registra en ttchop3
para uso interno, pero es más simple hacerlo siempre.

> **Lección (2026-12-12, caso 41B):** el primer video entregado del 41B salió con `Made with Remotion` y
> `Lavf60.16.100`; Arturo preguntó si me había asegurado de que no llevara metadata de herramienta y **no**.
> Corregido con el comando de arriba y reenviado.
