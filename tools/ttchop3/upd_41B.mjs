// 41 B — copy propio. Compartía el título EXACTO con el 41 A (dos videos distintos con el mismo nombre).
// El B es la variación de reordenamiento: mismo material, pero el payoff de las 147" entra antes que los specs,
// así que el título arranca por el payoff. Uso: node upd_41B.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7714187206834900232-B';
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
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const get = async () => Object.fromEntries(Object.entries(((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {})).map(([k, v]) => [k, dec(v)]));

const m15n = {
  title: 'かけた瞬間、目の前に147インチ。それでも偽物に注意',
  title_es: 'Te los pones y tienes 147 pulgadas delante de los ojos. Pero cuidado con los falsos',
  hashtags: '#ARグラス #スマートグラス #XREAL #偽物注意 #TikTokショップ',
  nota: 'PROPUESTA (2026-12-17). Antes tenía el TÍTULO EXACTO del 41 A (`偽物に注意。ARグラスを買う前に見る2つ`): dos videos distintos con el mismo nombre. El B es la variación de reordenamiento y en su montaje el payoff de las 147" entra ANTES que los specs, así que el título arranca por el payoff y mantiene el gancho del vídeo. Sin precio, sin porcentaje, sin urgencia. Se cambió #ガジェット por #偽物注意 (el vídeo va de eso) para que los dos posts no lleven el mismo bloque.',
};
const doc = await get();
console.log('publicación:', doc.name);
console.log('m15 ANTES :', JSON.stringify(doc.modules['15'].data));
console.log('m15 DESPUES:', JSON.stringify(m15n));
if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
const mods = doc.modules;
mods['15'] = {status: 'complete', data: m15n};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('\nPATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const back = await get();
console.log('releído m15:', back.modules['15'].status, '|', back.modules['15'].data.title);
console.log('releído hashtags:', back.modules['15'].data.hashtags);
console.log('m13 (su video propio) sigue:', (back.modules['13']?.data?.bytes || '') + ' B, ' + (back.modules['13']?.data?.frames || '') + ' cuadros');
