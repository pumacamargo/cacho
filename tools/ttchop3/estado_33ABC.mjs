// Estado en vivo de las 3 variantes del caso 33 (A/B/C) en ttchop3: estado de cada módulo + media + published.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const base = 'users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/';
const dec = v => 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? v.booleanValue : 'integerValue' in v ? Number(v.integerValue) : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const IDS = [['A', 'tiktok-7713361824346852626'], ['B', 'tiktok-7713361824346852626-B'], ['C', 'tiktok-7713361824346852626-C']];
for (const [tag, id] of IDS) {
  const j = await (await fetch(`${api}${base}${id}`, {headers: auth})).json();
  if (!j.fields) { console.log(`\n### ${tag} ${id}  -> NO EXISTE (${j.error?.message})`); continue; }
  const d = Object.fromEntries(Object.entries(j.fields).map(([k, v]) => [k, dec(v)]));
  const mods = d.modules || {};
  const st = Object.keys(mods).sort((a, b) => Number(a) - Number(b)).map(k => `${k}:${mods[k].status === 'complete' ? 'ok' : mods[k].status}`).join('  ');
  console.log(`\n### ${tag}  ${id}`);
  console.log('   name:', d.name);
  console.log('   published:', d.published, '| createTime:', d.createTime, '| updateTime:', d.updateTime);
  console.log('   modulos:', st);
  const media = (mods['2']?.data?.items) || (mods['2']?.data?.media) || null;
  console.log('   m5 grabaciones:', Array.isArray(mods['5']?.data?.recordings) ? mods['5'].data.recordings.length : JSON.stringify(mods['5']?.data)?.slice(0, 120));
  console.log('   m13:', JSON.stringify(mods['13']?.data)?.slice(0, 260));
  console.log('   m15:', JSON.stringify(mods['15']?.data)?.slice(0, 200));
}
