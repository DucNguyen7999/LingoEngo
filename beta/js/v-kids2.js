/* 4.0.0 · Khu Trẻ em thêm: ✍️ Tập viết chữ & số (#ktrace), 🐾 Thú cưng học cùng bé (#kpet),
   🎙 Nói theo & ghi âm (#krec), 📊 Báo cáo tuần cho bố mẹ (#kreport, lưu ảnh). Tự viết, không dùng tài nguyên ngoài. */
(() => {
const A = window.App, { esc, $, $$ } = A;
let DLS = null;
setTimeout(async () => { try { if (window.claude && window.claude.use) DLS = await window.claude.use('downloads'); } catch (e) { DLS = null; } }, 600);
const KC = [['home', 'Trang chủ'], ['kids', 'Trẻ em']];
const today = () => A.dayKey();

/* ---------- dữ liệu chữ cái: âm phonics + từ ví dụ ---------- */
const ABC = {
  A: ['/æ/', 'apple', '🍎'], B: ['/b/', 'ball', '⚽'], C: ['/k/', 'cat', '🐱'], D: ['/d/', 'dog', '🐶'], E: ['/e/', 'egg', '🥚'], F: ['/f/', 'fish', '🐟'],
  G: ['/g/', 'goat', '🐐'], H: ['/h/', 'hat', '🎩'], I: ['/ɪ/', 'insect', '🐞'], J: ['/dʒ/', 'juice', '🧃'], K: ['/k/', 'kite', '🪁'], L: ['/l/', 'lion', '🦁'],
  M: ['/m/', 'moon', '🌙'], N: ['/n/', 'nose', '👃'], O: ['/ɒ/', 'orange', '🍊'], P: ['/p/', 'pig', '🐷'], Q: ['/kw/', 'queen', '👸'], R: ['/r/', 'rabbit', '🐰'],
  S: ['/s/', 'sun', '☀️'], T: ['/t/', 'tiger', '🐯'], U: ['/ʌ/', 'umbrella', '☂️'], V: ['/v/', 'van', '🚐'], W: ['/w/', 'water', '💧'], X: ['/ks/', 'box', '📦'],
  Y: ['/j/', 'yo-yo', '🪀'], Z: ['/z/', 'zebra', '🦓'] };
const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const SETS = { up: ['Chữ hoa', Object.keys(ABC)], lo: ['Chữ thường', Object.keys(ABC).map(c => c.toLowerCase())], num: ['Số 0–10', NUMS.map((_, i) => String(i))] };
const info = ch => { if (/^\d+$/.test(ch)) return { say: `${ch}. ${NUMS[+ch]}`, title: `${ch} · ${NUMS[+ch]}`, sub: `số ${ch}`, emo: '🔢'.repeat(0) + (+ch ? '⭐'.repeat(Math.min(+ch, 10)) : '⭕') };
  const U = ch.toUpperCase(), [snd, w, e] = ABC[U]; return { say: `${U}. ${U} is for ${w}. ${w}`, title: `${U} ${U.toLowerCase()}`, sub: `âm ${snd} · ${w}`, emo: e, word: w }; };
const setOf = ch => /^\d+$/.test(ch) ? 'num' : ch === ch.toUpperCase() ? 'up' : 'lo';
const tr = () => { const P = A.P(); return (P.trace = P.trace || {}); };

A.route('ktrace', async (view, args) => {
  const raw = args.join('-');
  if (!raw || SETS[raw]) {
    const s = SETS[raw] ? raw : 'up', T = tr();
    const b = A.page(view, { crumbs: KC, title: '✍️ Tập viết chữ & số', sub: 'Bé dùng ngón tay (hoặc chuột) tô theo nét chữ mờ. Bấm 🔊 để nghe tên chữ, âm và từ ví dụ. Tô đủ đẹp được 3 sao.' });
    const done = SETS[s][1].filter(c => T[c]).length;
    b.innerHTML = `<nav class="zswitch">${Object.entries(SETS).map(([k, [t]]) => `<a href="#ktrace-${k}"${k === s ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <p class="mute">${done}/${SETS[s][1].length} chữ đã tô · ${Object.values(T).reduce((n, v) => n + v, 0)} ⭐</p>
      <div class="trgrid">${SETS[s][1].map(c => `<a class="trtile${T[c] ? ' ok' : ''}" href="#ktrace-${encodeURIComponent(c)}"><b>${esc(c)}</b><small>${T[c] ? '⭐'.repeat(T[c]) : (info(c).word || NUMS[+c] || '')}</small></a>`).join('')}</div>`;
    return;
  }
  const ch = decodeURIComponent(raw), I = info(ch), set = setOf(ch), L = SETS[set][1], at = L.indexOf(ch);
  const b = A.page(view, { crumbs: [...KC, ['ktrace-' + set, 'Tập viết']], title: `✍️ ${I.title}`, sub: I.sub });
  b.innerHTML = `<div class="trwrap"><div class="trcv"><canvas id="trc" width="600" height="600" aria-label="Khung tô chữ ${esc(ch)}"></canvas><div class="trres" id="trRes" hidden></div></div>
    <div class="trside"><div class="tremo">${I.emo}</div>${I.word ? `<p class="trw"><b>${esc(I.word)}</b></p>` : ''}
    <div class="row"><button class="btn soft" id="trSay">🔊 Nghe</button><button class="btn ghost" id="trClr">↺ Tô lại</button><button class="btn" id="trChk">✓ Xong</button></div>
    <div class="row" style="margin-top:10px">${at > 0 ? `<a class="btn ghost sm" href="#ktrace-${encodeURIComponent(L[at - 1])}">← ${esc(L[at - 1])}</a>` : ''}${at < L.length - 1 ? `<a class="btn ghost sm" href="#ktrace-${encodeURIComponent(L[at + 1])}">${esc(L[at + 1])} →</a>` : ''}</div>
    <p class="mute" style="margin-top:10px">Mẹo: tô từ trên xuống, từ trái sang phải. Bố mẹ có thể đọc to âm ${esc(I.sub)} cùng bé.</p></div></div>`;
  const cv = $('#trc', b), ctx = cv.getContext('2d'), W = cv.width;
  const guide = document.createElement('canvas'); guide.width = guide.height = W; const g = guide.getContext('2d');
  const font = `800 ${ch.length > 1 ? 330 : 440}px BVP, "Be Vietnam Pro", system-ui, sans-serif`;
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(ch, W / 2, W / 2 + 20);
  const ink = document.createElement('canvas'); ink.width = ink.height = W; const k = ink.getContext('2d');
  const dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  const paint = () => {
    ctx.clearRect(0, 0, W, W);
    ctx.strokeStyle = dark ? '#2b303b' : '#e3e7ef'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    [W * .25, W * .5, W * .75].forEach(y => { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(W - 20, y); ctx.stroke(); }); ctx.setLineDash([]);
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = dark ? 'rgba(255,255,255,.13)' : 'rgba(37,99,235,.12)'; ctx.fillText(ch, W / 2, W / 2 + 20);
    ctx.setLineDash([3, 12]); ctx.lineWidth = 4; ctx.strokeStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(37,99,235,.45)'; ctx.strokeText(ch, W / 2, W / 2 + 20); ctx.setLineDash([]);
    ctx.drawImage(ink, 0, 0);
  };
  document.fonts && document.fonts.ready.then(() => { g.clearRect(0, 0, W, W); g.font = font; g.fillText(ch, W / 2, W / 2 + 20); paint(); });
  paint();
  const COLS = ['#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']; let col = COLS[Math.floor(Math.random() * COLS.length)], last = null, drew = false;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
  cv.style.touchAction = 'none';
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = pt(e); $('#trRes', b).hidden = true; };
  cv.onpointermove = e => { if (!last) return; const p = pt(e); k.strokeStyle = col; k.lineWidth = 44; k.lineCap = k.lineJoin = 'round'; k.beginPath(); k.moveTo(...last); k.lineTo(...p); k.stroke(); last = p; drew = true; paint(); };
  cv.onpointerup = cv.onpointercancel = () => { last = null; };
  const say = () => A.say(I.say);
  $('#trSay', b).onclick = say; setTimeout(say, 400);
  $('#trClr', b).onclick = () => { k.clearRect(0, 0, W, W); drew = false; col = COLS[Math.floor(Math.random() * COLS.length)]; $('#trRes', b).hidden = true; paint(); };
  $('#trChk', b).onclick = () => {
    if (!drew) return A.toast('Bé tô theo nét chữ trước nhé ✍️');
    const gd = g.getImageData(0, 0, W, W).data, id = k.getImageData(0, 0, W, W).data; let gN = 0, hit = 0, inkN = 0, out = 0;
    for (let y = 0; y < W; y += 6) for (let x = 0; x < W; x += 6) { const i = (y * W + x) * 4 + 3, G = gd[i] > 100, I2 = id[i] > 100; if (G) { gN++; if (I2) hit++; } if (I2) { inkN++; if (!G) out++; } }
    const cov = hit / (gN || 1), spill = out / (inkN || 1);
    const st = cov > .72 && spill < .55 ? 3 : cov > .5 && spill < .7 ? 2 : cov > .3 ? 1 : 0;
    const R = $('#trRes', b); R.hidden = false;
    R.innerHTML = st ? `<b>${'⭐'.repeat(st)}</b><span>${st === 3 ? 'Tuyệt vời!' : st === 2 ? 'Giỏi lắm!' : 'Cố lên, tô thêm nhé!'}</span>` : '<b>🙂</b><span>Tô kín nét chữ hơn nhé</span>';
    if (st) { const T = tr(); const prev = T[ch] || 0; if (st > prev) T[ch] = st; A.count('ktrace'); A.addXP(st >= 2 ? 5 : 2, 'Tập viết'); if (st === 3) { A.confetti && A.confetti(document.body); A.say(st === 3 ? 'Great job!' : 'Good!'); } A.save(); }
  };
});

/* ---------- thú cưng ---------- */
const PETS = [['dog', '🐶', 'Cún'], ['cat', '🐱', 'Mèo'], ['rabbit', '🐰', 'Thỏ'], ['panda', '🐼', 'Gấu trúc'], ['dino', '🦖', 'Khủng long'], ['penguin', '🐧', 'Cánh cụt']];
const STAGES = [[0, '🥚', 'Trứng'], [30, '', 'Em bé'], [120, '', 'Bạn nhỏ'], [300, '', 'Bạn lớn'], [700, '', 'Siêu sao']];
const ACC = [['bow', '🎀', 'Nơ xinh', 1], ['glasses', '🕶️', 'Kính râm', 2], ['hat', '🎩', 'Mũ ảo thuật', 3], ['crown', '👑', 'Vương miện', 4]];
const FOODS = ['🍎', '🥕', '🍌', '🍪', '🧀', '🍓', '🐟', '🥛'];
const PH = { feed: ['Yummy!', 'Thank you!', 'Delicious!', 'More, please!', 'I love it!'], happy: ['Hello!', 'Let\'s learn!', 'You are great!', 'High five!'] };
const petOf = P => P.pet || null;
const stageOf = love => { let s = 0; STAGES.forEach((x, i) => { if (love >= x[0]) s = i; }); return s; };
const treats = P => { const pet = petOf(P); if (!pet) return 0; const t = today(), xp = (P.days || {})[t] || 0, fed = (pet.fed || {})[t] || 0; return Math.max(0, Math.min(8, Math.floor(xp / 10)) - fed); };
A.petFace = (P = A.P(), size = 56) => { const pet = petOf(P); if (!pet) return ''; const s = stageOf(pet.love || 0), e = s ? (PETS.find(x => x[0] === pet.k) || PETS[0])[1] : '🥚'; const a = pet.wear ? (ACC.find(x => x[0] === pet.wear) || [])[1] || '' : ''; return `<span class="petf" style="--ps:${size}px">${e}${a && s ? `<i>${a}</i>` : ''}</span>`; };
A.route('kpet', async view => {
  const P = A.P(), b = A.page(view, { crumbs: KC, title: '🐾 Thú cưng học cùng bé', sub: 'Bé học bài để kiếm đồ ăn (mỗi 10 XP được 1 món). Cho bạn ăn để bạn lớn lên và mở phụ kiện mới. Chạm vào bạn để nghe nói tiếng Anh.' });
  const pet = petOf(P);
  if (!pet) {
    b.innerHTML = `<div class="panel"><h2>Chọn một bạn thú cưng</h2><div class="petpick">${PETS.map(([k, e, n]) => `<button class="card" data-k="${k}"><span style="font-size:52px">${e}</span><b>${n}</b></button>`).join('')}</div>
      <label class="row" style="margin-top:14px">Đặt tên: <input id="petN" maxlength="16" placeholder="ví dụ: Bông" style="flex:1;min-height:44px;padding:0 12px;border:1px solid var(--line);background:var(--card)"></label></div>`;
    $$('.petpick button', b).forEach(x => x.onclick = () => { const nm = ($('#petN', b).value || '').trim() || PETS.find(p => p[0] === x.dataset.k)[2]; P.pet = { k: x.dataset.k, name: nm, love: 0, fed: {}, born: today(), wear: '' }; A.count('kpet'); A.save(true); A.toast(`🥚 ${nm} đang ở trong trứng. Cho ăn để trứng nở nhé!`); A.render(); });
    return;
  }
  const s = stageOf(pet.love || 0), nx = STAGES[s + 1], tr0 = treats(P), learned = ((P.days || {})[today()] || 0) > 0;
  const pe = PETS.find(x => x[0] === pet.k) || PETS[0];
  b.innerHTML = `<div class="petroom${learned ? ' happy' : ' sleepy'}">
      <div class="petname"><b>${esc(pet.name)}</b> · ${esc(pe[2])} · ${STAGES[s][2]}</div>
      <button class="petbig" id="petTap" aria-label="Chạm vào ${esc(pet.name)}">${A.petFace(P, 132)}</button>
      <div class="petmood">${learned ? '😊 Hôm nay bé đã học, bạn ấy rất vui!' : '😴 Bạn ấy đang buồn ngủ… Bé học 1 bài để đánh thức nhé!'}</div>
      <div class="petbub" id="petBub" hidden></div>
    </div>
    <div class="panel"><div class="row" style="justify-content:space-between"><b>${nx ? `Lớn lên: ${pet.love || 0}/${nx[0]} ❤️` : `Đã là Siêu sao! ${pet.love} ❤️`}</b><span class="chip">🍽 ${tr0} món ăn hôm nay</span></div>${nx ? A.bar((pet.love || 0) - STAGES[s][0], nx[0] - STAGES[s][0]) : ''}
      <div class="foods">${FOODS.map((f, i) => `<button class="food" data-f="${f}"${i < tr0 ? '' : ' disabled'} aria-label="Cho ăn ${f}">${f}</button>`).join('')}</div>
      ${tr0 ? '' : `<p class="mute" style="margin:8px 0 0">Hết đồ ăn rồi. Học thêm để kiếm: <a href="#newwords">Từ mới</a> · <a href="#daily">Thử thách</a> · <a href="#kplay">Khu vui chơi</a> · <a href="#ktrace">Tập viết</a>.</p>`}</div>
    <div class="panel"><h3>Phụ kiện</h3><div class="accs">${ACC.map(([k, e, n, need]) => `<button class="acc${pet.wear === k ? ' on' : ''}" data-a="${k}"${s >= need ? '' : ' disabled'}><span>${e}</span><small>${s >= need ? n : '🔒 ' + STAGES[need][2]}</small></button>`).join('')}<button class="acc${pet.wear ? '' : ' on'}" data-a=""><span>✖️</span><small>Không đeo</small></button></div></div>
    <p class="row"><button class="btn ghost sm" id="petRe">Đổi bạn khác</button></p>`;
  const bub = t => { const el = $('#petBub', b); el.textContent = t; el.hidden = false; clearTimeout(bub.t); bub.t = setTimeout(() => el.hidden = true, 2600); };
  $('#petTap', b).onclick = async () => {
    const big = $('#petTap', b); big.classList.remove('jump'); void big.offsetWidth; big.classList.add('jump');
    if (!s) { bub('…crack crack 🥚'); return; }
    let w = null; try { const lv = A.myLevel(); await A.needKids(); const pool = A.kidPool(lv && lv.kid ? lv.idx : 0).filter(x => x.emo); w = pool[Math.floor(Math.random() * pool.length)]; } catch (e) { }
    if (w && Math.random() < .7) { bub(`${w.emo} ${w.w}! (${w.vn})`); A.say(`${w.w}!`); } else { const t = PH.happy[Math.floor(Math.random() * PH.happy.length)]; bub(t); A.say(t); }
  };
  $$('.food', b).forEach(f => f.onclick = () => {
    if (treats(P) <= 0) return;
    pet.fed = pet.fed || {}; pet.fed[today()] = (pet.fed[today()] || 0) + 1; const s0 = stageOf(pet.love || 0); pet.love = (pet.love || 0) + 10; A.count('kpetfeed'); A.save(true);
    const t = PH.feed[Math.floor(Math.random() * PH.feed.length)]; const s1 = stageOf(pet.love);
    if (s1 > s0) { A.confetti && A.confetti(document.body); A.toast(s0 === 0 ? `🐣 Trứng đã nở! Chào ${pet.name}!` : `🎉 ${pet.name} đã lớn: ${STAGES[s1][2]}!`); A.say(s0 === 0 ? 'Hello! Nice to meet you!' : 'I am growing up!'); setTimeout(() => A.render(), 900); return; }
    A.render(); setTimeout(() => { const nb = $('#petBub'); if (nb) { nb.textContent = `${f.dataset.f} ${t}`; nb.hidden = false; } A.say(t); }, 60);
  });
  $$('.acc', b).forEach(x => x.onclick = () => { pet.wear = x.dataset.a; A.save(true); A.render(); });
  $('#petRe', b).onclick = () => A.modal(`<h2>Đổi bạn khác?</h2><p>${esc(pet.name)} và ${pet.love || 0} ❤️ sẽ được giữ lại nếu bé đổi về sau.</p><div class="row"><button class="btn" id="mOk">Đổi</button><button class="btn ghost" data-close>Thôi</button></div>`, m => { $('#mOk', m).onclick = () => { P.petOld = P.petOld || {}; P.petOld[pet.k] = pet; delete P.pet; A.save(true); m.hidden = true; A.render(); }; });
});

/* ---------- nói theo & ghi âm ---------- */
A.route('krec', async view => {
  await A.needKids(); const lv = A.myLevel(), idx = lv && lv.kid ? lv.idx : 0;
  const pool = A.shuffle(A.kidPool(idx).filter(x => x.emo && x.w.length < 24)).slice(0, 10);
  const b = A.page(view, { crumbs: KC, title: '🎙 Nói theo & ghi âm', sub: 'Nghe mẫu → bấm Ghi âm và nói theo → nghe lại giọng của bé và so với mẫu. Bố mẹ chấm sao cho bé. Bản ghi chỉ nằm trên máy, không gửi đi đâu.' });
  const can = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  let i = 0, rec = null, url = null, stream = null;
  const draw = () => {
    const w = pool[i];
    b.innerHTML = `<div class="recbox"><div class="recq">${i + 1}/${pool.length}</div><div class="recemo">${w.emo}</div><div class="recw">${esc(w.w)}</div><div class="mute">${esc(w.vn)}</div>
      <div class="recbtns"><button class="btn soft big" id="rS">🔊 Nghe mẫu</button><button class="btn big recbtn" id="rR"${can ? '' : ' disabled'}>🎙 Ghi âm</button><button class="btn ghost big" id="rP" ${url ? '' : 'disabled'}>▶ Giọng bé</button><button class="btn ghost big" id="rC" ${url ? '' : 'disabled'}>🔁 So sánh</button></div>
      ${can ? '' : `<p class="note">Trình duyệt / khung này không cho ghi âm. Mở bản website để dùng: <a href="${esc((A.webUrl || 'https://ducnguyen7999.github.io/LingoEngo/') + '#krec')}" target="_blank" rel="noopener">mở website</a>. Bé vẫn có thể nghe mẫu và nói theo.</p>`}
      <div class="recstars" ${url ? '' : 'hidden'}><span>Bố mẹ chấm:</span>${[1, 2, 3].map(n => `<button data-n="${n}" aria-label="${n} sao">${'⭐'.repeat(n)}</button>`).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:8px">${i > 0 ? '<button class="btn ghost sm" id="rB">← Trước</button>' : ''}<button class="btn ghost sm" id="rN">${i < pool.length - 1 ? 'Từ tiếp →' : 'Xong 🎉'}</button></div></div>`;
    const model = () => A.say(w.w);
    $('#rS', b).onclick = model;
    $('#rR', b).onclick = async () => {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const ch = [];
        rec = new MediaRecorder(stream); rec.ondataavailable = e => e.data.size && ch.push(e.data);
        rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(ch, { type: rec.mimeType || 'audio/webm' })); A.count('krec'); draw(); setTimeout(() => $('#rP', b) && $('#rP', b).click(), 150); };
        rec.start(); const btn = $('#rR', b); btn.textContent = '⏹ Dừng'; btn.classList.add('on'); setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 4000);
      } catch (e) { A.toast('Chưa được phép dùng micro. Bấm cho phép micro trên trình duyệt rồi thử lại.'); }
    };
    const play = () => new Promise(ok => { if (!url) return ok(); const a = new Audio(url); a.onended = ok; a.onerror = ok; a.play().catch(ok); });
    $('#rP', b).onclick = play;
    $('#rC', b).onclick = async () => { await A.say(w.w); await new Promise(r => setTimeout(r, 300)); await play(); };
    $$('.recstars button', b).forEach(x => x.onclick = () => { const n = +x.dataset.n; A.addXP(n * 2, 'Nói theo'); A.toast(['', 'Cố lên! 💪', 'Giỏi lắm! 👏', 'Xuất sắc! 🌟'][n]); if (n === 3) A.confetti && A.confetti(document.body); next(); });
    $('#rN', b).onclick = next; const bk = $('#rB', b); if (bk) bk.onclick = () => { i--; url = null; draw(); };
    setTimeout(model, 300);
  };
  const next = () => { if (i < pool.length - 1) { i++; url = null; draw(); } else { A.count('krecdone'); b.innerHTML = `<div class="empty"><div style="font-size:64px">🎉</div><h2>Bé đã nói theo ${pool.length} từ!</h2><p><a class="btn" href="#krec">Luyện lượt mới</a> <a class="btn ghost" href="#kids">Về khu Trẻ em</a></p></div>`; } };
  draw();
});

/* ---------- báo cáo tuần ---------- */
const kidProfiles = () => A.profiles().filter(p => { const P = A.store().p[p.id]; const L = P && A.myLevel(P); return L && L.kid; });
const weekOf = P => {
  const days = []; for (let k = 6; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); days.push(A.dayKey(d)); }
  const mins = P.mins || {}, xp = P.days || {};
  return { days, mins: days.map(k => Math.round(mins[k] || 0)), xp: days.map(k => xp[k] || 0), act: days.filter(k => (xp[k] || 0) > 0).length,
    tMin: Math.round(days.reduce((n, k) => n + (mins[k] || 0), 0)), tXP: days.reduce((n, k) => n + (xp[k] || 0), 0),
    known: Object.keys(P.known || {}).filter(k => k.startsWith('k:')).length, badges: A.rankOf ? A.rankOf(P).n : Object.keys(P.badges || {}).length,
    miss: Object.entries(P.miss || {}).sort((a, b) => b[1].n - a[1].n).slice(0, 6).map(([w, m]) => [w, m.vn || '']),
    trace: Object.keys(P.trace || {}).length, rec: (P.cnt || {}).krec || 0, games: ((P.cnt || {}).kplay || 0) + ((P.cnt || {}).game || 0) };
};
const tip = W => W.act >= 5 ? 'Bé học rất đều! Giữ nhịp 10–20 phút mỗi ngày và khen bé thật nhiều.' : W.act >= 3 ? 'Bé học khá đều. Thử đặt giờ học cố định (sau bữa tối) để đủ 5 ngày/tuần.' : W.act >= 1 ? 'Tuần này bé học ít. Cùng bé chơi Khu vui chơi hoặc cho thú cưng ăn để tạo hứng thú.' : 'Tuần này bé chưa học. Bắt đầu nhẹ nhàng với 5 phút Tập viết hoặc truyện tranh nhé.';
A.route('kreport', async (view, args) => {
  const profs = kidProfiles(), b0 = A.page(view, { crumbs: [['home', 'Trang chủ'], ['parent', 'Phụ huynh']], title: '📊 Báo cáo tuần của bé', sub: '7 ngày gần nhất. Lưu thành ảnh để gửi cho gia đình hoặc thầy cô.' });
  if (!profs.length) { b0.innerHTML = '<div class="empty">Chưa có hồ sơ trẻ em. Tạo hồ sơ cho bé trong <a href="#taikhoan">Hồ sơ người học</a>.</div>'; return; }
  const pr = profs.find(p => p.id === args[0]) || profs.find(p => p.id === A.prof().id) || profs[0], P = A.store().p[pr.id], W = weekOf(P), mx = Math.max(10, ...W.mins), DN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const R = A.rankOf ? A.rankOf(P) : { emo: '🌱', lv: 1, tier: '' };
  b0.innerHTML = `${profs.length > 1 ? `<nav class="zswitch">${profs.map(p => `<a href="#kreport-${p.id}"${p.id === pr.id ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`).join('')}</nav>` : ''}
    <div class="rpcard" id="rpCard"><div class="rphd">${A.avatar ? A.avatar(pr, 64) : ''}<div><h2>${esc(pr.name)}</h2><span class="mute">Tuần ${W.days[0].slice(8)}/${W.days[0].slice(5, 7)} – ${W.days[6].slice(8)}/${W.days[6].slice(5, 7)} · ${R.emo} Hạng ${esc(R.tier || '')}</span></div>${A.petFace(P, 56)}</div>
      <div class="kpis"><div><b>${W.tMin}</b><span>phút học</span></div><div><b>${W.act}/7</b><span>ngày có học</span></div><div><b>${W.tXP}</b><span>XP</span></div><div><b>${W.known}</b><span>thẻ đã biết</span></div></div>
      <div class="mbars rpbars">${W.days.map((k, j) => `<div title="${k}: ${W.mins[j]} phút"><i style="height:${Math.round(100 * W.mins[j] / mx)}%"></i><small>${DN[new Date(k + 'T12:00').getDay()]}</small></div>`).join('')}</div>
      <ul class="kv"><li><span>✍️ Chữ đã tập viết</span><b>${W.trace}</b></li><li><span>🎙 Lượt nói theo</span><b>${W.rec}</b></li><li><span>🎪 Lượt chơi</span><b>${W.games}</b></li><li><span>🏅 Thành tựu</span><b>${W.badges}</b></li></ul>
      ${W.miss.length ? `<p><b>Từ cần ôn:</b> ${W.miss.map(([w, v]) => `${esc(w)}${v ? ` (${esc(v)})` : ''}`).join(', ')}</p>` : ''}
      <div class="note">💡 ${esc(tip(W))}</div></div>
    <div class="row" style="margin-top:14px"><button class="btn" id="rpSave">🖼 Lưu thành ảnh</button><a class="btn ghost" href="#parent-${pr.id}">Xem chi tiết</a></div>`;
  $('#rpSave', b0).onclick = () => saveReport(pr, P, W, R);
});
async function saveReport(pr, P, W, R) {
  const c = document.createElement('canvas'), S = 2; c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const F = (w, s) => `${w} ${s}px BVP, "Be Vietnam Pro", system-ui, sans-serif`;
  const gr = x.createLinearGradient(0, 0, 1080, 1350); gr.addColorStop(0, '#ecfeff'); gr.addColorStop(.5, '#eff6ff'); gr.addColorStop(1, '#eef2ff'); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1350);
  const box = (X, Y, w, h, r = 28) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); };
  x.fillStyle = '#fff'; box(60, 60, 960, 1230, 40);
  const hg = x.createLinearGradient(60, 60, 1020, 260); hg.addColorStop(0, '#06b6d4'); hg.addColorStop(.55, '#2563eb'); hg.addColorStop(1, '#4f46e5'); x.fillStyle = hg; box(60, 60, 960, 220, 40); x.fillRect(60, 200, 960, 80);
  x.fillStyle = '#fff'; x.font = F(800, 34); x.fillText('Lingo Engo · Báo cáo tuần', 110, 130);
  x.font = F(800, 64); x.fillText(pr.name.slice(0, 22), 110, 210);
  x.font = F(500, 30); x.fillText(`${W.days[0].slice(8)}/${W.days[0].slice(5, 7)} – ${W.days[6].slice(8)}/${W.days[6].slice(5, 7)}/${W.days[6].slice(0, 4)} · ${R.emo} Hạng ${R.tier}`, 110, 258);
  const pet = P.pet; if (pet) { x.font = F(400, 110); x.textAlign = 'right'; x.fillText(stageOf(pet.love || 0) ? (PETS.find(p => p[0] === pet.k) || PETS[0])[1] : '🥚', 980, 230); x.textAlign = 'left'; }
  const K = [[W.tMin, 'phút học'], [W.act + '/7', 'ngày có học'], [W.tXP, 'XP'], [W.known, 'thẻ đã biết']];
  K.forEach(([v, t], j) => { const X = 100 + j * 225; x.fillStyle = '#f1f5ff'; box(X, 320, 205, 150, 24); x.fillStyle = '#1d4ed8'; x.font = F(800, 54); x.fillText(String(v), X + 22, 400); x.fillStyle = '#5b6270'; x.font = F(500, 24); x.fillText(t, X + 22, 444); });
  x.fillStyle = '#14161a'; x.font = F(800, 34); x.fillText('Thời gian học mỗi ngày (phút)', 100, 540);
  const mx = Math.max(10, ...W.mins), DN = A.lang && A.lang() === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  W.days.forEach((k, j) => { const X = 110 + j * 128, h = Math.round(220 * W.mins[j] / mx); x.fillStyle = '#e3e7ef'; box(X, 570, 84, 220, 16); if (h) { const bg = x.createLinearGradient(0, 790 - h, 0, 790); bg.addColorStop(0, '#22d3ee'); bg.addColorStop(1, '#2563eb'); x.fillStyle = bg; box(X, 790 - h, 84, h, 16); } x.fillStyle = '#5b6270'; x.font = F(700, 24); x.textAlign = 'center'; x.fillText(DN[new Date(k + 'T12:00').getDay()], X + 42, 826); x.fillStyle = '#14161a'; x.fillText(String(W.mins[j]), X + 42, 790 - h - 10 < 600 ? 600 : 790 - h - 10); x.textAlign = 'left'; });
  const L = [['✍️ Chữ đã tập viết', W.trace], ['🎙 Lượt nói theo', W.rec], ['🎪 Lượt chơi', W.games], ['🏅 Thành tựu', W.badges]];
  x.font = F(500, 30); L.forEach(([t, v], j) => { const Y = 900 + j * 52; x.fillStyle = '#14161a'; x.fillText(t, 100, Y); x.font = F(800, 30); x.textAlign = 'right'; x.fillText(String(v), 980, Y); x.textAlign = 'left'; x.font = F(500, 30); });
  let Y = 1130; if (W.miss.length) { x.font = F(800, 28); x.fillStyle = '#be123c'; x.fillText('Từ cần ôn: ' + W.miss.map(m => m[0]).join(', ').slice(0, 60), 100, Y); Y += 50; }
  x.fillStyle = '#0f766e'; x.font = F(500, 26); const words = ('💡 ' + tip(W)).split(' '); let line = ''; words.forEach(w => { if (x.measureText(line + w).width > 880) { x.fillText(line, 100, Y); Y += 38; line = ''; } line += w + ' '; }); x.fillText(line, 100, Y);
  x.fillStyle = '#94a3b8'; x.font = F(500, 22); x.fillText('© 2026 Duc Nguyen. All rights reserved.', 100, 1262);
  const name = `bao-cao-tuan-${(pr.name || 'be').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'be'}-${W.days[6]}.png`;
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
  if (DLS) { try { await DLS.save({ filename: name, data: new Uint8Array(await blob.arrayBuffer()) }); A.toast('✓ Đã lưu ảnh báo cáo'); return; } catch (e) { if (e && e.code === 'declined') return A.toast('Bạn đã huỷ lưu ảnh'); } }
  try { if (navigator.canShare && navigator.canShare({ files: [new File([blob], name, { type: 'image/png' })] }) && /Android|iPhone|iPad/.test(navigator.userAgent)) { await navigator.share({ files: [new File([blob], name, { type: 'image/png' })], title: 'Báo cáo tuần' }); return; } } catch (e) { }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000); A.toast('✓ Đã tải ảnh báo cáo');
}

/* ---------- lối vào: khu Trẻ em + Góc phụ huynh ---------- */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, view = $('#view');
    if (n === 'kids' && view && !$('.k2grid', view)) {
      const P = A.P(), pet = petOf(P), T = Object.keys(P.trace || {}).length;
      const html = `<h2 class="hubh">Bé tự làm <span class="mute">4</span></h2><div class="grid hubgrid k2grid">
        <a class="card hcard" href="#kpet"><span class="tab"></span><div class="hrow"><span class="hic">${pet ? A.petFace(P, 30) : '🐾'}</span><div><h3>${pet ? esc(pet.name) : 'Thú cưng học cùng bé'}</h3><span class="en">${pet ? `${STAGES[stageOf(pet.love || 0)][2]} · ${treats(P)} món ăn đang chờ` : 'Học bài kiếm đồ ăn, nuôi bạn lớn lên'}</span></div></div></a>
        <a class="card hcard" href="#ktrace"><span class="tab"></span><div class="hrow"><span class="hic">✍️</span><div><h3>Tập viết chữ & số</h3><span class="en">Tô chữ A–Z, a–z, số 0–10 · nghe âm phonics · ${T}/62 đã tô</span></div></div></a>
        <a class="card hcard" href="#krec"><span class="tab"></span><div class="hrow"><span class="hic">🎙</span><div><h3>Nói theo & ghi âm</h3><span class="en">Nghe mẫu, ghi giọng bé, nghe lại và so sánh</span></div></div></a>
        <a class="card hcard" href="#kreport"><span class="tab"></span><div class="hrow"><span class="hic">📊</span><div><h3>Báo cáo tuần cho bố mẹ</h3><span class="en">Tổng kết 7 ngày, lưu thành ảnh</span></div></div></a></div>`;
      const first = $('.hubh', view); if (first) first.insertAdjacentHTML('beforebegin', html); else (view.querySelector('.pb') || view).insertAdjacentHTML('beforeend', html);
    }
    if (n === 'parent' && view && !$('.rplink', view) && kidProfiles().length) { const pb = $('.pb', view); pb && pb.insertAdjacentHTML('afterbegin', `<p class="rplink"><a class="btn soft" href="#kreport">📊 Báo cáo tuần (lưu ảnh)</a></p>`); }
  } catch (e) { }
  return r;
};
A.webUrl = window.LE_CHANNEL ? 'https://ducnguyen7999.github.io/LingoEngo/' + window.LE_CHANNEL + '/' : 'https://ducnguyen7999.github.io/LingoEngo/';

/* thành tựu mới cho khu Trẻ em (định dạng [id, tên, mô tả, điều kiện]) */
[['trace10', 'Bé tập viết', 'Tô được 10 chữ / số', P => Object.keys(P.trace || {}).length >= 10],
 ['trace62', 'Viết đủ bảng', 'Tô đủ A–Z, a–z và 0–10', P => Object.keys(P.trace || {}).length >= 62],
 ['pet1', 'Trứng nở', 'Cho thú cưng ăn đến khi trứng nở', P => !!P.pet && (P.pet.love || 0) >= 30],
 ['pet4', 'Bạn thân', 'Nuôi thú cưng đến bậc Siêu sao', P => !!P.pet && (P.pet.love || 0) >= 700],
 ['rec20', 'Giọng hay', 'Ghi âm nói theo 20 lần', P => ((P.cnt || {}).krec || 0) >= 20]].forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
})();
