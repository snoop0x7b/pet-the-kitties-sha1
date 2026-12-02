const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'site', 'css', 'styles.css'), 'utf8');

test('focus ring is two-tone so it shows on cream and navy', () => {
  const rule = css.match(/^:focus-visible\s*\{([^}]*)\}/m)[1];
  assert.match(rule, /outline:[^;]*var\(--ink\)/);
  assert.match(rule, /box-shadow:[^;]*var\(--mist\)/);
});
