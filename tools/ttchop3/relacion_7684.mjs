// Módulo 7 (Relacionar grabaciones → tomas) de tiktok-7684309639982337301.
// Propuesta: grab 01 → toma 2 · grab 02 → toma 3 · grab 03 → toma 1 (esta la indicó Arturo).
// Uso: node relacion_7684.mjs [--write]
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
const recs = mods['5'].data.recordings;
const shots = mods['4'].data.shots;

console.log('tomas del desmenuzado (m4):');
for (const s of shots) console.log(`  ${s.number}. ${s.timeRange} · ${s.angle} · ${s.description.slice(0, 90)}`);
console.log('\ngrabaciones (m5):');
recs.forEach((r, i) => console.log(`  ${i + 1}. ${r.name} · ${r.duration}s`));

const notas = {
  '20261214_224125.mp4': {shot: 2, nota: 'toma 2 = grabación 01 · gira de perfil y muestra las correas de la espalda (t≈4, 8, 10, 12 y 22-24 s) entre planos frontales ajustándose el corrector. Propuesta 2026-12-16, pendiente tu OK.'},
  '20261214_224157.mp4': {shot: 3, nota: 'toma 3 = grabación 02 · de frente, se ajusta y se toca las correas del pecho con las dos manos (0-12 s) y cierra mirando a cámara. Propuesta 2026-12-16, pendiente tu OK.'},
  '20261214_224221.mp4': {shot: 1, nota: 'toma 1 = grabación 03 · abre levantando el corrector con las dos manos hacia cámara. Lo indicó Arturo (2026-12-16).'},
};
const mapping = recs.map(r => {
  const n = notas[r.name] || {shot: '', nota: 'sin propuesta'};
  return {shot: n.shot, path: r.path, finalName: r.name, approvedBy: '', corrections: [{nota: n.nota}]};
});
console.log('\nmódulo 7 propuesto:');
for (const m of mapping) console.log(`  ${m.finalName} → toma ${m.shot}`);
const huerfanas = shots.map(s => s.number).filter(n => !mapping.some(m => m.shot === n));
console.log('\ntomas SIN grabación:', huerfanas.join(', ') || '(ninguna)');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const nueva = {...mods};
nueva['7'] = {status: 'complete', data: {mapping}};
const previa = doc.fields.notes?.stringValue || '';
const nota = previa + `\n2026-12-16 (relación m7): grabación 01 → toma 2 · grabación 02 → toma 3 · grabación 03 → toma 1 (indicada por Arturo). Las tomas ${huerfanas.join(' y ')} no tienen grabación propia: hay que grabarlas o cubrirlas con ventanas de las existentes.`;
const w = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}?updateMask.fieldPaths=modules&updateMask.fieldPaths=notes&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(nueva), notes: {stringValue: nota}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }

const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth})).json()).fields.modules.mapValue.fields).map(([k, v]) => [k, dec(v)]));
console.log('\n=== LECTURA DE VUELTA ===');
console.log('módulos:', Object.entries(back).map(([k, v]) => k + ':' + v.status).join(' '));
for (const m of back['7'].data.mapping) console.log(`  ${m.finalName} → toma ${m.shot} | aprobado por: ${JSON.stringify(m.approvedBy)} | ${m.corrections[0].nota.slice(0, 60)}…`);
