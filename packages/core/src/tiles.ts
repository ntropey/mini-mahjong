// Deck construction. The standard 144-tile set is 72 pairs:
//   27 suited kinds (dots/bamboo/characters 1..9) x 2 pairs = 54 pairs
//   4 winds + 3 dragons x 2 pairs = 14 pairs
//   seasons (4 tiles -> 2 pairs, any-season matches) + flowers (4 -> 2 pairs) = 4 pairs
import type { SuitId, Tile, TileGroup } from './types.js';

const SUITS: SuitId[] = ['dots', 'bamboo', 'characters'];
const WINDS = ['east', 'south', 'west', 'north'];
const DRAGONS = ['red', 'green', 'white'];

interface PairSpec {
  suit: SuitId;
  rank: number;
  group: TileGroup;
}

/** Ordered list of the 72 standard pairs. Taking the first N yields N matching pairs. */
export function pairSpecs(): PairSpec[] {
  const specs: PairSpec[] = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 9; rank++) {
      specs.push({ suit, rank, group: null });
      specs.push({ suit, rank, group: null }); // 2 pairs of each rank
    }
  }
  for (let i = 0; i < 4; i++) {
    specs.push({ suit: 'wind', rank: i + 1, group: null });
    specs.push({ suit: 'wind', rank: i + 1, group: null });
  }
  for (let i = 0; i < 3; i++) {
    specs.push({ suit: 'dragon', rank: i + 1, group: null });
    specs.push({ suit: 'dragon', rank: i + 1, group: null });
  }
  // seasons: 4 distinct faces, any two match (group key).
  for (let i = 0; i < 2; i++) specs.push({ suit: 'season', rank: 0, group: 'season' });
  // flowers: 4 distinct faces, any two match.
  for (let i = 0; i < 2; i++) specs.push({ suit: 'flower', rank: 0, group: 'flower' });
  return specs;
}

export function matchKeyFor(spec: Pick<PairSpec, 'suit' | 'rank' | 'group'>): string {
  if (spec.group === 'season') return 'season';
  if (spec.group === 'flower') return 'flower';
  return `${spec.suit}-${spec.rank}`;
}

/**
 * Build a deck of `count` tiles (count must be even). Uses the first `count/2`
 * standard pairs, assigning each tile of a pair the same matchKey but distinct
 * season/flower ranks where applicable.
 */
export function buildDeck(count: number): Tile[] {
  if (count % 2 !== 0) throw new Error(`deck count must be even, got ${count}`);
  const specs = pairSpecs();
  const pairsNeeded = count / 2;
  if (pairsNeeded > specs.length) throw new Error(`deck too large: ${count} tiles`);
  const tiles: Tile[] = [];
  let seasonIdx = 0;
  let flowerIdx = 0;
  for (let p = 0; p < pairsNeeded; p++) {
    const spec = specs[p];
    const mk = matchKeyFor(spec);
    let rankA = spec.rank;
    let rankB = spec.rank;
    if (spec.group === 'season') {
      rankA = seasonIdx + 1;
      rankB = seasonIdx + 2;
      seasonIdx = (seasonIdx + 2) % 4;
    } else if (spec.group === 'flower') {
      rankA = flowerIdx + 1;
      rankB = flowerIdx + 2;
      flowerIdx = (flowerIdx + 2) % 4;
    }
    tiles.push({ id: tiles.length, matchKey: mk, suit: spec.suit, rank: rankA, group: spec.group });
    tiles.push({ id: tiles.length, matchKey: mk, suit: spec.suit, rank: rankB, group: spec.group });
  }
  return tiles;
}

export const DECK_SIZE = 144;
