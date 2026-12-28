import { GameConstants } from './constants.js';

export function drawBackground(ctx, time, level = 1) {
  const { groundY } = GameConstants;
  const cloudColor = level === 3 ? 'rgba(199,210,254,0.35)' : 'rgba(255,255,255,0.8)';
  const hillColor = level === 3 ? '#312e81' : (level === 2 ? '#fb923c' : '#86efac');

  // distant hills (slow-scrolling arcs)
  ctx.fillStyle = hillColor;
  for (let i = 0; i < 3; i++) {
    const x = ((i * 320 - time * 20) % 960 + 960) % 960 - 80;
    ctx.beginPath();
    ctx.arc(x, groundY + 30, 140, Math.PI, 0);
    ctx.fill();
  }

  // clouds (faster than hills)
  ctx.fillStyle = cloudColor;
  for (let i = 0; i < 3; i++) {
    const x = ((i * 280 - time * 45) % 840 + 840) % 840 - 40;
    const y = 60 + (i % 2) * 45;
    ctx.beginPath();
    ctx.ellipse(x, y, 34, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 24, y - 8, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
