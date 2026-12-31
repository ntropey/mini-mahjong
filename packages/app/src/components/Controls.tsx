interface Props {
  canUndo: boolean;
  onUndo: () => void;
  onHint: () => void;
  onReshuffle: () => void;
  onNew: () => void;
  onSettings: () => void;
}

export function Controls({ canUndo, onUndo, onHint, onReshuffle, onNew, onSettings }: Props) {
  return (
    <div className="controls-bar">
      <button className="control" onClick={onUndo} disabled={!canUndo}>
        <span style={{ fontSize: 18 }}>↩</span>
        <small>Undo</small>
      </button>
      <button className="control" onClick={onHint}>
        <span style={{ fontSize: 18 }}>💡</span>
        <small>Hint</small>
      </button>
      <button className="control" onClick={onReshuffle}>
        <span style={{ fontSize: 18 }}>🔀</span>
        <small>Shuffle</small>
      </button>
      <button className="control control--primary" onClick={onNew}>
        <span style={{ fontSize: 18 }}>＋</span>
        <small>New</small>
      </button>
      <button className="control" onClick={onSettings}>
        <span style={{ fontSize: 18 }}>⚙</span>
        <small>Options</small>
      </button>
    </div>
  );
}
