#!/bin/bash
# 33 C — copia ligera para el chat (<50 MB) + QA visual del final.
set -e
cd /root/work/33_pelapapas_C/out
ffmpeg -v error -y -i 33C_final_clean.mp4 -c:v libx264 -b:v 9M -maxrate 12M -bufsize 16M -c:a copy -movflags +faststart 33C_chat.mp4
ls -la 33C_chat.mp4
python3 - <<'PY'
import subprocess, os
from PIL import Image, ImageDraw
D='/root/work/33_pelapapas_C/out'
T=D+'/qa'; os.makedirs(T, exist_ok=True)
for f in os.listdir(T): os.remove(T+'/'+f)
ts=[1,4,8,13,17,20,24,27,31.05]
for i,t in enumerate(ts):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t}','-i',D+'/33C_final_clean.mp4','-frames:v','1','-vf','scale=210:-1','-update','1',f'{T}/q{i}.png'])
fs=sorted(os.listdir(T))
ims=[Image.open(f'{T}/{f}') for f in fs]
w,h=ims[0].size; cols=5
sh=Image.new('RGB',(cols*w+(cols+1)*5, 2*(h+22)+5),(18,18,18)); dr=ImageDraw.Draw(sh)
for i,(im,t) in enumerate(zip(ims,ts)):
    r,c=divmod(i,cols); x=5+c*(w+5); y=5+r*(h+22)
    sh.paste(im,(x,y+20)); dr.text((x+3,y+4), f'{t}s', fill=(255,210,80))
sh.save(D+'/qa_final_33C.jpg', quality=88); print('qa ok', sh.size)
PY
