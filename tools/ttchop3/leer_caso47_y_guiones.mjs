// Lee la publicación 47 (Squishies) y recoge los guiones (m8) anteriores del canal Hamaca Shop.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const CH = '/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M';
const P = api + CH + '/publications/';
const doc = async u => Object.fromEntries(Object.entries((await (await fetch(u, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));

const modo = process.argv[2] || 'todo';

if (modo === '47' || modo === 'todo') {
  const F = await doc(P + 'I3ltze63FZNXi6qWfhqw');
  console.log('### CASO 47 ·', F.name, '| published:', F.published);
  console.log('notes:', (F.notes || '').slice(0, 300));
  for (const n of Object.keys(F.modules).sort((a, b) => a - b)) {
    const m = F.modules[n]; if (!m || m.status !== 'complete') continue;
    const dt = m.data || {};
    console.log(`\n-- m${n} (complete) claves:`, Object.keys(dt).join(', '));
    if (n === '2') {
      console.log('   path:', decodeURIComponent((dt.path || '').split('/o/')[1] || '').split('?')[0]);
      console.log('   resolution:', dt.resolution, '| duration:', dt.duration, '| size:', dt.size, '| files:', (dt.files || []).length);
      for (const [i, f] of (dt.files || []).entries()) console.log(`     [${i}] ${f.name} ${f.width}x${f.height} ${f.bytes} bytes`);
    }
    if (n === '3') console.log('  ', JSON.stringify(dt).slice(0, 500));
    if (n === '4') {
      console.log('   lines:', (dt.lines || []).length, '| shots:', (dt.shots || []).length, '| editPlan:', (dt.editPlan || []).length);
      console.log('   transcription:', (dt.transcription || '').slice(0, 400));
      for (const s of (dt.shots || [])) console.log(`     toma ${s.number} [${JSON.stringify(s.timeRange)}] ${s.framing || ''} · ${(s.description || '').slice(0, 150)}`);
      console.log('   html:', (dt.html || {}).url || '(sin html)');
    }
  }
}

if (modo === 'guiones' || modo === 'todo') {
  console.log('\n\n=================== GUIONES (m8) DEL CANAL ===================');
  const lista = await (await fetch(`${api}${CH}/publications?pageSize=100`, {headers: auth})).json();
  for (const d of (lista.documents || [])) {
    const F = Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, dec(v)]));
    const m8 = F.modules?.[8]; if (!m8 || m8.status !== 'complete') continue;
    const pid = d.name.split('/').pop();
    console.log(`\n#### ${pid} · ${F.name}`);
    const vs = (m8.data.versions) || [];
    for (const v of vs) {
      console.log(`  [${v.id || v.language || '?'}]`);
      if (v.original_es) console.log('   original_es:', JSON.stringify(v.original_es).slice(0, 600));
      if (v.es) console.log('   es:', JSON.stringify(v.es).slice(0, 600));
      if (v.script) console.log('   script(JP):', JSON.stringify(v.script).slice(0, 700));
      if (v.note) console.log('   note:', String(v.note).slice(0, 200));
    }
    if (m8.data.theme) console.log('  theme:', String(m8.data.theme).slice(0, 200));
    if (m8.data.approvedVersion) console.log('  approvedVersion:', m8.data.approvedVersion);
  }
}
