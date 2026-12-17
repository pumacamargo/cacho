#!/usr/bin/env python3
# QA del montaje 33 C: cuadro medio de cada toma (debe verse el producto en las tomas 5-9).
import subprocess, os
from PIL import Image, ImageDraw
D='/root/work/33_pelapapas_C'; T=D+'/qa'; os.makedirs(T, exist_ok=True)
for f in os.listdir(T): os.remove(T+'/'+f)
cuts=[0,2.13333,4.83333,8.73333,13.2333,16.0667,18.3667,21.5667,22.6667,31.1]
mids=[(cuts[i]+cuts[i+1])/2 for i in range(9)]
for i,t in enumerate(mids):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.3f}','-i',f'{D}/base_C.mp4','-frames:v','1','-vf','scale=230:-1','-update','1',f'{T}/q{i+1}.png'])
ims=[Image.open(f'{T}/q{i+1}.png') for i in range(9)]
w,h=ims[0].size
cols=5; rows=2
sh=Image.new('RGB',(cols*w+(cols+1)*5, rows*(h+22)+5),(18,18,18)); dr=ImageDraw.Draw(sh)
for i,im in enumerate(ims):
    r,c=divmod(i,cols); x=5+c*(w+5); y=5+r*(h+22)
    sh.paste(im,(x,y+20)); dr.text((x+3,y+4), f'toma {i+1}  (t={mids[i]:.1f}s)', fill=(255,210,80))
sh.save(D+'/qa_montaje.jpg', quality=88); print('ok', sh.size, 'mids', [round(m,2) for m in mids])
