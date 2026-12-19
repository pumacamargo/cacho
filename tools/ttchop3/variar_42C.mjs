// Caso 42: variación B -> C (la base del caso 42 es la publicación del producto B).
// Copia de tot3_variar_producto.mjs CON el fix del nombre (la base ya termina en « B»).
// Uso: node variar_42C.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const {duplicatePublication} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');

const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const cid = 'Fbf0gEmVBtRtNbe6NP6M';
const srcId = 'tiktok-7716592916902268178';
const letraO = 'B', letraD = 'C', sufijoId = '-C';
const WRITE = process.argv.includes('--write');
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
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));
const get = async (id) => {
  const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${id}`, {headers: auth});
  const j = await r.json();
  if (!r.ok || !j.fields) console.log('GET', id, r.status, JSON.stringify(j).slice(0, 200));
  return campos(j.fields);
};
const objPath = s => { try { return decodeURIComponent(String(s)).match(/o\/([^?]+)/)[1]; } catch { return String(s); } };

const src = await get(srcId);
console.log('origen:', src.name, '| m5:', src.modules['5'].data.recordings.length);

const nameBase = String(src.name).replace(/\s+[ABC]$/, '');
const nameA = `${nameBase} ${letraO}`;
const nameC = `${nameBase} ${letraD}`;
console.log('renombrar original ->', nameA, '| copia ->', nameC);

const srcA = structuredClone(src); srcA.name = nameA;
if (srcA.modules['3']?.data) srcA.modules['3'].data.name = nameA;
const copy = duplicatePublication(srcA, letraD);
copy.name = nameC;
if (copy.modules['3']?.data) copy.modules['3'].data.name = nameC;

const recs = copy.modules['5'].data.recordings;
const fuera = recs.filter(r => r.variant === letraO);
const setFuera = new Set(fuera.map(r => objPath(r.path)));
console.log(`m5: quito ${fuera.length} grabaciones de la serie ${letraO}`);
copy.modules['5'].data.recordings = recs.filter(r => r.variant !== letraO);
const map = copy.modules['7']?.data?.mapping || [];
const mapFuera = map.filter(m => setFuera.has(objPath(m.path)));
console.log(`m7: quito ${mapFuera.length} filas de la serie ${letraO}`);
if (copy.modules['7']?.data) copy.modules['7'].data.mapping = map.filter(m => !setFuera.has(objPath(m.path)));
console.log('copia ->', copy.name, '| m5:', copy.modules['5'].data.recordings.length,
  '| variantes:', [...new Set(copy.modules['5'].data.recordings.map(r => r.variant || '(sin serie)'))].join(','));

if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }

const ahora = new Date().toISOString();
let r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${srcId}?updateMask.fieldPaths=name&updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {name: {stringValue: nameA}, modules: enc(srcA.modules), updatedAt: {stringValue: ahora}}})});
console.log('PATCH original:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }

const nuevoId = `${srcId}${sufijoId}`;
const {id: _i, serverUpdateTime: _s, ...clean} = copy;
const camposDoc = Object.fromEntries(Object.entries(clean).map(([k, v]) => [k, enc(v)]));
r = await fetch(`${api}/users/${uid}/channels/${cid}/publications?documentId=${encodeURIComponent(nuevoId)}`,
  {method: 'POST', headers: auth, body: JSON.stringify({fields: camposDoc})});
console.log('POST copia:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 400)); process.exit(1); }

for (const id of [srcId, nuevoId]) {
  const d = await get(id);
  const vs = [...new Set(d.modules['5'].data.recordings.map(x => x.variant || '(sin serie)'))];
  console.log(`OK ${id} | name="${d.name}" | status=${d.status} published=${d.published} | m5=${d.modules['5'].data.recordings.length} [${vs}] | m3.name="${d.modules['3']?.data?.name}"`);
}
