#!/usr/bin/env python3
# Estado en vivo de las 3 variantes del caso 33 (A/B/C) en ttchop3.
import json, urllib.request, os
tok = json.load(open(os.path.expanduser('~/.config/configstore/firebase-tools.json')))['tokens']['access_token']
api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/'
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'doubleValue' in v: return v['doubleValue']
    if 'arrayValue' in v: return [dec(x) for x in v['arrayValue'].get('values', [])]
    if 'mapValue' in v: return {k: dec(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return None
for tag, pid in [('A','tiktok-7713361824346852626'), ('B','tiktok-7713361824346852626-B'), ('C','tiktok-7713361824346852626-C')]:
    req = urllib.request.Request(api + pid, headers={'Authorization': 'Bearer ' + tok})
    try:
        j = json.load(urllib.request.urlopen(req))
    except Exception as e:
        print(f'\n### {tag} {pid} -> ERROR {e}'); continue
    d = {k: dec(v) for k, v in j.get('fields', {}).items()}
    mods = d.get('modules', {})
    st = '  '.join(f"{k}:{'ok' if mods[k].get('status')=='complete' else mods[k].get('status')}"
                   for k in sorted(mods, key=lambda x: int(x)) if k.isdigit())
    print(f"\n### {tag}  {pid}")
    print('   name:', d.get('name'))
    print('   published:', d.get('published'), '| updateTime:', d.get('updateTime'))
    print('   modulos:', st)
    m13 = mods.get('13', {}).get('data', {})
    m15 = mods.get('15', {}).get('data', {})
    print('   m13 bytes:', m13.get('bytes') or m13.get('size'), '| frames:', m13.get('frames'), '| dur:', m13.get('duration'))
    print('   m15 title:', m15.get('title'), '|', m15.get('hashtags'))
    m9 = mods.get('9', {}).get('data', {})
    print('   m9 voz:', json.dumps(m9, ensure_ascii=False)[:180])
