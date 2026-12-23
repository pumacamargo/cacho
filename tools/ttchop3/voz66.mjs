// Voz del caso 66 (video traducción, afeitadora Mison Lab 1736465548831065304). Un hablante: PumaVoice01. eleven_v3.
// Texto = AUDIO (con palabras de niño: ヘット en L2, じゅうてん en L3). 1.25×, 0.25 s entre líneas.
// Uso en vps-projects: node voz66.mjs [--write]
import fs from 'fs/promises';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const WORK = '/root/voz66';
const VOZ_H = 've7BOdejheJbgrBriBx4';
const ATEMPO = 1.25, GAP = 0.25;
const LINES = [
  '今日これもらったの。すごくいい感じ、ミソンラボのシェーバーなんだよ。',
  '押すとすぐ動き出すの。ヘットが二つ付いてるんだよ。',
  '小さくて、どこにでも持っていけるの。じゅうてんもここからできるよ。',
  '防水だから、水洗いしても大丈夫。',
  '顔にもすごく使いやすい。好きなだけ剃れるよ。',
  '本当に気に入ると思う。全然問題ないよ。',
  '今、キャンペーン中だよ。下のオレンジのカートからどうぞ。',
  '本当におすすめ。',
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
  const id = String(i + 1).padStart(2, '0');
  const raw = path.join(WORK, 'raw', `L${id}.mp3`);
  await textToSpeech({text: LINES[i], voiceId: VOZ_H, outputPath: raw});
  const out = path.join(WORK, `L${id}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-filter:a', `atempo=${ATEMPO},aresample=44100,aformat=channel_layouts=stereo`, out]);
  parts.push({i: i + 1, text: LINES[i], dur: dur(out)});
  console.log(`L${id} ${dur(out).toFixed(2)} s`);
}
const sil = path.join(WORK, 'sil.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(GAP), sil]);
const files = [];
parts.forEach((p, k) => { files.push(path.join(WORK, `L${String(p.i).padStart(2, '0')}.wav`)); if (k < parts.length - 1) files.push(sil); });
const list = path.join(WORK, 'list.txt');
await fs.writeFile(list, files.map(f => `file '${f}'`).join('\n'));
const master = path.join(WORK, 'voz66_master.mp3');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-b:a', '192k', master]);
console.log('máster', dur(master).toFixed(2), 's ->', master);
await fs.writeFile(path.join(WORK, 'lines66.json'), JSON.stringify(parts, null, 1));
