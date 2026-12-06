// Build docu/doom-full/script.json (captions, chapter cards, place tags, end card) from
// segments.json + timing.json, using the same shot list as the picture.
import fs from 'node:fs';
import { buildShots } from '../src/docu/films/doom-full/timeline.js';
const D = 'docu/doom-full';
const segments = JSON.parse(fs.readFileSync(`${D}/segments.json`, 'utf8'));
const timing = JSON.parse(fs.readFileSync(`${D}/timing.json`, 'utf8'));
const { shots, chapters } = buildShots(segments, timing);

const weight = (s) => s.replace(/[^A-Za-z0-9]/g, '').length + (s.match(/[.:!?]/g) || []).length * 6 + (s.match(/[,;]/g) || []).length * 2.5 + 2;
function chunk(text, max = 46) {
  // split at sentence ends first, then at commas/words so each caption line stays short
  const parts = text.match(/[^.!?]+[.!?]*["”]?\s*/g).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (p.length <= max) { out.push(p); continue; }
    const words = p.split(' '); let cur = '';
    const n = Math.ceil(p.length / max), target = p.length / n;
    for (const w of words) {
      if (cur && (cur.length + w.length + 1 > max || (cur.length >= target && /[,;:]$/.test(cur)))) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) out.push(cur);
  }
  // merge tiny trailing pieces
  for (let i = out.length - 1; i > 0; i--) if (out[i].length < 12 && out[i - 1].length + out[i].length < max + 8) { out[i - 1] += ' ' + out[i]; out.splice(i, 1); }
  return out;
}
const captions = [];
for (const tm of timing.segments) {
  const pieces = chunk(segments[tm.seg].t);
  const W = pieces.map(weight), tot = W.reduce((a, b) => a + b, 0);
  let t = tm.start;
  pieces.forEach((p, i) => { const d = (tm.end - tm.start) * W[i] / tot; captions.push([+t.toFixed(2), +(t + d - 0.05).toFixed(2), p]); t += d; });
}
const titles = [];
const titleShot = shots.find((s) => s.tag === 'title:main');
titles.push({ start: titleShot.start + 0.2, end: titleShot.end - 0.1, text: '{\\fs52\\fsp10}THE ENTIRE HISTORY OF\\N{\\fs108\\fsp12}DOCTOR DOOM', style: 'Hero' });
for (const c of chapters) {
  const [a, b] = c.text.includes('·') ? c.text.split('·').map((s) => s.trim()) : ['', c.text];
  titles.push({ start: c.start + 0.25, end: c.end - 0.05, text: (() => { const fs2 = Math.min(84, Math.floor(1150 / (b.length * 0.9))); return a ? `{\\fs40\\fsp12}${a}\\N{\\fs${fs2}\\fsp6}${b}` : `{\\fs${fs2}\\fsp6}${b}`; })(), style: 'Hero' });
}
const PLACES = { 'map:zoom': 'LATVERIA  ·  EASTERN EUROPE', 'camp:wide': 'LATVERIA  ·  ROMANI CAMP', 'city:fly': 'NEW YORK CITY', 'campus:wide': 'EMPIRE STATE UNIVERSITY', 'himalaya:walk': 'THE HIMALAYAS', 'valley:castle': 'LATVERIA', 'battle:wide': 'BATTLEWORLD  ·  SECRET WARS (2015)', 'beyonder:steal': 'SECRET WARS (1984)', 'ritual:wide': 'UNTHINKABLE (2002)', 'hell:strange': 'TRIUMPH AND TORMENT (1989)', 'ironman:fly': 'INFAMOUS IRON MAN (2016)', 'earth:orbit': 'ONE WORLD UNDER DOOM (2025)', 'comic:cover': 'FANTASTIC FOUR #5  ·  JULY 1962', 'comic:split': 'CONTRADICTION  ·  COMICS DISAGREE', 'screen:2005': 'FILM VERSION  ·  NOT COMICS CANON', 'screen:mcu': 'FILM VERSION  ·  ANNOUNCED' };
const seen = new Set();
for (const s of shots) { const p = PLACES[s.tag]; if (p && !seen.has(s.tag)) { seen.add(s.tag); titles.push({ start: s.start + 0.3, end: Math.min(s.end + 2.5, s.start + 4.2), text: p, style: 'Place' }); } }
const last = timing.segments[timing.segments.length - 1];
titles.push({ start: last.end + 0.6, end: timing.duration - 0.3, text: 'THE ENTIRE HISTORY OF', style: 'EndSmall' });
titles.push({ start: last.end + 0.9, end: timing.duration - 0.3, text: 'DOCTOR DOOM', style: 'EndBig' });
const script = { film: 'doom-full', title: 'THE ENTIRE HISTORY OF DOCTOR DOOM', duration: timing.duration, narration: 'narration.wav', captions, titles };
fs.writeFileSync(`${D}/script.json`, JSON.stringify(script, null, 1));
console.log('captions', captions.length, 'titles', titles.length, 'shots', shots.length, 'chapters', chapters.length, 'duration', timing.duration);
console.log(captions.slice(0, 8).map((c) => c.join(' | ')).join('\n'));
