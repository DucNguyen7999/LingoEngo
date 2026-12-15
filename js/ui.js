/* Thành phần giao diện dùng chung: biểu tượng, khung trang, nút đọc, bài tập tự chấm, thẻ ghi nhớ, micro, hộp thoại. */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;

const IC = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  review: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/><path d="M7 13l2.5 2.5L14 11"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  kids: '<circle cx="12" cy="8" r="4"/><path d="M5 21c1-4 4-6 7-6s6 2 7 6"/><path d="M9 7.5h.01M15 7.5h.01"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  speaker: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  medal: '<circle cx="12" cy="15" r="5"/><path d="M8 3l4 7 4-7M9 15l2 2 4-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  inst: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7m-3-3 3 3 3-3M10.5 18.5h3"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z"/>',
  cloudok: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z"/><path d="M9.5 13.5l2 2 3.5-3.5"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-8z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4M15.5 12h.01M18 14h.01"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'
};
A.ic = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* khu của từng trang */
const ZONE_OF = { kids: 'kids', be: 'kids', jr: 'kids', sgk: 'kids', kgame: 'kids', cam: 'kids', kplay: 'kids', kcount: 'kids', kbubble: 'kids', ksimon: 'kids', kcolor: 'kids', ksticker: 'kids', kstory: 'kids', ksong: 'kids', gen: 'gen', vocab: 'gen', phr: 'gen', dlg: 'gen', gram: 'gen', moet: 'gen', exam: 'gen', read: 'gen', cloze: 'gen', stress: 'gen', lis: 'gen', ielts: 'ielts', il: 'ielts', ir: 'ielts', w1: 'ielts', w2: 'ielts', spk: 'ielts', colo: 'ielts', sp26: 'ielts', ietrend: 'ielts' };
A.zoneOf = n => ZONE_OF[n] || '';
const NAV = [['home', 'Trang chủ', 'home'], ['review', 'Ôn tập', 'review'], ['search', 'Tra cứu', 'search'], ['progress', 'Tiến độ', 'chart'], ['caidat', 'Cài đặt', 'gear']];
const SIDE = [['home', 'Trang chủ', 'home'], ['hoso', 'Trình độ & lộ trình', 'kids'], ['newwords', 'Từ mới hôm nay', 'book'], ['daily', 'Thử thách hôm nay', 'flame'], ['review', 'Ôn tập hôm nay', 'review'], ['map', 'Bản đồ học', 'map'], ['placement', 'Kiểm tra trình độ', 'target'], ['aitalk', 'Luyện nói với AI', 'chat'], ['sep', 'Khu học'], ['kids', 'Trẻ em', 'kids'], ['gen', 'Phổ thông & Đi làm', 'book'], ['ielts', 'IELTS Academic', 'target'],
  ['sep', 'Công cụ'], ['vocab', 'Từ vựng theo chủ đề', 'review'], ['games', 'Trò chơi', 'game'], ['search', 'Tra cứu', 'search'], ['online', 'Học online', 'globe'], ['progress', 'Tiến độ', 'chart'], ['parent', 'Phụ huynh', 'kids'], ['goals', 'Nhắc học & mục tiêu', 'flame'], ['rank', 'Thi đua', 'medal'], ['event', 'Sự kiện', 'star'], ['badges', 'Huy hiệu & cấp bậc', 'medal'], ['caidat', 'Cài đặt', 'gear']];
A.paintNav = function (name) {
  const z = ZONE_OF[name] || ''; document.body.className = z ? 'zone-' + z : '';
  const curSide = name === 'vocab' ? 'vocab' : (z || name);
  $('#side').innerHTML = SIDE.map(([k, t, i]) => k === 'sep' ? `<div class="sep">${t}</div>` : `<a href="#${k}"${k === curSide ? ' aria-current="page"' : ''}>${A.ic(i)}${t}</a>`).join('') + `<div class="sidecr"><a class="flink" href="#info">ℹ Thông tin</a><a class="flink" href="#caiapp">📲 Cài app lên máy</a>© 2026 Duc Nguyen<br>All rights reserved</div>`;
  $('#tabs').innerHTML = NAV.map(([k, t, i]) => `<a href="#${k}"${k === name || (k === 'home' && z) ? ' aria-current="page"' : ''}>${A.ic(i)}${t}</a>`).join('');
};
A.paintTop = function () {
  const P = A.P(), pr = A.prof(), lv = A.level(P.xp);
  $('#topStat').innerHTML = `<span title="Chuỗi ngày học" style="color:#ea580c">${A.ic('flame')}${A.streak()}</span><span title="XP hôm nay / mục tiêu" style="color:#ca8a04">${A.ic('star')}${A.todayXP()}/${A.S().goal}</span><span class="lvl chip gray">Cấp ${lv.lv}</span><button class="chip gray" id="gTog" title="Giọng máy đọc bài (không phải giới tính của bạn). Bấm để đổi giọng nam / nữ" aria-label="Giọng máy đọc: ${A.S().gender === 'M' ? 'giọng nam' : 'giọng nữ'}, bấm để đổi" style="cursor:pointer;border:0">🔊 <span class="gl">${A.S().gender === 'M' ? 'Giọng nam' : 'Giọng nữ'}</span><span class="gs">${A.S().gender === 'M' ? 'Nam' : 'Nữ'}</span></button>`;
  const w = $('#who'); w.textContent = (pr.name.trim()[0] || '?').toUpperCase(); w.style.background = pr.color; w.title = pr.name;
};

/* khung trang */
A.page = function (view, o) {
  const cr = (o.crumbs || []).map(([h, t]) => `<a href="#${h}">${esc(t)}</a> ›`).join(' ');
  view.innerHTML = `${cr ? `<nav class="crumb">${cr}</nav>` : ''}<div class="hd"><div><h1>${esc(o.title)}</h1>${o.sub ? `<p>${esc(o.sub)}</p>` : ''}</div>${o.actions ? `<div class="row">${o.actions}</div>` : ''}</div><div class="pb"></div>`;
  return view.querySelector('.pb');
};
/* 4.2.1: đã có tiến độ (dù rất nhỏ, vd. 12/5.699 từ) thì thanh vẫn hiện một chấm, không trông như chưa học gì */
A.bar = (n, t) => { const p = t ? Math.min(100, 100 * n / t) : 0; return `<div class="bar" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p > 0 && p < 2 ? 2 : p}%"></i></div>`; };
A.spk = (text, g, label) => `<button class="spk" data-say="${esc(text)}"${g ? ` data-g="${g}"` : ''} aria-label="${esc(label || 'Nghe: ' + text)}">${A.ic('speaker')}</button>`;
A.toast = function (msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(A._tt); A._tt = setTimeout(() => t.classList.remove('on'), ms || 2600); };
A.modal = function (html, onOpen) {
  const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false;
  const close = () => { m.hidden = true; m.innerHTML = ''; };
  m.onclick = e => { if (e.target === m || e.target.closest('[data-close]')) close(); };
  onOpen && onOpen(m.firstChild, close); return close;
};
A.confirmBox = (msg, yes = 'Đồng ý') => new Promise(ok => {
  A.modal(`<h2>${esc(msg)}</h2><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" data-close>Huỷ</button><button class="btn" id="cfYes">${esc(yes)}</button></div>`,
    (box, close) => { $('#cfYes', box).onclick = () => { close(); ok(true); }; $$('[data-close]', box).forEach(b => b.addEventListener('click', () => ok(false))); });
});

/* bấm nút đọc ở bất cứ đâu */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  $$('.spk.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
  A.say(b.dataset.say, { gender: b.dataset.g }).then(() => b.classList.remove('on'));
});
document.addEventListener('submit', e => {
  if (e.target.id === 'qs') { e.preventDefault(); const q = $('#qsInput').value.trim(); A._q = q; A.go('search'); }
});
document.addEventListener('click', e => { if (!e.target.closest('#gTog')) return; const S = A.S(); S.gender = S.gender === 'M' ? 'F' : 'M'; A.save(); A.paintTop(); A.toast(S.gender === 'M' ? '🔊 Máy sẽ đọc bằng giọng nam' : '🔊 Máy sẽ đọc bằng giọng nữ'); A.say(S.gender === 'M' ? 'Male voice.' : 'Female voice.'); });
document.addEventListener('click', e => { if (e.target.closest('#who')) { if (A.S().multi) A.profileBox(); else A.go('caidat'); } });

/* ---------- bài tập tự chấm ----------
   items: {k:'MC'|'TF'|'GAP'|'H'|'K'|'MATCH', q, opts:[...], ans, expl}
   o: {id, xpEach, onDone(score,total), save (true), showAllAtEnd} */
A.normItems = function (items) {
  return items.map(x => {
    const k = x.kind || x.k;
    if (k === 'MC') { let opts = x.opts || (x.a ? String(x.a).split(';') : []); return { k, q: x.q || '', opts, ans: String(x.ans != null ? x.ans : x.b).trim(), expl: x.expl || '', sub: x.sub }; }
    if (k === 'TF') return { k, q: x.q, ans: String(x.ans != null ? x.ans : x.a).trim().toUpperCase().startsWith('T') ? 'T' : 'F', expl: x.expl || '' };
    if (k === 'GAP') return { k, q: x.q, ans: String(x.ans != null ? x.ans : x.a), expl: x.expl || (x.b && x.b.length > 2 ? x.b : '') };
    if (k === 'MATCH') return { k: 'GAP', q: x.q + ' →', ans: String(x.a), expl: '' };
    return { k, q: x.q || '' };
  });
};
const optKey = o => (String(o).match(/^\s*([A-Za-z]{1,2}|[ivx]+)\)/) || [])[1] || String(o).trim();
const optText = o => String(o).replace(/^\s*([A-Za-z]{1,2}|[ivx]+)\)\s*/, '');
A.quiz = function (el, rawItems, o = {}) {
  const items = A.normItems(rawItems), P = A.P(), id = o.id;
  const saved = (id && P.ans[id]) || {};
  const nq = items.filter(x => ['MC', 'TF', 'GAP'].includes(x.k)).length;
  let qi = 0;
  const html = items.map((x, i) => {
    if (x.k === 'H') return `<div class="qh">${esc(x.q)}</div>`;
    if (x.k === 'K') return `<div class="panel"><b>Danh sách lựa chọn</b><div>${String(x.q).split(';').map(s => `<div>${esc(s)}</div>`).join('')}</div></div>`;
    qi++;
    const head = `<div class="qn">Câu ${qi}</div>${x.q ? `<div class="qt">${esc(x.q)}</div>` : ''}`;
    if (x.k === 'MC') return `<div class="q" data-i="${i}">${head}<div class="opts">${x.opts.map(op => `<button class="opt" data-v="${esc(optKey(op))}">${esc(op)}</button>`).join('')}</div><div class="fb"></div></div>`;
    if (x.k === 'TF') return `<div class="q" data-i="${i}">${head}<div class="opts"><button class="opt" data-v="T">✔ Đúng (True)</button><button class="opt" data-v="F">✘ Sai (False)</button></div><div class="fb"></div></div>`;
    return `<div class="q" data-i="${i}">${head}<form class="gap"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ đáp án rồi Enter" aria-label="Đáp án câu ${qi}"><button class="btn sm">Kiểm tra</button></form><div class="fb"></div></div>`;
  }).join('');
  el.innerHTML = `<div class="quiz">${html}</div><div class="row" style="margin-top:16px"><button class="btn" data-fin>Nộp bài & xem điểm</button><button class="btn ghost" data-reset>Làm lại</button><span class="mute" data-sc></span></div><div data-res></div>`;
  const st = {};
  const show = (box, i, v, quiet) => {
    const x = items[i]; let ok;
    if (x.k === 'GAP') ok = A.checkGap(v, x.ans); else ok = String(v).toUpperCase() === String(x.ans).toUpperCase();
    st[i] = { v, ok }; box.classList.remove('ok', 'bad'); box.classList.add(ok ? 'ok' : 'bad');
    if (x.k !== 'GAP') $$('.opt', box).forEach(b => { b.disabled = true; if (b.dataset.v.toUpperCase() === String(x.ans).toUpperCase()) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('bad'); });
    else { const inp = $('input', box); inp.value = v; inp.readOnly = true; }
    const right = x.k === 'TF' ? (x.ans === 'T' ? 'Đúng (True)' : 'Sai (False)') : x.k === 'MC' ? (x.opts.find(op => optKey(op).toUpperCase() === x.ans.toUpperCase()) || x.ans) : x.ans.split('/').join(' / ');
    $('.fb', box).className = 'fb ' + (ok ? 'ok' : 'bad');
    $('.fb', box).innerHTML = (ok ? '✔ Chính xác!' : `✘ Đáp án: <b>${esc(right)}</b>`) + (x.expl ? `<span class="ex">${esc(x.expl)}</span>` : '');
    if (!quiet) { if (ok) A.addXP(o.xpEach || 5); if (id) { P.ans[id] = P.ans[id] || {}; P.ans[id][i] = v; A.save(); } }
    score();
  };
  const score = () => { const n = Object.values(st).filter(s => s.ok).length; $('[data-sc]', el).textContent = `Đã làm ${Object.keys(st).length}/${nq} · đúng ${n}`; return n; };
  el.onclick = e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    const box = b.closest('.q'); show(box, +box.dataset.i, b.dataset.v);
  };
  el.onsubmit = e => {
    const f = e.target.closest('.gap'); if (!f) return; e.preventDefault();
    const box = f.closest('.q'), v = $('input', f).value.trim(); if (!v || st[+box.dataset.i]) return; show(box, +box.dataset.i, v);
  };
  for (const i in saved) { const box = el.querySelector(`.q[data-i="${i}"]`); if (box) show(box, +i, saved[i], true); }
  score();
  $('[data-fin]', el).onclick = () => {
    const n = score(), pct = nq ? n / nq : 0;
    const prev = P.done[id] || {}; const first = !prev.total;
    if (id) { P.done[id] = Object.assign(prev, { score: n, total: nq, best: Math.max(prev.best || 0, n), at: A.dayKey() }); if (o.band) P.done[id].band = Math.max(prev.band || 0, o.band(n)); A.save(); }
    if (first) A.addXP(20); A.checkBadges();
    const stars = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0;
    $('[data-res]', el).innerHTML = `<div class="result"><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><div class="big">${n}/${nq}</div>${o.band ? `<h2>Band ước tính: ${o.band(n).toFixed(1)}</h2>${A.bandGoalLine ? A.bandGoalLine(o.band(n), o.bandTbl) : ''}` : ''}<p>${pct >= .9 ? 'Xuất sắc! Bạn nắm rất chắc bài này.' : pct >= .7 ? 'Tốt lắm! Xem lại các câu sai để hoàn thiện.' : pct >= .5 ? 'Khá ổn. Đọc lại phần giải thích rồi làm lại nhé.' : 'Chưa sao cả — làm lại để nhớ lâu hơn.'}</p>${Object.keys(st).length < nq ? `<p class="mute">Còn ${nq - Object.keys(st).length} câu chưa làm (tính là sai).</p>` : ''}</div>`;
    o.onDone && o.onDone(n, nq);
    $('[data-res]', el).scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('[data-reset]', el).onclick = () => { if (id) { delete P.ans[id]; A.save(); } A.quiz(el, rawItems, o); };
};

/* ---------- thẻ ghi nhớ (lặp lại ngắt quãng) ----------
   cards: [{id, w, ipa, img, emo, vn, ex, exvn, say, g}] ; o: {title, back, newLimit} */
A.cards = function (el, cards, o = {}) {
  const P = A.P(), t = A.dayNum();
  const due = cards.filter(c => P.srs[c.id] && P.srs[c.id][0] <= t);
  const fresh = cards.filter(c => !P.srs[c.id]);
  const lim = o.newLimit != null ? o.newLimit : 20;
  let queue = A.shuffle(due).concat(fresh.slice(0, lim));
  if (!queue.length && o.allowAll !== false) queue = A.shuffle(cards).slice(0, 20);
  const total = queue.length; let done = 0, right = 0, rev = o.reverse || false;
  if (!total) { el.innerHTML = `<div class="empty"><h2>Không có thẻ nào cần ôn</h2><p>Bạn đã ôn hết thẻ đến hạn hôm nay. Quay lại vào ngày mai nhé!</p></div>`; return; }
  const draw = () => {
    if (!queue.length) {
      A.addXP(10); A.count('cards');
      el.innerHTML = `<div class="result"><div class="stars">★★★</div><div class="big">${right}/${total}</div><p>Hoàn thành lượt ôn! Thẻ sẽ tự quay lại đúng lúc bạn sắp quên.</p><div class="row" style="justify-content:center"><button class="btn" data-again>Ôn thêm</button>${o.back ? `<a class="btn ghost" href="#${o.back}">Quay lại</a>` : ''}</div></div>`;
      $('[data-again]', el).onclick = () => A.cards(el, cards, Object.assign({}, o, { newLimit: lim }));
      return;
    }
    const c = queue[0];
    const front = rev ? `<div class="w" style="font-size:28px">${esc(c.vn)}</div><div class="mute">Nhớ ra từ tiếng Anh, rồi chạm để lật</div>`
      : `${c.img ? `<img src="${A.src(c.img)}" alt="">` : c.emo ? `<div style="font-size:64px">${esc(c.emo)}</div>` : ''}<div class="w">${esc(c.w)}</div>${c.ipa ? `<div class="ipa">${esc(c.ipa)}</div>` : ''}<div class="mute">Chạm để xem nghĩa</div>`;
    const back = `${c.img && rev ? `<img src="${A.src(c.img)}" alt="">` : ''}<div class="w" style="font-size:${rev ? 34 : 26}px">${esc(rev ? c.w : c.vn)}</div>${rev && c.ipa ? `<div class="ipa">${esc(c.ipa)}</div>` : ''}${rev ? `<div>${esc(c.vn)}</div>` : ''}${c.ex ? `<div style="font-size:16px"><b>${esc(c.ex)}</b></div>` : ''}${c.exvn ? `<div class="mute">${esc(c.exvn)}</div>` : ''}`;
    const iv = g => { const s = P.srs[c.id]; const reps = s ? s[3] : 0, ivl = s ? s[1] : 0, ef = s ? s[2] : 250; if (g === 1) return '<1 ngày'; const d = reps === 0 ? (g === 4 ? 3 : 1) : reps === 1 ? (g === 2 ? 3 : 6) : Math.round(ivl * ef / 100 * (g === 2 ? .8 : g === 4 ? 1.3 : 1)); return d + ' ngày'; };
    el.innerHTML = `<div class="fcwrap"><div class="prog-top"><span>${done + 1}/${total}</span>${A.bar(done, total)}<button class="btn sm ghost" data-rev>${rev ? 'Anh → Việt' : 'Việt → Anh'}</button></div>
      <div class="flip" tabindex="0" role="button" aria-label="Lật thẻ"><div class="in"><div class="face">${front}</div><div class="face back">${back}</div></div></div>
      <div class="row" style="justify-content:center;margin-top:12px">${A.spk(c.say || c.w, c.g)}<button class="btn sm soft" data-mic>${A.ic('mic')} Nói thử</button></div><div data-said class="said" style="text-align:center"></div>
      <div class="rate" hidden><button class="r1" data-g="1">Quên<small>${iv(1)}</small></button><button class="r2" data-g="2">Khó<small>${iv(2)}</small></button><button class="r3" data-g="3">Nhớ<small>${iv(3)}</small></button><button class="r4" data-g="4">Dễ<small>${iv(4)}</small></button></div>
      <p class="kbd" style="text-align:center">Phím tắt: Space lật thẻ · 1 2 3 4 chấm mức nhớ</p></div>`;
    const fl = $('.flip', el), rate = $('.rate', el);
    const flip = () => { fl.classList.toggle('on'); rate.hidden = false; if (fl.classList.contains('on') && !rev) A.say(c.say || c.w, { gender: c.g }); };
    fl.onclick = flip; if (!rev) setTimeout(() => A.say(c.say || c.w, { gender: c.g }), 150);
    $('[data-rev]', el).onclick = () => { rev = !rev; draw(); };
    $('[data-mic]', el).onclick = () => A.sayCheck($('[data-said]', el), c.say || c.w);
    rate.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const g = +b.dataset.g;
      if (!P.srs[c.id]) { P.cnt['new:' + A.dayKey()] = (P.cnt['new:' + A.dayKey()] || 0) + 1; }
      A.srsRate(c.id, g); queue.shift(); done++;
      if (g === 1) queue.splice(Math.min(queue.length, 3), 0, c); else { right++; A.addXP(2); }
      draw();
    };
    el._key = e => { if (e.target.closest('input,textarea')) return; if (e.code === 'Space') { e.preventDefault(); flip(); } else if (/^[1-4]$/.test(e.key) && !rate.hidden) rate.querySelector(`[data-g="${e.key}"]`).click(); };
  };
  document.removeEventListener('keydown', A._cardKey); A._cardKey = e => el.isConnected && el._key && el._key(e); document.addEventListener('keydown', A._cardKey);
  draw();
};

/* ---------- nói thử & chấm ----------
   4.1.1: trả về % (hoặc null khi chưa nghe được gì). Không nghe được thì có nút 🎙 Thử lại và ⌨️ micro bàn phím (how = 'kb') */
A.sayCheck = async function (out, target, onScore, how) {
  if (!A.micKind()) {
    out.innerHTML = `<p class="mute">Trình duyệt này chưa cho dùng micro để nhận giọng. Hãy mở web app bằng Chrome / Edge / Safari (đã cài lên hosting) và cho phép micro.</p>`; return null;
  }
  const hp = A.need('homo').catch(() => null); /* 4.1.1: nhóm từ đồng âm để chấm công bằng (weight = wait…) */
  const kb = how === 'kb', live = t => { out.innerHTML = `<p class="mute">🎙 ${esc(t)}</p>`; };
  out.innerHTML = kb ? `<p class="mute">⌨️ Dùng micro trên bàn phím và đọc: <b>${esc(target)}</b></p>` : `<p class="mute">🎙 Đang nghe… hãy đọc to: <b>${esc(target)}</b></p>`;
  try {
    let said;
    if (kb) { A.lastAlts = null; said = await A.kbListen(live, ''); } else said = await A.listen(live, Math.min(20000, 4000 + target.length * 120));
    if (!said) {
      out.innerHTML = `<div class="srx"><p class="mute">${kb ? 'Chưa có câu nào.' : 'Chưa nghe thấy gì.'} Bấm <b>🎙 Thử lại</b> và đọc to, rõ, gần micro hơn, hoặc dùng <b>micro trên bàn phím</b>${A.isIOS ? ' iPhone' : ''}.</p><div class="row"><button type="button" class="btn soft sm" data-srx="mic">🎙 Thử lại</button><button type="button" class="btn ghost sm" data-srx="kb">⌨️ Micro bàn phím</button></div></div>`;
      $('[data-srx="mic"]', out).onclick = () => A.sayCheck(out, target, onScore);
      $('[data-srx="kb"]', out).onclick = () => A.sayCheck(out, target, onScore, 'kb');
      return null;
    }
    await hp;
    const R = A.sayBest(A.lastAlts && A.lastAlts.said === said ? A.lastAlts.alts : [said], target), { pct, marks } = R;
    const hn = R.homo.length ? `<div class="shomo">✓ ${R.homo.map(([t, h]) => `“${esc(h)}” đọc giống hệt “${esc(t)}”`).join(' · ')}: từ đồng âm, máy nghe không phân biệt được nên vẫn tính đúng.</div>` : '';
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 45 ? 1 : 0;
    out.innerHTML = `<div class="said"><span class="stars" style="font-size:24px">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span> <b>${pct}%</b><div>${marks.map(([w, ok]) => `<span class="${ok ? 'h' : 'm'}">${esc(w)}</span>`).join(' ')}</div><div class="mute">Máy nghe được: “${esc(R.said)}”</div>${hn}</div>`;
    A.count('speak'); if (pct >= 70) A.addXP(5);
    onScore && onScore(pct, R.said);
    return pct;
  } catch (e) {
    out.innerHTML = `<p class="mute">Không dùng được micro (${esc(e.message || e)}). Kiểm tra quyền micro của trình duyệt.</p>`; return null;
  }
};

/* ---------- hộp người học ---------- */
A.profileBox = function () {
  const ps = A.profiles(), cur = A.prof();
  A.modal(`<h2>Người học</h2><p class="mute">Mỗi người học có tiến độ riêng, lưu trên máy này.</p>
    <div class="words">${ps.map(p => `<button class="card" data-pid="${p.id}" style="flex-direction:row;align-items:center;gap:12px${p.id === cur.id ? ';border-color:var(--z)' : ''}"><span class="who" style="background:${p.color};display:inline-flex;align-items:center;justify-content:center">${esc((p.name[0] || '?').toUpperCase())}</span><span style="flex:1"><b>${esc(p.name)}</b><br><small>${A.store().p[p.id].xp} XP · từ ${esc(p.created)}</small></span>${p.id === cur.id ? '<span class="chip">Đang học</span>' : ''}</button>`).join('')}</div>
    <form class="row" id="npf" style="margin-top:14px"><input type="text" id="npn" placeholder="Tên người học mới" maxlength="30" style="flex:1"><button class="btn">Thêm</button></form>
    <div class="row" style="margin-top:14px;justify-content:space-between"><a class="btn ghost" href="#caidat" data-close>Đổi tên / xoá trong Cài đặt</a><button class="btn ghost" data-close>Đóng</button></div>`, (box, close) => {
    box.addEventListener('click', e => { const b = e.target.closest('[data-pid]'); if (!b) return; A.switchProfile(b.dataset.pid); close(); A.paintTop(); A.render(); A.toast('Đã chuyển sang ' + A.prof().name); });
    $('#npf', box).onsubmit = e => { e.preventDefault(); const n = $('#npn', box).value.trim(); A.addProfile(n); close(); A.paintTop(); A.render(); A.toast('Đã tạo ' + A.prof().name); };
  });
};
})();
