/* Tương tác 2.3.0: thử thách hôm nay, từ của ngày, vòng quay học tập, bản đồ học · Khu vui chơi trẻ em: đếm số, bong bóng chữ cái, bé nghe lệnh, tô màu, sổ sticker. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;

/* số ngẫu nhiên cố định theo ngày: cả ngày ra cùng một bộ câu */
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const sShuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wordsUpTo = maxLv => { const out = []; (D.vocab.levels || []).slice(0, maxLv).forEach((L, li) => L.t.forEach(t => t.w.forEach(w => { if (w[0] && w[3] && !/\s{2,}/.test(w[0])) out.push({ w: w[0], ipa: w[1], pos: w[2], vn: w[3], ex: w[6], exvn: w[7], lv: li, topic: t.vn }); }))); return out; };
const confetti = el => { const c = document.createElement('div'); c.className = 'confetti'; c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .4}s;background:${['#facc15', '#ec4899', '#3b82f6', '#22c55e', '#f97316'][i % 5]}"></i>`).join(''); el.appendChild(c); setTimeout(() => c.remove(), 2200); };
A.confetti = confetti;
const once = key => { const P = A.P(); if (P.done[key]) return false; P.done[key] = 1; A.save(); return true; };
const progTop = (i, n) => `<div class="prog-top" style="max-width:560px;margin:0 auto 12px"><span>${i + 1}/${n}</span>${A.bar(i, n)}</div>`;

/* ---------- từ của ngày ---------- */
A.wordOfDay = async () => { await A.need('vocab'); const pool = wordsUpTo(5).filter(x => x.lv >= 1 && x.ex); return pool[(A.dayNum() * 7919) % pool.length]; };

/* ---------- thử thách hôm nay ---------- */
A.route('daily', async view => {
  await A.need('core');
  const lv = A.levelNeed ? await A.levelNeed() : (await A.need('vocab'), null);
  const lw = lv && A.levelWords ? A.levelWords(lv) : [], cur = lw.filter(x => x.cur);
  const seed = A.dayNum() + 17 + (lv ? [...String(A.prof().id)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 1e6, 7) : 0);
  const day = A.dayKey(), r = rng(seed), pool = lw.length >= 12 ? lw : wordsUpTo(4), base = cur.length >= 8 ? cur : pool, qs = sShuffle(base, r).slice(0, 8);
  const kinds = lv && lv.kid ? ['pic', 'listen', 'pic', 'mean', 'listen', 'pic', 'listen', 'mean'] : ['mean', 'mean', 'listen', 'rev', 'mean', 'listen', 'rev', 'mean'];
  const done = !!A.P().done['daily:' + day];
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '⚡ Thử thách hôm nay', sub: `${lv ? `Theo trình độ ${lv.emo} ${lv.label}. ` : ''}${lv && lv.kid ? '8 câu: nhìn hình chọn từ, nghe chọn từ, hiểu nghĩa.' : '8 câu trộn: hiểu nghĩa, nghe chọn từ, dịch ngược.'} Mỗi ngày một bộ mới, làm xong lần đầu được +30 XP thưởng.${done ? ' Hôm nay bạn đã hoàn thành, có thể làm lại để luyện.' : ''}` });
  let i = 0, ok = 0;
  const draw = () => {
    if (i >= qs.length) {
      const first = once('daily:' + day); if (first) A.addXP(30 + ok * 2); A.count('daily');
      b.innerHTML = `<div class="result"><div class="stars">${'★'.repeat(ok >= 7 ? 3 : ok >= 5 ? 2 : ok ? 1 : 0)}${'☆'.repeat(3 - (ok >= 7 ? 3 : ok >= 5 ? 2 : ok ? 1 : 0))}</div><div class="big">${ok}/8</div><p>${first ? `Xong thử thách hôm nay: +${30 + ok * 2} XP!` : 'Đã luyện lại xong.'} Ngày mai có bộ câu mới.</p><div class="row" style="justify-content:center"><a class="btn" href="#home">Về trang chủ</a><button class="btn ghost" id="again">Làm lại</button></div></div>`;
      if (ok >= 5) confetti(b);
      $('#again', b).onclick = () => { i = 0; ok = 0; draw(); }; return;
    }
    const c = qs[i], k = kinds[i] === 'pic' && !c.emo ? 'listen' : kinds[i], opts = sShuffle([c, ...sShuffle(pool.filter(x => x.w !== c.w && x.vn !== c.vn), r).slice(0, 3)], r);
    const q = k === 'mean' ? `<div class="dq"><span class="chip">Nghĩa của từ</span><h2>${esc(c.w)} ${A.spk(c.w)}</h2><p class="mute">${esc(c.ipa || '')} · ${esc(c.pos || '')}</p></div>`
      : k === 'listen' ? `<div class="dq"><span class="chip">Nghe và chọn từ</span><div style="margin:12px 0"><button class="btn" data-say="${esc(c.w)}" style="min-height:58px;font-size:18px">${A.ic('speaker')} Nghe</button></div></div>`
      : k === 'pic' ? `<div class="dq"><span class="chip">Hình này là từ nào?</span><div style="font-size:72px;line-height:1.1;margin:8px 0">${esc(c.emo || '❓')}</div></div>`
      : `<div class="dq"><span class="chip">Từ tiếng Anh nào nghĩa là</span><h2>${esc(c.vn)}</h2></div>`;
    b.innerHTML = `${progTop(i, 8)}${q}<div class="dopts">${opts.map(o => `<button class="opt" data-w="${esc(o.w)}">${esc(k === 'mean' ? o.vn : o.w)}</button>`).join('')}</div>`;
    if (k === 'listen') setTimeout(() => A.say(c.w), 250);
    $('.dopts', b).onclick = e => {
      const x = e.target.closest('button'); if (!x || b._lk) return; b._lk = true;
      const right = x.dataset.w === c.w; x.classList.add(right ? 'ok' : 'bad'); if (right) ok++; else A.miss && A.miss(c.w, c.vn, 'daily');
      $$('.dopts button', b).forEach(y => { if (y.dataset.w === c.w) y.classList.add('ok'); });
      if (k !== 'listen') A.say(c.w);
      setTimeout(() => { b._lk = false; i++; draw(); }, right ? 900 : 1700);
    };
  };
  draw();
});

/* ---------- vòng quay học tập ---------- */
const WHEEL0 = [['#daily', '⚡ Thử thách', '#f59e0b'], ['#review', '🔁 Ôn tập', '#2563eb'], ['#games', '⏱ Đua 60 giây', '#db2777'], ['#kplay', '🎪 Bé vui chơi', '#ec4899'], ['#phr', '⭐ Câu hay dùng', '#0ea5e9'], ['#dlg', '💬 Hội thoại', '#7c3aed'], ['#sp26', '🎤 Speaking', '#be123c'], ['#gram', '📐 Ngữ pháp', '#16a34a'], ['#aitalk', '🤖 Nói với AI', '#0f766e'], ['#kstory', '📖 Truyện bé', '#9333ea']];
A.spinWheel = () => {
  const WHEEL = A.wheelItems ? A.wheelItems() : WHEEL0, n = WHEEL.length, seg = 360 / n;
  const grad = WHEEL.map((w, i) => `${w[2]} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
  A.modal(`<h2 style="text-align:center">🎡 Vòng quay học tập</h2><p class="mute" style="text-align:center;margin-top:0">Không biết học gì? Quay để app chọn giúp bạn.</p>
    <div class="wheel-wrap"><div class="wheel-pin"></div><div class="wheel" id="wh" style="background:conic-gradient(${grad})">${WHEEL.map((w, i) => `<span style="transform:rotate(${i * seg + seg / 2 - 90}deg)">${esc(w[1].replace(/^\S+\s/, ''))}</span>`).join('')}<i class="hub">🎡</i></div></div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="spin">Quay!</button><a class="btn soft" id="goSpin" hidden>Đi tới</a><button class="btn ghost" data-close>Đóng</button></div>`, box => {
    let rot = 0;
    $('#spin', box).onclick = () => {
      const k = Math.floor(Math.random() * n); rot += 360 * 5 + (360 - (k * seg + seg / 2)) - (rot % 360);
      const wh = $('#wh', box); wh.style.transform = `rotate(${rot}deg)`; $('#spin', box).disabled = true;
      setTimeout(() => { const g = $('#goSpin', box); g.hidden = false; g.href = WHEEL[k][0]; g.textContent = 'Đi tới: ' + WHEEL[k][1]; $('#spin', box).disabled = false; $('#spin', box).textContent = 'Quay lại'; g.onclick = () => { $('#modal').hidden = true; }; }, 3100);
    };
  });
};

/* ---------- bản đồ học ---------- */
const MAP = [
  ['kids', '🧸 Trẻ em', [['cam', '🏆 Cambridge Starters · Movers · Flyers'], ['be', '🍼 Bé 1–6 tuổi'], ['jr', '🎒 Thiếu nhi 7–10'], ['sgk', '🏫 SGK lớp 1–5'], ['kplay', '🎪 Khu vui chơi của bé'], ['kstory', '📖 Truyện tranh tương tác'], ['ksong', '🎵 Bài hát & chant'], ['kgame', '🎈 Trò chơi cho bé'], ['dlg-0', '💬 Hội thoại thiếu nhi'], ['online-0', '🌐 Bài hát, truyện online']]],
  ['gen', '🎓 Phổ thông & Đi làm', [['vocab', '📘 Từ vựng theo chủ đề'], ['phr', '⭐ Câu hay dùng'], ['dlg', '💬 Hội thoại'], ['gram', '📐 Ngữ pháp'], ['moet', '🏫 Ngữ pháp SGK 3–12'], ['exam', '📚 Bài tập theo lớp'], ['read', '📖 Đọc hiểu'], ['cloze', '🔤 Điền từ'], ['stress', '🗣 Phát âm'], ['lis', '🎧 Nghe hiểu'], ['games', '🎮 Trò chơi từ vựng']]],
  ['ielts', '🎯 IELTS Academic', [['ietrend', '🧭 IELTS 2026'], ['sp26', '🎤 Speaking 2026'], ['ir', '📖 Reading'], ['il', '🎧 Listening'], ['w1', '📊 Writing Task 1'], ['w2', '✍️ Writing Task 2'], ['spk', '🗣 Speaking cơ bản'], ['colo', '🔗 Collocations']]],
  ['', '🧰 Mỗi ngày', [['hoso', '🎚 Trình độ & lộ trình'], ['newwords', '📘 Từ mới hôm nay'], ['placement', '🧭 Kiểm tra trình độ'], ['aitalk', '🤖 Luyện nói với AI'], ['daily', '⚡ Thử thách hôm nay'], ['goals', '⏰ Nhắc học & mục tiêu'], ['rank', '🏆 Thi đua'], ['event', '🎊 Sự kiện theo mùa'], ['badges', '🏅 Huy hiệu & cấp bậc'], ['parent', '👨‍👩‍👧 Phụ huynh'], ['review', '🔁 Ôn tập hôm nay'], ['search', '🔍 Tra cứu'], ['progress', '📈 Tiến độ'], ['caidat', '⚙️ Cài đặt']]]];
A.MAP = MAP;
A.route('map', async view => {
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: '🗺 Bản đồ học', sub: 'Tất cả hạng mục trên một trang. Bấm để đi thẳng tới phần cần học.' });
  b.innerHTML = MAP.map(([z, t, items]) => `<section class="mapz ${z ? 'mz-' + z : 'mz-x'}"><h2>${z ? `<a href="#${z}">${esc(t)}</a>` : esc(t)}</h2><div class="mapl">${items.map(([h, n]) => `<a href="#${h}">${esc(n)}</a>`).join('')}</div></section>`).join('');
});

/* ===================== KHU VUI CHƠI CỦA BÉ ===================== */
const kidItems = () => { const out = []; D.kids.stages.forEach(S => S.blocks.forEach(bk => { if (bk.kind === 'G') bk.items.forEach(x => out.push({ w: x.word, vn: x.vn, emo: x.emo, img: D.kids.img['k1:' + x.word], blk: bk.en })); })); return out; };
const blockOf = en => { let r = null; D.kids.stages.forEach(S => S.blocks.forEach(bk => { if (bk.en === en) r = bk; })); return r; };
const kcrumb = [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['kplay', 'Khu vui chơi']];
function kfinish(el, ok, n, again, key) {
  A.count('kplay'); A.count(key); A.addXP(Math.max(5, ok * 2));
  const st = ok / n >= .9 ? 3 : ok / n >= .6 ? 2 : ok ? 1 : 0;
  el.innerHTML = `<div class="result"><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div><div class="big">${ok}/${n}</div><p>${st === 3 ? 'Giỏi quá! Bé được thêm sticker mới chưa nhỉ?' : 'Cố lên, chơi lại nhé!'}</p><div class="row" style="justify-content:center"><button class="btn" data-again>Chơi lại</button><a class="btn ghost" href="#ksticker">Xem sổ sticker</a><a class="btn ghost" href="#kplay">Trò khác</a></div></div>`;
  if (st >= 2) { confetti(el); A.say(st === 3 ? 'Excellent! Well done!' : 'Good job!'); }
  $('[data-again]', el).onclick = again;
}

A.route('kplay', async view => {
  await A.needKids(); const P = A.P(), c = k => P.cnt[k] || 0;
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: '🎪 Khu vui chơi của bé', sub: 'Học mà chơi: bé nghe, chạm, đếm, tô màu và sưu tầm sticker. Bố mẹ bật loa và chơi cùng con nhé.' });
  const T = [['kcount', '🔢', 'Đếm số', 'Đếm đồ vật, chọn số đúng: one, two, three…', c('kcount'), '#f59e0b'],
    ['kbubble', '🫧', 'Bong bóng chữ cái', 'Nghe chữ cái, chạm đúng bong bóng A–Z', c('kbubble'), '#0ea5e9'],
    ['ksimon', '🙋', 'Bé nghe lệnh', 'Touch your nose! Nghe và chạm đúng bộ phận cơ thể', c('ksimon'), '#22c55e'],
    ['kcolor', '🎨', 'Tô màu cùng bé', 'Chọn màu (nghe tên màu tiếng Anh) và tô tranh theo yêu cầu', c('kcolor'), '#ec4899'],
    ['kstory', '📖', 'Truyện tranh tương tác', 'Chạm vào chữ để nghe, đọc cùng bé, đố vui cuối truyện', c('kstory'), '#8b5cf6'],
    ['ksong', '🎵', 'Bài hát & chant', 'Chữ chạy theo lời, hát và vỗ tay theo nhịp', c('ksong'), '#f59e0b'],
    ['kgame', '🎈', 'Nghe chọn hình · Lật thẻ · Xếp chữ', 'Ba trò chơi từ vựng có hình', c('game'), '#8b5cf6'],
    ['ksticker', '🌟', 'Sổ sticker', 'Chơi và học để mở khoá 16 sticker', A.stickers().filter(s => s.got).length + '/16', '#f43f5e']];
  b.innerHTML = `<div class="playgrid">${T.map(([h, e, t, d, n, col]) => `<a class="pcard" href="#${h}" style="--pc:${col}"><span class="pe">${e}</span><b>${esc(t)}</b><small>${esc(d)}</small><i>${typeof n === 'number' ? (n ? `Đã chơi ${n} lần` : 'Chơi thử') : esc(n)}</i></a>`).join('')}</div>`;
});

/* đếm số */
A.route('kcount', async view => {
  await A.needKids();
  const nums = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const things = kidItems().filter(x => x.emo && [...x.emo].length <= 2 && !/\s/.test(x.w) && ['Animals', 'Food', 'Toys & things', 'Fruit', 'Transport'].includes(x.blk));
  const pool = things.length > 6 ? things : kidItems().filter(x => x.emo);
  const b = A.page(view, { crumbs: kcrumb, title: '🔢 Đếm số', sub: 'Bé đếm hình rồi chạm vào số đúng. Máy sẽ đọc số bằng tiếng Anh.' });
  const N = 8; let i = 0, ok = 0;
  const qs = Array.from({ length: N }, (_, k) => ({ n: 1 + Math.floor(Math.random() * (k < 4 ? 5 : 10)), x: A.pick(pool, 1)[0] }));
  const draw = () => {
    if (i >= N) return kfinish(b, ok, N, () => A.render(), 'kcount');
    const q = qs[i], opts = A.shuffle([q.n, ...A.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(v => v !== q.n), 3)]);
    b.innerHTML = `${progTop(i, N)}<div class="kq"><button class="btn soft" data-say="How many ${esc(q.x.w)}?">${A.ic('speaker')} How many?</button><div class="countbox">${Array.from({ length: q.n }, (_, k) => `<span style="animation-delay:${k * .06}s">${esc(q.x.emo)}</span>`).join('')}</div><p class="mute">${esc(q.x.vn)} · ${esc(q.x.w)}</p></div><div class="numpick">${opts.map(v => `<button data-v="${v}"><b>${v}</b><small>${nums[v - 1]}</small></button>`).join('')}</div>`;
    setTimeout(() => A.say('How many?'), 200);
    $('.numpick', b).onclick = e => { const x = e.target.closest('button'); if (!x || b._lk) return; b._lk = true; const r = +x.dataset.v === q.n; x.classList.add(r ? 'ok' : 'bad'); if (r) ok++; else $(`.numpick [data-v="${q.n}"]`, b).classList.add('ok');
      A.say(`${nums[q.n - 1]}!`); setTimeout(() => { b._lk = false; i++; draw(); }, r ? 1000 : 1800); };
  };
  draw();
});

/* bong bóng chữ cái */
A.route('kbubble', async view => {
  await A.needKids();
  let abc = []; D.kids.stages.forEach(S => S.blocks.forEach(bk => { if (bk.kind === 'ABC') abc = bk.items; }));
  const b = A.page(view, { crumbs: kcrumb, title: '🫧 Bong bóng chữ cái', sub: 'Nghe chữ cái và từ ví dụ, chạm vào bong bóng có chữ đúng trước khi nó bay mất.' });
  const N = 10, qs = A.pick(abc, N); let i = 0, ok = 0;
  const cols = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#a78bfa', '#fb923c'];
  const draw = () => {
    if (i >= N) return kfinish(b, ok, N, () => A.render(), 'kbubble');
    const q = qs[i], opts = A.shuffle([q, ...A.pick(abc.filter(x => x[0] !== q[0]), 4)]);
    const sayIt = `${q[0]}. ${q[0]} is for ${q[2]}.`;
    b.innerHTML = `${progTop(i, N)}<div class="kq"><button class="btn soft" data-say="${esc(sayIt)}">${A.ic('speaker')} Nghe lại</button><p class="mute" style="margin:6px 0 0">${esc(q[4])} ${esc(q[2])} · ${esc(q[3])}</p></div><div class="sky">${opts.map((o, k) => `<button class="bub2" data-l="${esc(o[0])}" style="--bc:${cols[k % cols.length]};left:calc(${2 + k * 19.5}%);animation-duration:${7 + Math.random() * 3}s;animation-delay:${k * .25}s">${esc(o[0])}${esc(o[0].toLowerCase())}</button>`).join('')}</div>`;
    setTimeout(() => A.say(sayIt), 200);
    let gone = setTimeout(() => { if (!b._lk) { i++; draw(); } }, 11000);
    $('.sky', b).onclick = e => { const x = e.target.closest('button'); if (!x || b._lk) return; b._lk = true; clearTimeout(gone); const r = x.dataset.l === q[0];
      x.classList.add(r ? 'pop' : 'bad'); if (r) ok++; A.say(r ? `${q[0]}! Yes!` : q[0]); setTimeout(() => { b._lk = false; i++; draw(); }, r ? 900 : 1500); };
  };
  draw();
});

/* bé nghe lệnh */
A.route('ksimon', async view => {
  await A.needKids();
  const body = (blockOf('My body') || { items: [] }).items.map(x => ({ w: x.word, vn: x.vn, emo: x.emo, img: D.kids.img['k1:' + x.word] })).filter(x => x.emo);
  const verbs = [['Touch your', 'Chạm vào'], ['Point to your', 'Chỉ vào'], ['Show me your', 'Cho cô xem']];
  const b = A.page(view, { crumbs: kcrumb, title: '🙋 Bé nghe lệnh', sub: 'Máy ra lệnh bằng tiếng Anh, bé làm theo trên người mình rồi chạm vào hình đúng.' });
  const N = 8, qs = A.pick(body, Math.min(N, body.length)); let i = 0, ok = 0;
  if (!qs.length) { b.innerHTML = '<div class="empty">Chưa có dữ liệu bộ phận cơ thể.</div>'; return; }
  const draw = () => {
    if (i >= qs.length) return kfinish(b, ok, qs.length, () => A.render(), 'ksimon');
    const q = qs[i], v = verbs[i % verbs.length], cmd = `${v[0]} ${q.w}!`, opts = A.shuffle([q, ...A.pick(body.filter(x => x.w !== q.w), 3)]);
    b.innerHTML = `${progTop(i, qs.length)}<div class="kq"><div class="simon">🧑‍🏫 <b>${esc(cmd)}</b></div><p class="mute">${esc(v[1])} ${esc(q.vn)} của con</p><button class="btn soft" data-say="${esc(cmd)}">${A.ic('speaker')} Nghe lại</button></div><div class="choose" style="margin-top:14px">${opts.map(o => `<button data-w="${esc(o.w)}">${o.img ? `<img src="${A.src(o.img)}" alt="">` : `<div class="emo">${esc(o.emo)}</div>`}<span>${esc(o.w)}</span></button>`).join('')}</div>`;
    setTimeout(() => A.say(cmd), 200);
    $('.choose', b).onclick = e => { const x = e.target.closest('button'); if (!x || b._lk) return; b._lk = true; const r = x.dataset.w === q.w; x.classList.add(r ? 'ok' : 'bad'); if (r) ok++; else { $(`.choose [data-w="${CSS.escape(q.w)}"]`, b).classList.add('ok'); A.miss && A.miss(q.w, q.vn, 'ksimon'); }
      A.say(r ? `Yes! ${q.w}.` : q.w); setTimeout(() => { b._lk = false; i++; draw(); }, r ? 1000 : 1800); };
  };
  draw();
});

/* tô màu */
const PVN = {"the sky": "bầu trời", "the sun": "mặt trời", "the grass": "bãi cỏ", "the wall": "bức tường", "the roof": "mái nhà", "the door": "cánh cửa", "the window": "cửa sổ", "the tree trunk": "thân cây", "the leaves": "tán lá", "the sea": "biển", "the sand": "bãi cát", "the fish": "chú cá", "the tail": "đuôi cá", "the eye": "mắt cá", "the seaweed": "rong biển", "the bubble": "bong bóng", "the starfish": "sao biển", "the background": "nền tranh", "the first balloon": "bóng bay đầu tiên", "the middle balloon": "bóng bay ở giữa", "the last balloon": "bóng bay cuối cùng", "the gift": "hộp quà"};
const PAL = [['red', 'đỏ', '#ef4444'], ['orange', 'cam', '#f97316'], ['yellow', 'vàng', '#facc15'], ['green', 'xanh lá', '#22c55e'], ['blue', 'xanh dương', '#3b82f6'], ['purple', 'tím', '#a855f7'], ['pink', 'hồng', '#f472b6'], ['brown', 'nâu', '#92400e'], ['black', 'đen', '#1f2937'], ['white', 'trắng', '#ffffff']];
const SCENES = [
  { t: 'Ngôi nhà', en: 'house', svg: `<rect data-p="sky" data-n="the sky" x="0" y="0" width="300" height="200"/><circle data-p="sun" data-n="the sun" cx="250" cy="45" r="26"/><rect data-p="grass" data-n="the grass" x="0" y="200" width="300" height="60"/><rect data-p="wall" data-n="the wall" x="70" y="120" width="120" height="95"/><path data-p="roof" data-n="the roof" d="M55 124L130 62l75 62z"/><rect data-p="door" data-n="the door" x="115" y="160" width="30" height="55" rx="3"/><rect data-p="window" data-n="the window" x="80" y="140" width="26" height="24"/><rect data-p="trunk" data-n="the tree trunk" x="234" y="150" width="14" height="60"/><circle data-p="leaves" data-n="the leaves" cx="241" cy="135" r="30"/>`,
    mis: [['sun', 2], ['sky', 4], ['grass', 3], ['roof', 0], ['door', 7], ['leaves', 3]] },
  { t: 'Chú cá', en: 'fish', svg: `<rect data-p="sea" data-n="the sea" x="0" y="0" width="300" height="260"/><path data-p="sand" data-n="the sand" d="M0 225q75-20 150 0t150 0v35H0z"/><path data-p="body" data-n="the fish" d="M70 120q70-70 150 0q-80 70-150 0z"/><path data-p="tail" data-n="the tail" d="M220 120l45-35v70z"/><circle data-p="eye" data-n="the eye" cx="100" cy="112" r="9"/><path data-p="weed" data-n="the seaweed" d="M40 225q-14-30 0-55t0-50q22 25 6 50t6 55z"/><circle data-p="bubble" data-n="the bubble" cx="60" cy="60" r="12"/><circle data-p="star" data-n="the starfish" cx="240" cy="225" r="12"/>`,
    mis: [['body', 1], ['tail', 2], ['sea', 4], ['sand', 2], ['weed', 3], ['star', 6]] },
  { t: 'Bóng bay', en: 'balloons', svg: `<rect data-p="bg" data-n="the background" x="0" y="0" width="300" height="260"/><path d="M80 130q-5 60 70 110M150 120v120M220 130q5 60-70 110" stroke="#64748b" stroke-width="2" fill="none"/><ellipse data-p="b1" data-n="the first balloon" cx="80" cy="90" rx="38" ry="46"/><ellipse data-p="b2" data-n="the middle balloon" cx="150" cy="75" rx="38" ry="46"/><ellipse data-p="b3" data-n="the last balloon" cx="220" cy="90" rx="38" ry="46"/><rect data-p="gift" data-n="the gift" x="120" y="205" width="60" height="45" rx="4"/>`,
    mis: [['b1', 0], ['b2', 4], ['b3', 2], ['gift', 5]] }];
A.route('kcolor', async (view, args) => {
  const si = Math.min(SCENES.length - 1, +(args[0] || 0)), S = SCENES[si];
  const b = A.page(view, { crumbs: kcrumb, title: '🎨 Tô màu cùng bé', sub: 'Chọn một màu (máy đọc tên màu) rồi chạm vào tranh để tô. Làm theo nhiệm vụ để nhận sao, hoặc tô tự do.' });
  let cur = 2; const filled = {};
  b.innerHTML = `<div class="row" style="justify-content:center;margin-bottom:10px">${SCENES.map((s, k) => `<a class="chip ${k === si ? '' : 'gray'}" href="#kcolor-${k}">${esc(s.t)}</a>`).join('')}</div>
    <div class="colorwrap"><div><svg class="paint" viewBox="0 0 300 260">${S.svg}</svg></div>
    <div><div class="mission" id="mis"></div><div class="pal">${PAL.map((p, k) => `<button data-c="${k}" style="--pc:${p[2]}" aria-label="${p[0]}"><i></i><small>${p[0]}</small></button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="clr">Xoá tranh</button></div></div></div>`;
  const svg = $('.paint', b); $$('[data-p]', svg).forEach(p => p.setAttribute('fill', '#fff'));
  const paintPal = () => $$('.pal button', b).forEach(x => x.classList.toggle('on', +x.dataset.c === cur));
  let mi = 0;
  const paintMis = () => {
    const m = S.mis[mi];
    if (!m) { $('#mis', b).innerHTML = `<b>🌟 Hoàn thành tranh ${esc(S.t)}!</b><p class="mute">Bé tô tự do hoặc chọn tranh khác nhé.</p>`; return; }
    const part = $(`[data-p="${m[0]}"]`, svg).dataset.n, col = PAL[m[1]];
    const txt = `Colour ${part} ${col[0]}.`;
    $('#mis', b).innerHTML = `<span class="chip">Nhiệm vụ ${mi + 1}/${S.mis.length}</span><p style="font-size:20px;margin:6px 0"><b>${esc(txt)}</b> ${A.spk(txt)}</p><p class="mute" style="margin:0">Tô ${esc(PVN[part] || part)} màu ${esc(col[1])}</p>`;
    A.say(txt);
  };
  paintPal(); paintMis();
  $('.pal', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; cur = +x.dataset.c; paintPal(); A.say(PAL[cur][0]); };
  svg.onclick = e => {
    const p = e.target.closest('[data-p]'); if (!p) return; p.setAttribute('fill', PAL[cur][2]); filled[p.dataset.p] = cur;
    const m = S.mis[mi];
    if (m && p.dataset.p === m[0]) {
      if (cur === m[1]) { mi++; A.addXP(2); A.say('Great!'); if (mi === S.mis.length) { A.count('kplay'); A.count('kcolor'); A.addXP(10); confetti(b); once('kcolor:' + si); } setTimeout(paintMis, 700); }
      else A.say(`Oh no! That is ${PAL[cur][0]}. Try ${PAL[m[1]][0]}.`);
    }
  };
  $('#clr', b).onclick = () => { $$('[data-p]', svg).forEach(p => p.setAttribute('fill', '#fff')); mi = 0; paintMis(); };
});

/* sổ sticker */
A.stickers = () => {
  const P = A.P(), c = k => P.cnt[k] || 0, kn = A.knownCount(P), st = A.streak(), col = Object.keys(P.done).filter(k => k.startsWith('kcolor:')).length;
  return [['🐣', 'Bắt đầu', 'Chơi 1 trò ở khu vui chơi', c('kplay') >= 1], ['🔢', 'Bé biết đếm', 'Chơi Đếm số 2 lần', c('kcount') >= 2], ['🫧', 'Thổi bong bóng', 'Chơi Bong bóng chữ cái 2 lần', c('kbubble') >= 2], ['🙋', 'Tai thính', 'Chơi Bé nghe lệnh 2 lần', c('ksimon') >= 2],
    ['🎨', 'Hoạ sĩ nhí', 'Tô xong 1 tranh theo nhiệm vụ', col >= 1], ['🖼', 'Triển lãm tranh', 'Tô xong cả 3 tranh', col >= 3], ['🎈', 'Thích chơi', 'Chơi trò chơi từ vựng 3 lần', c('game') >= 3], ['🏃', 'Chăm chỉ', 'Chơi 10 lượt ở khu vui chơi', c('kplay') >= 10],
    ['⭐', '10 từ đầu tiên', 'Thuộc 10 từ / thẻ', kn >= 10], ['🌈', '50 từ', 'Thuộc 50 từ / thẻ', kn >= 50], ['🦁', '150 từ', 'Thuộc 150 từ / thẻ', kn >= 150], ['🔥', 'Chuỗi 3 ngày', 'Học 3 ngày liên tiếp', st >= 3],
    ['🚀', 'Chuỗi 7 ngày', 'Học 7 ngày liên tiếp', st >= 7], ['⚡', 'Thử thách', 'Hoàn thành 1 Thử thách hôm nay', c('daily') >= 1], ['🏆', 'Cấp 3', 'Đạt cấp 3', A.level(P.xp).lv >= 3], ['👑', 'Siêu sao', 'Đạt 1.000 XP', P.xp >= 1000]].map(([e, t, how, got]) => ({ e, t, how, got }));
};
A.route('ksticker', async view => {
  const S = A.stickers(), n = S.filter(s => s.got).length;
  const b = A.page(view, { crumbs: kcrumb, title: '🌟 Sổ sticker', sub: `Bé đã sưu tầm ${n}/16 sticker. Chạm vào sticker còn khoá để xem cách mở.` });
  b.innerHTML = `<div class="stk">${S.map((s, k) => `<button class="${s.got ? 'got' : ''}" data-k="${k}"><span>${s.got ? s.e : '🔒'}</span><b>${esc(s.t)}</b></button>`).join('')}</div><p class="mute" id="how" style="text-align:center;min-height:24px"></p>`;
  b.onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; const s = S[+x.dataset.k]; $('#how', b).textContent = (s.got ? '✅ Đã có: ' : '🔒 Cách mở: ') + s.how; if (s.got) { x.classList.remove('wig'); void x.offsetWidth; x.classList.add('wig'); } };
});
})();
