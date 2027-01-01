import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const require = createRequire(import.meta.url);
const {
  WERISUPP_STEPS,
  WERISUPP_STAGES,
  WERISUPP_GUIDES,
  WERISUPP_REDIRECTS,
  stepHref,
  guideHref,
  findStepBySlug,
  homeStep,
  titleParts,
  WERISUPP_PR_PARTS,
  markHomeRead,
  WERISUPP_PROGRESS_KEY,
  WERISUPP_PICKS_KEY,
  readPicks,
  savePicks,
  pageInfo,
  neighbors,
  readProgress,
  recordVisit,
  setTodo,
  stageStatus,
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
  assert.deepEqual(WERISUPP_STEPS[1], { n: 2, slug: 'browse-jobs', stage: 'know', title: '自分を必要としてくれる会社を、求人で探してみる', duration: WERISUPP_STEPS[1].duration, ready: true, todos: WERISUPP_STEPS[1].todos });
});

test('段階は6つで、すべてのSTEPがちょうど1つの段階に入る', () => {
  assert.deepEqual(WERISUPP_STAGES.map((p) => [p.key, p.label, p.from, p.to]), [
    ['notice', '気づく', 1, 1],
    ['know', '求人を見て知る', 2, 2],
    ['material', '自己PRの材料を集める', 3, 4],
    ['decide', '転職の軸を決めて、エージェントへ', 5, 6],
    ['apply', '応募・面接', 7, 11],
    ['offer', '内定・退職', 12, 14],
  ]);
  for (const s of WERISUPP_STEPS) {
    const st = WERISUPP_STAGES.find((p) => p.key === s.stage);
    assert.ok(st && s.n >= st.from && s.n <= st.to, `STEP ${s.n} の段階`);
  }
});

test('付録は time・items・job-posting・rest', () => {
  assert.deepEqual(WERISUPP_GUIDES.map((g) => g.slug), ['time', 'items', 'job-posting', 'rest']);
});

test('古いURLの転送先は実在するSTEP・付録を指す', () => {
  assert.deepEqual(Object.keys(WERISUPP_REDIRECTS).map(Number), [...Array(16)].map((_, i) => i + 1));
  assert.equal(WERISUPP_REDIRECTS[1], '/');
  assert.equal(WERISUPP_REDIRECTS[8], '/steps/browse-jobs');
  for (const to of Object.values(WERISUPP_REDIRECTS)) {
    if (to === '/') continue; // STEP 1 はトップ
    const m = to.match(/^\/(steps|guides)\/([a-z-]+)$/);
    assert.ok(m, to);
    if (m[1] === 'steps') assert.ok(findStepBySlug(m[2]), to);
    else assert.ok(WERISUPP_GUIDES.some((g) => g.slug === m[2]), to);
  }
});

test('stepHref・guideHref・findStepBySlug', () => {
  assert.equal(stepHref('../', WERISUPP_STEPS[5]), '../steps/agent.html');
  assert.equal(stepHref('./', findStepBySlug('not-your-fault')), './index.html');
  assert.equal(stepHref('../', findStepBySlug('not-your-fault')), '../index.html');
  assert.equal(guideHref('../', WERISUPP_GUIDES[3]), '../guides/rest.html');
  assert.equal(findStepBySlug('agent').n, 6);
  assert.equal(findStepBySlug('nothing'), null);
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

test('readProgress tolerates broken storage', () => {
  for (const raw of [null, 'x', '[]', '{"done":5}', '{"done":{"nope":[0],"agent":[0,0,99,-1]},"last":"a"}']) {
    const s = memoryStorage(); if (raw !== null) s.setItem('werisupp.progress.v2', raw);
    const p = readProgress(s);
    assert.ok(p.last === null);
    assert.ok(!('nope' in p.done));
    if (p.done.agent) assert.deepEqual(p.done.agent, [0]);
  }
  const throwing = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.deepEqual(readProgress(throwing), { last: null, done: {} });
  assert.doesNotThrow(() => setTodo(throwing, 'agent', 0, true));
  assert.deepEqual(readProgress(null), { last: null, done: {} });
  assert.doesNotThrow(() => recordVisit(null, 4));
  assert.doesNotThrow(() => setTodo(null, 'agent', 0, true));
});

test('readProgress は v1 の保存を読まない', () => {
  const s = memoryStorage();
  s.setItem('werisupp.progress.v1', JSON.stringify({ visited: [2], last: 2 }));
  assert.deepEqual(readProgress(s), { last: null, done: {} });
  assert.equal(s.getItem('werisupp.progress.v1') !== null, true);
});

test('readProgress は番号を整えて、空の STEP を捨てる', () => {
  const s = memoryStorage();
  s.setItem('werisupp.progress.v2', JSON.stringify({ last: 6, done: { agent: [2, 0, 2, 1.5, '1'], strengths: [99], documents: 'x' } }));
  assert.deepEqual(readProgress(s), { last: 6, done: { agent: [0, 2] } });
});

test('setTodo で付けて外せる', () => {
  const s = memoryStorage();
  setTodo(s, 'agent', 1, true);
  assert.deepEqual(readProgress(s).done.agent, [1]);
  setTodo(s, 'agent', 0, true);
  setTodo(s, 'agent', 0, true);
  assert.deepEqual(readProgress(s).done.agent, [0, 1]);
  setTodo(s, 'agent', 1, false);
  setTodo(s, 'agent', 0, false);
  assert.deepEqual(readProgress(s).done.agent ?? [], []);
  assert.ok(!('agent' in readProgress(s).done));
});

test('setTodo は知らない slug・範囲外の番号を無視する', () => {
  const s = memoryStorage();
  setTodo(s, 'agent', 0, true);
  assert.deepEqual(setTodo(s, 'nope', 0, true), { last: null, done: { agent: [0] } });
  assert.deepEqual(setTodo(s, 'agent', 99, true), { last: null, done: { agent: [0] } });
  assert.deepEqual(setTodo(s, 'agent', -1, true), { last: null, done: { agent: [0] } });
  assert.deepEqual(readProgress(s), { last: null, done: { agent: [0] } });
});

test('setTodo は保存できなくても結果を返す', () => {
  const broken = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.deepEqual(setTodo(broken, 'agent', 0, true), { last: null, done: { agent: [0] } });
});

test('recordVisit は done を残して last だけ更新する', () => {
  const s = memoryStorage();
  setTodo(s, 'agent', 1, true);
  assert.deepEqual(recordVisit(s, 3), { last: 3, done: { agent: [1] } });
  assert.deepEqual(readProgress(s), { last: 3, done: { agent: [1] } });
  assert.deepEqual(recordVisit(s, 99), { last: 3, done: { agent: [1] } });
});

test('stageStatus for a first-time visitor', () => {
  assert.ok(stageStatus({ last: null, done: {} }).every((x) => x.state === 'todo'));
});

test('stageStatus は済み・いまここ・まだを出す', () => {
  const all = (slug) => WERISUPP_STEPS.find((s) => s.slug === slug).todos.map((_, i) => i);
  const st = stageStatus({ last: 3, done: { 'not-your-fault': all('not-your-fault'), 'browse-jobs': all('browse-jobs'), strengths: [0] } });
  assert.deepEqual(st.map((x) => x.state), ['done', 'done', 'current', 'todo', 'todo', 'todo']);
  assert.equal(st[2].done, 1);
  assert.equal(st[2].total, 2 + 3);
  assert.equal(st[2].key, 'material');
  assert.equal(st[2].label, '自己PRの材料を集める');
});

test('stageStatus は、チェックがある最後の段階を「いまここ」にする', () => {
  const all = (slug) => WERISUPP_STEPS.find((s) => s.slug === slug).todos.map((_, i) => i);
  const states = (done) => stageStatus({ last: null, done }).map((x) => x.state);
  // STEP③ に1つだけ → 1・2段階は「まだ」、3段階が「いまここ」
  const only3 = stageStatus({ last: 3, done: { strengths: [0] } });
  assert.deepEqual(only3.map((x) => x.state), ['todo', 'todo', 'current', 'todo', 'todo', 'todo']);
  assert.deepEqual([only3[0].done, only3[0].total], [0, 1]);
  // 前の段階が途中でも、あとの段階にチェックがあれば、そちらが「いまここ」
  assert.deepEqual(states({ 'browse-jobs': [0], agent: [0] }), ['todo', 'todo', 'todo', 'current', 'todo', 'todo']);
  // チェックがある最後の段階を全部済ませていたら、次の段階が「いまここ」
  assert.deepEqual(states({ 'not-your-fault': all('not-your-fault') }), ['done', 'current', 'todo', 'todo', 'todo', 'todo']);
  assert.deepEqual(states({ 'browse-jobs': all('browse-jobs') }), ['todo', 'done', 'current', 'todo', 'todo', 'todo']);
  // 最後の段階まで全部済ませたら「いまここ」はない
  const everything = {};
  for (const s of WERISUPP_STEPS) everything[s.slug] = all(s.slug);
  assert.ok(stageStatus({ last: 14, done: everything }).every((x) => x.state === 'done'));
  const lastOnly = {};
  for (const s of WERISUPP_STEPS.filter((s) => s.stage === 'offer')) lastOnly[s.slug] = all(s.slug);
  assert.deepEqual(states(lastOnly), ['todo', 'todo', 'todo', 'todo', 'todo', 'done']);
});

// STEP 1 は記事を持たず、トップそのもの（2026-12-15 オーナーの判断）
test('STEP 1 だけがトップを入口にし、やることは「トップを最後まで読む」1つ', () => {
  assert.deepEqual(WERISUPP_STEPS.filter((s) => s.home).map((s) => s.n), [1]);
  assert.equal(homeStep().slug, 'not-your-fault');
  assert.deepEqual(homeStep().todos, ['トップを最後まで読む']);
});

test('markHomeRead はトップを読み終えたら STEP 1 を済みにし、2回目は何もしない', () => {
  const s = memoryStorage();
  const p = markHomeRead(s);
  assert.deepEqual(p.done, { 'not-your-fault': [0] });
  assert.equal(markHomeRead(s), null);
  assert.deepEqual(readProgress(s).done, { 'not-your-fault': [0] });
  assert.deepEqual(stageStatus(readProgress(s)).map((x) => x.state), ['done', 'current', 'todo', 'todo', 'todo', 'todo']);
  // 前の記事のチェック（3つ）が残っている人も、1つ目が残れば済みのまま
  const old = memoryStorage();
  old.setItem(WERISUPP_PROGRESS_KEY, JSON.stringify({ last: 1, done: { 'not-your-fault': [0, 1, 2] } }));
  assert.deepEqual(readProgress(old).done, { 'not-your-fault': [0] });
});

test('各STEPのやることは2〜4個で、HTMLの「この記事でやること」と一致する', () => {
  for (const s of WERISUPP_STEPS) {
    if (s.home) continue;
    assert.ok(s.todos.length >= 2 && s.todos.length <= 4, s.slug);
    const html = readFileSync(new URL(`../steps/${s.slug}.html`, import.meta.url), 'utf8');
    const items = [...html.match(/<ol class="step-todos">([\s\S]*?)<\/ol>/)[1].matchAll(/<li>([^<]*)<\/li>/g)].map((m) => m[1]);
    assert.deepEqual(items, s.todos);
    if (html.includes('art-page')) continue; // トップと同じ見た目の記事は、悩みと節の見出しで伝えるので「この記事の結論」を置かない
    const summary = html.match(/<section class="step-summary"[\s\S]*?<ul>([\s\S]*?)<\/ul>/)[1];
    assert.equal([...summary.matchAll(/<li>/g)].length, 3, `${s.slug} の結論は3行`);
  }
});

// トップの道筋は、オーナーが承認した試作どおり段階ごとのカード6枚。各カードはその段階の記事へのリンク（全STEPはメニューから開ける）。
// ただし STEP 1（気づく）はトップそのものなので、リンクではないカードにする
test('トップの道筋は6段階で、STEP 1 はこのページ、ほかの段階は記事へのリンク', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('<div class="top-stage" data-stage="notice">'));
  assert.ok(!html.includes('not-your-fault'));
  for (const st of WERISUPP_STAGES) {
    if (st.key === 'notice') continue;
    const m = html.match(new RegExp(`<a class="top-stage" data-stage="${st.key}" href="\\./steps/([a-z-]+)\\.html"`));
    assert.ok(m, st.key);
    assert.equal(findStepBySlug(m[1]).stage, st.key, `${st.key} のリンク先はその段階の記事`);
  }
  assert.ok(html.includes('href="./guides/rest.html#soudan"'));
  // 固定ボタンと「エージェントから始める」はサイト内の記事へのリンクなので［PR］を付けない（試作どおり）
  assert.equal((html.match(/［PR］/g) || []).length, 0);
  assert.ok(html.includes('class="site-pr-banner"'), 'サイト上部のPR表記は残す');
});

// 「強みの見本」のカードはトップに置かない（2026-12-15 オーナーの判断。登録の流れの途中で、別のページへ出ていかないように）
test('トップに「強みの見本」のカードがない', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(!html.includes('./tool/self.html'));
  assert.ok(!html.includes('強みの見本を見てみる'));
});

test('メニューと最後のSTEPのボタンは、トップを「トップ」と呼ぶ', () => {
  const src = readFileSync(new URL('../common.js', import.meta.url), 'utf8');
  assert.ok(src.includes("navLink('index.html', 'トップ'"));
  assert.ok(src.includes("['トップに戻る']"));
  assert.ok(!src.includes('全体マップ'));
});

// トップ＝STEP 1。消した STEP 1 の記事から、休んでいい・上司のマネジメント・対等な契約・価値の根拠を、出典つきで入れた（2026-12-15 オーナーの判断）
test('トップは STEP 1 の中身を持ち、「休んでいい」は悪循環より前にある', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  // 2026-12-26 オーナー承認の構成: 入口 → 問い1（教わらない・上司）→ 問い2（物差し・価値）→ 問い3（契約・いる場所）→ 問い4（まとめ〜結び）
  const order = ['atehamaru', 'yasumu', 'q1', 'tsumazuku', 'joushi', 'q2', 'monosashi', 'kachi', 'q3', 'taito', 'kaerareru', 'q4', 'konshu', 'fuan', 'michisuji']
    .map((id) => html.indexOf(`id="${id}"`));
  assert.ok(order.every((i) => i > 0), '節がそろっている');
  assert.deepEqual([...order].sort((a, b) => a - b), order, '節の順');
  assert.ok(html.includes('href="./guides/rest.html"'), '休み方と相談先への案内');
  const plain = html.replace(/<[^>]+>/g, ''); // 文節ごとの <span class="pj"> を外した文
  for (const src of ['HR総研', '労働契約法 第3条', 'マイナビ「中途採用状況調査']) {
    assert.ok(plain.includes(src), `出典: ${src}`);
  }
  assert.ok(plain.includes('架空の例'), '事例が架空だと書く');
  // 結果を約束する書き方をしない
  for (const word of ['必ず', 'きっと', '100%']) assert.ok(!html.includes(word), word);
});

// 資料のおすすめトップ5（2026-12-16 オーナーの判断）。年と出典を確かめられなかった数字は外した
test('トップの気持ちのチェックと、価値の節の結び', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sec = html.slice(html.indexOf('id="atehamaru"'), html.indexOf('id="yasumu"'));
  // 2026-12-27: 4つの問いと1対1の4つ。番号（問いの番号と同じ形）で対応を示し、返事の矢印からその問いへ移れる
  assert.ok(sec.replace(/<[^>]+>/g, '').includes('誰にも言えず、こんなふうに思っていませんか？'), '悩みの見出し')
  assert.equal((sec.match(/<button/g) || []).length, 4, 'チェックは4つ');
  // 文節ごとの <span class="pj"> を外して文を比べる
  const text = sec.replace(/<[^>]+>/g, '');
  const qs = ['私がダメだから？', 'ほかで通用する？', '辞めるのは逃げ？', 'まず何をすれば？'];
  qs.forEach((q, i) => {
    assert.ok(sec.includes(`<span class="top-chk-num" aria-hidden="true">${i + 1}</span>`), `項目${i + 1}に番号`);
    assert.ok(sec.includes(`href="#q${i + 1}"><span><span class="pj">「${q}」</span>`), `項目${i + 1}から問い${i + 1}へ移れる`);
    assert.ok(!text.includes(`問い${i + 1}`), '「問いN」の文字は出さない');
  });
  assert.ok(text.includes('「自分を採ってくれる会社なんて、ほかにない」と思う'));
  assert.ok(text.includes('辞めたいけれど、逃げや負けのようで恥ずかしい'));
  // 外した具体的な場面は「教わらない職場」の節に入れた
  const tsu = html.slice(html.indexOf('id="tsumazuku"'), html.indexOf('id="joushi"')).replace(/<[^>]+>/g, '');
  for (const w of ['質問しにくい空気', '誰も教えてくれない', '仕事のできる上司と同じレベルを求められる']) assert.ok(tsu.includes(w), w);
  const plain = html.replace(/<[^>]+>/g, '');
  assert.ok(plain.includes('自分の言葉で言えた'), '価値を自分の言葉で言える');
  // 「年次で管理職になりやすい」（日本労働研究雑誌）は 2026-12-26 に外した
  for (const gone of ['パーソル総合研究所', 'エン・ジャパン', '37.6', '12.9', '日本労働研究雑誌', '年次で管理職']) assert.ok(!plain.includes(gone), gone);
  // 数字は出典の原文で確かめた年・件数と一緒に書く（HR総研 2025年・有効回答284件、マイナビ 中途採用状況調査2025年版 33.8%＋42.7%＝76.5%、人事担当者1,500名）
  for (const year of ['2025年、', '有効回答284件', '大企業41%・中堅48%', '中途採用状況調査2025年版（2024年実績）', '33.8%', '42.7%', '合計76.5%', '1,500名']) assert.ok(plain.includes(year), year);
});

test('トップの事例は1人ずつ切り替えられ、JavaScript がないときは3人とも見える', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../top.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.equal((html.match(/class="top-case-one"/g) || []).length, 3);
  assert.ok(js.includes("$('#top-case')"));
  assert.ok(css.includes('.top-js .top-case-one:not(.is-on)'), '隠すのは JavaScript があるときだけ');
});

test('トップを読み終えた直後は「前回の続き」を新しく足さない', () => {
  const src = readFileSync(new URL('../common.js', import.meta.url), 'utf8');
  assert.ok(src.includes('setupTopProgress(updated, info.root, true)'));
  assert.ok(src.includes('else if (!live) wrapper.insertBefore(resume'));
});

// 4つの問いが大きな区切り（h2）で、節の見出しはその下の小見出し（h3）。「休んでいい」は入口の短い囲み（2026-12-26 オーナーの判断）
test('トップは4つの問いで区切り、節の見出しは小見出しになる', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const parts = [...html.matchAll(/<section class="top-part" id="(q\d)"[^>]*>[\s\S]*?<h2 id="q\d-h">([^<]+)<\/h2>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(parts, [['q1', '「私がダメだから？」'], ['q2', '「ほかで通用する？」'], ['q3', '「辞めるのは逃げ？」'], ['q4', '「まず何をすれば？」']]);
  for (const id of ['tsumazuku', 'joushi', 'monosashi', 'kachi', 'taito', 'kaerareru', 'konshu', 'fuan', 'michisuji']) {
    const sec = html.slice(html.indexOf(`id="${id}"`));
    assert.match(sec, /^[^>]*>\s*<h3>/, `${id} の見出しは h3`);
  }
  const rest = html.slice(html.indexOf('id="yasumu"'), html.indexOf('</aside>'));
  assert.ok(html.includes('<aside class="top-rest top-rv" id="yasumu"'), '休んでいいは囲み');
  assert.ok(rest.includes('href="./guides/rest.html"'), '休み方と相談先へのリンクを残す');
  // 結びは問い4の中
  assert.ok(html.indexOf(' top-end ') > html.indexOf('id="q4"'));
  // うぇりからのメッセージは、4つの問いの最後に1つずつ
  for (let i = 1; i <= 4; i++) {
    const part = html.slice(html.indexOf(`id="q${i}"`), i < 4 ? html.indexOf(`id="q${i + 1}"`) : html.indexOf('site-info-link'));
    assert.equal((part.match(/class="top-msg top-rv"/g) || []).length, 1, `問い${i}のメッセージは1つ`);
  }
  // 2026-12-27: 問いの番号に「問い」の文字を付けない。メッセージの「うぇりからのメッセージ」は見せず、名前は読み上げだけ
  assert.equal((html.match(/<p class="top-part-label" aria-hidden="true"><b>\d<\/b><\/p>/g) || []).length, 4);
  assert.ok(!strip(html).includes('うぇりからのメッセージ'), '見える文字に「うぇりからのメッセージ」を出さない');
  assert.equal((html.match(/<p class="visually-hidden">うぇり<\/p>/g) || []).length, 5, '吹き出しの名前は読み上げ用に残す');
  assert.ok(strip(rest).includes('休む間もなく働いているあなたへ'));
  assert.ok(rest.includes('<strong class="top-rest-key">'), '「休んでいいんです」を強調');
  // 数字の行は「7割以上の採用担当者が、」「4割以上の大企業・中堅企業が、」をひとまとまりで出す
  assert.ok(html.includes('<p class="top-stat-num"><b>7割</b>以上<span class="top-stat-lead">の採用担当者が、</span></p>'));
  assert.ok(html.includes('<p class="top-stat-num"><b>4割</b>以上<span class="top-stat-lead">の大企業・中堅企業が、</span></p>'));
  // 対等な契約の図は Codex の絵（文字なし）にHTMLの文字を重ねる。幅・高さと代わりの説明文を付ける（2026-12-27）
  const deal = html.slice(html.indexOf('id="top-deal"'), html.indexOf('</figure>'));
  assert.match(deal, /<img src="\.\/image\/top\/deal-j\.webp" alt="[^"]+" width="1200" height="383"/);
  for (const w of ['時間・スキル・労働力', 'あなた', '給料', '会社', '対等な契約']) assert.ok(strip(deal).includes(w), w);
  assert.ok(!deal.includes('<svg'), '前のSVGの図は片付けた');
  // 3つのまとめは、各問いのメッセージと重なるので外した（2026-12-27）
  assert.ok(!html.includes('id="matome"'));
});

// 2026-12-27 オーナーの判断: 固定ボタンをやめ、STEP 2 のボタンは問い4のメッセージのあと。「脱出」はトップで使わない
test('トップの STEP 2 のボタンは問い4のメッセージのあとにあり、画面下に固定しない', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../top.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.ok(!html.includes('top-cta') && !js.includes('top-cta') && !css.includes('.top-cta'), '固定ボタンを片付けた');
  const q4 = html.slice(html.indexOf('id="q4"'));
  const btn = q4.indexOf('class="top-go-btn" href="./steps/browse-jobs.html"');
  assert.ok(btn > q4.lastIndexOf('class="top-msg top-rv"'), 'メッセージのあと');
  const text = q4.replace(/<[^>]+>/g, '');
  assert.ok(text.includes('STEP 2へ進む') && text.includes('自分を責めずに働ける職場を探してみる'));
  assert.ok(!html.includes('脱出'));
  // 文の中のかぎかっこは「」（かぎかっこの中に入る場合だけ『』。今のトップには入れ子がない）
  assert.ok(!html.includes('『'));
  assert.ok(html.replace(/<[^>]+>/g, '').includes('自分を活かせる場所に出会うまでの道筋'));
});

// 2026-12-27 オーナーの判断: 文字の大きさは style.css の変数（6つ以下）から選び、トップで個別の値を書かない
test('トップの文字の大きさは変数だけで決める', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const top = css.slice(css.indexOf('/* ===== 8. トップページ'), css.indexOf('/* ----- ここから下は、ほかのページも使う部品'));
  const vars = [...top.matchAll(/--fs-[a-z]+:\s*([^;]+);/g)].map((m) => m[1]);
  assert.ok(vars.length <= 6, '大きさは6つまで');
  const raw = [...top.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1].trim()).filter((v) => !v.startsWith('var(--fs-'));
  assert.deepEqual(raw, [], '個別の値がない');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(!/style="[^"]*font-size/.test(html), 'HTML にも個別の大きさがない');
});

// 2026-12-27 オーナーの判断: ほかのページも「脱出」を使わず、STEP の札はトップと同じ「STEP 2」の形にする
test('公開するページに「脱出」がなく、記事の STEP の札は「STEP 数字」の形', () => {
  const files = ['index.html', 'about.html', 'tool/index.html', ...readdirSync(new URL('../steps/', import.meta.url)).map((f) => `steps/${f}`), ...readdirSync(new URL('../guides/', import.meta.url)).map((f) => `guides/${f}`)].filter((f) => f.endsWith('.html'));
  for (const f of files) {
    const html = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!html.includes('脱出'), `${f} に「脱出」がない`);
    assert.ok(!/脱出STEP|<span class="step-kicker">STEP[①-⑭]/.test(html), `${f} の STEP の札は数字で書く`);
  }
});

// 2026-12-27 オーナーの判断: STEP は丸数字を使わず「STEP 4」の形（トップと同じ）。STEP と数字の間は改行しない空白
test('どのページ・メニュー・ボタンにも丸数字の STEP がない', () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const dir = (d) => readdirSync(new URL(`../${d}/`, import.meta.url)).filter((f) => f.endsWith('.html')).map((f) => `${d}/${f}`);
  const files = ['index.html', 'about.html', 'privacy.html', ...dir('steps'), ...dir('guides'), ...dir('tool'), 'common.js', 'top.js'].filter((f) => existsSync(new URL(`../${f}`, import.meta.url)));
  for (const f of files) {
    const src = read(f);
    assert.ok(!/STEP\s*[①-⑳]/.test(src), `${f} に「STEP①」の形がない`);
    assert.ok(!/STEP[^<]{0,6}から[①-⑳]/.test(src), `${f} に「STEP 1から⑭」の形がない`);
  }
  const js = read('common.js');
  assert.ok(js.includes("'STEP\\u00a0' + n"), 'メニュー・次のSTEPのボタンは STEP と数字の間で改行しない');
});

// 2026-12-27 オーナーの判断: トップの最初の絵は 1b（2つの場面）。前の絵が残らないようファイル名を変えた
test('トップの最初の絵は 1b で、幅・高さと代わりの説明文がある', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<img class="top-hero-img" id="top-hero-img" src="\.\/image\/top\/hero-1e\.jpg" alt="左: [^"]+。右: [^"]+" width="1170" height="656">/);
  assert.ok(!existsSync(new URL('../image/top/hero.jpg', import.meta.url)), '使わなくなった hero.jpg は消した');
});

// 2026-12-27 オーナーの判断: うぇりの吹き出しは入口も4つの問いも同じ形。トップでは「左端だけ縦に色の線」を使わない
test('トップの吹き出しは1つの形で、左端だけの縦線を使わない', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.ok(!html.includes('top-msg-voice') && !css.includes('top-msg-voice'), '吹き出しの別の見た目を残さない');
  assert.equal((html.match(/class="top-msg[ "]/g) || []).length, 5, '吹き出しは5つ');
  const top = css.slice(css.indexOf('/* ===== 8. トップページ'), css.indexOf('/* ----- ここから下は、ほかのページも使う部品 ----- */'));
  const rules = top.split('}').filter((r) => /border-left\s*:\s*\d/.test(r) && !/::after|::before/.test(r));
  assert.deepEqual(rules, [], 'トップに左端だけの縦線がない');
});

// 2026-12-27 STEP 2 の作り直し: 5つの悩みと5つの節が1対1。主なボタンは1つで、チェック欄の仕組みは残す
test('STEP 2 は5つの悩みと5つの節が対応し、主なボタンは1つ', () => {
  const html = readFileSync(new URL('../steps/browse-jobs.html', import.meta.url), 'utf8');
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const heads = [...html.matchAll(/<h2 id="q(\d)-h">([\s\S]*?)<\/h2>/g)].map((m) => strip(m[2]));
  assert.equal(heads.length, 5);
  heads.forEach((h, i) => assert.ok(html.includes(`href="#q${i + 1}"><span><span class="pj">${h}</span>`), h));
  assert.equal((html.match(/class="top-chk-num"/g) || []).length, 5);
  assert.equal((html.match(/class="top-msg /g) || []).length, 5, '吹き出しは節ごとに1つ');
  assert.equal((html.match(/class="top-go-btn"/g) || []).length, 1);
  assert.ok(html.includes('data-own-next'), '自動の「次のSTEP」ボタンを足さない');
  const text = strip(html);
  assert.ok(text.includes('使ったことがありません') && text.includes('架空の会社です'));
  assert.ok(!text.includes('ブラック'));
});

test('トップと同じ見た目の記事は、文字の大きさを変数で決め、左端だけの縦線とグラデーションを使わない', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const art = css.slice(css.indexOf('/* ===== 9. トップと同じ見た目の記事'));
  assert.ok(art.length > 100);
  assert.deepEqual([...art.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1]).filter((v) => !v.startsWith('var(--fs-')), []);
  assert.ok(!/border-left|gradient/.test(art));
  for (const f of ['steps/browse-jobs.html', 'steps/strengths.html', 'steps/career-inventory.html', 'guides/job-posting.html']) {
    const html = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!/style="|class="(section|[a-z]+-box|breakdown-table)"/.test(html), `${f} は前の部品を使わない`);
  }
});

// 2026-12-28 オーナーの感想: 冒頭の悩みはチェックの四角で「押せる」と見せ、押すと返事と答えの節へのリンクが開く
test('トップと STEP 2 の冒頭の悩みは、同じ形のチェックで、やることの保存とは混ざらない', () => {
  for (const [f, n] of [['index.html', 4], ['steps/browse-jobs.html', 5], ['steps/strengths.html', 4], ['steps/career-inventory.html', 5]]) {
    const html = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const list = html.slice(html.indexOf('<ul class="top-chk"'), html.indexOf('</ul>', html.indexOf('<ul class="top-chk"')));
    for (let i = 1; i <= n; i++) {
      assert.ok(list.includes(`role="checkbox" aria-checked="false" aria-expanded="false" aria-controls="chk-reply-${i}"><span class="top-chk-box" aria-hidden="true">`), `${f} ${i}`);
      assert.ok(list.includes(`id="chk-reply-${i}"`), `${f} ${i} の返事`);
    }
    assert.ok(!list.includes('aria-pressed') && !list.includes('<input'));
    assert.ok(html.includes('<noscript><style>'), 'JavaScript がないときは返事を開いておく');
  }
  assert.ok(!readFileSync(new URL('../top.js', import.meta.url), 'utf8').includes('localStorage'));
});

// 文節で改行できない端末（iPhone など）でも、題名が語の途中で折り返さないように、意味のまとまりに分ける
test('titleParts は文字を変えずに、「、」「・」「」と」「必要と」の後ろと「（」の前で分ける', () => {
  assert.deepEqual(titleParts('自分を必要としてくれる会社を、求人で探してみる'), ['自分を必要と', 'してくれる会社を、', '求人で探してみる']);
  assert.deepEqual(titleParts('エージェントに登録して、求人を探す・オファーを待つ'), ['エージェントに登録して、', '求人を探す・', 'オファーを待つ']);
  assert.deepEqual(titleParts('「自分の能力不足」と責めなくていい'), ['「自分の能力不足」と', '責めなくていい']);
  assert.deepEqual(titleParts('強みの材料を作る（自己分析）'), ['強みの材料を作る', '（自己分析）']);
  assert.deepEqual(titleParts('退職手続き'), ['退職手続き']);
  for (const t of [...WERISUPP_STEPS.map((s) => s.title), ...WERISUPP_STAGES.map((s) => s.label)]) {
    assert.equal(titleParts(t).join(''), t);
  }
});

// 2026-12-28 オーナーの指定: 進むための緑のボタンは、全ページでトップと同じ色。ページごとに --go を上書きしない
test('緑のボタンの色（--go・--go-hover）は :root の1か所だけで決める', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.equal((css.match(/--go\s*:/g) || []).length, 1);
  assert.equal((css.match(/--go-hover\s*:/g) || []).length, 1);
});

// STEP 2・3 の最初の絵（オーナーの判断）。置き方はトップの最初の絵と同じで、スマホ用の小さい版がある
for (const [step, page, dir, alt] of [
  ['STEP 2', 'browse-jobs', 'step3', '部屋でスマホの求人を眺める女性と、パソコンで求人を見ながらチェックを確かめる男性'],
  ['STEP 3', 'strengths', 'strengths', '見本の一覧から3つを選んだ女性と男性'],
]) {
  test(`${step} の最初の絵は青い帯のすぐ下にあり、幅・高さと説明文があって、遅延読み込みにしない`, () => {
    const html = readFileSync(new URL(`../steps/${page}.html`, import.meta.url), 'utf8');
    const m = html.match(/<\/header>\s*<img class="top-hero-img" ([^>]*)>\s*<main class="top-main">/);
    assert.ok(m, '帯（header）と本文（main）の間に絵がある');
    const attr = (k) => m[1].match(new RegExp(`(?:^| )${k}="([^"]*)"`))?.[1];
    assert.equal(attr('alt'), alt);
    assert.equal(attr('width'), '1170');
    assert.equal(attr('height'), '656');
    assert.equal(attr('loading'), undefined);
    assert.equal(attr('src'), `../image/${dir}/hero.webp`);
    assert.equal(attr('srcset'), `../image/${dir}/hero-780.webp 780w, ../image/${dir}/hero.webp 1170w`);
    assert.equal(attr('sizes'), '(max-width: 560px) 100vw, 560px');
    for (const [f, w, h] of [['hero.webp', 1170, 656], ['hero-780.webp', 780, 437]]) {
      const buf = readFileSync(new URL(`../image/${dir}/${f}`, import.meta.url));
      assert.equal(buf.toString('ascii', 8, 16), 'WEBPVP8 ', f);
      assert.deepEqual([buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff], [w, h], f);
    }
  });
}

// 広告表記は、文節で改行できない端末でも「利用していま／す」のように割れないように、語のまとまりに分ける
test('広告表記のまとまりをつなぐと、HTML に書いた広告表記と同じ文になる', () => {
  assert.deepEqual(WERISUPP_PR_PARTS, ['当サイトは', 'アフィリエイト広告（PR）を', '利用しています']);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(html.match(/<div class="site-pr-banner" data-ui>([^<]*)<\/div>/)[1], WERISUPP_PR_PARTS.join(''));
});

// 2026-12-29 STEP 3 の作り直し: 4つの悩みと4つの節が1対1。見本15個に印をつけられ、印はこのブラウザだけに残る
test('STEP 3 は4つの悩みと4つの節が対応し、見本は15個、主なボタンは STEP 4 への1つ', () => {
  const html = readFileSync(new URL('../steps/strengths.html', import.meta.url), 'utf8');
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const heads = [...html.matchAll(/<h2 id="q(\d)-h">([\s\S]*?)<\/h2>/g)].map((m) => strip(m[2]));
  assert.equal(heads.length, 4);
  heads.forEach((h, i) => assert.ok(html.includes(`href="#q${i + 1}"><span><span class="pj">${h}</span>`), h));
  assert.equal((html.match(/class="top-chk-num"/g) || []).length, 4);
  assert.equal((html.match(/class="top-msg /g) || []).length, 4, '吹き出しは節ごとに1つ');
  const picks = [...html.matchAll(/<label class="art-pick"><input type="checkbox" value="([a-z]+)">/g)].map((m) => m[1]);
  assert.equal(picks.length, 15);
  assert.equal(new Set(picks).size, 15, '見本の value は重ならない');
  assert.equal((html.match(/class="top-go-btn"/g) || []).length, 1);
  assert.ok(html.includes('class="top-go-btn" href="./career-inventory.html"') && html.includes('data-own-next'));
  const todos = [...html.match(/<ol class="step-todos">([\s\S]*?)<\/ol>/)[1].matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(todos, findStepBySlug('strengths').todos);
  assert.ok(!/<iframe|第二新卒|スカウト|入社1年目|ブラック/.test(html));
});

test('見本の印は配列で保存し、壊れた記録や保存できない環境でも止まらない', () => {
  const box = {};
  const s = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
  assert.deepEqual(readPicks(s), []);
  savePicks(s, ['teach', 'order']);
  assert.deepEqual(readPicks(s), ['teach', 'order']);
  for (const bad of ['{', '{"a":1}', 'null']) { box[WERISUPP_PICKS_KEY] = bad; assert.deepEqual(readPicks(s), []); }
  assert.deepEqual(readPicks(null), []);
  assert.doesNotThrow(() => savePicks(null, ['teach']));
});

// 2027-01-01 STEP 4 の作り直し（オーナーが構成案を決めた）: 5つの悩みと5つの節が1対1。
// 書き出す4つの項目と見本はひとまとまり（data-worklist）にして、あとで記録できる仕組みに差し替えられるようにする。
// 4つ目と5つ目の節の吹き出しは、オーナーの体験を聞いてから足す（それまでは仮の文を置かない）
test('STEP 4 は5つの悩みと5つの節が対応し、書き出しの見本はひとまとまりで、主なボタンは STEP 5 への1つ', () => {
  const html = readFileSync(new URL('../steps/career-inventory.html', import.meta.url), 'utf8');
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const heads = [...html.matchAll(/<h2 id="q(\d)-h">([\s\S]*?)<\/h2>/g)].map((m) => strip(m[2]));
  assert.equal(heads.length, 5);
  heads.forEach((h, i) => assert.ok(html.includes(`href="#q${i + 1}"><span><span class="pj">${h}</span>`), h));
  assert.equal((html.match(/class="top-chk-num"/g) || []).length, 5);
  assert.equal((html.match(/class="top-msg /g) || []).length, 3, '吹き出しは1〜3つ目の節だけ');
  const q5 = html.slice(html.indexOf('id="q5"'));
  assert.equal((q5.match(/data-worklist/g) || []).length, 1, '書き出しのまとまりは5つ目の節に1つ');
  assert.equal((html.match(/data-worklist/g) || []).length, 1);
  assert.equal((html.match(/class="top-go-btn"/g) || []).length, 1);
  assert.ok(html.includes('class="top-go-btn" href="./job-axis.html"') && html.includes('data-own-next'));
  const todos = [...html.match(/<ol class="step-todos">([\s\S]*?)<\/ol>/)[1].matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(todos, findStepBySlug('career-inventory').todos);
  assert.equal(strip(html.match(/<h1>([\s\S]*?)<span class="top-hero-turn">/)[1]), findStepBySlug('career-inventory').title);
  const text = strip(html);
  assert.ok(!/ブラック|バレ|武器|戦略|準備中|STAR/.test(text));
  assert.ok(text.includes('架空の例です'));
});
