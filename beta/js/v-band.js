/* 3.4.0: mục tiêu band IELTS theo hồ sơ → số câu cần đúng, lộ trình, AI chấm Writing/Speaking theo mục tiêu. */
(function () {
'use strict';
const A = window.App, D = window.D, { esc, $ } = A;
const BANDS = ['5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5'];
A.BANDS = BANDS;
A.myBand = (P = A.P()) => P.band || null;
A.bandSelect = (id, cur) => `<select id="${id}"><option value="">Chưa đặt</option>${BANDS.map(b => `<option${b === cur ? ' selected' : ''}>${b}</option>`).join('')}</select>`;
/* số câu đúng cần để đạt band (bảng [raws, bands]) */
A.rawFor = (tbl, band) => { if (!tbl || !band) return null; const i = tbl[1].findIndex(x => +x >= +band); return i < 0 ? null : tbl[0][i]; };
A.bandGoalLine = (now, tbl) => {
  const g = A.myBand(); if (!g || now == null) return '';
  const need = A.rawFor(tbl, g), ok = +now >= +g;
  return `<p class="bandgoal ${ok ? 'ok' : ''}">🎯 Mục tiêu band ${esc(g)}${need != null ? ` (cần khoảng ${need}/40 câu đúng)` : ''}: ${ok ? 'đã đạt, giữ phong độ nhé!' : `còn thiếu ${(+g - +now).toFixed(1)} band.`}</p>`;
};
A.bandNote = () => { const g = A.myBand(); return g ? `\nThe candidate's target band is ${g}. Compare the estimate with this target and make the "improve" advice focus on exactly what is needed to reach band ${g}.` : ''; };
A.bandNoteSpk = () => { const g = A.myBand(); return g ? ` The candidate's target band is ${g}: say clearly how far the answer is from it and what to change to reach it.` : ''; };

function bandCard() {
  const P = A.P(), g = A.myBand(), I = D.ielts || {}, rR = A.rawFor(I.band_read, g), rL = A.rawFor(I.band_lis, g);
  const road = g && I.road ? I.road.map(r => [Math.abs(+((r[0].match(/\d\.\d/) || ['0'])[0]) - +g), r]).sort((a, c) => a[0] - c[0])[0][1] : null;
  const crit = g && I.crit ? I.crit.map(r => { const col = +g >= 8 ? 4 : +g >= 7 ? 3 : +g >= 6 ? 2 : 1; return [r[0], r[col]]; }) : [];
  return `<div class="bandcard">
    <div class="row" style="justify-content:space-between;align-items:center"><div><b>🎯 Mục tiêu band của ${esc(A.prof().name)}</b><small>App dùng mục tiêu này để báo số câu cần đúng và để AI chấm Writing, Speaking.</small></div><label class="row" style="gap:6px">Band ${A.bandSelect('bandSel', g)}</label></div>
    ${g ? `<div class="bandk"><div><b>${rL ?? '—'}/40</b><span>Listening cần đúng</span></div><div><b>${rR ?? '—'}/40</b><span>Reading cần đúng</span></div><div><b>${esc(g)}</b><span>Writing & Speaking</span></div></div>
    ${crit.length ? `<details><summary>Writing & Speaking ở band ${+g >= 8 ? '8' : +g >= 7 ? '7' : +g >= 6 ? '6' : '5'} cần gì</summary><ul>${crit.map(([n, c]) => `<li><b>${esc(n)}:</b> ${esc(c)}</li>`).join('')}</ul></details>` : ''}
    ${road ? `<details><summary>Lộ trình cho mục tiêu này</summary><ul><li><b>Listening:</b> ${esc(road[1])}</li><li><b>Reading:</b> ${esc(road[2])}</li><li><b>Writing:</b> ${esc(road[3])}</li><li><b>Speaking:</b> ${esc(road[4])}</li></ul></details>` : ''}` : '<p class="mute" style="margin:8px 0 0">Chọn band mục tiêu để xem cần đúng bao nhiêu câu và lộ trình phù hợp.</p>'}
  </div>`;
}
function setBand(v) { const P = A.P(); if (v) P.band = v; else delete P.band; A.save(); A.toast(v ? 'Mục tiêu band: ' + v : 'Đã bỏ mục tiêu band'); A.render(); }
/* lọc bài Đọc hiểu / Nghe hiểu theo cấp, mặc định theo trình độ hồ sơ */
let lvF = null;
function levelFilter(v) {
  const grid = $('.pb > .grid', v); if (!grid || $('.lvfilter', v)) return;
  const cards = [...grid.querySelectorAll(':scope > .card')], lvOf = c => ((c.querySelector('.chip.gray') || {}).textContent || '').trim();
  const lvls = ['A1', 'A2', 'B1', 'B2', 'C1'].filter(x => cards.some(c => lvOf(c) === x)); if (lvls.length < 2) return;
  const l = A.myLevel && A.myLevel(), mine = l && !l.kid ? l.cefr : l && l.kid ? 'A1' : null;
  if (lvF == null) lvF = mine && lvls.includes(mine) ? mine : '';
  const cnt = x => cards.filter(c => lvOf(c) === x).length;
  grid.insertAdjacentHTML('beforebegin', `<div class="seg lvfilter" role="group" aria-label="Lọc theo cấp"><button data-f="" aria-pressed="${!lvF}">Tất cả · ${cards.length}</button>${lvls.map(x => `<button data-f="${x}" aria-pressed="${lvF === x}">${x}${x === mine ? ' ✓' : ''} · ${cnt(x)}</button>`).join('')}</div>${mine ? `<p class="mute lvfnote">✓ là cấp hợp với trình độ của ${esc(A.prof().name)}.</p>` : ''}`);
  const apply = () => { cards.forEach(c => c.classList.toggle('zhid', !!lvF && lvOf(c) !== lvF)); v.querySelectorAll('.lvfilter button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === lvF))); };
  $('.lvfilter', v).onclick = e => { const b = e.target.closest('button'); if (!b) return; lvF = b.dataset.f; apply(); };
  apply();
}
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, v = $('#view');
    if ((n === 'read' || n === 'lis') && !(A.current.args || []).length) levelFilter(v);
    if (n === 'ielts' && !$('.bandcard', v)) {
      await A.need('ielts'); const anchor = $('.zswitch', v) || $('.hd', v);
      if (anchor) { anchor.insertAdjacentHTML('afterend', bandCard()); $('#bandSel', v).onchange = e => setBand(e.target.value); }
    }
    if (n === 'home' && A.myBand() && A.zoneOn && A.zoneOn('ielts')) { const s = $('.lvbar .lvsteps', v); if (s && !$('.bchip', v)) s.insertAdjacentHTML('afterbegin', `<a class="bchip" href="#ielts">🎯 Band mục tiêu ${esc(A.myBand())}</a>`); }
    if (n === 'hoso' && A.zoneOn && A.zoneOn('ielts') && !$('.bandrow', v)) {
      const z = $('.zbox', v); if (z) { z.insertAdjacentHTML('beforeend', `<label class="pfopt bandrow"><span><b>🎯 Mục tiêu band IELTS</b><small>Đề, bài mẫu và chấm điểm theo mục tiêu này</small></span>${A.bandSelect('bandSel2', A.myBand())}</label>`); $('#bandSel2', v).onchange = e => setBand(e.target.value); }
    }
  } catch (e) { console.warn(e); }
  return r;
};
})();
