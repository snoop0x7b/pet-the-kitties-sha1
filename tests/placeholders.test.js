const test = require('node:test');
const assert = require('node:assert');
const { initPlaceholders } = require('../site/js/placeholders.js');

function fakeImage({ complete, naturalWidth, alt }) {
  const listeners = {};
  return {
    complete, naturalWidth, alt, replacedWith: null,
    addEventListener(type, fn) { listeners[type] = fn; },
    fire(type) { listeners[type](); },
    replaceWith(node) { this.replacedWith = node; },
  };
}

function fakeDoc(images) {
  return {
    querySelectorAll: () => images,
    createElement: (tag) => {
      const attrs = {};
      return { tag, className: '', attrs, setAttribute: (k, v) => { attrs[k] = v; } };
    },
  };
}

test('already-broken image becomes a labelled placeholder', () => {
  const img = fakeImage({ complete: true, naturalWidth: 0, alt: 'A cat' });
  initPlaceholders(fakeDoc([img]));
  assert.strictEqual(img.replacedWith.className, 'placeholder');
  assert.strictEqual(img.replacedWith.attrs.role, 'img');
  assert.strictEqual(img.replacedWith.attrs['aria-label'], 'A cat');
});

test('image that fails later becomes a placeholder', () => {
  const img = fakeImage({ complete: false, naturalWidth: 0, alt: 'A cat' });
  initPlaceholders(fakeDoc([img]));
  assert.strictEqual(img.replacedWith, null);
  img.fire('error');
  assert.strictEqual(img.replacedWith.className, 'placeholder');
});

test('loaded image is left alone', () => {
  const img = fakeImage({ complete: true, naturalWidth: 800, alt: 'A cat' });
  initPlaceholders(fakeDoc([img]));
  assert.strictEqual(img.replacedWith, null);
});
