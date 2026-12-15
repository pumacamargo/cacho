// Separa el caso 49 en «49 A» (video 1) y «49 B» (video 2): cada publicación con SU video como
// video de entrada (m2) y su desmenuzado (m4). Copia los objetos en Storage server-side (no lee el NAS).
// Uso: node dividir_caso49.mjs <pidA> <pidB> [--write]      (pidB ya debe existir)
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const escribir = process.argv.includes('--write');
const pidA = process.argv[2], pidB = process.argv[3];
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const {moduleAction} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const {decode} = await import('/root/projects/ttchop/ttchop3/scripts/project-action.mjs');

const clips = (await fs.readFile('/root/caso49/index.jsonl', 'utf8')).trim().split('\n').map(l => JSON.parse(l));
const asr = JSON.parse(await fs.readFile('/root/caso49/asr.json', 'utf8'));
const desc = JSON.parse(await fs.readFile('/root/caso49/desc.json', 'utf8'));
const asrN = Object.fromEntries(asr.clips.map(c => [c.n, c]));
const esHabla = c => c && ['es', 'en', 'ja'].includes(c.language) && (c.text || '').trim() !== '' && (c.prob || 0) >= 0.5;
const W = 720, H = 1280;

async function objetosDe(pid) {
  const pre = `users/${uid}/channels/${cid}/publications/${pid}/`;
  const l = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o?prefix=${encodeURIComponent(pre)}&maxResults=200`, {headers: auth})).json();
  const out = [];
  for (const it of l.items || []) {
    if (it.name.endsWith('/')) continue;
    const o = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(it.name)}`, {headers: auth})).json();
    out.push({nombre: it.name, base: it.name.split('/').pop(), size: Number(o.size),
      url: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(it.name)}?alt=media&token=${(o.metadata || {}).firebaseStorageDownloadTokens}`});
  }
  return out;
}

// copia server-side dentro del bucket, con token de descarga nuevo
async function copiar(srcNombre, dstNombre, mime) {
  const t = randomUUID();
  const u = `https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(srcNombre)}/copyTo/b/${bucket}/o/${encodeURIComponent(dstNombre)}`;
  const r = await fetch(u, {method: 'POST', headers: auth, body: JSON.stringify({contentType: mime, metadata: {firebaseStorageDownloadTokens: t}})});
  const j = await r.json();
  if (!r.ok) { console.log('COPIA FALLÓ', r.status, JSON.stringify(j).slice(0, 200)); process.exit(1); }
  const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(dstNombre)}?alt=media&token=${t}`;
  const h = await fetch(url, {method: 'HEAD'});
  console.log(`  copiado ${dstNombre.split('/').pop()} → HEAD ${h.status}`);
  return {nombre: dstNombre, url, size: Number(j.size)};
}
const borrar = async nombre => {
  const r = await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(nombre)}`, {method: 'DELETE', headers: auth});
  console.log(`  borrado ${nombre.split('/').pop()}: ${r.status}`);
};

function modulos(clip, media, frameUrl, nombre) {
  const c = asrN[clip.n], d = desc[String(clip.n)] || {};
  const m2 = {files: [{url: media.url, kind: 'video', bytes: clip.bytes, width: W, height: H, name: clip.file}],
    path: media.url, url: media.url, duration: clip.dur, resolution: `${W}x${H}`, size: clip.bytes,
    method: `Grabación propia (NAS edits/49/input/recordings) subida como VIDEO DE ENTRADA; no hay referencia de TikTok`,
    audio: 'Sí (AAC 48 kHz estéreo)', format: 'MP4'};
  const m3 = {script: '', name: nombre, resolution: `${W}x${H}`, language: esHabla(c) ? c.language : 'es', type: 'video', aspectRatio: '9:16', targetDuration: '', reference: ''};
  const shots = [{number: 1, timeRange: `0.000–${clip.dur.toFixed(3)} s`, frames: [frameUrl],
    framing: d.framing || '', angle: d.angle || '', movement: d.movement || '', depthOfField: 'No medida (cámara de mano)', description: d.description || ''}];
  const lines = esHabla(c) ? (c.segments || []).map(s => ({text: s.text, time: `único clip · ${s.start.toFixed(2)}–${s.end.toFixed(2)} s`})) : [];
  const transcription = `[clip 1 de 1 · ${clip.file}] ` + (esHabla(c) ? c.text : '(sin habla detectable)');
  const m4 = {shots, lines, transcription, editPlan: [],
    limits: `1 clip de grabación propia (archivo 1280x720 con rotation=-90 → ${W}x${H} reales), ${clip.dur} s, AAC 48 kHz estéreo. Video completo del caso 49 separado de su par: el otro va en la publicación hermana. Audio: ${esHabla(c) ? `habla detectada (idioma ASR: ${c.language}, dos voces)` : 'sin habla detectable'}, transcript = ASR automático (faster-whisper small, CPU int8, beam_size=5, vad_filter, 16 kHz mono), sin corrección editorial.`};
  return {m2, m3, m4};
}

const docA = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pidA}`, {headers: auth})).json();
let pA = Object.fromEntries(Object.entries(docA.fields || {}).map(([k, v]) => [k, decode(v)]));
const objA = await objetosDe(pidA);
const mp4 = Object.fromEntries(objA.filter(o => /\.mp4$/i.test(o.base)).map(o => [o.base, o]));
const frames = Object.fromEntries(objA.filter(o => /_s(\d+)\.jpg$/.test(o.base)).map(o => [Number(o.base.match(/_s(\d+)\.jpg$/)[1]), o]));
console.log('A: mp4', Object.keys(mp4).join(', '), '| frames', Object.keys(frames).map(n => `s${n}`).join(' '));
if (!mp4[clips[0].file] || !mp4[clips[1].file] || !frames[1] || !frames[2]) { console.log('faltan objetos en A'); process.exit(1); }

const A = modulos(clips[0], mp4[clips[0].file], frames[1].url, '49 A');
const B = modulos(clips[1], mp4[clips[1].file], frames[2].url, '49 B');
console.log('A:', JSON.stringify({tomas: A.m4.shots.length, lineas: A.m4.lines.length, lang: A.m3.language, dur: A.m2.duration}));
console.log('B:', JSON.stringify({tomas: B.m4.shots.length, lineas: B.m4.lines.length, lang: B.m3.language, dur: B.m2.duration}));
if (!escribir) { console.log('DRY-RUN'); process.exit(0); }

// 1) crea la media de B copiando los objetos de A
const dirB = `users/${uid}/channels/${cid}/publications/${pidB}/`;
const mediaB = await copiar(mp4[clips[1].file].nombre, dirB + 'media/' + clips[1].file, 'video/mp4');
const frameB = await copiar(frames[2].nombre, dirB + 'modules/4/' + randomUUID() + '_s01.jpg', 'image/jpeg');
B.m2.files = [{url: mediaB.url, kind: 'video', bytes: clips[1].bytes, width: W, height: H, name: clips[1].file}];
B.m2.path = B.m2.url = mediaB.url;
B.m4.shots[0].frames = [frameB.url];

// 2) escribe A (recortada a su video) y B
for (const [pid, nombre, data, renombrar] of [[pidA, '49 A', A, true], [pidB, '49 B', B, true]]) {
  const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
  let p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, decode(v)]));
  for (const [n, d] of [['2', data.m2], ['3', data.m3], ['4', data.m4]]) {
    try { p = moduleAction(p, Number(n), d, 'complete'); } catch (e) { console.log(`m${n} FALLÓ en ${nombre}: ${e.message}`); process.exit(1); }
  }
  if (renombrar) { p.name = nombre; p.modules['3'].data.name = nombre; }
  const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
    : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
    : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}}
    : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
  const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=name&updateMask.fieldPaths=updatedAt`,
    {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {name: {stringValue: nombre}, modules: enc(p.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
  console.log(`${nombre}: PATCH ${w.status}`);
  if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
}
// 3) A ya no necesita el video 2 ni su fotograma
await borrar(mp4[clips[1].file].nombre);
await borrar(frames[2].nombre);

for (const [pid, nombre] of [[pidA, '49 A'], [pidB, '49 B']]) {
  const f = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, decode(v)]));
  const r1 = await fetch(f.modules['2'].data.files[0].url, {method: 'HEAD'}), r2 = await fetch(f.modules['4'].data.shots[0].frames[0], {method: 'HEAD'});
  console.log(JSON.stringify({pid, nombre: f.name, m3: f.modules['3'].data.name, completos: Object.entries(f.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
    lang: f.modules['3'].data.language, archivos: f.modules['2'].data.files.length, dur: f.modules['2'].data.duration,
    tomas: f.modules['4'].data.shots.length, lineas: (f.modules['4'].data.lines || []).length, mp4: r1.status, frame: r2.status, published: f.published}));
}
