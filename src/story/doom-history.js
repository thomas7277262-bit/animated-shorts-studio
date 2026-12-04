// "The Entire History of Doctor Doom" – a long-form, landscape (16:9) explainer
// told in the studio's blocky 3D style. Original narration script and original
// staging; big white one-word callouts with hand-drawn arrows carry the key ideas.
//
//   node render/cli.js --demo --demo-name doom --out output/doom.mp4
//
// Callout x/y and arrow points are fractions of the screen (0,0 = top left).

const burningVillage = [
  { id: 'h1', type: 'house', at: [-6.5, -7], ry: 0.4, scale: 1.2, burning: true, wall: '#d9c7a8', roof: '#7a3a2a' },
  { id: 'h2', type: 'house', at: [6.5, -8], ry: -0.4, scale: 1.25, burning: true, wall: '#cdb89a', roof: '#5a3a2a', floors: 2 },
  { id: 'h3', type: 'house', at: [1.5, -14], ry: 0.1, scale: 1.2, burning: true, wall: '#bfae94', roof: '#6b2f22' },
];

const throneRoom = [
  { id: 'throne', type: 'throne', at: [0, -1.6], scale: 1.15 },
  { id: 'b1', type: 'banner', at: [-3.4, -2.6] },
  { id: 'b2', type: 'banner', at: [3.4, -2.6] },
  { id: 'f1', type: 'flames', at: [-2.2, -1.2], scale: 0.45 },
  { id: 'f2', type: 'flames', at: [2.2, -1.2], scale: 0.45 },
];

export const DOOM_HISTORY = {
  title: 'The Entire History of Doctor Doom',
  seed: 616,
  aspect: '16:9',
  mood: 'suspense',
  narratorVoice: 'storyteller',
  captionStyle: 'explainer',
  musicVolume: 0.26,
  camFill: true,
  scenes: [
    // ---------------------------------------------------------------- cold open
    {
      environment: 'castle', lighting: 'dusk', music: 'suspense', ambience: 'wind', props: throneRoom,
      cast: [{ id: 'doom', at: [0, 0.4], face: 0 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'This is Victor von Doom.' },
          camera: [{ type: 'dollyIn', target: 'doom', at: 0, end: 1, from: { angle: 0, dist: 11, height: 1.4, lookY: 0.4, fov: 40 }, to: { angle: 0, dist: 5.2, height: 0.3, lookY: 0.2, fov: 36 } }],
          actions: [{ char: 'doom', action: 'idle', at: 0, end: 1, expr: 'neutral' }],
          callouts: [{ text: 'doctor doom', x: 0.76, y: 0.2, size: 0.12, when: 0.3, end: 1, arrow: { from: [0.7, 0.3], to: [0.56, 0.4], bend: -0.3 } }],
          sfx: [{ name: 'sting', when: 0.05, gain: 0.8 }],
        },
        {
          line: { speaker: 'narrator', text: 'Genius. Sorcerer. King of his own country.' },
          camera: [{ type: 'orbit', target: 'doom', at: 0, end: 1, from: { angle: -35, dist: 5.6, height: 0.6, lookY: 0.2, fov: 40 }, to: { angle: 25, dist: 5.2, height: 0.5, lookY: 0.2, fov: 40 } }],
          actions: [{ char: 'doom', action: 'cast', at: 0.25, end: 1, expr: 'neutral' }],
          fx: [{ type: 'magic', at: 'doom', height: 'hand', when: 0.3 }, { type: 'magic', at: 'doom', height: 'hand', when: 0.62 }],
          callouts: [
            { text: 'genius', x: 0.22, y: 0.24, size: 0.11, when: 0.04, end: 0.3, sfx: false },
            { text: 'sorcerer', x: 0.22, y: 0.24, size: 0.11, when: 0.3, end: 0.55, sfx: false },
            { text: 'king', x: 0.22, y: 0.24, size: 0.13, when: 0.55, end: 1, sfx: false },
          ],
        },
        {
          line: { speaker: 'narrator', text: 'And one of the most dangerous villains Marvel has ever created.' },
          camera: [{ type: 'lowAngle', target: 'doom', at: 0, end: 1, from: { angle: -14, dist: 4.4, height: -0.9, lookY: 0.3, fov: 46 }, to: { angle: 10, dist: 3.9, height: -0.85, lookY: 0.3, fov: 46 } }],
          actions: [{ char: 'doom', action: 'angry', at: 0, end: 1, expr: 'angry' }],
          fx: [{ type: 'embers', at: [0, 0.5, 0.8], when: 0 }],
        },
        {
          line: { speaker: 'narrator', text: "But he wasn't born a monster." },
          camera: [{ type: 'faceClose', target: 'doom', at: 0, end: 1 }],
          actions: [{ char: 'doom', action: 'idle', at: 0, end: 1, expr: 'neutral' }],
          sfx: [{ name: 'heartbeat', when: 0.2, gain: 0.6 }],
        },
      ],
    },

    // ------------------------------------------------------------ childhood
    {
      environment: 'village', envSeed: 21, transition: 'fade', lighting: 'sunset', music: 'calm', ambience: 'birds',
      cast: [{ id: 'victorKid', at: [-3, 1.5], face: 90 }, { id: 'werner', at: [1.2, 0], face: -30 }, { id: 'cynthia', at: [2.6, -0.4], face: -30 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Victor grew up in a poor Romani camp in Latveria, a tiny kingdom in Eastern Europe.' },
          camera: [
            { type: 'establish', target: [0, 1, -1], at: 0, end: 0.5 },
            { type: 'track', target: 'victorKid', at: 0.5, end: 1 },
          ],
          actions: [
            { char: 'victorKid', action: 'run', move: [0.2, 1.0], at: 0.1, end: 0.75, expr: 'happy' },
            { char: 'victorKid', action: 'wave', at: 0.75, end: 1, expr: 'happy', face: 'werner' },
            { char: 'werner', action: 'wave', at: 0.7, end: 1, expr: 'happy', face: 'victorKid' },
          ],
          callouts: [{ text: 'latveria', x: 0.5, y: 0.16, size: 0.12, when: 0.45, end: 0.85 }],
        },
        {
          line: { speaker: 'narrator', text: 'His father, Werner, was a healer. His mother, Cynthia, was secretly a witch.' },
          camera: [
            { type: 'medium', target: 'werner', at: 0, end: 0.45 },
            { type: 'medium', target: 'cynthia', at: 0.45, end: 1, from: { angle: -12, dist: 6, height: 0.5, lookY: 0.3 }, to: { angle: 6, dist: 5.4, height: 0.5, lookY: 0.3 } },
          ],
          actions: [
            { char: 'werner', action: 'talk', at: 0, end: 0.45, expr: 'happy', face: 'front' },
            { char: 'cynthia', action: 'cast', at: 0.5, end: 1, expr: 'smug', face: 'front' },
          ],
          fx: [{ type: 'magic', at: 'cynthia', height: 'hand', when: 0.55 }, { type: 'sparkle', at: 'cynthia', height: 'hand', when: 0.75 }],
          callouts: [{ text: 'witch', x: 0.24, y: 0.22, size: 0.14, when: 0.62, end: 1, arrow: { from: [0.3, 0.32], to: [0.44, 0.45], bend: 0.3 } }],
        },
      ],
    },

    // ------------------------------------------------------------ the demon deal
    {
      environment: 'village', envSeed: 21, transition: 'flash', lighting: 'night', music: 'suspense', ambience: 'wind',
      props: [{ id: 'portal', type: 'portal', at: [3.4, -3.5] }],
      cast: [{ id: 'cynthia', at: [-1.4, 0.8], face: 60 }, { id: 'demon', at: [4.2, -6.5], face: -40 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Desperate to protect her people, she made a deal with a demon.' },
          camera: [
            { type: 'wide', target: [2, 4.5, -4.5], at: 0, end: 0.45, from: { angle: -25, dist: 19, height: 1.5, lookY: 2.2, fov: 52 }, to: { angle: -18, dist: 18, height: 1.2, lookY: 2.6, fov: 52 }, scale: false },
            { type: 'lowAngle', target: 'demon', at: 0.45, end: 1 },
          ],
          actions: [
            { char: 'cynthia', action: 'cast', at: 0, end: 1, expr: 'determined', face: 'demon' },
            { char: 'demon', action: 'roar', at: 0.5, end: 1, expr: 'angry' },
          ],
          fx: [{ type: 'magic', at: 'cynthia', height: 'hand', when: 0.1 }, { type: 'embers', at: [3.4, 1, -3.5], when: 0.3 }],
          callouts: [{ text: 'bad idea', x: 0.24, y: 0.2, size: 0.12, when: 0.62, end: 1, arrow: { from: [0.33, 0.27], to: [0.47, 0.36], bend: 0.25 } }],
        },
        {
          line: { speaker: 'narrator', text: 'It went horribly wrong. Cynthia was killed, and her soul was dragged down to hell.' },
          camera: [{ type: 'medium', target: 'cynthia', at: 0, end: 1, from: { angle: 20, dist: 6.5, height: 1, lookY: 0.2 }, to: { angle: 30, dist: 7.5, height: 1.6, lookY: 0.2 } }],
          actions: [
            { char: 'cynthia', action: 'scared', at: 0, end: 0.35, expr: 'scared' },
            { char: 'cynthia', action: 'fall', at: 0.35, end: 1, expr: 'sad' },
          ],
          fx: [{ type: 'magic', at: 'cynthia', when: 0.3, shake: 0.6 }, { type: 'smoke', at: 'cynthia', when: 0.45 }, { type: 'embers', at: 'cynthia', when: 0.5 }],
          sfx: [{ name: 'sting', when: 0.3, gain: 0.9 }],
        },
      ],
    },

    // ------------------------------------------------------------ Werner flees
    {
      environment: 'mountains', envSeed: 31, transition: 'fade', lighting: 'storm', weather: 'storm', music: 'suspense', ambience: 'storm', lightningStart: 2,
      cast: [{ id: 'werner', at: [0.4, -1.5], face: 180 }, { id: 'victorKid', at: [1.3, -1.2], face: 180 }, { id: 'guard1', at: [-1.5, -12], face: 0 }, { id: 'guard2', at: [1.5, -13], face: 0 }],
      beats: [
        {
          line: { speaker: 'narrator', text: "When Werner couldn't save a nobleman's dying wife, soldiers came to kill him." },
          camera: [
            { type: 'wide', target: [0, 1, -6], at: 0, end: 0.55, from: { angle: 8, dist: 13, height: 2.5, lookY: 0.5, fov: 48 }, to: { angle: 2, dist: 12, height: 2.2, lookY: 0.5, fov: 48 } },
            { type: 'frontTrack', target: 'werner', at: 0.55, end: 1 },
          ],
          actions: [
            { char: 'guard1', action: 'run', move: [-1.2, -6], at: 0, end: 0.8, expr: 'angry', prop: 'sword' },
            { char: 'guard2', action: 'run', move: [1.4, -7], at: 0, end: 0.8, expr: 'angry', prop: 'sword' },
            { char: 'werner', action: 'scared', at: 0.1, end: 0.5, expr: 'scared', face: 'back' },
            { char: 'werner', action: 'run', move: [0.2, 4.2], at: 0.55, end: 1, expr: 'scared' },
            { char: 'victorKid', action: 'run', move: [1.1, 4.4], at: 0.55, end: 1, expr: 'scared' },
          ],
        },
        {
          line: { speaker: 'narrator', text: 'He fled into the mountains with his son, and froze to death keeping Victor warm.' },
          camera: [{ type: 'medium', target: ['werner', 'victorKid'], at: 0, end: 1, from: { angle: 30, dist: 4.6, height: 1.8, lookY: -0.5 }, to: { angle: 20, dist: 3.6, height: 1.3, lookY: -0.6 } }],
          actions: [
            { char: 'werner', action: 'fall', at: 0.15, end: 1, expr: 'sad' },
            { char: 'victorKid', action: 'idle', at: 0, end: 0.4, expr: 'sad' },
            { char: 'victorKid', action: 'sit', at: 0.4, end: 1, expr: 'cry', face: 'werner' },
          ],
          callouts: [{ text: 'alone', x: 0.78, y: 0.2, size: 0.14, when: 0.6, end: 1, arrow: { from: [0.72, 0.3], to: [0.6, 0.48], bend: -0.3 } }],
        },
      ],
    },

    // ------------------------------------------------------------ the vow
    {
      environment: 'village', envSeed: 23, transition: 'fade', lighting: 'night', music: 'suspense', ambience: 'wind',
      props: [{ id: 'camp', type: 'flames', at: [0.9, 0.6], scale: 0.55 }],
      cast: [{ id: 'victor', at: [-0.6, 0.9], face: 40 }],
      beats: [
        {
          line: { speaker: 'narrator', text: "Years later, Victor found his mother's hidden books. Magic... and science." },
          camera: [{ type: 'medium', target: 'victor', at: 0, end: 1, from: { angle: 30, dist: 6, height: 0.8, lookY: 0.2 }, to: { angle: 15, dist: 5, height: 0.6, lookY: 0.2 } }],
          actions: [
            { char: 'victor', action: 'think', at: 0, end: 0.55, expr: 'confused' },
            { char: 'victor', action: 'cast', at: 0.55, end: 1, expr: 'determined' },
          ],
          fx: [{ type: 'sparkle', at: 'victor', height: 'hand', when: 0.6 }, { type: 'magic', at: 'victor', height: 'hand', when: 0.8 }],
          emotes: [{ char: 'victor', icon: 'idea', when: 0.5, dur: 1.2 }],
        },
        {
          line: { speaker: 'narrator', text: "He swore two things. Revenge on everyone who hurt his family. And to free his mother's soul." },
          camera: [
            { type: 'closeup', target: 'victor', at: 0, end: 0.6 },
            { type: 'faceClose', target: 'victor', at: 0.6, end: 1 },
          ],
          actions: [{ char: 'victor', action: 'angry', at: 0, end: 1, expr: 'angry', face: 'front' }],
          fx: [{ type: 'embers', at: [0.9, 0.6, 0.6], when: 0 }],
          callouts: [
            { text: 'revenge', x: 0.24, y: 0.22, size: 0.13, when: 0.2, end: 0.58 },
            { text: 'save mom', x: 0.76, y: 0.22, size: 0.12, when: 0.62, end: 1 },
          ],
        },
      ],
    },

    // ------------------------------------------------------------ university
    {
      environment: 'school', envSeed: 41, transition: 'wipe', lighting: 'day', music: 'adventure', ambience: 'birds',
      cast: [{ id: 'victor', at: [-3.2, 1.0], face: 90 }, { id: 'reed', at: [1.6, 0.4], face: -60 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'His genius was so huge, he won a place at a top university in America.' },
          camera: [{ type: 'track', target: 'victor', at: 0, end: 1 }],
          actions: [{ char: 'victor', action: 'walk', move: [-0.4, 0.9], at: 0, end: 0.8, expr: 'smug' }],
          callouts: [{ text: 'genius', x: 0.78, y: 0.2, size: 0.13, when: 0.2, end: 0.7, arrow: { from: [0.72, 0.29], to: [0.56, 0.44], bend: -0.25 } }],
        },
        {
          line: { speaker: 'narrator', text: 'There, he met another brilliant student. Reed Richards.' },
          camera: [{ type: 'medium', target: ['victor', 'reed'], at: 0, end: 1 }],
          actions: [
            { char: 'reed', action: 'wave', at: 0.3, end: 1, expr: 'happy', face: 'victor' },
            { char: 'victor', action: 'idle', at: 0, end: 1, expr: 'smug', face: 'reed' },
          ],
          callouts: [{ text: 'rival', x: 0.82, y: 0.2, size: 0.14, when: 0.55, end: 1, arrow: { from: [0.78, 0.29], to: [0.68, 0.44], bend: -0.25 } }],
        },
        {
          line: { speaker: 'narrator', text: 'Reed wanted to be friends. Victor only saw competition.' },
          camera: [
            { type: 'closeup', target: 'reed', at: 0, end: 0.45 },
            { type: 'closeup', target: 'victor', at: 0.45, end: 1 },
          ],
          actions: [
            { char: 'reed', action: 'talk', at: 0, end: 0.45, expr: 'happy', face: 'victor' },
            { char: 'reed', action: 'shrug', at: 0.5, end: 1, expr: 'confused' },
            { char: 'victor', action: 'angry', at: 0.45, end: 1, expr: 'angry', face: 'front' },
          ],
          emotes: [{ char: 'victor', icon: 'anger', when: 0.55, dur: 1.2 }],
        },
      ],
    },

    // ------------------------------------------------------------ the machine
    {
      environment: 'factory', envSeed: 51, transition: 'fade', lighting: 'day', music: 'suspense',
      props: [{ id: 'machine', type: 'machine', at: [2.4, -2.8], ry: -0.3, scale: 1.5 }],
      cast: [{ id: 'victor', at: [-0.4, 0.6], face: 120 }, { id: 'reed', at: [-3.6, 1.2], face: 90 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'In secret, Victor built a machine to reach the world of the dead, and find his mother.' },
          camera: [{ type: 'wide', target: [0.8, 1.8, -1.2], at: 0, end: 1, from: { angle: -20, dist: 11, height: 1.6, lookY: 0.4, fov: 46 }, to: { angle: -5, dist: 9, height: 1.2, lookY: 0.6, fov: 46 } }],
          actions: [{ char: 'victor', action: 'cast', at: 0.2, end: 1, expr: 'determined', face: 140 }],
          fx: [{ type: 'sparkle', at: [2.2, 3.5, -2.2], when: 0.3 }, { type: 'magic', at: [2.2, 3.8, -2.2], when: 0.65 }],
        },
        {
          line: { speaker: 'narrator', text: 'Reed checked the math, and warned him there was a mistake.' },
          camera: [{ type: 'medium', target: ['reed', 'victor'], at: 0, end: 1 }],
          actions: [
            { char: 'reed', action: 'walk', move: [-2.2, 1.0], at: 0, end: 0.35, expr: 'surprised' },
            { char: 'reed', action: 'point', at: 0.35, end: 1, expr: 'scared', face: 'victor' },
          ],
          emotes: [{ char: 'reed', icon: '!', when: 0.1, dur: 1 }],
          callouts: [{ text: 'mistake', x: 0.22, y: 0.18, size: 0.12, when: 0.5, end: 1, arrow: { from: [0.28, 0.27], to: [0.38, 0.4], bend: 0.3 } }],
        },
        {
          line: { speaker: 'narrator', text: 'Victor ignored him.' },
          camera: [{ type: 'faceClose', target: 'victor', at: 0, end: 1 }],
          actions: [{ char: 'victor', action: 'angry', at: 0, end: 1, expr: 'smug', face: 'front' }],
        },
        {
          minDuration: 2.2,
          line: { speaker: 'narrator', text: 'Big mistake.' },
          camera: [{ type: 'wide', target: [0.5, 1.8, -1], at: 0, end: 1, from: { angle: -10, dist: 10, height: 1.4, lookY: 0.5, fov: 48 }, to: { angle: -10, dist: 11.5, height: 1.6, lookY: 0.5, fov: 50 } }],
          actions: [
            { char: 'victor', action: 'fall', at: 0.4, end: 1, expr: 'scared' },
            { char: 'reed', action: 'scared', at: 0.38, end: 1, expr: 'scared' },
          ],
          fx: [
            { type: 'impact', at: [2.2, 3.5, -2.2], when: 0.38, shake: 1.4 },
            { type: 'debris', at: [2.2, 2.5, -2.2], when: 0.38 },
            { type: 'fire', at: [2.2, 3.5, -2.2], when: 0.4 },
            { type: 'smoke', at: [2.2, 2.5, -2.2], when: 0.45 },
            { type: 'bigdust', at: [1.5, 0.6, -1.2], when: 0.5 },
          ],
          sfx: [{ name: 'crash', when: 0.38, gain: 1 }, { name: 'thunder', when: 0.4, gain: 0.8 }],
          callouts: [{ text: 'boom', x: 0.5, y: 0.3, size: 0.2, color: '#ffd23f', when: 0.4, end: 0.9, rotate: -6, sfx: false }],
        },
      ],
    },

    // ------------------------------------------------------------ the scar
    {
      environment: 'factory', envSeed: 51, transition: 'flash', lighting: 'day', music: 'suspense',
      props: [{ id: 'machine', type: 'machine', at: [2.4, -2.8], ry: -0.3, scale: 1.5, collapseT: -10 }],
      cast: [{ id: 'victorScar', at: [0, 0.6], face: 0 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'The blast left a scar on his face. Victor was expelled... and he blamed Reed for everything.' },
          camera: [
            { type: 'faceClose', target: 'victorScar', at: 0, end: 0.55 },
            { type: 'dollyOut', target: 'victorScar', at: 0.55, end: 1, from: { angle: 15, dist: 3.2, height: 0.2, lookY: 0.1, fov: 42 }, to: { angle: 30, dist: 7, height: 1.2, lookY: 0.4, fov: 46 } },
          ],
          actions: [
            { char: 'victorScar', action: 'idle', at: 0, end: 0.55, expr: 'sad' },
            { char: 'victorScar', action: 'angry', at: 0.55, end: 1, expr: 'angry' },
          ],
          fx: [{ type: 'smoke', at: [1.6, 0.5, -1.5], when: 0 }, { type: 'embers', at: [1.6, 0.5, -1.5], when: 0.1 }],
          callouts: [{ text: 'scar', x: 0.8, y: 0.2, size: 0.14, when: 0.12, end: 0.55, arrow: { from: [0.75, 0.3], to: [0.6, 0.45], bend: -0.25 } }],
        },
      ],
    },

    // ------------------------------------------------------------ the monks and the mask
    {
      environment: 'mountains', envSeed: 61, transition: 'fade', lighting: 'dusk', music: 'calm', ambience: 'wind',
      props: [{ id: 'forge', type: 'forge', at: [2.2, -1.6], ry: -0.4 }],
      cast: [{ id: 'victorBurned', at: [-4, 2], face: 90 }, { id: 'monk', at: [0.6, -0.6], face: -60 }, { id: 'monk2', at: [-0.6, -1.4], face: -20 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'He wandered the world until he found a hidden order of monks, high in the mountains of Tibet.' },
          camera: [
            { type: 'establish', target: [0, 1, -1], at: 0, end: 0.5 },
            { type: 'medium', target: ['victorBurned', 'monk'], at: 0.5, end: 1 },
          ],
          actions: [
            { char: 'victorBurned', action: 'walk', move: [-1.4, 1.0], at: 0, end: 0.7, expr: 'determined' },
            { char: 'monk', action: 'bow', at: 0.6, end: 1, expr: 'neutral', face: 'victorBurned' },
            { char: 'monk2', action: 'bow', at: 0.65, end: 1, expr: 'neutral', face: 'victorBurned' },
          ],
          callouts: [{ text: 'tibet', x: 0.5, y: 0.16, size: 0.12, when: 0.35, end: 0.75 }],
        },
        {
          line: { speaker: 'narrator', text: 'With their help, he forged a suit of armor.' },
          camera: [{ type: 'orbit', target: [2.2, 1.2, -1.6], at: 0, end: 1, from: { angle: -30, dist: 6, height: 1.4, lookY: -0.4, fov: 44 }, to: { angle: 20, dist: 5.4, height: 1.2, lookY: -0.4, fov: 44 } }],
          actions: [
            { char: 'victorBurned', action: 'walk', move: [0.8, -0.4], at: 0, end: 0.3, expr: 'determined' },
            { char: 'victorBurned', action: 'swordSwing', at: 0.3, end: 1, expr: 'determined', face: 60 },
          ],
          fx: [{ type: 'sparkle', at: [2.2, 1.4, -1.2], when: 0.35 }, { type: 'embers', at: [2.2, 1.2, -1.2], when: 0.4 }, { type: 'sparkle', at: [2.2, 1.4, -1.2], when: 0.7 }],
          sfx: [{ name: 'bonk', when: 0.4, gain: 0.5 }, { name: 'bonk', when: 0.6, gain: 0.5 }, { name: 'bonk', when: 0.8, gain: 0.5 }],
        },
        {
          line: { speaker: 'narrator', text: 'Then he put on the mask, while the metal was still red hot.' },
          camera: [{ type: 'faceClose', target: 'victorBurned', at: 0, end: 1 }],
          actions: [{ char: 'victorBurned', action: 'idle', at: 0, end: 1, expr: 'determined', face: 'front' }],
          fx: [{ type: 'fire', at: 'victorBurned', height: 'head', when: 0.55 }, { type: 'smoke', at: 'victorBurned', height: 'head', when: 0.6 }],
          sfx: [{ name: 'fire', when: 0.55, gain: 0.9 }],
          callouts: [{ text: 'red hot', x: 0.22, y: 0.22, size: 0.13, color: '#ff8a3d', when: 0.5, end: 1, arrow: { from: [0.3, 0.3], to: [0.42, 0.42], bend: 0.3 } }],
        },
      ],
    },
    {
      environment: 'mountains', envSeed: 61, transition: 'flash', lighting: 'night', weather: 'storm', music: 'suspense', ambience: 'storm', lightningStart: 0.3,
      props: [{ id: 'forge', type: 'forge', at: [2.2, -1.6], ry: -0.4 }],
      cast: [{ id: 'doom', at: [0, 0.6], face: 0 }, { id: 'monk', at: [2.4, 0.2], face: -60 }, { id: 'monk2', at: [-2.4, 0.4], face: 60 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'His face was broken forever. But Victor did not care.' },
          camera: [{ type: 'lowAngle', target: 'doom', at: 0, end: 1, from: { angle: -10, dist: 5.6, height: -1.0, lookY: 0.4, fov: 46 }, to: { angle: 6, dist: 4.6, height: -0.8, lookY: 0.3, fov: 44 } }],
          actions: [
            { char: 'doom', action: 'idle', at: 0, end: 1, expr: 'angry' },
            { char: 'monk', action: 'bow', at: 0.2, end: 1, expr: 'scared', face: 'doom' },
            { char: 'monk2', action: 'bow', at: 0.25, end: 1, expr: 'scared', face: 'doom' },
          ],
          fx: [{ type: 'smoke', at: 'doom', when: 0 }],
          callouts: [{ text: 'broken', x: 0.76, y: 0.18, size: 0.15, when: 0.2, end: 1, arrow: { from: [0.72, 0.27], to: [0.56, 0.36], bend: -0.3 } }],
        },
        {
          line: { speaker: 'narrator', text: 'Victor was gone. From now on, there was only Doom.' },
          camera: [{ type: 'dollyIn', target: 'doom', at: 0, end: 1, from: { angle: 0, dist: 7, height: 0.6, lookY: 0.2, fov: 40 }, to: { angle: 0, dist: 2.6, height: 0.1, lookY: 0.05, fov: 36 } }],
          actions: [{ char: 'doom', action: 'idle', at: 0, end: 1, expr: 'angry' }],
          sfx: [{ name: 'sting', when: 0.6, gain: 1 }],
        },
      ],
    },

    // ------------------------------------------------------------ takes Latveria
    {
      environment: 'village', envSeed: 71, transition: 'fade', lighting: 'night', music: 'suspense', ambience: 'wind', props: burningVillage,
      envOptions: { clearRoad: true },
      cast: [
        { id: 'doom', at: [0, 5], face: 180 }, { id: 'doomArmy1', at: [-1.6, 6], face: 180 }, { id: 'doomArmy2', at: [1.6, 6], face: 180 },
        { id: 'baron', at: [0, -3], face: 0 }, { id: 'guard1', at: [-1.4, -2.4], face: 0 }, { id: 'guard2', at: [1.4, -2.6], face: 0 },
      ],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Doom marched home to Latveria, crushed the corrupt king who ruled it, and took the throne for himself.' },
          camera: [
            { type: 'follow', target: 'doom', at: 0, end: 0.45, from: { angle: 12, dist: 7.5, height: 2.4, lookY: 1.2, fov: 52 }, to: { angle: 6, dist: 7, height: 2.2, lookY: 1.4, fov: 52 } },
            { type: 'medium', target: ['baron', 'guard1', 'guard2'], at: 0.45, end: 1, from: { angle: 40, dist: 8.5, height: 1.6, lookY: 0.2 }, to: { angle: 48, dist: 7.5, height: 1.4, lookY: 0.2 } },
          ],
          actions: [
            { char: 'doom', action: 'walk', move: [0, 0.6], at: 0, end: 0.6, expr: 'angry' },
            { char: 'doomArmy1', action: 'walk', move: [-1.6, 1.6], at: 0, end: 0.6, expr: 'determined', prop: 'sword' },
            { char: 'doomArmy2', action: 'walk', move: [1.6, 1.6], at: 0, end: 0.6, expr: 'determined', prop: 'sword' },
            { char: 'doom', action: 'cast', at: 0.6, end: 1, expr: 'angry', face: 'baron' },
            { char: 'guard1', action: 'scared', at: 0.45, end: 0.65, expr: 'scared' },
            { char: 'guard1', action: 'run', move: [-6, -8], at: 0.65, end: 1, expr: 'scared' },
            { char: 'guard2', action: 'scared', at: 0.45, end: 0.7, expr: 'scared' },
            { char: 'guard2', action: 'run', move: [6, -8], at: 0.7, end: 1, expr: 'scared' },
            { char: 'baron', action: 'scared', at: 0.45, end: 0.75, expr: 'scared' },
            { char: 'baron', action: 'fall', at: 0.75, end: 1, expr: 'dizzy' },
          ],
          fx: [{ type: 'magic', at: 'doom', height: 'hand', when: 0.62 }, { type: 'impact', at: 'baron', when: 0.75, shake: 0.8 }, { type: 'embers', at: [0, 1, -4], when: 0.1 }],
          callouts: [{ text: 'king', x: 0.5, y: 0.16, size: 0.15, color: '#59ff85', when: 0.8, end: 1 }],
        },
      ],
    },

    // ------------------------------------------------------------ ruler
    {
      environment: 'castle', transition: 'fade', lighting: 'dusk', music: 'suspense', ambience: 'wind', props: throneRoom,
      cast: [{ id: 'doom', at: [0, -0.9], face: 0 }, { id: 'doomArmy1', at: [-2.2, 1.6], face: 160 }, { id: 'doomArmy2', at: [2.2, 1.6], face: -160 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Under Doom, Latveria became rich, safe, and completely obedient.' },
          camera: [{ type: 'crane', target: 'doom', at: 0, end: 1, from: { angle: 0, dist: 9, height: 6, lookY: 0.2, fov: 46 }, to: { angle: 0, dist: 6, height: 1.0, lookY: 0.4, fov: 46 } }],
          actions: [
            { char: 'doom', action: 'sit', at: 0, end: 1, expr: 'neutral' },
            { char: 'doomArmy1', action: 'bow', at: 0.2, end: 1, expr: 'neutral' },
            { char: 'doomArmy2', action: 'bow', at: 0.25, end: 1, expr: 'neutral' },
          ],
          callouts: [{ text: 'obedient', x: 0.5, y: 0.14, size: 0.12, when: 0.62, end: 1 }],
        },
      ],
    },

    // ------------------------------------------------------------ the Fantastic Four years
    {
      environment: 'battlefield', envSeed: 81, transition: 'flash', lighting: 'storm', weather: 'storm', music: 'adventure', ambience: 'storm', lightningStart: 1,
      cast: [{ id: 'doom', at: [-2.4, 0.8], face: 90 }, { id: 'reed', at: [2.4, 0.6], face: -90 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'And his hatred for Reed never faded. When Reed formed the Fantastic Four, Doom became their greatest enemy.' },
          camera: [
            { type: 'medium', target: ['doom', 'reed'], at: 0, end: 0.5, from: { angle: -6, dist: 9, height: 0.8, lookY: 0.3 }, to: { angle: 6, dist: 8.5, height: 0.7, lookY: 0.3 } },
            { type: 'overShoulder', target: 'doom', at: 0.5, end: 1, from: { angle: 125, dist: 4.6, height: 0.8, lookY: 0.2, fov: 46 }, to: { angle: 135, dist: 4.2, height: 0.7, lookY: 0.2, fov: 46 } },
          ],
          actions: [
            { char: 'reed', action: 'point', at: 0, end: 0.5, expr: 'determined', face: 'doom' },
            { char: 'doom', action: 'cast', at: 0.45, end: 1, expr: 'angry', face: 'reed' },
            { char: 'reed', action: 'scared', at: 0.62, end: 1, expr: 'scared', face: 'doom' },
          ],
          fx: [{ type: 'magic', at: 'doom', height: 'hand', when: 0.5 }, { type: 'impact', at: 'reed', when: 0.65, shake: 0.7 }, { type: 'magic', at: 'reed', when: 0.65 }],
          callouts: [{ text: 'enemy #1', x: 0.5, y: 0.15, size: 0.12, when: 0.72, end: 1 }],
        },
        {
          line: { speaker: 'narrator', text: 'Over the years, he has stolen cosmic power, ruled all of reality as a god emperor, and even become the Sorcerer Supreme.' },
          camera: [{ type: 'orbit', target: 'doom', at: 0, end: 1, from: { angle: -50, dist: 6, height: 0.2, lookY: 0.4, fov: 46 }, to: { angle: 40, dist: 5.4, height: -0.3, lookY: 0.5, fov: 48 } }],
          actions: [{ char: 'doom', action: 'cheer', at: 0, end: 1, expr: 'angry', face: 'front' }],
          fx: [
            { type: 'magic', at: 'doom', height: 'hand', when: 0.1 },
            { type: 'sparkle', at: 'doom', height: 'head', when: 0.35 },
            { type: 'magic', at: 'doom', height: 'hand', when: 0.6 },
            { type: 'embers', at: 'doom', when: 0.7 },
          ],
          callouts: [
            { text: 'cosmic power', x: 0.5, y: 0.15, size: 0.1, when: 0.12, end: 0.4, sfx: false },
            { text: 'god emperor', x: 0.5, y: 0.15, size: 0.11, color: '#ffd23f', when: 0.4, end: 0.68, sfx: false },
            { text: 'sorcerer supreme', x: 0.5, y: 0.15, size: 0.1, color: '#b98cff', when: 0.68, end: 1, sfx: false },
          ],
        },
      ],
    },

    // ------------------------------------------------------------ ending
    {
      environment: 'castle', transition: 'fade', lighting: 'night', music: 'suspense', ambience: 'wind', props: throneRoom,
      cast: [{ id: 'doom', at: [0, 0.4], face: 0 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Yet through all of it, he has never stopped trying to save his mother.' },
          camera: [{ type: 'closeup', target: 'doom', at: 0, end: 1, from: { angle: 25, dist: 3.6, height: 0.2, lookY: 0.05, fov: 38 }, to: { angle: 10, dist: 3.0, height: 0.1, lookY: 0.05, fov: 38 } }],
          actions: [{ char: 'doom', action: 'think', at: 0, end: 1, expr: 'neutral' }],
          fx: [{ type: 'fireflies', at: [0, 1.4, 0.6], when: 0 }],
        },
        {
          line: { speaker: 'narrator', text: "That's what makes Doom so terrifying. In his own mind, he isn't the villain." },
          camera: [{ type: 'dollyIn', target: 'doom', at: 0, end: 1, from: { angle: 0, dist: 5, height: 0.4, lookY: 0.2, fov: 40 }, to: { angle: 0, dist: 2.6, height: 0.1, lookY: 0.05, fov: 36 } }],
          actions: [{ char: 'doom', action: 'idle', at: 0, end: 1, expr: 'angry' }],
          callouts: [{ text: 'the hero?', x: 0.78, y: 0.2, size: 0.13, when: 0.62, end: 1, arrow: { from: [0.72, 0.29], to: [0.58, 0.38], bend: -0.3 } }],
        },
        {
          minDuration: 2.6,
          line: { speaker: 'doom', text: 'Doom does not fail.' },
          camera: [{ type: 'lowAngle', target: 'doom', at: 0, end: 1, from: { angle: 12, dist: 4.2, height: -0.9, lookY: 0.3, fov: 46 }, to: { angle: 4, dist: 3.4, height: -0.8, lookY: 0.25, fov: 44 } }],
          actions: [{ char: 'doom', action: 'point', at: 0, end: 1, expr: 'angry', face: 'front' }],
          sfx: [{ name: 'sting', when: 0.75, gain: 1 }],
        },
      ],
    },
  ],
};
