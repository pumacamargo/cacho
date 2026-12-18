// m6 (producto) + m8 (guion aprobado) de la publicación 55. Uso: node m6m8_55.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'zKQDbs5B68wbD45n6014';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};

const m6 = {
  productId: '1738069904921036492',
  name: 'インビジブルオープンショルダーストラップ（日本監修・薄型で通気性に優れたオープンショルダーストラップ）',
  url: 'https://shop.tiktok.com/jp/pdp/1738069904921036492',
  image: 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/08c45a828f1849bd8e91294cba8774b5~tplv-aphluv4xwc-resize-webp:800:800.webp',
  price: '¥1,354', sold: '24.3K', reviews: '672', rating: '3.5', store: 'TikTok Shop', sku: '', affiliateUrl: '',
  note: 'Ficha del catálogo del canal (productId 1738069904921036492, la misma del 49 A/B y de la recreación del 7684). Cifras del scrape, sin re-verificar hoy. El guion usa ventas y reseñas como identificador del original.'
};

const vacio = {
  theme: 'Guion del caso 55 con la FORMA del caso 54 (gancho → porqué → cómo verificar → CTA) y el mensaje nuevo de Arturo: «les dije, esto les pasa cuando no compran el original» → hay imitaciones → revisen el que tiene 24.3K ventas y 672 reseñas → link en el carrito naranja. Sin precio con cifras.',
  versions: [{
    id: 'v1', approvedVersion: 'v1', language: 'ja',
    original_es: "«La voy a regresar 😭»\n…devolver esta cochinada, y no porque me deje la cara al ras en una sola pasada sin irritarme,\ntampoco porque sea tan pequeña y ligera que me la llevo de viaje y aguanta toda la semana sin recargarla.\nLo único que me decepcionó es que hoy le bajaron un montón el precio, cuando hace apenas unos días yo la compré a precio normal.\nPícale al carrito naranja antes de que se agote o regrese a su precio normal.",
    es: "«Les dije, esto les pasa cuando no compran el original»\n…porque hay varias imitaciones,\nrevisen bien que sea el que tiene 24.3K ventas y 672 reseñas,\npara que no se equivoquen, les dejo el link en el carrito naranja.",
    script: "言ったでしょ、本物を買わないとこうなるんだよ。\n偽物がたくさんあるからね。\n売上24.3K・レビュー672件、これが本物かよく確認してね。\n間違えないように、リンクは下のオレンジのカートに置いておくよ。",
    note: "v1 — guion del 55. Español aprobado por Arturo 2026-12-18 (producto confirmado 1738069904921036492). El JP es texto de producción; las cifras del guion salen de la ficha del catálogo (24.3K / 672)."
  }]
};

const {moduleAction} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const {decode} = await import('/root/projects/ttchop/ttchop3/scripts/project-action.mjs');
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
let p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]));
console.log('name:', p.name, '| módulos:', Object.keys(p.modules || {}).length);
for (const [n, data] of [['6', m6], ['8', vacio]]) {
  try { p = moduleAction(p, Number(n), data, 'complete'); console.log(`m${n}: ok`); }
  catch (e) { console.log(`m${n} FALLÓ: ${e.message}`); process.exit(1); }
}
console.log('m8.versions[0].script:'); console.log(p.modules['8'].data.versions[0].script);
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(p.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, decode(v)]));
console.log('relectura -> m6:', back.modules['6'].status, '| m8:', back.modules['8'].status, '| lines:', back.modules['8'].data.versions[0].script.split('\n').length);
