import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('index.html has a start screen overlay with best scores for all 3 levels', () => {
  assert.match(html, /<div[^>]+id=["']start-screen["']/);
  assert.match(html, /class=["']stage["']/);
  for (const n of [1, 2, 3]) {
    assert.match(html, new RegExp(`data-best-level=["']${n}["']`));
  }
});

test('start screen overlays the canvas and does not swallow taps', () => {
  assert.match(css, /\.stage\s*\{[^}]*position:\s*relative/s);
  assert.match(css, /\.start-screen\s*\{[^}]*position:\s*absolute/s);
  assert.match(css, /\.start-screen\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.start-screen\[hidden\]\s*\{[^}]*display:\s*none/s);
});

test('main.js shows the overlay on ready/over and lists all level bests', () => {
  assert.match(main, /startScreen\.hidden\s*=\s*game\.state\s*===\s*'playing'/);
  assert.match(main, /dataset\.bestLevel/);
  assert.match(main, /readBest\(localStorage,\s*lv\)/);
  assert.match(main, /game\.state\s*===\s*'over'/);
});
