import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CellKey, GameSettings, GameState } from '@mahjong/core';
import {
  newGame,
  selectTile,
  undo as undoMove,
  reshuffleRemaining,
  findHintPair,
  isWon,
  remainingCount,
  occupiedSet,
  isDeadEnd,
  cellKey,
} from '@mahjong/core';
import * as store from './store';

export interface UseGame {
  state: GameState;
  settings: GameSettings;
  dark: boolean;
  hintPair: [CellKey, CellKey] | null;
  won: boolean;
  deadEnd: boolean;
  remaining: number;
  moves: number;
  canUndo: boolean;
  tap: (key: CellKey) => void;
  undo: () => void;
  hint: () => void;
  reshuffle: () => void;
  newBoard: (layout?: string) => void;
  setTheme: (theme: string) => void;
  setLayout: (layout: string) => void;
  toggleDark: () => void;
}

function freshSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}

export function useMahjongGame(): UseGame {
  const seed = useMemo(freshSeed, []);
  const [settings, setSettings] = useState<GameSettings>(() => store.loadSettings());
  const [state, setState] = useState<GameState>(() => {
    const saved = store.loadGame();
    if (saved) return saved;
    return newGame(store.loadSettings().layout, store.loadSettings(), seed);
  });
  const [dark, setDark] = useState<boolean>(() => store.loadDark());
  const [hintPair, setHintPair] = useState<[CellKey, CellKey] | null>(null);

  useEffect(() => store.saveGame(state), [state]);
  useEffect(() => store.saveSettings(settings), [settings]);
  useEffect(() => store.saveDark(dark), [dark]);

  const occupied = useMemo(() => occupiedSet(state), [state]);
  const won = isWon(state);
  const deadEnd = !won && isDeadEnd(state.cells, occupied, state.tiles);
  const remaining = remainingCount(state);
  const moves = state.history.length;
  const canUndo = state.history.length > 0;

  const clearHint = () => setHintPair(null);

  const tap = useCallback((key: CellKey) => {
    setState((s) => {
      const res = selectTile(s, key);
      return res.state;
    });
    clearHint();
  }, []);

  const undo = useCallback(() => {
    setState((s) => undoMove(s));
    clearHint();
  }, []);

  const hint = useCallback(() => {
    const pair = findHintPair(state.cells, occupiedSet(state), state.tiles);
    if (!pair) return;
    setHintPair([
      cellKey(pair[0].x, pair[0].y, pair[0].z),
      cellKey(pair[1].x, pair[1].y, pair[1].z),
    ]);
  }, [state]);

  const reshuffle = useCallback(() => {
    setState((s) => reshuffleRemaining(s, freshSeed()));
    clearHint();
  }, []);

  const newBoard = useCallback(
    (layout?: string) => {
      setState(() => newGame(layout ?? settings.layout, settings, freshSeed()));
      clearHint();
    },
    [settings],
  );

  const setTheme = useCallback((theme: string) => {
    setSettings((s) => ({ ...s, theme }));
  }, []);

  const setLayout = useCallback(
    (layout: string) => {
      setSettings((s) => ({ ...s, layout }));
      newBoard(layout);
    },
    [newBoard],
  );

  const toggleDark = useCallback(() => setDark((d) => !d), []);

  return {
    state,
    settings,
    dark,
    hintPair,
    won,
    deadEnd,
    remaining,
    moves,
    canUndo,
    tap,
    undo,
    hint,
    reshuffle,
    newBoard,
    setTheme,
    setLayout,
    toggleDark,
  };
}
