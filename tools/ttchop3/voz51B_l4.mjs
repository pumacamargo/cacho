// Variación B del 51 (skit 2 voces): palabra de niño en la línea 4 (voz H = PumaVoice01): ミニスクイーズ → ミニスクイーツ.
// Solo se regenera L4 (1 llamada); las demás líneas se reutilizan; se reencaja al hueco de L4 (11.39 s, 8.26 s) y se remezcla con adelay+amix.
// Uso en vps-projects: node voz51B_l4.mjs [--write]
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const VOZ_H = 've7BOdejheJbgrBriBx4';
const SRC = '/root/voz51', WORK = '/root/voz51B';
const lines = JSON.parse(fs.readFileSync(`${SRC}/lines51.json`, 'utf8'));
const L4 = lines.find(l => l.id === 'L4');
const TEXTO = L4.text.replace('ミニスクイーズ', 'ミニスクイーツ');
if (TEXTO === L4.text) throw new Error('no encontré ミニスクイーズ en L4');
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const TOTAL = 43.0; // duración de v51_cut.mp4 (fronteras.json)
console.log('L4 nueva:', TEXTO, '· hueco', L4.slotDur, 's');
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }

fs.mkdirSync(path.join(WORK, 'raw'), {recursive: true});
const envTxt = fs.readFileSync(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
const raw = path.join(WORK, 'raw', 'L4_tiene.mp3');
await textToSpeech({text: TEXTO, voiceId: VOZ_H, outputPath: raw});
const d = dur(raw);
const atempo = Math.max(0.8, Math.min(1.9, d / L4.slotDur));
console.log(`L4 crudo ${d.toFixed(3)} s · atempo ${atempo.toFixed(3)}`);
const filters = [];
if (atempo > 1.001) filters.push(`atempo=${atempo.toFixed(6)}`);
filters.push('aresample=48000', 'aformat=channel_layouts=stereo', 'apad', `atrim=0:${L4.slotDur.toFixed(3)}`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-filter:a', filters.join(','), `${WORK}/L4.wav`]);
for (const l of lines) if (l.id !== 'L4') fs.copyFileSync(`${SRC}/${l.id}.wav`, `${WORK}/${l.id}.wav`);

const inputs = [], parts = [];
lines.forEach((l, i) => { inputs.push('-i', `${WORK}/${l.id}.wav`); const ms = Math.round(l.slotStart * 1000); parts.push(`[${i}:a]adelay=${ms}|${ms}[d${i}]`); });
const mezcla = lines.map((l, i) => `[d${i}]`).join('') + `amix=inputs=${lines.length}:normalize=0[mix]`;
const fc = parts.join(';') + ';' + mezcla + `;[mix]apad,atrim=0:${TOTAL.toFixed(3)}[out]`;
const master = `${WORK}/voz51B_master.wav`;
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[out]', '-t', TOTAL.toFixed(3), master]);
console.log('máster B:', dur(master).toFixed(3), 's');
