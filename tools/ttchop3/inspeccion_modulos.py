#!/usr/bin/env python3
# Mira POR DENTRO qué tienen los módulos de 4 publicaciones clave: ¿son desmenuzados
# (referencia) o producciones propias? Sirve para decidir si la app las cuenta bien como «terminadas».
import json, urllib.request, os
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/'
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'nullValue' in v: return None
    if 'arrayValue' in v: return [dec(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: dec(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
casos = [
    ('myBVTyPzu5Z5Rg0OKyOg', 'Dn8z3y6fommekvZk02YL', 'Hamaca Azul · desmenuzado 3,8,12,13,14,15'),
    ('7TLUfw9lTfP7PYVUj4ID', 'LDenY9ZusoihU33nFvnz', 'Totocha · desmenuzado 3,8,12,13,14,15'),
    ('Fbf0gEmVBtRtNbe6NP6M', 'tiktok-7684309639982337301', 'Hamaca Shop · «Referencia @elcapitanc1» (la app dice TERMINADO)'),
    ('Fbf0gEmVBtRtNbe6NP6M', 'tiktok-7716249805437029650', 'Hamaca Shop · Rasuradora 12en1 (solo 2,3,4)'),
]
for cid, pid, label in casos:
    j = json.load(urllib.request.urlopen(urllib.request.Request(api + cid + '/publications/' + pid, headers={'Authorization': 'Bearer ' + tok})))
    d = {k: dec(v) for k, v in j['fields'].items()}
    m = d.get('modules', {})
    print('=' * 78)
    print(label, '|', d.get('name'))
    for k in sorted(m, key=lambda x: int(x)):
        dd = m[k].get('data') or {}
        short = {}
        for kk in dd:
            v = dd[kk]
            short[kk] = ('[' + str(len(v)) + ']' if isinstance(v, list) else '{...}' if isinstance(v, dict) else str(v)[:70])
        print('  m%-2s %-8s :: %s' % (k, m[k].get('status'), json.dumps(short, ensure_ascii=False)[:420]))
