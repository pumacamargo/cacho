// Sube la bitácora del caso 54 al Storage de ttchop3 y la lee de vuelta.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', bucket = 'ttchop3.firebasestorage.app';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const ruta = `users/${uid}/54/BITACORA - 54 Rasuradora Enchenal.md`;
const datos = await fs.readFile('/root/c54/BITACORA.md');
const token = randomUUID(), b = '----hermes' + randomUUID();
const meta = JSON.stringify({name: ruta, contentType: 'text/markdown', metadata: {firebaseStorageDownloadTokens: token}});
const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
  Buffer.from(`--${b}\r\nContent-Type: text/markdown\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
const up = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
  {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
if (!up.ok) { console.log('fallo', up.status, (await up.text()).slice(0, 300)); process.exit(1); }
// lectura de vuelta: metadata + descarga
const g = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(ruta)}`, {headers: auth})).json();
const dl = await (await fetch(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`)).text();
console.log(JSON.stringify({ruta, bytes: g.size, contentType: g.contentType, updated: g.updated,
  leido_bytes: Buffer.byteLength(dl), primeras: dl.slice(0, 60).replace(/\n/g, ' ')}));
