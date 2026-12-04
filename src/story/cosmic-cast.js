// Cast of "The Cosmic Portal: Rise of the Dark Guardian" (original characters).
// Every character keeps the same outfit, hair and voice in every scene.
// Voices are free Piper neural voices; `semitones` pitch-shifts a voice (the
// kids are shifted up, Vex down) and `filter` adds radio / echo processing.
const T = { style: 'toon' };

export const COSMIC_CAST = {
  cArin: {
    ...T, id: 'cArin', name: 'Arin', height: 1.06, skin: '#efc19c', hair: '#5a3a22', hairStyle: 'swoop', brows: 'normal',
    shirt: '#2f6fe0', shirtDetail: 'emblem', shirtAccent: '#1d3f9a', emblemColor: '#2f6fe0', sleeveColor: '#2f6fe0',
    hands: '#1d3f9a', belt: '#f2f4fa', pants: '#1d3f9a', shoes: '#f2f4fa', build: 'wide', accent: '#2f6fe0',
    voice: { piper: 'en_US-hfc_male-medium', lengthScale: 0.95, espeak: 'en-us+m3' },
  },
  cMaya: {
    ...T, id: 'cMaya', name: 'Maya', height: 1.0, skin: '#f1c6a6', hair: '#9a3f1e', hairStyle: 'long', brows: 'thin',
    shirt: '#7b4fd6', shirtDetail: 'suit', shirtAccent: '#3a6fe0', sleeveColor: '#7b4fd6',
    hands: '#3a6fe0', pants: '#3a3f9a', shoes: '#3a6fe0', accent: '#7b4fd6',
    voice: { piper: 'en_US-amy-medium', lengthScale: 0.95, espeak: 'en-us+f3' },
  },
  cLeo: {
    ...T, id: 'cLeo', name: 'Leo', height: 0.86, skin: '#efc19c', hair: '#5a3a22', hairStyle: 'messy', brows: 'thick',
    shirt: '#2f6fe0', shirtDetail: 'suit', shirtAccent: '#ff8a1f', sleeveColor: '#ff8a1f',
    hands: '#ff8a1f', pants: '#1d3f9a', shoes: '#ff8a1f', accent: '#ff8a1f',
    voice: { piper: 'en_US-joe-medium', lengthScale: 0.9, semitones: 3, espeak: 'en-us+m7' },
  },
  cZoe: {
    ...T, id: 'cZoe', name: 'Zoe', height: 0.72, skin: '#f1c6a6', hair: '#a8774a', hairStyle: 'long', brows: 'thin', cheeks: true,
    shirt: '#e8344a', shirtDetail: 'suit', shirtAccent: '#ff8fc2', sleeveColor: '#e8344a',
    hands: '#ff8fc2', pants: '#c22a3e', shoes: '#ff8fc2', accent: '#e8344a',
    voice: { piper: 'en_US-kristin-medium', lengthScale: 0.92, semitones: 4, espeak: 'en-us+f4' },
  },
  cVex: {
    ...T, id: 'cVex', name: 'Lord Vex', height: 1.2, mask: true, skin: '#c4ccd6', eyeGlow: '#6dff8f',
    hairStyle: 'hood', hood: '#1f6b35', hoodRim: '#123f20', cape: '#175a2b', clasps: '#c9d2dc',
    shirt: '#1f7a3a', shirtDetail: 'armor', shirtAccent: '#145226', belt: '#c9d2dc',
    arms: '#9aa6b2', hands: '#b8c2cc', pants: '#1f5a30', shoes: '#8a96a2', build: 'wide', accent: '#3fdf6a',
    voice: { piper: 'en_GB-alan-medium', lengthScale: 1.1, semitones: -4, filter: 'deep', espeak: 'en-gb+m1' },
  },
  cSci: {
    ...T, id: 'cSci', name: 'Scientist', height: 1.0, skin: '#c98f6a', hair: '#1f1712', hairStyle: 'swoop', brows: 'normal',
    shirt: '#f4f6f8', shirtDetail: 'tie', shirtAccent: '#2fa0a0', sleeveColor: '#f4f6f8', pants: '#3a4250', shoes: '#22262e', accent: '#2fa0a0',
    voice: { piper: 'en_US-norman-medium', espeak: 'en-us+m1' },
  },
};
COSMIC_CAST.cSci2 = { ...COSMIC_CAST.cSci, id: 'cSci2', skin: '#f0caa8', hair: '#c9a24a', hairStyle: 'bun', shirtAccent: '#d0507a', height: 0.96 };
COSMIC_CAST.cSci3 = { ...COSMIC_CAST.cSci, id: 'cSci3', skin: '#8a5a3e', hair: '#2a2a2a', hairStyle: 'fringe', shirtAccent: '#e0a030', build: 'wide' };
// off-screen / processed voices
COSMIC_CAST.cRadio = { ...COSMIC_CAST.cSci, id: 'cRadio', name: 'Radio', voice: { piper: 'en_US-norman-medium', filter: 'radio', espeak: 'en-us+m1' } };
COSMIC_CAST.cVexEcho = { ...COSMIC_CAST.cVex, id: 'cVexEcho', voice: { ...COSMIC_CAST.cVex.voice, filter: 'bass=g=4,aecho=0.8:0.7:120|240:0.4|0.25' } };
