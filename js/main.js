/* Paper theme — 交互：深浅色 / 阅读进度 / 目录 / 回到顶部 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 深浅色 ---------- */
  var toggle = document.getElementById('theme-toggle');

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- 元素引用 ---------- */
  var header = document.getElementById('site-header');
  var backtop = document.getElementById('backtop');
  var bar = document.getElementById('progress');
  var article = document.getElementById('post-body');
  var layout = document.getElementById('post-layout');
  var toc = document.getElementById('toc');
  var tocMobile = document.getElementById('toc-mobile');
  var lists = [
    document.getElementById('toc-list'),
    document.getElementById('toc-mobile-list')
  ].filter(Boolean);

  /* ---------- 标题锚点 ---------- */
  var headings = article
    ? Array.prototype.slice.call(article.querySelectorAll('h2, h3')).filter(function (h) {
        return (h.textContent || '').trim().length > 0;
      })
    : [];

  headings.forEach(function (h, i) {
    if (!h.id) h.id = 'sec-' + (i + 1);
    var a = document.createElement('a');
    a.className = 'anchor';
    a.href = '#' + h.id;
    a.textContent = '#';
    a.setAttribute('aria-hidden', 'true');
    a.tabIndex = -1;
    h.appendChild(a);
  });

  /* ---------- 目录 ---------- */
  var items = [];

  function scrollToHeading(h) {
    var top = h.getBoundingClientRect().top + window.pageYOffset - 20;
    window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + h.id);
  }

  function buildToc() {
    if (!lists.length || headings.length < 3) return false;

    lists.forEach(function (list) {
      list.textContent = '';
      headings.forEach(function (h) {
        var a = document.createElement('a');
        a.className = 'toc-item' + (h.tagName === 'H3' ? ' lv3' : '');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/#$/, '').trim();
        a.title = a.textContent;
        a.addEventListener('click', function (e) {
          e.preventDefault();
          scrollToHeading(h);
          var det = a.closest('details');
          if (det && window.innerWidth <= 1120) det.open = false;
        });
        list.appendChild(a);
      });
    });

    items = headings.map(function (h, i) {
      return lists.map(function (list) {
        return list.children[i];
      }).filter(Boolean);
    });

    if (toc) toc.hidden = false;
    if (layout) layout.classList.add('has-toc');
    return true;
  }

  function syncActive() {
    if (!items.length) return;
    var line = 120;
    var current = 0;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= line) current = i;
      else break;
    }
    items.forEach(function (group, i) {
      group.forEach(function (el) {
        el.classList.toggle('active', i === current);
      });
    });
  }

  /* ---------- 滚动行为 ---------- */
  function onScroll() {
    var y = window.pageYOffset || root.scrollTop || 0;

    if (header) header.classList.toggle('is-stuck', y > 8);
    if (backtop) backtop.classList.toggle('show', y > 600);

    if (bar) {
      if (!article) {
        bar.style.width = '0';
      } else {
        var rect = article.getBoundingClientRect();
        var total = rect.height - window.innerHeight;
        var passed = -rect.top;
        var pct = total > 0 ? (passed / total) * 100 : (passed > 0 ? 100 : 0);
        bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
      }
    }
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      syncActive();
      ticking = false;
    });
  }, { passive: true });

  window.addEventListener('resize', function () {
    if (tocMobile && window.innerWidth > 1120) tocMobile.open = false;
  });

  if (backtop) {
    backtop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 外链新窗口 ---------- */
  if (article) {
    Array.prototype.forEach.call(article.querySelectorAll('a[href^="http"]'), function (a) {
      if (a.hostname !== location.hostname) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    });
  }

  buildToc();
  onScroll();
  syncActive();
})();
