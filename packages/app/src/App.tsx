import { useEffect, useState } from 'react';
import { layoutNames } from '@mahjong/core';
import { useMahjongGame } from './useGame';
import { Board } from './components/Board';
import { TopBar } from './components/TopBar';
import { Controls } from './components/Controls';
import { SettingsSheet } from './components/SettingsSheet';

export default function App() {
  const g = useMahjongGame();
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', g.dark);
  }, [g.dark]);

  return (
    <div className="app-shell">
      <TopBar
        remaining={g.remaining}
        moves={g.moves}
        dark={g.dark}
        onToggleDark={g.toggleDark}
        onSettings={() => setShowSettings(true)}
      />

      {g.won ? (
        <div className="banner" role="status">
          <strong>Cleared!</strong> You matched every tile.
          <button className="control control--primary" onClick={() => g.newBoard()}>
            Play again
          </button>
        </div>
      ) : g.deadEnd ? (
        <div className="banner" role="status">
          <span>No matching pair left.</span>
          <button className="control" onClick={g.reshuffle}>
            Shuffle tiles
          </button>
          <button className="control" onClick={g.undo}>
            Undo
          </button>
        </div>
      ) : null}

      <Board
        state={g.state}
        theme={g.settings.theme}
        selected={g.state.selected}
        hintPair={g.hintPair}
        onTap={g.tap}
      />

      <Controls
        canUndo={g.canUndo}
        onUndo={g.undo}
        onHint={g.hint}
        onReshuffle={g.reshuffle}
        onNew={() => g.newBoard()}
        onSettings={() => setShowSettings(true)}
      />

      {showSettings && (
        <SettingsSheet
          settings={g.settings}
          dark={g.dark}
          layoutOptions={layoutNames()}
          onTheme={g.setTheme}
          onLayout={g.setLayout}
          onToggleDark={g.toggleDark}
          onNew={() => {
            g.newBoard();
            setShowSettings(false);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
