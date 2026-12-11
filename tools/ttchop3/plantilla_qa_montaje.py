#!/usr/bin/env python3
"""PLANTILLA — hoja de contactos para QA de un montaje (y de candidatos de portada)."""
from PIL import Image, ImageDraw
import subprocess
c = "/root/caso36_C/out/36C_final.mp4"
ts = [1.0, 4.0, 6.5, 9.0, 12.0, 15.0, 18.0, 20.0, 22.5, 24.85]
W, H = 200, 355
sheet = Image.new("RGB", (len(ts) * W, H + 16), "black")
d = ImageDraw.Draw(sheet)
for i, t in enumerate(ts):
    o = "/tmp/qf_%s.jpg" % t
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", c, "-frames:v", "1",
                    "-vf", "scale=%d:-1" % W, o])
    try:
        sheet.paste(Image.open(o).convert("RGB").resize((W, H)), (i * W, 16))
    except Exception:
        pass
    d.text((i * W + 3, 3), "%ss" % t, fill="white")
sheet.save("/root/caso36_C/qa_final.jpg", quality=90)
print(sheet.size)