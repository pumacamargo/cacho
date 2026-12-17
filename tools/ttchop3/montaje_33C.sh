#!/bin/bash
# 33 C — montaje: 9 tomas con los cortes EXACTOS del montaje del A (933 cuadros),
# clips de la serie C, arranques elegidos por contenido.
set -e
cd /root/work/33_pelapapas_C
rm -rf trims; mkdir -p trims
i=0
for spec in "01 1.1 64" "02 0.3 81" "03 0.2 117" "04 0.3 135" "05C 0.5 85" "06C 0.9 69" "07C 4.6 96" "08C 0.3 33" "09C 1.0 253"; do
  set -- $spec
  i=$((i+1))
  out="trims/t_$(printf %02d $i)_$1.mp4"
  ffmpeg -v error -y -ss "$2" -i "clips/$1.mp4" -frames:v "$3" \
    -vf "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30,setpts=PTS-STARTPTS" \
    -an -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p "$out"
  n=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$out")
  printf "toma %d  clip %-4s arranque %-4s pedidos %3s -> %3s cuadros %s\n" "$i" "$1" "$2" "$3" "$n" "$([ "$n" = "$3" ] && echo OK || echo DESCUADRE)"
done
ls trims/t_*.mp4 | sed "s|^|file '|;s|\$|'|" > cat_video.txt
ffmpeg -v error -y -f concat -safe 0 -i cat_video.txt -c copy base_C.mp4
echo "== base =="
printf "cuadros: "; ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1:nk=1 base_C.mp4
printf "dur: "; ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 base_C.mp4
ffprobe -v error -show_entries stream=width,height,r_frame_rate -of default=nw=1 base_C.mp4
# cortes reales del base nuevo (deben caer en los mismos tiempos que el A)
ffmpeg -v error -i base_C.mp4 -vf "select='gt(scene,0.12)',metadata=print:file=cutsC.txt" -an -f null - 2>/dev/null || true
echo "cortes base_C:"; grep pts_time cutsC.txt | sed 's/.*pts_time://' | tr '\n' ' '; echo
