/* 3.8.0: giữ tiến độ cho mọi người học (giống HanyuPro 1.15.1).
   Người mở link công khai không lưu lên tài khoản Claude được → nhắc trên trang chủ và cho sao chép mã tiến độ / tải file. */
(function () {
'use strict';
const A = window.App, { esc, $ } = A;
let DLS = null;
setTimeout(async () => { try { if (window.claude && window.claude.use) DLS = await window.claude.use('downloads'); } catch (e) { DLS = null; } }, 500);
const DAY = 864e5;
A.markBackup = () => { A.S().bkAt = Date.now(); A.save(true, true); };
/* sao chép mã: thử bộ nhớ tạm, không được thì hiện mã trong ô để người dùng tự chọn và chép */
A.copyCode = async (box) => {
  let code = '';
  try { code = await A.makeCode(); } catch (e) { A.toast('Chưa tạo được mã, thử lại nhé'); return; }
  if (box) box.value = code;
  try { await navigator.clipboard.writeText(code); A.markBackup(); A.toast('✓ Đã sao chép mã tiến độ. Hãy dán vào Ghi chú hoặc gửi cho chính mình để cất giữ.'); }
  catch (e) { A.markBackup(); A.modal(`<h3>Mã tiến độ của bạn</h3><p class="mute">Nhấn giữ (hoặc Ctrl+A) để chọn hết, rồi chép và cất ở nơi an toàn.</p><textarea rows="6" readonly style="width:100%">${esc(code)}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-close>Xong</button></div>`, m => { const t = m.querySelector('textarea'); t.focus(); t.select(); }); }
  return code;
};
A.saveFile = async () => {
  const name = `lingoengo-tien-do-${A.dayKey()}.json`, txt = A.exportData();
  if (DLS) { try { await DLS.save({ filename: name, data: new TextEncoder().encode(txt) }); A.markBackup(); A.toast('✓ Đã lưu file tiến độ'); return; } catch (e) { if (e && e.code === 'declined') return A.toast('Bạn đã huỷ tải file'); } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); A.markBackup(); }
  catch (e) { A.toast('Máy này không cho tải file, hãy dùng Sao chép mã tiến độ'); }
};
/* nhắc trên trang chủ khi tiến độ chỉ nằm trên máy này */
const needNag = () => {
  const c = A.cloud || {}; if (c.state === 'ok' || c.state === 'sync') return false;
  if (!A.hasProgress()) return false;
  const S = A.S(); if (S.bkSnooze && Date.now() < S.bkSnooze) return false;
  return !S.bkAt || Date.now() - S.bkAt > 3 * DAY;
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-bk]'); if (!t) return;
  const k = t.dataset.bk;
  if (k === 'copy') A.copyCode().then(() => A.render());
  if (k === 'file') A.saveFile().then(() => A.render());
  if (k === 'later') { A.S().bkSnooze = Date.now() + DAY; A.save(true, true); A.render(); }
});
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const v = $('#view');
    if ((A.current || {}).name === 'home' && v && !$('.bknag', v) && needNag()) {
      const S = A.S(), ago = S.bkAt ? Math.floor((Date.now() - S.bkAt) / DAY) : -1;
      const hero = $('.hero', v);
      const html = `<div class="bknag"><span>💾</span><div><b>Tiến độ của bạn đang chỉ lưu trên máy này</b><small>${ago >= 0 ? `Lần sao lưu gần nhất: ${ago} ngày trước. ` : ''}${A.fire && A.fire.on ? 'Đăng nhập (Google hoặc email) để tiến độ tự đồng bộ lên mạng và sang các máy khác, hoặc sao chép mã tiến độ để cất giữ.' : 'Bạn đang mở bằng link công khai hoặc chưa đăng nhập Claude, nên tiến độ không lưu lên tài khoản được, và trình duyệt có thể tự xoá. Sao chép mã tiến độ để cất giữ hoặc chuyển sang máy khác.'}</small></div><div class="row"><button class="btn sm" data-bk="copy">📋 Sao chép mã tiến độ</button><button class="btn sm ghost" data-bk="file">⬇ Tải file</button><button class="btn sm ghost" data-bk="later">Để sau</button></div></div>`;
      if (hero) hero.insertAdjacentHTML('beforebegin', html); else v.insertAdjacentHTML('afterbegin', html);
    }
  } catch (e) { }
  return r;
};
/* nhắc lại sau khi đồng bộ xong / không được (trạng thái mây đến muộn) */
setTimeout(() => { if ((A.current || {}).name === 'home' && needNag() && !document.querySelector('.bknag')) A.render(); }, 12000);
})();
