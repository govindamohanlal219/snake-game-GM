export default function DPad({ onDir, onPause }) {
  return (
    <div className="controls">
      <div className="d-pad">
        <button className="d-btn" onClick={() => onDir(0, -1)}>▲</button>
        <div className="d-row">
          <button className="d-btn" onClick={() => onDir(-1, 0)}>◀</button>
          <button className="d-btn center" onClick={onPause}>⏸</button>
          <button className="d-btn" onClick={() => onDir(1, 0)}>▶</button>
        </div>
        <button className="d-btn" onClick={() => onDir(0, 1)}>▼</button>
      </div>
    </div>
  );
}
