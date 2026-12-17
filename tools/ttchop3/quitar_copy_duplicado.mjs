// Deja la publicación «copiada» como si fuera solo un desmenuzado (sin copy), para que tt3 no la cuente
// como Terminada. Respalda el copy anterior en /root/work/33_pelapapas_C/backup_copy_<pid>.json
//   node quitar_copy_duplicado.mjs tiktok-…-copy [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = process.argv[2];
const WRITE = process.argv.includes('--write');
if (!pid) { console.error('falta el pid'); process.exit(1); }
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const enc = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.filter(x => x !== undefined).map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, enc(x)]))}};
};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const get = async () => Object.fromEntries(Object.entries(((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {})).map(([k, v]) => [k, dec(v)]));
const isurl = (x) => typeof x === 'string' && x.startsWith('http');
const stage = (d) => {
  const m = d.modules || {}, g = (n) => m[String(n)]?.data || {};
  const media = isurl(g(13).path) || isurl(g(14).path);
  const copy = !!((g(15).title || '').trim() || (g(15).description || '').trim());
  const recs = (g(5).recordings || []).some((r) => isurl(typeof r === 'string' ? r : (r?.path || r?.url)));
  return (media && copy) ? 'finished' : recs ? 'recorded' : 'brokenDown';
};

const doc = await get();
console.log('publicación:', doc.name, '|', pid);
console.log('stage ANTES :', stage(doc));
const m15 = doc.modules['15'];
console.log('m15 ANTES   :', JSON.stringify(m15));

if (!WRITE) { console.log('\n(dry-run) — con --write se respalda el m15 y se deja vacío/pending.'); process.exit(0); }
const backup = `/root/work/33_pelapapas_C/backup_copy_${pid}.json`;
await fs.writeFile(backup, JSON.stringify({pid, name: doc.name, m15, savedAt: new Date().toISOString()}, null, 1));
console.log('respaldo    :', backup);

const mods = doc.modules;
mods['15'] = {status: 'pending', data: {}};   // como una publicación que solo tiene el desmenuzado
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const back = await get();
console.log('m15 DESPUES :', JSON.stringify(back.modules['15']));
console.log('stage DESPUES:', stage(back));
console.log('m13 sigue teniendo el video:', isurl(back.modules['13']?.data?.path), '| grabaciones m5:', (back.modules['5']?.data?.recordings || []).length);
