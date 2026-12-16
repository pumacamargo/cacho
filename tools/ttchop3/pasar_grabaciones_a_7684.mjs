// Corrige el caso tiktok-7684309639982337301 (Referencia @elcapitanc1 · Corrector de postura):
// le pasa como GRABACIONES (módulo 5) los 3 videos que hoy están en la publicación 48
// (wIcc6g2TjlFDkBTrRP4i). Los objetos se COPIAN a la carpeta modules/5 del destino (objetos
// nuevos, con su propio token: reusar la ruta de otro módulo rompería la media de aquel).
// Uso: node pasar_grabaciones_a_7684.mjs [--write]
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const DEST = 'tiktok-7684309639982337301';      // destino (Referencia @elcapitanc1 · Corrector de postura)
const SRC = 'wIcc6g2TjlFDkBTrRP4i';             // caso 48 · Mochila negra (3 tomas)
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const dir = '/root/fix49ref';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const fields = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));

await fs.mkdir(dir, {recursive: true});
const src = fields((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${SRC}`, {headers: auth})).json()).fields);
const dest = fields((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${DEST}`, {headers: auth})).json()).fields);
const videos = src.modules['2'].data.files;
const m5 = dest.modules['5'] || {};
console.log('origen  m2:', videos.map(v => `${v.name} ${v.bytes}B`).join(' | '));
console.log('destino m5 status:', m5.status, '| grabaciones actuales:', (m5.data?.recordings || []).length);
if ((m5.data?.recordings || []).length && !process.argv.includes('--force')) { console.log('El destino YA tiene grabaciones; no toco nada.'); process.exit(0); }

const subida = {records: [], objetos: []};
for (const v of videos) {
  const local = `${dir}/${v.name}`;
  if (!WRITE) { console.log('(dry) bajaría', v.name, 'y subiría a modules/5'); continue; }
  await fs.writeFile(local, Buffer.from(await (await fetch(v.url)).arrayBuffer()));
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', local], {encoding: 'utf8'}).trim());
  const str = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', local], {encoding: 'utf8'}).trim().split(',');
  const [w, h] = str.map(Number);
  const id = `${randomUUID()}.mp4`;
  const ruta = `users/${uid}/channels/${cid}/publications/${DEST}/modules/5/${id}`;
  const token = randomUUID();
  const b = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: 'video/mp4', metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: video/mp4\r\n\r\n`), await fs.readFile(local), Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  const j = await r.json();
  if (!r.ok) { console.log('FALLO subida', v.name, r.status, JSON.stringify(j).slice(0, 200)); process.exit(1); }
  const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
  const fecha = (v.name.match(/^(\d{4})(\d{2})(\d{2})/) || []).slice(1).join('-');
  subida.records.push({name: v.name, path: url, shot: '', variant: '', tag: '', date: fecha || '', size: (await fs.stat(local)).size, resolution: `${w}x${h}`, duration: Math.round(dur * 10) / 10});
  subida.objetos.push({id, name: v.name, bytes: (await fs.stat(local)).size, dur: Math.round(dur * 10) / 10, res: `${w}x${h}`});
  console.log(`  subido ${v.name} → modules/5/${id} (${w}x${h}, ${dur.toFixed(2)} s)`);
}
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const nueva = {...dest.modules};
nueva['5'] = {status: 'complete', data: {recordings: subida.records}};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${DEST}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(nueva), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }

const back = fields((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${DEST}`, {headers: auth})).json()).fields);
const g = back.modules['5'];
console.log('\n=== LECTURA DE VUELTA ===');
console.log('nombre:', JSON.stringify(back.name));
console.log('modulos:', Object.entries(back.modules).map(([k, v]) => k + ':' + v.status).join(' '));
for (const r of g.data.recordings) {
  const hr = await fetch(r.path, {method: 'HEAD'});
  console.log(`  ${r.name} | ${r.resolution} | ${r.duration}s | ${r.size}B | HEAD ${hr.status} | ${r.path.split('/o/')[1].split('?')[0].slice(-40)}`);
}
