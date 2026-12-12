/* Trang chủ, 3 khu, ôn tập hôm nay, tra cứu, tiến độ, huy hiệu, cài đặt, thông tin, học online. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const doneOf = pre => Object.keys(A.P().done).filter(k => k.startsWith(pre)).length;

/* ---------- trang chủ ---------- */
A.route('home', async view => {
  await A.need('core');
  const P = A.P(), C = D.core.cnt, pr = A.prof(), lv = A.level(P.xp), goal = A.S().goal, tx = A.todayXP();
  const due = A.dueIds().length, pct = Math.min(1, tx / goal), R = 40, L = 2 * Math.PI * R;
  const hr = new Date().getHours(), hi = hr < 11 ? 'Chào buổi sáng' : hr < 14 ? 'Chào buổi trưa' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const kidsDone = Object.keys(P.known).filter(k => k.startsWith('k:')).length + doneOf('sgk:') + doneOf('cam:');
  const genDone = doneOf('vq:') + doneOf('gram:') + doneOf('moet:') + doneOf('exam:') + doneOf('read:') + doneOf('cloze:') + doneOf('stress:') + doneOf('lis:') + doneOf('dlg:') + doneOf('pq:');
  const ieDone = doneOf('ir:') + doneOf('il:') + doneOf('spk:') + doneOf('s26:') + doneOf('cq:') + Object.keys(P.writing).length;
  const kidsTot = C.kids + C.jr + C.sgk, genTot = C.topics + C.gram + C.moet + C.exam + C.read + C.cloze + C.stress + C.lis + C.dlg + 10, ieTot = C.ir + C.il + C.spk + 20 + C.w1 + C.w2 + (C.sp26 || 0) + (C.p1 || 0);
  const last = A.store().last;
  const dDone = !!P.done['daily:' + A.dayKey()];
  const wkDays = (() => { const d = new Date(), s = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)); let n = 0; for (let i = 0; i < 7; i++) { const x = new Date(s); x.setDate(s.getDate() + i); if (P.days[A.dayKey(x)]) n++; } return n; })();
  view.innerHTML = `
  <section class="hero">
    <div>
      <p class="mute" style="margin:0">${hi},</p>
      <h1>${esc(pr.name)}</h1>
      <div class="goal">
        <svg class="ring" viewBox="0 0 100 100" role="img" aria-label="Mục tiêu hôm nay ${tx}/${goal} XP"><circle cx="50" cy="50" r="${R}" stroke="var(--line)" stroke-width="10" fill="none"/><circle cx="50" cy="50" r="${R}" stroke="var(--sun)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - pct)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle">${Math.round(pct * 100)}%</text></svg>
        <div><b>${tx}/${goal} XP hôm nay</b><br><span class="mute">🔥 Chuỗi ${A.streak()} ngày · ${A.rankText ? A.rankText() : "cấp " + lv.lv}</span>
        <div class="row" style="margin-top:10px"><a class="btn" href="#review">${A.ic('review')} Ôn tập${due ? ` (${due})` : ''}</a>${last ? `<a class="btn ghost" href="#${esc(last.h)}">Học tiếp: ${esc(last.t)}</a>` : ''}</div></div>
      </div>
    </div>
    <div class="deck" aria-hidden="true">
      <div class="fc"><i>Trẻ em</i><b>apple</b><i>quả táo</i></div>
      <div class="fc"><i>IELTS</i><b>meticulous</b><i>tỉ mỉ, kỹ lưỡng</i></div>
      <div class="fc"><i>Đi làm</i><b>deadline</b><i>hạn chót · /ˈdɛdˌlaɪn/</i></div>
    </div>
  </section>
  <div class="zones">
    <a class="zcard kids" href="#kids"><svg class="deco" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6">${'<circle cx="12" cy="8" r="4"/><path d="M5 21c1-4 4-6 7-6s6 2 7 6"/>'}</svg><span class="zemo">🧸🎈🔤</span><h2>Trẻ em</h2><p>1–12 tuổi · lộ trình Cambridge Starters → Movers → Flyers, thẻ hình có tiếng, phonics, SGK lớp 1–5</p>${A.bar(kidsDone, kidsTot)}</a>
    <a class="zcard gen" href="#gen"><svg class="deco" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/></svg><span class="zemo">📘💬💼</span><h2>Phổ thông & Đi làm</h2><p>${C.words.toLocaleString('vi')} từ A1–C1 & chuyên ngành, câu hay dùng, ${C.dlg} hội thoại, ngữ pháp, đọc, nghe</p>${A.bar(genDone, genTot)}</a>
    <a class="zcard ielts" href="#ielts"><svg class="deco" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg><span class="zemo">🎯🎧✍️</span><h2>IELTS Academic</h2><p>Cập nhật 2026: Speaking 2026 theo nhóm ghép đề, ${C.ir} bộ Reading, ${C.il} đề Listening, Writing chủ đề mới có AI chấm</p>${A.bar(ieDone, ieTot)}</a>
  </div>
  <div class="playrow">
    <a class="pc daily${dDone ? ' done' : ''}" href="#daily"><span class="pe">⚡</span><div><b>Thử thách hôm nay</b><small>${dDone ? 'Đã xong hôm nay ✓ · làm lại để luyện' : '8 câu trộn · +30 XP thưởng'}</small></div></a>
    <div class="pc wod" id="wod"><span class="pe">📅</span><div><b>Từ của ngày</b><small>Đang tải…</small></div></div>
    <a class="pc place" href="#placement"><span class="pe">🧭</span><div><b>${P.place ? 'Lộ trình ' + esc(P.place.lv) : 'Kiểm tra trình độ'}</b><small>${P.place ? 'Xem các bước gợi ý cho bạn' : '10 phút · nhận lộ trình học riêng'}</small></div></a>
    <a class="pc ai" href="#aitalk"><span class="pe">🤖</span><div><b>Luyện nói với AI</b><small>${A.isKid && A.isKid() ? `${A.aiTopics ? A.aiTopics().length : 12} chủ đề cho bé · bạn thú, robot…` : `${A.aiTopics ? A.aiTopics().length : 42} tình huống · sửa câu · chấm điểm`}</small></div></a>
    <a class="pc wk" href="#goals"><span class="pe">📆</span><div><b>Mục tiêu tuần: ${wkDays}/${A.S().wgoal || 5} ngày</b><small>${A.weekXP()} XP tuần này · <span class="mute">đặt giờ nhắc</span></small></div></a>
    <button class="pc spin" id="spinBtn"><span class="pe">🎡</span><div><b>Vòng quay học tập</b><small>Không biết học gì? Quay thử!</small></div></button>
  </div>
  <div class="sec"><h2>Đi nhanh tới</h2><a class="chip" href="#map">🗺 Xem bản đồ học</a></div>
  <div class="jump">${A.MAP.slice(0, 3).map(([z, t, items]) => `<div class="jz jz-${z}"><a class="jt" href="#${z}">${esc(t)}</a>${items.map(([h, n]) => `<a href="#${h}">${esc(n)}</a>`).join('')}</div>`).join('')}</div>
  <div class="sec"><h2>Nhanh tay hôm nay</h2></div>
  <div class="grid sm">
    <a class="card" href="#vocab"><span class="tab"></span><h3>${A.ic('review')} Từ vựng theo chủ đề</h3><span class="en">${C.words.toLocaleString('vi')} từ · ${C.topics} chủ đề · có tìm kiếm</span></a>
    <a class="card" href="#games"><span class="tab"></span><h3>${A.ic('game')} Trò chơi</h3><span class="en">Nghe chọn hình, lật thẻ, đua 60 giây</span></a>
    <a class="card" href="#search"><span class="tab"></span><h3>${A.ic('search')} Tra cứu</h3><span class="en">${C.search.toLocaleString('vi')} mục: từ, câu, mẫu câu</span></a>
    <a class="card" href="#progress"><span class="tab"></span><h3>${A.ic('chart')} Tiến độ</h3><span class="en">${A.knownCount(P)} từ / thẻ đã thuộc</span></a>
    <a class="card" href="#rank"><span class="tab"></span><h3>${A.ic('medal')} Thi đua</h3><span class="en">Gia đình · nhóm bạn · XP tuần</span></a>
    <a class="card" href="#parent"><span class="tab"></span><h3>${A.ic('kids')} Phụ huynh</h3><span class="en">Thời gian học, từ hay sai</span></a>
    <a class="card" href="#badges"><span class="tab"></span><h3>${A.ic('medal')} Thành tựu</h3><span class="en">${A.rankOf ? (R => `${R.n}/${R.total} đã đạt · ${R.emo} Hạng ${R.tier}`)(A.rankOf()) : `${Object.keys(P.badges).length}/${A.BADGES.length} đã đạt`}</span></a>
  </div>
  ${A.canStore() ? '' : '<div class="note">Trình duyệt này không cho lưu dữ liệu lâu dài: tiến độ có thể mất khi đóng trang. Vào Cài đặt → Sao lưu để chép dữ liệu ra.</div>'}`;
  $('#spinBtn', view).onclick = () => A.spinWheel();
  A.wordOfDay().then(w => { const el = $('#wod', view); if (!w || !el) return;
    el.innerHTML = `<span class="pe">📅</span><div style="min-width:0"><b>Từ của ngày: <span class="wd">${esc(w.w)}</span></b><small>${esc(w.ipa || '')} · ${esc(w.vn)}</small><small class="ex">${esc(w.ex || '')}</small></div>${A.spk(w.w + '. ' + (w.ex || ''))}`; }).catch(() => {});
});
A.remember = (h, t) => { A.store().last = { h, t }; A.save(); };

/* ---------- 3 khu ---------- */
const hub = (view, z, title, sub, items) => {
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title, sub });
  const ZS = [['kids', '🧸 Trẻ em'], ['gen', '🎓 Phổ thông & Đi làm'], ['ielts', '🎯 IELTS']];
  const split = t => { const m = t.match(/^(\S+)\s+(.*)$/); return m && !/[A-Za-zÀ-ỹ0-9]/.test(m[1]) ? [m[1], m[2]] : ['', t]; };
  b.innerHTML = `<nav class="zswitch" aria-label="Chuyển khu">${ZS.map(([k, t]) => `<a href="#${k}" class="zs-${k}"${k === z ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  ${(() => { const card = ([h, t, en, n, tot]) => { const [e, tt] = split(t); return `<a class="card hcard" href="#${h}"><span class="tab"></span><div class="hrow">${e ? `<span class="hic">${e}</span>` : ''}<div><h3>${esc(tt)}</h3><span class="en">${esc(en)}</span></div></div><div class="foot">${tot ? A.bar(n, tot) + `<span>${n}/${tot}</span>` : '<span>Mở ›</span>'}</div></a>`; };
    const groups = []; items.forEach(it => { if (it[0][0] === '§') groups.push([it[1], []]); else { if (!groups.length) groups.push(['', []]); groups[groups.length - 1][1].push(it); } });
    return groups.map(([g, L]) => `${g ? `<h2 class="hubh">${esc(g)} <span class="mute">${L.length}</span></h2>` : ''}<div class="grid hubgrid">${L.map(card).join('')}</div>`).join(''); })()}`;
  return b;
};
A.route('kids', async view => {
  await A.need('core'); const C = D.core.cnt, P = A.P();
  const kn = pre => Object.keys(P.known).filter(k => k.startsWith(pre)).length;
  hub(view, 'kids', 'Trẻ em · 1–12 tuổi', 'Bố mẹ học cùng con: bấm vào thẻ để nghe, chạm ⭐ khi bé đã biết. Mỗi ngày 10–20 phút là đủ. Lộ trình chính theo 3 cấp Cambridge cho trẻ em.', [
    ['§', 'Học theo lộ trình'],
    ['cam', '🏆 Lộ trình Cambridge: Starters · Movers · Flyers', 'Pre A1 → A1 → A2 · từ vựng theo cấp, cấu trúc câu, đề luyện Nghe – Đọc Viết – Nói', doneOf('cam:'), 3],
    ['be', '🍼 Bé 1–6 tuổi', 'Gia đình, con vật, màu sắc… chữ cái A–Z, số đếm, phonics, từ nhìn nhanh, câu ngắn, đồng dao', kn('k:1') + kn('k:2'), C.kids],
    ['jr', '🎒 Thiếu nhi 7–10 · theo chủ đề', '18 chủ đề có nhãn cấp Starters / Movers / Flyers, mẫu câu, gõ chữ', kn('k:j'), C.jr],
    ['sgk', '🏫 SGK Tiểu học lớp 1–5', 'Từ, mẫu câu và bài tập từng Unit (bám Global Success)', doneOf('sgk:'), C.sgk],
    ['§', 'Nghe, đọc và hát'],
    ['kstory', '📖 Truyện tranh tương tác', '4 truyện theo cấp Starters → Flyers · chạm chữ để nghe · đố vui', Object.keys(P.done).filter(k => k.startsWith('kst:')).length, 4],
    ['ksong', '🎵 Bài hát & chant', '6 bài tự soạn, chữ chạy theo lời', P.cnt.ksong || 0, 0],
    ['dlg-0', '💬 Hội thoại thiếu nhi', 'Nghe và đóng vai đoạn hội thoại ngắn', doneOf('dlg:0.'), 0],
    ['online-0', '🌐 Bài hát, truyện, phonics online', 'Kênh học miễn phí chọn lọc cho bé', 0, 0],
    ['§', 'Chơi mà học'],
    ['kplay', '🎪 Khu vui chơi của bé', 'Đếm số · bong bóng chữ cái · bé nghe lệnh · tô màu · sổ sticker', P.cnt.kplay || 0, 0],
    ['kgame', '🎈 Trò chơi cho bé', 'Nghe và chọn hình · lật thẻ tìm cặp · xếp chữ', P.cnt.game || 0, 0]]);
});
A.route('gen', async view => {
  await A.need('core'); const C = D.core.cnt;
  hub(view, 'gen', 'Phổ thông & Đi làm', 'Từ A1 đến C1 và từ chuyên ngành xây dựng – văn phòng. Học bằng thẻ, luyện nghe – nói và làm bài tự chấm.', [
    ['§', 'Từ vựng & giao tiếp'],
    ['phatam', '🗣 Bảng phát âm cho người mới', '44 âm IPA, từ ví dụ, mẹo cho người Việt, luyện cặp âm dễ nhầm', Object.keys(A.P().phon || {}).length, 44],
    ['vocab', '📘 Từ vựng theo chủ đề', `${C.words.toLocaleString('vi')} từ · ${C.topics} chủ đề trong 12 nhóm · lọc A1 → C1, chuyên ngành · tìm kiếm`, doneOf('vq:'), C.topics],
    ['phr', '⭐ Câu hay dùng', `${C.phr} câu giao tiếp & công việc`, doneOf('pq:'), 10],
    ['dlg', '💬 Hội thoại', `${C.dlg} hội thoại, nghe giọng nam – nữ, đóng vai`, doneOf('dlg:'), C.dlg],
    ['§', 'Ngữ pháp & bài tập'],
    ['gram', '📐 Ngữ pháp', `${C.gram} chủ điểm: công thức, lỗi hay gặp, bài tập`, doneOf('gram:'), C.gram],
    ['moet', '🏫 Ngữ pháp SGK lớp 3–12', 'Mẫu câu trọng tâm theo chương trình Bộ GD&ĐT', doneOf('moet:'), C.moet],
    ['exam', '📚 Bài tập theo lớp', 'Ôn tập cả năm lớp 3–12', doneOf('exam:'), C.exam],
    ['§', 'Kỹ năng'],
    ['lis', '🎧 Nghe hiểu', 'Bài nghe A1 → B2 đọc bằng giọng nam – nữ', doneOf('lis:'), C.lis],
    ['read', '📖 Đọc hiểu', 'Bài đọc A1 → B2 có câu hỏi', doneOf('read:'), C.read],
    ['cloze', '🔤 Điền từ', 'Đoạn văn điền từ có khung gợi ý', doneOf('cloze:'), C.cloze],
    ['stress', '🗣 Phát âm – trọng âm', 'Trọng âm, âm cuối -s / -ed, nguyên âm', doneOf('stress:'), C.stress]]);
});
A.route('ielts', async view => {
  await A.need('core', 'ielts'); const C = D.core.cnt, I = D.ielts;
  const P = A.P(), wr = p => Object.keys(P.writing).filter(k => k.startsWith(p)).length;
  const b = hub(view, 'ielts', 'IELTS Academic · cập nhật 2026', 'Bắt đầu với trang xu hướng 2026, sau đó luyện từng kỹ năng: đề Reading – Listening tính band, Writing chủ đề mới có AI chấm, Speaking 2026 theo nhóm ghép đề.', [
    ['§', 'Bắt đầu'],
    ['ietrend', '🧭 IELTS 2026: thay đổi & chủ đề mới', 'Thi trên máy từ 2026, One Skill Retake, 7 nhóm chủ đề hay gặp, lộ trình 8 tuần', 0, 0],
    ['§', 'Luyện 4 kỹ năng'],
    ['sp26', '🎤 Speaking 2026', `${C.p1 || 0} chủ đề Part 1 · ${I.sp26.groups.reduce((n, g) => n + g.cards.length, 0)} đề Part 2 gom thành ${C.sp26 || 10} nhóm · Part 3 · bài mẫu · luyện nói`, doneOf('s26:'), (C.p1 || 0) + (C.sp26 || 0)],
    ['il', '🎧 IELTS Listening', `${C.il} đề · mỗi đề 4 Part, 40 câu · máy đọc giọng nam – nữ`, doneOf('il:'), C.il],
    ['ir', '📖 IELTS Reading', `${C.ir} bộ đề · ${C.ir * 3} bài đọc · ${C.ir * 40} câu, có hẹn giờ`, doneOf('ir:'), C.ir],
    ['w1', '📈 Writing Task 1', `${C.w1} đề: biểu đồ, bảng, quy trình, bản đồ · bài mẫu · AI chấm`, wr('w1'), C.w1],
    ['w2', '📝 Writing Task 2', `${C.w2} đề, có chủ đề 2026 (AI, làm việc từ xa, tin giả…) · dàn ý · bài mẫu · AI chấm`, wr('w2'), C.w2],
    ['§', 'Từ vựng IELTS'],
    ['spk', '🗂 Speaking · từ vựng theo chủ đề', `${C.spk} chủ đề: từ vựng, câu hỏi và trả lời mẫu`, doneOf('spk:'), C.spk],
    ['colo', '🧩 Collocation – Idiom', `${C.colo} cụm theo 20 chủ đề`, doneOf('cq:'), 20]]);
  const bands = ['0.0', '0.5', '1.0', '1.5', '2.0', '2.5', '3.0', '3.5', '4.0', '4.5', '5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'];
  const sel = id => `<select id="${id}">${bands.map(x => `<option${x === '6.0' ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  b.insertAdjacentHTML('beforeend', `
  <h2 class="hubh">Công cụ & tài liệu</h2>
  <details class="ib" open><summary>Máy tính band</summary><div class="panel"><div class="row">
    <label>Listening (số câu đúng) <input type="number" id="bL" min="0" max="40" value="27" style="width:90px"></label>
    <label>Reading (số câu đúng) <input type="number" id="bR" min="0" max="40" value="27" style="width:90px"></label>
    <label>Writing ${sel('bW')}</label><label>Speaking ${sel('bS')}</label></div>
    <div class="row" style="margin-top:12px;gap:20px;align-items:baseline"><span>L <b id="oL"></b> · R <b id="oR"></b></span><span style="font-size:34px;font-weight:800;color:var(--zi)">Overall <span id="oO"></span></span></div>
    <p class="mute">Overall = trung bình 4 kỹ năng, làm tròn đến 0,5 gần nhất (đuôi 0,25 → lên 0,5; đuôi 0,75 → lên band kế tiếp).</p></div></details>
  <details class="ib"><summary>Quy đổi số câu đúng → band</summary><div class="scroll"><table class="stack"><thead><tr><th>Band</th><th>Listening</th><th>Reading (Academic)</th><th>Mô tả</th></tr></thead><tbody>${I.conv.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></details>
  <details class="ib"><summary>Cấu trúc bài thi</summary><div class="scroll"><table class="stack"><thead><tr><th>Kỹ năng</th><th>Thời gian</th><th>Số phần</th><th>Dạng câu hỏi</th></tr></thead><tbody>${I.fmt.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></details>
  <details class="ib"><summary>Lộ trình theo band mục tiêu</summary><div class="grid">${I.road.map(r => `<div class="card"><span class="tab"></span><h3>${esc(r[0])}</h3><div><b>Listening:</b> ${esc(r[1])}</div><div><b>Reading:</b> ${esc(r[2])}</div><div><b>Writing:</b> ${esc(r[3])}</div><div><b>Speaking:</b> ${esc(r[4])}</div><div class="foot"><span>${esc(r[5])}</span></div></div>`).join('')}</div></details>
  <details class="ib"><summary>Kế hoạch 1 tuần mẫu</summary><div class="scroll"><table class="stack"><thead><tr><th>Ngày</th><th>Kỹ năng</th><th>Việc cần làm</th><th>Thời gian</th></tr></thead><tbody>${I.week.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td class="num">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></details>
  <details class="ib"><summary>Tiêu chí chấm Writing & Speaking</summary><div class="scroll"><table class="stack"><thead><tr><th>Tiêu chí</th><th>Band 5</th><th>Band 6</th><th>Band 7</th><th>Band 8</th></tr></thead><tbody>${I.crit.map(r => `<tr>${r.map((c, i) => `<td>${i ? '' : '<b>'}${esc(c)}${i ? '' : '</b>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>
  <details class="ib"><summary>Nâng câu band 5 → band 7</summary><p class="mute">Thử tự viết lại câu band 5, rồi bấm để xem câu gợi ý.</p>
  <div class="words">${I.upg.map(r => `<div class="wrow" style="grid-template-columns:minmax(0,1fr)"><div><span class="chip">${esc(r[0])}</span></div><div>Band 5: <b>${esc(r[1])}</b></div><details><summary>Xem câu band 7</summary><p>${esc(r[2])} ${A.spk(r[2])}</p></details></div>`).join('')}</div></details>`);
  const calc = () => {
    const bl = band(D.ielts.band_lis, +$('#bL').value), br = band(D.ielts.band_read, +$('#bR').value);
    $('#oL').textContent = bl.toFixed(1); $('#oR').textContent = br.toFixed(1);
    const avg = (bl + br + +$('#bW').value + +$('#bS').value) / 4; $('#oO').textContent = (Math.floor(avg * 2 + 0.5) / 2).toFixed(1);
  };
  $$('#bL,#bR,#bW,#bS', b).forEach(x => x.oninput = calc); calc();
});
/* band từ số câu đúng: bảng ([ngưỡng], [band]) */
function band(tbl, n) { const [th, bd] = tbl; let r = 0; th.forEach((t, i) => { if (n >= t) r = parseFloat(bd[i]); }); return r || 0; }
A.band = band;

/* ---------- ôn tập hôm nay: gom mọi thẻ đến hạn ---------- */
A.cardOf = function (id) {
  const [kind, rest] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)]; const p = rest.split('.').map(Number);
  try {
    if (kind === 'v') { const w = D.vocab.levels[p[0]].t[p[1]].w[p[2]]; return { id, w: w[0], ipa: w[1], vn: w[3], ex: w[6], exvn: w[7] }; }
    if (kind === 'p') { const x = D.gen.phrases[p[0]].items[p[1]]; return { id, w: x[0], vn: x[1], ex: x[2] ? 'Khi dùng: ' + x[2] : '', say: x[0] }; }
    if (kind === 'c' && rest[0] === 'g') { const q = rest.slice(1).split('.').map(Number); const v = D.ielts.sp26.groups[q[0]].vocab[q[1]]; return { id, w: v[0], vn: v[1] }; }
    if (kind === 'k' && rest[0] === 'c') return A.camCard && A.camCard(id);
    if (kind === 'c' && rest[0] === 's') { const q = rest.slice(1).split('.').map(Number); const v = D.ielts.spk[q[0]].rows.filter(r => r[0] === 'V')[q[1]]; return { id, w: v[1], vn: v[2], ex: v[3] }; }
    if (kind === 'c') { const x = D.ielts.colo[p[0]].items[p[1]]; return { id, w: x.ph, vn: x.vn, ex: x.ex, exvn: x.def }; }
    if (kind === 'k') return A.kidCard && A.kidCard(id);
  } catch (e) { return null; }
  return null;
};
A.route('review', async view => {
  const ids = A.dueIds(); const kinds = new Set(ids.map(i => i.split(':')[0]));
  const need = ['core']; if (kinds.has('v')) need.push('vocab'); if (kinds.has('p')) need.push('gen'); if (kinds.has('c')) need.push('ielts'); if (kinds.has('k')) need.push('kids', 'img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8');
  await A.need(...need);
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Ôn tập hôm nay', sub: 'Thẻ đến hạn từ mọi khu (từ vựng, câu, collocation, thẻ hình). Chấm đúng mức nhớ để thẻ quay lại đúng lúc sắp quên.' });
  const cards = ids.map(A.cardOf).filter(Boolean);
  if (!cards.length) {
    b.innerHTML = `<div class="empty"><h2>Hôm nay không có thẻ đến hạn 🎉</h2><p>Học thêm thẻ mới ở các khu, hoặc chơi một trò chơi để ôn.</p><div class="row" style="justify-content:center"><a class="btn" href="#vocab">Học từ vựng</a><a class="btn ghost" href="#games">Trò chơi</a></div></div>`; return;
  }
  A.cards(b, cards, { newLimit: 0, back: 'home', allowAll: false });
});

/* ---------- tra cứu ---------- */
const SHEET_ROUTE = { '🧸 Bé 1-6 tuổi': 'be', '🎒 Thiếu nhi 7-10': 'jr', '🏫 SGK Tiểu học 1-5': 'sgk', '📘 Từ vựng': 'vocab', '⭐ Câu hay dùng': 'phr', '💬 Hội thoại': 'dlg', '📐 Ngữ pháp': 'gram', '🏫 Ngữ pháp SGK': 'moet', '🎤 IELTS Speaking': 'spk', '🧩 Collocation - Idiom': 'colo', '📝 Writing Task 2': 'w2', '📈 Writing Task 1': 'w1', '🎧 Nghe hiểu': 'lis', '📖 IELTS Reading': 'ir', '🎧 IELTS Listening': 'il', '🎤 Speaking 2026': 'sp26', '🏆 Cambridge': 'cam', '📖 Truyện cho bé': 'kstory', '🎵 Bài hát cho bé': 'ksong', '📖 Đọc hiểu': 'read', '🔤 Điền từ': 'cloze', '📚 Bài tập theo lớp': 'exam', '🌐 Học online': 'online', '🗣 Phát âm - Trọng âm': 'stress' };
/* 4.0.0-beta.9.1: bấm kết quả tra cứu → mở thẳng chủ đề / bài có mục đó, cuộn tới và tô sáng (trước đây chỉ mở trang danh sách của mục) */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const navTo = async (h, rep) => {
  if (location.hash === '#' + h) A.render(); else if (rep) { A._rep = true; location.replace('#' + h); } else location.hash = h;
  for (let i = 0; i < 80; i++) { await sleep(60); const v = $('#view'); if (A.current && A.current.h === h && v && !v.querySelector(':scope > .boot')) break; }
  await sleep(120);
};
const wordRe = s => { const q = A.norm(s); return q ? new RegExp('(^|[^a-z0-9])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])') : null; };
/* tìm phần tử nhỏ nhất trong trang chứa đúng mục (so khớp không dấu, nguyên từ) */
const findHit = (v, txt) => {
  const first = String(txt || '').split(' · ')[0].trim(); const key = first.length > 48 ? first.slice(0, 48).replace(/\s+\S*$/, '') : first;
  const re = wordRe(key); if (!re || !v) return null;
  const nk = A.norm(key), skip = el => !el || el.closest('script,style,.crfoot,.crumbs,nav,.hd');
  /* ưu tiên chỗ ghi đúng nguyên mục (từ chính), rồi mới tới câu có chứa mục */
  let tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT), n;
  while ((n = tw.nextNode())) { const el = n.parentElement; if (!skip(el) && A.norm(n.nodeValue) === nk) return el; }
  tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT);
  while ((n = tw.nextNode())) { const el = n.parentElement; if (!el || el.closest('script,style,.crfoot,.crumbs,nav,.hd')) continue; if (re.test(A.norm(n.nodeValue))) return el; }
  let best = null, bl = 1e9;
  $$('.wrow,.card,.pcard,li,tr,p,.line,.panel,h3,b,span,div', v).forEach(el => { if (el.closest('.crfoot,.crumbs,nav,.hd')) return; const t = el.textContent || ''; if (t.length < bl && t.length < 1200 && re.test(A.norm(t))) { best = el; bl = t.length; } });
  return best;
};
const showHit = el => {
  let d = el.closest('details'); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
  const box = el.closest('.wrow,.card,.pcard,li,tr,.line,.dl,.item,.evw,.kcard,.panel,p') || el;
  $$('.srhit').forEach(x => x.classList.remove('srhit'));
  box.classList.add('srhit'); box.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  setTimeout(() => box.classList.remove('srhit'), 6000);
  return box;
};
/* mở thẳng chủ đề khi biết chắc từ dữ liệu */
const RES = {
  vocab: async e => { await A.need('vocab'); const L = D.vocab.levels, w = A.norm(e[0]); let hit = null;
    L.forEach((l, li) => l.t.forEach((t, ti) => { if (t.w.some(x => A.norm(x[0]) === w)) { const sc = String(e[7]).includes(t.vn) || String(e[7]).includes(t.en) ? 2 : 1; if (!hit || sc > hit[0]) hit = [sc, li, ti]; } }));
    return hit ? `vocab-${hit[1]}-${hit[2]}` : null; },
  be: async e => { const m = String(e[7]).match(/(\d)\s*[–-]\s*(\d)/); if (!m) return null; await A.needKids(); const s = D.kids.stages.find(x => x.no < 3 && x.title.includes(m[1] + '–' + m[2])); return s ? 'be-' + s.no : null; }
};
A.deepGo = async i => {
  const e = D.search && D.search[i]; if (!e) return; const base = SHEET_ROUTE[e[8]]; if (!base) return;
  const lab = String(e[7] || '').replace(/^\S+\s+/, '');
  const parts = lab.split(/\s+[·—–]\s+/).map(x => x.replace(/^\d+\.\s*/, '').trim()).filter(x => x.length > 1).map(x => [x, A.norm(x)]);
  let h = base; try { const x = RES[base] && await RES[base](e); if (x) h = x; } catch (err) { console.warn(err); }
  await navTo(h);
  for (let d = 0; d < 4; d++) {
    const v = $('#view'), cur = A.current.h;
    const el = findHit(v, e[0]);
    if (el) { const a = el.closest(`a[href^="#${base}-"]`); if (a && a.getAttribute('href') !== '#' + cur) { await navTo(a.getAttribute('href').slice(1), true); continue; } showHit(el); return; }
    /* chưa thấy: đi tiếp vào thẻ con khớp tên chủ đề dài nhất trong nhãn */
    let best = null, bs = 0;
    $$(`a[href^="#${base}"]`, v).forEach(a => { const href = a.getAttribute('href'); if (href === '#' + cur || href === '#' + base || a.closest('.crumbs,nav')) return;
      const all = A.norm(a.textContent), ht = A.norm(($('h3,b', a) || a).textContent);
      parts.forEach(([, q]) => { let s = 0; if (q.length > 1 && all.includes(q)) s = q.length; else if (ht.length > 2 && wordRe(ht).test(q)) s = ht.length - .5; if (s > bs) { bs = s; best = href; } }); });
    if (!best) break;
    await navTo(best.slice(1), true);
  }
  A.toast(`📍 Đã mở mục chứa “${String(e[0]).slice(0, 40)}”`);
};
A.route('search', async view => {
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Tra cứu', sub: 'Gõ tiếng Anh hoặc tiếng Việt (có dấu hay không dấu đều được).' });
  b.innerHTML = `<form class="row" id="sf"><input type="search" id="sq" placeholder="ví dụ: deadline, hạn chót, han chot, collocation…" style="flex:1;font-size:18px" value="${esc(A._q || '')}" autofocus><button class="btn">${A.ic('search')} Tìm</button></form><div id="sr" style="margin-top:14px"><div class="boot">Đang tải dữ liệu tra cứu…</div></div>`;
  await A.need('search');
  if (!A._idx) A._idx = D.search.map(e => [A.norm(e[0]), A.norm(e[3] + ' ' + (e[4] || ''))]);
  /* 4.0.0-beta.11: hồ sơ trẻ em chỉ tìm trong khu Trẻ em (Bé, Thiếu nhi, SGK, Cambridge, truyện, bài hát, kênh học cho bé) */
  const kid = A.isKid && A.isKid(); let kidOk = () => true, kidN = D.search.length;
  if (kid) {
    await A.need('core'); const kOn = new Set();
    (D.core.online || []).forEach(g => (g.links || []).forEach(l => { if (g.f[0] === 'KIDS' || (g.f[0] === 'SGK' && /^Lớp [345]$/.test(l[0]))) kOn.add(l[2]); }));
    kidOk = i => { const e = D.search[i], r = SHEET_ROUTE[e[8]]; return r === 'online' ? kOn.has(e[0]) : A.zoneOf(r) === 'kids'; };
    kidN = D.search.filter((e, i) => kidOk(i)).length;
  }
  const kidNote = kid ? '🧸 Hồ sơ trẻ em: chỉ tìm trong khu Trẻ em · ' : '';
  const run = () => {
    const q = A.norm($('#sq').value); A._q = $('#sq').value; const out = $('#sr');
    if (q.length < 1) { out.innerHTML = kid ? `<p class="mute">${kidNote}${kidN.toLocaleString('vi')} mục: thẻ hình Bé 1–6, Thiếu nhi 7–10, từ vựng SGK lớp 1–5, Cambridge, truyện và bài hát…</p>` : `<p class="mute">${D.search.length.toLocaleString('vi')} mục: từ vựng, câu hay dùng, mẫu câu, collocation, từ vựng SGK…</p>`; return; }
    const sc = []; const re = new RegExp('(^|\\s)' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    A._idx.forEach(([en, vn], i) => { if (kid && !kidOk(i)) return; let s = 0; if (en === q) s = 100; else if (en.startsWith(q)) s = 80; else if (re.test(en)) s = 60; else if (en.includes(q)) s = 40; else if (re.test(vn)) s = 30; else if (vn.includes(q)) s = 15; if (s) sc.push([s - en.length / 100, i]); });
    sc.sort((a, b) => b[0] - a[0]);
    out.innerHTML = sc.length ? `<p class="mute">${kidNote}${sc.length} kết quả${sc.length > 60 ? ' · hiện 60 kết quả đầu' : ''}</p><div class="words">${sc.slice(0, 60).map(([, i]) => {
      const e = D.search[i], r = SHEET_ROUTE[e[8]];
      /* 4.1.0: nhãn chủ đề + "Mở đúng mục" nằm dưới nghĩa (trước đây là cột thứ 3, nhãn dài ép cột nghĩa còn 0px trên điện thoại) */
      return `<div class="wrow srow">${A.spk(e[0])}<div><span class="w">${esc(e[0])}</span><span class="pos">${esc(e[2])} ${esc(e[1])}</span><div class="vn">${esc(e[3])}</div>${e[4] ? `<div class="ex">${esc(e[4])}</div>` : ''}${e[5] ? `<div class="ex"><b>${esc(e[5])}</b>${e[6] ? ' — ' + esc(e[6]) : ''}</div>` : ''}<div class="srm">${e[7] ? `<span class="chip gray srtag">${esc(e[7])}</span>` : ''}${r ? `<a href="#${r}" class="srgo" data-si="${i}">📍 Mở đúng mục ›</a>` : ''}</div></div></div>`;
    }).join('')}</div>` : `<div class="empty">Không tìm thấy${kid ? ' trong khu Trẻ em' : ''}. Thử gõ ngắn hơn hoặc gõ không dấu.</div>`;
  };
  $('#sr').onclick = e => { const a = e.target.closest('[data-si]'); if (!a) return; e.preventDefault(); A.deepGo(+a.dataset.si); };
  let t; $('#sq').oninput = () => { clearTimeout(t); t = setTimeout(run, 120); };
  $('#sf').onsubmit = e => { e.preventDefault(); run(); }; run(); $('#sq').focus();
});

/* ---------- tiến độ ---------- */
A.route('progress', async view => {
  await A.need('core'); const P = A.P(), C = D.core.cnt, lv = A.level(P.xp);
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Tiến độ của ' + A.prof().name });
  const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push([A.dayKey(d), d]); }
  const mx = Math.max(A.S().goal, ...days.map(([k]) => P.days[k] || 0));
  const srs = Object.values(P.srs), mature = srs.filter(s => s[1] >= 21).length;
  const row = (t, n, tot) => `<tr><td>${esc(t)}</td><td style="width:45%">${A.bar(n, tot)}</td><td class="num">${n}/${tot}</td></tr>`;
  const kn = pre => Object.keys(P.known).filter(k => k.startsWith(pre)).length;
  b.innerHTML = `<div class="kpis">
    <div class="kpi"><b>${P.xp.toLocaleString('vi')}</b><span>Tổng XP</span></div>
    <div class="kpi"><b>${A.streak()}</b><span>Ngày liên tiếp · kỷ lục ${P.streak.best}</span></div>
    <div class="kpi"><b>${A.knownCount(P)}</b><span>Từ / thẻ đã thuộc</span></div>
    <div class="kpi"><b>${mature}</b><span>Thẻ nhớ lâu (≥ 21 ngày)</span></div>
    <div class="kpi"><b>${A.dueIds().length}</b><span>Thẻ đến hạn hôm nay</span></div>
    <div class="kpi"><b>${Object.keys(P.done).length}</b><span>Bài đã làm</span></div></div>
  <div class="sec"><h2>XP 14 ngày qua</h2><small class="drng">${days[0][1].getDate()}/${days[0][1].getMonth() + 1} – ${days[13][1].getDate()}/${days[13][1].getMonth() + 1}</small></div>
  <div class="days${days.some(([k]) => P.days[k]) ? '' : ' dnone'}">${days.map(([k]) => { const v = P.days[k] || 0; return `<div class="${v ? '' : 'zero'}" style="height:${Math.max(3, 100 * v / mx)}%" title="${k}: ${v} XP"></div>`; }).join('')}${days.some(([k]) => P.days[k]) ? '' : '<p class="dempty">Chưa có XP trong 14 ngày qua. Làm một bài học hay thử thách là cột đầu tiên hiện lên.</p>'}</div>
  <div class="dlab">${days.map(([, d]) => `<span title="${d.getDate()}/${d.getMonth() + 1}">${d.getDate()}</span>`).join('')}</div>
  <div class="sec"><h2>Theo từng phần</h2></div>
  <div class="scroll"><table><tbody>
    ${row('🍼 Bé 1–6: thẻ bé đã biết', kn('k:1') + kn('k:2'), C.kids)}${row('🎒 Thiếu nhi: từ đã thuộc', kn('k:j'), C.jr)}${row('🏫 SGK Tiểu học: Unit đã làm', doneOf('sgk:'), C.sgk)}
    ${row('📘 Từ vựng: chủ đề đã luyện', doneOf('vq:'), C.topics)}${row('📘 Từ vựng: từ đã học / đã thuộc', new Set(Object.keys(P.srs).filter(k => k.startsWith('v:') && P.srs[k][3] >= 1).concat(Object.keys(P.known).filter(k => k.startsWith('v:')))).size, C.words)}
    ${row('⭐ Câu hay dùng: thẻ đã học', Object.keys(P.srs).filter(k => k.startsWith('p:')).length, C.phr)}${row('💬 Hội thoại', doneOf('dlg:'), C.dlg)}
    ${row('📐 Ngữ pháp', doneOf('gram:'), C.gram)}${row('🏫 Ngữ pháp SGK', doneOf('moet:'), C.moet)}${row('📚 Bài tập theo lớp', doneOf('exam:'), C.exam)}
    ${row('📖 Đọc hiểu', doneOf('read:'), C.read)}${row('🔤 Điền từ', doneOf('cloze:'), C.cloze)}${row('🗣 Phát âm – trọng âm', doneOf('stress:'), C.stress)}${row('🎧 Nghe hiểu', doneOf('lis:'), C.lis)}
    ${row('🎧 IELTS Listening', doneOf('il:'), C.il)}${row('📖 IELTS Reading', doneOf('ir:'), C.ir)}${row('✍ Writing đã viết', Object.keys(P.writing).length, C.w1 + C.w2)}${row('🎤 Speaking: chủ đề đã luyện', doneOf('spk:'), C.spk)}${row('🧩 Collocation: thẻ đã học', Object.keys(P.srs).filter(k => k.startsWith('c:')).length, C.colo)}
  </tbody></table></div>
  ${Object.values(P.done).some(d => d.band) ? `<div class="sec"><h2>Band IELTS đã đạt</h2></div><div class="row">${Object.entries(P.done).filter(([, d]) => d.band).map(([k, d]) => `<span class="chip">${k.startsWith('ir') ? 'Reading' : 'Listening'} bộ ${+k.split(':')[1] + 1}: ${d.band.toFixed(1)}</span>`).join('')}</div>` : ''}`;
});

/* ---------- huy hiệu ---------- */
A.route('badges', async view => {
  const P = A.P(); const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Huy hiệu', sub: `${Object.keys(P.badges).length}/${A.BADGES.length} huy hiệu đã đạt` });
  const col = ['#2563eb', '#db2777', '#be123c', '#0d9488', '#7c3aed', '#ea580c'];
  b.innerHTML = `<div class="badges">${A.BADGES.map(([id, name, desc], i) => `<div class="badge${P.badges[id] ? '' : ' off'}"><svg viewBox="0 0 64 64"><path d="M20 4h24l-6 18H26z" fill="${col[(i + 2) % 6]}"/><circle cx="32" cy="38" r="20" fill="${col[i % 6]}"/><circle cx="32" cy="38" r="14" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><path d="M32 28l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z" fill="#facc15"/></svg><b>${esc(name)}</b><span>${esc(desc)}</span>${P.badges[id] ? `<br><span>Đạt ${esc(P.badges[id])}</span>` : ''}</div>`).join('')}</div>`;
});

/* ---------- cài đặt ---------- */
A.route('caidat', async view => {
  const S = A.S(), pr = A.prof();
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Cài đặt' });
  const vs = A.voiceList();
  b.innerHTML = `
  <div class="sec"><h2>Người học</h2></div>
  <div class="panel"><div class="row"><input type="text" id="pn" value="${esc(pr.name)}" maxlength="30" style="flex:1" aria-label="Tên của bạn"><button class="btn" id="pnSave">Đổi tên</button>${S.multi ? '<button class="btn ghost" id="pSwitch">Chuyển / thêm người học</button><button class="btn ghost" id="pDel">Xoá người học này</button>' : ''}</div>
    <label class="row" style="margin-top:12px;gap:8px"><input type="checkbox" id="multi"${S.multi ? ' checked' : ''}> Nhiều người dùng chung máy này (mỗi người một tiến độ riêng)</label>
    <p class="mute">Mỗi người mở link trên máy của mình đã có tiến độ riêng, nên thường không cần bật mục này. Chỉ bật khi cả nhà dùng chung một máy.</p></div>
  <div class="sec"><h2>Tiến độ của bạn được lưu ở đâu?</h2></div>
  <div class="panel" id="cloudBox"></div>
  <div class="sec"><h2>Giọng máy đọc</h2></div>
  <div class="panel">
    <div class="row"><span>Nguồn giọng:</span><div class="seg" id="eng"><button data-v="natural" aria-pressed="${S.engine !== 'device'}">✨ Tự nhiên (khuyên dùng)</button><button data-v="device" aria-pressed="${S.engine === 'device'}">Giọng có sẵn của máy</button></div></div>
    <div class="row" style="margin-top:12px"><span>Giọng máy đọc mặc định:</span><div class="seg" id="gen"><button data-v="F" aria-pressed="${S.gender === 'F'}">🔊 Giọng nữ</button><button data-v="M" aria-pressed="${S.gender === 'M'}">🔊 Giọng nam</button></div>
      <div class="seg" id="acc"><button data-v="US" aria-pressed="${S.accent === 'US'}">Anh – Mỹ</button><button data-v="GB" aria-pressed="${S.accent === 'GB'}">Anh – Anh</button></div></div>
    <p class="mute" style="margin:6px 0 0">Đây là giọng của máy khi đọc từ và câu, không liên quan đến giới tính của người học. Bạn chọn giọng nào nghe dễ hơn. Hội thoại và bài nghe luôn dùng cả 2 giọng theo nhân vật trong bài.</p>
    <div id="vPick" style="margin-top:12px"></div>
    <div class="row" style="margin-top:12px"><label for="rt">Tốc độ đọc</label><input type="range" id="rt" min="0.6" max="1.3" step="0.05" value="${S.rate}" style="flex:1;max-width:280px"><b id="rtv">${S.rate}×</b></div></div>
  <div class="sec"><h2>Mục tiêu</h2></div>
  <div class="panel"><div class="row"><label>XP mỗi ngày <select id="goal">${[30, 50, 80, 120, 200].map(x => `<option${x === S.goal ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>Thẻ mới mỗi lượt <select id="npd">${[5, 10, 15, 20, 30].map(x => `<option${x === S.newPerDay ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div></div>
  <div class="sec"><h2>AI chấm Writing & nhận xét Speaking</h2></div>
  <div class="panel" id="aiBox"></div>
  <div class="sec" id="saoluu"><h2>Sao lưu & chuyển máy</h2></div>
  <div class="panel"><p><b>Mã tiến độ</b> là một đoạn chữ chứa toàn bộ tiến độ của bạn. Cất mã này (dán vào Ghi chú, Zalo, email gửi cho chính mình…) để không bao giờ mất tiến độ, hoặc dán ở máy khác để học tiếp.</p>
    <div class="row"><button class="btn" id="exp">📋 Sao chép mã tiến độ</button><button class="btn ghost" id="expF">⬇ Tải file sao lưu</button><button class="btn ghost" id="imp">Nạp mã / dữ liệu</button></div>
    <textarea id="dataTx" rows="4" placeholder="Dán mã tiến độ (bắt đầu bằng LE1) hoặc dữ liệu sao lưu vào đây rồi bấm Nạp mã" style="margin-top:10px"></textarea>
    <p class="mute">Hoặc chọn file sao lưu: <input type="file" id="impF" accept=".json,application/json"></p></div>
  <div class="sec"><h2>Làm lại từ đầu</h2></div>
  <div class="panel"><button class="btn ghost" id="reset" style="color:var(--bad)">Xoá toàn bộ tiến độ của ${esc(pr.name)}</button></div>`;
  const seg = (id, key) => $('#' + id).onclick = e => { const x = e.target.closest('button'); if (!x) return; S[key] = x.dataset.v; A.save(); $$('#' + id + ' button').forEach(y => y.setAttribute('aria-pressed', y === x)); };
  seg('acc', 'accent'); seg('gen', 'gender'); seg('eng', 'engine');
  $('#rt').oninput = e => { S.rate = +e.target.value; $('#rtv').textContent = S.rate + '×'; A.save(); };
  const SAMPLE = { F: 'Hi, I am the female voice. Let’s learn something new today.', M: 'Hello, I am the male voice. Ready for your English practice?' };
  const vPick = async () => {
    const el = $('#vPick'); if (!el) return; await A.getTtsCap(); const cap = A.ttsCap(), dev = A.voiceList();
    const nat = dev.filter(A.isNaturalVoice).length;
    const devSel = g => `<select data-dv="${g}"><option value="">Tự chọn giọng ${g === 'F' ? 'nữ' : 'nam'} tốt nhất</option>${dev.map(v => `<option value="${esc(v.name)}"${(g === 'F' ? S.dF : S.dM) === v.name ? ' selected' : ''}>${A.isNaturalVoice(v) ? '⭐ ' : ''}${esc(v.name.replace(/^Microsoft /, ''))} · ${esc(v.lang)}</option>`).join('')}</select>`;
    const capSel = g => `<select data-cv="${g}">${A.CLAUDE_VOICES.map(([k, n]) => `<option value="${k}"${(g === 'F' ? S.vF : S.vM) === k ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    const row = (g, sel) => `<div class="row" style="margin:6px 0"><b style="min-width:96px">${g === 'F' ? '🔊 Giọng nữ' : '🔊 Giọng nam'}</b>${sel}<button class="btn sm soft" data-try="${g}">${A.ic('speaker')} Nghe thử</button></div>`;
    if (S.engine !== 'device' && cap) el.innerHTML = `<p>✅ Đang dùng <b>giọng tự nhiên của Claude</b> (mở trong claude.ai). Chọn giọng cho Nữ và Nam, bấm Nghe thử để so:</p>${row('F', capSel('F'))}${row('M', capSel('M'))}`;
    else el.innerHTML = `<p>${S.engine !== 'device' ? 'Giọng tự nhiên của Claude chỉ có khi mở trong claude.ai, nên app dùng giọng tốt nhất của máy. ' : ''}Máy này có ${dev.length} giọng tiếng Anh, trong đó <b>${nat} giọng tự nhiên</b> (⭐).</p>${row('F', devSel('F'))}${row('M', devSel('M'))}
      <details><summary>Cách có thêm giọng tự nhiên miễn phí</summary><ul>
      <li><b>Windows / máy tính:</b> mở app bằng trình duyệt <b>Microsoft Edge</b>: có sẵn giọng Natural như Aria, Jenny (nữ), Guy, Andrew (nam), Sonia, Ryan (Anh – Anh).</li>
      <li><b>Chrome:</b> có Google US English (nữ) và Google UK English Male (nam), cần có mạng.</li>
      <li><b>iPhone / iPad / Mac:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Anh → tải giọng <b>Nâng cao / Cao cấp</b> (vd. Ava, Zoe nữ; Evan, Nathan nam), rồi mở lại app.</li>
      <li><b>Android:</b> Cài đặt → Hỗ trợ tiếp cận → Chuyển văn bản thành giọng nói → Công cụ Google → tải giọng tiếng Anh chất lượng cao.</li></ul></details>`;
    el.onchange = e => { const t = e.target; if (t.dataset.dv) S[t.dataset.dv === 'F' ? 'dF' : 'dM'] = t.value; if (t.dataset.cv) S[t.dataset.cv === 'F' ? 'vF' : 'vM'] = t.value; A.save(); };
    el.onclick = e => { const b = e.target.closest('[data-try]'); if (b) A.say(SAMPLE[b.dataset.try], { gender: b.dataset.try }); };
  };
  vPick(); $('#eng').addEventListener('click', () => setTimeout(vPick, 0));
  if (window.speechSynthesis) window.speechSynthesis.addEventListener && window.speechSynthesis.addEventListener('voiceschanged', () => { if (S.engine === 'device' || !A.ttsCap()) vPick(); });
  $('#goal').onchange = e => { S.goal = +e.target.value; A.save(); A.paintTop(); };
  $('#npd').onchange = e => { S.newPerDay = +e.target.value; A.save(); };
  $('#pnSave').onclick = () => { A.renameProfile(pr.id, $('#pn').value); A.paintTop(); A.toast('Đã đổi tên'); };
  $('#multi').onchange = e => { if (!e.target.checked && A.profiles().length > 1) { e.target.checked = true; return A.toast('Đang có nhiều người học: hãy xoá bớt còn 1 người trước khi tắt'); } S.multi = e.target.checked; A.save(true); A.render(); };
  const cb = () => { const c = A.cloud, bk = A.backupInfo(); const el = $('#cloudBox'); if (!el) return;
    el.innerHTML = `<p><b>${c.state === 'ok' ? '✅' : c.state === 'sync' ? '🔄' : '💾'} ${esc(c.msg)}</b>${c.at ? ` · ${new Date(c.at).toLocaleTimeString('vi')}` : ''}</p>
      <ul><li>Tiến độ (từ đã thuộc, bài đã làm, XP, chuỗi ngày, bài viết) luôn lưu trong trình duyệt của máy bạn và <b>được giữ nguyên khi ứng dụng lên phiên bản mới</b>.</li>
      <li>Khi mở trong claude.ai và đã đăng nhập, tiến độ còn được lưu vào <b>vùng riêng trong tài khoản Claude của bạn</b>: mở trên máy khác vẫn học tiếp được. Người khác, kể cả tác giả, không xem được vùng này.</li>
      <li><b>Mở bằng link công khai</b> (tài khoản Claude không thuộc nhóm của tác giả) hoặc chưa đăng nhập: claude.ai không cho lưu lên tài khoản, tiến độ chỉ nằm trên máy đang dùng. Một số trình duyệt (Safari, chế độ ẩn danh, app Claude trên điện thoại) có thể tự xoá dữ liệu này. Hãy <b>sao chép mã tiến độ</b> ở bên dưới định kỳ.</li>
      <li>Trên máy: ${A.storeInfo().ls ? '✅ bộ nhớ trình duyệt' : '⚠️ trình duyệt đang chặn bộ nhớ'} · ${A.storeInfo().idb ? '✅ bản sao dự phòng' : '⏳ bản sao dự phòng'}.</li></ul>
      ${bk ? `<p class="mute">Có bản sao tự động trước khi lên phiên bản mới (từ bản ${esc(bk.from)}, ${esc(new Date(bk.at).toLocaleString('vi'))}). <button class="btn sm ghost" id="rbk">Khôi phục bản này</button></p>` : ''}`;
    const r = $('#rbk', el); if (r) r.onclick = async () => { if (await A.confirmBox('Thay tiến độ hiện tại bằng bản sao trước khi lên phiên bản mới?', 'Khôi phục')) { A.restoreBackup(); A.paintTop(); A.render(); A.toast('Đã khôi phục'); } };
  };
  cb(); const ct = setInterval(() => { if (!document.getElementById('cloudBox')) return clearInterval(ct); cb(); }, 3000);
  if ($('#pSwitch')) $('#pSwitch').onclick = () => A.profileBox();
  if ($('#pDel')) $('#pDel').onclick = async () => { if (A.profiles().length < 2) return A.toast('Cần ít nhất 1 người học'); if (await A.confirmBox(`Xoá người học “${pr.name}” và toàn bộ tiến độ?`, 'Xoá')) { A.deleteProfile(pr.id); A.paintTop(); A.render(); } };
  $('#exp').onclick = () => A.copyCode($('#dataTx'));
  $('#expF').onclick = () => A.saveFile();
  const doImp = async t => { try { if (!(await A.confirmBox('Thay toàn bộ dữ liệu trên máy này bằng bản sao lưu?', 'Nhập'))) return; await A.importData(t); A.markBackup && A.markBackup(); A.paintTop(); A.toast('Đã nạp tiến độ'); A.render(); } catch (e) { A.toast('Mã hoặc dữ liệu không hợp lệ, hãy dán đủ cả đoạn'); } };
  $('#imp').onclick = () => doImp($('#dataTx').value);
  $('#impF').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(doImp); };
  $('#reset').onclick = async () => { if (await A.confirmBox(`Xoá toàn bộ tiến độ của ${pr.name}? Không hoàn tác được.`, 'Xoá hết')) { Object.assign(A.P(), { xp: 0, days: {}, streak: { last: '', count: 0, best: 0 }, srs: {}, known: {}, done: {}, ans: {}, badges: {}, writing: {}, cnt: {} }); A.save(true); A.paintTop(); A.toast('Đã xoá tiến độ'); } };
  const ai = $('#aiBox'); await A.prepAI();
  if (A.aiKind() === 'claude') ai.innerHTML = '<p>✅ Đang mở trong claude.ai: AI chấm bài dùng ngay, không cần khoá API.</p>';
  else ai.innerHTML = `${A.fire && A.fire.on && A.fire.ai ? `<p>✅ Mỗi máy có <b>${A.fire.aiDay} lượt dùng AI miễn phí</b> mỗi ngày (chấm Writing, nhận xét Speaking, Luyện nói với AI).</p><p class="small mute">Tuỳ chọn: dán khoá API Anthropic bên dưới để dùng không giới hạn lượt.</p>` : ''}${A.fire && A.fire.on && A.fire.ai ? '' : `<p>Khi web app chạy trên hosting riêng, AI chấm bài cần <b>khoá API Anthropic</b> của bạn (tạo tại console.anthropic.com). Khoá chỉ lưu trên máy này và gửi thẳng tới Anthropic; không nên dùng trên máy công cộng.</p>`}
    <div class="row"><input type="text" id="ak" placeholder="sk-ant-…" value="${esc(S.apiKey)}" style="flex:1;font-family:monospace" autocomplete="off"><input type="text" id="am" value="${esc(S.model)}" style="width:200px" aria-label="Mô hình"><button class="btn" id="akSave">Lưu khoá</button></div>`;
  const ks = $('#akSave'); if (ks) ks.onclick = () => { S.apiKey = $('#ak').value.trim(); S.model = $('#am').value.trim() || 'claude-sonnet-5-5'; A.save(); A.toast(S.apiKey ? 'Đã lưu khoá API' : 'Đã xoá khoá API'); };
});

/* ---------- học online ---------- */
A.route('online', async (view, args) => {
  await A.need('core'); const ON = D.core.online;
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Học online', sub: 'Kênh và trang học miễn phí đã chọn lọc. Liên kết mở ở cửa sổ mới.' });
  let only = args[0] != null ? [ON[+args[0]]] : ON;
  /* 4.0.0-beta.11: hồ sơ trẻ em chỉ thấy kênh cho bé và file nghe SGK lớp 3–5 */
  if (A.isKid && A.isKid()) only = only.filter(g => g && ['KIDS', 'SGK'].includes(g.f[0])).map(g => g.f[0] === 'SGK' ? Object.assign({}, g, { f: [g.f[0], '🏫 SÁCH GIÁO KHOA · file nghe Global Success (lớp 3 → 5)', g.f[2]], links: (g.links || []).filter(l => /^Lớp [345]$/.test(l[0])) }) : g);
  b.innerHTML = only.map(g => `<div class="sec"><h2>${esc(g.f[1])}</h2></div><p class="mute">${esc(g.f[2] || '')}</p><div class="grid">${(g.links || []).map(l => `<a class="card" href="${/^https:\/\//.test(l[3]) ? esc(l[3]) : '#online'}" target="_blank" rel="noopener"><span class="tab"></span><span class="chip gray">${esc(l[0])} · ${esc(l[1])}</span><h3>${esc(l[2])}</h3><span class="en">${esc(l[4])}</span></a>`).join('')}</div>`).join('');
});

/* ---------- thông tin (3.6.1: gọn như HanyuPro, các mục bấm để mở) ---------- */
const CHANGES = [["4.1.1", "12/12/2026", "261212.7", ["🎯 Nhiệm vụ hôm nay của người lớn tách hẳn khỏi khu Trẻ em: không còn nhiệm vụ \"Đọc 1 truyện, hát 1 bài hoặc chơi 2 lượt\" hay trò chơi của bé. Hồ sơ trẻ em vẫn chỉ có nhiệm vụ của bé.", "🎓 Nhiệm vụ mới cho người lớn theo khu bạn chọn và trình độ: Thứ Hai học Phổ thông (đạt 20–40 XP tuỳ trình độ ở từ vựng, ngữ pháp, hội thoại, đọc, nghe); Thứ Năm học 10 từ mới; Thứ Sáu IELTS Reading hoặc Listening (chưa chọn IELTS thì là đọc, nghe, hội thoại Phổ thông); Thứ Bảy học IELTS (Reading, Listening, Speaking, Writing). Thứ Tư luyện nói dẫn thẳng tới IELTS Speaking nếu bạn học IELTS. Chủ nhật ôn thẻ, Thứ Ba làm 2 bài như cũ.", "📊 App ghi XP bạn kiếm ở từng trang trong ngày, nên làm bài nào trong khu cũng được tính cho nhiệm vụ của khu đó."]], ["4.1.0", "12/12/2026", "261212.6", ["🏆 12 hạng mới theo thành tựu và EXP, dùng chung cho người lớn và trẻ em: 🔰 Tân Binh → ⚙️ Sắt → 🥉 Đồng → 🥈 Bạc → 🥇 Vàng → 💠 Bạch Kim → ❇️ Lục Bảo → 💎 Kim Cương → ⚜️ Tinh Anh → 🔥 Cao Thủ → ⚡ Đại Cao Thủ → 👑 Huyền Thoại, chia 4 chặng Khởi đầu · Vững bước · Bứt phá · Tinh hoa. Mỗi hạng có danh hiệu riêng (ví dụ \"Sắt Thép Tôi Luyện\", \"Kim Cương Bất Diệt\", \"Huyền Thoại Bất Tử\").", "🛡 Mỗi hạng một huy hiệu vẽ riêng (chất liệu, khiên, đá quý, cánh, vòng nguyệt quế, vương miện) và hiệu ứng riêng mạnh dần theo hạng: ánh kim lướt, hào quang, tia sáng xoay, lấp lánh, hạt sáng bay, vòng quỹ đạo, lửa, sấm sét, vòng tinh tú. Xem cả 12 hạng ở trang \"12 hạng & hiệu ứng\" (nút ✨ trong trang Thành tựu).", "⭐ Sao chia chi tiết: vào hạng nào cũng bắt đầu từ 0 sao; khoảng giữa hai hạng chia thành 3 mốc sao và mốc lên hạng, mốc nào cũng cần đủ thành tựu và EXP (Tân Binh: thành tựu thứ 1, 2, 3 là ★, ★★, ★★★, thứ 4 lên Sắt). Trang Thành tựu có đường sao từng mốc và bậc thang 12 hạng.", "⏱ EXP mới, tính theo giờ học thật: 1 phút học thật = 1 EXP. Chỉ đếm khi app đang hiện trước mặt và đang được chọn, đang ở một trang học (trang chủ, menu, cài đặt, tài khoản, thành tựu, nhiệm vụ không tính) và có thao tác trong 60 giây gần nhất hoặc app đang đọc tiếng Anh cho bạn nghe. Treo app, ẩn app, chuyển sang app hay cửa sổ khác là dừng đếm. Tối đa 6 giờ mỗi ngày. XP vẫn giữ cho mục tiêu ngày và chuỗi ngày.", "⭐ Lên sao và lên hạng cần đủ cả hai điều kiện: số thành tựu VÀ EXP (học đủ thời gian). Người lớn: Tân Binh ★ = 1 thành tựu + 15 EXP; lên Sắt = 4 thành tựu + 60 EXP; Đồng 10 + 200; Bạc 17 + 450; Vàng 25 + 800; Bạch Kim 34 + 1.300; Lục Bảo 44 + 2.000; Kim Cương 56 + 3.000; Tinh Anh 69 + 4.300; Cao Thủ 83 + 6.000; Đại Cao Thủ 98 + 8.000; Huyền Thoại 115 + 10.500; Huyền Thoại ✦✦✦ = đủ 150 thành tựu + 16.000 EXP. Trẻ em mốc nhẹ hơn: Sắt 4 + 30 EXP … Huyền Thoại 93 + 5.200, đỉnh 122 + 8.000.", "🎯 Trang mới \"Nhiệm vụ & EXP\" (menu Của tôi, hoặc bấm dải nhiệm vụ ở trang chủ): mỗi nhiệm vụ hôm nay +10 EXP, xong cả 3 nhiệm vụ thêm +20 EXP; 3 nhiệm vụ tuần (làm mới mỗi thứ Hai, đổi theo tuần) mỗi cái +40 EXP, xong cả 3 thêm +60 EXP; tổng EXP, giờ học thật hôm nay và tuần này, biểu đồ EXP 7 ngày và cách tính EXP. Ba loại nhiệm vụ gom vào một thanh chọn Hôm nay · Tuần · Sự kiện (có số đã xong); trang ghi rõ phép cộng, ví dụ \"2 giờ 17 phút đã học = 137 EXP · nhiệm vụ = 80 EXP\". Thẻ nhiệm vụ gọn hơn trên điện thoại (cả ở trang Tiến độ).", "🏅 Thêm thành tựu: người lớn 85 → 150 (+65), trẻ em 82 → 122 (+40). Ví dụ: chuỗi 21 và 200 ngày, 50 / 150 / 300 ngày học, 3 / 30 / 100 giờ học thật, đủ từ A1 / A2 / B1 / B2 / C1 theo CEFR, học hết ngữ pháp, bài nghe, hội thoại, 10 tình huống AI đời sống, band IELTS 6.0 và 7.5, 30 và 100 ngày thử thách, tập tô đủ 26 chữ thường, cho thú cưng ăn 100 lần.", "🛡 Không ai bị tụt hạng: hạng đang có ở bản trước được giữ làm mức sàn, mốc tiếp theo tính theo điều kiện mới. Nhiệm vụ đã làm trước đây được bù EXP một lần (10 EXP mỗi nhiệm vụ, 20 EXP mỗi ngày hoàn hảo). Lên sao có thông báo; đủ thành tựu mà thiếu EXP thì app báo còn thiếu bao nhiêu EXP.", "✨ Sao hiện như HanyuPro: hạng vừa vào (0 sao) không hiện sao rỗng, Huyền Thoại 3 sao hiện ✦✦✦. Trang Thành tựu, Hồ sơ người học và Nhiệm vụ có 2 thanh tiến độ (🏅 thành tựu, ✨ EXP); đường sao ghi rõ từng mốc \"N thành tựu + E EXP\" và gợi ý nên làm gì tiếp.", "🔰 Huy hiệu hạng hiện ở góc ảnh đại diện (thanh trên, menu tài khoản, trang Hồ sơ người học và Thành tựu), như dấu ghi nhận của từng cấp.", "🏷 Thành tựu chia 5 độ hiếm Thường · Hiếm · Sử thi · Truyền kỳ · Thần thoại (trước đây Đồng · Bạc · Vàng · Bạch kim · Kim cương, dễ nhầm với tên hạng). Khung ảnh độ hiếm \"Huyền thoại\" đổi thành \"Truyền kỳ\" để không trùng hạng Huyền Thoại.", "🔧 Sửa lỗi người mới mở app đã có thành tựu và 3 sao: đăng ký hồ sơ, chọn ảnh đại diện, đăng nhập hay chỉ mở xem trang không còn tính là thành tựu; thành tựu chỉ mở bằng việc học thật. Người mới luôn là Tân Binh 0 sao. Hồ sơ cũ được tính lại một lần: bỏ các thành tựu mở do cài đặt hoặc chỉ mở xem, giữ nguyên thành tựu học thật, XP và chuỗi ngày.", "🧑‍🎓 Trang \"Hồ sơ người học\" làm lại (bấm ảnh đại diện › Hồ sơ người học, trước là \"Tài khoản\"), như hồ sơ người chơi và ưu tiên điện thoại. Thẻ người học trên cùng có ảnh + khung đang đeo, tên, hạng + sao, danh hiệu và 4 ô ghi rõ: 🎓 Trình độ (A1…C1 hoặc Mầm & Nhí…Flyers), 🏅 Huy hiệu (số thành tựu đã mở), 🛡 Hạng (sao, hạng n/12) và 🖼 Khung (số khung đã mở, khung đang đeo). Bấm một ô là tới phần đó.", "🎯 Khối \"Chinh phục tiếp theo\": mốc kế tiếp (sao hay lên hạng), còn thiếu bao nhiêu thành tựu và EXP (2 thanh tiến độ), EXP còn thiếu đổi ra số phút học, thành tựu gần đạt nhất, phần thưởng (khung mới khi lên hạng) và nút làm ngay.", "🗺️ \"Hành trình chinh phục\": 12 hạng xếp thành một đường vuốt ngang, hạng đã qua ghi \"Đã chinh phục\", hạng hiện tại sáng lên với \"Bạn ở đây\" và sao, hạng sau ghi cần bao nhiêu thành tựu + EXP và tặng khung nào; thêm % chặng đường tới Huyền Thoại (bậc n/48).", "🎓 Phần Trình độ: đường A1 → C1 (bé: Mầm & Nhí → Flyers) có \"Bạn ở đây\", mục tiêu kế tiếp, số từ đã thuộc, bài đã học, giờ học thật, chuỗi ngày, và số từ đã chinh phục theo từng cấp CEFR (A1, A2, B1, B2, C1+).", "🏅 Phần Huy hiệu: số đã mở theo 5 độ hiếm, 4 huy hiệu mới đạt, 3 huy hiệu sắp mở khoá (có thanh tiến độ, bấm để làm ngay) và huy hiệu sự kiện (dịp đang diễn ra: còn mấy nhiệm vụ để nhận).", "🖼️ \"Bộ sưu tập khung\" hiện thẳng trên trang (trước nằm trong mục thu gọn): khung theo hạng, khung thành tựu, khung bản giới hạn (dịp gần nhất xếp đầu); khung chưa mở ghi rõ cách mở, bấm khung đã mở là đeo ngay.", "⚙️ Tài khoản & dữ liệu gọn ở cuối trang: đăng nhập & đồng bộ, ảnh đại diện · bìa · màu nền, sao lưu (ghi ngày sao lưu gần nhất), người học trên máy (thu gọn, bấm để mở). Trang \"Hồ sơ & trình độ\" đổi tên thành \"Trình độ & lộ trình\" cho khỏi trùng.", "🎉 Sự kiện gọn: trong dịp lễ, trang chủ chỉ có một thanh nhỏ (biểu tượng dịp, tên dịp, đếm ngược, lời chào, 🎯 số nhiệm vụ đã xong); ai muốn làm nhiệm vụ sự kiện thì bấm vào thanh là tới trang sự kiện. Sự kiện không tắt được nữa: bỏ nút ✕ ẩn lời chào và công tắc tắt băng chào ở trang Quản trị viên.", "🎮 Mỗi dịp lễ (19 dịp và mùa hè) có trang sự kiện riêng với 6 hoạt động: 🎁 Quà hôm nay (mỗi ngày một hộp quà, đoán từ tiếng Anh bên trong); trang trí cảnh của dịp (cây thông Giáng sinh, cây mai ngày Tết, đêm hội trăng rằm, ngôi nhà Halloween…: trả lời đúng một từ là treo thêm một món, đủ 24 món); 🃏 lật thẻ ghép đôi từ và nghĩa; 🔤 xếp chữ (xem hình, nghe, xếp chữ cái); 💌 thiệp chúc mừng (3 lời chúc tiếng Anh, gửi tới ai, hình dán, đọc to để chấm điểm, lưu ảnh); 🎯 đố nhanh 10 câu.", "🎯 Nhiệm vụ sự kiện, tính khi sự kiện đang diễn ra: mở quà 3 ngày khác nhau (dịp ngắn thì ít ngày hơn), trả lời đúng một nửa số từ của dịp (thường là 12 từ), thắng 2 trò chơi sự kiện, làm thiệp và đọc to lời chúc. Mỗi nhiệm vụ +25 EXP, xong cả 4 thêm +50 EXP và huy hiệu giới hạn của dịp năm đó (ví dụ \"Giáng sinh 2026\"). Có ở trang sự kiện và trang Nhiệm vụ & EXP.", "🏠 Trang sự kiện có nút \"🏠 Trang chủ\" ngay trên đầu trang và nút \"Về trang chủ\" ở cuối trang. Nhiệm vụ sự kiện đưa lên ngay dưới đầu trang, sau đó là 6 hoạt động, khu chơi và từ của ngày. Hiệu ứng rơi (tuyết, hoa…) hiện cả ở trang sự kiện.", "🎨 Trong thời gian sự kiện, cả app đổi theo dịp lễ: màu nút chính, tab đang chọn, tiêu đề mục, thanh trên và thanh tab dưới, nền app nhuốm màu của dịp (khi bạn chưa chọn màu nền riêng). Màu chữ trên nút luôn đủ tương phản. Hết dịp lễ là app về màu cũ.", "🎨 Khi có giao diện lễ, biểu tượng đầu tiêu đề trang giữ đúng màu (trước đây bị tô thành một mảng màu).", "🎯 Kiểm tra trình độ làm lại cho đúng (trước đây người biết tiếng Anh cơ bản hay bị xếp C1 ≈ IELTS 7.0): mỗi cấp A1 → C1 có 6 câu (2 câu nghĩa của từ, 1 câu nghe rồi chọn nghĩa, 1 câu điền từ vào câu, 2 câu ngữ pháp), từ lấy theo cấp CEFR chuẩn, đáp án nhiễu cùng cấp và cùng từ loại. Chọn bừa bị trừ điểm, bấm \"Mình chưa biết\" thì không; kết quả lưng chừng có thêm 4 câu phụ. Nên làm lại bài để được xếp đúng.", "📊 Mỗi từ vựng có cấp CEFR thật (A1–C2, theo CEFR-J Wordlist 1.5 và Octanove C1/C2; từ ngoài danh sách được ước tính). Chủ đề hiện khoảng cấp của các từ bên trong (ví dụ A2–B1); nút lọc A1…C1 và từ mới theo trình độ dùng cấp thật này: từ đúng cấp của bạn cộng từ cấp ngay dưới để ôn.", "📚 Thêm 1.299 từ cơ bản còn thiếu (đối chiếu danh sách Oxford 3000): stupid, smart, silly, crazy, wise, brilliant…, đại từ, số đếm, tháng, giới từ, trạng từ, động từ và tính từ hay dùng, danh từ học thuật. 40 chủ đề mới (A1: 8, A2: 14, B1: 14, B2: 4), mỗi từ có phiên âm, nghĩa, định nghĩa tiếng Anh, từ đồng nghĩa, câu ví dụ có giọng đọc và ghi chú. Tổng cộng 5.699 từ trong 177 chủ đề; Tra cứu có 10.076 mục. Tiến độ cũ giữ nguyên.", "🔎 Sửa Tra cứu trên iPhone: nhãn chủ đề dài không còn đè lên từ; nhãn xuống dòng gọn dưới nghĩa, nút \"📍 Mở đúng mục\" ngay bên dưới.", "📊 Biểu đồ \"XP 14 ngày qua\" ở trang Tiến độ: nhãn ngày trên điện thoại không còn đè lên nhau (dưới cột chỉ ghi số ngày, khoảng ngày ghi cạnh tiêu đề); chưa có XP thì có dòng nhắc thay vì khoảng trống.", "🔎 Chữ gợi ý trong ô tra cứu ở thanh trên ngắn lại (\"Tra từ, câu…\") để không bị cắt trên điện thoại."]], ["4.0.0", "11/12/2026", "261211.2", ["🎨 Icon mới cho 4.0: bong bóng kính mờ trong suốt, có viền sáng, độ dày và bóng đổ; chữ LE rõ hơn ở cỡ nhỏ. Dùng cho logo trong app, màn hình chính iPhone, Android, máy tính và ảnh xem trước khi chia sẻ link. Trên iPhone, icon đã thêm ra màn hình chính không tự đổi: xoá icon cũ rồi thêm lại.", "🧹 Sắp xếp lại toàn bộ app cho gọn: menu còn 4 nhóm Hôm nay · Học · Luyện tập · Của tôi (14 mục thay vì 22), chỉ hiện khu bạn đăng ký. Không bỏ nội dung nào.", "🏠 Trang chủ \"Hôm nay\" chỉ còn 5 khối: lời chào và mục tiêu, 3 bước hôm nay (Từ mới → Ôn tập → Thử thách, nút chính tự nhảy tới bước kế tiếp), sự kiện, khu học, luyện thêm. Ngắn hơn một nửa trên điện thoại.", "📚 Trang mới Học và Luyện tập gom các mục rời; mỗi khu chia nhóm rõ ràng; trang IELTS thu gọn bảng band, cấu trúc đề, lộ trình thành mục bấm mở (ngắn còn 1/3).", "📊 Tiến độ & thành tích có thanh chuyển: Tổng quan · Thành tựu · Thi đua · Mục tiêu & nhắc · Sự kiện. Thông tin có thêm bảng Thống kê nội dung.", "📱 Thanh dưới điện thoại (nổi, mờ kính): Hôm nay · Học · Luyện tập · Tiến độ · Cài đặt (biểu tượng bánh răng). Tài khoản mở bằng ảnh đại diện góc trên, nên ảnh đại diện và thanh dưới không còn dẫn tới cùng một trang.", "👥 Đổi / thêm người học luôn có sẵn: bấm ảnh đại diện góc trên bên phải › Đổi / thêm người học, hoặc nút \"Đổi / thêm người học\" trong Hồ sơ (trước đây phải bật \"Nhiều người dùng chung máy\" trong Cài đặt mới thấy).", "🎨 Giao diện mới hiện đại, gọn: nền dịu, thanh trên trong suốt mờ, thẻ bo tròn có bóng nhẹ, menu bên sạch hơn, nút giọng đọc chuyển hẳn vào Cài đặt, bỏ chồng thẻ trang trí ở trang chủ.", "👤 Bấm ảnh đại diện góc trên mở menu Tài khoản (như HanyuPro): Tài khoản (ảnh đại diện, khung, đăng nhập & đồng bộ, sao lưu, người học trên máy), Hồ sơ & trình độ, Thành tựu & cấp bậc, Đổi / thêm người học. Quản trị viên thấy thêm mục \"Quản trị viên\" ở đây (không còn ở cuối trang và menu bên). Cài đặt chỉ còn các tuỳ chọn.", "🔧 Trang Hồ sơ & trình độ gọn trên điện thoại: ảnh và ô tên cùng một hàng, nút \"Đổi / thêm người học\" ở hàng riêng (không còn đè lên ô tên); ô tick \"Thêm từ chuyên ngành\" nằm cùng hàng với chữ; tick hoặc chọn trình độ không còn nhảy lên đầu trang. Khối Khu học và Mục tiêu band IELTS gọn hơn.", "🔧 Sửa thanh trên cùng bị mờ trên iPhone (app thêm ra màn hình chính, iOS 26 trở lên) ở trang có hiệu ứng lễ như tuyết rơi: lớp hiệu ứng giờ chạy bên dưới thanh trên, nên iPhone không còn phủ lớp làm mờ lên logo, ô tra cứu, chuỗi ngày và ảnh đại diện. Bỏ vệt sáng chạy qua thanh trên.", "🦊 Ảnh đại diện: 36 hình, 12 màu, khung ảnh mở theo cấp và màu nền app; lưu riêng cho từng người học.", "🏅 Thêm thành tựu và cấp bậc theo thành tựu cho từng người học (cấp càng cao càng cần nhiều thành tựu). Khung ảnh đại diện đặc biệt mở theo cấp.", "🌐 Chuyển tiến độ từ Claude sang website (và ngược lại) bằng 1 nút: mở website kèm mã tiến độ, website hỏi xác nhận rồi nạp; đăng nhập trên website là đồng bộ mọi máy.", "🧸 Khu Trẻ em thêm nhóm \"Bé tự làm\": ✍️ Tập viết chữ hoa, chữ thường, số 0–10 (tô theo nét mờ bằng ngón tay, nghe âm phonics và từ ví dụ, chấm 1–3 sao); 🐾 Thú cưng học cùng bé (6 bạn, học 10 XP được 1 món ăn, trứng nở và lớn qua 5 bậc, mở phụ kiện, chạm để nghe tiếng Anh); 🎙 Nói theo & ghi âm (nghe mẫu, ghi giọng bé, nghe lại, so sánh, bố mẹ chấm sao; bản ghi không rời khỏi máy); 📊 Báo cáo tuần cho bố mẹ (7 ngày, lưu thành ảnh). Thêm 5 thành tựu cho bé.", "🧩 Khu Trẻ em thêm: Câu đố hình (tìm đồ vật theo giọng đọc, xếp thứ tự 3 hình, ghép hình 2×2 và 3×3), 🖨 Phiếu bài tập in A4 (tô chữ, nối từ với hình, điền chữ thiếu, đếm và viết số, đọc và tô màu; tạo mới mỗi lần, có trang đáp án, in hoặc lưu PDF), 🌙 Giờ đi ngủ (màn hình tối dịu, ôn 5 từ thật chậm rồi chúc ngủ ngon; bố mẹ hẹn giờ để app nhắc bé đi ngủ, chỉ là lời nhắc).", "🗣 Bảng phát âm cho người mới: 44 âm IPA chia 6 nhóm, mỗi âm 3 từ ví dụ có giọng đọc và mẹo cho người Việt; luyện 18 cặp âm dễ nhầm (ship/sheep, three/tree, light/right…). Có ở trang Học và khu Phổ thông.", "🎉 Thêm 6 dịp lễ có giao diện riêng: Phục sinh, Ngày Sách 23/4, Ngày của Mẹ, Ngày của Cha, Tựu trường 5/9, Lễ Tạ ơn (tổng 19 dịp).", "🔧 Đóng hộp thoại khi chuyển trang hoặc bấm Esc.", "🛠 Quản trị viên trên website giống HanyuPro: đăng nhập website bằng Gmail quản trị là mở được trang Quản trị viên (giao diện lễ tết) và lưu cho mọi người dùng website. Trang web không chứa email: quyền nằm trong luật bảo mật Firestore.", "🧭 Cuối menu gọn lại: 1 thẻ tài khoản (ảnh đại diện, tên, email đăng nhập hoặc cấp bậc, biểu tượng đồng bộ), 1 hàng Thông tin · Cài app, dòng bản quyền. Email dài không còn tràn ra ngoài.", "🔎 Sửa Tra cứu: bấm \"📍 Mở đúng mục\" ở mỗi kết quả là mở thẳng chủ đề / bài có từ hoặc câu đó (ví dụ apple → Từ vựng › Trái cây & rau củ, Bé 1–3 › Đồ ăn, SGK lớp 1 › Unit 3), tự cuộn tới và tô sáng. Trước đây chỉ mở trang danh sách của mục.", "🎨 Giao diện lễ tết đẹp hơn (học HanyuPro): mỗi dịp có font chữ riêng (nhũ vàng, thư pháp, chữ tròn vui, chữ Giáng sinh, chữ Halloween), lời chào tiếng Anh lớn có hiệu ứng (lấp lánh, vệt sáng, toả sáng, nhịp tim, chữ nhảy sóng), băng chào có dây đèn, pháo hoa, trăng. Mọi chữ và nút đều đủ tương phản (sửa nút \"Học từ vựng dịp này\" khó đọc). Có nút ✕ ẩn lời chào.", "📚 Từ vựng theo dịp lễ: 19 dịp × 24 từ đúng chủ đề (456 từ), mỗi từ có hình, nghĩa và câu ví dụ có giọng đọc. Thẻ lật, đố nhanh 10 câu (+XP), đánh dấu từ đã thuộc. Băng chào lễ hiện 6 từ đổi theo ngày. Vào ở Học › Từ vựng theo dịp lễ.", "🎯 Nhiệm vụ hôm nay nổi bật hơn: đầu thẻ màu có vòng tiến độ và hộp quà, mỗi nhiệm vụ một màu, thanh tiến độ có sọc chạy, nút \"Làm\", nhiệm vụ vừa xong nảy lên kèm lời chúc, đếm giờ còn lại trong ngày. Trang chủ có dải nhiệm vụ màu ngay dưới \"Hôm nay của bạn\".", "📅 Lịch học theo tháng thay cho \"5 tuần gần nhất\": xem tháng trước / sau, bấm một ngày để xem ngày đó học gì (XP, phút, từ mới, thẻ ôn, bài học, luyện nói…), tổng kết tháng, ngày lễ có biểu tượng.", "🛠 Quản trị viên: 3 chế độ Tự động / Thủ công / Tắt chuyển qua lại thoải mái, hiện rõ đang áp dụng gì và sau khi lưu sẽ hiện gì; thêm cài đặt (băng chào, font theo dịp, hiệu ứng chữ, khung giới hạn, mức hiệu ứng rơi, phạm vi, nhắc trước); có nút Lưu và Huỷ. Biểu tượng Quản trị viên mới (khiên), khác Cài đặt.", "🖼 Tuỳ chỉnh màu bìa thẻ chào (17 kiểu) và màu nền app (20 kiểu: màu dịu, chuyển màu, giấy kẻ ô, chấm bi), tự đổi theo chế độ sáng / tối.", "🏅 Khung ảnh đại diện mới: 8 khung thành tựu (mở khi đạt thành tựu) và 10 khung bản giới hạn theo dịp lễ (học đủ 20 XP trong dịp là nhận, có ghi năm).", "🧭 Bỏ mục \"Tài khoản\" trong menu (trùng với thẻ tên ở cuối menu); thẻ tên sáng lên khi đang ở trang Tài khoản.", "‹ Nút \"Quay về\" nhỏ ở đầu mỗi trang con. Trên iPhone / iPad đã cài app, vuốt từ mép trái sang phải để quay về.", "🧸 Hồ sơ trẻ em chỉ thấy khu Trẻ em: Phổ thông và IELTS được ẩn ở menu, trang Học, trang chủ, bản đồ học, vòng quay, tra cứu, học online, nhiệm vụ và bài kiểm tra trình độ. Lỡ mở trang người lớn (liên kết cũ, dấu trang) thì hiện trang nhắc \"Mục này dành cho người lớn\" và nút về khu Trẻ em. Hồ sơ người lớn giữ nguyên, vẫn có khu Trẻ em.", "🤖 Luyện nói với AI có 42 tình huống chia 4 nhóm: Cho bé 12 (gấu Teddy, cún Coco, Chef Bobo, sở thú, trường học, một ngày của bé, thời tiết, cửa hàng đồ chơi, tiệc sinh nhật, phi hành gia, cùng kể chuyện…), Đời sống & du lịch 15, Công việc 10, Thi cử & tranh luận 5 (thêm IELTS Speaking Part 2 và Part 3). Hồ sơ trẻ em chỉ thấy và chỉ mở được chủ đề cho bé.", "🏅 Hai bộ thành tựu riêng: bộ trẻ em 84 thành tựu, làm được hết trong khu Trẻ em (thẻ hình, SGK, Cambridge, truyện, bài hát, trò chơi, sticker, tập viết, thú cưng, nói với bạn AI); bộ người lớn 87 thành tựu (từ vựng, ngữ pháp, IELTS, nói với AI, phát âm, bền bỉ). Thêm 63 thành tựu mới; một số thành tựu chung như chuỗi ngày học, XP, nhiệm vụ.", "🪜 Cấp bậc riêng: trẻ em 10 cấp (🥚 Trứng nhỏ → 🐣 Gà con → … → 🦄 Kỳ lân kỳ diệu → 👑 Siêu sao tiếng Anh), người lớn 12 cấp chia 4 chặng Khởi đầu · Vững bước · Bứt phá · Tinh hoa (🌱 Tân binh → … → 👑 Huyền thoại). Khung ảnh theo cấp đi theo cấp của đúng chế độ; bé có thêm khung Kẹo ngọt, Kỳ lân; người lớn có thêm Kim cương, Huyền thoại; thêm 8 khung thành tựu mới.", "🥇 Thành tựu chia 5 bậc như HanyuPro: 🥉 Đồng · 🥈 Bạc · 🥇 Vàng · 💠 Bạch kim · 💎 Kim cương, mỗi bậc một kiểu viền (Vàng có ánh kim, Bạch kim viền ngọc phát sáng, Kim cương viền nhiều màu chạy quanh và lấp lánh). Trang Thành tựu có thẻ cấp hiện tại, hàng tóm tắt 5 bậc (bấm để nhảy tới bậc), xem Theo bậc hoặc Theo nhóm; thành tựu chưa đạt có thanh tiến độ (ví dụ 14/30 thẻ hình). Bộ trẻ em 84 = 27 Đồng · 25 Bạc · 17 Vàng · 9 Bạch kim · 6 Kim cương; bộ người lớn 87 = 21 · 23 · 23 · 12 · 8.", "💎 Cấp bậc kiểu VIP như HanyuPro: mỗi cấp một chất liệu (Gỗ → Đồng → Bạc → Vàng → Ngọc bích → Lam ngọc → Tử ngọc → Hồng ngọc → Kim cương → Cầu vồng cho bé; người lớn thêm Bạch kim, Hoàng kim, Thần thoại), mỗi cấp chia 3 sao ★ để lên dần, cấp càng cao càng nhiều hiệu ứng (ánh kim, phát sáng, vương miện, vân chảy), cấp cao nhất có ✦✦✦. Lên cấp có màn chúc mừng (pháo giấy, tia sáng, khung ảnh được tặng và nút \"Đeo khung này\"); lên sao có thông báo.", "🖼 Khung ảnh đại diện 5 độ hiếm như HanyuPro: Thường · Hiếm · Sử thi · Huyền thoại · Thần thoại, càng hiếm càng nhiều hiệu ứng (viền chạy, phát sáng, lấp lánh, hạt bay vòng, ánh sáng lướt). Mỗi cấp tặng đúng một khung (thêm Sóng biển cho bé; Ngọc bích, Lam ngọc, Hồng ngọc cho người lớn). Khung thành tựu có độ hiếm theo bậc của thành tựu, khung lễ hội có nhãn \"Giới hạn\".", "🤖 AI miễn phí cho mọi người học trên website: chấm IELTS Writing, nhận xét Speaking và Luyện nói với AI, mỗi máy 40 lượt/ngày (cần đăng nhập).", "🔐 Làm lại hộp Đăng nhập & đồng bộ: nút Google ở trên, thẻ Đăng nhập / Tạo tài khoản, ô Email và Mật khẩu thẳng hàng có nhãn ở trên, nút hiện mật khẩu, 1 nút chính, Quên mật khẩu gọn ở dưới.", "📲 Làm lại trang Cài app: dùng đường dẫn website https://ducnguyen7999.github.io/LingoEngo/ (không dùng link Claude). Hướng dẫn mới cho Android (Chrome › Cài đặt ứng dụng), iPhone · iPad (Safari › Thêm vào MH chính), Windows và Mac (Chrome, Edge, Safari › Thêm vào Dock), tự mở đúng máy đang dùng; icon LE có sẵn, không cần tải ảnh hay app tạo lối tắt.", "🔧 Sửa trang chủ bị lặp dòng \"Trình độ…\" và khối \"Hôm nay của bạn\" khi app vẽ lại nhiều lần lúc mở (thấy rõ khi mở trong Claude hoặc khi vừa đồng bộ)."]], ["3.9.2", "10/12/2026", "261210.8", ["🔐 Sửa lỗi đăng nhập Google trên một số điện thoại / mạng Wi-Fi báo \"Lỗi bảo mật · NET::ERR_CERT_AUTHORITY_INVALID\" (trang lingo-engo.firebaseapp.com bị chặn): nút Google mới đăng nhập thẳng qua accounts.google.com, không mở trang firebaseapp.com nữa. Vẫn còn đường dự phòng \"Đăng nhập Google cách khác\" và đăng nhập email.", "Thư đặt lại mật khẩu / xác minh email mở thẳng trong Lingo Engo (đặt mật khẩu mới ngay trong app rồi tự đăng nhập)."]], ["3.9.1", "10/12/2026", "261210.6", ["☁️ Bật đồng bộ thật trên bản web https://ducnguyen7999.github.io/LingoEngo/: đăng nhập Google hoặc email + mật khẩu là tiến độ tự lưu lên tài khoản và tự cập nhật trên mọi máy."]], ["3.9.0", "10/12/2026", "261210.5", ["☁️ Bản web (GitHub Pages): đăng nhập bằng Google hoặc email + mật khẩu (tạo tài khoản, quên mật khẩu) để tiến độ tự đồng bộ giữa mọi máy qua Firebase; mỗi người chỉ đọc/ghi được vùng riêng của mình. Máy mới: trang đăng ký có nút \"Đã học ở máy khác? Đăng nhập\" để lấy lại tiến độ, không cần đăng ký lại. Máy khác học thêm thì tự cập nhật sau vài giây."]], ["3.8.2", "10/12/2026", "261210.4", ["🔄 Bản web / app đã cài tự cập nhật: kiểm tra bản mới khi mở app, khi quay lại app và mỗi 30 phút; tải bản mới thẳng từ máy chủ (không lấy bản cũ trong bộ nhớ đệm). App đang ẩn thì tự tải lại, đang học thì hiện nút \"Cập nhật ngay\" và tự cập nhật lần tới khi chuyển app. Tiến độ được lưu trước khi tải lại."]], ["3.8.1", "10/12/2026", "261210.3", ["🌐 Chạy được trên tên miền riêng (Netlify, Cloudflare Pages, GitHub Pages): trang Cài app hiện đúng đường dẫn của trang, có nút \"Cài Lingo Engo thành app\" của trình duyệt (Chrome/Edge/Android), iPhone thêm ra màn hình chính hiện icon LE. Hướng dẫn đưa lên web: HUONG_DAN_DUA_LEN_WEB.md."]], ["3.8.0", "10/12/2026", "261210.2", ["💾 Giữ tiến độ chắc hơn: mỗi lần lưu ghi vào cả bộ nhớ trình duyệt và một bản dự phòng (IndexedDB) trên cùng máy; mở lại app tự lấy bản mới nhất, kể cả khi một trong hai bị xoá. Lưu cả khi đóng tab trên iPhone.", "Người mở bằng link công khai hoặc chưa đăng nhập Claude (claude.ai không cho lưu lên tài khoản): trang chủ nhắc 3 ngày một lần, có nút Sao chép mã tiến độ / Tải file / Để sau.", "Mã tiến độ ngắn gọn (LE1…, đã nén) thay cho đoạn dữ liệu dài; dán vào Cài đặt › Sao lưu & chuyển máy › Nạp mã để học tiếp ở máy khác. Tải file sao lưu dùng hộp lưu file của Claude (trước đây nút tải file không chạy trong claude.ai)."]], ["3.7.1", "10/12/2026", "261210.1", ["Sửa cài app trên máy tính: nút cài giờ hiện cả trong cửa sổ app trước khi cài, báo rõ kết quả (đang cài / đã huỷ / cần cập nhật app Claude) thay vì im lặng.", "Trang Cài app cho biết bạn đang mở ở đâu (app Claude trên máy tính, trình duyệt web hay điện thoại) và cần làm gì; hướng dẫn Windows/macOS theo cách mới của Claude (tên trang hoặc chuột phải › Install as app, Details, Share › Install as app; cần Claude desktop 6.28899.0 trở lên)."]], ["3.7.0", "09/12/2026", "261209.23", ["📲 Trang \"Cài app\" làm theo HanyuPro: đường dẫn Lingo Engo kèm nút Sao chép / Mở tab mới, hướng dẫn riêng cho Windows, macOS, iPhone · iPad và Android (tự mở sẵn đúng máy đang dùng).", "iPhone có icon LE riêng qua app Phím tắt; Android qua Shortcut Maker. Nút \"Tải icon Lingo Engo\" (1024 px cho iPhone, 512 px cho Android, nền đầy đủ).", "Máy tính: cài thành app qua Claude desktop, icon LE trên Dock / thanh tác vụ.", "🌙 Sửa chế độ tối (iPhone): thẻ chào, vòng % XP, tên người học, thẻ nhắc admin, nút viền và nhiều khối màu sáng giờ đổi theo nền tối, chữ rõ. Hiệu ứng tuyết chỉ còn bông tuyết (bỏ người tuyết), thưa và mờ hơn trên điện thoại. Thẻ từ trên trang chủ điện thoại không còn chồng lên nhau."]], ["3.6.1", "09/12/2026", "261209.22", ["Đổi tên \"Quản trị lễ tết\" thành \"Quản trị viên\".", "Trang Thông tin gọn như HanyuPro: thẻ logo + phiên bản, các mục bấm để mở (Có gì mới, Nội dung, Lưu & đồng bộ, Quyền riêng tư, Bản quyền). Lối vào là 1 dòng nhỏ cuối mỗi trang thay cho mục trong menu.", "Trang \"Cài app lên máy\" gọn lại: nút cài + hướng dẫn từng máy dạng bấm để mở (tự mở sẵn đúng loại máy đang dùng); trong Cài đặt chỉ còn 1 dòng nhỏ."]], ["3.6.0", "09/12/2026", "261209.21", ["Bộ biểu tượng app đầy đủ (16–512 px, maskable 192/512 cho Android, apple-touch 152/167/180 cho iPhone/iPad, ô Windows 144) vẽ lại từ logo LE; ảnh thẻ artifact sáng/tối (icons/thumb.png, thumb-dark.png) như HanyuPro.", "Cài thành app trên máy tính qua Claude desktop (capability desktop): nút \"Cài thành app\", app có icon LE riêng trên Dock / thanh tác vụ.", "Trang \"Cài app lên máy\" (#caiapp) hướng dẫn iPhone, Android, Windows/macOS, Chrome/Edge; manifest có lối tắt Từ mới / Thử thách / Ôn tập."]], ["3.5.0", "09/12/2026", "261209.20", ["Giao diện lễ tết cho 13 dịp (Tết Nguyên đán, Valentine, 8/3, Ngày Trái Đất, 30/4–1/5, 1/6, Trung thu, 2/9, 20/10, Halloween, 20/11, Giáng sinh, Năm mới): màu chủ đề, huy hiệu trên logo, lời chúc trên trang chủ, hiệu ứng (hoa mai đào, tim, hoa, lá, bóng bay, đèn lồng, dơi bí ngô, tuyết, pháo hoa). Tết âm lịch và Trung thu có lịch 2026–2032.", "Trang \"Quản trị lễ tết\" chỉ chủ app (tài khoản Claude sở hữu artifact) mở được: bật/tắt từng dịp, chọn hiệu ứng, lời chúc, mật độ, phạm vi, bật ngay cho mọi người, xem thử. Cấu hình lưu ở db config/fest, áp dụng cho mọi người dùng đăng nhập.", "Nhắc admin trên trang chủ trước mỗi dịp lễ (mặc định 14 ngày, chỉnh được)."]], ["3.4.0", "09/12/2026", "261209.19", ["Trình độ mới \"Bé · Mầm & Nhí\" (3–6 tuổi, dưới Starters): từ mới mỗi ngày (mặc định 5) lấy từ thẻ hình, số đếm, chữ cái; lộ trình riêng.", "Mục tiêu band IELTS theo hồ sơ (5.0–8.5): đặt khi đăng ký / Hồ sơ / trang IELTS; hiện số câu cần đúng Listening–Reading, tiêu chí Writing–Speaking, lộ trình; kết quả đề Reading/Listening so với mục tiêu; AI chấm Writing & Speaking theo mục tiêu.", "+290 từ Cambridge (Starters 69, Movers 104, Flyers 117) tự biên soạn, có emoji và câu ví dụ (data/camx.js).", "+7 bài đọc (B1×2, B2×2, C1×3) và +7 bài nghe (B1×2, B2×2, C1×3) mới (data/genx.js); trang Đọc hiểu / Nghe hiểu có bộ lọc cấp, mặc định theo trình độ hồ sơ."]], ["3.3.0", "09/12/2026", "261209.18", ["Đăng ký hồ sơ khi mở app lần đầu (và khi tạo người học mới): tên, ai sẽ học (bé / học sinh lớn, người đi làm / IELTS), trình độ hoặc làm bài kiểm tra, khu học muốn dùng.", "Mỗi hồ sơ chọn 1 khu hoặc nhiều khu (Trẻ em, Phổ thông & Đi làm, IELTS). Menu, trang chủ, bản đồ học và vòng quay chỉ hiện khu đã chọn; mở khu bị ẩn sẽ có nút \"Thêm khu này\". Đổi trong Hồ sơ → Đổi khu học."]], ["3.2.3", "09/12/2026", "261209.17", ["Thiết kế lại trang Từ vựng theo chủ đề: mỗi nhóm là một khối có tiêu đề, số từ, thanh tiến độ; thẻ chủ đề xếp lưới gọn bên dưới (trước đây bị đẩy ra mép phải)."]], ["3.2.2", "09/12/2026", "261209.16", ["Góc phụ huynh chỉ dành cho hồ sơ trẻ em: chỉ liệt kê các bé, mục thống kê dành cho bé; lối vào chỉ hiện khi có ít nhất một hồ sơ trình độ Bé (có thêm lối vào trong khu Trẻ em).", "Người lớn / học sinh lớn / IELTS: từ hay sai chuyển vào trang Tiến độ."]], ["3.2.1", "09/12/2026", "261209.15", ["Sửa micro trong khung artifact: ưu tiên micro của Claude (Chrome máy tính); khi trình duyệt chặn micro (iPhone, khung nhúng) app tự mở ô nói bằng micro của bàn phím điện thoại / Win+H thay vì báo lỗi."]], ["3.2.0", "09/12/2026", "261209.14", ["Mỗi hồ sơ người học có trình độ riêng (Bé Starters/Movers/Flyers hoặc A1–C1), đặt ở trang \"Hồ sơ & trình độ\" hoặc tự động sau bài kiểm tra trình độ.", "\"Từ mới hôm nay\": số từ mới mỗi ngày chọn theo trình độ (có tuỳ chọn thêm từ chuyên ngành).", "Từ của ngày, Thử thách hôm nay (bản cho bé có câu hỏi hình), vòng quay, nhiệm vụ ngày và danh sách Nói với AI đều theo trình độ của từng người.", "Trang chủ có thanh trình độ với lộ trình gợi ý."]], ["3.1.1", "09/12/2026", "", ["Mục giọng đọc ghi rõ \"Giọng máy đọc: giọng nam / giọng nữ\" (biểu tượng loa thay cho hình người) để không nhầm với giới tính người học."]], ["3.1.0", "09/12/2026", "", ["🎯 Nhiệm vụ hôm nay: 3 nhiệm vụ mỗi ngày (nhiệm vụ thứ 3 đổi theo thứ trong tuần); xong cả 3 là \"ngày hoàn hảo\" +20 XP.", "📅 Lịch học 5 tuần trên trang chủ, viền vàng cho ngày hoàn hảo.", "🧊 Đóng băng chuỗi: cứ 7 ngày liên tiếp được 1 lượt (giữ tối đa 2), tự dùng khi lỡ 1 ngày.", "🎊 Sự kiện theo mùa (Giáng sinh & Năm mới, Tết, Valentine, Ngày Trái Đất, Thiếu nhi, Hè, Back to School, Trung thu, Halloween, 20/11): bộ 12 từ, bài đố, nhiệm vụ riêng và huy hiệu giới hạn theo năm.", "🏅 18 huy hiệu nhiệm vụ đặc biệt (Cú đêm, Chim sớm, Nhà hùng biện, Mọt sách nhí, Đa năng…) và 8 cấp bậc theo số huy hiệu (Seedling → Master)."]], ["3.0.1", "09/12/2026", "", ["Logo mới theo phong cách 2026: bong bóng trò chuyện dạng kính mờ chữ \"LE\" trên nền chuyển màu xanh ngọc → xanh dương → chàm, điểm sao vàng; bỏ màu hồng. Thay icon, favicon, icon cài đặt và thumbnail."]], ["3.0.0", "09/12/2026", "", ["Đổi tên app thành **Lingo Engo**: logo bong bóng trò chuyện, icon, favicon, thumbnail chia sẻ mới. Tiến độ học giữ nguyên.", "🧭 Kiểm tra trình độ (người lớn A1–C1, trẻ em Starters–Flyers) và lộ trình gợi ý 5 bước.", "👨‍👩‍👧 Bảng theo dõi cho phụ huynh: phút học 14 ngày, ngày học, XP, phần đã học, từ hay sai + luyện lại.", "🤖 Luyện nói với AI: 11 tình huống (quán cà phê, phỏng vấn, công trường, IELTS Part 1, trẻ em…), sửa câu từng lượt, chấm điểm cuối buổi.", "📖 4 truyện tranh tương tác và 🎵 6 bài hát/chant tự soạn cho bé, chữ chạy theo lời.", "⏰ Nhắc học hằng ngày (thông báo khi mở app, tải lời nhắc vào lịch .ics) và mục tiêu tuần.", "🏆 Thi đua: gia đình trên cùng máy và nhóm bạn / lớp học bằng cách gửi mã điểm cho nhau.", "🔍 Tra cứu thêm 828 mục: Speaking 2026, Cambridge, Reading/Listening/Writing mới, truyện và bài hát."]], ["2.3.0", "09/12/2026", "", ["Trang chủ: ⚡ Thử thách hôm nay (8 câu, +30 XP mỗi ngày), 📅 Từ của ngày, 🎡 Vòng quay học tập, khối \"Đi nhanh tới\" mở thẳng mọi hạng mục.", "🗺 Bản đồ học: tất cả hạng mục của 3 khu trên một trang. Thanh chuyển khu ở đầu mỗi khu, thẻ hạng mục có biểu tượng lớn.", "Trẻ em: 🎪 Khu vui chơi của bé với Đếm số, Bong bóng chữ cái, Bé nghe lệnh, Tô màu theo nhiệm vụ (3 tranh), Sổ 16 sticker."]], ["2.2.1", "09/12/2026", "", ["Logo mới: quả trứng \"En\" (bong bóng lời nói) nằm trong tổ 3 dải màu = 3 khu học. Biểu tượng app, favicon, icon PWA (có bản maskable) và ảnh thumbnail chia sẻ 1200×630 (og:image)."]], ["2.2.0", "09/12/2026", "", ["**Giọng đọc tự nhiên Nữ và Nam**: trong claude.ai dùng giọng tự nhiên của Claude (chọn giọng cho Nữ / Nam trong Cài đặt); ở nơi khác tự ưu tiên giọng Natural / Premium / Google của máy, có thể chọn riêng giọng Nữ và Nam. Nút 👩 / 👨 trên thanh trên cùng để đổi nhanh. Hội thoại và bài nghe đọc bằng cả 2 giọng."]], ["2.1.0", "09/12/2026", "", ["**Giữ tiến độ khi lên phiên bản mới**: dữ liệu học không bao giờ bị xoá khi cập nhật; trước mỗi lần lên bản mới app tự cất 1 bản sao (khôi phục được ở Cài đặt).", "**Lưu theo tài khoản Claude**: khi mở trong claude.ai và đã đăng nhập, tiến độ của từng người được lưu vào vùng riêng của họ (db `data/users/<id>/`), mở máy khác học tiếp được.", "**Mặc định 1 người học**: mỗi người mở link trên máy mình đã có tiến độ riêng; chỉ bật \"Nhiều người dùng chung máy\" trong Cài đặt khi cả nhà dùng chung 1 máy."]], ["2.0.0", "09/12/2026", "", ["**Khu IELTS sắp xếp lại theo 2026**: trang \"IELTS 2026: thay đổi & chủ đề mới\" (thi trên máy từ 2026, One Skill Retake, 7 nhóm chủ đề hay gặp, lộ trình 8 tuần).", "**Speaking 2026**: 46 chủ đề Part 1, 66 đề Part 2 gom thành 10 nhóm ghép đề (mỗi nhóm 1 bài mẫu viết mới, từ vựng, mẹo đổi chi tiết), câu hỏi Part 3, luyện nói qua micro và AI nhận xét. Danh sách đề lấy từ tài liệu tác giả cung cấp.", "**Thêm bài luyện nhiều chủ đề**: 2 bộ Reading mới (AI đọc phim y khoa, tuần làm 4 ngày, vi nhựa, nông trại thẳng đứng, ngôn ngữ biến mất, rác vũ trụ), 2 đề Listening mới (40 câu mỗi đề), 4 đề Writing Task 1 và 6 đề Writing Task 2 chủ đề mới có bài mẫu.", "**Khu Trẻ em**: lộ trình Cambridge Starters → Movers → Flyers (Pre A1 → A2): từ vựng theo cấp, cấu trúc câu, đề luyện Nghe – Đọc Viết – Nói tự soạn."]]];
A.route('info', async view => {
  await A.need('core');
  const c = D.core.cnt;
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Thông tin' });
  const ib = (t, body, open) => `<details class="ib"${open ? ' open' : ''}><summary>${t}</summary><div>${body}</div></details>`;
  b.innerHTML = `<div class="icard"><img src="icons/le4-192.png" alt="Logo Lingo Engo" width="64" height="64"><div><b>Lingo Engo · Tự học tiếng Anh</b><div class="small">Phiên bản ${esc(A.ver)} (bản dựng ${esc(A.build)})</div><div class="small mute">Nội dung từ sổ Excel V${esc(D.core.version)} · © 2026 Duc Nguyen. All rights reserved.</div></div></div>
    ${ib('Có gì mới', CHANGES.slice(0, 3).map(([v, d, bd, L], k) => `<p class="small" style="margin:${k ? 10 : 0}px 0 2px"><b>${esc(v)}</b> · ${esc(d)}${bd ? ' · bản dựng ' + esc(bd) : ''}</p><ul class="small">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join(''), true)}
    ${ib('Nội dung', `<p>${c.words.toLocaleString('vi')} từ vựng · ${c.phr} câu hay dùng · ${c.dlg} hội thoại · ${c.gram} chủ điểm ngữ pháp · ${c.kids + c.jr} thẻ trẻ em · ${c.sgk} Unit SGK · ${c.ir} bộ IELTS Reading (${c.ir * 40} câu), ${c.il} đề Listening (${c.il * 40} câu), ${c.w1 + c.w2} đề Writing, Speaking 2026 (${c.p1} chủ đề Part 1, 10 nhóm Part 2) · ${c.colo} collocation – idiom · lộ trình Cambridge Starters – Movers – Flyers.</p><p>Bài tập SGK, IELTS và Cambridge được biên soạn mới theo chương trình và dạng đề, không sao chép sách giáo khoa hay đề thi có bản quyền. Danh sách đề Speaking 2026 lấy từ tài liệu tác giả cung cấp; bài mẫu viết mới. Hình minh hoạ tự vẽ.</p>`)}
    ${ib('Lưu & khôi phục tiến độ', `<p>Tiến độ lưu trong trình duyệt của máy bạn và giữ nguyên khi app lên phiên bản mới (trước mỗi lần cập nhật app tự cất 1 bản sao). Khi mở trong claude.ai và đã đăng nhập, tiến độ còn được lưu vào vùng riêng trong tài khoản Claude để học tiếp trên máy khác.</p><p>Muốn chuyển tay sang máy khác: <a href="#caidat">Cài đặt</a> → Chép dữ liệu / Tải file sao lưu → Nhập dữ liệu ở máy kia.</p>`)}
    ${ib('Cài app lên máy', `<p>Thêm Lingo Engo ra màn hình chính điện thoại hoặc cài thành app riêng trên máy tính. Sau lần mở đầu tiên, app dùng được cả khi không có mạng (trừ AI chấm bài và liên kết học online).</p><p><a href="#caiapp">📲 Xem cách cài cho máy của bạn</a></p>`)}
    ${ib('Quyền riêng tư', `<p>Không cần tạo tài khoản riêng. Tiến độ của bạn chỉ bạn xem được, kể cả tác giả cũng không xem được. Micro chỉ bật khi bạn bấm nút nói. AI chấm bài chỉ gửi bài viết khi bạn bấm Chấm. Trên website, AI miễn phí do Google Gemini (qua Firebase) cung cấp: chỉ nội dung bạn gửi cho AI (bài viết, câu nói) được chuyển tới Google, không kèm tiến độ; ở gói miễn phí Google có thể dùng nội dung này để cải thiện sản phẩm, vì vậy đừng nhập thông tin cá nhân.</p>`)}
    ${ib('Bản quyền', `<p>© 2026 <b>Duc Nguyen</b>. All rights reserved.</p><p>Tên gọi Lingo Engo, nội dung bài học, bài tập, hình minh hoạ và mã nguồn của ứng dụng thuộc quyền của tác giả. Người học được dùng miễn phí cho việc học cá nhân. Không sao chép, chỉnh sửa, bán lại hoặc phát hành lại toàn bộ hay một phần khi chưa được tác giả đồng ý bằng văn bản.</p><p class="mute">Phông chữ Be Vietnam Pro dùng theo giấy phép SIL Open Font License.</p><p class="mute">Cấp độ CEFR của từ vựng (dùng cho bài kiểm tra trình độ và từ học theo trình độ) dựa trên The CEFR-J Wordlist Version 1.5, biên soạn bởi Yukio Tono, Đại học Ngoại ngữ Tokyo (bản quyền Tono Laboratory, TUFS; lấy qua Open Language Profiles), và Octanove Vocabulary Profile C1/C2 1.0 của Octanove Labs theo giấy phép <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Phần dữ liệu cấp độ dẫn xuất từ danh sách này (tệp data/cefr.js) cũng chia sẻ theo CC BY-SA 4.0. Nhiều từ không có trong hai danh sách trên được ứng dụng tự ước lượng cấp độ.</p>`)}`;
});

})();
