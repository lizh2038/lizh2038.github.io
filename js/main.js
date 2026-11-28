/* Paper theme — 交互：深色切换 / 阅读进度 / 目录高亮 */
(function () {
  'use strict';

  /* ---------- 深浅色 ---------- */
  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');
  var meta = document.querySelector('meta[name="theme-color"]:not([media])');

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0e0e10' : '#ffffff');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- 阅读进度 ---------- */
  var bar = document.getElementById('progress');
  var body = document.getElementById('post-body');

  function onScroll() {
    if (!bar) return;
    if (!body) { bar.style.width = '0'; return; }
    var rect = body.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var passed = -rect.top;
    var pct = total > 0 ? (passed / total) * 100 : (passed > 0 ? 100 : 0);
    bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
  }

  /* ---------- 目录 ---------- */
  var toc = document.getElementById('toc');
  var tocList = document.getElementById('toc-list');
  var layout = document.getElementById('post-layout');
  var headings = [];

  if (body && toc && tocList) {
    headings = Array.prototype.slice
      .call(body.querySelectorAll('h2, h3'))
      .filter(function (h) { return (h.textContent || '').trim().length > 0; });

    if (headings.length >= 3) {
      headings.forEach(function (h, i) {
        if (!h.id) {
          h.id = 'sec-' + (i + 1);
        }
        var a = document.createElement('a');
        a.className = 'toc-item' + (h.tagName === 'H3' ? ' lv3' : '');
        a.href = '#' + h.id;
        a.textContent = h.textContent.trim();
        a.title = a.textContent;
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var top = h.getBoundingClientRect().top + window.pageYOffset - 20;
          window.scrollTo({ top: top, behavior: 'smooth' });
          history.replaceState(null, '', '#' + h.id);
        });
        tocList.appendChild(a);
      });

      toc.hidden = false;
      if (layout) layout.classList.add('has-toc');
    }
  }

  var items = tocList ? Array.prototype.slice.call(tocList.querySelectorAll('.toc-item')) : [];

  function syncActive() {
    if (!items.length) return;
    var line = 120;
    var current = 0;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= line) current = i;
      else break;
    }
    items.forEach(function (el, i) {
      el.classList.toggle('active', i === current);
    });
    var active = items[current];
    if (active) {
      var box = tocList.getBoundingClientRect();
      var r = active.getBoundingClientRect();
      if (r.top < box.top || r.bottom > box.bottom) {
        tocList.scrollTop += r.top - box.top - box.height / 2;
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

  /* ---------- 外链新窗口 ---------- */
  if (body) {
    Array.prototype.forEach.call(body.querySelectorAll('a[href^="http"]'), function (a) {
      if (a.hostname !== location.hostname) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    });
  }

  onScroll();
  syncActive();
})();
