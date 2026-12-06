// Cinematic score + sound design toolkit for documentaries.
// Pure maths, royalty-free. Stereo buffers are { L: Float32Array, R: Float32Array }.
import { sfx as cartoonSfx, ambience } from './synth.js';

export const SR = 48000;
const TAU = Math.PI * 2;
export const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

function rnd(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; }; }

export function stereo(sec) { const n = Math.ceil(sec * SR); return { L: new Float32Array(n), R: new Float32Array(n) }; }
/** Add a mono or stereo clip into a stereo bus at time `at` (s) with gain and pan (-1..1). */
export function place(bus, clip, at, gain = 1, pan = 0) {
  const s0 = Math.floor(at * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, gr = gain * Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
  const L = clip.L || clip, R = clip.R || clip;
  for (let i = 0; i < L.length; i++) { const j = s0 + i; if (j < 0 || j >= bus.L.length) continue; bus.L[j] += L[i] * gl; bus.R[j] += R[i] * gr; }
}
function onePole(x, cutoffHz) { const a = 1 - Math.exp(-TAU * cutoffHz / SR); let y = 0; for (let i = 0; i < x.length; i++) { y += (x[i] - y) * a; x[i] = y; } return x; }

/** Warm string-like pad: detuned saws, lowpassed, slow attack/release. */
export function pad(midis, sec, { attack = 1.2, release = 1.5, cutoff = 1400, gain = 0.06, seed = 1, vibrato = 0.003 } = {}) {
  const n = Math.ceil(sec * SR), L = new Float32Array(n), R = new Float32Array(n);
  const r = rnd(seed);
  for (const m of midis) {
    const f = hz(m);
    for (const [det, side] of [[-0.006, 0], [0.0, 1], [0.007, 2], [0.0035, 0], [-0.004, 1]]) {
      let ph = (r() + 1) * 0.5; const vr = 4.5 + r();
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        ph += f * (1 + det + Math.sin(TAU * vr * t) * vibrato) / SR; ph -= Math.floor(ph);
        const v = (2 * ph - 1) * gain;
        if (side === 0) L[i] += v; else if (side === 1) R[i] += v; else { L[i] += v * 0.7; R[i] += v * 0.7; }
      }
    }
  }
  onePole(L, cutoff); onePole(L, cutoff * 1.4); onePole(R, cutoff); onePole(R, cutoff * 1.4);
  for (let i = 0; i < n; i++) { const t = i / SR; const e = Math.min(1, t / attack) * Math.min(1, (sec - t) / release); L[i] *= e; R[i] *= e; }
  return { L, R };
}

/** Choir-ish "aah": harmonic stack with a vowel-like formant emphasis. */
export function choir(midis, sec, { gain = 0.05, attack = 1.5 } = {}) {
  const n = Math.ceil(sec * SR), L = new Float32Array(n), R = new Float32Array(n);
  const formants = [[730, 1], [1090, 0.5], [2440, 0.25]];
  midis.forEach((m, k) => {
    const f = hz(m);
    for (let h = 1; h <= 18; h++) {
      const fh = f * h; let amp = 0;
      for (const [ff, a] of formants) amp += a * Math.exp(-Math.pow((fh - ff) / 180, 2));
      amp = (amp + 0.05 / h) * gain;
      if (amp < 1e-4) continue;
      const pan = ((k + h) % 3 - 1) * 0.4;
      for (let i = 0; i < n; i++) { const t = i / SR; const v = Math.sin(TAU * fh * t * (1 + Math.sin(TAU * 5.2 * t + k) * 0.004)) * amp; L[i] += v * (1 - pan); R[i] += v * (1 + pan); }
    }
  });
  for (let i = 0; i < n; i++) { const t = i / SR; const e = Math.min(1, t / attack) * Math.min(1, (sec - t) / 1.5); L[i] *= e; R[i] *= e; }
  return { L, R };
}

/** Sub drone with slow movement. */
export function drone(midi, sec, gain = 0.12) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n);
  const f = hz(midi);
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 2.003 * t) + 0.15 * Math.sin(TAU * f * 3.01 * t)) * gain * (0.8 + 0.2 * Math.sin(t * 0.6)) * Math.min(1, t / 2, (sec - t) / 2); }
  return out;
}

/** Trailer "braam": stacked brassy saws with a closing filter. */
export function braam(midis = [26, 33, 38], sec = 3, gain = 0.22) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n);
  const r = rnd(9);
  for (const m of midis) for (const det of [-0.01, 0, 0.012]) {
    const f = hz(m) * (1 + det); let ph = (r() + 1) / 2;
    for (let i = 0; i < n; i++) { ph += f / SR; ph -= Math.floor(ph); out[i] += (2 * ph - 1) * gain / 3; }
  }
  let y = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; const fc = 200 + 2600 * Math.exp(-t * 2.2); const a = 1 - Math.exp(-TAU * fc / SR); y += (out[i] - y) * a; out[i] = Math.tanh(y * 2.2) * Math.min(1, t / 0.02) * Math.exp(-t * 1.1); }
  return out;
}

/** Big cinematic drum/boom hit. */
export function boom(gain = 0.8, decay = 2.0, seed = 1) {
  const n = Math.ceil(decay * SR), out = new Float32Array(n), r = rnd(seed);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; ph += (38 + 90 * Math.exp(-t * 18)) / SR;
    lp += (r() - lp) * 0.08;
    out[i] = (Math.sin(TAU * ph) * Math.exp(-t * 2.6 / decay * 2) + lp * 1.2 * Math.exp(-t * 9)) * gain;
  }
  return out;
}

/** Noise riser that ends exactly at its length. */
export function riser(sec = 2, gain = 0.25, seed = 4) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n), r = rnd(seed);
  let y = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, k = t / sec;
    const a = 1 - Math.exp(-TAU * (300 + 6000 * k * k) / SR); y += (r() - y) * a;
    ph += (120 + 900 * k * k) / SR;
    out[i] = (y * 0.8 + Math.sin(TAU * ph) * 0.3) * gain * k * k;
  }
  return out;
}

export function whoosh(sec = 1.2, gain = 0.4, seed = 2, up = true) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n), r = rnd(seed);
  let y = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, k = t / sec; const e = Math.sin(Math.PI * Math.pow(up ? k : 1 - k, 0.7));
    const fc = up ? 300 + 3000 * k : 3300 - 3000 * k; const a = 1 - Math.exp(-TAU * fc / SR);
    y += (r() - y) * a; y2 += (y - y2) * a; out[i] = (y - y2) * e * gain * 3;
  }
  return out;
}

export function hiss(sec = 1.5, gain = 0.3, seed = 6) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n), r = rnd(seed); let prev = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; const v = r(); out[i] = (v - prev) * gain * Math.min(1, t / 0.05) * Math.exp(-t * 1.6 / sec * 2); prev = v; }
  return out;
}

export function crackle(sec, gain = 0.3, density = 30, seed = 8) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n), r = rnd(seed); let lp = 0;
  for (let i = 0; i < n; i++) { lp += (r() - lp) * 0.03; out[i] = lp * gain * 0.8; }
  for (let k = 0; k < sec * density; k++) {
    const s0 = Math.floor((r() + 1) / 2 * n), amp = (0.3 + (r() + 1) / 2) * gain, len = 40 + Math.floor((r() + 1) * 120);
    for (let i = 0; i < len && s0 + i < n; i++) out[s0 + i] += r() * amp * Math.exp(-i / (len / 4));
  }
  return out;
}

export function hum(sec, gain = 0.06, f = 60) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 2 * t) + 0.3 * Math.sin(TAU * f * 3 * t)) * gain * Math.min(1, t / 0.5, (sec - t) / 0.5); }
  return out;
}

export function zap(sec = 0.25, gain = 0.25, seed = 3) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n), r = rnd(seed);
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = Math.sign(Math.sin(TAU * (900 + r() * 2500) * t)) * (r() > 0.2 ? 1 : 0) * gain * Math.exp(-t * 14); }
  return out;
}

export function clang(gain = 0.3, f = 820) {
  const n = Math.ceil(1.8 * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = (Math.sin(TAU * f * t) + 0.6 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 3) + 0.4 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 6)) * gain * Math.exp(-t * 2.2); }
  return out;
}

export function tone(f, sec, gain = 0.05) {
  const n = Math.ceil(sec * SR), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = Math.sin(TAU * f * t) * gain * Math.min(1, t / 0.05) * Math.max(0, 1 - t / sec); }
  return out;
}

/** Ostinato of short string stabs (tension pulse). */
export function ostinato(midis, sec, bpm = 120, gain = 0.07, seed = 5) {
  const out = new Float32Array(Math.ceil(sec * SR));
  const step = 60 / bpm / 2; let k = 0;
  for (let t = 0; t < sec; t += step, k++) {
    const m = midis[k % midis.length]; const f = hz(m); const len = Math.floor(step * 0.9 * SR); const s0 = Math.floor(t * SR);
    let ph = 0, y = 0;
    for (let i = 0; i < len && s0 + i < out.length; i++) { ph += f / SR; ph -= Math.floor(ph); y += ((2 * ph - 1) - y) * 0.15; out[s0 + i] += y * gain * Math.exp(-i / (SR * 0.06)) * (k % 4 === 0 ? 1.3 : 1); }
  }
  return out;
}

export { cartoonSfx, ambience, onePole };
