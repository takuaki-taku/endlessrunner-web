import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { Coin } from '../src/coin.js';
import { GameConstants } from '../src/constants.js';

test('Coin class exposes box and isOffScreen', () => {
  const c = new Coin(100, 200);
  assert.ok(c.box.w > 0 && c.box.h > 0);
  assert.equal(c.isOffScreen(), false);
  c.x = -c.box.w;
  assert.equal(c.isOffScreen(), true);
});

test('coin spawn, single collection (+10), off-screen removal and reset', () => {
  const g = new Game(() => 0.5);
  g.tap();
  g.coins = [];
  g.spawnCoin();
  assert.equal(g.coins.length, 1);
  const coin = g.coins[0];
  g.player.x = coin.box.x;
  g.player.y = coin.box.y;
  g.obstacles = [];
  g.update(1 / 60);
  assert.equal(g.scoreManager.currentScore, GameConstants.pointsPerCoin);
  assert.equal(g.coins.length, 0);

  g.spawnCoin();
  g.coins[0].x = -g.coins[0].box.w - 10;
  g.obstacles = [];
  g.update(1 / 60);
  assert.equal(g.coins.length, 0);

  g.spawnCoin();
  g.reset();
  assert.equal(g.coins.length, 0);

  const auto = new Game(() => 0.5);
  auto.tap();
  let autoSpawned = false;
  for (let i = 0; i < 120; i++) {
    auto.obstacles = [];
    auto.update(1 / 60);
    if (auto.coins.length) { autoSpawned = true; break; }
    auto.coins = [];
  }
  assert.ok(autoSpawned, 'coin should auto-spawn without calling spawnCoin() manually');
});
