const test = require('node:test');
const assert = require('node:assert');
const { targetIndex, actionForKey } = require('../js/nav.js');

test('next and prev clamp', () => {
  assert.strictEqual(targetIndex(0, 13, 'prev'), 0);
  assert.strictEqual(targetIndex(12, 13, 'next'), 12);
  assert.strictEqual(targetIndex(4, 13, 'next'), 5);
  assert.strictEqual(targetIndex(4, 13, 'prev'), 3);
});

test('button wraps to top', () => {
  assert.strictEqual(targetIndex(12, 13, 'button'), 0);
  assert.strictEqual(targetIndex(3, 13, 'button'), 4);
});

test('keys map to actions', () => {
  assert.strictEqual(actionForKey('ArrowDown'), 'next');
  assert.strictEqual(actionForKey('PageDown'), 'next');
  assert.strictEqual(actionForKey('ArrowUp'), 'prev');
  assert.strictEqual(actionForKey('PageUp'), 'prev');
  assert.strictEqual(actionForKey(' '), null);
  assert.strictEqual(actionForKey('Enter'), null);
  assert.strictEqual(actionForKey('a'), null);
});
