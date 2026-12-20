set -e
cd /root/41_gyro_C
mkdir -p out parts tts voz
SRC=/root/projects/ttchop/ttchop-post_templates/public/41_xbx/base.mp4
# Orden C: 1(hook) · 2(presenta) · 6(demo) · 4(marcas) · 3(specs) · 5(vendedor) · 7(carrito) · 8(cierre)
# Fronteras de cuadro del montaje del A (958 fr totales):
#  b1 0-184 | b2 184-256 | b3 256-383 | b4 383-562 | b5 562-725 | b6 725-860 | b7 860-892 | b8 892-958
ffmpeg -v error -y -i "$SRC" -filter_complex \
"[0:v]trim=start_frame=0:end_frame=184,setpts=PTS-STARTPTS[b1];\
[0:v]trim=start_frame=184:end_frame=256,setpts=PTS-STARTPTS[b2];\
[0:v]trim=start_frame=725:end_frame=860,setpts=PTS-STARTPTS[b3];\
[0:v]trim=start_frame=383:end_frame=562,setpts=PTS-STARTPTS[b4];\
[0:v]trim=start_frame=256:end_frame=383,setpts=PTS-STARTPTS[b5];\
[0:v]trim=start_frame=562:end_frame=725,setpts=PTS-STARTPTS[b6];\
[0:v]trim=start_frame=860:end_frame=892,setpts=PTS-STARTPTS[b7];\
[0:v]trim=start_frame=892:end_frame=958,setpts=PTS-STARTPTS[b8];\
[b1][b2][b3][b4][b5][b6][b7][b8]concat=n=8:v=1:a=0,fps=30[v]" \
-map "[v]" -r 30 -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -an out/base_C_silent.mp4
# Línea 1 (gancho): el audio del propio A, intacto (0 - 6.1333 s)
ffmpeg -v error -y -i "$SRC" -t 6.133333 -vn -ac 1 -ar 44100 -c:a pcm_s16le out/seg1.wav
echo "--- base silenciosa (debe ser 958 fr / 31.9333 s / 30 fps) ---"
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,r_frame_rate -show_entries format=duration -of default=nw=1 out/base_C_silent.mp4
echo "--- seg1 (gancho reciclado) ---"
ffprobe -v error -show_entries format=duration -of default=nw=1 out/seg1.wav
echo BASE_OK
