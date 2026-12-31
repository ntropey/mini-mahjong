// Layouts: height maps (15 cols x 8 rows) -> half-offset model-B cells (x,y,z).
// A height h at (x,y) yields cells (x,y,0..h-1). Height maps are inherently
// floater-free and produce valid diagonal coverage.
import type { Cell } from './types.js';

type HeightMap = number[][];

/** The classic turtle, 144 cells. */
const TURTLE: HeightMap = [
  [0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 3, 4, 3, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 1, 3, 4, 4, 4, 3, 1, 0, 0, 0, 0],
  [2, 2, 1, 2, 3, 4, 4, 4, 4, 4, 3, 2, 1, 0, 0],
  [2, 2, 1, 2, 3, 4, 4, 4, 4, 4, 3, 2, 1, 0, 0],
  [0, 0, 0, 0, 1, 3, 4, 4, 4, 3, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 3, 4, 3, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0],
];

/** A symmetric pagoda (nested diamonds) as a second classic shape. 128 cells. */
const PAGODA: HeightMap = [
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0],
  [0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 3, 2, 1, 0, 0],
  [0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 3, 2, 1, 0, 0],
  [0, 0, 0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0],
  [0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0],
];

const LAYOUTS: Record<string, HeightMap> = {
  turtle: TURTLE,
  pagoda: PAGODA,
};

export function layoutNames(): string[] {
  return Object.keys(LAYOUTS);
}

/** Expand a height map into model-B cells (x, y, z for z < height). */
export function cellsForHeightMap(map: HeightMap): Cell[] {
  const cells: Cell[] = [];
  for (let y = 0; y < map.length; y++) {
    const row = map[y];
    for (let x = 0; x < row.length; x++) {
      const h = row[x];
      for (let z = 0; z < h; z++) cells.push({ x, y, z });
    }
  }
  return cells;
}

export function cellsForLayout(name: string): Cell[] {
  const map = LAYOUTS[name];
  if (!map) throw new Error(`unknown layout: ${name}`);
  return cellsForHeightMap(map);
}

/** Bounds of a layout, used by rendering to size the board. */
export function layoutBounds(cells: Cell[]): { maxX: number; maxY: number; maxZ: number } {
  let maxX = 0;
  let maxY = 0;
  let maxZ = 0;
  for (const c of cells) {
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
    if (c.z > maxZ) maxZ = c.z;
  }
  return { maxX, maxY, maxZ };
}
