set -e
cd /root/work/42_rasuradora_C
mkdir -p out parts
CL=/root/work/42_rasuradora_C/clips
SHOTS=(
"root_222522.mp4 0.5 138"
"20261208_223021.mp4 0.0 243"
"20261208_222947.mp4 0.0 75"
"20261208_223035.mp4 0.0 205"
"20261208_223008.mp4 0.0 58"
"20261208_222958.mp4 0.0 58"
"20261208_223048.mp4 0.0 114"
"20261208_223058.mp4 0.0 194"
)
rm -f parts/*.mp4 parts/lista.txt
i=1
for s in "${SHOTS[@]}"; do
  set -- $s
  clip=$1; st=$2; n=$3
  out=parts/p$(printf %02d $i).mp4
  ffmpeg -v error -y -ss $st -i $CL/$clip -frames:v $n \
    -vf "scale=1080:1920:flags=lanczos,setsar=1,fps=30" -an \
    -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p $out
  echo "file /root/work/42_rasuradora_C/$out" >> parts/lista.txt
  i=$((i+1))
done
ffmpeg -v error -y -f concat -safe 0 -i parts/lista.txt -c copy out/base_silent.mp4
ffmpeg -v error -y -i out/base_silent.mp4 -i voz_C.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/42C_base.mp4
ffprobe -v error -count_frames -show_entries format=duration:stream=codec_type,nb_read_frames,width,height,r_frame_rate -of default=nw=1 out/42C_base.mp4
ffmpeg -v error -y -sseof -0.05 -i out/42C_base.mp4 -frames:v 1 endcard42C.png
echo BUILT
