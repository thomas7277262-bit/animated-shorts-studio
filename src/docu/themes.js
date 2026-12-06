// Visual themes for documentary films. A theme rewrites a shot's materials once
// when it is built (cel shading + ink outlines, clay, …) and can change how time
// advances (stop-motion). Colour grading per theme is done in FFmpeg (render/docu-themes.js).
import * as THREE from 'three';

let _grad = null;
function toonGradient() {
  if (_grad) return _grad;
  const d = new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true;
  return _grad;
}

let _fp = null;
function fingerprintTexture() {
  if (_fp) return _fp;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 900; i++) { const v = 100 + r() * 60; g.fillStyle = `rgba(${v},${v},${v},0.25)`; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 5, 0, 6.3); g.fill(); }
  g.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) { // thumbprint swirls
    const cx = r() * 256, cy = r() * 256;
    for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? 60 : 190},${r() < 0.5 ? 60 : 190},${r() < 0.5 ? 60 : 190},0.25)`; g.beginPath(); g.ellipse(cx, cy, 6 + i * 3.5, 4 + i * 2.6, r(), 0, 5.5); g.stroke(); }
  }
  _fp = new THREE.CanvasTexture(c); _fp.wrapS = _fp.wrapT = THREE.RepeatWrapping; _fp.repeat.set(3, 3);
  return _fp;
}

function outlineMaterial(px, height) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { w: { value: (px * 2) / height }, color: { value: new THREE.Color('#0b0a09') } },
    vertexShader: `uniform float w;
      void main(){
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vec4 nc = projectionMatrix * vec4(n, 0.0);
        vec2 d = nc.xy; float l = length(d); if (l > 1e-5) d /= l;
        p.xy += d * w * p.w;
        gl_Position = p;
      }`,
    fragmentShader: 'uniform vec3 color; void main(){ gl_FragColor = vec4(color, 1.0); }',
  });
}

const swap = (scene, fn) => {
  const cache = new Map();
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material?.isMeshStandardMaterial) meshes.push(o); });
  for (const o of meshes) {
    const m = o.material;
    if (!cache.has(m)) cache.set(m, fn(m, o));
    o.material = cache.get(m);
  }
  return meshes;
};

export const THEMES = {
  standard: { id: 'standard', label: 'Standard 3D' },

  comic: {
    id: 'comic', label: 'Comic-Book Ink', exposure: 1.35,
    // full-screen pass: ink edges (Sobel), halftone dots in the shadows, posterized colour
    post: `
      uniform sampler2D tDiffuse; uniform vec2 res; varying vec2 vUv;
      float L(vec2 o){ vec3 c = texture2D(tDiffuse, vUv + o / res).rgb; c = c / (1.0 + c); return dot(c, vec3(0.299, 0.587, 0.114)); }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float k = res.y / 720.0;
        float tl=L(vec2(-k,k)), t=L(vec2(0.,k)), tr=L(vec2(k,k)), l=L(vec2(-k,0.)), r=L(vec2(k,0.)), bl=L(vec2(-k,-k)), b=L(vec2(0.,-k)), br=L(vec2(k,-k));
        float gx = -tl - 2.0*l - bl + tr + 2.0*r + br, gy = -bl - 2.0*b - br + tl + 2.0*t + tr;
        float e = length(vec2(gx, gy));
        vec3 m = c / (1.0 + c); float lum = dot(m, vec3(0.299, 0.587, 0.114));
        float s = 0.7071; vec2 q = mat2(s, -s, s, s) * gl_FragCoord.xy / (5.0 * k);
        float d = length(fract(q) - 0.5);
        float rad = 0.5 * sqrt(clamp(1.0 - lum * 2.1, 0.0, 1.0));
        float dotm = 1.0 - smoothstep(rad - 0.06, rad + 0.02, d);
        c *= 1.0 - 0.55 * dotm;
        c = mix(c, vec3(0.012, 0.01, 0.008), smoothstep(0.18, 0.42, e));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    apply(scene, { height }) {
      const ink = outlineMaterial(height / 260, height); let added = 0;
      scene.add(new THREE.HemisphereLight('#ffffff', '#606878', 0.9));
      const meshes = swap(scene, (m) => {
        const metal = m.metalness > 0.5;
        const col = metal ? new THREE.Color(m.color.r > 0.5 && m.color.b < 0.4 ? '#e8b830' : (m.color.getHSL({}).l < 0.25 ? '#3a4048' : '#a8b8c8')) : m.color.clone().offsetHSL(0, 0.12, 0);
        return new THREE.MeshToonMaterial({
          color: col, map: m.map, gradientMap: toonGradient(), emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, emissiveMap: m.emissiveMap,
          side: m.side, transparent: m.transparent, opacity: m.opacity,
        });
      });
      for (const o of meshes) {
        if (o.material.side === THREE.BackSide || o.material.transparent) continue;
        o.geometry.computeBoundingSphere();
        const sc = Math.max(o.scale.x, o.scale.y, o.scale.z);
        if (o.geometry.boundingSphere.radius * sc > 5) continue; // floors, walls, mountains: no ink
        const line = new THREE.Mesh(o.geometry, ink);
        line.castShadow = line.receiveShadow = false;
        o.add(line); added++; // eslint-disable-line no-unused-vars
      }
    },
  },

  cinematic: {
    id: 'cinematic', label: 'Epic Cinematic', exposure: 1.12,
    apply() {},
  },

  clay: {
    id: 'clay', label: 'Claymation Diorama', exposure: 1.22, stepFps: 12, jitter: 0.004,
    apply(scene) {
      scene.add(new THREE.HemisphereLight('#fff4e8', '#6a5a50', 0.7));
      const warm = new THREE.Color('#ffe2c4');
      swap(scene, (m) => {
        const col = m.color.clone().multiply(warm).lerp(new THREE.Color('#a08870'), m.metalness > 0.5 ? 0.25 : 0.04);
        const mm = new THREE.MeshStandardMaterial({
          color: col, map: m.map, roughness: 0.88, metalness: m.metalness * 0.12,
          bumpMap: fingerprintTexture(), bumpScale: 1.2,
          emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, emissiveMap: m.emissiveMap,
          side: m.side, transparent: m.transparent, opacity: m.opacity, flatShading: false,
        });
        return mm;
      });
    },
  },
};
