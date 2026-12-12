/* 3.2.0: trình độ riêng của từng người học (trong hồ sơ) → từ mới mỗi ngày, thử thách, trò chơi, gợi ý luyện tập theo trình độ. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const VL = () => A.VL || [0, 1, 2, 3, 5];
A.LEVELS = [
  { kid: true, idx: -1, label: 'Bé · Mầm & Nhí', cefr: 'Pre-Starters', emo: '🐣', sub: 'khoảng 3–6 tuổi: nghe, nhìn hình, bắt chước' },
  { kid: true, idx: 0, label: 'Bé · Starters', cefr: 'Pre A1', emo: '🌱', sub: 'khoảng 6–8 tuổi, mới làm quen' },
  { kid: true, idx: 1, label: 'Bé · Movers', cefr: 'A1', emo: '🌿', sub: 'khoảng 8–10 tuổi' },
  { kid: true, idx: 2, label: 'Bé · Flyers', cefr: 'A2', emo: '🌳', sub: 'khoảng 9–12 tuổi' },
  { kid: false, idx: 0, label: 'A1 · Mới bắt đầu', cefr: 'A1', emo: '1️⃣', sub: 'chào hỏi, câu rất đơn giản' },
  { kid: false, idx: 1, label: 'A2 · Sơ cấp', cefr: 'A2', emo: '2️⃣', sub: 'giao tiếp đời thường cơ bản' },
  { kid: false, idx: 2, label: 'B1 · Trung cấp', cefr: 'B1', emo: '3️⃣', sub: 'tự tin đi làm, du lịch; IELTS ~4.5–5.5' },
  { kid: false, idx: 3, label: 'B2 · Trung cấp cao', cefr: 'B2', emo: '4️⃣', sub: 'IELTS ~6.0–6.5' },
  { kid: false, idx: 4, label: 'C1 · Nâng cao', cefr: 'C1', emo: '5️⃣', sub: 'IELTS 7.0+' }];
A.myLevel = (P = A.P()) => {
  const l = P.lvl || (P.place ? { kid: P.place.kid, idx: Math.max(0, P.place.idx) } : null); if (!l) return null;
  const L = A.LEVELS.find(x => x.kid === !!l.kid && x.idx === l.idx); return L ? Object.assign({}, L, { spec: !!l.spec, nw: l.nw || (l.kid && l.idx < 0 ? 5 : 10) }) : null;
};
const seedR = s => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const hash = t => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) % 1e9; return h; };

/* bộ từ theo trình độ: dùng cho từ mới, thử thách, từ của ngày */
A.levelWords = (l = A.myLevel()) => {
  const out = [];
  if (l && l.kid) return A.kidPool ? A.kidPool(l.idx) : out;
  if (!D.vocab) return out;
  const idx = l ? l.idx : 1;
  /* 4.1.0: chọn từ theo cấp CEFR thật của từng từ (data/cefr.js), lấy ở mọi chủ đề: từ đúng cấp của bạn (cur) + từ cấp ngay dưới để ôn.
     C2 tính như C1. Từ chuyên ngành chỉ khi bật "từ chuyên ngành". Chưa tải được cấp CEFR thì dùng cách cũ (theo cấp của kho từ). */
  if (D.cefr && A.cefrOf) {
    const want = idx + 1;
    D.vocab.levels.forEach((L, li) => { if (li === 4 && !(l && l.spec)) return; L.t.forEach((t, ti) => t.w.forEach((w, wi) => {
      if (!w[0] || !w[3]) return;
      let cur = li === 4;
      if (li !== 4) { const c = A.cefrOf(li, ti, wi), x = c ? Math.min(5, c.lv) : [1, 2, 3, 4, 4, 5][li]; if (x !== want && x !== want - 1) return; cur = x === want; }
      out.push({ id: `v:${li}.${ti}.${wi}`, w: w[0], ipa: w[1], pos: w[2], vn: w[3], ex: w[6], exvn: w[7], cur });
    })); });
    return out;
  }
  const lv = [VL()[Math.max(0, idx - 1)], VL()[idx]]; if (l && l.spec) lv.push(4);
  [...new Set(lv)].forEach(li => D.vocab.levels[li].t.forEach((t, ti) => t.w.forEach((w, wi) => { if (w[0] && w[3]) out.push({ id: `v:${li}.${ti}.${wi}`, w: w[0], ipa: w[1], pos: w[2], vn: w[3], ex: w[6], exvn: w[7], cur: li === VL()[idx] || li === 4 }); })));
  return out;
};
A.levelNeed = async () => { const l = A.myLevel(); if (l && l.kid) await A.needKids(); else await A.need('vocab', 'cefr'); return l; };

/* từ của ngày theo trình độ */
A.wordOfDay = async () => { const l = await A.levelNeed(), pool = A.levelWords(l).filter(x => x.cur && x.ex); if (!pool.length) return null; return pool[(A.dayNum() * 7919 + hash(A.prof().id)) % pool.length]; };

/* ---------- từ mới hôm nay ---------- */
A.todayNew = async () => {
  const l = await A.levelNeed(), P = A.P(), k = A.dayKey(); P.nw = P.nw || {};
  if (!P.nw[k] || P.nw[k].lv !== (l ? (l.kid ? 'k' : 'a') + l.idx + (l.spec ? 's' : '') : '-')) {
    const pool = A.levelWords(l).filter(x => x.cur && !P.srs[x.id] && !P.known[x.id]), r = seedR(A.dayNum() + hash(A.prof().id));
    const pick = pool.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).slice(0, l ? l.nw : 10).map(x => x[1].id);
    P.nw[k] = { lv: l ? (l.kid ? 'k' : 'a') + l.idx + (l.spec ? 's' : '') : '-', ids: pick };
    Object.keys(P.nw).filter(d => d < A.dayKey(new Date(Date.now() - 14 * 864e5))).forEach(d => delete P.nw[d]); A.save();
  }
  return P.nw[k].ids;
};
A.route('newwords', async view => {
  await A.need('core'); const l = await A.levelNeed(); const ids = await A.todayNew(), P = A.P();
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '📘 Từ mới hôm nay', sub: l ? `${ids.length} từ chọn riêng cho trình độ ${l.label} của ${A.prof().name}. Lật thẻ, nghe, rồi chấm mức nhớ: thẻ sẽ tự quay lại trong Ôn tập.` : 'Chưa có trình độ: app đang chọn từ mức A2. Hãy đặt trình độ trong hồ sơ để từ hợp với bạn hơn.' });
  const learned = ids.filter(id => P.srs[id]).length;
  if (!ids.length) { b.innerHTML = '<div class="empty">Bạn đã học hết từ của trình độ này 🎉 Hãy nâng trình độ trong <a href="#hoso">Hồ sơ</a>.</div>'; return; }
  const cards = ids.map(A.cardOf).filter(Boolean).map(c => { const x = A.levelWords(l).find(y => y.id === c.id); return Object.assign({}, c, x && x.emo ? { emo: x.emo } : {}); });
  b.insertAdjacentHTML('beforebegin', `<div class="row" style="margin-bottom:10px"><span class="chip">${l ? esc(l.emo + ' ' + l.label) : 'A2 (mặc định)'}</span><span class="chip gray">Đã học ${learned}/${ids.length}</span><a class="chip gray" href="#hoso">Đổi trình độ / số từ mỗi ngày</a></div>`);
  if (learned >= ids.length) { b.innerHTML = `<div class="empty"><h2>Xong ${ids.length} từ mới hôm nay 🎉</h2><p>Mai có bộ từ mới. Giờ ôn lại hoặc làm Thử thách hôm nay nhé.</p><div class="row" style="justify-content:center"><a class="btn" href="#daily">⚡ Thử thách hôm nay</a><a class="btn ghost" href="#review">🔁 Ôn tập</a></div></div>`; return; }
  A.cards(b, cards, { newLimit: cards.length, back: 'home', allowAll: false });
  try { A.count('newword', 0); } catch (e) { }
});

/* ---------- hồ sơ người học ---------- */
A.route('hoso', async view => {
  const P = A.P(), pr = A.prof(), l = A.myLevel(), S = A.S();
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🎚 Trình độ & lộ trình', sub: 'Mỗi người học có trình độ riêng. App dựa vào đây để chọn từ mới mỗi ngày, thử thách, trò chơi, bài luyện nói và lộ trình gợi ý.' });
  const opt = L => `<button class="lvopt${l && l.kid === L.kid && l.idx === L.idx ? ' on' : ''}" data-k="${L.kid ? 1 : 0}" data-i="${L.idx}"><span>${L.emo}</span><b>${esc(L.label)}</b><small>${esc(L.sub)}</small></button>`;
  /* 4.0.0-beta.15: thẻ hồ sơ gọn trên điện thoại (ô tên không còn nằm dưới nút), ô tick cùng hàng với chữ, chọn trình độ / tick không nhảy lên đầu trang */
  const nP = A.profiles ? A.profiles().length : 1;
  const avt = A.avatar ? A.avatar(pr, 56) : `<span class="who" style="background:${esc(pr.color)};display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;font-size:22px">${esc((pr.name.trim()[0] || '?').toUpperCase())}</span>`;
  b.innerHTML = `<div class="panel pfc"><div class="pfrow">${avt}<label class="pfname"><span>Tên người học</span><input type="text" id="pn" value="${esc(pr.name)}" maxlength="30" autocomplete="off" enterkeyhint="done"></label><button type="button" class="btn ghost sm pfsw" id="sw">👥 Đổi / thêm người học${nP > 1 ? `<span class="pfn" title="${nP} người học trên máy này">${nP}</span>` : ''}</button></div>
    <p class="pflv"><span>Trình độ hiện tại</span><b>${l ? esc(l.emo + ' ' + l.label) : 'Chưa đặt'}</b>${P.place ? `<small>Bài kiểm tra ngày ${new Date(P.place.at).toLocaleDateString('vi')}: ${esc(P.place.lv)}</small>` : ''}</p></div>
    <div class="sec lvsec"><h2>Chọn trình độ</h2><a class="btn soft sm" href="#placement-new">🧭 Kiểm tra để app tự xếp</a></div>
    <h3 style="margin:6px 0">🧸 Trẻ em (Mầm & Nhí → Cambridge)</h3><div class="lvgrid">${A.LEVELS.filter(x => x.kid).map(opt).join('')}</div>
    <h3 style="margin:14px 0 6px">🎓 Học sinh lớn, người đi làm (CEFR)</h3><div class="lvgrid">${A.LEVELS.filter(x => !x.kid).map(opt).join('')}</div>
    <div class="panel pfset" style="margin-top:14px"><label class="pfopt"><span><b>Số từ mới mỗi ngày</b><small>Chọn theo trình độ ở trên</small></span><select id="nw">${[5, 8, 10, 15, 20].map(n => `<option${(l ? l.nw : 10) === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    ${l && l.kid ? '' : `<label class="pfchk"><input type="checkbox" id="spec"${l && l.spec ? ' checked' : ''}><span><b>Thêm từ chuyên ngành</b><small>Xây dựng, văn phòng… trộn vào từ mới mỗi ngày</small></span></label>`}</div>
    ${l ? `<div class="sec"><h2>Lộ trình cho trình độ này</h2></div><ol class="plan">${(A.planFor(l) || []).map(([h, t], k) => `<li><a href="#${h}"><span class="pn">${k + 1}</span>${esc(t)}<span class="mute">›</span></a></li>`).join('')}</ol>` : ''}`;
  /* vẽ lại trang mà giữ nguyên chỗ đang cuộn */
  const keep = () => { A._noScroll = true; const y = scrollY; return A.render().then(() => scrollTo(0, y)); };
  $('#pn', b).onchange = e => { const n = e.target.value.trim(); if (n) { A.renameProfile ? A.renameProfile(pr.id, n) : (pr.name = n); A.save(); A.paintTop(); A.toast('Đã đổi tên'); } };
  $('#pn', b).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  $('#sw', b).onclick = () => A.profileBox();
  $$('.lvopt', b).forEach(x => x.onclick = () => { P.lvl = Object.assign({}, P.lvl, { kid: x.dataset.k === '1', idx: +x.dataset.i }); if (P.lvl.kid) delete P.lvl.spec; A.save(); A.toast('Đã đặt trình độ: ' + A.myLevel().label); keep(); });
  $('#nw', b).onchange = e => { P.lvl = Object.assign({ kid: false, idx: 1 }, P.lvl, { nw: +e.target.value }); A.save(); A.toast('Mỗi ngày ' + e.target.value + ' từ mới (áp dụng từ ngày mai nếu hôm nay đã chọn từ)'); };
  if ($('#spec', b)) $('#spec', b).onchange = e => { P.lvl = Object.assign({ kid: false, idx: 1 }, P.lvl, { spec: e.target.checked }); A.save(); A.toast(e.target.checked ? 'Đã thêm từ chuyên ngành vào từ mới mỗi ngày' : 'Đã bỏ từ chuyên ngành'); };
});

/* nút người học ở góc phải → hồ sơ */
document.addEventListener('click', e => { if (e.target.closest('#who') && !A.S().multi) { e.stopImmediatePropagation(); A.go('hoso'); } }, true);
const oBox = A.profileBox;
A.profileBox = function () {
  oBox.apply(this, arguments);
  const box = $('#modal .box'); if (!box) return;
  const st = A.store();
  $$('[data-pid]', box).forEach(btn => { const l = A.myLevel(st.p[btn.dataset.pid] || {}); btn.insertAdjacentHTML('beforeend', `<span class="chip gray" style="margin-left:auto">${l ? esc(l.label) : 'chưa đặt trình độ'}</span>`); });
  box.insertAdjacentHTML('beforeend', '<p style="margin-top:10px"><a href="#hoso" data-close>🎚 Trình độ & lộ trình của người đang học</a></p>');
};

/* ---------- vòng quay & nhiệm vụ theo trình độ ---------- */
const kidWheel = [['#newwords', '📘 Từ mới', '#2563eb'], ['#kcount', '🔢 Đếm số', '#f59e0b'], ['#kstory', '📖 Truyện', '#7c3aed'], ['#ksong', '🎵 Bài hát', '#0d9488'], ['#kbubble', '🫧 Chữ cái', '#0ea5e9'], ['#kcolor', '🎨 Tô màu', '#16a34a'], ['#kgame', '🎈 Trò chơi', '#ea580c'], ['#cam', '🏆 Cambridge', '#1d4ed8']];
const adultWheel = l => l && l.idx >= 3 ? [['#newwords', '📘 Từ mới', '#2563eb'], ['#ir', '📖 Reading', '#0d9488'], ['#il', '🎧 Listening', '#0ea5e9'], ['#w2', '✍️ Writing', '#7c3aed'], ['#sp26', '🎤 Speaking', '#be123c'], ['#aitalk', '🤖 Nói với AI', '#0f766e'], ['#colo', '🔗 Collocation', '#ea580c'], ['#daily', '⚡ Thử thách', '#f59e0b']]
  : [['#newwords', '📘 Từ mới', '#2563eb'], ['#daily', '⚡ Thử thách', '#f59e0b'], ['#phr', '⭐ Câu hay', '#0ea5e9'], ['#dlg', '💬 Hội thoại', '#7c3aed'], ['#gram', '📐 Ngữ pháp', '#16a34a'], ['#lis', '🎧 Nghe', '#0d9488'], ['#games', '⏱ Trò chơi', '#ea580c'], ['#aitalk', '🤖 Nói với AI', '#0f766e']];
A.wheelItems = () => { const l = A.myLevel(); return l && l.kid ? kidWheel : adultWheel(l); };

/* ---------- trang chủ: thanh trình độ ---------- */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try { kidFlag(); const n = (A.current || {}).name; if (n === 'home') await homeLevel(); if (n === 'games') gamesLevel(); if (n === 'progress') progMiss(); } catch (e) { }
  return r;
};
async function homeLevel() {
  const v = $('#view'), anchor = $('.rankbar', v) || $('.hero', v); if (!anchor || $('.lvbar', v)) return;
  const l = A.myLevel(), P = A.P();
  if (!l) { anchor.insertAdjacentHTML('afterend', `<div class="lvbar none"><span class="pe">🎚</span><div><b>${esc(A.prof().name)} chưa có trình độ</b><small>Đặt trình độ để app chọn từ mới, thử thách và bài luyện phù hợp.</small></div><div class="row"><a class="btn" href="#placement-new">🧭 Kiểm tra 10 phút</a><a class="btn ghost" href="#hoso">Tự chọn</a></div></div>`); return; }
  const ids = await A.todayNew(), done = ids.filter(id => P.srs[id]).length, plan = (A.planFor(l) || []).slice(0, 4);
  if ($('.lvbar', v)) return;
  anchor.insertAdjacentHTML('afterend', `<div class="lvbar"><a class="pe" href="#hoso" title="Đổi trình độ">${l.emo}</a><div style="min-width:0"><b>Trình độ: ${esc(l.label)}</b><small>Từ mới, thử thách và gợi ý đang theo trình độ này · <a href="#hoso">đổi</a>${P.place && !P.place.kid && !P.place.v && !l.kid ? ' · <a href="#placement-new">🧭 làm lại bài kiểm tra mới (chính xác hơn)</a>' : ''}</small><div class="lvsteps">${plan.map(([h, t]) => `<a href="#${h}">${esc(t)}</a>`).join('')}</div></div><a class="btn" href="#newwords">📘 Từ mới hôm nay ${done}/${ids.length}</a></div>`);
}
/* góc phụ huynh chỉ hiện khi có hồ sơ trẻ em */
function kidFlag() { const st = A.store(), has = A.profiles().some(p => { const l = A.myLevel(st.p[p.id]); return l && l.kid; }); document.documentElement.classList.toggle('nokid', !has); }
A.hasKidProfile = () => !document.documentElement.classList.contains('nokid');
/* trang Tiến độ: từ hay sai cho mọi người học */
function progMiss() {
  const v = $('#view'), k = $('.kpis', v); if (!k || $('.progmiss', v)) return;
  const miss = Object.entries(A.P().miss || {}).sort((a, b) => b[1].n - a[1].n).slice(0, 10);
  k.insertAdjacentHTML('afterend', `<div class="panel progmiss" style="margin-top:14px"><h3>🔁 Từ hay sai</h3>${miss.length ? `<div class="lvsteps">${miss.map(([w, m]) => `<a href="#search" title="${esc(m.vn || '')}">${esc(w)} · ${m.n}</a>`).join('')}</div>${miss.length >= 2 ? '<div class="row" style="margin-top:10px"><a class="btn sm" href="#missdrill">Luyện lại các từ này</a></div>' : ''}` : '<p class="mute">Chưa có từ nào. Từ trả lời sai trong Thử thách, trò chơi, bài kiểm tra sẽ hiện ở đây.</p>'}</div>`);
}
function gamesLevel() { const l = A.myLevel(), sel = $('#gl'); if (!l || l.kid || !sel || sel.dataset.lv) return; sel.dataset.lv = 1; sel.value = String(VL()[l.idx]); sel.dispatchEvent(new Event('change')); }
})();
