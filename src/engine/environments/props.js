import * as THREE from 'three';
import { Rng } from '../rng.js';
import { house, tree, mat, box, mesh, lamp } from './common.js';

// Scene props that stories can place, and destroy (collapse) on cue.
// Every prop is wrapped in a pivot at its base so it can topple over.
export function buildProp(p) {
  const rng = new Rng(p.seed || Math.round((p.at[0] * 31 + p.at[1] * 17) * 100) || 3);
  const outer = new THREE.Group();
  const pivot = new THREE.Group();
  outer.add(pivot);
  let obj;
  switch (p.type) {
    case 'house': obj = house(rng, { wall: p.wall, roof: p.roof, floors: p.floors || 1 }); break;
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
    case 'machine': {
      // Grandpa's tickle machine: boxy contraption with spinning feather arms
      obj = new THREE.Group();
      const sm = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.5, ...o });
      obj.add(box(1.6, 1.4, 1.2, sm('#ff9f1c'), { y: 0.9 }));
      obj.add(box(1.7, 0.2, 1.3, sm('#c0392b'), { y: 1.7 }));
      obj.add(box(0.5, 0.35, 0.05, sm('#7fd3ff', { emissive: '#7fd3ff', emissiveIntensity: 0.6 }), { y: 1.1, z: 0.62 }));
      for (let i = 0; i < 3; i++) obj.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), sm(['#e53935', '#ffd93d', '#43a047'][i], { emissive: ['#e53935', '#ffd93d', '#43a047'][i], emissiveIntensity: 0.8 }), { x: -0.4 + i * 0.4, y: 0.6, z: 0.62 }));
      for (const [x, z] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]]) obj.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 12), sm('#333'), { x, y: 0.15, z, rz: Math.PI / 2 }));
      for (const sx of [-1, 1]) {
        const arm = new THREE.Group();
        arm.add(box(0.12, 0.12, 1.2, sm('#9aa3ad', { metalness: 0.5 }), { z: 0.6 }));
        const feather = new THREE.Group();
        feather.add(mesh(new THREE.ConeGeometry(0.16, 0.9, 6), sm(sx > 0 ? '#ff6fb5' : '#7c5cff'), { y: 0.35 }));
        feather.position.z = 1.2; feather.userData.spinZ = 9 * sx;
        arm.add(feather);
        arm.position.set(sx * 0.85, 1.5, 0); arm.rotation.y = sx * -0.3;
        obj.add(arm);
      }
      const gear = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 10), sm('#ffd34a', { metalness: 0.6 }), { y: 2.0, rx: Math.PI / 2 });
      gear.userData.spinZ = 3; obj.add(gear);
      break;
    }
    case 'bench': {
      obj = new THREE.Group();
      obj.add(box(0.8, 0.15, 2.4, '#2b2b33', { y: 0.65 }));
      for (const z of [-0.9, 0.9]) obj.add(box(0.12, 0.6, 0.12, '#888', { y: 0.3, z }));
      for (const sx of [-1, 1]) obj.add(box(0.1, 1.5, 0.1, '#888', { x: sx * 0.75, y: 0.75, z: -0.9 }));
      const bar = new THREE.Group();
      bar.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), mat('#cfd6dd', { metalness: 0.7, roughness: 0.3 }), { rz: Math.PI / 2 }));
      for (const sx of [-1, 1]) bar.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 16), mat('#222'), { x: sx * 1.05, rz: Math.PI / 2 }));
      bar.position.set(0, 1.5, -0.9); obj.add(bar);
      break;
    }
    case 'cakeTable': {
      obj = new THREE.Group();
      const sm = (c) => mat(c, { flatShading: false, roughness: 0.6 });
      obj.add(box(2.2, 0.1, 1.2, sm('#ffffff'), { y: 1.0 }));
      obj.add(box(2.2, 0.45, 1.22, sm('#7ec8ff'), { y: 0.75 }));
      for (const [x, z] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]]) obj.add(box(0.08, 0.95, 0.08, '#8b5a2b', { base: true, x, z }));
      obj.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 20), sm('#ffb3c7'), { y: 1.23 }));
      obj.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 20), sm('#fff3e0'), { y: 1.55 }));
      for (let i = 0; i < 5; i++) obj.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 6), sm('#ffd93d'), { x: Math.cos(i * 1.25) * 0.25, y: 1.8, z: Math.sin(i * 1.25) * 0.25 }));
      break;
    }
    case 'punchBowl': {
      obj = new THREE.Group();
      obj.add(box(1.4, 0.9, 1.0, mat('#ffffff', { flatShading: false }), { base: true }));
      obj.add(mesh(new THREE.SphereGeometry(0.6, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#d9f2ff', { transparent: true, opacity: 0.7, flatShading: false, side: THREE.DoubleSide }), { y: 1.5, rx: Math.PI }));
      obj.add(mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 20), mat('#ff3b6b', { flatShading: false }), { y: 1.42 }));
      break;
    }
    case 'pedestal': {
      obj = new THREE.Group();
      obj.add(box(2.2, 1.0, 2.2, mat('#b9bec6', { flatShading: false }), { base: true }));
      obj.add(box(2.5, 0.15, 2.5, mat('#a0a6ae', { flatShading: false }), { y: 1.05 }));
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
