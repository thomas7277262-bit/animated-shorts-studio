// Render still frames of a built-in storyboard for quick visual checks.
//   npx vite build && node scripts/snap-story.mjs doom out-dir [WxH] [times...]
// With no times, one frame is taken from the middle of every beat.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { buildTimeline } from '../src/story/timeline.js';
import { DEMO_GIANT } from '../src/story/demo-giant.js';
import { DOOM_HISTORY } from '../src/story/doom-history.js';
import { TOON_TEST } from '../src/story/toon-test.js';
import { themeSample } from '../src/story/theme-samples.js';
import { DOOM_SHORT } from '../src/story/doom-short.js';
import { COSMIC_CH1 } from '../src/story/cosmic-ch1.js';
import { serveDir, CHROME_ARGS } from '../render/frames.js';

const [name = 'doom', out = 'output/snaps', size = '960x540', ...rest] = process.argv.slice(2);
const sb = name.startsWith('theme:') ? themeSample(name.slice(6)) : { doom: DOOM_HISTORY, giant: DEMO_GIANT, toontest: TOON_TEST, doomshort: DOOM_SHORT, cosmic1: COSMIC_CH1 }[name];
const [W, H] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const tl = buildTimeline(sb, { width: W, height: H });
let times = rest.map(Number);
if (!times.length) {
  // middle of each beat, using the estimated timing
  for (const s of tl.scenes) for (const sh of s.shots) times.push(+((sh.t0 + sh.t1) / 2).toFixed(2));
  times = [...new Set(times)];
}
console.log('duration', tl.duration.toFixed(1), 's,', times.length, 'frames');
const srv = await serveDir(path.resolve('dist'));
const b = await chromium.launch({ args: CHROME_ARGS });
const p = await b.newPage({ viewport: { width: W, height: H } });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/render.html`);
await p.waitForFunction(() => window.__studio && window.__studio.ready);
await p.evaluate(([tl, W, H]) => window.__studio.load(tl, W, H), [tl, W, H]);
for (const t of times) {
  const url = await p.evaluate((t) => window.__studio.frame(t, 0.85), t);
  fs.writeFileSync(path.join(out, `t${t.toFixed(2).padStart(6, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); srv.close();
