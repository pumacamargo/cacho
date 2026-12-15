// Registra en ttchop3 el montaje (m13/m14) y el copy (m15) del caso 50.
// Uso: node registrar_montaje50.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'ZRPtWdrBsFbC0ILoAv7e';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;

const TITLE = '素足がよろこぶ極厚さらふわラグマット 洗える滑らない';
const HASHTAGS = '#TikTokShopこれ買い #ラグマット #カーペット #模様替え #一人暮らし';
const TITLE_ES = 'Alfombra extra gruesa y suave que tu piel descalza agradece — lavable y antirresbalón';

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo);
  const token = randomUUID(), boundary = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${boundary}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${boundary}`}, body: cuerpo});
  const j = await r.json();
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}

if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
const url = await subir('/root/voz50/voz50_con_overlays.mp4', `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');

const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}}
  : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;

const doc = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, dec(v)]));
p.modules['13'] = {status: 'complete', data: {
  path: url, postPath: url, width: 1080, height: 1920, duration: '32.233',
  bytes: 33690535,
  inputs: '1 grabación propia (la toma del caso 50, 34.2 s recortada 2 s) + voz de 13 líneas con dos voces (H = PumaVoice01 · M = Momoko\'s Voice01), cada línea ajustada a la ventana medida del audio original + rótulos (Remotion caption-overlay: 9 captions encadenados + píldora centerY 505 + aviso) + portada en el último cuadro',
  command: 'node voz50.mjs lines50.json (TTS por línea + atempo a ventana + ensamblado adelay/amix, verificado max|dif|=0) → ffmpeg -ss 2 (recorte) → 1080x1920 → npx remotion render index.ts caption-overlay --props=props50.json --crf=18 → remux del audio del máster con -c copy (MD5 5f232392f3078dfdd915a40547b69710)',
  note: 'Máster final: video del caso con la voz doblada y los rótulos quemados. Sin re-render posterior; el audio es el de la voz aprobada, copiado sin recodificar.',
}};
p.modules['14'] = {status: 'complete', data: {
  path: url, postPath: url,
  note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.',
}};
p.modules['15'] = {status: 'complete', data: {
  title: TITLE, hashtags: HASHTAGS, title_es: TITLE_ES,
  nota: 'Sin precio, sin porcentaje y sin urgencia (pedido explícito: «un descuentazo» genérico en el video). Título desde lo que dice el video + lo verificado en la ficha del producto. Hashtags: el de campaña de afiliado + 2 de producto + 2 temáticos.',
}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(p.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
const h = await fetch(back.modules['13'].data.path, {method: 'HEAD'});
console.log(JSON.stringify({nombre: back.name, completos: Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  m15: back.modules['15'].data.title, videoHEAD: h.status, published: back.published, coverUrl: true}));
