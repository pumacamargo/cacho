#!/bin/sh
# Responde en lote los comentarios listados en un TSV (autor<TAB>texto) y al final
# devuelve el teclado de Samsung al telefono.
# Uso:  reply_batch.sh <serial_adb> <archivo.tsv>
# Nota: el `</dev/null` en la llamada interior es obligatorio: sin el, el script de
# dentro se come el stdin del bucle y solo se responde la primera linea.
S="${1:?serial adb, p.ej. RFGL42NBSHB}"
SPEC="${2:?archivo TSV autor<TAB>texto}"

while IFS="$(printf '\t')" read -r author text; do
  [ -z "$author" ] && continue
  echo "=== [$author]"
  sh "$(dirname "$0")/reply_one.sh" "$S" "$author" "$text" < /dev/null
  sleep 4
done < "$SPEC"

echo "== regresando el teclado de Samsung"
adb -s "$S" shell ime set com.samsung.android.honeyboard/.service.HoneyBoardService >/dev/null 2>&1
adb -s "$S" shell settings get secure default_input_method
echo "== listo"
