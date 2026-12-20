// Caso 41C: añade el guion de la variante C (v2 + v2_es) y el copy (m15) a la publicación …-C.
// Uso: node m8m15_41C.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7714187206834900232-C';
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
const get = async () => campos((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields || {});

const script = [
  'これは偽物、これも偽物…危うく信じるところでしたが、これも偽物です。',
  'これが本物のXREALです。',
  'かけた瞬間、視界いっぱいに147インチの映画館。',
  '120Hzのなめらかさで、動きもくっきり。ここが本物の分かれ目。',
  'しかも62gと軽くて、長時間でも疲れません。',
  '買うなら、ちゃんとした販売元のショップから。安いだけの出品は避けて。',
  '下のカートへ。',
  '小さい画面とはおさらば。',
].join('\n');
const es = [
  'Esto es falso, esto también… casi me la creo, pero esto también es falso.',
  'Estos son los XREAL de verdad.',
  'En el momento en que te los pones, un cine de 147 pulgadas llena tu vista.',
  'Con 120Hz todo se mueve suave y nítido. Aquí se ve si es el original.',
  'Y pesan solo 62g: puedes llevarlos horas sin cansarte.',
  'Compra siempre en una tienda oficial; evita los listados que solo son baratos.',
  'Al carrito de abajo.',
  'Adiós a la pantallita.',
].join('\n');

const d = await get();
console.log('pub:', d.name, '| m8 versiones:', (d.modules['8'].data.versions || []).map(v => v.id).join(','), '| m15:', d.modules['15'].data.title);

const ahora = new Date().toISOString();
const m8 = d.modules['8'];
const versiones = [
  ...(m8.data.versions || []).filter(x => !['v2', 'v2_es'].includes(x.id)),
  {id: 'v2', language: 'ja', script, createdAt: ahora},
  {id: 'v2_es', script: es, createdAt: ahora},
];
const m8nuevo = {status: 'complete', data: {...m8.data, versions: versiones, approvedVersion: 'v2',
  theme: 'XREAL xbx a01+（ARグラス）— variación C del caso 41 (mismo material y mismas duraciones: orden 1·2·6·4·3·5·7·8, gancho intacto)'}};

const m15 = {
  status: 'complete',
  data: {
    title: 'これが本物。目の前に147インチの映画館',
    hashtags: '#ARグラス #スマートグラス #XREAL #映画館 #TikTokショップ',
    title_es: 'Estos sí son los de verdad: un cine de 147 pulgadas delante de tus ojos',
    nota: 'PROPUESTA pendiente de OK de Arturo. Título PROPIO de la variante C: no repite el del A («偽物に注意。ARグラスを買う前に見る2つ») ni el del B («かけた瞬間、目の前に147インチ。それでも偽物に注意»); aquí el ángulo es "esto sí es el original" + el cine de 147". Sin precio, sin porcentaje, sin urgencia.',
  },
};
console.log('m8 -> v2 | m15 ->', m15.data.title);
if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
const mods = d.modules; mods['8'] = m8nuevo; mods['15'] = m15;
const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const b = await get();
console.log('releído | m8:', (b.modules['8'].data.versions || []).map(x => x.id).join(','), '| aprobada:', b.modules['8'].data.approvedVersion, '| m15:', b.modules['15'].data.title);
