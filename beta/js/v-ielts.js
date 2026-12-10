/* Khu IELTS: Listening, Reading (tính band, hẹn giờ), Writing Task 1–2 (AI chấm), Speaking (luyện nói), Collocation – Idiom. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $, $$ } = A;
const CR = [['home', 'Trang chủ'], ['ielts', 'IELTS']];
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function timer(el, mins) {
  let left = mins * 60, run = false, h = 0;
  el.innerHTML = `<span class="timer" data-t>${fmt(left)}</span> <button class="btn sm ghost" data-go>Bắt đầu giờ</button>`;
  const t = $('[data-t]', el), b = $('[data-go]', el);
  b.onclick = () => { run = !run; b.textContent = run ? 'Tạm dừng' : 'Tiếp tục'; clearInterval(h); if (run) h = setInterval(() => { if (!el.isConnected) return clearInterval(h); left = Math.max(0, left - 1); t.textContent = fmt(left); if (!left) { clearInterval(h); A.toast('⏰ Hết giờ!'); t.style.color = 'var(--bad)'; } }, 1000); };
}

/* ---------- IELTS Reading ---------- */
A.route('ir', async (view, args) => {
  await A.need('ielts'); const IR = D.ielts.ir, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'IELTS Reading', sub: 'Mỗi bộ gồm 3 bài đọc, 40 câu, 60 phút như thi thật. Nộp bài để xem band.' });
    b.innerHTML = `<div class="grid">${IR.map((s, i) => { const d = P.done['ir:' + i]; return `<a class="card" href="#ir-${i}"><span class="tab"></span><h3>${esc(s.name)}</h3><span class="en">${esc(s.note)}</span><div class="foot"><span>${s.parts.map(p => esc(p.en)).join(' · ')}</span>${d ? `<span class="chip ok">${d.best}/${d.total} · band ${(d.band || 0).toFixed(1)}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const si = +args[0], s = IR[si]; if (!s) return A.go('ir'); A.remember('ir-' + si, 'IELTS Reading · ' + s.name);
  const b = A.page(view, { crumbs: CR.concat([['ir', 'Reading']]), title: s.name, sub: s.note, actions: '<div data-tm></div>' });
  timer($('[data-tm]', view), 60);
  const items = []; s.parts.forEach((p, pi) => { items.push({ kind: 'H', q: `READING PASSAGE ${pi + 1} · ${p.en}` }); items.push(...p.items); });
  b.innerHTML = `<div class="split"><div class="stick"><div class="seg" id="pp">${s.parts.map((p, i) => `<button data-p="${i}" aria-pressed="${i === 0}">Passage ${i + 1}</button>`).join('')}</div><div id="pas" style="margin-top:10px"></div></div><div id="qz"></div></div>`;
  const showP = i => { const p = s.parts[i]; $('#pas', b).innerHTML = `<h2>${esc(p.en)}</h2><p class="mute">${esc(p.vn)} · ${esc(p.extra)}</p><div class="passage">${p.paras.map(x => `<p>${/^[A-J]$/.test(x[0]) && p.paras.length > 1 ? `<span class="pl">${esc(x[0])}</span>` : ''}${esc(x[1])}</p>`).join('')}</div>`; $$('#pp button', b).forEach(x => x.setAttribute('aria-pressed', +x.dataset.p === i)); };
  $('#pp', b).onclick = e => { const x = e.target.closest('[data-p]'); if (x) showP(+x.dataset.p); }; showP(0);
  A.quiz($('#qz', b), items, { id: 'ir:' + si, xpEach: 3, band: n => A.band(D.ielts.band_read, n), bandTbl: D.ielts.band_read });
  /* chuyển bài đọc theo vị trí câu hỏi */
  $('#qz', b).addEventListener('focusin', e => { const hs = $$('.qh', b); const q = e.target.closest('.q'); if (!q) return; let pi = 0; hs.forEach((h, i) => { if (h.compareDocumentPosition(q) & 4) pi = i; }); showP(pi); });
});

/* ---------- IELTS Listening ---------- */
A.route('il', async (view, args) => {
  await A.need('ielts'); const IL = D.ielts.il, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'IELTS Listening', sub: 'Máy đọc lời thoại bằng giọng nam – nữ (giọng đọc của thiết bị). Thi thật chỉ nghe 1 lần — hãy thử như vậy.' });
    b.innerHTML = `<div class="grid">${IL.map((s, i) => { const d = P.done['il:' + i]; return `<a class="card" href="#il-${i}"><span class="tab"></span><h3>${esc(s.name)}</h3><span class="en">${esc(s.note)}</span><div class="foot"><span>${s.parts.length} Part</span>${d ? `<span class="chip ok">${d.best}/${d.total} · band ${(d.band || 0).toFixed(1)}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const si = +args[0], s = IL[si]; if (!s) return A.go('il'); A.remember('il-' + si, 'IELTS Listening · ' + s.name);
  const b = A.page(view, { crumbs: CR.concat([['il', 'Listening']]), title: s.name, sub: s.note });
  const items = []; s.parts.forEach((p, pi) => { items.push({ kind: 'H', q: `PART ${p.no} · ${p.en}` }); items.push(...p.items); });
  b.innerHTML = `<div class="split"><div class="stick">${s.parts.map((p, pi) => `<div class="panel"><h3>Part ${p.no}: ${esc(p.en)}</h3><p class="mute">${esc(p.vn)} · ${esc(p.extra)}</p><div class="row"><button class="btn sm" data-play="${pi}">${A.ic('play')} Nghe Part ${p.no}</button><button class="btn sm ghost" data-stop>${A.ic('stop')} Dừng</button><span class="mute" data-n="${pi}"></span></div><details style="margin-top:8px"><summary>Lời thoại (mở sau khi làm bài)</summary><div class="passage" style="font-size:15px;margin-top:8px">${p.lines.map((l, i) => `<p data-l="${pi}-${i}"><span class="pl">${esc(l.name)}:</span>${esc(l.text)}</p>`).join('')}</div></details></div>`).join('')}</div><div id="qz"></div></div>`;
  const plays = {};
  b.querySelector('.stick').onclick = e => {
    const pl = e.target.closest('[data-play]'); if (pl) { const pi = +pl.dataset.play; plays[pi] = (plays[pi] || 0) + 1; $(`[data-n="${pi}"]`, b).textContent = `Lượt nghe: ${plays[pi]}`; A.sayLines(s.parts[pi].lines.map(l => ({ text: l.text, g: l.g })), i => $$(`[data-l^="${pi}-"]`, b).forEach(x => x.style.background = x.dataset.l === `${pi}-${i}` ? 'color-mix(in srgb,var(--z) 12%,transparent)' : '')); }
    if (e.target.closest('[data-stop]')) A.stopLines();
  };
  A.quiz($('#qz', b), items, { id: 'il:' + si, xpEach: 3, band: n => A.band(D.ielts.band_lis, n), bandTbl: D.ielts.band_lis });
});

/* ---------- Writing Task 1 / 2 ---------- */
['w1', 'w2'].forEach(key => A.route(key, async (view, args) => {
  await A.need('ielts'); const SEC = D.ielts[key], P = A.P(), task = key === 'w1' ? 1 : 2;
  const OV = SEC.find(x => x.kind === 'OV'), T = SEC.filter(x => x.kind !== 'OV');
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: `Writing Task ${task}`, sub: OV.N[0] });
    b.innerHTML = `<details class="panel" open><summary><b>${esc(OV.vn)}</b></summary>${OV.N.slice(1).map(n => `<p>${esc(n)}</p>`).join('')}</details>
      ${OV.L.length ? `<details class="panel"><summary><b>Mẫu câu & từ nối hay dùng (${OV.L.length})</b></summary><div class="scroll"><table class="stack"><thead><tr><th>Dùng khi</th><th>Mẫu câu</th><th>Nghĩa</th><th>Ví dụ</th></tr></thead><tbody>${OV.L.map(l => `<tr><td>${esc(l[0])}</td><td><b>${esc(l[1])}</b></td><td>${esc(l[2])}</td><td>${esc(l[3])} ${A.spk(l[3])}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
      <div class="grid">${T.map((t, i) => { const w = P.writing[`${key}:${i}`]; return `<a class="card" href="#${key}-${i}"><span class="tab"></span><span class="chip gray">${esc(t.code)}</span><h3>${esc(t.vn)}</h3><span class="en">${esc(t.en)}</span><div class="foot"><span>${esc(t.Q.slice(0, 80))}…</span>${w ? `<span class="chip ok">${w.ai && w.ai.overall ? 'AI: ' + w.ai.overall : 'đã viết'}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const ti = +args[0], t = T[ti]; if (!t) return A.go(key); const wid = `${key}:${ti}`; A.remember(`${key}-${ti}`, `Writing Task ${task} · ${t.vn}`);
  const b = A.page(view, { crumbs: CR.concat([[key, `Writing Task ${task}`]]), title: `${t.vn} · ${t.en}`, sub: `${task === 1 ? '20 phút · tối thiểu 150 từ' : '40 phút · tối thiểu 250 từ'}`, actions: '<div data-tm></div>' });
  timer($('[data-tm]', view), task === 1 ? 20 : 40);
  const W = P.writing[wid] || {};
  const data = t.DATA.length ? chartSVG(t) + `<details style="margin-top:8px"><summary>Bảng số liệu</summary>${chart(t)}</details>` : '';
  b.innerHTML = `<div class="split"><div class="stick"><div class="panel"><h3>Đề bài</h3><p style="font-size:17px">${esc(t.Q)}</p>${data}
      ${t.STEP.length ? `<ol>${t.STEP.map(s => `<li><b>${esc(s[0])}</b> — ${esc(s[1])}</li>`).join('')}</ol>` : ''}
      ${t.MAP.length ? `<div class="scroll"><table><thead><tr><th>Khu vực</th><th>Trước</th><th>Sau</th></tr></thead><tbody>${t.MAP.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</div>
      <details class="panel"><summary><b>Dàn ý gợi ý</b></summary><ul>${t.O.map(o => `<li>${esc(o)}</li>`).join('')}</ul></details>
      <details class="panel"><summary><b>Bài mẫu band 7+</b></summary>${t.M.map(m => `<p>${esc(m)}</p>`).join('')}<p>${A.spk(t.M.join(' '), null, 'Nghe bài mẫu')} <span class="mute">${t.M.join(' ').split(/\s+/).length} từ</span></p></details></div>
    <div><h3>Bài viết của bạn</h3><textarea class="essay" id="es" placeholder="Viết bài ở đây… (tự lưu)" spellcheck="true">${esc(W.text || '')}</textarea>
      <div class="row" style="justify-content:space-between;margin-top:8px"><span class="mute"><b id="wc">0</b> từ · mục tiêu ${task === 1 ? 150 : 250}</span><div class="row"><button class="btn" id="ai">✨ AI chấm bài</button><button class="btn ghost" id="self">Tự chấm</button></div></div>
      <div id="aiOut"></div></div></div>`;
  const es = $('#es', b), wc = $('#wc', b);
  const count = () => { const n = es.value.trim() ? es.value.trim().split(/\s+/).length : 0; wc.textContent = n; wc.style.color = n >= (task === 1 ? 150 : 250) ? 'var(--ok)' : ''; return n; };
  let st; es.oninput = () => { count(); clearTimeout(st); st = setTimeout(() => { P.writing[wid] = Object.assign(P.writing[wid] || {}, { text: es.value, at: A.dayKey() }); A.save(); A.checkBadges(); }, 600); };
  count(); if (W.ai) showAI($('#aiOut', b), W.ai);
  $('#self', b).onclick = () => selfGrade($('#aiOut', b), wid);
  $('#ai', b).onclick = async () => {
    const out = $('#aiOut', b), n = count();
    if (n < 50) return A.toast('Viết ít nhất 50 từ rồi hãy chấm');
    await A.prepAI();
    if (!A.aiKind()) { out.innerHTML = `<div class="note">Chưa có AI chấm bài trên trang này. Khi chạy web app trên hosting riêng, vào <a href="#caidat">Cài đặt</a> nhập khoá API Anthropic. Trong lúc đó bạn có thể <b>Tự chấm</b> theo tiêu chí.</div>`; return; }
    out.innerHTML = A.aiNote() + '<div class="panel">✨ AI đang đọc bài của bạn…</div>';
    const prompt = `You are a strict, experienced IELTS examiner. Grade this IELTS Academic Writing Task ${task} response using the official public band descriptors.
Task prompt: """${t.Q}"""${t.DATA.length ? `\nData: ${JSON.stringify(t.DATA)} (${t.UNIT})` : ''}
Candidate response (${n} words): """${es.value.slice(0, 6000)}"""
Reply ONLY with JSON (no markdown) in this shape, feedback text in Vietnamese:
{"overall": "6.5", "criteria": [{"name": "${task === 1 ? 'Task Achievement' : 'Task Response'}", "band": "6.0", "comment": "..."}, {"name": "Coherence & Cohesion", "band": "...", "comment": "..."}, {"name": "Lexical Resource", "band": "...", "comment": "..."}, {"name": "Grammatical Range & Accuracy", "band": "...", "comment": "..."}],
 "strengths": ["..."], "errors": [{"original": "...", "fix": "...", "why": "..."}], "improve": ["..."], "rewrite": "one improved paragraph of the candidate's own essay"}
Give at most 8 errors, most important first. Bands in 0.5 steps.${A.bandNote ? A.bandNote() : ''}`;
    try {
      const txt = await A.ask(prompt);
      const j = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
      P.writing[wid] = Object.assign(P.writing[wid] || {}, { text: es.value, ai: j, at: A.dayKey() }); A.save(); A.addXP(30); A.checkBadges();
      showAI(out, j);
    } catch (e) { out.innerHTML = `<div class="note">AI chưa chấm được: ${esc(A.aiMsg(e))}. Trong lúc đó bạn có thể <b>Tự chấm</b> theo tiêu chí.</div>`; if (e && e.code === 'need_login' && A.fireLogin) A.fireLogin(); }
  };
}));
function chartSVG(t) {
  const H = t.DATA[0], rows = t.DATA.slice(1), col = ['#be123c', '#2563eb', '#0d9488', '#ea580c', '#7c3aed', '#ca8a04'];
  const ser = H.slice(1).map((h, i) => ({ h, v: rows.map(r => +r[i + 1] || 0) }));
  const leg = `<div class="row" style="gap:14px;font-size:13px">${(t.code === 'PIE' ? rows.map((r, i) => [r[0], col[i % 6]]) : ser.map((s, i) => [s.h, col[i % 6]])).map(([n, c]) => `<span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c};margin-right:5px"></i>${esc(n)}</span>`).join('')}</div>`;
  const W = 520, Hh = 260, L = 40, B = 30, T = 12, R = 10, iw = W - L - R, ih = Hh - T - B;
  const mx = Math.max(...ser.flatMap(s => s.v), 1), nice = Math.ceil(mx / 5) * 5 || 5;
  const y = v => T + ih - ih * v / nice, grid = [0, .25, .5, .75, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${y(nice * f)}" y2="${y(nice * f)}" stroke="currentColor" opacity=".12"/><text x="${L - 6}" y="${y(nice * f) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".7">${+(nice * f).toFixed(1)}</text>`).join('');
  if (t.code === 'LINE') {
    const x = i => L + iw * i / Math.max(1, rows.length - 1);
    return `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;color:var(--ink)" role="img" aria-label="Biểu đồ đường">${grid}${rows.map((r, i) => `<text x="${x(i)}" y="${Hh - 10}" text-anchor="middle" font-size="11" fill="currentColor">${esc(r[0])}</text>`).join('')}${ser.map((s, k) => `<polyline fill="none" stroke="${col[k]}" stroke-width="3" points="${s.v.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>${s.v.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${col[k]}"/>`).join('')}`).join('')}</svg>${leg}`;
  }
  if (t.code === 'BAR') {
    const gw = iw / rows.length, bw = Math.min(28, gw * .8 / ser.length);
    return `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:auto;color:var(--ink)" role="img" aria-label="Biểu đồ cột">${grid}${rows.map((r, i) => `<text x="${L + gw * (i + .5)}" y="${Hh - 10}" text-anchor="middle" font-size="11" fill="currentColor">${esc(r[0])}</text>${ser.map((s, k) => `<rect x="${L + gw * (i + .5) - bw * ser.length / 2 + bw * k}" y="${y(s.v[i])}" width="${bw - 2}" height="${T + ih - y(s.v[i])}" rx="2" fill="${col[k]}"/>`).join('')}`).join('')}</svg>${leg}`;
  }
  if (t.code === 'PIE') {
    return `<div class="row" style="align-items:flex-start">${ser.map(s => { const tot = s.v.reduce((a, b) => a + b, 0) || 1; let a0 = -Math.PI / 2; return `<figure style="margin:0;text-align:center;flex:1;min-width:150px"><svg viewBox="-110 -110 220 220" style="width:100%;max-width:200px">${s.v.map((v, i) => { const a1 = a0 + 2 * Math.PI * v / tot, big = a1 - a0 > Math.PI ? 1 : 0, p = `M0 0 L${100 * Math.cos(a0)} ${100 * Math.sin(a0)} A100 100 0 ${big} 1 ${100 * Math.cos(a1)} ${100 * Math.sin(a1)}Z`, m = (a0 + a1) / 2; a0 = a1; return `<path d="${p}" fill="${col[i % 6]}" stroke="var(--paper)" stroke-width="2"/>${v / tot > .06 ? `<text x="${62 * Math.cos(m)}" y="${62 * Math.sin(m) + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${v}</text>` : ''}`; }).join('')}</svg><figcaption class="mute">${esc(s.h)}</figcaption></figure>`; }).join('')}</div>${leg}`;
  }
  return '';
}
function chart(t) {
  const H = t.DATA[0], rows = t.DATA.slice(1), nums = rows.flatMap(r => r.slice(1).map(Number)).filter(x => !isNaN(x)); const mx = Math.max(...nums, 1);
  const col = ['var(--red)', 'var(--blue)', '#0d9488', '#ea580c', '#7c3aed'];
  return `<div class="scroll"><table><thead><tr>${H.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r[0])}</b></td>${r.slice(1).map((c, i) => `<td class="num">${esc(c)}<div style="height:6px;border-radius:3px;background:${col[i % 5]};width:${Math.max(4, 100 * (+c || 0) / mx)}%;margin-left:auto"></div></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mute">Đơn vị: ${esc(t.UNIT || '')}</p>`;
}
function showAI(out, j) {
  const s = v => esc(v == null ? '' : v);
  out.innerHTML = `<div class="result" style="text-align:left"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Band ước tính</h2><div class="big">${s(j.overall)}</div></div>
    <div class="scroll"><table><tbody>${(j.criteria || []).map(c => `<tr><td><b>${s(c.name)}</b><br><span class="mute">${s(c.comment)}</span></td><td class="num" style="font-size:20px;font-weight:800">${s(c.band)}</td></tr>`).join('')}</tbody></table></div>
    ${(j.strengths || []).length ? `<h3>Điểm mạnh</h3><ul>${j.strengths.map(x => `<li>${s(x)}</li>`).join('')}</ul>` : ''}
    ${(j.errors || []).length ? `<h3>Lỗi cần sửa</h3>${j.errors.map(e => `<p><span style="color:var(--bad);text-decoration:line-through">${s(e.original)}</span><br><b style="color:var(--ok)">✔ ${s(e.fix)}</b><br><span class="mute">${s(e.why)}</span></p>`).join('')}` : ''}
    ${(j.improve || []).length ? `<h3>Để lên band</h3><ul>${j.improve.map(x => `<li>${s(x)}</li>`).join('')}</ul>` : ''}
    ${j.rewrite ? `<h3>Đoạn viết lại gợi ý</h3><p>${s(j.rewrite)}</p>` : ''}<p class="mute">Điểm do AI ước tính để tham khảo, không thay giám khảo thật.</p></div>`;
}
function selfGrade(out, wid) {
  const crit = D.ielts.crit, bands = ['4.0', '4.5', '5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'];
  out.innerHTML = `<div class="panel"><h3>Tự chấm theo 4 tiêu chí</h3>${crit.slice(0, 4).map((c, i) => `<p><b>${esc(c[0])}</b><br><span class="mute">Band 6: ${esc(c[2])} · Band 7: ${esc(c[3])}</span><br><select data-c="${i}">${bands.map(x => `<option${x === '6.0' ? ' selected' : ''}>${x}</option>`).join('')}</select></p>`).join('')}<h2>Trung bình: <span id="sg">6.0</span></h2></div>`;
  const calc = () => { const v = $$('[data-c]', out).map(x => +x.value); const avg = Math.floor(v.reduce((a, b) => a + b, 0) / 4 * 2 + 0.5) / 2; $('#sg', out).textContent = avg.toFixed(1); const P = A.P(); P.writing[wid] = Object.assign(P.writing[wid] || {}, { self: avg }); A.save(); };
  out.onchange = calc; calc();
}

/* ---------- Speaking ---------- */
A.speakAnswer = (...a) => speakAnswer(...a);
A.route('spk', async (view, args) => {
  await A.need('ielts'); const T = D.ielts.spk, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Speaking · từ vựng theo chủ đề', sub: 'Học từ vựng chủ đề, nghe câu trả lời mẫu, rồi tự trả lời qua micro: máy ghi lại lời bạn, đếm từ, tốc độ nói và AI nhận xét.' });
    b.innerHTML = `<div class="grid">${T.map((t, i) => { const q = t.rows.filter(r => /^P/.test(r[0])).length; return `<a class="card" href="#spk-${i}"><span class="tab"></span><h3>${esc(t.vn)}</h3><span class="en">${esc(t.en)}</span><div class="foot"><span>${q ? q + ' câu hỏi · ' : ''}${t.rows.filter(r => r[0] === 'V').length} từ</span>${P.done['spk:' + i] ? '<span class="chip ok">✓</span>' : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const ti = +args[0], t = T[ti]; if (!t) return A.go('spk'); A.remember('spk-' + ti, 'Speaking · ' + t.vn);
  const b = A.page(view, { crumbs: CR.concat([['spk', 'Speaking']]), title: t.vn, sub: t.en });
  const N = t.rows.filter(r => r[0] === 'N'), V = t.rows.filter(r => r[0] === 'V'), Q = t.rows.filter(r => /^P/.test(r[0]));
  b.innerHTML = `${N.length ? `<div class="panel">${N.map(n => `<p>${esc(n[1])}</p>`).join('')}</div>` : ''}
    ${V.length ? `<div class="sec"><h2>🔑 Từ vựng & idiom</h2><button class="btn sm soft" id="vc">Học thẻ</button></div><div class="words">${V.map(v => `<div class="wrow">${A.spk(v[1])}<div><span class="w" style="font-size:17px">${esc(v[1])}</span><div class="vn">${esc(v[2])}</div><div class="ex"><b>${esc(v[3] || '')}</b></div></div><span></span></div>`).join('')}</div>` : ''}
    ${Q.length ? `<div class="sec"><h2>❓ Câu hỏi & luyện nói</h2></div>${Q.map((q, i) => `<div class="q"><span class="chip">${q[0] === 'P1' ? 'Part 1' : q[0] === 'P2' ? 'Part 2 · 1 phút chuẩn bị, nói 1–2 phút' : 'Part 3'}</span><div class="qt" style="font-size:18px;margin-top:6px">${esc(q[1])} ${A.spk(q[1], 'M', 'Nghe câu hỏi')}</div>
      ${q[0] === 'P2' ? `<p class="mute">You should say: ${esc(q[2])}</p>` : ''}
      <div class="row"><button class="btn sm" data-rec="${i}">${A.ic('mic')} Trả lời</button><button class="btn sm ghost" data-ans="${i}">Xem câu trả lời mẫu</button></div><div data-o="${i}"></div><div data-a="${i}" hidden class="panel"></div></div>`).join('')}` : ''}`;
  const vc = $('#vc', b); if (vc) vc.onclick = () => A.modalCards(V.map((v, i) => ({ id: `c:s${ti}.${i}`, w: v[1], vn: v[2], ex: v[3] })));
  b.onclick = async e => {
    const a = e.target.closest('[data-ans]'), r = e.target.closest('[data-rec]');
    if (a) { const i = +a.dataset.ans, q = Q[i], box = $(`[data-a="${i}"]`, b); const ans = q[0] === 'P2' ? q[3] : q[2], tip = q[0] === 'P2' ? q[4] : q[3]; box.hidden = !box.hidden; box.innerHTML = `<p>${esc(ans || '')}</p>${tip ? `<p class="mute">💡 ${esc(tip)}</p>` : ''}${A.spk(ans || '', null, 'Nghe câu trả lời mẫu')}`; }
    if (r) speakAnswer($(`[data-o="${r.dataset.rec}"]`, b), Q[+r.dataset.rec], r, ti);
  };
});
async function speakAnswer(out, q, btn, ti) {
  if (!A.micKind()) { out.innerHTML = '<p class="mute">Trình duyệt này chưa cho dùng micro. Hãy mở web app trên Chrome / Edge / Safari (đã cài lên hosting) và cho phép micro, hoặc tự nói to rồi so với câu trả lời mẫu.</p>'; return; }
  const max = q[0] === 'P2' ? 120000 : 45000; const t0 = Date.now(); let live = '';
  btn.disabled = true; out.innerHTML = `<div class="panel">🎙 Đang ghi… nói thoải mái (tối đa ${max / 1000} giây). <button class="btn sm ghost" id="stopRec">Dừng</button><div id="live" class="mute"></div></div>`;
  $('#stopRec', out).onclick = () => A.stopListen();
  try {
    const said = await A.listen(t => { live = t; const l = $('#live', out); if (l) l.textContent = t; }, max);
    const text = said || live, secs = Math.max(1, (Date.now() - t0) / 1000), words = text ? text.split(/\s+/).length : 0, wpm = Math.round(words / secs * 60);
    const fill = (text.match(/\b(um+|uh+|er+|like|you know)\b/gi) || []).length;
    A.count('speak'); A.addXP(words >= 20 ? 10 : 3);
    const P = A.P(), dk = typeof ti === 'string' ? ti : 'spk:' + ti; if (!P.done[dk]) { P.done[dk] = { score: 1, total: 1, best: 1, at: A.dayKey() }; A.save(); }
    out.innerHTML = `<div class="panel"><p><b>Lời bạn:</b> ${esc(text || '(không nghe thấy)')}</p><div class="row"><span class="chip">${words} từ</span><span class="chip">${Math.round(secs)} giây</span><span class="chip">${wpm} từ/phút</span>${fill ? `<span class="chip gray">${fill} từ đệm</span>` : ''}</div>
      <p class="mute">${wpm < 90 ? 'Hơi chậm — tập nói liền mạch hơn (mục tiêu 110–150 từ/phút).' : wpm > 180 ? 'Hơi nhanh — chậm lại để phát âm rõ.' : 'Tốc độ tốt.'} ${q[0] === 'P1' && words < 25 ? 'Part 1 nên trả lời 2–4 câu: ý chính → lý do → ví dụ.' : ''}</p>
      ${words >= 8 ? '<button class="btn sm soft" data-fb>✨ AI nhận xét</button>' : ''}<div data-fbo></div></div>`;
    const fb = $('[data-fb]', out);
    if (fb) fb.onclick = async () => {
      await A.prepAI(); const o = $('[data-fbo]', out);
      if (!A.aiKind()) { o.innerHTML = '<p class="mute">Chưa có AI trên trang này (cần mở trong claude.ai hoặc nhập khoá API ở Cài đặt).</p>'; return; }
      o.innerHTML = '<p class="mute">✨ Đang nhận xét…</p>';
      try {
        const txt = await A.ask(`You are an IELTS Speaking examiner. Question (${q[0]}): "${q[1]}". The candidate's answer was transcribed by speech recognition (punctuation and small errors may come from the transcription): "${text.slice(0, 3000)}". Speaking time ${Math.round(secs)} s. In Vietnamese, give: estimated band (Fluency & Coherence, Lexical Resource, Grammar) as a short line; 3 concrete improvements; then a better band-7 version of the answer in English (60–100 words for Part 1/3, about 200 words for Part 2). Plain text, no markdown headings.${A.bandNoteSpk ? A.bandNoteSpk() : ''}`, t => { o.innerHTML = `<div class="ai">${esc(t)}</div>`; });
        o.innerHTML = `<div class="ai">${esc(txt)}</div>`;
      } catch (e) { o.innerHTML = `<p class="mute">AI chưa nhận xét được: ${esc(A.aiMsg(e))}.</p>`; if (e && e.code === 'need_login' && A.fireLogin) A.fireLogin(); }
    };
  } catch (e) { out.innerHTML = `<p class="mute">Không dùng được micro (${esc(e.message || e)}).</p>`; }
  btn.disabled = false;
}

/* ---------- Collocation – Idiom ---------- */
A.route('colo', async (view, args) => {
  await A.need('ielts'); const C = D.ielts.colo, P = A.P();
  if (args[0] == null) {
    const b = A.page(view, { crumbs: CR, title: 'Collocation – Idiom', sub: 'Cụm từ tự nhiên cho Speaking & Writing theo 20 chủ đề.' });
    b.innerHTML = `<div class="grid">${C.map((t, i) => { const n = t.items.filter((x, j) => A.srsGet(`c:${i}.${j}`)).length; return `<a class="card" href="#colo-${i}"><span class="tab"></span><h3>${esc(t.vn)}</h3><span class="en">${esc(t.en)}</span><div class="foot">${A.bar(n, t.items.length)}<span>${n}/${t.items.length}</span>${P.done['cq:' + i] ? `<span class="chip ok">${P.done['cq:' + i].best}/${P.done['cq:' + i].total}</span>` : ''}</div></a>`; }).join('')}</div>`;
    return;
  }
  const ci = +args[0], t = C[ci]; if (!t) return A.go('colo'); A.remember('colo-' + ci, 'Collocation · ' + t.vn);
  const cs = t.items.map((x, j) => ({ id: `c:${ci}.${j}`, w: x.ph, vn: x.vn, ex: x.ex, exvn: x.def }));
  const b = A.page(view, { crumbs: CR.concat([['colo', 'Collocation – Idiom']]), title: t.vn, sub: `${t.en} · ${t.items.length} cụm`, actions: `<button class="btn" data-m="cards">Học thẻ</button><button class="btn soft" data-m="quiz">Luyện tập</button>` });
  const list = () => { b.innerHTML = `<div class="words">${t.items.map(x => `<div class="wrow">${A.spk(x.ph)}<div><span class="w" style="font-size:17px">${esc(x.ph)}</span><div class="vn">${esc(x.vn)}</div><div class="ex">${esc(x.def)}</div><div class="ex"><b>${esc(x.ex)}</b> ${A.spk(x.ex)}</div></div><span></span></div>`).join('')}</div>`; };
  list();
  view.querySelector('.hd').onclick = e => {
    const m = e.target.closest('[data-m]'); if (!m) return;
    if (m.dataset.m === 'cards') A.cards(b, cs, { newLimit: A.S().newPerDay, back: 'colo-' + ci });
    else {
      const items = t.items.map(x => { const main = x.ph.split('/')[0].trim(); const re = new RegExp(main.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); if (re.test(x.ex)) return { k: 'GAP', q: x.ex.replace(re, '_____') + ` (${x.vn})`, ans: x.ph }; const opts = A.shuffle([x.ph, ...A.pick(t.items.filter(y => y !== x), 3).map(y => y.ph)]); return { k: 'MC', q: `“${x.vn}”`, opts: opts.map((o, j) => `${'ABCD'[j]}) ${o}`), ans: 'ABCD'[opts.indexOf(x.ph)] }; });
      b.innerHTML = '<div id="qz"></div>'; A.quiz($('#qz', b), A.shuffle(items).slice(0, 15), { id: 'cq:' + ci });
    }
  };
});
})();
