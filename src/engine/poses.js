// Procedural animation library. Each action is a pure function
// (localTime, duration, params) -> pose, so any frame can be rendered
// independently and deterministically (important for cloud rendering).
import { clamp, smoothstep, easeOutBack } from './rng.js';

const sin = Math.sin, cos = Math.cos, PI = Math.PI;

export const BASE_POSE = {
  bodyY: 0, fall: 0, roll: 0, hipDrop: 0, lean: 0, twist: 0, sway: 0,
  headNod: 0, headTurn: 0, headTilt: 0, squash: 0, scarf: 0,
  armL: { raise: 10, fwd: 0, elbow: 10, elbowOut: 0 },
  armR: { raise: 10, fwd: 0, elbow: 10, elbowOut: 0 },
  legL: { fwd: 0, knee: 0, out: 3 },
  legR: { fwd: 0, knee: 0, out: 3 },
};

function pose(over = {}) {
  return {
    ...BASE_POSE, ...over,
    armL: { ...BASE_POSE.armL, ...(over.armL || {}) },
    armR: { ...BASE_POSE.armR, ...(over.armR || {}) },
    legL: { ...BASE_POSE.legL, ...(over.legL || {}) },
    legR: { ...BASE_POSE.legR, ...(over.legR || {}) },
  };
}

function breathe(t, amt = 1) {
  return { bodyY: sin(t * 2.2) * 0.012 * amt, sway: sin(t * 1.1) * 1.5 * amt, headTilt: sin(t * 0.9 + 1) * 2 * amt };
}

function walkCycle(t, speed = 1, amp = 1) {
  const f = t * 2 * PI * 1.7 * speed;
  const s = sin(f);
  return {
    bodyY: Math.abs(cos(f)) * 0.06 * amp,
    lean: 4 * amp,
    twist: s * 6 * amp,
    headNod: 2,
    scarf: s * 0.3,
    armL: { raise: 8, fwd: -s * 35 * amp, elbow: 20 + Math.max(0, -s) * 20 },
    armR: { raise: 8, fwd: s * 35 * amp, elbow: 20 + Math.max(0, s) * 20 },
    legL: { fwd: s * 30 * amp, knee: Math.max(0, -cos(f)) * 45 * amp + 5 },
    legR: { fwd: -s * 30 * amp, knee: Math.max(0, cos(f)) * 45 * amp + 5 },
  };
}

export const ACTIONS = {
  idle: (t) => pose({ ...breathe(t) }),

  talk: (t, d, p = {}) => {
    const g = sin(t * 3.1), g2 = sin(t * 2.3 + 1.3);
    const side = p.hand === 'L' ? 'L' : 'R';
    const gesture = { raise: 25 + g * 15, fwd: 35 + g2 * 20, elbow: 60 + g * 25 };
    return pose({
      ...breathe(t),
      headNod: sin(t * 5.3) * 4, headTilt: sin(t * 1.7) * 6,
      ['arm' + side]: gesture,
      ['arm' + (side === 'L' ? 'R' : 'L')]: { raise: 12, fwd: 5 + g2 * 5, elbow: 15 },
    });
  },

  walk: (t, d, p = {}) => pose(walkCycle(t, p.speed || 1, 1)),
  run: (t, d, p = {}) => {
    const w = walkCycle(t, 1.7 * (p.speed || 1), 1.5);
    return pose({ ...w, lean: 16, armL: { ...w.armL, elbow: 85 }, armR: { ...w.armR, elbow: 85 } });
  },
  sneak: (t) => {
    const w = walkCycle(t, 0.6, 0.6);
    return pose({ ...w, hipDrop: -0.12, lean: 18, headNod: -5,
      legL: { ...w.legL, knee: w.legL.knee + 35, fwd: w.legL.fwd + 15 },
      legR: { ...w.legR, knee: w.legR.knee + 35, fwd: w.legR.fwd + 15 },
      armL: { raise: 30, fwd: 50, elbow: 100 }, armR: { raise: 30, fwd: 50, elbow: 100 } });
  },

  jump: (t, d) => {
    const u = clamp(t / d, 0, 1);
    // crouch 0-0.2, air 0.2-0.8, land 0.8-1
    let bodyY = 0, crouch = 0;
    if (u < 0.2) crouch = smoothstep(u / 0.2);
    else if (u < 0.8) { const a = (u - 0.2) / 0.6; bodyY = 4 * a * (1 - a) * 1.1; crouch = 0; }
    else crouch = 1 - smoothstep((u - 0.8) / 0.2);
    const air = u > 0.2 && u < 0.8;
    return pose({
      bodyY, hipDrop: -crouch * 0.18, lean: crouch * 10,
      squash: (crouch * 0.12) - (air ? 0.05 : 0),
      armL: { raise: air ? 150 : 20 - crouch * 10, fwd: air ? 10 : -20 * crouch, elbow: 20 },
      armR: { raise: air ? 150 : 20 - crouch * 10, fwd: air ? 10 : -20 * crouch, elbow: 20 },
      legL: { fwd: crouch * 30 + (air ? 25 : 0), knee: crouch * 60 + (air ? 50 : 0) },
      legR: { fwd: crouch * 30 + (air ? 5 : 0), knee: crouch * 60 + (air ? 20 : 0) },
    });
  },

  wave: (t) => pose({
    ...breathe(t), headTilt: 8,
    armR: { raise: 140, fwd: 10, elbow: 30 + sin(t * 9) * 25, elbowOut: sin(t * 9) * 20 },
  }),

  cheer: (t) => {
    const b = Math.abs(sin(t * 6));
    return pose({
      bodyY: b * 0.18, squash: -b * 0.04, headNod: -10,
      armL: { raise: 155 + sin(t * 12) * 10, elbow: 15 }, armR: { raise: 155 + sin(t * 12 + 1) * 10, elbow: 15 },
      legL: { knee: (1 - b) * 20, fwd: (1 - b) * 10 }, legR: { knee: (1 - b) * 20, fwd: (1 - b) * 10 },
    });
  },

  point: (t, d, p = {}) => pose({
    ...breathe(t, 0.5), lean: -3, headNod: 0,
    armR: { raise: 15, fwd: 85 + sin(t * 4) * 3, elbow: 0 },
    armL: { raise: 15, fwd: 0, elbow: 70 },
  }),

  scared: (t) => {
    const shake = sin(t * 45) * 2.5;
    return pose({
      hipDrop: -0.08, lean: -8, sway: shake, headNod: 6, bodyY: Math.abs(sin(t * 30)) * 0.015,
      armL: { raise: 30, fwd: 70, elbow: 120 + shake }, armR: { raise: 30, fwd: 70, elbow: 120 - shake },
      legL: { knee: 25, fwd: 10, out: 10 }, legR: { knee: 25, fwd: 10, out: 10 },
    });
  },

  angry: (t) => {
    const stomp = Math.max(0, sin(t * 7));
    return pose({
      lean: 12, headNod: 8, bodyY: stomp * 0.04, sway: sin(t * 7) * 3,
      armL: { raise: 35, fwd: 10, elbow: 110 + sin(t * 14) * 10 }, armR: { raise: 35, fwd: 10, elbow: 110 + sin(t * 14 + 1) * 10 },
      legL: { fwd: stomp * 25, knee: stomp * 40 }, legR: {},
    });
  },

  laugh: (t) => {
    const b = sin(t * 14);
    return pose({
      lean: -14 + b * 4, bodyY: Math.abs(b) * 0.03, headNod: -14 + b * 6, headTilt: sin(t * 3) * 6,
      armL: { raise: 25, fwd: 40, elbow: 100 }, armR: { raise: 25, fwd: 40, elbow: 100 },
      legL: { knee: 8 }, legR: { knee: 8 },
    });
  },

  facepalm: (t, d) => {
    const u = smoothstep(clamp(t / 0.35, 0, 1));
    return pose({
      ...breathe(t, 0.4), headNod: 18 * u, lean: 6 * u,
      armR: { raise: 20, fwd: 40 + 75 * u, elbow: 30 + 120 * u },
    });
  },

  shrug: (t) => {
    const u = 0.5 + 0.5 * sin(t * 3);
    return pose({
      ...breathe(t, 0.5), headTilt: 12, bodyY: u * 0.03,
      armL: { raise: 50, fwd: 10, elbow: 100, elbowOut: 30 }, armR: { raise: 50, fwd: 10, elbow: 100, elbowOut: 30 },
    });
  },

  think: (t) => pose({
    ...breathe(t, 0.6), headTilt: 12, headNod: -4,
    armR: { raise: 15, fwd: 60, elbow: 140 },
    armL: { raise: 20, fwd: 45, elbow: 95 },
  }),

  bow: (t, d) => {
    const u = sin(clamp(t / d, 0, 1) * PI);
    return pose({ lean: 45 * u, headNod: 15 * u, armR: { raise: 10, fwd: 60 * u, elbow: 90 * u }, armL: { raise: 10, fwd: -30 * u } });
  },

  fall: (t, d) => {
    const u = clamp(t / 0.5, 0, 1);
    const f = easeOutBack(u);
    return pose({
      fall: -f * (PI / 2) * 0.98, bodyY: 0.05,
      armL: { raise: 120 * f, elbow: 30 }, armR: { raise: 120 * f, elbow: 30 },
      legL: { fwd: 40 * f, knee: 20 }, legR: { fwd: 10 * f, knee: 10 },
      headNod: -10 * f + sin(t * 3) * 3 * (u >= 1 ? 1 : 0),
    });
  },

  swordSwing: (t, d) => {
    // repeat a swing every 0.9s
    const c = (t % 0.9) / 0.9;
    let raise, fwd, elbow;
    if (c < 0.45) { const a = smoothstep(c / 0.45); raise = 20 + 130 * a; fwd = 20 + 40 * a; elbow = 40 * a; }
    else if (c < 0.62) { const a = smoothstep((c - 0.45) / 0.17); raise = 150 - 120 * a; fwd = 60 + 30 * a; elbow = 40 - 40 * a; }
    else { const a = smoothstep((c - 0.62) / 0.38); raise = 30 - 10 * a; fwd = 90 - 70 * a; elbow = 20 * a; }
    const lunge = c > 0.45 && c < 0.75 ? 1 : 0;
    return pose({
      lean: 6 + lunge * 10, twist: -10 + lunge * 20,
      armR: { raise, fwd, elbow }, armL: { raise: 30, fwd: -20, elbow: 40 },
      legL: { fwd: 25, knee: 20 }, legR: { fwd: -15, knee: 10 },
    });
  },

  cast: (t) => pose({
    ...breathe(t, 0.5), lean: -5, headNod: -6,
    armR: { raise: 60 + sin(t * 8) * 15, fwd: 70, elbow: 10 },
    armL: { raise: 80 + sin(t * 8 + 2) * 15, fwd: 40, elbow: 30 },
  }),

  sit: (t) => pose({
    ...breathe(t, 0.5), hipDrop: -0.45,
    legL: { fwd: 85, knee: 85 }, legR: { fwd: 85, knee: 85 },
    armL: { raise: 15, fwd: 35, elbow: 50 }, armR: { raise: 15, fwd: 35, elbow: 50 },
  }),

  dance: (t) => {
    const b = sin(t * 8);
    return pose({
      bodyY: Math.abs(b) * 0.08, sway: b * 10, headTilt: -b * 12, twist: sin(t * 4) * 15,
      armL: { raise: 90 + b * 50, fwd: 20, elbow: 60 }, armR: { raise: 90 - b * 50, fwd: 20, elbow: 60 },
      legL: { fwd: Math.max(0, b) * 30, knee: Math.max(0, b) * 50 }, legR: { fwd: Math.max(0, -b) * 30, knee: Math.max(0, -b) * 50 },
    });
  },

  // floating while laughing: legs dangle and kick, arms flap
  floatLaugh: (t) => {
    const b = sin(t * 14);
    return pose({
      lean: -10 + b * 4, headNod: -14 + b * 6, headTilt: sin(t * 3) * 6, bodyY: 0,
      armL: { raise: 60 + sin(t * 5) * 20, fwd: 30, elbow: 60 }, armR: { raise: 60 + sin(t * 5 + 2) * 20, fwd: 30, elbow: 60 },
      legL: { fwd: 15 + sin(t * 6) * 15, knee: 30 + sin(t * 6) * 15 }, legR: { fwd: 15 - sin(t * 6) * 15, knee: 30 - sin(t * 6) * 15 },
    });
  },
  // reaching straight up with one hand (grabbing a shoe overhead)
  reachUp: (t) => pose({
    ...breathe(t, 0.4), headNod: -25, lean: -4,
    armR: { raise: 172, fwd: 0, elbow: 0 }, armL: { raise: 40, fwd: 20, elbow: 40 },
    legR: { knee: 0 }, legL: { fwd: -10, knee: 10 },
  }),
  // tug-of-war: lean back, both arms up and forward
  pull: (t) => {
    const h = sin(t * 7) * 0.5 + 0.5;
    return pose({
      lean: -18 - h * 6, headNod: -20, hipDrop: -0.12, bodyY: 0,
      armL: { raise: 25, fwd: 140, elbow: 10 }, armR: { raise: 25, fwd: 140, elbow: 10 },
      legL: { fwd: 30, knee: 25 }, legR: { fwd: -15, knee: 20 },
    });
  },
  // face-first dive (into a punch bowl)
  dive: (t, d) => {
    const u = easeOutBack(clamp(t / 0.35, 0, 1));
    return pose({
      fall: u * (PI / 2) * 0.85, bodyY: 0.1,
      armL: { raise: 160 * u, elbow: 10 }, armR: { raise: 160 * u, elbow: 10 },
      legL: { fwd: -30 * u + sin(t * 18) * 15 * (t > 0.4 ? 1 : 0), knee: 40 }, legR: { fwd: -40 * u - sin(t * 18) * 15 * (t > 0.4 ? 1 : 0), knee: 30 },
    });
  },
  sitLaugh: (t) => {
    const b = sin(t * 14);
    return pose({
      hipDrop: -0.45, lean: -16 + b * 5, headNod: -16 + b * 6,
      legL: { fwd: 85 + b * 8, knee: 85 }, legR: { fwd: 85 - b * 8, knee: 85 },
      armL: { raise: 30, fwd: 45, elbow: 110 }, armR: { raise: 30, fwd: 45, elbow: 110 },
    });
  },

  dizzy: (t) => pose({
    sway: sin(t * 4) * 12, roll: sin(t * 4) * 0.08, headTilt: sin(t * 4 + 1) * 15, lean: cos(t * 3) * 6,
    armL: { raise: 40 + sin(t * 4) * 20, elbow: 20 }, armR: { raise: 40 - sin(t * 4) * 20, elbow: 20 },
    legL: { knee: 15, out: 8 }, legR: { knee: 15, out: 8 },
  }),
};

export function evalAction(name, t, d, params) {
  const fn = ACTIONS[name] || ACTIONS.idle;
  return fn(Math.max(0, t), d, params);
}

const NUM_KEYS = ['bodyY', 'fall', 'roll', 'hipDrop', 'lean', 'twist', 'sway', 'headNod', 'headTurn', 'headTilt', 'squash', 'scarf'];
const LIMB_KEYS = { arm: ['raise', 'fwd', 'elbow', 'elbowOut'], leg: ['fwd', 'knee', 'out'] };

export function blendPose(a, b, w) {
  if (w <= 0) return a;
  if (w >= 1) return b;
  const o = {};
  for (const k of NUM_KEYS) o[k] = (a[k] || 0) * (1 - w) + (b[k] || 0) * w;
  for (const side of ['L', 'R']) {
    for (const [limb, keys] of Object.entries(LIMB_KEYS)) {
      const key = limb + side;
      o[key] = {};
      for (const k of keys) o[key][k] = (a[key][k] ?? 0) * (1 - w) + (b[key][k] ?? 0) * w;
    }
  }
  return o;
}
