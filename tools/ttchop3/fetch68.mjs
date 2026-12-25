import fs from "node:fs/promises"; import {homedir} from "node:os";
const conf=JSON.parse(await fs.readFile(homedir()+"/.config/configstore/firebase-tools.json","utf8"));
const h={Authorization:"Bearer "+conf.tokens.access_token};
const base="https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents/users/o5FEYE85OOfn6KRYBdGO6TIKPmy1/channels/Fbf0gEmVBtRtNbe6NP6M/publications/";
const ids={"68":"LKxltMFEKbDEcmrYbFLl","41":"tiktok-7714187206834900232","41B":"tiktok-7714187206834900232-B","41C":"tiktok-7714187206834900232-C"};
const dec=v=>v==null?null:("stringValue" in v?v.stringValue:"integerValue" in v?Number(v.integerValue):"doubleValue" in v?v.doubleValue:"mapValue" in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):"arrayValue" in v?(v.arrayValue.values||[]).map(dec):null);
const out={};
for (const [k,id] of Object.entries(ids)) {
  const d=await (await fetch(base+id,{headers:h})).json();
  const m=d.fields.modules.mapValue.fields;
  const mod=n=>m[n]? dec(m[n]) : {};
  const m5=mod("5"), m2=mod("2"), m8=mod("8"), m15=mod("15");
  const rec=(m5.data?.recordings||[]).map(r=>({name:r.name,dur:r.duration,url:r.url}));
  const files=(m2.data?.files||[]).map(f=>f.url);
  const versions=(m8.data?.versions||[]).map(v=>({script:v.script,es:v.es||v.original_es}));
  out[k]={name:d.fields.name?.stringValue,published:d.fields.published?.booleanValue,rec,files,versions,title:m15.data?{title:m15.data.title,hashtags:m15.data.hashtags}:null,m8status:m8.status||null};
}
await fs.writeFile("/root/s68/meta.json",JSON.stringify(out,null,1));
for (const [k,v] of Object.entries(out)) for (const [j,u] of v.files.entries()) { const r=await fetch(u); await fs.writeFile(`/root/s68/raw/${k}_${j+1}.mp4`,Buffer.from(await r.arrayBuffer())); }
console.log(Object.keys(out).map(k=>k+":"+out[k].rec.length+"rec/"+out[k].files.length+"f/"+out[k].versions.length+"v").join(" "));
