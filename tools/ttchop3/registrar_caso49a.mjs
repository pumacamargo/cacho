// Registra el caso 49 A completo en ttchop3 (VIDEO TRADUCCIÓN): m6 producto, m8 guion, m9 voz,
// m11 rótulos, m12 portada, m13/m14 montaje+post y m15 copy. Uso: node registrar_caso49a.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';

const WRITE = process.argv.includes('--write');
const uid = 'o5FEYE85OOfn6KRYBdGO6TIKPmy1', cid = 'Fbf0gEmVBtRtNbe6NP6M', pid = 'EclyBe9VSUIJDJNG9Icn';
const bucket = 'ttchop3.firebasestorage.app';
const api = 'https://firestore.googleapis.com/v1/projects/ttchop3/databases/(default)/documents';
const conf = JSON.parse(await fs.readFile(homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const auth = {Authorization: 'Bearer ' + conf.tokens.access_token, 'Content-Type': 'application/json'};
const base = `users/${uid}/channels/${cid}/publications/${pid}`;
const props = JSON.parse(await fs.readFile('/root/voz49a/props49a.json', 'utf8'));
const lines = JSON.parse(await fs.readFile('/root/voz49a/lines49a.json', 'utf8'));

const TITLE = '着けるだけで姿勢が変わる 薄型オープンショルダーストラップ';
const HASHTAGS = '#TikTokShopこれ買い #姿勢サポート #猫背 #薄型ストラップ #肩こり';
const TITLE_ES = 'Strap fino que endereza la postura al instante — cómodo todos los días';

async function subir(archivo, ruta, mime) {
  const datos = await fs.readFile(archivo);
  const token = randomUUID(), b = '----hermes' + randomUUID();
  const meta = JSON.stringify({name: ruta, contentType: mime, metadata: {firebaseStorageDownloadTokens: token}});
  const cuerpo = Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`),
    Buffer.from(`--${b}\r\nContent-Type: ${mime}\r\n\r\n`), datos, Buffer.from(`\r\n--${b}--\r\n`)]);
  const r = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0`,
    {method: 'POST', headers: {...auth, 'Content-Type': `multipart/related; boundary=${b}`}, body: cuerpo});
  const j = await r.json();
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  console.log(`  subido ${ruta.split('/').pop()} (${(datos.length / 1e6).toFixed(1)} MB)`);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(ruta)}?alt=media&token=${token}`;
}

const reparto = lines.map(l => `${l.id} ${l.who === 'H' ? 'hombre' : 'mujer'}`).join(' · ');
const m6 = {
  name: 'インビジブルオープンショルダーストラップ（日本監修・薄型で通気性に優れたオープンショルダーストラップ）',
  productId: '1738069904921036492',
  url: 'https://shop.tiktok.com/jp/pdp/1738069904921036492',
  store: 'TikTok Shop', price: '¥1,354', sold: '24.3K', reviews: '672', rating: '3.5',
  image: 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/08c45a828f1849bd8e91294cba8774b5~tplv-aphluv4xwc-resize-webp:800:800.webp',
  affiliateUrl: '', sku: '', extensionData: {},
  note: 'Ficha del catálogo del canal (p_1738069904921036492); mismo producto que el 49 B (misma grabación partida en dos videos). Nombre tal cual del título de TikTok Shop que dio Arturo. Ojo: el campo `seller` del doc venía contaminado con el título de otra ficha (leggings), no se usa.',
};
const m8 = {
  theme: 'VIDEO TRADUCCIÓN (no es recreación de creador ni video de producto del Producer): grabación propia de Arturo con un skit de dos personajes en la cocina (lleva puesta la correa/strap de hombros y muestra un frasco), doblada al japonés con dos voces TTS y cada línea encajada en la ventana de habla medida de su audio original. Producto: インビジブルオープンショルダーストラップ (p_1738069904921036492). Sin precios ni porcentajes: el descuento va genérico. Es la toma 1 (49 A) del mismo skit del 49 B.',
  versions: [{
    id: 'v1', createdAt: new Date().toISOString(),
    script: lines.map(l => l.text).join('\n'),
    es: [
      'M: ¿Ya lo compraste? Ese es el strap, ¿no?',
      'H: Sí, ya lo compré. Tenía muchas ganas.',
      'H: Esto está buenísimo — la postura se endereza sola.',
      'H: Antes los hombros me pesaban, pero con esto puesto estoy mucho mejor.',
      'M: Pero si te dije que esperaras. Ahora justo está más barato, qué desperdicio.',
      'H: ¿Ah, sí? ¿Ahora está más barato?',
      'H: Mmm, entonces quizá lo devuelva. Es un desperdicio.',
      'H: Si te llama la atención, pásate por el carrito de abajo. No te vas a arrepentir.',
    ].join('\n'),
    note: `Guion aprobado por Arturo (doblaje en japonés; el español se conserva para su revisión). Reparto: ${reparto}. Cada ventana sale de las frases medidas palabra por palabra de su audio original (inicio de la primera palabra → arranque de la siguiente, sin silencios). El video se recortó 13.93 s del inicio (habla de dirección «it's okay to start…» + la claqueta): la primera palabra del diálogo queda a 0.49 s del corte; todas las marcas están en la línea de tiempo del corte.`,
  }],
  approvedVersion: 'v1',
};

if (!WRITE) { console.log('DRY-RUN', JSON.stringify(m6.name).slice(0, 60)); process.exit(0); }

const urlVideo = await subir('/root/voz49a/v49a_final_clean.mp4', `${base}/modules/13/${randomUUID()}.mp4`, 'video/mp4');
const urlPortada = await subir('/root/voz49a/v49a_cover.png', `${base}/modules/12/${randomUUID()}.png`, 'image/png');
const urlVoz = await subir('/root/voz49a/voz49a_master.wav', `${base}/modules/9/${randomUUID()}.wav`, 'audio/wav');

const m9 = {model: 'eleven_v3', voces: [
  {rol: 'hombre (H)', voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4'},
  {rol: "mujer (M)", voice: "Momoko's Voice01", voiceId: 'GRqsZfG73utHOQFmLHaY'}],
  path: urlVoz,
  note: 'Video traducción 49 A: 8 líneas generadas por línea (una toma por línea y voz), encajadas con atempo a la ventana medida del audio original (0.850–0.967) y ensambladas con adelay+amix (sin pista de silencio como entrada 0). Sin aire.'};
const m11 = {tipo: 'caption-overlay', pill: props.pill, captions: props.captions, disc: props.disc,
  endCard: {image: 'capa de la portada (m12)', frames: 1, text: props.endCard.text, scrim: props.endCard.scrim},
  path: urlVideo,
  generacion: 'npx remotion render index.ts caption-overlay --props=props49a.json --crf=14 en ttchop-post_templates (vps-projects); audio del máster de voz remuxeado (aac 192k)',
  nota: 'Ocho rótulos, uno por línea del guion (frase-clave corta en japonés), ventanas encadenadas desde las fronteras de la voz (fronteras.json): 0.49→4.00→6.54→10.10→14.76→20.68→22.80→26.80→32.633. Píldora blanca estándar centerY 505. Sin tag ni flecha. Aviso 「個人の感想です」 visible todo el video.'};
const m12 = {cuadro: 'fotograma de 24.0 s del video base (la banda del texto cae sobre el pelo/alto de la cabeza; su cara y las correas del producto quedan visibles)',
  fuente: 'KeinannMaruPOPjp Regular 400', texto: props.endCard.text.lines,
  posicion: 'bloque centrado x=540, centro y=378',
  fontSize: props.endCard.text.fontSize, lineHeight: props.endCard.text.lineHeight,
  color: props.endCard.text.color, outlineColor: props.endCard.text.outlineColor, outlineWidth: props.endCard.text.outlineWidth,
  scrim: props.endCard.scrim, portada: urlPortada, path: urlPortada,
  nota: 'Estándar estandar-thumbnail-video.md. Como en el 49 B, la cabeza va alta en el cuadro en TODO el material, así que la banda estándar (y 301–459) pisa la cabeza en todos los fotogramas: se eligió el cuadro donde NO tapa ningún rasgo de la cara (el texto cae sobre el pelo/la frente por encima de las gafas) y el producto se ve. Medido con PIL sobre el PNG 1080×1920: bbox x 272–816 / y 302–460 → centro 544.0 · 381.0, alto 158 px (dentro de ±4 de 540/378). Sin precio, CTA, flecha ni porcentaje.'};
const m13 = {path: urlVideo, postPath: urlVideo, width: 1080, height: 1920, duration: '32.633', bytes: 37603812,
  inputs: '1 grabación propia (toma del caso 49 A, 20261214_221927.mp4 de 46.58 s recortada 13.93 s) + voz de 8 líneas con dos voces (H = PumaVoice01 · M = Momoko\'s Voice01) encajadas a las ventanas medidas del audio original + rótulos (caption-overlay: 8 captions encadenados + píldora centerY 505 + aviso) + portada en el último cuadro',
  command: 'node voz49a.mjs lines49a.json → ffmpeg -ss 13.93 -vf scale=1080:1920 → npx remotion render caption-overlay --props=props49a.json --crf=14 → audio del máster a AAC 192k',
  note: 'Máster final del caso 49 A: la toma con la voz doblada y los rótulos quemados. Publica Arturo a mano.'};
const m14 = {path: urlVideo, postPath: urlVideo, note: 'Para un video el post es el montaje: el MP4 del módulo 13, sin re-render. Se publica a mano desde el celular.'};
const m15 = {title: TITLE, hashtags: HASHTAGS, title_es: TITLE_ES,
  nota: 'Sin precio, sin porcentaje y sin urgencia en el título. Título desde lo que dice el video + la ficha del producto (薄型・姿勢サポート); hashtags: campaña de afiliado + 2 de producto + 2 temáticos.'};

const enc = v => v === null ? {nullValue: null} : typeof v === 'string' ? {stringValue: v} : typeof v === 'boolean' ? {booleanValue: v}
  : typeof v === 'number' ? (Number.isSafeInteger(v) ? {integerValue: String(v)} : {doubleValue: v})
  : Array.isArray(v) ? {arrayValue: {values: v.map(enc)}}
  : {mapValue: {fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]))}};
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : null;
const p = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
for (const [n, d] of [['6', m6], ['8', m8], ['9', m9], ['11', m11], ['12', m12], ['13', m13], ['14', m14], ['15', m15]]) p.modules[n] = {status: 'complete', data: d};
p.coverUrl = urlPortada;
const w = await fetch(`${api}/${base}?updateMask.fieldPaths=modules&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt`,
  {method: 'PATCH', headers: auth, body: JSON.stringify({fields: {modules: enc(p.modules), coverUrl: {stringValue: p.coverUrl}, updatedAt: {stringValue: new Date().toISOString()}}})});
console.log('PATCH:', w.status);
if (!w.ok) { console.log((await w.text()).slice(0, 300)); process.exit(1); }
const back = Object.fromEntries(Object.entries((await (await fetch(`${api}/${base}`, {headers: auth})).json()).fields || {}).map(([k, v]) => [k, dec(v)]));
const h1 = await fetch(back.modules['13'].data.path, {method: 'HEAD'}), h2 = await fetch(back.modules['12'].data.portada, {method: 'HEAD'}), h3 = await fetch(back.modules['9'].data.path, {method: 'HEAD'});
console.log(JSON.stringify({nombre: back.name, completos: Object.entries(back.modules).filter(([, v]) => v.status === 'complete').map(([k]) => k).join(','),
  m8lineas: back.modules['8'].data.versions[0].script.split('\n').length, m11captions: back.modules['11'].data.captions.length,
  m15: back.modules['15'].data.title, videoHEAD: h1.status, portadaHEAD: h2.status, vozHEAD: h3.status, published: back.published}));
