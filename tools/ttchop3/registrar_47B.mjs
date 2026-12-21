// Variación B del caso 47: crea la publicación I3ltze63FZNXi6qWfhqw-B (copia de la 47 con duplicatePublication) y registra
// m11 rótulos, m12 portada, m13/m14 máster B, m15 copy B. La voz (m9) y el guion (m8) se conservan (mismas líneas).
// Corre en vps-projects. Uso: node registrar_47B.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', srcId = 'I3ltze63FZNXi6qWfhqw';
const nuevoId = srcId + '-B';
const NOMBRE = '47 · Squishies ぷにぷに — grabación propia (12 tomas) B';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const {duplicatePublication} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props47B.json', 'utf8'));
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));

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

const src = campos((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${srcId}`, {headers: auth})).json()).fields || {});
console.log('origen:', src.name, '| m9:', src.modules['9']?.status, '| m8:', src.modules['8']?.status);
const copy = duplicatePublication(src, 'B');
copy.name = NOMBRE; if (copy.modules['3']?.data) copy.modules['3'].data.name = NOMBRE;

const V = '/root/caso47/edit/v47B_master_clean.mp4', P = '/root/caso47/edit/v47B_cover.jpg';
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim()).toFixed(3);
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const bytes = (await fs.stat(V)).size;
console.log('máster B:', dur, 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN · copia:', copy.name, '| id:', nuevoId); process.exit(0); }

const {id: _i, serverUpdateTime: _s, ...clean} = copy;
const r0 = await fetch(`${api}/users/${uid}/channels/${cid}/publications?documentId=${encodeURIComponent(nuevoId)}`,
  {method: 'POST', headers: auth, body: JSON.stringify({fields: Object.fromEntries(Object.entries(clean).map(([k, v]) => [k, enc(v)]))})});
console.log('POST copia:', r0.status); if (!r0.ok) { console.log((await r0.text()).slice(0, 300)); process.exit(1); }

const base = `users/${uid}/channels/${cid}/publications/${nuevoId}`;
const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const mods = Object.fromEntries(Object.entries(copy.modules).map(([k, v]) => [k, v]));
mods['11'] = {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo,
  generacion: 'npx remotion render index.ts caption-overlay --props=props47B.json --codec=h264 --crf=14 --concurrency=2 (ttchop-post_templates); voz de la 47 remuxeada (AAC 192k), sin -shortest',
  nota: 'Variación B: mismas 11 líneas y ventanas que la 47; cambia el orden de tomas (ver m13).'}};
mods['12'] = {status: 'complete', data: {cuadro: 'último cuadro del máster B (toma 11: producto en la mano)', fuente: 'KeinannMaruPOPjp Regular 400',
  texto: props.endCard.text.lines, posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada,
  fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight, color: props.endCard.text.color,
  outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth, scrim: props.endCard.scrim,
  nota: 'Estándar estandar-thumbnail-video.md. Sin precio ni CTA.'}};
mods['13'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur, bytes, fps: 30, frames,
  inputs: 'Caso 47 variación B: las 12 grabaciones de la 47 en 11 tomas en orden nuevo: L1=01 · L2=10 · L3=03 · L4=04 · L5=05 · L6=06 · L7=08 · L8=09 · L9=07 · L10=02 · L11=11 (voz y líneas iguales)',
  command: 'build_base_47B.sh → npx remotion render caption-overlay --props=props47B.json --crf=14 → voz AAC 192k → limpieza de metadata (-map_metadata -1 -fflags +bitexact)',
  note: 'Máster B. Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13), sin re-render.'}};
mods['15'] = {status: 'complete', data: {title: '1個で7個！ミニスクイーズがおまけで付いてきた', hashtags: '#TikTokShopこれ買い #スクイーズ #ぷにぷに #ストレス解消グッズ #ミニスクイーズ',
  title_es: 'Uno y me dieron 7 minis de regalo (variación B)', nota: 'Título B: distinto del de la 47 para no repetir el copy.'}};
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=name`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
console.log(JSON.stringify({nombre: back.name, published: back.published, metrics: back.metrics,
  completos: Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status}));
