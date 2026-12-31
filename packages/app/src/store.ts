import type { GameSettings, GameState } from '@mahjong/core';
import { STATE_VERSION } from '@mahjong/core';

const GAME_KEY = 'mahjong.game.v1';
const SETTINGS_KEY = 'mahjong.settings.v1';
const DARK_KEY = 'mahjong.dark.v1';

export function defaultSettings(): GameSettings {
  return { theme: 'classic', layout: 'turtle' };
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    const s = JSON.parse(raw) as Partial<GameSettings>;
    return { ...defaultSettings(), ...s };
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(s: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* localStorage unavailable — ignore */
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as GameState;
    if (g.version !== STATE_VERSION) return null;
    if (!Array.isArray(g.cells) || !g.tiles) return null;
    return g;
  } catch {
    return null;
  }
}

export function saveGame(g: GameState): void {
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(g));
  } catch {
    /* ignore quota / private-mode errors */
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(GAME_KEY);
  } catch {
    /* ignore */
  }
}

export function loadDark(): boolean {
  try {
    return localStorage.getItem(DARK_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveDark(dark: boolean): void {
  try {
    localStorage.setItem(DARK_KEY, dark ? '1' : '0');
  } catch {
    /* ignore */
  }
}
