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
const EXP = { q: 5, pf: 10, w: 20, wall: 30, g: 2, gmax: 10 };
A.EXP_RULE = EXP;
const sumV = o => Object.values(o || {}).reduce((n, x) => n + (+x || 0), 0);
const wkStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const wkDays = d => { const s = wkStart(d); return Array.from({ length: 7 }, (_, i) => { const x = new Date(s); x.setDate(s.getDate() + i); return A.dayKey(x); }); };
const wkKey = d => A.dayKey(wkStart(d));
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

/* ---------- nhiệm vụ tuần: 2 nhiệm vụ cố định + 1 nhiệm vụ đổi theo tuần ---------- */
const cdSum = (P, days, f) => days.reduce((n, d) => { const c = (P.cd || {})[d]; return n + (c ? f(c) : 0); }, 0);
const lesIn = (P, days) => { const s = new Set(days); return Object.values(P.done || {}).filter(d => d && typeof d === 'object' && s.has(d.at)).length; };
const newIn = (P, days) => days.reduce((n, d) => n + ((P.cnt || {})['new:' + d] || 0), 0);
const ROT = {
  adult: [['srs', '🔁', 'Ôn 60 thẻ đến hạn', 60, '#review', (P, D) => cdSum(P, D, c => c.srs || 0)],
    ['les', '📚', 'Làm xong 8 bài học / bài tập', 8, '#hoc', lesIn],
    ['spk', '🗣', 'Luyện nói 6 lần (micro, đóng vai hoặc nói với AI)', 6, '#aitalk', (P, D) => cdSum(P, D, c => (c.speak || 0) + (c.aitalk || 0) + (c.roleplay || 0))],
    ['nw', '📘', 'Học 40 từ mới', 40, '#newwords', newIn]],
  kid: [['kp', '🎪', 'Chơi 15 lượt ở Khu vui chơi', 15, '#kplay', (P, D) => cdSum(P, D, c => (c.kplay || 0) + (c.game || 0) + (c.kpuzzle || 0))],
    ['fun', '📖', 'Đọc truyện hoặc hát 4 lần', 4, '#kstory', (P, D) => cdSum(P, D, c => (c.kstory || 0) + (c.ksong || 0))],
    ['spk', '🗣', 'Nói tiếng Anh 3 lần (bạn AI hoặc ghi âm nói theo)', 3, '#aitalk', (P, D) => cdSum(P, D, c => (c.aitalk || 0) + (c.krec || 0) + (c.speak || 0))],
    ['tr', '✏️', 'Tập tô 10 chữ hoặc số', 10, '#ktrace', (P, D) => cdSum(P, D, c => c.ktrace || 0)]]
};
const weekList = (P = A.P(), d = new Date()) => {
  const kid = isKid(P), D = wkDays(d), wk = wkKey(d), idx = Math.floor(wkStart(d).getTime() / 6048e5) % 4, r = ROT[kid ? 'kid' : 'adult'][idx];
  const L = [['days', '📅', `Học ${kid ? 4 : 5} ngày trong tuần`, kid ? 4 : 5, '#home', (P, D) => D.filter(k => (P.days || {})[k] > 0).length],
    ['min', '⏱', `Học thật ${kid ? 60 : 90} phút trong tuần`, kid ? 60 : 90, '#hoc', (P, D) => Math.floor(D.reduce((n, k) => n + ((P.mins || {})[k] || 0), 0) + 1e-6)], r];
  const got = ((P.wq || {})[wk]) || {};
  return { wk, kid, D, list: L.map(([id, ic, tx, need, href, f]) => { let v = 0; try { v = f(P, D) || 0; } catch (e) { } return { id, ic, tx, need, href, v, ok: v >= need || !!got[id], got: !!got[id] }; }), all: !!got.all };
};
const leftWeek = () => { const e = wkStart(); e.setDate(e.getDate() + 7); e.setHours(0, 0, 0, 0); const h = Math.max(0, Math.round((e - new Date()) / 36e5)); return h >= 48 ? `${Math.floor(h / 24)} ngày` : `${h} giờ`; };
let wBusy = false;
const weekCheck = () => {
  if (wBusy) return; wBusy = true;
  try {
    const P = A.P(); if (!P || !(P.flags || {}).rk3) return;
    const W = weekList(P); P.wq = P.wq || {}; const g = P.wq[W.wk] = P.wq[W.wk] || {}; let fin = null, gave = 0;
    W.list.forEach(m => { if (m.v >= m.need && !g[m.id]) { g[m.id] = 1; gave += A.expGive(EXP.w, P); fin = m; } });
    if (W.list.every(m => g[m.id]) && !g.all) { g.all = 1; gave += A.expGive(EXP.wall, P); }
    /* giữ 8 tuần gần nhất */
    Object.keys(P.wq).sort().slice(0, -8).forEach(k => delete P.wq[k]);
    if (!gave) return;
    A.save();
    if (g.all && gave >= EXP.wall) { A.toast(`🏆 Xong cả 3 nhiệm vụ tuần: +${gave} EXP`); try { A.confetti && A.confetti(document.body); } catch (e) { } }
    else if (fin) setTimeout(() => A.toast(`📅 Xong nhiệm vụ tuần: ${fin.tx} · +${EXP.w} EXP`), 900);
  } catch (e) { console.warn(e); } finally { wBusy = false; }
};
A.weekCheck = weekCheck;
A.weekMissions = weekList;
/* kiểm tra nhiệm vụ tuần mỗi khi kiểm tra thành tựu (sau mỗi lần học) và mỗi nhịp đồng hồ học */
const oCB = A.checkBadges;
A.checkBadges = function () { try { weekCheck(); } catch (e) { } return oCB.apply(this, arguments); };
A.studyTick = () => { try { weekCheck(); A.rankCheck && A.rankCheck(); } catch (e) { } };

/* ---------- trang Nhiệm vụ & EXP ---------- */
const weekCard = W => {
  const n = W.list.filter(m => m.ok).length;
  return `<section class="nvwk${W.all ? ' won' : ''}"><div class="nvwh"><span class="qxr sm" style="--p:${Math.round(100 * n / 3)}"><b>${n}/3</b></span><span><b>📅 Nhiệm vụ tuần</b><small>${W.all ? `Xong cả 3! Đã nhận thêm +${EXP.wall} EXP` : `Mỗi nhiệm vụ +${EXP.w} EXP · xong cả 3 thêm +${EXP.wall} EXP · còn ${leftWeek()}`}</small></span></div>
    <div class="nvwl">${W.list.map(m => { const vv = Math.min(m.v, m.need), pc = m.ok ? 100 : Math.round(100 * vv / m.need);
      return `<a class="nvwi${m.ok ? ' ok' : ''}" href="${m.href}"><span class="nvwe" aria-hidden="true">${m.ok ? '✓' : m.ic}</span><span class="nvwt"><b>${esc(m.tx)}</b><span class="apb"><i style="width:${pc}%"></i></span></span><span class="nvwn">${m.ok ? `+${EXP.w} EXP ✓` : `${vv}/${m.need}`}</span></a>`; }).join('')}</div></section>`;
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
  const P = A.P(), X = A.expOf(P), R = A.rankOf ? A.rankOf(P) : null, kid = isKid(P), W = weekList(P);
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '🎯 Nhiệm vụ & EXP', sub: `EXP dùng để lên sao và lên hạng, cùng với thành tựu. ${kid ? 'Bé' : 'Bạn'} kiếm EXP bằng cách học thật và làm nhiệm vụ.` });
  const top = `<section class="nvexp${R ? ' rkm-' + R.mat : ''}"><div class="nvx1"><small>Tổng EXP</small><b>${X.total.toLocaleString('vi')}</b><small><span>${fmtMin(X.time)} đã học = ${X.time.toLocaleString('vi')} EXP</span> · <span>nhiệm vụ = ${X.mis.toLocaleString('vi')} EXP</span></small></div>
    <div class="nvx2 nvx2g"><span>⏱ Hôm nay đã học<b>${fmtMin(X.todayMin)}</b><em>+${Math.floor(X.todayMin + 1e-6)} EXP</em></span><span>🎯 Nhiệm vụ<b>+${X.todayMis} EXP</b><i>hôm nay</i></span><span>📅 Tuần này<b>+${X.week.toLocaleString('vi')} EXP</b><i>học + nhiệm vụ</i></span></div>
    ${R ? `<div class="nvx3"><a href="#badges" class="nvrk">${A.rankChip(R)}</a>${A.rankBars(R)}<small>${A.rankNext(R)}</small></div>` : ''}</section>`;
  const how = `<details class="ib nvhow"><summary>Cách tính EXP</summary><ul>
    <li>⏱ <b>Học thật: 1 phút = 1 EXP.</b> Chỉ tính khi ${kid ? 'bé' : 'bạn'} đang ở bài học, app đang mở trước mặt và có thao tác (chạm, gõ, cuộn) trong 1 phút gần nhất, hoặc app đang đọc cho ${kid ? 'bé' : 'bạn'} nghe. Để treo app, ẩn app, chuyển sang app khác, đứng ở trang chủ, menu hay cài đặt: không tính. Tối đa 6 giờ mỗi ngày.</li>
    <li>🎯 <b>Nhiệm vụ hôm nay:</b> +${EXP.q} EXP mỗi nhiệm vụ, xong cả 3 thưởng thêm +${EXP.pf} EXP (cùng +20 XP ngày hoàn hảo).</li>
    <li>📅 <b>Nhiệm vụ tuần:</b> +${EXP.w} EXP mỗi nhiệm vụ, xong cả 3 thưởng thêm +${EXP.wall} EXP. Làm mới mỗi thứ Hai.</li>
    <li>🎮 <b>Trò chơi:</b> +${EXP.g} EXP mỗi lượt chơi xong, tối đa +${EXP.gmax} EXP mỗi ngày.</li>
    <li>🎉 <b>Nhiệm vụ sự kiện</b> (khi có dịp lễ hoặc sự kiện theo mùa): +${A.EV_RULE ? A.EV_RULE.m : 25} EXP mỗi nhiệm vụ, xong cả 7 thêm +${A.EV_RULE ? A.EV_RULE.all : 50} EXP và huy hiệu giới hạn.</li>
    <li>⭐ <b>EXP khác XP.</b> XP là điểm bài tập (mục tiêu ngày, chuỗi ngày). EXP là kinh nghiệm để lên sao, lên hạng: mỗi sao cần đủ cả thành tựu và EXP.</li>
    <li>🧾 Nhiệm vụ ${kid ? 'bé' : 'bạn'} đã xong trước bản này được tính bù EXP một lần.</li></ul></details>`;
  /* 4.1.0-beta.5: 3 loại nhiệm vụ gom vào một thanh chọn (điện thoại không phải cuộn qua 3 thẻ dài) */
  const qn = A.questN ? A.questN() : 0, wn = W.list.filter(m => m.ok).length, ei = A.evMissionsInfo ? A.evMissionsInfo() : null;
  const T = [['day', '🎯', 'Hôm nay', qn, 3, A.questCard ? A.questCard() : ''], ['week', '📅', 'Tuần', wn, 3, weekCard(W)]];
  if (ei && A.evMissionsCard) T.push(['ev', ei.c.f[1], 'Sự kiện', ei.n, ei.z || 7, A.evMissionsCard()]);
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
