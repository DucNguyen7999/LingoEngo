/* 3.5.0: giao diện lễ tết (màu, lời chúc, hiệu ứng) theo lịch; chỉ chủ app (admin) điều chỉnh, có nhắc admin trước mỗi dịp.
   Quyền admin = chủ sở hữu artifact trên tài khoản Claude (user.isOwner()). Cấu hình chung lưu ở db "config/fest":
   người đăng nhập Claude đọc được, chỉ chủ app / người được cấp quyền sửa mới ghi được. Không có cấu hình → dùng lịch tự động. */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addD = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const vn = s => { const [y, m, d] = s.split('-'); return `${+d}/${+m}/${y}`; };
const LUNAR_TET = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11' };
const LUNAR_MOON = { 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19' };
const fixed = (md, before, after) => y => { const day = `${y}-${md}`; return [addD(day, -before), addD(day, after), day]; };
/* 4.0.0: ngày theo thứ trong tuần (Ngày của Mẹ, của Cha, Lễ Tạ ơn) và Phục sinh */
const nth = (m, wd, n, before, after) => y => { const d = new Date(y, m - 1, 1, 12); d.setDate(1 + ((wd - d.getDay() + 7) % 7) + 7 * (n - 1)); const day = ymd(d); return [addD(day, -before), addD(day, after), day]; };
const easter = (before, after) => y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; const day = `${y}-${pad(mo)}-${pad(da)}`; return [addD(day, -before), addD(day, after), day]; };
const lunar = (tbl, before, after) => y => tbl[y] ? [addD(`${y}-${tbl[y]}`, -before), addD(`${y}-${tbl[y]}`, after), `${y}-${tbl[y]}`] : null;
/* key, emoji, tên, cửa sổ(năm) → [bắt đầu, kết thúc, ngày chính], hiệu ứng, màu a/b, lời chúc, sự kiện học liên quan */
const FESTS = [
  ['tet', '🧧', 'Tết Nguyên đán', lunar(LUNAR_TET, 7, 7), 'blossom', '#dc2626', '#f59e0b', 'Chúc mừng năm mới! Happy Lunar New Year! An khang thịnh vượng, học đâu nhớ đó.', 'tet'],
  ['love', '💌', 'Lễ Tình nhân', fixed('02-14', 2, 0), 'hearts', '#e11d48', '#fb7185', 'Happy Valentine\'s Day! Gửi yêu thương bằng một câu tiếng Anh thật hay nhé.', 'love'],
  ['women', '🌷', 'Quốc tế Phụ nữ 8/3', fixed('03-08', 2, 0), 'flowers', '#db2777', '#f59e0b', 'Happy International Women\'s Day! Chúc mọi người phụ nữ luôn rạng rỡ.', ''],
  ['earth', '🌍', 'Ngày Trái Đất', fixed('04-22', 2, 1), 'leaves', '#16a34a', '#0ea5e9', 'Happy Earth Day! Học từ vựng môi trường và sống xanh mỗi ngày.', 'earth'],
  ['reunify', '🇻🇳', 'Lễ 30/4 – 1/5', fixed('04-30', 2, 1), 'fireworks', '#dc2626', '#facc15', 'Mừng ngày Thống nhất 30/4 và Quốc tế Lao động 1/5!', ''],
  ['kids', '🎈', 'Quốc tế Thiếu nhi 1/6', fixed('06-01', 3, 0), 'balloons', '#0ea5e9', '#f59e0b', 'Happy Children\'s Day! Chúc các bé học vui, chơi vui.', 'kids'],
  ['moon', '🏮', 'Tết Trung thu', lunar(LUNAR_MOON, 5, 1), 'lanterns', '#ea580c', '#facc15', 'Happy Mid-Autumn Festival! Rước đèn, phá cỗ và học từ mới.', 'moon'],
  ['national', '⭐', 'Quốc khánh 2/9', fixed('09-02', 2, 0), 'fireworks', '#dc2626', '#facc15', 'Mừng Quốc khánh 2/9!', ''],
  ['vnwomen', '💐', 'Phụ nữ Việt Nam 20/10', fixed('10-20', 2, 0), 'flowers', '#c026d3', '#f59e0b', 'Chúc mừng ngày Phụ nữ Việt Nam 20/10!', ''],
  ['halloween', '🎃', 'Halloween', fixed('10-31', 3, 0), 'spooky', '#ea580c', '#7c3aed', 'Happy Halloween! Trick or treat? Học từ vựng "rùng rợn" nào!', 'halloween'],
  ['teacher', '📚', 'Nhà giáo Việt Nam 20/11', fixed('11-20', 3, 0), 'flowers', '#2563eb', '#f59e0b', 'Tri ân thầy cô nhân ngày Nhà giáo Việt Nam 20/11!', 'teacher'],
  ['xmas', '🎄', 'Giáng sinh', fixed('12-25', 6, 1), 'snow', '#15803d', '#dc2626', 'Merry Christmas! Chúc bạn một mùa Giáng sinh ấm áp.', 'xmas'],
  ['easter', '🐣', 'Lễ Phục sinh', easter(2, 1), 'eggs', '#16a34a', '#f472b6', 'Happy Easter! Đi tìm trứng và học từ mới về mùa xuân nhé.', ''],
  ['book', '📚', 'Ngày Sách & Bản quyền 23/4', fixed('04-23', 2, 0), 'books', '#0d9488', '#f59e0b', 'Happy World Book Day! Đọc một truyện tiếng Anh ngắn hôm nay nhé.', ''],
  ['mother', '💝', 'Ngày của Mẹ', nth(5, 0, 2, 2, 0), 'hearts', '#db2777', '#f59e0b', 'Happy Mother\'s Day! Nói "I love you, Mom" thật to nào.', ''],
  ['father', '👔', 'Ngày của Cha', nth(6, 0, 3, 2, 0), 'balloons', '#1d4ed8', '#0ea5e9', 'Happy Father\'s Day! Gửi bố một lời cảm ơn bằng tiếng Anh nhé.', ''],
  ['school', '🎒', 'Ngày tựu trường 5/9', fixed('09-05', 3, 0), 'books', '#2563eb', '#facc15', 'Welcome back to school! Năm học mới, từ vựng mới!', ''],
  ['thanks', '🦃', 'Lễ Tạ ơn', nth(11, 4, 4, 2, 0), 'autumn', '#c2410c', '#a16207', 'Happy Thanksgiving! Hôm nay bạn biết ơn điều gì? I am thankful for…', ''],
  ['newyear', '🎆', 'Năm mới dương lịch', fixed('12-31', 1, 1), 'fireworks', '#4f46e5', '#f59e0b', 'Happy New Year! Năm mới, mục tiêu tiếng Anh mới!', 'xmas']];
const FX = { blossom: ['🌼', '🌸', '🧧', '✨'], hearts: ['❤️', '💕', '💌', '✨'], flowers: ['🌷', '🌸', '💐', '🌼'], leaves: ['🍃', '🌱', '🍀', '🌍'], balloons: ['🎈', '🎈', '🎉', '⭐'], lanterns: ['🏮', '⭐', '🌕', '🥮'], spooky: ['🦇', '🎃', '👻', '🍬'], snow: ['❄️', '❄️', '❄️', '✨'], fireworks: ['✨', '⭐', '🎉', '✨'], eggs: ['🥚', '🐣', '🌷', '🐰'], books: ['📚', '✏️', '⭐', '📖'], autumn: ['🍂', '🍁', '🥧', '🌾'] };
const FX_NAME = { blossom: 'Hoa mai, hoa đào, lì xì rơi', hearts: 'Trái tim bay', flowers: 'Hoa rơi', leaves: 'Lá xanh rơi', balloons: 'Bóng bay bay lên', lanterns: 'Đèn lồng bay lên', spooky: 'Dơi, bí ngô, ma vui nhộn', snow: 'Tuyết rơi', fireworks: 'Pháo hoa' , eggs: 'Trứng, gà con, hoa xuân', books: 'Sách, bút chì, ngôi sao', autumn: 'Lá thu rơi' };
A.FESTS = FESTS;

/* ---------- cấu hình ---------- */
const CK = 'lingoengo.fest.v1';
const DEF = { mode: 'auto', lead: 14, scope: 'home', level: 'normal', f: {}, force: '', ack: {} };
let cfg = Object.assign({}, DEF, (() => { try { return JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { return {}; } })());
let fdb = null, fuser = null; A.isAdmin = false; A.festCloud = 'off';
const fcfg = k => Object.assign({ on: true, fx: (FESTS.find(x => x[0] === k) || [])[4], msg: '' }, (cfg.f || {})[k] || {});
async function festConnect() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    fuser = user; A.isAdmin = !!(user && (await user.isOwner().catch(() => false)));
    if (db) {
      fdb = db; A.festCloud = 'sync';
      db.doc('config/fest').onSnapshot(s => {
        if (s.exists) { cfg = Object.assign({}, DEF, s.data()); try { localStorage.setItem(CK, JSON.stringify(cfg)); } catch (e) { } }
        A.festCloud = 'ok'; apply(); if (['home', 'quantri'].includes((A.current || {}).name)) A.render();
      }, () => { A.festCloud = 'err'; });
    }
    if (A.isAdmin) { apply(); if ((A.current || {}).name === 'home') A.render(); else A.paintNav && A.paintNav((A.current || {}).name || 'home'); }
  } catch (e) { }
}
/* 4.0.0: trên website (GitHub Pages) — quản trị viên đăng nhập bằng Gmail quản trị như HanyuPro. Trang không chứa email:
   luật Firestore chỉ cho đọc admin/check và ghi config/fest khi email đăng nhập là của quản trị viên. */
let webAdm = false;
async function festWeb() {
  try {
    if (window.claude && window.claude.use) return;
    if (!A.fire || !A.fire.on || !A.fireDoc) return;
    if (!festWeb.w) { festWeb.w = 1; A.fireDoc.watch(s => { if (s.exists()) { cfg = Object.assign({}, DEF, s.data()); try { localStorage.setItem(CK, JSON.stringify(cfg)); } catch (e) { } } A.festCloud = 'ok'; apply(); if (['home', 'quantri'].includes((A.current || {}).name)) A.render(); }, () => { A.festCloud = 'err'; }, 'config', 'fest').catch(() => { }); }
    let ok = false;
    if (A.fire.user) { try { await A.fireDoc.get('admin', 'check'); ok = true; } catch (e) { ok = false; } }
    if (ok !== A.isAdmin) { A.isAdmin = webAdm = ok; apply(); if (!ok) { const l = document.querySelector('#side a[href="#quantri"]'); l && l.remove(); } A.render(); if (ok) A.toast('🛠 Đã đăng nhập quản trị viên'); }
  } catch (e) { }
}
window.addEventListener('le-fire-user', () => setTimeout(festWeb, 300));
setTimeout(festWeb, 1500);
async function saveCfg(patch) {
  cfg = Object.assign({}, cfg, patch, { at: Date.now() });
  try { localStorage.setItem(CK, JSON.stringify(cfg)); } catch (e) { }
  apply();
  if (!fdb && webAdm) { try { await A.fireDoc.set(JSON.parse(JSON.stringify(cfg)), 'config', 'fest'); A.toast('Đã lưu cho mọi người dùng website'); return true; } catch (e) { A.toast('Không lưu được (cần đăng nhập đúng Gmail quản trị)'); return false; } }
  if (!fdb) { A.toast('Chưa kết nối đám mây: thay đổi chỉ có trên máy này'); return false; }
  try { const c = JSON.parse(JSON.stringify(cfg)); await fdb.doc('config/fest').set(c); A.toast('Đã lưu cho mọi người dùng'); return true; }
  catch (e) { A.toast('Không lưu được lên đám mây (cần quyền chủ app)'); return false; }
}

/* ---------- lịch ---------- */
const occ = (f, today) => { const y = +today.slice(0, 4), out = []; [y - 1, y, y + 1].forEach(yy => { const w = f[3](yy); if (w) out.push({ f, start: w[0], end: w[1], day: w[2], y: yy }); }); return out; };
A.festNow = (today = A.dayKey()) => {
  if (cfg.mode === 'off') return null;
  if (cfg.force) { const f = FESTS.find(x => x[0] === cfg.force); if (f) return { f, start: today, end: today, day: today, forced: true }; }
  const hits = FESTS.flatMap(f => occ(f, today)).filter(o => o.start <= today && today <= o.end && fcfg(o.f[0]).on);
  return hits.sort((a, b) => a.day.localeCompare(b.day))[0] || null;
};
A.festUpcoming = (today = A.dayKey(), days = 400) => FESTS.flatMap(f => occ(f, today)).filter(o => o.end >= today && o.start <= addD(today, days)).sort((a, b) => a.start.localeCompare(b.start));
const dBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

/* ---------- áp giao diện ---------- */
let preview = null;
function apply() {
  const h = document.documentElement, o = preview || A.festNow();
  FESTS.forEach(f => h.classList.remove('fest-' + f[0])); h.classList.toggle('fest', !!o);
  const br = $('.brand'); let bd = br && $('.festbadge', br);
  if (!o) { h.style.removeProperty('--fa'); h.style.removeProperty('--fb'); if (bd) bd.remove(); fx.stop(); return; }
  h.classList.add('fest-' + o.f[0]); h.style.setProperty('--fa', o.f[5]); h.style.setProperty('--fb', o.f[6]);
  if (br) { if (!bd) { br.insertAdjacentHTML('beforeend', '<span class="festbadge" aria-hidden="true"></span>'); bd = $('.festbadge', br); } bd.textContent = o.f[1]; }
  fxFor((A.current || {}).name);
}
function fxFor(name) {
  const o = preview || A.festNow(); if (!o) { fx.stop(); return; }
  const c = fcfg(o.f[0]), scope = cfg.scope || 'home';
  if (preview || scope === 'all' || name === 'home' || name === 'kids' || name === 'quantri') fx.start(c.fx || o.f[4], cfg.level || 'normal'); else fx.stop();
}

/* ---------- hiệu ứng (canvas, nhẹ, tự dừng khi ẩn tab hoặc máy bật giảm chuyển động) ---------- */
const fx = (() => {
  let cv, ctx, raf = 0, parts = [], kind = '', lvl = '', W = 0, H = 0, last = 0, boomT = 0, endAt = 0;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = () => { const r = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); };
  const N = () => ({ low: 12, normal: 24, high: 40 }[lvl] || 24) * (innerWidth < 600 ? 0.45 : 1);
  const rising = () => kind === 'balloons' || kind === 'lanterns';
  const spawn = (init) => { const g = FX[kind] || FX.snow, up = rising(); return { x: Math.random() * W, y: init ? Math.random() * H : (up ? H + 30 : -30), s: (innerWidth < 600 ? 11 : 14) + Math.random() * (kind === 'snow' ? 8 : 14), v: (up ? -1 : 1) * (0.35 + Math.random() * 0.9), w: Math.random() * 6.28, ws: 0.01 + Math.random() * 0.02, r: Math.random() * 6.28, rs: (Math.random() - 0.5) * 0.02, g: g[Math.floor(Math.random() * g.length)], a: 0.45 + Math.random() * 0.4 }; };
  const boom = () => { const x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.35), col = ['#f59e0b', '#ef4444', '#22d3ee', '#a78bfa', '#facc15', '#34d399'][Math.floor(Math.random() * 6)]; for (let i = 0; i < 36; i++) { const an = i / 36 * 6.28, sp = 1.2 + Math.random() * 2.2; parts.push({ spark: 1, x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 1, col }); } };
  const tick = t => {
    raf = requestAnimationFrame(tick); if (document.hidden) return;
    const dt = Math.min(3, (t - (last || t)) / 16.7); last = t; ctx.clearRect(0, 0, W, H);
    if (endAt && t > endAt && !parts.length) { stop(); return; }
    if (kind === 'fireworks') {
      if (!endAt || t < endAt) { boomT -= dt; if (boomT <= 0) { boom(); boomT = 55 + Math.random() * 50; } }
      parts = parts.filter(p => p.life > 0); parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.03 * dt; p.vx *= 0.985; p.life -= 0.012 * dt; ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 6.28); ctx.fill(); });
      ctx.globalAlpha = 1; return;
    }
    const up = rising();
    while (parts.length < N() && (!endAt || t < endAt)) parts.push(spawn(parts.length < N() / 2 && !last));
    parts.forEach(p => { p.y += p.v * dt; p.w += p.ws * dt; p.r += p.rs * dt; p.x += Math.sin(p.w) * 0.6 * dt; });
    parts = parts.filter(p => up ? p.y > -40 : p.y < H + 40);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#93c5fd';
    parts.forEach(p => { ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x, p.y); ctx.rotate(up ? Math.sin(p.w) * 0.15 : p.r); ctx.font = `${p.s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillText(p.g, 0, 0); ctx.restore(); });
  };
  function start(k, l) {
    if (reduce()) return stop();
    if (k === kind && l === lvl && raf) return;
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'festfx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d'); addEventListener('resize', () => cv && size()); }
    kind = k; lvl = l; parts = []; last = 0; boomT = 10; endAt = 0; size(); cv.hidden = false;
    if (!raf) raf = requestAnimationFrame(tick);
    /* pháo hoa chỉ bắn ~20 giây mỗi lần mở trang để đỡ rối mắt */
    if (k === 'fireworks') endAt = performance.now() + 20000;
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; parts = []; kind = ''; if (cv) { ctx.clearRect(0, 0, W, H); cv.hidden = true; } }
  return { start, stop };
})();
A.festFx = fx;

/* ---------- trang chủ: lời chúc + nhắc admin ---------- */
function homeFest(v) {
  const o = A.festNow(), hero = $('.hero', v);
  if (o && hero && !$('.festbar', v)) {
    const c = fcfg(o.f[0]), ev = o.f[8] && A.activeEvents && A.activeEvents().some(e => e.k === o.f[8] || e[0] === o.f[8]) ? o.f[8] : (o.f[8] || '');
    hero.insertAdjacentHTML('beforebegin', `<div class="festbar"><span class="fe">${o.f[1]}</span><div><b>${esc(o.f[2])}</b><small>${esc(c.msg || o.f[7])}</small></div>${ev ? `<a class="btn sm" href="#event-${esc(ev)}">Học từ vựng dịp này</a>` : ''}</div>`);
  }
  if (A.isAdmin && !$('.festremind', v)) {
    const today = A.dayKey(), lead = +cfg.lead || 14;
    const up = A.festUpcoming(today, lead).filter(x => x.start > today && !(cfg.ack || {})[x.f[0] + '-' + x.y]);
    if (up.length) {
      const x = up[0], n = dBetween(today, x.start), st = fcfg(x.f[0]);
      (hero || v.firstElementChild).insertAdjacentHTML('beforebegin', `<div class="festremind"><span>🔔</span><div><b>Nhắc admin: còn ${n} ngày tới ${esc(x.f[2])} (${vn(x.day)})</b><small>${cfg.mode === 'off' ? 'Giao diện lễ đang TẮT toàn bộ.' : st.on ? `Giao diện lễ sẽ tự bật từ ${vn(x.start)} đến ${vn(x.end)} với hiệu ứng "${esc(FX_NAME[st.fx] || st.fx)}".` : 'Dịp này đang tắt, sẽ không hiện giao diện lễ.'} Kiểm tra lời chúc và hiệu ứng trước nhé.</small></div><div class="row"><a class="btn sm" href="#quantri">Kiểm tra & chỉnh</a><button class="btn sm ghost" id="festAck">Đã xem</button></div></div>`);
      $('#festAck', v).onclick = () => { saveCfg({ ack: Object.assign({}, cfg.ack, { [x.f[0] + '-' + x.y]: 1 }) }); $('.festremind', v).remove(); };
      if (!A._festToast) { A._festToast = 1; setTimeout(() => A.toast(`🔔 Còn ${n} ngày tới ${x.f[2]}`), 900); }
    }
  }
}

/* ---------- trang quản trị ---------- */
A.route('quantri', async view => {
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🛠 Quản trị viên', sub: webAdm ? 'Chỉ quản trị viên nhìn thấy trang này. Thay đổi lưu lên đám mây và áp dụng ngay cho mọi người dùng website (bản chính và beta).' : 'Chỉ chủ app nhìn thấy trang này. Thay đổi được lưu lên đám mây và áp dụng cho mọi người dùng đang đăng nhập Claude.' });
  if (!A.isAdmin) { b.innerHTML = `<div class="empty"><h2>🔒 Chỉ dành cho admin</h2><p>Trang này chỉ mở được khi bạn là chủ app trên Claude, hoặc đăng nhập website bằng Gmail quản trị (vào Tài khoản › Đăng nhập). Người học khác vẫn thấy giao diện lễ theo lịch do admin đặt.</p><a class="btn" href="#home">Về trang chủ</a></div>`; return; }
  const today = A.dayKey(), now = A.festNow(), list = FESTS.map(f => occ(f, today).filter(o => o.end >= today).sort((a, c) => a.start.localeCompare(c.start))[0]).filter(Boolean).sort((a, c) => a.start.localeCompare(c.start));
  const cloud = { ok: '🟢 Đã kết nối đám mây: lưu là áp dụng cho mọi người.', sync: '🟡 Đang kết nối đám mây…', err: '🔴 Không đọc được cấu hình trên đám mây.', off: '⚪ Chưa kết nối đám mây: thay đổi chỉ có trên máy này.' }[A.festCloud] || '';
  b.innerHTML = `<div class="panel"><p style="margin:0 0 8px">${cloud}</p>
    <div class="row qtrow"><label>Chế độ <select id="qMode"><option value="auto"${cfg.mode !== 'off' ? ' selected' : ''}>Tự động theo lịch</option><option value="off"${cfg.mode === 'off' ? ' selected' : ''}>Tắt toàn bộ giao diện lễ</option></select></label>
    <label>Hiệu ứng hiện ở <select id="qScope"><option value="home"${cfg.scope !== 'all' ? ' selected' : ''}>Trang chủ & khu Trẻ em</option><option value="all"${cfg.scope === 'all' ? ' selected' : ''}>Mọi trang</option></select></label>
    <label>Mật độ <select id="qLevel">${[['low', 'Nhẹ'], ['normal', 'Vừa'], ['high', 'Nhiều']].map(([k, t]) => `<option value="${k}"${(cfg.level || 'normal') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Nhắc trước <select id="qLead">${[7, 14, 21, 30].map(n => `<option${(+cfg.lead || 14) === n ? ' selected' : ''}>${n}</option>`).join('')}</select> ngày</label></div>
    <p class="mute" style="margin:8px 0 0">Đang hiển thị: <b>${now ? esc(now.f[1] + ' ' + now.f[2]) + (now.forced ? ' (bật thủ công)' : '') : 'không có dịp lễ'}</b>${cfg.force ? ' · <button class="btn sm ghost" id="qUnforce">Tắt bật thủ công</button>' : ''}</p></div>
    <div class="sec"><h2>Các dịp lễ trong 12 tháng tới</h2></div>
    <div class="qtlist">${list.map(o => { const k = o.f[0], c = fcfg(k), n = dBetween(today, o.start), act = o.start <= today && today <= o.end; return `<div class="qt${c.on ? '' : ' off'}${act ? ' act' : ''}" data-k="${k}" style="--fa:${o.f[5]};--fb:${o.f[6]}">
      <div class="qth"><span class="fe">${o.f[1]}</span><div><b>${esc(o.f[2])}</b><small>${vn(o.day)} · hiện từ ${vn(o.start)} đến ${vn(o.end)} · ${act ? '<b>đang diễn ra</b>' : n > 0 ? `còn ${n} ngày` : ''}</small></div><label class="sw"><input type="checkbox" data-on${c.on ? ' checked' : ''}><span>${c.on ? 'Bật' : 'Tắt'}</span></label></div>
      <div class="row qtrow"><label>Hiệu ứng <select data-fx>${Object.keys(FX).map(x => `<option value="${x}"${c.fx === x ? ' selected' : ''}>${esc(FX_NAME[x])}</option>`).join('')}</select></label>
      <label style="flex:1 1 260px">Lời chúc <input type="text" data-msg maxlength="140" value="${esc(c.msg)}" placeholder="${esc(o.f[7])}"></label></div>
      <div class="row"><button class="btn sm ghost" data-prev>👀 Xem thử trên máy này</button><button class="btn sm soft" data-force>${cfg.force === k ? '✓ Đang bật cho mọi người' : '⚡ Bật ngay cho mọi người'}</button></div></div>`; }).join('')}</div>
    <div class="note">Bảo mật: nút và trang quản trị chỉ hiện với chủ app (kiểm tra bằng tài khoản Claude). Cấu hình chung chỉ chủ app hoặc người được bạn cấp quyền sửa artifact mới ghi được. Người xem chưa đăng nhập Claude sẽ thấy lịch lễ tự động mặc định. Máy bật "giảm chuyển động" sẽ không chạy hiệu ứng.</div>`;
  const setF = (k, p) => saveCfg({ f: Object.assign({}, cfg.f, { [k]: Object.assign({}, (cfg.f || {})[k], p) }) });
  $('#qMode', b).onchange = e => saveCfg({ mode: e.target.value }).then(() => A.render());
  $('#qScope', b).onchange = e => saveCfg({ scope: e.target.value });
  $('#qLevel', b).onchange = e => saveCfg({ level: e.target.value });
  $('#qLead', b).onchange = e => saveCfg({ lead: +e.target.value });
  if ($('#qUnforce', b)) $('#qUnforce', b).onclick = () => saveCfg({ force: '' }).then(() => A.render());
  $$('.qt', b).forEach(q => {
    const k = q.dataset.k, f = FESTS.find(x => x[0] === k);
    $('[data-on]', q).onchange = e => { setF(k, { on: e.target.checked }); q.classList.toggle('off', !e.target.checked); $('.sw span', q).textContent = e.target.checked ? 'Bật' : 'Tắt'; };
    $('[data-fx]', q).onchange = e => setF(k, { fx: e.target.value });
    $('[data-msg]', q).onchange = e => setF(k, { msg: e.target.value.trim().slice(0, 140) });
    $('[data-prev]', q).onclick = () => { preview = { f, start: today, end: today, day: today }; apply(); fx.start(fcfg(k).fx, cfg.level || 'normal'); A.toast('Đang xem thử ' + f[2] + ' (chỉ trên máy này, 15 giây)'); clearTimeout(A._fpT); A._fpT = setTimeout(() => { preview = null; apply(); }, 15000); };
    $('[data-force]', q).onclick = () => saveCfg({ force: cfg.force === k ? '' : k }).then(() => A.render());
  });
});

/* ---------- gắn vào render ---------- */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, v = $('#view');
    apply();
    if (n === 'home') homeFest(v);
    if (A.isAdmin) { const side = $('#side'); if (side && !$('a[href="#quantri"]', side)) { const cr = $('.sidecr', side); (cr || side).insertAdjacentHTML(cr ? 'beforebegin' : 'beforeend', `<a href="#quantri"${n === 'quantri' ? ' aria-current="page"' : ''}>${A.ic('gear')}Quản trị viên</a>`); } }
  } catch (e) { console.warn(e); }
  return r;
};
apply();
setTimeout(festConnect, 400);
})();
