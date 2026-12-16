#!/bin/bash
# Corte base del caso 7684309639982337301: 5 tomas = ventanas de las 3 grabaciones,
# encadenadas a las líneas de la voz aprobada (PumaVoice01, 1.25×).
# Líneas de voz (silencias): 0.000 / 2.054 / 8.462 / 14.113 / 19.277 → audio 21.11 s.
# Tomas (encadenadas): 1=2.054 · 2=6.408 · 3=5.651 · 4=5.164 · 5=3.223 (total 22.5 s)
set -e
cd /root/fix49ref
C1=20261214_224125.mp4   # grab 01 (26.0 s) — gira/muestra correas
C2=20261214_224157.mp4   # grab 02 (15.3 s) — frontal, se toca el pecho
C3=20261214_224221.mp4   # grab 03 (11.6 s) — levanta el corrector
ffmpeg -v error -y \
  -ss 0.8  -i "$C3" \
  -ss 6.0  -i "$C1" \
  -ss 1.0  -i "$C2" \
  -ss 14.0 -i "$C1" \
  -ss 12.0 -i "$C2" \
  -filter_complex "\
[0:v]trim=0:2.054,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v0];\
[1:v]trim=0:6.408,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v1];\
[2:v]trim=0:5.651,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v2];\
[3:v]trim=0:5.164,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v3];\
[4:v]trim=0:3.223,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v4];\
[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart edit/v7684_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v7684_base.mp4
