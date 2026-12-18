// Registra el resto del caso 54: m11 rótulos, m12 portada, m13/m14 montaje y m15 copy. Uso: registrar_54.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'rl6w7G5fclf8EO87sQtr';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props54.json', 'utf8'));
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

const TITLE = '返品します😭 でも剃り心地が良すぎて手放せない';
const HASHTAGS = '#TikTokShopこれ買い #メンズシェーバー #電気シェーバー #身だしなみ #ギフト';
const TITLE_ES = 'La iba a devolver 😭 pero afeita tan bien que no la suelto';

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

const V = '/root/c54/edit/v54_master_clean.mp4';
const P = '/root/c54/edit/v54_cover.png';
const duracion = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim()).toFixed(3);
const bytes = (await fs.stat(V)).size;
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
console.log('máster:', duracion, 's ·', (bytes / 1e6).toFixed(1), 'MB ·', frames, 'cuadros');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.png`, 'image/png');

const m11 = {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  path: urlVideo,
  generacion: 'npx remotion render index.ts caption-overlay <out> --props=props54.json --codec=h264 --crf=14 --concurrency=2 en ttchop-post_templates (vps-projects); audio de la voz aprobada remuxeado (AAC 192k)',
  nota: 'Cinco rótulos, uno por línea del guion aprobado, con ventanas encadenadas desde las silencios de la voz final (fronteras 1.5333 / 7.3667 / 12.7667 / 17.9000 / fin 23.8000 s). Píldora blanca estándar BAJADA a centerY 1400 (el material es close-up: a 505 tapaba el producto y la cara). Sin tag ni flecha. Aviso 「※個人の感想です」 desde el arranque de la toma 2 hasta el final.'};
const m12 = {cuadro: 'fotograma de 18.5 s del video base (producto en la mano, la banda del texto cae sobre pared y pelo, sin tapar el producto)',
  fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378 (medido x 135-945 / y 301-459 → centro 540.0 · 380.0, alto 158 px)', fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim, portada: urlPortada, path: urlPortada,
  nota: 'Estándar estandar-thumbnail-video.md. Último cuadro del maestro = este fotograma con el texto. Sin precio, CTA, flecha ni porcentaje.'};
const m13 = {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: duracion, bytes, fps: 30, frames,
  inputs: 'Recreación (adaptación) del guion de la publicación tiktok-7684309639982337301 con las grabaciones propias del caso 54: 3 grabaciones cortadas en 5 tomas (1=levanta la rasuradora a cámara ← clip 2 · 2=primer plano del producto ← clip 3 · 3=producto girando, más close-up ← clip 3 · 4=se la acerca a la cara ← clip 1 · 5=señala y cierra ← clip 3), encadenadas a las líneas de la voz aprobada (PumaVoice01 JP 1.25×, 22.39 s) + rótulos caption-overlay + portada en el último cuadro',
  command: 'build_base_54.sh (ffmpeg trim/concat) → npx remotion render caption-overlay --props=props54.json --crf=14 → voz a AAC 192k → limpieza de metadata en su propia pasada -c copy',
  note: 'Máster final del caso. Publica Arturo a mano.'};
const m14 = {path: urlVideo, postPath: urlVideo, note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.'};
const m15 = {title: TITLE, hashtags: HASHTAGS, title_es: TITLE_ES,
  nota: 'Video: el módulo 15 lleva título + hashtags. Sin precio con cifras ni porcentaje. (El guion narra la bajada de precio como situación del molde; el título no la afirma.)'};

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
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status}));
console.log(urlVideo);
