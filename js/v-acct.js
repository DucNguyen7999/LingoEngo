/* 4.0.0: khu "Tài khoản" gom hồ sơ + đăng nhập + sao lưu + người học; ảnh đại diện (biểu tượng, màu, khung, nền app);
   thêm thành tựu; cấp bậc theo thành tựu cho từng hồ sơ; chuyển tiến độ giữa app trong Claude và website.
   4.0.0-beta.11: hai bộ thành tựu riêng (trẻ em 84 · người lớn 87, một số chung), cấp bậc riêng (trẻ em 10 cấp · người lớn 12 cấp),
   khung theo cấp đi theo cấp của đúng chế độ.
   4.0.0-beta.12 (như HanyuPro): thành tựu chia 5 bậc Đồng → Kim cương (mỗi bậc một kiểu viền, có thanh tiến độ); mỗi cấp một chất liệu,
   chia 3 sao, màn chúc mừng lên cấp; khung ảnh 5 độ hiếm có hiệu ứng, mỗi cấp tặng một khung. */
(function () {
'use strict';
const A = window.App, { esc, $, $$ } = A;
const WEB = window.LE_WEB || (window.LE_CHANNEL ? 'https://ducnguyen7999.github.io/LingoEngo/' + window.LE_CHANNEL + '/' : 'https://ducnguyen7999.github.io/LingoEngo/');
const IN_CLAUDE = /claude|anthropic/.test(location.hostname) || (() => { try { return window.top !== window.self; } catch (e) { return true; } })();

/* ---------- thêm thành tựu ---------- */
const doneN = (P, pre) => Object.keys(P.done).filter(k => k.startsWith(pre)).length;
const wordsW = P => Object.keys(P.writing || {}).filter(k => (P.writing[k].text || '').split(/\s+/).length >= 100).length;
const srsN = P => Object.values(P.cd || {}).reduce((n, c) => n + (c.srs || 0), 0);
const MORE = [
  ['s14', 'Hai tuần bền bỉ', 'Học 14 ngày liên tiếp', P => P.streak.best >= 14],
  ['s60', 'Hai tháng không nghỉ', 'Học 60 ngày liên tiếp', P => P.streak.best >= 60],
  ['s100', 'Trăm ngày rực lửa', 'Học 100 ngày liên tiếp', P => P.streak.best >= 100],
  ['d30', '30 ngày học', 'Có 30 ngày học (không cần liên tiếp)', P => Object.keys(P.days).length >= 30],
  ['d100', '100 ngày học', 'Có 100 ngày học', P => Object.keys(P.days).length >= 100],
  ['xp300', 'Khởi động', 'Tích luỹ 300 XP', P => P.xp >= 300],
  ['xp3000', '3.000 XP', 'Tích luỹ 3.000 XP', P => P.xp >= 3000],
  ['xp10000', '10.000 XP', 'Tích luỹ 10.000 XP', P => P.xp >= 10000],
  ['w100', '100 từ', 'Thuộc 100 từ / thẻ', P => A.knownCount(P) >= 100],
  ['w500', '500 từ', 'Thuộc 500 từ / thẻ', P => A.knownCount(P) >= 500],
  ['w2000', '2.000 từ', 'Thuộc 2.000 từ / thẻ', P => A.knownCount(P) >= 2000],
  ['l100', '100 bài', 'Hoàn thành 100 bài', P => Object.keys(P.done).length >= 100],
  ['l250', '250 bài', 'Hoàn thành 250 bài', P => Object.keys(P.done).length >= 250],
  ['rv100', 'Ôn bài chăm chỉ', 'Ôn 100 thẻ đến hạn', P => srsN(P) >= 100],
  ['rv1000', 'Trí nhớ thép', 'Ôn 1.000 thẻ đến hạn', P => srsN(P) >= 1000],
  ['game50', 'Game thủ', 'Chơi 50 lượt trò chơi', P => (P.cnt.game || 0) >= 50],
  ['talk50', 'Nói không ngừng', 'Luyện nói 50 lần', P => (P.cnt.speak || 0) >= 50],
  ['ai20', 'Bạn thân của AI', 'Hoàn thành 20 buổi luyện nói với AI', P => (P.cnt.aitalk || 0) >= 20],
  ['write10', 'Nhà văn', 'Viết 10 bài từ 100 chữ', P => wordsW(P) >= 10],
  ['k100', 'Bé giỏi', 'Bé biết 100 thẻ hình', P => Object.keys(P.known).filter(k => k.startsWith('k:')).length >= 100],
  ['k300', 'Bé siêu giỏi', 'Bé biết 300 thẻ hình', P => Object.keys(P.known).filter(k => k.startsWith('k:')).length >= 300],
  ['cam3', 'Cambridge nhí', 'Hoàn thành 3 cấp Cambridge', P => doneN(P, 'cam:') >= 3]];
/* 4.1.0: bỏ "Phong cách riêng" (chọn ảnh) và "Kết nối mây" (đăng nhập): cài đặt, không phải học */
for (let i = A.BADGES.length - 1; i >= 0; i--) if (A.BADGES[i][0] === 'style' || A.BADGES[i][0] === 'cloud') A.BADGES.splice(i, 1);
MORE.forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });

/* ---------- 4.0.0-beta.11: thêm thành tựu mới (trẻ em + người lớn) ---------- */
const cn = (P, k) => (P.cnt || {})[k] || 0;
const preKnown = (P, pre) => { let n = 0; for (const k in P.known) if (k.startsWith(pre)) n++; for (const k in P.srs) if (k.startsWith(pre) && !P.known[k] && P.srs[k][3] >= 1) n++; return n; };
const kidKnown = P => preKnown(P, 'k:');
const aiGroup = id => ((A.AISCEN || []).find(s => s[0] === id) || [])[6];
const aiTopicsN = (P, g) => Object.keys(P.aid || {}).filter(id => aiGroup(id) === g).length;
const aiAdultN = P => Object.keys(P.aid || {}).filter(id => { const g = aiGroup(id); return g && g !== 'kid'; }).length;
const fwN = P => Object.values(P.fw || {}).reduce((n, a) => n + (a || []).length, 0);
const maxOf = o => Object.values(o || {}).reduce((m, x) => Math.max(m, +x || 0), 0);
const sumOf = o => Object.values(o || {}).reduce((n, x) => n + (+x || 0), 0);
const weekendBoth = P => { const d = P.days || {}; return Object.keys(d).some(k => { if (!d[k]) return false; const t = new Date(k + 'T12:00:00'); if (t.getDay() !== 6) return false; t.setDate(t.getDate() + 1); return !!d[A.dayKey(t)]; }); };
const petLove = P => (P.pet && P.pet.love) || 0;
const upTraced = P => Object.keys(P.trace || {}).filter(k => /^[A-Z]$/.test(k)).length;
const stickersN = () => { try { return A.stickers().filter(s => s.got).length; } catch (e) { return 0; } };
const NEW = [
  /* cả hai bộ */
  ['d10', 'Mười ngày học', 'Có 10 ngày học (không cần liên tiếp)', P => Object.keys(P.days).length >= 10],
  ['pf3', 'Ba ngày hoàn hảo', 'Có 3 ngày xong cả 3 nhiệm vụ', P => Object.keys(P.pf || {}).length >= 3],
  ['q100', 'Siêu thợ săn nhiệm vụ', 'Hoàn thành 100 nhiệm vụ ngày', P => (P.qtot || 0) >= 100],
  ['weekend', 'Cuối tuần vẫn học', 'Học cả thứ Bảy và Chủ nhật của một tuần', weekendBoth],
  ['min30', 'Nửa giờ tập trung', 'Học 30 phút trong một ngày', P => maxOf(P.mins) >= 30],
  ['hours10', 'Mười giờ học', 'Tổng thời gian học đạt 10 giờ', P => sumOf(P.mins) >= 600],
  /* bộ trẻ em */
  ['xp100', 'Ngôi sao mới', 'Tích luỹ 100 XP', P => P.xp >= 100],
  ['xpday50', 'Ngày chăm chỉ', 'Đạt 50 XP trong một ngày', P => maxOf(P.days) >= 50],
  ['k10', 'Mười thẻ đầu tiên', 'Bé biết 10 thẻ hình', P => kidKnown(P) >= 10],
  ['k200', 'Bé học siêu tốc', 'Bé biết 200 thẻ hình', P => kidKnown(P) >= 200],
  ['k500', 'Từ điển tí hon', 'Bé biết 500 thẻ hình', P => kidKnown(P) >= 500],
  ['sgk1', 'Học sinh chăm ngoan', 'Học xong 1 bài SGK tiểu học', P => doneN(P, 'sgk:') >= 1],
  ['sgk10', 'Theo kịp trên lớp', 'Học xong 10 bài SGK tiểu học', P => doneN(P, 'sgk:') >= 10],
  ['cam1', 'Chứng chỉ đầu tiên', 'Hoàn thành 1 cấp Cambridge', P => doneN(P, 'cam:') >= 1],
  ['story1', 'Bé mê truyện', 'Đọc xong 1 truyện tranh', P => doneN(P, 'kst:') >= 1],
  ['song1', 'Hát cùng app', 'Hát xong 1 bài hát hoặc chant', P => cn(P, 'ksong') >= 1],
  ['song20', 'Ngôi sao âm nhạc', 'Hát cùng app 20 lần', P => cn(P, 'ksong') >= 20],
  ['color1', 'Nét vẽ đầu tiên', 'Tô xong 1 bức tranh theo nhiệm vụ', P => doneN(P, 'kcolor:') >= 1],
  ['kplay10', 'Bé ham chơi', 'Chơi 10 lượt ở Khu vui chơi', P => cn(P, 'kplay') >= 10],
  ['kplay50', 'Vua trò chơi nhí', 'Chơi 50 lượt ở Khu vui chơi', P => cn(P, 'kplay') >= 50],
  ['count5', 'Bé đếm giỏi', 'Chơi Đếm số 5 lần', P => cn(P, 'kcount') >= 5],
  ['abc5', 'Thổi bong bóng chữ', 'Chơi Bong bóng chữ cái 5 lần', P => cn(P, 'kbubble') >= 5],
  ['simon5', 'Đôi tai thính', 'Chơi Bé nghe lệnh 5 lần', P => cn(P, 'ksimon') >= 5],
  ['stk8', 'Nhà sưu tầm', 'Sưu tầm 8 sticker', () => stickersN() >= 8],
  ['stk16', 'Đủ bộ sticker', 'Sưu tầm đủ 16 sticker', () => stickersN() >= 16],
  ['trace26', 'Viết đủ chữ hoa', 'Tô đủ 26 chữ hoa A–Z', P => upTraced(P) >= 26],
  ['pet2', 'Bạn nhỏ của bé', 'Nuôi thú cưng lên bậc Bạn nhỏ', P => petLove(P) >= 120],
  ['pet3', 'Bạn lớn của bé', 'Nuôi thú cưng lên bậc Bạn lớn', P => petLove(P) >= 300],
  ['feed30', 'Chăm thú cưng', 'Cho thú cưng ăn 30 lần', P => cn(P, 'kpetfeed') >= 30],
  ['rec5', 'Giọng nói nhí', 'Ghi âm nói theo 5 lần', P => cn(P, 'krec') >= 5],
  ['puz30', 'Thám tử lừng danh', 'Chơi Câu đố hình 30 lượt', P => cn(P, 'kpuzzle') >= 30],
  ['bed30', 'Ngủ ngoan cả tháng', 'Dùng Giờ đi ngủ 30 lần', P => cn(P, 'kbed') >= 30],
  ['kai1', 'Bạn mới của bé', 'Trò chuyện xong 1 buổi với bạn AI', P => cn(P, 'aitalk') >= 1],
  ['kai5', 'Bé nói giỏi', 'Trò chuyện xong 5 buổi với bạn AI', P => cn(P, 'aitalk') >= 5],
  ['kai12', 'Bạn của cả nhóm', 'Trò chuyện với đủ 12 bạn AI', P => aiTopicsN(P, 'kid') >= 12],
  ['report', 'Bảng khen', 'Cùng bố mẹ xem Bảng khen khi bé đã học từ 3 ngày', P => !!(P.flags || {}).krep],
  ['fw12', 'Bé vui ngày lễ', 'Thuộc 12 từ vựng dịp lễ', P => fwN(P) >= 12],
  /* bộ người lớn */
  ['w3000', 'Kho từ khổng lồ', 'Thuộc 3.000 từ / thẻ', P => A.knownCount(P) >= 3000],
  ['spec50', 'Từ chuyên ngành', 'Thuộc 50 từ chuyên ngành', P => preKnown(P, 'v:4.') >= 50],
  ['c1w', 'Chạm tới C1', 'Thuộc 100 từ cấp C1', P => preKnown(P, 'v:5.') >= 100],
  ['l500', '500 bài', 'Hoàn thành 500 bài', P => Object.keys(P.done).length >= 500],
  ['gram10', 'Vững ngữ pháp', 'Làm xong 10 bài ngữ pháp', P => doneN(P, 'gram:') >= 10],
  ['moet10', 'Trọn bộ ngữ pháp SGK', 'Làm xong cả 10 bài ngữ pháp SGK', P => doneN(P, 'moet:') >= 10],
  ['lis10', 'Đôi tai vàng', 'Làm xong 10 bài nghe hiểu', P => doneN(P, 'lis:') >= 10],
  ['dlg30', 'Diễn viên hội thoại', 'Nghe hoặc đóng vai 30 hội thoại', P => doneN(P, 'dlg') >= 30],
  ['role10', 'Nhập vai thành thạo', 'Đóng vai trong hội thoại 10 lần', P => cn(P, 'roleplay') >= 10],
  ['ir5', 'Chiến binh Reading', 'Làm xong cả 5 bộ IELTS Reading', P => doneN(P, 'ir:') >= 5],
  ['il3', 'Nghe như thi thật', 'Làm xong cả 3 bộ IELTS Listening', P => doneN(P, 'il:') >= 3],
  ['band7', 'Band 7.0+', 'Đạt band 7.0 trở lên ở Reading hoặc Listening', P => Object.values(P.done).some(d => d && d.band >= 7)],
  ['band8', 'Band 8.0+', 'Đạt band 8.0 trở lên ở Reading hoặc Listening', P => Object.values(P.done).some(d => d && d.band >= 8)],
  ['aiw', 'Giám khảo AI', 'Nộp 1 bài Writing cho AI chấm', P => Object.values(P.writing || {}).some(w => w && w.ai)],
  ['sp20', 'Sẵn sàng phòng thi', 'Luyện 20 câu Speaking 2026 Part 1', P => doneN(P, 's26:p1.') >= 20],
  ['ai1', 'Câu chào đầu tiên', 'Hoàn thành 1 buổi luyện nói với AI', P => cn(P, 'aitalk') >= 1],
  ['ai10t', 'Đa tình huống', 'Luyện nói với AI ở 10 tình huống khác nhau', P => aiAdultN(P) >= 10],
  ['aiwork', 'Dân công sở', 'Luyện nói với AI ở 5 tình huống Công việc', P => aiTopicsN(P, 'work') >= 5],
  ['pair20', 'Tai phân biệt âm', 'Luyện 20 lượt cặp âm dễ nhầm', P => cn(P, 'phonpair') >= 20],
  ['fw24', 'Trọn bộ dịp lễ', 'Thuộc đủ 24 từ của một dịp lễ', P => Object.values(P.fw || {}).some(a => (a || []).length >= 24)],
  ['fw100', 'Bốn mùa lễ hội', 'Thuộc 100 từ vựng dịp lễ', P => fwN(P) >= 100],
  ['s365', 'Một năm không nghỉ', 'Học 365 ngày liên tiếp', P => P.streak.best >= 365],
  ['d200', '200 ngày học', 'Có 200 ngày học', P => Object.keys(P.days).length >= 200],
  ['xp20000', '20.000 XP', 'Tích luỹ 20.000 XP', P => P.xp >= 20000],
  ['xpday100', 'Ngày bùng nổ', 'Đạt 100 XP trong một ngày', P => maxOf(P.days) >= 100],
  ['explore40', 'Khám phá toàn app', 'Học (có điểm XP) ở 15 mục khác nhau trong app', P => Object.keys(P.seenX || {}).length >= 15]];
NEW.forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
/* thẻ hình của bé: tính cả thẻ đã nhớ trong Ôn tập */
[['kid', 30], ['k100', 100], ['k300', 300]].forEach(([id, n]) => { const b = A.BADGES.find(x => x[0] === id); if (b) b[3] = P => kidKnown(P) >= n; });
/* ---------- 4.1.0-beta.3: thêm thành tựu (người lớn 85 → 150, trẻ em 82 → 122). Tất cả chỉ mở bằng việc học thật ---------- */
const dayKeys = P => Object.keys(P.days || {}).filter(k => P.days[k]);
const wkOf = k => { const t = new Date(k + 'T12:00:00'); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return A.dayKey(t); };
const weekendN = P => { const d = P.days || {}, w = new Set(); Object.keys(d).forEach(k => { if (!d[k]) return; const t = new Date(k + 'T12:00:00'); if (t.getDay() !== 6) return; t.setDate(t.getDate() + 1); if (d[A.dayKey(t)]) w.add(k); }); return w.size; };
const weekMaxXP = P => { const s = {}; Object.keys(P.days || {}).forEach(k => { const w = wkOf(k); s[w] = (s[w] || 0) + (+P.days[k] || 0); }); return maxOf(s); };
const perfN = P => Object.values(P.done || {}).filter(d => d && d.total >= 5 && d.best === d.total).length;
const aiwN = P => Object.values(P.writing || {}).filter(w => w && w.ai).length;
const lowTraced = P => Object.keys(P.trace || {}).filter(k => /^[a-z]$/.test(k)).length;
/* số từ đã thuộc theo cấp CEFR (A1 = 1 … C1 = 5, C2 gộp vào C1); tính lại tối đa mỗi 2 giây */
let cefrMemo = null;
const cefrN = (P, lv) => {
  if (!A.cefrKey || !window.D || !window.D.cefr) return 0;
  if (!cefrMemo || cefrMemo.P !== P || Date.now() - cefrMemo.t > 2000) {
    const c = [0, 0, 0, 0, 0, 0], seen = new Set();
    const add = k => { if (seen.has(k) || !k.startsWith('v:')) return; seen.add(k); const x = A.cefrKey(k); if (x) c[Math.min(5, x.lv)]++; };
    for (const k in P.srs || {}) if (P.srs[k][3] >= 1) add(k);
    for (const k in P.known || {}) add(k);
    cefrMemo = { P, t: Date.now(), c };
  }
  return cefrMemo.c[lv] || 0;
};
const NEW3 = [
  /* người lớn và trẻ em */
  ['s21', 'Ba tuần không nghỉ', 'Học 21 ngày liên tiếp', P => P.streak.best >= 21],
  ['d50', '50 ngày học', 'Có 50 ngày học (không cần liên tiếp)', P => dayKeys(P).length >= 50],
  ['hours3', 'Ba giờ học thật', 'Tổng thời gian học thật đạt 3 giờ', P => sumOf(P.mins) >= 180],
  ['hours30', '30 giờ học thật', 'Tổng thời gian học thật đạt 30 giờ', P => sumOf(P.mins) >= 1800],
  ['weekend4', 'Cuối tuần chăm chỉ', 'Học cả thứ Bảy và Chủ nhật ở 4 tuần khác nhau', P => weekendN(P) >= 4],
  ['xp5000', '5.000 XP', 'Tích luỹ 5.000 XP', P => P.xp >= 5000],
  ['q300', 'Bậc thầy nhiệm vụ', 'Hoàn thành 300 nhiệm vụ ngày', P => (P.qtot || 0) >= 300],
  ['pf14', 'Hai tuần hoàn hảo', 'Có 14 ngày xong cả 3 nhiệm vụ', P => Object.keys(P.pf || {}).length >= 14],
  ['daily30', 'Thử thách cả tháng', 'Hoàn thành Thử thách hôm nay 30 lần', P => doneN(P, 'daily:') >= 30],
  ['daily100', 'Trăm ngày thử thách', 'Hoàn thành Thử thách hôm nay 100 lần', P => doneN(P, 'daily:') >= 100],
  ['perf10', 'Mười điểm tuyệt đối', 'Làm đúng 100% ở 10 bài (mỗi bài từ 5 câu)', P => perfN(P) >= 10],
  ['rv300', 'Ôn đều tay', 'Ôn 300 thẻ đến hạn', P => srsN(P) >= 300],
  ['fix100', 'Diệt lỗi sai', 'Luyện lại và gỡ 100 lượt từ hay sai', P => cn(P, 'fixed') >= 100],
  ['game200', 'Cao thủ trò chơi', 'Chơi 200 lượt trò chơi', P => cn(P, 'game') + cn(P, 'kplay') >= 200],
  ['talk200', 'Nói như gió', 'Luyện nói 200 lần', P => cn(P, 'speak') + cn(P, 'krec') >= 200],
  /* người lớn */
  ['s200', 'Hai trăm ngày rực cháy', 'Học 200 ngày liên tiếp', P => P.streak.best >= 200],
  ['d150', '150 ngày học', 'Có 150 ngày học', P => dayKeys(P).length >= 150],
  ['d300', '300 ngày học', 'Có 300 ngày học', P => dayKeys(P).length >= 300],
  ['min60', 'Một giờ tập trung', 'Học thật 60 phút trong một ngày', P => maxOf(P.mins) >= 60],
  ['hours100', '100 giờ học thật', 'Tổng thời gian học thật đạt 100 giờ', P => sumOf(P.mins) >= 6000],
  ['xpday200', 'Ngày siêu tốc', 'Đạt 200 XP trong một ngày', P => maxOf(P.days) >= 200],
  ['xpw500', 'Tuần chăm chỉ', 'Đạt 500 XP trong một tuần (thứ Hai đến Chủ nhật)', P => weekMaxXP(P) >= 500],
  ['xpw1500', 'Tuần bùng nổ', 'Đạt 1.500 XP trong một tuần', P => weekMaxXP(P) >= 1500],
  ['w4000', '4.000 từ', 'Thuộc 4.000 từ / thẻ', P => A.knownCount(P) >= 4000],
  ['w5000', '5.000 từ', 'Thuộc 5.000 từ / thẻ', P => A.knownCount(P) >= 5000],
  ['cA1', 'Vững gốc A1', 'Thuộc 300 từ cấp A1 (theo khung CEFR)', P => cefrN(P, 1) >= 300],
  ['cA2', 'Vững vàng A2', 'Thuộc 300 từ cấp A2', P => cefrN(P, 2) >= 300],
  ['cB1', 'Tự tin B1', 'Thuộc 300 từ cấp B1', P => cefrN(P, 3) >= 300],
  ['cB2', 'Bứt phá B2', 'Thuộc 300 từ cấp B2', P => cefrN(P, 4) >= 300],
  ['cC1', 'Làm chủ C1', 'Thuộc 200 từ cấp C1–C2', P => cefrN(P, 5) >= 200],
  ['vq10', 'Mười chủ đề', 'Làm xong bài kiểm tra của 10 chủ đề từ vựng', P => doneN(P, 'vq:') >= 10],
  ['vq50', '50 chủ đề', 'Làm xong bài kiểm tra của 50 chủ đề từ vựng', P => doneN(P, 'vq:') >= 50],
  ['vq100', 'Trăm chủ đề', 'Làm xong bài kiểm tra của 100 chủ đề từ vựng', P => doneN(P, 'vq:') >= 100],
  ['rv3000', 'Bộ nhớ siêu phàm', 'Ôn 3.000 thẻ đến hạn', P => srsN(P) >= 3000],
  ['spec200', 'Chuyên gia ngành', 'Thuộc 200 từ chuyên ngành', P => preKnown(P, 'v:4.') >= 200],
  ['phr50', 'Cụm từ thông dụng', 'Thuộc 50 cụm từ thông dụng', P => preKnown(P, 'p:') >= 50],
  ['colo100', 'Kết hợp từ tự nhiên', 'Thuộc 100 collocation (cụm từ hay đi cùng nhau)', P => preKnown(P, 'c:') >= 100],
  ['perf50', '50 điểm tuyệt đối', 'Làm đúng 100% ở 50 bài (mỗi bài từ 5 câu)', P => perfN(P) >= 50],
  ['gram25', 'Nắm chắc ngữ pháp', 'Làm xong 25 bài ngữ pháp', P => doneN(P, 'gram:') >= 25],
  ['gramall', 'Trọn bộ ngữ pháp', 'Làm xong cả 42 bài ngữ pháp', P => doneN(P, 'gram:') >= 42],
  ['lisall', 'Trọn bộ nghe hiểu', 'Làm xong cả 27 bài nghe hiểu', P => doneN(P, 'lis:') >= 27],
  ['read10', 'Mọt sách', 'Làm xong 10 bài đọc hiểu', P => doneN(P, 'read:') >= 10],
  ['cloze10', 'Điền từ thành thạo', 'Làm xong 10 bài điền từ', P => doneN(P, 'cloze:') >= 10],
  ['stress6', 'Chuẩn trọng âm', 'Làm xong cả 6 bài trọng âm', P => doneN(P, 'stress:') >= 6],
  ['exam10', 'Ôn thi theo lớp', 'Làm xong cả 10 đề ôn theo lớp', P => doneN(P, 'exam:') >= 10],
  ['dlgall', 'Trọn bộ hội thoại', 'Nghe hoặc đóng vai cả 81 hội thoại', P => doneN(P, 'dlg') >= 81],
  ['role50', 'Diễn viên chuyên nghiệp', 'Đóng vai trong hội thoại 50 lần', P => cn(P, 'roleplay') >= 50],
  ['talk500', 'Diễn giả', 'Luyện nói 500 lần', P => cn(P, 'speak') >= 500],
  ['ai50', 'Bạn đồng hành AI', 'Hoàn thành 50 buổi luyện nói với AI', P => cn(P, 'aitalk') >= 50],
  ['ai100', 'Trăm buổi với AI', 'Hoàn thành 100 buổi luyện nói với AI', P => cn(P, 'aitalk') >= 100],
  ['ailife', 'Sống trọn tiếng Anh', 'Luyện nói với AI ở 10 tình huống Đời sống', P => aiTopicsN(P, 'life') >= 10],
  ['aiexam', 'Vào phòng thi', 'Luyện nói với AI ở cả 5 tình huống Thi cử', P => aiTopicsN(P, 'exam') >= 5],
  ['aiall', 'Mọi tình huống', 'Luyện nói với AI ở cả 30 tình huống của người lớn', P => aiAdultN(P) >= 30],
  ['pair100', 'Tai siêu thính', 'Luyện 100 lượt cặp âm dễ nhầm', P => cn(P, 'phonpair') >= 100],
  ['band6', 'Band 6.0+', 'Đạt band 6.0 trở lên ở Reading hoặc Listening', P => Object.values(P.done).some(d => d && d.band >= 6)],
  ['band75', 'Band 7.5+', 'Đạt band 7.5 trở lên ở Reading hoặc Listening', P => Object.values(P.done).some(d => d && d.band >= 7.5)],
  ['spall', 'Trọn bộ Part 1', 'Luyện cả 46 chủ đề Speaking 2026 Part 1', P => doneN(P, 's26:p1.') >= 46],
  ['p2g10', 'Trọn bộ Part 2–3', 'Nói đủ 10 nhóm đề Speaking 2026 Part 2–3', P => doneN(P, 's26:g') >= 10],
  ['spk10', 'Nói theo chủ đề', 'Luyện xong 10 chủ đề IELTS Speaking', P => doneN(P, 'spk:') >= 10],
  ['write20', 'Ngòi bút bền bỉ', 'Viết 20 bài từ 100 chữ', P => wordsW(P) >= 20],
  ['aiw10', 'Mười bài AI chấm', 'Nộp 10 bài Writing cho AI chấm', P => aiwN(P) >= 10],
  ['cq10', 'Collocation thành thạo', 'Làm xong bài kiểm tra collocation của 10 chủ đề', P => doneN(P, 'cq:') >= 10],
  ['pf100', 'Trăm ngày hoàn hảo', 'Có 100 ngày xong cả 3 nhiệm vụ', P => Object.keys(P.pf || {}).length >= 100],
  ['event10', 'Năm trọn lễ hội', 'Nhận 10 huy hiệu sự kiện', P => Object.keys(P.evb || {}).length >= 10],
  /* trẻ em */
  ['min20', 'Hai mươi phút chăm chỉ', 'Học thật 20 phút trong một ngày', P => maxOf(P.mins) >= 20],
  ['fw50', 'Bé thuộc từ ngày lễ', 'Thuộc 50 từ vựng dịp lễ', P => fwN(P) >= 50],
  ['k50', 'Năm mươi thẻ', 'Bé biết 50 thẻ hình', P => kidKnown(P) >= 50],
  ['sgk25', 'Học trò chăm chỉ', 'Học xong 25 bài SGK tiểu học', P => doneN(P, 'sgk:') >= 25],
  ['sgk50', 'Học sinh giỏi', 'Học xong 50 bài SGK tiểu học', P => doneN(P, 'sgk:') >= 50],
  ['cam2', 'Hai chứng chỉ', 'Hoàn thành 2 cấp Cambridge', P => doneN(P, 'cam:') >= 2],
  ['kplay100', 'Bé mê vui chơi', 'Chơi 100 lượt ở Khu vui chơi', P => cn(P, 'kplay') >= 100],
  ['kplay300', 'Vua vui chơi', 'Chơi 300 lượt ở Khu vui chơi', P => cn(P, 'kplay') >= 300],
  ['count20', 'Bé đếm siêu giỏi', 'Chơi Đếm số 20 lần', P => cn(P, 'kcount') >= 20],
  ['abc20', 'Bậc thầy chữ cái', 'Chơi Bong bóng chữ cái 20 lần', P => cn(P, 'kbubble') >= 20],
  ['simon20', 'Tai thính nhất nhà', 'Chơi Bé nghe lệnh 20 lần', P => cn(P, 'ksimon') >= 20],
  ['puz100', 'Thám tử siêu hạng', 'Chơi Câu đố hình 100 lượt', P => cn(P, 'kpuzzle') >= 100],
  ['story10', 'Bé đọc nhiều', 'Đọc xong truyện tranh 10 lần', P => cn(P, 'kstory') >= 10],
  ['song50', 'Ca sĩ nhí nổi tiếng', 'Hát cùng app 50 lần', P => cn(P, 'ksong') >= 50],
  ['rec50', 'Giọng vàng nhí', 'Ghi âm nói theo 50 lần', P => cn(P, 'krec') >= 50],
  ['kai20', 'Bé nói chuyện giỏi', 'Trò chuyện xong 20 buổi với bạn AI', P => cn(P, 'aitalk') >= 20],
  ['kai50', 'Bé nói như gió', 'Trò chuyện xong 50 buổi với bạn AI', P => cn(P, 'aitalk') >= 50],
  ['tracelow', 'Viết đủ chữ thường', 'Tô đủ 26 chữ thường a–z', P => lowTraced(P) >= 26],
  ['feed100', 'Chăm thú cưng giỏi', 'Cho thú cưng ăn 100 lần', P => cn(P, 'kpetfeed') >= 100],
  ['bed100', 'Ngủ ngoan trăm lần', 'Dùng Giờ đi ngủ 100 lần', P => cn(P, 'kbed') >= 100]];
NEW3.forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
/* 4.2.1-beta.2: thành tựu nhiệm vụ tuần / tháng, tổng EXP và sưu tầm khung bản giới hạn */
const wqN = P => Math.max(+P.wqn || 0, Object.values(P.wq || {}).filter(g => g && g.all).length);
const mqN = P => Math.max(+P.mqn || 0, Object.values(P.mq || {}).filter(g => g && g.all).length);
const expT = P => (A.expOf ? A.expOf(P).total : 0);
const limN = P => Object.keys(P.frm || {}).filter(k => k.startsWith('l-')).length;
const NEW4 = [['wk1', 'Tuần trọn vẹn', 'Xong đủ nhiệm vụ tuần lần đầu', P => wqN(P) >= 1],
  ['wk10', 'Mười tuần bền bỉ', 'Xong đủ nhiệm vụ tuần 10 lần', P => wqN(P) >= 10],
  ['wk30', 'Ba mươi tuần thép', 'Xong đủ nhiệm vụ tuần 30 lần', P => wqN(P) >= 30],
  ['mo1', 'Tháng trọn vẹn', 'Xong đủ nhiệm vụ tháng lần đầu', P => mqN(P) >= 1],
  ['mo6', 'Nửa năm kiên trì', 'Xong đủ nhiệm vụ tháng 6 lần', P => mqN(P) >= 6],
  ['mo12', 'Mười hai vầng trăng', 'Xong đủ nhiệm vụ tháng 12 lần', P => mqN(P) >= 12],
  ['exp1k', 'Nghìn EXP', 'Đạt 1.000 EXP', P => expT(P) >= 1000],
  ['exp5k', 'Năm nghìn EXP', 'Đạt 5.000 EXP', P => expT(P) >= 5000],
  ['exp20k', 'Hai vạn EXP', 'Đạt 20.000 EXP', P => expT(P) >= 20000],
  ['lim3', 'Nhà sưu tầm', 'Có 3 khung bản giới hạn bất kỳ', P => limN(P) >= 3],
  ['lim10', 'Bảo tàng khung', 'Có 10 khung bản giới hạn bất kỳ', P => limN(P) >= 10]];
NEW4.forEach(m => { if (!A.BADGES.some(b => b[0] === m[0])) A.BADGES.push(m); });
/* 4.2.1-beta.3: người dùng yêu cầu 250 thành tựu người lớn (161 → 250, thêm 89) và tự quyết cho trẻ em (129 → 160, thêm 31).
   Phần lớn là bậc cao hơn / thấp hơn của chuỗi có sẵn để luôn có mục tiêu gần; tất cả chỉ mở bằng việc học thật.
   [id, tên, mô tả, giá trị, mốc, độ hiếm 1–5, bộ: a = người lớn, k = trẻ em, ak = cả hai, nhóm] */
const pfN = P => Object.keys(P.pf || {}).length, dN = P => dayKeys(P).length, hrs = P => sumOf(P.mins) / 60, evN = P => Object.keys(P.evb || {}).length;
const bandMax = P => Object.values(P.done || {}).reduce((m, d) => Math.max(m, (d && +d.band) || 0), 0);
const gameN = P => cn(P, 'game') + cn(P, 'kplay');
const NEW5 = [
  /* bền bỉ */
  ['s45', 'Bốn mươi lăm ngày lửa', 'Học 45 ngày liên tiếp', P => P.streak.best, 45, 4, 'a', 's'],
  ['s150', 'Một trăm rưỡi ngày', 'Học 150 ngày liên tiếp', P => P.streak.best, 150, 5, 'a', 's'],
  ['s500', 'Năm trăm ngày bất bại', 'Học 500 ngày liên tiếp', P => P.streak.best, 500, 5, 'a', 's'],
  ['d5', 'Năm ngày học', 'Có 5 ngày học (không cần liên tiếp)', P => dN(P), 5, 1, 'ak', 's'],
  ['d20', 'Hai mươi ngày học', 'Có 20 ngày học', P => dN(P), 20, 2, 'ak', 's'],
  ['d75', '75 ngày học', 'Có 75 ngày học', P => dN(P), 75, 3, 'a', 's'],
  ['d250', '250 ngày học', 'Có 250 ngày học', P => dN(P), 250, 4, 'a', 's'],
  ['d500', '500 ngày học', 'Có 500 ngày học', P => dN(P), 500, 5, 'a', 's'],
  ['min45', 'Bốn lăm phút say mê', 'Học thật 45 phút trong một ngày', P => maxOf(P.mins), 45, 3, 'k', 's'],
  ['min90', 'Chín mươi phút bền bỉ', 'Học thật 90 phút trong một ngày', P => maxOf(P.mins), 90, 3, 'a', 's'],
  ['min120', 'Hai giờ không rời', 'Học thật 2 giờ trong một ngày', P => maxOf(P.mins), 120, 4, 'a', 's'],
  ['hours1', 'Giờ học đầu tiên', 'Tổng thời gian học thật đạt 1 giờ', P => hrs(P), 1, 1, 'a', 's'],
  ['hours5', 'Năm giờ học thật', 'Tổng thời gian học thật đạt 5 giờ', P => hrs(P), 5, 2, 'ak', 's'],
  ['hours50', '50 giờ học thật', 'Tổng thời gian học thật đạt 50 giờ', P => hrs(P), 50, 4, 'a', 's'],
  ['hours200', '200 giờ học thật', 'Tổng thời gian học thật đạt 200 giờ', P => hrs(P), 200, 5, 'a', 's'],
  ['hours500', '500 giờ học thật', 'Tổng thời gian học thật đạt 500 giờ', P => hrs(P), 500, 5, 'a', 's'],
  ['weekend10', 'Mười cuối tuần', 'Học cả thứ Bảy và Chủ nhật ở 10 tuần khác nhau', P => weekendN(P), 10, 3, 'a', 's'],
  /* XP */
  ['xp2000', '2.000 XP', 'Tích luỹ 2.000 XP', P => P.xp, 2000, 2, 'ak', 'x'],
  ['xp50000', '50.000 XP', 'Tích luỹ 50.000 XP', P => P.xp, 50000, 5, 'a', 'x'],
  ['xp100000', '100.000 XP', 'Tích luỹ 100.000 XP', P => P.xp, 100000, 5, 'a', 'x'],
  ['xpw3000', 'Tuần huyền thoại', 'Đạt 3.000 XP trong một tuần', P => weekMaxXP(P), 3000, 5, 'a', 'x'],
  ['xpw200', 'Tuần đầu tiên chăm chỉ', 'Đạt 200 XP trong một tuần', P => weekMaxXP(P), 200, 2, 'k', 'x'],
  /* từ vựng */
  ['w200', '200 từ', 'Thuộc 200 từ / thẻ', P => A.knownCount(P), 200, 2, 'a', 'v'],
  ['w1500', '1.500 từ', 'Thuộc 1.500 từ / thẻ', P => A.knownCount(P), 1500, 3, 'a', 'v'],
  ['w5500', 'Thư viện sống', 'Thuộc 5.500 từ / thẻ', P => A.knownCount(P), 5500, 5, 'a', 'v'],
  ['spec500', 'Từ điển chuyên ngành', 'Thuộc 500 từ chuyên ngành', P => preKnown(P, 'v:4.'), 500, 5, 'a', 'v'],
  ['phr20', 'Câu cửa miệng', 'Thuộc 20 câu hay dùng', P => preKnown(P, 'p:'), 20, 2, 'a', 'v'],
  ['phr100', 'Trọn bộ câu hay dùng', 'Thuộc cả 100 câu hay dùng', P => preKnown(P, 'p:'), 100, 4, 'a', 'v'],
  ['colo300', 'Nói như người bản xứ', 'Thuộc 300 collocation', P => preKnown(P, 'c:'), 300, 4, 'a', 'v'],
  ['colo500', 'Bậc thầy collocation', 'Thuộc 500 collocation', P => preKnown(P, 'c:'), 500, 5, 'a', 'v'],
  ['vq25', '25 chủ đề', 'Làm xong bài kiểm tra của 25 chủ đề từ vựng', P => doneN(P, 'vq:'), 25, 3, 'a', 'v'],
  ['rv500', 'Ôn chăm', 'Ôn 500 thẻ đến hạn', P => srsN(P), 500, 3, 'a', 'v'],
  ['rv2000', 'Ôn bền bỉ', 'Ôn 2.000 thẻ đến hạn', P => srsN(P), 2000, 4, 'a', 'v'],
  ['fix50', 'Sửa sai', 'Luyện lại và gỡ 50 lượt từ hay sai', P => cn(P, 'fixed'), 50, 3, 'a', 'v'],
  ['fix500', 'Không còn lỗi', 'Luyện lại và gỡ 500 lượt từ hay sai', P => cn(P, 'fixed'), 500, 5, 'a', 'v'],
  ['cards50', 'Lật thẻ chăm chỉ', 'Học 50 lượt thẻ ghi nhớ', P => cn(P, 'cards'), 50, 2, 'a', 'v'],
  /* bài học */
  ['l25', '25 bài', 'Hoàn thành 25 bài', P => Object.keys(P.done).length, 25, 2, 'a', 'l'],
  ['l150', '150 bài', 'Hoàn thành 150 bài', P => Object.keys(P.done).length, 150, 3, 'a', 'l'],
  ['l750', '750 bài', 'Hoàn thành 750 bài', P => Object.keys(P.done).length, 750, 5, 'a', 'l'],
  ['perf3', 'Ba lần tuyệt đối', 'Làm đúng 100% ở 3 bài (mỗi bài từ 5 câu)', P => perfN(P), 3, 2, 'a', 'l'],
  ['perf25', '25 điểm tuyệt đối', 'Làm đúng 100% ở 25 bài', P => perfN(P), 25, 3, 'a', 'l'],
  ['perf100', 'Trăm điểm tuyệt đối', 'Làm đúng 100% ở 100 bài', P => perfN(P), 100, 5, 'a', 'l'],
  ['gram5', 'Ngữ pháp khởi động', 'Làm xong 5 bài ngữ pháp', P => doneN(P, 'gram:'), 5, 1, 'a', 'l'],
  ['lis5', 'Đôi tai chăm chỉ', 'Làm xong 5 bài nghe hiểu', P => doneN(P, 'lis:'), 5, 2, 'a', 'l'],
  ['read5', 'Đọc hiểu khởi động', 'Làm xong 5 bài đọc hiểu', P => doneN(P, 'read:'), 5, 2, 'a', 'l'],
  ['readall', 'Trọn bộ đọc hiểu', 'Làm xong cả 16 bài đọc hiểu', P => doneN(P, 'read:'), 16, 4, 'a', 'l'],
  ['cloze5', 'Điền từ khởi động', 'Làm xong 5 bài điền từ', P => doneN(P, 'cloze:'), 5, 2, 'a', 'l'],
  ['clozeall', 'Trọn bộ điền từ', 'Làm xong cả 16 bài điền từ', P => doneN(P, 'cloze:'), 16, 4, 'a', 'l'],
  ['dlg10', 'Mười hội thoại', 'Nghe hoặc đóng vai 10 hội thoại', P => doneN(P, 'dlg'), 10, 2, 'a', 'l'],
  ['role25', 'Nhập vai say mê', 'Đóng vai trong hội thoại 25 lần', P => cn(P, 'roleplay'), 25, 3, 'a', 'l'],
  /* nói & phát âm */
  ['talk10', 'Mở lời', 'Luyện nói 10 lần', P => cn(P, 'speak') + cn(P, 'krec'), 10, 1, 'a', 't'],
  ['talk100', 'Trăm lần cất tiếng', 'Luyện nói 100 lần', P => cn(P, 'speak') + cn(P, 'krec'), 100, 3, 'a', 't'],
  ['talk1000', 'Nghìn lần cất tiếng', 'Luyện nói 1.000 lần', P => cn(P, 'speak'), 1000, 5, 'a', 't'],
  ['ai10', 'Mười buổi với AI', 'Hoàn thành 10 buổi luyện nói với AI', P => cn(P, 'aitalk'), 10, 2, 'a', 't'],
  ['ai250', 'Đối thoại không ngừng', 'Hoàn thành 250 buổi luyện nói với AI', P => cn(P, 'aitalk'), 250, 5, 'a', 't'],
  ['ailifeall', 'Trọn bộ Đời sống', 'Luyện nói với AI ở cả 15 tình huống Đời sống', P => aiTopicsN(P, 'life'), 15, 4, 'a', 't'],
  ['aiworkall', 'Trọn bộ Công việc', 'Luyện nói với AI ở cả 10 tình huống Công việc', P => aiTopicsN(P, 'work'), 10, 4, 'a', 't'],
  ['pair50', 'Tai nhạy âm', 'Luyện 50 lượt cặp âm dễ nhầm', P => cn(P, 'phonpair'), 50, 3, 'a', 't'],
  /* IELTS */
  ['ir1', 'Bài Reading đầu tiên', 'Làm xong 1 bộ IELTS Reading', P => doneN(P, 'ir:'), 1, 2, 'a', 'i'],
  ['il1', 'Bài Listening đầu tiên', 'Làm xong 1 bộ IELTS Listening', P => doneN(P, 'il:'), 1, 2, 'a', 'i'],
  ['band55', 'Band 5.5+', 'Đạt band 5.5 trở lên ở Reading hoặc Listening', P => bandMax(P), 5.5, 2, 'a', 'i'],
  ['write5', 'Năm bài viết', 'Viết 5 bài từ 100 chữ', P => wordsW(P), 5, 3, 'a', 'i'],
  ['aiw5', 'Năm bài AI chấm', 'Nộp 5 bài Writing cho AI chấm', P => aiwN(P), 5, 3, 'a', 'i'],
  ['sp10', 'Mười câu Part 1', 'Luyện 10 câu Speaking 2026 Part 1', P => doneN(P, 's26:p1.'), 10, 2, 'a', 'i'],
  ['spk5', 'Năm chủ đề Speaking', 'Luyện xong 5 chủ đề IELTS Speaking', P => doneN(P, 'spk:'), 5, 2, 'a', 'i'],
  ['spkall', 'Trọn bộ chủ đề Speaking', 'Luyện xong cả 22 chủ đề IELTS Speaking', P => doneN(P, 'spk:'), 22, 4, 'a', 'i'],
  /* nhiệm vụ, trò chơi, sự kiện, EXP */
  ['pf50', '50 ngày hoàn hảo', 'Có 50 ngày xong cả 3 nhiệm vụ', P => pfN(P), 50, 4, 'a', 'q'],
  ['pf200', '200 ngày hoàn hảo', 'Có 200 ngày xong cả 3 nhiệm vụ', P => pfN(P), 200, 5, 'a', 'q'],
  ['q10', 'Mười nhiệm vụ', 'Hoàn thành 10 nhiệm vụ ngày', P => (P.qtot || 0), 10, 1, 'ak', 'q'],
  ['q600', 'Huyền thoại nhiệm vụ', 'Hoàn thành 600 nhiệm vụ ngày', P => (P.qtot || 0), 600, 5, 'a', 'q'],
  ['daily3', 'Thử thách khởi động', 'Hoàn thành Thử thách hôm nay 3 lần', P => doneN(P, 'daily:'), 3, 1, 'a', 'q'],
  ['daily60', 'Hai tháng thử thách', 'Hoàn thành Thử thách hôm nay 60 lần', P => doneN(P, 'daily:'), 60, 4, 'a', 'q'],
  ['game100', 'Trăm lượt chơi', 'Chơi 100 lượt trò chơi', P => gameN(P), 100, 3, 'ak', 'q'],
  ['game500', 'Huyền thoại trò chơi', 'Chơi 500 lượt trò chơi', P => gameN(P), 500, 5, 'a', 'q'],
  ['event2', 'Hai mùa lễ hội', 'Nhận 2 huy hiệu sự kiện', P => evN(P), 2, 3, 'ak', 'q'],
  ['event7', 'Bảy mùa lễ hội', 'Nhận 7 huy hiệu sự kiện', P => evN(P), 7, 4, 'a', 'q'],
  ['event19', 'Trọn vòng lễ hội', 'Nhận 19 huy hiệu sự kiện', P => evN(P), 19, 5, 'a', 'q'],
  ['fw50a', 'Mùa lễ của người lớn', 'Thuộc 50 từ vựng dịp lễ', P => fwN(P), 50, 3, 'a', 'q'],
  ['fw200', 'Từ điển lễ hội', 'Thuộc 200 từ vựng dịp lễ', P => fwN(P), 200, 5, 'a', 'q'],
  ['wk3', 'Ba tuần trọn vẹn', 'Xong đủ nhiệm vụ tuần 3 lần', P => wqN(P), 3, 3, 'ak', 'q'],
  ['wk20', 'Hai mươi tuần trọn vẹn', 'Xong đủ nhiệm vụ tuần 20 lần', P => wqN(P), 20, 4, 'a', 'q'],
  ['wk52', 'Một năm trọn tuần', 'Xong đủ nhiệm vụ tuần 52 lần', P => wqN(P), 52, 5, 'a', 'q'],
  ['mo3', 'Ba tháng trọn vẹn', 'Xong đủ nhiệm vụ tháng 3 lần', P => mqN(P), 3, 4, 'ak', 'q'],
  ['mo24', 'Hai năm trọn tháng', 'Xong đủ nhiệm vụ tháng 24 lần', P => mqN(P), 24, 5, 'a', 'q'],
  ['exp300', 'EXP đầu tiên', 'Đạt 300 EXP', P => expT(P), 300, 1, 'ak', 'q'],
  ['exp2500', '2.500 EXP', 'Đạt 2.500 EXP', P => expT(P), 2500, 3, 'a', 'q'],
  ['exp10k', 'Mười nghìn EXP', 'Đạt 10.000 EXP', P => expT(P), 10000, 4, 'a', 'q'],
  ['exp32k', 'Đỉnh Huyền Thoại', 'Đạt 32.000 EXP', P => expT(P), 32000, 5, 'a', 'q'],
  ['lim5', 'Tủ khung quý', 'Có 5 khung bản giới hạn bất kỳ', P => limN(P), 5, 4, 'a', 'q'],
  ['lim20', 'Viện bảo tàng khung', 'Có 20 khung bản giới hạn bất kỳ', P => limN(P), 20, 5, 'a', 'q'],
  ['lb3', 'Huy hiệu quý', 'Có 3 huy hiệu giới hạn (tháng hoặc chiến công hiếm)', P => Object.keys(P.lb || {}).length, 3, 4, 'a', 'q'],
  /* trẻ em */
  ['k20', 'Hai mươi thẻ', 'Bé biết 20 thẻ hình', P => kidKnown(P), 20, 1, 'k', 'k'],
  ['k150', 'Trăm rưỡi thẻ', 'Bé biết 150 thẻ hình', P => kidKnown(P), 150, 3, 'k', 'k'],
  ['k400', 'Bốn trăm thẻ', 'Bé biết 400 thẻ hình', P => kidKnown(P), 400, 5, 'k', 'k'],
  ['sgk5', 'Năm bài SGK', 'Học xong 5 bài SGK tiểu học', P => doneN(P, 'sgk:'), 5, 2, 'k', 'k'],
  ['sgk80', 'Học sinh xuất sắc', 'Học xong 80 bài SGK tiểu học', P => doneN(P, 'sgk:'), 80, 4, 'k', 'k'],
  ['sgkall', 'Trọn bộ SGK', 'Học xong cả 112 bài SGK tiểu học', P => doneN(P, 'sgk:'), 112, 5, 'k', 'k'],
  ['story3', 'Ba câu chuyện', 'Đọc xong truyện tranh 3 lần', P => cn(P, 'kstory'), 3, 2, 'k', 'k'],
  ['story30', 'Bé mê đọc sách', 'Đọc xong truyện tranh 30 lần', P => cn(P, 'kstory'), 30, 4, 'k', 'k'],
  ['song5', 'Năm bài hát', 'Hát cùng app 5 lần', P => cn(P, 'ksong'), 5, 1, 'k', 'k'],
  ['song100', 'Ca sĩ trăm bài', 'Hát cùng app 100 lần', P => cn(P, 'ksong'), 100, 5, 'k', 'k'],
  ['rec100', 'Giọng kim cương', 'Ghi âm nói theo 100 lần', P => cn(P, 'krec'), 100, 5, 'k', 'k'],
  ['kai100', 'Bé trò chuyện trăm buổi', 'Trò chuyện xong 100 buổi với bạn AI', P => cn(P, 'aitalk'), 100, 5, 'k', 'k'],
  ['kplay500', 'Huyền thoại vui chơi', 'Chơi 500 lượt ở Khu vui chơi', P => cn(P, 'kplay'), 500, 5, 'k', 'k'],
  ['puz300', 'Siêu thám tử', 'Chơi Câu đố hình 300 lượt', P => cn(P, 'kpuzzle'), 300, 5, 'k', 'k'],
  ['feed300', 'Bạn thân của thú cưng', 'Cho thú cưng ăn 300 lần', P => cn(P, 'kpetfeed'), 300, 5, 'k', 'k'],
  ['color10', 'Hoạ sĩ chăm chỉ', 'Tô xong 10 bức tranh theo nhiệm vụ', P => doneN(P, 'kcolor:'), 10, 3, 'k', 'k'],
  ['count50', 'Thần đồng đếm số', 'Chơi Đếm số 50 lần', P => cn(P, 'kcount'), 50, 4, 'k', 'k'],
  ['abc50', 'Thần đồng chữ cái', 'Chơi Bong bóng chữ cái 50 lần', P => cn(P, 'kbubble'), 50, 4, 'k', 'k'],
  ['print5', 'Bé làm bài in', 'In 5 phiếu bài tập', P => cn(P, 'kprint'), 5, 2, 'k', 'k']];

NEW5.forEach(([id, n, d, f, t]) => { if (!A.BADGES.some(b => b[0] === id)) A.BADGES.push([id, n, d, P => f(P) >= t]); });
const NEW5ID = new Set(NEW5.map(x => x[0]));
/* 4.1.0-beta.3 có "Làm xong cả 27 bài nghe hiểu" nhưng app chỉ có 20 bài: sửa thành 20 */
{ const b = A.BADGES.find(x => x[0] === 'lisall'); if (b) { b[2] = 'Làm xong cả 20 bài nghe hiểu'; b[3] = P => doneN(P, 'lis:') >= 20; } }
/* thành tựu mới của bản này (để giữ hạng cũ: hạng sàn tính theo thành tựu đã có trước bản này) */
const ADDED = { adult: new Set(['s21', 's200', 'd50', 'd150', 'd300', 'min60', 'hours3', 'hours30', 'hours100', 'weekend4', 'xp5000', 'xpday50', 'xpday200', 'xpw500', 'xpw1500',
  'w4000', 'w5000', 'cA1', 'cA2', 'cB1', 'cB2', 'cC1', 'vq10', 'vq50', 'vq100', 'rv300', 'rv3000', 'fix100', 'spec200', 'phr50', 'colo100',
  'perf10', 'perf50', 'gram25', 'gramall', 'lisall', 'read10', 'cloze10', 'stress6', 'exam10', 'dlgall', 'role50',
  'talk200', 'talk500', 'ai50', 'ai100', 'ailife', 'aiexam', 'aiall', 'pair100', 'band6', 'band75', 'spall', 'p2g10', 'spk10', 'write20', 'aiw10', 'cq10',
  'q300', 'pf14', 'pf100', 'daily30', 'daily100', 'game200', 'event10']),
  kid: new Set(['s21', 'd50', 'min20', 'hours3', 'hours30', 'xp5000', 'xp10000', 'xpday100', 'weekend4', 'q300', 'pf14', 'daily30', 'daily100', 'fw24', 'fw50',
    'k50', 'sgk25', 'sgk50', 'cam2', 'l250', 'perf10', 'rv100', 'rv300', 'fix100', 'game200', 'kplay100', 'kplay300', 'count20', 'abc20', 'simon20', 'puz100',
    'story10', 'song50', 'talk200', 'rec50', 'kai20', 'kai50', 'tracelow', 'feed100', 'bed100']) };
NEW4.forEach(m => { ADDED.adult.add(m[0]); ADDED.kid.add(m[0]); });
NEW5.forEach(m => { ADDED.adult.add(m[0]); ADDED.kid.add(m[0]); });
A._achAdded = ADDED;

/* ---------- hai bộ thành tựu riêng: trẻ em (làm được hết trong khu Trẻ em) và người lớn ----------
   [biểu tượng, nhóm, [id…]] · một số thành tựu chung (chuỗi ngày, XP, nhiệm vụ…) có ở cả hai bộ */
const CAT = {
  kid: [['🔥', 'Chăm chỉ mỗi ngày', ['first', 's3', 's7', 's14', 's21', 's30', 's60', 's100', 'd10', 'd30', 'd50', 'd100', 'weekend', 'weekend4', 'min20', 'min30', 'hours3', 'hours10', 'hours30', 'xp100', 'xp300', 'xp1000', 'xp3000', 'xp5000', 'xp10000', 'xpday50', 'xpday100']],
    ['🎯', 'Nhiệm vụ & dịp lễ', ['pf1', 'pf3', 'pf7', 'pf14', 'pf30', 'q30', 'q100', 'q300', 'daily7', 'daily30', 'daily100', 'freeze', 'event1', 'event4', 'fw12', 'fw24', 'fw50']],
    ['🃏', 'Thẻ hình & bài học', ['k10', 'kid', 'k50', 'k100', 'k200', 'k300', 'k500', 'sgk1', 'sgk10', 'sgk25', 'sgk50', 'cam1', 'cam2', 'cam3', 'l10', 'l50', 'l100', 'l250', 'perfect', 'perf10', 'place', 'rv100', 'rv300', 'fix20', 'fix100']],
    ['🎪', 'Vui chơi', ['game', 'game50', 'game200', 'kplay10', 'kplay50', 'kplay100', 'kplay300', 'count5', 'count20', 'abc5', 'abc20', 'simon5', 'simon20', 'puz10', 'puz30', 'puz100', 'stk8', 'stk16', 'color1', 'paint']],
    ['📖', 'Truyện, bài hát & nói', ['story1', 'books', 'story10', 'song1', 'songs', 'song20', 'song50', 'talk', 'talk50', 'talk200', 'rec5', 'rec20', 'rec50', 'kai1', 'kai5', 'kai12', 'kai20', 'kai50']],
    ['✏️', 'Tập viết, thú cưng & giờ ngủ', ['trace10', 'trace26', 'tracelow', 'trace62', 'pet1', 'pet2', 'pet3', 'pet4', 'feed30', 'feed100', 'bed7', 'bed30', 'bed100']],
    ['🗓', 'Nhiệm vụ tuần, tháng & EXP', ['wk1', 'wk10', 'mo1', 'mo6', 'exp1k', 'exp5k', 'lim3']],
    ['🌟', 'Khác', ['explore', 'report']]],
  adult: [['🔥', 'Bền bỉ', ['first', 's3', 's7', 's14', 's21', 's30', 's60', 's100', 's200', 's365', 'd10', 'd30', 'd50', 'd100', 'd150', 'd200', 'd300', 'weekend', 'weekend4', 'min30', 'min60', 'hours3', 'hours10', 'hours30', 'hours100', 'owl', 'early']],
    ['⭐', 'Điểm kinh nghiệm', ['xp300', 'xp1000', 'xp3000', 'xp5000', 'xp10000', 'xp20000', 'xpday50', 'xpday100', 'xpday200', 'xpw500', 'xpw1500']],
    ['📘', 'Từ vựng', ['w50', 'w100', 'w300', 'w500', 'w1000', 'w2000', 'w3000', 'w4000', 'w5000', 'cA1', 'cA2', 'cB1', 'cB2', 'cC1', 'c1w', 'spec50', 'spec200', 'vq10', 'vq50', 'vq100', 'phr50', 'colo100', 'rv100', 'rv300', 'rv1000', 'rv3000', 'fw24', 'fw100', 'fix20', 'fix100']],
    ['📚', 'Bài học & ngữ pháp', ['l10', 'l50', 'l100', 'l250', 'l500', 'perfect', 'perf10', 'perf50', 'gram10', 'gram25', 'gramall', 'moet10', 'exam10', 'read10', 'cloze10', 'stress6', 'lis10', 'lisall', 'dlg', 'dlg30', 'dlgall', 'role10', 'role50', 'place']],
    ['🗣', 'Nói & phát âm', ['talk', 'talk50', 'talk200', 'talk500', 'ai1', 'ai5', 'ai20', 'ai50', 'ai100', 'ai10t', 'ailife', 'aiwork', 'aiexam', 'aiall', 'phon10', 'phon44', 'pair20', 'pair100']],
    ['🎯', 'IELTS', ['read', 'ir5', 'il3', 'band6', 'band65', 'band7', 'band75', 'band8', 'writer', 'write10', 'write20', 'aiw', 'aiw10', 'sp20', 'spall', 'p2g10', 'spk10', 'cq10']],
    ['🎮', 'Nhiệm vụ, trò chơi & sự kiện', ['pf1', 'pf3', 'pf7', 'pf14', 'pf30', 'pf100', 'q30', 'q100', 'q300', 'daily7', 'daily30', 'daily100', 'freeze', 'game', 'game50', 'game200', 'event1', 'event4', 'event10', 'zones', 'explore', 'explore40']],
    ['🗓', 'Nhiệm vụ tuần, tháng & EXP', ['wk1', 'wk10', 'wk30', 'mo1', 'mo6', 'mo12', 'exp1k', 'exp5k', 'exp20k', 'lim3', 'lim10']]]
};
let setCache = null, setLen = -1;
A.achSets = () => {
  if (setCache && setLen === A.BADGES.length) return setCache;
  const byId = new Map(A.BADGES.map(b => [b[0], b])), all = new Set();
  const out = {}; ['kid', 'adult'].forEach(m => { out[m] = CAT[m].flatMap(c => c[2]).map(id => (all.add(id), byId.get(id))).filter(Boolean); });
  /* 4.2.1-beta.12: bé có mốc riêng trong chuỗi → tên bậc riêng (vd. s30 là Chuỗi lửa Sử thi với người lớn, Truyền kỳ với bé) */
  out.kid = out.kid.map(r => { const k = typeof NMK !== 'undefined' && NMK[r[0]]; return k && (k[0] !== r[1] || k[1] !== r[2]) ? [r[0], k[0], k[1], r[3]] : r; });
  A.BADGES.forEach(b => { if (!all.has(b[0]) && !(typeof OLDCAT !== 'undefined' && (OLDCAT.adult.has(b[0]) || OLDCAT.kid.has(b[0]) || CH_NEW.has(b[0])))) out.adult.push(b); }); /* thành tựu mới chưa xếp nhóm: vào bộ người lớn (trừ mốc cũ đã gộp vào chuỗi) */
  setLen = A.BADGES.length; return (setCache = out);
};
A.achMode = (P = A.P()) => (A.isKid && A.isKid(P) ? 'kid' : 'adult');
A.achSet = (P = A.P()) => A.achSets()[A.achMode(P)];
A.achCats = (P = A.P()) => CAT[A.achMode(P)];

/* ---------- 4.0.0-beta.12: thành tựu chia 5 bậc Đồng → Kim cương (mỗi bậc một kiểu viền, như HanyuPro); thanh tiến độ cho thành tựu đếm số ---------- */
/* 4.1.0: 5 bậc đổi tên theo độ hiếm (Thường → Thần thoại), cùng màu với độ hiếm khung ảnh, để không trùng tên hạng Đồng, Bạc, Vàng… */
const ATIER = [null, ['●', 'Thường', 'r1', 'Những bước đầu tiên'], ['◆', 'Hiếm', 'r2', 'Chăm vài tuần là có'], ['⬢', 'Sử thi', 'r3', 'Cần bền bỉ'], ['✦', 'Truyền kỳ', 'r4', 'Thử thách lớn'], ['✸', 'Thần thoại', 'r5', 'Hiếm nhất, dành cho người kiên trì nhất']];
const TIC = ['', '<circle cx="12" cy="12" r="6.5"/>', '<path d="M12 2.5l8.5 9.5-8.5 9.5-8.5-9.5z"/>', '<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/>',
  '<path d="M12 1.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 16.6l-5.9 3.1 1.2-6.6L2.5 8.5l6.6-.9z"/>', '<path d="M12 1l2.3 6.1L20 4l-3.1 5.7L23 12l-6.1 2.3L20 20l-5.7-3.1L12 23l-2.3-6.1L4 20l3.1-5.7L1 12l6.1-2.3L4 4l5.7 3.1z"/>'];
const tIc = t => `<svg class="tic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${TIC[t] || ''}</svg>`;
A.tierIcon = tIc;
const TIERS = {};
['first s3 d10 weekend min30 owl early xp100 xp300 pf1 w50 w100 l10 perfect dlg ai1 phon10 aiw game k10 kid sgk1 kplay10 count5 abc5 simon5 color1 story1 song1 rec5 kai1 trace10 pet1 report',
  's7 d30 place xp1000 xpday50 w300 rv100 fix20 l50 gram10 lis10 role10 talk ai5 pair20 read writer sp20 pf3 q30 daily7 freeze event1 zones explore fw12 k100 cam1 puz10 stk8 songs rec20 kai5 trace26 pet2 bed7',
  's14 s30 hours10 xp3000 xpday100 w500 w1000 spec50 fw24 l100 moet10 dlg30 talk50 ai20 ai10t aiwork phon44 il3 band65 pf7 q100 game50 explore40 k200 sgk10 kplay50 puz30 paint books song20 pet3 feed30',
  's60 d100 xp10000 w2000 c1w rv1000 fw100 l250 ir5 band7 write10 event4 k300 cam3 stk16 kai12 trace62 bed30',
  's100 s365 d200 xp20000 w3000 l500 band8 pf30 k500 pet4'].forEach((s, i) => s.split(' ').forEach(id => { TIERS[id] = i + 1; }));
const KID_TIER = { s30: 4, xp3000: 4, s60: 5, event4: 5, min30: 2, perfect: 2, fix20: 3 }; /* với bé, vài thành tựu chung khó hơn một bậc */
/* 4.1.0-beta.3: độ hiếm của thành tựu mới (dòng 1 → 5: Thường → Thần thoại) */
['min20', 'hours3 cA1 vq10 perf10 stress6 band6 k50',
  's21 d50 min60 weekend4 xp5000 xpw500 cA2 cB1 rv300 fix100 phr50 colo100 gram25 read10 cloze10 exam10 ailife aiexam pair100 spk10 cq10 pf14 daily30 count20 abc20 simon20 story10 tracelow sgk25 cam2',
  'd150 hours30 xpday200 xpw1500 cB2 cC1 vq50 spec200 perf50 gramall lisall dlgall role50 talk200 ai50 band75 spall p2g10 write20 aiw10 q300 daily100 game200 fw50 sgk50 kplay100 puz100 song50 rec50 kai20 feed100',
  's200 d300 hours100 w4000 w5000 vq100 rv3000 talk500 ai100 aiall pf100 event10 kplay300 kai50 bed100'].forEach((s, i) => s.split(' ').forEach(id => { TIERS[id] = i + 1; }));
/* 4.2.1-beta.2 */
['', 'wk1 exp1k', 'wk10 mo1 lim3 exp5k', 'mo6', 'wk30 mo12 exp20k lim10'].forEach((s, i) => s && s.split(' ').forEach(id => { TIERS[id] = i + 1; }));
Object.assign(KID_TIER, { wk10: 4, mo6: 5, exp5k: 4 });
Object.assign(KID_TIER, { s21: 4, d50: 4, hours3: 3, hours30: 5, xp5000: 5, xp10000: 5, xpday100: 3, weekend4: 3, q300: 5, pf14: 4, daily30: 3, daily100: 5, fw24: 4, perf10: 3, rv100: 2, rv300: 3, fix100: 4, l250: 5, game200: 4, talk200: 5 });
const TIERFX = [0, 0, 0, 1, 2, 4]; /* hiệu ứng huy chương theo bậc: Vàng ánh kim · Bạch kim phát sáng · Kim cương vân chảy */
A.ATIER = ATIER;
A.achTier = (id, kid) => { if (kid === undefined) kid = A.achMode() === 'kid'; return (kid && KID_TIER[id]) || TIERS[id] || 2; };
const PROG = {};
const pg = (spec, fn) => spec.split(' ').forEach(s => { const [id, n] = s.split(':'); PROG[id] = [fn, +n]; });
pg('first:1 l10:10 l50:50 l100:100 l250:250 l500:500', P => Object.keys(P.done || {}).length);
pg('s3:3 s7:7 s14:14 s30:30 s60:60 s100:100 s365:365', P => (P.streak || {}).best || 0);
pg('d10:10 d30:30 d100:100 d200:200', P => Object.keys(P.days || {}).length);
pg('xp100:100 xp300:300 xp1000:1000 xp3000:3000 xp10000:10000 xp20000:20000', P => P.xp || 0);
pg('xpday50:50 xpday100:100', P => maxOf(P.days));
pg('min30:30', P => maxOf(P.mins));
pg('hours10:10', P => Math.floor(sumOf(P.mins) / 60));
pg('w50:50 w100:100 w300:300 w500:500 w1000:1000 w2000:2000 w3000:3000', P => A.knownCount(P));
pg('k10:10 kid:30 k100:100 k200:200 k300:300 k500:500', kidKnown);
pg('spec50:50', P => preKnown(P, 'v:4.'));
pg('c1w:100', P => preKnown(P, 'v:5.'));
pg('rv100:100 rv1000:1000', srsN);
pg('pf1:1 pf3:3 pf7:7 pf30:30', P => Object.keys(P.pf || {}).length);
pg('q30:30 q100:100', P => P.qtot || 0);
pg('daily7:7', P => doneN(P, 'daily:'));
pg('event1:1 event4:4', P => Object.keys(P.evb || {}).length);
pg('explore:10 explore40:15', P => Object.keys(P.seenX || {}).length);
pg('fix20:20', P => cn(P, 'fixed'));
pg('game:10 game50:50', P => cn(P, 'game'));
pg('talk:20 talk50:50', P => cn(P, 'speak'));
pg('ai1:1 ai5:5 ai20:20 kai1:1 kai5:5', P => cn(P, 'aitalk'));
pg('kai12:12', P => aiTopicsN(P, 'kid'));
pg('aiwork:5', P => aiTopicsN(P, 'work'));
pg('ai10t:10', aiAdultN);
pg('kplay10:10 kplay50:50', P => cn(P, 'kplay'));
pg('count5:5', P => cn(P, 'kcount'));
pg('abc5:5', P => cn(P, 'kbubble'));
pg('simon5:5', P => cn(P, 'ksimon'));
pg('puz10:10 puz30:30', P => cn(P, 'kpuzzle'));
pg('rec5:5 rec20:20', P => cn(P, 'krec'));
pg('bed7:7 bed30:30', P => cn(P, 'kbed'));
pg('feed30:30', P => cn(P, 'kpetfeed'));
pg('song1:1 songs:6 song20:20', P => cn(P, 'ksong'));
pg('stk8:8 stk16:16', () => stickersN());
pg('trace10:10 trace62:62', P => Object.keys(P.trace || {}).length);
pg('trace26:26', upTraced);
pg('pet1:30 pet2:120 pet3:300 pet4:700', petLove);
pg('sgk1:1 sgk10:10', P => doneN(P, 'sgk:'));
pg('cam1:1 cam3:3', P => doneN(P, 'cam:'));
pg('story1:1 books:4', P => doneN(P, 'kst:'));
pg('color1:1 paint:3', P => doneN(P, 'kcolor:'));
pg('fw12:12 fw100:100', fwN);
pg('fw24:24', P => Object.values(P.fw || {}).reduce((m, a) => Math.max(m, (a || []).length), 0));
pg('dlg:10 dlg30:30', P => doneN(P, 'dlg'));
pg('role10:10', P => cn(P, 'roleplay'));
pg('gram10:10', P => doneN(P, 'gram:'));
pg('moet10:10', P => doneN(P, 'moet:'));
pg('lis10:10', P => doneN(P, 'lis:'));
pg('read:1', P => doneN(P, 'ir'));
pg('ir5:5', P => doneN(P, 'ir:'));
pg('il3:3', P => doneN(P, 'il:'));
pg('sp20:20', P => doneN(P, 's26:p1.'));
pg('write10:10', wordsW);
pg('pair20:20', P => cn(P, 'phonpair'));
pg('phon10:10 phon44:44', P => Object.keys(P.phon || {}).length);
/* 4.1.0-beta.3: thanh tiến độ cho thành tựu mới */
pg('s21:21 s200:200', P => (P.streak || {}).best || 0);
pg('d50:50 d150:150 d300:300', P => dayKeys(P).length);
pg('min20:20 min60:60', P => maxOf(P.mins));
pg('hours3:3 hours30:30 hours100:100', P => Math.floor(sumOf(P.mins) / 60));
pg('weekend4:4', weekendN);
pg('xp5000:5000', P => P.xp || 0);
pg('xpday200:200', P => maxOf(P.days));
pg('xpw500:500 xpw1500:1500', weekMaxXP);
pg('w4000:4000 w5000:5000', P => A.knownCount(P));
[['cA1', 1, 300], ['cA2', 2, 300], ['cB1', 3, 300], ['cB2', 4, 300], ['cC1', 5, 200]].forEach(([id, lv, n]) => pg(id + ':' + n, P => cefrN(P, lv)));
pg('vq10:10 vq50:50 vq100:100', P => doneN(P, 'vq:'));
pg('rv300:300 rv3000:3000', srsN);
pg('fix100:100', P => cn(P, 'fixed'));
pg('spec200:200', P => preKnown(P, 'v:4.'));
pg('phr50:50', P => preKnown(P, 'p:'));
pg('colo100:100', P => preKnown(P, 'c:'));
pg('perf10:10 perf50:50', perfN);
pg('gram25:25 gramall:42', P => doneN(P, 'gram:'));
pg('lisall:20', P => doneN(P, 'lis:'));
pg('read10:10', P => doneN(P, 'read:'));
pg('cloze10:10', P => doneN(P, 'cloze:'));
pg('stress6:6', P => doneN(P, 'stress:'));
pg('exam10:10', P => doneN(P, 'exam:'));
pg('dlgall:81', P => doneN(P, 'dlg'));
pg('role50:50', P => cn(P, 'roleplay'));
pg('talk200:200', P => cn(P, 'speak') + cn(P, 'krec'));
pg('talk500:500', P => cn(P, 'speak'));
pg('ai50:50 ai100:100 kai20:20 kai50:50', P => cn(P, 'aitalk'));
pg('ailife:10', P => aiTopicsN(P, 'life'));
pg('aiexam:5', P => aiTopicsN(P, 'exam'));
pg('aiall:30', aiAdultN);
pg('pair100:100', P => cn(P, 'phonpair'));
pg('spall:46', P => doneN(P, 's26:p1.'));
pg('p2g10:10', P => doneN(P, 's26:g'));
pg('spk10:10', P => doneN(P, 'spk:'));
pg('cq10:10', P => doneN(P, 'cq:'));
pg('write20:20', wordsW);
pg('aiw10:10', aiwN);
pg('q300:300', P => P.qtot || 0);
pg('pf14:14 pf100:100', P => Object.keys(P.pf || {}).length);
pg('daily30:30 daily100:100', P => doneN(P, 'daily:'));
pg('game200:200', P => cn(P, 'game') + cn(P, 'kplay'));
pg('event10:10', P => Object.keys(P.evb || {}).length);
pg('wk1:1 wk10:10 wk30:30', wqN);
pg('mo1:1 mo6:6 mo12:12', mqN);
pg('exp1k:1000 exp5k:5000 exp20k:20000', expT);
pg('lim3:3 lim10:10', limN);
/* 4.2.1-beta.3: độ hiếm, thanh tiến độ và nhóm của 110 thành tựu mới */
const CATI = { adult: { s: 0, x: 1, v: 2, l: 3, t: 4, i: 5, q: 6 }, kid: { s: 0, x: 0, l: 2, t: 4, q: 1 } };
const kidCat = (id, g) => /^(wk|mo|exp|lim|lb)\d/.test(id) ? 6 : /^game/.test(id) ? 3 : g !== 'k' ? CATI.kid[g] : /^(k\d|sgk)/.test(id) ? 2 : /^(story|song|rec|kai)/.test(id) ? 4 : /^feed/.test(id) ? 5 : 3;
NEW5.forEach(([id, , , f, t, r, st, g]) => {
  TIERS[id] = r; PROG[id] = [f, t];
  if (st.includes('a')) { const i = /^(wk|mo|exp|lim|lb)\d/.test(id) ? 7 : CATI.adult[g]; CAT.adult[i][2].push(id); }
  if (st.includes('k')) CAT.kid[kidCat(id, g)][2].push(id);
});
pg('fw50:50', fwN);
pg('k50:50', kidKnown);
pg('sgk25:25 sgk50:50', P => doneN(P, 'sgk:'));
pg('cam2:2', P => doneN(P, 'cam:'));
pg('kplay100:100 kplay300:300', P => cn(P, 'kplay'));
pg('count20:20', P => cn(P, 'kcount'));
pg('abc20:20', P => cn(P, 'kbubble'));
pg('simon20:20', P => cn(P, 'ksimon'));
pg('puz100:100', P => cn(P, 'kpuzzle'));
pg('story10:10', P => cn(P, 'kstory'));
pg('song50:50', P => cn(P, 'ksong'));
pg('rec50:50', P => cn(P, 'krec'));
pg('tracelow:26', lowTraced);
pg('feed100:100', P => cn(P, 'kpetfeed'));
pg('bed100:100', P => cn(P, 'kbed'));
/* [đã có, cần] hoặc null nếu thành tựu chỉ có/không (vd. đạt band 7.0) */
A.achProg = (id, P = A.P()) => { const g = PROG[id]; if (!g) return null; let v = 0; try { v = Math.max(0, +g[0](P) || 0); } catch (e) { } return [Math.min(v, g[1]), g[1]]; };
/* ---------- 4.2.1-beta.12: thành tựu thành CHUỖI 5 BẬC (người dùng chọn phương án A) ----------
   Mỗi loại thành tựu có nhiều mốc → đúng một chuỗi đủ 5 bậc Thường · Hiếm · Sử thi · Truyền kỳ · Thần thoại, tên "<tên chuỗi> <bậc>"
   (vd. Chuỗi lửa Thường → Chuỗi lửa Thần thoại). Bậc cao có thì bậc thấp cũng có và ngược lại; không còn bậc ngược (d200 > d250…).
   Thành tựu lẻ (một mốc) giữ nguyên. Bộ trẻ em có mốc riêng (dễ hơn), cùng tên chuỗi.
   Mốc cũ bị gộp vẫn nằm trong P.badges (không xoá); hạng đã có được giữ làm bậc sàn (cờ P.flags.rk8), không ai bị tụt hạng.
   [khoá, biểu tượng, tên chuỗi, mô tả (n = mốc), cách tính, trang để làm, mốc người lớn 'id:mốc' ×5, mốc trẻ em] */
const campN = P => Object.keys(P.done || {}).filter(k => k.startsWith('cam:') && P.done[k] && P.done[k].total > 0 && P.done[k].best >= P.done[k].total).length;
const tr3 = P => Object.values(P.trace || {}).filter(v => +v >= 3).length;
const ieN = P => doneN(P, 'ir:') + doneN(P, 'il:');
const CH5 = [
  ['streak', '🔥', 'Chuỗi lửa', 'Học {n} ngày liên tiếp', P => (P.streak || {}).best || 0, 'home', 's3:3 s7:7 s30:30 s100:100 s365:365', 's3:3 s7:7 s14:14 s30:30 s100:100'],
  ['days', '📅', 'Siêng năng', 'Có {n} ngày học (không cần liên tiếp)', dN, 'home', 'd10:10 d30:30 d100:100 d200:200 d500:500', 'd10:10 d30:30 d50:50 d100:100 d200:200'],
  ['hours', '⏳', 'Giờ học thật', 'Tổng thời gian học thật đạt {n} giờ', P => Math.floor(sumOf(P.mins) / 60), 'hoc', 'hours1:1 hours10:10 hours50:50 hours200:200 hours500:500', 'hours1:1 hours5:5 hours10:10 hours30:30 hours50:50'],
  ['min', '🎯', 'Tập trung', 'Học thật {n} phút trong một ngày', P => maxOf(P.mins), 'hoc', 'min30:30 min45:45 min60:60 min90:90 min120:120', 'min20:20 min30:30 min45:45 min60:60 min90:90'],
  ['weekend', '🌤', 'Cuối tuần', 'Học cả thứ Bảy và Chủ nhật ở {n} tuần khác nhau', weekendN, 'home', 'weekend:1 weekend4:4 weekend10:10 weekend26:26 weekend52:52', 'weekend:1 weekend4:4 weekend10:10 weekend26:26 weekend52:52'],
  ['xp', '⭐', 'Điểm XP', 'Tích luỹ {n} XP', P => P.xp || 0, 'hoc', 'xp300:300 xp1000:1000 xp5000:5000 xp20000:20000 xp50000:50000', 'xp100:100 xp1000:1000 xp3000:3000 xp5000:5000 xp10000:10000'],
  ['exp', '✨', 'Kinh nghiệm', 'Đạt {n} EXP', expT, 'nhiemvu', 'exp300:300 exp1k:1000 exp2500:2500 exp10k:10000 exp32k:32000', 'exp300:300 exp1k:1000 exp2500:2500 exp5k:5000 exp10k:10000'],
  ['xpday', '⚡', 'Ngày bùng nổ', 'Đạt {n} XP trong một ngày', P => maxOf(P.days), 'hoc', 'xpday30:30 xpday50:50 xpday100:100 xpday200:200 xpday400:400', 'xpday30:30 xpday50:50 xpday100:100 xpday200:200 xpday400:400'],
  ['xpw', '🚀', 'Tuần bùng nổ', 'Đạt {n} XP trong một tuần (thứ Hai đến Chủ nhật)', weekMaxXP, 'nhiemvu', 'xpw200:200 xpw500:500 xpw1000:1000 xpw1500:1500 xpw3000:3000', 'xpw100:100 xpw200:200 xpw500:500 xpw1000:1000 xpw1500:1500'],
  ['words', '📘', 'Kho từ', 'Thuộc {n} từ / thẻ', P => A.knownCount(P), 'newwords', 'w100:100 w500:500 w1000:1000 w3000:3000 w5000:5000', ''],
  ['cards', '🃏', 'Thẻ hình', 'Bé biết {n} thẻ hình', kidKnown, 'kids', '', 'k10:10 k50:50 k100:100 k300:300 k500:500'],
  ['cefr', '🪜', 'Thang CEFR', '', null, 'newwords', 'cA1:300 cA2:300 cB1:300 cB2:300 cC1:200', ''],
  ['vq', '🗂', 'Chủ đề từ vựng', 'Làm xong bài kiểm tra của {n} chủ đề từ vựng', P => doneN(P, 'vq:'), 'vocab', 'vq5:5 vq10:10 vq25:25 vq50:50 vq100:100', ''],
  ['spec', '💼', 'Từ chuyên ngành', 'Thuộc {n} từ chuyên ngành', P => preKnown(P, 'v:4.'), 'vocab', 'spec20:20 spec50:50 spec100:100 spec200:200 spec500:500', ''],
  ['colo', '🔗', 'Collocation', 'Thuộc {n} collocation (cụm từ hay đi cùng nhau)', P => preKnown(P, 'c:'), 'colo', 'colo20:20 colo50:50 colo100:100 colo300:300 colo500:500', ''],
  ['phr', '💬', 'Câu hay dùng', 'Thuộc {n} câu hay dùng', P => preKnown(P, 'p:'), 'phr', 'phr10:10 phr20:20 phr50:50 phr75:75 phr100:100', ''],
  ['rv', '🔁', 'Ôn tập', 'Ôn {n} thẻ đến hạn', srsN, 'review', 'rv100:100 rv300:300 rv1000:1000 rv2000:2000 rv3000:3000', 'rv50:50 rv100:100 rv300:300 rv500:500 rv1000:1000'],
  ['fix', '🩹', 'Sửa sai', 'Luyện lại và gỡ {n} lượt từ hay sai', P => cn(P, 'fixed'), 'missdrill', 'fix10:10 fix20:20 fix50:50 fix100:100 fix500:500', 'fix10:10 fix20:20 fix50:50 fix100:100 fix500:500'],
  ['fw', '🎁', 'Từ ngày lễ', 'Thuộc {n} từ vựng dịp lễ', fwN, 'lehoi', 'fw12:12 fw25:25 fw50:50 fw100:100 fw200:200', 'fw12:12 fw25:25 fw50:50 fw100:100 fw200:200'],
  ['lessons', '📚', 'Bài học', 'Hoàn thành {n} bài', P => Object.keys(P.done || {}).length, 'hoc', 'l10:10 l50:50 l100:100 l250:250 l500:500', 'l10:10 l50:50 l100:100 l150:150 l250:250'],
  ['perf', '💯', 'Điểm tuyệt đối', 'Làm đúng 100% ở {n} bài (mỗi bài từ 5 câu)', perfN, 'hoc', 'perfect:1 perf10:10 perf25:25 perf50:50 perf100:100', 'perfect:1 perf3:3 perf10:10 perf25:25 perf50:50'],
  ['gram', '🧩', 'Ngữ pháp', 'Làm xong {n} bài ngữ pháp', P => doneN(P, 'gram:'), 'gram', 'gram1:1 gram5:5 gram10:10 gram25:25 gramall:42', ''],
  ['read', '📖', 'Đọc hiểu', 'Làm xong {n} bài đọc hiểu', P => doneN(P, 'read:'), 'read', 'read1:1 read3:3 read5:5 read10:10 readall:16', ''],
  ['cloze', '✏️', 'Điền từ', 'Làm xong {n} bài điền từ', P => doneN(P, 'cloze:'), 'cloze', 'cloze1:1 cloze3:3 cloze5:5 cloze10:10 clozeall:16', ''],
  ['lis', '🎧', 'Nghe hiểu', 'Làm xong {n} bài nghe hiểu', P => doneN(P, 'lis:'), 'lis', 'lis1:1 lis3:3 lis5:5 lis10:10 lisall:20', ''],
  ['dlg', '🎭', 'Hội thoại', 'Nghe hoặc đóng vai {n} hội thoại', P => doneN(P, 'dlg'), 'dlg', 'dlg3:3 dlg10:10 dlg30:30 dlg50:50 dlgall:81', ''],
  ['role', '🎬', 'Nhập vai', 'Đóng vai trong hội thoại {n} lần', P => cn(P, 'roleplay'), 'dlg', 'role3:3 role10:10 role25:25 role50:50 role100:100', ''],
  ['talk', '🎤', 'Luyện nói', 'Luyện nói {n} lần', P => cn(P, 'speak') + cn(P, 'krec'), 'aitalk', 'talk10:10 talk50:50 talk200:200 talk500:500 talk1000:1000', 'talk10:10 talk:20 talk50:50 talk100:100 talk200:200'],
  ['ai', '🤖', 'Bạn của AI', 'Hoàn thành {n} buổi luyện nói với AI', P => cn(P, 'aitalk'), 'aitalk', 'ai1:1 ai5:5 ai20:20 ai50:50 ai100:100', ''],
  ['ait', '🗺', 'Tình huống AI', 'Luyện nói với AI ở {n} tình huống khác nhau', aiAdultN, 'aitalk', 'ait3:3 ait5:5 ai10t:10 ait20:20 aiall:30', ''],
  ['phon', '🔤', 'Phát âm', 'Luyện {n} âm trong Bảng phát âm', P => Object.keys(P.phon || {}).length, 'phatam', 'phon5:5 phon10:10 phon20:20 phon30:30 phon44:44', ''],
  ['pair', '👂', 'Cặp âm', 'Luyện {n} lượt cặp âm dễ nhầm', P => cn(P, 'phonpair'), 'phatam', 'pair10:10 pair20:20 pair50:50 pair100:100 pair200:200', ''],
  ['band', '🎯', 'Band IELTS', 'Đạt band {n} trở lên ở Reading hoặc Listening', bandMax, 'ir', 'band55:5.5 band6:6 band65:6.5 band7:7 band8:8', ''],
  ['ie', '📝', 'Đề IELTS', 'Làm xong {n} bộ đề IELTS Reading hoặc Listening', ieN, 'ir', 'ie1:1 ie2:2 ie4:4 ie6:6 ie8:8', ''],
  ['sp', '🗣', 'Speaking Part 1', 'Luyện {n} chủ đề Speaking 2026 Part 1', P => doneN(P, 's26:p1.'), 'sp26', 'sp5:5 sp10:10 sp20:20 sp30:30 spall:46', ''],
  ['spk', '🎙', 'Chủ đề Speaking', 'Luyện xong {n} chủ đề IELTS Speaking', P => doneN(P, 'spk:'), 'spk', 'spk1:1 spk5:5 spk10:10 spk15:15 spkall:22', ''],
  ['write', '✍️', 'Ngòi bút', 'Viết {n} bài từ 100 chữ', wordsW, 'w2', 'write1:1 writer:3 write10:10 write20:20 write50:50', ''],
  ['aiw', '🧑‍⚖️', 'Giám khảo AI', 'Nộp {n} bài Writing cho AI chấm', aiwN, 'w2', 'aiw:1 aiw3:3 aiw5:5 aiw10:10 aiw25:25', ''],
  ['q', '🎯', 'Thợ săn nhiệm vụ', 'Hoàn thành {n} nhiệm vụ ngày', P => P.qtot || 0, 'nhiemvu', 'q10:10 q30:30 q100:100 q300:300 q600:600', 'q10:10 q30:30 q100:100 q300:300 q600:600'],
  ['pf', '🌟', 'Ngày hoàn hảo', 'Có {n} ngày xong cả 3 nhiệm vụ', pfN, 'nhiemvu', 'pf1:1 pf7:7 pf30:30 pf100:100 pf200:200', 'pf1:1 pf3:3 pf7:7 pf14:14 pf30:30'],
  ['daily', '⚡', 'Thử thách', 'Hoàn thành Thử thách hôm nay {n} lần', P => doneN(P, 'daily:'), 'daily', 'daily3:3 daily7:7 daily30:30 daily60:60 daily100:100', 'daily3:3 daily7:7 daily30:30 daily60:60 daily100:100'],
  ['game', '🎮', 'Trò chơi', 'Chơi {n} lượt trò chơi', gameN, 'games', 'game:10 game50:50 game100:100 game200:200 game500:500', 'game:10 game50:50 game100:100 game200:200 game500:500'],
  ['event', '🎊', 'Lễ hội', 'Nhận {n} huy hiệu sự kiện', evN, 'event', 'event1:1 event2:2 event4:4 event10:10 event19:19', 'event1:1 event2:2 event4:4 event7:7 event10:10'],
  ['explore', '🧭', 'Khám phá', 'Học (có điểm XP) ở {n} mục khác nhau trong app', P => Object.keys(P.seenX || {}).length, 'hoc', 'explore5:5 explore:10 explore40:15 explore20:20 explore25:25', ''],
  ['wk', '📆', 'Tuần trọn vẹn', 'Xong đủ nhiệm vụ tuần {n} lần', wqN, 'nhiemvu', 'wk1:1 wk3:3 wk10:10 wk30:30 wk52:52', 'wk1:1 wk3:3 wk10:10 wk30:30 wk52:52'],
  ['mo', '🌙', 'Tháng trọn vẹn', 'Xong đủ nhiệm vụ tháng {n} lần', mqN, 'nhiemvu', 'mo1:1 mo3:3 mo6:6 mo12:12 mo24:24', 'mo1:1 mo3:3 mo6:6 mo12:12 mo24:24'],
  ['lim', '🖼', 'Sưu tầm khung', 'Có {n} khung bản giới hạn bất kỳ', limN, 'taikhoan', 'lim1:1 lim3:3 lim5:5 lim10:10 lim20:20', 'lim1:1 lim3:3 lim5:5 lim10:10 lim20:20'],
  /* chỉ bộ trẻ em */
  ['sgk', '🏫', 'Sách giáo khoa', 'Học xong {n} bài SGK tiểu học', P => doneN(P, 'sgk:'), 'sgk', '', 'sgk1:1 sgk10:10 sgk25:25 sgk50:50 sgkall:112'],
  ['cam', '🏆', 'Cambridge', '', null, 'cam', '', 'cam1:1 cam2:2 cam3:3 camp2:2 camp3:3'],
  ['kplay', '🎪', 'Khu vui chơi', 'Chơi {n} lượt ở Khu vui chơi', P => cn(P, 'kplay'), 'kplay', '', 'kplay10:10 kplay50:50 kplay100:100 kplay300:300 kplay500:500'],
  ['count', '🔢', 'Đếm số', 'Chơi Đếm số {n} lần', P => cn(P, 'kcount'), 'kcount', '', 'count5:5 count10:10 count20:20 count50:50 count100:100'],
  ['abc', '🫧', 'Bong bóng chữ', 'Chơi Bong bóng chữ cái {n} lần', P => cn(P, 'kbubble'), 'kbubble', '', 'abc5:5 abc10:10 abc20:20 abc50:50 abc100:100'],
  ['simon', '🙋', 'Bé nghe lệnh', 'Chơi Bé nghe lệnh {n} lần', P => cn(P, 'ksimon'), 'ksimon', '', 'simon5:5 simon10:10 simon20:20 simon50:50 simon100:100'],
  ['puz', '🔍', 'Thám tử nhí', 'Chơi Câu đố hình {n} lượt', P => cn(P, 'kpuzzle'), 'kpuzzle', '', 'puz3:3 puz10:10 puz30:30 puz100:100 puz300:300'],
  ['stk', '🧸', 'Sưu tầm sticker', 'Sưu tầm {n} sticker', () => stickersN(), 'ksticker', '', 'stk2:2 stk4:4 stk8:8 stk12:12 stk16:16'],
  ['color', '🎨', 'Tô màu', 'Tô xong tranh theo nhiệm vụ {n} lần', P => Math.max(cn(P, 'kcolor'), doneN(P, 'kcolor:')), 'kcolor', '', 'color1:1 color5:5 color10:10 color20:20 color50:50'],
  ['story', '📖', 'Truyện tranh', 'Đọc xong truyện tranh {n} lần', P => Math.max(cn(P, 'kstory'), doneN(P, 'kst:')), 'kstory', '', 'story1:1 story3:3 story10:10 story30:30 story50:50'],
  ['song', '🎵', 'Bài hát', 'Hát cùng app {n} lần', P => cn(P, 'ksong'), 'ksong', '', 'song1:1 song5:5 song20:20 song50:50 song100:100'],
  ['rec', '🎙', 'Giọng nói', 'Ghi âm nói theo {n} lần', P => cn(P, 'krec'), 'krec', '', 'rec5:5 rec20:20 rec50:50 rec100:100 rec200:200'],
  ['kai', '💬', 'Bạn AI', 'Trò chuyện xong {n} buổi với bạn AI', P => cn(P, 'aitalk'), 'aitalk', '', 'kai1:1 kai5:5 kai20:20 kai50:50 kai100:100'],
  ['trace', '✏️', 'Tập viết', '', null, 'ktrace', '', 'trace10:10 trace26:26 tracelow:26 trace62:62 trace3s:62'],
  ['pet', '🐾', 'Thú cưng', '', null, 'kpet', '', 'pet1:30 pet2:120 pet3:300 pet5:500 pet4:700'],
  ['feed', '🥕', 'Chăm thú cưng', 'Cho thú cưng ăn {n} lần', P => cn(P, 'kpetfeed'), 'kpet', '', 'feed10:10 feed30:30 feed100:100 feed200:200 feed300:300'],
  ['bed', '🌙', 'Giờ đi ngủ', 'Dùng Giờ đi ngủ {n} lần', P => cn(P, 'kbed'), 'kbed', '', 'bed3:3 bed7:7 bed30:30 bed60:60 bed100:100']
];
/* mốc có cách tính / mô tả / nhãn riêng: [cách tính, mô tả, nhãn ngắn trên huy chương] */
const STEPX = {
  cA1: [P => cefrN(P, 1), 'Thuộc 300 từ cấp A1 (theo khung CEFR)', 'A1'], cA2: [P => cefrN(P, 2), 'Thuộc 300 từ cấp A2', 'A2'], cB1: [P => cefrN(P, 3), 'Thuộc 300 từ cấp B1', 'B1'],
  cB2: [P => cefrN(P, 4), 'Thuộc 300 từ cấp B2', 'B2'], cC1: [P => cefrN(P, 5), 'Thuộc 200 từ cấp C1–C2', 'C1'],
  cam1: [P => doneN(P, 'cam:'), 'Hoàn thành 1 cấp Cambridge', '1'], cam2: [P => doneN(P, 'cam:'), 'Hoàn thành 2 cấp Cambridge', '2'], cam3: [P => doneN(P, 'cam:'), 'Hoàn thành cả 3 cấp Cambridge', '3'],
  camp2: [campN, 'Đạt 100% bài kiểm tra 2 cấp Cambridge', '100%×2'], camp3: [campN, 'Đạt 100% bài kiểm tra cả 3 cấp Cambridge', '100%×3'],
  trace10: [P => Object.keys(P.trace || {}).length, 'Tô được 10 chữ / số', '10'], trace26: [upTraced, 'Tô đủ 26 chữ hoa A–Z', 'A–Z'], tracelow: [lowTraced, 'Tô đủ 26 chữ thường a–z', 'a–z'],
  trace62: [P => Object.keys(P.trace || {}).length, 'Tô đủ A–Z, a–z và 0–10', '62'], trace3s: [tr3, 'Tô đạt 3 sao cả 62 chữ và số', '62★'],
  pet1: [petLove, 'Cho thú cưng ăn đến khi trứng nở', '🥚'], pet2: [petLove, 'Nuôi thú cưng lên bậc Bạn nhỏ', '120❤'], pet3: [petLove, 'Nuôi thú cưng lên bậc Bạn lớn', '300❤'],
  pet5: [petLove, 'Nuôi thú cưng được 500 ❤️', '500❤'], pet4: [petLove, 'Nuôi thú cưng đến bậc Siêu sao', '700❤'],
  band55: [0, 'Đạt band 5.5 trở lên ở Reading hoặc Listening', '5.5'], band6: [0, 'Đạt band 6.0 trở lên ở Reading hoặc Listening', '6.0'], band65: [0, 'Đạt band 6.5 trở lên ở Reading hoặc Listening', '6.5'],
  band7: [0, 'Đạt band 7.0 trở lên ở Reading hoặc Listening', '7.0'], band8: [0, 'Đạt band 8.0 trở lên ở Reading hoặc Listening', '8.0'],
  weekend: [0, 'Học cả thứ Bảy và Chủ nhật của một tuần'], perfect: [0, 'Làm đúng 100% một bài từ 5 câu'], gramall: [0, 'Làm xong cả 42 bài ngữ pháp'],
  readall: [0, 'Làm xong cả 16 bài đọc hiểu'], clozeall: [0, 'Làm xong cả 16 bài điền từ'], lisall: [0, 'Làm xong cả 20 bài nghe hiểu'], dlgall: [0, 'Nghe hoặc đóng vai cả 81 hội thoại'],
  aiall: [0, 'Luyện nói với AI ở cả 30 tình huống của người lớn'], phon44: [0, 'Luyện đủ 44 âm IPA'], ie8: [0, 'Làm xong cả 8 bộ đề IELTS (5 Reading + 3 Listening)'],
  spall: [0, 'Luyện cả 46 chủ đề Speaking 2026 Part 1'], spkall: [0, 'Luyện xong cả 22 chủ đề IELTS Speaking'], sgkall: [0, 'Học xong cả 112 bài SGK tiểu học'], stk16: [0, 'Sưu tầm đủ 16 sticker'],
  aiw: [0, 'Nộp 1 bài Writing cho AI chấm'], color1: [0, 'Tô xong 1 bức tranh theo nhiệm vụ'], story1: [0, 'Đọc xong 1 truyện tranh']
};
/* thành tựu cũ được gộp vào một mốc của chuỗi (giữ ngày đạt): cũ → mới */
const CH_ALIAS = { dlg: 'dlg10', fw50a: 'fw50', read: 'ie1', ir1: 'ie1', il1: 'ie1', songs: 'song5', kid: 'k10', write5: 'writer', il3: 'ie2', ir5: 'ie4' };
/* nhóm hiển thị: [biểu tượng, tên nhóm, [chuỗi…], [thành tựu lẻ…]] */
const CAT5 = {
  adult: [['🔥', 'Bền bỉ', ['streak', 'days', 'hours', 'min', 'weekend'], ['first', 'owl', 'early']],
    ['⭐', 'Điểm kinh nghiệm', ['xp', 'exp', 'xpday', 'xpw'], []],
    ['📘', 'Từ vựng', ['words', 'cefr', 'vq', 'spec', 'colo', 'phr', 'rv', 'fix', 'fw'], ['c1w', 'cq10', 'cards50', 'fw24']],
    ['📚', 'Bài học & ngữ pháp', ['lessons', 'perf', 'gram', 'read', 'cloze', 'lis', 'dlg', 'role'], ['moet10', 'exam10', 'stress6', 'place']],
    ['🗣', 'Nói & phát âm', ['talk', 'ai', 'ait', 'phon', 'pair'], ['aiexam', 'ailifeall', 'aiworkall']],
    ['🎯', 'IELTS', ['band', 'ie', 'sp', 'spk', 'write', 'aiw'], ['p2g10']],
    ['🎮', 'Nhiệm vụ, trò chơi & sự kiện', ['q', 'pf', 'daily', 'game', 'event', 'explore'], ['freeze', 'zones']],
    ['🗓', 'Nhiệm vụ tuần, tháng & sưu tầm', ['wk', 'mo', 'lim'], ['lb3']]],
  kid: [['🔥', 'Chăm chỉ mỗi ngày', ['streak', 'days', 'hours', 'min', 'weekend'], ['first']],
    ['⭐', 'Điểm & EXP', ['xp', 'exp', 'xpday', 'xpw'], []],
    ['🎯', 'Nhiệm vụ & dịp lễ', ['q', 'pf', 'daily', 'event', 'fw'], ['freeze', 'fw24']],
    ['🃏', 'Thẻ hình & bài học', ['cards', 'sgk', 'cam', 'lessons', 'perf', 'rv', 'fix'], ['place']],
    ['🎪', 'Vui chơi', ['game', 'kplay', 'count', 'abc', 'simon', 'puz', 'stk', 'color'], ['paint', 'print5']],
    ['📖', 'Truyện, bài hát & nói', ['story', 'song', 'talk', 'rec', 'kai'], ['books', 'kai12']],
    ['✏️', 'Tập viết, thú cưng & giờ ngủ', ['trace', 'pet', 'feed', 'bed'], []],
    ['🗓', 'Nhiệm vụ tuần, tháng & khác', ['wk', 'mo', 'lim'], ['explore', 'report']]]
};
const fmtN = v => (+v).toLocaleString('vi');
const CHGO = {}, CH5X = {}, CHOF = { adult: {}, kid: {} }, NMK = {}, CH_NEW = new Set();
const OLDCAT = { adult: new Set(CAT.adult.flatMap(c => c[2])), kid: new Set(CAT.kid.flatMap(c => c[2])) };
CH5.forEach(([key, ic, nm, dt, fn, go, sa, sk]) => {
  const c = CH5X[key] = { key, ic, nm, go, a: [], k: [] };
  [['a', 'adult', sa], ['k', 'kid', sk]].forEach(([m, mode, sp]) => {
    if (!sp) return;
    sp.split(' ').forEach((s, i) => {
      const [id, ns] = s.split(':'), n = +ns, t = i + 1, X = STEPX[id] || [], f = X[0] || fn;
      const d = X[1] || dt.replace('{n}', fmtN(n)), name = `${nm} ${ATIER[t][1]}`;
      c[m].push({ id, n, t, lab: X[2] || (n >= 10000 ? fmtN(n / 1000) + 'k' : fmtN(n)) });
      CHOF[mode][id] = key;
      let row = A.BADGES.find(x => x[0] === id);
      if (!row) { row = [id, name, d, null]; A.BADGES.push(row); CH_NEW.add(id); }
      if (m === 'a' || !sa.split(' ').some(z => z.split(':')[0] === id)) { row[1] = name; row[2] = d; }
      if (m === 'k') { NMK[id] = [name, d]; KID_TIER[id] = t; } else TIERS[id] = t;
      if (f) { row[3] = P => f(P) >= n; PROG[id] = [f, n]; }
      CHGO[id] = go;
    });
  });
});
/* bộ thành tựu mới: chuỗi + thành tựu lẻ theo nhóm */
['adult', 'kid'].forEach(mode => { CAT[mode] = CAT5[mode].map(([e, n, chs, one]) => [e, n, chs.flatMap(k => CH5X[k][mode === 'kid' ? 'k' : 'a'].map(s => s.id)).concat(one)]); });
NMK.explore = ['Nhà thám hiểm', 'Học (có điểm XP) ở 10 mục khác nhau trong app']; /* bé: thành tựu lẻ, giữ tên cũ */
setCache = null;
/* tên + mô tả ghép lúc chạy: giao diện English dịch từng phần trước khi ghép (bộ dịch không nhận mẫu "{}: {}") */
const TT = s => (A.lang && A.lang() === 'en' && A.tr) ? A.tr(s) : s;
A.achChains = CH5X; A.achChainOf = (id, kid) => CH5X[CHOF[kid ? 'kid' : 'adult'][id]] || null;
A.achCat5 = (P = A.P()) => CAT5[A.achMode(P)];
/* biểu tượng của thành tựu: theo chuỗi (🔥 Chuỗi lửa…), thành tựu lẻ theo nhóm */
A.achIcon = (id, kid) => { if (kid === undefined) kid = A.achMode() === 'kid'; const c = A.achChainOf(id, kid); if (c) return c.ic; const g = CAT[kid ? 'kid' : 'adult'].find(x => x[2].includes(id)); return g ? g[0] : '🏅'; };

/* ---------- 4.1.0: 12 hạng chung cho người lớn và trẻ em (bảng A.RANKS và huy hiệu ở v-rank.js) ----------
   Tân Binh → Sắt → Đồng → Bạc → Vàng → Bạch Kim → Lục Bảo → Kim Cương → Tinh Anh → Cao Thủ → Đại Cao Thủ → Huyền Thoại. Mỗi hạng 3 sao, vào hạng là 0 sao.
   4.1.0-beta.3 (bạn duyệt bảng 12 hạng × 3 sao): lên mỗi sao / mỗi hạng cần đủ CẢ HAI điều kiện:
     1) đủ số thành tựu (người lớn 150, trẻ em 122 thành tựu);
     2) đủ EXP: 1 EXP cho mỗi phút học thật (không tính treo app) + EXP thưởng từ nhiệm vụ (v-exp.js).
   Mốc sao: khoảng giữa hai hạng chia 4 phần (3 sao + lên hạng); Huyền Thoại: 3 sao chia đều tới đủ bộ thành tựu và EXP tối đa.
   Hồ sơ đã có từ trước giữ nguyên hạng cũ làm "hạng sàn" (P.rkFloor), không ai bị tụt hạng. */
const RK = () => A.RANKS;
const RKFX = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5];
/* 4.2.1-beta.3: bộ người lớn 161 → 250 thành tựu, trẻ em 129 → 160: mốc thành tựu của mỗi hạng nhân theo tỉ lệ (×1,55 / ×1,24).
   Bậc đã đạt theo mốc cũ giữ làm bậc sàn (cờ P.flags.rk7), không ai bị tụt hạng. */
const THR0 = { adult: [0, 4, 10, 17, 25, 34, 44, 56, 69, 83, 98, 115], kid: [0, 4, 9, 15, 22, 29, 37, 46, 56, 67, 79, 93] };
const THR11 = { adult: [0, 6, 16, 26, 39, 53, 68, 87, 107, 129, 152, 179], kid: [0, 5, 11, 19, 27, 36, 46, 57, 69, 83, 98, 115] };
/* 4.2.1-beta.12: chuỗi 5 bậc → bộ trẻ em 160 → 215 thành tựu: mốc của bé nhân ×1,34 (người lớn 250 → 248, giữ nguyên). Bậc đã có giữ làm sàn (cờ rk8). */
const THR = { adult: THR11.adult, kid: [0, 7, 15, 26, 36, 48, 62, 77, 93, 112, 132, 155] };
/* 4.2.1-beta.2: người dùng yêu cầu tăng EXP cần để lên sao (vì nhiệm vụ tuần / tháng cho nhiều EXP hơn): mọi mốc EXP nhân đôi.
   Bậc đã đạt theo mốc cũ được giữ làm bậc sàn (P.rkFloor5, chuyển một lần, cờ P.flags.rk6), không ai bị tụt sao. */
const EXPT0 = { adult: [0, 60, 200, 450, 800, 1300, 2000, 3000, 4300, 6000, 8000, 10500], kid: [0, 30, 100, 220, 400, 650, 1000, 1500, 2100, 2900, 3900, 5200] };
const EXPTOP0 = { adult: 16000, kid: 8000 };
const EXPT = { adult: EXPT0.adult.map(v => v * 2), kid: EXPT0.kid.map(v => v * 2) };
const EXPTOP = { adult: 32000, kid: 16000 };
/* 4.1.1-beta.2: hạng càng cao càng nhiều sao (người dùng yêu cầu): Tân Binh → Vàng 3 sao, Bạch Kim → Tinh Anh 4 sao, Cao Thủ → Huyền Thoại 5 sao.
   Mốc EXP / thành tựu để LÊN hạng giữ nguyên; các sao chia đều khoảng giữa hai hạng. Bậc = vị trí trong thang (60 bậc), IDX(hạng, sao). */
const SPR = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5];
const IDX = (lv, st = 0) => { let i = 0; for (let k = 1; k < lv; k++) i += SPR[k - 1] + 1; return i + st; };
const LVOF = s => { let lv = 1; while (lv < 12 && s >= IDX(lv + 1)) lv++; return lv; };
A.rankSPR = SPR; A.rankIdx = IDX;
/* bậc cũ (mỗi hạng 4 bậc: 0–3 sao) → bậc mới, giữ đúng hạng và số sao */
const fromOld4 = s => { s = Math.max(0, +s || 0); const lv = Math.min(12, Math.floor(s / 4) + 1); return IDX(lv, Math.min(SPR[lv - 1], s % 4)); };
/* Bản chính 4.1.0 và beta dùng chung tiến độ (đồng bộ theo tài khoản), nên KHÔNG đổi P.rkFloor / P.rkSeen (bậc kiểu cũ, bản chính còn dùng):
   thang mới lưu riêng ở P.rkFloor5 / P.rkSeen5, chép một lần từ bậc cũ. */
const rk5 = P => { if (!P || (P.rkFloor5 && P.rkSeen5)) return false; ['rkFloor', 'rkSeen'].forEach(f => { const o = P[f] || {}, t = P[f + '5'] = P[f + '5'] || {}; Object.keys(o).forEach(m => { if (o[m] != null && t[m] == null) t[m] = fromOld4(o[m]); }); }); return true; };
const niceE = v => v < 100 ? Math.round(v) : v < 1000 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
const ladC = {};
/* 60 bậc: { lv 1–12, st 0–ms, ms: số sao của hạng, n: số thành tựu cần, e: EXP cần } */
/* ver: 0 = mốc 4.2.1-beta.1 (EXP và thành tựu cũ), 1 = 4.2.1-beta.2 (EXP ×2, thành tựu cũ), không có = hiện tại */
const ladder = (mode, total, ver) => {
  const key = mode + ':' + total + ':' + (ver == null ? 'n' : ver); if (ladC[key]) return ladC[key];
  const T = (ver == null ? THR : ver === 2 ? THR11 : THR0)[mode], E = (ver === 0 ? EXPT0 : EXPT)[mode], TOPE = (ver === 0 ? EXPTOP0 : EXPTOP)[mode], L = [];
  for (let lv = 1; lv <= 12; lv++) {
    const t = T[lv - 1], e = E[lv - 1], top = lv === 12, ms = SPR[lv - 1], d = top ? ms : ms + 1;
    const zn = top ? Math.max(3, total - t) : T[lv] - t, ze = (top ? TOPE : E[lv]) - e;
    for (let st = 0; st <= ms; st++) L.push({ lv, st, ms, n: st ? t + Math.max(st, Math.ceil(st * zn / d)) : t, e: st ? niceE(e + st * ze / d) : e });
  }
  return (ladC[key] = L);
};
/* bậc đạt được theo mốc EXP cũ → bậc sàn (chạy một lần cho mỗi hồ sơ) */
const NEW4ID = new Set(NEW4.map(x => x[0]));
const floorAt = (P, ver, skip) => {
  const sets = A.achSets(), b = P.badges, exp = expOf(P).total; P.rkFloor5 = P.rkFloor5 || {};
  ['adult', 'kid'].forEach(m => { const set = sets[m].filter(x => !skip(x[0])), n = set.filter(x => b[x[0]]).length, L = ladder(m, set.length, ver);
    let s = 0; while (s + 1 < L.length && n >= L[s + 1].n && exp >= L[s + 1].e) s++;
    if (s > (P.rkFloor5[m] || 0)) P.rkFloor5[m] = s; });
};
/* 4.2.1-beta.12: bộ thành tựu trước khi gộp chuỗi (mốc cũ vẫn trong P.badges) → bậc sàn theo bộ cũ + mốc hạng cũ */
const oldSet = m => { const s = new Set(OLDCAT[m]); if (m === 'adult') A.BADGES.forEach(b => { if (!OLDCAT.adult.has(b[0]) && !OLDCAT.kid.has(b[0]) && !CH_NEW.has(b[0])) s.add(b[0]); }); return [...s]; };
const floor12 = P => {
  const b = P.badges, exp = expOf(P).total; P.rkFloor5 = P.rkFloor5 || {};
  ['adult', 'kid'].forEach(m => { const ids = oldSet(m), n = ids.filter(id => b[id]).length, L = ladder(m, ids.length, 2);
    let s = 0; while (s + 1 < L.length && n >= L[s + 1].n && exp >= L[s + 1].e) s++;
    if (s > (P.rkFloor5[m] || 0)) P.rkFloor5[m] = s; });
};
/* mốc mới của chuỗi mà hồ sơ đã đủ điều kiện: nhận lặng lẽ một lần (không bắn hàng chục thông báo), ngày đạt lấy theo mốc cũ đã gộp hoặc mốc cao hơn đã có */
const grant12 = P => {
  const b = P.badges, mode = A.achMode(P), kid = mode === 'kid', set = A.achSets()[mode], today = A.dayKey(), dOf = v => String(v || '');
  set.forEach(x => { const id = x[0]; if (b[id]) return; let ok = false; try { ok = x[3](P); } catch (e) { } if (!ok) return;
    const c = A.achChainOf(id, kid), st = c ? c[kid ? 'k' : 'a'] : [], me = st.find(z => z.id === id);
    const src = Object.keys(CH_ALIAS).filter(o => CH_ALIAS[o] === id).concat(me ? st.filter(z => z.t > me.t).map(z => z.id) : []).map(o => b[o]).filter(Boolean).map(dOf).sort();
    b[id] = src[0] && src[0] < today ? src[0] : today; });
  try { const R = A.rankOf(P); P.rkSeen5 = P.rkSeen5 || {}; P.rkSeen5[R.mode] = Math.max(P.rkSeen5[R.mode] || 0, R.step); } catch (e) { }
};
/* bậc theo mốc 4.2.1-beta.1 (cờ rk6) rồi theo mốc 4.2.1-beta.2 (cờ rk7) → bậc sàn */
const rk6 = P => {
  if (!P || !P.badges) return false; P.flags = P.flags || {}; let ch = false;
  if (!P.flags.rk6) { floorAt(P, 0, id => NEW4ID.has(id) || NEW5ID.has(id)); P.flags.rk6 = 1; ch = true; }
  if (!P.flags.rk7) { floorAt(P, 1, id => NEW5ID.has(id)); P.flags.rk7 = 1; ch = true; }
  if (!P.flags.rk8) {
    const md = A.achMode(P), n0 = oldSet(md).filter(id => P.badges[id]).length;
    floor12(P); grant12(P); P.flags.rk8 = 1; ch = true;
    const n1 = A.achSets()[md].filter(x => P.badges[x[0]]).length;
    if (n0 && n0 !== n1) P.flags.rk8n = `${n0}|${n1}|${A.dayKey()}`; /* chuỗi: dòng giải thích ở trang Thành tựu trong 14 ngày */
  }
  return ch;
};
A.rankLadder = (kid, total) => { const m = kid ? 'kid' : 'adult'; return ladder(m, total || A.achSets()[m].length); };
A.ranksFor = () => RK();
A.rankMat = (kid, lv) => (RK()[lv - 1] || RK()[0])[5];
const expOf = P => (A.expOf ? A.expOf(P) : { total: 0, time: 0, mis: 0 });
A.rankOf = (P = A.P()) => {
  if (P && (P.flags || {}).rk3 && !(P.rkFloor5 && P.rkSeen5)) rk5(P);
  const T = RK(), set = A.achSet(P), b = (P && P.badges) || {}, mode = A.achMode(P), kid = mode === 'kid';
  const n = set.filter(x => b[x[0]]).length, X = expOf(P), exp = X.total, L = ladder(mode, set.length);
  let s = 0; while (s + 1 < L.length && n >= L[s + 1].n && exp >= L[s + 1].e) s++;
  const earned = s, fl = Math.min(L.length - 1, ((P && P.rkFloor5) || {})[mode] || 0); if (fl > s) s = fl;
  const cur = L[s], lv = cur.lv, st = cur.st, t = T[lv - 1], nr = T[lv], next = L[s + 1] || null, up = nr ? L[IDX(lv + 1)] : null, ms = cur.ms;
  const needN = next ? Math.max(0, next.n - n) : 0, needE = next ? Math.max(0, next.e - exp) : 0;
  const bn = Math.min(n, cur.n), be = Math.min(exp, cur.e);
  const fN = next ? Math.max(0, Math.min(1, (n - bn) / Math.max(1, next.n - bn))) : 1, fE = next ? Math.max(0, Math.min(1, (exp - be) / Math.max(1, next.e - be))) : 1;
  return { n, total: set.length, kid, mode, lv, emo: t[1], tier: t[2], title: t[3], stage: t[4], mat: t[5], mname: t[2], fx: RKFX[lv - 1],
    step: s, earned, floor: fl, exp, X, cur, next, needN, needE, fN, fE, L,
    into: Math.round(100 * Math.min(fN, fE)), need: 100,
    left: up ? Math.max(0, up.n - n) : 0, eLeft: up ? Math.max(0, up.e - exp) : 0,
    max: T.length, top: !nr, nx: nr ? [up.n, nr[1], nr[2], nr[3], up.e] : null, st, ms,
    ts: Array.from({ length: ms }, (_, k) => L[IDX(lv, k + 1)].n), es: Array.from({ length: ms }, (_, k) => L[IDX(lv, k + 1)].e), sNext: st < ms ? needN : 0 };
};
/* như HanyuPro: chưa có sao thì không hiện sao trống; Huyền Thoại đủ 3 sao hiện ✦✦✦ */
const rkStars = R => !R.st ? '' : `<span class="rkst${R.top && R.st >= R.ms ? ' apex' : ''}" aria-label="${R.st} trên ${R.ms} sao">${R.top && R.st >= R.ms ? '✦'.repeat(R.ms) : '★'.repeat(R.st) + `<i>${'★'.repeat(R.ms - R.st)}</i>`}</span>`;
const starTxt = (st, ms = 3) => st ? '★'.repeat(st) + '☆'.repeat(Math.max(0, ms - st)) : '';
A.rankStars = rkStars; A.rankStarTxt = starTxt;
const fmtE = v => Math.round(v).toLocaleString('vi') + ' EXP';
A.fmtExp = fmtE;
A.rankChip = (R = A.rankOf(), cls = '') => `<span class="rchip rkm-${R.mat}${cls ? ' ' + cls : ''}" title="Hạng ${esc(R.tier)} · ${esc(R.title)} · ${R.n} thành tựu · ${fmtE(R.exp)}">${A.rankEmblem(R.lv, 20)}<b>${esc(R.tier)}</b>${rkStars(R)}</span>`;
/* chữ thuần (trang chủ, menu, ảnh Bảng khen): "🥈 Hạng Bạc ★★☆" */
A.rankText = (R = A.rankOf()) => `${R.emo} Hạng ${R.tier}${R.st ? ' ' + starTxt(R.st, R.ms) : ''}`;
/* điều còn thiếu để lên bậc kế tiếp: thành tựu và / hoặc EXP */
const lack = (R, nN, nE) => [nN ? `${nN} thành tựu` : '', nE ? fmtE(nE) : ''].filter(Boolean).join(' và ');
A.rankNext = R => {
  if (!R.next) return R.kid ? 'Bé đã là Huyền Thoại ✦✦✦✦✦, đỉnh cao nhất! 👑' : 'Bạn đã đạt Huyền Thoại ✦✦✦✦✦, đỉnh cao nhất 👑';
  const goal = R.next.st ? `${'★'.repeat(R.next.st)}${R.top ? ' Huyền Thoại' : ''}` : `hạng ${esc(R.nx[2])}`;
  const miss = lack(R, R.needN, R.needE);
  return miss ? `Còn ${miss} nữa lên ${goal}` : `Đã đủ điều kiện lên ${goal}`;
};
/* hai thanh tiến độ tới bậc kế tiếp: thành tựu và EXP (tính từ mốc hiện tại) */
A.rankBars = R => {
  /* chưa đủ: "a/z"; đã đủ: "a ✓" (xanh), di chuột xem mốc cần */
  const nx = R.next, row = (ic, lab, f, a, z, ok) => `<span class="rk2r${ok ? ' rk2ok' : ''}"><span class="rk2l">${ic} ${lab}</span><span class="apb"><i style="width:${Math.round(100 * f)}%"></i></span><b${z != null ? ` title="Cần ${z}"` : ''}>${a}${ok ? ' ✓' : z != null ? '/' + z : ''}</b></span>`;
  if (!nx) return `<div class="rk2b">${row('🏅', 'Thành tựu', 1, R.n.toLocaleString('vi'), null, 1)}${row('✨', 'EXP', 1, R.exp.toLocaleString('vi'), null, 1)}</div>`;
  return `<div class="rk2b">${row('🏅', 'Thành tựu', R.needN ? R.fN : 1, R.n.toLocaleString('vi'), nx.n.toLocaleString('vi'), !R.needN)}${row('✨', 'EXP', R.needE ? R.fE : 1, R.exp.toLocaleString('vi'), nx.e.toLocaleString('vi'), !R.needE)}</div>`;
};
/* giữ dạng cũ cho các chỗ đang gọi A.rank() */
A.rank = () => { const R = A.rankOf(), T = RK(), t = T[R.lv - 1], nx = T[R.lv] || t; return { k: R.lv - 1, n: R.n, lv: R.lv, r: [R.L[IDX(R.lv)].n, R.emo, 'Hạng ' + R.tier, R.title], next: [R.nx ? R.nx[0] : R.total, nx[1], 'Hạng ' + nx[2], nx[3]] }; };
/* hạng cũ (4.1.0-beta.1–2: chỉ tính thành tựu, mốc 0,4,8,12,17,22,28,34,41,49,58,68 trên 85 / 82 thành tựu) → hạng sàn */
const OLD_T = [0, 4, 8, 12, 17, 22, 28, 34, 41, 49, 58, 68], OLD_TOT = { adult: 85, kid: 82 };
const oldStep = (n, mode) => {
  const lv = Math.max(1, OLD_T.filter(t => n >= t).length), t = OLD_T[lv - 1], nx = OLD_T[lv];
  const ts = nx != null ? [1, 2, 3].map(k => t + Math.max(k, Math.ceil(k * (nx - t) / 4))) : [1, 2, 3].map(k => t + Math.max(k, Math.ceil(k * Math.max(3, OLD_TOT[mode] - t) / 3)));
  return (lv - 1) * 4 + ts.filter(x => n >= x).length;
};
const rkMigrate = P => {
  if (P && P.badges && (P.flags || {}).rk3 && !((P.flags || {}).rk6 && P.flags.rk7 && P.flags.rk8)) { rk5(P); return rk6(P); }
  if (!P || !P.badges || (P.flags || {}).rk3) return false;
  P.flags = P.flags || {}; const sets = A.achSets(), b = P.badges;
  P.rkFloor = P.rkFloor || {}; P.rkSeen = P.rkSeen || {};
  ['adult', 'kid'].forEach(m => { const n = sets[m].filter(x => b[x[0]] && !ADDED[m].has(x[0])).length, os = oldStep(n, m); if (os > (P.rkFloor[m] || 0)) P.rkFloor[m] = os; });
  if (A.expBackfill) A.expBackfill(P);
  P.flags.rk3 = 1; rk5(P); rk6(P);
  try { const R = A.rankOf(P); P.rkSeen5 = P.rkSeen5 || {}; P.rkSeen5[R.mode] = Math.max(P.rkSeen5[R.mode] || 0, R.step); } catch (e) { }
  return true;
};
A.rankMigrate = rkMigrate;
/* màn chúc mừng lên cấp: chất liệu mới, sao, khung ảnh được tặng (như HanyuPro) */
const conf = () => `<div class="rkcf" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--d:${((i * 0.29) % 2.6).toFixed(2)}s;--r:${(i * 47) % 360}deg;--c:${['#ffd43b', '#ff6b6b', '#51cf66', '#339af0', '#cc5de8', '#fff'][i % 6]}"></i>`).join('')}</div>`;
const rankUp = (R, got) => {
  let m = $('#rkUp');
  if (!m) { m = document.createElement('div'); m.id = 'rkUp'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Lên hạng'); document.body.appendChild(m); }
  const pr = A.prof(), fr = FRAMES.filter(f => f[0] !== 'none' && frLv(f, R.kid) === R.lv);
  m.className = `rkup rkm-${R.mat}`;
  m.innerHTML = `<div class="rkuc"><div class="rkray" aria-hidden="true"></div>${conf()}<div class="rkbigw">${A.rankEmblem(R.lv, 150, { fx: 2 })}</div>${rkStars(R)}
    <h2>${R.kid ? 'Bé lên hạng rồi!' : 'Lên hạng!'}</h2><p class="rkun">Hạng ${R.lv}/12 · ${esc(R.tier)}</p><p class="rktt">${esc(R.title)}</p>
    <p class="small">${got && got.length ? 'Vừa mở ' + got.slice(0, 3).map(x => esc(x[1])).join(', ') + (got.length > 3 ? '…' : '') : ''}</p>
    ${fr.length ? `<div class="rkfr">${fr.map(f => `<div>${A.avatar(Object.assign({}, pr, { av: Object.assign({}, av(pr), { f: f[0] }) }), 64, '', 1)}<small>🎁 Khung mới: <b>${esc(f[1])}</b></small><button type="button" class="btn sm" data-rkfr="${f[0]}">Đeo khung này</button></div>`).join('')}</div>` : ''}
    <button type="button" class="btn rkok" data-rkx="1">${R.kid ? 'Hoan hô!' : 'Tuyệt vời!'}</button></div>`;
  m.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('show')));
  const ok = m.querySelector('.rkok'), ae = document.activeElement;
  if (ok && !(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) setTimeout(() => ok.focus({ preventScroll: true }), 60);
};
const rankUpClose = () => { const m = $('#rkUp'); if (!m || m.hidden) return; m.classList.remove('show'); setTimeout(() => { m.hidden = true; m.innerHTML = ''; }, 260); };
A.rankUp = rankUp;
document.addEventListener('click', e => {
  const m = $('#rkUp'); if (!m || m.hidden) return;
  const f = e.target.closest('[data-rkfr]');
  if (f) { setAv({ f: f.dataset.rkfr }); A.toast('Đã đeo khung mới 🎉'); if (/^(taikhoan|badges)$/.test((A.current || {}).name || '')) { A._noScroll = true; A.render(); } }
  if (f || e.target.closest('[data-rkx]') || !e.target.closest('.rkuc')) setTimeout(rankUpClose, 0);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') rankUpClose(); });
/* chỉ xét bộ thành tựu của chế độ đang học; lên sao thì báo, lên cấp thì mở màn chúc mừng */
/* 4.1.0: chuyển đổi một lần cho mỗi hồ sơ — bỏ thành tựu mở do cài đặt hoặc chỉ mở xem trang, giữ thành tựu học thật */
const migrate = P => {
  if (!P || !P.badges || (P.flags || {}).ach2) return false;
  P.flags = P.flags || {}; const b = P.badges, days = Object.keys(P.days || {}).length;
  delete b.style; delete b.cloud;
  if ((P.seen || {}).kreport && days >= 3) P.flags.krep = 1;
  const chk = { zones: P => Object.values(P.cd || {}).some(c => c && c.xk && c.xg && c.xi), explore: P => Object.keys(P.seenX || {}).length >= 10,
    explore40: P => Object.keys(P.seenX || {}).length >= 15, report: P => !!P.flags.krep, place: P => (P.placeD || 0) >= 7 };
  Object.keys(chk).forEach(id => { if (b[id] && !chk[id](P)) delete b[id]; });
  P.flags.ach2 = 1; return true;
};
A.achMigrate = migrate;
const migrateAll = () => { try { const st = A.store(); let ch = false; Object.values(st.p || {}).forEach(P => { if (migrate(P)) ch = true; if (rkMigrate(P)) ch = true; }); if (ch) A.save(); } catch (e) { console.warn(e); } };
/* 4.1.0-beta.3: báo lên sao / lên hạng theo bậc đã báo gần nhất (P.rkSeen): lên vì có thành tựu mới hoặc vì vừa đủ EXP (học thêm, xong nhiệm vụ) */
const rankAnnounce = (P, got) => {
  let R; try { R = A.rankOf(P); } catch (e) { return false; }
  P.rkSeen5 = P.rkSeen5 || {}; const seen = P.rkSeen5[R.mode];
  if (seen == null) { P.rkSeen5[R.mode] = R.step; A.save(); return false; }
  if (R.step <= seen) return false;
  const up = R.lv > LVOF(seen), nm = (got || []).map(x => x[1]);
  P.rkSeen5[R.mode] = R.step; A.save();
  try { A.paintTop && A.paintTop(); } catch (e) { }
  if (up) { try { if (performance.now() < 3000) throw 0; rankUp(R, got || []); } catch (e) { A.toast(`🎉 Lên hạng ${R.emo} ${R.tier}!${nm.length ? ` (${nm.length} thành tựu mới)` : ''}`); } return true; }
  A.toast(`⭐ Lên ${'★'.repeat(R.st)} · hạng ${R.emo} ${R.tier}${nm.length ? ` (${nm.length === 1 ? nm[0] : nm.length + ' thành tựu mới'})` : ' · đã đủ EXP'}`);
  return true;
};
const oCB0 = () => { try { rareCheck(A.P()); } catch (e) { } };
A.rankCheck = () => { oCB0(); try { const P = A.P(); if (P && P.badges && (P.flags || {}).rk3) rankAnnounce(P, []); } catch (e) { } };
A.checkBadges = function () {
  const P = A.P(); if (!P || !P.badges) return;
  if (migrate(P) | rkMigrate(P)) A.save();
  try { rareCheck(P); } catch (e) { }
  const set = A.achSet(P), got = [];
  set.forEach(x => { if (!P.badges[x[0]]) { let ok = false; try { ok = x[3](P); } catch (e) { } if (ok) { P.badges[x[0]] = A.dayKey(); got.push(x); } } });
  if (got.length) { A.save(); try { A.paintTop && A.paintTop(); } catch (e) { } } /* cập nhật chip hạng trên thanh trên */
  if (rankAnnounce(P, got) || !got.length) return;
  const R = A.rankOf(P), nm = got.map(x => x[1]);
  /* đủ thành tựu mà chưa đủ EXP: nói rõ còn thiếu bao nhiêu EXP */
  const hint = R.next && !R.needN && R.needE ? ` · còn ${fmtE(R.needE)} nữa lên ${R.next.st ? '★'.repeat(R.next.st) : 'hạng ' + R.nx[2]}` : '';
  if (got.length === 1) { const t = ATIER[A.achTier(got[0][0], R.kid)]; return A.toast(`🏅 Thành tựu ${t[1]}: ${nm[0]}${hint}`); }
  A.toast(`🏅 ${nm.length} thành tựu mới: ${nm.slice(0, 3).join(', ')}${nm.length > 3 ? '…' : ''}${hint}`);
};

/* ---------- ảnh đại diện ---------- */
const EMO = ['🦊', '🐼', '🐯', '🐨', '🐸', '🐵', '🐶', '🐱', '🐰', '🦁', '🐻', '🐧', '🦄', '🐙', '🐳', '🦖', '🐝', '🦋', '🌻', '🌈', '⭐', '🚀', '⚽', '🎸', '🎨', '📚', '🍉', '🍩', '🤖', '👾', '🧑‍🎓', '👩‍🏫', '👨‍💻', '👩‍🔬', '🧑‍🚀', '🦸'];
const COL = ['#2563eb', '#0891b2', '#0d9488', '#16a34a', '#65a30d', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#9333ea', '#7c3aed', '#475569'];
/* khung theo cấp bậc: [key, tên, cấp cần ở chế độ trẻ em (10 cấp), cấp cần ở chế độ người lớn (12 cấp), độ hiếm 1–5, hình trang trí]; null = không có ở chế độ đó.
   4.0.0-beta.11: khung đi theo cấp của đúng chế độ. 4.0.0-beta.12 (như HanyuPro): mỗi cấp tặng một khung, 5 độ hiếm, càng hiếm càng nhiều hiệu ứng
   (Thường: viền tĩnh · Hiếm: viền chạy · Sử thi: + phát sáng · Huyền thoại: + lấp lánh · Thần thoại: + hạt bay vòng, ánh sáng lướt) */
const FRAMES = [['none', 'Không khung', 1, 1, 0], ['ring', 'Viền trắng', 1, 1, 1], ['double', 'Viền đôi', 2, 2, 1], ['dots', 'Chấm bi', 3, 3, 2],
  ['jade', 'Ngọc bích', null, 4, 2], ['rainbow', 'Cầu vồng', 4, 5, 2], ['candy', 'Kẹo ngọt', 5, null, 3, '🍭'], ['sapphire', 'Lam ngọc', null, 6, 3],
  ['gold', 'Vàng', 6, 7, 3], ['ocean', 'Sóng biển', 7, null, 3, '🐬'], ['ruby', 'Hồng ngọc', null, 8, 3], ['star', 'Ngôi sao', 8, 9, 4, '⭐'],
  ['unicorn', 'Kỳ lân', 9, null, 4, '🦄'], ['diamond', 'Kim cương', 11, 10, 4, '💎'], ['crown', 'Vương miện', 10, 11, 5, '👑'], ['legend', 'Huyền thoại', 12, 12, 5, '🌟']];
const frLv = (f, kid) => f[kid ? 2 : 3];
const FRT = ['', 'Thường', 'Hiếm', 'Sử thi', 'Truyền kỳ', 'Thần thoại']; /* 4.1.0: "Huyền thoại" → "Truyền kỳ" để không trùng hạng Huyền Thoại */
const frTag = (r, lim) => lim ? '<em class="frt tev">Giới hạn</em>' : r ? `<em class="frt t${r}">${FRT[r]}</em>` : '';
/* 4.0.0-beta.10: màu nền app (đổi --canvas thật, có bản tối riêng) — 20 lựa chọn: màu dịu, chuyển màu và hoạ tiết.
   [key, tên, nền sáng, nền tối, lớp ảnh (chuyển màu / hoạ tiết, dùng light-dark() cho từng màu)] */
const LD = (l, d) => `light-dark(${l},${d})`;
const BGS = [['', 'Mặc định', '#f5f7fc', '#0c0e13'],
  ['mint', 'Bạc hà', '#eefaf4', '#0b1411'], ['sky', 'Bầu trời', '#eef5fe', '#0b1019'], ['peach', 'Đào', '#fff4ee', '#150f0c'], ['lav', 'Oải hương', '#f4f1fe', '#100d18'],
  ['sand', 'Cát', '#faf6ec', '#13110b'], ['rose', 'Hồng phấn', '#fff1f5', '#150c10'], ['lime', 'Chanh', '#f5fbe9', '#0f130a'], ['teal', 'Biển', '#ebf8f8', '#081414'],
  ['fog', 'Sương', '#eef1f5', '#0e1116'], ['cream', 'Kem', '#fdfbf3', '#14120c'], ['coral', 'San hô', '#fff1ee', '#160d0c'], ['violet', 'Tím mộng', '#f6f0ff', '#110c19'], ['sage', 'Rêu', '#f1f5ef', '#0e120e'],
  ['dawn', 'Bình minh', '#fff7ef', '#120d0b', `linear-gradient(160deg,${LD('#fff1e2', '#1c1009')},${LD('#fdeef6', '#170b13')} 45%,${LD('#eef2ff', '#0c0f1d')})`],
  ['dusk', 'Hoàng hôn', '#f8f0ff', '#100b17', `linear-gradient(170deg,${LD('#f3e8ff', '#140c22')},${LD('#ffe4e6', '#1a0b10')} 55%,${LD('#fff7ed', '#170f08')})`],
  ['aurora', 'Cực quang', '#effcf6', '#08110f', `linear-gradient(150deg,${LD('#e7fbf3', '#06140f')},${LD('#e3f2fd', '#08101c')} 40%,${LD('#f1ecff', '#100b1c')} 75%,${LD('#fdeef6', '#170b13')})`],
  ['ocean', 'Đại dương', '#ecf6fd', '#07101a', `linear-gradient(180deg,${LD('#e6f6ff', '#071321')},${LD('#e9f0ff', '#0a0f22')} 60%,${LD('#eafbf7', '#06141a')})`],
  ['grid', 'Giấy kẻ ô', '#f8fafc', '#0d1015', `linear-gradient(${LD('#e5eaf2', '#1a1f28')} 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,${LD('#e5eaf2', '#1a1f28')} 1px,transparent 1px) 0 0/26px 26px`],
  ['dots', 'Chấm bi', '#f7f8fc', '#0d0f14', `radial-gradient(${LD('#d9def0', '#232838')} 1.4px,transparent 1.6px) 0 0/20px 20px`]];
/* màu bìa thẻ chào trang chủ: auto = mặc định (theo dịp lễ khi có) */
const COVERS = [['auto', 'Tự động', null],
  ['sunrise', 'Bình minh', ['#fff1e6', '#3b1d12'], ['#ffe4ec', '#3a1527'], ['#fef9c3', '#2f2a0e']],
  ['ocean', 'Đại dương', ['#e0f2fe', '#0c2a3f'], ['#e0e7ff', '#1e1b4b'], ['#ecfeff', '#083344']],
  ['forest', 'Rừng xanh', ['#ecfdf5', '#052e16'], ['#f0fdf4', '#14281d'], ['#fefce8', '#1a2e05']],
  ['lavender', 'Oải hương', ['#f5f3ff', '#2e1065'], ['#fae8ff', '#3b0a3f'], ['#ede9fe', '#1e1b4b']],
  ['peach', 'Đào', ['#fff7ed', '#431407'], ['#ffe4e6', '#3f0d1a'], ['#fff1f2', '#3a0d14']],
  ['mint', 'Bạc hà', ['#ecfeff', '#083344'], ['#f0fdfa', '#042f2e'], ['#ecfccb', '#1a2e05']],
  ['sky', 'Trời xanh', ['#eff6ff', '#172554'], ['#f0f9ff', '#0c4a6e'], ['#fdf4ff', '#3b0764']],
  ['candy', 'Kẹo ngọt', ['#fdf2f8', '#500724'], ['#eef2ff', '#1e1b4b'], ['#ecfeff', '#083344']],
  ['sand', 'Cát vàng', ['#fefce8', '#2c2306'], ['#fef3c7', '#3a2a07'], ['#ffedd5', '#3b1a06']],
  ['aurora', 'Cực quang', ['#ecfdf5', '#022c22'], ['#e0f2fe', '#0c4a6e'], ['#f5f3ff', '#2e1065'], ['#fdf2f8', '#500724']],
  ['sunset', 'Hoàng hôn', ['#fff7ed', '#431407'], ['#fee2e2', '#450a0a'], ['#ede9fe', '#2e1065']],
  ['rosegold', 'Vàng hồng', ['#fff1f2', '#4c0519'], ['#ffe4e6', '#3f0d1a'], ['#fef3c7', '#3a2a07']],
  ['night', 'Đêm sao', ['#e2e8f0', '#0f172a'], ['#e0e7ff', '#1e1b4b'], ['#f1f5f9', '#111827']],
  ['mono', 'Tối giản', ['#f8fafc', '#111827'], ['#f1f5f9', '#1f2937']],
  ['dots', 'Chấm bi', ['#eff6ff', '#172554'], ['#fdf2f8', '#3b0a3f'], '@dots'],
  ['stripes', 'Sọc chéo', ['#fff7ed', '#431407'], ['#fefce8', '#2c2306'], '@stripes']];
const coverCss = c => {
  if (!c || !c[2]) return '';
  const stops = c.slice(2).filter(x => Array.isArray(x)), pat = c.slice(2).find(x => typeof x === 'string');
  const g = `linear-gradient(135deg,${stops.map((x, i) => `${LD(x[0], x[1])} ${Math.round(i / Math.max(1, stops.length - 1) * 100)}%`).join(',')})`;
  const layer = pat === '@dots' ? `radial-gradient(${LD('rgba(37,99,235,.13)', 'rgba(255,255,255,.07)')} 1.5px,transparent 1.7px) 0 0/18px 18px,` : pat === '@stripes' ? `repeating-linear-gradient(135deg,${LD('rgba(234,88,12,.07)', 'rgba(255,255,255,.04)')} 0 10px,transparent 10px 22px),` : '';
  return layer + g;
};
/* khung thành tựu: [key, tên, id thành tựu, viền, hình trang trí]; độ hiếm theo bậc của thành tựu (4.0.0-beta.12) */
const FR_ACH = [['a-flame', 'Ngọn lửa', 's30', 'conic-gradient(#fde047,#f97316,#dc2626,#f97316,#fde047)', '🔥'],
  ['a-words', 'Kho từ vựng', 'w500', 'conic-gradient(#a7f3d0,#10b981,#065f46,#10b981,#a7f3d0)', '📚'],
  ['a-mic', 'Micro vàng', 'talk50', 'conic-gradient(#fef3c7,#f59e0b,#b45309,#f59e0b,#fef3c7)', '🎤'],
  ['a-ai', 'Bạn của AI', 'ai5', 'conic-gradient(#c7d2fe,#6366f1,#22d3ee,#6366f1,#c7d2fe)', '🤖'],
  ['a-ipa', 'Tai nghe tinh', 'phon44', 'conic-gradient(#fbcfe8,#ec4899,#8b5cf6,#ec4899,#fbcfe8)', '🗣️'],
  ['a-perfect', 'Kim cương', 'pf7', 'conic-gradient(#e0f2fe,#38bdf8,#ffffff,#818cf8,#e0f2fe)', '💎'],
  ['a-kid', 'Bé giỏi', 'k100', 'conic-gradient(#fecaca,#fde68a,#bbf7d0,#bfdbfe,#e9d5ff,#fecaca)', '🧸'],
  ['a-band', 'Band 6.5+', 'band65', 'conic-gradient(#fee2e2,#ef4444,#7f1d1d,#ef4444,#fee2e2)', '🎯'],
  /* 4.0.0-beta.11: người lớn */
  ['a-writer', 'Cây bút vàng', 'write10', 'conic-gradient(#fef9c3,#eab308,#854d0e,#eab308,#fef9c3)', '✍️'],
  ['a-work', 'Dân công sở', 'aiwork', 'conic-gradient(#ccfbf1,#14b8a6,#0f766e,#14b8a6,#ccfbf1)', '💼'],
  /* 4.0.0-beta.11: trẻ em */
  ['a-pet', 'Bạn thú cưng', 'pet4', 'conic-gradient(#fed7aa,#fb923c,#fde68a,#fb923c,#fed7aa)', '🐾'],
  ['a-story', 'Mọt sách nhí', 'books', 'conic-gradient(#ddd6fe,#8b5cf6,#f0abfc,#8b5cf6,#ddd6fe)', '📖'],
  ['a-song', 'Ca sĩ nhí', 'song20', 'conic-gradient(#fbcfe8,#ec4899,#fde68a,#ec4899,#fbcfe8)', '🎵'],
  ['a-cam', 'Ngôi sao Cambridge', 'cam3', 'conic-gradient(#bfdbfe,#2563eb,#fde047,#2563eb,#bfdbfe)', '🏆'],
  ['a-kai', 'Bạn AI của bé', 'kai5', 'conic-gradient(#a5f3fc,#06b6d4,#c4b5fd,#06b6d4,#a5f3fc)', '💬'],
  ['a-paint', 'Hoạ sĩ nhí', 'paint', 'conic-gradient(#fecaca,#f97316,#facc15,#22c55e,#3b82f6,#a855f7,#fecaca)', '🎨']];
/* khung bản giới hạn: chỉ nhận được khi học ≥ 20 XP trong một ngày đang diễn ra dịp lễ (theo lịch thật) */
const FR_LIM = [['l-tet', 'Tết', 'tet', 'conic-gradient(#fde68a,#dc2626,#f59e0b,#dc2626,#fde68a)', '🧧'],
  ['l-love', 'Valentine', 'love', 'conic-gradient(#fecdd3,#e11d48,#fb7185,#e11d48,#fecdd3)', '💕'],
  ['l-earth', 'Trái Đất', 'earth', 'conic-gradient(#bbf7d0,#16a34a,#0ea5e9,#16a34a,#bbf7d0)', '🌱'],
  ['l-kids', 'Thiếu nhi', 'kids', 'conic-gradient(#f87171,#fbbf24,#4ade80,#38bdf8,#a78bfa,#f87171)', '🎈'],
  ['l-moon', 'Trung thu', 'moon', 'conic-gradient(#fef3c7,#f59e0b,#7c3aed,#f59e0b,#fef3c7)', '🏮'],
  ['l-national', 'Quốc khánh', 'national', 'conic-gradient(#fde047,#dc2626,#fde047,#dc2626,#fde047)', '⭐'],
  ['l-halloween', 'Halloween', 'halloween', 'conic-gradient(#fdba74,#ea580c,#4c1d95,#ea580c,#fdba74)', '🎃'],
  ['l-teacher', 'Nhà giáo', 'teacher', 'conic-gradient(#bfdbfe,#2563eb,#f59e0b,#2563eb,#bfdbfe)', '💐'],
  ['l-xmas', 'Giáng sinh', 'xmas', 'conic-gradient(#bbf7d0,#15803d,#dc2626,#ffffff,#dc2626,#15803d,#bbf7d0)', '🎄'],
  ['l-newyear', 'Năm mới', 'newyear', 'conic-gradient(#e0e7ff,#4f46e5,#f59e0b,#4f46e5,#e0e7ff)', '🎆']];
/* 4.2.1-beta.2: khung bản giới hạn không phụ thuộc hạng.
   Khung tháng: chỉ nhận được khi xong đủ nhiệm vụ tháng ĐÚNG tháng đó (12 khung, mỗi tháng một khung) · [key, tên, 'mon', viền, hình, độ hiếm, tháng].
   Khung hiếm: chiến công khó, nhận cả khung lẫn huy hiệu giới hạn · [key, tên, id, viền, hình, độ hiếm, cách nhận]. Lưu P.frm[key] = năm, huy hiệu ở P.lb. */
const FR_MON = [['l-m01', 'Băng tuyết', 'mon', 'conic-gradient(#e0f2fe,#7dd3fc,#ffffff,#38bdf8,#e0f2fe)', '❄️', 4, 1],
  ['l-m02', 'Hoa đào', 'mon', 'conic-gradient(#fce7f3,#f472b6,#fff1f2,#db2777,#fce7f3)', '🌸', 4, 2],
  ['l-m03', 'Mầm xanh', 'mon', 'conic-gradient(#dcfce7,#4ade80,#fef9c3,#16a34a,#dcfce7)', '🌱', 4, 3],
  ['l-m04', 'Mưa xuân', 'mon', 'conic-gradient(#dbeafe,#60a5fa,#a7f3d0,#2563eb,#dbeafe)', '☔', 4, 4],
  ['l-m05', 'Hoa sen', 'mon', 'conic-gradient(#fdf2f8,#f9a8d4,#bbf7d0,#ec4899,#fdf2f8)', '🪷', 4, 5],
  ['l-m06', 'Nắng hạ', 'mon', 'conic-gradient(#fef9c3,#facc15,#fb923c,#eab308,#fef9c3)', '☀️', 4, 6],
  ['l-m07', 'Biển xanh', 'mon', 'conic-gradient(#cffafe,#22d3ee,#1d4ed8,#06b6d4,#cffafe)', '🌊', 4, 7],
  ['l-m08', 'Sao băng', 'mon', 'conic-gradient(#e0e7ff,#818cf8,#1e1b4b,#a5b4fc,#e0e7ff)', '🌠', 4, 8],
  ['l-m09', 'Lúa vàng', 'mon', 'conic-gradient(#fef3c7,#f59e0b,#a3e635,#d97706,#fef3c7)', '🌾', 4, 9],
  ['l-m10', 'Lá phong', 'mon', 'conic-gradient(#ffedd5,#f97316,#b91c1c,#ea580c,#ffedd5)', '🍁', 4, 10],
  ['l-m11', 'Hoa cúc', 'mon', 'conic-gradient(#fefce8,#fde047,#ffffff,#ca8a04,#fefce8)', '🌼', 4, 11],
  ['l-m12', 'Sao đông', 'mon', 'conic-gradient(#ede9fe,#a78bfa,#ffffff,#6d28d9,#ede9fe)', '🌟', 4, 12]];
const FR_RARE = [['l-r-clover', 'Cỏ bốn lá', 'clover', 'conic-gradient(#dcfce7,#22c55e,#fef08a,#15803d,#dcfce7)', '🍀', 5, 'Mỗi ngày hoàn hảo (xong cả 3 nhiệm vụ ngày) có 3% cơ hội may mắn nhận được'],
  ['l-r-week7', 'Tuần hoàn hảo', 'week7', 'conic-gradient(#fef3c7,#f59e0b,#ffffff,#b45309,#fef3c7)', '🏅', 5, 'Có đủ 7 ngày hoàn hảo trong một tuần (thứ Hai → Chủ nhật)'],
  ['l-r-wk4', 'Bốn tuần liền', 'wk4', 'conic-gradient(#ccfbf1,#14b8a6,#a5f3fc,#0f766e,#ccfbf1)', '🔗', 4, 'Xong đủ nhiệm vụ tuần 4 tuần liên tiếp'],
  ['l-r-moon3', 'Ba vầng trăng', 'moon3', 'conic-gradient(#fefce8,#fde68a,#312e81,#facc15,#fefce8)', '🌕', 5, 'Xong đủ nhiệm vụ tháng 3 tháng liên tiếp'],
  ['l-r-marathon', 'Đường dài', 'marathon', 'conic-gradient(#fee2e2,#f87171,#fde68a,#dc2626,#fee2e2)', '🏃', 4, 'Học thật 3 giờ trong một ngày']];
/* 4.2.1-beta.4: người dùng muốn thêm khung / huy hiệu / nhiệm vụ hiếm "cày cuốc là được, không phụ thuộc bậc hay level" (tham khảo HanyuPro).
   Sao chổi: 1% mỗi ngày hoàn hảo. Khung Công sức (như khung theo Lv của HanyuPro): mở theo tổng EXP, không theo hạng; bé cần một nửa.
   Khung Thử thách: bậc III của 10 chuỗi Thử thách hiếm (CH). Tất cả không tính vào hạng. */
FR_RARE.push(['l-r-meteor', 'Sao chổi', 'meteor', 'conic-gradient(#e0e7ff,#6366f1,#ffffff,#0f172a,#a5b4fc,#e0e7ff)', '☄️', 5, 'Mỗi ngày hoàn hảo có 1% cơ hội may mắn nhận được']);
const FR_EFF = [['l-e-coin', 'Đồng xu', 'e1', 'conic-gradient(#fef3c7,#d97706,#fde68a,#92400e,#fef3c7)', '🪙', 2, 1000],
  ['l-e-torch', 'Ngọn đuốc', 'e2', 'conic-gradient(#ffedd5,#f97316,#fde047,#c2410c,#ffedd5)', '🔥', 3, 3000],
  ['l-e-crystal', 'Pha lê', 'e3', 'conic-gradient(#ecfeff,#67e8f9,#ffffff,#0891b2,#ecfeff)', '🔮', 3, 6000],
  ['l-e-phoenix', 'Phượng hoàng', 'e4', 'conic-gradient(#fee2e2,#ef4444,#f59e0b,#7f1d1d,#fee2e2)', '🐦‍🔥', 4, 12000],
  ['l-e-galaxy', 'Thiên hà', 'e5', 'conic-gradient(#ede9fe,#7c3aed,#0ea5e9,#1e1b4b,#ede9fe)', '🌌', 5, 20000],
  ['l-e-sunmoon', 'Nhật nguyệt', 'e6', 'conic-gradient(#fef9c3,#f59e0b,#ffffff,#1e3a8a,#fde68a,#fef9c3)', '☯️', 5, 32000]];
/* chuỗi Thử thách hiếm: [id, biểu tượng, tên, đơn vị, mốc người lớn I/II/III, mốc trẻ em, giá trị(P, kid), viền khung, nơi làm] */
const dRun = (keys) => { const k = [...keys].sort(); let best = 0, cur = 0, prev = null; k.forEach(d => { const t = new Date(d + 'T12:00:00').getTime(); cur = prev != null && Math.round((t - prev) / 864e5) === 1 ? cur + 1 : 1; prev = t; if (cur > best) best = cur; }); return best; };
const newTot = P => Object.keys(P.cnt || {}).reduce((n, k) => n + (k.startsWith('new:') ? +P.cnt[k] || 0 : 0), 0) + cn(P, 'newword');
const monthsN = (P, need) => { const m = {}; dayKeys(P).forEach(d => { m[d.slice(0, 7)] = (m[d.slice(0, 7)] || 0) + 1; }); return Object.values(m).filter(n => n >= need).length; };
const CH = [['iron', '⚙️', 'Người sắt', ['ngày liên tiếp học thật từ 30 phút', 'ngày liên tiếp học thật từ 15 phút'], [7, 14, 30], [5, 10, 21], (P, k) => dRun(Object.keys(P.mins || {}).filter(d => P.mins[d] >= (k ? 15 : 30))), 'conic-gradient(#e5e7eb,#6b7280,#ffffff,#374151,#e5e7eb)', 'hoc'],
  ['pfrun', '🌟', 'Chuỗi hoàn hảo', 'ngày hoàn hảo liên tiếp', [5, 10, 21], [3, 7, 14], P => dRun(Object.keys(P.pf || {})), 'conic-gradient(#fef9c3,#facc15,#ffffff,#ca8a04,#fef9c3)', 'nhiemvu'],
  ['word', '📘', 'Thợ săn từ', 'từ mới đã học', [300, 1000, 3000], [150, 500, 1500], newTot, 'conic-gradient(#dcfce7,#22c55e,#a7f3d0,#166534,#dcfce7)', 'newwords'],
  ['voice', '🗣', 'Giọng vàng', 'lần luyện nói', [100, 300, 1000], [50, 150, 500], P => cn(P, 'speak') + cn(P, 'krec') + cn(P, 'aitalk') + cn(P, 'roleplay'), 'conic-gradient(#fef3c7,#f59e0b,#fffbeb,#b45309,#fef3c7)', 'aitalk'],
  ['mem', '🔁', 'Trí nhớ kim cương', 'thẻ đã ôn', [1000, 3000, 8000], [300, 1000, 3000], P => srsN(P), 'conic-gradient(#e0f2fe,#38bdf8,#ffffff,#0369a1,#e0f2fe)', 'review'],
  ['perf', '💯', 'Không tì vết', 'bài đúng 100%', [20, 60, 150], [10, 30, 80], P => perfN(P), 'conic-gradient(#fee2e2,#f43f5e,#ffffff,#be123c,#fee2e2)', 'hoc'],
  ['play', '🎮', 'Kỳ thủ', 'lượt chơi', [200, 600, 1500], [100, 300, 800], P => gameN(P) + cn(P, 'kpuzzle'), 'conic-gradient(#f3e8ff,#a855f7,#22d3ee,#6b21a8,#f3e8ff)', 'games'],
  ['hour', '⏳', 'Đồng hồ cát', 'giờ học thật', [25, 100, 300], [10, 40, 120], P => Math.floor(hrs(P)), 'conic-gradient(#fef3c7,#d6a54a,#fffbeb,#78350f,#fef3c7)', 'hoc'],
  ['season', '🍂', 'Bốn mùa', ['tháng có từ 15 ngày học', 'tháng có từ 10 ngày học'], [3, 6, 12], [2, 4, 8], (P, k) => monthsN(P, k ? 10 : 15), 'conic-gradient(#bbf7d0,#f9a8d4,#fde047,#fb923c,#bae6fd,#bbf7d0)', 'home'],
  ['cup', '🏆', 'Cúp vàng', 'tuần đủ nhiệm vụ tuần', [8, 20, 40], [4, 10, 20], P => wqN(P), 'conic-gradient(#fef08a,#eab308,#ffffff,#a16207,#fef08a)', 'nhiemvu']];
const CHX = [80, 160, 300]; /* EXP thưởng bậc I / II / III */
const FR_CH = CH.map(c => ['l-c-' + c[0], c[2], 'c-' + c[0], c[7], c[1], 5, `Đạt bậc III thử thách hiếm "${c[2]}"`]);
/* huy hiệu Kỹ năng (như "Tia chớp", "Ghép thần tốc" của HanyuPro): làm được trong MỘT ngày, chỉ có huy hiệu, không tính vào hạng */
const cdMax = (P, f) => Object.values(P.cd || {}).reduce((m, c) => Math.max(m, c ? f(c) || 0 : 0), 0);
const perfDay = P => { const m = {}; Object.values(P.done || {}).forEach(d => { if (d && d.at && d.total >= 5 && d.best === d.total) m[d.at] = (m[d.at] || 0) + 1; }); return maxOf(m); };
const newDay = P => Object.keys(P.cnt || {}).reduce((m, k) => k.startsWith('new:') ? Math.max(m, +P.cnt[k] || 0) : m, 0);
const SK = [['sk-srs200', '⚡', 'Ôn thần tốc', 'Ôn 200 thẻ đến hạn trong một ngày', P => cdMax(P, c => c.srs) >= 200],
  ['sk-new30', '📗', 'Nạp từ siêu tốc', 'Học 30 từ mới trong một ngày', P => newDay(P) >= 30],
  ['sk-perf5', '🎯', 'Bách phát bách trúng', 'Làm đúng 100% ở 5 bài trong một ngày (mỗi bài từ 5 câu)', P => perfDay(P) >= 5],
  ['sk-iron60', '🦾', 'Bảy ngày thép', '7 ngày liên tiếp, mỗi ngày học thật từ 60 phút', P => dRun(Object.keys(P.mins || {}).filter(d => P.mins[d] >= 60)) >= 7],
  ['sk-spk30', '🎙', 'Nói không ngừng', 'Luyện nói 30 lần trong một ngày', P => cdMax(P, c => (c.speak || 0) + (c.aitalk || 0) + (c.roleplay || 0) + (c.krec || 0)) >= 30],
  ['sk-xp400', '🚀', 'Tên lửa XP', 'Đạt 400 XP trong một ngày', P => maxOf(P.days) >= 400],
  ['sk-all4', '🧩', 'Ngày toàn năng', 'Trong một ngày: học từ mới, ôn thẻ, luyện nói và chơi trò chơi', P => Object.keys(P.cd || {}).some(d => { const c = P.cd[d] || {}; return ((P.cnt || {})['new:' + d] || c.newword) && c.srs && (c.speak || c.aitalk || c.roleplay || c.krec) && (c.game || c.kplay || c.kpuzzle); })],
  ['sk-game20', '🕹', 'Chơi tới bến', 'Chơi 20 lượt trò chơi trong một ngày', P => cdMax(P, c => (c.game || 0) + (c.kplay || 0) + (c.kpuzzle || 0)) >= 20]];
const FRX = Object.fromEntries([...FR_ACH, ...FR_LIM, ...FR_MON, ...FR_RARE, ...FR_EFF, ...FR_CH].map(x => [x[0], x]));
const LIMXP = 20;
const frOwned = (k, P = A.P()) => { if (k.startsWith('a-')) { const x = FRX[k]; return !!(x && (P.badges || {})[x[2]]); } if (k.startsWith('l-')) return !!(P.frm || {})[k]; return true; };
const grantLim = () => {
  try {
    if (!A.festLive || (A.festLframes && !A.festLframes()) || A.todayXP() < LIMXP) return;
    const P = A.P(); P.frm = P.frm || {}; let got = null;
    A.festLive().forEach(o => { const x = FR_LIM.find(f => f[2] === o.k); if (x && !P.frm[x[0]]) { P.frm[x[0]] = String(o.y); got = x; } });
    if (got) { A.save(); setTimeout(() => { A.toast(`🎁 Bạn nhận khung ảnh bản giới hạn "${got[1]}"! Vào Hồ sơ người học › Bộ sưu tập khung để đeo.`); try { A.confetti && A.confetti(document.body); } catch (e) { } }, 600); }
  } catch (e) { }
};
/* trao khung + huy hiệu bản giới hạn: kind 'mon' (kèm tháng 'YYYY-MM') hoặc id khung hiếm */
const lbAdd = (P, id) => { P.lb = P.lb || {}; if (P.lb[id]) return false; P.lb[id] = A.dayKey(); return true; };
A.limGrant = (kind, P = A.P(), mk) => {
  try {
    if (!P) return false; P.frm = P.frm || {};
    let x, bid;
    if (kind === 'mon') { const k = mk || A.dayKey().slice(0, 7); x = FR_MON[+k.slice(5, 7) - 1]; bid = 'm' + k; }
    else { x = [...FR_RARE, ...FR_EFF, ...FR_CH].find(f => f[2] === kind); bid = kind; }
    if (!x) return false;
    const nb = lbAdd(P, bid), nf = !P.frm[x[0]]; if (nf) P.frm[x[0]] = String(new Date().getFullYear());
    if (!nb && !nf) return false;
    A.save();
    A.toast(kind === 'mon' ? `🎁 Tháng trọn vẹn! Bạn nhận khung "${x[1]}" và huy hiệu tháng ${+mk.slice(5, 7)}/${mk.slice(0, 4)} (bản giới hạn)` : `💎 Hiếm! Bạn nhận khung "${x[1]}" và huy hiệu "${x[1]}"`);
    try { A.confetti && A.confetti(document.body); } catch (e) { }
    return true;
  } catch (e) { return false; }
};
/* khung hiếm tự xét: Cỏ bốn lá (3% mỗi ngày hoàn hảo, cố định theo hồ sơ + ngày nên không "quay lại" được), Tuần hoàn hảo, Đường dài */
const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const lucky = (pid, d) => hash(pid + '|' + d) % 100 < 3;
const meteor = (pid, d) => hash('meteor|' + pid + '|' + d) % 100 < 1;
/* bậc đã đạt của mỗi chuỗi thử thách (P.rq {id: 0–3}) */
const chInfo = (P = A.P()) => { const kid = A.achMode(P) === 'kid', rq = P.rq || {}; return CH.map(c => { let v = 0; try { v = c[6](P, kid) || 0; } catch (e) { } const T = kid ? c[5] : c[4], t = T.filter(x => v >= x).length;
  return { id: c[0], ic: c[1], n: c[2], unit: Array.isArray(c[3]) ? c[3][kid ? 1 : 0] : c[3], T, v, t, got: Math.max(t, rq[c[0]] || 0), go: c[8], fr: 'l-c-' + c[0] }; }); };
A.rareChains = chInfo; A.rareSkills = (P = A.P()) => SK.map(s => ({ id: s[0], ic: s[1], n: s[2], d: s[3], got: !!(P.lb || {})[s[0]] }));
A.rareEffort = (P = A.P()) => { const kid = A.achMode(P) === 'kid', e = expT(P); return FR_EFF.map(f => ({ k: f[0], n: f[1], need: kid ? f[6] / 2 : f[6], got: !!(P.frm || {})[f[0]], e })); };
A.RARE_EXP = CHX;
const rareCheck = P => {
  if (!P || !P.badges) return;
  const lb = P.lb || {}, pf = Object.keys(P.pf || {}), pid = (A.prof() || {}).id || '';
  if (!lb.marathon && maxOf(P.mins) >= 180) return A.limGrant('marathon', P);
  if (!lb.clover && pid && pf.some(d => lucky(pid, d))) return A.limGrant('clover', P);
  if (!lb.meteor && pid && pf.some(d => meteor(pid, d))) return A.limGrant('meteor', P);
  /* thử thách hiếm: mỗi bậc mới +EXP; bậc III tặng khung + huy hiệu */
  P.rq = P.rq || {};
  for (const c of chInfo(P)) { const prev = P.rq[c.id] || 0; if (c.t > prev) { let g = 0; for (let i = prev; i < c.t; i++) g += A.expGive(CHX[i], P); P.rq[c.id] = c.t; A.save();
    if (c.t >= 3) { A.limGrant('c-' + c.id, P); setTimeout(() => A.toast(`⛰ Thử thách hiếm "${c.n}" bậc III: +${g} EXP`), 2600); }
    else A.toast(`⛰ Thử thách hiếm "${c.n}" bậc ${'I'.repeat(c.t)}: +${g} EXP`);
    return; } }
  const kidm = A.achMode(P) === 'kid', e = expT(P);
  for (const f of FR_EFF) if (!(P.frm || {})[f[0]] && e >= (kidm ? f[6] / 2 : f[6])) return A.limGrant(f[2], P);
  for (const s of SK) { let ok = false; if (!lb[s[0]]) { try { ok = s[4](P); } catch (e) { } } if (ok) { lbAdd(P, s[0]); A.save(); A.toast(`${s[1]} Huy hiệu kỹ năng: ${s[2]}!`); return; } }
  if (!lb.week7 && pf.length >= 7) {
    const S = new Set(pf), mon = d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
    const ok = pf.some(d => { const s = mon(d); for (let i = 0; i < 7; i++) { const x = new Date(s); x.setDate(s.getDate() + i); if (!S.has(A.dayKey(x))) return false; } return true; });
    if (ok) return A.limGrant('week7', P);
  }
};
A._lucky = lucky;
const monthName = x => `Tháng ${x[6]} · ${x[1]}`;
A.limMonth = mo => { const x = FR_MON[mo - 1]; if (!x) return null; let pr; try { pr = A.prof(); } catch (e) { } return { k: x[0], n: monthName(x), prev: pr ? A.avatar(Object.assign({}, pr, { av: Object.assign({}, av(pr), { f: x[0] }) }), 52, '', 1) : '' }; };
/* huy hiệu giới hạn: tháng trọn vẹn 'mYYYY-MM' và 5 chiến công hiếm */
A.limBadges = (P = A.P()) => Object.keys(P.lb || {}).sort((a, b) => String(P.lb[b]).localeCompare(String(P.lb[a]))).map(id => {
  if (id[0] === 'm' && /^m\d{4}-\d\d$/.test(id)) { const x = FR_MON[+id.slice(6, 8) - 1]; return { id, ic: x ? x[4] : '🗓', n: `Tháng ${+id.slice(6, 8)}/${id.slice(1, 5)}`, d: 'Xong đủ nhiệm vụ tháng' }; }
  const x = [...FR_RARE, ...FR_CH].find(f => f[2] === id); if (x) return { id, ic: x[4], n: x[1], d: x[6], r: x[5] };
  const e = FR_EFF.find(f => f[2] === id); if (e) return { id, ic: e[4], n: e[1], d: `Đạt ${e[6].toLocaleString('vi')} EXP (bé: ${(e[6] / 2).toLocaleString('vi')})`, r: e[5] };
  const k = SK.find(f => f[0] === id); return k ? { id, ic: k[1], n: k[2], d: k[3], r: 4 } : null; }).filter(Boolean);
A.FRAMES_X = { FR_ACH, FR_LIM, FR_MON, FR_RARE, FR_EFF, FR_CH, COVERS, BGS };
const av = (pr = A.prof()) => Object.assign({ e: '', c: pr.color || COL[0], f: 'ring', bg: '', cv: 'auto' }, pr.av || {});
A.avatar = (pr = A.prof(), size = 40, cls = '', raw) => {
  const a = av(pr), t = a.e || esc((pr.name.trim()[0] || '?').toUpperCase());
  let k = a.f, x = FRX[k], f = x ? null : FRAMES.find(y => y[0] === k), kid = false, rlv = 0;
  if (!x && !f) { k = 'ring'; f = FRAMES[1]; }
  try {
    const st = (A.store().p || {})[pr.id];
    if (st) { const R = A.rankOf(st); kid = R.kid; rlv = R.lv;
      /* khung theo cấp: chỉ hiện khi cấp của chế độ đang học (trẻ em / người lớn) đủ mở khoá; xem trước trong bảng chọn thì giữ nguyên */
      if (!raw && f && k !== 'none' && k !== 'ring') { const lv = frLv(f, kid); if (lv == null || R.lv < lv) { k = 'ring'; f = FRAMES[1]; } } }
  } catch (e) { }
  /* 4.1.0: hình hạng ở góc ảnh đại diện — ghi nhận hạng của người học (không có ở ảnh xem trước khung) */
  const rb = !raw && rlv && size >= 36 ? `<b class="avrk">${A.rankEmblem(rlv, Math.round(size * (size >= 80 ? .42 : .46)), { fx: 0 })}</b>` : '';
  if (k === 'none') return `<span class="avt fr-none ${cls}" style="--av:${a.c};--s:${size}px" aria-hidden="true"><i>${t}</i>${rb}</span>`;
  /* 4.0.0-beta.12: độ hiếm 1–5 quyết định hiệu ứng; hiệu ứng nhỏ (lấp lánh, hạt bay, ánh lướt) chỉ vẽ khi ảnh từ 44px */
  const lim = !!x && k.startsWith('l-'), r = x ? (lim ? (x[5] || 4) : A.achTier(x[2], kid)) : f[4], deco = x ? x[4] : (f[5] || '');
  const fe = size >= 44 ? (r >= 5 ? '<b class="fe sp"></b><b class="fe sp sp2"></b><b class="fe or"></b><b class="fe sh"></b>' : r >= 4 ? '<b class="fe sp"></b>' : '') : '';
  return `<span class="avt frm fr-${k} ft${r}${x ? ' fra' : ''}${lim ? ' lim' : ''} ${cls}" style="--av:${a.c};--s:${size}px${x ? ';--fg:' + x[3] : ''}" aria-hidden="true"><i>${t}</i>${fe}${deco ? `<b class="avd">${deco}</b>` : ''}${rb}</span>`;
};
/* 4.2.1-beta.11: lựa chọn "Theo sự kiện" (av.fx, mặc định bật): khi đang có giao diện sự kiện (html.fest), bìa thẻ chào và màu nền app
   tạm theo giao diện sự kiện; hết sự kiện thì về màu bạn đã chọn. */
const fxOn = a => a.fx !== 0 && document.documentElement.classList.contains('fest');
const applyBg = () => {
  let a; try { a = av(); } catch (e) { return; } const h = document.documentElement, fol = fxOn(a);
  applyBg.f = h.classList.contains('fest');
  BGS.forEach(([k]) => k && h.classList.remove('bg-' + k));
  const g = fol ? null : BGS.find(x => x[0] === a.bg);
  if (g && g[0]) { h.classList.add('bg-' + g[0]); h.style.setProperty('--canvas', LD(g[2], g[3])); if (g[4]) { h.style.setProperty('--canvasimg', g[4]); h.dataset.bgimg = '1'; } else { h.style.removeProperty('--canvasimg'); delete h.dataset.bgimg; } }
  else { h.style.removeProperty('--canvas'); h.style.removeProperty('--canvasimg'); delete h.dataset.bgimg; }
  const c = fol ? null : COVERS.find(x => x[0] === a.cv);
  h.toggleAttribute('data-fxf', fol);
  if (c && c[2]) { h.dataset.cover = c[0]; h.style.setProperty('--cover', coverCss(c)); } else { delete h.dataset.cover; h.style.removeProperty('--cover'); }
};
try { new MutationObserver(() => { if (document.documentElement.classList.contains('fest') !== applyBg.f) applyBg(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) { }
const setAv = patch => { const pr = A.prof(); pr.av = Object.assign(av(pr), patch); A.save(); applyBg(); A.paintTop(); };

/* thanh trên: ảnh đại diện + cấp bậc thay cho "Cấp" theo XP */
const oTop = A.paintTop;
A.paintTop = function () {
  oTop.apply(this, arguments);
  try {
    const w = $('#who'), pr = A.prof(); if (w) { w.innerHTML = A.avatar(pr, 40); w.style.background = 'transparent'; w.title = pr.name + ' · Hồ sơ người học'; w.setAttribute('aria-label', 'Tài khoản của ' + pr.name); w.setAttribute('aria-haspopup', 'dialog'); w.setAttribute('aria-controls', 'amenu'); if (!w.hasAttribute('aria-expanded')) w.setAttribute('aria-expanded', 'false'); }
    const R = A.rankOf(), ch = $('#topStat .lvl'); if (ch) { ch.className = 'lvl rkc'; ch.innerHTML = A.rankChip(R); ch.title = `Hạng ${R.tier} · ${R.title} · ${R.n} thành tựu`; }
    applyBg(); grantLim();
  } catch (e) { }
};
/* 4.0.0-beta.15: bấm ảnh đại diện → menu Tài khoản (như HanyuPro): Tài khoản, Hồ sơ & trình độ, Thành tựu, Đổi người học
   và Quản trị viên (chỉ quản trị viên thấy). Tab thứ 5 ở thanh dưới giờ là Cài đặt, nên ảnh đại diện và tab không còn mở cùng một trang. */
const amEl = () => document.getElementById('amenu');
const amPos = m => { const w = $('#who'), r = w ? w.getBoundingClientRect() : { bottom: 60, right: innerWidth - 8 }; m.style.top = Math.round(r.bottom + 8) + 'px'; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px'; };
const amClose = back => {
  const m = amEl(); if (!m || m.hidden) return;
  m.hidden = true; const bg = document.getElementById('ambg'); if (bg) bg.hidden = true;
  document.body.classList.remove('amopen');
  const w = $('#who'); if (w) { w.setAttribute('aria-expanded', 'false'); if (back) w.focus({ preventScroll: true }); }
};
const AMI = { user: '<circle cx="12" cy="8" r="4"/><path d="M5 21c1-4 4-6 7-6s6 2 7 6"/>', level: '<path d="M5 20v-4M12 20v-9M19 20V5"/>', medal: '<circle cx="12" cy="15" r="5"/><path d="M8 3l4 7 4-7M9.500 15l1.800 1.800 3.200-3.300"/>', people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.800-3.600 3.400-5.500 6.500-5.500s5.700 1.900 6.500 5.500"/><path d="M16 4.700a3.500 3.500 0 0 1 0 6.600M18.300 15c1.700.900 2.800 2.600 3.200 5"/>', shield: '<path d="M12 3l7 3v5c0 4.500-3 8.300-7 10-4-1.700-7-5.500-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>' };
const amIc = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${AMI[k]}</svg>`;
const amHtml = () => {
  const pr = A.prof(), R = A.rankOf(), l = A.myLevel && A.myLevel(), f = A.fire || {}, u = f.on && f.user, cur = (A.current || {}).name, nP = A.profiles().length;
  const it = (h, ic, t, sub, cls = '') => `<a href="#${h}" class="ami${cls}${cur === h ? ' on' : ''}" role="menuitem"${cur === h ? ' aria-current="page"' : ''}><span class="amic" aria-hidden="true">${ic}</span><span class="amtx"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="amgo" aria-hidden="true">›</span></a>`;
  const st = u ? `<small class="amst ok">${A.ic('cloudok')}<span>${esc(u.email || 'Đã đăng nhập')}</span></small>` : f.on ? `<small class="amst">${A.ic('cloud')}<span>Chưa đăng nhập · tiến độ chỉ lưu trên máy này</span></small>` : '';
  return `<div class="amh">${A.avatar(pr, 56)}<div class="amhx"><b>${esc(pr.name)}</b><span class="amrk">${A.rankChip(R)}<span>${esc(R.title)}</span></span>${st}</div></div>
  <nav class="aml" role="menu" aria-label="Tài khoản">
    ${it('taikhoan', amIc('user'), 'Hồ sơ người học', 'Trình độ, huy hiệu, hạng, khung · đăng nhập, sao lưu')}
    ${it('hoso', amIc('level'), 'Trình độ & lộ trình', l ? esc(((l.emo || '') + ' ' + l.label).trim()) : 'Chưa đặt trình độ')}
    ${it('badges', amIc('medal'), 'Thành tựu & hạng', `${R.n}/${R.total} thành tựu · ${R.emo} Hạng ${esc(R.tier)} ${starTxt(R.st, R.ms)}`)}
    <button type="button" class="ami" id="amSw" role="menuitem"><span class="amic" aria-hidden="true">${amIc('people')}</span><span class="amtx"><b>Đổi / thêm người học</b><small>${nP} người học trên máy này</small></span><span class="amgo" aria-hidden="true">›</span></button>
    ${A.isAdmin ? `<div class="amsep" role="separator"></div>${it('quantri', amIc('shield'), 'Quản trị viên', 'Giao diện lễ tết cho mọi người dùng', ' adm')}` : ''}
  </nav>`;
};
A.acctMenu = () => {
  let m = amEl(), bg = document.getElementById('ambg');
  if (!m) {
    bg = document.createElement('div'); bg.id = 'ambg'; bg.className = 'ambg'; bg.hidden = true; document.body.appendChild(bg);
    m = document.createElement('div'); m.id = 'amenu'; m.className = 'amenu'; m.hidden = true; m.tabIndex = -1; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Tài khoản'); document.body.appendChild(m);
    bg.addEventListener('click', () => amClose());
    m.addEventListener('click', e => { if (e.target.closest('#amSw')) { e.preventDefault(); amClose(); A.profileBox(); } else if (e.target.closest('a.ami')) amClose(); });
  }
  let html = ''; try { html = amHtml(); } catch (e) { console.warn(e); A.go('taikhoan'); return; }
  m.innerHTML = html; amPos(m); m.hidden = false; bg.hidden = false; document.body.classList.add('amopen');
  const w = $('#who'); if (w) w.setAttribute('aria-expanded', 'true');
  m.focus({ preventScroll: true });
};
A.closeAcctMenu = amClose;
window.addEventListener('click', e => { if (e.target.closest('#who')) { e.stopImmediatePropagation(); e.preventDefault(); const m = amEl(); if (m && !m.hidden) amClose(); else A.acctMenu(); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') amClose(true); });
window.addEventListener('hashchange', () => amClose());
window.addEventListener('resize', () => { const m = amEl(); if (m && !m.hidden) amPos(m); });

/* ---------- chuyển tiến độ Claude ↔ website ---------- */
let incoming = '';
if (/^#nhap=/.test(location.hash)) { incoming = decodeURIComponent(location.hash.slice(6)); history.replaceState(null, '', location.pathname + location.search + '#home'); }
setTimeout(async () => {
  if (!incoming) return;
  let info = '';
  try { const o = JSON.parse(await A.decodeCode(incoming)), d = o && o.data ? o.data : o; info = `${(d.profiles || []).length} người học · ${(d.profiles || []).map(p => esc(p.name) + ' ' + ((d.p[p.id] || {}).xp || 0) + ' XP').join(', ')}`; }
  catch (e) { A.toast('Liên kết chuyển tiến độ bị hỏng, hãy tạo lại'); incoming = ''; return; }
  A.modal(`<h2>📥 Nhận tiến độ từ Lingo Engo</h2><p>Liên kết này mang theo tiến độ: <b>${info}</b>.</p><p class="mute">Tiến độ trên máy này (${esc(A.prof().name)}: ${A.P().xp} XP) sẽ được thay bằng tiến độ mới. App tự cất 1 bản sao trước khi thay.${A.fire && A.fire.on ? ' Nếu bạn đã đăng nhập, tiến độ mới sẽ tự lưu lên tài khoản.' : ''}</p><div class="row" style="gap:8px"><button class="btn" id="inGo">Nhận tiến độ</button><button class="btn ghost" data-close>Không nhận</button></div>`, (box, close) => {
    $('#inGo', box).onclick = async () => { try { await A.importData(incoming); incoming = ''; close(); A.paintTop(); A.go('home'); A.toast('✓ Đã nhận tiến độ'); } catch (e) { A.toast('Không nhận được tiến độ: ' + (e.message || e)); } };
  });
}, 1500);
const sendWeb = async () => {
  let code = ''; try { code = await A.makeCode(); } catch (e) { return A.toast('Chưa tạo được mã, thử lại nhé'); }
  const url = WEB + '#nhap=' + encodeURIComponent(code);
  A.markBackup && A.markBackup();
  const w = window.open(url, '_blank', 'noopener'); if (!w) { try { await navigator.clipboard.writeText(url); A.toast('Đã sao chép liên kết, dán vào trình duyệt để mở'); } catch (e) { A.modal(`<h3>Liên kết chuyển tiến độ</h3><textarea rows="5" readonly style="width:100%">${esc(url)}</textarea><div class="row" style="margin-top:8px"><button class="btn" data-close>Đóng</button></div>`); } }
};

/* ---------- trang Hồ sơ người học (#taikhoan) ----------
   4.1.0-beta.6: làm lại như hồ sơ người chơi, ưu tiên điện thoại. Từ trên xuống:
   1) thẻ người học: ảnh + khung đang đeo, tên, hạng + sao, danh hiệu; 4 ô ghi rõ Trình độ · Huy hiệu · Hạng · Khung (bấm để tới phần đó);
   2) "Chinh phục tiếp theo": mốc sao / hạng kế tiếp, còn thiếu gì, phần thưởng (khung mới), nút làm ngay;
   3) hành trình 12 hạng (hạng đã qua, "Bạn ở đây", hạng sau cần gì và tặng khung nào);
   4) trình độ (A1 → C1 hoặc Mầm & Nhí → Flyers) + từ vựng đã chinh phục theo cấp CEFR + số liệu học thật;
   5) huy hiệu thành tựu: 5 độ hiếm, mới đạt, sắp đạt (có thanh tiến độ và lối làm ngay), huy hiệu sự kiện;
   6) bộ sưu tập khung: khung theo hạng, khung thành tựu, bản giới hạn (bấm khung đã mở để đeo);
   7) tài khoản & dữ liệu gọn ở cuối: đăng nhập & đồng bộ, ảnh đại diện & màu, sao lưu, người học trên máy. */
let cefrTotC = null;
const cefrTot = () => {
  const D = window.D; if (!D || !D.cefr || !D.cefr.v) return null; if (cefrTotC) return cefrTotC;
  const c = [0, 0, 0, 0, 0, 0];
  D.cefr.v.forEach(L => (L || []).forEach(s => { for (const ch of String(s || '')) { const d = '123456'.indexOf(ch), e = 'abcdef'.indexOf(ch), lv = d >= 0 ? d + 1 : e >= 0 ? e + 1 : 0; if (lv) c[Math.min(5, lv)]++; } }));
  return (cefrTotC = c);
};
const fmtH = m => { m = Math.floor(m || 0); return m < 60 ? `${m} phút` : `${(Math.floor(m / 6) / 10).toLocaleString('vi')} giờ`; };
A.route('taikhoan', async view => {
  const pr = A.prof(), P = A.P(), R = A.rankOf(), a = av(pr), l = A.myLevel && A.myLevel(), ps = A.profiles(), kid = R.kid, you = kid ? 'Bé' : 'Bạn';
  const set = A.achSet(), setIds = new Set(set.map(x => x[0])), X = R.X || expOf(P), tierOf = id => A.achTier(id, kid);
  if (!kid && !(window.D && window.D.cefr)) { try { await A.need('cefr'); } catch (e) { } }
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: 'Hồ sơ người học' });

  /* ---- khung: theo hạng (12), thành tựu, bản giới hạn ---- */
  const rkFr = FRAMES.filter(f => f[0] !== 'none' && frLv(f, kid) != null).sort((p, q) => frLv(p, kid) - frLv(q, kid));
  const achFr = FR_ACH.filter(f => setIds.has(f[2]) || frOwned(f[0], P));
  const frm = P.frm || {}, fOn = { rk: rkFr.filter(f => frLv(f, kid) <= R.lv).length, ach: achFr.filter(f => frOwned(f[0], P)).length, lim: FR_LIM.filter(f => frm[f[0]]).length, mon: FR_MON.filter(f => frm[f[0]]).length, rare: FR_RARE.filter(f => frm[f[0]]).length, eff: FR_EFF.filter(f => frm[f[0]]).length, ch: FR_CH.filter(f => frm[f[0]]).length };
  const frN = fOn.rk + fOn.ach + fOn.lim + fOn.mon + fOn.rare + fOn.eff + fOn.ch, frT = rkFr.length + achFr.length + FR_LIM.length + FR_MON.length + FR_RARE.length + FR_EFF.length + FR_CH.length;
  const curK = (() => { const k = a.f; if (k === 'none') return 'none'; if (FRX[k]) return k; const f = FRAMES.find(y => y[0] === k); if (!f) return 'ring'; const lv = frLv(f, kid); return lv == null || R.lv < lv ? 'ring' : k; })();
  const curName = curK === 'none' ? 'không khung' : ((FRX[curK] || FRAMES.find(y => y[0] === curK) || FRAMES[1])[1]);
  const giftOf = lv => FRAMES.find(f => f[0] !== 'none' && frLv(f, kid) === lv);

  /* ---- trình độ ---- */
  const LVS = A.LEVELS.filter(x => x.kid === (l ? !!l.kid : kid)), lvPos = l ? LVS.findIndex(x => x.idx === l.idx) : -1;
  const lvShort = L => L.kid ? L.label.replace(/^Bé · /, '') : L.cefr, lvSub = L => L.kid ? L.cefr : (L.label.split(' · ')[1] || '');

  /* ---- huy hiệu thành tựu ---- */
  const catOf = {}; A.achCats().forEach(c => c[2].forEach(id => { if (!catOf[id]) catOf[id] = c[0]; }));
  const bdk = v => typeof v === 'number' ? A.dayKey(new Date(v)) : String(v || '');
  const got = set.filter(x => P.badges[x[0]]).map((x, i) => [x, i, bdk(P.badges[x[0]])]).sort((p, q) => q[2].localeCompare(p[2]) || q[1] - p[1]).map(z => z[0]);
  const ratio = id => { const g = A.achProg(id, P); return g ? g[0] / g[1] : -1; };
  const pri = START[kid ? 'kid' : 'adult'], pIx = id => { const i = pri.indexOf(id); return i < 0 ? 99 : i; };
  const near = set.filter(x => !P.badges[x[0]]).map(x => [x, Math.max(0, ratio(x[0])), tierOf(x[0]), pIx(x[0])]).sort((p, q) => q[1] - p[1] || p[2] - q[2] || p[3] - q[3]).map(z => z[0]);

  /* ---- 1) thẻ người học ---- */
  const stars = (R.top && R.st >= R.ms) ? `<span class="lp-st apex" aria-label="${R.ms} trên ${R.ms} sao">${'✦'.repeat(R.ms)}</span>` : `<span class="lp-st" aria-label="${R.st} trên ${R.ms} sao">${'★'.repeat(R.st)}<i>${'★'.repeat(R.ms - R.st)}</i></span>`;
  const pill = (n, to, ic, lab, val, sub, f) => `<${to[0] === '#' ? `a href="${to}"` : `button type="button" data-to="${to}"`} class="lp-p lp-p${n}"><span class="lp-pi" aria-hidden="true">${ic}</span><span class="lp-pt"><small>${lab}</small><b>${val}</b><em>${sub}</em></span><span class="lp-pb" aria-hidden="true"><i style="width:${Math.max(3, Math.min(100, Math.round(100 * (f || 0))))}%"></i></span></${to[0] === '#' ? 'a' : 'button'}>`;
  const pills = pill(1, 'lp-lv', l ? esc(l.emo) : '🎓', 'Trình độ', l ? esc(lvShort(l)) : 'Chưa đặt', l ? esc(lvSub(l)) : 'Kiểm tra 10 phút', l ? (lvPos + 1) / LVS.length : 0)
    + pill(2, '#badges', '🏅', 'Thành tựu', `${R.n}<small>/${R.total}</small>`, 'đã mở, tính vào hạng', R.n / Math.max(1, R.total))
    + pill(3, '#badges', A.rankEmblem(R.lv, 30), 'Hạng', R.tier.length > 9 ? `<span class="lp-lg">${esc(R.tier)}</span>` : esc(R.tier), `<span class="lp-st">${R.top && R.st >= R.ms ? '✦'.repeat(R.ms) : '★'.repeat(R.st) + `<i>${'★'.repeat(R.ms - R.st)}</i>`}</span> hạng ${R.lv}/12`, R.step / Math.max(1, R.L.length - 1))
    + pill(4, 'lp-fr', '🖼️', 'Khung', `${frN}<small>/${frT}</small>`, 'đeo: ' + esc(curName), frN / Math.max(1, frT));
  const hero = `<section class="lp-hero rkm-${R.mat}">
    <div class="lp-top"><button type="button" class="lp-av" id="avOpen" aria-label="Đổi ảnh đại diện">${A.avatar(pr, 92)}<span class="lp-ed" aria-hidden="true">✎</span></button>
      <div class="lp-id"><input class="lp-name" id="anm" type="text" value="${esc(pr.name)}" maxlength="30" aria-label="Tên người học" autocomplete="off" enterkeyhint="done">
        <a class="lp-rk" href="#capbac" title="Xem 12 hạng và hiệu ứng">${A.rankEmblem(R.lv, 26)}<b>${esc(R.tier)}</b>${stars}</a>
        <span class="lp-tt">${esc(R.title)}</span></div></div>
    <div class="lp-pil">${pills}</div>
    <div class="lp-btns"><button type="button" class="btn sm ghost" id="pSw">👥 Đổi / thêm người học</button>${A.isAdmin ? '<a class="btn sm soft adm" href="#quantri">🛠 Quản trị viên</a>' : ''}</div>
  </section>`;

  /* ---- 2) chinh phục tiếp theo ---- */
  let goal;
  if (!R.next) {
    const left = set.length - R.n;
    goal = `<section class="lp-goal top" id="lp-goal"><div class="lp-gh"><span class="lp-gi">${A.rankEmblem(12, 58, { fx: 1 })}</span><div><span class="lp-gk">👑 Đỉnh cao</span><b>${you} đã là Huyền Thoại ✦✦✦</b><p class="lp-gm">${left ? `Còn ${left} thành tựu để mở trọn bộ ${set.length}. Thử sức với những thành tựu Thần thoại nhé!` : 'Đã mở trọn bộ thành tựu. Thật phi thường!'}</p></div></div>${left ? `<div class="lp-ga"><a class="btn" href="#badges">🏅 Xem thành tựu còn lại</a></div>` : ''}</section>`;
  } else {
    const nx = R.next, up = !nx.st, tgt = up ? `Lên hạng ${esc(R.nx[2])}` : `Sao ${nx.st} · hạng ${esc(R.tier)}`;
    const gift = R.top ? null : giftOf(R.lv + 1), ic = up ? A.rankEmblem(R.lv + 1, 58, { fx: 1 }) : `<span class="lp-gs" aria-hidden="true">★<b>${nx.st}</b></span>`;
    const miss = [R.needN ? `<b>${R.needN}</b> thành tựu` : '', R.needE ? `<b>${R.needE.toLocaleString('vi')}</b> EXP` : ''].filter(Boolean).join(' và ');
    const n0 = R.needN ? near[0] : null, go0 = n0 ? GO[n0[0]] : null, g0 = n0 ? A.achProg(n0[0], P) : null;
    const tips = [R.needE ? `✨ ${R.needE.toLocaleString('vi')} EXP ≈ ${fmtH(R.needE)} học thật. Nhanh hơn: nhiệm vụ ngày +${(A.EXP_RULE || {}).q || 5}, nhiệm vụ tuần +${(A.EXP_RULE || {}).w || 20}, trò chơi tới +${(A.EXP_RULE || {}).gmax || 10} EXP mỗi ngày.` : '',
      ''].filter(Boolean).map(t => `<p class="lp-gt">${t}</p>`).join('');
    const rew = up ? `🎁 Phần thưởng: huy hiệu hạng ${esc(R.nx[2])}${gift ? ` + khung <b>${esc(gift[1])}</b>` : ''}` : R.top ? `🎁 Đủ ${R.ms} sao là chạm đỉnh ${'✦'.repeat(R.ms)}` : `🎁 Đủ ${R.ms} sao rồi lên hạng ${esc(R.nx[2])}${gift ? `: nhận khung <b>${esc(gift[1])}</b>` : ''}`;
    const btns = (R.needN ? `<a class="btn sm" href="#badges">🏅 Xem thành tựu cần làm</a>` : '') + (R.needE ? `<a class="btn sm${R.needN ? ' ghost' : ''}" href="#nhiemvu">🎯 Làm nhiệm vụ</a>` : '') + (!R.needN ? `<a class="btn sm ghost" href="#${kid ? 'kids' : 'hoc'}">▶ Học ngay</a>` : '');
    goal = `<section class="lp-goal rkm-${up ? A.rankMat(kid, R.lv + 1) : R.mat}" id="lp-goal"><div class="lp-gh"><span class="lp-gi">${ic}</span><div><span class="lp-gk">🎯 Chinh phục tiếp theo</span><b>${tgt}</b><p class="lp-gm">${miss ? `Còn ${miss} nữa` : 'Đã đủ điều kiện, sắp lên rồi!'}</p></div></div>
      ${A.rankBars(R)}${tips}<p class="lp-gr">${rew}</p><div class="lp-ga">${btns}</div></section>`;
  }

  /* ---- 3) hành trình 12 hạng ---- */
  const LDR = R.L, pct = Math.round(100 * R.step / Math.max(1, LDR.length - 1));
  const road = `<section class="lp-sec lp-card" id="lp-road"><div class="lp-sh"><h2>🗺️ Hành trình chinh phục</h2><a class="lp-more" href="#capbac">12 hạng ›</a></div>
    <p class="lp-sub">${you} đã đi <b>${pct}%</b> chặng đường tới Huyền Thoại · bậc ${R.step + 1}/${LDR.length} (12 hạng, mỗi hạng 3–5 sao)</p>
    <div class="lp-tot" aria-hidden="true"><i style="width:${Math.max(2, pct)}%"></i></div>
    <div class="lp-roadw"><button type="button" class="lp-rar l" data-rd="-1" aria-label="Hạng trước">‹</button><button type="button" class="lp-rar r" data-rd="1" aria-label="Hạng sau">›</button><ol class="lp-road">${RK().map((t, i) => {
      const lv = i + 1, st = lv < R.lv ? 'ok' : lv === R.lv ? 'cur' : 'lk', g = LDR[IDX(lv)], gf = giftOf(lv);
      const info = lv < R.lv ? '<small class="lp-ok">✓ Đã chinh phục</small>' : lv === R.lv ? `<small class="lp-me">${you} ở đây</small>${stars}` : `<small>${g.n} thành tựu<br>${g.e.toLocaleString('vi')} EXP</small>`;
      return `<li class="lp-rn ${st} rkm-${t[5]}"${lv === R.lv ? ' aria-current="step"' : ''}><span class="lp-re">${A.rankEmblem(lv, lv === R.lv ? 60 : 44, { fx: lv === R.lv ? 2 : 0, lock: lv > R.lv })}</span><b>${esc(t[2])}</b>${info}${gf && lv > R.lv ? `<em class="lp-gift">🎁 ${esc(gf[1])}</em>` : ''}</li>`;
    }).join('')}</ol></div></section>`;

  /* ---- 4) trình độ & kiến thức đã chinh phục ---- */
  const lvPath = `<ol class="lp-lvp">${LVS.map((x, i) => `<li class="${i < lvPos ? 'ok' : i === lvPos ? 'cur' : ''}"${i === lvPos ? ' aria-current="step"' : ''}><span>${i < lvPos ? '✓' : esc(x.emo)}</span><b>${esc(lvShort(x))}</b>${i === lvPos ? `<small>${you} ở đây</small>` : ''}</li>`).join('')}</ol>`;
  const ct = !kid ? cefrTot() : null, CEF = ['', 'A1', 'A2', 'B1', 'B2', 'C1+'];
  const words = ct ? `<p class="lp-h3">📘 Từ vựng đã chinh phục theo cấp CEFR</p><div class="lp-cw">${[1, 2, 3, 4, 5].map(k => { const n = cefrN(P, k), t = ct[k] || 0; return `<div class="lp-cr${l && !l.kid && l.idx + 1 === k ? ' cur' : ''}"><b>${CEF[k]}</b><span class="lp-cb"><i style="width:${t ? Math.max(n ? 2 : 0, Math.round(100 * n / t)) : 0}%"></i></span><em>${n.toLocaleString('vi')}<small>/${t.toLocaleString('vi')}</small></em></div>`; }).join('')}</div>` : '';
  const kn = A.knownCount(P), les = Object.keys(P.done || {}).length, stk = A.streak ? A.streak() : 0, best = (P.streak || {}).best || 0;
  const stats = `<div class="lp-kn"><span><b>${kn.toLocaleString('vi')}</b><small>từ đã thuộc</small></span><span><b>${les.toLocaleString('vi')}</b><small>bài đã học</small></span><span><b>${fmtH(X.time)}</b><small>học thật</small></span><span><b>${stk}<i aria-hidden="true">🔥</i></b><small>ngày liền<br>kỷ lục ${best}</small></span></div>`;
  const nextLv = l && lvPos >= 0 && lvPos < LVS.length - 1 ? LVS[lvPos + 1] : null;
  const lvSec = `<section class="lp-sec lp-card" id="lp-lv"><div class="lp-sh"><h2>🎓 Trình độ${l ? `: ${esc(l.label)}` : ''}</h2><a class="lp-more" href="#hoso">${l ? 'Đổi ›' : 'Đặt ›'}</a></div>
    ${l ? `<p class="lp-sub">${nextLv ? `Mục tiêu kế tiếp: <b>${esc(nextLv.label)}</b>. Học đều rồi làm lại bài kiểm tra để lên trình độ.` : `${you} đang ở trình độ cao nhất của lộ trình này. Giữ phong độ nhé!`}</p>${lvPath}`
      : `<p class="lp-sub">${you} chưa đặt trình độ. Đặt trình độ để app chọn từ mới, thử thách và bài luyện vừa sức.</p>${lvPath}`}
    ${stats}${words}
    <div class="lp-ga">${l ? `<a class="btn sm soft" href="#placement-new">🧭 Kiểm tra lại trình độ</a><a class="btn sm ghost" href="#hoso">Lộ trình gợi ý ›</a>` : '<a class="btn sm" href="#placement-new">🧭 Kiểm tra 10 phút</a><a class="btn sm ghost" href="#hoso">Tự chọn</a>'}</div></section>`;

  /* ---- 5) huy hiệu thành tựu ---- */
  const tiers = [1, 2, 3, 4, 5].map(t => { const ids = set.filter(x => tierOf(x[0]) === t), g = ids.filter(x => P.badges[x[0]]).length; return `<a class="lp-tc rkm-r${t}${ids.length && g === ids.length ? ' full' : ''}" href="#badges" title="${ATIER[t][1]}: ${g}/${ids.length} · ${ATIER[t][3]}"><b class="mt${TIERFX[t] ? ' rx' + TIERFX[t] : ''}">${tIc(t)}</b><em>${g}/${ids.length}</em><small>${ATIER[t][1]}</small></a>`; }).join('');
  const medal = x => { const t = tierOf(x[0]); return `<a class="lp-md rkm-r${t}" href="#badges" title="${esc(x[1] + ': ' + x[2])}"><span class="lp-mi mt${TIERFX[t] ? ' rx' + TIERFX[t] : ''}">${catOf[x[0]] || '🏅'}</span><small>${esc(x[1])}</small></a>`; };
  const nearRow = x => { const g = A.achProg(x[0], P), t = tierOf(x[0]), go = GO[x[0]], tg = go ? 'a' : 'div'; return `<${tg}${go ? ` href="#${go}"` : ''} class="lp-nr rkm-r${t}"><span class="lp-mi mt">${catOf[x[0]] || '🏅'}</span><span class="lp-nt"><b>${esc(x[1])} <em class="frt t${t}">${ATIER[t][1]}</em></b><small>${esc(x[2])}</small>${g ? `<span class="lp-nb"><span class="apb"><i style="width:${Math.round(100 * g[0] / g[1])}%"></i></span><em>${g[0].toLocaleString('vi')}/${g[1].toLocaleString('vi')}</em></span>` : ''}</span>${go ? '<span class="lp-go" aria-hidden="true">›</span>' : ''}</${tg}>`; };
  const evb = Object.keys(P.evb || {}), evi = A.evMissionsInfo ? (() => { try { return A.evMissionsInfo(); } catch (e) { return null; } })() : null;
  const evChip = id => { const p = String(id).split('_'), F = (A.evBadgeInfo && A.evBadgeInfo(id)) || { ic: '🎊', n: p[1] || id, y: p[2] || '' }; return `<span class="lp-evb"><span aria-hidden="true">${F.ic}</span>${esc(F.n)} ${esc(String(F.y || ''))}</span>`; };
  const evLive = evi && evi.c && !(P.evb || {})['fe_' + evi.c.id] ? `<a class="lp-evn" href="#sukien-${esc(evi.c.k)}"><span aria-hidden="true">${evi.c.f[1]}</span><span><b>Huy hiệu ${esc(evi.c.f[2])} ${evi.c.y}</b><small>Bản giới hạn: xong ${evi.z || 7} nhiệm vụ sự kiện (${evi.n}/${evi.z || 7}) để nhận</small></span><span class="lp-go" aria-hidden="true">›</span></a>` : '';
  const ev = evb.length || evLive ? `<p class="lp-h3">🎊 Huy hiệu sự kiện${evb.length ? ` · ${evb.length}` : ''}</p>${evb.length ? `<div class="lp-ev">${evb.slice(-6).reverse().map(evChip).join('')}</div>` : ''}${evLive}` : '';
  const lbs = A.limBadges(P), lbChip = x => `<span class="lp-evb lp-lb" title="${esc(x.d)}"><span aria-hidden="true">${x.ic}</span>${esc(x.n)}</span>`;
  const lbSec = `<p class="lp-h3">🏵 Huy hiệu giới hạn · ${lbs.length}</p>${lbs.length ? `<div class="lp-ev">${lbs.slice(0, 8).map(lbChip).join('')}</div>` : `<p class="lp-gt">Nhận khi xong đủ nhiệm vụ tháng hoặc lập chiến công hiếm (Cỏ bốn lá, Tuần hoàn hảo, Bốn tuần liền, Ba vầng trăng, Đường dài).</p>`}`;
  /* 4.2.1-beta.9: người dùng thấy thành tựu lặp lại quá nhiều. Hồ sơ chỉ giữ phần chính (tổng số, theo độ hiếm, mới đạt, huy hiệu sự kiện/giới hạn đếm gọn)
     và đường dẫn tới trang Thành tựu; danh sách sắp mở, gợi ý, từng huy hiệu giới hạn nằm ở trang Thành tựu & Nhiệm vụ. */
  const tierLine = [1, 2, 3, 4, 5].map(t => { const ids = set.filter(x => tierOf(x[0]) === t), g = ids.filter(x => P.badges[x[0]]).length; return `<span class="lp-tq rkm-r${t}" title="${ATIER[t][1]}"><b class="mt${TIERFX[t] ? ' rx' + TIERFX[t] : ''}">${tIc(t)}</b>${g}/${ids.length}</span>`; }).join('');
  const achSec = `<section class="lp-sec lp-card" id="lp-ach"><div class="lp-sh"><h2>🏅 Thành tựu <small>${R.n}/${R.total}</small></h2></div>
    <div class="lp-tqs" aria-label="Theo độ hiếm">${tierLine}</div>
    ${got.length ? `<p class="lp-h3">✨ Mới đạt</p><div class="lp-mds">${got.slice(0, 4).map(medal).join('')}</div>` : ''}
    ${evb.length || lbs.length ? `<p class="lp-gt lp-ac2">${evb.length ? `🎊 ${evb.length} huy hiệu sự kiện` : ''}${evb.length && lbs.length ? ' · ' : ''}${lbs.length ? `🏵 ${lbs.length} huy hiệu giới hạn` : ''}</p>` : ''}
    ${evLive}
    <div class="lp-ga"><a class="btn sm" href="#badges">🏅 Mở trang Thành tựu ›</a></div></section>`;

  /* ---- 6) bộ sưu tập khung ---- */
  const prv = k => A.avatar(Object.assign({}, pr, { av: Object.assign({}, a, { f: k }) }), 52, '', 1);
  const fBtn = (k, name, lock, why, tag, sub, cls = '') => `<button type="button" class="lp-f${cls}${curK === k ? ' on' : ''}${lock ? ' lock' : ''}" data-f="${k}" data-nm="${esc(name)}"${why ? ` data-why="${esc(why)}"` : ''} aria-pressed="${curK === k}" aria-label="${esc(name)}${lock ? ' (chưa mở)' : curK === k ? ' (đang đeo)' : ''}">${prv(k)}<small>${sub}</small>${tag}</button>`;
  const rkRow = fBtn('none', 'Không khung', false, '', '', 'Không khung') + rkFr.map(f => { const lv = frLv(f, kid), lk = R.lv < lv; return fBtn(f[0], f[1], lk, lk ? `Khung "${f[1]}" (${FRT[f[4]]}) mở khi lên hạng ${A.rankName(lv)}. Thu thập thêm thành tựu và EXP nhé!` : '', frTag(f[4]), lk ? `🔒 ${esc(A.rankName(lv))}` : esc(f[1])); }).join('');
  const achRow = achFr.map(([k, n, bid]) => { const own = frOwned(k, P), bd = (A.BADGES || []).find(x => x[0] === bid), r = tierOf(bid); return fBtn(k, n, !own, own ? '' : (bd ? `Khung "${n}": đạt thành tựu ${ATIER[r][1]} "${bd[1]}" (${bd[2] || ''}).` : ''), frTag(r), own ? esc(n) : '🔒 ' + esc(bd ? bd[1] : n)); }).join('');
  const limInfo = f => { const own = frm[f[0]], live = A.festLive ? A.festLive().find(o => o.k === f[2]) : null, nx = !own && !live && A.festUpcoming ? A.festUpcoming().find(o => o.f[0] === f[2]) : null; return [live ? 0 : own ? 1 : 2, nx ? nx.start : '9999']; };
  const limSorted = FR_LIM.map(f => [f, limInfo(f)]).sort((p, q) => p[1][0] - q[1][0] || p[1][1].localeCompare(q[1][1])).map(z => z[0]);
  const limRow = limSorted.map(([k, n, fk]) => { const own = frm[k], live = A.festLive ? A.festLive().find(o => o.k === fk) : null, nx = !own && !live && A.festUpcoming ? A.festUpcoming().find(o => o.f[0] === fk) : null;
    const sub = own ? `${esc(n)} ${own}` : live ? `🎁 ${A.todayXP()}/${LIMXP} XP` : nx ? `🔒 ${nx.start.slice(8, 10)}/${nx.start.slice(5, 7)}` : `🔒 ${esc(n)}`;
    return fBtn(k, n, !own, own ? '' : live ? `Đang diễn ra ${live.name}! Học thêm ${Math.max(0, LIMXP - A.todayXP())} XP hôm nay để nhận khung "${n}".` : `Khung bản giới hạn dịp ${n}: chỉ nhận được khi học ${LIMXP} XP trong dịp${nx ? ` (lần tới từ ${nx.start.slice(8, 10)}/${nx.start.slice(5, 7)}/${nx.start.slice(0, 4)})` : ''}.`, frTag(4, 1), sub, ' lim'); }).join('');
  const moNow = new Date().getMonth() + 1, moAll = ((P.mq || {})[A.dayKey().slice(0, 7)] || {}).all;
  const monRow = FR_MON.map((f, i) => [f, (f[6] - moNow + 12) % 12]).sort((p, q) => (frm[q[0][0]] ? 1 : 0) - (frm[p[0][0]] ? 1 : 0) || p[1] - q[1]).map(([f]) => { const [k, n, , , , r, mo] = f, own = frm[k], nm = monthName(f), now = mo === moNow;
    return fBtn(k, nm, !own, own ? '' : `Khung "${nm}" (bản giới hạn): chỉ nhận được khi xong đủ nhiệm vụ tháng ${mo}${now ? '. Đang là tháng này, vào Nhiệm vụ › Tháng để làm!' : '.'}`, frTag(r, 1), own ? `${esc(n)} ${own}` : now && !moAll ? `🎁 Tháng ${mo}` : `🔒 Tháng ${mo}`, ' lim'); }).join('');
  const rareRow = FR_RARE.map(([k, n, , , , r, how]) => { const own = frm[k]; return fBtn(k, n, !own, own ? '' : `Khung hiếm "${n}": ${how}.`, frTag(r), own ? esc(n) : '🔒 ' + esc(n), ' lim'); }).join('');
  const eNow = expT(P), effRow = FR_EFF.map(([k, n, , , , r, need]) => { const own = frm[k], nd = kid ? need / 2 : need; return fBtn(k, n, !own, own ? '' : `Khung Công sức "${n}": đạt ${nd.toLocaleString('vi')} EXP (đang có ${eNow.toLocaleString('vi')}). Không phụ thuộc hạng.`, frTag(r), own ? esc(n) : `🔒 ${nd.toLocaleString('vi')} EXP`, ' lim'); }).join('');
  const chI = chInfo(P), chRow = FR_CH.map(([k, n, , , , r], i) => { const own = frm[k], c = chI[i]; return fBtn(k, n, !own, own ? '' : `Khung Thử thách "${n}": đạt bậc III (${c.T[2].toLocaleString('vi')} ${c.unit}). Bạn đang có ${c.v.toLocaleString('vi')}. Xem ở Nhiệm vụ › Hiếm.`, frTag(r), own ? esc(n) : `🔒 ${esc(n)} · ${c.got}/3`, ' lim'); }).join('');
  const nf = R.top ? null : giftOf(R.lv + 1);
  /* 4.2.1-beta.5: người dùng xin "thu gọn và phân loại" (65 khung, 7 dải dài): một hàng nút chọn loại, mỗi lúc chỉ hiện một loại.
     "Đã mở" gom mọi khung đã có để đổi khung nhanh; lựa chọn nhớ trong S.lpfr. */
  const S0 = A.S();
  const btnsOf = h => h.match(/<button type="button" class="lp-f[\s\S]*?<\/button>/g) || [];
  const FG = [['rk', '🪜', 'Theo hạng', rkRow, fOn.rk, rkFr.length, 'mỗi hạng tặng 1 khung'], ['ach', '🏅', 'Thành tựu', achRow, fOn.ach, achFr.length, 'đạt thành tựu là mở'],
    ['lim', '✨', 'Dịp lễ', limRow, fOn.lim, FR_LIM.length, `học ${LIMXP} XP trong dịp lễ`], ['mon', '🗓', 'Tháng', monRow, fOn.mon, FR_MON.length, 'xong đủ nhiệm vụ tháng'],
    ['rare', '💎', 'Hiếm', rareRow, fOn.rare, FR_RARE.length, 'may mắn hoặc chiến công'], ['ch', '⛰', 'Thử thách', chRow, fOn.ch, FR_CH.length, 'bậc III thử thách hiếm'],
    ['eff', '⚒️', 'Công sức', effRow, fOn.eff, FR_EFF.length, 'theo tổng EXP']].filter(g => g[5]);
  const ownRow = FG.flatMap(g => btnsOf(g[3]).filter(x => !/^<button[^>]*class="lp-f[^"]* lock/.test(x))).join('');
  FG.unshift(['own', '✅', 'Đã mở', ownRow, frN, frN, 'bấm để đeo']);
  let frCur = S0.lpfr || 'own'; if (!FG.some(g => g[0] === frCur)) frCur = 'own';
  const frTabs = `<div class="lp-fct" role="tablist" aria-label="Loại khung">${FG.map(([id, ic, n, , on, tot]) => `<button type="button" role="tab" class="lp-fc${id === frCur ? ' on' : ''}" data-fc="${id}" aria-selected="${id === frCur}"><span aria-hidden="true">${ic}</span>${esc(n)}<em>${id === 'own' ? on : `${on}/${tot}`}</em></button>`).join('')}</div>
    ${FG.map(([id, , n, h, on, tot, sub]) => `<div class="lp-fp" data-fp="${id}"${id === frCur ? '' : ' hidden'}><p class="lp-fsh">${esc(n)} <span>${id === 'own' ? `${on} ${A.t('khung', on === 1 ? 'frame' : 'frames')}` : `${on}/${tot}`} · ${esc(sub)}</span></p><div class="lp-fs">${h}</div></div>`).join('')}`;
  const frSec = `<section class="lp-sec lp-card" id="lp-fr"><div class="lp-sh"><h2>🖼️ Bộ sưu tập khung <small>${frN}/${frT}</small></h2></div>
    <p class="lp-sub">${nf ? `Khung kế tiếp: <b>${esc(nf[1])}</b> (${FRT[nf[4]]}) khi lên hạng ${esc(A.rankName(R.lv + 1))}. ` : ''}Bấm khung đã mở để đeo.</p>
    ${frTabs}</section>`;

  /* ---- 7) tài khoản & dữ liệu ---- */
  const zn = (A.myZones ? A.myZones() : []).map(z => ({ kids: '🧸 Trẻ em', gen: '🎓 Phổ thông', ielts: '🎯 IELTS' })[z]).filter(Boolean).join(' · ');
  const cloudHtml = A.fire && A.fire.on ? `<div class="firebox">${A.fireBox ? A.fireBox() : ''}</div>`
    : `<p><b>${A.cloud && A.cloud.state === 'ok' ? '✅' : '💾'} ${esc((A.cloud && A.cloud.msg) || 'Chỉ lưu trên máy này')}</b></p>${IN_CLAUDE ? `<p class="mute">Đăng nhập Google / email để đồng bộ mọi máy có trên website Lingo Engo. Bấm nút dưới để mang tiến độ ở đây sang website, rồi đăng nhập trên website.</p><div class="row" style="gap:8px"><button class="btn" id="toWeb">🌐 Mang tiến độ sang website</button></div>` : ''}`;
  const S = A.S(), bk = S.bkAt ? (d => `${d.getDate()}/${d.getMonth() + 1}`)(new Date(S.bkAt)) : '';
  const acc = `<section class="lp-sec" id="lp-acc"><div class="lp-sh"><h2>⚙️ Tài khoản & dữ liệu</h2></div>${zn ? `<p class="lp-sub">Khu học: ${zn} · <a href="#hoso">đổi</a></p>` : ''}
    <div class="panel lp-cloud">${cloudHtml}</div>
    <details class="ib lp-ib" id="avBox"><summary>🎨 Ảnh đại diện, bìa & màu nền</summary><div class="lp-ibd">
      <p class="small mute">Biểu tượng</p><div class="avgrid">${['', ...EMO].map(e => `<button type="button" class="avopt${a.e === e ? ' on' : ''}" data-e="${e}">${e || esc((pr.name.trim()[0] || '?').toUpperCase())}</button>`).join('')}</div>
      <p class="small mute">Màu ảnh</p><div class="swatches">${COL.map(c => `<button type="button" class="sw${a.c === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('')}</div>
      <p class="small mute">Khung ảnh: chọn ở <button type="button" class="lp-lnk" data-to="lp-fr">Bộ sưu tập khung ↑</button></p>
      <button type="button" class="lp-fxt" data-fx="1" role="switch" aria-checked="${a.fx !== 0}"><span><b>🎊 Theo giao diện sự kiện</b><small>Khi có sự kiện (Giáng sinh, Tết…), bìa thẻ chào và màu nền app tự đổi theo sự kiện; hết sự kiện thì về màu bạn chọn bên dưới.</small></span><i aria-hidden="true"></i></button>
      <p class="small mute">Màu bìa thẻ chào ở trang chủ <span class="frn">Tự động = theo dịp lễ khi có</span></p><div class="covers">${COVERS.map(c => `<button type="button" class="cvo${a.cv === c[0] ? ' on' : ''}" data-cv="${c[0]}"><i style="background:${c[2] ? coverCss(c) : 'linear-gradient(135deg,var(--card),color-mix(in srgb,#2563eb 14%,var(--card)))'}">${c[2] ? '' : '✨'}</i><small>${esc(c[1])}</small></button>`).join('')}</div>
      <p class="small mute">Màu nền app <span class="frn">${BGS.length} lựa chọn, tự đổi theo chế độ sáng / tối</span></p><div class="bgs">${BGS.map(g => `<button type="button" class="bgo${a.bg === g[0] ? ' on' : ''}" data-bg="${g[0]}"><i style="background:${g[4] ? g[4] + ',' : ''}${LD(g[2], g[3])}"></i><small>${esc(g[1])}</small></button>`).join('')}</div>
    </div></details>
    <details class="ib lp-ib" id="bkBox"><summary>💾 Sao lưu & chuyển máy <small>${bk ? '· lần cuối ' + bk : '· chưa sao lưu'}</small></summary><div class="lp-ibd">
      <p class="small">Mã tiến độ chứa toàn bộ tiến độ trên máy này. Cất mã để không bao giờ mất, hoặc dán ở máy khác để học tiếp.</p>
      <div class="row" style="gap:8px"><button type="button" class="btn sm" id="exp">📋 Sao chép mã</button><button type="button" class="btn sm ghost" id="expF">⬇ Tải file</button></div>
      <details style="margin-top:10px"><summary class="small">Nạp mã hoặc file từ máy khác</summary><textarea id="dataTx" rows="3" placeholder="Dán mã tiến độ (LE1…) vào đây" style="margin-top:8px;width:100%"></textarea><div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn sm" id="imp">Nạp mã</button><label class="small">hoặc file <input type="file" id="impF" accept=".json,application/json"></label></div></details></div></details>
    <details class="ib lp-ib" id="psBox"><summary>👥 Người học trên máy này <small>· ${ps.length}</small></summary><div class="lp-ibd">
      <div class="plist">${ps.map(p => { const st = A.store().p[p.id] || {}, r = A.rankOf(st); return `<div class="prow${p.id === pr.id ? ' cur' : ''}">${A.avatar(p, 44)}<div><b>${esc(p.name)}</b><small>Hạng ${esc(r.tier)} ${starTxt(r.st, r.ms)} · ${st.xp || 0} XP</small></div>${p.id === pr.id ? '<span class="chip ok">Đang học</span>' : `<button type="button" class="btn sm soft" data-sw="${p.id}">Chuyển</button>`}${ps.length > 1 ? `<button type="button" class="btn sm ghost" data-del="${p.id}" aria-label="Xoá ${esc(p.name)}">🗑</button>` : ''}</div>`; }).join('')}
      <form class="row" id="addP" style="gap:8px;margin-top:8px"><input id="addN" placeholder="Tên người học mới" maxlength="30" style="flex:1"><button class="btn sm">＋ Thêm</button></form></div></div></details>
  </section>`;

  /* 4.2.1-beta.11: người dùng bỏ "Hành trình chinh phục" và "Thành tựu" khỏi hồ sơ (trùng với trang Thành tựu & hạng);
     ô Huy hiệu và ô Hạng ở đầu trang dẫn thẳng tới trang Thành tựu. */
  b.innerHTML = hero + goal + lvSec + frSec + acc;
  b.classList.add('lp-page');
  /* 4.2.1-beta.9: mỗi mục lớn thu gọn được (bấm tiêu đề hoặc nút ⌄), nhớ trong S.lpShut */
  { const SS = A.S(), SH = SS.lpShut && typeof SS.lpShut === 'object' ? SS.lpShut : (SS.lpShut = {});
    b.querySelectorAll('section.lp-sec[id]').forEach(sec => { const h = sec.querySelector(':scope>.lp-sh'); if (!h) return;
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'lp-tog'; bt.innerHTML = '<span class="foldc" aria-hidden="true"></span>';
      const set = shut => { sec.classList.toggle('lp-shut', shut); bt.setAttribute('aria-expanded', !shut); bt.setAttribute('aria-label', shut ? 'Mở mục' : 'Thu gọn mục'); };
      set(!!SH[sec.id]); h.appendChild(bt);
      h.addEventListener('click', e => { if (e.target.closest('a') || (e.target.closest('button') && !e.target.closest('.lp-tog'))) return; const shut = !sec.classList.contains('lp-shut'); set(shut); SH[sec.id] = shut; if (!shut) delete SH[sec.id]; A.save(); });
    }); }

  /* hành trình: cuộn tới hạng hiện tại; dải khung: giữ chỗ cuộn khi vẽ lại */
  const keepX = A._lpX; A._lpX = null;
  requestAnimationFrame(() => {
    const r = $('.lp-road', b), c = r && r.querySelector('.cur'); if (r && c) r.scrollLeft = Math.max(0, c.offsetLeft - (r.clientWidth - c.offsetWidth) / 2);
    if (r) { const w = r.parentNode, upd = () => { w.classList.toggle('atl', r.scrollLeft < 8); w.classList.toggle('atr', r.scrollLeft + r.clientWidth > r.scrollWidth - 8); }; upd(); r.addEventListener('scroll', upd, { passive: true }); }
    if (keepX) $$('.lp-fs', b).forEach((s, i) => { if (keepX[i]) s.scrollLeft = keepX[i]; });
    else $$('.lp-fs', b).forEach(s => { const on = s.querySelector('.lp-f.on'); if (on && on.offsetLeft > s.clientWidth - 40) s.scrollLeft = on.offsetLeft - 16; });
  });

  const nm = $('#anm', b);
  nm.onchange = e => { const n = e.target.value.trim(); if (n) { A.renameProfile(pr.id, n); A.paintTop(); A.toast('Đã đổi tên'); } };
  nm.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  $('#avOpen', b).onclick = () => { const d = $('#avBox', b); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#pSw', b).onclick = () => A.profileBox();
  b.addEventListener('click', e => {
    const to = e.target.closest('[data-to]');
    if (to) { const s = document.getElementById(to.dataset.to); if (s && s.classList.contains('lp-shut')) s.querySelector('.lp-sh').click(); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const x = e.target.closest('button'); if (!x || !b.contains(x)) return;
    if (x.dataset.fc) { const id = x.dataset.fc; A.S().lpfr = id; A.save(); $$('.lp-fc', b).forEach(c => { const on = c === x; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); }); $$('.lp-fp', b).forEach(q => { q.hidden = q.dataset.fp !== id; }); const fs = $(`.lp-fp[data-fp="${id}"] .lp-fs`, b); if (fs) fs.scrollLeft = 0; return; }
    if (x.dataset.rd) { const r = $('.lp-road', b); if (r) r.scrollBy({ left: +x.dataset.rd * r.clientWidth * .8, behavior: 'smooth' }); return; }
    let msg = '';
    if (x.dataset.f !== undefined) { if (x.classList.contains('lock')) return A.toast(x.dataset.why || `Khung này mở ở hạng ${A.rankName(+x.dataset.lv || 2)}. Thu thập thêm thành tựu nhé!`); if (x.dataset.f === curK) return; setAv({ f: x.dataset.f }); msg = x.dataset.f === 'none' ? 'Đã bỏ khung' : `Đã đeo khung ${x.dataset.nm || ''}`; }
    else if (x.dataset.e !== undefined && x.classList.contains('avopt')) setAv({ e: x.dataset.e });
    else if (x.dataset.c) setAv({ c: x.dataset.c });
    else if (x.dataset.bg !== undefined && x.classList.contains('bgo')) setAv({ bg: x.dataset.bg });
    else if (x.dataset.cv) setAv({ cv: x.dataset.cv });
    else if (x.dataset.fx) { const on = av().fx === 0; setAv({ fx: on ? 1 : 0 }); msg = on ? '🎊 Bìa và màu nền sẽ theo giao diện sự kiện khi có sự kiện' : 'Đã tắt: bìa và màu nền luôn theo màu bạn chọn'; }
    else return;
    if (msg) A.toast(msg);
    const op = { av: $('#avBox', b).open, bk: $('#bkBox', b).open, ps: $('#psBox', b).open };
    A._lpX = $$('.lp-fs', b).map(s => s.scrollLeft);
    A._noScroll = true; const y = scrollY;
    A.render().then(() => { const v = $('#view'); [['#avBox', op.av], ['#bkBox', op.bk], ['#psBox', op.ps]].forEach(([s, o]) => { const d = v && $(s, v); if (d) d.open = o; }); scrollTo(0, y); });
  });
  const tw = $('#toWeb', b); if (tw) tw.onclick = sendWeb;
  $('#exp', b).onclick = () => A.copyCode($('#dataTx', b));
  $('#expF', b).onclick = () => A.saveFile();
  const doImp = async t => { try { if (!(await A.confirmBox('Thay toàn bộ dữ liệu trên máy này bằng bản sao lưu?', 'Nạp'))) return; await A.importData(t); A.markBackup && A.markBackup(); A.paintTop(); A.toast('Đã nạp tiến độ'); A.render(); } catch (e) { A.toast('Mã hoặc dữ liệu không hợp lệ'); } };
  $('#imp', b).onclick = () => doImp($('#dataTx', b).value);
  $('#impF', b).onchange = e => { const f = e.target.files[0]; if (f) f.text().then(doImp); };
  b.querySelector('.plist').onclick = async e => {
    const s = e.target.closest('[data-sw]'), d = e.target.closest('[data-del]');
    if (s) { A.switchProfile(s.dataset.sw); A.paintTop(); A.render(); A.toast('Đã chuyển sang ' + A.prof().name); }
    if (d) { const p = A.profiles().find(x => x.id === d.dataset.del); if (p && await A.confirmBox(`Xoá người học “${p.name}” và toàn bộ tiến độ?`, 'Xoá')) { A.deleteProfile(p.id); A.paintTop(); A.render(); } }
  };
  $('#addP', b).onsubmit = e => { e.preventDefault(); const n = $('#addN', b).value.trim(); A.addProfile(n); A.paintTop(); A.render(); A.toast('Đã tạo ' + A.prof().name); };
});

/* hộp chọn người học: dùng ảnh đại diện + cấp bậc */
const oBox = A.profileBox;
A.profileBox = function () {
  oBox.apply(this, arguments);
  const box = $('#modal .box'); if (!box) return; const st = A.store();
  $$('[data-pid]', box).forEach(btn => { const p = A.profiles().find(x => x.id === btn.dataset.pid), w = btn.querySelector('.who'); if (p && w) w.outerHTML = A.avatar(p, 40); });
  const lk = box.querySelector('a[href="#caidat"]'); if (lk) { lk.setAttribute('href', '#taikhoan'); lk.textContent = 'Quản lý trong Hồ sơ người học'; }
};

/* Cài đặt: bỏ các mục đã chuyển sang Tài khoản */
const oRender = A.render;
A.render = async function () {
  const r = await oRender.apply(this, arguments);
  try {
    const n = (A.current || {}).name, v = $('#view');
    if (n === 'caidat' && v && !$('.toacct', v)) {
      $$('.sec', v).forEach(s => { const t = s.textContent; if (/Người học|được lưu ở đâu|Sao lưu & chuyển máy|^\s*Learner\s*$|Where is your progress saved|Backup & move device/.test(t)) { const nx = s.nextElementSibling; if (nx && nx.classList.contains('panel')) nx.remove(); s.remove(); } });
      $$('.firebox', v).forEach(x => x.remove());
      /* 4.0.0-beta.15: Cài đặt là tab riêng; Tài khoản mở từ ảnh đại diện. Dòng này chỉ đường và mở đúng menu ảnh đại diện (không dẫn thẳng tới trang Tài khoản để hai lối không trùng nhau) */
      const pb = $('.pb', v); if (pb) { pb.insertAdjacentHTML('afterbegin', `<button type="button" class="toacct" id="toAcct">${A.avatar(A.prof(), 40)}<div><b>Hồ sơ người học · ${esc(A.prof().name)}</b><small>Trình độ, huy hiệu, hạng, khung, đăng nhập & đồng bộ, sao lưu, người học: bấm ảnh đại diện ở góc trên bên phải</small></div><span aria-hidden="true">›</span></button>`); $('#toAcct', pb).onclick = () => A.acctMenu(); }
    }
    if (n === 'hoso' && v) { $$('.crumb', v).forEach(c => { if (!c.querySelector('a[href="#taikhoan"]')) c.insertAdjacentHTML('beforeend', ' <a href="#taikhoan">Hồ sơ người học</a> ›'); }); }
  } catch (e) { console.warn(e); }
  return r;
};

/* trang thành tựu & hạng. 4.1.0: thẻ hạng có huy hiệu động, lộ trình từng sao của hạng hiện tại (Tân Binh: mỗi thành tựu = 1 sao),
   thang 12 hạng có huy hiệu, thành tựu chia 5 độ hiếm Thường → Thần thoại (mỗi độ hiếm một kiểu viền); xem theo độ hiếm hoặc theo nhóm */
const fmtDay = d => /^\d{4}-\d\d-\d\d$/.test(d || '') ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : String(d || '');
/* gợi ý thành tựu dễ đạt nhất khi cùng tiến độ (người mới) */
const START = { adult: ['first', 's3', 'pf1', 'w50', 'dlg', 'ai1', 'game', 'l10', 'xp300', 'phon10', 'perfect', 'weekend', 'd10', 's7'],
  kid: ['first', 'k10', 'pf1', 's3', 'song1', 'story1', 'color1', 'kplay10', 'kai1', 'xp100', 'count5', 'abc5', 'trace10', 'pet1'] };
/* mỗi thành tựu gợi ý mở thẳng nơi làm được */
const GO = { first: 'hoc', l10: 'hoc', l50: 'hoc', perfect: 'hoc', s3: 'home', s7: 'home', s14: 'home', d10: 'home', weekend: 'home', pf1: 'home', pf3: 'home', q30: 'home', xp100: 'home', xp300: 'home', xp1000: 'home', min30: 'hoc',
  w50: 'newwords', w100: 'newwords', w300: 'newwords', rv100: 'review', fix20: 'review', k10: 'kids', kid: 'kids', k100: 'kids', dlg: 'dlg', role10: 'dlg', ai1: 'aitalk', ai5: 'aitalk', kai1: 'aitalk', kai5: 'aitalk', talk: 'aitalk',
  game: 'games', game50: 'games', kplay10: 'kplay', kplay50: 'kplay', song1: 'ksong', songs: 'ksong', story1: 'kstory', books: 'kstory', color1: 'kcolor', paint: 'kcolor', count5: 'kcount', abc5: 'kbubble', simon5: 'ksimon',
  phon10: 'phatam', pair20: 'phatam', daily7: 'daily', gram10: 'gram', lis10: 'lis', read: 'ir', sgk1: 'sgk', sgk10: 'sgk', cam1: 'cam', trace10: 'ktrace', trace26: 'ktrace', pet1: 'kpet', rec5: 'krec', puz10: 'kpuzzle', bed7: 'kbed',
  place: 'placement', explore: 'hoc', zones: 'hoc', event1: 'event', fw12: 'lehoi', writer: 'w2', sp20: 'sp26', stk8: 'ksticker' };
/* 4.1.0-beta.3: nơi làm thành tựu mới; nhiệm vụ mở trang Nhiệm vụ */
Object.assign(GO, { pf1: 'nhiemvu', pf3: 'nhiemvu', pf7: 'nhiemvu', pf14: 'nhiemvu', q30: 'nhiemvu', q100: 'nhiemvu', q300: 'nhiemvu', s21: 'nhiemvu', d50: 'nhiemvu', weekend4: 'nhiemvu',
  min20: 'hoc', min60: 'hoc', hours3: 'hoc', hours10: 'hoc', hours30: 'hoc', xp5000: 'hoc', xpday200: 'hoc', xpw500: 'nhiemvu',
  cA1: 'newwords', cA2: 'newwords', cB1: 'newwords', cB2: 'newwords', cC1: 'newwords', vq10: 'vocab', vq50: 'vocab', vq100: 'vocab', spec200: 'vocab', phr50: 'phr', colo100: 'colo', cq10: 'colo',
  rv300: 'review', rv3000: 'review', fix100: 'missdrill', perf10: 'hoc', perf50: 'hoc', gram25: 'gram', gramall: 'gram', lisall: 'lis', read10: 'read', cloze10: 'cloze', stress6: 'stress', exam10: 'exam',
  dlgall: 'dlg', role50: 'dlg', talk200: 'aitalk', ai50: 'aitalk', ailife: 'aitalk', aiexam: 'aitalk', aiall: 'aitalk', kai20: 'aitalk', pair100: 'phatam', band6: 'ir', band75: 'ir', spall: 'sp26', p2g10: 'sp26', spk10: 'spk',
  write20: 'w2', aiw10: 'w2', daily30: 'daily', daily100: 'daily', game200: 'games', event10: 'event', k50: 'kids', sgk25: 'sgk', sgk50: 'sgk', cam2: 'cam', kplay100: 'kplay', count20: 'kcount', abc20: 'kbubble',
  simon20: 'ksimon', puz100: 'kpuzzle', story10: 'kstory', song50: 'ksong', rec50: 'krec', tracelow: 'ktrace', feed100: 'kpet', bed100: 'kbed', fw50: 'lehoi' });
A.route('badges', async view => {
  A.checkBadges();
  const P = A.P(), R = A.rankOf(), T = RK(), kid = R.kid, cats = A.achCats(), set = A.achSet(), S = A.S(), vw = S.achv === 'cat' ? 'cat' : 'tier';
  const byId = new Map(set.map(x => [x[0], x])), catOf = {};
  set.forEach(x => { catOf[x[0]] = A.achIcon(x[0], kid); });
  const tierOf = id => A.achTier(id, kid), byT = [0, 1, 2, 3, 4, 5].map(t => set.filter(x => tierOf(x[0]) === t).map(x => x[0]));
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: kid ? '🏅 Thành tựu & hạng của bé' : '🏅 Thành tựu & hạng', sub: `${R.n}/${R.total} thành tựu · ✨ ${fmtE(R.exp)} · ${R.emo} Hạng ${esc(R.tier)}${R.st ? ' ' + starTxt(R.st, R.ms) : ''} · hạng ${R.lv}/${R.max}` });
  const card = id => {
    const x = byId.get(id); if (!x) return '';
    const on = P.badges[id], t = tierOf(id), M = ATIER[t], pr = on ? null : A.achProg(id, P), fx = TIERFX[t];
    const meta = on ? `<span class="adate">✓ ${esc(fmtDay(on))}</span>` : pr ? `<span class="apb"><i style="width:${Math.round(100 * pr[0] / pr[1])}%"></i></span><span class="apn">${pr[0].toLocaleString('vi')}/${pr[1].toLocaleString('vi')}</span>` : '<span class="apn">Chưa đạt</span>';
    return `<div class="ach at${t} rkm-${M[2]}${on ? ' on' : ''}" title="Thành tựu ${M[1]}"><span class="am mt${on && fx ? ' rx' + fx : ''}"><i>${catOf[id] || '🏅'}</i></span>${on ? '' : '<b class="alk" aria-label="Chưa đạt">🔒</b>'}<div><b>${esc(x[1])}</b><small>${esc(x[2])}</small><span class="ameta"><em class="atag">${tIc(t)} ${M[1]}</em>${meta}</span></div></div>`;
  };
  /* trong một độ hiếm: thành tựu đã đạt trước, rồi tới thành tựu sắp đạt */
  const ratio = id => { const g = A.achProg(id, P); return g ? g[0] / g[1] : -1; };
  const sortIds = ids => ids.filter(id => P.badges[id]).concat(ids.filter(id => !P.badges[id]).sort((p, q) => ratio(q) - ratio(p)));
  const mode = kid
    ? `<div class="amode kid"><span>🧸</span><div><b>Bộ thành tựu của bé · ${R.total} thành tựu · 5 độ hiếm · 12 hạng</b><small>Tất cả đều làm được trong khu Trẻ em: thẻ hình, truyện, bài hát, trò chơi, tập viết, thú cưng, nói chuyện với bạn AI. Chỉ tính khi bé học thật, mở xem trang không tính.</small></div></div>`
    : `<div class="amode"><span>🎓</span><div><b>Bộ thành tựu người lớn · ${R.total} thành tựu · 5 độ hiếm · 12 hạng</b><small>Chỉ tính khi bạn học thật (học bài, ôn từ, luyện nói, giữ chuỗi ngày…). Mở xem trang, chọn ảnh, đăng nhập không tính. Hồ sơ trẻ em có bộ thành tựu riêng.</small></div></div>`;
  const hero = `<section class="rkhero rkm-${R.mat}"><a class="rkhs" href="#capbac" title="Xem 12 hạng và hiệu ứng" aria-label="Xem 12 hạng và hiệu ứng">${A.rankEmblem(R.lv, 108, { fx: 2 })}</a>
    <div class="rkhm"><small>Hạng ${R.lv}/${R.max} · chặng ${esc(R.stage)}</small><h2>${esc(R.tier)} ${rkStars(R)}</h2><p class="rktt">${esc(R.title)}</p>${A.rankBars(R)}<small>${A.rankNext(R)}</small></div>
    <div class="rkhn"><b>${R.n}</b><small>/${R.total} thành tựu</small><a class="rkhe" href="#nhiemvu" title="EXP: giờ học thật + nhiệm vụ"><b>${R.exp.toLocaleString('vi')}</b><small>EXP ›</small></a></div></section>`;
  /* lộ trình từng sao của hạng hiện tại: mỗi sao cần đủ thành tựu VÀ đủ EXP; mốc nào đã đạt nhờ thành tựu nào, mốc tiếp theo nên làm gì */
  /* 4.2.1-beta.8: trang dài → mỗi phần là một khối đóng/mở (<details>), trạng thái nhớ trong S.fold */
  const FO = S.fold && typeof S.fold === 'object' ? S.fold : (S.fold = {});
  const fold = (key, def, head, body, cls) => { const o = key in FO ? !!FO[key] : def; return `<details class="fold${cls ? ' ' + cls : ''}" data-fold="${key}" data-o="${o}"${o ? ' open' : ''}><summary>${head}<span class="foldc" aria-hidden="true"></span></summary><div class="foldb">${body}</div></details>`; };
  const earned = set.filter(x => P.badges[x[0]]).sort((p, q) => String(P.badges[p[0]]).localeCompare(String(P.badges[q[0]])));
  const pri = START[kid ? 'kid' : 'adult'], pIx = id => { const i = pri.indexOf(id); return i < 0 ? 99 : i; };
  const sug = set.filter(x => !P.badges[x[0]]).map(x => [x, Math.max(0, ratio(x[0])), tierOf(x[0]), pIx(x[0])]).sort((p, q) => q[1] - p[1] || p[2] - q[2] || p[3] - q[3]).map(z => z[0]);
  const L = R.L, base = IDX(R.lv), goals = Array.from({ length: R.ms }, (_, k) => [base + k + 1, k + 1]);
  if (!R.top) goals.push([IDX(R.lv + 1), 0]);
  let si = 0, prevN = L[base].n;
  const sugItem = x => { const g = A.achProg(x[0], P), go = GO[x[0]]; return `<${go ? `a href="#${go}"` : 'div'} class="spx"><b>${esc(x[1])}</b><small>${esc(x[2])}</small>${g ? `<span class="spb"><span class="apb"><i style="width:${Math.round(100 * g[0] / g[1])}%"></i></span><span class="apn">${g[0].toLocaleString('vi')}/${g[1].toLocaleString('vi')}</span></span>` : ''}${go ? '<em>Làm ngay ›</em>' : ''}</${go ? 'a' : 'div'}>`; };
  const steps = goals.map(([gi, k]) => {
    const g = L[gi], done = R.step >= gi, cur = !done && R.step === gi - 1, okN = R.n >= g.n, okE = R.exp >= g.e; let body;
    if (done) body = earned.slice(prevN, g.n).map(x => `<span class="spg">✓ ${esc(x[1])}</span>`).join('') || '<span class="spg">✓ Đã đạt</span>';
    else {
      const have = Math.max(0, Math.min(R.n, g.n) - prevN), take = Math.max(0, g.n - Math.max(R.n, prevN)), list = sug.slice(si, si + take); si += take;
      const e0 = Math.min(R.exp, L[gi - 1].e), ep = okE ? 100 : Math.round(100 * Math.max(0, Math.min(1, (R.exp - e0) / Math.max(1, g.e - e0)))), rest = Math.max(0, g.e - R.exp);
      body = `${have && !okN ? `<span class="spg">✓ Đã có ${have}/${g.n - prevN} thành tựu của mốc này</span>` : ''}${list.map(sugItem).join('')}<a href="#nhiemvu" class="spx spxe${okE ? ' ok' : ''}"><b>✨ EXP ${R.exp.toLocaleString('vi')}/${g.e.toLocaleString('vi')}</b><small>${okE ? 'Đã đủ EXP cho mốc này' : `Còn thiếu ${fmtE(rest)}`}</small><span class="spb"><span class="apb"><i style="width:${ep}%"></i></span></span>${okE ? '' : '<em>Kiếm EXP ›</em>'}</a>`;
    }
    prevN = Math.max(prevN, g.n);
    const lab = k ? `${'★'.repeat(k)}<i>${'★'.repeat(R.ms - k)}</i>` : A.rankEmblem(R.lv + 1, 26);
    const chk = done ? '<span class="spq"><i class="ok">✓ Đã đạt</i></span>' : `<span class="spq"><i class="${okN ? 'ok' : ''}">${okN ? '✓' : '○'} ${g.n} thành tựu</i><i class="${okE ? 'ok' : ''}">${okE ? '✓' : '○'} ${fmtE(g.e)}</i></span>`;
    return `<li class="stp ${done ? 'done' : cur ? 'cur' : 'next'}"><details${cur ? ' open' : ''}><summary><span class="spi">${k ? `<span class="rkst">${lab}</span>` : lab}</span><span class="spc"><b>${k ? `${A.t('Sao', 'Star')} ${k}` : `Lên hạng ${esc(R.nx[2])}`}</b>${chk}</span><span class="foldc" aria-hidden="true"></span></summary><div class="spa">${body}</div></details></li>`;
  }).join('');
  const tb = R.lv === 1 ? ` Tân Binh: ★ = ${L[1].n} thành tựu + ${L[1].e} EXP, ★★ = ${L[2].n} + ${L[2].e} EXP, ★★★ = ${L[3].n} + ${L[3].e} EXP, lên Sắt = ${L[4].n} thành tựu + ${L[4].e} EXP.` : '';
  const sDone = Math.max(0, Math.min(R.ms, R.st || 0));
  const path = `<section class="spath">${fold('path', true, `<h2 class="hubh">⭐ Lộ trình sao · ${esc(R.tier)} <span class="mute">${sDone}/${R.ms}</span></h2>`, `<p class="small mute spin">Mỗi sao cần đủ <b>cả hai</b>: số thành tựu và EXP. ${kid ? 'Bé' : 'Bạn'} đang có <b>${R.n}</b> thành tựu · <b>${fmtE(R.exp)}</b>. Bấm từng mốc để xem cần làm gì.</p><details class="sphow"><summary>ⓘ Cách tính EXP</summary><p class="small mute">EXP = 1 EXP cho mỗi phút học thật (để treo app, ẩn app, ở trang chủ hay menu thì không tính) + EXP thưởng khi xong <a href="#nhiemvu">nhiệm vụ</a>.${tb}${R.floor > R.earned ? ' Hạng hiện tại được giữ từ bản trước để không ai bị tụt hạng; mốc tiếp theo tính theo điều kiện mới.' : ''}</p></details><ol class="sps">${steps}</ol>`, 'fdp')}</section>`;
  const ladder = `<div class="ranks">${T.map((t, i) => {
    const lv = i + 1, st = lv < R.lv ? 'ok' : lv === R.lv ? 'cur' : 'lk', g = L[IDX(lv)];
    const fr = FRAMES.filter(f => f[0] !== 'none' && frLv(f, kid) === lv);
    const sv = lv === R.lv ? rkStars(R) : lv < R.lv ? `<span class="rkst">${'★'.repeat(SPR[i])}</span>` : '';
    return `<div class="rk rkm-${t[5]} ${st}"><em class="rkstg">${esc(t[4])}</em>${A.rankEmblem(lv, 58, { fx: lv === R.lv ? 2 : lv < R.lv ? 1 : 0, lock: lv > R.lv })}<span class="rkn">${esc(t[2])}</span>${sv}<small>Hạng ${lv} · ${lv === 1 ? 'người mới bắt đầu' : `từ ${g.n} thành tựu + ${fmtE(g.e)}`}</small>${fr.length ? `<small class="rkf">🎁 Khung ${fr.map(f => esc(f[1])).join(', ')}</small>` : ''}${lv === R.lv ? `<b class="rkme">${kid ? 'Bé ở đây' : 'Bạn ở đây'}</b>` : ''}</div>`;
  }).join('')}</div>`;
  const exp = `Hạng tính theo hai điều kiện: số thành tựu ${kid ? 'bé' : 'bạn'} mở được và EXP (giờ học thật + nhiệm vụ). Vào hạng mới là 0 sao. Tân Binh → Vàng có 3 sao ★, Bạch Kim → Tinh Anh 4 sao, Cao Thủ → Huyền Thoại 5 sao; đủ sao và đủ điều kiện kế tiếp là lên hạng. Hạng càng cao càng cần nhiều thành tựu và EXP hơn, huy hiệu càng lộng lẫy (ánh kim → hào quang → tia sáng → lửa → sấm sét → vòng tinh tú). Mỗi hạng tặng một khung ảnh.`;
  /* 4.2.1-beta.9: ô ngang = nút mở/đóng, chỉ hiện danh sách của ô đang chọn (mặc định thu gọn hết), không còn danh sách dọc lặp lại */
  const selT = '', selC = '';
  const sum = `<div class="atsum" role="group" aria-label="Thành tựu theo độ hiếm">${[1, 2, 3, 4, 5].map(t => { const M = ATIER[t], L = byT[t], g = L.filter(id => P.badges[id]).length, on = selT === 't' + t; return `<button type="button" class="atc at${t} rkm-${M[2]}${L.length && g === L.length ? ' full' : ''}${on ? ' on' : ''}" data-tj="t${t}" aria-expanded="${on}" title="${M[1]}: ${M[3]}"><b class="mt${TIERFX[t] ? ' rx' + TIERFX[t] : ''}">${tIc(t)}</b><span>${M[1]}</span><em>${g}/${L.length}</em></button>`; }).join('')}</div>`;
  /* 4.2.0-beta.2: trang này từng dài ~19.000px trên điện thoại vì hiện đủ 150 thành tựu. Mỗi nhóm chỉ hiện 6 thẻ đầu
     (đã đạt trước, rồi gần đạt nhất), bấm "Xem thêm" để mở hết nhóm đó. */
  const AK = 6, limL = ids => `<div class="achs${ids.length > AK ? ' achlim' : ''}">${ids.map(card).join('')}</div>${ids.length > AK ? `<button type="button" class="btn sm soft achmore" data-more="${ids.length - AK}" aria-expanded="false">Xem thêm ${ids.length - AK} thành tựu</button>` : ''}`;
  const secT = [1, 2, 3, 4, 5].map(t => { const M = ATIER[t], L = byT[t]; if (!L.length) return '';
    return `<section class="atier at${t} rkm-${M[2]}" id="ach-t${t}" data-tp="t${t}"${selT === 't' + t ? '' : ' hidden'}><p class="atd"><b>${M[1]}</b> · ${M[3]}</p>${limL(sortIds(L))}</section>`; }).join('');
  /* 4.2.1-beta.12: theo nhóm = mỗi chuỗi một hàng 5 huy chương (Thường → Thần thoại) + thành tựu lẻ */
  const C5 = A.achCat5(), chs = kid ? 'k' : 'a';
  const chainRow = key => {
    const c = A.achChains[key], st = c[chs], got = st.filter(z => P.badges[z.id]).length, nx = st.find(z => !P.badges[z.id]), xr = nx && byId.get(nx.id), pr = nx ? A.achProg(nx.id, P) : null;
    const md = st.map(z => { const on = P.badges[z.id], M = ATIER[z.t], r = byId.get(z.id) || [z.id, '', '']; return `<button type="button" class="chd rkm-${M[2]}${on ? ' on' : ''}" data-chd="${z.id}" aria-label="${esc(TT(r[1]))}: ${esc(TT(r[2]))}${on ? ' · ✓' : ''}"><span class="mt${on && TIERFX[z.t] ? ' rx' + TIERFX[z.t] : ''}">${tIc(z.t)}</span><small>${esc(z.lab)}</small></button>`; }).join('');
    return `<div class="chr${got === 5 ? ' full' : ''}"><div class="chh"><span class="chi" aria-hidden="true">${c.ic}</span><b>${esc(c.nm)}</b><em>${got}/5</em></div><div class="chs" style="--chf:${got > 1 ? (got - 1) / 4 : 0}">${md}</div>${xr ? `<p class="chn"><span>Tiếp: <b>${esc(xr[1])}</b> · ${esc(xr[2])}</span>${pr ? `<span class="chp"><span class="apb"><i style="width:${Math.round(100 * pr[0] / pr[1])}%"></i></span><em>${pr[0].toLocaleString('vi')}/${pr[1].toLocaleString('vi')}</em></span>` : ''}</p>` : `<p class="chn chok">✓ Đã đủ 5 bậc</p>`}</div>`;
  };
  const secC = C5.map(([e, t, ks, one], i) => `<section class="atier atcp" data-tp="c${i}"${selC === 'c' + i ? '' : ' hidden'}><p class="atd"><b>${e} ${esc(t)}</b> · ${ks.length} chuỗi${one.length ? ` + ${one.length} thành tựu lẻ` : ''}</p><div class="chl">${ks.map(chainRow).join('')}</div>${one.length ? `<p class="atd atd2">Thành tựu lẻ</p><div class="achs">${sortIds(one.filter(id => byId.has(id))).map(card).join('')}</div>` : ''}</section>`).join('');
  const sumC = `<div class="atcats" role="group" aria-label="Nhóm thành tựu">${cats.map(([e, t, ids], i) => { const g = ids.filter(id => P.badges[id]).length, on = selC === 'c' + i; return `<button type="button" class="atcc${on ? ' on' : ''}${g === ids.length ? ' full' : ''}" data-tj="c${i}" aria-expanded="${on}"><span aria-hidden="true">${e}</span><b>${esc(t)}</b><em>${g}/${ids.length}</em></button>`; }).join('')}</div>`;
  const m8 = String((P.flags || {}).rk8n || '').split('|'), note8 = m8.length === 3 && (Date.now() - new Date(m8[2]).getTime()) < 14 * 864e5
    ? `<p class="achnote">ⓘ Thành tựu nay xếp thành chuỗi 5 bậc (Thường → Thần thoại). Các mốc trung gian cũ được gộp vào chuỗi nên số thành tựu đổi: <b>${m8[0]}</b> → <b>${m8[1]}</b>. Hạng và sao đã có được giữ nguyên.</p>` : '';
  b.innerHTML = `${mode}${note8}${hero}${path}
    ${fold('ladder', false, `<h2 class="hubh">🪜 12 hạng <span class="mute">${R.lv}/${R.max} · ${esc(R.tier)}</span></h2>`, `<p class="small mute rkexp">${exp}</p>${ladder}<p><a class="btn sm soft" href="#capbac">✨ Xem huy hiệu & hiệu ứng</a></p>`, 'fdh')}
    <div class="achhd"><h2 class="hubh">🏅 Thành tựu <span class="mute">${R.n}/${R.total}</span></h2><div class="achseg" role="group" aria-label="Xem thành tựu theo"><button type="button" data-achv="tier" class="${vw === 'tier' ? 'on' : ''}" aria-pressed="${vw === 'tier'}">Theo độ hiếm</button><button type="button" data-achv="cat" class="${vw === 'cat' ? 'on' : ''}" aria-pressed="${vw === 'cat'}">Theo nhóm</button></div></div>
    ${vw === 'tier' ? sum : sumC}<div id="achList" class="achl-${vw}">${vw === 'tier' ? secT : secC}</div>
    <a class="achhh" href="#huyhieu"><span aria-hidden="true">🏵</span><span><b>Huy hiệu</b><small>Huy hiệu sự kiện, giới hạn, hiếm và kỹ năng ở tab riêng (không tính vào hạng)</small></span><em>${A.limBadges(P).length + Object.keys(P.evb || {}).length} ›</em></a>`;
  b.addEventListener('toggle', e => { const d = e.target; if (!d.dataset || !d.dataset.fold) return; if (String(d.open) !== d.dataset.o) { d.dataset.o = d.open; FO[d.dataset.fold] = d.open; A.save(); } }, true);
  b.addEventListener('click', e => {
    const cd = e.target.closest('[data-chd]');
    if (cd) { const x = byId.get(cd.dataset.chd), on = P.badges[cd.dataset.chd], g = on ? null : A.achProg(cd.dataset.chd, P); if (x) A.toast(`${TT(x[1])}: ${TT(x[2])}${on ? ` · ✓ ${fmtDay(on)}` : g ? ` · ${g[0].toLocaleString('vi')}/${g[1].toLocaleString('vi')}` : ''}`); return; }
    const mo = e.target.closest('.achmore');
    if (mo) { const g = mo.previousElementSibling, op = g.classList.toggle('open'); mo.setAttribute('aria-expanded', op); mo.textContent = op ? 'Thu gọn' : `Xem thêm ${mo.dataset.more} thành tựu`; if (!op) g.scrollIntoView({ block: 'nearest' }); return; }
    const v = e.target.closest('[data-achv]'), j = e.target.closest('[data-tj]');
    if (v && v.dataset.achv !== vw) { S.achv = v.dataset.achv; A.save(); A._noScroll = true; const y = scrollY; A.render().then(() => scrollTo(0, y)); }
    if (j) {
      const key = j.dataset.tj, op = !j.classList.contains('on');
      b.querySelectorAll('[data-tj]').forEach(x => { const m = op && x === j; x.classList.toggle('on', m); x.setAttribute('aria-expanded', m); });
      b.querySelectorAll('#achList [data-tp]').forEach(x => { x.hidden = !(op && x.dataset.tp === key); });
      if (op) { const s = b.querySelector(`#achList [data-tp="${key}"]`); if (s && s.getBoundingClientRect().top > innerHeight - 120) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
  });
});
/* 4.2.1-beta.12: tab "Huy hiệu" riêng = đồ sưu tầm KHÔNG tính vào hạng (huy hiệu sự kiện, giới hạn tháng, chiến công hiếm, thử thách hiếm, nỗ lực EXP, kỹ năng).
   "Thành tựu" (tính vào hạng) ở #badges. */
A.route('huyhieu', async view => {
  try { rareCheck(A.P()); } catch (e) { }
  const P = A.P(), kid = A.achMode(P) === 'kid', lbs = A.limBadges(P), lbOn = new Set(lbs.map(x => x.id)), mons = lbs.filter(x => x.id[0] === 'm' && !FR_RARE.some(f => f[2] === x.id));
  const evb = Object.keys(P.evb || {}).sort((a, c) => (+P.evb[c] || 0) - (+P.evb[a] || 0)), evi = A.evInfo2 || (id => ({ ic: '🎊', n: id, y: '' }));
  const tot = lbs.length + evb.length;
  const b = A.page(view, { crumbs: [['home', 'Hôm nay']], title: '🏵 Huy hiệu', sub: `${tot} huy hiệu · không tính vào hạng` });
  const lbCard = (ic, n, d, on, r) => `<div class="lbc${on ? ' on' : ''}${r ? ' r' + r : ''}"><span class="lbi" aria-hidden="true">${on ? ic : '🔒'}</span><b>${esc(n)}</b><small>${esc(d)}</small></div>`;
  const sec = (h, n, body) => `<section class="hhs"><h2 class="hubh">${h} <span class="mute">${n}</span></h2>${body}</section>`;
  b.innerHTML = `<p class="small mute hhi">Huy hiệu là đồ sưu tầm: nhận được qua sự kiện, nhiệm vụ tháng và chiến công hiếm, <b>không tính vào hạng</b>. Thành tựu tính vào hạng ở <a href="#badges">trang Thành tựu</a>.</p>
    ${sec('🎊 Huy hiệu sự kiện', evb.length, evb.length ? `<div class="lbg">${evb.map(id => { const F = evi(id); return lbCard(F.ic, F.n, F.y ? String(F.y) : 'Sự kiện', true, 3); }).join('')}</div>` : `<p class="small mute">${kid ? 'Bé chưa có huy hiệu sự kiện nào.' : 'Bạn chưa có huy hiệu sự kiện nào.'} Làm đủ nhiệm vụ của một <a href="#event">sự kiện</a> để nhận.</p>`)}
    ${sec('🗓 Huy hiệu tháng', mons.length, `<div class="lbg">${mons.map(x => lbCard(x.ic, x.n, x.d, true, 4)).join('')}${mons.length ? '' : lbCard('🗓', 'Huy hiệu tháng', 'Xong đủ nhiệm vụ tháng để nhận huy hiệu của tháng đó (mỗi tháng một huy hiệu)', false, 4)}</div>`)}
    ${sec('💎 Chiến công hiếm', FR_RARE.filter(f => lbOn.has(f[2])).length + '/' + FR_RARE.length, `<div class="lbg">${FR_RARE.map(f => lbCard(f[4], f[1], f[6], lbOn.has(f[2]), f[5])).join('')}</div>`)}
    ${sec('⛰ Thử thách hiếm', FR_CH.filter(f => lbOn.has(f[2])).length + '/' + FR_CH.length, `<p class="small mute">Bậc III của mỗi thử thách ở <a href="#nhiemvu">Nhiệm vụ › Hiếm</a>.</p><div class="lbg">${FR_CH.map(f => lbCard(f[4], f[1], f[6], lbOn.has(f[2]), f[5])).join('')}</div>`)}
    ${sec('✨ Nỗ lực EXP', FR_EFF.filter(f => lbOn.has(f[2])).length + '/' + FR_EFF.length, `<div class="lbg">${FR_EFF.map(f => lbCard(f[4], f[1], `Đạt ${(kid ? f[6] / 2 : f[6]).toLocaleString('vi')} EXP`, lbOn.has(f[2]), f[5])).join('')}</div>`)}
    ${sec('🎯 Kỹ năng trong ngày', SK.filter(f => lbOn.has(f[0])).length + '/' + SK.length, `<div class="lbg">${SK.map(f => lbCard(f[1], f[2], f[3], lbOn.has(f[0]), 4)).join('')}</div>`)}
    <p class="small mute">Mỗi huy hiệu giới hạn đi kèm một khung ảnh bản giới hạn, đeo ở <a href="#taikhoan">Hồ sơ người học</a>.</p>`;
});
/* 4.2.1-beta.3: nơi làm 110 thành tựu mới */
NEW5.forEach(([id, , , , , , , g]) => { if (GO[id]) return; const R = [[/^(rv|fix)/, 'review'], [/^vq/, 'vocab'], [/^phr/, 'phr'], [/^(colo|cq)/, 'colo'], [/^gram/, 'gram'], [/^lis/, 'lis'], [/^(dlg|role)/, 'dlg'],
  [/^(talk|ai\d|kai)/, 'aitalk'], [/^ai/, 'aitalk'], [/^(pair|phon)/, 'phatam'], [/^ir/, 'ir'], [/^sp\d/, 'sp26'], [/^(write|aiw)/, 'w2'], [/^game/, 'games'], [/^event/, 'event'], [/^fw/, 'lehoi'],
  [/^k\d/, 'kids'], [/^sgk/, 'sgk'], [/^story/, 'kstory'], [/^song/, 'ksong'], [/^rec/, 'krec'], [/^kplay/, 'kplay'], [/^puz/, 'kpuzzle'], [/^feed/, 'kpet'], [/^color/, 'kcolor'], [/^count/, 'kcount'], [/^abc/, 'kbubble'], [/^print/, 'kprint'],
  [/^w\d/, 'newwords'], [/^(spec)/, 'vocab']].find(([re]) => re.test(id)); GO[id] = R ? R[1] : g === 'q' || g === 's' ? 'nhiemvu' : 'hoc'; });
/* chuyển đổi thành tựu cũ cho mọi hồ sơ trên máy ngay lần vẽ đầu */
let migDone = false;
const oRender2 = A.render;
Object.assign(GO, CHGO); /* 4.2.1-beta.12: mỗi mốc của chuỗi mở cùng trang */
A.render = async function () { if (!migDone) { migDone = true; migrateAll(); } return oRender2.apply(this, arguments); };
/* 4.2.1-beta.10: thẻ chào ở trang chủ là thẻ hồ sơ (học từ HanyuPro 2.1.0): ảnh đại diện có khung, hạng + sao, việc còn thiếu để lên sao,
   chuỗi ngày / thành tựu / EXP / từ đã thuộc và 3 thành tựu lớn nhất (độ hiếm cao nhất, mới nhất trước). Chỉ thêm vào thẻ sẵn có
   (vòng XP hôm nay, nút bước kế tiếp, Học tiếp giữ nguyên) nên các module khác vẫn gắn vào .hero như cũ. */
function homePro() {
  const v = $('#view'), hero = v && $('.hero', v); if (!hero || hero.classList.contains('hpro2')) return;
  const main = hero.firstElementChild, gr = main && main.querySelector(':scope>p'), h1 = main && main.querySelector(':scope>h1'); if (!gr || !h1) return;
  const P = A.P(), pr = A.prof(), R = A.rankOf();
  const stars = R.top && R.st >= R.ms ? '✦'.repeat(R.ms) : '★'.repeat(R.st) + `<i>${'★'.repeat(Math.max(0, R.ms - R.st))}</i>`;
  hero.classList.add('hpro2', 'hpro3', 'rkm-' + R.mat);
  const top = document.createElement('div'); top.className = 'hpx';
  /* 4.2.1-beta.12 (người dùng): bỏ hình hạng ở góc ảnh đại diện trên thẻ này (hạng đã có ở chip ngay bên cạnh) */
  top.innerHTML = `<a class="hpx-av" href="#taikhoan" aria-label="Hồ sơ người học">${A.avatar(pr, 68)}</a><div class="hpx-id"></div>`;
  main.insertBefore(top, gr);
  const id = $('.hpx-id', top); id.appendChild(gr); id.appendChild(h1);
  id.insertAdjacentHTML('beforeend', `<a class="hpx-rk" href="#badges" title="Thành tựu & hạng">${A.rankEmblem(R.lv, 24)}<b>${esc(R.tier)}</b><span class="hpx-sr">${stars}</span></a><small class="hpx-nx">${A.rankNext(R)}</small>`);
  /* dòng phụ cạnh vòng XP: bỏ "Chuỗi · Hạng" (đã có ở thẻ) và giữ dòng trình độ */
  const sub = $('.goal .mute', hero);
  if (sub) { const br = sub.querySelector('br'); if (br) { while (sub.firstChild && sub.firstChild !== br) sub.removeChild(sub.firstChild); br.remove(); } }
  const stat = (h, ic, n, lab) => `<a href="#${h}"><b><span aria-hidden="true">${ic}</span> ${n}</b><small>${lab}</small></a>`;
  const side = document.createElement('div'); side.className = 'hpx-side';
  side.innerHTML = `<div class="hpx-st">${stat('goals', '🔥', A.streak(), 'ngày liền')}${stat('badges', '🏅', `${R.n}<small>/${R.total}</small>`, 'thành tựu')}${stat('nhiemvu', '✨', R.exp.toLocaleString('vi'), 'EXP')}${stat('progress', '📚', A.knownCount(P).toLocaleString('vi'), 'từ đã thuộc')}</div>${pinRow(P)}`;
  hero.insertBefore(side, main.nextSibling);
  homeLayout(v);
}
/* ---------- 4.2.1-beta.12: 3 ô trưng bày trên thẻ trang chủ (thay "Thành tựu lớn nhất"): chủ hồ sơ tự gắn thành tựu hoặc huy hiệu đã đạt ----------
   P.pin = "a:<id>|l:<id>|e:<id>" (chuỗi: bản lưu sau thắng khi đồng bộ), ô trống = rỗng. a = thành tựu, l = huy hiệu giới hạn, e = huy hiệu sự kiện. */
const pinsOf = P => { const a = String(P.pin || '').split('|'); return [0, 1, 2].map(i => a[i] || ''); };
const pinItems = P => {
  const kid = A.achMode(P) === 'kid', set = A.achSet(P), out = [];
  set.filter(x => P.badges[x[0]]).sort((p, q) => A.achTier(q[0], kid) - A.achTier(p[0], kid) || String(P.badges[q[0]]).localeCompare(String(P.badges[p[0]]))).forEach(x => { const t = A.achTier(x[0], kid); out.push({ k: 'a:' + x[0], g: 'a', ic: A.achIcon(x[0], kid), n: x[1], d: x[2], t, r: 'r' + t }); });
  A.limBadges(P).forEach(x => out.push({ k: 'l:' + x.id, g: 'l', ic: x.ic, n: x.n, d: x.d, t: x.r || 4, r: 'r' + (x.r || 4) }));
  Object.keys(P.evb || {}).forEach(id => { const F = A.evInfo2 ? A.evInfo2(id) : { ic: '🎊', n: id, y: '' }; out.push({ k: 'e:' + id, g: 'e', ic: F.ic, n: F.n, d: `Huy hiệu sự kiện ${F.y || ''}`.trim(), t: 3, r: 'r3' }); });
  return out;
};
const pinRow = P => {
  const M = new Map(pinItems(P).map(x => [x.k, x])), ps = pinsOf(P);
  return `<div class="hpp" aria-label="Trưng bày">${ps.map((k, i) => { const x = M.get(k);
    return x ? `<button type="button" class="hpp-s on rkm-${x.r}" data-pin="${i}" title="${esc(x.n)} · ${esc(x.d)}"><span class="lp-mi mt${TIERFX[x.t] ? ' rx' + TIERFX[x.t] : ''}">${x.ic}</span><small>${esc(x.n)}</small></button>`
      : `<button type="button" class="hpp-s" data-pin="${i}" aria-label="Ô trưng bày trống: chọn thành tựu hoặc huy hiệu"><span class="hpp-e" aria-hidden="true">+</span><small>Trưng bày</small></button>`; }).join('')}</div>`;
};
const pinClose = () => { const m = $('#pinPk'); if (m) m.remove(); };
const pinOpen = i => {
  const P = A.P(), items = pinItems(P), ps = pinsOf(P), cur = ps[i];
  pinClose();
  const m = document.createElement('div'); m.id = 'pinPk'; m.className = 'pinpk'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Chọn để trưng bày');
  const it = x => { const j = ps.indexOf(x.k); return `<button type="button" class="pinit rkm-${x.r}${x.k === cur ? ' cur' : ''}" data-pv="${esc(x.k)}"><span class="lp-mi mt">${x.ic}</span><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span>${j >= 0 ? `<em>${x.k === cur ? 'Đang ở ô này' : `Ô ${j + 1}`}</em>` : ''}</button>`; };
  const grp = (g, h) => { const L = items.filter(x => x.g === g || (g === 'b' && x.g !== 'a')); return L.length ? `<p class="pinh">${h} · ${L.length}</p>${L.map(it).join('')}` : ''; };
  m.innerHTML = `<div class="pinc"><div class="pint"><b>Ô trưng bày ${i + 1}</b><button type="button" class="pinx" data-px aria-label="Đóng">✕</button></div>
    <p class="small mute">${A.achMode(P) === 'kid' ? 'Chọn một thành tựu hoặc huy hiệu bé đã đạt để khoe trên trang chủ.' : 'Chọn một thành tựu hoặc huy hiệu bạn đã đạt để khoe trên trang chủ.'}</p>
    ${cur ? '<button type="button" class="btn sm soft pinclr" data-pv="">Bỏ trống ô này</button>' : ''}
    <div class="pinl">${items.length ? grp('a', '🏅 Thành tựu') + grp('b', '🏵 Huy hiệu') : `<p class="small mute">Chưa có thành tựu hay huy hiệu nào. <a href="#badges">Xem thành tựu cần làm</a></p>`}</div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('[data-px]') || e.target.closest('a')) { pinClose(); return; }
    const b = e.target.closest('[data-pv]'); if (!b) return;
    const v = b.dataset.pv, a = pinsOf(A.P()), j = v ? a.indexOf(v) : -1;
    if (j >= 0 && j !== i) a[j] = a[i]; /* đã ở ô khác: đổi chỗ hai ô */
    a[i] = v; A.P().pin = a.join('|'); A.save(); pinClose();
    A.toast(v ? '📌 Đã gắn vào ô trưng bày' : 'Đã bỏ trống ô trưng bày');
    if ((A.current || {}).name === 'home') { A._noScroll = true; A.render(); }
  });
  setTimeout(() => { const f = m.querySelector('.pinit.cur, .pinit, .pinx'); if (f) f.focus({ preventScroll: true }); }, 30);
};
document.addEventListener('click', e => { const s = e.target.closest('.hpp [data-pin]'); if (s) pinOpen(+s.dataset.pin); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') pinClose(); });
window.addEventListener('hashchange', pinClose);
A.pinsOf = pinsOf;
/* ---------- 4.2.1-beta.12: trang chủ gọn (người dùng): Luyện thêm gọn lại, Khu học chỉ còn tiêu đề và nằm dưới Luyện thêm ---------- */
function homeLayout(v) {
  v.classList.add('hlay');
  const pr = $('.playrow', v), zn = $('.zones', v); if (!pr || !zn) return;
  const ph = pr.previousElementSibling && pr.previousElementSibling.matches('h2.hubh') ? pr.previousElementSibling : null;
  const zh = zn.previousElementSibling && zn.previousElementSibling.matches('h2.hubh') ? zn.previousElementSibling : null;
  const ze = zn.nextElementSibling && zn.nextElementSibling.matches('.zedit') ? zn.nextElementSibling : null;
  const after = pr; [zh, zn, ze].filter(Boolean).reverse().forEach(x => after.insertAdjacentElement('afterend', x));
  if (ph) ph.classList.add('hh2'); if (zh) zh.classList.add('hh2');
  /* thẻ khu học chỉ còn tiêu đề: giữ 1 biểu tượng */
  $$('.zcard .zemo', zn).forEach(e => { const t = e.textContent; let f = t; try { f = [...new Intl.Segmenter().segment(t)][0].segment; } catch (x) { f = Array.from(t)[0] || ''; } e.textContent = f; });
  /* "đổi khu học" lên cạnh tiêu đề Khu học */
  if (zh && ze && !zh.querySelector('a')) { const a = ze.querySelector('a'); if (a) { const c = a.cloneNode(true); c.className = 'hh2a'; zh.appendChild(c); ze.hidden = true; } }
}
const oRender3 = A.render;
A.render = async function () { const r = await oRender3.apply(this, arguments); try { if ((A.current || {}).name === 'home') homePro(); } catch (e) { console.warn(e); } return r; };
setTimeout(applyBg, 0);
if (A.channel) setTimeout(() => { try { if ((A.seededFromMain || A.mergedFromMain) && !localStorage.getItem('lingoengo.betaseen')) { localStorage.setItem('lingoengo.betaseen', '1'); A.toast('Bản BETA dùng chung tiến độ với bản chính. Đăng nhập cùng tài khoản là đồng bộ trên mọi máy.'); } } catch (e) { } }, 1800);
})();
