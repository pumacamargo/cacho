#!/usr/bin/env python3
# Clasifica TODAS las publicaciones de todos los canales en las 3 etapas de la app
# (publication-grid.js): finished / recorded / brokenDown, y dice POR QUÉ.
import json, urllib.request, os, re
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents'
H = {'Authorization': 'Bearer ' + tok}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=H)))
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'doubleValue' in v: return v['doubleValue']
    if 'nullValue' in v: return None
    if 'arrayValue' in v: return [dec(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: dec(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
isurl = lambda x: isinstance(x, str) and x.startswith('http')
uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1'
tot = {'finished': 0, 'recorded': 0, 'brokenDown': 0}
for ch in get(f'{api}/users/{uid}/channels?pageSize=100').get('documents', []):
    cid = ch['name'].split('/')[-1]
    cname = dec(ch.get('fields', {}).get('name', {})) or cid
    pt, pubs = None, []
    while True:
        u = f'{api}/users/{uid}/channels/{cid}/publications?pageSize=300' + (f'&pageToken={pt}' if pt else '')
        r = get(u); pubs += r.get('documents', []); pt = r.get('nextPageToken')
        if not pt: break
    print(f"\n{'='*78}\nCANAL «{cname}»  {cid}   — {len(pubs)} publicaciones\n")
    for doc in sorted(pubs, key=lambda d: dec(d.get('fields', {}).get('name', {})) or ''):
        d = {k: dec(v) for k, v in doc.get('fields', {}).items()}
        mods = d.get('modules', {})
        m = lambda n: mods.get(str(n), {}).get('data') or {}
        m3 = m(3)
        tipo = m3.get('type') or '(sin type)'
        carrusel = tipo == 'carousel'
        media = (isurl(m(12).get('path')) or any(isurl(x) for x in (m(12).get('images') or []) if isinstance(x, str)) if carrusel
                 else isurl(m(13).get('path')) or isurl(m(14).get('path')))
        copy = bool((m(15).get('title') or '').strip() or (m(15).get('description') or '').strip())
        recs = m(5).get('recordings') or []
        recs_ok = any(isurl(r if isinstance(r, str) else (r or {}).get('path') or (r or {}).get('url')) for r in recs)
        stage = 'finished' if (media and copy) else ('recorded' if recs_ok else 'brokenDown')
        tot[stage] += 1
        mods_ok = sorted((k for k, v in mods.items() if v.get('status') == 'complete'), key=lambda x: int(x))
        print(f"[{stage:10}] {d.get('name')}")
        print(f"             pid={doc['name'].split('/')[-1]}  type={tipo}  modulos_ok={','.join(mods_ok)}")
        print(f"             media={media} copy={copy} grabaciones={len(recs)} (con url: {recs_ok})")
print('\n' + '=' * 78)
print('TOTAL:', tot)
