/* 4.0.0: khu "Tài khoản" gom hồ sơ + đăng nhập + sao lưu + người học; ảnh đại diện (biểu tượng, màu, khung, nền app);
   thêm thành tựu; cấp bậc theo thành tựu cho từng hồ sơ (10 cấp theo số thành tựu); chuyển tiến độ giữa app trong Claude và website. */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;
const WEB = window.LE_WEB || (window.LE_CHANNEL ? 'https://ducnguyen7999.github.io/LingoEngo/' + window.LE_CHANNEL + '/' : 'https://ducnguyen7999.github.io/LingoEngo/');
const IN_CLAUDE = /claude|anthropic/.test(location.hostname) || (() => { try { return window.top !== window.self; } catch (e) { return true; } })();

/* ---------- thêm thành tựu ---------- */
const doneN = (P, pre) => Object.keys(P.done).filter(k => k.startsWith(pre)).length;
const wordsW = P => Object.keys(P.writing || {}).filter(k => (P.writing[k].text || '').split(/\s+/).length >= 100).length;
const srsN = P => Object.values(P.cd || {}).reduce((n, c) => n + (c.srs || 0), 0);
const MORE = [
  ['s14', 'Hai tuần bền bỉ', 'Học 14 ngày liên tiếp', P => P.streak.best >= 14],
  ['s60', 'Hai tháng không nghỉ', 'Học 60 ngày liên tiếp', P => P.streak.best >= 60],
  ['s100', 'Trăm ngày rực lửa', 'Học 100 ngày liên tiếp', P => P.streak.best >= 100],
  ['d30', '30 ngày học', 'Có 30 ngày học (không cần liên tiếp)', P => Object.keys(P.days).length >= 30],
  ['d100', '100 ngày học', 'Có 100 ngày học', P => Object.keys(P.days).length >= 100],
  ['xp300', 'Khởi động', 'Tích luỹ 300 XP', P => P.xp >= 300],
  ['xp3000', '3.000 XP', 'Tích luỹ 3.000 XP', P => P.xp >= 3000],
  ['xp10000', '10.000 XP', 'Tích luỹ 10.000 XP', P => P.xp >= 10000],
  ['w100', '100 từ', 'Thuộc 100 từ / thẻ', P => A.knownCount(P) >= 100],
  ['w500', '500 từ', 'Thuộc 500 từ / thẻ', P => A.knownCount(P) >= 500],
  ['w2000', '2.000 từ', 'Thuộc 2.000 từ / thẻ', P => A.knownCount(P) >= 2000],
  ['l100', '100 bài', 'Hoàn thành 100 bài', P => Object.keys(P.done).length >= 100],
  ['l250', '250 bài', 'Hoàn thành 250 bài', P => Object.keys(P.done).length >= 250],
  ['rv100', 'Ôn bài chăm chỉ', 'Ôn 100 thẻ đến hạn', P => srsN(P) >= 100],
  ['rv1000', 'Trí nhớ thép', 'Ôn 1.000 thẻ đến hạn', P => srsN(P) >= 1000],
  ['game50', 'Game thủ', 'Chơi 50 lượt trò chơi', P => (P.cnt.game || 0) >= 50],
  ['talk50', 'Nói không ngừng', 'Luyện nói 50 lần', P => (P.cnt.speak || 0) >= 50],
  ['ai20', 'Bạn thân của AI', 'Hoàn thành 20 buổi luyện nói với AI', P => (P.cnt.aitalk || 0) >= 20],
  ['write10', 'Nhà văn', 'Viết 10 bài từ 100 chữ', P => wordsW(P) >= 10],
  ['k100', 'Bé giỏi', 'Bé biết 100 thẻ hình', P => Object.keys(P.known).filter(k => k.startsWith('k:')).length >= 100],
  ['k300', 'Bé siêu giỏi', 'Bé biết 300 thẻ hình', P => Object.keys(P.known).filter(k => k.startsWith('k:')).length >= 300],
  ['cam3', 'Cambridge nhí', 'Hoàn thành 3 cấp Cambridge', P => doneN(P, 'cam:') >= 3],
  ['style', 'Phong cách riêng', 'Chọn ảnh đại diện cho mình', P => !!(P.flags || {}).avatar],
  ['cloud', 'Kết nối mây', 'Đăng nhập để đồng bộ tiến độ', P => !!(P.flags || {}).cloud]];
MORE.forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });

/* ---------- cấp bậc theo thành tựu ---------- */
const PER = 3;
/* 4.0.0: 10 cấp theo số thành tựu (càng lên cao càng cần nhiều) */
const TIERS = [[0, '🌱', 'Mầm non'], [2, '🌿', 'Chồi non'], [5, '🍀', 'Lá xanh'], [9, '📗', 'Người học'], [14, '🗣', 'Người nói'], [20, '🧭', 'Nhà thám hiểm'], [27, '🚀', 'Người chinh phục'], [35, '🎓', 'Học giả'], [45, '🏅', 'Chuyên gia'], [58, '👑', 'Bậc thầy']];
const tierOf = lv => TIERS[Math.max(0, Math.min(TIERS.length, lv) - 1)];
A.RANKS = TIERS; /* không dùng tên A.LEVELS: đó là danh sách trình độ học (v-level.js) */
A.rankOf = (P = A.P()) => { const n = Object.keys(P.badges || {}).length, lv = TIERS.filter(t => n >= t[0]).length, t = TIERS[lv - 1], nx = TIERS[lv]; return { n, lv, emo: t[1], tier: t[2], into: nx ? n - t[0] : 1, need: nx ? nx[0] - t[0] : 1, left: nx ? nx[0] - n : 0, max: TIERS.length, top: !nx }; };
/* giữ dạng cũ cho các chỗ đang gọi A.rank() */
A.rank = () => { const R = A.rankOf(), t = TIERS[R.lv - 1], nx = TIERS[R.lv] || t; return { k: R.lv - 1, n: R.n, lv: R.lv, r: [t[0], R.emo, 'Cấp ' + R.lv, R.tier], next: [nx[0], nx[1], 'Cấp ' + Math.min(R.lv + 1, TIERS.length), nx[2]] }; };

/* ---------- ảnh đại diện ---------- */
const EMO = ['🦊', '🐼', '🐯', '🐨', '🐸', '🐵', '🐶', '🐱', '🐰', '🦁', '🐻', '🐧', '🦄', '🐙', '🐳', '🦖', '🐝', '🦋', '🌻', '🌈', '⭐', '🚀', '⚽', '🎸', '🎨', '📚', '🍉', '🍩', '🤖', '👾', '🧑‍🎓', '👩‍🏫', '👨‍💻', '👩‍🔬', '🧑‍🚀', '🦸'];
const COL = ['#2563eb', '#0891b2', '#0d9488', '#16a34a', '#65a30d', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#9333ea', '#7c3aed', '#475569'];
const FRAMES = [['none', 'Không khung', 1], ['ring', 'Viền trắng', 1], ['double', 'Viền đôi', 2], ['dots', 'Chấm bi', 3], ['rainbow', 'Cầu vồng', 4], ['gold', 'Vàng', 6], ['star', 'Ngôi sao', 8], ['crown', 'Vương miện', 10]];
const BGS = [['', 'Mặc định', '#f4f6fb'], ['mint', 'Bạc hà', '#e7f7f0'], ['sky', 'Bầu trời', '#e6f1fd'], ['peach', 'Đào', '#fdeee6'], ['lav', 'Oải hương', '#efeafd'], ['sand', 'Cát', '#f7f1e3'], ['rose', 'Hồng phấn', '#fcebf1']];
const av = (pr = A.prof()) => Object.assign({ e: '', c: pr.color || COL[0], f: 'ring', bg: '' }, pr.av || {});
A.avatar = (pr = A.prof(), size = 40, cls = '') => {
  const a = av(pr), t = a.e || esc((pr.name.trim()[0] || '?').toUpperCase());
  return `<span class="avt f-${a.f} ${cls}" style="--av:${a.c};--s:${size}px" aria-hidden="true"><i>${t}</i></span>`;
};
const applyBg = () => { let a; try { a = av(); } catch (e) { return; } const h = document.documentElement; BGS.forEach(([k]) => k && h.classList.remove('bg-' + k)); if (a.bg) h.classList.add('bg-' + a.bg); };
const setAv = patch => { const pr = A.prof(); pr.av = Object.assign(av(pr), patch); const P = A.P(); P.flags = P.flags || {}; P.flags.avatar = 1; A.save(); applyBg(); A.paintTop(); A.checkBadges(); };

/* thanh trên: ảnh đại diện + cấp bậc thay cho "Cấp" theo XP */
const oTop = A.paintTop;
A.paintTop = function () {
  oTop.apply(this, arguments);
  try {
    const w = $('#who'), pr = A.prof(); if (w) { w.innerHTML = A.avatar(pr, 40); w.style.background = 'transparent'; w.title = pr.name + ' · Tài khoản'; w.setAttribute('aria-label', 'Tài khoản của ' + pr.name); }
    const R = A.rankOf(), ch = $('#topStat .lvl'); if (ch) { ch.textContent = `${R.emo} Cấp ${R.lv}`; ch.title = `${R.tier} · ${R.n} thành tựu`; }
    applyBg();
    const P = A.P(); if (A.fire && A.fire.user && !(P.flags || {}).cloud) { P.flags = P.flags || {}; P.flags.cloud = 1; A.save(); A.checkBadges(); }
  } catch (e) { }
};
/* bấm ảnh đại diện → Tài khoản */
window.addEventListener('click', e => { if (e.target.closest('#who')) { e.stopImmediatePropagation(); e.preventDefault(); A.go('taikhoan'); } }, true);

/* ---------- chuyển tiến độ Claude ↔ website ---------- */
let incoming = '';
if (/^#nhap=/.test(location.hash)) { incoming = decodeURIComponent(location.hash.slice(6)); history.replaceState(null, '', location.pathname + location.search + '#home'); }
setTimeout(async () => {
  if (!incoming) return;
  let info = '';
  try { const o = JSON.parse(await A.decodeCode(incoming)), d = o && o.data ? o.data : o; info = `${(d.profiles || []).length} người học · ${(d.profiles || []).map(p => esc(p.name) + ' ' + ((d.p[p.id] || {}).xp || 0) + ' XP').join(', ')}`; }
  catch (e) { A.toast('Liên kết chuyển tiến độ bị hỏng, hãy tạo lại'); incoming = ''; return; }
  A.modal(`<h2>📥 Nhận tiến độ từ Lingo Engo</h2><p>Liên kết này mang theo tiến độ: <b>${info}</b>.</p><p class="mute">Tiến độ trên máy này (${esc(A.prof().name)}: ${A.P().xp} XP) sẽ được thay bằng tiến độ mới. App tự cất 1 bản sao trước khi thay.${A.fire && A.fire.on ? ' Nếu bạn đã đăng nhập, tiến độ mới sẽ tự lưu lên tài khoản.' : ''}</p><div class="row" style="gap:8px"><button class="btn" id="inGo">Nhận tiến độ</button><button class="btn ghost" data-close>Không nhận</button></div>`, (box, close) => {
    $('#inGo', box).onclick = async () => { try { await A.importData(incoming); incoming = ''; close(); A.paintTop(); A.go('home'); A.toast('✓ Đã nhận tiến độ'); } catch (e) { A.toast('Không nhận được tiến độ: ' + (e.message || e)); } };
  });
}, 1500);
const sendWeb = async () => {
  let code = ''; try { code = await A.makeCode(); } catch (e) { return A.toast('Chưa tạo được mã, thử lại nhé'); }
  const url = WEB + '#nhap=' + encodeURIComponent(code);
  A.markBackup && A.markBackup();
  const w = window.open(url, '_blank', 'noopener'); if (!w) { try { await navigator.clipboard.writeText(url); A.toast('Đã sao chép liên kết, dán vào trình duyệt để mở'); } catch (e) { A.modal(`<h3>Liên kết chuyển tiến độ</h3><textarea rows="5" readonly style="width:100%">${esc(url)}</textarea><div class="row" style="margin-top:8px"><button class="btn" data-close>Đóng</button></div>`); } }
};

/* ---------- trang Tài khoản ---------- */
A.route('taikhoan', async view => {
  const pr = A.prof(), P = A.P(), R = A.rankOf(), a = av(pr), l = A.myLevel && A.myLevel(), ps = A.profiles();
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: 'Tài khoản' });
  const zn = (A.myZones ? A.myZones() : []).map(z => ({ kids: '🧸 Trẻ em', gen: '🎓 Phổ thông', ielts: '🎯 IELTS' })[z]).join(' · ');
  const cloudHtml = A.fire && A.fire.on ? `<div class="firebox">${A.fireBox ? A.fireBox() : ''}</div>`
    : `<p><b>${A.cloud && A.cloud.state === 'ok' ? '✅' : '💾'} ${esc((A.cloud && A.cloud.msg) || 'Chỉ lưu trên máy này')}</b></p>${IN_CLAUDE ? `<p class="mute">Đăng nhập Google / email để đồng bộ mọi máy có trên website Lingo Engo. Bấm nút dưới để mang tiến độ ở đây sang website, rồi đăng nhập trên website.</p><div class="row" style="gap:8px"><button class="btn" id="toWeb">🌐 Mang tiến độ sang website</button></div>` : ''}`;
  b.innerHTML = `
  <section class="acard">
    <button class="acard-av" id="avOpen" title="Đổi ảnh đại diện">${A.avatar(pr, 88)}<span class="aedit">✎</span></button>
    <div class="acard-main">
      <input class="acard-name" id="anm" value="${esc(pr.name)}" maxlength="30" aria-label="Tên người học">
      <div class="acard-meta"><span class="rchip">${R.emo} Cấp ${R.lv} · ${esc(R.tier)}</span>${l ? `<a class="chip gray" href="#hoso">${esc((l.emo || '') + ' ' + l.label)}</a>` : '<a class="chip gray" href="#hoso">Đặt trình độ</a>'}${zn ? `<span class="chip gray">${zn}</span>` : ''}</div>
      <div class="rbar">${A.bar(R.into, R.need)}<small>${R.top ? `Cấp cao nhất · tổng ${R.n}/${A.BADGES.length} thành tựu` : `Còn ${R.left} thành tựu nữa lên Cấp ${R.lv + 1} · tổng ${R.n}/${A.BADGES.length}`}</small></div>
      <div class="row" style="gap:8px;margin-top:10px"><a class="btn sm soft" href="#badges">🏅 Thành tựu</a><a class="btn sm soft" href="#hoso">🎚 Trình độ & lộ trình</a><button class="btn sm ghost" id="pSw">👥 Đổi / thêm người học</button></div>
    </div>
  </section>
  <details class="ib" id="avBox"><summary>🎨 Ảnh đại diện & màu nền</summary>
    <p class="small mute">Biểu tượng</p><div class="avgrid">${['', ...EMO].map(e => `<button class="avopt${a.e === e ? ' on' : ''}" data-e="${e}">${e || esc((pr.name.trim()[0] || '?').toUpperCase())}</button>`).join('')}</div>
    <p class="small mute">Màu ảnh</p><div class="swatches">${COL.map(c => `<button class="sw${a.c === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('')}</div>
    <p class="small mute">Khung (mở khoá theo cấp bậc)</p><div class="frames">${FRAMES.map(([k, n, lv]) => `<button class="fr${a.f === k ? ' on' : ''}${R.lv < lv ? ' lock' : ''}" data-f="${k}" data-lv="${lv}">${A.avatar(Object.assign({}, pr, { av: Object.assign({}, a, { f: k }) }), 44)}<small>${R.lv < lv ? '🔒 Cấp ' + lv : esc(n)}</small></button>`).join('')}</div>
    <p class="small mute">Màu nền app</p><div class="bgs">${BGS.map(([k, n, c]) => `<button class="bgo${a.bg === k ? ' on' : ''}" data-bg="${k}"><i style="background:${c}"></i><small>${n}</small></button>`).join('')}</div>
  </details>
  <h2 class="hubh">☁️ Đăng nhập & đồng bộ</h2><div class="panel">${cloudHtml}</div>
  <h2 class="hubh">💾 Sao lưu & chuyển máy</h2>
  <div class="panel"><p class="small">Mã tiến độ chứa toàn bộ tiến độ trên máy này. Cất mã để không bao giờ mất, hoặc dán ở máy khác để học tiếp.</p>
    <div class="row" style="gap:8px"><button class="btn sm" id="exp">📋 Sao chép mã</button><button class="btn sm ghost" id="expF">⬇ Tải file</button>${IN_CLAUDE ? '' : ''}</div>
    <details style="margin-top:10px"><summary class="small">Nạp mã hoặc file từ máy khác</summary><textarea id="dataTx" rows="3" placeholder="Dán mã tiến độ (LE1…) vào đây" style="margin-top:8px;width:100%"></textarea><div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" id="imp">Nạp mã</button><label class="small">hoặc file <input type="file" id="impF" accept=".json,application/json"></label></div></details></div>
  <h2 class="hubh">👥 Người học trên máy này <span class="mute">${ps.length}</span></h2>
  <div class="plist">${ps.map(p => { const st = A.store().p[p.id] || {}, r = A.rankOf(st); return `<div class="prow${p.id === pr.id ? ' cur' : ''}">${A.avatar(p, 44)}<div><b>${esc(p.name)}</b><small>${r.emo} Cấp ${r.lv} · ${st.xp || 0} XP</small></div>${p.id === pr.id ? '<span class="chip ok">Đang học</span>' : `<button class="btn sm soft" data-sw="${p.id}">Chuyển</button>`}${ps.length > 1 ? `<button class="btn sm ghost" data-del="${p.id}" aria-label="Xoá ${esc(p.name)}">🗑</button>` : ''}</div>`; }).join('')}
    <form class="row" id="addP" style="gap:8px;margin-top:8px"><input id="addN" placeholder="Tên người học mới" maxlength="30" style="flex:1"><button class="btn sm">＋ Thêm</button></form></div>`;
  $('#anm', b).onchange = e => { const n = e.target.value.trim(); if (n) { A.renameProfile(pr.id, n); A.paintTop(); A.toast('Đã đổi tên'); } };
  $('#avOpen', b).onclick = () => { const d = $('#avBox', b); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#pSw', b).onclick = () => A.profileBox();
  $('#avBox', b).onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.e !== undefined && x.classList.contains('avopt')) setAv({ e: x.dataset.e });
    else if (x.dataset.c) setAv({ c: x.dataset.c });
    else if (x.dataset.f) { if (x.classList.contains('lock')) return A.toast(`Khung này mở khoá ở Cấp ${x.dataset.lv}. Thu thập thêm thành tựu nhé!`); setAv({ f: x.dataset.f }); }
    else if (x.dataset.bg !== undefined) setAv({ bg: x.dataset.bg });
    else return;
    A._noScroll = true; const y = scrollY; A.render().then(() => { const d = $('#avBox'); if (d) d.open = true; scrollTo(0, y); });
  };
  const tw = $('#toWeb', b); if (tw) tw.onclick = sendWeb;
  $('#exp', b).onclick = () => A.copyCode($('#dataTx', b));
  $('#expF', b).onclick = () => A.saveFile();
  const doImp = async t => { try { if (!(await A.confirmBox('Thay toàn bộ dữ liệu trên máy này bằng bản sao lưu?', 'Nạp'))) return; await A.importData(t); A.markBackup && A.markBackup(); A.paintTop(); A.toast('Đã nạp tiến độ'); A.render(); } catch (e) { A.toast('Mã hoặc dữ liệu không hợp lệ'); } };
  $('#imp', b).onclick = () => doImp($('#dataTx', b).value);
  $('#impF', b).onchange = e => { const f = e.target.files[0]; if (f) f.text().then(doImp); };
  b.querySelector('.plist').onclick = async e => {
    const s = e.target.closest('[data-sw]'), d = e.target.closest('[data-del]');
    if (s) { A.switchProfile(s.dataset.sw); A.paintTop(); A.render(); A.toast('Đã chuyển sang ' + A.prof().name); }
    if (d) { const p = A.profiles().find(x => x.id === d.dataset.del); if (p && await A.confirmBox(`Xoá người học “${p.name}” và toàn bộ tiến độ?`, 'Xoá')) { A.deleteProfile(p.id); A.paintTop(); A.render(); } }
  };
  $('#addP', b).onsubmit = e => { e.preventDefault(); A.addProfile($('#addN', b).value.trim()); A.paintTop(); A.render(); A.toast('Đã tạo ' + A.prof().name); };
});

/* hộp chọn người học: dùng ảnh đại diện + cấp bậc */
const oBox = A.profileBox;
A.profileBox = function () {
  oBox.apply(this, arguments);
  const box = $('#modal .box'); if (!box) return; const st = A.store();
  $$('[data-pid]', box).forEach(btn => { const p = A.profiles().find(x => x.id === btn.dataset.pid), w = btn.querySelector('.who'); if (p && w) w.outerHTML = A.avatar(p, 40); });
  const lk = box.querySelector('a[href="#caidat"]'); if (lk) { lk.setAttribute('href', '#taikhoan'); lk.textContent = 'Quản lý trong Tài khoản'; }
};

/* Cài đặt: bỏ các mục đã chuyển sang Tài khoản */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, v = $('#view');
    if (n === 'caidat' && v && !$('.toacct', v)) {
      $$('.sec', v).forEach(s => { const t = s.textContent; if (/Người học|được lưu ở đâu|Sao lưu & chuyển máy/.test(t)) { const nx = s.nextElementSibling; if (nx && nx.classList.contains('panel')) nx.remove(); s.remove(); } });
      $$('.firebox', v).forEach(x => x.remove());
      const pb = $('.pb', v); if (pb) pb.insertAdjacentHTML('afterbegin', `<a class="toacct" href="#taikhoan">${A.avatar(A.prof(), 40)}<div><b>Tài khoản · ${esc(A.prof().name)}</b><small>Ảnh đại diện, đăng nhập & đồng bộ, sao lưu, người học</small></div><span>›</span></a>`);
    }
    if (n === 'hoso' && v) { $$('.crumb', v).forEach(c => { if (!c.querySelector('a[href="#taikhoan"]')) c.insertAdjacentHTML('beforeend', ' <a href="#taikhoan">Tài khoản</a> ›'); }); }
  } catch (e) { console.warn(e); }
  return r;
};

/* trang thành tựu: cấp bậc theo thành tựu */
A.route('badges', async view => {
  A.checkBadges(); const P = A.P(), R = A.rankOf();
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '🏅 Thành tựu & cấp bậc', sub: `${R.n}/${A.BADGES.length} thành tựu · ${R.emo} Cấp ${R.lv} (${R.tier}) · 10 cấp, càng lên cao càng cần nhiều thành tựu` });
  const got = A.BADGES.filter(x => P.badges[x[0]]), not = A.BADGES.filter(x => !P.badges[x[0]]);
  const card = ([id, name, desc]) => `<div class="ach${P.badges[id] ? ' on' : ''}"><span class="ai">${P.badges[id] ? '🏅' : '🔒'}</span><div><b>${esc(name)}</b><small>${esc(desc)}${P.badges[id] ? ' · ' + esc(P.badges[id]) : ''}</small></div></div>`;
  b.innerHTML = `<div class="rladder">${TIERS.map(t => `<div class="rt${R.lv > TIERS.indexOf(t) ? ' ok' : ''}${tierOf(R.lv) === t ? ' cur' : ''}"><b>${t[1]}</b><span>${t[2]}</span><small>Cấp ${TIERS.indexOf(t) + 1} · ${t[0]} thành tựu</small></div>`).join('')}</div>
    <div class="rbar big">${A.bar(R.into, R.need)}<small>${R.top ? 'Bạn đã đạt cấp cao nhất 👑' : `Còn ${R.left} thành tựu nữa lên Cấp ${R.lv + 1} · ${TIERS[R.lv][1]} ${TIERS[R.lv][2]}`}</small></div>
    <h2 class="hubh">Đã đạt <span class="mute">${got.length}</span></h2><div class="achs">${got.map(card).join('') || '<p class="mute">Chưa có thành tựu nào. Học bài đầu tiên để nhận "Bước đầu tiên" nhé!</p>'}</div>
    <h2 class="hubh">Chưa đạt <span class="mute">${not.length}</span></h2><div class="achs">${not.map(card).join('')}</div>`;
});
setTimeout(applyBg, 0);
if (A.channel) setTimeout(() => { try { if (A.seededFromMain && !localStorage.getItem('lingoengo.betaseen')) { localStorage.setItem('lingoengo.betaseen', '1'); A.toast('Bản BETA: đã chép tiến độ bản chính để thử. Bản chính không bị thay đổi.'); } } catch (e) { } }, 1800);
})();
