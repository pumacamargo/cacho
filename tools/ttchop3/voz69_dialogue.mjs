// Voz del caso 69 (video traducción EN→JA, squishies). M = Momoko's Voice01, H = PumaVoice01. eleven_v3, 1.25×, 0.25 s entre líneas.
// Texto = AUDIO. Palabras de niño: ぷにゅぷにゅ (L4, rótulo ぷにぷに) y ななこ (L7, rótulo 7個).
// Uso en vps-projects: node voz69.mjs [--write]
import fs from 'fs/promises';
import path from 'path';
import {execFileSync} from 'child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const WORK = '/root/voz69_dlg';
const VOZ = {H: 've7BOdejheJbgrBriBx4', M: 'GRqsZfG73utHOQFmLHaY'};
const ATEMPO = 1.25, GAP = 0.25;
const LINES = [
  ['M', 'ちゃんと座って。'],
  ['H', 'ここ？'],
  ['M', 'うん。'],
  ['M', '背中を痛めちゃうよ。'],
  ['M', 'これ試してみて。'],
  ['H', 'これ何？'],
  ['M', '背中のためのものなの。'],
  ['M', '背中がまっすぐになるよ。'],
  ['M', '使うときにね。'],
  ['H', 'じゃあ、試してみる。'],
  ['M', '何だと思う？好き？'],
  ['H', 'すごくいい。姿勢がよくなってる気がする。'],
  ['H', '背筋が伸びて、悪い姿勢って本当に不快なんだよね。'],
  ['H', '良い姿勢だとラッコになる。本当にいいよ、本当に…'],
  ['H', 'ストレッチャーもここでできて、見た目もいい。背中もまっすぐに見えるね。'],
  ['H', 'いいと思う。みんなも試してみて。今がチャンスだから、オレンジのカートを見てね。'],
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
const body = {inputs: LINES.map(([who, text]) => ({text, voice_id: VOZ[who]})), model_id: 'eleven_v3'};
const key = process.env.ELEVENLABS_API_KEY;
const r = await fetch('https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128', {
  method: 'POST', headers: {'xi-api-key': key, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
if (!r.ok) { console.log('HTTP', r.status, (await r.text()).slice(0, 300)); process.exit(1); }
const raw0 = path.join(WORK, 'dialogue_raw.mp3');
await fs.writeFile(raw0, Buffer.from(await r.arrayBuffer()));
const master = path.join(WORK, 'voz69_dialogue_125.mp3');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw0, '-filter:a', `atempo=${ATEMPO},aresample=44100`, '-c:a', 'libmp3lame', '-b:a', '192k', master]);
console.log('dialogue máster 1.25x', dur(master).toFixed(2), 's ->', master);
