/* 4.1.0-beta.4: hoạt động sự kiện cho mọi dịp lễ (19 dịp ở v-fest.js + sự kiện "Hè rực rỡ" ở v-quest.js).
   Người dùng yêu cầu: sự kiện không tắt được, chỉ thu gọn; có phần tương tác và các hoạt động riêng cho từng sự kiện.
   #sukien-<dịp>[-hoạt động]: trang sự kiện có đếm ngược, nhiệm vụ sự kiện (EXP), 🎁 quà mỗi ngày, trang trí (trả lời để treo
   món trang trí), 🃏 lật thẻ ghép đôi, 🔤 xếp chữ, 💌 thiệp chúc mừng (nghe, đọc to có chấm, lưu ảnh), lối vào 24 từ + đố nhanh (#lehoi-<dịp>).
   Thời gian sự kiện = dịp lễ đang diễn ra theo lịch, dịp quản trị viên bật thủ công, hoặc sự kiện theo mùa cùng tên đang diễn ra.
   Ngoài thời gian đó vẫn chơi thử được, nhưng quà, nhiệm vụ, EXP và huy hiệu chỉ tính trong thời gian sự kiện.
   Lưu theo hồ sơ: P.fe['<dịp>_<năm>'] = { g: {ngày mở quà: 1}, gw: {ngày: từ của quà}, ok: [từ trả lời đúng], m: số trò thắng, c: 1 khi đọc thiệp, r: {đã thưởng} }.
   Huy hiệu giới hạn: P.evb['fe_<dịp>_<năm>'] (chung chỗ với huy hiệu sự kiện theo mùa, nên tính vào các thành tựu "huy hiệu sự kiện").
   Lời chúc và cảnh trang trí tự biên soạn. */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;
/* 4.1.1-beta.2: người dùng yêu cầu giảm 50% EXP nhiệm vụ (25 → 12, đủ cả → 25) và thêm nhiệm vụ sự kiện để có thêm cách kiếm EXP */
const EV = { m: 12, all: 25 };
A.EV_RULE = EV;
const SUMMER = ['summer', '🏖️', 'Hè rực rỡ', null, 'balloons', '#0284c7', '#f59e0b', 'Hello summer! Học từ vựng du lịch và kỳ nghỉ nhé.', 'summer'];
const STY_SUMMER = ['fun', 'shine', ['#0c4a6e', '#0369a1', '#b45309'], 'Hello Summer!', ''];
/* cảnh trang trí [tên, hình chính] + 3 lời chúc [tiếng Anh, tiếng Việt] */
const EVX = {
  tet: ['Cây mai ngày Tết', '🌳', [["Happy Lunar New Year! Wishing you health and happiness.", 'Chúc mừng năm mới! Chúc bạn mạnh khoẻ và hạnh phúc.'], ['May the new year bring you luck and success.', 'Chúc năm mới mang đến cho bạn may mắn và thành công.'], ['Wishing your family a peaceful and prosperous new year.', 'Chúc gia đình bạn một năm mới bình an, thịnh vượng.']]],
  love: ['Hũ yêu thương', '🫙', [["Happy Valentine's Day! You make every day brighter.", 'Chúc mừng Valentine! Bạn làm mỗi ngày thêm tươi sáng.'], ['Thank you for being such a wonderful friend.', 'Cảm ơn bạn đã là một người bạn tuyệt vời.'], ['Sending you lots of love and big hugs.', 'Gửi bạn thật nhiều yêu thương và những cái ôm thật chặt.']]],
  women: ['Bó hoa 8/3', '💐', [["Happy International Women's Day! Keep shining.", 'Chúc mừng ngày Quốc tế Phụ nữ! Hãy luôn toả sáng.'], ['Thank you for your kindness and strength.', 'Cảm ơn sự tử tế và mạnh mẽ của bạn.'], ['Wishing you a day full of flowers and smiles.', 'Chúc bạn một ngày ngập tràn hoa và nụ cười.']]],
  earth: ['Khu vườn xanh', '🌍', [["Happy Earth Day! Let's protect our planet together.", 'Chúc mừng Ngày Trái Đất! Cùng nhau bảo vệ hành tinh nhé.'], ['Plant a tree and save water today.', 'Hôm nay hãy trồng một cái cây và tiết kiệm nước.'], ['Small actions can make a big difference.', 'Những việc nhỏ có thể tạo nên thay đổi lớn.']]],
  reunify: ['Bầu trời ngày hội', '🎆', [["Happy Reunification Day and International Workers' Day!", 'Chúc mừng ngày Thống nhất và Quốc tế Lao động!'], ['Enjoy a peaceful holiday with your family.', 'Chúc bạn kỳ nghỉ bình yên bên gia đình.'], ['Thank you to all the hard-working people.', 'Cảm ơn tất cả những người lao động chăm chỉ.']]],
  kids: ['Chùm bóng bay', '🎈', [["Happy Children's Day! Have lots of fun today.", 'Chúc mừng ngày Thiếu nhi! Chúc bé hôm nay thật vui.'], ['Keep smiling and never stop dreaming.', 'Hãy luôn mỉm cười và đừng bao giờ ngừng mơ ước.'], ['You are a star! Learn and play every day.', 'Con là một ngôi sao! Học và chơi mỗi ngày nhé.']]],
  moon: ['Đêm hội trăng rằm', '🌕', [['Happy Mid-Autumn Festival! Enjoy the full moon.', 'Chúc mừng Trung thu! Cùng ngắm trăng rằm nhé.'], ['Wishing you sweet mooncakes and a happy family.', 'Chúc bạn có bánh trung thu ngọt ngào và gia đình hạnh phúc.'], ['May your lantern shine bright tonight.', 'Chúc đèn lồng của bạn toả sáng đêm nay.']]],
  national: ['Bầu trời Quốc khánh', '🇻🇳', [['Happy National Day, Vietnam!', 'Chúc mừng Quốc khánh Việt Nam!'], ['Proud to be Vietnamese.', 'Tự hào là người Việt Nam.'], ['Enjoy the fireworks and the holiday with your loved ones.', 'Chúc bạn xem pháo hoa và nghỉ lễ vui bên người thân.']]],
  vnwomen: ['Bó hoa 20/10', '💐', [["Happy Vietnamese Women's Day!", 'Chúc mừng ngày Phụ nữ Việt Nam!'], ['Thank you for taking care of us every day.', 'Cảm ơn vì đã chăm sóc chúng tôi mỗi ngày.'], ['Wishing you happiness, health and beautiful flowers.', 'Chúc bạn hạnh phúc, mạnh khoẻ và thật nhiều hoa đẹp.']]],
  halloween: ['Ngôi nhà Halloween', '🏚️', [['Happy Halloween! Trick or treat?', 'Chúc mừng Halloween! Cho kẹo hay bị ghẹo?'], ['Have a spooky and sweet Halloween night.', 'Chúc bạn một đêm Halloween rùng rợn mà ngọt ngào.'], ["Don't be scared, it's just a friendly ghost!", 'Đừng sợ, chỉ là một chú ma thân thiện thôi!']]],
  teacher: ['Bó hoa tri ân', '💐', [["Happy Vietnamese Teachers' Day! Thank you for everything.", 'Chúc mừng ngày Nhà giáo Việt Nam! Cảm ơn thầy cô vì tất cả.'], ['Thank you for inspiring me to learn.', 'Cảm ơn thầy cô đã truyền cảm hứng cho em học tập.'], ['Wishing you good health and happy lessons.', 'Chúc thầy cô mạnh khoẻ và có những giờ dạy thật vui.']]],
  xmas: ['Cây thông Giáng sinh', '🎄', [['Merry Christmas and a Happy New Year!', 'Chúc mừng Giáng sinh và năm mới hạnh phúc!'], ['Wishing you a Christmas full of joy and love.', 'Chúc bạn một mùa Giáng sinh tràn ngập niềm vui và yêu thương.'], ['May your Christmas be merry and bright!', 'Chúc Giáng sinh của bạn thật vui vẻ và rực rỡ!']]],
  easter: ['Giỏ trứng Phục sinh', '🧺', [['Happy Easter! Have fun on your egg hunt.', 'Chúc mừng lễ Phục sinh! Chúc bạn săn trứng thật vui.'], ['Wishing you a happy spring full of new beginnings.', 'Chúc bạn một mùa xuân vui với nhiều khởi đầu mới.'], ['Hop into a sweet and colorful Easter!', 'Cùng nhảy vào một mùa Phục sinh ngọt ngào và đầy màu sắc!']]],
  book: ['Kệ sách của bạn', '📚', [['Happy World Book Day! Read a good story today.', 'Chúc mừng Ngày Sách! Hôm nay hãy đọc một câu chuyện hay.'], ['A book is a gift you can open again and again.', 'Sách là món quà bạn có thể mở ra hết lần này đến lần khác.'], ['Keep reading and keep dreaming.', 'Hãy tiếp tục đọc và tiếp tục mơ ước.']]],
  mother: ['Món quà tặng mẹ', '💝', [["Happy Mother's Day! I love you, Mom.", 'Chúc mừng Ngày của Mẹ! Con yêu mẹ.'], ['Thank you for your love and care, Mom.', 'Cảm ơn mẹ vì tình yêu thương và sự chăm sóc.'], ['You are the best mom in the world.', 'Mẹ là người mẹ tuyệt vời nhất thế giới.']]],
  father: ['Món quà tặng bố', '🎁', [["Happy Father's Day! You are my hero.", 'Chúc mừng Ngày của Cha! Bố là người hùng của con.'], ['Thank you for always being there for me, Dad.', 'Cảm ơn bố vì luôn ở bên con.'], ["I'm so proud to be your child.", 'Con rất tự hào là con của bố.']]],
  school: ['Ba lô năm học mới', '🎒', [['Welcome back to school! Have a great new school year.', 'Chào mừng trở lại trường! Chúc một năm học mới thật tốt.'], ['Make new friends and learn new things.', 'Hãy kết bạn mới và học những điều mới.'], ['Good luck with your studies this year!', 'Chúc bạn học tập thật tốt năm nay!']]],
  thanks: ['Bàn tiệc Tạ ơn', '🍽️', [['Happy Thanksgiving! I am thankful for you.', 'Chúc mừng lễ Tạ ơn! Mình biết ơn vì có bạn.'], ['Thank you for sharing your time with me.', 'Cảm ơn bạn đã dành thời gian cho mình.'], ['Wishing you a warm meal and a grateful heart.', 'Chúc bạn một bữa ăn ấm áp và một trái tim biết ơn.']]],
  newyear: ['Đêm giao thừa', '🎆', [['Happy New Year! Wishing you a wonderful year ahead.', 'Chúc mừng năm mới! Chúc bạn một năm tuyệt vời phía trước.'], ['New year, new goals, new English words!', 'Năm mới, mục tiêu mới, từ vựng tiếng Anh mới!'], ['Cheers to a happy and healthy new year!', 'Nâng ly chúc một năm mới vui vẻ và mạnh khoẻ!']]],
  summer: ['Chuyến đi mùa hè', '🏝️', [['Have a wonderful summer holiday!', 'Chúc bạn một kỳ nghỉ hè tuyệt vời!'], ['Enjoy the sun, the beach and new adventures.', 'Tận hưởng nắng, biển và những chuyến phiêu lưu mới nhé.'], ["Don't forget your sunscreen!", 'Đừng quên kem chống nắng nhé!']]]
};
const FFD = { serif: ["'LE Serif',Georgia,serif", 800], script: ["'LE Script',cursive", 700], fun: ["'LE Fun',BVP,system-ui,sans-serif", 800], xmas: ["'LE Xmas','LE Script',cursive", 400], spooky: ["'LE Spooky','LE Serif',serif", 800] };
const FONT = { serif: 'LE Serif', script: 'LE Script', fun: 'LE Fun', xmas: 'LE Xmas', spooky: 'LE Spooky' };

/* ---------- tiện ích ---------- */
const fest = k => (A.FESTS || []).find(f => f[0] === k) || (k === 'summer' ? SUMMER : null);
const sty = k => k === 'summer' ? STY_SUMMER : (A.festStyle ? A.festStyle(k) : STY_SUMMER);
const ink = c => (A.festInk ? A.festInk(c, '#ffffff', '#000000', 4.6) : c);
const look = k => { const s = sty(k), g = s[2].map(ink), ff = FFD[s[0]] || FFD.serif;
  return { g, ft: s[0], fx: s[1], hi: s[3], font: FONT[s[0]] || 'LE Serif', wt: ff[1], vars: `--g1:${g[0]};--g2:${g[1]};--g3:${g[2]};--fbtn:${g[1]};--ffd:${ff[0]};--ffw:${ff[1]}` }; };
A.evLook = look;
const words = k => { const w = ((window.D || {}).festw || {})[k]; if (w && w.length) return w; return (A.eventWords ? A.eventWords(k) : []).map(x => [x[0], x[1], x[2] || '✨', '']); };
A.evWords = words;
const got = k => { const P = A.P(); P.fw = P.fw || {}; return (P.fw[k] = P.fw[k] || []); };
const dB = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const vnD = s => (s ? (A.lang && A.lang() === 'en' ? +s.slice(8, 10) + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+s.slice(5, 7) - 1] : +s.slice(8, 10) + '/' + +s.slice(5, 7)) : '');
const doy = () => { const d = new Date(), s = new Date(d.getFullYear(), 0, 0); return Math.floor((d - s) / 864e5); };
const say = t => { try { A.say(t); } catch (e) { } };
const isKid = () => { try { return A.achMode ? A.achMode(A.P()) === 'kid' : false; } catch (e) { return false; } };
const scn = k => EVX[k] || ['Trang trí sự kiện', (fest(k) || [])[1] || '🎉', []];
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const blank = (ex, w) => ex ? ex.replace(new RegExp('(^|[^\\w-])(' + reEsc(w) + ')(?![\\w-])', 'i'), '$1_____') : '';

/* ---------- sự kiện đang diễn ra ---------- */
const ctxOf = k => {
  const f = fest(k); if (!f) return null;
  const t = A.dayKey(), fo = A.festNow ? A.festNow() : null, shown = !!(fo && fo.f[0] === k);
  const cal = (A.festLive ? A.festLive(t) : []).find(x => x.k === k);
  const se = (A.activeEvents ? A.activeEvents() : []).find(e => e.k === k);
  const nx = k === 'summer' ? null : (A.festNextOcc ? A.festNextOcc(k, t) : null);
  let y, start = null, end = null, src = '';
  if (cal) { y = cal.y; start = cal.start; end = cal.end; src = 'fest'; }
  else if (se) { y = se.year; start = se.a; end = se.b; src = 'season'; }
  else if (shown) { y = +t.slice(0, 4); start = t; src = 'admin'; }
  else { y = nx ? nx.y : +t.slice(0, 4); if (nx) { start = nx.start; end = nx.end; } else { const e = (A.eventNext ? A.eventNext(k) : null); if (e) { start = e.a; end = e.b; y = e.year; } } }
  /* ngày chính (đếm ngược): chỉ khi nằm trong thời gian đang tính */
  let day = nx ? nx.day : null;
  if (day && end && day > end) day = null;
  if (day && src === 'admin' && dB(t, day) > 60) day = null;
  const live = !!(cal || se || shown);
  return { k, f, y, id: k + '_' + y, start, end, day, live, src, len: start && end ? dB(start, end) + 1 : 7, today: t };
};
A.evCtx = ctxOf;
A.evHas = k => !!fest(k) && (k !== 'summer' || !!(A.eventWords && A.eventWords('summer').length));
/* sự kiện hiện trên trang chủ: dịp lễ đang hiện (lịch / quản trị viên); nếu không có thì sự kiện theo mùa đang diễn ra */
A.evHome = () => {
  const o = A.festNow ? A.festNow() : null;
  if (o) return ctxOf(o.f[0]);
  const se = (A.activeEvents ? A.activeEvents() : []).find(e => A.evHas(e.k));
  return se ? ctxOf(se.k) : null;
};
const cdText = c => {
  const t = c.today, nm = c.f[2];
  if (c.day) { const n = dB(t, c.day); if (n > 0) return `⏳ Còn ${n} ngày tới ${nm}`; if (n === 0) return `🎉 Hôm nay là ${nm}!`; }
  if (c.live && c.end) { const n = dB(t, c.end); return n > 0 ? `⏳ Sự kiện còn ${n} ngày (tới ${vnD(c.end)})` : '⏳ Hôm nay là ngày cuối của sự kiện'; }
  if (c.live) return '🎉 Sự kiện đang diễn ra';
  return c.start ? `📅 Sự kiện bắt đầu từ ${vnD(c.start)}` : '';
};
A.evCountdown = cdText;
/* đếm ngược ngắn cho nhãn thẻ trang chủ (4.1.0-beta.5) */
const cdShort = c => {
  const t = c.today;
  if (c.day) { const n = dB(t, c.day); if (n > 0) return `còn ${n} ngày`; if (n === 0) return 'hôm nay!'; }
  if (c.live && c.end) { const n = dB(t, c.end); return n > 0 ? `sự kiện còn ${n} ngày` : 'ngày cuối sự kiện'; }
  if (c.live) return 'đang diễn ra';
  return c.start ? `từ ${vnD(c.start)}` : '';
};
A.evCountShort = cdShort;

/* ---------- nhiệm vụ sự kiện ---------- */
const st = (c, P = A.P()) => {
  P.fe = P.fe || {};
  if (!P.fe[c.id]) { P.fe[c.id] = {}; const ks = Object.keys(P.fe); if (ks.length > 30) ks.slice(0, ks.length - 30).forEach(x => delete P.fe[x]); }
  const s = P.fe[c.id]; s.g = s.g || {}; s.gw = s.gw || {}; s.ok = s.ok || []; s.m = s.m || 0; s.c = s.c || 0; s.r = s.r || {}; s.sd = s.sd || {}; return s;
};
const giftNeed = c => (c.src === 'admin' ? 3 : Math.max(1, Math.min(3, c.len - 1)));
const wordNeed = c => Math.min(12, Math.max(4, Math.ceil(words(c.k).length / 2)));
const decoNeed = c => Math.max(wordNeed(c) + 1, Math.min(24, words(c.k).length));
const dayNeed = c => (c.src === 'admin' ? 4 : Math.max(1, Math.min(4, c.len)));
const missions = (c, P = A.P()) => {
  const s = st(c, P), gN = giftNeed(c), wN = wordNeed(c);
  return [['g', '🎁', `Mở quà ${gN} ngày khác nhau`, Object.keys(s.g).length, gN, 'gift'],
    ['w', '📚', `Trả lời đúng ${wN} từ khác nhau của dịp`, s.ok.length, wN, 'deco'],
    ['m', '🎮', 'Thắng 2 trò chơi sự kiện (lật thẻ, xếp chữ)', s.m, 2, 'mem'],
    ['c', '💌', 'Làm thiệp và đọc to lời chúc', s.c, 1, 'card'],
    /* 4.1.1-beta.2: 3 nhiệm vụ thêm */
    ['d', '🎄', `Trang trí đủ cảnh: trả lời đúng ${decoNeed(c)} từ của dịp`, s.ok.length, decoNeed(c), 'deco'],
    ['m5', '🏆', 'Thắng 5 trò chơi sự kiện', s.m, 5, 'abc'],
    ['sd', '📅', `Học ${dayNeed(c)} ngày khác nhau trong dịp lễ (bài nào cũng được)`, Object.keys(s.sd).length, dayNeed(c), '']]
    .map(([id, ic, tx, v, need, go]) => ({ id, ic, tx, v: Math.min(v, need), need, go, ok: v >= need || !!s.r[id] }));
};
A.evMissions = missions;
let busy = false;
const evCheck = c => {
  if (!c || !c.live || busy) return; busy = true;
  try {
    const P = A.P(), s = st(c, P), L = missions(c, P); let gave = 0, fin = null, badge = false;
    L.forEach(m => { if (m.v >= m.need && !s.r[m.id]) { s.r[m.id] = 1; gave += A.expGive ? A.expGive(EV.m, P) : 0; fin = m; } });
    if (L.every(m => s.r[m.id]) && !s.r.all) { s.r.all = 1; gave += A.expGive ? A.expGive(EV.all, P) : 0; P.evb = P.evb || {}; P.evb['fe_' + c.id] = Date.now(); badge = true; }
    if (!gave && !badge) return;
    A.save();
    if (badge) { setTimeout(() => A.toast(`🏅 Huy hiệu sự kiện ${c.f[2]} ${c.y}! Xong cả ${L.length} nhiệm vụ: +${EV.m + EV.all} EXP`), 600); try { A.confetti && A.confetti(document.body); } catch (e) { } }
    else if (fin) setTimeout(() => A.toast(`🎯 Xong nhiệm vụ sự kiện: ${fin.tx} · +${EV.m} EXP`), 600);
    A.checkBadges && A.checkBadges();
  } catch (e) { console.warn(e); } finally { busy = false; }
};
A.evCheck = k => evCheck(ctxOf(k));
/* trả lời đúng một từ của dịp (gọi từ đố nhanh ở #lehoi và các hoạt động ở đây) */
const hit = (k, i) => { const c = ctxOf(k); if (!c || !c.live) return null; const s = st(c); if (!s.ok.includes(i)) s.ok.push(i); return c; };
A.evHit = (k, i) => { const c = hit(k, i); if (c) { A.save(); evCheck(c); } };
const learn = (k, i) => { const G = got(k); if (G.includes(i)) return false; G.push(i); return true; };
const giftIdx = c => {
  const s = st(c), t = c.today; if (s.gw[t] != null && words(c.k)[s.gw[t]]) return s.gw[t];
  const W = words(c.k), G = got(c.k), all = W.map((w, i) => i), cand = all.filter(i => !G.includes(i)), pool = cand.length ? cand : all;
  const i = pool[(doy() * 7 + c.k.length * 3) % pool.length]; s.gw[t] = i;
  Object.keys(s.gw).sort().slice(0, -10).forEach(d => delete s.gw[d]); return i;
};
const giftOpen = c => !!(c && c.live && st(c).g[c.today]);
A.evGiftOpen = giftOpen;
/* huy hiệu: tên và hình cho P.evb (sự kiện theo mùa "ev_…" ở v-quest.js, sự kiện dịp lễ "fe_…" ở đây) */
A.evBadgeInfo = id => { const p = String(id).split('_'), k = p[1], y = p[2]; if (p[0] === 'fe') { const f = fest(k); return { ic: f ? f[1] : '🎉', n: f ? f[2] : k, y }; } return null; };

/* ---------- phần gắn vào thẻ sự kiện trên trang chủ (v-fest.js) ---------- */
A.evCardBits = c => {
  if (!c) return { cd: '', acts: '', pill: '', prog: '', bar: '', short: '' };
  const L = missions(c), n = L.filter(m => m.ok).length, gOpen = giftOpen(c), sc = scn(c.k), k = esc(c.k);
  const cd = cdText(c);
  const pill = c.live ? `<span class="fpill"><span>🎯 ${n}/${L.length}</span>${gOpen ? '' : '<span class="fgift" title="Quà hôm nay chưa mở">🎁<i></i></span>'}</span>` : '<span class="fpill"><span>🎮 Chơi thử</span></span>';
  const acts = `<div class="fact" role="group" aria-label="Hoạt động sự kiện">
    <button type="button" class="factb" data-evgift="${k}"><span aria-hidden="true">🎁</span>Mở quà${c.live && !gOpen ? '<i class="fdot" aria-label="chưa mở"></i>' : ''}</button>
    <a class="factb" href="#sukien-${k}-deco"><span aria-hidden="true">${sc[1]}</span>Trang trí</a>
    <a class="factb" href="#sukien-${k}-mem"><span aria-hidden="true">🃏</span>Lật thẻ</a>
    <a class="factb" href="#sukien-${k}-abc"><span aria-hidden="true">🔤</span>Xếp chữ</a>
    <a class="factb" href="#sukien-${k}-card"><span aria-hidden="true">💌</span>Thiệp</a></div>`;
  const prog = c.live ? `🎯 Nhiệm vụ sự kiện ${n}/${L.length} · +${EV.m} EXP mỗi nhiệm vụ` : `🎮 Chưa tới ngày sự kiện: chơi thử được, nhiệm vụ tính khi sự kiện bắt đầu`;
  const bar = c.live ? `<div class="fpr"><span class="fprt">🎯 Nhiệm vụ ${n}/${L.length}</span><span class="fbar" aria-hidden="true"><i style="width:${Math.round(100 * n / L.length)}%"></i></span><a class="fgo2" href="#sukien-${k}">Vào sự kiện ›</a></div>`
    : `<div class="fpr"><span class="fprt">🎮 Chơi thử${c.start ? ` · nhiệm vụ tính từ ${vnD(c.start)}` : ''}</span><a class="fgo2" href="#sukien-${k}">Vào ›</a></div>`;
  return { cd: cd ? `<span class="fcd">${esc(cd)}</span>` : '', acts, pill, prog: `<span class="fprog">${esc(prog)}</span>`, bar, short: cdShort(c), n: c.live ? n : null, z: L.length, live: !!c.live, gift: c.live && !gOpen };
};
/* số nhiệm vụ sự kiện đã xong (cho thanh chọn ở trang Nhiệm vụ & EXP) */
A.evMissionsInfo = () => { const c = A.evHome(); if (!c || !c.live) return null; const L = missions(c); return { c, n: L.filter(m => m.ok).length, z: L.length }; };
/* 4.1.1-beta.2: ngày có học (có XP) trong dịp lễ, cho nhiệm vụ "Học N ngày trong dịp" */
const oXP = A.addXP;
A.addXP = function (n) { const r = oXP.apply(this, arguments); try { if (+n > 0) { const c = A.evHome && A.evHome(); if (c && c.live) { const s = st(c); if (!s.sd[c.today]) { s.sd[c.today] = 1; evCheck(c); } } } } catch (e) { } return r; };

/* ---------- 🎁 quà mỗi ngày ---------- */
A.evGift = (k, after) => {
  const c = ctxOf(k); if (!c) return;
  if (!c.live) { A.toast('🎁 Quà chỉ có trong thời gian sự kiện. Bạn vẫn chơi thử được các hoạt động khác.'); return; }
  const W = words(k); if (!W.length) return;
  const L = look(k), s = st(c), t = c.today, i = giftIdx(c), w = W[i], opened = !!s.g[t];
  const card = (res) => `<div class="skgw"><span class="skge" aria-hidden="true">${w[2]}</span><b lang="en">${esc(w[0])}</b><small>${esc(w[1])}</small>
      ${w[3] ? `<p class="skgx"><span lang="en">${esc(w[3])}</span>${A.spk(w[3], '', 'Nghe câu ví dụ')}</p>` : ''}
      ${res === true ? '<p class="skgr ok">🎉 Đúng rồi! +2 XP</p>' : res === false ? '<p class="skgr">Chưa đúng, từ trong hộp quà là từ này. Nghe và nhớ nhé!</p>' : '<p class="skgr">Bạn đã mở quà hôm nay. Mai quay lại mở quà mới nhé! 🎁</p>'}</div>`;
  const opts = A.shuffle([i, ...A.pick(W.map((x, j) => j).filter(j => j !== i && W[j][0] !== w[0]), 2)]);
  const ask = `<p class="skgp">Trong hộp quà là từ tiếng Anh có nghĩa <b>“${esc(w[1])}”</b>${isKid() ? ` ${w[2]}` : ''}. Đó là từ nào?</p>
    ${w[3] ? `<p class="skgx mute" lang="en">${esc(blank(w[3], w[0]))}</p>` : ''}
    <div class="dopts">${opts.map(j => `<button class="opt" data-j="${j}" lang="en">${esc(W[j][0])}</button>`).join('')}</div>`;
  let changed = false;
  A.modal(`<div class="skgm" style="${L.vars}"><div class="skgb${opened ? ' open' : ''}" aria-hidden="true"><span class="skgl">🎁</span><span class="skgs">✨</span></div>
    <h2>${opened ? 'Quà hôm nay của bạn' : `🎁 Quà hôm nay · ${esc(c.f[2])}`}</h2><div class="skgz">${opened ? card(null) : ask}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-close>Đóng</button></div></div>`, (box, close) => {
    if (opened) setTimeout(() => say(w[0]), 250);
    const dz = $('.dopts', box);
    if (dz) dz.onclick = e => {
      const x = e.target.closest('[data-j]'); if (!x || dz._lk) return; dz._lk = 1;
      const ok = +x.dataset.j === i; x.classList.add(ok ? 'ok' : 'bad'); $$(`[data-j="${i}"]`, dz).forEach(y => y.classList.add('ok'));
      s.g[t] = 1; changed = true;
      if (ok) { hit(k, i); if (learn(k, i)) A.count('newword'); A.addXP(2, 'Quà sự kiện'); } else { A.miss && A.miss(w[0], w[1], 'event'); }
      A.save(); say(w[0]);
      setTimeout(() => { const gb = $('.skgb', box); gb && gb.classList.add('open'); const z = $('.skgz', box); if (z) z.innerHTML = card(ok); if (ok && A.confetti) A.confetti(box); evCheck(c); }, 650);
    };
    const m = $('#modal'); const oc = m.onclick;
    m.onclick = e => { const r = oc && oc(e); if (changed && m.hidden) { changed = false; after ? after() : refresh(); } return r; };
  });
};
/* vẽ lại trang hiện tại, giữ chỗ cuộn */
const refresh = () => { const y = scrollY; A._noScroll = true; Promise.resolve(A.render()).then(() => scrollTo(0, y)).catch(() => { }); };

/* ---------- trang sự kiện ----------
   4.1.0-beta.6: thứ tự gọn: đầu trang (có nút 🏠 Trang chủ) → nhiệm vụ sự kiện → 6 hoạt động → khu chơi → từ của ngày → nút Về trang chủ */
const mCard = (c, opts = {}) => {
  const L = missions(c), n = L.filter(m => m.ok).length, s = st(c), all = !!s.r.all, lk = look(c.k);
  const sub = !c.live ? `Chưa tới thời gian sự kiện${c.start ? ` (bắt đầu ${vnD(c.start)})` : ''}: nhiệm vụ và EXP tính khi sự kiện bắt đầu`
    : all ? `Xong cả ${L.length}! Đã nhận huy hiệu giới hạn ${c.f[2]} ${c.y}` : `Mỗi nhiệm vụ +${EV.m} EXP · xong cả ${L.length} thêm +${EV.all} EXP và huy hiệu giới hạn ${c.f[2]} ${c.y}`;
  return `<section class="nvwk skmw${all ? ' won' : ''}${c.live ? '' : ' off'}" style="${lk.vars}"><div class="nvwh"><span class="qxr sm" style="--p:${Math.round(100 * n / L.length)}"><b>${n}/${L.length}</b></span><span><b>${opts.title || '🎯 Nhiệm vụ sự kiện'}</b><small>${esc(sub)}</small></span></div>
    <div class="nvwl">${L.map(m => { const pc = m.ok ? 100 : Math.round(100 * m.v / m.need);
      const tg = !m.go ? 'a href="#hoc"' : opts.link ? `a href="#sukien-${esc(c.k)}-${m.go}"` : `button type="button" data-go="${m.go}"`, te = tg.startsWith('a') ? 'a' : 'button';
      return `<${tg} class="nvwi${m.ok ? ' ok' : ''}"><span class="nvwe" aria-hidden="true">${m.ok ? '✓' : m.ic}</span><span class="nvwt"><b>${esc(m.tx)}</b><span class="apb"><i style="width:${pc}%"></i></span></span><span class="nvwn">${m.ok ? `+${EV.m} EXP ✓` : `${m.v}/${m.need}`}</span></${te}>`; }).join('')}</div></section>`;
};
/* thẻ nhiệm vụ sự kiện cho trang Nhiệm vụ & EXP */
A.evMissionsCard = () => { const c = A.evHome(); if (!c || !c.live) return ''; return mCard(c, { link: 1, title: `${c.f[1]} Nhiệm vụ sự kiện ${esc(c.f[2])}` }); };

/* trang trí: 24 ô quanh hình chính; ô sáng = từ đã thuộc; chạm ô trống để trả lời và treo thêm */
const pos = (i, n) => { const inner = Math.min(8, Math.round(n / 3)), ring = i < inner ? 0 : 1, j = ring ? i - inner : i, cnt = ring ? n - inner : inner, r = ring ? 42 : 25;
  const a = (j / cnt) * 2 * Math.PI - Math.PI / 2 + (ring ? Math.PI / cnt : 0); return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
const sceneHTML = c => {
  const W = words(c.k), G = got(c.k), sc = scn(c.k), n = W.length;
  return `<section class="sks" id="skdeco" style="${look(c.k).vars}"><div class="skst"><b>${sc[1]} ${esc(sc[0])}</b><small><b class="sksn">${G.length}/${n}</b> món đã treo. Chạm ô trống để trả lời và treo thêm, chạm món đã treo để nghe lại.</small></div>
    <div class="sksc" role="group" aria-label="${esc(sc[0])}"><span class="sksb" aria-hidden="true">${sc[1]}</span>${W.map((w, i) => { const [x, y] = pos(i, n), on = G.includes(i);
      return `<button type="button" class="sko${on ? ' on' : ''}" data-i="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" aria-label="${on ? esc(w[0]) : 'Ô trống số ' + (i + 1)}">${on ? w[2] : ''}</button>`; }).join('')}</div>
    <div class="sksq" aria-live="polite"></div></section>`;
};
const bindScene = (c, root) => {
  const box = $('.sksc', root), q = $('.sksq', root), W = words(c.k); if (!box) return;
  box.onclick = e => {
    const b = e.target.closest('.sko'); if (!b) return; const i = +b.dataset.i, w = W[i];
    $$('.sko.sel', box).forEach(x => x.classList.remove('sel')); b.classList.add('sel');
    if (b.classList.contains('on')) { say(w[0]); q.innerHTML = `<div class="sksw"><span aria-hidden="true">${w[2]}</span><b lang="en">${esc(w[0])}</b><small>${esc(w[1])}</small>${w[3] ? `<p lang="en">${esc(w[3])} ${A.spk(w[3], '', 'Nghe câu ví dụ')}</p>` : ''}</div>`; return; }
    const opts = A.shuffle([i, ...A.pick(W.map((x, j) => j).filter(j => j !== i && W[j][0] !== w[0]), 2)]);
    q.innerHTML = `<div class="panel sksk"><p>Treo món trang trí: chọn từ tiếng Anh có nghĩa <b>“${esc(w[1])}”</b>${isKid() ? ' ' + w[2] : ''}</p><div class="dopts">${opts.map(j => `<button class="opt" data-j="${j}" lang="en">${esc(W[j][0])}</button>`).join('')}</div></div>`;
    q.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const dz = $('.dopts', q);
    dz.onclick = ev => {
      const x = ev.target.closest('[data-j]'); if (!x || dz._lk) return; dz._lk = 1; const ok = +x.dataset.j === i;
      x.classList.add(ok ? 'ok' : 'bad'); $$(`[data-j="${i}"]`, dz).forEach(y => y.classList.add('ok')); say(w[0]);
      if (ok) {
        hit(c.k, i); if (learn(c.k, i)) A.count('newword'); A.addXP(1, 'Trang trí sự kiện'); A.save();
        b.classList.add('on', 'pop'); b.textContent = w[2]; b.setAttribute('aria-label', w[0]);
        const sn = $('.sksn', root); if (sn) sn.textContent = `${got(c.k).length}/${W.length}`; const dt = document.querySelector('.skab[data-act="deco"] small'); if (dt) dt.textContent = `${got(c.k).length}/${W.length} món`;
        setTimeout(() => { q.innerHTML = `<p class="sksok">🎉 Đã treo <b lang="en">${esc(w[0])}</b> ${w[2]}! Chạm ô trống khác để treo tiếp.</p>`; evCheck(c); updMissions(c); }, 700);
      } else { A.miss && A.miss(w[0], w[1], 'event'); setTimeout(() => { q.innerHTML = `<p class="mute">Chưa đúng: “${esc(w[1])}” là <b lang="en">${esc(w[0])}</b>. Chạm lại ô này để thử lần nữa.</p>`; }, 1300); }
    };
  };
};

/* 🃏 lật thẻ ghép đôi: 6 cặp (hình + từ tiếng Anh ↔ nghĩa tiếng Việt) */
const memory = (c, z) => {
  const W = words(c.k), G = got(c.k), pool = A.shuffle(W.map((w, i) => i)).sort((a, b) => G.includes(a) - G.includes(b)).slice(0, Math.min(6, W.length));
  const cards = A.shuffle(pool.flatMap(i => [{ i, t: 'en' }, { i, t: 'vn' }]));
  let open = [], moves = 0, lock = false; const done = new Set();
  z.innerHTML = `<div class="panel skmm" style="${look(c.k).vars}"><div class="skmh"><b>🃏 Lật thẻ ghép đôi</b><span class="mute small">Lật 2 thẻ cùng nghĩa: từ tiếng Anh và nghĩa tiếng Việt</span><b class="skmn">0 lượt</b></div>
    <div class="skmg">${cards.map((x, j) => `<button type="button" class="skmc" data-j="${j}" aria-label="Thẻ ${j + 1}"><span class="skmf" aria-hidden="true">${c.f[1]}</span><span class="skmb">${x.t === 'en' ? `<em aria-hidden="true">${W[x.i][2]}</em><b lang="en">${esc(W[x.i][0])}</b>` : `<b>${esc(W[x.i][1])}</b>`}</span></button>`).join('')}</div></div>`;
  const g = $('.skmg', z);
  g.onclick = e => {
    const b = e.target.closest('.skmc'); if (!b || lock || b.classList.contains('up')) return;
    const x = cards[+b.dataset.j]; b.classList.add('up'); b.setAttribute('aria-label', x.t === 'en' ? W[x.i][0] : W[x.i][1]); open.push(b);
    if (x.t === 'en') say(W[x.i][0]);
    if (open.length < 2) return;
    moves++; $('.skmn', z).textContent = moves + ' lượt';
    const [p, q] = open, a = cards[+p.dataset.j], bb = cards[+q.dataset.j]; open = [];
    if (a.i === bb.i) { p.classList.add('ok'); q.classList.add('ok'); done.add(a.i); hit(c.k, a.i); say(W[a.i][0]); if (done.size === pool.length) setTimeout(finish, 700); }
    else { lock = true; setTimeout(() => { p.classList.remove('up'); q.classList.remove('up'); p.setAttribute('aria-label', 'Thẻ'); q.setAttribute('aria-label', 'Thẻ'); lock = false; }, 950); }
  };
  const finish = () => {
    const best = pool.length, stars = moves <= best + 2 ? 3 : moves <= best + 6 ? 2 : 1, xp = 2 + stars;
    A.addXP(xp, 'Trò chơi sự kiện'); A.count('game'); win(c);
    z.innerHTML = `<div class="panel skres"><div class="big">${'⭐'.repeat(stars)}</div><p>Ghép xong ${pool.length} cặp trong <b>${moves}</b> lượt · +${xp} XP${c.live ? ' · tính 1 trò thắng cho nhiệm vụ sự kiện' : ''}</p><div class="row" style="justify-content:center"><button class="btn" data-act="mem">🔁 Chơi lại</button><button class="btn soft" data-act="abc">🔤 Xếp chữ</button></div></div>`;
    if (A.confetti) A.confetti(z);
  };
};
const win = c => { if (c && c.live) { st(c).m++; A.save(); evCheck(c); updMissions(c); } else A.save(); };

/* 🔤 xếp chữ: 5 từ, xem hình + nghĩa, nghe, chạm chữ cái theo đúng thứ tự */
const scramble = (c, z) => {
  const W = words(c.k), G = got(c.k);
  const okW = W.map((w, i) => i).filter(i => /^[A-Za-z][A-Za-z' -]*$/.test(W[i][0]) && W[i][0].replace(/[^A-Za-z]/g, '').length >= 3 && W[i][0].replace(/[^A-Za-z]/g, '').length <= 12);
  const pool = A.shuffle(okW).sort((a, b) => G.includes(a) - G.includes(b)).slice(0, Math.min(5, okW.length));
  let qi = 0, right = 0;
  const next = () => {
    if (qi >= pool.length) return finish();
    const i = pool[qi], w = W[i], tgt = w[0], need = [...tgt].filter(ch => /[A-Za-z]/.test(ch));
    let tiles = need.map((ch, j) => ({ ch, j })); for (let t = 0; t < 6; t++) { tiles = A.shuffle(tiles); if (tiles.map(x => x.ch).join('') !== need.join('')) break; }
    let ans = [], hints = 0, lockA = false;
    const draw = () => {
      let p = 0; const slot = ch => /[A-Za-z]/.test(ch) ? (() => { const k = p++, a = ans[k]; return `<button type="button" class="skus${a != null ? ' on' : ''}" data-p="${k}" aria-label="${a != null ? 'Bỏ chữ ' + tiles[a].ch : 'Ô trống'}">${a != null ? esc(tiles[a].ch) : ''}</button>`; })() : `<span class="skug">${esc(ch)}</span>`;
      const parts = tgt.split(' ').filter(Boolean), lw = Math.max(...parts.map(x => x.length)), slots = parts.map(x => `<span class="skuv">${[...x].map(slot).join('')}</span>`).join('');
      z.innerHTML = `<div class="panel sku"><div class="prog-top"><span>🔤 Xếp chữ ${qi + 1}/${pool.length}</span>${A.bar(qi, pool.length)}<b class="lqok">✓ ${right}</b></div>
        <div class="skuq"><span class="skue" aria-hidden="true">${w[2]}</span><b>${esc(w[1])}</b><button class="btn soft sm" data-say="${esc(tgt)}">${A.ic('speaker')} Nghe</button></div>
        <div class="skuw${lw >= 11 ? ' xl' : lw >= 9 ? ' l' : ''}" lang="en">${slots}</div>
        <div class="skut">${tiles.map((x, j) => `<button type="button" class="skul${ans.includes(j) ? ' used' : ''}" data-t="${j}"${ans.includes(j) ? ' disabled' : ''}>${esc(x.ch)}</button>`).join('')}</div>
        <div class="row" style="justify-content:center"><button class="btn ghost sm" data-u="hint">💡 Gợi ý</button><button class="btn ghost sm" data-u="clr">↺ Xếp lại</button><button class="btn ghost sm" data-u="skip">Bỏ qua ›</button></div></div>`;
    };
    const check = () => {
      if (ans.length < need.length) return;
      const s = ans.map(a => tiles[a].ch).join('');
      if (s.toLowerCase() === need.join('').toLowerCase()) {
        lockA = true; right++; hit(c.k, i); if (!hints && learn(c.k, i)) A.count('newword'); A.save(); say(tgt);
        $$('.skus', z).forEach(x => x.classList.add('ok')); setTimeout(() => { qi++; next(); }, 1000);
      } else { lockA = true; $('.skuw', z).classList.add('bad'); A.miss && A.miss(tgt, w[1], 'event'); setTimeout(() => { ans = []; lockA = false; draw(); }, 800); }
    };
    z.onclick = e => {
      if (lockA) return;
      const t = e.target.closest('[data-t]'), sl = e.target.closest('[data-p]'), u = e.target.closest('[data-u]');
      if (t) { const j = +t.dataset.t; if (!ans.includes(j)) { ans.push(j); draw(); check(); } }
      else if (sl) { const p = +sl.dataset.p; if (ans[p] != null) { ans.splice(p, 1); draw(); } }
      else if (u) {
        if (u.dataset.u === 'clr') { ans = []; draw(); }
        else if (u.dataset.u === 'skip') { A.miss && A.miss(tgt, w[1], 'event'); qi++; next(); }
        else { /* gợi ý: giữ phần đầu đúng rồi thêm chữ kế tiếp */
          hints++; let k = 0; while (k < ans.length && tiles[ans[k]].ch.toLowerCase() === need[k].toLowerCase()) k++; ans = ans.slice(0, k);
          const j = tiles.findIndex((x, jj) => !ans.includes(jj) && x.ch.toLowerCase() === need[k].toLowerCase()); if (j >= 0) ans.push(j); draw(); check(); }
      }
    };
    draw(); setTimeout(() => say(tgt), 300);
  };
  const finish = () => {
    z.onclick = null; const xp = right * 2, won = right >= Math.ceil(pool.length * 0.6);
    if (xp) A.addXP(xp, 'Trò chơi sự kiện'); A.count('game'); if (won) win(c); else A.save();
    z.innerHTML = `<div class="panel skres"><div class="big">${right}/${pool.length}</div><p>${won ? '🎉 Giỏi lắm!' : '💪 Thử lại để thắng nhé (cần đúng từ 3 từ).'} ${xp ? `+${xp} XP` : ''}${won && c.live ? ' · tính 1 trò thắng cho nhiệm vụ sự kiện' : ''}</p><div class="row" style="justify-content:center"><button class="btn" data-act="abc">🔁 Chơi lại</button><button class="btn soft" data-act="mem">🃏 Lật thẻ</button></div></div>`;
    if (won && A.confetti) A.confetti(z);
  };
  if (!pool.length) { z.innerHTML = '<p class="mute">Dịp này chưa có từ phù hợp để xếp chữ.</p>'; return; }
  next();
};

/* 💌 thiệp chúc mừng: chọn lời chúc, gửi tới ai, hình dán; nghe, đọc to có chấm, lưu ảnh, chép lời chúc */
const cardMaker = (c, z) => {
  const sc = scn(c.k), G = sc[2].length ? sc[2] : [[sty(c.k)[3] + '!', c.f[7] || '']], L = look(c.k), W = words(c.k);
  const me = ((A.prof && A.prof()) || {}).name || '';
  const stick = [...new Set([c.f[1], sc[1], ...W.map(w => w[2])])].filter(Boolean).slice(0, 12);
  const S = { g: 0, to: '', from: me, st: stick.slice(0, 3) };
  const prev = () => `<div class="skcp" style="${L.vars}"><span class="skcd" aria-hidden="true">${S.st.map((e, j) => `<i style="--j:${j}">${e}</i>`).join('')}</span>
      ${S.to ? `<small>To: ${esc(S.to)}</small>` : ''}<b lang="en" class="skcl">${esc(G[S.g][0])}</b><em>${esc(G[S.g][1])}</em>${S.from ? `<small class="skcfr">From: ${esc(S.from)}</small>` : ''}</div>`;
  z.innerHTML = `<div class="panel skc"><div class="skmh"><b>💌 Thiệp chúc mừng ${esc(c.f[2])}</b><span class="mute small">Chọn lời chúc, đọc to để luyện nói, rồi lưu ảnh gửi người thân</span></div>
    <div class="skcg"><div class="skcf">
      <p class="skcq">1. Chọn lời chúc</p><div class="skcms">${G.map((g, j) => `<button type="button" class="skcm${j === S.g ? ' on' : ''}" data-g="${j}"><b lang="en">${esc(g[0])}</b><small>${esc(g[1])}</small></button>`).join('')}</div>
      <p class="skcq">2. Gửi tới ai?</p><div class="skcn"><label>Gửi tới<input id="skTo" maxlength="24" placeholder="Mom, Dad, cô Lan…" autocomplete="off"></label><label>Từ<input id="skFrom" maxlength="24" value="${esc(me)}" autocomplete="off"></label></div>
      <p class="skcq">3. Hình dán (chọn tối đa 4)</p><div class="skcs">${stick.map(e => `<button type="button" class="skcx${S.st.includes(e) ? ' on' : ''}" data-e="${e}" aria-pressed="${S.st.includes(e)}">${e}</button>`).join('')}</div>
    </div><div class="skcv">${prev()}</div></div>
    <div class="row skca"><button class="btn soft" data-c="say">${A.ic('speaker')} Nghe lời chúc</button><button class="btn" data-c="rec">🎤 Đọc to và chấm</button><button class="btn ghost" data-c="png">💾 Lưu ảnh thiệp</button><button class="btn ghost" data-c="copy">📋 Chép lời chúc</button></div>
    <div class="skcr" aria-live="polite"></div></div>`;
  const upd = () => { $('.skcv', z).innerHTML = prev(); };
  $('#skTo', z).oninput = e => { S.to = e.target.value.trim(); upd(); };
  $('#skFrom', z).oninput = e => { S.from = e.target.value.trim(); upd(); };
  z.onclick = async e => {
    const g = e.target.closest('[data-g]'), x = e.target.closest('[data-e]'), a = e.target.closest('[data-c]');
    if (g) { S.g = +g.dataset.g; $$('.skcm', z).forEach(b => b.classList.toggle('on', +b.dataset.g === S.g)); upd(); }
    else if (x) { const em = x.dataset.e, on = S.st.includes(em); if (on) S.st = S.st.filter(y => y !== em); else { if (S.st.length >= 4) S.st.shift(); S.st.push(em); } $$('.skcx', z).forEach(b => { const o = S.st.includes(b.dataset.e); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); upd(); }
    else if (a) {
      const txt = G[S.g][0], k = a.dataset.c;
      if (k === 'say') say(txt);
      else if (k === 'rec') {
        await A.sayCheck($('.skcr', z), txt, pct => {
          if (pct >= 60) { if (c.live) { st(c).c = 1; A.save(); evCheck(c); updMissions(c); } $('.skcr', z).insertAdjacentHTML('beforeend', `<p class="skok">🎉 Đọc tốt lắm!${c.live ? ' Nhiệm vụ "Làm thiệp và đọc to lời chúc" đã xong.' : ''}</p>`); }
          else $('.skcr', z).insertAdjacentHTML('beforeend', '<p class="mute">Nghe lại mẫu rồi đọc chậm, rõ từng từ nhé (cần từ 60%).</p>');
        });
      }
      else if (k === 'png') savePng(c, S, G[S.g], L);
      else if (k === 'copy') { const t = `${S.to ? 'To ' + S.to + ',\n' : ''}${txt}\n(${G[S.g][1]})${S.from ? '\n— ' + S.from : ''}`; try { await navigator.clipboard.writeText(t); A.toast('📋 Đã chép lời chúc'); } catch (er) { A.toast('Máy này không cho chép tự động, hãy chọn chữ và chép tay'); } }
    }
  };
};
let DLS = null; setTimeout(async () => { try { if (window.claude && window.claude.use) DLS = await window.claude.use('downloads'); } catch (e) { DLS = null; } }, 700);
const savePng = async (c, S, g, L) => {
  try {
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    try { await Promise.all([document.fonts.load(`${L.wt} 80px "${L.font}"`), document.fonts.load('700 40px BVP')]); } catch (e) { }
    const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, L.g[0]); bg.addColorStop(0.55, L.g[1]); bg.addColorStop(1, L.g[2]); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const glow = x.createRadialGradient(W * 0.82, 0, 10, W * 0.82, 0, W * 0.7); glow.addColorStop(0, 'rgba(255,236,170,.35)'); glow.addColorStop(1, 'rgba(255,236,170,0)'); x.fillStyle = glow; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 6; x.beginPath(); x.roundRect ? x.roundRect(40, 40, W - 80, H - 80, 48) : x.rect(40, 40, W - 80, H - 80); x.stroke();
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.08})`; x.beginPath(); x.arc((i * 211 + 90) % (W - 120) + 60, (i * 137 + 140) % (H - 200) + 80, 3 + (i % 3) * 2, 0, 6.29); x.fill(); }
    const EF = s => `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    x.fillStyle = '#fff'; x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = EF(170); x.fillText(S.st[0] || c.f[1], W / 2, 250);
    S.st.slice(1).forEach((e, j) => { x.font = EF(96); x.fillText(e, [190, 890, 200, 880][j] || 540, [210, 230, 1110, 1100][j] || 1150); });
    x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 14;
    if (S.to) { x.font = `700 46px BVP, system-ui, sans-serif`; x.fillText('To: ' + S.to, W / 2, 430); }
    const wrap = (t, font, maxW, lh, y0) => { x.font = font; const ws = t.split(' '), lines = []; let l = ''; ws.forEach(w => { const tt = l ? l + ' ' + w : w; if (x.measureText(tt).width > maxW && l) { lines.push(l); l = w; } else l = tt; }); if (l) lines.push(l); lines.forEach((ln, j) => x.fillText(ln, W / 2, y0 + j * lh)); return y0 + lines.length * lh; };
    let y = wrap(g[0], `${L.wt} ${g[0].length > 40 ? 78 : 92}px "${L.font}", Georgia, serif`, W - 200, g[0].length > 40 ? 96 : 110, 560);
    x.shadowBlur = 8; y = wrap(g[1], `500 40px BVP, system-ui, sans-serif`, W - 220, 54, y + 40);
    if (S.from) { x.font = `700 44px BVP, system-ui, sans-serif`; x.fillText('From: ' + S.from, W / 2, Math.max(y + 80, 1010)); }
    x.shadowBlur = 0; x.font = `500 28px BVP, system-ui, sans-serif`; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(`${c.f[2]} · Lingo Engo`, W / 2, H - 92);
    const name = `thiep-${c.k}-${A.dayKey()}.png`, blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
    if (DLS) { try { await DLS.save({ filename: name, data: new Uint8Array(await blob.arrayBuffer()) }); A.toast('✓ Đã lưu ảnh thiệp'); return; } catch (e) { if (e && e.code === 'declined') return A.toast('Bạn đã huỷ lưu ảnh'); } }
    try { const fl = new File([blob], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [fl] }) && /Android|iPhone|iPad/.test(navigator.userAgent)) { await navigator.share({ files: [fl], title: 'Thiệp ' + c.f[2] }); return; } } catch (e) { }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000); A.toast('✓ Đã tải ảnh thiệp');
  } catch (e) { A.toast('Không lưu được ảnh trên máy này'); }
};

/* cập nhật thẻ nhiệm vụ trên trang sự kiện mà không vẽ lại cả trang (đang chơi dở không bị mất) */
let curView = null;
const updMissions = c => { try { const v = curView; if (!v || !v.isConnected) return; const old = $('.skmw', v); if (old) { old.outerHTML = mCard(c); bindMissions(c, v); } const sb = $('.skhs', v); if (sb) sb.innerHTML = statusLine(c); } catch (e) { } };
const statusLine = c => { if (!c.live) return '🎮 Chưa tới thời gian sự kiện: chơi thử được, quà và nhiệm vụ tính khi sự kiện bắt đầu'; const L = missions(c), n = L.filter(m => m.ok).length; return `Đang diễn ra · nhiệm vụ ${n}/${L.length} · ${giftOpen(c) ? 'đã mở quà hôm nay ✓' : 'quà hôm nay chưa mở 🎁'}`; };
const bindMissions = (c, v) => { $$('.skmw [data-go]', v).forEach(b => b.onclick = () => run(c, v, b.dataset.go)); };
const run = (c, v, act) => {
  const z = $('#skz', v);
  if (act === 'gift') return A.evGift(c.k, () => { updMissions(ctxOf(c.k)); const gb = $('.skab[data-act="gift"] small', v); if (gb) gb.textContent = 'Đã mở ✓'; });
  if (act === 'quiz' || act === 'words') return A.go('lehoi-' + c.k);
  if (!z) return;
  z.onclick = null;
  if (act === 'deco') { z.innerHTML = sceneHTML(c); bindScene(c, z); }
  else if (act === 'mem') memory(c, z); else if (act === 'abc') scramble(c, z); else if (act === 'card') cardMaker(c, z); else return;
  $$('.skab', v).forEach(x => { const on = x.dataset.act === act; x.classList.toggle('on', on); if (on) x.setAttribute('aria-pressed', 'true'); else x.removeAttribute('aria-pressed'); });
  const r = z.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * 0.55) setTimeout(() => z.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
};

A.route('sukien', async (view, args) => {
  await A.need('festw');
  let k = args[0];
  if (!k || !A.evHas(k) || !words(k).length) {
    const h = A.evHome();
    const rows = (A.FESTS || []).map(f => ({ f, o: A.festNextOcc ? A.festNextOcc(f[0]) : null, on: !!(h && h.k === f[0]) })).sort((a, b) => (b.on - a.on) || (a.o ? a.o.start : '9').localeCompare(b.o ? b.o.start : '9'));
    const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['event', 'Sự kiện']], title: '🎉 Hoạt động sự kiện', sub: 'Mỗi dịp lễ có quà mỗi ngày, trang trí, lật thẻ, xếp chữ và thiệp chúc mừng. Nhiệm vụ và EXP tính khi sự kiện đang diễn ra.' });
    b.innerHTML = `<div class="lhg">${rows.map(({ f, o, on }) => { const L = look(f[0]);
      return `<a class="lht${on ? ' on' : ''}" href="#sukien-${f[0]}" style="--lb:linear-gradient(135deg,${L.g[0]},${L.g[1]} 55%,${L.g[2]})">${on ? '<span class="lhon">Đang diễn ra</span>' : ''}<span class="lhe" aria-hidden="true">${f[1]}</span><b>${esc(f[2])}</b><small>${o ? (on ? `đến ${vnD(o.end)}` : `từ ${vnD(o.start)}`) : ''}</small></a>`; }).join('')}</div>`;
    return;
  }
  const c = ctxOf(k), L = look(k), W = words(k), f = c.f, sc = scn(k), act = args[1];
  A.remember && A.remember('sukien-' + k, 'Sự kiện ' + f[2]);
  evCheck(c);
  const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['event', 'Sự kiện']], title: `${f[1]} Sự kiện ${f[2]}`, sub: c.live ? 'Chơi để học từ của dịp; nhiệm vụ sự kiện cho EXP và huy hiệu giới hạn.' : 'Chưa tới ngày sự kiện: chơi thử được; quà, nhiệm vụ và EXP tính khi sự kiện bắt đầu.' });
  curView = view;
  const tw = Array.from({ length: 10 }, (_, i) => `<i class="tk" style="left:${(i * 37 + 5) % 96}%;top:${(i * 53 + 7) % 88}%;animation-delay:${((i * 0.43) % 3).toFixed(2)}s"></i>`).join('');
  const lh = c.k !== 'summer' && ((window.D || {}).festw || {})[k];
  const tiles = [['gift', '🎁', 'Quà hôm nay', !c.live ? 'Khi có sự kiện' : giftOpen(c) ? 'Đã mở ✓' : 'Chưa mở'],
    ['deco', sc[1], 'Trang trí', `${got(k).length}/${W.length} món`],
    ['mem', '🃏', 'Lật thẻ', '6 cặp từ'],
    ['abc', '🔤', 'Xếp chữ', '5 từ'],
    ['card', '💌', 'Làm thiệp', 'Đọc to, lưu ảnh'],
    ...(lh ? [['quiz', '🎯', 'Đố nhanh', '10 câu']] : [])];
  const msg = A.festMsg ? A.festMsg(k) : '';
  let wd = A.festWordsToday ? A.festWordsToday(k, 6) : []; if (!wd.length) wd = W.slice(0, 6);
  b.innerHTML = `<section class="skh" style="${L.vars}"><div class="skhx" aria-hidden="true">${tw}</div><a class="skhh" href="#home">🏠 Trang chủ</a>
      <div class="skht"><small><span>${esc(f[2])}</span>${c.start ? ` · ${vnD(c.start)}${c.end ? ' – ' + vnD(c.end) : ''}` : ''}</small><b class="skhi" lang="en">${esc(L.hi)}</b>
      ${msg ? `<span class="skhm">${esc(msg)}</span>` : ''}<span class="skcd2">${esc(cdText(c))}</span><span class="skhs">${esc(statusLine(c))}</span></div><span class="skhe" aria-hidden="true">${sc[1]}</span></section>
    ${mCard(c)}
    <div class="ska" role="group" aria-label="Hoạt động sự kiện">${tiles.map(([a, e, t, s]) => `<button type="button" class="skab${a === 'deco' ? ' on' : ''}" data-act="${a}"${a === 'deco' ? ' aria-pressed="true"' : ''}><span class="skai" aria-hidden="true">${e}</span><b>${esc(t)}</b><small>${esc(s)}</small></button>`).join('')}</div>
    <div id="skz" class="skz">${sceneHTML(c)}</div>
    ${wd.length ? `<div class="skwd" role="group" aria-label="Từ của ngày (bấm để nghe)">${wd.map(w => `<button type="button" class="skwc" data-say="${esc(w[0])}"><span lang="en">${w[2] ? w[2] + ' ' : ''}${esc(w[0])}</span><small>${esc(w[1])}</small></button>`).join('')}</div>` : ''}
    <p class="small mute skft">${lh ? `<a href="#lehoi-${esc(k)}">📚 Xem đủ ${W.length} từ của dịp này</a> · ` : ''}<a href="#event">🎊 Sự kiện khác</a> · Nhiệm vụ sự kiện: mỗi nhiệm vụ +${EV.m} EXP, xong cả 7 thêm +${EV.all} EXP và huy hiệu giới hạn (tính vào thành tựu huy hiệu sự kiện).</p>
    <div class="skhome"><a class="btn" href="#home">🏠 Về trang chủ</a></div>`;
  bindMissions(c, view); bindScene(c, $('#skz', b));
  b.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (t) run(c, view, t.dataset.act); });
  if (act) setTimeout(() => run(c, view, act === 'gift' ? 'gift' : act), 120);
});

/* đố nhanh ở #lehoi-<dịp>: trả lời đúng cũng tính cho nhiệm vụ sự kiện; thêm lối vào trang sự kiện */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, v = $('#view');
    if (n === 'lehoi' && v && !$('.skin', v)) { const a = $('.lhact', v), k = ((A.current || {}).args || [])[0] || (location.hash.split('-')[1] || ''); if (a && k && A.evHas(k)) a.insertAdjacentHTML('afterbegin', `<a class="btn skin" href="#sukien-${esc(k)}">🎉 Hoạt động sự kiện</a>`); }
  } catch (e) { }
  return r;
};
})();
