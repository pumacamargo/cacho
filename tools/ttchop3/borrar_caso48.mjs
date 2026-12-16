// Borra la publicación del caso 48 en tt3: sus objetos de Storage + el documento de Firestore.
// Uso: node borrar_caso48.mjs --apply   (sin --apply solo lista)
import fs from 'node:fs/promises';
import {homedir} from 'node:os';

const APPLY = process.argv.includes('--apply');
const B = 'ttchop3.firebasestorage.app';
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'wIcc6g2TjlFDkBTrRP4i';
const pre = `users/${uid}/channels/${cid}/publications/${pid}/`;
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const docUrl = `${api}/users/${uid}/channels/${cid}/publications/${pid}`;
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token};

export const listar = async () => {
  let tok = null, items = [];
  do {
    const u = `https://storage.googleapis.com/storage/v1/b/${B}/o?prefix=${encodeURIComponent(pre)}` + (tok ? `&pageToken=${tok}` : '');
    const d = await (await fetch(u, {headers: auth})).json();
    items = items.concat(d.items || []); tok = d.nextPageToken;
  } while (tok);
  return items;
};

const items = await listar();
console.log(`objetos bajo el prefijo: ${items.length}`);
for (const o of items) console.log('  ', (o.size / 1e6).toFixed(2) + 'MB', o.name.replace(pre, ''));

if (!APPLY) { console.log('DRY-RUN (usa --apply para borrar)'); process.exit(0); }

for (const o of items) {
  const r = await fetch(`https://storage.googleapis.com/storage/v1/b/${B}/o/${encodeURIComponent(o.name)}`, {method: 'DELETE', headers: auth});
  console.log(`DELETE ${o.name.replace(pre, '')} → ${r.status}`);
  if (!r.ok && r.status !== 404) { console.log('  fallo:', (await r.text()).slice(0, 200)); process.exit(1); }
}
const rd = await fetch(docUrl, {method: 'DELETE', headers: auth});
console.log('DELETE doc →', rd.status);

// verificación
const restantes = await listar();
console.log('objetos restantes bajo el prefijo:', restantes.length);
const rc = await fetch(docUrl, {headers: auth});
console.log('GET doc tras borrar →', rc.status, rc.status === 404 ? '(borrado ✓)' : '');
