/* Lingo Engo – Tự học tiếng Anh — lõi: dữ liệu, lưu trữ, người học, XP / chuỗi ngày / huy hiệu, lặp lại ngắt quãng, giọng đọc, micro, AI, điều hướng.
   © Duc Nguyen. Chạy được trên hosting tĩnh (có offline), khi bấm đúp index.html, và trong trang claude.ai. */
(function () {
'use strict';
const App = window.App = { routes: {}, ver: '4.2.2', build: '261219.1', channel: window.LE_CHANNEL || '' };
if (App.channel) App.ver += '-' + App.channel + '.' + (window.LE_BETA || 1);
const D = window.D = window.D || {};

/* ---------- tiện ích ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNum = (d = new Date()) => Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(2020, 0, 1)) / 864e5);
Object.assign(App, { $, $$, esc, shuffle, pick, clamp, dayKey, dayNum });

/* bỏ dấu tiếng Việt, chuẩn hoá để chấm */
const stripVN = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const norm = s => stripVN(String(s || '').toLowerCase()).replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”()\[\]…–—-]/g, ' ').replace(/\s+/g, ' ').trim();
const normEN = s => String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”()\[\]…]/g, ' ').replace(/\s+/g, ' ').trim();
/* đáp án điền từ: nhiều đáp án cách nhau bằng "/" ; chấp nhận viết tắt i'm = i am … */
const CONTR = [["i'm", 'i am'], ["you're", 'you are'], ["he's", 'he is'], ["she's", 'she is'], ["it's", 'it is'], ["we're", 'we are'], ["they're", 'they are'],
  ["don't", 'do not'], ["doesn't", 'does not'], ["didn't", 'did not'], ["isn't", 'is not'], ["aren't", 'are not'], ["wasn't", 'was not'], ["weren't", 'were not'],
  ["can't", 'cannot'], ["won't", 'will not'], ["haven't", 'have not'], ["hasn't", 'has not'], ["what's", 'what is'], ["that's", 'that is'], ["there's", 'there is'], ["let's", 'let us'], ["i'll", 'i will'], ["i've", 'i have'], ["i'd", 'i would']];
const expand = s => { s = ' ' + normEN(s) + ' '; CONTR.forEach(([a, b]) => { s = s.split(' ' + a + ' ').join(' ' + b + ' '); }); return s.trim(); };
function checkGap(input, ans) {
  const v = expand(input); if (!v) return false;
  return String(ans).split('/').some(a => { a = a.trim(); return a && (expand(a) === v || stripVN(expand(a)) === stripVN(v)); });
}
/* nghĩa tiếng Việt: khớp một ý (bỏ dấu cũng được) */
function checkMeaning(input, vn) {
  const v = norm(input); if (v.length < 2) return false;
  const parts = String(vn).split(/[;,/]| hoặc /).map(x => norm(x.replace(/\(.*?\)/g, ''))).filter(Boolean);
  return parts.some(p => p === v || (p.includes(v) && v.length >= Math.max(2, p.length * 0.6)) || (v.includes(p) && p.length >= 3));
}
/* so khớp câu nói với câu mẫu: tỉ lệ từ khớp (LCS).
   4.1.1: chấm công bằng hơn — máy nhận giọng không phân biệt được các từ đọc giống hệt nhau, nên chấp nhận:
   từ đồng âm (weight = wait, write = right, two = to = too…, dữ liệu data/homo.js), số máy ghi bằng chữ số (2 = two, 1st = first),
   cách viết tắt (I'm = I am, don't = do not), gạch nối (ice-cream = ice cream), chính tả Anh / Mỹ (colour = color, có trong homo). */
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'],
  TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numWords = n => n < 20 ? [NUMW[n]] : n < 100 ? [TENW[Math.floor(n / 10)]].concat(n % 10 ? [NUMW[n % 10]] : []) : n < 1000 ? [NUMW[Math.floor(n / 100)], 'hundred'].concat(n % 100 ? numWords(n % 100) : []) : null;
const ORDW = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ordWords = n => { const w = n < 100 && numWords(n); if (!w) return null; const l = w.pop(); return w.concat(ORDW[l] || (/y$/.test(l) ? l.slice(0, -1) + 'ieth' : l + 'th')); };
const XPAND = Object.assign(Object.fromEntries(CONTR.map(([a, b]) => [a, b.split(' ')])), {
  "can't": ['can', 'not'], cannot: ['can', 'not'], "won't": ['will', 'not'], "shan't": ['shall', 'not'], "ain't": ['is', 'not'],
  gonna: ['going', 'to'], wanna: ['want', 'to'], gotta: ['got', 'to'], gimme: ['give', 'me'], okay: ['ok'], alright: ['all', 'right'] });
const XTAIL = { "n't": 'not', "'ll": 'will', "'ve": 'have', "'re": 'are', "'m": 'am', "'d": 'would' };
/* tách câu thành các từ để chấm: mỗi phần tử [từ đã chuẩn hoá, vị trí từ gốc]; trả kèm danh sách từ gốc để hiện */
function sayToks(s, xp = true) {
  const orig = String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{N}'\s-]/gu, ' ').split(/\s+/).map(w => w.replace(/^['-]+|['-]+$/g, '')).filter(Boolean);
  const out = [];
  orig.forEach((w, o) => {
    let m = w.match(/^(\d+)(st|nd|rd|th)?$/), sub = null;
    if (m) sub = m[2] ? ordWords(+m[1]) : numWords(+m[1]);
    if (!sub && xp) sub = XPAND[w];
    if (!sub && xp && (m = w.match(/^([\p{L}]+?)(n't|'ll|'ve|'re|'m|'d)$/u))) sub = [m[2] === "n't" ? m[1].replace(/^ca$/, 'can') : m[1], XTAIL[m[2]]];
    if (!sub) sub = w.split('-').filter(Boolean);
    sub.forEach(x => out.push([stripVN(x), o]));
  });
  return { orig, toks: out };
}
let homoIdx = null;
const homoOf = w => {
  if (!homoIdx && D.homo) { homoIdx = new Map(); D.homo.forEach((g, i) => g.forEach(x => { const k = homoIdx.get(x); k ? k.push(i) : homoIdx.set(x, [i]); })); }
  return homoIdx ? homoIdx.get(w) : null;
};
const isHomo = (a, b) => { const x = homoOf(a), y = x && homoOf(b); return !!(y && x.some(i => y.includes(i))); };
const sameWord = (a, b) => a === b || isHomo(a, b);
function sayScore(said, target, xp = true) {
  const T = sayToks(target, xp), a = T.toks.map(t => t[0]), b = sayToks(said, xp).toks.map(t => t[0]);
  if (!a.length) return { pct: 0, marks: [], homo: [] };
  const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = Math.max(L[i + 1][j], L[i][j + 1], sameWord(a[i], b[j]) ? L[i + 1][j + 1] + 1 : 0);
  const hit = new Array(n).fill(false), homo = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (sameWord(a[i], b[j]) && L[i][j] === L[i + 1][j + 1] + 1) { hit[i] = true; if (a[i] !== b[j] && isHomo(a[i], b[j])) homo.push([a[i], b[j]]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const pct = Math.round(100 * L[0][0] / Math.max(n, m * 0.85));
  const ok = T.orig.map((w, o) => T.toks.every((t, k) => t[1] !== o || hit[k]));
  return { pct: clamp(pct, 0, 100), marks: T.orig.map((w, o) => [w, ok[o]]), homo };
}
/* chấm nhiều cách nghe của máy (Chrome trả về tới 5 cách), lấy cách khớp nhất; mỗi cách chấm 2 kiểu: mở rộng viết tắt (I'm = I am)
   và giữ nguyên viết tắt (they're = there = their là từ đồng âm) */
function sayBest(alts, target) {
  let best = null;
  (alts || []).filter(Boolean).forEach((t, k) => [true, false].forEach(xp => { const r = sayScore(t, target, xp); r.said = t; r.alt = k; if (!best || r.pct > best.pct || (r.pct === best.pct && r.homo.length < best.homo.length)) best = r; }));
  return best || Object.assign(sayScore('', target), { said: '', alt: 0 });
}
Object.assign(App, { stripVN, norm, normEN, checkGap, checkMeaning, sayScore, sayBest, sayToks });

/* ---------- tải dữ liệu (file .js, chạy được cả khi mở bằng file://) ---------- */
const loading = {};
App.need = function (...names) {
  return Promise.all(names.map(n => {
    if (D[n]) return D[n];
    if (!loading[n]) loading[n] = new Promise((ok, fail) => {
      const s = document.createElement('script'); s.src = `data/${n}.js?v=${App.build}`;
      s.onload = () => { if (D[n] && App.onData) try { App.onData(n, D[n]); } catch (e) { } D[n] ? ok(D[n]) : fail(new Error(n)); }; s.onerror = () => { delete loading[n]; fail(new Error('Không tải được dữ liệu ' + n)); };
      document.head.appendChild(s);
    });
    return loading[n];
  }));
};

const IMGK = ['img1', 'img2', 'img3', 'img4', 'img5', 'img6', 'img7', 'img8'];
App.needKids = () => App.need('kids', 'camx', ...IMGK).then(r => { const K = D.kids, X = D.camx; if (K && X && !K._cx) { K._cx = 1; ['S', 'M', 'F'].forEach((k, i) => K.cam[i] && X[k] && K.cam[i].words.push(...X[k])); } return r; });
App.src = f => { for (const k of IMGK) if (D[k] && D[k][f]) return D[k][f]; return 'img/' + f; };

/* ---------- lưu trữ (localStorage, có dự phòng trong bộ nhớ) ---------- */
/* 4.0.0: kênh beta (window.LE_CHANNEL='beta') dùng kho riêng 'thta.beta.v1' + IndexedDB riêng. KHÔNG bao giờ ghi vào 'thta.v1' từ bản beta (tránh 2 thẻ đè nhau).
   4.1.1-beta.2: bản chính và beta CHUNG tiến độ: mỗi lần mở, beta gộp (theo từng trường) tiến độ bản chính trên máy này vào kho của mình; trên mạng cả hai dùng chung users/<uid>/p. */
const KEY = App.channel ? 'thta.' + App.channel + '.v1' : 'thta.v1';
let mem = null, canStore = true;
function readStore() {
  try {
    const rd = k => { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; };
    let s = rd(KEY);
    if (App.channel) { const m = rd('thta.v1'); if (m && m.profiles && m.p) { if (!s) { s = m; App.seededFromMain = true; } else { const g = mergeStores(s, m); if (!sameStore(g, s)) { s = g; App.mergedFromMain = true; } } } }
    return s;
  } catch (e) { canStore = false; return null; }
}
/* 3.8.0: bản sao thứ hai trong IndexedDB (cùng máy). localStorage hỏng / đầy / bị xoá riêng thì vẫn còn bản này. */
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open(App.channel ? 'lingoengo-' + App.channel : 'lingoengo', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
  const tx = (mode, fn) => open().then(db => new Promise((ok, no) => { const t = db.transaction('kv', mode), st = t.objectStore('kv'), q = fn(st); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }));
  return { get: k => tx('readonly', st => st.get(k)).catch(() => null), put: (k, v) => tx('readwrite', st => st.put(v, k)).catch(() => null) };
})();
let idbOK = false;
function newProfile(name, color) { return { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, color, created: dayKey() }; }
function blankData() { return { xp: 0, days: {}, streak: { last: '', count: 0, best: 0 }, srs: {}, known: {}, done: {}, ans: {}, badges: {}, writing: {}, cnt: {} }; }
const COLORS = ['#2563eb', '#db2777', '#be123c', '#0d9488', '#7c3aed', '#ea580c', '#0891b2', '#4d7c0f'];
function initStore() {
  mem = readStore();
  if (!mem || !mem.profiles || !mem.profiles.length) {
    const p = newProfile('Người học 1', COLORS[0]);
    mem = { v: 1, profiles: [p], cur: p.id, set: {}, p: { [p.id]: blankData() } };
  }
  mem.set = Object.assign({ accent: 'US', gender: 'F', rate: 0.95, goal: 50, newPerDay: 15, zone: 'all', apiKey: '', model: 'claude-sonnet-5-5', engine: 'natural', vF: 'airy', vM: 'rounded', dF: '', dM: '' }, mem.set || {});
  if (mem.set.engine !== 'device') mem.set.engine = 'natural';
  mem.profiles.forEach(p => { mem.p[p.id] = Object.assign(blankData(), mem.p[p.id] || {}); });
  if (!mem.p[mem.cur]) mem.cur = mem.profiles[0].id;
  if (mem.set.multi == null) mem.set.multi = mem.profiles.length > 1;
  /* lên phiên bản mới: KHÔNG xoá gì; cất 1 bản sao của dữ liệu cũ phòng khi cần khôi phục */
  if (mem.appVer && mem.appVer !== App.ver) {
    try { localStorage.setItem(KEY + '.backup', JSON.stringify({ from: mem.appVer, at: new Date().toISOString(), data: mem })); } catch (e) { }
    App.upgradedFrom = mem.appVer;
  }
  if (mem.appVer !== App.ver || App.mergedFromMain) { mem.appVer = App.ver; mem.schema = 2; App.save(true, true); }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
}
let saveT = 0;
/* có tiến độ thật chưa (máy mới, chưa học gì thì không được ghi đè bản trên mây) */
function hasProgress(m) { return !!m && m.profiles.some(p => { const d = m.p[p.id] || {}; return d.xp > 0 || Object.keys(d.done || {}).length || Object.keys(d.known || {}).length || Object.keys(d.srs || {}).length || Object.keys(d.writing || {}).length; }); }
/* ---------- 4.1.1-beta.2: GỘP tiến độ theo từng trường (không ghi đè cả khối) ----------
   Dùng khi gộp bản chính ↔ beta, máy này ↔ tài khoản. Không bao giờ làm mất tiến độ của bên nào:
   số đếm/XP/EXP lấy lớn hơn, danh sách (đã thuộc, bài đã làm, huy hiệu, ngày học…) lấy hợp của hai bên,
   thẻ ôn tập lấy bản ôn gần nhất, chuỗi ngày lấy bản học gần nhất; còn cài đặt/lựa chọn thì bên lưu sau thắng. */
const isO = x => !!x && typeof x === 'object' && !Array.isArray(x);
function deepM(n, o) {
  if (n === undefined || n === null) return o === undefined ? n : o;
  if (o === undefined || o === null) return n;
  if (Array.isArray(n) && Array.isArray(o)) { if (n.concat(o).every(x => x === null || typeof x !== 'object')) { const r = n.slice(); o.forEach(x => { if (!r.includes(x)) r.push(x); }); return r; } return n; }
  if (isO(n) && isO(o)) { const r = {}; new Set([...Object.keys(o), ...Object.keys(n)]).forEach(k => { r[k] = deepM(n[k], o[k]); }); return r; }
  if (typeof n === 'number' && typeof o === 'number') return Math.max(n, o);
  return n;
}
/* trường là "lựa chọn" (bên lưu sau thắng cả khối) và trường mà từng mục là lựa chọn (bên lưu sau thắng theo mục) */
const M_NEW = new Set(['lvl', 'place', 'zones', 'who', 'band', 'freeze', 'pet']);
const M_NEWKEY = new Set(['miss', 'cd', 'nw']);
function mergeP(n, o) {
  if (!o) return n; if (!n) return o;
  const r = {};
  new Set([...Object.keys(o), ...Object.keys(n)]).forEach(k => {
    const a = n[k], b = o[k];
    if (a === undefined) { r[k] = b; return; } if (b === undefined) { r[k] = a; return; }
    if (k === 'reg') r[k] = a || b;
    else if (M_NEW.has(k)) r[k] = a;
    else if (M_NEWKEY.has(k) && isO(a) && isO(b)) r[k] = Object.assign({}, b, a);
    else if (k === 'srs' && isO(a) && isO(b)) {
      /* thẻ [hạn, khoảng, ef, lần, quên]: ngày ôn gần nhất = hạn − khoảng → giữ bản ôn sau cùng */
      const s = Object.assign({}, b); const last = c => Array.isArray(c) ? (c[0] || 0) - (c[1] || 0) : -1e9;
      Object.keys(a).forEach(id => { const x = a[id], y = b[id]; if (!y) { s[id] = x; return; } const lx = last(x), ly = last(y); s[id] = lx > ly ? x : ly > lx ? y : ((x[3] || 0) + (x[4] || 0) >= (y[3] || 0) + (y[4] || 0) ? x : y); });
      r[k] = s;
    } else if (k === 'streak' && isO(a) && isO(b)) {
      const la = a.last || '', lb = b.last || '', w = la > lb ? a : lb > la ? b : ((a.count || 0) >= (b.count || 0) ? a : b);
      r[k] = Object.assign({}, b, a, { last: w.last, count: w.count || 0, best: Math.max(a.best || 0, b.best || 0, w.count || 0) });
    } else r[k] = deepM(a, b);
  });
  return r;
}
const nmKey = s => String(s || '').trim().toLowerCase();
function mergeStores(a, b) {
  const ok = x => x && Array.isArray(x.profiles) && x.profiles.length && x.p;
  if (!ok(b)) return a; if (!ok(a)) return b;
  if (!hasProgress(b)) return a; if (!hasProgress(a)) return b;
  const bNew = (b.savedAt || 0) > (a.savedAt || 0), N = bNew ? b : a, O = bNew ? a : b;
  const del = Object.assign({}, O.delP || {}, N.delP || {});
  const profs = N.profiles.map(p => Object.assign({}, p)), P = {}, map = {};
  N.profiles.forEach(p => { P[p.id] = N.p[p.id]; });
  O.profiles.forEach(p => {
    let id = p.id;
    if (!profs.some(x => x.id === id)) {
      /* cùng tên nhưng khác mã (đăng ký riêng ở 2 nơi) → cùng một người học */
      const twin = profs.find(x => nmKey(x.name) === nmKey(p.name) && !O.profiles.some(y => y.id === x.id) && !Object.values(map).includes(x.id));
      if (twin) id = twin.id; else profs.push(Object.assign({}, p));
    } else { const i = profs.findIndex(x => x.id === id); profs[i] = Object.assign({}, p, profs[i]); }
    map[p.id] = id;
    P[id] = mergeP(P[id], O.p[p.id]);
  });
  const keep = profs.filter(p => !del[p.id]);
  const out = Object.assign({}, O, N, { profiles: keep.length ? keep : profs, p: {}, set: Object.assign({}, O.set || {}, N.set || {}), savedAt: Math.max(a.savedAt || 0, b.savedAt || 0) });
  if (Object.keys(del).length) out.delP = del;
  out.profiles.forEach(p => { out.p[p.id] = P[p.id] || blankData(); });
  if (!out.profiles.some(p => p.id === out.cur)) out.cur = out.profiles.some(p => p.id === map[out.cur]) ? map[out.cur] : out.profiles[0].id;
  return out;
}
/* so sánh nội dung (bỏ qua thứ tự khoá, mốc lưu, phiên bản) */
const stab = x => Array.isArray(x) ? '[' + x.map(stab).join(',') + ']' : isO(x) ? '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + stab(x[k])).join(',') + '}' : JSON.stringify(x === undefined ? null : x);
function sameStore(a, b) { if (!a || !b) return a === b; const f = x => stab({ pr: x.profiles, p: x.p, set: x.set, cur: x.cur, del: x.delP || null }); return f(a) === f(b); }
App.mergeStores = mergeStores;
App.sameStore = sameStore;
/* gộp một bản khác (từ tài khoản / bản chính) vào tiến độ đang dùng; trả về true nếu tiến độ trên máy đổi */
App.mergeIn = (d, msg) => {
  if (!d || !d.profiles || !d.p) return false;
  const g = mergeStores(mem, d); if (sameStore(g, mem)) return false;
  return App.adoptStore(g, msg);
};
App.save = function (now, quiet) {
  clearTimeout(saveT);
  const go = () => { if (!quiet && hasProgress(mem)) mem.savedAt = Date.now(); const js = JSON.stringify(mem); try { localStorage.setItem(KEY, js); canStore = true; } catch (e) { canStore = false; } IDB.put(KEY, js).then(r => { idbOK = r !== null; }); App.cloudPush && App.cloudPush(); App.onSaved && App.onSaved(); };
  if (now) go(); else saveT = setTimeout(go, 250);
};
App.idbCheck = async () => {
  try {
    const js = await IDB.get(KEY); if (!js) { if (hasProgress(mem)) IDB.put(KEY, JSON.stringify(mem)); return; }
    idbOK = true; const d = JSON.parse(js); if (!d || !d.profiles || !d.p) return;
    const g = mergeStores(mem, d); /* 4.1.1-beta.2: gộp theo trường thay vì lấy cả khối */
    if (hasProgress(d) && !sameStore(g, mem)) {
      try { if (hasProgress(mem)) localStorage.setItem(KEY + '.before-idb', JSON.stringify(mem)); } catch (e) { }
      mem = g; initStoreFix(); mem.appVer = App.ver; try { localStorage.setItem(KEY, JSON.stringify(mem)); canStore = true; } catch (e) { }
      App.paintTop && App.paintTop(); App._noScroll = true; App.render && App.render(); App.toast('Đã khôi phục tiến độ đã lưu trên máy này');
    }
  } catch (e) { }
};
/* 3.9.0: cho phần đồng bộ ngoài (Firebase trên bản web) thay toàn bộ dữ liệu bằng bản mới hơn từ máy khác */
App.adoptStore = (d, msg) => {
  if (!d || !d.profiles || !d.p) return false;
  mem = d; initStoreFix(); mem.appVer = App.ver; const js = JSON.stringify(mem);
  try { localStorage.setItem(KEY, js); canStore = true; } catch (e) { } IDB.put(KEY, js);
  App.paintTop && App.paintTop(); App._noScroll = true; App.render && App.render(); if (msg) App.toast(msg); return true;
};
App.savedAt = () => mem.savedAt || 0;
App.storeInfo = () => ({ ls: canStore, idb: idbOK });
App.backupInfo = () => { try { const b = JSON.parse(localStorage.getItem(KEY + '.backup') || 'null'); return b && { from: b.from, at: b.at }; } catch (e) { return null; } };
App.restoreBackup = () => { const b = JSON.parse(localStorage.getItem(KEY + '.backup')); mem = b.data; initStoreFix(); mem.appVer = App.ver; App.save(true); };

/* ---------- đồng bộ đám mây theo tài khoản Claude (khi mở trong claude.ai) ----------
   Mỗi người đăng nhập có vùng riêng data/users/<id>/ (chủ trang cũng không đọc được).
   Quy tắc: bản nào lưu sau (savedAt lớn hơn) thì thắng; chỉ đẩy lên sau khi đã đọc xong bản trên mây. */
const CHUNK = 120000;
App.cloud = { state: 'off', at: 0, msg: 'Chỉ lưu trên trình duyệt này' };
let cdb = null, cid = null, cReady = false, cT = 0, cBusy = false, cAgain = false;
const cCol = () => cdb.collection('data/users/' + cid);
async function cloudStart() {
  await App.idbCheck();
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) { App.cloud = { state: 'off', at: 0, msg: 'Chỉ lưu trên máy này (link công khai hoặc chưa đăng nhập Claude)' }; return; }
    const id = await user.id(); if (!id) { App.cloud = { state: 'off', at: 0, msg: 'Chỉ lưu trên máy này (link công khai hoặc chưa đăng nhập Claude)' }; return; }
    cdb = db; cid = id; App.cloud = { state: 'sync', at: 0, msg: 'Đang đồng bộ với tài khoản Claude…' };
    const meta = await cCol().doc('meta').get();
    if (meta.metadata && meta.metadata.fromCache) throw new Error('offline');
    if (meta.exists) {
      const m = meta.data(); 
      if ((m.savedAt || 0) > (mem.savedAt || 0) || !hasProgress(mem)) {
        let txt = ''; for (let i = 0; i < m.n; i++) { const c = await cCol().doc('prog' + i).get(); txt += c.exists ? c.data().t : ''; }
        const d = JSON.parse(txt);
        if (d && d.profiles && d.p) { mem = d; initStoreFix(); mem.appVer = App.ver; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } IDB.put(KEY, JSON.stringify(mem)); App.paintTop(); App._noScroll = true; App.render(); App.toast('Đã lấy tiến độ đã lưu trong tài khoản của bạn'); }
      }
    }
    cReady = true; if (hasProgress(mem)) await cloudWrite(); else App.cloud = { state: 'ok', at: 0, msg: 'Đã kết nối tài khoản Claude: tiến độ sẽ được lưu khi bạn bắt đầu học' };
  } catch (e) { App.cloud = { state: 'err', at: 0, msg: 'Chưa đồng bộ được, tiến độ vẫn lưu trên trình duyệt này' }; }
}
async function cloudWrite() {
  if (!cReady || !hasProgress(mem)) return; if (cBusy) { cAgain = true; return; } cBusy = true;
  try {
    const txt = JSON.stringify(mem), n = Math.ceil(txt.length / CHUNK) || 1;
    for (let i = 0; i < n; i++) await cCol().doc('prog' + i).set({ t: txt.slice(i * CHUNK, (i + 1) * CHUNK) });
    await cCol().doc('meta').set({ n, savedAt: mem.savedAt || Date.now(), ver: App.ver });
    App.cloud = { state: 'ok', at: Date.now(), msg: 'Đã lưu vào tài khoản Claude của bạn' };
  } catch (e) { App.cloud = { state: 'err', at: 0, msg: 'Chưa lưu lên tài khoản được, tiến độ vẫn lưu trên trình duyệt này' }; }
  cBusy = false; if (cAgain) { cAgain = false; cloudWrite(); }
}
App.cloudPush = () => { if (!cReady) return; clearTimeout(cT); cT = setTimeout(cloudWrite, 4000); };
App.store = () => mem;
App.canStore = () => canStore;
App.S = () => mem.set;
App.P = () => mem.p[mem.cur];
App.prof = () => mem.profiles.find(p => p.id === mem.cur);
App.profiles = () => mem.profiles;
App.addProfile = function (name) {
  const p = newProfile(name || ('Người học ' + (mem.profiles.length + 1)), COLORS[mem.profiles.length % COLORS.length]);
  mem.profiles.push(p); mem.p[p.id] = blankData(); mem.cur = p.id; App.save(true); return p;
};
App.switchProfile = id => { if (mem.p[id]) { mem.cur = id; App.save(true); } };
App.renameProfile = (id, name) => { const p = mem.profiles.find(x => x.id === id); if (p && name.trim()) { p.name = name.trim().slice(0, 30); App.save(); } };
App.deleteProfile = function (id) {
  if (mem.profiles.length < 2) return false;
  mem.profiles = mem.profiles.filter(p => p.id !== id); delete mem.p[id]; (mem.delP = mem.delP || {})[id] = Date.now();
  if (mem.cur === id) mem.cur = mem.profiles[0].id; App.save(true); return true;
};
App.exportData = () => JSON.stringify({ app: 'tu-hoc-tieng-anh', ver: App.ver, at: new Date().toISOString(), data: mem });
/* mã tiến độ: LE1z.<base64 gzip> (hoặc LE1.<base64> nếu máy không nén được) — dán ở máy khác để học tiếp */
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new T('gzip'))).arrayBuffer());
App.makeCode = async () => {
  const raw = new TextEncoder().encode(App.exportData());
  try { if (window.CompressionStream) return 'LE1z.' + b64(await pipe(raw, CompressionStream)); } catch (e) { }
  return 'LE1.' + b64(raw);
};
App.decodeCode = async txt => {
  const t = String(txt || '').trim().replace(/\s+/g, '');
  if (t.startsWith('LE1z.')) return new TextDecoder().decode(await pipe(unb64(t.slice(5)), DecompressionStream));
  if (t.startsWith('LE1.')) return new TextDecoder().decode(unb64(t.slice(4)));
  return String(txt || '').trim();
};
App.importData = async function (txt) {
  const o = JSON.parse(await App.decodeCode(txt)); const d = o && o.data ? o.data : o;
  if (!d || !d.profiles || !d.p) throw new Error('Không đúng định dạng');
  try { localStorage.setItem(KEY + '.before-import', JSON.stringify(mem)); } catch (e) { }
  mem = d; initStoreFix(); mem.appVer = App.ver; App.save(true);
  if (!hasProgress(mem)) return; mem.savedAt = Date.now(); App.save(true);
};
App.hasProgress = () => hasProgress(mem);
function initStoreFix() { const t = mem; mem = t; mem.set = Object.assign({}, mem.set || {}); mem.profiles.forEach(p => { mem.p[p.id] = Object.assign(blankData(), mem.p[p.id] || {}); }); if (!mem.p[mem.cur]) mem.cur = mem.profiles[0].id; }

/* ---------- XP, chuỗi ngày, cấp độ ---------- */
App.level = xp => { let lv = 1, need = 200, x = xp; while (x >= need) { x -= need; lv++; need = Math.round(need * 1.15 / 10) * 10; } return { lv, cur: x, need }; };
App.todayXP = () => App.P().days[dayKey()] || 0;
App.addXP = function (n, why) {
  if (!n) return;
  const P = App.P(), k = dayKey(); const before = App.level(P.xp).lv;
  P.xp += n; P.days[k] = (P.days[k] || 0) + n;
  const s = P.streak;
  if (s.last !== k) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    s.count = s.last === dayKey(y) ? s.count + 1 : 1; s.last = k; s.best = Math.max(s.best, s.count);
  }
  const after = App.level(P.xp).lv;
  App.save(); App.checkBadges();
  if (after > before) App.toast(`🎉 Lên cấp ${after}!`);
  App.paintTop && App.paintTop();
};
App.streak = () => { const s = App.P().streak; const y = new Date(); y.setDate(y.getDate() - 1); return (s.last === dayKey() || s.last === dayKey(y)) ? s.count : 0; };
App.count = (k, n = 1) => { const c = App.P().cnt; c[k] = (c[k] || 0) + n; App.save(); App.checkBadges(); };

/* ---------- huy hiệu ---------- */
App.BADGES = [
  ['first', 'Bước đầu tiên', 'Hoàn thành bài học đầu tiên', P => Object.keys(P.done).length >= 1],
  ['s3', 'Ba ngày liền', 'Học 3 ngày liên tiếp', P => P.streak.best >= 3],
  ['s7', 'Một tuần bền bỉ', 'Học 7 ngày liên tiếp', P => P.streak.best >= 7],
  ['s30', 'Tháng chăm chỉ', 'Học 30 ngày liên tiếp', P => P.streak.best >= 30],
  ['w50', '50 từ', 'Thuộc 50 từ / thẻ', P => App.knownCount(P) >= 50],
  ['w300', '300 từ', 'Thuộc 300 từ / thẻ', P => App.knownCount(P) >= 300],
  ['w1000', '1.000 từ', 'Thuộc 1.000 từ / thẻ', P => App.knownCount(P) >= 1000],
  ['perfect', 'Điểm tuyệt đối', 'Làm đúng 100% một bài từ 5 câu', P => Object.values(P.done).some(d => d.total >= 5 && d.best === d.total)],
  ['l10', '10 bài', 'Hoàn thành 10 bài tập / bài học', P => Object.keys(P.done).length >= 10],
  ['l50', '50 bài', 'Hoàn thành 50 bài tập / bài học', P => Object.keys(P.done).length >= 50],
  ['kid', 'Ngôi sao nhỏ', 'Bé biết 30 thẻ hình', P => Object.keys(P.known).filter(k => k.startsWith('k:')).length >= 30],
  ['talk', 'Mạnh dạn nói', 'Luyện nói 20 lần', P => (P.cnt.speak || 0) >= 20],
  ['dlg', 'Đóng vai giỏi', 'Nghe hoặc đóng vai 10 hội thoại', P => Object.keys(P.done).filter(k => k.startsWith('dlg')).length >= 10],
  ['read', 'Đọc như thi thật', 'Làm xong 1 bộ IELTS Reading', P => Object.keys(P.done).some(k => k.startsWith('ir'))],
  ['band65', 'Band 6.5+', 'Đạt band 6.5 trở lên ở Reading hoặc Listening', P => Object.values(P.done).some(d => d.band >= 6.5)],
  ['writer', 'Cây bút IELTS', 'Nộp 3 bài Writing', P => Object.keys(P.writing).filter(k => (P.writing[k].text || '').split(/\s+/).length >= 100).length >= 3],
  ['xp1000', '1.000 XP', 'Tích luỹ 1.000 điểm kinh nghiệm', P => P.xp >= 1000],
  ['game', 'Nhà vô địch trò chơi', 'Chơi 10 lượt trò chơi', P => (P.cnt.game || 0) >= 10]
];
App.knownCount = P => { let n = 0; for (const k in P.srs) if (P.srs[k][3] >= 1) n++; for (const k in P.known) if (!P.srs[k]) n++; return n; };
App.checkBadges = function () {
  const P = App.P();
  App.BADGES.forEach(([id, name, , test]) => {
    if (!P.badges[id]) { let ok = false; try { ok = test(P); } catch (e) { } if (ok) { P.badges[id] = dayKey(); App.save(); App.toast('🏅 Huy hiệu mới: ' + name); } }
  });
};

/* ---------- lặp lại ngắt quãng (SM-2 rút gọn) ---------- */
/* srs[id] = [ngày đến hạn, khoảng cách (ngày), độ dễ ×100, số lần nhớ, số lần quên] */
App.srsGet = id => App.P().srs[id];
App.srsRate = function (id, g) { // g: 1 quên · 2 khó · 3 được · 4 dễ
  const P = App.P(), t = dayNum();
  let [due, iv, ef, reps, lap] = P.srs[id] || [t, 0, 250, 0, 0];
  if (g === 1) { reps = 0; lap++; iv = 0; ef = Math.max(130, ef - 20); }
  else {
    ef = clamp(ef + (g === 2 ? -15 : g === 4 ? 15 : 0), 130, 300);
    iv = reps === 0 ? (g === 4 ? 3 : 1) : reps === 1 ? (g === 2 ? 3 : 6) : Math.round(iv * ef / 100 * (g === 2 ? 0.8 : g === 4 ? 1.3 : 1));
    reps++;
  }
  P.srs[id] = [t + iv, iv, ef, reps, lap]; App.save();
  return iv;
};
App.isDue = id => { const s = App.P().srs[id]; return s && s[0] <= dayNum(); };
App.dueIds = () => { const t = dayNum(), P = App.P(); return Object.keys(P.srs).filter(k => P.srs[k][0] <= t); };
App.newToday = () => { const P = App.P(); const k = 'new:' + dayKey(); return P.cnt[k] || 0; };

/* ---------- giọng đọc ---------- */
const SY = window.speechSynthesis;
let voices = [], ttsCap = null, ttsTried = false, speaking = null, ttsEndAt = 0, ttsHelpAt = 0;
/* 4.1.1: iPhone / iPad (iPad mới báo là Mac) và app mở từ màn hình chính */
const IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
App.isIOS = IOS;
App.isStandalone = () => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches; } catch (e) { return false; } };
/* trên web (không phải trong Claude) không có giọng của Claude: đọc ngay trong lượt bấm, không chờ (iPhone chỉ cho đọc khi đang bấm) */
if (!window.claude && !/claude|anthropic/.test(location.hostname)) ttsTried = true;
const ttsHelp = () => {
  if (!(IOS || /Android/i.test(navigator.userAgent)) || Date.now() - ttsHelpAt < 60000) return; ttsHelpAt = Date.now();
  App.toast(IOS ? '🔇 Máy chưa phát được tiếng. Trên iPhone: tắt chế độ Im lặng (nút gạt bên hông hoặc Trung tâm điều khiển), tăng âm lượng rồi bấm Nghe lại.' : '🔇 Máy chưa phát được tiếng. Tăng âm lượng rồi bấm Nghe lại, hoặc chọn giọng khác trong Cài đặt.', 7000);
};
function loadVoices() { try { voices = (SY && SY.getVoices() || []).filter(v => /^en[-_]/i.test(v.lang)); } catch (e) { voices = []; } }
if (SY) { loadVoices(); try { SY.onvoiceschanged = loadVoices; } catch (e) { } }
const FEM = /female|woman|zira|aria|jenny|samantha|karen|moira|tessa|serena|kate|susan|hazel|libby|sonia|emma|ava|allison|victoria|fiona|salli|joanna|kimberly|ivy|michelle|natasha|clara|google us english|google uk english female|sara|nora|amy/i;
const MAL = /male|man\b|david|mark|guy|daniel|alex|fred|tom|oliver|arthur|ryan|george|james|thomas|brian|matthew|justin|joey|christopher|eric|roger|steffan|google uk english male|aaron|gordon|rishi/i;
function chooseVoice(gender) {
  if (!voices.length) loadVoices();
  const acc = App.S().accent === 'GB' ? /en[-_]GB/i : /en[-_]US/i;
  const pool = voices.filter(v => acc.test(v.lang)); const all = pool.length ? pool : voices;
  const isF = v => FEM.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, ''));
  const isM = v => MAL.test(v.name) && !/female/i.test(v.name);
  const want = gender === 'M' ? App.S().dM : App.S().dF;
  if (want) { const w = voices.find(v => v.name === want); if (w) return w; }
  let c = all.filter(gender === 'M' ? isM : isF); if (!c.length) c = all;
  return c.slice().sort((a, b) => rank(a) - rank(b))[0] || null;
}
/* giọng tự nhiên của máy xếp trước: Microsoft … Online (Natural) trên Edge, Siri / Premium / Enhanced trên Apple, Google trên Chrome */
const rank = v => /natural|neural|online|premium|enhanced|siri/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2;
App.isNaturalVoice = v => rank(v) === 0;
App.voiceList = () => { loadVoices(); return voices.slice().sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)); };
App.CLAUDE_VOICES = [['airy', 'Airy'], ['glassy', 'Glassy'], ['rounded', 'Rounded'], ['buttery', 'Buttery']];
App.ttsCap = () => ttsCap;
App.getTtsCap = () => getTtsCap();
/* nguồn giọng đang dùng: 'claude' (giọng tự nhiên của Claude) hoặc 'device' */
App.voiceEngine = () => (App.S().engine !== 'device' && ttsCap) ? 'claude' : 'device';
App.hasTTS = () => !!(SY && (voices.length || 'speak' in SY)) || !!ttsCap;
async function getTtsCap() {
  if (ttsTried) return ttsCap; ttsTried = true;
  try { if (window.claude && window.claude.use) ttsCap = await window.claude.use('tts'); } catch (e) { ttsCap = null; }
  return ttsCap;
}
App.stop = function () { try { if (SY && (SY.speaking || SY.pending)) ttsEndAt = Date.now(); SY && SY.cancel(); } catch (e) { } try { ttsCap && ttsCap.stop(); } catch (e) { } speaking = null; document.querySelectorAll('.spk.on').forEach(b => b.classList.remove('on')); };
/* đọc 1 câu: trả về Promise khi đọc xong */
App.say = function (text, opt = {}) {
  text = String(text || '').replace(/\s*\/\s*/g, ', ').trim(); if (!text) return Promise.resolve();
  /* 4.1.1: chống lỗi "bấm Nghe mà không có tiếng" (nhất là iPhone): chỉ huỷ khi máy đang đọc, iPhone chờ một nhịp rồi mới đọc,
     bỏ trạng thái tạm dừng bị kẹt; sau 2 giây chưa bắt đầu đọc thì thử lại 1 lần bằng giọng mặc định, vẫn không được thì báo cách bật tiếng */
  const sy = () => new Promise(ok => {
    if (!SY) { App.toast('Thiết bị này chưa có giọng đọc tiếng Anh'); return ok(); }
    let done = false, tries = 0, tid = 0, wd = 0, cur = null;
    const fin = () => { if (done) return; done = true; clearTimeout(tid); clearTimeout(wd); ttsEndAt = Date.now(); ok(); };
    const go = pick => {
      if (done) return;
      try {
        const u = new SpeechSynthesisUtterance(text); const v = pick ? chooseVoice(opt.gender || App.S().gender) : null;
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = App.S().accent === 'GB' ? 'en-GB' : 'en-US';
        u.rate = clamp((opt.rate || 1) * App.S().rate, 0.5, 1.6);
        let started = false; cur = u; speaking = u;
        const again = () => { tries++; cur = null; try { SY.cancel(); } catch (e) { } try { SY.resume(); } catch (e) { } setTimeout(() => go(false), 80); };
        u.onstart = () => { started = true; };
        u.onend = () => { if (cur === u) fin(); };
        u.onerror = ev => { if (cur !== u) return; const er = String(ev && ev.error || ''); if (!started && !tries && er && !/cancel|interrupt|not-allowed/.test(er)) return again(); fin(); };
        let busy = false; try { busy = !!(SY.speaking || SY.pending); } catch (e) { }
        try { if (SY.paused) SY.resume(); } catch (e) { }
        const fire = () => { if (done || cur !== u) return; try { SY.speak(u); } catch (e) { fin(); } };
        if (!opt.queue && busy) { try { SY.cancel(); } catch (e) { } if (IOS) setTimeout(fire, 80); else fire(); } else fire();
        clearTimeout(tid); tid = setTimeout(fin, 2500 + text.length * 140);
        clearTimeout(wd); if (!(opt.queue && busy)) wd = setTimeout(() => { if (done || started || cur !== u) return; if (!tries) again(); else { ttsHelp(); fin(); } }, IOS || /Android/i.test(navigator.userAgent) ? 2000 : 3000);
      } catch (e) { fin(); }
    };
    go(true);
  });
  if (App.S().engine === 'device' || (ttsTried && !ttsCap && SY)) return sy();
  return getTtsCap().then(t => {
    if (!t) return sy();
    const voice = (opt.gender || App.S().gender) === 'M' ? (App.S().vM || 'rounded') : (App.S().vF || 'airy');
    return t.speak(text, { voice, language: 'en', rate: clamp((opt.rate || 1) * App.S().rate, 0.7, 1.5) }).catch(e => { if (e && (e.code === 'not_granted' || e.code === 'unavailable')) return sy(); });
  });
};
/* 4.1.0: biết app đang đọc tiếng Anh (nghe bài, nghe hội thoại cũng là học thật, dù không chạm màn hình) */
{ const say0 = App.say; let sayN = 0, sayT = 0;
  App.say = function () { sayN++; sayT = Date.now(); let p; try { p = say0.apply(this, arguments); } catch (e) { sayN = Math.max(0, sayN - 1); throw e; } Promise.resolve(p).catch(() => { }).then(() => { sayN = Math.max(0, sayN - 1); sayT = Date.now(); }); return p; };
  App.isSpeaking = () => { try { if (SY && SY.speaking) return true; } catch (e) { } return (sayN > 0 && Date.now() - sayT < 120000) || Date.now() - sayT < 4000; }; }
/* đọc nhiều câu nối tiếp (hội thoại, bài nghe) */
App.sayLines = async function (lines, onLine, token) {
  App.stop(); const me = token || {}; App._sayTok = me;
  for (let i = 0; i < lines.length; i++) {
    if (App._sayTok !== me) return false;
    onLine && onLine(i);
    await App.say(lines[i].text, { gender: lines[i].g, queue: true });
    await new Promise(r => setTimeout(r, 250));
  }
  onLine && onLine(-1); return true;
};
App.stopLines = () => { App._sayTok = null; App.stop(); };

/* ---------- micro: nhận giọng nói ---------- */
let dict = null, dictTried = false;
/* 3.2.1: trong khung artifact, trình duyệt thường chặn micro của Web Speech (lỗi not-allowed), nhất là iPhone.
   Thứ tự: 1) micro của Claude (dictation, Chrome máy tính / app Claude desktop) 2) Web Speech khi mở trang riêng
   3) ô nhập dùng micro của BÀN PHÍM điện thoại (iPhone/Android) hoặc gõ. Không bao giờ báo "không có micro". */
App._srBlocked = false;
const SRc = () => window.SpeechRecognition || window.webkitSpeechRecognition;
App.micKind = function () {
  if (dict) return 'claude';
  if (SRc() && !App._srBlocked) return 'web';
  return 'kb';
};
App.prepMic = async function () {
  if (dictTried) return; dictTried = true;
  try { if (window.claude && window.claude.use) dict = await window.claude.use('dictation'); } catch (e) { dict = null; }
};
const isTouch = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
/* ô nói bằng micro bàn phím */
function kbListen(onPartial, why) {
  return new Promise(ok => {
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
    const tip = isTouch()
      ? (ios ? 'Chạm vào ô bên dưới, rồi bấm nút <b>🎤 micro trên bàn phím iPhone</b> (góc dưới bên phải) và nói tiếng Anh. Nói xong bấm <b>Xong</b>.' : 'Chạm vào ô bên dưới, rồi bấm nút <b>🎤 trên bàn phím</b> (Gboard) và nói tiếng Anh. Nói xong bấm <b>Xong</b>.')
        + '<br><small class="mute">Micro bàn phím nghe theo ngôn ngữ của bàn phím: nếu đang là Tiếng Việt, bấm <b>🌐</b> chuyển sang bàn phím <b>English</b> trước khi nói.</small>'
      : 'Bấm vào ô bên dưới rồi dùng nhập bằng giọng nói của máy (Windows: phím <b>Win + H</b>; Mac: bấm <b>Fn</b> hai lần), hoặc gõ câu bạn nói. Xong bấm <b>Xong</b>.';
    let done = false; const fin = v => { if (done) return; done = true; ok((v || '').trim()); };
    const close = App.modal(`<h2>🎙 Nói câu trả lời</h2>${why ? `<p class="mute" style="font-size:13px">${why}</p>` : ''}<p>${tip}</p>
      <textarea id="kbSay" rows="3" lang="en" autocapitalize="sentences" spellcheck="false" style="width:100%;font-size:18px;padding:10px;border-radius:12px;border:2px solid var(--line,#e5e7eb)" placeholder="Nói hoặc gõ ở đây…"></textarea>
      <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-close>Huỷ</button><button class="btn" id="kbOk">Xong</button></div>`, box => {
      const t = box.querySelector('#kbSay'); setTimeout(() => t.focus(), 50);
      t.oninput = () => onPartial && onPartial(t.value.trim());
      box.querySelector('#kbOk').onclick = () => { const v = t.value; close(); fin(v); };
    });
    const m = document.getElementById('modal'); const watch = new MutationObserver(() => { if (m.hidden) { watch.disconnect(); fin(''); } }); watch.observe(m, { attributes: true, attributeFilter: ['hidden'] });
  });
}
App.kbListen = kbListen;
const WHY = 'Micro trực tiếp đang bị trình duyệt chặn trong khung này, nên dùng micro của bàn phím thay thế.';
/* 4.1.1: iPhone: app mở từ màn hình chính (và khung web trong app khác) không được Apple cho nhận giọng trực tiếp: Safari báo lỗi "aborted"
   hoặc trả về rỗng ("Chưa nghe thấy gì"). Khi đó chuyển ngay sang micro bàn phím và nhớ cho máy này. */
const WHY_APP = 'iPhone chưa cho ứng dụng mở từ màn hình chính nhận giọng nói trực tiếp, nên dùng micro trên bàn phím iPhone thay thế. Muốn nói trực tiếp, hãy mở trang bằng Safari.';
const WHY_EMPTY = IOS ? 'Micro trực tiếp của Safari chưa thu được tiếng, nên dùng micro trên bàn phím iPhone thay thế.' : 'Micro trực tiếp chưa thu được tiếng, nên dùng micro trên bàn phím thay thế.';
const SRNO = (window.LE_CHANNEL === 'beta' ? 'lingoengo-beta' : 'lingoengo') + '.srno';
const srNo = v => { try { if (v == null) return +localStorage.getItem(SRNO) || 0; if (v) localStorage.setItem(SRNO, String(v)); else localStorage.removeItem(SRNO); } catch (e) { } return 0; };
let srEmpty = 0, srWhy = WHY;
if (IOS && App.isStandalone() && srNo() >= 2) { App._srBlocked = true; srWhy = WHY_APP; }
/* nghe 1 lượt: gọi từ sự kiện bấm. onPartial(text) cập nhật trực tiếp. Trả Promise<text> */
/* 4.1.1: các cách nghe khác của máy cho lượt nghe gần nhất (Chrome trả tới 5 cách cho mỗi đoạn): đổi lần lượt từng đoạn sang cách nghe thứ 2, 3… */
const altList = (segs, said) => { const out = [said]; const top = segs.map(x => x[0]); segs.forEach((x, i) => x.slice(1).forEach(y => { const c = top.slice(); c[i] = y; out.push(c.join(' ')); })); return [...new Set(out.map(t => String(t || '').replace(/\s+/g, ' ').trim()).filter(Boolean))].slice(0, 12); };
App.listen = function (onPartial, maxMs = 12000) {
  const SR = SRc(); App.lastAlts = null;
  try { App.stop(); } catch (e) { } /* 4.1.1: không đọc khi đang nghe (micro sẽ nghe cả giọng đọc; iPhone còn tắt micro khi đang đọc) */
  if (dict) return new Promise((ok, fail) => {
    let text = '', part = '', settled = false; const offs = [];
    const end = v => { if (settled) return; settled = true; offs.forEach(f => typeof f === 'function' && f()); ok(v); };
    try {
      offs.push(dict.onPartial(({ text: t }) => { part = t; onPartial && onPartial((text + ' ' + part).trim()); }));
      offs.push(dict.onFinal(({ text: t }) => { text = (text + ' ' + t).trim(); part = ''; onPartial && onPartial(text); }));
      offs.push(dict.onState(({ state }) => { if (state === 'idle') end((text + ' ' + part).trim()); }));
      dict.start().catch(e => { offs.forEach(f => typeof f === 'function' && f()); settled = true; const r = String(e && (e.code || e.message || e)); if (/not_granted/.test(r)) dict = null; kbListen(onPartial, WHY).then(ok); });
      setTimeout(() => { dict && dict.stop().catch(() => { }); }, maxMs);
    } catch (e) { settled = true; kbListen(onPartial, WHY).then(ok); }
  });
  if (SR && !App._srBlocked) return new Promise(ok => {
    let r, gotAny = false; try { r = new SR(); } catch (e) { App._srBlocked = true; kbListen(onPartial, WHY).then(ok); return; }
    const prev = App._rec; if (prev && prev !== r) { prev._sup = true; try { prev.abort(); } catch (e) { } } /* bấm micro lần nữa: lượt cũ nhường chỗ */
    r.lang = App.S().accent === 'GB' ? 'en-GB' : 'en-US'; r.interimResults = true; r.continuous = maxMs > 15000; r.maxAlternatives = 5;
    let fin = '', last = '', fell = false, over = false, segs = [], wd = 0, st = 0;
    const app = IOS && App.isStandalone();
    const fall = why => { if (fell || over) return; fell = over = true; clearTimeout(wd); clearTimeout(st); App._srBlocked = true; srWhy = why || WHY; kbListen(onPartial, srWhy).then(ok); };
    r.onresult = e => { gotAny = true; let t = ''; fin = ''; segs = []; for (let i = 0; i < e.results.length; i++) { const R = e.results[i]; if (R.isFinal) { fin += R[0].transcript + ' '; const v = []; for (let k = 0; k < R.length; k++) v.push(R[k].transcript); segs.push(v); } else t += R[0].transcript; } last = (fin + t).trim(); onPartial && onPartial(last); };
    r.onerror = e => {
      if (r._sup || over) return;
      if (e.error === 'no-speech') return;
      if (e.error === 'aborted') { if (!IOS || r._self || gotAny) return; if (app) srNo(2); return fall(app ? WHY_APP : WHY_EMPTY); }
      if (!gotAny) { if (app) { srNo(2); return fall(WHY_APP); } fall(); }
    };
    r.onend = () => {
      if (fell || over) return; const said = (fin || last).trim();
      if (r._sup) { over = true; clearTimeout(wd); clearTimeout(st); return ok(said); }
      if (!said && app) { srNo(srNo() + 1); return fall(WHY_APP); } /* app trên màn hình chính: chuyển ngay, 2 lần như vậy thì nhớ luôn */
      if (said) { srEmpty = 0; if (app && srNo()) srNo(0); }
      else if (IOS && ++srEmpty >= 2) { srEmpty = 0; App._srBlocked = true; srWhy = WHY_EMPTY; } /* Safari 2 lần liền không thu được tiếng: lần sau dùng micro bàn phím */
      over = true; clearTimeout(wd); clearTimeout(st);
      App.lastAlts = { said, alts: altList(fin ? segs : [], said) }; ok(said);
    };
    App._rec = r;
    /* iPhone: vừa đọc xong thì chờ một nhịp cho loa nhả micro rồi mới nghe */
    const wait = IOS && Date.now() - ttsEndAt < 700 ? 450 : 0;
    const go = () => {
      if (over || r._sup) return;
      try { r.start(); } catch (e) { return fall(app ? WHY_APP : WHY); }
      st = setTimeout(() => { r._self = true; try { r.stop(); } catch (e) { } }, maxMs);
      /* Safari đôi khi treo (không báo kết quả, không kết thúc): quá giờ thì tự dừng */
      wd = setTimeout(() => { if (over) return; r._self = true; try { r.abort(); } catch (e) { } setTimeout(() => { if (!over) r.onend(); }, 400); }, maxMs + 3000);
    };
    if (wait) setTimeout(go, wait); else go();
  });
  return kbListen(onPartial, SR ? srWhy : '');
};
App.stopListen = () => { try { if (App._rec) { App._rec._self = true; App._rec.stop(); } } catch (e) { } try { dict && dict.stop(); } catch (e) { } };

/* ---------- AI (chấm Writing / nhận xét Speaking) ---------- */
let sampleCap = null, sampleTried = false;
App.prepAI = async function () {
  if (sampleTried) return sampleCap; sampleTried = true;
  try { if (window.claude && window.claude.use) sampleCap = await window.claude.use('sample'); } catch (e) { sampleCap = null; }
  return sampleCap;
};
/* 4.0.0-beta.6: thứ tự nguồn AI: Claude (khi mở trong claude.ai) → khoá API Anthropic người dùng tự dán → Gemini miễn phí qua Firebase (bản website, cần đăng nhập). */
App.aiKind = () => sampleCap ? 'claude' : (App.S().apiKey ? 'key' : (App.fire && App.fire.on && App.fire.ai ? 'gemini' : null));
App.aiMsg = e => ({ need_login: 'Đăng nhập (Google hoặc email) để dùng AI miễn phí nhé', quota_day: `Hôm nay máy này đã dùng hết ${(App.fire && App.fire.aiDay) || 40} lượt AI miễn phí, mai quay lại nhé`, quota: 'AI miễn phí đang quá đông người dùng, thử lại sau khoảng 1 phút', off: 'AI miễn phí tạm thời chưa dùng được, thử lại sau nhé', net: 'Không kết nối được AI (mất mạng?)', nokey: 'Chưa có khoá API' })[(e && (e.code || e.message)) || ''] || ('AI chưa trả lời được' + (e && e.message ? ' (' + String(e.message).slice(0, 120) + ')' : ''));
App.aiFail = e => { const m = App.aiMsg(e); if (e && e.code === 'need_login' && App.fireLogin) App.fireLogin(); App.toast(m); return m; };
App.aiNote = () => App.aiKind() !== 'gemini' ? '' : `<div class="note aino">🤖 Mỗi máy có <b>${App.fire.aiDay} lượt dùng AI miễn phí</b> mỗi ngày${App.fire.user ? ` · hôm nay còn <b>${App.fire.aiLeft()}</b> lượt` : ''}.</div>`;
window.addEventListener('le-fire-user', () => document.querySelectorAll('.aino').forEach(el => { el.outerHTML = App.aiNote(); }));
App.ask = async function (prompt, onText) {
  if (!sampleCap && !App.S().apiKey && App.aiKind() === 'gemini') { const t = await App.fire.ai(prompt, { json: /ONLY with JSON/i.test(prompt) }); onText && onText(t); return t; }
  if (sampleCap) {
    const r = await sampleCap(prompt, { modelTier: 'default', onText: onText ? ({ text }) => onText(text) : undefined });
    return r.text;
  }
  const key = App.S().apiKey; if (!key) throw new Error('nokey');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: App.S().model || 'claude-sonnet-5-5', max_tokens: 2500, messages: [{ role: 'user', content: prompt }] })
  });
  if (!res.ok) { const t = await res.text(); throw new Error('API ' + res.status + ': ' + t.slice(0, 160)); }
  const j = await res.json(); const t = (j.content || []).map(c => c.text || '').join('');
  onText && onText(t); return t;
};

/* ---------- điều hướng (#ten hoặc #ten-thamso) ---------- */
App.go = h => { if (location.hash === '#' + h) App.render(); else location.hash = h; };
App.route = function (name, fn) { App.routes[name] = fn; };
App.render = async function () {
  App.stopLines(); App.stopListen && App.stopListen();
  const h = (location.hash || '#home').slice(1) || 'home';
  const parts = h.split('-'); let name = parts[0], args = parts.slice(1);
  if (!App.routes[name]) { name = 'home'; args = []; }
  const view = $('#view');
  App.current = { name, args, h };
  App.paintNav(name);
  try {
    view.innerHTML = '<div class="boot">Đang tải…</div>';
    await App.routes[name](view, args);
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="empty"><h2>Không mở được trang này</h2><p>${esc(e.message || e)}</p><a class="btn" href="#home">Về trang chủ</a></div>`;
  }
  if (!view.querySelector('.crfoot')) view.insertAdjacentHTML('beforeend', `<footer class="crfoot">© 2026 Duc Nguyen · Lingo Engo ${App.ver} · All rights reserved. Không sao chép, phát hành lại nội dung khi chưa được phép.</footer>`);
  if (!App._noScroll) window.scrollTo(0, 0); App._noScroll = false;
  if (App._rendered) view.focus({ preventScroll: true }); App._rendered = true;
};

App.boot = function () {
  initStore();
  /* 4.0.0 (build 261211.2): không cho nhiều lần vẽ trang chạy chồng lên nhau. Lúc mở app có thể có 3–5 lần vẽ lại gần như cùng lúc
     (đồng bộ tiến độ, cấu hình lễ, quyền quản trị…); các lần vẽ chồng nhau làm trang chủ bị lặp khối ("Trình độ…", "Hôm nay của bạn").
     Đang vẽ mà có yêu cầu vẽ mới thì chờ vẽ xong rồi vẽ lại đúng 1 lần (giữ chỗ cuộn nếu lần yêu cầu sau cùng muốn giữ). */
  const draw = App.render; let busy = null, again = false, keepS = false;
  App.render = function () {
    if (busy) { again = true; keepS = !!App._noScroll; return busy; }
    busy = (async () => {
      try {
        await draw.call(App);
        while (again) { again = false; if (keepS) App._noScroll = true; keepS = false; await draw.call(App); }
      } finally { busy = null; }
    })();
    return busy;
  };
  window.addEventListener('hashchange', App.render);
  App.paintTop(); App.render();
  setTimeout(() => { getTtsCap(); App.prepMic(); App.prepAI(); cloudStart(); }, 300);
  if (App.upgradedFrom) setTimeout(() => App.toast(`Đã lên bản ${App.ver} · tiến độ học của bạn vẫn giữ nguyên`), 900);
  let framed = true; try { framed = window.top !== window.self; } catch (e) { }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !framed && !/claude|anthropic/.test(location.hostname)) {
    /* 3.8.2: tự cập nhật — hỏi bản mới khi mở app, khi quay lại app và mỗi 30 phút; có bản mới thì tải lại (lúc app đang ẩn thì tải lại ngay, đang học thì hiện nút) */
    const ctl0 = navigator.serviceWorker.controller, hadCtl = !!ctl0 && ctl0.scriptURL === new URL('sw.js', location.href).href; /* 4.0.0: trang beta lần đầu do SW bản chính điều khiển → không báo "bản mới" */
    const tt = (vi, en) => App.t ? App.t(vi, en) : vi;
    /* 4.2.2-beta.2: theo dõi việc lưu bài học về máy (giống HanyuPro): trang chủ hiện thanh tiến độ cho tới khi lưu đủ,
       mỗi lần mở app tải bù tệp còn thiếu; lưu đủ lần đầu thì báo "Đã lưu bài học vào máy". */
    const OKK = 'lingoengo.offmsg' + (App.channel ? '.' + App.channel : '');
    let REG = null, filled = false, pollT = 0, polls = 0;
    App.offline = { ready: !!hadCtl, have: 0, total: 0, known: false };
    App.offlineCheck = () => {
      const r = REG, w = r && (r.installing || r.waiting || r.active);
      if (!w) return;
      if (r.active && w === r.active && !filled && App.offline.known && !App.offline.ready && navigator.onLine !== false) { filled = true; w.postMessage({ t: 'fill' }); }
      else w.postMessage({ t: 'offst' });
    };
    const paintOff = () => {
      const v = document.getElementById('view'), o = App.offline, cur = (App.current || {}).name;
      let bar = v && v.querySelector('.offbar');
      if (!v || o.ready || cur !== 'home') { bar && bar.remove(); return; }
      if (!bar) { bar = document.createElement('div'); bar.className = 'offbar panel'; bar.setAttribute('data-noi18n', ''); v.insertBefore(bar, v.firstChild); }
      const pct = o.total ? Math.round(o.have * 100 / o.total) : 0;
      bar.innerHTML = `<b>⏳ ${tt('Đang lưu bài học về máy để học không cần mạng', 'Saving lessons to this device for offline use')}${o.total ? ` · ${pct}%` : ''}</b><div class="bar" style="margin:6px 0"><i style="width:${pct}%"></i></div><small class="mute">${navigator.onLine === false ? tt('Đang không có mạng: có mạng lại app tự tải tiếp.', 'You are offline: it continues when you are back online.') : tt('Giữ app mở và có mạng thêm một lúc. Lưu xong, lần sau mở app không cần mạng.', 'Keep the app open and online a little longer. Once saved, the app opens without internet.')}</small>`;
    };
    App.paintOff = paintOff;
    const poll = () => { clearTimeout(pollT); App.offlineCheck(); paintOff(); if (!App.offline.ready && polls++ < 600) pollT = setTimeout(poll, 2000); };
    navigator.serviceWorker.addEventListener('message', e => {
      const d = e.data; if (!d || d.t !== 'offst') return;
      const was = App.offline.ready;
      App.offline = { ready: d.have >= d.total, have: d.have, total: d.total, known: true };
      paintOff();
      if (App.offline.ready) {
        let seen = true; try { seen = !!localStorage.getItem(OKK); localStorage.setItem(OKK, '1'); } catch (er) { }
        /* báo 1 lần khi lần đầu lưu đủ; đợi thông báo khác (thành tựu…) tắt rồi mới báo, để không bị đè */
        if (!seen) { let n = 0; const show = () => { const t = document.getElementById('toast'); if (t && t.classList.contains('on') && n++ < 12) return setTimeout(show, 1500); App.toast(tt('✅ Đã lưu bài học vào máy · từ giờ mở app học được cả khi không có mạng', '✅ Lessons saved on this device · from now on the app works without internet'), 5000); }; show(); }
      } else if (was) poll();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      REG = reg;
      const chk = () => { if (navigator.onLine !== false) reg.update().catch(() => { }); };
      setInterval(chk, 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) { chk(); if (!App.offline.ready) { filled = false; poll(); } } });
      /* 4.2.2: vừa có mạng lại → hỏi ngay có bài / bản mới không (không đợi 30 phút), tải bù tệp còn thiếu */
      addEventListener('online', () => setTimeout(() => { chk(); filled = false; poll(); }, 1500));
      polls = 0; setTimeout(poll, 600);
    }).catch(() => { });
    addEventListener('hashchange', () => setTimeout(paintOff, 350));
    /* 4.2.2: xin trình duyệt giữ dữ liệu app (không tự xoá khi máy đầy bộ nhớ) */
    try { navigator.storage && navigator.storage.persist && navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => { }); } catch (e) { }
    /* báo khi mất mạng / có mạng lại: học tiếp bình thường, tiến độ lưu trên máy rồi tự đồng bộ */
    const offMsg = () => App.toast(tt('📴 Đang không có mạng · vẫn học bình thường, tiến độ lưu trên máy và tự đồng bộ khi có mạng lại', '📴 You are offline · keep learning, progress is saved on this device and syncs when you are back online'), 4500);
    addEventListener('offline', offMsg);
    if (navigator.onLine === false && hadCtl) setTimeout(offMsg, 1800); /* mở app lúc không có mạng */
    addEventListener('online', () => App.toast(tt('📶 Có mạng lại · đang đồng bộ tiến độ và kiểm tra bài mới', '📶 Back online · syncing progress and checking for new lessons'), 3500));
    let reloading = false;
    const doReload = () => { if (reloading) return; reloading = true; App.save(true); location.reload(); };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadCtl) { setTimeout(() => { polls = 0; poll(); }, 300); return; } /* lần cài đầu tiên: không cần tải lại */
      if (document.hidden) return doReload();
      const t = document.createElement('div'); t.className = 'updbar';
      t.innerHTML = '<span>✨ Đã có bản Lingo Engo mới.</span><button class="btn sm">Cập nhật ngay</button>';
      t.querySelector('button').onclick = doReload; document.body.appendChild(t);
      document.addEventListener('visibilitychange', () => { if (document.hidden) doReload(); });
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { App.save(true); if (cReady) { clearTimeout(cT); cloudWrite(); } } });
  addEventListener('pagehide', () => App.save(true));
};
})();
