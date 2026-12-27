import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { boxesOverlap } from '../src/entities.js';
import { GameConstants } from '../src/constants.js';

test('level 2 stays grounded; level 3 obstacles bounce vertically', () => {
  const g2 = new Game(() => 0.5);
  g2.level = 2;
  const o2 = g2.spawnObstacle();
  assert.notEqual(o2.bounce, true);

  const g3 = new Game(() => 0.5);
  g3.level = 3;
  const o3 = g3.spawnObstacle();
  assert.equal(o3.bounce, true);
  const restY = GameConstants.groundY - o3.h;
  let minY = restY;
  let maxY = restY;
  for (let i = 0; i < 180; i++) {
    o3.update(1 / 60, 300);
    minY = Math.min(minY, o3.y);
    maxY = Math.max(maxY, o3.y);
  }
  assert.ok(minY < restY - 50, 'obstacle should lift well above the ground');
  assert.ok(maxY <= restY + 0.001, 'obstacle should never sink below the ground');
  assert.ok(maxY >= restY - 0.001, 'obstacle should return to the ground');
});

test('a bouncing obstacle at its peak clears a grounded player', () => {
  const g = new Game(() => 0.5);
  g.level = 3;
  const o = g.spawnObstacle();
  o.x = g.player.x;
  o.bouncePhase = Math.PI / 2;
  o.update(0, 0);
  assert.ok(o.box.y + o.box.h < g.player.box.y, 'peak bounce should clear the player');
  assert.equal(boxesOverlap(g.player.box, o.box), false);
});
