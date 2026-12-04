import * as THREE from 'three';
import { Rng } from '../rng.js';
import { sky, box, mesh, mat } from './common.js';
import { flames } from './props.js';

// Sets for "The Cosmic Portal": outer space, the family's modern home, the
// underground high-tech lab and Lord Vex's castle. Same conventions as the
// other sets: the stage is around the origin and the camera looks toward -z.

const tm = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.85, ...o });
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A glowing holographic screen with charts / waveforms / text. */
export function holoScreenTex(rng, { color = '#4fd8ff', bg = 'rgba(10,40,80,0.85)', kind = 'chart', w = 512, h = 320 } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 3;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.globalAlpha = 0.25;
    for (let x = 20; x < w; x += 32) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, h - 12); g.stroke(); }
    g.globalAlpha = 1;
    if (kind === 'chart') {
      g.beginPath(); for (let x = 20; x < w - 20; x += 6) g.lineTo(x, h * 0.55 + Math.sin(x / 23 + rng.float(0, 6)) * h * 0.18 * rng.float(0.5, 1)); g.stroke();
      for (let i = 0; i < 8; i++) g.fillRect(30 + i * ((w - 60) / 8), h - 30 - rng.float(10, h * 0.3), (w - 60) / 12, 0);
      for (let i = 0; i < 8; i++) { const bh = rng.float(10, h * 0.3); g.fillRect(30 + i * ((w - 60) / 8), h - 24 - bh, (w - 60) / 12, bh); }
    } else if (kind === 'radar') {
      for (let r = 30; r < h / 2; r += 30) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke(); }
      for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2 + rng.float(-100, 100), h / 2 + rng.float(-80, 80), 6, 0, Math.PI * 2); g.fill(); }
    } else if (kind === 'text') {
      g.font = 'bold 22px monospace';
      for (let i = 0; i < 8; i++) g.fillRect(30, 40 + i * 32, rng.float(80, w - 80), 10);
    } else if (kind === 'dna') {
      for (let x = 30; x < w - 30; x += 10) { const a = x / 30; g.beginPath(); g.arc(x, h / 2 + Math.sin(a) * 70, 4, 0, 7); g.fill(); g.beginPath(); g.arc(x, h / 2 - Math.sin(a) * 70, 4, 0, 7); g.fill(); }
    }
  });
}

// ---------------------------------------------------------------------------
export function space(seed, opts = {}) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  // starfield + nebula dome
  const tex = canvasTex(2048, 1024, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#05041a'); grd.addColorStop(0.5, '#120a35'); grd.addColorStop(1, '#040312');
    c.fillStyle = grd; c.fillRect(0, 0, w, h);
    const neb = ['rgba(150,60,255,', 'rgba(40,140,255,', 'rgba(255,70,170,', 'rgba(40,220,200,'];
    for (let i = 0; i < 26; i++) {
      const x = rng.float(0, w), y = rng.float(h * 0.15, h * 0.85), r = rng.float(80, 320), col = rng.pick(neb);
      const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col + '0.32)'); rg.addColorStop(1, col + '0)');
      c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 2600; i++) {
      const s = Math.pow(rng.float(0, 1), 6) * 3 + 0.5;
      c.fillStyle = `rgba(255,255,255,${rng.float(0.4, 1)})`; c.fillRect(rng.float(0, w), rng.float(0, h), s, s);
    }
  });
  const dome = mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }), { cast: false, receive: false });
  dome.renderOrder = -10; g.add(dome);
  // bright 3D stars near the camera path, for parallax while flying
  const sg = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 1500; i++) sp.push(rng.float(-300, 300), rng.float(-150, 150), rng.float(-600, 120));
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, sizeAttenuation: true, fog: false })));
  // glowing energy clouds
  const cloudTex = canvasTex(256, 256, (c) => { const rg = c.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(255,255,255,0.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(0, 0, 256, 256); });
  for (let i = 0; i < 14; i++) {
    const sm = new THREE.SpriteMaterial({ map: cloudTex, color: rng.pick(['#8a4dff', '#3fa0ff', '#ff4fb0', '#2fe0c0', '#6dff8f']), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const spr = new THREE.Sprite(sm); spr.position.set(rng.float(-160, 160), rng.float(-60, 60), rng.float(-500, -120)); spr.scale.setScalar(rng.float(60, 160));
    g.add(spr);
  }
  // planets
  const planet = (r, color, x, y, z, ring) => {
    const p = new THREE.Group();
    p.add(mesh(new THREE.SphereGeometry(r, 48, 32), tm(color, { roughness: 1 }), { cast: false }));
    const band = mesh(new THREE.SphereGeometry(r * 1.002, 48, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.1), tm(new THREE.Color(color).offsetHSL(0.02, 0, -0.12).getStyle()), { cast: false });
    p.add(band);
    if (ring) p.add(mesh(new THREE.RingGeometry(r * 1.4, r * 2.1, 64), new THREE.MeshStandardMaterial({ color: ring, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }), { rx: Math.PI / 2.3, cast: false }));
    p.position.set(x, y, z); p.userData.spin = 0.05; g.add(p);
  };
  planet(16, '#e8873a', -70, 18, -220, '#f2d29a');
  planet(26, '#7a4fd6', 110, -30, -330);
  planet(6, '#46c7c0', 30, 26, -140);
  planet(9, '#d6455a', -120, -40, -300, '#ff9ab0');
  if (opts.earth !== false) {
    // Earth (right of the start of the flight, the camera approaches it in clip 2)
    const et = canvasTex(1024, 512, (c, w, h) => {
      c.fillStyle = '#1f6fd0'; c.fillRect(0, 0, w, h);
      const er = new Rng(5);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = er.pick(['#3fa34d', '#5cb85c', '#8a7a4a', '#4c9a3a']);
        const cx = er.float(0, w), cy = er.float(h * 0.2, h * 0.8);
        c.beginPath(); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, rr = er.float(30, 90); c.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } c.fill();
      }
      c.fillStyle = '#f2f6fa'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26);
      c.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(er.float(0, w), er.float(40, h - 40), er.float(20, 70), er.float(5, 12), er.float(-0.3, 0.3), 0, 7); c.fill(); }
    });
    const earth = new THREE.Group();
    earth.add(mesh(new THREE.SphereGeometry(10, 64, 48), new THREE.MeshToonMaterial({ map: et }), { cast: false }));
    const atm = mesh(new THREE.SphereGeometry(10.8, 48, 32), new THREE.MeshBasicMaterial({ color: '#7fc8ff', transparent: true, opacity: 0.22, side: THREE.BackSide, toneMapped: false }), { cast: false });
    earth.add(atm);
    earth.position.set(...(opts.earthAt || [0, 0, -40]));
    earth.children[0].userData.spin = 0.06;
    g.add(earth);
  }
  return { group: g, light: { sun: '#fff4e0', sunI: 2.4, hemiSky: '#8a8aff', hemiGround: '#1a1030', hemiI: 0.55, dir: [-10, 6, 8] }, fog: ['#05041a', 800, 2000], interior: true, fillI: 0, noGround: true };
}

// ---------------------------------------------------------------------------
export function home(seed) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#8ec9ff', '#dff1ff', '#dff1ff'));
  // floor + rug
  g.add(box(28, 0.2, 22, tm('#d9b58a'), { y: -0.1, z: -3, cast: false }));
  for (let i = 0; i < 22; i++) g.add(box(0.02, 0.01, 22, tm('#c29a6e'), { x: -13 + i * 1.25, y: 0.005, z: -3, cast: false }));
  g.add(box(5, 0.02, 3.4, tm('#5a8fd0'), { x: -5.5, y: 0.02, z: 0.4, cast: false }));
  // back wall with a big window onto a futuristic city
  const city = canvasTex(1024, 512, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#6fb8ff'); grd.addColorStop(1, '#d8f0ff'); c.fillStyle = grd; c.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 2; layer++) {
      for (let x = 0; x < w;) {
        const bw = rng.float(40, 90), bh = rng.float(120, 380) * (layer ? 0.7 : 1);
        c.fillStyle = layer ? '#7d9fc8' : '#a9c2e0'; if (layer) c.fillStyle = rng.pick(['#6f8fb8', '#5f7fa8', '#8aa8cc']);
        c.fillRect(x, h - bh, bw, bh);
        c.fillStyle = 'rgba(255,255,255,0.5)';
        for (let yy = h - bh + 12; yy < h - 10; yy += 18) for (let xx = x + 6; xx < x + bw - 8; xx += 14) c.fillRect(xx, yy, 7, 9);
        x += bw + rng.float(4, 20);
      }
    }
  });
  g.add(box(28, 9, 0.3, tm('#f2ebe0'), { y: 4.5, z: -7.5 }));
  g.add(mesh(new THREE.PlaneGeometry(12, 4.6), new THREE.MeshBasicMaterial({ map: city }), { x: 1.5, y: 3.6, z: -7.33, cast: false }));
  for (let i = 0; i <= 4; i++) g.add(box(0.14, 4.8, 0.2, tm('#3a3f4a'), { x: -4.5 + i * 3, y: 3.6, z: -7.25 }));
  g.add(box(12.3, 0.16, 0.25, tm('#3a3f4a'), { x: 1.5, y: 1.25, z: -7.25 })); g.add(box(12.3, 0.16, 0.25, tm('#3a3f4a'), { x: 1.5, y: 5.95, z: -7.25 }));
  g.add(box(0.3, 9, 22, tm('#e8dfd0'), { x: -10, y: 4.5, z: -3 }));
  // kitchen island with breakfast
  const island = new THREE.Group();
  island.add(box(4.6, 0.9, 1.2, tm('#f4f4f6'), { y: 0.45 }));
  island.add(box(4.8, 0.1, 1.4, tm('#3a3f4a'), { y: 0.95 }));
  for (const [x, stack] of [[-1.5, 3], [-0.5, 4], [0.6, 3], [1.6, 2]]) {
    island.add(mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 20), tm('#ffffff'), { x, y: 1.02, z: 0.15 }));
    for (let k = 0; k < stack; k++) island.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), tm('#e0a050'), { x, y: 1.07 + k * 0.05, z: 0.15 }));
    island.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), tm(rng.pick(['#ff9a3a', '#ffffff', '#ffd23f'])), { x: x + 0.38, y: 1.08, z: -0.1 }));
  }
  island.add(mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.3, 12), tm('#f4a020'), { x: 0.05, y: 1.15, z: -0.3 }));
  island.position.set(0, -0.2, -0.7); // counter top at ~0.8
  g.add(island);
  // kitchen behind: cabinets, fridge, pendant lamps
  g.add(box(7, 0.9, 0.8, tm('#5a7fb0'), { x: -5.5, y: 0.45, z: -6.9 }));
  g.add(box(7, 0.08, 0.9, tm('#f4f4f6'), { x: -5.5, y: 0.93, z: -6.9 }));
  g.add(box(7, 1.2, 0.5, tm('#5a7fb0'), { x: -5.5, y: 6.2, z: -7.0 }));
  g.add(box(1.4, 3.6, 1, tm('#dfe4ea', { metalness: 0.3, roughness: 0.4 }), { x: -8.8, y: 1.8, z: -6.8 }));
  for (const x of [-1.2, 1.2]) {
    g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 3, 4), tm('#222'), { x, y: 6.5, z: -0.7 }));
    g.add(mesh(new THREE.ConeGeometry(0.35, 0.4, 16, 1, true), tm('#ffcf5a', { side: THREE.DoubleSide }), { x, y: 4.9, z: -0.7 }));
    g.add(mesh(new THREE.SphereGeometry(0.12, 10, 8), glow('#fff2c0'), { x, y: 4.75, z: -0.7 }));
  }
  // living area: sofa, TV, plants
  const sofa = new THREE.Group();
  sofa.add(box(3.2, 0.5, 1.1, tm('#e0603a'), { y: 0.45 })); sofa.add(box(3.2, 0.8, 0.3, tm('#c84f2e'), { y: 0.9, z: -0.45 }));
  for (const sx of [-1, 1]) sofa.add(box(0.3, 0.7, 1.1, tm('#c84f2e'), { x: sx * 1.6, y: 0.55 }));
  sofa.position.set(6.4, 0, -1.5); sofa.rotation.y = -0.6; g.add(sofa);
  for (const [x, z] of [[-8.8, -1], [8.8, -6.5]]) {
    g.add(mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 12), tm('#f4f4f6'), { x, y: 0.3, z }));
    g.add(mesh(new THREE.IcosahedronGeometry(0.7, 1), tm('#3f9e4a'), { x, y: 1.2, z }));
  }
  g.add(new THREE.PointLight('#ffe8c0', 6, 10, 1.5).translateX(0).translateY(4.4).translateZ(-0.7));
  return { group: g, light: { sun: '#fff4e0', sunI: 1.4, hemiSky: '#ffffff', hemiGround: '#c8a888', hemiI: 1.15, dir: [6, 10, 8] }, fog: ['#dff1ff', 40, 120], interior: true, fillI: 5 };
}

// ---------------------------------------------------------------------------
export function hightechLab(seed) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#050a18', '#0a1530', '#0a1530'));
  // floor with glowing grid
  g.add(box(34, 0.2, 26, tm('#1c2436', { roughness: 0.4, metalness: 0.3 }), { y: -0.1, z: -4, cast: false }));
  const gridM = glow('#1f6fff', { transparent: true, opacity: 0.45 });
  for (let i = 0; i < 18; i++) { g.add(box(0.03, 0.01, 26, gridM, { x: -17 + i * 2, y: 0.01, z: -4, cast: false })); g.add(box(34, 0.01, 0.03, gridM, { y: 0.01, z: 8 - i * 1.6, cast: false })); }
  // walls with panels and holographic screens
  g.add(box(34, 11, 0.4, tm('#232c40'), { y: 5.5, z: -11 }));
  for (let i = 0; i < 9; i++) g.add(box(0.2, 11, 0.5, tm('#2f3a52'), { x: -16 + i * 4, y: 5.5, z: -10.8 }));
  g.add(box(34, 0.25, 0.3, glow('#3fb0ff'), { y: 8.6, z: -10.7 }));
  for (const sx of [-1, 1]) g.add(box(0.4, 11, 26, tm('#1f2738'), { x: sx * 13, y: 5.5, z: -4 }));
  const kinds = ['chart', 'radar', 'text', 'dna', 'chart', 'radar'];
  for (let i = 0; i < 6; i++) {
    const x = -10 + i * 4, y = rng.float(3.6, 5.2);
    const tex = holoScreenTex(rng, { kind: kinds[i], color: i % 3 === 2 ? '#6dffb0' : '#4fd8ff' });
    const scr = mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide }), { x, y, z: -10.6, cast: false });
    g.add(scr);
  }
  // blue energy tubes along the side walls
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const z = -8.5 + k * 3.2;
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 6, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.25, roughness: 0.1, side: THREE.DoubleSide }), { x: sx * 11.4, y: 3.2, z, cast: false }));
    const core = mesh(new THREE.CylinderGeometry(0.2, 0.2, 5.8, 12), glow('#2fa8ff', { transparent: true, opacity: 0.8 }), { x: sx * 11.4, y: 3.2, z, cast: false });
    core.userData.pulse = k; g.add(core);
    for (const y of [0.2, 6.2]) g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), tm('#3a465e', { metalness: 0.5, roughness: 0.4 }), { x: sx * 11.4, y, z }));
  }
  // consoles with screens
  const consoles = [[-6.5, -1.5, 0.5], [6.5, -1.5, -0.5], [-7.5, 2.6, 0.9], [7.5, 2.6, -0.9]];
  for (const [x, z, ry] of consoles) {
    const c = new THREE.Group();
    c.add(box(2.2, 1.0, 1.0, tm('#2f3a52', { metalness: 0.4, roughness: 0.5 }), { y: 0.5 }));
    c.add(box(2.0, 0.06, 0.8, glow('#1f6fff', { transparent: true, opacity: 0.6 }), { y: 1.03, rx: -0.2 }));
    const tex = holoScreenTex(rng, { kind: rng.pick(kinds), w: 384, h: 256 });
    c.add(mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }), { y: 1.9, z: -0.3, rx: -0.1, cast: false }));
    c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  }
  // the energy chamber: platform, pillars, rotating rings (the sphere is a prop)
  const ch = new THREE.Group();
  ch.add(mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.5, 40), tm('#3a465e', { metalness: 0.5, roughness: 0.35 }), { y: 0.25 }));
  ch.add(mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.06, 40), glow('#3fb0ff', { transparent: true, opacity: 0.7 }), { y: 0.53 }));
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i - 1) * 2.1; // keep the front of the chamber open
    ch.add(box(0.5, 6.4, 0.5, tm('#4a5874', { metalness: 0.5, roughness: 0.35 }), { x: Math.cos(a) * 2.8, y: 3.4, z: Math.sin(a) * 2.8 }));
    ch.add(box(0.12, 5.6, 0.1, glow('#3fb0ff'), { x: Math.cos(a) * 2.5, y: 3.4, z: Math.sin(a) * 2.5 }));
  }
  for (let i = 0; i < 3; i++) {
    const ring = mesh(new THREE.TorusGeometry(2.0 + i * 0.35, 0.07, 8, 64), tm('#8fa0bc', { metalness: 0.7, roughness: 0.25 }), { y: 3.2, cast: false });
    const holder = new THREE.Group(); holder.position.y = 3.2; ring.position.y = 0;
    holder.add(ring); ring.rotation.x = Math.PI / 2 + i * 0.5; holder.userData.spin = 0.5 + i * 0.35; ch.add(holder);
  }
  ch.add(mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.4, 40), tm('#3a465e', { metalness: 0.5 }), { y: 6.8 }));
  ch.position.set(0, 0, -4.5);
  g.add(ch);
  const cl = new THREE.PointLight('#5ab0ff', 10, 14, 1.4); cl.position.set(0, 3.2, -3.5); g.add(cl);
  // front wall (seen in reverse shots) with a door and screens
  g.add(box(34, 11, 0.4, tm('#232c40'), { y: 5.5, z: 10 }));
  for (let i = 0; i < 9; i++) g.add(box(0.2, 11, 0.5, tm('#2f3a52'), { x: -16 + i * 4, y: 5.5, z: 9.8 }));
  g.add(box(34, 0.25, 0.3, glow('#3fb0ff'), { y: 8.6, z: 9.7 }));
  g.add(box(3.2, 4.4, 0.2, tm('#3a465e', { metalness: 0.5 }), { x: 0, y: 2.2, z: 9.75 }));
  g.add(box(0.1, 4.4, 0.25, glow('#3fb0ff'), { x: 0, y: 2.2, z: 9.7 }));
  for (const x of [-8, 8]) g.add(mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshBasicMaterial({ map: holoScreenTex(rng, { kind: 'radar' }), transparent: true, toneMapped: false, side: THREE.DoubleSide }), { x, y: 4.4, z: 9.6, ry: Math.PI, cast: false }));
  // ceiling light strips
  for (let i = 0; i < 4; i++) g.add(box(16, 0.1, 0.25, glow('#d8f0ff'), { y: 10.4, z: 2 - i * 3.5, cast: false }));
  return { group: g, light: { sun: '#cfe4ff', sunI: 1.0, hemiSky: '#9cc8ff', hemiGround: '#1a2236', hemiI: 0.95, dir: [3, 10, 8] }, fog: ['#081022', 30, 90], interior: true, fillI: 6 };
}

// ---------------------------------------------------------------------------
export function vexCastle(seed) {
  const rng = new Rng(seed);
  const g = new THREE.Group();
  g.add(sky('#06120c', '#0f2a1a', '#0f2a1a'));
  const stone = tm('#3a403e'), stoneD = tm('#2a2f2e'), stoneL = tm('#4a5250');
  g.add(box(36, 0.2, 28, stoneD, { y: -0.1, z: -4, cast: false }));
  for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) g.add(box(2.2, 0.02, 2.2, stone, { x: -16.5 + i * 2.2, y: 0.005, z: 7 - j * 2.2, cast: false }));
  g.add(box(2.4, 0.03, 18, tm('#1f5a30'), { y: 0.02, z: 0, cast: false }));
  // back wall with tall gothic windows full of a stormy green sky
  g.add(box(36, 16, 0.6, stone, { y: 8, z: -12 }));
  for (let i = 0; i < 5; i++) {
    const x = -12 + i * 6;
    const win = new THREE.Group();
    win.add(box(2.4, 6.5, 0.1, glow('#2a7a4a'), { y: 6.0 }));
    win.add(mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.1, 20, 1, false, 0, Math.PI), glow('#2a7a4a'), { y: 9.25, rx: Math.PI / 2, rz: Math.PI / 2 }));
    for (let k = 0; k < 3; k++) win.add(box(2.4, 0.1, 0.15, stoneD, { y: 4.2 + k * 1.8 }));
    win.add(box(0.1, 6.5, 0.15, stoneD, { y: 6 }));
    win.position.set(x, 0, -11.65); g.add(win);
  }
  // pillars with green braziers
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = sx * 6.5, z = -8 + k * 4.2;
    g.add(box(1.3, 14, 1.3, stoneL, { x, y: 7, z }));
    g.add(box(1.7, 0.6, 1.7, stone, { x, y: 0.3, z }));
    const br = new THREE.Group();
    br.add(mesh(new THREE.CylinderGeometry(0.5, 0.3, 0.5, 10), tm('#5a6460', { metalness: 0.6 }), { y: 0 }));
    const f = flames(rng, { s: 0.55, palette: 'green', light: k !== 1 }); f.position.y = 0.2; br.add(f);
    br.position.set(x - sx * 0.95, 3.2, z); g.add(br);
  }
  // dark throne on a dais
  for (let i = 0; i < 3; i++) g.add(box(9 - i * 1.6, 0.35, 3.6 - i * 0.7, stone, { y: 0.175 + i * 0.35, z: -8.4 - i * 0.2 }));
  const th = new THREE.Group();
  th.add(box(2.2, 0.6, 1.8, stoneL, { y: 0.3 })); th.add(box(1.8, 0.4, 1.4, tm('#1f6b35'), { y: 0.8 }));
  th.add(box(2.0, 5.0, 0.4, stoneL, { y: 2.8, z: -0.75 }));
  for (let i = 0; i < 5; i++) th.add(mesh(new THREE.ConeGeometry(0.22, 1.2, 4), stoneL, { x: -0.8 + i * 0.4, y: 5.8 - Math.abs(i - 2) * 0.25, z: -0.75 }));
  th.add(box(0.8, 0.8, 0.1, glow('#3dff6a'), { y: 4.4, z: -0.53, rz: Math.PI / 4 }));
  th.position.set(0, 1.05, -9.2); g.add(th);
  // green banners
  for (const x of [-3.2, 3.2]) { g.add(box(1.6, 6, 0.06, tm('#1f6b35'), { x, y: 9, z: -11.6 })); g.add(mesh(new THREE.CircleGeometry(0.45, 20), tm('#c9d2dc', { metalness: 0.6 }), { x, y: 10, z: -11.55 })); }
  return { group: g, light: { sun: '#e0ffe8', sunI: 1.5, hemiSky: '#a8d8b8', hemiGround: '#203a28', hemiI: 1.25, dir: [-4, 10, 6] }, fog: ['#0a1a10', 30, 80], interior: true, fillI: 8 };
}
