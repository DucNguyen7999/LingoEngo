/* 4.0.0 · Khu Trẻ em đợt 3: 🖨 Phiếu bài tập A4 (#kprint), 🌙 Giờ đi ngủ (#kbed + nhắc giờ ngủ), 🧩 Câu đố hình (#kpuzzle:
   tìm đồ vật, xếp thứ tự 3 hình, ghép hình). Nội dung tự soạn. */
(() => {
const A = window.App, { esc, $, $$ } = A;
const KC = [['home', 'Trang chủ'], ['kids', 'Trẻ em']];
const lvIdx = () => { const L = A.myLevel(); return L && L.kid ? L.idx : 0; };
const poolE = async () => { await A.needKids(); return A.kidPool(lvIdx()).filter(x => x.emo && /^\p{Extended_Pictographic}/u.test(x.emo) && x.w.length <= 12 && !/\s/.test(x.w)); };
const one = s => [...s][0] && (s.match(/^\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*/u) || [s])[0];

/* ---------- 🖨 phiếu bài tập A4 ---------- */
const KINDS = [['trace', '✍️ Tô chữ', 'Tô chữ hoa – thường theo nét chấm, kèm hình'], ['match', '🔗 Nối từ với hình', '8 từ nối với 8 hình'],
  ['missing', '🔤 Điền chữ còn thiếu', 'Điền 1–2 chữ cái vào chỗ trống'], ['count', '🔢 Đếm và viết số', 'Đếm hình rồi viết số bằng chữ'], ['color', '🖍 Đọc và tô màu', 'Đọc tên màu, tô hình đúng màu']];
A.route('kprint', async (view, args) => {
  const k = args[0];
  const b = A.page(view, { crumbs: KC, title: '🖨 Phiếu bài tập in A4', sub: 'Chọn loại phiếu, bấm "In / Lưu PDF". Mỗi lần tạo là một phiếu mới theo trình độ của bé. Có đáp án ở trang 2.' });
  b.innerHTML = `<div class="grid hubgrid">${KINDS.map(([id, t, s]) => `<a class="card hcard${k === id ? ' on' : ''}" href="#kprint-${id}"><span class="tab"></span><div class="hrow"><span class="hic">${t.split(' ')[0]}</span><div><h3>${esc(t.slice(t.indexOf(' ') + 1))}</h3><span class="en">${esc(s)}</span></div></div></a>`).join('')}</div>
    ${k ? `<div class="row" style="margin:16px 0"><button class="btn" id="wsPrint">🖨 In / Lưu PDF</button><button class="btn ghost" id="wsNew">🔀 Tạo phiếu khác</button><label class="row" style="gap:6px"><input type="checkbox" id="wsAns" checked> Kèm đáp án</label></div><div class="wsprev" id="wsPrev"></div>` : ''}`;
  if (!k) return;
  const make = async () => { $('#wsPrev', b).innerHTML = await sheet(k); };
  await make();
  $('#wsNew', b).onclick = make;
  $('#wsPrint', b).onclick = () => {
    let pa = $('#printArea'); if (!pa) { pa = document.createElement('div'); pa.id = 'printArea'; document.body.appendChild(pa); }
    pa.innerHTML = $('#wsPrev', b).innerHTML; if (!$('#wsAns', b).checked) $$('.wsans', pa).forEach(x => x.remove());
    document.documentElement.classList.add('printing'); A.count('kprint');
    const done = () => { document.documentElement.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(done, 60000);
    try { window.print(); } catch (e) { done(); A.toast('Trình duyệt này không cho in. Mở bản website để in.'); }
  };
});
async function sheet(k) {
  const P = A.P(), pool = A.shuffle(await poolE()), kind = KINDS.find(x => x[0] === k);
  const head = `<div class="wshead"><div><b>Lingo Engo</b> · ${esc(kind[1].slice(kind[1].indexOf(' ') + 1))}</div><div>Tên: ........................ &nbsp; Ngày: ..../..../........</div></div>`;
  const foot = '<div class="wsfoot">© 2026 Duc Nguyen. All rights reserved.</div>';
  let body = '', ans = '';
  if (k === 'trace') {
    const L = A.shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).slice(0, 6);
    const em = { A: '🍎', B: '⚽', C: '🐱', D: '🐶', E: '🥚', F: '🐟', G: '🐐', H: '🎩', I: '🐞', J: '🧃', K: '🪁', L: '🦁', M: '🌙', N: '👃', O: '🍊', P: '🐷', Q: '👸', R: '🐰', S: '☀️', T: '🐯', U: '☂️', V: '🚐', W: '💧', X: '📦', Y: '🪀', Z: '🦓' };
    body = `<h2>Tô theo nét chấm rồi tự viết</h2>${L.map(c => `<div class="wstr"><span class="wsem">${em[c]}</span><span class="wsdot">${(c + c.toLowerCase() + ' ').repeat(3)}</span><span class="wsline"></span></div>`).join('')}`;
  } else if (k === 'match') {
    const W = pool.slice(0, 8), E = A.shuffle(W);
    body = `<h2>Nối từ với hình đúng</h2><div class="wsmatch"><div>${W.map((w, i) => `<p><b>${i + 1}.</b> ${esc(w.w)} <span class="wsdotm">●</span></p>`).join('')}</div><div>${E.map((w, i) => `<p><span class="wsdotm">●</span> <span class="wsem">${one(w.emo)}</span> ${String.fromCharCode(97 + i)}</p>`).join('')}</div></div>`;
    ans = W.map((w, i) => `${i + 1}–${String.fromCharCode(97 + E.indexOf(w))}`).join(' · ');
  } else if (k === 'missing') {
    const W = pool.filter(w => w.w.length >= 3).slice(0, 10);
    const gap = w => { const s = w.w.split(''), n = s.length > 5 ? 2 : 1, idx = A.shuffle(s.map((_, i) => i).filter(i => /[a-z]/i.test(s[i]))).slice(0, n); return s.map((c, i) => idx.includes(i) ? '_' : c).join(' '); };
    body = `<h2>Điền chữ cái còn thiếu</h2><div class="wsgrid2">${W.map((w, i) => `<p><span class="wsem">${one(w.emo)}</span> <b>${i + 1}.</b> <span class="wsgap">${esc(gap(w))}</span></p>`).join('')}</div>`;
    ans = W.map((w, i) => `${i + 1}. ${w.w}`).join(' · ');
  } else if (k === 'count') {
    const N = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], E = ['🍎', '⭐', '🐟', '🎈', '🐤', '🌸', '🚗', '🍪'];
    const qs = A.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 8).map((n, i) => [n, E[i % E.length]]);
    body = `<h2>Đếm rồi viết số bằng chữ</h2><div class="wsgrid2">${qs.map(([n, e], i) => `<div class="wscnt"><div class="wsems">${e.repeat(n)}</div><p><b>${i + 1}.</b> ...... = ________________</p></div>`).join('')}</div>`;
    ans = qs.map(([n], i) => `${i + 1}. ${n} = ${N[n]}`).join(' · ');
  } else if (k === 'color') {
    const C = [['red', 'đỏ', '🍎'], ['yellow', 'vàng', '⭐'], ['green', 'xanh lá', '🌳'], ['blue', 'xanh dương', '🐳'], ['orange', 'cam', '🥕'], ['pink', 'hồng', '🐷'], ['purple', 'tím', '🍇'], ['brown', 'nâu', '🐻']];
    const S = A.shuffle(C).slice(0, 6), SH = ['○', '□', '△', '♡', '☆', '◇'];
    body = `<h2>Đọc tên màu và tô hình</h2><div class="wsgrid2">${S.map(([en], i) => `<div class="wscol"><span class="wsshape">${SH[i]}</span><p><b>${i + 1}.</b> Colour it <b>${en}</b>.</p></div>`).join('')}</div>`;
    ans = S.map(([en, vn], i) => `${i + 1}. ${en} = ${vn}`).join(' · ');
  }
  return `<div class="wspage">${head}${body}${foot}</div>${ans ? `<div class="wspage wsans">${head}<h2>Đáp án</h2><p>${esc(ans)}</p>${foot}</div>` : ''}`;
}

/* ---------- 🌙 giờ đi ngủ ---------- */
const bedCfg = () => { const S = A.S(); return (S.bed = S.bed || { on: false, at: '20:30' }); };
A.route('kbed', async view => {
  const c = bedCfg();
  const b = A.page(view, { crumbs: KC, title: '🌙 Giờ đi ngủ', sub: 'Màn hình tối dịu, giọng đọc chậm: ôn lại 5 từ hôm nay rồi chúc bé ngủ ngon. Bố mẹ có thể hẹn giờ để app nhắc bé đi ngủ.' });
  b.innerHTML = `<div class="bedcard"><div class="bedmoon">🌙</div><h2>Sẵn sàng đi ngủ chưa?</h2><p>Khoảng 3 phút · ôn 5 từ thật chậm · nhạc nhẹ bằng giọng đọc</p><button class="btn big" id="bedGo">✨ Bắt đầu</button></div>
    <div class="panel"><h3>⏰ Nhắc giờ đi ngủ</h3><label class="row"><input type="checkbox" id="bedOn"${c.on ? ' checked' : ''}> Nhắc bé đi ngủ lúc <input type="time" id="bedAt" value="${esc(c.at)}" style="min-height:40px;padding:0 8px;border:1px solid var(--line);border-radius:10px;background:var(--card)"></label>
    <p class="mute small">Đến giờ, khi bé đang mở khu Trẻ em, app hiện màn hình "Chúc ngủ ngon" nhẹ nhàng. Đây chỉ là lời nhắc, bé hoặc bố mẹ vẫn bấm "Học thêm 10 phút" được.</p></div>`;
  $('#bedOn', b).onchange = e => { c.on = e.target.checked; A.save(true); A.toast(c.on ? `Sẽ nhắc lúc ${c.at}` : 'Đã tắt nhắc giờ ngủ'); };
  $('#bedAt', b).onchange = e => { c.at = e.target.value || '20:30'; A.save(true); };
  $('#bedGo', b).onclick = () => bedtime();
});
async function bedtime() {
  const P = A.P(), t = A.dayKey(), nw = ((P.nw || {})[t] || {}).ids || [];
  let pool = await poolE(); const today = pool.filter(x => nw.includes(x.id)); const W = (today.length >= 5 ? today : [...today, ...A.shuffle(pool)]).slice(0, 5);
  const ov = document.createElement('div'); ov.className = 'bedov'; ov.innerHTML = `<div class="bedstars">${'<i></i>'.repeat(40)}</div><div class="bedin"><div class="bedemo" id="bE">🌙</div><div class="bedw" id="bW">Good night…</div><div class="bedvn" id="bV"></div></div><button class="bedx" aria-label="Thoát">✕</button>`;
  document.body.appendChild(ov); $$('.bedstars i', ov).forEach(i => { i.style.left = Math.random() * 100 + '%'; i.style.top = Math.random() * 100 + '%'; i.style.animationDelay = Math.random() * 3 + 's'; });
  let stop = false; const end = () => { stop = true; try { speechSynthesis.cancel(); } catch (e) { } ov.remove(); };
  $('.bedx', ov).onclick = end;
  const sl = ms => new Promise(r => setTimeout(r, ms)), set = (e, w, v) => { $('#bE', ov).textContent = e; $('#bW', ov).textContent = w; $('#bV', ov).textContent = v; };
  const say = s => A.say(s, { rate: .75 });
  await sl(800); if (stop) return; await say('It is time to sleep. Let us remember our words.');
  for (const w of W) { if (stop) return; set(one(w.emo), w.w, w.vn); await sl(500); await say(w.w); await sl(900); if (stop) return; await say(w.w); await sl(1400); }
  if (stop) return; set('😴', 'Good night!', 'Chúc bé ngủ ngon'); await say('Good night. Sweet dreams.'); A.count('kbed'); A.addXP(5, 'Giờ đi ngủ'); A.save(true);
  await sl(5000); if (!stop) end();
}
let bedSnooze = 0;
const bedCheck = () => {
  try {
    const c = bedCfg(), L = A.myLevel(); if (!c.on || !L || !L.kid) return;
    const n = (A.current || {}).name || ''; if (!/^(kids|k|be|jr|cam|sgk|newwords|daily)/.test(n)) return;
    const now = new Date(), [h, m] = c.at.split(':').map(Number), mins = now.getHours() * 60 + now.getMinutes(), at = h * 60 + m;
    if (mins < at || mins > at + 240 || Date.now() < bedSnooze || $('.bedov') || $('.bednag')) return;
    const k = 'bedshown.' + A.dayKey(); if (sessionStorage.getItem(k) && Date.now() < bedSnooze) return;
    const d = document.createElement('div'); d.className = 'bednag'; d.innerHTML = `<div class="bedin"><div class="bedemo">🌙</div><h2>Đến giờ đi ngủ rồi!</h2><p>Hôm nay bé học giỏi lắm. Mình ôn 5 từ rồi đi ngủ nhé.</p><div class="row" style="justify-content:center"><button class="btn big" id="bnGo">✨ Ôn và đi ngủ</button><button class="btn ghost" id="bnMore">Học thêm 10 phút</button></div></div>`;
    document.body.appendChild(d); sessionStorage.setItem(k, '1');
    $('#bnGo', d).onclick = () => { d.remove(); bedtime(); };
    $('#bnMore', d).onclick = () => { bedSnooze = Date.now() + 10 * 60 * 1000; d.remove(); };
  } catch (e) { }
};
setInterval(bedCheck, 60 * 1000);

/* ---------- 🧩 câu đố hình ---------- */
const SEQ = [[['🥚', '🐣', '🐔'], 'egg → chick → hen'], [['🌱', '🌿', '🌳'], 'seed → plant → tree'], [['🌑', '🌓', '🌕'], 'new moon → half moon → full moon'],
  [['🐛', '🛌', '🦋'], 'caterpillar → sleep → butterfly'], [['🌅', '☀️', '🌙'], 'morning → afternoon → night'], [['🥣', '🍳', '🍽️'], 'mix → cook → eat'],
  [['👶', '🧒', '🧑'], 'baby → child → adult'], [['☁️', '🌧️', '🌈'], 'cloud → rain → rainbow'], [['🍞', '🧈', '🥪'], 'bread → butter → sandwich'], [['❄️', '🌸', '☀️'], 'winter → spring → summer'],
  [['🛁', '🪥', '🛏️'], 'bath → brush teeth → bed'], [['🎂', '🕯️', '🎉'], 'cake → candles → party']];
A.route('kpuzzle', async (view, args) => {
  const k = args[0];
  if (!k) {
    const b = A.page(view, { crumbs: KC, title: '🧩 Câu đố hình', sub: 'Ba trò đố bằng hình, có giọng đọc tiếng Anh. Mỗi câu đúng được XP.' });
    b.innerHTML = `<div class="grid hubgrid">${[['find', '🔍', 'Tìm đồ vật', 'Nghe tên rồi tìm hình trong bức tranh'], ['order', '🔢', 'Xếp thứ tự 3 hình', 'Cái gì trước, cái gì sau?'], ['jig', '🧩', 'Ghép hình', 'Đổi chỗ các mảnh để ghép lại bức hình']].map(([id, e, t, s]) => `<a class="card hcard" href="#kpuzzle-${id}"><span class="tab"></span><div class="hrow"><span class="hic">${e}</span><div><h3>${t}</h3><span class="en">${s}</span></div></div></a>`).join('')}</div>`;
    return;
  }
  const b = A.page(view, { crumbs: [...KC, ['kpuzzle', 'Câu đố hình']], title: { find: '🔍 Tìm đồ vật', order: '🔢 Xếp thứ tự', jig: '🧩 Ghép hình' }[k] || '🧩', sub: '' });
  const pool = A.shuffle(await poolE()); let round = 0, score = 0; const R = 6;
  const fin = () => { A.count('kpuzzle'); if (score >= R - 1) A.confetti && A.confetti(document.body); b.innerHTML = `<div class="empty"><div style="font-size:60px">${score >= R - 1 ? '🏆' : '⭐'}</div><h2>Bé đúng ${score}/${R}!</h2><p><a class="btn" href="#kpuzzle-${k}" onclick="setTimeout(()=>App.render(),0)">Chơi lại</a> <a class="btn ghost" href="#kpuzzle">Trò khác</a></p></div>`; };
  const win = () => { score++; A.addXP(3, 'Câu đố hình'); A.say(['Great!', 'Well done!', 'Super!', 'Yes!'][score % 4]); };
  if (k === 'find') {
    const draw = () => {
      if (round >= R) return fin();
      const items = pool.slice(round * 9, round * 9 + 9); if (items.length < 9) return fin(); const tgt = items[Math.floor(Math.random() * 9)];
      b.innerHTML = `<div class="pzq"><button class="btn soft" id="pzS">🔊 Tìm: <b>${esc(tgt.w)}</b></button><span class="mute">${round + 1}/${R}</span></div><div class="pzfind">${items.map((x, i) => `<button data-i="${i}" style="transform:rotate(${Math.round(Math.random() * 30 - 15)}deg)">${one(x.emo)}</button>`).join('')}</div>`;
      const say = () => A.say(`Find: ${tgt.w}`); $('#pzS', b).onclick = say; setTimeout(say, 300); let tries = 0;
      $$('.pzfind button', b).forEach(x => x.onclick = () => { const it = items[+x.dataset.i]; if (it === tgt) { x.classList.add('okb'); if (!tries) win(); else A.say(tgt.w); setTimeout(() => { round++; draw(); }, 1100); } else { tries++; x.classList.add('badb'); A.say(it.w); A.toast(`Đó là ${it.w} (${it.vn})`); } });
    };
    draw();
  } else if (k === 'order') {
    const qs = A.shuffle(SEQ).slice(0, R);
    const draw = () => {
      if (round >= R) return fin(); const [seq, en] = qs[round], mix = A.shuffle(seq.map((e, i) => [e, i])); let pick = [];
      b.innerHTML = `<p class="pzq"><b>Bấm các hình theo đúng thứ tự: 1 → 2 → 3</b><span class="mute">${round + 1}/${R}</span></p><div class="pzslots">${[0, 1, 2].map(i => `<div class="pzslot" data-s="${i}">${i + 1}</div>`).join('')}</div><div class="pzorder">${mix.map(([e, i]) => `<button data-i="${i}">${e}</button>`).join('')}</div><p class="mute" id="pzR"></p>`;
      $$('.pzorder button', b).forEach(x => x.onclick = () => {
        if (x.disabled) return; x.disabled = true; pick.push(+x.dataset.i); $$('.pzslot', b)[pick.length - 1].textContent = x.textContent;
        if (pick.length === 3) { const ok = pick.every((v, i) => v === i); $('#pzR', b).innerHTML = (ok ? '✓ Đúng rồi! ' : 'Chưa đúng. Thứ tự đúng: ' + seq.join(' → ') + ' · ') + esc(en); if (ok) win(); A.say(en.replace(/→/g, ',')); setTimeout(() => { round++; draw(); }, ok ? 2200 : 3800); }
      });
    };
    draw();
  } else if (k === 'jig') {
    const draw = () => {
      if (round >= 3) { score = score * 2; return fin(); }
      const it = pool[round], n = round === 0 ? 2 : 3, sz = 300, pc = sz / n;
      const cv = document.createElement('canvas'); cv.width = cv.height = sz; const x = cv.getContext('2d');
      const g = x.createLinearGradient(0, 0, sz, sz); g.addColorStop(0, '#e0f2fe'); g.addColorStop(1, '#fce7f3'); x.fillStyle = g; x.fillRect(0, 0, sz, sz);
      x.font = `${sz * .72}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(one(it.emo), sz / 2, sz / 2 + sz * .04);
      const url = cv.toDataURL(); let ord = A.shuffle([...Array(n * n).keys()]); if (ord.every((v, i) => v === i)) ord.reverse(); let sel = -1;
      const paint = () => {
        b.innerHTML = `<p class="pzq"><b>Chạm 2 mảnh để đổi chỗ, ghép lại bức hình</b><span class="mute">${round + 1}/3</span></p><div class="pzjig" style="--n:${n}">${ord.map((p, i) => `<button data-i="${i}" class="${sel === i ? 'sel' : ''}" style="background-image:url(${url});background-size:${n * 100}% ${n * 100}%;background-position:${(p % n) * 100 / (n - 1)}% ${Math.floor(p / n) * 100 / (n - 1)}%"></button>`).join('')}</div><p class="mute">Gợi ý: ${esc(it.vn)}</p>`;
        $$('.pzjig button', b).forEach(bt => bt.onclick = () => {
          const i = +bt.dataset.i; if (sel < 0) { sel = i; return paint(); } [ord[sel], ord[i]] = [ord[i], ord[sel]]; sel = -1; paint();
          if (ord.every((v, j) => v === j)) { $('.pzjig', b).classList.add('done'); win(); A.say(it.w); $('.pzjig', b).insertAdjacentHTML('afterend', `<h2 style="text-align:center">${esc(it.w)} · ${esc(it.vn)}</h2>`); setTimeout(() => { round++; draw(); }, 2200); }
        });
      };
      paint();
    };
    draw();
  }
});

/* ---------- lối vào trong khu Trẻ em ---------- */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, view = $('#view'), g = view && $('.k2grid', view);
    if (n === 'kids' && g && !$('a[href="#kprint"]', g)) {
      g.insertAdjacentHTML('beforeend', [['kpuzzle', '🧩', 'Câu đố hình', 'Tìm đồ vật · xếp thứ tự · ghép hình'], ['kprint', '🖨', 'Phiếu bài tập in A4', 'Tô chữ · nối hình · điền chữ · đếm số · tô màu'], ['kbed', '🌙', 'Giờ đi ngủ', 'Ôn 5 từ thật chậm rồi chúc ngủ ngon · hẹn giờ nhắc']]
        .map(([h, e, t, s]) => `<a class="card hcard" href="#${h}"><span class="tab"></span><div class="hrow"><span class="hic">${e}</span><div><h3>${t}</h3><span class="en">${s}</span></div></div></a>`).join(''));
      const h = g.previousElementSibling; if (h && h.classList.contains('hubh')) { const m = $('.mute', h); if (m) m.textContent = $$('a', g).length; }
    }
  } catch (e) { }
  setTimeout(bedCheck, 500);
  return r;
};
[['puz10', 'Thám tử nhí', 'Chơi Câu đố hình 10 lượt', P => ((P.cnt || {}).kpuzzle || 0) >= 10],
 ['bed7', 'Ngủ ngoan', 'Dùng Giờ đi ngủ 7 lần', P => ((P.cnt || {}).kbed || 0) >= 7]].forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
})();
