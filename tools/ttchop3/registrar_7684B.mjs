// Variación B del caso 7684309639982337301 (corrector de postura, recreación @elcapitanc1):
// crea la publicación copia `…-B`, sube su media y registra los módulos de la variación.
// Uso: node registrar_7684B.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {execSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M';
const pidSrc = 'tiktok-7684309639982337301', pidB = 'tiktok-7684309639982337301-B';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const work = '/root/7684B';
const props = JSON.parse(await fs.readFile('/root/projects/ttchop/ttchop-post_templates/props_7684B.json', 'utf8'));
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const baseB = `users/${uid}/channels/${cid}/publications/${pidB}`;
const dec = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
  : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]))
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}} : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const campos = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dec(v)]));
const get = async (pid) => { const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications/${pid}`, {headers: auth}); const j = await r.json(); return {existe: r.ok, d: campos(j.fields)}; };

const TITLE = '返品します😭 でも手放せない。姿勢がラクすぎるストラップ';
const HASHTAGS = '#TikTokShopこれ買い #姿勢サポート #猫背 #ストラップ #肩こり';
const TITLE_ES = 'Voy a devolverlo 😭 pero no lo suelto: con esto la postura se pone cómoda sola';
const GUION_JP = `これ、返品します 😭
理由は、今日値段が下がったから。数日前に定価で買ったばかりなのに。
姿勢がラクに保てるからでも、あの猫背が気にならなくなるからでも、ないんだよ。
服の見え方まで良くなるし、背も高く見えるのに、値段だけが悔しい。ほんとに。
下のオレンジのカートからどうぞ。`;
const GUION_ES = ['Voy a devolver esto 😭 (igual que el original)',
  'La razón: que hoy le bajaron el precio. ¡Y yo la compré a precio normal hace apenas unos días!',
  'Y no, no es porque me deje la postura cómoda ni porque esa joroba deje de importarme.',
  'Y hasta la ropa se me ve mejor y parezco más alto… pero el precio es lo único que me molesta. De verdad.',
  'Desde el carrito naranja de abajo. (igual que el original)'];

const dur = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo); const token = randomUUID(), b = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}

// --- 0. estado de las piezas ---
for (const f of ['7684B_overlays.mp4', 'vozB.mp3', '7684B_cover.png', '7684B_master.mp4'])
  console.log(`  ${f}: ${(await fs.stat(`${work}/${f}`).catch(() => null)) ? 'ok' : 'FALTA'}`);
const V = `${work}/7684B_master_clean.mp4`;
const duracion = dur(V).toFixed(3), bytes = (await fs.stat(V)).size;
const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames', '-of', 'default=nw=1:nokey=1', V], {encoding: 'utf8'}).trim());
console.log('máster:', duracion, 's ·', frames, 'cuadros ·', (bytes / 1e6).toFixed(1), 'MB');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

// --- 1. duplicado ---
const src = await get(pidSrc);
if (!src.existe) { console.error('no existe la fuente'); process.exit(1); }
const ya = await get(pidB);
if (!ya.existe) {
  const modsSrc = src.d.modules || {};
  const copy = {
    name: `${src.d.name} B`, published: false, status: src.d.status || 'idea',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    modules: Object.fromEntries(['2', '3', '4', '5', '6', '7'].map(n => [n, {status: 'complete', data: n === '3' ? {...modsSrc['3'].data, name: `${src.d.name} B`} : modsSrc[n].data}])),
  };
  const r = await fetch(`${api}/users/${uid}/channels/${cid}/publications?documentId=${encodeURIComponent(pidB)}`,
    {method: 'POST', headers: auth, body: JSON.stringify({fields: Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, enc(v)]))})});
  console.log('POST copia:', r.status);
  if (!r.ok) { console.log((await r.text()).slice(0, 300)); process.exit(1); }
} else console.log('la copia ya existe; sigo con el registro');

// --- 2. media ---
const urlVoz = await subir(`${work}/vozB.mp3`, `${baseB}/modules/9/${randomUUID()}.mp3`, 'audio/mpeg');
const urlOverlays = await subir(`${work}/7684B_overlays.mp4`, `${baseB}/modules/11/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir(`${work}/7684B_cover.png`, `${baseB}/modules/12/${randomUUID()}.png`, 'image/png');
const urlMaster = await subir(V, `${baseB}/modules/13/${randomUUID()}.mp4`, 'video/mp4');

// --- 3. módulos ---
const m8 = {theme: 'VARIACIÓN DE REORDENAMIENTO del caso original (recreación @elcapitanc1, video 7684309639982337301): mismo material, guion nuevo y orden nuevo, gancho y cierre intactos.',
  approvedVersion: 'v3',
  versions: [
    ...(src.d.modules['8'].data.versions || []),
    {id: 'v3', language: 'ja', script: GUION_JP, es: GUION_ES, voice: 'PumaVoice01 (eleven_v3)', speed: '1.14–1.17×',
     note: 'Variación B (orden T1·T4·T2·T3·T5). Solo la línea 1 (gancho) y la 5 (cierre) se conservan —su audio se recicla del mp3 de la v2—; las 2, 3 y 4 son nuevas: el chiste se cuenta AL REVÉS (primero la razón real, el precio; luego las «falsas razones»: postura y ropa). Sin cifras de precio, sin «envío gratis» y sin urgencia. Aprobado por Arturo el 2026-12-20.',
     createdAt: new Date().toISOString()},
  ]};
const m9 = {path: urlVoz, voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4', speed: '1.14–1.17', model: 'eleven_v3',
  note: 'Variación B: NO es una toma continua nueva. Se reciclan del mp3 de la v2 los segmentos 0→2.054 s (gancho) y 19.275→21.061 s (cierre), y se generan las 3 líneas nuevas con PumaVoice01, cada una ajustada con atempo a la duración EXACTA de su toma (respiración de 0.30 s antes del corte): L2 1.1433× · L3 1.1734× · L4 1.1682×. Total 22.5333 s = el montaje.'};
const m11 = {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  path: urlOverlays,
  generacion: 'npx remotion render index.ts caption-overlay --props=props_7684B.json --crf=14 en ttchop-post_templates (vps-projects); audio (voz reciclada + 3 líneas nuevas) remuxeado a AAC 192k',
  nota: 'Cinco rótulos re-timados al orden nuevo: las fronteras son las de los cuadros del montaje (62/217/409/579/676 → 0 · 2.0667 · 7.2333 · 13.6333 · 19.3 · 22.5333 s). Píldora blanca estándar centerY 505. Sin tag ni flecha: el molde no trae insertos ni fichas (solo subtítulos quemados), así que no había imágenes del gancho que cambiar. Aviso 「※個人の感想です」 desde 2.0667 s.'};
const m12 = {cuadro: 'fotograma de 1.1 s del base nuevo (gancho: el corrector doblado en las manos; la banda del texto cae sobre la pared, no tapa la cara)',
  fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378', fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim, portada: urlPortada, path: urlPortada,
  nota: 'Portada NUEVA de la variación: otro cuadro (1.1 s, el gancho) y otro texto (着けるだけで / 姿勢が変わる) que la del original (20.0 s, 猫背が気にならない / 薄型ストラップ). Estándar estandar-thumbnail-video.md; sin precio, CTA, flecha ni porcentaje.'};
const m13 = {path: urlMaster, postPath: urlMaster, width: 1080, height: 1920, duration: duracion, bytes, fps: 30, frames,
  inputs: 'Variación de reordenamiento del caso: mismos 3 clips propios y MISMAS ventanas de toma, en orden nuevo T1·T4·T2·T3·T5 (1=levanta el corrector ← grab 03 @2.5 · 2=T4 frente/puño en el pecho ← grab 01 @14.0 · 3=T2 perfil/espaldas con la correa ← grab 01 @6.0 · 4=T3 frente señalando ← grab 02 @1.0 · 5=cierre ← grab 02 @12.0). 676 cuadros · 22.533 s, idénticos al original. Voz = gancho y cierre reciclados + 3 líneas nuevas ajustadas por atempo.',
  command: 'build_base_7684B.sh (ffmpeg trim/concat, orden nuevo) → npx remotion render caption-overlay --props=props_7684B.json --crf=14 → mux con la voz (AAC 192k) → limpieza de metadata en pasada -c copy',
  note: 'Máster de la variación B. Publica Arturo a mano.'};
const m14 = {path: urlMaster, postPath: urlMaster, note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.'};
const m15 = {title: TITLE, hashtags: HASHTAGS, title_es: TITLE_ES,
  nota: 'PROPUESTA pendiente de OK de Arturo. Título PROPIO de la variación (no repite el del original 「返品します😭 でも姿勢がラクで手放せないストラップ」). Sin precio, sin porcentaje y sin urgencia. Hashtags = los estándar del canal para este producto.'};

const doc = await (await fetch(`${api}/${baseB}`, {headers: auth})).json();
const mods = campos(doc.fields.modules);
for (const [n, d] of [['8', m8], ['9', m9], ['11', m11], ['12', m12], ['13', m13], ['14', m14], ['15', m15]]) mods[n] = {status: 'complete', data: d};
const w = await fetch(`${api}/${baseB}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(mods), coverUrl: {stringValue: urlPortada}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = campos((await (await fetch(`${api}/${baseB}`, {headers: auth})).json()).fields);
const completos = Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(',');
const heads = {};
for (const [e, u] of [['m9', urlVoz], ['m11', urlOverlays], ['m12', urlPortada], ['m13', urlMaster], ['cover', urlPortada]])
  heads[e] = (await fetch(u, {method: 'HEAD'})).status;
console.log(JSON.stringify({nombre: back.name, published: back.published, completos,
  m5: back.modules['5'].data.recordings.length, variants: [...new Set(back.modules['5'].data.recordings.map(r => r.variant || '-'))].join(','),
  m8versiones: back.modules['8'].data.versions.map(v => v.id).join(','), m8aprobada: back.modules['8'].data.approvedVersion,
  m11captions: back.modules['11'].data.captions.length, m13: `${back.modules['13'].data.frames} fr ${back.modules['13'].data.duration}s`, m15: back.modules['15'].data.title, heads}));
