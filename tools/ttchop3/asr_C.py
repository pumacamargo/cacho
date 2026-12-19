#!/usr/bin/env python3
# ASR de la voz de la C con tiempos por palabra. Lee el WAV con `wave` (la version de `av` del venv falla con decode_audio).
import json, subprocess, wave
import numpy as np
from faster_whisper import WhisperModel

mp3 = '/root/work/42_rasuradora_C/voz_C.mp3'
wav = '/root/work/42_rasuradora_C/voz_C.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav], check=True)
with wave.open(wav, 'rb') as w:
    assert w.getnchannels() == 1 and w.getframerate() == 16000
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

modelo = WhisperModel('small', device='cpu', compute_type='int8', download_root='/root/.cache/faster-whisper')
segs, info = modelo.transcribe(audio, language='ja', word_timestamps=True, vad_filter=False)
print('idioma', info.language, round(info.language_probability, 2))
out = []
for s in segs:
    print(f'[{s.start:6.2f} - {s.end:6.2f}] {s.text.strip()}')
    out.append({'start': round(s.start, 3), 'end': round(s.end, 3), 'text': s.text.strip()})
json.dump(out, open('/root/work/42_rasuradora_C/asr_C.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('segmentos:', len(out))
