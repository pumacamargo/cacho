// Variación B del caso 50 (traducción, dos voces): palabra mal dicha de niño en la línea L1a (hook).
// Solo se regenera L1a (voz M = Momoko's Voice01): このラグマップ (map) en lugar de このラグマット (mat).
// Las demás líneas (wav ya ajustados) se reutilizan; el máster se rearma igual que voz50.mjs (adelay + amix).
// Uso en vps-projects: node voz50B_l1.mjs [--write]
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const VOZ_M = 'GRqsZfG73utHOQFmLHaY';   // Momoko's Voice01
const SRC = '/root/voz50', WORK = '/root/voz50B';
const VIDEO = `${SRC}/voz50_render_in.mp4`;
const lines = JSON.parse(fs.readFileSync(`${SRC}/lines50.json`, 'utf8'));
const L1 = lines.find(l => l.id === 'L1a');
const TEXTO = 'もう買っちゃったの？このラグマップ。';   // palabra mal dicha: ラグマップ (mat → map)
fs.mkdirSync(path.join(WORK, 'raw'), {recursive: true});
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const TOTAL = dur(VIDEO);
console.log(`video ${TOTAL.toFixed(3)} s · L1a hueco ${L1.slotDur} s · texto: ${TEXTO}`);
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

const envTxt = fs.readFileSync(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
const raw = path.join(WORK, 'raw', 'L1a_map.mp3');
await textToSpeech({text: TEXTO, voiceId: VOZ_M, outputPath: raw});
const d = dur(raw);
const atempo = Math.max(0.8, Math.min(1.9, d / L1.slotDur));
console.log(`L1a nueva: crudo ${d.toFixed(3)} s · atempo ${atempo.toFixed(3)}`);
const filters = [];
if (atempo > 1.001) filters.push(`atempo=${atempo.toFixed(6)}`);
filters.push('aresample=48000', 'aformat=channel_layouts=stereo', 'apad', `atrim=0:${L1.slotDur.toFixed(3)}`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-filter:a', filters.join(','), `${WORK}/L1a.wav`]);
for (const l of lines) if (l.id !== 'L1a') fs.copyFileSync(`${SRC}/${l.id}.wav`, `${WORK}/${l.id}.wav`);

const inputs = [], parts = [];
lines.forEach((l, i) => { inputs.push('-i', `${WORK}/${l.id}.wav`); const ms = Math.round(l.slotStart * 1000); parts.push(`[${i}:a]adelay=${ms}|${ms}[d${i}]`); });
const mezcla = lines.map((l, i) => `[d${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0[mix]`;
const fc = parts.join(';') + ';' + mezcla + `;[mix]apad,atrim=0:${TOTAL.toFixed(3)}[out]`;
const master = `${WORK}/voz50B_master.wav`;
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[out]', '-t', TOTAL.toFixed(3), master]);
console.log('máster B:', dur(master).toFixed(3), 's');
// Video = el mismo de la 50 (voz50_render_in) con la pista nueva.
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', VIDEO, '-i', master, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', TOTAL.toFixed(3), `${WORK}/v50B_render_in.mp4`]);
console.log('listo: v50B_render_in.mp4 ·', dur(`${WORK}/v50B_render_in.mp4`).toFixed(3), 's');
