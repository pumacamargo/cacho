// Marca como APROBADOS los 4 copy propuestos (Arturo: «lo que tú me recomiendes», 2026-12-17).
// No cambia títulos ni hashtags: solo la nota, que es la que dice si están aprobados o en propuesta.
//   node aprobar_4copys.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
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
const PIDS = [
  'tiktok-7713361824346852626-B',
  'tiktok-7713361824346852626-C',
  'tiktok-7715482989517458695-C',
  'tiktok-7714187206834900232-B',
];
const APROBADO = 'APROBADO por Arturo (2026-12-17), que delegó la decisión con «lo que tú me recomiendes». ';
for (const pid of PIDS) {
  const base = `users/${uid}/channels/${cid}/publications/${pid}`;
  const get = async () => Object.fromEntries(Object.entries(((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {})).map(([k, v]) => [k, dec(v)]));
  const doc = await get();
  if (!doc.modules || !doc.modules['15']) { console.log(`!! ${pid} no tiene m15`); continue; }
  const d15 = doc.modules['15'].data;
  const notaPrevia = String(d15.nota || '').replace(/^APROBADO[^.]*\.\s*/, '');
  const notaNueva = APROBADO + notaPrevia;
  console.log(`\n· ${doc.name}`);
  console.log(`   título   : ${d15.title}`);
  console.log(`   hashtags : ${d15.hashtags}`);
  console.log(`   nota     : ${notaNueva.slice(0, 120)}…`);
  if (!WRITE) continue;
  const mods = doc.modules;
  mods['15'] = {status: 'complete', data: {...d15, nota: notaNueva}};
  const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
    {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
  const back = await get();
  console.log(`   PATCH ${r.status} → releído: ${back.modules['15'].data.nota.slice(0, 40)}… | título intacto: ${back.modules['15'].data.title === d15.title}`);
}
if (!WRITE) console.log('\n(dry-run)');
