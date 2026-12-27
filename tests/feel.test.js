import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { Coin } from '../src/coin.js';

function makeCtx() {
  const calls = [];
  const ctx = {
    fillStyle: '#000',
    fillRect(...args) { calls.push({ op: 'fillRect', style: this.fillStyle, args }); },
    clearRect() {}, beginPath() { calls.push({ op: 'beginPath', style: this.fillStyle }); },
    closePath() {}, arc(...args) { calls.push({ op: 'arc', style: this.fillStyle, args }); },
    ellipse(...args) { calls.push({ op: 'ellipse', style: this.fillStyle, args }); },
    moveTo() {}, lineTo() {}, quadraticCurveTo() {}, bezierCurveTo() {},
    fill() { calls.push({ op: 'fill', style: this.fillStyle }); },
    stroke() {},
    save() { calls.push({ op: 'save', style: this.fillStyle }); },
    restore() { calls.push({ op: 'restore', style: this.fillStyle }); },
    translate(...args) { calls.push({ op: 'translate', style: this.fillStyle, args }); },
    rotate() {},
    scale(...args) { calls.push({ op: 'scale', style: this.fillStyle, args }); },
  };
  return { ctx, calls };
}

test('coin is drawn as a shiny spinning circle (not a square)', () => {
  const game = new Game(() => 0.5);
  game.coins = [new Coin(400, 250)];
  const a = makeCtx();
  game.draw(a.ctx);
  assert.equal(a.calls.filter((c) => c.op === 'fillRect').length, 2,
               'only sky and ground should be fillRect');
  const curves = a.calls.filter((c) => c.op === 'arc' || c.op === 'ellipse');
  assert.ok(curves.length >= 2, 'coin should have curved body and highlight');
  const coinColors = new Set(curves.map((c) => c.style));
  assert.ok(coinColors.size >= 2, 'coin body and highlight should differ in color');
  game.time = 0.4;
  const b = makeCtx();
  game.draw(b.ctx);
  assert.notDeepEqual(a.calls, b.calls, 'coin should spin over time');
});

test('rabbit stretches while rising and squashes while falling', () => {
  const game = new Game(() => 0.5);
  game.player.isJumping = true;
  game.player.vy = -650;
  const rising = makeCtx();
  game.draw(rising.ctx);
  game.player.vy = 650;
  const falling = makeCtx();
  game.draw(falling.ctx);
  game.player.isJumping = false;
  game.player.vy = 0;
  const grounded = makeCtx();
  game.draw(grounded.ctx);

  const r = rising.calls.filter((c) => c.op === 'scale');
  const f = falling.calls.filter((c) => c.op === 'scale');
  assert.equal(r.length, 1, 'expected one scale transform while jumping');
  assert.equal(f.length, 1);
  assert.notDeepEqual(r[0].args, f[0].args, 'vertical stretch should differ from squash');
  assert.ok(r[0].args[1] > 1 && f[0].args[1] < 1, 'rising stretches vertically, falling squashes');
  assert.ok(grounded.calls.filter((c) => c.op === 'scale')
              .every((c) => c.args[0] === 1 && c.args[1] === 1),
            'no squash/stretch when grounded (only neutral scale allowed)');
});
