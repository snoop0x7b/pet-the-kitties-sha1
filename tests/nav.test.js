const test = require('node:test');
const assert = require('node:assert');
const { targetIndex, actionForKey } = require('../site/js/nav.js');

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

const { releaseFocus } = require('../site/js/nav.js');

// activeIn: 'other' section, 'target' section, or 'none' (e.g. the fixed ▼ button).
function fakeFocus(activeIn) {
  const target = { id: 'target' };
  const other = { id: 'other' };
  const section = { other, target, none: null }[activeIn];
  const active = { blurred: false, blur() { this.blurred = true; }, closest: () => section };
  return { doc: { activeElement: active }, active, target };
}

test('focus left behind in another section is released', () => {
  const { doc, active, target } = fakeFocus('other');
  releaseFocus(doc, target);
  assert.strictEqual(active.blurred, true);
});

test('focus inside the target section is kept', () => {
  const { doc, active, target } = fakeFocus('target');
  releaseFocus(doc, target);
  assert.strictEqual(active.blurred, false);
});

test('focus on controls outside sections is kept', () => {
  const { doc, active, target } = fakeFocus('none');
  releaseFocus(doc, target);
  assert.strictEqual(active.blurred, false);
});
