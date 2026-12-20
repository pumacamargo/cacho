// Caso 41: variacion C (copia de la publicacion del A con la letra C).
// Uso: node dup_41C.mjs [--write]
import fs from "node:fs/promises"; import {homedir} from "node:os";
const {duplicatePublication} = await import("/root/projects/ttchop/ttchop3/src/lib/project.js");
const uid="o5FEYE85OOfn6KRYBdGO6TIKPmy1", cid="Fbf0gEmVBtRtNbe6NP6M", srcId="tiktok-7714187206834900232";
const nuevoId=srcId+"-C", NOMBRE="41 · XREAL xbx a01+ — AR glasses C";
const api="https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents";
const auth={Authorization:"Bearer "+JSON.parse(await fs.readFile(homedir()+"/.config/configstore/firebase-tools.json","utf8")).tokens.access_token,"Content-Type":"application/json"};
const dec=v=>"stringValue"in v?v.stringValue:"integerValue"in v?Number(v.integerValue):"booleanValue"in v?v.booleanValue:"nullValue"in v?null:"arrayValue"in v?(v.arrayValue.values||[]).map(dec):"mapValue"in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):null;
const enc=v=>{ if(v===null)return{nullValue:null}; if(typeof v==="string")return{stringValue:v}; if(typeof v==="boolean")return{booleanValue:v}; if(typeof v==="number")return Number.isSafeInteger(v)?{integerValue:String(v)}:{doubleValue:v}; if(Array.isArray(v))return{arrayValue:{values:v.filter(x=>x!==undefined).map(enc)}}; return{mapValue:{fields:Object.fromEntries(Object.entries(v).filter(([,x])=>x!==undefined).map(([k,x])=>[k,enc(x)]))}}; };
const campos=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,dec(v)]));
const src=campos((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${srcId}`,{headers:auth})).json()).fields||{});
console.log("origen:", src.name, "| m5:", src.modules["5"].data.recordings.length);
const copy=duplicatePublication(src,"C");
copy.name=NOMBRE; if(copy.modules["3"]?.data) copy.modules["3"].data.name=NOMBRE;
console.log("copia:", copy.name, "| id:", nuevoId, "| modules:", Object.keys(copy.modules).join(","));
if(!process.argv.includes("--write")){console.log("(dry-run)");process.exit(0);}
const {id:_i,serverUpdateTime:_s,...clean}=copy;
const camposDoc=Object.fromEntries(Object.entries(clean).map(([k,v])=>[k,enc(v)]));
const r=await fetch(`${api}/users/${uid}/channels/${cid}/publications?documentId=${encodeURIComponent(nuevoId)}`,{method:"POST",headers:auth,body:JSON.stringify({fields:camposDoc})});
console.log("POST:",r.status); if(!r.ok){console.log((await r.text()).slice(0,300));process.exit(1);}
const back=campos((await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${nuevoId}`,{headers:auth})).json()).fields||{});
console.log("releído:", back.name, "| status:", back.status, "| published:", back.published, "| metrics:", JSON.stringify(back.metrics), "| m3.name:", back.modules["3"]?.data?.name, "| módulos:", Object.keys(back.modules).join(","));
