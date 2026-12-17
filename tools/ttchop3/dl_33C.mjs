// Descarga los clips de la serie C (05C–09C) desde Storage y copia los 01–04 (pelapapas) del caso A.
import fs from 'node:fs/promises';
const D='/root/work/33_pelapapas_C';
const urls=JSON.parse(await fs.readFile(D+'/urls33.json','utf8'));
await fs.mkdir(D+'/clips',{recursive:true});
for (const n of ['05C.mp4','06C.mp4','07C.mp4','08C.mp4','09C.mp4']) {
  const r=await fetch(urls[n]);
  if(!r.ok){console.log('FALLO',n,r.status);continue;}
  const b=Buffer.from(await r.arrayBuffer());
  await fs.writeFile(`${D}/clips/${n}`, b);
  console.log(n, r.status, (b.length/1048576).toFixed(1)+' MB');
}
for (const n of ['01.mp4','02.mp4','03.mp4','04.mp4']) {
  await fs.copyFile('/root/work/33_pelapapas/clips/'+n, `${D}/clips/${n}`);
}
console.log('clips:', (await fs.readdir(D+'/clips')).join(' '));
