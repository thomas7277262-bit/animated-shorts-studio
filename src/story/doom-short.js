// 30-second vertical Short: "Doctor Doom in 30 seconds", storybook-toon theme,
// natural neural narration, a new shot every ~2 seconds.
//   node render/cli.js --demo --demo-name doomshort --out output/doom-short.mp4

const forge = [{ id: 'forge', type: 'forge', at: [1.6, -1.2], ry: -0.5 }];

export const DOOM_SHORT = {
  title: 'Doctor Doom in 30 Seconds',
  seed: 30,
  theme: 'storybook',
  mood: 'suspense',
  narratorVoice: 'ryan',
  captionStyle: 'yellow',
  camFill: true,
  musicVolume: 0.22,
  targetDuration: 30,
  scenes: [
    {
      environment: 'throneHall', music: 'suspense',
      cast: [{ id: 'tDoom', at: [0, -1.3], face: 0 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'This is Doctor Doom. He rules an entire country,' },
          camera: [
            { type: 'dollyIn', target: 'tDoom', at: 0, end: 0.55, from: { angle: 0, dist: 11, height: 1.6, lookY: 0.4, fov: 46 }, to: { angle: 0, dist: 6.5, height: 0.6, lookY: 0.2, fov: 44 } },
            { type: 'lowAngle', target: 'tDoom', at: 0.55, end: 1, from: { angle: -18, dist: 4.4, height: -0.9, lookY: 0.2, fov: 50 }, to: { angle: -8, dist: 4.0, height: -0.85, lookY: 0.2, fov: 50 } },
          ],
          actions: [{ char: 'tDoom', action: 'idle', at: 0, end: 0.55, expr: 'neutral' }, { char: 'tDoom', action: 'cast', at: 0.55, end: 1, expr: 'angry' }],
          fx: [{ type: 'magic', at: 'tDoom', height: 'hand', when: 0.6 }],
          callouts: [{ text: 'doctor doom', x: 0.5, y: 0.17, size: 0.06, when: 0.08, end: 0.55, arrow: { from: [0.5, 0.21], to: [0.5, 0.3], bend: 0.35 } }],
          sfx: [{ name: 'sting', when: 0.02, gain: 0.7 }],
        },
        {
          line: { speaker: 'narrator', text: 'and he never takes off his mask.' },
          camera: [{ type: 'faceClose', target: 'tDoom', at: 0, end: 1, from: { angle: 0, dist: 3.0, height: 0.1, lookY: 0.05, fov: 42 }, to: { angle: 0, dist: 2.4, height: 0.05, lookY: 0.05, fov: 40 } }],
          actions: [{ char: 'tDoom', action: 'idle', at: 0, end: 1, expr: 'angry' }],
          sfx: [{ name: 'heartbeat', when: 0.3, gain: 0.5 }],
        },
      ],
    },
    {
      environment: 'camp', lighting: 'day', transition: 'flash', music: 'calm', ambience: 'birds',
      cast: [{ id: 'tVictorKid', at: [-1.6, 1.6], face: 60 }, { id: 'tWerner', at: [1.4, 0.2], face: -30 }],
      beats: [{
        line: { speaker: 'narrator', text: 'But he started out as Victor, a poor kid in a camp in Latveria.' },
        camera: [
          { type: 'establish', target: [0, 1, -1], at: 0, end: 0.42, from: { angle: -8, dist: 16, height: 6, lookY: 0.5, fov: 50 }, to: { angle: -2, dist: 11, height: 2.4, lookY: 0.8, fov: 50 } },
          { type: 'closeup', target: 'tVictorKid', at: 0.42, end: 1 },
        ],
        actions: [
          { char: 'tVictorKid', action: 'run', move: [-0.2, 1.2], at: 0, end: 0.4, expr: 'happy' },
          { char: 'tVictorKid', action: 'wave', at: 0.42, end: 1, expr: 'happy', face: 'front' },
          { char: 'tWerner', action: 'wave', at: 0.3, end: 1, expr: 'happy', face: 'tVictorKid' },
        ],
        callouts: [{ text: 'victor', x: 0.3, y: 0.24, size: 0.06, when: 0.5, end: 1, arrow: { from: [0.34, 0.27], to: [0.44, 0.33], bend: 0.35 } }],
      }],
    },
    {
      environment: 'camp', lighting: 'night', transition: 'cut', music: 'suspense', ambience: 'wind',
      props: [{ id: 'portal', type: 'portal', at: [0.4, -3.6] }],
      cast: [{ id: 'tCynthia', at: [-0.6, 0.6], face: 30 }],
      beats: [{
        line: { speaker: 'narrator', text: 'His mother was a witch, who sold her soul to a demon.' },
        camera: [
          { type: 'medium', target: 'tCynthia', at: 0, end: 0.5, from: { angle: 20, dist: 6.5, height: 0.8, lookY: 0.8, fov: 50 }, to: { angle: 10, dist: 5.8, height: 0.7, lookY: 0.9, fov: 50 } },
          { type: 'closeup', target: 'tCynthia', at: 0.5, end: 1, from: { angle: 165, dist: 3.2, height: 0.2, lookY: 0.05, fov: 42 }, to: { angle: 172, dist: 2.8, height: 0.15, lookY: 0.05, fov: 42 } },
        ],
        actions: [{ char: 'tCynthia', action: 'cast', at: 0.05, end: 1, expr: 'determined', face: 180 }],
        fx: [{ type: 'magic', at: 'tCynthia', height: 'hand', when: 0.1 }, { type: 'embers', at: [0.4, 1.5, -3.4], when: 0.4 }, { type: 'magic', at: [0.4, 2.2, -3.4], when: 0.6 }],
        callouts: [{ text: 'cynthia', x: 0.7, y: 0.22, size: 0.06, when: 0.12, end: 0.5, arrow: { from: [0.66, 0.25], to: [0.56, 0.32], bend: -0.35 } }],
        sfx: [{ name: 'sting', when: 0.55, gain: 0.7 }],
      }],
    },
    {
      environment: 'camp', envOptions: { snow: true }, envSeed: 33, lighting: 'storm', weather: 'storm', transition: 'fade', music: 'suspense', ambience: 'storm', lightningStart: 1.5,
      cast: [{ id: 'tWerner', at: [-0.5, 0.8], face: 20 }, { id: 'tVictorKid', at: [0.7, 1.1], face: -40 }],
      beats: [{
        line: { speaker: 'narrator', text: 'His father froze to death, keeping him warm.' },
        camera: [{ type: 'medium', target: ['tWerner', 'tVictorKid'], at: 0, end: 1, from: { angle: 25, dist: 6, height: 1.6, lookY: 0.1, fov: 50 }, to: { angle: 15, dist: 4.6, height: 1.2, lookY: 0, fov: 50 } }],
        actions: [
          { char: 'tWerner', action: 'idle', at: 0, end: 0.35, expr: 'sad', face: 'tVictorKid' },
          { char: 'tWerner', action: 'fall', at: 0.35, end: 1, expr: 'sleepy' },
          { char: 'tVictorKid', action: 'scared', at: 0.4, end: 0.6, expr: 'scared' },
          { char: 'tVictorKid', action: 'sit', at: 0.6, end: 1, expr: 'cry', face: 'tWerner' },
        ],
      }],
    },
    {
      environment: 'lab', transition: 'wipe', music: 'adventure',
      cast: [{ id: 'tVictor', at: [-1.2, 0.4], face: 140 }],
      beats: [
        {
          line: { speaker: 'narrator', text: 'Victor grew up a genius, and built a machine to bring her back.' },
          camera: [
            { type: 'closeup', target: 'tVictor', at: 0, end: 0.45, from: { angle: 30, dist: 3.4, height: 0.2, lookY: 0.05, fov: 42 }, to: { angle: 20, dist: 3.0, height: 0.15, lookY: 0.05, fov: 42 } },
            { type: 'wide', target: [1.6, 2.6, -3.4], at: 0.45, end: 1, from: { angle: -14, dist: 11, height: 0.5, lookY: 0.2, fov: 54 }, to: { angle: -6, dist: 9.5, height: 0.4, lookY: 0.4, fov: 54 }, scale: false },
          ],
          actions: [
            { char: 'tVictor', action: 'think', at: 0, end: 0.45, expr: 'smug', face: 'front' },
            { char: 'tVictor', action: 'cast', at: 0.45, end: 1, expr: 'determined', face: 140 },
          ],
          emotes: [{ char: 'tVictor', icon: 'idea', when: 0.15, dur: 1 }],
          fx: [{ type: 'sparkle', at: [2.6, 2.9, -5], when: 0.55 }, { type: 'magic', at: [2.6, 2.9, -5], when: 0.75 }],
          callouts: [{ text: 'genius', x: 0.7, y: 0.22, size: 0.06, when: 0.06, end: 0.42, arrow: { from: [0.66, 0.25], to: [0.56, 0.32], bend: -0.35 } }],
        },
        {
          minDuration: 2.0,
          line: { speaker: 'narrator', text: 'It blew up in his face.' },
          camera: [{ type: 'medium', target: 'tVictor', at: 0, end: 1, from: { angle: 40, dist: 5.4, height: 0.8, lookY: 0.4, fov: 52 }, to: { angle: 40, dist: 6.4, height: 1.0, lookY: 0.5, fov: 54 } }],
          actions: [{ char: 'tVictor', action: 'scared', at: 0, end: 0.3, expr: 'surprised' }, { char: 'tVictor', action: 'fall', at: 0.3, end: 1, expr: 'dizzy' }],
          fx: [
            { type: 'impact', at: [1.8, 2.4, -3.6], when: 0.25, shake: 1.5 },
            { type: 'debris', at: [1.8, 2.4, -3.6], when: 0.25 },
            { type: 'fire', at: [1.8, 2.4, -3.6], when: 0.28 },
            { type: 'embers', at: [1.8, 2.0, -3.6], when: 0.35 },
          ],
          sfx: [{ name: 'crash', when: 0.25, gain: 1 }, { name: 'thunder', when: 0.27, gain: 0.7 }],
          callouts: [{ text: 'boom', x: 0.5, y: 0.25, size: 0.1, color: '#ffd23f', when: 0.27, end: 0.85, rotate: -8, sfx: false }],
        },
      ],
    },
    {
      environment: 'camp', envOptions: { snow: true }, envSeed: 61, lighting: 'dusk', transition: 'flash', music: 'suspense', ambience: 'wind', props: forge,
      cast: [{ id: 'tVictorBurn', at: [-0.4, 0.8], face: 20 }, { id: 'tMonk', at: [1.8, 0.6], face: -60 }],
      beats: [{
        line: { speaker: 'narrator', text: 'So he forged an iron mask, and put it on while it was still red hot.' },
        camera: [
          { type: 'medium', target: ['tVictorBurn', 'tMonk'], at: 0, end: 0.45, from: { angle: -10, dist: 6.5, height: 0.8, lookY: 0.5, fov: 50 }, to: { angle: 0, dist: 6, height: 0.7, lookY: 0.5, fov: 50 } },
          { type: 'faceClose', target: 'tVictorBurn', at: 0.45, end: 1 },
        ],
        actions: [
          { char: 'tVictorBurn', action: 'swordSwing', at: 0, end: 0.45, expr: 'determined', face: 60 },
          { char: 'tVictorBurn', action: 'idle', at: 0.45, end: 1, expr: 'angry', face: 'front' },
          { char: 'tMonk', action: 'scared', at: 0.5, end: 1, expr: 'scared' },
        ],
        fx: [{ type: 'sparkle', at: [1.6, 1.5, -0.8], when: 0.1 }, { type: 'embers', at: [1.6, 1.3, -0.8], when: 0.2 }, { type: 'fire', at: 'tVictorBurn', height: 'head', when: 0.65 }, { type: 'embers', at: 'tVictorBurn', height: 'head', when: 0.68 }],
        sfx: [{ name: 'bonk', when: 0.12, gain: 0.5 }, { name: 'bonk', when: 0.28, gain: 0.5 }, { name: 'fire', when: 0.65, gain: 0.9 }],
        callouts: [{ text: 'red hot', x: 0.5, y: 0.2, size: 0.07, color: '#ff8a3d', when: 0.62, end: 1 }],
      }],
    },
    {
      environment: 'throneHall', transition: 'flash', music: 'suspense',
      cast: [{ id: 'tDoom', at: [0, -1.3], face: 0 }],
      beats: [{
        minDuration: 3,
        line: { speaker: 'narrator', text: 'Victor was gone. Only Doom remained.' },
        camera: [{ type: 'lowAngle', target: 'tDoom', at: 0, end: 1, from: { angle: 10, dist: 5.2, height: -1.0, lookY: 0.3, fov: 50 }, to: { angle: 0, dist: 3.6, height: -0.8, lookY: 0.25, fov: 48 } }],
        actions: [{ char: 'tDoom', action: 'idle', at: 0, end: 0.5, expr: 'neutral' }, { char: 'tDoom', action: 'point', at: 0.5, end: 1, expr: 'angry', face: 'front' }],
        fx: [{ type: 'embers', at: [0, 0.6, 0], when: 0.1 }],
        sfx: [{ name: 'sting', when: 0.62, gain: 1 }],
        callouts: [{ text: 'doom', x: 0.5, y: 0.16, size: 0.09, color: '#59ff85', when: 0.62, end: 1 }],
      }],
    },
  ],
};
