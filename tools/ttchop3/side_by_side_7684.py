#!/usr/bin/env python3
"""Compone el side-by-side del módulo 7: por cada relación (toma de la referencia | frames de la grabación).
Uso: side_by_side_7684.py   (requiere los jpg ya extraídos en /root/fix49ref/frames)"""
import os, glob
from PIL import Image, ImageDraw, ImageFont

D = '/root/fix49ref/frames'
SANS = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
H = 420                                   # alto de cada miniatura
PAD, LBL = 10, 54

filas = [
    ('TOMA 2 · de perfil/espaldas: gira y muestra las correas', 'GRABACIÓN 01 · 20261214_224125.mp4 (26 s)',
     ['ref2.jpg'], ['g1_2.jpg', 'g1_8.jpg', 'g1_11.jpg', 'g1_23.jpg']),
    ('TOMA 3 · de frente: se toca la máscara y el pecho', 'GRABACIÓN 02 · 20261214_224157.mp4 (15.3 s)',
     ['ref3.jpg'], ['g2_1.jpg', 'g2_4.jpg', 'g2_8.jpg', 'g2_12.jpg']),
    ('TOMA 1 · abre levantando el corrector hacia cámara', 'GRABACIÓN 03 · 20261214_224221.mp4 (11.6 s)',
     ['ref1.jpg'], ['g3_1.jpg', 'g3_4.jpg', 'g3_8.jpg', 'g3_10.jpg']),
]

def th(p):
    im = Image.open(os.path.join(D, p)).convert('RGB')
    return im.resize((round(im.width * H / im.height), H), Image.LANCZOS)

f = ImageFont.truetype(SANS, 26); f2 = ImageFont.truetype(SANS, 22)
comp = [th(p) for _, _, refs, gr in filas for p in refs + gr]
maxw = max((sum(x.width for x in r) + PAD * (len(r) + 1)) for r in
           [[th(p) for p in refs + gr] for _, _, refs, gr in filas])
W = maxw
Hrow = LBL * 2 + H + PAD * 3
Wt, Ht = W, Hrow * len(filas) + PAD
canvas = Image.new('RGB', (Wt, Ht), (18, 18, 20))
d = ImageDraw.Draw(canvas)
y = PAD
for (toma, grab, refs, gr) in filas:
    d.text((PAD + 4, y + 6), toma, font=f, fill=(255, 235, 120))
    d.text((PAD + 4, y + 6 + 30), grab, font=f2, fill=(180, 220, 255))
    yy = y + LBL * 2
    x = PAD
    for i, p in enumerate(refs + gr):
        im = th(p)
        canvas.paste(im, (x, yy))
        if i == len(refs) - 1:
            d.line([(x + im.width + PAD // 2, yy), (x + im.width + PAD // 2, yy + H)], fill=(255, 235, 120), width=4)
        x += im.width + PAD
    y += Hrow
out = '/root/fix49ref/side_by_side_7684.jpg'
canvas.save(out, 'JPEG', quality=90, optimize=True)
print(out, canvas.size, os.path.getsize(out))
