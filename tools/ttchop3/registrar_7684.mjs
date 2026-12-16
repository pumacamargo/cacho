// Registra el resto del caso tiktok-7684309639982337301: m11 rótulos, m12 portada, m13/m14 montaje y m15 copy.
// Uso: registrar_7684.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'tiktok-7684309639982337301';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const props = JSON.parse(await fs.readFile('/root/fix49ref/edit/props_7684.json', 'utf8'));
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

const TITLE = '返品します😭 でも姿勢がラクで手放せないストラップ';
const HASHTAGS = '#TikTokShopこれ買い #姿勢サポート #猫背 #ストラップ #肩こり';
const TITLE_ES = 'Iba a devolverlo 😭 pero acaba con la postura tan cómoda que no lo suelto';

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

const V = '/root/fix49ref/edit/v7684_master_clean.mp4';
const duracion = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim()).toFixed(3);
const bytes = (await fs.stat(V)).size;
console.log('máster:', duracion, 's ·', (bytes / 1e6).toFixed(1), 'MB');

if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir('/root/fix49ref/edit/v7684_cover.png', `${base}/modules/12/${randomUUID()}.png`, 'image/png');

const m11 = {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  path: urlVideo,
  generacion: 'npx remotion render index.ts caption-overlay --props=props_7684.json --crf=18 en ttchop-post_templates (vps-projects); audio de la voz aprobada remuxeado (aac 192k)',
  nota: 'Cinco rótulos, uno por línea del guion aprobado, con ventanas encadenadas desde las silencios de la voz final (0.000 / 2.054 / 8.462 / 14.113 / 19.277 / fin 22.533). Píldora blanca estándar centerY 505. Sin tag ni flecha: el molde no trae insertos ni fichas (solo subtítulos quemados). Aviso 「※個人の感想です」 desde el arranque de la toma 2 hasta el final.'};
const m12 = {cuadro: 'fotograma de 20.0 s del video base (cierre: de frente, tira de las correas; la banda del texto cae sobre la pared, no tapa la cara)',
  fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378', fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim, portada: urlPortada, path: urlPortada,
  nota: 'Estándar estandar-thumbnail-video.md. En este material la banda estándar (y 301-459) cae sobre la pared (los cuatro cuadros candidatos la dejaban limpia), así que se pudo usar un cuadro tardío con el producto visible. Sin precio, CTA, flecha ni porcentaje.'};
const m13 = {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: duracion, bytes, fps: 30,
  frames: Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim()),
  inputs: 'Recreación del molde @elcapitanc1: 3 grabaciones propias cortadas en 5 tomas (1=levanta el corrector ← grab 03 · 2=gira y muestra las correas ← grab 01 · 3=de frente se toca el pecho ← grab 02 · 4=frontal ← grab 01 · 5=cierre mirando a cámara ← grab 02), encadenadas a las líneas de la voz aprobada (PumaVoice01 JP 1.25×, 21.11 s) + rótulos caption-overlay + portada en el último cuadro',
  command: 'build_base_7684.sh (ffmpeg trim/concat) → npx remotion render caption-overlay --props=props_7684.json → audio de la voz a AAC 192k → recompresión a <50 MB → limpieza de metadata en su propia pasada -c copy',
  note: 'Máster final del caso. Publica Arturo a mano.'};
const m14 = {path: urlVideo, postPath: urlVideo, note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.'};
const m15 = {title: TITLE, hashtags: HASHTAGS, title_es: TITLE_ES,
  nota: 'Video: el módulo 15 lleva título + hashtags (sin descripción larga). Sin precio, sin porcentaje y sin urgencia.'};

const doc = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
for (const [n, d] of [['11', m11], ['12', m12], ['13', m13], ['14', m14], ['15', m15]]) mods[n] = {status: 'complete', data: d};
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log(JSON.stringify({nombre: (await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields.name.stringValue,
  completos: Object.entries(back).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  m11captions: back['11'].data.captions.length, m13duration: back['13'].data.duration, m13frames: back['13'].data.frames,
  m15: back['15'].data.title, videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status}));
