// Renombra la publicación 55 (name + modules.3.data.name). Uso: rename_55.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'zKQDbs5B68wbD45n6014';
const NOMBRE = '55 · Correa de hombros (オープンショルダーストラップ) — «No compren la imitación»';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
console.log('name actual:', doc.fields.name.stringValue, '| m3.name actual:', dec(doc.fields.modules.mapValue.fields['3']).data.name);
if (!WRITE) { console.log('DRY-RUN -> nuevo:', NOMBRE); process.exit(0); }
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=name&updateMask.fieldPaths=${encodeURIComponent('modules.`3`.data.name')}&updateMask.fieldPaths=updatedAt`, {
  method: 'PATCH', headers: auth,
  body: JSON.stringify({fields: {name: {stringValue: NOMBRE}, modules: {mapValue: {fields: {'3': {mapValue: {fields: {data: {mapValue: {fields: {name: {stringValue: NOMBRE}}}}}}}}}}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
console.log('relectura -> name:', back.fields.name.stringValue, '| m3.name:', dec(back.fields.modules.mapValue.fields['3']).data.name);
