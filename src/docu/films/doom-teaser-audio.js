// Score and sound design cue sheet for the Doctor Doom teaser (times in seconds).
import * as C from '../../audio/cinematic.js';

export function buildSoundtrack(duration) {
  const music = C.stereo(duration), fx = C.stereo(duration);
  const P = (bus, clip, at, g = 1, pan = 0) => C.place(bus, clip, at, g, pan);
  // D minor world. midi: D2=38 A2=45 D3=50 F3=53 A3=57 Bb2=46 G2=43 C3=48 E3=52 C#3=49
  const chords = [
    [0.0, 8.9, [38, 50, 53, 57]],          // Dm – power of gods
    [8.75, 14.5, [46, 50, 53, 58]],        // Bb – childhood
    [14.3, 19.0, [43, 50, 55, 58]],        // Gm – the mother
    [18.85, 22.7, [45, 49, 52, 57]],       // A  – the father's death
    [22.5, 26.8, [38, 50, 53, 57, 62]],    // Dm – the vow
    [26.55, 30.9, [41, 48, 53, 57]],       // F  – genius
    [30.7, 39.1, [38, 50, 53, 56]],        // Dm(b5 colour) – rivalry tension
    [43.1, 49.1, [43, 50, 55, 58, 62]],    // Gm – Tibet
    [48.95, 52.2, [38, 50, 54, 57]],       // D major – the kingdom
    [52.0, 55.9, [46, 53, 58, 62]],        // Bb
    [55.76, 57.8, [45, 52, 57, 61]],       // A – villain or savior?
    [57.5, 63.5, [38, 50, 53, 57, 62]],    // Dm – finale
  ];
  chords.forEach(([a, b, m], i) => P(music, C.pad(m, b - a + 1.2, { attack: i === 0 ? 2 : 0.9, release: 1.4, cutoff: i >= 8 ? 2200 : 1300, seed: i + 1 }), a, 1));
  P(music, C.drone(26, 39.2, 0.13), 0); P(music, C.drone(26, 21, 0.13), 42.5);
  P(music, C.choir([62, 65, 69], 6.5, { gain: 0.035 }), 43.1);
  P(music, C.choir([62, 66, 69, 74], 4, { gain: 0.04, attack: 0.6 }), 48.95);
  P(music, C.choir([62, 65, 69, 74], 6, { gain: 0.045, attack: 0.3 }), 57.6);
  P(music, C.ostinato([50, 50, 53, 50, 56, 50, 53, 57], 8.3, 132, 0.06), 30.75, 1, -0.2);
  P(music, C.ostinato([62, 62, 65, 62], 8.3, 132, 0.035, 9), 32.8, 1, 0.3);
  P(music, C.ostinato([50, 53, 57, 62], 5.6, 140, 0.05), 52.0, 1, 0);
  // hits
  for (const [t, g] of [[0.05, 0.6], [5.92, 0.5], [9.92, 0.35], [22.88, 0.45], [49.2, 0.6], [52.16, 0.7], [53.12, 0.7], [54.08, 0.85], [57.68, 0.9], [60.24, 1.0]]) P(music, C.boom(g, 2.2, Math.round(t * 10)), t);
  for (const [t, g] of [[7.28, 0.9], [39.04, 1.0], [54.5, 0.7], [57.68, 0.9], [60.24, 1.0]]) P(music, C.braam([26, 33, 38], 3.2, 0.24), t, g);
  P(music, C.riser(2.3, 0.22), 36.74); P(music, C.riser(1.0, 0.2, 7), 56.68); P(music, C.riser(1.3, 0.16, 8), 51.0);

  // ---- sound design ----
  P(fx, C.whoosh(2.5, 0.25, 1), 0.0, 1, -0.4); P(fx, C.whoosh(2.0, 0.22, 3), 2.6, 1, 0.4);
  P(fx, C.tone(1760, 2.5, 0.015), 0.4, 1, 0.3); P(fx, C.tone(2349, 2.5, 0.012), 2.8, 1, -0.3);
  P(fx, C.cartoonSfx('thunder'), 7.28, 0.9); P(fx, C.cartoonSfx('rumble'), 7.4, 0.6);
  P(fx, C.crackle(5.8, 0.10, 25, 3), 8.75, 1, 0.2); P(fx, C.ambience('night', 5.8), 8.75, 0.6);
  P(fx, C.cartoonSfx('magic'), 14.5, 0.5, -0.2); P(fx, C.whoosh(2.0, 0.2, 5), 14.3, 1, 0.3);
  P(fx, C.cartoonSfx('rumble'), 16.2, 0.8); P(fx, C.boom(0.4, 2.5, 4), 17.44);
  P(fx, C.ambience('wind', 8.2, C.SR, 5), 18.6, 0.9); P(fx, C.hiss(7.5, 0.04, 2), 18.85, 1, 0.2);
  for (let t = 26.9; t < 30.6; t += 0.55) { P(fx, C.zap(0.18, 0.08, Math.round(t * 100)), t, 1, 0.15); }
  for (let t = 26.6; t < 30.6; t += 0.5) P(fx, C.tone(3200, 0.03, 0.03), t, 1, -0.5);
  P(fx, C.hum(8.0, 0.035, 60), 30.7, 1); for (let t = 31.0; t < 38.5; t += 0.7 + (t * 37 % 1) * 0.6) P(fx, C.zap(0.22, 0.09, Math.round(t * 50)), t, 1, 0.5);
  P(fx, C.hum(0.45, 0.07, 120), 38.65);
  P(fx, C.boom(1.0, 3.5, 39), 39.04); P(fx, C.cartoonSfx('crash'), 39.06, 0.9); P(fx, C.whoosh(1.2, 0.35, 8, false), 39.04, 1, 0.3);
  P(fx, C.tone(3900, 3.2, 0.018), 39.6); P(fx, C.crackle(3.6, 0.07, 20, 5), 39.5, 1, -0.3);
  P(fx, C.crackle(6.0, 0.10, 30, 9), 43.1, 1, -0.4); P(fx, C.ambience('wind', 6.0, C.SR, 8), 43.1, 0.4);
  P(fx, C.clang(0.12, 760), 43.6, 1, -0.5); P(fx, C.clang(0.10, 790), 44.5, 1, -0.5);
  P(fx, C.hiss(2.2, 0.22, 4), 47.15, 1, 0.1); P(fx, C.boom(0.35, 1.5, 47), 47.2);
  P(fx, C.ambience('wind', 3.2, C.SR, 11), 48.95, 0.6); P(fx, C.cartoonSfx('thunder'), 50.64, 0.4);
  for (let t = 49.3; t < 51.9; t += 0.52) P(fx, C.cartoonSfx('stomp'), t, 0.12);
  P(fx, C.tone(1320, 0.4, 0.04), 52.16, 1, -0.3); P(fx, C.tone(1980, 0.4, 0.03), 52.3, 1, 0.3);
  P(fx, C.cartoonSfx('magic'), 53.12, 0.55); P(fx, C.whoosh(0.9, 0.25, 12), 53.1);
  P(fx, C.riser(0.45, 0.18, 13), 54.08); P(fx, C.boom(0.6, 2, 54), 54.55); P(fx, C.whoosh(1.0, 0.4, 14, false), 54.55);
  P(fx, C.whoosh(1.4, 0.25, 15), 59.0); P(fx, C.cartoonSfx('rumble'), 60.24, 0.5);
  return { music, fx };
}
