// Round ladder and scoring for The Clockmaker's Attic.
// Eight rounds revisit four scenes; differences grow 5 -> 12 while the
// click radius tightens and the clock shrinks, so the hunt stays fair
// (every change is a whole object) but never gets easy.
export const PANEL_W = 580;
export const PANEL_H = 500;
export const LEFT_X = 36;
export const RIGHT_X = 664;
export const PANEL_Y = 118;

export const ROUNDS = [
  { scene: 0, diffs: 5,  seconds: 150, radius: 46, hints: 3 },
  { scene: 1, diffs: 6,  seconds: 150, radius: 44, hints: 3 },
  { scene: 2, diffs: 7,  seconds: 145, radius: 42, hints: 3 },
  { scene: 3, diffs: 8,  seconds: 145, radius: 40, hints: 3 },
  { scene: 0, diffs: 9,  seconds: 140, radius: 38, hints: 2 },
  { scene: 1, diffs: 10, seconds: 140, radius: 36, hints: 2 },
  { scene: 2, diffs: 11, seconds: 135, radius: 34, hints: 2 },
  { scene: 3, diffs: 12, seconds: 135, radius: 32, hints: 2 },
];

export const SCORE = {
  find: 100,
  comboStep: 25,
  hintCost: 150,
  wrongSeconds: 5,
  timeBonusPerSecond: 4,
};

export const SCENE_NAMES = [
  "The Clockmaker's Workshop",
  'Alpine Station, First Snow',
  'The Botanical Glasshouse',
  'Observatory Above the Clouds',
];
