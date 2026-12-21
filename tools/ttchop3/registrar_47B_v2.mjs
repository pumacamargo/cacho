// Actualiza la variación B del 47 (I3ltze63FZNXi6qWfhqw-B) con la palabra mal dicha de niño en la línea 1 (shot 1).
// Sube máster y voz nuevos, actualiza m8 (guion v2), m9 (voz), m11 (rótulos), m13/m14 (montaje). Mantiene published:false.
// Corre en vps-projects. Uso: node registrar_47B_v2.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'I3ltze63FZNXi6qWfhqw-B';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props47B.json', 'utf8'));
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => (v === null || v === undefined) ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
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

const V = '/root/caso47/edit/v47B_master_clean2.mp4', VOZ = '/root/voz47/v47B_voz_L1mal.mp3';
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim()).toFixed(3);
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const bytes = (await fs.stat(V)).size;
console.log('máster B v2:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB · voz', dur(VOZ), 's');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
if (!cur.fields) { console.log('sin documento:', JSON.stringify(cur).slice(0, 200)); process.exit(1); }
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const m8 = mods['8'].data;
const v1 = m8.versions[0];
const scriptV2 = v1.script.replace('ミニスクイーズが7個も付いてきた', 'ミニスクイーツが7個も付いてきた');
const m8v2 = {...m8, approvedVersion: 'v2', versions: [
  {...v1, id: 'v1', approvedVersion: 'v1'},
  {id: 'v2', approvedVersion: 'v2', language: 'ja', script: scriptV2, es: v1.es, original_es: v1.original_es,
    note: 'v2 — palabra mal dicha de niño en la línea 1 (shot 1): dice スクイーツ (sweets) donde el subtítulo dice スクイーズ. El resto del guion es igual a la v1. La persona NO se corrige.'}
]};
mods['8'] = {status: 'complete', data: m8v2};
mods['9'] = {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4', speed: '1.25', model: 'eleven_v3',
  note: 'Voz de la variación B v2: la línea 1 se regeneró (ミニスクイーツ) y se ajustó a la ventana de 3.00 s con atempo ≈1.48 (la línea sale más rápida que el 1.25× del resto); resto de la voz sin cambios. Duración 26.41 s.'}};
mods['11'] = {status: 'complete', data: {...mods['11'].data, path: urlVideo, pill: props.pill, captions: props.captions, disc: props.disc,
  nota: 'Variación B v2: rótulo 1 muestra スクイーズ (la persona dice スクイーツ). Resto igual a la v1.'}};
mods['13'] = {status: 'complete', data: {...mods['13'].data, path: urlVideo, postPath: urlVideo, duration: dur(V), frames, bytes, fps: 30,
  note: 'Máster B v2 (solo cambian la voz de la línea 1 y el rótulo 1). Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13), sin re-render.'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
console.log(JSON.stringify({published: back.fields.published?.booleanValue,
  m8: back.fields.modules.mapValue.fields['8'].mapValue.fields.data.mapValue.fields.approvedVersion.stringValue,
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
