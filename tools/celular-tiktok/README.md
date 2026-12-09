# Celular de TikTok — scripts (adb)

Herramientas para operar el TikTok del celular (Samsung SC-53F, adb `RFGL42NBSHB`, 720×1600)
desde el VPS, pasando por el Pi 5 y adb. Contexto, coordenadas y pitfalls:
`operations/creator-search-insights-acceso.md` §«Responder comentarios» y §«Pitfalls al responder
en lote»; resumen operativo en el skill `ttchop-content-ops` → `references/celular-tiktok-adb.md`.

Cadena: **VPS → Pi 5 (`root@100.117.79.114`) → USB → Samsung SC-53F**. Los scripts se ejecutan
**en el Pi** (ahí está `adb`). Requisitos: teléfono **desbloqueado**, con **Depuración por USB** y
**cable de datos**; teclado helper **ADB Keyboard** instalado. Si `adb devices` no lo ve, es
cable/modo (no software): reportarlo y pedir a Arturo que lo conecte.

Vista de trabajo (abrila ANTES de correr los scripts; éstos no navegan):
**TikTok → Inbox → «Activity & new followers» → menú ▾ → Comments**.

## Las tres piezas

- **`list_comments.py <serial> [--pending]`** — *solo lectura.* Recorre la vista Comments de
  arriba abajo en pasos pequeños (verificando por `uiautomator dump`) y lista **una fila por
  comentario** con el **nombre EXACTO del autor tal cual sale en el dump** (emoji incluidos, p. ej.
  `🌸くるリコシェ🍒`, `ちえぴ`, `user699872929371`) y su estado:

  ```
  [PENDIENTE ] …    # el botón de la fila dice "Reply"       → sin responder
  [RESPONDIDO] …    # el botón de la fila dice "View reply"  → ya respondido
  ```

  `--pending` muestra solo los pendientes. Excluye los avisos de actividad
  («X commented on your post…»), que no son comentarios.

- **`reply_sweep.py <serial> <tsv autor<TAB>texto> [--dry-run] [--reply-one RUTA]`** — responde un
  TSV en lote:
  - sube al inicio de la lista y baja en pasos pequeños, verificando por dump;
  - **asegura que la fila no quede pegada al borde inferior** (si su `y` > ~1150, la sube y relee
    la pantalla): el botón Reply vive DEBAJO de la fila y si no quedaría fuera de pantalla → `NOBTN`;
  - responde reutilizando `reply_one.sh` (mismo directorio);
  - **ritmo humano**: pausas aleatorias (≈30-110 s, y una larga cada ~8), el IME helper se activa
    **una sola vez por lote** y al final **devuelve el teclado de Samsung**;
  - reporta por autor: **`ENVIADO`** / **`NO ENCONTRADO`** / **`NOBTN`**.
  - `--dry-run` **no toca la cuenta**: localiza la fila y muestra la fila + el botón Reply sin
    pulsarlo, sin escribir y sin cambiar el teclado.

- **`reply_one.sh <serial> <fragmento_del_autor> <texto>`** — responde **un** comentario (lo llama
  `reply_sweep.py`). Lee el texto del campo (`EditText`) **antes** de enviar; si no coincide, no
  envía. **Arreglo:** si la fila del autor queda pegada al borde inferior, la sube un poco antes de
  tocar el botón (antes provocaba `NOBTN`). Con `SKIP_IME=1` no vuelve a poner el IME (lo usa el
  lote, que lo pone una sola vez).

- **`reply_batch.sh <serial> <archivo.tsv>`** — versión en shell anterior; se conserva, pero para
  lotes usa **`reply_sweep.py`** (scroll-find robusto, fila subida del borde y ritmo humano).

## Flujo recomendado

1. Leer el estado real: `list_comments.py <serial>` (o `--pending` para solo lo pendiente).
2. Proponer **una respuesta breve y amable por comentario, en japonés con su traducción al español
   al lado** (Arturo revisa en español), sin duplicar los que ya están «View reply».
3. **Esperar el OK de Arturo** y armar el TSV `autor<TAB>texto` con los nombres EXACTOS del paso 1.
4. Probar sin enviar: `reply_sweep.py <serial> mi.tsv --dry-run` (muestra fila + botón).
5. Responder: `reply_sweep.py <serial> mi.tsv` (corre de fondo; decenas de minutos es lo esperado).
6. Verificar leyendo el botón de cada fila («View reply» = respondido), no solo el log.

## Cómo se corren (desde el VPS, por el Pi)

```bash
# copiar al Pi (una vez por cambio; el Pi tiene un dir de trabajo /root/celular-tiktok)
scp list_comments.py reply_sweep.py reply_one.sh root@100.117.79.114:/root/celular-tiktok/

# leer (seguro)
ssh root@100.117.79.114 'cd /root/celular-tiktok && python3 list_comments.py RFGL42NBSHB --pending'

# responder un lote (con el TSV ya copiado)
ssh root@100.117.79.114 'cd /root/celular-tiktok && python3 reply_sweep.py RFGL42NBSHB replies.tsv'
```

Cada respuesta se lee del campo (`EditText`) **antes** de enviarse: si el texto no coincide, no se envía.

Verificado el 2026-12-06 (`reply_one.sh`) y el 2026-12-09 (lote de 28 de @hamaca.azul); re-verificado
en frío con `list_comments.py` (35 comentarios, todos «View reply») y `reply_sweep.py --dry-run`
(5 autores localizados, fila del borde inferior subida, nada enviado).
