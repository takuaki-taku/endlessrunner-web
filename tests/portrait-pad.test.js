import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shouldShowRotateHint } from '../src/viewport.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const css = readFileSync(new URL('style.css', root), 'utf8');
const main = readFileSync(new URL('src/main.js', root), 'utf8');

test('portrait phones play without a blocking rotate overlay', () => {
  assert.equal(shouldShowRotateHint(390, 844), false);
  assert.match(html, /id=["']rotate-hint["'][^>]*hidden/);
});

test('left ◀ ▶ pair and right JUMP button sit outside .stage below the canvas', () => {
  const stage = html.slice(html.indexOf('<div class="stage">'), html.indexOf('</div>\n    <div class="move-controls"'));
  assert.doesNotMatch(stage, /move-controls/);
  assert.match(html, /<div class="move-pair">\s*<button[^>]*id=["']move-left["'][\s\S]*id=["']move-right["'][^>]*>[^<]*<\/button>\s*<\/div>\s*<button[^>]*id=["']jump-btn["']/);
  assert.match(css, /\.move-controls\s*\{[^}]*justify-content:\s*space-between/s);
  assert.match(css, /\.move-pair\s*\{[^}]*display:\s*flex/s);
  assert.match(css, /\.move-btn\s*\{[^}]*width:\s*72px;\s*height:\s*72px/s);
  assert.match(css, /\.jump-btn\s*\{[^}]*width:\s*116px/s);
  assert.doesNotMatch(css, /\.move-btn\s*\{[^}]*position:\s*fixed/s);
});

test('JUMP button starts/jumps via input() without double-firing', () => {
  assert.match(main, /getElementById\(['"]jump-btn['"]\)/);
  assert.match(main, /window\.PointerEvent\)\s*jumpBtn\.addEventListener\('pointerdown', jump\)/);
  assert.match(main, /touchstart', jump/);
  assert.match(main, /stopPropagation\(\)/);
});

test('PWA meta, safe-area and fullscreen guidance are in place', () => {
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /apple-mobile-web-app-capable["']\s+content=["']yes/);
  assert.match(html, /apple-mobile-web-app-status-bar-style/);
  assert.match(html, /id=["']fullscreen["']/);
  assert.match(html, /ホーム画面に追加/);
  assert.match(css, /env\(safe-area-inset-/);
  assert.match(css, /100dvh/);
  assert.match(css, /\.fullscreen-btn/);
  assert.match(main, /requestFullscreen/);
  assert.match(main, /exitFullscreen/);
});
