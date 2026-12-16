// Read-back del caso tiktok-7684309639982337301: módulos, archivos (HEAD) y copy.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'tiktok-7684309639982337301';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;

const url = `${api}/users/${uid}/channels/${cid}/publications/${pid}`;
const r = await fetch(url, {headers: auth});
if (!r.ok) { console.log('ERROR', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
const d = await r.json();
const F = Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, dec(v)]));
console.log('publicación:', F.name || '(sin name)');
console.log('published:', F.published, '· coverUrl:', (F.coverUrl || '').slice(0, 70));
const mods = F.modules || {};
const nums = Object.keys(mods).map(Number).sort((a, b) => a - b);
console.log('\nnº  estado      detalle');
const urls = [];
for (const n of nums) {
  const m = mods[n], dt = m?.data || {};
  let det = '';
  if (n === 2) { det = `ref ${dt.path ? 'path' : (dt.mp4 || dt.url || '')}`.trim(); det = 'referencia: ' + (dt.path || dt.url || dt.mp4 || '(sin url)'); }
  if (n === 4) det = `${(dt.shots || []).length} tomas`;
  if (n === 5) det = `${(dt.grabaciones || dt.recordings || []).length || Object.keys(dt).length} grabaciones`;
  if (n === 6) det = `${dt.nombre || dt.producto || ''} ${dt.precio || ''}`;
  if (n === 8) det = `${(dt.script || dt.lines || []).length} lineas`;
  if (n === 9) det = `${(dt.voices || dt.voces || []).length || ''} voces`;
  if (n === 11) det = `${(dt.captions || []).length} rotulos`;
  if (n === 13) det = `${dt.width}x${dt.height} ${dt.duration}s ${(((dt.bytes || 0)) / 1e6).toFixed(1)}MB`;
  if (n === 15) det = dt.title || '';
  console.log(`${String(n).padEnd(3)} ${(m?.status || '?').padEnd(11)} ${det}`);
  const p = dt.path || dt.url || dt.portada || dt.postPath;
  if (p && /^https?:/.test(p)) urls.push([n, p]);
  if (Array.isArray(dt.grabaciones || dt.recordings)) for (const g of (dt.grabaciones || dt.recordings)) if (g?.path) urls.push([n, g.path]);
}
console.log('\n--- HEAD de archivos ---');
for (const [n, u] of urls) {
  try { const h = await fetch(u, {method: 'HEAD'}); console.log(`m${n} ${h.status} ${h.headers.get('content-type')} ${h.headers.get('content-length')}`); }
  catch (e) { console.log(`m${n} ERROR ${e.message}`); }
}
const m15 = mods[15]?.data || {};
console.log('\nm15 title   :', m15.title);
console.log('m15 hashtags:', m15.hashtags);
const m13 = mods[13]?.data || {};
console.log('m13:', m13.width + 'x' + m13.height, m13.fps + 'fps', m13.duration + 's', m13.frames + ' cuadros', (((m13.bytes || 0)) / 1e6).toFixed(1) + 'MB');
