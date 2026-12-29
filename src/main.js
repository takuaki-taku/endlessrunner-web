import { Game } from './game.js';
import { readCharacter, saveCharacter } from './characters.js';
import { shouldShowRotateHint } from './viewport.js';
import { migrateLegacyBest, readBest, saveBest } from './best.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const speedEl = document.getElementById('speed');
const statusEl = document.getElementById('status');
const moveLeftBtn = document.getElementById('move-left');
const moveRightBtn = document.getElementById('move-right');
let leftHeld = false;
let rightHeld = false;
function bindHold(btn, set) {
  if (!btn) return;
  const down = (e) => { e.preventDefault(); e.stopPropagation(); set(true); };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('touchstart', down, { passive: false });
  for (const ev of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) {
    window.addEventListener(ev, () => set(false));
  }
}
bindHold(moveLeftBtn, (v) => { leftHeld = v; });
bindHold(moveRightBtn, (v) => { rightHeld = v; });
const jumpBtn = document.getElementById('jump-btn');
if (jumpBtn) {
  const jump = (e) => { e.preventDefault(); e.stopPropagation(); input(); };
  if (window.PointerEvent) jumpBtn.addEventListener('pointerdown', jump);
  else jumpBtn.addEventListener('touchstart', jump, { passive: false });
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftHeld = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') rightHeld = true;
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftHeld = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') rightHeld = false;
});
const startScreen = document.getElementById('start-screen');
const startMessage = document.getElementById('start-message');
const bestEls = [...document.querySelectorAll('[data-best-level]')];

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
  const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
  if (leftHeld) game.moveLeft(dt);
  if (rightHeld) game.moveRight(dt);
  if (last) game.update(dt);
  last = t;
  game.draw(ctx);
  startScreen.hidden = game.state === 'playing';
  for (const el of bestEls) {
    const lv = Number(el.dataset.bestLevel);
    el.querySelector('b').textContent = String(readBest(localStorage, lv));
    el.classList.toggle('current', lv === game.level);
  }
  startMessage.textContent = game.state === 'over'
    ? `Game Over — Score ${game.scoreManager.currentScore}（タップ / Space でリトライ）`
    : `Level ${game.level} — タップ / Space でスタート`;
  scoreEl.textContent = String(game.scoreManager.currentScore);
  bestEl.textContent = String(game.scoreManager.highScore);
  speedEl.textContent = String(Math.round(game.gameSpeed));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const fullscreenBtn = document.getElementById('fullscreen');
if (fullscreenBtn) {
  fullscreenBtn.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    } else {
      statusEl.textContent = 'iPhone は「共有 → ホーム画面に追加」で全画面になります';
    }
  });
}
const pwaHint = document.getElementById('pwa-hint');
if (pwaHint && (window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches)) {
  pwaHint.hidden = true;
}

const rotateHint = document.getElementById('rotate-hint');
function updateOrientation() {
  rotateHint.hidden = !shouldShowRotateHint(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', updateOrientation);
window.addEventListener('orientationchange', updateOrientation);
updateOrientation();

const levelButtons = [...document.querySelectorAll('.level-btn[data-level]')];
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

const charButtons = [...document.querySelectorAll('.char-btn')];
function showCharacter(name) {
  game.character = name;
  for (const b of charButtons) {
    const on = b.dataset.character === name;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  }
}
for (const b of charButtons) {
  b.addEventListener('click', () => showCharacter(saveCharacter(localStorage, b.dataset.character)));
}
showCharacter(readCharacter(localStorage));
