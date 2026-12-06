// Plays a "film": a list of shots, each a 3D scene with its own camera,
// built on demand and animated as a pure function of time. Handles
// transitions (fades, flashes) with an overlay quad.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp } from './lib.js';
import { THEMES } from './themes.js';

export class DocuPlayer {
  constructor(canvas, film, { width, height, theme = 'standard' }) {
    this.film = film;
    this.theme = THEMES[theme] || THEMES.standard;
    this.width = width; this.height = height;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(width, height, false);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = this.theme.exposure ?? 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(r);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.overlayScene = new THREE.Scene();
    this.overlayCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.overlay = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
    this.overlayScene.add(this.overlay);
    this.cur = null; this.built = null;
    if (this.theme.post) {
      this.rt = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
      this.postMat = new THREE.ShaderMaterial({
        uniforms: { tDiffuse: { value: this.rt.texture }, res: { value: new THREE.Vector2(width, height) } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: this.theme.post, depthTest: false, depthWrite: false,
      });
      this.postScene = new THREE.Scene();
      this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat));
    }
  }

  shotAt(t) {
    const s = this.film.shots;
    for (const sh of s) if (t >= sh.start && t < sh.end) return sh;
    return t < s[0].start ? s[0] : s[s.length - 1];
  }

  renderFrame(t) {
    const th = this.theme;
    if (th.stepFps) t = Math.floor(t * th.stepFps + 1e-6) / th.stepFps; // stop-motion: hold each pose
    const shot = this.shotAt(t);
    if (shot !== this.cur) {
      if (this.built) dispose(this.built.scene);
      this.cur = shot;
      this.built = shot.build({ env: this.env, aspect: this.width / this.height, width: this.width, height: this.height, len: shot.end - shot.start });
      th.apply?.(this.built.scene, { height: this.height });
      this.jit = new Map();
    }
    const b = this.built;
    if (th.jitter) for (const [o, d] of this.jit) o.position.sub(d); // undo last frame's hand-made wobble
    b.update(t - shot.start, t);
    if (th.jitter) {
      const step = Math.round(t * th.stepFps);
      let k = 0;
      b.scene.traverse((o) => {
        if (!o.userData.J) return;
        const h = (n) => { const x = Math.sin((step * 12.9898 + k * 78.233 + n * 37.719)) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
        const d = new THREE.Vector3(h(1), h(2) * 0.4, h(3)).multiplyScalar(th.jitter);
        o.position.add(d); this.jit.set(o, d); k++;
      });
    }
    const vh = this.height / (2 * Math.tan((b.camera.fov * Math.PI) / 360));
    b.scene.traverse((o) => { if (o.userData.auto) o.userData.update(t - shot.start, vh); });
    this.renderer.autoClear = true;
    if (this.rt) {
      this.renderer.setRenderTarget(this.rt);
      this.renderer.render(b.scene, b.camera);
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.postScene, this.overlayCam);
    } else this.renderer.render(b.scene, b.camera);
    const [color, alpha] = this.overlayAt(t);
    if (alpha > 0.002) {
      this.overlay.material.color.set(color);
      this.overlay.material.opacity = alpha;
      this.renderer.autoClear = false;
      this.renderer.render(this.overlayScene, this.overlayCam);
    }
  }

  overlayAt(t) {
    let best = ['#000000', 0];
    const take = (c, a) => { if (a > best[1]) best = [c, a]; };
    const f = this.film;
    take('#000000', 1 - clamp(t / (f.fadeIn ?? 0.6)));
    take('#000000', clamp((t - (f.duration - (f.fadeOut ?? 1))) / (f.fadeOut ?? 1)));
    for (const sh of f.shots) {
      const tr = sh.transition;
      if (!tr || tr.type === 'cut') continue;
      const d = tr.dur ?? 0.3, dt = t - sh.start;
      if (tr.type === 'fade') take(tr.color ?? '#000000', 1 - clamp(Math.abs(dt) / d));
      if (tr.type === 'flash' && dt >= -0.04 && dt < d) take(tr.color ?? '#ffffff', (tr.amount ?? 0.9) * (1 - clamp(dt / d)));
    }
    for (const fl of f.flashes ?? []) {
      const dt = t - fl.t;
      if (dt >= 0 && dt < fl.dur) take(fl.color ?? '#ffffff', fl.amount * Math.pow(1 - dt / fl.dur, 2));
    }
    return best;
  }
}

function dispose(scene) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const m = o.material;
    if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => { for (const k in mm) if (mm[k]?.isTexture) mm[k].dispose(); mm.dispose(); });
  });
}
