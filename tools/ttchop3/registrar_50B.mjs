// Variación B del caso 50 (traducción, dos voces) con la palabra mal dicha de niño en el hook (L1a: ラグマップ).
// Crea ZRPtWdrBsFbC0ILoAv7e-B (copia de la 50, duplicatePublication), sube máster y voz nuevos, y registra
// m8 (guion v2), m9 (voz), m11 (rótulos), m12 (portada = la de la 50), m13/m14 (máster), m15 (copy B).
// Corre en vps-projects. Uso: node registrar_50B.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', srcId = 'ZRPtWdrBsFbC0ILoAv7e';
const nuevoId = srcId + '-B';
const NOMBRE = '50 · Alfombra ultragruesa extra suave — lavable y antideslizante B';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const {duplicatePublication} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props50B.json', 'utf8'));
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => (v === null || v === undefined) ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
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
console.log('origen:', src.name, '| published:', src.published);
const copy = duplicatePublication(src, 'B');
copy.name = NOMBRE; if (copy.modules['3']?.data) copy.modules['3'].data.name = NOMBRE;

const V = '/root/voz50B/v50B_master_clean.mp4', VOZ = '/root/voz50B/voz50B_master.wav', P = '/root/voz50/voz50_cover.jpg';
const dur = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim()).toFixed(3);
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const bytes = (await fs.stat(V)).size;
console.log('máster B:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN · copia:', copy.name, '| id:', nuevoId); process.exit(0); }

const {id: _i, serverUpdateTime: _s, ...clean} = copy;
const r0 = await fetch(`${api}/users/${uid}/channels/${cid}/publications?documentId=${encodeURIComponent(nuevoId)}`,
  {method: 'POST', headers: auth, body: JSON.stringify({fields: Object.fromEntries(Object.entries(clean).map(([k, v]) => [k, enc(v)]))})});
console.log('POST copia:', r0.status); if (!r0.ok) { console.log((await r0.text()).slice(0, 300)); process.exit(1); }

const base = `users/${uid}/channels/${cid}/publications/${nuevoId}`;
const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.wav`, 'audio/wav');

const mods = Object.fromEntries(Object.entries(copy.modules).map(([k, v]) => [k, v]));
const v1 = src.modules['8'].data.versions[0];
const scriptV2 = v1.script.replace('もう買っちゃったの？このラグマット。', 'もう買っちゃったの？このラグマップ。');
if (scriptV2 === v1.script) throw new Error('no encontré la línea L1 en el script');
mods['8'] = {status: 'complete', data: {...src.modules['8'].data, approvedVersion: 'v2', versions: [
  {...v1, id: 'v1', approvedVersion: 'v1'},
  {id: 'v2', approvedVersion: 'v2', language: 'ja', script: scriptV2, es: v1.es, original_es: v1.original_es,
    note: 'v2 — palabra mal dicha de niño en la línea 1 (hook): dice ラグマップ (map) donde el rótulo dice ラグマット (mat). Resto igual a la v1. La persona NO se corrige.'}]}};
mods['9'] = {status: 'complete', data: {...src.modules['9'].data, path: urlVoz,
  note: 'Voz de la variación B: solo cambia la línea 1 (L1a, voz M = Momoko\'s Voice01, ラグマップ; atempo 1.059 a su hueco de 2.22 s). Resto de líneas sin cambios. Máster 32.234 s.'}};
mods['11'] = {status: 'complete', data: {...src.modules['11'].data, path: urlVideo, pill: props.pill, captions: props.captions, disc: props.disc,
  nota: 'Variación B: el rótulo de la línea 1 muestra ラグマット (la persona dice ラグマップ). Resto igual a la 50.'}};
mods['13'] = {status: 'complete', data: {...src.modules['13'].data, path: urlVideo, postPath: urlVideo, duration: dur(V), frames, bytes,
  note: 'Máster B (solo cambian la voz de la línea 1 y el rótulo 1). Publica Arturo a mano.'}};
mods['14'] = {status: 'complete', data: {...(src.modules['14'].data || {}), path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13), sin re-render.'}};
mods['15'] = {status: 'complete', data: {...src.modules['15'].data, title: 'もう買っちゃったの？洗えて滑らないラグマット',
  hashtags: '#TikTokShopこれ買い #ラグマット #カーペット #模様替え #一人暮らし', title_es: 'Ya lo compraste? Alfombra lavable y antideslizante (variación B)',
  nota: 'Título B: distinto del de la 50 para no repetir el copy.'}};

const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=name`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, name: {stringValue: NOMBRE}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
console.log(JSON.stringify({nombre: back.name, published: back.published, metrics: back.metrics,
  completos: Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status, portadaHEAD: (await fetch(urlPortada, {method: 'HEAD'})).status}));
