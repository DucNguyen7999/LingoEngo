/* Khu Trẻ em: Bé 1–6 (thẻ hình, số, chữ cái, phonics, từ nhìn nhanh, câu, đồng dao), Thiếu nhi 7–10, SGK Tiểu học 1–5. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const img = key => D.kids.img[key] || '';
const picHtml = (key, emo) => { const f = img(key); return f ? `<img src="${A.src(f)}" alt="" loading="lazy">` : `<div class="emo">${esc(emo || '🔤')}</div>`; };

/* chuẩn hoá các khối thành thẻ */
function blockCards(stageNo, bi, b) {
  const id = i => `k:${stageNo}.${bi}.${i}`;
  switch (b.kind) {
    case 'G': return b.items.map((x, i) => ({ id: id(i), w: x.word, vn: x.vn, ex: x.ex, key: 'k1:' + x.word, emo: x.emo }));
    case 'NUM': return b.items.map((x, i) => ({ id: id(i), w: x[1], vn: `${x[0]} · ${x[2]}`, ex: `${x[1][0].toUpperCase() + x[1].slice(1)} ${D.kids.num_things[x[0]] || ''}!`, key: 'num:' + x[0], big: x[0] }));
    case 'ABC': return b.items.map((x, i) => ({ id: id(i), w: x[2], vn: `${x[3]} · âm ${x[1]}`, ex: `${x[0]} is for ${x[2]}.`, key: 'abcw:' + x[2], big: x[0] + x[0].toLowerCase(), say: `${x[0]}. ${x[0]} is for ${x[2]}.` }));
    case 'PH': return b.items.map((x, i) => ({ id: id(i), w: x[1], vn: `${x[0]}: ${x[2]}`, key: 'ph:' + x[0], emo: x[3], title: x[0], say: x[1].replace(/·/g, ',') }));
    case 'SW': return b.items.map((x, i) => ({ id: id(i), w: x[0], vn: x[1] }));
    case 'SEN': return b.items.map((x, i) => ({ id: id(i), w: x[0], vn: x[1], key: 'sen:' + x[0], emo: x[2], sentence: true }));
    default: return [];
  }
}
const TITLE = { G: '', NUM: '🔢 Số đếm 1–10', ABC: '🔤 Bảng chữ cái A–Z', PH: '🔡 Phonics – ghép vần', SW: '👀 Từ nhìn nhanh (sight words)', SEN: '💬 Câu đơn giản', R: '🎵 Đồng dao – bài hát' };
A.kidCard = function (id) {
  const p = id.slice(2).split('.');
  if (p[0][0] === 's') { const u = D.kids.sgk[+p[0].slice(1)].units[+p[1]]; const w = u && u.words[+p[2]]; return w ? { id, w: w[0], vn: w[1] } : null; }
  if (p[0] === 'j') { const th = jrThemes()[+p[1]]; const x = th && th.items[+p[2]]; return x ? { id, w: x.word, vn: x.vn, ex: x.ex, img: img('jr:' + x.word), emo: x.emo } : null; }
  const S = D.kids.stages.find(s => String(s.no) === p[0]); if (!S) return null;
  const c = blockCards(S.no, +p[1], S.blocks[+p[1]])[+p[2]]; return c ? { id, w: c.w, vn: c.vn, ex: c.ex, img: img(c.key), emo: c.emo, say: c.say } : null;
};
const asCards = cs => cs.map(c => ({ id: c.id, w: c.w, vn: c.vn, ex: c.ex, img: img(c.key || ''), emo: c.emo, say: c.say }));

function knownBtn(id) { const on = !!A.P().known[id]; return `<button class="known" data-known="${esc(id)}" aria-pressed="${on}">${on ? '⭐ Bé biết rồi' : '☆ Bé biết?'}</button>`; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-known]'); if (!b) return; e.stopPropagation();
  const P = A.P(), id = b.dataset.known; if (P.known[id]) delete P.known[id]; else { P.known[id] = 1; A.addXP(2); }
  A.save(); const on = !!P.known[id]; b.setAttribute('aria-pressed', on); b.textContent = on ? '⭐ Bé biết rồi' : '☆ Bé biết?';
  const pic = b.closest('.pic'); if (pic) pic.classList.toggle('on', on); A.checkBadges();
});

/* ---------- Bé 1–6 tuổi ---------- */
A.route('be', async (view, args) => {
  await A.needKids();
  const stages = D.kids.stages.filter(s => s.no < 3); const S = stages.find(s => String(s.no) === (args[0] || '1')) || stages[0];
  A.remember('be-' + S.no, 'Bé ' + S.title.replace(/^\S+\s/, ''));
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: S.title.replace(/^\S+\s/, ''), sub: S.sub,
    actions: `<div class="seg">${stages.map(s => `<button onclick="location.hash='be-${s.no}'" aria-pressed="${s === S}">${esc(s.title.split('·')[0].replace(/^\S+\s/, ''))}</button>`).join('')}</div>` });
  let html = `<details class="panel"><summary><b>Mẹo cho bố mẹ</b></summary><ul>${(S.tips || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`;
  S.blocks.forEach((bl, bi) => {
    const t = bl.kind === 'G' ? `${esc(bl.vn)} · ${esc(bl.en)}` : TITLE[bl.kind] || '';
    if (bl.kind === 'R') {
      html += `<div class="sec"><h2>${t}</h2></div><div class="grid">${bl.items.map(r => { const key = RHK(r[0]); const ln = (D.kids.rh_links || {})[key]; return `<div class="card"><span class="tab"></span>${img('rh:' + r[0]) ? `<img src="${A.src(img('rh:' + r[0]))}" alt="" style="width:100%;max-height:150px;object-fit:contain">` : ''}<h3>${esc(r[0])} ${A.spk(r[1].replace(/ \/ /g, '. '))}</h3><div style="white-space:pre-line">${esc(r[1].replace(/ \/ /g, '\n'))}</div><div class="mute">${esc(r[2])}</div><div class="foot"><span>${esc(r[3] || '')}</span>${ln && /^https:/.test(ln[0]) ? `<a href="${esc(ln[0])}" target="_blank" rel="noopener">Nghe hát ›</a>` : ''}</div></div>`; }).join('')}</div>`;
      return;
    }
    const cs = blockCards(S.no, bi, bl);
    html += `<div class="sec"><h2>${t}</h2><button class="btn sm soft" data-cards="${bi}">Ôn bằng thẻ</button><button class="btn sm ghost" data-play="${bi}">${A.ic('game')} Chơi</button></div>`;
    if (bl.kind === 'SW') html += `<div class="row">${cs.map(c => `<button class="known" style="font-size:18px;min-height:46px;padding:0 16px" data-say="${esc(c.w)}" title="${esc(c.vn)}">${esc(c.w)}</button>`).join('')}</div><p class="mute">Bấm từ để nghe. Bé đọc to từng từ — khi bé nhìn là đọc được ngay thì từ đó đã thuộc.</p>`;
    else html += `<div class="pics">${cs.map(c => `<div class="pic${A.P().known[c.id] ? ' on' : ''}" data-say="${esc(c.say || c.w)}">${c.big ? `<div style="font-size:30px;font-weight:800;color:var(--zi)">${esc(c.big)}</div>` : ''}${picHtml(c.key, c.emo)}<b${c.sentence ? ' style="font-size:17px"' : ''}>${esc(c.w)}</b><span>${esc(c.vn)}</span>${c.ex && !c.sentence ? `<span style="font-size:13px">${esc(c.ex)}</span>` : ''}${knownBtn(c.id)}</div>`).join('')}</div>`;
  });
  b.innerHTML = html;
  b.onclick = e => {
    const c = e.target.closest('[data-cards]'), p = e.target.closest('[data-play]');
    if (c) { const bi = +c.dataset.cards; A.modalCards(asCards(blockCards(S.no, bi, S.blocks[bi]))); }
    if (p) { const bi = +p.dataset.play; A.kidGame(view, blockCards(S.no, bi, S.blocks[bi]).map(x => ({ w: x.w, vn: x.vn, img: img(x.key || ''), emo: x.emo, say: x.say })), '#be-' + S.no); }
  };
});
function RHK(title) { return (D.kids.rh_key || {})[title] || ''; }

/* thẻ ghi nhớ trong hộp thoại */
A.modalCards = function (cards) {
  A.modal('<div class="row" style="justify-content:flex-end"><button class="btn sm ghost" data-close>Đóng</button></div><div id="mc"></div>', box => A.cards($('#mc', box), cards, { newLimit: A.S().newPerDay }));
};

/* ---------- Thiếu nhi 7–10 ---------- */
let _jr = null;
function jrThemes() {
  if (_jr) return _jr; const S = D.kids.stages.find(s => s.no === 3); const K = S.blocks.find(b => b.kind === 'K');
  const map = new Map(); K.items.forEach(x => { if (!map.has(x[0])) map.set(x[0], { vn: x[0], en: x[1], items: [] }); map.get(x[0]).items.push({ lvl: x[2], word: x[3], vn: x[4], emo: x[5], ex: x[6] }); });
  return (_jr = [...map.values()]);
}
/* 3.2.0: kho từ của bé theo cấp Starters(0) / Movers(1) / Flyers(2) */
A.kidPool = idx => {
  const out = [], LI = { S: 0, M: 1, F: 2 };
  if (idx <= 1) { const S1 = D.kids.stages.find(s => s.no === 1); S1.blocks.forEach((b, bi) => { if (b.kind === 'G') blockCards(1, bi, b).forEach(c => out.push({ id: c.id, w: c.w, vn: c.vn, emo: c.emo, ex: c.ex, cur: idx <= 0 })); }); }
  if (idx < 0) { const S2 = D.kids.stages.find(s => s.no === 2); S2 && S2.blocks.forEach((b, bi) => { if (b.kind === 'NUM' || b.kind === 'ABC') blockCards(2, bi, b).forEach(c => out.push({ id: c.id, w: c.w, vn: c.vn, emo: c.emo || '', ex: c.ex, cur: true })); }); }
  jrThemes().forEach((th, ti) => th.items.forEach((x, i) => { const L = LI[x.lvl] ?? 0; if (L <= idx) out.push({ id: `k:j.${ti}.${i}`, w: x.word, vn: x.vn, emo: x.emo, ex: x.ex, cur: L === idx }); }));
  (D.kids.cam || []).forEach((c, ci) => { if (ci <= idx) c.words.forEach((w, i) => out.push({ id: `k:c.${ci}.${i}`, w: w[1], vn: w[2], emo: w[3], ex: w[4], cur: ci === idx })); });
  const seen = new Set(); return out.filter(x => { const k = x.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
};
const LV = { S: ['Starters', '#16a34a'], M: ['Movers', '#0891b2'], F: ['Flyers', '#7c3aed'] };
A.route('jr', async (view, args) => {
  await A.needKids(); const TH = jrThemes(), S = D.kids.stages.find(s => s.no === 3), P = A.P();
  if (args[0] === 'p') return jrPatterns(view, S);
  if (args[0] != null) return jrTheme(view, TH, +args[0]);
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: 'Thiếu nhi 7–10 tuổi', sub: S.sub });
  b.innerHTML = `<details class="panel"><summary><b>Gợi ý học</b></summary><ul>${S.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>
  <div class="grid">${TH.map((t, ti) => { const n = t.items.filter((x, i) => P.known[`k:j.${ti}.${i}`]).length; return `<a class="card" href="#jr-${ti}"><span class="tab"></span><div style="font-size:34px">${esc(t.items.slice(0, 3).map(x => x.emo).join(''))}</div><h3>${esc(t.vn)}</h3><span class="en">${esc(t.en)} · ${t.items.length} từ</span><div class="foot">${A.bar(n, t.items.length)}<span>${n}/${t.items.length}</span></div></a>`; }).join('')}
  <a class="card" href="#jr-p"><span class="tab"></span><div style="font-size:34px">💬</div><h3>Mẫu câu</h3><span class="en">25 mẫu câu Starters → Flyers · nghe và nói theo</span></a></div>`;
});
function jrTheme(view, TH, ti) {
  const t = TH[ti]; if (!t) return A.go('jr'); A.remember('jr-' + ti, 'Thiếu nhi · ' + t.vn);
  const cs = t.items.map((x, i) => ({ id: `k:j.${ti}.${i}`, w: x.word, vn: x.vn, ex: x.ex, img: img('jr:' + x.word), emo: x.emo }));
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['jr', 'Thiếu nhi']], title: t.vn + ' · ' + t.en, sub: `${t.items.length} từ · Starters → Movers → Flyers`,
    actions: `<button class="btn soft" data-m="cards">Ôn bằng thẻ</button><button class="btn soft" data-m="type">✍ Gõ chữ</button><button class="btn soft" data-m="quiz">Đố vui</button><button class="btn ghost" data-m="game">${A.ic('game')} Chơi</button>` });
  const list = () => {
    b.innerHTML = `<div class="pics">${cs.map((c, i) => { const lv = LV[t.items[i].lvl] || ['', '#888']; return `<div class="pic${A.P().known[c.id] ? ' on' : ''}" data-say="${esc(c.w)}"><span class="chip" style="position:absolute;top:8px;left:8px;background:${lv[1]};color:#fff">${lv[0]}</span>${c.img ? `<img src="${A.src(c.img)}" alt="" loading="lazy">` : `<div class="emo">${esc(c.emo)}</div>`}<b>${esc(c.w)}</b><span>${esc(c.vn)}</span><span style="font-size:13px">${esc(c.ex)} </span>${knownBtn(c.id)}</div>`; }).join('')}</div>`;
  };
  list();
  view.querySelector('.hd').onclick = e => {
    const m = e.target.closest('[data-m]'); if (!m) return;
    if (m.dataset.m === 'cards') A.modalCards(cs);
    if (m.dataset.m === 'game') A.kidGame(view, cs, '#jr-' + ti);
    if (m.dataset.m === 'quiz') { const items = cs.map(c => { const opts = A.shuffle([c.w, ...A.pick(cs.filter(x => x !== c), 3).map(x => x.w)]); return { k: 'MC', q: `${c.emo} “${c.vn}” là từ nào?`, opts: opts.map((o, i) => `${'ABCD'[i]}) ${o}`), ans: 'ABCD'[opts.indexOf(c.w)] }; }); b.innerHTML = '<div id="qz"></div>'; A.quiz($('#qz', b), A.shuffle(items).slice(0, 10), { id: 'jrq:' + ti, xpEach: 4 }); }
    if (m.dataset.m === 'type') typing(b, cs, ti);
  };
}
/* gõ chữ: nhìn hình + nghĩa, gõ từ tiếng Anh */
function typing(b, cs, ti) {
  const q = A.shuffle(cs); let i = 0, ok = 0;
  const draw = () => {
    if (i >= q.length) { A.addXP(10); b.innerHTML = `<div class="result"><div class="big">${ok}/${q.length}</div><p>Giỏi quá! Bé đã gõ đúng ${ok} từ.</p><button class="btn" onclick="App.render()">Xem lại chủ đề</button></div>`; return; }
    const c = q[i];
    b.innerHTML = `<div style="max-width:520px;margin:0 auto;text-align:center"><div class="prog-top"><span>${i + 1}/${q.length}</span>${A.bar(i, q.length)}</div>${c.img ? `<img src="${A.src(c.img)}" alt="" style="width:140px;height:140px">` : `<div style="font-size:90px">${esc(c.emo)}</div>`}<div class="big-q" style="font-size:26px">${esc(c.vn)}</div>
      <form id="tf" class="row" style="justify-content:center"><input type="text" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-size:24px;text-align:center;width:min(100%,300px)" placeholder="${esc(c.w[0])}${'_ '.repeat(c.w.length - 1)}" aria-label="Gõ từ tiếng Anh"><button class="btn">OK</button></form>
      <div class="row" style="justify-content:center;margin-top:10px">${A.spk(c.w, null, 'Nghe gợi ý')}<button class="btn sm ghost" id="skip">Bỏ qua</button></div><div id="fb" class="fb" style="font-size:18px"></div></div>`;
    const inp = $('#ti', b); inp.focus();
    $('#tf', b).onsubmit = e => {
      e.preventDefault(); const right = A.normEN(inp.value) === A.normEN(c.w);
      $('#fb', b).className = 'fb ' + (right ? 'ok' : 'bad'); $('#fb', b).innerHTML = right ? '✔ Đúng rồi!' : `✘ Từ đúng: <b>${esc(c.w)}</b>`;
      A.say(c.w); if (right) { ok++; A.addXP(3); A.P().known[c.id] = 1; A.save(); }
      setTimeout(() => { i++; draw(); }, right ? 900 : 1800);
    };
    $('#skip', b).onclick = () => { i++; draw(); };
  };
  draw();
}
function jrPatterns(view, S) {
  const P = S.blocks.find(b => b.kind === 'PAT');
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['jr', 'Thiếu nhi']], title: 'Mẫu câu thiếu nhi', sub: 'Nghe → nói theo → bấm micro để máy chấm phát âm.' });
  b.innerHTML = `<div class="words">${P.items.map((x, i) => { const lv = LV[x[0]] || ['', '#888']; const f = img('pat:' + x[1]); return `<div class="wrow">${f ? `<img src="${A.src(f)}" alt="" style="width:64px;height:64px">` : `<div style="font-size:40px">${esc(x[4])}</div>`}<div><span class="chip" style="background:${lv[1]};color:#fff">${lv[0]}</span><div class="w" style="margin-top:4px">${esc(x[1])}</div><div class="vn">${esc(x[2])}</div><div class="ex"><b>${esc(x[3])}</b></div><div data-out="${i}" class="said"></div></div><div class="row" style="flex-direction:column">${A.spk(x[3])}<button class="spk" data-mic="${i}" aria-label="Nói thử">${A.ic('mic')}</button></div></div>`; }).join('')}</div>`;
  b.onclick = e => { const m = e.target.closest('[data-mic]'); if (m) A.sayCheck($(`[data-out="${m.dataset.mic}"]`, b), P.items[+m.dataset.mic][3]); };
}

/* ---------- SGK Tiểu học 1–5 ---------- */
A.route('sgk', async (view, args) => {
  await A.needKids(); const G = D.kids.sgk, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em']], title: 'SGK Tiểu học lớp 1–5', sub: 'Bám chương trình Global Success: từ vựng, mẫu câu và bài tập tự chấm cho từng Unit. Bài tập biên soạn mới, không chép sách.' });
    b.innerHTML = `<div class="grid">${G.map((g, gi) => { const n = g.units.filter((u, ui) => P.done[`sgk:${gi}.${ui}`]).length; return `<a class="card" href="#sgk-${gi}"><span class="tab"></span><h3>${esc(g.vn)}</h3><span class="en">${esc(g.note)}</span><div class="foot">${A.bar(n, g.units.length)}<span>${n}/${g.units.length}</span></div></a>`; }).join('')}</div>`;
    return;
  }
  const gi = +args[0], g = G[gi]; if (!g) return A.go('sgk');
  if (args[1] == null) {
    const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['sgk', 'SGK Tiểu học']], title: g.vn, sub: g.note });
    b.innerHTML = `<div class="grid">${g.units.map((u, ui) => { const d = P.done[`sgk:${gi}.${ui}`]; return `<a class="card" href="#sgk-${gi}-${ui}"><span class="tab"></span><span class="chip ${u.kind === 'R' ? 'gray' : ''}">${u.kind === 'R' ? 'Ôn tập' : 'Unit ' + u.no}</span><h3>${esc(u.en)}</h3><span class="en">${esc(u.vn)}</span><div class="foot"><span>${u.words.length} từ · ${u.items.length} câu</span>${d ? `<span class="chip ok">${d.best}/${d.total}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const ui = +args[1], u = g.units[ui]; if (!u) return A.go('sgk-' + gi);
  A.remember(`sgk-${gi}-${ui}`, `${g.vn} · ${u.en}`);
  const b = A.page(view, { crumbs: [['home', 'Trang chủ'], ['kids', 'Trẻ em'], ['sgk', 'SGK Tiểu học'], ['sgk-' + gi, g.vn]], title: (u.kind === 'R' ? 'Ôn tập: ' : `Unit ${u.no}: `) + u.en, sub: u.vn });
  b.innerHTML = `${u.words.length ? `<div class="sec"><h2>📚 Từ vựng</h2><button class="btn sm soft" id="uc">Ôn bằng thẻ</button></div><div class="row">${u.words.map(w => `<button class="known" style="font-size:16px;min-height:44px;padding:0 14px" data-say="${esc(w[0])}"><b>${esc(w[0])}</b>&nbsp;· ${esc(w[1])}</button>`).join('')}</div>` : ''}
    ${u.pats.length ? `<div class="sec"><h2>🗣 Mẫu câu</h2></div><div class="words">${u.pats.map((p, i) => `<div class="wrow">${A.spk(p[0])}<div><div class="w" style="font-size:17px">${esc(p[0])}</div><div class="vn">${esc(p[1])}</div><div class="said" data-o="${i}"></div></div><button class="spk" data-mic="${i}" aria-label="Nói thử">${A.ic('mic')}</button></div>`).join('')}</div>` : ''}
    <div class="sec"><h2>✏️ Bài tập</h2></div><div id="qz"></div>`;
  A.quiz($('#qz', b), u.items, { id: `sgk:${gi}.${ui}`, xpEach: 4 });
  const uc = $('#uc', b); if (uc) uc.onclick = () => A.modalCards(u.words.map((w, i) => ({ id: `k:s${gi}.${ui}.${i}`, w: w[0], vn: w[1] })));
  b.addEventListener('click', e => { const m = e.target.closest('[data-mic]'); if (m) A.sayCheck($(`[data-o="${m.dataset.mic}"]`, b), u.pats[+m.dataset.mic][0]); });
});
})();
