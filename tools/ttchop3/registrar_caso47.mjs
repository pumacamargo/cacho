// Registra en ttchop3 el caso 47 como "video input" (módulo 2) + desmenuzado (módulo 4).
// Corre en vps-projects. Uso: node registrar_caso47.mjs [--write]
// Entradas: /root/caso47/{index.jsonl, asr.json, desc.json, NN.jpg, y los MP4 en el NAS}
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const cid = 'Fbf0gEmVBtRtNbe6NP6M';             // Hamaca Shop
const pid = process.argv[2];                     // id de la publicación
const escribir = process.argv.includes('--write');
const NAS = '/mnt/polaris/tiktok/hamaca/edits/47/input/recordings';
const DIR = '/root/caso47';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};

const clips = (await fs.readFile(DIR + '/index.jsonl', 'utf8')).trim().split('\n').map(l => JSON.parse(l));
const asr = JSON.parse(await fs.readFile(DIR + '/asr.json', 'utf8'));
const desc = JSON.parse(await fs.readFile(DIR + '/desc.json', 'utf8'));   // {n: {framing, angle, movement, description}}
const asrPorN = Object.fromEntries(asr.clips.map(c => [c.n, c]));

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo);
  const token = randomUUID();
  const boundary = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`),
    datos, Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`, {
    method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${boundary}`}, body: cuerpo});
  const j = await r.json();
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return {ruta, url: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`, bytes: datos.length};
}

console.log(`clips: ${clips.length} | ASR: ${asr.clips.length} | idioma: ${[...new Set(asr.clips.map(c => c.language))].join(',')}`);
if (!escribir) { console.log('DRY-RUN (usa --write)'); }

const files = [], frames = {};
for (const c of clips) {
  const nn = String(c.n).padStart(2, '0');
  const origen = `${NAS}/${c.file}`;
  const ancho = (String(c.rotation).trim() === '-90' || String(c.rotation).trim() === '90') ? c.h : c.w;
  const alto = (String(c.rotation).trim() === '-90' || String(c.rotation).trim() === '90') ? c.w : c.h;
  const mp4 = await subir(origen, `users/${uid}/channels/${cid}/publications/${pid}/media/${c.file}`, 'video/mp4');
  const jpg = await subir(`${DIR}/${nn}.jpg`, `users/${uid}/channels/${cid}/publications/${pid}/modules/4/${randomUUID()}_s${nn}.jpg`, 'image/jpeg');
  files.push({url: mp4.url, kind: 'video', bytes: c.bytes, width: ancho, height: alto, name: c.file});
  frames[c.n] = {url: jpg.url, bytes: jpg.bytes, w: ancho, h: alto};
  console.log(`  subido ${c.file} (${(c.bytes / 1e6).toFixed(1)} MB) + ${nn}.jpg`);
}

const idioma = asr.clips.every(c => c.language === asr.clips[0].language) ? asr.clips[0].language : 'es';
const m2 = {
  files, path: files[0].url, duration: Math.round(clips.reduce((a, c) => a + c.dur, 0) * 1000) / 1000,
  resolution: `${files[0].width}x${files[0].height}`, size: files.reduce((a, f) => a + f.bytes, 0),
  method: 'grabación propia subida desde el NAS (input/recordings) como video de entrada',
  audio: 'Sí (AAC 48 kHz estéreo en los 12 clips)', url: '', format: 'MP4',
};
const m3 = {script: '', name: '47', resolution: `${files[0].width}x${files[0].height}`, language: idioma,
  type: 'video', aspectRatio: '9:16', targetDuration: '', reference: ''};
const shots = clips.map(c => ({
  number: c.n, timeRange: `0.000–${c.dur.toFixed(3)} s`, frames: [frames[c.n].url],
  framing: desc[String(c.n)]?.framing || '', angle: desc[String(c.n)]?.angle || '',
  movement: desc[String(c.n)]?.movement || '', depthOfField: 'No medida (cámara de mano)',
  description: desc[String(c.n)]?.description || '',
}));
const lines = clips.flatMap(c => (asrPorN[c.n]?.segments || []).map(s => ({
  text: s.text, time: `clip ${c.n} · ${s.start.toFixed(2)}–${s.end.toFixed(2)} s`,
})));
const transcription = clips.map(c => `[clip ${c.n} · ${c.file}] ${asrPorN[c.n]?.text || ''}`).join('\n');
const m4 = {
  shots, lines, transcription, editPlan: [],
  limits: `${clips.length} clips de grabación propia (${files[0].width}x${files[0].height} reales; el archivo declara 1280x720 con rotation=-90), ${m2.duration} s en total, AAC 48 kHz estéreo. Es el material de entrada del video, subido como video de entrada (módulo 2): cada clip es una toma. El transcript es ASR automático (faster-whisper small, CPU int8, beam_size=5, vad_filter, audio 16 kHz mono) sin corrección editorial.`,
};

const {moduleAction} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const {decode} = await import('/root/projects/ttchop/ttchop3/scripts/project-action.mjs');
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
let p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]));
if (!p.modules) { console.log('no pude leer la publicación', pid); process.exit(1); }
for (const [n, data] of [['2', m2], ['3', m3], ['4', m4]]) {
  try { p = moduleAction(p, Number(n), data, 'complete'); console.log(`m${n}: complete`); }
  catch (e) { console.log(`m${n} FALLÓ: ${e.message}`); process.exit(1); }
}
if (!escribir) { console.log('DRY-RUN: nada escrito'); process.exit(0); }

const encode = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(encode)}};
  if (typeof v === 'object') return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]))}};
  throw new Error('valor no soportado');
};
const ahora = new Date().toISOString();
const body = {fields: {modules: encode(p.modules), updatedAt: {stringValue: ahora}}};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify(body)});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, decode(v)]));
const comp = Object.entries(back.modules || {}).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(',');
console.log(JSON.stringify({pid, nombre: back.name, completos: comp, tomas: (back.modules['4'].data.shots || []).length, lineas: (back.modules['4'].data.lines || []).length, archivos: (back.modules['2'].data.files || []).length}));
