---
title: Video traducción (grabación propia doblada, 2 o más voces)
created: 2026-12-15
updated: 2026-12-15
type: runbook
tags: [runbook, video, tipo, traduccion, ttchop3]
status: active
confidence: high
related: [ttchop-video-paths, traduccion-video-pumasvoice-sincronizada, estandar-thumbnail-video, recrear-video-creadores-edits, ttchop3-video-input-y-desmenuzado]
---

> **Vía / punto de entrada:** [[ttchop-video-paths]] — cuál de las vías usar y qué comparten.

# Video traducción

**Definición (Arturo, 2026-12-15):** un **video traducción** es un video que **él grabó hablando** (un skit suyo,
normalmente de un solo plano y con dos personajes) y que se entrega con la **voz doblada al idioma del canal**, línea
por línea, **encajada en la ventana de habla medida de su propio audio original**. El acting ya está en la toma: no se
remonta el video ni se imita a nadie.

**Cómo se reconoce:** el insumo es una grabación propia (una o varias tomas completas, con o sin claqueta), hay
**diálogo hablado por dos personajes**, y el producto entra como afirmación dentro de ese diálogo. Puede llevar **una
voz por personaje** (p. ej. `PumaVoice01` para el hombre y `Momoko's Voice01` para la mujer).

**Los nombres no cambian:** la publicación en ttchop3 se sigue llamando como la carpeta del NAS (`47`, `50`, `51`…), y
las variantes con letra (`49 A` / `49 B`). El tipo se marca **en el `theme` del módulo 8**, que empieza con
«VIDEO TRADUCCIÓN …», para que no se confunda al abrir el caso.

## Qué NO es (para no confundir tipos)

| Tipo | Insumo | Voz | Diferencia clave |
|---|---|---|---|
| **Video traducción** (esta página) | **su grabación hablada** (skit propio) | **doblaje por línea** en el idioma del canal, 1 voz por personaje | la ventana de cada línea sale del **audio suyo**, palabra por palabra; no se remonta |
| Video de producto (Producer / vía 1) | ficha de producto | guion nuevo + voz TTS | no hay grabación suya; el guion y el montaje salen del producto |
| Recreación de un creador (vía 3) | video de un creador + **sus grabaciones** siguiendo una **lista de shots** | suele ser una voz | imita los shots del creador; aquí el guion es el del creador |
| Traducir un video de narrador ([[traduccion-video-pumasvoice-sincronizada]]) | video ajeno de **una sola voz** | **una** pista que sustituye toda la narración | solo se alinean **inicio/fin** del habla, no cada frase |
| Carrusel / contenido propio | imágenes | — | no es video |

## La cadena en ttchop3 (módulos de esta vía)

`2` video de entrada (la grabación, con `url` apuntando a su propio archivo) → `4` desmenuzado (tomas + transcripción
ASR) → `6` producto (ficha del catálogo) → **`8` guion** (japonés de producción + `theme` con el tipo) → `9` voz (una
entrada por voz) → `11` rótulos (`caption-overlay`) → `12` portada → `13`/`14` montaje y post → `15` copy. Publica él.

## Reglas que aplican

- **Las ventanas salen del AUDIO, palabra por palabra** (`faster-whisper` con `word_timestamps=True`), **no** de los
  segmentos del ASR: un segmento puede abarcar dos frases con pausa en medio y el inicio adelantarse al hueco previo.
- **Sin silencios** (pedido suyo): cada línea arranca donde él arranca a hablar y se **estira hasta el arranque de la
  siguiente**; el hueco sobrante se rellena con **más información del producto**, no con aire.
- **Encaje con `atempo`** por línea a la ventana exacta (0.8–1.6; el canal usa 1.25–1.5 de normal). Frenar por debajo
  de ~0.9 suena mal: mejor alargar el texto.
- **El reparto hombre/mujer lo decide él.** No se deduce del video: actúa los dos personajes, así que su boca se mueve
  en las dos voces y la medida automática (oscuridad bajo las gafas) no discrimina. Se le pregunta ventana por ventana.
- **Sin precios ni porcentajes** en el texto cuando lo pide: el descuento se dice en genérico («un descuentazo»).
- **Rótulos:** uno por **línea del guion** (frase-clave de 4–10 caracteres), ventanas encadenadas desde la voz,
  píldora blanca estándar `centerY 505`; sin flecha si no hay gesto de señalar.
- **Portada:** cuadro del **video base** (no del render con rótulos), estándar [[estandar-thumbnail-video]]
  (`x=540`, centro `y=378`, 80 px, ≤2 líneas); si el último cuadro no deja limpia la banda del texto se elige otro
  cuadro tardío y se anota el segundo.
- **El audio aprobado no se recodifica al montar:** el remux va con `-c copy` y se demuestra con el **MD5** del audio
  (medido en el caso 50: idéntico antes y después de los rótulos).

## Pitfalls medidos (corrida del caso 50)

- **Ensamblado de la voz:** al usar `adelay`+`amix`, **no** metas una pista de silencio como entrada 0: los índices se
  desplazan uno y cada voz cae en la marca de la siguiente (dos voces empalmadas, la última no suena). Solo las líneas
  como entradas y `apad` para el inicio/final. Verifica ventana por ventana comparando la rebanada del máster contra el
  WAV de su línea (`max|dif| = 0`).
- **Ventanas cortas:** una interjección puede durar **0.64 s** (caso 50, línea de la mujer antes del cambio de voz):
  el texto tiene que medir lo que mide la ventana, o el `atempo` se dispara a 1.8 y suena atropellado.
- **El ASR no basta para los tiempos** y **la boca no basta para el reparto**: son dos medidas distintas y ninguna
  sustituye al oído de Arturo.

## Casos

- **47** (12 tomas, squishies) · **48** (3 tomas, mochila) · **49** (2 tomas → `49 A` / `49 B`, alfombra) ·
  **50** (1 toma, alfombra IroDori Plus — el caso documentado a fondo) · **51** (1 toma, objeto pequeño en bolsa).
  Todos en Hamaca Shop, canal japonés, con las mismas voces.
