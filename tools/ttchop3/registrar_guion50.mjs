// Registra el guion (m8) del caso 50 y marca el TIPO del video: "video traducción".
// Uso: node registrar_guion50.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'ZRPtWdrBsFbC0ILoAv7e';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;

const lines = JSON.parse(await fs.readFile('/root/voz50/lines50.json', 'utf8'));
const script = lines.map(l => l.text).join('\n');
const reparto = lines.map(l => `${l.id} ${l.who === 'H' ? 'hombre' : 'mujer'}`).join(' · ');
const es = [
  'M: ¿Ya lo compraste? Este es el tapete.',
  'M: ¡Te dije que esperaras!',
  'H: Porque es pura suavidad: se siente esponjoso y suave. De verdad que valió la pena, ya no lo suelto.',
  'H: Y mira qué grueso: no se aplasta, y además se puede lavar.',
  'H: Se siente muy bien al tacto.',
  'H: ¿Y por qué tenía que esperar? ¡Más rápido!',
  'M: Ahora está baratísimo, por eso te dije que esperaras.',
  'M: Está barato',
  'H: Ah, bajó de precio. Qué bien.',
  'H: ¿De verdad? Qué alegría.',
  'H: No me arrepiento nada.',
  'H: Se lava, no resbala, va con calefacción de piso y además repele el agua.',
  'M: Desde el carrito de abajo.',
].join('\n');

const m8 = {
  theme: 'VIDEO TRADUCCIÓN (no es recreación de creador ni video de producto del Producer): grabación propia de Arturo con un skit de dos personajes, doblada al japonés con dos voces TTS y cada línea ajustada a la ventana de habla medida de su audio original. Producto: IroDori Plus 高反発ラグマット (p_1734373200317089338). Sin precios ni porcentajes en el texto: el descuento solo se dice en genérico («un descuentazo»).',
  versions: [{
    id: 'v1', createdAt: new Date().toISOString(), script, es,
    note: `Guion aprobado por Arturo tras oír la voz (pidió cambiar el tramo del segundo 23 a voz de hombre; se partió esa línea y el reparto quedó así: ${reparto}). Texto japonés = texto de producción sintetizado (13 líneas, dos voces); el español se conserva para su revisión. Marco de cada línea = fronteras medidas del audio original, encadenadas hasta el arranque de la siguiente (sin silencios) y ajustadas con atempo.`,
  }],
  approvedVersion: 'v1',
};

if (!WRITE) { console.log('DRY-RUN', JSON.stringify(m8).slice(0, 300)); process.exit(0); }
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}}
  : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const doc = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, dec(v)]));
p.modules['8'] = {status: 'complete', data: m8};
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(p.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
console.log(JSON.stringify({nombre: back.name, m8: back.modules['8'].status, lineas: back.modules['8'].data.versions[0].script.split('\n').length,
  tema: back.modules['8'].data.theme.slice(0, 40) + '…', completos: Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','), published: back.published}));
