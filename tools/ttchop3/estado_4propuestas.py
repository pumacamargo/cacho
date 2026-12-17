#!/usr/bin/env python3
# ¿Esas 4 propuestas son variaciones YA HECHAS o variaciones POR HACER?
# 1) estado del video (m13/m14) de las 4 publicaciones con copy propuesto
# 2) qué series (A/B/C) existen por caso multiproducto y cuáles faltan
import json, urllib.request, os, re
from collections import defaultdict
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents'
H = {'Authorization': 'Bearer ' + tok}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=H)))
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'nullValue' in v: return None
    if 'arrayValue' in v: return [dec(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: dec(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1'
CID = 'Fbf0gEmVBtRtNbe6NP6M'
CUATRO = ['tiktok-7713361824346852626-B', 'tiktok-7713361824346852626-C',
          'tiktok-7715482989517458695-C', 'tiktok-7714187206834900232-B']
print('=== LAS 4 CON COPY PROPUESTO: ¿el video ya está hecho? ===')
for pid in CUATRO:
    d = {k: dec(v) for k, v in get(f'{api}/users/{uid}/channels/{CID}/publications/{pid}').get('fields', {}).items()}
    m = d.get('modules', {})
    g = lambda n: (m.get(str(n), {}).get('data') or {})
    m13, m14, m15 = g(13), g(14), g(15)
    print(f"\n· {d.get('name')}   [{pid}]")
    print(f"   published={d.get('published')}  m5 grabaciones={(g(5).get('recordings') or []) and len(g(5).get('recordings'))}")
    print(f"   m13 video : {m13.get('bytes')} B · {m13.get('frames')} cuadros · {m13.get('duration')} s · {m13.get('width')}x{m13.get('height')}")
    print(f"   m14 post  : {'sí' if m14.get('path') else 'no'}   m12 portada: {'sí' if (g(12).get('path') or g(12).get('portada') or g(12).get('images')) else 'no'}")
    print(f"   m15 copy  : {m15.get('title')}")
    print(f"               {m15.get('hashtags')}")
print('\n\n=== SERIES POR CASO MULTIPRODUCTO (¿qué variaciones faltan?) ===')
pt, pubs = None, []
while True:
    u = f'{api}/users/{uid}/channels/{CID}/publications?pageSize=300' + (f'&pageToken={pt}' if pt else '')
    r = get(u); pubs += r.get('documents', []); pt = r.get('nextPageToken')
    if not pt: break
casos = defaultdict(lambda: {'series': set(), 'pubs': []})
for doc in pubs:
    d = {k: dec(v) for k, v in doc.get('fields', {}).items()}
    pid = doc['name'].split('/')[-1]
    m = d.get('modules', {})
    m3 = (m.get('3', {}).get('data') or {})
    if not m3.get('multiproduct') and not re.search('マルチ|multiprod', json.dumps(m.get('5', {}).get('data') or {}, ensure_ascii=False)):
        continue
    base = re.sub(r'(?i)(-copy)$', '', re.sub(r'-[A-C]$', '', pid))
    letra = pid.split('-')[-1] if pid[-1] in 'ABC' and pid[-2] == '-' else ('copy' if pid.endswith('-copy') else 'gen')
    tags = set()
    for r_ in ((m.get('5', {}).get('data') or {}).get('recordings') or []):
        t = (r_ or {}).get('tag') if isinstance(r_, dict) else None
        if t: tags.add(t[-1] if t.strip()[-1] in 'ABC' else t[-6:])
    casos[base]['pubs'].append((letra, d.get('name', '')[:52], sorted(tags)))
for base, v in sorted(casos.items()):
    print(f"\n· caso base {base}")
    for letra, name, tags in v['pubs']:
        print(f"     [{letra:>4}] {name}")
    print(f"     series presentes: {sorted({t for _,_,ts in v['pubs'] for t in ts})}")
