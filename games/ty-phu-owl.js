/* Tỉ Phú Mở Hòm: hai phong cách Chiioo và Hachimi. Hai bạn cú là nhân vật của The Standard.
   Bản vẽ pixel bên dưới chép từ assets/owls.js để hai nơi luôn giống nhau.
   TPOwl.mount(host): cú 2D nói chuyện trong trò chơi. TPOwl.install(TP3D): bàn cờ, quân cờ, nhà và cảnh 3D. */
window.TPOwl=(()=>{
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

const TN=TONES,W0=24;
const grids=(pose,variant)=>(POSES[pose].frames||[POSES[pose].grid]).map(fr=>hires(keepWings(fr,STYLES[variant](fr.slice())),pose==='mad',pose,variant==='kawaii'));
/* màu của một ký hiệu. o.closed: nhắm mắt, o.flap: đang vỗ cánh, o.bow: màu nơ hoặc khăn của đội */
const ink=(ch,c,v,o={})=>{if(o.book&&(ch==='B'||ch==='G'))return ch==='B'?MASCOT.white:'#2a9d8f';switch(ch){case'V':return o.flat?c.body:c.lit;case'Z':return o.flat?c.body:c.shade;case'T':return c.chest;case'X':case'L':case'R':return c.body;case'A':return c.accent;case'S':return o.bow||c.accent;case'G':case'Q':case'N':return c.detail;case'B':return c.belly;case'P':return c.blush||BLUSH;case'M':return MAD_MARK;case'H':return o.bow||MASCOT.rose;case'C':return o.bow2||MASCOT.pinkDeep;case'D':return c.face;case'W':return o.flap?null:c.wing;case'U':return o.flap?c.wing:null;case'K':return o.closed?c.face:MASCOT.onDark;case'E':return o.closed?c.face:c.detail}return null};
const WHO={chiioo:{n:'Chiioo',tone:'coral',v:'classic'},hachimi:{n:'Hachimi',tone:'pink',v:'kawaii'}};
/* câu nói ngắn bằng tiếng Anh, giọng của từng bạn */
const SAY={
chiioo:{idle:['Whooo needs coffee?','Rule first, then snacks.','Owls love patterns.','Pick well. I am watching.','My memory is bird sized.'],good:['Whooo got it right? You!','Textbook answer!','That deserves a coffee.','Neat. I will write it down.'],bad:['I made this mistake once.','Read the rule again.','Hoot! So close.','Nod wisely and try again.'],money:['Cha ching! Buy a book.','Money for more books!'],oops:['Owl be honest: ouch.','My coffee is cold now.'],ask:['Read it twice.','Think, then tap.','Look at the verb.'],end:['Class dismissed!']},
hachimi:{idle:['Hehe, your turn soon!','Snack time?','Blink twice if ready!','You look great today!','Mistakes are cute.'],good:['Yay! Happy dance!','So sweet! Correct!','Have a pretend cookie!','You did it! So pretty!'],bad:['It is okay! Hug!','Fixing it is cuter.','Almost! One more try.','Say it out loud!'],money:['Cha ching! Cake time!','More cookies for you!'],oops:['Oh no, my cookie!','Aww, poor thing.'],ask:['You can do it!','Pink pen ready!','Take a deep breath.'],end:['Best day ever!']}};
const POSE={idle:['default','think','eat','study'],good:['cheer'],bad:['surprised','think'],money:['sing'],oops:['mad'],ask:['think','study'],end:['cheer'],sleep:['sleep']};
/* ===== Cú 2D ===== */
function mount(host,calm){const cv=document.createElement('canvas'),bu=document.createElement('span');cv.width=192;cv.height=176;cv.className='owc';cv.setAttribute('aria-hidden','true');bu.className='owb';host.replaceChildren(bu,cv);const q=cv.getContext('2d');let who='chiioo',pose='default',F=[],f=0,cl=0,fl=0,tm=[],bt=0;
 const paint=()=>{const w=WHO[who],t=TN[w.tone],g=F[f%F.length];q.clearRect(0,0,192,176);g.forEach((r,y)=>{for(let x=0;x<24;x++){const c=ink(r[x],t,w.v,{closed:cl,flap:fl,book:pose==='study'});if(c){q.fillStyle=c;q.fillRect(x*8,y*8,8,8)}}})};
 const stop=()=>{tm.forEach(clearInterval);tm=[]};
 const set=p=>{pose=p;F=grids(p,WHO[who].v);f=0;cl=fl=0;stop();paint();cv.dataset.p=p;if(calm)return;const P=POSES[p];if(P.frames)tm.push(setInterval(()=>{f++;paint()},P.ms||320));if(P.blink)tm.push(setInterval(()=>{cl=1;paint();setTimeout(()=>{cl=0;paint()},140)},who==='hachimi'?2900:4200));if(P.flap)tm.push(setInterval(()=>{let k=0;const t=setInterval(()=>{fl^=1;paint();if(++k>5){clearInterval(t);fl=0;paint()}},110)},p==='cheer'?1100:3600))};
 return{mood(w,m){who=WHO[w]?w:'chiioo';const L=SAY[who][m]||SAY[who].idle,P=POSE[m]||POSE.idle;set(P[Math.random()*P.length|0]);bu.textContent=L[Math.random()*L.length|0];bu.className='owb on';host.dataset.who=who;clearTimeout(bt);bt=setTimeout(()=>bu.className='owb',4600)},off(){stop();clearTimeout(bt);host.replaceChildren()}}}

/* ===== Dựng cú thành khối 3D từ bản vẽ pixel ===== */
function voxel(b,g,tone,v,px,o={}){o={...o,flat:1};/* khối 3D đã có ánh sáng thật nên không cần viền sáng tối vẽ sẵn */const c=TN[tone],H=g.length,at=(y,x)=>g[y]&&g[y][x]||'.',solid=(y,x)=>ink(at(y,x),c,v,o)!=null,D=[4.3,5.1,5.5,5.5],Lv=[];
 for(let y=0;y<H;y++){Lv[y]=[];for(let x=0;x<W0;x++){let k=-1;if(solid(y,x)){k=3;for(let d=1;d<=3&&k===3;d++)if(!solid(y,x-d)||!solid(y,x+d)||!solid(y-d,x)||!solid(y+d,x))k=d-1}Lv[y][x]=k}}
 const face=(y,x)=>Lv[y][x]>=1&&('ENKDPQ'.includes(at(y,x))||'BT'.includes(at(y,x))||at(y,x)==='A'&&y<H-3||at(y,x)==='G'&&y>6);
 const rects=(M,fn)=>{const U=M.map(r=>r.map(()=>0));for(let y=0;y<H;y++)for(let x=0;x<W0;x++){const m=M[y][x];if(!m||U[y][x])continue;let w=1;while(x+w<W0&&M[y][x+w]===m&&!U[y][x+w])w++;let h=1;for(;y+h<H;h++){let k=0;while(k<w&&M[y+h][x+k]===m&&!U[y+h][x+k])k++;if(k<w)break}for(let i=0;i<h;i++)for(let j=0;j<w;j++)U[y+i][x+j]=1;fn(m,x,y,w,h)}};
 const box=(col,x,y,w,h,z,d)=>b.box(col,(x+w/2-12)*px,(H-y-h)*px,z*px,w*px,h*px,d*px);
 for(let l=0;l<4;l++)rects(g.map((r,y)=>[...r].map((ch,x)=>Lv[y][x]>=l?(face(y,x)?c.body:ink(ch,c,v,o)):0)),(m,x,y,w,h)=>box(m,x,y,w,h,0,D[l]*2));
 rects(g.map((r,y)=>[...r].map((ch,x)=>face(y,x)?ink(ch,c,v,o)+'|'+Lv[y][x]:0)),(m,x,y,w,h)=>{const[k,l]=m.split('|'),ch=at(y,x),e='A'===ch?1.6:'ENK'.includes(ch)?.75:.45;box(k,x,y,w,h,D[l]+e/2-.1,e+.2)})}

function install(T){const{ST,PIECE,HOUSE,mix,Bld}=T,PI=Math.PI,T3=THREE;
/* đồ vật nhỏ */
const book=(b,x,y,z,c,w=.4,h=.09,d=.3,ry=0)=>b.in(x,y,z,1,ry,b=>b.box('#fbf6e8',.012,h*.14,0,w-.02,h*.72,d-.03).box(c,0,0,0,w,h*.16,d).box(c,0,h*.84,0,w,h*.16,d).box(c,-w/2+.012,0,0,.03,h,d).box('#ffe3a0',-w/2-.004,h*.3,0,.006,h*.4,d*.5));
const mug=(b,x,y,z,s,c='#fbf7ec',l='#c6613f')=>b.in(x,y,z,s,0,b=>b.cyl('#e5dfcf',0,0,0,.3,.03).lat(c,0,.03,0,[[.12,0],[.19,.06],[.2,.3],[.18,.3],[.17,.24],[0,.24]]).cyl('#6b4028',0,.27,0,.175,.012).cyl('#d9b48a',0,.281,0,.09,.004).tor(c,.21,.18,0,.08,.024).box(l,0,.13,.0,.385,.05,.2));
const pencil=(b,x,y,z,c,l,r)=>b.in(x,y,z,1,0,b=>b.cyl(c,0,0,0,.026,l,{s:6,r}));
const cookie=(b,x,y,z,s,r=[PI/2,0,0])=>b.in(x,y,z,s,0,b=>{b.cyl('#dca25c',0,0,0,.16,.05,{r,s:18});[[-.06,.05],[.07,.06],[0,-.07],[.09,-.04],[-.09,-.05],[.01,.02],[-.02,.11],[.12,.02],[-.12,.01],[.05,-.12],[-.05,-.12]].forEach(([u,v])=>b.sph('#5b3018',u,v,.05,.024,.024,.014,{s:7}))});
const donut=(b,x,y,z,s,c,r=[PI/2,0,0])=>b.in(x,y,z,s,0,b=>{b.tor('#e3aa66',0,0,0,.13,.07,{r,s:20}).tor(c,0,r[0]?.022:0,r[0]?0:.022,.13,.062,{r,s:20});for(let i=0;i<14;i++){const q=i*2.4,R=.1+(i%3)*.028,k=['#ffffff','#ffe14a','#7fd1f0','#c79aff'][i%4];r[0]?b.box(k,Math.cos(q)*R,.075,Math.sin(q)*R,.028,.012,.01,{r:[0,q,0]}):b.box(k,Math.cos(q)*R,Math.sin(q)*R,.078,.028,.01,.012,{r:[0,0,q]})}});
const lolli=(b,x,y,z,s,c)=>b.in(x,y,z,s,0,b=>{b.cyl('#ffffff',0,0,0,.02,.5,{s:7}).cyl(c,0,.62,-.03,.19,.06,{r:[PI/2,0,0],s:24});for(let i=0;i<3;i++)b.tor('#ffffff',0,.62,.03,.05+i*.052,.016,{s:18,a:PI*1.5,r:[0,0,i*1.4]})});
const cup=(b,x,y,z,s,c,top='#ff5f7e')=>b.in(x,y,z,s,0,b=>{b.cyl('#fff0d8',0,0,0,.17,.2,{t:.23,s:14});for(let i=0;i<14;i++){const q=i/14*PI*2;b.box(i%2?'#f7b6cb':'#ffffff',Math.cos(q)*.2,0,Math.sin(q)*.2,.03,.2,.05,{r:[0,-q,0]})}b.sph(c,0,.23,0,.26,.1,.26).sph(mix(c,'#ffffff',.25),0,.33,0,.2,.1,.2).sph(mix(c,'#ffffff',.45),0,.43,0,.12,.09,.12).sph(top,0,.54,0,.055);for(let i=0;i<12;i++){const q=i*2.4;b.sph(['#ffe14a','#7fd1f0','#c79aff','#ff7ab0'][i%4],Math.cos(q)*.22,.27+(i%3)*.05,Math.sin(q)*.22*(1-(i%3)*.12),.018,.018,.018,{s:5})}});
const maca=(b,x,y,z,s,c)=>b.in(x,y,z,s,0,b=>b.sph(c,0,.05,0,.17,.07,.17).cyl('#fff6ec',0,.07,0,.155,.05).sph(c,0,.14,0,.17,.07,.17));
const berry=(b,x,y,z,s)=>b.in(x,y,z,s,0,b=>{b.sph('#ef3b57',0,.12,0,.11,.13,.11).cone('#ef3b57',0,-.03,0,.07,.1,{r:[PI,0,0]});for(let i=0;i<10;i++){const q=i*2.4;b.sph('#ffe9a0',Math.cos(q)*.1,.08+(i%4)*.03,Math.sin(q)*.1,.011,.014,.011,{s:5})}for(let i=0;i<5;i++)b.sph('#4fae5a',Math.cos(i*1.256)*.05,.235,Math.sin(i*1.256)*.05,.045,.014,.025,{r:[0,-i*1.256,0]})});
const heart=(b,x,y,z,s,c,o)=>b.in(x,y,z,s,0,b=>{const h=new T3.Shape();h.moveTo(0,-.16);h.bezierCurveTo(-.3,.06,-.15,.24,0,.1);h.bezierCurveTo(.15,.24,.3,.06,0,-.16);b.put(new T3.ExtrudeGeometry(h,{depth:.07,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}).translate(0,0,-.035),c,0,0,0,o)});
const plant=(b,x,z,s)=>b.in(x,0,z,s,0,b=>{b.cyl('#c6613f',0,0,0,.13,.22,{t:.17}).cyl('#4a3022',0,.2,0,.155,.02);for(let i=0;i<9;i++){const q=i/9*PI*2,l=.3+(i%3)*.1;b.sph(i%2?'#2a9d8f':'#3f8f5f',Math.cos(q)*.13,.26+l*.6,Math.sin(q)*.13,.05,l*.55,.03,{r:[Math.sin(q)*.6,0,-Math.cos(q)*.6]})}});

/* ===== Quân cờ ===== */
const P=.0225,own=(pose,v,tone,ex)=>(b,k)=>{const G=grids(pose,v)[0].slice();/* khăn hoặc nơ mang màu đội để dễ nhận */if(v!=='kawaii')for(let y=17;y<19;y++)G[y]=[...G[y]].map((ch,x)=>'XBTVZ'.includes(ch)&&x>1&&x<22||y===17&&'XVZ'.includes(ch)?'S':ch).join('');voxel(b,G,tone,v,P,{flap:pose==='cheer',bow:k,bow2:mix(k,'#000000',.25)});if(ex)ex(b,k)};
PIECE.chiioo=[own('default','classic','coral',b=>mug(b,.25,.0,.13,.42)),
 own('default','scholar','teal',(b,k)=>book(b,.2,0,.17,k,.2,.06,.15,.3)),
 own('default','graduate','cream',(b,k)=>b.cyl('#fbf6e8',.2,.05,.13,.028,.2,{r:[0,.3,PI/2]}).cyl(k,.1,.05,.105,.032,.03,{r:[0,.3,PI/2]})),
 own('default','tufted','amber',(b,k)=>b.cyl(k,.26,.06,.1,.024,.3,{s:6}).cone('#f3d9ad',.26,.36,.1,.024,.05,{s:6}).cone('#20242c',.26,.39,.1,.009,.02,{s:6}).cyl('#ff8fa8',.26,.03,.1,.025,.035,{s:6})),
 own('cheer','classic','ink'),
 own('default','feathered','coral',(b,k)=>b.tor(k,.2,.27,.17,.075,.017,{s:18}).cyl('#cfeef7',.2,.27,.163,.07,.012,{r:[PI/2,0,0],f:'t'}).cyl('#6b4028',.255,.05,.17,.014,.15,{r:[0,0,.45]}))];
PIECE.hachimi=[own('default','kawaii','pink',b=>cookie(b,.21,.13,.15,.62,[PI/2,0,0])),
 own('default','kawaii','cream',(b,k)=>donut(b,.21,.13,.15,.62,k,[0,0,0])),
 own('default','kawaii','teal',(b,k)=>lolli(b,.24,0,.13,.6,k)),
 own('default','kawaii','amber',b=>berry(b,.21,.04,.17,.75)),
 own('cheer','kawaii','coral'),
 own('default','kawaii','ink',(b,k)=>cup(b,.22,0,.14,.42,k))];

/* ===== Nhà ===== */
HOUSE.chiioo=(b,lv,k)=>{/* chồng sách cao dần, mái là quyển sách mở */const C=['#1b2b4b','#c6613f','#2a9d8f','#e8a55a'];let y=0;const n=lv+1;for(let i=0;i<n;i++){const w=.46-i*.03,h=.17;book(b,0,y,0,i%2?C[(i+lv)%4]:k,w,h,.34-i*.015,(i%2?-1:1)*.06*i);b.box('#ffe08a',-.09,y+.05,.172-i*.007,.06,.07,.012,{f:'e'}).box('#ffe08a',.11,y+.05,.172-i*.007,.06,.07,.012,{f:'e'});y+=h}b.box('#6b4028',.01,0,.17,.075,.12,.014);[-1,1].forEach(s=>b.box(k,s*.125,y+.045,0,.29,.025,.38,{r:[0,0,-s*.55]}).box('#fbf6e8',s*.118,y+.067,0,.25,.022,.34,{r:[0,0,-s*.55]}));if(lv>1)mug(b,.0,y+.13,0,.4);if(lv>2)b.cyl(k,-.19,y-.02,.12,.012,.34,{s:5}).box(k,-.12,y+.22,.12,.13,.09,.01)};
HOUSE.hachimi=(b,lv,k)=>{/* bánh kem nhiều tầng */let y=0;const C=['#fff0d8','#ffd1e0','#fff6ee','#ffe0b8'];b.cyl('#ffffff',0,0,0,.29,.025,{s:24});y=.025;for(let i=0;i<=lv;i++){const r=.24-i*.042,h=.15;b.cyl(C[i%4],0,y,0,r,h,{s:22}).cyl(k,0,y+h-.03,0,r+.012,.045,{s:22});for(let j=0;j<9;j++){const q=j/9*PI*2;b.sph(k,Math.cos(q)*r,y+h-.04-(j%2)*.02,Math.sin(q)*r,.03,.045,.022,{s:7}).sph('#ffffff',Math.cos(q+.35)*(r-.02),y+h+.022,Math.sin(q+.35)*(r-.02),.026,.022,.026,{s:7})}y+=h+.012}b.box('#a8623a',0,.03,.235,.08,.1,.02).sph('#ffd23a',.022,.08,.247,.01);lv>1?heart(b,0,y+.12,0,.55,k):berry(b,0,y,0,.52);if(lv>2)[-1,1].forEach(s=>lolli(b,s*.21,.02,.14,.55,s<0?'#ff7ab0':'#7fd1f0'))};

/* cú lớn đứng xem ở giữa bàn: ba dáng thay nhau */
const big=(w,who,x,z,s)=>{const t=WHO[who],mk=(p,o)=>{const b=new Bld(8);voxel(b,grids(p,t.v)[o&&o.f||0],t.tone,t.v,.05,o);const g=b.done(w.mats);g.position.set(x,.36,z);g.scale.setScalar(s);w.world.add(g);return g},A={rest:mk('default'),shut:mk('default',{closed:1}),yes:mk('cheer',{flap:1}),no:mk(who==='chiioo'?'mad':'surprised')};A.shut.visible=A.yes.visible=A.no.visible=false;let m='rest',till=0,bl=3;w.mood=k=>{m=k;till=w.t+4;w.wake(4.4)};
 return t=>{if(m!=='rest'&&t>till)m='rest';let k=m;if(k==='rest'){if(t>bl){k='shut';if(t>bl+.16)bl=t+2+Math.random()*2.5}}for(const n in A)A[n].visible=n===k;const g=A[k];g.position.y=.36+(m==='yes'?Math.abs(Math.sin(t*7))*.24:Math.max(0,Math.sin(t*1.9))*.02);g.position.x=x+(m==='no'?Math.sin(t*38)*.018:0);g.rotation.y=m==='yes'?Math.sin(t*5)*.22:Math.sin(t*.6)*.08}};
const puff=(w,L,c,f='m')=>{const G=L.map((_,i)=>{const b=new Bld(7);f==='h'?heart(b,0,0,0,.5,c[i%c.length],{f:'e'}):b.sph(c[0],0,0,0,.09,.09,.09,{f:'t'});const g=b.done(w.mats,false);w.world.add(g);return g});return t=>G.forEach((g,i)=>{const[x,y,z,h]=L[i],u=(t*.28+i*.37)%1;g.position.set(x+Math.sin(u*6+i)*.07,y+u*h,z);g.scale.setScalar(Math.max(.01,Math.sin(u*PI)*(f==='h'?.55:1)));if(f==='h')g.rotation.y=t*1.5+i})};

/* ===== Thư viện cà phê của Chiioo ===== */
ST.chiioo={sky:['#7f9fc4','#f7ead0'],amb:['#fff6ea','#b89c80',.78],sun:['#ffeed4',.98,[5,9,6]],base:'#1b2b4b',mid:'#e3d8c0',tile:'#fffaf0',ink:'#14203a',g:['#f0c078','#eda58d','#8fd0c3','#c3b7e6','#a4c0ea','#c2d695','#e2b48a','#b4bfe6'],rough:.8,ch:['#c6613f','#ffd98a'],seg:14,pt:['#fff0c4',90,'up'],fog:['#ecdcc0',20,52],
 deco(b,r){const C=['#c6613f','#2a9d8f','#1b2b4b','#e8a55a','#7a4a86','#3f6fb0','#8a3a3a','#5f8f4a'];b.box('#a9764a',0,-.75,0,80,.35,80);for(let i=-12;i<13;i++)b.box(i%2?'#b5814f':'#9d6b41',i*1.3,-.4,0,1.26,.012,44);b.cyl('#1b2b4b',0,.0,-.35,1.55,.012,{s:40}).cyl('#c6613f',0,.005,-.35,1.4,.012,{s:40}).cyl('#f5e6c6',0,.01,-.35,1.28,.012,{s:40});
  [[C[2],1.5,.13,.95,.04],[C[1],1.36,.12,.88,-.06],[C[0],1.2,.11,.8,.05]].reduce((y,[c,w,h,d,q])=>{book(b,0,y,-.68,c,w,h,d,q);return y+h},0);
  /* sách, cà phê, bút, đèn quanh Chiioo */
  let y=0;[[C[1],.86,.14,.6,.1],[C[0],.8,.12,.56,-.12],[C[3],.72,.13,.5,.16],[C[2],.62,.1,.46,-.05]].forEach(([c,w,h,d,q])=>{book(b,-1.95,y,-.55,c,w,h,d,q);y+=h});plant(b,-2.95,-.7,1.15);plant(b,2.95,-.7,1.15);mug(b,1.75,0,-.35,1.45);y=0;[[C[5],.6,.1,.44,.2],[C[3],.54,.1,.4,-.1]].forEach(([c,w,h,d,q])=>{book(b,2.45,y,.45,c,w,h,d,q);y+=h});
  b.in(-2.6,0,.45,1,.3,b=>{b.cyl('#2a9d8f',0,0,0,.17,.32,{t:.18});[['#e8a55a',-.06,.03,.12],['#d9422f',.06,.04,-.1],['#3f6fb0',0,-.06,.02],['#f0c040',-.03,.08,-.06]].forEach(([c,x,z,q])=>b.cyl(c,x,.1,z,.03,.5,{s:6,r:[q,0,-q*1.5]}).cone('#f3d9ad',x+q*.72,.585,z+q*.5,.03,.07,{s:6,r:[q,0,-q*1.5]}))});
  b.in(-1.2,0,-1.25,1.25,0,b=>b.cyl('#1b2b4b',0,0,0,.2,.05).cyl('#1b2b4b',0,.05,0,.025,.75,{r:[0,0,-.12]}).cone('#c6613f',.1,.74,0,.26,.26,{t:.1}).sph('#fff0b0',.1,.76,0,.1,.08,.1,{f:'e'}));
  for(let i=0;i<5;i++)b.box('#fffdf4',-1.0+i*.48,.02,.75+r()*.25,.2,.006,.26,{r:[0,r()*2,0]});
  /* tủ sách phía sau */
  for(let s=0;s<7;s++){const X=-12.2+s*4.05;b.in(X,-.4,-6.2,1,0,b=>{b.box('#7a4d2e',0,0,-.32,3.7,4.6,.08);[-1.85,1.85].forEach(x=>b.box('#8f5c37',x,0,0,.12,4.7,.72));for(let j=0;j<6;j++)b.box('#8f5c37',0,j*.92,0,3.7,.09,.72);b.box('#6b4028',0,4.68,0,3.95,.14,.82);for(let j=0;j<5;j++){let x=-1.72;while(x<1.6){const w=.11+r()*.13,h=.5+r()*.26;if(r()<.1){x+=.3;continue}b.box(C[r()*8|0],x+w/2,j*.92+.09,.05,w-.012,h,.5,{r:[0,0,r()<.08?-.13:0]}).box('#ffe3a0',x+w/2,j*.92+.09+h*.62,.302,w*.7,.035,.006);x+=w}}})}
  /* bàn đọc hai bên */
  [-1,1].forEach(s=>{for(let i=0;i<2;i++)b.in(s*(7.6+i*.5),-.4,-2.6+i*3.6,1,0,b=>{b.rb('#8f5c37',0,.62,0,1.7,.1,1.1,{b:.03});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>b.cyl('#6b4028',x*.72,0,z*.42,.05,.64));let y=.72;for(let j=0;j<3;j++){book(b,-.35,y,-.1,C[(j+i*3+(s>0?2:0))%8],.6,.11,.44,(j-1)*.2);y+=.11}mug(b,.42,.72,.1,.7,'#fbf7ec',C[(i+1)%8])});b.in(s*6.4,-.4,-4.4,2.6,0,b=>plant(b,0,0,1))});
  for(let i=0;i<5;i++){const x=-8+i*4;b.cyl('#20242c',x,3.6,-3.6,.012,2.2,{s:5}).cone('#1b2b4b',x,3.25,-3.6,.42,.36,{t:.1}).sph('#ffe7a0',x,3.24,-3.6,.17,.13,.17,{f:'e'})}},
 anim(w){const a=big(w,'chiioo',0,-.68,1.08),s=puff(w,[[1.75,.46,-.35,.55],[1.7,.46,-.35,.6],[1.8,.46,-.33,.5]],['#ffffff']);return t=>{a(t);s(t)}}};

/* ===== Tiệm bánh ngọt của Hachimi ===== */
ST.hachimi={sky:['#ffb3cf','#fff3e6'],amb:['#fff0f5','#e09abb',.72],sun:['#fff0e2',.94,[-5,9,6]],base:'#f07fa8',mid:'#ffd3e1',tile:'#ffffff',ink:'#3e1d3b',g:['#ffd98a','#ffb0c0','#a8e6d6','#d8c0f4','#b0d8fb','#cfe9a0','#ffc9a0','#c5ccf7'],rough:.7,ch:['#ff6f9e','#fff0f5'],seg:16,pt:['#ff9ac0',120,'petal','#ffffff'],fog:['#ffdfe9',20,52],
 deco(b,r){const C=['#ff9ac0','#a8e0f5','#ffe08a','#c9b0f5','#a8e6c8','#ffb58a'];b.box('#ffc4d8',0,-.75,0,80,.35,80);for(let i=-9;i<10;i++)for(let j=-7;j<6;j++)if((i+j)&1)b.box('#ffe6ef',i*2,-.4,j*2,1.98,.012,1.98);
  b.cyl('#ffffff',0,0,-.35,1.55,.02,{s:36}).cyl('#ff9fc0',0,.012,-.35,1.42,.016,{s:36});for(let i=0;i<22;i++){const q=i/22*PI*2;b.sph(i%2?'#ffffff':'#ff9ac0',Math.cos(q)*1.5,.03,-.35+Math.sin(q)*1.5,.09,.05,.09,{s:8})}
  b.cyl('#ffffff',0,0,-.68,.78,.05,{s:30}).cyl('#fff0d8',0,.05,-.68,.68,.31,{s:30}).cyl('#ff8fb8',0,.27,-.68,.7,.1,{s:30});for(let i=0;i<16;i++){const q=i/16*PI*2;b.sph('#ff8fb8',Math.cos(q)*.685,.25-(i%3)*.035,-.68+Math.sin(q)*.685,.07,.11,.05,{s:7}).sph('#ffffff',Math.cos(q)*.7,.06,-.68+Math.sin(q)*.7,.055,.05,.055,{s:7})}
  cup(b,-1.95,0,-.55,1.75,'#a8e6d6');cup(b,1.95,0,-.55,1.75,'#d8c0f4');lolli(b,-2.75,0,-.75,1.7,'#ff7ab0');lolli(b,2.75,0,-.75,1.7,'#5fc0ee');lolli(b,-3.15,0,-.2,1.2,'#ffc23a');lolli(b,3.15,0,-.2,1.2,'#8fd05a');donut(b,-2.55,.1,.5,1.5,'#ff8fb8');donut(b,-2.5,.29,.5,1.3,'#a9713f');[['#ff9ac0',0],['#a8e6c8',.2],['#ffe08a',.4]].forEach(([c,y])=>maca(b,2.5,y,.5,1.15,c));berry(b,1.55,.03,.35,1.1);cookie(b,-1.55,.16,.3,1.3,[PI/2-.35,0,0]);
  /* đồi kem và rừng kẹo phía sau */
  for(let i=0;i<9;i++)b.sph(['#ffffff','#ffd1e0','#fff0d8'][i%3],-14+i*3.5,-1.2,-9.5-r()*2,2.7,2+r(),1.8);
  for(let i=0;i<7;i++){const x=-10.5+i*3.5;b.in(x,-.4,-5.8-(i%2)*.8,1,0,b=>{if(i%3===0){/* kem ốc quế */b.cone('#e3a860',0,0,0,.02,1.5,{t:.62,s:14}).sph(C[i%6],0,1.75,0,.72,.62,.72).sph(C[(i+2)%6],.05,2.5,0,.58,.52,.58).sph('#ef3b57',0,3.08,0,.14)}else cup(b,0,0,0,3.2,C[i%6])})}
  /* tiệm bánh có mái hiên sọc */
  [[-7.7,-2.6,.55],[7.7,-2.6,-.55]].forEach(([x,z,q],k)=>b.in(x,-.4,z,1,q,b=>{b.rb('#fff4ea',0,0,0,2.3,1.7,1.5,{b:.06}).box('#bfe9fb',-.45,.55,.76,.8,.7,.02).box('#b56a45',.62,0,.76,.5,1.15,.03).sph('#ffd23a',.8,.6,.8,.04);for(let i=0;i<8;i++)b.box(i%2?'#ffffff':k?'#8fd4ee':'#ff7ab0',-1.05+i*.3,1.42,.98,.3,.05,.62,{r:[.42,0,0]});b.rb('#ff9ac0',0,1.68,0,2.45,.2,1.65,{b:.08});cup(b,0,1.86,0,2.1,k?'#a8e0f5':'#ffb3cc');cookie(b,-.75,1.0,.79,.8,[PI/2,0,0])}));
  for(let i=0;i<12;i++){const s=i%2?1:-1;b.in(s*(6.7+r()*4),-.4,.3+r()*3,1,0,b=>i%3?lolli(b,0,0,0,2.1+r(),C[i%6]):maca(b,0,0,0,2.6,C[i%6]))}},
 anim(w){const a=big(w,'hachimi',0,-.68,1.08),h=puff(w,[[-1.95,1.05,-.55,.7],[1.95,1.05,-.55,.7],[-.75,.9,-.6,.8],[.75,.9,-.6,.8]],['#ff6f9e','#ff9ac0'],'h');return t=>{a(t);h(t)}}};
}
return{mount,install,WHO,SAY,has:t=>!!WHO[t]}})();
