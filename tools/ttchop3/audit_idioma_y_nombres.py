#!/usr/bin/env python3
# AUDITORÍA REAL del problema original: publicaciones cuyo copy/guion no es el suyo.
#  (a) mismo TÍTULO (m15) que otra publicación del mismo canal
#  (b) TÍTULO / DESCRIPCIÓN (m15) en español en un canal japonés
#  (c) GUION (m8) aprobado en español (sin versión japonesa)
#  (d) mismo nombre de archivo del máster (m13) que otro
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
JP = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')          # kana o kanji
ES = re.compile(r'\b(que|para|con|los|las|una|del|por|como|esta|este|cómo|qué|más|muy|pero|porque|todo|todos)\b', re.I)
uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1'
pubs = []
for ch in get(f'{api}/users/{uid}/channels?pageSize=100').get('documents', []):
    cid = ch['name'].split('/')[-1]
    cname = dec(ch.get('fields', {}).get('name', {})) or cid
    pt = None
    while True:
        u = f'{api}/users/{uid}/channels/{cid}/publications?pageSize=300' + (f'&pageToken={pt}' if pt else '')
        r = get(u)
        for doc in r.get('documents', []):
            d = {k: dec(v) for k, v in doc.get('fields', {}).items()}
            m = d.get('modules', {})
            g = lambda n: (m.get(str(n), {}).get('data') or {})
            pubs.append({
                'cid': cid, 'canal': cname, 'pid': doc['name'].split('/')[-1], 'name': d.get('name', ''),
                'type': g(3).get('type'), 'lang3': g(3).get('language'),
                'title': g(15).get('title') or '', 'desc': g(15).get('description') or '',
                'hashtags': g(15).get('hashtags') or '',
                'm8approved': g(8).get('approvedVersion'), 'm8versions': g(8).get('versions') or [],
                'm13': (g(13).get('path') or ''), 'm13file': (g(13).get('path') or '').split('%2F')[-1].split('/')[-1].split('?')[0],
            })
        pt = r.get('nextPageToken')
        if not pt: break
print(f'publicaciones leídas: {len(pubs)}\n')

def es_lang(t):
    if not t.strip(): return False
    n_jp = len(JP.findall(t)); n_es = len(ES.findall(t))
    return n_es >= 2 and n_jp == 0

print('=== (a) MISMO TÍTULO (m15) que otra publicación del mismo canal ===')
g = defaultdict(list)
for p in pubs: g[(p['cid'], p['title'].strip())].append(p)
for (cid, t), rs in g.items():
    if t and len(rs) > 1:
        print(f'  "{t[:60]}"  x{len(rs)}  en «{rs[0]["canal"]}»')
        for r in rs: print(f'      {r["pid"]:>44}  name={r["name"][:46]}')

print('\n=== (b) TÍTULO o DESCRIPCIÓN (m15) EN ESPAÑOL ===')
for p in pubs:
    if es_lang(p['title']) or es_lang(p['desc']):
        print(f'  [{p["canal"]}] {p["pid"]}  type={p["type"]}')
        print(f'      name  : {p["name"][:80]}')
        print(f'      title : {p["title"][:90]}')
        if p['desc']: print(f'      desc  : {p["desc"][:90]}')

print('\n=== (c) GUION (m8) sin versión japonesa / aprobado en español ===')
for p in pubs:
    vs = p['m8versions']
    if not vs: continue
    ap = next((v for v in vs if v.get('id') == p['m8approved']), vs[-1])
    scr = (ap or {}).get('script') or ''
    if ap and (ap.get('language') != 'ja' and not JP.search(scr)):
        print(f'  [{p["canal"]}] {p["pid"]}  approved={p["m8approved"]}  keys={list(ap.keys())}')
        print(f'      script: {scr[:90]!r}')

print('\n=== (d) MISMO ARCHIVO DE MÁSTER (m13) ===')
g2 = defaultdict(list)
for p in pubs:
    if p['m13file']: g2[p['m13file']].append(p)
for f, rs in g2.items():
    if len(rs) > 1:
        print(f'  {f[:70]}  x{len(rs)}')
        for r in rs: print(f'      {r["pid"]}')
