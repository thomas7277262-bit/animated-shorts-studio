// Sets for the full documentary, part B: the king, the rival, sorcery, godhood, legacy.
import {
  THREE, clamp, lerp, smooth, ease, rng, mat, mesh, G, makeParticles, glow,
  stage, look, auto, keyLight, camRig, pickKind, reuse, brightRig, ground, person, cosmicBackdrop,
} from './kit.js';
import { textTexture, stoneTexture, runeTexture, smokeTexture, makeFire } from '../../lib.js';
import * as TZ from '../doom-teaser.js';
import { walkPose, village, castle } from './sets-a.js';

export const S = {};

const doomPose = (d, t, o = {}) => { d.userData.pose(o.pose || { armL: [0.05, 0, 0.15], armR: [0.05, 0, -0.15], head: [0.05, 0, 0] }); d.userData.face({ glow: o.glow ?? 1.2 }); d.userData.J.cloak?.userData.update(t, o.wind ?? 0.4, 0.35); };

function runeDisc(color, size, seed = 9) {
  return mesh(G.plane(size, size), new THREE.MeshBasicMaterial({ map: runeTexture(color, seed), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [0, 0, 0], [-Math.PI / 2, 0, 0], null, false);
}
function energy(color, count, fn, size = 0.06) { return auto(makeParticles(count, fn, { color, size })); }

// Doom heroic stance on a Himalayan crag / kneeling in the void
S.doom = (ctx, v) => {
  if (v === 'kneel') {
    const { scene, camera } = stage(ctx, { fov: 36 });
    cosmicBackdrop(scene, { seed: 12, colors: ['#ffd27a', '#7a3aff', '#2ad8ff'] });
    scene.add(mesh(G.cyl(4, 4.4, 0.4, 32), mat.std('#c8b8e8', { metalness: 0.4, roughness: 0.3 }), [0, -0.2, 0]));
    const d = person('godDoom'); scene.add(d);
    brightRig(scene, { target: [0, 1, 0], rim: '#ffd27a', size: 5 });
    return { scene, camera, update(t) { const k = smooth(0.2, 1.6, t); doomPose(d, t, { pose: { hipY: -0.5 * k, legL: [-1.5 * k, 0, 0.1], kneeL: 1.6 * k, legR: [0.2 * k, 0, -0.1], kneeR: 1.7 * k, torso: [0.3 * k, 0, 0], head: [0.5 * k, 0, 0], armL: [0.1, 0, 0.2], armR: [0.1, 0, -0.2] }, glow: 0.6, wind: 0.2 }); camRig(camera, t, ctx.len, { kind: 'orbit', target: [0, 1.0, 0], dist: 5, h: 1.6, ang: 0.4 }); } };
  }
  const { scene, camera } = stage(ctx, { sky: ['#2a5ad8', '#ffc89a', '#b8c8da'], fog: ['#e8d8d0', 30, 240], fov: 36 });
  ground(scene, '#e8eef8', 600, -6);
  const r = rng(4);
  for (let i = 0; i < 10; i++) { const m = TZ.mountain(18 + r() * 18, 34 + r() * 30, '#7a8aa8', '#ffffff', i + 70); m.position.set(-110 + i * 24, -6, -80 - r() * 50); scene.add(m); }
  scene.add(mesh(new THREE.DodecahedronGeometry(3.4, 0), mat.std('#8a8aa0', { flatShading: true }), [0, -3.2, 0], [0.3, 0.4, 0], [1.3, 1, 1.2]));
  const d = person('doom'); scene.add(d);
  const sun = glow('#ffe0a0', 60, 0.8); sun.position.set(-40, 20, -200); scene.add(sun);
  brightRig(scene, { target: [0, 1, 0], key: '#ffe0c0', rim: '#ffb07a', size: 5 });
  return { scene, camera, update(t) { doomPose(d, t, { wind: 1.0, glow: 1.6 }); camRig(camera, t, ctx.len, { kind: 'low', target: [0, 1.6, 0], dist: 5.5, ang: 0.35 }); } };
};

// the coup: Doom and his robots at the castle gate; King Vladimir deposed
S.coup = (ctx, v) => {
  if (v === 'king') {
    const { scene, camera } = stage(ctx, { bg: '#2a1a2a', fog: ['#2a2038', 10, 40], fov: 36 });
    TZ.throneRoom(scene);
    const king = person('king'); king.position.set(0, 1.05, -8.5); scene.add(king);
    const crown = new THREE.Group(); crown.add(mesh(G.cyl(0.16, 0.14, 0.12, 12, true), mat.metal('#f0c040'))); for (let i = 0; i < 6; i++) crown.add(mesh(G.cone(0.03, 0.1, 6), mat.metal('#f0c040'), [Math.cos(i) * 0.15, 0.1, Math.sin(i) * 0.15]));
    crown.position.y = king.userData.J.headRadius * 1.8; king.userData.J.head.add(crown);
    const d = person('doom'); d.position.set(0, 0, -3.5); d.rotation.y = Math.PI; scene.add(d);
    const hg = glow('#5affa0', 0.6); d.userData.J.handR.add(hg);
    brightRig(scene, { target: [0, 1.5, -6], rim: '#5affa0', size: 7 });
    return { scene, camera, update(t) {
      const cower = smooth(0.4, 1.4, t);
      king.userData.pose({ hipY: -0.3 * cower, legL: [-1.3 * cower, 0, 0.1], kneeL: 1.5 * cower, legR: [-1.3 * cower, 0, -0.1], kneeR: 1.5 * cower, armL: [-1.4 * cower, 0, 0.4], elbowL: -1.2, armR: [-1.4 * cower, 0, -0.4], elbowR: -1.2, torso: [-0.15, 0, 0] });
      king.userData.face({ browUp: 1, brow: -0.3, mouthOpen: 1 + cower * 2.5 });
      doomPose(d, t, { pose: { armR: [-1.4, 0, -0.1], elbowR: -0.1, armL: [0.05, 0, 0.15] }, glow: 2.5 });
      hg.scale.setScalar(0.5 + 0.1 * Math.sin(t * 20));
      camRig(camera, t, ctx.len, { kind: 'push', target: [0, 1.8, -6.5], dist: 6, h: 2.2, ang: 0.5 });
    } };
  }
  const { scene, camera } = stage(ctx, { sky: ['#3a2a8a', '#ff9a6a', '#4a3a3a'], fog: ['#a87a8a', 20, 160], fov: 40 });
  ground(scene, '#5a8a3a', 400);
  castle(scene, [0, -10, -40], 1.0, '#a89c90', '#c02028');
  const gate = mesh(G.box(4, 5, 0.6), mat.std('#5a3a20'), [0, 2.5, -30]); scene.add(gate);
  const d = person('doom'); d.position.set(0, 0, -18); d.rotation.y = Math.PI; scene.add(d);
  const bots = [];
  for (let i = 0; i < 8; i++) { const b = person('doom', { metal: '#a8b0b8' }); b.position.set((i % 4 - 1.5) * 1.8, 0, -14 + Math.floor(i / 4) * 2); b.rotation.y = Math.PI; scene.add(b); bots.push(b); }
  const beam = glow('#5affa0', 0.1); beam.position.set(0, 2.5, -29.5); scene.add(beam);
  brightRig(scene, { target: [0, 2, -20], rim: '#ff8a5a', key: '#ffd0b0', size: 14 });
  return { scene, camera, update(t) {
    const fire = smooth(1.0, 1.3, t);
    doomPose(d, t, { pose: { armR: [-1.5 * fire, 0, -0.1], elbowR: -0.1, armL: [0.05, 0, 0.15] }, glow: 2, wind: 0.8 });
    bots.forEach((b, i) => { b.userData.pose(walkPose(t + i * 0.2, 0.7, 0.3)); b.position.z = -14 + Math.floor(i / 4) * 2 - t * 0.4; b.userData.face({ glow: 2, glowColor: '#ff5a3a' }); });
    beam.scale.setScalar(fire * (6 + Math.sin(t * 30))); gate.rotation.x = -smooth(1.4, 2.2, t) * 1.4; gate.position.z = -30 + smooth(1.4, 2.2, t) * 1.5;
    camRig(camera, t, ctx.len, { kind: 'low', target: [0, 3, -26], dist: 21, ang: 0.25, shake: t > 1.3 && t < 2 ? 0.05 : 0 });
  } };
};

// Doomstadt at street level: streets, train, market, statue, robot guards
S.town = (ctx, v, seed) => {
  const { scene, camera } = stage(ctx, { sky: ['#3a8ae8', '#e0f0ff', '#9a9a8a'], fog: ['#d8e8f4', 30, 180], fov: 40 });
  scene.add(mesh(G.plane(300, 300), mat.std('#ffffff', { map: stoneTexture('#a8a090', [40, 40], 15), roughness: 0.85 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const walls = ['#f4e0c0', '#f0c8b0', '#e0d8f0', '#c8e4f0', '#f8f0d0', '#e8c890', '#d8f0d0'];
  const roofs = ['#c8402a', '#2f8a4a', '#3a6a8a', '#d8603a'];
  for (const side of [-1, 1]) for (let i = 0; i < 14; i++) { const w = 3.4, h = 5 + (i * 7 % 4); const g = new THREE.Group(); g.position.set(side * 6.5, 0, 6 - i * 3.6); g.add(mesh(G.box(3.4, h, w), mat.std(walls[(i + (side > 0 ? 3 : 0)) % walls.length]), [0, h / 2, 0])); g.add(mesh(new THREE.ConeGeometry(2.6, 2, 4), mat.std(roofs[i % roofs.length], { flatShading: true }), [0, h + 1, 0], [0, Math.PI / 4, 0])); for (let j = 0; j < 2; j++) g.add(mesh(G.plane(0.8, 1.1), mat.std('#bfe0ff', { roughness: 0.1 }), [-side * 1.71, 2 + j * 2, 0], [0, -side * Math.PI / 2, 0], null, false)); scene.add(g); }
  // banners with the gold seal
  for (let i = 0; i < 6; i++) { const b = mesh(G.plane(1.0, 2.6), mat.cloth('#1f6a34', { side: THREE.DoubleSide }), [(i % 2 ? 1 : -1) * 4.75, 4.6, 2 - i * 7], [0, Math.PI / 2, 0]); b.add(mesh(G.cyl(0.3, 0.3, 0.02, 24), mat.metal('#e0b840'), [0, 0.6, 0.02], [Math.PI / 2, 0, 0], null, false)); scene.add(b); }
  const people = [];
  const r = rng(seed + 3);
  if (v !== 'guards') for (let i = 0; i < 14; i++) { const p = person(['townA', 'townB', 'townC'][i % 3]); p.position.set((r() - 0.5) * 7, 0, 4 - r() * 40); p.rotation.y = r() < 0.5 ? 0 : Math.PI; scene.add(p); people.push(p); }
  let train = null, statue = null; const guards = [];
  if (v === 'market') for (let i = 0; i < 6; i++) { const st = new THREE.Group(); st.position.set((i % 2 ? 1 : -1) * 3.4, 0, 2 - i * 4); st.add(mesh(G.box(2.2, 0.9, 1.2), mat.std('#8a5a3a'), [0, 0.45, 0])); st.add(mesh(G.box(2.6, 0.08, 1.6), mat.cloth(['#e8483a', '#3a8ad8', '#f0c83a'][i % 3]), [0, 2.0, 0], [0.15, 0, 0])); for (let k = 0; k < 6; k++) st.add(mesh(G.sph(0.12, 8, 6), mat.std(['#e83a2a', '#f0a02a', '#8ad83a'][k % 3]), [-0.8 + k * 0.32, 0.98, 0])); scene.add(st); }
  if (v === 'train') { train = new THREE.Group(); scene.add(train); for (let i = 0; i < 5; i++) { const car = mesh(G.box(2.4, 2.2, 6), mat.std(i ? '#1f6a34' : '#2a2a30', { metalness: 0.3, roughness: 0.4 }), [0, 1.5, -i * 6.4]); train.add(car); for (let k = 0; k < 4; k++) car.add(mesh(G.plane(0.9, 0.7), mat.glow('#fff0c0', 0.8), [1.21, 0.3, -2.1 + k * 1.4], [0, Math.PI / 2, 0], null, false)); car.add(mesh(G.box(2.5, 0.12, 6.05), mat.metal('#e0b840'), [0, 0.9, 0])); } train.add(mesh(G.cyl(0.4, 0.4, 1.4, 12), mat.std('#2a2a30'), [0, 3.2, 1.8])); for (const x of [-0.75, 0.75]) scene.add(mesh(G.box(0.12, 0.12, 300), mat.metal('#8a8a90'), [x, 0.06, 0])); }
  if (v === 'statue' || v === 'crowd') { statue = person('doom'); statue.scale.setScalar(4); statue.position.set(0, 1.2, -18); statue.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material = mat.metal('#c8a040', { roughness: 0.3 }); }); scene.add(statue); scene.add(mesh(G.box(3, 1.2, 3), mat.std('#e8e0d0'), [0, 0.6, -18])); }
  if (v === 'guards' || v === 'statue') for (let i = 0; i < 6; i++) { const g = person('doom', { metal: '#a8b0b8' }); g.position.set((i % 2 ? 1 : -1) * 3.2, 0, 1 - Math.floor(i / 2) * 5); g.rotation.y = (i % 2 ? -1 : 1) * Math.PI / 2; scene.add(g); guards.push(g); }
  brightRig(scene, { target: [0, 2, -8], size: 18 });
  return { scene, camera, update(t) {
    people.forEach((p, i) => { p.position.z += (p.rotation.y ? 1 : -1) * 0.012; p.userData.pose(walkPose(t + i, 0.8, 0.4)); p.userData.face({ mouthTilt: 0.15 }); });
    guards.forEach((g) => { g.userData.pose({ armL: [0.05, 0, 0.15], armR: [0.05, 0, -0.15] }); g.userData.face({ glow: 2.5, glowColor: '#ff4a3a' }); });
    if (statue) statue.userData.pose({ armR: [-0.4, 0, -1.2], elbowR: -0.5, armL: [0.05, 0, 0.15] });
    if (train) train.position.z = -20 + t * 12;
    const cams = { streets: { kind: 'track', target: [0, 2, -10], dist: 9, h: 2.6, ang: 0 }, train: { kind: 'low', target: [0, 2, -6], dist: 10, ang: 0.32 }, market: { kind: 'push', target: [0, 1.4, -6], dist: 9, h: 2.4, ang: 0.1 }, statue: { kind: 'low', target: [0, 6, -18], dist: 14, ang: 0.15 }, guards: { kind: 'track', target: [2.6, 1.8, -5], dist: 6, h: 1.8, ang: -0.45 }, crowd: { kind: 'crane', target: [0, 4, -18], dist: 18, h: 3, ang: 0 } };
    camRig(camera, t, ctx.len, cams[v] || cams.streets);
  } };
};
S.kingdom = (ctx, v, seed) => (v === 'crowd' && seed % 2 ? reuse(TZ.shotKingdom, { t0: 0.8, cam: null })(ctx) : S.town(ctx, v === 'crowd' ? 'crowd' : v, seed));

// Doombot factory
S.bots = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#0a1a2a', fog: ['#0f2a3a', 6, 40], fov: 38 });
  scene.add(mesh(G.plane(60, 60), mat.std('#2a3a4a', { metalness: 0.6, roughness: 0.3 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const bots = [];
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { const b = person('doom', { metal: '#b8c0c8' }); b.position.set((i - 3) * 1.6, 0, -row * 2.4); scene.add(b); bots.push([b, row, i]); scene.add(mesh(G.cyl(0.55, 0.6, 0.12, 20), mat.metal('#3a8a5a'), [(i - 3) * 1.6, 0.06, -row * 2.4])); }
  for (let i = 0; i < 6; i++) scene.add(mesh(G.box(0.3, 0.06, 20), mat.glow('#5affd0', 1.5), [(i - 2.5) * 3, 6, -4]));
  brightRig(scene, { target: [0, 1.5, -3], rim: '#5affd0', key: '#e8f4ff', size: 10, k: 0.9 });
  const T = v === 'wake' ? 0.8 : -1;
  return { scene, camera, update(t) {
    bots.forEach(([b, row, i]) => { const on = T < 0 ? 1 : smooth(T + (i + row) * 0.12, T + 0.2 + (i + row) * 0.12, t); b.userData.pose({ armL: [0.05, 0, 0.15], armR: [0.05, 0, -0.15], head: [0.2 * (1 - on), 0, 0] }); b.userData.face({ glow: 0.2 + on * 3, glowColor: '#ff4a3a' }); b.userData.J.cloak?.userData.update(t, 0.1, 0.3); });
    const cams = { line: { kind: 'track', target: [0, 1.6, -3], dist: 7, h: 2, ang: 0.3 }, wake: { kind: 'push', target: [0, 1.7, 0], dist: 5, h: 1.8, ang: 0 }, close: { kind: 'close', target: [0, 1.72, 0], dist: 4, ang: 0.2 } };
    camRig(camera, t, ctx.len, cams[v] || cams.line);
  } };
};

// rocket launch + cosmic rays
S.rocket = (ctx, v) => {
  if (v === 'rays') {
    const { scene, camera } = stage(ctx, { fov: 40 });
    cosmicBackdrop(scene, { seed: 21, colors: ['#ff3a9a', '#3affd0', '#ffd03a', '#7a3aff'], bright: 0.7 });
    const rk = new THREE.Group(); scene.add(rk);
    rk.add(mesh(G.cyl(0.6, 0.6, 5, 24), mat.metal('#e8ecf4', { roughness: 0.25 }), [0, 0, 0])); rk.add(mesh(G.cone(0.6, 1.6, 24), mat.std('#e83a3a'), [0, 3.3, 0]));
    for (let i = 0; i < 4; i++) rk.add(mesh(G.box(0.08, 1.4, 1.0), mat.std('#e83a3a'), [Math.cos(i * 1.57) * 0.6, -2, Math.sin(i * 1.57) * 0.6], [0, -i * 1.57, 0]));
    rk.rotation.z = -1.1;
    const r = rng(6); const ray = Array.from({ length: 400 }, () => [r(), r(), r(), r()]);
    const cols = ['#ff5ad0', '#5affe0', '#ffe05a'];
    for (let c = 0; c < 3; c++) scene.add(energy(cols[c], 140, (i, t, o) => { const [a, b, cc, d] = ray[i + c * 130]; const k = (t * (0.6 + d) + a) % 1; o.x = lerp(-18, 18, k); o.y = (b - 0.5) * 8 + Math.sin(k * 9 + i) * 0.3; o.z = (cc - 0.5) * 6; o.a = Math.sin(k * Math.PI); o.s = 1 + d * 2; }, 0.12));
    brightRig(scene, { target: [0, 0, 0], rim: '#ff5ad0', size: 6 });
    return { scene, camera, update(t) { rk.position.y = Math.sin(t * 8) * 0.04; rk.rotation.x = Math.sin(t * 6) * 0.03; camRig(camera, t, ctx.len, { kind: 'orbit', target: [0, 0, 0], dist: 10, h: 1.5, ang: 0.6, shake: 0.04 }); } };
  }
  const { scene, camera } = stage(ctx, { sky: ['#2a7ae8', '#d8f0ff', '#8a9a7a'], fog: ['#d8e8f4', 40, 300], fov: 40 });
  ground(scene, '#c8b890', 600);
  const rk = new THREE.Group(); scene.add(rk);
  rk.add(mesh(G.cyl(1.2, 1.2, 12, 24), mat.metal('#e8ecf4', { roughness: 0.25 }), [0, 6, 0])); rk.add(mesh(G.cone(1.2, 3.4, 24), mat.std('#e83a3a'), [0, 13.7, 0]));
  for (let i = 0; i < 4; i++) rk.add(mesh(G.box(0.16, 3, 2), mat.std('#e83a3a'), [Math.cos(i * 1.57) * 1.2, 1.5, Math.sin(i * 1.57) * 1.2], [0, -i * 1.57, 0]));
  scene.add(mesh(G.box(1.2, 18, 1.2), mat.std('#e8a83a'), [4, 9, 0]));
  const fire = auto(makeFire(4, 2)); fire.rotation.x = Math.PI; scene.add(fire);
  const r = rng(2); const sm = Array.from({ length: 80 }, () => [r(), r(), r()]);
  scene.add(auto(makeParticles(80, (i, t, o) => { const [a, b, c] = sm[i]; const k = (t * 0.5 + a) % 1; o.x = (b - 0.5) * 3 * (1 + k * 6); o.y = 0.5 + k * 2; o.z = (c - 0.5) * 3 * (1 + k * 6); o.a = (1 - k) * 0.5; o.s = 4 + k * 10; }, { color: '#f4f0ea', size: 1.0, texture: smokeTexture(3), additive: false })));
  brightRig(scene, { target: [0, 8, 0], size: 20 });
  return { scene, camera, update(t) { const lift = Math.max(0, t - 0.6); rk.position.y = lift * lift * 2.5; fire.position.y = rk.position.y - 0.5; fire.userData.power = 1; camRig(camera, t, ctx.len, { kind: 'low', target: [0, 8 + rk.position.y * 0.7, 0], dist: 30, ang: 0.5, shake: 0.08 }); } };
};

// the Fantastic Four (pose on a rooftop) / clash with Doom on a city street
function team(scene, at = [0, 0, 0]) {
  const kinds = ['stretch', 'sue', 'rock', 'flame'];
  return kinds.map((k, i) => { const p = person(k); p.position.set(at[0] + (i - 1.5) * 1.5, at[1], at[2]); scene.add(p); return p; });
}
S.ff = (ctx, v) => {
  const { scene, camera } = stage(ctx, { sky: ['#2a6ae8', '#ffd8c0', '#8a9ab0'], fog: ['#e8d8d0', 40, 260], fov: 40 });
  ground(scene, '#5a6070', 400);
  const r = rng(8);
  for (let i = 0; i < 70; i++) { const w = 6 + r() * 8, h = 15 + r() * 60; scene.add(mesh(G.box(w, h, w), mat.std(['#c8d4e0', '#e8dcc8', '#a8b8c8', '#f0e8d8'][i % 4], { metalness: 0.2, roughness: 0.5 }), [(r() - 0.5) * 160, h / 2, -30 - r() * 120])); }
  const four = team(scene, v === 'clash' ? [-1, 0, 2] : [0, 0, 0]);
  four.forEach((p) => { p.rotation.y = v === 'clash' ? Math.PI * 0.85 : 0; });
  const d = v === 'clash' ? person('doom') : null;
  let beam = null;
  if (d) { d.position.set(1.5, 0, -4); d.rotation.y = -0.3; scene.add(d); beam = energy('#7affc0', 120, (i, t, o) => { const k = ((t * 2 + i / 120) % 1); const hp = d.userData.J.handR.getWorldPosition(new THREE.Vector3()); o.x = lerp(hp.x, -1, k); o.y = lerp(hp.y, 1.4, k) + Math.sin(i) * 0.1; o.z = lerp(hp.z, 1.5, k); o.a = t > 0.8 ? 1 - k * 0.5 : 0; o.s = 1.4; }, 0.12); scene.add(beam); }
  brightRig(scene, { target: [0, 1.4, 0], size: 8, rim: '#5a9aff' });
  return { scene, camera, update(t) {
    const P = [{ armL: [-0.3, 0, 1.2], armR: [-0.3, 0, -1.2], elbowL: -0.1, elbowR: -0.1 }, { armL: [-1.2, 0, 0.3], elbowL: -0.2, armR: [0.05, 0, -0.2] }, { armL: [-0.4, 0, 0.5], elbowL: -1.4, armR: [-0.4, 0, -0.5], elbowR: -1.4, hipY: -0.08 }, { armR: [-2.6, 0, -0.2], elbowR: -0.1, armL: [0.05, 0, 0.2] }];
    four.forEach((p, i) => { p.userData.pose(P[i]); p.userData.face({ brow: v === 'clash' ? 0.3 : 0.05, mouthTilt: v === 'clash' ? 0 : 0.2 }); });
    if (d) doomPose(d, t, { pose: { armR: [-1.5, 0, -0.1], elbowR: -0.1, armL: [-0.3, 0, 0.4] }, glow: 2.4, wind: 0.6 });
    camRig(camera, t, ctx.len, v === 'clash' ? { kind: 'orbit', target: [0, 1.4, -1], dist: 8, h: 1.8, ang: 1.0, shake: 0.02 } : { kind: 'low', target: [0, 1.5, 0], dist: 6.5, ang: 0 });
  } };
};

// the time platform
S.time = (ctx) => {
  const { scene, camera } = stage(ctx, { bg: '#0a1030', fov: 38 });
  scene.add(mesh(G.plane(40, 40), mat.std('#2a3050', { metalness: 0.6, roughness: 0.3 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  scene.add(mesh(G.cyl(2.4, 2.6, 0.3, 40), mat.metal('#c8d0e0'), [0, 0.15, 0]));
  const rings = []; for (let i = 0; i < 3; i++) { const r = mesh(G.torus(2.6 + i * 0.3, 0.06, 8, 64), mat.glow(['#5affd0', '#7a8aff', '#ff7ad0'][i], 2.5), [0, 1.5, 0]); scene.add(r); rings.push(r); }
  const four = team(scene, [0, 0.3, 0]); four.forEach((p, i) => { p.position.x = (i - 1.5) * 0.9; p.scale.setScalar(0.9); });
  const flash = glow('#e0f0ff', 0.1); flash.position.set(0, 1.5, 0); scene.add(flash);
  const d = person('doom'); d.position.set(4, 0, -1.5); d.rotation.y = -1.0; scene.add(d);
  brightRig(scene, { target: [0, 1, 0], rim: '#7a8aff', size: 6 });
  return { scene, camera, update(t) {
    rings.forEach((r, i) => { r.rotation.x = t * (1 + i * 0.6); r.rotation.y = t * (0.7 - i * 0.3); });
    const go = smooth(ctx.len * 0.55, ctx.len * 0.8, t);
    flash.scale.setScalar(go * 12 * (1 - smooth(ctx.len * 0.8, ctx.len, t))); four.forEach((p) => { p.visible = go < 0.7; p.userData.pose({ armL: [0.05, 0, 0.2], armR: [0.05, 0, -0.2] }); });
    doomPose(d, t, { pose: { armR: [-1.1, 0, -0.2], elbowR: -0.2, armL: [0.05, 0, 0.15] }, glow: 2 });
    camRig(camera, t, ctx.len, { kind: 'orbit', target: [0.5, 1.3, 0], dist: 8, h: 2.2, ang: 0.5 });
  } };
};

// pirate ship / treasure
S.pirate = (ctx, v) => {
  const { scene, camera } = stage(ctx, { sky: ['#3a5ad8', '#ffb07a', '#2a5a8a'], fog: ['#e8b8a0', 40, 300], fov: 40 });
  const sea = mesh(G.plane(800, 800, 80, 80), mat.std('#1f6ab8', { roughness: 0.2, metalness: 0.3, flatShading: true }), [0, 0, 0], [-Math.PI / 2, 0, 0]); scene.add(sea);
  const ship = new THREE.Group(); scene.add(ship);
  ship.add(mesh(G.box(3, 1.6, 10), mat.std('#6a3a1a'), [0, 0.6, 0])); ship.add(mesh(G.box(3.2, 0.2, 10.2), mat.std('#8a5a2a'), [0, 1.45, 0])); ship.add(mesh(G.box(3, 1.2, 2.4), mat.std('#6a3a1a'), [0, 2.0, -3.8]));
  for (const [z, h] of [[2.5, 9], [-1, 11]]) { ship.add(mesh(G.cyl(0.12, 0.14, h, 8), mat.std('#4a2a10'), [0, 1.5 + h / 2, z])); ship.add(mesh(G.plane(4, 3.6, 4, 4), mat.cloth('#f4ecd8', { side: THREE.DoubleSide }), [0, 1.5 + h * 0.62, z + 0.1])); }
  ship.add(mesh(G.plane(1.2, 0.8), mat.cloth('#101010', { side: THREE.DoubleSide }), [0.6, 12.8, -1]));
  const chest = new THREE.Group(); chest.position.set(0, 1.55, 1.5); ship.add(chest);
  chest.add(mesh(G.box(1, 0.6, 0.7), mat.std('#5a2a1a'), [0, 0.3, 0])); chest.add(mesh(G.box(1.02, 0.08, 0.72), mat.metal('#e0b840'), [0, 0.6, 0]));
  for (let i = 0; i < 20; i++) chest.add(mesh(G.cyl(0.07, 0.07, 0.02, 12), mat.metal('#ffd040'), [(i % 5 - 2) * 0.17, 0.62 + Math.floor(i / 5) * 0.03, (i % 3 - 1) * 0.15], [Math.PI / 2, 0, i]));
  const gem = mesh(G.sph(0.1, 12, 8), mat.glow('#5affd0', 3), [0, 0.8, 0]); chest.add(gem); const gl = glow('#ffe080', 1.6, 0.8); gl.position.y = 0.8; chest.add(gl);
  const sun = glow('#ffd8a0', 80, 0.8); sun.position.set(80, 20, -300); scene.add(sun);
  brightRig(scene, { target: [0, 2, 0], key: '#ffd8b0', rim: '#ff9a6a', size: 10 });
  const pos = sea.geometry.attributes.position; const base = Float32Array.from(pos.array);
  return { scene, camera, update(t) {
    for (let i = 0; i < pos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; pos.setZ(i, Math.sin(x * 0.05 + t) * 0.6 + Math.cos(y * 0.07 + t * 1.3) * 0.5); }
    pos.needsUpdate = true; sea.geometry.computeVertexNormals();
    ship.rotation.z = Math.sin(t * 0.8) * 0.04; ship.rotation.x = Math.sin(t * 0.6) * 0.03; ship.position.y = Math.sin(t * 0.9) * 0.15;
    camRig(camera, t, ctx.len, v === 'chest' ? { kind: 'push', target: [0, 2.0, 1.5], dist: 3.4, h: 3.0, ang: 0.5 } : { kind: 'orbit', target: [0, 4, 0], dist: 22, h: 5, ang: 0.8 });
  } };
};

// chessboard of rivals
S.chess = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#1a2048', fov: 34 });
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#2a3a5a' : '#e8e0d0'; g.fillRect(i * 64, j * 64, 64, 64); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  scene.add(mesh(G.box(8.4, 0.3, 8.4), mat.std('#6a3a1a'), [0, -0.15, 0])); scene.add(mesh(G.plane(8, 8), mat.std('#ffffff', { map: tex, roughness: 0.3 }), [0, 0.01, 0], [-Math.PI / 2, 0, 0]));
  const pieces = [];
  for (let i = 0; i < 8; i++) for (const [row, col] of [[-3.5, '#2f8a4a'], [3.5, '#2f6ad8']]) { const p = new THREE.Group(); p.position.set(-3.5 + i, 0, row); p.add(mesh(G.cyl(0.25, 0.32, 0.15, 16), mat.metal(col, { roughness: 0.3 }), [0, 0.08, 0])); p.add(mesh(G.cyl(0.12, 0.2, 0.6, 16), mat.metal(col, { roughness: 0.3 }), [0, 0.45, 0])); p.add(mesh(G.sph(0.18), mat.metal(col), [0, 0.85, 0])); scene.add(p); pieces.push(p); }
  const king = TZ.maskProp(0.35); king.position.set(0.5, 0.6, -1); scene.add(king);
  const rival = new THREE.Group(); rival.position.set(-0.5, 0, 1); rival.add(mesh(G.cyl(0.3, 0.38, 0.2, 16), mat.metal('#2f6ad8'), [0, 0.1, 0])); rival.add(mesh(G.cyl(0.15, 0.26, 1.0, 16), mat.metal('#2f6ad8'), [0, 0.7, 0])); rival.add(mesh(G.sph(0.25), mat.metal('#5a9aff'), [0, 1.35, 0])); scene.add(rival);
  brightRig(scene, { target: [0, 0.5, 0], rim: '#5affa0', size: 6 });
  return { scene, camera, update(t) { king.position.y = 0.55 + Math.sin(t * 1.5) * 0.05; king.rotation.y = Math.sin(t * 0.7) * 0.3; camRig(camera, t, ctx.len, v === 'close' ? { kind: 'push', target: [0.5, 0.6, -1], dist: 2.4, h: 1.0, ang: 0.3 } : { kind: 'orbit', target: [0, 0.4, 0], dist: 9, h: 5, ang: 0.4 }); } };
};

// sorcery: the Unthinkable ritual
S.ritual = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#2a0a2a', fog: ['#3a0a3a', 6, 30], fov: 38 });
  scene.add(mesh(G.plane(40, 40), mat.std('#3a2a3a', { roughness: 0.6 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const disc = runeDisc('#ff3a6a', 7, 21); disc.position.y = 0.03; scene.add(disc);
  const d = person('doom'); d.position.set(0, 0, -1.5); scene.add(d);
  const val = person('valeria'); val.position.set(0, 0, 1.2); val.rotation.y = Math.PI; scene.add(val);
  const demons = [];
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const a = -0.8 + i * 0.8; g.position.set(Math.sin(a) * 5, -6, -4 - Math.cos(a) * 1.5); g.add(mesh(G.sph(1.1, 24, 16), mat.std('#c8203a', { emissive: '#4a0010', emissiveIntensity: 0.6 }), [0, 3.4, 0], [0, 0, 0], [0.9, 1.2, 0.85])); for (const sx of [1, -1]) { g.add(mesh(G.cone(0.2, 1.2, 10), mat.std('#2a0505'), [sx * 0.55, 4.5, 0], [0, 0, -sx * 0.5])); g.add(mesh(G.sph(0.09), mat.glow('#ffd23a', 4), [sx * 0.35, 3.6, 0.9])); } g.add(mesh(G.sph(2, 20, 14), mat.std('#8a1028'), [0, 1.3, -0.4], [0, 0, 0], [1.4, 0.9, 0.8])); scene.add(g); demons.push(g); }
  const red = new THREE.PointLight('#ff2a5a', 20, 20, 1.2); red.position.set(0, 2, 0); scene.add(red);
  const aura = glow('#ff3a6a', 0.1); aura.position.set(0, 1.4, -1.5); scene.add(aura);
  brightRig(scene, { target: [0, 1.2, 0], key: '#ffd0e0', rim: '#ff3a8a', k: 0.8, size: 6 });
  return { scene, camera, update(t) {
    disc.rotation.z = t * 0.4;
    const rise = v === 'demons' ? smooth(0, 2, t) : v === 'wide' ? 0.2 : v === 'power' ? 1 : 0.5;
    demons.forEach((g, i) => { g.position.y = lerp(-6, -0.5, rise) + Math.sin(t + i) * 0.1; });
    doomPose(d, t, { pose: { armL: [-0.6, 0, 2.0], armR: [-0.6, 0, -2.0], elbowL: -0.3, elbowR: -0.3, head: [-0.2, 0, 0] }, glow: v === 'power' ? 5 : 2, wind: 0.8 });
    val.userData.pose({ armL: [-0.6, 0, 0.6], armR: [-0.6, 0, -0.6], elbowL: -0.6, elbowR: -0.6, head: [-0.1, 0, 0] }); val.userData.face({ browUp: 0.9, mouthOpen: 2, lid: 0.05 });
    val.visible = v !== 'power';
    aura.scale.setScalar(v === 'power' ? 5 + Math.sin(t * 9) : 1.5); red.intensity = 20 + Math.sin(t * 11) * 4;
    const cams = { wide: { kind: 'crane', target: [0, 1.2, 0], dist: 9, h: 2.4, ang: 0.3 }, valeria: { kind: 'orbit', target: [0, 1.5, 0], dist: 4.2, h: 1.6, ang: 1.57 }, demons: { kind: 'low', target: [0, 3, -3], dist: 8, ang: 0.2 }, power: { kind: 'push', target: [0, 1.6, -1.5], dist: 4, h: 1.6, ang: 0.15, shake: 0.02 } };
    camRig(camera, t, ctx.len, cams[v] || cams.wide);
  } };
};

// Doom with the newborn Valeria
S.baby = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#3a3a5a', fov: 34 });
  scene.add(mesh(G.box(10, 5, 10), mat.std('#8a90c0', { side: THREE.BackSide }), [0, 2.5, 0]));
  const d = person('doom'); scene.add(d);
  const baby = new THREE.Group(); baby.add(mesh(G.cap(0.12, 0.25, 12), mat.cloth('#f8f8ff'), [0, 0, 0], [Math.PI / 2, 0, 0])); baby.add(mesh(G.sph(0.11), mat.skin('#f4d0b8'), [0, 0.05, 0.2]));
  baby.scale.setScalar(0.8); scene.add(baby);
  const halo = glow('#ffe0a0', 2.4, 0.7); scene.add(halo);
  brightRig(scene, { target: [0, 1.4, 0], key: '#fff0d8', rim: '#ffd27a', size: 4 });
  return { scene, camera, update(t) {
    doomPose(d, t, { pose: { armL: [-1.0, 0.5, 0.2], elbowL: -1.5, armR: [-1.0, -0.5, -0.2], elbowR: -1.5, head: [0.4, 0, 0] }, glow: 0.8, wind: 0.1 });
    d.updateMatrixWorld(true); const a = d.userData.J.handL.getWorldPosition(new THREE.Vector3()), b = d.userData.J.handR.getWorldPosition(new THREE.Vector3());
    baby.position.copy(a.add(b).multiplyScalar(0.5)).add(new THREE.Vector3(0, 0.08, 0)); halo.position.copy(baby.position); halo.scale.setScalar(v === 'light' ? 2.4 + smooth(0, 2, t) * 1.5 : 1.8);
    camRig(camera, t, ctx.len, v === 'light' ? { kind: 'close', target: [0, 1.5, 0.2], dist: 4.2, ang: 0.4 } : { kind: 'push', target: [0, 1.5, 0], dist: 3.8, h: 1.6, ang: 0.5 });
  } };
};

// Mephisto's realm: fall, mother, gate, duel, Strange
S.hell = (ctx, v) => {
  const { scene, camera } = stage(ctx, { sky: ['#3a0a1a', '#ff5a1a', '#2a0505'], fog: ['#6a1a10', 8, 60], fov: 40 });
  ground(scene, '#3a1010', 200, 0, { emissive: '#3a0800', emissiveIntensity: 0.5 });
  const r = rng(11);
  for (let i = 0; i < 26; i++) { const h = 4 + r() * 12; scene.add(mesh(G.cone(1 + r() * 2, h, 6), mat.std('#2a0a0a', { flatShading: true }), [(r() - 0.5) * 60, h / 2, -8 - r() * 40], [0, r() * 3, (r() - 0.5) * 0.2])); }
  for (let i = 0; i < 10; i++) { const f = auto(makeFire(1.4 + r(), i)); f.position.set((r() - 0.5) * 30, 0, -6 - r() * 20); scene.add(f); }
  const r2 = rng(4); const em = Array.from({ length: 200 }, () => [r2(), r2(), r2()]);
  scene.add(auto(makeParticles(200, (i, t, o) => { const [a, b, c] = em[i]; const k = (t * 0.2 + a) % 1; o.x = (b - 0.5) * 30; o.y = k * 12; o.z = -c * 30; o.a = Math.sin(k * Math.PI); o.s = 0.8; }, { color: '#ffb04a', size: 0.08 })));
  const actors = [];
  const ghost = person('cynthia'); ghost.traverse((o) => { if (o.material?.isMeshStandardMaterial) { o.material = mat.glow('#7affc0', 1.2); o.material.transparent = true; o.material.opacity = 0.75; } });
  if (v === 'fall' || v === 'mother' || v === 'strange') { ghost.position.set(0, v === 'fall' ? 8 : 1, -3); scene.add(ghost); actors.push(ghost); }
  const meph = new THREE.Group(); meph.position.set(0, 0, -12); meph.add(mesh(G.sph(2.2, 24, 16), mat.std('#c8102a', { emissive: '#4a0010', emissiveIntensity: 0.6 }), [0, 7, 0], [0, 0, 0], [0.9, 1.2, 0.85])); for (const sx of [1, -1]) { meph.add(mesh(G.cone(0.4, 2.6, 10), mat.std('#1a0505'), [sx * 1.2, 9.4, 0], [0, 0, -sx * 0.5])); meph.add(mesh(G.sph(0.18), mat.glow('#ffe23a', 4), [sx * 0.7, 7.3, 1.9])); } meph.add(mesh(G.sph(4, 20, 14), mat.std('#8a0a1a'), [0, 2.6, -0.6], [0, 0, 0], [1.3, 0.9, 0.8]));
  if (v !== 'fall') scene.add(meph);
  let d = null, st = null;
  if (v === 'duel' || v === 'strange' || v === 'gate') { d = person('doom'); d.position.set(-0.8, 0, 2); d.rotation.y = Math.PI; scene.add(d); }
  if (v === 'strange') { st = person('strange'); st.position.set(1.2, 0, 2); st.rotation.y = Math.PI; scene.add(st); }
  const gate = v === 'gate' ? new THREE.Group() : null;
  if (gate) { gate.position.set(0, 0, -6); for (const x of [-4, 4]) gate.add(mesh(G.box(1.6, 12, 1.6), mat.std('#2a0a0a'), [x, 6, 0])); gate.add(mesh(G.torus(4, 0.8, 8, 24, Math.PI), mat.std('#2a0a0a'), [0, 12, 0])); const portal = mesh(G.plane(6.4, 12), mat.glow('#ff3a1a', 1.5), [0, 6, -0.2], [0, 0, 0], null, false); gate.add(portal); scene.add(gate); }
  const beam = energy('#7affc0', 160, (i, t, o) => { if (!d) { o.a = 0; return; } const k = ((t * 2.2 + i / 160) % 1); const hp = d.userData.J.handR.getWorldPosition(new THREE.Vector3()); o.x = lerp(hp.x, 0, k); o.y = lerp(hp.y, 7, k) + Math.sin(i * 3) * 0.2; o.z = lerp(hp.z, -11, k); o.a = v === 'duel' || v === 'strange' ? 1 : 0; o.s = 1.6; }, 0.14);
  scene.add(beam);
  const lit = new THREE.PointLight('#ff6a2a', 30, 40, 1.2); lit.position.set(0, 6, 0); scene.add(lit);
  brightRig(scene, { target: [0, 2, -2], key: '#ffc8a0', rim: '#ff3a1a', sky: '#ff9a6a', ground: '#3a0a0a', k: 0.9, size: 10 });
  return { scene, camera, update(t) {
    if (v === 'fall') { ghost.position.y = Math.max(0.5, 8 - t * 2.4); ghost.rotation.z = t * 0.4; ghost.userData.pose({ armL: [-2.6, 0, 0.5], armR: [-2.6, 0, -0.5] }); ghost.userData.face({ browUp: 1, mouthOpen: 2.5 }); }
    if (v === 'mother' || v === 'strange') { ghost.position.y = 1 + Math.sin(t * 1.5) * 0.15 + (v === 'strange' ? smooth(ctx.len * 0.5, ctx.len, t) * 3 : 0); ghost.userData.pose({ armL: [-0.6, 0, 0.8], armR: [-0.6, 0, -0.8] }); ghost.userData.face({ lid: 0.4, browUp: 0.5 }); }
    meph.position.y = Math.sin(t * 0.8) * 0.3;
    if (d) doomPose(d, t, { pose: v === 'gate' ? { armL: [0.05, 0, 0.15], armR: [0.05, 0, -0.15] } : { armR: [-1.6, 0, -0.1], elbowR: -0.1, armL: [-0.6, 0, 0.6] }, glow: 2.5, wind: 0.9 });
    if (st) { st.userData.pose({ armL: [-1.5, 0, 0.3], elbowL: -0.2, armR: [-1.2, 0, -0.4], elbowR: -0.5 }); st.userData.face({ brow: 0.3 }); st.userData.J.cloak?.userData.update(t, 0.9, 0.4); }
    const cams = { fall: { kind: 'crane', target: [0, 3, -3], dist: 9, h: 2, ang: 0.2 }, mother: { kind: 'push', target: [0, 1.8, -3], dist: 4.5, h: 1.8, ang: 0.3 }, gate: { kind: 'push', target: [0, 4.5, -6], dist: 15, h: 3.5, ang: 0.35 }, duel: { kind: 'orbit', target: [0, 3, -4], dist: 12, h: 2.5, ang: 0.6, shake: 0.03 }, strange: { kind: 'track', target: [0, 1.8, 0], dist: 6, h: 1.8, ang: 2.8 } };
    camRig(camera, t, ctx.len, cams[v] || cams.duel);
  } };
};

// the mother's soul set free
S.heaven = (ctx) => {
  const { scene, camera } = stage(ctx, { sky: ['#8ab8ff', '#fff4d8', '#ffffff'], fog: ['#fff0dc', 10, 120], fov: 40 });
  const r = rng(3);
  for (let i = 0; i < 40; i++) scene.add(mesh(G.sph(3 + r() * 4, 14, 10), mat.std('#ffffff', { roughness: 1 }), [(r() - 0.5) * 80, -6 + r() * 3, -10 - r() * 60], [0, 0, 0], [1.6, 0.6, 1]));
  const ghost = person('cynthia'); ghost.traverse((o) => { if (o.material?.isMeshStandardMaterial) { o.material = mat.glow('#ffe8b0', 1.4); o.material.transparent = true; o.material.opacity = 0.85; } }); scene.add(ghost);
  const halo = glow('#fff0c0', 6, 0.8); scene.add(halo);
  const rays = new THREE.Group(); scene.add(rays); for (let i = 0; i < 12; i++) rays.add(mesh(G.plane(0.6, 40), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [0, 20, -6], [0, 0, (i - 6) * 0.08], null, false));
  brightRig(scene, { target: [0, 2, 0], key: '#fff4e0', rim: '#ffd27a', size: 6 });
  return { scene, camera, update(t) { ghost.position.y = t * 0.7; ghost.userData.pose({ armL: [-0.4, 0, 1.0], armR: [-0.4, 0, -1.0], head: [-0.3, 0, 0] }); ghost.userData.face({ lid: 0.5, mouthTilt: 0.25, mouthW: 1.2 }); halo.position.set(0, ghost.position.y + 1.6, -0.5); camRig(camera, t, ctx.len, { kind: 'crane', target: [0, 1.5 + t * 0.5, 0], dist: 6, h: 1.5, ang: 0.2 }); } };
};

// stealing cosmic power
S.beyonder = (ctx, v) => {
  const { scene, camera } = stage(ctx, { fov: 38 });
  cosmicBackdrop(scene, { seed: 31, colors: ['#ffd27a', '#ff5ad0', '#5ad8ff', '#8a3aff'], bright: 0.7 });
  const d = person(v === 'power' ? 'godDoom' : 'doom'); scene.add(d);
  const being = new THREE.Group(); being.position.set(0, 3, -7); scene.add(being);
  const bm = mat.glow('#fff0c0', 2.5); const body = person('stretch'); body.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material = bm; }); body.scale.setScalar(3.2); being.add(body); body.position.y = -4;
  being.add(glow('#ffe8a0', 16, 0.6));
  if (v === 'power') being.visible = false;
  const r = rng(7); const st = Array.from({ length: 300 }, () => [r(), r(), r()]);
  scene.add(energy('#ffe08a', 300, (i, t, o) => { const [a, b, c] = st[i]; if (v === 'power') { const k = (t * 0.6 + a) % 1; const ang = b * 6.28; o.x = Math.cos(ang) * k * 6; o.y = 1.4 + (c - 0.5) * 3 * k; o.z = Math.sin(ang) * k * 6; o.a = 1 - k; o.s = 1.5; return; } const k = (t * 0.7 + a) % 1; o.x = lerp((b - 0.5) * 3, 0, k); o.y = lerp(3 + (c - 0.5) * 4, 1.5, k); o.z = lerp(-6.5, 0, k); o.a = Math.sin(k * Math.PI); o.s = 1.4; }, 0.1));
  const aura = glow('#ffd27a', 0.1, 0.8); aura.position.set(0, 1.4, 0); scene.add(aura);
  brightRig(scene, { target: [0, 1.5, 0], key: '#fff4e0', rim: '#ff5ad0', size: 6 });
  return { scene, camera, update(t) {
    const p = v === 'power' ? 1 : smooth(0, ctx.len, t);
    d.position.y = v === 'power' ? 0.6 + Math.sin(t * 1.2) * 0.15 : 0;
    doomPose(d, t, { pose: { armL: [-0.4, 0, 1.6], armR: [-0.4, 0, -1.6], elbowL: -0.2, elbowR: -0.2, head: [-0.25, 0, 0] }, glow: 2 + p * 4, wind: 1.0 });
    aura.scale.setScalar(2 + p * 6 + Math.sin(t * 8) * 0.3);
    bm.emissiveIntensity = 2.5 * (1 - p * 0.7);
    camRig(camera, t, ctx.len, v === 'power' ? { kind: 'low', target: [0, 2, 0], dist: 6, ang: 0.3 } : { kind: 'orbit', target: [0, 2, -3], dist: 10, h: 2, ang: 0.7 });
  } };
};

// worlds colliding / shattering (Secret Wars 2015)
S.worlds = (ctx, v) => {
  const { scene, camera } = stage(ctx, { fov: 40 });
  cosmicBackdrop(scene, { seed: 41, colors: ['#ff5a3a', '#5ad8ff', '#ffd27a', '#aa3aff'], bright: 0.6 });
  const planet = (col, land) => { const g = new THREE.Group(); g.add(mesh(G.sph(4, 48, 32), mat.std(col, { roughness: 0.6 }))); const r = rng(col.length * 7); for (let i = 0; i < 14; i++) { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u); g.add(mesh(G.sph(1 + r(), 12, 8), mat.std(land, { flatShading: true }), [Math.cos(a) * s * 3.4, u * 3.4, Math.sin(a) * s * 3.4], [0, 0, 0], [1, 0.4, 1])); } g.add(glow('#8ad8ff', 11, 0.35)); return g; };
  const a = planet('#2a6ad8', '#5ab84a'), b = planet('#d84a2a', '#e8c86a'); scene.add(a, b);
  const shards = [];
  if (v === 'shatter') { const r = rng(5); for (let i = 0; i < 60; i++) { const s = mesh(new THREE.TetrahedronGeometry(0.4 + r() * 0.9), mat.std(['#2a6ad8', '#5ab84a', '#d84a2a', '#e8c86a'][i % 4], { flatShading: true })); s.userData.v = [(r() - 0.5) * 6, (r() - 0.5) * 6, (r() - 0.5) * 6]; scene.add(s); shards.push(s); } }
  const flash = glow('#ffffff', 0.1); scene.add(flash);
  brightRig(scene, { target: [0, 0, 0], rim: '#ff8a5a', size: 12 });
  return { scene, camera, update(t) {
    const k = v === 'shatter' ? 1 : smooth(0, ctx.len, t);
    a.position.set(lerp(-14, -4.2, k), 0, 0); b.position.set(lerp(14, 4.2, k), 0.5, -1); a.rotation.y = t * 0.2; b.rotation.y = -t * 0.25;
    if (v === 'shatter') { a.visible = b.visible = t < 0.3; shards.forEach((s) => { const [x, y, z] = s.userData.v; s.position.set(x * t, y * t, z * t); s.rotation.set(t * x, t * y, 0); }); flash.scale.setScalar(Math.max(0, 30 - t * 20)); }
    camRig(camera, t, ctx.len, { kind: v === 'shatter' ? 'pull' : 'push', target: [0, 0, 0], dist: 22, h: 3, ang: 0.2, shake: v === 'shatter' ? 0.15 : 0.02 });
  } };
};

// Battleworld: a patchwork of floating realms under God Emperor Doom
S.battle = (ctx, v, seed) => {
  const { scene, camera } = stage(ctx, { fov: 42 });
  cosmicBackdrop(scene, { seed: 51, colors: ['#5ad8ff', '#ffd27a', '#ff5ad0', '#5affa0'], bright: 0.6 });
  const r = rng(13);
  const biomes = [['#5ab84a', '#2a7a3a'], ['#e8c86a', '#c89a3a'], ['#eef4fc', '#a8c8e8'], ['#c84a2a', '#ffb03a'], ['#7a8a9a', '#c8d0d8'], ['#8a5ad8', '#5ad8ff']];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.28 + r() * 0.3, R = 14 + r() * 26; const g = new THREE.Group(); g.position.set(Math.cos(a) * R, -4 + r() * 6, Math.sin(a) * R - 10);
    const [top, side] = biomes[i % biomes.length]; const w = 6 + r() * 6;
    g.add(mesh(G.cyl(w, w * 0.4, 4, 7), mat.std(side, { flatShading: true }), [0, -2, 0])); g.add(mesh(G.cyl(w, w, 0.4, 7), mat.std(top, { flatShading: true }), [0, 0.2, 0]));
    for (let k = 0; k < 6; k++) { const h = 1 + r() * 4; g.add(mesh(i % 6 === 4 ? G.box(1, h, 1) : G.cone(0.8, h, 6), mat.std(i % 6 === 3 ? '#3a1a1a' : side, { flatShading: true }), [(r() - 0.5) * w, h / 2 + 0.4, (r() - 0.5) * w])); }
    scene.add(g);
  }
  // central island with a colossal statue of Doom
  scene.add(mesh(G.cyl(9, 3, 7, 9), mat.std('#8a7a6a', { flatShading: true }), [0, -3.5, -10])); scene.add(mesh(G.cyl(9, 9, 0.5, 9), mat.std('#5ab84a'), [0, 0.25, -10]));
  const statue = person('godDoom'); statue.scale.setScalar(5); statue.position.set(0, 0.5, -12); statue.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material = mat.metal(o.material.color.getHSL({}).l > 0.6 ? '#f0e8d8' : '#d8b040', { roughness: 0.25 }); }); scene.add(statue);
  const halo = glow('#ffe08a', 26, 0.5); halo.position.set(0, 12, -14); scene.add(halo);
  brightRig(scene, { target: [0, 3, -10], key: '#fff0d8', rim: '#5ad8ff', size: 30 });
  return { scene, camera, update(t) {
    statue.userData.pose({ armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9] });
    const cams = { low: { kind: 'low', target: [0, 8, -12], dist: 22, ang: 0.15 }, orbit: { kind: 'orbit', target: [0, 4, -10], dist: 40, h: 12, ang: 0.4 }, wide: { kind: 'pull', target: [0, 2, -10], dist: 45, h: 18, ang: -0.3 } };
    camRig(camera, t, ctx.len, cams[v] || { kind: pickKind(seed), target: [0, 4, -10], dist: 38, h: 10 });
  } };
};

// God Doom versus Reed
S.godfight = (ctx, v) => {
  const { scene, camera } = stage(ctx, { fov: 38 });
  cosmicBackdrop(scene, { seed: 61, colors: ['#ffd27a', '#3a8aff', '#ff5ad0'], bright: 0.6 });
  scene.add(mesh(G.cyl(6, 6.5, 0.5, 40), mat.std('#d8d0e8', { metalness: 0.5, roughness: 0.25 }), [0, -0.25, 0]));
  const d = person('godDoom'); d.position.set(1.4, 0, 0); d.rotation.y = -1.3; scene.add(d);
  const reed = person('stretch'); reed.position.set(-1.6, 0, 0.2); reed.rotation.y = 1.3; scene.add(reed);
  const gold = energy('#ffd27a', 120, (i, t, o) => { const k = ((t * 2.4 + i / 120) % 1); o.x = lerp(1.0, -0.2, k); o.y = 1.5 + Math.sin(i * 7 + t * 9) * 0.15; o.z = 0.1; o.a = v === 'fall' ? 0 : 1; o.s = 1.6; }, 0.12);
  const blue = energy('#5ab8ff', 120, (i, t, o) => { const k = ((t * 2.4 + i / 120) % 1); o.x = lerp(-1.2, -0.2, k); o.y = 1.5 + Math.cos(i * 5 + t * 9) * 0.15; o.z = 0.1; o.a = 1; o.s = 1.6; }, 0.12);
  scene.add(gold, blue);
  const clash = glow('#ffffff', 1.5, 0.9); clash.position.set(-0.2, 1.5, 0.1); scene.add(clash);
  brightRig(scene, { target: [0, 1.5, 0], key: '#fff4e0', rim: '#5ab8ff', size: 6 });
  return { scene, camera, update(t) {
    const fall = v === 'fall' ? smooth(0.3, 1.6, t) : 0;
    doomPose(d, t, { pose: { armR: [-1.5 * (1 - fall), 0, -0.1], elbowR: -0.1, armL: [-0.4, 0, 0.4], hipY: -0.4 * fall, legL: [-1.3 * fall, 0, 0.1], kneeL: 1.5 * fall, legR: [0.2 * fall, 0, -0.1], kneeR: 1.5 * fall, torso: [0.3 * fall, 0, 0], head: [0.4 * fall, 0, 0] }, glow: 3 - fall * 2, wind: 1 });
    reed.userData.pose({ armL: [-1.5, 0, 0.1], elbowL: -0.05, armR: [-0.3, 0, -0.4] }); reed.userData.face({ brow: 0.35 });
    clash.scale.setScalar(v === 'fall' ? 0.1 : 1.5 + Math.sin(t * 20) * 0.4);
    camRig(camera, t, ctx.len, v === 'fall' ? { kind: 'push', target: [1.2, 1.2, 0], dist: 4.2, h: 1.6, ang: -0.6 } : { kind: 'orbit', target: [0, 1.4, 0], dist: 6.5, h: 1.6, ang: 0.1, shake: 0.03 });
  } };
};

// Infamous Iron Man era: armoured flight
S.ironman = (ctx, v) => {
  const { scene, camera } = stage(ctx, { sky: ['#2a6ae8', '#ffd8b0', '#8aa0c0'], fog: ['#e8d0c0', 50, 380], fov: 42 });
  ground(scene, '#5a6070', 800);
  const r = rng(17);
  for (let i = 0; i < 160; i++) { const w = 6 + r() * 8, h = 14 + Math.pow(r(), 2) * 80; scene.add(mesh(G.box(w, h, w), mat.std(['#c8d4e0', '#e8dcc8', '#a8b8c8', '#f0e8d8', '#8aa0b8'][i % 5], { metalness: 0.3, roughness: 0.4 }), [(r() - 0.5) * 240, h / 2, -20 - r() * 260])); }
  const d = person('ironDoom'); scene.add(d);
  const jets = [glow('#8ad8ff', 0.8), glow('#8ad8ff', 0.8)]; d.userData.J.handL.add(jets[0]); d.userData.J.handR.add(jets[1]);
  brightRig(scene, { target: [0, 30, -60], key: '#ffe8c8', rim: '#7ac8ff', size: 80 });
  return { scene, camera, update(t) {
    if (v === 'land') { const k = smooth(0, 1.6, t); d.position.set(0, lerp(6, 0, k), 0); doomPose(d, t, { pose: { hipY: -0.4 * smooth(1.4, 1.7, t), legL: [-0.8 * k, 0, 0.1], kneeL: 1.2 * k, legR: [0.4 * k, 0, -0.1], kneeR: 1.0 * k, armL: [0.3, 0, 0.6], armR: [-0.3, 0, -0.9] }, glow: 2 }); camRig(camera, t, ctx.len, { kind: 'low', target: [0, 1.5, 0], dist: 6, ang: 0.4, shake: t > 1.5 && t < 1.9 ? 0.06 : 0 }); }
    else { d.position.set(lerp(-30, 30, t / ctx.len), 40 + Math.sin(t) * 2, -40); d.rotation.set(-1.2, Math.PI / 2, 0); doomPose(d, t, { pose: { armL: [0.2, 0, 0.3], armR: [0.2, 0, -0.3], legL: [0.1, 0, 0.05], legR: [0.1, 0, -0.05] }, glow: 2 }); look(camera, [d.position.x - 4.5, d.position.y + 1.2, d.position.z + 4.5], [d.position.x, d.position.y, d.position.z]); }
    jets.forEach((j) => j.scale.setScalar(0.8 + Math.sin(t * 30) * 0.1));
  } };
};

// Sorcerer Supreme
S.sorcerer = (ctx, v) => {
  const { scene, camera } = stage(ctx, { fov: 38 });
  cosmicBackdrop(scene, { seed: 71, colors: ['#aa3aff', '#5affa0', '#ff5ad0'], bright: 0.6 });
  const d = person('doom'); scene.add(d);
  const discs = [runeDisc('#ffb03a', 1.2, 3), runeDisc('#ffb03a', 1.2, 5)];
  discs.forEach((x) => { x.rotation.set(0, 0, 0); });
  d.userData.J.handL.add(discs[0]); d.userData.J.handR.add(discs[1]);
  const big = runeDisc('#5affa0', 7, 11); big.rotation.set(0, 0, 0); big.position.set(0, 1.6, -1.2); scene.add(big);
  const floor = runeDisc('#aa3aff', 9, 13); floor.position.y = 0.02; scene.add(floor);
  brightRig(scene, { target: [0, 1.5, 0], key: '#f0e8ff', rim: '#aa3aff', size: 6 });
  return { scene, camera, update(t) {
    doomPose(d, t, { pose: { armL: [-1.3, 0.3, 0.7], elbowL: -0.4, armR: [-1.3, -0.3, -0.7], elbowR: -0.4 }, glow: 3, wind: 0.8 });
    discs.forEach((x, i) => { x.rotation.z = t * (i ? 2 : -2); x.scale.setScalar(1 + Math.sin(t * 3) * 0.1); });
    big.rotation.z = t * 0.3; big.material.opacity = v === 'circle' ? 1 : smooth(0, 1.5, t); floor.rotation.z = -t * 0.2;
    camRig(camera, t, ctx.len, v === 'circle' ? { kind: 'orbit', target: [0, 1.6, -0.5], dist: 7, h: 2.2, ang: 0.3 } : { kind: 'push', target: [0, 1.6, 0], dist: 4.5, h: 1.6, ang: -0.3 });
  } };
};

// One World Under Doom
S.earth = (ctx, v) => {
  if (v === 'orbit') {
    const { scene, camera } = stage(ctx, { fov: 38 });
    cosmicBackdrop(scene, { seed: 81, colors: ['#3a8aff', '#5affa0'], bright: 0.4 });
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#1f6ad8'; g.fillRect(0, 0, 1024, 512); const r = rng(9); for (let i = 0; i < 30; i++) { g.fillStyle = ['#5ab84a', '#8ac85a', '#e8c86a'][i % 3]; g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 350, 40 + r() * 120, 30 + r() * 80, r() * 3, 0, 6.3); g.fill(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const earth = mesh(G.sph(5, 64, 40), mat.std('#ffffff', { map: tex, roughness: 0.6 })); scene.add(earth);
    scene.add(glow('#7ac8ff', 13, 0.5));
    const ring = mesh(G.torus(6.2, 0.05, 8, 96), mat.glow('#5affa0', 3), [0, 0, 0], [1.3, 0, 0.2]); scene.add(ring);
    const mask = TZ.maskProp(1.6); mask.position.set(0, 2.5, -9); scene.add(mask); const mg = glow('#5affa0', 8, 0.4); mg.position.copy(mask.position); scene.add(mg);
    brightRig(scene, { target: [0, 0, 0], rim: '#5affa0', size: 8 });
    return { scene, camera, update(t) { earth.rotation.y = t * 0.15; ring.rotation.z = t * 0.3; camRig(camera, t, ctx.len, { kind: 'push', target: [0, 0.6, 0], dist: 16, h: 2, ang: 0.2 }); } };
  }
  const { scene, camera } = stage(ctx, { sky: ['#2a5ae8', '#ffe0c8', '#8a9aaa'], fog: ['#e8dcd0', 40, 260], fov: 40 });
  ground(scene, '#c8c0b0', 400);
  const flags = [];
  const cols = ['#e83a3a', '#3a6ae8', '#f0c83a', '#3ab85a', '#e8e8e8', '#ff8a3a', '#8a3ad8', '#2ac8c8'];
  for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 2.6; scene.add(mesh(G.cyl(0.06, 0.06, 7, 8), mat.metal('#e8e8f0'), [x, 3.5, -6])); const f = mesh(G.plane(1.8, 1.1, 6, 2), mat.cloth(v === 'flags' ? '#1f6a34' : cols[i % cols.length], { side: THREE.DoubleSide }), [x + 0.9, 6.3, -6]); f.add(mesh(G.cyl(0.25, 0.25, 0.02, 20), mat.metal('#e0b840'), [0, 0, 0.02], [Math.PI / 2, 0, 0], null, false)); scene.add(f); flags.push(f); }
  const d = person('doom'); d.position.set(0, 1.6, -3); scene.add(d); scene.add(mesh(G.box(4, 1.6, 2.4), mat.std('#e8e0d0'), [0, 0.8, -3]));
  const screens = []; for (const x of [-7, 7]) { const s = mesh(G.plane(5, 3), mat.glow('#5affa0', 0.6), [x, 5, -8]); scene.add(s); screens.push(s); }
  const crowd = []; const r = rng(3); for (let i = 0; i < 26; i++) { const p = person(['townA', 'townB', 'townC'][i % 3]); p.position.set((r() - 0.5) * 18, 0, 4 + r() * 8); p.rotation.y = Math.PI; scene.add(p); crowd.push(p); }
  brightRig(scene, { target: [0, 2, -3], size: 14 });
  return { scene, camera, update(t) {
    flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 2 + i) * 0.2; });
    doomPose(d, t, { pose: { armR: [-0.5, 0, -1.4], elbowR: -0.3, armL: [-0.3, 0, 0.6] }, glow: 1.8, wind: 0.6 });
    crowd.forEach((p, i) => p.userData.pose({ armR: [-2.4 * (i % 3 === 0 ? 1 : 0), 0, -0.2], head: [-0.2, 0, 0] }));
    camRig(camera, t, ctx.len, v === 'flags' ? { kind: 'track', target: [0, 5.5, -6], dist: 10, h: 4, ang: 0 } : { kind: 'low', target: [0, 3.2, -3], dist: 9, ang: 0.15 });
  } };
};

// "On screen": a cinema; title cards only, no actor likenesses
S.screen = (ctx, v) => {
  const { scene, camera } = stage(ctx, { bg: '#1a1030', fov: 38 });
  scene.add(mesh(G.box(20, 10, 24), mat.std('#5a1a2a', { side: THREE.BackSide }), [0, 5, 0]));
  const r = rng(4); for (let row = 0; row < 6; row++) for (let i = 0; i < 12; i++) scene.add(mesh(G.box(0.8, 0.9, 0.8), mat.cloth('#c8203a'), [(i - 5.5) * 1.1, 0.45 + row * 0.3, 3 + row * 1.3]));
  const cards = { '2005': ['FANTASTIC FOUR', '2005  ·  and its 2007 sequel', 'DOOM: JULIAN McMAHON', 'FILM VERSION'], '2015': ['FANTASTIC FOUR', '2015 reboot', 'DOOM: TOBY KEBBELL', 'FILM VERSION'], mcu: ['AVENGERS: DOOMSDAY', 'Marvel Cinematic Universe', 'DOOM: ROBERT DOWNEY JR. (announced)', 'FILM VERSION'], label: ['FILM VERSIONS', 'are separate from', 'THE COMICS', ''], wall: ['2005', '2015', 'MCU', ''] };
  const lines = ['', ...(cards[v] || cards.label)];
  const tex = textTexture(lines, { w: 1600, h: 900, bg: '#10142a', fg: '#ffe9a8', font: 'bold 80px sans-serif' });
  const scr = mesh(G.plane(12, 6.75), mat.std('#ffffff', { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.9 }), [0, 5, -11.8], [0, 0, 0], null, false); scene.add(scr);
  if (v === 'wall') for (let i = 0; i < 9; i++) { const s = mesh(G.plane(3.6, 2.1), mat.glow(['#3a8aff', '#ff5a3a', '#5affa0'][i % 3], 0.8), [(i % 3 - 1) * 4, 2.4 + Math.floor(i / 3) * 2.4, -11.6]); scene.add(s); }
  const mask = TZ.maskProp(0.6); mask.position.set(4.6, 6.2, -11.2); if (v !== 'wall' && v !== 'label') scene.add(mask);
  const beam = mesh(G.cone(3.5, 22, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#c8d8ff', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [0, 5.6, 0], [Math.PI / 2, 0, 0], null, false); scene.add(beam);
  const sl = new THREE.PointLight('#c8d8ff', 10, 30, 1.2); sl.position.set(0, 5, -8); scene.add(sl);
  scene.add(new THREE.HemisphereLight('#d8c8ff', '#3a1a2a', 0.6));
  return { scene, camera, update(t) { void r; mask.rotation.y = Math.sin(t) * 0.3; camRig(camera, t, ctx.len, { kind: 'push', target: [0, 5, -11.8], dist: 15, h: 3.6, ang: 0.05 }); } };
};

// legacy beats
S.legacy = (ctx, v, seed) => {
  if (v === 'rank') {
    const { scene, camera } = stage(ctx, { fov: 36 });
    cosmicBackdrop(scene, { seed: 91, colors: ['#ffd27a', '#5affa0', '#3a8aff'] });
    const tex = textTexture(['#4', 'GREATEST COMIC BOOK VILLAIN', 'IGN · 2009'], { w: 1024, h: 768, bg: 'rgba(0,0,0,0)', fg: '#ffe9a8', font: 'bold 50px sans-serif' });
    const plate = mesh(G.plane(6, 4.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true }), [0, 1.8, -1], [0, 0, 0], null, false); scene.add(plate);
    scene.add(mesh(G.cyl(1.4, 1.6, 0.8, 32), mat.metal('#e0b840'), [0, -0.6, 0]));
    const m = TZ.maskProp(0.7); m.position.set(0, 0.0, 0); scene.add(m);
    brightRig(scene, { target: [0, 1, 0], rim: '#ffd27a', size: 5 });
    return { scene, camera, update(t) { m.rotation.y = t * 0.6; camRig(camera, t, ctx.len, { kind: 'push', target: [0, 1.2, 0], dist: 9.5, h: 1.6 }); } };
  }
  const map = { tyrant: () => S.bots(ctx, 'wake', seed), genius: () => reuse(TZ.shotPowers, { t0: 0.4, cam: { kind: 'orbit', target: [0, 1.4, 0], dist: 4.6, h: 1.4 } })(ctx), sorcerer: () => S.sorcerer(ctx, 'cast', seed), king: () => reuse(TZ.shotThrone, { t0: 1.6, cam: { kind: 'push', target: [0, 2.2, -8.9], dist: 6, h: 2.1 } })(ctx) };
  return (map[v] || map.king)();
};

// YouTube thumbnail: Doom bust on the right third, burning green eyes, energy in hand, bright cosmic burst
S.thumb = (ctx) => {
  const { scene, camera } = stage(ctx, { fov: 30 });
  cosmicBackdrop(scene, { seed: 7, colors: ['#ff7a1a', '#1ad8c8', '#ffcf3a', '#ff3a6a'], bright: 0.3, stars: 1500 });
  const rays = new THREE.Group(); rays.position.set(0.25, 1.95, -3); scene.add(rays);
  for (let i = 0; i < 18; i++) rays.add(mesh(G.plane(0.5, 30), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb43a' : '#3affd8', transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, i / 18 * Math.PI], null, false));
  const burst = glow('#ff7a2a', 2.2, 0.3); burst.position.set(0.25, 1.95, -2.5); scene.add(burst);
  const d = person('doom'); d.rotation.y = -0.35; scene.add(d);
  const J = d.userData.J, hr = J.headRadius;
  const eyes = [glow('#3aff7a', 0.07), glow('#3aff7a', 0.07)];
  eyes.forEach((e, i) => { e.position.set((i ? -1 : 1) * hr * 0.31, hr * 1.07, hr * 0.98); J.head.add(e); });
  const orb = glow('#7affb0', 0.01); const orb2 = orb;
  
  const r = rng(5); const pt = Array.from({ length: 120 }, () => [r(), r(), r()]);
  scene.add(energy('#9affc8', 120, (i, t, o) => { const [a, b, c] = pt[i]; const hp = J.handR.getWorldPosition(new THREE.Vector3()); const ang = a * 6.28 + t; const R = 0.08 + b * 0.25; o.x = hp.x + Math.cos(ang) * R; o.y = hp.y + Math.sin(ang * 1.3) * R; o.z = hp.z + (c - 0.5) * 0.2; o.a = 0; o.s = 0.5 + c; }, 0.03));
  const warm = new THREE.SpotLight('#ff8a2a', 18, 10, 0.6, 0.5, 1.2); warm.position.set(2.5, 2.5, 1); warm.target = J.head; scene.add(warm);
  const cool = new THREE.SpotLight('#2ad0ff', 22, 10, 0.6, 0.5, 1.2); cool.position.set(-2, 2.2, -0.5); cool.target = J.head; scene.add(cool);
  const key = new THREE.SpotLight('#ffffff', 3, 10, 0.6, 0.6, 1.2); key.position.set(0.3, 2.4, 3); key.target = J.head; scene.add(key);
  scene.add(new THREE.HemisphereLight('#d8e8ff', '#3a2a40', 0.25));
  return { scene, camera, update(t) {
    d.userData.pose({ armR: [0.05, 0, -0.15], elbowR: -0.2, armL: [0.05, 0, 0.2], head: [0.04, 0.12, 0], torso: [0, 0.1, 0] });
    d.userData.face({ glow: 2.5, glowColor: '#9affc0' });
    J.cloak.userData.update(t, 0.5, 0.4);
    look(camera, [-0.36, 1.66, 1.5], [-0.46, 1.6, 0]);
  } };
};
