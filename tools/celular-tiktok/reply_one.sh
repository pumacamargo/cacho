#!/bin/sh
# Responde UN comentario de TikTok desde el celular (VPS -> Pi 5 -> adb).
# Uso:  reply_one.sh <serial_adb> <fragmento_del_autor> <texto_de_la_respuesta>
# Deja el teclado helper activo: al terminar el lote, regresar el de Samsung
# (reply_sweep.py / reply_batch.sh lo hacen). SKIP_IME=1 hace que no vuelva a
# poner el IME (para el lote, que lo pone una sola vez). Detalle y pitfalls:
# operations/creator-search-insights-acceso.md  §Responder comentarios
S="${1:?serial adb, p.ej. RFGL42NBSHB}"
AUTHOR="${2:?fragmento del autor del comentario}"
TXT="${3:?texto de la respuesta}"

# 1) El teclado helper se activa ANTES de abrir el cuadro: cambiarlo despues lo cierra.
#    En un lote, reply_sweep.py ya lo puso UNA vez y llama con SKIP_IME=1.
if [ "${SKIP_IME:-0}" != "1" ]; then
  adb -s "$S" shell ime set com.android.adbkeyboard/.AdbIME >/dev/null 2>&1
  sleep 2
fi

# 2) Localiza la fila del autor (modo "y") o el boton Reply (modo "btn"). El clickeable
#    es un Button con content-desc="@<id>"; se empareja con la fila por cercania vertical.
locate() {
  adb -s "$S" shell uiautomator dump /sdcard/q.xml >/dev/null 2>&1
  adb -s "$S" shell cat /sdcard/q.xml 2>/dev/null | tr '<' '\n' > /tmp/q.txt
  python3 - "$AUTHOR" "$1" <<'PY'
import re, sys
author, mode = sys.argv[1], sys.argv[2]
rows = []
for line in open('/tmp/q.txt', encoding='utf-8', errors='replace'):
    b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', line)
    if not b:
        continue
    t = re.search(r'text="([^"]*)"', line)
    c = re.search(r'content-desc="([^"]*)"', line)
    rows.append(((t.group(1) if t else ''), (c.group(1) if c else ''),
                 int(b.group(1)), int(b.group(2)), int(b.group(3)), int(b.group(4))))
# solo filas de comentario reales (no los avisos "commented on your post")
ys = [r[3] for r in rows if author in r[0] and 'commented:' in r[0]]
if mode == 'y':
    print(min(ys) if ys else '')
    sys.exit()
if not ys:
    print('NOFOUND'); sys.exit()
y = min(ys)
cands = [r for r in rows if re.match(r'^@\d+$', r[1]) and 0 < r[3] - y < 220]
if not cands:
    print('NOBTN'); sys.exit()
c = min(cands, key=lambda r: r[3] - y)
print((c[2] + c[4]) // 2, (c[3] + c[5]) // 2)
PY
}

# 2a) ARREGLO: si la fila queda pegada al borde inferior (y > ~1150) su boton Reply
#     esta fuera de pantalla -> NOBTN. Subirla un poco antes de tocar el boton.
Y=$(locate y)
if [ -z "$Y" ]; then echo "NOFOUND [$AUTHOR]"; exit 0; fi
if [ "$Y" -gt 1150 ]; then
  echo "fila de [$AUTHOR] al borde inferior (y=$Y): subiendo"
  adb -s "$S" shell input swipe 360 1300 360 900 400
  sleep 1.5
fi

PT=$(locate btn)
echo "boton Reply de [$AUTHOR]: $PT"
case "$PT" in NOFOUND|NOBTN) echo "SKIP: no ubique la fila/boton de [$AUTHOR]"; exit 0;; esac
set -- $PT
adb -s "$S" shell input tap "$1" "$2"
sleep 5

# 3) Tocar dentro del campo y escribir. ADB_INPUT_TEXT NO inserta en este campo;
#    ADB_INPUT_B64 (base64) entra perfecto, emoji incluido.
adb -s "$S" shell input tap 403 760
sleep 3
B64=$(printf '%s' "$TXT" | base64 -w0)
adb -s "$S" shell am broadcast -a ADB_INPUT_B64 --es msg "$B64" >/dev/null 2>&1
sleep 4

# 4) Confirmar el texto EN EL CAMPO antes de enviar; si no coincide, no se envia.
adb -s "$S" shell uiautomator dump /sdcard/q2.xml >/dev/null 2>&1
FIELD=$(adb -s "$S" shell cat /sdcard/q2.xml 2>/dev/null | tr '<' '\n' | grep 'EditText' | grep -o 'text="[^"]*"' | head -1)
echo "campo: $FIELD"
HEAD=$(printf '%s' "$TXT" | cut -c1-9)
case "$FIELD" in
  *"$HEAD"*)
    adb -s "$S" shell input tap 648 882      # Send (Button content-desc="@2131823538")
    sleep 6
    echo "ENVIADO [$AUTHOR]" ;;
  *)
    echo "NO ENVIADO: el campo no tiene el texto esperado [$AUTHOR]" ;;
esac
