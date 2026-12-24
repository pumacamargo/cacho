// Voz del caso 67 (video traducción EN→JA, manta de Navidad). H = PumaVoice01, M = Momoko's Voice01. eleven_v3, 1.25×, 0.25 s entre líneas.
// Texto = AUDIO (palabras de niño: ブランケッツ en L3, やらわかい en L5).
// Uso en vps-projects: node voz67.mjs [--write]
import fs from 'fs/promises';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const WORK = '/root/voz67';
const VOZ = {H: 've7BOdejheJbgrBriBx4', M: 'GRqsZfG73utHOQFmLHaY'};
const ATEMPO = 1.25, GAP = 0.25;
const LINES = [
  ['H', 'ねえ、プレゼントあげる。'],
  ['M', 'これ何？'],
  ['H', 'クリスマスのプレゼントだよ。ブランケッツだよ。'],
  ['H', 'TikTokで見たんだ。すごく話題になってて、みんな気に入ってるんだよ。'],
  ['H', 'つい買っちゃった、だって本当にやらわかいんだもん。ちょっと触ってみて。'],
  ['M', 'すごくいい。本当にやわらかいね。'],
  ['H', '本当にやわらかい。'],
  ['H', 'それにすごくあったかいんだよ。'],
  ['H', 'きっと気に入るよ。'],
  ['H', 'クリスマスのお気に入りのプレゼントになると思う。'],
  ['H', '今すごく話題になってて、みんな買ってるよ。'],
  ['H', '欲しい人は、下のカートからどうぞ。'],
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
const master = path.join(WORK, 'voz67_master.mp3');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-b:a', '192k', master]);
console.log('máster', dur(master).toFixed(2), 's');
await fs.writeFile(path.join(WORK, 'lines67.json'), JSON.stringify(parts, null, 1));
