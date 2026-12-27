/* The Standard: Chiioo and Hachimi, the two pixel owls. One file for every page that shows them.
   Drawing ported from the design system (Chiioo.jsx, Hachimi.jsx); the four small scenes share the owls' pixel size.

   makeOwl(host, size, opts)            one owl: { el, setPose, flapBurst, hop, lookAt, freeze, setLabel }
   Owls.stage(el, { scene, talk })      both owls in a scene, talking to each other: scene is study, class, map or river
   Owls.coach(root, { onAnswer })       an owl reacts next to every answer that gets a .fb.ok, .fb.no or .fb.bad
   Owls.done(ratio, extra)              both owls celebrate the end of an exercise
   Everything stands still when the device asks for reduced motion or the site's motion switch is off. */
(function(){
  const CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('anim-paused');
  const ACTIVITIES = ['study', 'think', 'sing', 'eat', 'wave', 'study', 'cheer', 'surprised'];
  const lang = () => (document.documentElement.lang || '').toLowerCase().startsWith('en') ? 'en' : 'vi';
  function ensureKeyframes() {
    if (document.getElementById('pxav-kf3')) return;
    const s = document.createElement('style'); s.id = 'pxav-kf3'; s.textContent = CSS; document.head.appendChild(s);
  }
  // X body · A accent · e eye (fills on blink) · abcd eye cells a pupil can occupy · L/R ear tips (twitch)
  // W wing shown at rest, hidden while flapping · U wing hidden at rest, shown while flapping
  const POSES = {
    default: { glance: 1, blink: 1, flap: 1, bob: 2.4, grid: ['..L......R..', '..XX....XX..', '..XXXXXXXX..', '.XXXXXXXXXX.', '.XXabXXabXX.', '.XXcdXXcdXX.', '.XXXXXXXXXX.', 'XXXXXAAXXXXX', 'WXXXXXXXXXXW', '.XXXXXXXXXX.', '...A....A...'] },
    wave: { glance: 1, blink: 1, flap: 3, bob: 2.4, grid: ['..L......R.W', '..XX....XX.W', '..XXXXXXXX.W', '.XXXXXXXXXXW', '.XXabXXabXX.', '.XXcdXXcdXX.', '.XXXXXXXXXX.', 'XXXXXAAXXXXU', 'XXXXXXXXXXXU', '.XXXXXXXXXX.', '...A....A...'] },
    cheer: { glance: 0, blink: 0, flap: 4, bob: 1.2, grid: ['W.L......R.W', 'W.XX....XX.W', 'W.XXXXXXXX.W', 'WXXXXXXXXXXW', '.XXeeXXeeXX.', '.XXXXXXXXXX.', '.XXXXXXXXXX.', 'UXXXXAAXXXXU', 'UXXXXAAXXXXU', '.XXXXXXXXXX.', '...A....A...'] },
    think: { glance: 0, blink: 1, flap: 0, bob: 3.2, grid: ['..L......R..', '..XX....XX..', '..XXXXXXXX..', '.XXXXXXXXXX.', '.XXeXXXeXXX.', '.XXeeXXeeXX.', '.XXXXXXXXXX.', 'XXXXXAAXXXXX', 'XXXXAAXXXXXX', '.XXXXXXXXXX.', '...A....A...'] },
    surprised: { glance: 1, blink: 1, flap: 1, bob: 2.4, grid: ['..L......R..', '..XX....XX..', '..XXXXXXXX..', '.XXabXXabXX.', '.XXeeXXeeXX.', '.XXcdXXcdXX.', '.XXXXXXXXXX.', 'XXXXXAAXXXXX', 'WXXXXAAXXXXW', '.XXXXXXXXXX.', '...A....A...'] },
    sleep: { glance: 0, blink: 0, flap: 0, bob: 4, grid: ['..........A.', '.LX......XRA', '.XXXXXXXXXXA', '.XXXXXXXXXX.', '.XXXXXXXXXX.', '.XXeeXXeeXX.', '.XXXXXXXXXX.', 'XXXXXAAXXXXX', 'XXXXXXXXXXXX', '.XXXXXXXXXX.', '...A....A...'] },
    mad: { glance: 0, blink: 0, flap: 0, bob: 2.4, ms: 200, frames: [['M.L......R..','.MXX....XX..','..XXXXXXXX..','.XGGXXXXGGX.','.XXeGXXGeXX.','.XXeXXXXeXX.','.XXXXXXXXXX.','XXXXXAAXXXXX','XXXXXAAXXXXX','.XXXXXXXXXX.','...A....A...'],['..L......R.M','..XX....XXM.','..XXXXXXXX..','.XGGXXXXGGX.','.XXeGXXGeXX.','.XXeXXXXeXX.','.XXXXXXXXXX.','XXXXXAAXXXXX','XXXXXAAXXXXX','.XXXXXXXXXX.','...A....A...']] }
  };
  // poses with several frames, built from a base grid so the file stays small
  const base = POSES.default.grid, rest = ['..L......R..','..XX....XX..','..XXXXXXXX..','.XXXXXXXXXX.','.XXeeXXeeXX.','.XXXXXXXXXX.','.XXXXXXXXXX.','XXXXXAAXXXXX'];
  const eatA = base.slice(0,8).concat(['WXXXXAAGXXXW','.XXXXXXGXXX.','...A....A...']), eatB = base.slice(0,8).concat(['WXXXXXXGXXXW','.XXXXXXXXXX.','...A....A...']);
  const chewA = rest.concat(['WXXXXAAXXXXW','.XXXXXXXXXX.','...A....A...']), chewB = rest.concat(['WXXXXXXXXXXW','.XXXXXXXXXX.','...A....A...']);
  POSES.eat = { glance: 0, blink: 1, flap: 0, bob: 2.4, ms: 340, frames: [eatA, eatA, eatB, chewA, chewB, chewA, chewB, chewA, chewB, chewB] };
  POSES.sing = { glance: 0, blink: 0, flap: 1, bob: 0.84, ms: 420, frames: [['..L......R.A','..XX....XX.A','..XXXXXXXXAA','.XXXXXXXXXX.','.XXeeXXeeXX.','.XXXXXXXXXX.','.XXXXXXXXXX.','XXXXXAAXXXXX','WXXXXAAXXXXW','.XXXXXXXXXX.','...A....A...'],['.AL......R..','.AXX....XX..','AAXXXXXXXX..','.XXXXXXXXXX.','.XXeeXXeeXX.','.XXXXXXXXXX.','.XXXXXXXXXX.','XXXXXAAXXXXX','WXXXXXXXXXXW','.XXXXXXXXXX.','...A....A...']] };
  const book = rest.concat(['WXBBBGGBBBXW','.XGGGGGGGGX.','...A....A...']), turn = rest.slice(0,7).concat(['XXXXXAABBXXX','WXBBBGGXXBXW','.XGGGGGGGGX.','...A....A...']);
  POSES.study = { glance: 0, blink: 1, flap: 0, bob: 3.6, ms: 320, frames: [book,book,book,book,book,book,book,book,book,turn,book,book] };

  // mascot colours are fixed (they never follow the page theme); mixes precomputed from the v2 tokens
  const MASCOT = { coral:'#d97757', coralActive:'#c6613f', amber:'#e8a55a', owlTeal:'#5db8a6', ink:'#14203a', onDark:'#f5f2ea', white:'#ffffff', pink:'#f4a3c0', pinkDeep:'#e27fa3', rose:'#ff6f9e', peach:'#ffb58a', plum:'#3e1d3b' };
  const TONES = {
    coral: { body: MASCOT.coral, accent: MASCOT.amber, detail: MASCOT.ink, belly: '#ebab97', wing: MASCOT.coralActive, face: '#e4967c' },
    teal: { body: MASCOT.owlTeal, accent: MASCOT.amber, detail: MASCOT.ink, belly: '#a2d5c9', wing: '#489183', face: '#88c9bb' },
    amber: { body: MASCOT.amber, accent: MASCOT.coral, detail: MASCOT.ink, belly: '#f3cba2', wing: '#be8648', face: '#efbd88' },
    ink: { body: MASCOT.ink, accent: MASCOT.coral, detail: MASCOT.amber, belly: '#4d586d', wing: '#2b374f', face: '#333f57' },
    pink: { body: MASCOT.pink, accent: MASCOT.peach, detail: MASCOT.plum, belly: '#fcd1df', wing: MASCOT.pinkDeep, face: '#fac2d5', blush: MASCOT.rose },
    cream: { body: MASCOT.onDark, accent: MASCOT.coral, detail: MASCOT.ink, belly: '#ebdbc2', wing: '#d1d3c6', face: '#f0e8d8' }
  };
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  Object.values(TONES).forEach(t => { t.lit = mix(t.body, '#ffffff', .2); t.shade = mix(t.body, '#000000', .13); t.chest = mix(t.belly, t.body, .55); });
  const BLUSH = '#f7a3a5', MAD_MARK = '#d73431';
  const THEME_INK = { kawaii: { H: MASCOT.rose, C: MASCOT.pinkDeep } };
  // Styles overlay the pose grid. G glasses/detail · S scarf (accent) · B belly feathers
  const put = (g, r, c, ch) => { if (g[r][c] === '.' && ch !== 'A') return; g[r] = g[r].slice(0, c) + ch + g[r].slice(c + 1); };
  const keepWings = (src, g) => g.map((row, r) => row.split('').map((ch, c) => ('WU'.includes(src[r][c]) ? src[r][c] : ch)).join(''));
  const STYLES = {
    classic: g => g,
    scholar: g => { [[4, 2], [5, 2], [4, 9], [5, 9], [4, 5], [4, 6], [6, 3], [6, 4], [6, 7], [6, 8]].forEach(([r, c]) => put(g, r, c, 'G')); return g; },
    graduate: g => { g[0] = '.GGGGGGGGGG.'; g[1] = '...GGGGGG.A.'; g[2] = g[2].slice(0, 10) + 'A' + g[2].slice(11); return g; },
    tufted: g => { g[0] = '.L........R.'; g[1] = '.XX......XX.'; return g; },
    cozy: g => { for (let c = 1; c <= 10; c++) put(g, 9, c, 'S'); g[10] = '...A....ASS.'; return g; },
    feathered: g => { [[8, 4], [8, 7], [9, 5], [9, 6], [9, 3], [9, 8]].forEach(([r, c]) => put(g, r, c, 'B')); return g; },
    kawaii: g => g // lashes, bigger blush and the bow are drawn at full resolution in hires()
  };
  const EYE = 'eabcd';
  // 12x11 pose -> 24x22: upscale, chamfer the silhouette, round + sparkle the eyes, blush, round beak, belly
  function hires(fr, mad, pose, kawaii) {
    const happy = pose === 'cheer' || pose === 'sing', sleepy = pose === 'sleep' || pose === 'study';
    const g = []; fr.forEach(r => { const row = r.split('').flatMap(ch => [ch, ch]); g.push(row, row.slice()); });
    const s = g.map(r => r.map(ch => (EYE.includes(ch) ? 'E' : ch)));
    const sa = (r, c) => (s[r] && s[r][c]) || '.';
    const H = g.length, W = g[0].length, seen = {}, groups = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (s[r][c] === 'E' && !seen[r + ',' + c]) {
      const st = [[r, c]]; seen[r + ',' + c] = 1; const cells = [];
      while (st.length) { const [y, x] = st.pop(); cells.push([y, x]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dy, dx]) => { const k = (y + dy) + ',' + (x + dx); if (sa(y + dy, x + dx) === 'E' && !seen[k]) { seen[k] = 1; st.push([y + dy, x + dx]); } }); }
      const ys = cells.map(a => a[0]), xs = cells.map(a => a[1]);
      groups.push({ cells, top: Math.min(...ys), bot: Math.max(...ys), left: Math.min(...xs), right: Math.max(...xs) });
    }
    const out = s.map(r => r.slice());
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (s[r][c] === 'X') {
      const u = sa(r - 1, c) === '.', d = sa(r + 1, c) === '.', l = sa(r, c - 1) === '.', rt = sa(r, c + 1) === '.';
      if ((u && l) || (u && rt) || (d && l) || (d && rt)) out[r][c] = '.';
    }
    groups.forEach(o => {
      const big = o.bot - o.top >= 3;
      o.cells.forEach(([r, c]) => {
        const u = sa(r - 1, c) !== 'E', d = sa(r + 1, c) !== 'E', l = sa(r, c - 1) !== 'E', rt = sa(r, c + 1) !== 'E';
        if (big && ((u && l) || (u && rt) || (d && l) || (d && rt))) out[r][c] = 'X';
        else out[r][c] = d ? 'N' : 'E';
      });
      if (big) {
        out[o.top + 1][o.left + 1] = 'K';
        for (let r = o.top - 1; r <= o.bot + 1; r++) for (let c = o.left - 1; c <= o.right + 1; c++) {
          const corner = (r === o.top - 1 || r === o.bot + 1) && (c === o.left - 1 || c === o.right + 1);
          if (!corner && out[r] && out[r][c] === 'X') out[r][c] = 'D';
        }
      } else if ((happy || sleepy) && o.bot - o.top === 1 && o.right - o.left >= 3) {
        for (let c = o.left; c <= o.right; c++) {
          const edge = c === o.left || c === o.right;
          out[o.top][c] = (edge !== happy) ? 'N' : 'X';
          out[o.bot][c] = (edge !== happy) ? 'X' : 'N';
        }
      }
    });
    if (!mad) {
      const bigs = groups.filter(o => o.bot - o.top >= 3).sort((a, b) => a.left - b.left);
      if (bigs.length === 2) {
        const [L, R] = bigs;
        const blush = [[L.bot + 1, L.left - 3], [L.bot + 1, L.left - 2], [R.bot + 1, R.right + 2], [R.bot + 1, R.right + 3]];
        if (kawaii) blush.push([L.bot + 2, L.left - 3], [L.bot + 2, L.left - 2], [L.bot + 1, L.left - 1], [R.bot + 2, R.right + 2], [R.bot + 2, R.right + 3], [R.bot + 1, R.right + 1]);
        blush.forEach(([r, c]) => { if (out[r] && (out[r][c] === 'X' || out[r][c] === 'D')) out[r][c] = 'P'; });
        if (kawaii) [[L.top, L.left - 1], [L.top - 1, L.left - 2], [L.top + 1, L.left - 2], [R.top, R.right + 1], [R.top - 1, R.right + 2], [R.top + 1, R.right + 2]].forEach(([r, c]) => { if (out[r] && out[r][c] !== '.' && out[r][c] !== undefined) out[r][c] = 'Q'; });
      }
    }
    for (let r = 0; r < H - 1; r++) for (let c = 1; c < W - 3; c++) {
      if (s[r][c] === 'A' && s[r][c + 1] === 'A' && s[r][c + 2] === 'A' && s[r][c + 3] === 'A' && s[r][c - 1] === 'X' && s[r][c + 4] === 'X' && s[r + 1][c] === 'A' && sa(r + 2, c) === 'X') { out[r + 1][c] = 'X'; out[r + 1][c + 3] = 'X'; }
    }
    if (!mad) [[16, 9, 14], [17, 8, 15], [18, 8, 15], [19, 9, 14]].forEach(([r, a, b]) => { for (let c = a; c <= b; c++) if (out[r] && out[r][c] === 'X') out[r][c] = 'B'; });
    if (kawaii) {
      const top = out.findIndex(row => row.slice(7, 17).some(ch => ch !== '.'));
      const BOW = ['H.....H', 'HHH.HHH', 'HHHCHHH', 'HHH.HHH', 'H.....H'];
      const r0 = Math.max(0, top - 3);
      BOW.forEach((row, i) => row.split('').forEach((ch, j) => { const r = r0 + i, c = 9 + j; if (ch !== '.' && out[r] && !'ENKQ'.includes(out[r][c])) out[r][c] = ch; }));
    }
    // light from the upper left: V lit edge, Z shaded edge, T chest feathers
    const at = (r, c) => (out[r] && out[r][c]) || '.';
    const lit = out.map((row, r) => row.map((ch, c) => ch !== 'X' ? ch : at(r + 1, c) === '.' || at(r, c + 1) === '.' || at(r, c + 2) === '.' ? 'Z' : at(r - 1, c) === '.' || at(r, c - 1) === '.' ? 'V' : ch));
    if (pose !== 'study' && !mad) [[17, 9], [17, 14], [18, 11], [18, 12], [19, 10], [19, 13]].forEach(([r, c]) => { if (lit[r] && lit[r][c] === 'B') lit[r][c] = 'T'; });
    return lit.map(r => r.join(''));
  }
  const LINES = {
    Chiioo: {
      en: ['Whooo needs coffee? Grammar wakes me up.', 'I read this rule twice. Once for fun.', 'Owl be honest: this part is important.', 'Write it down. My memory is bird sized.', 'Rule first, then practice. Then snacks.', 'I made this mistake once. Learn from me.', 'Grammar is just patterns. Owls love patterns.', 'Confused? Nod wisely. It works for me.', 'Ask a question. I promise not to hoot.'],
      vi: ['Ai cần cà phê chứ? Ngữ pháp là đủ tỉnh rồi.', 'Mình đọc quy tắc này hai lần. Một lần cho vui.', 'Nói thật nhé: phần này quan trọng lắm.', 'Ghi lại đi. Trí nhớ của cú nhỏ xíu à.', 'Học quy tắc trước, rồi luyện tập. Rồi ăn vặt.', 'Mình từng mắc lỗi này. Học từ mình nhé.', 'Ngữ pháp chỉ là các mẫu lặp lại. Cú mê mẫu lắm.', 'Bối rối à? Cứ gật gù ra vẻ hiểu. Mình hay làm vậy.', 'Cứ hỏi đi. Mình hứa không kêu ầm lên đâu.']
    },
    Hachimi: {
      en: ["Hehe, this rule is my favourite. Don't tell!", 'Verbs are like snacks. Collect them all!', 'Blink twice if you get it. Like this!', 'I put a bow on this grammar point.', 'Mistakes are cute. Fixing them is cuter.', 'Say it out loud! Your mouth needs practice too.', 'Pink pen, highlight, done. So pretty!', 'One more example and I will happy dance.', 'Chiioo explained it. I made it adorable.', "You're doing great! Have a pretend cookie."],
      vi: ['Hihi, quy tắc này mình thích nhất. Đừng nói ai nha!', 'Động từ giống đồ ăn vặt. Gom hết đi nào!', 'Hiểu rồi thì chớp mắt hai cái. Như mình nè!', 'Mình thắt nơ cho điểm ngữ pháp này rồi.', 'Sai cũng dễ thương. Sửa lỗi còn dễ thương hơn.', 'Đọc to lên nào! Miệng cũng cần luyện tập mà.', 'Bút hồng, tô sáng, xong. Đẹp ghê!', 'Thêm một ví dụ nữa là mình nhảy múa luôn.', 'Chiioo giải thích. Mình làm nó đáng yêu hơn.', 'Bạn làm tốt lắm! Tặng bạn một chiếc bánh tưởng tượng.']
    }
  };
  const BUBBLE_TONES = {
    owl: { bg: MASCOT.onDark, border: MASCOT.ink, text: MASCOT.ink, dot: '#4f596d' },
    pink: { bg: '#feeef3', border: MASCOT.pinkDeep, text: MASCOT.plum, dot: MASCOT.pinkDeep }
  };
  const EASE_OUT = 'cubic-bezier(.22,.8,.3,1)';
  const hopFrames = (cell, big) => [
    { transform: 'none' },
    { transform: 'translateY(' + cell * 0.25 + 'px) scale(1.08,.9)', offset: 0.16 },
    { transform: 'translateY(' + -cell * (big ? 2 : 1.4) + 'px) scale(.95,1.06)', offset: 0.5 },
    { transform: 'translateY(' + cell * 0.15 + 'px) scale(1.06,.93)', offset: 0.82 },
    { transform: 'none' }
  ];
  function makeOwl(host, size, opts) {
    opts = opts || {};
    ensureKeyframes();
    const reduced = CALM();
    const name = opts.name || 'Chiioo';
    const tone = TONES[opts.tone] || (name === 'Hachimi' ? TONES.pink : TONES.coral);
    const variant = STYLES[opts.variant] ? opts.variant : (name === 'Hachimi' ? 'kawaii' : 'classic');
    const kawaii = variant === 'kawaii';
    const blinkMs = opts.blinkMs || (name === 'Hachimi' ? 3000 : 4500);
    const temper = opts.temper == null ? 5 : opts.temper;
    const dpr = Math.min(3, window.devicePixelRatio || 1), px = size / 24, cellPx = size / 12;

    const wrap = document.createElement('span'); wrap.className = 'pxav-wrap';
    const root = document.createElement('canvas');
    root.width = Math.round(size * dpr); root.height = Math.round(px * 22 * dpr);
    root.setAttribute('role', 'img'); root.setAttribute('data-pxav', ''); root.className = 'owl';
    root.setAttribute('aria-label', opts.label || (name + ' the owl'));
    root.style.cssText = 'display:block;width:' + size + 'px;height:' + (px * 22) + 'px;--pxc:' + cellPx + 'px;flex:none;cursor:' + (opts.interactive === false ? 'default' : 'pointer') + ';image-rendering:pixelated;transform-origin:50% 100%';
    wrap.append(root); host.replaceChildren(wrap);
    const ctx = root.getContext('2d'), cell = root.width / 24;

    const cycling = !!opts.cycle;
    let actIdx = Math.max(0, ACTIVITIES.indexOf(opts.pose || 'default'));
    let basePose = opts.pose || 'default', pose = cycling ? ACTIVITIES[actIdx] : basePose;
    let mad = false, frame = 0, closed = false, flap = false, look = 'center', twitch = null, hopping = false, onScreen = true, lastKey = '';
    let dead = false, eyesOn = false;
    const T = { frame: null, act: null, madT: null, hopT: null, blink: [], idle: [] };
    const curPose = () => mad ? 'mad' : pose;
    const cache = {};
    const framesFor = p => cache[p] || (cache[p] = (POSES[p].frames || [POSES[p].grid]).map(fr => hires(keepWings(fr, STYLES[variant](fr.slice())), p === 'mad', p, kawaii).join('')));
    function colour(ch) {
      const c = tone;
      if (ch === 'B' && curPose() === 'study') return MASCOT.white;
      if (ch === 'G' && curPose() === 'study') return '#2a9d8f';
      switch (ch) {
        case 'X': return c.body;
        case 'V': return c.lit;
        case 'Z': return c.shade;
        case 'T': return c.chest;
        case 'A': case 'S': return c.accent;
        case 'G': case 'Q': case 'N': return c.detail;
        case 'B': return c.belly;
        case 'P': return c.blush || BLUSH;
        case 'M': return MAD_MARK;
        case 'H': case 'F': case 'C': case 'Y': return (THEME_INK[variant] || {})[ch] || c.accent;
        case 'L': case 'R': return twitch === ch ? null : c.body;
        case 'D': return c.face;
        case 'W': return flap ? null : c.wing;
        case 'U': return flap ? c.wing : null;
        case 'K': return closed ? (c.face || c.body) : MASCOT.onDark;
        case 'E': return closed ? (c.face || c.body) : c.detail;
      }
      return null;
    }
    function paint() {
      const p = curPose(), fr = framesFor(p), grid = fr[frame % fr.length], P = POSES[p];
      const sh = P.glance ? (look === 'left' ? [-1, 0] : look === 'right' ? [1, 0] : look === 'up' ? [0, -1] : [0, 0]) : [0, 0];
      const key = p + '|' + (frame % fr.length) + '|' + closed + '|' + flap + '|' + look + '|' + twitch;
      if (key !== lastKey) {
        lastKey = key; ctx.clearRect(0, 0, root.width, root.height);
        const dot = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x * cell), Math.floor(y * cell), Math.ceil(cell), Math.ceil(cell)); };
        const moved = sh[0] || sh[1], eyes = [];
        for (let i = 0; i < grid.length; i++) {
          const ch = grid[i], col = colour(ch); if (!col) continue;
          const x = i % 24, y = (i / 24) | 0;
          if (ch === 'E' || ch === 'N' || ch === 'K') { eyes.push([x, y, col]); if (moved) dot(x, y, tone.face || tone.body); }   // a glancing eye leaves face colour behind, not a hole
          else dot(x, y, col);
        }
        eyes.forEach(([x, y, col]) => dot(x + sh[0], y + sh[1], col));
      }
      const an = reduced ? 'none' : mad ? 'pxav-shake 180ms steps(3,jump-none) infinite' : (!hopping && onScreen) ? 'pxav-bob ' + (P.bob || 2.4) + 's ease-in-out infinite' : 'none';
      if (root.dataset.an !== an) { root.style.animation = an; root.dataset.an = an; }
    }
    const live = () => onScreen && !document.hidden;
    const clearAll = list => { list.forEach(x => { clearTimeout(x); clearInterval(x); }); list.length = 0; };

    function startFrames() { clearInterval(T.frame); frame = 0; const P = POSES[curPose()]; if (P.frames && !reduced && onScreen) T.frame = setInterval(() => { if (!live()) return; frame++; paint(); }, P.ms || 320); }
    function startBlink() {
      clearAll(T.blink); if (reduced || !onScreen) return;
      const once = at => { T.blink.push(setTimeout(() => { if (!POSES[curPose()].blink) return; closed = true; paint(); }, at)); T.blink.push(setTimeout(() => { closed = false; paint(); }, at + 140)); };
      const next = () => { once(0); if (Math.random() < 0.2) once(260); T.blink.push(setTimeout(next, blinkMs * (0.6 + Math.random() * 0.8))); };
      T.blink.push(setTimeout(next, 1200 + Math.random() * 1500));
    }
    function startIdle() {
      clearAll(T.idle); if (reduced || !onScreen) return;
      const later = (fn, ms) => T.idle.push(setTimeout(fn, ms));
      const loop = () => {
        const P = POSES[curPose()], acts = [];
        if (P.glance && !eyesOn) acts.push('glance', 'glance');
        acts.push('twitch'); for (let i = 0; i < (P.flap || 0); i++) acts.push('flap');
        const a = acts[Math.floor(Math.random() * acts.length)];
        if (!mad && !hopping) {
          if (a === 'glance') { look = ['left', 'right', 'up'][Math.floor(Math.random() * 3)]; paint(); later(() => { if (!eyesOn) look = 'center'; paint(); }, 900 + Math.random() * 700); }
          else if (a === 'twitch') { const e = Math.random() < 0.5 ? 'L' : 'R'; twitch = e; paint(); later(() => { twitch = null; paint(); }, 140); later(() => { twitch = e; paint(); }, 280); later(() => { twitch = null; paint(); }, 420); }
          else flapBurst(6, pose === 'wave' ? 180 : 110);
        }
        later(loop, (pose === 'cheer' ? 1200 : 2200) + Math.random() * 2600);
      };
      later(loop, 1200);
    }
    function startCycle() {
      clearInterval(T.act); if (!cycling || reduced || !onScreen) return;
      T.act = setInterval(() => { if (!live() || mad) return; hop(220); actIdx = (actIdx + 1) % ACTIVITIES.length; pose = ACTIVITIES[actIdx]; lastKey = ''; startFrames(); paint(); }, opts.activityMs || 9000);
    }
    function setPose(p) { if (!POSES[p] || p === 'mad') p = 'default'; pose = p; basePose = p; lastKey = ''; startFrames(); paint(); }
    function flapBurst(n, ms) { if (reduced) return; let k = 0; const t = setInterval(() => { flap = !flap; paint(); if (++k >= (n || 6)) { clearInterval(t); flap = false; paint(); } }, ms || 110); }
    function hop(ms, big) {
      clearTimeout(T.hopT); hopping = true;
      if (big) { closed = true; flap = true; }
      paint();
      if (root.animate && !reduced) root.animate(hopFrames(cellPx, big), { duration: ms + 200, easing: EASE_OUT });
      T.hopT = setTimeout(() => { hopping = false; if (big) { closed = false; flap = false; } paint(); }, ms + 200);
    }


    // poke it 5 times quickly and it gets mad for a moment
    let clicks = [];
    function getMad() { clearTimeout(T.madT); mad = true; lastKey = ''; startFrames(); paint(); if (opts.onPoke) opts.onPoke(true); T.madT = setTimeout(() => { mad = false; clicks = []; lastKey = ''; if (!dead) { startFrames(); paint(); } }, 3200); }
    function poke() {
      if (mad) { getMad(); return; }
      const now = Date.now(); clicks = clicks.filter(t => now - t < 2500).concat(now);
      if (temper > 0 && clicks.length >= temper) { clicks = []; getMad(); }
      else { hop(260, true); if (opts.onPoke) opts.onPoke(false); }
    }
    if (opts.interactive !== false) {
      root.addEventListener('click', poke);
      if (opts.onPoke) { root.tabIndex = 0; root.setAttribute('role', 'button'); root.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } }); }
    }
    // look at a point of the screen, or back to the middle; null hands the eyes back to the idle glances
    function lookAt(x, y) {
      let l = 'center'; eyesOn = x != null;
      if (eyesOn) {
        const b = root.getBoundingClientRect(), dx = x - (b.left + b.width / 2), dy = y - (b.top + b.height * .4);
        if (Math.hypot(dx, dy) > b.width * .35) l = Math.abs(dx) > Math.abs(dy) * .7 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'center';
      }
      if (l !== look) { look = l; paint(); }
    }

    // only animate while on screen
    function wake() { if (dead) return; startFrames(); startBlink(); startIdle(); startCycle(); paint(); }
    function sleep() { clearInterval(T.frame); clearInterval(T.act); clearAll(T.blink); clearAll(T.idle); look = 'center'; twitch = null; closed = false; paint(); }
    let io = null;
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(es => es.forEach(e => { const was = onScreen; onScreen = e.isIntersecting; if (onScreen && !was) wake(); else if (!onScreen && was) sleep(); })); io.observe(root); }
    // stop for good and stay as a picture
    function freeze() { dead = true; if (io) io.disconnect(); onScreen = false; sleep(); root.style.cursor = 'default'; }
    paint(); wake();
    return { el: root, wrap, name, setPose, flapBurst, hop, lookAt, freeze, setLabel: t => root.setAttribute('aria-label', t), get pose() { return curPose(); } };
  }

  /* ---------- styles ---------- */
  var CSS = `
@keyframes pxav-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(calc(var(--pxc)*-1))}75%{transform:translateX(var(--pxc))}}
@keyframes pxav-bob{0%,100%{transform:none}50%{transform:translateY(calc(var(--pxc)*-.12)) scale(.985,1.035)}}
@keyframes pxav-dot{0%,100%{transform:translateY(0);opacity:.45}40%{transform:translateY(-35%);opacity:1}}
@keyframes ow-rock{0%,100%{transform:rotate(-1.2deg)}50%{transform:translateY(4px) rotate(1.2deg)}}
@keyframes ow-sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes ow-pop{0%{opacity:0;transform:scale(.6)}65%{opacity:1;transform:scale(1.04)}100%{transform:none}}
.pxav-wrap{position:relative;display:inline-flex;flex:none;vertical-align:bottom}
.pxav-wrap canvas:focus-visible{outline:3px solid #1d4fa8;outline-offset:3px;border-radius:8px}
.ostage.ow{display:block;padding:0;min-height:0;height:calc(var(--u)*62);overflow:hidden}
.ostage.ow::after{content:none}
.ow>canvas.bg{position:absolute;left:50%;top:0;margin-left:calc(var(--bw)*-.5);width:var(--bw);height:100%;image-rendering:pixelated;z-index:0}
.ow .ow-pair{position:absolute;left:0;right:0;bottom:calc(var(--u)*4);display:flex;justify-content:center;gap:calc(var(--u)*14);z-index:2}
.ow .boat{position:absolute;left:50%;bottom:0;margin-left:calc(var(--u)*-32);width:calc(var(--u)*64);display:flex;justify-content:center;gap:calc(var(--u)*3);padding-bottom:calc(var(--u)*6);transform-origin:50% 90%;z-index:2;animation:ow-rock 5.2s ease-in-out infinite}
.ow .boat>svg{position:absolute;left:0;bottom:0;width:100%;height:auto;pointer-events:none;overflow:visible}
.ow .boat>span{position:relative}.ow .hull{z-index:1}
.ow .w1{fill:#a5643f}.ow .w2{fill:#7d4630}.ow .w3{fill:#5c3127}.ow .w4{fill:#c98a57}.ow .w5{fill:#3b1f20}.ow .la{fill:#d97757}.ow .lit{fill:#ffe0a6}
.ow .sway{transform-box:fill-box;transform-origin:50% 0;animation:ow-sway 2.6s ease-in-out infinite alternate}
.ow-bub{position:absolute;z-index:4;pointer-events:none;box-sizing:border-box;max-width:min(330px,calc(100% - 24px));width:max-content;padding:8px 12px;border:3px solid var(--bb);background:var(--bg);color:var(--bt);box-shadow:3px 3px 0 var(--bb);border-radius:9px;font:600 var(--fs,17px)/1.32 var(--sans,var(--font-sans,"Barlow",system-ui,sans-serif));text-align:left;text-wrap:balance;letter-spacing:0;text-transform:none;animation:ow-pop .32s cubic-bezier(.22,.8,.3,1) both}
.ow-bub>.t{position:absolute;box-sizing:content-box;background:var(--bg);border:3px solid var(--bb);border-top:0;width:9px;height:9px;top:100%;left:var(--tx)}
.ow-bub>.t+.t{width:5px;height:5px;top:calc(100% + 9px);left:calc(var(--tx) + var(--td))}
.ow-bub .d{display:inline-flex;gap:4px}.ow-bub .d i{width:6px;height:6px;border-radius:50%;background:var(--bd);animation:pxav-dot .9s infinite}.ow-bub .d i:nth-child(2){animation-delay:.15s}.ow-bub .d i:nth-child(3){animation-delay:.3s}
.ow-bub .h{visibility:hidden}
.ow-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.fb.ow-fb{position:relative;min-height:46px;padding-left:60px!important}
.ow-fb>.ow-c{position:absolute;left:4px;top:4px}
.ow-fb>.ow-line{display:block;font-weight:600;margin-bottom:2px}
.ow-done{position:relative;display:flex;align-items:flex-end;gap:14px;margin:20px 0;padding:18px 20px 0;border-radius:18px;background:var(--stage,var(--card,#fffaf2));color:var(--ink,#4a2a20);overflow:hidden}
.ow-done .two{display:flex;gap:4px;flex:none}
.ow-done p{margin:0;padding-bottom:18px;font:600 17px/1.4 var(--sans,var(--font-sans,"Barlow",system-ui,sans-serif));align-self:center}
.ow-done i{position:absolute;top:-12px;width:8px;height:8px;animation:ow-fall 2.6s linear infinite}
@keyframes ow-fall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(190px) rotate(300deg)}}
.ow-lesson{border-radius:20px;margin:18px 0 8px}
@media (max-width:460px){.ow-done{flex-direction:column;align-items:center;text-align:center}.ow-done p{order:-1;padding:0 0 4px}}
html.anim-paused .ow *,html.anim-paused .ow-bub,html.anim-paused .ow-done i{animation:none!important}
@media (prefers-reduced-motion:reduce){[data-pxav],.ow *,.ow-bub,.ow-bub *,.ow-done i{animation:none!important}}
@media print{.ow,.ow-done,.ow-c{display:none!important}}
`;

  /* ---------- the scenes: W by 62 owl pixels, floor from row 55 ---------- */
  const DAY = { wall: '#f8e3bf', wall2: '#efcf9e', rail: '#d9a86c', floor: '#c58a58', floor2: '#b0754a', wood: '#8a4f33', wood2: '#6d3b28', paper: '#fff7e6', ink: '#4a2a20', blue: '#1d4fa8', blue2: '#7fa8dd', sky: '#bfe0ee', sky2: '#e3f1ee', hill: '#6fa37f', hill2: '#4f8567', board: '#1f5a4c', board2: '#2b6e5e', red: '#a62639', gold: '#e8a55a', leaf: '#4f8f5c', leaf2: '#3b7349', sea: '#a9d3dd', land: '#e6c98f', sun: '#ffd76a' };
  const NIGHT = Object.assign({}, DAY, { wall: '#4a2f27', wall2: '#3c251e', rail: '#7a4c36', floor: '#6b4231', floor2: '#5a3627', wood: '#8a553a', wood2: '#5e3526', paper: '#f1e2c4', sky: '#16264a', sky2: '#27406f', hill: '#28505a', hill2: '#1d3d49', board: '#173f38', board2: '#205147', sea: '#3f6f88', land: '#c9a86e', sun: '#fff1c9', blue2: '#5f8ac8' });
  const F = { S: '74717', P: '75744', E: '74747', A: '75755', K: '55655', U: '55557', '!': '22202', H: '55755', I: '72227', O: '75557', L: '44447', B: '65656', C: '74447', 1: '26227', 2: '71747', 4: '55711', 0: '75557' };
  const room = (R, W, p) => {
    R(0, 0, W, 40, p.wall); R(0, 40, W, 15, p.wall2); R(0, 40, W, 1, p.rail); R(0, 54, W, 1, p.wood2);
    for (let x = 4; x < W; x += 9) R(x, 42, 1, 11, p.wall);
    R(0, 55, W, 7, p.floor); R(0, 58, W, 1, p.floor2); for (let x = 5; x < W; x += 17) { R(x, 55, 1, 3, p.floor2); R(x + 8, 59, 1, 3, p.floor2); }
  };
  const text = (R, s, x, y, c) => [...s].forEach((ch, i) => { const g = F[ch]; if (g) [...g].forEach((n, r) => { for (let b = 0; b < 3; b++) if (+n >> (2 - b) & 1) R(x + i * 4 + b, y + r, 1, 1, c); }); });
  const plant = (R, x, y, p, t) => { R(x + 1, y + 7, 6, 1, p.red); R(x + 2, y + 8, 4, 4, p.red); R(x + 3, y + 1, 1, 6, p.leaf2); R(x + 4 + t, y, 2, 4, p.leaf); R(x + t, y + 2, 3, 2, p.leaf); R(x + 5, y + 4, 3, 2, p.leaf2); R(x + 1, y + 5, 2, 1, p.leaf); };
  const SCENES = {
    study(R, W, p, t, dark) {
      const c = W >> 1; room(R, W, p);
      const wx = Math.max(4, c - 42); // window
      R(wx, 6, 26, 28, p.wood); R(wx + 2, 8, 22, 24, p.sky); R(wx + 2, 20, 22, 12, p.sky2);
      R(wx + 15, 11, 5, 5, p.sun); if (dark) { R(wx + 15, 11, 2, 3, p.sky); R(wx + 5, 11 + t % 2, 1, 1, p.paper); R(wx + 9, 15, 1, 1, t % 3 ? p.paper : p.sky2); } else { const d = t % 12 >> 2; R(wx + 3 + d, 12, 7, 2, p.paper); R(wx + 5 + d, 11, 3, 1, p.paper); }
      [3, 4, 6, 8, 9, 8, 6, 5, 5, 6, 7].forEach((h, i) => R(wx + 2 + i * 2, 32 - h, 2, h, i % 3 ? p.hill : p.hill2));
      R(wx + 12, 8, 2, 24, p.wood); R(wx + 2, 19, 22, 1, p.wood); R(wx - 1, 34, 28, 2, p.wood2);
      const sx = Math.min(W - 33, c + 13), B = [p.blue, p.red, p.gold, p.leaf, p.blue2, p.paper]; // shelves
      [16, 32].forEach((y, k) => { R(sx, y, 30, 2, p.wood); R(sx + 2, y + 2, 1, 2, p.wood2); R(sx + 27, y + 2, 1, 2, p.wood2); let x = sx + 2; for (let i = 0; x < sx + 22; i++) { const w = 2 + (i * 7 + k) % 2, h = 7 + (i * 5 + k * 3) % 4; R(x, y - h, w, h, B[(i + k * 2) % 6]); R(x, y - h + 2, w, 1, p.wood2); x += w + (i % 4 === 3 ? 1 : 0); } });
      R(sx + 24, 27, 4, 5, p.gold); R(sx + 25, 26, 2, 1, p.gold); plant(R, sx + 22, 4, p, t % 4 ? 0 : 1);
      if (W > 110) { R(c - 62, 12, 12, 16, p.wood); R(c - 61, 13, 10, 14, p.paper); text(R, 'A', c - 58, 17, p.blue); }
      R(c - 6, 52, 12, 3, p.blue); R(c - 5, 49, 11, 3, p.red); R(c - 6, 46, 10, 3, p.gold); R(c - 6, 53, 1, 1, p.paper); R(c + 5, 50, 1, 1, p.paper); // books between them
      R(c - 3, 42, 5, 4, p.paper); R(c + 2, 43, 1, 2, p.paper); R(c - 2 + t % 2, 40, 1, 1, p.wall); R(c - 1 - t % 2, 38, 1, 1, p.wall);
    },
    class(R, W, p, t) {
      const c = W >> 1; room(R, W, p);
      const n = Math.ceil(W / 8); for (let i = 0; i < n; i++) { const x = i * 8 + 1, y = i % 2 ? 2 : 1, k = [p.red, p.blue, p.gold, p.leaf][i % 4]; R(x - 1, y - 1, 8, 1, p.wood); R(x, y, 6, 1, k); R(x + 1, y + 1, 4, 1, k); R(x + 2, y + 2, 2, 1, k); }
      R(c - 33, 5, 66, 34, p.wood); R(c - 31, 7, 62, 30, p.board); R(c - 31, 7, 62, 1, p.board2); R(c - 31, 39, 62, 1, p.wood2); R(c - 24, 38, 5, 1, p.paper); R(c + 12, 38, 4, 1, p.gold);
      text(R, 'SPEAK', c - 27, 9, p.paper); text(R, 'UP!', c - 5, 9, p.gold); R(c - 27, 16, 29, 1, p.board2);
      R(c + 14, 9, 13, 8, p.paper); R(c + 16, 17, 3, 2, p.paper); [0, 1, 2].forEach(i => R(c + 17 + i * 3, 12, 2, 2, t % 4 > i ? p.blue : p.sea));
      [24, 28, 32].forEach((y, i) => { R(c - 27, y, 2, 2, [p.red, p.gold, p.blue2][i]); R(c - 23, y, 14 - i * 3, 1, p.board2); });
      if (W > 82) plant(R, c - 44, 43, p, t % 4 ? 0 : 1);
      if (W > 82) { R(c + 36, 10, 9, 9, p.wood2); R(c + 37, 11, 7, 7, p.paper); R(c + 40, 12, 1, 3, p.ink); const a = t % 4; R(c + 40 + [0, 1, 0, -1][a], 14 + [-1, 0, 1, 0][a], 1, 1, p.red); }
      R(c, 44, 1, 10, '#6f7890'); R(c - 3, 54, 7, 1, '#6f7890'); R(c - 1, 39, 3, 5, '#2b3550'); R(c - 1, 39, 3, 2, '#9aa3b5'); if (t % 2) { R(c - 4, 40, 1, 2, p.red); R(c + 4, 40, 1, 2, p.red); }
    },
    map(R, W, p, t) {
      const c = W >> 1; room(R, W, p);
      R(c - 39, 5, 78, 2, p.wood); R(c - 37, 7, 74, 30, p.sea); R(c - 39, 37, 78, 2, p.wood); R(c - 1, 1, 2, 4, p.wood2);
      const L = (x, y, w, h) => R(c + x, y, w, h, p.land); L(-34, 22, 18, 10); L(-31, 19, 12, 14); L(-17, 26, 16, 6); L(-12, 12, 20, 12); L(-9, 10, 12, 16); L(8, 17, 14, 9); L(14, 9, 18, 13); L(18, 8, 12, 18); L(4, 28, 14, 5);
      R(c - 27, 21, 3, 2, p.hill); R(c - 6, 13, 3, 2, p.hill); R(c + 24, 21, 4, 2, p.hill); R(c + 9, 30, 3, 1, p.hill2); R(c - 28, 11, 5, 1, p.blue2); R(c + 26, 31, 6, 1, p.blue2); R(c + 27, 33, 6, 1, p.blue2);
      const P = [[-30, 30], [-20, 27], [-9, 22], [2, 17], [13, 20], [25, 13]];
      for (let i = 0; i < 5; i++) { const [a, b] = P[i], [d, e] = P[i + 1]; for (let k = 1; k < 5; k++) R(c + Math.round(a + (d - a) * k / 5), Math.round(b + (e - b) * k / 5), 1, 1, p.red); }
      P.forEach(([x, y], i) => { const on = t % 12 >> 1 === i; R(c + x, y - 6 - on, 1, 7 + on, p.ink); R(c + x + 1, y - 6 - on, 4, 3, i === 5 ? p.gold : on ? p.red : p.blue); });
      const g = c - 4; R(g + 2, 41, 5, 1, p.blue); R(g + 1, 42, 7, 5, p.blue); R(g + 2, 47, 5, 1, p.blue); const s = t % 6; [[0, 43, 2], [1, 44, 3], [3, 46, 2], [4, 42, 2]].forEach(([x, y, w]) => { for (let k = 0; k < w; k++) R(g + 1 + (x + k + s) % 7, y, 1, 1, p.leaf); }); R(g + 4, 48, 1, 3, p.gold); R(g + 1, 51, 7, 1, p.wood); R(g + 2, 52, 5, 2, p.wood2);
      if (W > 110) { plant(R, c - 58, 43, p, 0); plant(R, c + 50, 43, p, 1); }
    },
    river(R, W, p, t) {
      const c = W >> 1, sky = ['#16223f', '#1b2b4b', '#223559', '#2a4169', '#33507d']; sky.forEach((k, i) => R(0, i * 9, W, 9, k));
      for (let i = 0; i < 26; i++) { const x = (i * 37 + 11) % W, y = (i * 23) % 26; if ((i + t) % 5) R(x, y, 1, 1, i % 4 ? '#f5f2ea' : '#7fd1c5'); }
      for (let y = -13; y <= 13; y++) { const w = Math.round(Math.sqrt(182 - y * y)); R(c - w, 19 + y, w * 2, 1, '#f5f2ea'); const e = Math.round(Math.sqrt(Math.max(0, 182 - y * y)) * .22); R(c + w - e, 19 + y, e, 1, '#cfc8b6'); } R(c - 8, 11, 4, 2, '#ddd6c4'); R(c + 3, 16, 3, 3, '#ddd6c4'); R(c - 5, 24, 5, 2, '#ddd6c4');
      let x = -2; for (let i = 0; x < W; i++) { const w = 13 + (i * 5) % 7, h = 7 + (i * 3) % 6; { R(x, 43 - h, w, h, '#1d2f54'); R(x - 1, 41 - h, w + 2, 2, '#152340'); R(x + 1, 40 - h, w - 2, 1, '#152340'); for (let k = 2; k < w - 3; k += 4) R(x + k, 43 - h + 3, 2, 2, (i * 3 + k + (t >> 2)) % 7 ? '#ffe0a6' : '#33507d'); } x += w + 1; }
      for (let i = 0; i < W / 9; i++) { const lx = i * 9 + 3, y = 29 + [0, 1, 2, 1][i % 4]; R(lx - 3, y - 1, 9, 1, '#5a6f96'); R(lx, y, 3, 3, ['#d97757', '#f4a3c0', '#7fd1c5'][i % 3]); R(lx + 1, y + 1, 1, 1, '#ffe0a6'); }
      R(0, 43, W, 19, '#17596a'); R(0, 52, W, 10, '#125e63'); for (let i = 0; i < 22; i++) { const gx = (i * 29 + (t % 8) * (i % 2 ? 1 : -1) + W) % W; R(gx, 45 + (i * 5) % 16, 3 + i % 3, 1, i % 3 ? '#2a7f86' : '#7fd1c5'); } for (let i = 0; i < 6; i++) R(c - 9 + i % 3 + (t + i) % 2, 44 + i * 2, 16 - i, 1, '#dfe4d6');
    }
  };

  /* ---------- what they say: [who, Vietnamese, English, pose]. Chiioo explains, Hachimi jokes ---------- */
  const C = 'c', H = 'h';
  const TALK = {
    study: [
      [[C, 'Mỗi ngày một bài thôi. Đều đặn thắng nhiều.', 'One lesson a day. Steady beats a lot at once.', 'study'], [H, 'Và một cái bánh nữa. Cho đủ bộ!', 'And one cookie. To make it a set!', 'eat']],
      [[C, 'Đọc quy tắc trước, rồi hãy làm bài.', 'Read the rule first, then try the exercise.', 'think'], [H, 'Mình làm trước rồi mới đọc. Nên mình sai!', 'I did it the other way round. So I got it wrong!', 'surprised']],
      [[H, 'Đọc to lên nào! Miệng cũng cần tập.', 'Read it out loud! Your mouth needs practice too.', 'sing'], [C, 'Đúng vậy. Nói ra giúp bạn nhớ câu lâu hơn.', 'True. Saying a sentence helps you remember it.', 'default']],
      [[C, 'Câu nào sai, mục ôn tập sẽ hỏi lại bạn.', 'The review will bring back what you got wrong.', 'default'], [H, 'Giống mình đòi ăn vặt. Hỏi hoài luôn!', 'Like me asking for snacks. Again and again!', 'cheer']],
      [[H, 'Cú thật không đảo mắt được đâu.', 'Real owls cannot roll their eyes, you know.', 'default'], [C, 'Còn tụi mình thì đang nhìn theo bạn đấy.', 'But the two of us are watching where you go.', 'default']]
    ],
    class: [
      [[C, 'Quay chủ đề, chọn câu hỏi, rồi nói cho đến khi hết giờ.', 'Spin a topic, take a question, talk until time is up.', 'default'], [H, 'Ai nói nhỏ quá thì cú không nghe được nha!', 'If you whisper, this owl cannot hear you!', 'surprised']],
      [[C, 'Cho học viên một phút chuẩn bị. Câu trả lời sẽ dài hơn.', 'Give students a minute to prepare. Answers get longer.', 'think'], [H, 'Mình chuẩn bị xong rồi. Mình nói về bánh!', 'I am ready. My topic is cookies!', 'eat']],
      [[H, 'Ghép cặp đi! Mình muốn ngồi với Chiioo.', 'Make pairs! I want to sit with Chiioo.', 'cheer'], [C, 'Mình đang đọc sách mà.', 'I am trying to read here.', 'study']],
      [[C, 'Để học viên nói hết câu rồi hãy sửa lỗi.', 'Let students finish the sentence before you correct it.', 'default'], [H, 'Rồi khen một câu nữa. Ai cũng thích được khen!', 'Then say something nice. Everybody likes that!', 'sing']]
    ],
    map: [
      [[C, 'Chọn trình độ của bạn rồi đi từng chặng một.', 'Pick your level, then take one stage at a time.', 'default'], [H, 'Mình muốn bay thẳng tới C2!', 'I want to fly straight to C2!', 'cheer']],
      [[H, 'Còn bao xa nữa mới tới vậy?', 'Are we there yet?', 'surprised'], [C, 'Xong một bài là gần hơn một bước rồi.', 'Every lesson you finish is one step closer.', 'default']],
      [[C, 'Chưa biết trình độ? Làm bài kiểm tra xếp bậc nhé.', 'Not sure of your level? Take the placement check.', 'think'], [H, 'Đoán đại cũng được mà. À không, đừng đoán!', 'You could just guess. Wait, no, do not guess!', 'surprised']],
      [[H, 'Mình cắm cờ ở A1 rồi. Lá cờ màu hồng!', 'I put a flag on A1. A pink one!', 'wave'], [C, 'Nhớ đánh dấu bài đã học để thấy mình đi tới đâu.', 'Tick what you finish, so you can see how far you are.', 'study']]
    ],
    river: [
      [[C, 'Trang này trôi mất rồi. Thử một đường link bên dưới nhé.', 'This page drifted away. Try a link below.', 'surprised'], [H, 'Chắc nó xuống sông ngắm đèn lồng rồi!', 'Maybe it went to see the lanterns!', 'cheer']],
      [[H, 'Mình tìm khắp nơi rồi. Dưới cánh cũng không có!', 'I looked everywhere. Even under my wing!', 'wave'], [C, 'Vậy mình chèo về trang chủ thôi.', 'Then let us row back to the home page.', 'default']],
      [[C, 'Đường link có thể đã cũ hoặc bị gõ sai.', 'The link may be old, or mistyped.', 'think'], [H, 'Không sao. Đêm nay trăng đẹp mà!', 'Never mind. The moon is lovely tonight!', 'sing']]
    ],
    lesson: [
      [[C, 'Làm từ dễ đến khó. Trả lời xong sẽ có giải thích.', 'Go from easy to hard. Each answer comes with a reason.', 'study'], [H, 'Đúng thì mình vỗ cánh. Sai thì mình... cũng vỗ cánh!', 'Get it right and I flap. Get it wrong and I still flap!', 'cheer']],
      [[C, 'Tìm dấu hiệu thời gian trong câu trước khi chọn.', 'Look for the time words before you choose.', 'think'], [H, 'Mình tìm thấy một cái bánh. Có tính không?', 'I found a cookie. Does that count?', 'eat']],
      [[H, 'Quên quy tắc rồi thì cuộn lên xem lại. Không ai mách đâu!', 'Forgot the rule? Scroll up. Nobody will tell!', 'wave'], [C, 'Xem lại rồi tự làm là cách học tốt.', 'Checking, then trying again, is good practice.', 'default']]
    ]
  };
  const REACT = {
    ok: [
      [C, 'Chuẩn. Quy tắc này bạn nắm rồi.', 'Correct. You have got this rule.', 'wave'], [H, 'Đúng rồi! Mình vỗ cánh đây!', 'Yes! Look at me flap!', 'cheer'], [H, 'Giỏi quá đi! Thắt nơ cho câu này!', 'So good! This one gets a bow!', 'cheer'],
      [C, 'Chính xác. Ghi một điểm.', 'Exactly right. One point.', 'cheer'], [H, 'Yay! Thêm một cái bánh tưởng tượng!', 'Yay! Have a pretend cookie!', 'eat'], [C, 'Đúng. Bạn đọc câu kỹ đấy.', 'Right. You read that carefully.', 'default']
    ],
    no: [
      [C, 'Chưa đúng, nhưng giờ bạn biết vì sao rồi.', 'Not yet, but now you know why.', 'think'], [H, 'Không sao đâu! Mình cũng từng sai câu này.', 'It is okay! I got this one wrong too.', 'surprised'], [C, 'Đọc giải thích một lần nữa nhé. Sắp được rồi.', 'Read the reason once more. You are close.', 'study'],
      [H, 'Sai thì sửa thôi. Mình ở đây với bạn nè!', 'We just fix it. I am right here with you!', 'wave'], [C, 'Lỗi này nhiều người gặp. Ghi lại để nhớ.', 'Many people make this mistake. Write it down.', 'study']
    ],
    end: [
      [.9, 'Xuất sắc! Chiioo gật đầu, còn Hachimi đang nhảy múa.', 'Excellent! Chiioo nods and Hachimi is dancing.', 'cheer', 'cheer'],
      [.7, 'Tốt lắm! Xem lại vài câu sai là bạn vững phần này.', 'Well done! Check the few you missed and you have it.', 'wave', 'cheer'],
      [.4, 'Bạn đã làm hết rồi, đáng khen đấy! Đọc lại phần lý thuyết rồi thử thêm lần nữa nhé.', 'You finished it all, good for you! Read the rule again, then have another go.', 'study', 'wave'],
      [0, 'Bài này khó thật. Đọc lại từ đầu, chậm thôi. Tụi mình đợi bạn!', 'This one is hard. Read it again slowly from the top. We will wait for you!', 'think', 'wave']
    ]
  };
  const tr = l => l[lang() === 'vi' ? 1 : 2];
  let last = {}; // never the same line twice in a row
  const pick = (a, k) => { let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === last[k]) i = (i + 1) % a.length; last[k] = i; return a[i]; };

  /* ---------- the eyes follow the pointer ---------- */
  const watchers = new Set(); let ptr = null, wraf = 0, wT = 0;
  function watch(o) {
    if (CALM()) return;
    if (!watchers.size) {
      const mv = e => { ptr = e; clearTimeout(wT); wT = setTimeout(() => { ptr = null; watchers.forEach(w => w.lookAt(null)); }, 2600); if (!wraf) wraf = requestAnimationFrame(() => { wraf = 0; if (ptr) watchers.forEach(w => w.lookAt(ptr.clientX, ptr.clientY)); }); };
      addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', mv, { passive: true });
    }
    watchers.add(o);
  }

  /* ---------- both owls in a scene ---------- */
  function stage(el, o) {
    ensureKeyframes();
    const talk = TALK[o.talk || o.scene], calm = CALM(), river = o.scene === 'river';
    const u = el.clientWidth >= 420 ? 5 : 4; el.classList.add('ow'); el.style.setProperty('--u', u + 'px');
    el.innerHTML = '<canvas class="bg" aria-hidden="true"></canvas>' + (river ? `<div class="boat"><svg viewBox="0 0 512 256" aria-hidden="true" shape-rendering="crispEdges"><path class="w5" d="M56 144h24v8h-24zM432 144h24v8h-24zM56 152h64v8h-64zM392 152h64v8h-64zM56 160h400v8h-400zM80 168h352v8h-352zM120 176h272v8h-272z"/></svg><span></span><span></span><svg class="hull" viewBox="0 0 512 256" aria-hidden="true" shape-rendering="crispEdges"><path class="w2" d="M-24 8h56v8h-56zM24 16h8v8h-8zM24 24h8v8h-8zM24 32h8v8h-8zM24 40h8v8h-8zM24 48h8v8h-8zM24 56h8v8h-8zM24 64h8v8h-8zM24 72h8v8h-8zM24 80h8v8h-8zM24 88h8v8h-8zM24 96h8v8h-8zM24 104h8v8h-8zM24 112h8v8h-8zM24 120h8v8h-8zM24 128h8v8h-8zM24 136h8v8h-8z"/><g transform="translate(-20 16)"><g class="sway"><path class="w3" d="M8 0h8v8h-8zM8 8h8v8h-8z"/><path class="la" d="M-8 16h40v8h-40zM-16 24h56v8h-56zM-16 32h56v8h-56zM-16 40h56v8h-56zM-16 48h56v8h-56zM-8 56h40v8h-40z"/><path class="lit" d="M8 24h8v8h-8zM0 32h24v8h-24zM0 40h24v8h-24zM8 48h8v8h-8z"/><path class="w3" d="M0 64h24v8h-24zM8 72h8v8h-8zM8 80h8v8h-8z"/></g></g><path class="w1" d="M504 136h8v8h-8zM8 144h16v8h-16zM488 144h24v8h-24zM8 152h24v8h-24zM480 152h24v8h-24zM24 160h32v8h-32zM456 160h32v8h-32zM32 168h48v8h-48zM456 168h24v8h-24zM56 176h64v8h-64zM392 176h40v8h-40zM80 184h104v8h-104zM192 184h176v8h-176zM376 184h56v8h-56zM120 192h64v8h-64zM192 192h176v8h-176zM376 192h16v8h-16z"/><path class="w2" d="M0 136h8v8h-8zM0 144h8v8h-8zM0 160h8v8h-8zM504 160h8v8h-8zM0 168h24v8h-24zM488 168h24v8h-24zM0 176h32v8h-32zM480 176h32v8h-32zM8 184h48v8h-48zM184 184h8v8h-8zM368 184h8v8h-8zM456 184h48v8h-48zM24 192h56v8h-56zM184 192h8v8h-8zM368 192h8v8h-8zM432 192h56v8h-56zM32 200h88v8h-88zM392 200h88v8h-88zM56 208h400v8h-400zM80 216h352v8h-352zM120 224h272v8h-272z"/><path class="w3" d="M0 152h8v8h-8zM504 152h8v8h-8zM8 160h16v8h-16zM488 160h16v8h-16zM24 168h8v8h-8zM480 168h8v8h-8zM32 176h24v8h-24zM456 176h24v8h-24zM56 184h24v8h-24zM432 184h24v8h-24zM16 192h8v8h-8zM80 192h40v8h-40zM392 192h40v8h-40zM488 192h8v8h-8zM16 200h16v8h-16zM120 200h272v8h-272zM480 200h16v8h-16zM24 208h32v8h-32zM456 208h32v8h-32zM40 216h40v8h-40zM432 216h40v8h-40zM48 224h72v8h-72zM392 224h72v8h-72zM64 232h384v8h-384zM80 240h352v8h-352zM112 248h288v8h-288z"/><path class="w4" d="M0 128h8v8h-8zM504 128h8v8h-8zM8 136h16v8h-16zM488 136h16v8h-16zM24 144h8v8h-8zM480 144h8v8h-8zM32 152h24v8h-24zM456 152h24v8h-24zM56 160h24v8h-24zM80 168h40v8h-40zM392 168h40v8h-40zM120 176h272v8h-272z"/><path fill="#f5f2ea" d="M432 160h24v8h-24zM432 168h8v8h-8zM448 168h8v8h-8zM432 176h24v8h-24z"/><path fill="#14203a" d="M440 168h8v8h-8z"/></svg></div>` : '<div class="ow-pair"><span></span><span></span></div>') + '<span class="ow-sr" aria-live="polite"></span>';
    const bg = el.firstChild, ctx = bg.getContext('2d'), sr = el.lastChild, spots = el.querySelectorAll(river ? '.boat>span' : '.ow-pair>span');
    let W = 0, tick = 0, on = true, bub = null, timers = [];
    const dark = () => { const t = document.documentElement.getAttribute('data-theme'); return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); };
    function draw() { const d = dark(), p = d ? NIGHT : DAY; SCENES[o.scene]((x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, W, p, tick, d); }
    function fit() { const w = Math.ceil(el.clientWidth / u / 2) * 2; if (!w || w === W) return; W = w; bg.width = W; bg.height = 62; bg.style.setProperty('--bw', W * u + 'px'); draw(); }
    const mk = (i, name) => makeOwl(spots[i], 24 * u, { name, label: name, cycle: false, onPoke: mad => { hush(); const k = i ? H : C; line(k, mad ? MAD[lang()] : pick(LINES[name][lang()], name), null, true); after(restMs(), chat); } });
    const MAD = { en: 'Hey! I am trying to teach here!', vi: 'Này! Mình đang giảng bài mà!' };
    const owl = { c: mk(0, 'Chiioo'), h: mk(1, 'Hachimi') };
    watch(owl.c); watch(owl.h);
    const after = (ms, f) => timers.push(setTimeout(f, ms)), restMs = () => 9000;
    function hush() { timers.forEach(clearTimeout); timers = []; if (bub) { bub.remove(); bub = null; } }
    function line(who, txt, pose, loud) {
      if (bub) bub.remove(); const me = owl[who], pal = who === H ? BUBBLE_TONES.pink : BUBBLE_TONES.owl, red = CALM();
      if (pose) me.setPose(pose); else if (me.pose !== 'mad') me.setPose('default');
      if (loud) sr.textContent = me.name + ': ' + txt;
      bub = document.createElement('div'); bub.className = 'ow-bub'; bub.setAttribute('aria-hidden', 'true');
      bub.style.cssText = `--bg:${pal.bg};--bb:${pal.border};--bt:${pal.text};--bd:${pal.dot};--fs:${u === 5 ? 17 : 16}px`;
      bub.innerHTML = '<span class="s"></span><span class="h"></span><i class="t"></i><i class="t"></i>'; const s = bub.children[0], h = bub.children[1]; h.textContent = txt; el.append(bub);
      const box = el.getBoundingClientRect(), r = spots[who === H ? 1 : 0].getBoundingClientRect(), x = r.left - box.left + r.width / 2, w = bub.offsetWidth, l = Math.max(12, Math.min(box.width - w - 15, x - w / 2 + (who === H ? -.12 : .12) * w));
      bub.style.left = l + 'px'; bub.style.bottom = u * (river ? 6 : 4) + 22 * u + 20 + 'px'; bub.style.setProperty('--tx', Math.max(8, Math.min(w - 26, x - l - 6)) + 'px'); bub.style.setProperty('--td', who === H ? '6px' : '-2px'); bub.style.transformOrigin = x - l + 'px 100%';
      if (red) { s.textContent = txt; h.textContent = ''; return 0; }
      const d = document.createElement('span'); d.className = 'd'; d.style.cssText = 'position:absolute;left:14px;top:16px'; d.innerHTML = '<i></i><i></i><i></i>'; bub.append(d);
      const t0 = performance.now(), b = bub;
      const type = now => { if (bub !== b) return; const n = Math.floor((now - t0 - 520) / 26); if (n >= 0) { if (d.isConnected) d.remove(); s.textContent = txt.slice(0, n); h.textContent = txt.slice(n); } if (n < txt.length) requestAnimationFrame(type); };
      requestAnimationFrame(type); return 520 + txt.length * 26;
    }
    const IDLE = ['study', 'eat', 'sing', 'think', 'default', 'default'];
    function chat() {
      hush(); if (!on || document.hidden) { after(1500, chat); return; }
      const d = pick(talk, 't' + o.scene + (o.talk || ''));
      const step = i => {
        if (i === d.length) { if (bub) { bub.remove(); bub = null; } owl.c.setPose(pick(IDLE, 'ic')); owl.h.setPose(pick(IDLE, 'ih')); after(5200, chat); return; }
        const l = d[i], other = owl[l[0] === C ? 'h' : 'c']; if (i) owl[l[0]].hop(200); const ms = line(l[0], tr(l), l[3]);
        if (!ptr && !calm) { const r = owl[l[0]].el.getBoundingClientRect(); other.setPose('default'); other.lookAt(r.left + r.width / 2, r.top + r.height * .4); after(ms + 900, () => { if (!ptr) other.lookAt(null); }); }
        after(ms + 1500 + tr(l).length * 34, () => step(i + 1));
      };
      step(0);
    }
    fit(); if (window.ResizeObserver) new ResizeObserver(() => { const w = W; fit(); if (w !== W && bub) { bub.remove(); bub = null; } }).observe(el);
    new MutationObserver(m => { draw(); if (m.some(x => x.attributeName === 'lang')) { hush(); after(300, chat); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(el);
    if (!calm) setInterval(() => { if (on && !document.hidden && !CALM()) { tick++; draw(); } }, 420);
    after(900, chat);
    return { owl, chat, hush, line, setLabel() {}, el, setPose(p) { owl.c.setPose(p); owl.h.setPose(p); }, react(ok) { hush(); const l = pick(REACT[ok ? 'ok' : 'no'], ok ? 'ok' : 'no'); line(l[0], tr(l), l[3]); if (ok) owl.h.flapBurst(8); after(restMs(), chat); } };
  }

  /* ---------- next to an answer ---------- */
  function coach(root, o) {
    ensureKeyframes(); o = o || {}; let live = null;
    const check = fb => {
      if (!root.contains(fb) || !/\b(ok|no|bad)\b/.test(fb.className) || fb.querySelector('.ow-c')) return;
      if (o.answered && !o.answered(fb)) return;
      const ok = fb.classList.contains('ok'), l = pick(REACT[ok ? 'ok' : 'no'], ok ? 'ok' : 'no');
      if (live) live.freeze();
      const s = document.createElement('span'), t = document.createElement('span'); s.className = 'ow-c'; s.setAttribute('aria-hidden', 'true'); t.className = 'ow-line'; t.textContent = tr(l);
      fb.classList.add('ow-fb'); fb.append(s); fb.prepend(t);
      const w = live = makeOwl(s, 48, { name: l[0] === H ? 'Hachimi' : 'Chiioo', pose: l[3], interactive: false }); w.el.removeAttribute('aria-label'); w.hop(220); if (ok) w.flapBurst(8);
      if (o.onAnswer) o.onAnswer(ok, fb);
    };
    new MutationObserver(ms => { const s = new Set(); ms.forEach(m => { const e = m.target.closest && m.target.closest('.fb'); if (e) s.add(e); m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches('.fb')) s.add(n); n.querySelectorAll('.fb').forEach(x => s.add(x)); } }); }); s.forEach(check); }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  }
  function done(ratio, extra) {
    ensureKeyframes(); const l = REACT.end.find(x => ratio >= x[0]), d = document.createElement('div'); d.className = 'ow-done'; d.setAttribute('role', 'status');
    d.innerHTML = '<span class="two" aria-hidden="true"><span></span><span></span></span><p></p>'; d.lastChild.textContent = (extra ? extra + ' ' : '') + tr(l);
    const [a, b] = d.firstChild.children; [[a, 'Chiioo', l[3]], [b, 'Hachimi', l[4]]].forEach(([h, name, pose]) => { const w = makeOwl(h, 72, { name, pose, interactive: false }); w.el.removeAttribute('aria-label'); if (pose === 'cheer') w.flapBurst(10, 140); });
    if (ratio >= .7 && !CALM()) for (let i = 0; i < 16; i++) { const c = document.createElement('i'); c.style.cssText = `left:${4 + i * 6}%;background:${['#d97757', '#f4a3c0', '#1d4fa8', '#e8a55a', '#5db8a6'][i % 5]};animation-delay:${-(i * 7 % 13) / 5}s`; d.prepend(c); }
    return d;
  }

  /* ---------- the grammar lessons: a scene above the exercises, a reaction to each answer, a party at the end ---------- */
  function lesson() {
    const p = document.getElementById('practice'), bar = document.getElementById('scoreBar'); if (!p || !bar) return;
    const s = document.createElement('div'); s.className = 'ostage ow-lesson'; s.style.cssText = 'position:relative;overflow:hidden'; p.before(s); stage(s, { scene: 'study', talk: 'lesson' });
    const over = q => q.querySelector('.opt:disabled,.inp:disabled'); let end = null;
    new MutationObserver(() => { if (end && !p.querySelector('.ow-c')) { end.remove(); end = null; } }).observe(p, { childList: true });
    coach(p, { answered: fb => over(fb.closest('.q')) && !fb.closest('.q').querySelector('.ow-c'), onAnswer() {
      const all = [...p.querySelectorAll('.q')]; if (end || !all.length || !all.every(over)) return;
      const n = document.getElementById('scoreNum').textContent.split('/').map(Number); end = done(n[0] / n[1], (lang() === 'vi' ? 'Điểm: ' : 'Score: ') + n[0] + ' / ' + n[1] + '.'); bar.before(end);
    } });
  }
  window.makeOwl = makeOwl; window.Owls = { stage, coach, done, lesson };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lesson); else lesson();
})();
