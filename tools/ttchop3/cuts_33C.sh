#!/bin/bash
# Saca los cortes reales del montaje del A con detección de escena.
cd /root/work/33_pelapapas_C
rm -f cuts.txt
ffmpeg -hide_banner -i refA.mp4 -vf "select='gt(scene,0.12)',metadata=print:file=cuts.txt" -an -f null - 2>/dev/null
echo "== líneas con pts_time (cortes) =="
grep "pts_time" cuts.txt | head -40
echo "== lista de cortes =="
grep "pts_time" cuts.txt | sed 's/.*pts_time://' | tr '\n' ' '
echo
python3 - <<'PY'
import re
t=[]
for ln in open('/root/work/33_pelapapas_C/cuts.txt'):
    m=re.search(r'pts_time:([0-9.]+)', ln)
    if m: t.append(float(m.group(1)))
t=[x for x in t if x>0.05]
T=31.1
bounds=[0.0]+t+[T]
dups=[round(bounds[i+1]-bounds[i],3) for i in range(len(bounds)-1)]
print('\nnº cortes:', len(t))
print('cortes:', t)
print('duraciones por toma:', dups)
print('suma:', round(sum(dups),3))
PY
