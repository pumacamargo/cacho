// Crea una publicación NUEVA en ttchop3 (canal Hamaca Shop) con la lógica de la app
// (`createActions.createPublication`): newPublication + defaults + parámetros del canal.
// Uso: node crear_pub_hamaca.mjs "<nombre>" [--write]   (dry-run por defecto: solo imprime el doc)
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const cid = 'Fbf0gEmVBtRtNbe6NP6M';       // Hamaca Shop
const nombre = process.argv[2];
const escribir = process.argv.includes('--write');
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};

const {newPublication} = await import('/root/projects/ttchop/ttchop3/src/lib/project.js');
const {defaults} = await import('/root/projects/ttchop/ttchop3/src/lib/fields.js');
const {imageTextMode} = await import('/root/projects/ttchop/ttchop3/src/lib/image-generation.js');
const {imageModel, videoModel} = await import('/root/projects/ttchop/ttchop3/src/lib/model-preference.js');
const {referenceCloseness} = await import('/root/projects/ttchop/ttchop3/src/lib/reference-closeness.js');

const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const decode = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));

const canal = decode((await (await fetch(`${api}/users/${uid}/channels/${cid}`, {headers: auth})).json()).fields || {});
const p = newPublication(nombre);
p.modules['12'].data.imageTextMode = imageTextMode(canal.imageTextMode);
p.modules['12'].data.imageModel = imageModel(canal.imageModel);
p.modules['13'].data.videoModel = videoModel(canal.videoModel);
p.modules['3'].data = {...defaults, name: nombre, referenceClosenessPercent: referenceCloseness(canal.referenceClosenessPercent)};

console.log('canal:', canal.name, '| imageTextMode:', canal.imageTextMode, '| imageModel:', canal.imageModel, '| videoModel:', canal.videoModel, '| refCloseness:', canal.referenceClosenessPercent);
console.log('m3.data:', JSON.stringify(p.modules['3'].data));
console.log('m12.data:', JSON.stringify(p.modules['12'].data), '| m13.data:', JSON.stringify(p.modules['13'].data));

if (!escribir) { console.log('DRY-RUN: no se escribió nada (usa --write)'); process.exit(0); }

const encode = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(encode)}};
  if (typeof v === 'object') return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]))}};
  throw new Error('valor no soportado');
};
const fields = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, encode(v)]));
const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications`, {method: 'POST', headers: auth, body: JSON.stringify({fields})});
const j = await r.json();
if (!r.ok) { console.log('ERROR', r.status, JSON.stringify(j).slice(0, 300)); process.exit(1); }
const pid = (j.name || '').split('/').pop();
console.log('CREADA pid:', pid, '| nombre:', nombre);
const back = decode((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields);
console.log('relectura:', JSON.stringify({name: back.name, status: back.status, published: back.published, m3: back.modules['3'].data}));
