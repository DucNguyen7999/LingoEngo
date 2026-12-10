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
    if (inWin) { const url = await toDataURL('icons/icon-256.png'); if (url) dk.app.dock.setIcon(url).catch(() => { }); }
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
const dlBtn = k => DLS ? `<button class="btn sm" data-dlicon="${k}">⬇ Tải icon Lingo Engo</button>` : `<a class="btn sm" href="${ICON[k][0]}" target="_blank" rel="noopener" download="${ICON[k][1]}">⬇ Mở ảnh icon</a> rồi nhấn giữ ảnh › <b>Lưu vào Ảnh</b>`;
const deskSteps = os => HOSTED ? `<ol><li>Mở đường dẫn Lingo Engo bằng <b>Chrome</b> hoặc <b>Edge</b>${os === 'mac' ? ' (hoặc Safari)' : ''}.</li><li>Bấm nút <b>Cài Lingo Engo thành app</b> ở trên, hoặc biểu tượng <b>Cài đặt</b> ở cuối thanh địa chỉ (Chrome: ⋮ › Truyền, lưu và chia sẻ › Cài đặt trang dưới dạng ứng dụng; Edge: ⋯ › Ứng dụng › Cài đặt trang web này)${os === 'mac' ? '. Safari: Tệp › Thêm vào Dock' : ''}.</li><li>App có cửa sổ và icon LE riêng, mở từ ${os === 'win' ? 'menu Start hoặc Desktop' : 'Launchpad / Dock'}.</li></ol>` : `<ol><li>Cài <a href="https://claude.ai/download" target="_blank" rel="noopener">Claude cho ${os === 'win' ? 'Windows' : 'Mac'}</a> (bản mới, từ 6.28899.0) và đăng nhập. Trình duyệt web và điện thoại không cài được kiểu này.</li><li>Trong app Claude, mở đường dẫn Lingo Engo (dán vào ô chat rồi bấm vào link, hoặc mở từ mục Artifacts).</li><li>Bấm nút <b>Cài Lingo Engo thành app</b> ở đầu trang này. Nếu không thấy nút: bấm <b>tên trang</b> ở trên cùng (hoặc chuột phải vào trang) › <b>Install as app</b> (có thể nằm trong <b>Details</b>, hoặc <b>Share › Install as app</b>) › <b>Install</b>.</li><li>${os === 'win' ? 'Mở Lingo Engo từ menu Start › thư mục <b>Claude Apps</b>, hoặc lối tắt ngoài Desktop.' : 'Mở từ Ứng dụng › <b>Claude Apps</b>, Spotlight hoặc Launchpad. Giữ trên Dock: chuột phải icon › Tùy chọn › Giữ trong Dock.'} Trong app Claude cũng có ở File › Apps.</li><li>Không thấy “Install as app”: cập nhật app Claude (${os === 'win' ? '☰ › Help › Check for Updates' : 'Claude › Check for Updates'}). Mở app đã cài cần có mạng và đang đăng nhập Claude.</li></ol>`;
const deskStatus = () => STANDALONE ? '✓ Bạn đang dùng Lingo Engo dạng app.' : A.installState === 'pwa' ? '✓ Trình duyệt này cài được Lingo Engo thành app: bấm nút Cài bên dưới.' : A.installState === 'pwainst' ? '✓ Đã cài Lingo Engo.' : HOSTED && (isIOS || isAnd) ? 'Trên điện thoại: thêm Lingo Engo ra màn hình chính theo hướng dẫn bên dưới, icon LE sẽ hiện đúng.' : A.installState === 'checking' ? '⏳ Đang kiểm tra máy này…'
  : A.installState === 'available' ? '✓ Bạn đang mở trong app Claude trên máy tính: bấm nút bên dưới để cài.'
  : A.installState === 'installed' ? '✓ Máy này đã cài Lingo Engo.'
  : A.installState === 'inapp' ? '✓ Bạn đang dùng app Lingo Engo.'
  : isIOS || isAnd ? 'Bạn đang mở trên điện thoại: làm theo hướng dẫn bên dưới để đưa Lingo Engo ra màn hình chính.'
  : HOSTED ? 'Trên máy tính: mở bằng Chrome hoặc Edge, bấm biểu tượng Cài đặt ở cuối thanh địa chỉ (hoặc ⋮ › Cài Lingo Engo). Safari trên Mac: Tệp › Thêm vào Dock.' : A.deskApi === 'none' ? 'Bạn đang mở trong trình duyệt web (hoặc chưa đăng nhập Claude): trình duyệt không cài được app. Hãy mở đường dẫn này bằng app Claude cho Windows hoặc Mac.'
  : 'Chỗ bạn đang mở không có nút cài (trình duyệt web, cửa sổ tách riêng hoặc app Claude bản cũ). Mở đường dẫn trong cửa sổ chính của app Claude cho Windows hoặc Mac (bản mới nhất).';
A.route('caiapp', async view => {
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Cài app lên máy' });
  const C = {
    win: ['🪟', 'Windows', deskSteps('win')],
    mac: ['🍎', 'macOS', deskSteps('mac')],
    ios: ['📱', 'iPhone · iPad', `<p><b>Cách 1 · có icon Lingo Engo riêng</b></p><ol><li>${dlBtn('ios')}</li><li>Mở app <b>Phím tắt</b> (Shortcuts) › <b>+</b> › Thêm tác vụ › <b>Mở URL</b>, dán đường dẫn Lingo Engo.</li><li>Bấm tên phím tắt › <b>Thêm vào Màn hình chính</b>, đặt tên “Lingo Engo”, bấm ảnh nhỏ › <b>Chọn ảnh</b> › ảnh icon vừa lưu.</li></ol><p><b>Cách 2 · nhanh</b></p><ol><li>Mở đường dẫn trong <b>Safari</b> › Chia sẻ › <b>Thêm vào MH chính</b> ${HOSTED ? '(hiện icon LE)' : '(icon là logo Claude)'}.</li></ol><p>Hoặc mở đường dẫn trong <a href="https://apps.apple.com/app/claude-by-anthropic/id6473753684" target="_blank" rel="noopener">app Claude trên App Store</a>.</p>`],
    and: ['🤖', 'Android', `<ol><li>Mở đường dẫn Lingo Engo trong <b>Chrome</b>.</li><li>Bấm <b>⋮</b> › <b>Thêm vào màn hình chính</b>, đặt tên “Lingo Engo”.</li><li>Muốn icon LE riêng: ${dlBtn('and')}, rồi dùng app tạo lối tắt (như <b>Shortcut Maker</b>) chọn ảnh đó.</li></ol><p>Hoặc mở đường dẫn trong <a href="https://play.google.com/store/apps/details?id=com.anthropic.claude" target="_blank" rel="noopener">app Claude trên Google Play</a>.</p>`]};
  const order = [OSK, ...['win', 'mac', 'ios', 'and'].filter(k => k !== OSK)];
  const msg = INS || INSMSG;
  b.innerHTML = `${msg ? `<div class="znote" style="margin-bottom:12px">${esc(msg)}</div>` : ''}<p class="small instst">${esc(deskStatus())}</p>
    <div class="icard"><img src="icons/icon-192.png" alt="Icon Lingo Engo" width="64" height="64"><div><b>Đường dẫn Lingo Engo</b><code class="instu">${APPURL}</code><div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button class="btn sm" data-copyurl>📋 Sao chép đường dẫn</button><a class="btn sm ghost" href="${APPURL}" target="_blank" rel="noopener">Mở trong tab mới</a>${A.installBtn()}</div></div></div>
    ${order.map(k => `<details class="ib"${k === OSK ? ' open' : ''}><summary>${C[k][0]} ${C[k][1]}${k === OSK ? ' <span class="chip ok">Máy của bạn</span>' : ''}</summary><div>${C[k][2]}</div></details>`).join('')}
    <p class="small mute" style="margin-top:12px">Tiến độ học tự đồng bộ giữa các máy khi bạn đăng nhập cùng một tài khoản claude.ai.</p>`;
});
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-copyurl],[data-dlicon]'); if (!t) return;
  if (t.hasAttribute('data-copyurl')) { try { await navigator.clipboard.writeText(APPURL); INS = '✓ Đã sao chép đường dẫn.'; } catch (er) { INS = 'Không sao chép tự động được, bạn chọn và sao chép đường dẫn ở trên nhé.'; } A.render(); return; }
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
    if (cf && n !== 'dangky' && !$('.flinks', cf)) cf.insertAdjacentHTML('beforeend', `<span class="flinks"><a class="flink" href="#info">ℹ Thông tin & sao lưu</a> · <a class="flink" href="#caiapp">📲 Cài app</a>${A.isAdmin ? ' · <a class="flink" href="#quantri">🛠 Quản trị viên</a>' : ''}</span>`);
  } catch (e) { }
  return r;
};
setTimeout(deskInit, 300);
})();
