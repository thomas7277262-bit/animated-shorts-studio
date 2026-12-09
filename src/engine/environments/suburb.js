import * as THREE from 'three';
import { Rng } from '../rng.js';
import { mat, mesh, box, sky, ground, mountains, cloud } from './common.js';

// Bright modern suburb in the blocky-story style: pastel houses with white
// trim and porches, round and palm trees, a road with sidewalks, picket
// fences, mailboxes, hot-air balloons and a water tower on the hill.
// The stage (where characters act) is the sidewalk/front-yard strip around
// the origin. Houses line the far side of the road (negative z) AND the
// near side (positive z), so reverse shots also look like a street.

const smooth = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.75, ...o });
const WALLS = ['#86a9de', '#f3e2b8', '#a8dcc8', '#f7c4a5', '#c9b6e6', '#f0f0f0', '#8fc7e8', '#f6d27a'];
const ROOFS = ['#3d4f7c', '#a8473a', '#5b5f6b', '#2f6b8f', '#7a4a3a'];

function gable(w, d, h, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 - 0.25, 0); shape.lineTo(0, h); shape.lineTo(w / 2 + 0.25, 0); shape.lineTo(-w / 2 - 0.25, 0);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d + 0.5, bevelEnabled: false });
  g.translate(0, 0, -(d + 0.5) / 2);
  return mesh(g, mat(color));
}

function window2(w, h, glass = '#9fd3ff') {
  const g = new THREE.Group();
  g.add(box(w + 0.16, h + 0.16, 0.06, '#ffffff'));
  g.add(box(w, h, 0.08, mat(glass, { emissive: '#fff1c2', emissiveIntensity: 0.12, roughness: 0.25, metalness: 0.1 })));
  g.add(box(0.05, h, 0.1, '#ffffff'));
  g.add(box(w, 0.05, 0.1, '#ffffff'));
  return g;
}

export function suburbHouse(rng, { wall, roof, floors, door, w: W0, d: D0, doorX, porch } = {}) {
  const g = new THREE.Group();
  wall = wall || rng.pick(WALLS); roof = roof || rng.pick(ROOFS);
  floors = floors || (rng.chance(0.55) ? 2 : 1);
  const w = W0 ?? rng.float(5.2, 6.6), d = D0 ?? rng.float(4.5, 5.5), fh = 2.5, h = fh * floors;
  g.add(box(w, h, d, wall, { base: true }));
  // trim: corner boards and floor band
  for (const sx of [-1, 1]) g.add(box(0.18, h, 0.18, '#ffffff', { base: true, x: sx * w / 2, z: d / 2 }));
  if (floors > 1) g.add(box(w + 0.05, 0.14, d + 0.05, '#ffffff', { y: fh }));
  const r = gable(w, d, rng.float(1.6, 2.2), roof); r.position.y = h; g.add(r);
  g.add(box(w + 0.6, 0.12, d + 0.6, '#ffffff', { y: h }));
  // door with frame and step
  const dx = doorX ?? rng.float(-0.8, 0.8);
  g.add(box(1.05, 1.95, 0.12, '#ffffff', { base: true, x: dx, z: d / 2 + 0.02 }));
  g.add(box(0.85, 1.8, 0.14, door || rng.pick(['#c23a32', '#2e5e9e', '#3f7a4a', '#f2f2f2']), { base: true, x: dx, z: d / 2 + 0.04 }));
  g.add(box(1.6, 0.18, 0.8, '#d8d8d8', { base: true, x: dx, z: d / 2 + 0.4 }));
  // windows
  for (let f = 0; f < floors; f++) for (const sx of [-1, 1]) {
    const wn = window2(0.95, 1.05); wn.position.set(sx * w * 0.3 + (f === 0 ? sx * 0.2 : 0), f * fh + 1.45, d / 2 + 0.04); g.add(wn);
    // shutters
    for (const ss of [-1, 1]) g.add(box(0.28, 1.1, 0.06, '#3d4f7c', { x: sx * w * 0.3 + (f === 0 ? sx * 0.2 : 0) + ss * 0.68, y: f * fh + 1.45, z: d / 2 + 0.05 }));
  }
  // porch
  if (porch ?? rng.chance(0.7)) {
    const pw = w * 0.9, pd = 1.7;
    g.add(box(pw, 0.22, pd, '#e9e4dc', { base: true, z: d / 2 + pd / 2 }));
    g.add(box(pw + 0.2, 0.14, pd + 0.2, '#ffffff', { y: 2.35, z: d / 2 + pd / 2 }));
    g.add(mesh(new THREE.BoxGeometry(pw + 0.3, 0.12, pd + 0.4), mat(roof), { y: 2.5, z: d / 2 + pd / 2, rx: 0.12 }));
    for (const px of [-0.5, -0.17, 0.17, 0.5]) g.add(box(0.16, 2.3, 0.16, '#ffffff', { base: true, x: px * pw * 0.95 + (Math.abs(px) < 0.3 ? dx * 0.3 : 0), z: d / 2 + pd - 0.12 }));
    // railing
    for (const sx of [-1, 1]) g.add(box(pw * 0.32, 0.08, 0.08, '#ffffff', { x: sx * pw * 0.33, y: 0.9, z: d / 2 + pd - 0.12 }));
  }
  // chimney
  if (rng.chance(0.5)) g.add(box(0.6, 2.2, 0.6, '#a65a48', { base: true, x: w * 0.3, y: h + 0.6, z: -d * 0.2 }));
  g.userData.footprint = [w, d];
  return g;
}

export function roundTree(rng, { x = 0, z = 0, s = 1, color } = {}) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.8, 7), smooth('#7a5236'), { y: 0.9 }));
  const leaf = smooth(color || rng.pick(['#4caf50', '#43a047', '#5cbf4a', '#3d9a46']));
  for (let i = 0; i < 4; i++) {
    const r = rng.float(0.8, 1.1);
    g.add(mesh(new THREE.IcosahedronGeometry(r, 2), leaf, { x: rng.float(-0.5, 0.5), y: 2.3 + rng.float(-0.2, 0.7), z: rng.float(-0.5, 0.5) }));
  }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

export function palmTree(rng, { x = 0, z = 0, s = 1 } = {}) {
  const g = new THREE.Group();
  const n = 9, h = rng.float(4.5, 6);
  const bend = rng.float(-0.25, 0.25);
  let top = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const y = (i + 0.5) * (h / n);
    const seg = mesh(new THREE.BoxGeometry(0.42 - i * 0.015, h / n * 0.92, 0.42 - i * 0.015), mat(i % 2 ? '#8a5a3a' : '#7a4e30'), { x: bend * y * y * 0.08, y });
    g.add(seg); top.set(bend * h * h * 0.08, h, 0);
  }
  const leaf = mat('#2f8f3a');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const fr = new THREE.Group();
    for (let k = 0; k < 5; k++) fr.add(mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), leaf, { x: 0.45 + k * 0.45, y: -k * k * 0.06 }));
    fr.position.copy(top); fr.rotation.y = a; fr.rotation.z = 0.15;
    g.add(fr);
  }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

function picketFence(x0, x1, z, color = '#ffffff') {
  const g = new THREE.Group();
  for (let x = x0; x <= x1; x += 0.36) {
    g.add(box(0.14, 0.85, 0.06, color, { base: true, x, z }));
    g.add(mesh(new THREE.ConeGeometry(0.1, 0.16, 4), mat(color), { x, y: 0.93, z, ry: Math.PI / 4 }));
  }
  for (const y of [0.25, 0.6]) g.add(box(x1 - x0 + 0.2, 0.08, 0.05, color, { x: (x0 + x1) / 2, y, z: z - 0.05 }));
  return g;
}

function mailbox(x, z, color = '#2f6fd6') {
  const g = new THREE.Group();
  g.add(box(0.1, 1.0, 0.1, '#6b4a2c', { base: true }));
  g.add(box(0.36, 0.34, 0.6, color, { y: 1.15 }));
  g.add(box(0.05, 0.2, 0.05, '#e53935', { x: 0.2, y: 1.3, z: 0.1 }));
  g.position.set(x, 0, z);
  return g;
}

function car(color) {
  const c = new THREE.Group();
  c.add(box(3.4, 0.8, 1.6, smooth(color, { roughness: 0.35, metalness: 0.2 }), { y: 0.65 }));
  c.add(box(1.9, 0.7, 1.5, smooth(color, { roughness: 0.35, metalness: 0.2 }), { x: -0.2, y: 1.35 }));
  c.add(box(1.92, 0.5, 1.52, smooth('#bfe6ff', { roughness: 0.1, metalness: 0.3 }), { x: -0.2, y: 1.38 }));
  for (const [x, z] of [[-1.1, 0.8], [1.1, 0.8], [-1.1, -0.8], [1.1, -0.8]]) c.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), smooth('#1d1d1d'), { x, y: 0.36, z, rx: Math.PI / 2 }));
  return c;
}

function balloon(rng, x, y, z) {
  const g = new THREE.Group();
  const cols = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#ff8fd8'];
  g.add(mesh(new THREE.SphereGeometry(2.2, 16, 12), smooth(rng.pick(cols)), { y: 2.2, s: [1, 1.15, 1] }));
  g.add(box(0.9, 0.7, 0.9, '#8b5a2b', { y: -0.6 }));
  g.position.set(x, y, z);
  g.userData.bob = rng.float(0, 6); g.userData.bobBase = y;
  return g;
}

function waterTower(x, z) {
  const g = new THREE.Group();
  for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.2, 7, 0.2, '#9aa3ad', { base: true, x: lx * 1.4, z: lz * 1.4 }));
  g.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 3, 16), smooth('#e9eef3'), { y: 8.3 }));
  g.add(mesh(new THREE.ConeGeometry(2.8, 1.4, 16), smooth('#d64545'), { y: 10.5 }));
  g.position.set(x, 0, z);
  return g;
}

function hillTown(rng, g) {
  // distant hills dotted with tiny houses (reads as "the rest of the town")
  for (let i = 0; i < 5; i++) {
    const hx = -80 + i * 40 + rng.float(-8, 8), hz = rng.float(-95, -75);
    g.add(mesh(new THREE.SphereGeometry(rng.float(22, 32), 18, 10), smooth(rng.pick(['#66bb4a', '#5cae45', '#74c257'])), { x: hx, y: -10, z: hz, s: [1.6, 0.7, 1] , cast: false }));
    for (let k = 0; k < 7; k++) {
      const hh = new THREE.Group();
      hh.add(box(2.2, 1.6, 2, rng.pick(WALLS), { base: true }));
      hh.add(mesh(new THREE.ConeGeometry(1.7, 1.1, 4), mat(rng.pick(ROOFS)), { y: 2.1, ry: Math.PI / 4 }));
      hh.position.set(hx + rng.float(-25, 25), rng.float(4, 9), hz + rng.float(5, 15));
      g.add(hh);
    }
  }
}

function stringLights(g, x0, x1, z, y, rng) {
  const bulbs = ['#fff3b0', '#ffd27a', '#ffb3c7', '#b8f0ff'];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI) * 0.9;
    g.add(mesh(new THREE.SphereGeometry(0.13, 8, 6), mat(rng.pick(bulbs), { emissive: '#ffd27a', emissiveIntensity: 1.6 }), { x, y: yy, z, cast: false }));
  }
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(x0 + (x1 - x0) * i / 8, y + 0.12 - Math.sin(i / 8 * Math.PI) * 0.9, z)));
  g.add(mesh(new THREE.TubeGeometry(curve, 30, 0.025, 4), mat('#333333'), { cast: false }));
}

export function suburb(seed, opts = {}) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#2f74ff', '#9fd0ff', '#d9ecff', new THREE.Vector3(0.5, 0.45, -0.7)));
  g.add(ground('#5fbf4a', 260, seed, { flatRadius: 40, bumps: 0.05, variation: 0.035 }));
  g.add(mountains(rng, { color: '#9aa7c7', count: 8, radius: 140 }));
  hillTown(rng, g);
  for (let i = 0; i < 9; i++) g.add(cloud(rng, { x: rng.float(-90, 90), y: rng.float(28, 46), z: rng.float(-140, -70), s: rng.float(1, 1.8) }));
  for (let i = 0; i < 9; i++) g.add(cloud(rng, { x: rng.float(-90, 90), y: rng.float(28, 46), z: rng.float(70, 140), s: rng.float(1, 1.8) }));
  // road + sidewalks + curbs
  g.add(box(300, 0.04, 7, smooth('#4a4f5c', { roughness: 0.9 }), { y: 0.02, z: -7, cast: false }));
  for (let i = -30; i <= 30; i++) g.add(box(2.2, 0.01, 0.22, '#f7d24a', { x: i * 5, y: 0.05, z: -7, cast: false }));
  for (const z of [-2.6, -11.4]) g.add(box(300, 0.2, 2.2, smooth('#d9dde3'), { y: 0.1, z, cast: false }));
  for (const z of [-1.45, -3.75]) g.add(box(300, 0.22, 0.12, '#bfc4cc', { y: 0.11, z: z === -1.45 ? -1.45 : -3.75, cast: false }));
  // houses, both sides of the street
  const lots = opts.party ? [-30, -20, 20, 30] : [-30, -20, -10, 0, 10, 20, 30];
  for (const x of lots) {
    // the "hero house" (Dex's) is always the same: 2 floors, blue, windows at x = +-1.8, y = 3.95, front at z = -16.5
    const hero = x === 0 && opts.heroHouse;
    const h = hero ? suburbHouse(rng, { floors: 2, wall: '#86a9de', roof: '#3d4f7c', door: '#c23a32', w: 6, d: 5, doorX: 0, porch: false }) : suburbHouse(rng);
    h.position.set(hero ? 0 : x + rng.float(-1, 1), 0, -19); g.add(h);
    g.add(picketFence(x - 4, x + 4, -12.8));
    g.add(mailbox(x + 3.2, -12.3, rng.pick(['#2f6fd6', '#e53935', '#3a3a3a'])));
    if (rng.chance(0.6)) g.add(roundTree(rng, { x: x + 4.6, z: -15, s: rng.float(1, 1.3) }));
  }
  for (const x of [-26, -14, 14, 26]) {
    const h = suburbHouse(rng); h.position.set(x, 0, 12); h.rotation.y = Math.PI; g.add(h);
  }
  // near side: the "hero" yard behind the stage (camera often looks across it)
  if (!opts.party) {
    g.add(picketFence(-9, -3, 2.6)); g.add(picketFence(3, 9, 2.6));
    g.add(mailbox(2.4, 2.2));
  }
  for (const x of [-12, 12, -40, 40]) g.add(palmTree(rng, { x, z: rng.float(-14, -13), s: rng.float(0.9, 1.15) }));
  for (const x of [-7, 7]) g.add(roundTree(rng, { x, z: 5.5, s: 1.2 }));
  for (let i = 0; i < 18; i++) g.add(roundTree(rng, { x: rng.float(-60, 60), z: rng.float(-40, -26), s: rng.float(1.2, 1.8) }));
  // street lamps
  for (const x of [-16, 0, 16]) {
    const l = new THREE.Group();
    l.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 8), smooth('#3b4048'), { y: 2.1 }));
    l.add(box(0.9, 0.08, 0.08, '#3b4048', { x: 0.4, y: 4.15 }));
    l.add(box(0.4, 0.2, 0.3, mat('#fff4c9', { emissive: '#ffd36b', emissiveIntensity: 0.6 }), { x: 0.8, y: 4.05 }));
    l.position.set(x, 0, -3.9); g.add(l);
  }
  // parked cars
  if (!opts.noCars) {
    const c1 = car('#e8483e'); c1.position.set(-6, 0, -5); g.add(c1);
    const c2 = car('#f2f2f2'); c2.position.set(9, 0, -9.2); c2.rotation.y = Math.PI; g.add(c2);
  }
  // sky dressing
  if (!opts.noBalloons) { g.add(balloon(rng, -30, 26, -70)); g.add(balloon(rng, 24, 32, -85)); g.add(balloon(rng, 40, 22, 60)); }
  g.add(waterTower(-34, -44));

  if (opts.party) {
    // the Laugh Festival in the street: string lights, banner, tables
    for (const z of [-4, 1.5, 7]) stringLights(g, -12, 12, z, 4.4, rng);
    for (const sx of [-1, 1]) g.add(box(0.14, 4.6, 0.14, '#5a3a22', { base: true, x: sx * 12, z: -4 }));
    const banner = new THREE.Group();
    const c = document.createElement('canvas'); c.width = 1024; c.height = 160;
    const x = c.getContext('2d'); x.fillStyle = '#ff4f8b'; x.fillRect(0, 0, 1024, 160);
    x.fillStyle = '#fff'; x.font = 'bold 110px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LAUGH FEST', 512, 86);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    banner.add(mesh(new THREE.PlaneGeometry(9, 1.4), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35 }), { y: 5.6, z: -9 }));
    for (const sx of [-1, 1]) banner.add(box(0.12, 6.3, 0.12, '#5a3a22', { base: true, x: sx * 4.6, z: -9 }));
    g.add(banner);
    for (const [tx, tz] of [[-6, -6], [6, -6], [-8, 4], [8, 4]]) {
      const t = new THREE.Group();
      t.add(box(2.6, 0.12, 1.2, smooth('#ffffff'), { y: 0.95 }));
      t.add(box(2.6, 0.5, 1.22, smooth('#ff8fb1'), { y: 0.68 }));
      for (const [lx, lz] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) t.add(box(0.08, 0.9, 0.08, '#8b5a2b', { base: true, x: lx, z: lz }));
      for (let i = 0; i < 4; i++) t.add(mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.25, 8), smooth(rng.pick(['#ffd93d', '#6bcB77', '#4d96ff'])), { x: -0.9 + i * 0.6, y: 1.13 }));
      t.position.set(tx, 0, tz); g.add(t);
    }
    for (let i = 0; i < 10; i++) {
      const b = mesh(new THREE.SphereGeometry(0.35, 12, 10), smooth(rng.pick(['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#ff8fd8']), { roughness: 0.3 }), { x: rng.pick([-12, 12]) + rng.float(-0.5, 0.5), y: 4.8 + rng.float(0, 0.8), z: rng.float(-4, 7), s: [1, 1.2, 1] });
      b.userData.bob = i; b.userData.bobBase = b.position.y; g.add(b);
    }
  }
  return {
    group: g,
    light: { sun: '#fff1d6', sunI: 2.9, hemiSky: '#cfe6ff', hemiGround: '#7aa860', hemiI: 1.25, dir: [9, 16, 11] },
    fog: ['#bcdcff', 90, 320],
  };
}

/** Simple cosy living room: couch, TV, rug, window to the street. */
export function livingRoom(seed) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#4c8fff', '#bfe0ff', '#e7f3ff'));
  g.add(box(16, 0.2, 14, smooth('#c99a6b', { roughness: 0.8 }), { y: -0.1, cast: false }));
  for (let i = -7; i <= 7; i++) g.add(box(0.03, 0.01, 14, '#b4875a', { x: i, y: 0.01, cast: false }));
  const wall = smooth('#bfe3d6');
  g.add(box(16, 6, 0.3, wall, { base: true, z: -5 }));
  g.add(box(0.3, 6, 14, wall, { base: true, x: -7 }));
  g.add(box(0.3, 6, 14, wall, { base: true, x: 7 }));
  g.add(box(16, 0.35, 0.35, '#ffffff', { y: 0.17, z: -4.8 }));
  // window (cut look: bright pane + frame) on the back wall
  const win = new THREE.Group();
  win.add(box(3.2, 2.4, 0.1, mat('#cfefff', { emissive: '#ffffff', emissiveIntensity: 0.55 })));
  win.add(box(3.4, 0.16, 0.2, '#ffffff', { y: 1.25 })); win.add(box(3.4, 0.16, 0.2, '#ffffff', { y: -1.25 }));
  win.add(box(0.16, 2.6, 0.2, '#ffffff', { x: -1.65 })); win.add(box(0.16, 2.6, 0.2, '#ffffff', { x: 1.65 })); win.add(box(0.1, 2.4, 0.2, '#ffffff'));
  for (const sx of [-1, 1]) win.add(box(0.6, 3, 0.12, smooth('#f7c948'), { x: sx * 2.1, z: 0.1 }));
  win.position.set(3.2, 2.9, -4.8); g.add(win);
  // couch
  const couch = new THREE.Group();
  const cc = smooth('#e2574c');
  couch.add(box(3.6, 0.5, 1.3, cc, { y: 0.45 })); couch.add(box(3.6, 1.0, 0.35, cc, { y: 0.95, z: -0.5 }));
  for (const sx of [-1, 1]) couch.add(box(0.35, 0.8, 1.3, cc, { x: sx * 1.8, y: 0.7 }));
  couch.position.set(-1.5, 0, -3.2); g.add(couch);
  // TV on a stand facing the couch (at +z side, out of the main shot)
  const tv = new THREE.Group();
  tv.add(box(2.2, 0.6, 0.7, smooth('#6b4a2c'), { base: true }));
  tv.add(box(2.6, 1.5, 0.12, smooth('#1b1b1f', { roughness: 0.3 }), { y: 1.5 }));
  tv.add(box(2.4, 1.3, 0.13, mat('#7fd3ff', { emissive: '#7fd3ff', emissiveIntensity: 0.9 }), { y: 1.5, z: -0.01 }));
  tv.position.set(-1.5, 0, 9); tv.rotation.y = Math.PI; g.add(tv);
  g.add(mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.03, 24), smooth('#f2e2c4'), { x: -1.5, y: 0.02, z: 0, cast: false }));
  // plant + lamp
  const pot = new THREE.Group(); pot.add(mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 10), smooth('#d27b4a'), { y: 0.3 }));
  for (let i = 0; i < 3; i++) pot.add(mesh(new THREE.IcosahedronGeometry(0.45, 1), smooth('#3f9a4a'), { x: rng.float(-0.2, 0.2), y: 0.9 + i * 0.3 }));
  pot.position.set(-5.8, 0, -4); g.add(pot);
  const lampG = new THREE.Group(); lampG.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), smooth('#333'), { y: 1.1 }));
  lampG.add(mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.5, 12, 1, true), mat('#fff3c4', { emissive: '#ffd36b', emissiveIntensity: 0.7, side: THREE.DoubleSide }), { y: 2.3 }));
  lampG.position.set(1.2, 0, -4); g.add(lampG);
  // picture frames
  for (const [x, c] of [[-4.5, '#ffd93d'], [-2.8, '#4d96ff']]) { g.add(box(1.0, 0.8, 0.06, '#ffffff', { x, y: 3.4, z: -4.8 })); g.add(box(0.8, 0.6, 0.07, c, { x, y: 3.4, z: -4.78 })); }
  return { group: g, interior: true, light: { sun: '#fff1d6', sunI: 2.2, hemiSky: '#fff4e6', hemiGround: '#a0805a', hemiI: 1.4, dir: [6, 12, 9] }, fog: ['#f3efe6', 30, 120] };
}
