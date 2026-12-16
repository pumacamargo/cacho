// Fija la relación (approvedBy Arturo) y escribe el guion (módulo 8) de tiktok-7684309639982337301.
// Uso: guion_7684.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'tiktok-7684309639982337301';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));

const JP = [
  'これ、返品しようと思ってました。',
  'でも、着けてみたら姿勢がラクで、この猫背が気にならない。',
  'しかも、服の見え方まで良くなって、前より自信が持てる。',
  '唯一の不満は、今日値段が下がったこと。',
  '気になった人は、下のカートからどうぞ。',
];
const ES = [
  'Iba a devolver esto.',
  'Pero al ponérmelo, la postura se siente cómoda y esta joroba ya no me molesta.',
  'Y además la ropa se me ve mejor: ahora tengo más confianza.',
  'Lo único que me molestó: hoy le bajaron el precio.',
  'Si te interesa, dale al carrito de abajo.',
];

const m8 = {
  theme: 'RECREACIÓN del molde @elcapitanc1 (video 7684309639982337301) con las grabaciones propias. Clon traducido al japonés: se conserva la estructura del molde —gancho de «lo iba a devolver» → postura/joroba → la ropa y la confianza → la única decepción (el precio) → carrito— y solo cambia lo imprescindible. Sin precio, sin porcentaje y sin urgencia (regla de Arturo). El molde trae voz en off en es-MX; aquí el idioma del canal es japonés y la voz es TTS. Cinco enunciados = cinco tomas: 1↔grab 03 · 2↔grab 01 · 3↔grab 02 · 4 y 5 se cubren con ventanas de las grabaciones 01/02 (no hay gesto propio de señalar hacia abajo ni de taparse los ojos), aprobado por Arturo el 2026-12-16.',
  approvedVersion: 'v1',
  versions: [{
    id: 'v1', language: 'ja', createdAt: new Date().toISOString(),
    script: JP.join('\n'), es: ES.join('\n'),
    note: 'v1 — clon traducido del molde. El japonés es texto de producción: se sintetiza tras su OK. Español para su revisión (no lee japonés).',
  }],
};

console.log('módulo 8 propuesto (' + JP.length + ' enunciados):');
JP.forEach((l, i) => console.log(`  toma ${i + 1}: ${l}\n      → ${ES[i]}`));
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const nueva = {...mods};
nueva['7'] = {status: 'complete', data: {mapping: mods['7'].data.mapping.map(m => ({...m, approvedBy: 'Arturo (2026-12-16)'}))}};
nueva['8'] = {status: 'complete', data: m8};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(nueva), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log('módulos:', Object.entries(back).map(([k, v]) => k + ':' + v.status).join(' '));
console.log('m7 aprobado por:', [...new Set(back['7'].data.mapping.map(m => m.approvedBy))].join(' / '));
console.log('m8 líneas:', back['8'].data.versions[0].script.split('\n').length, '| versión aprobada:', back['8'].data.approvedVersion);
