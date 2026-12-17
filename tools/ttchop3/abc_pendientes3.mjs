// Detalle del caso 42: m6 crudo, variantes del m5 y estado, para saber si B quedó a medias.
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>v==null?null:'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'booleanValue' in v?v.booleanValue
 :'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):v;
for (const id of ['tiktok-7716592916902268178','tiktok-7716592916902268178-A','tiktok-7716592916902268178-copy']) {
  const r=await fetch(`${api}/users/${uid}/channels/${cid}/publications/${id}`,{headers:auth});
  const j=await r.json();
  if(!j.fields){console.log(id,'-> SIN FIELDS', r.status); continue;}
  const d=Object.fromEntries(Object.entries(j.fields).map(([k,v])=>[k,dec(v)]));
  const m=d.modules||{};
  const recs=m['5']?.data?.recordings||[];
  const v2={}; for(const x of recs){const k=(x.variant||'∅')+' | '+(x.tag?x.tag.slice(0,22):'(vacío)'); v2[k]=(v2[k]||0)+1;}
  console.log(`\n== ${id}\n  name: ${d.name}\n  m6: ${JSON.stringify(m['6']?.data)}\n  m5 notA: ${JSON.stringify(m['5']?.data?.nota||'')}\n  variantes: ${JSON.stringify(v2)}\n  statuses: ${Object.entries(m).map(([k,v])=>k+':'+v.status).join(' ')}\n  published: ${d.published} postUrl: ${d.postUrl||''}`);
}
