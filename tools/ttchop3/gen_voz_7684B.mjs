// Voz de la variación B del 7684 (corrector de postura):
//  - líneas 1 (gancho) y 5 (cierre) se RECICLAN del mp3 original aprobado (v7684_1.25.mp3)
//  - líneas de en medio (nuevas) se generan con PumaVoice01 y se ajustan con atempo a la duración EXACTA de su toma
// Uso: node gen_voz_7684B.mjs [--write]
import fs from 'node:fs/promises';
import {homedir} from 'node:os';
import {execFileSync} from 'node:child_process';
const REPO = '/root/projects/ttchop/ttchop-server';
const work = '/root/7684B', orig = '/root/voz7684/v7684_1.25.mp3';
const WRITE = process.argv.includes('--write');
const voiceId = 've7BOdejheJbgrBriBx4';
// fronteras del original (silencios medidos): 0 / 2.054 / 8.461 / 14.111 / 19.275 / fin 21.0605
const F = {ini1: 0, fin1: 2.054, ini5: 19.275, fin5: 21.0605};
// tomas del montaje nuevo (cuadros/30): T1=62 · T4=155 · T2=192 · T3=170 · T5=97 = 676
// → la línea de cada bloque ocupa la toma que le toca: L2(precio)→T4, L3(postura)→T2, L4(ropa)→T3
const slot = {L1: 62 / 30, L2: 155 / 30, L3: 192 / 30, L4: 170 / 30, L5: 97 / 30};
const RESP = 0.30; // respiro al final de cada línea nueva antes del corte
const nuevas = {
  L2: '理由は、今日値段が下がったから。数日前に定価で買ったばかりなのに。',
  L3: '姿勢がラクに保てるからでも、あの猫背が気にならなくなるからでも、ないんだよ。',
  L4: '服の見え方まで良くなるし、背も高く見えるのに、値段だけが悔しい。ほんとに。',
};
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const run = (c, a) => execFileSync(c, a, {stdio: ['ignore', 'pipe', 'pipe']});
await fs.mkdir(`${work}/raw`, {recursive: true});

const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
if (!process.env.ELEVENLABS_API_KEY) { console.error('falta ELEVENLABS_API_KEY'); process.exit(1); }

console.log(`original: ${dur(orig).toFixed(4)} s | fronteras 0 / ${F.fin1} / … / ${F.ini5} / ${F.fin5}`);
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
for (const [id, texto] of Object.entries(nuevas)) {
  const crudo = `${work}/raw/${id}_1.0.mp3`, fit = `${work}/raw/${id}_fit.wav`;
  if (WRITE && !(await fs.stat(crudo).catch(() => null))) { await textToSpeech({text: texto, voiceId, outputPath: crudo}); console.log('TTS ok', id); }
  const nat = dur(crudo), s = slot[id];
  const at = Math.min(1.45, Math.max(1.0, nat / (s - RESP)));
  run('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', `atempo=${at.toFixed(4)},apad=whole_dur=${s}`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', fit]);
  console.log(`${id} (${texto.length} chars): natural ${nat.toFixed(3)} s | toma ${s.toFixed(3)} s | atempo ${at.toFixed(4)} → ${dur(fit).toFixed(3)} s`);
}

// piezas recicladas
run('ffmpeg', ['-v', 'error', '-y', '-i', orig, '-filter:a', `atrim=${F.ini1}:${F.fin1},apad=whole_dur=${slot.L1}`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', `${work}/raw/L1_recicla.wav`]);
run('ffmpeg', ['-v', 'error', '-y', '-i', orig, '-filter:a', `atrim=${F.ini5}:${F.fin5},apad=whole_dur=${slot.L5}`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', `${work}/raw/L5_recicla.wav`]);
console.log(`L1 reciclada ${dur(`${work}/raw/L1_recicla.wav`).toFixed(3)} s | L5 reciclada ${dur(`${work}/raw/L5_recicla.wav`).toFixed(3)} s`);

// concat en el orden nuevo: L1 · L4 · L2 · L3 · L5
const orden = ['L1_recicla', 'L4_fit', 'L2_fit', 'L3_fit', 'L5_recicla'];
await fs.writeFile(`${work}/raw/concat.txt`, orden.map(x => `file '${work}/raw/${x}.wav'`).join('\n') + '\n');
run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${work}/raw/concat.txt`, '-c', 'copy', `${work}/vozB.wav`]);
run('ffmpeg', ['-v', 'error', '-y', '-i', `${work}/vozB.wav`, '-c:a', 'libmp3lame', '-b:a', '192k', `${work}/vozB.mp3`]);
const d = dur(`${work}/vozB.wav`);
console.log(`vozB.wav: ${d.toFixed(4)} s (objetivo 22.5333) | mp3 ${dur(`${work}/vozB.mp3`).toFixed(4)} s`);
run('ffmpeg', ['-v', 'error', '-y', '-i', `${work}/vozB.mp3`, '-af', 'silencedetect=noise=-40dB:d=0.15', '-f', 'null', '-']);
