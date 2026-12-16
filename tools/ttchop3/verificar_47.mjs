// Read-back del caso 47: módulos, archivos (HEAD), copy y reparto.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'I3ltze63FZNXi6qWfhqw';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const auth = {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token};
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const d = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
if (!d.fields) { console.log('ERROR:', JSON.stringify(d).slice(0, 200)); process.exit(1); }
const F = Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, dec(v)]));
console.log('publicación:', F.name);
console.log('published:', F.published, '| cover set:', !!F.coverUrl, '| createdAt:', F.createdAt);
const mods = F.modules || {};
console.log('\nnº  estado      detalle');
const urls = [];
for (const n of Object.keys(mods).map(Number).sort((a, b) => a - b)) {
  const m = mods[n], dt = m?.data || {};
  let det = '';
  if (n === 2) det = `${(dt.files || []).length} grabaciones · ${dt.resolution} · ${(dt.size / 1e6).toFixed(1)}MB`;
  if (n === 4) det = `${(dt.shots || []).length} tomas · ${(dt.lines || []).length} líneas`;
  if (n === 6) det = `${dt.productId} · ${dt.price} · ${dt.sold} vendidos · ${dt.reviews} reseñas`;
  if (n === 8) det = `${(dt.versions?.[0]?.script || '').split('\n').length} líneas (${dt.approvedVersion})`;
  if (n === 9) det = `${dt.voice} @${dt.speed}× · ${dt.model}`;
  if (n === 11) det = `${(dt.captions || []).length} rótulos`;
  if (n === 13) det = `${dt.width}x${dt.height} · ${dt.duration}s · ${dt.frames} cuadros · ${((dt.bytes || 0) / 1e6).toFixed(1)}MB`;
  if (n === 15) det = dt.title || '';
  console.log(`${String(n).padEnd(3)} ${(m?.status || '?').padEnd(11)} ${det}`);
  for (const p of [dt.path, dt.portada, dt.postPath]) if (p && /^https?:/.test(p)) urls.push([n, p]);
}
console.log('\n--- HEAD ---');
for (const [n, u] of urls) {
  try { const h = await fetch(u, {method: 'HEAD'}); console.log(`m${n}: ${h.status} ${h.headers.get('content-type')} ${(((h.headers.get('content-length')) || 0) / 1e6).toFixed(1)}MB`); }
  catch (e) { console.log(`m${n}: ERROR ${e.message}`); }
}
const m9 = mods['9']?.data || {}, m11 = mods['11']?.data || {}, m15 = mods['15']?.data || {};
console.log('\nm9 nota:', (m9.note || '').slice(0, 200));
console.log('m11 captions:', (m11.captions || []).map(c => `${c.text} [${c.start}-${c.end}]`).join(' | '));
console.log('m15:', m15.title, '|', m15.hashtags);
