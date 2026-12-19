// Caso 42C: añade la version del guion del producto C (cambian 5 lineas: 4, 7, 9, 11, 12) y propone el copy (m15).
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7716592916902268178-C';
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

const script = (await fs.readFile('/root/work/42_rasuradora_C/guion_C.txt', 'utf8')).trim();
const es = [
  'Esto es falso.', 'Esto también es falso.', 'Esta casi me la creo, pero es la más falsa de todas.',
  'Antes de comprar un shaver multifunción, fíjate en estas tres cosas.',
  'Para que no te pase lo que a mí y acabes cortándote por comprar una falsa.',
  'Falsa.',
  'Primero, que venda de verdad: esta lleva 4.7 mil unidades vendidas.',
  'Segundo.',
  'Que tenga muchas reseñas: 146 reseñas.',
  'Por último, que sea de la tienda oficial.',
  'La original tiene una cuchilla de red (ネット刃) que cuida la piel.',
  'Como sirve para la cara y todo el cuerpo, para que no dudes,',
  'te dejé la original en el carrito naranja de aquí abajo.',
  'Y ahora tiene descuento y envío gratis, así que revísalo antes de que se agote.',
  'Puede que suba de precio.',
];

const d = await get();
console.log('pub:', d.name, '| m8 versiones:', (d.modules['8'].data.versions || []).map(v => v.id).join(','), '| m15:', d.modules['15'].data.title);

const v = {
  id: 'v3', language: 'ja',
  script, es,
  voice: 'PumaVoice01 (eleven_v3)', speed: '1.10x',
  note: 'Variación C (producto Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー): cambian las líneas 4, 7, 9, 11 y 12 respecto al guion del clon (nombre del producto, ventas 2.9千→4.7千, rating/reseñas → solo 146 reseñas porque la ficha del C no trae calificación, 極小ヘッド→ネット刃, 長い毛→顔も全身). Las líneas 1,2,3,5,6,8,10,13,14,15 son del clon y no dependen del producto. Voz REGENERADA entera (toma continua): natural 39.811 s → atempo 1.0996 = 36.206 s, para caer en el montaje del caso (1085 cuadros · 36.167 s) y conservar las ventanas de rótulos.',
  createdAt: new Date().toISOString(),
};
const m8 = d.modules['8'];
const versiones = [...(m8.data.versions || []).filter(x => x.id !== 'v3'), v];
const m8nuevo = {status: 'complete', data: {...m8.data, versions: versiones, approvedVersion: 'v3',
  theme: 'Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー（p_1735290027543529248 · 4.7K vendidas · ¥2,998）— clon del caso 42 adaptado al producto C'}};

const m15 = {
  status: 'complete',
  data: {
    title: '本物はどれ？多機能シェーバー、偽物の見分け方3つ',
    hashtags: '#多機能トリマー #電動シェーバー #ムダ毛処理 #偽物注意 #TikTokショップ',
    title_es: '¿Cuál es la original? Trimmer multiusos: 3 claves para reconocer la falsa',
    nota: 'PROPUESTA pendiente de OK de Arturo. Título PROPIO de la variante C (no repite el del A «メンズシェーバー» ni el del B «全身用ミニシェーバー»): mismo gag (3 comprobaciones) con el producto C. Hashtags del C (multitrimmer unisex). Sin precio, sin porcentaje, sin urgencia.',
  },
};
console.log('m8 -> v3 | m15 ->', m15.data.title);
if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
const mods = d.modules; mods['8'] = m8nuevo; mods['15'] = m15;
const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const b = await get();
console.log('releído | m8:', (b.modules['8'].data.versions || []).map(x => x.id).join(','), '| aprobada:', b.modules['8'].data.approvedVersion, '| m15:', b.modules['15'].data.title);
