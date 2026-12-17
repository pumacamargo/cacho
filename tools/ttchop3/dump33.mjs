// Vuelca los documentos completos (decodificados) de las publicaciones del caso 33.
import fs from 'node:fs/promises'; import {homedir} from 'node:os';
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token};
const dec=v=>v==null?null:'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'doubleValue' in v?v.doubleValue
 :'booleanValue' in v?v.booleanValue:'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(dec)
 :'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):null;
for (const id of process.argv.slice(2)) {
  const j=await (await fetch(`${api}/users/${uid}/channels/${cid}/publications/${id}`,{headers:auth})).json();
  const d=Object.fromEntries(Object.entries(j.fields||{}).map(([k,v])=>[k,dec(v)]));
  await fs.writeFile(`/root/voz49a/dump_${id}.json`, JSON.stringify(d,null,1));
  console.log('escrito', id, 'bytes', (await fs.stat(`/root/voz49a/dump_${id}.json`)).size);
}
