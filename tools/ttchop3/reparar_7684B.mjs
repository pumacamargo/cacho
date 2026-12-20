// Repara la copia 7684B: mi registrador se comió el mapa `modules` (clave basura `mapValue`) y no copió la raíz.
// Reconstruye la publicación como la deja el duplicador de la app: raíz completa + módulos 1..17.
// Uso: node reparar_7684B.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pidSrc = 'tiktok-7684309639982337301', pidB = 'tiktok-7684309639982337301-B';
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
// OJO: `modules` es un VALOR de campo → hay que entrar por .mapValue.fields (no usar `campos()` sobre él).
const leer = async (pid) => {
  const j = await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json();
  const raiz = Object.fromEntries(Object.entries(j.fields || {}).map(([k, v]) => [k, dec(v)]));
  const mods = Object.fromEntries(Object.entries(j.fields?.modules?.mapValue?.fields || {}).map(([k, v]) => [k, dec(v)]));
  return {raiz, mods, updateTime: j.updateTime};
};
const src = await leer(pidSrc), copia = await leer(pidB);
console.log('fuente raíz:', Object.keys(src.raiz).sort().join(','));
console.log('fuente módulos:', Object.keys(src.mods).join(','));
console.log('copia raíz:', Object.keys(copia.raiz).sort().join(','));
console.log('copia módulos:', Object.keys(copia.mods).join(','));
console.log('nombre copia actual:', copia.raiz.name);

const nombreB = `${src.raiz.name} B`;
const mods = {};
for (const n of ['1', '2', '3', '4', '5', '6', '7', '10', '16', '17']) mods[n] = src.mods[n] ?? {};
for (const n of ['8', '9', '11', '12', '13', '14', '15']) mods[n] = copia.mods[n];      // ya registrados en la variación
mods['3'] = {...mods['3'], data: {...mods['3'].data, name: nombreB}};                 // nombre en el módulo 3
const faltan = ['8', '9', '11', '12', '13', '14', '15'].filter(n => !mods[n]);
if (faltan.length) { console.error('faltan módulos de la variación:', faltan.join(',')); process.exit(1); }

const campos = {
  name: nombreB,
  published: false,
  status: src.raiz.status || 'idea',
  schemaVersion: src.raiz.schemaVersion ?? 1,
  costs: src.raiz.costs ?? [],
  metrics: [],                                          // una copia NO hereda las vistas del original
  notes: `${src.raiz.notes || ''} · 2026-12-20: variación de reordenamiento B (copia del caso, gancho y cierre intactos).`.trim(),
  previewUrl: src.raiz.previewUrl ?? null,
  postId: src.raiz.postId ?? null,
  postUrl: src.raiz.postUrl ?? null,
  publishedAt: src.raiz.publishedAt ?? null,
  createdAt: copia.raiz.createdAt,                      // se queda el de la copia (para que salga arriba en la rejilla)
  updatedAt: new Date().toISOString(),
  coverUrl: copia.raiz.coverUrl,
  modules: mods,
};
console.log('\nse escribirá:', Object.keys(campos).join(','), '| módulos:', Object.keys(mods).join(','));
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
const mask = Object.keys(campos).map(k => `updateMask.fieldPaths=${k}`).join('&');
const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pidB}?${mask}`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, enc(v)]))})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 400)); process.exit(1); }
const back = await leer(pidB);
const comp = Object.entries(back.mods).filter(([, m]) => m?.status === 'complete').map(([k]) => k).join(',');
console.log(JSON.stringify({nombre: back.raiz.name, published: back.raiz.published, metrics: back.raiz.metrics,
  schemaVersion: back.raiz.schemaVersion, modulos: Object.keys(back.mods).join(','), completos: comp,
  m5: back.mods['5']?.data?.recordings?.length, m3name: back.mods['3']?.data?.name,
  m15: back.mods['15']?.data?.title}, null, 1));
