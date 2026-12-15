#!/bin/bash
# Extrae audio 16k mono + fotograma central por clip para varios casos del NAS.
set -u
for CASO in "$@"; do
  R="/mnt/polaris/tiktok/hamaca/edits/$CASO/input/recordings"
  OUT="/root/caso$CASO"
  mkdir -p "$OUT"; cd "$OUT" || continue
  : > index.jsonl
  i=0
  for f in $(ls -1 "$R"/*.mp4 | sort); do
    i=$((i+1)); n=$(printf "%02d" "$i")
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
    w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$f")
    h=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$f")
    rot=$(ffprobe -v error -select_streams v:0 -show_entries stream_side_data=rotation -of csv=p=0 "$f" | tr -d '\n')
    size=$(stat -c %s "$f")
    mid=$(awk "BEGIN{printf \"%.3f\", $dur*0.5}")
    ffmpeg -v error -y -i "$f" -vn -ac 1 -ar 16000 -c:a pcm_s16le "$OUT/$n.wav" </dev/null
    ffmpeg -v error -y -ss "$mid" -i "$f" -frames:v 1 -vf scale=720:-2 "$OUT/$n.jpg" </dev/null
    echo "{\"n\":$i,\"file\":\"$(basename "$f")\",\"bytes\":$size,\"w\":$w,\"h\":$h,\"rotation\":\"$rot\",\"dur\":$dur}" >> index.jsonl
    echo "caso $CASO listo $n $(basename "$f") dur=$dur"
  done
  sed -i "s/,,/,/g" index.jsonl
  echo "FIN caso $CASO ($i clips)"
done
