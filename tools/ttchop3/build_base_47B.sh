#!/bin/bash
# Variación B del caso 47 (squishies, grabación propia): MISMA voz (v47_1.25.mp3, 26.41 s) y mismas líneas;
# cambia el ORDEN DE TOMAS (qué toma cubre cada línea). Sin voz nueva → sin créditos.
# Mapeo línea → toma (inicio en la toma, duración = la de la línea):
#  L1 → 01 @1.0 (3.00 s) · L2 → 10 @1.0 (3.72) · L3 → 03 @1.0 (2.02) · L4 → 04 @1.0 (2.12)
#  L5 → 05 @1.0 (1.44) · L6 → 06 @1.0 (1.86) · L7 → 08 @1.0 (1.86) · L8 → 09 @1.0 (2.74)
#  L9 → 07 @1.0 (2.62) · L10 → 02 @1.0 (2.94) · L11 → 11 @1.0 (2.09, cuadro final = producto en la mano)
# Uso en vps-projects: cd /root/caso47 && bash build_base_47B.sh
set -e
cd /root/caso47
declare -A C=( [1]=01 [2]=10 [3]=03 [4]=04 [5]=05 [6]=06 [7]=08 [8]=09 [9]=07 [10]=02 [11]=11 )
declare -A D=( [1]=3.00 [2]=3.72 [3]=2.02 [4]=2.12 [5]=1.44 [6]=1.86 [7]=1.86 [8]=2.74 [9]=2.62 [10]=2.94 [11]=2.09 )
ARGS=(); FC=""; FClast=""
for i in $(seq 1 11); do
  f=$(ls media/${C[$i]}_*.mp4)
  ARGS+=( -ss 1.0 -i "$f" )
  FC+="[$((i-1)):v]trim=0:${D[$i]},setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v$((i-1))];"
  FClast+="[v$((i-1))]"
done
FC+="${FClast}concat=n=11:v=1:a=0[out]"
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "$FC" -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart edit/v47B_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v47B_base.mp4
