#!/usr/bin/env python3
# Tira de fotogramas por clip (etiqueta pintada SOBRE cada celda) para elegir inicios por contenido.
import subprocess, glob, os
from PIL import Image, ImageDraw, ImageFont
D = '/root/caso40B/clips'
OUT = '/root/caso40B/strips'
os.makedirs(OUT, exist_ok=True)
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception:
    F = ImageFont.load_default()

def dur(f):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                       capture_output=True, text=True).stdout.strip()
    return float(o)

for f in sorted(glob.glob(D + '/*.mp4')):
    d = dur(f)
    base = os.path.basename(f)[:-4]
    ts = [round(i * (d - 0.25) / 5, 2) for i in range(6)]
    cel = []
    for t in ts:
        p = f'/tmp/{base}_{t}.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', f, '-frames:v', '1',
                        '-vf', 'scale=240:-1', p], check=True)
        im = Image.open(p).convert('RGB')
        dr = ImageDraw.Draw(im)
        txt = f'{base[-6:]}  t={t}s'
        dr.rectangle([0, 0, 12 + 13 * len(txt), 30], fill=(0, 0, 0))
        dr.text((6, 4), txt, fill=(255, 255, 0), font=F)
        im.save(p)
        cel.append(p)
    ims = [Image.open(p) for p in cel]
    W = sum(i.width for i in ims) + 5 * (len(ims) - 1)
    H = max(i.height for i in ims)
    larga = f'{base}  ({d:.2f} s)'
    strip = Image.new('RGB', (W, H + 40), (25, 25, 25))
    x = 0
    for im in ims:
        strip.paste(im, (x, 40)); x += im.width + 5
    dr = ImageDraw.Draw(strip)
    dr.text((10, 8), larga, fill=(0, 255, 128), font=F)
    out = f'{OUT}/strip_{base}.png'
    strip.save(out)
    print(out, strip.size)
print('LISTO')
