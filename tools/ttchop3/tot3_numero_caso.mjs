// Pone el número de caso al inicio del nombre de una publicación de ttchop3.
// Uso: node tot3_numero_caso.mjs <pid>=<NN> [<pid>=<NN> ...] [--write]
// Guarda el nombre anterior en ../backup_nombres_<fecha>.json
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const cid = process.env.CANAL || 'Fbf0gEmVBtRtNbe6NP6M';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const auth = {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token};
const WRITE = process.argv.includes('--write');
const pares = process.argv.slice(2).filter(a => a.includes('=') && !a.startsWith('--')).map(a => a.split('='));
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));
const backup = {};
for (const [pid, nn] of pares) {
  const base = `users/${uid}/channels/${cid}/publications/${pid}`;
  const d = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
  if (!d.name) { console.log(`✗ ${pid}: no existe`); continue; }
  const limpio = d.name.replace(/^\d+\s*[·\-–—]\s*/, '');
  const nuevo = `${nn} · ${limpio}`;
  console.log(`${pid}\n   antes:  ${d.name}\n   después: ${nuevo}`);
  backup[pid] = {antes: d.name, despues: nuevo};
  if (!WRITE) continue;
  const mods = d.modules || {};
  if (mods['3']?.data) mods['3'].data.name = nuevo;
  const r = await fetch(`${api}/${base}?updateMask.fieldPaths=name&updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
    {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'},
     body: JSON.stringify({fields: {name: {stringValue: nuevo}, modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
  console.log('   PATCH:', r.status);
  if (!r.ok) console.log('   ', (await r.text()).slice(0, 200));
}
function enc(v) {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
}
await fs.writeFile(`/root/backup_nombres_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup, null, 1));
console.log(WRITE ? '\nescrito. respaldo en /root/backup_nombres_*.json' : '\n(dry-run)');