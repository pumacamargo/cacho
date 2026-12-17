#!/bin/bash
# 33 C — voz: recicla L1/L2/L5/L6 del máster del A (1.2x) y clava las 2 líneas nuevas
# a la duración EXACTA de las viejas (6.291 s y 4.898 s) con atempo + apad + -t.
set -e
cd /root/work/33_pelapapas_C
mkdir -p audio tts_new
cp -n /root/work/33_pelapapas/audio/voz_1p2x.mp3 audio/voz_1p2x.mp3 2>/dev/null || true

# líneas nuevas elegidas (naturales medidas)
cp -f tts_cand/line_02.mp3 tts_new/line_03_nat.mp3
cp -f tts_cand/line_05.mp3 tts_new/line_04_nat.mp3

# 6.844082/6.291 = 1.08792   5.146122/4.898 = 1.05066
ffmpeg -v error -y -i tts_new/line_03_nat.mp3 -filter:a "atempo=1.08792,apad=whole_dur=6.291" -t 6.291 tts_new/line_03.mp3
ffmpeg -v error -y -i tts_new/line_04_nat.mp3 -filter:a "atempo=1.05066,apad=whole_dur=4.898" -t 4.898 tts_new/line_04.mp3

# partes recicladas del máster del A (ya a 1.2x)
ffmpeg -v error -y -i audio/voz_1p2x.mp3 -t 12.060 -c:a libmp3lame -b:a 192k partA.mp3
ffmpeg -v error -y -ss 23.249 -i audio/voz_1p2x.mp3 -c:a libmp3lame -b:a 192k partC.mp3

printf "file 'partA.mp3'\nfile 'tts_new/line_03.mp3'\nfile 'tts_new/line_04.mp3'\nfile 'partC.mp3'\n" > cat_voz.txt
ffmpeg -v error -y -f concat -safe 0 -i cat_voz.txt -c copy vozNueva.mp3

echo "== duraciones =="
for f in audio/voz_1p2x.mp3 partA.mp3 tts_new/line_03.mp3 tts_new/line_04.mp3 partC.mp3 vozNueva.mp3; do
  printf "%-28s " "$f"; ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$f"
done
echo "== fronteras esperadas del máster nuevo: 7.488 12.060 18.351 23.249 25.752 =="
