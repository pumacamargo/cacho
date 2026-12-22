// Voz del caso 57 (pub UcIZlEW1tEAIPGsGO1zE, mismo guion que el 56) (guion del 7684 con error de niño en la línea 1): UNA toma continua con PumaVoice01 (JP) + atempo 1.25×.
// Se ejecuta en vps-projects dentro de ttchop-server (usa su pipeline/elevenlabs.js y su .env). Uso: node voz_56.mjs [--write]
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const work = '/root/voz57';
const VOZ = {voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4'};
const ATEMPO = 1.25;
await fs.mkdir(work, {recursive: true});

const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
if (!process.env.ELEVENLABS_API_KEY) { console.error('falta ELEVENLABS_API_KEY'); process.exit(1); }

// Guion JP de producción (sin emojis: el TTS no los lee). Línea 1 = error de niño: dice 変身 donde el subtítulo dice 返品.
const TEXTO = [
  'これ、変身します。',
  'このポンコツを返すのは、姿勢をラクに保てるからでも、あの猫背が気にならなくなるからでもなくて、',
  '背が高く見えて自信が持てるからでもない。服の見え方まで良くなるのに。',
  '唯一の不満は、今日値段が下がったこと。数日前に買ったばかりなのに。',
  '下のオレンジのカートからどうぞ。',
].join('\n');
console.log('texto:', TEXTO.split('\n').length, 'líneas');

const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const crudo = `${work}/v57_1.0.mp3`, prop = `${work}/v57_1.25.mp3`;
if (!WRITE) { console.log('DRY-RUN'); process.exit(0); }
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
await textToSpeech({text: TEXTO, voiceId: VOZ.voiceId, outputPath: crudo});
console.log('TTS ok · 1.00× =', dur(crudo).toFixed(2), 's');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', `atempo=${ATEMPO}`, '-c:a', 'libmp3lame', '-b:a', '192k', prop]);
console.log(`${ATEMPO}× =`, dur(prop).toFixed(2), 's ·', prop);
