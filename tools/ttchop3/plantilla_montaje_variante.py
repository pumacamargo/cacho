#!/usr/bin/env python3
"""PLANTILLA — monta el video de una variante cortando POR CUADRO en las fronteras de la voz.

Adaptar `shots`: (fuente, inicio dentro del clip, cuadro inicial, cuadro final, etiqueta).
Las fronteras en cuadros salen de fronteras.json x fps. Cortar con -frames:v N, NO con -t:
`-t` redondea a cuadro y arrastra ~0.1 s por corte.
Si el montaje original lleva algo horneado en los primeros cortes (parche, rótulo quemado),
reusar ese tramo del propio módulo 13 en vez de rehacerlo.
"""

import subprocess, os

G = "/root/caso36_grabaciones"
OUT = "/root/caso36_C/out"
os.makedirs(OUT, exist_ok=True)
M13 = "/tmp/m13.mp4"

# (fuente, inicio_dentro_del_clip, cuadros_inicial, cuadros_finales, etiqueta)
# fronteras de la voz en cuadros: [0, 89, 242, 307, 495, 576, 640, 747]
shots = [
    (M13,            0.0, 0,   242, "s01+s02 (parche del gag, reusado)"),
    (f"{G}/03C.mp4", 6.5, 242, 307, "s03 presentacion"),
    (f"{G}/04C.mp4", 3.0, 307, 495, "s04 specs"),
    (f"{G}/05C.mp4", 3.5, 495, 576, "s05 compacto"),
    (f"{G}/06C.mp4", 1.5, 576, 640, "s06 oferta"),
    (f"{G}/07C.mp4", 4.0, 640, 747, "s07 cierre"),
]

partes = []
for i, (src, ini, f0, f1, etq) in enumerate(shots, 1):
    n = f1 - f0
    p = f"{OUT}/r{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ss", f"{ini:.3f}", "-frames:v", str(n),
                    "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1",
                    "-an", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", p],
                   check=True)
    got = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
                          "-show_entries", "stream=nb_read_frames", "-of", "default=noprint_wrappers=1:nokey=1", p],
                         capture_output=True, text=True).stdout.strip()
    print(f"  {etq}: {f0}->{f1} ({n} cuadros), tiene {got}")
    partes.append(p)

lista = f"{OUT}/lista3.txt"
with open(lista, "w") as fh:
    for p in partes:
        fh.write(f"file '{p}'\n")

base = f"{OUT}/36C_base3.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
                "-i", "/root/caso36_C/caso36C_voz.mp3",
                "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-shortest", "-movflags", "+faststart", base], check=True)
print(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
                      "-show_entries", "stream=nb_read_frames,r_frame_rate",
                      "-show_entries", "format=duration,size",
                      "-of", "default=noprint_wrappers=1", base], capture_output=True, text=True).stdout)