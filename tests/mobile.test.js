import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shouldShowRotateHint } from '../src/viewport.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('portrait screens are playable with the external touch pad (no blocking rotate hint)', () => {
  assert.equal(shouldShowRotateHint(390, 844), false, 'iPhone portrait');
  assert.equal(shouldShowRotateHint(700, 900), false, 'narrow tablet portrait');
  assert.equal(shouldShowRotateHint(701, 900), false, 'wide viewport');
  assert.equal(shouldShowRotateHint(844, 390), false, 'landscape phone');
  assert.equal(shouldShowRotateHint(1280, 800), false, 'desktop');
});

test('index.html has viewport meta and rotate hint overlay', () => {
  assert.match(html, /<meta[^>]+name=["']viewport["']/);
  assert.match(html, /id=["']rotate-hint["']/);
  assert.match(html, /横向き/);
});

test('style.css fits the 2:1 canvas in landscape and hides overlay when not shown', () => {
  assert.match(css, /\.rotate-hint/);
  assert.match(css, /\[hidden\]\s*\{[^}]*display:\s*none/);
  assert.match(css, /@media\s*\(orientation:\s*landscape/);
  assert.match(css, /100vh|100dvh/, 'landscape sizing should respect viewport height');
});

test('main.js toggles the overlay on load, resize and orientation change', () => {
  assert.match(main, /shouldShowRotateHint/);
  assert.match(main, /rotate-hint/);
  assert.match(main, /resize/);
  assert.match(main, /orientationchange/);
});
