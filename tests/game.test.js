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
  step(game, 2.2);
  assert.ok(game.obstacles.length >= 1, 'obstacle should spawn after fixed interval');
  assert.equal(game.obstacles[0].w, GameConstants.obstacleSize.w);
  assert.ok(game.scoreManager.currentScore > 0, 'distance should score');
});

test('baseline: long frame gap is clamped and does not spike score', () => {
  const game = new Game();
  game.tap();
  game.obstacles = [];
  game.update(10);
  assert.ok(game.scoreManager.currentScore <= 2, 'score spike prevented');
});
