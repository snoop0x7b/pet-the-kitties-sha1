const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', 'site');
const readPage = () => fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const squash = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();

const SECTION_IDS = [
  'intro', 'millions', 'sad-cat', 'alley', 'experience', 'trio', 'house-cats',
  'big-cats', 'the-ask', 'nairobi', 'brazil', 'dollar-a-day', 'thanks',
];

const DECK_COPY = [
  'Pet the Kitties',
  'A charity presentation by Zach Stein',
  'Every Day Millions of Cats Don’t get petted',
  'Sad cat not getting petted',
  'Experience you can trust',
  'The ask',
  'Nairobi, Kenya',
  'Just a dollar a day',
  'Don’t make Sarah McLachlan Sad',
  'Thank you for your patronage',
];

const CREDIT = 'Photo: Terence Gui, public domain (Wikimedia Commons)';
const DISCLAIMER = 'Not affiliated with or endorsed by Sarah McLachlan.';

function sectionHtml(html, id) {
  const match = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
  return match ? match[0] : '';
}

test('sections are in spec order', () => {
  const ids = [...readPage().matchAll(/<section[^>]*class="slide\b[^"]*"[^>]*id="([^"]+)"/g)]
    .map((m) => m[1]);
  assert.deepStrictEqual(ids, SECTION_IDS);
});

test('copy matches the deck', () => {
  const text = squash(readPage());
  for (const line of DECK_COPY) {
    assert.ok(text.includes(squash(line)), `missing: ${line}`);
  }
});

test('credit and disclaimer present', () => {
  const section = sectionHtml(readPage(), 'dollar-a-day');
  assert.ok(section.includes(CREDIT), 'credit missing from #dollar-a-day');
  assert.ok(section.includes(DISCLAIMER), 'disclaimer missing from #dollar-a-day');
});

test('no stale license captions', () => {
  assert.ok(!readPage().includes('Unknown Author'));
});

test('every image file exists and has alt', () => {
  const imgs = [...readPage().matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.ok(imgs.length >= 26, `only ${imgs.length} images`);
  for (const img of imgs) {
    const src = img.match(/src="([^"]+)"/)[1];
    assert.ok(fs.existsSync(path.join(ROOT, src)), `missing file: ${src}`);
    assert.match(img, /alt="[^"]+"/, `no alt: ${src}`);
  }
});
