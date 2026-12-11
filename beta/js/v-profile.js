/* 3.3.0: đăng ký hồ sơ lần đầu + mỗi hồ sơ tự chọn khu học (Trẻ em / Phổ thông & Đi làm / IELTS hoặc tất cả); app lọc menu, trang chủ, bản đồ, vòng quay theo khu đã chọn. */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;
const ZONES = [
  ['kids', '🧸', 'Trẻ em', 'Bé 1–12 tuổi: Cambridge Starters → Flyers, thẻ hình, truyện, bài hát, trò chơi'],
  ['gen', '🎓', 'Phổ thông & Đi làm', 'Học sinh lớn, người đi làm: 4.400 từ A1–C1, câu hay dùng, hội thoại, ngữ pháp, chuyên ngành'],
  ['ielts', '🎯', 'IELTS Academic', 'Luyện thi IELTS: Speaking 2026, Reading, Listening, Writing Task 1 & 2']];
const ALL = ZONES.map(z => z[0]);
A.ZONES = ZONES;
/* 4.0.0-beta.11: hồ sơ trẻ em (chọn "Bé dưới 12 tuổi" hoặc trình độ trẻ em) chỉ thấy khu Trẻ em: Phổ thông & IELTS bị ẩn ở mọi nơi
   để bé không bị phân tâm hay bấm nhầm. Hồ sơ người lớn giữ nguyên (vẫn thấy cả khu Trẻ em nếu đã chọn). */
A.isKid = (P = A.P()) => { if (!P) return false; if (P.who) return P.who === 'kid'; try { const l = A.myLevel && A.myLevel(P); return !!(l && l.kid); } catch (e) { return false; } };
A.myZones = (P = A.P()) => (A.isKid(P) ? ['kids'] : P.zones && P.zones.length ? P.zones : ALL);
A.zoneOn = (z, P) => !z || A.myZones(P).includes(z);
/* trang không thuộc khu nào nhưng chỉ dành cho người lớn: bé được đưa sang trang tương ứng của trẻ em */
const KID_SWAP = { games: 'kgame' };
const kidBlocked = n => { const z = A.zoneOf(n); return z === 'gen' || z === 'ielts'; };
const suggest = (who, lvl) => who === 'kid' ? ['kids'] : who === 'ielts' ? ['gen', 'ielts'] : lvl && lvl.idx >= 3 ? ['gen', 'ielts'] : ['gen'];

/* ---------- đăng ký hồ sơ ---------- */
const FREE = new Set(['dangky', 'placement', 'caidat', 'info']);
A.route('dangky', async view => {
  const P = A.P(), pr = A.prof(), first = !P.reg, l0 = P.lvl || (P.place ? { kid: P.place.kid, idx: Math.max(0, P.place.idx) } : null);
  let who = l0 ? (l0.kid ? 'kid' : (P.zones || []).includes('ielts') ? 'ielts' : 'adult') : '', lvl = l0 ? { kid: !!l0.kid, idx: l0.idx } : null, test = false;
  let zones = P.zones && P.zones.length ? [...P.zones] : null, nameDraft = pr.name, band = P.band || (who === 'ielts' ? '6.5' : '');
  const b = A.page(view, { crumbs: first ? [] : [['home', 'Trang chủ'], ['hoso', 'Hồ sơ']], title: first ? '👋 Chào mừng đến Lingo Engo' : '👤 Cập nhật hồ sơ học', sub: first ? 'Tạo hồ sơ học của bạn trong 1 phút. App sẽ chỉ hiện các khu học, từ vựng và thử thách hợp với bạn. Có thể đổi lại bất cứ lúc nào trong Hồ sơ.' : 'Đổi tên, đối tượng, trình độ và các khu học hiện trên app.' });
  const draw = () => {
    const zs = zones || suggest(who, lvl), lv = A.LEVELS.filter(x => who ? x.kid === (who === 'kid') : true);
    b.innerHTML = `<form id="rg" class="reg">
      <section class="rstep"><h2><span class="rn">1</span>Tên người học</h2><input type="text" id="rgn" maxlength="30" value="${esc(nameDraft)}" placeholder="Ví dụ: Minh, Bé Na, Bố…" required></section>
      <section class="rstep"><h2><span class="rn">2</span>Ai sẽ học?</h2><div class="rgrid">
        ${[['kid', '🧸', 'Bé dưới 12 tuổi', 'Bố mẹ học cùng con'], ['adult', '🎓', 'Học sinh lớn, người đi làm', 'Giao tiếp, công việc, thi cử'], ['ielts', '🎯', 'Luyện thi IELTS', 'Mục tiêu band điểm']].map(([k, e, t, s]) => `<button type="button" class="lvopt${who === k ? ' on' : ''}" data-who="${k}"><span>${e}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div></section>
      ${who ? `<section class="rstep"><h2><span class="rn">3</span>Trình độ hiện tại</h2><div class="lvgrid">${lv.map(L => `<button type="button" class="lvopt${!test && lvl && lvl.kid === L.kid && lvl.idx === L.idx ? ' on' : ''}" data-k="${L.kid ? 1 : 0}" data-i="${L.idx}"><span>${L.emo}</span><b>${esc(L.label)}</b><small>${esc(L.sub)}</small></button>`).join('')}
        <button type="button" class="lvopt${test ? ' on' : ''}" data-test="1"><span>🧭</span><b>Chưa biết</b><small>Làm bài kiểm tra 10 phút ngay sau khi đăng ký</small></button></div></section>
      ${who === 'kid' ? `<section class="rstep"><h2><span class="rn">4</span>Khu học</h2><div class="zkid"><span class="ze">🧸</span><div><b>Chỉ khu Trẻ em</b><small>Hồ sơ trẻ em chỉ hiện khu Trẻ em, thành tựu và 10 cấp bậc của bé, chủ đề nói với AI dành cho bé. Phổ thông và IELTS được ẩn để bé không bị phân tâm hay bấm nhầm.</small></div></div></section>` : `
      <section class="rstep"><h2><span class="rn">4</span>Khu học muốn dùng</h2><p class="mute" style="margin:-4px 0 10px">Chọn 1 khu hoặc nhiều khu. Khu không chọn sẽ được ẩn khỏi menu và trang chủ của hồ sơ này.</p>
        <div class="zpick">${ZONES.map(([k, e, t, s]) => `<label class="zp zp-${k}${zs.includes(k) ? ' on' : ''}"><input type="checkbox" value="${k}"${zs.includes(k) ? ' checked' : ''}><span class="ze">${e}</span><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button type="button" class="btn sm ghost" id="zall">Chọn tất cả</button></div>
        ${zs.includes('ielts') && A.bandSelect ? `<div class="row" style="margin-top:12px"><label class="row" style="gap:8px">🎯 Mục tiêu band IELTS ${A.bandSelect('rgb', band)}</label></div>` : ''}</section>`}
      <div class="row rgo"><button class="btn" id="rgOk">${first ? '✔ Bắt đầu học' : '✔ Lưu hồ sơ'}</button>${A.profiles().length > 1 || !first ? '<button type="button" class="btn ghost" id="rgSw">Chuyển người học khác</button>' : ''}</div>` : ''}
    </form>`;
    $$('[data-who]', b).forEach(x => x.onclick = () => { const nw = x.dataset.who; if (nw !== who) { if (lvl && lvl.kid !== (nw === 'kid')) lvl = null; who = nw; zones = null; if (nw === 'ielts' && !band) band = '6.5'; } keepName(); draw(); });
    $$('[data-k]', b).forEach(x => x.onclick = () => { lvl = { kid: x.dataset.k === '1', idx: +x.dataset.i }; test = false; keepName(); draw(); });
    const t = $('[data-test]', b); if (t) t.onclick = () => { test = true; lvl = null; keepName(); draw(); };
    $$('.zp input', b).forEach(x => x.onchange = () => { zones = $$('.zp input', b).filter(y => y.checked).map(y => y.value); keepName(); draw(); });
    const za = $('#zall', b); if (za) za.onclick = () => { zones = [...ALL]; keepName(); draw(); };
    const sw = $('#rgSw', b); if (sw) sw.onclick = () => A.profileBox();
    $('#rg', b).onsubmit = e => {
      e.preventDefault(); const name = $('#rgn', b).value.trim();
      if (!name) { A.toast('Nhập tên người học'); return; }
      if (!who) { A.toast('Chọn ai sẽ học'); return; }
      const zz = who === 'kid' ? ['kids'] : zones || suggest(who, lvl); if (!zz.length) { A.toast('Chọn ít nhất 1 khu học'); return; }
      if (!lvl && !test) { A.toast('Chọn trình độ hoặc "Chưa biết"'); return; }
      if (name !== pr.name) { A.renameProfile ? A.renameProfile(pr.id, name) : (pr.name = name); }
      P.zones = ALL.filter(z => zz.includes(z)); P.who = who; const bs = $('#rgb', b); if (bs && bs.value) P.band = bs.value; else if (bs) delete P.band;
      if (lvl) P.lvl = Object.assign({}, P.lvl, lvl); else if (P.lvl && !!P.lvl.kid !== (who === 'kid')) delete P.lvl; if (P.lvl && P.lvl.kid) delete P.lvl.spec;
      P.reg = P.reg || Date.now(); A.save(); A.paintTop();
      A.toast(first ? 'Chào ' + name + '! Hồ sơ đã sẵn sàng' : 'Đã lưu hồ sơ');
      A.go(test ? 'placement-new' : 'home');
    };
  };
  const keepName = () => { const n = $('#rgn', b); if (n) nameDraft = n.value; const s = $('#rgb', b); if (s) band = s.value; };
  draw();
});

/* ---------- lọc theo khu ---------- */
function zoneFlags() {
  const on = A.myZones(), h = document.documentElement;
  ALL.forEach(z => h.classList.toggle('zoff-' + z, !on.includes(z)));
}
function hideLinks(root) {
  $$('a[href^="#"]', root).forEach(a => {
    if (a.closest('.zkeep')) return;
    const n = a.getAttribute('href').slice(1).split('-')[0], z = A.zoneOf(n);
    a.classList.toggle('zhid', !!z && !A.zoneOn(z));
  });
}
function filterPage(name) {
  const v = $('#view'), kid = A.isKid(); hideLinks($('#side'));
  if (kid) hideLinks(v);
  if (name === 'home') {
    hideLinks($('.zones', v)); $$('.jump .jz', v).forEach(j => { const z = ALL.find(k => j.classList.contains('jz-' + k)); j.classList.toggle('zhid', !!z && !A.zoneOn(z)); }); hideLinks($('.grid.sm', v));
    $$('.deck .fc', v).forEach(fc => { const t = (fc.querySelector('i') || {}).textContent || ''; const z = /Trẻ/.test(t) ? 'kids' : /IELTS/.test(t) ? 'ielts' : 'gen'; fc.classList.toggle('zhid', !A.zoneOn(z)); });
    const zn = $('.zones', v); if (zn && !$('.zedit', v)) zn.insertAdjacentHTML('afterend', kid ? `<p class="zedit mute">🧸 Hồ sơ trẻ em: chỉ hiện khu Trẻ em · <a href="#hoso">bố mẹ xem hồ sơ</a></p>` : `<p class="zedit mute">Khu học của bạn: ${A.myZones().map(z => ZONES.find(x => x[0] === z)[2]).join(' · ')} · <a href="#dangky">đổi khu học</a></p>`);
  }
  if (name === 'map') $$('.mapz', v).forEach(s => { const z = ALL.find(k => s.classList.contains('mz-' + k)); s.classList.toggle('zhid', !!z && !A.zoneOn(z)); });
  const z = A.zoneOf(name);
  if (z && !A.zoneOn(z) && !kid && !$('.znote', v)) {
    const Z = ZONES.find(x => x[0] === z);
    v.insertAdjacentHTML('afterbegin', `<div class="znote zkeep"><span>${Z[1]}</span><div><b>Khu ${esc(Z[2])} không có trong hồ sơ của ${esc(A.prof().name)}</b><small>Bạn vẫn xem được, nhưng khu này đang ẩn khỏi menu và trang chủ.</small></div><button class="btn sm" id="zadd">Thêm khu này</button></div>`);
    $('#zadd', v).onclick = () => { const P = A.P(); P.zones = ALL.filter(k => A.myZones(P).includes(k) || k === z); A.save(); A.toast('Đã thêm khu ' + Z[2]); A.render(); };
  }
}
const oRender = A.render;
A.render = async function () {
  const P = A.P(), name = ((location.hash || '#home').slice(1) || 'home').split('-')[0];
  if (!P.reg && !FREE.has(name)) { if (location.hash !== '#dangky') { location.hash = '#dangky'; return; } }
  /* hồ sơ trẻ em mở trang người lớn (từ liên kết cũ, tra cứu, dấu trang…) → trang báo "dành cho người lớn" hoặc trang trẻ em tương ứng */
  if (P.reg && A.isKid(P)) {
    if (KID_SWAP[name]) { location.replace('#' + KID_SWAP[name]); return; }
    if (kidBlocked(name)) { location.replace('#kidonly-' + name); return; }
  }
  zoneFlags();
  const r = await oRender.apply(this, arguments);
  try { filterPage((A.current || {}).name); } catch (e) { console.warn(e); }
  return r;
};
/* vòng quay chỉ gồm khu đã chọn */
const oWheel = A.wheelItems;
const KIDW = [['#kcount', '🔢 Đếm số', '#f59e0b'], ['#kstory', '📖 Truyện', '#7c3aed'], ['#ksong', '🎵 Bài hát', '#0d9488'], ['#kbubble', '🫧 Chữ cái', '#0ea5e9'], ['#kcolor', '🎨 Tô màu', '#16a34a'], ['#kgame', '🎈 Trò chơi', '#ea580c'], ['#kpuzzle', '🧩 Câu đố hình', '#db2777'], ['#cam', '🏆 Cambridge', '#1d4ed8']];
if (oWheel) A.wheelItems = () => {
  const ok = x => { const n = String(x[0]).slice(1).split('-')[0]; return A.zoneOn(A.zoneOf(n)) && !(A.isKid() && (KID_SWAP[n] || kidBlocked(n))); };
  const w = oWheel(), f = w.filter(ok);
  return f.length >= 4 ? f : A.isKid() ? KIDW : w; /* bé: không bao giờ quay ra mục người lớn */
};

/* trang Hồ sơ: thêm khối khu học */
const oRender2 = A.render;
A.render = async function () {
  const r = await oRender2.apply(this, arguments);
  try {
    if ((A.current || {}).name === 'hoso') {
      const v = $('#view'), pnl = $('.pb > .panel', v), kid = A.isKid();
      /* hồ sơ trẻ em: chỉ chọn trình độ trẻ em (trình độ người lớn sẽ làm bé lạc sang từ vựng người lớn) */
      if (kid) $$('h3', v).forEach(h => { if (/Học sinh lớn/.test(h.textContent)) { const g = h.nextElementSibling; if (g && g.classList.contains('lvgrid')) g.remove(); h.outerHTML = '<p class="small mute" style="margin:12px 0 0">Hồ sơ trẻ em chỉ có trình độ trẻ em. Muốn học như người lớn, hãy đổi "Ai sẽ học" trong <a href="#dangky">Cập nhật hồ sơ</a>.</p>'; } }); if (pnl && !$('.zbox', v)) pnl.insertAdjacentHTML('afterend', `<div class="panel zbox"><div class="row" style="justify-content:space-between"><div><b>Khu học của hồ sơ này</b><div class="zchips">${A.myZones().map(z => { const Z = ZONES.find(x => x[0] === z); return `<span class="chip">${Z[1]} ${esc(Z[2])}</span>`; }).join('')}</div>${kid ? '<p class="small mute" style="margin:6px 0 0">Hồ sơ trẻ em chỉ có khu Trẻ em: Phổ thông và IELTS được ẩn để bé không bị phân tâm. Muốn mở, hãy đổi "Ai sẽ học" sang người lớn.</p>' : ''}</div><a class="btn soft" href="#dangky">${kid ? 'Đổi hồ sơ' : 'Đổi khu học'}</a></div></div>`);
    }
  } catch (e) { }
  return r;
};
/* ---------- 4.0.0-beta.11: trang báo khi hồ sơ trẻ em mở mục người lớn ---------- */
A.route('kidonly', async (view, args) => {
  const z = A.zoneOf(args[0] || ''), Z = ZONES.find(x => x[0] === z), pr = A.prof();
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '🧸 Mục này dành cho người lớn' });
  b.innerHTML = `<div class="kgate zkeep"><div class="kg-art" aria-hidden="true">🧸</div><h2>${esc(pr.name)} ơi, mục này dành cho anh chị lớn rồi!</h2><p>Khu của bé là <b>Trẻ em</b>: có thẻ hình, truyện, bài hát và rất nhiều trò chơi. Mình cùng học ở đó nhé!</p>
    <div class="row kg-go"><a class="btn" href="#kids">🧸 Về khu Trẻ em</a><a class="btn soft" href="#kplay">🎪 Khu vui chơi</a></div>
    <p class="small mute kg-pa">Dành cho bố mẹ: ${Z ? `khu ${esc(Z[2])}` : 'mục này'} được ẩn với hồ sơ trẻ em. Muốn dùng, hãy <button type="button" class="linkb" id="kgSw">chuyển sang hồ sơ người lớn</button> hoặc đổi "Ai sẽ học" trong <a href="#dangky">hồ sơ</a>.</p></div>`;
  $('#kgSw', b).onclick = () => A.profileBox();
});
})();
