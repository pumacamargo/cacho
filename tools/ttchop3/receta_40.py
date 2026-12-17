#!/usr/bin/env python3
# Las 8 grabaciones de la SERIE B del caso 40 (para montar la variante 40 B) + la receta del 40 A/C.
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
d = {k: dec(v) for k, v in json.load(urllib.request.urlopen(urllib.request.Request(api + 'tiktok-7715482989517458695', headers={'Authorization': 'Bearer ' + tok}))).get('fields', {}).items()}
m = d.get('modules', {})
recs = (m.get('5', {}).get('data') or {}).get('recordings') or []
print(f'grabaciones del 40 A: {len(recs)}\n')
for i, r in enumerate(recs, 1):
    if not isinstance(r, dict): continue
    tag = (r.get('tag') or '(sin tag)')[:40]
    print(f"  {i:>2}. {tag:<42} name={str(r.get('name'))[:28]:<30} dur={r.get('duration')} bytes={r.get('bytes')}")
    print(f"      url={(r.get('path') or r.get('url') or '')[:110]}")
print('\n--- receta/montaje del 40 A (m13) ---')
print(json.dumps(m.get('13', {}).get('data'), ensure_ascii=False)[:700])
print('\n--- props del 40 A (m11) ---')
print(json.dumps(m.get('11', {}).get('data'), ensure_ascii=False)[:800])
print('\n--- portada del 40 A (m12) ---')
print(json.dumps(m.get('12', {}).get('data'), ensure_ascii=False)[:500])
