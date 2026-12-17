// Verifica la media del 49 A con GET + Range (la trampa del token: HEAD puede engañar).
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M', pid='EclyBe9VSUIJDJNG9Icn';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'booleanValue' in v?v.booleanValue
 :'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):null;
const d=Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`,{headers:auth})).json()).fields||{}).map(([k,v])=>[k,dec(v)]));
const urls=[d.modules['13'].data.path, d.modules['12'].data.portada, d.modules['9'].data.path];
let bad=0;
for(const u of urls){ const r=await fetch(u,{headers:{Range:'bytes=0-99'}}); const ct=r.headers.get('content-type'); const n=(await r.arrayBuffer()).byteLength;
  const ok=(r.status===206||r.ok); if(!ok){bad++;} console.log(ok?'OK ':'MAL', r.status, ct, n+'B'); }
console.log(JSON.stringify({urls:urls.length, malas:bad, published:d.published, name:d.name}));
