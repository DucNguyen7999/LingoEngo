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
/* 4.0.0-beta.10: chữ theo theme (học HanyuPro): mỗi dịp có font tiêu đề riêng, lời chào tiếng Anh lớn, hiệu ứng chữ và băng chào sâu màu.
   font: serif (Playfair Display) · script (Dancing Script) · fun (Baloo 2) · xmas (Lobster) · spooky (Grenze Gotisch); tất cả có dấu tiếng Việt.
   fx chữ: foil (nhũ vàng lấp lánh) · shine (vệt sáng chạy) · glow (toả sáng) · beat (nhịp tim) · flicker (nến chập chờn) · wave (chữ nhảy sóng). */
const STY = {
  tet: ['serif', 'foil', ['#7f1d1d', '#b91c1c', '#b45309'], 'Happy Lunar New Year', 'fireworks'],
  love: ['script', 'beat', ['#881337', '#be123c', '#be185d'], "Happy Valentine's Day", 'hearts'],
  women: ['script', 'glow', ['#701a75', '#a21caf', '#be185d'], "Happy Women's Day", 'hearts'],
  earth: ['fun', 'shine', ['#14532d', '#15803d', '#0e7490'], 'Happy Earth Day', ''],
  reunify: ['serif', 'foil', ['#7f1d1d', '#b91c1c', '#a16207'], 'Peace · Unity · Labour', 'fireworks'],
  kids: ['fun', 'wave', ['#075985', '#0369a1', '#c2410c'], "Happy Children's Day", ''],
  moon: ['serif', 'foil', ['#2e1065', '#6b21a8', '#c2410c'], 'Happy Mid-Autumn Festival', 'moon'],
  national: ['serif', 'foil', ['#7f1d1d', '#b91c1c', '#a16207'], 'Happy National Day', 'fireworks'],
  vnwomen: ['script', 'glow', ['#701a75', '#a21caf', '#c2410c'], "Happy Vietnamese Women's Day", 'hearts'],
  halloween: ['spooky', 'flicker', ['#1e1b4b', '#4c1d95', '#c2410c'], 'Happy Halloween', ''],
  teacher: ['serif', 'shine', ['#1e3a8a', '#1d4ed8', '#a16207'], 'Thank you, teachers!', ''],
  xmas: ['xmas', 'foil', ['#14532d', '#7f1d1d', '#b91c1c'], 'Merry Christmas', 'garland'],
  easter: ['fun', 'wave', ['#166534', '#15803d', '#be185d'], 'Happy Easter', ''],
  book: ['serif', 'shine', ['#134e4a', '#0f766e', '#a16207'], 'Happy World Book Day', ''],
  mother: ['script', 'beat', ['#831843', '#be185d', '#c2410c'], "Happy Mother's Day", 'hearts'],
  father: ['fun', 'shine', ['#172554', '#1e40af', '#0369a1'], "Happy Father's Day", ''],
  school: ['fun', 'wave', ['#1e3a8a', '#1d4ed8', '#a16207'], 'Welcome back to school!', ''],
  thanks: ['serif', 'glow', ['#431407', '#9a3412', '#a16207'], 'Happy Thanksgiving', ''],
  newyear: ['serif', 'foil', ['#1e1b4b', '#3730a3', '#a16207'], 'Happy New Year', 'garland fireworks']
};
/* từ vựng nhanh trên băng chào (bấm để nghe); dịp có sự kiện học thì lấy 5 từ đầu của sự kiện */
const FW = {
  women: 'flowers|bó hoa|💐;strong|mạnh mẽ|💪;beautiful|xinh đẹp|🌷;respect|tôn trọng|🤝;thank you|cảm ơn|💌',
  reunify: 'peace|hoà bình|🕊️;unity|đoàn kết|🤝;holiday|kỳ nghỉ|🏖️;worker|người lao động|👷;history|lịch sử|📜',
  national: 'independence|độc lập|🇻🇳;flag|lá cờ|🚩;parade|diễu hành|🎺;fireworks|pháo hoa|🎆;proud|tự hào|🏅',
  vnwomen: 'flowers|bó hoa|💐;mother|mẹ|👩;grateful|biết ơn|🙏;gentle|dịu dàng|🌸;take care of|chăm sóc|🫶',
  easter: 'egg hunt|săn trứng|🥚;bunny|thỏ con|🐰;spring|mùa xuân|🌱;basket|cái giỏ|🧺;chick|gà con|🐣',
  book: 'novel|tiểu thuyết|📖;author|tác giả|✍️;chapter|chương sách|📑;library|thư viện|🏛️;bookworm|mọt sách|🐛',
  mother: 'mother|mẹ|👩;hug|cái ôm|🤗;cook|nấu ăn|🍲;thankful|biết ơn|🙏;I love you|con yêu mẹ|💝',
  father: 'father|bố|👨;hero|người hùng|🦸;strong|mạnh mẽ|💪;teach|dạy|📘;proud|tự hào|🏅',
  thanks: 'thankful|biết ơn|🙏;turkey|gà tây|🦃;harvest|mùa gặt|🌾;pumpkin pie|bánh bí ngô|🥧;share|chia sẻ|🍽️',
  newyear: 'resolution|quyết tâm năm mới|📝;countdown|đếm ngược|⏳;fireworks|pháo hoa|🎆;celebrate|ăn mừng|🥳;goal|mục tiêu|🎯'
};
/* màu chữ luôn đủ tương phản (WCAG ≥ 4.5:1): pha dần về đen (nền sáng) hoặc trắng (nền tối) tới khi đạt */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = c => { const a = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
const contrast = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hx = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const inkOn = (h, bg, toward, min = 4.5) => { const c = rgb(h), t = rgb(toward); for (let p = 0; p <= 1.0001; p += 0.04) { const m = hx(c.map((v, i) => v + (t[i] - v) * p)); if (contrast(m, bg) >= min) return m; } return toward; };
A.festContrast = contrast;
/* 4.0.0-beta.10: cho trang Từ vựng lễ hội dùng chung màu, font của từng dịp */
A.festStyle = k => styOf(k); A.festInk = (h, bg, to, min) => inkOn(h, bg, to, min);
const styOf = k => STY[k] || ['serif', 'shine', ['#1e3a8a', '#1d4ed8', '#7c3aed'], 'Happy holidays', ''];

/* ---------- cấu hình ---------- */
const CK = 'lingoengo.fest.v1';
const DEF = { mode: 'auto', lead: 14, scope: 'home', level: 'normal', f: {}, force: '', ack: {} };
let cfg = Object.assign({}, DEF, (() => { try { return JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { return {}; } })());
const mig = c => { if (c && c.force && c.mode !== 'off' && c.mode !== 'manual' && !c.v2) { c.mode = 'manual'; } if (c) c.v2 = 1; return c; };
cfg = mig(cfg);
A.festCfg = () => cfg;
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
        if (s.exists) { cfg = mig(Object.assign({}, DEF, s.data())); try { localStorage.setItem(CK, JSON.stringify(cfg)); } catch (e) { } }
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
    if (!festWeb.w) { festWeb.w = 1; A.fireDoc.watch(s => { if (s.exists()) { cfg = mig(Object.assign({}, DEF, s.data())); try { localStorage.setItem(CK, JSON.stringify(cfg)); } catch (e) { } } A.festCloud = 'ok'; apply(); if (['home', 'quantri'].includes((A.current || {}).name)) A.render(); }, () => { A.festCloud = 'err'; }, 'config', 'fest').catch(() => { }); }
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
  /* 4.0.0-beta.10: 3 chế độ rõ ràng: auto (theo lịch) · manual (admin chọn 1 dịp) · off */
  if (cfg.mode === 'manual') { const f = FESTS.find(x => x[0] === cfg.force); return f ? { f, start: today, end: today, day: today, y: +today.slice(0, 4), forced: true } : null; }
  const hits = FESTS.flatMap(f => occ(f, today)).filter(o => o.start <= today && today <= o.end && fcfg(o.f[0]).on);
  return hits.sort((a, b) => a.day.localeCompare(b.day))[0] || null;
};
/* 4.0.0-beta.10: dịp đang diễn ra theo lịch thật (không tính bật thủ công / xem thử) — dùng cho khung ảnh bản giới hạn */
A.festNextOcc = (k, today = A.dayKey()) => { const f = FESTS.find(x => x[0] === k); return f ? occ(f, today).filter(o => o.end >= today).sort((a, b) => a.start.localeCompare(b.start))[0] || null : null; };
A.festLive = (today = A.dayKey()) => FESTS.flatMap(f => occ(f, today)).filter(o => o.start <= today && today <= o.end).map(o => ({ k: o.f[0], y: o.y, start: o.start, end: o.end, name: o.f[2], emo: o.f[1] }));
A.festLframes = () => cfg.lframes !== false;
A.festUpcoming = (today = A.dayKey(), days = 400) => FESTS.flatMap(f => occ(f, today)).filter(o => o.end >= today && o.start <= addD(today, days)).sort((a, b) => a.start.localeCompare(b.start));
const dBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

/* ---------- áp giao diện ---------- */
let preview = null;
function apply() {
  const h = document.documentElement, o = preview || A.festNow();
  FESTS.forEach(f => h.classList.remove('fest-' + f[0])); h.classList.toggle('fest', !!o);
  const br = $('.brand'); let bd = br && $('.festbadge', br);
  const VARS = ['--fa', '--fb', '--ta', '--tb', '--g1', '--g2', '--g3', '--fbtn'];
  if (!o) { VARS.forEach(x => h.style.removeProperty(x)); delete h.dataset.ft; delete h.dataset.ffx; if (bd) bd.remove(); fx.stop(); return; }
  h.classList.add('fest-' + o.f[0]); h.style.setProperty('--fa', o.f[5]); h.style.setProperty('--fb', o.f[6]);
  /* 4.0.0-beta.10: font + hiệu ứng chữ + màu chữ an toàn cho tiêu đề (sáng: trên nền trắng; tối: trên thẻ tối) + băng chào đậm cho chữ trắng */
  const st = styOf(o.f[0]); if (cfg.font !== false) h.dataset.ft = st[0]; else delete h.dataset.ft; if (cfg.tfx !== false) h.dataset.ffx = st[1]; else delete h.dataset.ffx;
  h.style.setProperty('--ta', `light-dark(${inkOn(o.f[5], '#ffffff', '#000000')},${inkOn(o.f[5], '#171a21', '#ffffff')})`);
  h.style.setProperty('--tb', `light-dark(${inkOn(o.f[6], '#ffffff', '#000000')},${inkOn(o.f[6], '#171a21', '#ffffff')})`);
  const g = st[2].map(c => inkOn(c, '#ffffff', '#000000', 4.6));
  h.style.setProperty('--g1', g[0]); h.style.setProperty('--g2', g[1]); h.style.setProperty('--g3', g[2]); h.style.setProperty('--fbtn', g[1]);
  if (br) { if (!bd) { br.insertAdjacentHTML('beforeend', '<span class="festbadge" aria-hidden="true"></span>'); bd = $('.festbadge', br); } bd.textContent = o.f[1]; }
  fxFor((A.current || {}).name);
}
function fxFor(name) {
  const o = preview || A.festNow(); if (!o) { fx.stop(); return; }
  const c = fcfg(o.f[0]), scope = cfg.scope || 'home';
  if (cfg.level === 'none' && !preview) fx.stop(); else if (preview || scope === 'all' || name === 'home' || name === 'kids' || name === 'quantri') fx.start(c.fx || o.f[4], cfg.level === 'none' ? 'normal' : (cfg.level || 'normal')); else fx.stop();
}

/* ---------- hiệu ứng (canvas, nhẹ, tự dừng khi ẩn tab hoặc máy bật giảm chuyển động) ---------- */
const fx = (() => {
  let cv, ctx, raf = 0, parts = [], kind = '', lvl = '', W = 0, H = 0, last = 0, boomT = 0, endAt = 0;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 4.0.0-beta.16: lớp hiệu ứng bắt đầu ngay dưới thanh trên. Trên iPhone (iOS 26 trở lên, app thêm ra màn hình chính) hệ thống lấy
     phần tử cố định ở mép trên để tô vùng giờ/pin; gặp lớp trong suốt phủ cả màn hình thì nó làm mờ ~105pt trên cùng, mờ luôn thanh trên. */
  const size = () => { const r = window.devicePixelRatio || 1, tb = document.querySelector('.top'), t = tb ? Math.max(0, Math.round(tb.getBoundingClientRect().bottom)) : 0; if (cv.style.getPropertyValue('--fxt') !== t + 'px') cv.style.setProperty('--fxt', t + 'px'); const w = cv.clientWidth || innerWidth, h = cv.clientHeight || Math.max(0, innerHeight - t); if (w === W && h === H && cv.width === Math.floor(w * r)) return; W = w; H = h; cv.width = Math.floor(W * r); cv.height = Math.floor(H * r); ctx.setTransform(r, 0, 0, r, 0, 0); };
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
    if (k === kind && l === lvl && raf) { if (cv) size(); return; }
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'festfx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d'); addEventListener('resize', () => cv && size()); }
    kind = k; lvl = l; parts = []; last = 0; boomT = 10; endAt = 0; cv.hidden = false; size();
    if (!raf) raf = requestAnimationFrame(tick);
    /* pháo hoa chỉ bắn ~20 giây mỗi lần mở trang để đỡ rối mắt */
    if (k === 'fireworks') endAt = performance.now() + 20000;
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; parts = []; kind = ''; if (cv) { ctx.clearRect(0, 0, W, H); cv.hidden = true; } }
  return { start, stop };
})();
A.festFx = fx;
/* 4.0.0-beta.10: xem thử một theme (kiểm thử, quản trị): A.festPreview('xmas'); A.festPreview(null) để thôi */
A.festPreview = k => { const f = FESTS.find(x => x[0] === k); const t = A.dayKey(); preview = f ? { f, start: t, end: t, day: t, y: +t.slice(0, 4) } : null; apply(); if ((A.current || {}).name === 'home') A.render(); };

/* ---------- trang chủ: thẻ sự kiện + nhắc admin ----------
   4.1.0-beta.4: người dùng yêu cầu sự kiện KHÔNG tắt được, chỉ thu gọn: bỏ nút ✕, thay bằng nút thu gọn / mở (nhớ theo từng dịp trên máy).
   Thẻ có đếm ngược, hàng hoạt động (quà hôm nay, trang trí, lật thẻ, xếp chữ, thiệp) và tiến độ nhiệm vụ sự kiện (v-event.js).
   Khi không có dịp lễ nào đang hiện mà có sự kiện theo mùa (v-quest.js) đang diễn ra, thẻ dùng màu của dịp đó. */
const FBX = 'lingoengo.fbx', FBC = 'lingoengo.fbc';
const colMap = () => { try { return JSON.parse(localStorage.getItem(FBC) || '{}') || {}; } catch (e) { return {}; } };
const colGet = id => !!colMap()[id];
const colSet = (id, on) => { try { const m = colMap(); if (on) m[id] = 1; else delete m[id]; const ks = Object.keys(m); if (ks.length > 24) ks.slice(0, ks.length - 24).forEach(x => delete m[x]); localStorage.setItem(FBC, JSON.stringify(m)); } catch (e) { } };
/* bản cũ có nút ✕ ẩn lời chào (lưu "dịp-năm"): chuyển thành thu gọn */
try { const old = localStorage.getItem(FBX); if (old) { colSet(old.replace('-', '_'), true); localStorage.setItem(FBX, ''); } } catch (e) { }
const CHEV = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function festBanner(o, c, themed) {
  const k = o.f[0], fc = fcfg(k), L = A.evLook ? A.evLook(k) : null, st = styOf(k), ev = o.f[8] || '', nm = o.f[2];
  const hi = L ? L.hi : st[3], fxk = L ? L.fx : st[1], deco = st[4] || '';
  const id = c ? c.id : k, mini = colGet(id), bits = c && A.evCardBits ? A.evCardBits(c) : { acts: '', pill: '', bar: '', short: '' };
  const inl = !themed && L ? ` style="${L.vars}"` : '';
  const lab = `${esc(nm)}${bits.short ? ` · <span class="fcdt">${esc(bits.short)}</span>` : ''}`;
  if (mini) return `<section class="fban fmini fb-${esc(k)}" data-k="${esc(k)}" data-id="${esc(id)}"${inl} aria-label="${esc(nm)}">
    <button class="fminib" type="button" aria-expanded="false" aria-label="Mở thẻ sự kiện ${esc(nm)}"><span class="fme" aria-hidden="true">${o.f[1]}</span><span class="fmt"><small>${lab}</small><b class="fhi" lang="en">${esc(hi)}</b></span>${bits.pill}<span class="fcoli" aria-hidden="true">${CHEV(1)}</span></button></section>`;
  /* 4.1.0-beta.5: thẻ gọn cho điện thoại (đa số người học dùng điện thoại). Trên điện thoại chỉ còn: tên dịp + đếm ngược, lời chào,
     5 nút chơi nhanh, tiến độ nhiệm vụ. Lời nhắn và từ của ngày chỉ hiện trên màn hình rộng (điện thoại xem ở trang sự kiện). */
  let ws = A.festWordsToday ? A.festWordsToday(k, 6) : [];
  if (!ws.length) ws = (FW[k] ? FW[k].split(';').map(x => x.split('|')) : (A.eventWords ? A.eventWords(ev || k) : [])).slice(0, 5);
  let li = 0; const letters = fxk === 'wave' && themed ? hi.split(' ').map(w => `<span class="fwrd">${[...w].map(ch => `<span style="--i:${li++}">${esc(ch)}</span>`).join('')}</span>`).join(' ') : esc(hi);
  const tw = Array.from({ length: 9 }, (_, i) => `<i class="tk" style="left:${(i * 37 + 5) % 96}%;top:${(i * 53 + 7) % 88}%;animation-delay:${((i * 0.43) % 3).toFixed(2)}s"></i>`).join('');
  const fw = deco.includes('fireworks') ? [[16, 24, '#ffd43b', 0], [70, 18, '#ff8787', 1.1], [44, 12, '#74c0fc', 2.2], [86, 52, '#ffd43b', 3], [28, 60, '#ffa8a8', 1.7]].map(([x, y, col, d]) => `<i class="fw" style="left:${x}%;top:${y}%;--c:${col};animation-delay:${d}s"></i>`).join('') : '';
  const gar = deco.includes('garland') ? `<div class="garl" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i style="--c:${['#ff6b6b', '#ffd43b', '#69db7c', '#74c0fc', '#f783ac'][i % 5]};animation-delay:${((i % 4) * 0.35).toFixed(2)}s"></i>`).join('')}</div>` : '';
  return `<section class="fban fcomp fb-${esc(k)}" data-k="${esc(k)}" data-id="${esc(id)}"${inl} aria-label="${esc(nm)}">${gar}<div class="ffx" aria-hidden="true">${tw}${fw}</div>
    <a class="fhd" href="#sukien-${esc(k)}" aria-label="Vào sự kiện ${esc(nm)}"><span class="fhe${deco.includes('moon') ? ' moon' : ''}${fxk === 'beat' ? ' beat' : ''}" aria-hidden="true">${o.f[1]}</span><span class="fht"><small class="flab">${lab}</small><b class="fhi" lang="en">${letters}</b></span></a>
    <p class="fmsg">${esc(fc.msg || o.f[7])}</p>
    ${ws.length ? `<div class="fws">${ws.map(w => `<button class="fwd" data-say="${esc(w[0])}" title="Bấm để nghe"><span lang="en">${w[2] ? w[2] + ' ' : ''}${esc(w[0])}</span><small>${esc(w[1])}</small></button>`).join('')}</div>` : ''}
    ${bits.acts}${bits.bar || `<div class="fpr"><a class="fgo2" href="#sukien-${esc(k)}">Vào sự kiện ›</a></div>`}
    <button class="fcol" type="button" aria-expanded="true" aria-label="Thu gọn thẻ sự kiện ${esc(nm)}" title="Thu gọn">${CHEV(0)}</button></section>`;
}
/* lời nhắn của dịp (quản trị viên sửa được) — trang sự kiện hiện lời nhắn này */
A.festMsg = k => { const f = FESTS.find(x => x[0] === k); return f ? (fcfg(k).msg || f[7]) : ''; };
/* gắn nút: thu gọn / mở (chỉ đổi thẻ, không vẽ lại cả trang), quà hôm nay, nạp 6 từ của ngày */
function bindBanner(v, o, c, themed) {
  const b = $('.fban', v); if (!b) return;
  const swap = mini => { colSet(b.dataset.id, mini); b.outerHTML = festBanner(o, c, themed); bindBanner(v, o, c, themed); const nb = $('.fban', v), f = nb && $(mini ? '.fminib' : '.fcol', nb); if (f) f.focus({ preventScroll: true }); };
  const col = $('.fcol', b); if (col) col.onclick = () => swap(true);
  const mb = $('.fminib', b); if (mb) mb.onclick = () => swap(false);
  $$('[data-evgift]', b).forEach(x => { x.onclick = () => A.evGift && A.evGift(x.dataset.evgift); });
  const k = o.f[0];
  if (!mb && !(window.D && D.festw) && A.need) A.need('festw').then(() => { const ws = A.festWordsToday(k, 6); let box = $('.fws', b); if (!box && ws.length) { const p = $('.fmsg', b); if (p) p.insertAdjacentHTML('afterend', '<div class="fws"></div>'); box = $('.fws', b); } if (box && ws.length) box.innerHTML = ws.map(w => `<button class="fwd" data-say="${esc(w[0])}" title="Bấm để nghe"><span lang="en">${w[2] ? w[2] + ' ' : ''}${esc(w[0])}</span><small>${esc(w[1])}</small></button>`).join(''); }).catch(() => { });
}
function homeFest(v) {
  const op = preview || A.festNow(), hero = $('.hero', v);
  let c = null, o = op;
  const themed = !!op;
  try { c = op ? (A.evCtx ? A.evCtx(op.f[0]) : null) : (A.evHome ? A.evHome() : null); } catch (e) { c = null; }
  if (!o && c) o = { f: c.f, y: c.y, day: c.day || A.dayKey() };
  if (o && hero && !$('.fban', v)) { hero.insertAdjacentHTML('beforebegin', festBanner(o, c, themed)); bindBanner(v, o, c, themed); }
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
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🛠 Quản trị viên', sub: webAdm ? 'Chỉ quản trị viên nhìn thấy trang này. Bấm Lưu để áp dụng cho mọi người dùng website (bản chính và beta).' : 'Chỉ chủ app nhìn thấy trang này. Bấm Lưu để áp dụng cho mọi người dùng đang đăng nhập Claude.' });
  if (!A.isAdmin) { b.innerHTML = `<div class="empty"><h2>🔒 Chỉ dành cho admin</h2><p>Trang này chỉ mở được khi bạn là chủ app trên Claude, hoặc đăng nhập website bằng Gmail quản trị (vào Tài khoản › Đăng nhập). Người học khác vẫn thấy giao diện lễ theo lịch do admin đặt.</p><a class="btn" href="#home">Về trang chủ</a></div>`; return; }
  /* 4.0.0-beta.10: sửa trên bản nháp, có thanh Lưu / Huỷ; 3 chế độ Tự động · Thủ công · Tắt luôn chuyển qua lại được */
  const dr = A._qDraft || (A._qDraft = JSON.parse(JSON.stringify(cfg)));
  dr.f = dr.f || {};
  const dirty = () => JSON.stringify(dr) !== JSON.stringify(Object.assign({}, cfg, { at: dr.at }));
  const today = A.dayKey(), list = FESTS.map(f => occ(f, today).filter(o => o.end >= today).sort((a, c) => a.start.localeCompare(c.start))[0]).filter(Boolean).sort((a, c) => a.start.localeCompare(c.start));
  const dfc = k => Object.assign({ on: true, fx: (FESTS.find(x => x[0] === k) || [])[4], msg: '' }, dr.f[k] || {});
  const mode = dr.mode === 'off' ? 'off' : dr.mode === 'manual' ? 'manual' : 'auto';
  const autoNow = (() => { const hits = FESTS.flatMap(f => occ(f, today)).filter(o => o.start <= today && today <= o.end && dfc(o.f[0]).on); return hits.sort((a, c) => a.day.localeCompare(c.day))[0] || null; })();
  const willF = mode === 'off' ? null : mode === 'manual' ? FESTS.find(x => x[0] === dr.force) : autoNow && autoNow.f;
  const live = A.festNow();
  const cloud = { ok: '🟢 Đã kết nối đám mây', sync: '🟡 Đang kết nối đám mây…', err: '🔴 Không đọc được cấu hình trên đám mây', off: '⚪ Chưa kết nối đám mây (chỉ lưu trên máy này)' }[A.festCloud] || '';
  const tog = (id, on, t, sub) => `<label class="qset"><span><b>${t}</b><small>${sub}</small></span><input type="checkbox" id="${id}"${on ? ' checked' : ''}></label>`;
  const nowK = live && live.f[0];
  b.innerHTML = `<section class="qnow" style="--g1:${nowK ? inkOn(styOf(nowK)[2][0], '#ffffff', '#000000', 4.6) : '#334155'};--g2:${nowK ? inkOn(styOf(nowK)[2][1], '#ffffff', '#000000', 4.6) : '#475569'}">
      <div><small>Đang áp dụng cho mọi người</small><b>${live ? esc(live.f[1] + ' ' + live.f[2]) : 'Không có giao diện lễ'}</b><span>${live ? (live.forced ? 'Bật thủ công' : 'Tự động theo lịch') : cfg.mode === 'off' ? 'Đã tắt toàn bộ' : 'Hôm nay không có dịp nào trong lịch'}</span></div>
      <span class="qcl">${cloud}</span></section>
    <h2 class="hubh">🎛 Chế độ giao diện lễ</h2>
    <div class="panel"><div class="qseg" role="radiogroup">${[['auto', '📅 Tự động', 'Tự bật đúng dịp theo lịch'], ['manual', '✋ Thủ công', 'Chọn 1 dịp, bật cho mọi người'], ['off', '⏻ Tắt', 'Không hiện giao diện lễ']].map(([k, t, d]) => `<button type="button" class="${mode === k ? 'on' : ''}" data-mode="${k}" role="radio" aria-checked="${mode === k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      ${mode === 'manual' ? `<label class="qpick">Dịp đang bật <select id="qForce"><option value="">— Chọn dịp lễ —</option>${FESTS.map(f => `<option value="${f[0]}"${dr.force === f[0] ? ' selected' : ''}>${f[1]} ${esc(f[2])}</option>`).join('')}</select></label>` : ''}
      <p class="mute small" style="margin:10px 0 0">Sau khi lưu sẽ hiện: <b>${willF ? esc(willF[1] + ' ' + willF[2]) : mode === 'manual' ? 'chưa chọn dịp' : 'không có giao diện lễ'}</b>${mode === 'auto' && !autoNow ? ' (hôm nay không có dịp nào đang bật trong lịch)' : ''}.</p></div>
    <h2 class="hubh">⚙️ Cài đặt hiển thị</h2>
    <div class="panel qsets">
      <p class="mute small" style="margin:0 0 6px">Thẻ sự kiện trên trang chủ luôn hiện khi có dịp lễ hoặc sự kiện theo mùa; người học chỉ thu gọn được, không tắt được.</p>
      ${tog('qFont', dr.font !== false, 'Font chữ theo dịp', 'Tiêu đề trang và lời chào dùng font riêng của dịp')}
      ${tog('qTfx', dr.tfx !== false, 'Hiệu ứng chữ', 'Chữ nhũ vàng, vệt sáng, toả sáng, chữ nhảy…')}
      ${tog('qLfr', dr.lframes !== false, 'Khung ảnh đại diện bản giới hạn', 'Người học nhận khung của dịp khi học trong dịp lễ')}
      <div class="row qtrow"><label>Hiệu ứng rơi <select id="qLevel">${[['none', 'Tắt'], ['low', 'Nhẹ'], ['normal', 'Vừa'], ['high', 'Nhiều']].map(([k, t]) => `<option value="${k}"${(dr.level || 'normal') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Hiện ở <select id="qScope"><option value="home"${dr.scope !== 'all' ? ' selected' : ''}>Trang chủ & khu Trẻ em</option><option value="all"${dr.scope === 'all' ? ' selected' : ''}>Mọi trang</option></select></label>
      <label>Nhắc admin trước <select id="qLead">${[7, 14, 21, 30].map(n => `<option${(+dr.lead || 14) === n ? ' selected' : ''}>${n}</option>`).join('')}</select> ngày</label></div></div>
    <h2 class="hubh">🗓 Các dịp lễ trong 12 tháng tới <span class="mute">${list.length}</span></h2>
    <p class="mute small">Tắt một dịp thì chế độ Tự động sẽ bỏ qua dịp đó.</p>
    <div class="qtlist">${list.map(o => { const k = o.f[0], c = dfc(k), n = dBetween(today, o.start), act = o.start <= today && today <= o.end; return `<div class="qt${c.on ? '' : ' off'}${act ? ' act' : ''}${willF && willF[0] === k ? ' will' : ''}" data-k="${k}" style="--fa:${o.f[5]};--fb:${o.f[6]}">
      <div class="qth"><span class="fe">${o.f[1]}</span><div><b>${esc(o.f[2])}</b><small>${vn(o.day)} · hiện từ ${vn(o.start)} đến ${vn(o.end)} · ${act ? '<b>đang diễn ra</b>' : n > 0 ? `còn ${n} ngày` : ''}</small></div><label class="sw"><input type="checkbox" data-on${c.on ? ' checked' : ''}><span>${c.on ? 'Bật' : 'Tắt'}</span></label></div>
      <div class="row qtrow"><label>Hiệu ứng <select data-fx>${Object.keys(FX).map(x => `<option value="${x}"${c.fx === x ? ' selected' : ''}>${esc(FX_NAME[x])}</option>`).join('')}</select></label>
      <label style="flex:1 1 260px">Lời chúc <input type="text" data-msg maxlength="140" value="${esc(c.msg)}" placeholder="${esc(o.f[7])}"></label></div>
      <div class="row"><button class="btn sm ghost" data-prev>👀 Xem thử 15 giây</button><button class="btn sm soft" data-man>${mode === 'manual' && dr.force === k ? '✓ Đang chọn (thủ công)' : '✋ Bật thủ công dịp này'}</button></div></div>`; }).join('')}</div>
    <div class="note">Bảo mật: trang quản trị chỉ hiện với quản trị viên. Cấu hình chung chỉ quản trị viên mới ghi được. Máy bật "giảm chuyển động" sẽ không chạy hiệu ứng.</div>
    <div class="qsave${dirty() ? ' show' : ''}" role="region" aria-label="Lưu thay đổi"><span>${dirty() ? '✏️ Có thay đổi chưa lưu' : '✓ Đã lưu'}</span><button class="btn ghost sm" id="qUndo"${dirty() ? '' : ' disabled'}>Huỷ</button><button class="btn" id="qSave"${dirty() ? '' : ' disabled'}>💾 Lưu cho mọi người</button></div>`;
  const keepY = () => { const y = scrollY; A._noScroll = true; A.render().then(() => scrollTo(0, y)); };
  const upd = (patch, redraw) => { Object.assign(dr, patch); if (redraw) keepY(); else { const sv = $('.qsave', b); const d = dirty(); sv.classList.toggle('show', d); sv.querySelector('span').textContent = d ? '✏️ Có thay đổi chưa lưu' : '✓ Đã lưu'; $('#qSave', b).disabled = !d; $('#qUndo', b).disabled = !d; } };
  const setF = (k, p, redraw) => { dr.f = Object.assign({}, dr.f, { [k]: Object.assign({}, dr.f[k], p) }); upd({}, redraw); };
  $$('[data-mode]', b).forEach(x => x.onclick = () => upd({ mode: x.dataset.mode }, true));
  const fsel = $('#qForce', b); if (fsel) fsel.onchange = e => upd({ force: e.target.value }, true);
  $('#qFont', b).onchange = e => upd({ font: e.target.checked });
  $('#qTfx', b).onchange = e => upd({ tfx: e.target.checked });
  $('#qLfr', b).onchange = e => upd({ lframes: e.target.checked });
  $('#qLevel', b).onchange = e => upd({ level: e.target.value });
  $('#qScope', b).onchange = e => upd({ scope: e.target.value });
  $('#qLead', b).onchange = e => upd({ lead: +e.target.value });
  $$('.qt', b).forEach(q => {
    const k = q.dataset.k, f = FESTS.find(x => x[0] === k);
    $('[data-on]', q).onchange = e => setF(k, { on: e.target.checked }, mode === 'auto');
    $('[data-fx]', q).onchange = e => setF(k, { fx: e.target.value });
    $('[data-msg]', q).oninput = e => setF(k, { msg: e.target.value.trim().slice(0, 140) });
    $('[data-prev]', q).onclick = () => { preview = { f, start: today, end: today, day: today, y: +today.slice(0, 4) }; apply(); fx.start(dfc(k).fx, dr.level === 'none' ? 'normal' : (dr.level || 'normal')); A.toast('Đang xem thử ' + f[2] + ' (chỉ trên máy này, 15 giây)'); clearTimeout(A._fpT); A._fpT = setTimeout(() => { preview = null; apply(); }, 15000); };
    $('[data-man]', q).onclick = () => upd({ mode: 'manual', force: k }, true);
  });
  $('#qUndo', b).onclick = () => { A._qDraft = null; keepY(); A.toast('Đã huỷ thay đổi'); };
  $('#qSave', b).onclick = async () => {
    if (dr.mode === 'manual' && !dr.force) return A.toast('Chọn một dịp lễ cho chế độ Thủ công trước khi lưu');
    const btn = $('#qSave', b); btn.disabled = true; btn.textContent = 'Đang lưu…';
    const ok = await saveCfg(JSON.parse(JSON.stringify(dr)));
    A._qDraft = null; keepY();
  };
});
window.addEventListener('hashchange', () => { if (!/^#quantri/.test(location.hash)) A._qDraft = null; });

/* ---------- gắn vào render ---------- */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, v = $('#view');
    apply();
    if (n === 'home') homeFest(v);
    /* 4.0.0-beta.15: lối vào Quản trị viên nằm trong menu ảnh đại diện (và trang Tài khoản), không còn ở menu bên */
  } catch (e) { console.warn(e); }
  return r;
};
apply();
setTimeout(festConnect, 400);
})();
