// Escribe el módulo 6 (producto) de tiktok-7684309639982337301 con la ficha del catálogo.
// Uso: producto_7684.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'tiktok-7684309639982337301';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

const PR = 'p_1738069904921036492';   // インビジブルオープンショルダーストラップ
const p = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/products/${PR}`, {headers: auth})).json()).fields).map(([k, v]) => [k, dec(v)]));
const m6 = {
  name: p.name, productId: p.productId || PR.replace('p_', ''), url: p.url || `https://shop.tiktok.com/jp/pdp/${PR.replace('p_', '')}`,
  store: 'TikTok Shop', price: p.price?.replace(/\s+/g, ' ').replace('円', '¥').trim(), sold: p.sold, reviews: p.reviews, rating: p.rating, image: p.image,
  affiliateUrl: '', sku: '', extensionData: {},
  note: 'Ficha del catálogo del canal, tomada del producto インビジブルオープンショルダーストラップ (el único de postura/hombros del catálogo y el mismo que usó el caso 49). ASUNCIÓN A CONFIRMAR con Arturo: es el producto de esta recreación (el molde @elcapitanc1 habla de un «corrector de postura» y sus grabaciones muestran el arnés puesto en los hombros). Si el producto correcto es otro, hay que agregarlo al catálogo y cambiar este módulo.',
};
console.log('m6:', JSON.stringify({productId: m6.productId, name: m6.name.slice(0, 70), price: m6.price, sold: m6.sold}));
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
mods['6'] = {status: 'complete', data: m6};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log('módulos:', Object.entries(back).map(([k, v]) => k + ':' + v.status).join(' '));
console.log('m6 leído:', JSON.stringify(back['6'].data.productId), back['6'].data.price, back['6'].data.sold);
