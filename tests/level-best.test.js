import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bestKey, migrateLegacyBest, readBest, saveBest } from '../src/best.js';

const root = new URL('../', import.meta.url);
const main = readFileSync(new URL('src/main.js', root), 'utf8');

function fakeStore(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    data,
  };
}

test('each level has its own best key and records independently', () => {
  assert.equal(bestKey(1), 'endlessrunner-best-lv1');
  assert.equal(bestKey(3), 'endlessrunner-best-lv3');
  const s = fakeStore();
  assert.equal(saveBest(s, 2, 120), 120);
  assert.equal(saveBest(s, 3, 80), 80);
  assert.equal(readBest(s, 2), 120);
  assert.equal(readBest(s, 3), 80);
  assert.equal(readBest(s, 1), 0);
  assert.equal(saveBest(s, 2, 50), 120, 'a lower score must not overwrite the best');
});

test('legacy single best migrates into level 1 without losing the record', () => {
  const s = fakeStore({ 'endlessrunner-best': '333' });
  assert.equal(migrateLegacyBest(s), 333);
  assert.equal(readBest(s, 1), 333);
  assert.equal(readBest(s, 2), 0);
  assert.equal(readBest(s, 3), 0);
});

test('main.js loads, saves and switches best per level', () => {
  assert.match(main, /migrateLegacyBest/);
  assert.match(main, /readBest\(/);
  assert.match(main, /saveBest\(/);
});
