// Caso 40B: añade la versión v2 del guion (mismo guion, nota claim-por-claim) y propone el copy (m15).
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7715482989517458695-B';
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

const d = await get();
console.log('pub:', d.name, '| m8:', (d.modules['8'].data.versions || []).map(v => v.id).join(','), '| m15:', JSON.stringify(d.modules['15'].data).slice(0, 200));
const v1 = d.modules['8'].data.versions.find(v => v.id === 'v1') || d.modules['8'].data.versions[0];

const v2 = {
  id: 'v2', language: 'ja', voice: 'PumaVoice01 (eleven_v3)', speed: '1.25x',
  script: v1.script, es: v1.es,
  note: 'Guion revisado claim por claim para el producto B (ボディシェーバー メンズ 3in1 / 銀イオン抗菌メッシュ / VIO対応): los tres claims del vídeo —«lo que toca la piel es la malla y no la cuchilla», «no hace falta comprar cuchillas (カミソリ不要)» y «recargable (充電式)»— valen igual para el B, así que SIN cambios de guion, voz (9), rótulos (11) ni texto de portada. Solo cambian el producto (6) y el montaje (13/14). Fijado aquí para que no se confunda con «guion pendiente».',
  createdAt: new Date().toISOString(),
};
const m8 = d.modules['8'];
const versiones = [...(m8.data.versions || []).filter(v => v.id !== 'v2'), v2];
const m8nuevo = {status: 'complete', data: {...m8.data, versions: versiones,
  theme: 'Devolución fingida del producto B (body shaver 3in1/VIO): no lo devuelve porque sea malo, sino porque lo compró a precio de lista y hoy está en oferta.'}};

const m15 = {
  status: 'complete',
  data: {
    title: 'VIOも全身もこれ1台。返品する理由は商品じゃなくて、定価で買った日にセールになってただけ',
    hashtags: '#ボディシェーバー #メンズシェーバー #ムダ毛処理 #VIO #TikTokショップ',
    title_es: 'Una sola máquina para el cuerpo y el VIO: la razón para devolverla no es el producto, es que la compré a precio de lista y ese día la pusieron en oferta.',
    nota: 'PROPUESTA pendiente de OK de Arturo. Título PROPIO de la variante B (no se repite el del A ni el del C): conserva el gag del vídeo y añade el gancho del producto B (VIOも全身もこれ1台). Sin precio, sin porcentaje, sin urgencia. Hashtags del producto B (body shaver masculino: ムダ毛処理/VIO).',
  },
};
console.log('m8 -> v2 añadida | m15 ->', m15.data.title);
if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
const mods = d.modules; mods['8'] = m8nuevo; mods['15'] = m15;
const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const b = await get();
console.log('releído | m8:', (b.modules['8'].data.versions || []).map(v => v.id).join(','), '| m15:', b.modules['15'].data.title);
console.log('completos:', Object.entries(b.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','));
