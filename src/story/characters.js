// The character library. Every character shares the house style:
// a round white head, black stick limbs and an expressive cartoon face.
// What makes each one recognisable (and keeps them consistent across every
// scene of a story) is this fixed spec: accessory, accent colour, height,
// face style and voice.

export const CHARACTER_LIBRARY = {
  bob: {
    id: 'bob', name: 'Bob', role: 'hero',
    accessory: 'none', accent: '#ff5a36', height: 1.0,
    eyeStyle: 'round', brows: 'normal', cheeks: true,
    voice: { espeak: 'en-us+m3', pitch: 50, speed: 165 },
    personality: 'cheerful and a bit clumsy',
  },
  king: {
    id: 'king', name: 'King Bartholomew', role: 'king',
    accessory: 'crown', accent: '#7b3fe4', height: 1.05,
    eyeStyle: 'sleepy', brows: 'thick', cheeks: false, beard: true,
    voice: { espeak: 'en-gb+m1', pitch: 30, speed: 150 },
    personality: 'pompous but kind-hearted',
  },
  knight: {
    id: 'knight', name: 'Sir Clank', role: 'knight',
    accessory: 'helmet', accent: '#9aa4b1', height: 1.1,
    eyeStyle: 'determined', brows: 'thick', cheeks: false,
    voice: { espeak: 'en-gb+m4', pitch: 40, speed: 160 },
    personality: 'brave, loud and not very smart',
  },
  lily: {
    id: 'lily', name: 'Lily', role: 'friend',
    accessory: 'bow', accent: '#ff4fa3', height: 0.92,
    eyeStyle: 'lashes', brows: 'thin', cheeks: true,
    voice: { espeak: 'en-us+f3', pitch: 70, speed: 170 },
    personality: 'smart and sarcastic',
  },
  wizard: {
    id: 'wizard', name: 'Old Zib', role: 'wizard',
    accessory: 'wizardHat', accent: '#2d6cdf', height: 0.98,
    eyeStyle: 'round', brows: 'bushy', cheeks: false, beard: true,
    voice: { espeak: 'en-gb-x-rp+m2', pitch: 25, speed: 145 },
    personality: 'wise, forgetful, sneezes magic',
  },
  teacher: {
    id: 'teacher', name: 'Ms. Pickles', role: 'teacher',
    accessory: 'glasses', accent: '#1fa37a', height: 1.02,
    eyeStyle: 'round', brows: 'thin', cheeks: false,
    voice: { espeak: 'en-us+f2', pitch: 60, speed: 160 },
    personality: 'strict but secretly funny',
  },
  max: {
    id: 'max', name: 'Max', role: 'kid',
    accessory: 'cap', accent: '#ffb000', height: 0.85,
    eyeStyle: 'round', brows: 'normal', cheeks: true,
    voice: { espeak: 'en-us+m7', pitch: 75, speed: 175 },
    personality: 'mischievous prankster',
  },
  dragon: {
    id: 'dragon', name: 'Sparky', role: 'creature',
    accessory: 'horns', accent: '#3dbb3d', height: 1.15, creature: true,
    eyeStyle: 'determined', brows: 'thick', cheeks: true,
    voice: { espeak: 'en-us+m5', pitch: 20, speed: 140 },
    personality: 'a tiny dragon who thinks he is huge',
  },
};

export const NARRATOR_VOICES = {
  storyteller: { espeak: 'en-us+m3', pitch: 45, speed: 160, label: 'Storyteller (male)' },
  storytellerF: { espeak: 'en-us+f4', pitch: 55, speed: 160, label: 'Storyteller (female)' },
  british: { espeak: 'en-gb-x-rp+m3', pitch: 40, speed: 155, label: 'British narrator' },
  energetic: { espeak: 'en-us+m7', pitch: 60, speed: 180, label: 'Energetic' },
};

export function getCharacter(id) {
  const c = CHARACTER_LIBRARY[id];
  if (!c) throw new Error(`Unknown character "${id}"`);
  return c;
}

// ---------------------------------------------------------------------------
// Blocky (game-avatar style) cast. Original designs: every character has a
// fixed outfit, hair and voice so they look identical in every scene.
export const BLOCKY_CHARACTERS = {
  noah: {
    id: 'noah', name: 'Noah', role: 'hero', style: 'blocky', height: 1.0,
    skin: '#eab48b', shirt: '#2f80ed', shirtDetail: 'stripe', shirtAccent: '#ffffff', pants: '#26334d', shoes: '#f2f2f2',
    hair: '#5a3311', hairStyle: 'spiky', accent: '#2f80ed', eyeStyle: 'round', brows: 'normal', cheeks: false,
    voice: { espeak: 'en-us+m7', pitch: 62, speed: 170 }, personality: 'curious, brave when it counts',
  },
  mia: {
    id: 'mia', name: 'Mia', role: 'friend', style: 'blocky', height: 0.96,
    skin: '#c68a5e', shirt: '#ff5fa2', shirtDetail: 'star', shirtAccent: '#ffe14a', pants: '#3d2e6b', shoes: '#ffffff',
    hair: '#1d1209', hairStyle: 'long', accent: '#ff5fa2', eyeStyle: 'lashes', brows: 'thin', cheeks: true,
    voice: { espeak: 'en-us+f3', pitch: 72, speed: 172 }, personality: 'quick thinker, sarcastic',
  },
  pete: {
    id: 'pete', name: 'Old Pete', role: 'elder', style: 'blocky', height: 0.98,
    skin: '#f1c7a0', shirt: '#c97b3c', shirtDetail: 'overalls', shirtAccent: '#3a5fa0', pants: '#3a5fa0', shoes: '#4a2e18',
    hair: '#e8e8e8', hairStyle: 'default', accent: '#c97b3c', eyeStyle: 'sleepy', brows: 'bushy', cheeks: false,
    voice: { espeak: 'en-gb+m1', pitch: 30, speed: 145 }, personality: 'farmer who has seen everything',
  },
  rook: {
    id: 'rook', name: 'Captain Rook', role: 'guard', style: 'blocky', height: 1.08,
    skin: '#d9a679', shirt: '#7d8794', shirtDetail: 'armor', shirtAccent: '#c0392b', pants: '#4a4f57', shoes: '#2b2b2b',
    hairStyle: 'helmet', accent: '#c0392b', eyeStyle: 'determined', brows: 'thick', cheeks: false,
    voice: { espeak: 'en-gb+m4', pitch: 38, speed: 158 }, personality: 'loud, brave, bad at plans',
  },
  mayor: {
    id: 'mayor', name: 'Mayor Bricks', role: 'mayor', style: 'blocky', height: 1.02,
    skin: '#f0c296', shirt: '#2d2d3a', shirtDetail: 'tie', shirtAccent: '#e74c3c', pants: '#2d2d3a', shoes: '#111',
    hair: '#9a9a9a', hairStyle: 'crown', accent: '#ffc21a', eyeStyle: 'round', brows: 'thick', cheeks: true,
    voice: { espeak: 'en-us+m1', pitch: 35, speed: 150 }, personality: 'proud and easily panicked',
  },
  zed: {
    id: 'zed', name: 'Zed', role: 'prankster', style: 'blocky', height: 0.9,
    skin: '#8d5a3b', shirt: '#27ae60', shirtDetail: 'zip', shirtAccent: '#1e8449', pants: '#1f2a36', shoes: '#e74c3c',
    hairStyle: 'cap', hatColor: '#e74c3c', accent: '#27ae60', eyeStyle: 'round', brows: 'normal', cheeks: false,
    voice: { espeak: 'en-us+m3', pitch: 70, speed: 180 }, personality: 'mischievous, always filming',
  },
};

// Giant creatures (original designs). scale 1 is about 3.5x a character's height.
export const CREATURE_LIBRARY = {
  rex: { id: 'rex', name: 'Gronk', kind: 'creature', model: 'beast', scale: 1, color: '#5f9e3a', belly: '#e8c66a', spikes: '#e2622b', accent: '#5f9e3a', personality: 'huge, loud, secretly a coward' },
  titan: { id: 'titan', name: 'The Shadow Titan', kind: 'creature', model: 'beast', scale: 3.2, color: '#1e1b29', belly: '#2c2838', spikes: '#3a3150', glow: '#ff2a2a', accent: '#ff2a2a', personality: 'unknown' },
};

Object.assign(CHARACTER_LIBRARY, BLOCKY_CHARACTERS, CREATURE_LIBRARY);

// ---------------------------------------------------------------------------
// "In this town" cast (original designs): big cube heads with large cartoon
// faces, one loud signature trait each.
const BIG = { style: 'blocky', faceStyle: 'big', headScale: 1.38 };
export const TOWN_CHARACTERS = {
  dex: {
    ...BIG, id: 'dex', name: 'Dex', role: 'hero', height: 1.0,
    skin: '#f1c49c', shirt: '#7b4fd6', shirtDetail: 'hoodie', shirtAccent: '#6a3fc2', sleeves: 'long', pants: '#2c3e66', shoes: '#ffffff',
    hair: '#1e1a1a', hairStyle: 'flattop', accent: '#7b4fd6', eyeStyle: 'sleepy', brows: 'thick', browRaise: true, freckles: false,
    personality: 'deadpan, has never laughed',
  },
  mayorT: {
    ...BIG, id: 'mayorT', name: 'The Mayor', role: 'mayor', height: 1.08,
    skin: '#f6cfae', shirt: '#2a2a36', shirtDetail: 'suit', shirtAccent: '#d62f3a', sleeves: 'long', pants: '#2a2a36', shoes: '#111111',
    hair: '#cfcfcf', hairStyle: 'topHat', hatColor: '#22222a', accent: '#d62f3a', eyeStyle: 'round', brows: 'bushy', browColor: '#9a9a9a', cheeks: true,
    mustache: '#d8d8d8', mustacheSize: 1.5, personality: 'laughs at his own jokes',
  },
  baker: {
    ...BIG, id: 'baker', name: 'The Baker', role: 'baker', height: 0.98,
    skin: '#e7b48e', shirt: '#ffffff', shirtDetail: 'apron', shirtAccent: '#ff7aa8', pants: '#ffffff', skirt: '#ff7aa8', shoes: '#c2185b',
    hair: '#6b3a1e', hairStyle: 'chefHat', accent: '#ff7aa8', eyeStyle: 'lashes', brows: 'thin', cheeks: true,
    personality: 'laughs at everything',
  },
  gym: {
    ...BIG, id: 'gym', name: 'The Gym Guy', role: 'gym', height: 1.1, bulky: true,
    skin: '#c98b5e', shirt: '#e53935', shirtDetail: 'tank', shirtAccent: '#ffffff', sleeves: 'short', pants: '#222831', shoes: '#ff9800',
    hair: '#f2c94c', hairStyle: 'flattop', accent: '#e53935', eyeStyle: 'determined', brows: 'thick',
    mustache: '#8a5a2b', personality: 'laughs while lifting',
  },
  baby: {
    ...BIG, id: 'baby', name: 'Baby', role: 'baby', height: 0.55, headScale: 1.7,
    skin: '#f6d2b5', shirt: '#9fd8ff', shirtDetail: 'badge', shirtAccent: '#ffd93d', pants: '#ffffff', shoes: '#ffffff',
    hair: '#d9a066', hairStyle: 'baby', accent: '#9fd8ff', eyeStyle: 'round', brows: 'thin', cheeks: true,
    personality: 'giggles nonstop',
  },
  mom: {
    ...BIG, id: 'mom', name: 'Mom', role: 'mom', height: 0.98,
    skin: '#f1c49c', shirt: '#3fb38a', shirtDetail: 'dress', shirtAccent: '#ffffff', pants: '#f1c49c', skirt: '#3fb38a', shoes: '#ffffff',
    hair: '#4a2a16', hairStyle: 'bun', accent: '#3fb38a', eyeStyle: 'lashes', brows: 'thin', cheeks: true,
    personality: 'easily amused',
  },
  grandpa: {
    ...BIG, id: 'grandpa', name: 'Grandpa', role: 'grandpa', height: 0.95,
    skin: '#f2c8a6', shirt: '#4f8a4a', shirtDetail: 'argyle', shirtAccent: '#2f5e2b', sleeves: 'long', pants: '#c8b48a', shoes: '#5a3a22',
    hair: '#ffffff', hairStyle: 'bald', accent: '#4f8a4a', eyeStyle: 'round', brows: 'bushy', browColor: '#e0e0e0', glasses: '#333333',
    beard: '#f4f4f4', personality: 'inventor',
  },
  ava: {
    ...BIG, id: 'ava', name: 'Ava', role: 'kid', height: 0.9,
    skin: '#a86d47', shirt: '#22b5b0', shirtDetail: 'stripes', shirtAccent: '#ffffff', pants: '#3a3f73', shoes: '#ff5c8a',
    hair: '#1b120c', hairStyle: 'bun', accent: '#22b5b0', eyeStyle: 'lashes', brows: 'normal', cheeks: true,
  },
  milo: {
    ...BIG, id: 'milo', name: 'Milo', role: 'kid', height: 0.88,
    skin: '#f3cfa8', shirt: '#ffb300', shirtDetail: 'star', shirtAccent: '#ffffff', pants: '#1f6fb2', shoes: '#ffffff',
    hairStyle: 'cap', hatColor: '#1f6fb2', accent: '#ffb300', eyeStyle: 'round', brows: 'normal', freckles: true,
  },
};
TOWN_CHARACTERS.statue = { ...TOWN_CHARACTERS.dex, id: 'statue', name: 'Statue', stone: '#aeb4bd', height: 1.6 };
Object.assign(CHARACTER_LIBRARY, TOWN_CHARACTERS);
