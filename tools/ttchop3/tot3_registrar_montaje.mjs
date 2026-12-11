// Registra la media y los módulos de un VIDEO ya montado en una publicación de ttchop3.
// Sube los archivos con nombres nuevos (evita el 412 de ifGenerationMatch=0) y escribe
// módulos 9 (voz), 11 (overlays), 12 (portada), 13 (montaje), 14 (post) + coverUrl y previewUrl.
//
// Uso:  node tot3_registrar_montaje.mjs <pid> <config.json> [--write]
//
// config.json:
// {
//   "canal": "Fbf0gEmVBtRtNbe6NP6M",            // opcional (por defecto Hamaca Shop)
//   "video":   "/ruta/final.mp4",                // módulo 13 y 14 (obligatorio)
//   "overlay": "/ruta/overlay_raw.mp4",          // módulo 11 (opcional)
//   "voz":     "/ruta/voz.mp3",                  // módulo 9 (opcional)
//   "portada": "/ruta/endcard.png",              // módulo 12 (opcional)
//   "preview": "/ruta/preview.mp4",              // previewUrl (opcional)
//   "poster":  "/ruta/poster.jpg",               // coverUrl (opcional)
//   "props":   "/ruta/props.json",               // para captions/tag/arrow/disc/endCard del módulo 11
//   "notas": { "9": "...", "11": "...", "12": "...", "13": "...", "14": "..." },
//   "inputs":  [{"clipId":"01","src":"01.mp4"}]  // módulo 13 (opcional)
// }
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const [pid, cfgPath] = process.argv.slice(2);
const WRITE = process.argv.includes('--write');
if (!pid || !cfgPath) { console.error('uso: node tot3_registrar_montaje.mjs <pid> <config.json> [--write]'); process.exit(1); }
const cfg = JSON.parse(await fs.readFile(cfgPath, 'utf8'));
const cid = cfg.canal || 'Fbf0gEmVBtRtNbe6NP6M';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;

const enc = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.filter(x => x !== undefined).map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, enc(x)]))}};
};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));
const probe = f => {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,width,height,r_frame_rate,nb_frames', '-of', 'json', f]).toString());
  const v = (j.streams || []).find(s => s.codec_type === 'video');
  return {duration: Number(j.format?.duration || 0), bytes: Number(j.format?.size || 0),
    width: v?.width || 0, height: v?.height || 0, frames: Number(v?.nb_frames || 0),
    fps: v?.r_frame_rate ? Math.round(Number(v.r_frame_rate.split('/')[0]) / Number(v.r_frame_rate.split('/')[1] || 1)) : 0};
};
async function subir(archivo, carpeta, mime) {
  const ext = archivo.split('.').pop();
  const ruta = `${base}/${carpeta}/${randomUUID()}.${ext}`;
  const datos = await fs.readFile(archivo);
  const token = randomUUID();
  const boundary = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`), datos,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${boundary}`}, body: cuerpo});
  const j = await r.json();
  if (!r.ok) { console.log('  fallo subida', carpeta, JSON.stringify(j).slice(0, 160)); return null; }
  return {url: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`, bytes: datos.length};
}

const doc = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
if (!doc.name) { console.error('no encontré la publicación', pid); process.exit(1); }
const mods = doc.modules;
const props = cfg.props ? JSON.parse(await fs.readFile(cfg.props, 'utf8')) : null;
const n = cfg.notas || {};
const urls = {};

console.log('publicación:', doc.name, '| id:', pid);
for (const [clave, carpeta, mimeFijo] of [['video', 'modules/13', 'video/mp4'], ['overlay', 'modules/11', 'video/mp4'],
  ['voz', 'modules/9', 'audio/mpeg'], ['portada', 'modules/12', 'image/png'],
  ['preview', 'media/preview_v', 'video/mp4'], ['poster', 'media/poster_v', 'image/jpeg']]) {
  if (!cfg[clave]) continue;
  const ext = (cfg[clave].split('.').pop() || '').toLowerCase();
  const mime = {jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', mp3: 'audio/mpeg'}[ext] || mimeFijo;
  const p = probe(cfg[clave]);
  console.log(`  ${clave}: ${cfg[clave]} (${p.bytes} B, ${p.duration.toFixed(3)} s)`);
  if (!WRITE) continue;
  const carpetaReal = carpeta.startsWith('media/') ? carpeta.replace('_v', '/') : carpeta;
  const ruta = carpeta.startsWith('media/') ? `${carpetaReal}/${randomUUID()}-${clave}.${cfg[clave].split('.').pop()}` : carpeta;
  const up = await subir(cfg[clave], ruta, mime);
  if (!up) process.exit(1);
  urls[clave] = up.url;
}

if (!WRITE) { console.log('\n(dry-run: sin --write no se sube ni se escribe nada)'); process.exit(0); }

if (urls.voz) mods['9'] = {status: 'complete', data: {...(mods['9']?.data || {}), path: urls.voz,
  note: n['9'] || mods['9']?.data?.note || ''}};
if (urls.overlay) mods['11'] = {status: 'complete', data: {...(mods['11']?.data || {}),
  ...(props ? {captions: props.captions, tag: props.tag, arrow: props.arrow, disc: props.disc, endCard: props.endCard} : {}),
  path: urls.overlay, note: n['11'] || mods['11']?.data?.note || ''}};
if (urls.portada) mods['12'] = {status: 'complete', data: {...(mods['12']?.data || {}),
  path: urls.portada, portada: urls.portada,
  ...(props ? {texto: props.endCard?.text?.lines, fontSize: props.endCard?.text?.fontSize,
    lineHeight: props.endCard?.text?.lineHeight, outlineWidth: props.endCard?.text?.outlineWidth,
    outlineColor: props.endCard?.text?.outlineColor, color: props.endCard?.text?.color,
    scrim: props.endCard?.scrim?.opacity} : {}),
  note: n['12'] || mods['12']?.data?.note || ''}};
if (urls.video) {
  const p = probe(cfg.video);
  mods['13'] = {status: 'complete', data: {path: urls.video, duration: p.duration.toFixed(3), fps: p.fps,
    width: p.width, height: p.height, frames: p.frames, bytes: p.bytes, speed: '1.0',
    note: n['13'] || '', ...(cfg.inputs ? {inputs: cfg.inputs} : {})}};
  mods['14'] = {status: 'complete', data: {path: urls.video, postPath: urls.video,
    note: n['14'] || 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.'}};
}
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=previewUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'},
   body: JSON.stringify({fields: {
     modules: enc(mods),
     ...(urls.poster ? {coverUrl: {stringValue: urls.poster}} : {}),
     ...(urls.preview ? {previewUrl: {stringValue: urls.preview}} : {}),
     updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const back = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
console.log('releído:', back.name, '| completos:', Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','));
for (const [etq, u] of [['m9', back.modules['9']?.data?.path], ['m11', back.modules['11']?.data?.path],
  ['m12', back.modules['12']?.data?.path], ['m13', back.modules['13']?.data?.path], ['cover', back.coverUrl], ['preview', back.previewUrl]]) {
  if (!u) continue;
  const t = await fetch(u, {headers: {Range: 'bytes=0-99'}});
  console.log(`  ${etq}: ${t.status} ${t.headers.get('content-type')}`);
}