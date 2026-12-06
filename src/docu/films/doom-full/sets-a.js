// Sets for the full documentary, part A: origins (Latveria, childhood, America, the mask).
// Each set is (ctx, variant, seed) → { scene, camera, update(tLocal) }.
import {
  THREE, clamp, lerp, smooth, ease, rng, mat, mesh, G, makeSky, makeParticles, glow,
  stage, look, L3, auto, keyLight, camRig, pickKind, reuse, lift, brightRig, ground, person, label, cosmicBackdrop,
} from './kit.js';
import { textTexture, stoneTexture, woodTexture, runeTexture, smokeTexture, makeFire } from '../../lib.js';
import * as TZ from '../doom-teaser.js';

const walkPose = (t, sp = 1, amt = 0.55) => {
  const s = Math.sin(t * 5.5 * sp) * amt;
  return { legL: [s, 0, 0.04], legR: [-s, 0, -0.04], kneeL: Math.max(0, -s) * 1.1 + 0.1, kneeR: Math.max(0, s) * 1.1 + 0.1, armL: [-s * 0.7, 0, 0.12], armR: [s * 0.7, 0, -0.12], elbowL: -0.3, elbowR: -0.3, hipY: -Math.abs(Math.cos(t * 5.5 * sp)) * 0.03 };
};
export { walkPose };

// ---------- reused teaser scenes with new cameras ----------
export const S = {};

S.cosmos = (ctx, v, seed) => reuse(TZ.shotCosmos, {
  t0: v === 'sun' ? 2.5 : 0.5 + (seed % 3) * 0.8,
  cam: { wide: { kind: 'pull', target: [0, 1.6, 0], dist: 9, h: 2.2 }, push: { kind: 'push', target: [0, 1.7, 0], dist: 5, h: 1.8 }, sun: { kind: 'orbit', target: [0, 2.0, 0], dist: 7, h: 1.2 } }[v] || { kind: pickKind(seed), target: [0, 1.6, 0], dist: 7, h: 1.8 },
  extra: v === 'sun' ? (scene) => { const s = glow('#ffd27a', 26, 0.9); s.position.set(-9, 6, -30); scene.add(s); const l = new THREE.PointLight('#ffd27a', 60, 80, 1); l.position.set(-9, 6, -20); scene.add(l); return null; } : null,
})(ctx);

S.throne = (ctx, v, seed) => reuse(TZ.shotThrone, {
  t0: v === 'eyes' ? 1.9 : 0.4,
  cam: { push: { kind: 'push', target: [0, 2.2, -8.9], dist: 8, h: 2.0 }, eyes: { kind: 'close', target: [0, 2.3, -8.85], dist: 4, h: 2.3 }, sit: { kind: 'orbit', target: [0, 1.9, -8.9], dist: 6.5, h: 1.8 }, god: { kind: 'crane', target: [0, 2.0, -8.9], dist: 7, h: 2.2 } }[v] || { kind: pickKind(seed), target: [0, 2.1, -8.9], dist: 7, h: 2 },
  extra: v === 'god' ? (scene) => { const g = glow('#ffe08a', 7, 0.8); g.position.set(0, 3, -10.5); scene.add(g); const l = new THREE.PointLight('#ffd060', 30, 20, 1.2); l.position.set(0, 4, -7); scene.add(l); return null; } : null,
})(ctx);

S.camp = (ctx, v, seed) => reuse(TZ.shotCamp, {
  t0: v === 'boy' ? 4.2 : 1,
  cam: { wide: { kind: 'pull', target: [0, 1.2, -2], dist: 10, h: 3.2, ang: 0.4 }, fire: { kind: 'orbit', target: [-0.6, 0.8, 0.2], dist: 4, h: 1.4, ang: 0.9 }, boy: { kind: 'push', target: [-1.25, 0.95, 0.5], dist: 3, h: 1.1, ang: 1.1 } }[v] || { kind: pickKind(seed), target: [0, 1, -1], dist: 7, h: 2, ang: 0.5 },
})(ctx);

S.mother = (ctx, v, seed) => reuse(TZ.shotMother, {
  t0: { spell: 0.3, candles: 0.0, blast: 3.0 }[v] ?? 0.5,
  speed: v === 'blast' ? 1.6 : 1,
  cam: { spell: { kind: 'push', target: [0, 1.9, 0], dist: 4.6, h: 1.4, ang: 0.15 }, candles: { kind: 'orbit', target: [0, 2.0, 0], dist: 3.6, h: 2.4, ang: -0.3 }, blast: { kind: 'pull', target: [0, 2.1, -0.5], dist: 4.4, h: 1.5, shake: 0.05 } }[v] || { kind: pickKind(seed), target: [0, 2, 0], dist: 4.5, h: 1.6 },
  extra: v === 'blast' ? (scene) => { const g = glow('#8affb0', 0.1); g.position.set(0, 2.2, 0.3); scene.add(g); const l = new THREE.PointLight('#6aff9a', 0, 14, 1.2); l.position.set(0, 2.4, 1); scene.add(l); return { update(t) { const p = smooth(0.4, 1.4, t); g.scale.setScalar(p * 9); l.intensity = p * 60; } }; } : null,
})(ctx);

S.mephisto = (ctx, v) => reuse(TZ.shotMother, {
  t0: v === 'deal' ? 2.9 : 1.6, speed: 0.8,
  cam: v === 'deal' ? { kind: 'orbit', target: [0, 2.6, -1.6], dist: 5.5, h: 1.6, ang: -0.3 } : { kind: 'low', target: [0, 2.8, -2.4], dist: 6, h: 0.6 },
})(ctx);

S.blizzard = (ctx, v, seed) => reuse(TZ.shotBlizzard, {
  t0: v === 'close' ? 1.4 : 0,
  cam: { walk: { kind: 'track', target: [0, 0.9, 0.2], dist: 4.5, h: 1.3, ang: 1.2 }, wide: { kind: 'high', target: [0, 0.6, 0], dist: 9, h: 4 }, close: { kind: 'push', target: [0, 1.0, 0.25], dist: 2.8, h: 1.1, ang: 1.0 } }[v] || { kind: pickKind(seed), target: [0, 0.9, 0.2], dist: 4, h: 1.3, ang: 1 },
})(ctx);

S.grave = (ctx, v, seed) => reuse(TZ.shotVow, {
  t0: 0.2,
  cam: { snow: { kind: 'push', target: [0.6, 0.8, -1.2], dist: 3.2, h: 1.0, ang: -0.3 }, boy: { kind: 'orbit', target: [0.2, 1.0, -0.4], dist: 4.2, h: 1.3, ang: 0.4 } }[v] || { kind: pickKind(seed), target: [0.3, 1, -0.5], dist: 4, h: 1.3 },
})(ctx);

S.vow = (ctx, v, seed) => reuse(TZ.shotVow, {
  t0: 1.2,
  cam: { close: { kind: 'push', target: [0, 1.15, 0], dist: 2.6, h: 1.15, ang: 0.3 }, wide: { kind: 'crane', target: [0.3, 1.0, -0.4], dist: 5, h: 1.6, ang: 0.2 }, rage: { kind: 'close', target: [0, 1.2, 0], dist: 3, ang: 0.2 } }[v] || { kind: pickKind(seed), target: [0, 1.1, 0], dist: 3.5, h: 1.2 },
})(ctx);

S.workshop = (ctx, v, seed) => reuse(TZ.shotWorkshop, {
  t0: 0.5,
  cam: { gears: { kind: 'track', target: [-2.6, 2.6, -5.2], dist: 2.4, h: 2.6 }, wide: { kind: 'pull', target: [0.1, 1.2, -1.2], dist: 4.4, h: 1.7, ang: 0.5 }, close: { kind: 'push', target: [0.1, 1.45, -1.4], dist: 2.2, h: 1.5, ang: 0.15 } }[v] || { kind: pickKind(seed), target: [0.1, 1.3, -1.2], dist: 3.6, h: 1.6, ang: 0.3 },
})(ctx);

S.lab = (ctx, v, seed) => reuse(TZ.shotLab, {
  t0: { wide: 0.5, machine: 1, portal: 1.5, reed: 3.6, board: 4.4, refuse: 6.0 }[v] ?? 1,
  cam: { wide: { kind: 'pull', target: [0.6, 1.6, -2], dist: 6.5, h: 2.2, ang: 0.2 }, machine: { kind: 'orbit', target: [2.4, 1.9, -5.2], dist: 4.2, h: 1.8 }, portal: { kind: 'push', target: [2.4, 2.0, -5.2], dist: 3.2, h: 2.0 }, reed: { kind: 'close', target: [-1.05, 1.7, 0.1], dist: 4.5, ang: 1.2 }, board: { kind: 'track', target: [-2.5, 2.4, -8.9], dist: 3.0, h: 2.3 }, refuse: { kind: 'push', target: [1.05, 1.68, 0.1], dist: 3, h: 1.7, ang: -0.9 } }[v] || { kind: pickKind(seed), target: [0, 1.6, -1], dist: 5, h: 1.9 },
})(ctx);

S.boom = (ctx, v) => reuse(TZ.shotExplosion, {
  t0: v === 'aftermath' ? 2.8 : 0, speed: v === 'aftermath' ? 0.8 : 1,
  cam: v === 'aftermath' ? { kind: 'push', target: [0.4, 0.9, 1.4], dist: 3.6, h: 1.3, ang: 0.6, shake: 0.01 } : null,
})(ctx);

S.temple = (ctx, v) => reuse(TZ.shotForge, {
  t0: 0.6,
  cam: v === 'monks' ? { kind: 'orbit', target: [-1.0, 1.4, -0.3], dist: 3.6, h: 1.5, ang: 0.6 } : { kind: 'drop', target: [0, 3, -4], dist: 14, h: 4 },
})(ctx);

S.forge = (ctx, v, seed) => reuse(TZ.shotForge, {
  t0: { hammer: 0.3, sparks: 1.2, mask: 2.6, press: 3.3, steam: 4.1 }[v] ?? 1,
  cam: { hammer: { kind: 'orbit', target: [-1.6, 1.2, -1.2], dist: 3.4, h: 1.5, ang: 0.4 }, sparks: { kind: 'push', target: [-2.6, 1.4, -1.4], dist: 2.6, h: 1.5, ang: 0.3 }, mask: null, press: null, steam: { kind: 'push', target: [0.85, 2.05, 0.2], dist: 2.4, h: 2.05, ang: -1.0 } }[v] ?? { kind: pickKind(seed), target: [0, 1.6, -0.5], dist: 4.5, h: 1.8 },
})(ctx);

S.outro = (ctx, v) => reuse(TZ.shotOutro, {
  t0: v === 'title' ? 3.2 : 1.6, bright: 0.4,
  cam: v === 'title' ? { kind: 'pull', target: [0, 1.6, 0], dist: 2.6, h: 1.7 } : null,
})(ctx);

S.mask = (ctx) => reuse(TZ.shotOutro, { t0: 1.9, bright: 0.5 })(ctx);

// ---------- new sets ----------
function title(ctx, { colors, seed = 4, prop = 'mask' } = {}) {
  const { scene, camera } = stage(ctx, { fov: 34 });
  cosmicBackdrop(scene, { seed, colors, bright: 0.55 });
  let hero;
  if (prop === 'mask') { hero = TZ.maskProp(0.9); hero.position.set(0, -0.9, 0); scene.add(hero); }
  else { hero = person('doom'); hero.position.set(0, -1.75, 0); scene.add(hero); }
  const rays = new THREE.Group(); scene.add(rays);
  const rayM = new THREE.MeshBasicMaterial({ color: colors?.[0] ?? '#5affa0', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) rays.add(mesh(G.plane(0.35, 22), rayM, [0, 0, -3], [0, 0, i / 14 * Math.PI], null, false));
  const g = glow(colors?.[1] ?? '#3affc0', 7, 0.6); g.position.set(0, 0, -3); scene.add(g);
  brightRig(scene, { target: [0, 0, 0], rim: colors?.[0] ?? '#5affa0', k: 0.9 });
  const r = rng(seed); const pt = Array.from({ length: 200 }, () => [r(), r(), r()]);
  scene.add(auto(makeParticles(200, (i, t, o) => { const [a, b, c] = pt[i]; const k = (t * 0.08 + a) % 1; o.x = (b - 0.5) * 12; o.y = -4 + k * 8; o.z = (c - 0.5) * 6 - 1; o.a = Math.sin(k * Math.PI) * 0.8; o.s = 0.6 + c; }, { color: '#ffe8a0', size: 0.05 })));
  return {
    scene, camera,
    update(t) {
      rays.rotation.z = t * 0.08; hero.rotation.y = Math.sin(t * 0.4) * 0.25;
      if (hero.userData.face) hero.userData.face({ glow: 2 + Math.sin(t * 3) });
      if (hero.userData.J?.cloak) hero.userData.J.cloak.userData.update(t, 0.3, 0.3);
      look(camera, [Math.sin(t * 0.1) * 0.6, 0.2, lerp(5.2, 4.4, ease(clamp(t / ctx.len)))], [0, -0.1, 0]);
    },
  };
}
S.title = (ctx) => title(ctx, { colors: ['#5affa0', '#2ad8ff', '#8a3aff'], prop: 'mask' });
const CH_COLORS = [['#ff5a3a', '#ffb03a', '#d83a8a'], ['#3ab8ff', '#8affe0', '#3a5aff'], ['#ffd03a', '#ff7a3a', '#c83a3a'], ['#5affa0', '#2ad8ff', '#8a3aff'], ['#ff8a3a', '#ffe08a', '#ff3a6a'], ['#3affc0', '#3a8aff', '#aa3aff'], ['#4a8aff', '#ffffff', '#3ad8ff'], ['#d83aff', '#ff3a6a', '#5affa0'], ['#ffd27a', '#ff8a3a', '#7a3aff'], ['#c0c8d0', '#5affa0', '#3a8aff'], ['#ffd03a', '#ffffff', '#ff5a3a'], ['#5affa0', '#ffd27a', '#2ad8ff']];
S.chapter = (ctx, v, seed) => title(ctx, { colors: CH_COLORS[seed % CH_COLORS.length], seed: seed + 9, prop: seed % 2 ? 'doom' : 'mask' });

// comic book prop on a desk — generic cover (no publisher trade dress)
function coverTexture(lines, colors) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 768; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, colors[0]); gr.addColorStop(1, colors[1]); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
  g.fillStyle = 'rgba(255,255,255,0.15)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(256, 430); g.lineTo(256 + Math.cos(i / 40 * 6.28) * 900, 430 + Math.sin(i / 40 * 6.28) * 900); g.lineTo(256 + Math.cos((i + 0.4) / 40 * 6.28) * 900, 430 + Math.sin((i + 0.4) / 40 * 6.28) * 900); g.fill(); }
  // masked silhouette
  g.fillStyle = '#1f4d2b'; g.beginPath(); g.ellipse(256, 470, 150, 190, 0, 0, 6.29); g.fill();
  g.fillStyle = '#9aa1a9'; g.beginPath(); g.ellipse(256, 450, 92, 118, 0, 0, 6.29); g.fill();
  g.fillStyle = '#20262c'; g.fillRect(205, 420, 38, 12); g.fillRect(270, 420, 38, 12); g.fillRect(226, 500, 60, 8);
  g.fillStyle = '#ffe600'; g.font = 'bold 66px sans-serif'; g.textAlign = 'center'; g.fillText(lines[0], 256, 90);
  g.fillStyle = '#ffffff'; g.font = 'bold 40px sans-serif'; g.fillText(lines[1] ?? '', 256, 150);
  g.fillStyle = '#ffffff'; g.font = 'bold 34px sans-serif'; g.fillText(lines[2] ?? '', 256, 720);
  g.strokeStyle = '#101010'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 758);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function pageTexture(seed) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 768; const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = '#fbf4e4'; g.fillRect(0, 0, 512, 768);
  const pal = ['#3a8ad8', '#e8483a', '#f0c83a', '#3ab85a', '#8a5ad8', '#ff8a3a', '#2ac8c8'];
  let y = 20; while (y < 740) { const hh = 160 + r() * 90; let x = 20; const n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const ww = (472 - (n - 1) * 14) / n; g.fillStyle = pal[Math.floor(r() * pal.length)]; g.fillRect(x, y, ww, Math.min(hh, 748 - y)); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(x + ww * 0.3, y + 30, ww * 0.22, 18, 0, 0, 6.3); g.fill(); g.strokeStyle = '#101010'; g.lineWidth = 5; g.strokeRect(x, y, ww, Math.min(hh, 748 - y)); x += ww + 14; } y += hh + 14; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
S.comic = (ctx, v, seed) => {
  const { scene, camera } = stage(ctx, { bg: '#2a3a6a', fov: 34 });
  scene.add(mesh(G.plane(30, 30), mat.std('#ffffff', { map: woodTexture('#a86a3a', [3, 3]), roughness: 0.6 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  scene.add(mesh(G.box(30, 12, 0.3), mat.std('#3a4a8a'), [0, 6, -6]));
  const books = [];
  const add = (tex, x, z, ry, y = 0.02) => { const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = ry; b.add(mesh(G.box(1.0, 0.02, 1.5), mat.std('#ffffff', { map: tex, roughness: 0.5 }), [0, 0.01, 0])); scene.add(b); books.push(b); return b; };
  if (v === 'split') {
    const a = add(coverTexture(['EARLY', 'STORIES', 'Disfigured by the blast'], ['#3a1a6a', '#c83a3a']), -0.65, 0, 0.05);
    const b = add(coverTexture(['LATER', 'RETELLING', 'Only a small scar'], ['#1a5a8a', '#3ac8a0']), 0.65, 0, -0.05);
    void a; void b;
  } else if (v === 'pages') {
    for (let i = 0; i < 7; i++) add(pageTexture(seed * 7 + i), (i - 3) * 0.55, -0.2 + Math.abs(i - 3) * 0.12, (i - 3) * 0.12, 0.02 + i * 0.004);
  } else {
    add(coverTexture(['ISSUE #5', 'JULY 1962', 'STAN LEE & JACK KIRBY'], ['#d83a2a', '#f0a03a']), 0, 0, 0.1, 0.04);
    for (let i = 0; i < 3; i++) add(pageTexture(seed + i), -1.2 + i * 1.2 + 0.2, -0.9, -0.3 + i * 0.25);
  }
  brightRig(scene, { target: [0, 0, 0], k: 1.0, size: 4 });
  const lamp = new THREE.PointLight('#ffd8a0', 8, 8, 1.5); lamp.position.set(-1.5, 2.5, 1); scene.add(lamp);
  return {
    scene, camera,
    update(t) {
      const k = ease(clamp(t / ctx.len));
      if (v === 'spin') { books[0].rotation.y = 0.1 + t * 0.35; books[0].position.y = 0.04 + smooth(0, 1, t) * 0.4; books[0].rotation.x = -smooth(0, 1, t) * 0.9; look(camera, [0, lerp(1.6, 1.3, k), lerp(2.2, 1.7, k)], [0, 0.3, 0]); }
      else if (v === 'pages') look(camera, [lerp(-1.6, 1.6, t / ctx.len), 1.4, 1.6], [lerp(-0.8, 0.8, t / ctx.len), 0, -0.2]);
      else if (v === 'split') look(camera, [0, lerp(2.6, 2.1, k), lerp(1.2, 0.8, k)], [0, 0, 0]);
      else look(camera, [lerp(0.4, 0, k), lerp(2.6, 1.7, k), lerp(1.6, 0.9, k)], [0, 0, 0]);
    },
  };
};

// stylised map of Eastern Europe with Latveria highlighted (fictional nation, placed in the Banat)
S.map = (ctx) => {
  const { scene, camera } = stage(ctx, { bg: '#1a3a6a', fov: 36 });
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1536; const g = c.getContext('2d');
  g.fillStyle = '#2a6ab8'; g.fillRect(0, 0, 2048, 1536);
  const r = rng(5);
  const blob = (cx, cy, rx, ry, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; const k = 0.8 + r() * 0.35; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.fill(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 4; g.stroke(); };
  const lands = ['#7ac85a', '#e8c86a', '#c8a85a', '#9ad86a', '#e8a86a', '#b8d87a'];
  for (let i = 0; i < 26; i++) blob(200 + r() * 1650, 150 + r() * 1250, 160 + r() * 160, 120 + r() * 140, lands[i % lands.length]);
  blob(1020, 770, 120, 90, '#2f9a4a');
  g.fillStyle = '#ffffff'; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.fillText('LATVERIA', 1020, 900);
  g.font = '34px sans-serif'; g.fillText('(fictional nation)', 1020, 945);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  scene.add(mesh(G.plane(16, 12), mat.std('#ffffff', { map: tex, roughness: 0.8 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const pin = new THREE.Group(); pin.position.set(0, 0, 0); scene.add(pin);
  pin.add(mesh(G.cone(0.12, 0.5, 16), mat.std('#e8303a'), [0, 0.25, 0], [Math.PI, 0, 0])); pin.add(mesh(G.sph(0.16), mat.std('#e8303a'), [0, 0.55, 0]));
  const ring = mesh(G.torus(0.6, 0.03, 8, 48), mat.glow('#ffe060', 2), [0, 0.02, 0], [Math.PI / 2, 0, 0], null, false); scene.add(ring);
  brightRig(scene, { target: [0, 0, 0], k: 1.0, size: 9 });
  return {
    scene, camera,
    update(t) {
      const k = ease(clamp(t / ctx.len));
      pin.position.y = Math.max(0, 1.5 - t * 2) + Math.abs(Math.sin(t * 2)) * 0.05;
      ring.scale.setScalar(1 + (t % 1.2) * 1.5); ring.material.emissiveIntensity = 2 * (1 - (t % 1.2) / 1.2);
      look(camera, [lerp(1.5, 0.2, k), lerp(11, 2.6, k), lerp(5, 1.6, k)], [0, 0, 0]);
    },
  };
};

// Latveria valley: mountains, a castle on the crag, a colourful village
function village(scene, seed = 3, n = 60, R = [8, 40], z0 = -10) {
  const r = rng(seed);
  const walls = ['#f4e4c4', '#f0c8a0', '#e8d0e8', '#d0e4f0', '#f8f0d8', '#e8c890'];
  const roofs = ['#c8402a', '#a83a2a', '#d8603a', '#3a6a8a', '#7a3a2a'];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI - Math.PI, rr = R[0] + r() * (R[1] - R[0]);
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.6 + z0;
    const w = 1.6 + r() * 1.4, h = 1.6 + r() * 1.8, d = 1.6 + r() * 1.2;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r() * 3;
    g.add(mesh(G.box(w, h, d), mat.std(walls[i % walls.length]), [0, h / 2, 0]));
    const roof = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.4, 4), mat.std(roofs[i % roofs.length], { flatShading: true }), [0, h + 0.7, 0], [0, Math.PI / 4, 0]); g.add(roof);
    scene.add(g);
  }
}
function castle(scene, pos, scale = 1, wall = '#b8b0a4', roof = '#2f8a4a') {
  const c = new THREE.Group(); c.position.set(...pos); c.scale.setScalar(scale); scene.add(c);
  const m = mat.std('#ffffff', { map: stoneTexture(wall, [2, 2], 61), roughness: 0.85 });
  c.add(mesh(G.cone(9, 10, 8), mat.std('#6a7a5a', { flatShading: true }), [0, 5, 0]));
  c.add(mesh(G.box(9, 5, 6), m, [0, 12, 0]));
  for (const [x, z, h] of [[-4.5, -3, 9], [4.5, -3, 9], [-4.5, 3, 8], [4.5, 3, 8], [0, 0, 13]]) { c.add(mesh(G.cyl(1.1, 1.2, h, 12), m, [x, 10 + h / 2, z])); c.add(mesh(G.cone(1.5, 3, 12), mat.std(roof), [x, 10 + h + 1.5, z])); }
  for (let i = 0; i < 6; i++) { const f = glow('#ffd080', 0.7, 0.8); f.position.set(-3 + i * 1.2, 12.5, 3.1); c.add(f); }
  return c;
}
export { village, castle };
S.valley = (ctx, v, seed) => {
  const { scene, camera } = stage(ctx, { sky: ['#3a7ad8', '#bfe0ff', '#7a9a6a'], fog: ['#b8d4f0', 40, 260], fov: 40 });
  ground(scene, '#6aa84a', 600);
  const r = rng(7);
  for (let i = 0; i < 12; i++) { const m = TZ.mountain(20 + r() * 20, 30 + r() * 30, '#6a7a9a', '#f4f8ff', i + 3); m.position.set(-150 + i * 28, 0, -110 - r() * 40); scene.add(m); }
  for (let i = 0; i < 70; i++) { const p = TZ.pine(4 + r() * 5, ['#2a7a3a', '#3a8a3a', '#1f6a3a'][i % 3], i); p.position.set((r() - 0.5) * 140, 0, -20 - r() * 70); scene.add(p); }
  village(scene, 11, 70, [10, 45], -25);
  castle(scene, [18, 0, -70], 1.3);
  brightRig(scene, { target: [0, 0, -30], size: 40, k: 1.0 });
  const bird = auto(makeParticles(14, (i, t, o) => { o.x = -20 + ((t * 3 + i * 4) % 50); o.y = 18 + Math.sin(t * 3 + i) * 0.6 + (i % 3); o.z = -40 + (i % 4) * 3; o.a = 1; o.s = 1; }, { color: '#20242a', size: 0.4, additive: false }));
  scene.add(bird);
  const cam = v === 'castle' ? { kind: 'push', target: [18, 22, -70], dist: 55, h: 12, ang: -0.1 } : { kind: seed % 2 ? 'crane' : 'track', target: [0, 4, -40], dist: 50, h: 9, ang: 0.15 };
  return { scene, camera, update(t) { camRig(camera, t, ctx.len, cam); } };
};

// Baron's soldiers marching / a teen's toy robot humiliating them
S.soldiers = (ctx, v) => {
  const { scene, camera } = stage(ctx, { sky: ['#4a8ae8', '#d8ecff', '#8a7a5a'], fog: ['#c8dcf0', 30, 160], fov: 40 });
  scene.add(mesh(G.plane(200, 200), mat.std('#ffffff', { map: stoneTexture('#9a8a74', [30, 30], 12), roughness: 0.9 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  village(scene, 21, 40, [9, 30], -6);
  const men = [];
  const robot = v === 'robot';
  const N = robot ? 3 : 8;
  for (let i = 0; i < N; i++) {
    const s = person('soldier'); s.position.set(-1 + (i % 2) * 1.4, 0, -i * 1.2 + 3); scene.add(s);
    const hat = mesh(G.cyl(0.16, 0.18, 0.32, 12), mat.std('#1a1a2a'), [0, s.userData.J.headRadius * 1.9, 0]); s.userData.J.head.add(hat);
    const spear = mesh(G.cyl(0.02, 0.02, 2.0, 6), mat.std('#5a3a20'), [0, -0.2, 0.05], [0.1, 0, 0]); s.userData.J.handR.add(spear);
    spear.add(mesh(G.cone(0.05, 0.2, 8), mat.metal('#c8c8d0'), [0, 1.05, 0]));
    men.push([s, hat]);
  }
  let bot = null, teen = null;
  if (robot) {
    bot = new THREE.Group(); scene.add(bot);
    bot.add(mesh(G.cyl(0.18, 0.22, 0.45, 12), mat.metal('#d89a3a'), [0, 0.35, 0])); bot.add(mesh(G.sph(0.16), mat.metal('#d89a3a'), [0, 0.72, 0]));
    for (const x of [-0.06, 0.06]) bot.add(mesh(G.sph(0.03), mat.glow('#5affa0', 4), [x, 0.74, 0.14]));
    teen = person('teen'); teen.position.set(3.2, 0, 1.5); teen.rotation.y = -1.2; scene.add(teen);
  }
  brightRig(scene, { target: [0, 1, 0], size: 8 });
  return {
    scene, camera,
    update(t) {
      men.forEach(([s, hat], i) => {
        if (robot) {
          const hit = smooth(1.2 + i * 0.35, 1.5 + i * 0.35, t);
          s.userData.pose({ ...(t < 1.2 ? walkPose(t, 1, 0.4) : {}), torso: [-0.3 * hit, 0, 0], head: [-0.4 * hit, 0, 0], armL: [-1.2 * hit, 0, 0.6 * hit], armR: [-1.0 * hit, 0, -0.5 * hit] });
          s.userData.face({ browUp: hit, mouthOpen: 1 + hit * 2 });
          hat.position.y = s.userData.J.headRadius * 1.9 + hit * 0.6; hat.rotation.z = hit * 2;
          s.position.z = 3 - i * 1.2 - Math.min(t, 1.2) * 0.8;
        } else { s.position.z = 3 - i * 1.2 + t * 1.3; s.userData.pose(walkPose(t + i * 0.1, 1, 0.5)); s.userData.face({ brow: 0.3 }); }
      });
      if (bot) { bot.position.set(lerp(2, -0.4, smooth(0.2, 1.4, t)), Math.abs(Math.sin(t * 9)) * 0.08, lerp(1.5, 1.2, t / ctx.len)); bot.rotation.y = -1.4 + Math.sin(t * 5) * 0.3; teen.userData.pose({ armR: [-1.2, 0, -0.3], elbowR: -0.4, head: [0.1, 0, 0] }); teen.userData.face({ mouthTilt: 0.3, mouthW: 1.2, brow: 0.2 }); }
      camRig(camera, t, ctx.len, robot ? { kind: 'orbit', target: [0.6, 0.9, 1.4], dist: 5.5, h: 1.4, ang: 0.6 } : { kind: 'low', target: [0, 1.2, 4], dist: 5, h: 0.4, ang: 0.15 });
    },
  };
};

// Werner the healer in a wagon interior
S.healer = (ctx) => {
  const { scene, camera } = stage(ctx, { bg: '#3a2a20', fov: 38 });
  scene.add(mesh(G.box(6, 3.4, 7), mat.std('#ffffff', { map: woodTexture('#a8743a', [3, 2]), side: THREE.BackSide, roughness: 0.9 }), [0, 1.7, 0]));
  const bed = new THREE.Group(); bed.position.set(0.8, 0, -1); scene.add(bed);
  bed.add(mesh(G.box(1.2, 0.5, 2.1), mat.std('#ffffff', { map: woodTexture('#7a4a2a', [1, 1]) }), [0, 0.25, 0]));
  bed.add(mesh(G.box(1.1, 0.12, 2.0), mat.cloth('#e8d8b8'), [0, 0.56, 0]));
  bed.add(mesh(G.box(1.12, 0.1, 1.3), mat.cloth('#c83a4a'), [0, 0.64, 0.3]));
  const pat = person('townC'); pat.rotation.x = -Math.PI / 2; pat.position.set(0.8, 0.66, -1.95); scene.add(pat);
  const w = person('werner'); w.position.set(-0.3, 0, -0.9); w.rotation.y = 1.4; scene.add(w);
  for (let i = 0; i < 9; i++) { const h = mesh(G.cone(0.08, 0.35, 6), mat.std(['#5aa83a', '#8ac83a', '#c8a83a'][i % 3]), [-2.4 + i * 0.55, 3.0, -3.2], [Math.PI, 0, 0]); scene.add(h); }
  scene.add(mesh(G.box(1.2, 0.08, 0.5), mat.std('#6a4020'), [-2.2, 1.2, -2.8]));
  for (let i = 0; i < 5; i++) scene.add(mesh(G.cyl(0.07, 0.07, 0.22, 10), mat.std(['#3a8ad8', '#5ac88a', '#d85a3a', '#e8c83a', '#8a5ad8'][i], { transparent: true, opacity: 0.8 }), [-2.6 + i * 0.2, 1.35, -2.8]));
  const lamp = new THREE.PointLight('#ffb060', 10, 9, 1.4); lamp.position.set(-0.5, 2.6, 0.3); scene.add(lamp); const lg = glow('#ffc070', 0.7); lg.position.copy(lamp.position); scene.add(lg);
  brightRig(scene, { target: [0.3, 0.9, -1], k: 0.8, key: '#ffe0b0', rim: '#ffb070', size: 4 });
  return {
    scene, camera,
    update(t) {
      w.userData.pose({ hipY: -0.35, legL: [-1.2, 0, 0.1], kneeL: 1.9, legR: [0.3, 0, -0.1], kneeR: 1.6, torso: [0.35, 0, 0], armL: [-1.2, 0, 0.2], elbowL: -0.5, armR: [-1.0 + Math.sin(t * 2) * 0.1, 0, -0.1], elbowR: -0.6, head: [0.45, 0, 0] });
      w.userData.face({ brow: -0.1, browUp: 0.3, lid: 0.35 });
      pat.userData.face({ lid: 0.8 });
      camRig(camera, t, ctx.len, { kind: 'orbit', target: [0.2, 0.9, -1.1], dist: 3.6, h: 1.6, ang: 0.6 });
    },
  };
};

// Baron's manor: sick wife, Baron accuses
S.manor = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#4a2a4a', fov: 38 });
  scene.add(mesh(G.plane(20, 20), mat.std('#ffffff', { map: woodTexture('#8a5a3a', [6, 6]), roughness: 0.5 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  scene.add(mesh(G.box(12, 6, 12), mat.std('#c8a8d8', { side: THREE.BackSide }), [0, 3, -2]));
  scene.add(mesh(G.plane(4, 3), mat.cloth('#a82a3a'), [0, 0.01, 0], [-Math.PI / 2, 0, 0]));
  const bed = new THREE.Group(); bed.position.set(0, 0, -3.4); scene.add(bed);
  bed.add(mesh(G.box(2.2, 0.6, 2.6), mat.std('#6a3a1a'), [0, 0.3, 0]));
  bed.add(mesh(G.box(2.1, 0.2, 2.5), mat.cloth('#f4f0e8'), [0, 0.7, 0]));
  bed.add(mesh(G.box(2.15, 0.12, 1.6), mat.cloth('#7a2a8a'), [0, 0.82, 0.45]));
  for (const x of [-1.05, 1.05]) for (const z of [-1.25, 1.25]) bed.add(mesh(G.cyl(0.06, 0.06, 2.8, 8), mat.metal('#d8b040'), [x, 1.4, z]));
  bed.add(mesh(G.box(2.3, 0.1, 2.7), mat.cloth('#c8304a'), [0, 2.8, 0]));
  const lady = person('baroness'); lady.rotation.x = -Math.PI / 2; lady.position.set(0, 0.84, -4.5); scene.add(lady);
  const w = person('werner'); w.position.set(-1.6, 0, -2.6); w.rotation.y = 1.0; scene.add(w);
  const b = person('baron'); b.position.set(1.8, 0, -1.2); b.rotation.y = -0.9; scene.add(b);
  for (const x of [-4, 4]) { const c = glow('#ffc070', 0.9); c.position.set(x, 2.2, -5); scene.add(c); const l = new THREE.PointLight('#ffb060', 6, 10, 1.4); l.position.set(x, 2.2, -4.5); scene.add(l); }
  brightRig(scene, { target: [0, 1, -2.5], key: '#fff0dc', rim: '#c88aff', size: 6 });
  return {
    scene, camera,
    update(t) {
      const acc = v === 'accuse' ? smooth(0.3, 0.9, t) : 0;
      b.userData.pose({ armR: [lerp(0.05, -1.5, acc), 0, -0.1 - acc * 0.4], elbowR: -0.1, armL: [0.05, 0, 0.15], head: [0.05, -0.2 * acc, 0], torso: [-0.05, 0, 0] });
      b.userData.face({ brow: 0.2 + acc * 0.3, mouthOpen: 1 + acc * 2 * (0.6 + 0.4 * Math.sin(t * 12)), mouthTilt: -0.1 });
      w.userData.pose({ armL: [-0.6, 0, 0.2], elbowL: -1, armR: [-0.4 - acc * 0.6, 0, -0.2], elbowR: -0.8, head: [0.2 - acc * 0.3, acc * 0.4, 0] });
      w.userData.face({ browUp: 0.5 + acc * 0.4, brow: -0.2, mouthOpen: 1 + acc });
      lady.userData.face({ lid: 0.85 });
      const cams = { bed: { kind: 'push', target: [0, 1.0, -3.6], dist: 4.5, h: 2.1, ang: 0.3 }, baron: { kind: 'low', target: [1.8, 1.7, -1.2], dist: 4, ang: -0.5 }, accuse: { kind: 'orbit', target: [0.2, 1.5, -1.9], dist: 5, h: 1.7, ang: 0.1 } };
      camRig(camera, t, ctx.len, cams[v] || cams.bed);
    },
  };
};

// snow cave: father wraps the boy in his coat; dawn
S.cave = (ctx, v) => {
  const dawn = v === 'dawn';
  const { scene, camera } = stage(ctx, { sky: dawn ? ['#6a8ad8', '#ffc8a8', '#c8d4e4'] : ['#1a2a5a', '#5a7ab8', '#3a4a6a'], fog: [dawn ? '#e8dcd8' : '#5a6a9a', 6, 40], fov: 38 });
  TZ.snowWorld(scene, 5, dawn ? 0.1 : 0.9);
  const rr = rng(8); for (let i = 0; i < 9; i++) scene.add(mesh(new THREE.DodecahedronGeometry(1.2 + rr() * 0.9, 0), mat.std('#8a96a8', { flatShading: true }), [-3 + i * 0.75, 0.6 + (i % 3) * 0.5, -2.6 - rr() * 0.4], [rr(), rr(), 0], [1, 1.3, 0.8]));
  const dad = person('werner', { beard: '#9a9a9a', collar: '#e8eef4' }); dad.position.set(-0.2, 0, -1.2); dad.rotation.y = 0.5; scene.add(dad);
  const boy = person('boy', { coat: '#5b4129', coatLen: 0.8, collar: '#8a6a48' }); boy.position.set(0.4, 0, -0.9); boy.rotation.y = -0.3; scene.add(boy);
  const fire = auto(makeFire(0.6, 3)); fire.position.set(0.9, 0, 0); fire.visible = !dawn; scene.add(fire);
  if (!dawn) { const l = new THREE.PointLight('#ffa050', 6, 6, 1.5); l.position.set(0.9, 0.5, 0.1); scene.add(l); }
  brightRig(scene, { target: [0, 0.6, -1], key: dawn ? '#ffd8b0' : '#a8c4ff', rim: dawn ? '#ffb08a' : '#7aa8ff', k: dawn ? 1.1 : 0.8, size: 4 });
  return {
    scene, camera,
    update(t) {
      if (dawn) { dad.userData.pose({ hipY: -0.55, legL: [-1.5, 0, 0.1], kneeL: 1.4, legR: [-1.5, 0, -0.1], kneeR: 1.4, torso: [0.35, 0, 0.1], head: [0.6, 0.2, 0.2], armL: [0.1, 0, 0.1], armR: [0.1, 0, -0.1] }); dad.userData.face({ lid: 1 }); boy.userData.pose({ hipY: -0.35, legL: [-1.4, 0, 0.1], kneeL: 1.5, legR: [-1.4, 0, -0.1], kneeR: 1.5, head: [0.3, -0.5, 0], armL: [-0.8, 0, 0.3], elbowL: -1, armR: [-0.8, 0, -0.3], elbowR: -1 }); boy.userData.face({ browUp: 0.8, brow: -0.3, mouthOpen: 2 }); }
      else { const wrap = smooth(0.5, 2.5, t); dad.userData.pose({ hipY: -0.45, legL: [-1.5, 0, 0.1], kneeL: 1.6, legR: [-1.3, 0, -0.1], kneeR: 1.5, torso: [0.3, 0, 0], armL: [-1.2, 0.3, 0.3 - wrap * 0.4], elbowL: -1.2, armR: [-1.2, -0.3, -0.3 + wrap * 0.4], elbowR: -1.2, head: [0.4, -0.3, 0] }); dad.userData.face({ lid: 0.5, browUp: 0.4 }); boy.userData.pose({ hipY: -0.3, legL: [-1.4, 0, 0.1], kneeL: 1.5, legR: [-1.4, 0, -0.1], kneeR: 1.5, armL: [-1.0, 0, 0.1], elbowL: -1.6, armR: [-1.0, 0, -0.1], elbowR: -1.6, head: [0.2, 0.4, 0] }); boy.userData.face({ lid: 0.4 }); }
      camRig(camera, t, ctx.len, dawn ? { kind: 'crane', target: [0.1, 0.6, -1], dist: 4.5, h: 1.2, ang: 0.4 } : { kind: 'push', target: [0.1, 0.8, -1], dist: 3.6, h: 1.0, ang: 0.3 });
    },
  };
};

// the mother's trunk of mystic artifacts
S.trunk = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#2a1a3a', fov: 36 });
  scene.add(mesh(G.box(6, 3.2, 6), mat.std('#ffffff', { map: woodTexture('#8a5a3a', [3, 2]), side: THREE.BackSide }), [0, 1.6, 0]));
  const chest = new THREE.Group(); chest.position.set(0, 0, -0.8); scene.add(chest);
  chest.add(mesh(G.box(1.2, 0.6, 0.7), mat.std('#ffffff', { map: woodTexture('#5a2a1a', [1, 1]) }), [0, 0.3, 0]));
  for (const x of [-0.5, 0.5]) chest.add(mesh(G.box(0.06, 0.62, 0.72), mat.metal('#d8b040'), [x, 0.3, 0]));
  const lid = new THREE.Group(); lid.position.set(0, 0.6, -0.35); chest.add(lid);
  lid.add(mesh(G.box(1.22, 0.14, 0.72), mat.std('#ffffff', { map: woodTexture('#5a2a1a', [1, 1]) }), [0, 0.07, 0.36]));
  const items = new THREE.Group(); items.position.set(0, 0.6, -0.8); scene.add(items);
  const pageM = new THREE.MeshStandardMaterial({ color: '#e8dcc0', emissive: '#4aff8a', emissiveMap: runeTexture('#ffffff', 4), emissiveIntensity: 1.5 });
  const book = new THREE.Group(); items.add(book); for (const s of [1, -1]) book.add(mesh(G.box(0.3, 0.02, 0.4), pageM, [s * 0.16, 0, 0], [0, 0, -s * 0.12]));
  const orb = mesh(G.sph(0.1), mat.glow('#a85aff', 3), [0.4, 0.1, 0]); items.add(orb);
  const amu = mesh(G.torus(0.07, 0.015, 8, 24), mat.metal('#d8b040'), [-0.4, 0.1, 0]); amu.add(mesh(G.sph(0.035), mat.glow('#5affa0', 4))); items.add(amu);
  const gl = new THREE.PointLight('#5affa0', 0, 6, 1.4); gl.position.set(0, 1.2, -0.6); scene.add(gl);
  const boy = person(v === 'book' ? 'teen' : 'boy'); boy.position.set(0, 0, 0.6); boy.rotation.y = Math.PI; scene.add(boy);
  const r = rng(3); const pt = Array.from({ length: 120 }, () => [r(), r(), r()]);
  const sparks = auto(makeParticles(120, (i, t, o) => { const [a, b, c] = pt[i]; const k = (t * 0.3 + a) % 1; const ang = b * 6.28 + t; o.x = Math.cos(ang) * (0.3 + k * 0.6); o.z = -0.8 + Math.sin(ang) * (0.3 + k * 0.4); o.y = 0.6 + k * 1.6; o.a = Math.sin(k * Math.PI) * open; o.s = 0.6 + c; }, { color: '#7affb0', size: 0.04 }));
  let open = 0; scene.add(sparks);
  brightRig(scene, { target: [0, 0.6, -0.6], k: 0.8, rim: '#5affa0', size: 4 });
  return {
    scene, camera,
    update(t) {
      open = v === 'open' ? smooth(0.6, 2.2, t) : 1;
      lid.rotation.x = -open * 1.9;
      items.position.y = 0.45 + open * (v === 'open' ? 0.2 : 0.55) + Math.sin(t * 2) * 0.03;
      items.rotation.y = t * 0.5; gl.intensity = open * 8;
      boy.userData.pose({ hipY: -0.3, legL: [-1.3, 0, 0.1], kneeL: 1.8, legR: [-1.3, 0, -0.1], kneeR: 1.8, torso: [0.2, 0, 0], armL: [-1.0 * open, 0, 0.2], elbowL: -0.4, armR: [-1.0 * open, 0, -0.2], elbowR: -0.4, head: [0.2 - open * 0.3, 0, 0] });
      boy.userData.face({ browUp: open, mouthOpen: 1 + open, lid: 0.1 });
      const cams = { open: { kind: 'push', target: [0, 0.6, -0.4], dist: 2.8, h: 1.5, ang: 1.25 }, glow: { kind: 'orbit', target: [0, 0.9, -0.4], dist: 2.6, h: 1.2, ang: 1.0 }, book: { kind: 'close', target: [0, 1.1, -0.6], dist: 3.4, ang: 1.1 } };
      camRig(camera, t, ctx.len, cams[v] || cams.glow);
    },
  };
};

// scholarship letter
S.letter = (ctx) => {
  const { scene, camera } = stage(ctx, { bg: '#2a1a12', fov: 34 });
  scene.add(mesh(G.plane(10, 10), mat.std('#ffffff', { map: woodTexture('#7a4a2a', [2, 2]) }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const tex = textTexture(['EMPIRE STATE UNIVERSITY', 'New York', '', 'Dear Mr. von Doom,', 'We are pleased to offer you', 'a full scholarship…'], { w: 768, h: 1024, bg: '#f8f0dc', fg: '#2a2a3a', font: 'bold 44px serif' });
  const paper = mesh(G.plane(0.8, 1.05), mat.std('#ffffff', { map: tex, roughness: 0.9 }), [0, 0.01, 0], [-Math.PI / 2, 0, 0.15]); scene.add(paper);
  const seal = mesh(G.cyl(0.07, 0.07, 0.02, 24), mat.std('#c8202a'), [0.25, 0.02, 0.38]); scene.add(seal);
  const c = glow('#ffc070', 0.6); c.position.set(-0.7, 0.45, -0.3); scene.add(c);
  scene.add(mesh(G.cyl(0.04, 0.04, 0.3, 10), mat.std('#f0e8d0'), [-0.7, 0.15, -0.3]));
  const l = new THREE.PointLight('#ffb060', 6, 5, 1.5); l.position.set(-0.7, 0.6, -0.3); scene.add(l);
  brightRig(scene, { target: [0, 0, 0], k: 0.9, size: 3 });
  return { scene, camera, update(t) { const k = ease(clamp(t / ctx.len)); look(camera, [lerp(0.4, 0.05, k), lerp(1.8, 1.1, k), lerp(0.9, 0.35, k)], [0, 0, 0.05]); } };
};

// New York skyline flyover
S.city = (ctx, v, seed) => {
  const { scene, camera } = stage(ctx, { sky: ['#2a6ae8', '#ffd8b0', '#8aa0c0'], fog: ['#e8d0c0', 60, 420], fov: 42 });
  ground(scene, '#3a7ab8', 1200, -0.5, { roughness: 0.25, metalness: 0.3 });
  const r = rng(31); const N = 520;
  const geo = G.box(1, 1, 1);
  const cols = ['#c8d4e0', '#e8dcc8', '#a8b8c8', '#d8c8b8', '#8aa0b8', '#f0e8d8'];
  const inst = new THREE.InstancedMesh(geo, mat.std('#ffffff', { roughness: 0.4, metalness: 0.3 }), N);
  const m4 = new THREE.Matrix4(); const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const x = (r() - 0.5) * 220, z = -40 - r() * 260; const w = 5 + r() * 9, h = 10 + Math.pow(r(), 2) * 90 * (1 - Math.abs(x) / 160);
    m4.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); inst.setMatrixAt(i, m4); inst.setColorAt(i, col.set(cols[i % cols.length]));
  }
  scene.add(inst);
  for (const [x, z, h] of [[-10, -140, 140], [30, -170, 120]]) { scene.add(mesh(G.box(12, h, 12), mat.std('#d8dce4', { metalness: 0.4, roughness: 0.3 }), [x, h / 2, z])); scene.add(mesh(G.cone(4, 26, 4), mat.std('#e8ecf4', { metalness: 0.6, roughness: 0.2 }), [x, h + 13, z], [0, Math.PI / 4, 0])); }
  const sun = glow('#ffe0a0', 90, 0.7); sun.position.set(-120, 60, -400); scene.add(sun);
  brightRig(scene, { target: [0, 20, -120], size: 140, key: '#ffe8c8', rim: '#ff9a6a' });
  return { scene, camera, update(t) { const k = t / ctx.len; look(camera, [lerp(-40, 30, k), lerp(40, 55, k), lerp(60, -10, k)], [lerp(-10, 10, k), 30, -160]); } };
};

// university campus
S.campus = (ctx, v, seed) => {
  const { scene, camera } = stage(ctx, { sky: ['#3a8ae8', '#d8ecff', '#8aa86a'], fog: ['#cfe4f4', 30, 160], fov: 38 });
  ground(scene, '#5ab84a', 300);
  scene.add(mesh(G.plane(3, 80), mat.std('#d8ccb0'), [0, 0.01, -20], [-Math.PI / 2, 0, 0]));
  const brick = mat.std('#ffffff', { map: stoneTexture('#a84a3a', [6, 3], 33), roughness: 0.9 });
  for (const [x, z, w, h] of [[-14, -18, 16, 10], [14, -18, 16, 10], [0, -40, 26, 14]]) {
    scene.add(mesh(G.box(w, h, 8), brick, [x, h / 2, z]));
    scene.add(mesh(G.box(w + 0.6, 0.6, 8.6), mat.std('#f0e8d8'), [x, h, z]));
    for (let i = 0; i < Math.floor(w / 2.5); i++) for (let j = 0; j < 3; j++) scene.add(mesh(G.plane(1.0, 1.6), mat.std('#bfe0ff', { roughness: 0.1, metalness: 0.5 }), [x - w / 2 + 1.5 + i * 2.5, 2 + j * 3, z + 4.01], [0, 0, 0], null, false));
  }
  scene.add(mesh(G.box(4, 18, 4), brick, [0, 9, -40])); scene.add(mesh(G.cone(3, 6, 4), mat.std('#3a7a5a'), [0, 21, -40], [0, Math.PI / 4, 0]));
  const r = rng(4); for (let i = 0; i < 24; i++) { const tr = new THREE.Group(); tr.position.set((r() < 0.5 ? -1 : 1) * (4 + r() * 10), 0, -4 - r() * 30); tr.add(mesh(G.cyl(0.15, 0.2, 2, 8), mat.std('#6a4a2a'), [0, 1, 0])); tr.add(mesh(G.sph(1.4 + r() * 0.6, 12, 10), mat.std(['#4aa83a', '#6ac84a', '#e8a83a'][i % 3], { flatShading: true }), [0, 2.8, 0])); scene.add(tr); }
  const reed = person('reed'); const vic = person('student');
  reed.position.set(-0.8, 0, 0); reed.rotation.y = 1.2; vic.position.set(0.8, 0, 0); vic.rotation.y = -1.2;
  scene.add(reed, vic);
  let box = null;
  if (v === 'expelled') { scene.remove(reed); vic.rotation.y = Math.PI; box = mesh(G.box(0.5, 0.3, 0.35), mat.std('#c8a070'), [0, -0.05, 0.25]); vic.userData.J.handL.add(box); vic.userData.J.head.add(mesh(G.box(0.12, 0.05, 0.02), mat.std('#f4f4f0'), [0.08, 0.18, 0.2], [0, 0, 0.4])); }
  if (v === 'wide') { for (let i = 0; i < 6; i++) { const p = person(['townA', 'townB', 'townC'][i % 3]); p.position.set(-6 + i * 2.2, 0, -6 - (i % 2) * 3); p.rotation.y = i; scene.add(p); } }
  brightRig(scene, { target: [0, 1.2, 0], size: 8 });
  return {
    scene, camera,
    update(t) {
      if (v === 'expelled') { vic.position.z = -t * 1.0; vic.userData.pose({ ...walkPose(t, 0.8, 0.4), armL: [-0.9, 0, 0.1], elbowL: -1.2 }); }
      else {
        const shake2 = v === 'meet' || v === 'reed' ? smooth(0.5, 1.2, t) : 0;
        reed.userData.pose({ armR: [-1.1 * shake2, 0, -0.1], elbowR: -0.3, head: [0.05, 0, 0] });
        reed.userData.face({ mouthW: 1.3, mouthTilt: 0.25, browUp: 0.4 });
        vic.userData.pose({ armL: [-0.6, -0.75, 0.05], elbowL: -2.1, armR: [-0.55, 0.75, -0.05], elbowR: -2.1, head: [-0.12, 0, 0] });
        vic.userData.face({ brow: 0.35, lid: 0.45, mouthTilt: -0.15 });
      }
      const cams = { wide: { kind: 'crane', target: [0, 2, -8], dist: 16, h: 3, ang: 0.1 }, meet: { kind: 'orbit', target: [0, 1.5, 0], dist: 4.4, h: 1.6, ang: 0 }, reed: { kind: 'close', target: [-0.8, 1.72, 0], dist: 4.2, ang: 1.0 }, victor: { kind: 'close', target: [0.8, 1.7, 0], dist: 4.2, ang: -1.0 }, expelled: { kind: 'drift', target: [0, 1.4, -2], dist: 6, h: 1.6, ang: 0.3 } };
      camRig(camera, t, ctx.len, cams[v] || cams.meet);
    },
  };
};

// mirror: early (disfigured, hidden), later (small scar), healed
S.mirror = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: v === 'healed' ? '#3a4a6a' : '#1a1a2a', fov: 32 });
  scene.add(mesh(G.box(6, 4, 6), mat.std(v === 'healed' ? '#d8e0f0' : '#4a4a5a', { side: THREE.BackSide }), [0, 2, 0]));
  const vic = person('student', v === 'healed' ? { moustache: '#0f0c0b', hair: '#3a3a3a', coat: '#1f1f24', shirt: '#1f4d2b' } : {}); vic.position.set(0, 0, 0.6); vic.rotation.y = Math.PI; scene.add(vic);
  const frame = mesh(G.box(1.3, 1.9, 0.08), mat.metal('#d8b040'), [0, 1.6, -1.8]); scene.add(frame);
  const glass = mesh(G.plane(1.15, 1.75), mat.std('#c8d8e8', { metalness: 1, roughness: 0.05 }), [0, 1.6, -1.75], [0, 0, 0], null, false); scene.add(glass);
  if (v === 'scar') vic.userData.J.head.add(mesh(G.box(0.008, 0.05, 0.006), mat.std('#b85a5a'), [0.1, 0.1, 0.225], [0, 0, 0.3], null, false));
  const key = new THREE.SpotLight(v === 'shadow' ? '#7a5aff' : '#fff0e0', 30, 8, 0.5, 0.6, 1.2); key.position.set(1.4, 2.8, 2); key.target = vic; scene.add(key);
  brightRig(scene, { target: [0, 1.6, 0], k: v === 'shadow' ? 0.35 : 0.9, size: 3, rim: v === 'healed' ? '#7ac8ff' : '#a85aff' });
  return {
    scene, camera,
    update(t) {
      const hide = v === 'shadow' ? smooth(0.3, 1.2, t) : 0;
      vic.userData.pose({ armR: [-2.1 * hide, 0.3, -0.2], elbowR: -1.9 * hide, head: [0.1 * hide, 0, 0] });
      vic.userData.face({ brow: v === 'healed' ? 0 : 0.3, browUp: v === 'healed' ? 0.2 : 0, mouthTilt: v === 'healed' ? 0.2 : -0.1, lid: 0.3 });
      camRig(camera, t, ctx.len, { kind: v === 'healed' ? 'orbit' : 'push', target: [0, 1.66, 0.6], dist: 1.25, h: 1.72, ang: Math.PI + 0.5 });
    },
  };
};

// Himalayas: wandering, collapse
S.himalaya = (ctx, v) => {
  const { scene, camera } = stage(ctx, { sky: ['#2a6ad8', '#ffe0c8', '#c8d8ea'], fog: ['#dce8f4', 25, 220], fov: 40 });
  ground(scene, '#eef4fc', 600);
  const r = rng(9);
  for (let i = 0; i < 12; i++) { const m = TZ.mountain(16 + r() * 18, 30 + r() * 40, '#8a9ab8', '#ffffff', i + 40); m.position.set(-120 + i * 22, -1, -60 - r() * 60); scene.add(m); }
  const vic = person('student', { hood: '#1d4a29', cloak: '#173f22', coat: '#34373c' }); scene.add(vic);
  const sun = glow('#ffe8b0', 40, 0.8); sun.position.set(30, 25, -150); scene.add(sun);
  const r2 = rng(5); const fl = Array.from({ length: 600 }, () => [r2(), r2(), r2()]);
  scene.add(auto(makeParticles(600, (i, t, o) => { const [a, b, c] = fl[i]; o.x = ((a * 30 + t * 5) % 30) - 15; o.y = ((b * 8 - t * 1.4) % 8 + 8) % 8; o.z = c * 16 - 10; o.a = 0.8; o.s = 0.6 + c; }, { color: '#ffffff', size: 0.04, additive: false })));
  brightRig(scene, { target: [0, 1, 0], key: '#ffe8d0', rim: '#8ac8ff', size: 6 });
  return {
    scene, camera,
    update(t) {
      if (v === 'fall') { const f = smooth(0.6, 1.8, t); vic.userData.pose({ hipY: -0.5 * f, legL: [-1.2 * f, 0, 0.1], kneeL: 1.6 * f, legR: [-0.6 * f, 0, -0.1], kneeR: 1.4 * f, torso: [0.6 * f, 0, 0], armL: [-0.8 * f, 0, 0.3], armR: [-0.8 * f, 0, -0.3], head: [0.4 * f, 0, 0] }); vic.rotation.x = smooth(1.6, 2.6, t) * 1.2; vic.userData.face({ lid: 0.3 + f * 0.6 }); }
      else { vic.position.z = -t * 0.8; vic.userData.pose({ ...walkPose(t, 0.6, 0.45), torso: [0.25, 0, 0] }); vic.userData.face({ lid: 0.5, brow: 0.2 }); }
      vic.userData.J.cloak?.userData.update(t, 0.8, 0.3);
      camRig(camera, t, ctx.len, v === 'wide' ? { kind: 'pull', target: [0, 3, -20], dist: 30, h: 6, ang: 0.3 } : v === 'fall' ? { kind: 'push', target: [0, 0.8, 0], dist: 4, h: 1.2, ang: 0.8 } : { kind: 'track', target: [0, 1.2, -2], dist: 6, h: 1.4, ang: 1.1 });
    },
  };
};
