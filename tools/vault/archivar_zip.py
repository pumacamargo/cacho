#!/usr/bin/env python3 -I
# Empaqueta una carpeta de proyecto en /root/archivo/AAAA-MM-DD_<proyecto>.zip (ZIP_STORED, zip64) y verifica.
# Uso: python3 -I archivar_zip.py <carpeta_absoluta> <nombre_proyecto>
import os, sys, zipfile, hashlib, datetime, json
src, name = sys.argv[1], sys.argv[2]
if not os.path.isdir(src):
    sys.exit(f"NO EXISTE: {src}")
out_dir = '/root/archivo'
os.makedirs(out_dir, exist_ok=True)
day = datetime.date.today().isoformat()
zpath = os.path.join(out_dir, f"{day}_{name}.zip")
n = 0
with zipfile.ZipFile(zpath, 'w', compression=zipfile.ZIP_STORED, allowZip64=True) as z:
    for root, dirs, files in os.walk(src):
        for f in files:
            full = os.path.join(root, f)
            arc = os.path.join(name, os.path.relpath(full, src))
            z.write(full, arc)
            n += 1
with zipfile.ZipFile(zpath) as z:
    bad = z.testzip()
    entries = len(z.infolist())
h = hashlib.sha256()
with open(zpath, 'rb') as fh:
    for chunk in iter(lambda: fh.read(1 << 20), b''):
        h.update(chunk)
print(json.dumps({"zip": zpath, "archivos_origen": n, "entradas_zip": entries, "testzip": bad or "OK",
                  "bytes": os.path.getsize(zpath), "sha256": h.hexdigest()}))
