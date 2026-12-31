/* The Standard: everyday helpers shared by the site.
   1. Search: one box that finds every lesson, tool and game (Ctrl K or /). The list is assets/search-index.js.
   2. Continue: remembers the last lesson, tool or game on this device.
   3. Text size: small, normal or large text on the lesson pages.
   4. Daily goal: counts answered questions and days in a row. A page reports an answer with TSQ.ans().
   Everything stays in this browser (key ts_qol); nothing is sent anywhere. Games load the file for 2 and 4 only. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, KEY = 'ts_qol', GOALS = [5, 10, 20, 30];
  var SRC = doc.currentScript.src, SITE = new URL('../', SRC).href;
  var path = location.href.split(/[?#]/)[0].replace(SITE, '').replace(/^$/, 'index.html').replace(/\/$/, '/index.html');
  var isGame = /^games\/(?!index)/.test(path), isLesson = /^ngu-phap\//.test(path), isHome = path === 'index.html';

  /* ---------- saved data ---------- */
  function read() {
    var d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    if (GOALS.indexOf(d.goal) < 0) d.goal = 10;
    if (['s', 'm', 'l'].indexOf(d.size) < 0) d.size = 'm';
    if (typeof d.day !== 'string') d.day = '';
    ['n', 'streak'].forEach(function (k) { if (!(d[k] >= 0)) d[k] = 0; });
    if (typeof d.met !== 'string') d.met = '';
    if (!d.last || typeof d.last.p !== 'string' || typeof d.last.t !== 'string' || !/^[\w\-\/.]+\.html(#[\w\-]*)?$/.test(d.last.p)) d.last = null;
    return d;
  }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function key(back) { var t = new Date(); t.setDate(t.getDate() - (back || 0)); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function today(d) { return d.day === key() ? d.n : 0; }
  function streak(d) { return d.met === key() || d.met === key(1) ? d.streak : 0; }

  /* ---------- words ---------- */
  var en = function () { return (root.lang || 'vi').slice(0, 2) === 'en'; };
  var W = {
    find: ['Tìm kiếm', 'Search'], ph: ['Tìm bài học, công cụ, trò chơi', 'Find a lesson, tool or game'], close: ['Đóng', 'Close'],
    cont: ['Học tiếp', 'Continue'], goal: ['Mục tiêu hôm nay', 'Today\'s goal'], q: ['câu', 'questions'],
    left: ['Còn {n} câu nữa là đủ hôm nay.', '{n} more to reach today\'s goal.'], met: ['Đã đủ mục tiêu hôm nay.', 'Today\'s goal is done.'],
    streak: ['{n} ngày liên tiếp', '{n} days in a row'], streak1: ['1 ngày liên tiếp', '1 day in a row'], set: ['Số câu mỗi ngày', 'Questions a day'], per: ['Tiến độ lưu trên máy này.', 'Progress is saved on this device.'],
    none: ['Không tìm thấy. Thử từ khác, ví dụ: câu điều kiện, passive, giới từ.', 'Nothing found. Try another word, for example: conditionals, passive, prepositions.'],
    fail: ['Chưa tải được danh sách. Kiểm tra mạng rồi thử lại.', 'The list did not load. Check your connection and try again.'],
    count: ['{n} kết quả', '{n} results'], count1: ['1 kết quả', '1 result'], size: ['Cỡ chữ', 'Text size'], s: ['Nhỏ', 'Small'], m: ['Vừa', 'Normal'], l: ['Lớn', 'Large'],
    popular: ['Mở nhanh', 'Quick links'], doneT: ['Đủ {n} câu hôm nay!', '{n} questions done today!']
  };
  function w(k, n) { return W[k][en() ? 1 : 0].replace('{n}', n); }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function icon(d) { var s = el('span', 'tq-i'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 24 24">' + d + '</svg>'; return s; }
  var I = { find: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>' };

  /* ---------- 4. daily goal ---------- */
  function ans() {
    var d = read(), k = key();
    if (d.day !== k) { d.day = k; d.n = 0; }
    d.n++;
    var hit = d.n >= d.goal && d.met !== k;
    if (hit) { d.streak = streak(d) + 1; d.met = k; }
    write(d); paint();
    if (hit && !isGame) toast(d);
  }
  window.TSQ = { ans: ans };

  function toast(d) {
    var show = function () {
      var t = el('div', 'tq-toast'), x = el('button', 'tq-x');
      t.setAttribute('role', 'status'); x.type = 'button'; x.setAttribute('aria-label', w('close')); x.append(icon(I.x));
      if (window.Owls && Owls.done) { var o = Owls.done(1, w('doneT', d.n)); o.removeAttribute('role'); t.append(o); } else t.append(el('p', '', w('doneT', d.n)));
      t.append(el('p', 'tq-tst', d.streak === 1 ? w('streak1') : w('streak', d.streak)), x);
      x.onclick = function () { t.remove(); };
      doc.body.append(t); setTimeout(function () { t.remove(); }, 9000);
    };
    if (window.Owls) return show();
    var s = el('script'); s.src = SITE + 'assets/owls.js?v=20261227a'; s.onload = s.onerror = show; doc.head.append(s);
  }

  /* ---------- 2. the last place ---------- */
  var NAMES = {
    'sentence-grower.html': ['Xây dựng câu', 'Sentence builder'], 'vocab-flashcards.html': ['Vocab Flashcards', 'Vocab Flashcards'], 'writing.html': ['IELTS Writing', 'IELTS Writing'],
    'lo-trinh-ielts.html': ['Lộ trình IELTS', 'IELTS roadmap'], 'task1-tai-che-lon-nhom.html': ['Task 1: tái chế lon nhôm', 'Task 1: recycling cans'],
    'games/dau-thap.html': ['Đấu Tháp Ngữ Pháp', 'Grammar Tower Battle'], 'games/vo-dai.html': ['Võ Đài Ngữ Pháp', 'Grammar Arena'], 'games/mua-chu.html': ['Words Fall', 'Words Fall'],
    'games/ty-phu.html': ['Monopoly', 'Monopoly'], 'games/mo-hom-speaking.html': ['Mở hòm Speaking', 'Speaking chests']
  };
  function remember() {
    var p = path, t = NAMES[path];
    if (isLesson) {
      t = [doc.title.split(' · ')[0], ''];
      var sm = doc.querySelector('h1 small'); if (sm) t[1] = sm.textContent.trim();
      [].forEach.call(doc.querySelectorAll('#toc a[href^="#"]'), function (a) {
        var s = doc.getElementById(a.getAttribute('href').slice(1));
        if (s && s.getBoundingClientRect().top < innerHeight * .4) p = path + '#' + s.id;
      });
    } else if (/^(sentence-grower|vocab-flashcards)/.test(path) && /^#[\w-]+$/.test(location.hash)) p = path + location.hash;
    if (!t) return;
    var d = read(); d.last = { p: p, t: t[0], e: t[1] || t[0] }; write(d);
  }
  if (NAMES[path] || isLesson) {
    addEventListener('pagehide', remember);
    doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') remember(); });
  }

  if (isGame) { doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', remember) : remember(); return; }

  /* ---------- 3. text size on lessons ---------- */
  function applySize() { if (isLesson) root.setAttribute('data-tq-size', read().size); }
  applySize();
  function sizer() {
    var b = el('button', 'tq-open tq-aa', 'Aa'), NEXT = { m: 'l', l: 's', s: 'm' }; b.type = 'button';
    var name = function () { var t = w('size') + ': ' + w(read().size); b.setAttribute('aria-label', t); b.title = t; }; name();
    b.onclick = function () {
      /* keep the same paragraph under the reader's eyes */
      var at = [].filter.call(doc.querySelectorAll('main h1,main h2,main h3,main p,main tr,main li'), function (n) { return n.getBoundingClientRect().bottom > 140; })[0], y = at && at.getBoundingClientRect().top;
      var d = read(); d.size = NEXT[d.size]; write(d); applySize(); name();
      if (at && scrollY > 0) scrollBy({ top: at.getBoundingClientRect().top - y, behavior: 'instant' });
    };
    return b;
  }

  /* ---------- the strip under the header: continue and daily goal ---------- */
  var strip, dlg, input, list, info, extra, opener;
  function contLink(cls) {
    var d = read(); if (!d.last || d.last.p.split('#')[0] === path) return null;
    var a = el('a', cls); a.href = SITE + d.last.p;
    var s = el('span'); s.append(el('small', '', w('cont')), el('b', '', en() ? d.last.e || d.last.t : d.last.t)); a.append(s, icon(I.go)); return a;
  }
  function goalBox() {
    var d = read(), n = today(d), st = streak(d), ok = d.met === key(), b = el('div', 'tq-goal' + (ok ? ' is-met' : '')), r = el('span', 'tq-ring'), t = el('span', 'tq-gt');
    r.style.setProperty('--p', Math.min(1, ok ? 1 : n / d.goal)); r.setAttribute('aria-hidden', 'true'); r.append(el('i', '', ok ? '✓' : String(n)));
    t.append(el('b', '', w('goal') + ': ' + n + '/' + d.goal + ' ' + w('q')), el('small', '', ok ? w('met') : w('left', Math.max(1, d.goal - n))));
    b.append(r, t); if (st) { var c = el('span', 'tq-st', String(st)); c.append(el('small', '', en() ? (st === 1 ? 'day' : 'days') : 'ngày')); c.title = st === 1 ? w('streak1') : w('streak', st); b.append(c); } return b;
  }
  function paint() {
    if (strip) {
      var c = contLink('tq-cont'); strip.replaceChildren();
      if (c) strip.append(c);
      if (!isHome || c || read().n) strip.append(goalBox());
      strip.hidden = !strip.children.length; strip.classList.toggle('tq-2', !!c);
    }
    if (dlg && dlg.open && !input.value.trim()) home();
    var fb = doc.querySelector('.tq-open:not(.tq-aa)'); if (fb) { fb.setAttribute('aria-label', w('find')); fb.title = w('find') + ' (Ctrl K)'; }
  }

  /* ---------- 1. search ---------- */
  function fold(s) { return s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  var IDX = null, loading = null;
  function load() {
    if (IDX) return Promise.resolve();
    return loading = loading || new Promise(function (ok, no) {
      var s = el('script'); s.src = SITE + 'assets/search-index.js?v=20261231b';
      s.onload = function () {
        IDX = window.TS_SEARCH.map(function (x) { return { g: x[0], vi: x[1], en: x[2], href: x[3], a: fold(x[1]), b: fold(x[2]), all: ' ' + fold(x[1] + ' ' + x[2] + ' ' + (x[4] || '')) }; }); ok();
      };
      s.onerror = function () { loading = null; s.remove(); no(); }; doc.head.append(s);
    });
  }
  function search(q) {
    var f = fold(q), ws = f.split(' '); if (!f) return [];
    return IDX.map(function (x, i) {
      if (!ws.every(function (t) { return x.all.indexOf(' ' + t) >= 0; })) return null;
      var s = x.a === f || x.b === f ? 0 : x.a.indexOf(f) === 0 || x.b.indexOf(f) === 0 ? 1 : (' ' + x.a + ' ' + x.b).indexOf(' ' + f) >= 0 ? 2 : x.all.indexOf(' ' + f) >= 0 ? 3 : 4;
      return { x: x, s: s * 1000 + i };
    }).filter(Boolean).sort(function (a, b) { return a.s - b.s; }).map(function (r) { return r.x; });
  }
  function row(x) {
    var G = window.TS_SEARCH_GROUPS[x.g], a = el('a', 'tq-row'), s = el('span'); a.href = SITE + x.href;
    s.append(el('b', '', en() ? x.en : x.vi)); var o = en() ? x.vi : x.en; if (o !== (en() ? x.en : x.vi)) s.append(el('small', '', o));
    a.append(s, el('em', '', G[en() ? 1 : 0])); a.onclick = function () { dlg.close(); }; return a;
  }
  function home() {
    var c = contLink('tq-row tq-row-c'); list.replaceChildren(); info.textContent = ''; if (c) list.append(c);
    if (IDX) { list.append(el('p', 'tq-h', w('popular'))); IDX.filter(function (x) { return x.g === 'tool' || x.g === 'game'; }).slice(0, 9).forEach(function (x) { list.append(row(x)); }); }
    extra.hidden = false; extra.replaceChildren(goalBox());
    var p = el('div', 'tq-set'), g = el('div', 'tq-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', w('set'));
    GOALS.forEach(function (n) {
      var b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', String(read().goal === n));
      b.onclick = function () {
        var d = read(); d.goal = n;
        if (d.day === key() && d.n >= n && d.met !== key()) { d.streak = streak(d) + 1; d.met = key(); }
        write(d); paint(); var f = dlg.querySelector('.tq-set [aria-pressed="true"]'); if (f) f.focus();
      };
      g.append(b);
    });
    p.append(el('span', '', w('set')), g); extra.append(p, el('small', 'tq-per', w('per')));
  }
  function draw() {
    var q = input.value.trim(); if (!q) return home();
    extra.hidden = true; if (!IDX) return;
    var r = search(q); list.replaceChildren(); info.textContent = r.length ? r.length === 1 ? w('count1') : w('count', r.length) : w('none');
    r.slice(0, 30).forEach(function (x) { list.append(row(x)); });
  }
  function build() {
    dlg = el('dialog', 'tq-dlg'); var bar = el('div', 'tq-bar'), x = el('button', 'tq-x');
    input = el('input'); input.type = 'search'; input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('enterkeyhint', 'search');
    x.type = 'button'; x.append(icon(I.x)); x.onclick = function () { dlg.close(); }; bar.append(icon(I.find), input, x);
    info = el('p', 'tq-info'); info.setAttribute('role', 'status'); list = el('div', 'tq-list'); extra = el('div', 'tq-extra');
    var sc = el('div', 'tq-sc'); sc.append(info, list, extra); dlg.append(bar, sc); doc.body.append(dlg);
    input.oninput = draw;
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { root.classList.remove('tq-lock'); if (opener && opener.isConnected) opener.focus(); });
    dlg.addEventListener('keydown', function (e) {
      e.stopPropagation(); /* the page's own shortcuts stay quiet while the box is open */
      if (e.key === 'Enter' && e.target === input && !e.isComposing) { var f = input.value.trim() && list.querySelector('a'); if (f) { e.preventDefault(); f.click(); } return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var rows = [].slice.call(list.querySelectorAll('a')), i = rows.indexOf(doc.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
      e.preventDefault(); if (i < 0) input.focus(); else if (rows[i]) rows[i].focus();
    });
  }
  function open() {
    if (!dlg) build(); if (dlg.open) return;
    opener = doc.activeElement; input.value = ''; input.placeholder = w('ph'); input.setAttribute('aria-label', w('ph')); dlg.setAttribute('aria-label', w('find')); dlg.querySelector('.tq-x').setAttribute('aria-label', w('close'));
    root.classList.add('tq-lock'); dlg.showModal(); home(); input.focus();
    load().then(function () { draw(); }, function () { info.textContent = w('fail'); });
  }

  function init() {
    var b = el('button', 'tq-open'); b.type = 'button'; b.append(icon(I.find)); b.onclick = open;
    var th = doc.querySelector('.themeb, #themeBtn'), nav = doc.querySelector('.nav-row .lang-switch'), hd = doc.querySelector('.top-in,.brand');
    if (th) th.before(b); else if (nav) nav.before(b); else if (hd) hd.append(b); else return;
    if (isLesson && th) th.before(sizer());
    strip = doc.querySelector('.tq-strip');
    paint();
    doc.addEventListener('keydown', function (e) {
      var t = e.target, typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) { if (doc.querySelector('dialog[open]:not(.tq-dlg)')) return; e.preventDefault(); open(); }
    });
    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['lang'] });
    addEventListener('pageshow', function (e) { if (e.persisted) paint(); });
    addEventListener('storage', function (e) { if (e.key === KEY) { applySize(); paint(); } });
  }
  doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', init) : init();
})();
