import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCharacter, saveCharacter } from '../src/characters.js';

function makeStore() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}

test('rabbit is the default and the selection is remembered', () => {
  const store = makeStore();
  assert.equal(readCharacter(store), 'rabbit');
  assert.equal(saveCharacter(store, 'daruma'), 'daruma');
  assert.equal(readCharacter(store), 'daruma');
});

test('unknown character names are ignored', () => {
  const store = makeStore();
  saveCharacter(store, 'daruma');
  assert.equal(saveCharacter(store, 'dragon'), 'daruma');
});

test('index.html offers both characters', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /data-character=["']rabbit["']/);
  assert.match(html, /data-character=["']daruma["']/);
});
