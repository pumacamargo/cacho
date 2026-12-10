# tiktok-driver — flujos de TikTok en el celular, desde el VPS

Un solo CLI que hace los flujos de la app de TikTok en el teléfono de Arturo y devuelve
**una línea** (o un JSON chico). Consolida lo que antes estaba disperso en scripts sueltos
del scratch del VPS (`getcode8.py`, `dorow.sh`, `dorow2.sh`, `findh.py`, `scanmanage.sh`,
`list_comments.py`, `reply_one.sh`, `reply_batch.sh`) + la receta de los skills
`tiktok-shop-affiliate` y `remote-computer-operations` (`references/android-adb-bridge.md`).

**Por qué existe.** Los flujos por adb se hacían a mano: cada `screencap`, `uiautomator dump`
y análisis de imagen metía KBs al contexto del agente, cientos de veces (el `terminal` era el
**54% del contexto** y 45% de esas llamadas eran SSH). Aquí se filtra **dentro** del script: el
agente sólo invoca y lee el resultado.

## Cadena y requisitos

```
vps-tools  --SSH/Tailscale-->  Pi 5 (pi@100.117.79.114)  --USB-->  Samsung SC-53F (adb RFGL42NBSHB)
```

- El `adb` vive en el **Pi**; el script corre en el **VPS** y entra por SSH.
- El teléfono debe estar **desbloqueado**, con **Depuración por USB** y **cable de datos**.
  Si el Pi no lo ve (`tiktok-driver devices` no devuelve la línea del teléfono), es cable o modo
  USB, no software: pedirle a Arturo que lo conecte (cable **de datos**, desbloqueado).
- Requiere `tesseract` (idiomas `eng` y `jpn`) en el VPS: `-l eng+jpn` (default). El OCR se corre
  **local**, no en el teléfono.

## Uso

```sh
tiktok-driver devices                      # ¿está el teléfono? (1 línea)
tiktok-driver list --days 3                # videos publicados: JSONL {date,title}
tiktok-driver code 1 --dry-run             # código de video de la fila N (dry: no toca ad autorización)
tiktok-driver post-url 1                   # URL canónica del post de la fila N de la cuadrícula
tiktok-driver accounts                     # cuentas con sesión (Switch account) — lectura
tiktok-driver switch hamaca.azul           # cambia de cuenta
tiktok-driver comments --pending           # comentarios pendientes de la vista Comments
tiktok-driver reply "<autor>" "<texto>"    # responde UN comentario (japonés/emoji por ADB_INPUT_B64)
```

Variables de entorno: `TIKTOK_PI_HOST` (default `pi@100.117.79.114`), `TIKTOK_SERIAL`
(default `RFGL42NBSHB`), `TIKTOK_OCR_LANG` (default `eng+jpn`).

### `list` (verificado en vivo)

Navega **Perfil → «TikTok Shop for Creator» → Videos (nav inferior) → Manage** y lee la lista de
videos publicados (fecha/hora exacta + título) recorriéndola con scrolls. Imprime **una línea JSON
por video** y un conteo por `stderr`. Ejemplo real (2026-12-10, hamaca.shop):

```
{"date": "2026-12-09 18:09", "title": "偽物に注意。AR グラスを買う前に見る 2 つ #.…"}
{"date": "2026-12-09 17:00", "title": "それ、偽物かも。全身用ボディシェーバーを .…"}
...
# 7 videos
```

### `code <fila>`

De la fila N (miniatura) al código de video, leyendo el portapapeles con la app **AdbClipboard**
(ya instalada). `--dry-run` hace todo menos encender `Ad authorization` (útil para probar la
navegación sin tocar el estado de la cuenta). Sin `--dry-run` genera/copia el código como el flujo
aprobado de Arturo.

La fila se ubica **por su FECHA** (no contando botones), y antes de abrirla se **confirma el
título** contra el de `list`; así es imposible devolver el código de otro video. La lista se sube
al tope primero y se recorre con el **scroll lento** (`scroll_list`, sin *fling*). Si el anclaje por
fecha falla queda un respaldo que cuenta botones «View details» con el mismo scroll lento.

Verificado en vivo (2026-12-10) contra el código registrado del video 2026-12-09 18:09 (AR グラス):

```
$ tiktok-driver code 1
# fila 1 anclada por FECHA: 2026-12-09 18:09 — に 偽物 注意 。AR グ ラス を 買う 前 に 見 る 2 つ #.…
CODE: #eVylws1tkGao7TOz62VGQmfVF3MHZ6QysMRGz6mXo5PF0xbWluQJLfhIeGr7+I0=
```

### `post-url <fila>` (verificado en vivo)

Devuelve la **URL canónica del propio post** de la fila N de la **cuadrícula del perfil**
(la cuadrícula es la de los videos publicados, más nuevo primero). Flujo verificado en la app:
**Perfil → icono de la cuadrícula → miniatura de la fila N → se abre el video → Share (riel
derecho) → «Copy link» → portapapeles con AdbClipboard → redirección a la URL canónica.**

```sh
$ tiktok-driver post-url 1
# cuadrícula: fila 1 -> toque (119,1038)
{"row": 1, "url": "https://www.tiktok.com/@hamaca.shop/video/7717601883342294292", "id": "7717601883342294292", "handle": "@hamaca.shop"}
```

- La **fila y las columnas se detectan en la captura** (bandas de contenido separadas por líneas
  blancas), no con coordenadas fijas: el encabezado del perfil cambia de alto según cargue la
  sección de Shop, así que la cuadrícula arranca a distinta `y` entre corridas.
- TikTok copia una URL **corta** (`vt.tiktok.com/...`); el driver sigue la redirección
  (`curl -L`) para sacar la canónica `https://www.tiktok.com/@<cuenta>/video/<id>`.
- El «Share» del riel se ubica **por OCR** (recorte escalado del riel): su `x`/`y` cambian entre
  videos. La hoja de Share trae «Copy link» como **primera** opción; se ubica por OCR.
- La hoja de Share dispara un **diálogo de contactos** («allow access to your contacts»): se cierra
  con **«Don't allow»** — **nunca** se concede. (Si el diálogo no aparece, no se toca nada.)

### `accounts` / `switch`

Lee la hoja **Switch account** (toca el nombre de la cuenta en la barra superior del perfil).
`accounts` es sólo lectura; `switch <handle>` toca el renglón de la cuenta destino y deja constancia
de en cuál quedó (confirmar el `@handle` en Profile).

## Pitfalls (medidos)

- **La barra inferior sólo existe en pantallas raíz.** Desde una vista híbrida (Creator Center,
  página de tienda) tocar `Profile` no hace nada; el driver **relanza la app** antes de navegar.
- **Vistas híbridas (`SparkActivity`): cero nodos a `uiautomator`.** El Creator Center sólo se
  lee **captura + OCR (hOCR) + toque por coordenadas**; por eso el driver usa `tesseract`.
- **Nunca volcar crudo a stdout:** capturas y dumps se filtran dentro del script.
- **El scroll de la lista va lento y corto (sin *fling*).** Un `input swipe` rápido (740 px / 500 ms ≈
  1480 px/s) dispara inercia: la lista avanza ~1180 px reales, **más que el alto visible**, y la fila que
  cae detrás del encabezado fijo se pierde (se medía 1 fila perdida por corrida). Por eso `list` usa
  `scroll_list()` (300 px / 700 ms → ~347 px reales): cada fila entra en ≥2 capturas. Si cambias el scroll,
  **vuelve a medir** que el avance real por paso sea < alto visible.
- **Captchas: avisar y parar** (no resolver). **Nunca tocar «Save login»** (cerrar con «Not now»).
- **El OCR del hOCR parte las frases y mete `lang=`.** `View details` llega como DOS palabras
  (`View`, `details`) y las palabras en inglés (todas las fechas `Dec 9, 2026, 6:09 PM`) llevan
  `lang='eng'` en el `title` del span. Por eso: (1) `BOUNDS_RE` tolera ese atributo, y (2) se busca
  `View\s*details` sobre los **renglones agrupados** (`ocr_lines`), nunca palabra por palabra. Buscar
  la frase en una sola palabra devolvía 0 coincidencias — la causa raíz del viejo «no localicé la fila N».
- **La fila de etiquetas del share sheet (`Ad settings`, `Delete`, …) sale desordenada** en el OCR
  (`Share Ad See ads Add to as settings Delete`); ubicar `Ad settings` emparejando `Ad` + `settings`
  en el mismo renglón, no buscando la frase.
- **La cuadrícula del perfil está detrás de un icono, no en el scroll.** En el perfil, el **primer
  icono de la fila** (≈`64,710`) abre la cuadrícula de videos; el scroll normal lleva al escaparate.
- **Las vistas híbridas de Shop atrapan el ATRÁS:** la página de campaña del Creator Center
  («video goals») no se cierra con BACK **ni relanzando**; se queda encima y todos los taps caen en
  ella. Se sale con **`am force-stop com.zhiliaoapp.musically`** y volviendo a abrir (por eso
  `post-url` relanza al inicio).
- **El riel de Share cambia de `x`/`y` entre videos** (≈614–650 en 720 de ancho, y la `y` depende
  del video): ubicarlo por OCR en la captura, no fijar coordenadas a ciegas.
- **El thumbnail se toca en el CENTRO de la miniatura**; entre filas no abre nada.
- Cambios en el dispositivo de Arturo (AdbClipboard, IME ayudante) se **restauran** al terminar.

## Nota sobre `tools/celular-tiktok/`

Aquellos scripts (`reply_one.sh`, `reply_batch.sh`, `list_comments.py`, `reply_sweep.py`) siguen en
el repo y son la lógica de la que se portaron `comments`/`reply` aquí. Este driver los **subsume**:
preferir `tiktok-driver` para trabajo nuevo.
