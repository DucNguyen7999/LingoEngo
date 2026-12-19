/* 3.9.0: đồng bộ tiến độ giữa các máy trên bản web (GitHub Pages) bằng Firebase: đăng nhập Google,
   mỗi người một vùng riêng users/<uid>/ (quy tắc Firestore: chỉ chính người đó đọc/ghi).
   Không chạy trong claude.ai (ở đó đã có kho lưu của Claude). Bản nào lưu sau thì thắng, máy trống không ghi đè. */
(function () {
'use strict';
const A = window.App, { esc, $ } = A;
const CFG = window.LE_FIREBASE;
const inClaude = /claude|anthropic/.test(location.hostname);
A.fire = { on: !!(CFG && CFG.apiKey && !inClaude), user: null, state: 'off' };
if (!A.fire.on) return;
const V = '13.4.0', CDN = `https://www.gstatic.com/firebasejs/${V}/`;
/* 4.1.1-beta.2: bản chính và beta dùng CHUNG users/<uid>/p và GỘP theo từng trường (A.mergeStores) thay vì bản mới hơn thay cả khối.
   users/<uid>/pb (tiến độ riêng của beta trước đây) được gộp vào p một lần trên mỗi máy rồi để nguyên làm bản dự phòng. */
const CHUNK = 200000, PC = 'p', PBM = 'lingoengo.pbm.';
let F = null, auth = null, fs = null, uid = null, unsub = null, wT = 0, busy = false, again = false, lastRemote = 0;
const dev = (() => { try { let d = localStorage.getItem('lingoengo.dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('lingoengo.dev', d); } return d + (A.channel ? '.' + A.channel : ''); } catch (e) { return 'x'; } })(); /* beta có mã máy riêng để bản chính cùng máy vẫn nhận được bản beta ghi */
const setSt = (state, msg) => { A.fire.state = state; A.cloud = { state: state === 'ok' ? 'ok' : state === 'sync' ? 'sync' : 'off', at: state === 'ok' ? Date.now() : 0, msg }; paint(); };
const paint = () => { document.querySelectorAll('.firebox').forEach(el => { el.innerHTML = boxHtml(); }); };
async function load() {
  if (F) return F;
  const [app, au, st] = await Promise.all([import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const { appCheckKey, aiModel, ...opt } = CFG; const fa = app.initializeApp(opt);
  /* 4.0.0-beta.8: App Check bằng reCAPTCHA Enterprise (Google Cloud Fraud Defense; reCAPTCHA v3 cũ đã ngừng) để Firebase AI Logic chỉ nhận yêu cầu từ website Lingo Engo. Key ID công khai, đặt appCheckKey trong fire-config.js; chưa có khoá thì bỏ qua. */
  if (CFG.appCheckKey) { try { const ac = await import(CDN + 'firebase-app-check.js'); ac.initializeAppCheck(fa, { provider: new ac.ReCaptchaEnterpriseProvider(CFG.appCheckKey), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn('App Check', e); } }
  auth = au.getAuth(fa); fs = st.getFirestore(fa);
  F = { au, st, app: fa }; return F;
}
const col = () => F.st.collection(fs, 'users', uid, PC);
async function readRemote(pc = PC) {
  const meta = await F.st.getDoc(F.st.doc(fs, 'users', uid, pc, 'meta'));
  if (!meta.exists()) return null;
  const m = meta.data(); let txt = '';
  for (let i = 0; i < m.n; i++) { const c = await F.st.getDoc(F.st.doc(fs, 'users', uid, pc, 'c' + i)); txt += c.exists() ? c.data().t : ''; }
  return { m, d: JSON.parse(txt) };
}
/* gộp bản trên mạng vào máy; trả về true nếu bản trên mạng còn thiếu gì đó của máy này (cần ghi lên) */
function mergeRemote(r, msg) {
  if (!r || !r.d || !r.d.profiles) return A.hasProgress();
  lastRemote = r.m.savedAt;
  A.mergeIn(r.d, msg);
  return A.hasProgress() && !A.sameStore(A.store(), r.d);
}
async function write() {
  if (!uid || !A.hasProgress()) return; if (busy) { again = true; return; } busy = true;
  try {
    /* trước khi ghi: nếu nơi khác (bản chính, máy khác) đã ghi bản mà máy này chưa thấy thì gộp vào trước, không ghi đè */
    const mt = await F.st.getDoc(F.st.doc(fs, 'users', uid, PC, 'meta'));
    if (mt.exists() && mt.data().savedAt !== lastRemote && mt.data().dev !== dev) { const r = await readRemote(); if (!mergeRemote(r, 'Đã gộp tiến độ mới từ tài khoản')) { setSt('ok', 'Đã đồng bộ với tài khoản ' + (A.fire.user.email || '')); busy = false; if (again) { again = false; write(); } return; } A.store().savedAt = Math.max(Date.now(), (lastRemote || 0) + 1); }
    const txt = A.exportData ? JSON.stringify(A.store()) : '', n = Math.ceil(txt.length / CHUNK) || 1, at = A.savedAt() || Date.now();
    for (let i = 0; i < n; i++) await F.st.setDoc(F.st.doc(fs, 'users', uid, PC, 'c' + i), { t: txt.slice(i * CHUNK, (i + 1) * CHUNK) });
    lastRemote = at;
    await F.st.setDoc(F.st.doc(fs, 'users', uid, PC, 'meta'), { n, savedAt: at, dev, ver: A.ver });
    setSt('ok', 'Đã đồng bộ với tài khoản ' + (A.fire.user.email || ''));
  } catch (e) { setSt('err', 'Chưa đồng bộ được (mất mạng?), tiến độ vẫn lưu trên máy này'); }
  busy = false; if (again) { again = false; write(); }
}
async function start(user) {
  uid = user.uid; A.fire.user = { email: user.email || '', name: user.displayName || '' };
  setSt('sync', 'Đang đồng bộ với tài khoản của bạn…');
  try {
    const r = await readRemote();
    let need = mergeRemote(r, 'Đã lấy tiến độ từ tài khoản của bạn');
    /* gộp một lần tiến độ beta cũ (users/<uid>/pb) */
    let pbk = PBM + uid, pbDone = true; try { pbDone = !!localStorage.getItem(pbk); } catch (e) { }
    if (!pbDone) { try { const rb = await readRemote('pb'); if (rb && rb.d && A.mergeIn(rb.d, 'Đã gộp tiến độ bản beta vào tài khoản')) need = true; if (rb && rb.d && A.hasProgress() && r && r.d && !A.sameStore(A.store(), r.d)) need = true; } catch (e) { pbDone = null; } }
    if ((A.current || {}).name === 'dangky' && A.P().reg) location.hash = '#home';
    if (need) { A.store().savedAt = Math.max(Date.now(), (lastRemote || 0) + 1); A.save(true, true); clearTimeout(wT); await write(); } else setSt('ok', 'Đã đồng bộ với tài khoản ' + (user.email || ''));
    if (pbDone === false) try { localStorage.setItem(pbk, '1'); } catch (e) { }
    /* máy khác lưu bản mới hơn → tự lấy về */
    unsub && unsub();
    unsub = F.st.onSnapshot(F.st.doc(fs, 'users', uid, PC, 'meta'), async s => {
      if (!s.exists() || s.metadata.hasPendingWrites) return; const m = s.data();
      if (m.dev !== dev && m.savedAt !== lastRemote) { lastRemote = m.savedAt; try { const r2 = await readRemote(); if (r2 && r2.d && mergeRemote(r2, 'Đã cập nhật tiến độ từ máy khác')) { A.store().savedAt = Math.max(Date.now(), (lastRemote || 0) + 1); A.save(true, true); } } catch (e) { } }
    });
  } catch (e) { setSt('err', 'Chưa đồng bộ được (mất mạng?), tiến độ vẫn lưu trên máy này'); }
}
A.onSaved = () => { if (!uid) return; clearTimeout(wT); wT = setTimeout(write, 3000); };
document.addEventListener('visibilitychange', () => { if (document.hidden && uid) { clearTimeout(wT); write(); } });
/* 3.9.2: đăng nhập Google bằng Google Identity Services (accounts.google.com) rồi signInWithCredential.
   Không mở trang lingo-engo.firebaseapp.com nữa: một số mạng / Wi-Fi ở VN chặn tên miền này (lỗi chứng chỉ NET::ERR_CERT_AUTHORITY_INVALID). */
const GCID = CFG.googleClientId || '181806632090-6henpsr6uh9l39fo37etb74ilmi97cta.apps.googleusercontent.com';
let gisP = null, gisOk = false;
const gis = () => gisP || (gisP = new Promise((ok, no) => {
  if (window.google && google.accounts && google.accounts.id) return ok(google.accounts.id);
  const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
  sc.onload = () => (window.google && google.accounts && google.accounts.id) ? ok(google.accounts.id) : no(new Error('gis'));
  sc.onerror = () => { gisP = null; no(new Error('gis')); }; document.head.appendChild(sc);
  setTimeout(() => no(new Error('gis-timeout')), 12000);
}));
async function gisInit() {
  const id = await gis();
  if (!gisOk) {
    id.initialize({ client_id: GCID, ux_mode: 'popup', itp_support: true, use_fedcm_for_button: true, use_fedcm_for_prompt: true,
      callback: async r => {
        try { await load(); await F.au.signInWithCredential(auth, F.au.GoogleAuthProvider.credential(r.credential)); A.toast('Đã đăng nhập bằng Google'); const c = document.querySelector('#modal:not([hidden]) [data-close]'); c && c.click(); }
        catch (e) { A.toast('Chưa đăng nhập được: ' + errTxt(e)); }
      } });
    gisOk = true;
  }
  return id;
}
/* cách cũ (qua firebaseapp.com) chỉ còn là dự phòng khi không tải được nút Google */
const oldGoogle = async () => {
  try {
    await load(); const p = new F.au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await F.au.signInWithPopup(auth, p); }
    catch (e) { if (e && /popup-blocked|operation-not-supported|web-storage/.test(e.code || '')) await F.au.signInWithRedirect(auth, p); else if (!/popup-closed|cancelled/.test((e && e.code) || '')) throw e; }
  } catch (e) { A.toast('Chưa đăng nhập được: ' + errTxt(e)); }
};
A.fireIn = () => A.fireLogin();
const ERR = { 'auth/invalid-credential': 'Sai email hoặc mật khẩu', 'auth/wrong-password': 'Sai mật khẩu', 'auth/user-not-found': 'Chưa có tài khoản với email này', 'auth/email-already-in-use': 'Email này đã có tài khoản, hãy bấm Đăng nhập', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự', 'auth/invalid-email': 'Email chưa đúng', 'auth/too-many-requests': 'Thử sai nhiều lần, đợi một lúc rồi thử lại', 'auth/network-request-failed': 'Mất mạng, thử lại sau', 'auth/operation-not-allowed': 'Cách đăng nhập này chưa được bật', 'auth/expired-action-code': 'Liên kết đã hết hạn', 'auth/invalid-action-code': 'Liên kết không còn dùng được' };
const errTxt = e => ERR[(e && e.code) || ''] || ((e && (e.code || e.message)) || String(e));
A.fireLogin = () => {
  A.modal(`<div class="lgbox"><button class="lgx" data-close aria-label="Đóng">✕</button>
    <div class="lghd"><span class="lgic">☁️</span><div><h2>Đăng nhập & đồng bộ</h2><p>Một tài khoản, tiến độ có trên mọi máy. Chỉ bạn xem được tiến độ của mình.</p></div></div>
    <div id="flG" class="lgg"><span class="mute small">Đang tải nút Google…</span></div>
    <div class="lgor"><span>hoặc dùng email</span></div>
    <div class="lgtabs" role="tablist"><button type="button" class="on" data-tab="in" role="tab">Đăng nhập</button><button type="button" data-tab="up" role="tab">Tạo tài khoản</button></div>
    <form class="lgform" id="flF" novalidate>
      <label class="lgf"><span>Email</span><input type="email" id="flE" autocomplete="email" placeholder="ban@vidu.com" required></label>
      <label class="lgf"><span>Mật khẩu</span><span class="lgpw"><input type="password" id="flP" autocomplete="current-password" placeholder="Ít nhất 6 ký tự"><button type="button" class="lgeye" aria-label="Hiện mật khẩu">👁</button></span></label>
      <p class="lgmsg" id="flM" role="status"></p>
      <button class="btn lgmain" data-fl="in" id="flGo">Đăng nhập</button>
      <div class="lglinks"><a href="#" data-fl="fg" id="flFg">Quên mật khẩu?</a><span class="mute" id="flGx">Nút Google lỗi? <a href="#" data-fl="g">Cách khác</a></span></div>${CFG.appCheckKey ? '<p class="lgrc">Trang được bảo vệ bởi reCAPTCHA; áp dụng <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Chính sách quyền riêng tư</a> và <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Điều khoản</a> của Google.</p>' : ''}
    </form></div>`,
    (box, close) => {
      const msg = (t, ok) => { const m = box.querySelector('#flM'); m.textContent = t; m.style.color = ok ? 'var(--ok)' : 'var(--bad)'; };
      gisInit().then(id => { const el = box.querySelector('#flG'); if (!el) return; el.innerHTML = ''; id.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', locale: 'vi', width: Math.min(400, (el.offsetWidth || 300)) }); })
        .catch(() => { const el = box.querySelector('#flG'); if (el) el.innerHTML = '<span class="small" style="color:var(--bad)">Không tải được nút Google (mạng chặn?)</span>'; });
      const go = box.querySelector('#flGo'), pwI = box.querySelector('#flP');
      box.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { box.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === t)); const up = t.dataset.tab === 'up'; go.dataset.fl = up ? 'up' : 'in'; go.textContent = up ? 'Tạo tài khoản' : 'Đăng nhập'; pwI.autocomplete = up ? 'new-password' : 'current-password'; box.querySelector('#flFg').hidden = up; msg(''); });
      box.querySelector('.lgeye').onclick = () => { const sh = pwI.type === 'password'; pwI.type = sh ? 'text' : 'password'; box.querySelector('.lgeye').textContent = sh ? '🙈' : '👁'; };
      box.querySelector('#flF').onsubmit = e => e.preventDefault();
      box.addEventListener('click', async e => {
        const b = e.target.closest('[data-fl]'); if (!b) return; e.preventDefault(); const k = b.dataset.fl;
        if (k === 'g') { e.preventDefault(); close(); return oldGoogle(); }
        const em = box.querySelector('#flE').value.trim(), pw = box.querySelector('#flP').value;
        if (!em) return msg('Nhập email trước nhé');
        try {
          await load(); b.disabled = true;
          if (k === 'fg') { await F.au.sendPasswordResetEmail(auth, em, ACS()); msg('Đã gửi thư đặt lại mật khẩu tới ' + em + ' (xem cả mục Thư rác).', true); }
          else if (k === 'in') { await F.au.signInWithEmailAndPassword(auth, em, pw); close(); A.toast('Đã đăng nhập'); }
          else { await F.au.createUserWithEmailAndPassword(auth, em, pw); F.au.sendEmailVerification(auth.currentUser, ACS()).catch(() => { }); close(); A.toast('Đã tạo tài khoản và đăng nhập'); }
        } catch (er) { msg(errTxt(er)); } finally { b.disabled = false; }
      });
    });
};
const ACS = () => ({ url: location.origin + location.pathname, handleCodeInApp: false });
/* liên kết trong thư (đặt lại mật khẩu, xác minh email) mở thẳng trong Lingo Engo: ?mode=resetPassword&oobCode=… */
async function actionLink() {
  const q = new URLSearchParams(location.search), mode = q.get('mode'), code = q.get('oobCode'); if (!mode || !code) return;
  const clean = () => history.replaceState(null, '', location.pathname + (location.hash || '#home'));
  try {
    await load();
    if (mode === 'verifyEmail') { await F.au.applyActionCode(auth, code); clean(); A.toast('✓ Đã xác minh email'); return; }
    if (mode === 'resetPassword') {
      const em = await F.au.verifyPasswordResetCode(auth, code);
      A.modal(`<h2>🔑 Đặt mật khẩu mới</h2><p class="mute">Tài khoản: <b>${esc(em)}</b></p><label>Mật khẩu mới<input type="password" id="rpP" autocomplete="new-password" placeholder="Ít nhất 6 ký tự"></label><p class="small" id="rpM" style="min-height:1.4em;margin:8px 0;color:var(--bad)"></p><div class="row" style="gap:8px"><button class="btn" id="rpGo">Lưu mật khẩu & đăng nhập</button><button class="btn ghost" data-close>Huỷ</button></div>`, (box, close) => {
        box.querySelector('#rpGo').onclick = async () => { const pw = box.querySelector('#rpP').value;
          try { await F.au.confirmPasswordReset(auth, code, pw); await F.au.signInWithEmailAndPassword(auth, em, pw); clean(); close(); A.toast('✓ Đã đổi mật khẩu và đăng nhập'); }
          catch (e) { box.querySelector('#rpM').textContent = errTxt(e); } };
      });
      return;
    }
    clean();
  } catch (e) { clean(); A.toast('Liên kết đã hết hạn hoặc đã dùng rồi. Hãy gửi lại thư.'); }
}
setTimeout(actionLink, 600);
A.fireOut = async () => { try { await load(); unsub && unsub(); unsub = null; await F.au.signOut(auth); uid = null; A.fire.user = null; setSt('off', 'Chỉ lưu trên máy này'); A.render(); } catch (e) { } };
A.fireBox = () => boxHtml();
const boxHtml = () => {
  const u = A.fire.user;
  if (!u) return `<p><b>☁️ Đồng bộ mọi máy</b> · đăng nhập (Google hoặc email) để tiến độ tự lưu lên mạng và tự có trên điện thoại, máy tính khác.</p><button class="btn" data-fire="in">Đăng nhập để đồng bộ (Google hoặc email)</button>`;
  return `<p><b>${A.fire.state === 'ok' ? '✅' : A.fire.state === 'sync' ? '🔄' : '⚠️'} ${esc(A.cloud.msg || '')}</b></p><p class="mute">Mở Lingo Engo ở máy khác và đăng nhập cùng tài khoản là học tiếp được.</p><button class="btn sm ghost" data-fire="out">Đăng xuất</button>`;
};
document.addEventListener('click', e => { const t = e.target.closest('[data-fire]'); if (!t) return; if (t.dataset.fire === 'in') A.fireLogin(); else A.fireOut(); });
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const v = $('#view'), n = (A.current || {}).name;
    if (n === 'caidat' && v && !$('.firebox', v)) { const sl = $('#saoluu', v); const h = `<div class="panel firebox" style="margin-bottom:14px">${boxHtml()}</div>`; if (sl) sl.insertAdjacentHTML('afterend', h); }
    if (n === 'dangky' && v && !A.fire.user && !$('.firedk', v)) { const pb = $('.pb', v) || v; pb.insertAdjacentHTML('afterbegin', `<div class="panel firedk" style="margin-bottom:14px"><b>☁️ Đã học Lingo Engo ở máy khác?</b><p class="mute" style="margin:4px 0 8px">Đăng nhập tài khoản của bạn để lấy lại toàn bộ tiến độ, không cần đăng ký lại.</p><button class="btn" data-fire="in">Đăng nhập (Google hoặc email)</button></div>`); }
    /* 4.0.0-beta.9: thẻ tài khoản cuối menu do A.sideAcct (v-tidy.js) vẽ */
    if (n === 'home' && v && !A.fire.user) { const nag = $('.bknag .row', v); if (nag && !$('[data-fire]', nag)) nag.insertAdjacentHTML('afterbegin', '<button class="btn sm" data-fire="in">☁️ Đăng nhập để tự đồng bộ</button>'); }
  } catch (e) { }
  return r;
};
/* 4.0.0: đọc/ghi tài liệu dùng chung trên web (cấu hình lễ tết, kiểm tra quản trị viên). Quyền do luật bảo mật Firestore quyết định. */
A.fireDoc = {
  get: async (...p) => { await load(); return F.st.getDoc(F.st.doc(fs, ...p)); },
  set: async (data, ...p) => { await load(); return F.st.setDoc(F.st.doc(fs, ...p), data); },
  watch: async (cb, err, ...p) => { await load(); return F.st.onSnapshot(F.st.doc(fs, ...p), cb, err); }
};
/* 4.0.0-beta.6: AI miễn phí trên website = Google Gemini qua Firebase AI Logic (Gemini Developer API, gói Spark không cần thẻ).
   Cần đăng nhập; mỗi máy tối đa AIDAY lượt/ngày (giới hạn chung của dự án ~500 lượt/ngày). Thử lần lượt các model flash-lite, nhớ model chạy được. */
const AIM = [...(CFG.aiModel ? [CFG.aiModel] : []), 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite'], AIDAY = 40, AIQ = 'lingoengo.aiq', AIMK = 'lingoengo.aim';
let AIX = null;
const aiE = c => { const e = new Error(c); e.code = c; return e; };
const aiQ = () => { let q = {}; try { q = JSON.parse(localStorage.getItem(AIQ) || '{}'); } catch (e) { } return q.d === A.dayKey() ? q : { d: A.dayKey(), n: 0 }; };
A.fire.aiDay = AIDAY;
A.fire.aiLeft = () => Math.max(0, AIDAY - aiQ().n);
A.fire.ai = async (prompt, o = {}) => {
  if (!A.fire.user) throw aiE('need_login');
  const q = aiQ(); if (q.n >= AIDAY) throw aiE('quota_day');
  try { await load(); if (!AIX) AIX = await import(CDN + 'firebase-ai.js'); } catch (e) { throw aiE('net'); }
  const ai = AIX.getAI(F.app, { backend: new AIX.GoogleAIBackend() });
  let saved = ''; try { saved = localStorage.getItem(AIMK) || ''; } catch (e) { }
  const list = saved && AIM.includes(saved) ? [saved, ...AIM.filter(m => m !== saved)] : AIM;
  let last = null;
  for (const m of list) {
    try {
      const gm = AIX.getGenerativeModel(ai, { model: m, generationConfig: Object.assign({ temperature: 0.7, maxOutputTokens: o.max || 3000 }, o.json ? { responseMimeType: 'application/json' } : {}) });
      const t = (await gm.generateContent(prompt)).response.text();
      try { localStorage.setItem(AIMK, m); q.n++; localStorage.setItem(AIQ, JSON.stringify(q)); } catch (e) { }
      return t;
    } catch (e) {
      last = e; const s = String((e && (e.message || e.code)) || e);
      if (/404|not found|NOT_FOUND|no longer available|is not supported/i.test(s)) continue;
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(s)) throw aiE('quota');
      if (/403|PERMISSION_DENIED|API_NOT_ACTIVATED|has not been used|SERVICE_DISABLED|api-not-enabled/i.test(s)) throw aiE('off');
      if (/fetch|network|Failed to/i.test(s)) throw aiE('net');
      throw e;
    }
  }
  throw last || aiE('off');
};
/* đã đăng nhập từ trước → tự đồng bộ khi mở app */
let booted = false, booting = false, curU = null;
async function fireBoot() {
  if (booted || booting) return; booting = true;
  try {
    await load();
    F.au.getRedirectResult(auth).catch(() => { });
    F.au.onAuthStateChanged(auth, u => { curU = u || null; if (u) start(u); else if (uid) { uid = null; A.fire.user = null; setSt('off', 'Chỉ lưu trên máy này'); } try { window.dispatchEvent(new CustomEvent('le-fire-user', { detail: !!u })); } catch (e) { } });
    booted = true;
  } catch (e) { A.fire.state = 'err'; F = null; }
  booting = false;
}
setTimeout(fireBoot, 200);
/* 4.2.2: mở app lúc không có mạng rồi mới có mạng lại → tải Firebase và đồng bộ ngay, không cần mở lại app.
   Đang đăng nhập mà lần đồng bộ trước lỗi (mất mạng) → đồng bộ lại: gộp bản trên mạng rồi ghi phần học lúc offline lên. */
let reT = 0;
const resync = () => { clearTimeout(reT); reT = setTimeout(() => {
  if (navigator.onLine === false) return;
  if (!booted) return fireBoot();
  if (curU && (A.fire.state === 'err' || !unsub)) start(curU);
  else if (uid) { clearTimeout(wT); write(); }
}, 1200); };
addEventListener('online', resync);
document.addEventListener('visibilitychange', () => { if (!document.hidden && (!booted || A.fire.state === 'err')) resync(); });
})();
