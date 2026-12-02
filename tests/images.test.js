const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const IMAGES = path.join(__dirname, '..', 'site', 'images');

const numbered = (prefix, count) =>
  Array.from({ length: count }, (_, i) => `${prefix}-${i + 1}.jpg`);

const EXPECTED = [
  'intro.jpg', 'millions.jpg', 'sad-cat.jpg', 'alley.jpg', 'experience.jpg',
  ...numbered('trio', 3),
  ...numbered('house-cats', 6),
  ...numbered('big-cats', 5),
  'the-ask.jpg', 'nairobi-map.jpg', ...numbered('nairobi', 2),
  'brazil-map.jpg', 'dollar-a-day.jpg', 'thanks.jpg',
];

const imagePath = (name) => path.join(IMAGES, name);

function dimensions(name) {
  const [w, h] = execFileSync('identify', ['-format', '%w %h', imagePath(name)])
    .toString().trim().split(' ').map(Number);
  return { w, h };
}

test('every expected image exists', () => {
  assert.strictEqual(EXPECTED.length, 26);
  const missing = EXPECTED.filter((name) => !fs.existsSync(imagePath(name)));
  assert.deepStrictEqual(missing, []);
});

test('images are web-sized', () => {
  for (const name of EXPECTED) {
    const { w, h } = dimensions(name);
    assert.ok(Math.max(w, h) <= 1600, `${name} is ${w}x${h}`);
  }
});

test('images carry no metadata', () => {
  for (const name of EXPECTED) {
    const info = execFileSync('identify', ['-verbose', imagePath(name)]).toString();
    assert.ok(!/exif:/i.test(info), `${name} still has EXIF data`);
  }
});

test('rotated photo is portrait', () => {
  const { w, h } = dimensions('house-cats-6.jpg');
  assert.ok(h > w, `house-cats-6.jpg is ${w}x${h}`);
});
