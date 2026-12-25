// Registra el caso 73 (XREAL, 1 video con 3 clips) en ttchop3 sobre la publicación 68 (LKxltMFEKbDEcmrYbFLl). Corre en vps-projects.
// Uso: node registrar_73.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'LKxltMFEKbDEcmrYbFLl';
const PRODUCT = '1736405219281372416';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c73/edit/v73_final.mp4', P = '/root/c73/edit/v73_portada.jpg', VOZ = '/root/voz73_dlg/voz73_dialogue_125.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props73.json', 'utf8'));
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
const NOMBRE = '73 · XREAL xbx a01+ (1 video, 3 clips: metro + 2 POV) · «電車で147インチ»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento'); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Traía una tele de 147 pulgadas en el metro, y nadie se dio cuenta.', 'Estaba viendo mi peli favorita con mis lentes nuevos. Pesan solo 62 gramos, y tienen un display equivalente a una tele de 147 pulgadas. Puedes ver películas en 3D.',
  'Y lo mejor es que solo tú lo ves. Nadie ve lo que estás viendo. Con 62 gramos ni se sienten puestos.', 'Ve los detalles en el carrito naranja.'];
const SCRIPT = ['電車の中で、147インチのテレビを持ってたの。誰も気づかなかったんだよ。',
  '好きな映画を見てたんだ。62グラムしかないのに、ディスプレーは147インチのテレビ並み。3Dの映画も見られて、細かいところまでぜたいきれい。まるでレンズの中に全部入ってないみたい。',
  '見てるのは自分だけ。誰にも見えないから、映画を見てても誰も気づかないの。62グラムだから、かけてても全然重くないよ。',
  '詳しくは、オレンジのカートをチェックしてね。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Clips: 68_2 (metro, gancho, x1.5, 4.3 s) + 20261208_224721 (POV, 9.0 s) + 20261208_224759 (POV, 11.2 s).', script: '',
  note: 'Un solo video con 3 clips. Un hablante (PumaVoice01), 1.25×, una generación.'}};
mods['6'] = {status: 'complete', data: {productId: PRODUCT, name: 'XREAL xbx a01+ 最新 ARグラス（62g・HDR10・147インチ相当）',
  url: 'https://shop.tiktok.com/jp/pdp/' + PRODUCT, image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '',
  note: 'Producto confirmado por Arturo (2026-12-25). Ficha: 62 g, HDR10, 120 Hz, 3D, 147 pulgadas equivalentes. Sin precio ni reseñas.'}};
mods['8'] = {status: 'complete', data: {theme: 'XREAL · un hablante · gancho de metro + POV de la lente · sin palabras de niño en el guion japonés (el texto sí tiene «ディスプレー» y «ぜたい» en el audio). Privacidad («nadie ve lo que ves») es experiencia del hablante.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v1 — guion aprobado por Arturo («sí»). Gancho acelerado x1.5 y píldora en 1660.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (hablante único)', voiceId: 've7BOdejheJbgrBriBx4', speed: '1.25', model: 'eleven_v3',
  note: 'Una generación (4 líneas), 23.72 s a 1.25×.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '4 frases clave; píldora centerY 1660 (el gancho la tenía sobre la cara a 1100).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 12 s', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['147インチ', '62グラム'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada, nota: 'Portada como último segundo (ffmpeg).'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Clips 68_2 (4.3 s, x1.5), 20261208_224721 (9.0 s), 20261208_224759 (11.2 s); voz 23.72 s; rótulos caption-overlay; portada 1 s.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: '電車で147インチ、誰も気づかなかった…', hashtags: '#TikTokShopこれ買い #ARグラス #スマートグラス #XREAL #ガジェット',
  title_es: 'Llevaba una pantalla de 147 pulgadas en el metro', nota: 'Propuesta del agente (2026-12-25), enviada por Telegram (10774); pendiente de aprobación.'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
