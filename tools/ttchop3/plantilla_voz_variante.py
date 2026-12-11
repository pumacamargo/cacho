#!/usr/bin/env python3
"""PLANTILLA — reconstruye la voz de una variante por producto conservando las duraciones.

Adaptar la lista `plan` (línea, archivo origen, atempo, duración objetivo) y las rutas.
Regla: las líneas que NO cambian se reusan tal cual; las nuevas se ajustan con atempo a la
duración exacta de la vieja (duración_objetivo = duración de la línea original a esa velocidad).
El máster se arma con las pausas entre líneas y se paddea a >= la duración del video
(apad), porque el montaje cierra con -shortest y una voz corta se come el último cuadro.
Sale también fronteras.json con el inicio/fin de cada línea: son los tiempos de los captions
y las fronteras de los cortes del montaje.
"""

import subprocess, os, json

BASE = "/root/caso36_voz"
C = "/root/caso36_C"
OUT = "/root/caso36_C/audio"
os.makedirs(OUT, exist_ok=True)

# (linea, archivo_origen, atempo, duracion_objetivo_final)
plan = [
    ("L01", f"{BASE}/puma_1p5_line_01.mp3", None, None),
    ("L02", f"{BASE}/puma_1p5_line_02.mp3", None, None),
    ("L03", f"{BASE}/puma_1p5_line_03.mp3", None, None),
    ("L04", f"{C}/cand/line_01.mp3", 1.5, 1.906939),
    ("L05", f"{C}/cand/line_03.mp3", 1.5, 3.552653),
    ("L06", f"{C}/voz/line_03.mp3", 1.5, 2.168163),
    ("L07", f"{BASE}/puma_1p5_line_07.mp3", None, None),
    ("L08", f"{BASE}/puma_1p5_line_08.mp3", None, None),
    ("L09", f"{BASE}/puma_1p5_line_09.mp3", None, None),
    ("L10", f"{BASE}/puma_1p5_line_10.mp3", None, None),
]

def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                 "-of", "default=noprint_wrappers=1:nokey=1", f],
                                capture_output=True, text=True).stdout.strip())

segs = []
for name, src, atempo, target in plan:
    dst = f"{OUT}/{name}.wav"
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", src]
    if atempo:
        cmd += ["-filter:a", f"atempo={atempo}"]
    if target:
        cmd += ["-t", f"{target:.6f}"]
    cmd += ["-c:a", "pcm_s16le", dst]
    subprocess.run(cmd, check=True)
    segs.append((name, dst, dur(dst)))

total = sum(d for _, _, d in segs) + 0.3 * (len(segs) - 1)
for n, _, d in segs:
    print(f"  {n}: {d:.4f} s")
print(f"total lineas {sum(d for _,_,d in segs):.4f} + pausas 2.7 = {total:.4f}")

# silencio de 0.3 s
sil = f"{OUT}/sil300.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
                "-t", "0.3", "-c:a", "pcm_s16le", sil], check=True)

lista = f"{OUT}/lista.txt"
with open(lista, "w") as fh:
    for i, (n, p, _) in enumerate(segs):
        fh.write(f"file '{p}'\n")
        if i < len(segs) - 1:
            fh.write(f"file '{sil}'\n")

master = f"{C}/caso36C_voz.mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
                "-af", "apad=whole_dur=25.60", "-c:a", "libmp3lame", "-q:a", "2", master], check=True)
print("master:", master, f"{dur(master):.4f} s")

# fronteras de cada linea (para los captions)
t = 0.0
bnd = []
for n, _, d in segs:
    bnd.append((n, round(t, 3), round(t + d, 3)))
    t += d + 0.3
json.dump(bnd, open(f"{C}/fronteras.json", "w"), indent=1)
for b in bnd:
    print("   ", b)