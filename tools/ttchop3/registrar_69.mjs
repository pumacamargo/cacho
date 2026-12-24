// Registra el caso 69 (corrector de postura, traducción EN→JA, voz en una sola generación) en ttchop3: publicación hXIRBolRmutcdQwvNny4. Corre en vps-projects.
// Uso: node registrar_69.mjs [--write]. Módulo 15 (título/hashtags) NO se toca: aún no aprobado por Arturo.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'hXIRBolRmutcdQwvNny4';
const PRODUCT = '1738069904921036492';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c69/edit/d69_final.mp4', P = '/root/c69/edit/d69_portada.jpg', VOZ = '/root/voz69_dlg/voz69_dialogue_125.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props69d.json', 'utf8'));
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
const NOMBRE = '69 · Corrector de postura (traducción EN→JA, dos grabaciones, una voz) · «姿勢がよくなる»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Siéntate bien.', '¿Aquí?', 'Sí.', 'Te vas a lastimar la espalda.', 'Prueba esto.', '¿Qué es esto?', 'Es para tu espalda.',
  'Tu espalda va a quedar derecha.', 'Cuando lo uses.', 'Vale, lo voy a probar.', '¿Qué crees? ¿Te gusta?',
  'Está muy bien. Siento que mi postura mejora.', 'Me pongo más derecho, y de verdad es incómodo estar en mala postura.',
  'Con buena postura estoy más cómodo. Está muy bien, y de verdad…', 'También puedes estirarte aquí, y se ve bien. Tu espalda también se ve recta.',
  'Creo que está muy bien. Ustedes deberían probarlo. Ahora está la oferta, revisa el carrito naranja.'];
const SCRIPT = ['ちゃんと座って。', 'ここ？', 'うん。', '背中を痛めちゃうよ。', 'これ試してみて。', 'これ何？', '背中のためのものなの。',
  '背中がまっすぐになるよ。', '使うときにね。', 'じゃあ、試してみる。', '何だと思う？好き？', 'すごくいい。姿勢がよくなってる気がする。',
  '背筋が伸びて、悪い姿勢って本当に不快なんだよね。', '良い姿勢だとラッコになる。本当にいいよ、本当に…',
  'ストレッチャーもここでできて、見た目もいい。背中もまっすぐに見えるね。', 'いいと思う。みんなも試してみて。今がチャンスだから、オレンジのカートを見てね。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Dos grabaciones propias (m2_1 desde 10 s; m2_2 desde 1.3 s, sin conteo).', script: '',
  note: 'Traducción EN→JA. Una voz generada en una sola llamada (Text to Dialogue): H = PumaVoice01, M = Momoko\'s Voice01. Corte de grabación en la línea 11 (12.4 s).'}};
mods['6'] = {status: 'complete', data: {productId: PRODUCT, name: 'Correa de hombros invisible (mismo producto que 49, 55, 56 y 57)',
  url: 'https://shop.tiktok.com/jp/pdp/' + PRODUCT, image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '',
  note: 'Producto confirmado por Arturo (2026-12-24). Claims de postura (líneas 12, 13, 15) NO verificados contra ficha.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · corrector de postura · 2 hablantes · palabras de niño en el audio: ラッコ (L14, rótulo 楽になる) y ストレッチャー (L15, rótulo ストレッチ). La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v1 — guion en español aprobado por Arturo. Claims de postura pendientes de confirmar.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (H) + Momoko\'s Voice01 (M)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3',
  note: 'Una sola generación Text to Dialogue (16 líneas), atempo 1.25×. Duración 33.96 s.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '16 frases clave, píldora centerY 505. Tiempos de rótulo derivados de silencios/ASR (sin alineación exacta).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 7.5 s', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['ストレッチ', '姿勢ケア'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada,
  nota: 'Portada agregada como último segundo (ffmpeg). El texto «姿勢ケア» NO está en el guion: pendiente de aprobación de Arturo.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 1 (20261223_193224.mp4) 10.0–12.4 s + grabación 2 (20261223_193357.mp4) desde 1.3 s; voz Text to Dialogue; rótulos caption-overlay; portada 1 s al final.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
