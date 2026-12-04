import * as THREE from 'three';
import { Rng } from '../rng.js';
import { sky, ground, box, mesh, mat } from './common.js';
import { flames } from './props.js';

// Storybook sets: soft colours, chunky shapes, lots of small set dressing.
// Stage is around the origin (x -4..4, z -2..3); the camera looks toward -z.

const tm = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.9, ...o });

function pine(rng, x, z, s = 1, snow = false) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 6), tm('#5a3a24'), { y: 0.4 }));
  const greens = ['#2f5a3f', '#38684a', '#2a4f38'];
  for (let i = 0; i < 3; i++) {
    g.add(mesh(new THREE.ConeGeometry(1.1 - i * 0.28, 1.3, 7), tm(rng.pick(greens)), { y: 1.1 + i * 0.75 }));
    if (snow) g.add(mesh(new THREE.ConeGeometry((1.1 - i * 0.28) * 0.55, 0.5, 7), tm('#f4f7fb'), { y: 1.55 + i * 0.75 }));
  }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

function peaks(g, rng, { snow = true, color = '#7d8a9a', n = 10, z = -70 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = -90 + i * (180 / (n - 1)) + rng.float(-6, 6), h = rng.float(22, 38), r = rng.float(14, 22), zz = z + rng.float(-10, 10);
    g.add(mesh(new THREE.ConeGeometry(r, h, 4), tm(rng.pick([color, '#6f7c8d', '#8794a4'])), { x, y: h / 2 - 1, z: zz, ry: rng.float(0, 1), cast: false }));
    if (snow) g.add(mesh(new THREE.ConeGeometry(r * 0.4, h * 0.4, 4), tm('#f2f5fa'), { x, y: h - 1 - h * 0.2 + 0.05, z: zz, ry: 0, cast: false }));
  }
}

function tent(rng, x, z, s = 1, colors = ['#d8c08a', '#c9a96e']) {
  const g = new THREE.Group();
  const c = rng.pick(colors);
  g.add(mesh(new THREE.ConeGeometry(1.6, 2.6, 8), tm(c), { y: 1.3 }));
  g.add(mesh(new THREE.ConeGeometry(1.62, 0.5, 8, 1, true), tm('#a8452f'), { y: 0.55 }));
  // door flap
  g.add(mesh(new THREE.ConeGeometry(0.55, 1.4, 3), tm('#3a2a1e'), { y: 0.7, z: 1.05, rx: -0.05 }));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 5), tm('#5a3a24'), { y: 2.75 }));
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

function bunting(rng, from, to, sag = 0.6) {
  const g = new THREE.Group();
  const cols = ['#c0392b', '#e2a92b', '#2f6db0', '#f1e6c8', '#3f8f4f'];
  const n = 14;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push(new THREE.Vector3(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * sag, from[2] + (to[2] - from[2]) * u));
  }
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.015, 4), tm('#3a2a1e'));
  g.add(line);
  for (let i = 0; i < n; i++) {
    const p = pts[i].clone().lerp(pts[i + 1], 0.5);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 3), tm(cols[i % cols.length], { side: THREE.DoubleSide }));
    f.position.set(p.x, p.y - 0.2, p.z); f.rotation.x = Math.PI; f.scale.z = 0.2;
    g.add(f);
  }
  return g;
}

function wagon(x, z, ry = 0) {
  const g = new THREE.Group();
  g.add(box(3.2, 1.8, 1.7, tm('#9a2e2a'), { y: 1.6 }));
  g.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.3, 12, 1, false, 0, Math.PI), tm('#2f6a4a'), { y: 2.5, rz: Math.PI / 2, ry: 0 }));
  for (const sx of [-1, 1]) g.add(box(0.5, 0.5, 0.05, tm('#ffd97a', { emissive: '#ffb64a', emissiveIntensity: 0.4 }), { x: sx * 0.8, y: 1.8, z: 0.87 }));
  for (const [wx, wz] of [[-1.1, 0.9], [1.1, 0.9], [-1.1, -0.9], [1.1, -0.9]]) g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 12), tm('#6b4a2c'), { x: wx, y: 0.55, z: wz, rx: Math.PI / 2 }));
  g.add(box(3.4, 0.12, 1.9, tm('#e2a92b'), { y: 0.72 }));
  g.position.set(x, 0, z); g.rotation.y = ry;
  return g;
}

function barrel(x, z) { return mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.8, 10), tm('#8b5a2b'), { x, y: 0.4, z }); }

export function camp(seed, opts = {}) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#6aa6d8', '#dfe9f0', '#eef3f6'));
  g.add(ground(opts.snow ? '#e8eef4' : '#7f9a5e', 240, seed, { flatRadius: 14, bumps: 0.15 }));
  peaks(g, rng, { snow: true });
  // mid-distance hills of pines
  for (let i = 0; i < 70; i++) {
    const x = rng.float(-60, 60), z = rng.float(-45, -16);
    g.add(pine(rng, x, z, rng.float(1.4, 2.4), !!opts.snow));
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) g.add(pine(rng, sx * rng.float(10, 18), rng.float(-14, 4), rng.float(1.2, 1.8), !!opts.snow));
  // tents in a loose ring behind the stage
  const spots = [[-6.5, -5], [-2.2, -8], [3, -7.5], [7, -4.5], [-9.5, -1], [10, -9]];
  spots.forEach(([x, z], i) => g.add(tent(rng, x, z, i === 1 ? 1.3 : rng.float(1, 1.2))));
  g.add(wagon(5.6, -0.5, -0.5));
  g.add(bunting(rng, [-8, 3.2, -4], [-2, 3.4, -7.5]));
  g.add(bunting(rng, [-2, 3.4, -7.5], [3, 3.3, -7]));
  g.add(bunting(rng, [3, 3.3, -7], [7.2, 3.2, -4.2]));
  for (const [x, z] of [[-8, -4], [-2, -7.5], [3, -7], [7.2, -4.2]]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 5), tm('#5a3a24'), { x, y: 1.7, z }));
  // campfire with logs and a cooking pot
  const fire = new THREE.Group();
  for (let i = 0; i < 4; i++) fire.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6), tm('#5a3a24'), { y: 0.12, rz: Math.PI / 2, ry: (i * Math.PI) / 4 }));
  for (let i = 0; i < 8; i++) fire.add(mesh(new THREE.DodecahedronGeometry(0.18, 0), tm('#8a8a8a'), { x: Math.cos(i) * 0.75, y: 0.1, z: Math.sin(i) * 0.75 }));
  const fl = flames(rng, { s: 0.55 }); fl.position.y = 0.15; fire.add(fl);
  fire.position.set(opts.fireAt?.[0] ?? -3.6, 0, opts.fireAt?.[1] ?? -2.4);
  g.add(fire);
  for (let i = 0; i < 4; i++) g.add(barrel(-6.5 + i * 0.75, -2.2 - (i % 2) * 0.6));
  g.add(box(0.8, 0.8, 0.8, tm('#b07a3c'), { x: 3.8, y: 0.4, z: -2.8, ry: 0.3 }));
  g.add(box(0.7, 0.7, 0.7, tm('#a06a30'), { x: 3.9, y: 1.15, z: -2.8, ry: 0.1 }));
  return { group: g, light: { sun: '#fff1d8', sunI: 2.3, hemiSky: '#d8e8f5', hemiGround: '#7a8a5a', hemiI: 1.25, dir: [-8, 14, 10] }, fog: ['#dfe8ee', 45, 170] };
}

export function throneHall(seed) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#0b1640', '#26386e', '#26386e'));
  const marble = tm('#f1ece2'), gold = tm('#e2b33c', { metalness: 0.3, roughness: 0.5 }), green = tm('#3aa04a');
  g.add(box(30, 0.2, 24, marble, { y: -0.1, z: -4, cast: false }));
  // red carpet
  g.add(box(2.6, 0.03, 16, tm('#b8322c'), { y: 0.02, z: 1, cast: false }));
  for (const sx of [-1, 1]) g.add(box(0.12, 0.035, 16, gold, { x: sx * 1.3, y: 0.02, z: 1, cast: false }));
  // dais steps
  for (let i = 0; i < 3; i++) g.add(box(8 - i * 1.2, 0.3, 3.2 - i * 0.6, marble, { y: 0.15 + i * 0.3, z: -4.3 - i * 0.3 }));
  // throne
  const th = new THREE.Group();
  th.add(box(2.2, 0.7, 1.6, marble, { y: 0.35 }));
  th.add(box(1.8, 0.25, 1.3, green, { y: 0.82 }));
  th.add(box(2.4, 4.6, 0.5, marble, { y: 2.3, z: -0.6 }));
  th.add(box(1.7, 3.4, 0.08, green, { y: 2.4, z: -0.33 }));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) th.add(mesh(new THREE.OctahedronGeometry(0.1, 0), gold, { x: -0.5 + c * 0.5, y: 1.2 + r * 0.7, z: -0.27 }));
  for (const sx of [-1, 1]) { th.add(box(0.35, 1.3, 1.5, marble, { x: sx * 1.05, y: 0.9 })); th.add(mesh(new THREE.SphereGeometry(0.22, 12, 8), gold, { x: sx * 1.05, y: 1.75, z: 0.5 })); th.add(mesh(new THREE.SphereGeometry(0.26, 12, 8), gold, { x: sx * 1.1, y: 4.75, z: -0.6 })); }
  th.position.set(0, 0.9, -4.8);
  g.add(th);
  // back wall with tall windows onto a night sky + gold sunburst
  g.add(box(30, 14, 0.4, marble, { y: 7, z: -9 }));
  for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) {
    const x = sx * (5 + i * 4);
    g.add(box(2.2, 6, 0.1, tm('#1b2a5c', { emissive: '#1b2a5c', emissiveIntensity: 0.4 }), { x, y: 5, z: -8.75 }));
    g.add(box(2.4, 0.2, 0.3, gold, { x, y: 8.05, z: -8.7 }));
    for (let k = 0; k < 6; k++) g.add(mesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), { x: x + rng.float(-0.9, 0.9), y: rng.float(2.5, 7.5), z: -8.65 }));
  }
  const burst = new THREE.Group();
  for (let i = 0; i < 16; i++) burst.add(box(0.12, 3.2, 0.05, gold, { y: 0, rz: (i / 16) * Math.PI * 2 }).translateY(2.6));
  burst.position.set(0, 7.6, -8.7);
  g.add(burst);
  // pillars, banners, braziers
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = sx * (4.2 + i * 2.8), z = -6 + i * 3;
    g.add(mesh(new THREE.CylinderGeometry(0.45, 0.5, 9, 14), marble, { x, y: 4.5, z }));
    g.add(box(1.1, 0.4, 1.1, gold, { x, y: 9.1, z }));
    g.add(box(1.2, 3.4, 0.06, green, { x: x - sx * 0.05, y: 6.3, z: z + 0.52 }));
    g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 16), gold, { x, y: 6.9, z: z + 0.56, rx: Math.PI / 2 }));
  }
  for (const sx of [-1, 1]) {
    const br = new THREE.Group();
    br.add(mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.4, 8), gold, { y: 0.7 }));
    br.add(mesh(new THREE.CylinderGeometry(0.45, 0.25, 0.35, 10), gold, { y: 1.5 }));
    const f = flames(rng, { s: 0.45 }); f.position.y = 1.6; br.add(f);
    br.position.set(sx * 3.2, 0, -2.8);
    g.add(br);
  }
  return { group: g, light: { sun: '#fff3e0', sunI: 1.8, hemiSky: '#fff6ea', hemiGround: '#b8a890', hemiI: 1.15, dir: [6, 12, 10] }, fog: ['#e8e2d8', 40, 120], interior: true, fillI: 5 };
}

export function lab(seed) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#2a2f45', '#3a4060', '#3a4060'));
  g.add(box(26, 0.2, 20, tm('#8a5a3a'), { y: -0.1, z: -3, cast: false }));
  for (let i = 0; i < 20; i++) g.add(box(0.03, 0.01, 20, tm('#6e4630'), { x: -12 + i * 1.3, y: 0.005, z: -3, cast: false }));
  g.add(box(2.6, 0.02, 2.2, tm('#9a2e2a'), { x: -2.5, y: 0.02, z: 0.5, cast: false }));
  // walls
  g.add(box(26, 9, 0.3, tm('#c9b48e'), { y: 4.5, z: -8 }));
  g.add(box(26, 1.2, 0.35, tm('#7a5236'), { y: 0.6, z: -7.85 }));
  g.add(box(0.3, 9, 20, tm('#bba57f'), { x: -9, y: 4.5, z: -3 }));
  // chalkboard full of equations
  const cb = document.createElement('canvas'); cb.width = 1024; cb.height = 512;
  const c = cb.getContext('2d');
  c.fillStyle = '#2f4a3a'; c.fillRect(0, 0, 1024, 512);
  c.strokeStyle = 'rgba(240,240,230,0.85)'; c.fillStyle = 'rgba(240,240,230,0.85)'; c.lineWidth = 3; c.font = '34px serif';
  const eq = ['E = mc²', 'Φ = ∮ B·dA', 'r = 3.1416', 'ψ(x,t) = Ae^{i(kx-ωt)}', 'λ = h / p', 'F = ma', '∇·E = ρ/ε₀'];
  eq.forEach((e, i) => c.fillText(e, 40 + (i % 2) * 520, 70 + Math.floor(i / 2) * 110));
  c.beginPath(); for (let x = 560; x < 980; x += 4) c.lineTo(x, 400 + Math.sin(x / 18) * 40 * Math.exp(-(x - 560) / 300)); c.stroke();
  const tex = new THREE.CanvasTexture(cb); tex.colorSpace = THREE.SRGBColorSpace;
  g.add(mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), { x: -3.2, y: 4.2, z: -7.83 }));
  g.add(box(6.3, 3.3, 0.1, tm('#5a3a24'), { x: -3.2, y: 4.2, z: -7.9 }));
  // window with night sky
  g.add(box(2.6, 3.2, 0.1, tm('#1b2a5c', { emissive: '#1b2a5c', emissiveIntensity: 0.5 }), { x: 4.8, y: 4.6, z: -7.82 }));
  g.add(box(2.8, 0.15, 0.25, tm('#5a3a24'), { x: 4.8, y: 2.95, z: -7.75 }));
  g.add(box(0.1, 3.2, 0.12, tm('#5a3a24'), { x: 4.8, y: 4.6, z: -7.75 }));
  // bookshelves and a desk with a green lamp
  for (const x of [-7.6]) {
    g.add(box(1.4, 5, 1, tm('#6b4228'), { x, y: 2.5, z: -6.5 }));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) g.add(box(0.2, 0.8, 0.6, tm(rng.pick(['#9a2e2a', '#2f6db0', '#e2a92b', '#3f8f4f', '#5a3a6a'])), { x: x - 0.45 + k * 0.22, y: 0.9 + r * 1.15, z: -6.2 }));
  }
  g.add(box(2.4, 0.15, 1.1, tm('#6b4228'), { x: -5.4, y: 1.2, z: -4.6 }));
  for (const [x, z] of [[-6.5, -4.2], [-4.3, -4.2], [-6.5, -5], [-4.3, -5]]) g.add(box(0.12, 1.2, 0.12, tm('#5a3a24'), { x, y: 0.6, z }));
  g.add(mesh(new THREE.ConeGeometry(0.35, 0.3, 12, 1, true), tm('#2f8a3e', { side: THREE.DoubleSide }), { x: -4.9, y: 1.95, z: -4.6 }));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), tm('#e2b33c'), { x: -4.9, y: 1.55, z: -4.6 }));
  const lampL = new THREE.PointLight('#ffe6a0', 4, 6, 1.5); lampL.position.set(-4.9, 1.7, -4.4); g.add(lampL);
  // the machine: a ring portal with coils
  const m = new THREE.Group();
  const ring = mesh(new THREE.TorusGeometry(2.2, 0.32, 10, 32), tm('#3a4a6a'), { y: 2.9 });
  m.add(ring);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; m.add(box(0.28, 0.5, 0.75, tm(i % 2 ? '#c9a03a' : '#8a3a2a'), { x: Math.cos(a) * 2.2, y: 2.9 + Math.sin(a) * 2.2, rz: a })); }
  const core = mesh(new THREE.CircleGeometry(1.95, 32), new THREE.MeshBasicMaterial({ color: '#5cff8a', toneMapped: false, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), { y: 2.9 });
  core.userData.pulse = 0; m.add(core);
  for (const sx of [-1, 1]) {
    m.add(box(0.6, 3.6, 0.6, tm('#5a4a3a'), { x: sx * 2.9, y: 1.8 }));
    for (let k = 0; k < 7; k++) m.add(mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 14), tm('#c27a2a'), { x: sx * 2.9, y: 0.6 + k * 0.45, rx: Math.PI / 2 }));
    m.add(mesh(new THREE.SphereGeometry(0.32, 14, 10), new THREE.MeshBasicMaterial({ color: '#7dffb0', toneMapped: false }), { x: sx * 2.9, y: 3.9 }));
  }
  m.add(box(5.4, 0.4, 1.8, tm('#4a4a55'), { y: 0.2 }));
  m.position.set(2.6, 0, -5.2);
  g.add(m);
  // control console
  g.add(box(1.4, 1.1, 0.8, tm('#4a4f5a'), { x: 0.2, y: 0.55, z: -2.6 }));
  for (let i = 0; i < 4; i++) g.add(box(0.14, 0.14, 0.05, new THREE.MeshBasicMaterial({ color: ['#ff5a4a', '#5cff8a', '#ffd23f', '#5ab0ff'][i], toneMapped: false }), { x: -0.25 + i * 0.3, y: 0.9, z: -2.18 }));
  g.add(box(0.08, 0.6, 0.08, tm('#222'), { x: 0.65, y: 1.4, z: -2.5, rz: -0.4 }));
  return { group: g, light: { sun: '#fff1d8', sunI: 1.2, hemiSky: '#ffeedd', hemiGround: '#6a4a30', hemiI: 1.0, dir: [4, 10, 8] }, fog: ['#3a3040', 30, 90], interior: true, fillI: 6 };
}
