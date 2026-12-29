import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameConstants as C } from '../src/constants.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('move buttons sit outside .stage so they stay large and clear of the canvas', () => {
  assert.match(html, /<\/div>\s*<div class="move-controls"[^>]*>[\s\S]*<\/div>\s*<p id="pwa-hint"/);
  assert.match(css, /\.move-controls\s*\{[^}]*display:\s*flex[^}]*\}/s);
  assert.doesNotMatch(css, /\.move-btn\s*\{[^}]*position:\s*fixed/s);
});

test('touch holds are released on window-level events and never cut off by pointerleave', () => {
  assert.match(main, /touchstart/);
  assert.match(main, /touchend/);
  assert.match(main, /touchcancel/);
  assert.match(main, /window\.addEventListener\(ev/);
  assert.doesNotMatch(main, /pointerleave/);
});

test('landscape media query only shrinks the pad and dodge range is untouched', () => {
  assert.match(css, /@media \(orientation: landscape\) and \(max-height: 520px\)\s*\{\s*\.move-controls/);
  assert.ok(C.playerMaxX > C.playerMinX + 200, 'still enough horizontal room to dodge');
});
