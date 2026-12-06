// Building blocks for cinematic documentary shots: procedural textures,
// materials, sky, particles, glow sprites and stylized 3D characters.
// Everything is a pure function of time so frames can render in any order.
import * as THREE from 'three';

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Smooth deterministic noise in [-1,1] for camera handheld / flicker. */
export function wobble(t, seed = 0) {
  return (Math.sin(t * 1.7 + seed) * 0.5 + Math.sin(t * 2.9 + seed * 2.1) * 0.3 + Math.sin(t * 5.3 + seed * 3.7) * 0.2);
}

// ---------- canvas textures ----------
function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 4;
  return t;
}

export function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  return canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner); gr.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.6)')); gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}

export function smokeTexture(seed = 3) {
  const r = rng(seed);
  return canvasTex(128, 128, (g) => {
    for (let i = 0; i < 40; i++) {
      const x = 32 + r() * 64, y = 32 + r() * 64, rad = 10 + r() * 30;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
  });
}

export function stoneTexture(base = '#5a5d63', repeat = [6, 6], seed = 7, tile = true) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const v = Math.floor(r() * 40 - 20);
      g.fillStyle = `rgba(${128 + v},${128 + v},${128 + v},0.08)`;
      g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6);
    }
    if (tile) {
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 4;
      const rows = 4;
      for (let y = 0; y < rows; y++) {
        g.beginPath(); g.moveTo(0, y * h / rows); g.lineTo(w, y * h / rows); g.stroke();
        const off = (y % 2) * w / 4;
        for (let x = 0; x < 3; x++) { g.beginPath(); g.moveTo(off + x * w / 2, y * h / rows); g.lineTo(off + x * w / 2, (y + 1) * h / rows); g.stroke(); }
      }
    }
  }, { repeat });
}

export function woodTexture(base = '#6b4a2f', repeat = [2, 2], seed = 5) {
  const r = rng(seed);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,180'},${0.05 + r() * 0.08})`;
      g.lineWidth = 1 + r() * 3;
      const y = r() * h;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 3);
      g.stroke();
    }
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, { repeat });
}

export function textTexture(lines, { w = 1024, h = 512, bg = '#1d3b2a', fg = 'rgba(240,240,230,0.85)', font = '28px serif', seed = 2, scribble = 0 } = {}) {
  const r = rng(seed);
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.strokeStyle = fg; g.font = font;
    lines.forEach((l, i) => g.fillText(l, 30 + r() * 30, 50 + i * (h - 60) / lines.length));
    for (let i = 0; i < scribble; i++) {
      g.lineWidth = 2; g.beginPath();
      const x = r() * w, y = r() * h; g.arc(x, y, 20 + r() * 60, r() * 6, r() * 6 + 3); g.stroke();
    }
  });
}

export function runeTexture(color = '#7dffa0', seed = 9) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 12; g.lineWidth = 6;
    g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3;
    g.beginPath(); g.arc(256, 256, 200, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(256, 256, 120, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 2; k++) { // two overlapping triangles = hexagram
      g.beginPath();
      for (let i = 0; i <= 3; i++) { const a = k * Math.PI / 3 + i * Math.PI * 2 / 3 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); }
      g.stroke();
    }
    g.lineWidth = 3;
    for (let i = 0; i < 24; i++) { // glyphs in the ring
      const a = i / 24 * Math.PI * 2, cx = 256 + Math.cos(a) * 218, cy = 256 + Math.sin(a) * 218;
      g.beginPath();
      for (let s = 0; s < 3; s++) g[s ? 'lineTo' : 'moveTo'](cx + (r() - 0.5) * 14, cy + (r() - 0.5) * 14);
      g.stroke();
    }
  });
}

// ---------- materials ----------
export const mat = {
  std: (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o }),
  metal: (color = '#9aa0a8', o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.92, ...o }),
  cloth: (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, ...o }),
  skin: (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0 }),
  glow: (color, intensity = 2) => new THREE.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: intensity, roughness: 1 }),
  basic: (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o }),
};

export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = null, shadows = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos); m.rotation.set(...rot);
  if (scale) (typeof scale === 'number' ? m.scale.setScalar(scale) : m.scale.set(...scale));
  m.castShadow = shadows; m.receiveShadow = shadows;
  return m;
}
export const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  sph: (r, ws = 24, hs = 16) => new THREE.SphereGeometry(r, ws, hs),
  cyl: (rt, rb, h, s = 16, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open),
  cone: (r, h, s = 16) => new THREE.ConeGeometry(r, h, s),
  cap: (r, l, s = 12) => new THREE.CapsuleGeometry(r, l, 6, s),
  torus: (r, t, rs = 12, ts = 32) => new THREE.TorusGeometry(r, t, rs, ts),
  plane: (w, h, ws = 1, hs = 1) => new THREE.PlaneGeometry(w, h, ws, hs),
};

// ---------- sky ----------
export function makeSky(top, horizon, bottom, radius = 400) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(horizon) }, bot: { value: new THREE.Color(bottom) } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 bot; varying vec3 vp; void main(){ float h = vp.y; vec3 c = h>0.0 ? mix(hor, top, pow(h,0.6)) : mix(hor, bot, pow(-h,0.5)); gl_FragColor = vec4(c,1.0); }',
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16), m);
  s.renderOrder = -10;
  return s;
}

export function makeStars(count = 1500, radius = 300, seed = 11, size = 1.6) {
  const r = rng(seed);
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * s * radius, u * radius, Math.sin(a) * s * radius], i * 3);
    const w = 0.6 + r() * 0.4, tint = r();
    col.set([w * (tint < 0.3 ? 0.8 : 1), w * 0.9, w * (tint > 0.7 ? 0.8 : 1)], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, map: DOT(), transparent: true, depthWrite: false, fog: false }));
}

let _dot = null;
export function DOT() { return _dot || (_dot = glowTexture()); }

// ---------- particles ----------
/**
 * Particles whose position, size and alpha are a pure function of (index, time).
 * fn(i, t, out) must write out.x, out.y, out.z, out.a (0..1) and optionally out.s (size multiplier).
 */
export function makeParticles(count, fn, { color = '#ffffff', size = 0.1, additive = true, texture = null, opacity = 1 } = {}) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3), alpha = new Float32Array(count), sz = new Float32Array(count);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  g.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { map: { value: texture || DOT() }, color: { value: new THREE.Color(color) }, size: { value: size }, scale: { value: 500 }, opacity: { value: opacity } },
    vertexShader: `attribute float alpha; attribute float sz; varying float va; uniform float size; uniform float scale;
      void main(){ va = alpha; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = size*sz*scale/ -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 color; uniform float opacity; varying float va;
      void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(color*t.rgb, t.a*va*opacity); }`,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  const o = { x: 0, y: 0, z: 0, a: 1, s: 1 };
  pts.userData.update = (t, viewHeight) => {
    if (viewHeight) m.uniforms.scale.value = viewHeight;
    for (let i = 0; i < count; i++) {
      o.s = 1; fn(i, t, o);
      pos[i * 3] = o.x; pos[i * 3 + 1] = o.y; pos[i * 3 + 2] = o.z; alpha[i] = o.a; sz[i] = o.s;
    }
    g.attributes.position.needsUpdate = true; g.attributes.alpha.needsUpdate = true; g.attributes.sz.needsUpdate = true;
  };
  return pts;
}

/** Additive glow sprite. */
export function glow(color, scale = 1, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity }));
  s.scale.setScalar(scale);
  return s;
}

/** Flickering fire made of additive sprites + a point light. */
export function makeFire(scale = 1, seed = 1) {
  const grp = new THREE.Group();
  const r = rng(seed);
  const n = 26, seeds = Array.from({ length: n }, () => [r(), r(), r()]);
  const flames = makeParticles(n, (i, t, o) => {
    const [a, b, c] = seeds[i];
    const life = (t * (0.9 + a * 0.6) + b) % 1;
    o.x = (Math.sin(i * 7 + t * 3) * 0.12 * (1 - life) + (a - 0.5) * 0.25) * scale;
    o.y = life * 0.8 * scale;
    o.z = (c - 0.5) * 0.25 * scale;
    o.a = Math.sin(life * Math.PI) * 0.9; o.s = (1.2 - life * 0.8);
  }, { color: '#ff8a2a', size: 0.55 * scale });
  const core = makeParticles(12, (i, t, o) => {
    const [a, b] = seeds[i];
    const life = (t * 1.6 + b) % 1;
    o.x = (a - 0.5) * 0.15 * scale; o.y = life * 0.35 * scale; o.z = 0; o.a = Math.sin(life * Math.PI); o.s = 1 - life * 0.5;
  }, { color: '#ffe08a', size: 0.4 * scale });
  const light = new THREE.PointLight('#ff8a3a', 6 * scale, 12 * scale, 1.6);
  light.position.y = 0.4 * scale;
  grp.add(flames, core, light);
  grp.userData.update = (t, vh) => {
    flames.userData.update(t, vh); core.userData.update(t, vh);
    light.intensity = (5 + Math.sin(t * 13) * 0.8 + Math.sin(t * 23.7) * 0.6 + wobble(t * 3, seed)) * scale * grp.userData.power;
  };
  grp.userData.power = 1;
  return grp;
}

// ---------- characters ----------
const TAU = Math.PI * 2;

/**
 * Stylized human. Feet at y=0, facing +z.
 * Returns a Group with .joints and .pose(p) / .face(expr) helpers.
 */
export function makeHuman(o = {}) {
  const s = (o.height ?? 1.75) / 1.75;
  const hs = o.headScale ?? 1.15; // stylized: slightly big heads
  const skin = mat.skin(o.skin ?? '#d9a882');
  const shirt = mat.cloth(o.shirt ?? '#d8d0bd');
  const torsoMat = o.armor ? mat.metal(o.armor) : mat.cloth(o.vest ?? o.shirt ?? '#d8d0bd');
  const pants = mat.cloth(o.pants ?? '#4a3a2a');
  const boots = mat.std(o.boots ?? '#2b1d14', { roughness: 0.6 });
  const limbMat = o.armor ? mat.metal(o.armor) : shirt;
  const legMat = o.armor ? mat.metal(o.armor) : pants;
  const handMat = o.armor ? mat.metal(o.armor) : skin;

  const root = new THREE.Group();
  const J = {};
  const legLen = 0.84 * s, thigh = 0.43 * s, shin = 0.41 * s, torsoLen = 0.5 * s;
  const hips = new THREE.Group(); hips.position.y = legLen; root.add(hips); J.hips = hips;
  const torso = new THREE.Group(); hips.add(torso); J.torso = torso;
  const chestW = (o.build ?? 1) * s;
  torso.add(mesh(G.cap(0.15 * chestW, torsoLen * 0.62), torsoMat, [0, torsoLen * 0.5, 0], [0, 0, 0], [1.25, 1, 0.78]));
  // neck & head
  const neck = mesh(G.cyl(0.045 * s, 0.05 * s, 0.1 * s), o.armor || o.turtleneck ? (o.armor ? mat.metal(o.armor) : torsoMat) : skin, [0, torsoLen + 0.04 * s, 0]);
  torso.add(neck);
  const head = new THREE.Group(); head.position.y = torsoLen + 0.09 * s; torso.add(head); J.head = head;
  const hr = 0.115 * s * hs;
  const headMat = o.mask ? mat.metal(o.mask, { roughness: 0.42 }) : skin;
  head.add(mesh(G.sph(hr, 32, 24), headMat, [0, hr * 0.95, 0], [0, 0, 0], o.mask ? [0.9, 1.1, 0.9] : [0.92, 1.08, 0.98]));
  J.headRadius = hr;
  const F = {};
  if (o.mask) buildMask(head, hr, o, F);
  else buildFace(head, hr, o, F);
  // arms
  const shoulderY = torsoLen * 0.86, shoulderX = 0.2 * chestW;
  const upper = 0.29 * s, fore = 0.27 * s;
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const arm = new THREE.Group(); arm.position.set(sx * shoulderX, shoulderY, 0); torso.add(arm);
    arm.add(mesh(G.cap(0.05 * s * (o.armor ? 1.3 : 1), upper - 0.08 * s), limbMat, [0, -upper / 2, 0]));
    if (o.armor) arm.add(mesh(G.sph(0.07 * s), mat.metal(o.armor, { roughness: 0.45 }), [0, -0.03 * s, 0], [0, 0, 0], [1.0, 0.75, 0.9]));
    const elbow = new THREE.Group(); elbow.position.y = -upper; arm.add(elbow);
    elbow.add(mesh(G.cap(0.043 * s * (o.armor ? 1.35 : 1), fore - 0.07 * s), o.sleeves === false ? skin : limbMat, [0, -fore / 2, 0]));
    const hand = mesh(G.sph(0.048 * s * (o.armor ? 1.35 : 1)), handMat, [0, -fore - 0.03 * s, 0], [0, 0, 0], [0.85, 1.15, 0.6]);
    elbow.add(hand);
    J['arm' + side] = arm; J['elbow' + side] = elbow; J['hand' + side] = hand;
  }
  // legs
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const leg = new THREE.Group(); leg.position.set(sx * 0.085 * s, 0, 0); hips.add(leg);
    leg.add(mesh(G.cap(0.07 * s * (o.armor ? 1.15 : 1), thigh - 0.1 * s), legMat, [0, -thigh / 2, 0]));
    const knee = new THREE.Group(); knee.position.y = -thigh; leg.add(knee);
    knee.add(mesh(G.cap(0.055 * s * (o.armor ? 1.25 : 1), shin - 0.08 * s), o.armor ? legMat : legMat, [0, -shin / 2, 0]));
    knee.add(mesh(G.box(0.11 * s, 0.08 * s, 0.24 * s), o.armor ? mat.metal(o.armor) : boots, [0, -shin - 0.0 * s, 0.05 * s]));
    if (!o.armor) knee.add(mesh(G.cyl(0.065 * s, 0.07 * s, 0.18 * s), boots, [0, -shin + 0.08 * s, 0]));
    J['leg' + side] = leg; J['knee' + side] = knee;
  }
  // ---- clothing layers ----
  if (o.coat) { // long coat from shoulders to below knees
    const len = (o.coatLen ?? 0.95) * s;
    const coat = mesh(G.cyl(0.21 * chestW, 0.3 * s, len, 18, true), new THREE.MeshStandardMaterial({ color: o.coat, roughness: 0.95, side: THREE.DoubleSide }), [0, torsoLen * 0.92 - len / 2, -0.005]);
    coat.scale.z = 0.8; torso.add(coat);
    if (o.collar) torso.add(mesh(G.torus(0.13 * s, 0.045 * s, 8, 18), mat.cloth(o.collar), [0, torsoLen * 0.92, 0], [Math.PI / 2, 0, 0], [1.1, 0.85, 1]));
    J.coat = coat;
  }
  if (o.tunic) { // Doom: green sleeveless tunic to the knees
    const len = 0.78 * s;
    torso.add(mesh(G.cyl(0.19 * chestW, 0.29 * s, len, 20, true), new THREE.MeshStandardMaterial({ color: o.tunic, roughness: 0.92, side: THREE.DoubleSide }), [0, torsoLen * 0.84 - len / 2, 0], [0, 0, 0], [1, 1, 0.78]));
    torso.add(mesh(G.cap(0.16 * chestW, torsoLen * 0.45), mat.cloth(o.tunic), [0, torsoLen * 0.52, 0.004], [0, 0, 0], [1.25, 1, 0.8]));
  }
  if (o.belt) {
    torso.add(mesh(G.torus(0.165 * chestW, 0.025 * s, 8, 24), mat.std(o.belt, { roughness: 0.5 }), [0, torsoLen * 0.22, 0], [Math.PI / 2, 0, 0], [1.2, 0.8, 1]));
    if (o.buckle) torso.add(mesh(G.cyl(0.045 * s, 0.045 * s, 0.015 * s, 24), mat.metal(o.buckle, { roughness: 0.25 }), [0, torsoLen * 0.22, 0.135 * chestW], [Math.PI / 2, 0, 0]));
  }
  if (o.dress) {
    const len = 0.9 * s;
    hips.add(mesh(G.cyl(0.16 * s, 0.36 * s, len, 20, true), new THREE.MeshStandardMaterial({ color: o.dress, roughness: 0.85, side: THREE.DoubleSide }), [0, 0.1 * s - len / 2, 0]));
    if (o.trim) hips.add(mesh(G.torus(0.355 * s, 0.015 * s, 6, 30), mat.metal(o.trim, { roughness: 0.4 }), [0, 0.1 * s - len + 0.02 * s, 0], [Math.PI / 2, 0, 0]));
  }
  if (o.robe) {
    const len = 1.15 * s;
    torso.add(mesh(G.cyl(0.2 * s, 0.36 * s, len, 20, true), new THREE.MeshStandardMaterial({ color: o.robe, roughness: 0.9, side: THREE.DoubleSide }), [0, torsoLen * 0.9 - len / 2, 0], [0, 0, 0], [1, 1, 0.85]));
    if (o.sash) torso.add(mesh(G.box(0.12 * s, torsoLen * 1.1, 0.33 * s), mat.cloth(o.sash), [0.04 * s, torsoLen * 0.55, 0], [0, 0, 0.55]));
  }
  if (o.shawl) torso.add(mesh(G.torus(0.15 * s, 0.05 * s, 8, 20), mat.cloth(o.shawl), [0, torsoLen * 0.9, 0], [Math.PI / 2 - 0.25, 0, 0], [1.15, 1, 1]));
  if (o.scarf) {
    torso.add(mesh(G.torus(0.075 * s, 0.035 * s, 8, 18), mat.cloth(o.scarf), [0, torsoLen + 0.02 * s, 0], [Math.PI / 2, 0, 0]));
    torso.add(mesh(G.box(0.06 * s, 0.25 * s, 0.025 * s), mat.cloth(o.scarf), [0.05 * s, torsoLen - 0.1 * s, 0.11 * s], [0.1, 0, 0.12]));
  }
  if (o.amulet) torso.add(mesh(G.sph(0.022 * s), mat.std(o.amulet, { emissive: o.amulet, emissiveIntensity: 0.6, roughness: 0.2 }), [0, torsoLen * 0.72, 0.125 * s]));
  if (o.hood) buildHood(head, torso, hr, s, o.hood, torsoLen);
  if (o.cloak) J.cloak = buildCloak(torso, s, o.cloak, torsoLen, shoulderX);
  if (o.book) { const b = mesh(G.box(0.16 * s, 0.03 * s, 0.22 * s), mat.std('#5a2a1a'), [-0.06 * s, -0.03 * s, 0.05 * s], [0.3, 0, 0], [1 / 0.85, 1 / 1.15, 1 / 0.6]); J.handL.add(b); J.book = b; }

  root.userData.J = J; root.userData.F = F; root.userData.s = s;
  root.userData.pose = (p) => applyPose(J, p, s);
  root.userData.face = (e) => applyFace(F, e);
  applyPose(J, {}, s);
  return root;
}

function buildFace(head, hr, o, F) {
  const eyeWhite = mat.std('#f4efe8', { roughness: 0.3 });
  const iris = mat.std(o.eyes ?? '#4a4f57', { roughness: 0.2 });
  const pupilM = mat.basic('#0b0b0d');
  const hair = mat.cloth(o.hair ?? '#1a1412');
  const cy = hr * 1.0;
  for (const side of [1, -1]) {
    const eye = new THREE.Group(); eye.position.set(side * hr * 0.36, cy + hr * 0.05, hr * 0.78); head.add(eye);
    eye.add(mesh(G.sph(hr * 0.2, 20, 14), eyeWhite, [0, 0, 0], [0, 0, 0], [1, 0.9, 0.6], false));
    const ir = mesh(G.sph(hr * 0.12, 16, 12), iris, [0, 0, hr * 0.09], [0, 0, 0], [1, 1, 0.5], false); eye.add(ir);
    ir.add(mesh(G.sph(hr * 0.06, 12, 8), pupilM, [0, 0, hr * 0.04], [0, 0, 0], [1, 1, 0.5], false));
    const lid = mesh(G.sph(hr * 0.215, 20, 10, ), mat.skin(o.skin ?? '#d9a882'), [0, 0, 0], [0, 0, 0], [1, 0.95, 0.65], false);
    lid.geometry = new THREE.SphereGeometry(hr * 0.215, 20, 10, 0, TAU, 0, Math.PI * 0.42);
    eye.add(lid);
    const brow = mesh(G.box(hr * 0.42, hr * 0.07, hr * 0.08), hair, [side * hr * 0.36, cy + hr * 0.33, hr * 0.84], [0, 0, 0], null, false);
    head.add(brow);
    F['eye' + (side > 0 ? 'L' : 'R')] = eye; F['iris' + (side > 0 ? 'L' : 'R')] = ir; F['lid' + (side > 0 ? 'L' : 'R')] = lid; F['brow' + (side > 0 ? 'L' : 'R')] = brow;
  }
  F.hr = hr;
  head.add(mesh(G.sph(hr * 0.13, 12, 10), mat.skin(o.skin ?? '#d9a882'), [0, cy - hr * 0.12, hr * 0.95], [0, 0, 0], [0.8, 1, 0.9], false));
  const mouth = mesh(G.box(hr * 0.36, hr * 0.05, hr * 0.05), mat.basic('#5a2a24'), [0, cy - hr * 0.42, hr * 0.86], [0, 0, 0], null, false);
  head.add(mouth); F.mouth = mouth;
  for (const side of [1, -1]) head.add(mesh(G.sph(hr * 0.16, 10, 8), mat.skin(o.skin ?? '#d9a882'), [side * hr * 0.9, cy, 0], [0, 0, 0], [0.5, 1, 0.8], false));
  // hair styles
  const st = o.hairStyle ?? 'short';
  if (st !== 'bald') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.06, 28, 16, 0, TAU, 0, Math.PI * 0.47), hair);
    cap.position.y = cy + hr * 0.05; cap.rotation.x = -0.25; cap.scale.set(0.97, 1.05, 1.02); cap.castShadow = true; head.add(cap);
    if (st === 'wavy' || st === 'long') {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 0.55 + (i / 8) * Math.PI * 0.9;
        head.add(mesh(G.sph(hr * (st === 'long' ? 0.32 : 0.26), 10, 8), hair, [Math.cos(a) * hr * 0.92, cy - hr * (st === 'long' ? 0.35 : 0.05), -Math.sin(a) * hr * 0.9], [0, 0, 0], st === 'long' ? [0.9, 2.6, 0.9] : [1, 1.2, 1]));
      }
      if (st === 'long') head.add(mesh(G.sph(hr * 0.8, 16, 12), hair, [0, cy - hr * 0.8, -hr * 0.55], [0, 0, 0], [1.2, 1.6, 0.6]));
      head.add(mesh(G.sph(hr * 0.35, 12, 8), hair, [hr * 0.35, cy + hr * 0.7, hr * 0.6], [0, 0, 0.4], [1.4, 0.6, 0.8]));
    }
    if (st === 'slick') head.add(mesh(G.sph(hr * 0.5, 12, 8), hair, [0, cy + hr * 0.85, -hr * 0.2], [0, 0, 0], [1.6, 0.5, 1.8]));
    if (st === 'tied') head.add(mesh(G.sph(hr * 0.22, 10, 8), hair, [0, cy + hr * 0.1, -hr * 1.05]));
    if (st === 'short') head.add(mesh(G.sph(hr * 0.4, 12, 8), hair, [-hr * 0.2, cy + hr * 0.8, hr * 0.45], [0, 0, -0.3], [1.6, 0.5, 0.9]));
  }
  if (o.beard) {
    const bm = mat.cloth(o.beard);
    const b = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.86, 24, 12, 0, TAU, Math.PI * 0.55, Math.PI * 0.42), bm);
    b.position.set(0, cy - hr * 0.05, hr * 0.12); b.scale.set(1, 1.15, 1); head.add(b);
  }
  if (o.moustache) head.add(mesh(G.box(hr * 0.42, hr * 0.06, hr * 0.06), mat.cloth(o.moustache), [0, cy - hr * 0.3, hr * 0.9], [0, 0, 0], null, false));
  if (o.glowEyes) { F.glowEyes = true; }
}

function buildMask(head, hr, o, F) {
  // Iron mask: flat brow, narrow eye slits with eyes behind, nose guard, slotted mouth grille, rivets.
  const dark = mat.basic('#050505');
  const metal = mat.metal(o.mask, { roughness: 0.26 });
  const cy = hr * 0.95;
  const z = hr * 0.93;
  head.add(mesh(G.box(hr * 1.45, hr * 0.13, hr * 0.12), metal, [0, cy + hr * 0.3, z - hr * 0.06], [-0.1, 0, 0], null, false)); // brow ridge
  F.eyeGlow = [];
  for (const side of [1, -1]) {
    head.add(mesh(G.box(hr * 0.42, hr * 0.085, hr * 0.06), dark, [side * hr * 0.33, cy + hr * 0.12, z - hr * 0.015], [0, side * 0.32, 0], null, false));
    const eg = mesh(G.box(hr * 0.16, hr * 0.06, hr * 0.02), new THREE.MeshStandardMaterial({ color: '#202428', emissive: o.eyeColor ?? '#8a9aa6', emissiveIntensity: 0.6 }), [side * hr * 0.31, cy + hr * 0.12, z - hr * 0.005], [0, side * 0.32, 0], null, false);
    head.add(eg); F.eyeGlow.push(eg);
    head.add(mesh(G.box(hr * 0.06, hr * 0.5, hr * 0.06), metal, [side * hr * 0.62, cy - hr * 0.15, hr * 0.68], [0, side * 0.9, 0], null, false)); // cheek seam
  }
  head.add(mesh(G.box(hr * 0.13, hr * 0.42, hr * 0.12), metal, [0, cy - hr * 0.02, z + hr * 0.02], [0.08, 0, 0], null, false)); // nose guard
  for (let i = -2; i <= 2; i++) head.add(mesh(G.box(hr * 0.035, hr * 0.17, hr * 0.06), dark, [i * hr * 0.1, cy - hr * 0.48, z - hr * 0.08], [0.25, i * 0.12, 0], null, false));
  head.add(mesh(G.box(hr * 0.7, hr * 0.035, hr * 0.06), dark, [0, cy - hr * 0.37, z - hr * 0.05], [0.2, 0, 0], null, false));
  for (let i = 0; i < 8; i++) { // rivets along the jaw
    const a = -Math.PI * 0.42 + (i / 7) * Math.PI * 0.84;
    head.add(mesh(G.sph(hr * 0.035, 8, 6), metal, [Math.sin(a) * hr * 0.88, cy - hr * 0.62 + Math.abs(Math.sin(a)) * hr * 0.2, Math.cos(a) * hr * 0.78], [0, 0, 0], null, false));
  }
  F.hr = hr;
  F.mask = true;
}

function buildHood(head, torso, hr, s, color, torsoLen) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.16, 32, 20, Math.PI / 2 + 0.8, TAU - 1.6, 0, Math.PI * 0.66), m);
  shell.position.set(0, hr * 1.02, -hr * 0.12); shell.scale.set(1, 1.1, 1.05); shell.castShadow = true;
  head.add(shell);
  // drape over shoulders
  const drape = mesh(G.cyl(hr * 1.05, 0.27 * s, 0.24 * s, 24, true), m, [0, torsoLen + 0.0 * s, -0.01 * s], [0, 0, 0], [1, 1, 0.85]);
  torso.add(drape);
}

function buildCloak(torso, s, color, torsoLen, sx) {
  const w = 0.62 * s, h = 1.55 * s;
  const geo = new THREE.PlaneGeometry(w, h, 10, 20);
  geo.translate(0, -h / 2, 0);
  const base = geo.attributes.position.array.slice();
  const cloak = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }));
  cloak.position.set(0, torsoLen * 0.95, -0.19 * s);
  cloak.castShadow = true; cloak.receiveShadow = true;
  torso.add(cloak);
  cloak.userData.update = (t, wind = 0.3, spread = 0) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], y = base[i + 1];
      const v = -y / h; // 0 at shoulders, 1 at hem
      const u = x / (w / 2);
      const flare = 1 + v * (0.9 + spread);
      p[i] = x * flare;
      p[i + 2] = -v * v * (0.12 + wind * 0.5) * s - Math.abs(u) * 0.06 * s * v
        + Math.sin(t * 2.3 + v * 4 + u * 1.5) * 0.05 * s * v * (0.3 + wind)
        + Math.cos(u * 1.6) * 0.06 * s * (1 - v * 0.5) - 0.02 * s;
      p[i + 1] = y + Math.sin(t * 3.1 + u * 3) * 0.015 * s * v * wind;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };
  cloak.userData.update(0);
  return cloak;
}

const D = (v, d = 0) => (v === undefined ? d : v);
function applyPose(J, p, s) {
  J.hips.position.y = 0.84 * s + D(p.hipY) * s;
  J.hips.position.x = D(p.hipX) * s;
  J.hips.rotation.set(D(p.hips?.[0]), D(p.hips?.[1]), D(p.hips?.[2]));
  J.torso.rotation.set(D(p.torso?.[0]), D(p.torso?.[1]), D(p.torso?.[2]));
  J.head.rotation.set(D(p.head?.[0]), D(p.head?.[1]), D(p.head?.[2]));
  J.armL.rotation.set(D(p.armL?.[0], 0.05), D(p.armL?.[1]), D(p.armL?.[2], 0.12));
  J.armR.rotation.set(D(p.armR?.[0], 0.05), D(p.armR?.[1]), D(p.armR?.[2], -0.12));
  J.elbowL.rotation.set(D(p.elbowL, -0.15), 0, 0);
  J.elbowR.rotation.set(D(p.elbowR, -0.15), 0, 0);
  J.legL.rotation.set(D(p.legL?.[0]), D(p.legL?.[1]), D(p.legL?.[2], 0.02));
  J.legR.rotation.set(D(p.legR?.[0]), D(p.legR?.[1]), D(p.legR?.[2], -0.02));
  J.kneeL.rotation.set(D(p.kneeL), 0, 0);
  J.kneeR.rotation.set(D(p.kneeR), 0, 0);
}

/** Facial expression: brow angle/height, lid closure, gaze, mouth shape. */
function applyFace(F, e = {}) {
  if (F.mask) {
    for (const g of F.eyeGlow) { g.material.emissiveIntensity = D(e.glow, 0.6); if (e.glowColor) g.material.emissive.set(e.glowColor); }
    return;
  }
  const hr = F.hr;
  const ang = D(e.brow, 0), up = D(e.browUp, 0);
  F.browL.rotation.z = -ang; F.browR.rotation.z = ang;
  F.browL.position.y = hr * (1.33 + up * 0.15); F.browR.position.y = hr * (1.33 + up * 0.15);
  const lid = D(e.lid, 0.15);
  for (const k of ['L', 'R']) {
    F['lid' + k].rotation.x = -0.4 + lid * 1.6 - Math.PI * 0.05;
    F['iris' + k].position.x = D(e.lookX) * hr * 0.06;
    F['iris' + k].position.y = D(e.lookY) * hr * 0.05;
  }
  F.mouth.scale.set(D(e.mouthW, 1), D(e.mouthOpen, 1), 1);
  F.mouth.rotation.z = D(e.mouthTilt, 0);
}

/** Armored monarch in a metal mask, green hood, tunic and cloak (the story's protagonist as an adult). */
export function makeArmoredRuler(o = {}) {
  return makeHuman({
    height: 1.95, build: 1.25, headScale: 1.05,
    armor: o.metal ?? '#8f969e', mask: o.metal ?? '#9aa1a9', eyeColor: o.eyeColor ?? '#9fb2c0',
    tunic: '#1f4d2b', hood: '#1d4a29', cloak: '#173f22', belt: '#4a2e18', buckle: '#c9a33a',
    ...o,
  });
}
