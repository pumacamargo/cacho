#!/usr/bin/env python3
# 1) voz_C.mp3 con atempo a la duracion del montaje; 2) 3 tarjetas (productImages) del producto C.
import json, os, subprocess, urllib.request
from PIL import Image

D = '/root/work/42_rasuradora_C'
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
dec = lambda v: v.get('stringValue') if 'stringValue' in v else int(v['integerValue']) if 'integerValue' in v else [dec(x) for x in v.get('arrayValue', {}).get('values', [])] if 'arrayValue' in v else {k: dec(x) for k, x in v.get('mapValue', {}).get('fields', {}).items()} if 'mapValue' in v else None

# --- 1) voz
nat = 39.810612
objetivo = 36.206
atempo = nat / objetivo
out = f'{D}/voz_C.mp3'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/voz_continua_C.mp3',
                '-filter:a', f'atempo={atempo:.5f},apad=whole_dur={objetivo + 0.3:.3f}', '-t', f'{objetivo + 0.3:.3f}', out], check=True)
dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip()
print(f'voz_C.mp3 atempo={atempo:.5f} -> {dur} s (natural {nat} s)')

# --- 2) tarjetas
api = ('https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/'
       'users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/products?pageSize=200')
r = json.load(urllib.request.urlopen(urllib.request.Request(api, headers={'Authorization': 'Bearer ' + tok})))
ficha = None
for d in r.get('documents', []):
    if d['name'].endswith('p_1735290027543529248'):
        ficha = {k: dec(v) for k, v in d['fields'].items()}
imgs = [u for u in (ficha.get('images') or []) if '800:800' in u]
if len(imgs) < 3:
    imgs = ([ficha.get('image')] + imgs)[:3]
print('imagenes elegidas:', len(imgs))
os.makedirs(f'{D}/imgs', exist_ok=True)
for i, u in enumerate(imgs[:3], 1):
    raw = f'{D}/imgs/c_{i}.webp'
    urllib.request.urlretrieve(u, raw)
    im = Image.open(raw).convert('RGB')
    # recorte cuadrado centrado -> 600x600 PNG
    w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2)).resize((600, 600), Image.LANCZOS)
    png = f'{D}/imgs/42c_img_{i}.png'
    im.save(png)
    print(png, im.size, os.path.getsize(png))
