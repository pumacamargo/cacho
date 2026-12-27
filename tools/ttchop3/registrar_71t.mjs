// Registra el caso 71 (afeitadora 1733606417301014304, traducción EN→JA) en ttchop3: publicación rtF8wTrMirKRNWaAi54w. Corre en vps-projects.
// Uso: node registrar_71.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'rtF8wTrMirKRNWaAi54w';
const PRODUCT = '1733606417301014304';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c71/edit/v71t_final.mp4', P = '/root/c71/edit/v71t_portada.jpg', VOZ = '/root/voz71_dlg/voz71_dialogue_125.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props71t.json', 'utf8'));
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => (v === null || v === undefined) ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo), token = randomUUID(), b = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}

const dur = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim()).toFixed(3);
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const bytes = (await fs.stat(V)).size;
const NOMBRE = '71 · Afeitadora Enchenal Lab 1枚刃 (traducción EN→JA, dos voces) · «大きなミスをしちゃった»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Sí, cometí un gran error.', '¿Por qué? ¿Qué hiciste?', 'Compré esto, esta afeitadora, y es', 'Muy buena. Se me ajusta muy bien.',
  'y de verdad me gusta, pero pagué el', 'precio completo, y ahora tienen una oferta,', 'así que, pero sigue valiendo la pena.', 'Así que si quieres la tuya, hay una oferta ahora mismo, haz clic abajo.'];
const SCRIPT = ['はい、大きなミスをしたんだ。', 'なんで？何したの？', 'このシェーバーを買ったんだけど、これ、', 'すごくいい。私にはすごくフィットする感じ。',
  '本当に気に入ってて、でも定価で買っちゃって、', '今キャンペーン中なんだけど、', 'でも、やっぱり価値はあるよ。', 'だから欲しい人は、下のカートからどうぞ。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Grabación propia 20261223_193943.mp4 (28.9 s), toma completa 0–20.9 s.', script: '',
  note: 'Traducción EN→JA. Dos voces (H PumaVoice01, M Momoko\'s Voice01) en una sola generación Text to Dialogue, 1.25×.'}};
mods['6'] = {status: 'complete', data: {productId: PRODUCT, name: 'Afeitadora Enchenal Lab 往復式 1枚刃 (mismo producto que 60)',
  url: 'https://shop.tiktok.com/jp/pdp/' + PRODUCT, image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '',
  note: 'Producto confirmado por Arturo (2026-12-24). Claims «se ajusta muy bien» y «muy buena» son opinión del hablante, no de la ficha.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · afeitadora 1枚刃 · 2 hablantes · palabras de niño en el audio: ヒット (L4, rótulo フィット) y キャンペン (L6, rótulo キャンペーン). La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v1 — aprobada por Arturo («si dale»). Descuento traducido como «キャンペーン/oferta», sin porcentaje ni precio.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (H) + Momoko\'s Voice01 (M)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3',
  note: 'Una sola generación Text to Dialogue (8 líneas), 19.17 s a 1.25×.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '8 frases clave, píldora centerY 505. Tiempos derivados del reconocimiento de la voz generada.'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 7.5 s', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['1枚刃', '往復式シェーバー'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada,
  nota: 'Portada agregada como último segundo (ffmpeg). Texto sacado del nombre del producto.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 20261223_193943.mp4 (28.9 s), toma 0–20.9 s; voz 8 líneas; rótulos caption-overlay; portada 1 s al final.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: '大きなミスをしちゃった…', hashtags: '#TikTokShopこれ買い #シェーバー #メンズシェーバー #髭剃り #1枚刃',
  title_es: 'Cometí un gran error', nota: 'Título propuesto por el agente el 2026-12-24; pendiente de aprobación de Arturo.'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
