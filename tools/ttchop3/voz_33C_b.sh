#!/bin/bash
# 33 C — máster de voz v2: pasar todo a WAV mono 44.1k (sin padding de mp3) y concatenar.
set -e
cd /root/work/33_pelapapas_C
AR="-ar 44100 -ac 1"
ffmpeg -v error -y -i partA.mp3 $AR partA.wav
ffmpeg -v error -y -i tts_new/line_03.mp3 $AR tts_new/n3.wav
ffmpeg -v error -y -i tts_new/line_04.mp3 $AR tts_new/n4.wav
ffmpeg -v error -y -i partC.mp3 $AR partC.wav

echo "== segmentos (real, sin padding mp3) =="
acc=0
for w in partA.wav tts_new/n3.wav tts_new/n4.wav partC.wav; do
  d=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$w")
  acc=$(python3 -c "print(f'{$acc+$d:.3f}')")
  printf "%-20s %8s  acumulado %s\n" "$w" "$d" "$acc"
done

printf "file 'partA.wav'\nfile 'tts_new/n3.wav'\nfile 'tts_new/n4.wav'\nfile 'partC.wav'\n" > cat_wav.txt
ffmpeg -v error -y -f concat -safe 0 -i cat_wav.txt -c copy vozNueva.wav
ffmpeg -v error -y -i vozNueva.wav -c:a libmp3lame -b:a 192k vozNueva.mp3
echo "== maestro =="
printf "vozNueva.wav  "; ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 vozNueva.wav
ffprobe -v error -show_entries stream=sample_rate,channels -of default=nw=1 vozNueva.wav
printf "vozNueva.mp3  "; ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 vozNueva.mp3
