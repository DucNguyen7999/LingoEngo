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
const CHUNK = 200000;
let F = null, auth = null, fs = null, uid = null, unsub = null, wT = 0, busy = false, again = false, lastRemote = 0;
const dev = (() => { try { let d = localStorage.getItem('lingoengo.dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('lingoengo.dev', d); } return d; } catch (e) { return 'x'; } })();
const setSt = (state, msg) => { A.fire.state = state; A.cloud = { state: state === 'ok' ? 'ok' : state === 'sync' ? 'sync' : 'off', at: state === 'ok' ? Date.now() : 0, msg }; paint(); };
const paint = () => { document.querySelectorAll('.firebox').forEach(el => { el.innerHTML = boxHtml(); }); };
async function load() {
  if (F) return F;
  const [app, au, st] = await Promise.all([import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const fa = app.initializeApp(CFG);
  auth = au.getAuth(fa); fs = st.getFirestore(fa);
  F = { au, st }; return F;
}
const col = () => F.st.collection(fs, 'users', uid, 'p');
async function readRemote() {
  const meta = await F.st.getDoc(F.st.doc(fs, 'users', uid, 'p', 'meta'));
  if (!meta.exists()) return null;
  const m = meta.data(); let txt = '';
  for (let i = 0; i < m.n; i++) { const c = await F.st.getDoc(F.st.doc(fs, 'users', uid, 'p', 'c' + i)); txt += c.exists() ? c.data().t : ''; }
  return { m, d: JSON.parse(txt) };
}
async function write() {
  if (!uid || !A.hasProgress()) return; if (busy) { again = true; return; } busy = true;
  try {
    const txt = A.exportData ? JSON.stringify(A.store()) : '', n = Math.ceil(txt.length / CHUNK) || 1, at = A.savedAt() || Date.now();
    for (let i = 0; i < n; i++) await F.st.setDoc(F.st.doc(fs, 'users', uid, 'p', 'c' + i), { t: txt.slice(i * CHUNK, (i + 1) * CHUNK) });
    lastRemote = at;
    await F.st.setDoc(F.st.doc(fs, 'users', uid, 'p', 'meta'), { n, savedAt: at, dev, ver: A.ver });
    setSt('ok', 'Đã đồng bộ với tài khoản ' + (A.fire.user.email || ''));
  } catch (e) { setSt('err', 'Chưa đồng bộ được (mất mạng?), tiến độ vẫn lưu trên máy này'); }
  busy = false; if (again) { again = false; write(); }
}
async function start(user) {
  uid = user.uid; A.fire.user = { email: user.email || '', name: user.displayName || '' };
  setSt('sync', 'Đang đồng bộ với tài khoản của bạn…');
  try {
    const r = await readRemote();
    if (r && r.d && (r.m.savedAt > A.savedAt() || !A.hasProgress())) { lastRemote = r.m.savedAt; A.adoptStore(r.d, 'Đã lấy tiến độ từ tài khoản của bạn'); }
    if ((A.current || {}).name === 'dangky' && A.P().reg) location.hash = '#home';
    if (A.hasProgress() && (!r || A.savedAt() > r.m.savedAt)) await write(); else setSt('ok', 'Đã đồng bộ với tài khoản ' + (user.email || ''));
    /* máy khác lưu bản mới hơn → tự lấy về */
    unsub && unsub();
    unsub = F.st.onSnapshot(F.st.doc(fs, 'users', uid, 'p', 'meta'), async s => {
      if (!s.exists() || s.metadata.hasPendingWrites) return; const m = s.data();
      if (m.dev !== dev && m.savedAt > A.savedAt() && m.savedAt !== lastRemote) { lastRemote = m.savedAt; try { const r2 = await readRemote(); if (r2 && r2.d) A.adoptStore(r2.d, 'Đã cập nhật tiến độ từ máy khác'); } catch (e) { } }
    });
  } catch (e) { setSt('err', 'Chưa đồng bộ được (mất mạng?), tiến độ vẫn lưu trên máy này'); }
}
A.onSaved = () => { if (!uid) return; clearTimeout(wT); wT = setTimeout(write, 3000); };
document.addEventListener('visibilitychange', () => { if (document.hidden && uid) { clearTimeout(wT); write(); } });
A.fireIn = async () => {
  try {
    await load(); const p = new F.au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await F.au.signInWithPopup(auth, p); }
    catch (e) { if (e && /popup-blocked|operation-not-supported|web-storage/.test(e.code || '')) await F.au.signInWithRedirect(auth, p); else if (!/popup-closed|cancelled/.test((e && e.code) || '')) throw e; }
  } catch (e) { A.toast('Chưa đăng nhập được: ' + errTxt(e)); }
};
const ERR = { 'auth/invalid-credential': 'Sai email hoặc mật khẩu', 'auth/wrong-password': 'Sai mật khẩu', 'auth/user-not-found': 'Chưa có tài khoản với email này', 'auth/email-already-in-use': 'Email này đã có tài khoản, hãy bấm Đăng nhập', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự', 'auth/invalid-email': 'Email chưa đúng', 'auth/too-many-requests': 'Thử sai nhiều lần, đợi một lúc rồi thử lại', 'auth/network-request-failed': 'Mất mạng, thử lại sau', 'auth/operation-not-allowed': 'Cách đăng nhập này chưa được bật' };
const errTxt = e => ERR[(e && e.code) || ''] || ((e && (e.code || e.message)) || String(e));
A.fireLogin = () => {
  A.modal(`<h2>☁️ Đăng nhập để đồng bộ tiến độ</h2><p class="mute">Đăng nhập cùng một tài khoản trên mọi máy là tiến độ tự cập nhật. Mỗi người chỉ xem được tiến độ của chính mình.</p>
    <button class="btn" data-fl="g" style="width:100%;margin:6px 0 12px">Đăng nhập bằng Google</button>
    <p class="mute" style="text-align:center;margin:4px 0">hoặc dùng email bất kỳ</p>
    <label>Email<input type="email" id="flE" autocomplete="email" placeholder="ban@vidu.com"></label>
    <label style="margin-top:8px;display:block">Mật khẩu<input type="password" id="flP" autocomplete="current-password" placeholder="Ít nhất 6 ký tự"></label>
    <p class="small" id="flM" style="min-height:1.4em;margin:8px 0;color:var(--bad)"></p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-fl="in">Đăng nhập</button><button class="btn ghost" data-fl="up">Tạo tài khoản mới</button><button class="btn ghost" data-fl="fg">Quên mật khẩu</button><button class="btn ghost" data-close>Đóng</button></div>`,
    (box, close) => {
      const msg = (t, ok) => { const m = box.querySelector('#flM'); m.textContent = t; m.style.color = ok ? 'var(--ok)' : 'var(--bad)'; };
      box.addEventListener('click', async e => {
        const b = e.target.closest('[data-fl]'); if (!b) return; const k = b.dataset.fl;
        if (k === 'g') { close(); return A.fireIn(); }
        const em = box.querySelector('#flE').value.trim(), pw = box.querySelector('#flP').value;
        if (!em) return msg('Nhập email trước nhé');
        try {
          await load(); b.disabled = true;
          if (k === 'fg') { await F.au.sendPasswordResetEmail(auth, em); msg('Đã gửi thư đặt lại mật khẩu tới ' + em + ' (xem cả mục Thư rác).', true); }
          else if (k === 'in') { await F.au.signInWithEmailAndPassword(auth, em, pw); close(); A.toast('Đã đăng nhập'); }
          else { await F.au.createUserWithEmailAndPassword(auth, em, pw); F.au.sendEmailVerification(auth.currentUser).catch(() => { }); close(); A.toast('Đã tạo tài khoản và đăng nhập'); }
        } catch (er) { msg(errTxt(er)); } finally { b.disabled = false; }
      });
    });
};
A.fireOut = async () => { try { await load(); unsub && unsub(); unsub = null; await F.au.signOut(auth); uid = null; A.fire.user = null; setSt('off', 'Chỉ lưu trên máy này'); A.render(); } catch (e) { } };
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
    const side = $('#side'); if (side && !$('[data-fire]', side)) { const cr = $('.sidecr', side); if (cr) cr.insertAdjacentHTML('afterbegin', A.fire.user ? `<a class="flink" href="#caidat">☁️ ${esc(A.fire.user.email || 'Đã đăng nhập')}</a>` : '<a class="flink" href="#caidat" data-fire="in">☁️ Đăng nhập để đồng bộ</a>'); }
    if (n === 'home' && v && !A.fire.user) { const nag = $('.bknag .row', v); if (nag && !$('[data-fire]', nag)) nag.insertAdjacentHTML('afterbegin', '<button class="btn sm" data-fire="in">☁️ Đăng nhập để tự đồng bộ</button>'); }
  } catch (e) { }
  return r;
};
/* đã đăng nhập từ trước → tự đồng bộ khi mở app */
setTimeout(async () => {
  try {
    await load();
    F.au.getRedirectResult(auth).catch(() => { });
    F.au.onAuthStateChanged(auth, u => { if (u) start(u); else if (uid) { uid = null; A.fire.user = null; setSt('off', 'Chỉ lưu trên máy này'); } });
  } catch (e) { A.fire.state = 'err'; }
}, 200);
})();
