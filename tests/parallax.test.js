import test from 'node:test';
import assert from 'node:assert/strict';
import { drawBackground } from '../src/background.js';
import { Game } from '../src/game.js';

function shapeCtx() {
  const calls = [];
  const ctx = {
    fillStyle: '#000',
    fillRect(...args) { calls.push({ op: 'fillRect', style: this.fillStyle, args }); },
    clearRect() {}, beginPath() {}, closePath() {},
    arc(...args) { calls.push({ op: 'arc', style: this.fillStyle, args }); },
    ellipse(...args) { calls.push({ op: 'ellipse', style: this.fillStyle, args }); },
    moveTo(...args) { calls.push({ op: 'moveTo', style: this.fillStyle, args }); },
    lineTo(...args) { calls.push({ op: 'lineTo', style: this.fillStyle, args }); },
    quadraticCurveTo() {}, bezierCurveTo() {},
    fill() { calls.push({ op: 'fill', style: this.fillStyle }); },
    stroke() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
  };
  return { ctx, calls };
}

test('background draws clouds and hills that drift with time', () => {
  const a = shapeCtx();
  drawBackground(a.ctx, 0, 1);
  const b = shapeCtx();
  drawBackground(b.ctx, 2, 1);
  assert.ok(a.calls.filter((c) => c.op === 'ellipse').length >= 2, 'clouds use ellipses');
  assert.ok(a.calls.filter((c) => c.op === 'arc').length >= 2, 'hills use arcs');
  assert.notDeepEqual(a.calls, b.calls, 'background should scroll over time');
  assert.equal(a.calls.filter((c) => c.op === 'fillRect').length, 0,
               'background must not add fillRect calls');
});

test('game.draw calls drawBackground', () => {
  const g = new Game(() => 0.5);
  const a = shapeCtx();
  g.draw(a.ctx);
  g.time = 2;
  const b = shapeCtx();
  g.draw(b.ctx);
  assert.notDeepEqual(a.calls, b.calls);
});
