/* The Standard: one set of animated emotes for every game. Chiioo and Hachimi, the website's pixel owls, act out twelve short
   English lines: six friendly ones and six teasing ones. Every frame is painted cell by cell on a small canvas, so there is no picture to load.
   The first six keep the numbers Đấu Tháp has always sent over the network; new ones only go at the end.

   The owl is Chiioo (orange) or Hachimi (pink, with a bow): each player picks one and the ring keeps the team's colour.
   A code is the emote's number, plus 100 when Hachimi sends it: has(code), base(code) and who(code) read it.

   const E = TSEmote.mount({ btn, layer, send(i), muted(), setMuted(on), sound(), title() });
   E.show(i, { key, c, name, x, y, size })   E.close()   E.reset()   TSEmote.node(i, { loop, size, c }) */
(() => {
const O = '#1B2433', GAP = 3000, DUR = 3000;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* ---------- the two owls, cell for cell the ones on the website (assets/owls.js); eyes, beak and wings are added per frame ---------- */
const BODIES = [
  '....XX............XX..../....XX............XX..../....VZZ..........VZZ..../....VXZZ........VXZZ..../....VXXXVVVVVVVVXXZZ..../....VXXXXXXXXXXXXXZZ..../...VXXXXXXXXXXXXXXXZZ.../..VXXXDDDDXXXXDDDDXXZZ../..VXXDDDDDDXXDDDDDDXZZ../..VXXDDDDDDXXDDDDDDXZZ../..VXXDDDDDDXXDDDDDDXZZ../..VXXDDDDDDXXDDDDDDXZZ../..VPPXDDDDXXXXDDDDXPPZ../..VXXXXXXXXXXXXXXXXXZZ../.VXXXXXXXXAAAAXXXXXXXZZ./VXXXXXXXXXXAAXXXXXXXXXZZ/..XXXXXXXBBBBBBXXXXXXX../..XXXXXXBTBBBBTBXXXXXX../..ZXXXXXBBBTTBBBXXXXZZ../...ZZZXXZBTBBTBZXXZZZ.../......AA........AA....../......AA........AA......',
  '....XX...H.....H..XX..../....XX...HHH.HHH..XX..../....VZZ..HHHCHHH.VZZ..../....VXZZ.HHH.HHHVXZZ..../....VXXXVHXXVXXHXXZZ..../....VXXXXXXXXXXXXXZZ..../...VXXXXXXXXXXXXXXXZZ.../..VXQXDDDDXXXXDDDDXQZZ../..VXXQDDDDDXXDDDDDQXZZ../..VXQDDDDDDXXDDDDDDQZZ../..VXXDDDDDDXXDDDDDDXZZ../..VXXDDDDDDXXDDDDDDXZZ../..VPPPDDDDXXXXDDDDPPPZ../..VPPXXXXXXXXXXXXXXPPZ../.VXXXXXXXXAAAAXXXXXXXZZ./VXXXXXXXXXXAAXXXXXXXXXZZ/..XXXXXXXBBBBBBXXXXXXX../..XXXXXXBTBBBBTBXXXXXX../..ZXXXXXBBBTTBBBXXXXZZ../...ZZZXXZBTBBTBZXXZZZ.../......AA........AA....../......AA........AA......'
];
const OWLS = [
  { n: 'Chiioo', X: '#d97757', V: '#e19279', Z: '#bd684c', D: '#e4967c', B: '#ebab97', T: '#e18e74', A: '#e8a55a', P: '#f7a3a5', K: '#14203a', w: '#c6613f', w2: '#a94f31', bub: '#f5f2ea', edge: '#14203a' },
  { n: 'Hachimi', X: '#f4a3c0', V: '#f6b5cd', Z: '#d48ea7', D: '#fac2d5', B: '#fcd1df', T: '#f8b8ce', A: '#ffb58a', P: '#ff6f9e', K: '#3e1d3b', Q: '#3e1d3b', H: '#ff6f9e', C: '#e2437a', w: '#e27fa3', w2: '#c4618a', bub: '#feeef3', edge: '#e27fa3' }
], WK = 'ts_cu';
const has = v => Number.isInteger(v) && !!LIST[v % 100] && v >= 0 && v < 200, base = v => v % 100, who = v => v >= 100 ? 1 : 0;
let mine_ = null;
const owl = v => { if (v != null) { mine_ = v ? 1 : 0; try { localStorage.setItem(WK, mine_); } catch (e) {} } else if (mine_ == null) { try { mine_ = localStorage.getItem(WK) === '1' ? 1 : 0; } catch (e) { mine_ = 0; } } return mine_; };

/* ---------- the pixel painter: a picture is N by N cells ---------- */
const N = 38, OX = 7, OY = 13, WH = '#fffaf0', RED = '#e23b2e', GOLD = '#ffc928', SKY = '#6cc6ee';
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* body with a one cell cream edge, so the owl stands out on any game; red is the angry one */
const cache = {};
function body(w, red) {
  const k = w + (red ? 'r' : ''); if (cache[k]) return cache[k];
  const c = sheet(26, 24), g = c.getContext('2d'), rows = BODIES[w].split('/'), hot = { X: '#e2402f', V: '#f2604a', Z: '#b92a20', D: '#f0705a', B: '#f79a80', T: '#e2402f' };
  const each = f => rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== '.' && f(x + 1, y + 1, ch)));
  g.fillStyle = WH; each((x, y) => { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); });
  each((x, y, ch) => { g.fillStyle = red && hot[ch] || OWLS[w][ch]; g.fillRect(x, y, 1, 1); });
  return cache[k] = c;
}
let g = null, W = null;   // the picture being drawn and its owl's colours
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
/* small sprites: O dark, W white, S white in shadow, R red, Y yellow, G green, g dark green, B blue, M dark mouth, P pink, C and c the wing */
const INK = { O: '#1b2433', W: '#ffffff', S: '#d5dced', R: RED, Y: GOLD, y: '#e8952e', G: '#4fb06a', g: '#2f7d48', B: SKY, M: '#6d1230', P: '#ff7c93', L: '#fff3b0' };
function spr(s, x, y, o = {}) {
  s.split('/').forEach((r, j) => { const n = r.length; for (let i = 0; i < n; i++) { const ch = r[o.flip ? n - 1 - i : i]; if (ch !== '.') { g.fillStyle = ch === 'C' ? W.w : ch === 'c' ? W.w2 : o[ch] || INK[ch]; g.fillRect(x + i, y + j, 1, 1); } } });
}
/* the same sprite with a dark edge around it */
function edged(s, x, y, o = {}) {
  const e = o.edge || INK.O; s.split('/').forEach((r, j) => { const n = r.length; for (let i = 0; i < n; i++) if (r[o.flip ? n - 1 - i : i] !== '.') { R(x + i - 1, y + j, 3, 1, e); R(x + i, y + j - 1, 1, 3, e); } });
  spr(s, x, y, o);
}
const T = {
  star: '..Y../.YLY./YLLLY/.YLY./..Y..', star0: '.Y./YLY/.Y.', bang: 'RR/RR/RR/RR/../RR', drop: '.B./.B./BWB/BBB', drop0: 'B/B',
  H: 'Y.Y/Y.Y/YYY/Y.Y/Y.Y', E: 'YYY/Y../YY./Y../YYY', Z: 'WWWW/..W./.W../WWWW', z: 'WWW/.W./WWW',
  note: '..RR/..RR/..R./..R./RRR./RRR.', note2: 'BBBB/B..B/B..B/BB.BB/BB.BB', puff: '.WWW./WWWWW/SWWWS/.SSS.', puff0: '.WW./WWWW/.SS.',
  clover: '..LGG.../..GGG.../LGgGgLG./GGGgGGG./GGgGgGG./..LGG.g./..GGG.g./.....gg.',
  snail: '........G.G/..yyyy..G.G/.yYYYYy.GGG/yYyyyYy.GOG/yYyYyYyGGGG/yYyyYYyGGG./.yYYYyGGGG./GGGGGGGGG..',
  vein: 'R.R/.../R.R', glint: '...W.../...W.../..WWW../WWWWWWW/..WWW../...W.../...W...',
  thumb: '...WW..../..WWW..../..WWW..../..WWWWWWW/WWWWWWWWW/WWWWWOOOW/WWWWWWWWW/WWWWWOOOW/WWWWWWWWW/SWWWWOOOS/.SSSSSSS.',
  fist: '.WWWWWW./WWOWOWOW/WWOWOWOW/WWWWWWWW/WWWWOOOW/WWWWWWWW/SWWWWWWS/.SSSSSS.',
  palm: '..W.W.W./W.W.W.W./W.WWWWW./WWWWWWW./.WWWWWW./.WWWWWS./..WWSS..'
};
/* a glove that points straight out of the picture: thumb up, three fingers folded, and the round tip of the finger nearest to you; k is how near */
const disk = (x, y, r, c) => { for (let j = -r; j <= r; j++) { const h = Math.round(Math.sqrt(r * r + r * .7 - j * j)); R(x - h, y + j, h * 2 + 1, 1, c); } };
function aim(x, y, k) {
  const O = INK.O, r = 3 + k;
  R(x + 4, y - 6 - k, 4, 8, O); R(x + 3, y - 5 - k, 6, 8, O); R(x + 4, y - 5 - k, 4, 8, '#fff'); R(x + 7, y - 5 - k, 1, 8, INK.S);   // thumb
  R(x - 3, y - 1, 14, 10 + k, O); R(x - 4, y, 16, 8 + k, O); R(x - 3, y, 14, 8 + k, INK.S);                                       // fist
  for (let i = 0; i < 3; i++) { R(x + 5, y + 1 + i * 3, 6, 2, '#fff'); R(x + 4, y + 3 + i * 3, 7, 1, O); }
  disk(x, y + 1, r + 1, O); disk(x, y + 1, r, INK.S); disk(x - (k > 1), y + 1 - (k > 1), r - 1, '#fff'); R(x + 1, y + 2, 1, 1, INK.S);
}
/* wings: up beside the head, held out, or folded in front. s is the side (0 left, 1 right), k moves the tip */
const mx = (s, x, w) => s ? 24 - x - w : x;
const cell = (s, x, y, w, h, c) => R(mx(s, x, w), y, w, h, c);
function wing(s, how, k = 0) {
  const put = (A, c) => A.forEach(([x, y, w, h]) => cell(s, x, y, w, h, c));
  const A = how === 'up' ? (k ? [[-1, 13, 3, 3], [-3, 10, 4, 4], [-5, 7, 4, 4], [-6, 4, 4, 4]] : [[-1, 13, 3, 3], [-3, 9, 3, 5], [-3, 4, 3, 6], [-2, 2, 3, 4]])
    : how === 'out' ? [[-1, 14, 3, 4], [-3, 14 - k, 3, 4], [-5, 13 - 2 * k, 3, 4]]
    : how === 'hip' ? [[-1, 13, 3, 3], [-3, 15, 3, 3], [-1, 17, 4, 2]] : [[-1, 14 + k, 2, 5]];
  A.forEach(([x, y, w, h]) => { cell(s, x - 1, y, w + 2, h, WH); cell(s, x, y - 1, w, h + 2, WH); }); put(A, W.w);
  A.forEach(([x, y, w, h]) => cell(s, x, y + h - 1, w, 1, W.w2));
}
/* eyes sit at x 6 and 14, y 8, four cells wide */
const EYES = {
  open(x, s, dx = 0, dy = 0) { R(x + 1 + dx, 8 + dy, 2, 4, W.K); R(x + dx, 9 + dy, 4, 2, W.K); R(x + 1 + dx, 9 + dy, 1, 1, '#fff'); },
  big(x, s, dx = 0, dy = 0) { const a = x - 1; R(a, 7, 6, 6, W.K); R(a - 1, 8, 8, 4, W.K); R(a, 8, 6, 4, '#fff'); R(a + 1, 7, 4, 6, '#fff'); R(a + 2 + dx, 9 + dy, 2, 2, W.K); },
  happy(x) { R(x, 9, 1, 2, W.K); R(x + 3, 9, 1, 2, W.K); R(x + 1, 8, 2, 1, W.K); R(x, 9, 4, 1, W.K); R(x + 1, 9, 2, 1, W.D); },
  shut(x) { R(x, 9, 1, 2, W.K); R(x + 3, 9, 1, 2, W.K); R(x + 1, 11, 2, 1, W.K); R(x, 10, 4, 1, W.K); R(x + 1, 10, 2, 1, W.D); },
  tight(x, s) { [0, 1, 2, 1, 0].forEach((d, i) => R(s ? x + 2 - d : x + d, 7 + i, 2, 1, W.K)); },
  half(x, s, dx = 0) { R(x + 1 + dx, 10, 2, 2, W.K); R(x + dx, 10, 4, 1, W.K); R(x - 1, 8, 6, 2, W.Z); R(x - 1, 9, 6, 1, W.K); },
  angry(x, s) { EYES.open(x, s, s ? -1 : 1, 0); [0, 1, 2].forEach(i => R(s ? x + 4 - i * 2 : x - 1 + i * 2, 6 + i, 2, 2, W.K)); }
};
const eyes = (a, b, dx, dy) => { EYES[a](6, 0, dx, dy); EYES[b || a](14, 1, dx, dy); };
/* an open beak: h is how far it opens */
function beak(h, tongue = 1, w = 6) {
  const x = 12 - w / 2; R(x - 1, 14, w + 2, h + 2, W.K); R(x, 14 + h + 2, w, 1, W.K); R(x, 15, w, h, INK.M); if (tongue && h > 1) R(x + 1, 14 + h - (h > 3), w - 2, 1 + (h > 3), INK.P);
  R(x, 13, w, 2, W.A); R(x + 1, 12, w - 2, 1, W.A); R(x + 1, 14 + h + 1, w - 2, 1, W.A);
}
/* the owl: o.x and o.y move it, o.q squashes it, o.tilt leans the head, o.hot fills it with red from the feet up. back() goes behind it, face() and front() move with it */
function draw(w, o) {
  const x = OX + (o.x || 0), y = OY + (o.y || 0), q = o.q || 0, t = o.tilt || 0;
  const move = (dx, dy, f) => { if (!f) return; g.save(); g.translate(dx, dy); f(); g.restore(); };
  move(x + t, y + q, o.back);
  const part = (img) => { g.drawImage(img, 0, 15, 26, 9, x - 1, y + 14, 26, 9); if (q < 0) g.drawImage(img, 0, 15, 26, 1, x - 1, y + 13, 26, 1); g.drawImage(img, 0, 0, 26, 9, x - 1 + t, y - 1 + q, 26, 9); g.drawImage(img, 0, 9, 26, 7, x - 1 + Math.round(t / 2), y + 8 + q, 26, 7); };
  part(body(w)); if (o.hot) { g.save(); g.beginPath(); g.rect(0, y + 22 - Math.round(o.hot * 24), N, N + 3); g.clip(); part(body(w, 1)); g.restore(); }
  move(x + t, y + q, o.face); move(x, y, o.front);
}
/* the round window behind the owl: the team's colour outside, the emote's own inside */
const DISC = r => { const a = []; for (let y = -r; y <= r; y++) a.push([y, Math.round(Math.sqrt(r * r + r * .8 - y * y))]); return a; };
const D17 = DISC(17), D15 = DISC(15), CX = 19, CY = 20;
const round = (D, c) => D.forEach(([y, h]) => R(CX - h, CY + y, h * 2, 1, c));
const inside = f => { g.save(); g.beginPath(); D15.forEach(([y, h]) => g.rect(CX - h, CY + y, h * 2, 1)); g.clip(); f(); g.restore(); };
const rays = (f, c, n = 8) => { const a0 = f * .06; g.fillStyle = c; for (let i = 0; i < n; i++) { const a = a0 + i * 6.2832 / n; for (let r = 3; r < 17; r++) { const w = Math.max(1, Math.round(r * .32)); g.fillRect(Math.round(CX + Math.cos(a) * r - w / 2), Math.round(CY + Math.sin(a) * r - w / 2), w, w); } } };
const rise = (f, n, off = 0) => ((f + off) % n) / n;   // 0 to 1, again and again
const CONF = [GOLD, '#ff6f8e', '#5ed3c6', '#7c9bff', '#ff9a3d'];

/* ---------- the twelve: b draws the window, p the owl, x what flies in front. f counts frames, ten a second; s is the frame shown when still ---------- */
const LIST = [
  { id: 'wave', t: 'Good luck!', vi: 'Chúc may mắn!', bg: ['#d6f2d0', '#aee2b4'], s: 12, b: f => rays(f, '#c3ebc0'),
    p: f => ({ q: f % 6 < 3 ? 0 : 1, tilt: f % 12 < 6 ? 0 : 1, back: () => wing(1, 'up', f % 4 < 2), face: () => { const k = f % 14 > 8; eyes('happy', k ? 'happy' : 'open'); }, front: () => wing(0, 'rest') }),
    x: f => { edged(T.clover, 1, 19 - (f % 8 < 4)); if (f % 10 < 6) spr(T.star, 1, 8); if ((f + 5) % 10 < 6) spr(T.star0, 9, 4); } },
  { id: 'thumb', t: 'Nice move!', vi: 'Nước đi hay!', bg: ['#ffeeb0', '#ffd76a'], s: 14, b: f => rays(f, '#ffe388', 10),
    p: f => ({ q: f % 8 < 4 ? 0 : 1, tilt: -1, face: () => eyes('open', 'happy'), front: () => { wing(0, 'hip'); } }),
    x: f => { const k = f < 3 ? 8 : f < 5 ? -3 : f % 10 < 2 ? -1 : 0; edged(T.thumb, 27, 21 + k); if (f > 4 && f % 8 < 5) { spr(T.star, 32, 11); R(26, 17, 1, 2, WH); R(36, 18, 1, 2, WH); } if ((f + 4) % 8 < 4) spr(T.star0, 2, 9); } },
  { id: 'wow', t: 'Wow!', vi: 'Ôi trời!', bg: ['#cfeafc', '#8fcdf4'], s: 12, b: f => rays(-f, '#b2dcf8', 12),
    p: f => { const j = f < 2 ? 2 : f < 4 ? -4 : f < 5 ? -2 : f % 6 < 3 ? 0 : -1; return { y: j, q: f === 5 ? 1 : 0, face: () => { eyes('big', 'big', f % 2 ? 0 : (f >> 1) % 3 - 1, 0); beak(f % 6 < 3 ? 5 : 4, 1, 4); }, front: () => { wing(0, 'up', f % 4 < 2); wing(1, 'up', f % 4 < 2); } }; },
    x: f => { if (f % 6 < 4) { edged(T.bang, 33, 5, { edge: WH }); edged(T.bang, 3, 5, { edge: WH }); } } },
  { id: 'oops', t: 'Oops!', vi: 'Lỡ tay!', bg: ['#e3dcfb', '#bfb0f0'], s: 13, b: () => {},
    p: f => { const l = f % 16 < 9; return { tilt: l ? -1 : 1, face: () => { eyes('open', 'open', l ? -1 : 1, l ? 0 : -1); R(9, 14, 6, 4, W.X); R(10, 13, 4, 1, W.A); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => R(8 + i, 15 + (((i >> 1) + (f >> 1)) % 2), 1, 1, W.K)); R(4, 13, 3, 1, W.P); R(17, 13, 3, 1, W.P); }, front: () => { wing(0, 'rest'); }, back: () => wing(1, 'up', f % 2) }; },
    x: f => { [[4, 0], [32, 5], [8, 3]].forEach(([x, o]) => { const r = rise(f, 9, o); if (r < .85) edged(T.drop, x, Math.round(9 + r * 9), { edge: '#2a6f98' }); }); } },
  { id: 'go', t: "Let's go!", vi: 'Tới luôn!', bg: ['#ffdf9a', '#ff9d4d'], s: 12, b: f => { for (let i = 0; i < 9; i++) { const h = 9 + (i * 7 + f * 3) % 8; R(3 + i * 4, 36 - h, 4, h, '#ff6a1f'); R(4 + i * 4, 38 - h, 2, h, GOLD); } },
    p: f => ({ y: f % 4 < 2 ? 0 : -2, q: f % 4 < 2 ? 1 : 0, face: () => { eyes('angry'); beak(f % 4 < 2 ? 2 : 3); R(3, 4, 17, 2, RED); R(3, 5, 17, 1, '#b5281f'); R(20, 5 + f % 2, 3, 1, RED); R(20, 7 - f % 2, 2, 1, RED); } }),
    x: f => { const a = f % 4 < 2; edged(T.fist, 1, a ? 18 : 24); edged(T.fist, 29, a ? 24 : 18, { flip: 1 }); if (a) { spr(T.star0, 3, 12); } else spr(T.star0, 32, 12); } },
  { id: 'clap', t: 'Well played!', vi: 'Chơi hay lắm!', bg: ['#ffe0ea', '#ffb3c8'], s: 11, b: f => rays(f, '#ffcad9', 10),
    p: f => ({ y: f % 4 < 2 ? 0 : -1, q: f % 4 < 2 ? 0 : 0, face: () => { eyes('happy'); beak(2); } }),
    x: f => { const c = f % 4 < 2; edged(T.palm, c ? 12 : 6, c ? 28 : 25); edged(T.palm, c ? 19 : 25, c ? 28 : 25, { flip: 1 }); if (c) { spr(T.star0, 6, 24); spr(T.star0, 29, 24); spr(T.star0, 17, 24, { Y: WH }); }
      for (let i = 0; i < 12; i++) { const y = (i * 13 + f * 1.3) % 40, x = (i * 17 + 3) % 36 + Math.round(Math.sin(f * .4 + i)); if (y > 14 && x > 10 && x < 27) continue; R(x + 1, Math.round(y), i % 3 ? 2 : 1, (f + i) % 4 < 2 ? 2 : 1, CONF[i % 5]); } } },
  { id: 'hehe', t: 'Hehe!', vi: 'Hí hí!', tease: 1, bg: ['#ffe2a3', '#ffb648'], s: 13, b: f => rays(f, '#ffd07a', 10),
    p: f => ({ y: f % 2 ? -1 : 0, tilt: f % 8 < 4 ? -1 : 0, face: () => { eyes('tight'); beak(f % 2 ? 4 : 3); if (f % 10 < 5) { R(4, 11, 1, 2, SKY); R(19, 11, 1, 2, SKY); } }, front: () => wing(0, 'hip') }),
    x: f => { const near = f % 5 > 1 && f > 2; aim(near ? 25 : 27, near ? 27 : 26, !near ? 0 : f % 5 === 3 ? 2 : 1); if (near) [[17, 31, 2, 1], [18, 34, 2, 1]].forEach(a => { R(a[0] - 1, a[1] - 1, a[2] + 2, a[3] + 2, INK.O); R(...a, '#fff'); }); const he = (x, y, o) => { const r = rise(f, 12, o); if (r < .75) { const k = Math.round(y - r * 5); edged(T.H, x, k); edged(T.E, x + 4, k); } }; he(1, 13, 0); he(28, 10, 6); } },
  { id: 'slow', t: 'Too slow!', vi: 'Chậm thế!', tease: 1, bg: ['#d9def5', '#a9b4e4'], s: 15, b: () => {},
    p: f => { const y = f % 20 > 7 && f % 20 < 17; return { tilt: y ? 1 : 0, q: y ? -1 : 1, face: () => { if (y) { eyes('shut'); beak(5, 1, 4); } else { eyes('half', 'half', f % 20 > 17 ? 0 : -1); } }, front: () => { wing(1, 'rest'); wing(0, 'hip'); } }; },
    x: f => { const z = (x, y, o, big) => { const r = rise(f, 18, o); if (r < .8) edged(big ? T.Z : T.z, Math.round(x + r * 3), Math.round(y - r * 8), { edge: '#3c4a86' }); }; z(26, 14, 0, 0); z(30, 10, 9, 1); inside(() => edged(T.snail, -4 + Math.round((f % 60) * .55), 25)); } },
  { id: 'cry', t: 'Boo hoo!', vi: 'Hu hu hu!', tease: 1, bg: ['#cfe9f8', '#96cdee'], s: 14, b: () => {},
    p: f => ({ y: f % 2 ? 0 : 1, tilt: f % 8 < 4 ? -1 : 1, face: () => { eyes('shut'); beak(f % 2 ? 4 : 3); [6, 14].forEach(x => { for (let y = 12; y < 23; y++) { R(x, y, 4, 1, (y + 20 - f % 3) % 3 ? SKY : '#d8f2ff'); } R(x - 1, 12, 1, 10, '#3d9ccb'); R(x + 4, 12, 1, 10, '#3d9ccb'); }); R(9, 6, 2, 1, W.K); R(13, 6, 2, 1, W.K); } }),
    x: f => { const h = Math.min(5, 1 + Math.floor(f / 5)); inside(() => { R(0, 35 - h, N, 9, '#3d9ccb'); R(0, 36 - h, N, 9, SKY); for (let i = 0; i < 6; i++) R((i * 7 + (f >> 1)) % N, 35 - h, 3, 1, '#d8f2ff'); }); [[3, 0], [33, 4]].forEach(([x, o]) => { const r = rise(f, 8, o); edged(T.drop, x + (x < 9 ? -1 : 1) * Math.round(r * 2), Math.round(18 - Math.sin(r * 3.1) * 8), { edge: '#2a6f98' }); }); } },
  { id: 'easy', t: 'Too easy!', vi: 'Dễ ợt!', tease: 1, bg: ['#ddcffc', '#a88be8'], s: 16, b: f => rays(f, '#c9b4f6', 8),
    p: f => { const d = f < 2 ? -18 : f < 4 ? -9 : f === 4 ? 1 : 0; return { y: f % 10 < 5 ? 0 : 1, tilt: f % 10 < 5 ? 1 : -1, face: () => { if (d < -2) eyes('half'); g.save(); g.translate(0, d); R(4, 8, 16, 1, '#10131f'); [4, 13].forEach(x => { R(x, 8, 7, 4, '#10131f'); R(x + 1, 12, 5, 1, '#10131f'); R(x + 1, 9, 2, 1, '#8fa4ff'); R(x + 1, 10, 1, 1, '#8fa4ff'); }); g.restore(); R(14, 15, 2, 1, W.K); R(16, 14, 1, 1, W.K); }, front: () => { wing(0, 'hip'); wing(1, 'out', f % 10 < 5 ? 1 : 2); } }; },
    x: f => { const k = f % 22; if (f > 5 && k > 11 && k < 17) k % 4 === 0 ? spr(T.star0, 26, 18, { Y: WH, L: WH }) : spr(T.glint, 24, 16); if (f % 10 < 6) spr(T.star0, 2, 12); } },
  { id: 'nana', t: 'Na na na!', vi: 'Lêu lêu!', tease: 1, bg: ['#d2f5d6', '#8fdfa8'], s: 12, b: f => rays(f, '#b3ebbf', 8),
    p: f => { const l = f % 6 < 3; return { x: l ? -1 : 1, tilt: l ? -2 : 2, back: () => { wing(0, 'up', f % 2); wing(1, 'up', (f + 1) % 2); }, face: () => { eyes('tight', 'big', 0, 0); R(9, 14, 6, 4, W.K); R(9, 13, 6, 2, W.A); R(10, 12, 4, 1, W.A); const n = f % 4 < 2 ? 5 : 4; R(9, 16, 6, n, W.K); R(10, 15, 4, n, INK.P); R(12, 15, 1, n - 2, '#d9486a'); } }; },
    x: f => { const n = (s, x, y, o) => { const r = rise(f, 14, o); if (r < .8) edged(s, Math.round(x + Math.sin(r * 9)), Math.round(y - r * 9), { edge: WH }); }; n(T.note, 1, 14, 0); n(T.note2, 32, 13, 7); } },
  { id: 'back', t: "I'll be back!", vi: 'Hẹn gặp lại!', tease: 1, bg: ['#ffd0c2', '#ff8a70'], s: 22, b: f => rays(f * 2, '#ffb09a', 12),
    p: f => { const h = Math.min(1, f / 14); return { x: h > .5 ? f % 2 : 0, hot: h, q: h < 1 ? 0 : f % 4 < 2 ? 0 : -1, face: () => { eyes('angry'); R(8, 14, 8, 4, W.K); R(9, 15, 6, 2, '#fff'); [10, 12, 14].forEach(x => R(x, 15, 1, 2, W.K)); R(9, 13, 6, 1, W.A); if (h === 1) spr(T.vein, 11, 3, { R: '#fff' }); }, front: () => wing(0, 'hip') }; },
    x: f => { edged(T.fist, 28, 19 + (f % 2 ? 1 : 0), { flip: 1 }); if (f > 9) [[2, 0], [30, 4], [6, 5], [26, 1]].forEach(([x, o]) => { const r = rise(f, 8, o); if (r < .85) edged(r < .4 ? T.puff0 : T.puff, x + (x < 19 ? -1 : 1) * Math.round(r * 2), Math.round(11 - r * 9), { edge: '#8a93a8' }); }); } }
];

/* one picture: i the emote, w the owl, f the frame, c the team's colour */
const small = sheet(N, N), sg = small.getContext('2d');
function paint(cv, i, w, f, c) {
  const m = LIST[i]; g = sg; W = OWLS[w]; g.clearRect(0, 0, N, N);
  round(D17, c); inside(() => { round(D15, m.bg[1]); round(DISC12, m.bg[0]); m.b(f); });
  g.save(); g.translate(0, -3); draw(w, m.p(f)); m.x(f); g.restore();
  const o = cv.getContext('2d'); o.imageSmoothingEnabled = false; o.clearRect(0, 0, cv.width, cv.height); o.drawImage(small, 0, 0, cv.width, cv.height);
}
const DISC12 = DISC(12);
/* the owl's face alone, for the button and the owl picker */
function face(w) {
  const c = sheet(104, 80); c.className = 'tse-face'; c.setAttribute('aria-hidden', 'true'); g = sg; W = OWLS[w]; g.clearRect(0, 0, N, N); g.drawImage(body(w), 0, 0);
  g.save(); g.translate(1, 1); eyes('happy'); beak(2); g.restore();
  const o = c.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(small, 0, 0, 26, 20, 0, 0, 104, 80); return c;
}
/* one clock for every owl on the page: ten frames a second, and it stops when none is moving */
const run = new Set(); let clock = 0;
function tick() {
  const now = performance.now();
  run.forEach(a => { if (!a.cv.isConnected) { if (a.seen || now - a.t0 > 2000) run.delete(a); return; } a.seen = 1; const f = Math.floor((now - a.t0) / 100) % (a.loop ? 60 : 1e6); if (f !== a.f) { a.f = f; paint(a.cv, a.i, a.w, f, a.c()); } });
  if (!run.size) { clearInterval(clock); clock = 0; }
}
const play = a => { a.t0 = performance.now(); a.f = -1; run.add(a); if (!clock) clock = setInterval(tick, 50); };
const stop = a => { run.delete(a); paint(a.cv, a.i, a.w, LIST[a.i].s, a.c()); };

/* ---------- movement of the whole picture; the owl itself moves frame by frame above ---------- */
const CSS = `
.tse{--c:#3D7CC9;position:relative;display:inline-block;width:var(--z,130px);pointer-events:none;font-family:var(--tse-font,'Lexend',system-ui,sans-serif);text-align:center}
.tse canvas{display:block;width:100%;height:auto;aspect-ratio:1}
.tse .say,.tse .who{display:block}
.tse .say{--e:3px;position:absolute;left:50%;bottom:calc(var(--z,130px)*-.12);transform:translateX(-50%);background:var(--b);color:#14203a;box-shadow:0 calc(var(--e)*-1) 0 var(--d),0 var(--e) 0 var(--d),calc(var(--e)*-1) 0 0 var(--d),var(--e) 0 0 var(--d),var(--e) calc(var(--e)*2) 0 #0003;padding:.1em .6em .14em;font-weight:800;font-size:max(15px,calc(var(--z,130px)*.145));line-height:1.25;white-space:nowrap}
.tse .say i{display:inline-block;font-style:normal;white-space:pre}
.tse .who{position:absolute;left:50%;top:100%;margin-top:calc(var(--z,130px)*.15);transform:translateX(-50%);background:var(--c);color:var(--ct,#fff);border-radius:4px;padding:1px 9px;font-weight:700;font-size:13px;line-height:1.4;white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.tse-pop{position:absolute;transform:translate(-50%,-50%);z-index:3;pointer-events:none}
.tse-on canvas{transform-origin:50% 88%;animation:tsePop ${DUR}ms both}
.tse-on .say{animation:tseSay ${DUR}ms both}.tse-on .who{animation:tseFx ${DUR}ms both}
.tse-on .say i{animation:tseLet .36s steps(4) both;animation-delay:calc(.24s + var(--n)*32ms)}
@keyframes tsePop{0%{transform:translateY(20%) scale(0)}7%{transform:translateY(-8%) scale(1.16,1.08)}11%{transform:scale(1.06,.92)}15%,92%{transform:none}95%{transform:scale(1.08)}100%{transform:translateY(20%) scale(0)}}
@keyframes tseFx{0%,11%{opacity:0}16%,85%{opacity:1}90%,100%{opacity:0}}
@keyframes tseSay{0%,6%{transform:translateX(-50%) scale(0)}14%{transform:translateX(-50%) scale(1.16) rotate(-3deg)}19%,91%{transform:translateX(-50%)}100%{transform:translateX(-50%) scale(0)}}
@keyframes tseLet{0%{transform:translateY(.6em);opacity:0}100%{transform:none;opacity:1}}
/* a loop has no entrance and no exit, a still one does not move at all */
.tse-loop canvas,.tse-loop .say,.tse-loop .who,.tse-loop .say i{animation:none}
.tse-still *{animation:none!important}
.tse-calm{animation:tseFade ${DUR}ms both}@keyframes tseFade{0%,100%{opacity:0}6%,90%{opacity:1}}
/* the button and the panel */
:where(.tse-btn){position:relative}.tse-btn{overflow:hidden}.tse-face{display:block;width:32px;height:auto;pointer-events:none;flex:none}.tse-btn .tse-cd{position:absolute;inset:0;border-radius:inherit;background:conic-gradient(rgb(27 36 51/.55) var(--p,0%),transparent 0);pointer-events:none}
.tse-panel{position:fixed;z-index:60;background:#fff;color:${O};border:3px solid ${O};border-radius:20px;padding:10px;box-shadow:0 14px 34px rgb(15 28 51/.35);font-family:'Lexend',system-ui,sans-serif;animation:tseIn .2s cubic-bezier(.2,1.4,.4,1);overscroll-behavior:contain;overflow:auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}
@keyframes tseIn{from{opacity:0;transform:translateY(12px) scale(.94)}}
.tse-panel[hidden]{display:none}.tse-panel .cap_{font:700 15px/1.3 'Lexend',system-ui,sans-serif;margin:0 4px 8px;text-align:left}
.tse-panel .ow2{display:flex;gap:8px;justify-content:center;margin:0 0 8px}.tse-panel .ow2 button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:4px 14px 4px 8px;border:2px solid #1B243333;border-radius:999px;background:#fff;color:#1B2433;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer}.tse-panel .ow2 button[aria-pressed=true]{border-color:#1B2433;background:#FFE9A3}.tse-panel .ow2 .tse-face{width:36px}
.tse-panel .g{display:grid;grid-template-columns:repeat(var(--k,6),minmax(0,1fr));gap:6px}
.tse-panel .e{all:unset;box-sizing:border-box;cursor:pointer;display:grid;justify-items:center;align-content:start;gap:4px;min-height:76px;padding:9px 2px 6px;border-radius:14px;background:#EAF3FB;border:2px solid transparent;font:700 14px/1.15 'Lexend',system-ui,sans-serif;text-align:center;transition:transform .12s,background .15s;color:${O}}
.tse-panel .e.z{background:#FFEDF2}.tse-panel .e:hover,.tse-panel .e:focus-visible{background:#fff;border-color:${O};transform:translateY(-3px)}.tse-panel .e:active{transform:scale(.93)}
.tse-panel .e .tse{--z:var(--q,54px)}.tse-panel .mute{display:flex;align-items:center;gap:8px;min-height:40px;margin:6px 4px -4px;font:600 14px/1.2 'Lexend',system-ui,sans-serif;cursor:pointer}.tse-panel .mute input{width:20px;height:20px;min-height:0;accent-color:${O};margin:0;flex:none}
@media (prefers-reduced-motion:reduce){.tse-panel,.tse-panel .e{animation:none;transition:none}}
`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }

/* ---------- sound: hoots, giggles and one yawn, made on the spot ---------- */
let AC = null;
function v(f0, f1, d, when = 0, type = 'triangle', vol = .1) {
  const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
}
const SAY = {
  wave: () => [523, 659, 784].forEach((f, i) => v(f, f * 1.06, .16, i * .1)),
  thumb: () => { v(330, 660, .12); v(988, 988, .3, .12, 'triangle', .09); v(1319, 1319, .34, .18, 'sine', .07); },
  wow: () => { v(300, 900, .34, 0, 'sine', .14); v(900, 520, .4, .34, 'sine', .11); },
  oops: () => { v(520, 390, .16, 0, 'square', .04); v(390, 240, .3, .18, 'square', .045); },
  go: () => [392, 392, 523, 784].forEach((f, i) => v(f, f, i === 3 ? .34 : .1, i * .11, 'sawtooth', .045)),
  clap: () => { for (let i = 0; i < 7; i++) v(1500 + i % 2 * 260, 420, .05, i * .13, 'square', .035); [659, 784, 1047].forEach((f, i) => v(f, f, .22, .2 + i * .12, 'triangle', .07)); },
  hehe: () => { for (let i = 0; i < 6; i++) { const f = 760 - i * 46; v(f * 1.25, f * .72, .09, .1 + i * .125, 'triangle', .13); v(f * 2.5, f * 1.5, .06, .1 + i * .125, 'sine', .04); } },
  slow: () => { v(240, 420, .5, .1, 'sine', .12); v(420, 150, .9, .6, 'sine', .12); },
  cry: () => { for (let i = 0; i < 3; i++) { v(700, 560, .2, i * .46, 'triangle', .1); v(560, 380, .22, .2 + i * .46, 'triangle', .1); } },
  easy: () => { [196, 233, 262].forEach((f, i) => v(f, f, .16, i * .15, 'sawtooth', .05)); v(2093, 2637, .4, 1.4, 'sine', .06); },
  nana: () => [784, 784, 659, 880, 784, 659].forEach((f, i) => v(f, f * .98, .15, i * .16, 'square', .04)),
  back: () => { v(90, 60, .5, 0, 'sawtooth', .1); v(110, 220, .5, .4, 'sawtooth', .07); v(1900, 2300, .5, .3, 'sine', .02); }
};
function sound(i) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); SAY[LIST[i].id](); } catch (e) {}
}

/* ---------- pieces for the page ---------- */
function node(i, o = {}) {
  const w = o.who == null ? who(i) : o.who; i = base(i);
  const m = LIST[i], el = document.createElement('div');
  el.className = `tse tse-${m.id} ` + (o.still ? 'tse-still' : CALM ? 'tse-still' + (o.loop ? '' : ' tse-calm') : 'tse-on' + (o.loop ? ' tse-loop' : ''));
  if (o.size) el.style.setProperty('--z', o.size + 'px');
  el.style.setProperty('--b', OWLS[w].bub); el.style.setProperty('--d', OWLS[w].edge); if (o.c) el.style.setProperty('--c', o.c); if (o.ct) el.style.setProperty('--ct', o.ct);
  el.innerHTML = (o.say === false ? '' : `<span class="say" role="img" aria-label="${esc(m.t)}">${[...m.t].map((c, n) => `<i style="--n:${n}">${esc(c)}</i>`).join('')}</span>`) + (o.name ? `<small class="who">${esc(o.name)}</small>` : '');
  const z = o.size || 60, k = Math.max(2, Math.min(12, Math.ceil(z * (window.devicePixelRatio || 1) / N))), cv = sheet(N * k, N * k); cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
  const a = { cv, i, w, loop: o.loop, c: () => o.c || '#3D7CC9' };
  el.tsePlay = on => { el.classList.toggle('tse-still', !on); el.classList.toggle('tse-on', on); el.classList.toggle('tse-loop', on); a.loop = true; on ? play(a) : stop(a); };
  if (o.still || CALM) stop(a); else { paint(cv, i, w, 0, a.c()); play(a); }
  return el;
}
function mount(o) {
  const btn = o.btn || document.createElement('button'), layer = o.layer, live = new Map(); let last = -1e9, raf = 0, panel = null, back = null;
  btn.classList.add('tse-btn'); btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Gửi emote'); btn.title = 'Gửi emote'; btn.replaceChildren(face(owl()));
  // a click here must never take the cursor out of the answer box
  const stay = e => e.preventDefault(); btn.addEventListener('mousedown', stay);
  const isOpen = () => panel && !panel.hidden;
  function close() { if (!isOpen()) return; panel.hidden = true; panel.innerHTML = ''; btn.setAttribute('aria-expanded', 'false'); }
  function cool() {
    cancelAnimationFrame(raf); let cd = btn.querySelector('.tse-cd');
    const step = () => {
      const left = last + GAP - performance.now();
      if (left <= 0) { if (cd) cd.remove(); btn.disabled = false; return; }
      if (!cd) { cd = document.createElement('span'); cd.className = 'tse-cd'; btn.append(cd); }
      cd.style.setProperty('--p', (left / GAP * 100).toFixed(1) + '%'); btn.disabled = true; raf = requestAnimationFrame(step);
    }; step();
  }
  function place() {
    const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight, oy = vv ? vv.offsetTop : 0, r = btn.getBoundingClientRect();
    const wide = vw >= 560, low = vh < 430, k = wide || low ? 6 : 4, w = Math.min(k === 6 ? 560 : 360, vw - 16);
    panel.style.width = w + 'px'; panel.style.maxHeight = vh - 16 + 'px'; panel.style.setProperty('--k', k); panel.style.setProperty('--q', (low ? 42 : k === 6 ? 60 : 56) + 'px');
    const h = panel.offsetHeight, up = r.top - oy - h - 10, dn = r.bottom - oy + 10, y = up >= 8 ? up : dn + h <= vh - 8 ? dn : Math.max(8, Math.min(vh - h - 8, r.top - oy + r.height / 2 - h / 2));
    panel.style.top = y + oy + 'px'; panel.style.left = Math.max(8, Math.min(vw - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  }
  function fill() {
    const list = panel.querySelector('.g'); list.innerHTML = ''; panel.querySelectorAll('[data-owl]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.owl === owl()));
    LIST.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'e' + (m.tease ? ' z' : ''); b.dataset.i = i; b.title = m.vi; b.setAttribute('role', 'menuitem'); b.append(node(i, { still: true, say: false, who: owl() }), m.t); list.append(b); });
  }
  function open(byKey) {
    if (!panel) {
      panel = document.createElement('div'); panel.className = 'tse-panel'; panel.hidden = true; document.body.append(panel);
      panel.addEventListener('mousedown', e => { if (!e.target.closest('label,input')) e.preventDefault(); });
      panel.addEventListener('click', e => { const o_ = e.target.closest('[data-owl]'); if (o_) { e.stopPropagation(); owl(+o_.dataset.owl); btn.querySelector('.tse-face').replaceWith(face(owl())); fill(); return; } const b = e.target.closest('.e'); if (b) { e.stopPropagation(); fire(+b.dataset.i); } });
      panel.addEventListener('change', e => { if (e.target.classList.contains('tse-mute')) { o.setMuted(e.target.checked); if (e.target.checked) live.forEach((x, key) => { if (!x.mine) drop(key); }); } });
      const act = on => e => { const b = e.target.closest && e.target.closest('.e'); if (!b || CALM) return; if (!(e.relatedTarget && b.contains(e.relatedTarget))) b.firstChild.tsePlay(!!on); };
      ['pointerover', 'focusin'].forEach(t => panel.addEventListener(t, act(1))); ['pointerout', 'focusout'].forEach(t => panel.addEventListener(t, act(0)));
    }
    back = document.activeElement; const title = o.title && o.title();
    panel.innerHTML = (title ? `<p class="cap_">${title}</p>` : '') + (o.top ? o.top() : '') + `<div class="ow2" role="group" aria-label="Chọn cú của bạn">${OWLS.map((w, k) => `<button type="button" data-owl="${k}">${w.n}</button>`).join('')}</div>` + '<div class="g" role="menu"></div>' + (o.setMuted ? `<label class="mute"><input type="checkbox" class="tse-mute" ${o.muted() ? 'checked' : ''}>Ẩn emote của người khác</label>` : '');
    panel.querySelectorAll('[data-owl]').forEach(b => b.prepend(face(+b.dataset.owl))); const list = panel.querySelector('.g'); fill();
    if (o.ready) o.ready(panel); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); place();
    if (byKey) list.firstChild.focus();
  }
  function fire(i) {
    if (!LIST[i] || performance.now() - last < GAP) return;
    if (o.send(i + owl() * 100) === false) return close();
    last = performance.now(); const inPanel = panel && panel.contains(document.activeElement); close(); cool();
    if (inPanel && back && back.isConnected && !back.disabled) back.focus({ preventScroll: true });
  }
  function drop(key) { const x = live.get(key); if (x) { clearTimeout(x.t); x.el.remove(); live.delete(key); } }
  /* x and y are percentages of the layer, size is in pixels; one sticker per key, a new one replaces the old one */
  function show(i, a = {}) {
    if (!has(i)) return null; const mine = a.mine !== false; if (!mine && o.muted && o.muted()) return null;
    const key = a.key || (mine ? 'me' : 'foe'); drop(key);
    const el = node(i, a); el.classList.add('tse-pop'); el.style.left = a.x + (typeof a.x === 'number' ? '%' : ''); el.style.top = a.y + (typeof a.y === 'number' ? '%' : '');
    layer.append(el); live.set(key, { el, mine, t: setTimeout(() => drop(key), DUR) });
    if (!o.sound || o.sound()) sound(base(i));
    return el;
  }
  function reset() { close(); [...live.keys()].forEach(drop); last = -1e9; cool(); }
  btn.addEventListener('click', e => { e.stopPropagation(); if (isOpen()) return close(); open(e.detail === 0); });
  document.addEventListener('pointerdown', e => { if (isOpen() && !panel.contains(e.target) && !btn.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(); if (back && back.isConnected) back.focus({ preventScroll: true }); } }, true);
  addEventListener('resize', () => { if (isOpen()) place(); });
  return { show, close, reset, cool, open, fire, drop, live };
}
/* what the computer answers; a gentle one never teases */
const pick = a => a[Math.floor(Math.random() * a.length)];
const REPLY = [[0, 0, 4], [4, 5, 9], [9, 6, 5], [6, 6, 1], [4, 11], [5], [11, 10, 8], [11, 4], [11, 3], [11, 4, 10], [10, 6, 11], [9, 6, 8]], KIND = [0, 4, 5, 1, 4, 5, 3, 4, 3, 2, 3, 4];
/* the answer always comes from the other owl */
const reply = (i, gentle) => (gentle ? KIND[base(i)] : pick(REPLY[base(i)])) + (who(i) ? 0 : 100);
const foe = i => base(i) + (owl() ? 0 : 100);
window.TSEmote = { has, base, who, owl, foe, LIST, GAP, DUR, node, mount, sound, reply, pick, calm: CALM };
})();
