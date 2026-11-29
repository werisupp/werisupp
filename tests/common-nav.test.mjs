import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const {
  WERISUPP_STEPS,
  WERISUPP_STAGES,
  WERISUPP_GUIDES,
  WERISUPP_REDIRECTS,
  stepHref,
  guideHref,
  findStepBySlug,
  circled,
  pageInfo,
  neighbors,
  readProgress,
  recordVisit,
} = require('../common.js');

// 本物の localStorage 代わりの最小実装
function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

test('STEP一覧は14件・番号は1から順・slugは重複なし', () => {
  assert.equal(WERISUPP_STEPS.length, 14);
  assert.deepEqual(WERISUPP_STEPS.map((s) => s.n), [...Array(14)].map((_, i) => i + 1));
  assert.equal(new Set(WERISUPP_STEPS.map((s) => s.slug)).size, 14);
  assert.deepEqual(WERISUPP_STEPS[1], { n: 2, slug: 'browse-jobs', stage: 'know', title: '転職サイトに登録して、求人を眺める', duration: WERISUPP_STEPS[1].duration, ready: true, todos: WERISUPP_STEPS[1].todos });
});

test('段階は6つで、すべてのSTEPがちょうど1つの段階に入る', () => {
  assert.deepEqual(WERISUPP_STAGES.map((p) => [p.key, p.label, p.from, p.to]), [
    ['notice', '気づく', 1, 1],
    ['know', '求人を見て知る', 2, 2],
    ['material', '強みの材料を作る', 3, 4],
    ['decide', '転職の軸を決めて、エージェントへ', 5, 6],
    ['apply', '応募・面接', 7, 11],
    ['offer', '内定・退職', 12, 14],
  ]);
  for (const s of WERISUPP_STEPS) {
    const st = WERISUPP_STAGES.find((p) => p.key === s.stage);
    assert.ok(st && s.n >= st.from && s.n <= st.to, `STEP ${s.n} の段階`);
  }
});

test('付録は time・items・rest', () => {
  assert.deepEqual(WERISUPP_GUIDES.map((g) => g.slug), ['time', 'items', 'rest']);
});

test('古いURLの転送先は実在するSTEP・付録を指す', () => {
  assert.deepEqual(Object.keys(WERISUPP_REDIRECTS).map(Number), [...Array(16)].map((_, i) => i + 1));
  assert.equal(WERISUPP_REDIRECTS[1], '/steps/not-your-fault');
  assert.equal(WERISUPP_REDIRECTS[8], '/steps/browse-jobs');
  for (const to of Object.values(WERISUPP_REDIRECTS)) {
    const m = to.match(/^\/(steps|guides)\/([a-z-]+)$/);
    assert.ok(m, to);
    if (m[1] === 'steps') assert.ok(findStepBySlug(m[2]), to);
    else assert.ok(WERISUPP_GUIDES.some((g) => g.slug === m[2]), to);
  }
});

test('stepHref・guideHref・findStepBySlug', () => {
  assert.equal(stepHref('../', WERISUPP_STEPS[5]), '../steps/agent.html');
  assert.equal(stepHref('./', findStepBySlug('not-your-fault')), './steps/not-your-fault.html');
  assert.equal(guideHref('../', WERISUPP_GUIDES[2]), '../guides/rest.html');
  assert.equal(findStepBySlug('agent').n, 6);
  assert.equal(findStepBySlug('nothing'), null);
});

test('circled は1〜16を丸数字にする', () => {
  assert.equal(circled(1), '①');
  assert.equal(circled(3), '③');
  assert.equal(circled(16), '⑯');
});

test('pageInfo はルート直下を判定する', () => {
  assert.equal(pageInfo('/', '/common.js').kind, 'map');
  assert.equal(pageInfo('/index.html', '/common.js').kind, 'map');
  assert.equal(pageInfo('/about.html', '/common.js').kind, 'about');
  assert.deepEqual(pageInfo('/', '/common.js'), { kind: 'map', step: null, guide: null, root: './' });
});

test('pageInfo は .html を省いた URL も判定する（Cloudflare Pages の形）', () => {
  assert.equal(pageInfo('/index', '/common.js').kind, 'map');
  assert.equal(pageInfo('/about', '/common.js').kind, 'about');
  assert.deepEqual(pageInfo('/tool/', '/common.js'), { kind: 'tool', step: null, guide: null, root: '../' });
});

test('pageInfo は tool 配下を判定し、ルートへの相対パスを返す', () => {
  assert.deepEqual(pageInfo('/tool/axis.html', '/common.js'), { kind: 'tool', step: null, guide: null, root: '../' });
  assert.deepEqual(pageInfo('/werisupp/tool/index.html', '/werisupp/common.js'), { kind: 'tool', step: null, guide: null, root: '../' });
});

test('pageInfo は新しい記事と付録を見分ける', () => {
  assert.deepEqual(pageInfo('/steps/agent.html', '/common.js'), { kind: 'step', step: 6, guide: null, root: '../' });
  assert.deepEqual(pageInfo('/steps/agent', '/common.js'), { kind: 'step', step: 6, guide: null, root: '../' });
  assert.deepEqual(pageInfo('/guides/rest', '/common.js'), { kind: 'guide', step: null, guide: 'rest', root: '../' });
  assert.deepEqual(pageInfo('/guides/time.html', '/common.js'), { kind: 'guide', step: null, guide: 'time', root: '../' });
  assert.equal(pageInfo('/steps/unknown.html', '/common.js').kind, 'other');
  assert.equal(pageInfo('/guides/unknown', '/common.js').kind, 'other');
  assert.equal(pageInfo('/werisupp/steps/agent.html', '/werisupp/common.js').root, '../');
});

test('pageInfo は一覧にないページと古い stepN.html を other にする', () => {
  assert.equal(pageInfo('/step99.html', '/common.js').kind, 'other');
  assert.equal(pageInfo('/step3.html', '/common.js').kind, 'other');
  assert.equal(pageInfo('/step3.html', '/common.js').step, null);
  assert.deepEqual(pageInfo('/hoge.html', '/common.js'), { kind: 'other', step: null, guide: null, root: './' });
});

test('neighbors の端', () => {
  assert.equal(neighbors(1).prev, null);
  assert.equal(neighbors(1).next.n, 2);
  assert.equal(neighbors(14).next, null);
  assert.equal(neighbors(14).prev.n, 13);
  assert.equal(neighbors(3).prev.n, 2);
  assert.equal(neighbors(3).next.n, 4);
});

test('recordVisit は訪問を重複なく記録し last を更新する', () => {
  const storage = memoryStorage();
  assert.deepEqual(readProgress(storage), { visited: [], last: null });
  recordVisit(storage, 3);
  recordVisit(storage, 5);
  assert.deepEqual(recordVisit(storage, 3), { visited: [3, 5], last: 3 });
  assert.deepEqual(readProgress(storage), { visited: [3, 5], last: 3 });
});

test('recordVisit は保存が例外を投げても落ちない', () => {
  const broken = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); },
  };
  assert.doesNotThrow(() => recordVisit(broken, 4));
  assert.deepEqual(recordVisit(broken, 4), { visited: [4], last: 4 });
  assert.deepEqual(readProgress(broken), { visited: [], last: null });
  assert.deepEqual(readProgress(null), { visited: [], last: null });
  assert.doesNotThrow(() => recordVisit(null, 4));
});

test('readProgress は壊れたデータを無視する', () => {
  const storage = memoryStorage();
  storage.setItem('werisupp.progress.v1', '{');
  assert.deepEqual(readProgress(storage), { visited: [], last: null });
  storage.setItem('werisupp.progress.v1', JSON.stringify({ visited: 'x', last: 'y' }));
  assert.deepEqual(readProgress(storage), { visited: [], last: null });
  storage.setItem('werisupp.progress.v1', JSON.stringify({ visited: [2, 99, 'a', 2], last: 99 }));
  assert.deepEqual(readProgress(storage), { visited: [2], last: null });
});

test('各STEPのやることは2〜4個で、HTMLの「この記事でやること」と一致する', () => {
  for (const s of WERISUPP_STEPS) {
    assert.ok(s.todos.length >= 2 && s.todos.length <= 4, s.slug);
    const html = readFileSync(new URL(`../steps/${s.slug}.html`, import.meta.url), 'utf8');
    const items = [...html.match(/<ol class="step-todos">([\s\S]*?)<\/ol>/)[1].matchAll(/<li>([^<]*)<\/li>/g)].map((m) => m[1]);
    assert.deepEqual(items, s.todos);
    const summary = html.match(/<section class="step-summary"[\s\S]*?<ul>([\s\S]*?)<\/ul>/)[1];
    assert.equal([...summary.matchAll(/<li>/g)].length, 3, `${s.slug} の結論は3行`);
  }
});
