#!/usr/bin/env python3
# Hoja de contactos por clip de la serie C (8 cuadros repartidos) para elegir el trim por contenido.
import subprocess, os, glob
from PIL import Image, ImageDraw
D='/root/work/33_pelapapas_C'
TMP=D+'/frames'; os.makedirs(TMP, exist_ok=True)
for f in glob.glob(TMP+'/*.png'): os.remove(f)

def dur(p):
    o=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration',
                      '-of','default=nw=1:nk=1',p],capture_output=True,text=True).stdout.split()
    return o

clips=['05C','06C','07C','08C','09C']
N=8; TW=170
rowsh={}; info={}
for c in clips:
    p=f'{D}/clips/{c}.mp4'
    w,h,du=dur(p); du=float(du)
    info[c]=f'{w}x{h} {du}s'
    ims=[]
    for k in range(N):
        t=du*(k+0.5)/N
        out=f'{TMP}/{c}_{k}.png'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',p,'-frames:v','1','-vf','scale=170:-1','-update','1',out])
        ims.append((round(t,1), out))
    rowsh[c]=ims

h0=Image.open(rowsh[clips[0]][0][1]).size[1]
W=(TW+6)*N+120; H=(h0+26)*len(clips)+10
sheet=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(sheet)
for r,c in enumerate(clips):
    y=10+r*(h0+26)
    d.text((6,y+h0//2), c, fill=(255,220,80))
    for k,(t,p) in enumerate(rowsh[c]):
        x=120+k*(TW+6)
        try: im=Image.open(p).resize((TW,h0))
        except Exception: im=Image.new('RGB',(TW,h0),(40,40,40))
        sheet.paste(im,(x,y)); d.text((x+3,y+h0+4), f'{t}s', fill=(160,160,160))
sheet.save(D+'/sheets_C.jpg', quality=88)
print('hoja:', sheet.size)
for c in clips: print(c, info[c])
