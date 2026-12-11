/* 3.6.0: cài Lingo Engo thành app trên máy tính (Claude desktop) và hướng dẫn thêm vào màn hình điện thoại.
   Trong cửa sổ app đã cài: đặt icon riêng cho Dock / thanh tác vụ (desktop.app.dock.setIcon). */
(function () {
'use strict';
const A = window.App, { esc, $ } = A;
let dk = null; A.installState = 'checking'; A.deskApi = 'checking';
const toDataURL = src => new Promise(ok => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, 0, 0, 256, 256); try { ok(c.toDataURL('image/png')); } catch (e) { ok(null); } }; im.onerror = () => ok(null); im.src = src; });
const reDraw = () => { if (['home', 'caiapp', 'caidat'].includes((A.current || {}).name)) A.render(); };
/* 3.7.1: theo desktop.d.ts — ngoài cửa sổ app chỉ có install; trong cửa sổ app (kể cả trước khi cài) có app.dock + install */
async function deskInit() {
  try {
    if (!window.claude || !window.claude.use) { if (A.installState === 'checking') A.installState = 'unavailable'; A.deskApi = 'none'; reDraw(); return; }
    const to = setTimeout(() => { if (A.installState === 'checking') { A.installState = 'unavailable'; A.deskApi = 'slow'; reDraw(); } }, 15000);
    dk = await window.claude.use('desktop'); clearTimeout(to);
    if (!dk) { A.installState = 'unavailable'; A.deskApi = 'none'; reDraw(); return; }
    A.deskApi = 'ok';
    const inWin = !!(dk.app && dk.app.dock);
    if (inWin) { const url = await toDataURL('icons/le4-256.png'); if (url) dk.app.dock.setIcon(url).catch(() => { }); }
    const st = dk.install ? await dk.install.state().catch(() => 'unavailable') : 'unavailable';
    A.installState = st === 'available' ? 'available' : inWin ? 'inapp' : st;
  } catch (e) { A.installState = 'unavailable'; }
  reDraw();
}
A.installBtn = () => A.installState === 'pwa' ? '<button class="btn" data-pwainst>📲 Cài Lingo Engo thành app</button>' : A.installState === 'pwainst' ? '<span class="chip ok">✓ Đã cài Lingo Engo</span>' : A.installState === 'available' ? '<button class="btn" data-install>💻 Cài Lingo Engo thành app trên máy này</button>'
  : A.installState === 'installed' ? '<span class="chip ok">✓ Máy này đã cài Lingo Engo</span>' + (dk && dk.install && dk.install.open ? ' <button class="btn" data-openapp>Mở app Lingo Engo</button>' : '')
  : A.installState === 'inapp' ? '<span class="chip ok">✓ Bạn đang dùng app Lingo Engo trên máy tính</span>' : '';
let INSMSG = '';
document.addEventListener('click', e => {
  const i = e.target.closest('[data-install]'), o = e.target.closest('[data-openapp]');
  if (i) {
    if (!dk || !dk.install) { INSMSG = 'Nút cài chỉ chạy trong app Claude trên máy tính. Hãy mở Lingo Engo bằng app Claude cho Windows hoặc Mac.'; A.render(); return; }
    /* gọi thẳng trong cú bấm, không await gì trước (thiếu cú bấm sẽ bị EPERM) */
    dk.install.request().then(async r => {
      INSMSG = r === 'installed' ? '✓ Claude đang cài Lingo Engo. Xong sẽ có trong menu Start › Claude Apps (Windows) hoặc Ứng dụng › Claude Apps (Mac).'
        : r === 'cancelled' ? 'Bạn đã huỷ cài đặt.' : r === 'unavailable' ? 'Máy này chưa cài được: hãy cập nhật app Claude (Windows: ☰ › Help › Check for Updates, Mac: Claude › Check for Updates) rồi thử lại.' : 'Chưa cài được. Thử cách menu: bấm tên trang (hoặc chuột phải) › Install as app.';
      A.installState = await dk.install.state().catch(() => A.installState); A.render();
    }).catch(er => { INSMSG = 'Chưa cài được (' + ((er && er.message) || er) + '). Thử cách menu: bấm tên trang › Install as app.'; A.render(); });
  }
  if (o && dk && dk.install && dk.install.open) dk.install.open().catch(() => { });
  if (e.target.closest('[data-pwainst]') && BIP) { BIP.prompt(); BIP.userChoice.then(c => { if (c && c.outcome === 'accepted') { A.installState = 'pwainst'; BIP = null; } A.render(); }).catch(() => { }); }
});
A.insMsg = () => { const m = INSMSG; return m; };
const ua = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)), isAnd = /Android/.test(ua), isMac = !isIOS && /Mac/.test(navigator.platform), isWin = /Win/.test(navigator.platform);
/* 3.7.0: giống HanyuPro — đường dẫn + sao chép, tải icon LE (downloads), hướng dẫn Windows / macOS / iPhone / Android */
const ARTURL = 'https://claude.ai/artifact/3EfdXMPnX12VoxEy6nxZio';
const HOSTED = /^https?:$/.test(location.protocol) && !/claude|anthropic|localhost|127\.0\.0\.1/.test(location.hostname);
const APPURL = HOSTED ? location.origin + location.pathname.replace(/index\.html$/, '') : ARTURL;
/* 3.8.1: trên tên miền riêng, trình duyệt (Chrome/Edge/Android) tự cho cài app có icon LE */
let BIP = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); BIP = e; if (A.installState !== 'available' && A.installState !== 'installed') A.installState = 'pwa'; if ((A.current || {}).name === 'caiapp') A.render(); });
addEventListener('appinstalled', () => { BIP = null; A.installState = 'pwainst'; if ((A.current || {}).name === 'caiapp') A.render(); });
const STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
let DLS = null, INS = '';
setTimeout(async () => { try { if (window.claude && window.claude.use) DLS = await window.claude.use('downloads'); } catch (e) { DLS = null; } if ((A.current || {}).name === 'caiapp') A.render(); }, 400);
const OSK = isIOS ? 'ios' : isAnd ? 'and' : isWin ? 'win' : isMac ? 'mac' : 'win';
const ICON = { ios: ['icons/icon-full-1024.png', 'LingoEngo-icon-1024.png'], and: ['icons/icon-android-512.png', 'LingoEngo-icon-512.png'] };
/* 4.0.0: trang Cài app dùng đường dẫn website (GitHub Pages), không dùng link Claude artifact */
/* bản beta có icon riêng (dải chữ BETA), chỉ có trong thư mục beta/ */
const APPICON = window.LE_CHANNEL === 'beta' ? 'icons/le4-beta-192.png' : 'icons/le4-192.png';
const WEBURL = window.LE_CHANNEL ? 'https://ducnguyen7999.github.io/LingoEngo/' + window.LE_CHANNEL + '/' : 'https://ducnguyen7999.github.io/LingoEngo/';
const ONWEB = HOSTED && /github\.io$/.test(location.hostname);
const where = () => STANDALONE ? ['ok', '✓ Bạn đang dùng Lingo Engo dạng app trên máy này.']
  : A.installState === 'pwainst' ? ['ok', '✓ Đã cài Lingo Engo. Mở từ màn hình chính, Start hoặc Dock.']
  : A.installState === 'pwa' ? ['go', 'Trình duyệt này cài được Lingo Engo: bấm nút “Cài Lingo Engo thành app” ngay dưới.']
  : !HOSTED ? ['warn', 'Bạn đang mở Lingo Engo bên trong Claude. Muốn cài thành app, hãy mở đường dẫn website bên dưới bằng trình duyệt (Chrome, Edge hoặc Safari) rồi làm theo hướng dẫn.']
  : isIOS ? ['go', 'Bạn đang dùng iPhone / iPad: làm theo 3 bước ở mục iPhone bên dưới (cần mở bằng Safari).']
  : isAnd ? ['go', 'Bạn đang dùng Android: làm theo mục Android bên dưới (mở bằng Chrome).']
  : ['go', 'Bạn đang dùng máy tính: làm theo mục ' + (isMac ? 'macOS' : 'Windows') + ' bên dưới.'];
const STEPS = {
  and: ['🤖', 'Android', `<ol><li>Mở <b>Chrome</b>, vào đường dẫn Lingo Engo ở trên.</li><li>Bấm <b>⋮</b> (góc trên bên phải) › <b>Cài đặt ứng dụng</b> (hoặc <b>Thêm vào màn hình chính</b> › <b>Cài đặt</b>).</li><li>Icon <b>LE</b> xuất hiện trên màn hình chính và trong danh sách ứng dụng. Mở như app bình thường, không có thanh địa chỉ.</li></ol><p class="small mute">Samsung Internet: ☰ › <b>Thêm trang vào</b> › <b>Màn hình chờ</b>.</p>`],
  ios: ['📱', 'iPhone · iPad', `<ol><li>Mở đường dẫn Lingo Engo bằng <b>Safari</b> (Chrome trên iPhone cũng có nút Chia sẻ tương tự).</li><li>Bấm nút <b>Chia sẻ</b> <span aria-hidden="true">⬆︎</span> › kéo xuống chọn <b>Thêm vào MH chính</b>. Nếu có công tắc <b>Mở dưới dạng ứng dụng web</b> thì để bật.</li><li>Đặt tên “Lingo Engo” › <b>Thêm</b>. Icon <b>LE</b> hiện trên màn hình chính, mở toàn màn hình như app.</li></ol>`],
  win: ['🪟', 'Windows', `<ol><li>Mở đường dẫn Lingo Engo bằng <b>Chrome</b> hoặc <b>Edge</b>.</li><li><b>Chrome:</b> bấm biểu tượng <b>Cài đặt</b> ở cuối thanh địa chỉ, hoặc <b>⋮</b> › <b>Truyền, lưu và chia sẻ</b> › <b>Cài đặt trang dưới dạng ứng dụng</b>.<br><b>Edge:</b> <b>⋯</b> › <b>Ứng dụng</b> › <b>Cài đặt trang web này dưới dạng ứng dụng</b>.</li><li>Bấm <b>Cài đặt</b>. Lingo Engo có trong menu Start; nhấn chuột phải icon trên thanh tác vụ › <b>Ghim vào thanh tác vụ</b>.</li></ol>`],
  mac: ['🍎', 'macOS', `<ol><li><b>Safari</b> (macOS Sonoma trở lên): mở đường dẫn › menu <b>Tệp</b> › <b>Thêm vào Dock</b> › <b>Thêm</b>.</li><li><b>Chrome / Edge:</b> bấm biểu tượng <b>Cài đặt</b> ở cuối thanh địa chỉ (hoặc <b>⋮</b> › <b>Truyền, lưu và chia sẻ</b> › <b>Cài đặt trang dưới dạng ứng dụng</b>) › <b>Cài đặt</b>.</li><li>Lingo Engo có trong Launchpad / thư mục Ứng dụng; kéo icon vào Dock để mở nhanh.</li></ol>`]};
A.route('caiapp', async view => {
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '📲 Cài Lingo Engo lên máy', sub: 'Cài từ website, không cần kho ứng dụng. Dùng được trên Android, iPhone, iPad, Windows và Mac.' });
  const order = [OSK, ...['and', 'ios', 'win', 'mac'].filter(k => k !== OSK)], [wk, wt] = where(), msg = INS;
  b.innerHTML = `${msg ? `<div class="znote" style="margin-bottom:12px">${esc(msg)}</div>` : ''}
    <div class="icard"><img src="${APPICON}" alt="Icon Lingo Engo" width="64" height="64"><div style="min-width:0"><b>Website Lingo Engo</b><code class="instu">${WEBURL}</code>
      <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button class="btn sm" data-copyurl>📋 Sao chép đường dẫn</button>${ONWEB ? '' : `<a class="btn sm ghost" href="${WEBURL}" target="_blank" rel="noopener">🌐 Mở website</a>`}${A.installState === 'pwa' || A.installState === 'pwainst' ? A.installBtn() : ''}</div></div></div>
    <p class="small instst ${wk}">${esc(wt)}</p>
    ${order.map(k => `<details class="ib"${k === OSK ? ' open' : ''}><summary>${STEPS[k][0]} ${STEPS[k][1]}${k === OSK ? ' <span class="chip ok">Máy của bạn</span>' : ''}</summary><div>${STEPS[k][2]}</div></details>`).join('')}
    <details class="ib"><summary>✨ Sau khi cài</summary><ul><li><b>Tự cập nhật:</b> mỗi lần mở app, Lingo Engo tự lấy bản mới nhất; đang học thì hiện nút “Cập nhật ngay”.</li><li><b>Đồng bộ tiến độ:</b> vào <a href="#caidat">Cài đặt</a> › <b>Đăng nhập để đồng bộ</b> bằng Google hoặc email. Đăng nhập cùng tài khoản trên điện thoại và máy tính là tiến độ tự khớp.</li><li><b>Gỡ app:</b> nhấn giữ icon › Gỡ / Xoá (điện thoại), hoặc mở app › ⋮ › Gỡ cài đặt (Chrome, Edge).</li></ul></details>
    <p class="small mute" style="margin-top:12px">Gửi đường dẫn website cho người khác để họ tự cài. Mỗi người đăng nhập tài khoản riêng để lưu tiến độ của mình.</p>`;
});
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-copyurl],[data-dlicon]'); if (!t) return;
  if (t.hasAttribute('data-copyurl')) { try { await navigator.clipboard.writeText(WEBURL); INS = '✓ Đã sao chép đường dẫn.'; } catch (er) { INS = 'Không sao chép tự động được, bạn chọn và sao chép đường dẫn ở trên nhé.'; } A.render(); return; }
  const k = t.dataset.dlicon; if (!DLS || !ICON[k]) return;
  try { const r = await fetch(ICON[k][0]); const data = new Uint8Array(await r.arrayBuffer()); await DLS.save({ filename: ICON[k][1], data }); INS = '✓ Đã lưu icon Lingo Engo.'; }
  catch (er) { INS = er && er.code === 'declined' ? 'Bạn đã huỷ tải icon.' : 'Không tải được icon ở đây. Thử mở trang bằng trình duyệt.'; }
  A.render();
});
/* thêm lối vào: menu bên & Cài đặt */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const side = $('#side'), n = (A.current || {}).name;
    const v = $('#view');
    if (n === 'caidat') { const pb = $('.pb', v); if (pb && !$('.instset', v)) pb.insertAdjacentHTML('afterbegin', `<p class="instset small"><a class="flink" href="#caiapp">📲 Cài Lingo Engo lên điện thoại / máy tính ›</a></p>`); }
    const cf = v && $('.crfoot', v);
    if (cf && n !== 'dangky' && !$('.flinks', cf)) cf.insertAdjacentHTML('beforeend', `<span class="flinks"><a class="flink" href="#info">ℹ Thông tin</a> · <a class="flink" href="#caiapp">📲 Cài app</a>${A.isAdmin ? ' · <a class="flink" href="#quantri">🛠 Quản trị viên</a>' : ''}</span>`);
  } catch (e) { }
  return r;
};
setTimeout(deskInit, 300);
})();
