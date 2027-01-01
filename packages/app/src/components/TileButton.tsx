import type { CellKey, Tile } from '@mahjong/core';
import { TileFace, type MahjongSuit, type MahjongGroup } from '../theme/facets';

interface Props {
  tile: Tile;
  cellKey: CellKey;
  free: boolean;
  selected: boolean;
  hint: boolean;
  theme: string;
  width: number;
  height: number;
  x: number; // pixel left
  y: number; // pixel top
  z: number; // layer (drives z-index)
  onTap: (key: CellKey) => void;
}

function faceProps(tile: Tile): { suit: MahjongSuit; rank: number; group: MahjongGroup | null } {
  if (tile.group === 'season') return { suit: 'dots', rank: tile.rank, group: 'season' };
  if (tile.group === 'flower') return { suit: 'dots', rank: tile.rank, group: 'flower' };
  return { suit: tile.suit as MahjongSuit, rank: tile.rank, group: null };
}

export function TileButton({ tile, cellKey, free, selected, hint, theme, width, height, x, y, z, onTap }: Props) {
  const { suit, rank, group } = faceProps(tile);
  const classes = ['tile'];
  classes.push(free ? 'tile--free' : 'tile--blocked');
  if (selected) classes.push('tile--selected');
  if (hint) classes.push('tile--matched');
  return (
    <button
      type="button"
      className={classes.join(' ')}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        zIndex: z + 1,
      }}
      aria-label={`${rank} ${suit}`}
      aria-pressed={selected}
      onClick={() => onTap(cellKey)}
    >
      <TileFace
        suit={suit}
        rank={rank}
        group={group}
        theme={theme === 'simple' ? 'simple' : 'classic'}
        size={Math.max(Math.min(width, height) * 0.78, 12)}
      />
    </button>
  );
}
