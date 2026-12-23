// Registra el caso 63 (video traducción, Mison Lab 往復式髭剃り, producto 1736465548831065304) en ttchop3: publicación 63 (id 8THAzFlnHb8QOKYv4c4L).
// Uso en vps-projects: node registrar_63.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = '8THAzFlnHb8QOKYv4c4L';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c63/edit/v63_master_clean2.mp4', P = '/root/c63/edit/v63_cover.jpg', VOZ = '/root/voz63/voz63_placed.m4a';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props63.json', 'utf8'));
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
const NOMBRE = '63 · Afeitadora Mison Lab 往復式 — video traducción (ES→JA) · «なにこれ？»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB · voz', dur(VOZ), 's');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const LINEAS_ES = ['¿Qué es esto?', '¡Feliz Navidad!', 'Este es tu regalo.', 'Ah, gracias. ¿Qué es esto?', 'Es una rasuradora.',
  'Y se adapta súper bien a la cara.', 'Además la puedes lavar con agua, no pasa nada.', 'Así que no tenías rasuradora,',
  'así que te regalo esta.', '¡Wow!', '¡Wow, se ve increíble!', '¡Wow, se ve increíble!', 'Gracias mucho.',
  'La voy a usar todos los días, y es chiquita, ideal para llevar de viaje.', 'Si quieres la tuya, dale clic ahí abajo.'];
const SCRIPT = props.captions.map(c => c.text).join('\n');
mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Grabación propia (video traducción): sin video de referencia de creador.', script: '', note: 'Video de traducción ES→JA; el original tiene 2 personas (hombre y mujer) y la mujer no sale en cámara.'}};
mods['6'] = {status: 'complete', data: {productId: '1736465548831065304', name: 'Mison Lab 電動シェーバー メンズ 往復式髭剃り（3Dフローティングヘッド・IPX7・Type-C）',
  url: 'https://shop.tiktok.com/jp/pdp/1736465548831065304', image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '',
  note: 'Producto del catálogo tt3 (products/p_1736465548831065304). Sin precio ni cifras en el copy.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · Mison Lab 往復式髭剃り · 2 voces (hombre PumaVoice01, mujer Momoko\'s Voice01) · 2 palabras de niño (照り→髭剃り, コンタクト→コンパクト) en el audio; el rótulo muestra la correcta. La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: LINEAS_ES.join('\n'), original_es: LINEAS_ES.join('\n'),
  note: 'v1 — guion en español revisado por Arturo (líneas 1–5 confirmadas; 6–15 del ASR, corregidas por él). Hablantes 6–15 son estimación por tono. Claims de cabezal, lavado y viaje salen de la ficha, en tono casual.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (hombre) + Momoko\'s Voice01 (mujer)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3',
  note: '15 líneas, una por una con su voz, 1.25×, separadas 0.25 s; máster 25.13 s. Colocadas en secuencia sobre el video de 33.3 s.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '17 rótulos (la línea 14 partida en tres para que no se salga del cuadro). Rótulos con la palabra correcta (髭剃り, コンパクト).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 13.0 s del máster', fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada, nota: 'Estándar estandar-thumbnail-video.md.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 2 de 63 (20261222_202719.mp4, 38.3 s) recortada a 33.3 s; voz 15 líneas; rótulos caption-overlay.',
  note: 'Máster 1080×1920 (107 MB). Telegram admite 50 MB: la copia enviada a Arturo es una recompresión ~4 Mbps del mismo máster.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: 'なにこれ？髭剃りをもらった！', hashtags: '#TikTokShopこれ買い #髭剃り #メンズシェーバー #電動シェーバー #プレゼント',
  title_es: '¿Qué es esto? Me regalaron una afeitadora', nota: 'Título y hashtags enviados a Arturo por Telegram (2026-12-23).'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({nombre: back.fields.name.stringValue, published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
