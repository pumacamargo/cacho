// 40 C — dos arreglos reales:
//  1) m8: no había ninguna versión que dejara constancia de la revisión «claim por claim» (el guion del A vale
//     para el C: malla/sin rastrillos/recargable son del vídeo, no del producto). El `theme` seguía diciendo
//     «producto A».
//  2) m15: el C compartía el título EXACTO con el A (dos publicaciones distintas con el mismo título).
// Uso: node upd_40C.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7715482989517458695-C';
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

const doc = await get();
console.log('publicación:', doc.name);
const mods = doc.modules;
const g = mods['8'].data;
const v1 = (g.versions || [])[0];
console.log('\nANTES  m8 versiones:', g.versions.map(v => v.id).join(','), '| approved:', g.approvedVersion);
console.log('ANTES  m8 theme:', g.theme);
console.log('ANTES  m8 v1 note:', v1.note);
console.log('ANTES  m15:', JSON.stringify(mods['15'].data));

const v2 = {
  id: 'v2', createdAt: new Date().toISOString(), language: 'ja', voice: v1.voice, speed: v1.speed,
  script: v1.script, es: v1.es,
  note: 'Guion revisado claim por claim para el producto C (多機能トリマー 男女兼用): «lo que toca la piel es la malla y no la cuchilla», «sin rastrillos» y «recargable» son del VÍDEO y valen igual para el C → SIN cambios de guion, voz, rótulos (11) ni texto de portada. Solo cambian el producto (6) y el montaje (13/14). Fijado aquí para que no se confunda con «guion pendiente».'
};
const themeN = 'Devolución fingida (el guion no depende del producto): variante C con el mismo guion y la misma voz que el A; cambian el producto (6) y el montaje (13/14).';
const m15n = {
  title: '顔も全身もこれ1台。返品する理由は商品じゃなくて、定価で買った日にセールになってただけ',
  title_es: 'Una sola máquina para cara y cuerpo: la razón para devolverla no es el producto, es que la compré a precio de lista y ese día la pusieron en oferta.',
  hashtags: mods['15'].data.hashtags,
  nota: 'PROPUESTA (ajustada 2026-12-17). Antes el C compartía el TÍTULO EXACTO con el A (misma cadena) — dos publicaciones distintas con el mismo título no conviene. Se mantiene el gag del vídeo y se añade el gancho del producto C (顔も全身もこれ1台). Sin precio, sin porcentaje, sin urgencia. Hashtags ya eran los del C (男女兼用).'
};
console.log('\nDESPUES m8 versiones:', [...g.versions.map(v => v.id), 'v2'].join(','), '| approved: v2');
console.log('DESPUES m15 title:', m15n.title);

if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
mods['8'] = {status: 'complete', data: {...g, versions: [...g.versions.filter(x => x.id !== 'v2'), v2], approvedVersion: 'v2', theme: themeN}};
mods['15'] = {status: 'complete', data: m15n};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('\nPATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 400)); process.exit(1); }
const back = await get();
console.log('releído m8:', back.modules['8'].status, '| approved:', back.modules['8'].data.approvedVersion, '| versiones:', back.modules['8'].data.versions.map(v => v.id).join(','));
console.log('releído m8 theme:', back.modules['8'].data.theme);
console.log('releído m15:', back.modules['15'].status, '|', back.modules['15'].data.title);
console.log('releído m15 hashtags:', back.modules['15'].data.hashtags);
