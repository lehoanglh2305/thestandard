/* The Standard: shared student menu: A1 to C2 route, IELTS roadmap, and Self study (grammar, IELTS Writing, Vocab Flashcards, 12 tense shelf, games).
   Fills the page's own menu list (.tsn-links or #navList), the phone panel (#tsnPanel)
   and, on phones, a tab bar fixed to the bottom of the screen.
   Labels follow <html lang>, so it works with each page's own language switch. */
(function (root) {
  "use strict";

  var GROUPS = [
    { id: "a1c2", vi: "Lộ trình A1 đến C2", en: "A1 to C2 route", tvi: "A1 đến C2", ten: "A1 to C2", icon: "route", href: "route-map.html" },
    { id: "ielts", vi: "Lộ trình IELTS", en: "IELTS roadmap", tvi: "IELTS", ten: "IELTS", icon: "target", href: "lo-trinh-ielts.html" },
    { id: "self", vi: "Tự học", en: "Self study", icon: "practice", items: [
      { href: "learning-hub.html", vi: "Tự học ngữ pháp", en: "Grammar self study",
        dvi: "Cấu trúc câu và 12 thì, có bài kiểm tra", den: "Sentence structure and the 12 tenses, with quizzes" },
      { href: "writing.html", vi: "IELTS Writing", en: "IELTS Writing",
        dvi: "Từ vựng, câu và bài mẫu Task 1, Task 2", den: "Vocabulary, sentences, Task 1 and Task 2 models" },
      { href: "vocab-flashcards.html", vi: "Vocab Flashcards", en: "Vocab Flashcards",
        dvi: "Thẻ từ, chính tả và gõ nhanh", den: "Flashcards, spelling and speed typing" },
      { href: "ke-12-thi.html", vi: "Kệ 12 thì", en: "12 tense shelf",
        dvi: "Lướt 12 thì như kệ băng, mở từng bài học", den: "Browse the 12 tenses like a tape shelf" },
      { href: "games/index.html", vi: "Trò chơi ngữ pháp", en: "Grammar games",
        dvi: "Đấu Tháp và Võ Đài, đấu với máy hoặc online", den: "Tower Battle and Arena, against the computer or online" }
    ] }
  ];
  var HOME = { href: "./", vi: "Trang chủ", en: "Home" };
  var ICON = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    practice: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
    games: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".6"/><circle cx="17.5" cy="13.5" r=".6"/>',
    down: '<path d="m6 9 6 6 6-6"/>'
  };

  var BASE = "";
  function u(href) { return BASE + href; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function t(o, lang) { return lang === "en" ? o.en : o.vi; }
  function tab(o, lang) { return lang === "en" ? (o.ten || o.en) : (o.tvi || o.vi); }
  function svg(name, cls) { return '<svg class="' + (cls || "tn-ico") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + "</svg>"; }
  function groupOf(page) {
    for (var i = 0; i < GROUPS.length; i++) {
      var g = GROUPS[i];
      if (g.href === page) return g.id;
      if (g.items) for (var j = 0; j < g.items.length; j++) if (g.items[j].href === page) return g.id;
    }
    return "";
  }
  function cur(href, page) { return href === page ? ' aria-current="page"' : ""; }
  function item(it, page, lang) {
    return '<a class="tn-item" href="' + u(it.href) + '"' + cur(it.href, page) + '><span class="tn-name">' + esc(t(it, lang)) +
      '</span><span class="tn-desc">' + esc(lang === "en" ? it.den : it.dvi) + "</span></a>";
  }

  /* Desktop list items; on Route map and Self study the same list is also the phone dropdown. */
  function bar(page, lang) {
    var active = groupOf(page), h = '<li class="tn-home"><a class="tn-top" href="' + u(HOME.href) + '">' + esc(t(HOME, lang)) + "</a></li>";
    GROUPS.forEach(function (g) {
      var on = g.id === active ? " is-active" : "";
      if (g.items) {
        h += '<li class="tn-g' + on + '"><button type="button" class="tn-top" aria-expanded="false" aria-controls="tn-dd-' + g.id + '">' +
          '<span>' + esc(t(g, lang)) + "</span>" + svg("down", "tn-caret") + "</button>" +
          '<div class="tn-dd" id="tn-dd-' + g.id + '" data-label="' + esc(t(g, lang)) + '">' +
          g.items.map(function (it) { return item(it, page, lang); }).join("") + "</div></li>";
      } else {
        h += '<li class="tn-g tn-solo' + on + '"><a class="tn-top" href="' + u(g.href) + '"' + cur(g.href, page) + ">" + esc(t(g, lang)) + "</a></li>";
      }
    });
    return h;
  }
  /* Phone panel on the shared header pages. */
  function panel(page, lang) {
    var h = '<a class="tn-plink" href="' + u(HOME.href) + '">' + esc(t(HOME, lang)) + "</a>";
    GROUPS.forEach(function (g) {
      if (g.items) h += '<div class="tn-psec"><p class="tn-ph">' + esc(t(g, lang)) + "</p>" + g.items.map(function (it) { return item(it, page, lang); }).join("") + "</div>";
      else h += '<a class="tn-plink" href="' + u(g.href) + '"' + cur(g.href, page) + ">" + esc(t(g, lang)) + "</a>";
    });
    return h;
  }
  function tabs(page, lang) {
    var active = groupOf(page), h = '<a class="tn-tab" href="' + u(HOME.href) + '">' + svg("home") + "<span>" + esc(t(HOME, lang)) + "</span></a>";
    GROUPS.forEach(function (g) {
      var on = g.id === active ? " is-active" : "";
      if (g.items) h += '<button type="button" class="tn-tab' + on + '" data-sheet="' + g.id + '" aria-expanded="false" aria-controls="tn-sheet">' + svg(g.icon) + "<span>" + esc(tab(g, lang)) + "</span></button>";
      else h += '<a class="tn-tab' + on + '" href="' + u(g.href) + '"' + cur(g.href, page) + ">" + svg(g.icon) + "<span>" + esc(tab(g, lang)) + "</span></a>";
    });
    return h;
  }

  var API = { GROUPS: GROUPS, bar: bar, panel: panel, tabs: tabs, groupOf: groupOf, setBase: function (b) { BASE = b || ""; } };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }

  /* ---------- in the browser ---------- */
  var doc = root.document;
  var parts = location.pathname.split("/"), page = parts.pop() || "index.html";
  if (parts[parts.length - 1] === "games") { BASE = "../"; page = "games/" + page; }
  else if (page === "index.html") page = "./";
  function lang() { return (doc.documentElement.lang || "vi").slice(0, 2) === "en" ? "en" : "vi"; }

  var list = doc.querySelector("ul.tn-bar"), pnl = doc.getElementById("tsnPanel"), tabbar, sheet;
  var reduced = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function closeAll(except) {
    if (!list) return;
    [].forEach.call(list.querySelectorAll(".tn-g > .tn-top[aria-expanded]"), function (b) {
      if (b !== except) b.setAttribute("aria-expanded", "false");
    });
  }
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    [].forEach.call(tabbar.querySelectorAll("[data-sheet]"), function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  function openSheet(id, btn) {
    var g = GROUPS.filter(function (x) { return x.id === id; })[0], l = lang();
    var open = !sheet.hidden && btn.getAttribute("aria-expanded") === "true";
    closeSheet();
    if (open) return;
    sheet.innerHTML = '<p class="tn-sh">' + esc(t(g, l)) + "</p>" + g.items.map(function (it) { return item(it, page, l); }).join("");
    sheet.hidden = false;
    btn.setAttribute("aria-expanded", "true");
  }

  function render() {
    var l = lang();
    if (list) { list.innerHTML = bar(page, l); }
    if (pnl) { pnl.innerHTML = panel(page, l); }
    if (tabbar) { tabbar.innerHTML = tabs(page, l); tabbar.setAttribute("aria-label", l === "en" ? "Study menu" : "Menu học tập"); closeSheet(); }
  }

  function init() {
    if (!list) return;
    /* phone tab bar */
    tabbar = doc.createElement("nav");
    tabbar.className = "tn-tabbar";
    tabbar.setAttribute("data-keep", "1");
    sheet = doc.createElement("div");
    sheet.className = "tn-sheet";
    sheet.id = "tn-sheet";
    sheet.hidden = true;
    sheet.setAttribute("data-keep", "1");
    doc.body.appendChild(sheet);
    doc.body.appendChild(tabbar);
    doc.documentElement.classList.add("tn-has-tabbar");
    render();

    list.addEventListener("click", function (e) {
      var b = e.target.closest(".tn-g > button.tn-top");
      if (!b) return;
      var open = b.getAttribute("aria-expanded") === "true";
      closeAll(b);
      b.setAttribute("aria-expanded", String(!open));
    });
    tabbar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-sheet]");
      if (b) openSheet(b.getAttribute("data-sheet"), b);
    });
    doc.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.isConnected) return;
      if (!e.target.closest(".tn-g")) closeAll();
      if (!e.target.closest(".tn-sheet") && !e.target.closest(".tn-tabbar")) closeSheet();
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var b = list.querySelector('.tn-g > .tn-top[aria-expanded="true"]');
      if (b) { closeAll(); b.focus(); }
      if (sheet && !sheet.hidden) { var tb = tabbar.querySelector('[aria-expanded="true"]'); closeSheet(); if (tb) tb.focus(); }
    });

    /* hide the tab bar while scrolling down, show it again on the way up */
    var lastY = root.scrollY, ticking = false;
    root.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      root.requestAnimationFrame(function () {
        var y = root.scrollY, d = y - lastY;
        if (Math.abs(d) > 8) {
          var hide = d > 0 && y > 120 && sheet.hidden;
          tabbar.classList.toggle("is-hidden", hide && !reduced);
          lastY = y;
        }
        ticking = false;
      });
    }, { passive: true });

    /* follow the page's own language switch */
    new MutationObserver(render).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})(typeof window !== "undefined" ? window : this);
