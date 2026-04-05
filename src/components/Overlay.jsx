export default function Overlay({ status, score, onStart }) {
  const config = {
    idle: {
      title: 'Snake',
      msg: 'Use arrow keys or WASD to move',
      btn: 'Start Game',
    },
    paused: {
      title: 'Paused',
      msg: 'Press P or tap ⏸ to resume',
      btn: 'Resume',
    },
    gameover: {
      title: 'Game Over',
      msg: `Score: ${score}`,
      btn: 'Play Again',
    },
  }[status];

  if (!config) return null;

  return (
    <div className="overlay">
      <div className="overlay-content">
        <h2>{config.title}</h2>
        <p>{config.msg}</p>
        <button className="start-btn" onClick={onStart}>
          {config.btn}
        </button>
      </div>
    </div>
  );
}
