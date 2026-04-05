import './App.css';
import { useSnakeGame } from './hooks/useSnakeGame';
import GameCanvas from './components/GameCanvas';
import Overlay from './components/Overlay';
import DPad from './components/DPad';

function ScoreBox({ label, value }) {
  return (
    <div className="score-box">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
    </div>
  );
}

export default function App() {
  const { state, COLS, ROWS, start, pause, setDir } = useSnakeGame();

  const handleOverlayBtn = () => {
    if (state.status === 'paused') pause();
    else start();
  };

  return (
    <div className="container">
      <h1 className="title">Snake Game</h1>

      <div className="scoreboard">
        <ScoreBox label="Score" value={state.score} />
        <ScoreBox label="Best"  value={state.best}  />
        <ScoreBox label="Level" value={state.level} />
      </div>

      <div className="canvas-wrapper">
        <GameCanvas state={state} cols={COLS} rows={ROWS} />
        <Overlay
          status={state.status}
          score={state.score}
          onStart={handleOverlayBtn}
        />
      </div>

      <DPad onDir={setDir} onPause={pause} />
    </div>
  );
}
