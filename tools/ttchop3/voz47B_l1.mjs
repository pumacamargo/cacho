// Voz de la línea 1 (shot 1) de la variación B del 47, con la palabra mal dicha de niño.
// Solo se regenera la línea 1 (ventana 0–3.00 s); el resto de la voz se conserva. Corre en vps-projects.
// Uso: node voz47B_l1.mjs [--write]
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const WRITE = process.argv.includes('--write');
const REPO = '/root/projects/ttchop/ttchop-server';
const work = '/root/voz47';
const VOZ = {voice: 'PumaVoice01', voiceId: 've7BOdejheJbgrBriBx4'};
// Línea 1 original: 1個買っただけなのに、ミニスクイーズが7個も付いてきた。
// Palabra mal dicha (ni-ño): スクイーズ (squeeze) → スクイーツ (sweets). Misma longitud de sílabas.
const L1 = '1個買っただけなのに、ミニスクイーツが7個も付いてきた。';
const VENTANA = 3.00; // fin de la línea 1 en la voz 1.25× (ASR por palabra)
const dur = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nokey=1', f], {encoding: 'utf8'}).trim());
const crudo = `${work}/L1_mal_1.0.mp3`;
if (!WRITE) { console.log('DRY-RUN · L1:', L1, '· ventana', VENTANA, 's'); process.exit(0); }

const envTxt = await fs.readFile(`${REPO}/.env`, 'utf8');
for (const ln of envTxt.split('\n')) {
  const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const {textToSpeech} = await import(`${REPO}/pipeline/elevenlabs.js`);
await textToSpeech({text: L1, voiceId: VOZ.voiceId, outputPath: crudo});
const d1 = dur(crudo);
const f = d1 / VENTANA; // factor atempo para que la línea ocupe exactamente la ventana
console.log(`TTS ok · 1.00× = ${d1.toFixed(3)} s · atempo=${f.toFixed(3)} → ${VENTANA} s`);
// Línea ajustada a la ventana (atempo + recorte/relleno exacto a 3.00 s).
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', crudo, '-filter:a', `atempo=${f.toFixed(4)},apad,atrim=0:${VENTANA}`, '-c:a', 'libmp3lame', '-b:a', '192k', `${work}/L1_mal_fit.mp3`]);
// Empalme: línea nueva (0–3.00) + resto de la voz original desde 3.00 s.
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${work}/L1_mal_fit.mp3`, '-i', `${work}/v47_1.25.mp3`,
  '-filter_complex', `[0:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono[a];[1:a]atrim=start=${VENTANA},asetpts=PTS-STARTPTS,aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1[out]`,
  '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '192k', `${work}/v47B_voz_L1mal.mp3`]);
console.log('empalme:', dur(`${work}/v47B_voz_L1mal.mp3`).toFixed(3), 's (original 1.25×:', dur(`${work}/v47_1.25.mp3`).toFixed(3), 's)');
