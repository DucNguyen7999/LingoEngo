/* Khu Phổ thông & Đi làm: từ vựng, câu hay dùng, hội thoại, ngữ pháp, ngữ pháp SGK, bài tập theo lớp, đọc hiểu, điền từ, phát âm, nghe hiểu. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const CR = [['home', 'Trang chủ'], ['gen', 'Phổ thông & Đi làm']];

/* ---------- từ vựng: thẻ công cụ theo CHỦ ĐỀ (ưu tiên), lọc theo cấp, có tìm kiếm ----------
   Mã tiến độ giữ nguyên v:<cấp>.<chủ đề>.<từ> (không đổi thứ tự dữ liệu) → tiến độ cũ vẫn đúng. */
const LVL = [['A1', '#16a34a'], ['A2', '#0891b2'], ['B1', '#2563eb'], ['B2', '#7c3aed'], ['CN', '#ea580c'], ['C1', '#be123c']];
const LVL_NAME = ['A1 · Cơ bản', 'A2 · Sơ cấp', 'B1 · Trung cấp', 'B2 · Trung cấp cao', 'Chuyên ngành', 'C1 · Nâng cao'];
const LVL_ORDER = [0, 1, 2, 3, 5, 4];   // hiển thị: A1 A2 B1 B2 C1 Chuyên ngành
const FAM = [
  ['talk', '👋', 'Giao tiếp & con người', 'People & communication', '0.0 0.1 0.4 1.13 2.0 2.1 2.28 2.29 3.11 0.25 1.30 1.39 1.40 2.39'],
  ['basic', '🧭', 'Số, thời gian & cơ bản', 'Numbers, time & basics', '0.2 0.3 0.8 0.17 1.1 1.16 3.8 3.9 0.18 0.19 0.20 0.21 0.22 1.43 2.34'],
  ['home', '🏠', 'Nhà cửa & sinh hoạt', 'Home & daily life', '0.9 0.11 0.14 0.15 1.0 1.19 1.24 1.29 2.11 2.26 2.30 1.35'],
  ['food', '🍜', 'Ăn uống & mua sắm', 'Food & shopping', '0.7 0.16 1.2 1.3 1.4 1.5 1.20 1.21 2.7 2.27'],
  ['go', '✈️', 'Đi lại, du lịch & thành phố', 'Travel & the city', '1.6 1.7 1.12 1.27 1.28 2.10 2.22 3.12 1.38'],
  ['life', '🌿', 'Thiên nhiên, sức khỏe & sở thích', 'Nature, health & hobbies', '0.10 1.8 1.9 1.10 1.11 1.22 1.23 1.25 1.26 2.9 2.12 2.13 2.25 3.13 1.34 1.36 1.37'],
  ['society', '🎓', 'Học tập, văn hóa & xã hội', 'Education, culture & society', '0.12 1.14 2.2 2.8 2.14 2.21 2.23 2.24 3.5 3.6 3.7 5.5 5.6 1.32 1.33 2.40 2.42 2.43 2.44'],
  ['work', '💼', 'Công việc & văn phòng', 'Work & the office', '0.13 1.15 2.3 2.4 2.5 3.1 3.2 3.4 4.23 4.26 4.27 5.10 1.31'],
  ['money', '💰', 'Kinh doanh, tài chính & kinh tế', 'Business, finance & economy', '2.6 3.0 3.3 4.11 4.24 4.25 5.7 2.41'],
  ['build', '🏗️', 'Xây dựng & kỹ thuật', 'Construction & engineering', '4.0 4.1 4.2 4.3 4.4 4.5 4.6 4.7 4.8 4.9 4.10 4.12 4.13 4.14 4.15 4.16 4.17 4.18 4.19 4.20 4.21 4.22'],
  ['words', '🔤', 'Động từ, tính từ & cụm động từ', 'Verbs, adjectives & phrasal verbs', '0.5 0.6 1.17 1.18 2.15 2.16 2.17 2.18 2.19 2.20 3.14 3.15 3.16 3.17 5.0 5.1 5.2 5.9 0.23 0.24 1.41 1.42 2.32 2.33 2.35 2.36 2.37 2.38 3.21 3.22'],
  ['academic', '🎯', 'Học thuật, lập luận & thành ngữ', 'Academic, argument & idioms', '3.10 3.18 5.3 5.4 5.8 2.31 3.19 3.20']
].map(([id, ico, vn, en, ids]) => ({ id, ico, vn, en, t: ids.split(' ').map(x => x.split('.').map(Number)) }));
A.vocabFam = FAM;
const famOf = (li, ti) => FAM.find(f => f.t.some(([a, b]) => a === li && b === ti));
const lvN = li => LVL[li][0] === 'CN' && A.lang && A.lang() === 'en' ? 'SP' : LVL[li][0];
const lvChip = li => `<span class="chip" style="background:${LVL[li][1]};color:#fff">${lvN(li)}</span>`;
/* 4.1.0: cấp CEFR thật của từng từ (data/cefr.js: CEFR-J Wordlist 1.5 + Octanove C1/C2; từ không có trong danh sách thì ước tính).
   Chủ đề hiện cấp theo từ bên trong (vd. "A2–B1"); lọc "Theo cấp độ" và từ mới mỗi ngày dùng cấp thật này. Mã tiến độ v:<cấp>.<chủ đề>.<từ> giữ nguyên. */
const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], CEFR_C = ['#16a34a', '#0891b2', '#2563eb', '#7c3aed', '#be123c', '#9d174d'];
const CEFR_NAME = ['A1 · Cơ bản', 'A2 · Sơ cấp', 'B1 · Trung cấp', 'B2 · Trung cấp cao', 'C1 · Nâng cao', 'C2 · Thành thạo'];
A.CEFR = CEFR;
A.cefrOf = (li, ti, wi) => { const s = D.cefr && D.cefr.v[li] && D.cefr.v[li][ti], ch = s ? s[wi] : ''; if (!ch) return null; const d = '123456'.indexOf(ch); return d >= 0 ? { lv: d + 1, rel: true } : { lv: 'abcdef'.indexOf(ch) + 1, rel: false }; };
A.cefrKey = id => { const m = /^v:(\d+)\.(\d+)\.(\d+)$/.exec(id); return m ? A.cefrOf(+m[1], +m[2], +m[3]) : null; };
const tlvC = {};
/* cấp của chủ đề: [thấp (tứ phân vị 1), giữa (trung vị), cao (tứ phân vị 3)] theo cấp của các từ */
A.topicCefr = (li, ti) => {
  const k = li + '.' + ti; if (tlvC[k]) return tlvC[k];
  const s = D.cefr && D.cefr.v[li] && D.cefr.v[li][ti]; if (!s) return null;
  const a = [...s].map(ch => { const d = '123456'.indexOf(ch); return d >= 0 ? d + 1 : 'abcdef'.indexOf(ch) + 1; }).filter(x => x > 0).sort((x, y) => x - y);
  if (!a.length) return null; const q = f => a[Math.min(a.length - 1, Math.floor(f * a.length))];
  return (tlvC[k] = [q(0.25), q(0.5), q(0.75)]);
};
/* cấp hiển thị gộp C2 vào C1 (app có 5 cấp A1 → C1) */
const tMid = (li, ti) => { const c = A.topicCefr(li, ti); return c ? Math.min(5, c[1]) : [1, 2, 3, 4, 4, 5][li]; };
const tChip = (li, ti) => {
  const c = A.topicCefr(li, ti); if (!c) return lvChip(li);
  const lo = Math.min(5, c[0]), hi = Math.min(5, c[2]), mid = Math.min(5, c[1]), txt = lo === hi ? CEFR[mid - 1] : CEFR[lo - 1] + '–' + CEFR[hi - 1];
  return `${li === 4 ? lvChip(4) + ' ' : ''}<span class="chip" style="background:${CEFR_C[mid - 1]};color:#fff" title="Cấp CEFR của các từ trong chủ đề">${txt}</span>`;
};
A.cefrTag = (li, ti, wi) => { const c = A.cefrOf(li, ti, wi); return c ? `<span class="cefrtag${c.rel ? '' : ' est'}" style="--cc:${CEFR_C[c.lv - 1]}" title="${c.rel ? 'Cấp CEFR theo danh sách chuẩn' : 'Cấp CEFR ước tính'}">${c.rel ? '' : '≈'}${CEFR[c.lv - 1]}</span>` : ''; };
const vCards = (li, ti) => D.vocab.levels[li].t[ti].w.map((w, i) => ({ id: `v:${li}.${ti}.${i}`, w: w[0], ipa: w[1], vn: w[3], ex: w[6], exvn: w[7], pos: w[2], df: w[4] }));
const isLearned = id => { const P = A.P(); return (P.srs[id] || [])[3] >= 1 || !!P.known[id]; };
const learnedIn = (li, ti) => D.vocab.levels[li].t[ti].w.filter((w, i) => isLearned(`v:${li}.${ti}.${i}`)).length;
let vIdx = null;
function vocabIndex() {
  if (vIdx) return vIdx; vIdx = [];
  D.vocab.levels.forEach((L, li) => L.t.forEach((t, ti) => t.w.forEach((w, i) => vIdx.push({ li, ti, i, w, en: A.norm(w[0]), vn: A.norm(w[3] + ' ' + w[5]), more: A.norm(w[4] + ' ' + w[6]) }))));
  return vIdx;
}
function topicCard(li, ti) {
  const t = D.vocab.levels[li].t[ti], n = learnedIn(li, ti), d = A.P().done[`vq:${li}.${ti}`];
  return `<a class="card" href="#vocab-${li}-${ti}"><span class="tab" style="background:${LVL[li][1]}"></span><div class="row" style="justify-content:space-between"><span>${tChip(li, ti)}</span>${d ? `<span class="chip ok">${d.best}/${d.total}</span>` : ''}</div><h3>${esc(t.vn)}</h3><span class="en">${esc(t.en)}</span><div class="foot">${A.bar(n, t.w.length)}<span>${n}/${t.w.length}</span></div></a>`;
}
A.route('vocab', async (view, args) => {
  await A.need('vocab', 'cefr'); const L = D.vocab.levels;
  if (args.length >= 2) return vocabTopic(view, +args[0], +args[1], args[2]);
  const st = A.store(); const S = st.vtool = Object.assign({ lv: -1, view: 'fam', q: '' }, st.vtool || {});
  if (args[0] != null && /^\d+$/.test(args[0])) { S.lv = +args[0]; S.view = 'fam'; }
  if (args[0] && args[0][0] === 'g') S.fam = args[0].slice(1);
  const total = L.reduce((s, l) => s + l.t.reduce((a, t) => a + t.w.length, 0), 0), ntop = L.reduce((s, l) => s + l.t.length, 0);
  let learned = 0; L.forEach((l, li) => l.t.forEach((t, ti) => { learned += learnedIn(li, ti); }));
  const b = A.page(view, { crumbs: CR, title: 'Từ vựng theo chủ đề', sub: `${total.toLocaleString('vi')} từ · ${ntop} chủ đề trong 12 nhóm · đã học ${learned.toLocaleString('vi')} từ. Chọn chủ đề cần học, lọc theo cấp độ nếu muốn.` });
  b.innerHTML = `<div class="panel vtool">
      <form id="vf" class="row" role="search"><input type="search" id="vq" value="${esc(S.q)}" placeholder="Tìm từ trong kho từ vựng: deadline, hạn chót, han chot…" style="flex:1;font-size:17px" autocomplete="off" aria-label="Tìm từ vựng"><button class="btn">${A.ic('search')} Tìm</button></form>
      <div class="row" style="margin-top:10px"><div class="seg" id="vl"><button data-l="-1" aria-pressed="${S.lv < 0}">Mọi cấp</button>${LVL_ORDER.map(li => `<button data-l="${li}" aria-pressed="${S.lv === li}">${LVL[li][0] === 'CN' ? 'Chuyên ngành' : LVL[li][0]}</button>`).join('')}</div>
      <div class="seg" id="vv"><button data-v="fam" aria-pressed="${S.view === 'fam'}">Theo chủ đề</button><button data-v="lvl" aria-pressed="${S.view === 'lvl'}">Theo cấp độ</button></div></div></div>
    <div id="vr"></div><div id="vt"></div>`;
  /* 4.1.0: nút lọc A1…C1 lọc theo cấp CEFR thật của chủ đề; "Chuyên ngành" vẫn là nhóm từ chuyên ngành */
  const LVW = { 0: 1, 1: 2, 2: 3, 3: 4, 5: 5 };
  const okT = (li, ti) => S.lv < 0 || (S.lv === 4 ? li === 4 : li !== 4 && tMid(li, ti) === LVW[S.lv]);
  const okLv = li => S.lv < 0 || L[li].t.some((t, ti) => okT(li, ti));
  const drawTopics = () => {
    const out = $('#vt', b), last = st.last && /^vocab-\d+-\d+$/.test(st.last.h) ? st.last : null;
    let h = last ? `<div class="note row" style="justify-content:space-between">Học tiếp: <b>${esc(last.t)}</b><a class="btn sm" href="#${esc(last.h)}">Mở</a></div>` : '';
    if (S.view === 'fam') {
      h += `<div class="jump">${FAM.map(f => { const ts = f.t.filter(([li, ti]) => okT(li, ti)); return ts.length ? `<a class="chip gray" href="#vf-${f.id}" data-jump="${f.id}" style="min-height:34px">${f.ico} ${esc(f.vn)} · ${ts.length}</a>` : ''; }).join('')}</div>`;
      h += FAM.map(f => {
        const ts = f.t.filter(([li, ti]) => okT(li, ti)).sort((a, c) => (a[0] === 4) - (c[0] === 4) || tMid(a[0], a[1]) - tMid(c[0], c[1]) || LVL_ORDER.indexOf(a[0]) - LVL_ORDER.indexOf(c[0]) || a[1] - c[1]); if (!ts.length) return '';
        const nw = ts.reduce((s, [li, ti]) => s + L[li].t[ti].w.length, 0), nl = ts.reduce((s, [li, ti]) => s + learnedIn(li, ti), 0);
        return `<section id="vf-${f.id}" class="vfam" style="scroll-margin-top:200px"><header class="vfh"><span class="vfi">${f.ico}</span><div class="vft"><h2>${esc(f.vn)}</h2><span>${esc(f.en)} · ${ts.length} chủ đề · ${nw} từ</span></div><div class="vfp">${A.bar(nl, nw)}<b>${nl}/${nw}</b></div></header><div class="grid vgrid">${ts.map(([li, ti]) => topicCard(li, ti)).join('')}</div></section>`;
      }).join('');
    } else {
      /* nhóm theo cấp CEFR thật của chủ đề (A1 → C1), rồi nhóm Chuyên ngành */
      const all = []; L.forEach((l, li) => l.t.forEach((t, ti) => all.push([li, ti])));
      h += [1, 2, 3, 4, 5, 0].map(c => {
        const ts = all.filter(([li, ti]) => (c ? li !== 4 && tMid(li, ti) === c : li === 4) && okT(li, ti)); if (!ts.length) return '';
        const nw = ts.reduce((s, [li, ti]) => s + L[li].t[ti].w.length, 0);
        return `<section class="vfam"><header class="vfh"><span class="vfi">${c ? `<span class="chip" style="background:${CEFR_C[c - 1]};color:#fff">${CEFR[c - 1]}</span>` : lvChip(4)}</span><div class="vft"><h2>${esc(c ? CEFR_NAME[c - 1] : LVL_NAME[4])}</h2><span>${ts.length} chủ đề · ${nw} từ</span></div></header><div class="grid vgrid">${ts.map(([li, ti]) => topicCard(li, ti)).join('')}</div></section>`;
      }).join('');
    }
    out.innerHTML = h;
  };
  const drawSearch = () => {
    const q = A.norm($('#vq', b).value); S.q = $('#vq', b).value; A.save(); const out = $('#vr', b);
    if (!q) { out.innerHTML = ''; $('#vt', b).hidden = false; return; }
    const re = new RegExp('(^|\\s)' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); const sc = [];
    vocabIndex().forEach(x => { if (!okLv(x.li)) return; let v = 0; if (x.en === q) v = 100; else if (x.en.startsWith(q)) v = 80; else if (re.test(x.en)) v = 60; else if (x.en.includes(q)) v = 40; else if (re.test(x.vn)) v = 35; else if (x.vn.includes(q)) v = 20; else if (q.length > 3 && x.more.includes(q)) v = 8; if (v) sc.push([v - x.en.length / 100, x]); });
    sc.sort((a, c) => c[0] - a[0]); $('#vt', b).hidden = true;
    out.innerHTML = `<div class="row" style="justify-content:space-between;margin:12px 0"><b>${sc.length} từ${S.lv >= 0 ? ' · ' + esc(LVL_NAME[S.lv]) : ''}${sc.length > 60 ? ' · hiện 60 từ đầu' : ''}</b><button class="btn sm ghost" id="vclr">Xoá tìm kiếm · xem chủ đề</button></div>` +
      (sc.length ? `<div class="words">${sc.slice(0, 60).map(([, x]) => { const w = x.w, id = `v:${x.li}.${x.ti}.${x.i}`, t = L[x.li].t[x.ti]; return `<div class="wrow">${A.spk(w[0])}<div><span class="w">${esc(w[0])}</span>${A.cefrTag(x.li, x.ti, x.i)}<span class="pos">${esc(w[2])} ${esc(w[1])}</span><div class="vn">${esc(w[3])}</div>${w[4] ? `<div class="ex">${esc(w[4])}</div>` : ''}${w[6] ? `<div class="ex"><b>${esc(w[6])}</b> — ${esc(w[7])}</div>` : ''}<div class="row" style="margin-top:6px">${lvChip(x.li)}<a class="chip gray" href="#vocab-${x.li}-${x.ti}">${esc(famOf(x.li, x.ti).ico)} ${esc(t.vn)} ›</a></div></div>${knownBtnV(id)}</div>`; }).join('')}</div>`
        : '<div class="empty">Không tìm thấy trong kho từ vựng. Thử gõ ngắn hơn, gõ không dấu, hoặc chọn "Mọi cấp". Muốn tìm cả câu, mẫu câu, collocation: dùng <a href="#search">Tra cứu</a>.</div>');
    const c = $('#vclr', b); if (c) c.onclick = () => { $('#vq', b).value = ''; drawSearch(); };
  };
  let tm; $('#vq', b).oninput = () => { clearTimeout(tm); tm = setTimeout(drawSearch, 150); };
  $('#vf', b).onsubmit = e => { e.preventDefault(); drawSearch(); };
  $('#vl', b).onclick = e => { const x = e.target.closest('[data-l]'); if (!x) return; S.lv = +x.dataset.l; A.save(); $$('#vl button', b).forEach(y => y.setAttribute('aria-pressed', y === x)); drawTopics(); drawSearch(); };
  $('#vv', b).onclick = e => { const x = e.target.closest('[data-v]'); if (!x) return; S.view = x.dataset.v; A.save(); $$('#vv button', b).forEach(y => y.setAttribute('aria-pressed', y === x)); drawTopics(); };
  b.addEventListener('click', e => { const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); const sec = $('#vf-' + j.dataset.jump, b); sec && sec.scrollIntoView({ behavior: 'smooth' }); } });
  drawTopics(); drawSearch();
  if (S.fam) { const sec = $('#vf-' + S.fam, b); delete S.fam; sec && setTimeout(() => sec.scrollIntoView(), 50); }
});
/* nút "đã thuộc" cho từng từ (giống cột tự đánh giá trong Excel) */
function knownBtnV(id) { const on = isLearned(id); return `<button class="known" data-vk="${esc(id)}" aria-pressed="${on}">${on ? '✅ Đã thuộc' : '☐ Đã thuộc?'}</button>`; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vk]'); if (!b) return; e.stopPropagation();
  const P = A.P(), id = b.dataset.vk;
  if (isLearned(id)) { delete P.known[id]; if (P.srs[id]) P.srs[id][3] = 0; } else { P.known[id] = 1; A.addXP(1); }
  A.save(); const on = isLearned(id); b.setAttribute('aria-pressed', on); b.textContent = on ? '✅ Đã thuộc' : '☐ Đã thuộc?'; A.checkBadges();
});
function vocabTopic(view, li, ti, mode) {
  const lv = D.vocab.levels[li], t = lv && lv.t[ti]; if (!t) return A.go('vocab');
  A.remember(`vocab-${li}-${ti}`, t.vn);
  const cs = vCards(li, ti);
  const fam = famOf(li, ti);
  const tc = A.topicCefr(li, ti), tcl = tc ? (Math.min(5, tc[0]) === Math.min(5, tc[2]) ? CEFR[Math.min(5, tc[1]) - 1] : CEFR[Math.min(5, tc[0]) - 1] + '–' + CEFR[Math.min(5, tc[2]) - 1]) : '';
  const b = A.page(view, { crumbs: CR.concat([['vocab', 'Từ vựng'], ['vocab-g' + fam.id, fam.ico + ' ' + fam.vn]]), title: t.vn, sub: `${t.en} · ${t.w.length} từ · ${li === 4 ? 'chuyên ngành · ' : ''}cấp ${tcl || LVL_NAME[li]}`,
    actions: `<button class="btn" data-m="cards">${A.ic('review')} Học thẻ</button><button class="btn soft" data-m="quiz">Luyện tập 10 câu</button><button class="btn soft" data-m="dict">🎧 Nghe – gõ</button><button class="btn ghost" data-m="game">${A.ic('game')} Chơi</button>` });
  let hide = false;
  const list = () => {
    const P = A.P();
    b.innerHTML = `<div class="row" style="margin-bottom:10px"><div class="seg" id="hv"><button aria-pressed="${!hide}" data-h="0">Hiện nghĩa</button><button aria-pressed="${hide}" data-h="1">Che nghĩa (tự kiểm tra)</button></div><span class="mute">Bấm 🔊 để nghe · 🎙 để nói thử</span></div>
    <div class="words">${t.w.map((w, i) => { const s = P.srs[`v:${li}.${ti}.${i}`]; return `<div class="wrow">${A.spk(w[0])}<div><span class="w">${esc(w[0])}</span>${A.cefrTag(li, ti, i)}<span class="pos">${esc(w[2])} ${esc(w[1])}</span>
      <div class="vn" ${hide ? 'style="filter:blur(6px)" onclick="this.style.filter=\'\'"' : ''}>${esc(w[3])}</div>${w[4] ? `<div class="ex">${esc(w[4])}${w[5] ? ' · ≈ ' + esc(w[5]) : ''}</div>` : ''}
      ${w[6] ? `<div class="ex"><b>${esc(w[6])}</b> ${A.spk(w[6])}</div><div class="ex">${esc(w[7])}</div>` : ''}${w[8] ? `<div class="ex">💡 ${esc(w[8])}</div>` : ''}<div class="said" data-o="${i}"></div></div>
      <div class="row" style="flex-direction:column;align-items:flex-end">${knownBtnV(`v:${li}.${ti}.${i}`)}<button class="spk" data-mic="${i}" aria-label="Nói thử ${esc(w[0])}">${A.ic('mic')}</button></div></div>`; }).join('')}</div>
    <div class="sec"><h2>${fam.ico} Cùng nhóm: ${esc(fam.vn)}</h2></div><div class="grid">${fam.t.filter(([a, c]) => !(a === li && c === ti)).sort((x, y) => LVL_ORDER.indexOf(x[0]) - LVL_ORDER.indexOf(y[0]) || x[1] - y[1]).map(([a, c]) => topicCard(a, c)).join('')}</div>`;
  };
  list();
  b.onclick = e => {
    const h = e.target.closest('[data-h]'); if (h) { hide = h.dataset.h === '1'; list(); return; }
    const m = e.target.closest('[data-mic]'); if (m) A.sayCheck($(`[data-o="${m.dataset.mic}"]`, b), t.w[+m.dataset.mic][0]);
  };
  view.querySelector('.hd').onclick = e => {
    const m = e.target.closest('[data-m]'); if (!m) return; const k = m.dataset.m;
    if (k === 'cards') { b.onclick = null; A.cards(b, cs, { newLimit: A.S().newPerDay, back: `vocab-${li}-${ti}` }); }
    if (k === 'quiz') { b.onclick = null; A.wordQuiz(b, cs, { id: `vq:${li}.${ti}`, n: 10 }); }
    if (k === 'dict') { b.onclick = null; A.dictation(b, cs); }
    if (k === 'game') A.go('games');
  };
}

/* luyện tập 10 câu trộn dạng: nghe chọn từ, từ → nghĩa, nghĩa → từ, gõ từ, điền vào câu */
A.wordQuiz = function (el, cs, o) {
  const pool = cs.filter(c => c.w && c.vn); const N = Math.min(o.n || 10, pool.length); const qs = A.shuffle(pool).slice(0, N);
  let i = 0, ok = 0, combo = 0, best = 0;
  const others = (c, f) => A.pick(pool.filter(x => x !== c && f(x) !== f(c)), 3).map(f);
  const make = c => {
    const types = ['listen', 'w2v', 'v2w', 'type']; if (c.ex && new RegExp('\\b' + c.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(c.ex)) types.push('gap');
    const ty = types[Math.floor(Math.random() * types.length)];
    if (ty === 'w2v') return { ty, q: `<div class="big-q">${esc(c.w)}</div><p class="mute" style="text-align:center">${esc(c.ipa || '')} — nghĩa là gì?</p>`, opts: A.shuffle([c.vn, ...others(c, x => x.vn)]), ans: c.vn, say: c.w };
    if (ty === 'v2w') return { ty, q: `<div class="big-q" style="font-size:26px">${esc(c.vn)}</div><p class="mute" style="text-align:center">Chọn từ tiếng Anh</p>`, opts: A.shuffle([c.w, ...others(c, x => x.w)]), ans: c.w };
    if (ty === 'listen') return { ty, q: `<div style="text-align:center"><button class="btn" data-say="${esc(c.w)}">${A.ic('speaker')} Nghe</button><p class="mute">Bạn nghe thấy từ nào?</p></div>`, opts: A.shuffle([c.w, ...others(c, x => x.w)]), ans: c.w, auto: c.w };
    if (ty === 'gap') { const g = c.ex.replace(new RegExp('\\b' + c.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '_____'); return { ty, q: `<div class="big-q" style="font-size:22px;font-weight:500">${esc(g)}</div><p class="mute" style="text-align:center">${esc(c.exvn || c.vn)}</p>`, type: true, ans: c.w }; }
    return { ty, q: `<div class="big-q" style="font-size:26px">${esc(c.vn)}</div><p class="mute" style="text-align:center">Gõ từ tiếng Anh · gợi ý: ${esc(c.w[0])}${'_'.repeat(Math.max(0, c.w.length - 1))} (${c.w.length} ký tự)</p>`, type: true, ans: c.w };
  };
  const draw = () => {
    if (i >= N) {
      const P = A.P(), prev = P.done[o.id] || {}; const first = !prev.total;
      P.done[o.id] = Object.assign(prev, { score: ok, total: N, best: Math.max(prev.best || 0, ok), at: A.dayKey() }); A.save(); if (first) A.addXP(20); A.checkBadges();
      const pct = ok / N, st = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0;
      el.innerHTML = `<div class="result"><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div><div class="big">${ok}/${N}</div><p>Chuỗi đúng dài nhất: ${best}</p><div class="row" style="justify-content:center"><button class="btn" data-again>Làm lượt mới</button><button class="btn ghost" onclick="App.render()">Về danh sách từ</button></div></div>`;
      $('[data-again]', el).onclick = () => A.wordQuiz(el, cs, o); return;
    }
    const c = qs[i], q = make(c);
    el.innerHTML = `<div style="max-width:640px;margin:0 auto"><div class="prog-top"><span>${i + 1}/${N}</span>${A.bar(i, N)}<span>🔥 ${combo}</span></div>${q.q}
      ${q.type ? `<form id="wf" class="row" style="justify-content:center"><input type="text" id="wi" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-size:22px;text-align:center;width:min(100%,340px)" aria-label="Đáp án"><button class="btn">Kiểm tra</button></form>` : `<div class="opts" style="margin-top:12px">${q.opts.map(x => `<button class="opt" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
      <div class="fb" id="fb" style="text-align:center;font-size:17px"></div></div>`;
    if (q.auto) setTimeout(() => A.say(q.auto), 200);
    const after = right => {
      if (right) { ok++; combo++; best = Math.max(best, combo); A.addXP(combo >= 5 ? 6 : 4); } else combo = 0;
      $('#fb', el).className = 'fb ' + (right ? 'ok' : 'bad');
      $('#fb', el).innerHTML = (right ? '✔ Chính xác!' : `✘ Đáp án: <b>${esc(q.ans)}</b>`) + `<span class="ex">${esc(c.w)} ${esc(c.ipa || '')} — ${esc(c.vn)}</span>`;
      A.say(c.w); if (right) A.srsRate(c.id, A.srsGet(c.id) ? 3 : 3); else if (A.srsGet(c.id)) A.srsRate(c.id, 1);
      setTimeout(() => { i++; draw(); }, right ? 1100 : 2200);
    };
    if (q.type) { const inp = $('#wi', el); inp.focus(); $('#wf', el).onsubmit = e => { e.preventDefault(); if (!inp.value.trim() || inp.readOnly) return; inp.readOnly = true; after(A.normEN(inp.value) === A.normEN(q.ans)); }; }
    else el.querySelector('.opts').onclick = e => { const bt = e.target.closest('.opt'); if (!bt || bt.disabled) return; $$('.opt', el).forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('ok'); }); const r = bt.dataset.v === q.ans; if (!r) bt.classList.add('bad'); after(r); };
  };
  draw();
};
/* nghe – gõ */
A.dictation = function (el, cs) {
  const qs = A.shuffle(cs).slice(0, 10); let i = 0, ok = 0;
  const draw = () => {
    if (i >= qs.length) { A.addXP(10); el.innerHTML = `<div class="result"><div class="big">${ok}/${qs.length}</div><p>Nghe – gõ xong lượt này.</p><button class="btn" onclick="App.render()">Về danh sách từ</button></div>`; return; }
    const c = qs[i];
    el.innerHTML = `<div style="max-width:560px;margin:0 auto;text-align:center"><div class="prog-top"><span>${i + 1}/${qs.length}</span>${A.bar(i, qs.length)}</div><button class="btn" data-say="${esc(c.w)}" style="min-height:64px;font-size:20px">${A.ic('speaker')} Nghe lại</button>
      <form id="df" class="row" style="justify-content:center;margin-top:16px"><input type="text" id="di" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-size:22px;text-align:center;width:min(100%,340px)" placeholder="Gõ từ vừa nghe" aria-label="Gõ từ vừa nghe"><button class="btn">OK</button></form><div class="fb" id="fb" style="font-size:18px"></div></div>`;
    setTimeout(() => A.say(c.w), 250); $('#di', el).focus();
    $('#df', el).onsubmit = e => { e.preventDefault(); const r = A.normEN($('#di', el).value) === A.normEN(c.w); if (r) { ok++; A.addXP(4); } $('#fb', el).className = 'fb ' + (r ? 'ok' : 'bad'); $('#fb', el).innerHTML = `${r ? '✔' : '✘'} <b>${esc(c.w)}</b> ${esc(c.ipa || '')} — ${esc(c.vn)}`; setTimeout(() => { i++; draw(); }, r ? 1000 : 2200); };
  };
  draw();
};

/* ---------- câu hay dùng ---------- */
A.route('phr', async (view, args) => {
  await A.need('gen'); const G = D.gen.phrases;
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Câu hay dùng', sub: 'Câu giao tiếp hằng ngày và công việc — nghe, nói theo, học bằng thẻ.' });
    b.innerHTML = `<div class="grid">${G.map((g, gi) => { const n = g.items.filter((x, i) => A.srsGet(`p:${gi}.${i}`)).length; return `<a class="card" href="#phr-${gi}"><span class="tab"></span><h3>${esc(g.vn)}</h3><span class="en">${esc(g.en)}</span><div class="foot">${A.bar(n, g.items.length)}<span>${n}/${g.items.length}</span></div></a>`; }).join('')}</div>`;
    return;
  }
  const gi = +args[0], g = G[gi]; if (!g) return A.go('phr'); A.remember('phr-' + gi, g.vn);
  const cs = g.items.map((x, i) => ({ id: `p:${gi}.${i}`, w: x[0], vn: x[1], ex: x[2] ? 'Khi dùng: ' + x[2] : '', say: x[0] }));
  const b = A.page(view, { crumbs: CR.concat([['phr', 'Câu hay dùng']]), title: g.vn, sub: g.en, actions: `<button class="btn" data-m="cards">Học thẻ</button><button class="btn soft" data-m="quiz">Luyện tập</button>` });
  b.innerHTML = `<div class="words">${g.items.map((x, i) => `<div class="wrow">${A.spk(x[0])}<div><div class="w" style="font-size:17px">${esc(x[0])}</div><div class="vn">${esc(x[1])}</div><div class="ex">💡 ${esc(x[2])}</div><div class="said" data-o="${i}"></div></div><button class="spk" data-mic="${i}" aria-label="Nói thử">${A.ic('mic')}</button></div>`).join('')}</div>`;
  b.onclick = e => { const m = e.target.closest('[data-mic]'); if (m) A.sayCheck($(`[data-o="${m.dataset.mic}"]`, b), g.items[+m.dataset.mic][0]); };
  view.querySelector('.hd').onclick = e => {
    const m = e.target.closest('[data-m]'); if (!m) return; b.onclick = null;
    if (m.dataset.m === 'cards') A.cards(b, cs, { newLimit: A.S().newPerDay, back: 'phr-' + gi });
    else { const items = g.items.map((x, i) => { const opts = A.shuffle([x[0], ...A.pick(g.items.filter(y => y !== x), 3).map(y => y[0])]); return { k: 'MC', q: `“${x[1]}” — nói thế nào?`, opts: opts.map((o, j) => `${'ABCD'[j]}) ${o}`), ans: 'ABCD'[opts.indexOf(x[0])] }; }); b.innerHTML = '<div id="qz"></div>'; A.quiz($('#qz', b), A.shuffle(items), { id: 'pq:' + gi }); }
  };
});

/* ---------- hội thoại ---------- */
const avc = ['#2563eb', '#db2777', '#0d9488', '#ea580c'];
A.route('dlg', async (view, args) => {
  await A.need('gen'); const L = D.gen.dlg, P = A.P();
  if (args.length >= 2) return dlgPlay(view, +args[0], +args[1]);
  const only = args[0] != null ? [+args[0]] : L.map((x, i) => i);
  const b = A.page(view, { crumbs: CR, title: 'Hội thoại', sub: 'Nghe cả bài bằng giọng nam – nữ, che lời để luyện nghe, hoặc đóng vai một nhân vật và nói qua micro.' });
  b.innerHTML = only.map(li => `<div class="sec"><h2>${esc(L[li].vn)}</h2><span class="mute">${esc(L[li].en)}</span></div><div class="grid">${L[li].items.map((d, i) => `<a class="card" href="#dlg-${li}-${i}"><span class="tab"></span><h3>${esc(d.vn)}</h3><span class="en">${esc(d.en)} · ${d.lines.length} câu</span><div class="foot"><span>${esc(d.setting)}</span>${P.done[`dlg:${li}.${i}`] ? '<span class="chip ok">✓</span>' : ''}</div></a>`).join('')}</div>`).join('');
});
function dlgPlay(view, li, di) {
  const lv = D.gen.dlg[li], d = lv && lv.items[di]; if (!d) return A.go('dlg'); A.remember(`dlg-${li}-${di}`, d.vn);
  const roles = Object.keys(d.roles);
  const b = A.page(view, { crumbs: CR.concat([['dlg', 'Hội thoại'], ['dlg-' + li, lv.vn]]), title: d.vn, sub: `${d.en} · ${d.setting}` });
  let hideEN = false, hideVN = false, me = null;
  const lines = d.lines.map(x => ({ r: x[0], text: x[1], vn: x[2], g: (d.roles[x[0]] || ['', 'F'])[1] }));
  /* 4.2.1: bài được tính là đã học khi đã nghe đủ mọi câu, bằng bất kỳ cách nào: "Nghe cả bài", bấm 🔊 từng câu,
     hoặc nghe dở rồi lúc khác nghe nốt (câu đã nghe nhớ trên máy theo từng người học, xong bài thì xoá).
     Trước đây chỉ tính khi nghe liền một lượt cả bài hoặc đóng vai xong. */
  const hk = `le.dlh.${(A.prof() || {}).id || ''}.${li}.${di}`;
  let heard; try { heard = new Set(JSON.parse(localStorage.getItem(hk) || '[]')); } catch (e) { heard = new Set(); }
  const hear = i => {
    if (!(i >= 0 && i < lines.length) || heard.has(i) || A.P().done[`dlg:${li}.${di}`]) return;
    heard.add(i);
    if (heard.size >= lines.length) { markDone(); try { localStorage.removeItem(hk); } catch (e) { } }
    else try { localStorage.setItem(hk, JSON.stringify([...heard])); } catch (e) { }
  };
  const draw = () => {
    b.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn" id="pa">${A.ic('play')} Nghe cả bài</button><button class="btn ghost" id="ps">${A.ic('stop')} Dừng</button>
      <div class="seg"><button id="hE" aria-pressed="${hideEN}">Che tiếng Anh</button><button id="hV" aria-pressed="${hideVN}">Che tiếng Việt</button></div></div>
      <div class="panel"><b>Đóng vai:</b> chọn nhân vật của bạn — máy đọc lời người kia, đến lượt bạn thì nói vào micro. <div class="row" style="margin-top:8px">${roles.map(r => `<button class="btn sm ${me === r ? '' : 'soft'}" data-role="${r}">${esc(d.roles[r][0])} (${d.roles[r][1] === 'M' ? 'nam' : 'nữ'})</button>`).join('')}${me ? '<button class="btn sm ghost" data-role="">Thôi đóng vai</button>' : ''}</div><div id="rp" class="said"></div></div>
      <div class="chat${hideEN ? ' hideen' : ''}">${lines.map((x, i) => `<div class="bub${roles.indexOf(x.r) % 2 ? ' r' : ''}" data-i="${i}"><div class="av" style="background:${avc[roles.indexOf(x.r) % 4]}">${esc((d.roles[x.r] || [x.r])[0].slice(0, 2))}</div><div class="tx"><div class="en">${esc(x.text)}</div>${hideVN ? '' : `<div class="vi">${esc(x.vn)}</div>`}<div class="row" style="margin-top:4px">${A.spk(x.text, x.g)}</div></div></div>`).join('')}</div>`;
    $('#pa', b).onclick = () => { let last = -1; A.sayLines(lines, i => { if (last >= 0) hear(last); last = i; $$('.bub', b).forEach(x => x.classList.toggle('now', +x.dataset.i === i)); const cur = $(`.bub[data-i="${i}"]`, b); cur && cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }).then(full => { if (full) markDone(); }); };
    $('#ps', b).onclick = () => A.stopLines();
    $('#hE', b).onclick = () => { hideEN = !hideEN; draw(); }; $('#hV', b).onclick = () => { hideVN = !hideVN; draw(); };
    b.querySelectorAll('[data-role]').forEach(x => x.onclick = () => { me = x.dataset.role || null; draw(); if (me) roleplay(); });
    b.querySelector('.chat').onclick = e => { const t = e.target.closest('.bub'); if (t && e.target.closest('[data-say]')) hear(+t.dataset.i); if (t && hideEN) t.classList.toggle('show'); };
  };
  const markDone = () => { const P = A.P(), k = `dlg:${li}.${di}`; if (!P.done[k]) { P.done[k] = { score: 1, total: 1, best: 1, at: A.dayKey() }; A.addXP(15); A.save(); A.checkBadges(); } };
  async function roleplay() {
    const out = $('#rp', b); let sum = 0, cnt = 0; const tok = {}; A._sayTok = tok;
    for (let i = 0; i < lines.length; i++) {
      if (A._sayTok !== tok || !b.isConnected || !me) return;
      $$('.bub', b).forEach(x => x.classList.toggle('now', +x.dataset.i === i)); const cur = $(`.bub[data-i="${i}"]`, b); cur && cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const x = lines[i];
      if (x.r !== me) { await A.say(x.text, { gender: x.g }); continue; }
      out.innerHTML = `<p>🎙 Lượt bạn: <b>${esc(x.text)}</b></p><div class="row"><button class="mic" id="rm" aria-label="Bấm và nói">${A.ic('mic')}</button><button class="btn ghost" id="rn">Tôi đã đọc to, tiếp</button></div><div id="rs"></div>`;
      await new Promise(res => {
        $('#rn', out).onclick = res;
        /* 4.1.1: chấm xong mới sang câu kế (kể cả khi chấm bằng nút Thử lại / micro bàn phím); chưa nghe được thì ở lại câu này */
        $('#rm', out).onclick = async () => { $('#rm', out).classList.add('on'); await A.sayCheck($('#rs', out), x.text, pct => { sum += pct; cnt++; setTimeout(res, 1400); }); const m = $('#rm', out); m && m.classList.remove('on'); };
      });
    }
    out.innerHTML = `<p><b>Hoàn thành đóng vai!</b>${cnt ? ` Điểm phát âm trung bình: ${Math.round(sum / cnt)}%` : ''}</p>`; markDone(); A.count('roleplay');
  }
  draw();
}

/* ---------- ngữ pháp ---------- */
A.route('gram', async (view, args) => {
  await A.need('gen'); const G = D.gen.gram, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Ngữ pháp', sub: `${G.length} chủ điểm từ A1 đến C1: công thức, cách dùng, ví dụ, lỗi hay gặp và bài tập tự chấm.` });
    b.innerHTML = `<div class="grid">${G.map((g, i) => { const d = P.done['gram:' + g.no]; return `<a class="card" href="#gram-${i}"><span class="tab"></span><span class="chip gray">${esc(g.lvl)}</span><h3>${g.no}. ${esc(g.vn)}</h3><span class="en">${esc(g.en)}</span><div class="foot"><span>${g.Q.length} câu</span>${d ? `<span class="chip ok">${d.best}/${d.total}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const g = G[+args[0]]; if (!g) return A.go('gram'); A.remember('gram-' + args[0], g.vn);
  const b = A.page(view, { crumbs: CR.concat([['gram', 'Ngữ pháp']]), title: `${g.no}. ${g.vn}`, sub: `${g.en} · ${g.lvl}` });
  b.innerHTML = `<div class="split"><div class="stick">
    <div class="panel"><h3>Công thức</h3>${String(g.F).split('‖').map(x => `<p><b>${esc(x.trim())}</b></p>`).join('')}</div>
    <div class="panel"><h3>Cách dùng</h3><p>${esc(g.U)}</p></div>
    <div class="panel"><h3>Ví dụ</h3>${g.E.map(e => `<p>${A.spk(e[0])} <b>${esc(e[0])}</b><br><span class="mute">${esc(e[1])}</span></p>`).join('')}</div>
    ${g.X && g.X.length ? `<div class="panel"><h3>Lỗi hay gặp</h3>${g.X.map(x => `<p><span style="color:var(--bad);text-decoration:line-through">${esc(x[0])}</span><br><span style="color:var(--ok);font-weight:700">✔ ${esc(x[1])}</span><br><span class="mute">${esc(x[2])}</span></p>`).join('')}</div>` : ''}
  </div><div><h2>Bài tập</h2><p class="mute">Gõ đáp án rồi Enter. Có thể gõ dạng viết tắt hoặc đầy đủ (don't / do not).</p><div id="qz"></div></div></div>`;
  A.quiz($('#qz', b), g.Q.map(q => ({ k: 'GAP', q: q[0], ans: q[1], expl: q[2] || '' })), { id: 'gram:' + g.no });
});

/* ---------- ngữ pháp SGK lớp 3–12 ---------- */
A.route('moet', async (view, args) => {
  await A.need('gen'); const M = D.gen.moet, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Ngữ pháp SGK lớp 3–12', sub: 'Mẫu câu trọng tâm từng lớp theo chương trình Bộ GD&ĐT, kèm câu luyện tự chấm.' });
    b.innerHTML = `<div class="grid">${M.map((g, i) => { const d = P.done['moet:' + g.no]; return `<a class="card" href="#moet-${i}"><span class="tab"></span><h3>${esc(g.vn)}</h3><span class="en">${esc(g.book)}</span><div class="foot"><span>${g.pts.length} chủ điểm</span>${d ? `<span class="chip ok">${d.best}/${d.total}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const g = M[+args[0]]; if (!g) return A.go('moet'); A.remember('moet-' + args[0], 'Ngữ pháp ' + g.vn);
  const b = A.page(view, { crumbs: CR.concat([['moet', 'Ngữ pháp SGK']]), title: 'Ngữ pháp ' + g.vn, sub: g.book });
  const items = []; g.pts.forEach(p => { items.push({ k: 'H', q: p.topic }); items.push({ k: 'GAP', q: p.q, ans: p.ans }); (p.extra || []).forEach(x => items.push({ k: 'GAP', q: x[0], ans: x[1] })); });
  b.innerHTML = `<div class="split"><div class="stick">${g.pts.map(p => `<div class="panel"><h3>${esc(p.topic)}</h3><p><b>${esc(p.pat)}</b></p><p class="mute">${esc(p.expl)}</p><p>${A.spk(p.ex.replace(/ – /g, '. '))} ${esc(p.ex)}<br><span class="mute">${esc(p.exvn)}</span></p></div>`).join('')}</div><div><h2>Luyện tập</h2><div id="qz"></div></div></div>`;
  A.quiz($('#qz', b), items, { id: 'moet:' + g.no });
});

/* ---------- bài tập có bài đọc: bài tập theo lớp, đọc hiểu, điền từ, phát âm ---------- */
/* 3.4.0: nạp bài đọc/nghe bổ sung B1–C1 */
const needGenX = async () => { await A.need('gen', 'genx'); const G = D.gen, X = D.genx; if (X && !G._x) { G._x = 1; G.read.push(...X.read); G.lis.push(...X.lis); } };
function unitList(view, key, title, sub, units, label) {
  const P = A.P(); const b = A.page(view, { crumbs: CR, title, sub });
  b.innerHTML = `<div class="grid">${units.map((u, i) => { const d = P.done[`${key}:${i}`]; const L = label(u); return `<a class="card" href="#${key}-${i}"><span class="tab"></span>${L[0] ? `<span class="chip gray">${esc(L[0])}</span>` : ''}<h3>${esc(L[1])}</h3><span class="en">${esc(L[2] || '')}</span><div class="foot"><span>${u.items.filter(x => x.kind !== 'H').length} câu</span>${d ? `<span class="chip ok">${d.best}/${d.total}</span>` : ''}</div></a>`; }).join('')}</div>`;
}
function unitPage(view, key, crumbT, u, i, label) {
  const L = label(u); A.remember(`${key}-${i}`, L[1]);
  const b = A.page(view, { crumbs: CR.concat([[key, crumbT]]), title: L[1], sub: L[3] || L[2] || '' });
  const tip = L[4] ? `<div class="note">${esc(L[4])}</div>` : '';
  if (u.passage) {
    b.innerHTML = `${tip}<div class="split"><div class="stick"><div class="passage">${u.passage.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>${A.spk(u.passage, null, 'Nghe cả bài')}${u.bank ? `<div class="bank">${u.bank.split('·').map(w => `<span>${esc(w.trim())}</span>`).join('')}</div>` : ''}</div><div id="qz"></div></div>`;
  } else b.innerHTML = `${tip}<div id="qz"></div>`;
  A.quiz($('#qz', b), u.items, { id: `${key}:${i}` });
}
const LBL = {
  exam: u => ['', u.f[1], u.f[2]],
  read: u => [u.f[1], u.f[2], u.f[3], u.f[4]],
  cloze: u => [u.f[1], u.f[2], u.f[3], u.f[4]],
  stress: u => ['', u.f[1], u.f[2], u.f[2], u.f[3]]
};
const TT = { exam: ['Bài tập theo lớp', 'Đề ôn tập cả năm từ lớp 3 đến lớp 12 (biên soạn mới theo chương trình).'], read: ['Đọc hiểu', 'Đọc đoạn văn rồi trả lời câu hỏi. Bấm 🔊 để nghe cả bài.'], cloze: ['Điền từ', 'Chọn từ trong khung, gõ vào chỗ trống.'], stress: ['Phát âm – trọng âm', 'Chọn từ có trọng âm / cách phát âm khác. Bấm vào đáp án để xem giải thích.'] };
['exam', 'read', 'cloze', 'stress'].forEach(key => A.route(key, async (view, args) => {
  if (key === 'read') await needGenX(); else await A.need('gen'); const U = D.gen[key];
  if (args[0] == null) return unitList(view, key, TT[key][0], TT[key][1], U, LBL[key]);
  const u = U[+args[0]]; if (!u) return A.go(key); unitPage(view, key, TT[key][0], u, +args[0], LBL[key]);
}));

/* ---------- nghe hiểu ---------- */
A.route('lis', async (view, args) => {
  await needGenX(); const T = D.gen.lis, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Nghe hiểu', sub: 'Máy đọc bài nghe bằng giọng nam – nữ. Nghe 1–2 lần (che lời), làm bài, rồi mở lời để đối chiếu.' });
    b.innerHTML = `<div class="grid">${T.map((t, i) => { const d = P.done['lis:' + i]; return `<a class="card" href="#lis-${i}"><span class="tab"></span><span class="chip gray">${esc(t.lvl)}</span><h3>${esc(t.vn)}</h3><span class="en">${esc(t.en)}</span><div class="foot"><span>${t.Q.length} câu</span>${d ? `<span class="chip ok">${d.best}/${d.total}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const t = T[+args[0]]; if (!t) return A.go('lis'); A.remember('lis-' + args[0], t.vn);
  const b = A.page(view, { crumbs: CR.concat([['lis', 'Nghe hiểu']]), title: t.vn, sub: `${t.en} · ${t.lvl} · ${t.instr}` });
  const lines = t.S.map(s => ({ text: s.text, g: s.g, name: s.name }));
  b.innerHTML = `<div class="split"><div class="stick"><div class="row"><button class="btn" id="lp">${A.ic('play')} Nghe</button><button class="btn ghost" id="ls">${A.ic('stop')} Dừng</button><label class="row" style="gap:6px"><input type="checkbox" id="lt"> Hiện lời</label></div><div id="tr" class="passage" style="margin-top:12px" hidden>${t.S.map((s, i) => `<p data-i="${i}"><span class="pl">${esc(s.name || s.role)}:</span>${esc(s.text)}</p>`).join('')}</div><p class="mute">Lượt nghe: <b id="lc">0</b></p></div><div id="qz"></div></div>`;
  let n = 0;
  $('#lp', b).onclick = () => { n++; $('#lc', b).textContent = n; A.sayLines(lines, i => $$('#tr p', b).forEach(p => p.style.background = +p.dataset.i === i ? 'color-mix(in srgb,var(--z) 12%,transparent)' : '')); };
  $('#ls', b).onclick = () => A.stopLines();
  $('#lt', b).onchange = e => { $('#tr', b).hidden = !e.target.checked; };
  A.quiz($('#qz', b), t.Q, { id: 'lis:' + args[0] });
});
})();
