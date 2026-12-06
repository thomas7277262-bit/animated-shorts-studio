// "The Entire History of Doctor Doom" – 60-second teaser.
// Shot times follow the ElevenLabs narration word timings (docu/doom-teaser/script.json).
import * as THREE from 'three';
import {
  clamp, lerp, smooth, ease, rng, wobble, mat, mesh, G, makeSky, makeStars, makeParticles, glow, makeFire,
  makeHuman, makeArmoredRuler, stoneTexture, woodTexture, textTexture, runeTexture, smokeTexture, DOT,
} from '../lib.js';

// ---------- shared helpers ----------
function stage({ env, aspect }, { sky, fog, bg, fov = 40, envI = 0.35 } = {}) {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = envI;
  if (bg) scene.background = new THREE.Color(bg);
  if (sky) scene.add(makeSky(...sky));
  if (fog) scene.fog = new THREE.Fog(...fog);
  const camera = new THREE.PerspectiveCamera(fov, aspect, 0.05, 900);
  return { scene, camera };
}
function look(cam, pos, target, roll = 0) {
  cam.position.set(...pos);
  cam.up.set(Math.sin(roll), Math.cos(roll), 0);
  cam.lookAt(...target);
}
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function shake(t, amp, seed = 1) { return [wobble(t * 9, seed) * amp, wobble(t * 11, seed + 4) * amp, 0]; }
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function auto(o) { o.userData.auto = true; return o; }
function keyLight(color, intensity, pos, target = [0, 0, 0], shadow = false, size = 8) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(...pos); l.target.position.set(...target);
  if (shadow) {
    l.castShadow = true; l.shadow.mapSize.set(1024, 1024);
    const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 60;
    l.shadow.bias = -0.0005; l.shadow.normalBias = 0.02;
  }
  return l;
}
function pine(h = 4, c = '#1d3a2a', seed = 1) {
  const g = new THREE.Group();
  const m = mat.std(c, { flatShading: true, roughness: 0.9 });
  g.add(mesh(G.cyl(0.08 * h / 4, 0.12 * h / 4, h * 0.25, 6), mat.std('#3a2a1c'), [0, h * 0.12, 0]));
  for (let i = 0; i < 3; i++) g.add(mesh(G.cone((0.9 - i * 0.22) * h / 4, h * 0.42, 7), m, [0, h * (0.35 + i * 0.2), 0], [0, seed + i, 0]));
  return g;
}
function mountain(r, h, color, snow = '#e8eef5', seed = 1) {
  const g = new THREE.Group();
  const geo = new THREE.ConeGeometry(r, h, 9, 3);
  const p = geo.attributes.position, rr = rng(seed);
  for (let i = 0; i < p.count; i++) if (p.getY(i) < h / 2 - 0.01) { p.setX(i, p.getX(i) * (0.8 + rr() * 0.4)); p.setZ(i, p.getZ(i) * (0.8 + rr() * 0.4)); }
  geo.computeVertexNormals();
  g.add(mesh(geo, mat.std(color, { flatShading: true }), [0, h / 2, 0], [0, 0, 0], null, false));
  if (snow) g.add(mesh(new THREE.ConeGeometry(r * 0.33, h * 0.33, 9), mat.std(snow, { flatShading: true }), [0, h - h * 0.16 + 0.05, 0], [0, 0.3, 0], null, false));
  return g;
}
function maskProp(hr, metal = '#9aa1a9') {
  // A standalone iron mask (front shell) using the same design as the ruler's mask.
  const holder = makeArmoredRuler({});
  const head = holder.userData.J.head;
  head.parent.remove(head);
  head.position.set(0, 0, 0);
  // remove hood shell (last added sphere segment with DoubleSide)
  head.children.filter((c) => c.material?.side === THREE.DoubleSide).forEach((c) => head.remove(c));
  head.scale.setScalar(hr / holder.userData.J.headRadius);
  return head;
}

// =====================================================================
// SHOT 1 – cosmic god-power (0.0 – 5.7)
function shotCosmos(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#020206', fov: 38, envI: 0.5 });
  scene.add(makeStars(2200, 300, 3, 1.8));
  const neb = [['#5a1f8a', [-60, 30, -150], 160], ['#14704a', [70, -10, -170], 150], ['#1d3f8a', [0, 60, -200], 220], ['#7a2a5a', [-90, -50, -120], 120]];
  for (const [c, p, s] of neb) { const g = glow(c, s, 0.35); g.position.set(...p); scene.add(g); }
  const doom = makeArmoredRuler({});
  scene.add(doom);
  const J = doom.userData.J;
  const hg = [glow('#ffe6a0', 1.2), glow('#ffe6a0', 1.2)];
  J.handL.add(hg[0]); J.handR.add(hg[1]);
  const core = new THREE.PointLight('#ffd27a', 40, 30, 1.5); core.position.set(0, 1.4, 1.2); scene.add(core);
  scene.add(new THREE.AmbientLight('#2a2f55', 0.6));
  scene.add(keyLight('#9a6bff', 2.2, [-4, 3, -6]));
  scene.add(keyLight('#3cff9a', 1.0, [5, -2, -3]));
  // energy streaming in from all directions
  const r = rng(5); const N = 420; const dirs = Array.from({ length: N }, () => { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); return [Math.cos(a) * s, u, Math.sin(a) * s, r()]; });
  scene.add(auto(makeParticles(N, (i, t, o) => {
    const [x, y, z, ph] = dirs[i]; const k = (t * 0.45 + ph) % 1; const R = 14 * (1 - k * k);
    o.x = x * R; o.y = 1.3 + y * R; o.z = z * R; o.a = smooth(0, 0.2, k) * (1 - smooth(0.85, 1, k)); o.s = 0.6 + k;
  }, { color: '#ffd890', size: 0.12 })));
  // planet fragments that assemble into a patchwork world
  const frags = [];
  const fr = rng(9);
  const cols = ['#3a6bd1', '#3f9a4a', '#b0503a', '#8a7a6a', '#d9b26a', '#5a8aa0', '#9a4ab0', '#c9d6e0'];
  const world = new THREE.Group(); world.position.set(0, -7.5, 0); scene.add(world);
  const ball = mesh(G.sph(3.2, 48, 32), mat.std('#24324a', { roughness: 0.8, transparent: true, opacity: 0 }), [0, 0, 0]);
  world.add(ball);
  for (let i = 0; i < 26; i++) {
    const g = new THREE.IcosahedronGeometry(0.35 + fr() * 0.6, 1);
    const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.8 + fr() * 0.4), p.getY(k) * (0.8 + fr() * 0.4), p.getZ(k) * (0.8 + fr() * 0.4));
    g.computeVertexNormals();
    const m = mesh(g, mat.std(cols[i % cols.length], { flatShading: true, roughness: 0.85 }), [0, 0, 0]);
    const u = fr() * 2 - 1, a = fr() * 6.283, s = Math.sqrt(1 - u * u);
    frags.push({ m, orbitR: 4 + fr() * 5, orbitY: (fr() - 0.5) * 6 + 1, ph: fr() * 6.28, sp: 0.15 + fr() * 0.25, target: new THREE.Vector3(Math.cos(a) * s * 3.25, u * 3.25, Math.sin(a) * s * 3.25), spin: fr() * 3 });
    scene.add(m);
  }
  const tmp = new THREE.Vector3();
  return {
    scene, camera,
    update(t) {
      doom.position.y = 0.3 + Math.sin(t * 1.3) * 0.08;
      const lift = smooth(0, 1.6, t);
      doom.userData.pose({ armL: [-0.2, 0, lerp(0.6, 1.95, lift)], armR: [-0.2, 0, -lerp(0.6, 1.95, lift)], elbowL: -0.25, elbowR: -0.25, legL: [0.08, 0, 0.06], legR: [-0.05, 0, -0.06], kneeL: 0.2, kneeR: 0.35, head: [-0.18 * lift, 0, 0], torso: [-0.06, 0, 0] });
      doom.userData.face({ glow: 0.8 + lift * 1.5 });
      J.cloak.userData.update(t, 0.9, 0.6);
      const pulse = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06;
      hg.forEach((g) => g.scale.setScalar((0.6 + lift * 1.4) * pulse));
      core.intensity = (15 + 45 * lift) * pulse;
      const asm = smooth(2.7, 5.3, t);
      ball.material.opacity = smooth(4.3, 5.5, t) * 0.95;
      world.rotation.y = t * 0.15;
      for (const f of frags) {
        const a = f.ph + t * f.sp;
        tmp.set(Math.cos(a) * f.orbitR, f.orbitY, Math.sin(a) * f.orbitR);
        const tgt = f.target.clone().applyEuler(world.rotation).add(world.position);
        f.m.position.lerpVectors(tmp, tgt, ease(asm));
        f.m.rotation.set(t * f.spin * 0.3, t * f.spin * 0.2, 0);
      }
      const k = ease(clamp(t / 5.7));
      const ang = lerp(-0.55, 0.25, k);
      const R = lerp(8.5, 6.2, k);
      look(camera, [Math.sin(ang) * R, lerp(-1.6, 0.4, k), Math.cos(ang) * R], [0, lerp(1.6, -0.6, smooth(2.5, 5.7, t)), 0], 0.04);
    },
  };
}

// =====================================================================
// THRONE ROOM (used by shot 2)
function throneRoom(scene, { windows = true } = {}) {
  const floor = mesh(G.plane(40, 40), mat.std('#ffffff', { map: stoneTexture('#4a4d55', [8, 8]), roughness: 0.55, metalness: 0.1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  scene.add(floor);
  const wallM = mat.std('#ffffff', { map: stoneTexture('#3d4048', [6, 3], 4), roughness: 0.9 });
  scene.add(mesh(G.box(30, 16, 0.5), wallM, [0, 8, -14]));
  for (const x of [-11, 11]) scene.add(mesh(G.box(0.5, 16, 30), wallM, [x, 8, -1]));
  const pillarM = mat.std('#ffffff', { map: stoneTexture('#55585f', [1, 4], 8, false), roughness: 0.8 });
  const banners = [];
  for (const x of [-5.2, 5.2]) for (let z = 2; z >= -12; z -= 3.5) {
    scene.add(mesh(G.cyl(0.55, 0.6, 12, 12), pillarM, [x, 6, z]));
    scene.add(mesh(G.box(1.5, 0.5, 1.5), pillarM, [x, 0.25, z]));
    const b = mesh(G.plane(1.1, 4.2, 1, 6), mat.cloth('#1f5a30', { side: THREE.DoubleSide }), [x - Math.sign(x) * 0.62, 6.2, z], [0, Math.sign(x) * Math.PI / 2, 0]);
    b.add(mesh(G.cyl(0.32, 0.32, 0.02, 24), mat.metal('#c9a33a'), [0, 0.8, 0.02], [Math.PI / 2, 0, 0], null, false));
    scene.add(b); banners.push(b);
  }
  const winM = [];
  if (windows) for (const x of [-7.5, -2.6, 2.6, 7.5]) {
    const m = mat.basic('#6a8ab8');
    const w = new THREE.Group();
    w.add(mesh(G.plane(1.8, 5), m, [0, 0, 0], [0, 0, 0], null, false));
    w.add(mesh(new THREE.CircleGeometry(0.9, 24, 0, Math.PI), m, [0, 2.5, 0], [0, 0, 0], null, false));
    w.add(mesh(G.box(0.12, 7, 0.1), mat.std('#202228'), [0, 0.6, 0.05]));
    w.add(mesh(G.box(1.9, 0.12, 0.1), mat.std('#202228'), [0, 0.4, 0.05]));
    w.position.set(x, 6.5, -13.7); scene.add(w); winM.push(m);
  }
  // dais and throne
  const daisM = mat.std('#ffffff', { map: stoneTexture('#3a3c44', [3, 1], 12), roughness: 0.6 });
  for (let i = 0; i < 3; i++) scene.add(mesh(G.box(7 - i * 1.4, 0.35, 5 - i * 0.9), daisM, [0, 0.175 + i * 0.35, -8.5 - i * 0.2]));
  scene.add(mesh(G.box(5.8, 0.02, 4.2), mat.cloth('#1a4a26'), [0, 0.36, -7.6]));
  const throneM = mat.metal('#2b2e33', { roughness: 0.45 });
  const th = new THREE.Group(); th.position.set(0, 1.05, -9.1); scene.add(th);
  th.add(mesh(G.box(1.5, 0.5, 1.2), throneM, [0, 0.25, 0]));
  th.add(mesh(G.box(1.8, 3.6, 0.3), throneM, [0, 1.8, -0.55]));
  th.add(mesh(new THREE.ConeGeometry(0.95, 1.2, 4), throneM, [0, 4.15, -0.55], [0, Math.PI / 4, 0], [1, 1, 0.25]));
  th.add(mesh(G.box(1.4, 2.8, 0.05), mat.cloth('#1f5a30'), [0, 1.7, -0.38]));
  for (const x of [-0.85, 0.85]) { th.add(mesh(G.box(0.25, 0.45, 1.2), throneM, [x, 0.72, 0.05])); th.add(mesh(G.sph(0.17), mat.metal('#c9a33a'), [x, 0.98, 0.6])); }
  th.add(mesh(G.cyl(0.3, 0.3, 0.04, 24), mat.metal('#c9a33a'), [0, 3.1, -0.38], [Math.PI / 2, 0, 0]));
  return { floor, banners, winM, throneSeatY: 1.05 + 0.5 };
}

// SHOT 2 – the throne (5.7 – 8.75)
function shotThrone(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#05070c', fog: ['#070a12', 8, 34], fov: 36, envI: 0.25 });
  const room = throneRoom(scene);
  const doom = makeArmoredRuler({});
  doom.position.set(0, 1.05, -8.85);
  scene.add(doom);
  const J = doom.userData.J;
  scene.add(new THREE.AmbientLight('#1a2236', 0.7));
  const moon = keyLight('#8fb2ff', 1.2, [3, 10, -18], [0, 1, -8], true, 7); scene.add(moon, moon.target);
  const torchL = new THREE.PointLight('#ff9a4a', 8, 10, 1.6); torchL.position.set(-3.2, 3, -7); scene.add(torchL);
  const torchR = torchL.clone(); torchR.position.x = 3.2; scene.add(torchR);
  for (const x of [-3.2, 3.2]) { const f = auto(makeFire(0.7, x > 0 ? 3 : 4)); f.position.set(x, 2.4, -7); scene.add(f); scene.add(mesh(G.cyl(0.12, 0.08, 0.6), mat.metal('#2b2e33'), [x, 2.15, -7])); scene.add(mesh(G.cyl(0.05, 0.05, 2.2), mat.metal('#2b2e33'), [x, 1.05, -7])); }
  const rim = new THREE.SpotLight('#a8c8ff', 30, 20, 0.5, 0.6, 1.2); rim.position.set(0, 9, -12); rim.target = doom; scene.add(rim);
  const r = rng(4);
  scene.add(auto(makeParticles(260, (i, t, o) => { const ph = i * 1.37; o.x = (r.call ? 0 : 0) + ((i * 0.618) % 1 - 0.5) * 10; o.y = ((i * 0.377 + t * 0.03) % 1) * 7; o.z = -3 - ((i * 0.913) % 1) * 9 + Math.sin(t * 0.3 + ph) * 0.2; o.a = 0.35; o.s = 0.6 + (i % 5) * 0.2; }, { color: '#cfd8ff', size: 0.035 })));
  const LIGHTNING = 1.58, EYES = 2.12;
  return {
    scene, camera,
    update(t) {
      doom.userData.pose({ hipY: -0.3, legL: [-1.5, 0, 0.1], legR: [-1.5, 0, -0.1], kneeL: 1.55, kneeR: 1.55, armL: [-0.55, 0, 0.3], armR: [-0.55, 0, -0.3], elbowL: -0.85, elbowR: -0.85, torso: [-0.04, 0, 0], head: [0.05 - smooth(EYES - 0.3, EYES + 0.3, t) * 0.08, 0, 0] });
      J.cloak.userData.update(t, 0.05, 0.4);
      const fl = t > LIGHTNING ? Math.max(0, 1 - (t - LIGHTNING) / 0.5) * (0.6 + 0.4 * Math.sin((t - LIGHTNING) * 60)) : 0;
      for (const m of room.winM) m.color.setRGB(0.25 + fl * 1.8, 0.33 + fl * 1.8, 0.48 + fl * 1.8);
      moon.intensity = 1.2 + fl * 12;
      doom.userData.face({ glow: 0.5 + smooth(EYES - 0.1, EYES + 0.25, t) * 5 });
      const k = ease(clamp(t / 3.05));
      look(camera, add3(L3([0, 0.7, 2.5], [0, 2.0, -5.2], k), shake(t, 0.01)), [0, lerp(2.3, 2.45, k), -8.9]);
    },
  };
}

// =====================================================================
// SHOT 3 – Romani camp at dusk (8.75 – 14.3)
function makeWagon(color, roof = '#d8c8a0') {
  const g = new THREE.Group();
  g.add(mesh(G.box(2.2, 1.2, 1.3), mat.std('#ffffff', { map: woodTexture(color, [2, 1]) }), [0, 1.2, 0]));
  const rg = new THREE.CylinderGeometry(0.75, 0.75, 2.3, 16, 1, false, 0, Math.PI); rg.rotateZ(Math.PI / 2);
  g.add(mesh(rg, mat.cloth(roof, { side: THREE.DoubleSide }), [0, 1.8, 0]));
  for (const x of [-0.75, 0.75]) for (const z of [-0.68, 0.68]) {
    g.add(mesh(G.torus(0.38, 0.05, 6, 18), mat.std('#3a2614'), [x, 0.4, z]));
    g.add(mesh(G.cyl(0.03, 0.03, 0.74, 5), mat.std('#3a2614'), [x, 0.4, z], [0, 0, Math.PI / 2]));
    g.add(mesh(G.cyl(0.03, 0.03, 0.74, 5), mat.std('#3a2614'), [x, 0.4, z], [0, 0, 0]));
  }
  g.add(mesh(G.box(0.5, 0.7, 0.04), mat.std('#4a2e18'), [0.4, 1.15, 0.67]));
  return g;
}
function shotCamp(ctx) {
  const { scene, camera } = stage(ctx, { sky: ['#14203f', '#d9805a', '#2a2018'], fog: ['#4a3f55', 14, 110], fov: 38, envI: 0.2 });
  scene.add(mesh(G.plane(300, 300), mat.std('#2c3322', { roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const mr = rng(2);
  for (let i = 0; i < 9; i++) { const m = mountain(18 + mr() * 14, 22 + mr() * 18, '#2e3a52', '#d8dfe8', i); m.position.set(-90 + i * 24 + mr() * 8, 0, -85 - mr() * 25); scene.add(m); }
  // castle on a cliff
  const castle = new THREE.Group(); castle.position.set(28, 0, -48); scene.add(castle);
  const cm = mat.std('#1b1e28', { flatShading: true });
  castle.add(mesh(G.cone(8, 16, 7), cm, [0, 8, 0], [0, 0.3, 0], null, false));
  for (const [x, h] of [[-2, 7], [0, 10], [2.3, 6], [1, 8]]) { castle.add(mesh(G.cyl(0.8, 0.9, h, 8), cm, [x, 14 + h / 2, 0], [0, 0, 0], null, false)); castle.add(mesh(G.cone(1.1, 2.4, 8), cm, [x, 14 + h + 1.2, 0], [0, 0, 0], null, false)); }
  for (let i = 0; i < 5; i++) { const g = glow('#ffc070', 0.9, 0.9); g.position.set(-2 + i, 18 + (i % 3) * 2, 1.0); castle.add(g); }
  for (let i = 0; i < 46; i++) { const p = pine(3 + mr() * 4, '#1a2e22', i); const a = mr() * 6.28, R = 9 + mr() * 30; p.position.set(Math.cos(a) * R, 0, -Math.abs(Math.sin(a) * R) - 4); scene.add(p); }
  const wag = [makeWagon('#8a2a2a'), makeWagon('#2a4a8a', '#c8b88a'), makeWagon('#2f6b3a')];
  wag[0].position.set(-4.2, 0, -2.5); wag[0].rotation.y = 0.6;
  wag[1].position.set(3.8, 0, -3.2); wag[1].rotation.y = -0.5;
  wag[2].position.set(0.5, 0, -6.5); wag[2].rotation.y = 0.1;
  wag.forEach((w) => scene.add(w));
  const lant = glow('#ffb060', 0.8); lant.position.set(-3.3, 1.9, -1.7); scene.add(lant);
  // fire
  const fire = auto(makeFire(1.1, 2)); scene.add(fire);
  for (let i = 0; i < 3; i++) scene.add(mesh(G.cyl(0.07, 0.08, 0.9, 6), mat.std('#3a2614'), [0, 0.08, 0], [Math.PI / 2, i * 1.05, 0.25]));
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; scene.add(mesh(G.sph(0.13, 6, 5), mat.std('#5a5a5a', { flatShading: true }), [Math.cos(a) * 0.6, 0.06, Math.sin(a) * 0.6])); }
  scene.add(auto(makeParticles(60, (i, t, o) => { const ph = (i * 0.618) % 1; const k = (t * 0.35 + ph) % 1; o.x = Math.sin(i * 3 + t) * 0.4 * k + (ph - 0.5) * 0.3; o.y = 0.3 + k * 4; o.z = Math.cos(i * 5 + t * 0.7) * 0.3 * k; o.a = (1 - k); o.s = 0.6; }, { color: '#ffb050', size: 0.05 })));
  // characters
  const log = mesh(G.cyl(0.16, 0.16, 1.4, 10), mat.std('#4a3020'), [-1.25, 0.16, 0.5], [0, 0.5, Math.PI / 2]); scene.add(log);
  const boy = makeHuman({ height: 1.3, headScale: 1.4, skin: '#d6a57a', hair: '#15100d', hairStyle: 'wavy', eyes: '#5b6169', shirt: '#e3d8c0', vest: '#6e2430', pants: '#5a4632', scarf: '#2f6b3a', book: true });
  boy.position.set(-1.25, 0.12, 0.5); boy.rotation.y = 1.1; scene.add(boy);
  const dad = makeHuman({ height: 1.82, skin: '#c99670', hair: '#2a2420', hairStyle: 'tied', beard: '#4a4440', eyes: '#5a3b22', shirt: '#d8ccb0', vest: '#3a2a20', pants: '#3a3024', coat: '#5b4129', collar: '#8a6a48' });
  dad.position.set(-1.75, 0, 0.0); dad.rotation.y = 1.0; scene.add(dad);
  scene.add(new THREE.HemisphereLight('#7a88b8', '#2a2018', 0.5));
  const sun = keyLight('#ff9a6a', 1.3, [-30, 12, -60], [0, 0, 0], true, 8); scene.add(sun, sun.target);
  return {
    scene, camera,
    update(t) {
      boy.userData.pose({ hipY: -0.42, legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], kneeL: 1.45, kneeR: 1.45, armL: [-0.75, 0, 0.25], armR: [-0.7, 0, -0.25], elbowL: -1.05, elbowR: -1.0, head: [lerp(0.35, 0.05, smooth(3.6, 4.4, t)), lerp(0, -0.5, smooth(3.6, 4.4, t)), 0] });
      boy.userData.face({ lid: lerp(0.35, 0.15, smooth(3.6, 4.4, t)), lookY: lerp(-0.6, 0.3, smooth(3.6, 4.4, t)), lookX: lerp(0, 0.4, smooth(3.6, 4.4, t)), brow: 0.05 });
      dad.userData.pose({ armL: [-0.95, 0, -0.1], elbowL: -0.5, armR: [0.05, 0, -0.1], head: [0.3, 0.15, 0], torso: [0.08, 0, 0] });
      dad.userData.face({ brow: -0.12, browUp: 0.3, lid: 0.3, mouthW: 1.1, mouthTilt: 0 });
      const k = ease(clamp(t / 5.55));
      look(camera, L3([6.5, 3.4, 9.5], [1.1, 1.05, 3.4], k), L3([3, 3, -10], [-1.35, 0.95, 0.3], smooth(0, 4.5, t)));
    },
  };
}

// =====================================================================
// SHOT 4 – the sorceress and the demon (14.3 – 18.85)
function shotMother(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#0a0605', fog: ['#120808', 6, 18], fov: 38, envI: 0.15 });
  const wood = mat.std('#ffffff', { map: woodTexture('#4a3020', [3, 2]), side: THREE.BackSide, roughness: 0.9 });
  scene.add(mesh(G.box(7, 5, 9), wood, [0, 2.5, -1.5]));
  for (const x of [-2.5, -1, 1.6, 2.6]) { scene.add(mesh(G.cyl(0.05, 0.05, 0.3, 8), mat.std('#e8e0c8'), [x, 1.9, -5.3])); const g = glow('#ffb860', 0.45); g.position.set(x, 2.1, -5.3); scene.add(g); }
  scene.add(mesh(G.box(6, 0.08, 0.5), mat.std('#3a2614'), [0, 1.73, -5.4]));
  const mom = makeHuman({ height: 1.68, headScale: 1.12, skin: '#d4a07a', hair: '#120c0a', hairStyle: 'long', eyes: '#7d8590', dress: '#8a1626', vest: '#8a1626', shirt: '#8a1626', trim: '#c9a33a', shawl: '#2f6b3a', amulet: '#7dffa0', pants: '#8a1626' });
  scene.add(mom);
  const F = mom.userData.F;
  for (const k of ['irisL', 'irisR']) { F[k].material = F[k].material.clone(); F[k].material.emissive = new THREE.Color('#5aff8a'); }
  const ring = mesh(G.plane(3.2, 3.2), new THREE.MeshBasicMaterial({ map: runeTexture('#7dffa0'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [0, 2.75, 0.2], [-Math.PI / 2, 0, 0], null, false);
  scene.add(ring);
  const greenL = new THREE.PointLight('#3cff7a', 10, 8, 1.4); greenL.position.set(0, 2.4, 0.8); scene.add(greenL);
  const r = rng(6);
  const sw = Array.from({ length: 300 }, () => [r(), r(), r()]);
  scene.add(auto(makeParticles(300, (i, t, o) => { const [a, b, c] = sw[i]; const ang = a * 6.28 + t * (1 + b * 2); const h = (b + t * 0.25) % 1; const R = 0.4 + c * 0.9 + h * 0.3; o.x = Math.cos(ang) * R; o.z = Math.sin(ang) * R; o.y = 0.3 + h * 2.8; o.a = Math.sin(h * Math.PI) * 0.9; o.s = 0.5 + c; }, { color: '#6aff9a', size: 0.06 })));
  // demon
  const demon = new THREE.Group(); demon.position.set(0, -4, -3.4); scene.add(demon);
  const dm = mat.std('#3a0808', { roughness: 0.5, emissive: '#1a0000', emissiveIntensity: 0.3 });
  demon.add(mesh(G.sph(1.15, 32, 24), dm, [0, 3.6, 0], [0, 0, 0], [0.9, 1.2, 0.85]));
  demon.add(mesh(G.sph(2.3, 24, 16), dm, [0, 1.3, -0.4], [0, 0, 0], [1.5, 0.9, 0.8]));
  for (const sx of [1, -1]) {
    const horn = mesh(G.cone(0.22, 1.4, 10), mat.std('#1a0505'), [sx * 0.6, 4.7, 0.1], [0, 0, -sx * 0.5]); demon.add(horn);
    const e = glow('#ffcc33', 0.5); e.position.set(sx * 0.38, 3.75, 0.95); demon.add(e);
    demon.add(mesh(G.sph(0.08, 8, 6), mat.glow('#ffd23a', 3), [sx * 0.38, 3.75, 0.92], [0, 0, 0], null, false));
  }
  const claw = new THREE.Group(); claw.position.set(1.6, 2.6, 0.6); demon.add(claw);
  claw.add(mesh(G.sph(0.4, 16, 12), dm, [0, 0, 0], [0, 0, 0], [1, 0.7, 0.8]));
  for (let i = 0; i < 4; i++) claw.add(mesh(G.cone(0.08, 0.7, 8), mat.std('#1a0505'), [-0.25 + i * 0.17, -0.1, 0.45], [Math.PI / 2 + 0.4, 0, 0]));
  const redL = new THREE.PointLight('#ff3a1a', 0, 14, 1.3); redL.position.set(0, 3, -2); scene.add(redL);
  const smokeTex = smokeTexture(4);
  const sm = Array.from({ length: 40 }, () => [r(), r(), r()]);
  scene.add(auto(makeParticles(40, (i, t, o) => { const [a, b, c] = sm[i]; const k = (t * 0.2 + a) % 1; o.x = (b - 0.5) * 7; o.y = k * 5; o.z = -3.5 + c * 1.2; o.a = Math.sin(k * Math.PI) * 0.22 * smooth(1.6, 3, t); o.s = 3 + c * 3; }, { color: '#c8341a', size: 0.9, texture: smokeTex })));
  scene.add(new THREE.AmbientLight('#2a1a14', 0.6));
  const DEMON = 2.0, NAME = 3.14;
  return {
    scene, camera,
    update(t) {
      const up = smooth(0, 1.0, t);
      mom.userData.pose({ armL: [-0.3, 0, lerp(0.3, 2.5, up)], armR: [-0.3, 0, -lerp(0.3, 2.5, up)], elbowL: -0.35, elbowR: -0.35, head: [-0.25 * up + smooth(DEMON + 0.6, NAME, t) * 0.15, smooth(DEMON + 0.6, NAME, t) * 0.5, 0], torso: [-0.05, 0, 0] });
      mom.userData.face({ brow: lerp(0.0, -0.25, smooth(DEMON, NAME, t)), browUp: lerp(0.2, 0.6, smooth(DEMON, NAME, t)), lid: 0.05, mouthOpen: lerp(1, 3, smooth(DEMON + 0.5, NAME, t)), mouthW: 0.8 });
      for (const k of ['irisL', 'irisR']) F[k].material.emissiveIntensity = up * 2.5;
      ring.rotation.z = t * 0.6; ring.material.opacity = up;
      greenL.intensity = up * (10 + Math.sin(t * 17) * 2) * (1 - smooth(NAME, NAME + 1.2, t) * 0.6);
      const rise = ease(smooth(DEMON, NAME + 0.6, t));
      demon.position.y = lerp(-5, -0.3, rise);
      claw.position.set(lerp(1.6, 1.0, rise), lerp(2.6, 2.9, rise), lerp(0.6, 2.3, smooth(NAME - 0.3, 4.5, t)));
      redL.intensity = rise * (7 + Math.sin(t * 11) * 1.5);
      const k = ease(clamp(t / 4.55));
      look(camera, add3(L3([0.9, 0.9, 5.4], [0.4, 1.15, 3.6], k), shake(t, 0.008 + rise * 0.015)), [0, lerp(1.9, 2.6, rise), -0.6]);
    },
  };
}

// =====================================================================
// SNOW (shots 5 + 6)
function snowWorld(scene, seed = 1, dense = 1) {
  scene.add(mesh(G.plane(200, 200), mat.std('#c8d4e4', { roughness: 0.95 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const r = rng(seed);
  for (let i = 0; i < 30; i++) scene.add(mesh(G.sph(1, 12, 8), mat.std('#d4deea', { roughness: 1 }), [(r() - 0.5) * 30, -0.6, -r() * 25 + 4], [0, 0, 0], [1 + r() * 3, 0.9, 1 + r() * 2]));
  for (let i = 0; i < 26; i++) { const p = pine(3 + r() * 4, '#18301f', i); p.position.set((r() - 0.5) * 34, 0, -4 - r() * 26); p.rotation.z = 0.12; scene.add(p); }
  const flakes = Array.from({ length: 1400 }, () => [r(), r(), r(), r()]);
  scene.add(auto(makeParticles(1400, (i, t, o) => {
    const [a, b, c, d] = flakes[i];
    o.x = (((a * 30 + t * (6 + d * 4) * dense) % 30) + 30) % 30 - 15;
    o.y = ((((b * 10 - t * (1.5 + d)) % 10) + 10) % 10);
    o.z = c * 18 - 12 + Math.sin(t * 2 + i) * 0.2; o.a = 0.85; o.s = 0.5 + d;
  }, { color: '#eef4ff', size: 0.035, additive: false })));
}
function shotBlizzard(ctx) {
  const { scene, camera } = stage(ctx, { sky: ['#0a1020', '#2a3a55', '#1a2030'], fog: ['#3a4a62', 3, 26], fov: 38, envI: 0.2 });
  snowWorld(scene, 3, 1.2);
  const dad = makeHuman({ height: 1.82, skin: '#c99670', hair: '#4a4440', hairStyle: 'tied', beard: '#8a8a8a', eyes: '#5a3b22', shirt: '#d8ccb0', vest: '#3a2a20', pants: '#3a3024', coat: '#5b4129', collar: '#cfd6de' });
  scene.add(dad);
  const boy = makeHuman({ height: 1.3, headScale: 1.4, skin: '#d6a57a', hair: '#15100d', hairStyle: 'wavy', eyes: '#5b6169', shirt: '#e3d8c0', vest: '#6e2430', pants: '#5a4632', scarf: '#2f6b3a' });
  boy.position.set(0, 0, 0.42); boy.rotation.y = Math.PI + 0.35; scene.add(boy);
  const lantern = new THREE.Group(); lantern.position.set(0.9, 0.12, 0.7); scene.add(lantern);
  lantern.add(mesh(G.box(0.18, 0.26, 0.18), mat.metal('#3a3a3a')));
  const lg = glow('#ffb060', 0.9); lantern.add(lg);
  const ll = new THREE.PointLight('#ffa050', 4, 6, 1.5); lantern.add(ll);
  scene.add(new THREE.HemisphereLight('#7a94c8', '#3a4458', 0.6));
  const moon = keyLight('#a8c4ff', 1.4, [-6, 12, -8], [0, 0, 0], true, 5); scene.add(moon, moon.target);
  const FROZE = 1.83;
  return {
    scene, camera,
    update(t) {
      const sl = smooth(FROZE, 3.4, t);
      dad.userData.pose({ hipY: -0.5, legL: [-1.55, 0, 0.1], kneeL: 1.55, legR: [0.15, 0, -0.1], kneeR: 1.75, torso: [0.25 + sl * 0.3, 0, 0], armL: [-1.25, 0.2, -0.35], armR: [-1.25, -0.2, 0.35], elbowL: -1.3, elbowR: -1.3, head: [0.3 + sl * 0.35, 0.3 * (1 - sl), 0] });
      dad.userData.face({ lid: lerp(0.45, 0.9, sl), brow: -0.15, browUp: 0.3, mouthW: 0.9 });
      boy.userData.pose({ armL: [-1.1, 0, 0.2], armR: [-1.1, 0, -0.2], elbowL: -0.9, elbowR: -0.9, head: [-0.35, 0, 0], torso: [0.12, 0, 0] });
      boy.userData.face({ brow: -0.3, browUp: 0.8, lid: 0.0, lookY: 0.7, mouthOpen: lerp(1, 2.5, sl) });
      ll.intensity = lerp(4, 1.2, smooth(0, 3.6, t)) * (0.85 + 0.15 * Math.sin(t * 19)); lg.scale.setScalar(ll.intensity * 0.22);
      const k = ease(clamp(t / 3.65));
      look(camera, add3(L3([3.6, 1.5, 1.6], [2.1, 1.15, 0.9], k), shake(t, 0.01)), [0, 0.85, 0.2]);
    },
  };
}
function shotVow(ctx) {
  const { scene, camera } = stage(ctx, { sky: ['#2a3550', '#8a96aa', '#4a5060'], fog: ['#7a8698', 4, 30], fov: 34, envI: 0.25 });
  snowWorld(scene, 8, 0.5);
  const grave = new THREE.Group(); grave.position.set(0.6, 0, -1.2); scene.add(grave);
  const sr = rng(3);
  for (let i = 0; i < 14; i++) grave.add(mesh(new THREE.DodecahedronGeometry(0.18 + sr() * 0.12), mat.std('#5a5f66', { flatShading: true }), [(sr() - 0.5) * 0.9, 0.1 + Math.floor(i / 6) * 0.2, (sr() - 0.5) * 0.6]));
  grave.add(mesh(G.box(0.08, 1.0, 0.08), mat.std('#4a3020'), [0, 0.8, 0])); grave.add(mesh(G.box(0.5, 0.08, 0.08), mat.std('#4a3020'), [0, 1.0, 0]));
  const boy = makeHuman({ height: 1.3, headScale: 1.4, skin: '#d6a57a', hair: '#15100d', hairStyle: 'wavy', eyes: '#5b6169', shirt: '#e3d8c0', vest: '#6e2430', pants: '#5a4632', scarf: '#2f6b3a', coat: '#5b4129', coatLen: 0.75, collar: '#8a6a48' });
  boy.rotation.y = 0.35; scene.add(boy);
  const amulet = glow('#5aff8a', 0.4); boy.userData.J.handR.add(amulet);
  const al = new THREE.PointLight('#4aff7a', 0, 3, 1.5); boy.userData.J.handR.add(al);
  scene.add(new THREE.HemisphereLight('#a8b8d8', '#5a6070', 0.9));
  const key = keyLight('#d8e4ff', 1.2, [4, 6, 6], [0, 1, 0], true, 4); scene.add(key, key.target);
  const FIST = 2.14;
  return {
    scene, camera,
    update(t) {
      const f = smooth(FIST - 0.6, FIST + 0.2, t);
      boy.userData.pose({ armR: [lerp(0.05, -0.9, f), 0, lerp(-0.1, -0.15, f)], elbowR: lerp(-0.15, -1.5, f), armL: [0.05, 0, 0.1], head: [lerp(0.25, -0.15, smooth(0.3, 1.8, t)), lerp(-0.6, 0, smooth(0.3, 1.8, t)), 0] });
      boy.userData.face({ brow: lerp(-0.1, 0.38, smooth(0.8, FIST, t)), browUp: -0.1, lid: lerp(0.4, 0.28, f), mouthW: 0.8, mouthOpen: 0.7, lookX: lerp(-0.8, 0, smooth(0.3, 1.6, t)) });
      amulet.scale.setScalar(f * (0.22 + Math.sin(t * 8) * 0.03)); al.intensity = f * 2;
      const k = ease(clamp(t / 4.05));
      look(camera, L3([0.9, 1.15, 3.8], [0.25, 1.15, 1.25], k), [0, lerp(0.95, 1.15, k), 0]);
    },
  };
}

// =====================================================================
// SHOT 7 – the young genius (26.55 – 30.7)
function shotWorkshop(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#080605', fog: ['#0c0907', 5, 16], fov: 38, envI: 0.25 });
  scene.add(mesh(G.box(9, 4.5, 9), mat.std('#ffffff', { map: stoneTexture('#4a4440', [4, 2], 21), side: THREE.BackSide, roughness: 0.95 }), [0, 2.25, -1]));
  const bench = mesh(G.box(2.6, 0.12, 1.1), mat.std('#ffffff', { map: woodTexture('#6b4a2f', [2, 1]) }), [0, 0.95, -0.6]); scene.add(bench);
  for (const x of [-1.2, 1.2]) for (const z of [-1.05, -0.15]) scene.add(mesh(G.box(0.1, 0.95, 0.1), mat.std('#4a3020'), [x, 0.47, z]));
  const prints = textTexture(['ΔE = hν', 'r = 2.4 cm', 'coil  x12', 'Ω  ≈  3.7', 'TRANSMUTATION'], { bg: '#1e3a6a', fg: 'rgba(210,230,255,0.85)', font: '34px monospace', scribble: 8 });
  for (const [x, y, ry] of [[-1.6, 2.3, 0.1], [0.2, 2.6, 0], [1.9, 2.2, -0.1]]) scene.add(mesh(G.plane(1.3, 0.75), mat.std('#ffffff', { map: prints, roughness: 0.9 }), [x, y, -5.45], [0, 0, ry], null, false));
  const gears = [];
  for (const [x, y, r] of [[-3.0, 2.8, 0.45], [-2.35, 2.25, 0.3], [3.1, 2.9, 0.5]]) {
    const g = new THREE.Group(); g.position.set(x, y, -5.4);
    g.add(mesh(G.torus(r, r * 0.18, 8, 28), mat.metal('#b8863a', { roughness: 0.4 })));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add(mesh(G.box(r * 0.25, r * 0.25, r * 0.2), mat.metal('#b8863a'), [Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15, 0], [0, 0, a])); }
    scene.add(g); gears.push([g, r]);
  }
  // grimoire with glowing runes
  const book = new THREE.Group(); book.position.set(-0.85, 1.02, -0.55); book.rotation.y = 0.4; scene.add(book);
  const pageM = new THREE.MeshStandardMaterial({ color: '#e8dcc0', emissive: '#4aff8a', emissiveMap: runeTexture('#ffffff', 4), emissiveIntensity: 1.2, roughness: 0.9 });
  for (const s of [1, -1]) book.add(mesh(G.box(0.36, 0.02, 0.48), pageM, [s * 0.19, 0.02, 0], [0, 0, -s * 0.12]));
  const bookL = new THREE.PointLight('#4aff7a', 3, 3, 1.5); bookL.position.set(-0.85, 1.4, -0.4); scene.add(bookL);
  // device being built
  const dev = new THREE.Group(); dev.position.set(0.25, 1.01, -0.6); scene.add(dev);
  dev.add(mesh(G.cyl(0.18, 0.22, 0.12, 16), mat.metal('#8a6a3a')));
  for (let i = 0; i < 3; i++) dev.add(mesh(G.torus(0.13 - i * 0.02, 0.012, 6, 24), mat.metal('#c87a3a'), [0, 0.12 + i * 0.05, 0], [Math.PI / 2, 0, 0]));
  const devCore = mesh(G.sph(0.07, 16, 12), mat.glow('#7affd0', 2), [0, 0.24, 0]); dev.add(devCore);
  const devL = new THREE.PointLight('#7affd0', 0, 3, 1.5); devL.position.y = 0.3; dev.add(devL);
  const bot = new THREE.Group(); bot.position.set(1.05, 1.01, -0.85); scene.add(bot);
  bot.add(mesh(G.cyl(0.07, 0.09, 0.22, 10), mat.metal('#b8863a'), [0, 0.11, 0])); const bhead = mesh(G.sph(0.07, 12, 8), mat.metal('#b8863a'), [0, 0.28, 0]); bot.add(bhead);
  bhead.add(mesh(G.sph(0.018, 6, 4), mat.glow('#ff5a2a', 3), [0.025, 0.01, 0.06])); bhead.add(mesh(G.sph(0.018, 6, 4), mat.glow('#ff5a2a', 3), [-0.025, 0.01, 0.06]));
  for (const x of [-2.2, 2.0]) { scene.add(mesh(G.cyl(0.04, 0.04, 0.25, 8), mat.std('#e8e0c8'), [x, 1.13, -0.9])); const c = glow('#ffb860', 0.4); c.position.set(x, 1.32, -0.9); scene.add(c); const cl = new THREE.PointLight('#ffa050', 3, 6, 1.6); cl.position.set(x, 1.4, -0.9); scene.add(cl); }
  const teen = makeHuman({ height: 1.58, headScale: 1.22, skin: '#d6a57a', hair: '#15100d', hairStyle: 'wavy', eyes: '#5b6169', shirt: '#e3d8c0', vest: '#6e2430', pants: '#4a3a2a', scarf: '#2f6b3a' });
  teen.position.set(0.1, 0, -1.45); scene.add(teen);
  const tool = mesh(G.cyl(0.012, 0.012, 0.22, 6), mat.metal('#555'), [0, -0.33, 0.06], [1.2, 0, 0], null, false); teen.userData.J.elbowR.add(tool);
  const r = rng(8); const sp = Array.from({ length: 120 }, () => [r(), r(), r(), r()]);
  scene.add(auto(makeParticles(120, (i, t, o) => {
    const [a, b, c, d] = sp[i]; const period = 0.55; const burst = Math.floor((t + a * 0.1) / period); const k = ((t + a * 0.1) % period) / period;
    const rr = rng(burst * 131 + i)(); const vx = (b - 0.5) * 1.6, vz = (c - 0.5) * 1.6 + 0.4, vy = 0.6 + d * 1.4;
    const tt = k * 0.6; o.x = 0.25 + vx * tt; o.y = 1.25 + vy * tt - 4.9 * tt * tt; o.z = -0.6 + vz * tt; o.a = (1 - k) * (rr > 0.25 ? 1 : 0); o.s = 0.6;
  }, { color: '#ffd080', size: 0.025 })));
  scene.add(new THREE.AmbientLight('#2a2018', 0.5));
  return {
    scene, camera,
    update(t) {
      const sold = Math.sin(t * 7) * 0.08;
      teen.userData.pose({ torso: [0.3, 0, 0], head: [0.35 - smooth(2.6, 3.4, t) * 0.4, 0, 0], armL: [-0.9, 0.2, 0.15], elbowL: -0.9, armR: [-1.0 + sold, -0.25, -0.12], elbowR: -0.8 - sold });
      teen.userData.face({ brow: 0.25, lid: lerp(0.35, 0.15, smooth(2.6, 3.4, t)), lookY: lerp(-0.6, 0.2, smooth(2.6, 3.4, t)), mouthW: 0.7, mouthTilt: 0.15 * smooth(2.6, 3.4, t) });
      gears.forEach(([g, r], i) => { g.rotation.z = t * (i % 2 ? -1 : 1) * 0.9 / r * 0.3; });
      bhead.rotation.y = Math.sin(t * 1.6) * 0.6;
      const p = smooth(0.5, 3.8, t); devCore.material.emissiveIntensity = 1 + p * 4; devL.intensity = p * 4 * (0.9 + 0.1 * Math.sin(t * 30)); devCore.scale.setScalar(0.8 + p * 0.6);
      bookL.intensity = 2.5 + Math.sin(t * 3) * 0.6;
      const k = ease(clamp(t / 4.15));
      const ang = lerp(0.7, -0.1, k);
      look(camera, [Math.sin(ang) * lerp(3.4, 1.9, k) + 0.1, lerp(1.35, 1.5, k), Math.cos(ang) * lerp(3.4, 1.9, k) - 0.9], [0.1, lerp(1.1, 1.35, k), -1.2]);
    },
  };
}

// =====================================================================
// UNIVERSITY LAB (shots 8 + 9)
function labRoom(scene) {
  scene.add(mesh(G.plane(30, 30), mat.std('#ffffff', { map: stoneTexture('#7a7468', [10, 10], 31), roughness: 0.6 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  scene.add(mesh(G.box(16, 6, 14), mat.std('#c9c2ae', { side: THREE.BackSide, roughness: 0.95 }), [0, 3, -2]));
  const eq = textTexture(['E = mc²', '∇×B = μ₀J + μ₀ε₀∂E/∂t', 'ψ(x,t) = Ae^{i(kx-ωt)}', 'λ = h / p', '∫ Φ · dA  →  ∞ ?'], { bg: '#1f3326', fg: 'rgba(240,240,225,0.85)', font: '40px serif', scribble: 4, seed: 6 });
  scene.add(mesh(G.plane(6, 2.2), mat.std('#ffffff', { map: eq, roughness: 0.95 }), [-2.5, 2.5, -8.9], [0, 0, 0], null, false));
  scene.add(mesh(G.box(6.2, 0.1, 0.15), mat.std('#5a4630'), [-2.5, 1.35, -8.85]));
  for (const x of [-4, 0, 4]) { scene.add(mesh(G.box(0.4, 0.06, 2.5), mat.glow('#f4f8ff', 1.6), [x, 5.95, -3])); }
  // machine
  const mac = new THREE.Group(); mac.position.set(2.4, 0, -5.2); scene.add(mac);
  mac.add(mesh(G.box(2.6, 0.6, 1.4), mat.metal('#4a4f55', { roughness: 0.5 }), [0, 0.3, 0]));
  mac.add(mesh(G.torus(1.25, 0.16, 12, 40), mat.metal('#6a7078', { roughness: 0.35 }), [0, 2.0, 0]));
  const disc = mesh(new THREE.CircleGeometry(1.12, 40), new THREE.MeshBasicMaterial({ map: runeTexture('#7dffa0', 13), color: '#88ffb0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [0, 2.0, 0], [0, 0, 0], null, false);
  mac.add(disc);
  const coils = [];
  for (const x of [-1.8, 1.8]) {
    mac.add(mesh(G.cyl(0.18, 0.22, 2.6, 12), mat.metal('#3a3e44'), [x, 1.6, 0]));
    for (let i = 0; i < 9; i++) mac.add(mesh(G.torus(0.24, 0.035, 6, 16), mat.metal('#c87a3a', { roughness: 0.3 }), [x, 0.7 + i * 0.22, 0], [Math.PI / 2, 0, 0]));
    const top = mesh(G.sph(0.22, 16, 12), mat.glow('#8affc0', 2), [x, 3.0, 0]); mac.add(top); coils.push(top);
  }
  const macL = new THREE.PointLight('#5aff9a', 6, 10, 1.4); macL.position.set(0, 2, 1); mac.add(macL);
  // electric arcs
  const arcGeo = new THREE.BufferGeometry(); const arcPos = new Float32Array(3 * 2 * 40); arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPos, 3));
  const arcs = new THREE.LineSegments(arcGeo, new THREE.LineBasicMaterial({ color: '#c8ffe8', transparent: true, blending: THREE.AdditiveBlending })); arcs.frustumCulled = false; mac.add(arcs);
  const updateArcs = (t, energy) => {
    const fr = Math.floor(t * 24); const rr = rng(fr * 7 + 1);
    let k = 0;
    for (let a = 0; a < 2; a++) {
      const sx = a ? 1.8 : -1.8; let px = sx, py = 3.0, pz = 0;
      for (let s = 0; s < 20; s++) {
        const f = (s + 1) / 20; const nx = lerp(sx, 0, f) + (rr() - 0.5) * 0.35 * energy, ny = lerp(3.0, 2.0 + Math.sin(f * 3.1) * 0.6, f) + (rr() - 0.5) * 0.35 * energy, nz = (rr() - 0.5) * 0.3;
        arcPos.set([px, py, pz, nx, ny, nz], k); k += 6; px = nx; py = ny; pz = nz;
      }
    }
    arcGeo.attributes.position.needsUpdate = true;
    arcs.material.opacity = clamp(energy) * (rr() > 0.3 ? 1 : 0.2);
  };
  // table + blueprint
  const table = new THREE.Group(); table.position.set(0, 0, 0); scene.add(table);
  table.add(mesh(G.box(1.8, 0.08, 1.0), mat.std('#ffffff', { map: woodTexture('#5a3e26', [1, 1]) }), [0, 0.95, 0]));
  for (const x of [-0.8, 0.8]) for (const z of [-0.42, 0.42]) table.add(mesh(G.box(0.07, 0.95, 0.07), mat.std('#3a2614'), [x, 0.47, z]));
  const bp = textTexture(['PORTAL  MK-I', 'flux ×4.7', 'ERROR?', '— V.V.D.'], { w: 512, h: 384, bg: '#1d3f78', fg: 'rgba(220,235,255,0.9)', font: '30px monospace', scribble: 10, seed: 3 });
  table.add(mesh(G.plane(0.9, 0.65), mat.std('#ffffff', { map: bp, roughness: 0.9 }), [0, 1.0, 0], [-Math.PI / 2, 0, 0.1], null, false));
  scene.add(new THREE.HemisphereLight('#e8f0ff', '#5a5040', 0.7));
  const key = keyLight('#f0f4ff', 1.1, [2, 8, 4], [0, 1, -1], true, 6); scene.add(key, key.target);
  return { mac, disc, coils, macL, updateArcs, table };
}

function shotLab(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#101010', fog: ['#1a1c1e', 9, 26], fov: 36, envI: 0.35 });
  const lab = labRoom(scene);
  const reed = makeHuman({ height: 1.9, build: 0.88, skin: '#e2b896', hair: '#5a3b22', hairStyle: 'short', eyes: '#5d7a99', shirt: '#2f4f86', vest: '#2f4f86', pants: '#3a3a42', coat: '#eeeeea', coatLen: 0.85, collar: '#e0e0dc' });
  reed.position.set(-1.05, 0, 0.1); reed.rotation.y = 1.15; scene.add(reed);
  const vic = makeHuman({ height: 1.86, skin: '#d6a57a', hair: '#0f0c0b', hairStyle: 'slick', moustache: '#0f0c0b', eyes: '#5b6169', turtleneck: true, shirt: '#1f4d2b', vest: '#1f4d2b', pants: '#2a2a2e', coat: '#34373c', coatLen: 0.92, collar: '#2a2c30' });
  vic.position.set(1.05, 0, 0.1); vic.rotation.y = -1.15; scene.add(vic);
  const WARN = 3.46, REFUSE = 6.0;
  return {
    scene, camera,
    update(t) {
      const w = smooth(WARN, WARN + 0.5, t) * (1 - smooth(REFUSE, REFUSE + 0.4, t));
      const pointAt = smooth(WARN + 1.2, WARN + 1.8, t);
      reed.userData.pose({ armR: [lerp(0.05, -1.25, w), lerp(0, 0.4 - pointAt * 0.5, w), lerp(-0.1, -0.1 - pointAt * 0.5, w)], elbowR: lerp(-0.15, -0.25, w), armL: [lerp(0.05, -0.4, w), 0, 0.2], elbowL: lerp(-0.15, -1.2, w), torso: [0.12 * w, 0, 0], head: [lerp(0.05, 0.35 - pointAt * 0.4, w), lerp(0, -0.2, smooth(REFUSE, REFUSE + 0.6, t)), Math.sin(t * 6) * 0.05 * w] });
      reed.userData.face({ brow: lerp(0, -0.25, w + smooth(REFUSE, REFUSE + 0.5, t)), browUp: 0.5 * w + 0.5 * smooth(REFUSE, REFUSE + 0.5, t), lid: 0.1, mouthOpen: 1 + 1.5 * w * (0.5 + 0.5 * Math.sin(t * 14)), mouthW: 0.9 });
      const cross = smooth(REFUSE - 0.3, REFUSE + 0.3, t);
      const turn = smooth(REFUSE + 0.3, REFUSE + 1.1, t);
      vic.rotation.y = lerp(-1.15, -2.3, turn);
      vic.userData.pose({ armL: [lerp(0.05, -0.6, cross), lerp(0, -0.75, cross), lerp(0.12, 0.05, cross)], elbowL: lerp(-0.15, -2.1, cross), armR: [lerp(0.05, -0.55, cross), lerp(0, 0.75, cross), lerp(-0.12, -0.05, cross)], elbowR: lerp(-0.15, -2.1, cross), head: [lerp(-0.08, -0.22, cross), lerp(0, 0.5, turn), 0], torso: [-0.05, 0, 0] });
      vic.userData.face({ brow: lerp(0.15, 0.35, cross), browUp: -0.1, lid: lerp(0.3, 0.45, cross), mouthTilt: lerp(0.1, 0.25, cross), mouthW: 1.1 });
      const e = 0.35 + 0.25 * Math.sin(t * 3);
      lab.updateArcs(t, e); lab.disc.rotation.z = t * 0.7; lab.macL.intensity = 4 + e * 4;
      // camera: two-shot → over Victor's shoulder on Reed → Victor turning away
      if (t < WARN) {
        const k = ease(t / WARN);
        look(camera, L3([0.3, 1.55, 5.4], [0, 1.6, 4.0], k), [0, 1.45, -0.5]);
      } else if (t < REFUSE) {
        const k = ease((t - WARN) / (REFUSE - WARN));
        look(camera, L3([2.1, 1.75, 1.5], [1.95, 1.7, 1.15], k), [-1.0, lerp(1.55, 1.4, k), -0.1]);
      } else {
        const k = ease(clamp((t - REFUSE) / 2.0));
        look(camera, L3([-0.4, 1.6, 2.9], [-0.1, 1.65, 2.3], k), [1.1, 1.65, 0]);
      }
    },
  };
}

function shotExplosion(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#101010', fog: ['#1a1c1e', 8, 26], fov: 38, envI: 0.3 });
  const lab = labRoom(scene);
  lab.table.position.set(-3, 0, 1.5);
  const body = new THREE.Group(); body.rotation.y = Math.PI; scene.add(body);
  const vic = makeHuman({ height: 1.86, skin: '#d6a57a', hair: '#0f0c0b', hairStyle: 'slick', moustache: '#0f0c0b', eyes: '#5b6169', turtleneck: true, shirt: '#1f4d2b', vest: '#1f4d2b', pants: '#2a2a2e', coat: '#34373c', coatLen: 0.92, collar: '#2a2c30' });
  body.add(vic);
  const BOOM = 0.39;
  const r = rng(12);
  const fireTex = smokeTexture(9);
  const fb = Array.from({ length: 90 }, () => { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u); return [Math.cos(a) * s, Math.abs(u) * 0.8 + 0.1, Math.sin(a) * s, r(), r()]; });
  const ball = auto(makeParticles(90, (i, t, o) => {
    const [x, y, z, sp, c] = fb[i]; const k = t - BOOM; if (k < 0) { o.a = 0; o.x = o.y = o.z = 0; return; }
    const R = (1 - Math.exp(-k * 4)) * (2.2 + sp * 2.5);
    o.x = 2.4 + x * R; o.y = 2.0 + y * R + k * 0.4; o.z = -5.2 + z * R + 1; o.a = Math.max(0, 1 - k / (1.2 + sp)); o.s = 2 + k * 3 + c * 2;
  }, { color: '#ffa040', size: 0.6, texture: fireTex }));
  scene.add(ball);
  const gball = auto(makeParticles(50, (i, t, o) => {
    const [x, y, z, sp] = fb[i]; const k = t - BOOM; if (k < 0) { o.a = 0; o.x = o.y = o.z = 0; return; }
    const R = (1 - Math.exp(-k * 5)) * (1.5 + sp * 2); o.x = 2.4 + x * R; o.y = 2 + y * R; o.z = -4.2 + z * R; o.a = Math.max(0, 1 - k / 0.8); o.s = 2 + k * 2;
  }, { color: '#60ff90', size: 0.6, texture: fireTex }));
  scene.add(gball);
  const smoke = auto(makeParticles(60, (i, t, o) => {
    const [x, y, z, sp, c] = fb[i]; const k = t - BOOM - 0.3; if (k < 0) { o.a = 0; o.x = o.y = o.z = 0; return; }
    o.x = 2.4 + x * (2 + k * 0.8); o.y = 1 + y * 2 + k * 0.7; o.z = -4.5 + z * 2; o.a = Math.min(1, k) * 0.55; o.s = 4 + k * 2 + c * 2;
  }, { color: '#3a3a3a', size: 0.8, texture: fireTex, additive: false }));
  scene.add(smoke);
  const debris = [];
  for (let i = 0; i < 40; i++) {
    const d = mesh(G.box(0.05 + r() * 0.2, 0.03 + r() * 0.1, 0.05 + r() * 0.2), r() < 0.5 ? mat.metal('#6a7078') : mat.std('#d8d0bd'), [0, 0, 0]);
    const u = r(), a = (r() - 0.5) * 2.6; d.userData.v = [Math.sin(a) * (3 + u * 5), 2 + r() * 4, Math.cos(a) * (3 + u * 5)]; d.userData.spin = [r() * 10, r() * 10, r() * 10];
    scene.add(d); debris.push(d);
  }
  const ring = mesh(G.torus(1, 0.06, 8, 48), new THREE.MeshBasicMaterial({ color: '#c8ffe0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [2.4, 2.0, -5.0], [0, 0, 0], null, false);
  scene.add(ring);
  const boomL = new THREE.PointLight('#ffb060', 0, 30, 1.2); boomL.position.set(2.4, 2.2, -4); scene.add(boomL);
  const fires = [];
  for (const [x, z] of [[1.0, -3.2], [3.6, -3.6], [0.2, -1.8]]) { const f = auto(makeFire(0.6, x * 10 | 0)); f.position.set(x, 0, z); f.visible = false; scene.add(f); fires.push(f); }
  return {
    scene, camera,
    update(t) {
      const k = t - BOOM;
      const flyK = clamp(k / 0.75);
      if (k < 0) {
        body.position.set(2.0, 0, -2.6);
        vic.rotation.x = 0; vic.position.set(0, 0, 0);
        vic.userData.pose({ armR: [-1.0, 0, -0.1], elbowR: -0.6, armL: [-0.3, 0, 0.2], torso: [0.1, 0, 0] });
      } else if (k < 1.6) {
        body.position.set(lerp(2.0, 0.6, flyK), Math.sin(flyK * Math.PI) * 0.9, lerp(-2.6, 1.6, ease(flyK)));
        vic.rotation.x = lerp(0, -1.45, ease(flyK)); vic.position.y = lerp(0, 0.18, flyK);
        vic.userData.pose({ armR: [-2.4, 0, -0.4], elbowR: -2.0, armL: [-1.2, 0, 0.9], elbowL: -0.4, legL: [-0.6, 0, 0.1], kneeL: 0.8, legR: [-0.2, 0, -0.1], kneeR: 0.4, head: [0.4, 0.2, 0] });
      } else {
        const up = smooth(1.7, 2.6, k);
        body.position.set(0.6, 0, 1.6);
        vic.rotation.x = lerp(-1.45, -0.35, up); vic.position.y = lerp(0.18, 0.05, up);
        vic.userData.pose({ hipY: lerp(0, -0.55, up), legL: [lerp(-0.6, -1.4, up), 0, 0.15], kneeL: lerp(0.8, 1.6, up), legR: [lerp(-0.2, -1.2, up), 0, -0.15], kneeR: lerp(0.4, 0.9, up), armR: [lerp(-2.4, -2.55, up), lerp(0, -0.25, up), lerp(-0.4, -0.15, up)], elbowR: lerp(-2.0, -2.35, up), armL: [lerp(-1.2, -0.4, up), 0, lerp(0.9, 0.5, up)], elbowL: -0.4, head: [lerp(0.4, -0.1, up), lerp(0.2, -0.3, smooth(2.8, 3.6, k)), 0], torso: [lerp(0, 0.55, up), 0, 0] });
      }
      vic.userData.face({ brow: k > 0 ? 0.45 : 0.2, browUp: k > 0 ? -0.2 : 0, lid: k > 2.5 ? 0.35 : 0.1, mouthOpen: k > 0 && k < 1.5 ? 3 : 1.2, mouthW: 0.8 });
      const e = k < 0 ? 0.6 + t * 2 : Math.max(0, 1.4 - k * 2);
      lab.updateArcs(t, e); lab.disc.rotation.z = t * 3; lab.disc.material.opacity = k < 0 ? 1 : Math.max(0, 1 - k * 3);
      lab.macL.intensity = k < 0 ? 6 + t * 30 : Math.max(0, 20 - k * 30);
      boomL.intensity = k < 0 ? 0 : 120 * Math.exp(-k * 3) + 6 * (k > 0.6 ? 1 : 0) * (0.8 + 0.2 * Math.sin(t * 20));
      ring.visible = k > 0; if (k > 0) { ring.scale.setScalar(0.5 + k * 9); ring.material.opacity = Math.max(0, 1 - k * 1.6); ring.lookAt(camera.position); }
      for (const d of debris) {
        if (k < 0) { d.visible = false; continue; }
        d.visible = true; const [vx, vy, vz] = d.userData.v; const tt = Math.min(k, 1.2);
        d.position.set(2.4 + vx * tt, Math.max(0.03, 2.0 + vy * tt - 4.9 * tt * tt), -4.6 + vz * tt);
        d.rotation.set(d.userData.spin[0] * tt, d.userData.spin[1] * tt, d.userData.spin[2] * tt);
      }
      fires.forEach((f, i) => { f.visible = k > 0.5 + i * 0.15; f.userData.power = 0.6; });
      const amp = k < 0 ? 0.003 : 0.18 * Math.exp(-k * 2.5);
      if (k < 1.8) look(camera, add3([5.6, 1.6, 2.4], shake(t, amp, 3)), add3([1.4, 1.5, -2.2], shake(t, amp * 0.5, 7)), -0.12);
      else { const kk = ease(clamp((k - 1.8) / 2.3)); look(camera, add3(L3([2.6, 1.4, 4.3], [1.4, 1.05, 3.2], kk), shake(t, 0.01, 2)), [0.6, 0.85, 1.6], -0.05); }
    },
  };
}

// =====================================================================
// SHOT 10 – Tibetan forge and the mask (43.1 – 48.95)
function shotForge(ctx) {
  const { scene, camera } = stage(ctx, { sky: ['#3a6aa8', '#c8d8ea', '#8a9aaa'], fog: ['#b8c8da', 30, 160], fov: 38, envI: 0.3 });
  scene.add(mesh(G.plane(300, 300), mat.std('#d8e2ee', { roughness: 1 }), [0, -0.01, 0], [-Math.PI / 2, 0, 0]));
  const mr = rng(5);
  for (let i = 0; i < 10; i++) { const m = mountain(14 + mr() * 16, 26 + mr() * 30, '#8a9ab0', '#f4f8ff', i + 20); m.position.set(-80 + i * 18 + mr() * 6, -2, -70 - mr() * 40); scene.add(m); }
  const stoneM = mat.std('#ffffff', { map: stoneTexture('#7a6a5a', [3, 3], 41), roughness: 0.9 });
  scene.add(mesh(G.box(12, 0.3, 10), stoneM, [0, 0.15, 0]));
  // back wall with an open arch to the mountains
  for (const x of [-4.2, 4.2]) scene.add(mesh(G.box(4.6, 6, 0.8), stoneM, [x, 3, -4]));
  scene.add(mesh(G.box(13, 1.6, 0.8), stoneM, [0, 6.5, -4]));
  scene.add(mesh(new THREE.TorusGeometry(1.9, 0.4, 8, 24, Math.PI), stoneM, [0, 4.2, -4]));
  for (const x of [-6, 6]) scene.add(mesh(G.box(0.8, 7, 10), stoneM, [x, 3.5, 0]));
  scene.add(mesh(G.box(13, 0.5, 10), stoneM, [0, 7.3, 0]));
  for (let i = 0; i < 6; i++) { const f = mesh(G.plane(0.5, 1.2), mat.cloth(['#d8402a', '#e8c43a', '#3a8ad8', '#f4f4f4', '#3ab84a'][i % 5], { side: THREE.DoubleSide }), [-2.5 + i, 5.5 - Math.abs(i - 2.5) * 0.15, -3.55], [0, 0, 0], null, false); scene.add(f); }
  // forge
  const forge = new THREE.Group(); forge.position.set(-2.6, 0.3, -1.6); scene.add(forge);
  forge.add(mesh(G.box(1.8, 1.2, 1.4), stoneM, [0, 0.6, 0]));
  forge.add(mesh(G.plane(1.0, 0.5), mat.glow('#ff7a1a', 4), [0, 0.65, 0.71], [0, 0, 0], null, false));
  const ff = auto(makeFire(0.9, 7)); ff.position.set(0, 1.2, 0); forge.add(ff);
  forge.add(mesh(G.cyl(0.3, 0.5, 3, 8), stoneM, [0, 2.6, -0.2]));
  const anvil = new THREE.Group(); anvil.position.set(-0.8, 0.3, -0.6); scene.add(anvil);
  anvil.add(mesh(G.box(0.35, 0.6, 0.35), mat.metal('#2a2a2a', { roughness: 0.6 }), [0, 0.3, 0])); anvil.add(mesh(G.box(0.8, 0.22, 0.32), mat.metal('#2a2a2a', { roughness: 0.5 }), [0, 0.7, 0]));
  const monkSpec = { height: 1.66, skin: '#c99566', hairStyle: 'bald', eyes: '#3a2a1a', robe: '#c96a1a', sash: '#7a1f1f', shirt: '#c96a1a', vest: '#c96a1a', pants: '#7a1f1f', sleeves: false };
  const monk1 = makeHuman(monkSpec); monk1.position.set(-0.55, 0.3, 0.25); monk1.rotation.y = 0.9; scene.add(monk1);
  const monk2 = makeHuman({ ...monkSpec, height: 1.6, robe: '#8a1f2a', sash: '#d8a03a' }); monk2.position.set(-1.6, 0.3, -0.9); monk2.rotation.y = 0.6; scene.add(monk2);
  const tongs = mesh(G.box(0.03, 0.03, 0.8), mat.metal('#2a2a2a'), [0, -0.3, 0.38], [0, 0, 0], null, false); monk1.userData.J.elbowR.add(tongs);
  // hooded Victor
  const vic = makeHuman({ height: 1.88, skin: '#d0a07a', hair: '#0f0c0b', hairStyle: 'slick', eyes: '#5b6169', shirt: '#1f3d26', vest: '#1f3d26', pants: '#1f2a22', hood: '#1d4a29', cloak: '#173f22', coat: '#1f3d26', coatLen: 1.0 });
  vic.position.set(0.85, 0.3, 0.2); vic.rotation.y = -1.25; scene.add(vic);
  const hr = vic.userData.J.headRadius;
  const mask = maskProp(hr * 1.02);
  mask.traverse((o) => { if (o.material?.isMeshStandardMaterial && o.material.metalness > 0.5) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ff5a1a'); o.material.emissiveIntensity = 1.6; } });
  scene.add(mask);
  const maskGlow = glow('#ff7a2a', 0.8); mask.add(maskGlow);
  const r = rng(14); const em = Array.from({ length: 70 }, () => [r(), r(), r()]);
  scene.add(auto(makeParticles(70, (i, t, o) => { const [a, b, c] = em[i]; const k = (t * 0.3 + a) % 1; o.x = -2.6 + (b - 0.5) * 1.2 + Math.sin(t + i) * 0.3 * k; o.y = 1.6 + k * 4; o.z = -1.6 + (c - 0.5) * 1.2; o.a = 1 - k; o.s = 0.6; }, { color: '#ffa040', size: 0.04 })));
  const st = Array.from({ length: 40 }, () => [r(), r(), r()]);
  const steamT0 = 4.15;
  scene.add(auto(makeParticles(40, (i, t, o) => { const [a, b, c] = st[i]; const k = t - steamT0 - a * 0.4; if (k < 0) { o.a = 0; o.x = o.y = o.z = 0; return; } const head = mask.position; o.x = head.x + (b - 0.5) * 0.5 * (1 + k); o.y = head.y + k * 0.9; o.z = head.z + (c - 0.5) * 0.4; o.a = Math.max(0, 0.7 - k * 0.5); o.s = 1 + k * 3; }, { color: '#f4f4f4', size: 0.5, texture: smokeTexture(2), additive: false })));
  scene.add(new THREE.HemisphereLight('#c8dcff', '#6a5a4a', 0.8));
  const sun = keyLight('#fff2dc', 1.6, [-6, 14, -20], [0, 0, 0], true, 6); scene.add(sun, sun.target);
  const forgeL = new THREE.PointLight('#ff7a2a', 10, 8, 1.5); forgeL.position.set(-2.0, 1.6, -0.6); scene.add(forgeL);
  const PUT = 3.7;
  const q = new THREE.Quaternion();
  return {
    scene, camera,
    update(t) {
      monk1.userData.pose({ armR: [lerp(-0.9, -1.4, smooth(0.5, 2.0, t)), 0.2, -0.1], elbowR: -0.5, armL: [-0.5, 0, 0.2], elbowL: -1.2, head: [0.2, 0, 0] });
      monk1.userData.face({ lid: 0.35, brow: -0.05 });
      monk2.userData.pose({ armL: [-1.1, 0.5, 0.2], elbowL: -1.8, armR: [-1.1, -0.5, -0.2], elbowR: -1.8, head: [0.1, 0.4, 0] });
      monk2.userData.face({ lid: 0.6 });
      const reach = smooth(2.0, 3.0, t), lift = smooth(PUT - 0.3, PUT + 0.4, t);
      vic.userData.pose({ armL: [lerp(0.05, -2.0 - lift * 0.4, reach), 0, lerp(0.1, -0.1, reach)], elbowL: lerp(-0.15, -1.3 - lift * 0.6, reach), armR: [lerp(0.05, -2.0 - lift * 0.4, reach), 0, lerp(-0.1, 0.1, reach)], elbowR: lerp(-0.15, -1.3 - lift * 0.6, reach), head: [lerp(0.15, -0.1 - 0.25 * smooth(PUT + 0.4, PUT + 0.8, t), lift), 0, 0], torso: [lerp(0, -0.12, smooth(PUT + 0.4, PUT + 0.8, t)), 0, 0] });
      vic.userData.face({ brow: 0.35, lid: lerp(0.3, 0.6, lift), mouthW: 0.8 });
      vic.userData.J.cloak.userData.update(t, 0.35, 0.2);
      // mask: on the tongs → in Victor's hands → on his face
      monk1.updateMatrixWorld(true); vic.updateMatrixWorld(true);
      const up = new THREE.Vector3(0, hr * 0.95, 0);
      const tip = tongs.localToWorld(new THREE.Vector3(0, 0, 0.42));
      const hands = new THREE.Vector3(); vic.userData.J.handL.getWorldPosition(hands); const h2 = new THREE.Vector3(); vic.userData.J.handR.getWorldPosition(h2); hands.add(h2).multiplyScalar(0.5);
      const head = vic.userData.J.head; const headO = new THREE.Vector3(); head.getWorldPosition(headO); head.getWorldQuaternion(q);
      const toHands = smooth(2.4, 3.0, t), onFace = smooth(PUT, PUT + 0.45, t);
      const centre = tip.clone().lerp(hands.add(new THREE.Vector3(0, 0.05, 0)), toHands);
      const qa = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), lerp(-0.3, -1.25, toHands));
      mask.quaternion.copy(qa).slerp(q, onFace);
      const off = up.clone().applyQuaternion(mask.quaternion);
      mask.position.copy(centre.sub(off).lerp(headO, onFace));
      const heat = Math.max(0.15, 1.6 - smooth(PUT + 0.3, 5.8, t) * 1.45);
      mask.traverse((o) => { if (o.material?.emissive && o.material.metalness > 0.5) o.material.emissiveIntensity = heat; });
      maskGlow.scale.setScalar(heat * 0.6);
      const k = ease(clamp(t / 5.85));
      if (t < 2.0) look(camera, L3([1.6, 1.4, 7.8], [1.2, 1.7, 5.4], ease(t / 2)), [0, lerp(3.5, 1.8, ease(t / 2)), -6]);
      else look(camera, add3(L3([1.0, 2.1, 3.6], [1.75, 2.15, 1.3], ease(clamp((t - 2) / 3.5))), shake(t, t > PUT + 0.4 && t < PUT + 1.3 ? 0.02 : 0.004)), L3([0.1, 1.7, -0.5], [0.85, 2.05, 0.2], ease(clamp((t - 2) / 3.2))));
      void k;
    },
  };
}

// =====================================================================
// SHOT 11 – the kingdom (48.95 – 52.0)
function shotKingdom(ctx) {
  const { scene, camera } = stage(ctx, { sky: ['#1a1a3a', '#e8784a', '#3a2030'], fog: ['#6a4a5a', 25, 140], fov: 40, envI: 0.3 });
  scene.add(mesh(G.plane(400, 400), mat.std('#2a2a24'), [0, -20, 0], [-Math.PI / 2, 0, 0]));
  const r = rng(21);
  // city (instanced houses + roofs)
  const N = 420;
  const houses = new THREE.InstancedMesh(G.box(1, 1, 1), mat.std('#cfc4b0'), N);
  const roofs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 0.8, 4), mat.std('#9a3a2a', { flatShading: true }), N);
  const wins = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI - Math.PI, R = 14 + Math.sqrt(r()) * 70;
    const x = Math.cos(a) * R * 1.3, z = Math.sin(a) * R - 6; const w = 1.5 + r() * 2, h = 1.5 + r() * 3;
    p.set(x, -20 + h / 2, z); s.set(w, h, w); q.setFromEuler(new THREE.Euler(0, r() * 3, 0)); m4.compose(p, q, s); houses.setMatrixAt(i, m4);
    p.set(x, -20 + h + 0.4 * w, z); s.set(w * 0.95, w, w * 0.95); m4.compose(p, q, s); roofs.setMatrixAt(i, m4);
    if (r() < 0.3) wins.push([x, -20 + h * 0.5, z]);
  }
  scene.add(houses, roofs);
  scene.add(auto(makeParticles(wins.length, (i, t, o) => { const [x, y, z] = wins[i]; o.x = x; o.y = y; o.z = z; o.a = 0.9; o.s = 1; }, { color: '#ffc070', size: 0.9 })));
  for (let i = 0; i < 9; i++) { const a = -Math.PI + 0.25 + i * 0.32, R = 30 + r() * 30; const x = Math.cos(a) * R * 1.3, z = Math.sin(a) * R - 6; const h = 8 + r() * 10; scene.add(mesh(G.cyl(1.2, 1.4, h, 10), mat.std('#8a8478'), [x, -20 + h / 2, z])); scene.add(mesh(G.cone(1.7, 4, 10), mat.std('#2a5a3a'), [x, -20 + h + 2, z])); }
  // castle balcony
  const stoneM = mat.std('#ffffff', { map: stoneTexture('#5a5c62', [4, 1], 51), roughness: 0.9 });
  scene.add(mesh(G.box(12, 1, 6), stoneM, [0, -0.5, 1]));
  for (let x = -5.5; x <= 5.5; x += 1.1) scene.add(mesh(G.box(0.55, 1.1, 0.5), stoneM, [x, 0.55, -1.7]));
  scene.add(mesh(G.box(12, 0.2, 0.7), stoneM, [0, 1.15, -1.7]));
  scene.add(mesh(G.box(12, 14, 1), stoneM, [0, -7.5, -2.2]));
  for (const x of [-6.5, 6.5]) { scene.add(mesh(G.cyl(1.4, 1.5, 12, 12), stoneM, [x, 2, 0])); scene.add(mesh(G.cone(1.9, 4, 12), mat.std('#1f4d2b'), [x, 10, 0])); }
  const banners = [];
  for (const x of [-6.5, 6.5]) { const b = mesh(G.plane(1.4, 3.2, 6, 8), mat.cloth('#1f5a30', { side: THREE.DoubleSide }), [x, 4.5, -1.55]); b.add(mesh(G.cyl(0.4, 0.4, 0.02, 24), mat.metal('#c9a33a'), [0, 0.7, 0.02], [Math.PI / 2, 0, 0], null, false)); scene.add(b); banners.push(b); }
  // courtyard with robot guards
  const court = new THREE.Group(); court.position.set(0, -14, -14); scene.add(court);
  court.add(mesh(G.box(22, 0.4, 10), stoneM, [0, -0.2, 0]));
  const botM = mat.metal('#8f969e'); const cloakM = mat.cloth('#173f22', { side: THREE.DoubleSide });
  for (let i = 0; i < 24; i++) {
    const g = new THREE.Group(); g.position.set(-8.25 + (i % 12) * 1.5, 0, -2 + Math.floor(i / 12) * 3); court.add(g);
    g.add(mesh(G.cap(0.28, 0.9), botM, [0, 1.0, 0])); g.add(mesh(G.sph(0.22), botM, [0, 1.95, 0]));
    g.add(mesh(G.cyl(0.32, 0.45, 1.0, 10, true), mat.cloth('#1f4d2b', { side: THREE.DoubleSide }), [0, 1.0, 0]));
    g.add(mesh(G.plane(0.7, 1.4), cloakM, [0, 1.1, -0.3]));
    const e = glow('#ff3a2a', 0.18); e.position.set(0, 1.97, 0.22); g.add(e);
  }
  const doom = makeArmoredRuler({}); doom.position.set(-1.2, 0, 0.0); doom.rotation.y = Math.PI - 0.25; scene.add(doom);
  const J = doom.userData.J;
  const hg = glow('#5aff8a', 0.1); J.handR.add(hg);
  const hl = new THREE.PointLight('#5aff8a', 0, 5, 1.5); J.handR.add(hl);
  scene.add(new THREE.HemisphereLight('#ffb08a', '#2a1a2a', 0.7));
  const sun = keyLight('#ff9a5a', 1.8, [-20, 10, -60], [0, 0, 0], true, 6); scene.add(sun, sun.target);
  const LIGHT = 1.69;
  const sky = scene.children.find((c) => c.material?.uniforms?.top);
  return {
    scene, camera,
    update(t) {
      const raise = smooth(1.2, 2.0, t);
      doom.userData.pose({ armR: [lerp(0.05, -0.4, raise), 0, lerp(-0.12, -1.3, raise)], elbowR: lerp(-0.15, -0.5, raise), armL: [0.05, 0, 0.15], head: [0.1, 0.1, 0] });
      J.cloak.userData.update(t, 0.8, 0.4);
      hg.scale.setScalar(raise * (0.7 + 0.2 * Math.sin(t * 20))); hl.intensity = raise * 6;
      banners.forEach((b, i) => { b.rotation.y = Math.sin(t * 2 + i) * 0.15; });
      const fl = t > LIGHT ? Math.max(0, 1 - (t - LIGHT) / 0.4) : 0;
      sky.material.uniforms.top.value.setRGB(0.1 + fl * 0.8, 0.1 + fl * 0.8, 0.23 + fl * 0.9);
      const k = ease(clamp(t / 3.05));
      look(camera, L3([0.4, 2.3, 3.4], [2.5, 5.5, 8.0], k), L3([-1.2, 1.9, -1], [-1.0, -6, -18], k));
    },
  };
}

// =====================================================================
// SHOT 12 – science, sorcery, absolute will, villain or savior (52.0 – 57.5)
function shotPowers(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#030405', fog: ['#030405', 6, 22], fov: 36, envI: 0.45 });
  scene.add(mesh(G.plane(60, 60), mat.std('#0a0c0e', { roughness: 0.25, metalness: 0.6 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const doom = makeArmoredRuler({}); scene.add(doom);
  const J = doom.userData.J;
  // science: holographic schematics
  const holo = new THREE.Group(); scene.add(holo);
  const bp = textTexture(['DOOMBOT  MK-XII', 'TIME PLATFORM', 'FORCE FIELD  Ω', '≡≡≡≡≡≡≡≡'], { w: 512, h: 320, bg: 'rgba(0,0,0,0)', fg: 'rgba(120,230,255,0.95)', font: '30px monospace', scribble: 12, seed: 8 });
  const holoM = new THREE.MeshBasicMaterial({ map: bp, color: '#6ad8ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const pl = mesh(G.plane(1.3, 0.8), holoM, [Math.cos(a) * 1.9, 1.2 + (i % 3) * 0.55, Math.sin(a) * 1.9], [0, -a + Math.PI / 2, 0], null, false); holo.add(pl); }
  for (let i = 0; i < 3; i++) holo.add(mesh(G.torus(1.4 + i * 0.35, 0.008, 4, 80), new THREE.MeshBasicMaterial({ color: '#6ad8ff', transparent: true, blending: THREE.AdditiveBlending }), [0, 0.6 + i * 0.7, 0], [Math.PI / 2, 0, 0], null, false));
  // sorcery: rune circles at the hands
  const runeM = new THREE.MeshBasicMaterial({ map: runeTexture('#6aff9a', 31), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const runes = [mesh(G.plane(0.9, 0.9), runeM, [0, -0.1, 0], [0, 0, 0], null, false), mesh(G.plane(0.9, 0.9), runeM, [0, -0.1, 0], [0, 0, 0], null, false)];
  J.handL.add(runes[0]); J.handR.add(runes[1]);
  const big = mesh(G.plane(4.5, 4.5), runeM, [0, 0.02, 0], [-Math.PI / 2, 0, 0], null, false); scene.add(big);
  const greenL = new THREE.PointLight('#5aff8a', 0, 8, 1.4); greenL.position.set(0, 1.4, 1); scene.add(greenL);
  // will: energy blast
  const blastG = glow('#e0fff0', 0.1); J.handR.add(blastG);
  const r = rng(3); const bl = Array.from({ length: 160 }, () => [r(), r(), r()]);
  const handPos = new THREE.Vector3();
  const st = { t: 0 };
  scene.add(auto(makeParticles(160, (i, _t, o) => {
    const [a, b, c] = bl[i]; const t = st.t; const k = (((t - 2.53) * 2.2 + a) % 1 + 1) % 1;
    const on = t > 2.53 && t < 3.66;
    o.x = handPos.x + (b - 0.5) * 0.25 * (1 + k); o.y = handPos.y + (c - 0.5) * 0.25 * (1 + k); o.z = handPos.z + k * 7; o.a = on ? 1 - k : 0; o.s = 1 + k * 2;
  }, { color: '#9affc8', size: 0.07, opacity: 0.6 })));
  const key = new THREE.SpotLight('#dfe8ff', 40, 20, 0.5, 0.5, 1.2); key.position.set(3, 6, 5); key.target = doom; scene.add(key);
  const red = new THREE.SpotLight('#ff3a2a', 0, 14, 0.6, 0.5, 1.2); red.position.set(-4, 2.5, 2); red.target = doom; scene.add(red);
  const teal = new THREE.SpotLight('#3affb0', 0, 14, 0.6, 0.5, 1.2); teal.position.set(4, 2.5, 2); teal.target = doom; scene.add(teal);
  scene.add(new THREE.AmbientLight('#20242a', 0.4));
  const SCI = 0.16, SOR = 1.12, WILL = 2.08, VIL = 3.76;
  return {
    scene, camera,
    update(t) {
      const sci = smooth(SCI - 0.2, SCI + 0.3, t) * (1 - smooth(SOR - 0.1, SOR + 0.2, t));
      const sor = smooth(SOR - 0.1, SOR + 0.3, t) * (1 - smooth(WILL, WILL + 0.3, t));
      const will = smooth(WILL - 0.1, WILL + 0.35, t) * (1 - smooth(VIL - 0.2, VIL, t));
      const vil = smooth(VIL - 0.1, VIL + 0.3, t);
      holo.visible = sci > 0.01; holo.rotation.y = t * 0.5; holoM.opacity = sci;
      holo.children.forEach((c) => { if (c.material !== holoM) c.material.opacity = sci; });
      runeM.opacity = Math.max(sor, will * 0.3); runes.forEach((rn, i) => { rn.rotation.set(-Math.PI / 2, 0, t * (i ? 2 : -2)); rn.scale.setScalar(0.5 + sor * 0.8); });
      big.rotation.z = t * 0.4; big.visible = sor > 0.01;
      greenL.intensity = sor * 10 + will * 3;
      const thrust = smooth(WILL, WILL + 0.25, t);
      doom.userData.pose({
        armL: sor > 0.01 ? [-0.9, 0.3, 0.6] : [lerp(-0.4, 0.05, will), 0, 0.3],
        elbowL: sor > 0.01 ? -1.0 : -0.4,
        armR: will > 0.01 ? [lerp(-0.9, -1.55, thrust), 0, -0.1] : (sor > 0.01 ? [-0.9, -0.3, -0.6] : [-0.4, 0, -0.3]),
        elbowR: will > 0.01 ? lerp(-1.0, -0.05, thrust) : (sor > 0.01 ? -1.0 : -0.4),
        head: [0.05 - vil * 0.05, 0, 0],
      });
      doom.userData.face({ glow: 0.6 + vil * 1.4 + will * 1.2 });
      J.cloak.userData.update(t, 0.2 + will * 0.8, 0.4);
      J.handR.getWorldPosition(handPos);
      blastG.scale.setScalar(will * (0.35 + Math.sin(t * 30) * 0.04) * (1 + smooth(WILL + 0.4, WILL + 0.6, t) * 0.8));
      st.t = t;
      key.intensity = 40 * (1 - vil * 0.9); red.intensity = vil * 60; teal.intensity = vil * 40;
      // camera: one angle per beat
      if (t < SOR) { const k = ease(clamp(t / SOR)); look(camera, [Math.sin(lerp(0.6, 0.2, k)) * 4.5, 1.3, Math.cos(lerp(0.6, 0.2, k)) * 4.5], [0, 1.4, 0]); }
      else if (t < WILL) { const k = ease((t - SOR) / (WILL - SOR)); look(camera, L3([-1.8, 0.8, 3.2], [-1.4, 0.9, 2.6], k), [0, 1.3, 0]); }
      else if (t < VIL) { const k = ease((t - WILL) / (VIL - WILL)); look(camera, add3(L3([0.6, 1.5, 3.6], [0.5, 1.55, 3.2], k), shake(t, t > WILL + 0.45 ? 0.03 : 0.005)), [0, 1.4, 0]); }
      else { const k = ease(clamp((t - VIL) / 1.7)); look(camera, L3([0, 1.75, 1.9], [0, 1.74, 1.0], k), [0, 1.72, 0]); }
    },
  };
}

// =====================================================================
// SHOT 13 – outro: the mask in darkness, eyes ignite (57.5 – 63.5)
function shotOutro(ctx) {
  const { scene, camera } = stage(ctx, { bg: '#000000', fov: 30, envI: 0.25 });
  const doom = makeArmoredRuler({}); scene.add(doom);
  const J = doom.userData.J;
  const hr = J.headRadius;
  const eyes = [glow('#b8ffd8', 0.01), glow('#b8ffd8', 0.01)];
  eyes.forEach((e, i) => { e.position.set((i ? -1 : 1) * hr * 0.31, hr * 1.07, hr * 0.96); J.head.add(e); });
  const rim = new THREE.SpotLight('#9ab8ff', 30, 10, 0.4, 0.6, 1.2); rim.position.set(2.5, 3.5, -2); rim.target = J.head; scene.add(rim);
  const rim2 = new THREE.SpotLight('#5aff8a', 12, 10, 0.4, 0.6, 1.2); rim2.position.set(-2.5, 2.0, -1.5); rim2.target = J.head; scene.add(rim2);
  const fill = new THREE.SpotLight('#ffffff', 2, 10, 0.4, 0.8, 1.2); fill.position.set(0, 2.5, 3); fill.target = J.head; scene.add(fill);
  const r = rng(7); const em = Array.from({ length: 80 }, () => [r(), r(), r()]);
  scene.add(auto(makeParticles(80, (i, t, o) => { const [a, b, c] = em[i]; const k = (t * 0.12 + a) % 1; o.x = (b - 0.5) * 3; o.y = 1 + k * 2.5; o.z = (c - 0.5) * 2 + 0.3; o.a = Math.sin(k * Math.PI) * 0.7; o.s = 0.6; }, { color: '#ffa050', size: 0.02 })));
  const IGNITE = 2.74;
  return {
    scene, camera,
    update(t) {
      doom.userData.pose({ head: [0.12 - smooth(IGNITE - 0.3, IGNITE + 0.3, t) * 0.12, 0, 0] });
      J.cloak.userData.update(t, 0.1, 0.3);
      const ig = smooth(IGNITE, IGNITE + 0.25, t);
      doom.userData.face({ glow: 0.3 + ig * 7, glowColor: '#b8ffd8' });
      eyes.forEach((e) => e.scale.setScalar(ig * (0.16 + Math.sin(t * 6) * 0.01)));
      fill.intensity = 2 + ig * 3;
      const k = ease(clamp(t / 6));
      look(camera, [0, lerp(1.72, 1.74, k), lerp(1.7, 0.78, k)], [0, 1.73, 0]);
    },
  };
}

// =====================================================================
export const DOOM_TEASER = {
  id: 'doom-teaser',
  title: 'THE ENTIRE HISTORY OF DOCTOR DOOM',
  duration: 63.5,
  fadeIn: 0.5,
  fadeOut: 0.9,
  shots: [
    { start: 0.0, end: 5.7, build: shotCosmos },
    { start: 5.7, end: 8.75, build: shotThrone, transition: { type: 'flash', dur: 0.35, amount: 0.8 } },
    { start: 8.75, end: 14.3, build: shotCamp, transition: { type: 'fade', dur: 0.3 } },
    { start: 14.3, end: 18.85, build: shotMother, transition: { type: 'fade', dur: 0.25 } },
    { start: 18.85, end: 22.5, build: shotBlizzard, transition: { type: 'fade', dur: 0.25 } },
    { start: 22.5, end: 26.55, build: shotVow, transition: { type: 'fade', dur: 0.35, color: '#ffffff' } },
    { start: 26.55, end: 30.7, build: shotWorkshop, transition: { type: 'fade', dur: 0.3 } },
    { start: 30.7, end: 38.65, build: shotLab, transition: { type: 'fade', dur: 0.3 } },
    { start: 38.65, end: 43.1, build: shotExplosion, transition: { type: 'cut' } },
    { start: 43.1, end: 48.95, build: shotForge, transition: { type: 'fade', dur: 0.45 } },
    { start: 48.95, end: 52.0, build: shotKingdom, transition: { type: 'flash', dur: 0.3, amount: 0.6 } },
    { start: 52.0, end: 57.5, build: shotPowers, transition: { type: 'fade', dur: 0.25 } },
    { start: 57.5, end: 63.5, build: shotOutro, transition: { type: 'fade', dur: 0.4 } },
  ],
  flashes: [
    { t: 7.28, dur: 0.35, amount: 0.45 },
    { t: 39.04, dur: 0.9, amount: 1.0 },
    { t: 50.64, dur: 0.3, amount: 0.25 },
    { t: 54.7, dur: 0.35, amount: 0.55, color: '#e8fff0' },
  ],
};

// Reused by the full-length documentary (doom-full).
export {
  stage, look, L3, shake, add3, auto, keyLight, pine, mountain, maskProp, throneRoom, makeWagon, snowWorld, labRoom,
  shotCosmos, shotThrone, shotCamp, shotMother, shotBlizzard, shotVow, shotWorkshop, shotLab, shotExplosion,
  shotForge, shotKingdom, shotPowers, shotOutro,
};
