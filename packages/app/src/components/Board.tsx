import { useEffect, useMemo, useRef, useState } from 'react';
import type { CellKey, GameState } from '@mahjong/core';
import { cellKey, isFree, occupiedSet, layoutBounds } from '@mahjong/core';
import { TileButton } from './TileButton';

interface Props {
  state: GameState;
  theme: string;
  selected: CellKey | null;
  hintPair: [CellKey, CellKey] | null;
  onTap: (key: CellKey) => void;
}

export function Board({ state, theme, selected, hintPair, onTap }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setView({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const occupied = useMemo(() => occupiedSet(state), [state]);
  const bounds = useMemo(() => layoutBounds(state.cells), [state.cells]);

  const unitsX = bounds.maxX + 1 + bounds.maxZ * 0.5;
  const unitsY = bounds.maxY + 1 + bounds.maxZ * 0.5;
  const pad = 10;
  const fallback = typeof window !== 'undefined' ? window.innerWidth : 360;
  const availW = view.w > 0 ? view.w : fallback;
  const availH = view.h > 0 ? view.h : fallback;
  const tileSize = Math.max(
    10,
    Math.floor(Math.min((availW - pad * 2) / unitsX, (availH - pad * 2) / unitsY)),
  );
  const boardW = unitsX * tileSize;
  const boardH = unitsY * tileSize;

  return (
    <div className="board-wrap" ref={wrapRef}>
      <div className="board" style={{ position: 'relative', width: boardW, height: boardH }}>
        {state.cells.map((c) => {
          const key = cellKey(c.x, c.y, c.z);
          const tile = state.tiles[key];
          if (!tile) return null;
          const free = isFree(c, occupied);
          const isSel = selected === key;
          const isHint = hintPair !== null && (hintPair[0] === key || hintPair[1] === key);
          return (
            <TileButton
              key={key}
              tile={tile}
              cellKey={key}
              free={free}
              selected={isSel}
              hint={isHint}
              theme={theme}
              size={tileSize}
              x={(c.x + c.z * 0.5) * tileSize}
              y={(c.y + c.z * 0.5) * tileSize}
              z={c.z}
              onTap={onTap}
            />
          );
        })}
      </div>
    </div>
  );
}
