// Recorre TODOS los canales del proyecto y lista publicaciones multiproducto (series A/B/C).
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>v==null?null:'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'booleanValue' in v?v.booleanValue
 :'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):v;
const chan=await (await fetch(`${api}/users/${uid}/channels?pageSize=100`,{headers:auth})).json();
for (const c of (chan.documents||[])) {
  const cid=c.name.split('/').pop();
  const cd=Object.fromEntries(Object.entries(c.fields||{}).map(([k,v])=>[k,dec(v)]));
  let n=0, multi=[];
  let pt;
  do {
    const u=`${api}/users/${uid}/channels/${cid}/publications?pageSize=300`+(pt?`&pageToken=${pt}`:'');
    const r=await (await fetch(u,{headers:auth})).json();
    for (const doc of (r.documents||[])) {
      n++;
      const d=Object.fromEntries(Object.entries(doc.fields||{}).map(([k,v])=>[k,dec(v)]));
      const m3=d.modules?.['3']?.data||{};
      const s5=JSON.stringify(d.modules?.['5']?.data||{});
      if (m3.multiproduct===true || /マルチ|multiprod/i.test(s5)) multi.push(d.name);
    }
    pt=r.nextPageToken;
  } while(pt);
  console.log(`CANAL ${cid} «${cd.name||cd.title||''}» — ${n} publicaciones | multiproducto: ${multi.length}`);
  multi.forEach(x=>console.log('   -', x));
}
