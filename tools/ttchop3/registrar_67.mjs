// Registra el caso 67 (video traducción EN→JA, manta de Navidad) en ttchop3: publicación jchJ48TBF06Cf6gBoEvw. Corre en vps-projects.
// Uso: node registrar_67.mjs [--write]. Módulo 6 (producto) NO se toca: sin productId.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'jchJ48TBF06Cf6gBoEvw';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c67/edit/v67_master.mp4', P = '/root/c67/edit/v67_portada.jpg', VOZ = '/root/voz67/voz67_master.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props67.json', 'utf8'));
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
const NOMBRE = '67 · Manta de Navidad (traducción EN→JA, dos voces) · «毛布がクリスマスプレゼントに届いた»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Hey, te traje un regalo.', '¿Qué es esto?', 'Es tu regalo de Navidad. Es una manta.',
  'Lo vi en TikTok. Es súper viral, a todos les gusta.', 'No me pude resistir, porque es súper suave. Tócala.',
  'Qué bien. Es muy suave.', 'Es súper suave.', 'Y es súper cálida.', 'Te va a encantar.',
  'Creo que va a ser tu regalo favorito de Navidad.', 'Va a ser súper viral. Todos la están comprando.', 'Si quieres la tuya, haz clic abajo.'];
const SCRIPT = ['ねえ、プレゼントあげる。', 'これ何？', 'クリスマスのプレゼントだよ。ブランケッツだよ。',
  'TikTokで見たんだ。すごく話題になってて、みんな気に入ってるんだよ。', 'つい買っちゃった、だって本当にやらわかいんだもん。ちょっと触ってみて。',
  'すごくいい。本当にやわらかいね。', '本当にやわらかい。', 'それにすごくあったかいんだよ。', 'きっと気に入るよ。',
  'クリスマスのお気に入りのプレゼントになると思う。', '今すごく話題になってて、みんな買ってるよ。', '欲しい人は、下のカートからどうぞ。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Grabación propia (video traducción EN→JA).', script: '', note: 'Traducción EN→JA. Dos voces: hombre (PumaVoice01) y mujer (Momoko\'s Voice01). Sin producto confirmado.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · manta de Navidad · 2 voces · palabras de niño en el audio: ブランケッツ (L3, rótulo ブランケット) y やらわかい (L5, rótulo やわらかい). La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v1 — traducción fiel del original EN. Claims «viral», «súper cálida» y «favorito» NO verificados contra ficha (sin productId). Arturo: «no estamos prometiendo nada».'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (hombre) + Momoko\'s Voice01 (mujer)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3',
  note: '12 líneas, 1.25×, 0.25 s entre líneas. Máster 27.25 s.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '12 frases clave (una por línea del guion), píldora centerY 505. Rótulos con ブランケット y やわらかい (palabras correctas).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 7.5 s del máster', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['ブランケット', 'クリスマスプレゼント'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada,
  nota: 'Portada hecha aparte del máster (el render no dibuja el endCard). El último cuadro del video aún no la lleva.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 20261222_204244.mp4 (37.8 s) recortada a 28.0 s; voz 12 líneas; rótulos caption-overlay.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: '毛布がクリスマスプレゼントに届いた！', hashtags: '#TikTokShopこれ買い #ブランケット #クリスマスプレゼント #プレゼント #もこもこ',
  title_es: 'Me llegó una manta de regalo de Navidad', nota: 'Título y hashtags enviados a Arturo por Telegram (2026-12-23). Frases «届いた» y «もこもこ» son redacción propia.'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({nombre: back.fields.name.stringValue, published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
