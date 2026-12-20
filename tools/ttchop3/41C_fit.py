# Arma la voz de la 41C: bloque 1 (gancho) reciclado del A + 7 lineas nuevas ajustadas
# con atempo a la duracion EXACTA de su bloque, con un respiro antes del corte.
import subprocess, os
D = '/root/41_gyro_C'
# duracion de cada bloque del montaje C (n/30), en el orden de reproduccion
BD  = [6.133333, 2.4000, 4.5000, 5.9667, 4.2333, 5.4333, 1.0667, 2.2000]
GAP = [0.0,      0.10,   0.10,   0.10,   0.10,   0.10,   0.05,   0.05]   # respiro antes del corte
LINES = ['tts/line_01.mp3', 'tts/line_02.mp3', 'tts/line_03.mp3', 'tts/line_04.mp3',
         'tts/line_05.mp3', 'tts/line_06.mp3', 'tts/line_07.mp3']       # bloques 2..8
def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).strip())
os.makedirs(f'{D}/voz', exist_ok=True)
parts = [f'{D}/out/seg1.wav']
print(f'bloque1 (gancho reciclado del A) = {dur(parts[0]):.3f}s  (objetivo {BD[0]:.3f})')
for i, rel in enumerate(LINES):
    b = i + 1
    src, nat = f'{D}/{rel}', dur(f'{D}/{rel}')
    tgt = BD[b] - GAP[b]
    at = 1.0 if nat <= tgt else round(nat / tgt, 4)
    out = f'{D}/voz/seg{b+1}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atempo={at},apad',
                    '-t', str(BD[b]), '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', out], check=True)
    parts.append(out)
    print(f'bloque{b} natural={nat:.3f}s objetivo={tgt:.3f}s atempo={at} -> {dur(out):.3f}s')
with open(f'{D}/voz/lista.txt', 'w') as fh:
    for p in parts:
        fh.write(f'file {p}\n')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{D}/voz/lista.txt',
                '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', f'{D}/voz_C.wav'], check=True)
# mux con la base silenciosa
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/out/base_C_silent.mp4', '-i', f'{D}/voz_C.wav',
                '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', f'{D}/out/41C_base.mp4'], check=True)
print(f'TOTAL voz_C.wav = {dur(f"{D}/voz_C.wav"):.4f}s | video = {dur(f"{D}/out/41C_base.mp4"):.4f}s')
