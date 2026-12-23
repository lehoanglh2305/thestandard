/* The Standard: shared micro interactions. Pairs with assets/fx.css.
   Exposes window.TSFX: toast, confetti, check, swap, pop, shake, clearInput, burst.
   Opt in with data-fx on the element: tilt, pop, reveal, skeleton-frame, gooey.
   Nothing here is needed for the page to work: if this file fails to load, pages behave as before. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function reduced() { return reduceMQ.matches || root.classList.contains("anim-paused"); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  var TICK = '<svg class="fx-tick" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="10"/><path d="M9 14.5l3.6 3.6L19.5 11"/></svg>';

  /* 17. Toast */
  var toastBox;
  function toast(msg, opt) {
    opt = opt || {};
    if (!toastBox) {
      toastBox = el("div", "fx-toasts");
      toastBox.setAttribute("role", "status"); toastBox.setAttribute("aria-live", "polite");
      document.body.appendChild(toastBox);
    }
    while (toastBox.children.length >= 3) closeToast(toastBox.firstElementChild, true);
    var ms = opt.ms || 3600;
    var t = el("div", "fx-toast");
    t.style.setProperty("--ms", ms + "ms");
    t.innerHTML = (opt.kind === "ok" ? TICK : "") + '<span class="fx-t-msg"></span>';
    t.querySelector(".fx-t-msg").textContent = msg;
    if (opt.action) {
      var a = el("button", "fx-t-act"); a.type = "button"; a.textContent = opt.action.label;
      a.addEventListener("click", function () { try { opt.action.fn(); } catch (e) {} closeToast(t); });
      t.appendChild(a);
    }
    var x = el("button", "fx-t-x", "&times;"); x.type = "button"; x.setAttribute("aria-label", "Close");
    x.addEventListener("click", function () { closeToast(t); });
    t.appendChild(x);
    toastBox.appendChild(t);
    t.__timer = setTimeout(function () { closeToast(t); }, ms);
    t.addEventListener("mouseenter", function () { clearTimeout(t.__timer); });
    t.addEventListener("mouseleave", function () { t.__timer = setTimeout(function () { closeToast(t); }, 1400); });
    return t;
  }
  function closeToast(t, now) {
    if (!t || !t.parentNode || t.__closing) return;
    t.__closing = true; clearTimeout(t.__timer);
    if (now || reduced()) { t.remove(); return; }
    t.classList.add("is-out");
    t.addEventListener("animationend", function () { t.remove(); }, { once: true });
    setTimeout(function () { t.remove(); }, 450);
  }

  /* 4. Confetti */
  var cv, cx, parts = [], raf = 0, lastC = 0;
  function ensureCanvas() {
    if (cv) return;
    cv = el("canvas", "fx-confetti"); cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv); cx = cv.getContext("2d"); sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
  }
  function sizeCanvas() {
    if (!cv) return;
    var d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = window.innerWidth * d; cv.height = window.innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0);
  }
  function palette() {
    var cs = getComputedStyle(root);
    function v(n, f) { var s = (cs.getPropertyValue(n) || "").trim(); return s || f; }
    return [v("--cobalt", "#1f5bb5"), v("--cocoa", "#4b2a22"), "#ffd23a", "#f07ccb", "#d9a08f", "#9fd63c"];
  }
  function confetti(origin, opt) {
    if (reduced()) return;
    opt = opt || {};
    var x, y;
    if (origin && origin.getBoundingClientRect) { var r = origin.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    else if (origin) { x = origin.x; y = origin.y; }
    else { x = window.innerWidth / 2; y = window.innerHeight / 3; }
    ensureCanvas();
    var n = opt.count || 36, cols = palette();
    for (var i = 0; i < n; i++) {
      var a = (Math.random() * 1.1 + 0.2) * Math.PI * -1 + (opt.spread ? 0 : 0), sp = (opt.power || 9) * (0.55 + Math.random() * 0.7);
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4,
        w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, c: cols[i % cols.length], life: 0, max: 70 + Math.random() * 40 });
    }
    if (!raf) { lastC = 0; raf = requestAnimationFrame(stepConfetti); }
  }
  /* moves by the clock, not by the frame: the same speed on 60, 90 and 120 Hz screens */
  function stepConfetti(now) {
    var k = lastC ? Math.min(3, (now - lastC) / 16.667) : 1; lastC = now;
    var fx = Math.pow(0.985, k), fy = Math.pow(0.99, k);
    cx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    parts = parts.filter(function (p) { return p.life < p.max && p.y < window.innerHeight + 30; });
    parts.forEach(function (p) {
      p.life += k; p.vy += 0.32 * k; p.vx *= fx; p.vy *= fy; p.x += p.vx * k; p.y += p.vy * k; p.r += p.vr * k;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.min(1, (p.max - p.life) / 20);
      cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
    });
    if (parts.length) { raf = requestAnimationFrame(stepConfetti); }
    else { raf = 0; if (cv) { cv.remove(); cv = null; cx = null; window.removeEventListener("resize", sizeCanvas); } }
  }

  /* 7. Success check, drawn on the right edge of an input (or any .fx-field) */
  function check(host) {
    if (!host || reduced()) return;
    var old = host.querySelector(":scope > .fx-tick"); if (old) old.remove();
    var t = el("span", "", TICK).firstChild; host.appendChild(t);
    setTimeout(function () { t.remove(); }, 1700);
  }

  /* 3. Text state swap */
  function swap(node, text) {
    if (!node) return;
    var wrap = node.querySelector(":scope > .fx-swwrap");
    var cur = wrap ? wrap.lastElementChild.textContent : node.textContent.trim();
    if (cur === text) return;
    if (reduced()) { node.textContent = text; return; }
    if (!wrap) {
      wrap = el("span", "fx-swwrap"); var s = el("span"); s.textContent = cur; wrap.appendChild(s);
      node.textContent = ""; node.appendChild(wrap);
    }
    [].forEach.call(wrap.querySelectorAll(".fx-sw-out"), function (n) { n.remove(); });
    var old = wrap.lastElementChild; old.className = "fx-sw-out";
    var nw = el("span", "fx-sw-in"); nw.textContent = text; wrap.appendChild(nw);
    setTimeout(function () { if (old.parentNode) old.remove(); nw.className = ""; }, 340);
  }

  /* 2. Number pop in */
  function pop(node) {
    if (!node || reduced() || node.__fxPop) return;
    node.__fxPop = true;
    var t = node.textContent; node.textContent = "";
    for (var i = 0; i < t.length; i++) { var s = el("span", "fx-pc"); s.style.setProperty("--i", i); s.textContent = t[i]; node.appendChild(s); }
  }

  /* 10. Shake */
  function shake(node) {
    if (!node || reduced()) return;
    node.classList.remove("fx-shake"); void node.offsetWidth; node.classList.add("fx-shake");
    node.addEventListener("animationend", function () { node.classList.remove("fx-shake"); }, { once: true });
  }

  /* 11. Clear an input with a dissolve */
  function clearInput(input) {
    if (!input || !input.value) return;
    var text = input.value, host = input.closest(".fx-field") || input.parentNode;
    if (!reduced()) {
      var cs = getComputedStyle(input), ir = input.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var d = el("span", "fx-dissolve");
      d.style.font = cs.font; d.style.color = cs.color; d.style.letterSpacing = cs.letterSpacing;
      d.style.left = (ir.left - hr.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) + "px";
      d.style.top = (ir.top - hr.top) + "px"; d.style.height = ir.height + "px"; d.style.lineHeight = ir.height + "px";
      d.style.maxWidth = (ir.width - 56) + "px";
      for (var i = 0; i < text.length; i++) { var s = el("span"); s.style.setProperty("--i", i); s.textContent = text[i]; d.appendChild(s); }
      host.appendChild(d); setTimeout(function () { d.remove(); }, 900 + text.length * 22);
    }
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  }

  /* 18. Like burst */
  function burst(btn) {
    if (!btn || reduced()) return;
    for (var i = 0; i < 7; i++) { var s = el("i", "fx-lb"); s.style.setProperty("--a", (i * 360 / 7) + "deg"); btn.appendChild(s); (function (n) { setTimeout(function () { n.remove(); }, 700); })(s); }
  }

  /* ---- Auto bindings ---- */
  function splitWords(node) {
    var tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), list = [], n, idx = 0;
    while ((n = tw.nextNode())) list.push(n);
    list.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var w = el("span", "fx-w"), i = el("span"); i.style.setProperty("--w", idx++); i.textContent = p; w.appendChild(i); frag.appendChild(w);
      });
      t.parentNode.replaceChild(frag, t);
    });
  }
  function bindReveal(node) {
    if (reduced() || node.__fxRv) return; node.__fxRv = true;
    splitWords(node); node.classList.add("fx-rv");
    var go = function () { node.classList.add("fx-go"); };
    if (!("IntersectionObserver" in window)) { go(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { go(); io.disconnect(); } }); }, { threshold: 0.2 });
    io.observe(node);
  }
  function bindTilt(node) {
    if (reduced() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || node.__fxTilt) return;
    node.__fxTilt = true; node.classList.add("fx-tilt");
    node.appendChild(el("i", "fx-glare")).setAttribute("aria-hidden", "true");
    if (node.parentElement) node.parentElement.classList.add("fx-persp");
    var max = 7;
    node.addEventListener("pointermove", function (e) {
      var r = node.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * 2 - 1, py = ((e.clientY - r.top) / r.height) * 2 - 1;
      var rx = -py * max, ry = px * max, mag = Math.sqrt(rx * rx + ry * ry) || 0.0001;
      node.style.rotate = (rx / mag).toFixed(3) + " " + (ry / mag).toFixed(3) + " 0 " + mag.toFixed(2) + "deg";
      node.style.setProperty("--mx", (e.clientX - r.left) + "px"); node.style.setProperty("--my", (e.clientY - r.top) + "px");
      node.classList.add("is-tilting");
    });
    node.addEventListener("pointerleave", function () { node.style.rotate = ""; node.classList.remove("is-tilting"); });
  }
  function bindPop(node) {
    if (node.hasAttribute("data-count") || reduced()) return;
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pop(node); io.disconnect(); } }); }, { threshold: 0.6 });
    io.observe(node);
  }
  function bindSkeleton(box) {
    var fr = box.querySelector("iframe");
    if (!fr || reduced() || box.__fxSk) return; box.__fxSk = true;
    box.classList.add("fx-skelhost");
    var vi = (root.lang || "vi").slice(0, 2) !== "en";
    var sk = el("div", "fx-skel",
      '<div class="fx-sk h"></div><div class="fx-sk s"></div><div class="fx-sk s" style="width:68%"></div>' +
      '<div class="fx-sk"></div><div class="fx-sk"></div><div class="fx-sk t"></div><div class="fx-sk"></div>' +
      '<p class="fx-shimmer" style="margin:6px 0 0;font:600 16px/1.3 var(--font-sans,Barlow,Arial,sans-serif)">' + (vi ? "Đang tải form..." : "Loading the form...") + "</p>");
    sk.setAttribute("aria-hidden", "true"); box.appendChild(sk);
    var done = function () { sk.classList.add("is-done"); setTimeout(function () { sk.remove(); }, 650); };
    fr.addEventListener("load", done, { once: true }); setTimeout(done, 20000);
  }
  function bindGooey(box) {
    var main = box.querySelector(".fx-goo-main");
    if (!main) return;
    function set(o) { box.classList.toggle("is-open", o); main.setAttribute("aria-expanded", String(o)); }
    main.addEventListener("click", function () { set(!box.classList.contains("is-open")); });
    box.addEventListener("click", function (e) { if (e.target.closest(".fx-goo-item")) set(false); });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("is-open")) { set(false); main.focus(); } });
  }
  function bindBars(btn) {
    if (btn.querySelector(".fx-bars")) return;
    btn.innerHTML = '<span class="fx-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
    btn.style.display = btn.style.display || "";
  }
  function bindIconSwap(btn) {
    var seen = !!btn.querySelector("svg");
    new MutationObserver(function () {
      var s = btn.querySelector("svg");
      if (s && seen && !reduced()) s.classList.add("fx-iconin");
      seen = true;
    }).observe(btn, { childList: true });
  }

  function init() {
    [].forEach.call(document.querySelectorAll('[data-fx~="reveal"]'), bindReveal);
    [].forEach.call(document.querySelectorAll('[data-fx~="tilt"]'), bindTilt);
    [].forEach.call(document.querySelectorAll('[data-fx~="pop"]'), bindPop);
    [].forEach.call(document.querySelectorAll('[data-fx~="skeleton-frame"]'), bindSkeleton);
    [].forEach.call(document.querySelectorAll('[data-fx~="gooey"]'), bindGooey);
    [].forEach.call(document.querySelectorAll(".tsn-toggle"), bindBars);
    [].forEach.call(document.querySelectorAll("[data-theme-btn]"), bindIconSwap);
    [].forEach.call(document.querySelectorAll(".chk input[type=checkbox], .chk2 input[type=checkbox]"), function (i) { i.classList.add("fx-check"); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  window.TSFX = { toast: toast, confetti: confetti, check: check, swap: swap, pop: pop, shake: shake, clearInput: clearInput, burst: burst, reduced: reduced };
})();
