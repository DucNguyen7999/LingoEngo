/* Khu IELTS 2.0: Speaking 2026 (Part 1 theo chủ đề, Part 2 theo 10 nhóm ghép đề, Part 3) và trang Xu hướng 2026. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const CR = [['home', 'Trang chủ'], ['ielts', 'IELTS']];

/* ---------- Xu hướng & lộ trình 2026 ---------- */
A.route('ietrend', async view => {
  await A.need('ielts'); const T = D.ielts.trend;
  const b = A.page(view, { crumbs: CR, title: 'IELTS 2026: thay đổi & chủ đề mới', sub: 'Cập nhật hình thức thi và các nhóm chủ đề đang hay gặp, kèm bài luyện tương ứng trong app.' });
  const lnk = ([k, i, t]) => `<a class="chip" href="#${k}-${i}">${esc(t)}</a>`;
  b.innerHTML = `<div class="sec"><h2>Hình thức thi 2026</h2></div>
    <div class="grid">${T.news.map(n => `<div class="card"><span class="tab"></span><h3>${esc(n[0])}</h3><span class="en" style="font-size:15px">${esc(n[1])}</span></div>`).join('')}</div>
    <p class="mute">Nguồn: thông báo của IELTS (ielts.org, 03/2026). Lịch chuyển sang thi máy khác nhau theo từng nước, hãy kiểm tra với trung tâm nơi bạn đăng ký.</p>
    <div class="sec"><h2>Chủ đề đang hay gặp</h2></div>
    <div class="grid">${T.topics.map(t => `<div class="card"><span class="tab"></span><div style="font-size:30px">${t[0]}</div><h3>${esc(t[1])}</h3><span class="en">${esc(t[2])}</span><div class="row" style="margin-top:8px;gap:6px">${t[3].map(lnk).join('')}</div></div>`).join('')}</div>
    <div class="sec"><h2>Lộ trình 8 tuần với nội dung mới</h2></div>
    <div class="scroll"><table class="stack"><thead><tr><th>Thời gian</th><th>Việc cần làm</th></tr></thead><tbody>${T.plan.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:14px"><a class="btn" href="#sp26">🎤 Speaking 2026</a><a class="btn soft" href="#ir">📖 Reading</a><a class="btn soft" href="#il">🎧 Listening</a><a class="btn soft" href="#w2">📝 Writing</a></div>`;
});

/* ---------- Speaking 2026 ---------- */
const practice = (q, kind, i, key) => `<div class="q"><span class="chip">${kind === 'P1' ? 'Part 1' : kind === 'P2' ? 'Part 2 · 1 phút chuẩn bị, nói 1–2 phút' : 'Part 3'}</span>
  <div class="qt" style="font-size:18px;margin-top:6px">${esc(q)} ${A.spk(q, 'M', 'Nghe câu hỏi')}</div>
  <div class="row"><button class="btn sm" data-rec="${i}" data-kind="${kind}" data-key="${esc(key)}">${A.ic('mic')} Trả lời</button></div><div data-o="${i}"></div></div>`;
function wireRec(b, list) {
  b.addEventListener('click', e => {
    const r = e.target.closest('[data-rec]'); if (!r) return;
    const i = +r.dataset.rec; A.speakAnswer($(`[data-o="${i}"]`, b), [r.dataset.kind, list[i]], r, r.dataset.key);
  });
}
A.route('sp26', async (view, args) => {
  await A.need('ielts'); const S = D.ielts.sp26, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'IELTS Speaking 2026', sub: 'Đề dự đoán mới: Part 1 theo chủ đề, Part 2 gom thành 10 nhóm để 1 câu chuyện dùng được cho nhiều đề, Part 3 thảo luận mở rộng.' });
    const p1Done = S.p1.filter((t, i) => P.done['s26:p1.' + i]).length;
    b.innerHTML = `<details class="panel"><summary><b>Cách học hiệu quả trong 2–3 tuần</b></summary><ol>
      <li>Part 1: mỗi ngày 3–4 chủ đề. Trả lời 2–3 câu: ý chính → lý do → ví dụ. Bắt đầu với 4 chủ đề bắt buộc (nhà ở, học tập, công việc, quê hương).</li>
      <li>Part 2: học theo <b>nhóm</b>, không học từng đề. Mỗi nhóm có 1 bài mẫu và mẹo đổi chi tiết để nói được tất cả đề trong nhóm.</li>
      <li>Tự kể câu chuyện của mình theo khung bài mẫu, bấm 🎙 ghi âm, nói đủ 2 phút (khoảng 220–280 từ).</li>
      <li>Part 3: trả lời 3–5 câu, có so sánh (quá khứ – hiện tại, thành thị – nông thôn) và ví dụ ở Việt Nam.</li></ol></details>
      <div class="sec"><h2>Part 2 & 3 · 10 nhóm ghép đề</h2></div>
      <div class="grid">${S.groups.map((g, gi) => `<a class="card" href="#sp26-g-${gi}"><span class="tab"></span><div style="font-size:30px">${g.emo}</div><h3>Nhóm ${gi + 1}: ${esc(g.vn)}</h3><span class="en">${esc(g.en)} · ${g.cards.length} đề</span><div class="foot"><span>${esc(g.cards[0].t.slice(0, 60))}…</span>${P.done['s26:g' + gi] ? '<span class="chip ok">✓ đã nói</span>' : ''}</div></a>`).join('')}</div>
      <div class="sec"><h2>Part 1 · ${S.p1.length} chủ đề</h2><span class="mute">${p1Done}/${S.p1.length} đã luyện</span></div>
      <div class="grid sm">${S.p1.map((t, i) => `<a class="card" href="#sp26-p1-${i}"><span class="tab"></span><h3>${t.core ? '⭐ ' : ''}${esc(t.vn)}</h3><span class="en">${esc(t.en)} · ${t.q.length} câu</span>${P.done['s26:p1.' + i] ? '<div class="foot"><span></span><span class="chip ok">✓</span></div>' : ''}</a>`).join('')}</div>
      <p class="mute" style="margin-top:14px">${esc(S.src)}</p>`;
    return;
  }
  if (args[0] === 'p1') {
    const i = +args[1], t = S.p1[i]; if (!t) return A.go('sp26'); A.remember('sp26-p1-' + i, 'Speaking Part 1 · ' + t.vn);
    const b = A.page(view, { crumbs: CR.concat([['sp26', 'Speaking 2026']]), title: `Part 1 · ${t.vn}`, sub: `${t.en} · nghe câu hỏi, trả lời 2–3 câu, AI nhận xét` });
    b.innerHTML = `<div class="panel"><p>💡 Khung trả lời: <b>Trả lời thẳng</b> (Yes, I do / Actually, not really) → <b>lý do</b> (because…) → <b>ví dụ / chi tiết</b> (For example…). Tránh trả lời 1 từ, tránh học thuộc.</p>${S.p1[i + 1] ? `<a class="btn sm ghost" href="#sp26-p1-${i + 1}">Chủ đề tiếp: ${esc(S.p1[i + 1].vn)} ›</a>` : ''}</div>${t.q.map((q, k) => practice(q, 'P1', k, 's26:p1.' + i)).join('')}`;
    wireRec(b, t.q); return;
  }
  if (args[0] === 'g') {
    const gi = +args[1], g = S.groups[gi]; if (!g) return A.go('sp26'); A.remember('sp26-g-' + gi, 'Speaking nhóm ' + (gi + 1) + ' · ' + g.vn);
    const b = A.page(view, { crumbs: CR.concat([['sp26', 'Speaking 2026']]), title: `Nhóm ${gi + 1}: ${g.vn}`, sub: `${g.en} · ${g.cards.length} đề Part 2 dùng chung 1 câu chuyện` });
    const qs = []; const add = q => (qs.push(q), qs.length - 1);
    b.innerHTML = `<div class="split"><div class="stick">
      <div class="panel"><h3>🧩 Câu chuyện dùng chung</h3><p>${esc(g.story)}</p><p class="mute">💡 ${esc(g.tip)}</p></div>
      <details class="panel" open><summary><b>Bài mẫu band 7+</b> <span class="mute">(${g.model.split(/\s+/).length} từ)</span></summary><p>${esc(g.model)}</p>${A.spk(g.model, null, 'Nghe bài mẫu')}</details>
      <div class="panel"><h3>🔑 Từ vựng</h3><div class="words">${g.vocab.map(v => `<div class="wrow">${A.spk(v[0])}<div><span class="w" style="font-size:16px">${esc(v[0])}</span><div class="vn">${esc(v[1])}</div></div><span></span></div>`).join('')}</div><button class="btn sm soft" id="vc">Học thẻ</button></div></div>
      <div>${g.cards.map((c, ci) => `<div class="panel"><span class="chip">Đề ${ci + 1}</span><h3 style="margin:6px 0">${esc(c.t)} ${A.spk(c.t, 'M', 'Nghe đề')}</h3><p class="mute" style="margin:0">You should say:</p><ul style="margin-top:4px">${c.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="row"><button class="btn sm" data-rec="${add(c.t)}" data-kind="P2" data-key="s26:g${gi}">${A.ic('mic')} Nói 2 phút</button><button class="btn sm ghost" data-prep>⏱ 1 phút chuẩn bị</button></div><div data-o="${qs.length - 1}"></div>
        ${c.p3.length ? `<details style="margin-top:8px"><summary>Part 3 · ${c.p3.length} câu thảo luận</summary>${c.p3.map(q => practice(q, 'P3', add(q), 's26:g' + gi)).join('')}</details>` : ''}</div>`).join('')}</div></div>`;
    $('#vc', b).onclick = () => A.modalCards(g.vocab.map((v, i) => ({ id: `c:g${gi}.${i}`, w: v[0], vn: v[1] })));
    b.addEventListener('click', e => {
      const pr = e.target.closest('[data-prep]'); if (!pr) return;
      let left = 60; pr.disabled = true; const h = setInterval(() => { if (!pr.isConnected) return clearInterval(h); left--; pr.textContent = `⏱ ${left}s`; if (left <= 0) { clearInterval(h); pr.textContent = '⏰ Bắt đầu nói!'; A.toast('Hết 1 phút chuẩn bị, bấm Nói 2 phút'); } }, 1000);
    });
    wireRec(b, qs); return;
  }
  A.go('sp26');
});
})();
