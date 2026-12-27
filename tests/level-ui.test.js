import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS, isValidLevel } from '../src/level.js';
import { Game } from '../src/game.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('LEVELS defines exactly 3 levels and validates input', () => {
  assert.deepEqual(LEVELS, [1, 2, 3]);
  assert.equal(isValidLevel(1), true);
  assert.equal(isValidLevel(3), true);
  assert.equal(isValidLevel(0), false);
  assert.equal(isValidLevel(4), false);
});

test('Game starts on level 1 by default and accepts a chosen level', () => {
  assert.equal(new Game().level, 1);
  const g2 = new Game();
  g2.level = 2;
  g2.reset();
  assert.equal(g2.level, 2, 'reset must not wipe the selected level');
});

test('index.html has three level buttons and style.css highlights the active one', () => {
  for (const n of [1, 2, 3]) {
    assert.match(html, new RegExp(`data-level=["']${n}["']`));
  }
  assert.match(css, /\.level-btn/);
  assert.match(css, /\.active/);
});

test('main.js switches level on button click and keys 1/2/3', () => {
  assert.match(main, /dataset\.level/);
  assert.match(main, /Digit1/);
  assert.match(main, /Digit2/);
  assert.match(main, /Digit3/);
  assert.match(main, /game\.reset\(\)/);
});
