/* Splits the site into two folders, without changing the files in this repository:
     mo/        the open site: introduction, sign-up, roadmaps, one sample lesson and one game.
                Every other page becomes a short "for students" page at the same address, so no link breaks.
     hoc-vien/  the whole site, to be published behind a login.

   node scripts/tach-trang.js <output folder> <student site address, https://...>

   To open or lock a page, edit MO below and run again. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), OUT = process.argv[2], DEST = (process.argv[3] || '').replace(/\/+$/, '');
const OLD = 'https://lehoanglh2305.github.io/thestandard/';
const MO = ['index.html', '404.html', 'cai-dat.html', 'lo-trinh-ielts.html', 'route-map.html', 'sach-ngu-phap.html', 'ke-12-thi.html',
  'ngu-phap/hien-tai-don.html', 'games/index.html', 'games/mua-chu.html'];
if (!OUT || !/^https?:\/\/[^/]+$/.test(DEST)) { console.error('node scripts/tach-trang.js <output folder> <https://student-site>'); process.exit(1); }
if (fs.existsSync(OUT) && fs.readdirSync(OUT).length) { console.error('The output folder must be empty: ' + OUT); process.exit(1); }

const files = execFileSync('git', ['ls-files', '-z'], { cwd: R, encoding: 'utf8' }).split('\0')
  .filter(f => f && !/^(\.|scripts\/|README|LICENSE)/.test(f));
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const write = (d, f, s) => { const p = path.join(OUT, d, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const copy = (d, f) => write(d, f, fs.readFileSync(path.join(R, f)));
const isText = f => /\.(html|js|css|webmanifest|svg)$/.test(f);
const missing = MO.filter(f => !files.includes(f));
if (missing.length) { console.error('Not found: ' + missing.join(', ')); process.exit(1); }

/* student site */
for (const f of files) copy('hoc-vien', f);
write('hoc-vien', '404.html', read('404.html').split(OLD).join('/').split('"/thestandard/').join('"/'));
write('hoc-vien', '_headers', '/*\n  X-Robots-Tag: noindex, nofollow\n  Referrer-Policy: same-origin\n');
write('hoc-vien', 'robots.txt', 'User-agent: *\nDisallow: /\n');
/* behind a login the browser must send the session with the app manifest */
for (const f of files.filter(f => f.endsWith('.html') && f !== '404.html'))
  write('hoc-vien', f, read(f).replace(/<link rel="manifest" (?![^>]*crossorigin)/g, '<link rel="manifest" crossorigin="use-credentials" '));

/* open site: the open pages, then only the files they really use */
const esc = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const gate = f => {
  const s = read(f), up = '../'.repeat(f.split('/').length - 1), one = re => (s.match(re) || [, ''])[1].trim();
  const title = one(/<title>([\s\S]*?)<\/title>/), desc = one(/<meta name="description" content="([^"]*)"/), img = one(/<meta property="og:image" content="([^"]*)"/);
  const name = title.split(' · ')[0].split(' | ')[0];
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="Dành cho học viên The Standard">${img ? `\n<meta property="og:image" content="${img}">` : ''}
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<script>try{var t=localStorage.getItem("standardRouteMap.v1.theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<style>
@font-face{font-family:"Barlow";src:url(${up}fonts/barlow-400.woff2) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Barlow";src:url(${up}fonts/barlow-600.woff2) format("woff2");font-weight:500 700;font-display:swap}
@font-face{font-family:"Barlow Condensed";src:url(${up}fonts/barlow-condensed-800.woff2) format("woff2");font-weight:800;font-display:swap}
:root{--ink:#4b2a22;--muted:#6b4a3e;--canvas:#f4e6cf;--card:#fffaf2;--line:#d9c3a3;--link:#1f5bb5;color-scheme:light}
:root[data-theme="dark"]{--ink:#f4e6cf;--muted:#d9c3a3;--canvas:#2a1813;--card:#3a221b;--line:#6b4a3e;--link:#9dbdf2;color-scheme:dark}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--ink:#f4e6cf;--muted:#d9c3a3;--canvas:#2a1813;--card:#3a221b;--line:#6b4a3e;--link:#9dbdf2;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;background:var(--canvas);color:var(--ink);font:400 18px/1.55 Barlow,Arial,sans-serif}
header{padding:22px 24px}header img{height:22px;width:auto;display:block}.dk{display:none}
:root[data-theme="dark"] .lt{display:none}:root[data-theme="dark"] .dk{display:block}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .lt{display:none}:root:not([data-theme="light"]) .dk{display:block}}
main{width:min(620px,100% - 32px);margin:auto;padding:32px 0 64px}
.k{margin:0;font-weight:600;color:var(--muted)}
h1{margin:8px 0 0;font:800 clamp(40px,8vw,64px)/1.08 "Barlow Condensed","Arial Narrow",sans-serif;text-wrap:balance}
p{margin:16px 0 0;max-width:56ch}.en{color:var(--muted);font-size:16px}
.row{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.b{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 24px;border:1.5px solid var(--ink);border-radius:999px;color:var(--ink);font-weight:600;text-decoration:none}
.b.on{background:var(--ink);color:var(--canvas)}
.free{margin-top:36px;padding:18px 20px;border:1px solid var(--line);border-radius:18px;background:var(--card)}.free p{margin:0}
a{color:var(--link);text-underline-offset:3px}:focus-visible{outline:3px solid var(--link);outline-offset:3px}
</style>
</head>
<body>
<header><a href="${up || './'}" aria-label="The Standard"><img class="lt" src="${up}assets/logo-black.png" alt="" width="760" height="96"><img class="dk" src="${up}assets/logo-white.png" alt="" width="760" height="96"></a></header>
<main>
  <p class="k">Dành cho học viên</p>
  <h1>${name}</h1>
  <p>Bạn đăng nhập bằng email đã đăng ký với thầy. Một mã sẽ được gửi vào email đó, bạn không cần mật khẩu.</p>
  <p class="en" lang="en">For students. Sign in with the email you registered with. A code is sent to it, so there is no password.</p>
  <div class="row"><a class="b on" id="vao" href="${DEST}/${f}">Đăng nhập</a><a class="b" href="${up || './'}index.html#apply">Đăng ký học</a></div>
  <div class="free"><p>Chưa là học viên? Bạn thử <a href="${up}ngu-phap/hien-tai-don.html">bài Hiện tại đơn</a> hoặc chơi <a href="${up}games/mua-chu.html">Words Fall</a>, không cần đăng nhập.</p></div>
</main>
<script>var v=document.getElementById("vao");v.href+=location.search+location.hash;addEventListener("hashchange",function(){v.href=v.href.split("#")[0]+location.hash})</script>
<script src="${up}assets/dem.js" defer></script>
</body>
</html>
`;
};
const pages = files.filter(f => f.endsWith('.html')), locked = pages.filter(f => !MO.includes(f));
const use = new Set(MO), gates = Object.fromEntries(locked.map(f => [f, gate(f)]));
const rest = files.filter(f => !f.endsWith('.html')), queue = [...MO.map(read), ...Object.values(gates)];
['sw.js', 'sitemap.xml', 'manifest.webmanifest', ...files.filter(f => /OFL/.test(f))].forEach(f => use.add(f));
queue.push(read('manifest.webmanifest'));
while (queue.length) {
  const s = queue.pop();
  for (const f of rest) if (!use.has(f) && s.includes(path.basename(f))) { use.add(f); if (isText(f) && fs.statSync(path.join(R, f)).size < 4e5) queue.push(read(f)); }
}
for (const f of use) copy('mo', f);
for (const f of locked) write('mo', f, gates[f]);
/* the offline copy may only list files that are still here */
write('mo', 'sw.js', read('sw.js').replace(/const CORE = (\[[\s\S]*?\]);/, (m, a) => 'const CORE = ' + JSON.stringify(JSON.parse(a).filter(x => use.has(x.slice(2)))) + ';')
  .replace(/const VERSION = "([^"]+)"/, 'const VERSION = "$1-mo"'));
write('mo', 'sitemap.xml', read('sitemap.xml').replace(/\s*<url>[\s\S]*?<\/url>/g, u => { const p = u.match(/<loc>([^<]*)/)[1].replace(OLD, '') || 'index.html'; return use.has(p.endsWith('/') ? p + 'index.html' : p) ? u : ''; }));
console.log(`mo: ${use.size} files, ${MO.length} open pages, ${locked.length} locked pages. hoc-vien: ${files.length + 2} files.`);
console.log('Kept out of the open site: ' + rest.filter(f => !use.has(f)).join(', '));
