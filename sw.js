/* The Standard: lets the route map and learning hub open without internet.
   Pages: newest copy from the internet when online, saved copy when offline.
   Change VERSION after an update to clear old saved files. */
const VERSION = "ts-2027-01-02a";
const FONTS = "ts-fonts";
const CORE = ["./route-map.html", "./learning-hub.html", "./writing.html", "./sentence-grower.html", "./lo-trinh-ielts.html", "./task1-tai-che-lon-nhom.html", "./vocab-flashcards.html", "./assets/vocab-flashcards-deck.js", "./ngu-phap/hien-tai-don.html", "./cai-dat.html", "./assets/qol.js", "./assets/qol.css", "./assets/search-index.js", "./404.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./assets/logo-black.png", "./assets/logo-letters.svg", "./assets/logo-dot.svg", "./assets/logo-white.png", "./assets/footer.css", "./assets/shell.css", "./assets/fx.css", "./assets/fx.js", "./assets/motion.css", "./assets/motion.js", "./assets/owls.js", "./assets/nav.css", "./assets/nav.js", "./assets/theme.js", "./assets/three-r128.min.js", "./assets/footer.js", "./assets/lesson-play.css", "./fonts/playfair-400.woff2",
  "./NotoSans-Regular.woff2", "./NotoSans-Medium.woff2", "./NotoSans-SemiBold.woff2", "./NotoSans-Bold.woff2",
  "./fonts/barlow-400.woff2", "./fonts/barlow-600.woff2", "./fonts/barlow-condensed-700.woff2", "./fonts/barlow-condensed-800.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => fetch(u, {cache: "reload"}).then(plain).then(r => { if (!r.ok) throw new Error(u); return c.put(u, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("ts-") && k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Some hosts redirect page.html to page, and a saved redirect cannot open a page later: keep a plain copy.
const plain = res => res.redirected ? res.blob().then(b => new Response(b, {status: res.status, headers: res.headers})) : res;
// Finds a saved page whether or not its address ends in .html.
const saved = req => caches.match(req, {ignoreSearch: true}).then(m => m || caches.match(new URL(req.url).pathname.replace(/\/$/, "/index") + ".html"));
const keep = (cacheName, req, res) => { if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(cacheName).then(c => c.put(req, copy)); } return res; };

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // The grammar games load their own libraries and need the live network: leave them alone.
  if (url.origin === self.location.origin && url.pathname.includes("/games/")) return;
  // Video uses range requests that the cache cannot store: let the browser fetch it directly.
  if (req.destination === "video" || /\.(mp4|webm)$/i.test(url.pathname)) return;
  if (url.origin === self.location.origin) {
    if (req.mode === "navigate") {
      e.respondWith(fetch(req).then(res => keep(VERSION, req, res))
        .catch(() => saved(req).then(m => m || caches.match("./route-map.html"))));
      return;
    }
    e.respondWith(fetch(req).then(res => keep(VERSION, req, res)).catch(() => caches.match(req, {ignoreSearch: true})));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(m => {
      const net = fetch(req).then(res => keep(FONTS, req, res)).catch(() => m);
      return m || net;
    })));
  }
});
