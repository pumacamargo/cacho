// Baja las 12 grabaciones del caso 47 a /root/caso47/ y arma hojas de contacto para analizarlas.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;

const dir = '/root/caso47/media';
await fs.mkdir(dir, {recursive: true});
const F = Object.fromEntries(Object.entries((await (await fetch(api + '/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/I3ltze63FZNXi6qWfhqw', {headers: auth})).json()).fields).map(([k, v]) => [k, dec(v)]));
const files = F.modules['2'].data.files;
console.log('archivos declarados:', files.length);
for (const [i, f] of files.entries()) {
  const dest = `${dir}/${String(i + 1).padStart(2, '0')}_${f.name}`;
  try { const s = await fs.stat(dest); if (s.size === f.bytes) { console.log(`  [${i + 1}] ya está (${(s.size / 1e6).toFixed(1)}MB)`); continue; } } catch {}
  const r = await fetch(f.url);
  if (!r.ok) { console.log(`  [${i + 1}] FALLO descarga ${f.name}: ${r.status}`); continue; }
  await fs.writeFile(dest, Buffer.from(await r.arrayBuffer()));
  console.log(`  [${i + 1}] bajado ${f.name} (${((await fs.stat(dest)).size / 1e6).toFixed(1)}MB)`);
}
// ficha del producto desde las publicaciones hermanas (51 y el carrusel de squishies)
for (const pid of ['LwwI12wLuQGQLsSrbiPd', 'carousel-1735477978855147359']) {
  const d = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/${pid}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
  const m6 = d.modules?.['6']?.data;
  console.log(`\n### m6 de ${pid} (${d.name})`);
  if (m6) console.log(JSON.stringify(m6, null, 1).slice(0, 1200)); else console.log('(sin m6)');
}
