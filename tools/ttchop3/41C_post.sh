set -e
cd /root/41_gyro_C
N=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 out/41C_overlay.mp4 | head -1 | tr -dc '0-9')
echo "cuadros del render: $N"
# Portada = ultimo cuadro (con el endCard). OJO: -sseof no es fiable -> por indice.
ffmpeg -v error -y -i out/41C_overlay.mp4 -vf "select=eq(n\,$((N-1)))" -frames:v 1 portada41C.png
ffmpeg -v error -y -i portada41C.png -q:v 3 out/poster.jpg
# preview 3 s 480x854 (sin audio, como la B)
ffmpeg -v error -y -ss 0.5 -i out/41C_overlay.mp4 -t 3 -vf "scale=480:854" -an -c:v libx264 -crf 23 -pix_fmt yuv420p out/preview.mp4
# master + limpieza de metadata (pasada propia -c copy)
ffmpeg -v error -y -i out/41C_overlay.mp4 -c copy -map_metadata -1 -map_metadata:s -1 -bsf:v filter_units=remove_types=6 -fflags +bitexact -flags +bitexact out/41C_final_clean.mp4
# copia de chat (<50 MB) + limpieza
ffmpeg -v error -y -i out/41C_final_clean.mp4 -c:v libx264 -b:v 15M -maxrate 18M -bufsize 28M -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart out/41C_chat.mp4
ffmpeg -v error -y -i out/41C_chat.mp4 -c copy -map_metadata -1 -map_metadata:s -1 -bsf:v filter_units=remove_types=6 -fflags +bitexact -flags +bitexact out/41C_chat_clean.mp4
# voz en mp3 (para el modulo 9)
ffmpeg -v error -y -i voz_C.wav -c:a libmp3lame -b:a 192k voz_C.mp3
ls -la out/41C_final_clean.mp4 out/41C_chat_clean.mp4 portada41C.png voz_C.mp3 out/poster.jpg out/preview.mp4
echo "--- master ---"
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,width,height,r_frame_rate -show_entries format=duration -of default=nw=1 out/41C_final_clean.mp4
echo "--- tags del master (debe salir 0) ---"
ffprobe -v error -show_entries format_tags -of default=nw=1 out/41C_final_clean.mp4 | grep -icE "encoder|comment" || echo 0
echo POST_OK
