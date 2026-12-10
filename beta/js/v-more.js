/* Lingo Engo 3.0: kiểm tra trình độ, bảng phụ huynh, luyện nói với AI, truyện tranh & bài hát cho bé, nhắc học & mục tiêu tuần, thi đua nhóm. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
A.VL = [0, 1, 2, 3, 5]; // CEFR A1..C1 → cấp trong kho từ vựng (cấp 4 là chuyên ngành)
const progTop = (i, n) => `<div class="prog-top" style="max-width:560px;margin:0 auto 12px"><span>${i + 1}/${n}</span>${A.bar(i, n)}</div>`;

/* ---------- ghi lại từ hay sai + thời gian học ---------- */
A.miss = (w, vn, src) => { if (!w) return; const P = A.P(); P.miss = P.miss || {}; const m = P.miss[w] || { vn: vn || '', n: 0, src: src || '' }; m.n++; m.at = Date.now(); if (vn) m.vn = vn; P.miss[w] = m; A.save(); };
A.hit = w => { const P = A.P(); if (P.miss && P.miss[w]) { P.miss[w].n = Math.max(0, P.miss[w].n - 1); if (!P.miss[w].n) delete P.miss[w]; A.save(); } };
let lastAct = Date.now();
['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
setInterval(() => {
  if (document.hidden || Date.now() - lastAct > 90000 || !A.P) return;
  try { const P = A.P(); P.mins = P.mins || {}; const k = A.dayKey(); P.mins[k] = Math.round(((P.mins[k] || 0) + 0.5) * 10) / 10; } catch (e) { }
}, 30000);
const weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const weekDays = () => { const s = weekStart(); return Array.from({ length: 7 }, (_, i) => { const d = new Date(s); d.setDate(s.getDate() + i); return A.dayKey(d); }); };
A.weekXP = (P = A.P()) => weekDays().reduce((n, k) => n + (P.days[k] || 0), 0);
A.weekKey = () => A.dayKey(weekStart());

/* ---------- kiểm tra trình độ ---------- */
const pool = lv => { const out = []; (D.vocab.levels[lv] || { t: [] }).t.forEach(t => t.w.forEach(w => { if (w[0] && w[3]) out.push({ w: w[0], vn: w[3] }); })); return out; };
A.route('placement', async (view, args) => {
  await A.need('core', 'vocab'); const P = A.P();
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🧭 Kiểm tra trình độ', sub: 'Khoảng 10 phút. App đo vốn từ và khả năng nghe, rồi gợi ý lộ trình học phù hợp. Làm lại bất cứ lúc nào.' });
  if (P.place && args[0] !== 'new') return showPlan(b, P.place);
  b.innerHTML = `<div class="grid sm"><button class="card" data-k="adult"><span class="tab"></span><h3>🎓 Học sinh từ lớp 6, người lớn</h3><span class="en">20 câu, từ A1 đến C1, có câu nghe. Dừng sớm khi câu hỏi quá khó.</span></button><button class="card" data-k="kid" style="--z:var(--pink)"><span class="tab"></span><h3>🧸 Trẻ em dưới 11 tuổi</h3><span class="en">12 câu nghe và chọn hình, bố mẹ ngồi cùng bé.</span></button></div>`;
  b.onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; b.onclick = null; x.dataset.k === 'kid' ? kidTest(b) : adultTest(b); };
});
function adultTest(b) {
  const qs = []; LV.forEach((l, i) => { const pl = pool(A.VL[i]); A.pick(pl, 4).forEach((x, k) => qs.push({ ...x, lv: i, kind: k === 3 ? 'listen' : 'mean', opts: A.shuffle([x, ...A.pick(pl.filter(y => y.vn !== x.vn && y.w !== x.w), 3)]) })); });
  const right = [0, 0, 0, 0, 0]; let i = 0;
  const finish = () => {
    let lv = -1; for (let k = 0; k < 5; k++) { if (right[k] >= 3) lv = k; else break; }
    const score = right.reduce((a, c) => a + c, 0), place = { kid: false, lv: lv < 0 ? 'Pre-A1' : LV[lv], idx: lv, score, of: 20, at: Date.now() };
    A.P().place = place; A.P().lvl = Object.assign({}, A.P().lvl, { kid: false, idx: Math.max(0, lv) }); A.addXP(20); A.save(); showPlan(b, place, true);
  };
  const draw = () => {
    if (i >= qs.length) return finish();
    const q = qs[i];
    if (i % 4 === 0 && i > 0 && right[q.lv - 1] < 2) return finish();
    b.innerHTML = `${progTop(i, 20)}<div class="dq"><span class="chip">Cấp ${LV[q.lv]} · ${q.kind === 'listen' ? 'Nghe và chọn từ' : 'Chọn nghĩa đúng'}</span>${q.kind === 'listen' ? `<div style="margin:12px 0"><button class="btn" data-say="${esc(q.w)}" style="min-height:56px">${A.ic('speaker')} Nghe</button></div>` : `<h2>${esc(q.w)}</h2>`}</div><div class="dopts">${q.opts.map(o => `<button class="opt" data-w="${esc(o.w)}">${esc(q.kind === 'listen' ? o.w : o.vn)}</button>`).join('')}<button class="opt" data-w="">Mình chưa biết</button></div>`;
    if (q.kind === 'listen') setTimeout(() => A.say(q.w), 250);
    $('.dopts', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; const ok = x.dataset.w === q.w; if (ok) right[q.lv]++; else A.miss(q.w, q.vn, 'placement'); i++; draw(); };
  };
  draw();
}
async function kidTest(b) {
  await A.needKids();
  const items = []; D.kids.stages.forEach(S => S.blocks.forEach(bk => { if (bk.kind === 'G') bk.items.forEach(x => items.push({ w: x.word, emo: x.emo, img: D.kids.img['k1:' + x.word], lv: 0 })); }));
  D.kids.cam.forEach((c, ci) => c.words.forEach(w => { if (w[3]) items.push({ w: w[1], emo: w[3], lv: ci }); }));
  const by = k => items.filter(x => x.lv === k && /^[a-z]+$/i.test(x.w));
  const qs = [...A.pick(by(0), 4), ...A.pick(by(1), 4), ...A.pick(by(2), 4)]; let i = 0; const right = [0, 0, 0];
  const pic = x => x.img ? `<img src="${A.src(x.img)}" alt="">` : `<div class="emo">${esc(x.emo)}</div>`;
  const draw = () => {
    if (i >= qs.length) {
      const lvi = right[2] >= 3 && right[1] >= 3 ? 2 : right[1] >= 3 && right[0] >= 3 ? 1 : 0;
      const place = { kid: true, lv: ['Starters', 'Movers', 'Flyers'][lvi], idx: lvi, score: right[0] + right[1] + right[2], of: 12, at: Date.now() };
      A.P().place = place; A.P().lvl = Object.assign({}, A.P().lvl, { kid: true, idx: lvi }); A.addXP(15); A.save(); return showPlan(b, place, true);
    }
    const q = qs[i], opts = A.shuffle([q, ...A.pick(items.filter(x => x.w !== q.w && x.emo !== q.emo), 3)]);
    b.innerHTML = `${progTop(i, 12)}<div style="text-align:center"><button class="btn" data-say="${esc(q.w)}" style="min-height:56px">${A.ic('speaker')} Nghe lại</button></div><div class="choose" style="margin-top:14px">${opts.map(o => `<button data-w="${esc(o.w)}">${pic(o)}</button>`).join('')}</div>`;
    setTimeout(() => A.say(q.w), 250);
    $('.choose', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.w === q.w) right[Math.floor(i / 4)]++; else A.miss(q.w, '', 'placement'); i++; draw(); };
  };
  draw();
}
const PLANS = {
  kid: [[['cam', '🏆 Lộ trình Cambridge Starters'], ['be', '🍼 Bé 1–6 tuổi: thẻ hình có tiếng'], ['kplay', '🎪 Khu vui chơi: đếm số, chữ cái'], ['kstory', '📖 Truyện Milo the Little Cat'], ['ksong', '🎵 Bài hát Hello, Hello!']],
    [['cam', '🏆 Lộ trình Cambridge Movers'], ['jr', '🎒 Thiếu nhi 7–10 theo chủ đề'], ['sgk', '🏫 SGK lớp 3–5'], ['kstory', '📖 Truyện Lan\'s Rainy Day'], ['aitalk', '🤖 Nói chuyện với AI (chế độ trẻ em)']],
    [['cam', '🏆 Lộ trình Cambridge Flyers'], ['jr', '🎒 Thiếu nhi: mẫu câu, gõ chữ'], ['read', '📖 Đọc hiểu A1–A2'], ['kstory', '📖 Truyện The Robot Who Wanted a Friend'], ['aitalk', '🤖 Nói chuyện với AI (chế độ trẻ em)']]],
  adult: [[['vocab', '📘 Từ vựng A1: chào hỏi, gia đình, số đếm'], ['phr', '⭐ Câu giao tiếp hay dùng'], ['dlg', '💬 Hội thoại ngắn'], ['stress', '🗣 Phát âm cơ bản'], ['daily', '⚡ Thử thách hôm nay mỗi ngày']],
    [['vocab', '📘 Từ vựng A2'], ['gram', '📐 Ngữ pháp: thì hiện tại, quá khứ'], ['dlg', '💬 Hội thoại đời thường'], ['lis', '🎧 Nghe hiểu A1–A2'], ['aitalk', '🤖 Luyện nói với AI: mua sắm, hỏi đường']],
    [['vocab', '📘 Từ vựng B1 & chuyên ngành'], ['read', '📖 Đọc hiểu B1'], ['lis', '🎧 Nghe hiểu B1'], ['aitalk', '🤖 Luyện nói với AI: phỏng vấn, công việc'], ['ietrend', '🧭 Tìm hiểu IELTS 2026 (mục tiêu 5.5–6.0)']],
    [['ir', '📖 IELTS Reading bộ trung cấp'], ['il', '🎧 IELTS Listening'], ['w2', '✍️ Writing Task 2 có AI chấm'], ['sp26', '🎤 Speaking 2026 theo nhóm'], ['colo', '🔗 Collocations']],
    [['ir', '📖 IELTS Reading bộ nâng cao'], ['w2', '✍️ Writing Task 2: chủ đề mới'], ['sp26', '🎤 Speaking 2026: Part 2–3'], ['aitalk', '🤖 Luyện nói với AI: tranh luận'], ['colo', '🔗 Collocations & idioms']]]
};
PLANS.kid[-1] = [['be', '🍼 Bé 1–6 tuổi: thẻ hình có tiếng'], ['kplay', '🎪 Khu vui chơi: đếm số, bong bóng chữ cái'], ['ksong', '🎵 Bài hát & chant'], ['kstory', '📖 Truyện tranh (bố mẹ đọc cùng)'], ['newwords', '📘 5–8 từ mới mỗi ngày bằng hình']];
A.planFor = l => l ? (l.kid ? PLANS.kid[l.idx] : PLANS.adult[Math.max(0, l.idx)]) : null;
function showPlan(b, pl, fresh) {
  const list = pl.kid ? PLANS.kid[pl.idx] : PLANS.adult[Math.max(0, pl.idx)];
  const desc = pl.kid ? `Bé hợp với cấp <b>${esc(pl.lv)}</b> của Cambridge.` : pl.idx < 0 ? 'Bạn nên bắt đầu từ nền tảng <b>A1</b>.' : `Trình độ ước tính của bạn: <b>${esc(pl.lv)}</b> (thang CEFR).`;
  b.innerHTML = `<div class="result" style="text-align:left"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="chip">${fresh ? 'Kết quả mới' : 'Kết quả ngày ' + new Date(pl.at).toLocaleDateString('vi')}</span><h2 style="margin:8px 0 4px">${desc}</h2><p class="mute" style="margin:0">Đúng ${pl.score}/${pl.of} câu. Đây là ước tính nhanh qua vốn từ và nghe, chưa thay cho bài thi thật.</p></div><div class="lvbig">${esc(pl.lv)}</div></div></div>
  <div class="sec"><h2>Lộ trình gợi ý cho bạn</h2></div><ol class="plan">${list.map(([h, t], k) => `<li><a href="#${h}"><span class="pn">${k + 1}</span>${esc(t)}<span class="mute">›</span></a></li>`).join('')}</ol>
  <div class="row" style="margin-top:14px"><a class="btn" href="#${list[0][0]}">Bắt đầu bước 1</a><a class="btn ghost" href="#placement-new">Làm lại bài kiểm tra</a></div>`;
  if (fresh) A.confetti && A.confetti(b);
}

/* ---------- bảng theo dõi cho phụ huynh ---------- */
A.route('parent', async (view, args) => {
  await A.need('core');
  const isKid = id => { const l = A.myLevel && A.myLevel(A.store().p[id]); return !!(l && l.kid); };
  const cur = A.prof(), profs = A.profiles().filter(p => isKid(p.id));
  if (!profs.length) {
    const b0 = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '👨‍👩‍👧 Góc phụ huynh', sub: 'Dành cho bố mẹ theo dõi các bé đang học ở trình độ trẻ em (Starters, Movers, Flyers).' });
    b0.innerHTML = `<div class="empty"><h2>Chưa có hồ sơ trẻ em</h2><p>Góc phụ huynh chỉ dùng cho hồ sơ của bé. Người lớn, người đi làm, học sinh lớn và người học IELTS tự xem tiến độ ở trang <a href="#progress">Tiến độ</a>.</p><p class="mute">Để theo dõi con: tạo hồ sơ cho bé (bấm vào ảnh đại diện góc trên), rồi đặt trình độ Bé trong Hồ sơ & trình độ.</p><div class="row" style="justify-content:center"><a class="btn" href="#hoso">👤 Hồ sơ & trình độ</a><a class="btn ghost" href="#progress">📈 Tiến độ của tôi</a></div></div>`;
    return;
  }
  const pid = args[0], pr = profs.find(p => p.id === pid) || profs.find(p => p.id === cur.id) || profs[0];
  const P = A.store().p[pr.id], lvP = A.myLevel(P), mins = P.mins || {}, days = [];
  for (let k = 13; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); days.push(A.dayKey(d)); }
  const mx = Math.max(10, ...days.map(k => mins[k] || 0)), wk = days.slice(7), wMin = Math.round(wk.reduce((n, k) => n + (mins[k] || 0), 0)), wXP = wk.reduce((n, k) => n + (P.days[k] || 0), 0), act = wk.filter(k => (P.days[k] || 0) > 0).length;
  const miss = Object.entries(P.miss || {}).sort((a, b) => b[1].n - a[1].n).slice(0, 16);
  const doneOf = pre => Object.keys(P.done).filter(k => k.startsWith(pre)).length, cnt = k => P.cnt[k] || 0;
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '👨‍👩‍👧 Góc phụ huynh', sub: 'Theo dõi bé học bao lâu, học phần nào và hay sai từ nào. Chỉ hiện các hồ sơ trẻ em. Thời gian chỉ tính lúc đang thao tác trên app.' });
  b.innerHTML = `${profs.length > 1 ? `<div class="zswitch">${profs.map(p => `<a href="#parent-${p.id}"${p.id === pr.id ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`).join('')}</div>` : ''}
  <div class="kpis"><div><b>${wMin}</b><span>phút học 7 ngày qua</span></div><div><b>${act}/7</b><span>ngày có học</span></div><div><b>${wXP}</b><span>XP 7 ngày</span></div><div><b>${A.streakOf ? A.streakOf(P) : (P.streak.count || 0)}</b><span>ngày liên tiếp</span></div><div><b>${A.knownCount(P)}</b><span>từ / thẻ đã thuộc</span></div><div><b>${esc(lvP ? lvP.emo + ' ' + lvP.label.replace('Bé · ', '') : '—')}</b><span>trình độ của bé</span></div></div>
  <div class="panel"><h3>Thời gian học 14 ngày (phút)</h3><div class="mbars">${days.map(k => `<div title="${k}: ${mins[k] || 0} phút"><i style="height:${Math.round(100 * (mins[k] || 0) / mx)}%"></i><small>${k.slice(8)}</small></div>`).join('')}</div></div>
  <div class="grid">
    <div class="panel"><h3>Đã học theo khu</h3><ul class="kv">
      <li><span>🧸 Thẻ trẻ em đã biết</span><b>${Object.keys(P.known).filter(k => k.startsWith('k:')).length}</b></li><li><span>🏆 Cambridge · SGK</span><b>${doneOf('cam:') + doneOf('sgk:')}</b></li><li><span>🎪 Lượt chơi khu vui chơi</span><b>${cnt('kplay')}</b></li><li><span>📖 Truyện đã đọc · 🎵 bài hát</span><b>${cnt('kstory')} · ${cnt('ksong')}</b></li>
      <li><span>📘 Từ mới hôm nay đã học</span><b>${(() => { const n = (P.nw || {})[A.dayKey()]; return n ? n.ids.filter(id => P.srs[id]).length + '/' + n.ids.length : '—'; })()}</b></li><li><span>⚡ Thử thách hôm nay đã làm</span><b>${doneOf('daily:')} ngày</b></li><li><span>🎈 Lượt trò chơi</span><b>${cnt('game')}</b></li><li><span>🗣 Lần luyện nói</span><b>${cnt('speak')}</b></li></ul></div>
    <div class="panel"><h3>Từ hay sai</h3>${miss.length ? `<div class="words misslist">${miss.map(([w, m]) => `<div class="wrow">${A.spk(w)}<div><span class="w">${esc(w)}</span> <span class="chip gray">sai ${m.n} lần</span><div class="vn">${esc(m.vn || '')}</div></div></div>`).join('')}</div><div class="row" style="margin-top:10px"><a class="btn" href="#missdrill">Luyện lại các từ này</a></div>` : '<p class="mute">Chưa có từ nào. Từ trả lời sai trong Thử thách, trò chơi, bài kiểm tra sẽ hiện ở đây.</p>'}</div>
  </div>
  <div class="note">Mẹo: đặt mục tiêu tuần và giờ nhắc học trong <a href="#goals">Nhắc học & mục tiêu</a>. Mỗi bé nên có hồ sơ riêng và đặt trình độ Bé trong <a href="#hoso">Hồ sơ & trình độ</a> để hiện ở đây. Hồ sơ người lớn không hiện trong góc này.</div>`;
});
A.route('missdrill', async view => {
  const P = A.P(), list = Object.entries(P.miss || {}).filter(([, m]) => m.vn).map(([w, m]) => ({ w, vn: m.vn }));
  const b = A.page(view, { crumbs: (A.myLevel() || {}).kid ? [['home', 'Trang chủ'], ['parent', 'Phụ huynh']] : [['home', 'Trang chủ'], ['progress', 'Tiến độ']], title: '🔁 Luyện lại từ hay sai', sub: 'Trả lời đúng thì từ đó giảm số lần sai, đúng đủ thì rời khỏi danh sách.' });
  if (list.length < 2) { b.innerHTML = '<div class="empty">Chưa đủ từ hay sai để luyện. Làm Thử thách hôm nay hoặc chơi trò chơi trước nhé.</div>'; return; }
  const qs = A.shuffle(list).slice(0, 10); let i = 0, ok = 0;
  const others = [...list, ...[['apple', 'quả táo'], ['water', 'nước'], ['house', 'ngôi nhà'], ['happy', 'vui vẻ']].map(([w, vn]) => ({ w, vn }))];
  const draw = () => {
    if (i >= qs.length) { A.addXP(ok * 2); b.innerHTML = `<div class="result"><div class="big">${ok}/${qs.length}</div><p>Đã luyện xong.</p><div class="row" style="justify-content:center">${(A.myLevel() || {}).kid ? '<a class="btn" href="#parent">Về góc phụ huynh</a>' : '<a class="btn" href="#progress">Về Tiến độ</a>'}</div></div>`; return; }
    const q = qs[i], opts = A.shuffle([q, ...A.pick(others.filter(x => x.w !== q.w && x.vn !== q.vn), 3)]);
    b.innerHTML = `${progTop(i, qs.length)}<div class="dq"><h2>${esc(q.w)} ${A.spk(q.w)}</h2></div><div class="dopts">${opts.map(o => `<button class="opt" data-w="${esc(o.w)}">${esc(o.vn)}</button>`).join('')}</div>`;
    A.say(q.w);
    $('.dopts', b).onclick = e => { const x = e.target.closest('button'); if (!x || b._lk) return; b._lk = true; const r = x.dataset.w === q.w; x.classList.add(r ? 'ok' : 'bad'); if (r) { ok++; A.hit(q.w); } else { A.miss(q.w, q.vn); $$('.dopts button', b).forEach(y => y.dataset.w === q.w && y.classList.add('ok')); } setTimeout(() => { b._lk = false; i++; draw(); }, r ? 700 : 1500); };
  };
  draw();
});

/* ---------- luyện nói với AI ---------- */
const SCEN = [
  ['cafe', '☕', 'Gọi đồ ở quán cà phê', 'You are a friendly barista in a coffee shop in London. Take the learner\'s order, ask about size, milk and payment.', 'Hi there! Welcome to Bean Corner. What can I get for you today?', 'A2'],
  ['direct', '🗺', 'Hỏi đường khi du lịch', 'You are a helpful local in Sydney. The learner is a tourist asking for directions to places (station, museum, beach).', 'Hello! You look a bit lost. Can I help you find something?', 'A2'],
  ['hotel', '🏨', 'Nhận phòng khách sạn', 'You are a hotel receptionist. Handle check-in: booking name, nights, breakfast, Wi-Fi, a small problem with the room.', 'Good evening and welcome to the Harbour Hotel. Do you have a reservation?', 'A2'],
  ['doctor', '🩺', 'Đi khám bệnh', 'You are a kind GP doctor. Ask about symptoms, how long, give simple advice.', 'Hello, please have a seat. What seems to be the problem today?', 'B1'],
  ['shop', '🛍', 'Mua sắm, đổi trả hàng', 'You are a shop assistant in a clothing store. The learner wants to buy or return an item; discuss size, colour, price, receipt.', 'Hi! Are you looking for anything in particular today?', 'A2'],
  ['job', '💼', 'Phỏng vấn xin việc', 'You are an HR manager interviewing the learner for an office job at an international company. Ask typical interview questions one at a time.', 'Good morning, thanks for coming in. Could you start by telling me a little about yourself?', 'B1'],
  ['site', '🏗', 'Họp giao ban công trường', 'You are a British site manager on a construction project in Vietnam. Discuss progress, safety, delays, materials and deadlines with the learner (an engineer).', 'Morning! Let\'s go through today\'s progress. How did the concrete pour go yesterday?', 'B1'],
  ['client', '📞', 'Gọi điện cho khách hàng', 'You are a client from Singapore on a phone call. The learner works for a supplier; discuss an order, a delay, and agree on next steps.', 'Hello, this is Grace from Lion Trading. I\'m calling about our order from last week.', 'B2'],
  ['ielts1', '🎤', 'IELTS Speaking Part 1', 'You are an IELTS examiner doing Part 1. Ask short questions on familiar topics (home, work or study, hobbies, weather). One question at a time, like the real test.', 'Good afternoon. My name is Sarah. Can you tell me your full name, please? ... Now, let\'s talk about where you live. Do you live in a house or an apartment?', 'B2'],
  ['debate', '⚖️', 'Tranh luận một chủ đề', 'You are a debate partner. Pick a current topic (AI and jobs, remote work, social media for kids) and politely challenge the learner\'s opinions, asking for reasons and examples.', 'Let\'s have a friendly debate. Some people say AI will take most office jobs in ten years. Do you agree?', 'C1'],
  ['kid', '🧸', 'Bé trò chuyện (trẻ em)', 'You are Teddy, a friendly teddy bear talking to a young child (6–10, Cambridge Starters–Movers level). Use very short, simple sentences and ask about colours, animals, family, food, toys. Be warm and encouraging.', 'Hi! I\'m Teddy the bear. What\'s your name?', 'Pre A1']];
A.route('aitalk', async (view, args) => {
  await A.prepAI();
  const sc = SCEN.find(s => s[0] === args[0]);
  if (!sc) {
    const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🤖 Luyện nói với AI', sub: 'Chọn một tình huống. Bạn nói (hoặc gõ) bằng tiếng Anh, AI đóng vai, trả lời bằng giọng đọc và sửa câu cho bạn. Cuối buổi có chấm điểm.' });
    b.innerHTML = `${A.aiKind() ? A.aiNote() : `<div class="note">AI cần mở app trong claude.ai (đã đăng nhập) hoặc nhập API key trong <a href="#caidat">Cài đặt</a>. Khi chưa có AI, bạn vẫn luyện được với <a href="#dlg">hội thoại mẫu</a> và <a href="#sp26">Speaking 2026</a>.</div>`}
    ${(() => { const ml = A.myLevel && A.myLevel(), ord = ['Pre A1', 'A2', 'B1', 'B2', 'C1'], lvi = ml ? (ml.kid ? 0 : [1, 1, 2, 3, 4][ml.idx]) : -1, fit = s => ml && (ml.kid ? s[0] === 'kid' : s[0] !== 'kid' && Math.abs(ord.indexOf(s[5]) - lvi) <= 1); const list = ml ? [...SCEN.filter(fit), ...SCEN.filter(s => !fit(s))] : SCEN; return `${ml ? `<p class="mute">Sắp xếp theo trình độ <b>${esc(ml.label)}</b> của ${esc(A.prof().name)}. AI sẽ nói ở mức phù hợp.</p>` : ''}<div class="playgrid">${list.map(s => `<a class="pcard" href="#aitalk-${s[0]}" style="--pc:${s[0] === 'kid' ? '#f59e0b' : '#2563eb'}"><span class="pe">${s[1]}</span><b>${esc(s[2])}</b><small>Mức gợi ý: ${esc(s[5])}</small>${fit(s) ? '<i>✓ Hợp trình độ</i>' : ''}</a>`).join('')}</div>`; })()}`;
    return;
  }
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['aitalk', 'Luyện nói với AI']], title: `${sc[1]} ${sc[2]}`, sub: 'Bấm micro để nói, hoặc gõ câu trả lời. Mỗi lượt AI sẽ trả lời và gợi ý câu đúng hơn (nếu cần).' });
  const hist = [{ r: 'ai', t: sc[4] }];
  b.innerHTML = `${A.aiNote()}<div class="chat" id="chat"></div><div id="fb"></div>
    <form class="chatin" id="cin"><button type="button" class="mic" id="mic" aria-label="Nói">${A.ic('mic')}</button><input id="ctx" placeholder="Nói hoặc gõ câu trả lời bằng tiếng Anh…" autocomplete="off"><button class="btn">Gửi</button></form>
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="end">Kết thúc & chấm điểm</button><span class="mute" id="cst"></span></div>`;
  const chat = $('#chat', b);
  const paint = () => { chat.innerHTML = hist.map(m => `<div class="cmsg ${m.r}">${m.r === 'ai' ? `<span class="who">${sc[1]}</span>` : ''}<div class="tx">${esc(m.t)}${m.fix ? `<div class="fix">✏️ ${esc(m.fix)} ${A.spk(m.fix)}</div>` : ''}${m.tip ? `<div class="tip">💡 ${esc(m.tip)}</div>` : ''}</div>${m.r === 'ai' ? A.spk(m.t) : ''}</div>`).join(''); chat.scrollTop = chat.scrollHeight; };
  paint(); A.say(sc[4]);
  const busy = v => { b._busy = v; $('#cst', b).textContent = v ? 'AI đang trả lời…' : ''; };
  const send = async text => {
    text = text.trim(); if (!text || b._busy) return;
    if (!A.aiKind()) { A.toast('Chưa có AI: hãy mở trong claude.ai hoặc nhập API key trong Cài đặt'); return; }
    const me = { r: 'me', t: text }; hist.push(me); paint(); busy(true);
    const conv = hist.map(m => (m.r === 'ai' ? 'Partner: ' : 'Learner: ') + m.t).join('\n');
    const ml = A.myLevel && A.myLevel(), tl = ml ? ml.cefr : sc[5];
    const prompt = `Role-play for an English learner from Vietnam. Scenario: ${sc[3]} The learner's level is ${tl} (CEFR): keep your language at or slightly above that level${ml && ml.kid ? ', very short and simple for a young child' : ''}.\nConversation so far:\n${conv}\n\nReply ONLY with JSON: {"reply":"your next line in character, natural spoken English, 1-3 short sentences, end with a question to keep the conversation going","fix":"a corrected, more natural version of the learner's LAST message if it has mistakes or sounds unnatural, else empty string","tip":"one very short tip in Vietnamese about the mistake or a useful phrase, else empty string"}`;
    try {
      const raw = await A.ask(prompt); const j = JSON.parse((raw.match(/\{[\s\S]*\}/) || ['{}'])[0]);
      me.fix = j.fix || ''; me.tip = j.tip || '';
      hist.push({ r: 'ai', t: j.reply || 'Sorry, could you say that again?' }); paint(); A.addXP(3); A.say(j.reply || '');
    } catch (e) { hist.splice(hist.indexOf(me), 1); paint(); $('#ctx', b).value = text; A.aiFail(e); }
    busy(false);
  };
  $('#cin', b).onsubmit = e => { e.preventDefault(); const v = $('#ctx', b).value; $('#ctx', b).value = ''; send(v); };
  $('#mic', b).onclick = async () => {
    const m = $('#mic', b); if (m.classList.contains('on')) { A.stopListen(); return; }
    if (!A.micKind()) { A.toast('Trình duyệt này chưa nhận giọng nói, bạn gõ câu trả lời nhé'); return; }
    m.classList.add('on'); try { const t = await A.listen(p => { $('#ctx', b).value = p; }, 15000); m.classList.remove('on'); if (t) { $('#ctx', b).value = ''; send(t); } } catch (e) { m.classList.remove('on'); A.toast('Không dùng được micro'); }
  };
  $('#end', b).onclick = async () => {
    const mine = hist.filter(m => m.r === 'me'); if (mine.length < 2) { A.toast('Nói thêm vài câu rồi hãy chấm điểm nhé'); return; }
    if (!A.aiKind() || b._busy) return; busy(true);
    const conv = hist.map(m => (m.r === 'ai' ? 'Partner: ' : 'Learner: ') + m.t).join('\n');
    try {
      const raw = await A.ask(`Evaluate the Learner's English in this speaking role-play (scenario: ${sc[2]}; learner level ${(A.myLevel && A.myLevel() || {}).cefr || sc[5]}). The learner's lines come from speech recognition, so treat odd words as possible pronunciation problems.\n${conv}\n\nReply ONLY with JSON: {"fluency":0-10,"grammar":0-10,"vocabulary":0-10,"pronunciation":0-10,"level":"CEFR estimate","good":["2 things done well, Vietnamese"],"improve":["3 concrete improvements, Vietnamese, with an English example each"],"phrases":["4 useful English phrases for this situation"]}`);
      const j = JSON.parse((raw.match(/\{[\s\S]*\}/) || ['{}'])[0]);
      A.count('aitalk'); A.addXP(15);
      const sc4 = ['fluency', 'grammar', 'vocabulary', 'pronunciation'], nm = { fluency: 'Trôi chảy', grammar: 'Ngữ pháp', vocabulary: 'Từ vựng', pronunciation: 'Độ rõ phát âm' };
      $('#fb', b).innerHTML = `<div class="result" style="text-align:left"><h2 style="margin-top:0">Kết quả buổi nói · ước tính ${esc(j.level || '')}</h2><div class="kpis">${sc4.map(k => `<div><b>${esc(String(j[k] ?? '–'))}/10</b><span>${nm[k]}</span></div>`).join('')}</div>
        <h3>👍 Làm tốt</h3><ul>${(j.good || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>🎯 Cần cải thiện</h3><ul>${(j.improve || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>🗣 Cụm từ nên dùng</h3><div class="words">${(j.phrases || []).map(x => `<div class="wrow">${A.spk(x)}<div class="w" style="font-weight:600">${esc(x)}</div></div>`).join('')}</div></div>`;
      $('#fb', b).scrollIntoView({ behavior: 'smooth' });
    } catch (e) { A.aiFail(e); }
    busy(false);
  };
});

/* ---------- truyện tranh tương tác ---------- */
const wordsHTML = s => s.split(/(\s+)/).map(t => /\S/.test(t) ? `<button class="tw" data-say="${esc(t.replace(/[^A-Za-z'-]/g, ''))}">${esc(t)}</button>` : t).join('');
A.route('kstory', async (view, args) => {
  await A.need('kplus'); const ST = D.kplus.stories, P = A.P();
  if (!args[0]) {
    const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: '📖 Truyện tranh tương tác', sub: 'Truyện ngắn tự viết cho bé theo cấp Starters, Movers, Flyers. Chạm vào từng chữ để nghe, bấm "Đọc cho bé" để nghe cả trang.' });
    b.innerHTML = `<div class="playgrid">${ST.map(s => `<a class="pcard" href="#kstory-${s.id}" style="--pc:#8b5cf6"><span class="pe">${s.emo}</span><b>${esc(s.t)}</b><small>${esc(s.vn)}</small><i>${esc(s.lv)}${P.done['kst:' + s.id] ? ' · ✓ đã đọc' : ''}</i></a>`).join('')}</div>`; return;
  }
  const s = ST.find(x => x.id === args[0]); if (!s) return A.go('kstory');
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['kstory', 'Truyện']], title: `${s.emo} ${s.t}`, sub: s.vn });
  let pg = 0, vn = false;
  const draw = () => {
    if (pg >= s.pages.length) return quiz();
    const p = s.pages[pg];
    b.innerHTML = `<div class="book"><div class="scene">${esc(p[0])}</div><p class="stx">${wordsHTML(p[1])}</p>${vn ? `<p class="svn">${esc(p[2])}</p>` : ''}
      <div class="row" style="justify-content:center"><button class="btn" id="rd">${A.ic('speaker')} Đọc cho bé</button><button class="btn ghost" id="vn">${vn ? 'Ẩn' : 'Xem'} nghĩa tiếng Việt</button></div>
      <div class="pager"><button class="btn ghost" id="pv" ${pg ? '' : 'disabled'}>‹ Trang trước</button><span>${pg + 1}/${s.pages.length}</span><button class="btn" id="nx">${pg === s.pages.length - 1 ? 'Đố vui ›' : 'Trang sau ›'}</button></div></div>`;
    const read = () => { const ws = $$('.tw', b); let k = 0; const per = 330 / A.S().rate; ws.forEach(w => w.classList.remove('hl')); const t = setInterval(() => { ws.forEach(w => w.classList.remove('hl')); if (k < ws.length) ws[k++].classList.add('hl'); else clearInterval(t); }, per); A.say(p[1], { rate: .85 }).then(() => { clearInterval(t); ws.forEach(w => w.classList.remove('hl')); }); };
    $('#rd', b).onclick = read; $('#vn', b).onclick = () => { vn = !vn; draw(); };
    $('#pv', b).onclick = () => { pg--; draw(); }; $('#nx', b).onclick = () => { pg++; draw(); if (pg < s.pages.length) setTimeout(read, 300); };
  };
  const quiz = () => {
    let i = 0, ok = 0;
    const q1 = () => {
      if (i >= s.quiz.length) { if (!P.done['kst:' + s.id]) { P.done['kst:' + s.id] = 1; A.addXP(15); } A.count('kstory'); A.count('kplay'); A.save(); b.innerHTML = `<div class="result"><div class="big">${ok}/${s.quiz.length}</div><p>Bé đọc xong truyện rồi! 🎉</p><div class="row" style="justify-content:center"><a class="btn" href="#kstory">Truyện khác</a><button class="btn ghost" id="again">Đọc lại</button></div></div>`; A.confetti && A.confetti(b); $('#again', b).onclick = () => { pg = 0; draw(); }; return; }
      const [q, a, opts] = s.quiz[i];
      b.innerHTML = `${progTop(i, s.quiz.length)}<div class="dq"><span class="chip">Đố vui</span><h2>${esc(q)} ${A.spk(q)}</h2></div><div class="dopts">${A.shuffle(opts).map(o => `<button class="opt" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      A.say(q);
      $('.dopts', b).onclick = e => { const x = e.target.closest('button'); if (!x || b._lk) return; b._lk = true; const r = x.dataset.a === a; x.classList.add(r ? 'ok' : 'bad'); if (r) ok++; $$('.dopts button', b).forEach(y => y.dataset.a === a && y.classList.add('ok')); A.say(a); setTimeout(() => { b._lk = false; i++; q1(); }, 1400); };
    };
    q1();
  };
  draw(); setTimeout(() => $('#rd', b) && $('#rd', b).click(), 400);
});

/* ---------- bài hát & chant ---------- */
A.route('ksong', async (view, args) => {
  await A.need('kplus'); const SG = D.kplus.songs;
  if (!args[0]) {
    const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: '🎵 Bài hát & chant cho bé', sub: 'Lời tự soạn, có chữ chạy theo lời. Bé nghe, đọc theo và vỗ tay theo nhịp.' });
    b.innerHTML = `<div class="playgrid">${SG.map(s => `<a class="pcard" href="#ksong-${s.id}" style="--pc:#f59e0b"><span class="pe">${s.emo}</span><b>${esc(s.t)}</b><small>${esc(s.vn)}</small></a>`).join('')}</div>`; return;
  }
  const s = SG.find(x => x.id === args[0]); if (!s) return A.go('ksong');
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['ksong', 'Bài hát']], title: `${s.emo} ${s.t}`, sub: s.vn });
  b.innerHTML = `<div class="karaoke">${s.lines.map((l, i) => `<div class="kl" data-i="${i}"><p>${l[0].split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p><small>${esc(l[1])}</small></div>`).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="play">${A.ic('play')} Hát cùng bé</button><label class="row" style="gap:6px"><input type="checkbox" id="slow"> Chậm</label><button class="btn ghost" id="stop">${A.ic('stop')} Dừng</button></div>`;
  let tok = null, tm = null;
  const clear = () => { clearInterval(tm); $$('.kl', b).forEach(x => x.classList.remove('on')); $$('.kl span', b).forEach(x => x.classList.remove('hl')); };
  $('#play', b).onclick = async () => {
    clear(); tok = {}; const me = tok; const rate = $('#slow', b).checked ? .75 : .95;
    for (let i = 0; i < s.lines.length; i++) {
      if (tok !== me) return;
      const el = $(`.kl[data-i="${i}"]`, b), ws = $$('span', el); el.classList.add('on'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      let k = 0; clearInterval(tm); tm = setInterval(() => { if (k < ws.length) ws[k++].classList.add('hl'); }, 360 / rate / A.S().rate);
      await A.say(s.lines[i][0], { rate }); clearInterval(tm); ws.forEach(w => w.classList.add('hl'));
      await new Promise(r => setTimeout(r, 300)); el.classList.remove('on');
    }
    if (tok === me) { clear(); A.count('ksong'); A.count('kplay'); A.addXP(5); A.toast('Hay quá! 👏'); }
  };
  $('#stop', b).onclick = () => { tok = null; A.stop(); clear(); };
});

/* ---------- nhắc học & mục tiêu tuần ---------- */
A.route('goals', async view => {
  const S = A.S(); S.wgoal = S.wgoal || 5; S.remind = S.remind || { on: false, time: '19:30' };
  const days = weekDays(), P = A.P(), done = days.filter(k => (P.days[k] || 0) >= S.goal).length, studied = days.filter(k => (P.days[k] || 0) > 0).length;
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '⏰ Nhắc học & mục tiêu tuần', sub: 'Đặt số ngày học mỗi tuần, mục tiêu XP mỗi ngày và giờ nhắc học.' });
  const names = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  b.innerHTML = `<div class="panel"><h3>Tuần này: ${studied}/${S.wgoal} ngày học · ${done} ngày đạt ${S.goal} XP</h3><div class="wdots">${days.map((k, i) => `<div class="${(P.days[k] || 0) >= S.goal ? 'full' : (P.days[k] || 0) > 0 ? 'half' : ''}${k === A.dayKey() ? ' today' : ''}"><b>${names[i]}</b><span>${P.days[k] || 0}</span></div>`).join('')}</div>${A.bar(Math.min(studied, S.wgoal), S.wgoal)}</div>
  <div class="panel"><h3>Mục tiêu</h3><div class="row"><label>Số ngày học mỗi tuần <select id="wg">${[3, 4, 5, 6, 7].map(n => `<option ${n === S.wgoal ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>XP mỗi ngày <select id="dg">${[20, 30, 50, 80, 120].map(n => `<option ${n === S.goal ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div></div>
  <div class="panel"><h3>Nhắc học hằng ngày</h3><div class="row"><label class="row" style="gap:6px"><input type="checkbox" id="ron" ${S.remind.on ? 'checked' : ''}> Bật nhắc khi đang mở app</label><label>Giờ nhắc <input type="time" id="rt" value="${esc(S.remind.time)}"></label></div>
  <p class="mute">Khi đến giờ mà hôm nay chưa đạt mục tiêu, app hiện thông báo (nếu trình duyệt cho phép) hoặc lời nhắc trên màn hình. Muốn nhắc cả khi không mở app, hãy thêm lời nhắc vào lịch điện thoại:</p>
  <div class="row"><button class="btn" id="ics">📅 Tải lời nhắc vào lịch (.ics)</button><button class="btn ghost" id="perm">🔔 Cho phép thông báo</button></div></div>`;
  $('#wg', b).onchange = e => { S.wgoal = +e.target.value; A.save(); A.render(); };
  $('#dg', b).onchange = e => { S.goal = +e.target.value; A.save(); A.paintTop(); A.render(); };
  $('#ron', b).onchange = e => { S.remind.on = e.target.checked; A.save(); A.toast(e.target.checked ? 'Đã bật nhắc học' : 'Đã tắt nhắc học'); };
  $('#rt', b).onchange = e => { S.remind.time = e.target.value || '19:30'; A.save(); };
  $('#perm', b).onclick = async () => { if (!('Notification' in window)) return A.toast('Trình duyệt này không hỗ trợ thông báo'); const r = await Notification.requestPermission(); A.toast(r === 'granted' ? 'Đã cho phép thông báo' : 'Chưa được phép thông báo'); };
  $('#ics', b).onclick = () => {
    const [h, m] = (S.remind.time || '19:30').split(':'), d = new Date(), st = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${h}${m}00`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lingo Engo//VI', 'BEGIN:VEVENT', 'UID:lingoengo-remind-' + Date.now() + '@lingoengo', 'DTSTAMP:' + st, 'DTSTART:' + st, 'DURATION:PT15M', 'RRULE:FREQ=DAILY', 'SUMMARY:📚 Học tiếng Anh với Lingo Engo', 'DESCRIPTION:Mỗi ngày 15 phút: ' + location.href.split('#')[0], 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Đến giờ học tiếng Anh rồi!', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'nhac-hoc-lingo-engo.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
});
setInterval(() => {
  try {
    const S = A.S(); if (!S.remind || !S.remind.on) return;
    const now = new Date(), [h, m] = S.remind.time.split(':').map(Number), k = A.dayKey();
    if (now.getHours() * 60 + now.getMinutes() < h * 60 + m || S.remindLast === k || A.todayXP() >= S.goal) return;
    S.remindLast = k; A.save(true, true);
    const msg = `Hôm nay bạn mới có ${A.todayXP()}/${S.goal} XP. Học thêm 10 phút nhé!`;
    if ('Notification' in window && Notification.permission === 'granted') new Notification('Lingo Engo · đến giờ học', { body: msg, icon: 'icons/icon-192.png' });
    else A.toast('⏰ ' + msg);
  } catch (e) { }
}, 60000);

/* ---------- thi đua: gia đình (cùng máy) & nhóm bạn (trao đổi mã điểm) ---------- */
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '');
const dec = t => { try { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^LE-/, ''))))); return o && typeof o.n === 'string' && typeof o.xp === 'number' ? o : null; } catch (e) { return null; } };
A.route('rank', async view => {
  const S = A.S(), st = A.store(); S.peers = S.peers || {};
  const fam = A.profiles().map(p => ({ n: p.name, xp: A.weekXP(st.p[p.id]), c: p.color })).sort((a, b) => b.xp - a.xp);
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🏆 Thi đua', sub: 'So XP tuần này (tính từ thứ Hai). Cả nhà dùng chung máy, hoặc nhóm bạn / lớp học gửi mã điểm cho nhau.' });
  const medal = i => ['🥇', '🥈', '🥉'][i] || (i + 1);
  const paint = () => {
    const wk = A.weekKey(), myName = S.nick || A.prof().name, mine = { n: myName.slice(0, 24), xp: A.weekXP(), wk, id: S.peerId || (S.peerId = Math.random().toString(36).slice(2, 8)) };
    const code = 'LE-' + enc(mine);
    const rows = [{ ...mine, me: true }, ...Object.values(S.peers).filter(p => p.id !== mine.id).map(p => ({ ...p, xp: p.wk === wk ? p.xp : 0 }))].sort((a, b) => b.xp - a.xp);
    b.innerHTML = `<div class="grid"><div class="panel"><h3>👨‍👩‍👧 Gia đình (trên máy này)</h3>${fam.length > 1 ? `<ol class="lb">${fam.map((f, i) => `<li><span class="md">${medal(i)}</span><span class="av" style="background:${esc(f.c)}">${esc((f.n.trim()[0] || '?').toUpperCase())}</span><b>${esc(f.n)}</b><span>${f.xp} XP</span></li>`).join('')}</ol>` : `<p class="mute">Máy này đang có 1 người học. Bật "nhiều người dùng chung máy" trong <a href="#caidat">Cài đặt</a> và thêm người để cả nhà thi đua.</p>`}</div>
    <div class="panel"><h3>🏫 Nhóm bạn / lớp học</h3><ol class="lb">${rows.map((r, i) => `<li${r.me ? ' class="me"' : ''}><span class="md">${medal(i)}</span><b>${esc(r.n)}${r.me ? ' (bạn)' : ''}</b><span>${r.xp} XP</span>${r.me ? '' : `<button class="btn sm ghost" data-del="${esc(r.id)}" aria-label="Xoá">✕</button>`}</li>`).join('')}</ol>
    <p class="mute" style="margin-top:12px">1. Gửi mã điểm của bạn cho bạn bè (Zalo, Messenger…). 2. Dán mã của bạn bè vào ô dưới. Gửi lại mã mới khi điểm tăng.</p>
    <div class="row"><label style="flex:1">Tên hiển thị <input id="nick" value="${esc(myName)}" maxlength="24"></label></div>
    <div class="row" style="margin-top:8px"><input id="mycode" readonly value="${esc(code)}" style="flex:1;font-family:monospace;font-size:12px"><button class="btn" id="cp">Chép mã của tôi</button></div>
    <div class="row" style="margin-top:8px"><input id="paste" placeholder="Dán mã điểm của bạn bè (bắt đầu bằng LE-)" style="flex:1"><button class="btn ghost" id="add">Thêm</button></div></div></div>`;
    $('#nick', b).onchange = e => { S.nick = e.target.value.trim().slice(0, 24); A.save(); paint(); };
    $('#cp', b).onclick = () => { const i = $('#mycode', b); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => A.toast('Đã chép mã điểm'), () => { document.execCommand && document.execCommand('copy'); A.toast('Đã chọn mã, bấm sao chép'); }); };
    $('#add', b).onclick = () => { const o = dec($('#paste', b).value); if (!o || !o.id) return A.toast('Mã chưa đúng, hãy dán nguyên mã bắt đầu bằng LE-'); if (o.id === mine.id) return A.toast('Đây là mã của bạn'); S.peers[o.id] = { n: o.n.slice(0, 24), xp: Math.max(0, Math.min(99999, o.xp | 0)), wk: String(o.wk || ''), id: String(o.id).slice(0, 8) }; A.save(); A.toast('Đã thêm ' + o.n); paint(); };
    b.onclick = e => { const x = e.target.closest('[data-del]'); if (!x) return; delete S.peers[x.dataset.del]; A.save(); paint(); };
  };
  paint();
});
})();
