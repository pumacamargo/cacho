// Escribe el módulo 8 (guion) de tiktok-7684309639982337301 como CLON TRADUCIDO, línea por línea del MP4 original.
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

// Original del MP4 (transcripción del m4, alineada por toma) · adaptación ES (revisión) · JP (producción).
const ORIG_ES = [
  '«La voy a regresar, alv 😭»',
  '…devolver esta cochinada, y no porque me ayude a mantener una buena postura y evitar esa joroba que me hace sentir inseguro,',
  'tampoco porque me haga verme más alto y confiado, haciendo que la ropa se me vea mucho mejor.',
  'Lo único que me decepcionó es que hoy le bajaron muchísimo el precio, y además le pusieron envío gratis, cuando hace apenas unos días yo la compré a precio normal.',
  'Pícale al carrito naranja antes de que se agote o regrese a su precio normal.',
];
const ADAPT_ES = [
  '«La voy a regresar 😭»',
  '…devolver esta cochinada, y no porque me ayude a mantener una buena postura y evitar esa joroba que me hace sentir inseguro,',
  'tampoco porque me haga verme más alto y confiado, haciendo que la ropa se me vea mucho mejor.',
  'Lo único que me decepcionó es que hoy le bajaron un montón el precio, cuando hace apenas unos días yo la compré a precio normal.',
  'Pícale al carrito naranja.',
];
const ADAPT_JP = [
  'これ、返品します 😭',
  'このポンコツを返すのは、姿勢をラクに保てるからでも、あの猫背が気にならなくなるからでもなくて、',
  '背が高く見えて自信が持てるからでもない。服の見え方まで良くなるのに。',
  '唯一の不満は、今日値段が下がったこと。数日前に買ったばかりなのに。',
  '下のオレンジのカートからどうぞ。',
];

const m8 = {
  theme: 'RECREACIÓN del molde @elcapitanc1 (video 7684309639982337301) con las grabaciones propias. CLON TRADUCIDO: el guion del MP4 original se conserva línea por línea (gancho, frases, orden y cierre) y solo se cambian las palabras imprescindibles: se quita el precio con cifras, el «envío gratis» y la urgencia del cierre (defecto de la casa). Se conserva el giro narrativo: el gancho «la voy a regresar» y el «no porque… tampoco porque…» que desemboca en la única decepción, el precio. Cinco enunciados = cinco tomas: 1↔grab 03 · 2↔grab 01 · 3↔grab 02 · 4 y 5 se cubren con ventanas de las grabaciones 01/02 (no hay gesto propio de señalar hacia abajo ni de taparse los ojos). Relación aprobada por Arturo el 2026-12-16.',
  approvedVersion: 'v2',
  versions: [{
    id: 'v2', language: 'ja', createdAt: new Date().toISOString(),
    original_es: ORIG_ES.join('\n'), script: ADAPT_JP.join('\n'), es: ADAPT_ES.join('\n'),
    note: 'v2 — clon traducido; cotejo original → adaptación entregado a Arturo en español (2026-12-16). Sustituye a v1 (descartada: era una reescritura, no una traducción). El japonés es texto de producción: se sintetiza tras su OK.',
  }],
};

console.log('cotejo por toma:');
ORIG_ES.forEach((o, i) => console.log(`  ${i + 1}. ${o}\n     → ${ADAPT_ES[i]}\n     JP: ${ADAPT_JP[i]}`));
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const doc = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
const mods = Object.fromEntries(Object.entries(doc.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
mods['8'] = {status: 'complete', data: m8};
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log('módulos:', Object.entries(back).map(([k, v]) => k + ':' + v.status).join(' '));
console.log('m8 versión:', back['8'].data.approvedVersion, '| JP líneas:', back['8'].data.versions[0].script.split('\n').length, '| original_es:', !!back['8'].data.versions[0].original_es);
