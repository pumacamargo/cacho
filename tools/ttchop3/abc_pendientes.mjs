// Lista las publicaciones del canal Hamaca Shop y señala las multiproducto (series A/B/C)
// mostrando qué módulos traen video (13/14) para detectar series SIN producir.
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>v==null?null:'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'booleanValue' in v?v.booleanValue
 :'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):v;
let out=[], pageToken;
do {
  const u=`${api}/users/${uid}/channels/${cid}/publications?pageSize=300`+(pageToken?`&pageToken=${pageToken}`:'');
  const r=await (await fetch(u,{headers:auth})).json();
  for (const doc of (r.documents||[])) out.push(Object.fromEntries(Object.entries(doc.fields||{}).map(([k,v])=>[k,dec(v)])));
  pageToken=r.nextPageToken;
} while(pageToken);
console.log('TOTAL publicaciones:', out.length);
const filas=[];
for (const d of out) {
  const m=d.modules||{};
  const m3=m['3']?.data||{};
  const m5=m['5']?.data;
  const s5=JSON.stringify(m5||{});
  const esMulti = m3.multiproduct===true || /series|multiprod/i.test(s5);
  if (!esMulti) continue;
  const recs = Array.isArray(m5?.recordings)?m5.recordings:(Array.isArray(m5?.files)?m5.files:[]);
  const series=[...new Set(recs.map(r=>String(r.series??r.tag??r.letra??'').trim()).filter(Boolean))];
  filas.push({name:d.name, published:d.published, multi:m3.multiproduct,
    m5keys:m5?Object.keys(m5):[], nRecs:recs.length, series,
    m13:m['13']?.status, m14:m['14']?.status, m9:m['9']?.status, m12:m['12']?.status, m15:m['15']?.status});
}
console.log('MULTIPRODUCTO:', filas.length);
console.log(JSON.stringify(filas,null,1));
// volcado crudo del m5 de la primera, para ver la forma real
const primera=out.find(d=>{const s5=JSON.stringify(d.modules?.['5']?.data||{});return /series|multiprod/i.test(s5);});
if(primera) console.log('MUESTRA m5:', primera.name, JSON.stringify(primera.modules['5'].data).slice(0,900));
