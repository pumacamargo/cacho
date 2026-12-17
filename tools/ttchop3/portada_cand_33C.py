#!/usr/bin/env python3
# Candidatos de cuadro para la portada de la 33 C (escala/recorte idénticos al montaje).
import subprocess, os
from PIL import Image, ImageDraw
D='/root/work/33_pelapapas_C'; T=D+'/cand_port'; os.makedirs(T, exist_ok=True)
for f in os.listdir(T): os.remove(T+'/'+f)
cands=[('09C',3.0),('09C',4.0),('09C',5.0),('09C',6.0),('09C',7.0),
       ('05C',2.0),('05C',3.0),('05C',4.0),('07C',4.0),('07C',5.0),('07C',6.0),('08C',5.0)]
for i,(c,t) in enumerate(cands):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t}','-i',f'{D}/clips/{c}.mp4','-frames:v','1',
      '-vf','scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920','-update','1',f'{T}/c{i:02d}_{c}_{t}.png'])
fs=sorted(os.listdir(T))
tw=210; ims=[Image.open(f'{T}/{f}').resize((tw,int(tw*1920/1080))) for f in fs]
h=ims[0].size[1]; cols=6; rows=2
sh=Image.new('RGB',(cols*tw+(cols+1)*5, rows*(h+22)+5),(18,18,18)); dr=ImageDraw.Draw(sh)
for i,(f,im) in enumerate(zip(fs,ims)):
    r,c=divmod(i,cols); x=5+c*(tw+5); y=5+r*(h+22)
    sh.paste(im,(x,y+20)); dr.text((x+3,y+4), f[:-4], fill=(255,210,80))
sh.save(D+'/port_cand.jpg', quality=88); print('ok', sh.size, fs)
