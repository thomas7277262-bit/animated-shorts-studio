// Contact sheet of every shot of a documentary film (one still per shot, mid-shot):
//   node scripts/docu-contact.mjs doom-full out/dir [from] [to]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serveDir, CHROME_ARGS } from '../render/frames.js';

const [film, outDir, from = '0', to = '9999'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const srv = await serveDir(path.resolve('dist'));
const browser = await chromium.launch({ args: CHROME_ARGS });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(`http://127.0.0.1:${srv.address().port}/docu.html`);
await page.waitForFunction(() => window.__studio?.ready);
const info = await page.evaluate(([f]) => window.__studio.load({ film: f, theme: process.env?.THEME || 'standard' }, 640, 360), [film]).catch(async () => page.evaluate(([f]) => window.__studio.load({ film: f, theme: 'standard' }, 640, 360), [film]));
console.log('shots', info.shots, 'duration', info.duration);
const list = info.list.map((s, i) => [i, ...s]).filter(([i]) => i >= +from && i <= +to);
const t0 = Date.now();
for (const [i, a, b, tag] of list) {
  try {
    const d = await page.evaluate(([t]) => window.__studio.frame(t, 0.85), [(a + b) / 2]);
    fs.writeFileSync(path.join(outDir, `s${String(i).padStart(3, '0')}_${tag.replace(/[:#]/g, '-')}.jpg`), Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
  } catch (e) { console.log('FAIL', i, tag, e.message.split('\n')[0]); }
}
console.log('done in', ((Date.now() - t0) / 1000).toFixed(0), 's; errors:', errs.slice(0, 10));
await browser.close(); srv.close();
