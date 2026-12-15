// Registra en ttchop3 las capas del caso 50: m11 (rótulos/caption-overlay) y m12 (portada).
// Uso: node registrar_capas50.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'ZRPtWdrBsFbC0ILoAv7e';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const props = JSON.parse(await fs.readFile(process.argv[2] || '/root/voz50/props50.json', 'utf8'));

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo);
  const token = randomUUID(), boundary = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${boundary}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${boundary}`}, body: cuerpo});
  const j = await r.json();
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return url;
}

const m11 = {
  tipo: 'caption-overlay',
  pill: props.pill,
  captions: props.captions,
  disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  generacion: 'npx remotion render index.ts caption-overlay --props=props50.json --crf=18 en ttchop-post_templates (vps-projects); audio del máster de voz remuxeado con -c copy (MD5 idéntico: 5f232392f3078dfdd915a40547b69710)',
  nota: 'Nueve rótulos, uno por línea del guion aprobado (frase-clave corta en japonés), ventanas encadenadas desde las fronteras de la voz (fronteras.json): 0.98→4.18→10.28→16.10→18.02→22.36→24.78→26.16→30.69→32.219. Píldora blanca estándar centerY 505. Sin tag ni flecha (no hay gesto de señalar). Aviso 「個人の感想です」 visible todo el video.',
};
const m12 = {
  cuadro: 'fotograma de 18.0 s del video base (el último cuadro no deja limpia la banda del texto y el producto se lee peor)',
  fuente: 'KeinannMaruPOPjp Regular 400',
  texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378',
  fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim,
  nota: 'Estándar estandar-thumbnail-video.md. Medido con PIL sobre el PNG: bbox x 255–825 / y 301–459 → centro 540.0 · 380.0, alto 159 px. Fondo con el producto (la alfombra enrollada) visible y reconocible; sin precio, CTA, flecha ni porcentaje.',
};

if (!WRITE) { console.log('DRY-RUN: m11 y m12 preparados'); process.exit(0); }
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
m11.path = await subir('/root/voz50/voz50_con_overlays.mp4', `${base}/modules/11/${randomUUID()}.mp4`, 'video/mp4');
m12.portada = m12.path = await subir('/root/voz50/voz50_cover.png', `${base}/modules/12/${randomUUID()}.png`, 'image/png');

const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}}
  : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const doc = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const p = Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, dec(v)]));
p.modules['11'] = {status: 'complete', data: m11};
p.modules['12'] = {status: 'complete', data: m12};
p.coverUrl = m12.portada;
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(p.modules), coverUrl: {stringValue: p.coverUrl}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
const h1 = await fetch(back.modules['11'].data.path, {method: 'HEAD'}), h2 = await fetch(back.modules['12'].data.portada, {method: 'HEAD'});
console.log(JSON.stringify({completos: Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  m11: back.modules['11'].status + ' ' + back.modules['11'].data.captions.length + ' rótulos',
  m12: back.modules['12'].status + ' ' + JSON.stringify(back.modules['12'].data.texto),
  coverUrl: (back.coverUrl || '').slice(-24), videoHEAD: h1.status, portadaHEAD: h2.status, published: back.published}));
