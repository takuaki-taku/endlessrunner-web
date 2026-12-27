import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { GameConstants } from '../src/constants.js';

function step(game, seconds, dt = 1 / 60) {
  for (let i = 0; i < Math.round(seconds / dt); i++) game.update(dt);
}

test('baseline: jump, obstacle spawn and scoring work', () => {
  const game = new Game();
  game.tap();
  assert.equal(game.state, 'playing');
  assert.equal(game.player.isJumping, true, 'start tap also jumps');
  assert.equal(game.player.jump(), false, 'cannot double jump');
  game.obstacles = [];
  step(game, 3.2);
  assert.ok(game.obstacles.length >= 1, 'obstacle should spawn within 3.2s');
  const o = game.obstacles[0];
  assert.ok(o.w >= GameConstants.obstacleSizeMin.w && o.w <= GameConstants.obstacleSizeMax.w);
  assert.ok(o.h >= GameConstants.obstacleSizeMin.h && o.h <= GameConstants.obstacleSizeMax.h);
  assert.ok(game.scoreManager.currentScore > 0, 'distance should score');
});

test('baseline: long frame gap is clamped and does not spike score', () => {
  const game = new Game();
  game.tap();
  game.obstacles = [];
  game.update(10);
  assert.ok(game.scoreManager.currentScore <= 2, 'score spike prevented');
});

test('randomized spawn interval and size stay within bounds', () => {
  for (const r of [0, 0.5, 1]) {
    const g = new Game(() => r);
    assert.ok(g.nextObstacleSpawnTime >= GameConstants.obstacleSpawnIntervalMin - 1e-9);
    assert.ok(g.nextObstacleSpawnTime <= GameConstants.obstacleSpawnIntervalMax + 1e-9);
    g.tap();
    let first = null;
    for (let i = 0; i < 240; i++) {
      g.obstacles = [];
      g.update(1 / 60);
      if (g.obstacles.length) { first = g.obstacles[0]; break; }
    }
    assert.ok(first, 'first obstacle should spawn within 4s');
    assert.ok(first.w >= GameConstants.obstacleSizeMin.w - 1e-9 && first.w <= GameConstants.obstacleSizeMax.w + 1e-9);
    assert.ok(first.h >= GameConstants.obstacleSizeMin.h - 1e-9 && first.h <= GameConstants.obstacleSizeMax.h + 1e-9);
    if (r === 0) { assert.equal(first.w, GameConstants.obstacleSizeMin.w); assert.equal(first.h, GameConstants.obstacleSizeMin.h); }
    if (r === 1) { assert.equal(first.w, GameConstants.obstacleSizeMax.w); assert.equal(first.h, GameConstants.obstacleSizeMax.h); }
  }
});

test('speed ramps up over time, caps at maxSpeed, and resets', () => {
  const g = new Game();
  g.tap();
  for (let i = 0; i < 90 * 60; i++) {
    g.obstacles = [];
    g.update(1 / 60);
  }
  assert.ok(g.gameSpeed > GameConstants.baseSpeed, 'speed should increase');
  assert.equal(g.gameSpeed, GameConstants.maxSpeed, 'speed should cap at maxSpeed');
  g.reset();
  assert.equal(g.gameSpeed, GameConstants.baseSpeed);
  assert.equal(g.elapsed, 0);
});
