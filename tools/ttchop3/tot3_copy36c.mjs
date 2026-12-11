// Escribe el copy (m15) de 36C y lista las publicaciones para saber qué variantes faltan.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const auth = {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token};
const enc = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.filter(x => x !== undefined).map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, enc(x)]))}};
};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));

const pid = 'tiktok-7716304472443473159-C';
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const doc = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
doc.modules['15'] = {status: 'complete', data: {
  title: '顔も全身もこれ1台。肌にやさしいネット刃の多機能シェーバー',
  hashtags: '#ボディシェーバー #電動シェーバー #ムダ毛処理 #TikTokショップ',
  title_es: 'Cara y todo el cuerpo con un solo aparato: shaver multifunción con cuchilla de malla, suave con la piel',
  nota: 'Título pedido por Arturo (2026-12-11). Sin precio, sin porcentaje y sin urgencia. Solo repite lo que dice el video (ネット刃・顔も全身も・お風呂).',
}};
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'},
   body: JSON.stringify({fields: {modules: enc(doc.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH m15:', r.status);
const back = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
console.log('  m15:', back.modules['15'].status, '|', back.modules['15'].data.title);
console.log('  completos:', Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','));

// publicaciones del canal, para ver qué variantes existen
const docs = (await (await fetch(`${api}/users/${uid}/channels/${cid}/publications?pageSize=200`, {headers: auth})).json()).documents || [];
const casos = {33: 'tiktok-7713361824346852626', 36: 'tiktok-7716304472443473159', 40: 'tiktok-7715482989517458695', 42: 'tiktok-7716592916902268178'};
console.log('\n=== variantes por caso ===');
for (const [n, id] of Object.entries(casos)) {
  const del = docs.filter(d => (d.name.split('/').pop() === id) || d.name.split('/').pop().startsWith(id + '-'));
  const letras = del.map(d => {
    const suf = d.name.split('/').pop().slice(id.length);
    return suf === '' ? 'A' : suf.replace('-', '').toUpperCase();
  });
  console.log(`caso ${n}: hechas=${letras.join(',')}  faltan=${['A', 'B', 'C'].filter(l => !letras.includes(l)).join(',') || '—'}`);
}