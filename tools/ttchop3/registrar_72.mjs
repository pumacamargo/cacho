// Registra el caso 72 (manta, traducción EN→JA) en ttchop3: publicación eO8T6bE1NbYyQgDyjKFE. Módulo 6 (producto) NO se toca: sin productId (pedido de Arturo). Corre en vps-projects.
// Uso: node registrar_72.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'eO8T6bE1NbYyQgDyjKFE';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c72/edit/v72_final.mp4', P = '/root/c72/edit/v72_portada.jpg', VOZ = '/root/voz72_dlg/voz72_dialogue_125.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props72.json', 'utf8'));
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
const NOMBRE = '72 · Manta (traducción EN→JA, dos voces) · «大きなミスしちゃった»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento'); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Adivina qué, cometí un error enorme.', '¿Qué, qué hiciste?', 'Yo… compré esta manta.',
  'Es súper suave. No vas a creer lo suave que es, tócala.', 'Es súper suave.', 'Y súper cálida.', 'Me gusta mucho,',
  'pero la compré a precio completo,', 'y ahora la marca tiene una oferta enorme.', 'Sigue valiendo la pena,',
  'así que si quieren probar esta manta,', 'haz clic abajo,', 'porque tiene una oferta grande.'];
const SCRIPT = ['ねえ、すごいミスしちゃった。', 'なに、何したの？', '……この毛布、買ったの。', 'すごくほわほわ。信じられないよ、触ってみて。',
  'ふわふわだね。', 'それにすごくあっかい。', 'すごく気に入ってるんだけど、', '定価で買っちゃって、', '今、ブランドがキャンペーン中なんだ。',
  'まだ価値はあるよ、', 'だからこの毛布を試したい人は、', '下のカートからクリックしてね。', 'キャンペーン中だから。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Grabación propia 20261223_194034.mp4 (34.9 s), desde 1.1 s (sin conteo).', script: '',
  note: 'Traducción EN→JA. Dos voces (H PumaVoice01, M Momoko\'s Voice01) en una generación Text to Dialogue, 1.25×.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · manta · 2 hablantes · palabras de niño en el audio: ほわほわ (L4, rótulo ふわふわ) y あっかい (L6, rótulo あったかい). La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v1 — aprobada por Arturo. Descuento como «オファー/キャンペーン», sin porcentaje ni precio. Claims «súper cálida» y «valiendo la pena» son del hablante, no de la ficha.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (H) + Momoko\'s Voice01 (M)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3',
  note: 'Una generación Text to Dialogue (13 líneas), 23.22 s a 1.25×.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '13 frases clave, píldora centerY 1100 (bajada: tapaba la cara a 505). Tiempos de la voz.'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 7.5 s', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['ふわふわ', 'あったか毛布'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada, nota: 'Portada como último segundo (ffmpeg).'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 20261223_194034.mp4 desde 1.1 s, factor 0.7107; voz 13 líneas; rótulos caption-overlay; portada 1 s al final.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: 'ふわふわの毛布、買っちゃった…', hashtags: '#TikTokShopこれ買い #毛布 #ブランケット #ふわふわ #クリスマスプレゼント',
  title_es: 'Compré una manta súper suave', nota: 'Propuesta del agente (2026-12-25), enviada a Arturo por Telegram (10767); pendiente de aprobación.'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
