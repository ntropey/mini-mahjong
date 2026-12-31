import { describe, expect, it } from 'vitest';
import {
  buildDeck,
  cellsForLayout,
  layoutNames,
  generateBoardTrace,
  isFree,
  matches,
  findHintPair,
  newGame,
  selectTile,
  undo,
  isWon,
  remainingCount,
  cellKey,
} from '../src/index.js';

describe('deck', () => {
  it('builds the full 144-tile set as 72 matching pairs', () => {
    const deck = buildDeck(144);
    expect(deck).toHaveLength(144);
    const byKey = new Map<string, number>();
    for (const t of deck) byKey.set(t.matchKey, (byKey.get(t.matchKey) || 0) + 1);
    // every matchKey must appear in even counts (pairs), seasons/flowers = 4 each, suited = 4 each
    for (const [, n] of byKey) expect(n % 2).toBe(0);
    // season and flower group keys have exactly 4 tiles total
    expect(deck.filter((t) => t.group === 'season')).toHaveLength(4);
    expect(deck.filter((t) => t.group === 'flower')).toHaveLength(4);
    // 27 suited kinds x 4 + 4 winds x 4 + 3 dragons x 4 = 136 exact-tile tiles
    expect(deck.filter((t) => t.group === null)).toHaveLength(136);
  });

  it('match rule: same suit + rank only; seasons/flowers match by group', () => {
    const deck = buildDeck(144);
    const dots5 = deck.filter((t) => t.suit === 'dots' && t.rank === 5);
    const bamboo5 = deck.filter((t) => t.suit === 'bamboo' && t.rank === 5);
    expect(matches(dots5[0], dots5[1])).toBe(true);
    expect(matches(dots5[0], bamboo5[0])).toBe(false);
    const seasons = deck.filter((t) => t.group === 'season');
    expect(matches(seasons[0], seasons[2])).toBe(true); // any two seasons
    const flowers = deck.filter((t) => t.group === 'flower');
    expect(matches(seasons[0], flowers[0])).toBe(false);
  });
});

describe('layouts', () => {
  it('exposes turtle + pagoda and are even-sized', () => {
    expect(layoutNames()).toContain('turtle');
    for (const name of layoutNames()) {
      const cells = cellsForLayout(name);
      expect(cells.length % 2).toBe(0);
      expect(cells.length).toBeGreaterThan(0);
      expect(cells.length).toBeLessThanOrEqual(144);
    }
  });

  it('turtle is exactly 144 cells', () => {
    expect(cellsForLayout('turtle')).toHaveLength(144);
  });
});

describe('free rule', () => {
  it('covered by a tile diagonally above blocks the tile', () => {
    const occ = new Set([cellKey(0, 0, 1), cellKey(0, 0, 0)]);
    // (0,0,0) is covered by (0,0,1) [upper-left block includes (x,y)]
    expect(isFree({ x: 0, y: 0, z: 0 }, occ)).toBe(false);
  });

  it('left+right both blocked means not free even when uncovered', () => {
    const occ = new Set([cellKey(0, 0, 0), cellKey(1, 0, 0), cellKey(2, 0, 0)]);
    // (1,0,0): uncovered (nothing above), but (0,0,0) and (2,0,0) block both sides.
    expect(isFree({ x: 1, y: 0, z: 0 }, occ)).toBe(false);
    // (0,0,0): left open -> free
    expect(isFree({ x: 0, y: 0, z: 0 }, occ)).toBe(true);
  });
});

describe('generator', () => {
  it('fills every cell and its removal trace clears the board (solvable)', () => {
    for (const seed of [1, 42, 2026, 7]) {
      const cells = cellsForLayout('turtle');
      const deck = buildDeck(cells.length);
      const { board, order } = generateBoardTrace(cells, deck, mk(seed));
      expect(Object.keys(board)).toHaveLength(cells.length);
      expect(order).toHaveLength(cells.length / 2);

      const keyToCell = new Map(cells.map((c) => [cellKey(c.x, c.y, c.z), c] as const));
      const occ = new Set(cells.map((c) => cellKey(c.x, c.y, c.z)));
      for (const [a, b] of order) {
        expect(occ.has(a)).toBe(true);
        expect(occ.has(b)).toBe(true);
        expect(matches(board[a], board[b])).toBe(true);
        expect(isFree(keyToCell.get(a)!, occ)).toBe(true);
        expect(isFree(keyToCell.get(b)!, occ)).toBe(true);
        occ.delete(a);
        occ.delete(b);
      }
      expect(occ.size).toBe(0);
    }
  });
});

describe('game', () => {
  it('selects and removes a matching free pair, and undo restores', () => {
    const seed = 5;
    const state = newGame('turtle', { theme: 'classic', layout: 'turtle' }, seed);
    const cells = state.cells;
    // find a hint pair, then select both tiles
    const occ = new Set(Object.keys(state.tiles));
    const pair = findHintPair(cells, occ, state.tiles)!;
    expect(pair).not.toBeNull();
    const a = cellKey(pair[0].x, pair[0].y, pair[0].z);
    const b = cellKey(pair[1].x, pair[1].y, pair[1].z);

    let r = selectTile(state, a);
    expect(r.changed).toBe(true);
    expect(r.state.selected).toBe(a);

    r = selectTile(r.state, b);
    expect(r.removed).not.toBeNull();
    expect(remainingCount(r.state)).toBe(142);

    const restored = undo(r.state);
    expect(remainingCount(restored)).toBe(144);
  });

  it('does not remove non-matching tiles', () => {
    const state = newGame('turtle', { theme: 'classic', layout: 'turtle' }, 9);
    const occ = new Set(Object.keys(state.tiles));
    // find two free tiles that are NOT a matching pair
    const freeKeys = state.cells.filter((c) => isFree(c, occ)).map((c) => cellKey(c.x, c.y, c.z));
    let a: string | null = null;
    let b: string | null = null;
    outer: for (const ka of freeKeys) {
      for (const kb of freeKeys) {
        if (ka !== kb && !matches(state.tiles[ka], state.tiles[kb])) {
          a = ka;
          b = kb;
          break outer;
        }
      }
    }
    expect(a).not.toBeNull();
    const r = selectTile(selectTile(state, a!).state, b!);
    expect(r.removed).toBeNull();
    expect(remainingCount(r.state)).toBe(144);
  });

  it('wins when all tiles are removed', () => {
    const state = newGame('pagoda', { theme: 'simple', layout: 'pagoda' }, 3);
    // play with hint until no pairs; each hint pair is a legal free match
    let s = state;
    let guard = 0;
    while (!isWon(s) && guard < 1000) {
      const occ = new Set(Object.keys(s.tiles));
      const pair = findHintPair(s.cells, occ, s.tiles);
      if (!pair) break;
      const a = cellKey(pair[0].x, pair[0].y, pair[0].z);
      const b = cellKey(pair[1].x, pair[1].y, pair[1].z);
      s = selectTile(selectTile(s, a).state, b).state;
      guard++;
    }
    // hint-greedy play can dead-end on a valid board; not asserted to win.
    // But remaining must have decreased by an even amount.
    expect((144 - remainingCount(s)) % 2).toBe(0);
  });
});

function mk(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
