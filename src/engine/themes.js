import * as THREE from 'three';

// Visual themes for whole videos: character shading/outline, bloom and a final
// colour grade. Pick one with storyboard.theme.
export const THEMES = {
  storybook: { label: 'Storybook Toon', outline: 0.014, ink: '#1d1712', steps: [90, 175, 255], bloom: 1, grade: { sat: 1.05, contrast: 1.0, lift: 0.0, tint: [1.02, 1.0, 0.97], vignette: 0.15 } },
  golden: { label: 'Golden Hour Cinematic', relight: { day: 'golden', sunset: 'golden' }, outline: 0.01, ink: '#2a1a10', steps: [110, 160, 210, 255], bloom: 0.9, grade: { sat: 1.12, contrast: 1.08, lift: 0.01, tint: [1.08, 0.99, 0.86], vignette: 0.42 } },
  moonlit: { label: 'Moonlit Firelight', relight: { day: 'moonlit', sunset: 'moonlit', dusk: 'moonlit', night: 'moonlit' }, outline: 0.012, ink: '#0d1018', steps: [80, 150, 220, 255], bloom: 1.4, grade: { sat: 1.0, contrast: 1.12, lift: 0.015, tint: [0.88, 0.97, 1.1], vignette: 0.5 } },
  pastel: { label: 'Pastel Paper', relight: { day: 'soft', sunset: 'soft' }, outline: 0.018, ink: '#5a4636', steps: [175, 230, 255], bloom: 0.6, grade: { sat: 0.82, contrast: 0.88, lift: 0.04, tint: [1.03, 1.0, 0.98], vignette: 0.08 } },
  comic: { label: 'Bold Comic', outline: 0.026, ink: '#000000', steps: [70, 255], bloom: 0.8, grade: { sat: 1.32, contrast: 1.15, lift: 0.0, tint: [1.0, 1.0, 1.0], vignette: 0.12 } },
};
export function getTheme(name) { return THEMES[name] || THEMES.storybook; }

/** Colour grade + vignette, applied after tone mapping (sRGB). */
export const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, sat: { value: 1 }, contrast: { value: 1 }, lift: { value: 0 },
    tint: { value: new THREE.Vector3(1, 1, 1) }, vignette: { value: 0 }, aspect: { value: 16 / 9 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float sat, contrast, lift, vignette, aspect; uniform vec3 tint; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb * tint;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, sat);
      col = (col - 0.5) * contrast + 0.5;
      col = col * (1.0 - lift) + lift;
      vec2 d = (vUv - 0.5) * vec2(aspect, 1.0);
      col *= 1.0 - vignette * smoothstep(0.35, 1.05, length(d));
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), c.a);
    }`,
};
