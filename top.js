// トップページ（index.html）だけの動き。ヘッダー・メニュー・進み具合（済み／いまここ）は common.js が作る。
// JavaScript が動かないときは、すべての文が最初から見える（隠す指定は html.top-js のときだけ効く）。
// 「動きを減らす」設定（prefers-reduced-motion）のときは、自動で動くもの・スクロールで出るものを止め、最後の状態で見せる。
(function () {
  var root = document.documentElement;
  root.classList.add('top-js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.classList.add('top-still');

  function $(sel) { return document.querySelector(sel); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function init() {
    // ===== 最初の画面: 少し遅れて一文を出す =====
    var hero = $('#top-hero');
    if (hero) setTimeout(function () { hero.classList.add('is-on'); }, reduce ? 0 : 400);

    // ===== 当てはまりますか: 押すと返事が開き、件数が出る =====
    var chk = $('#top-chk');
    var count = $('#top-count');
    if (chk) {
      var total = chk.querySelectorAll('button').length;
      chk.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        b.parentNode.classList.toggle('is-open', on);
        var n = chk.querySelectorAll('[aria-pressed="true"]').length;
        count.textContent = n ? total + 'つ中' + n + 'つ当てはまりました。原因は、あなたの能力や努力だけではないかもしれません。' : '';
      });
    }

    // ===== 物差しの話: 人を切り替えると、2つの職場での言われ方が変わる =====
    var ruler = $('#top-ruler');
    var people = ruler ? ruler.querySelectorAll('button[data-ws]') : [];
    if (ruler) {
      ruler.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-ws]');
        if (!b) return;
        each(people, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var ws = b.dataset.ws.split('|');
        var tags = b.dataset.tags.split('|');
        each(ruler.querySelectorAll('.top-res'), function (r, k) {
          r.querySelector('.top-res-wk').textContent = ws[k];
          r.querySelector('.top-res-tag').textContent = tags[k];
          // 切り替わったことが分かるよう、言われ方をふわっと出し直す
          r.classList.remove('is-swap');
          void r.offsetWidth;
          r.classList.add('is-swap');
        });
      });
    }

    // ===== あなたの価値: 架空の例を1人ずつ切り替える（JavaScript がないときは3人とも見える） =====
    var cs = $('#top-case');
    if (cs) {
      var showCase = function (i) {
        each(cs.querySelectorAll('button[data-i]'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.i === String(i))); });
        each(cs.querySelectorAll('.top-case-one'), function (x) { x.classList.toggle('is-on', x.dataset.i === String(i)); });
        cs.classList.remove('is-swap');
        void cs.offsetWidth;
        cs.classList.add('is-swap');
      };
      showCase(0);
      cs.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]');
        if (b) showCase(b.dataset.i);
      });
    }

    // ===== 変えられるもの: 前の職場 ⇔ 転職したあと（見えてから少しすると、自動で「あと」に切り替える） =====
    var ba = $('#top-ba');
    var baTouched = false;
    function showBA(k) {
      ba.classList.toggle('is-before', !k);
      ba.classList.toggle('is-after', !!k);
      each(ba.querySelectorAll('button[data-k]'), function (x) { x.setAttribute('aria-pressed', String(Number(x.dataset.k) === k)); });
      // 文は文節ごとに <span class="pj"> で囲む（data-after は「|」で文節を区切ってある）
      each(ba.querySelectorAll('[data-after]'), function (node) {
        if (!node.dataset.before) node.dataset.before = Array.prototype.map.call(node.querySelectorAll('.pj'), function (s) { return s.textContent; }).join('|') || node.textContent;
        var text = k ? node.dataset.after : node.dataset.before;
        node.textContent = '';
        text.split('|').forEach(function (part) {
          var s = document.createElement('span');
          s.className = 'pj';
          s.textContent = part;
          node.appendChild(s);
        });
      });
      each(ba.querySelectorAll('.top-dot'), function (d) { d.textContent = k ? '◎' : '△'; });
    }
    if (ba) {
      ba.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-k]');
        if (!b) return;
        baTouched = true;
        showBA(Number(b.dataset.k));
      });
    }

    // ===== 悪循環の流れ: 1〜4を順番に点けて2周し、最後に「断ち切れる」に変える =====
    var flow = $('#top-loop');
    var nodes = flow ? flow.querySelectorAll('.top-node') : [];
    var back = $('#top-back');
    var cut = $('#top-cut');
    // 戻りの矢印は、1つ目の箱の中央から4つ目の箱の中央までにかける
    function placeBack() {
      if (!flow || !back || !nodes.length) return;
      var f = nodes[0], l = nodes[nodes.length - 1];
      back.style.top = (f.offsetTop + f.offsetHeight / 2) + 'px';
      back.style.bottom = (flow.offsetHeight - (l.offsetTop + l.offsetHeight / 2)) + 'px';
    }
    function breakLoop() {
      back.classList.remove('is-lit');
      back.classList.add('is-broken');
      back.querySelector('i').textContent = '断ち切れる';
      cut.classList.add('is-shown');
    }
    var spun = false;
    function spin() {
      if (spun || !flow) return;
      spun = true;
      if (reduce) { breakLoop(); return; }
      var i = 0;
      (function tick() {
        each(nodes, function (n) { n.classList.remove('is-lit'); });
        back.classList.remove('is-lit');
        if (i >= 8) { breakLoop(); return; }
        nodes[i % 4].classList.add('is-lit');
        if (i % 4 === 3) setTimeout(function () { back.classList.add('is-lit'); }, 760);
        i++;
        setTimeout(tick, i % 4 === 0 ? 2300 : 1500);
      })();
    }
    placeBack();
    window.addEventListener('resize', placeBack);
    window.addEventListener('load', placeBack);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeBack);

    // ===== 節がスクロールで見えたら、ふわっと出す。図・物差し・前後比較の動きもここで始める =====
    function onSeen(sec) {
      sec.classList.add('is-in');
      if (flow && sec.contains(flow)) spin();
      if (ruler && sec.contains(ruler) && !reduce) {
        // まだ選んでいない人のボタンを、軽く2回はねさせて「押せる」と知らせる
        setTimeout(function () {
          var j = 0;
          each(people, function (x) {
            if (x.getAttribute('aria-pressed') === 'true') return;
            x.style.animationDelay = (j++ * 0.12) + 's';
            x.classList.add('is-nudge');
            x.addEventListener('animationend', function () { x.classList.remove('is-nudge'); }, { once: true });
          });
        }, 700);
      }
      if (ba && sec.contains(ba) && !reduce) {
        setTimeout(function () { if (!baTouched) showBA(1); }, 1800);
      }
    }
    var secs = document.querySelectorAll('.top-rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          onSeen(en.target);
        });
      }, { threshold: 0.2 });
      each(secs, function (s) { io.observe(s); });
    } else {
      each(secs, onSeen);
    }

    // ===== スクロールに合わせて: 読書進捗の線・今週の3つと道筋の線 =====
    var bar = $('#top-readbar');
    var lines = document.querySelectorAll('.top-line');
    function onScroll() {
      var h = root;
      var max = h.scrollHeight - h.clientHeight;
      var y = window.pageYOffset || h.scrollTop;
      if (bar) bar.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%';
      var mid = window.innerHeight * 0.62;
      each(lines, function (line) {
        var items = line.querySelectorAll('ol > li');
        var last = null;
        each(items, function (li) {
          var on = li.getBoundingClientRect().top < mid;
          li.classList.toggle('is-lit', on);
          if (on) last = li;
        });
        var fill = line.querySelector('.top-line-fill');
        var lastItem = items[items.length - 1];
        // 線は、最後に点いた番号の丸の中心まで伸ばす（丸の中心は li の上から 18px）
        fill.style.height = last ? (last.offsetTop + (last === lastItem ? 0 : 18)) + 'px' : '0';
      });
    }
    var ticking = false;
    function requestScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; onScroll(); });
    }
    window.addEventListener('scroll', requestScroll, { passive: true });
    window.addEventListener('resize', requestScroll);
    // common.js が「済み／いまここ」を足すと道筋の高さが変わるので、読み込みが終わったときにも測り直す
    window.addEventListener('load', onScroll);
    onScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
