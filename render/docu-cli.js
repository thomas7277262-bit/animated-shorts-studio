#!/usr/bin/env node
// Documentary renderer: 3D film (headless Chromium + Three.js) + narration + score + SFX
// + documentary captions/title cards + colour grade → MP4.
//
//   node render/docu-cli.js --dir docu/doom-teaser --res 720p --out output/doom-teaser-720p.mp4
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { renderVideo } from './frames.js';
import { run, log, decodeAudio } from './util.js';
import { SR } from '../src/audio/cinematic.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values: opt } = parseArgs({ options: {
  dir: { type: 'string', default: 'docu/doom-teaser' },
  out: { type: 'string' },
  res: { type: 'string', default: '720p' },
  fps: { type: 'string', default: '30' },
  workers: { type: 'string' },
  'skip-build': { type: 'boolean' },
  'audio-only': { type: 'boolean' },
} });
const RES = { '720p': [1280, 720], '1080p': [1920, 1080], '1440p': [2560, 1440], '4k': [3840, 2160] };
const AUDIO = {
  'doom-teaser': () => import('../src/docu/films/doom-teaser-audio.js'),
  'doom-full': () => import('../src/docu/films/doom-full-audio.js'),
};

function writeWavStereo(file, L, R) {
  const n = L.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4); }
  fs.writeFileSync(file, b);
}

async function buildAudio(script, dir, workDir) {
  const { buildSoundtrack } = await AUDIO[script.film]();
  const { music, fx } = buildSoundtrack(script.duration);
  const n = music.L.length;
  const voice = decodeAudio(path.join(dir, script.narration), SR);
  // ducking envelope from caption timings (speech regions), smoothed
  const target = new Float32Array(n).fill(1);
  for (const [a, b] of script.captions) for (let i = Math.floor((a - 0.1) * SR); i < Math.min(n, (b + 0.15) * SR); i++) if (i >= 0) target[i] = 0;
  const duck = new Float32Array(n); let d = 1;
  const att = 1 - Math.exp(-1 / (0.08 * SR)), rel = 1 - Math.exp(-1 / (0.6 * SR));
  for (let i = 0; i < n; i++) { d += (target[i] - d) * (target[i] < d ? att : rel); duck[i] = d; }
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const mg = 0.24 + 0.76 * duck[i], fg = 0.45 + 0.55 * duck[i];
    const v = i < voice.length ? voice[i] * 1.0 : 0;
    L[i] = music.L[i] * 0.85 * mg + fx.L[i] * 0.8 * fg + v;
    R[i] = music.R[i] * 0.85 * mg + fx.R[i] * 0.8 * fg + v;
  }
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.89 / Math.max(peak, 1e-6);
  // gentle soft-clip after normalisation
  for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * g * 1.15) / Math.tanh(1.15); R[i] = Math.tanh(R[i] * g * 1.15) / Math.tanh(1.15); }
  const wav = path.join(workDir, 'mix.wav');
  writeWavStereo(wav, L, R);
  return wav;
}

const tc = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
function buildAss(script, w, h) {
  const k = h / 720;
  const S = (n) => Math.round(n * k);
  const head = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${w}\nPlayResY: ${h}\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n` +
    `Style: Cap,Inter ExtraBold,${S(30)},&H00F4F4F4,&H00FFFFFF,&H00101010,&H96000000,0,0,0,0,100,100,0.5,0,1,${S(2.2)},${S(1.5)},2,${S(80)},${S(80)},${S(34)},1\n` +
    `Style: Hero,Cinzel Black,${S(104)},&H00F0F4F2,&H00FFFFFF,&H00142A18,&H90000000,0,0,0,0,100,100,${S(14)},0,1,${S(3)},${S(4)},5,0,0,0,1\n` +
    `Style: Place,Inter ExtraBold,${S(22)},&H00E8F0EA,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,${S(5)},0,1,${S(1.6)},${S(1)},7,${S(56)},0,${S(48)},1\n` +
    `Style: EndSmall,Cinzel,${S(34)},&H00D8E4DC,&H00FFFFFF,&H00101810,&H90000000,0,0,0,0,100,100,${S(12)},0,1,${S(2)},${S(2)},2,0,0,0,1\n` +
    `Style: EndBig,Cinzel Black,${S(96)},&H00F4F8F4,&H00FFFFFF,&H00143A1E,&H90000000,0,0,0,0,100,100,${S(14)},0,1,${S(3)},${S(4)},2,0,0,0,1\n` +
    `\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const ev = [];
  for (const [a, b, text] of script.captions) ev.push(`Dialogue: 0,${tc(a)},${tc(b + 0.1)},Cap,,0,0,0,,{\\fad(120,120)}${text}`);
  for (const t of script.titles) {
    let tag = '{\\fad(500,500)}';
    if (t.style === 'Hero') tag = `{\\fad(250,500)\\pos(${w / 2},${h / 2})\\t(0,1800,\\fscx106\\fscy106)}`;
    if (t.style === 'Place') tag = `{\\fad(400,400)}`;
    if (t.style === 'EndSmall') tag = `{\\fad(600,600)\\pos(${w / 2},${S(560)})}`;
    if (t.style === 'EndBig') tag = `{\\fad(700,600)\\pos(${w / 2},${S(660)})\\t(0,4500,\\fscx104\\fscy104)}`;
    const txt = t.text.replace(/\\(fsp|fs)(\d+(?:\.\d+)?)/g, (_, k, n) => `\\${k}${S(Number(n))}`); // override sizes are authored for 720p
    ev.push(`Dialogue: 1,${tc(t.start)},${tc(t.end)},${t.style},,0,0,0,,${tag}${txt}`);
  }
  return head + ev.join('\n') + '\n';
}

async function main() {
  const dir = path.resolve(opt.dir);
  const script = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'), 'utf8'));
  const [width, height] = RES[opt.res] || RES['720p'];
  const fps = Number(opt.fps);
  const outFile = path.resolve(opt.out || `output/${script.film}-${opt.res}.mp4`);
  const workDir = outFile.replace(/\.mp4$/, '') + '_work';
  fs.rmSync(workDir, { recursive: true, force: true }); fs.mkdirSync(workDir, { recursive: true });
  log(`Film "${script.title}" ${width}x${height} @${fps}fps, ${script.duration}s`);
  log('1/4 soundtrack: score + sound design + narration mix');
  const wav = await buildAudio(script, dir, workDir);
  const ass = path.join(workDir, 'subs.ass');
  fs.writeFileSync(ass, buildAss(script, width, height));
  if (opt['audio-only']) { log('audio only →', wav); return; }
  if (!opt['skip-build']) { log('2/4 building render page'); run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: ROOT }); }
  log('3/4 rendering 3D frames');
  const silent = path.join(workDir, 'picture.mp4');
  const workers = Number(opt.workers || Math.max(1, Math.min(6, os.cpus().length - 1)));
  const st = await renderVideo({ timeline: { film: script.film, duration: script.duration }, width, height, fps, distDir: path.join(ROOT, 'dist'), workDir, outFile: silent, workers, page: 'docu.html', crf: 12 });
  log(`  ${st.frames} frames in ${st.seconds.toFixed(0)}s`);
  log('4/4 grade + captions + audio → MP4');
  const vf = [
    'eq=contrast=1.07:saturation=1.12:gamma=0.97',
    'colorbalance=rs=0.02:bs=-0.03:rh=0.03:bh=-0.02',
    'vignette=PI/5',
    'noise=alls=2:allf=t',
    `subtitles=${path.relative(ROOT, ass)}:fontsdir=assets/fonts`,
  ].join(',');
  run('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', wav, '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-color_range', 'tv',
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', String(script.duration), path.relative(ROOT, outFile)], { cwd: ROOT });
  const probe = run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate:format=duration,size', '-of', 'compact', outFile]).stdout;
  log('done →', outFile, '\n' + probe);
}
main().catch((e) => { console.error(e); process.exit(1); });
