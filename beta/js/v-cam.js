/* Khu Trẻ em 2.0: lộ trình Cambridge Starters · Movers · Flyers (từ vựng theo cấp, cấu trúc, đề luyện 3 kỹ năng). Nội dung tự soạn theo khung cấp độ, không chép đề Cambridge. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const CR = [['home', 'Trang chủ'], ['kids', 'Trẻ em']];
const img = key => D.kids.img[key] || '';

/* từ theo cấp: thẻ Thiếu nhi có nhãn cấp + từ bổ sung của cấp */
function levelWords(L) {
  const S3 = D.kids.stages.find(s => s.no === 3), K = S3.blocks.find(b => b.kind === 'K');
  const themes = []; const idx = new Map();
  K.items.forEach(x => { if (!idx.has(x[0])) { idx.set(x[0], themes.length); themes.push(x[0]); } });
  const pos = {}; const out = [];
  K.items.forEach(x => { const ti = idx.get(x[0]); pos[ti] = (pos[ti] || 0); const i = pos[ti]++; if (x[2] === L.key) out.push({ id: `k:j.${ti}.${i}`, th: x[0], w: x[3], vn: x[4], emo: x[5], ex: x[6], img: img('jr:' + x[3]) }); });
  const li = D.kids.cam.indexOf(L);
  L.words.forEach((x, i) => out.push({ id: `k:c.${li}.${i}`, th: x[0], w: x[1], vn: x[2], emo: x[3], ex: x[4], img: '', isNew: true }));
  return out;
}
A.camCard = id => { const p = id.slice(4).split('.').map(Number); const L = D.kids.cam && D.kids.cam[p[0]]; const x = L && L.words[p[1]]; return x ? { id, w: x[1], vn: x[2], ex: x[4], emo: x[3] } : null; };

A.route('cam', async (view, args) => {
  await A.needKids(); const C = D.kids.cam, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Lộ trình Cambridge cho bé', sub: 'Ba cấp Starters → Movers → Flyers theo khung Cambridge English cho trẻ em (Pre A1 → A2). Mỗi cấp có từ vựng, cấu trúc câu và đề luyện 3 kỹ năng.' });
    b.innerHTML = `<div class="grid">${C.map(L => { const ws = levelWords(L), n = ws.filter(w => P.known[w.id]).length, d = P.done['cam:' + L.key]; return `<a class="card" href="#cam-${L.key}"><span class="tab" style="background:${L.color}"></span><div style="font-size:34px">${L.emo}</div><h3>${esc(L.vn)} · ${esc(L.name)}</h3><span class="en">${esc(L.cefr)} · ${esc(L.age)}</span><div class="foot">${A.bar(n, ws.length)}<span>${n}/${ws.length} từ</span>${d ? `<span class="chip ok">Đề ${d.best}/${d.total}</span>` : ''}</div></a>`; }).join('')}</div>
      <details class="panel" style="margin-top:14px"><summary><b>Bé nên học cấp nào?</b></summary><ul>
      <li><b>Starters</b>: bé mới học 1–2 năm, biết chữ cái, đếm, gọi tên đồ vật quen thuộc.</li>
      <li><b>Movers</b>: bé đọc được câu ngắn, kể được việc hằng ngày, bắt đầu dùng quá khứ.</li>
      <li><b>Flyers</b>: bé đọc truyện ngắn, viết được vài câu, nói về kế hoạch và trải nghiệm.</li>
      <li>Thử làm đề luyện của cấp: đúng từ 80% trở lên thì chuyển cấp tiếp theo.</li></ul></details>
      <p class="mute">Cambridge, Pre A1 Starters, A1 Movers và A2 Flyers là tên các bài thi của Cambridge University Press & Assessment. Lingo Engo không liên kết với Cambridge; từ vựng, câu và đề luyện ở đây do tác giả tự soạn theo khung cấp độ.</p>`;
    return;
  }
  const L = C.find(x => x.key === args[0]); if (!L) return A.go('cam');
  const tab = args[1] || 'w'; A.remember(`cam-${L.key}`, 'Cambridge · ' + L.name);
  const b = A.page(view, { crumbs: CR.concat([['cam', 'Cambridge']]), title: `${L.emo} ${L.name}`, sub: `${L.cefr} · ${L.age}`,
    actions: `<div class="seg">${[['w', 'Từ vựng'], ['g', 'Cấu trúc'], ['t', 'Đề luyện'], ['s', 'Nói']].map(([k, t]) => `<button onclick="location.hash='cam-${L.key}-${k}'" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>` });
  const info = `<details class="panel"><summary><b>Bài thi ${esc(L.name)} gồm những gì?</b></summary><div class="scroll"><table><tbody>${L.papers.map(p => `<tr><td><b>${esc(p[0])}</b></td><td>${esc(p[1])}</td><td>${esc(p[2])}</td></tr>`).join('')}</tbody></table></div><p><b>Sau cấp này bé có thể:</b></p><ul>${L.can.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>`;
  if (tab === 'w') {
    const ws = levelWords(L); const groups = {}; ws.forEach(w => (groups[w.th] = groups[w.th] || []).push(w));
    b.innerHTML = `${info}<div class="row" style="margin:10px 0"><button class="btn soft" id="allc">Ôn tất cả bằng thẻ (${ws.length})</button><button class="btn ghost" id="game">${A.ic('game')} Chơi</button></div>
      ${Object.entries(groups).map(([th, list]) => `<div class="sec"><h2>${esc(th)}</h2></div><div class="pics">${list.map(c => `<div class="pic${P.known[c.id] ? ' on' : ''}" data-say="${esc(c.w)}">${c.isNew ? '<span class="chip" style="position:absolute;top:8px;left:8px">mới</span>' : ''}${c.img ? `<img src="${A.src(c.img)}" alt="" loading="lazy">` : `<div class="emo">${esc(c.emo)}</div>`}<b>${esc(c.w)}</b><span>${esc(c.vn)}</span><span style="font-size:13px">${esc(c.ex)}</span><button class="known" data-known="${esc(c.id)}" aria-pressed="${!!P.known[c.id]}">${P.known[c.id] ? '⭐ Bé biết rồi' : '☆ Bé biết?'}</button></div>`).join('')}</div>`).join('')}`;
    $('#allc', b).onclick = () => A.modalCards(ws.map(c => ({ id: c.id, w: c.w, vn: c.vn, ex: c.ex, img: c.img, emo: c.emo })));
    $('#game', b).onclick = () => A.kidGame(view, ws.map(c => ({ w: c.w, vn: c.vn, img: c.img, emo: c.emo })), '#cam-' + L.key);
    return;
  }
  if (tab === 'g') {
    b.innerHTML = `${info}<div class="words">${L.grammar.map((g, i) => `<div class="wrow">${A.spk(g[2])}<div><div class="w" style="font-size:17px">${esc(g[0])}</div><div class="vn">${esc(g[1])}</div><div class="ex"><b>${esc(g[2])}</b></div><div class="said" data-o="${i}"></div></div><button class="spk" data-mic="${i}" aria-label="Nói thử">${A.ic('mic')}</button></div>`).join('')}</div>`;
    b.onclick = e => { const m = e.target.closest('[data-mic]'); if (m) A.sayCheck($(`[data-o="${m.dataset.mic}"]`, b), L.grammar[+m.dataset.mic][2]); };
    return;
  }
  if (tab === 's') {
    b.innerHTML = `${info}<p class="mute">Giám khảo hỏi, bé trả lời. Bấm 🔊 nghe câu hỏi, bấm 🎙 để bé nói, rồi mở câu trả lời mẫu để so.</p>${L.test.spk.map((q, i) => `<div class="q"><div class="qt" style="font-size:19px">${esc(q[0])} ${A.spk(q[0], 'F', 'Nghe câu hỏi')}</div><div class="row"><button class="spk" data-mic="${i}" aria-label="Bé nói">${A.ic('mic')}</button><details><summary>Câu trả lời mẫu</summary><p><b>${esc(q[1])}</b> ${A.spk(q[1])}</p></details></div><div class="said" data-o="${i}"></div></div>`).join('')}`;
    b.onclick = e => { const m = e.target.closest('[data-mic]'); if (m) A.sayCheck($(`[data-o="${m.dataset.mic}"]`, b), L.test.spk[+m.dataset.mic][1]); };
    return;
  }
  /* đề luyện: nghe (máy đọc) + đọc viết, chấm chung */
  const T = L.test, items = [];
  T.lis.forEach((p, pi) => { items.push({ kind: 'H', q: `🎧 LISTENING · ${p.title}` }); items.push(...p.items); });
  items.push(...T.rw);
  b.innerHTML = `${info}<div class="panel"><h3>🎧 Phần nghe</h3><p class="mute">Bấm nghe từng phần (được nghe 2 lần như thi thật), rồi làm câu hỏi bên dưới.</p>${T.lis.map((p, pi) => `<div class="row" style="margin:6px 0"><button class="btn sm" data-play="${pi}">${A.ic('play')} ${esc(p.title.split('·')[0])}</button><button class="btn sm ghost" data-stop>${A.ic('stop')} Dừng</button><span class="mute" data-n="${pi}"></span><details><summary>Lời đọc</summary>${p.lines.map(l => `<div><b>${esc(l.name)}:</b> ${esc(l.text)}</div>`).join('')}</details></div>`).join('')}</div><div id="qz"></div>`;
  const plays = {};
  b.addEventListener('click', e => {
    const pl = e.target.closest('[data-play]'); if (pl) { const pi = +pl.dataset.play; plays[pi] = (plays[pi] || 0) + 1; $(`[data-n="${pi}"]`, b).textContent = `Lượt nghe: ${plays[pi]}`; A.sayLines(T.lis[pi].lines.map(l => ({ text: l.text, g: l.g }))); }
    if (e.target.closest('[data-stop]')) A.stopLines();
  });
  A.quiz($('#qz', b), items, { id: 'cam:' + L.key, xpEach: 4 });
});
})();
