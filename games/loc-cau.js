/* The Standard: "Luyện theo ý mình". One question filter shared by Võ Đài and Đấu Tháp (and the memory of seen questions, also used by Monopoly).
   S.topics = topics, S.subs = grammar points as "topic.point", S.forms = question forms. An empty list means "all". Questions come from cau-hoi.js. */
(function () {
  "use strict";
  var D = window.TS_CAU || { L: {}, S: {}, I: [], N: {} }, KEY = "ts_cau_seen_v1";
  var FORMS = [["v", "Chia từ trong ngoặc"], ["d", "Điền từ còn thiếu"], ["r", "Viết lại câu"], ["m", "Chọn đáp án"], ["t", "Đúng hay sai"]];
  function form(x) {
    if (x.t === "mc") return "m";
    if (x.t === "tf") return "t";
    if (x.q.indexOf("→") >= 0) return "r";
    return /___ \([a-z][a-z \/']*\)/i.test(x.q) && !/\((general|the species|as )/.test(x.q) || /\([a-z][a-z \/']*\) ___/i.test(x.q) ? "v" : "d";
  }
  /* adds the newer questions after the older ones, so the position of an older question never changes */
  function extend(P, game) {
    var map = (D.S || {})[game] || {};
    Object.keys(P).forEach(function (k) {
      var m = map[k] || "";
      P[k].forEach(function (x, i) { x.s = m.length === P[k].length ? m[i] : ""; });
      (D.N[k] || []).forEach(function (r) {
        var x = { q: r[3], tier: r[1], s: r[0] };
        if (r[2] < 0) { x.t = "tf"; x.ins = "Câu này đúng hay sai ngữ pháp?"; x.ok = r[2] === -1; if (!x.ok) x.fix = r[4]; }
        else { x.t = "gap"; x.ins = D.I[r[2]]; x.a = r.slice(4); }
        P[k].push(x);
      });
      P[k].forEach(function (x) { x.f = form(x); x.h = hash(k + x.q); });
    });
  }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function topics(P, S) { var t = (S.topics || []).filter(function (k) { return P[k]; }); return t.length ? t : Object.keys(P); }
  function subsOf(P, S, k) { return (S.subs || []).filter(function (s) { return s.indexOf(k + ".") === 0; }).map(function (s) { return s.slice(k.length + 1); }); }
  function forms(S) { return (S.forms || []).filter(function (f) { return FORMS.some(function (x) { return x[0] === f; }); }); }
  function ofTopic(P, S, k) { var u = subsOf(P, S, k); return u.length ? P[k].filter(function (x) { return u.indexOf(x.s) >= 0; }) : P[k]; }
  function base(P, S) { return [].concat.apply([], topics(P, S).map(function (k) { return ofTopic(P, S, k); })); }
  function count(P, S) { var f = forms(S), b = base(P, S); return f.length ? b.filter(function (x) { return f.indexOf(x.f) >= 0; }).length : b.length; }
  /* the questions to play with; a choice that leaves nothing falls back to every form of the same points */
  function pool(P, S) {
    var f = forms(S), b = base(P, S), r = f.length ? b.filter(function (x) { return f.indexOf(x.f) >= 0; }) : b;
    return r.length ? r : b.length ? b : [].concat.apply([], Object.keys(P).map(function (k) { return P[k]; }));
  }
  /* memory of seen questions on this device: a question comes back only after the others of the same choice */
  var seen = {}, n = 0, tm = 0;
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.s) { seen = o.s; n = o.n || 0; } } catch (e) {}
  function mark(x) { if (!x || !x.h) return; seen[x.h] = ++n; clearTimeout(tm); tm = setTimeout(keep, 400); }
  function keep() { clearTimeout(tm); try { localStorage.setItem(KEY, JSON.stringify({ n: n, s: seen })); } catch (e) {} }
  window.addEventListener("pagehide", keep);
  function order(list) { return list.map(function (x) { return [seen[x.h] || 0, Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (r) { return r[2]; }); }

  var CSS = ".lc>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:12px 16px;border:2px solid #294C7B;border-radius:14px;background:#fff;color:#1B2433}.lc>summary::-webkit-details-marker{display:none}.lc>summary b{font-size:18px;color:#1E3A60}.lc>summary b::after{content:' ▾'}.lc[open]>summary b::after{content:' ▴'}.lc>summary span{font-size:15px;color:#4a5568}.lc>summary:focus-visible{outline:3px solid #C6174D;outline-offset:2px}" +
    ".lc h4{margin:18px 0 8px;font:700 16px/1.35 Nunito,system-ui,sans-serif;color:#1B2433}.lc .lcg{margin:12px 0 6px;font-size:14px;font-weight:700;color:#5b4a52}.lc .chip{min-height:44px;text-align:left}.lc .chip i{font-style:normal;font-size:13px;opacity:.75;margin-left:6px}.lc .chip:disabled{opacity:.4;cursor:default}.lc .lcs{flex:1 0 100%;margin:2px 0 6px;padding:10px 12px;border-radius:14px;background:#EAF3FA}.lc .lcs p{margin:0 0 8px;font-size:15px;color:#1B2433}.lc .lcs .chip{font-size:15px}" +
    ".lc .lcb{position:sticky;bottom:8px;z-index:3;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:16px;padding:8px 14px;border-radius:14px;background:#1E3A60;color:#fff;font-size:16px}.lc .lcb b{margin-right:auto}.lc .lcb button{min-height:44px;border:2px solid #fff;border-radius:999px;background:transparent;color:#fff;font:700 15px Nunito,system-ui,sans-serif;padding:4px 16px;cursor:pointer}.lc .lcb button:focus-visible,.lc .chip:focus-visible{outline:3px solid #C6174D;outline-offset:2px}";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function num(x) { return String(x).replace(/\B(?=(\d{3})+$)/g, "."); }
  function chip(on, attr, text, c) { return '<button type="button" class="chip' + (on ? " sel" : "") + '" aria-pressed="' + on + '" ' + attr + (c === 0 && !on ? " disabled" : "") + ">" + esc(text) + (c == null ? "" : "<i>" + num(c) + "</i>") + "</button>"; }
  function toggle(a, v) { a = (a || []).slice(); var i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); return a; }
  /* draws the panel inside a <details>; redrawing keeps it open and keeps the keyboard focus */
  function panel(el, P, LS, S, done) {
    if (!document.getElementById("lcCss")) { var st = document.createElement("style"); st.id = "lcCss"; st.textContent = CSS; document.head.appendChild(st); }
    var sel = (S.topics || []).filter(function (k) { return P[k]; }), fs = forms(S), pts = (S.subs || []).filter(function (s) { return sel.indexOf(s.split(".")[0]) >= 0; });
    var total = count(P, S), any = sel.length || fs.length;
    function cnt(o) { return count(P, { topics: o.topics || S.topics, subs: o.subs || S.subs, forms: o.forms || S.forms }); }
    var gs = []; LS.forEach(function (t) { var g = t.g || ""; if (gs.indexOf(g) < 0) gs.push(g); });
    var h = '<summary><b>Luyện theo ý mình</b><span>' + (any ? [sel.length ? sel.length + " chủ điểm" : "", pts.length ? pts.length + " điểm nhỏ" : "", fs.length ? fs.length + " dạng câu" : ""].filter(Boolean).join(", ") + ": " + num(total) + " câu" : "Đang trộn tất cả " + num(total) + " câu") + "</span></summary>";
    h += '<h4>Dạng câu</h4><div class="chips">' + FORMS.map(function (f) { return chip(fs.indexOf(f[0]) >= 0, 'data-f="' + f[0] + '"', f[1], cnt({ forms: [f[0]] })); }).join("") + "</div><h4>Chủ điểm ngữ pháp</h4>";
    h += gs.map(function (g) {
      return (g ? '<div class="lcg">' + esc(g) + "</div>" : "") + '<div class="chips">' + LS.filter(function (t) { return (t.g || "") === g; }).map(function (t) {
        var on = sel.indexOf(t.n) >= 0, u = subsOf(P, S, t.n), b = chip(on, 'data-v="' + t.n + '"', t.title, cnt({ topics: [t.n], subs: [] }));
        if (on && (D.L[t.n] || []).length) b += '<div class="lcs"><p>Chọn điểm nhỏ, hoặc để trống để luyện cả chủ điểm:</p><div class="chips">' + D.L[t.n].map(function (s) { return chip(u.indexOf(s[0]) >= 0, 'data-s="' + t.n + "." + s[0] + '"', s[1], cnt({ topics: [t.n], subs: [t.n + "." + s[0]] })); }).join("") + "</div></div>";
        return b;
      }).join("") + "</div>";
    }).join("");
    h += '<div class="lcb" role="status"><b>' + (total ? num(total) + " câu theo lựa chọn" : "Không có câu nào hợp cả hai lựa chọn. Game sẽ dùng mọi dạng câu.") + "</b>" + (any ? '<button type="button" data-z="1">Trộn lại tất cả</button>' : "") + "</div>";
    var act = document.activeElement, key = act && el.contains(act) ? ["f", "v", "s"].map(function (k) { return act.dataset && act.dataset[k] ? "[data-" + k + '="' + act.dataset[k] + '"]' : ""; }).join("") : "";
    el.classList.add("lc"); el.innerHTML = h;
    if (key) { var again = el.querySelector(key); if (again) again.focus({ preventScroll: true }); }
    el.onclick = function (e) {
      var b = e.target.closest("button"), d = b && b.dataset; if (!b) return;
      if (d.z) { S.topics = []; S.subs = []; S.forms = []; }
      else if (d.f) S.forms = toggle(S.forms, d.f).filter(function (f) { return FORMS.some(function (x) { return x[0] === f; }); });
      else if (d.v) { S.topics = toggle(sel, d.v); S.subs = (S.subs || []).filter(function (s) { return S.topics.indexOf(s.split(".")[0]) >= 0; }); }
      else if (d.s) S.subs = toggle(S.subs, d.s);
      done();
    };
  }
  /* links: ?chude=conditionals&diem=conditionals.2&dang=v,d */
  function fromLink(P, S) {
    var q = new URLSearchParams(location.search), ch = q.get("chude"); if (!ch) { try { ch = decodeURIComponent(location.hash.slice(1)); } catch (e) {} }
    var dm = (q.get("diem") || "").split(",").filter(function (s) { var p = s.split("."); return P[p[0]] && (D.L[p[0]] || []).some(function (x) { return x[0] === p[1]; }); }), dg = forms({ forms: (q.get("dang") || "").split(",") });
    if (ch === "tatca") { S.topics = []; S.subs = []; S.forms = []; return true; }
    var t = (ch || "").split(",").filter(function (x) { return P[x]; }); dm.forEach(function (s) { var k = s.split(".")[0]; if (t.indexOf(k) < 0) t.push(k); });
    if (!t.length && !dg.length) return false;
    S.topics = t; S.subs = dm; S.forms = dg; return true;
  }
  function toLink(S) { var r = ""; if ((S.topics || []).length) r += "&chude=" + S.topics.join(","); if ((S.subs || []).length) r += "&diem=" + S.subs.join(","); if ((S.forms || []).length) r += "&dang=" + S.forms.join(","); return r; }
  function isNew(x) { return !seen[x.h]; }
  window.LocCau = { isNew: isNew, extend: extend, pool: pool, base: base, forms: forms, count: count, order: order, mark: mark, panel: panel, fromLink: fromLink, toLink: toLink, form: form };
})();
