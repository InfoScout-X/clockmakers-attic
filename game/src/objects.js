// Scene compositions: each scene is a shelf-and-row arrangement of about
// forty named objects. Both panels draw the same object list; the right
// panel applies the round's mutations, so a difference is always a whole
// object changed, never a stray pixel.
import { makeRng, pick, range } from './random.js';

export const PALETTE = [
  '#e4572e', '#f2a541', '#d9c441', '#7fb069', '#2a9d8f', '#3a86ff',
  '#8338ec', '#ff5d8f', '#e8e3d9', '#8a5a44', '#264653', '#ef476f',
];

// Object kinds that read clearly when mirrored; a flip mutation on any
// other kind is converted to a marking mutation by differences.js.
export const FLIPPABLE = new Set([
  'bird', 'butterfly', 'key', 'umbrella', 'teapot', 'can', 'planet',
  'hat', 'sign', 'lamp', 'cat', 'sailboat',
]);

const SCENE_KINDS = [
  // Clockmaker's workshop: clocks, gears and the tools between them.
  ['clock', 'gear', 'book', 'bottle', 'lamp', 'key', 'mug', 'candle',
   'gear', 'clock', 'teapot', 'book', 'hat', 'bottle', 'gear', 'cat',
   'lamp', 'mug', 'clock', 'key', 'book', 'candle', 'gear', 'bottle',
   'teapot', 'hat', 'clock', 'gear', 'lamp', 'book', 'mug', 'key',
   'cat', 'bottle', 'candle', 'gear', 'clock', 'book', 'lamp', 'mug'],
  // Alpine station: luggage, signs, pines and waiting birds.
  ['sign', 'pine', 'bird', 'suitcase', 'lantern', 'pine', 'hat', 'bird',
   'suitcase', 'lantern', 'sign', 'mug', 'pine', 'umbrella', 'bird', 'suitcase',
   'clock', 'pine', 'lantern', 'book', 'bird', 'suitcase', 'sign', 'pine',
   'umbrella', 'cat', 'lantern', 'suitcase', 'pine', 'bird', 'hat', 'sign',
   'suitcase', 'pine', 'mug', 'lantern', 'bird', 'book', 'pine', 'suitcase'],
  // Botanical glasshouse: pots, blooms and things with wings.
  ['plant', 'flower', 'butterfly', 'mushroom', 'can', 'flower', 'plant', 'bird',
   'flower', 'plant', 'mushroom', 'butterfly', 'can', 'flower', 'plant', 'cat',
   'butterfly', 'flower', 'plant', 'mushroom', 'flower', 'can', 'bird', 'plant',
   'plant', 'mushroom', 'flower', 'butterfly', 'plant', 'flower', 'can', 'mushroom',
   'flower', 'plant', 'butterfly', 'bird', 'mushroom', 'flower', 'plant', 'can'],
  // Observatory: planets, stars and instruments for watching them.
  ['planet', 'star', 'book', 'globe', 'candle', 'star', 'planet', 'lamp',
   'star', 'globe', 'planet', 'book', 'mug', 'star', 'candle', 'planet',
   'book', 'planet', 'star', 'lamp', 'globe', 'star', 'planet', 'cat',
   'candle', 'star', 'planet', 'book', 'globe', 'planet', 'star', 'lamp',
   'planet', 'book', 'star', 'globe', 'candle', 'planet', 'star', 'mug'],
];

// Lay a scene's forty objects on an 8 x 5 lattice with seeded jitter.
// The lattice keeps objects from overlapping, which is what makes every
// generated difference individually clickable and fair.
export function buildScene(sceneIndex, seed) {
  const rng = makeRng(seed * 7919 + sceneIndex * 104729 + 17);
  const kinds = SCENE_KINDS[sceneIndex];
  return kinds.map((kind, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    return {
      id: i,
      kind,
      x: 46 + col * 69 + range(rng, -8, 8),
      y: 60 + row * 96 + range(rng, -7, 7),
      s: range(rng, 26, 34),
      c: Math.floor(rng() * PALETTE.length),
      flip: rng() < 0.5,
      extra: rng() < 0.3,
      spin: range(rng, -0.14, 0.14),
    };
  });
}

export function sceneKindCount(sceneIndex) {
  return SCENE_KINDS[sceneIndex].length;
}

export { pick };
