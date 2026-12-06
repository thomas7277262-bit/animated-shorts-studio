// Align docu/doom-full/segments.json to the narration chunks (raw/n0..n2.mp3) via silence
// detection, then assemble narration.wav: slowed slightly, with breathing room between
// sentences and longer pauses at chapter breaks. Writes timing.json (segment start/end in film time).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const D = 'docu/doom-full';
const segs = JSON.parse(fs.readFileSync(`${D}/segments.json`, 'utf8'));
const CHUNKS = [[0, 22], [23, 42], [43, segs.length - 1]];
const TEMPO = Number(process.env.TEMPO || 0.92);
const LEAD = 2.2, GAP = 0.35, CH_GAP = 3.6, TAIL = 9.0;
const SR = 48000;

function silList(file) {
  const r = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i ${file} -af silencedetect=n=-38dB:d=0.2 -f null - 2>&1`]).toString();
  const S = []; let s0 = null;
  for (const l of r.split('\n')) {
    const a = l.match(/silence_start: ([\d.]+)/); if (a) s0 = +a[1];
    const b = l.match(/silence_end: ([\d.]+)/); if (b && s0 != null) { S.push([s0, +b[1]]); s0 = null; }
  }
  const dur = +r.match(/Duration: (\d+):(\d+):([\d.]+)/).slice(1).reduce((a, v, i) => a + v * [3600, 60, 1][i], 0);
  return { S, dur };
}

const pieces = []; // {file, from, to, seg}
for (let c = 0; c < CHUNKS.length; c++) {
  const file = `${D}/raw/n${c}.mp3`;
  if (!fs.existsSync(file)) { console.error('missing', file); process.exit(1); }
  const { S, dur } = silList(file);
  const [a, b] = CHUNKS[c];
  const ids = []; for (let i = a; i <= b; i++) ids.push(i);
  const lead = S.length && S[0][0] < 0.05 ? S[0][1] : 0;
  const tailS = S.length && S.at(-1)[1] > dur - 0.05 ? S.at(-1)[0] : dur;
  const inner = S.filter((s) => s[0] > lead + 0.1 && s[1] < tailS - 0.1);
  // predicted spoken length of each segment: letters plus pauses for internal punctuation
  const weight = (txt) => txt.replace(/[^A-Za-z0-9]/g, '').length + (txt.match(/[.:!?]/g) || []).length * 6 + (txt.match(/[,;]/g) || []).length * 2.5;
  const w = ids.map((i) => weight(segs[i].t));
  const B = ids.length - 1;
  // candidate cut points: inner silences; boundaries 0 and B+1 fixed at lead / tail
  const cand = inner.map((x) => ({ s: x, m: (x[0] + x[1]) / 2, len: x[1] - x[0] }));
  const N = cand.length;
  const rate = (w.reduce((a, b) => a + b, 0)) / (tailS - lead - B * 0.45); // weight units per second of speech
  const segCost = (t0, t1, k) => { const d = t1 - t0, p = w[k] / rate + 0.45; return ((d - p) / Math.max(p, 2)) ** 2 * 10; };
  const INF = 1e18;
  const dp = Array.from({ length: B }, () => new Float64Array(N).fill(INF)); const bk = Array.from({ length: B }, () => new Int32Array(N).fill(-1));
  const bonus = (j) => -Math.min(cand[j].len, 0.9) * 1.2;
  for (let j = 0; j < N; j++) dp[0][j] = segCost(lead, cand[j].m, 0) + bonus(j);
  for (let i = 1; i < B; i++) for (let j = i; j < N; j++) {
    let best = INF, bj = -1;
    for (let q = 0; q < j; q++) { if (dp[i - 1][q] >= INF) continue; const v = dp[i - 1][q] + segCost(cand[q].m, cand[j].m, i); if (v < best) { best = v; bj = q; } }
    if (bj >= 0) { dp[i][j] = best + bonus(j); bk[i][j] = bj; }
  }
  let j = -1, bestEnd = INF; for (let q = 0; q < N; q++) { if (dp[B - 1][q] >= INF) continue; const v = dp[B - 1][q] + segCost(cand[q].m, tailS, B); if (v < bestEnd) { bestEnd = v; j = q; } }
  const pick = new Array(B); for (let i = B - 1; i >= 0; i--) { pick[i] = j; j = bk[i][j]; }
  const cuts = [lead, ...pick.map((p) => inner[p]), tailS];
  for (let k = 0; k < ids.length; k++) {
    const from = k === 0 ? Math.max(0, lead - 0.05) : cuts[k][0] + 0.02;
    const to = k === ids.length - 1 ? Math.min(dur, tailS + 0.05) : cuts[k + 1][0] + 0.06;
    const startVoice = k === 0 ? lead : cuts[k][1];
    pieces.push({ file, from: Math.min(from, startVoice - 0.04), to, seg: ids[k], err: (cand[pick[k - 1]]?.len ?? 0).toFixed(2) });
  }
  console.log(`chunk ${c}: dur ${dur.toFixed(1)} silences ${S.length} boundaries ${B}`);
}

// assemble
fs.mkdirSync(`${D}/tmp`, { recursive: true });
const timing = []; let t = LEAD; const list = [];
const silence = (sec, name) => { execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', `anullsrc=r=${SR}:cl=mono`, '-t', sec.toFixed(3), `${D}/tmp/${name}.wav`]); list.push(`file '${name}.wav'`); };
silence(LEAD, 'lead');
pieces.forEach((p, i) => {
  const s = segs[p.seg];
  if (s.ch && i > 0) { silence(CH_GAP, `gap${i}`); t += CH_GAP; }
  const out = `${D}/tmp/p${i}.wav`;
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', p.from.toFixed(3), '-to', p.to.toFixed(3), '-i', p.file, '-af', `atempo=${TEMPO},aresample=${SR}`, '-ac', '1', out]);
  const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString();
  list.push(`file 'p${i}.wav'`);
  timing.push({ seg: p.seg, start: +t.toFixed(3), end: +(t + d).toFixed(3), err: p.err });
  t += d;
  if (i < pieces.length - 1 && !segs[pieces[i + 1].seg].ch) { silence(GAP, `g${i}`); t += GAP; }
});
silence(TAIL, 'tail'); t += TAIL;
fs.writeFileSync(`${D}/tmp/list.txt`, list.join('\n'));
execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${D}/tmp/list.txt`, '-c:a', 'pcm_s16le', `${D}/narration.wav`]);
fs.writeFileSync(`${D}/timing.json`, JSON.stringify({ duration: +t.toFixed(3), segments: timing }, null, 1));
console.log('total', t.toFixed(1), 's =', (t / 60).toFixed(2), 'min');
console.log(timing.map((x) => `${x.seg}:${x.start.toFixed(1)}-${x.end.toFixed(1)} e${x.err}`).join('  '));
