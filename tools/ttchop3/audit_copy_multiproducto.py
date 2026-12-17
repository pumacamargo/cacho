#!/usr/bin/env python3
# Audita las publicaciones multiproducto (m3.multiproduct) de todos los canales:
# ¿el m15 (copy) y el m8 (guion) son del producto de ESA variante o heredaron los de la madre?
import json, urllib.request, os, re
from collections import defaultdict
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents'
H = {'Authorization': 'Bearer ' + tok}
def get(u):
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=H)))
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'doubleValue' in v: return v['doubleValue']
    if 'arrayValue' in v: return [dec(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: dec(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1'
rows = []
for ch in get(f'{api}/users/{uid}/channels?pageSize=100').get('documents', []):
    cid = ch['name'].split('/')[-1]
    cname = dec(ch.get('fields', {}).get('name', {})) or cid
    pt, pubs = None, []
    while True:
        u = f'{api}/users/{uid}/channels/{cid}/publications?pageSize=300' + (f'&pageToken={pt}' if pt else '')
        r = get(u); pubs += r.get('documents', []); pt = r.get('nextPageToken')
        if not pt: break
    for doc in pubs:
        d = {k: dec(v) for k, v in doc.get('fields', {}).items()}
        mods = d.get('modules', {})
        m3 = mods.get('3', {}).get('data') or {}
        s5 = json.dumps(mods.get('5', {}).get('data') or {}, ensure_ascii=False)
        if not (m3.get('multiproduct') is True or re.search('マルチ|multiprod', s5)): continue
        m6 = mods.get('6', {}).get('data') or {}
        m8 = mods.get('8', {}).get('data') or {}
        m15 = mods.get('15', {}).get('data') or {}
        rows.append({'ch': cname, 'pid': doc['name'].split('/')[-1], 'name': d.get('name', ''),
                     'price': m6.get('price'), 'prodId': m6.get('productId'),
                     'prodNote': (m6.get('note') or '')[:60],
                     'm15': (m15.get('title') or '—'), 'hashtags': m15.get('hashtags') or '—',
                     'm8': m8.get('approvedVersion'), 'm8n': len(m8.get('versions') or [])})
print(f'multiproducto: {len(rows)} publicaciones\n')
for r in sorted(rows, key=lambda x: x['name']):
    print(f"· {r['name']}")
    print(f"    {r['ch']} · {r['pid']}")
    print(f"    m6: {r['prodId']} {r['price']} — {r['prodNote']}")
    print(f"    m8: {r['m8']} ({r['m8n']} versiones)   m15: {r['m15']}")
    print(f"    #: {r['hashtags']}")
g = defaultdict(list)
for r in rows:
    g[re.sub(r'(?i)(-copy)$', '', re.sub(r'-[A-C]$', '', r['pid']))].append(r)
print('\n== variantes del mismo caso base: ¿cuántos títulos distintos? ==')
for b, rs in sorted(g.items()):
    ts = {x['m15'] for x in rs}
    flag = '  <-- COMPARTEN TÍTULO' if len(ts) < len(rs) else ''
    print(f"\n  {b} -> {len(rs)} variantes, {len(ts)} títulos distintos{flag}")
    for x in rs: print(f"     {x['pid'].split('-')[-1]:>6}  {x['m15'][:60]}")
