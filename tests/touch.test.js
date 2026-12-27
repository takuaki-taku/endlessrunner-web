import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('CSS disables text selection, callout and touch gestures on the game', () => {
  assert.match(css, /user-select:\s*none/, 'disable text selection');
  assert.match(css, /-webkit-user-select:\s*none/, 'iOS Safari text selection');
  assert.match(css, /-webkit-touch-callout:\s*none/, 'disable long-press callout');
  assert.match(css, /-webkit-tap-highlight-color:\s*transparent/, 'no tap highlight flash');
  assert.match(css, /canvas\s*\{[^}]*touch-action:\s*none/s,
               'canvas should claim all touch gestures (no scroll/zoom/selection)');
});

test('main.js suppresses the long-press context menu on canvas', () => {
  assert.match(main, /contextmenu/);
  assert.match(main, /preventDefault\(\)/);
});
