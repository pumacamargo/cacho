// Añade la versión C del guion al módulo 8 y la marca como aprobada.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'tiktok-7716304472443473159-C';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const auth = {Authorization: 'Bearer ' + JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8')).tokens.access_token};
const enc = v => {
  if (v === null) return {nullValue: null};
  if (typeof v === 'string') return {stringValue: v};
  if (typeof v === 'boolean') return {booleanValue: v};
  if (typeof v === 'number') return Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (Array.isArray(v)) return {arrayValue: {values: v.map(enc)}};
  return {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const campos = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, dec(v)]));

const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const doc = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
const m8 = doc.modules['8'];
const guion = [
  'こんな風に見えるのは嫌でしょ？こっちみたいにしたいでしょ？',
  '肌を傷めるだけのこういうの、使うのはやめてください。',
  'しかも毎週買い足さないといけないんですよ。',
  'そのためにあるのが、この多機能シェーバー。',
  'ネット刃で、肌にやさしく、低刺激に剃れます。お風呂でも使えますよ。',
  'アタッチメント付きで、顔も全身もこれ1台。',
  '小型だから、旅行や出張にも持ち運べます。',
  '今ならお得な価格になっています。',
  'だからオレンジのカートをタップして、',
  '気になった人はチェックしてみてください。',
].join('\n');

m8.data.versions.push({
  id: 'v3',
  createdAt: new Date().toISOString(),
  note: 'variación C (producto 電動シェーバー 男女兼用 多機能トリマー): solo cambian las líneas 4, 5 y 6 — nombre del producto y especificaciones. 1,2,3 y 7-10 son del clon y no dependen del producto.',
  script: guion,
});
m8.data.approvedVersion = 'v3';
m8.data.theme = '電動シェーバー 男女兼用 多機能トリマー（Enchenal Lab, 1735290027543529248）— clon del caso 36 adaptado al producto C';
m8.status = 'complete';
const r = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: {...auth, 'Content-Type': 'application/json'},
   body: JSON.stringify({fields: {modules: enc(doc.modules), updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH m8:', r.status);
const back = campos((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {});
console.log('versiones:', back.modules['8'].data.versions.map(v => v.id).join(','), '| aprobada:', back.modules['8'].data.approvedVersion);