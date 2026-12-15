import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
const WRITE = process.argv.includes('--write');
const uid='o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid='Fbf0gEmVBtRtNbe6NP6M', pid='ZRPtWdrBsFbC0ILoAv7e';
const bucket='ttchop3.firebasestorage.app';
const api='https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf=JSON.parse(await fs.readFile(homedir()+'/.config/configstore/firebase-tools.json','utf8'));
const auth={Authorization:'Bearer '+conf.tokens.access_token,'Content-Type':'application/json'};
const base=`users/${uid}/channels/${cid}/publications/${pid}`;
const prod=Object.fromEntries(Object.entries((await (await fetch(`${api}/users/${uid}/channels/${cid}/products/p_1734373200317089338`,{headers:auth})).json()).fields||{}).map(([k,v])=>[k,Object.values(v)[0]]));
const m6={name:prod.name, productId:prod.productId, url:prod.url, store:prod.seller||'TikTok Shop',
  price:(prod.price||'').replace(/\s+/g,' ').replace('円 ','¥').trim(), image:prod.image||'',
  sold:prod.sold||'', reviews:prod.reviews||'', affiliateUrl:'', sku:'', extensionData:{},
  note:`Ficha del catálogo del canal (p_1734373200317089338, scrape ${String(prod.scrapedAt||'').slice(0,10)}); nombre tal cual del título de TikTok Shop que dio Arturo.`};
const m9={model:'eleven_v3', voces:[{rol:'hombre (H)', voice:'PumaVoice01', voiceId:'ve7BOdejheJbgrBriBx4'},
  {rol:'mujer (M)', voice:"Momoko's Voice01", voiceId:'GRqsZfG73utHOQFmLHaY'}],
  path:'', note:'Video traducción: 13 líneas generadas por línea con tts del repo (una toma por línea y por voz) y encajadas con atempo a la ventana de habla medida del audio original; el máster de voz (voz50_master.wav) se montó con adelay+amix y es la pista del módulo 13.'};
async function subir(archivo,ruta,mime){const datos=await fs.readFile(archivo);const token=randomUUID(),b='----hermes'+randomUUID();
  const meta=JSON.stringify({name:ruta,contentType:mime,metadata:{firebaseStorageDownloadTokens:token}});
  const cuerpo=Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`),datos,Buffer.from(`\r\n--${b}--\r\n`)]);
  const r=await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,{method:'POST',headers:{...auth,'Content-Type':`multipart/related; boundary=${b}`},body:cuerpo});
  const j=await r.json(); if(!r.ok) throw new Error(`subida ${ruta}: ${r.status}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length/1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;}
if(!WRITE){console.log('DRY-RUN', m6.name.slice(0,50)); process.exit(0);}
m9.path=await subir('/root/voz50/voz50_master.wav',`${base}/modules/9/${randomUUID()}.wav`,'audio/wav');
const enc=v=>v===null?{nullValue:null}:typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isSafeInteger(v)?{integerValue:String(v)}:{doubleValue:v}):Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x)]))}};
const dec=v=>'stringValue' in v?v.stringValue:'integerValue' in v?Number(v.integerValue):'doubleValue' in v?v.doubleValue:'booleanValue' in v?v.booleanValue:'nullValue' in v?null:'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'mapValue' in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):null;
const p=Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`,{headers:auth})).json()).fields||{}).map(([k,v])=>[k,dec(v)]));
p.modules['6']={status:'complete',data:m6}; p.modules['9']={status:'complete',data:m9};
const w=await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=updatedAt`,{method:'PATCH',headers:auth,body:JSON.stringify({fields:{modules:enc(p.modules),updatedAt:{stringValue:new Date().toISOString()}}})});
console.log('PATCH:',w.status);
const back=Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`,{headers:auth})).json()).fields||{}).map(([k,v])=>[k,dec(v)]));
console.log(JSON.stringify({completos:Object.entries(back.modules).filter(([,v])=>v.status==='complete').map(([k])=>k).join(','),
  m6:back.modules['6'].data.name.slice(0,40), m6price:back.modules['6'].data.price, m9voces:back.modules['9'].data.voces.map(v=>v.voice).join('+'), vozHEAD:(await fetch(back.modules['9'].data.path,{method:'HEAD'})).status}));
