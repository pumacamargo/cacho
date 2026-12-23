// Registra el caso 66 (video traducción, afeitadora Mison Lab 1736465548831065304) en ttchop3: publicación 2xE48Dh2top8WUprRc45. Corre en vps-projects.
// Uso: node registrar_66.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = '2xE48Dh2top8WUprRc45';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/c66/edit/v66c_master.mp4', P = '/root/c66/edit/v66_portada.jpg', VOZ = '/root/voz66/voz66_master.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props66b.json', 'utf8'));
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
const NOMBRE = '66 · Afeitadora Mison Lab (traducción, dos voces) · «今日もらった»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['Me acaban de regalar esta afeitadora, se ve buenísima. Es de Mison Lab.', 'Nada más la aprietas y empieza a cargar y a activarse. Tiene dos cabezales.',
  'Es chiquita, la puedes llevar a donde sea, y se recarga desde aquí.', 'Es resistente al agua (IPX7), así que la puedes usar y lavar sin problema.',
  'Para la cara se siente muy bien, te rasuras todo lo que quieras.', 'Te va a gustar mucho, no vas a tener ningún problema.',
  'Ahora está la promoción, aprovecha. Haz clic abajo.', 'Te va a encantar.'];
const SCRIPT = ['今日これもらったの。すごくいい感じ、ミソンラボのシェーバーなんだよ。', '押すとすぐ動き出すの。ヘッドが二つ付いてるんだよ。',
  '小さくて、どこにでも持っていけるの。充電もここからできるよ。', '防水（IPX7）だから、水洗いしても大丈夫。', '顔にもすごく使いやすい。好きなだけ剃れるよ。',
  '本当に気に入ると思う。全然問題ないよ。', '今、キャンペーン中だよ。下のオレンジのカートからどうぞ。', '本当におすすめ。'].join('\n');

mods['3'] = {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE,
  targetDuration: '', reference: 'Grabación propia (video traducción).', script: '', note: 'Traducción ES→JA; un hablante (hombre). Versión con el guion de la marca.'}};
mods['6'] = {status: 'complete', data: {productId: '1736465548831065304', name: 'Mison Lab 電動シェーバー メンズ 往復式髭剃り（3Dフローティングヘッド・IPX7・Type-C）',
  url: 'https://shop.tiktok.com/jp/pdp/1736465548831065304', image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '',
  note: 'Producto confirmado por Arturo (2026-12-23). Sin precio ni cifras en el copy.'}};
mods['8'] = {status: 'complete', data: {theme: 'VIDEO TRADUCCIÓN · afeitadora Mison Lab · 1 hablante (PumaVoice01) · palabras de niño en el audio: ヘット (L2) y じゅうてん (L3); el rótulo muestra ヘッド y 充電. La persona NO se corrige.',
  approvedVersion: 'v2', versions: [{id: 'v2', approvedVersion: 'v2', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'),
  note: 'v2 — guion de la marca (ES aprobado por Arturo). Claims solo de la ficha: IPX7, dos cabezales, recargable, compacto.'}]}};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4', speed: '1.25', model: 'eleven_v3',
  note: '8 líneas, 1.25×, 0.25 s entre líneas. Versión con el guion de la marca (regenerada completa).'}};
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  nota: '8 frases clave (una por línea del guion), píldora centerY 505. Rótulos con ヘッド y 充電 (las palabras correctas).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'fotograma a 7.5 s del máster', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['防水・小型', '持ち運びに便利'],
  posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada,
  nota: 'Estándar estandar-thumbnail-video.md. Portada hecha aparte del máster: el último cuadro del video aún no la lleva (pendiente de decidir).'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames,
  inputs: 'Grabación 20261222_205946.mp4 (56.7 s) recortada a 22.8 s; voz 8 líneas; rótulos caption-overlay.',
  note: 'Máster 1080×1920. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}};
mods['15'] = {status: 'complete', data: {title: '今日もらった、ミソンラボのシェーバー！', hashtags: '#TikTokShopこれ買い #シェーバー #メンズシェーバー #防水 #髭剃り',
  title_es: 'Hoy me regalaron una afeitadora de Mison Lab', nota: 'Título y hashtags enviados a Arturo por Telegram (2026-12-23).'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({nombre: back.fields.name.stringValue, published: back.fields.published?.booleanValue,
  completos: Object.keys(st).filter(k => st[k] === 'complete').join(','), pendientes: Object.keys(st).filter(k => st[k] !== 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
