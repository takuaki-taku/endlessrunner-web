import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameConstants as C } from '../src/constants.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('move buttons sit inside .stage so browser toolbars cannot cover them', () => {
  assert.match(html, /<div class="stage">[\s\S]*<div class="move-controls">[\s\S]*<\/div>\s*<\/div>/);
  assert.match(css, /\.move-controls\s*\{[^}]*position:\s*absolute[^}]*z-index:\s*6/s);
  assert.match(css, /\.move-btn\s*\{[^}]*pointer-events:\s*auto[^}]*touch-action:\s*none/s);
  assert.doesNotMatch(css, /\.move-btn\s*\{[^}]*position:\s*fixed/s);
});

test('touch holds are released on window-level events and never cut off by pointerleave', () => {
  assert.match(main, /touchstart/);
  assert.match(main, /touchend/);
  assert.match(main, /touchcancel/);
  assert.match(main, /window\.addEventListener\(ev/);
  assert.doesNotMatch(main, /pointerleave/);
});

test('landscape media query only resizes buttons and dodge range is untouched', () => {
  assert.match(css, /@media \(orientation: landscape\) and \(max-height: 520px\)\s*\{\s*\.move-btn \{ width: 44px; height: 44px;/);
  assert.ok(C.playerMaxX > C.playerMinX + 200, 'still enough horizontal room to dodge');
});
