#!/usr/bin/env python3
# Previsualiza la portada (texto estándar y=378, 80px, blanco con contorno) sobre los candidatos.
from PIL import Image, ImageDraw, ImageFont
D='/root/work/33_pelapapas_C'
FONT='/root/30C/KeinannMaruPOPjp.ttf'
lines=['低刺激のネット刃','多機能シェーバー']
cands=['c00_09C_3.0.png','c02_09C_5.0.png','c11_08C_5.0.png']
f=ImageFont.truetype(FONT, 80)
outs=[]
for c in cands:
    im=Image.open(f'{D}/cand_port/{c}').convert('RGB')
    d=ImageDraw.Draw(im)
    hs=[d.textbbox((0,0),t,font=f,stroke_width=6) for t in lines]
    lh=int(80*1.15); total=lh*len(lines)
    y0=378-total//2
    for i,t in enumerate(lines):
        bb=hs[i]; w=bb[2]-bb[0]; x=540-w//2-bb[0]
        d.text((x, y0+i*lh-bb[1]), t, font=f, fill=(255,255,255), stroke_width=6, stroke_fill=(16,16,16))
    out=f'{D}/prev_{c}'
    im.save(out, quality=92); outs.append(out)
tw=330
ims=[Image.open(o).resize((tw,int(tw*1920/1080))) for o in outs]
sh=Image.new('RGB',(tw*len(ims)+6*(len(ims)+1), ims[0].size[1]+24),(15,15,15)); dr=ImageDraw.Draw(sh)
for i,(im,o) in enumerate(zip(ims,outs)):
    x=6+i*(tw+6); sh.paste(im,(x,20)); dr.text((x+3,4), o.split('/')[-1], fill=(255,210,80))
sh.save(D+'/prev_portada_C.jpg', quality=90); print('ok', sh.size)
