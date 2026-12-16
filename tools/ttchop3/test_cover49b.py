#!/usr/bin/env python3
"""Prueba la portada: compone el texto del endCard (KeinannMaruPOPjp 80px, contorno 6) sobre un
fotograma, con scrim, y guarda PNG 1080x1920. Uso: test_cover49b.py <frame.jpg> <out.png> "<l1>" "<l2>"
"""
import sys
from PIL import Image, ImageDraw, ImageFont
FONT = '/root/blanket-announcer-variation-v1/filmcraft/KeinannMaruPOPjp.ttf'
foto, out, l1, l2 = sys.argv[1:5]
W, H = 1080, 1920
im = Image.open(foto).convert('RGB')
if im.size != (W, H):
    im = im.resize((W, H), Image.LANCZOS)
# scrim
sc = Image.new('RGB', (W, H), (0, 0, 0))
im = Image.blend(im, sc, 0.28)
d = ImageDraw.Draw(im)
f = ImageFont.truetype(FONT, 80)
lines = [l1, l2]
CY = 378; LH = int(80 * 1.15)
y = CY - (LH * (len(lines) - 1)) // 2 - 40      # top of first line (bbox ~158 px alto)
for ln in lines:
    w = d.textlength(ln, font=f)
    x = (W - w) / 2 + 5
    for dx in range(-6, 7):
        for dy in range(-6, 7):
            if dx * dx + dy * dy <= 36:
                d.text((x + dx, y + dy), ln, font=f, fill=(16, 16, 16))
    d.text((x, y), ln, font=f, fill=(255, 255, 255))
    y += LH
im.save(out)
# medir bbox de píxeles casi blancos en y<600
px = im.load(); xs = []; ys = []
for yy in range(0, 600, 2):
    for xx in range(0, W, 2):
        r, g, b = px[xx, yy]
        if r > 230 and g > 230 and b > 230:
            xs.append(xx); ys.append(yy)
if xs:
    print(out, 'bbox x', min(xs), max(xs), 'y', min(ys), max(ys),
          '| centro', (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, '| alto', max(ys) - min(ys))
