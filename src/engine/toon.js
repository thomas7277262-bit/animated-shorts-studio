import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createFaceCanvas } from './face.js';
import { BlockCharacter } from './blocky.js';

// "Storybook toon" humanoid: chunky body, a big rounded head with large
// cartoon eyes, flat 3-tone shading and an ink outline. It shares the rig
// (and therefore every action in poses.js) with BlockCharacter.

let INK = '#1d1712';
let STEPS = [90, 175, 255];
let OUTLINE = 1;
let gradient = null;
/** Set by the player from the story's theme before characters are built. */
export function setToonTheme(theme) {
  INK = theme.ink || INK; STEPS = theme.steps || STEPS; OUTLINE = (theme.outline || 0.014) / 0.014;
  gradient = null; cache.clear(); inkMat.color.set(INK);
}
function toonGradient() {
  if (!gradient) {
    const data = new Uint8Array(STEPS.flatMap((v) => [v, v, v, 255]));
    gradient = new THREE.DataTexture(data, STEPS.length, 1, THREE.RGBAFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

const cache = new Map();
export function toonMat(color, opts = {}) {
  const k = color + JSON.stringify(opts);
  if (!cache.has(k)) cache.set(k, new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...opts }));
  return cache.get(k);
}
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

/** Inverted-hull outline: a slightly larger black copy rendered back-faces only. */
function outline(m, t = 0.014) {
  t *= OUTLINE;
  m.geometry.computeBoundingBox();
  const s = new THREE.Vector3();
  m.geometry.boundingBox.getSize(s);
  const o = new THREE.Mesh(m.geometry, inkMat);
  o.scale.set(1 + (2 * t) / Math.max(s.x, 0.01), 1 + (2 * t) / Math.max(s.y, 0.01), 1 + (2 * t) / Math.max(s.z, 0.01));
  o.castShadow = false;
  o.userData.outline = true;
  m.add(o);
  return m;
}

function rbox(w, h, d, material, r, ol = 0.014) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), material);
  m.castShadow = true; m.receiveShadow = true;
  return ol ? outline(m, ol) : m;
}
function ball(r, material, sx = 1, sy = 1, sz = 1, ol = 0.012) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), material);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  return ol ? outline(m, ol / Math.max(sx, sy, sz)) : m;
}
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };

function shirtTex(spec) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = spec.shirt; g.fillRect(0, 0, 256, 256);
  const acc = spec.shirtAccent || '#ffffff';
  switch (spec.shirtDetail) {
    case 'vest': // open waistcoat over a light shirt
      g.fillStyle = acc; g.beginPath(); g.moveTo(100, 0); g.lineTo(156, 0); g.lineTo(150, 256); g.lineTo(106, 256); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 30); g.lineTo(128, 256); g.stroke();
      break;
    case 'apron': g.fillStyle = acc; g.fillRect(60, 60, 136, 196); g.fillRect(70, 0, 16, 70); g.fillRect(170, 0, 16, 70); break;
    case 'tie': g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(90, 0); g.lineTo(166, 0); g.lineTo(150, 256); g.lineTo(106, 256); g.fill();
      g.fillStyle = acc; g.beginPath(); g.moveTo(120, 10); g.lineTo(136, 10); g.lineTo(142, 190); g.lineTo(128, 215); g.lineTo(114, 190); g.fill(); break;
    case 'tunic': g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(118, 0, 20, 256); g.fillStyle = acc; g.fillRect(0, 228, 256, 28); break;
    case 'robe': g.fillStyle = acc; g.beginPath(); g.moveTo(30, 0); g.lineTo(160, 256); g.lineTo(200, 256); g.lineTo(70, 0); g.fill(); break;
    case 'dress': g.fillStyle = acc; g.fillRect(0, 0, 256, 40); break;
    case 'armor': g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(30, 20, 196, 90); g.fillStyle = acc; g.fillRect(0, 200, 256, 56); break;
    case 'logo4': g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(128, 90, 34, 0, Math.PI * 2); g.fill(); g.fillStyle = spec.shirt; g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.fillText('4', 128, 108); break;
    case 'emblem': // hero suit: side panels, belt line, white circular chest emblem
    case 'suit': {
      g.fillStyle = acc; g.fillRect(0, 0, 44, 256); g.fillRect(212, 0, 44, 256); g.fillRect(0, 222, 256, 34);
      if (spec.shirtDetail === 'suit') { g.beginPath(); g.moveTo(60, 0); g.lineTo(128, 120); g.lineTo(196, 0); g.lineWidth = 16; g.strokeStyle = acc; g.stroke(); }
      if (spec.shirtDetail === 'emblem') {
        g.fillStyle = '#f6f8ff'; g.beginPath(); g.arc(128, 92, 44, 0, Math.PI * 2); g.fill();
        g.fillStyle = spec.emblemColor || acc; g.beginPath(); g.arc(128, 92, 30, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f6f8ff'; g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; g.lineTo(128 + Math.cos(a) * r, 92 + Math.sin(a) * r); }
        g.fill();
      }
      break;
    }
    default: break;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class ToonCharacter {
  constructor(spec) {
    this.spec = spec;
    this.kind = 'humanoid';
    const h = spec.height || 1;
    const S = 0.42 * h;
    this.dims = { upperLeg: S * 0.62, lowerLeg: S * 0.62, torso: S * 1.55, upperArm: S * 0.8, lowerArm: S * 0.72, headR: S * 1.02 };
    const d = this.dims;
    const skin = toonMat(spec.skin || '#f0c49c');
    const shirtFront = new THREE.MeshToonMaterial({ map: shirtTex(spec), gradientMap: toonGradient() });
    const shirt = toonMat(spec.shirt);
    const pants = toonMat(spec.pants || '#3a3a44');
    const shoes = toonMat(spec.shoes || '#2a2018');
    const sleeve = spec.arms ? toonMat(spec.arms) : spec.sleeves === 'short' ? skin : toonMat(spec.sleeveColor || spec.shirt);
    const hands = spec.hands ? toonMat(spec.hands) : skin;

    this.root = new THREE.Group();
    this.root.name = spec.id;
    this.body = new THREE.Group();
    this.root.add(this.body);
    this.hipBase = d.upperLeg + d.lowerLeg + 0.02;
    this.hips = new THREE.Group();
    this.hips.position.y = this.hipBase;
    this.body.add(this.hips);
    this.spine = new THREE.Group();
    this.hips.add(this.spine);

    const tw = S * (spec.build === 'wide' ? 2.0 : 1.7);
    const torso = rbox(tw, d.torso, S * 1.1, [shirt, shirt, shirt, shirt, shirtFront, shirt], S * 0.48);
    torso.position.y = d.torso / 2;
    this.spine.add(torso);
    if (spec.skirt) {
      // a flared skirt/robe hem hides the upper legs
      const sk = new THREE.Mesh(new THREE.CylinderGeometry(tw * 0.52, tw * 0.68, d.upperLeg * 1.3, 16), toonMat(spec.skirt));
      sk.position.y = -d.upperLeg * 0.55; sk.scale.z = 0.75; sk.castShadow = true;
      this.spine.add(outline(sk, 0.012));
    }
    if (spec.belt) this.spine.add(at(rbox(tw * 1.03, S * 0.18, S * 1.14, toonMat(spec.belt), S * 0.06, 0.008), 0, S * 0.12, 0));

    this.chest = new THREE.Group();
    this.chest.position.y = d.torso;
    this.spine.add(this.chest);
    this.neck = new THREE.Group();
    this.chest.add(this.neck);
    this.head = new THREE.Group();
    const hs = d.headR * 2;
    this.head.position.y = hs * 0.48;
    this.neck.add(this.head);

    // face texture: same front-face mapping as the blocky head
    this.faceCanvas = createFaceCanvas();
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 8;
    const W = 2048, H = 1024, P = W / (Math.PI * 2), span = 0.62;
    this.faceTex.repeat.set((2 * span * P) / W, (2 * span * P) / H);
    this.faceTex.offset.set((W * 0.25 - span * P) / W, 1 - (H * 0.5 + span * P) / H);
    const faceMat = new THREE.MeshToonMaterial({ map: this.faceTex, gradientMap: toonGradient() });
    const headMesh = rbox(hs * 0.98, hs * 1.04, hs * 0.9, [skin, skin, skin, skin, faceMat, skin], hs * 0.4, 0.016);
    this.head.add(headMesh);
    this.headMesh = headMesh;
    if (!spec.mask && spec.hairStyle !== 'hood') for (const sx of [-1, 1]) this.head.add(at(ball(hs * 0.1, skin, 0.6, 1, 0.8), sx * hs * 0.5, -hs * 0.02, 0));
    if (spec.beard) {
      const b = ball(hs * 0.45, toonMat(spec.beard), 1.0, 0.62, 0.5);
      b.position.set(0, -hs * 0.36, hs * 0.26);
      this.head.add(b);
    }
    this.buildHair(spec, hs);
    if (spec.cape) {
      const ch = d.torso + d.upperLeg + d.lowerLeg * 0.85;
      const cape = rbox(tw * 1.25, ch, S * 0.14, toonMat(spec.cape, { side: THREE.DoubleSide }), S * 0.06, 0.01);
      cape.position.set(0, -ch / 2 + S * 0.2, -S * 0.62);
      cape.rotation.x = 0.07;
      this.chest.add(cape);
    }
    if (spec.clasps) {
      const gold = toonMat(spec.clasps);
      for (const sx of [-1, 1]) {
        const c = outline(new THREE.Mesh(new THREE.CylinderGeometry(S * 0.22, S * 0.22, S * 0.1, 18), gold), 0.008);
        c.rotation.x = Math.PI / 2;
        c.position.set(sx * S * 0.5, -S * 0.25, S * 0.6);
        this.chest.add(c);
      }
      this.chest.add(at(rbox(S * 0.85, S * 0.07, S * 0.05, gold, S * 0.02, 0.005), 0, -S * 0.36, S * 0.62));
    }

    this.arms = {};
    for (const side of ['L', 'R']) {
      const sx = side === 'L' ? 1 : -1;
      const shoulder = new THREE.Group();
      shoulder.position.set(sx * (tw / 2 + S * 0.12), -S * 0.25, 0);
      this.chest.add(shoulder);
      const upper = rbox(S * 0.4, d.upperArm, S * 0.4, sleeve, S * 0.19);
      upper.position.y = -d.upperArm / 2 + S * 0.15;
      shoulder.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -d.upperArm + S * 0.15;
      shoulder.add(elbow);
      const lower = rbox(S * 0.37, d.lowerArm, S * 0.37, spec.sleeves === 'short' ? skin : sleeve, S * 0.18);
      lower.position.y = -d.lowerArm / 2;
      elbow.add(lower);
      const hand = new THREE.Group();
      hand.position.y = -d.lowerArm;
      elbow.add(hand);
      hand.add(at(ball(S * 0.3, hands, 1, 1.05, 0.9), 0, -S * 0.12, 0));
      this.arms[side] = { shoulder, elbow, hand, sx };
    }
    this.legs = {};
    for (const side of ['L', 'R']) {
      const sx = side === 'L' ? 1 : -1;
      const hip = new THREE.Group();
      hip.position.set(sx * S * 0.38, S * 0.1, 0);
      this.hips.add(hip);
      const ul = rbox(S * 0.5, d.upperLeg + S * 0.1, S * 0.5, pants, S * 0.22);
      ul.position.y = -d.upperLeg / 2;
      hip.add(ul);
      const knee = new THREE.Group();
      knee.position.y = -d.upperLeg;
      hip.add(knee);
      const ll = rbox(S * 0.46, d.lowerLeg * 0.8, S * 0.46, pants, S * 0.2);
      ll.position.y = -d.lowerLeg * 0.4;
      knee.add(ll);
      knee.add(at(rbox(S * 0.56, d.lowerLeg * 0.32, S * 0.9, shoes, S * 0.15), 0, -d.lowerLeg * 0.86, S * 0.14));
      this.legs[side] = { hip, knee, sx };
    }
    this.props = {};
    BlockCharacter.prototype.buildProps.call(this, S);
    this._faceKey = '';
  }

  buildHair(spec, hs) {
    const acc = new THREE.Group();
    this.head.add(acc);
    const hair = toonMat(spec.hair || '#2a1a10');
    const top = hs * 0.52;
    switch (spec.hairStyle) {
      case 'messy': { // thick tufted mop (young hero)
        acc.add(at(ball(hs * 0.56, hair, 1.0, 0.5, 0.95), 0, top - hs * 0.06, -hs * 0.04));
        acc.add(at(ball(hs * 0.5, hair, 1.02, 0.85, 0.5), 0, top - hs * 0.32, -hs * 0.24));
        for (let i = 0; i < 9; i++) {
          const a = (i / 8 - 0.5) * 2.6;
          const tuft = new THREE.Mesh(new THREE.ConeGeometry(hs * 0.13, hs * 0.36, 6), hair);
          tuft.position.set(Math.sin(a) * hs * 0.42, top + hs * 0.12 - Math.abs(a) * hs * 0.08, (i % 3 - 1) * hs * 0.14 + hs * 0.06);
          tuft.rotation.z = -a * 0.55; tuft.rotation.x = (i % 2 ? -0.5 : 0.45);
          acc.add(outline(tuft, 0.01));
        }
        // bangs over the forehead
        for (let i = 0; i < 4; i++) {
          const b = new THREE.Mesh(new THREE.ConeGeometry(hs * 0.1, hs * 0.26, 5), hair);
          b.position.set((i - 1.5) * hs * 0.2, top - hs * 0.08, hs * 0.38);
          b.rotation.x = 2.3; b.rotation.z = (i - 1.5) * 0.25;
          acc.add(outline(b, 0.008));
        }
        break;
      }
      case 'swoop': // neat side-parted hair
        acc.add(at(ball(hs * 0.55, hair, 1.0, 0.45, 0.95), 0, top - hs * 0.06, -hs * 0.04));
        acc.add(at(ball(hs * 0.3, hair, 1.3, 0.55, 0.9), hs * 0.12, top + hs * 0.04, hs * 0.14));
        acc.add(at(ball(hs * 0.5, hair, 1.02, 0.8, 0.45), 0, top - hs * 0.3, -hs * 0.26));
        break;
      case 'fringe': // bald top with hair around the sides
        acc.add(at(ball(hs * 0.52, hair, 1.0, 0.4, 0.62), 0, -hs * 0.02, -hs * 0.16));
        break;
      case 'bun':
        acc.add(at(rbox(hs * 1.03, hs * 0.26, hs * 0.96, hair, hs * 0.12), 0, top - hs * 0.04, -hs * 0.02));
        acc.add(at(ball(hs * 0.2, hair), 0, top + hs * 0.02, -hs * 0.42));
        acc.add(at(rbox(hs * 1.02, hs * 0.5, hs * 0.18, hair, hs * 0.08), 0, top - hs * 0.3, -hs * 0.4));
        break;
      case 'long': // rounded cap of hair flowing down behind the shoulders
        acc.add(at(ball(hs * 0.57, hair, 1.0, 0.5, 0.97), 0, top - hs * 0.07, -hs * 0.03));
        acc.add(at(ball(hs * 0.3, hair, 1.5, 0.5, 0.8), -hs * 0.14, top - hs * 0.02, hs * 0.2));
        acc.add(at(ball(hs * 0.56, hair, 1.0, 1.25, 0.5), 0, top - hs * 0.62, -hs * 0.28));
        for (const sx of [-1, 1]) {
          acc.add(at(ball(hs * 0.2, hair, 0.85, 1.9, 1.15), sx * hs * 0.47, top - hs * 0.5, -hs * 0.06));
          acc.add(at(ball(hs * 0.18, hair, 1.0, 1.0, 1.0), sx * hs * 0.44, top - hs * (spec.hairLength === 'short' ? 0.82 : 0.98), -hs * 0.02));
        }
        break;
      case 'scarf': { // head-scarf over long dark hair
        const sc = toonMat(spec.scarf || '#d9a63a');
        acc.add(at(rbox(hs * 1.08, hs * 0.36, hs * 1.02, sc, hs * 0.16), 0, top - hs * 0.02, -hs * 0.02));
        acc.add(at(rbox(hs * 1.06, hs * 0.5, hs * 0.22, sc, hs * 0.1), 0, top - hs * 0.32, -hs * 0.42));
        acc.add(at(rbox(hs * 1.04, hs * 1.0, hs * 0.2, hair, hs * 0.08), 0, top - hs * 0.72, -hs * 0.38));
        for (const sx of [-1, 1]) acc.add(at(rbox(hs * 0.14, hs * 0.7, hs * 0.5, hair, hs * 0.05), sx * hs * 0.52, top - hs * 0.55, -hs * 0.05));
        break;
      }
      case 'hood': { // open rounded hood shell that frames the mask
        const hm = toonMat(spec.hood || spec.accent, { side: THREE.DoubleSide });
        const open = 1.0;
        const shell = new THREE.Mesh(new THREE.SphereGeometry(hs * 0.68, 28, 18, Math.PI / 2 + open, Math.PI * 2 - open * 2), hm);
        shell.scale.set(1.02, 1.0, 0.95); shell.position.set(0, hs * 0.05, -hs * 0.05); shell.castShadow = true;
        acc.add(shell);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(hs * 0.6, hs * 0.05, 8, 28, Math.PI * 2), toonMat(spec.hoodRim || '#3a2a1e'));
        rim.position.set(0, hs * 0.04, hs * 0.38); rim.scale.set(0.82, 0.95, 1);
        acc.add(rim);
        acc.add(at(ball(hs * 0.8, toonMat(spec.hood || spec.accent), 1.05, 0.42, 0.85), 0, -hs * 0.6, -hs * 0.1));
        break;
      }
      case 'helmet': {
        const steel = toonMat('#a9b2bb');
        acc.add(at(rbox(hs * 1.1, hs * 0.42, hs * 1.02, steel, hs * 0.16), 0, top - hs * 0.06, 0));
        acc.add(at(rbox(hs * 1.16, hs * 0.08, hs * 1.08, steel, hs * 0.03), 0, top - hs * 0.26, 0));
        break;
      }
      case 'crown': {
        acc.add(at(rbox(hs * 1.03, hs * 0.22, hs * 0.96, hair, hs * 0.1), 0, top - hs * 0.04, -hs * 0.02));
        const gold = toonMat('#f2c230');
        acc.add(at(rbox(hs * 0.9, hs * 0.18, hs * 0.82, gold, hs * 0.04), 0, top + hs * 0.1, 0));
        for (let i = 0; i < 5; i++) {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(hs * 0.07, hs * 0.2, 4), gold);
          sp.position.set((i - 2) * hs * 0.18, top + hs * 0.28, hs * 0.42);
          acc.add(outline(sp, 0.006));
        }
        break;
      }
      case 'bald': break;
      default:
        acc.add(at(ball(hs * 0.55, hair, 1.0, 0.45, 0.95), 0, top - hs * 0.06, -hs * 0.04));
        acc.add(at(ball(hs * 0.5, hair, 1.02, 0.8, 0.45), 0, top - hs * 0.3, -hs * 0.26));
    }
  }

  get height() { const d = this.dims; return d.upperLeg + d.lowerLeg + d.torso + d.headR * 2 * 1.04 + 0.05; }
}
for (const k of ['setProp', 'applyPose', 'setFace']) ToonCharacter.prototype[k] = BlockCharacter.prototype[k];
