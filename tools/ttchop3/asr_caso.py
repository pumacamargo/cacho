#!/usr/bin/env python3
"""ASR de los clips de un caso (WAV 16k mono) con faster-whisper.

Uso: /root/.venvs/fw/bin/python asr_caso.py <carpeta> [idioma]
Escribe <carpeta>/asr.json = {idioma, clips:[{n, file, dur, language, segments:[{start,end,text}], text}]}
"""
import json, sys, glob, os, wave
import numpy as np
from faster_whisper import WhisperModel

def leer_wav(path):
    with wave.open(path, 'rb') as w:
        assert w.getnchannels() == 1 and w.getframerate() == 16000, (w.getnchannels(), w.getframerate())
        datos = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    return (datos.astype(np.float32) / 32768.0)

carpeta = sys.argv[1]
idioma = sys.argv[2] if len(sys.argv) > 2 else None
modelo = WhisperModel('small', device='cpu', compute_type='int8', download_root='/root/.cache/faster-whisper')

index = {}
p = os.path.join(carpeta, 'index.jsonl')
if os.path.exists(p):
    for line in open(p, encoding='utf-8'):
        line = line.strip()
        if line:
            d = json.loads(line)
            index[d['n']] = d

salida = {'carpeta': carpeta, 'clips': []}
for wav in sorted(glob.glob(os.path.join(carpeta, '*.wav'))):
    n = int(os.path.basename(wav).split('.')[0])
    segs, info = modelo.transcribe(leer_wav(wav), language=idioma, vad_filter=True, beam_size=5, word_timestamps=True)
    segs = list(segs)
    texto = ' '.join(s.text.strip() for s in segs).strip()
    clip = {
        'n': n,
        'file': index.get(n, {}).get('file', ''),
        'dur': index.get(n, {}).get('dur'),
        'language': info.language,
        'prob': round(info.language_probability, 3),
        'segments': [{'start': round(s.start, 3), 'end': round(s.end, 3), 'text': s.text.strip()} for s in segs],
        'text': texto,
    }
    salida['clips'].append(clip)
    print(f"[{n:02d}] {clip['file']} lang={info.language} {clip['prob']} ({len(segs)} seg): {texto[:110]}", flush=True)

json.dump(salida, open(os.path.join(carpeta, 'asr.json'), 'w'), ensure_ascii=False, indent=1)
print('OK ->', os.path.join(carpeta, 'asr.json'))
