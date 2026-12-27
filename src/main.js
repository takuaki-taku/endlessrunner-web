import { Game } from './game.js';
import { shouldShowRotateHint } from './viewport.js';
import { migrateLegacyBest, readBest, saveBest } from './best.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const speedEl = document.getElementById('speed');
const statusEl = document.getElementById('status');

const game = new Game();
game.scoreManager.highScore = migrateLegacyBest(localStorage);
game.onGameOver = (score) => {
  statusEl.textContent = `Game Over — Score ${score}（Space / タップでリトライ）`;
  game.scoreManager.highScore = saveBest(localStorage, game.level, score);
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

const levelButtons = [...document.querySelectorAll('.level-btn')];
function selectLevel(n) {
  if (![1, 2, 3].includes(n)) return;
  game.level = n;
  game.scoreManager.highScore = readBest(localStorage, n);
  for (const b of levelButtons) {
    b.classList.toggle('active', Number(b.dataset.level) === n);
  }
  game.reset();
  statusEl.textContent = `Level ${n} — クリックか Space でスタート`;
}
for (const b of levelButtons) {
  b.addEventListener('click', () => selectLevel(Number(b.dataset.level)));
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'Digit1') selectLevel(1);
  if (e.code === 'Digit2') selectLevel(2);
  if (e.code === 'Digit3') selectLevel(3);
});
