// 33 B — completa lo que quedó pendiente: guion propio (m8 v3) y copy propio (m15).
// El B se duplicó del A y heredó SU guion (v2) y SU copy, que no son los del B (producto VIO).
// Uso: node upd_33B_textos.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pid = 'tiktok-7713361824346852626-B';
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

// Guion del B: idéntico al del A salvo L3 y L4 (eran los claims del producto A).
const L = [
  '上に剃れば肌荒れ、横に剃れば小さな切り傷、そして下に剃っても剃り残しとプツプツができてしまう',
  'これこそ、こんな刃を肌に当てたときに起きていることなんです',
  '肌に優しいのは、銀イオン抗菌メッシュが肌を守ってくれる、このボディシェーバー',
  'トリマー刃も付いて、VIOも全身もこれ1台。しかも急速充電',
  'しかも今、超お得なセール開催中',
  '今すぐ手に入れて、もう肌をいじめるのはやめましょう。リンクは下に置いておきます',
];
const m15n = {
  title: '剃り方で荒れる肌に。VIOも全身もこれ1台のボディシェーバー',
  title_es: 'Para la piel que se irrita al rasurar: una sola máquina para VIO y todo el cuerpo',
  hashtags: '#ボディシェーバー #メンズシェーバー #電動シェーバー #ムダ毛処理 #TikTokショップ',
  nota: 'PROPUESTA del agente (2026-12-17). El B heredó el copy del A al duplicarse y quedó pendiente en la 2ª corrida (2026-12-11). Sin precio, sin porcentaje y sin urgencia; solo repite lo que dice el video (銀イオン抗菌メッシュ / VIOも全身もこれ1台). Se cambió #肌にやさしい por #ボディシェーバー #ムダ毛処理, que son los del producto B.',
};

const doc = await get();
console.log('publicación:', doc.name, '| published:', doc.published);
const mods = doc.modules;
const g = mods['8']?.data || {};
console.log('\nANTES  m8 versiones:', (g.versions || []).map(v => v.id).join(','), '| approved:', g.approvedVersion);
console.log('ANTES  m8 v2 (heredado del A) L3:', (g.versions || []).find(v => v.id === 'v2')?.script?.split('\n')[2]);
console.log('ANTES  m15:', JSON.stringify(mods['15']?.data));
console.log('\nDESPUES m8 versiones:', [...(g.versions || []).map(v => v.id), 'v3'].join(','), '| approved: v3');
console.log('DESPUES m8 v3 L3:', L[2]);
console.log('DESPUES m15:', JSON.stringify(m15n));

if (!WRITE) { console.log('\n(dry-run)'); process.exit(0); }
const versions = [...(g.versions || []).filter(v => v.id !== 'v3'),
  {id: 'v3', createdAt: new Date().toISOString(), script: L.join('\n'),
   note: 'japonés: versión del producto B (ボディシェーバー メンズ 3in1). Solo se reescribieron L3 (0.05mm極薄メッシュ/小型 → 銀イオン抗菌メッシュ + ボディシェーバー) y L4 (trimmer de pelo largo → トリマー刃 + VIOも全身も); L1/L2/L5/L6 idénticas al A. Es el guion que ya monta el video del B entregado el 2026-12-11.'}];
mods['8'] = {status: 'complete', data: {...g, versions, approvedVersion: 'v3',
  theme: 'Enchenal Lab ボディシェーバー メンズ 3in1（1736656134341756704 · ¥2,818 · 3.2K vendidas）— variante B del caso 33 (cierra el «Pendiente: copy (15) y título del producto B»)'}};
mods['15'] = {status: 'complete', data: m15n};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('\nPATCH:', r.status);
if (!r.ok) { console.log((await r.text()).slice(0, 400)); process.exit(1); }
const back = await get();
console.log('releído m8:', back.modules['8'].status, '| approved:', back.modules['8'].data.approvedVersion, '| versiones:', back.modules['8'].data.versions.map(v => v.id).join(','));
console.log('releído m15:', back.modules['15'].status, '|', back.modules['15'].data.title, '|', back.modules['15'].data.hashtags);
