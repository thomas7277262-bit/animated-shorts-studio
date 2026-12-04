import * as THREE from 'three';
import { Rng } from '../rng.js';
import { house, tree, mat, box, mesh, lamp } from './common.js';

const fm = (cs) => cs.map((c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0.92 }));
const FLAME_PALETTES = { fire: fm(['#ff3d00', '#ff8a00', '#ffd54f']), green: fm(['#0fbf3a', '#3dff6a', '#c8ffd0']), blue: fm(['#1f5aff', '#4fb0ff', '#d0f0ff']) };
const FLAME_LIGHT = { fire: '#ff7a1a', green: '#3dff6a', blue: '#4fb0ff' };

/** A flickering stylised fire: nested emissive cones plus a warm light. */
export function flames(rng, { s = 1, light = true, palette = 'fire' } = {}) {
  const g = new THREE.Group();
  const flameMats = FLAME_PALETTES[palette];
  for (let i = 0; i < 5; i++) {
    const layer = i % 3;
    const h = (1.6 - layer * 0.4) * rng.float(0.8, 1.2);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45 - layer * 0.12, h, 6), flameMats[layer]);
    const holder = new THREE.Group();
    holder.position.set(rng.float(-0.35, 0.35), 0, rng.float(-0.25, 0.25) + layer * 0.05);
    cone.position.y = h / 2;
    holder.add(cone);
    holder.userData.flicker = rng.float(0, 10);
    holder.userData.fs = 1;
    g.add(holder);
  }
  if (light) {
    const l = new THREE.PointLight(FLAME_LIGHT[palette], 9, 9, 1.6);
    l.position.y = 1.2;
    g.add(l);
  }
  g.scale.setScalar(s);
  return g;
}

// Scene props that stories can place, and destroy (collapse) on cue.
// Every prop is wrapped in a pivot at its base so it can topple over.
export function buildProp(p) {
  const rng = new Rng(p.seed || Math.round((p.at[0] * 31 + p.at[1] * 17) * 100) || 3);
  const outer = new THREE.Group();
  const pivot = new THREE.Group();
  outer.add(pivot);
  let obj;
  switch (p.type) {
    case 'house': {
      obj = house(rng, { wall: p.wall, roof: p.roof, floors: p.floors || 1 });
      if (p.burning) {
        const top = (p.floors || 1) * 2.6 + 1.2;
        const fl = flames(rng, { s: 1.5 }); fl.position.set(-0.5, top * 0.8, 0); obj.add(fl);
        const f2 = flames(rng, { s: 1.1, light: false }); f2.position.set(0.8, top * 0.7, 0.4); obj.add(f2);
      }
      break;
    }
    case 'flames': obj = flames(rng, { s: 1, light: p.light !== false, palette: p.palette }); break;
    case 'throne': {
      obj = new THREE.Group();
      const c = p.color || '#2f6b3a';
      obj.add(box(1.8, 0.5, 1.6, '#6b6f78', { y: 0.25 }));
      obj.add(box(1.4, 0.35, 1.2, c, { y: 0.68 }));
      obj.add(box(1.6, 3.4, 0.3, '#6b6f78', { y: 1.9, z: -0.65 }));
      obj.add(box(1.2, 2.6, 0.08, c, { y: 2.0, z: -0.48 }));
      for (const sx of [-1, 1]) obj.add(box(0.25, 0.9, 1.3, '#6b6f78', { x: sx * 0.8, y: 0.95 }));
      obj.add(box(0.5, 0.5, 0.1, '#e2b33c', { y: 3.3, z: -0.48, rz: Math.PI / 4 }));
      break;
    }
    case 'banner': {
      obj = new THREE.Group();
      obj.add(box(0.1, 5, 0.1, '#4a3a2a', { y: 2.5 }));
      obj.add(box(1.4, 3, 0.05, p.color || '#2f6b3a', { y: 3.2, z: 0.08 }));
      obj.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 16), mat('#e2b33c', { metalness: 0.6 }), { y: 3.5, z: 0.13, rx: Math.PI / 2 }));
      break;
    }
    case 'machine': {
      obj = new THREE.Group();
      obj.add(box(2.6, 2.6, 1.6, '#4b5563', { y: 1.3 }));
      obj.add(box(2.0, 0.9, 0.06, '#0b1220', { y: 1.9, z: 0.82 }));
      const glow = new THREE.MeshBasicMaterial({ color: p.glow || '#5cff8a', toneMapped: false });
      for (let i = 0; i < 6; i++) obj.add(mesh(new THREE.BoxGeometry(0.22, 0.12, 0.02), glow, { x: -0.8 + i * 0.32, y: 1.9 + (i % 2) * 0.2, z: 0.86 }));
      const ring = mesh(new THREE.TorusGeometry(1.25, 0.16, 8, 24), mat('#9ca3af', { metalness: 0.6, roughness: 0.3 }), { y: 4.0 });
      obj.add(ring);
      const core = mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshBasicMaterial({ color: p.glow || '#5cff8a', toneMapped: false, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), { y: 4.0 });
      core.userData.pulse = 0;
      obj.add(core);
      for (const sx of [-1, 1]) obj.add(box(0.3, 1.6, 0.3, '#374151', { x: sx * 1.0, y: 3.0 }));
      for (let i = 0; i < 3; i++) obj.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6), mat('#111827'), { x: 1.5 + i * 0.2, y: 0.05, z: 0.6 - i * 0.4, rz: Math.PI / 2 }));
      break;
    }
    case 'forge': {
      obj = new THREE.Group();
      obj.add(box(2.0, 1.1, 1.4, '#5b4b44', { y: 0.55 }));
      obj.add(box(1.6, 0.12, 1.0, '#ff6a00', { y: 1.12 }));
      const fl = flames(rng, { s: 0.7 }); fl.position.y = 1.1; obj.add(fl);
      obj.add(box(1.0, 0.5, 0.5, '#2f3238', { x: 1.8, y: 0.85 }));
      obj.add(box(0.5, 0.6, 0.4, '#3d4047', { x: 1.8, y: 0.3 }));
      break;
    }
    case 'portal': {
      obj = new THREE.Group();
      const m = new THREE.MeshBasicMaterial({ color: p.glow || '#ff3b1f', toneMapped: false, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
      const disc = mesh(new THREE.CircleGeometry(1.8, 32), m, { y: 2.2 }); disc.userData.pulse = 1; obj.add(disc);
      obj.add(mesh(new THREE.TorusGeometry(1.9, 0.18, 8, 32), new THREE.MeshBasicMaterial({ color: '#ffb36b', toneMapped: false }), { y: 2.2 }));
      break;
    }
    case 'statue': {
      obj = new THREE.Group();
      obj.add(box(1.6, 1.0, 1.6, '#8a8f98', { y: 0.5 }));
      obj.add(box(0.9, 2.6, 0.6, p.color || '#2f6b3a', { y: 2.3 }));
      obj.add(box(0.7, 0.7, 0.7, '#a9b2bb', { y: 3.95 }));
      break;
    }
    case 'tower': {
      obj = new THREE.Group();
      obj.add(mesh(new THREE.CylinderGeometry(1.2, 1.35, 7, 10), mat(p.wall || '#c9c2b4'), { y: 3.5 }));
      obj.add(mesh(new THREE.ConeGeometry(1.6, 2.6, 10), mat(p.roof || '#3b5fc0'), { y: 8.3 }));
      break;
    }
    case 'tree': obj = tree(rng, { s: p.scale || 1.3 }); break;
    case 'lamp': obj = lamp({}); break;
    case 'cart': {
      obj = new THREE.Group();
      obj.add(box(1.8, 0.5, 1.0, '#8b5a2b', { y: 0.65 }));
      for (const [x, z] of [[-0.6, 0.55], [0.6, 0.55], [-0.6, -0.55], [0.6, -0.55]]) obj.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 10), mat('#5a3a1e'), { x, y: 0.35, z, rx: Math.PI / 2 }));
      break;
    }
    case 'crates': {
      obj = new THREE.Group();
      for (let i = 0; i < 4; i++) obj.add(box(0.8, 0.8, 0.8, '#b07a3c', { x: (i % 2) * 0.85, y: 0.4 + Math.floor(i / 2) * 0.82, ry: rng.float(-0.2, 0.2) }));
      break;
    }
    case 'windmill': {
      obj = new THREE.Group();
      obj.add(mesh(new THREE.CylinderGeometry(1.0, 1.5, 6, 8), mat('#f1e3c6'), { y: 3 }));
      obj.add(mesh(new THREE.ConeGeometry(1.4, 1.8, 8), mat('#b5452f'), { y: 6.9 }));
      const blades = new THREE.Group();
      for (let i = 0; i < 4; i++) blades.add(box(0.35, 3.4, 0.06, '#e8dcc0', { y: 1.7, rz: 0 }).rotateZ(0));
      blades.children.forEach((b, i) => { b.position.set(Math.sin(i * Math.PI / 2) * 1.7, Math.cos(i * Math.PI / 2) * 1.7, 0); b.rotation.z = -i * Math.PI / 2; });
      blades.position.set(0, 5.6, 1.15);
      blades.userData.spinZ = 0.8;
      obj.add(blades);
      break;
    }
    case 'holoEarth': { // holographic globe over a projector
      obj = new THREE.Group();
      const c = p.color || '#4fd8ff';
      obj.add(mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.5, 24), mat('#2a3040', { metalness: 0.6, roughness: 0.4 }), { y: 0.25 }));
      obj.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.04, 24), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), { y: 0.52 }));
      const beam = mesh(new THREE.CylinderGeometry(1.6, 0.7, 1.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.12, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }), { y: 1.2, cast: false });
      obj.add(beam);
      const globe = new THREE.Group(); globe.position.y = (p.r || 1.5) + 1.6;
      const r = p.r || 1.5;
      globe.add(mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.55, toneMapped: false }), { cast: false }));
      globe.add(mesh(new THREE.SphereGeometry(r * 0.97, 32, 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.18, toneMapped: false, depthWrite: false }), { cast: false }));
      for (let i = 0; i < 8; i++) { const a = rng.float(0, 6.28), b = rng.float(-1, 1); globe.add(mesh(new THREE.CircleGeometry(r * rng.float(0.15, 0.35), 10), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, toneMapped: false }), { x: Math.cos(a) * Math.cos(b) * r, y: Math.sin(b) * r, z: Math.sin(a) * Math.cos(b) * r, ry: -a + Math.PI / 2, rx: -b, cast: false })); }
      const ring = mesh(new THREE.TorusGeometry(r * 1.3, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), { rx: Math.PI / 2.2, cast: false });
      globe.add(ring);
      if (p.portals) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; globe.add(mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 20), new THREE.MeshBasicMaterial({ color: '#6dff8f', toneMapped: false }), { x: Math.cos(a) * r * 1.3, y: Math.sin(a * 2) * 0.3, z: Math.sin(a) * r * 1.3, ry: a, cast: false })); }
      globe.userData.spin = 0.4;
      obj.add(globe);
      const l = new THREE.PointLight(c, 5, 8, 1.5); l.position.y = globe.position.y; obj.add(l);
      break;
    }
    case 'goldSphere': { // the cosmic core: glowing golden sphere with orbiting rings
      obj = new THREE.Group();
      const core = new THREE.Group(); core.position.y = p.h ?? 3.2; core.userData.bob = 1; core.userData.bobBase = core.position.y;
      core.add(mesh(new THREE.SphereGeometry(0.8, 32, 24), new THREE.MeshBasicMaterial({ color: p.color || '#ffd23f', toneMapped: false }), { cast: false }));
      core.add(mesh(new THREE.SphereGeometry(1.1, 32, 24), new THREE.MeshBasicMaterial({ color: p.color || '#ffb21f', transparent: true, opacity: 0.3, toneMapped: false, depthWrite: false }), { cast: false }));
      for (let i = 0; i < 2; i++) { const h = new THREE.Group(); h.add(mesh(new THREE.TorusGeometry(1.35 + i * 0.25, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: '#fff3b0', toneMapped: false }), { rx: Math.PI / 2 + (i ? 0.7 : -0.5), cast: false })); h.userData.spin = i ? -1.2 : 0.9; core.add(h); }
      const l = new THREE.PointLight(p.color || '#ffc94a', 12, 12, 1.4); core.add(l);
      obj.add(core);
      break;
    }
    case 'bigPortal': { // swirling dimensional portal
      obj = new THREE.Group();
      const c = p.color || '#ffc94a';
      const tex = (() => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
        const rg = g.createRadialGradient(256, 256, 10, 256, 256, 256); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, c); rg.addColorStop(1, p.edge || '#1a0a30');
        g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
        g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 7;
        for (let k = 0; k < 6; k++) { g.beginPath(); for (let t = 0; t < 60; t++) { const a = k * Math.PI / 3 + t * 0.12, r = t * 4.3; g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.stroke(); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      const R = p.r || 2.4;
      const disc = mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0.95, side: THREE.DoubleSide }), { y: R + 0.4, cast: false });
      disc.userData.spinZ = 1.6; obj.add(disc);
      const rim = mesh(new THREE.TorusGeometry(R * 1.02, 0.12, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), { y: R + 0.4, cast: false });
      obj.add(rim);
      const l = new THREE.PointLight(c, 18, 16, 1.3); l.position.set(0, R + 0.4, 1); obj.add(l);
      break;
    }
    case 'metalHand': { // armored silver hand with green glow, reaching out
      obj = new THREE.Group();
      const steel = mat('#b8c2cc', { metalness: 0.7, roughness: 0.3 });
      const hand = new THREE.Group();
      hand.add(box(0.9, 0.35, 1.0, steel, { z: 0 }));
      for (let i = 0; i < 4; i++) { hand.add(box(0.18, 0.18, 0.55, steel, { x: -0.33 + i * 0.22, z: 0.72, rx: 0.25 })); hand.add(box(0.17, 0.17, 0.4, steel, { x: -0.33 + i * 0.22, y: -0.13, z: 1.1, rx: 0.8 })); }
      hand.add(box(0.2, 0.2, 0.5, steel, { x: 0.55, z: 0.3, ry: -0.6 }));
      hand.add(mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.6, 12), mat('#1f6b35'), { z: -1.1, rx: Math.PI / 2 }));
      hand.add(mesh(new THREE.TorusGeometry(0.47, 0.06, 6, 20), mat('#c9d2dc', { metalness: 0.6 }), { z: -0.35 }));
      hand.add(mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#6dff8f', toneMapped: false }), { y: 0.2 }));
      hand.position.y = p.h ?? 2.8; hand.rotation.x = -0.15;
      obj.add(hand);
      break;
    }
    case 'satellite': {
      obj = new THREE.Group();
      obj.add(box(1.2, 1.2, 1.6, mat('#d8dde4', { metalness: 0.6, roughness: 0.3 })));
      for (const sx of [-1, 1]) { obj.add(box(2.8, 0.05, 1.1, mat('#1f3f8a', { metalness: 0.4, roughness: 0.3 }), { x: sx * 2.2 })); obj.add(box(0.8, 0.08, 0.08, mat('#999'), { x: sx * 0.9 })); }
      obj.add(mesh(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), mat('#f4f4f4', { side: THREE.DoubleSide }), { y: 0.8, rx: Math.PI }));
      const led = mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false, transparent: true }), { z: 0.85, y: 0.3 });
      led.userData.pulse = 0; obj.add(led);
      obj.position.y = p.h ?? 0; obj.rotation.set(0.3, 0.6, 0.2);
      obj.userData.spin = 0.15;
      break;
    }
    case 'warnScreen': { // big floating holo screen with an unknown symbol
      obj = new THREE.Group();
      const c = p.color || '#ff3b3b';
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 576; const g = cv.getContext('2d');
      g.fillStyle = 'rgba(40,0,0,0.85)'; g.fillRect(0, 0, 1024, 576); g.strokeStyle = c; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 552);
      g.save(); g.translate(512, 270); g.lineWidth = 14;
      g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.stroke();
      g.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; g.lineTo(Math.cos(a) * 150, Math.sin(a) * 150); } g.closePath(); g.stroke();
      g.beginPath(); g.arc(0, 0, 45, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(Math.cos(a) * 170, Math.sin(a) * 170); g.lineTo(Math.cos(a) * 205, Math.sin(a) * 205); g.stroke(); }
      g.restore();
      g.fillStyle = c; for (let i = 0; i < 4; i++) { g.fillRect(40, 60 + i * 30, 160 - i * 25, 12); g.fillRect(830 + i * 10, 470 - i * 30, 150 - i * 20, 12); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const w = p.w || 4;
      const scr = mesh(new THREE.PlaneGeometry(w, w * 0.5625), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide }), { y: p.h ?? 2.6, cast: false });
      obj.add(scr);
      const l = new THREE.PointLight(c, 6, 8, 1.5); l.position.set(0, p.h ?? 2.6, 1); obj.add(l);
      break;
    }
    case 'energyWave': { // expanding energy shell (grow it with propAnims)
      obj = new THREE.Group();
      const shell = mesh(new THREE.SphereGeometry(p.r || 10, 48, 32), new THREE.MeshBasicMaterial({ color: p.color || '#6dff8f', transparent: true, opacity: p.opacity ?? 0.28, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }), { y: p.h ?? 0, cast: false });
      obj.add(shell);
      obj.add(mesh(new THREE.TorusGeometry((p.r || 10) * 1.0, (p.r || 10) * 0.02, 8, 96), new THREE.MeshBasicMaterial({ color: '#c8ffd0', toneMapped: false }), { y: p.h ?? 0, rx: Math.PI / 2, cast: false }));
      break;
    }
    case 'chair': {
      obj = new THREE.Group();
      obj.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16), mat('#2a3040'), { y: 0.7 }));
      obj.add(box(0.8, 0.8, 0.12, mat('#2a3040'), { y: 1.2, z: -0.38 }));
      obj.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), mat('#999'), { y: 0.35 }));
      obj.add(box(0.9, 0.06, 0.12, mat('#555'), { y: 0.05 })); obj.add(box(0.12, 0.06, 0.9, mat('#555'), { y: 0.05 }));
      break;
    }
    case 'wristHolo': { // small holographic message popping out of a wrist device
      obj = new THREE.Group();
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const g = cv.getContext('2d');
      g.fillStyle = 'rgba(80,10,10,0.85)'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#ff5a5a'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 304);
      g.fillStyle = '#ff5a5a'; g.beginPath(); g.moveTo(256, 50); g.lineTo(330, 190); g.lineTo(182, 190); g.closePath(); g.fill();
      g.fillStyle = '#300'; g.fillRect(250, 95, 12, 55); g.fillRect(250, 160, 12, 14);
      g.fillStyle = '#ff9a9a'; for (let i = 0; i < 3; i++) g.fillRect(90, 220 + i * 26, 330 - i * 60, 12);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      obj.add(mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide }), { y: p.h ?? 1.5, cast: false }));
      break;
    }
    case 'pancakes': {
      obj = new THREE.Group();
      for (let k = 0; k < (p.n || 3); k++) obj.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), mat('#e0a050'), { y: (p.h ?? 1.07) + k * 0.05 }));
      obj.add(mesh(new THREE.BoxGeometry(0.1, 0.03, 0.1), mat('#ffe680'), { y: (p.h ?? 1.07) + (p.n || 3) * 0.05 }));
      break;
    }
    case 'shadowFigure': { // hooded silhouette with glowing eyes, seen inside a portal
      obj = new THREE.Group();
      const dark = new THREE.MeshBasicMaterial({ color: '#03100a', transparent: true, opacity: 0.92 });
      const y = p.h ?? 2.2;
      obj.add(mesh(new THREE.SphereGeometry(0.75, 20, 14), dark, { y: y + 0.9, s: [1, 1.15, 0.6], cast: false }));
      obj.add(mesh(new THREE.ConeGeometry(0.9, 0.9, 20), dark, { y: y + 1.55, cast: false }));
      obj.add(mesh(new THREE.CylinderGeometry(1.0, 1.9, 2.2, 20), dark, { y: y - 0.7, s: [1, 1, 0.5], cast: false }));
      for (const sx of [-1, 1]) obj.add(mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#6dff8f', toneMapped: false }), { x: sx * 0.26, y: y + 0.95, z: 0.45, s: [1.4, 0.6, 1], cast: false }));
      break;
    }
    default: obj = box(1, 1, 1, '#ff00ff', { y: 0.5 });
  }
  pivot.add(obj);
  outer.position.set(p.at[0], 0, p.at[1]);
  outer.rotation.y = p.ry || 0;
  outer.rotation.x = p.rx || 0;
  if (p.scale && p.type !== 'tree') outer.scale.setScalar(p.scale);
  outer.userData.pivot = pivot;
  return outer;
}
