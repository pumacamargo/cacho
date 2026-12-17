// Lee de vuelta el m15 (copy) del caso 49 A desde Firestore para confirmar que quedó registrado.
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M', pid='EclyBe9VSUIJDJNG9Icn';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'booleanValue' in v?v.booleanValue
 :'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):null;
const doc=await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`,{headers:auth})).json();
const d=Object.fromEntries(Object.entries(doc.fields||{}).map(([k,v])=>[k,dec(v)]));
const m=d.modules||{};
console.log(JSON.stringify({
  name: d.name, published: d.published,
  modulos_complete: Object.entries(m).filter(([,v])=>v.status==='complete').map(([k])=>k).sort((a,b)=>a-b).join(','),
  m15_title: m['15']?.data?.title, m15_hashtags: m['15']?.data?.hashtags, m15_title_es: m['15']?.data?.title_es
}, null, 1));
