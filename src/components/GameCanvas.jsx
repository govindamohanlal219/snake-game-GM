import { useEffect, useRef } from 'react';

const CELL = 20;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGrid(ctx, cols, rows) {
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= cols; x++) {
    ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, rows * CELL); ctx.stroke();
  }
  for (let y = 0; y <= rows; y++) {
    ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(cols * CELL, y * CELL); ctx.stroke();
  }
}

function drawSnake(ctx, snake, dir) {
  snake.forEach((seg, i) => {
    const isHead = i === 0;
    const t = i / snake.length;
    const r2 = Math.round(34  + (74  - 34)  * (1 - t));
    const g2 = Math.round(211 + (222 - 211) * (1 - t));
    const b2 = Math.round(238 + (128 - 238) * (1 - t));

    const x = seg.x * CELL + 1, y = seg.y * CELL + 1, s = CELL - 2;
    ctx.fillStyle = `rgb(${r2},${g2},${b2})`;
    roundRect(ctx, x, y, s, s, isHead ? 6 : 4);
    ctx.fill();

    if (isHead) {
      ctx.fillStyle = '#0f0f1a';
      const eo = 5, es = 3;
      if      (dir.x ===  1) { ctx.fillRect(x+s-eo, y+4,       es, es); ctx.fillRect(x+s-eo, y+s-4-es, es, es); }
      else if (dir.x === -1) { ctx.fillRect(x+eo-es, y+4,      es, es); ctx.fillRect(x+eo-es, y+s-4-es, es, es); }
      else if (dir.y === -1) { ctx.fillRect(x+4, y+eo-es,      es, es); ctx.fillRect(x+s-4-es, y+eo-es, es, es); }
      else                   { ctx.fillRect(x+4, y+s-eo,       es, es); ctx.fillRect(x+s-4-es, y+s-eo,  es, es); }
    }
  });
}

function drawFood(ctx, food) {
  const x = food.x * CELL + CELL / 2, y = food.y * CELL + CELL / 2, r = CELL / 2 - 3;
  const grd = ctx.createRadialGradient(x, y, 1, x, y, r + 4);
  grd.addColorStop(0, 'rgba(248,113,113,0.6)');
  grd.addColorStop(1, 'rgba(248,113,113,0)');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f87171';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.3, 0, Math.PI * 2); ctx.fill();
}

function drawBonus(ctx, bonus) {
  const x = bonus.x * CELL + CELL / 2, y = bonus.y * CELL + CELL / 2, r = CELL / 2 - 2;
  const alpha = bonus.ttl > 20 ? 1 : bonus.ttl / 20;
  const grd = ctx.createRadialGradient(x, y, 1, x, y, r + 5);
  grd.addColorStop(0, `rgba(250,204,21,${alpha * 0.7})`);
  grd.addColorStop(1, 'rgba(250,204,21,0)');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(250,204,21,${alpha})`;
  ctx.font = `${CELL - 4}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', x, y);
}

export default function GameCanvas({ state, cols, rows }) {
  const canvasRef = useRef(null);
  const width  = cols * CELL;
  const height = rows * CELL;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#11111f';
    ctx.fillRect(0, 0, width, height);
    drawGrid(ctx, cols, rows);
    drawFood(ctx, state.food);
    if (state.bonus) drawBonus(ctx, state.bonus);
    drawSnake(ctx, state.snake, state.dir);
  }, [state, cols, rows, width, height]);

  return <canvas ref={canvasRef} width={width} height={height} />;
}
