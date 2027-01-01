// ===== STEP の一覧（メニュー・位置表示・次のSTEP はすべてここから組み立てる） =====
// 記事は steps/<slug>.html、付録は guides/<slug>.html に置く。
// ready は本文が公開済みかどうか。STEP を公開するときに窓口が true にする。
// todos は「やること」のチェック項目（各記事の「この記事でやること」と同じ文言・同じ順）。
// home: true の STEP は記事を持たず、トップ（index.html）そのものが入口になる（STEP 1。2026-12-15 オーナーの判断）。
// トップを最後（結び）まで読むと、やることが済みになる。slug は保存済みの進み具合を引き継ぐため、もとの記事の名前のまま
var WERISUPP_STEPS = [
  { n: 1,  slug: 'not-your-fault',         stage: 'notice',   title: '「自分の能力不足」と責めなくていい', duration: '～10分', ready: true, home: true, todos: ['トップを最後まで読む'] },
  { n: 2,  slug: 'browse-jobs',            stage: 'know',     title: '自分を必要としてくれる会社を、求人で探してみる', duration: '～1時間', ready: true, todos: ['転職サイトに登録する（希望条件はざっくりでよい）', '求人を10件ほど眺める', '必須・歓迎の欄で、自分が持っている経験や知識に印をつける'] },
  { n: 3,  slug: 'strengths',              stage: 'material', title: '自己PRの材料を、まず3つ見つけてみる', duration: '～1時間', ready: true, todos: ['見本を見て、やったことに印をつける（まずは3つ）', '書けそうなものから、仕事の場面を1行ずつ添える（まずは1つ）'] },
  { n: 4,  slug: 'career-inventory',       stage: 'material', title: 'これまでの仕事を、ひとつずつ書き出してみる', duration: '～1時間（あとから書き足す）', ready: true, todos: ['今の仕事を1つ選んで、4つのことを書き出す', 'ほかの仕事も、思い出せたものから書き足す', 'STEP 3 の材料のうち、当てはまるものを横に書く'] },
  { n: 5,  slug: 'job-axis',               stage: 'decide',   title: '転職の軸を決める', duration: '～2時間', ready: true, todos: ['今の職場への不満を5〜10個書き出す', '書き出した不満を「希望条件＋理由」に変える', '譲れない条件を上位3つに絞る'] },
  { n: 6,  slug: 'agent',                  stage: 'decide',   title: 'エージェントに登録して、求人を探す・オファーを待つ', duration: '～1時間', ready: true, todos: ['転職エージェントに1社登録する', '譲れない条件2〜3個で求人を検索する', '届いたスカウトの本気度を、チェックリストで見分ける'] },
  { n: 7,  slug: 'choose-jobs',            stage: 'apply',    title: '応募する求人を選ぶ', duration: '～2時間（繰り返し）', ready: true, todos: ['オファーが届いた求人や気になる求人から、少しでも興味を持てるものに絞る', '練習も兼ねて、志望度が低めの企業にも応募する', '結果を待つ間も、別の求人への応募を進める'] },
  { n: 8,  slug: 'documents',              stage: 'apply',    title: '応募書類を仕上げて出す', duration: '～40時間（繰り返し）', ready: true, todos: ['職務経歴書のサンプルを選び、土台にする', '求人票の「求める経験・スキル」に目印をつける', '重なる経歴を詳しく書いて、1社分を仕上げる', '提出前に、求人票と並べて読み直す'] },
  { n: 9,  slug: 'interview-prep',         stage: 'apply',    title: '面接の準備（共通）', duration: '～1時間（繰り返し）', ready: true, todos: ['5つの質問への答えを、声に出して言ってみる', '自己紹介で話す順番を決める', '失敗談と、そのときの対応を1つ用意する', '調べて気になったことを、逆質問のメモにまとめる'] },
  { n: 10, slug: 'interview-prep-company', stage: 'apply',    title: '面接の準備（企業ごと）', duration: '～20時間（繰り返し）', ready: true, todos: ['会社のサイト・求人票・口コミサイトを見る', '競合を2〜3社調べて、違いを並べる', '1社1シートに、企業研究と逆質問をまとめる'] },
  { n: 11, slug: 'interview',              stage: 'apply',    title: '面接を受ける', duration: '～40時間（繰り返し）', ready: true, todos: ['企業研究と逆質問を見直し、メモを印刷する', 'オンラインなら、カメラの高さ・照明・音を確かめる', '普段から、結論を先に言う練習をする', '面接後に、振り返りメモを1社1シートに書き足す'] },
  { n: 12, slug: 'offer-decision',         stage: 'offer',    title: '内定を受けるか決める', duration: '～7日間（繰り返し）', ready: true, todos: ['軸のMUSTを満たすか確かめ、優先度の高いWANTから比べる', '条件の書面で、給与の内訳や休日を確かめる', '年収の目標ラインと最低ラインを決める', '各社の返事の期限を、1社1シートに書いておく'] },
  { n: 13, slug: 'offer-accept',           stage: 'offer',    title: '内定を承諾し、入社日を決める', duration: '-', ready: true, todos: ['承諾の連絡を、それまでと同じ手段で送る', 'ほかの会社に、辞退の連絡をする', '引き継ぎと有給休暇の日数から、入社日を逆算する', '入社先の案内に沿って、書類を出す'] },
  { n: 14, slug: 'resignation',            stage: 'offer',    title: '退職手続き', duration: '退職規定による', ready: true, todos: ['就業規則で、退職の申し出の期限を確かめる', '上司に時間をとってもらい、1対1で退職を伝える', '引き継ぐ仕事を洗い出し、資料にまとめる', '返すものと受け取るものを、最終日までに確かめる'] }
];

// 段階（メニューの区切り）。from〜to は含まれる STEP の番号
var WERISUPP_STAGES = [
  { key: 'notice',   label: '気づく', from: 1, to: 1 },
  { key: 'know',     label: '求人を見て知る', from: 2, to: 2 },
  { key: 'material', label: '自己PRの材料を集める', from: 3, to: 4 },
  { key: 'decide',   label: '転職の軸を決めて、エージェントへ', from: 5, to: 6 },
  { key: 'apply',    label: '応募・面接', from: 7, to: 11 },
  { key: 'offer',    label: '内定・退職', from: 12, to: 14 }
];

// 付録（STEP には数えない。いつでも開ける読みもの）
var WERISUPP_GUIDES = [
  { slug: 'time', title: '転職活動の時間の作り方' },
  { slug: 'items', title: '転職活動の持ち物と環境' },
  { slug: 'job-posting', title: '求人票の読み方' },
  { slug: 'rest', title: '休み方と相談先' }
];

// 古い URL（step1〜step16）→ 新しい URL。値は先頭 / で .html なし（_redirects と同じ形）
var WERISUPP_REDIRECTS = {
  1: '/',
  2: '/guides/time',
  3: '/steps/browse-jobs',
  4: '/steps/career-inventory',
  5: '/guides/items',
  6: '/steps/job-axis',
  7: '/steps/strengths',
  8: '/steps/browse-jobs',
  9: '/steps/choose-jobs',
  10: '/steps/documents',
  11: '/steps/interview-prep',
  12: '/steps/interview-prep-company',
  13: '/steps/interview',
  14: '/steps/offer-decision',
  15: '/steps/offer-accept',
  16: '/steps/resignation'
};

// 全ページ上部の広告表記。文節で改行できない端末でも語の途中で割れないように、まとまりに分けて表示する
// （HTML に書いた文と同じ。文言を変えるときは各 HTML とここの両方を直す）
var WERISUPP_PR_PARTS = ['当サイトは', 'アフィリエイト広告（PR）を', '利用しています'];

// 進み具合の記録（このブラウザの localStorage だけに保存し、どこにも送らない）。
// 形は { last: 最後に開いた STEP の番号, done: { slug: [チェックしたやることの添字] } }。古い v1 は読まない
var WERISUPP_PROGRESS_KEY = 'werisupp.progress.v2';

// 自己PRの材料の見本（STEP 3）につけた印。このブラウザの localStorage だけに保存し、どこにも送らない。形は見本の value の配列
var WERISUPP_PICKS_KEY = 'werisupp.picks.v1';

function readPicks(storage) {
  try {
    var list = JSON.parse(storage.getItem(WERISUPP_PICKS_KEY));
    return Array.isArray(list) ? list.filter(function (v) { return typeof v === 'string'; }) : [];
  } catch (e) {
    return [];
  }
}

function savePicks(storage, list) {
  try {
    storage.setItem(WERISUPP_PICKS_KEY, JSON.stringify(list));
  } catch (e) { /* 保存できない環境でも、印は画面の上だけで切り替わる */ }
}

function findStep(n) {
  for (var i = 0; i < WERISUPP_STEPS.length; i++) {
    if (WERISUPP_STEPS[i].n === n) return WERISUPP_STEPS[i];
  }
  return null;
}

function findStepBySlug(slug) {
  for (var i = 0; i < WERISUPP_STEPS.length; i++) {
    if (WERISUPP_STEPS[i].slug === slug) return WERISUPP_STEPS[i];
  }
  return null;
}

function findGuide(slug) {
  for (var i = 0; i < WERISUPP_GUIDES.length; i++) {
    if (WERISUPP_GUIDES[i].slug === slug) return WERISUPP_GUIDES[i];
  }
  return null;
}

// root は pageInfo が返すサイトのルートへの相対パス（'./' か '../'）。home の STEP はトップを指す
function stepHref(root, step) {
  if (step.home) return root + 'index.html';
  return root + 'steps/' + step.slug + '.html';
}

function homeStep() {
  for (var i = 0; i < WERISUPP_STEPS.length; i++) {
    if (WERISUPP_STEPS[i].home) return WERISUPP_STEPS[i];
  }
  return null;
}

// トップを最後まで読んだ印（home の STEP のやることを全部済みにする）。もう済んでいたら何もせず null を返す
function markHomeRead(storage) {
  var home = homeStep();
  if (!home) return null;
  var progress = readProgress(storage);
  if ((progress.done[home.slug] || []).length === home.todos.length) return null;
  home.todos.forEach(function (_, i) { progress = setTodo(storage, home.slug, i, true); });
  return progress;
}

// 題名を意味のまとまりに分ける（「、」「・」「」と」「必要と」の後ろと、「（」の前）。文字は変えない。
// 文節で改行できない端末（iPhone など）でも、語の途中で折り返さないようにするため
function titleParts(title) {
  return title.replace(/、|・|」と|必要と|（/g, function (m) { return m === '（' ? '\n' + m : m + '\n'; }).split('\n');
}

function guideHref(root, guide) {
  return root + 'guides/' + guide.slug + '.html';
}

// ページの種類と、サイトのルート（common.js の置き場所）への相対パス。
// Cloudflare Pages は「.html」を省いた URL（/steps/agent、/tool/）で配信するので、どちらの形も受け付ける。
function pageInfo(pathname, scriptSrcPath) {
  var rootDir = scriptSrcPath.slice(0, scriptSrcPath.lastIndexOf('/') + 1);
  var rel = pathname.indexOf(rootDir) === 0 ? pathname.slice(rootDir.length) : pathname.replace(/^\//, '');
  var depth = rel.split('/').length - 1;
  var root = depth > 0 ? new Array(depth + 1).join('../') : './';
  var m = rel.match(/^steps\/([a-z0-9-]+)(?:\.html)?$/);
  if (m) {
    var found = findStepBySlug(m[1]);
    if (found) return { kind: 'step', step: found.n, guide: null, root: root };
  }
  var g = rel.match(/^guides\/([a-z0-9-]+)(?:\.html)?$/);
  if (g && findGuide(g[1])) return { kind: 'guide', step: null, guide: g[1], root: root };
  if (rel === '' || /^index(?:\.html)?$/.test(rel)) return { kind: 'map', step: null, guide: null, root: root };
  if (/^about(?:\.html)?$/.test(rel)) return { kind: 'about', step: null, guide: null, root: root };
  if (/^tool\//.test(rel)) return { kind: 'tool', step: null, guide: null, root: root };
  return { kind: 'other', step: null, guide: null, root: root };
}

function neighbors(n) {
  return { prev: findStep(n - 1), next: findStep(n + 1) };
}

function readProgress(storage) {
  var progress = { last: null, done: {} };
  try {
    var data = JSON.parse(storage.getItem(WERISUPP_PROGRESS_KEY));
    if (!data || typeof data !== 'object') return progress;
    if (typeof data.last === 'number' && findStep(data.last)) progress.last = data.last;
    if (data.done && typeof data.done === 'object' && !Array.isArray(data.done)) {
      Object.keys(data.done).forEach(function (slug) {
        var step = findStepBySlug(slug);
        var list = data.done[slug];
        if (!step || !Array.isArray(list)) return;
        var kept = [];
        list.forEach(function (i) {
          if (typeof i === 'number' && i % 1 === 0 && i >= 0 && i < step.todos.length && kept.indexOf(i) === -1) kept.push(i);
        });
        kept.sort(function (a, b) { return a - b; });
        if (kept.length) progress.done[slug] = kept;
      });
    }
    return progress;
  } catch (e) {
    return { last: null, done: {} };
  }
}

function saveProgress(storage, progress) {
  try {
    storage.setItem(WERISUPP_PROGRESS_KEY, JSON.stringify(progress));
  } catch (e) { /* 保存できない環境でも表示は続ける */ }
}

// 最後に開いた STEP だけ更新する（チェックはそのまま）
function recordVisit(storage, n) {
  var progress = readProgress(storage);
  if (!findStep(n)) return progress;
  progress.last = n;
  saveProgress(storage, progress);
  return progress;
}

// 「やること」の index 番目にチェックを付ける／外す。知らない slug や範囲外の番号は何もしない
function setTodo(storage, slug, index, checked) {
  var progress = readProgress(storage);
  var step = findStepBySlug(slug);
  if (!step || typeof index !== 'number' || index % 1 !== 0 || index < 0 || index >= step.todos.length) return progress;
  var list = (progress.done[slug] || []).filter(function (i) { return i !== index; });
  if (checked) list.push(index);
  list.sort(function (a, b) { return a - b; });
  if (list.length) progress.done[slug] = list;
  else delete progress.done[slug];
  saveProgress(storage, progress);
  return progress;
}

// 段階ごとの状態。チェックが1つもない人は全部 'todo'。
// それ以外は、チェックがある最後の段階が 'current'（その段階を全部済ませていたら、次の段階が 'current'）。
// やることを全部済ませた段階は 'done'、それ以外は 'todo'（'current' より前の 'todo' は、トップで数も出す）
function stageStatus(progress) {
  var list = WERISUPP_STAGES.map(function (stage) {
    var total = 0;
    var done = 0;
    WERISUPP_STEPS.forEach(function (s) {
      if (s.stage !== stage.key) return;
      total += s.todos.length;
      done += (progress.done[s.slug] || []).length;
    });
    return { key: stage.key, label: stage.label, done: done, total: total, state: 'todo' };
  });
  var lastChecked = -1;
  list.forEach(function (st, i) { if (st.done > 0) lastChecked = i; });
  if (lastChecked === -1) return list;
  var current = list[lastChecked].done === list[lastChecked].total ? lastChecked + 1 : lastChecked;
  list.forEach(function (st, i) {
    if (st.done === st.total) st.state = 'done';
    else if (i === current) st.state = 'current';
  });
  return list;
}

if (typeof document !== 'undefined') {

  // ===== 広告表記（全ページの上部） =====
  // 作り替えたページは HTML に固定で置いてある（JavaScript が動かなくても出るように）。無いページだけ作る。
  // どちらも、中の文は語のまとまり（WERISUPP_PR_PARTS）に分けて表示する
  document.addEventListener('DOMContentLoaded', function () {
    var banner = document.querySelector('.site-pr-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'site-pr-banner';
      document.body.insertBefore(banner, document.body.firstChild);
    }
    banner.textContent = '';
    WERISUPP_PR_PARTS.forEach(function (part) {
      var span = document.createElement('span');
      span.textContent = part;
      banner.appendChild(span);
    });
  });

  // ===== 計測の口 =====
  (function () {
    // TODO: 独自ドメイン決定後に窓口が設定（本番ドメインのときだけ true を返す）
    function isProductionHost(hostname) {
      return false;
    }

    // 今は何も送らない。送信先の解析サービスが決まったら、この中で送る。
    window.werisuppTrack = function (name, data) {
      if (!isProductionHost(location.hostname)) return;
    };

    // data-track 属性を持つ要素のクリック（data-track-◯◯ は送る値。数字は数として送る）
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('[data-track]');
      if (!el) return;
      var data = {};
      Object.keys(el.dataset).forEach(function (key) {
        var m = key.match(/^track(.+)$/);
        if (!m) return;
        var v = el.dataset[key];
        data[m[1].charAt(0).toLowerCase() + m[1].slice(1)] = /^\d+$/.test(v) ? Number(v) : v;
      });
      window.werisuppTrack(el.dataset.track, data);
    });

    // 記事内の外部リンクのクリック
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('main a[href]');
      if (!a || !/^https?:$/.test(a.protocol) || a.hostname === location.hostname) return;
      window.werisuppTrack('outbound_click', { href: a.href, page: location.pathname });
    });
  })();

  // ===== 導線（ヘッダー・メニュー・位置表示・次のSTEP・続きから読む） =====
  (function () {
    // defer で読み込まれている間だけ currentScript が取れるので、ここで控えておく
    var script = document.currentScript || document.querySelector('script[src*="common.js"]');
    var scriptPath = script ? new URL(script.src, location.href).pathname : '/common.js';

    function getStorage() {
      try { return window.localStorage; } catch (e) { return null; }
    }

    // el('a', { class: 'x', href: '…' }, [子要素や文字])
    function el(tag, attrs, children) {
      var node = document.createElement(tag);
      Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
      (children || []).forEach(function (c) {
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
      return node;
    }

    // STEP と数字の間で改行されないよう、間は改行しない空白（\u00a0）にする
    function stepLabel(n) {
      return 'STEP\u00a0' + n;
    }

    // まとまりごとの span（style.css の .title-part で、まとまりの途中では折り返さない。幅に入らないときだけ中で折り返す）
    function titleNodes(title) {
      return titleParts(title).map(function (part) { return el('span', { class: 'title-part' }, [part]); });
    }

    function buildDrawer(info, progress) {
      var root = info.root;
      function navLink(href, text, current) {
        var a = el('a', { class: 'site-drawer-link', href: root + href }, [text]);
        if (current) a.setAttribute('aria-current', 'page');
        return el('li', {}, [a]);
      }

      var drawer = el('nav', { id: 'site-drawer', class: 'site-drawer', 'aria-label': 'メニュー' });
      drawer.appendChild(el('ul', { class: 'site-drawer-links' }, [
        navLink('index.html', 'トップ', info.kind === 'map'),
        navLink('tool/index.html', '無料ツール', info.kind === 'tool')
      ]));

      WERISUPP_STAGES.forEach(function (stage) {
        var ol = el('ol', { class: 'site-drawer-steps' });
        WERISUPP_STEPS.forEach(function (s) {
          if (s.stage !== stage.key) return;
          var body = [el('span', { class: 'n' }, [String(s.n)]), el('span', { class: 't' }, titleNodes(s.title))];
          var item;
          if (s.ready) {
            item = el('a', { class: 'site-drawer-step', href: stepHref(root, s) }, body);
            if (info.step === s.n || (s.home && info.kind === 'map')) item.setAttribute('aria-current', 'page');
          } else {
            body.push(el('small', { class: 'site-drawer-pending' }, ['準備中']));
            item = el('span', { class: 'site-drawer-step is-pending' }, body);
          }
          ol.appendChild(el('li', {}, [item]));
        });
        drawer.appendChild(el('div', { class: 'site-drawer-phase' }, [
          el('p', { class: 'site-drawer-phase-label' }, [stage.label]),
          ol
        ]));
      });

      // 付録（STEP には数えない読みもの）
      var guideList = el('ul', { class: 'site-drawer-links' });
      WERISUPP_GUIDES.forEach(function (g) {
        var a = el('a', { class: 'site-drawer-link', href: guideHref(root, g) }, [g.title]);
        if (info.guide === g.slug) a.setAttribute('aria-current', 'page');
        guideList.appendChild(el('li', {}, [a]));
      });
      drawer.appendChild(el('div', { class: 'site-drawer-phase' }, [
        el('p', { class: 'site-drawer-phase-label' }, ['付録']),
        guideList
      ]));

      drawer.appendChild(el('ul', { class: 'site-drawer-links' }, [
        navLink('about.html', '運営者情報', info.kind === 'about')
      ]));
      return drawer;
    }

    function setupChrome(info, progress) {
      // 左上に三本線のアイコンだけのボタン（名前は aria-label）。PC でもメニューはこのボタンで出す
      var menuBtn = el('button', {
        type: 'button', class: 'site-menu-btn', 'aria-label': 'メニュー', 'aria-expanded': 'false', 'aria-controls': 'site-drawer'
      }, [el('span', { class: 'site-menu-icon', 'aria-hidden': 'true' })]);
      var header = el('header', { class: 'site-header' }, [
        menuBtn,
        el('a', { class: 'site-logo', href: info.root + 'index.html' }, ['うぇりサポ'])
      ]);
      var drawer = buildDrawer(info, progress);
      var overlay = el('div', { class: 'site-drawer-overlay' });

      // ヘッダー → 広告表記 の順に並べる
      document.body.insertBefore(header, document.body.firstChild);
      var banner = document.querySelector('.site-pr-banner');
      if (banner) document.body.insertBefore(banner, header.nextSibling);
      document.body.appendChild(drawer);
      document.body.appendChild(overlay);

      function isOpen() { return menuBtn.getAttribute('aria-expanded') === 'true'; }

      // 開いている間は、メニューとメニューボタン以外を inert にして、Tab で背後の本文へ出ないようにする。
      // inert に対応していないブラウザでも、下の Tab の巡回でメニューの中に留める
      function setBackgroundInert(on) {
        var nodes = Array.prototype.slice.call(document.body.children).filter(function (node) {
          return node !== header && node !== drawer && node !== overlay;
        });
        nodes.push(header.querySelector('.site-logo'));
        nodes.forEach(function (node) {
          if (on) node.setAttribute('inert', '');
          else node.removeAttribute('inert');
        });
      }
      function focusables() {
        return [menuBtn].concat(Array.prototype.slice.call(drawer.querySelectorAll('a[href], button')));
      }

      function open() {
        menuBtn.setAttribute('aria-expanded', 'true');
        drawer.classList.add('is-open');
        overlay.classList.add('is-open');
        document.body.classList.add('has-drawer-open');
        setBackgroundInert(true);
        var first = drawer.querySelector('a');
        if (first) first.focus();
      }
      function close() {
        if (!isOpen()) return;
        menuBtn.setAttribute('aria-expanded', 'false');
        drawer.classList.remove('is-open');
        overlay.classList.remove('is-open');
        document.body.classList.remove('has-drawer-open');
        setBackgroundInert(false);
        menuBtn.focus();
      }
      function toggle() { if (isOpen()) close(); else open(); }

      menuBtn.addEventListener('click', toggle);
      overlay.addEventListener('click', close);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); return; }
        if (e.key !== 'Tab' || !isOpen()) return;
        // メニューボタン → メニューの中のリンク → メニューボタン … と巡回する
        var list = focusables();
        var i = list.indexOf(document.activeElement);
        var next = null;
        if (i === -1) next = e.shiftKey ? list[list.length - 1] : list[0];
        else if (e.shiftKey && i === 0) next = list[list.length - 1];
        else if (!e.shiftKey && i === list.length - 1) next = list[0];
        if (next) { e.preventDefault(); next.focus(); }
      });

    }

    // 題名の帯のすぐ下に1行:「STEP 3 / 14 ・ 目安 ～1時間」
    function setupStepHeader(step) {
      var band = document.querySelector('header.step-header');
      if (!band) return;
      var text = 'STEP ' + step.n + ' / ' + WERISUPP_STEPS.length;
      if (step.duration && step.duration !== '-') text += ' ・ 目安 ' + step.duration;
      band.parentNode.insertBefore(el('p', { class: 'step-under' }, [text]), band.nextSibling);
    }

    // 「この記事でやること」をチェック欄にする。文は HTML の li のものをそのまま使う。
    // 保存できない環境でも、チェックは画面の上だけで切り替わる（setTodo が失敗を飲み込む）
    function setupTodos(step, progress) {
      var list = document.querySelector('ol.step-todos');
      if (!list) return;
      var checkedList = progress.done[step.slug] || [];
      Array.prototype.forEach.call(list.children, function (li, index) {
        if (li.tagName !== 'LI') return;
        var input = el('input', { type: 'checkbox' });
        input.checked = checkedList.indexOf(index) !== -1;
        input.addEventListener('change', function () {
          setTodo(getStorage(), step.slug, index, input.checked);
        });
        var text = li.textContent.replace(/^\s+|\s+$/g, '');
        while (li.firstChild) li.removeChild(li.firstChild);
        li.appendChild(el('label', {}, [input, el('span', {}, [text])]));
      });
      list.classList.add('is-interactive');
    }

    // 見本に印をつける（data-picks の中のチェック欄）。印をつけた見本の一覧（data-picked）を出す
    function setupPicks() {
      var root = document.querySelector('[data-picks]');
      if (!root) return;
      var inputs = Array.prototype.slice.call(root.querySelectorAll('input[type="checkbox"]'));
      var box = document.querySelector('[data-picked]');
      var list = box && box.querySelector('[data-picked-list]');
      var saved = readPicks(getStorage());
      inputs.forEach(function (input) { input.checked = saved.indexOf(input.value) !== -1; });

      function show() {
        var on = inputs.filter(function (input) { return input.checked; });
        if (list) {
          box.hidden = !on.length;
          list.textContent = '';
          on.forEach(function (input) {
            var name = input.parentNode.querySelector('b');
            list.appendChild(el('li', {}, Array.prototype.map.call(name.childNodes, function (n) { return n.cloneNode(true); })));
          });
        }
        return on;
      }
      root.addEventListener('change', function () {
        savePicks(getStorage(), show().map(function (input) { return input.value; }));
      });
      show();
    }

    // 記事の下部: 次のSTEP のボタン1つ。白文字の大きさを保つため、ラベルを分けずに「STEP 4 題名」の1行にする（STEP と数字の間は改行しない）
    function setupStepNext(step, root) {
      // 自分でボタンと次への案内を持つ記事（data-own-next）には足さない
      if (document.querySelector('[data-own-next]')) return;
      var next = neighbors(step.n).next;
      var card;
      if (!next) {
        card = el('a', { class: 'step-next-card', href: root + 'index.html', 'data-track': 'step_next', 'data-track-from': String(step.n) },
          ['トップに戻る']);
      } else if (next.ready) {
        card = el('a', {
          class: 'step-next-card', href: stepHref(root, next),
          'data-track': 'step_next', 'data-track-from': String(step.n), 'data-track-to': String(next.n)
        }, [stepLabel(next.n) + ' '].concat(titleNodes(next.title)));
      } else {
        // 次が準備中なら、その旨とトップへの案内を1つのボタンにする
        card = el('a', { class: 'step-next-card is-pending', href: root + 'index.html', 'data-track': 'step_next', 'data-track-from': String(step.n) },
          [stepLabel(next.n) + ' は準備中です（トップへ）']);
      }

      var nav = el('nav', { class: 'step-next', 'aria-label': '次に読むSTEP' }, [card]);
      var place = document.querySelector('section.final-cta') ||
        document.querySelector('.content-wrapper') || document.querySelector('main');
      if (place) place.appendChild(nav);
    }

    // トップの進み具合。チェックを1つも付けていない人（初めての人・ページを開いただけの人）には何も足さない。
    // チェックがある人には、内容の前に「前回の続き」、道筋の各段階に「済み／いまここ／まだ」を足す
    // 前に足したもの（前回の続き・済み／いまここ／まだ）を外す。トップを読み終えたときに描き直すため。
    // keepResume のときは「前回の続き」には触らない（読んでいる最中に、ページの先頭へ箱が増えたり消えたりしないように）
    function clearTopProgress(keepResume) {
      var sel = '.top-stage .top-badge, .top-stage .top-bar, .top-stage-count';
      if (!keepResume) sel = '.top-resume, ' + sel;
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (node) {
        node.parentNode.removeChild(node);
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-stage]'), function (block) {
        block.classList.remove('is-done', 'is-current', 'is-todo');
        if (block.getAttribute('aria-current') === 'step') block.removeAttribute('aria-current');
      });
    }

    // live: いま読み終えたばかりのときの描き直し。道筋の印だけ直し、「前回の続き」は次に開いたときに出す
    function setupTopProgress(progress, root, live) {
      clearTopProgress(live);
      var status = stageStatus(progress);
      var current = null;
      var started = false;
      status.forEach(function (st) {
        if (st.state === 'current' && !current) current = st;
        if (st.state !== 'todo') started = true;
      });
      if (!started) return;

      function countText(st) {
        return 'やること ' + st.total + 'つ中' + st.done + 'つ済み';
      }
      function bar(st) {
        var fill = el('div', { class: 'top-bar-fill' });
        fill.style.width = Math.round(st.done / st.total * 100) + '%';
        return el('div', {
          class: 'top-bar', role: 'progressbar', 'aria-label': st.label + 'のやること',
          'aria-valuemin': '0', 'aria-valuemax': String(st.total), 'aria-valuenow': String(st.done)
        }, [fill]);
      }

      // (a) 前回の続き
      var wrapper = document.querySelector('main .content-wrapper');
      var last = findStep(progress.last);
      var box = [el('p', { class: 'top-resume-title' }, ['前回の続き'])];
      if (current) {
        box.push(el('p', { class: 'top-resume-stage' }, titleNodes(current.label)));
        box.push(bar(current));
        box.push(el('p', { class: 'top-resume-count' }, [countText(current)]));
      }
      if (last && last.ready && !last.home) {
        box.push(el('a', { class: 'top-resume-link', href: stepHref(root, last), 'data-track': 'top_resume', 'data-track-to': String(last.n) }, [
          el('span', {}, ['続きから']),
          el('small', {}, [stepLabel(last.n) + ' '].concat(titleNodes(last.title)))
        ]));
      }
      var oldResume = document.querySelector('.top-resume');
      if (wrapper && box.length > 1) {
        var resume = el('section', { class: 'top-resume', 'aria-label': '前回の続き' }, box);
        // 読み終えた直後は、新しく足さない。前から出ていた箱だけ、その場で中身を新しくする
        if (oldResume) oldResume.parentNode.replaceChild(resume, oldResume);
        else if (!live) wrapper.insertBefore(resume, wrapper.firstChild);
      } else if (oldResume) {
        oldResume.parentNode.removeChild(oldResume);
      }

      // (b) 道筋の各段階
      status.forEach(function (st, i) {
        var block = document.querySelector('[data-stage="' + st.key + '"]');
        if (!block) return;
        var head = block.querySelector('.top-stage-head') || block;
        block.classList.add('is-' + st.state);
        if (st.state === 'done') {
          head.appendChild(el('span', { class: 'top-badge is-done' }, ['済み']));
        } else if (st.state === 'current') {
          block.setAttribute('aria-current', 'step');
          head.appendChild(el('span', { class: 'top-badge is-current' }, ['いまここ']));
          var after = head.nextSibling;
          block.insertBefore(bar(st), after);
          block.insertBefore(el('p', { class: 'top-stage-count' }, [countText(st)]), after);
        } else {
          // 「いまここ」より前で済んでいない段階には、数も出す（飛ばしたことに気づけるように）
          var before = !current || i < status.indexOf(current);
          head.appendChild(el('span', { class: 'top-badge is-todo' }, [before ? 'まだ（' + st.total + 'つ中' + st.done + 'つ済み）' : 'まだ']));
        }
      });
    }

    // 目次の折りたたみ（スマホでは最初は閉じておく）
    function setupTocToggle() {
      var toc = document.querySelector('.table-of-contents');
      if (!toc) return;
      var heading = toc.querySelector('h2, h3');
      var list = toc.querySelector('.toc-list');
      if (!heading || !list) return;
      var count = list.querySelectorAll(':scope > li').length;
      var body = list.closest('#toc-container') || list;
      if (!body.id) body.id = 'toc-body';

      var expanded = !window.matchMedia('(max-width: 767px)').matches;
      var btn = el('button', {
        type: 'button', class: 'toc-toggle', 'aria-expanded': String(expanded), 'aria-controls': body.id
      }, [heading.textContent + '（' + count + '項目）']);
      heading.textContent = '';
      heading.appendChild(btn);
      toc.classList.toggle('is-collapsed', !expanded);
      btn.addEventListener('click', function () {
        var nowOpen = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(nowOpen));
        toc.classList.toggle('is-collapsed', !nowOpen);
      });
    }

    function buildToc() {
      var tocContainer = document.getElementById('toc-container');
      if (!tocContainer) return;

      // .section 内の h2 / h3 / h4 を取得
      var headings = document.querySelectorAll('.section h2, .section h3, .section h4');
      if (headings.length === 0) return;

      // id がなければ自動付与
      headings.forEach(function (h, i) {
        if (!h.id) h.id = 'heading-' + i;
      });

      var ul = document.createElement('ul');
      ul.className = 'toc-list';

      var currentH2Li = null;
      var currentH3Ul = null;
      var currentH3Li = null;
      var currentH4Ul = null;

      headings.forEach(function (h) {
        var tag  = h.tagName.toUpperCase();
        var link = document.createElement('a');
        link.href = '#' + h.id;
        link.textContent = h.textContent.replace(/^[▶▸]\s*/, ''); // ⯀▸ 記号除去
        link.addEventListener('click', function (e) {
          e.preventDefault();
          var target = document.getElementById(h.id);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        var li = document.createElement('li');

        if (tag === 'H2') {
          link.className = 'toc-link-h2';
          li.appendChild(link);
          ul.appendChild(li);
          currentH2Li   = li;
          currentH3Ul   = null;
          currentH3Li   = null;
          currentH4Ul   = null;

        } else if (tag === 'H3') {
          link.className = 'toc-link-h3';
          li.appendChild(link);
          if (!currentH3Ul) {
            currentH3Ul = document.createElement('ul');
            currentH3Ul.className = 'toc-sub-list';
            (currentH2Li || ul).appendChild(currentH3Ul);
          }
          currentH3Ul.appendChild(li);
          currentH3Li  = li;
          currentH4Ul  = null;

        } else if (tag === 'H4') {
          link.className = 'toc-link-h4';
          li.appendChild(link);
          if (!currentH4Ul) {
            currentH4Ul = document.createElement('ul');
            currentH4Ul.className = 'toc-sub-sub-list';
            (currentH3Li || currentH2Li || ul).appendChild(currentH4Ul);
          }
          currentH4Ul.appendChild(li);
        }
      });

      tocContainer.appendChild(ul);
    }

    // tool/tool-ui.js（module）は DOMContentLoaded より前に古いサイドバーへ処理を付けるので、
    // 古い要素を外すのは DOMContentLoaded の中で行う
    document.addEventListener('DOMContentLoaded', function () {

      // ===== 1. Google Drive 画像 URL 変換 =====
      document.querySelectorAll('img').forEach(function (img) {
        var src = img.getAttribute('src') || '';
        var m1 = src.match(/drive\.google\.com\/open\?id=([^&]+)/);
        var m2 = src.match(/drive\.google\.com\/file\/d\/([^/]+)/);
        var id = (m1 && m1[1]) || (m2 && m2[1]);
        if (id) {
          img.src = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1000';
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
          img.style.display = 'block';
        }
      });

      // ===== 2. 導線 =====
      var info = pageInfo(location.pathname, scriptPath);
      var storage = getStorage();
      var step = info.kind === 'step' ? findStep(info.step) : null;
      var progress = step && step.ready ? recordVisit(storage, step.n) : readProgress(storage);

      setupChrome(info, progress);
      if (step) {
        setupStepHeader(step);
        if (step.ready) setupStepNext(step, info.root);
        if (step.ready) setupTodos(step, progress);
        setupPicks();
      }
      if (info.kind === 'map') {
        setupTopProgress(progress, info.root);
        // 結びが半分見えたら、トップ（STEP 1）を読み終えたことにする
        var end = document.querySelector('.top-end');
        if (end && 'IntersectionObserver' in window) {
          var endIo = new IntersectionObserver(function (entries) {
            if (!entries.some(function (en) { return en.isIntersecting; })) return;
            endIo.disconnect();
            var updated = markHomeRead(storage);
            if (updated) setupTopProgress(updated, info.root, true);
          }, { threshold: 0.5 });
          endIo.observe(end);
        }
      }

      // ===== 3. 目次自動生成 =====
      buildToc();
      setupTocToggle();
    });
  })();
}

if (typeof module !== 'undefined') {
  module.exports = {
    WERISUPP_STEPS: WERISUPP_STEPS,
    WERISUPP_STAGES: WERISUPP_STAGES,
    WERISUPP_GUIDES: WERISUPP_GUIDES,
    WERISUPP_REDIRECTS: WERISUPP_REDIRECTS,
    WERISUPP_PROGRESS_KEY: WERISUPP_PROGRESS_KEY,
    WERISUPP_PICKS_KEY: WERISUPP_PICKS_KEY,
    readPicks: readPicks,
    savePicks: savePicks,
    stepHref: stepHref,
    guideHref: guideHref,
    findStepBySlug: findStepBySlug,
    titleParts: titleParts,
    WERISUPP_PR_PARTS: WERISUPP_PR_PARTS,
    homeStep: homeStep,
    markHomeRead: markHomeRead,
    pageInfo: pageInfo,
    neighbors: neighbors,
    readProgress: readProgress,
    recordVisit: recordVisit,
    setTodo: setTodo,
    stageStatus: stageStatus
  };
}
