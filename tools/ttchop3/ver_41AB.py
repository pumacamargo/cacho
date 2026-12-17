#!/usr/bin/env python3
# Datos del 41 A y 41 B para escribirle su copy propio al B.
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
for pid in ['tiktok-7714187206834900232', 'tiktok-7714187206834900232-B']:
    j = json.load(urllib.request.urlopen(urllib.request.Request(api + pid, headers={'Authorization': 'Bearer ' + tok})))
    d = {k: dec(v) for k, v in j['fields'].items()}
    m = d.get('modules', {})
    g = lambda n: (m.get(str(n), {}).get('data') or {})
    print('=' * 78)
    print(d.get('name'), '|', pid, '| published:', d.get('published'))
    print('  m3 :', json.dumps({k: v for k, v in g(3).items() if k in ('type', 'language', 'name', 'reference', 'targetDuration')}, ensure_ascii=False))
    print('  m6 :', json.dumps({k: g(6).get(k) for k in ('productId', 'price', 'sold', 'name')}, ensure_ascii=False)[:300])
    for v in (g(8).get('versions') or []):
        print(f"  m8 {v.get('id')} [{v.get('language','?')}]:", json.dumps(v.get('script'), ensure_ascii=False)[:600])
    print('  m8 approved:', g(8).get('approvedVersion'))
    print('  m11 captions:', json.dumps([c.get('text') for c in (g(11).get('captions') or [])], ensure_ascii=False))
    print('  m12:', json.dumps({k: g(12).get(k) for k in ('texto', 'cuadro', 'nota')}, ensure_ascii=False)[:260])
    print('  m15:', json.dumps(g(15), ensure_ascii=False)[:400])
    print('  m13:', json.dumps({k: g(13).get(k) for k in ('bytes', 'frames', 'duration', 'note')}, ensure_ascii=False)[:220])
