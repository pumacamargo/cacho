// Voz del caso 70 (video traducción EN→JA, squishies). M = Momoko's Voice01, H = PumaVoice01. eleven_v3, 1.25×, 0.25 s entre líneas.
// Texto = AUDIO. Palabras de niño: ぷにゅぷにゅ (L4, rótulo ぷにぷに) y ななこ (L7, rótulo 7個).
// Uso en vps-projects: node voz70.mjs [--write]
import fs from 'fs/promises';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const WORK = '/root/voz70';
const VOZ = {H: 've7BOdejheJbgrBriBx4', M: 'GRqsZfG73utHOQFmLHaY'};
const ATEMPO = 1.25, GAP = 0.25;
const LINES = [
  ['M', 'ねえ、プレゼントあげる。'],
  ['H', 'えっ、これ私に？'],
  ['M', 'うん。'],
  ['H', '前からぷにゅぷにゅのおもちゃ欲しかったの。'],
  ['M', 'いいでしょ？'],
  ['H', 'うん。'],
  ['M', '実はななこもらっちゃった。'],
  ['H', '7個も？'],
  ['M', 'うん、無料でね。'],
  ['H', 'わあ。'],
  ['M', 'いち、に。'],
  ['H', 'わあ。'],
  ['M', 'さん、よん。'],
  ['H', 'ねえ、これ見て。'],
  ['H', 'わあ、全部無料なの？'],
  ['M', 'うん。'],
  ['H', 'じゃあこれだけ買ったの？'],
  ['M', 'うん。'],
  ['H', 'それで、これも全部無料でもらったの？'],
  ['H', 'わあ、本当にいい。クリスマスにぴったり。'],
  ['H', '今がチャンスだから、下のカートからどうぞ。'],
];
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
await fs.mkdir(path.join(WORK, 'raw'), {recursive: true});
if (!WRITE) { console.log('DRY-RUN', LINES.length); process.exit(0); }
const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
const parts = [];
for (let i = 0; i < LINES.length; i++) {
  const [who, text] = LINES[i];
  const id = String(i + 1).padStart(2, '0');
  const raw = path.join(WORK, 'raw', `L${id}.mp3`);
  await textToSpeech({text, voiceId: VOZ[who], outputPath: raw});
  const out = path.join(WORK, `L${id}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-filter:a', `atempo=${ATEMPO},aresample=44100,aformat=channel_layouts=stereo`, out]);
  parts.push({i: i + 1, who, text, dur: dur(out)});
  console.log(`L${id} ${who} ${dur(out).toFixed(2)} s`);
}
const sil = path.join(WORK, 'sil.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(GAP), sil]);
const files = [];
parts.forEach((p, k) => { files.push(path.join(WORK, `L${String(p.i).padStart(2, '0')}.wav`)); if (k < parts.length - 1) files.push(sil); });
const list = path.join(WORK, 'list.txt');
await fs.writeFile(list, files.map(f => `file '${f}'`).join('\n'));
const master = path.join(WORK, 'voz70_master.mp3');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-b:a', '192k', master]);
console.log('máster', dur(master).toFixed(2), 's');
await fs.writeFile(path.join(WORK, 'lines70.json'), JSON.stringify(parts, null, 1));
