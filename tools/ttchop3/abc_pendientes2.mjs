// Detalle de las publicaciones multiproducto: id, nombre, producto (m6), series del m5 y estado de módulos.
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
  for (const doc of (r.documents||[])) out.push({id:doc.name.split('/').pop(), ...Object.fromEntries(Object.entries(doc.fields||{}).map(([k,v])=>[k,dec(v)]))});
  pageToken=r.nextPageToken;
} while(pageToken);
const corto=s=>String(s||'').replace(/^Enchenal Lab /,'').split('【')[0].split(' ').slice(0,3).join(' ').trim();
for (const d of out) {
  const m=d.modules||{}; const m3=m['3']?.data||{};
  const m5=m['5']?.data; const s5=JSON.stringify(m5||{});
  if (!(m3.multiproduct===true || /series|multiprod/i.test(s5))) continue;
  const recs=Array.isArray(m5?.recordings)?m5.recordings:[];
  const tags={}; for(const r of recs){const t=corto(r.tag??r.series??''); if(t)tags[t]=(tags[t]||0)+1;}
  const st=n=>m[String(n)]?.status||'-';
  console.log(`\n${d.id}\n  NOMBRE: ${d.name}\n  M6: ${corto(m['6']?.data?.name)} | M5 recs: ${recs.length} | tags: ${JSON.stringify(tags)}\n  estados 6:${st(6)} 8:${st(8)} 9:${st(9)} 11:${st(11)} 12:${st(12)} 13:${st(13)} 14:${st(14)} 15:${st(15)} | published:${d.published}`);
}
// volcado de las llaves de una grabación
const ej=out.map(d=>d.modules?.['5']?.data?.recordings).find(a=>Array.isArray(a)&&a.length);
if(ej) console.log('\nLLAVES de una grabación m5:', JSON.stringify(Object.keys(ej[0])), '\n  ejemplo:', JSON.stringify(ej[0]).slice(0,400));
