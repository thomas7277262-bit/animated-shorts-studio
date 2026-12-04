// Two hero shots used to preview every visual theme.
export function themeSample(theme) {
  return {
    title: 'Theme sample', seed: 5, aspect: '16:9', theme, mood: 'calm', camFill: true,
    scenes: [
      { environment: 'throneHall', cast: [{ id: 'tDoom', at: [0, -1.4], face: 0 }],
        beats: [{ minDuration: 2, camera: [{ type: 'medium', target: 'tDoom', at: 0, end: 1, from: { angle: 10, dist: 5.4, height: 0.5, lookY: -0.1, fov: 40 }, to: { angle: 10, dist: 5.4, height: 0.5, lookY: -0.1, fov: 40 } }],
          actions: [{ char: 'tDoom', action: 'idle', at: 0, end: 1, expr: 'angry' }] }] },
      { environment: 'camp', lighting: 'sunset', cast: [{ id: 'tWerner', at: [-1.2, 0.4], face: 20 }, { id: 'tCynthia', at: [1.2, 0.3], face: -20 }, { id: 'tVictorKid', at: [0, 1.3], face: 0 }],
        beats: [{ minDuration: 2, camera: [{ type: 'medium', target: ['tWerner', 'tCynthia'], at: 0, end: 1, from: { angle: -6, dist: 5.6, height: 0.5, lookY: 0.55, fov: 40 }, to: { angle: -6, dist: 5.6, height: 0.5, lookY: 0.55, fov: 40 } }],
          actions: [{ char: 'tWerner', action: 'idle', at: 0, end: 1, expr: 'happy' }, { char: 'tCynthia', action: 'idle', at: 0, end: 1, expr: 'smug' }, { char: 'tVictorKid', action: 'wave', at: 0, end: 1, expr: 'happy' }] }] },
    ],
  };
}
