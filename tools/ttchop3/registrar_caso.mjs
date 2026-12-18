// Registra en ttchop3 un caso del NAS como "video input" (módulo 2) + desmenuzado (módulo 4).
// Uso: node registrar_caso.mjs <CASO> <pid> [--write]
// Entradas: /root/caso<CASO>/{index.jsonl, asr.json, desc.json, NN.jpg} y los MP4 en el NAS.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const CASO = process.argv[2];
const pid = process.argv[3];
const escribir = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const cid = 'Fbf0gEmVBtRtNbe6NP6M';
const NAS = `/mnt/polaris/tiktok/hamaca/edits/${CASO}/input/recordings`;
const DIR = `/root/caso${CASO}`;
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};

const clips = (await fs.readFile(DIR + '/index.jsonl', 'utf8')).trim().split('\n').map(l => JSON.parse(l));
const asr = JSON.parse(await fs.readFile(DIR + '/asr.json', 'utf8'));
const desc = JSON.parse(await fs.readFile(DIR + '/desc.json', 'utf8'));
const asrN = Object.fromEntries(asr.clips.map(c => [c.n, c]));
const esHabla = c => c && ['es', 'en', 'ja'].includes(c.language) && (c.text || '').trim() !== '' && (c.prob || 0) >= 0.5;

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
  if (r.status === 412) {   // ya existe (corrida previa interrumpida): reutiliza el objeto y su token
    const g = await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(ruta)}`, {headers: auth});
    const o = await g.json();
    if (!g.ok) throw new Error(`reuso ${ruta}: ${g.status}`);
    const t = (o.metadata || {}).firebaseStorageDownloadTokens;
    console.log(`  (ya estaba) ${ruta}`);
    return {ruta, url: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${t}`, bytes: datos.length};
  }
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return {ruta, url: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`, bytes: datos.length};
}

const rot = c => ['-90', '90'].includes(String(c.rotation).trim());
const W = rot(clips[0]) ? clips[0].h : clips[0].w;
const H = rot(clips[0]) ? clips[0].w : clips[0].h;
const files = [], frameUrl = {};
for (const c of clips) {
  const nn = String(c.n).padStart(2, '0');
  const mp4 = await subir(`${NAS}/${c.file}`, `users/${uid}/channels/${cid}/publications/${pid}/media/${c.file}`, 'video/mp4');
  const jpg = await subir(`${DIR}/${nn}.jpg`, `users/${uid}/channels/${cid}/publications/${pid}/modules/4/${randomUUID()}_s${nn}.jpg`, 'image/jpeg');
  files.push({url: mp4.url, kind: 'video', bytes: c.bytes, width: W, height: H, name: c.file});
  frameUrl[c.n] = jpg.url;
  console.log(`  subido ${c.file} (${(c.bytes / 1e6).toFixed(1)} MB) + ${nn}.jpg`);
}

const conHabla = clips.filter(c => esHabla(asrN[c.n]));
const idiomaAudio = conHabla.length ? asrN[conHabla[0].n].language : 'es';
const m2 = {files, path: files[0].url, url: files[0].url,
  duration: Math.round(clips.reduce((a, c) => a + c.dur, 0) * 1000) / 1000,
  resolution: `${W}x${H}`, size: files.reduce((a, f) => a + f.bytes, 0),
  method: 'Grabación propia (NAS edits/' + CASO + '/input/recordings) subida como VIDEO DE ENTRADA; no hay referencia de TikTok',
  audio: 'Sí (AAC 48 kHz estéreo)', format: 'MP4'};
const m3 = {script: '', name: String(CASO), resolution: `${W}x${H}`, language: idiomaAudio, type: 'video', aspectRatio: '9:16', targetDuration: '', reference: ''};
const shots = clips.map(c => ({number: c.n, timeRange: `0.000–${c.dur.toFixed(3)} s`, frames: [frameUrl[c.n]],
  framing: desc[String(c.n)]?.framing || '', angle: desc[String(c.n)]?.angle || '',
  movement: desc[String(c.n)]?.movement || '', depthOfField: 'No medida (cámara de mano)',
  description: desc[String(c.n)]?.description || ''}));
const lines = conHabla.flatMap(c => (asrN[c.n].segments || []).map(s => ({text: s.text, time: `clip ${c.n} · ${s.start.toFixed(2)}–${s.end.toFixed(2)} s`})));
const transcription = clips.map(c => `[clip ${c.n} · ${c.file}] ` + (esHabla(asrN[c.n]) ? asrN[c.n].text : '(sin habla detectable)')).join('\n');
const m4 = {shots, lines, transcription, editPlan: [],
  limits: `${clips.length} clip(s) de grabación propia (archivo 1280x720 con rotation=-90 → ${W}x${H} reales), ${m2.duration} s, AAC 48 kHz estéreo. Material de entrada del video subido como video de entrada (módulo 2); cada clip es una toma. Audio: ${conHabla.length ? `habla detectada en los clips ${conHabla.map(c => c.n).join(', ')} (idioma ASR: ${idiomaAudio})` : 'sin habla detectable (solo ruido de manipulación)'}, transcript = ASR automático (faster-whisper small, CPU int8, beam_size=5, vad_filter, 16 kHz mono), sin corrección editorial.`};

const {moduleAction} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const {decode} = await import('/root/projects/ttchop/ttchop3/scripts/project-action.mjs');
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
let p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]));
for (const [n, data] of [['2', m2], ['3', m3], ['4', m4]]) {
  try { p = moduleAction(p, Number(n), data, 'complete'); console.log(`m${n}: ok`); }
  catch (e) { console.log(`m${n} FALLÓ: ${e.message}`); process.exit(1); }
}
if (!escribir) { console.log('DRY-RUN'); process.exit(0); }
const encode = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(encode)}};
  if (typeof v === 'object') return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]))}};
  throw new Error('valor no soportado');
};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: encode(p.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, decode(v)]));
console.log(JSON.stringify({caso: CASO, pid, nombre: back.name,
  completos: Object.entries(back.modules || {}).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  tomas: (back.modules['4'].data.shots || []).length, lineas: (back.modules['4'].data.lines || []).length,
  archivos: (back.modules['2'].data.files || []).length}));
