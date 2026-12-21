#!/bin/bash
# Corte base del caso 56 (guion del 7684 con error de niño): 5 tomas, una por línea de la voz v56_1.25.mp3 (17.58 s).
# Fronteras de voz (ASR por palabra del audio a 1.25x): 0 / 1.14 / 6.92 / 11.56 / 15.58 / 17.58 s.
# Material: los 7 clips de la grabación del caso 56 (mismos nombres y tamaños que el 55 en el NAS).
# Uso en vps-projects: cd /root/c56 && bash build_base_56.sh
set -e
cd /root/c56
C1=clips/20261217_224727modelando.mp4   # 31.3 s — de espaldas, con la correa puesta
C2=clips/20261217_225146explicando.mp4  # 19.7 s — ajusta la correa sobre el pecho
C3=clips/20261217_225212modelando.mp4   # 14.5 s — de pie de frente con la correa puesta
C4=clips/20261217_225247hook.mp4        # 6.9 s  — HOOK: levanta la correa y la muestra al frente (1.4 s)
C7=clips/20261217_225659mostrando.mp4   # 25.9 s — muestra la correa puesta
ffmpeg -v error -y \
  -ss 1.4  -i "$C4" \
  -ss 17.0 -i "$C1" \
  -ss 5.0  -i "$C3" \
  -ss 20.2 -i "$C7" \
  -ss 5.0  -i "$C2" \
  -filter_complex "\
[0:v]trim=0:1.14,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v0];\
[1:v]trim=0:5.78,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v1];\
[2:v]trim=0:4.64,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v2];\
[3:v]trim=0:4.02,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v3];\
[4:v]trim=0:2.00,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v4];\
[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart edit/v56_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v56_base.mp4
