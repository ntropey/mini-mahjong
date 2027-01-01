import { useEffect, useMemo, useRef, useState } from 'react';
import type { CellKey, GameState } from '@mahjong/core';
import { cellKey, isFree, occupiedSet, layoutBounds } from '@mahjong/core';
import { TileButton } from './TileButton';

const TILE_ASPECT = 1.32;
const MIN_TILE_W = 32;
const MAX_TILE_W = 56;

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
  const pad = 4;
  const fallback = typeof window !== 'undefined' ? window.innerWidth : 360;
  const availW = view.w > 0 ? view.w : fallback;
  const availH = view.h > 0 ? view.h : fallback;
  const fitW = (availW - pad * 2) / unitsX;
  const fitH = (availH - pad * 2) / (unitsY * TILE_ASPECT);
  const tileW = Math.max(MIN_TILE_W, Math.min(MAX_TILE_W, Math.floor(Math.min(fitW, fitH))));
  const tileH = Math.round(tileW * TILE_ASPECT);
  const boardW = unitsX * tileW;
  const boardH = unitsY * tileH;

  const lastCenteredKey = useRef('');
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const key = `${state.layout}:${tileW}x${tileH}:${view.w}x${view.h}`;
    if (lastCenteredKey.current === key) return;
    lastCenteredKey.current = key;
    requestAnimationFrame(() => {
      const maxLeft = el.scrollWidth - el.clientWidth;
      const maxTop = el.scrollHeight - el.clientHeight;
      if (maxLeft > 0) el.scrollLeft = maxLeft / 2;
      if (maxTop > 0) el.scrollTop = maxTop / 2;
    });
  }, [state.layout, tileW, tileH, view.w, view.h]);

  return (
    <div className="board-wrap" ref={wrapRef}>
      <div className="board" style={{ position: 'relative', width: boardW, height: boardH, flex: '0 0 auto', margin: 'auto' }}>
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
              width={tileW}
              height={tileH}
              x={(c.x + c.z * 0.5) * tileW}
              y={(c.y + c.z * 0.5) * tileH}
              z={c.z}
              onTap={onTap}
            />
          );
        })}
      </div>
    </div>
  );
}
