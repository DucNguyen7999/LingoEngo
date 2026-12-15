/* 4.0.0: sắp xếp lại app cho gọn.
   - Menu 4 nhóm: Hôm nay · Học · Luyện tập · Của tôi (ẩn khu không học, Phụ huynh chỉ khi có hồ sơ trẻ em).
   - Thanh dưới điện thoại: Hôm nay · Học · Luyện tập · Tiến độ · Cài đặt.
   - Trang chủ chỉ còn: lời chào + mục tiêu, "Hôm nay của bạn" (3 bước), khu học, 3 ô luyện thêm.
   - Trang mới #hoc (Học) và #luyen (Luyện tập) gom các mục rời. Tiến độ có thanh chuyển: Tổng quan · Huy hiệu · Thi đua · Mục tiêu · Sự kiện.
   Không đổi dữ liệu học (thta.v1) và không đụng đồng bộ. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const ZN = { kids: ['🧸', 'Trẻ em', 'kids', 'Bé 1–12 tuổi · Cambridge Starters → Flyers · SGK lớp 1–5'], gen: ['🎓', 'Phổ thông & Đi làm', 'book', '5.699 từ A1–C1 · giao tiếp · ngữ pháp · đọc nghe'], ielts: ['🎯', 'IELTS Academic', 'target', '4 kỹ năng · đề 2026 · máy tính band'] };
const zones = () => (A.myZones ? A.myZones() : ['kids', 'gen', 'ielts']);
const zon = z => zones().includes(z);
const kidLv = () => { try { if (A.isKid) return A.isKid(); const l = A.myLevel && A.myLevel(); return !!(l && l.kid); } catch (e) { return false; } };

/* nhóm của từng trang (để tô sáng menu) */
const LUYEN = ['luyen', 'daily', 'games', 'placement', 'missdrill', 'newwords'];
const ME = ['progress', 'badges', 'huyhieu', 'rank', 'goals', 'event'];
const HOC = ['hoc', 'map', 'online', 'lehoi', 'phatam'];
const groupOf = name => {
  const z = A.zoneOf(name); if (z) return z;
  if (LUYEN.includes(name)) return 'luyen'; if (ME.includes(name)) return 'progress'; if (HOC.includes(name)) return 'hoc';
  if (['info', 'caiapp'].includes(name)) return 'caidat';
  if (name === 'hoso') return 'taikhoan';
  return name;
};
/* 4.0.0-beta.15: tab 5 là Cài đặt (trước là "Tôi" → Tài khoản, trùng với ảnh đại diện). Tài khoản, Hồ sơ, Quản trị viên mở từ ảnh đại diện:
   ở các trang này không tab nào sáng, ảnh đại diện góc trên sáng viền. */
const ACCT = ['taikhoan', 'quantri'];
const tabOf = name => { const g = groupOf(name); return ['kids', 'gen', 'ielts', 'hoc', 'vocab', 'search'].includes(g) ? 'hoc' : ['luyen', 'aitalk', 'review'].includes(g) ? 'luyen' : ['progress', 'parent', 'nhiemvu'].includes(g) ? 'progress' : g === 'caidat' ? 'caidat' : ACCT.includes(g) ? '' : 'home'; };

/* 4.0.0-beta.9: cuối menu gọn: 1 thẻ tài khoản (ảnh, tên, email hoặc cấp bậc, trạng thái đồng bộ) + 1 hàng Thông tin · Cài app + bản quyền */
/* 4.0.0-beta.10: bỏ mục menu "Tài khoản" (trùng thẻ này); thẻ sáng lên khi đang ở trang Tài khoản */
A.sideAcct = (g = groupOf((A.current || {}).name || 'home')) => {
  let pr = {}; try { pr = A.prof() || {}; } catch (e) { }
  const f = A.fire || {}, u = f.on && f.user;
  let sub = '', st = '';
  if (u) { sub = esc(u.email || 'Đã đăng nhập'); st = `<span class="sst ok" title="Đã đăng nhập, tiến độ tự đồng bộ">${A.ic('cloudok')}</span>`; }
  else if (f.on) { sub = 'Chưa đăng nhập'; st = `<span class="sst" title="Chưa đăng nhập, tiến độ chỉ lưu trên máy này">${A.ic('cloud')}</span>`; }
  else { try { sub = esc(A.rankText()); } catch (e) { sub = 'Tài khoản'; } }
  return `<a class="sacct" href="#taikhoan"${g === 'taikhoan' ? ' aria-current="page"' : ''} title="Hồ sơ người học${u ? ' · ' + esc(u.email || '') : ''}">${A.avatar ? A.avatar(pr, 34) : ''}<span class="stx"><b>${esc(pr.name || 'Tài khoản')}</b><small>${sub}</small></span>${st}</a>`;
};
window.addEventListener('le-fire-user', () => document.querySelectorAll('#side .sacct').forEach(el => { el.outerHTML = A.sideAcct(); }));
A.paintNav = function (name) {
  const z = A.zoneOf(name) || ''; document.body.className = z ? 'zone-' + z : '';
  const g = groupOf(name);
  const S = [['home', 'Hôm nay', 'home'], ['review', 'Ôn tập', 'review'], ['sep', 'Học'],
    ...['kids', 'gen', 'ielts'].filter(zon).map(k => [k, ZN[k][1], ZN[k][2]]),
    ...(zon('gen') ? [['vocab', 'Từ vựng theo chủ đề', 'book']] : []), ['search', 'Tra cứu', 'search'], ['hoc', 'Tất cả mục học', 'map'],
    ['sep', 'Luyện tập'], ['luyen', 'Luyện tập & trò chơi', 'game'], ['aitalk', 'Luyện nói với AI', 'chat'],
    ['sep', 'Của tôi'], ['nhiemvu', 'Nhiệm vụ & EXP', 'target'], ['progress', 'Tiến độ & thành tích', 'chart'], ...(A.hasKidProfile && A.hasKidProfile() ? [['parent', 'Phụ huynh', 'kids']] : []), ['caidat', 'Cài đặt', 'gear']];
  $('#side').innerHTML = S.map(([k, t, i]) => k === 'sep' ? `<div class="sep">${t}</div>` : `<a href="#${k}"${k === g ? ' aria-current="page"' : ''}>${A.ic(i)}${t}</a>`).join('') + `<div class="sidecr">${A.sideAcct(g)}<div class="slinks"><a href="#info">${A.ic('info')}Thông tin</a><a href="#caiapp">${A.ic('inst')}Cài app</a></div><p class="scopy">© 2026 Duc Nguyen. All rights reserved.</p></div>`;
  const T = [['home', 'Hôm nay', 'home'], ['hoc', 'Học', 'book'], ['luyen', 'Luyện tập', 'game'], ['progress', 'Tiến độ', 'chart'], ['caidat', 'Cài đặt', 'gear']], t = tabOf(name);
  $('#tabs').innerHTML = T.map(([k, tt, i]) => `<a href="#${k}"${k === t ? ' aria-current="page"' : ''}>${A.ic(i)}${tt}</a>`).join('');
  const w = $('#who'); if (w) w.classList.toggle('cur', ACCT.includes(g));
};

/* 4.1.1: chừa đúng chỗ dưới cùng trang cho thanh tab nổi trên điện thoại (thanh cao hơn khi máy có thanh điều hướng hay chữ hệ thống lớn),
   để dòng bản quyền và nút cuối trang không bị che: --tabc = khoảng thanh tab chiếm từ mép dưới màn hình */
const tabsCover = () => {
  const t = document.getElementById('tabs'); if (!t) return;
  const r = t.getBoundingClientRect(), on = r.height > 0 && getComputedStyle(t).display !== 'none';
  const c = on ? Math.max(0, Math.round(window.innerHeight - r.top)) : 0;
  if (c !== tabsCover.c) { tabsCover.c = c; document.documentElement.style.setProperty('--tabc', c + 'px'); }
};
window.addEventListener('resize', tabsCover); window.addEventListener('orientationchange', () => setTimeout(tabsCover, 300));
if (window.ResizeObserver) { const t = document.getElementById('tabs'); if (t) new ResizeObserver(tabsCover).observe(t); }
setTimeout(tabsCover, 0);

const tile = (h, e, t, en, extra = '') => `<a class="card hcard" href="#${h}"><span class="tab"></span><div class="hrow"><span class="hic">${e}</span><div><h3>${esc(t)}</h3><span class="en">${esc(en)}</span></div></div>${extra}</a>`;

/* ---------- Học: mọi khu + công cụ ---------- */
A.route('hoc', async view => {
  await A.need('core'); const C = D.core.cnt;
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '📚 Học', sub: 'Chọn khu học của bạn, hoặc dùng các công cụ chung.' });
  const mine = ['kids', 'gen', 'ielts'].filter(zon), other = ['kids', 'gen', 'ielts'].filter(z => !zon(z));
  b.innerHTML = `<h2 class="hubh">Khu học của bạn</h2><div class="grid hubgrid">${mine.map(z => tile(z, ZN[z][0], ZN[z][1], ZN[z][3])).join('')}</div>
  <h2 class="hubh">Công cụ chung</h2><div class="grid hubgrid">
    ${zon('gen') ? tile('vocab', '📘', 'Từ vựng theo chủ đề', `${C.words.toLocaleString('vi')} từ · ${C.topics} chủ đề · lọc A1 → C1`) : ''}
    ${tile('search', '🔎', 'Tra cứu', `${C.search.toLocaleString('vi')} mục: từ, câu, mẫu câu`)}
    ${tile('phatam', '🗣', 'Bảng phát âm', '44 âm IPA · từ ví dụ · mẹo cho người Việt · luyện cặp âm')}
    ${tile('lehoi', '🎉', 'Từ vựng theo dịp lễ', '19 dịp: Tết, Trung thu, Giáng sinh, Halloween… · 456 từ có câu ví dụ')}
    ${tile('online', '🌐', 'Học online', 'Kênh, trang học miễn phí chọn lọc')}
    ${tile('map', '🗺', 'Bản đồ học', 'Mọi hạng mục trên một trang')}</div>
  ${other.length && !kidLv() ? `<p class="mute small" style="margin-top:16px">Khu khác: ${other.map(z => `<a href="#${z}">${ZN[z][0]} ${ZN[z][1]}</a>`).join(' · ')} · <a href="#dangky">đổi khu học</a></p>` : ''}`;
});

/* ---------- Luyện tập ---------- */
A.route('luyen', async view => {
  const P = A.P(), due = A.dueIds().length, dDone = !!P.done['daily:' + A.dayKey()], kid = kidLv();
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '🎮 Luyện tập', sub: 'Luyện mỗi ngày, chơi trò chơi, nói với AI và kiểm tra trình độ.' });
  b.innerHTML = `<h2 class="hubh">Mỗi ngày</h2><div class="grid hubgrid">
    ${tile('newwords', '📘', 'Từ mới hôm nay', 'Từ chọn theo trình độ của bạn')}
    ${tile('review', '🔁', 'Ôn tập', due ? `${due} thẻ đến hạn ôn` : 'Chưa có thẻ đến hạn')}
    ${tile('daily', '⚡', 'Thử thách hôm nay', dDone ? 'Đã xong hôm nay ✓ · làm lại để luyện' : '8 câu trộn · +30 XP')}</div>
  <h2 class="hubh">Trò chơi</h2><div class="grid hubgrid">
    ${kid || zon('kids') ? tile('kplay', '🎪', 'Khu vui chơi của bé', 'Đếm số · bong bóng chữ · tô màu · sticker') + tile('kgame', '🎈', 'Trò chơi cho bé', 'Nghe chọn hình · lật thẻ · xếp chữ') + tile('kpuzzle', '🧩', 'Câu đố hình', 'Tìm đồ vật · xếp thứ tự · ghép hình') : ''}
    ${!kid ? tile('games', '⏱', 'Trò chơi từ vựng', 'Đua 60 giây · ghép cặp · nghe nhanh') : ''}
    <button class="card hcard" id="lSpin"><span class="tab"></span><div class="hrow"><span class="hic">🎡</span><div><h3>Vòng quay học tập</h3><span class="en">Không biết học gì? Quay thử!</span></div></div></button></div>
  <h2 class="hubh">Nói & kiểm tra</h2><div class="grid hubgrid">
    ${tile('aitalk', '🤖', 'Luyện nói với AI', kid ? `${A.aiTopics ? A.aiTopics().length : 12} chủ đề cho bé · nói chuyện với bạn thú, robot…` : `${A.aiTopics ? A.aiTopics().length : 42} tình huống · sửa câu · chấm điểm`)}
    ${tile('placement', '🧭', P.place ? 'Lộ trình ' + P.place.lv : 'Kiểm tra trình độ', P.place ? 'Xem lại hoặc làm lại bài kiểm tra' : '10 phút · gợi ý lộ trình riêng')}
    ${tile('missdrill', '🎯', 'Luyện lại từ hay sai', 'Trả lời đúng thì từ rời danh sách')}</div>`;
  $('#lSpin', b).onclick = () => A.spinWheel();
});

/* ---------- 4.2.1-beta.12: thẻ "Hôm nay của bạn" gọn, có 3 tab Ngày / Tuần / Tháng (xem còn gì chưa xong) và học bù ngày đã lỡ ---------- */
const DN7 = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const mRow = m => { const vv = Math.min(m.v, m.need), pc = m.ok ? 100 : Math.round(100 * vv / m.need); return `<a class="htm${m.ok ? ' ok' : ''}" href="${m.href}"><span class="htm-e" aria-hidden="true">${m.ok ? '✓' : m.ic}</span><span class="htm-t"><b>${esc(m.tx)}</b><span class="apb"><i style="width:${pc}%"></i></span></span><em>${m.ok ? '✓' : `${vv.toLocaleString('vi')}/${m.need.toLocaleString('vi')}`}</em></a>`; };
const mList = L => { const left = L.filter(m => !m.ok), done = L.filter(m => m.ok); return `${left.map(mRow).join('')}${done.length ? `<p class="htm-d"><b>✓ Đã xong ${done.length}:</b> ${done.map(m => `<span>${esc(m.tx)}</span>`).join(' · ')}</p>` : ''}`; };
const mkHint = (P, miss) => {
  if (!miss) return '';
  const I = A.mkInfo(P);
  if (I.ok) return `<p class="htmk ok">${kidLv() ? '🩹 Hôm nay bé đã học gấp đôi mục tiêu: chạm vào một ngày' : '🩹 Hôm nay bạn đã học gấp đôi mục tiêu: chạm vào một ngày'} <b>✗</b> để học bù (tính cho nhiệm vụ "Học N ngày").</p>`;
  if (I.used) return '<p class="htmk">🩹 Hôm nay đã học bù 1 ngày. Mai bù tiếp được.</p>';
  return `<p class="htmk">🩹 <b>Học bù</b>: đạt ${I.need} XP hôm nay (gấp đôi mục tiêu, đang ${I.tx}) để bù 1 ngày đã lỡ trong tháng.</p>`;
};
A.homeToday = (steps, next) => {
  const P = A.P(), t = A.dayKey(), Q = A.questState ? A.questState() : { qs: [], n: 0 }, W = A.weekMissions ? A.weekMissions(P) : null, M = A.monthMissions ? A.monthMissions(P) : null;
  let cur = 'day'; try { cur = sessionStorage.getItem('le.htd') || 'day'; } catch (e) { }
  if ((cur === 'week' && !W) || (cur === 'month' && !M)) cur = 'day';
  const won = Q.n >= 3;
  const day = `<div class="htsteps">${steps.map(([h, e, tt, sub, ok], i) => `<a class="htst${ok ? ' ok' : ''}${next && next[0] === h ? ' nx' : ''}" href="#${h}"><span class="htst-e" aria-hidden="true">${ok ? '✓' : e}</span><b>${tt}</b><small>${esc(sub)}</small></a>`).join('')}</div>
    ${Q.qs.length ? `<a class="htq${won ? ' won' : ''}" href="#nhiemvu" data-nvt="day"><span class="htq-h"><b>${won ? '⭐ Ngày hoàn hảo!' : `🎯 Nhiệm vụ ${Q.n}/3`}</b><small>${won ? 'Đã nhận +20 XP và EXP thưởng' : `còn ${A.questLeft ? A.questLeft() : ''}`}</small></span><span class="htq-l">${Q.qs.map(([id, ic, tx, need, href, v]) => { const ok = v >= need, vv = Math.min(v, need); return `<span class="htq-c${ok ? ' ok' : ''}" title="${esc(tx)}"><span><i aria-hidden="true">${ok ? '✓' : ic}</i> ${esc(id === 'xp' ? need + ' XP' : (A.questShort && A.questShort(id)) || tx)}</span><em>${ok ? 'Xong' : `${vv}/${need}`}</em></span>`; }).join('')}</span></a>` : ''}`;
  let week = '', month = '';
  if (W) {
    const strip = W.D.map((k, i) => { const st = (P.days || {})[k] > 0 ? 'ok' : (P.mk || {})[k] ? 'mk' : k === t ? 'td' : k > t ? 'fu' : A.canMakeUp(k, P) ? 'ms' : 'no';
      const ic = st === 'ok' ? '✓' : st === 'mk' ? '🩹' : st === 'ms' || st === 'no' ? '✗' : st === 'td' ? '•' : '';
      return `<${st === 'ms' ? `button type="button" data-mk="${k}"` : 'span'} class="htw ${st}" title="${DN7[i]} ${k.slice(8)}/${k.slice(5, 7)}"><small>${DN7[i]}</small><b>${+k.slice(8)}</b><i>${ic}</i></${st === 'ms' ? 'button' : 'span'}>`; }).join('');
    const wn = W.list.filter(m => m.ok).length, miss = W.D.some(k => k < t && A.canMakeUp(k, P));
    week = `<p class="htp-h"><b>📅 Tuần này · ${wn}/${W.list.length} nhiệm vụ</b><small>còn ${A.leftWeek ? A.leftWeek() : ''}</small><a href="#nhiemvu" data-nvt="week">Xem ›</a></p><div class="htwk">${strip}</div>${mkHint(P, miss)}<div class="html">${mList(W.list)}</div>`;
  }
  if (M) {
    const mn = M.list.filter(m => m.ok).length, past = M.D.filter(k => k < t), stud = M.D.filter(k => A.studiedDay(P, k)).length, mkN = M.D.filter(k => (P.mk || {})[k]).length;
    const miss = past.filter(k => A.canMakeUp(k, P)), last = miss[miss.length - 1], I = A.mkInfo(P);
    month = `<p class="htp-h"><b>🗓 Tháng ${M.mo} · ${mn}/${M.list.length} nhiệm vụ</b><small>còn ${A.leftMonth ? A.leftMonth() : ''}</small><a href="#nhiemvu" data-nvt="month">Xem ›</a></p>
      <p class="htmo">📅 Đã học <b>${stud}</b> ngày${mkN ? ` (${mkN} ngày học bù)` : ''} · lỡ ${miss.length} ngày${last && I.ok ? ` <button type="button" class="btn sm" data-mk="${last}">🩹 Bù ngày ${+last.slice(8)}/${+last.slice(5, 7)}</button>` : ''}</p>${I.ok ? '' : mkHint(P, miss.length)}<div class="html">${mList(M.list)}</div>`;
  }
  const tab = (id, ic, nm, n, z) => `<button type="button" role="tab" class="htt${n >= z ? ' done' : ''}" data-htd="${id}" aria-selected="${id === cur}"><span aria-hidden="true">${ic}</span>${nm}<em>${n}/${z}</em></button>`;
  return `<section class="today htd" aria-label="Hôm nay của bạn"><div class="htabs" role="tablist" aria-label="Hôm nay của bạn">${tab('day', '☀️', 'Hôm nay', Q.n, 3)}${W ? tab('week', '📅', 'Tuần', W.list.filter(m => m.ok).length, W.list.length) : ''}${M ? tab('month', '🗓', 'Tháng', M.list.filter(m => m.ok).length, M.list.length) : ''}</div>
    <div class="htp" data-htp="day"${cur === 'day' ? '' : ' hidden'}>${day}</div>${W ? `<div class="htp" data-htp="week"${cur === 'week' ? '' : ' hidden'}>${week}</div>` : ''}${M ? `<div class="htp" data-htp="month"${cur === 'month' ? '' : ' hidden'}>${month}</div>` : ''}</section>`;
};
document.addEventListener('click', e => {
  const tb = e.target.closest('[data-htd]');
  if (tb) { const id = tb.dataset.htd, s = tb.closest('.htd'); try { sessionStorage.setItem('le.htd', id); } catch (x) { } s.querySelectorAll('[data-htd]').forEach(b => b.setAttribute('aria-selected', String(b === tb))); s.querySelectorAll('[data-htp]').forEach(p => { p.hidden = p.dataset.htp !== id; }); return; }
  const nv = e.target.closest('.htd [data-nvt]'); if (nv) { try { sessionStorage.setItem('le.nvtab', nv.dataset.nvt); } catch (x) { } return; }
  const mk = e.target.closest('.htd [data-mk]');
  if (mk) {
    const k = mk.dataset.mk, I = A.mkInfo(), d = `${+k.slice(8)}/${+k.slice(5, 7)}`;
    if (A.makeUp(k)) { A.toast(`🩹 Đã học bù ngày ${d}: tính vào nhiệm vụ "Học N ngày" của tuần và tháng`); A._noScroll = true; A.render(); }
    else A.toast(I.used ? 'Hôm nay đã học bù 1 ngày rồi. Mai bù tiếp nhé.' : `Học thêm ${Math.max(0, I.need - I.tx)} XP hôm nay (đủ gấp đôi mục tiêu ngày) để bù ngày ${d}.`);
  }
});

/* ---------- Trang chủ: dựng lại gọn ---------- */
const oHome = A.routes.home;
A.route('home', async view => {
  await oHome(view);
  const P = A.P(), l = A.myLevel && A.myLevel(), dDone = !!P.done['daily:' + A.dayKey()], due = A.dueIds().length;
  let nw = [], nwDone = 0; try { nw = await A.todayNew(); nwDone = nw.filter(id => P.srs[id] || P.known[id]).length; } catch (e) { }
  const hero = $('.hero', view); if (!hero) return;
  /* lời chào: thêm dòng trình độ, nút chính = bước kế tiếp */
  const sub = $('.goal .mute', hero);
  if (sub) sub.insertAdjacentHTML('beforeend', `<br>${l ? `Trình độ ${esc(l.emo || '')} ${esc(l.label)}` : 'Chưa đặt trình độ'}${A.myBand && A.myBand() && zon('ielts') ? ` · band mục tiêu ${esc(A.myBand())}` : ''} · <a href="#hoso">đổi</a>`);
  const steps = [['newwords', '📘', 'Từ mới', nw.length ? `${nwDone}/${nw.length} từ` : 'Hết từ mới ở cấp này', nw.length && nwDone >= nw.length],
    ['review', '🔁', 'Ôn tập', due ? `${due} thẻ đến hạn` : 'Không có thẻ đến hạn', !due],
    ['daily', '⚡', 'Thử thách', dDone ? 'Đã xong ✓' : '8 câu · +30 XP', dDone]];
  const next = steps.find(s => !s[4]);
  const btn = $('.goal .row .btn', hero);
  if (btn) { btn.setAttribute('href', '#' + (next ? next[0] : 'luyen')); btn.innerHTML = next ? `${next[1]} ${next[0] === 'newwords' ? 'Học từ mới' : next[0] === 'review' ? `Ôn tập (${due})` : 'Làm thử thách'}` : '🎮 Luyện thêm'; }

  const fest = A.festNow && A.festNow();
  const today = A.homeToday(steps, next) + `
    ${(fest || (A.evHome && A.evHome())) ? '' : (A.eventBanner ? A.eventBanner() : '')}<i class="hq2" style="display:none"></i><i class="lvbar" style="display:none"></i>`;
  hero.insertAdjacentHTML('afterend', today);
  /* bỏ các khối trùng: đi nhanh tới, nhanh tay hôm nay; hàng ô nhỏ chỉ giữ Từ của ngày + AI + Trò chơi */
  $$('.sec', view).forEach(s => { const n = s.nextElementSibling; if (n && (n.classList.contains('jump') || n.classList.contains('grid'))) n.remove(); s.remove(); });
  const pr = $('.playrow', view);
  if (pr) {
    $$('.pc.daily,.pc.place,.pc.wk,.pc.spin', pr).forEach(x => x.remove());
    pr.insertAdjacentHTML('beforeend', `<a class="pc gm" href="#${kidLv() ? 'kplay' : 'games'}"><span class="pe">🎮</span><div><b>${kidLv() ? 'Khu vui chơi của bé' : 'Trò chơi'}</b><small>${kidLv() ? 'Đếm số · bong bóng chữ · tô màu' : 'Đua 60 giây · ghép cặp · nghe nhanh'}</small></div></a>`);
    pr.insertAdjacentHTML('beforebegin', '<h2 class="hubh">Luyện thêm</h2>');
  }
  const zn = $('.zones', view); if (zn) zn.insertAdjacentHTML('beforebegin', '<h2 class="hubh">Khu học</h2>');
});

/* ---------- đổi / thêm người học luôn dễ thấy (trước đây chỉ hiện khi bật "Nhiều người dùng chung máy") ---------- */
const oAdd = A.addProfile;
A.addProfile = function () { const r = oAdd.apply(this, arguments); try { A.S().multi = true; A.save(); } catch (e) { } return r; };

/* ---------- thanh chuyển trong nhóm "Tiến độ & thành tích" + thống kê nội dung ---------- */
const MET = [['progress', '📊 Tổng quan'], ['badges', '🏅 Thành tựu'], ['huyhieu', '🏵 Huy hiệu'], ['rank', '🏆 Thi đua'], ['goals', '⏰ Mục tiêu & nhắc'], ['event', '🎊 Sự kiện']];
function statsTable() {
  const C = (D.core || {}).cnt; if (!C) return '';
  const R = [['🧸 Trẻ em', [['Bé 1–6 tuổi (thẻ)', C.kids], ['Thiếu nhi 7–10 (thẻ)', C.jr], ['SGK lớp 1–5 (mục)', C.sgk], ['Cambridge Starters · Movers · Flyers', C.cam + ' cấp'], ['Truyện tranh · bài hát', '4 · 6']]],
    ['🎓 Phổ thông & Đi làm', [['Từ vựng A1–C1', C.words.toLocaleString('vi') + ' từ · ' + C.topics + ' chủ đề'], ['Câu hay dùng', C.phr], ['Hội thoại', C.dlg], ['Ngữ pháp · SGK 3–12 · bài tập', `${C.gram} · ${C.moet} · ${C.exam}`], ['Đọc · điền từ · nghe · phát âm', `${C.read} · ${C.cloze} · ${C.lis} · ${C.stress}`]]],
    ['🎯 IELTS Academic', [['Reading · Listening (đề)', `${C.ir} · ${C.il}`], ['Writing Task 1 · Task 2', `${C.w1} · ${C.w2}`], ['Speaking 2026 (nhóm · Part 1)', `${C.sp26} · ${C.p1}`], ['Speaking theo chủ đề · collocation', `${C.spk} · ${C.colo}`]]],
    ['🧰 Chung', [['Tra cứu', C.search.toLocaleString('vi') + ' mục'], ['Luyện nói với AI', A.AISCEN ? `${A.AISCEN.length} tình huống (${A.AISCEN.filter(s => s[6] === 'kid').length} cho trẻ em)` : '42 tình huống'], ['Thành tựu', A.achSets ? `${A.achSets().adult.length} người lớn · ${A.achSets().kid.length} trẻ em` : (A.BADGES || []).length], ['Hạng', `${(A.RANKS || []).length} hạng: Tân Binh → Huyền Thoại`]]]];
  return `<div class="scroll"><table class="stack stat"><tbody>${R.map(([g, L]) => `<tr class="sg"><th colspan="2">${g}</th></tr>${L.map(([t, n]) => `<tr><td>${esc(t)}</td><td class="num">${esc(String(n))}</td></tr>`).join('')}`).join('')}</tbody></table></div>`;
}
A.statsTable = statsTable;
/* 4.0.0-beta.10: nút quay về nhỏ ở đầu mỗi trang con + vuốt từ mép trái sang phải để quay về (app đã cài trên iPhone / iPad).
   Có trang trước trong app thì lùi lại đúng trang đó (như nút Back), không có thì về mục cha theo dòng đường dẫn. */
const ROOTS = ['home', 'hoc', 'luyen', 'progress', 'caidat', 'dangky']; /* beta.15: Tài khoản không còn là tab nên có nút Quay về */
const hist = [];
A.goBack = () => {
  if (hist.length > 1) { history.back(); return; }
  const cr = $$('#view nav.crumb a[href^="#"]'); A.go(cr.length ? cr[cr.length - 1].getAttribute('href').slice(1) : 'home');
};
/* 4.2.1-beta.11: người dùng: "làm đường dẫn trở về khi bấm vào bất kì tác vụ hay phần việc nào". Trang gốc (Học, Luyện tập, Tiến độ, Cài đặt)
   mở từ một nút trong trang (vd. ô chỉ số ở thẻ hồ sơ) cũng có nút Quay về; mở từ thanh dưới / menu bên / thanh trên thì không. */
const navIn = new Set();
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.closest('#side,#tabs,.top')) A._viaNav = a.getAttribute('href').slice(1) || 'home'; }, true);
function rootBack() {
  const cur = A.current || {}, h = cur.h, via = A._viaNav; A._viaNav = null;
  if (!h || cur.name === 'home' || cur.name === 'dangky') return false;
  const top = hist[hist.length - 1], prev = hist[hist.length - 2];
  if (via === h) { navIn.add(h); return false; }
  if (top === h) return !navIn.has(h) && hist.length > 1;
  if (prev === h) return !navIn.has(h) && hist.length > 2;
  navIn.delete(h); return hist.length >= 1;
}
const oPage = A.page;
A.page = function (view) {
  const b = oPage.apply(this, arguments);
  /* 4.1.0-beta.5: biểu tượng đầu tiêu đề tách riêng, để giao diện lễ (chữ tô màu chuyển sắc) không biến biểu tượng thành mảng màu */
  try { const h1 = $('.hd h1', view), t = h1 ? h1.textContent : ''; const m = t.match(/^((?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\u20E3|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?)*))\s*/u); if (m && h1.children.length === 0) h1.innerHTML = `<span class="h1e" aria-hidden="true">${m[1]}</span> ${esc(t.slice(m[0].length))}`; } catch (e) { }
  try {
    const n = (A.current || {}).name;
    if (n && (!ROOTS.includes(n) || rootBack())) {
      let nav = $('nav.crumb', view); if (!nav) { view.insertAdjacentHTML('afterbegin', '<nav class="crumb"></nav>'); nav = $('nav.crumb', view); }
      nav.insertAdjacentHTML('afterbegin', `<button type="button" class="bkb" aria-label="Quay về trang trước" title="Quay về (hoặc vuốt từ mép trái)">${A.ic('back')}<span>Quay về</span></button>`);
    }
  } catch (e) { }
  A._viaNav = null;
  return b;
};
document.addEventListener('click', e => { if (e.target.closest('.bkb')) { e.preventDefault(); A.goBack(); } });
/* vuốt từ mép trái: chỉ bật khi mở như app đã cài trên iPhone / iPad (Safari thường đã có sẵn cử chỉ này) */
if (window.navigator.standalone === true || A._swipeTest) {
  let on = false, sx = 0, sy = 0, ind = null;
  const show = dx => { if (!ind) { ind = document.createElement('div'); ind.className = 'swbk'; ind.innerHTML = A.ic('back'); document.body.appendChild(ind); } const p = Math.min(1, dx / 90); ind.style.transform = `translate(${Math.min(dx, 90) - 52}px,-50%)`; ind.style.opacity = p; ind.classList.toggle('go', dx >= 80); };
  const hide = () => { if (ind) { ind.remove(); ind = null; } };
  addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length !== 1 || t.clientX > 26) return; const n = (A.current || {}).name; if (ROOTS.includes(n) && hist.length < 2) return; on = true; sx = t.clientX; sy = t.clientY; }, { passive: true });
  addEventListener('touchmove', e => { if (!on) return; const t = e.touches[0], dx = t.clientX - sx, dy = Math.abs(t.clientY - sy); if (dy > 50 && dy > dx) { on = false; hide(); return; } if (dx > 6) { show(dx); if (ind) ind.style.top = t.clientY + 'px'; } }, { passive: true });
  const end = e => { if (!on) return; on = false; const t = e.changedTouches[0], dx = t.clientX - sx, dy = Math.abs(t.clientY - sy); hide(); if (dx >= 80 && dy < 70) A.goBack(); };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', () => { on = false; hide(); }, { passive: true });
}
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    { const h = (A.current || {}).h; if (h) { if (A._rep && hist.length) hist[hist.length - 1] = h; else if (hist.length > 1 && hist[hist.length - 2] === h) hist.pop(); else if (hist[hist.length - 1] !== h) hist.push(h); A._rep = false; if (hist.length > 60) hist.shift(); } }
    const cur = A.current || {}, n = cur.name, v = $('#view');
    if (MET.some(m => m[0] === n) && !(n === 'event' && (cur.args || []).length) && v && !$('.metnav', v)) {
      const hd = $('.hd', v); if (hd) hd.insertAdjacentHTML('afterend', `<nav class="zswitch metnav" aria-label="Tiến độ & thành tích">${MET.map(([k, t]) => `<a href="#${k}"${k === n ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`);
      $$('.crumb a[href="#home"]', v).forEach(a => { a.textContent = 'Hôm nay'; });
    }
    if (n === 'progress' && v && !$('.prq', v) && A.questCard) {
      const k = $('.kpis', v); const P = A.P();
      if (k) k.insertAdjacentHTML('afterend', `<div class="hq2 prq">${A.questCard()}<section class="quests calbox"><div class="qh"><b>📅 Lịch học</b><span class="mute">🔥 ${A.streak()} ngày liên tiếp · dài nhất ${P.streak.best || 0} · 🧊 ${(P.freeze || {}).held || 0} lượt đóng băng</span></div>${A.calendar ? A.calendar() : A.heatmap(35)}</section></div>`);
    }
    if (n === 'progress' && v && !$('.ibpart', v)) {
      const h = $$('.sec h2', v).find(x => /Theo từng phần|By section/.test(x.textContent)), sec = h && h.closest('.sec'), nx = sec && sec.nextElementSibling;
      if (sec && nx) { const d = document.createElement('details'); d.className = 'ib ibpart'; d.innerHTML = '<summary>Theo từng phần (mọi khu)</summary>'; sec.before(d); d.appendChild(nx); sec.remove(); }
    }
    if (n === 'info' && v && !$('.ibstat', v)) {
      await A.need('core'); const first = $('details.ib', v);
      if (first) first.insertAdjacentHTML('afterend', `<details class="ib ibstat"><summary>Thống kê nội dung</summary>${statsTable()}</details>`);
    }
    if (n === 'hoso' && v && !$('#sw', v) && !$('.swx', v)) { const row = $('.panel .row', v); if (row) { row.insertAdjacentHTML('beforeend', '<button class="btn ghost swx">👥 Đổi / thêm người học</button>'); $('.swx', v).onclick = () => A.profileBox(); } }
    if (v) $$('.crumb a[href="#home"]', v).forEach(a => { a.textContent = 'Hôm nay'; });
  } catch (e) { console.warn(e); }
  return r;
};
})();
