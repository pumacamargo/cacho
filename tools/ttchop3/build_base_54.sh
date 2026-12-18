#!/bin/bash
# Corte base del caso 54: 5 tomas encadenadas a las líneas de la voz aprobada (PumaVoice01 1.25x).
# Ventanas de voz (silencias -35dB/0.18): fronteras 1.548 / 7.370 / 12.765 / 17.903 -> fin 22.390 s.
# Cortes en rejilla de 30 fps: b1=46 b2=221 b3=383 b4=537 fin=714 cuadros (23.800 s).
set -e
cd /root/c54
C1=clips/20261217_225919.mp4   # 9.5 s  — producto cerca de la cara (1.0-5.0) + habla
C2=clips/20261217_225937.mp4   # 8.8 s  — levanta el producto a camara (2.0-4.0)
C3=clips/20261217_225956.mp4   # 32.5 s — primer plano del producto girando (0-16) + senala (~26)
ffmpeg -v error -y \
  -ss 2.0  -i "$C2" \
  -ss 0.0  -i "$C3" \
  -ss 8.0  -i "$C3" \
  -ss 0.5  -i "$C1" \
  -ss 26.0 -i "$C3" \
  -filter_complex "\
[0:v]trim=0:1.533333,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v0];\
[1:v]trim=0:5.833333,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v1];\
[2:v]trim=0:5.400000,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v2];\
[3:v]trim=0:5.133333,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v3];\
[4:v]trim=0:5.900000,setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v4];\
[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart edit/v54_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v54_base.mp4
