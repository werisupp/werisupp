# 入口と地図の作り直し 実行計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** トップページを「気づき → 休んでいい → 転職をすすめる理由 → 経験は強み」の流れに作り替え、STEP を 6 段階・14 本＋付録 3 本に並べ替え、各 STEP に「結論とやること」を置いて、全体の道筋と「いまどこか」が分かるようにする。

**Architecture:** 静的サイトのまま（ビルドなし）。STEP の一覧・段階・やること・古いURLの対応は `common.js` の配列にまとめ、メニュー・トップの道筋・チェック欄は JavaScript がそこから作る。新しい記事は番号に縛られない名前（`steps/<slug>.html`）にし、古い `stepN.html` は Cloudflare Pages の `_redirects` で 301 転送する。進み具合はブラウザの localStorage だけに保存する。

**Tech Stack:** HTML・CSS・素の JavaScript（ES5 の書き方、今の `common.js` に合わせる）、テストは `node --test tests/`、画面の確認は `tests/screens.mjs`（Playwright）。

**Spec:** 設計書は非公開リポジトリにある（窓口が持っている）。この計画に、実装に要る決定と文言をすべて写してある。子ワークスペースは設計書を読めなくてよい。

## Global Constraints

- AGENTS.md の公開ルールをすべて守る（実名・勤務先・職種・業務内容を書かない、誇大・断定なし、「キャリアコンサルタント」と名乗らない、アフィリエイトのリンク近くに PR 表記、退職代行は弁護士→労働組合の順、利用者の入力をサーバーに送らない）。
- 病名は トップ・新しい付録・新しい文言に書かない（STEP② 由来の本文に今ある記述はそのまま移す）。
- 記事本文は**書き直さない**。この計画で動かすのは、既存の節（`<section class="section">` 単位）の移動・STEP 間の参照の書き換え・新しく足す「結論とやること」・トップ・付録の入口文だけ。①〜⑨ の書き直しは聞き取りのあとの別計画。
- 画像は新しく作らない・仮の画像を置かない。既存の画像はパスだけ直す。
- 進み具合・チェックは localStorage の `werisupp.progress.v2` だけに保存する。どこにも送らない。古い `werisupp.progress.v1` は読まない（消しもしない）。
- 色・字・余白は `style.css` の今の変数（`--c-accent` など）を使う。各ページに同じ CSS を複製しない。
- スマホ幅 375px で横にはみ出さない（`node tests/screens.mjs` が exit 0）。
- `main` に直接コミットしない。ブランチは `claude/entry-and-map`、1 つの PR にまとめる（途中の状態を公開しないため）。マージはホストがプレビューを見てから。

## Review Focus

1. **古いURL・古いブックマークから来た人**: `step1.html`〜`step16.html`、`/step3`（.html なし）、`step3.html#…`（ページ内リンクつき）のどれでも、対応する新しいページに 301 で着く。→ Task 2 のテスト `redirects cover every old URL form`。
2. **サイト内のリンク切れ**: 移動・分割のあと、どのページのどの `href` も実在するファイルか `#id` を指す。→ Task 3 のテスト `no broken internal links`。
3. **localStorage が使えない・壊れた値が入っている**: プライベートブラウズ、`JSON` でない値、知らない slug、範囲外の番号でも、トップと記事は表示され、チェックは「保存できない」だけで済む。→ Task 4 のテスト `readProgress tolerates broken storage`。
4. **JavaScript が動かないとき**: トップの文章（考え方の流れ・休んでいい・今週やること・限界のとき）と各記事の「この記事の結論」は HTML に固定で書かれていて読める。道筋の進み具合とチェック欄だけが出ない。→ Task 5・6 の `--nojs` の画面確認。
5. **初めての人と 2 回目以降の人**: 初めての人には「前回の続き」も「済み／いまここ」も出ない（全部「まだ」）。チェックを 1 つでも付けた人にだけ出る。→ Task 4 のテスト `stageStatus for a first-time visitor`。

---

## 決まっている対応表

### 新しい STEP（`common.js` の `WERISUPP_STEPS`）

| n | slug | stage | title | 元のページ・節（`<h2>` の見出し） |
|---|---|---|---|---|
| 1 | `not-your-fault` | notice | 「自分の能力不足」と責めなくていい | step1 全部 |
| 2 | `browse-jobs` | know | 転職サイトに登録して、求人を眺める | step3 の「まず結論」「転職サイトとは」「リクナビNEXT詳細」／step8 の「求人票の読み方」「ブラック企業を求人票で見抜く」「【実践】求人票の読み解き具体例」「求人票ではわからないこと」 |
| 3 | `strengths` | material | 強みの材料を作る（自己分析） | step7 の「役割を理解する」「『自己PR』の書き方」「初めての転職者へのアドバイス」 |
| 4 | `career-inventory` | material | 業務を棚卸しして、職務経歴をまとめる | step4 全部／step7 の「『実績・工夫したポイント』の書き方」 |
| 5 | `job-axis` | decide | 転職の軸を決める | step6 全部 |
| 6 | `agent` | decide | エージェントに登録して、求人を探す・オファーを待つ | step3 の「転職エージェントとは」「リクルートエージェントとは？」「体験談」「今日中に登録を完了させよう」／step8 の「求人の探し方」「スカウト・オファー機能の賢い活用法」 |
| 7 | `choose-jobs` | apply | 応募する求人を選ぶ | step9 全部 |
| 8 | `documents` | apply | 応募書類を仕上げて出す | step10 全部 |
| 9 | `interview-prep` | apply | 面接の準備（共通） | step11 全部 |
| 10 | `interview-prep-company` | apply | 面接の準備（企業ごと） | step12 全部 |
| 11 | `interview` | apply | 面接を受ける | step13 全部 |
| 12 | `offer-decision` | offer | 内定を受けるか決める | step14 全部 |
| 13 | `offer-accept` | offer | 内定を承諾し、入社日を決める | step15 全部 |
| 14 | `resignation` | offer | 退職手続き | step16 全部 |

- 各「まとめ」「次のステップへ進みましょう」の節は、分割したページでは移動先の内容に合うものだけ残し、「次へ」の案内は `common.js` が出す次のSTEPのカードに任せて消す。
- `duration` は元のページの値を引き継ぐ（分割したページは元の値のまま）。`ready` はすべて `true`。

### 段階（`WERISUPP_STAGES`）

| key | label | 中の STEP |
|---|---|---|
| `notice` | 気づく | 1 |
| `know` | 求人を見て知る | 2 |
| `material` | 強みの材料を作る | 3–4 |
| `decide` | 転職の軸を決めて、エージェントへ | 5–6 |
| `apply` | 応募・面接 | 7–11 |
| `offer` | 内定・退職 | 12–14 |

### 付録（`WERISUPP_GUIDES`、STEP には数えない）

| slug | title | 元 |
|---|---|---|
| `time` | 転職活動の時間の作り方 | step2 の「時間相場」「マインドセット」「具体的な方法3つ」「まとめ」 |
| `items` | 転職活動の持ち物と環境 | step5 全部 |
| `rest` | 休み方と相談先 | step2 の「本当にきつい時は、無理やり休んでしまっていい」＋新しい入口文と公的窓口の一覧（Task 6） |

ファイルは `guides/<slug>.html`。

### 古いURL → 新しいURL（`WERISUPP_REDIRECTS` と `_redirects`）

| 古い | 新しい |
|---|---|
| step1 | `/steps/not-your-fault` |
| step2 | `/guides/time` |
| step3 | `/steps/browse-jobs` |
| step4 | `/steps/career-inventory` |
| step5 | `/guides/items` |
| step6 | `/steps/job-axis` |
| step7 | `/steps/strengths` |
| step8 | `/steps/browse-jobs` |
| step9 | `/steps/choose-jobs` |
| step10 | `/steps/documents` |
| step11 | `/steps/interview-prep` |
| step12 | `/steps/interview-prep-company` |
| step13 | `/steps/interview` |
| step14 | `/steps/offer-decision` |
| step15 | `/steps/offer-accept` |
| step16 | `/steps/resignation` |

---

### Task 1: STEP・段階・付録・転送の一覧を `common.js` に作り直す

**Files:**
- Modify: `common.js:4-28`（`WERISUPP_STEPS`・`WERISUPP_PHASES` を置き換え）、`common.js` の `pageInfo`・`neighbors`・`module.exports`
- Test: `tests/common-nav.test.mjs`

**Interfaces:**
- Produces:
  - `WERISUPP_STEPS: Array<{ n: number, slug: string, stage: string, title: string, duration: string, ready: true, todos: string[] }>`（`todos` は Task 5 で中身を入れる。この Task では各 STEP `[]`）
  - `WERISUPP_STAGES: Array<{ key: string, label: string, from: number, to: number }>`
  - `WERISUPP_GUIDES: Array<{ slug: string, title: string }>`
  - `WERISUPP_REDIRECTS: { [oldN: number]: string }`（値は先頭 `/`、`.html` なし）
  - `stepHref(root: string, step) -> string` = `root + 'steps/' + step.slug + '.html'`
  - `guideHref(root: string, guide) -> string` = `root + 'guides/' + guide.slug + '.html'`
  - `findStepBySlug(slug: string) -> step | null`
  - `pageInfo(pathname, scriptSrcPath) -> { kind: 'step'|'guide'|'map'|'about'|'tool'|'other', step: number|null, guide: string|null, root: string }`（`steps/<slug>` と `steps/<slug>.html` を受け付け、`root` は `'../'`）
  - `neighbors(n)` は今のまま（番号で前後）
  - `WERISUPP_PHASES` は消す（参照している箇所はすべて `WERISUPP_STAGES` に）

- [ ] **Step 1: テストを書き換える**（今の「16件」「フェーズ」のテストを置き換え）

```js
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

test('pageInfo は新しい記事と付録を見分ける', () => {
  assert.deepEqual(pageInfo('/steps/agent.html', '/common.js'), { kind: 'step', step: 6, guide: null, root: '../' });
  assert.deepEqual(pageInfo('/steps/agent', '/common.js'), { kind: 'step', step: 6, guide: null, root: '../' });
  assert.deepEqual(pageInfo('/guides/rest', '/common.js'), { kind: 'guide', step: null, guide: 'rest', root: '../' });
  assert.equal(pageInfo('/steps/unknown.html', '/common.js').kind, 'other');
  assert.equal(pageInfo('/werisupp/steps/agent.html', '/werisupp/common.js').root, '../');
});
```

- [ ] **Step 2: 失敗を確かめる** — Run: `node --test tests/` → Expected: FAIL（`WERISUPP_STAGES` が undefined など）
- [ ] **Step 3: `common.js` の一覧と関数を実装する**（値は「決まっている対応表」のとおり）。`buildDrawer` は段階ごとに `WERISUPP_STAGES` で組み、各 STEP は `stepHref`、メニューの下に付録 3 本の欄（見出し「付録」）を足す。`setupStepNext` の次のカードも `stepHref` にする。
- [ ] **Step 4: 通ることを確かめる** — Run: `node --test tests/` → Expected: PASS（この時点では `index.html` との題名照合テストは Task 5 で作り直すので、今のものは消してよい）
- [ ] **Step 5: Commit** — `git commit -am "common.js: STEPを6段階14本＋付録3本の一覧に作り直す"`

### Task 2: 古いURLの転送（`_redirects`）

**Files:**
- Create: `_redirects`
- Test: `tests/redirects.test.mjs`

**Interfaces:**
- Consumes: `WERISUPP_REDIRECTS`（Task 1）

- [ ] **Step 1: テストを書く**

```js
test('redirects cover every old URL form', () => {
  const lines = readFileSync(new URL('../_redirects', import.meta.url), 'utf8').trim().split('\n');
  const rules = new Map(lines.map((l) => { const [from, to, code] = l.trim().split(/\s+/); assert.equal(code, '301'); return [from, to]; }));
  for (let n = 1; n <= 16; n++) {
    assert.equal(rules.get(`/step${n}`), WERISUPP_REDIRECTS[n]);
    assert.equal(rules.get(`/step${n}.html`), WERISUPP_REDIRECTS[n]);
  }
  assert.equal(rules.size, 32);
  for (const to of rules.values()) assert.ok(existsSync(new URL(`..${to}.html`, import.meta.url)), to);
});
```

- [ ] **Step 2: 失敗を確かめる** — Run: `node --test tests/redirects.test.mjs` → Expected: FAIL（ファイルがない）
- [ ] **Step 3: `_redirects` を書く** — 1 行 1 ルール `/{old} {new} 301`、`/stepN` と `/stepN.html` の両方。ページ内リンク（`#…`）は Cloudflare がそのまま引き継ぐので行は要らない。最後の `existsSync` は Task 3 のファイル移動のあとで通る（ここでは FAIL のままでよく、Task 3 の Step 4 で確かめる）。
- [ ] **Step 4: Commit** — `git add _redirects tests/redirects.test.mjs && git commit -m "古いSTEPのURLを新しいページへ301で転送する"`

### Task 3: 記事の移動・分割と、STEP 間の参照の書き換え

**Files:**
- Create: `steps/*.html`（14 本）、`guides/time.html`・`guides/items.html`（`guides/rest.html` は Task 6）
- Delete: `step1.html`〜`step16.html`
- Modify: `about.html`・`tool/*.html` の STEP への参照、`tests/screens.mjs` の既定のファイル一覧（`steps/*.html guides/*.html`）
- Test: `tests/links.test.mjs`

**Interfaces:**
- Consumes: 対応表、`stepHref`（Task 1）

- [ ] **Step 1: リンク切れのテストを書く**

```js
// すべての HTML の href/src を集め、サイト内のものが実在するファイル（と #id）を指すことを確かめる
test('no broken internal links', () => {
  const pages = listHtml(ROOT); // index.html, about.html, steps/*.html, guides/*.html, tool/*.html
  for (const page of pages) {
    for (const ref of internalRefs(page)) {           // http(s):, mailto:, // で始まるものは除く
      assert.ok(existsSync(ref.file), `${page} → ${ref.raw}`);
      if (ref.hash) assert.ok(idsIn(ref.file).has(ref.hash), `${page} → ${ref.raw} の #${ref.hash}`);
    }
  }
});

test('古いSTEPのURLと、15・16の丸数字がどこにも残っていない', () => {
  for (const page of listHtml(ROOT)) {
    const html = readFileSync(page, 'utf8');
    assert.doesNotMatch(html, /href="[^"]*step\d+\.html/, page);
    assert.doesNotMatch(html, /STEP[⑮⑯]/, page);
  }
});
```

- [ ] **Step 2: 失敗を確かめる** — Run: `node --test tests/links.test.mjs` → Expected: FAIL（`step1.html` などへの参照が残っている）
- [ ] **Step 3: ページを移す**
  - 1 本だけのものは `git mv stepN.html steps/<slug>.html`（履歴を残す）。分割するもの（③⑦⑧②）は、表の節を `<section class="section">` ごと移動先へ移し、移動先の見出し帯（`<h1><span class="step-kicker">脱出STEP◯</span>題名</h1>`）と `<title>` を新しい番号・題名にする。
  - `steps/`・`guides/` の中では `./style.css` → `../style.css`、`./common.js` → `../common.js`、`./image/` → `../image/`、`./tool/` → `../tool/`。
  - 本文中の「STEP◯」は新しい番号に書き換える（古い③は、内容がエージェントの話なら⑥、転職サイト・求人を眺める話なら②。古い⑦は自己PR・強みの話なら③、実績・職務経歴の話なら④。古い⑧は求人票の読み方なら②、探し方・オファーなら⑥。古い②⑤は「付録『◯◯』」）。書き換えた先がリンクなら `href` も新しいファイルへ。
  - 目次（`table-of-contents`）は、移した節に合わせて作り直す。
- [ ] **Step 4: テストを通す** — Run: `node --test tests/` → Expected: PASS（Task 2 の `existsSync` も通る）
- [ ] **Step 5: 本文が消えていないことを確かめる** — Run: `node tests/text-compare.mjs`（使い方はファイル冒頭）で、古い 16 本の本文の文が、新しい 14 本＋付録 2 本のどこかに残っていることを確かめる。消してよいのは「次のステップへ進みましょう」の節と、分割で重複した「まとめ」の文だけ。Expected: それ以外の欠けがない
- [ ] **Step 6: Commit** — `git add -A steps guides about.html tool tests && git commit -m "記事を新しい並べ方に移し、STEP間の参照を新しい番号にする"`

### Task 4: 進み具合（チェック）の保存と、段階ごとの状態

**Files:**
- Modify: `common.js`（`readProgress`・`recordVisit` を置き換え、`WERISUPP_PROGRESS_KEY` を `'werisupp.progress.v2'` に）
- Test: `tests/common-nav.test.mjs`

**Interfaces:**
- Produces:
  - `readProgress(storage) -> { last: number|null, done: { [slug: string]: number[] } }`（`done[slug]` はその STEP の `todos` の添字。範囲外・重複・知らない slug は捨てる）
  - `recordVisit(storage, n) -> progress`（`last` だけ更新）
  - `setTodo(storage, slug: string, index: number, checked: boolean) -> progress`
  - `stageStatus(progress) -> Array<{ key, label, done: number, total: number, state: 'done'|'current'|'todo' }>`
    - `total` = 段階内の全 STEP の `todos.length` の合計、`done` = 済みの数。
    - チェックが 1 つもない人は、全段階 `'todo'`。
    - それ以外は、`done === total` の段階が `'done'`、`'done'` でない最初の段階が `'current'`、残りが `'todo'`。

- [ ] **Step 1: テストを書く**

```js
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
});

test('setTodo で付けて外せる', () => {
  const s = memoryStorage();
  setTodo(s, 'agent', 1, true);
  assert.deepEqual(readProgress(s).done.agent, [1]);
  setTodo(s, 'agent', 1, false);
  assert.deepEqual(readProgress(s).done.agent ?? [], []);
});

test('stageStatus for a first-time visitor', () => {
  assert.ok(stageStatus({ last: null, done: {} }).every((x) => x.state === 'todo'));
});

test('stageStatus は済み・いまここ・まだを出す', () => {
  const all = (slug) => WERISUPP_STEPS.find((s) => s.slug === slug).todos.map((_, i) => i);
  const st = stageStatus({ last: 3, done: { 'not-your-fault': all('not-your-fault'), 'browse-jobs': all('browse-jobs'), strengths: [0] } });
  assert.deepEqual(st.map((x) => x.state), ['done', 'done', 'current', 'todo', 'todo', 'todo']);
  assert.equal(st[2].done, 1);
});
```

（この Task の時点で `todos` が空だと `stageStatus` のテストが意味を持たないので、Task 5 の Step 3 を先に済ませてから Step 2 に進んでもよい。テスト用に `todos` を書き換えることはしない。）

- [ ] **Step 2: 失敗を確かめる** — Run: `node --test tests/common-nav.test.mjs` → Expected: FAIL（`setTodo` が undefined）
- [ ] **Step 3: 実装する**（`try { … } catch` で保存の失敗を握りつぶすのは今の `recordVisit` と同じ書き方）
- [ ] **Step 4: 通ることを確かめる** — Run: `node --test tests/` → Expected: PASS
- [ ] **Step 5: Commit** — `git commit -am "進み具合をやることのチェック単位で保存し、段階ごとの状態を出す"`

### Task 5: 各 STEP の「この記事の結論」と「この記事でやること」

**Files:**
- Modify: `steps/*.html`（14 本、`<div class="content-wrapper">` の最初に固定の HTML を足す）、`common.js`（各 STEP の `todos`、チェック欄を作る `setupTodos`）、`style.css`（`.step-summary`・`.step-todos`）
- Test: `tests/common-nav.test.mjs`

**Interfaces:**
- Consumes: `setTodo`・`readProgress`（Task 4）
- 固定の HTML（JavaScript なしでも読める）:

```html
<section class="step-summary" aria-labelledby="summary-title">
  <h2 id="summary-title">この記事の結論</h2>
  <ul><li>…</li><li>…</li><li>…</li></ul>
  <h2 class="step-todos-title">この記事でやること</h2>
  <ol class="step-todos"><li>…</li></ol>   <!-- common.js がチェック欄に置き換える -->
</section>
```

- [ ] **Step 1: テストを書く**

```js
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
```

- [ ] **Step 2: 失敗を確かめる** — Run: `node --test tests/` → Expected: FAIL
- [ ] **Step 3: 結論とやることを書く** — 各記事の今の本文から書く（新しい主張を足さない）。STEP 1〜4 は次の文言で固定（トップの「今週やること」と揃える）。ほかは作る人が本文から書き、PR の本文に一覧で載せてホストの確認を受ける。
  - STEP 1 やること: 「上司の側の問題かもしれない理由を読む」「休んでいいことを知る」「転職という選択肢を知る」
  - STEP 2 やること: 「転職サイトに登録する（希望条件はざっくりでよい）」「求人を10件ほど眺める」「必須・歓迎の欄で、自分が持っている経験や知識に印をつける」
  - STEP 3 やること: 「強みの見本を見る」「言えそうな強みを3つメモする」「強みをエピソードにして1つ書く」
  - STEP 4 やること: 「これまでの業務を書き出す」「業務ごとに、使った知識・経験を書き添える」
- [ ] **Step 4: `setupTodos(step, progress)` を実装する** — `ol.step-todos` の各 `li` を `<label><input type="checkbox"> 文</label>` に置き換え、変更で `setTodo`。保存できない環境ではチェックは画面上だけで動く。`style.css` に `.step-summary`（`--c-surface` の面・`--radius`）と `.step-todos`（44px 以上の押せる行）を足す。
- [ ] **Step 5: 通ることを確かめる** — Run: `node --test tests/` → Expected: PASS
- [ ] **Step 6: Commit** — `git commit -am "各STEPに結論3行とやることのチェック欄を置く"`

### Task 6: トップページと付録「休み方と相談先」

**Files:**
- Modify: `index.html`（全面作り替え）、`common.js`（`setupMapResume` を `setupTopProgress` に置き換え）、`style.css`（トップ用のクラス）
- Create: `guides/rest.html`
- Test: `tests/common-nav.test.mjs`、画面確認 `tests/screens.mjs`

**Interfaces:**
- Consumes: `stageStatus`・`readProgress`・`stepHref`・`guideHref`（Task 1・4）

**トップの構成と文言（この順・この文言で固定。言い回しを変えるときはホストに確認）:**

1. ヘッダー・PR 表記は今の共通のもの。
2. 帯（`--band`）: 小見出し「上司に怒られてばかりで、つらいあなたへ」／`<h1>`「『自分の能力不足だ』と、ひとりで責めていませんか？」／本文「私もそう思い続けて、ある朝会社に行けなくなりました。今は、あれは自分だけのせいではなかったと思っています。」／「― 運営者 うぇり（転職2回）」
3. 2回目以降だけ（JavaScript が出す）: 「前回の続き」の枠。いま（`'current'`）の段階名・「やること ◯つ中◯つ済み」・`last` の STEP への「続きから」リンク。
4. `<h2>` 抜け出すまでの考え方（番号つきのカードを下向きの矢印でつなぐ）
   - 1「上司の側に問題があることも多い」— 「マネジメントを学ばないまま管理職になる人は少なくありません。怒られるのは、あなたの能力だけが原因とは限りません。」＋淡い緑の枠「まず自分に原因を探せるのは、成長できる人の考え方です。その姿勢は大事にしてください。ただ、全部を自分ひとりで背負う必要はありません。」
   - 2「上司も会社も、すぐには変わらない」— 「変えられるのは、自分のいる場所（環境）のほうです。」
   - 注意色（`--c-warn-weak`・`--c-warn-border`）の枠「その前に：仕事が終わっていなくても、休んでいい」— 「『能力が足りない分は、自分の時間でカバーしないと』と毎日遅くまで働き、休むともっと間に合わなくなるから休めない。なのに、手も頭も動かなくなっている。私もそうでした。」＋白い行 4 つ:
     - **仕事の遅れの責任を取るのは、上司の役割です。** そもそも、誰かが潰れるギリギリまで働かないと回らない体制そのものが、マネジメントの問題です。迷惑をかけてもいいと割り切って、任せてしまいましょう。
     - **動かない頭で残業しても、仕事は進みません。** 休んで戻ったほうが、結局早く片づくこともあります。
     - **壊れてからでは、もっと長く休むことになります。** 1日休むなら、早いほうが傷は浅く済みます。
     - **有給休暇は、働く人の権利です。** 休む理由をくわしく説明する必要は、原則ありません。
     - 補足「私は『体調が悪い』と1日休み、病院に行ってからさらに数日休みました。それでも治らず、別の病院を紹介されて、しばらく休むことになりました。仕事は間に合わなかったと思いますが、会社はちゃんと回っていました。」＋リンク「休み方と相談先」→ `guides/rest.html`
   - 3「環境の変え方はいくつかある。その中で、転職をすすめる理由」— 「社内で変える方法もあります。でも、消耗しているときほど難しいものばかりです。」のあと、アイコン（線画の inline SVG、`aria-hidden`）つきの縦の図:
     - 同僚に相談する — 気持ちは軽くなっても、上司や仕事は変わりません。話が広まるおそれもあります。
     - 上司より上の人に相談する — ふだん話す機会がなく、言い出しにくい。上司に伝わって、関係が悪くなるかもしれません。
     - 部署異動を希望する — 希望が通るとは限らず、時間もかかります。「逃げた」と見られそうで、言い出せない人も多いです。
     - ↓（矢印）強調の枠「転職する」— 誰の許可もいらず、自分で決めて進められます。内定が出るまで、社内の誰にも言う必要はありません（私も言いませんでした）。
   - 4「『他の会社で通用しない』とは限らない」— 「大きな成果がなくても、今の仕事の経験や知識そのものに価値を感じてくれる会社があります。」
5. 淡い緑の枠 `<h2>`「『自分には強みがない』と思ったら」— 「ゼロから考えなくて大丈夫です。世の中でよく求められる強みの一覧を見て、『これなら言える』を探すところから始めます。」＋緑のボタン「強みの見本を見てみる（約3分）」→ `tool/self.html`
6. `<h2>`「まだ決めていなくて大丈夫。今週やること3つ」— 「求人を見るだけなら、転職を決めたことにはなりません。まず、世の中でどんな人が求められているかを知るところから。」
   1. 転職サイトに登録する（約10分）— 面談や電話のない転職サイトなら、自分のペースで見られます。希望条件はざっくりで大丈夫。［PR］→ `steps/browse-jobs.html`
   2. 求人を10件ほど眺める — 「必須」「歓迎」の欄で、自分が持っている経験や知識に印をつけます。
   3. 言えそうな強みを3つメモする — 強みの見本を見ながら、「これなら言える」を探します。
   - 枠「もう転職すると決めている人は」— 「『もう会社には戻れない』と感じていて、転職すると決めているなら、転職エージェントから始めるのがおすすめです。面談の手間はかかりますが、求人選びから日程の調整まで一緒に進めてもらえるので、早く次を決めやすくなります。私も1回目の転職では、リクルートエージェントを使いました。［PR］」＋リンク「エージェントから始める」→ `steps/agent.html`
7. `<h2>`「抜け出すまでの道筋」— 「いまどこにいるかが分かるように、やることを6つの段階に分けています。」段階ごとに、段階名と、その中の STEP へのリンク（`STEP◯ 題名`）を HTML に固定で書く。JavaScript は各段階に「済み／いまここ（進み具合のバーと『やること ◯つ中◯つ済み』）／まだ」を足す。付録 3 本へのリンクもここに置く。
8. 注意色の枠「もう限界、と感じているなら」— 「転職の準備より先に、ひとりで抱えず相談してください。」＋リンク「公的な相談窓口」→ `guides/rest.html#soudan`

**付録「休み方と相談先」（`guides/rest.html`）:** 見出し帯「付録　休み方と相談先」。最初に、トップの「その前に：仕事が終わっていなくても、休んでいい」と同じ 4 つの理由（同じ文言）。次に、step2 から移す「本当にきつい時は、無理やり休んでしまっていい」の節（本文はそのまま）。最後に `id="soudan"` の節「ひとりで抱えないための相談先」: 厚生労働省「こころの耳」（https://kokoro.mhlw.go.jp/ ）、「まもろうよ こころ」（https://www.mhlw.go.jp/mamorouyokokoro/ ）、加入している健康保険（協会けんぽ・健康保険組合）への傷病手当金の問い合わせ、を名前とリンクだけで並べる（説明は 1 行、断定しない）。リンク先が開けることを実装時に確かめる。

- [ ] **Step 1: テストを書く**

```js
test('トップの道筋は6段階・全STEPへのリンクを持つ', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const st of WERISUPP_STAGES) assert.match(html, new RegExp(`data-stage="${st.key}"`));
  for (const s of WERISUPP_STEPS) assert.ok(html.includes(`href="./steps/${s.slug}.html"`), s.slug);
  assert.ok(html.includes('href="./guides/rest.html#soudan"'));
  assert.equal((html.match(/［PR］/g) || []).length, 2);
});
```

- [ ] **Step 2: 失敗を確かめる** — Run: `node --test tests/` → Expected: FAIL
- [ ] **Step 3: `index.html`・`guides/rest.html` を書き、`setupTopProgress(progress, root)` を実装する**（初めての人には何も足さない。`stageStatus` の `'current'` の段階にだけ「前回の続き」と進み具合）
- [ ] **Step 4: 通ることを確かめる** — Run: `node --test tests/` → Expected: PASS
- [ ] **Step 5: 画面を確かめる** — Run: `npm i --no-save playwright@1.58 && node tests/screens.mjs && node tests/screens.mjs --nojs` → Expected: exit 0（375px ではみ出しなし）。撮れた画像で、トップ・`steps/browse-jobs.html`・`guides/rest.html` を 375px で目で見て、文字の重なり・切れがないこと。
- [ ] **Step 6: Commit** — `git add -A && git commit -m "トップを「考え方の流れ」と道筋に作り替え、付録「休み方と相談先」を足す"`

### Task 7: ルール・引き継ぎの更新と PR

**Files:**
- Modify: `AGENTS.md`（ファイル一覧: `steps/<slug>.html` 14 本・`guides/<slug>.html` 3 本・`_redirects`。「ページを足す・名前を変えるときは、`common.js` の一覧・`index.html` の道筋・`_redirects` も合わせて直す」）、`docs/ai_sync/STATUS.md`（行を足す）、`docs/ai_sync/HANDOFF.md`

- [ ] **Step 1: 書き換える**
- [ ] **Step 2: 全部のテスト** — Run: `node --test tests/` → Expected: PASS
- [ ] **Step 3: Push して PR** — 本文に: Task 5 で作る人が書いた「結論・やること」の一覧（STEP 5〜14）、プレビューで見てほしいページ（トップ・`/step3` から転送されること・`steps/browse-jobs`・`guides/rest`）、GitHub Pages では `_redirects` が効かないこと（Cloudflare に切り替えたあとに止める予定なので許容）。
- [ ] **Step 4: マージはしない**（ホストがプレビューで確認してから）

---

## この計画に入れていないもの（別の計画にする）

- 強みの見本ツールの見直し（成果がなくても書ける例「◯◯の知識がある」型を足す、強みの一覧を出典のある分類で作る）。
- ①〜⑨（新しい番号で 1〜6 と付録）の聞き取りと書き直し、⑩〜⑯ の調整、「落ちたときの立て直し」の節、付録「休み方と相談先」のお金と保険の詳しい説明。
- 画像。
