/* Rebuilds assets/search-index.js from the site's own pages. Run after adding a lesson, topic or game:
   node scripts/make-search-index.js   (then raise the ?v= of search-index.js in assets/qol.js) */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const txt = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const json = (s, id) => JSON.parse(s.match(new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);
const out = [], add = (...x) => out.push(x);

[['Tự học ngữ pháp', 'Grammar self study', 'learning-hub.html', '12 thì tenses cấu trúc câu structure ôn tập quiz'],
 ['Lộ trình A1 đến C2', 'A1 to C2 route', 'route-map.html', 'CEFR trình độ level kiểm tra xếp lớp placement'],
 ['Lộ trình IELTS', 'IELTS roadmap', 'lo-trinh-ielts.html', 'band điểm mục tiêu lịch học schedule'],
 ['IELTS Writing', 'IELTS Writing', 'writing.html', 'task 1 task 2 essay bài mẫu model từ vựng collocation band viết'],
 ['Xây dựng câu', 'Sentence builder', 'sentence-grower.html', 'sentence grower viết câu complex'],
 ['Sách ngữ pháp', 'Grammar book', 'sach-ngu-phap.html', 'the standard grammar sách pdf tải download mã code'],
 ['Vocab Flashcards', 'Vocab Flashcards', 'vocab-flashcards.html', 'từ vựng thẻ từ vocabulary chính tả spelling gõ nhanh'],
].forEach(x => add('tool', ...x));
[['Đấu Tháp Ngữ Pháp', 'Grammar Tower Battle', 'games/dau-thap.html', 'game trò chơi online 4 vs 4'],
 ['Võ Đài Ngữ Pháp', 'Grammar Arena', 'games/vo-dai.html', 'game trò chơi online đấu typing'],
 ['Words Fall', 'Words Fall', 'games/mua-chu.html', 'game trò chơi mưa chữ đánh máy typing giới từ prepositions 12 thì free fall'],
 ['Monopoly', 'Monopoly', 'games/ty-phu.html', 'game trò chơi tỉ phú tỷ phú cả lớp'],
 ['Mở hòm Speaking', 'Speaking chests', 'games/mo-hom-speaking.html', 'game trò chơi nói IELTS part 1 2 3'],
].forEach(x => add('game', ...x));
[['Task 1: tái chế lon nhôm', 'Task 1: recycling aluminium cans', 'task1-tai-che-lon-nhom.html', 'process quy trình 3D writing'],
 ['Hoạt động nói trên lớp', 'Class tools', 'class-tools.html', 'giáo viên teacher vòng quay wheel sơ đồ chỗ ngồi seat plan speaking'],
 ['Cách cài lên điện thoại', 'Install on your phone', 'cai-dat.html', 'app ứng dụng iphone android màn hình chính install'],
 ['Đăng ký khóa học', 'Apply for a course', 'index.html#apply', 'form liên hệ contact'],
 ['Câu hỏi thường gặp', 'Common questions', 'index.html#faq', 'faq học phí fee lịch học'],
].forEach(x => add('page', ...x));

for (const f of fs.readdirSync(path.join(R, 'ngu-phap')).filter(f => f.endsWith('.html')).sort()) {
  const s = read('ngu-phap/' + f), h = s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1], en = txt((h.match(/<small[^>]*>([\s\S]*?)<\/small>/) || [, ''])[1]);
  const vi = txt(h.replace(/<small[\s\S]*<\/small>/, '')), heads = [...s.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(m => txt(m[1])).filter(x => !/^(Sau bài này|Tóm tắt|Luyện tập|Hình dung|Công thức|Cấu trúc$|Cách dùng)/.test(x));
  add('lesson', vi, en, 'ngu-phap/' + f, heads.join(' '));
}
const hub = read('learning-hub.html');
for (const a of json(hub, 'ssData').C.areas) for (const t of a.topics) add('structure', t.title.vi, t.title.en, 'learning-hub.html#structure/' + t.id, a.vi + ' ' + a.en);
const T = json(hub, 'ttData'); for (const t of T.DATA) add('tense', T.VI.tenses[t.id].name, t.name, 'learning-hub.html#tenses/' + t.id, 'thì tense ' + (t.signals || []).join(' '));
for (const d of json(read('route-map.html'), 'routeData').items) add('route', d.vi.t, d.title, 'route-map.html#point/' + d.id, d.level + ' ' + d.strand + ' ' + d.cat);
const g = read('sentence-grower.html'); let n = 0;
for (const m of g.matchAll(/(?<=^|\()\{id:'([\w-]+)',t:'((?:[^'\\]|\\.)*)',k:'((?:[^'\\]|\\.)*)'/gm)) { n++; add('build', m[2].replace(/\\'/g, "'"), m[2].replace(/\\'/g, "'"), 'sentence-grower.html#' + m[1], m[3].replace(/\\'/g, "'")); }

const groups = { tool: ['Công cụ', 'Tool'], game: ['Trò chơi', 'Game'], page: ['Trang', 'Page'], lesson: ['Bài học', 'Lesson'], structure: ['Cấu trúc câu', 'Structure'], tense: ['12 thì', 'Tense'], route: ['Lộ trình', 'Route'], build: ['Xây dựng câu', 'Builder'] };
const order = ['tool', 'game', 'page', 'lesson', 'tense', 'structure', 'route', 'build']; out.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
fs.writeFileSync(path.join(R, 'assets/search-index.js'), '/* Built by scripts/make-search-index.js. Do not edit by hand. [group, Vietnamese, English, address, other words] */\nwindow.TS_SEARCH_GROUPS=' + JSON.stringify(groups) + ';\nwindow.TS_SEARCH=[\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n];\n');
console.log(out.length, order.map(o => o + ' ' + out.filter(x => x[0] === o).length).join(', '));
