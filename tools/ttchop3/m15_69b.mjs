// Actualiza SOLO el módulo 15 del caso 69 en ttchop3 (lee todo, cambia el 15, escribe modules). Corre en vps-projects.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'hXIRBolRmutcdQwvNny4';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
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
const cur = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const mods = Object.fromEntries(Object.entries(cur.fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
mods['15'] = {status: 'complete', data: {title: 'ずっと猫背だった私が試してみた', hashtags: '#TikTokShopこれ買い #姿勢 #姿勢矯正 #猫背 #肩こり対策',
  title_es: 'Yo, que siempre tuve mala postura, lo probé', nota: 'Título y hashtags aprobados por Arturo (2026-12-24). Título propuesto por el agente.'}};
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules`, {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods)}})});
console.log('PATCH:', w.status);
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
console.log('título en ttchop3:', back.fields.modules.mapValue.fields['15'].mapValue.fields.data.mapValue.fields.title.stringValue);
