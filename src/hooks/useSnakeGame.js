import { useCallback, useEffect, useRef, useState } from 'react';

const COLS = 20;
const ROWS = 20;
const SPEEDS = [150, 120, 95, 75, 60]; // ms per tick, indexed by level-1

function randomCell() {
  return {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS),
  };
}

function onSnake(snake, pos) {
  return snake.some(s => s.x === pos.x && s.y === pos.y);
}

function spawnFood(snake) {
  let pos;
  do { pos = randomCell(); } while (onSnake(snake, pos));
  return pos;
}

function getInitialState(best) {
  const snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  return {
    snake,
    dir: { x: 1, y: 0 },
    food: spawnFood(snake),
    bonus: null,
    score: 0,
    level: 1,
    best,
    status: 'idle', // idle | running | paused | gameover
  };
}

export function useSnakeGame() {
  const bestInit = parseInt(localStorage.getItem('snakeBest') || '0', 10);
  const [state, setState] = useState(() => getInitialState(bestInit));
  const stateRef = useRef(state);
  const nextDirRef = useRef({ x: 1, y: 0 });
  const loopRef = useRef(null);

  // keep ref in sync so the interval closure always reads fresh state
  useEffect(() => { stateRef.current = state; }, [state]);

  const stopLoop = useCallback(() => {
    if (loopRef.current) clearInterval(loopRef.current);
  }, []);

  const tick = useCallback(() => {
    setState(prev => {
      const dir = nextDirRef.current;
      const head = { x: prev.snake[0].x + dir.x, y: prev.snake[0].y + dir.y };

      // Wall / self collision → game over
      if (
        head.x < 0 || head.x >= COLS ||
        head.y < 0 || head.y >= ROWS ||
        onSnake(prev.snake, head)
      ) {
        return { ...prev, status: 'gameover' };
      }

      let newSnake = [head, ...prev.snake];
      let { food, bonus, score, level } = prev;
      let ate = false;

      if (head.x === food.x && head.y === food.y) {
        score += level * 10;
        food = spawnFood(newSnake);
        ate = true;
        // Maybe spawn bonus
        if (!bonus && Math.random() < 0.15) {
          let pos;
          do { pos = randomCell(); }
          while (onSnake(newSnake, pos) || (pos.x === food.x && pos.y === food.y));
          bonus = { ...pos, ttl: 60 };
        }
      } else if (bonus && head.x === bonus.x && head.y === bonus.y) {
        score += level * 30;
        bonus = null;
        ate = true;
      } else {
        newSnake.pop();
      }

      // Bonus TTL
      if (bonus) {
        bonus = { ...bonus, ttl: bonus.ttl - 1 };
        if (bonus.ttl <= 0) bonus = null;
      }

      const newLevel = Math.min(Math.floor(score / 100) + 1, SPEEDS.length);

      return { ...prev, snake: newSnake, dir, food, bonus, score, level: newLevel, ate };
    });
  }, []);

  // Watch for game-over to stop the loop and save best
  useEffect(() => {
    if (state.status === 'gameover') {
      stopLoop();
      const newBest = Math.max(state.score, state.best);
      if (newBest > state.best) {
        localStorage.setItem('snakeBest', newBest);
        setState(prev => ({ ...prev, best: newBest }));
      }
    }
  }, [state.status, state.score, state.best, stopLoop]);

  // Restart loop when level changes
  useEffect(() => {
    if (state.status !== 'running') return;
    stopLoop();
    loopRef.current = setInterval(tick, SPEEDS[state.level - 1]);
    return stopLoop;
  }, [state.level, state.status, tick, stopLoop]);

  const start = useCallback(() => {
    const best = parseInt(localStorage.getItem('snakeBest') || '0', 10);
    const fresh = getInitialState(best);
    nextDirRef.current = { x: 1, y: 0 };
    setState({ ...fresh, status: 'running' });
  }, []);

  const pause = useCallback(() => {
    setState(prev => {
      if (prev.status === 'running') {
        stopLoop();
        return { ...prev, status: 'paused' };
      }
      if (prev.status === 'paused') {
        return { ...prev, status: 'running' }; // loop restarted via effect
      }
      return prev;
    });
  }, [stopLoop]);

  const setDir = useCallback((dx, dy) => {
    const cur = nextDirRef.current;
    if (dx === -cur.x && dy === -cur.y) return; // no reversal
    // Also block 180 turn against current movement direction
    const s = stateRef.current;
    if (dx === -s.dir.x && dy === -s.dir.y) return;
    nextDirRef.current = { x: dx, y: dy };
  }, []);

  // Keyboard
  useEffect(() => {
    const KEY_MAP = {
      ArrowUp:    [0, -1], ArrowDown:  [0,  1],
      ArrowLeft:  [-1, 0], ArrowRight: [1,  0],
      w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    };

    const onKey = e => {
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        pause();
        return;
      }
      const d = KEY_MAP[e.key];
      if (!d) return;
      e.preventDefault();
      setDir(d[0], d[1]);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pause, setDir]);

  return { state, COLS, ROWS, start, pause, setDir };
}
