// Registra el caso 57 en ttchop3 (publicación UcIZlEW1tEAIPGsGO1zE): m6 producto, m8 guion, m9 voz, m11 rótulos, m12 portada, m13/m14 montaje, m15 copy.
// Corre en vps-projects (ahí vive la sesión de firebase-tools). Uso: node registrar_57.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'UcIZlEW1tEAIPGsGO1zE';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props57.json', 'utf8'));
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo), token = randomUUID(), b = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}

const V = '/root/c57/edit/v57_master_clean.mp4';
const P = '/root/c57/edit/v57_cover.jpg';
const AUDIO = '/root/voz57/v57_1.25.mp3';
const dur = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const duracion = dur(V).toFixed(3);
const bytes = (await fs.stat(V)).size;
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const duracionAudio = dur(AUDIO).toFixed(3);
console.log('máster:', duracion, 's ·', (bytes / 1e6).toFixed(1), 'MB ·', frames, 'cuadros · voz', duracionAudio, 's');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

// Lectura previa: comprobar que la publicación existe y sigue como la dejamos.
const doc0 = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!doc0.fields) { console.log('sin documento o 401:', JSON.stringify(doc0).slice(0, 200)); process.exit(1); }
console.log('publicación:', doc0.fields.name.stringValue, '| published:', doc0.fields.published?.booleanValue);

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(AUDIO, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const PRODUCTO = {
  productId: '1738069904921036492',
  name: 'インビジブルオープンショルダーストラップ（日本監修・薄型で通気性に優れたオープンショルダーストラップ）',
  url: 'https://shop.tiktok.com/jp/pdp/1738069904921036492',
  image: '', price: '', sold: '', reviews: '', rating: '', store: 'TikTok Shop', sku: '', affiliateUrl: '',
  note: 'Producto del caso 57 (mismo producto del 7684 y del 55). Sin precios ni cifras en el guion; la ficha no se volvió a verificar hoy.'
};
const m6 = PRODUCTO;

const m8 = {
  theme: 'Guion del caso 57: molde del video con más vistas del producto (7684 @elcapitanc1, clon v2 aprobado) con una palabra mal dicha en el hook: la persona dice 変身します («me transformo») donde el subtítulo dice 返品します. La persona NO se corrige; el público lo nota. Resto de líneas igual al molde.',
  approvedVersion: 'v1',
  versions: [{
    id: 'v1', approvedVersion: 'v1', language: 'ja',
    original_es: '«La voy a regresar, alv 😭»\n…devolver esta cochinada, y no porque me ayude a mantener una buena postura y evitar esa joroba que me hace sentir inseguro,\ntampoco porque me haga verme más alto y confiado, haciendo que la ropa se me vea mucho mejor.\nLo único que me decepcionó es que hoy le bajaron muchísimo el precio, y además le pusieron envío gratis, cuando hace apenas unos días yo la compré a precio normal.\nPícale al carrito naranja antes de que se agote o regrese a su precio normal.',
    es: '«Esto lo voy a transformar, alv 😭»\n…devolver esta cochinada, y no porque me ayude a mantener una buena postura y evitar esa joroba que me hace sentir inseguro,\ntampoco porque me haga verme más alto y confiado, haciendo que la ropa se me vea mucho mejor.\nLo único que me decepcionó es que hoy le bajaron un montón el precio, cuando hace apenas unos días yo la compré a precio normal.\nPícale al carrito naranja.',
    script: 'これ、変身します。\nこのポンコツを返すのは、姿勢をラクに保てるからでも、あの猫背が気にならなくなるからでもなくて、\n背が高く見えて自信が持てるからでもない。服の見え方まで良くなるのに。\n唯一の不満は、今日値段が下がったこと。数日前に買ったばかりなのに。\n下のオレンジのカートからどうぞ。',
    note: 'v1 — guion del 57. Línea 1 con la palabra mal dicha (変身 en el audio; el subtítulo dice 返品します). Español = cotejo aprobado por Arturo; JP = texto de producción locutado (PumaVoice01 1.25×). Claims del creador (postura, verse más alto, precio de hoy) no verificados en la ficha.'
  }]
};

const m9 = {path: urlVoz, voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4', speed: '1.25', model: 'eleven_v3',
  note: `una sola toma continua @1.25× (atempo) · 1.25×=${duracionAudio}s. Línea 1 con la palabra mal dicha (変身). Enviada a Arturo para su OK antes de montar.`};

const m11 = {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  path: urlVideo,
  generacion: 'npx remotion render index.ts caption-overlay --props=props57.json --codec=h264 --crf=14 --concurrency=2 (ttchop-post_templates, vps-projects); audio de la voz aprobada remuxeado (AAC 192k), sin -shortest',
  nota: 'Cinco rótulos, uno por línea de la voz. Línea 1 muestra 返品します (la persona dice 変身します). Píldora blanca a centerY 1400. Aviso 「※個人の感想です」 desde la línea 2.'};
const m12 = {cuadro: 'fotograma de 12.0 s del video base (la correa puesta)', fuente: 'KeinannMaruPOPjp Regular 400',
  texto: props.endCard.text.lines, posicion: 'bloque centrado x=540, centro y=378',
  fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim, portada: urlPortada, path: urlPortada,
  nota: 'Estándar estandar-thumbnail-video.md. Último cuadro del máster = este fotograma con el texto. Sin precio ni CTA.'};
const m13 = {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: duracion, bytes, fps: 30, frames,
  inputs: 'Caso 57 (Hamaca Shop, correa de hombros): 5 grabaciones propias sin habla (r4, r1, r3, r2, r5) cortadas a las ventanas de la voz v57 (1.25×, 19.38 s): L1 r4 @0.5 1.14 s · L2 r1 @0.5 6.38 s · L3 r3 @0.3 4.70 s · L4 r2 @0.5 4.90 s · L5 r5 @0.5 2.18 s. Rótulos caption-overlay + portada en el último cuadro.',
  command: 'build_base_56.sh (ffmpeg trim/concat) → npx remotion render caption-overlay --props=props57.json --crf=14 → voz AAC 192k → limpieza de metadata (-map_metadata -1 -fflags +bitexact)',
  note: 'Máster final del caso. Publica Arturo a mano.'};
const m14 = {path: urlVideo, postPath: urlVideo, note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.'};
const m15 = {title: '猫背が変身？ちがう、返品！', hashtags: '#TikTokShopこれ買い #薄型ストラップ #オープンショルダーストラップ #返品 #猫背', title_es: 'Mi postura cambia? No, devolver (57)', nota: 'Título y hashtags del 57: propuesta de tt3, pendiente de confirmación de Arturo.'};

const mods = Object.fromEntries(Object.entries(doc0.fields.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
for (const [n, d] of [['6', m6], ['8', m8], ['9', m9], ['11', m11], ['12', m12], ['13', m13], ['14', m14], ['15', m15]]) mods[n] = {status: 'complete', data: d};
const NOMBRE57 = '57 · Correa de hombros (オープンショルダーストラップ) — «変身 / 返品»';
if (mods['3']?.data) mods['3'].data.name = NOMBRE57;
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE57}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const modsBack = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log(JSON.stringify({nombre: back.fields.name.stringValue, published: back.fields.published?.booleanValue,
  completos: Object.entries(modsBack).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  m11captions: modsBack['11'].data.captions.length, m13duration: modsBack['13'].data.duration, m13frames: modsBack['13'].data.frames,
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status,
  vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
