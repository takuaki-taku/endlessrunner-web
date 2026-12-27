import test from 'node:test';
import assert from 'node:assert/strict';
import { ScoreManager } from '../src/score.js';

test('distance scoring, negative guard, coin and reset', () => {
  const sm = new ScoreManager();
  sm.addDistance(9);
  assert.equal(sm.currentScore, 0);
  sm.addDistance(1);
  assert.equal(sm.currentScore, 1);
  sm.addDistance(20);
  assert.equal(sm.currentScore, 3);
  sm.addCoin();
  assert.equal(sm.currentScore, 13);
  sm.addDistance(-100);
  assert.equal(sm.currentScore, 13);
  sm.addDistance(10);
  assert.equal(sm.currentScore, 14);
  assert.equal(sm.saveHighScore(), 14);
  sm.reset();
  assert.equal(sm.currentScore, 0);
  assert.equal(sm.highScore, 14);
});
