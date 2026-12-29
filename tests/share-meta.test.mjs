// 検索や X で見える題名・説明文・画像（トップと STEP 2）。文言と画像はオーナーが決めたもの（2026-12-28）。
// リンクを読む側は JavaScript を動かさないことが多いので、HTML に直接書いてあることを確かめる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';

const { findStepBySlug } = createRequire(import.meta.url)('../common.js');

// 独自ドメインに変えるときは、ここと各 HTML の og:url・og:image を直す
const ORIGIN = 'https://werisupp.pages.dev';

const PAGES = [
  {
    file: 'index.html',
    title: '上司に怒られてばかりでつらいあなたへ｜うぇりサポ',
    description: '「能力不足だ」と、ひとりで自分を責めていませんか？足りないのは、あなたではないかもしれません。同じように潰れかけて転職した会社員のうぇりが、そう言える理由と最初の一歩をまとめました。',
    url: `${ORIGIN}/`,
    type: 'website',
    image: 'image/top/ogp.jpg',
  },
  {
    file: 'steps/browse-jobs.html',
    title: '自分を必要としてくれる会社を、求人で探してみる｜うぇりサポ',
    description: '転職するかは、まだ決めなくて大丈夫。求人を10件眺めて、持っている経験に印をつけてみませんか。転職サイトの選び方、今の会社に情報を見せない設定、求人の見るところを順番に説明します。',
    url: `${ORIGIN}/steps/browse-jobs`,
    type: 'article',
    image: 'image/step3/ogp.png',
  },
];

// PNG か JPEG の先頭から、幅と高さを読む
function imageSize(buf) {
  if (buf.subarray(1, 4).toString() === 'PNG') return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  for (let i = 2; i < buf.length;) {
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

for (const p of PAGES) {
  test(`${p.file} に題名・説明文・画像があり、画像ファイルが実在する`, () => {
    const html = readFileSync(new URL(`../${p.file}`, import.meta.url), 'utf8');
    const head = html.slice(0, html.indexOf('</head>')).replace(/<!--[\s\S]*?-->/g, '');
    const meta = (key) => {
      const found = [...head.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]*)">/g)].filter((m) => m[1] === key);
      assert.equal(found.length, 1, `${key} は1つ`);
      return found[0][2];
    };
    assert.equal(head.match(/<title>([^<]*)<\/title>/)[1], p.title);
    assert.equal(meta('description'), p.description);
    assert.equal(meta('og:title'), p.title);
    assert.equal(meta('og:description'), p.description);
    assert.equal(meta('og:url'), p.url);
    assert.equal(meta('og:type'), p.type);
    assert.equal(meta('og:site_name'), 'うぇりサポ');
    assert.equal(meta('og:locale'), 'ja_JP');
    assert.equal(meta('twitter:card'), 'summary_large_image');
    assert.ok(meta('og:image:alt').length > 10, '画像の説明がある');
    assert.equal(meta('og:image'), `${ORIGIN}/${p.image}`);
    const file = new URL(`../${p.image}`, import.meta.url);
    assert.ok(existsSync(file), `${p.image} がある`);
    assert.deepEqual(imageSize(readFileSync(file)), [1200, 630]);
  });
}

test('STEP 2 の題名は、ページの見出し・メニュー・付録のリンクでそろっている', () => {
  const title = '自分を必要としてくれる会社を、求人で探してみる';
  const text = (f, re) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').match(re)[1].replace(/<[^>]+>/g, '');
  assert.equal(findStepBySlug('browse-jobs').title, title);
  assert.equal(text('steps/browse-jobs.html', /<h1>([\s\S]*?)<span class="top-hero-turn">/), title);
  assert.equal(text('steps/browse-jobs.html', /<span class="top-hero-turn">([\s\S]*?)<\/h1>/), '転職するかどうかは、まだ決めなくて大丈夫です。');
  assert.equal(text('guides/job-posting.html', /<a href="\.\.\/steps\/browse-jobs\.html">([\s\S]*?)<\/a>/), `STEP\u00a02 ${title}`);
});

// STEP 3（2026-12-29）。共有画像は最初の絵が決まってから足す。それまでは画像なしのカード（summary）
test('STEP 3 の題名と説明文は、見出し・メニュー・STEP 2 の案内とそろっている', () => {
  const title = '自己PRの材料を、見本から3つ見つけてみる';
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const html = read('steps/strengths.html');
  assert.equal(findStepBySlug('strengths').title, title);
  assert.equal(strip(html.match(/<h1>([\s\S]*?)<span class="top-hero-turn">/)[1]), title);
  assert.equal(strip(read('steps/browse-jobs.html').match(/<a href="\.\/strengths\.html"[^>]*>([\s\S]*?)<\/a>/)[1]), `STEP\u00a03 ${title}`);
  const meta = (key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)">`))?.[1];
  assert.ok(html.includes(`<title>${title}｜うぇりサポ</title>`));
  assert.equal(meta('og:title'), `${title}｜うぇりサポ`);
  assert.equal(meta('og:description'), meta('description'));
  assert.equal(meta('og:url'), `${ORIGIN}/steps/strengths`);
  assert.equal(meta('twitter:card'), 'summary');
});
