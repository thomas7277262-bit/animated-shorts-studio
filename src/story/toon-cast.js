// Storybook-toon cast for the Doctor Doom history explainer (our own designs
// of the characters being explained). style: 'toon' -> src/engine/toon.js
const T = { style: 'toon' };
export const TOON_CAST = {
  tDoom: {
    ...T, id: 'tDoom', name: 'Doctor Doom', height: 1.12, mask: true, skin: '#a9b0b8',
    hairStyle: 'hood', hood: '#2f8a3e', hoodRim: '#1f5a2a', cape: '#2a7a37', clasps: '#e2a92b', shirt: '#33953f', shirtDetail: 'tunic', shirtAccent: '#2a7a37',
    belt: '#7a5a2a', arms: '#8f99a3', hands: '#9aa4ae', pants: '#8f99a3', shoes: '#737c86', build: 'wide', accent: '#3fbf5a',
    voice: { espeak: 'en-gb-x-rp+m1', pitch: 22, speed: 140 },
  },
  tVictorKid: {
    ...T, id: 'tVictorKid', name: 'Victor', height: 0.8, skin: '#e2a878', hair: '#1f1712', hairStyle: 'messy', brows: 'thick',
    shirt: '#9a2e2a', shirtDetail: 'vest', shirtAccent: '#efe3c8', sleeveColor: '#efe3c8', pants: '#5a4030', shoes: '#3a2a1e', accent: '#c0392b',
    voice: { espeak: 'en-us+m7', pitch: 60, speed: 165 },
  },
  tVictor: {
    ...T, id: 'tVictor', name: 'Victor', height: 1.02, skin: '#e2a878', hair: '#1f1712', hairStyle: 'messy', brows: 'thick', eyeStyle: 'tired',
    shirt: '#3d5a3c', shirtDetail: 'tunic', shirtAccent: '#2f4a2f', sleeveColor: '#3d5a3c', pants: '#38404a', shoes: '#2a2018', accent: '#3d5a3c',
    voice: { espeak: 'en-gb+m3', pitch: 38, speed: 155 },
  },
  tWerner: {
    ...T, id: 'tWerner', name: 'Werner', height: 1.02, skin: '#e6b48c', hair: '#6b6258', hairStyle: 'fringe', beard: '#6b6258', brows: 'bushy', eyeStyle: 'sleepy',
    shirt: '#efe3c8', shirtDetail: 'apron', shirtAccent: '#7a9a5a', pants: '#6a5a48', shoes: '#3a2a1e', build: 'wide', accent: '#7a9a5a',
    voice: { espeak: 'en-gb+m1', pitch: 30, speed: 145 },
  },
  tCynthia: {
    ...T, id: 'tCynthia', name: 'Cynthia', height: 0.98, skin: '#d99c74', hair: '#2a1810', hairStyle: 'scarf', scarf: '#d9a63a', brows: 'thin',
    shirt: '#efe3c8', shirtDetail: 'dress', shirtAccent: '#b8322c', sleeveColor: '#efe3c8', skirt: '#4f7a3a', pants: '#4f7a3a', shoes: '#3a2a1e', accent: '#b8322c',
    voice: { espeak: 'en-gb+f3', pitch: 62, speed: 155 },
  },
  tReed: {
    ...T, id: 'tReed', name: 'Reed Richards', height: 1.06, skin: '#f2c9a6', hair: '#6a4428', hairStyle: 'swoop', brows: 'normal',
    shirt: '#f4f4f4', shirtDetail: 'tie', shirtAccent: '#2f5fbf', sleeveColor: '#f4f4f4', pants: '#4a4f5a', shoes: '#2a2a2a', accent: '#2f5fbf',
    voice: { espeak: 'en-us+m3', pitch: 50, speed: 165 },
  },
  tBaron: {
    ...T, id: 'tBaron', name: 'The Baron', height: 1.04, skin: '#efc39b', hair: '#4a3a2a', hairStyle: 'fringe', beard: '#3a2a1a', brows: 'thick',
    shirt: '#8a1c2b', shirtDetail: 'tunic', shirtAccent: '#e2a92b', sleeveColor: '#8a1c2b', pants: '#2a1a20', shoes: '#1a1a1a', build: 'wide', accent: '#8a1c2b',
    voice: { espeak: 'en-gb+m2', pitch: 35, speed: 150 },
  },
  tSoldier: {
    ...T, id: 'tSoldier', name: 'Soldier', height: 1.04, skin: '#e2b08a', hairStyle: 'helmet', brows: 'thick',
    shirt: '#8a1c2b', shirtDetail: 'armor', shirtAccent: '#5a1a20', sleeveColor: '#8a1c2b', arms: '#a9b2bb', pants: '#4a3a30', shoes: '#2a2018', accent: '#8a1c2b',
    voice: { espeak: 'en-gb+m4', pitch: 38, speed: 158 },
  },
  tMonk: {
    ...T, id: 'tMonk', name: 'Monk', height: 0.98, skin: '#d8a27c', hairStyle: 'bald', brows: 'thin', eyeStyle: 'sleepy',
    shirt: '#c8452a', shirtDetail: 'robe', shirtAccent: '#e08a2a', sleeveColor: '#c8452a', skirt: '#c8452a', pants: '#c8452a', shoes: '#5a3a1a', accent: '#c8452a',
    voice: { espeak: 'en-us+m1', pitch: 40, speed: 140 },
  },
};
TOON_CAST.tSoldier2 = { ...TOON_CAST.tSoldier, id: 'tSoldier2', height: 1.0 };
TOON_CAST.tMonk2 = { ...TOON_CAST.tMonk, id: 'tMonk2', height: 0.92, shirt: '#e0802a', skirt: '#e0802a', sleeveColor: '#e0802a', pants: '#e0802a' };
TOON_CAST.tVictorBurn = { ...TOON_CAST.tVictor, id: 'tVictorBurn', scar: 'heavy', hairStyle: 'hood', hood: '#6b5644', shirt: '#7a6450', shirtAccent: '#5a4a3a', sleeveColor: '#7a6450' };
