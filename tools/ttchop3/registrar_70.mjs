// Registra el caso 70 (video traducción EN→JA, squishies) en ttchop3: publicación OLogKvcWgIxfHS2jSR0v. Corre en vps-projects.
// Uso: node registrar_70.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'OLogKvcWgIxfHS2jSR0v';
const PRODUCT = '1735477978855147359';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c70/edit/v70_final.mp4', P = '/root/c70/edit/v70_portada.jpg', VOZ = '/root/voz70/voz70_master.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props70.json', 'utf8'));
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
const NOMBRE = '70 · Squishies ぷにぷに (traducción EN→JA, dos voces) · «ぷにぷに7個もらっちゃった»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Hey, te traje un regalo.', '¿Qué es esto?', 'Sí.', 'Oh, de verdad quería un squishy.', '¿Está bien, verdad?', 'Sí.',
  'En realidad me dieron siete.', '¿Te dieron siete?', 'Sí, gratis.', 'Oh, wow.', 'Uno, dos.', 'Oh, wow.', 'Tres, cuatro.',
  'Oh, mira esto.', '¿Wow, todos estos gratis?', 'Sí.', '¿Entonces compraste solo este?', 'Sí.',
  '¿Y todo esto lo conseguiste gratis?', 'Wow, es muy bueno, sobre todo para Navidad.', 'Creo que ahora hay muy buena oferta, así que haz clic abajo.'];
const SCRIPT = ['ねえ、プレゼントあげる。', 'えっ、これ私に？', 'うん。', '前からぷにゅぷにゅのおもちゃ欲しかったの。', 'いいでしょ？', 'うん。',
  '実はななこもらっちゃった。', '7個も？', 'うん、無料でね。', 'わあ。', 'いち、に。', 'わあ。', 'さん、よん。', 'ねえ、これ見て。',
  'わあ、全部無料なの？', 'うん。', 'じゃあこれだけ買ったの？', 'うん。', 'それで、これも全部無料でもらったの？',
  'わあ、本当にいい。クリスマスにぴったり。', '今がチャンスだから、下のカートからどうぞ。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Grabación propia (video traducción EN→JA).', script: '', note: 'Traducción EN→JA. Dos voces: M (Momoko\'s Voice01), H (PumaVoice01). Audio desplazado +2 s para sincronizar.'}};
mods['6'] = {status: 'complete', data: {productId: PRODUCT, name: 'Squishy ぷにぷに (mismo producto que 47 y 51)',
  url: 'https://shop.tiktok.com/jp/pdp/' + PRODUCT, image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '',
  note: 'Producto confirmado por Arturo (2026-12-23). Sin precio ni cifras en el copy.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · squishies · 2 voces · palabras de niño en el audio: ぷにゅぷにゅ (L4, rótulo ぷにぷに) y ななこ (L7, rótulo 7個). La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v1 — traducción del original EN. Línea 21 cambiada a «今がチャンス» (sin claim de descuento).'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (H) + Momoko\'s Voice01 (M)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3',
  note: '21 líneas, 1.25×, 0.25 s entre líneas. Máster 31.56 s; en el video va con adelay +2 s.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '21 frases clave, píldora centerY 505, desplazadas +2 s. Rótulos con ぷにぷに y 7個 (palabras correctas).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 7.5 s', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['ぷにぷに', 'クリスマスプレゼント'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada,
  nota: 'Portada agregada como último segundo del video (ffmpeg), porque el render no dibuja el endCard.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 20261223_193730.mp4 (57.6 s) recortada a 34.3 s; voz 21 líneas; rótulos caption-overlay; portada 1 s al final.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: 'ぷにぷに7個もらっちゃった！', hashtags: '#TikTokShopこれ買い #スクイーズ #ぷにぷに #ストレス解消グッズ #クリスマスプレゼント',
  title_es: 'Me regalaron 7 squishies', nota: 'Título y hashtags enviados a Arturo por Telegram (2026-12-23).'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({nombre: back.fields.name.stringValue, published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
