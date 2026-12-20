// Ranking de publicaciones de Hamaca Shop (ttchop3) por vistas, con la captura MÁS RECIENTE de metrics[].
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const api = `https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/users/${uid}/channels/${cid}`;
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;

const filas = [];
let token = null;
do {
  const u = `${api}/publications?pageSize=200&mask.fieldPaths=name&mask.fieldPaths=published&mask.fieldPaths=status&mask.fieldPaths=metrics` + (token ? `&pageToken=${encodeURIComponent(token)}` : '');
  const j = await (await fetch(u, {headers: auth})).json();
  for (const d of (j.documents || [])) {
    const id = d.name.split('/').pop();
    const f = Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, dec(v)]));
    const ms = (f.metrics || []).filter(m => typeof m.views === 'number');
    const ult = ms.slice().sort((a, b) => String(a.capturedAt).localeCompare(String(b.capturedAt))).pop();
    filas.push({id, name: f.name || '', published: f.published === true, status: f.status || '',
      capturas: ms.length, views: ult ? ult.views : null, likes: ult ? ult.likes : null,
      comments: ult ? ult.comments : null, shares: ult ? ult.shares : null, favorites: ult ? ult.favorites : null,
      pubAt: ult ? ult.publishedAt : null, capAt: ult ? ult.capturedAt : null, source: ult ? ult.source : null,
      durationS: ult ? ult.durationS : null});
  }
  token = j.nextPageToken;
} while (token);
await fs.writeFile('/root/vistas_hamaca.json', JSON.stringify(filas, null, 1));

const conMetricas = filas.filter(f => f.views !== null).sort((a, b) => b.views - a.views);
console.log(`publicaciones en el canal: ${filas.length} | con métricas: ${conMetricas.length} | sin métricas: ${filas.length - conMetricas.length}`);
console.log(`captura más reciente: ${conMetricas[0]?.capAt} (source ${conMetricas[0]?.source})\n`);
console.log('VISTAS | PUBLICACIÓN'.padEnd(30), '| likes | com | fav | pubAt');
for (const f of conMetricas) {
  console.log(`${String(f.views).padStart(6)} | ${f.id.padEnd(30)} | ${String(f.likes).padStart(5)} | ${String(f.comments).padStart(3)} | ${String(f.favorites).padStart(3)} | ${(f.pubAt || '').slice(0, 10)} | ${f.name.slice(0, 60)}`);
}
console.log('\n=== sin métricas (borradores / carruseles / no publicadas) ===');
for (const f of filas.filter(x => x.views === null)) console.log(`- ${f.id.padEnd(32)} published=${f.published} | ${f.name.slice(0, 70)}`);
