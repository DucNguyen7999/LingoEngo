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
/* 4.0.0-beta.10: màu nền app (đổi --canvas thật, có bản tối riêng) — 20 lựa chọn: màu dịu, chuyển màu và hoạ tiết.
   [key, tên, nền sáng, nền tối, lớp ảnh (chuyển màu / hoạ tiết, dùng light-dark() cho từng màu)] */
const LD = (l, d) => `light-dark(${l},${d})`;
const BGS = [['', 'Mặc định', '#f5f7fc', '#0c0e13'],
  ['mint', 'Bạc hà', '#eefaf4', '#0b1411'], ['sky', 'Bầu trời', '#eef5fe', '#0b1019'], ['peach', 'Đào', '#fff4ee', '#150f0c'], ['lav', 'Oải hương', '#f4f1fe', '#100d18'],
  ['sand', 'Cát', '#faf6ec', '#13110b'], ['rose', 'Hồng phấn', '#fff1f5', '#150c10'], ['lime', 'Chanh', '#f5fbe9', '#0f130a'], ['teal', 'Biển', '#ebf8f8', '#081414'],
  ['fog', 'Sương', '#eef1f5', '#0e1116'], ['cream', 'Kem', '#fdfbf3', '#14120c'], ['coral', 'San hô', '#fff1ee', '#160d0c'], ['violet', 'Tím mộng', '#f6f0ff', '#110c19'], ['sage', 'Rêu', '#f1f5ef', '#0e120e'],
  ['dawn', 'Bình minh', '#fff7ef', '#120d0b', `linear-gradient(160deg,${LD('#fff1e2', '#1c1009')},${LD('#fdeef6', '#170b13')} 45%,${LD('#eef2ff', '#0c0f1d')})`],
  ['dusk', 'Hoàng hôn', '#f8f0ff', '#100b17', `linear-gradient(170deg,${LD('#f3e8ff', '#140c22')},${LD('#ffe4e6', '#1a0b10')} 55%,${LD('#fff7ed', '#170f08')})`],
  ['aurora', 'Cực quang', '#effcf6', '#08110f', `linear-gradient(150deg,${LD('#e7fbf3', '#06140f')},${LD('#e3f2fd', '#08101c')} 40%,${LD('#f1ecff', '#100b1c')} 75%,${LD('#fdeef6', '#170b13')})`],
  ['ocean', 'Đại dương', '#ecf6fd', '#07101a', `linear-gradient(180deg,${LD('#e6f6ff', '#071321')},${LD('#e9f0ff', '#0a0f22')} 60%,${LD('#eafbf7', '#06141a')})`],
  ['grid', 'Giấy kẻ ô', '#f8fafc', '#0d1015', `linear-gradient(${LD('#e5eaf2', '#1a1f28')} 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,${LD('#e5eaf2', '#1a1f28')} 1px,transparent 1px) 0 0/26px 26px`],
  ['dots', 'Chấm bi', '#f7f8fc', '#0d0f14', `radial-gradient(${LD('#d9def0', '#232838')} 1.4px,transparent 1.6px) 0 0/20px 20px`]];
/* màu bìa thẻ chào trang chủ: auto = mặc định (theo dịp lễ khi có) */
const COVERS = [['auto', 'Tự động', null],
  ['sunrise', 'Bình minh', ['#fff1e6', '#3b1d12'], ['#ffe4ec', '#3a1527'], ['#fef9c3', '#2f2a0e']],
  ['ocean', 'Đại dương', ['#e0f2fe', '#0c2a3f'], ['#e0e7ff', '#1e1b4b'], ['#ecfeff', '#083344']],
  ['forest', 'Rừng xanh', ['#ecfdf5', '#052e16'], ['#f0fdf4', '#14281d'], ['#fefce8', '#1a2e05']],
  ['lavender', 'Oải hương', ['#f5f3ff', '#2e1065'], ['#fae8ff', '#3b0a3f'], ['#ede9fe', '#1e1b4b']],
  ['peach', 'Đào', ['#fff7ed', '#431407'], ['#ffe4e6', '#3f0d1a'], ['#fff1f2', '#3a0d14']],
  ['mint', 'Bạc hà', ['#ecfeff', '#083344'], ['#f0fdfa', '#042f2e'], ['#ecfccb', '#1a2e05']],
  ['sky', 'Trời xanh', ['#eff6ff', '#172554'], ['#f0f9ff', '#0c4a6e'], ['#fdf4ff', '#3b0764']],
  ['candy', 'Kẹo ngọt', ['#fdf2f8', '#500724'], ['#eef2ff', '#1e1b4b'], ['#ecfeff', '#083344']],
  ['sand', 'Cát vàng', ['#fefce8', '#2c2306'], ['#fef3c7', '#3a2a07'], ['#ffedd5', '#3b1a06']],
  ['aurora', 'Cực quang', ['#ecfdf5', '#022c22'], ['#e0f2fe', '#0c4a6e'], ['#f5f3ff', '#2e1065'], ['#fdf2f8', '#500724']],
  ['sunset', 'Hoàng hôn', ['#fff7ed', '#431407'], ['#fee2e2', '#450a0a'], ['#ede9fe', '#2e1065']],
  ['rosegold', 'Vàng hồng', ['#fff1f2', '#4c0519'], ['#ffe4e6', '#3f0d1a'], ['#fef3c7', '#3a2a07']],
  ['night', 'Đêm sao', ['#e2e8f0', '#0f172a'], ['#e0e7ff', '#1e1b4b'], ['#f1f5f9', '#111827']],
  ['mono', 'Tối giản', ['#f8fafc', '#111827'], ['#f1f5f9', '#1f2937']],
  ['dots', 'Chấm bi', ['#eff6ff', '#172554'], ['#fdf2f8', '#3b0a3f'], '@dots'],
  ['stripes', 'Sọc chéo', ['#fff7ed', '#431407'], ['#fefce8', '#2c2306'], '@stripes']];
const coverCss = c => {
  if (!c || !c[2]) return '';
  const stops = c.slice(2).filter(x => Array.isArray(x)), pat = c.slice(2).find(x => typeof x === 'string');
  const g = `linear-gradient(135deg,${stops.map((x, i) => `${LD(x[0], x[1])} ${Math.round(i / Math.max(1, stops.length - 1) * 100)}%`).join(',')})`;
  const layer = pat === '@dots' ? `radial-gradient(${LD('rgba(37,99,235,.13)', 'rgba(255,255,255,.07)')} 1.5px,transparent 1.7px) 0 0/18px 18px,` : pat === '@stripes' ? `repeating-linear-gradient(135deg,${LD('rgba(234,88,12,.07)', 'rgba(255,255,255,.04)')} 0 10px,transparent 10px 22px),` : '';
  return layer + g;
};
/* khung thành tựu: [key, tên, id thành tựu, viền, hình trang trí] */
const FR_ACH = [['a-flame', 'Ngọn lửa', 's30', 'conic-gradient(#fde047,#f97316,#dc2626,#f97316,#fde047)', '🔥'],
  ['a-words', 'Kho từ vựng', 'w500', 'conic-gradient(#a7f3d0,#10b981,#065f46,#10b981,#a7f3d0)', '📚'],
  ['a-mic', 'Micro vàng', 'talk50', 'conic-gradient(#fef3c7,#f59e0b,#b45309,#f59e0b,#fef3c7)', '🎤'],
  ['a-ai', 'Bạn của AI', 'ai5', 'conic-gradient(#c7d2fe,#6366f1,#22d3ee,#6366f1,#c7d2fe)', '🤖'],
  ['a-ipa', 'Tai nghe tinh', 'phon44', 'conic-gradient(#fbcfe8,#ec4899,#8b5cf6,#ec4899,#fbcfe8)', '🗣️'],
  ['a-perfect', 'Kim cương', 'pf7', 'conic-gradient(#e0f2fe,#38bdf8,#ffffff,#818cf8,#e0f2fe)', '💎'],
  ['a-kid', 'Bé giỏi', 'k100', 'conic-gradient(#fecaca,#fde68a,#bbf7d0,#bfdbfe,#e9d5ff,#fecaca)', '🧸'],
  ['a-band', 'Band 6.5+', 'band65', 'conic-gradient(#fee2e2,#ef4444,#7f1d1d,#ef4444,#fee2e2)', '🎯']];
/* khung bản giới hạn: chỉ nhận được khi học ≥ 20 XP trong một ngày đang diễn ra dịp lễ (theo lịch thật) */
const FR_LIM = [['l-tet', 'Tết', 'tet', 'conic-gradient(#fde68a,#dc2626,#f59e0b,#dc2626,#fde68a)', '🧧'],
  ['l-love', 'Valentine', 'love', 'conic-gradient(#fecdd3,#e11d48,#fb7185,#e11d48,#fecdd3)', '💕'],
  ['l-earth', 'Trái Đất', 'earth', 'conic-gradient(#bbf7d0,#16a34a,#0ea5e9,#16a34a,#bbf7d0)', '🌱'],
  ['l-kids', 'Thiếu nhi', 'kids', 'conic-gradient(#f87171,#fbbf24,#4ade80,#38bdf8,#a78bfa,#f87171)', '🎈'],
  ['l-moon', 'Trung thu', 'moon', 'conic-gradient(#fef3c7,#f59e0b,#7c3aed,#f59e0b,#fef3c7)', '🏮'],
  ['l-national', 'Quốc khánh', 'national', 'conic-gradient(#fde047,#dc2626,#fde047,#dc2626,#fde047)', '⭐'],
  ['l-halloween', 'Halloween', 'halloween', 'conic-gradient(#fdba74,#ea580c,#4c1d95,#ea580c,#fdba74)', '🎃'],
  ['l-teacher', 'Nhà giáo', 'teacher', 'conic-gradient(#bfdbfe,#2563eb,#f59e0b,#2563eb,#bfdbfe)', '💐'],
  ['l-xmas', 'Giáng sinh', 'xmas', 'conic-gradient(#bbf7d0,#15803d,#dc2626,#ffffff,#dc2626,#15803d,#bbf7d0)', '🎄'],
  ['l-newyear', 'Năm mới', 'newyear', 'conic-gradient(#e0e7ff,#4f46e5,#f59e0b,#4f46e5,#e0e7ff)', '🎆']];
const FRX = Object.fromEntries([...FR_ACH, ...FR_LIM].map(x => [x[0], x]));
const LIMXP = 20;
const frOwned = (k, P = A.P()) => { if (k.startsWith('a-')) { const x = FRX[k]; return !!(x && (P.badges || {})[x[2]]); } if (k.startsWith('l-')) return !!(P.frm || {})[k]; return true; };
const grantLim = () => {
  try {
    if (!A.festLive || (A.festLframes && !A.festLframes()) || A.todayXP() < LIMXP) return;
    const P = A.P(); P.frm = P.frm || {}; let got = null;
    A.festLive().forEach(o => { const x = FR_LIM.find(f => f[2] === o.k); if (x && !P.frm[x[0]]) { P.frm[x[0]] = String(o.y); got = x; } });
    if (got) { A.save(); setTimeout(() => { A.toast(`🎁 Bạn nhận khung ảnh bản giới hạn "${got[1]}"! Vào Tài khoản › Ảnh đại diện để dùng.`); try { A.confetti && A.confetti(document.body); } catch (e) { } }, 600); }
  } catch (e) { }
};
A.FRAMES_X = { FR_ACH, FR_LIM, COVERS, BGS };
const av = (pr = A.prof()) => Object.assign({ e: '', c: pr.color || COL[0], f: 'ring', bg: '', cv: 'auto' }, pr.av || {});
A.avatar = (pr = A.prof(), size = 40, cls = '') => {
  const a = av(pr), t = a.e || esc((pr.name.trim()[0] || '?').toUpperCase()), x = FRX[a.f];
  if (x) return `<span class="avt fx ${x[0].startsWith('l-') ? 'lim ' : ''}${cls}" style="--av:${a.c};--s:${size}px;--fr:${x[3]}" aria-hidden="true"><i>${t}</i><b class="avd">${x[4]}</b></span>`;
  return `<span class="avt f-${a.f} ${cls}" style="--av:${a.c};--s:${size}px" aria-hidden="true"><i>${t}</i></span>`;
};
const applyBg = () => {
  let a; try { a = av(); } catch (e) { return; } const h = document.documentElement;
  BGS.forEach(([k]) => k && h.classList.remove('bg-' + k));
  const g = BGS.find(x => x[0] === a.bg);
  if (g && g[0]) { h.classList.add('bg-' + g[0]); h.style.setProperty('--canvas', LD(g[2], g[3])); if (g[4]) { h.style.setProperty('--canvasimg', g[4]); h.dataset.bgimg = '1'; } else { h.style.removeProperty('--canvasimg'); delete h.dataset.bgimg; } }
  else { h.style.removeProperty('--canvas'); h.style.removeProperty('--canvasimg'); delete h.dataset.bgimg; }
  const c = COVERS.find(x => x[0] === a.cv);
  if (c && c[2]) { h.dataset.cover = c[0]; h.style.setProperty('--cover', coverCss(c)); } else { delete h.dataset.cover; h.style.removeProperty('--cover'); }
};
const setAv = patch => { const pr = A.prof(); pr.av = Object.assign(av(pr), patch); const P = A.P(); P.flags = P.flags || {}; P.flags.avatar = 1; A.save(); applyBg(); A.paintTop(); A.checkBadges(); };

/* thanh trên: ảnh đại diện + cấp bậc thay cho "Cấp" theo XP */
const oTop = A.paintTop;
A.paintTop = function () {
  oTop.apply(this, arguments);
  try {
    const w = $('#who'), pr = A.prof(); if (w) { w.innerHTML = A.avatar(pr, 40); w.style.background = 'transparent'; w.title = pr.name + ' · Tài khoản'; w.setAttribute('aria-label', 'Tài khoản của ' + pr.name); }
    const R = A.rankOf(), ch = $('#topStat .lvl'); if (ch) { ch.textContent = `${R.emo} Cấp ${R.lv}`; ch.title = `${R.tier} · ${R.n} thành tựu`; }
    applyBg(); grantLim();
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
  <details class="ib" id="avBox"><summary>🎨 Ảnh đại diện & khung</summary>
    <p class="small mute">Biểu tượng</p><div class="avgrid">${['', ...EMO].map(e => `<button class="avopt${a.e === e ? ' on' : ''}" data-e="${e}">${e || esc((pr.name.trim()[0] || '?').toUpperCase())}</button>`).join('')}</div>
    <p class="small mute">Màu ảnh</p><div class="swatches">${COL.map(c => `<button class="sw${a.c === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('')}</div>
    <p class="small mute">Khung theo cấp bậc</p><div class="frames">${FRAMES.map(([k, n, lv]) => `<button class="fr${a.f === k ? ' on' : ''}${R.lv < lv ? ' lock' : ''}" data-f="${k}" data-lv="${lv}">${A.avatar(Object.assign({}, pr, { av: Object.assign({}, a, { f: k }) }), 44)}<small>${R.lv < lv ? '🔒 Cấp ' + lv : esc(n)}</small></button>`).join('')}</div>
    <p class="small mute">🏅 Khung thành tựu <span class="frn">mở khi đạt thành tựu</span></p><div class="frames">${FR_ACH.map(([k, n, bid]) => { const own = frOwned(k), bd = (A.BADGES || []).find(x => x[0] === bid); return `<button class="fr${a.f === k ? ' on' : ''}${own ? '' : ' lock'}" data-f="${k}" data-why="${esc(bd ? `Đạt thành tựu "${bd[1]}": ${bd[2] || ''}` : '')}" title="${esc(bd ? bd[1] + ' · ' + (bd[2] || '') : n)}">${A.avatar(Object.assign({}, pr, { av: Object.assign({}, a, { f: k }) }), 44)}<small>${own ? esc(n) : '🔒 ' + esc(bd ? bd[1] : n)}</small></button>`; }).join('')}</div>
    <p class="small mute">✨ Khung bản giới hạn <span class="frn">chỉ nhận được trong dịp lễ: học ${LIMXP} XP trong ngày lễ là có</span></p><div class="frames">${FR_LIM.map(([k, n, fk]) => { const own = (A.P().frm || {})[k], live = A.festLive ? A.festLive().find(o => o.k === fk) : null, nx = !own && !live && A.festUpcoming ? A.festUpcoming().find(o => o.f[0] === fk) : null; const st = own ? `${esc(n)} ${own}` : live ? `🎁 ${A.todayXP()}/${LIMXP} XP` : nx ? `🔒 ${nx.start.slice(8, 10)}/${nx.start.slice(5, 7)}` : '🔒'; return `<button class="fr lim${a.f === k ? ' on' : ''}${own ? '' : ' lock'}" data-f="${k}" data-why="${esc(own ? '' : live ? `Đang diễn ra ${live.name}! Học thêm ${Math.max(0, LIMXP - A.todayXP())} XP hôm nay để nhận khung này.` : `Khung bản giới hạn dịp ${n}: chỉ nhận được khi học ${LIMXP} XP trong dịp${nx ? ` (lần tới từ ${nx.start.slice(8, 10)}/${nx.start.slice(5, 7)}/${nx.start.slice(0, 4)})` : ''}.`)}">${A.avatar(Object.assign({}, pr, { av: Object.assign({}, a, { f: k }) }), 44)}<small>${st}</small></button>`; }).join('')}</div>
  </details>
  <details class="ib" id="cvBox"><summary>🖼 Màu bìa thẻ chào & màu nền app</summary>
    <p class="small mute">Màu bìa thẻ chào ở trang chủ <span class="frn">Tự động = theo dịp lễ khi có</span></p><div class="covers">${COVERS.map(c => `<button class="cvo${a.cv === c[0] ? ' on' : ''}" data-cv="${c[0]}"><i style="background:${c[2] ? coverCss(c) : 'linear-gradient(135deg,var(--card),color-mix(in srgb,#2563eb 14%,var(--card)))'}">${c[2] ? '' : '✨'}</i><small>${esc(c[1])}</small></button>`).join('')}</div>
    <p class="small mute">Màu nền app <span class="frn">${BGS.length} lựa chọn, tự đổi theo chế độ sáng / tối</span></p><div class="bgs">${BGS.map(g => `<button class="bgo${a.bg === g[0] ? ' on' : ''}" data-bg="${g[0]}"><i style="background:${g[4] ? g[4] + ',' : ''}${LD(g[2], g[3])}"></i><small>${esc(g[1])}</small></button>`).join('')}</div>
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
  const avClick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.e !== undefined && x.classList.contains('avopt')) setAv({ e: x.dataset.e });
    else if (x.dataset.c) setAv({ c: x.dataset.c });
    else if (x.dataset.f) { if (x.classList.contains('lock')) return A.toast(x.dataset.why || `Khung này mở khoá ở Cấp ${x.dataset.lv}. Thu thập thêm thành tựu nhé!`); setAv({ f: x.dataset.f }); }
    else if (x.dataset.bg !== undefined) setAv({ bg: x.dataset.bg });
    else if (x.dataset.cv) setAv({ cv: x.dataset.cv });
    else return;
    const op = { av: $('#avBox').open, cv: $('#cvBox').open };
    A._noScroll = true; const y = scrollY; A.render().then(() => { const d = $('#avBox'), c = $('#cvBox'); if (d) d.open = op.av; if (c) c.open = op.cv; scrollTo(0, y); });
  };
  $('#avBox', b).onclick = avClick; $('#cvBox', b).onclick = avClick;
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
