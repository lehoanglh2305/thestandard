/* The Standard: light motion layer. Pairs with assets/motion.css.
   Reveals blocks as they scroll into view, draws the lesson timelines, shows reading progress on lessons,
   animates quiz feedback, counts up roadmap numbers, plays the game card art once on touch screens and
   rolls the new colours on when the theme changes.
   Does nothing when the device asks for reduced motion or the site's motion switch (html.anim-paused) is on.
   Nothing here is needed for a page to work. */
(function () {
  "use strict";
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  if (mq.matches || root.classList.contains("anim-paused") || !("IntersectionObserver" in window)) return;
  root.classList.add("mo");

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  var isLesson = /\/ngu-phap\//.test(location.pathname);

  /* which blocks rise in, per page type; siblings in the same parent are staggered */
  var isRoad = /\/(route-map|lo-trinh-ielts)(\.html)?$/.test(location.pathname);
  var isHub = /\/learning-hub(\.html)?$/.test(location.pathname);
  var REVEAL = isLesson ? [
    "main > section > h2", "main > section > .intro", "main > section .tlc", "main > section .ex > li",
    "main > section .note", "main > section .card", "main > section table"
  ] : isRoad ? [
    ".stats > .stat", "#nextCard", ".tl .pace", ".stages > .stage", "#skills"
  ] : isHub ? [
    ".lgrid > .lcol", ".ieltsbar > a", ".level > .lvside", ".level > div > .group"
  ] : [".games > .game", ".how li"];
  var seen = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var t = en.target;
      t.classList.add("mo-v");
      if (t.classList.contains("tlc")) t.classList.add("mo-go");
      if (t.classList.contains("stat")) countUp(t.querySelector(".num"));
      io.unobserve(t);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  function above(el) { var r = el.getBoundingClientRect(); return r.top < innerHeight * 0.9 && r.bottom > 0; }
  function scan() {
    REVEAL.forEach(function (sel) {
      var byParent = new Map();
      all(sel).forEach(function (el) {
        if (seen.has(el) || el.closest("[hidden]")) return;
        seen.add(el);
        if (above(el)) { // already on screen when the page opened: leave it, so nothing flickers
          if (el.classList.contains("stat")) countUp(el.querySelector(".num"));
          return;
        }
        var p = el.parentNode, n = byParent.get(p) || 0;
        byParent.set(p, n + 1);
        el.style.setProperty("--mo-i", Math.min(n, 6));
        el.classList.add("mo-r");
        io.observe(el);
      });
    });
    if (isLesson) prepTimelines();
  }

  /* lesson timelines: measure the lines so they can draw, number the marks so they pop in order */
  function prepTimelines() {
    all(".tlc svg").forEach(function (svg) {
      if (svg.__mo) return; svg.__mo = 1;
      all(".ax, .zig", svg).forEach(function (ln) {
        try { var L = Math.ceil(ln.getTotalLength()) + 2; if (L > 2) ln.style.setProperty("--mo-len", L); } catch (e) {}
      });
      all(".dot, .xm > *", svg).forEach(function (m, i) { m.style.setProperty("--mo-i", Math.min(i, 10)); });
      var fig = svg.closest(".tlc");
      if (fig && !seen.has(fig)) { seen.add(fig); if (!above(fig)) { fig.classList.add("mo-r"); io.observe(fig); } }
    });
  }

  /* numbers count up from zero the first time they show */
  function countUp(el) {
    if (!el) return;
    var end = parseInt(el.textContent, 10);
    if (!(end > 0) || String(end) !== el.textContent.trim()) return;
    var t0 = performance.now(), dur = 700;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      if (el.__moLast !== undefined && el.textContent.trim() !== String(el.__moLast)) return; // the page changed it: stop
      var v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = String(v); el.__moLast = v;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* roadmap progress bar grows from zero */
  function growBar() {
    var f = document.getElementById("fill");
    if (!f || !f.style.width || f.style.width === "0%") return;
    var w = f.style.width;
    f.style.transition = "none"; f.style.width = "0";
    void f.offsetWidth;
    f.style.transition = "width .9s cubic-bezier(.2,0,0,1)"; f.style.width = w;
    setTimeout(function () { f.style.transition = ""; }, 1000);
  }

  /* lessons: reading progress along the top edge */
  function readingBar() {
    var bar = document.createElement("div");
    bar.className = "mo-prog"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var tick = false;
    function paint() {
      tick = false;
      var max = root.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0) + ")";
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint);
    paint();
  }

  /* lessons: feedback lines pop when right, shake when wrong; the score bumps */
  function quizFeedback() {
    var box = document.getElementById("practice");
    if (!box || !("MutationObserver" in window)) return;
    function kick(fb) { fb.classList.remove("mo-fb"); void fb.offsetWidth; fb.classList.add("mo-fb"); }
    // the page rewrites className on each answer, which drops mo-fb; our own kick always leaves it on, so no loop
    new MutationObserver(function (list) {
      var hit = new Set();
      list.forEach(function (m) {
        if (m.type === "attributes") hit.add(m.target);
        else m.addedNodes.forEach(function (n) { if (n.nodeType === 1) hit.add(n); });
      });
      hit.forEach(function (n) { if (n.classList && n.classList.contains("fb") && !n.classList.contains("mo-fb") && /\b(ok|bad)\b/.test(n.className)) kick(n); });
    }).observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    var sc = document.getElementById("scoreNum");
    var last = sc ? sc.textContent : "";
    if (sc) new MutationObserver(function () { if (sc.textContent === last) return; last = sc.textContent; sc.classList.remove("mo-bump"); void sc.offsetWidth; sc.classList.add("mo-bump"); })
      .observe(sc, { childList: true, characterData: true, subtree: true });
  }

  /* games hub on touch screens: each card's art plays once when it scrolls into view */
  function touchGames() {
    if (window.matchMedia && window.matchMedia("(hover: hover)").matches) return;
    var gio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var g = en.target; gio.unobserve(g);
        setTimeout(function () { g.classList.add("mo-play"); setTimeout(function () { g.classList.remove("mo-play"); }, 2000); }, 400);
      });
    }, { threshold: 0.6 });
    all(".games > .game").forEach(function (g) { gio.observe(g); });
  }

  /* theme button: the new colours are rolled on from the left. The button's own handler still does the work,
     we only run it inside a view transition. */
  function themeRoller() {
    if (!document.startViewTransition) return;
    var inside = false;
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("#themeBtn, [data-theme-btn]");
      if (!b || inside || !e.isTrusted || mq.matches || root.classList.contains("anim-paused")) return;
      e.preventDefault(); e.stopImmediatePropagation();
      root.classList.add("mo-theme");
      var vt = document.startViewTransition(function () { inside = true; try { b.click(); } finally { inside = false; } });
      var clear = function () { root.classList.remove("mo-theme"); };
      vt.finished.then(clear, clear);
    }, true);
  }

  /* IELTS roadmap: the month bar waits until it is on screen, then its stages roll on one after another */
  function monthBar() {
    all(".lane").forEach(function (l) {
      new IntersectionObserver(function (es, o) { if (es.some(function (x) { return x.isIntersecting; })) { l.classList.add("mo-in"); o.disconnect(); } }, { threshold: 0.6 }).observe(l);
    });
  }

  /* endless animations rest while they are off screen, so they cost nothing there.
     We watch the box around each one: a plane that flies out of its own frame must not count as gone. */
  function restOffscreen() {
    if (!document.getAnimations) return;
    var known = new Set(), byBox = new Map();
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { byBox.get(en.target).forEach(function (el) { el.classList.toggle("mo-rest", !en.isIntersecting); }); });
    }, { rootMargin: "80px" });
    function find() {
      document.getAnimations().forEach(function (a) {
        var ef = a.effect, el = ef && ef.target;
        if (!el || !ef.getTiming || ef.getTiming().iterations !== Infinity) return;
        el = el.ownerSVGElement || el; // parts of a drawing rest together
        if (known.has(el) || !el.parentElement) return;
        known.add(el);
        var box = el.parentElement, list = byBox.get(box);
        if (list) { list.push(el); rio.unobserve(box); } else byBox.set(box, [el]);
        rio.observe(box);
      });
    }
    find(); setTimeout(find, 2500);
  }

  function start() {
    scan(); themeRoller(); monthBar();
    setTimeout(restOffscreen, 300);
    if (isRoad) growBar();
    if (isLesson) { readingBar(); quizFeedback(); }
    touchGames();
    // roadmap pages fill some blocks after load
    setTimeout(scan, 700);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  // the site's motion switch: show everything at once if it is turned off later
  if ("MutationObserver" in window) new MutationObserver(function () {
    if (root.classList.contains("anim-paused")) all(".mo-r").forEach(function (el) { el.classList.add("mo-v"); el.classList.contains("tlc") && el.classList.add("mo-go"); });
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
})();
