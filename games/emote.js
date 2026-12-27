/* The Standard: one set of animated emotes for every game. A cartoon owl in white gloves acts out twelve short English lines:
   six friendly ones and six teasing ones. Everything is drawn in SVG and moved with CSS, so there is no picture to load.
   The first six keep the numbers Đấu Tháp has always sent over the network; new ones only go at the end.

   The owl is Chiioo (orange) or Hachimi (pink, with a bow): each player picks one and the ring keeps the team's colour.
   A code is the emote's number, plus 100 when Hachimi sends it: has(code), base(code) and who(code) read it.

   const E = TSEmote.mount({ btn, layer, send(i), muted(), setMuted(on), sound(), title() });
   E.show(i, { key, c, name, x, y, size })   E.close()   E.reset()   TSEmote.node(i, { loop, size, c }) */
(() => {
const O = '#1B2433', GAP = 3000, DUR = 3000;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = (d, f, w = 5, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const L = (d, col = O, w = 5, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const C = (x, y, r, f, w = 5, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''} ${e}/>`;
/* thick lines with one outline around all of them: arms, gloves and fingers */
const tube = (S, f) => S.map(([d, w]) => L(d, O, w + 9)).join('') + S.map(([d, w]) => L(d, f, w)).join('');
const at = (x, y, s, r = 0, k = 1, c = '') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><g class="${c}">${s}</g></g>`;

/* ---------- gloves: the wrist is at 0,0 and the hand points up ---------- */
const W = '#fff', cuff = tube([['M-9 -1L9 -1', 7]], W);
const HAND = {
  open: tube([['M0 -18L0 -18', 25], ['M-7 -24L-12 -42', 11], ['M1 -25L2 -47', 11], ['M8 -23L15 -41', 11], ['M9 -14L24 -22', 11]], W) + cuff,
  fist: P('M-17 -27Q-17 -37 -7 -37L9 -37Q18 -37 18 -27L18 -15Q18 -4 8 -4L-7 -4Q-17 -4 -17 -15Z', W) + L('M-6 -36L-6 -24M3 -36L3 -24M11 -34L11 -25', O, 3.5) + tube([['M-14 -16L4 -17', 8]], W) + cuff,
  thumb: tube([['M-7 -26Q-13 -40 -7 -54', 13]], W) + P('M-17 -28Q-17 -34 -8 -34L10 -34Q19 -34 18 -26Q20 -20 17 -17Q17 -5 6 -4L-7 -4Q-17 -4 -17 -15Z', W) + L('M3 -25L17 -25M4 -16L16 -16', O, 3.5) + cuff,
  /* a finger pointing straight out of the screen: the hand is far and grey, the fingertip is close, big and white */
  jab: (() => {
    const e = (x, y, rx, ry, r, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="${W}" stroke="${O}" stroke-width="${w}"/>`, far = '#E3E9F4', G = '#AEBBD6';
    const F = 'M15.600 -31.300L-27.800 -11.300A28 28 0 1 0 9.700 28.200L33 -13A13 13 0 0 0 15.600 -31.300Z';
    return P('M26 -50L52 -34L42 -18L16 -34Z', far, 3.5) + P('M2 -30Q14 -44 32 -36Q52 -28 56 -8Q58 14 46 24L8 28Z', far, 4) + P('M6 -20C-2 -32 -18 -44 -28 -44C-42 -43 -42 -28 -31 -25C-22 -22 -14 -14 -10 -4Z', W, 4.3)
      + e(49, 6, 10, 13, -18, 4) + e(37, 16, 11.5, 14.5, -14, 4) + e(22, 23, 13, 15.5, -8, 4.3) + L('M45 1Q49 -3 53 1M32 9Q37 4 42 9', '#C3CEE4', 3)
      + P(F, '#D3DCED', 0) + `<circle cx="-14" cy="13" r="26" fill="${W}"/>` + P(F, 'none', 6) + L('M7 -19Q18 -10 19 5', O, 3.6) + L('M-22 6Q-14 -2 -5 4M-24 14Q-14 3 -2 12M-22 22Q-14 11 -5 20', G, 3);
  })()
};
/* an arm from the shoulder through the elbow to the hand */
const arm = (c, sx, sy, ex, ey, hx, hy, hand, r = 0, k = 1) => `<g class="a ${c}" style="transform-origin:${sx}px ${sy}px">${tube([[`M${sx} ${sy}Q${ex} ${ey} ${hx} ${hy}`, 17]], 'var(--o,var(--c))')}<g class="h" style="transform-origin:${hx}px ${hy}px">${at(hx, hy, HAND[hand], r, k)}</g></g>`;

/* ---------- faces ---------- */
const EX = [77, 123], EY = 86;
const eye = (i, r = 22, p = 11, dx = 0, dy = 0) => C(EX[i], EY, r, '#fff') + `<g class="pu">${C(EX[i] + dx, EY + dy, p, O, 0) + C(EX[i] + dx - p * .35, EY + dy - p * .4, p * .36, '#fff', 0)}</g>`;
const both = (...a) => `<g class="ey">${eye(0, ...a)}</g><g class="ey">${eye(1, ...a)}</g>`;
const arc = i => L(`M${EX[i] - 15} ${EY + 6}Q${EX[i]} ${EY - 17} ${EX[i] + 15} ${EY + 6}`, O, 6.5);
const sq = i => L(i ? `M${EX[1] + 14} ${EY - 12}L${EX[1] - 11} ${EY}L${EX[1] + 14} ${EY + 12}` : `M${EX[0] - 14} ${EY - 12}L${EX[0] + 11} ${EY}L${EX[0] - 14} ${EY + 12}`, O, 6.5);
const lid = (i, d) => `<clipPath id="#${i}"><circle cx="${EX[i]}" cy="${EY}" r="22"/></clipPath><g clip-path="url(##${i})"><path d="${d}" fill="var(--o,var(--c))" stroke="${O}" stroke-width="5"/><path d="${d}" fill="#0002"/></g>` + C(EX[i], EY, 22, 'none');
const beak = P('M88 102Q100 94 112 102Q108 116 100 121Q92 116 88 102Z', '#FFB52E', 4.5) + L('M95 104Q100 101 105 104', '#fff8', 3);
const mouth = (w = 20, h = 26, tongue = 1, y = 100) => `<g class="mo" style="transform-origin:100px ${y}px">` + P(`M${100 - w} ${y + 4}Q100 ${y + 8} ${100 + w} ${y + 4}Q${100 + w * .9} ${y + h} 100 ${y + h + 4}Q${100 - w * .9} ${y + h} ${100 - w} ${y + 4}Z`, '#7E1230', 4.5) + (tongue ? `<path d="M${100 - w * .5} ${y + h - 3}Q100 ${y + h - 13} ${100 + w * .5} ${y + h - 3}Q100 ${y + h + 3} ${100 - w * .5} ${y + h - 3}Z" fill="#FF7C93"/>` : '') + '</g>' + P(`M${98 - w} ${y + 5}Q100 ${y - 12} ${102 + w} ${y + 5}Q112 ${y + 5} 100 ${y + 13}Q88 ${y + 5} ${98 - w} ${y + 5}Z`, '#FFB52E', 4.5);
const brow = (a, b) => L(a, O, 8) + L(b, O, 8);
const blush = '<g fill="#FF6F8E" opacity=".55"><ellipse cx="54" cy="108" rx="10" ry="6.500"/><ellipse cx="146" cy="108" rx="10" ry="6.500"/></g>';
const CAP = `<g class="cap" style="transform-origin:100px 40px">${P('M74 34L74 47Q100 58 126 47L126 34Z', '#22355C', 4.5)}${P('M100 6L156 26L100 46L44 26Z', '#2F4A7D', 4.5)}<path d="M100 11L143 26L100 30L57 26Z" fill="#fff" opacity=".16"/><g class="tas" style="transform-origin:100px 26px">${L('M100 26L146 30L148 50', '#FFC928', 4)}${P('M143 49L153 49L155 64L141 64Z', '#FFC928', 3.5)}</g></g>`;
const HEAD = P('M44 62Q32 34 40 22Q54 26 66 38Q100 26 134 38Q146 26 160 22Q168 34 156 62Q166 84 158 104Q146 134 100 135Q54 134 42 104Q34 84 44 62Z', 'var(--o,var(--c))') + '<path d="M44 96Q48 128 100 130Q152 128 156 96Q150 116 128 120Q112 112 100 122Q88 112 72 120Q50 116 44 96Z" fill="#fff" opacity=".22"/><path d="M47 60Q52 44 66 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>';
const BODY = P('M56 128Q40 160 48 206L152 206Q160 160 144 128Z', 'var(--o,var(--c))') + '<path d="M66 138Q58 170 64 204L136 204Q142 170 134 138Q100 152 66 138Z" fill="#fff" opacity=".82"/>' + L('M78 158Q84 166 90 158M95 158Q101 166 107 158M112 158Q118 166 124 158M86 174Q92 182 98 174M103 174Q109 182 115 174', 'var(--o,var(--c))', 4.5);

/* ---------- small things that fly around ---------- */
const spark = (x, y, r, f = '#FFD23F', c = '') => at(x, y, P(`M0 ${-r}Q${r * .18} ${-r * .18} ${r} 0Q${r * .18} ${r * .18} 0 ${r}Q${-r * .18} ${r * .18} ${-r} 0Q${-r * .18} ${-r * .18} 0 ${-r}Z`, f, 3), 0, 1, c);
const drop = (x, y, k, r = 0, c = '') => at(x, y, P('M0 -14Q10 0 8 6A8.500 8.500 0 0 1 -8 6Q-10 0 0 -14Z', '#7CD3F2', 3.5) + L('M-3 5Q-3 9 1 10', '#fff', 2.5), r, k, c);
const word = (t, x, y, s, r, f, c) => at(x, y, `<text text-anchor="middle" font-size="${s}" fill="${f}" stroke="${O}" stroke-width="${s / 5}" paint-order="stroke" stroke-linejoin="round" font-weight="800" class="tx">${t}</text>`, r, 1, c);
const flame = (x, y, k, c) => at(x, y, P('M0 0C-26 -6 -28 -34 -10 -52C-10 -40 -2 -40 0 -46C2 -60 -4 -70 -2 -80C18 -66 30 -34 22 -14C18 -4 10 0 0 0Z', '#FF7A1F', 4) + '<path d="M1 -5C-13 -8 -13 -24 -3 -34C-2 -26 3 -28 4 -34C14 -24 14 -8 1 -5Z" fill="#FFD23F"/>', 0, k, c);
const note = (x, y, k, r, c, f) => at(x, y, L('M6 -30L6 0', O, 9) + L('M6 -30L20 -24', O, 11) + L('M6 -30L6 0', f, 4) + L('M6 -30L20 -24', f, 6) + `<ellipse cx="0" cy="1" rx="8" ry="6.500" fill="${f}" stroke="${O}" stroke-width="3.500"/>`, r, k, c);
const puff = (x, y, k, c) => at(x, y, P('M-14 6A9 9 0 0 1 -12 -8A11 11 0 0 1 8 -11A9 9 0 0 1 15 5A8 8 0 0 1 6 11L-8 11A8 8 0 0 1 -14 6Z', '#fff', 3.5), 0, k, c);
const lines = (r1, r2, n, col, a0 = -90, sw = 6, cx = 100, cy = 96) => { let d = ''; for (let i = 0; i < n; i++) { const a = (a0 + (i - (n - 1) / 2) * (n > 8 ? 360 / n : 26)) * Math.PI / 180; d += `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}`; } return L(d, O, sw + 6) + L(d, col, sw); };
const CONF = ['#FFD23F', '#FF6F8E', '#5ED3C6', '#7C9BFF', '#FF9A3D'];

/* ---------- the twelve ----------
   t: the line, vi: its meaning, bg: disc colours, tease: 1 for the teasing half
   b: behind the owl (inside the disc), l and r: arms behind the head, f: face, hat: over the head, s: in front of the owl, x: over everything */
const LIST = [
  { id: 'wave', t: 'Good luck!', vi: 'Chúc may mắn!', bg: ['#BDEBDD', '#7ED0B8'],
    l: arm('aL', 60, 146, 40, 158, 40, 176, 'fist', 190, .8), f: `<g class="ey">${eye(0)}</g>${arc(1)}${blush}${mouth(15, 20)}`, s: arm('aR', 142, 146, 172, 138, 172, 100, 'open', 8, 1.05),
    x: spark(28, 60, 13, '#FFD23F', 'tw d1') + spark(40, 24, 9, '#fff', 'tw d2') + at(20, 104, ['0', '90', '180', '270'].map(a => `<path transform="rotate(${a})" d="M0 0C-14 -6 -12 -20 -4 -18Q0 -17 0 -13Q0 -17 4 -18C12 -20 14 -6 0 0Z" fill="#2FA866" stroke="${O}" stroke-width="3"/>`).join(''), 20, 1, 'spin') },
  { id: 'thumb', t: 'Nice move!', vi: 'Hay lắm!', bg: ['#C9E4FF', '#86BDF2'],
    l: arm('aL', 60, 146, 38, 156, 42, 178, 'fist', 195, .8), f: `${arc(0)}<g class="ey">${eye(1)}</g>${blush}${mouth(17, 19)}`, x: `<g class="th" style="transform-origin:160px 160px">${at(170, 116, lines(46, 60, 7, '#FFD23F', -42, 6, 0, -14), 0, 1, 'pul')}${arm('aR', 142, 154, 170, 172, 170, 142, 'thumb', 6, 1.25)}</g>` + spark(188, 58, 13, '#fff', 'tw d2') + spark(26, 58, 12, '#FFD23F', 'tw d3') },
  { id: 'wow', t: 'Wow!', vi: 'Ồ, hay quá!', bg: ['#FFE9A3', '#FFC94D'],
    b: `<g class="ray">${lines(66, 96, 14, '#fff', 0, 9, 100, 112)}</g>`, f: both(27, 8) + mouth(13, 32, 1, 108),
    s: arm('aL', 58, 150, 24, 158, 40, 132, 'open', 18, .95) + arm('aR', 142, 150, 176, 158, 160, 132, 'open', -18, .95), x: word('!', 184, 60, 44, 14, '#FF5B7F', 'tw d1') + word('!', 18, 62, 34, -14, '#FFD23F', 'tw d2') },
  { id: 'oops', t: 'Oops!', vi: 'Ôi, nhầm rồi!', bg: ['#E4DCFF', '#B7A6F2'],
    l: arm('aL', 60, 146, 38, 156, 42, 176, 'open', 200, .8), f: both(22, 10, 7, -6) + brow('M58 56Q68 48 82 54', 'M118 50Q132 44 144 54') + blush + `<g class="mo" style="transform-origin:100px 112px">${P('M80 108Q87 100 94 108T108 108T121 106Q120 122 100 122Q82 122 80 108Z', '#FFB52E', 4.5)}</g>`,
    s: arm('aR', 142, 148, 182, 122, 152, 60, 'open', -34, .95), x: drop(26, 60, 1.15, -34, 'dr d1') + drop(16, 92, .85, -60, 'dr d2') + drop(44, 32, .8, -14, 'dr d3') },
  { id: 'go', t: "Let's go!", vi: 'Tiến lên!', bg: ['#FFD3A1', '#FF8F4A'],
    b: flame(54, 172, 1.25, 'fl d1') + flame(148, 172, 1.35, 'fl d2') + flame(100, 150, 1.6, 'fl d3'), l: arm('aL', 60, 148, 28, 160, 34, 128, 'fist', -10, 1),
    f: both(21, 11, 0, 4) + `<g class="br">${brow('M52 60L90 74', 'M148 60L110 74')}</g>` + mouth(20, 25), s: arm('aR', 142, 148, 178, 142, 170, 98, 'fist', 8, 1.15), x: spark(26, 60, 10, '#FFD23F', 'tw d1') + spark(186, 40, 12, '#FF7A1F', 'tw d3') },
  { id: 'clap', t: 'Well played!', vi: 'Chơi hay lắm!', bg: ['#FFD5E1', '#FF9DB8'],
    f: arc(0) + arc(1) + blush + mouth(18, 20), s: `<g class="cl">${lines(36, 50, 5, '#fff', -90, 5, 100, 152)}</g>` + arm('aL', 60, 150, 44, 180, 82, 168, 'open', 30, 1) + arm('aR', 140, 150, 156, 180, 118, 168, 'open', -30, 1),
    x: Array.from({ length: 14 }, (_, i) => at(16 + i * 13, 6 + (i * 37) % 30, `<rect x="-5" y="-3.500" width="10" height="7" rx="1.500" fill="${CONF[i % 5]}" stroke="${O}" stroke-width="2"/>`, i * 47, 1, 'cf d' + (i % 6 + 1))).join('') },
  { id: 'hehe', t: 'Hehe!', vi: 'Hí hí!', tease: 1, bg: ['#FFF0A8', '#FFC23D'],
    l: arm('aL', 58, 148, 30, 172, 66, 182, 'open', 78, .85), f: sq(0) + sq(1) + blush + mouth(25, 32) + drop(38, 78, .7, 40, 'jo d1') + drop(162, 78, .7, -40, 'jo d2'),
    x: `<g class="jb" style="transform-origin:190px 84px">${tube([['M144 160Q240 154 200 78', 17]], 'var(--o,var(--c))')}<g class="hit">${lines(38, 51, 9, '#FF5B7F', 150, 5, 136, 131)}</g>${at(151, 117, HAND.jab, 0, 1.04)}</g>` + word('HE', 26, 58, 30, -16, '#fff', 'he d1') + word('HE', 172, 34, 36, 12, '#FFD23F', 'he d2') + word('HE', 14, 104, 24, -8, '#FF6F8E', 'he d3') },
  { id: 'slow', t: 'Too slow!', vi: 'Chậm quá!', tease: 1, bg: ['#CFD8F5', '#8D9EDB'],
    l: arm('aL', 60, 146, 38, 158, 42, 178, 'fist', 195, .8), f: `<g class="ey">${eye(0, 22, 10, 0, 7)}${lid(0, 'M40 50L114 50L114 88L40 88Z')}</g><g class="ey">${eye(1, 22, 10, 0, 7)}${lid(1, 'M86 50L160 50L160 88L86 88Z')}</g>` + mouth(17, 32),
    s: arm('aR', 142, 150, 170, 166, 134, 150, 'open', -30, .95), x: word('Z', 158, 40, 26, 8, '#fff', 'zz d1') + word('Z', 172, 26, 34, 12, '#fff', 'zz d3') + word('Z', 186, 8, 42, 16, '#fff', 'zz d5') + `<g class="snail">${at(20, 163, P('M-20 8Q-22 -2 -12 -2L10 -4Q16 -14 22 -12Q28 -8 22 0Q18 9 6 9Z', '#FFD9A0', 3.5) + C(-3, -8, 12, '#E0794B', 3.5) + L('M-3 -8Q2 -13 4 -7Q2 0 -5 -2Q-11 -8 -4 -15', O, 2.5) + L('M20 -11L18 -20M24 -10L27 -18', O, 3), 0, 1, '')}</g>` },
  { id: 'cry', t: 'Boo hoo!', vi: 'Hu hu, tội ghê!', tease: 1, bg: ['#D6F1FF', '#94D2F2'],
    f: L(`M58 88Q77 104 94 86`, O, 6.5) + L(`M142 88Q123 104 106 86`, O, 6.5) + brow('M56 70Q66 58 84 60', 'M144 70Q134 58 116 60') + mouth(22, 28),
    s: ['M58 94Q30 88 12 128', 'M142 94Q170 88 188 128', 'M64 98Q42 104 32 150', 'M136 98Q158 104 168 150'].map((d, i) => `<g class="st">${L(d, O, 13)}${L(d, '#6CCBF0', 7)}${L(d, '#fff', 3, `class="fw d${i + 1}" stroke-dasharray="7 17"`)}</g>`).join('') + arm('aL', 60, 152, 30, 176, 52, 140, 'fist', 24, .9) + arm('aR', 140, 152, 170, 176, 148, 140, 'fist', -24, .9),
    w: `<g class="wt"><path d="M-80 170Q-65 160 -50 170T-20 170T10 170T40 170T70 170T100 170T130 170T160 170T190 170T220 170T250 170T280 170L280 260L-80 260Z" fill="#6CCBF0" fill-opacity=".88" stroke="${O}" stroke-width="4"/><path d="M-20 182Q0 174 20 182M60 188Q80 180 100 188M130 180Q150 172 170 180" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>` },
  { id: 'easy', t: 'Too easy!', vi: 'Dễ ợt!', tease: 1, bg: ['#D9C8FF', '#9A78E8'],
    b: `<g class="ray">${lines(40, 100, 14, '#ffffff66', 0, 12, 100, 112)}</g>`, l: arm('aL', 60, 146, 30, 160, 48, 178, 'fist', 170, .85), f: both(22, 11, 4, 0) + P('M82 106Q96 98 116 102Q114 116 100 120Q88 116 82 106Z', '#FFB52E', 4.5) + L('M90 110Q104 112 114 104', O, 3.5),
    s: `<g class="gl">${P('M46 76L96 76L95 90Q92 104 74 104Q54 104 48 88Z', '#141C2C', 5)}${P('M104 76L154 76L152 88Q146 104 126 104Q108 104 105 90Z', '#141C2C', 5)}${L('M94 79Q100 74 106 79', O, 7)}<path d="M56 82L70 82L60 95Z M114 82L128 82L118 95Z" fill="#fff" opacity=".75"/></g>` + arm('aR', 142, 148, 176, 150, 168, 118, 'thumb', 40, 1.05), x: spark(152, 74, 17, '#fff', 'gt') + spark(26, 48, 11, '#FFD23F', 'tw d3') },
  { id: 'nana', t: 'Na na na!', vi: 'Lêu lêu!', tease: 1, bg: ['#C6F5D9', '#6FD79B'],
    f: `<g class="ey">${eye(0, 24, 9, 9, 2)}</g><g class="ey">${eye(1, 18, 8, -7, 2)}</g>` + blush + `<g class="tg" style="transform-origin:100px 114px">${P('M89 112L111 112L112 134Q110 148 100 148Q90 148 88 134Z', '#FF6F8E', 4.5)}${L('M100 118L100 134', '#C23A5E', 3.5)}</g>` + P('M82 106Q100 92 118 106Q110 118 100 116Q90 118 82 106Z', '#FFB52E', 4.5),
    s: arm('aL', 58, 150, 8, 128, 34, 82, 'open', -34, 1) + arm('aR', 142, 150, 192, 128, 166, 82, 'open', 34, 1), x: note(24, 34, .95, -12, 'nt d1', '#FFD23F') + note(170, 26, 1.1, 10, 'nt d3', '#FF6F8E') },
  { id: 'back', t: "I'll be back!", vi: 'Đợi đấy nhé!', tease: 1, bg: ['#FFB7A8', '#E8513F'],
    b: `<g class="ray">${lines(46, 100, 14, '#ffffff44', 0, 12, 100, 112)}</g>`, l: arm('aL', 60, 148, 26, 158, 32, 132, 'fist', -14, .95),
    f: '<path d="M46 66Q100 40 154 66Q166 90 154 108Q140 128 100 130Q60 128 46 108Q34 90 46 66Z" fill="#E5203A" opacity=".74"/>' + both(20, 8, 0, 3) + `<g class="br">${brow('M50 58L92 78', 'M150 58L108 78')}</g>` + `<g class="mo" style="transform-origin:100px 112px">${P('M76 106Q100 94 124 106L120 122Q100 114 80 122Z', '#fff', 4.5)}${L('M88 103L88 118M100 101L100 116M112 103L112 118M78 113Q100 105 122 113', O, 3)}</g>`,
    s: arm('aR', 142, 148, 180, 144, 170, 96, 'fist', 10, 1.2), x: puff(28, 44, 1.1, 'pf d1') + puff(172, 44, 1.1, 'pf d2') + puff(20, 24, .8, 'pf d3') + puff(182, 24, .8, 'pf d4') }
];
/* Hachimi's lashes and bow, laid over the shared head */
const HACHI = L('M52 72L41 65M49 82L37 80M148 72L159 65M151 82L163 80', O, 5) + '<g fill="#FF5C92" opacity=".5"><ellipse cx="54" cy="109" rx="11" ry="7"/><ellipse cx="146" cy="109" rx="11" ry="7"/></g>';
const BOW = `<g class="bow" style="transform-origin:146px 40px">${at(146, 40, P('M0 0C-8 -20 -30 -22 -30 -6C-30 14 -10 14 0 0Z', '#FF6F9E', 4.5) + P('M0 0C8 -20 30 -22 30 -6C30 14 10 14 0 0Z', '#FF6F9E', 4.5) + L('M-22 -8Q-14 -6 -10 -2M22 -8Q14 -6 10 -2', '#C93C6E', 3) + C(0, 0, 7, '#E2437A', 4.5), 14, .95)}</g>`;
const OWLS = [{ n: 'Chiioo', o: '#E08160' }, { n: 'Hachimi', o: '#F7A6C4' }], WK = 'ts_cu';
const has = v => Number.isInteger(v) && !!LIST[v % 100] && v >= 0 && v < 200, base = v => v % 100, who = v => v >= 100 ? 1 : 0;
let mine_ = null;
const owl = v => { if (v != null) { mine_ = v ? 1 : 0; try { localStorage.setItem(WK, mine_); } catch (e) {} } else if (mine_ == null) { try { mine_ = localStorage.getItem(WK) === '1' ? 1 : 0; } catch (e) { mine_ = 0; } } return mine_; };
let uid = 0;
function svg(i, w) {
  const m = LIST[i], n = 'tse' + (++uid);
  const inner = `<clipPath id="${n}d"><circle cx="100" cy="112" r="76"/></clipPath><clipPath id="${n}o"><path d="M-60 -80L260 -80L260 150L165.800 150A76 76 0 0 1 34.200 150L-60 150Z"/></clipPath>
<g class="disc">${C(100, 112, 82, 'var(--c)', 5)}${C(100, 112, 73, m.bg[1], 0)}<g clip-path="url(#${n}d)"><circle cx="100" cy="96" r="58" fill="${m.bg[0]}"/><g class="bk">${m.b || ''}</g></g></g>
<g clip-path="url(#${n}o)"><g class="owl"><g class="bo" style="transform-origin:100px 190px">${m.l || ''}${BODY}<g class="hd" style="transform-origin:100px 132px">${HEAD}<g class="fc">${m.f}</g>${w ? HACHI : ''}${CAP}${w ? BOW : ''}</g>${m.s || ''}</g></g></g>${m.w ? `<g clip-path="url(#${n}d)">${m.w}</g>` : ''}<g class="fx">${m.x || ''}</g>`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${inner.replace(/id="#(\d)"/g, `id="${n}l$1"`).replace(/url\(##(\d)\)/g, `url(#${n}l$1)`)}</svg>`;
}

/* ---------- movement ---------- */
const CSS = `
.tse{--c:#3D7CC9;position:relative;display:inline-block;width:var(--z,130px);pointer-events:none;font-family:var(--tse-font,'Lexend',system-ui,sans-serif);text-align:center}
.tse svg{display:block;width:100%;height:auto;overflow:visible}
.tse .tx{font-family:var(--tse-font,'Lexend',system-ui,sans-serif)}
.tse .say,.tse .who{display:block}.tse .say{position:absolute;left:50%;bottom:calc(var(--z,130px)*-.1);transform:translateX(-50%);background:#fff;color:${O};border:3px solid ${O};border-radius:999px;padding:.12em .7em .16em;font-weight:800;font-size:max(15px,calc(var(--z,130px)*.155));line-height:1.25;white-space:nowrap;box-shadow:0 3px 0 ${O}}
.tse .say i{display:inline-block;font-style:normal;white-space:pre}
.tse .who{position:absolute;left:50%;top:100%;margin-top:calc(var(--z,130px)*.12);transform:translateX(-50%);background:var(--c);color:var(--ct,#fff);border-radius:999px;padding:1px 9px;font-weight:700;font-size:13px;line-height:1.4;white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.tse-pop{position:absolute;transform:translate(-50%,-50%);z-index:3;pointer-events:none}
.tse-on .disc{transform-origin:100px 112px;animation:tseDisc ${DUR}ms both}
.tse-on .owl{animation:tseOwl ${DUR}ms both}
.tse-on .fx{animation:tseFx ${DUR}ms both}
.tse-on .say{animation:tseSay ${DUR}ms both}.tse-on .who{animation:tseFx ${DUR}ms both}
.tse-on .say i{animation:tseLet .42s cubic-bezier(.2,1.9,.4,1) both;animation-delay:calc(.24s + var(--n)*32ms)}
@keyframes tseDisc{0%{transform:scale(0) rotate(-40deg)}9%{transform:scale(1.14) rotate(5deg)}14%{transform:scale(.96)}18%,92%{transform:none}95%{transform:scale(1.08)}100%{transform:scale(0) rotate(30deg)}}
@keyframes tseOwl{0%,5%{transform:translateY(170px)}14%{transform:translateY(-22px) scaleY(1.06)}19%{transform:translateY(5px)}23%,85%{transform:none}88%{transform:translateY(-12px)}94%,100%{transform:translateY(190px)}}
@keyframes tseFx{0%,11%{opacity:0}16%,85%{opacity:1}90%,100%{opacity:0}}
@keyframes tseSay{0%,6%{transform:translateX(-50%) scale(0)}14%{transform:translateX(-50%) scale(1.16) rotate(-3deg)}19%,91%{transform:translateX(-50%)}100%{transform:translateX(-50%) scale(0)}}
@keyframes tseLet{0%{transform:translateY(.7em) scale(.2);opacity:0}100%{transform:none;opacity:1}}
/* parts every owl shares */
.tse-on .tas{animation:tseTas .5s ease-in-out infinite alternate}@keyframes tseTas{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
.tse .tw,.tse .he,.tse .zz,.tse .dr,.tse .jo,.tse .nt,.tse .pf,.tse .cf,.tse .fl,.tse .gt{transform-origin:0 0}
.tse .d1{animation-delay:.1s}.tse .d2{animation-delay:.28s}.tse .d3{animation-delay:.46s}.tse .d4{animation-delay:.64s}.tse .d5{animation-delay:.8s}.tse .d6{animation-delay:.98s}
.tse-on .tw{animation-name:tseTw;animation-duration:.8s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}@keyframes tseTw{0%,100%{transform:scale(.35) rotate(-20deg)}50%{transform:scale(1.2) rotate(15deg)}}
.tse-on .spin{animation:tseSpin 2.4s linear infinite}@keyframes tseSpin{to{transform:rotate(360deg)}}
.tse-on .bk .ray{transform-origin:100px 112px;animation:tseSpin 7s linear infinite}
.tse-on .hd,.tse-on .bo{animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
@keyframes tseRock{from{transform:rotate(var(--a,-5deg))}to{transform:rotate(var(--b,5deg))}}
@keyframes tseBob{from{transform:none}to{transform:translateY(var(--y,-7px)) scale(var(--sx,.98),var(--sy,1.03))}}
@keyframes tseMouth{from{transform:scaleY(var(--m,.6))}to{transform:scaleY(1.08)}}
/* 0 a big wave with a wink */
.tse-wave .hd{--a:-7deg;--b:6deg;animation-name:tseRock;animation-duration:.55s}.tse-wave .aR .h{animation:tseRock .27s ease-in-out infinite alternate;--a:-26deg;--b:24deg}.tse-wave .aR{animation:tseRock .55s ease-in-out infinite alternate;--a:-5deg;--b:7deg}
/* 1 the thumb comes out of the picture */
.tse-thumb .th{animation:tseThumb 3s both}@keyframes tseThumb{0%,14%{transform:translateY(80px) scale(.2)}22%{transform:translate(-8px,-12px) scale(1.42) rotate(-8deg)}28%{transform:scale(.95)}33%,60%{transform:none}66%{transform:translateY(-6px) scale(1.24) rotate(-5deg)}72%{transform:none}}
.tse-thumb .pul{animation:tsePul .5s ease-in-out infinite alternate}@keyframes tsePul{from{transform:scale(.86);opacity:.35}to{transform:scale(1.1);opacity:1}}.tse-thumb .hd{--a:-3deg;--b:7deg;animation-name:tseRock;animation-duration:.7s}
/* 2 eyes pop, the cap flies off and lands again */
.tse-wow .ey{transform-origin:100px 86px;animation:tseWowE 3s both}@keyframes tseWowE{0%,16%{transform:scale(.7)}24%{transform:scale(1.3)}30%{transform:scale(1.08)}36%{transform:scale(1.2)}44%,100%{transform:scale(1.1)}}
.tse-wow .cap{animation:tseCap 3s both}@keyframes tseCap{0%,17%{transform:none}30%{transform:translateY(-54px) rotate(200deg)}40%{transform:translateY(-46px) rotate(320deg)}50%{transform:translateY(4px) rotate(360deg)}54%{transform:translateY(-6px) rotate(360deg)}58%,100%{transform:rotate(360deg)}}
.tse-wow .mo{animation:tseMouth .5s ease-out .35s infinite alternate;--m:.75}.tse-wow .bo{--y:-5px;animation-name:tseBob;animation-duration:.24s}
/* 3 looks away, scratches the head, sweats */
.tse-oops .pu{animation:tseLook 1.5s ease-in-out infinite}@keyframes tseLook{0%,30%{transform:none}45%,80%{transform:translate(-14px,3px)}95%{transform:none}}
.tse-oops .aR .h{animation:tseRock .17s ease-in-out infinite alternate;--a:-12deg;--b:12deg}.tse-oops .hd{--a:-3deg;--b:8deg;animation-name:tseRock;animation-duration:.75s}.tse-oops .mo{animation:tseWob .16s linear infinite alternate}@keyframes tseWob{from{transform:translateX(-2px)}to{transform:translateX(2px)}}
.tse-on .dr{animation-name:tseDr;animation-duration:.95s;animation-iteration-count:infinite;animation-timing-function:ease-out}@keyframes tseDr{0%{transform:translateY(26px) scale(.2);opacity:0}25%{opacity:1}100%{transform:translateY(-20px) scale(1.1);opacity:0}}
/* 4 fire and a pumping fist */
.tse-on .fl{animation-name:tseFl;animation-duration:.22s;animation-iteration-count:infinite;animation-direction:alternate;animation-timing-function:ease-in-out}@keyframes tseFl{from{transform:scale(1,.86) skewX(-5deg)}to{transform:scale(1.07,1.16) skewX(6deg)}}
.tse-go .bo{--y:-10px;animation-name:tseBob;animation-duration:.19s}.tse-go .aR{animation:tsePump .38s ease-in-out infinite alternate}@keyframes tsePump{from{transform:translateY(22px) rotate(10deg)}to{transform:translateY(-14px) rotate(-6deg)}}.tse-go .aL{animation:tsePump .38s ease-in-out infinite alternate-reverse}.tse-go .mo{animation:tseMouth .19s infinite alternate;--m:.7}
/* 5 clapping and confetti */
.tse-clap .aL{animation:tseClL .16s ease-in infinite alternate}.tse-clap .aR{animation:tseClR .16s ease-in infinite alternate}@keyframes tseClL{from{transform:rotate(26deg)}to{transform:rotate(-3deg)}}@keyframes tseClR{from{transform:rotate(-26deg)}to{transform:rotate(3deg)}}
.tse-clap .cl{animation:tseBlink .32s steps(1) infinite}@keyframes tseBlink{0%,100%{opacity:0}40%{opacity:1}}.tse-clap .bo{--y:-6px;animation-name:tseBob;animation-duration:.32s}
.tse-on .cf{animation-name:tseCf;animation-duration:1.7s;animation-iteration-count:infinite;animation-timing-function:linear}@keyframes tseCf{0%{translate:0 -10px;transform:rotate(0);opacity:0}12%{opacity:1}80%{opacity:1}100%{translate:0 150px;transform:rotate(540deg);opacity:0}}
/* 6 points right at you and laughs */
.tse-hehe .jb{animation:tseJab .4s cubic-bezier(.5,0,.15,1) .35s infinite alternate both}@keyframes tseJab{from{transform:scale(.66) rotate(-5deg)}to{transform:scale(1.2) rotate(2deg)}}.tse-hehe .hit{animation:tseHit .8s linear .35s infinite both}@keyframes tseHit{0%,38%{opacity:0}46%,62%{opacity:1}72%,100%{opacity:0}}
.tse-hehe .bo{--y:-9px;--sy:1.05;animation-name:tseBob;animation-duration:.115s}.tse-hehe .hd{--a:-9deg;--b:5deg;animation-name:tseRock;animation-duration:.46s}.tse-hehe .mo{animation:tseMouth .115s linear infinite alternate;--m:.62}
.tse-on .he{animation-name:tseHe;animation-duration:.92s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.2,1.5,.4,1)}@keyframes tseHe{0%{transform:translateY(16px) scale(.1);opacity:0}28%{transform:scale(1.18) rotate(-6deg);opacity:1}70%{transform:scale(1) rotate(4deg);opacity:1}100%{transform:translateY(-18px) scale(.9);opacity:0}}
.tse-on .jo{animation-name:tseJo;animation-duration:.6s;animation-iteration-count:infinite;animation-timing-function:ease-out}@keyframes tseJo{0%{transform:scale(.1);opacity:0}30%{opacity:1}100%{transform:translateY(-26px) scale(1.15);opacity:0}}
/* 7 a long yawn while a snail goes by */
.tse-slow .mo{animation:tseYawn 1.5s ease-in-out infinite alternate}@keyframes tseYawn{0%,15%{transform:scale(.8,.12)}70%,100%{transform:scale(1.12,1.1)}}.tse-slow .hd{--a:4deg;--b:-9deg;animation-name:tseRock;animation-duration:1.5s}.tse-slow .aR{animation:tsePat 1.5s ease-in-out infinite alternate}@keyframes tsePat{from{transform:translate(10px,22px)}to{transform:none}}
.tse-on .zz{animation-name:tseZz;animation-duration:1.7s;animation-iteration-count:infinite;animation-timing-function:ease-out}@keyframes tseZz{0%{transform:translate(-22px,26px) scale(.2);opacity:0}30%{opacity:1}100%{transform:translate(8px,-16px) scale(1.1) rotate(10deg);opacity:0}}
.tse-on .snail{animation:tseSnail 3s linear both}@keyframes tseSnail{from{transform:translateX(-8px)}to{transform:translateX(150px)}}
/* 8 pretend crying: the porthole fills with tears */
.tse-cry .fw{animation:tseFlow .34s linear infinite}@keyframes tseFlow{to{stroke-dashoffset:-24}}.tse-cry .st{animation:tseSt .2s ease-in-out infinite alternate;transform-origin:100px 96px}@keyframes tseSt{from{transform:scale(.97,.94)}to{transform:scale(1.04,1.05)}}
.tse-cry .wt{animation:tseWt 3s ease-in-out both}@keyframes tseWt{0%,15%{transform:translate(0,50px)}100%{transform:translate(60px,-34px)}}.tse-cry .hd{--a:-8deg;--b:8deg;animation-name:tseRock;animation-duration:.42s}.tse-cry .mo{animation:tseMouth .14s linear infinite alternate;--m:.78}.tse-cry .aL .h{animation:tseRock .2s ease-in-out infinite alternate;--a:-14deg;--b:14deg}.tse-cry .aR .h{animation:tseRock .2s ease-in-out infinite alternate-reverse;--a:-14deg;--b:14deg}
/* 9 the sunglasses drop, then a glint */
.tse-easy .gl{animation:tseGl 3s both}@keyframes tseGl{0%,18%{transform:translateY(-130px) rotate(-14deg)}34%{transform:translateY(7px)}38%{transform:translateY(-4px)}42%,100%{transform:none}}.tse-easy .gt{animation:tseGt 3s both}@keyframes tseGt{0%,44%{transform:scale(0)}52%{transform:scale(1.35) rotate(60deg)}62%,100%{transform:scale(0) rotate(120deg)}}
.tse-easy .hd{--a:3deg;--b:-6deg;animation-name:tseRock;animation-duration:.62s}.tse-easy .aR{animation:tseRock .62s ease-in-out infinite alternate;--a:-6deg;--b:8deg}
/* 10 tongue out, fingers wiggling at the ears */
.tse-nana .hd{--a:-13deg;--b:13deg;animation-name:tseRock;animation-duration:.3s}.tse-nana .bo{--a:4deg;--b:-4deg;animation-name:tseRock;animation-duration:.3s}.tse-nana .tg{animation:tseTg .15s ease-in-out infinite alternate}@keyframes tseTg{from{transform:scaleY(.82) rotate(-7deg)}to{transform:scaleY(1.2) rotate(7deg)}}.tse-nana .aL .h{animation:tseRock .15s ease-in-out infinite alternate;--a:-20deg;--b:14deg}.tse-nana .aR .h{animation:tseRock .15s ease-in-out infinite alternate-reverse;--a:-14deg;--b:20deg}
.tse-on .nt{animation-name:tseNt;animation-duration:1.1s;animation-iteration-count:infinite;animation-timing-function:ease-out}@keyframes tseNt{0%{transform:translateY(24px) scale(.2) rotate(-20deg);opacity:0}30%{opacity:1}100%{transform:translateY(-22px) rotate(18deg);opacity:0}}
/* 11 steaming, shaking a fist */
.tse-back .bo{animation:tseWob .06s linear infinite alternate}.tse-back .aR{animation:tseRock .13s ease-in-out infinite alternate;--a:-9deg;--b:9deg}.tse-back .br{animation:tseBr .5s ease-in-out infinite alternate}@keyframes tseBr{to{transform:translateY(5px)}}
.tse-on .pf{animation-name:tsePf;animation-duration:.8s;animation-iteration-count:infinite;animation-timing-function:ease-out}@keyframes tsePf{0%{transform:translateY(24px) scale(.2);opacity:0}25%{opacity:1}100%{transform:translateY(-26px) scale(1.3);opacity:0}}
/* a loop has no entrance and no exit, a still one does not move at all */
.tse-loop .disc,.tse-loop .owl,.tse-loop .fx,.tse-loop .say,.tse-loop .who{animation:none}.tse-loop .say i{animation:none}
.tse-still *{animation:none!important}
.tse-calm{animation:tseFade ${DUR}ms both}@keyframes tseFade{0%,100%{opacity:0}6%,90%{opacity:1}}
/* the button and the panel */
:where(.tse-btn){position:relative}.tse-btn{overflow:hidden}.tse-btn svg{display:block;pointer-events:none}.tse-btn .tse-cd{position:absolute;inset:0;border-radius:inherit;background:conic-gradient(rgb(27 36 51/.55) var(--p,0%),transparent 0);pointer-events:none}
.tse-panel{position:fixed;z-index:60;background:#fff;color:${O};border:3px solid ${O};border-radius:20px;padding:10px;box-shadow:0 14px 34px rgb(15 28 51/.35);font-family:'Lexend',system-ui,sans-serif;animation:tseIn .2s cubic-bezier(.2,1.4,.4,1);overscroll-behavior:contain;overflow:auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}
@keyframes tseIn{from{opacity:0;transform:translateY(12px) scale(.94)}}
.tse-panel[hidden]{display:none}.tse-panel .cap_{font:700 15px/1.3 'Lexend',system-ui,sans-serif;margin:0 4px 8px;text-align:left}
.tse-panel .ow2{display:flex;gap:8px;justify-content:center;margin:0 0 8px}.tse-panel .ow2 button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:4px 14px 4px 8px;border:2px solid #1B243333;border-radius:999px;background:#fff;color:#1B2433;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer}.tse-panel .ow2 button[aria-pressed=true]{border-color:#1B2433;background:#FFE9A3}.tse-panel .ow2 svg{width:32px;height:32px;overflow:visible}
.tse-on .bow{animation:tseRock .5s ease-in-out infinite alternate;--a:-6deg;--b:8deg}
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
  el.style.setProperty('--o', OWLS[w].o); if (o.c) el.style.setProperty('--c', o.c); if (o.ct) el.style.setProperty('--ct', o.ct);
  el.innerHTML = svg(i, w) + (o.say === false ? '' : `<span class="say" role="img" aria-label="${esc(m.t)}">${[...m.t].map((c, n) => `<i style="--n:${n}">${esc(c)}</i>`).join('')}</span>`) + (o.name ? `<small class="who">${esc(o.name)}</small>` : '');
  return el;
}
const face = w => `<svg viewBox="30 10 140 140" width="30" height="30" aria-hidden="true" style="--o:${OWLS[w].o}">` + HEAD + sq(0) + sq(1) + (w ? HACHI : '') + mouth(24, 28) + (w ? BOW : '') + '</svg>';

function mount(o) {
  const btn = o.btn || document.createElement('button'), layer = o.layer, live = new Map(); let last = -1e9, raf = 0, panel = null, back = null;
  btn.classList.add('tse-btn'); btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Gửi emote'); btn.title = 'Gửi emote'; btn.innerHTML = face(owl());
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
    const g = panel.querySelector('.g'); g.innerHTML = ''; panel.querySelectorAll('[data-owl]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.owl === owl()));
    LIST.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'e' + (m.tease ? ' z' : ''); b.dataset.i = i; b.title = m.vi; b.setAttribute('role', 'menuitem'); b.append(node(i, { still: true, say: false, who: owl() }), m.t); g.append(b); });
  }
  function open(byKey) {
    if (!panel) {
      panel = document.createElement('div'); panel.className = 'tse-panel'; panel.hidden = true; document.body.append(panel);
      panel.addEventListener('mousedown', e => { if (!e.target.closest('label,input')) e.preventDefault(); });
      panel.addEventListener('click', e => { const o_ = e.target.closest('[data-owl]'); if (o_) { e.stopPropagation(); owl(+o_.dataset.owl); btn.querySelector('svg').outerHTML = face(owl()); fill(); return; } const b = e.target.closest('.e'); if (b) { e.stopPropagation(); fire(+b.dataset.i); } });
      panel.addEventListener('change', e => { if (e.target.classList.contains('tse-mute')) { o.setMuted(e.target.checked); if (e.target.checked) live.forEach((x, key) => { if (!x.mine) drop(key); }); } });
      const act = on => e => { const b = e.target.closest && e.target.closest('.e'); if (!b || CALM) return; b.firstChild.className = b.firstChild.className.replace(/tse-(on tse-loop|still)/, on ? 'tse-on tse-loop' : 'tse-still'); };
      ['pointerover', 'focusin'].forEach(t => panel.addEventListener(t, act(1))); ['pointerout', 'focusout'].forEach(t => panel.addEventListener(t, act(0)));
    }
    back = document.activeElement; const title = o.title && o.title();
    panel.innerHTML = (title ? `<p class="cap_">${title}</p>` : '') + (o.top ? o.top() : '') + `<div class="ow2" role="group" aria-label="Chọn cú của bạn">${OWLS.map((w, k) => `<button type="button" data-owl="${k}">${face(k)}${w.n}</button>`).join('')}</div>` + '<div class="g" role="menu"></div>' + (o.setMuted ? `<label class="mute"><input type="checkbox" class="tse-mute" ${o.muted() ? 'checked' : ''}>Ẩn emote của người khác</label>` : '');
    const g = panel.querySelector('.g'); fill();
    if (o.ready) o.ready(panel); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); place();
    if (byKey) g.firstChild.focus();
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
window.TSEmote = { has, base, who, owl, foe, LIST, HAND, GAP, DUR, node, mount, sound, reply, pick, calm: CALM };
})();
