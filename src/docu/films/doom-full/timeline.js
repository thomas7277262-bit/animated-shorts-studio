// Pure shot-list logic shared by the render page and the soundtrack builder.
export const MAX_SHOT = 4.6;

export function buildShots(segments, timing) {
  const segs = timing.segments;
  const shots = []; const chapters = [];
  let chap = 0;
  segs.forEach((tm, i) => {
    const seg = segments[tm.seg];
    const next = segs[i + 1];
    if (seg.ch && i > 0) { // chapter card over the pause before this sentence
      const a = shots.length ? shots[shots.length - 1].end : 0, b = tm.start - 0.15;
      chapters.push({ start: a, end: b, text: seg.ch, n: ++chap });
      shots.push({ start: a, end: b, tag: 'chapter:x', seed: chap, seg: i, transition: { type: 'fade', dur: 0.35 } });
    }
    const start = shots.length ? shots[shots.length - 1].end : 0;
    const end = next ? (segments[next.seg].ch ? tm.end + 0.25 : next.start - 0.12) : timing.duration;
    let tags = seg.s.slice();
    const len = end - start;
    while (len / tags.length > MAX_SHOT) tags = tags.concat(tags.map((t) => t + '#2')).slice(0, Math.ceil(len / MAX_SHOT));
    const each = len / tags.length;
    tags.forEach((tag, k) => shots.push({ start: start + k * each, end: start + (k + 1) * each, tag, seed: i * 7 + k, seg: i, transition: k === 0 ? { type: 'fade', dur: 0.18 } : { type: 'cut' } }));
  });
  shots[shots.length - 1].end = timing.duration;
  return { shots, chapters };
}
