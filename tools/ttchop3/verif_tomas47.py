#!/usr/bin/env python3
# Tira de verificación: un cuadro de cada ventana elegida para las 11 tomas del caso 47.
import subprocess, os
from PIL import Image, ImageDraw, ImageFont

M = '/root/caso47/media'
# (n, clip, inicio, duración de la línea)
TOMAS = [
    (1, '01', 6.0, 3.00), (2, '01', 18.0, 3.72), (3, '02', 3.0, 2.02), (4, '05', 1.5, 2.12),
    (5, '06', 1.5, 1.44), (6, '04', 2.5, 1.86), (7, '07', 1.5, 1.86), (8, '10', 1.0, 2.74),
    (9, '11', 2.0, 2.62), (10, '03', 4.0, 2.94), (11, '12', 26.0, 2.09),
]
def clip(n):
    for f in sorted(os.listdir(M)):
        if f.startswith(n + '_'):
            return os.path.join(M, f)
    raise SystemExit('falta clip ' + n)

F = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
f = ImageFont.truetype(F, 22)
H = 300
tiles = []
for n, c, st, d in TOMAS:
    p = clip(c)
    for k, t in enumerate([st + 0.2, st + d / 2, st + d - 0.2]):
        tmp = f"/root/caso47/chk_{n}_{k}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", p, "-frames:v", "1", "-vf", f"scale={H}:-2", tmp], check=True)
        tiles.append((n, k, Image.open(tmp).convert("RGB").resize((round(Image.open(tmp).width * H / Image.open(tmp).height), H), Image.LANCZOS)))

PAD = 5
cols = 3
W = (H * 720 // 1280) * cols + PAD * (cols + 1) + 260
rows = (len(tiles) + cols - 1) // cols
c = Image.new("RGB", (W, (H + PAD) * rows + PAD), (16, 16, 18)); dr = ImageDraw.Draw(c)
y = PAD
for i in range(rows):
    x = 260
    rowt = tiles[i * cols:(i + 1) * cols]
    dr.text((8, y + H // 2 - 12), f"toma {rowt[0][0]}", font=f, fill=(255, 232, 120))
    for n, k, im in rowt:
        c.paste(im, (x, y)); x += im.width + PAD
    y += H + PAD
dest = "/root/caso47/verif_tomas.jpg"
c.save(dest, "JPEG", quality=88)
print(dest, c.size, os.path.getsize(dest))
