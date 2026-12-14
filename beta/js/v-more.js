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
/* 4.1.0: các trang không phải học (trang chủ, menu, cài đặt, tài khoản, thành tựu…): không tính phút học, không tính "mục đã học" */
A.NOSTUDY = new Set(['home', 'hoc', 'luyen', 'progress', 'caidat', 'taikhoan', 'hoso', 'info', 'caiapp', 'badges', 'huyhieu', 'capbac', 'rank', 'goals', 'quantri', 'dangky', 'parent', 'kidonly', 'duyet', 'search', 'placement', 'kreport', 'map', 'kids', 'gen', 'ielts',
  /* 4.1.0-beta.3: xem bộ sưu tập, in phiếu, chăm thú cưng, danh sách trang học ngoài app, trang nhiệm vụ: không phải học */
  'ksticker', 'kprint', 'kpet', 'online', 'nhiemvu']);
/* 4.1.0-beta.3: đếm "giờ học thật" (cũng là EXP: 1 phút học thật = 1 EXP). Chỉ đếm khi cả 4 điều kiện cùng đúng:
   1) app đang hiện trước mặt (không ẩn, không chuyển sang app / tab khác, cửa sổ đang được chọn);
   2) đang ở một trang học (trang chủ, menu, cài đặt, tài khoản, thành tựu… không tính);
   3) có thao tác trong 60 giây gần nhất (chạm, bấm, gõ, cuộn, rê chuột) HOẶC app đang đọc tiếng Anh (nghe bài, nghe hội thoại);
   4) hôm nay chưa quá 6 giờ.
   Treo app, để máy đó rồi đi chỗ khác: sau 1 phút là dừng đếm. Mỗi lần đếm 15 giây. */
let lastAct = 0, dirty = 0;
const STUDY_TICK = 15000, STUDY_IDLE = 60000, STUDY_CAP = 360;
const act = () => { lastAct = Date.now(); };
['pointerdown', 'keydown', 'touchstart', 'wheel', 'input', 'scroll'].forEach(ev => addEventListener(ev, act, { passive: true, capture: true }));
let mmT = 0; addEventListener('mousemove', () => { const t = Date.now(); if (t - mmT > 2000) { mmT = t; lastAct = t; } }, { passive: true });
A.studyNow = () => {
  try {
    if (document.hidden || !A.P || A.NOSTUDY.has((A.current || {}).name || 'home')) return false;
    if (document.hasFocus && !document.hasFocus()) return false;
    return Date.now() - lastAct <= STUDY_IDLE || !!(A.isSpeaking && A.isSpeaking());
  } catch (e) { return false; }
};
setInterval(() => {
  if (!A.studyNow()) return;
  try {
    const P = A.P(); P.mins = P.mins || {}; const k = A.dayKey(), m = P.mins[k] || 0; if (m >= STUDY_CAP) return;
    P.mins[k] = Math.round((m + STUDY_TICK / 60000) * 100) / 100;
    if (++dirty >= 4) { dirty = 0; A.save(); }
    A.studyTick && A.studyTick();
  } catch (e) { }
}, STUDY_TICK);
addEventListener('pagehide', () => { if (dirty) { dirty = 0; try { A.save(true); } catch (e) { } } });
const weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const weekDays = () => { const s = weekStart(); return Array.from({ length: 7 }, (_, i) => { const d = new Date(s); d.setDate(s.getDate() + i); return A.dayKey(d); }); };
A.weekXP = (P = A.P()) => weekDays().reduce((n, k) => n + (P.days[k] || 0), 0);
A.weekKey = () => A.dayKey(weekStart());

/* ---------- kiểm tra trình độ ----------
   4.1.0: làm lại cho đúng trình độ (trước đây người biết tiếng Anh cơ bản hay bị xếp C1 ≈ IELTS 7.0).
   Nguyên nhân cũ: từ của "cấp C1" lấy theo kho từ (khoảng 2/3 số từ ở đó thật ra chỉ A1–B2), mỗi cấp chỉ 4 câu, câu nghe chỉ cần nhận mặt chữ,
   đáp án nhiễu khác từ loại nên dễ loại trừ.
   Bài mới: mỗi cấp A1 → C1 có 6 câu: 2 câu nghĩa của từ, 1 câu nghe rồi chọn nghĩa, 1 câu chọn từ điền vào câu (có câu tiếng Việt để không mơ hồ),
   2 câu ngữ pháp. Từ lấy theo cấp CEFR chuẩn (data/cefr.js: CEFR-J + Octanove), đáp án nhiễu cùng cấp, cùng từ loại.
   Điểm có trừ đoán mò: k = (đúng − sai/3) / số câu; "Mình chưa biết" không bị trừ. k ≥ 0,75 → qua cấp; k < 0,4 → dừng;
   lưng chừng → thêm 4 câu (2 nghĩa, 1 điền từ, 1 ngữ pháp) và qua nếu k ≥ 0,6 (riêng C1: 0,8 và 0,65). Kết quả = cấp cao nhất qua liên tiếp. */
const PLACE_V = 2, BASE = ['mean', 'gram', 'listen', 'mean', 'gap', 'gram'], EXT = ['mean', 'gap', 'gram', 'mean'];
const posK = p => (String(p || '').toLowerCase().match(/[a-z]+/) || [''])[0];
const shortVn = s => { s = String(s || '').trim(); return s.length > 70 ? s.slice(0, 68).replace(/[\s,;]+\S*$/, '') + '…' : s; };
let tB = null;
const tbank = () => {
  if (tB) return tB; const out = [[], [], [], [], [], []];
  D.vocab.levels.forEach((L, li) => li !== 4 && L.t.forEach((t, ti) => t.w.forEach((w, wi) => { /* bỏ từ chuyên ngành */
    const c = A.cefrOf && A.cefrOf(li, ti, wi); if (!c || !c.rel || !w[0] || !w[3]) return;
    const en = String(w[0]).trim(); if (!/^[a-z][a-z'-]*[a-z]$/.test(en) || en.length < 3) return; /* từ đơn viết thường (bỏ cụm từ, tên riêng) */
    if (A.norm(w[3]).includes(A.norm(en))) return; /* bỏ từ mượn: app, email, video… */
    out[Math.min(5, c.lv)].push({ w: en, vn: String(w[3]), pos: posK(w[2]), ex: String(w[6] || ''), exvn: String(w[7] || '') });
  })));
  return (tB = out);
};
const reW = w => new RegExp('\\b' + w.replace(/[-'.]/g, m => '\\' + m) + '\\b', 'i');
const gapOf = x => { if (!x.ex || x.ex.length > 150 || !x.exvn) return null; const m = reW(x.w).exec(x.ex); return m ? x.ex.slice(0, m.index) + '_____' + x.ex.slice(m.index + m[0].length) : null; };
/* đáp án nhiễu: cùng cấp, ưu tiên cùng từ loại, không trùng nghĩa / không trùng từ */
const distract = (pool, x, n, key, bad) => {
  const seen = new Set([A.norm(key(x))]), out = [];
  for (const y of [...A.shuffle(pool.filter(y => y.pos === x.pos)), ...A.shuffle(pool.filter(y => y.pos !== x.pos))]) {
    if (y === x || y.w === x.w) continue; const k = A.norm(key(y)); if (!k || seen.has(k) || (bad && bad(y))) continue;
    seen.add(k); out.push(y); if (out.length >= n) break;
  }
  return out;
};
const mkItems = (L, plan, used) => {
  const P = tbank()[L] || [], G = ((D.cefr && D.cefr.g) || []).filter(g => g[0] === L), out = [];
  for (let kind of plan) {
    if (kind === 'gram') {
      const g = A.shuffle(G.filter(g => !used.has('g:' + g[1])))[0];
      if (g) { used.add('g:' + g[1]); out.push({ kind, q: g[1], opts: A.shuffle(g[2].map((t, k) => ({ t, ok: k === g[3] }))) }); continue; }
      kind = 'mean';
    }
    let x = null;
    for (const y of A.shuffle(P)) { if (used.has(y.w)) continue; if (kind === 'gap' && !gapOf(y)) continue; x = y; break; }
    if (!x && kind === 'gap') { kind = 'mean'; for (const y of A.shuffle(P)) if (!used.has(y.w)) { x = y; break; } }
    if (!x) continue; used.add(x.w);
    if (kind === 'gap') {
      const sent = gapOf(x), d = distract(P, x, 3, y => y.w, y => reW(y.w).test(x.ex));
      out.push({ kind, w: x.w, vn: x.vn, q: sent, hint: x.exvn, opts: A.shuffle([{ t: x.w, ok: true }, ...d.map(y => ({ t: y.w, ok: false }))]) });
    } else {
      if (kind === 'listen' && !(A.hasTTS && A.hasTTS())) kind = 'mean';
      const d = distract(P, x, 3, y => shortVn(y.vn));
      out.push({ kind, w: x.w, vn: x.vn, opts: A.shuffle([{ t: shortVn(x.vn), ok: true }, ...d.map(y => ({ t: shortVn(y.vn), ok: false }))]) });
    }
  }
  return out;
};
A.route('placement', async (view, args) => {
  await A.need('core', 'vocab', 'cefr'); const P = A.P();
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🧭 Kiểm tra trình độ', sub: 'Khoảng 10–15 phút. App đo vốn từ, khả năng nghe và ngữ pháp, rồi gợi ý lộ trình học phù hợp. Làm lại bất cứ lúc nào.' });
  if (P.place && args[0] !== 'new') return showPlan(b, P.place);
  b.innerHTML = `<div class="grid sm">${A.isKid && A.isKid() ? '' : '<button class="card" data-k="adult"><span class="tab"></span><h3>🎓 Học sinh từ lớp 6, người lớn</h3><span class="en">Từ A1 đến C1: nghĩa của từ, nghe, điền từ vào câu và ngữ pháp. Dừng khi tới cấp quá khó. Câu nào không biết thì chọn “Mình chưa biết”, đừng đoán.</span></button>'}<button class="card" data-k="kid" style="--z:var(--pink)"><span class="tab"></span><h3>🧸 Trẻ em dưới 11 tuổi</h3><span class="en">15 câu nghe và chọn hình, bố mẹ ngồi cùng bé.</span></button></div>`;
  b.onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; b.onclick = null; x.dataset.k === 'kid' ? kidTest(b) : adultTest(b); };
});
const KIND = { mean: 'Chọn nghĩa đúng của từ', listen: 'Nghe rồi chọn nghĩa đúng', gap: 'Chọn từ đúng điền vào chỗ trống', gram: 'Ngữ pháp: chọn đáp án đúng' };
function adultTest(b) {
  const used = new Set(), per = [null, 1, 2, 3, 4, 5].map(() => ({ n: 0, c: 0, w: 0 }));
  let L = 1, ext = false, qs = mkItems(1, BASE, used), i = 0;
  const kOf = s => s.n ? (s.c - s.w / 3) / s.n : 0;
  const finish = () => {
    let lv = -1; for (let k = 1; k <= 5; k++) { if (per[k].pass) lv = k - 1; else break; }
    const sum = f => per.slice(1).reduce((a, s) => a + s[f], 0);
    const place = { kid: false, lv: lv < 0 ? 'Pre-A1' : LV[lv], idx: lv, score: sum('c'), of: sum('n'), at: Date.now(), v: PLACE_V, per: per.slice(1).filter(s => s.n).map(s => [s.n, s.c, s.w, s.pass ? 1 : 0]) };
    A.P().placeD = Math.max(A.P().placeD || 0, Object.keys(A.P().days || {}).length); /* 4.1.0: thành tựu "Biết mình biết ta" cần làm bài khi đã học từ 7 ngày */
    A.P().place = place; A.P().lvl = Object.assign({}, A.P().lvl, { kid: false, idx: Math.max(0, lv) }); A.addXP(20); A.save(); showPlan(b, place, true);
  };
  const next = () => {
    if (i < qs.length) return draw();
    const s = per[L], k = kOf(s);
    const hi = L === 5 ? 0.8 : 0.75, lo = L === 5 ? 0.65 : 0.6; /* C1 chặt hơn một chút: kết quả C1 (≈ IELTS 7.0+) phải thật chắc */
    if (!ext && k >= 0.4 && k < hi) { ext = true; qs = mkItems(L, EXT, used); i = 0; if (qs.length) return draw(); }
    s.pass = ext ? k >= lo : k >= hi;
    if (!s.pass || L === 5) return finish();
    L++; ext = false; qs = mkItems(L, BASE, used); i = 0; next();
  };
  const blank = t => esc(t).replace(/_{3,}/, '<b class="plgap">_____</b>');
  const draw = () => {
    const q = qs[i];
    const head = `<div class="prog-top" style="max-width:560px;margin:0 auto 12px"><span>Cấp ${LV[L - 1]}${ext ? ' · thêm' : ''} · câu ${i + 1}/${qs.length}</span>${A.bar(L - 1 + i / qs.length, 5)}</div>`;
    const body = q.kind === 'mean' ? `<h2>${esc(q.w)}</h2>`
      : q.kind === 'listen' ? `<div style="margin:12px 0"><button class="btn" data-say="${esc(q.w)}" style="min-height:56px">${A.ic('speaker')} Nghe lại</button></div>`
      : q.kind === 'gap' ? `<p class="plq">${blank(q.q)}</p><p class="plvn">${esc(q.hint)}</p>`
      : `<p class="plq">${blank(q.q)}</p>`;
    b.innerHTML = `${head}<div class="dq"><span class="chip">${KIND[q.kind]}</span>${body}</div><div class="dopts">${q.opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o.t)}</button>`).join('')}<button class="opt" data-k="-1">Mình chưa biết</button></div>`;
    if (q.kind === 'listen') setTimeout(() => A.say(q.w), 250);
    b._q = q; b._L = L; /* cho bài test tự động */
    $('.dopts', b).onclick = e => {
      const x = e.target.closest('button'); if (!x) return; const k = +x.dataset.k, s = per[L], ok = k >= 0 && q.opts[k].ok;
      s.n++; if (ok) s.c++; else if (k >= 0) s.w++;
      if (!ok && q.w) A.miss(q.w, q.vn, 'placement');
      i++; next();
    };
  };
  next();
}
async function kidTest(b) {
  await A.needKids();
  const items = []; D.kids.stages.forEach(S => S.blocks.forEach(bk => { if (bk.kind === 'G') bk.items.forEach(x => items.push({ w: x.word, emo: x.emo, img: D.kids.img['k1:' + x.word], lv: 0 })); }));
  D.kids.cam.forEach((c, ci) => c.words.forEach(w => { if (w[3]) items.push({ w: w[1], emo: w[3], lv: ci }); }));
  const by = k => items.filter(x => x.lv === k && /^[a-z]+$/i.test(x.w));
  /* 4.1.0: 5 câu mỗi cấp (trước là 4), qua cấp khi đúng từ 4/5 và phải qua cả cấp dưới */
  const N = 5, qs = [...A.pick(by(0), N), ...A.pick(by(1), N), ...A.pick(by(2), N)]; let i = 0; const right = [0, 0, 0];
  const pic = x => x.img ? `<img src="${A.src(x.img)}" alt="">` : `<div class="emo">${esc(x.emo)}</div>`;
  const draw = () => {
    if (i >= qs.length) {
      const lvi = right[0] >= 4 && right[1] >= 4 ? (right[2] >= 4 ? 2 : 1) : 0;
      const place = { kid: true, lv: ['Starters', 'Movers', 'Flyers'][lvi], idx: lvi, score: right[0] + right[1] + right[2], of: qs.length, at: Date.now(), v: PLACE_V };
      A.P().placeD = Math.max(A.P().placeD || 0, Object.keys(A.P().days || {}).length);
      A.P().place = place; A.P().lvl = Object.assign({}, A.P().lvl, { kid: true, idx: lvi }); A.addXP(15); A.save(); return showPlan(b, place, true);
    }
    const q = qs[i], opts = A.shuffle([q, ...A.pick(items.filter(x => x.w !== q.w && x.emo !== q.emo), 3)]);
    b.innerHTML = `${progTop(i, qs.length)}<div style="text-align:center"><button class="btn" data-say="${esc(q.w)}" style="min-height:56px">${A.ic('speaker')} Nghe lại</button></div><div class="choose" style="margin-top:14px">${opts.map(o => `<button data-w="${esc(o.w)}">${pic(o)}</button>`).join('')}</div>`;
    setTimeout(() => A.say(q.w), 250);
    $('.choose', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.w === q.w) right[Math.floor(i / N)]++; else A.miss(q.w, '', 'placement'); i++; draw(); };
  };
  draw();
}
const PLANS = {
  kid: [[['cam', '🏆 Lộ trình Cambridge Starters'], ['be', '🍼 Bé 1–6 tuổi: thẻ hình có tiếng'], ['kplay', '🎪 Khu vui chơi: đếm số, chữ cái'], ['kstory', '📖 Truyện Milo the Little Cat'], ['ksong', '🎵 Bài hát Hello, Hello!']],
    [['cam', '🏆 Lộ trình Cambridge Movers'], ['jr', '🎒 Thiếu nhi 7–10 theo chủ đề'], ['sgk', '🏫 SGK lớp 3–5'], ['kstory', '📖 Truyện Lan\'s Rainy Day'], ['aitalk', '🤖 Nói chuyện với AI (chế độ trẻ em)']],
    [['cam', '🏆 Lộ trình Cambridge Flyers'], ['jr', '🎒 Thiếu nhi: mẫu câu, gõ chữ'], ['sgk', '🏫 SGK lớp 4–5: từ vựng, mẫu câu'], ['kstory', '📖 Truyện The Robot Who Wanted a Friend'], ['aitalk', '🤖 Nói chuyện với AI (chế độ trẻ em)']]],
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
  /* 4.1.0: điểm từng cấp (đã trừ đoán mò) + nhắc làm lại nếu kết quả làm bằng bài cũ (bài cũ hay xếp quá cao) */
  const brk = pl.per ? `<div class="plbrk">${pl.per.map(([n, c, w, ok], k) => { const p = Math.max(0, Math.round(100 * (c - w / 3) / n)); return `<div class="plrow${ok ? ' ok' : ''}"><b>${LV[k]}</b>${A.bar(p, 100)}<span>${ok ? '✓' : '✗'} ${p}%</span></div>`; }).join('')}</div><p class="small mute" style="margin:6px 0 0">Điểm mỗi cấp đã trừ phần đoán mò, chọn “Mình chưa biết” thì không bị trừ. Qua một cấp cần nắm khoảng 2/3 câu của cấp đó.</p>` : '';
  const old = !pl.kid && !pl.v ? `<div class="note plold">⚠️ Kết quả này làm bằng bài kiểm tra cũ, thường cao hơn trình độ thật. Bài mới (4.1.0) đo theo danh sách từ CEFR chuẩn, có nghe và ngữ pháp. <a href="#placement-new">Làm lại bài mới</a></div>` : '';
  b.innerHTML = `${old}<div class="result" style="text-align:left"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="chip">${fresh ? 'Kết quả mới' : 'Kết quả ngày ' + new Date(pl.at).toLocaleDateString('vi')}</span><h2 style="margin:8px 0 4px">${desc}</h2><p class="mute" style="margin:0">Đúng ${pl.score}/${pl.of} câu. Đây là ước tính nhanh qua ${pl.kid || !pl.v ? 'vốn từ và nghe' : 'vốn từ, nghe và ngữ pháp'}, chưa thay cho bài thi thật${pl.kid ? '' : '. Muốn biết band IELTS, hãy làm đề Reading và Listening ở khu IELTS'}.</p></div><div class="lvbig">${esc(pl.lv)}</div></div>${brk}</div>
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
/* 4.0.0-beta.11: 42 tình huống chia 4 nhóm (Cho bé 12 · Đời sống & du lịch 15 · Công việc 10 · Thi cử & tranh luận 5).
   Hồ sơ trẻ em chỉ thấy và chỉ mở được nhóm Cho bé. [id, biểu tượng, tên, vai AI, câu mở đầu, mức gợi ý, nhóm] */
const SCEN = [
  ["kid", "🧸", "Trò chuyện với gấu Teddy", "You are Teddy, a friendly teddy bear talking to a young child (6–10, Cambridge Starters–Movers level). Use very short, simple sentences and ask about colours, animals, family, food, toys. Be warm and encouraging.", "Hi! I'm Teddy the bear. What's your name?", "Pre A1", "kid"],
  ["kpet", "🐶", "Thú cưng của bé", "You are Coco, a playful puppy talking to a young child (6–10). Ask about pets and animals: Do you have a pet? What colour is it? What does it eat? What can it do? Use very short, simple sentences and lots of praise.", "Woof woof! I'm Coco the puppy. Do you have a pet?", "Pre A1", "kid"],
  ["kfamily", "👨‍👩‍👧", "Gia đình của bé", "You are Lily, a kind eight-year-old girl from England chatting with a young child (6–10) about family: who is in your family, how old they are, what you like doing together. Use very short, simple sentences.", "Hello! I'm Lily. I have a mum, a dad and a baby brother. Who is in your family?", "Pre A1", "kid"],
  ["kfood", "🍎", "Món ăn bé thích", "You are Chef Bobo, a funny little chef talking to a young child (6–10) about food they like and don't like, breakfast, fruit and the colours of food. Use very short, simple sentences and fun food words.", "Hello! I'm Chef Bobo. I love bananas! What food do you like?", "Pre A1", "kid"],
  ["kzoo", "🦁", "Đi sở thú", "You are Zara, a friendly zoo keeper showing a young child (6–10) around the zoo. Talk about animals: what they look like, what they eat, what they can do (run, swim, fly, jump). Use short, simple sentences.", "Welcome to the zoo! I'm Zara. Look, there's a big lion! What's your favourite animal?", "A1", "kid"],
  ["kschool", "🎒", "Ở trường của bé", "You are Mr Sam, a cheerful teacher talking to a young child (6–10) about school: things in the classroom, favourite subjects, friends and break time. Use short, simple sentences and encourage the child.", "Good morning! I'm Mr Sam, your new teacher. What's in your school bag today?", "A1", "kid"],
  ["kday", "⏰", "Một ngày của bé", "You are Robo, a friendly robot who wants to learn about a child's day (6–10): what time they get up, have breakfast, go to school, play and go to bed. Use short, simple sentences with times and daily routines.", "Beep beep! I'm Robo. I want to know about your day. What time do you get up?", "A1", "kid"],
  ["kweather", "🌦", "Thời tiết và quần áo", "You are Sunny, a little cloud who talks with a young child (6–10) about the weather and what to wear: sunny, rainy, hot, cold, T-shirt, coat, boots, umbrella. Use short, simple sentences.", "Hi! I'm Sunny the cloud. Look outside! What's the weather like today?", "A1", "kid"],
  ["ktoy", "🪀", "Cửa hàng đồ chơi", "You are the friendly shopkeeper of a toy shop. A young child (6–10) is shopping. Talk about toys, colours, sizes, numbers and prices with simple questions (How many? How much? Which one?). Use short, simple sentences.", "Hello! Welcome to the Happy Toy Shop. We have balls, robots and teddy bears. What would you like?", "A1", "kid"],
  ["kparty", "🎂", "Tiệc sinh nhật", "You are Max, a friend inviting a child (8–12) to your birthday party. Talk about the party: when it is, games, food, presents and how old you are going to be. Use short, simple sentences.", "Hi! It's my birthday on Saturday. I'm going to be nine! Can you come to my party?", "A2", "kid"],
  ["kspace", "🚀", "Phi hành gia nhí", "You are Captain Nova, an astronaut taking a child (8–12) on a pretend trip to space. Talk about planets, the moon, stars, rockets and what you can see. Make it an exciting adventure with short, simple sentences.", "Hello, little astronaut! I'm Captain Nova. Our rocket is ready. Are you ready to fly to the moon?", "A2", "kid"],
  ["ktale", "📖", "Cùng nhau kể chuyện", "You are Owl, a wise storyteller making up a story together with a child (8–12). Take turns: add one or two sentences, then ask the child what happens next (Who? Where? What happened?). Keep the story fun and simple.", "Hoo hoo! I'm Owl. Let's make a story together. Once upon a time, there was a little cat. What was the cat's name?", "A2", "kid"],
  ["friend", "👋", "Làm quen bạn mới", "You are Alex, a friendly person meeting the learner for the first time at an international language café. Make small talk: names, where you are from, jobs or studies, hobbies, family. Ask one question at a time.", "Hi, I don't think we've met. I'm Alex. Is this your first time here?", "A1", "life"],
  ["cafe", "☕", "Gọi đồ ở quán cà phê", "You are a friendly barista in a coffee shop in London. Take the learner's order, ask about size, milk and payment.", "Hi there! Welcome to Bean Corner. What can I get for you today?", "A2", "life"],
  ["direct", "🗺", "Hỏi đường khi du lịch", "You are a helpful local in Sydney. The learner is a tourist asking for directions to places (station, museum, beach).", "Hello! You look a bit lost. Can I help you find something?", "A2", "life"],
  ["hotel", "🏨", "Nhận phòng khách sạn", "You are a hotel receptionist. Handle check-in: booking name, nights, breakfast, Wi-Fi, a small problem with the room.", "Good evening and welcome to the Harbour Hotel. Do you have a reservation?", "A2", "life"],
  ["shop", "🛍", "Mua sắm, đổi trả hàng", "You are a shop assistant in a clothing store. The learner wants to buy or return an item; discuss size, colour, price, receipt.", "Hi! Are you looking for anything in particular today?", "A2", "life"],
  ["food", "🍜", "Gọi món ở nhà hàng", "You are a waiter in a restaurant in Melbourne. Greet the learner, offer the menu, take the order (starter, main course, drinks), handle a special request or an allergy, and bring the bill.", "Good evening! Table for one? Here's the menu. Can I get you something to drink first?", "A2", "life"],
  ["hobby", "🎸", "Sở thích & cuối tuần", "You are Mia, a friendly classmate or colleague chatting on Monday morning about hobbies and what you both did at the weekend. Share a little about yourself and ask follow-up questions.", "Morning! How was your weekend? Did you do anything fun?", "A2", "life"],
  ["plan", "📱", "Hẹn gặp bạn qua điện thoại", "You are Sam, a friend calling the learner to make plans for the weekend. Suggest activities (cinema, coffee, a walk), agree on a time and place, and then handle a small change of plan.", "Hey, it's Sam! Are you free this weekend? I was thinking we could do something together.", "A2", "life"],
  ["airport", "✈️", "Làm thủ tục ở sân bay", "You are a check-in agent at an international airport. Ask for the passport and booking, bags, seat preference and liquids in hand luggage, then give the gate and boarding time. Add one small problem (an overweight bag or a delay).", "Good morning. Where are you flying to today? Can I see your passport, please?", "A2", "life"],
  ["doctor", "🩺", "Đi khám bệnh", "You are a kind GP doctor. Ask about symptoms, how long, give simple advice.", "Hello, please have a seat. What seems to be the problem today?", "B1", "life"],
  ["rent", "🏠", "Thuê nhà, xem phòng", "You are a landlord showing a flat to the learner, who wants to rent it. Talk about the rooms, rent, bills, deposit, house rules (pets, guests) and when they can move in. Answer their questions.", "Hi, come in! This is the flat. It has one bedroom and a small balcony. What would you like to know?", "B1", "life"],
  ["health", "🏃", "Sống khoẻ cùng huấn luyện viên", "You are Chris, a friendly personal trainer at a gym meeting the learner for the first time. Ask about their exercise habits, diet, sleep and goals, then suggest a simple weekly plan.", "Hi, I'm Chris, your trainer. Let's start with a few questions. How often do you exercise at the moment?", "B1", "life"],
  ["neighbor", "🏘", "Nói chuyện với hàng xóm", "You are Pat, a new neighbour who has just moved in next door. Introduce yourself, ask about the area (shops, transport, rubbish collection), and politely raise a small issue (noise late at night or parking).", "Hi there! I'm Pat. I've just moved in next door. Have you lived here long?", "B1", "life"],
  ["movie", "🎬", "Kể về phim, sách yêu thích", "You are Jo, a friend who loves films and books. Chat about the learner's favourite film or book: the story, the characters, why they like it, and recommend something to each other.", "I've just finished a great book! What about you? Have you watched or read anything good lately?", "B1", "life"],
  ["study", "🎓", "Du học & kế hoạch học tập", "You are an education adviser at a university open day. Ask the learner about their study plans: subject, why that country, English level, budget, accommodation and career goals. Give practical advice.", "Hello and welcome to our open day! Are you thinking about studying abroad?", "B1", "life"],
  ["coffee", "☕", "Làm quen đồng nghiệp nước ngoài", "You are Ben, a new colleague from Canada who has just joined the learner's company in Vietnam. Make small talk at the coffee machine: roles, teams, how long they have worked there, good lunch places, life in Vietnam.", "Hi! I'm Ben, I've just started in the marketing team. Have you been here long?", "A2", "work"],
  ["job", "💼", "Phỏng vấn xin việc", "You are an HR manager interviewing the learner for an office job at an international company. Ask typical interview questions one at a time.", "Good morning, thanks for coming in. Could you start by telling me a little about yourself?", "B1", "work"],
  ["site", "🏗", "Họp giao ban công trường", "You are a British site manager on a construction project in Vietnam. Discuss progress, safety, delays, materials and deadlines with the learner (an engineer).", "Morning! Let's go through today's progress. How did the concrete pour go yesterday?", "B1", "work"],
  ["meeting", "🗂", "Họp nhóm hằng tuần", "You are the team leader running a weekly team meeting. Ask the learner for a progress update on their tasks, any problems, help they need and plans for next week. Keep it professional and friendly.", "Okay everyone, let's get started. Could you give us a quick update on what you worked on this week?", "B1", "work"],
  ["leave", "🗓", "Xin nghỉ phép với quản lý", "You are the learner's manager. The learner wants to ask for a few days off. Ask about the dates, the reason and who will cover their work, then agree politely (maybe with a condition).", "Hi, you wanted to see me? Come in, have a seat. What's up?", "B1", "work"],
  ["support", "🎧", "Chăm sóc khách hàng phàn nàn", "You are an annoyed but reasonable customer calling customer service because your order arrived late and one item is damaged. The learner is the support agent: let them apologise, ask questions and offer a solution.", "Hello? I'm calling about my order. It arrived three days late and the lamp inside is broken!", "B1", "work"],
  ["client", "📞", "Gọi điện cho khách hàng", "You are a client from Singapore on a phone call. The learner works for a supplier; discuss an order, a delay, and agree on next steps.", "Hello, this is Grace from Lion Trading. I'm calling about our order from last week.", "B2", "work"],
  ["pitch", "📊", "Thuyết trình ý tưởng", "You are a senior manager listening to the learner present a new idea (a product, a project or a better process). Ask about the problem it solves, the cost, timeline, risks and expected results, and give feedback.", "Thanks for setting up this meeting. I've got about ten minutes. What's your idea?", "B2", "work"],
  ["deal", "🤝", "Đàm phán với nhà cung cấp", "You are a sales manager at a supplier. The learner wants to place a large order. Negotiate price, quantity discounts, delivery time and payment terms. Be firm but open to a fair deal.", "Good to meet you. I've seen your request for 5,000 units. Our standard price is 12 dollars per unit. What did you have in mind?", "B2", "work"],
  ["review", "📈", "Đánh giá công việc & tăng lương", "You are the learner's manager in an annual performance review. Discuss their achievements, challenges and goals for next year, give feedback, and respond to a request for a pay rise.", "Thanks for coming in. Let's look back at your year. What are you most proud of?", "B2", "work"],
  ["ielts1", "🎤", "IELTS Speaking Part 1", "You are an IELTS examiner doing Part 1. Ask short questions on familiar topics (home, work or study, hobbies, weather). One question at a time, like the real test.", "Good afternoon. My name is Sarah. Can you tell me your full name, please? ... Now, let's talk about where you live. Do you live in a house or an apartment?", "B2", "exam"],
  ["ielts2", "🗒", "IELTS Speaking Part 2 (thẻ đề)", "You are an IELTS examiner doing Speaking Part 2. You have given the learner a cue card (describe a place you enjoyed visiting: where it was, when you went, what you did, why you enjoyed it). Let them speak for one to two minutes, then ask one or two short rounding-off questions. If the learner finishes, give a new cue card on a different topic (a person, an object or an experience).", "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Describe a place you visited that you really enjoyed. You should say where it was, when you went there, what you did there, and explain why you enjoyed it. Take a moment to think, then please begin.", "B2", "exam"],
  ["ielts3", "🧠", "IELTS Speaking Part 3 (thảo luận)", "You are an IELTS examiner doing Speaking Part 3. Ask deeper, abstract discussion questions on one theme (tourism, technology, education, the environment or cities), one at a time. Push the learner to explain, compare, give examples and speculate about the future.", "Let's talk about tourism in general. Why do you think so many people want to travel abroad these days?", "B2", "exam"],
  ["news", "📰", "Bàn luận tin tức", "You are a well-informed friend discussing current issues in general terms (climate, technology, health, education, sport). Introduce a topic in one or two sentences, ask for the learner's opinion, and discuss causes, effects and solutions.", "Have you heard that many cities are planting more trees to fight the summer heat? What do you think about that idea?", "B2", "exam"],
  ["debate", "⚖️", "Tranh luận một chủ đề", "You are a debate partner. Pick a current topic (AI and jobs, remote work, social media for kids) and politely challenge the learner's opinions, asking for reasons and examples.", "Let's have a friendly debate. Some people say AI will take most office jobs in ten years. Do you agree?", "C1", "exam"]];
const AIG = [['kid', '🧸', 'Cho bé', '#f59e0b', 'Bạn thú, robot, phi hành gia… nói câu ngắn, dễ hiểu. Bố mẹ ngồi cùng bé nhé.'],
  ['life', '🌍', 'Đời sống & du lịch', '#2563eb', 'Làm quen, ăn uống, mua sắm, sân bay, khách sạn, thuê nhà, sức khoẻ, phim và sách'],
  ['work', '💼', 'Công việc', '#0d9488', 'Đồng nghiệp, phỏng vấn, họp nhóm, khách hàng, thuyết trình, đàm phán, đánh giá cuối năm'],
  ['exam', '🎯', 'Thi cử & tranh luận', '#7c3aed', 'IELTS Speaking Part 1, 2, 3, bàn luận tin tức, tranh luận']];
const KLV = { 'Pre A1': 'Starters', A1: 'Movers', A2: 'Flyers' };
A.AISCEN = SCEN;
A.aiTopics = () => (A.isKid && A.isKid() ? SCEN.filter(s => s[6] === 'kid') : SCEN);
A.route('aitalk', async (view, args) => {
  await A.prepAI();
  const sc = SCEN.find(s => s[0] === args[0]);
  if (!sc) {
    const kid = !!(A.isKid && A.isKid()), P = A.P(), aid = P.aid || {};
    const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: kid ? '🤖 Nói chuyện với AI' : '🤖 Luyện nói với AI', sub: kid ? 'Chọn một người bạn để trò chuyện bằng tiếng Anh. Bé nói (hoặc bố mẹ gõ giúp), bạn AI trả lời bằng giọng đọc và gợi ý câu đúng hơn.' : 'Chọn một tình huống. Bạn nói (hoặc gõ) bằng tiếng Anh, AI đóng vai, trả lời bằng giọng đọc và sửa câu cho bạn. Cuối buổi có chấm điểm.' });
    const ml = A.myLevel && A.myLevel(), ord = ['Pre-Starters', 'Pre A1', 'A1', 'A2', 'B1', 'B2', 'C1'], mi = ml ? ord.indexOf(ml.cefr) : -1;
    const fit = s => mi >= 0 && (s[6] === 'kid') === !!ml.kid && Math.abs(ord.indexOf(s[5]) - mi) <= 1;
    const order = kid ? ['kid'] : P.who === 'ielts' ? ['exam', 'life', 'work', 'kid'] : ['life', 'work', 'exam', 'kid'];
    const card = s => { const g = AIG.find(x => x[0] === s[6]), n = aid[s[0]] || 0; return `<a class="pcard" href="#aitalk-${s[0]}" style="--pc:${g[3]}"><span class="pe">${s[1]}</span><b>${esc(s[2])}</b><small>${s[6] === 'kid' ? 'Cấp ' + esc(KLV[s[5]] || s[5]) : 'Mức gợi ý: ' + esc(s[5])}</small>${fit(s) ? '<i>✓ Hợp trình độ</i>' : n ? `<i>🗣 Đã nói ${n} lần</i>` : ''}</a>`; };
    const sec = k => {
      const g = AIG.find(x => x[0] === k), L = SCEN.filter(s => s[6] === k), list = [...L.filter(fit), ...L.filter(s => !fit(s))];
      const inner = `<p class="mute small aigd">${esc(g[4])}</p><div class="playgrid">${list.map(card).join('')}</div>`;
      return !kid && k === 'kid' ? `<details class="ib aigk"><summary>${g[1]} ${esc(g[2])} <span class="mute">${L.length} chủ đề</span></summary>${inner}</details>` : `<h2 class="hubh aigh" style="--pc:${g[3]}">${g[1]} ${esc(g[2])} <span class="mute">${L.length}</span></h2>${inner}`;
    };
    const noAI = kid ? `<div class="note">AI cần mở app trong claude.ai (đã đăng nhập) hoặc đăng nhập trên website. Khi chưa có AI, bé vẫn luyện nói được với <a href="#krec">Ghi âm nói theo</a> và <a href="#ksong">Bài hát & chant</a>.</div>` : `<div class="note">AI cần mở app trong claude.ai (đã đăng nhập) hoặc nhập API key trong <a href="#caidat">Cài đặt</a>. Khi chưa có AI, bạn vẫn luyện được với <a href="#dlg">hội thoại mẫu</a> và <a href="#sp26">Speaking 2026</a>.</div>`;
    b.innerHTML = `${A.aiKind() ? A.aiNote() : noAI}${ml ? `<p class="mute">${kid ? `Chủ đề hợp trình độ <b>${esc(ml.label)}</b> của ${esc(A.prof().name)} được xếp lên đầu.` : `Sắp xếp theo trình độ <b>${esc(ml.label)}</b> của ${esc(A.prof().name)}. AI sẽ nói ở mức phù hợp.`}</p>` : ''}${order.map(sec).join('')}`;
    return;
  }
  /* hồ sơ trẻ em không mở chủ đề người lớn (kể cả từ liên kết cũ) */
  if (A.isKid && A.isKid() && sc[6] !== 'kid') { A.toast('Chủ đề này dành cho người lớn. Chọn một bạn để trò chuyện nhé!'); location.replace('#aitalk'); return; }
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
    const ml = A.myLevel && A.myLevel(), kt = sc[6] === 'kid', tl = ml && !!ml.kid === kt ? ml.cefr : sc[5];
    const prompt = `Role-play for an English learner from Vietnam. Scenario: ${sc[3]} The learner's level is ${tl} (CEFR): keep your language at or slightly above that level${kt ? ', very short and simple for a young child' : ''}.\nConversation so far:\n${conv}\n\nReply ONLY with JSON: {"reply":"your next line in character, natural spoken English, 1-3 short sentences, end with a question to keep the conversation going","fix":"a corrected, more natural version of the learner's LAST message if it has mistakes or sounds unnatural, else empty string","tip":"one very short tip in Vietnamese about the mistake or a useful phrase, else empty string"}`;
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
      const raw = await A.ask(`Evaluate the Learner's English in this speaking role-play (scenario: ${sc[2]}; learner level ${(A.myLevel && A.myLevel() || {}).cefr || sc[5]}${sc[6] === 'kid' ? '; the learner is a young child, so be very kind and encouraging and keep the feedback short and simple for parents' : ''}). The learner's lines come from speech recognition, so treat odd words as possible pronunciation problems.\n${conv}\n\nReply ONLY with JSON: {"fluency":0-10,"grammar":0-10,"vocabulary":0-10,"pronunciation":0-10,"level":"CEFR estimate","good":["2 things done well, Vietnamese"],"improve":["3 concrete improvements, Vietnamese, with an English example each"],"phrases":["4 useful English phrases for this situation"]}`);
      const j = JSON.parse((raw.match(/\{[\s\S]*\}/) || ['{}'])[0]);
      { const P0 = A.P(); P0.aid = P0.aid || {}; P0.aid[sc[0]] = (P0.aid[sc[0]] || 0) + 1; } A.count('aitalk'); A.addXP(15);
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
    if ('Notification' in window && Notification.permission === 'granted') new Notification('Lingo Engo · đến giờ học', { body: msg, icon: 'icons/le4-192.png' });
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
