# Celular de TikTok — scripts

Scripts para operar el TikTok del celular (Samsung SC-53F, adb `RFGL42NBSHB`) desde el VPS, pasando por
el Pi 5 y adb. Contexto, coordenadas y pitfalls: `operations/creator-search-insights-acceso.md`.

- `reply_one.sh <serial> <fragmento_del_autor> <texto>` — responde **un** comentario.
- `reply_batch.sh <serial> <archivo.tsv>` — responde en lote (`autor<TAB>texto`) y al final devuelve el
  teclado de Samsung al teléfono.

Requisitos: teléfono conectado por USB al Pi, desbloqueado, con Depuración por USB; el teclado helper
**ADB Keyboard** instalado. Los scripts se ejecutan **en el Pi** (ahí está adb), por ejemplo:

```bash
scp reply_one.sh reply_batch.sh replies.tsv root@100.117.79.114:/root/
ssh root@100.117.79.114 'sh /root/reply_batch.sh RFGL42NBSHB /root/replies.tsv'
```

Cada respuesta se lee del campo (`EditText`) **antes** de enviarse: si el texto no coincide, no se envía.

Verificado el 2026-12-06 con los 6 comentarios pendientes de @hamaca.azul.
