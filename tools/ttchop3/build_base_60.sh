#!/bin/bash
# Caso 60 · rasuradora (Enchenal, 1733606417301014304) · SIN REFERENCIA. Hook = r1 cuadros 20–80 (61 cuadros, Arturo 2026-12-22), voz desde el cuadro 0.
# Resto: r2 0.5 s/4.5 s · r3 0.5 s/4.0 s · r4 1.0 s/4.4 s (ningún segmento repetido). Voz v60_1.25.mp3 (14.94 s).
# Uso en vps-projects: cd /root/c60 && bash build_base_60.sh
set -e
cd /root/c60
mkdir -p edit
ARGS=(-i raw/r1.mp4)
FC="[0:v]select=between(n\,20\,80),setpts=N/30/TB,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p[v0];"
LAST="[v0]"
TOMAS=( "2 0.5 4.5" "3 0.5 4.0" "4 1.0 4.4" )
for i in "${!TOMAS[@]}"; do
  read c ss d <<< "${TOMAS[$i]}"
  n=$((i+1))
  ARGS+=( -ss "$ss" -i "raw/r${c}.mp4" )
  FC+="[$n:v]trim=0:${d},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p[v$n];"
  LAST+="[v$n]"
done
N=$(( ${#TOMAS[@]} + 1 ))
FC+="${LAST}concat=n=${N}:v=1:a=0[out]"
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "$FC" -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -an -movflags +faststart edit/v60_base.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v60_base.mp4
