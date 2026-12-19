import fs from "fs"; import path from "path";
const REPO = "/root/projects/ttchop/ttchop-server";
const envTxt = fs.readFileSync(path.join(REPO, ".env"), "utf8");
for (const ln of envTxt.split("\n")) { const m = ln.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); }
const { textToSpeech } = await import(path.join(REPO, "pipeline/elevenlabs.js"));
const text = fs.readFileSync("/root/work/42_rasuradora_C/guion_C.txt", "utf8").trim();
const out = "/root/work/42_rasuradora_C/voz_continua_C.mp3";
await textToSpeech({ text, voiceId: "ve7BOdejheJbgrBriBx4", outputPath: out });
console.log("ok", fs.statSync(out).size, "bytes | chars", text.length);
