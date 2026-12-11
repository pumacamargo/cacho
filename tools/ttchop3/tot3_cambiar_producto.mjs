// Cambia el módulo 6 (producto) de una publicación al producto de una serie (tag) de sus grabaciones.
// Uso: node tot3_cambiar_producto.mjs <pid> <letraSerie> [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const [pid, letra] = process.argv.slice(2);
const WRITE = process.argv.includes('--write');
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));
const enc = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
};
const get = async p => campos((await (await fetch(`${api}/${p}`, {headers: auth})).json()).fields || {});
const lista = async p => ((await (await fetch(`${api}/${p}`, {headers: auth})).json()).documents || [])
  .map(d => ({id: d.name.split('/').pop(), ...campos(d.fields)}));

const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const pub = await get(base);
const rec = (pub.modules['5'].data.recordings || []).find(r => r.variant === letra);
if (!rec) throw new Error(`no hay grabación de la serie ${letra}`);
const nombre = rec.tag;               // nombre completo del producto (sin prefijo de campaña)
console.log('serie', letra, '->', nombre, `(${nombre.length} chars)`);

// entrada del catálogo con ficha (la regla: para claims se usa la que trae description)
const prods = await lista(`users/${uid}/channels/${cid}/products?pageSize=200`);
const cand = prods.filter(p => p.description && (p.name || '').includes(nombre.slice(0, 28)));
console.log('entradas del catálogo con ficha que casan:', cand.map(p => `${p.id} sold=${p.sold} price=${(p.price || '').replace(/\s+/g, ' ')}`));
const c = cand[0];
if (!c) throw new Error('no encontré la ficha del producto en el catálogo');
const price = (c.price || '').replace(/[\s\n]+/g, ' ').replace('円 ', '¥').trim();
// el catálogo a veces trae productId vacío y la URL con slug: .../pdp/<slug>/<id numérico>
const cur = String(c.url || '');
const idDeUrl = (cur.match(/(\d{6,})\s*$/) || [])[1] || '';
const prodId = c.productId || idDeUrl;
const m6 = {
  name: nombre, productId: prodId, url: '',
  store: (nombre.match(/^(\S+(?: \S+)?)/) || [])[1] || c.seller || '',
  price, image: c.image || '',
  sold: c.sold || '', reviews: c.reviews || '',
  affiliateUrl: '', sku: '', extensionData: {},
  note: `Ficha del catálogo del canal (${c.id}), scrape ${String(c.scrapedAt || '').slice(0, 10)}; nombre sin prefijo de campaña, tomado del tag de la serie ${letra}.`,
};
const cur2 = String(c.url || '');
m6.url = /^https?:/i.test(cur2) ? cur2 : `https://shop.tiktok.com${cur2.startsWith('/') ? '' : '/'}${cur2}`;
if (!/pdp\/(?:[^/]+\/)?\d+/.test(m6.url)) m6.url = `https://shop.tiktok.com/jp/pdp/${prodId}`;
console.log('m6 propuesto:', JSON.stringify(m6).slice(0, 400));

if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
const mods = pub.modules;
mods['6'] = {status: 'complete', data: m6};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const back = await get(base);
const b6 = back.modules['6'];
console.log('releído m6:', b6.status, '|', b6.data.name.slice(0, 60), '| price:', b6.data.price, '| productId:', b6.data.productId, '| url:', (b6.data.url || '').slice(0, 60));