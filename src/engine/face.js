// Draws a cartoon face onto a canvas that is wrapped around the round head.
// The canvas uses an equirectangular layout (like a world map), so all face
// coordinates below are in "radians on the head": x = sideways, y = up.
// The front of the head (facing +Z) is at texture u = 0.25.

export const EXPRESSIONS = [
  'neutral', 'happy', 'laugh', 'sad', 'angry', 'surprised', 'scared',
  'smug', 'confused', 'determined', 'dizzy', 'sleepy', 'love', 'cry',
];

const W = 2048, H = 1024;
const S = W / (Math.PI * 2); // pixels per radian
const CX = W * 0.25, CY = H * 0.5;

const P = (x, y) => [CX + x * S, CY - y * S];

export function createFaceCanvas() {
  if (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') {
    return new OffscreenCanvas(W, H);
  }
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  return c;
}

// state: { expr, blink (0 open..1 closed), mouth (0..1 talk openness), lookX, lookY }
export function faceKey(spec, s) {
  if (spec.mask) return `mask|${s.expr}|${Math.round(s.blink * 3)}`;
  return `${spec.skin || ''}|${s.expr}|${Math.round(s.blink * 4)}|${Math.round(s.mouth * 6)}|${Math.round(s.lookX * 4)}|${Math.round(s.lookY * 4)}`;
}

export function drawFace(canvas, spec, s) {
  const g = canvas.getContext('2d');
  if (spec.mask) { drawMask(g, spec, s); return; }
  if (spec.style === 'toon') { drawToonFace(g, spec, s); return; }
  g.fillStyle = spec.skin || '#ffffff';
  g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const ink = '#141414';
  const lw = 0.035 * S;

  const expr = s.expr || 'neutral';
  const eyeX = 0.30, eyeY = 0.13;
  const blink = Math.max(s.blink || 0, expr === 'sleepy' ? 0.55 : 0, spec.eyeStyle === 'sleepy' ? 0.3 : 0);

  // --- cheeks ---
  if (spec.cheeks || expr === 'love' || expr === 'happy' || expr === 'laugh') {
    g.fillStyle = 'rgba(255,120,140,0.45)';
    for (const sx of [-1, 1]) {
      const [x, y] = P(sx * 0.46, -0.05);
      g.beginPath(); g.ellipse(x, y, 0.1 * S, 0.06 * S, 0, 0, Math.PI * 2); g.fill();
    }
  }

  // --- eyes ---
  for (const sx of [-1, 1]) {
    const [ex, ey] = P(sx * eyeX, eyeY);
    drawEye(g, ex, ey, sx, expr, blink, s, spec, ink, lw);
  }

  // --- brows ---
  const browW = spec.brows === 'thick' || spec.brows === 'bushy' ? 0.055 : spec.brows === 'thin' ? 0.022 : 0.035;
  g.strokeStyle = ink; g.lineWidth = browW * S;
  const browTilt = {
    angry: -0.12, determined: -0.08, sad: 0.1, scared: 0.12, cry: 0.12, surprised: 0, confused: 0.06, smug: -0.03,
  }[expr] ?? 0;
  const browLift = { surprised: 0.09, scared: 0.07, confused: 0.03, sad: 0.02, laugh: 0.04, happy: 0.03 }[expr] ?? 0;
  if (expr !== 'dizzy') {
    for (const sx of [-1, 1]) {
      // confused: one brow up one down
      const lift = browLift + (expr === 'confused' ? sx * 0.05 : 0);
      const inner = P(sx * 0.17, 0.33 + lift + browTilt);
      const outer = P(sx * 0.44, 0.33 + lift - browTilt * 0.5);
      g.beginPath();
      g.moveTo(inner[0], inner[1]);
      const mid = P(sx * 0.3, 0.37 + lift + browTilt * 0.25);
      g.quadraticCurveTo(mid[0], mid[1], outer[0], outer[1]);
      g.stroke();
    }
  }

  // --- mouth ---
  drawMouth(g, expr, Math.min(1, Math.max(0, s.mouth || 0)), ink, lw);

  // --- extras ---
  if (expr === 'cry' || expr === 'sad') {
    g.fillStyle = 'rgba(80,170,255,0.85)';
    const [tx, ty] = P(0.36, -0.04);
    g.beginPath(); g.ellipse(tx, ty, 0.035 * S, 0.06 * S, 0, 0, Math.PI * 2); g.fill();
    if (expr === 'cry') {
      const [tx2, ty2] = P(-0.36, -0.1);
      g.beginPath(); g.ellipse(tx2, ty2, 0.035 * S, 0.06 * S, 0, 0, Math.PI * 2); g.fill();
    }
  }
  if (spec.scar) drawScar(g, spec.scar === 'heavy');
  if (expr === 'scared') {
    g.fillStyle = 'rgba(90,180,255,0.9)';
    const [sx, sy] = P(0.55, 0.32);
    g.beginPath(); g.moveTo(sx, sy - 0.07 * S);
    g.quadraticCurveTo(sx + 0.05 * S, sy, sx, sy + 0.04 * S);
    g.quadraticCurveTo(sx - 0.05 * S, sy, sx, sy - 0.07 * S); g.fill();
  }
}

function drawEye(g, ex, ey, sx, expr, blink, s, spec, ink, lw) {
  const r = 0.085 * S;
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = lw;
  const lookX = (s.lookX || 0) * 0.04 * S, lookY = -(s.lookY || 0) * 0.04 * S;

  if (expr === 'dizzy') {
    g.lineWidth = lw * 0.7;
    g.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.2) {
      const rr = (a / (Math.PI * 6)) * r * 1.2;
      const x = ex + Math.cos(a * sx) * rr, y = ey + Math.sin(a * sx) * rr;
      a === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    return;
  }
  if (expr === 'laugh' || (expr === 'happy' && blink < 0.5)) {
    // closed happy arcs ^ ^ for laugh; happy uses open eyes with smile-lids
    if (expr === 'laugh') {
      g.lineWidth = lw * 1.2;
      g.beginPath(); g.arc(ex, ey + r * 0.5, r * 0.9, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      return;
    }
  }
  if (expr === 'love') {
    drawHeart(g, ex, ey, r * 1.3, '#ff2d55');
    return;
  }
  if (blink > 0.85) {
    g.lineWidth = lw * 1.1;
    g.beginPath(); g.moveTo(ex - r, ey); g.quadraticCurveTo(ex, ey + r * 0.35, ex + r, ey); g.stroke();
    return;
  }

  const big = expr === 'surprised' || expr === 'scared';
  if (big) {
    // white eye with outline + small pupil
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(ex, ey, r * 1.35, r * 1.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = ink;
    g.beginPath(); g.arc(ex + lookX, ey + lookY, r * (expr === 'scared' ? 0.35 : 0.55), 0, Math.PI * 2); g.fill();
  } else {
    // classic black oval eye with highlight
    const ry = r * 1.25 * (1 - blink);
    g.fillStyle = ink;
    g.beginPath(); g.ellipse(ex + lookX, ey + lookY, r * 0.9, Math.max(ry, r * 0.12), 0, 0, Math.PI * 2); g.fill();
    if (ry > r * 0.4) {
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(ex + lookX - r * 0.3, ey + lookY - r * 0.4, r * 0.28, 0, Math.PI * 2); g.fill();
    }
    // eyelids for angry / determined / smug / sleepy
    g.fillStyle = '#ffffff';
    if (expr === 'angry' || expr === 'determined' || spec.eyeStyle === 'determined') {
      const innerY = ey - r * (expr === 'angry' ? 0.1 : 0.5);
      const outerY = ey - r * 1.05;
      g.beginPath();
      g.moveTo(ex - r * 1.5, ey - r * 2);
      g.lineTo(ex + r * 1.5, ey - r * 2);
      g.lineTo(ex + r * 1.5, sx > 0 ? outerY : innerY);
      g.lineTo(ex - r * 1.5, sx > 0 ? innerY : outerY);
      g.closePath(); g.fill();
    }
    if (expr === 'smug') {
      g.fillRect(ex - r * 1.3, ey - r * 1.7, r * 2.6, r * 1.45);
      g.strokeStyle = ink; g.beginPath(); g.moveTo(ex - r, ey - r * 0.25); g.lineTo(ex + r, ey - r * 0.25); g.stroke();
    }
    if (expr === 'happy') {
      // lower lids pushed up by smile
      g.beginPath(); g.ellipse(ex, ey + r * 1.25, r * 1.3, r * 0.65, 0, 0, Math.PI * 2); g.fill();
    }
    if (spec.eyeStyle === 'lashes') {
      g.strokeStyle = ink; g.lineWidth = lw * 0.6;
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + sx * (0.5 + i * 0.35);
        g.beginPath();
        g.moveTo(ex + Math.cos(a) * r * 1.0, ey + Math.sin(a) * r * 1.2);
        g.lineTo(ex + Math.cos(a) * r * 1.5, ey + Math.sin(a) * r * 1.7);
        g.stroke();
      }
    }
  }
}

function drawMouth(g, expr, open, ink, lw) {
  const [mx, my] = P(0, -0.2);
  const w = 0.2 * S;
  g.strokeStyle = ink; g.lineWidth = lw;
  const talking = open > 0.08;

  const openMouth = (width, height, smile = 0.3) => {
    // D-shaped open mouth with tongue
    g.fillStyle = '#3a0d12';
    g.beginPath();
    g.moveTo(mx - width, my - height * smile);
    g.quadraticCurveTo(mx, my + height * (1 - smile) * 2.0, mx + width, my - height * smile);
    g.quadraticCurveTo(mx, my - height * smile * 0.6 - height * 0.15, mx - width, my - height * smile);
    g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip();
    g.fillStyle = '#ff6b7a';
    g.beginPath(); g.ellipse(mx, my + height * 0.9, width * 0.6, height * 0.5, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  switch (expr) {
    case 'laugh':
      openMouth(w * 1.2, w * (0.7 + open * 0.3), 0.25); return;
    case 'happy': case 'love':
      if (talking) { openMouth(w, w * (0.35 + open * 0.45)); return; }
      g.beginPath(); g.arc(mx, my - w * 0.6, w * 1.0, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); return;
    case 'sad': case 'cry':
      if (talking) { g.fillStyle = '#3a0d12'; g.beginPath(); g.ellipse(mx, my, w * 0.5, w * (0.15 + open * 0.3), 0, 0, Math.PI * 2); g.fill(); return; }
      g.beginPath(); g.arc(mx, my + w * 0.7, w * 0.8, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); return;
    case 'angry':
      g.fillStyle = '#3a0d12';
      g.beginPath(); g.rect(mx - w * 0.75, my - w * 0.12, w * 1.5, w * (0.25 + open * 0.35)); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.fillRect(mx - w * 0.7, my - w * 0.1, w * 1.4, w * 0.12); // teeth
      return;
    case 'surprised':
      g.fillStyle = '#3a0d12';
      g.beginPath(); g.ellipse(mx, my - w * 0.05, w * 0.35, w * (0.45 + open * 0.15), 0, 0, Math.PI * 2); g.fill(); g.stroke(); return;
    case 'scared': {
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = mx - w * 0.7 + (w * 1.4 * i) / 8;
        const y = my + (i % 2 ? -1 : 1) * w * (0.08 + open * 0.08);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke(); return;
    }
    case 'smug':
      g.beginPath(); g.moveTo(mx - w * 0.6, my); g.quadraticCurveTo(mx + w * 0.2, my + w * 0.15, mx + w * 0.7, my - w * 0.25); g.stroke(); return;
    case 'confused':
      g.beginPath(); g.moveTo(mx - w * 0.6, my + w * 0.05);
      g.bezierCurveTo(mx - w * 0.2, my - w * 0.2, mx + w * 0.2, my + w * 0.25, mx + w * 0.6, my - w * 0.05); g.stroke(); return;
    case 'dizzy':
      g.beginPath(); g.moveTo(mx - w * 0.6, my);
      for (let i = 1; i <= 6; i++) g.lineTo(mx - w * 0.6 + (w * 1.2 * i) / 6, my + (i % 2 ? -1 : 1) * w * 0.1);
      g.stroke(); return;
    case 'sleepy':
      g.fillStyle = '#3a0d12'; g.beginPath(); g.ellipse(mx, my, w * 0.2, w * (0.12 + open * 0.2), 0, 0, Math.PI * 2); g.fill(); return;
    case 'determined':
      if (talking) { openMouth(w * 0.8, w * (0.25 + open * 0.4), 0.1); return; }
      g.beginPath(); g.moveTo(mx - w * 0.55, my); g.lineTo(mx + w * 0.55, my - w * 0.05); g.stroke(); return;
    default:
      if (talking) { openMouth(w * 0.8, w * (0.25 + open * 0.5)); return; }
      g.beginPath(); g.arc(mx, my - w * 0.9, w * 1.0, Math.PI * 0.32, Math.PI * 0.68); g.stroke();
  }
}

function drawHeart(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y + r * 0.7);
  g.bezierCurveTo(x - r * 1.2, y - r * 0.1, x - r * 0.6, y - r * 1.0, x, y - r * 0.4);
  g.bezierCurveTo(x + r * 0.6, y - r * 1.0, x + r * 1.2, y - r * 0.1, x, y + r * 0.7);
  g.fill();
}

/** Burn scar over one side of the face (viewer's right). */
function drawScar(g, heavy) {
  g.save();
  g.fillStyle = heavy ? 'rgba(196,72,72,0.75)' : 'rgba(205,90,90,0.6)';
  g.beginPath();
  const pts = heavy
    ? [[0.02, 0.42], [0.25, 0.47], [0.55, 0.36], [0.6, -0.1], [0.42, -0.42], [0.12, -0.38], [0.06, -0.05], [0.14, 0.18]]
    : [[0.38, 0.24], [0.52, 0.26], [0.6, 0.02], [0.5, -0.18], [0.36, -0.1], [0.42, 0.08]];
  pts.forEach(([x, y], i) => { const [px, py] = P(x, y); i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath(); g.fill();
  // stitch marks
  g.strokeStyle = 'rgba(90,20,20,0.85)'; g.lineWidth = 0.014 * S;
  const st = heavy ? [[0.1, -0.2], [0.22, -0.28], [0.34, -0.3], [0.48, 0.2], [0.5, 0.05]] : [[0.46, 0.12], [0.52, -0.02]];
  for (const [x, y] of st) {
    const [a, b] = P(x, y); const [c, d] = P(x + 0.03, y - 0.07);
    g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
  }
  g.restore();
}

/** A riveted steel mask: eye slits, brow ridge, mouth grille. */
function drawMask(g, spec, s) {
  const steel = spec.skin || '#a9b2bb';
  g.fillStyle = steel; g.fillRect(0, 0, W, H);
  const [cx0, top] = P(0, 0.75);
  const [, bottom] = P(0, -0.75);
  const grd = g.createLinearGradient(0, top, 0, bottom);
  grd.addColorStop(0, 'rgba(255,255,255,0.22)'); grd.addColorStop(0.5, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const ink = '#1b1f24';
  const angry = s.expr === 'angry';
  g.lineCap = 'round'; g.lineJoin = 'round';
  // centre seam
  g.strokeStyle = 'rgba(40,46,54,0.55)'; g.lineWidth = 0.012 * S;
  g.beginPath(); g.moveTo(...P(0, 0.55)); g.lineTo(...P(0, -0.6)); g.stroke();
  // brow ridge
  g.strokeStyle = 'rgba(30,34,40,0.7)'; g.lineWidth = 0.03 * S;
  g.beginPath(); g.moveTo(...P(-0.5, 0.3)); g.quadraticCurveTo(...P(0, angry ? 0.18 : 0.26), ...P(0.5, 0.3)); g.stroke();
  if (spec.style === 'toon') {
    drawToonMaskEyes(g, s, ink, spec.eyeGlow);
  } else {
  // eye slits (glow added in 3D)
  g.fillStyle = ink;
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.moveTo(...P(sx * 0.1, angry ? 0.12 : 0.16));
    g.lineTo(...P(sx * 0.46, 0.2));
    g.lineTo(...P(sx * 0.44, 0.1));
    g.lineTo(...P(sx * 0.12, 0.07));
    g.closePath(); g.fill();
  }
  }
  // nose ridge
  g.strokeStyle = 'rgba(30,34,40,0.45)'; g.lineWidth = 0.02 * S;
  g.beginPath(); g.moveTo(...P(-0.07, 0.02)); g.lineTo(...P(-0.09, -0.16)); g.lineTo(...P(0.09, -0.16)); g.lineTo(...P(0.07, 0.02)); g.stroke();
  // mouth grille
  g.fillStyle = ink;
  for (let i = 0; i < 5; i++) {
    const x = -0.16 + i * 0.08;
    const [a, b] = P(x - 0.018, -0.27); const [c, d] = P(x + 0.018, -0.42);
    g.fillRect(a, b, c - a, d - b);
  }
  // cheek plates + rivets
  g.strokeStyle = 'rgba(30,34,40,0.4)'; g.lineWidth = 0.014 * S;
  for (const sx of [-1, 1]) {
    g.beginPath(); g.moveTo(...P(sx * 0.3, -0.05)); g.lineTo(...P(sx * 0.28, -0.5)); g.stroke();
    for (const [x, y] of [[0.5, 0.42], [0.55, -0.1], [0.42, -0.5]]) {
      g.fillStyle = 'rgba(60,66,74,0.9)';
      g.beginPath(); g.arc(...P(sx * x, y), 0.022 * S, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.beginPath(); g.arc(...P(sx * x - 0.006, y + 0.006), 0.008 * S, 0, Math.PI * 2); g.fill();
    }
  }
  void cx0;
}

// ---------------------------------------------------------------------------
// Storybook-toon face: big white eyes with small pupils, heavy brows, a thin
// expressive mouth. Coordinates are radians on the head like the rest.
const BROW = {
  neutral: [0, 0], happy: [0.04, 0.02], laugh: [0.05, 0.03], sad: [0.1, 0.03], angry: [-0.12, -0.03], surprised: [0.02, 0.1],
  scared: [0.12, 0.08], smug: [-0.04, -0.01], confused: [0.06, 0.03], determined: [-0.08, -0.02], sleepy: [0, -0.03], love: [0.04, 0.03], cry: [0.12, 0.03], dizzy: [0, 0.04],
};
export function drawToonFace(g, spec, s) {
  const skin = spec.skin || '#f0c49c';
  g.fillStyle = skin; g.fillRect(0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ink = '#1d1712';
  const expr = s.expr || 'neutral';
  const blink = Math.max(s.blink || 0, expr === 'sleepy' ? 0.5 : 0);
  // soft cheek shading under the eyes
  g.fillStyle = 'rgba(160,80,60,0.10)';
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(...P(sx * 0.36, -0.22), 0.1 * S, 0.05 * S, 0, 0, Math.PI * 2); g.fill(); }
  if (spec.scar) drawScar(g, spec.scar === 'heavy');
  const ex = 0.23, ey = 0.02, rx = 0.2, ry = 0.23;
  const lidTop = { angry: 0.45, determined: 0.35, smug: 0.5, sleepy: 0.55, sad: 0.25, neutral: spec.eyeStyle === 'sleepy' ? 0.3 : 0.12 }[expr] ?? 0.08;
  for (const sx of [-1, 1]) {
    const [cx, cy] = P(sx * ex, ey);
    const RX = rx * S, RY = ry * S;
    g.save();
    g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill();
    g.clip();
    // pupil
    const small = expr === 'scared' || expr === 'surprised';
    const pr = (small ? 0.04 : 0.052) * S;
    const lx = (s.lookX || 0) * 0.05 * S - sx * 0.012 * S, ly = -(s.lookY || 0) * 0.05 * S;
    g.fillStyle = spec.iris || '#3a2414';
    if (!small) { g.beginPath(); g.arc(cx + lx, cy + ly + 0.01 * S, pr * 1.55, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = ink; g.beginPath(); g.arc(cx + lx, cy + ly + 0.01 * S, pr, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + lx - pr * 0.4, cy + ly - pr * 0.3, pr * 0.35, 0, Math.PI * 2); g.fill();
    // eyelid (skin) from the top; angry/sad tilt it
    const lid = Math.min(1, lidTop + blink * (1 - lidTop));
    const tilt = expr === 'angry' || expr === 'determined' ? -0.4 : expr === 'sad' || expr === 'cry' ? 0.4 : 0;
    const yIn = cy - RY + lid * 2 * RY + tilt * RY * 0.6, yOut = cy - RY + lid * 2 * RY - tilt * RY * 0.6;
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(cx - RX * 1.2, cy - RY * 1.3); g.lineTo(cx + RX * 1.2, cy - RY * 1.3);
    g.lineTo(cx + RX * 1.2, sx > 0 ? yOut : yIn); g.lineTo(cx - RX * 1.2, sx > 0 ? yIn : yOut);
    g.closePath(); g.fill();
    if (lid > 0.05) { g.strokeStyle = ink; g.lineWidth = 0.022 * S; g.beginPath(); g.moveTo(cx - RX * 1.2, sx > 0 ? yIn : yOut); g.lineTo(cx + RX * 1.2, sx > 0 ? yOut : yIn); g.stroke(); }
    g.restore();
    g.strokeStyle = ink; g.lineWidth = 0.016 * S;
    g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 0, Math.PI * 2); g.stroke();
    // lower lid crease for tired / determined characters
    if (spec.eyeStyle === 'sleepy' || spec.eyeStyle === 'tired') { g.lineWidth = 0.01 * S; g.beginPath(); g.ellipse(cx, cy + RY * 0.9, RX * 0.7, RY * 0.25, 0, 0.2, Math.PI - 0.2); g.stroke(); }
  }
  // brows: thick dark strokes
  const [tilt, lift] = BROW[expr] || BROW.neutral;
  g.strokeStyle = spec.browColor || spec.hair || ink;
  g.lineWidth = (spec.brows === 'thin' ? 0.03 : spec.brows === 'bushy' ? 0.06 : 0.045) * S;
  for (const sx of [-1, 1]) {
    const l2 = lift + (expr === 'confused' ? sx * 0.05 : 0);
    const inner = P(sx * 0.08, 0.33 + l2 + tilt), outer = P(sx * 0.4, 0.33 + l2 - tilt * 0.4);
    const mid = P(sx * 0.24, 0.37 + l2 + tilt * 0.3);
    g.beginPath(); g.moveTo(...inner); g.quadraticCurveTo(...mid, ...outer); g.stroke();
  }
  // nose hint
  g.strokeStyle = 'rgba(120,60,40,0.45)'; g.lineWidth = 0.014 * S;
  g.beginPath(); g.moveTo(...P(-0.035, -0.2)); g.quadraticCurveTo(...P(0, -0.235), ...P(0.035, -0.2)); g.stroke();
  // mouth
  const open = Math.min(1, Math.max(0, s.mouth || 0));
  const [mx, my] = P(0, -0.34);
  const w = 0.15 * S;
  g.strokeStyle = ink; g.lineWidth = 0.024 * S;
  const curve = { happy: 0.6, laugh: 0.8, love: 0.6, smug: 0.3, sad: -0.5, cry: -0.6, angry: -0.35, scared: -0.2, determined: -0.1, confused: 0.05 }[expr] ?? 0;
  if (open > 0.08 || expr === 'laugh' || expr === 'surprised' || expr === 'scared') {
    const oh = w * (0.25 + open * 0.55 + (expr === 'surprised' ? 0.3 : 0));
    g.fillStyle = '#3b1416';
    g.beginPath();
    if (expr === 'surprised') g.ellipse(mx, my, w * 0.4, oh, 0, 0, Math.PI * 2);
    else { g.moveTo(mx - w, my - curve * w * 0.2); g.quadraticCurveTo(mx, my + oh * 2 * (curve >= 0 ? 1 : 0.5), mx + w, my - curve * w * 0.2); g.quadraticCurveTo(mx, my - oh * 0.3 - (curve < 0 ? oh : 0), mx - w, my - curve * w * 0.2); }
    g.closePath(); g.fill(); g.stroke();
  } else {
    const sideX = expr === 'smug' ? 0.25 : 0;
    g.beginPath();
    g.moveTo(mx - w, my - curve * w * 0.45 + sideX * w * 0.4);
    g.quadraticCurveTo(mx, my + curve * w * 0.55, mx + w, my - curve * w * 0.45 - sideX * w * 0.4);
    g.stroke();
  }
  if (expr === 'cry' || expr === 'sad') {
    g.fillStyle = 'rgba(90,170,255,0.9)';
    g.beginPath(); g.ellipse(...P(0.27, -0.12), 0.025 * S, 0.045 * S, 0, 0, Math.PI * 2); g.fill();
  }
}

function drawToonMaskEyes(g, s, ink, glow) {
  const expr = s.expr || 'neutral';
  const angry = expr === 'angry' || expr === 'determined';
  for (const sx of [-1, 1]) {
    const [cx, cy] = P(sx * 0.21, 0.1);
    // dark socket
    g.fillStyle = ink;
    g.beginPath();
    g.moveTo(...P(sx * 0.05, angry ? 0.13 : 0.17)); g.lineTo(...P(sx * 0.38, 0.19)); g.lineTo(...P(sx * 0.36, 0.03)); g.lineTo(...P(sx * 0.07, 0.03));
    g.closePath(); g.fill();
    // eye inside
    const lid = Math.min(1, (angry ? 0.35 : 0.15) + (s.blink || 0));
    g.save();
    g.beginPath(); g.ellipse(cx, cy, 0.12 * S, 0.055 * S * (1 - lid * 0.8), 0, 0, Math.PI * 2);
    if (glow) { // glowing eyes, no pupils
      g.shadowColor = glow; g.shadowBlur = 0.06 * S; g.fillStyle = glow; g.fill();
      g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(cx, cy, 0.05 * S, 0.02 * S, 0, 0, Math.PI * 2); g.fill();
      g.restore(); continue;
    }
    g.fillStyle = '#ffffff'; g.fill(); g.clip();
    g.fillStyle = ink; g.beginPath(); g.arc(cx - sx * 0.01 * S, cy, 0.03 * S, 0, Math.PI * 2); g.fill();
    g.restore();
  }
}
