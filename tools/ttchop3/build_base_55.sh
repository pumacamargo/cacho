#!/bin/bash
# Corte base del caso 55: 4 tomas encadenadas a la voz aprobada (PumaVoice01 1.25x).
# Fronteras de voz (palabra por palabra): 2.58 / 4.29 / 9.71 -> fin 13.296 s.
# Cortes en rejilla de 30 fps: b1=77 b2=129 b3=291 voz=399 fin=441 cuadros (14.700 s).
# UN SOLO HOOK al inicio: clip 4, su mejor parte (1.4-3.97: levanta la correa sobre la cabeza y la muestra al frente).
set -e
cd /root/c55
C1=clips/20261217_224727modelando.mp4    # 31.3 s — con la correa puesta (todo el clip)
C3=clips/20261217_225212modelando.mp4    # 14.5 s — con la correa puesta
C4=clips/20261217_225247hook.mp4         # 6.9 s  — HOOK: levanta la correa sobre la cabeza y la muestra (1.4-3.97)
C7=clips/20261217_225659mostrando.mp4    # 25.9 s — la muestra puesta
ffmpeg -v error -y \
  -ss 1.4  -i "$C4" \
  -ss 5.0  -i "$C3" \
  -ss 17.0 -i "$C1" \
  -ss 20.2 -i "$C7" \
  -filter_complex "\
[0:v]trim=0:2.566667,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v0];\
[1:v]trim=0:1.733333,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v1];\
[2:v]trim=0:5.400000,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v2];\
[3:v]trim=0:5.000000,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v3];\
[v0][v1][v2][v3]concat=n=4:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart edit/v55_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v55_base.mp4
