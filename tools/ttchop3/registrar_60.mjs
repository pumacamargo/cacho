// Registra el caso 60 (rasuradora, SIN REFERENCIA) en ttchop3: publicación 66BCifslIi5RyckmrgxD.
// Producto 1733606417301014304 (Enchenal Lab 往復式 1枚刃). Máster v60h80_master.mp4 (hook r1 20–80).
// Corre en vps-projects. Uso: node registrar_60.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = '66BCifslIi5RyckmrgxD';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c60/edit/v60h80_master.mp4', P = '/root/c60/edit/v60_cover.jpg', VOZ = '/root/voz60/v60_1.25.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props60.json', 'utf8'));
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
const NOMBRE = '60 · Rasuradora 往復式 1枚刃 — sin referencia — «変身 / 返品»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB · voz', dur(VOZ), 's');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const JP = [
  'これ、変身します。',
  'このカミソリを返すのは、照りがラクになるからでも、ひげが気にならなくなるからでもなくて、',
  '一枚歯のせいでもない。若く見えるからでもない。',
  '唯一の不満は、今日値段が下がったこと。数日前に買ったばかりなのに。',
  '下のオレンジのカートからどうぞ。'].join('\n');
const ES = [
  '«Esto lo voy a transformar, alv 😭»',
  '…devolver esta rasuradora, no porque me irrite la piel ni porque me quede mal la barba,',
  'tampoco por la hoja ni porque me haga ver más joven.',
  'Lo único que me decepcionó es que hoy le bajaron el precio, cuando hace unos días yo la compré a precio normal.',
  'Pícale al carrito naranja.'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: '', script: '', note: 'Sin referencia: la única fuente es la grabación propia (5 tomas, r1–r4).'}};
mods['4'] = {status: 'complete', data: {limits: 'Sin referencia. 4 grabaciones propias (r1 hook 20–80 cuadros; r2, r3, r4 cuerpo), sin habla en origen. Ventanas definidas por la voz v60.',
  tomas: 4, nota: 'Ningún segmento repetido; el hook no vuelve en el cuerpo.'}};
mods['6'] = {status: 'complete', data: {productId: '1733606417301014304', name: '往復式 1枚刃 【男の2台目に】（Enchenal Lab）',
  url: 'https://shop.tiktok.com/jp/pdp/1733606417301014304', image: '', price: '', sold: '', reviews: '', rating: '', store: 'Enchenal Lab', sku: '', affiliateUrl: '',
  note: 'Producto confirmado por Arturo (2026-12-22). Sin precio ni cifras en el copy.'}};
mods['8'] = {status: 'complete', data: {theme: 'Caso 60 (sin referencia): rasuradora. Tres palabras de niño (una por línea) en el audio; el rótulo muestra la correcta. La persona NO se corrige.',
  approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: JP, es: ES, original_es: ES,
  note: 'v1 — 変身 (返品), 照り (剃り), 一枚歯 (一枚刃). Claims de piel, barba y «verse más joven» no verificados en la ficha: revisar antes de publicar.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4', speed: '1.25', model: 'eleven_v3',
  note: 'Una toma continua 1.25× (14.94 s). La línea 1 empieza en el cuadro 0 del hook.'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  generacion: 'npx remotion render caption-overlay --props=props60.json --crf=14 --concurrency=2 (ttchop-post_templates, vps-projects); voz remuxeada AAC 192k',
  nota: 'Rótulos con la palabra correcta (返品します, 剃り, 一枚刃).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma de 13.5 s del máster', fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada, nota: 'Estándar estandar-thumbnail-video.md. Sin precio ni CTA.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Caso 60 sin referencia: r1 cuadros 20–80 (hook, voz desde el cuadro 0) · r2 0.5 s/4.5 s · r3 0.5 s/4.0 s · r4 1.0 s/4.4 s.',
  note: 'Máster final. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13), sin re-render.'}};
mods['15'] = {status: 'complete', data: {title: 'これ、変身？ちがう、返品！', hashtags: '#TikTokShopこれ買い #カミソリ #往復式 #1枚刃 #返品',
  title_es: '¿Lo transformo? No, devolver', nota: 'Título y hashtags entregados a Arturo (2026-12-22).'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({nombre: back.fields.name.stringValue, published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
