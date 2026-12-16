#!/bin/bash
# Corte base del caso 47 (squishies): 11 tomas propias cortadas a las líneas de la voz aprobada
# (PumaVoice01 @1.25× = 26.41 s). Ventanas medidas por las palabras del ASR.
# L1..L11 → 3.00 3.72 2.02 2.12 1.44 1.86 1.86 2.74 2.62 2.94 2.09 (suma 26.41)
set -e
cd /root/caso47
declare -A C=( [1]=01 [2]=01 [3]=02 [4]=05 [5]=06 [6]=04 [7]=07 [8]=10 [9]=11 [10]=03 [11]=12 )
declare -A S=( [1]=6.0 [2]=18.0 [3]=3.0 [4]=1.5 [5]=1.5 [6]=2.5 [7]=1.5 [8]=1.0 [9]=2.0 [10]=4.0 [11]=26.0 )
declare -A D=( [1]=3.00 [2]=3.72 [3]=2.02 [4]=2.12 [5]=1.44 [6]=1.86 [7]=1.86 [8]=2.74 [9]=2.62 [10]=2.94 [11]=2.09 )
ARGS=(); FC=""; FClast=""
for i in $(seq 1 11); do
  f=$(ls media/${C[$i]}_*.mp4)
  ARGS+=(-ss "${S[$i]}" -i "$f")
  FC+="[$((i-1)):v]trim=0:${D[$i]},setpts=PTS-STARTPTS,scale=1080:1920,setsar=1,fps=30[v$((i-1))];"
done
for i in $(seq 0 10); do FClast+="[v$i]"; done
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "${FC}${FClast}concat=n=11:v=1:a=0[out]" \
  -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -movflags +faststart edit/v47_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -show_entries format=duration -of default=nw=1 edit/v47_base.mp4
