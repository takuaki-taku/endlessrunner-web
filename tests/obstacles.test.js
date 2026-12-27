import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { Obstacle } from '../src/entities.js';

function makeCtx() {
  const calls = [];
  const ctx = {
    fillStyle: '#000',
    fillRect(...args) { calls.push({ op: 'fillRect', style: this.fillStyle, args }); },
    clearRect() {}, beginPath() { calls.push({ op: 'beginPath', style: this.fillStyle }); },
    closePath() {}, arc(...args) { calls.push({ op: 'arc', style: this.fillStyle, args }); },
    ellipse(...args) { calls.push({ op: 'ellipse', style: this.fillStyle, args }); },
    moveTo(...args) { calls.push({ op: 'moveTo', style: this.fillStyle, args }); },
    lineTo(...args) { calls.push({ op: 'lineTo', style: this.fillStyle, args }); },
    quadraticCurveTo() {}, bezierCurveTo() {},
    fill() { calls.push({ op: 'fill', style: this.fillStyle }); },
    stroke() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
  };
  return { ctx, calls };
}

test('spawnObstacle assigns rock or spike type', () => {
  const g1 = new Game(() => 0.1);
  const o1 = g1.spawnObstacle();
  const g2 = new Game(() => 0.9);
  const o2 = g2.spawnObstacle();
  assert.ok(['rock', 'spike'].includes(o1.type));
  assert.ok(['rock', 'spike'].includes(o2.type));
  assert.notEqual(o1.type, o2.type, 'both variants should be reachable');
});

test('rock and spike are drawn differently (curved rock, angular spike)', () => {
  const game = new Game(() => 0.5);
  const a = new Obstacle(300, { w: 40, h: 60 });
  a.type = 'rock';
  const b = new Obstacle(420, { w: 40, h: 60 });
  b.type = 'spike';
  game.obstacles = [a];
  const rock = makeCtx();
  game.draw(rock.ctx);
  game.obstacles = [b];
  const spike = makeCtx();
  game.draw(spike.ctx);
  assert.notDeepEqual(rock.calls, spike.calls, 'rock and spike drawings must differ');
  assert.ok(rock.calls.some((c) => c.op === 'ellipse' || c.op === 'arc'), 'rock should use curves');
  assert.ok(spike.calls.some((c) => c.op === 'lineTo'), 'spike should use triangular lines');
  const rockColors = new Set(rock.calls.map((c) => c.style));
  assert.ok(rockColors.size >= 4, 'expected rabbit + rock colors');
});
