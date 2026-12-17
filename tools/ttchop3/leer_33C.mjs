// Lee en vivo el copy (m15) de la publicación 33 C.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};
const base = 'users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/tiktok-7713361824346852626-C';
const dec = v => 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? v.booleanValue : 'integerValue' in v ? Number(v.integerValue) : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const j = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const d = Object.fromEntries(Object.entries(j.fields || {}).map(([k, v]) => [k, dec(v)]));
console.log('name:', d.name);
console.log('published:', d.published);
console.log('copyTitle:', d.copyTitle);
console.log('copyHashtags:', d.copyHashtags);
console.log('m15:', JSON.stringify(d.modules?.['15']?.data, null, 1));
console.log('m8 approved:', d.modules?.['8']?.data?.approvedVersion, '| versiones:', (d.modules?.['8']?.data?.versions || []).map(v => v.id).join(','));
