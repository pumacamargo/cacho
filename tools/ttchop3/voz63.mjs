// Voz del caso 63 (video traducción, Mison Lab 往復式髭剃り, producto 1736465548831065304).
// Hombre = PumaVoice01 (ve7BOdejheJbgrBriBx4), mujer = Momoko's Voice01 (GRqsZfG73utHOQFmLHaY). eleven_v3.
// Cada línea: TTS (texto = AUDIO, con la palabra de niño) → atempo 1.25 → colocada en secuencia con 0.25 s de pausa.
// Uso en vps-projects: node voz63.mjs [--write]
import fs from 'fs/promises';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const WORK = '/root/voz63';
const VOZ = {H: 've7BOdejheJbgrBriBx4', M: 'GRqsZfG73utHOQFmLHaY'};
const ATEMPO = 1.25, GAP = 0.25;
const LINES = [
  ['H', 'なにこれ？'],
  ['M', 'メリークリスマス！'],
  ['M', '君へのプレゼントだよ。'],
  ['H', 'ありがとう。これは何？'],
  ['M', '髭剃りだよ。'],
  ['M', '顔にぴったりフィットするよ。'],
  ['M', '水で洗えるから、気軽に使えるよ。'],
  ['M', '照りがなかったから、'],
  ['H', 'だから、これをあげるね。'],
  ['M', 'わあ！'],
  ['H', 'わあ、すごくいい感じ！'],
  ['H', 'わあ、良さそう！'],
  ['H', 'ありがとう、ほんとに！'],
  ['H', '毎日使うね。小さくてコンタクトだから、旅行にもぴったり。'],
  ['M', '欲しい人は下のカートからどうぞ。'],
];
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
await fs.mkdir(path.join(WORK, 'raw'), {recursive: true});
if (!WRITE) { console.log('DRY-RUN', LINES.length, 'líneas'); process.exit(0); }

const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
const parts = [];
for (let i = 0; i < LINES.length; i++) {
  const [who, text] = LINES[i];
  const raw = path.join(WORK, 'raw', `L${String(i + 1).padStart(2, '0')}.mp3`);
  await textToSpeech({text, voiceId: VOZ[who], outputPath: raw});
  const out = path.join(WORK, `L${String(i + 1).padStart(2, '0')}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-filter:a', `atempo=${ATEMPO},aresample=44100,aformat=channel_layouts=stereo`, out]);
  parts.push({i: i + 1, who, text, dur: dur(out)});
  console.log(`L${i + 1} ${who} ${dur(out).toFixed(2)} s`);
}
// Secuencia con pausas
const list = path.join(WORK, 'list.txt');
const sil = path.join(WORK, 'sil.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo`, '-t', String(GAP), sil]);
const files = [];
parts.forEach((p, k) => { files.push(path.join(WORK, `L${String(p.i).padStart(2, '0')}.wav`)); if (k < parts.length - 1) files.push(sil); });
await fs.writeFile(list, files.map(f => `file '${f}'`).join('\n'));
const master = path.join(WORK, 'voz63_master.mp3');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-b:a', '192k', master]);
console.log('máster', dur(master).toFixed(2), 's ->', master);
await fs.writeFile(path.join(WORK, 'lines63.json'), JSON.stringify(parts, null, 1));
