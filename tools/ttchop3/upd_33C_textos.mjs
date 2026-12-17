// 33 C — actualiza el guion (m8, versión v3 del producto C) y el copy (m15) de la publicación nueva.
// Uso: node upd_33C_textos.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7713361824346852626-C';
const WRITE = process.argv.includes('--write');
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const enc = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.filter(x => x !== undefined).map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, enc(x)]))}};
};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const get = async () => Object.fromEntries(Object.entries(((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {})).map(([k, v]) => [k, dec(v)]));

const L = [
  '上に剃れば肌荒れ、横に剃れば小さな切り傷、そして下に剃っても剃り残しとプツプツができてしまう',
  'これこそ、こんな刃を肌に当てたときに起きていることなんです',
  '肌に優しいのは、低刺激のネット刃で肌を守ってくれる、顔まわりも全身も使えるシェーバー',
  'アタッチメント付きで、顔も全身もこれ1台。しかもお風呂でもOK',
  'しかも今、超お得なセール開催中',
  '今すぐ手に入れて、もう肌をいじめるのはやめましょう。リンクは下に置いておきます',
];
const m15n = {
  title: '剃り方で荒れる肌に。低刺激ネット刃の多機能シェーバー',
  title_es: 'Para la piel que se irrita al rasurar: multitrimmer con cuchilla de red de baja irritación',
  hashtags: '#電動シェーバー #多機能トリマー #男女兼用 #TikTokショップ',
  nota: 'PROPUESTA del agente (2026-12-17) para la variante C (multitrimmer 男女兼用), pendiente del OK de Arturo. Sin precio, sin porcentaje y sin urgencia. Hereda la idea del video (el daño lo hace el método, no la piel). Producto unisex: se quitaron #メンズシェーバー y #肌にやさしい del A y se pusieron los del C.',
};

const doc = await get();
console.log('publicación:', doc.name);
const mods = doc.modules;
const g = mods['8']?.data || {};
const v3 = {id: 'v3', createdAt: new Date().toISOString(),
  script: L.join('\n'),
  note: 'japonés: versión del producto C (multitrimmer unisex). Solo se reescribieron L3 (malla 0.05mm/小型 → 低刺激のネット刃 + 顔まわりも全身も) y L4 (trimmer de pelo largo → アタッチメント + お風呂); L1/L2/L5/L6 son idénticas al A. Cada línea clavada a la duración exacta de la del A.'};
const versions = [...(g.versions || []).filter(v => v.id !== 'v3'), v3];
console.log('m8 antes:', (g.versions || []).map(v => v.id).join(','), '| approved:', g.approvedVersion);
console.log('m8 despues:', versions.map(v => v.id).join(','), '| approved: v3');
console.log('m15 propuesto:', JSON.stringify(m15n).slice(0, 220));

if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
mods['8'] = {status: 'complete', data: {...g, versions, approvedVersion: 'v3',
  theme: 'Enchenal Lab 電動シェーバー 男女兼用 多機能トリマー（p_1735290027543529248 · ¥2,998 · 4.7K vendidas）— variante C del caso 33'}};
mods['15'] = {status: 'complete', data: m15n};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
const back = await get();
console.log('releído m8:', back.modules['8'].status, '| approved:', back.modules['8'].data.approvedVersion, '| versiones:', back.modules['8'].data.versions.map(v => v.id).join(','));
console.log('releído m15:', back.modules['15'].status, '|', back.modules['15'].data.title, '|', back.modules['15'].data.hashtags);
