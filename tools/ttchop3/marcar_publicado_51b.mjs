// Marca published:true en la publicación LwwI12wLuQGQLsSrbiPd-B (variación 51-B) tras confirmar en el celular que TikTok la publicó (2026-12-28). Solo toca el campo published. Corre en vps-projects.
// Uso: node marcar_publicado_51b.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'LwwI12wLuQGQLsSrbiPd-B';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const doc = `${api}/users/${uid}/channels/${cid}/publications/${pid}`;

const antes = await (await fetch(doc, {headers: auth})).json();
console.log('published antes:', antes.fields?.published?.booleanValue, '| nombre:', (antes.fields?.name?.stringValue || '').slice(0, 60));
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
const w = await fetch(`${doc}?updateMask.fieldPaths=published&updateMask.fieldPaths=updatedAt`, {method: 'PATCH', headers: auth,
  body: JSON.stringify({fields: {published: {booleanValue: true}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
const despues = await (await fetch(doc, {headers: auth})).json();
console.log('published después:', despues.fields?.published?.booleanValue);
