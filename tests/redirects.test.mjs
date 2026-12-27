import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { WERISUPP_REDIRECTS } = require('../common.js');

test('redirects cover every old URL form', () => {
  const lines = readFileSync(new URL('../_redirects', import.meta.url), 'utf8').trim().split('\n');
  const rules = new Map(lines.map((l) => { const [from, to, code] = l.trim().split(/\s+/); assert.equal(code, '301'); return [from, to]; }));
  for (let n = 1; n <= 16; n++) {
    assert.equal(rules.get(`/step${n}`), WERISUPP_REDIRECTS[n]);
    assert.equal(rules.get(`/step${n}.html`), WERISUPP_REDIRECTS[n]);
  }
  // STEP 1 の記事はトップにまとめたので、記事の URL はトップへ転送する
  assert.equal(rules.get('/steps/not-your-fault'), '/');
  assert.equal(rules.get('/steps/not-your-fault.html'), '/');
  assert.equal(rules.size, 34);
  for (const to of rules.values()) assert.ok(existsSync(new URL(to === '/' ? '../index.html' : `..${to}.html`, import.meta.url)), to);
  assert.ok(!existsSync(new URL('../steps/not-your-fault.html', import.meta.url)), '転送元の記事は置かない');
});
