// サイト内のリンク切れと、古いSTEPのURL・番号の残りを確かめるテスト。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// 公開する HTML: index.html, about.html, steps/*.html, guides/*.html, tool/*.html
function listHtml(root) {
  const out = [];
  for (const f of ['index.html', 'about.html']) if (existsSync(join(root, f))) out.push(join(root, f));
  for (const dir of ['steps', 'guides', 'tool']) {
    if (!existsSync(join(root, dir))) continue;
    for (const f of readdirSync(join(root, dir)).sort()) if (f.endsWith('.html')) out.push(join(root, dir, f));
  }
  return out;
}

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i; // http:, https:, mailto:, tel:, data:, javascript:, //host

// ページの href / src のうちサイト内のものを、{ raw, file, hash } にして返す
function internalRefs(page) {
  const html = readFileSync(page, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const refs = [];
  const re = /\s(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let m;
  while ((m = re.exec(html))) {
    const raw = m[1] ?? m[2];
    if (raw === '' || EXTERNAL.test(raw)) continue;
    const [pathPart, hash = ''] = raw.split('#');
    const path = decodeURIComponent(pathPart.split('?')[0]);
    let file = path === '' ? page : path.startsWith('/') ? join(ROOT, path) : resolve(dirname(page), path);
    if (path.endsWith('/') || (existsSync(file) && statSync(file).isDirectory())) file = join(file, 'index.html');
    refs.push({ raw, file, hash: decodeURIComponent(hash) });
  }
  return refs;
}

const idCache = new Map();
function idsIn(file) {
  if (!idCache.has(file)) {
    const ids = new Set();
    const html = readFileSync(file, 'utf8');
    for (const m of html.matchAll(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) ids.add(m[1] ?? m[2]);
    idCache.set(file, ids);
  }
  return idCache.get(file);
}

const rel = (p) => relative(ROOT, p);

test('no broken internal links', () => {
  const pages = listHtml(ROOT);
  assert.ok(pages.length > 0);
  for (const page of pages) {
    for (const ref of internalRefs(page)) {
      assert.ok(existsSync(ref.file), `${rel(page)} → ${ref.raw}`);
      if (ref.hash && ref.file.endsWith('.html')) assert.ok(idsIn(ref.file).has(ref.hash), `${rel(page)} → ${ref.raw} の #${ref.hash}`);
    }
  }
});

test('古いSTEPのURLと、15・16の丸数字がどこにも残っていない', () => {
  for (const page of listHtml(ROOT)) {
    const html = readFileSync(page, 'utf8');
    const oldHref = html.match(/href="[^"]*step\d+\.html/);
    assert.ok(!oldHref, `${rel(page)}: ${oldHref?.[0]}`);
    const oldNumber = html.match(/.{0,20}STEP[⑮⑯]/);
    assert.ok(!oldNumber, `${rel(page)}: ${oldNumber?.[0]}`);
  }
});
