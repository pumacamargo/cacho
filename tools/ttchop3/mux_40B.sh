set -e
cd /root/caso40B
# remux: video del render (rótulos quemados) + audio de la base; -t fijo evita comerse el último cuadro
ffmpeg -v error -y -i out/40B_caps.mp4 -i out/40B_base.mp4 -map 0:v -map 1:a -c copy -t 25.7 out/40B_final.mp4
ffmpeg -v error -y -i out/40B_final.mp4 -map 0 -c copy -t 25.7 out/40B_master.mp4
# portada (último cuadro del render: lleva el texto del endCard) y póster
ffmpeg -v error -y -sseof -0.05 -i out/40B_master.mp4 -frames:v 1 portada40B.png
ffmpeg -v error -y -sseof -0.05 -i out/40B_master.mp4 -frames:v 1 -q:v 2 out/poster.jpg
# preview (3 s, 480 px, 15 fps, sin audio)
ffmpeg -v error -y -t 3 -i out/40B_master.mp4 -vf scale=480:-2 -r 15 -an out/preview.mp4
echo "--- master ---"
ffprobe -v error -count_frames -show_entries format=duration,size:stream=codec_type,nb_read_frames,width,height,r_frame_rate,pix_fmt -of default=nw=1 out/40B_master.mp4
echo "--- decode check ---"
ffmpeg -v error -i out/40B_master.mp4 -f null - && echo DECODE_OK
ls -la out/40B_master.mp4 portada40B.png out/poster.jpg out/preview.mp4
