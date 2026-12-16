// Difference generation and click judging: pure logic, no DOM, so the
// rules test can prove every generated round is solvable — the mutated
// object list differs from the original at exactly the chosen objects,
// each change is visible, and no two changes share a click radius.
import { makeRng, shuffle } from './random.js';
import { FLIPPABLE, PALETTE } from './objects.js';

export const MUTATION_TYPES = ['color', 'vanish', 'grow', 'shrink', 'flip', 'mark', 'shift'];

// Choose `count` objects to change. Centres stay at least 96px apart so
// one click can never be ambiguous between two differences.
export function chooseDifferences(items, count, seed) {
  const rng = makeRng(seed * 31 + count * 1013 + 7);
  const order = shuffle(rng, items);
  const types = shuffle(rng, MUTATION_TYPES);
  const chosen = [];
  for (const item of order) {
    if (chosen.length >= count) break;
    if (chosen.some((d) => Math.hypot(d.x - item.x, d.y - item.y) < 96)) continue;
    let type = types[chosen.length % types.length];
    if (type === 'flip' && !FLIPPABLE.has(item.kind)) type = 'mark';
    chosen.push({ itemId: item.id, kind: item.kind, x: item.x, y: item.y, type, found: false });
  }
  return chosen;
}

// The right-hand panel's object list: originals with mutations applied.
// A vanished object is omitted; everything else keeps its identity so
// the test can diff the two lists object by object.
export function mutatedItems(items, differences, seed) {
  const rng = makeRng(seed * 131 + 5);
  const byId = new Map(differences.map((d) => [d.itemId, d]));
  const out = [];
  for (const item of items) {
    const diff = byId.get(item.id);
    if (!diff) { out.push(item); continue; }
    if (diff.type === 'vanish') continue;
    const copy = { ...item };
    if (diff.type === 'color') {
      let next = Math.floor(rng() * PALETTE.length);
      if (next === item.c) next = (next + 5) % PALETTE.length;
      copy.c = next;
    } else if (diff.type === 'grow') copy.s = item.s * 1.42;
    else if (diff.type === 'shrink') copy.s = item.s * 0.6;
    else if (diff.type === 'flip') copy.flip = !item.flip;
    else if (diff.type === 'mark') copy.extra = !item.extra;
    else if (diff.type === 'shift') { copy.x = item.x + 22; copy.y = item.y - 14; }
    out.push(copy);
  }
  return out;
}

// Judge a click in panel coordinates. Returns the nearest unfound
// difference inside the radius, or null for a miss.
export function judgeClick(differences, x, y, radius) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of differences) {
    if (diff.found) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= radius && dist < bestDist) { best = diff; bestDist = dist; }
  }
  return best;
}

export function remainingCount(differences) {
  return differences.filter((d) => !d.found).length;
}
