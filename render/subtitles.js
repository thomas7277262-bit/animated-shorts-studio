// Writes Advanced SubStation (.ass) subtitles with word-by-word highlighting,
// big bold "Shorts style" captions placed above the YouTube UI area.

function assTime(t) {
  t = Math.max(0, t);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60), cs = Math.floor((t % 1) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function assColor(hex) {
  const h = hex.replace('#', '');
  return `&H00${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}&`.toUpperCase();
}

const esc = (s) => s.replace(/[{}]/g, '').replace(/\\/g, '');

/** Group words into short chunks (max 3 words, break after punctuation). */
export function chunkWords(words, max = 3) {
  const chunks = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= max || /[.!?,;:]$/.test(w.w)) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

export function buildAss(timeline, opts) {
  const style = opts.style || timeline.captionStyle || 'yellow';
  const base = style === 'classic' ? buildAssClassic(timeline, opts)
    : style === 'explainer' ? buildAssExplainer(timeline, opts)
      : style === 'none' ? assHeader(opts.width, opts.height, '')
        : buildAssYellow(timeline, opts);
  const co = calloutEvents(timeline, opts);
  if (!co) return base;
  // one styles section: add the callout base style just before [Events]
  return base.replace(/\n\[Events\]/, `${co.style}\n\n[Events]`).replace(/\n*$/, '\n') + co.events;
}

function assHeader(width, height, styles) {
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
${styles}
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
}

/**
 * Explainer-channel captions: short white phrases (up to 5 words) along the
 * bottom, thin dark outline, so the big on-screen callouts stay the star.
 */
export function buildAssExplainer(timeline, { width, height, font = 'Fredoka' }) {
  const size = Math.round(height * 0.052);
  const outline = Math.max(2, Math.round(height * 0.004));
  const styles = `Style: Caption,${font},${size},&H00FFFFFF&,&H00FFFFFF&,&H00101010&,&H90000000&,-1,0,0,0,100,100,0,0,1,${outline},${Math.round(outline * 0.8)},2,${Math.round(width * 0.1)},${Math.round(width * 0.1)},${Math.round(height * 0.05)},1\n`;
  const events = [];
  for (const line of timeline.lines) {
    const chunks = chunkWords(line.words, 5);
    chunks.forEach((chunk, ci) => {
      const st = chunk[0].start;
      const en = ci < chunks.length - 1 ? chunks[ci + 1][0].start : line.end + 0.2;
      events.push(`Dialogue: 0,${assTime(st)},${assTime(en)},Caption,,0,0,0,,${esc(chunk.map((w) => w.w).join(' '))}`);
    });
  }
  return assHeader(width, height, styles) + events.join('\n') + '\n';
}

// ---- big on-screen callouts ("broken" + hand-drawn arrow) ----------------
// Each callout: { text, x, y (0-1 screen fractions, text centre), size (fraction of
// height), color, arrow: { from:[x,y], to:[x,y], bend } , t0, t1 }
function calloutEvents(timeline, { width, height, font = 'Fredoka' }) {
  const list = timeline.callouts || [];
  if (!list.length) return null;
  const out = [];
  for (const c of list) {
    const size = Math.round(height * (c.size || 0.15));
    const col = assColor(c.color || '#ffffff');
    const x = Math.round((c.x ?? 0.5) * width), y = Math.round((c.y ?? 0.2) * height);
    const bord = Math.max(2, Math.round(size * 0.035));
    const shad = Math.max(2, Math.round(size * 0.05));
    // pop in with a little overshoot, fade out
    const pop = `\\fscx60\\fscy60\\t(0,120,\\fscx108\\fscy108)\\t(120,200,\\fscx100\\fscy100)`;
    const head = `{\\an5\\pos(${x},${y})\\fn${font}\\fs${size}\\b1\\c${col}\\3c&H00141414&\\4c&H00000000&\\4a&H70&\\bord${bord}\\shad${shad}\\fad(40,180)${pop}${c.rotate ? `\\frz${c.rotate}` : ''}}`;
    out.push(`Dialogue: 5,${assTime(c.t0)},${assTime(c.t1)},Default,,0,0,0,,${head}${esc(c.text)}`);
    if (c.arrow) out.push(arrowEvent(c, width, height));
  }
  const style = `Style: Default,${font},48,&H00FFFFFF&,&H00FFFFFF&,&H00000000&,&H00000000&,-1,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1`;
  return { style, events: out.join('\n') + '\n' };
}

/** A tapered curved arrow drawn as one filled ASS vector shape. */
export function arrowPath(from, to, bend, thick) {
  const [x0, y0] = from, [x1, y1] = to;
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const cx = (x0 + x1) / 2 + nx * bend * len, cy = (y0 + y1) / 2 + ny * bend * len;
  const headLen = Math.min(len * 0.3, thick * 5.5);
  const N = 24;
  const pt = (t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  const tan = (t) => { const a = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), b = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy); const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
  // stop the shaft where the head starts
  let tEnd = 1;
  for (let i = N; i >= 0; i--) { const [px, py] = pt(i / N); if (Math.hypot(x1 - px, y1 - py) >= headLen * 0.8) { tEnd = i / N; break; } }
  const left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * tEnd;
    const [px, py] = pt(t), [tx, ty] = tan(t);
    const w = thick * (0.35 + 0.65 * Math.min(1, t * 3)) / 2;
    left.push([px - ty * w, py + tx * w]);
    right.push([px + ty * w, py - tx * w]);
  }
  const r = (v) => Math.round(v);
  const shaft = 'm ' + left.map(([a, b], i) => `${r(a)} ${r(b)}${i === 0 ? ' l' : ''}`).join(' ') + ' ' + right.reverse().map(([a, b]) => `${r(a)} ${r(b)}`).join(' ');
  const [bx, by] = pt(tEnd), [tx, ty] = tan(tEnd);
  const hw = thick * 1.9;
  const tip = [x1, y1];
  const h1 = [bx - ty * hw, by + tx * hw], h2 = [bx + ty * hw, by - tx * hw];
  const head = `m ${r(tip[0])} ${r(tip[1])} l ${r(h1[0])} ${r(h1[1])} ${r(h2[0])} ${r(h2[1])}`;
  return shaft + ' ' + head;
}

function arrowEvent(c, width, height) {
  const a = c.arrow;
  const from = [a.from[0] * width, a.from[1] * height];
  const to = [a.to[0] * width, a.to[1] * height];
  const thick = Math.max(6, Math.round(height * (a.thick || 0.011)));
  const col = assColor(a.color || c.color || '#ffffff');
  const delay = Math.round((a.delay ?? 0.12) * 1000);
  const bord = Math.max(1, Math.round(thick * 0.18));
  return `Dialogue: 4,${assTime(c.t0)},${assTime(c.t1)},Default,,0,0,0,,{\\an7\\pos(0,0)\\c${col}\\3c&H00141414&\\bord${bord}\\shad${Math.round(thick * 0.3)}\\4a&H80&\\alpha&HFF&\\t(${delay},${delay + 120},\\alpha&H00&)\\fad(0,180)\\p1}${arrowPath(from, to, a.bend ?? 0.25, thick)}{\\p0}`;
}

/**
 * Story-channel style (matches the reference videos' caption rules, not their
 * content): ONE word on screen at a time, exactly while it is spoken; heavy
 * rounded font, bright yellow, black outline + soft shadow, lower-middle.
 */
export function buildAssYellow(timeline, { width, height, font = 'Fredoka' }) {
  const size = Math.round(height * 0.09);
  const outline = Math.max(3, Math.round(height * 0.0075));
  const shadow = Math.max(2, Math.round(height * 0.006));
  const marginV = Math.round(height * 0.255);
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,${font},${size},&H002EFFF2&,&H002EFFF2&,&H00000000&,&H80000000&,-1,0,0,0,100,100,0,0,1,${outline},${shadow},2,${Math.round(width * 0.05)},${Math.round(width * 0.05)},${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const events = [];
  for (const line of timeline.lines) {
    line.words.forEach((w, i) => {
      const next = line.words[i + 1];
      const end = next ? next.start : Math.min(line.end + 0.25, w.end + 0.45);
      const word = esc(w.w.toLowerCase().replace(/[^\p{L}\p{N}'’-]/gu, '')) || esc(w.w);
      events.push(`Dialogue: 0,${assTime(w.start)},${assTime(Math.max(end, w.start + 0.08))},Caption,,0,0,0,,{\\fscx88\\fscy88\\t(0,80,\\fscx100\\fscy100)}${word}`);
    });
  }
  return header + events.join('\n') + '\n';
}

export function buildAssClassic(timeline, { width, height, font = 'Inter ExtraBold' }) {
  const size = Math.round(height * 0.052);
  const outline = Math.max(2, Math.round(height * 0.0055));
  const marginV = Math.round(height * 0.19);
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,${font},${size},&H00FFFFFF&,&H00FFFFFF&,&H00141414&,&H96000000&,-1,0,0,0,100,100,1,0,1,${outline},${Math.round(outline * 0.6)},2,${Math.round(width * 0.08)},${Math.round(width * 0.08)},${marginV},1
Style: Speaker,${font},${Math.round(size * 0.55)},&H00FFFFFF&,&H00FFFFFF&,&H00141414&,&H96000000&,-1,0,0,0,100,100,1,0,1,${Math.round(outline * 0.8)},0,2,10,10,${marginV + Math.round(size * 1.25)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const events = [];
  for (const line of timeline.lines) {
    const spec = timeline.characters[line.speaker];
    const hi = spec ? assColor(spec.accent) : assColor('#FFD60A');
    if (spec) events.push(`Dialogue: 1,${assTime(line.start)},${assTime(line.end + 0.15)},Speaker,,0,0,0,,{\\c${hi}}${esc(spec.name.toUpperCase())}`);
    const chunks = chunkWords(line.words);
    chunks.forEach((chunk, ci) => {
      const chunkEnd = ci < chunks.length - 1 ? chunks[ci + 1][0].start : line.end + 0.15;
      chunk.forEach((w, wi) => {
        const st = w.start;
        const en = wi < chunk.length - 1 ? chunk[wi + 1].start : chunkEnd;
        const text = chunk.map((x, xi) => {
          const word = esc(x.w.toUpperCase());
          return xi === wi ? `{\\c${hi}\\fscx112\\fscy112}${word}{\\c&H00FFFFFF&\\fscx100\\fscy100}` : word;
        }).join(' ');
        const pop = wi === 0 ? '{\\fad(60,0)}' : '';
        events.push(`Dialogue: 0,${assTime(st)},${assTime(en)},Caption,,0,0,0,,${pop}${text}`);
      });
    });
  }
  return header + events.join('\n') + '\n';
}
