// Style test for the storybook-toon look (4 quick shots).
export const TOON_TEST = {
  title: 'Toon style test', seed: 5, aspect: '16:9', mood: 'calm', captionStyle: 'explainer', camFill: true,
  scenes: [
    { environment: 'throneHall', cast: [{ id: 'tDoom', at: [0, -1.2], face: 0 }],
      beats: [{ line: { speaker: 'narrator', text: 'On it sits a man in a metal mask.' },
        camera: [{ type: 'medium', target: 'tDoom', at: 0, end: 1, from: { angle: 0, dist: 6.5, height: 0.6, lookY: 0.5, fov: 40 }, to: { angle: 0, dist: 6.5, height: 0.6, lookY: 0.5, fov: 40 } }],
        actions: [{ char: 'tDoom', action: 'idle', at: 0, end: 1, expr: 'angry' }] }] },
    { environment: 'camp', lighting: 'night', cast: [{ id: 'tVictorKid', at: [0.8, 1], face: -15 }],
      beats: [{ line: { speaker: 'narrator', text: 'And a boy named Victor.' },
        camera: [{ type: 'closeup', target: 'tVictorKid', at: 0, end: 1 }],
        actions: [{ char: 'tVictorKid', action: 'idle', at: 0, end: 1, expr: 'sad' }] }] },
    { environment: 'camp', cast: [{ id: 'tWerner', at: [-1.1, 0.5], face: 15 }, { id: 'tCynthia', at: [1.1, 0.4], face: -15 }, { id: 'tVictorKid', at: [0, 1.4], face: 0 }],
      beats: [{ line: { speaker: 'narrator', text: 'His father was a healer and his mother was a witch.' },
        camera: [{ type: 'medium', target: ['tWerner', 'tCynthia'], at: 0, end: 1 }],
        actions: [{ char: 'tWerner', action: 'idle', at: 0, end: 1, expr: 'happy' }, { char: 'tCynthia', action: 'idle', at: 0, end: 1, expr: 'smug' }, { char: 'tVictorKid', action: 'idle', at: 0, end: 1, expr: 'neutral' }] }] },
    { environment: 'camp', cast: [{ id: 'tReed', at: [-1, 0.6], face: 30 }, { id: 'tVictor', at: [1.2, 0.5], face: -30 }],
      beats: [{ line: { speaker: 'narrator', text: 'Then he met Reed Richards.' },
        camera: [{ type: 'medium', target: ['tReed', 'tVictor'], at: 0, end: 1 }],
        actions: [{ char: 'tReed', action: 'wave', at: 0, end: 1, expr: 'happy', face: 'tVictor' }, { char: 'tVictor', action: 'idle', at: 0, end: 1, expr: 'angry', face: 'tReed' }] }] },
  ],
};
