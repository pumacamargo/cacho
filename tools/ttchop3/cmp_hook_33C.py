#!/usr/bin/env python3
# Compara el cuadro medio de las tomas 1-4 del montaje A contra los clips, con los 2 juegos de arranques candidatos
# (recipe.json vs build.log), para saber cuáles se usaron de verdad.
import subprocess, os
from PIL import Image, ImageDraw
D='/root/work/33_pelapapas_C'; T=D+'/cmp'; os.makedirs(T, exist_ok=True)
for f in os.listdir(T): os.remove(T+'/'+f)

durs=[2.133,2.700,3.900,4.500]
refmid=[durs[0]/2, sum(durs[:1])+durs[1]/2, sum(durs[:2])+durs[2]/2, sum(durs[:3])+durs[3]/2]
receta=[1.1,0.3,0.2,0.3]
log   =[1.0,0.3,3.0,1.5]

def grab(src,t,out):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.3f}','-i',src,'-frames:v','1','-vf','scale=190:-1','-update','1',out])

rows=[]
for i,d in enumerate(durs[:4]):
    c=f'{D}/clips/0{i+1}.mp4'
    grab(f'{D}/refA.mp4', refmid[i], f'{T}/refA_s{i+1}.png')
    grab(c, receta[i]+d/2, f'{T}/rec_s{i+1}.png')
    grab(c, log[i]+d/2, f'{T}/log_s{i+1}.png')

def stack(names,label):
    ims=[Image.open(f'{T}/{n}.png') for n in names]
    w=ims[0].size[0]; h=ims[0].size[1]
    row=Image.new('RGB',(w*len(ims)+6*(len(ims)+1), h+22),(20,20,20)); dr=ImageDraw.Draw(row)
    dr.text((4,4), label, fill=(255,220,80))
    for k,im in enumerate(ims): row.paste(im,(6+k*(w+6),20))
    return row

r1=stack([f'refA_s{i+1}' for i in range(4)], 'REFERENCIA: montaje A (s1..s4)')
r2=stack([f'rec_s{i+1}' for i in range(4)], 'clips con arranques de recipe.json (1.1 / 0.3 / 0.2 / 0.3)')
r3=stack([f'log_s{i+1}' for i in range(4)], 'clips con arranques de build.log (1.0 / 0.3 / 3.0 / 1.5)')
W=max(r1.size[0],r2.size[0],r3.size[0]); H=r1.size[1]+r2.size[1]+r3.size[1]+20
sh=Image.new('RGB',(W,H),(12,12,12))
y=6
for r in (r1,r2,r3): sh.paste(r,(0,y)); y+=r.size[1]+6
sh.save(f'{D}/cmp_hook.jpg', quality=90); print('ok', sh.size)
