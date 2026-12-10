/* 4.0.0 · 🗣 Bảng phát âm cho người mới (#phatam): 44 âm IPA (giọng Anh–Anh chuẩn), từ ví dụ, mẹo cho người Việt,
   luyện cặp âm dễ nhầm (#phatam-cap). Nội dung tự soạn. */
(() => {
const A = window.App, { esc, $, $$ } = A;
/* [ký hiệu, nhóm, [từ ví dụ…], mẹo] */
const S = [
  ['ɪ', 'nn', ['sit', 'fish', 'big'], 'i ngắn, bật nhanh, miệng hơi mở. Không kéo dài như "i" tiếng Việt.'],
  ['iː', 'nd', ['see', 'tea', 'green'], 'i dài, kéo môi sang hai bên như đang cười.'],
  ['e', 'nn', ['bed', 'red', 'egg'], 'gần âm "e" tiếng Việt, ngắn và gọn.'],
  ['æ', 'nn', ['cat', 'apple', 'bag'], 'giữa "a" và "e": mở miệng rộng, hạ hàm, nói "e" nhưng miệng như "a".'],
  ['ʌ', 'nn', ['cup', 'bus', 'sun'], 'giống "ă" tiếng Việt, ngắn, miệng mở vừa.'],
  ['ɑː', 'nd', ['car', 'star', 'father'], '"a" dài, mở miệng rộng, lưỡi hạ thấp ra sau.'],
  ['ɒ', 'nn', ['hot', 'dog', 'box'], 'gần "o" ngắn tiếng Việt, môi hơi tròn.'],
  ['ɔː', 'nd', ['door', 'ball', 'four'], '"o" dài, môi tròn và đưa ra trước.'],
  ['ʊ', 'nn', ['book', 'good', 'foot'], '"u" ngắn, môi tròn nhẹ, không chu môi nhiều.'],
  ['uː', 'nd', ['moon', 'blue', 'school'], '"u" dài, chu môi tròn.'],
  ['ɜː', 'nd', ['bird', 'girl', 'nurse'], 'gần "ơ" kéo dài, môi thả lỏng, không cong lưỡi kiểu Mỹ.'],
  ['ə', 'nn', ['about', 'banana', 'teacher'], 'âm "ơ" rất nhẹ, không nhấn. Là âm hay gặp nhất trong tiếng Anh.'],
  ['eɪ', 'nk', ['day', 'cake', 'rain'], 'trượt từ "e" sang "i": "ây".'],
  ['aɪ', 'nk', ['my', 'bike', 'five'], 'trượt từ "a" sang "i": "ai".'],
  ['ɔɪ', 'nk', ['boy', 'toy', 'coin'], 'trượt từ "o" sang "i": "oi".'],
  ['aʊ', 'nk', ['now', 'house', 'cow'], 'trượt từ "a" sang "u": "ao".'],
  ['əʊ', 'nk', ['go', 'home', 'boat'], 'trượt từ "ơ" sang "u": "âu". Đừng đọc thành "ô".'],
  ['ɪə', 'nk', ['ear', 'here', 'near'], 'trượt từ "i" sang "ơ": "ia".'],
  ['eə', 'nk', ['hair', 'chair', 'bear'], 'trượt từ "e" sang "ơ": "eơ".'],
  ['ʊə', 'nk', ['tour', 'pure', 'cure'], 'trượt từ "u" sang "ơ": "ua". Nhiều người nay đọc thành /ɔː/.'],
  ['p', 'pv', ['pen', 'apple', 'cup'], 'bật hơi mạnh ở đầu từ (đặt tờ giấy trước miệng sẽ thấy rung). Cuối từ vẫn phải phát ra.'],
  ['b', 'pv', ['bag', 'baby', 'web'], 'như "b" tiếng Việt nhưng nhẹ hơn, có rung cổ.'],
  ['t', 'pv', ['ten', 'water', 'cat'], 'đầu lưỡi chạm lợi trên, bật hơi. Cuối từ đừng nuốt mất.'],
  ['d', 'pv', ['dog', 'ladder', 'red'], 'đầu lưỡi chạm lợi trên (không phải "đ" tiếng Việt), có rung.'],
  ['k', 'pv', ['key', 'cake', 'book'], 'như "k/c" nhưng bật hơi mạnh hơn.'],
  ['g', 'pv', ['go', 'egg', 'big'], 'như "g" tiếng Việt, gọn, có rung.'],
  ['f', 'ma', ['fish', 'coffee', 'leaf'], 'răng trên chạm môi dưới, thổi hơi.'],
  ['v', 'ma', ['van', 'river', 'five'], 'như /f/ nhưng có rung cổ. Đừng đọc thành "d" hay "b".'],
  ['θ', 'ma', ['three', 'thank', 'mouth'], 'đặt đầu lưỡi giữa hai hàm răng, thổi hơi, không rung. Không đọc thành "th" hay "t" tiếng Việt.'],
  ['ð', 'ma', ['this', 'mother', 'with'], 'như /θ/ nhưng có rung cổ. Không đọc thành "đ" hay "d".'],
  ['s', 'ma', ['sun', 'bus', 'six'], 'xì hơi qua kẽ răng. Cuối từ (bus, cats) nhớ phát ra.'],
  ['z', 'ma', ['zoo', 'busy', 'nose'], 'như /s/ nhưng có rung, như tiếng ong "zzz".'],
  ['ʃ', 'ma', ['she', 'fish', 'shoe'], 'chu môi, "s" nặng như "suỵt".'],
  ['ʒ', 'ma', ['TV', 'measure', 'usually'], 'như /ʃ/ nhưng có rung. Khá hiếm.'],
  ['h', 'ma', ['hat', 'house', 'hello'], 'thở hơi nhẹ từ cổ, không cọ xát như "h" Bắc.'],
  ['tʃ', 'ma', ['chair', 'watch', 'cheese'], 'gần "ch" nhưng môi chu ra và bật hơi.'],
  ['dʒ', 'ma', ['jam', 'orange', 'juice'], 'như /tʃ/ nhưng có rung. Không đọc thành "gi" tiếng Việt.'],
  ['m', 'mu', ['milk', 'summer', 'arm'], 'mím môi, âm ra mũi.'],
  ['n', 'mu', ['nose', 'dinner', 'sun'], 'đầu lưỡi chạm lợi trên, âm ra mũi.'],
  ['ŋ', 'mu', ['sing', 'king', 'pink'], 'như "ng" cuối từ tiếng Việt. Không thêm "g" phía sau.'],
  ['l', 'mu', ['lion', 'yellow', 'ball'], 'đầu lưỡi chạm lợi trên. Cuối từ (ball) lưỡi vẫn chạm, đừng bỏ.'],
  ['r', 'mu', ['red', 'rabbit', 'carrot'], 'cong lưỡi lên nhưng không chạm, môi hơi tròn. Không rung lưỡi như "r" tiếng Việt.'],
  ['w', 'mu', ['window', 'water', 'sweet'], 'chu môi tròn rồi mở ra như "qu" nhẹ: "goa".'],
  ['j', 'mu', ['yes', 'yellow', 'you'], 'như "d" giọng Nam ("dê"), lưỡi gần vòm miệng.']];
const G = { nn: ['Nguyên âm ngắn', '#0ea5e9'], nd: ['Nguyên âm dài', '#2563eb'], nk: ['Nguyên âm đôi', '#7c3aed'], pv: ['Phụ âm bật', '#16a34a'], ma: ['Phụ âm xát', '#ea580c'], mu: ['Mũi & lướt', '#db2777'] };
const PAIRS = [['ɪ / iː', 'ship', 'sheep'], ['ɪ / iː', 'sit', 'seat'], ['æ / e', 'bad', 'bed'], ['æ / ʌ', 'cat', 'cut'], ['ʊ / uː', 'full', 'fool'], ['ɒ / ɔː', 'pot', 'port'],
  ['θ / t', 'three', 'tree'], ['θ / s', 'think', 'sink'], ['ð / d', 'they', 'day'], ['f / v', 'fan', 'van'], ['s / ʃ', 'see', 'she'], ['l / r', 'light', 'right'],
  ['s / z', 'bus', 'buzz'], ['n / ŋ', 'thin', 'thing'], ['tʃ / ʃ', 'chair', 'share'], ['b / p', 'bear', 'pear'], ['eɪ / e', 'late', 'let'], ['əʊ / ɔː', 'coat', 'caught']];
const pp = () => { const P = A.P(); return (P.phon = P.phon || {}); };

A.route('phatam', async (view, args) => {
  if (args[0] === 'cap') return pairs(view);
  const seen = pp();
  const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['hoc', 'Học']], title: '🗣 Bảng phát âm tiếng Anh', sub: '44 âm IPA trong từ điển. Bấm vào một âm để nghe 3 từ ví dụ và đọc mẹo phát âm cho người Việt. Âm có ✓ là bạn đã luyện.',
    actions: '<a class="btn" href="#phatam-cap">🎧 Luyện cặp âm dễ nhầm</a>' });
  b.innerHTML = `<div class="note">Mẹo: học theo thứ tự nguyên âm ngắn → dài → đôi rồi đến phụ âm. Lỗi hay gặp của người Việt: nuốt âm cuối (/t/, /s/, /l/), đọc /θ/ /ð/ thành "th" "đ", không phân biệt âm ngắn – dài (ship / sheep).</div>
    ${Object.entries(G).map(([g, [t, c]]) => `<h2 class="hubh">${t} <span class="mute">${S.filter(x => x[1] === g).length}</span></h2><div class="ipagrid">${S.filter(x => x[1] === g).map(x => `<button class="ipa${seen[x[0]] ? ' ok' : ''}" data-s="${esc(x[0])}" style="--c:${c}"><b>/${esc(x[0])}/</b><small>${esc(x[2][0])}</small></button>`).join('')}</div>`).join('')}`;
  $$('.ipa', b).forEach(x => x.onclick = () => open(x.dataset.s));
});
function open(sym) {
  const x = S.find(s => s[0] === sym), c = G[x[1]][1];
  A.modal(`<div class="ipam" style="--c:${c}"><div class="ipabig">/${esc(x[0])}/</div><div class="mute">${G[x[1]][0]}</div>
    <div class="ipaw">${x[2].map(w => `<button class="btn soft" data-w="${esc(w)}">🔊 ${esc(w)}</button>`).join('')}</div>
    <p class="ipat">💡 ${esc(x[3])}</p>
    <div class="row"><button class="btn" id="ipAll">🔊 Nghe cả 3 từ</button><button class="btn ghost" data-close>Đóng</button></div></div>`, (m) => {
    const mark = () => { const s = pp(); if (!s[sym]) { s[sym] = A.dayKey(); A.count('phon'); A.addXP(2, 'Phát âm'); A.save(); } };
    $$('[data-w]', m).forEach(bt => bt.onclick = () => { A.say(bt.dataset.w); mark(); });
    $('#ipAll', m).onclick = async () => { for (const w of x[2]) { await A.say(w); await new Promise(r => setTimeout(r, 250)); } mark(); };
  });
}
function pairs(view) {
  const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['phatam', 'Bảng phát âm']], title: '🎧 Luyện cặp âm dễ nhầm', sub: 'Nghe một từ rồi chọn đúng từ bạn nghe được. 10 câu, mỗi câu đúng +2 XP.' });
  const qs = A.shuffle(PAIRS).slice(0, 10).map(p => ({ p, ans: Math.random() < .5 ? 1 : 2 })); let i = 0, ok = 0;
  const draw = () => {
    if (i >= qs.length) { A.count('phonpair'); if (ok >= 8) A.confetti && A.confetti(document.body); b.innerHTML = `<div class="empty"><div style="font-size:56px">${ok >= 8 ? '🏆' : ok >= 5 ? '👍' : '💪'}</div><h2>Đúng ${ok}/${qs.length}</h2><p><a class="btn" href="#phatam-cap">Luyện lượt mới</a> <a class="btn ghost" href="#phatam">Về bảng phát âm</a></p></div>`; return; }
    const q = qs[i], w = q.p[q.ans];
    b.innerHTML = `<div class="recbox"><div class="recq">${i + 1}/${qs.length} · cặp âm /${esc(q.p[0])}/</div><button class="btn soft big" id="pS" style="margin:16px auto">🔊 Nghe lại</button>
      <div class="recbtns">${[1, 2].map(k => `<button class="btn ghost big pc" data-k="${k}">${esc(q.p[k])}</button>`).join('')}</div><p id="pR" class="mute"></p></div>`;
    const say = () => A.say(w); $('#pS', b).onclick = say; setTimeout(say, 300);
    $$('.pc', b).forEach(x => x.onclick = () => {
      const right = +x.dataset.k === q.ans; if (right) { ok++; A.addXP(2, 'Cặp âm'); }
      $$('.pc', b).forEach(y => { y.disabled = true; if (+y.dataset.k === q.ans) y.classList.add('okb'); else if (y === x) y.classList.add('badb'); });
      $('#pR', b).innerHTML = right ? '✓ Chính xác!' : `Từ đúng là <b>${esc(w)}</b>. ${A.spk(q.p[1])} ${esc(q.p[1])} · ${A.spk(q.p[2])} ${esc(q.p[2])}`;
      setTimeout(() => { i++; draw(); }, right ? 900 : 2600);
    });
  };
  draw();
}
[['phon10', 'Tai nghe tinh', 'Luyện 10 âm trong Bảng phát âm', P => Object.keys(P.phon || {}).length >= 10],
 ['phon44', 'Đủ 44 âm', 'Luyện đủ 44 âm IPA', P => Object.keys(P.phon || {}).length >= 44]].forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
})();
/* 4.0.0: chuyển trang hoặc bấm Esc thì đóng hộp thoại đang mở */
(() => { const close = () => { const m = document.getElementById('modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } };
  window.addEventListener('hashchange', close); document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }); })();
