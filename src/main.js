import { Game } from './game.js';
import { shouldShowRotateHint } from './viewport.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const speedEl = document.getElementById('speed');
const statusEl = document.getElementById('status');

const game = new Game();
game.scoreManager.highScore = Number(localStorage.getItem('endlessrunner-best') || 0);
game.onGameOver = (score) => {
  statusEl.textContent = `Game Over — Score ${score}（Space / タップでリトライ）`;
  localStorage.setItem('endlessrunner-best', String(game.scoreManager.highScore));
};

function input() {
  game.tap();
  if (game.state === 'playing') statusEl.textContent = '';
}
canvas.addEventListener('pointerdown', input);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); input(); }
  if (e.code === 'KeyR') { game.reset(); statusEl.textContent = 'クリックか Space でスタート'; }
});

let last = 0;
function frame(t) {
  if (last) game.update((t - last) / 1000);
  last = t;
  game.draw(ctx);
  scoreEl.textContent = String(game.scoreManager.currentScore);
  bestEl.textContent = String(game.scoreManager.highScore);
  speedEl.textContent = String(Math.round(game.gameSpeed));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const rotateHint = document.getElementById('rotate-hint');
function updateOrientation() {
  rotateHint.hidden = !shouldShowRotateHint(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', updateOrientation);
window.addEventListener('orientationchange', updateOrientation);
updateOrientation();
