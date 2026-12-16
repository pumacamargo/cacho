// Genera la voz del caso 49 B con DOS voces (H = PumaVoice01, M = Momoko's Voice01) y ajusta
// cada línea con atempo para que caiga EXACTA en el hueco de su toma del video.
// Mismo motor que voz50.mjs/voz51.mjs. Uso: node voz49b.mjs <lines.json> <dirTrabajo> <video.mp4> [--write]
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';

const REPO = '/root/projects/ttchop/ttchop-server';
const VOZ = {H: 've7BOdejheJbgrBriBx4', M: 'GRqsZfG73utHOQFmLHaY'};   // PumaVoice01 / Momoko's Voice01
const linesFile = process.argv[2], work = process.argv[3], video = process.argv[4];
const WRITE = process.argv.includes('--write');
const lines = JSON.parse(fs.readFileSync(linesFile, 'utf8'));
fs.mkdirSync(path.join(work, 'raw'), {recursive: true});

const envTxt = fs.readFileSync(path.join(REPO, '.env'), 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
if (!process.env.ELEVENLABS_API_KEY) { console.error('falta ELEVENLABS_API_KEY'); process.exit(1); }
const {textToSpeech} = await import(path.join(REPO, 'pipeline/elevenlabs.js'));

const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const TOTAL = dur(video);
console.log(`video ${path.basename(video)} = ${TOTAL.toFixed(3)} s | ${lines.length} líneas`);

// 1) TTS por línea con su voz
for (const l of lines) {
  const out = path.join(work, 'raw', `${l.id}.mp3`);
  if (!fs.existsSync(out)) {
    if (!WRITE) { console.log(`  (dry) ${l.id} ${l.who} ${l.text.length} chars`); continue; }
    await textToSpeech({text: l.text, voiceId: VOZ[l.who], outputPath: out});
  }
  const d = dur(out);
  const atempo = d / l.slotDur;
  l.raw = d; l.atempo = Math.max(0.8, Math.min(1.9, atempo));
  console.log(`  ${l.id} ${l.who} crudo ${d.toFixed(3)} s | hueco ${l.slotDur.toFixed(2)} s | atempo ${atempo.toFixed(3)}${atempo < 0.85 ? '  ⚠️ <0.85 (texto corto: se rellena)' : ''}${atempo > 1.6 ? '  ⚠️ >1.6 (texto largo)' : ''}`);
}
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

// 2) ajuste de cada línea al hueco exacto (atempo + relleno/recorte)
const fit = [];
for (const l of lines) {
  const src = path.join(work, 'raw', `${l.id}.mp3`), out = path.join(work, `${l.id}.wav`);
  const filters = [];
  if (l.atempo > 1.001) filters.push(`atempo=${l.atempo.toFixed(6)}`);
  filters.push('aresample=48000', 'aformat=channel_layouts=stereo');
  filters.push(`apad`, `atrim=0:${l.slotDur.toFixed(3)}`);   // rellena con silencio al final y recorta a la medida
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-filter:a', filters.join(','), out]);
  const d = dur(out);
  fit.push({...l, final: d});
  console.log(`  ${l.id} ajustada -> ${d.toFixed(3)} s (objetivo ${l.slotDur.toFixed(3)})`);
}

// 3) máster en la línea de tiempo del video (las entradas son SOLO las líneas: índice i)
const inputs = [], parts = [];
lines.forEach((l, i) => { inputs.push('-i', path.join(work, `${l.id}.wav`)); });
lines.forEach((l, i) => {
  const ms = Math.round(l.slotStart * 1000);
  parts.push(`[${i}:a]adelay=${ms}|${ms}[d${i}]`);
});
const mezcla = lines.map((l, i) => `[d${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0[mix]`;
const fc = parts.join(';') + ';' + mezcla + `;[mix]apad,atrim=0:${TOTAL.toFixed(3)}[out]`;
const master = path.join(work, 'voz49b_master.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs,
  '-filter_complex', fc, '-map', '[out]', '-t', TOTAL.toFixed(3), master]);
console.log(`máster: ${master} (${dur(master).toFixed(3)} s)`);

// 4) preview con la voz sobre el video original
const prev = path.join(work, 'voz49b_preview.mp4');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', master, '-map', '0:v', '-map', '1:a',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', prev]);
console.log(`preview: ${prev} (${dur(prev).toFixed(3)} s, ${(fs.statSync(prev).size / 1e6).toFixed(1)} MB)`);

fs.writeFileSync(path.join(work, 'fronteras.json'), JSON.stringify({
  video: path.basename(video), total: TOTAL,
  marcas: fit.map(l => ({id: l.id, quien: l.who === 'H' ? 'hombre/PumaVoice01' : "mujer/Momoko's Voice01",
    texto: l.text, inicio: l.slotStart, fin: Number((l.slotStart + l.final).toFixed(3)), duracion: Number(l.final.toFixed(3)),
    crudo: Number(l.raw.toFixed(3)), atempo: Number(l.atempo.toFixed(4))})),
}, null, 1));
console.log('fronteras.json escrito');
