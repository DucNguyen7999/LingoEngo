/* 4.0.0-beta.10: Từ vựng theo dịp lễ: 19 dịp × 24 từ đúng chủ đề, có emoji và câu ví dụ (data/festw.js, tự biên soạn).
   #lehoi: tất cả dịp (dịp đang diễn ra lên đầu) · #lehoi-<dịp>: thẻ từ, nghe từ / câu, thẻ lật, đố nhanh 10 câu (+XP).
   Từ đã thuộc lưu theo hồ sơ: P.fw[dịp] = [chỉ số từ]. Băng chào lễ trên trang chủ lấy 6 từ đổi theo ngày (A.festWordsToday). */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;
const FS = () => A.FESTS || [];
const fest = k => FS().find(f => f[0] === k);
const WS = k => ((window.D.festw || {})[k] || []);
const doy = () => { const d = new Date(), s = new Date(d.getFullYear(), 0, 0); return Math.floor((d - s) / 864e5); };
A.festWordsToday = (k, n = 6) => { const w = WS(k); if (!w.length) return []; const st = (doy() * n) % w.length; return Array.from({ length: Math.min(n, w.length) }, (_, i) => w[(st + i) % w.length]); };
const got = k => { const P = A.P(); P.fw = P.fw || {}; return (P.fw[k] = P.fw[k] || []); };
const FONT = { serif: 'LE Serif', script: 'LE Script', fun: 'LE Fun', xmas: 'LE Xmas', spooky: 'LE Spooky' };
const look = k => {
  const st = A.festStyle ? A.festStyle(k) : ['serif', 'shine', ['#1e3a8a', '#1d4ed8', '#7c3aed'], 'Happy holidays', ''];
  const g = st[2].map(c => (A.festInk ? A.festInk(c, '#ffffff', '#000000', 4.6) : c));
  return { bg: `linear-gradient(135deg,${g[0]},${g[1]} 55%,${g[2]})`, font: FONT[st[0]] || 'LE Serif', hi: st[3] };
};
const vnD = s => (s ? (A.lang && A.lang() === 'en' ? +s.slice(8, 10) + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+s.slice(5, 7) - 1] : +s.slice(8, 10) + '/' + +s.slice(5, 7)) : '');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ---------- danh sách dịp ---------- */
A.route('lehoi', async (view, args) => {
  await A.need('festw');
  if (args[0]) return festPage(view, args[0]);
  const today = A.dayKey(), live = new Set((A.festLive ? A.festLive(today) : []).map(x => x.k));
  const rows = FS().map(f => ({ f, o: A.festNextOcc ? A.festNextOcc(f[0], today) : null, on: live.has(f[0]) }))
    .sort((a, b) => (b.on - a.on) || (a.o ? a.o.start : '9').localeCompare(b.o ? b.o.start : '9'));
  const tot = FS().reduce((n, f) => n + WS(f[0]).length, 0), lrn = FS().reduce((n, f) => n + got(f[0]).length, 0);
  const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['hoc', 'Học']], title: '🎉 Từ vựng theo dịp lễ', sub: `${FS().length} dịp · ${tot} từ đúng chủ đề, có câu ví dụ · bạn đã thuộc ${lrn} từ. Dịp đang diễn ra hiện đầu tiên.` });
  b.innerHTML = `<div class="lhg">${rows.map(({ f, o, on }) => { const L = look(f[0]), n = WS(f[0]).length, g = got(f[0]).length;
    return `<a class="lht${on ? ' on' : ''}" href="#lehoi-${f[0]}" style="--lb:${L.bg}">${on ? '<span class="lhon">Đang diễn ra</span>' : ''}<span class="lhe" aria-hidden="true">${f[1]}</span><b>${esc(f[2])}</b><small>${o ? (on ? `đến ${vnD(o.end)}` : `từ ${vnD(o.start)}`) + ' · ' : ''}${n} từ</small><span class="lhp"><i style="width:${n ? Math.round(100 * g / n) : 0}%"></i></span><small class="lhn">${g ? (g >= n ? '🏆 Thuộc hết' : `Đã thuộc ${g}/${n}`) : 'Chưa học'}</small></a>`; }).join('')}</div>`;
});

/* ---------- một dịp ---------- */
function festPage(view, k) {
  const f = fest(k), ws = WS(k); if (!f || !ws.length) return A.go('lehoi');
  A.remember && A.remember('lehoi-' + k, 'Từ vựng ' + f[2]);
  const L = look(k), ev = f[8];
  const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['lehoi', 'Từ vựng lễ hội']], title: `${f[1]} Từ vựng ${f[2]}`, sub: `${ws.length} từ đúng chủ đề, mỗi từ có câu ví dụ. Bấm thẻ để nghe từ, bấm 🔊 để nghe cả câu.` });
  const head = () => { const G = got(k); return `<div><small>${f[1]} ${esc(f[2])}</small><b class="lhhi" lang="en" style="font-family:'${L.font}',var(--ff,system-ui)">${esc(L.hi)}</b><span class="lhbar"><i style="width:${Math.round(100 * G.length / ws.length)}%"></i></span><span class="lhst">${A.t('Đã thuộc', 'Learned')} <b>${G.length}/${ws.length}</b> ${A.t('từ', 'words')}${G.length >= ws.length ? ' · 🏆 Thuộc hết bộ này!' : ''}</span></div><span class="lhbig" aria-hidden="true">${f[1]}</span>`; };
  const card = (w, i, ok) => `<div class="lwc${ok ? ' ok' : ''}" data-i="${i}"><button class="lwm" data-say="${esc(w[0])}" aria-label="Nghe ${esc(w[0])}"><span class="lwe" aria-hidden="true">${w[2]}</span><b lang="en">${esc(w[0])}</b><small>${esc(w[1])}</small></button><p class="lwx"><span lang="en">${esc(w[3])}</span>${A.spk(w[3], '', 'Nghe câu ví dụ')}</p><span class="lwk" title="Đã thuộc" aria-label="Đã thuộc">✓</span></div>`;
  b.innerHTML = `<section class="lhh" style="--lb:${L.bg}">${head()}</section>
    <div class="row lhact"><button class="btn" data-a="quiz">🎯 Đố nhanh 10 câu</button><button class="btn soft" data-a="card">🃏 Thẻ lật</button>${ev ? `<a class="btn ghost" href="#event-${esc(ev)}">🏅 Nhiệm vụ sự kiện</a>` : ''}<a class="btn ghost" href="#lehoi">🎉 Dịp khác</a></div>
    <div id="lhz"></div>
    <div class="lhw">${ws.map((w, i) => card(w, i, got(k).includes(i))).join('')}</div>`;
  const upd = () => { $('.lhh', b).innerHTML = head(); const G = got(k); $$('.lwc', b).forEach(c => c.classList.toggle('ok', G.includes(+c.dataset.i))); };
  const learn = i => { const G = got(k); if (G.includes(i)) return false; G.push(i); return true; };

  /* đố nhanh: ưu tiên từ chưa thuộc; 3 kiểu câu: nghĩa + hình → từ, nghe → từ, điền từ vào câu ví dụ */
  const quiz = () => {
    const z = $('#lhz', b), G0 = got(k).slice();
    const pool = A.shuffle(ws.map((w, i) => i)).sort((x, y) => G0.includes(x) - G0.includes(y)).slice(0, 10);
    let qi = 0, ok = 0; const fresh = [];
    const next = () => {
      if (qi >= pool.length) return finish();
      const i = pool[qi], w = ws[i], kind = qi % 3, opts = A.shuffle([i, ...A.pick(ws.map((x, j) => j).filter(j => j !== i), 3)]);
      const clz = w[3].replace(new RegExp('(^|[^\\w-])(' + reEsc(w[0]) + ')(?![\\w-])', 'i'), '$1_____');
      const q = kind === 0 ? `<div class="lqq"><span class="lqe" aria-hidden="true">${w[2]}</span><b>${esc(w[1])}</b><small>Chọn từ tiếng Anh đúng</small></div>`
        : kind === 1 ? `<div class="lqq"><button class="btn soft" data-say="${esc(w[0])}">${A.ic('speaker')} Nghe lại</button><small>Nghe và chọn từ đúng</small></div>`
        : `<div class="lqq"><b lang="en" class="lqc">${esc(clz)}</b><small>Chọn từ điền vào chỗ trống</small></div>`;
      z.innerHTML = `<div class="panel lq"><div class="prog-top"><span>${qi + 1}/${pool.length}</span>${A.bar(qi, pool.length)}<b class="lqok">✓ ${ok}</b></div>${q}<div class="dopts">${opts.map(j => `<button class="opt" data-j="${j}" lang="en">${esc(ws[j][0])}</button>`).join('')}</div></div>`;
      if (kind === 1) setTimeout(() => A.say(w[0]), 250);
      $('.dopts', z).onclick = e => {
        const x = e.target.closest('[data-j]'); if (!x || z._lk) return; z._lk = 1;
        const r = +x.dataset.j === i; x.classList.add(r ? 'ok' : 'bad');
        if (r) { ok++; if (learn(i)) fresh.push(i); A.evHit && A.evHit(k, i); } else { A.miss && A.miss(w[0], w[1], 'lehoi'); $$(`.dopts [data-j="${i}"]`, z).forEach(y => y.classList.add('ok')); }
        A.say(w[0]); setTimeout(() => { z._lk = 0; qi++; next(); }, r ? 700 : 1500);
      };
    };
    const finish = () => {
      const xp = ok + (ok >= 8 ? 5 : 0); if (xp) A.addXP(xp, 'Từ vựng lễ hội');
      A.count('lehoi'); if (fresh.length) A.count('newword', fresh.length); A.save(); upd();
      z.innerHTML = `<div class="panel lq lqr"><div class="big">${ok}/${pool.length}</div><p>${ok >= 8 ? '🎉 Xuất sắc!' : ok >= 5 ? '👍 Khá lắm, đố lại để thuộc hết nhé.' : '💪 Xem lại các thẻ bên dưới rồi thử lại.'} ${xp ? `+${xp} XP` : ''}${fresh.length ? ` · thuộc thêm ${fresh.length} từ` : ''}</p><div class="row" style="justify-content:center"><button class="btn" data-a="quiz">🎯 Đố tiếp</button><button class="btn ghost" data-a="card">🃏 Thẻ lật</button></div></div>`;
      if (ok >= 8 && A.confetti) A.confetti(z);
    };
    next(); z.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* thẻ lật: mặt trước hình + từ, mặt sau nghĩa + câu ví dụ */
  const cards = () => {
    const z = $('#lhz', b); let i = Math.max(0, ws.findIndex((w, j) => !got(k).includes(j)));
    const show = flip => {
      const w = ws[i], has = got(k).includes(i);
      z.innerHTML = `<div class="lfc"><button class="lfcard${flip ? ' fl' : ''}" id="lfF" aria-label="${flip ? 'Lật lại' : 'Lật thẻ xem nghĩa'}"><span class="lwe" aria-hidden="true">${w[2]}</span><b lang="en">${esc(w[0])}</b>${flip ? `<small>${esc(w[1])}</small><em lang="en">${esc(w[3])}</em>` : '<small class="mute">Chạm để xem nghĩa và câu ví dụ</small>'}</button>
        <div class="row lfcn"><button class="btn ghost sm" id="lfP"${i ? '' : ' disabled'}>‹ Trước</button><button class="btn soft sm" data-say="${esc(flip ? w[3] : w[0])}">${A.ic('speaker')} Nghe</button><button class="btn sm${has ? ' ghost' : ''}" id="lfK">${has ? '✓ Đã thuộc' : 'Đã thuộc từ này'}</button><span class="mute small">${i + 1}/${ws.length}</span><button class="btn ghost sm" id="lfN"${i < ws.length - 1 ? '' : ' disabled'}>Sau ›</button></div></div>`;
      $('#lfF', z).onclick = () => { if (!flip) A.say(w[0]); show(!flip); };
      $('#lfP', z).onclick = () => { i--; show(false); };
      $('#lfN', z).onclick = () => { i++; show(false); };
      $('#lfK', z).onclick = () => { const G = got(k); if (learn(i)) { A.count('newword'); A.addXP(1, 'Từ vựng lễ hội'); } else G.splice(G.indexOf(i), 1); A.save(); upd(); show(flip); };
    };
    show(false); z.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  b.onclick = e => { const a = e.target.closest('button[data-a]'); if (!a) return; if (a.dataset.a === 'quiz') quiz(); else cards(); };
}
})();
