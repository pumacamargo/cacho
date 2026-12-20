// Añade a la raíz de la publicación …-C una nota de que es la variación C. Uso: node notas_41C.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7714187206834900232-C';
const WRITE = process.argv.includes('--write');
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const url = `${api}/users/${uid}/channels/${cid}/publications/${pid}`;
const j = await (await fetch(url, {headers: auth})).json();
const d = Object.fromEntries(Object.entries(j.fields || {}).map(([k, v]) => [k, dec(v)]));
const marca = '2026-12-20: VARIACIÓN C (mismo material, orden nuevo 1·2·6·4·3·5·7·8 y guion nuevo salvo la línea 1; gancho intacto).';
const notas = (d.notes || '').includes('VARIACIÓN C') ? d.notes : `${(d.notes || '').trim()}${d.notes ? ' · ' : ''}${marca}`;
console.log('name:', d.name);
console.log('notes actuales:', (d.notes || '(vacío)').slice(0, 200));
console.log('notes nuevas  :', notas.slice(0, 260));
if (!WRITE) { console.log('(dry-run)'); process.exit(0); }
const r = await fetch(`${url}?updateMask.fieldPaths=notes&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {notes: {stringValue: notas}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
const b = Object.fromEntries(Object.entries((await (await fetch(url, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
console.log('releído | notes:', b.notes.slice(-120));
console.log('| published:', b.published, '| metrics:', JSON.stringify(b.metrics), '| cover:', (b.coverUrl || '').slice(-40));
