/* Lingo Engo · Ngôn ngữ giao diện (4.2.0). Giao diện tiếng Việt (mặc định) hoặc tiếng Anh.
   Cách làm: chữ giao diện trong mã vẫn viết tiếng Việt; khi chọn English, lớp này dịch chữ hiển thị (nút, tiêu đề, thông báo,
   ô gợi ý, hộp thoại) theo từ điển js/i18n-en.js ngay khi trang vẽ ra. Nội dung học (nghĩa tiếng Việt của từ, câu dịch, bài giảng
   ngữ pháp) không nằm trong từ điển nên giữ nguyên.
   LƯU Ý cho người sửa mã: ở chế độ English, chữ trong trang đã là tiếng Anh, nên đừng dò textContent bằng chữ tiếng Việt
   (dùng class/id), hoặc thêm cả chữ tiếng Anh vào biểu thức dò. Chữ mới thêm vào giao diện cần thêm vào từ điển (tools/i18n). */
(function () {
  const A = window.App;
  const LKEY = 'le.lang' + (A.channel ? '.' + A.channel : '');
  let lang = 'vi';
  try {
    const q = (location.search.match(/[?&]lang=(en|vi)\b/) || [])[1];
    if (q) localStorage.setItem(LKEY, q);
    lang = localStorage.getItem(LKEY) === 'en' ? 'en' : 'vi';
  } catch (e) { }
  A.lang = () => lang;
  A.setLang = l => { try { localStorage.setItem(LKEY, l === 'en' ? 'en' : 'vi'); } catch (e) { } location.reload(); };
  /* chữ ngắn hai thứ tiếng cho mã mới: A.t('Lưu', 'Save') */
  A.t = (vi, en) => lang === 'en' && en != null ? en : vi;

  /* ô chọn ngôn ngữ ở đầu trang Cài đặt (và khi chưa có trang thì thôi) */
  const langBox = () => `<div class="sec lgsec"><h2>${lang === 'en' ? '🌐 App language' : '🌐 Ngôn ngữ giao diện'}</h2></div>
    <div class="panel lgbox"><div class="seg" id="lgSeg" role="group" aria-label="Language">
      <button type="button" data-lg="vi" aria-pressed="${lang === 'vi'}">🇻🇳 Tiếng Việt</button>
      <button type="button" data-lg="en" aria-pressed="${lang === 'en'}">🇬🇧 English</button></div>
      <p class="mute" style="margin:8px 0 0" data-noi18n>${lang === 'en'
        ? 'Menus, buttons and messages are shown in English. Vietnamese meanings of words and Vietnamese explanations in lessons stay, so you can still check the meaning.'
        : 'Chọn English để dùng app với menu, nút và thông báo bằng tiếng Anh (nghĩa tiếng Việt của từ vẫn giữ). Choose English to use the app in English.'}</p></div>`;
  const addLangBox = () => {
    const v = document.getElementById('view'); if (!v || !A.current || A.current.name !== 'caidat' || v.querySelector('.lgbox')) return;
    const pb = v.querySelector('.pb') || v; const first = pb.querySelector('.sec');
    if (first) first.insertAdjacentHTML('beforebegin', langBox() + meanBox()); else pb.insertAdjacentHTML('afterbegin', langBox() + meanBox());
  };
  document.addEventListener('click', e => { const b = e.target.closest('#lgSeg [data-lg]'); if (!b) return; if (b.dataset.lg !== lang) A.setLang(b.dataset.lg); });
  const oBoot = A.boot;
  A.boot = function () {
    const r = oBoot.apply(this, arguments);
    /* A.render lúc này đã là bản gom lượt vẽ của App.boot và các bản bọc khác; bọc thêm để chèn ô ngôn ngữ */
    const oR = A.render;
    A.render = function () { const p = oR.apply(this, arguments); Promise.resolve(p).then(addLangBox, addLangBox); return p; };
    window.removeEventListener('hashchange', oR); window.addEventListener('hashchange', A.render);
    setTimeout(addLangBox, 50);
    return r;
  };

  /* 4.2.1-beta.7: Nghĩa của từ: Anh – Việt (mặc định) hoặc Anh – Anh. Anh – Anh: nghĩa chính là định nghĩa tiếng Anh
     (vocab w[4], search e[4]), nghĩa tiếng Việt chuyển xuống dòng phụ. Áp dụng cho kho từ vựng và tra cứu (có định nghĩa);
     từ của bé, dịp lễ, chuyên ngành không có định nghĩa nên giữ tiếng Việt. Lưu trên máy, không đồng bộ. */
  const MKEY = 'le.mean' + (A.channel ? '.' + A.channel : '');
  let mean = 'vi'; try { mean = localStorage.getItem(MKEY) === 'en' ? 'en' : 'vi'; } catch (e) { }
  A.meanMode = () => mean;
  const swapW = w => { if (w && w[4] && w[3] && !w._m) { const v = w[3]; w[3] = w[4]; w[4] = v; w._m = 1; } };
  A.onData = (n, d) => {
    if (mean !== 'en' || !d || d._mean) return;
    if (n === 'vocab') (d.levels || []).forEach(L => (L.t || []).forEach(t => (t.w || []).forEach(swapW)));
    else if (n === 'search' && Array.isArray(d)) d.forEach(swapW);
    else return;
    try { Object.defineProperty(d, '_mean', { value: 1 }); } catch (e) { }
  };
  const D0 = window.D || {}; ['vocab', 'search'].forEach(n => D0[n] && A.onData(n, D0[n]));
  const meanBox = () => `<div class="panel lgbox mnbox" style="margin-top:10px"><b style="display:block;margin-bottom:8px">${lang === 'en' ? '📖 Word meanings' : '📖 Nghĩa của từ'}</b>
    <div class="seg" id="mnSeg" role="group" aria-label="Meaning">
      <button type="button" data-mn="vi" aria-pressed="${mean === 'vi'}">${lang === 'en' ? 'English – Vietnamese' : 'Anh – Việt'}</button>
      <button type="button" data-mn="en" aria-pressed="${mean === 'en'}">${lang === 'en' ? 'English – English' : 'Anh – Anh'}</button></div>
      <p class="mute" style="margin:8px 0 0" data-noi18n>${lang === 'en'
        ? 'English – English shows the English definition as the main meaning (e.g. hello: "a word used to greet someone"), with the Vietnamese meaning on the line below. Applies to the vocabulary bank, new words, flashcards, quizzes and Look up. Kids words and holiday words keep Vietnamese meanings.'
        : 'Anh – Anh: nghĩa chính là định nghĩa tiếng Anh (ví dụ hello: "a word used to greet someone"), nghĩa tiếng Việt nằm ở dòng dưới. Áp dụng cho kho từ vựng, Từ mới, thẻ ôn, bài đố và Tra cứu. Từ của bé và từ dịp lễ vẫn giữ nghĩa tiếng Việt.'}</p></div>`;
  document.addEventListener('click', e => { const b = e.target.closest('#mnSeg [data-mn]'); if (!b || b.dataset.mn === mean) return; try { localStorage.setItem(MKEY, b.dataset.mn); } catch (x) { } location.reload(); });

  if (lang !== 'en') return;

  /* ================= chế độ English ================= */
  document.documentElement.lang = 'en';
  /* chữ tiếng Anh thường dài hơn: cho xuống dòng thay vì tràn ngang trên điện thoại */
  const st = document.createElement('style');
  st.textContent = 'html[lang=en] .sec{flex-wrap:wrap;row-gap:6px}html[lang=en] .sec .chip,html[lang=en] .sec .btn{white-space:normal;max-width:100%}'
    + 'html[lang=en] select{max-width:100%;min-width:0}html[lang=en] label{max-width:100%;min-width:0}html[lang=en] .btn,html[lang=en] button{overflow-wrap:anywhere}'
    + 'html[lang=en] .lp-f.on::after{content:"Wearing"}'
    + 'html[lang=en] .lp-rn>b{white-space:normal;font-size:12px;letter-spacing:-.01em}html[lang=en] .skab small,html[lang=en] .skht small{white-space:normal;overflow:visible}html[lang=en] .lp-kn b{white-space:normal;font-size:14px}html[lang=en] .lp-pt>b{white-space:normal;line-height:1.2;font-size:15px}html[lang=en] .skwc small{white-space:normal}html[lang=en] .lp-more{white-space:nowrap;overflow:visible;flex-shrink:0}'
    /* 4.2.1-beta.6: chữ tiếng Anh dài hơn bị cắt trên điện thoại → cho xuống dòng */
    + 'html[lang=en] .lp-pt>em,html[lang=en] .rk2l,html[lang=en] .lp-gift{white-space:normal;line-height:1.25}'
    + 'html[lang=en] .btn{white-space:normal;height:auto;text-align:center}';
  document.head.appendChild(st);
  const SRC = window.LE_EN || {};
  const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]/;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const exact = new Map(), tmpl = [];
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const k in SRC) {
    const v = SRC[k]; if (v == null) continue;
    if (k.indexOf('{}') < 0 && k.indexOf('{=}') < 0) { exact.set(k, v); continue; }
    /* {=} = phần giữ nguyên (nghĩa tiếng Việt của từ, câu dịch…): '"{=}" là từ nào?' → 'Which word means "{}"?' */
    const raw = (k.match(/\{=?\}/g) || []).map(x => x === '{=}');
    const parts = k.split(/\{=?\}/);
    const lits = parts.filter(Boolean); if (!/[A-Za-zÀ-ỹ]{2}/.test(lits.join(''))) continue;
    const re = new RegExp('^' + parts.map(reEsc).join('(.+?)') + '$');
    const key = lits.reduce((a, b) => b.length > a.length ? b : a, '');
    tmpl.push({ re, key, v, raw, n: lits.join('').length });
  }
  tmpl.sort((a, b) => b.n - a.n);
  /* "🎓 Phổ thông" cũng dịch được "Phổ thông" (biểu tượng đứng riêng) */
  const LE = /^(?:\d\uFE0F?\u20E3)?[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\s]+/u;
  [...exact.keys()].forEach(k => { const k2 = k.replace(LE, ''); if (k2 && k2 !== k && VI.test(k2) && !exact.has(k2)) exact.set(k2, exact.get(k).replace(LE, '')); });
  /* "Mức gợi ý:" cũng dịch được "Mức gợi ý" (chữ bị tách khỏi dấu hai chấm, dấu chấm, …) */
  const TP = /[\s:：.…!?›]+$/;
  [...exact.keys()].forEach(k => { const k2 = k.replace(TP, ''); if (k2 && k2 !== k && !exact.has(k2)) exact.set(k2, exact.get(k).replace(TP, '')); });
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fill = (v, caps) => { let i = 0; return v.replace(/\{(\d?)\}/g, (m, d) => { const c = caps[d ? +d - 1 : i++]; return c == null ? '' : c; }); };
  const cache = new Map();
  const SEP = /(\s*(?:[·•|:;,!?()\[\]"“”«»/+=…]|\s[–—-]\s|\d[\d.,%:/h×]*|[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{2600}-\u{27BF}]+)\s*)/u;
  function tr(s, deep) {
    if (!s || !(VI.test(s) || exact.has(norm(s)) || exact.has(norm(s).replace(LE, '')))) return null;
    const n = norm(s); if (!n) return null;
    if (cache.has(n)) return cache.get(n);
    let out = exact.has(n) ? exact.get(n) : null;
    if (out == null && (deep || 0) < 4) {
      /* biểu tượng đầu câu đứng riêng: "📘 Học từ mới" → "📘 " + dịch("Học từ mới") */
      const m0 = n.match(/^((?:[^\wÀ-ỹ"“(]|\d\uFE0F?\u20E3)+)(.+)$/u);
      if (m0 && exact.has(m0[2])) out = m0[1] + exact.get(m0[2]);
    }
    if (out == null) {
      for (const t of tmpl) {
        if (n.indexOf(t.key) < 0) continue;
        const m = n.match(t.re); if (!m) continue;
        /* chỉ nhận khi mọi phần được ghép vào (tên, số…) không còn chữ tiếng Việt chưa dịch được */
        let ok = true;
        const caps = m.slice(1).map((c, ci) => { if (t.raw[ci]) return c; if (!VI.test(c)) return exact.has(c.trim()) ? c.replace(c.trim(), exact.get(c.trim())) : c; const t2 = (deep || 0) < 5 ? tr(c, (deep || 0) + 1) : null; if (t2 == null) { ok = false; return t2; } return c.match(/^\s*/)[0] + t2 + c.match(/\s*$/)[0]; });
        if (!ok) continue;
        out = fill(t.v, caps).replace(/\b([Mm])onth (1[0-2]|[1-9])(?![\d/])/g, (x, M, d) => MN[d - 1]); break;
      }
    }
    if (out == null && (deep || 0) < 4) {
      /* bỏ biểu tượng/dấu đầu câu: "🎯 Nhiệm vụ" → "🎯 " + dịch("Nhiệm vụ") */
      const m = n.match(/^((?:[^\wÀ-ỹ]|\d\uFE0F?\u20E3)+)(.+)$/u);
      if (m && VI.test(m[2])) { const t2 = tr(m[2], (deep || 0) + 1); if (t2 != null) out = m[1] + t2; }
      if (out == null) {
        const m2 = n.match(/^(.+?)([\s.:!?…]*[^\wÀ-ỹ\s]*)$/u);
        if (m2 && m2[2] && m2[1] !== n) { const t3 = exact.get(m2[1]); if (t3 != null) out = t3 + m2[2]; }
      }
      if (out == null) {
        /* ghép từng đoạn ngăn bởi số, dấu chấm giữa, ngoặc…: chỉ dùng khi mọi đoạn tiếng Việt đều có trong từ điển */
        const segs = n.split(SEP); let ok = segs.length > 1;
        if (ok) {
          const res = segs.map(x => { if (!VI.test(x)) { const xt = x.trim(); return xt && exact.has(xt) && /[A-Za-z]{2}/.test(xt) ? x.replace(xt, exact.get(xt)) : x; } if (!/\S\s+\S/.test(x.trim()) && x.trim().length < 5 && !exact.has(x.trim())) { ok = false; return x; } const lead = x.match(/^\s*/)[0], tail = x.match(/\s*$/)[0]; const t = tr(x, (deep || 0) + 1); if (t == null) { ok = false; return x; } return lead + t + tail; });
          if (ok) out = res.join('');
        }
      }
    }
    if (out == null && (deep || 0) < 4) {
      /* hai cụm ghép: "Hạng Tân Binh", "Thành tựu Hiếm" → dịch từng cụm nếu cả hai đều có trong từ điển */
      const w = n.split(' ');
      for (let i = 1; i < w.length && out == null; i++) {
        const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
        if (a.length < 2 || b.length < 2) continue;
        const ta = exact.get(a), tb = VI.test(b) ? exact.get(b) : b;
        if (ta != null && tb != null && VI.test(a)) out = ta + ' ' + tb;
      }
    }
    if (cache.size > 20000) cache.clear();
    cache.set(n, out);
    return out;
  }
  A.tr = s => tr(String(s)) || s;
  A.missing = new Set();

  const SKIP_TAG = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1 };
  const SKIP_SEL = '[data-noi18n],.vn,.vi,.svn,.plvn,.bedvn,.evi,[contenteditable="true"]';
  const skipEl = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { if (SKIP_TAG[e.tagName]) return true; } return !!(el && el.closest && el.closest(SKIP_SEL)); };
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tip'];
  /* chữ không dấu nhưng có trong từ điển (vd. "Khung") */
  const isUI = s => VI.test(s) || (s.length < 40 && (exact.has(norm(s)) || exact.has(norm(s).replace(LE, ''))));
  /* 4.2.1-beta.6: tiêu đề bài tiếng Việt kèm tên tiếng Anh ngay dưới (<h3>vn</h3><span class="en">en · …</span>) → dùng tên tiếng Anh */
  const pairEn = node => {
    const el = node.parentElement, nx = el && el.nextElementSibling;
    if (!el || el.tagName !== 'H3' || !nx || !nx.classList.contains('en') || nx.children.length) return false;
    let en = (nx.textContent || '').trim(); if (VI.test(en)) en = tr(en); if (!en) return false;
    const i = en.indexOf(' · '), head = i > 0 ? en.slice(0, i) : en, rest = i > 0 ? en.slice(i + 3) : '';
    const lead = (node.nodeValue.match(/^\s*(?:⭐\s*)?/) || [''])[0];
    node.nodeValue = lead + head;
    if (rest) nx.textContent = rest; else nx.style.display = 'none';
    return true;
  };
  function doText(node) {
    const s = node.nodeValue; if (!s || !isUI(s)) return;
    if (skipEl(node.parentElement)) return;
    const t = tr(s);
    if (t == null) { if (!pairEn(node)) A.missing.add(norm(s)); return; }
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    const nv = lead + t + tail; if (nv !== s) node.nodeValue = nv;
  }
  function doAttrs(el) {
    for (const a of ATTRS) { const s = el.getAttribute(a); if (s && VI.test(s)) { const t = tr(s); if (t != null) el.setAttribute(a, t); else A.missing.add(norm(s)); } }
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/.test(el.type) && VI.test(el.value)) { const t = tr(el.value); if (t != null) el.value = t; }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (SKIP_TAG[root.tagName] || (root.closest && root.closest(SKIP_SEL))) return; doAttrs(root); }
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: n => n.nodeType === 1 ? (SKIP_TAG[n.tagName] || (n.matches && n.matches(SKIP_SEL)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_ACCEPT
    });
    let n; while ((n = it.nextNode())) { if (n.nodeType === 3) { const s = n.nodeValue; if (s && isUI(s)) { const t = tr(s); if (t == null) { if (!pairEn(n)) A.missing.add(norm(s)); } else { const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0]; if (lead + t + tail !== s) n.nodeValue = lead + t + tail; } } } else doAttrs(n); }
  }
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
    }
  });
  const start = () => { walk(document.documentElement); mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['value']) }); };
  start();

  /* AI nhận xét bằng tiếng Anh khi giao diện là tiếng Anh */
  const oAsk = A.ask;
  if (oAsk) A.ask = function (prompt) { const a = [].slice.call(arguments); if (typeof prompt === 'string') a[0] = prompt.replace(/\b[Ii]n Vietnamese\b/g, m => m[0] === 'I' ? 'In simple English' : 'in simple English').replace(/, Vietnamese([,"])/g, ', in simple English$1'); return oAsk.apply(this, a); };
  /* hộp thoại của trình duyệt */
  ['alert', 'confirm', 'prompt'].forEach(f => { const o = window[f]; if (!o) return; window[f] = function (msg, def) { return o.call(window, msg != null ? A.tr(String(msg)) : msg, def); }; });
  /* số và ngày theo kiểu tiếng Anh */
  const loc = l => (l === 'vi' || l === 'vi-VN') ? null : l;
  const nTL = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (l, o) { return nTL.call(this, loc(l) === null ? 'en-US' : l, o); };
  ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'].forEach(f => { const o = Date.prototype[f]; Date.prototype[f] = function (l, opt) { return o.call(this, loc(l) === null ? 'en-GB' : l, opt); }; });
})();
