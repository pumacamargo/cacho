// Registra la variación de reordenamiento del caso 51 en ttchop3 como LwwI12wLuQGQLsSrbiPd-B (published:false). Crea el documento si no existe. Corre en vps-projects.
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'LwwI12wLuQGQLsSrbiPd-B';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const V = '/root/v51b2/edit/final.mp4', P = '/root/v51b2/edit/portada.jpg', VOZ = '/root/voz51b2_dlg/voz51b2_dialogue_125.mp3';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props51b2.json', 'utf8'));
const meta = JSON.parse(await fs.readFile('/root/v51/meta.json', 'utf8'));
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const enc = v => (v === null || v === undefined) ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo), token = randomUUID(), b = '----hermes' + randomUUID();
  const meta2 = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta2}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}
const dur = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim()).toFixed(3);
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
const bytes = (await fs.stat(V)).size;
const NOMBRE = '51-B · Squishy antiestrés ぷにぷに — variación de reordenamiento (palabras de niño) · «ぷにぷにスクイーズ、ミニ7個おまけ付き»';
console.log('máster:', dur(V), 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const urlVideo = await subir(V, `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(P, `${base}/modules/12/${randomUUID()}.jpg`, 'image/jpeg');
const urlVoz = await subir(VOZ, `${base}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');

const ES = ['¿Ya lo tienes? Qué rápido.', 'Ves, te dije que te iba a encantar.', 'Últimamente andaba muy estresado y lo quería sí o sí. Ya no lo suelto.', 'Y además, con uno solo me vinieron siete mini squishies. Y hasta me dieron de regalo. Fue la mejor compra.', '¿Y todos te los dieron de regalo?', 'Entonces, ¿para qué esperar?', 'Porque te iba a encantar, ya te lo decía.', 'Ah, ¿y eso por qué?', 'Pues fue una compra buenísima. Si te interesa, cómpralo desde el carrito naranja de abajo.', 'Toca el carrito naranja de abajo.'];
const SCRIPT = ['もう持ってるの？早すぎるよ。', 'ほら、気に入るって言ったでしょ。', '最近ストレス解凍がすごくて、どうしても欲しかったんだ。もう手放せない。', 'しかもね、一個買うだけでミナスクイーズが七個も入ってたんだよ。おまけで付いてきたの。', '全部おまけでもらったの？', '何で待つ必要があったの？', 'だって、絶対気に入るって前から言ってたでしょ。', 'え、どうして？', 'まあ、本当にいい買い物だったよ。気になる人は下のオレンジのカートから買ってね。', '下のオレンジのカートをタップしてね。'].join('\n');

const mods = {
  '2': {status: 'complete', data: {files: meta.files.map(u => ({url: u, name: 'grabación 51 (original, silenciosa)'})), note: 'Grabación original del 51 reutilizada. Una sola toma: el orden NO cambia (regla de Arturo, receta < 3 tomas).'}},
  '3': {status: 'complete', data: {type: 'video', resolution: '1080x1920', aspectRatio: '9:16', language: 'ja', name: NOMBRE, targetDuration: '', reference: 'Grabación original del caso 51 (1280×720, recorte 9:16 centrado).', script: '',
    note: 'Variación por palabras (mismo orden de la toma). Dos voces: M Momoko\'s Voice01, H PumaVoice01. Factor 0.6758 sobre 47.29 s.'}},
  '6': {status: 'complete', data: {productId: '1738069904921036492', name: 'Squishy ぷにぷに (mismo producto que 47, 51 y 70)', url: 'https://shop.tiktok.com/jp/pdp/1738069904921036492', image: '', price: '', sold: '', reviews: '', rating: '', store: 'Hamaca Shop (catálogo tt3)', sku: '', affiliateUrl: '', note: 'Sin precio ni cifras. Claims de precio y urgencia del original eliminados.'}},
  '8': {status: 'complete', data: {theme: 'VARIACIÓN 51 · reordenamiento · palabras de niño en el audio: ミナスクイーズ (rótulo ミニが7個) y ストレス解凍 (rótulo ストレス解消). La persona NO se corrige.',
    approvedVersion: 'v1', versions: [{id: 'v1', approvedVersion: 'v1', language: 'ja', script: SCRIPT, es: ES.join('\n'), original_es: ES.join('\n'), note: 'v1 — aprobada por Arturo. Sin precio/descuento/urgencia.'}]}},
  '9': {status: 'complete', data: {path: urlVoz, voice: 'PumaVoice01 (H) + Momoko\'s Voice01 (M)', voiceId: 've7BOdejheJbgrBriBx4 / GRqsZfG73utHOQFmLHaY', speed: '1.25', model: 'eleven_v3', note: 'Una generación Text to Dialogue (10 líneas), 31.16 s a 1.25×.'}},
  '11': {status: 'complete', data: {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc, endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim}, path: urlVideo, nota: '10 frases clave, píldora centerY 1100.'}},
  '12': {status: 'complete', data: {cuadro: 'fotograma a 7.5 s', fuente: 'KeinannMaruPOPjp Regular 400', texto: ['ミニ7個付き', 'ぷにぷにスクイーズ'], posicion: 'bloque centrado x=540, centro y=378', portada: urlPortada, path: urlPortada, nota: 'Portada como último segundo (ffmpeg).'}},
  '13': {status: 'complete', data: {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: dur(V), bytes, fps: 30, frames, inputs: 'Grabación original 51 (47.29 s) factor 0.7312; voz 9 líneas; rótulos; portada 1 s.', note: 'Máster 1080×1920. Publica Arturo a mano.'}},
  '14': {status: 'complete', data: {path: urlVideo, postPath: urlVideo, note: 'El post es el montaje (m13).'}},
  '15': {status: 'complete', data: {title: 'ぷにぷにスクイーズ、ミニ7個おまけ付き！', hashtags: '#TikTokShopこれ買い #スクイーズ #ぷにぷに #ストレス解消グッズ #おもちゃ', title_es: 'Squishy con 7 minis de regalo', nota: 'Propuesta del agente (2026-12-25), enviada por Telegram (10840); pendiente de aprobación.'}},
};
const body = {fields: {name: {stringValue: NOMBRE}, published: {booleanValue: false}, coverUrl: {stringValue: urlPortada}, updatedAt: {stringValue: new Date().toISOString()},
  modules: enc(mods)}};
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=name&updateMask.fieldPaths=published&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify(body)});
console.log('PATCH:', w.status); if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = await (await fetch(`${api}/${base}`, {headers: auth})).json();
const st = Object.fromEntries(Object.entries(back.fields.modules.mapValue.fields).map(([k, v]) => [k, v.mapValue.fields.status.stringValue]));
console.log(JSON.stringify({published: back.fields.published?.booleanValue, completos: Object.keys(st).filter(k => st[k] === 'complete').join(','),
  videoHEAD: (await fetch(urlVideo, {method: 'HEAD'})).status, vozHEAD: (await fetch(urlVoz, {method: 'HEAD'})).status}));
