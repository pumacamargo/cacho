---
title: Generar las imágenes de un carrusel de ttchop3 con IA
created: 2026-12-05
updated: 2026-12-05
type: runbook
tags: [runbook, api, imagenes, carrusel]
status: active
confidence: high
related: [ttchop3, ttchop3-plan, ttchop-carousel-creation, ttchop3-llenar-publicacion]
---

# Generar las imágenes de un carrusel de ttchop3 con IA

Cómo se generaron los 5 slides del carrusel «Energía femenina oscura» de **Totocha** con
**nano-banana-2** de kie.ai, usando las imágenes de identidad del canal y **la referencia como
plantilla**. Es la versión ttchop3 de [[ttchop-carousel-creation]]: allí el método era **generar
fondos sin texto y componer el texto localmente**; aquí se le pide a la IA **la imagen completa**.

## ⛔ Prerrequisito: leer las condiciones del canal EN VIVO (ttchop3)

Antes de generar, lee el doc `users/<uid>/channels/<cid>` ([[ttchop3-acceso-agentes]]) y obedece:

- **`imageTextMode`** decide el flujo. **`complete`** → cada lámina se genera **íntegra con el texto** (este documento) y **NO** se compone texto en local. **`background-only`** → fondo limpio + texto local ([[ttchop-carousel-creation]] flujo B).
- **`concept`** decide el CTA y el tono. **Totocha:** CTA **siempre** y el cierre pide **las dos acciones (seguir + like)**; español MX; nada religioso.
- Pasa `identity.assets` (logo/style/colors/typography) **frescos** como `image_input`, junto con la referencia/molde.

**Fallo 2026-12-09 (Totocha «C26 quererme»):** se generó solo un retrato y se compuso el texto en local (flujo `background-only`) y el CTA pedía solo «seguir» — violando `imageTextMode: complete` y las dos acciones. Causa: no se leyó ttchop3; los parámetros estaban solo en una nota de desmenuzado. **Leer ttchop3 primero.**

## ⛔ Los errores que NO hay que repetir

1. **No prohibir reutilizar las referencias.** El primer prompt decía *«use the reference images for
   style»* y nada más. La IA **usó la foto de la referencia como fondo** y solo le encimó el texto:
   no generó nada, **copió** la imagen ajena. Hay que decirlo **explícitamente** (ver el prompt de
   abajo: *do not reuse, crop, paste or trace*).
2. **No decir qué imagen es qué.** Cuando se mandan varias referencias juntas, cada una necesita
   **su papel en el prompt** (una es el layout, otras son el estilo). Si no, la IA mezcla.
3. **No decir qué paleta conservar.** La original de la referencia es **clara y beige**; la del canal
   es **oscura**. Sin la instrucción *«keep OUR palette, do not switch to the original's bright
   background»*, la IA se trae el fondo claro y se pierde el estilo del canal.
4. **Pedir el texto sin reglas de tipografía.** Salieron: una **palabra partida** entre renglones
   (`D` / `ominar`) y una **palabra repetida** (`alineada alineada`). Hay que prohibir las dos.
5. **Confiar en el precio del código.** `creditsPerImage: 8` en `pipeline/kieai.js` es el precio a
   **1K**. A **2K** cuesta **12**. Medir el saldo antes y después de cada corrida.
6. **Leer el documento del canal antes de que el usuario guarde.** Se leyó un estado intermedio y
   pareció que faltaban cosas. Confirmar con el usuario que ya guardó.
7. **Olvidar el CTA.** En carruseles el CTA es obligatorio (regla de Arturo). Aquí va en un **slide
   propio de cierre**, no pegado al último slide de contenido.
8. **No revisar que la lámina traiga una insignia o un número que NO pedimos.** En el carrusel de Totocha
   «5 señales de que necesitas descansar» (2026-12-12), la **lámina 3 salió con un «2 / 7» horneado
   dentro de la imagen**: el modelo copió el adorno de numeración del IMAGE 1 de referencia (la portada
   numerada del caso anterior) y lo puso él mismo, **con el número equivocado**. Como `numerar.py` añade
   después la suya, la lámina habría quedado con **dos insignias**. Hay que **buscar números e insignias
   en cada lámina revisada** (además de palabras partidas/repetidas) y **regenerar** la que los traiga:
   costó 12 créditos más. Alternativa si reaparece: usar como IMAGE 1 una lámina del caso anterior **sin
   numerar** (de `complete/`, no de `complete_num/`).
9. **No reusar `/root/gen_slide_<n>.json` entre casos.** El script v2 guardaba el JSON de reanudación en una
   ruta fija; al correr el slide 1 de un caso nuevo **leyó el JSON viejo de otro caso** y descargó su imagen
   (pareció que la generación había salido mal cuando era la de otro caso). Y si la descarga con `urllib` se
   cuelga y se mata el proceso, **se pierde la URL del taskId**. Fix: script **`gen_slide_ttchop3_v3.py`** —
   escribe el JSON **justo después de obtener la URL** (antes de descargar), descarga con **`curl`** y usa un
   **prefijo de reanudación por caso** (`RESUME_PREFIX`).
10. **Contenido propio: NO pasar como IMAGE 1 la portada del caso anterior.** El modelo **clona su escena** (el
   caso «paz», 2026-12-16, salió idéntico a «sanando» hasta que la portada se regeneró **sin IMAGE 1**, solo con
   la identidad del canal). En contenido propio la maqueta/tipografía ya viene en los assets de identidad.
11. **El `content-type` del objeto subido queda `application/octet-stream`** con el `paso1` multipart: se pasa a
   `image/png` con un `PATCH` de metadata (`…/storage/v1/b/<bucket>/o/<ruta>`, body `{"contentType":"image/png"}`)
   **sin tocar `downloadTokens`** (tocarlo rompe la URL). Sin esto la app/TikTok puede no mostrar la imagen
   aunque la URL responda 200.

## ✅ El procedimiento que funcionó

### 1. La API de kie.ai

```
POST https://api.kie.ai/api/v1/jobs/createTask
{
  "model": "nano-banana-2",
  "input": {
    "prompt": "...",
    "image_input": ["<url de la original>", "<url del canal>", ...],   // hasta 10
    "aspect_ratio": "3:4",
    "resolution": "2K",
    "output_format": "png"
  }
}
```

- Resultado con `GET /api/v1/jobs/recordInfo?taskId=…` → `data.state == success` →
  `resultJson.resultUrls[0]`. Tarda ~25-40 s.
- **Las URLs de resultado son temporales** (`tempfile.aiquickdraw.com`): descargarlas **enseguida**.
- **`image_input` acepta hasta 10 imágenes** — es lo que permite usar la identidad del canal.
- **3:4**, no 9:16: es el formato de la referencia y el que TikTok usa en carruseles.
- **2K = 12 créditos por imagen** (1K = 8).

### 2. Subir un archivo local (la referencia) para usarlo como URL

kie.ai tiene su propia subida, así **no se toca el Storage de Arturo**:

```
POST https://kieai.redpandaai.co/api/file-base64-upload
  { "base64Data": "data:image/jpeg;base64,…", "uploadPath": "images/totocha", "fileName": "x.jpg" }
  -> data.downloadUrl
```

Los archivos subidos ahí **se borran a las 24 h**: sirven para la generación, no para guardar.

### 3. El prompt (este es el que funcionó)

> You are given N attached images.
>
> **IMAGE 1 is the ORIGINAL carousel slide** we are recreating. Use it as the **LAYOUT** reference
> (where the text block sits, how much empty space there is) and as the **TYPOGRAPHY** reference:
> copy its typographic treatment for the WHOLE text block — the serif headline, the key phrase
> repeated in a **PINK ITALIC** serif, the thin pink underline, and the way the numbered items and
> their bullets are set. **Do NOT copy its photograph, background or subject.**
>
> **IMAGES 2 to N are OUR brand references**: the woman who is the face of our channel, and our
> colour palette (deep browns, black, warm golden light, dark and cinematic, low light).
>
> **Create a NEW, ORIGINAL PHOTOGRAPH** for the background — a new scene, new pose and new framing,
> clearly different from every attached image. **Do not reuse, crop, paste or trace any of them.**
> SUBJECT: the same woman as in our brand references, in dark elegant clothing, with her face and
> hands clear of the text block.
>
> **Keep OUR palette (dark, warm) — do not switch to the original's bright background.**
>
> The COMPLETE image must contain the text below, rendered correctly and legibly. Render it EXACTLY
> as written, with correct Spanish accents. Do not invent, translate, shorten or add text.
> **NEVER repeat a word.** Read your own rendering back and check that no word appears twice in a row.
> **NEVER break a word across two lines**: every word stays whole on its own line.
> **Do NOT draw any handle, username, watermark, logo or icon of any account.**
>
> The exact text to render, in Spanish, spelled exactly like this: «…»

Para el **slide de cierre** se agrega: *«This slide is ONLY the call to action: keep it short and let
it breathe, centred and fully legible»*.

### 4. Leer las referencias del canal **frescas**

Las imágenes de identidad viven en
`users/{uid}/channels/{cid}/identity/assets/{logo|colors|style|typography}` con su `downloadUrl`.
**Se leen en cada corrida**: si Arturo cambia una, la URL **cambia** (cada archivo sube con nombre
nuevo) y usar las viejas es generar con la referencia anterior.

### 5. Generar de a una y verificar con los ojos

- **Una primero**, enseñarla, y **solo con su aprobación** seguir con el resto. Cada imagen cuesta.
- Guardar el resultado en un **JSON de reanudación** (`{n, url}`): si la corrida se cae, **no se
  vuelve a pagar** lo ya hecho. (Una corrida murió por `ECONNRESET` y la reanudación salvó un slide.)
- **Reintentos** con espera creciente en cada llamada: la red de kie se corta.
- **Revisar cada slide con los ojos**: texto completo, sin palabras partidas ni repetidas, la
  tipografía pedida, la paleta propia, y **sin marcas de agua**.

### 6. Dónde quedan en ttchop3

- **Módulo 12** («Imágenes») es donde **van las imágenes generadas**. Su **entrada** son el script y
  las referencias del canal (`imageTextMode`, `imageModel`); su **salida** es **`path`** («Images
  path»), igual que el módulo 2. Confirmado por Arturo (2026-12-05): *«las imágenes van en el
  módulo 12»*.
- Las imágenes se suben a
  `users/{uid}/channels/{cid}/publications/{pid}/media/…` **después** de tener el id de la
  publicación (si no, caen en `nuevo/`). Ver [[ttchop3-llenar-publicacion]].
- El documento se escribe **con el código de la app** (`moduleAction`), que valida y **truena** si la
  forma está mal — eso es bueno.

## Costos reales medidos (2026-12-05)

| Concepto | Créditos |
|---|---|
| Prueba en 9:16 (formato equivocado) | 12 |
| Slide regenerado por el prompt corregido | 12 |
| Carrusel de 4 slides | 48 |
| Slide 5 (cierre con CTA) | 12 |
| **Total de la sesión** | **~96** |

Saldo: empezó en 179.75 y terminó en 1023.75 (Arturo recargó en medio).

## Pendiente

- **El slide 3** conserva la palabra repetida (*«alineada alineada»*). Arturo decidió **dejarlo así**.
- **Los 5 slides YA ESTÁN en el Storage de ttchop3** (2026-12-05) y el **módulo 12 quedó en
  `complete`** con los 5 archivos. Ruta:
  `users/{uid}/channels/{cid}/publications/SA0O17MKD3Q2TSE53C/images/slide01.png` … `slide05.png`.
  Copia local en `/root/comparativa/final/`. Las URLs se comprobaron **sin autenticación** (como las
  ve el celular): 200, `image/png`, tamaño exacto y PNG válido en las 5.
- Queda del carrusel: **módulo 14** (el post: texto y hashtags) y **15** (publicación, que hace
  Arturo a mano). El **13** no aplica: en un carrusel las imágenes **son** el media.
- **Defecto de ttchop3 detectado**: guardar la **identidad** del canal **borra los otros campos** del
  canal (`imageTextMode`, `imageModel`, `videoModel`). El formulario parece guardar el documento
  completo en vez de solo la identidad. Hay que pasárselo al Developer.

## Regla: las carpetas de trabajo se nombran por CANAL, no por tema

Arturo lo corrigió en vivo (2026-12-05): la descripción del carrusel de **Totocha** quedó guardada
dentro de `/root/guiones/alfombra-irodori-falso/`, que es la carpeta del guion de la **alfombra
IroDori** — y esa alfombra es de **Hamaca Shop**. *«lo guardaste en alfombra? estas mezclando
canales?»*

Los datos de una cuenta **no se mezclan** con los de otra (regla permanente). Al guardar material de
un canal, la carpeta se nombra por **el canal y el caso**, no por el tema ni por la primera cosa que
se trabajó ahí. Si ya existe una carpeta del canal, el material va adentro; si no, se crea con el
nombre del canal.
