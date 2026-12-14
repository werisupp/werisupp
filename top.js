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
    // ===== 最初の画面: 取り消し線を引いてから、一文を出す =====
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

    // ===== 物差しの話: 職場を切り替えると、言われ方とメーターが変わる =====
    var ruler = $('#top-ruler');
    if (ruler) {
      ruler.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-tag]');
        if (!b) return;
        each(ruler.querySelectorAll('button[data-tag]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var tag = $('#top-tag');
        tag.textContent = b.dataset.tag;
        tag.classList.toggle('is-good', b.hasAttribute('data-good'));
        $('#top-needle').style.left = b.dataset.pos + '%';
      });
    }

    // ===== 変えられるもの: 前の職場 ⇔ 転職したあと（見えてから少しすると、自動で「あと」に切り替える） =====
    var ba = $('#top-ba');
    var baTouched = false;
    function showBA(k) {
      ba.classList.toggle('is-before', !k);
      ba.classList.toggle('is-after', !!k);
      each(ba.querySelectorAll('button[data-k]'), function (x) { x.setAttribute('aria-pressed', String(Number(x.dataset.k) === k)); });
      each(ba.querySelectorAll('[data-after]'), function (node) {
        if (!node.dataset.before) node.dataset.before = node.textContent;
        node.textContent = k ? node.dataset.after : node.dataset.before;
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

    // ===== 悪循環の図: 見えたら、4つの箱を順番に光らせる（2周と少しで止める） =====
    var spun = false;
    function spin() {
      if (spun || reduce) return;
      spun = true;
      var nodes = document.querySelectorAll('.top-node');
      var i = 0;
      (function tick() {
        each(nodes, function (n) { n.classList.remove('is-lit'); });
        if (i >= 9) return;
        nodes[i % nodes.length].classList.add('is-lit');
        i++;
        setTimeout(tick, 700);
      })();
    }

    // ===== 節がスクロールで見えたら、ふわっと出す。図と前後比較の動きもここで始める =====
    var loop = $('#top-loop');
    function onSeen(sec) {
      sec.classList.add('is-in');
      if (loop && sec.contains(loop)) spin();
      if (ba && sec.contains(ba) && !reduce) {
        setTimeout(function () { if (!baTouched) showBA(1); }, 1800);
      }
    }
    var secs = document.querySelectorAll('.top-rv');
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          onSeen(en.target);
        });
      }, { threshold: 0.2 });
      each(secs, function (s) { io.observe(s); });
    } else {
      each(secs, function (s) { s.classList.add('is-in'); });
    }

    // ===== スクロールに合わせて: 読書進捗の線・下の固定ボタン・今週の3つと道筋の線 =====
    var bar = $('#top-readbar');
    var cta = $('#top-cta');
    var heroImg = $('#top-hero-img');
    var lines = document.querySelectorAll('.top-line');
    function onScroll() {
      var h = root;
      var max = h.scrollHeight - h.clientHeight;
      var y = window.pageYOffset || h.scrollTop;
      if (bar) bar.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%';
      if (cta && heroImg) {
        var heroEnd = heroImg.getBoundingClientRect().bottom + y;
        cta.classList.toggle('is-shown', reduce || y > heroEnd);
      }
      var mid = window.innerHeight * 0.62;
      each(lines, function (line) {
        var items = line.querySelectorAll('ol > li');
        var last = null;
        each(items, function (li) {
          var on = reduce || li.getBoundingClientRect().top < mid;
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
