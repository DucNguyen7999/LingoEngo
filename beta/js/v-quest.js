/* 3.1.0: nhiệm vụ hôm nay & ngày hoàn hảo, lịch học 5 tuần, sự kiện theo mùa (huy hiệu giới hạn), huy hiệu nhiệm vụ đặc biệt, cấp bậc theo huy hiệu, đóng băng chuỗi. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const today = () => A.dayKey();
const ER = () => ({ q: 5, pf: 10, ...(A.EXP_RULE || {}) });
const cd = (k = today()) => { const P = A.P(); P.cd = P.cd || {}; if (!P.cd[k]) { P.cd[k] = { d0: Object.keys(P.done).length }; } return P.cd[k]; };

/* ---------- đếm hoạt động theo ngày ---------- */
const oCount = A.count;
A.count = (k, n = 1) => { try { const c = cd(); c[k] = (c[k] || 0) + n; } catch (e) { } oCount(k, n); };
const oRate = A.srsRate;
A.srsRate = function (id, g) { try { const c = cd(); c.srs = (c.srs || 0) + 1; } catch (e) { } return oRate.apply(this, arguments); };
const oXP = A.addXP;
/* 4.1.0: chỉ ghi nhận khi thật sự học (có XP) và không phải lúc đăng ký / làm bài kiểm tra trình độ:
   Cú đêm / Chim sớm, khu đã học trong ngày (thành tựu Đa năng), mục đã học (Nhà thám hiểm, Khám phá toàn app) */
const ONBOARD = new Set(['dangky', 'placement']);
A.addXP = function (n, why) {
  const r = oXP.apply(this, arguments);
  try {
    const P = A.P(), nm = (A.current || {}).name || '';
    if (+n > 0 && !ONBOARD.has(nm)) {
      const h = new Date().getHours(); P.flags = P.flags || {}; if (h >= 22 || h < 4) P.flags.owl = 1; if (h >= 4 && h < 7) P.flags.early = 1;
      const z = A.zoneOf(nm); if (z) { const c = cd(); c[{ kids: 'xk', gen: 'xg', ielts: 'xi' }[z]] = 1; }
      /* 4.1.1-beta.1: XP theo từng trang trong ngày, để nhiệm vụ người lớn đo việc học ở khu Phổ thông / IELTS */
      if (nm) { const c = cd(); c.rx = c.rx || {}; c.rx[nm] = (c.rx[nm] || 0) + +n; }
      if (nm && !(A.NOSTUDY && A.NOSTUDY.has(nm))) { P.seenX = P.seenX || {}; if (!P.seenX[nm]) P.seenX[nm] = today(); }
    }
    checkQuests();
  } catch (e) { }
  return r;
};

/* ---------- nhiệm vụ hôm nay ---------- */
const SPECIAL = [ // theo thứ trong tuần (0 = CN)
  ['srs', '🔁', 'Ôn 10 thẻ từ', 10, '#review', ['srs']],
  ['srs', '🔁', 'Ôn 10 thẻ từ', 10, '#review', ['srs']],
  ['les', '📚', 'Hoàn thành 2 bài học / bài tập mới', 2, '#map', null],
  ['spk', '🗣', 'Luyện nói 1 lần (micro hoặc nói với AI)', 1, '#aitalk', ['speak', 'aitalk']],
  ['game', '🎮', 'Chơi 3 lượt trò chơi', 3, '#games', ['game', 'kplay']],
  ['les', '📚', 'Hoàn thành 2 bài học / bài tập mới', 2, '#map', null],
  ['fun', '🎵', 'Đọc 1 truyện, hát 1 bài hoặc chơi 2 lượt', 2, '#kplay', ['kstory', 'ksong', 'game', 'kplay']]];
/* 4.1.1-beta.1: nhiệm vụ thứ 3 của người lớn tách hẳn khỏi khu Trẻ em: theo khu đã chọn (Phổ thông, IELTS) và trình độ.
   Đo bằng XP kiếm được trong ngày ở các trang của khu (c.rx), nên làm bài nào trong khu cũng tính. */
const RX_GEN = ['gen', 'vocab', 'phr', 'dlg', 'gram', 'moet', 'exam', 'read', 'cloze', 'stress', 'lis'];
const RX_IEL = ['ielts', 'il', 'ir', 'w1', 'w2', 'spk', 'colo', 'sp26', 'ietrend'];
const RX_IRL = ['il', 'ir'], RX_GRL = ['read', 'lis', 'dlg'];
const rxSum = (c, L) => L.reduce((n, r) => n + ((c.rx || {})[r] || 0), 0);
const adultSp = (P, dow, c) => {
  const Z = A.myZones ? A.myZones(P) : ['gen', 'ielts'], g = Z.includes('gen'), i = Z.includes('ielts');
  const l = A.myLevel && A.myLevel(P), ix = l && !l.kid ? l.idx : 1, T = ix <= 0 ? 20 : ix <= 2 ? 30 : 40;
  const GEN = ['zg', '🎓', `Học Phổ thông: đạt ${T} XP (từ vựng, ngữ pháp, hội thoại, đọc, nghe)`, T, '#gen', rxSum(c, RX_GEN)];
  const IEL = ['zi', '🎯', `Học IELTS: đạt ${T} XP (Reading, Listening, Speaking, Writing)`, T, '#ielts', rxSum(c, RX_IEL)];
  const IRL = ['zr', '📖', `IELTS Reading hoặc Listening: đạt ${T} XP`, T, '#ielts', rxSum(c, RX_IRL)];
  const GRL = ['zr', '📖', `Đọc, nghe hoặc hội thoại Phổ thông: đạt ${T} XP`, T, '#gen', rxSum(c, RX_GRL)];
  switch (dow) {
    case 1: return g ? GEN : i ? IEL : null;
    case 3: return ['spk', '🗣', i ? 'Luyện nói 1 lần (IELTS Speaking, micro hoặc nói với AI)' : 'Luyện nói 1 lần (micro, đóng vai hoặc nói với AI)', 1, i ? '#sp26' : '#aitalk', (c.speak || 0) + (c.aitalk || 0) + (c.roleplay || 0)];
    case 4: return ['nw', '📘', `Học ${l && l.nw ? Math.min(10, l.nw) : 10} từ mới`, l && l.nw ? Math.min(10, l.nw) : 10, '#newwords', c.newword || 0];
    case 5: return i ? IRL : g ? GRL : null;
    case 6: return i ? IEL : g ? GEN : null;
    default: return null;
  }
};
const quests = (k = today()) => {
  const P = A.P(), c = (A.P().cd || {})[k] || {}, d = new Date(k + 'T12:00:00'), lk = A.myLevel && A.myLevel(), kid = A.isKid ? A.isKid() : !!(lk && lk.kid), sp0 = SPECIAL[d.getDay()];
  /* 4.0.0-beta.11: hồ sơ trẻ em: nhiệm vụ chỉ dẫn tới khu Trẻ em */
  const ad = kid ? null : adultSp(P, d.getDay(), c);
  if (ad) return [['daily', '⚡', 'Hoàn thành Thử thách hôm nay', 1, '#daily', P.done['daily:' + k] ? 1 : 0],
    ['xp', '⭐', `Đạt mục tiêu ${A.S().goal} XP trong ngày`, A.S().goal, '#review', P.days[k] || 0], ad];
  const sp = !kid ? (sp0[0] === 'fun' || sp0[0] === 'game' ? SPECIAL[0] : sp0) : sp0[0] === 'srs' ? ['kp', '🎪', 'Chơi 3 lượt Bé vui chơi hoặc trò chơi', 3, '#kplay', ['kplay', 'game', 'kpuzzle']]
    : sp0[0] === 'game' ? ['game', '🎮', 'Chơi 3 lượt trò chơi của bé', 3, '#kplay', ['game', 'kplay', 'kpuzzle']]
    : sp0[0] === 'spk' ? ['spk', '🗣', 'Luyện nói 1 lần (nói với bạn AI hoặc ghi âm nói theo)', 1, '#aitalk', ['speak', 'aitalk', 'krec']]
    : sp0[0] === 'les' ? ['les', '📚', 'Hoàn thành 2 bài học / trò chơi mới', 2, '#kids', null] : sp0;
  const spv = sp[5] ? sp[5].reduce((n, x) => n + (c[x] || 0), 0) : (k === today() ? Math.max(0, Object.keys(P.done).length - (c.d0 ?? Object.keys(P.done).length)) : (c.les || 0));
  return [['daily', '⚡', 'Hoàn thành Thử thách hôm nay', 1, '#daily', P.done['daily:' + k] ? 1 : 0],
    ['xp', '⭐', `Đạt mục tiêu ${A.S().goal} XP trong ngày`, A.S().goal, '#review', P.days[k] || 0],
    [sp[0], sp[1], sp[2], sp[3], sp[4], spv]];
};
const qDone = k => quests(k).filter(q => q[5] >= q[3]).length;
function checkQuests() {
  const P = A.P(), k = today(), c = cd(k); P.pf = P.pf || {};
  const qs = quests(k); if (qs[2][0] === 'les') c.les = qs[2][5];
  /* 4.1.0-beta.3: mỗi nhiệm vụ xong +10 EXP, ngày hoàn hảo thêm +20 EXP (EXP để lên sao, v-exp.js) */
  const EQ = ER().q, EPF = ER().pf, eg = n => (A.expGive ? A.expGive(n, P) : 0);
  let fin = null; qs.forEach(q => { if (q[5] >= q[3] && !c['q_' + q[0]]) { c['q_' + q[0]] = 1; P.qtot = (P.qtot || 0) + 1; eg(EQ); fin = q; } });
  if (qs.every(q => q[5] >= q[3]) && !P.pf[k]) { P.pf[k] = 1; eg(EPF); oXP.call(A, 20); A.toast(`⭐ Ngày hoàn hảo! Xong cả 3 nhiệm vụ: +20 XP · +${EQ + EPF} EXP`); try { A.confetti && A.confetti(document.body); } catch (e) { } }
  else if (fin) { const n = qs.filter(q => q[5] >= q[3]).length; setTimeout(() => A.toast(`✅ Xong nhiệm vụ: ${fin[2]} (${n}/3) · +${EQ} EXP`), 700); }
  if (fin) A.save();
  A.checkBadges && A.checkBadges();
}
/* 4.0.0-beta.10: khu Nhiệm vụ nổi bật hơn: đầu thẻ màu có vòng tiến độ và hộp quà, mỗi nhiệm vụ một màu, thanh tiến độ có sọc chạy,
   nhiệm vụ vừa xong nảy lên + chúc mừng; trang chủ có dải nhiệm vụ màu (A.questStrip). */
const QSHORT = { daily: 'Thử thách', srs: 'Ôn 10 thẻ', les: '2 bài mới', spk: 'Luyện nói', game: '3 lượt chơi', fun: 'Truyện · hát · chơi', kp: '3 lượt chơi' };
const leftToday = () => { const d = new Date(), e = new Date(d); e.setHours(24, 0, 0, 0); const m = Math.max(0, Math.round((e - d) / 60000)); return m >= 60 ? `${Math.floor(m / 60)} giờ ${m % 60} phút` : `${m} phút`; };
const qState = () => { const qs = quests(), n = qs.filter(q => q[5] >= q[3]).length; return { qs, n }; };
/* nhiệm vụ nào vừa xong mà chưa "nảy" lần nào thì nảy một lần */
const popNew = qs => { const c = cd(), seen = c.qseen = c.qseen || [], out = new Set(); qs.forEach(q => { if (q[5] >= q[3] && !seen.includes(q[0])) { seen.push(q[0]); out.add(q[0]); } }); if (out.size) A.save(); return out; };
A.questN = () => qState().n;
A.questCard = () => {
  const { qs, n } = qState(), pop = popNew(qs), won = n >= 3;
  return `<section class="qx${won ? ' won' : ''}" id="nvday"><div class="qxh"><span class="qxr" style="--p:${Math.round(100 * n / 3)}"><b>${n}/3</b></span>
    <span class="qxht"><b>🎯 Nhiệm vụ hôm nay</b><small>${won ? `⭐ Ngày hoàn hảo! Đã nhận +20 XP và +${ER().pf} EXP` : `Mỗi nhiệm vụ +${ER().q} EXP · xong cả 3 = ⭐ Ngày hoàn hảo +20 XP +${ER().pf} EXP · còn ${leftToday()}`}</small></span>
    <span class="qxg${n === 2 ? ' near' : ''}" aria-hidden="true">${won ? '🏆' : '🎁'}</span></div>
    <div class="qxl">${qs.map(([id, ic, tx, need, href, v], i) => { const ok = v >= need, vv = Math.min(v, need), pc = Math.round(100 * vv / need);
      return `<a class="qxi c${i}${ok ? ' ok' : ''}${pop.has(id) ? ' pop' : ''}" href="${href}"><span class="qxe" aria-hidden="true">${ok ? '✓' : ic}</span><span class="qxt"><b>${esc(tx)}</b><span class="qxb${!ok && vv ? ' run' : ''}"><i style="width:${Math.max(pc, ok ? 100 : vv ? 6 : 0)}%"></i></span></span><span class="qxn">${ok ? `+${ER().q} EXP ✓` : `${vv}/${need}`}</span><span class="qxgo" aria-hidden="true">${ok ? '' : 'Làm ›'}</span></a>`; }).join('')}</div></section>`;
};
A.questN = () => qState().n;
A.questState = () => qState(); A.questShort = id => QSHORT[id]; A.questLeft = leftToday;
A.questStrip = () => {
  const { qs, n } = qState(), won = n >= 3;
  return `<section class="qxs${won ? ' won' : ''}" aria-label="Nhiệm vụ hôm nay"><a class="qxsh" href="#nhiemvu" data-qx><span class="qxr sm" style="--p:${Math.round(100 * n / 3)}"><b>${n}/3</b></span><span class="qxht"><b>${won ? '⭐ Ngày hoàn hảo!' : '🎯 Nhiệm vụ hôm nay'}</b><small>${won ? `Đã xong cả 3 · +20 XP · +${3 * ER().q + ER().pf} EXP` : `Mỗi nhiệm vụ +${ER().q} EXP · còn ${leftToday()}`}</small></span></a>
    <div class="qxsl">${qs.map(([id, ic, tx, need, href, v], i) => { const ok = v >= need, vv = Math.min(v, need); return `<a class="qxc c${i}${ok ? ' ok' : ''}" href="${href}" title="${esc(tx)}"><span aria-hidden="true">${ok ? '✓' : ic}</span><b>${esc(id === 'xp' ? need + ' XP' : QSHORT[id] || tx)}</b><small>${ok ? 'Xong' : `${vv}/${need}`}</small><em style="width:${Math.round(100 * vv / need)}%"></em></a>`; }).join('')}</div></section>`;
};
/* bấm dải nhiệm vụ trên trang chủ → mở trang Nhiệm vụ & EXP (4.1.0-beta.3) */
document.addEventListener('click', e => { const a = e.target.closest('[data-qx]'); if (!a) return; e.preventDefault(); A.go('nhiemvu'); });
/* 4.0.0-beta.10: lịch học theo tháng (thay "5 tuần gần nhất"): xem tháng trước / sau, bấm một ngày để xem ngày đó học gì */
const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], DOWL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const festMain = y => { const m = {}; try { (A.FESTS || []).forEach(f => { const w = f[3](y); if (w) m[w[2]] = f[1]; }); } catch (e) { } return m; };
const dayInfo = k => {
  const P = A.P(), c = (P.cd || {})[k] || {}, ks = Object.keys(P.cd || {}).sort(), nx = ks.find(x => x > k);
  const les = c.d0 == null ? 0 : Math.max(0, (nx ? (P.cd[nx].d0 || 0) : (k === today() ? Object.keys(P.done).length : c.d0)) - c.d0);
  return { xp: P.days[k] || 0, min: Math.round((P.mins || {})[k] || 0), nw: c.newword || 0, srs: c.srs || 0, les, spk: (c.speak || 0) + (c.aitalk || 0) + (c.roleplay || 0), game: (c.game || 0) + (c.kplay || 0) + (c.kpuzzle || 0), kid: (c.ktrace || 0) + (c.kstory || 0) + (c.ksong || 0) + (c.krec || 0) + (c.kcolor || 0), phon: (c.phon || 0) + (c.phonpair || 0), pf: !!(P.pf || {})[k], fz: ((P.freeze || {}).used || []).includes(k) };
};
const dayHtml = k => {
  const d = new Date(k + 'T12:00:00'), x = dayInfo(k), fm = festMain(d.getFullYear())[k];
  const it = [['⚡', 'XP', x.xp], ['⏱', 'phút học', x.min], ['🆕', 'từ mới', x.nw], ['🔁', 'thẻ đã ôn', x.srs], ['📚', 'bài học / bài tập', x.les], ['🗣', 'lượt luyện nói', x.spk], ['🎮', 'lượt trò chơi', x.game], ['🧸', 'hoạt động của bé', x.kid], ['🔤', 'lượt luyện phát âm', x.phon]].filter((r, i) => i < 2 || r[2]);
  const any = x.xp || x.min || x.nw || x.srs || x.les;
  return `<div class="cald"><div class="caldh"><b>${DOWL[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}</b>${fm ? `<span class="chip gray">${fm} Dịp lễ</span>` : ''}${x.pf ? '<span class="chip ok">⭐ Ngày hoàn hảo</span>' : ''}${x.fz ? '<span class="chip gray">🧊 Dùng đóng băng chuỗi</span>' : ''}</div>
    ${any ? `<div class="caldg">${it.map(([e, t, v]) => `<div><span>${e}</span><b>${v}</b><small>${t}</small></div>`).join('')}</div>` : `<p class="mute" style="margin:6px 0 0">${k > today() ? 'Ngày này chưa tới.' : k === today() ? 'Hôm nay bạn chưa học. Bắt đầu với <a href="#newwords">Từ mới hôm nay</a> nhé!' : 'Ngày này chưa học.'}</p>`}</div>`;
};
A.calendar = (ym, sel) => {
  const P = A.P(), td = today(); ym = ym || td.slice(0, 7); sel = sel || (ym === td.slice(0, 7) ? td : null);
  const [y, m] = ym.split('-').map(Number), first = new Date(y, m - 1, 1, 12), nd = new Date(y, m, 0).getDate(), lead = (first.getDay() + 6) % 7, fm = festMain(y);
  const keys = Array.from({ length: nd }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`);
  const sum = keys.reduce((a, k) => { const xp = P.days[k] || 0; if (xp) { a.d++; a.xp += xp; } a.min += (P.mins || {})[k] || 0; if ((P.pf || {})[k]) a.pf++; return a; }, { d: 0, xp: 0, min: 0, pf: 0 });
  const prev = new Date(y, m - 2, 1, 12), next = new Date(y, m, 1, 12), ymOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const cells = Array.from({ length: lead }, () => '<span class="cc pad"></span>').concat(keys.map(k => {
    const xp = P.days[k] || 0, h = xp ? xp >= 80 ? 3 : xp >= 30 ? 2 : 1 : 0, fut = k > td;
    return `<button type="button" class="cc h${h}${(P.pf || {})[k] ? ' pf' : ''}${((P.freeze || {}).used || []).includes(k) ? ' fz' : ''}${k === td ? ' td' : ''}${k === sel ? ' sel' : ''}${fut ? ' fut' : ''}" data-day="${k}" aria-label="${+k.slice(8)}/${m}: ${xp} XP"${fut ? ' disabled' : ''}><span>${+k.slice(8)}</span>${fm[k] ? `<i>${fm[k]}</i>` : ''}${xp ? `<small>${xp}</small>` : ''}</button>`;
  })).join('');
  return `<div class="cal" data-ym="${ym}"><div class="calh"><button type="button" class="calnav" data-ym="${ymOf(prev)}" aria-label="Tháng trước">‹</button><b>Tháng ${m}/${y}</b><button type="button" class="calnav" data-ym="${ymOf(next)}" aria-label="Tháng sau"${ymOf(next) > td.slice(0, 7) ? ' disabled' : ''}>›</button>${ym !== td.slice(0, 7) ? `<button type="button" class="btn sm ghost caltd" data-ym="${td.slice(0, 7)}">Hôm nay</button>` : ''}</div>
    <div class="calsum"><span>📆 <b>${sum.d}</b> ngày học</span><span>⚡ <b>${sum.xp}</b> XP</span><span>⏱ <b>${Math.round(sum.min)}</b> phút</span>${sum.pf ? `<span>⭐ <b>${sum.pf}</b> ngày hoàn hảo</span>` : ''}</div>
    <div class="calw">${[1, 2, 3, 4, 5, 6, 0].map(i => `<span>${DOW[i]}</span>`).join('')}</div><div class="calg">${cells}</div>
    <p class="calleg"><span class="cc h1"></span> ít <span class="cc h2"></span> vừa <span class="cc h3"></span> nhiều XP · <span class="cc pf"></span> ngày hoàn hảo · <span class="cc fz"></span> đóng băng</p>
    ${sel ? dayHtml(sel) : '<p class="mute small" style="margin:8px 0 0">Bấm vào một ngày để xem ngày đó học gì.</p>'}</div>`;
};
document.addEventListener('click', e => {
  const t = e.target.closest('.cal [data-ym], .cal [data-day]'); if (!t) return;
  const cal = t.closest('.cal'), ym = t.dataset.ym || cal.dataset.ym, sel = t.dataset.day || null;
  const tmp = document.createElement('div'); tmp.innerHTML = A.calendar(ym, sel); cal.replaceWith(tmp.firstElementChild);
});
A.heatmap = (days = 35) => {
  const P = A.P(), out = [], d = new Date(); d.setDate(d.getDate() - (days - 1));
  for (let i = 0; i < days; i++) { const k = A.dayKey(d), x = P.days[k] || 0, pf = (P.pf || {})[k], fz = ((P.freeze || {}).used || []).includes(k);
    out.push(`<span class="hc h${x ? x >= 80 ? 3 : x >= 30 ? 2 : 1 : 0}${pf ? ' pf' : ''}${fz ? ' fz' : ''}${k === today() ? ' td' : ''}" title="${k.slice(8)}/${k.slice(5, 7)}: ${x} XP${pf ? ' · ngày hoàn hảo' : ''}${fz ? ' · dùng đóng băng chuỗi' : ''}"></span>`); d.setDate(d.getDate() + 1); }
  return `<div class="heat">${out.join('')}</div>`;
};

/* ---------- đóng băng chuỗi: mỗi 7 ngày liên tiếp được 1 lượt (giữ tối đa 2), tự dùng khi lỡ đúng 1 ngày ---------- */
function freezeCheck() {
  const P = A.P(), s = P.streak; P.freeze = P.freeze || { held: 0, used: [], earned: 0 };
  const F = P.freeze, y = new Date(); y.setDate(y.getDate() - 1); const y2 = new Date(); y2.setDate(y2.getDate() - 2);
  const earnedNow = Math.floor((s.count || 0) / 7);
  if (earnedNow > (F.earned || 0)) { F.held = Math.min(2, F.held + (earnedNow - (F.earned || 0))); F.earned = earnedNow; }
  if (s.last === A.dayKey(y2) && F.held > 0 && s.count > 0) { F.held--; F.used.push(A.dayKey(y)); s.last = A.dayKey(y); A.save(); setTimeout(() => A.toast('🧊 Đã dùng 1 lượt đóng băng: chuỗi ngày học của bạn vẫn được giữ'), 1200); }
}

/* ---------- sự kiện theo mùa ---------- */
const span = (d, a, b) => { const x = new Date(d + 'T12:00:00'), s = new Date(x), e = new Date(x); s.setDate(x.getDate() + a); e.setDate(x.getDate() + b); return [A.dayKey(s), A.dayKey(e)]; };
const EVENTS = [
  ['xmas', '🎄', 'Giáng sinh & Năm mới', 'Học từ vựng mùa lễ hội cuối năm', y => [[y + '-12-01', (y + 1) + '-01-05'], [(y - 1) + '-12-01', y + '-01-05']],
    'Christmas|Giáng sinh|🎄;Santa Claus|ông già Noel|🎅;reindeer|tuần lộc|🦌;snowman|người tuyết|⛄;gift|món quà|🎁;decorate|trang trí|✨;candle|cây nến|🕯️;fireworks|pháo hoa|🎆;celebrate|ăn mừng|🥳;resolution|quyết tâm năm mới|📝;countdown|đếm ngược|⏳;Happy New Year|Chúc mừng năm mới|🎉'],
  ['tet', '🧧', 'Tết Nguyên đán', 'Kể về Tết Việt bằng tiếng Anh', y => { const t = { 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23' }[y]; return t ? [span(y + '-' + t, -14, 7)] : []; },
    'Lunar New Year|Tết Nguyên đán|🧧;lucky money|tiền lì xì|💰;peach blossom|hoa đào|🌸;apricot blossom|hoa mai|🌼;sticky rice cake|bánh chưng|🍙;family reunion|đoàn tụ gia đình|👨‍👩‍👧;ancestors|tổ tiên|🕯️;wish|lời chúc|🙏;prosperity|thịnh vượng|✨;visit relatives|thăm họ hàng|🏠;spring|mùa xuân|🌱;kumquat tree|cây quất|🍊'],
  ['love', '💌', 'Valentine & tình bạn', 'Nói về tình cảm, tình bạn', y => [[y + '-02-07', y + '-02-15']],
    'love|yêu thương|❤️;friendship|tình bạn|🤝;card|tấm thiệp|💌;chocolate|sô-cô-la|🍫;rose|hoa hồng|🌹;kind|tử tế|😊;care about|quan tâm|🫶;share|chia sẻ|🍰;thank you note|lời cảm ơn|📝;hug|cái ôm|🤗;sweet|ngọt ngào|🍬;surprise|bất ngờ|🎁'],
  ['earth', '🌍', 'Ngày Trái Đất', 'Từ vựng môi trường (rất hay gặp trong IELTS)', y => [[y + '-04-15', y + '-04-25']],
    'environment|môi trường|🌍;recycle|tái chế|♻️;pollution|ô nhiễm|🏭;climate change|biến đổi khí hậu|🌡️;renewable energy|năng lượng tái tạo|☀️;plant trees|trồng cây|🌳;plastic waste|rác thải nhựa|🧴;save water|tiết kiệm nước|💧;wildlife|động vật hoang dã|🐘;ocean|đại dương|🌊;reduce|giảm thiểu|📉;protect|bảo vệ|🛡️'],
  ['kids', '🎈', 'Quốc tế Thiếu nhi', 'Sự kiện cho bé: đồ chơi và trò chơi', y => [[y + '-05-25', y + '-06-05']],
    'balloon|bóng bay|🎈;kite|cái diều|🪁;puzzle|trò xếp hình|🧩;teddy bear|gấu bông|🧸;party|bữa tiệc|🎉;cake|bánh kem|🎂;play|chơi|🤸;friend|bạn bè|👫;dance|nhảy múa|💃;sing|hát|🎤;ice cream|kem|🍦;happy|vui vẻ|😄'],
  ['summer', '🏖️', 'Hè rực rỡ', 'Từ vựng du lịch và kỳ nghỉ', y => [[y + '-07-01', y + '-07-31']],
    'holiday|kỳ nghỉ|🏖️;beach|bãi biển|🏝️;suitcase|vali|🧳;passport|hộ chiếu|🛂;sunscreen|kem chống nắng|🧴;swim|bơi|🏊;sightseeing|tham quan|📸;souvenir|quà lưu niệm|🎁;boarding pass|thẻ lên máy bay|🎫;itinerary|lịch trình|🗺️;check in|làm thủ tục|🏨;explore|khám phá|🧭'],
  ['school', '🎒', 'Back to School', 'Sẵn sàng cho năm học mới', y => [[y + '-08-25', y + '-09-10']],
    'backpack|ba lô|🎒;notebook|vở|📓;timetable|thời khoá biểu|🗓️;classmate|bạn cùng lớp|👫;homework|bài tập về nhà|📝;subject|môn học|📚;library|thư viện|🏛️;uniform|đồng phục|👕;ruler|thước kẻ|📏;teacher|giáo viên|👩‍🏫;exam|kỳ thi|🧪;goal|mục tiêu|🎯'],
  ['moon', '🥮', 'Tết Trung thu', 'Kể về Trung thu bằng tiếng Anh', y => { const t = { 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12' }[y]; return t ? [span(y + '-' + t, -10, 3)] : []; },
    'Mid-Autumn Festival|Tết Trung thu|🥮;mooncake|bánh trung thu|🥮;full moon|trăng rằm|🌕;lantern|đèn lồng|🏮;lion dance|múa lân|🦁;star lantern|đèn ông sao|⭐;festival|lễ hội|🎊;tradition|truyền thống|🏯;legend|truyền thuyết|📜;parade|rước đèn|🎆;tea|trà|🍵;together|cùng nhau|👨‍👩‍👧'],
  ['halloween', '🎃', 'Halloween', 'Từ vựng vui mùa Halloween', y => [[y + '-10-20', y + '-11-01']],
    'pumpkin|bí ngô|🎃;costume|trang phục hoá trang|🦸;ghost|con ma|👻;witch|phù thuỷ|🧙;bat|con dơi|🦇;spider web|mạng nhện|🕸️;candy|kẹo|🍬;scary|đáng sợ|😱;trick or treat|cho kẹo hay bị ghẹo|🍭;mask|mặt nạ|🎭;dark|tối|🌑;skeleton|bộ xương|💀'],
  ['teacher', '💐', 'Ngày Nhà giáo Việt Nam', 'Gửi lời cảm ơn thầy cô bằng tiếng Anh', y => [[y + '-11-10', y + '-11-20']],
    'teacher|giáo viên|👩‍🏫;grateful|biết ơn|🙏;respect|kính trọng|🤝;lesson|bài học|📖;inspire|truyền cảm hứng|✨;knowledge|kiến thức|🧠;flowers|bó hoa|💐;thank you card|thiệp cảm ơn|💌;advice|lời khuyên|💬;patient|kiên nhẫn|⏳;mentor|người dẫn dắt|🧭;proud|tự hào|🏅']];
const evList = () => { const td = today(), y = new Date().getFullYear(), out = [];
  EVENTS.forEach(([k, ic, n, sub, fn, ws]) => [y, y + 1].forEach(yy => fn(yy).forEach(([a, b]) => { const year = +a.slice(0, 4); out.push({ k, ic, n, sub, a, b, id: `ev_${k}_${year}`, year, words: ws.split(';').map(x => x.split('|')), on: td >= a && td <= b, future: td < a }); })));
  const seen = new Set(); return out.filter(e => !seen.has(e.id) && seen.add(e.id)).sort((p, q) => p.a.localeCompare(q.a)); };
A.activeEvents = () => evList().filter(e => e.on);
/* 4.1.0-beta.4: lần diễn ra kế tiếp của một sự kiện theo mùa (trang hoạt động sự kiện, v-event.js) */
A.eventNext = k => evList().find(e => e.k === k && (e.on || e.future)) || null;
/* 4.0.0-beta.10: từ của sự kiện cho băng chào lễ */
A.eventWords = k => { const e = EVENTS.find(x => x[0] === k); return e ? e[5].split(';').map(x => x.split('|')) : []; };
const evState = id => { const P = A.P(); P.ev = P.ev || {}; return P.ev[id] = P.ev[id] || { quiz: 0, days: [] }; };
const evTasks = e => { const s = evState(e.id), dd = Object.keys(A.P().done).filter(k => k.startsWith('daily:') && k.slice(6) >= e.a && k.slice(6) <= e.b).length;
  return [['📖', `Học ${e.words.length} từ của sự kiện và làm bài đố đạt từ 80%`, s.quiz ? 1 : 0, 1], ['⚡', 'Hoàn thành Thử thách hôm nay 3 ngày trong thời gian sự kiện', dd, 3]]; };
const evCheck = e => { const P = A.P(); P.evb = P.evb || {}; if (P.evb[e.id]) return true; if (e.on && evTasks(e).every(t => t[2] >= t[3])) { P.evb[e.id] = Date.now(); A.save(); A.toast(`🏅 Huy hiệu sự kiện: ${e.n} ${e.year}!`); return true; } return false; };
const dm = s => s.slice(8, 10) + '/' + s.slice(5, 7);
A.eventBanner = () => A.activeEvents().map(e => { evCheck(e); const t = evTasks(e), got = (A.P().evb || {})[e.id], n = t.filter(x => x[2] >= x[3]).length;
  return `<a class="evb" href="#event-${e.k}"><span class="evi">${e.ic}</span><span class="evt"><b>Sự kiện: ${esc(e.n)}</b><small>${dm(e.a)} – ${dm(e.b)} · ${got ? '🏅 Đã nhận huy hiệu sự kiện' : 'làm đủ 2 nhiệm vụ để nhận huy hiệu giới hạn'}</small></span><span class="qp">${A.bar(n, 2)}<b>${n}/2</b></span></a>`; }).join('');
A.route('event', async (view, args) => {
  const all = evList(), P = A.P(), e = all.find(x => x.k === args[0] && x.on) || all.find(x => x.k === args[0] && x.future);
  if (!e) {
    const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🎊 Sự kiện theo mùa', sub: 'Mỗi sự kiện có bộ từ riêng và nhiệm vụ riêng. Làm xong trong thời gian sự kiện để nhận huy hiệu giới hạn (chỉ có trong năm đó).' });
    const on = all.filter(x => x.on), next = all.filter(x => x.future).slice(0, 6), got = Object.keys(P.evb || {});
    b.innerHTML = `${on.length ? `<div class="sec"><h2>Đang diễn ra</h2></div>${A.eventBanner()}` : '<p class="mute">Hiện chưa có sự kiện nào.</p>'}
      <div class="sec"><h2>Sắp tới</h2></div><div class="grid sm">${next.map(x => `<a class="card" href="#event-${x.k}"><span class="tab"></span><h3>${x.ic} ${esc(x.n)}</h3><span class="en">${dm(x.a)}/${x.a.slice(0, 4)} – ${dm(x.b)}/${x.b.slice(0, 4)} · ${esc(x.sub)}</span></a>`).join('')}</div>
      <div class="sec"><h2>Huy hiệu sự kiện của bạn</h2></div>${got.length ? `<div class="evbadges">${got.map(id => { const [, k, y] = id.split('_'), E = EVENTS.find(z => z[0] === k), F = A.evBadgeInfo ? A.evBadgeInfo(id) : null; return `<div class="evbg"><span>${F ? F.ic : E ? E[1] : '🏅'}</span><b>${esc(F ? F.n : E ? E[2] : k)}</b><small>${y}</small></div>`; }).join('')}</div>` : '<p class="mute">Chưa có huy hiệu sự kiện nào.</p>'}`;
    return;
  }
  evCheck(e);
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['event', 'Sự kiện']], title: `${e.ic} ${e.n} ${e.year}`, sub: `${dm(e.a)} – ${dm(e.b)} · ${e.sub}. ${e.on ? 'Đang diễn ra.' : 'Chưa bắt đầu: bạn có thể xem trước bộ từ.'}` });
  const t = evTasks(e), got = (P.evb || {})[e.id];
  b.innerHTML = `<section class="quests"><div class="qh"><b>${got ? '🏅 Đã nhận huy hiệu sự kiện' : '🎯 Nhiệm vụ sự kiện'}</b><span class="mute">Huy hiệu giới hạn, không tính vào cấp bậc</span></div>${t.map(([ic, tx, v, need]) => `<div class="qrow${v >= need ? ' ok' : ''}"><span class="qi">${v >= need ? '✅' : ic}</span><span class="qt">${esc(tx)}</span><span class="qp">${A.bar(Math.min(v, need), need)}<b>${Math.min(v, need)}/${need}</b></span></div>`).join('')}</section>
    <div class="sec"><h2>Bộ từ sự kiện</h2>${e.on ? '<button class="btn" id="evq">Làm bài đố</button>' : ''}${(A.FESTS || []).some(f => f[0] === e.k) ? `<a class="chip" href="#lehoi-${e.k}">📚 Học đủ 24 từ có câu ví dụ ›</a>` : ''}</div>
    <div class="evwords">${e.words.map(([en, vn, emo]) => `<button class="evw" data-say="${esc(en)}"><span>${emo}</span><b>${esc(en)}</b><small>${esc(vn)}</small></button>`).join('')}</div><div id="evz"></div>`;
  const q = $('#evq', b); if (!q) return;
  q.onclick = () => {
    const z = $('#evz', b), qs = A.shuffle(e.words); let i = 0, ok = 0; z.scrollIntoView({ behavior: 'smooth' });
    const draw = () => {
      if (i >= qs.length) { const pass = ok / qs.length >= .8; if (pass) { evState(e.id).quiz = 1; A.addXP(15); } A.save(); evCheck(e); z.innerHTML = `<div class="result"><div class="big">${ok}/${qs.length}</div><p>${pass ? 'Đạt! Nhiệm vụ học từ đã xong.' : 'Cần đúng từ 80% (10/12). Thử lại nhé!'}</p><div class="row" style="justify-content:center"><a class="btn" href="#event-${e.k}">Xem nhiệm vụ</a></div></div>`; if (pass && A.confetti) A.confetti(z); return; }
      const w = qs[i], kind = i % 2, opts = A.shuffle([w, ...A.pick(e.words.filter(x => x[0] !== w[0]), 3)]);
      z.innerHTML = `<div class="prog-top" style="max-width:560px;margin:16px auto 10px"><span>${i + 1}/${qs.length}</span>${A.bar(i, qs.length)}</div><div class="dq">${kind ? `<button class="btn soft" data-say="${esc(w[0])}">${A.ic('speaker')} Nghe và chọn từ</button>` : `<h2>${w[2]} ${esc(w[1])}</h2>`}</div><div class="dopts">${opts.map(o => `<button class="opt" data-w="${esc(o[0])}">${esc(o[0])}</button>`).join('')}</div>`;
      if (kind) setTimeout(() => A.say(w[0]), 200);
      $('.dopts', z).onclick = ev => { const x = ev.target.closest('button'); if (!x || z._lk) return; z._lk = true; const r = x.dataset.w === w[0]; x.classList.add(r ? 'ok' : 'bad'); if (r) ok++; else A.miss && A.miss(w[0], w[1], 'event'); $$('.dopts button', z).forEach(y => y.dataset.w === w[0] && y.classList.add('ok')); A.say(w[0]); setTimeout(() => { z._lk = false; i++; draw(); }, r ? 800 : 1500); };
    };
    draw();
  };
});

/* ---------- huy hiệu nhiệm vụ đặc biệt ---------- */
const doneN = (P, pre) => Object.keys(P.done).filter(k => k.startsWith(pre)).length;
const MISSIONS = [
  ['pf1', 'Ngày hoàn hảo', 'Xong cả 3 nhiệm vụ trong 1 ngày', P => Object.keys(P.pf || {}).length >= 1],
  ['pf7', 'Bảy ngày hoàn hảo', 'Có 7 ngày hoàn hảo', P => Object.keys(P.pf || {}).length >= 7],
  ['pf30', 'Huyền thoại kỷ luật', 'Có 30 ngày hoàn hảo', P => Object.keys(P.pf || {}).length >= 30],
  ['q30', 'Thợ săn nhiệm vụ', 'Hoàn thành 30 nhiệm vụ ngày', P => (P.qtot || 0) >= 30],
  ['owl', 'Cú đêm', 'Học sau 22 giờ', P => !!(P.flags || {}).owl],
  ['early', 'Chim sớm', 'Học trước 7 giờ sáng', P => !!(P.flags || {}).early],
  ['place', 'Biết mình biết ta', 'Làm bài kiểm tra trình độ khi đã học từ 7 ngày', P => (P.placeD || 0) >= 7],
  ['ai5', 'Nhà hùng biện', 'Hoàn thành 5 buổi luyện nói với AI', P => (P.cnt.aitalk || 0) >= 5],
  ['books', 'Mọt sách nhí', 'Đọc xong cả 4 truyện tranh', P => doneN(P, 'kst:') >= 4],
  ['songs', 'Ca sĩ nhí', 'Hát cùng app 6 lần', P => (P.cnt.ksong || 0) >= 6],
  ['paint', 'Hoạ sĩ', 'Tô xong cả 3 bức tranh theo nhiệm vụ', P => doneN(P, 'kcolor:') >= 3],
  ['daily7', 'Thử thách bền bỉ', 'Hoàn thành Thử thách hôm nay 7 lần', P => doneN(P, 'daily:') >= 7],
  ['explore', 'Nhà thám hiểm', 'Học (có điểm XP) ở 10 mục khác nhau trong app', P => Object.keys(P.seenX || {}).length >= 10],
  ['zones', 'Đa năng', 'Học (có điểm XP) ở cả 3 khu trong cùng một ngày', P => Object.values(P.cd || {}).some(c => c && c.xk && c.xg && c.xi)],
  ['freeze', 'Giữ lửa', 'Được đóng băng chuỗi cứu một lần', P => ((P.freeze || {}).used || []).length >= 1],
  ['event1', 'Lễ hội đầu tiên', 'Nhận 1 huy hiệu sự kiện', P => Object.keys(P.evb || {}).length >= 1],
  ['event4', 'Mùa nào cũng học', 'Nhận 4 huy hiệu sự kiện', P => Object.keys(P.evb || {}).length >= 4],
  ['fix20', 'Sửa sai', 'Luyện lại và gỡ 20 lượt từ hay sai', P => (P.cnt.fixed || 0) >= 20]];
MISSIONS.forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
/* 4.2.1-beta.12: tên + hình huy hiệu sự kiện cho tab Huy hiệu (v-acct) */
A.evInfo2 = id => { const [, k, y] = String(id).split('_'), E = EVENTS.find(z => z[0] === k), F = A.evBadgeInfo ? A.evBadgeInfo(id) : null; return { ic: F ? F.ic : E ? E[1] : '🏅', n: F ? F.n : E ? E[2] : k, y: y || '' }; };
const oHit = A.hit; A.hit = w => { try { const P = A.P(); P.cnt.fixed = (P.cnt.fixed || 0) + 1; } catch (e) { } oHit && oHit(w); };
const RANKS = [[0, '🌱', 'Seedling', 'Mầm non'], [3, '🌿', 'Sprout', 'Chồi non'], [6, '📗', 'Learner', 'Người học'], [10, '🗣', 'Speaker', 'Người nói'], [15, '🧭', 'Explorer', 'Nhà thám hiểm'], [20, '🎓', 'Scholar', 'Học giả'], [26, '🏅', 'Expert', 'Chuyên gia'], [32, '👑', 'Master', 'Bậc thầy']];
A.rank = () => { const n = Object.keys(A.P().badges).length; let k = 0; RANKS.forEach((r, i) => { if (n >= r[0]) k = i; }); return { k, n, r: RANKS[k], next: RANKS[k + 1] }; };

/* trang huy hiệu mới: cấp bậc + huy hiệu thường + nhiệm vụ đặc biệt + sự kiện */
A.route('badges', async view => {
  A.checkBadges(); const P = A.P(), R = A.rank(), mids = new Set(MISSIONS.map(m => m[0]));
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🏅 Huy hiệu & cấp bậc', sub: `${R.n}/${A.BADGES.length} huy hiệu · cấp bậc: ${R.r[1]} ${R.r[2]} (${R.r[3]})${R.next ? ` · còn ${R.next[0] - R.n} huy hiệu nữa lên ${R.next[2]}` : ''}` });
  const col = ['#2563eb', '#0d9488', '#7c3aed', '#ea580c', '#0891b2', '#ca8a04'];
  const card = ([id, name, desc], i) => `<div class="badge${P.badges[id] ? '' : ' off'}"><svg viewBox="0 0 64 64"><path d="M20 4h24l-6 18H26z" fill="${col[(i + 2) % 6]}"/><circle cx="32" cy="38" r="20" fill="${col[i % 6]}"/><circle cx="32" cy="38" r="14" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><path d="M32 28l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z" fill="#fff"/></svg><b>${esc(name)}</b><span>${esc(desc)}</span></div>`;
  b.innerHTML = `<div class="ranks">${RANKS.map((r, i) => `<div class="rk${i < R.k ? ' ok' : i === R.k ? ' cur' : ''}"><b>${r[1]}</b><span>${r[2]}</span><small>${r[3]} · ${r[0]}+</small></div>`).join('')}</div>
    <div class="sec"><h2>🎯 Nhiệm vụ đặc biệt</h2></div><div class="badges">${A.BADGES.filter(x => mids.has(x[0])).map(card).join('')}</div>
    <div class="sec"><h2>🎊 Huy hiệu sự kiện</h2><a class="chip" href="#event">Xem sự kiện</a></div>${Object.keys(P.evb || {}).length ? `<div class="evbadges">${Object.keys(P.evb).map(id => { const [, k, y] = id.split('_'), E = EVENTS.find(z => z[0] === k), F = A.evBadgeInfo ? A.evBadgeInfo(id) : null; return `<div class="evbg"><span>${F ? F.ic : E ? E[1] : '🏅'}</span><b>${esc(F ? F.n : E ? E[2] : k)}</b><small>${y}</small></div>`; }).join('')}</div>` : `<p class="mute">Chưa có. ${A.activeEvents().length ? `Đang có sự kiện <a href="#event-${A.activeEvents()[0].k}">${esc(A.activeEvents()[0].n)}</a>.` : ''}</p>`}
    <div class="sec"><h2>🏆 Huy hiệu học tập</h2></div><div class="badges">${A.BADGES.filter(x => !mids.has(x[0])).map(card).join('')}</div>`;
});

/* ---------- gắn vào trang chủ + ghi nhận mục đã mở / khu đã học ---------- */
let booted = false;
const oRender = A.render;
A.render = async function () {
  if (!booted) { booted = true; try { freezeCheck(); cd(); } catch (e) { } }
  const r = await oRender.apply(this, arguments);
  try {
    const cur = A.current || {}, P = A.P(); P.seen = P.seen || {}; if (cur.name) P.seen[cur.name] = 1;
    /* 4.1.0: mở xem trang không còn mở thành tựu. Bảng khen chỉ tính khi bé đã học từ 3 ngày */
    if (cur.name === 'kreport' && Object.keys(P.days || {}).length >= 3 && !(P.flags || {}).krep) { P.flags = P.flags || {}; P.flags.krep = 1; A.save(); }
    if (cur.name === 'home') homeInject();
    checkQuests();
  } catch (e) { }
  return r;
};
function homeInject() {
  const v = $('#view'), hero = $('.hero', v); if (!hero || $('.hq2', v)) return;
  const R = A.rank(), P = A.P(), F = P.freeze || { held: 0 };
  hero.insertAdjacentHTML('afterend', `<div class="rankbar"><a class="chip" href="#badges">${R.r[1]} ${R.r[2]} · ${R.n} huy hiệu</a><a class="chip" href="#badges" title="Lượt đóng băng chuỗi: tự dùng khi lỡ 1 ngày">🧊 ${F.held} lượt đóng băng</a><a class="chip" href="#event">🎊 Sự kiện</a></div>${A.eventBanner()}<div class="hq2">${A.questCard()}<section class="quests"><div class="qh"><b>📅 5 tuần gần nhất</b><span class="mute">🔥 ${A.streak()} ngày liên tiếp · dài nhất ${P.streak.best || 0}</span></div>${A.heatmap(35)}<p class="mute" style="margin:8px 0 0;font-size:12px">Ô viền vàng: ngày hoàn hảo · ô xanh nhạt: dùng đóng băng</p></section></div>`);
}
})();
