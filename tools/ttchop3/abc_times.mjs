// Fechas (createTime/updateTime) de las publicaciones multiproducto de Hamaca Shop.
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>v==null?null:'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'booleanValue' in v?v.booleanValue
 :'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):v;
let pt, rows=[];
do {
  const u=`${api}/users/${uid}/channels/${cid}/publications?pageSize=300`+(pt?`&pageToken=${pt}`:'');
  const r=await (await fetch(u,{headers:auth})).json();
  for (const doc of (r.documents||[])) {
    const d=Object.fromEntries(Object.entries(doc.fields||{}).map(([k,v])=>[k,dec(v)]));
    const s5=JSON.stringify(d.modules?.['5']?.data||{});
    if (!(d.modules?.['3']?.data?.multiproduct===true || /マルチ|multiprod/i.test(s5))) continue;
    rows.push({name:d.name, id:doc.name.split('/').pop(), created:doc.createTime, updated:doc.updateTime,
      prod:(d.modules?.['6']?.data?.name||'').replace(/^【[^】]*】/,'').replace(/^Enchenal Lab /,'').split(' ').slice(0,2).join(' '),
      m13:d.modules?.['13']?.status, m11:d.modules?.['11']?.status, m7:d.modules?.['7']?.status});
  }
  pt=r.nextPageToken;
} while(pt);
rows.sort((a,b)=>a.updated.localeCompare(b.updated));
for (const r of rows) console.log(`${r.updated.slice(0,10)}  upd ${r.updated.slice(0,19)}  cre ${r.created.slice(0,10)}  m13:${String(r.m13).padEnd(8)} m11:${String(r.m11).padEnd(8)} m7:${String(r.m7).padEnd(8)} ${r.name}\n            ${r.id}  [${r.prod}]`);
