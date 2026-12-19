#!/usr/bin/env python3
# Tarjetas del producto C: recortes 1:1 de las imagenes de la ficha (sin banner de precio).
from PIL import Image
D = '/root/work/42_rasuradora_C/imgs'
cro = [('c9_7', (240, 240, 740, 740), '42c_img_1'),   # mano con el producto (maleta)
       ('c9_6', (120, 170, 620, 670), '42c_img_2'),   # producto en el coche
       ('c9_3', (455, 85, 755, 385), '42c_img_3')]    # cabezal (長い毛用ヘッド)
for src, box, name in cro:
    im = Image.open(f'/tmp/{src}.webp').convert('RGB').crop(box).resize((600, 600), Image.LANCZOS)
    im.save(f'{D}/{name}.png')
    print(name, im.size)
