// Voz del caso 47 (squishies): UNA toma continua con PumaVoice01 (JP) + atempo 1.25×; escribe el m9.
// Uso: node voz47.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'I3ltze63FZNXi6qWfhqw';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const work = '/root/voz47';
const VOZ = {voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4'};
const ATEMPO = 1.25;
await fs.mkdir(work, {recursive: true});
const tok = async () => JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token;

const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
if (!process.env.ELEVENLABS_API_KEY) { console.error('falta ELEVENLABS_API_KEY'); process.exit(1); }

const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: {Authorization: 'Bearer ' + await tok()}})).json();
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
const TEXTO = mods['8'].data.versions[0].script;
console.log('m8: ' + TEXTO.split('\n').length + ' líneas');

const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const crudo = `${work}/v47_1.0.mp3`, prop = `${work}/v47_1.25.mp3`, rapido = `${work}/v47_1.50.mp3`;
if (!WRITE) { console.log('DRY-RUN: sintetizaría la toma continua (' + TEXTO.length + ' chars)'); process.exit(0); }
if (!(await fs.stat(crudo).catch(() => null))) {
  const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
  await textToSpeech({text: TEXTO, voiceId: VOZ.voiceId, outputPath: crudo});
  console.log('TTS ok');
}
console.log('1.00× =', dur(crudo).toFixed(2), 's');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', `atempo=${ATEMPO}`, '-c:a', 'libmp3lame', '-b:a', '192k', prop]);
console.log(`${ATEMPO}× =`, dur(prop).toFixed(2), 's');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', 'atempo=1.5', '-c:a', 'libmp3lame', '-b:a', '192k', rapido]);
console.log('1.50× =', dur(rapido).toFixed(2), 's');

const datos = await fs.readFile(prop), token = randomUUID(), b = '----hermes' + randomUUID();
const ruta = `users/${uid}/channels/${cid}/publications/${pid}/modules/9/${randomUUID()}.mp3`;
const meta = JSON.stringify({name: ruta, contentType: 'audio/mpeg', metadata: {firebaseStorageDownloadTokens: token}});
const auth = {Authorization: 'Bearer ' + await tok()};
const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
  Buffer.from(`--${b}\r\nContent-Type: audio/mpeg\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
const up = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
  {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
if (!up.ok) { console.log('fallo subida', up.status, (await up.text()).slice(0, 200)); process.exit(1); }
const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
mods['9'] = {status: 'complete', data: {path: url, voice: VOZ.voice, voiceId: VOZ.voiceId, speed: '1.25', model: 'eleven_v3',
  note: `una sola toma continua @1.25× (atempo); 1.00×=${dur(crudo).toFixed(2)}s, 1.25×=${dur(prop).toFixed(2)}s, 1.50×=${dur(rapido).toFixed(2)}s. Enviada a Arturo para su OK antes de montar (2026-12-16).`}};
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'}, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH m9:', w.status);
console.log('m9 HEAD:', (await fetch(url, {method: 'HEAD'})).status, '| ruta:', ruta.split('/').slice(-2).join('/'));
