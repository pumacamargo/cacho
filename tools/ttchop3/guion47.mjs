// Caso 47: escribe el m8 (guion aprobado) y el m6 (ficha del producto). Uso: node guion47.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'I3ltze63FZNXi6qWfhqw';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const auth = {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token};

const JP = `1個買っただけなのに、ミニスクイーズが7個も付いてきた。
1個、2個、3個…数えてみたら、全部で7個。
もう手放せない。ずっと触ってしまう。
小さいのに、引っ張るとすごく伸びる。
押しても、すぐ元に戻る。
黄色い子は、特にふわふわ。
袋のままでも、ずっと触ってられる。
形もかわいい。ネコに、お花に、イチゴ。
食品グレードのシリコーンで、安心して使える。
レビューも3,882件。みんなハマってる。
気になる人は、下のカートからどうぞ。`;

const ES = `Compré uno… y me llegaron siete mini de regalo.
Uno, dos, tres… los conté: siete en total.
Y ya no lo suelto. No puedo parar de apretarlo.
Está bien chico, pero se estira muchísimo.
Lo aprietas y vuelve solo a su forma.
El amarillo es el más suavecito.
Incluso dentro de la bolsita, no dejas de tocarlo.
Y las formas son una lindura: gatos, flores, fresas.
Es silicona grado alimenticio, así que lo usas con confianza.
Ya tiene 3,882 reseñas: todos están enganchados.
Si te gusta apretar cosas para relajarte, está en el carrito de abajo.`;

const MAPA = [
  ['01', 't≈5-12 s', 'abre el paquete con los minis'],
  ['01', 't≈18-26 s', 'los cuenta y los saca'],
  ['02', 't≈2-7 s', 'se lo lleva a la cara y lo aprieta'],
  ['05', 't≈1-5 s', 'estira el azul dentro de la bolsa'],
  ['06', 't≈1-5 s', 'aprieta el blanco con etiqueta de fresa'],
  ['04', 't≈2-7 s', 'primer plano del amarillo'],
  ['07', 't≈1-5 s', 'el rosa dentro de la bolsita'],
  ['10', 't≈1-5 s', 'los gatos amarillos en la bandeja / el sobre rosa'],
  ['11', 't≈2-6 s', 'sostiene el paquete en alto'],
  ['03', 't≈4-10 s', 'levanta el paquete amarillo'],
  ['12', 't≈26-32 s', 'cierre: el gato amarillo en primer plano'],
];

const m8 = {
  theme: 'VIDEO de producto con material PROPIO (no recreación de creador, no video-traducción): las 12 grabaciones de Arturo (squishies ぷにぷに en la cocina, 20261214 21:31-21:35) cortadas en 11 tomas nuevas. Guion escrito por el agente basándose en los scripts anteriores del canal (patrón: gancho del regalo → textura → formas → ficha → CTA al carrito). Locutor JP una sola voz (PumaVoice01 @1.25×).',
  approvedVersion: 'v1',
  versions: [{
    id: 'v1', language: 'ja',
    script: JP, es: ES,
    note: `Guion aprobado por Arturo (2026-12-16, «si dale»). Reparto por toma (clip 01-12 del m2):\n` +
      MAPA.map((r, i) => `L${i + 1} = toma ${r[0]} (${r[1]}): ${r[2]}`).join('\n') +
      `\n\nClips 08 y 09 de recurso (no entran en esta edición; el 09 puede cubrir la L8). Sin precio, sin urgencia y sin inventar datos: los claims salen de la ficha del producto (ミニ7個入り + おまけ, すぐ戻る, 食品グレードシリコーン) y de la reseña real (3,882).`,
  }],
};

const m6 = {
  name: 'ぷにぷに癒し屋 動物シリーズ すぐ戻るスクイーズ  ストレス解消になるおもちゃ 無害、食品グレードシリコーン素材',
  productId: '1735477978855147359',
  url: 'https://shop.tiktok.com/jp/pdp/1735477978855147359',
  price: '¥1,079', sold: '31.6K', reviews: '3882', store: 'TikTok Shop',
  image: 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/213312a9981c42eaad7f2d86dc123c1d~tplv-aphluv4xwc-resize-webp:800:800.webp',
  sku: '', affiliateUrl: '', extensionData: {},
  note: 'Ficha del catálogo del canal (p_1735477978855147359), cotejada con la publicación 51 y el carrusel 1735477978855147359 (scrape 2026-12-13). El set = 1 squishy + 7 mini + regalo; 6歳以上.',
};

const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

if (!WRITE) { console.log('DRY-RUN: se escribirían m8 (guion, ' + JP.split('\n').length + ' líneas) y m6 (' + m6.productId + ')'); process.exit(0); }

const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
mods['8'] = {status: 'complete', data: m8};
mods['6'] = {status: 'complete', data: m6};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'}, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH m8+m6:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log('m8:', back['8'].status, 'líneas JP:', back['8'].data.versions[0].script.split('\n').length, '| m6:', back['6'].status, back['6'].data.productId, back['6'].data.price);
