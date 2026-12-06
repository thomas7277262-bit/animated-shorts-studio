#!/usr/bin/env node
// Theme sample reel: renders the same moments of a film in several visual themes,
// with narration, score and per-theme captions, so a look can be chosen.
//   node render/docu-themes.js --dir docu/doom-teaser --themes comic,cinematic,clay
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { renderVideo } from './frames.js';
import { run, log } from './util.js';
import { gradeGraph, captionStyles } from './docu-grade.js';
import { THEME_LABELS } from './docu-theme-labels.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values: opt } = parseArgs({ options: {
  dir: { type: 'string', default: 'docu/doom-teaser' },
  themes: { type: 'string', default: 'comic,cinematic,clay' },
  segments: { type: 'string', default: '5.7-8.75,30.7-34.2,52.0-61.5' },
  mix: { type: 'string', default: 'output/doom-teaser-720p_work/mix.wav' },
  out: { type: 'string', default: 'output/theme-samples' },
  workers: { type: 'string', default: '4' },
  'skip-build': { type: 'boolean' },
} });
const W = 1280, H = 720, FPS = 30;
const tc = (s) => { const m = Math.floor(s / 60), x = (s % 60).toFixed(2).padStart(5, '0'); return `0:${String(m).padStart(2, '0')}:${x}`; };

function ass(script, theme, segs, label) {
  const S = (n) => Math.round(n * H / 720);
  const ev = []; let off = 0;
  for (const [a, b] of segs) {
    const shift = (x) => Math.max(0, Math.min(b, x) - a) + off;
    for (const [s, e, text] of script.captions) if (e > a && s < b) ev.push(`Dialogue: 0,${tc(shift(s))},${tc(shift(e + 0.1))},Cap,,0,0,0,,{\\fad(120,120)}${theme === 'comic' ? text.toUpperCase() : text}`);
    for (const t of script.titles) if (t.end > a && t.start < b) {
      const pos = { Hero: `\\pos(${W / 2},${H / 2})`, EndSmall: `\\pos(${W / 2},${S(theme === 'cinematic' ? 545 : 560)})`, EndBig: `\\pos(${W / 2},${S(theme === 'cinematic' ? 615 : 660)})` }[t.style] || '';
      ev.push(`Dialogue: 1,${tc(shift(t.start))},${tc(shift(t.end))},${t.style},,0,0,0,,{\\fad(400,400)${pos}}${t.text}`);
    }
    off += b - a;
  }
  ev.push(`Dialogue: 2,${tc(0)},${tc(off)},Label,,0,0,0,,{\\fad(300,300)}${label}`);
  return `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\n${captionStyles(theme, S).join('\n')}\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${ev.join('\n')}\n`;
}

async function main() {
  const dir = path.resolve(opt.dir);
  const script = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'), 'utf8'));
  const segs = opt.segments.split(',').map((s) => s.split('-').map(Number));
  const themes = opt.themes.split(',');
  const out = path.resolve(opt.out); fs.mkdirSync(out, { recursive: true });
  if (!opt['skip-build']) run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: ROOT });
  const mix = path.resolve(opt.mix);
  const finals = [];
  for (const [i, theme] of themes.entries()) {
    const wd = path.join(out, `${theme}_work`); fs.rmSync(wd, { recursive: true, force: true }); fs.mkdirSync(wd, { recursive: true });
    const parts = [];
    for (const [k, [a, b]] of segs.entries()) {
      log(`${theme}: segment ${a}-${b}s`);
      const segOut = path.join(wd, `part${k}.mp4`);
      const sub = path.join(wd, `p${k}`); fs.mkdirSync(sub);
      await renderVideo({ timeline: { film: script.film, theme, duration: script.duration }, width: W, height: H, fps: FPS, distDir: path.join(ROOT, 'dist'), workDir: sub, outFile: segOut, workers: Number(opt.workers), page: 'docu.html', crf: 14, range: [a, b] });
      parts.push(segOut);
    }
    fs.writeFileSync(path.join(wd, 'parts.txt'), parts.map((p) => `file '${p}'`).join('\n'));
    run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(wd, 'parts.txt'), '-c', 'copy', path.join(wd, 'picture.mp4')]);
    const atrim = segs.map(([a, b], k) => `[1:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st=${(b - a - 0.08).toFixed(2)}:d=0.08[a${k}]`).join(';');
    const assFile = path.join(wd, 'subs.ass');
    const label = `THEME ${i + 1} · ${THEME_LABELS[theme].toUpperCase()}`;
    fs.writeFileSync(assFile, ass(script, theme, segs, label));
    const g = gradeGraph(theme, W, H, path.relative(ROOT, assFile));
    const fc = `${g};${atrim};${segs.map((_, k) => `[a${k}]`).join('')}concat=n=${segs.length}:v=0:a=1,loudnorm=I=-14:TP=-1.5[aout]`;
    const final = path.join(out, `theme-${i + 1}-${theme}.mp4`);
    run('ffmpeg', ['-y', '-v', 'error', '-i', path.join(wd, 'picture.mp4'), '-i', mix, '-filter_complex', fc, '-map', '[out]', '-map', '[aout]',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', path.relative(ROOT, final)], { cwd: ROOT });
    finals.push(final); log('  →', final);
  }
  const all = fs.readdirSync(out).filter((f) => /^theme-\d+-.*\.mp4$/.test(f)).sort().map((f) => path.join(out, f));
  fs.writeFileSync(path.join(out, 'reel.txt'), all.map((p) => `file '${p}'`).join('\n'));
  run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(out, 'reel.txt'), '-c', 'copy', '-movflags', '+faststart', path.join(out, 'theme-reel.mp4')]);
  log('reel →', path.join(out, 'theme-reel.mp4'));
}
main().catch((e) => { console.error(e); process.exit(1); });
