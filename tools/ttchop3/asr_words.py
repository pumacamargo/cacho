#!/usr/bin/env python3
"""ASR con marcas de palabra (faster-whisper) de UN wav 16k mono.
Uso: /root/.venvs/fw/bin/python asr_words.py <wav> <out.json> [idioma]
Escribe {file, dur, language, prob, segments:[{start,end,text,words:[{start,end,word}]}], text}
Las marcas por palabra son las que definen las ventanas del doblaje (no los segmentos).
"""
import json, sys, wave
import numpy as np
from faster_whisper import WhisperModel

wav, out = sys.argv[1], sys.argv[2]
idioma = sys.argv[3] if len(sys.argv) > 3 else None
with wave.open(wav, 'rb') as w:
    assert w.getnchannels() == 1 and w.getframerate() == 16000, (w.getnchannels(), w.getframerate())
    dur = w.getnframes() / 16000.0
    datos = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

m = WhisperModel('small', device='cpu', compute_type='int8', download_root='/root/.cache/faster-whisper')
segs, info = m.transcribe(datos, language=idioma, vad_filter=True, beam_size=5, word_timestamps=True)
segs = list(segs)
res = {'file': wav.split('/')[-1], 'dur': round(dur, 3), 'language': info.language,
       'prob': round(info.language_probability, 3),
       'segments': [{'start': round(s.start, 3), 'end': round(s.end, 3), 'text': s.text.strip(),
                     'words': [{'start': round(w.start, 3), 'end': round(w.end, 3), 'word': w.word} for w in (s.words or [])]}
                    for s in segs],
       'text': ' '.join(s.text.strip() for s in segs).strip()}
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
for s in res['segments']:
    print(f"  [{s['start']:6.2f}-{s['end']:6.2f}] {s['text']}", flush=True)
print('OK ->', out)
