import type { GameSettings } from '@mahjong/core';

interface Props {
  settings: GameSettings;
  dark: boolean;
  layoutOptions: string[];
  onTheme: (theme: string) => void;
  onLayout: (layout: string) => void;
  onToggleDark: () => void;
  onNew: () => void;
  onClose: () => void;
}

export function SettingsSheet({
  settings,
  dark,
  layoutOptions,
  onTheme,
  onLayout,
  onToggleDark,
  onNew,
  onClose,
}: Props) {
  return (
    <div className="overlay" onClick={onClose} role="presentation">
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Options">
        <h2>Options</h2>
        <fieldset>
          <legend>Tile style</legend>
          <div className="option-row">
            <button className="option" aria-pressed={settings.theme === 'classic'} onClick={() => onTheme('classic')}>
              Classic symbols
            </button>
            <button className="option" aria-pressed={settings.theme === 'simple'} onClick={() => onTheme('simple')}>
              High contrast
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend>Layout</legend>
          <div className="option-row">
            {layoutOptions.map((name) => (
              <button key={name} className="option" aria-pressed={settings.layout === name} onClick={() => onLayout(name)}>
                {name.charAt(0).toUpperCase() + name.slice(1)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Appearance</legend>
          <div className="option-row">
            <button className="option" aria-pressed={dark} onClick={onToggleDark}>
              {dark ? 'Dark' : 'Light'}
            </button>
          </div>
        </fieldset>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button className="control control--primary" onClick={onNew}>
            Start a new game
          </button>
          <button className="control" onClick={onClose}>
            Close
          </button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 12, marginBottom: 0 }}>
          Part of <a href="https://revisitedlabs.com">Revisited Labs</a> · zero ads, plays offline.
        </p>
      </div>
    </div>
  );
}
