// "The Cosmic Portal: Rise of the Dark Guardian", Chapter 1: The Mysterious
// Discovery (clips 1-15 of the 120-clip plan, ~8 s each, 16:9, no captions).
//   node render/cli.js --demo --demo-name cosmic1 --res 1080p --out output/cosmic-ch1.mp4

const C = (type, target, from, to, at = 0, end = 1, extra = {}) => ({ type, target, from, to, at, end, scale: false, ...extra });

const LAB_CAST_SCI = [
  { id: 'cSci', at: [-6.2, -0.6], face: 30 },
  { id: 'cSci2', at: [6.0, -0.4], face: -40 },
  { id: 'cSci3', at: [-7.2, 3.4], face: 120 },
];
const CHAMBER = [0, 3.2, -4.5];

export const COSMIC_CH1 = {
  title: 'The Cosmic Portal - Chapter 1: The Mysterious Discovery',
  seed: 101,
  aspect: '16:9',
  theme: 'storybook',
  mood: 'epic',
  narratorVoice: 'ryan',
  captionStyle: 'none',
  camFill: true,
  landscapeFraming: 1,
  musicVolume: 0.2,
  scenes: [
    // ---- Clip 1: the universe -------------------------------------------
    {
      environment: 'space', envOptions: { earth: false }, lighting: 'day', music: 'suspense', ambience: 'space', cast: [],
      beats: [{
        minDuration: 8,
        line: { speaker: 'narrator', text: 'Beyond the stars, something ancient was waiting to awaken.' },
        camera: [C('wide', [-40, 10, -260], { angle: -12, dist: 340, height: 30, lookY: 0, fov: 52 }, { angle: 8, dist: 170, height: 6, lookY: 0, fov: 48 })],
        sfx: [{ name: 'hum', when: 0.05, gain: 0.5 }, { name: 'sting', when: 0.62, gain: 0.5 }],
      }],
    },
    // ---- Clip 2: the strange signal --------------------------------------
    {
      environment: 'space', transition: 'fade', ambience: 'space', cast: [],
      props: [
        { id: 'wave', type: 'energyWave', at: [0, -40], r: 10, startScale: 0.0 },
        { id: 'sat1', type: 'satellite', at: [11, -27], h: 5, scale: 0.7 },
        { id: 'sat2', type: 'satellite', at: [-12, -29], h: -3, scale: 0.6 },
      ],
      beats: [{
        minDuration: 8,
        line: { speaker: 'cRadio', text: 'Warning. Unknown cosmic signal detected.' },
        camera: [
          C('wide', [0, 0, -40], { angle: 20, dist: 70, height: 10, lookY: 0, fov: 45 }, { angle: 6, dist: 34, height: 4, lookY: 0, fov: 45 }, 0, 0.6),
          C('closeup', [11, 5, -27], { angle: -30, dist: 6, height: 1, lookY: 0, fov: 42 }, { angle: -15, dist: 4.5, height: 0.6, lookY: 0, fov: 42 }, 0.6, 1),
        ],
        propAnims: [{ prop: 'wave', when: 0.12, dur: 3.5, grow: 1.5, linear: true, sfx: 'portal' }, { prop: 'wave', when: 0.58, dur: 0.01, hide: true }],
        sfx: [{ name: 'alarm', when: 0.62, gain: 0.35 }, { name: 'beep', when: 0.3, gain: 0.4 }],
      }],
    },
    // ---- Clip 3: the peaceful family -------------------------------------
    {
      environment: 'home', transition: 'flash', music: 'calm', ambience: 'birds',
      cast: [
        { id: 'cArin', at: [-2.3, -1.9], face: 15 },
        { id: 'cLeo', at: [-0.75, -1.75], face: 0 },
        { id: 'cZoe', at: [0.65, -1.7], face: 0 },
        { id: 'cMaya', at: [2.2, -1.9], face: -15 },
      ],
      props: [{ id: 'cake', type: 'pancakes', at: [0.6, -0.55], h: 0.87, n: 4 }],
      beats: [
        {
          minDuration: 4.2,
          camera: [C('wide', ['cLeo', 'cZoe'], { angle: -8, dist: 9, height: 1.6, lookY: 0.4, fov: 46 }, { angle: 4, dist: 7.6, height: 1.2, lookY: 0.3, fov: 46 })],
          actions: [
            { char: 'cArin', action: 'talk', at: 0, end: 1, expr: 'happy', face: 'cMaya' },
            { char: 'cMaya', action: 'laugh', at: 0, end: 1, expr: 'happy', face: 'cArin' },
            { char: 'cZoe', action: 'idle', at: 0, end: 0.5, expr: 'happy', face: 'front' },
            { char: 'cLeo', action: 'sneak', at: 0, end: 0.45, expr: 'smug', face: 'cZoe' },
            { char: 'cLeo', action: 'cheer', at: 0.6, end: 1, expr: 'happy', face: 'front' },
            { char: 'cZoe', action: 'scared', at: 0.62, end: 1, expr: 'surprised', face: 'cLeo' },
          ],
          propAnims: [{ prop: 'cake', when: 0.42, dur: 0.6, move: [-0.65, 0.1, -0.55], sfx: 'whoosh' }],
          emotes: [{ char: 'cZoe', icon: '!', when: 0.66, dur: 1.2 }],
        },
        {
          minDuration: 3.6,
          line: { speaker: 'cZoe', text: "Mom! He's doing it again!" },
          camera: [C('closeup', 'cZoe', { angle: 10, dist: 3.2, height: 0.25, lookY: 0.05, fov: 40 }, { angle: 4, dist: 2.7, height: 0.2, lookY: 0.05, fov: 40 }, 0, 0.62),
            C('medium', ['cLeo', 'cZoe', 'cMaya'], { angle: 6, dist: 6.4, height: 0.8, lookY: 0.3, fov: 46 }, { angle: 0, dist: 6.0, height: 0.7, lookY: 0.3, fov: 46 }, 0.62, 1)],
          actions: [
            { char: 'cZoe', action: 'angry', at: 0, end: 1, expr: 'angry', face: 'front' },
            { char: 'cLeo', action: 'laugh', at: 0, end: 1, expr: 'happy', face: 'cZoe' },
            { char: 'cMaya', action: 'facepalm', at: 0.6, end: 1, expr: 'smug', face: 'cLeo' },
            { char: 'cArin', action: 'laugh', at: 0.5, end: 1, expr: 'happy', face: 'cLeo' },
          ],
          emotes: [{ char: 'cZoe', icon: '!?', when: 0.1, dur: 1.2 }],
        },
      ],
    },
    // ---- Clip 4: the scientist's emergency message ----------------------
    {
      environment: 'home', transition: 'cut', music: 'tense', ambience: 'birds',
      cast: [
        { id: 'cArin', at: [-2.3, -1.9], face: 15 },
        { id: 'cMaya', at: [2.2, -1.9], face: -15 },
        { id: 'cLeo', at: [-0.75, -1.75], face: 0 },
        { id: 'cZoe', at: [0.65, -1.7], face: 0 },
      ],
      props: [{ id: 'holo', type: 'wristHolo', at: [-2.0, -1.35], h: 1.2, ry: 0.3, startScale: 0 }, { id: 'cake', type: 'pancakes', at: [-0.65, -0.55], h: 0.97, n: 4 }],
      beats: [
        {
          minDuration: 3.2,
          camera: [C('closeup', 'cArin', { angle: 20, dist: 3.4, height: 0.2, lookY: -0.15, fov: 42 }, { angle: 14, dist: 2.9, height: 0.15, lookY: -0.12, fov: 42 })],
          actions: [{ char: 'cArin', action: 'idle', at: 0, end: 0.3, expr: 'happy' }, { char: 'cArin', action: 'think', at: 0.3, end: 1, expr: 'surprised', face: 25 }],
          propAnims: [{ prop: 'holo', when: 0.25, dur: 0.5, grow: 1, bounce: true, sfx: 'beep' }],
          emotes: [{ char: 'cArin', icon: '!', when: 0.4, dur: 1.1 }],
        },
        {
          minDuration: 4.6,
          line: { speaker: 'cArin', text: 'Maya... we have a serious problem.' },
          camera: [C('medium', ['cArin', 'cMaya'], { angle: -12, dist: 7.4, height: 0.8, lookY: 0.3, fov: 46 }, { angle: -4, dist: 6.4, height: 0.6, lookY: 0.3, fov: 46 }, 0, 0.55),
            C('closeup', 'cMaya', { angle: -10, dist: 3.2, height: 0.2, lookY: 0.05, fov: 40 }, { angle: -6, dist: 2.8, height: 0.15, lookY: 0.05, fov: 40 }, 0.55, 1)],
          actions: [
            { char: 'cArin', action: 'talk', at: 0, end: 1, expr: 'determined', face: 'cMaya' },
            { char: 'cMaya', action: 'idle', at: 0, end: 0.5, expr: 'surprised', face: 'cArin' },
            { char: 'cMaya', action: 'idle', at: 0.5, end: 1, expr: 'determined', face: 'cArin' },
            { char: 'cLeo', action: 'shrug', at: 0.2, end: 1, expr: 'surprised', face: 'cArin' },
            { char: 'cZoe', action: 'idle', at: 0, end: 1, expr: 'sad', face: 'cArin' },
          ],
          sfx: [{ name: 'heartbeat', when: 0.6, gain: 0.4 }],
        },
      ],
    },
    // ---- Clip 5: the underground laboratory -----------------------------
    {
      environment: 'hightechLab', transition: 'wipe', music: 'adventure', ambience: 'lab',
      cast: [{ id: 'cArin', at: [5.5, 6.5], face: -150 }, ...LAB_CAST_SCI],
      props: [{ id: 'core', type: 'goldSphere', at: [0, -4.5], startScale: 0 }],
      beats: [{
        minDuration: 8,
        camera: [
          C('establish', [0, 2, -3], { angle: -25, dist: 22, height: 9, lookY: 0, fov: 52 }, { angle: -8, dist: 15, height: 4, lookY: 0, fov: 52 }, 0, 0.55),
          C('track', 'cArin', { angle: 60, dist: 6.5, height: 0.6, lookY: 0.3, fov: 50 }, { angle: 35, dist: 6, height: 0.5, lookY: 0.3, fov: 50 }, 0.55, 1),
        ],
        actions: [
          { char: 'cSci', action: 'run', move: [-1.5, 2.5], at: 0, end: 0.4, expr: 'surprised' },
          { char: 'cSci', action: 'point', at: 0.42, end: 1, expr: 'surprised', face: 'cArin' },
          { char: 'cSci2', action: 'walk', move: [3.2, -2.2], at: 0, end: 0.5, expr: 'neutral' },
          { char: 'cSci2', action: 'think', at: 0.5, end: 1, expr: 'determined', face: 150 },
          { char: 'cSci3', action: 'run', move: [-4.2, -0.6], at: 0.05, end: 0.6, expr: 'surprised' },
          { char: 'cSci3', action: 'idle', at: 0.6, end: 1, expr: 'neutral', face: 'cArin' },
          { char: 'cArin', action: 'run', move: [1.2, 1.4], at: 0.1, end: 0.75, expr: 'determined' },
          { char: 'cArin', action: 'idle', at: 0.75, end: 1, expr: 'determined', face: 180 },
        ],
      }],
    },
    // ---- Clip 6: the discovery ------------------------------------------
    {
      environment: 'hightechLab', transition: 'cut', music: 'suspense', ambience: 'lab',
      cast: [{ id: 'cArin', at: [-1.4, 1.2], face: 170 }, { id: 'cMaya', at: [1.5, 1.4], face: -165 }, ...LAB_CAST_SCI],
      props: [{ id: 'core', type: 'goldSphere', at: [0, -4.5], startScale: 0 }],
      beats: [
        {
          minDuration: 3.4,
          camera: [C('wide', CHAMBER, { angle: 8, dist: 11, height: 0.2, lookY: -0.3, fov: 50 }, { angle: 2, dist: 9, height: 0.4, lookY: -0.2, fov: 48 })],
          actions: [{ char: 'cArin', action: 'idle', at: 0, end: 1, expr: 'surprised' }, { char: 'cMaya', action: 'idle', at: 0, end: 1, expr: 'surprised' }],
          propAnims: [{ prop: 'core', when: 0.2, dur: 1.4, grow: 1, bounce: true, sfx: 'hum' }],
          fx: [{ type: 'goldEnergy', at: [0, 3.2, -4.5], when: 0.35, scale: 1.4 }, { type: 'sparkle', at: [0, 3.2, -4.5], when: 0.5 }],
        },
        {
          minDuration: 4.6,
          line: { speaker: 'cMaya', text: "Arin, this energy doesn't belong to our universe." },
          camera: [C('closeup', 'cMaya', { angle: -140, dist: 3.4, height: 0.25, lookY: 0.05, fov: 42 }, { angle: -132, dist: 2.9, height: 0.2, lookY: 0.05, fov: 42 })],
          actions: [
            { char: 'cMaya', action: 'talk', at: 0, end: 1, expr: 'surprised', face: -120 },
            { char: 'cArin', action: 'think', at: 0, end: 1, expr: 'determined', face: 175 },
          ],
          fx: [{ type: 'goldEnergy', at: [0, 3.2, -4.5], when: 0.1 }],
        },
      ],
    },
    // ---- Clip 7: the warning --------------------------------------------
    {
      environment: 'hightechLab', transition: 'cut', music: 'tense', ambience: 'lab',
      cast: [{ id: 'cArin', at: [-1.4, 1.2], face: 170 }, { id: 'cMaya', at: [1.5, 1.4], face: -165 }, ...LAB_CAST_SCI],
      props: [{ id: 'core', type: 'goldSphere', at: [0, -4.5] }, { id: 'warn', type: 'warnScreen', at: [4.2, -1.4], h: 2.8, w: 3.6, ry: -0.5, startScale: 0 }],
      beats: [
        {
          minDuration: 3.2,
          camera: [C('closeup', [4.2, 2.8, -1.4], { angle: -40, dist: 6, height: 0.2, lookY: 0, fov: 44 }, { angle: -30, dist: 4.4, height: 0.1, lookY: 0, fov: 44 })],
          propAnims: [{ prop: 'warn', when: 0.05, dur: 0.4, grow: 1, bounce: true, sfx: 'alarm' }],
          sfx: [{ name: 'alarm', when: 0.55, gain: 0.5 }],
          actions: [{ char: 'cSci2', action: 'scared', at: 0.2, end: 1, expr: 'scared' }],
        },
        {
          minDuration: 4.6,
          line: { speaker: 'cArin', text: 'Shut down the reactor. Right now!' },
          camera: [C('faceClose', 'cArin', { angle: -95, dist: 2.6, height: 0.1, lookY: 0, fov: 44 }, { angle: -100, dist: 2.2, height: 0.05, lookY: 0, fov: 44 }, 0, 0.5),
            C('medium', ['cArin', 'cSci'], { angle: 70, dist: 8, height: 0.8, lookY: 0.3, fov: 48 }, { angle: 60, dist: 7.4, height: 0.7, lookY: 0.3, fov: 48 }, 0.5, 1)],
          actions: [
            { char: 'cArin', action: 'point', at: 0, end: 1, expr: 'angry', face: 'cSci' },
            { char: 'cSci', action: 'run', move: [-6.6, -2.4], at: 0.5, end: 1, expr: 'scared' },
            { char: 'cMaya', action: 'scared', at: 0.2, end: 1, expr: 'scared' },
          ],
          sfx: [{ name: 'alarm', when: 0.1, gain: 0.35 }, { name: 'alarm', when: 0.55, gain: 0.35 }],
        },
      ],
    },
    // ---- Clip 8: the explosion ------------------------------------------
    {
      environment: 'hightechLab', transition: 'cut', music: 'tense', ambience: 'lab', lighting: 'day',
      cast: [{ id: 'cArin', at: [-1.4, 1.2], face: 170 }, { id: 'cMaya', at: [1.5, 1.4], face: -165 }, { id: 'cSci', at: [-6.6, -2.4], face: 60 }, { id: 'cSci2', at: [6.0, -0.4], face: -40 }, { id: 'cSci3', at: [-3.2, 2.8], face: 120 }],
      props: [
        { id: 'core', type: 'goldSphere', at: [0, -4.5] },
        { id: 'ch1', type: 'chair', at: [-3.5, -1.2], ry: 0.6 }, { id: 'ch2', type: 'chair', at: [3.4, -1.6], ry: -0.4 }, { id: 'ch3', type: 'chair', at: [-5, 1.6], ry: 1.2 },
      ],
      beats: [{
        minDuration: 8,
        camera: [
          C('wide', CHAMBER, { angle: -14, dist: 13, height: 1.2, lookY: -0.8, fov: 54 }, { angle: 10, dist: 11.5, height: 1.4, lookY: -0.8, fov: 54 }, 0, 0.6, { shake: 0.6 }),
          C('medium', ['cArin', 'cMaya'], { angle: 20, dist: 6, height: 0.5, lookY: 0.3, fov: 50 }, { angle: 30, dist: 7, height: 0.8, lookY: 0.4, fov: 52 }, 0.6, 1),
        ],
        actions: [
          { char: 'cArin', action: 'scared', at: 0, end: 0.55, expr: 'scared' },
          { char: 'cArin', action: 'fall', at: 0.55, end: 0.8, expr: 'dizzy' },
          { char: 'cArin', action: 'idle', at: 0.8, end: 1, expr: 'determined', face: 'cMaya' },
          { char: 'cMaya', action: 'scared', at: 0, end: 0.55, expr: 'scared' },
          { char: 'cMaya', action: 'fall', at: 0.55, end: 1, expr: 'dizzy' },
          { char: 'cSci2', action: 'run', move: [8.5, 5], at: 0.15, end: 0.7, expr: 'scared' },
          { char: 'cSci3', action: 'run', move: [-8, 6], at: 0.1, end: 0.6, expr: 'scared' },
          { char: 'cSci', action: 'scared', at: 0, end: 1, expr: 'scared' },
        ],
        fx: [
          { type: 'electric', at: [0, 3.2, -4.5], when: 0.05, scale: 1.4 }, { type: 'electric', at: [-1.5, 4.2, -4.5], when: 0.15, scale: 1.4 },
          { type: 'electric', at: [1.5, 2.2, -4.5], when: 0.25, scale: 1.4 }, { type: 'electric', at: [0, 3.2, -4.5], when: 0.35, scale: 1.8 },
          { type: 'blueEnergy', at: [0, 3.2, -4.5], when: 0.2, scale: 1.6 },
          { type: 'burst', at: [0, 3.2, -4.5], when: 0.5, scale: 2.2, shake: 1.8 },
          { type: 'impact', at: [0, 3.2, -4.5], when: 0.5, scale: 2, shake: 1.6 },
          { type: 'blueEnergy', at: [0, 3.2, -4.5], when: 0.55, scale: 2.4 }, { type: 'sparkle', at: [0, 2.5, -3], when: 0.6, scale: 2 },
          { type: 'electric', at: [2, 2, -2], when: 0.65, scale: 1.2 },
        ],
        propAnims: [{ prop: 'ch1', when: 0.5, dur: 0.9, move: [-6.5, 0, 1.5] }, { prop: 'ch2', when: 0.5, dur: 0.9, move: [6.5, 0, 0.5] }, { prop: 'ch3', when: 0.52, dur: 0.9, move: [-8, 0, 4] }],
        sfx: [{ name: 'zap', when: 0.05, gain: 0.8 }, { name: 'zap', when: 0.2, gain: 0.8 }, { name: 'zap', when: 0.35, gain: 0.9 }, { name: 'boom', when: 0.5, gain: 1 }, { name: 'zap', when: 0.66, gain: 0.6 }],
      }],
    },
    // ---- Clip 9: a mysterious visitor -----------------------------------
    {
      environment: 'vexCastle', transition: 'fade', music: 'suspense', ambience: 'wind', lightning: true, lightningStart: 2.5,
      cast: [{ id: 'cVex', at: [2.3, -3.4], face: -25 }],
      props: [{ id: 'earth', type: 'holoEarth', at: [0.4, -0.9], r: 1.4, color: '#6dff8f' }],
      beats: [{
        minDuration: 8,
        line: { speaker: 'cVex', text: 'So... they finally found the core.' },
        camera: [
          C('dollyIn', [1.3, 2.4, -2.0], { angle: -10, dist: 16, height: 1.5, lookY: 0.2, fov: 50 }, { angle: -4, dist: 9, height: 0.3, lookY: 0.2, fov: 48 }, 0, 0.5),
          C('lowAngle', 'cVex', { angle: -5, dist: 4.4, height: -0.9, lookY: 0.3, fov: 46 }, { angle: -15, dist: 3.8, height: -0.8, lookY: 0.25, fov: 46 }, 0.5, 1),
        ],
        actions: [{ char: 'cVex', action: 'idle', at: 0, end: 0.5, expr: 'neutral' }, { char: 'cVex', action: 'talk', at: 0.5, end: 1, expr: 'angry' }],
        sfx: [{ name: 'sting', when: 0.5, gain: 0.7 }],
      }],
    },
    // ---- Clip 10: the villain's plan ------------------------------------
    {
      environment: 'vexCastle', transition: 'cut', music: 'suspense', ambience: 'wind', lightning: true, lightningStart: 1.2,
      cast: [{ id: 'cVex', at: [2.3, -3.4], face: -25 }],
      props: [
        { id: 'earth', type: 'holoEarth', at: [0.4, -0.9], r: 1.4, color: '#6dff8f' },
        { id: 'map', type: 'holoEarth', at: [0.4, -0.9], r: 1.7, color: '#6dff8f', portals: true, startScale: 0 },
      ],
      beats: [{
        minDuration: 8,
        line: { speaker: 'cVex', text: 'Soon, every world will belong to me.' },
        camera: [
          C('medium', [1.4, 1.6, -2.2], { angle: -25, dist: 8.5, height: 0.8, lookY: 0.4, fov: 48 }, { angle: -12, dist: 7.6, height: 0.9, lookY: 0.5, fov: 48 }, 0, 0.55),
          C('closeup', [1.2, 2.8, -1.8], { angle: -10, dist: 7, height: 0.3, lookY: 0, fov: 46 }, { angle: 8, dist: 6.2, height: 0.2, lookY: 0, fov: 46 }, 0.55, 1),
        ],
        actions: [{ char: 'cVex', action: 'cast', at: 0.1, end: 1, expr: 'angry' }],
        propAnims: [{ prop: 'earth', when: 0.2, dur: 0.4, grow: 0 }, { prop: 'map', when: 0.22, dur: 0.8, grow: 1, bounce: true, sfx: 'magic' }],
        fx: [{ type: 'greenEnergy', at: 'cVex', height: 'hand', when: 0.15 }, { type: 'greenEnergy', at: [0.4, 3.3, -0.9], when: 0.25, scale: 1.3 }],
      }],
    },
    // ---- Clip 11: back to the lab ---------------------------------------
    {
      environment: 'hightechLab', transition: 'wipe', music: 'suspense', ambience: 'lab',
      cast: [{ id: 'cArin', at: [-0.8, -0.6], face: 175 }, { id: 'cMaya', at: [4.5, 2.6], face: -120 }],
      props: [{ id: 'core', type: 'goldSphere', at: [0, -4.5] }, { id: 'ch2', type: 'chair', at: [3.6, -2.0], ry: -0.4, rx: 1.4 }],
      beats: [{
        minDuration: 8,
        line: { speaker: 'cMaya', text: 'Someone is trying to communicate with us.' },
        camera: [
          C('medium', [-0.4, 1.6, -2.4], { angle: -60, dist: 7, height: 0.6, lookY: 0.4, fov: 46 }, { angle: -45, dist: 6.2, height: 0.5, lookY: 0.5, fov: 46 }, 0, 0.45),
          C('medium', ['cArin', 'cMaya'], { angle: 40, dist: 7, height: 0.7, lookY: 0.3, fov: 48 }, { angle: 30, dist: 6.2, height: 0.6, lookY: 0.3, fov: 48 }, 0.45, 1),
        ],
        actions: [
          { char: 'cArin', action: 'think', at: 0, end: 0.6, expr: 'determined' },
          { char: 'cArin', action: 'idle', at: 0.6, end: 1, expr: 'surprised', face: 'cMaya' },
          { char: 'cMaya', action: 'walk', move: [1.0, 0.2], at: 0, end: 0.45, expr: 'determined' },
          { char: 'cMaya', action: 'talk', at: 0.45, end: 1, expr: 'determined', face: 'cArin' },
        ],
        fx: [{ type: 'goldEnergy', at: [0, 3.2, -4.5], when: 0.05, scale: 1.6 }, { type: 'sparkle', at: [0, 3.2, -4.5], when: 0.25, scale: 1.8 }, { type: 'goldEnergy', at: [0, 3.2, -4.5], when: 0.5, scale: 1.6 }],
        emotes: [{ char: 'cArin', icon: '?', when: 0.1, dur: 1.4 }],
      }],
    },
    // ---- Clip 12: the portal opens --------------------------------------
    {
      environment: 'hightechLab', transition: 'cut', music: 'tense', ambience: 'lab',
      cast: [{ id: 'cArin', at: [-0.4, 3.8], face: 175 }, { id: 'cMaya', at: [2.0, 4.4], face: -160 }, { id: 'cSci', at: [-4.5, 3.2], face: 150 }, { id: 'cSci2', at: [4.5, 2.8], face: -150 }],
      props: [
        { id: 'core', type: 'goldSphere', at: [0, -4.5] },
        { id: 'portal', type: 'bigPortal', at: [0, -1.6], r: 2.4, color: '#ffc94a', edge: '#3a1a6a', startScale: 0 },
        { id: 'chA', type: 'chair', at: [-3.4, 1.6], ry: 0.5 }, { id: 'chB', type: 'chair', at: [3.2, 1.2], ry: -0.6 },
      ],
      beats: [
        {
          minDuration: 4,
          camera: [C('wide', [0, 2.6, -1.2], { angle: 0, dist: 14, height: 0.5, lookY: -0.6, fov: 54 }, { angle: 0, dist: 11, height: 0.3, lookY: -0.4, fov: 54 }, 0, 1, { shake: 0.5 })],
          propAnims: [
            { prop: 'core', when: 0.1, dur: 0.6, grow: 0 },
            { prop: 'portal', when: 0.12, dur: 1.2, grow: 1, bounce: true, sfx: 'portal' },
            { prop: 'chA', when: 0.45, dur: 2.2, move: [-0.6, 2.0, -1.7] }, { prop: 'chB', when: 0.5, dur: 2.0, move: [0.7, 2.8, -1.7] },
          ],
          fx: [
            { type: 'goldEnergy', at: [0, 2.8, -1.6], when: 0.15, scale: 2 },
            { type: 'papers', at: [-3, 1.5, 4.5], dir: [0.25, 0.1, -1], when: 0.4, scale: 1.4 }, { type: 'papers', at: [3, 1.2, 4.8], dir: [-0.25, 0.15, -1], when: 0.55, scale: 1.4 },
          ],
          actions: [
            { char: 'cArin', action: 'scared', at: 0.15, end: 1, expr: 'surprised' },
            { char: 'cMaya', action: 'scared', at: 0.15, end: 1, expr: 'scared' },
            { char: 'cSci', action: 'scared', at: 0.2, end: 1, expr: 'scared' },
            { char: 'cSci2', action: 'scared', at: 0.2, end: 1, expr: 'scared' },
          ],
        },
        {
          minDuration: 4,
          line: { speaker: 'cArin', text: 'Everybody, get back!' },
          camera: [C('closeup', 'cArin', { angle: 15, dist: 3.4, height: 0.3, lookY: 0.05, fov: 46 }, { angle: 8, dist: 2.9, height: 0.25, lookY: 0.05, fov: 46 }, 0, 0.5, { shake: 0.35 }),
            C('wide', [0, 1.5, 2.5], { angle: 20, dist: 12, height: 1.6, lookY: 0, fov: 54 }, { angle: 10, dist: 11, height: 1.4, lookY: 0, fov: 54 }, 0.5, 1)],
          actions: [
            { char: 'cArin', action: 'point', at: 0, end: 0.5, expr: 'angry', face: 0 },
            { char: 'cArin', action: 'run', move: [-1.6, 6.6], at: 0.5, end: 1, expr: 'scared' },
            { char: 'cMaya', action: 'run', move: [3.0, 7.0], at: 0.45, end: 1, expr: 'scared' },
            { char: 'cSci', action: 'run', move: [-7, 6.5], at: 0.4, end: 1, expr: 'scared' },
            { char: 'cSci2', action: 'run', move: [7.5, 6.5], at: 0.42, end: 1, expr: 'scared' },
          ],
          fx: [{ type: 'papers', at: [0, 1.5, 5], dir: [0, 0.15, -1], when: 0.1, scale: 1.4 }, { type: 'papers', at: [-2, 1, 3.5], dir: [0.3, 0.2, -1], when: 0.6, scale: 1.2 }],
          sfx: [{ name: 'whoosh', when: 0.2, gain: 0.6 }, { name: 'whoosh', when: 0.6, gain: 0.6 }],
        },
      ],
    },
    // ---- Clip 13: the mysterious voice ----------------------------------
    {
      environment: 'hightechLab', transition: 'cut', music: 'suspense', ambience: 'lab',
      cast: [{ id: 'cArin', at: [-1.6, 5.4], face: 175 }, { id: 'cMaya', at: [1.4, 5.8], face: -170 }],
      props: [
        { id: 'portal', type: 'bigPortal', at: [0, -1.6], r: 2.4, color: '#ffc94a', edge: '#3a1a6a' },
        { id: 'shadow', type: 'shadowFigure', at: [0, -1.45], h: 1.9, startScale: 0 },
      ],
      beats: [{
        minDuration: 8,
        line: { speaker: 'cVexEcho', text: 'The guardian... has awakened.' },
        camera: [
          C('dollyIn', [0, 2.8, -1.6], { angle: 0, dist: 12, height: 0.2, lookY: 0, fov: 48 }, { angle: 0, dist: 6.0, height: 0.1, lookY: 0, fov: 46 }, 0, 0.62),
          C('medium', ['cArin', 'cMaya'], { angle: 180, dist: 5.4, height: 0.6, lookY: 0.3, fov: 46 }, { angle: 172, dist: 4.8, height: 0.5, lookY: 0.3, fov: 46 }, 0.62, 1),
        ],
        propAnims: [{ prop: 'shadow', when: 0.08, dur: 1.4, grow: 1 }],
        actions: [{ char: 'cArin', action: 'scared', at: 0.62, end: 1, expr: 'scared' }, { char: 'cMaya', action: 'scared', at: 0.62, end: 1, expr: 'scared' }],
        sfx: [{ name: 'heartbeat', when: 0.05, gain: 0.5 }, { name: 'sting', when: 0.25, gain: 0.8 }],
      }],
    },
    // ---- Clip 14: Zoe's reaction ----------------------------------------
    {
      environment: 'home', transition: 'flash', music: 'suspense', ambience: 'birds',
      cast: [{ id: 'cZoe', at: [3.6, 0.6], face: -20 }, { id: 'cLeo', at: [6.2, -0.9], face: -60 }],
      beats: [{
        minDuration: 8,
        line: { speaker: 'cZoe', text: 'Why... why are my hands glowing?' },
        camera: [
          C('medium', 'cZoe', { angle: -20, dist: 5.4, height: 0.4, lookY: 0.2, fov: 46 }, { angle: -10, dist: 4.4, height: 0.3, lookY: 0.2, fov: 46 }, 0, 0.5),
          C('closeup', 'cZoe', { angle: -8, dist: 2.6, height: 0.15, lookY: -0.05, fov: 42 }, { angle: -4, dist: 2.2, height: 0.1, lookY: -0.05, fov: 42 }, 0.5, 1),
        ],
        actions: [
          { char: 'cZoe', action: 'idle', at: 0, end: 0.15, expr: 'happy' },
          { char: 'cZoe', action: 'cast', at: 0.15, end: 1, expr: 'scared', face: 'front' },
          { char: 'cLeo', action: 'sit', at: 0, end: 1, expr: 'happy' },
        ],
        fx: [
          { type: 'goldEnergy', at: 'cZoe', height: 0.85, when: 0.15, scale: 0.6 }, { type: 'sparkle', at: 'cZoe', height: 0.85, when: 0.3, scale: 0.6 },
          { type: 'goldEnergy', at: 'cZoe', height: 0.85, when: 0.45, scale: 0.6 }, { type: 'goldEnergy', at: 'cZoe', height: 0.85, when: 0.65, scale: 0.6 },
          { type: 'goldEnergy', at: 'cZoe', height: 0.85, when: 0.82, scale: 0.6 },
        ],
        sfx: [{ name: 'magic', when: 0.15, gain: 0.7 }, { name: 'hum', when: 0.4, gain: 0.5 }],
      }],
    },
    // ---- Clip 15: the cliffhanger ---------------------------------------
    {
      environment: 'hightechLab', transition: 'cut', music: 'suspense', ambience: 'lab',
      cast: [{ id: 'cArin', at: [-0.8, 4.6], face: 175 }],
      props: [
        { id: 'portalG', type: 'bigPortal', at: [0, -1.6], r: 2.4, color: '#ffc94a', edge: '#3a1a6a' },
        { id: 'portalV', type: 'bigPortal', at: [0, -1.58], r: 2.4, color: '#1fbf4a', edge: '#020a04', startScale: 0 },
        { id: 'hand', type: 'metalHand', at: [0, -2.2], h: 2.8, hidden: true },
      ],
      beats: [
        {
          minDuration: 4.6,
          camera: [C('wide', [0, 2.8, -1.6], { angle: 0, dist: 11, height: 0.3, lookY: -0.2, fov: 50 }, { angle: 0, dist: 7.5, height: 0.2, lookY: -0.2, fov: 48 })],
          propAnims: [
            { prop: 'portalV', when: 0.05, dur: 0.8, grow: 1, sfx: 'zap' },
            { prop: 'hand', when: 0.4, dur: 0.01, show: true },
            { prop: 'hand', when: 0.4, dur: 2.6, move: [0, 0, -0.5], linear: true, sfx: 'rumble' },
          ],
          fx: [{ type: 'greenEnergy', at: [0, 2.8, -1.4], when: 0.08, scale: 1.8 }, { type: 'electric', at: [0, 2.8, -1.4], when: 0.1, scale: 1.4 }, { type: 'greenEnergy', at: [0, 2.8, -0.8], when: 0.6 }],
          sfx: [{ name: 'sting', when: 0.42, gain: 0.8 }],
        },
        {
          minDuration: 4.4,
          line: { speaker: 'cArin', text: "No... it can't be him." },
          camera: [C('faceClose', 'cArin', { angle: 195, dist: 2.4, height: 0.08, lookY: 0, fov: 42 }, { angle: 188, dist: 1.9, height: 0.05, lookY: 0, fov: 42 })],
          actions: [{ char: 'cArin', action: 'scared', at: 0, end: 1, expr: 'scared' }],
          fx: [{ type: 'greenEnergy', at: [0, 2.8, -0.5], when: 0.1 }],
          sfx: [{ name: 'heartbeat', when: 0.1, gain: 0.6 }, { name: 'heartbeat', when: 0.45, gain: 0.6 }, { name: 'sting', when: 0.85, gain: 1 }],
        },
      ],
    },
  ],
};
