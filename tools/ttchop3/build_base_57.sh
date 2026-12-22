#!/bin/bash
# Montaje del caso 57 (pub UcIZlEW1tEAIPGsGO1zE, Hamaca Shop): 5 grabaciones propias (sin habla) cortadas a las ventanas de la voz v57 (1.25×, 19.38 s).
# Fronteras de la voz (ASR por palabra): 0 / 1.14 / 7.52 / 12.22 / 17.10 / 19.38 s.
# Tomas (v2, Arturo 2026-12-22: el HOOK es el shot 2 donde se quita el producto, va primero):
#   HOOK (Arturo 2026-12-22): r3 desde el segundo 2.0 hasta el 3.0 = se quita la correa y la avienta. La voz empieza en el segundo 1.0 del video (v57_delay.mp3).
#   Luego: L1 = r2 (shot 2, se quita la correa) · L2 = r1 (pose) · L3 = r3 (correa en la mano) · L4 = r4 @2.0 (sostiene la correa) · L5 = r5 (habla a cámara)
# Uso en vps-projects: cd /root/c57 && bash build_base_57.sh
set -e
cd /root/c57
mkdir -p clips edit
# clip, inicio (s), duración (s)
TOMAS=( "3 2.0 1.0" "2 0.5 1.14" "1 0.5 6.38" "3 0.3 4.70" "4 2.0 4.90" "5 0.5 2.18" )
ARGS=(); FC=""; LAST=""
for i in "${!TOMAS[@]}"; do
  read c ss d <<< "${TOMAS[$i]}"
  ARGS+=( -ss "$ss" -i "raw/r${c}.mp4" )
  FC+="[$i:v]trim=0:${d},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p[v$i];"
  LAST+="[v$i]"
done
FC+="${LAST}concat=n=${#TOMAS[@]}:v=1:a=0[out]"
ffmpeg -v error -y "${ARGS[@]}" -filter_complex "$FC" -map "[out]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -r 30 -an -movflags +faststart edit/v57_base.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -show_entries format=duration -of default=nw=1 edit/v57_base.mp4
