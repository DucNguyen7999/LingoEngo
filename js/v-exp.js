/* 4.1.0-beta.3: EXP và trang Nhiệm vụ.
   EXP = kinh nghiệm để lên sao và lên hạng (cùng với thành tựu, xem A.rankOf ở v-acct.js). Có 2 cách kiếm EXP:
   1) Học thật: 1 EXP cho mỗi phút học thật. Đồng hồ chặt ở v-more.js: chỉ đếm khi đang ở trang học, app mở trước mặt,
      có thao tác trong 60 giây gần nhất hoặc app đang đọc; treo app, ẩn app không tính; tối đa 6 giờ mỗi ngày.
   2) Nhiệm vụ: Nhiệm vụ hôm nay (v-quest.js) +10 EXP mỗi nhiệm vụ, xong cả 3 thêm +20 EXP;
      Nhiệm vụ tuần (ở đây, làm mới mỗi thứ Hai) +40 EXP mỗi nhiệm vụ, xong cả 3 thêm +60 EXP.
   XP (điểm bài tập) giữ nguyên cho mục tiêu ngày, chuỗi ngày và thành tựu XP.
   Lưu trong hồ sơ: P.mins {ngày: phút học thật}, P.exq {ngày: EXP thưởng}, P.exq0 (EXP bù cho nhiệm vụ đã xong trước bản này),
   P.wq {thứ Hai đầu tuần: {id nhiệm vụ: 1, all: 1}}. */
(function () {
'use strict';
const A = window.App, { esc, $ } = A;
/* 4.1.1-beta.2: người dùng yêu cầu giảm 50% EXP nhiệm vụ (ngày 10 → 5, ngày hoàn hảo 20 → 10, tuần 40 → 20, đủ tuần 60 → 30)
   và cho chơi trò chơi cũng được EXP: +2 EXP mỗi lượt chơi xong, tối đa +10 EXP mỗi ngày (P.exg {ngày: EXP trò chơi}) để không thành cách cày.
   EXP đã nhận trước đây giữ nguyên. */
/* 4.2.1-beta.2: người dùng yêu cầu thêm nhiệm vụ tuần, thêm nhiệm vụ tháng và thêm EXP cho hai loại này:
   tuần 5 nhiệm vụ (2 cố định + 3 đổi theo tuần) +30 EXP mỗi nhiệm vụ, đủ 5 thêm +60 EXP;
   tháng 6 nhiệm vụ (5 cố định + 1 đổi theo tháng) +60 EXP mỗi nhiệm vụ, đủ 6 thêm +150 EXP, khung ảnh của tháng và huy hiệu tháng (bản giới hạn).
   P.wqn / P.mqn = số tuần / tháng đã xong đủ (đếm dồn, vì P.wq chỉ giữ 8 tuần, P.mq giữ 13 tháng). */
const EXP = { q: 5, pf: 10, w: 30, wall: 60, m: 60, mall: 150, g: 2, gmax: 10 };
A.EXP_RULE = EXP;
const sumV = o => Object.values(o || {}).reduce((n, x) => n + (+x || 0), 0);
const wkStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const wkDays = d => { const s = wkStart(d); return Array.from({ length: 7 }, (_, i) => { const x = new Date(s); x.setDate(s.getDate() + i); return A.dayKey(x); }); };
const wkKey = d => A.dayKey(wkStart(d));
/* 4.2.1-beta.12: "học bù" — ngày đã lỡ được bù bằng một ngày học gấp đôi mục tiêu (P.mk[ngày lỡ] = ngày bù); chỉ tính cho nhiệm vụ "Học N ngày" tuần / tháng, không đổi chuỗi ngày */
const studied = (P, k) => (P.days || {})[k] > 0 || !!(P.mk || {})[k];
A.studiedDay = studied;
A.mkInfo = (P = A.P()) => { const t = A.dayKey(), goal = +A.S().goal || 50, tx = (P.days || {})[t] || 0, used = Object.values(P.mk || {}).filter(v => v === t).length; return { need: goal * 2, tx, used, ok: tx >= goal * 2 && !used }; };
A.canMakeUp = (k, P = A.P()) => { const t = A.dayKey(); return k < t && k.slice(0, 7) === t.slice(0, 7) && !((P.days || {})[k] > 0) && !(P.mk || {})[k] && k >= (P.created || A.prof().created || '0'); };
A.makeUp = (k, P = A.P()) => { if (!A.canMakeUp(k, P) || !A.mkInfo(P).ok) return false; P.mk = P.mk || {}; P.mk[k] = A.dayKey(); A.save(); try { weekCheck(); } catch (e) { } return true; };
const isKid = P => { try { return A.achMode ? A.achMode(P) === 'kid' : !!(A.isKid && A.isKid(P)); } catch (e) { return false; } };
const fmtMin = m => { m = Math.floor(m + 1e-6); return m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ' ' + (m % 60) + ' phút' : ''}`; };
A.fmtStudy = fmtMin;

/* ---------- EXP ---------- */
A.expGive = (n, P = A.P()) => { if (!P || !(n > 0)) return 0; P.exq = P.exq || {}; const k = A.dayKey(); P.exq[k] = (P.exq[k] || 0) + n; return n; };
A.expOf = (P = A.P()) => {
  P = P || {}; const M = P.mins || {}, Q = P.exq || {}, k = A.dayKey(), wk = wkDays();
  const time = Math.floor(sumV(M) + 1e-6), mis = sumV(Q) + (+P.exq0 || 0);
  const dayE = d => Math.floor((M[d] || 0) + 1e-6) + (Q[d] || 0);
  return { total: time + mis, time, mis, today: dayE(k), todayMin: M[k] || 0, todayMis: Q[k] || 0, week: wk.reduce((n, d) => n + dayE(d), 0), weekMin: wk.reduce((n, d) => n + (M[d] || 0), 0), dayE };
};
/* bù EXP cho nhiệm vụ đã xong trước bản này: số nhiệm vụ ngày × 10 + số ngày hoàn hảo × 20 (chạy một lần cho mỗi hồ sơ, gọi từ A.rankMigrate) */
/* chơi xong một lượt trò chơi (mọi nơi gọi A.count('game' | 'kplay' | 'kpuzzle')) */
const GAMEK = new Set(['game', 'kplay', 'kpuzzle']);
const oCnt = A.count;
A.count = function (k) { const r = oCnt.apply(this, arguments); try { if (GAMEK.has(k)) { const P = A.P(), d = A.dayKey(); P.exg = P.exg || {}; const have = P.exg[d] || 0, add = Math.min(EXP.g, EXP.gmax - have); if (add > 0) { P.exg[d] = have + add; A.expGive(add, P); Object.keys(P.exg).sort().slice(0, -30).forEach(x => delete P.exg[x]); } } } catch (e) { } return r; };
A.expBackfill = P => { if (!P || P.exq0 != null) return; P.exq0 = (P.qtot || 0) * EXP.q + Object.keys(P.pf || {}).length * EXP.pf; };

/* ---------- nhiệm vụ tuần: 2 nhiệm vụ cố định + 3 nhiệm vụ đổi theo tuần (4.2.1-beta.2) ---------- */
const cdSum = (P, days, f) => days.reduce((n, d) => { const c = (P.cd || {})[d]; return n + (c ? f(c) : 0); }, 0);
const lesIn = (P, days) => { const s = new Set(days); return Object.values(P.done || {}).filter(d => d && typeof d === 'object' && s.has(d.at)).length; };
const newIn = (P, days) => days.reduce((n, d) => n + ((P.cnt || {})['new:' + d] || 0), 0);
const pfIn = (P, days) => days.filter(d => (P.pf || {})[d]).length;
const gmIn = (P, D) => cdSum(P, D, c => (c.game || 0) + (c.kplay || 0) + (c.kpuzzle || 0));
const POOL = {
  adult: [['srs', '🔁', 'Ôn 60 thẻ đến hạn', 60, '#review', (P, D) => cdSum(P, D, c => c.srs || 0)],
    ['les', '📚', 'Làm xong 8 bài học / bài tập', 8, '#hoc', lesIn],
    ['spk', '🗣', 'Luyện nói 6 lần (micro, đóng vai hoặc nói với AI)', 6, '#aitalk', (P, D) => cdSum(P, D, c => (c.speak || 0) + (c.aitalk || 0) + (c.roleplay || 0))],
    ['nw', '📘', 'Học 40 từ mới', 40, '#newwords', newIn],
    ['pf', '🌟', 'Có 3 ngày hoàn hảo (xong cả 3 nhiệm vụ ngày)', 3, '#nhiemvu', pfIn],
    ['gm', '🎮', 'Chơi 10 lượt trò chơi', 10, '#games', gmIn]],
  kid: [['kp', '🎪', 'Chơi 15 lượt ở Khu vui chơi', 15, '#kplay', gmIn],
    ['fun', '📖', 'Đọc truyện hoặc hát 4 lần', 4, '#kstory', (P, D) => cdSum(P, D, c => (c.kstory || 0) + (c.ksong || 0))],
    ['spk', '🗣', 'Nói tiếng Anh 3 lần (bạn AI hoặc ghi âm nói theo)', 3, '#aitalk', (P, D) => cdSum(P, D, c => (c.aitalk || 0) + (c.krec || 0) + (c.speak || 0))],
    ['tr', '✏️', 'Tập tô 10 chữ hoặc số', 10, '#ktrace', (P, D) => cdSum(P, D, c => c.ktrace || 0)],
    ['pf', '🌟', 'Có 2 ngày hoàn hảo (xong cả 3 nhiệm vụ ngày)', 2, '#nhiemvu', pfIn],
    ['pet', '🐾', 'Cho thú cưng ăn 7 lần', 7, '#kpet', (P, D) => cdSum(P, D, c => c.kpetfeed || 0)]]
};
const mk = (L, P, D, got) => L.map(([id, ic, tx, need, href, f]) => { let v = 0; try { v = f(P, D) || 0; } catch (e) { } return { id, ic, tx, need, href, v, ok: v >= need || !!got[id], got: !!got[id] }; });
/* 3 nhiệm vụ đổi theo tuần lấy từ 6 nhiệm vụ: tuần i lấy i, i+1, i+3 (6 bộ khác nhau, lặp lại sau 6 tuần) */
const weekList = (P = A.P(), d = new Date()) => {
  const kid = isKid(P), D = wkDays(d), wk = wkKey(d), i = Math.floor(wkStart(d).getTime() / 6048e5) % 6, pool = POOL[kid ? 'kid' : 'adult'];
  const L = [['days', '📅', `Học ${kid ? 4 : 5} ngày trong tuần`, kid ? 4 : 5, '#home', (P, D) => D.filter(k => studied(P, k)).length],
    ['min', '⏱', `Học thật ${kid ? 60 : 90} phút trong tuần`, kid ? 60 : 90, '#hoc', (P, D) => Math.floor(D.reduce((n, k) => n + ((P.mins || {})[k] || 0), 0) + 1e-6)],
    pool[i], pool[(i + 1) % 6], pool[(i + 3) % 6]];
  const got = ((P.wq || {})[wk]) || {};
  return { wk, kid, D, list: mk(L, P, D, got), all: !!got.all };
};
/* ---------- nhiệm vụ tháng: 5 nhiệm vụ cố định + 1 nhiệm vụ đổi theo tháng ---------- */
const moKey = (d = new Date()) => A.dayKey(d).slice(0, 7);
const moDays = (d = new Date()) => { const y = d.getFullYear(), m = d.getMonth(), n = new Date(y, m + 1, 0).getDate(); return Array.from({ length: n }, (_, i) => A.dayKey(new Date(y, m, i + 1, 12))); };
const wkAllIn = (P, k) => Object.keys(P.wq || {}).filter(w => w.slice(0, 7) === k && P.wq[w] && P.wq[w].all).length;
const MROT = {
  adult: [['nw', '📘', 'Học 150 từ mới', 150, '#newwords', newIn], ['srs', '🔁', 'Ôn 300 thẻ đến hạn', 300, '#review', (P, D) => cdSum(P, D, c => c.srs || 0)],
    ['spk', '🗣', 'Luyện nói 25 lần (micro, đóng vai hoặc nói với AI)', 25, '#aitalk', (P, D) => cdSum(P, D, c => (c.speak || 0) + (c.aitalk || 0) + (c.roleplay || 0))]],
  kid: [['fun', '📖', 'Đọc truyện hoặc hát 15 lần', 15, '#kstory', (P, D) => cdSum(P, D, c => (c.kstory || 0) + (c.ksong || 0))],
    ['spk', '🗣', 'Nói tiếng Anh 12 lần (bạn AI hoặc ghi âm nói theo)', 12, '#aitalk', (P, D) => cdSum(P, D, c => (c.aitalk || 0) + (c.krec || 0) + (c.speak || 0))],
    ['tr', '✏️', 'Tập tô 40 chữ hoặc số', 40, '#ktrace', (P, D) => cdSum(P, D, c => c.ktrace || 0)]]
};
const monthList = (P = A.P(), d = new Date()) => {
  const kid = isKid(P), D = moDays(d), k = moKey(d), r = MROT[kid ? 'kid' : 'adult'][(d.getFullYear() * 12 + d.getMonth()) % 3];
  const L = kid ? [['days', '📅', 'Học 15 ngày trong tháng', 15, '#home', (P, D) => D.filter(x => studied(P, x)).length],
    ['min', '⏱', 'Học thật 300 phút (5 giờ) trong tháng', 300, '#hoc', (P, D) => Math.floor(D.reduce((n, x) => n + ((P.mins || {})[x] || 0), 0) + 1e-6)],
    ['pf', '🌟', 'Có 8 ngày hoàn hảo', 8, '#nhiemvu', pfIn], ['kp', '🎪', 'Chơi 50 lượt ở Khu vui chơi', 50, '#kplay', gmIn],
    ['wk', '🏆', 'Xong đủ nhiệm vụ tuần 2 lần', 2, '#nhiemvu', P => wkAllIn(P, k)], r]
    : [['days', '📅', 'Học 20 ngày trong tháng', 20, '#home', (P, D) => D.filter(x => studied(P, x)).length],
    ['min', '⏱', 'Học thật 600 phút (10 giờ) trong tháng', 600, '#hoc', (P, D) => Math.floor(D.reduce((n, x) => n + ((P.mins || {})[x] || 0), 0) + 1e-6)],
    ['pf', '🌟', 'Có 10 ngày hoàn hảo', 10, '#nhiemvu', pfIn], ['les', '📚', 'Làm xong 30 bài học / bài tập', 30, '#hoc', lesIn],
    ['wk', '🏆', 'Xong đủ nhiệm vụ tuần 3 lần', 3, '#nhiemvu', P => wkAllIn(P, k)], r];
  const got = ((P.mq || {})[k]) || {};
  return { mk: k, mo: d.getMonth() + 1, kid, D, list: mk(L, P, D, got), all: !!got.all };
};
const leftWeek = () => { const e = wkStart(); e.setDate(e.getDate() + 7); e.setHours(0, 0, 0, 0); const h = Math.max(0, Math.round((e - new Date()) / 36e5)); return h >= 48 ? `${Math.floor(h / 24)} ngày` : `${h} giờ`; };
const leftMonth = () => { const n = new Date(), e = new Date(n.getFullYear(), n.getMonth() + 1, 1), h = Math.max(0, Math.round((e - n) / 36e5)); return h >= 48 ? `${Math.floor(h / 24)} ngày` : `${h} giờ`; };
/* đếm dồn số tuần / tháng đã xong đủ (một lần cho hồ sơ cũ: đếm từ những tuần còn lưu) */
const cntFix = P => { if (P.wqn == null) P.wqn = Object.values(P.wq || {}).filter(g => g && g.all).length; if (P.mqn == null) P.mqn = Object.values(P.mq || {}).filter(g => g && g.all).length; };
const allRun = (o, keys) => keys.every(k => o && o[k] && o[k].all);
let wBusy = false;
const weekCheck = () => {
  if (wBusy) return; wBusy = true;
  try {
    const P = A.P(); if (!P || !(P.flags || {}).rk3) return;
    cntFix(P);
    const W = weekList(P), n = W.list.length; P.wq = P.wq || {}; const g = P.wq[W.wk] = P.wq[W.wk] || {}; let fin = null, gave = 0, wAll = false;
    W.list.forEach(m => { if (m.v >= m.need && !g[m.id]) { g[m.id] = 1; gave += A.expGive(EXP.w, P); fin = m; } });
    if (W.list.every(m => g[m.id]) && !g.all) { g.all = 1; wAll = true; P.wqn = (P.wqn || 0) + 1; gave += A.expGive(EXP.wall, P); }
    /* giữ 8 tuần gần nhất */
    Object.keys(P.wq).sort().slice(0, -8).forEach(k => delete P.wq[k]);
    /* tháng */
    const M = monthList(P); P.mq = P.mq || {}; const h = P.mq[M.mk] = P.mq[M.mk] || {}; let mfin = null, mgave = 0, mAll = false;
    M.list.forEach(m => { if (m.v >= m.need && !h[m.id]) { h[m.id] = 1; mgave += A.expGive(EXP.m, P); mfin = m; } });
    if (M.list.every(m => h[m.id]) && !h.all) { h.all = 1; mAll = true; P.mqn = (P.mqn || 0) + 1; mgave += A.expGive(EXP.mall, P); }
    Object.keys(P.mq).sort().slice(0, -13).forEach(k => delete P.mq[k]);
    if (!gave && !mgave) return;
    A.save();
    let t = 300;
    const later = f => { setTimeout(f, t); t += 2600; };
    if (wAll) later(() => { A.toast(`🏆 Xong cả ${n} nhiệm vụ tuần: +${gave} EXP`); try { A.confetti && A.confetti(document.body); } catch (e) { } });
    else if (fin) later(() => A.toast(`📅 Xong nhiệm vụ tuần: ${fin.tx} · +${EXP.w} EXP`));
    if (mAll) later(() => { A.toast(`🗓 Xong cả ${M.list.length} nhiệm vụ tháng ${M.mo}: +${mgave} EXP`); try { A.confetti && A.confetti(document.body); } catch (e) { } });
    else if (mfin) later(() => A.toast(`🗓 Xong nhiệm vụ tháng: ${mfin.tx} · +${EXP.m} EXP`));
    /* khung + huy hiệu bản giới hạn (v-acct.js): tháng trọn vẹn, 4 tuần liền, 3 tháng liền */
    if (A.limGrant) {
      if (mAll) later(() => A.limGrant('mon', P, M.mk));
      const wks = [0, 1, 2, 3].map(i => { const x = new Date(); x.setDate(x.getDate() - 7 * i); return wkKey(x); });
      if (wAll && allRun(P.wq, wks)) later(() => A.limGrant('wk4', P));
      const mos = [0, 1, 2].map(i => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() - i); return moKey(x); });
      if (mAll && allRun(P.mq, mos)) later(() => A.limGrant('moon3', P));
    }
  } catch (e) { console.warn(e); } finally { wBusy = false; }
};
A.weekCheck = weekCheck;
A.weekMissions = weekList;
A.monthMissions = monthList;
A.leftWeek = leftWeek; A.leftMonth = leftMonth; A.wkDaysOf = wkDays;
/* kiểm tra nhiệm vụ tuần mỗi khi kiểm tra thành tựu (sau mỗi lần học) và mỗi nhịp đồng hồ học */
const oCB = A.checkBadges;
A.checkBadges = function () { try { weekCheck(); } catch (e) { } return oCB.apply(this, arguments); };
A.studyTick = () => { try { weekCheck(); A.rankCheck && A.rankCheck(); } catch (e) { } };

/* ---------- trang Nhiệm vụ & EXP ---------- */
const missCard = (W, mon) => {
  const n = W.list.filter(m => m.ok).length, z = W.list.length, ew = mon ? EXP.m : EXP.w, ea = mon ? EXP.mall : EXP.wall;
  const fr = mon && A.limMonth ? A.limMonth(W.mo) : null;
  const gift = fr ? `<span class="nvgift"${W.all ? '' : ` title="Khung bản giới hạn của tháng ${W.mo}"`}>${fr.prev}<small>${W.all ? `Đã nhận khung "${esc(fr.n)}" và huy hiệu tháng ${W.mo}` : `🎁 Xong cả ${z}: khung "${esc(fr.n)}" + huy hiệu tháng ${W.mo} (chỉ có trong tháng này)`}</small></span>` : '';
  return `<section class="nvwk${mon ? ' nvmo' : ''}${W.all ? ' won' : ''}"><div class="nvwh"><span class="qxr sm" style="--p:${Math.round(100 * n / z)}"><b>${n}/${z}</b></span><span><b>${mon ? `🗓 Nhiệm vụ tháng ${W.mo}` : '📅 Nhiệm vụ tuần'}</b><small>${W.all ? `Xong cả ${z}! Đã nhận thêm +${ea} EXP` : `Mỗi nhiệm vụ +${ew} EXP · xong cả ${z} thêm +${ea} EXP · còn ${mon ? leftMonth() : leftWeek()}`}</small></span></div>
    ${gift}<div class="nvwl">${W.list.map(m => { const vv = Math.min(m.v, m.need), pc = m.ok ? 100 : Math.round(100 * vv / m.need);
      return `<a class="nvwi${m.ok ? ' ok' : ''}" href="${m.href}"><span class="nvwe" aria-hidden="true">${m.ok ? '✓' : m.ic}</span><span class="nvwt"><b>${esc(m.tx)}</b><span class="apb"><i style="width:${pc}%"></i></span></span><span class="nvwn">${m.ok ? `+${ew} EXP ✓` : `${vv.toLocaleString('vi')}/${m.need.toLocaleString('vi')}`}</span></a>`; }).join('')}</div></section>`;
};
const weekCard = W => missCard(W, false);
/* 4.2.1-beta.4: tab "Hiếm": 10 thử thách cày cuốc 3 bậc (khung + huy hiệu ở bậc III), huy hiệu Kỹ năng, khung Công sức. Không tính vào hạng. */
const rareCard = () => {
  const C = A.rareChains ? A.rareChains() : [], S = A.rareSkills ? A.rareSkills() : [], E = A.rareEffort ? A.rareEffort() : [], X = A.RARE_EXP || [80, 160, 300];
  const tn = C.reduce((n, c) => n + c.got, 0), nx = E.find(f => !f.got);
  const rows = C.map(c => { const t = c.got, need = c.T[Math.min(t, 2)], base = t ? c.T[t - 1] : 0, done = t >= 3, pc = done ? 100 : Math.max(0, Math.min(100, Math.round(100 * (c.v - base) / Math.max(1, need - base))));
    return `<a class="nvwi nvrr${done ? ' ok' : ''}" href="#${c.go}"><span class="nvwe" aria-hidden="true">${done ? '✓' : c.ic}</span><span class="nvwt"><b>${esc(c.n)} <span class="nvpip">${[0, 1, 2].map(i => `<i class="${i < t ? 'on' : ''}">${'I'.repeat(i + 1)}</i>`).join('')}</span></b><small>${done ? `Đã nhận khung và huy hiệu "${esc(c.n)}"` : `<span>Bậc ${'I'.repeat(t + 1)}</span>: ${need.toLocaleString('vi')} <span>${esc(c.unit)}</span> · +${X[t]} EXP${t === 2 ? ' <span>+ khung hiếm</span>' : ''}`}</small><span class="apb"><i style="width:${pc}%"></i></span></span><span class="nvwn">${done ? '✓' : `${Math.min(c.v, need).toLocaleString('vi')}/${need.toLocaleString('vi')}`}</span></a>`; }).join('');
  const sk = S.map(x => `<div class="lbc${x.got ? ' on' : ''}"><span class="lbi" aria-hidden="true">${x.got ? x.ic : '🔒'}</span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></div>`).join('');
  return `<section class="nvwk nvrare"><div class="nvwh"><span class="qxr sm" style="--p:${Math.round(100 * tn / 30)}"><b>${tn}/30</b></span><span><b>⛰ Thử thách hiếm</b><small>Cày là đạt, không phụ thuộc hạng. Mỗi bậc +${X[0]} / +${X[1]} / +${X[2]} EXP, bậc III tặng khung và huy hiệu hiếm</small></span></div>
    <div class="nvwl">${rows}</div></section>
    <section class="nvwk nvrare"><div class="nvwh"><span><b>🎖 Huy hiệu Kỹ năng</b><small>Làm được trong một ngày · ${S.filter(x => x.got).length}/${S.length}</small></span></div><div class="lbg nvsk">${sk}</div></section>
    ${nx ? `<p class="small mute nvnx">⚒️ Khung Công sức kế tiếp: <b>${esc(nx.n)}</b> khi đạt ${nx.need.toLocaleString('vi')} EXP (đang có ${nx.e.toLocaleString('vi')}). Xem ở Hồ sơ người học › Bộ sưu tập khung.</p>` : ''}`;
};
const histCard = (P, X) => {
  const days = []; const d = new Date(); d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) { days.push(A.dayKey(d)); d.setDate(d.getDate() + 1); }
  const rows = days.map(k => [k, Math.floor(((P.mins || {})[k] || 0) + 1e-6), (P.exq || {})[k] || 0]), mx = Math.max(30, ...rows.map(r => r[1] + r[2]));
  const DN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return `<section class="nvhist"><div class="nvwh"><span><b>📈 EXP 7 ngày gần đây</b><small>Xanh: học thật (1 phút = 1 EXP) · Vàng: nhiệm vụ</small></span></div><div class="nvbars">${rows.map(([k, t, q]) => `<div title="${k.slice(8)}/${k.slice(5, 7)}: ${t} EXP học thật + ${q} EXP nhiệm vụ"><span class="nvbc"><i class="nvq" style="height:${Math.round(100 * q / mx)}%"></i><i class="nvt" style="height:${Math.round(100 * t / mx)}%"></i></span><b>${t + q || ''}</b><small>${DN[new Date(k + 'T12:00:00').getDay()]}</small></div>`).join('')}</div></section>`;
};
A.route('nhiemvu', async view => {
  A.checkBadges();
  const P = A.P(), X = A.expOf(P), R = A.rankOf ? A.rankOf(P) : null, kid = isKid(P), W = weekList(P), M = monthList(P);
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '🎯 Nhiệm vụ & EXP', sub: `EXP dùng để lên sao và lên hạng, cùng với thành tựu. ${kid ? 'Bé' : 'Bạn'} kiếm EXP bằng cách học thật và làm nhiệm vụ.` });
  const top = `<section class="nvexp${R ? ' rkm-' + R.mat : ''}"><div class="nvx1"><small>Tổng EXP</small><b>${X.total.toLocaleString('vi')}</b><small><span>${fmtMin(X.time)} đã học = ${X.time.toLocaleString('vi')} EXP</span> · <span>nhiệm vụ = ${X.mis.toLocaleString('vi')} EXP</span></small></div>
    <div class="nvx2 nvx2g"><span>⏱ Hôm nay đã học<b>${fmtMin(X.todayMin)}</b><em>+${Math.floor(X.todayMin + 1e-6)} EXP</em></span><span>🎯 Nhiệm vụ<b>+${X.todayMis} EXP</b><i>hôm nay</i></span><span>📅 Tuần này<b>+${X.week.toLocaleString('vi')} EXP</b><i>học + nhiệm vụ</i></span></div>
    ${R ? `<div class="nvx3"><a href="#badges" class="nvrk">${A.rankChip(R)}</a>${A.rankBars(R)}<small>${A.rankNext(R)}</small></div>` : ''}</section>`;
  const how = `<details class="ib nvhow"><summary>Cách tính EXP</summary><ul>
    <li>⏱ <b>Học thật: 1 phút = 1 EXP.</b> Chỉ tính khi ${kid ? 'bé' : 'bạn'} đang ở bài học, app đang mở trước mặt và có thao tác (chạm, gõ, cuộn) trong 1 phút gần nhất, hoặc app đang đọc cho ${kid ? 'bé' : 'bạn'} nghe. Để treo app, ẩn app, chuyển sang app khác, đứng ở trang chủ, menu hay cài đặt: không tính. Tối đa 6 giờ mỗi ngày.</li>
    <li>🎯 <b>Nhiệm vụ hôm nay:</b> +${EXP.q} EXP mỗi nhiệm vụ, xong cả 3 thưởng thêm +${EXP.pf} EXP (cùng +20 XP ngày hoàn hảo).</li>
    <li>📅 <b>Nhiệm vụ tuần:</b> +${EXP.w} EXP mỗi nhiệm vụ, xong cả ${W.list.length} thưởng thêm +${EXP.wall} EXP. Làm mới mỗi thứ Hai.</li>
    <li>🗓 <b>Nhiệm vụ tháng:</b> +${EXP.m} EXP mỗi nhiệm vụ, xong cả ${M.list.length} thưởng thêm +${EXP.mall} EXP, khung ảnh bản giới hạn của tháng và huy hiệu tháng. Làm mới ngày 1 mỗi tháng.</li>
    <li>🎮 <b>Trò chơi:</b> +${EXP.g} EXP mỗi lượt chơi xong, tối đa +${EXP.gmax} EXP mỗi ngày.</li>
    <li>⛰ <b>Thử thách hiếm:</b> 10 thử thách cày lâu dài, mỗi thử thách 3 bậc: +${(A.RARE_EXP || [80])[0]}, +${(A.RARE_EXP || [0, 160])[1]}, +${(A.RARE_EXP || [0, 0, 300])[2]} EXP; bậc III tặng khung và huy hiệu hiếm. Không phụ thuộc hạng.</li>
    <li>🎉 <b>Nhiệm vụ sự kiện</b> (khi có dịp lễ hoặc sự kiện theo mùa): +${A.EV_RULE ? A.EV_RULE.m : 25} EXP mỗi nhiệm vụ, xong cả 7 thêm +${A.EV_RULE ? A.EV_RULE.all : 50} EXP và huy hiệu giới hạn.</li>
    <li>⭐ <b>EXP khác XP.</b> XP là điểm bài tập (mục tiêu ngày, chuỗi ngày). EXP là kinh nghiệm để lên sao, lên hạng: mỗi sao cần đủ cả thành tựu và EXP.</li>
    <li>🧾 Nhiệm vụ ${kid ? 'bé' : 'bạn'} đã xong trước bản này được tính bù EXP một lần.</li></ul></details>`;
  /* 4.1.0-beta.5: 3 loại nhiệm vụ gom vào một thanh chọn (điện thoại không phải cuộn qua 3 thẻ dài) */
  const qn = A.questN ? A.questN() : 0, wn = W.list.filter(m => m.ok).length, mn = M.list.filter(m => m.ok).length, ei = A.evMissionsInfo ? A.evMissionsInfo() : null;
  const T = [['day', '🎯', 'Hôm nay', qn, 3, A.questCard ? A.questCard() : ''], ['week', '📅', 'Tuần', wn, W.list.length, weekCard(W)], ['month', '🗓', 'Tháng', mn, M.list.length, missCard(M, true)]];
  const RC = A.rareChains ? A.rareChains(P) : [];
  if (ei && A.evMissionsCard) T.push(['ev', ei.c.f[1], 'Sự kiện', ei.n, ei.z || 7, A.evMissionsCard()]);
  if (RC.length) T.push(['rare', '⛰', 'Hiếm', RC.reduce((n, c) => n + c.got, 0), 30, rareCard()]);
  let cur = 'day'; try { cur = sessionStorage.getItem('le.nvtab') || 'day'; } catch (e) { }
  if (!T.find(t => t[0] === cur)) cur = 'day';
  const tabs = `<div class="nvtabs" role="tablist" aria-label="Loại nhiệm vụ" style="--n:${T.length}">${T.map(([id, ic, nm, n, z]) => `<button type="button" role="tab" class="nvtab${n >= z ? ' done' : ''}" id="nvt-${id}" data-nvt="${id}" aria-selected="${id === cur}" aria-controls="nvp-${id}"><span aria-hidden="true">${ic}</span><b>${nm}</b><small>${n >= z ? '✓' : `${n}/${z}`}</small></button>`).join('')}</div>
    ${T.map(([id, , , , , h]) => `<div class="nvtp" role="tabpanel" id="nvp-${id}" aria-labelledby="nvt-${id}"${id === cur ? '' : ' hidden'}>${h}</div>`).join('')}`;
  b.innerHTML = `${top}${tabs}${histCard(P, X)}${how}`;
  const tb = [...b.querySelectorAll('.nvtab')];
  tb.forEach(t => t.onclick = () => {
    const id = t.dataset.nvt; try { sessionStorage.setItem('le.nvtab', id); } catch (e) { }
    tb.forEach(x => x.setAttribute('aria-selected', String(x === t)));
    b.querySelectorAll('.nvtp').forEach(p => { p.hidden = p.id !== 'nvp-' + id; });
  });
});
})();
