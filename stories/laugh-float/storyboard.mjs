// "In this town, every time you laugh, you float one inch off the ground."
// Original story in the blocky "In this town" format (see docs/STYLE-IN-THIS-TOWN.md).
// One beat per narration line (narration.json, line i -> beat i); long lines
// get 2-3 camera shots so the picture cuts roughly every 1.7 seconds.
//
// Coordinates: x right, z towards the camera's default side, third value of
// a cast position / move target is the floating height above the ground.

const STREET = { environment: 'suburb', envSeed: 21, envOptions: { heroHouse: true }, lighting: 'day', ambience: 'birds' };
const PARTY = { environment: 'suburb', envSeed: 21, envOptions: { party: true, noCars: true }, lighting: 'purpleNight' };
const ROOM = { environment: 'room', envSeed: 4, lighting: 'day' };

const sh = (type, target, at, end, from, to, extra = {}) => ({ type, target, at, end, ...(from ? { from } : {}), ...(to ? { to } : {}), ...extra });
const inch = (who, when, text = '+1 INCH') => ({ text, at: who, when, color: '#ffe14a', size: 1.0, dur: 1.0 });

export default {
  title: 'In This Town, Laughing Makes You Float',
  seed: 21,
  mood: 'playful',
  musicVolume: 0.26,
  musicDuck: 0.55,
  sfxVolume: 0.7,
  captionStyle: 'lime',
  characters: ['dex', 'mayorT', 'baker', 'gym', 'baby', 'mom', 'grandpa', 'ava', 'milo', 'statue'],
  scenes: [
    // 0-1 ── the rule ────────────────────────────────────────────────
    {
      ...STREET, cast: [{ id: 'dex', at: [0.6, 0.6], face: 0 }, { id: 'milo', at: [-1.6, -0.4], face: 20 }, { id: 'ava', at: [2.6, -1.2], face: -20 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'In this town, every time you laugh, you float one inch off the ground.' },
          camera: [
            sh('establish', [0, 1.5, -8], 0, 0.42, { angle: 8, dist: 30, height: 16, lookY: 0, fov: 50 }, { angle: 2, dist: 16, height: 5, lookY: 0.5, fov: 50 }, { scale: false }),
            sh('medium', 'milo', 0.42, 1, { angle: -12, dist: 5.2, height: 0.2, lookY: 0.2, fov: 45 }, { angle: -4, dist: 4.6, height: 0.4, lookY: 0.4, fov: 45 }),
          ],
          actions: [
            { char: 'milo', action: 'laugh', at: 0, end: 0.55, expr: 'laugh' },
            { char: 'milo', action: 'floatLaugh', move: [-1.6, -0.4, 0.6], at: 0.55, end: 1, expr: 'laugh' },
            { char: 'ava', action: 'laugh', at: 0, end: 1, expr: 'laugh' },
            { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan' },
          ],
          comic: [inch('milo', 0.6)],
        },
        {
          line: { speaker: 'dex', text: 'Ha. Ha. Ha.' },
          camera: [sh('faceClose', 'dex', 0, 1, { angle: 0, dist: 2.6, height: 0.05, lookY: 0, fov: 45 }, { angle: 0, dist: 2.2, height: 0.05, lookY: 0, fov: 45 })],
          actions: [{ char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan' }],
        },
      ],
    },
    // 2 ── the mayor ──────────────────────────────────────────────────
    {
      ...STREET, transition: 'cut', cast: [{ id: 'mayorT', at: [0, -3, 4.2], face: 10 }, { id: 'milo', at: [-2.5, 1.0], face: 160 }],
      beats: [{
        line: { speaker: 'narrator', text: "Our mayor laughs at his own jokes. He hasn't touched the ground since 2019." },
        camera: [
          sh('groundLow', 'mayorT', 0, 0.36, { angle: -10, dist: 7, height: -4.4, lookY: 0.6, fov: 60 }, { angle: -4, dist: 6.4, height: -4.4, lookY: 0.8, fov: 60 }),
          sh('medium', 'mayorT', 0.36, 0.62, { angle: 8, dist: 6.2, height: 0.4, lookY: -0.2, fov: 45 }, { angle: 2, dist: 5.6, height: 0.4, lookY: -0.2, fov: 45 }),
          sh('wide', 'mayorT', 0.62, 1, { angle: 25, dist: 13, height: 3.5, lookY: -1.5, fov: 50 }, { angle: 35, dist: 12, height: 3, lookY: -1.5, fov: 50 }),
        ],
        actions: [
          { char: 'mayorT', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [0.6, -3.4, 4.6], ease: 'linear' },
          { char: 'milo', action: 'point', at: 0.6, end: 1, expr: 'happy' },
        ],
        comic: [{ text: 'HA HA HA', at: 'mayorT', when: 0.66, color: '#ffffff', size: 0.9, dur: 0.9 }],
      }],
    },
    // 3 ── the baker at the second-floor window ──────────────────────
    {
      ...STREET, transition: 'cut', cast: [{ id: 'baker', at: [2.9, -15.4, 2.1], face: -30 }],
      beats: [{
        line: { speaker: 'narrator', text: 'The baker laughs so much, she delivers bread through second-floor windows.' },
        camera: [
          sh('lowAngle', [1.6, 3.6, -16], 0, 0.5, { angle: 12, dist: 11, height: -2.2, lookY: 0.4, fov: 52 }, { angle: 6, dist: 10, height: -2.0, lookY: 0.4, fov: 52 }, { scale: false }),
          sh('medium', 'baker', 0.5, 1, { angle: -20, dist: 4.2, height: 0.2, lookY: 0.2, fov: 45 }, { angle: -12, dist: 3.8, height: 0.2, lookY: 0.2, fov: 45 }),
        ],
        actions: [
          { char: 'baker', action: 'floatLaugh', at: 0, end: 0.45, expr: 'laugh' },
          { char: 'baker', action: 'point', at: 0.45, end: 1, expr: 'laugh', face: -60, prop: 'phone' },
        ],
      }],
    },
    // 4 ── the gym guy chained to the bench ──────────────────────────
    {
      ...STREET, transition: 'cut', props: [{ id: 'bench', type: 'bench', at: [0.4, -0.6], ry: 0.2 }],
      cast: [{ id: 'gym', at: [-0.4, 0.4, 0.9], face: 10 }],
      tethers: [{ a: 'gym', aPart: 'waist', b: [0.4, 0.7, -0.4], color: '#8d949c', r: 0.045 }],
      beats: [{
        line: { speaker: 'narrator', text: "The gym guy laughs while lifting, so he's chained to the bench." },
        camera: [
          sh('medium', 'gym', 0, 0.5, { angle: -15, dist: 6, height: 0.2, lookY: -0.2, fov: 46 }, { angle: -8, dist: 5.4, height: 0.2, lookY: -0.2, fov: 46 }),
          sh('closeup', 'gym', 0.5, 1, { angle: 20, dist: 3.2, height: 0.0, lookY: 0.0, fov: 42 }, { angle: 12, dist: 2.8, height: 0.0, lookY: 0.0, fov: 42 }),
        ],
        actions: [
          { char: 'gym', action: 'cheer', at: 0, end: 0.5, expr: 'laugh' },
          { char: 'gym', action: 'floatLaugh', at: 0.5, end: 1, expr: 'laugh', move: [-0.4, 0.4, 1.3] },
        ],
        sfx: [{ name: 'boing', when: 0.5 }],
      }],
    },
    // 5 ── the balloon baby ───────────────────────────────────────────
    {
      ...STREET, transition: 'cut',
      cast: [{ id: 'mom', at: [-3.5, -2.6], face: 90 }, { id: 'baby', at: [-4.6, -2.6, 2.2], face: 30 }],
      tethers: [{ a: 'mom', aPart: 'handR', b: 'baby', bPart: 'waist', color: '#ffffff', r: 0.018 }],
      beats: [{
        line: { speaker: 'narrator', text: 'Even the baby floats. His mom walks him like a balloon.' },
        camera: [
          sh('closeup', 'baby', 0, 0.45, { angle: 10, dist: 3.4, height: 0.2, lookY: 0.3, fov: 45 }, { angle: 0, dist: 3.0, height: 0.2, lookY: 0.3, fov: 45 }),
          sh('track', ['mom', 'baby'], 0.45, 1, { angle: 20, dist: 8, height: 0.8, lookY: 0.2, fov: 50 }, { angle: 10, dist: 8, height: 0.8, lookY: 0.2, fov: 50 }),
        ],
        actions: [
          { char: 'baby', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [-0.8, -2.6, 2.4], ease: 'linear', face: 15 },
          { char: 'mom', action: 'walk', at: 0, end: 1, expr: 'happy', move: [0.4, -2.6], ease: 'linear', face: 90 },
        ],
      }],
    },
    // 6-9 ── except me ─────────────────────────────────────────────────
    {
      ...STREET, transition: 'cut',
      cast: [{ id: 'dex', at: [0, 0.6], face: 0 }, { id: 'ava', at: [-6, -1, 3.0], face: 90 }, { id: 'milo', at: [-8, -0.2, 4.2], face: 90 }, { id: 'baker', at: [-10, -1.6, 5.4], face: 90 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'And me?' },
          camera: [sh('dollyIn', 'dex', 0, 1, { angle: 0, dist: 4.5, height: 0.1, lookY: 0, fov: 45 }, { angle: 0, dist: 2.6, height: 0.05, lookY: 0, fov: 45 })],
          actions: [{ char: 'dex', action: 'idle', expr: 'deadpan' }],
          sfx: [{ name: 'whoosh', when: 0 }],
        },
        {
          line: { speaker: 'narrator', text: 'My name is Dex. I have never laughed. Not once.' },
          camera: [
            sh('medium', 'dex', 0, 0.45, { angle: -15, dist: 5.5, height: 0.3, lookY: 0, fov: 45 }, { angle: -8, dist: 5, height: 0.3, lookY: 0, fov: 45 }),
            sh('faceClose', 'dex', 0.45, 1, { angle: 12, dist: 2.4, height: 0.05, lookY: 0, fov: 45 }, { angle: 6, dist: 2.1, height: 0.05, lookY: 0, fov: 45 }),
          ],
          actions: [{ char: 'dex', action: 'idle', at: 0, end: 0.45, expr: 'deadpan' }, { char: 'dex', action: 'shrug', at: 0.45, end: 1, expr: 'deadpan' }],
          comic: [{ text: 'DEX', at: 'dex', when: 0.12, color: '#ffffff', size: 1.0, dur: 1.2 }],
        },
        {
          line: { speaker: 'narrator', text: 'Eleven years. Zero inches.' },
          camera: [sh('wide', 'dex', 0, 1, { angle: 0, dist: 7, height: 0.6, lookY: -0.4, fov: 45 }, { angle: 0, dist: 6.2, height: 0.6, lookY: -0.4, fov: 45 })],
          actions: [{ char: 'dex', action: 'idle', expr: 'deadpan' }],
          comic: [{ text: '0 INCHES', at: 'dex', when: 0.45, color: '#ff5a5a', size: 1.1, dur: 1.0 }],
          sfx: [{ name: 'boop', when: 0.5 }],
        },
        {
          line: { speaker: 'narrator', text: 'Everyone floats right over me. Nobody even sees me.' },
          camera: [
            sh('groundLow', 'dex', 0, 0.5, { angle: 0, dist: 4.5, height: -1.6, lookY: 2.6, fov: 72 }, { angle: 6, dist: 4.2, height: -1.6, lookY: 2.9, fov: 72 }),
            sh('wide', 'dex', 0.5, 1, { angle: -30, dist: 11, height: 4.5, lookY: 0.5, fov: 48 }, { angle: -22, dist: 10, height: 4.5, lookY: 0.5, fov: 48 }),
          ],
          actions: [
            { char: 'dex', action: 'idle', at: 0, end: 0.55, expr: 'deadpan', face: 0 },
            { char: 'dex', action: 'wave', at: 0.55, end: 1, expr: 'deadpan' },
            { char: 'ava', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [7, -0.6, 3.2], ease: 'linear' },
            { char: 'milo', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [5, 0.2, 4.0], ease: 'linear' },
            { char: 'baker', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [3, -1.2, 5.6], ease: 'linear' },
          ],
        },
      ],
    },
    // 10-12 ── plan one: Grandpa's tickle machine ─────────────────────
    {
      ...STREET, transition: 'cut', lighting: 'golden', props: [{ id: 'machine', type: 'machine', at: [0.4, -0.6], ry: 0.25 }],
      cast: [{ id: 'dex', at: [-1.2, 0.4], face: 20 }, { id: 'grandpa', at: [2.2, 0.2], face: -30 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'So I made a plan.' },
          camera: [sh('closeup', 'dex', 0, 1, { angle: -10, dist: 3, height: 0.1, lookY: 0, fov: 42 }, { angle: -4, dist: 2.6, height: 0.1, lookY: 0, fov: 42 })],
          actions: [{ char: 'dex', action: 'think', expr: 'deadpan' }],
          emotes: [{ char: 'dex', icon: 'idea', when: 0.35, dur: 1 }],
        },
        {
          line: { speaker: 'narrator', text: "Plan one: Grandpa's tickle machine." },
          camera: [sh('medium', [0.4, 1.2, -0.2], 0, 1, { angle: 10, dist: 8, height: 0.8, lookY: 0, fov: 46 }, { angle: -5, dist: 7.2, height: 0.8, lookY: 0, fov: 46 }, { scale: false })],
          actions: [
            { char: 'grandpa', action: 'point', at: 0, end: 1, expr: 'happy', face: -70 },
            { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan', face: 30 },
          ],
          sfx: [{ name: 'magic', when: 0.3, gain: 0.6 }],
        },
        {
          line: { speaker: 'narrator', text: 'Zero inches. Grandpa floated away.' },
          camera: [
            sh('faceClose', 'dex', 0, 0.42, { angle: 0, dist: 2.4, height: 0.05, lookY: 0, fov: 45 }, { angle: 0, dist: 2.2, height: 0.05, lookY: 0, fov: 45 }),
            sh('lowAngle', 'grandpa', 0.42, 1, { angle: -20, dist: 7, height: -2.2, lookY: 0.4, fov: 52 }, { angle: -10, dist: 7.5, height: -1.0, lookY: 0.8, fov: 52 }),
          ],
          actions: [
            { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan' },
            { char: 'grandpa', action: 'laugh', at: 0, end: 0.42, expr: 'laugh' },
            { char: 'grandpa', action: 'floatLaugh', at: 0.42, end: 1, expr: 'laugh', move: [3.6, -0.4, 3.6] },
          ],
          comic: [{ text: '0', at: 'dex', when: 0.05, color: '#ff5a5a', size: 1.0, dur: 0.8 }, inch('grandpa', 0.5, '+1 +1 +1')],
        },
      ],
    },
    // 13 ── plan two: funny videos ────────────────────────────────────
    {
      ...ROOM, transition: 'cut',
      cast: [{ id: 'dex', at: [-2.3, -3.0], face: 0 }, { id: 'mom', at: [-0.7, -3.0], face: 0 }],
      beats: [{
        line: { speaker: 'narrator', text: 'Plan two: one hundred funny videos in a row.' },
        camera: [
          sh('medium', ['dex', 'mom'], 0, 0.5, { angle: 0, dist: 7, height: 0.6, lookY: -0.6, fov: 45 }, { angle: 0, dist: 6.4, height: 0.6, lookY: -0.6, fov: 45 }),
          sh('closeup', 'dex', 0.5, 1, { angle: 8, dist: 2.8, height: 0.0, lookY: -0.4, fov: 42 }, { angle: 4, dist: 2.5, height: 0.0, lookY: -0.4, fov: 42 }),
        ],
        actions: [
          { char: 'dex', action: 'sit', at: 0, end: 1, expr: 'deadpan' },
          { char: 'mom', action: 'sitLaugh', at: 0, end: 1, expr: 'laugh' },
        ],
        comic: [{ text: 'VIDEO 1/100', at: [-1.5, 3.6, -3.6], when: 0.05, color: '#ffffff', size: 0.9, dur: 1.2 }],
      }],
    },
    // 14 ── Mom floats out the window ─────────────────────────────────
    {
      ...STREET, transition: 'cut', cast: [{ id: 'mom', at: [-1.8, -16.0, 1.7], face: 0 }],
      beats: [{
        line: { speaker: 'narrator', text: 'Mom laughed so hard, she floated out the window.' },
        camera: [sh('lowAngle', [-1.5, 4.5, -15], 0, 1, { angle: 8, dist: 12, height: -2.6, lookY: 0.6, fov: 52 }, { angle: 14, dist: 12.5, height: -2.2, lookY: 1.6, fov: 52 }, { scale: false })],
        actions: [{ char: 'mom', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [-3.2, -12.5, 6.2] }],
        comic: [inch('mom', 0.35, '+1 +1 +1')],
      }],
    },
    // 15 ── headache ───────────────────────────────────────────────────
    {
      ...ROOM, transition: 'cut', cast: [{ id: 'dex', at: [-1.5, -3.0], face: 0 }],
      beats: [{
        line: { speaker: 'narrator', text: 'I just got a headache.' },
        camera: [sh('closeup', 'dex', 0, 1, { angle: 0, dist: 3.2, height: 0, lookY: -0.5, fov: 42 }, { angle: 0, dist: 2.8, height: 0, lookY: -0.5, fov: 42 })],
        actions: [{ char: 'dex', action: 'facepalm', at: 0.1, end: 1, expr: 'deadpan' }],
      }],
    },
    // 16-17 ── the Laugh Festival ──────────────────────────────────────
    {
      ...PARTY, transition: 'flash', music: 'playful',
      cast: [
        { id: 'dex', at: [2.6, 2.6], face: 0 }, { id: 'mayorT', at: [-0.4, -2.2], face: 10 }, { id: 'baker', at: [-3, -0.8], face: 30 },
        { id: 'gym', at: [3, -1.2], face: -30 }, { id: 'mom', at: [-5, 0.8], face: 40 }, { id: 'grandpa', at: [5.2, 0.4], face: -40 },
        { id: 'ava', at: [-1.8, 0.8], face: 20 }, { id: 'milo', at: [1.8, 0.4], face: -20 },
      ],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Then came the Laugh Festival, the biggest party of the year.' },
          camera: [
            sh('establish', [0, 2, -3], 0, 0.5, { angle: 0, dist: 26, height: 14, lookY: 0, fov: 50 }, { angle: 0, dist: 15, height: 5, lookY: 1, fov: 50 }, { scale: false }),
            sh('medium', 'mayorT', 0.5, 1, { angle: -10, dist: 5.5, height: 0.3, lookY: 0, fov: 46 }, { angle: 5, dist: 5, height: 0.3, lookY: 0, fov: 46 }),
          ],
          actions: [
            { char: 'mayorT', action: 'talk', at: 0, end: 1, expr: 'laugh' },
            ...['baker', 'gym', 'mom', 'grandpa', 'ava', 'milo'].map((c, i) => ({ char: c, action: i % 2 ? 'dance' : 'cheer', at: 0, end: 1, expr: 'laugh' })),
            { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan', face: 180 },
          ],
          fx: [{ type: 'confetti', at: [0, 4, -2], when: 0.05 }],
        },
        {
          line: { speaker: 'narrator', text: 'The whole town was up in the air.' },
          camera: [sh('groundLow', 'dex', 0, 1, { angle: 180, dist: 3.2, height: -1.4, lookY: 3.2, fov: 76 }, { angle: 172, dist: 3.0, height: -1.4, lookY: 3.6, fov: 76 })],
          actions: [
            { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan', face: 180 },
            { char: 'mayorT', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [-0.4, -2.2, 4.4] },
            { char: 'baker', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [-3, -0.8, 3.0] },
            { char: 'gym', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [3, -1.2, 3.6] },
            { char: 'mom', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [-5, 0.8, 2.4] },
            { char: 'grandpa', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [5.2, 0.4, 2.8] },
            { char: 'ava', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [-1.8, 0.8, 1.8] },
            { char: 'milo', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [1.8, 0.4, 2.0] },
          ],
        },
      ],
    },
    // 18-21 ── the wind ────────────────────────────────────────────────
    {
      ...PARTY, transition: 'cut', lighting: 'windy', ambience: 'wind', music: 'tense',
      cast: [
        { id: 'dex', at: [0, 2.6], face: 0 }, { id: 'mayorT', at: [-0.4, -2.2, 4.4], face: 10 }, { id: 'baker', at: [-3, -0.8, 3.0], face: 30 },
        { id: 'gym', at: [3, -1.2, 3.6], face: -30 }, { id: 'mom', at: [-5, 0.8, 2.4], face: 40 }, { id: 'grandpa', at: [5.2, 0.4, 2.8], face: -40 },
        { id: 'ava', at: [-1.8, 0.8, 1.8], face: 20 }, { id: 'milo', at: [1.8, 0.4, 2.0], face: -20 },
      ],
      beats: [
        {
          line: { speaker: 'narrator', text: "That's when the wind started." },
          camera: [sh('wide', [0, 3, -1], 0, 1, { angle: 0, dist: 15, height: 1.5, lookY: 0.5, fov: 50 }, { angle: 4, dist: 14, height: 1.5, lookY: 0.5, fov: 50 }, { scale: false })],
          actions: ['mayorT', 'baker', 'gym', 'mom', 'grandpa', 'ava', 'milo'].map((c) => ({ char: c, action: 'floatLaugh', at: 0, end: 1, expr: 'laugh' })),
          fx: [{ type: 'dust', at: [-3, 0.5, 1], when: 0.1, shake: 0.4 }, { type: 'dust', at: [3, 0.5, 1], when: 0.4, shake: 0.4 }],
          sfx: [{ name: 'whoosh', when: 0.05, gain: 1 }, { name: 'whoosh', when: 0.5, gain: 0.9 }],
        },
        {
          line: { speaker: 'narrator', text: 'Everyone started blowing toward the ocean.' },
          camera: [sh('wide', [3, 3.5, -1], 0, 1, { angle: -30, dist: 15, height: 2, lookY: 0.5, fov: 52 }, { angle: -40, dist: 15, height: 2.2, lookY: 0.5, fov: 52 }, { scale: false })],
          actions: [
            ['mayorT', [3.2, -2.2, 4.8]], ['baker', [1.0, -0.8, 3.4]], ['gym', [7.2, -1.2, 4.0]], ['mom', [-1.0, 0.8, 2.8]],
            ['grandpa', [9.0, 0.4, 3.2]], ['ava', [2.4, 0.8, 2.2]], ['milo', [5.8, 0.4, 2.4]],
          ].map(([c, m]) => ({ char: c, action: 'floatLaugh', at: 0, end: 1, expr: 'scared', move: m, ease: 'linear' })),
          sfx: [{ name: 'whoosh', when: 0.2, gain: 1 }],
        },
        {
          line: { speaker: 'narrator', text: 'And nobody could stop laughing.' },
          camera: [sh('closeup', 'mayorT', 0, 1, { angle: 10, dist: 3.2, height: 0.1, lookY: 0, fov: 45 }, { angle: 0, dist: 2.8, height: 0.1, lookY: 0, fov: 45 })],
          actions: [{ char: 'mayorT', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh', move: [4.4, -2.2, 5.0], ease: 'linear' }],
        },
        {
          line: { speaker: 'narrator', text: 'Nobody, except the only kid still standing on the ground.' },
          camera: [
            sh('wide', 'dex', 0, 0.5, { angle: 0, dist: 9, height: 0.5, lookY: 0.8, fov: 48 }, { angle: 0, dist: 7.5, height: 0.5, lookY: 0.8, fov: 48 }),
            sh('faceClose', 'dex', 0.5, 1, { angle: 0, dist: 2.6, height: 0.05, lookY: 0, fov: 45 }, { angle: 0, dist: 2.1, height: 0.05, lookY: 0, fov: 45 }),
          ],
          actions: [
            { char: 'dex', action: 'idle', at: 0, end: 0.5, expr: 'deadpan' },
            { char: 'dex', action: 'idle', at: 0.5, end: 1, expr: 'determined' },
          ],
          sfx: [{ name: 'sting', when: 0.5, gain: 0.7 }],
        },
      ],
    },
    // 22-24 ── the rescue chain ───────────────────────────────────────
    {
      ...PARTY, transition: 'cut', lighting: 'windy', ambience: 'wind', music: 'tense',
      cast: [
        { id: 'dex', at: [0, 1.2], face: 0 }, { id: 'mayorT', at: [0.5, 1.0, 1.9], face: 10 },
        { id: 'baker', at: [1.6, 0.8, 3.7], face: -10 }, { id: 'gym', at: [2.8, 0.6, 5.6], face: -20 },
      ],
      beats: [
        {
          line: { speaker: 'narrator', text: "I grabbed the mayor's shoe." },
          camera: [sh('lowAngle', ['dex', 'mayorT'], 0, 1, { angle: -15, dist: 6, height: -1.0, lookY: 0.8, fov: 52 }, { angle: -8, dist: 5.6, height: -1.0, lookY: 1.0, fov: 52 })],
          actions: [
            { char: 'dex', action: 'reachUp', at: 0, end: 1, expr: 'determined' },
            { char: 'mayorT', action: 'floatLaugh', at: 0, end: 1, expr: 'surprised' },
            { char: 'baker', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh' }, { char: 'gym', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh' },
          ],
          tethers: [{ a: 'dex', aPart: 'handR', b: 'mayorT', bPart: 'foot', at: 0.25, color: '#7b4fd6', r: 0.05 }],
          sfx: [{ name: 'slap', when: 0.25 }],
        },
        {
          line: { speaker: 'narrator', text: 'The baker grabbed the mayor. The gym guy grabbed the baker.' },
          camera: [
            sh('medium', ['mayorT', 'baker'], 0, 0.5, { angle: 15, dist: 7, height: 0.2, lookY: 0.2, fov: 48 }, { angle: 8, dist: 6.5, height: 0.4, lookY: 0.4, fov: 48 }),
            sh('crane', ['baker', 'gym'], 0.5, 1, { angle: -10, dist: 8, height: -1.5, lookY: 0.5, fov: 50 }, { angle: -14, dist: 8, height: 1.5, lookY: 1.0, fov: 50 }),
          ],
          actions: [
            { char: 'dex', action: 'reachUp', at: 0, end: 1, expr: 'determined' },
            { char: 'mayorT', action: 'floatLaugh', at: 0, end: 1, expr: 'laugh' },
            { char: 'baker', action: 'reachUp', at: 0.1, end: 1, expr: 'determined' },
            { char: 'gym', action: 'reachUp', at: 0.55, end: 1, expr: 'determined' },
          ],
          tethers: [
            { a: 'dex', aPart: 'handR', b: 'mayorT', bPart: 'foot', at: 0, color: '#7b4fd6', r: 0.05 },
            { a: 'baker', aPart: 'handR', b: 'mayorT', bPart: 'waist', at: 0.15, color: '#ff7aa8', r: 0.05 },
            { a: 'gym', aPart: 'handR', b: 'baker', bPart: 'waist', at: 0.6, color: '#e53935', r: 0.05 },
          ],
          sfx: [{ name: 'slap', when: 0.15 }, { name: 'slap', when: 0.6 }],
        },
        {
          line: { speaker: 'narrator', text: 'And I pulled the whole town back down.' },
          camera: [sh('wide', [1.2, 2.5, 0.8], 0, 1, { angle: -20, dist: 13, height: 1.5, lookY: 0.4, fov: 50 }, { angle: -10, dist: 11, height: 0.8, lookY: 0.2, fov: 50 }, { scale: false })],
          actions: [
            { char: 'dex', action: 'pull', at: 0, end: 1, expr: 'determined', move: [-0.6, 1.8] },
            { char: 'mayorT', action: 'floatLaugh', at: 0, end: 1, expr: 'happy', move: [0.6, 1.0, 0] },
            { char: 'baker', action: 'floatLaugh', at: 0, end: 1, expr: 'happy', move: [1.8, 0.6, 0] },
            { char: 'gym', action: 'floatLaugh', at: 0, end: 1, expr: 'happy', move: [3.0, 0.3, 0] },
          ],
          tethers: [
            { a: 'dex', aPart: 'handR', b: 'mayorT', bPart: 'foot', at: 0, end: 0.85, color: '#7b4fd6', r: 0.05 },
            { a: 'baker', aPart: 'handR', b: 'mayorT', bPart: 'waist', at: 0, end: 0.85, color: '#ff7aa8', r: 0.05 },
            { a: 'gym', aPart: 'handR', b: 'baker', bPart: 'waist', at: 0, end: 0.85, color: '#e53935', r: 0.05 },
          ],
          comic: [{ text: 'HEAVE!', at: 'dex', when: 0.15, color: '#ffffff', size: 1.1, dur: 0.9 }],
          fx: [{ type: 'dust', at: [1.2, 0.3, 0.8], when: 0.88, shake: 0.6 }],
        },
      ],
    },
    // 25 ── the heavy statue ───────────────────────────────────────────
    {
      ...STREET, transition: 'flash', props: [{ id: 'ped', type: 'pedestal', at: [0, -1.8] }],
      cast: [
        { id: 'statue', at: [0, -1.8, 1.15], face: 0 }, { id: 'dex', at: [2.2, 0.8], face: -20 },
        { id: 'mayorT', at: [-2.4, 0.6], face: 30 }, { id: 'ava', at: [-3.8, 1.4], face: 30 }, { id: 'milo', at: [3.9, 1.6], face: -30 },
      ],
      beats: [{
        line: { speaker: 'narrator', text: 'Next day, they built me a statue. A really heavy one.' },
        camera: [
          sh('lowAngle', 'statue', 0, 0.5, { angle: -10, dist: 7.5, height: -2.6, lookY: 0.4, fov: 52 }, { angle: 0, dist: 6.6, height: -2.4, lookY: 0.4, fov: 52 }),
          sh('wide', [0.4, 1.6, -0.6], 0.5, 1, { angle: 0, dist: 11, height: 0.8, lookY: 0.2, fov: 48 }, { angle: 0, dist: 10, height: 0.8, lookY: 0.2, fov: 48 }, { scale: false }),
        ],
        actions: [
          { char: 'statue', action: 'idle', at: 0, end: 0.8, expr: 'deadpan', params: { still: true } },
          { char: 'statue', action: 'idle', at: 0.8, end: 1, expr: 'deadpan', move: [0, -1.8, 0.55] },
          { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan' },
          { char: 'mayorT', action: 'cheer', at: 0, end: 1, expr: 'happy' }, { char: 'ava', action: 'cheer', at: 0, end: 1, expr: 'happy' },
          { char: 'milo', action: 'cheer', at: 0, end: 0.8, expr: 'happy' }, { char: 'milo', action: 'scared', at: 0.8, end: 1, expr: 'surprised' },
        ],
        fx: [{ type: 'dust', at: [0, 0.4, -1.8], when: 0.82, shake: 1.0 }, { type: 'confetti', at: [0, 4, -1.8], when: 0.05 }],
        sfx: [{ name: 'crash', when: 0.82, gain: 0.8 }],
      }],
    },
    // 26-27 ── the party, the cake, the punch bowl ────────────────────
    {
      ...STREET, transition: 'cut', props: [{ id: 'cake', type: 'cakeTable', at: [-0.6, -1.4] }, { id: 'punch', type: 'punchBowl', at: [2.8, -1.4] }],
      cast: [{ id: 'mayorT', at: [-4, 0.2], face: 90 }, { id: 'dex', at: [-2.6, 1.6], face: 20 }, { id: 'mom', at: [4.4, 0.6], face: -30 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Then at my party, the mayor slipped on my cake...' },
          camera: [
            sh('medium', ['mayorT', 'dex'], 0, 0.5, { angle: 10, dist: 8, height: 0.6, lookY: 0, fov: 46 }, { angle: 0, dist: 7.4, height: 0.6, lookY: 0, fov: 46 }),
            sh('medium', [-0.6, 0.6, -0.2], 0.5, 1, { angle: 25, dist: 6.5, height: 0.8, lookY: 0, fov: 46 }, { angle: 32, dist: 6, height: 0.6, lookY: 0, fov: 46 }, { scale: false }),
          ],
          actions: [
            { char: 'mayorT', action: 'walk', at: 0, end: 0.55, expr: 'happy', move: [-0.6, 0.0], face: 90 },
            { char: 'mayorT', action: 'fall', at: 0.6, end: 1, expr: 'surprised', face: 90 },
            { char: 'dex', action: 'idle', at: 0, end: 1, expr: 'deadpan', face: 60 },
          ],
          fx: [{ type: 'stars', at: 'mayorT', when: 0.75, height: 'head' }],
          sfx: [{ name: 'boing', when: 0.6 }],
        },
        {
          line: { speaker: 'narrator', text: 'and landed face-first in the punch bowl.' },
          camera: [sh('medium', [2.8, 1.4, -1.4], 0, 1, { angle: 0, dist: 6, height: 0.6, lookY: 0, fov: 46 }, { angle: 8, dist: 5.4, height: 0.6, lookY: 0, fov: 46 }, { scale: false })],
          actions: [
            { char: 'mayorT', action: 'dive', at: 0, end: 1, expr: 'surprised', face: 180, move: [2.8, -0.2, 0.25] },
            { char: 'mom', action: 'scared', at: 0.2, end: 1, expr: 'surprised' },
          ],
          comic: [{ text: 'SPLASH!', at: [2.8, 3.4, -1.0], when: 0.3, color: '#7fd3ff', size: 1.3, dur: 1.2 }],
          fx: [{ type: 'impact', at: [2.8, 1.6, -1.2], when: 0.3, shake: 0.7 }],
          sfx: [{ name: 'crash', when: 0.3, gain: 0.6 }],
        },
      ],
    },
    // 28-30 ── Dex laughs, floats away ─────────────────────────────────
    {
      ...STREET, transition: 'cut', props: [{ id: 'cake', type: 'cakeTable', at: [-0.6, -1.4] }, { id: 'punch', type: 'punchBowl', at: [2.8, -1.4] }],
      cast: [{ id: 'dex', at: [-2.6, 1.6], face: 20 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'And for the first time in my life, I laughed.' },
          camera: [
            sh('closeup', 'dex', 0, 0.55, { angle: 0, dist: 3.4, height: 0.1, lookY: 0, fov: 44 }, { angle: 0, dist: 2.8, height: 0.1, lookY: 0, fov: 44 }),
            sh('faceClose', 'dex', 0.55, 1, { angle: 0, dist: 2.2, height: 0.05, lookY: 0, fov: 45 }, { angle: 0, dist: 1.9, height: 0.05, lookY: 0, fov: 45 }),
          ],
          actions: [
            { char: 'dex', action: 'idle', at: 0, end: 0.5, expr: 'deadpan' },
            { char: 'dex', action: 'idle', at: 0.5, end: 0.72, expr: 'surprised' },
            { char: 'dex', action: 'laugh', at: 0.72, end: 1, expr: 'laugh' },
          ],
          sfx: [{ name: 'ding', when: 0.72, gain: 0.8 }],
        },
        {
          line: { speaker: 'narrator', text: 'One inch. Ten inches. Rooftop.' },
          camera: [
            sh('medium', 'dex', 0, 0.3, { angle: 0, dist: 5, height: 0.2, lookY: -0.6, fov: 46 }, { angle: 0, dist: 5, height: 0.2, lookY: -0.6, fov: 46 }),
            sh('medium', 'dex', 0.3, 0.62, { angle: 20, dist: 5.5, height: 0.0, lookY: -0.8, fov: 46 }, { angle: 20, dist: 5.5, height: 0.0, lookY: -0.8, fov: 46 }),
            sh('wide', [-2.6, 6, -4], 0.62, 1, { angle: 30, dist: 18, height: 2, lookY: 1, fov: 50 }, { angle: 36, dist: 19, height: 3, lookY: 2, fov: 50 }, { scale: false }),
          ],
          actions: [
            { char: 'dex', action: 'floatLaugh', at: 0, end: 0.28, expr: 'laugh', move: [-2.6, 1.6, 0.12] },
            { char: 'dex', action: 'floatLaugh', at: 0.32, end: 0.6, expr: 'laugh', move: [-2.6, 1.6, 0.9] },
            { char: 'dex', action: 'floatLaugh', at: 0.62, end: 1, expr: 'laugh', move: [-2.4, 0.6, 7.6] },
          ],
          comic: [inch('dex', 0.05, '+1 INCH'), inch('dex', 0.34, '+10 INCHES'), { text: 'ROOFTOP', at: 'dex', when: 0.75, color: '#ffe14a', size: 1.3, dur: 0.9 }],
          sfx: [{ name: 'pop', when: 0.05 }, { name: 'pop', when: 0.34 }, { name: 'whoosh', when: 0.62 }],
        },
        {
          line: { speaker: 'narrator', text: 'And nobody was left on the ground to grab my shoe.' },
          camera: [
            sh('groundLow', 'dex', 0, 0.5, { angle: 0, dist: 6, height: -7.6, lookY: 0.4, fov: 62 }, { angle: 4, dist: 6, height: -8.6, lookY: 0.4, fov: 62 }),
            sh('faceClose', 'dex', 0.5, 1, { angle: 0, dist: 2.4, height: 0.05, lookY: 0, fov: 45 }, { angle: 0, dist: 2.0, height: 0.05, lookY: 0, fov: 45 }),
          ],
          actions: [
            { char: 'dex', action: 'floatLaugh', at: 0, end: 0.55, expr: 'laugh', move: [-2.4, 0.6, 9.5], ease: 'linear' },
            { char: 'dex', action: 'floatLaugh', at: 0.55, end: 1, expr: 'scared', move: [-2.4, 0.6, 11.5], ease: 'linear' },
          ],
          sfx: [{ name: 'sting', when: 0.55, gain: 0.6 }],
        },
      ],
    },
  ],
};
