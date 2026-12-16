// Comprueba si el m5 del 7684 apunta a objetos PROPIOS (no a los del 48) antes de borrar nada.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const B = 'ttchop3.firebasestorage.app';
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const P = '/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/';
const prefijo = n => `users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/${n}/`;

// 1) objetos del m5 del 7684
console.log('=== bucket: prefijo modules/5 del 7684 ===');
const d = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${B}/o?prefix=${encodeURIComponent(prefijo('tiktok-7684309639982337301') + 'modules/5/')}`, {headers: auth})).json();
for (const o of (d.items || [])) console.log((o.size / 1e6).toFixed(2) + 'MB', o.name.replace(prefijo('tiktok-7684309639982337301'), ''), '| md5:', (o.md5Hash || '').slice(0, 8));

// 2) los paths que el doc del 7684 tiene guardados en m5
console.log('\n=== doc 7684 m5.data.grabaciones[].path ===');
const x = await (await fetch(api + P + 'tiktok-7684309639982337301', {headers: auth})).json();
const mods = dec(x.fields.modules);
const g = mods['5']?.data || {};
console.log('claves m5:', Object.keys(g).join(', '));
for (const r of (g.grabaciones || g.recordings || [])) {
  const ruta = decodeURIComponent((r.path || '').replace(`https://firebasestorage.googleapis.com/v0/b/${B}/o/`, '').split('?')[0]);
  console.log(' -', ruta, '|', r.name || '', '|', r.resolution || '', r.duration || '');
}

// 3) md5 de los objetos del 48 (para ver si son los mismos binarios)
console.log('\n=== bucket: prefijo del 48 (media/) ===');
const d48 = await (await fetch(`https://storage.googleapis.com/storage/v1/b/${B}/o?prefix=${encodeURIComponent(prefijo('wIcc6g2TjlFDkBTrRP4i') + 'media/')}`, {headers: auth})).json();
for (const o of (d48.items || [])) console.log((o.size / 1e6).toFixed(2) + 'MB', o.name.split('/').pop(), '| md5:', (o.md5Hash || '').slice(0, 8));
