// Game state: new game, select/remove, undo, hint, reshuffle. Pure functions.
import type { Cell, CellKey, GameSettings, GameState, Move, Tile } from './types.js';
import { cellKey } from './types.js';
import { buildDeck } from './tiles.js';
import { cellsForLayout } from './layouts.js';
import { generateBoard, isFree, matches } from './board.js';
import { mulberry32, shuffle } from './rng.js';
import type { Rng } from './rng.js';

export const STATE_VERSION = 1;

export function occupiedSet(state: GameState): Set<CellKey> {
  return new Set(Object.keys(state.tiles));
}

export function newGame(
  layout: string,
  settings: GameSettings,
  seed: number,
): GameState {
  const cells = cellsForLayout(layout);
  const tiles = buildDeck(cells.length);
  const board = generateBoard(cells, tiles, mulberry(seed));
  return {
    version: STATE_VERSION,
    layout,
    cells,
    tiles: board,
    selected: null,
    history: [],
    settings,
  };
}

function mulberry(seed: number): Rng {
  return mulberry32(seed);
}

export function isCellFree(state: GameState, key: CellKey): boolean {
  const cell = state.cells.find((c) => cellKey(c.x, c.y, c.z) === key);
  if (!cell) return false;
  return isFree(cell, occupiedSet(state));
}

export interface SelectResult {
  state: GameState;
  /** a pair was matched and removed */
  removed: Move | null;
  /** selection changed */
  changed: boolean;
}

/**
 * Click/tap a tile. Only free tiles are selectable. Selecting two matching free
 * tiles removes them. Selecting a non-match moves the selection.
 */
export function selectTile(state: GameState, key: CellKey): SelectResult {
  if (!state.tiles[key]) return { state, removed: null, changed: false };
  if (!isCellFree(state, key)) return { state, removed: null, changed: false };

  const selected = state.selected;
  if (selected === key) {
    return { state: { ...state, selected: null }, removed: null, changed: true };
  }

  if (selected && matches(state.tiles[selected], state.tiles[key])) {
    const aTile = state.tiles[selected];
    const bTile = state.tiles[key];
    const move: Move = { a: selected, b: key, aTile, bTile };
    const tiles = { ...state.tiles };
    delete tiles[selected];
    delete tiles[key];
    const history = [...state.history, move];
    return {
      state: { ...state, tiles, selected: null, history },
      removed: move,
      changed: true,
    };
  }

  return { state: { ...state, selected: key }, removed: null, changed: true };
}

export function undo(state: GameState): GameState {
  if (state.history.length === 0) return state;
  const history = state.history.slice(0, -1);
  const last = state.history[state.history.length - 1];
  const tiles = { ...state.tiles };
  tiles[last.a] = last.aTile;
  tiles[last.b] = last.bTile;
  return { ...state, tiles, history, selected: null };
}

/** Reassign faces among the remaining tiles (does not guarantee solvability). */
export function reshuffleRemaining(state: GameState, seed: number): GameState {
  const rng = mulberry(seed);
  const keys = Object.keys(state.tiles);
  const faces = keys.map((k) => state.tiles[k]);
  const shuffledFaces = shuffle(faces, rng);
  const tiles: Record<CellKey, Tile> = {};
  for (let i = 0; i < keys.length; i++) {
    tiles[keys[i]] = shuffledFaces[i];
  }
  return { ...state, tiles, selected: null };
}

export function remainingCount(state: GameState): number {
  return Object.keys(state.tiles).length;
}

export function isWon(state: GameState): boolean {
  return remainingCount(state) === 0;
}

/** Remove two cells at once helper (used by tests and the app to load hints). */
export function removePair(state: GameState, a: CellKey, b: CellKey): GameState {
  if (!state.tiles[a] || !state.tiles[b]) return state;
  if (!matches(state.tiles[a], state.tiles[b])) return state;
  const move: Move = { a, b, aTile: state.tiles[a], bTile: state.tiles[b] };
  const tiles = { ...state.tiles };
  delete tiles[a];
  delete tiles[b];
  return { ...state, tiles, selected: null, history: [...state.history, move] };
}

export type { Cell, CellKey, GameSettings, GameState, Move, Tile };
