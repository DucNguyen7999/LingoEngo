/* Tự học tiếng Anh — chạy offline: lưu sẵn khung ứng dụng + dữ liệu; ảnh lưu dần khi xem. */
const PFX = 'lingoengo-beta-'; /* kênh BETA */
const V = PFX + '4.2.2-beta.2-261219.1';
const CORE = ['./', 'index.html', 'app.css', 'manifest.webmanifest', 'js/core.js', 'js/ui.js', 'js/v-home.js', 'js/v-kids.js', 'js/v-gen.js', 'js/v-ielts.js', 'js/v-ielts2.js', 'js/v-cam.js', 'js/games.js', 'js/v-play.js', 'js/v-more.js', 'js/v-quest.js', 'js/v-level.js', 'js/v-profile.js', 'js/v-band.js', 'js/v-fest.js', 'js/v-festw.js', 'js/v-install.js', 'js/v-save.js', 'js/fire-config.js', 'js/v-fire.js', 'js/v-tidy.js', 'js/v-rank.js', 'js/v-acct.js', 'js/v-exp.js', 'js/v-event.js', 'js/v-kids2.js', 'js/v-kids3.js', 'js/v-phon.js', 'js/i18n-en.js', 'js/v-i18n.js', 'data/kplus.js', 'data/camx.js', 'data/genx.js', 'data/festw.js',
  'data/core.js', 'data/vocab.js', 'data/cefr.js', 'data/homo.js', 'data/gen.js', 'data/kids.js', 'data/ielts.js', 'data/search.js', 'data/img1.js', 'data/img2.js', 'data/img3.js', 'data/img4.js', 'data/img5.js', 'data/img6.js', 'data/img7.js', 'data/img8.js', 'icons/le4-192.png', 'icons/le4-512.png', 'icons/le4-maskable-512.png', 'icons/le4-apple-180.png', 'icons/le4-16.png', 'icons/le4-32.png', 'icons/le4-48.png', 'icons/le4.svg', 'icons/le4-beta-192.png', 'icons/le4-beta-512.png', 'icons/le4-beta-maskable-512.png', 'icons/le4-beta-apple-180.png',
  'fonts/baloo-2-latin-800-normal.woff2', 'fonts/baloo-2-vietnamese-800-normal.woff2', 'fonts/be-vietnam-pro-latin-400-normal.woff2',
  'fonts/be-vietnam-pro-latin-500-normal.woff2', 'fonts/be-vietnam-pro-latin-700-normal.woff2',
  'fonts/be-vietnam-pro-latin-800-normal.woff2', 'fonts/be-vietnam-pro-latin-ext-400-normal.woff2',
  'fonts/be-vietnam-pro-latin-ext-500-normal.woff2', 'fonts/be-vietnam-pro-latin-ext-700-normal.woff2',
  'fonts/be-vietnam-pro-latin-ext-800-normal.woff2', 'fonts/be-vietnam-pro-vietnamese-400-normal.woff2',
  'fonts/be-vietnam-pro-vietnamese-500-normal.woff2', 'fonts/be-vietnam-pro-vietnamese-700-normal.woff2',
  'fonts/be-vietnam-pro-vietnamese-800-normal.woff2', 'fonts/dancing-script-latin-700-normal.woff2',
  'fonts/dancing-script-vietnamese-700-normal.woff2', 'fonts/grenze-gotisch-latin-800-normal.woff2',
  'fonts/grenze-gotisch-vietnamese-800-normal.woff2', 'fonts/lobster-latin-400-normal.woff2', 'fonts/lobster-vietnamese-400-normal.woff2',
  'fonts/playfair-display-latin-800-normal.woff2', 'fonts/playfair-display-vietnamese-800-normal.woff2'];
/* 4.2.2-beta.2 (học theo HanyuPro): tải về máy theo từng phần, phần nào xong giữ luôn.
   SHELL (khung app: trang, giao diện, mã) bắt buộc đủ mới cài xong. Phần còn lại (dữ liệu bài học, phông, hình) tải lần lượt từng nhóm nhỏ:
   - lần cài ĐẦU TIÊN: tệp nào lỗi thì bỏ qua, mỗi lần mở app sau đó tải bù tệp còn thiếu (trước đây chỉ 1 tệp lỗi là phải tải lại cả 89 tệp, trên iPhone mạng yếu có thể không bao giờ xong);
   - lên BẢN MỚI: phải đủ hết mới thay bản cũ (bản cũ vẫn học offline được trong lúc chờ). */
const SHELL = CORE.filter(u => !/^(data|fonts|icons)\//.test(u) || u === 'data/core.js'), REST = CORE.filter(u => !SHELL.includes(u));
const getOne = (c, u) => fetch(new Request(u, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r); });
const fillRest = (c, strict) => (async () => {
  const miss = []; for (const u of REST) if (!(await c.match(u))) miss.push(u);
  for (let i = 0; i < miss.length; i += 4) {
    const rs = await Promise.allSettled(miss.slice(i, i + 4).map(u => getOne(c, u)));
    if (strict && rs.some(r => r.status === 'rejected')) throw new Error('rest');
  }
})();
let filling = null;
const fill = () => filling || (filling = caches.open(V).then(c => fillRest(c, false)).catch(() => { }).then(() => { filling = null; }));
/* 4.2.2: thư viện Firebase (đăng nhập, đồng bộ) ở www.gstatic.com cũng lưu trên máy: mất mạng vẫn mở được tài khoản đã đăng nhập,
   có mạng lại là đồng bộ tiếp ngay, không phải mở lại app. Tên kho không bắt đầu bằng 'lingoengo-' nên đổi phiên bản không bị xoá. */
const LIB = 'le-lib-firebase-13.4.0', LIBURL = 'https://www.gstatic.com/firebasejs/13.4.0/';
const LIBS = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js', 'firebase-app-check.js'];
const libGet = req => caches.open(LIB).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; })));
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys(), first = !ks.some(k => k.startsWith(PFX) && k !== V && !(PFX === 'lingoengo-' && k.startsWith('lingoengo-beta-')));
    const c = await caches.open(V);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    await fillRest(c, !first);
    await self.skipWaiting();
  })());
  /* không bắt buộc: thiếu mạng tới gstatic thì lần mở sau lưu tiếp */
  caches.open(LIB).then(c => Promise.all(LIBS.map(f => c.match(LIBURL + f).then(r => r || fetch(LIBURL + f, { mode: 'cors' }).then(res => res.ok && c.put(LIBURL + f, res)).catch(() => { }))))).catch(() => { });
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith(PFX) && (PFX !== 'lingoengo-' || !k.startsWith('lingoengo-beta-'))).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* trang hỏi: đã lưu đủ để học không cần mạng chưa? ('fill' = tải bù phần còn thiếu rồi trả lời) */
const status = () => caches.open(V).then(c => Promise.all(CORE.map(u => c.match(u)))).then(rs => ({ t: 'offst', v: V, have: rs.filter(Boolean).length, total: CORE.length }));
self.addEventListener('message', e => {
  const d = e.data; if (!d || (d.t !== 'offst' && d.t !== 'fill')) return;
  const reply = () => status().then(st => { e.source && e.source.postMessage(st); });
  e.waitUntil(d.t === 'fill' ? reply().then(fill).then(reply) : reply());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) { if (u.href.startsWith(LIBURL)) e.respondWith(libGet(e.request)); return; }
  /* trang beta (/beta/) có service worker riêng: bản chính không lưu hộ, không trả tệp của beta */
  const SC = new URL('./', location).pathname; if (PFX === 'lingoengo-' && u.pathname.startsWith(SC + 'beta/')) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).then(res => {
    /* như HanyuPro: tệp nào đã tải qua mạng thì giữ lại trên máy (trừ sw.js) */
    if (res.ok && res.type === 'basic' && !u.pathname.endsWith('/sw.js')) { const cp = res.clone(); caches.open(V).then(c => c.put(u.pathname.startsWith(new URL('./', location).pathname) ? new URL(u.pathname, location).href : e.request, cp)); }
    return res;
  }).catch(() => e.request.mode === 'navigate' || /\.html$|\/$/.test(u.pathname) ? caches.open(V).then(c => c.match('index.html')) : Response.error())));
});
