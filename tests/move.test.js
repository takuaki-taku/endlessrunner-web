import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/game.js';
import { Obstacle } from '../src/entities.js';
import { GameConstants as C } from '../src/constants.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

function runLevel3({ holdLeft = 0, jumpAt = null }) {
  const g = new Game(() => 0.5);
  g.level = 3;
  g.tap();
  g.nextCoinSpawnTime = 999;
  g.nextObstacleSpawnTime = 999;
  const o = new Obstacle(C.width, { w: 40, h: 95 });
  o.bounce = true;
  o.bouncePhase = 0.7;
  g.obstacles = [o];
  for (let i = 0; i < 300; i++) {
    const t = i / 60;
    if (holdLeft > 0 && t < holdLeft) g.moveLeft(1 / 60);
    if (jumpAt !== null && Math.abs(t - jumpAt) < 1 / 120) g.player.jump();
    g.update(1 / 60);
    if (g.state === 'over') return true;
    if (o.isOffScreen()) return false;
  }
  return false;
}

test('player moves horizontally within bounds and reset restores start x', () => {
  const g = new Game(() => 0.5);
  g.tap();
  assert.equal(g.player.x, C.playerStartX);
  for (let i = 0; i < 120; i++) g.moveLeft(1 / 60);
  assert.equal(g.player.x, C.playerMinX, 'clamped at left bound');
  for (let i = 0; i < 240; i++) g.moveRight(1 / 60);
  assert.equal(g.player.x, C.playerMaxX, 'clamped at right bound');
  g.reset();
  assert.equal(g.player.x, C.playerStartX);
  g.moveLeft(1 / 60);
  assert.equal(g.player.x, C.playerStartX, 'cannot move before playing');
});

test('horizontal repositioning makes an otherwise unavoidable Lv.3 obstacle avoidable', () => {
  // At the default x, no jump timing avoids this bouncing obstacle.
  for (let j = 0; j <= 3.0; j += 0.05) {
    assert.equal(runLevel3({ jumpAt: j }), true, `jump at ${j}s should still collide`);
  }
  // Holding left shifts the encounter to a high bounce phase, so staying grounded clears it.
  assert.equal(runLevel3({ holdLeft: 0.4 }), false, 'moving left makes it survivable');
});

test('index.html, style.css and main.js wire left/right buttons and arrow keys', () => {
  assert.match(html, /id=["']move-left["']/);
  assert.match(html, /id=["']move-right["']/);
  assert.match(css, /\.move-btn/);
  assert.match(css, /touch-action:\s*none/);
  assert.match(main, /ArrowLeft/);
  assert.match(main, /ArrowRight/);
  assert.match(main, /moveLeft/);
  assert.match(main, /moveRight/);
});
