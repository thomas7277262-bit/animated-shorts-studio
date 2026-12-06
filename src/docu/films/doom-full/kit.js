// Shared kit for the full Doctor Doom documentary: cast presets, a generic camera rig,
// bright lighting helpers and a wrapper that reuses teaser scenes with new camera moves.
import * as THREE from 'three';
import { clamp, lerp, smooth, ease, rng, mat, mesh, G, makeSky, makeStars, makeParticles, glow, makeHuman, makeArmoredRuler, textTexture } from '../../lib.js';
import { stage, look, L3, shake, add3, auto, keyLight } from '../doom-teaser.js';

export { stage, look, L3, shake, add3, auto, keyLight };

// ---------------- cast ----------------
const BOY = { height: 1.3, headScale: 1.4, skin: '#d6a57a', hair: '#15100d', hairStyle: 'wavy', eyes: '#5b6169', shirt: '#e3d8c0', vest: '#6e2430', pants: '#5a4632', scarf: '#2f6b3a' };
const TEEN = { height: 1.62, headScale: 1.22, skin: '#d6a57a', hair: '#15100d', hairStyle: 'wavy', eyes: '#5b6169', shirt: '#e3d8c0', vest: '#6e2430', pants: '#4a3a2a', scarf: '#2f6b3a' };
const STUDENT = { height: 1.86, skin: '#d6a57a', hair: '#0f0c0b', hairStyle: 'slick', moustache: '#0f0c0b', eyes: '#5b6169', turtleneck: true, shirt: '#1f4d2b', vest: '#1f4d2b', pants: '#2a2a2e', coat: '#34373c', coatLen: 0.92, collar: '#2a2c30' };
const REED = { height: 1.9, build: 0.88, skin: '#e2b896', hair: '#5a3b22', hairStyle: 'short', eyes: '#5d7a99', shirt: '#2f4f86', vest: '#2f4f86', pants: '#3a3a42', coat: '#eeeeea', coatLen: 0.85, collar: '#e0e0dc' };
export const CAST = {
  boy: BOY, teen: TEEN, student: STUDENT, reed: REED,
  werner: { height: 1.82, skin: '#c99670', hair: '#2a2420', hairStyle: 'tied', beard: '#4a4440', eyes: '#5a3b22', shirt: '#d8ccb0', vest: '#3a2a20', pants: '#3a3024', coat: '#5b4129', collar: '#8a6a48' },
  cynthia: { height: 1.68, headScale: 1.12, skin: '#d4a07a', hair: '#120c0a', hairStyle: 'long', eyes: '#7d8590', dress: '#8a1626', vest: '#8a1626', shirt: '#8a1626', trim: '#c9a33a', shawl: '#2f6b3a', amulet: '#7dffa0', pants: '#8a1626' },
  boris: { height: 1.8, build: 1.15, skin: '#c48e66', hair: '#6a6a6a', hairStyle: 'short', beard: '#8a8a8a', moustache: '#8a8a8a', eyes: '#4a3a2a', shirt: '#c8b890', vest: '#5a3020', pants: '#3a3024', coat: '#4a5a3a' },
  monk: { height: 1.66, skin: '#c99566', hairStyle: 'bald', eyes: '#3a2a1a', robe: '#e07a1a', sash: '#9a1f1f', shirt: '#e07a1a', vest: '#e07a1a', pants: '#9a1f1f', sleeves: false },
  soldier: { height: 1.8, skin: '#d8a882', hair: '#3a2a1a', hairStyle: 'short', moustache: '#3a2a1a', eyes: '#3a3a3a', shirt: '#b8262a', vest: '#b8262a', pants: '#1f2a44', belt: '#f0e6d0', buckle: '#d8b040', collar: '#d8b040' },
  baron: { height: 1.85, build: 1.2, skin: '#e0b090', hair: '#1a1410', hairStyle: 'slick', moustache: '#1a1410', eyes: '#3a2a20', shirt: '#f0e8d8', vest: '#5a1a5a', pants: '#2a1a2a', coat: '#6a1f6a', coatLen: 0.9, collar: '#d8b040', belt: '#2a1a10', buckle: '#d8b040' },
  baroness: { height: 1.66, skin: '#ecc8a8', hair: '#a87838', hairStyle: 'long', eyes: '#4a6a8a', dress: '#e8e0f0', shirt: '#e8e0f0', vest: '#e8e0f0', pants: '#e8e0f0' },
  king: { height: 1.8, build: 1.3, skin: '#e8b898', hair: '#e8e0d0', hairStyle: 'short', beard: '#e8e0d0', eyes: '#3a3a5a', shirt: '#f0d070', vest: '#c02028', pants: '#4a1018', cloak: '#c02028', belt: '#3a2010', buckle: '#f0c040' },
  valeria: { height: 1.7, skin: '#f0c8a8', hair: '#d8a040', hairStyle: 'long', eyes: '#3a7a5a', dress: '#7a3ab8', shirt: '#7a3ab8', vest: '#7a3ab8', pants: '#7a3ab8', trim: '#e8d070' },
  strange: { height: 1.84, skin: '#e0b494', hair: '#2a2420', hairStyle: 'slick', moustache: '#2a2420', eyes: '#3a5a7a', shirt: '#1f3a8a', vest: '#1f3a8a', pants: '#1a2a5a', cloak: '#c4162a', collar: '#c4162a', belt: '#d8a030', buckle: '#f0c040', amulet: '#ffd25a' },
  sue: { height: 1.72, skin: '#f2cdb0', hair: '#f0d070', hairStyle: 'long', eyes: '#3a6aaa', shirt: '#1f5ad8', vest: '#1f5ad8', pants: '#1f5ad8', belt: '#101820', buckle: '#f4f4f4' },
  stretch: { height: 2.0, build: 0.8, skin: '#e2b896', hair: '#5a3b22', hairStyle: 'short', eyes: '#5d7a99', shirt: '#1f5ad8', vest: '#1f5ad8', pants: '#1f5ad8', belt: '#101820', buckle: '#f4f4f4' },
  rock: { height: 1.95, build: 1.9, headScale: 1.0, skin: '#e0782a', hairStyle: 'bald', eyes: '#3a5a9a', shirt: '#e0782a', vest: '#1f5ad8', pants: '#1f5ad8', sleeves: false },
  flame: { height: 1.8, skin: '#ffb050', hair: '#ffd050', hairStyle: 'short', eyes: '#ffffff', shirt: '#ff8a1a', vest: '#ff8a1a', pants: '#ff6a10' },
  townA: { height: 1.7, skin: '#e0b090', hair: '#5a3a1a', hairStyle: 'short', shirt: '#e8d8b0', vest: '#3a6ab8', pants: '#4a3a2a' },
  townB: { height: 1.62, skin: '#d8a882', hair: '#2a1a10', hairStyle: 'long', dress: '#e05a3a', shirt: '#e05a3a', vest: '#e05a3a', pants: '#e05a3a', shawl: '#f0c040' },
  townC: { height: 1.75, skin: '#c89070', hair: '#8a8a8a', hairStyle: 'short', beard: '#8a8a8a', shirt: '#f0f0e0', vest: '#2a8a5a', pants: '#3a3024', coat: '#6a4a2a' },
};
export function person(kind, extra = {}) {
  if (kind === 'doom') return makeArmoredRuler(extra);
  if (kind === 'godDoom') return makeArmoredRuler({ tunic: '#f0f0f4', hood: '#e8e8f0', cloak: '#f4f4f8', metal: '#d8b040', buckle: '#ffe080', ...extra });
  if (kind === 'ironDoom') return makeArmoredRuler({ tunic: '#2a2c30', hood: '#1d4a29', cloak: '#173f22', metal: '#b8c0c8', ...extra });
  const h = makeHuman({ ...CAST[kind], ...extra });
  if (kind === 'flame') { const g = glow('#ff8a2a', 3.2, 0.7); g.position.set(0, 1.0, 0); h.add(g); }
  if (kind === 'sue') h.traverse((o) => { if (o.material?.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.82; } });
  return h;
}

// ---------------- lighting ----------------
/** Bright, colourful three-point light rig with a coloured rim (the "bright 3D" look). */
export function brightRig(scene, { key = '#fff4e4', rim = '#7ac8ff', fill = '#ffc8e0', sky = '#cfe4ff', ground = '#6a5a50', target = [0, 1, 0], k = 1, size = 7 } = {}) {
  scene.add(new THREE.HemisphereLight(sky, ground, 0.85 * k));
  const kl = keyLight(key, 2.2 * k, [target[0] + 5, target[1] + 8, target[2] + 6], target, true, size); scene.add(kl, kl.target);
  const rl = new THREE.DirectionalLight(rim, 1.6 * k); rl.position.set(target[0] - 6, target[1] + 4, target[2] - 6); rl.target.position.set(...target); scene.add(rl, rl.target);
  const fl = new THREE.DirectionalLight(fill, 0.6 * k); fl.position.set(target[0] - 6, target[1] + 1, target[2] + 5); fl.target.position.set(...target); scene.add(fl, fl.target);
  return kl;
}

export function ground(scene, color, size = 200, y = 0, o = {}) {
  const m = mesh(G.plane(size, size), mat.std(color, { roughness: 0.9, ...o }), [0, y, 0], [-Math.PI / 2, 0, 0]);
  scene.add(m); return m;
}

export function cosmicBackdrop(scene, { seed = 3, colors = ['#6a2ad8', '#1aa8a0', '#2a5ae8', '#d83a9a'], stars = 2400, bright = 0.5 } = {}) {
  scene.background = new THREE.Color('#06061a');
  scene.add(makeStars(stars, 300, seed, 2.0));
  const r = rng(seed);
  for (let i = 0; i < 7; i++) { const g = glow(colors[i % colors.length], 120 + r() * 120, bright * (0.5 + r() * 0.5)); g.position.set((r() - 0.5) * 300, (r() - 0.3) * 160, -150 - r() * 80); scene.add(g); }
}

export function label(text, { w = 1024, h = 256, bg = 'rgba(0,0,0,0)', fg = '#ffffff', font = 'bold 120px serif' } = {}) {
  return textTexture([text], { w, h, bg, fg, font, scribble: 0 });
}

// ---------------- camera rig ----------------
/**
 * Generic camera moves around a target. kind:
 * push | pull | orbit | orbitL | crane | drop | track | low | close | drift | high
 */
export function camRig(camera, t, len, o) {
  const tg = o.target ?? [0, 1.5, 0];
  const d = o.dist ?? 6, h = o.h ?? 1.6, a = o.ang ?? 0;
  const k = ease(clamp(t / Math.max(len, 0.1)));
  const lin = clamp(t / Math.max(len, 0.1));
  const P = (ang, dist, hh) => [tg[0] + Math.sin(ang) * dist, hh, tg[2] + Math.cos(ang) * dist];
  let pos, tgt = tg;
  switch (o.kind ?? 'push') {
    case 'push': pos = P(a, lerp(d * 1.3, d * 0.82, k), h); break;
    case 'pull': pos = P(a, lerp(d * 0.8, d * 1.3, k), lerp(h, h * 1.15, k)); break;
    case 'orbit': pos = P(a + lerp(-0.45, 0.45, lin), d, h); break;
    case 'orbitL': pos = P(a + lerp(0.45, -0.45, lin), d, h); break;
    case 'crane': pos = P(a, d, lerp(h * 0.45, h * 1.7 + 1, k)); tgt = [tg[0], lerp(tg[1] + 0.4, tg[1], k), tg[2]]; break;
    case 'drop': pos = P(a, d * 1.1, lerp(h * 1.8 + 2, h, k)); break;
    case 'track': { const off = lerp(-d * 0.45, d * 0.45, lin); pos = [tg[0] + Math.sin(a) * d + Math.cos(a) * off, h, tg[2] + Math.cos(a) * d - Math.sin(a) * off]; tgt = [tg[0] + Math.cos(a) * off * 0.6, tg[1], tg[2] - Math.sin(a) * off * 0.6]; break; }
    case 'low': pos = P(a + lerp(-0.12, 0.12, lin), lerp(d, d * 0.85, k), Math.max(0.25, tg[1] * 0.25)); tgt = [tg[0], tg[1] + 0.25, tg[2]]; break;
    case 'close': pos = P(a + lerp(-0.08, 0.08, lin), lerp(d * 0.42, d * 0.36, k), tg[1] + 0.05); break;
    case 'high': pos = P(a + lerp(-0.2, 0.2, lin), d * 1.2, tg[1] + d * 0.9); break;
    default: pos = P(a + lerp(-0.06, 0.06, lin), d, h); // drift
  }
  const sh = o.shake ? shake(t, o.shake, o.seed ?? 1) : [0, 0, 0];
  look(camera, add3(pos, sh), tgt, o.roll ?? 0);
  if (o.fov) { camera.fov = o.fov; camera.updateProjectionMatrix(); }
}
const KINDS = ['push', 'orbit', 'crane', 'pull', 'orbitL', 'track', 'low', 'drift'];
export const pickKind = (seed) => KINDS[((seed % KINDS.length) + KINDS.length) % KINDS.length];

/**
 * Re-use a teaser shot builder with a new camera and a time offset into its own action.
 * cam: camRig options, or null to keep the shot's own camera. extra(scene, built) can add props.
 */
export function reuse(builder, { t0 = 0, speed = 1, cam = null, extra = null, bright = 1 } = {}) {
  return (ctx) => {
    const b = builder(ctx);
    if (bright) lift(b.scene, bright);
    const ex = extra ? extra(b.scene, b) : null;
    return {
      scene: b.scene, camera: b.camera,
      update(t, T) {
        b.update(t0 + t * speed, T);
        ex?.update?.(t);
        if (cam) camRig(b.camera, t, ctx.len, cam);
      },
    };
  };
}

/** Lift a dark teaser scene toward the brighter, more colourful look of the full film. */
export function lift(scene, k = 1) {
  scene.add(new THREE.HemisphereLight('#d8e8ff', '#7a6050', 0.75 * k));
  const amb = new THREE.AmbientLight('#ffffff', 0.18 * k); scene.add(amb);
  if (scene.background?.isColor) scene.background.lerp(new THREE.Color('#1a2448'), 0.35 * k);
  if (scene.fog) { scene.fog.color.lerp(new THREE.Color('#3a4a78'), 0.35 * k); scene.fog.far *= 1 + 0.4 * k; }
}

export { clamp, lerp, smooth, ease, rng, mat, mesh, G, makeSky, makeStars, makeParticles, glow, THREE };
