// Registra el caso 47 en ttchop3: m11 rótulos, m12 portada, m13/m14 montaje, m15 copy. Uso: node registrar_47.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'I3ltze63FZNXi6qWfhqw';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const tok = async () => JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token;
const props = JSON.parse(await fs.readFile('/root/caso47/edit/props_47.json', 'utf8'));
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

const TITLE = '1個買ったら、ミニスクイーズが7個も付いてきた';
const HASHTAGS = '#TikTokShopこれ買い #スクイーズ #ぷにぷに #ストレス解消グッズ #ミニスクイーズ';
const TITLE_ES = 'Compré uno y me llegaron 7 mini squishies de regalo';

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo), token = randomUUID(), b = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {'Authorization': 'Bearer ' + await tok(), 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}

const V = '/root/caso47/edit/v47_master_clean.mp4';
const duracion = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim()).toFixed(3);
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const bytes = (await fs.stat(V)).size;
console.log('máster:', duracion, 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');

if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir('/root/caso47/edit/v47_cover.png', `${base}/modules/12/${randomUUID()}.png`, 'image/png');

const m11 = {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  path: urlVideo,
  generacion: 'npx remotion render index.ts caption-overlay --props=props_47.json --crf=14 en ttchop-post_templates (vps-projects); audio de la voz aprobada remuxeado (aac 192k)',
  nota: 'Once rótulos, uno por línea del guion aprobado, con ventanas medidas de las marcas de PALABRA del ASR de la voz final (0.00 / 3.00 / 6.72 / 8.74 / 10.86 / 12.30 / 14.16 / 16.02 / 18.76 / 21.38 / 24.32 / fin). Píldora blanca estándar centerY 505. Sin tag ni flecha (el molde del canal tampoco los trae). Aviso 「※個人の感想です」 todo el video.'};
const m12 = {cuadro: 'fotograma de 25.9 s del video base (toma 11 = clip 12: sostiene el gato amarillo dentro de la bolsa, primer plano y legible)',
  fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378', fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim, portada: urlPortada, path: urlPortada,
  nota: 'Estándar estandar-thumbnail-video.md. Cuadro del cierre con el PRODUCTO a la vista. Sin precio, CTA, flecha ni porcentaje.'};
const m13 = {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: duracion, bytes, fps: 30, frames,
  inputs: 'Material PROPIO del caso 47 (12 grabaciones del m2, 720x1280) cortadas en 11 tomas nuevas (01·01·02·05·06·04·07·10·11·03·12) encadenadas a las líneas de la voz aprobada (PumaVoice01 JP 1.25×, 26.41 s) + rótulos caption-overlay + portada en el último cuadro',
  command: 'build_base_47.sh (ffmpeg trim/concat) → npx remotion render caption-overlay --props=props_47.json --crf=14 → mux de la voz (aac 192k) → limpieza de metadata en su propia pasada -c copy',
  note: 'Máster final del caso 47. Publica Arturo a mano.'};
const m14 = {path: urlVideo, postPath: urlVideo, note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render.'};
const m15 = {title: TITLE, hashtags: HASHTAGS, title_es: TITLE_ES,
  nota: 'Video: el módulo 15 lleva título + hashtags (sin descripción larga). Sin precio, sin porcentaje y sin urgencia. Los claims del guion salen de la ficha del producto (ミニ7個入り + おまけ, すぐ戻る, 食品グレード) y de la reseña real (3,882).'};

const doc = await (await fetch(`${api}/${base}`, {headers: {Authorization: 'Bearer ' + await tok()}})).json();
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
for (const [n, d] of [['11', m11], ['12', m12], ['13', m13], ['14', m14], ['15', m15]]) mods[n] = {status: 'complete', data: d};
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {'Authorization': 'Bearer ' + await tok(), 'Content-Type': 'application/json'},
   body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: {Authorization: 'Bearer ' + await tok()}})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log(JSON.stringify({completos: Object.entries(back).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  m11captions: back['11'].data.captions.length, m13duration: back['13'].data.duration, m13frames: back['13'].data.frames,
  m15: back['15'].data.title, videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status}));
