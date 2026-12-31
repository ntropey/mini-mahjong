// Board geometry + the solvability-preserving reverse-play generator + hint/undo primitives.
// Pure TypeScript, no DOM/Node.
import type { Cell, CellKey, Tile } from './types.js';
import { cellKey } from './types.js';
import { shuffle } from './rng.js';

type Occupied = Set<CellKey>;

/** covered iff a tile at z+1 sits in the 2x2 upper-left block {(x-1,y-1),(x-1,y),(x,y-1),(x,y)}. */
export function isCovered(x: number, y: number, z: number, occupied: Occupied): boolean {
  return (
    occupied.has(cellKey(x - 1, y - 1, z + 1)) ||
    occupied.has(cellKey(x - 1, y, z + 1)) ||
    occupied.has(cellKey(x, y - 1, z + 1)) ||
    occupied.has(cellKey(x, y, z + 1))
  );
}

export function isBlockedLeft(x: number, y: number, z: number, occupied: Occupied): boolean {
  return occupied.has(cellKey(x - 1, y, z));
}

export function isBlockedRight(x: number, y: number, z: number, occupied: Occupied): boolean {
  return occupied.has(cellKey(x + 1, y, z));
}

/** A tile is free iff not covered AND has at least one open (left or right) side. */
export function isFree(cell: Cell, occupied: Occupied): boolean {
  const { x, y, z } = cell;
  if (isCovered(x, y, z, occupied)) return false;
  return !isBlockedLeft(x, y, z, occupied) || !isBlockedRight(x, y, z, occupied);
}

export function freeCells(cells: Cell[], occupied: Occupied): Cell[] {
  return cells.filter((c) => occupied.has(cellKey(c.x, c.y, c.z)) && isFree(c, occupied));
}

export function matches(a: Tile, b: Tile): boolean {
  return a.matchKey === b.matchKey;
}

/**
 * Generate a solvable board by reverse-play: start with all cells occupied,
 * repeatedly remove a matching pair from two currently-free cells. The reverse
 * of the removal order is a valid full solution, so the board is always solvable.
 */
export interface GeneratedBoard {
  board: Record<CellKey, Tile>;
  /** removal order (reverse of placement): each pair was free + matched when removed. */
  order: [CellKey, CellKey][];
}

export function generateBoard(
  cells: Cell[],
  tiles: Tile[],
  rng: () => number,
  retries = 24,
): Record<CellKey, Tile> {
  if (tiles.length !== cells.length) {
    throw new Error(`tile/cell count mismatch: ${tiles.length} vs ${cells.length}`);
  }
  for (let attempt = 0; attempt < retries; attempt++) {
    const result = tryGenerate(cells, tiles, rng);
    if (result) return result.board;
  }
  throw new Error('generateBoard failed after retries (layout not reverse-peelable)');
}

/** Like generateBoard but also returns the removal trace (used to verify solvability). */
export function generateBoardTrace(
  cells: Cell[],
  tiles: Tile[],
  rng: () => number,
  retries = 24,
): GeneratedBoard {
  if (tiles.length !== cells.length) {
    throw new Error(`tile/cell count mismatch: ${tiles.length} vs ${cells.length}`);
  }
  for (let attempt = 0; attempt < retries; attempt++) {
    const result = tryGenerate(cells, tiles, rng);
    if (result) return result;
  }
  throw new Error('generateBoard failed after retries (layout not reverse-peelable)');
}

function tryGenerate(
  cells: Cell[],
  tiles: Tile[],
  rng: () => number,
): GeneratedBoard | null {
  const occupied: Occupied = new Set(cells.map((c) => cellKey(c.x, c.y, c.z)));
  // Pair up tiles in their natural deck order (buildDeck yields adjacent pairs).
  const pairs: [Tile, Tile][] = [];
  for (let i = 0; i < tiles.length; i += 2) pairs.push([tiles[i], tiles[i + 1]]);
  const shuffledPairs = shuffle(pairs, rng);

  const board: Record<CellKey, Tile> = {};
  const order: [CellKey, CellKey][] = [];

  for (const [aTile, bTile] of shuffledPairs) {
    const free = freeCells(cells, occupied);
    // Geometric stall: fewer than two simultaneously-free cells means this attempt
    // cannot be peeled in pairs; retry with a fresh shuffle.
    if (free.length < 2) return null;
    const picked = shuffle(free, rng);
    const ca = picked[0];
    const cb = picked[1];
    const ka = cellKey(ca.x, ca.y, ca.z);
    const kb = cellKey(cb.x, cb.y, cb.z);
    board[ka] = aTile;
    board[kb] = bTile;
    order.push([ka, kb]);
    occupied.delete(ka);
    occupied.delete(kb);
  }
  return { board, order };
}

/** Find a matching pair among free tiles, for the Hint button. */
export function findHintPair(
  cells: Cell[],
  occupied: Occupied,
  board: Record<CellKey, Tile>,
): [Cell, Cell] | null {
  const free = freeCells(cells, occupied);
  for (let i = 0; i < free.length; i++) {
    for (let j = i + 1; j < free.length; j++) {
      const a = free[i];
      const b = free[j];
      if (matches(board[cellKey(a.x, a.y, a.z)], board[cellKey(b.x, b.y, b.z)])) {
        return [a, b];
      }
    }
  }
  return null;
}

/** True when no matching free pair exists but tiles remain (immediate dead end). */
export function isDeadEnd(
  cells: Cell[],
  occupied: Occupied,
  board: Record<CellKey, Tile>,
): boolean {
  if (occupied.size === 0) return false;
  return findHintPair(cells, occupied, board) === null;
}
