// Detalle completo del m4 del caso 47 (transcripción, tomas, límites) + duraciones reales de las 12 grabaciones.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const F = Object.fromEntries(Object.entries((await (await fetch(api + '/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/I3ltze63FZNXi6qWfhqw', {headers: auth})).json()).fields).map(([k, v]) => [k, dec(v)]));
const m4 = F.modules['4'].data;
console.log('=== TRANSCRIPCIÓN COMPLETA ===');
console.log(m4.transcription);
console.log('\n=== LÍMITES ===');
console.log(JSON.stringify(m4.limits, null, 1)?.slice(0, 1500));
console.log('\n=== LINES ===');
for (const l of (m4.lines || [])) console.log(JSON.stringify(l));
console.log('\n=== TOMAS (completas) ===');
for (const s of (m4.shots || [])) {
  console.log(`--- toma ${s.number} [${JSON.stringify(s.timeRange)}] ${s.framing || ''} / ${s.angle || ''} / ${s.movement || ''}`);
  console.log('   ', s.description);
  if (s.frames) console.log('    frames:', s.frames.length, (s.frames[0] || '').slice(0, 100));
}
console.log('\n=== m2 files (duraciones reales vía ffprobe) ===');
for (const f of (F.modules['2'].data.files || [])) console.log(' ', f.name, `${f.width}x${f.height}`, (f.bytes / 1e6).toFixed(1) + 'MB', f.duration || '');
