/* Tự học tiếng Anh — chạy offline: lưu sẵn khung ứng dụng + dữ liệu; ảnh lưu dần khi xem. */
const PFX = 'lingoengo-beta-'; /* kênh BETA */
const V = PFX + '4.2.1-beta.10-261214.11';
const CORE = ['./', 'index.html', 'app.css', 'manifest.webmanifest', 'js/core.js', 'js/ui.js', 'js/v-home.js', 'js/v-kids.js', 'js/v-gen.js', 'js/v-ielts.js', 'js/v-ielts2.js', 'js/v-cam.js', 'js/games.js', 'js/v-play.js', 'js/v-more.js', 'js/v-quest.js', 'js/v-level.js', 'js/v-profile.js', 'js/v-band.js', 'js/v-fest.js', 'js/v-festw.js', 'js/v-install.js', 'js/v-save.js', 'js/fire-config.js', 'js/v-fire.js', 'js/v-tidy.js', 'js/v-rank.js', 'js/v-acct.js', 'js/v-exp.js', 'js/v-event.js', 'js/v-kids2.js', 'js/v-kids3.js', 'js/v-phon.js', 'js/i18n-en.js', 'js/v-i18n.js', 'data/kplus.js', 'data/camx.js', 'data/genx.js', 'data/festw.js',
  'data/core.js', 'data/vocab.js', 'data/cefr.js', 'data/homo.js', 'data/gen.js', 'data/kids.js', 'data/ielts.js', 'data/search.js', 'data/img1.js', 'data/img2.js', 'data/img3.js', 'data/img4.js', 'data/img5.js', 'data/img6.js', 'data/img7.js', 'data/img8.js', 'icons/le4-192.png', 'icons/le4-512.png', 'icons/le4-maskable-512.png', 'icons/le4-apple-180.png', 'icons/le4-32.png', 'icons/le4.svg', 'icons/le4-beta-192.png', 'icons/le4-beta-512.png', 'icons/le4-beta-maskable-512.png', 'icons/le4-beta-apple-180.png',
  'fonts/be-vietnam-pro-vietnamese-400-normal.woff2', 'fonts/be-vietnam-pro-latin-400-normal.woff2', 'fonts/be-vietnam-pro-latin-ext-400-normal.woff2',
  'fonts/be-vietnam-pro-vietnamese-500-normal.woff2', 'fonts/be-vietnam-pro-latin-500-normal.woff2', 'fonts/be-vietnam-pro-vietnamese-700-normal.woff2',
  'fonts/be-vietnam-pro-latin-700-normal.woff2', 'fonts/be-vietnam-pro-vietnamese-800-normal.woff2', 'fonts/be-vietnam-pro-latin-800-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith(PFX) && (PFX !== 'lingoengo-' || !k.startsWith('lingoengo-beta-'))).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && (u.pathname.includes('/img/') || u.pathname.includes('/fonts/'))) { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match('index.html'))));
});
