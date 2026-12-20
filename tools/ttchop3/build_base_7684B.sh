#!/bin/bash
# Variación B del caso 7684309639982337301 (corrector de postura):
# MISMO material y MISMAS ventanas de toma que el original, en orden nuevo: T1 · T4 · T2 · T3 · T5.
# Gancho (T1) y cierre (T5) intactos. Base del original: 676 cuadros · 22.533 s.
set -e
mkdir -p /root/7684B
cd /root/7684B
ln -sf /root/fix49ref/20261214_224125.mp4 C1.mp4   # grab 01 (26.0 s) — gira/muestra correas -> tomas 2 y 4
ln -sf /root/fix49ref/20261214_224157.mp4 C2.mp4   # grab 02 (15.3 s) — frontal, se toca el pecho -> tomas 3 y 5
ln -sf /root/fix49ref/20261214_224221.mp4 C3.mp4   # grab 03 (11.6 s) — levanta el corrector -> toma 1 (gancho)

# v0 = T1 (intacta, gancho)   : C3 @2.5  · 62 fr
# v1 = T4 (frente/puño)       : C1 @14.0 · 155 fr
# v2 = T2 (perfil/espaldas)   : C1 @6.0  · 192 fr
# v3 = T3 (frente/señala)     : C2 @1.0  · 170 fr
# v4 = T5 (cierre, intacta)   : C2 @12.0 · 97 fr
ffmpeg -v error -y \
  -ss 2.5  -i C3.mp4 \
  -ss 14.0 -i C1.mp4 \
  -ss 6.0  -i C1.mp4 \
  -ss 1.0  -i C2.mp4 \
  -ss 12.0 -i C2.mp4 \
  -filter_complex "\
[0:v]trim=0:2.054,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v0];\
[1:v]trim=0:5.164,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v1];\
[2:v]trim=0:6.408,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v2];\
[3:v]trim=0:5.651,setpts=PTS-STARTPTS,scale=1080:1920,fps=30,setsar=1[v3];\
[4:v]trim=0:3.223,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v4];\
[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart 7684B_base.mp4
echo "--- base nuevo ---"
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_read_frames -show_entries format=duration -of default=nw=1 7684B_base.mp4
