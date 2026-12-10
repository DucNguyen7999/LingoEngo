/* Trò chơi: nghe & chọn hình, lật thẻ tìm cặp, xếp chữ (trẻ em) · đua 60 giây, ghép cặp từ – nghĩa (từ vựng). */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const pic = x => x.img ? `<img src="${A.src(x.img)}" alt="">` : `<div class="emo">${esc(x.emo || '🔤')}</div>`;
function finish(el, score, total, again, back, msg) {
  A.count('game'); A.addXP(Math.max(5, score * 2));
  const pct = total ? score / total : 0, st = pct >= .9 ? 3 : pct >= .6 ? 2 : pct > 0 ? 1 : 0;
  el.innerHTML = `<div class="result"><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div><div class="big">${score}${total ? '/' + total : ''}</div><p>${esc(msg || (st === 3 ? 'Tuyệt vời!' : 'Cố lên, chơi lại nhé!'))}</p><div class="row" style="justify-content:center"><button class="btn" data-again>Chơi lại</button>${back ? `<a class="btn ghost" href="${back}">Quay lại</a>` : ''}</div></div>`;
  $('[data-again]', el).onclick = again;
}

/* ---------- trẻ em ---------- */
A.kidGame = function (view, items, back) {
  items = items.filter(x => x.w && (x.img || x.emo));
  A.modal(`<h2>Chọn trò chơi</h2><div class="grid sm" style="margin-top:10px">
    <button class="card" data-g="pick"><h3>👂 Nghe & chọn hình</h3><span class="en">Máy đọc từ, bé chạm đúng hình</span></button>
    <button class="card" data-g="mem"><h3>🃏 Lật thẻ tìm cặp</h3><span class="en">Tìm hình và chữ giống nhau</span></button>
    <button class="card" data-g="spell"><h3>🔤 Xếp chữ</h3><span class="en">Nhìn hình, xếp chữ cái thành từ</span></button></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-close>Đóng</button></div>`, (box, close) => {
    box.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; close(); const g = b.dataset.g;
      const pb = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: { pick: 'Nghe & chọn hình', mem: 'Lật thẻ tìm cặp', spell: 'Xếp chữ' }[g] });
      ({ pick: gPick, mem: gMem, spell: gSpell })[g](pb, items, back); });
  });
};
function gPick(el, items, back) {
  const N = Math.min(10, items.length), qs = A.shuffle(items).slice(0, N); let i = 0, ok = 0;
  const draw = () => {
    if (i >= N) return finish(el, ok, N, () => gPick(el, items, back), back);
    const c = qs[i], opts = A.shuffle([c, ...A.pick(items.filter(x => x.w !== c.w), 3)]);
    el.innerHTML = `<div class="prog-top" style="max-width:520px;margin:0 auto 10px"><span>${i + 1}/${N}</span>${A.bar(i, N)}</div><div style="text-align:center"><button class="btn" data-say="${esc(c.say || c.w)}" style="min-height:60px;font-size:20px">${A.ic('speaker')} Nghe lại</button></div><div class="choose" style="margin-top:16px">${opts.map(o => `<button data-w="${esc(o.w)}">${pic(o)}</button>`).join('')}</div>`;
    setTimeout(() => A.say(c.say || c.w), 200);
    $('.choose', el).onclick = e => {
      const b = e.target.closest('button'); if (!b || el._lock) return; el._lock = true;
      const r = b.dataset.w === c.w; b.classList.add(r ? 'ok' : 'bad'); if (!r) $(`.choose [data-w="${CSS.escape(c.w)}"]`, el).classList.add('ok');
      if (r) ok++; else A.miss && A.miss(c.w, c.vn, 'game'); A.say(c.w);
      setTimeout(() => { el._lock = false; i++; draw(); }, r ? 900 : 1800);
    };
  };
  draw();
}
function gMem(el, items, back) {
  const n = Math.min(6, items.length), sel = A.pick(items, n);
  const tiles = A.shuffle(sel.flatMap((x, k) => [{ k, t: 'p', x }, { k, t: 'w', x }]));
  let open = [], done = 0, moves = 0;
  el.innerHTML = `<p class="mute" style="text-align:center">Lật 2 thẻ: tìm hình và chữ của cùng một từ. Số lượt: <b id="mv">0</b></p><div class="mem">${tiles.map((t, i) => `<button data-i="${i}" aria-label="Thẻ ${i + 1}">?</button>`).join('')}</div>`;
  $('.mem', el).onclick = e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('up') || b.classList.contains('done') || open.length >= 2) return;
    const t = tiles[+b.dataset.i]; b.classList.add('up'); b.innerHTML = t.t === 'p' ? (t.x.img ? `<img src="${A.src(t.x.img)}" alt="">` : `<span style="font-size:44px">${esc(t.x.emo)}</span>`) : esc(t.x.w);
    if (t.t === 'w') A.say(t.x.say || t.x.w);
    open.push([b, t]);
    if (open.length === 2) {
      moves++; $('#mv', el).textContent = moves;
      const [[b1, t1], [b2, t2]] = open;
      if (t1.k === t2.k && t1.t !== t2.t) { setTimeout(() => { b1.className = b2.className = 'done'; open = []; done++; if (done === n) setTimeout(() => finish(el, n, n, () => gMem(el, items, back), back, `Hoàn thành sau ${moves} lượt!`), 500); }, 400); }
      else setTimeout(() => { [b1, b2].forEach(x => { x.className = ''; x.textContent = '?'; }); open = []; }, 1000);
    }
  };
}
function gSpell(el, items, back) {
  const pool = items.filter(x => /^[a-z]{3,9}$/i.test(x.w)); const N = Math.min(8, pool.length), qs = A.shuffle(pool).slice(0, N); let i = 0, ok = 0;
  if (!N) { el.innerHTML = '<div class="empty">Chủ đề này chưa có từ phù hợp để xếp chữ.</div>'; return; }
  const draw = () => {
    if (i >= N) return finish(el, ok, N, () => gSpell(el, items, back), back);
    const c = qs[i], w = c.w.toLowerCase(); let letters = A.shuffle(w.split('')); if (letters.join('') === w && w.length > 1) letters = letters.reverse(); let got = '';
    el.innerHTML = `<div style="text-align:center"><div class="prog-top" style="max-width:520px;margin:0 auto 10px"><span>${i + 1}/${N}</span>${A.bar(i, N)}</div><div style="width:130px;height:130px;margin:0 auto">${pic(c).replace('<img', '<img style="width:130px;height:130px"').replace('class="emo"', 'class="emo" style="font-size:90px"')}</div><div class="mute">${esc(c.vn || '')}</div>
      <div class="slot" id="sl">${'_ '.repeat(w.length)}</div><div class="letters">${letters.map((l, k) => `<button data-k="${k}">${esc(l)}</button>`).join('')}</div><div class="row" style="justify-content:center">${A.spk(c.w, null, 'Nghe gợi ý')}<button class="btn sm ghost" id="un">Xoá</button></div></div>`;
    const sl = $('#sl', el);
    const paint = () => { sl.textContent = (got + '_'.repeat(w.length - got.length)).split('').join(' '); };
    $('.letters', el).onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; b.disabled = true; got += b.textContent; paint();
      if (got.length === w.length) { const r = got === w; if (r) ok++; else A.miss && A.miss(c.w, c.vn, 'game'); sl.style.color = r ? 'var(--ok)' : 'var(--bad)'; if (!r) sl.textContent = w.split('').join(' '); A.say(c.w); setTimeout(() => { i++; draw(); }, r ? 1000 : 2000); }
    };
    $('#un', el).onclick = () => { got = ''; paint(); $$('.letters button', el).forEach(x => x.disabled = false); };
  };
  draw();
}
A.route('kgame', async view => {
  await A.needKids();
  const items = [];
  D.kids.stages.forEach(S => S.blocks.forEach(b => {
    if (b.kind === 'G') b.items.forEach(x => items.push({ w: x.word, vn: x.vn, img: D.kids.img['k1:' + x.word], emo: x.emo }));
    if (b.kind === 'K') b.items.forEach(x => items.push({ w: x[3], vn: x[4], img: D.kids.img['jr:' + x[3]], emo: x[5] }));
  }));
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: 'Trò chơi cho bé', sub: 'Từ ngẫu nhiên trong các chủ đề trẻ em. Bấm để bắt đầu.' });
  b.innerHTML = `<div class="grid sm"><button class="card" data-g="pick"><h3>👂 Nghe & chọn hình</h3><span class="en">Máy đọc từ, bé chạm đúng hình</span></button><button class="card" data-g="mem"><h3>🃏 Lật thẻ tìm cặp</h3><span class="en">Tìm hình và chữ giống nhau</span></button><button class="card" data-g="spell"><h3>🔤 Xếp chữ</h3><span class="en">Nhìn hình, xếp chữ cái</span></button></div>`;
  b.onclick = e => { const g = e.target.closest('[data-g]'); if (!g) return; b.onclick = null; ({ pick: gPick, mem: gMem, spell: gSpell })[g.dataset.g](b, items, '#kgame'); };
});

/* ---------- trò chơi từ vựng ---------- */
A.route('games', async view => {
  await A.need('vocab'); const L = D.vocab.levels;
  const b = A.page(view, { crumbs: [['home', 'Trang chủ']], title: 'Trò chơi', sub: 'Chọn cấp độ, chủ đề (hoặc để ngẫu nhiên) rồi chọn trò chơi.' });
  b.innerHTML = `<div class="panel row"><label>Cấp độ <select id="gl">${L.map((l, i) => `<option value="${i}">${esc(l.vn)}</option>`).join('')}</select></label><label>Chủ đề <select id="gt"></select></label></div>
    <div class="grid sm"><button class="card" data-g="race"><span class="tab"></span><h3>⏱ Đua 60 giây</h3><span class="en">Chọn nghĩa đúng càng nhiều càng tốt</span></button><button class="card" data-g="match"><span class="tab"></span><h3>🔗 Ghép cặp</h3><span class="en">Nối 6 từ với nghĩa trong thời gian ngắn nhất</span></button><button class="card" data-g="listen"><span class="tab"></span><h3>🎧 Nghe nhanh</h3><span class="en">Nghe và chọn từ đúng, 10 câu</span></button><a class="card" href="#kgame" style="--z:var(--pink)"><span class="tab"></span><h3>🎈 Trò chơi cho bé</h3><span class="en">Nghe chọn hình, lật thẻ, xếp chữ</span></a></div><div id="ga"></div>`;
  const fillT = () => { const li = +$('#gl', b).value; $('#gt', b).innerHTML = `<option value="-1">🎲 Ngẫu nhiên trong cấp</option>` + L[li].t.map((t, i) => `<option value="${i}">${esc(t.vn)}</option>`).join(''); };
  $('#gl', b).onchange = fillT; fillT();
  const words = () => { const li = +$('#gl', b).value, ti = +$('#gt', b).value; const ts = ti < 0 ? L[li].t.map((t, i) => i) : [ti]; return ts.flatMap(t => L[li].t[t].w.map((w, i) => ({ id: `v:${li}.${t}.${i}`, w: w[0], vn: w[3], ipa: w[1] }))); };
  b.querySelector('.grid').onclick = e => {
    const g = e.target.closest('[data-g]'); if (!g) return; const ws = words(); const ga = $('#ga', b);
    if (g.dataset.g === 'race') race(ga, ws); else if (g.dataset.g === 'match') match(ga, ws); else A.wordQuizListen(ga, ws);
    ga.scrollIntoView({ behavior: 'smooth' });
  };
});
function race(el, ws) {
  let left = 60, ok = 0, bad = 0, h = 0;
  const next = () => {
    const c = ws[Math.floor(Math.random() * ws.length)], opts = A.shuffle([c, ...A.pick(ws.filter(x => x.vn !== c.vn), 3)]);
    el.innerHTML = `<div style="max-width:620px;margin:20px auto"><div class="prog-top"><span class="timer" style="font-size:22px">⏱ ${left}s</span>${A.bar(left, 60)}<span>✔ ${ok} · ✘ ${bad}</span></div><div class="big-q">${esc(c.w)}</div><div class="opts">${opts.map(o => `<button class="opt" data-v="${esc(o.vn)}">${esc(o.vn)}</button>`).join('')}</div></div>`;
    $('.opts', el).onclick = e => { const b = e.target.closest('.opt'); if (!b) return; if (b.dataset.v === c.vn) { ok++; } else { bad++; A.toast(`${c.w} = ${c.vn}`); } next(); };
  };
  clearInterval(A._race); A._race = h = setInterval(() => { if (!el.isConnected) return clearInterval(h); left--; const t = $('.timer', el); if (t) t.textContent = `⏱ ${left}s`; if (left <= 0) { clearInterval(h); finish(el, ok, 0, () => race(el, ws), '', `Đúng ${ok} · sai ${bad} trong 60 giây`); } }, 1000);
  next();
}
function match(el, ws) {
  const sel = A.pick(ws, Math.min(6, ws.length)); const L = A.shuffle(sel), R = A.shuffle(sel); let pickL = null, done = 0, miss = 0; const t0 = Date.now();
  el.innerHTML = `<p class="mute" style="text-align:center">Chạm 1 từ bên trái rồi chạm nghĩa đúng bên phải.</p><div class="split" style="max-width:760px;margin:0 auto"><div class="words" id="mL">${L.map(x => `<button class="opt" data-w="${esc(x.w)}">${esc(x.w)}</button>`).join('')}</div><div class="words" id="mR">${R.map(x => `<button class="opt" data-w="${esc(x.w)}">${esc(x.vn)}</button>`).join('')}</div></div>`;
  $('#mL', el).onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; $$('#mL .opt', el).forEach(x => x.style.borderColor = ''); b.style.borderColor = 'var(--z)'; pickL = b; A.say(b.dataset.w); };
  $('#mR', el).onclick = e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled || !pickL) return;
    if (b.dataset.w === pickL.dataset.w) { b.classList.add('ok'); pickL.classList.add('ok'); b.disabled = pickL.disabled = true; pickL = null; done++; if (done === sel.length) { const s = Math.round((Date.now() - t0) / 1000); setTimeout(() => finish(el, sel.length, sel.length, () => match(el, ws), '', `Xong trong ${s} giây · ${miss} lần nhầm`), 400); } }
    else { miss++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); }
  };
}
A.wordQuizListen = function (el, ws) {
  const N = Math.min(10, ws.length), qs = A.shuffle(ws).slice(0, N); let i = 0, ok = 0;
  const draw = () => {
    if (i >= N) return finish(el, ok, N, () => A.wordQuizListen(el, ws), '');
    const c = qs[i], opts = A.shuffle([c, ...A.pick(ws.filter(x => x.w !== c.w), 3)]);
    el.innerHTML = `<div style="max-width:620px;margin:20px auto;text-align:center"><div class="prog-top"><span>${i + 1}/${N}</span>${A.bar(i, N)}</div><button class="btn" data-say="${esc(c.w)}" style="min-height:60px;font-size:20px">${A.ic('speaker')} Nghe lại</button><div class="opts" style="margin-top:14px">${opts.map(o => `<button class="opt" data-v="${esc(o.w)}">${esc(o.w)}</button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
    setTimeout(() => A.say(c.w), 200);
    $('.opts', el).onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; $$('.opt', el).forEach(x => { x.disabled = true; if (x.dataset.v === c.w) x.classList.add('ok'); }); const r = b.dataset.v === c.w; if (!r) b.classList.add('bad'); else ok++; $('#fb', el).innerHTML = `<b>${esc(c.w)}</b> ${esc(c.ipa || '')} — ${esc(c.vn)}`; setTimeout(() => { i++; draw(); }, r ? 900 : 1800); };
  };
  draw();
};
})();
