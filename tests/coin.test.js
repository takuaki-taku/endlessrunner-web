import test from 'node:test';
import assert from 'node:assert/strict';
import { Coin } from '../src/coin.js';

test('Coin class exposes box and isOffScreen', () => {
  const c = new Coin(100, 200);
  assert.ok(c.box.w > 0 && c.box.h > 0);
  assert.equal(c.box.x, 100);
  assert.equal(c.box.y, 200);
  assert.equal(c.isOffScreen(), false);
  c.update(1, 100);
  assert.equal(c.x, 0);
  assert.equal(c.isOffScreen(), false);
  c.x = -c.box.w;
  assert.equal(c.isOffScreen(), true);
});
