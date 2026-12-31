/* The Standard: counts page views and a few button clicks with GoatCounter. No cookies, no outside script.
   It sends only: the page's path and title, the site the visitor came from, and the screen width.
   The part of the address after ? or # (game room codes, chosen topics) is never sent.
   CODE is the GoatCounter code, the first part of CODE.goatcounter.com. Nothing is sent while it is empty.
   To leave your own visits out, open any page once with #khongdem at the end; do it again to undo. */
(() => {
  const CODE = 'lehoanglh2305';
  const HOST = 'lehoanglh2305.github.io', KEY = 'ts_khong_dem';
  let off = false;
  try {
    off = localStorage.getItem(KEY) === '1';
    if (location.hash === '#khongdem') {
      off = !off; off ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY);
      history.replaceState(null, '', location.pathname + location.search);
      alert(off ? 'Từ giờ trang không đếm lượt xem của máy này.' : 'Trang đếm lại lượt xem của máy này.');
    }
  } catch (e) {}
  if (!CODE || off || location.hostname !== HOST || window.top !== window) return;

  const send = (path, title, event) => {
    let from = '';
    try { const r = new URL(document.referrer); if (r.hostname !== HOST) from = r.origin; } catch (e) {}
    const q = new URLSearchParams({ p: path, t: title, s: screen.width, rnd: Math.random().toString(36).slice(2, 7) });
    if (from) q.set('r', from);
    if (event) q.set('e', 'true');
    if (navigator.webdriver) q.set('b', '153');
    const url = `https://${CODE}.goatcounter.com/count?${q}`;
    if (!navigator.sendBeacon || !navigator.sendBeacon(url)) new Image().src = url;
  };

  const page = () => send(document.title.startsWith('Không tìm thấy') ? '/404' : location.pathname.replace(/^\/thestandard/, '').replace(/index\.html$/, '') || '/', document.title);
  document.prerendering ? document.addEventListener('prerenderingchange', page, { once: true }) : page();

  /* each kind of click counts once per visit to a page */
  const KINDS = [
    ['a[href*="docs.google.com/forms"]', 'mo-form-dang-ky', 'Mở form đăng ký'],
    ['a[href$="#apply"]', 'bam-dang-ky', 'Bấm nút Đăng ký'],
    ['a[href^="mailto:"]', 'bam-email', 'Bấm gửi email']
  ], done = new Set();
  const click = e => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const k = e.target.closest && KINDS.find(k => e.target.closest(k[0]));
    if (k && !done.has(k[1])) { done.add(k[1]); send(k[1], k[2], true); }
  };
  addEventListener('click', click, true); addEventListener('auxclick', click, true);
})();
