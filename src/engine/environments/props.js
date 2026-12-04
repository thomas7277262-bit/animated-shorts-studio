import * as THREE from 'three';
import { Rng } from '../rng.js';
import { house, tree, mat, box, mesh, lamp } from './common.js';

const flameMats = ['#ff3d00', '#ff8a00', '#ffd54f'].map((c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0.92 }));

/** A flickering stylised fire: nested emissive cones plus a warm light. */
export function flames(rng, { s = 1, light = true } = {}) {
  const g = new THREE.Group();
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
    const l = new THREE.PointLight('#ff7a1a', 9, 9, 1.6);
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
    case 'flames': obj = flames(rng, { s: p.scale || 1, light: p.light !== false }); break;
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
    default: obj = box(1, 1, 1, '#ff00ff', { y: 0.5 });
  }
  pivot.add(obj);
  outer.position.set(p.at[0], 0, p.at[1]);
  outer.rotation.y = p.ry || 0;
  if (p.scale && p.type !== 'tree') outer.scale.setScalar(p.scale);
  outer.userData.pivot = pivot;
  return outer;
}
