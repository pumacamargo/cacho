// Voz del caso 7684309639982337301: UNA toma continua con PumaVoice01 (JP) + atempo 1.25×.
// Escribe el módulo 9 con el audio. Uso: voz_7684.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'tiktok-7684309639982337301';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const work = '/root/voz7684';
const VOZ = {voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4'};
const ATEMPO = 1.25;
await fs.mkdir(work, {recursive: true});

const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
if (!process.env.ELEVENLABS_API_KEY) { console.error('falta ELEVENLABS_API_KEY'); process.exit(1); }

const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token}})).json();
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
const TEXTO = mods['8'].data.versions[0].script;
console.log('texto (' + TEXTO.split('\n').length + ' líneas):'); console.log(TEXTO);

const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const crudo = `${work}/v7684_1.0.mp3`, prop = `${work}/v7684_1.25.mp3`;
if (WRITE && !(await fs.stat(crudo).catch(() => null))) {
  const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
  await textToSpeech({text: TEXTO, voiceId: VOZ.voiceId, outputPath: crudo});
  console.log('TTS ok');
}
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
console.log('1.00× =', dur(crudo).toFixed(2), 's');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', `atempo=${ATEMPO}`, '-c:a', 'libmp3lame', '-b:a', '192k', prop]);
console.log(`${ATEMPO}× =`, dur(prop).toFixed(2), 's');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', 'atempo=1.5', '-c:a', 'libmp3lame', '-b:a', '192k', `${work}/v7684_1.50.mp3`]);
console.log('1.50× =', dur(`${work}/v7684_1.50.mp3`).toFixed(2), 's');

// subir a modules/9 y escribir el módulo
const datos = await fs.readFile(prop), token = randomUUID(), b = '----hermes' + randomUUID();
const ruta = `users/${uid}/channels/${cid}/publications/${pid}/modules/9/${randomUUID()}.mp3`;
const meta = JSON.stringify({name: ruta, contentType: 'audio/mpeg', metadata: {firebaseStorageDownloadTokens: token}});
const auth = {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token};
const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
  Buffer.from(`--${b}\r\nContent-Type: audio/mpeg\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
const up = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
  {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
if (!up.ok) { console.log('fallo subida', up.status, (await up.text()).slice(0, 200)); process.exit(1); }
const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
const m9 = {path: url, voice: VOZ.voice, voiceId: VOZ.voiceId, speed: '1.25', model: 'eleven_v3',
  note: `una sola toma continua @1.25× (atempo) · 1.00×=${dur(crudo).toFixed(2)}s, 1.25×=${dur(prop).toFixed(2)}s, 1.50×=${dur(`${work}/v7684_1.50.mp3`).toFixed(2)}s. Propuesta enviada a Arturo para su OK antes de montar (2026-12-16).`};
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
mods['9'] = {status: 'complete', data: m9};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'}, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH m9:', w.status);
const h = await fetch(url, {method: 'HEAD'});
console.log('m9 HEAD:', h.status, '| ruta:', ruta.split('/').slice(-2).join('/'));
console.log(url);
