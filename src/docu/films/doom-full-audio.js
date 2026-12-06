// Score and sound design for the full Doctor Doom documentary. Driven by the same shot list
// as the picture (docu/doom-full/segments.json + timing.json), so cues follow the edit.
import fs from 'node:fs';
import path from 'node:path';
import * as C from '../../audio/cinematic.js';
import { buildShots } from './doom-full/timeline.js';

const DIR = path.resolve('docu/doom-full');

// chapter moods: [root midi, progression of chord offsets (minor/major triads), choir?, ostinato?]
const m = (r) => [r, r + 12, r + 15, r + 19];      // minor
const M = (r) => [r, r + 12, r + 16, r + 19];      // major
const MOODS = [
  { prog: [m(38), M(46), M(41), M(45)], choir: true, ost: false },   // hook – D minor epic
  { prog: [m(38), M(46), m(43), M(45)], choir: false, ost: false },  // 1 born hunted
  { prog: [m(43), M(39), m(36), M(38)], choir: false, ost: false },  // 2 the healer (sad)
  { prog: [M(41), M(36), m(38), M(46)], choir: false, ost: true },   // 3 genius
  { prog: [m(38), m(38), M(46), M(45)], choir: false, ost: true },   // 4 experiment
  { prog: [m(43), M(39), M(46), M(41)], choir: true, ost: false },   // 5 the mask
  { prog: [M(38), M(43), M(45), M(38)], choir: true, ost: true },    // 6 the king (major, regal)
  { prog: [m(40), M(36), M(43), M(38)], choir: false, ost: true },   // 7 the rival
  { prog: [m(37), M(45), m(42), M(40)], choir: true, ost: false },   // 8 science & sorcery
  { prog: [m(38), M(46), M(48), M(45)], choir: true, ost: true },    // 9 thief of gods
  { prog: [M(41), M(46), m(38), M(48)], choir: false, ost: true },   // 10 hero or villain
  { prog: [M(36), M(43), m(45), M(41)], choir: false, ost: false },  // on screen
  { prog: [m(38), M(46), M(41), M(45)], choir: true, ost: false },   // legacy
];

const SFX = {
  'boom:blast': (P, fx, t) => { P(fx, C.boom(1.0, 3.5, 39), t + 0.35); P(fx, C.cartoonSfx('crash'), t + 0.37, 0.8); P(fx, C.whoosh(1.2, 0.35, 8, false), t + 0.35, 1, 0.3); },
  'mother:blast': (P, fx, t) => { P(fx, C.cartoonSfx('magic'), t + 0.3, 0.6); P(fx, C.boom(0.6, 2.5, 4), t + 0.6); },
  'mephisto:rise': (P, fx, t) => { P(fx, C.cartoonSfx('rumble'), t, 0.8); P(fx, C.braam([26, 33, 38], 3, 0.18), t + 0.5); },
  'blizzard': (P, fx, t, d) => P(fx, C.ambience('wind', d + 0.5, C.SR, Math.round(t)), t, 0.8),
  'himalaya': (P, fx, t, d) => P(fx, C.ambience('wind', d + 0.5, C.SR, Math.round(t)), t, 0.5),
  'cave': (P, fx, t, d) => P(fx, C.ambience('wind', d + 0.5, C.SR, Math.round(t)), t, 0.4),
  'camp': (P, fx, t, d) => P(fx, C.crackle(d, 0.08, 25, Math.round(t)), t, 1, 0.2),
  'workshop': (P, fx, t, d) => { for (let k = 0.3; k < d; k += 0.55) P(fx, C.zap(0.15, 0.05, Math.round((t + k) * 100)), t + k, 1, 0.2); },
  'lab': (P, fx, t, d) => P(fx, C.hum(d, 0.03, 60), t),
  'forge': (P, fx, t, d) => { P(fx, C.crackle(d, 0.08, 30, Math.round(t)), t, 1, -0.3); P(fx, C.clang(0.1, 760), t + 0.5, 1, -0.4); },
  'forge:steam': (P, fx, t) => P(fx, C.hiss(2.2, 0.2, 4), t + 0.2),
  'forge:press': (P, fx, t) => { P(fx, C.hiss(2.0, 0.18, 5), t + 0.6); P(fx, C.boom(0.35, 1.5, 47), t + 0.6); },
  'coup:gate': (P, fx, t) => { P(fx, C.zap(0.4, 0.2, 9), t + 1.0); P(fx, C.boom(0.8, 2.5, 12), t + 1.4); P(fx, C.cartoonSfx('crash'), t + 1.45, 0.6); },
  'bots': (P, fx, t, d) => { for (let k = 0.2; k < d; k += 0.6) P(fx, C.cartoonSfx('stomp'), t + k, 0.1); P(fx, C.tone(880, 0.3, 0.02), t + 0.8, 1, 0.3); },
  'rocket:launch': (P, fx, t, d) => { P(fx, C.cartoonSfx('rumble'), t, 1); P(fx, C.hiss(d, 0.2, 9), t + 0.5); P(fx, C.boom(0.7, 3, 22), t + 0.6); },
  'rocket:rays': (P, fx, t) => { P(fx, C.riser(2, 0.15, 3), t); P(fx, C.tone(1760, 2, 0.015), t, 1, 0.3); },
  'ff:clash': (P, fx, t) => { P(fx, C.zap(0.5, 0.2, 2), t + 0.8, 1, 0.3); P(fx, C.boom(0.5, 2, 5), t + 1.2); },
  'time:platform': (P, fx, t, d) => { P(fx, C.riser(d * 0.7, 0.18, 6), t); P(fx, C.whoosh(1.2, 0.4, 3), t + d * 0.6); },
  'pirate': (P, fx, t, d) => P(fx, C.ambience('wind', d + 0.4, C.SR, 3), t, 0.4),
  'ritual': (P, fx, t) => P(fx, C.cartoonSfx('magic'), t + 0.2, 0.4, -0.2),
  'ritual:demons': (P, fx, t) => { P(fx, C.cartoonSfx('rumble'), t, 0.8); P(fx, C.braam([25, 32, 37], 3, 0.2), t + 0.4); },
  'hell': (P, fx, t, d) => P(fx, C.crackle(d, 0.1, 35, Math.round(t)), t, 1, 0),
  'hell:duel': (P, fx, t) => { P(fx, C.zap(0.6, 0.2, 7), t + 0.3); P(fx, C.boom(0.6, 2, 8), t + 0.6); },
  'heaven:rise': (P, fx, t) => { P(fx, C.choir([74, 77, 81], 4, { gain: 0.03, attack: 0.8 }), t); P(fx, C.tone(2349, 3, 0.012), t + 0.4, 1, -0.3); },
  'beyonder': (P, fx, t) => { P(fx, C.riser(2.5, 0.16, 8), t); P(fx, C.tone(1320, 2.5, 0.015), t + 0.3, 1, 0.3); },
  'worlds:collide': (P, fx, t, d) => P(fx, C.riser(d, 0.2, 11), t),
  'worlds:shatter': (P, fx, t) => { P(fx, C.boom(1.0, 3.5, 61), t + 0.35); P(fx, C.cartoonSfx('crash'), t + 0.4, 0.7); },
  'godfight:clash': (P, fx, t) => { P(fx, C.zap(0.8, 0.2, 13), t + 0.2); P(fx, C.boom(0.7, 2.5, 14), t + 0.5); },
  'ironman:fly': (P, fx, t, d) => P(fx, C.whoosh(d, 0.3, 17), t),
  'ironman:land': (P, fx, t) => { P(fx, C.whoosh(1.5, 0.3, 18, false), t); P(fx, C.boom(0.6, 1.8, 19), t + 1.5); },
  'sorcerer': (P, fx, t) => P(fx, C.cartoonSfx('magic'), t + 0.2, 0.45),
  'mask:reveal': (P, fx, t) => { P(fx, C.braam([26, 33, 38], 3.5, 0.24), t + 0.2); P(fx, C.boom(0.8, 2.5, 3), t + 0.2); },
  'outro:eyes': (P, fx, t) => { P(fx, C.braam([26, 33, 38], 4, 0.26), t + 1.0); },
  'comic': (P, fx, t) => P(fx, C.whoosh(0.6, 0.12, Math.round(t), true), t, 1, 0.3),
  'map': (P, fx, t) => P(fx, C.whoosh(1.4, 0.2, 21), t),
  'city': (P, fx, t, d) => P(fx, C.whoosh(d, 0.15, 23), t),
};

export function buildSoundtrack(duration) {
  const segments = JSON.parse(fs.readFileSync(path.join(DIR, 'segments.json'), 'utf8'));
  const timing = JSON.parse(fs.readFileSync(path.join(DIR, 'timing.json'), 'utf8'));
  const { shots, chapters } = buildShots(segments, timing);
  const music = C.stereo(duration), fx = C.stereo(duration);
  const P = (bus, clip, at, g = 1, pan = 0) => { if (at >= 0 && at < duration - 0.05) C.place(bus, clip, at, g, pan); };

  // sections: hook, chapters..., the end card
  const bounds = [0, ...chapters.map((c) => c.start), duration];
  for (let s = 0; s < bounds.length - 1; s++) {
    const a = bounds[s], b = bounds[s + 1];
    const mood = MOODS[Math.min(s, MOODS.length - 1)];
    const chordLen = 8.0;
    let i = 0;
    for (let t = a; t < b - 0.5; t += chordLen, i++) {
      const len = Math.min(chordLen, b - t) + 1.4;
      P(music, C.pad(mood.prog[i % mood.prog.length], len, { attack: i === 0 ? 1.2 : 0.9, release: 1.4, cutoff: 1300 + (s % 3) * 300, gain: 0.055, seed: s * 31 + i }), t);
    }
    P(music, C.drone(mood.prog[0][0] - 12, b - a + 1, 0.11), a);
    if (mood.choir) P(music, C.choir(mood.prog[0].slice(1).map((n) => n + 12), Math.min(14, b - a), { gain: 0.03, attack: 2.2 }), a + 2);
    if (mood.ost) { const r = mood.prog[0][1]; P(music, C.ostinato([r, r, r + 3, r, r + 7, r, r + 3, r + 10], Math.max(4, b - a - 4), 128, 0.035, s), a + 3, 1, -0.2); }
  }
  // chapter stings: riser into the card, boom + braam on it
  for (const c of chapters) {
    P(music, C.riser(1.6, 0.16, c.n), c.start - 1.5);
    P(music, C.boom(0.75, 2.6, c.n * 3), c.start + 0.05);
    P(music, C.braam([26, 33, 38], 3.0, 0.2), c.start + 0.05);
    P(fx, C.whoosh(1.2, 0.3, c.n + 40), c.start - 0.4, 1, (c.n % 2 ? -0.3 : 0.3));
  }
  // opening and finale
  P(music, C.braam([26, 33, 38], 4, 0.26), 0.4); P(music, C.boom(0.9, 3, 1), 0.4);
  P(fx, C.whoosh(2.5, 0.25, 1), 0.2, 1, -0.4);
  const last = timing.segments[timing.segments.length - 1];
  P(music, C.choir([62, 65, 69, 74], duration - last.start, { gain: 0.045, attack: 0.5 }), last.start);
  P(music, C.boom(1.0, 4, 99), last.end + 0.3); P(music, C.braam([26, 33, 38], 5, 0.28), last.end + 0.3);
  // per-shot sound design
  for (const s of shots) {
    const [name] = s.tag.split(':'); const base = s.tag.split('#')[0];
    const f = SFX[base] || SFX[name];
    if (f) f(P, fx, s.start, s.end - s.start);
  }
  return { music, fx };
}
