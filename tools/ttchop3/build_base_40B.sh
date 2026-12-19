set -e
cd /root/caso40B
mkdir -p out parts
CL=/root/caso40B/clips

# 1) voz: la del producto A (m9) padded a 25.7 s (mismo audio: el guion no cambia)
VOZURL="https://firebasestorage.googleapis.com/v0/b/ttchop3.firebasestorage.app/o/users%2Fo5FEYE85OOfn6KRYBdGO6TIKPmy1%2Fchannels%2FFbf0gEmVBtRtNbe6NP6M%2Fpublications%2Ftiktok-7715482989517458695%2Fmodules%2F9%2F81b85201-8053-4bcc-87ad-19263fcfad40.mp3?alt=media&token=6a904e47-b324-48da-8186-4bb59771cbd3"
if [ ! -s voz_40A.mp3 ]; then curl -sL "$VOZURL" -o voz_40A.mp3; fi
ffmpeg -v error -y -i voz_40A.mp3 -af apad=whole_dur=25.7 -c:a aac -b:a 192k voz_pad.m4a
echo "voz: $(ffprobe -v error -show_entries format=duration -of csv=p=0 voz_40A.mp3) -> pad $(ffprobe -v error -show_entries format=duration -of csv=p=0 voz_pad.m4a)"

# 2) 8 tomas de la serie B (mismas duraciones que el A: 39 61 91 168 90 180 75 67 = 771)
SHOTS=(
"20261208_221945.mp4 0.0 39"
"20261208_221808.mp4 0.0 61"
"20261208_221826.mp4 0.0 91"
"20261208_221918.mp4 0.0 168"
"20261208_221850.mp4 0.0 90"
"20261208_221931.mp4 0.0 180"
"20261208_221904.mp4 2.6 75"
"20261208_221839.mp4 0.7 67"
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
  echo "file /root/caso40B/$out" >> parts/lista.txt
  i=$((i+1))
done
ffmpeg -v error -y -f concat -safe 0 -i parts/lista.txt -c copy out/base_silent.mp4
# mux: -t fijo (no -shortest) para no comerse el último cuadro = la portada
ffmpeg -v error -y -i out/base_silent.mp4 -i voz_pad.m4a -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 25.7 out/40B_base.mp4
echo "--- base ---"
ffprobe -v error -count_frames -show_entries format=duration:stream=codec_type,nb_frames,nb_read_frames,width,height,r_frame_rate,pix_fmt -of default=nw=1 out/40B_base.mp4
echo BUILT
