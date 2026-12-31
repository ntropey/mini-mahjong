// roles: pure tile/board/game types shared across @mahjong/core.
// No DOM, no Node APIs.

export type SuitId = 'dots' | 'bamboo' | 'characters' | 'wind' | 'dragon' | 'season' | 'flower';

export type TileGroup = 'season' | 'flower' | null;

export interface Tile {
  /** unique instance id (index into the original deck) */
  id: number;
  /** two tiles match iff matchKey equal. seasons share one key; flowers share one key. */
  matchKey: string;
  suit: SuitId;
  /** 1..9 for suited, 1..4 for winds/seasons/flowers, 1..3 for dragons */
  rank: number;
  /** 'season' | 'flower' for those, else null */
  group: TileGroup;
}

/** A tile position in the half-offset grid. x, y, z are integers. */
export interface Cell {
  x: number;
  y: number;
  z: number;
}

export type CellKey = string; // `${x},${y},${z}`

export interface Move {
  a: CellKey;
  b: CellKey;
  aTile: Tile;
  bTile: Tile;
}

export interface GameSettings {
  theme: string; // 'classic' | 'simple'
  layout: string; // 'turtle' | ...
}

export interface GameState {
  version: number;
  layout: string;
  cells: Cell[];
  /** remaining tiles on board, keyed by cell key */
  tiles: Record<CellKey, Tile>;
  selected: CellKey | null;
  history: Move[];
  settings: GameSettings;
}

export const cellKey = (x: number, y: number, z: number): CellKey => `${x},${y},${z}`;
