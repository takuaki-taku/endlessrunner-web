import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';

test('level 1 obstacles scroll left without horizontal sway', () => {
  const g = new Game(() => 0.5);
  g.level = 1;
  const o = g.spawnObstacle();
  assert.notEqual(o.sway, true);
  const x0 = o.x;
  for (let i = 0; i < 30; i++) o.update(1 / 60, 300);
  assert.equal(o.x, x0 - 300 * 0.5);
});

test('level 2 obstacles sway back and forth horizontally while scrolling', () => {
  const g = new Game(() => 0.5);
  g.level = 2;
  const o = g.spawnObstacle();
  assert.equal(o.sway, true);
  const x0 = o.x;
  let maxDev = 0;
  let minDev = 0;
  for (let i = 0; i < 180; i++) {
    o.update(1 / 60, 300);
    const dev = o.x - (x0 - 300 * (i + 1) / 60);
    maxDev = Math.max(maxDev, dev);
    minDev = Math.min(minDev, dev);
  }
  assert.ok(maxDev > 5, 'should drift forward relative to constant scroll');
  assert.ok(minDev < -5, 'should drift backward relative to constant scroll');
  assert.ok(maxDev < 120 && minDev > -120, 'sway amplitude should stay moderate');
});
