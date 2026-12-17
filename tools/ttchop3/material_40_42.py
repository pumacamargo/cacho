#!/usr/bin/env python3
# ¿Queda material para las variaciones que faltan (40 B / 42 C)?
# Lista las grabaciones del módulo 5 con su tag (nombre del producto) por publicación del 40 y del 42.
import json, urllib.request, os
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/'
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'nullValue' in v: return None
    if 'arrayValue' in v: return [dec(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: dec(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
PIDS = ['tiktok-7715482989517458695', 'tiktok-7715482989517458695-C',
        'tiktok-7716592916902268178', 'tiktok-7716592916902268178-A', 'tiktok-7716592916902268178-copy']
for pid in PIDS:
    d = {k: dec(v) for k, v in json.load(urllib.request.urlopen(urllib.request.Request(api + pid, headers={'Authorization': 'Bearer ' + tok}))).get('fields', {}).items()}
    m = d.get('modules', {})
    recs = (m.get('5', {}).get('data') or {}).get('recordings') or []
    print('=' * 78)
    print(d.get('name'), '|', pid, f'| grabaciones: {len(recs)}')
    # agrupa por tag (nombre del producto)
    from collections import Counter
    c = Counter()
    for r in recs:
        t = (r or {}).get('tag') if isinstance(r, dict) else None
        c[(t or '(sin tag)')[:70]] += 1
    for t, n in c.items():
        print(f'    {n:> pinch}  {t}'.replace('pinch', '2') if False else f'    {n:>2}  {t}')
    # ¿los paths son URLs?
    urls = sum(1 for r in recs if isinstance(r, dict) and str(r.get('path') or r.get('url') or '').startswith('http'))
    print(f'    con URL http: {urls}/{len(recs)}')
    m7 = (m.get('7', {}).get('data') or {})
    print('    m7 mapping:', json.dumps(m7, ensure_ascii=False)[:200])
