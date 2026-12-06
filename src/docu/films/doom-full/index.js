// "The Entire History of Doctor Doom" — full ~10 minute documentary.
// The shot list is data: docu/doom-full/segments.json gives each narration sentence a list of
// "set:variant" tags; timing.json (from scripts/doom-full-align.mjs) gives when each sentence is
// spoken. Shots split each sentence's time evenly and are re-split so none runs past ~4.6 s.
import segments from '../../../../docu/doom-full/segments.json';
import timing from '../../../../docu/doom-full/timing.json';
import { S as A } from './sets-a.js';
import { S as B } from './sets-b.js';
import { buildShots } from './timeline.js';

const SETS = { ...A, ...B };
function makeBuild(tag, seed) {
  const [name, rest] = tag.split(':');
  const [variant, alt] = (rest || '').split('#');
  const fn = SETS[name];
  if (!fn) throw new Error('unknown set ' + name);
  return (ctx) => fn(ctx, variant, seed + (alt ? 3 : 0));
}

const { shots, chapters } = buildShots(segments, timing);
const SHOTS = shots.map((s) => ({ start: s.start, end: s.end, transition: s.transition, tag: s.tag, build: makeBuild(s.tag, s.seed) }));

const BOOMS = new Set(['boom:blast', 'mother:blast', 'worlds:shatter', 'godfight:clash', 'coup:gate', 'rocket:launch']);
export const DOOM_FULL = {
  id: 'doom-full',
  title: 'THE ENTIRE HISTORY OF DOCTOR DOOM',
  duration: timing.duration,
  fadeIn: 0.8,
  fadeOut: 1.5,
  shots: SHOTS,
  chapters,
  flashes: SHOTS.filter((s) => BOOMS.has(s.tag)).map((s) => ({ t: s.start + 0.35, dur: 0.6, amount: 0.7 })),
};

export const DOOM_THUMB = { id: 'doom-thumb', title: 'thumbnail', duration: 5, fadeIn: 0, fadeOut: 0, shots: [{ start: 0, end: 5, build: (ctx) => SETS.thumb(ctx, 'x', 1) }] };
