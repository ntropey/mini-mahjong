import type { CSSProperties } from 'react';

interface Props {
  remaining: number;
  moves: number;
  dark: boolean;
  onToggleDark: () => void;
  onSettings: () => void;
}

export function TopBar({ remaining, moves, dark, onToggleDark, onSettings }: Props) {
  const iconBtn: CSSProperties = {
    minHeight: 40,
    width: 44,
    padding: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
  const glyph = { fontSize: 18, lineHeight: 1 };
  return (
    <header className="topbar">
      <a className="brand" href="./" aria-label="Mahjong Revisited home" style={{ textDecoration: 'none', color: 'inherit' }}>
        <img src="./icon.svg" alt="" width="28" height="28" />
        <span className="wordmark">
          Mahjong<small>Revisited</small>
        </span>
      </a>
      <div className="spacer" />
      <div className="status">
        <div>{remaining} left</div>
        <div>{moves} moves</div>
      </div>
      <button className="control" style={iconBtn} onClick={onToggleDark} aria-label="Toggle dark mode">
        <span style={glyph}>{dark ? '☀' : '☾'}</span>
      </button>
      <button className="control" style={iconBtn} onClick={onSettings} aria-label="Settings">
        <span style={glyph}>⚙</span>
      </button>
    </header>
  );
}
