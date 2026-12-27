// Actualiza SOLO el módulo 15 (título y hashtags) del caso 69 en ttchop3: publicación hXIRBolRmutcdQwvNny4. Corre en vps-projects.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'hXIRBolRmutcdQwvNny4';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const m15 = {status: 'complete', data: {title: 'ずっと猫背だった私が試してみた', hashtags: '#TikTokShopこれ買い #姿勢 #姿勢矯正 #猫背 #肩こり対策',
  title_es: 'Yo, que siempre tuve mala postura, lo probé', nota: 'Título y hashtags aprobados por Arturo (2026-12-24). Título propuesto por el agente.'}};
const enc = v => typeof v === 'string' ? {stringValue: v} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const body = {fields: {"modules.15": enc(m15)}};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules.15`, {method: 'PATCH', headers: auth, body: JSON.stringify(body)});
console.log('PATCH m15:', r.status);
if (r.ok) {
  const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
  console.log('título en ttchop3:', back.fields.modules.mapValue.fields['15'].mapValue.fields.data.mapValue.fields.title.stringValue);
}
