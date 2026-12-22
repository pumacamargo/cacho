#!/bin/bash
# Caso 57 · montaje final v3 (Arturo 2026-12-22): el SHOT 1 (r3, desde el seg. 2.0, 37 cuadros = 0 a 36) es el hook y arranca con la voz en el cuadro 0.
# Luego siguen las tomas de L2–L5 (r1, r3, r4, r5) sin el hook; la voz completa (v57_1.25.mp3, 19.38 s) corre sin retraso.
# Sin repetir shots: r3 solo aparece en el hook (2.0 s + 37 cuadros). L3 usa r2 (no r3).
# Duración: 37/30 + 6.38 + 4.70 + 4.90 + 2.18 = 19.39 s. Sin contador ni overlays de ayuda (eso era solo de revisión).
# Uso en vps-projects: cd /root/c57 && bash build_base_57_v3.sh
set -e
cd /root/c57
mkdir -p edit
# clip, inicio (s), duración (s) o frames (f)
ARGS=(); FC=""; LAST=""
ARGS+=( -ss 2.0 -i raw/r3.mp4 )
FC+="[0:v]trim=start_frame=0:end_frame=37,setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p[v0];"
LAST+="[v0]"
TOMAS=( "1 0.5 6.38" "2 0.5 4.70" "4 2.0 4.90" "5 0.5 2.18" )
for i in "${!TOMAS[@]}"; do
  read c ss d <<< "${TOMAS[$i]}"
  n=$((i+1))
  ARGS+=( -ss "$ss" -i "raw/r${c}.mp4" )
  FC+="[$n:v]trim=0:${d},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p[v$n];"
  LAST+="[v$n]"
done
N=$(( ${#TOMAS[@]} + 1 ))
FC+="${LAST}concat=n=${N}:v=1:a=0[out]"
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "$FC" -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -an -movflags +faststart edit/v57_v3_base.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v57_v3_base.mp4
