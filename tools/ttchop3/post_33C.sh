#!/bin/bash
# 33 C — post: remux de la voz, limpieza de metadata (con -shortest en AMBOS pases), portada, preview y póster.
set -e
cd /root/work/33_pelapapas_C/out
RAW=33C_overlay_raw.mp4
VOZ=/root/work/33_pelapapas_C/vozNueva.mp3

ffmpeg -v error -y -i "$RAW" -i "$VOZ" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest 33C_final.mp4
ffmpeg -v error -y -i 33C_final.mp4 -c copy -map 0 -map_metadata -1 -map_metadata:s -1 -fflags +bitexact -flags +bitexact -shortest 33C_final_clean.mp4

echo "== final =="
ls -la 33C_final.mp4 33C_final_clean.mp4
printf "cuadros: "; ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1:nk=1 33C_final_clean.mp4
printf "dur: "; ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 33C_final_clean.mp4
ffprobe -v error -show_entries stream=width,height,display_aspect_ratio,pix_fmt,r_frame_rate -of default=nw=1 33C_final_clean.mp4

echo "== portada (último cuadro) =="
ffmpeg -v error -y -i 33C_final_clean.mp4 -vf "select=eq(n\,932)" -frames:v 1 -update 1 33C_cover.png
ls -la 33C_cover.png

echo "== preview y póster =="
ffmpeg -v error -y -ss 3 -t 3 -i 33C_final_clean.mp4 -vf "scale=480:-2" -r 15 -an -c:v libx264 -crf 28 preview.mp4
ffmpeg -v error -y -i 33C_final_clean.mp4 -vf "select=eq(n\,932)" -frames:v 1 -q:v 2 poster.jpg
ls -la preview.mp4 poster.jpg

echo "== tags de herramienta =="
ffprobe -v error -show_entries format_tags -show_entries stream_tags -of default=nw=1 33C_final_clean.mp4 | grep -iE "encoder|comment|lavf|remotion|x264" && echo "OJO: HAY TAG" || echo "tags limpias"
