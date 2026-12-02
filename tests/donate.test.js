const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { DONATION_LINKS, pickDonation } = require('../site/js/donate.js');

const SPEC_LINKS = [
  'https://www.pinelandsunleashedrescueco.org/give-1',
  'https://give.phillyzoo.org/give/428528/',
  'https://acctphilly.org/donate-today/',
];

test('list matches the spec', () => {
  assert.deepStrictEqual(DONATION_LINKS, SPEC_LINKS);
});

test('pick uses the random source', () => {
  assert.strictEqual(pickDonation(SPEC_LINKS, () => 0), SPEC_LINKS[0]);
  assert.strictEqual(pickDonation(SPEC_LINKS, () => 0.5), SPEC_LINKS[1]);
  assert.strictEqual(pickDonation(SPEC_LINKS, () => 0.999), SPEC_LINKS[2]);
});

test('every link is https', () => {
  for (const link of DONATION_LINKS) assert.match(link, /^https:\/\//);
});

test('default href is a list member', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'site', 'index.html'), 'utf8');
  const anchor = html.match(/<a[^>]*class="donate"[^>]*>/)[0];
  assert.ok(DONATION_LINKS.includes(anchor.match(/href="([^"]+)"/)[1]));
  assert.match(anchor, /target="_blank"/);
  assert.match(anchor, /rel="noopener"/);
});
