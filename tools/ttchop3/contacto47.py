#!/usr/bin/env python3
# Hojas de contacto de las 12 grabaciones del caso 47: 6 cuadros por clip, ordenados.
import glob, os, subprocess
from PIL import Image, ImageDraw, ImageFont

SANS = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
f = ImageFont.truetype(SANS, 26)
recs = sorted(glob.glob("/root/caso47/media/*.mp4"))
print("clips:", len(recs))
out = "/root/caso47/sheets"
os.makedirs(out, exist_ok=True)

def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nokey=1", p], capture_output=True, text=True)
    return float(r.stdout.strip())

rows = []
H = 300
for i, p in enumerate(recs, 1):
    d = dur(p)
    frames = []
    for k in range(6):
        t = d * (0.06 + 0.88 * k / 5)
        tmp = f"/root/caso47/sheets/_t{i}_{k}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", p, "-frames:v", "1",
                        "-vf", f"scale={H}:-2", tmp], check=True)
        frames.append(Image.open(tmp).convert("RGB"))
    # normaliza a la misma altura por ancho
    frames = [im.resize((round(im.width * H / im.height), H), Image.LANCZOS) for im in frames]
    rows.append((i, os.path.basename(p), d, frames))

PAD = 6
for part in range(2):
    sub = rows[part * 6:part * 6 + 6]
    if not sub: continue
    W = max(sum(im.width for im in r[3]) + PAD * (len(r[3]) + 1) for r in sub) + 330
    Ht = (H + PAD) * len(sub) + PAD
    c = Image.new("RGB", (W, Ht), (16, 16, 18)); dr = ImageDraw.Draw(c)
    y = PAD
    for i, name, d, frames in sub:
        dr.text((8, y + H // 2 - 14), f"toma {i}\n{name[3:9]}\n{d:.0f}s", font=f, fill=(255, 232, 120))
        x = 330
        for im in frames:
            c.paste(im, (x, y)); x += im.width + PAD
        y += H + PAD
    dest = f"{out}/contacto_{part+1}.jpg"
    c.save(dest, "JPEG", quality=88)
    print(dest, c.size, os.path.getsize(dest))
    for tmp in glob.glob("/root/caso47/sheets/_t*.jpg"): os.remove(tmp)
