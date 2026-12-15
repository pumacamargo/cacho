// Termina un caso cuya media YA está en Storage: reconstruye los módulos 2·3·4 desde el listado de Storage
// (sin volver a leer el NAS) y escribe el PATCH. Uso: node finalizar_caso.mjs <CASO> <pid> [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const CASO = process.argv[2];
const pid = process.argv[3];
const escribir = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const cid = 'Fbf0gEmVBtRtNbe6NP6M';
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

// --- listado de Storage (nombre + token de descarga de cada objeto) ---
const pre = `users/${uid}/channels/${cid}/publications/${pid}/`;
const lista = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o?prefix=${encodeURIComponent(pre)}&maxResults=200`, {headers: auth})).json();
if (!lista.items) { console.log('sin objetos:', JSON.stringify(lista).slice(0, 200)); process.exit(1); }
const meta = async nombre => {
  const o = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(nombre)}`, {headers: auth})).json();
  const t = (o.metadata || {}).firebaseStorageDownloadTokens;
  return {nombre, url: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(nombre)}?alt=media&token=${t}`, size: Number(o.size)};
};
const all = [];
for (const it of lista.items) { if (it.name.endsWith('/')) continue; all.push(await meta(it.name)); }
const mp4 = {}, jpg = {};
for (const o of all) {
  const base = o.nombre.split('/').pop();
  const m = base.match(/_s(\d+)\.jpg$/);
  if (/\.mp4$/i.test(base)) mp4[base] = o;
  else if (m) { const n = Number(m[1]); (jpg[n] ||= []).push(o); }
}
const extras = Object.values(jpg).flat().filter(() => false);
console.log('objetos:', all.length, '| mp4:', Object.keys(mp4).join(', '), '| frames:', Object.entries(jpg).map(([n, v]) => `${n}(${v.length})`).join(' '));

// --- módulos (idioma tomado de asr.json, no de index.jsonl) ---
const rot = c => ['-90', '90'].includes(String(c.rotation).trim());
const W = rot(clips[0]) ? clips[0].h : clips[0].w, H = rot(clips[0]) ? clips[0].w : clips[0].h;
const faltan = clips.filter(c => !mp4[c.file]);
if (faltan.length) { console.log('FALTAN mp4 en Storage:', faltan.map(c => c.file).join(', ')); process.exit(1); }
const files = clips.map(c => ({url: mp4[c.file].url, kind: 'video', bytes: c.bytes, width: W, height: H, name: c.file}));
const conHabla = clips.filter(c => esHabla(asrN[c.n]));
const idioma = conHabla.length ? asrN[conHabla[0].n].language : 'es';
const m2 = {files, path: files[0].url, url: files[0].url, duration: Math.round(clips.reduce((a, c) => a + c.dur, 0) * 1000) / 1000,
  resolution: `${W}x${H}`, size: files.reduce((a, f) => a + f.bytes, 0),
  method: 'Grabación propia (NAS edits/' + CASO + '/input/recordings) subida como VIDEO DE ENTRADA; no hay referencia de TikTok',
  audio: 'Sí (AAC 48 kHz estéreo)', format: 'MP4'};
const m3 = {script: '', name: String(CASO), resolution: `${W}x${H}`, language: idioma, type: 'video', aspectRatio: '9:16', targetDuration: '', reference: ''};
const sinFrame = clips.filter(c => !(jpg[c.n] || []).length);
if (sinFrame.length) { console.log('FALTAN frames:', sinFrame.map(c => c.n).join(', ')); process.exit(1); }
const shots = clips.map(c => ({number: c.n, timeRange: `0.000–${c.dur.toFixed(3)} s`, frames: [jpg[c.n][jpg[c.n].length - 1].url],
  framing: desc[String(c.n)]?.framing || '', angle: desc[String(c.n)]?.angle || '', movement: desc[String(c.n)]?.movement || '',
  depthOfField: 'No medida (cámara de mano)', description: desc[String(c.n)]?.description || ''}));
const lines = conHabla.flatMap(c => (asrN[c.n].segments || []).map(s => ({text: s.text, time: `clip ${c.n} · ${s.start.toFixed(2)}–${s.end.toFixed(2)} s`})));
const transcription = clips.map(c => `[clip ${c.n} · ${c.file}] ` + (esHabla(asrN[c.n]) ? asrN[c.n].text : '(sin habla detectable)')).join('\n');
const m4 = {shots, lines, transcription, editPlan: [],
  limits: `${clips.length} clip(s) de grabación propia (archivo 1280x720 con rotation=-90 → ${W}x${H} reales), ${m2.duration} s, AAC 48 kHz estéreo. Material de entrada subido como video de entrada (módulo 2); cada clip es una toma. Audio: ${conHabla.length ? `habla detectada en los clips ${conHabla.map(c => c.n).join(', ')} (idioma ASR: ${idioma})` : 'sin habla detectable (solo ruido de manipulación)'}, transcript = ASR automático (faster-whisper small, CPU int8, beam_size=5, vad_filter, 16 kHz mono), sin corrección editorial.`};

const {moduleAction} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const {decode} = await import('/root/projects/ttchop/ttchop3/scripts/project-action.mjs');
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
let p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]));
for (const [n, data] of [['2', m2], ['3', m3], ['4', m4]]) {
  try { p = moduleAction(p, Number(n), data, 'complete'); console.log(`m${n}: ok (idioma ${idioma}, ${n === '4' ? `${shots.length} tomas / ${lines.length} líneas` : ''})`); }
  catch (e) { console.log(`m${n} FALLÓ: ${e.message}`); process.exit(1); }
}
if (!escribir) { console.log('DRY-RUN'); process.exit(0); }
const encode = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(encode)}};
  if (v === undefined) throw new Error('undefined en ' + JSON.stringify(v));
  if (typeof v === 'object') return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]))}};
  throw new Error('valor no soportado: ' + typeof v);
};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: encode(p.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
// limpieza de fotogramas duplicados (corridas interrumpidas): borra los que no se usaron
for (const [n, v] of Object.entries(jpg)) {
  const usada = shots.find(s => s.number === Number(n)).frames[0];
  for (const o of v) if (o.url !== usada) {
    const d = await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(o.nombre)}`, {method: 'DELETE', headers: auth});
    console.log(`  borrado duplicado ${o.nombre.split('/').pop()}: ${d.status}`);
  }
}
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, decode(v)]));
console.log(JSON.stringify({caso: CASO, pid, nombre: back.name,
  completos: Object.entries(back.modules || {}).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  language: back.modules['3'].data.language, tomas: (back.modules['4'].data.shots || []).length,
  lineas: (back.modules['4'].data.lines || []).length, archivos: (back.modules['2'].data.files || []).length,
  primeraUrl: (back.modules['2'].data.files || [])[0]?.url?.slice(0, 90)}));
