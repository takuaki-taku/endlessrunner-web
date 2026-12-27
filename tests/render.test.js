import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';

function makeCtx() {
  const calls = [];
  const ctx = {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    fillRect(...args) { calls.push({ op: 'fillRect', style: this.fillStyle, args }); },
    clearRect() {},
    beginPath() { calls.push({ op: 'beginPath', style: this.fillStyle }); },
    closePath() {},
    arc(...args) { calls.push({ op: 'arc', style: this.fillStyle, args }); },
    ellipse(...args) { calls.push({ op: 'ellipse', style: this.fillStyle, args }); },
    moveTo() {}, lineTo() {}, quadraticCurveTo() {}, bezierCurveTo() {},
    fill() { calls.push({ op: 'fill', style: this.fillStyle }); },
    stroke() {},
    save() { calls.push({ op: 'save', style: this.fillStyle }); },
    restore() { calls.push({ op: 'restore', style: this.fillStyle }); },
    translate(...args) { calls.push({ op: 'translate', style: this.fillStyle, args }); },
    rotate(...args) { calls.push({ op: 'rotate', style: this.fillStyle, args }); },
    scale(...args) { calls.push({ op: 'scale', style: this.fillStyle, args }); },
  };
  return { ctx, calls };
}

test('player is drawn as a multi-color rabbit (not a single blue rectangle)', () => {
  const game = new Game();
  const { ctx, calls } = makeCtx();
  game.draw(ctx);
  const colors = new Set(calls.map((c) => c.style));
  assert.ok(colors.size >= 3, `expected >= 3 colors for rabbit, got ${[...colors].join(',')}`);
  assert.ok(calls.some((c) => c.op === 'arc' || c.op === 'ellipse'),
            'expected curved shapes (head / ears / eyes / tail)');
});

test('ears/pose change when jumping', () => {
  const game = new Game();
  game.tap();
  game.player.isJumping = false;
  const grounded = makeCtx();
  game.draw(grounded.ctx);
  game.player.isJumping = true;
  const jumping = makeCtx();
  game.draw(jumping.ctx);
  assert.notDeepEqual(grounded.calls, jumping.calls,
                      'drawing should change when the rabbit jumps (ears tilt back)');
});
