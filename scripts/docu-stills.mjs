// Render preview stills of a documentary film:  node scripts/docu-stills.mjs doom-teaser out/dir 1.0 7.5 ...
import fs from 'node:fs';
import path from 'node:path';
import { renderStills } from '../render/frames.js';

const [film, outDir, ...ts] = process.argv.slice(2);
const times = ts.map(Number);
fs.mkdirSync(outDir, { recursive: true });
const imgs = await renderStills({ timeline: { film, theme: process.env.THEME || 'standard' }, width: 1280, height: 720, times, distDir: path.resolve('dist'), pageFile: 'docu.html' });
imgs.forEach((b, i) => fs.writeFileSync(path.join(outDir, `t${String(times[i]).padStart(5, '0')}.jpg`), b));
console.log('wrote', imgs.length);
