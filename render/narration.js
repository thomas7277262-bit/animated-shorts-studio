// Prerecorded narration (one continuous voice track, e.g. from ElevenLabs)
// aligned to the storyboard. narration.json comes from stories/*/align.py:
//   { lines: [{ text, start, end, words: [{ w, start, end }] }] }
// Beat i of the storyboard is spoken by narration line i. Each beat gets a
// fixed "slot" that runs from just before its line to just before the next
// line, so picture cuts land on the speech and the voice is never re-timed.
import { collectLines } from '../src/story/timeline.js';

export const NARRATION_LEAD = 0.12; // cut this long before the first word of a line
export const TAIL = 1.2;            // hold after the last line

export function narrationTimings(storyboard, narration, { pcm = null, sr = 48000, audioDuration = null } = {}) {
  const ids = collectLines(storyboard).map((l) => l.id);
  const lines = narration.lines;
  if (ids.length !== lines.length) throw new Error(`storyboard has ${ids.length} spoken beats but narration has ${lines.length} lines`);
  const starts = lines.map((l, i) => (i === 0 ? 0 : Math.max(lines[i - 1].end, l.start - NARRATION_LEAD)));
  const end = Math.max(audioDuration ?? 0, lines.at(-1).end) + TAIL;
  const out = {};
  ids.forEach((id, i) => {
    const s0 = starts[i], s1 = i + 1 < starts.length ? starts[i + 1] : end;
    const l = lines[i];
    const t = {
      slot: s1 - s0, lead: 0, duration: s1 - s0, slotStart: s0,
      words: l.words.map((w) => ({ w: w.w, start: w.start - s0, end: w.end - s0 })),
      speechStart: l.start - s0, speechEnd: l.end - s0,
    };
    if (pcm) t.pcm = pcm.subarray(Math.floor(s0 * sr), Math.min(pcm.length, Math.floor(s1 * sr)));
    out[id] = t;
  });
  return out;
}
