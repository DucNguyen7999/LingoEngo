/* 4.1.0: hạng mới theo thành tựu — 12 hạng Tân Binh → Sắt → Đồng → Bạc → Vàng → Bạch Kim → Lục Bảo → Kim Cương → Tinh Anh → Cao Thủ → Đại Cao Thủ → Huyền Thoại.
   Mỗi hạng một huy hiệu vẽ bằng SVG (chất liệu, hình khiên, đá quý, cánh, vòng nguyệt quế, vương miện) và hiệu ứng riêng tăng dần theo hạng:
   ánh kim lướt · hào quang · tia sáng xoay · lấp lánh · hạt bay · vòng quỹ đạo · lửa · sấm sét · vòng tinh tú.
   Huy hiệu nhỏ (dưới 34px) là bản tĩnh, gọn: dùng ở góc ảnh đại diện và chip hạng. */
(function () {
'use strict';
const A = window.App, esc = A.esc || (s => String(s));

/* [số thành tựu để vào hạng (bộ người lớn; mốc thật theo từng bộ + EXP ở v-acct.js A.rankLadder), emoji (cho chữ thuần: thông báo, ảnh Bảng khen), tên hạng, danh hiệu, chặng, chất liệu] */
const RANKS = [
  [0, '🔰', 'Tân Binh', 'Bước Đầu Hành Trình', 'Khởi đầu', 'wood'],
  [4, '⚙️', 'Sắt', 'Sắt Thép Tôi Luyện', 'Khởi đầu', 'iron'],
  [10, '🥉', 'Đồng', 'Đồng Kiên Cường', 'Khởi đầu', 'bronze'],
  [17, '🥈', 'Bạc', 'Bạc Lấp Lánh', 'Vững bước', 'silver'],
  [25, '🥇', 'Vàng', 'Vàng Rực Rỡ', 'Vững bước', 'gold'],
  [34, '💠', 'Bạch Kim', 'Bạch Kim Vĩnh Cửu', 'Vững bước', 'plat'],
  [44, '❇️', 'Lục Bảo', 'Lục Bảo Huyền Bí', 'Bứt phá', 'emerald'],
  [56, '💎', 'Kim Cương', 'Kim Cương Bất Diệt', 'Bứt phá', 'diamond'],
  [69, '⚜️', 'Tinh Anh', 'Tinh Anh Vô Song', 'Bứt phá', 'elite'],
  [83, '🔥', 'Cao Thủ', 'Cao Thủ Thượng Thừa', 'Tinh hoa', 'master'],
  [98, '⚡', 'Đại Cao Thủ', 'Đại Cao Thủ Vô Địch', 'Tinh hoa', 'grand'],
  [115, '👑', 'Huyền Thoại', 'Huyền Thoại Bất Tử', 'Tinh hoa', 'legend']];
/* hiệu ứng của từng hạng (bản đầy đủ) — mô tả hiện ở trang 12 hạng */
const FXN = ['Huy hiệu gỗ mộc mạc, mầm non đang lớn', 'Thép tôi có đinh tán, ánh kim lướt qua', 'Khiên đồng hai vạch, vòng nguyệt quế, toả ấm',
  'Đôi cánh bạc nhỏ, hào quang trắng, lấp lánh', 'Khiên vương miện vàng, hồng ngọc, tia sáng xoay', 'Pha lê bạch kim, cánh lớn, hào quang xanh ngọc',
  'Ngọc lục bảo cắt bậc, hạt sáng bay lên', 'Kim cương băng giá, cánh pha lê, lấp lánh cầu vồng', 'Thạch anh tím, vương miện, vòng quỹ đạo',
  'Khiên gai rực lửa, tàn lửa bay', 'Hoàng kim sấm sét, kiếm chéo, tia chớp', 'Vòng tinh tú cầu vồng, đôi cánh thần, vương miện ngọc'];
const STAGES = [['Khởi đầu', 'Làm quen, tạo thói quen'], ['Vững bước', 'Học đều, kiến thức chắc dần'], ['Bứt phá', 'Vượt khó, nâng trình rõ rệt'], ['Tinh hoa', 'Dành cho người bền bỉ nhất']];
A.RANKS = RANKS; A.RANK_FX = FXN; A.RANK_STAGES = STAGES;

/* ---------- bảng màu chất liệu ---------- */
const PAL = {
  wood: { r: ['#f6dcb4', '#d39a5b', '#8a5526', '#5c3414'], f: ['#a06a36', '#4a2a10'], g: ['#d3f9d8', '#51cf66', '#2b8a3e'], w: ['#e9c08a', '#8a5526'] },
  iron: { r: ['#f8f9fa', '#b8c2cc', '#5f6b77', '#2f353b'], f: ['#5b6670', '#1d2328'], g: ['#e7f5ff', '#91a7ff', '#3b5bdb'], w: ['#e9ecef', '#868e96'] },
  bronze: { r: ['#ffe8cc', '#e6a065', '#9a5522', '#5e3010'], f: ['#8a4614', '#341603'], g: ['#fff3bf', '#fab005', '#d9480f'], w: ['#f5c08a', '#a85b23'] },
  silver: { r: ['#ffffff', '#dfe5ec', '#93a0af', '#4f5a67'], f: ['#2f5a91', '#102240'], g: ['#e7f5ff', '#4dabf7', '#1864ab'], w: ['#ffffff', '#a3b0bf'] },
  gold: { r: ['#fffbe0', '#ffd43b', '#c48a0c', '#6e4900'], f: ['#b0202f', '#45060e'], g: ['#ffe3e3', '#ff6b6b', '#b8232a'], w: ['#fff3bf', '#e0a200'] },
  plat: { r: ['#f4fffc', '#bdf3e8', '#4bb3a8', '#1b625b'], f: ['#0f6170', '#04262d'], g: ['#e6fcf5', '#63e6be', '#0c8599'], w: ['#ffffff', '#8fe3d6'] },
  emerald: { r: ['#fff6d5', '#f0cf6e', '#a87b00', '#5a4100'], f: ['#0e6a40', '#03200f'], g: ['#e6fcf5', '#40c057', '#0b5e2a'], w: ['#e9fbe9', '#37b24d'] },
  diamond: { r: ['#ffffff', '#dcf2ff', '#7cc0ef', '#2f6f9f'], f: ['#1d4c80', '#071731'], g: ['#ffffff', '#c5e8ff', '#5fb4f0'], w: ['#ffffff', '#b2dcff'] },
  elite: { r: ['#fbf7ff', '#cdb6ff', '#7448e0', '#35188a'], f: ['#3a1380', '#10042a'], g: ['#f8f0ff', '#b197fc', '#5f3dc4'], w: ['#f3f0ff', '#9775fa'] },
  master: { r: ['#fff3db', '#ffb84d', '#d9480f', '#7a1804'], f: ['#7a1010', '#220303'], g: ['#fff0f0', '#ff5c5c', '#a8141c'], w: ['#ffe066', '#f76707'] },
  grand: { r: ['#fffbea', '#ffd84d', '#d68f00', '#6e4400'], f: ['#123266', '#030b1d'], g: ['#f0fdff', '#66d9e8', '#1864ab'], w: ['#fff9db', '#f2a900'] },
  legend: { r: ['#ffffff', '#ffe27a', '#e0559c', '#5b2fc0'], f: ['#3a0f6b', '#060117'], g: ['#ffffff', '#d0bfff', '#7048e8'], w: ['#ffffff', '#c8b6ff'] }
};
const MATS = Object.keys(PAL);

/* ---------- hình học ---------- */
const n1 = v => Math.round(v * 10) / 10;
const P = a => a.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ');
const rad = d => d * Math.PI / 180;
const ngon = (cx, cy, r, n, rot = -90) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(rad(rot + i * 360 / n)), cy + r * Math.sin(rad(rot + i * 360 / n))]);
const starP = (cx, cy, R, r, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = rad(rot + i * 180 / n), q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
const poly = a => 'M' + P(a).replace(/ /g, 'L') + 'Z';
const CY = 62;
/* hình khiên của từng hạng (đường viền ngoài) */
const SHAPE = [
  'M26,62a34,34 0 1,0 68,0a34,34 0 1,0 -68,0Z',
  poly(ngon(60, CY, 38, 6, -90)),
  'M60,24C70,27 82,28 90,26L90,58C90,79 77,93 60,101C43,93 30,79 30,58L30,26C38,28 50,27 60,24Z',
  'M60,21L72,27L90,25L90,58C90,80 76,94 60,102C44,94 30,80 30,58L30,25L48,27Z',
  'M30,31L42,25L51,31L60,20L69,31L78,25L90,31L90,59C90,81 76,95 60,103C44,95 30,81 30,59Z',
  poly([[60, 17], [89, 31], [89, 71], [60, 105], [31, 71], [31, 31]]),
  poly([[46, 21], [74, 21], [92, 39], [92, 83], [74, 101], [46, 101], [28, 83], [28, 39]]),
  poly([[42, 26], [78, 26], [97, 47], [60, 106], [23, 47]]),
  'M60,19C66,27 74,29 84,27C88,26 92,23 95,18C96,30 93,36 90,41L90,60C90,82 76,96 60,104C44,96 30,82 30,60L30,41C27,36 24,30 25,18C28,23 32,26 36,27C46,29 54,27 60,19Z',
  'M60,12L67,26L78,18L80,30L92,28L89,41L92,60C91,82 77,96 60,105C43,96 29,82 28,60L31,41L28,28L40,30L42,18L53,26Z',
  'M60,15L76,23L97,19L95,44C97,72 83,94 60,106C37,94 23,72 25,44L23,19L44,23Z',
  poly(starP(60, 61, 47, 36, 8, -90))];
/* bản nhỏ: khung nhìn ôm sát khiên */
const MINIVB = ['24 26 72 72', '20 22 80 80', '24 21 72 82', '24 19 72 85', '24 18 72 87', '25 15 70 92', '22 19 76 84', '20 24 80 84', '22 16 76 90', '25 10 70 97', '20 13 80 95', '12 12 96 98'];

/* ---------- lớp hình ---------- */
const g = (m, k) => `url(#rke-${m}-${k})`;
const inner = (lv, s = 0.78) => `transform="translate(60 ${CY}) scale(${s}) translate(-60 -${CY})"`;
/* lông vũ: neo (ax, ay), góc (độ, trục x, y hướng xuống), dài, nửa bề rộng */
const feather = (ax, ay, deg, L, w) => {
  const a = rad(deg), tx = ax + L * Math.cos(a), ty = ay + L * Math.sin(a), nx = -Math.sin(a), ny = Math.cos(a), mx = ax + (tx - ax) * 0.55, my = ay + (ty - ay) * 0.55;
  return `M${n1(ax)},${n1(ay)}Q${n1(mx + nx * w)},${n1(my + ny * w)} ${n1(tx)},${n1(ty)}Q${n1(mx - nx * w * 0.55)},${n1(my - ny * w * 0.55)} ${n1(ax)},${n1(ay)}Z`;
};
/* cánh phải (vẽ rồi lật sang trái): danh sách [góc, dài, rộng]; ax/ay = điểm neo dưới mép khiên */
const wing = (m, list, ax = 80, ay = 60, op = 1, cls = '') => {
  const right = list.map(([d, L, w]) => `<path d="${feather(ax, ay, d, L, w)}"/>`).join('');
  const st = `fill="${g(m, 'w')}" stroke="${PAL[m].r[3]}" stroke-width="1" stroke-opacity=".55" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}`;
  return `<g class="wg${cls ? ' ' + cls : ''}" ${st}><g>${right}</g><g transform="translate(120 0) scale(-1 1)">${right}</g></g>`;
};
/* cánh pha lê (Kim Cương): mảnh tam giác */
const shard = (ax, ay, deg, L, w) => { const a = rad(deg), nx = -Math.sin(a), ny = Math.cos(a); return poly([[ax + nx * w, ay + ny * w], [ax + L * Math.cos(a), ay + L * Math.sin(a)], [ax - nx * w, ay - ny * w]]); };
const crystalWings = (m, list, ax = 80, ay = 58) => { const right = list.map(([d, L, w]) => `<path d="${shard(ax, ay, d, L, w)}"/>`).join(''); return `<g class="wg" fill="${g(m, 'w')}" stroke="#ffffff" stroke-width=".8" stroke-opacity=".9" stroke-linejoin="round"><g>${right}</g><g transform="translate(120 0) scale(-1 1)">${right}</g></g>`; };
/* vòng nguyệt quế: 2 nhánh cong ôm đáy khiên */
const laurel = (col1, col2, y0 = 104, top = 52, spread = 36) => {
  const bz = (t, p0, p1, p2) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
  const p0 = [56, y0], p1 = [60 - spread - 4, y0 - 4], p2 = [60 - spread + 2, top];
  let leaves = '';
  for (let i = 1; i <= 7; i++) {
    const t = i / 8, [x, y] = bz(t, p0, p1, p2), [x2, y2] = bz(t + 0.01, p0, p1, p2), ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI, side = i % 2 ? -1 : 1;
    leaves += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="6.2" ry="2.5" transform="rotate(${n1(ang + side * 38)} ${n1(x)} ${n1(y)}) translate(${side * 3.2} 0)"/>`;
  }
  const stem = `<path d="M${P([p0]).replace(',', ',')}Q${P([p1])} ${P([p2])}" fill="none" stroke="${col2}" stroke-width="1.6" stroke-linecap="round"/>`;
  const one = `${stem}<g fill="${col1}" stroke="${col2}" stroke-width=".7">${leaves}</g>`;
  return `<g class="lr">${one}<g transform="translate(120 0) scale(-1 1)">${one}</g></g>`;
};
/* vương miện: n mũi (3 hoặc 5), đáy ở y = by */
const crown = (m, n, by, w, h, gem) => {
  const x0 = 60 - w / 2, x1 = 60 + w / 2, pts = [[x0, by]];
  const tips = n === 5 ? [[x0, by - h * 0.62], [x0 + w * 0.17, by - h * 0.42], [x0 + w * 0.3, by - h * 0.86], [x0 + w * 0.4, by - h * 0.55], [60, by - h], [x1 - w * 0.4, by - h * 0.55], [x1 - w * 0.3, by - h * 0.86], [x1 - w * 0.17, by - h * 0.42], [x1, by - h * 0.62]]
    : [[x0, by - h * 0.68], [x0 + w * 0.25, by - h * 0.38], [60, by - h], [x1 - w * 0.25, by - h * 0.38], [x1, by - h * 0.68]];
  tips.forEach(p => pts.push(p)); pts.push([x1, by]);
  const balls = tips.filter((p, i) => i % 2 === 0).map(p => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(w * 0.05)}" fill="${gem || '#fff'}" stroke="${PAL[m].r[3]}" stroke-width=".6"/>`).join('');
  return `<g class="cr"><path d="${poly(pts)}" fill="${g(m, 'r')}" stroke="${PAL[m].r[3]}" stroke-width="1.1" stroke-linejoin="round"/><rect x="${n1(x0)}" y="${n1(by - 3.4)}" width="${n1(w)}" height="4.6" rx="1.4" fill="${g(m, 'r')}" stroke="${PAL[m].r[3]}" stroke-width=".9"/>${balls}<circle cx="60" cy="${n1(by - 1.1)}" r="2.2" fill="${gem || g(m, 'g')}" stroke="${PAL[m].r[3]}" stroke-width=".5"/></g>`;
};
const facetGem = (m, pts, cx, cy) => {
  const lines = pts.map(p => `M${n1(cx)},${n1(cy)}L${n1(p[0])},${n1(p[1])}`).join('');
  const inr = pts.map(p => [cx + (p[0] - cx) * 0.5, cy + (p[1] - cy) * 0.5]);
  return `<path d="${poly(pts)}" fill="${g(m, 'g')}" stroke="${PAL[m].g[2]}" stroke-width="1.2" stroke-linejoin="round"/><path d="${lines}" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/><path d="${poly(inr)}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/><ellipse cx="${n1(cx - 4)}" cy="${n1(cy - 5)}" rx="3.6" ry="2.2" fill="#fff" opacity=".7" transform="rotate(-30 ${n1(cx - 4)} ${n1(cy - 5)})"/>`;
};
const chevron = (m, y, h = 8) => `<path d="M41,${y + 14} L60,${y} L79,${y + 14} L79,${y + 14 + h} L60,${y + h} L41,${y + 14 + h} Z" fill="${g(m, 'r')}" stroke="${PAL[m].r[3]}" stroke-width="1" stroke-linejoin="round"/>`;
const flameP = (cx, by, h, w) => `M${n1(cx - w)},${n1(by)}C${n1(cx - w)},${n1(by - h * 0.45)} ${n1(cx - w * 0.15)},${n1(by - h * 0.55)} ${n1(cx)},${n1(by - h)}C${n1(cx + w * 0.15)},${n1(by - h * 0.55)} ${n1(cx + w)},${n1(by - h * 0.45)} ${n1(cx + w)},${n1(by)}Z`;
const bolt = (x, y, s = 1) => `M${n1(x + 4 * s)},${n1(y)}L${n1(x - 6 * s)},${n1(y + 18 * s)}L${n1(x + 1 * s)},${n1(y + 18 * s)}L${n1(x - 4 * s)},${n1(y + 34 * s)}L${n1(x + 10 * s)},${n1(y + 12 * s)}L${n1(x + 2 * s)},${n1(y + 12 * s)}L${n1(x + 8 * s)},${n1(y)}Z`;
const sword = (rot) => `<g transform="rotate(${rot} 60 62)"><rect x="57.4" y="-12" width="5.2" height="96" rx="1.2" fill="url(#rke-blade)" stroke="#3b4a5a" stroke-width=".8"/><path d="M57.4,-12L60,-20L62.6,-12Z" fill="#f8fbff" stroke="#3b4a5a" stroke-width=".8"/><path d="M60,-14V80" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/><rect x="49" y="82" width="22" height="4.6" rx="2" fill="url(#rke-grand-r)" stroke="#6e4400" stroke-width=".8"/><rect x="58" y="86" width="4" height="12" rx="1.2" fill="#5b2c0a"/><circle cx="60" cy="100" r="3" fill="url(#rke-grand-r)" stroke="#6e4400" stroke-width=".7"/></g>`;

/* phần thân huy hiệu: viền chất liệu, nền, đường vát sáng */
const base = (lv, m, sInner = 0.78) => {
  const d = SHAPE[lv - 1], c = PAL[m];
  return `<path d="${d}" fill="${g(m, 'r')}" stroke="${c.r[3]}" stroke-width="1.6" stroke-linejoin="round"/>
<path d="${d}" ${inner(lv, 0.93)} fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.1" stroke-linejoin="round"/>
<path d="${d}" ${inner(lv, sInner)} fill="${g(m, 'f')}" stroke="${c.r[3]}" stroke-opacity=".8" stroke-width="1.6" stroke-linejoin="round"/>`;
};
const gloss = lv => `<g clip-path="url(#rke-c${lv})"><path d="M0,0H120V52C92,44 36,64 0,56Z" fill="url(#rke-gloss)" opacity=".75"/></g>`;
const sheen = lv => `<g clip-path="url(#rke-c${lv})" class="shw"><rect class="sh" x="-46" y="-10" width="30" height="140" fill="url(#rke-shg)"/></g>`;

/* biểu tượng giữa khiên của từng hạng */
const CENTER = [
  /* 1 Tân Binh: mầm non */ () => `<ellipse cx="60" cy="83" rx="12" ry="3.4" fill="#2a1606" opacity=".55"/><path d="M60,82C60,74 60,68 60,58" stroke="#2f9e44" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M60,66C49,66 42,59 41,48C52,48 59,55 60,66Z" fill="url(#rke-wood-g)" stroke="#1f6e30" stroke-width=".8"/><path d="M60,61C61,50 68,43 80,42C79,54 71,61 60,61Z" fill="url(#rke-wood-g)" stroke="#1f6e30" stroke-width=".8"/><path d="M44,50C50,53 55,58 59,64M78,45C72,49 66,54 61,59" stroke="#d3f9d8" stroke-opacity=".7" stroke-width=".8" fill="none"/>`,
  /* 2 Sắt: một vạch + đá xanh thép */ () => `${chevron('iron', 58, 9)}<circle cx="60" cy="44" r="6.5" fill="url(#rke-iron-g)" stroke="#2f353b" stroke-width="1"/><circle cx="58" cy="42" r="2" fill="#fff" opacity=".8"/>`,
  /* 3 Đồng: hai vạch + đá hổ phách */ () => `${chevron('bronze', 52, 7.5)}${chevron('bronze', 68, 7.5)}<circle cx="60" cy="40" r="5.6" fill="url(#rke-bronze-g)" stroke="#5e3010" stroke-width="1"/><circle cx="58.4" cy="38.4" r="1.7" fill="#fff" opacity=".8"/>`,
  /* 4 Bạc: ngôi sao bạc + lam ngọc */ () => `<path d="${poly(starP(60, 64, 22, 9.2))}" fill="url(#rke-silver-r)" stroke="#4f5a67" stroke-width="1.1" stroke-linejoin="round"/><path d="M60,42L60,64M39.1,57.2L60,64M47.1,81.8L60,64M72.9,81.8L60,64M80.9,57.2L60,64" stroke="#fff" stroke-opacity=".55" stroke-width=".7"/><circle cx="60" cy="64" r="5.2" fill="url(#rke-silver-g)" stroke="#1864ab" stroke-width=".8"/>`,
  /* 5 Vàng: hồng ngọc tròn giác cắt + 2 đá nhỏ */ () => `${facetGem('gold', ngon(60, 64, 15, 8, -90 + 22.5), 60, 64)}<circle cx="41" cy="64" r="3.4" fill="url(#rke-gold-r)" stroke="#6e4900" stroke-width=".7"/><circle cx="79" cy="64" r="3.4" fill="url(#rke-gold-r)" stroke="#6e4900" stroke-width=".7"/>`,
  /* 6 Bạch Kim: đá lục giác xanh ngọc */ () => `${facetGem('plat', ngon(60, 63, 17, 6, -90), 60, 63)}`,
  /* 7 Lục Bảo: ngọc cắt bậc */ () => { const o = [[50, 40], [70, 40], [79, 49], [79, 77], [70, 86], [50, 86], [41, 77], [41, 49]], i2 = o.map(p => [60 + (p[0] - 60) * 0.62, 63 + (p[1] - 63) * 0.62]); return `<path d="${poly(o)}" fill="url(#rke-emerald-g)" stroke="#0b5e2a" stroke-width="1.2" stroke-linejoin="round"/><path d="${poly(i2)}" fill="#fff" fill-opacity=".14" stroke="#e6fcf5" stroke-opacity=".6" stroke-width=".8"/><path d="${o.map((p, k) => `M${p[0]},${p[1]}L${n1(i2[k][0])},${n1(i2[k][1])}`).join('')}" stroke="#e6fcf5" stroke-opacity=".45" stroke-width=".7"/><path d="M52,48L60,46L56,58Z" fill="#fff" opacity=".55"/>`; },
  /* 8 Kim Cương: viên kim cương */ () => `<path d="${poly([[49, 44], [71, 44], [82, 56], [60, 86], [38, 56]])}" fill="url(#rke-diamond-g)" stroke="#2f6f9f" stroke-width="1.2" stroke-linejoin="round"/><path d="M38,56H82M49,44L54,56L60,44L66,56L71,44M54,56L60,86L66,56" stroke="#2f6f9f" stroke-opacity=".55" stroke-width=".8" fill="none"/><path d="M50,46L53,55L44,55Z" fill="#fff" opacity=".8"/>`,
  /* 9 Tinh Anh: thạch anh tím + vương miện nhỏ */ () => `<path d="M60,50C70,56 74,64 74,70C74,79 67,86 60,88C53,86 46,79 46,70C46,64 50,56 60,50Z" fill="url(#rke-elite-g)" stroke="#35188a" stroke-width="1.2"/><path d="M60,50L60,88M46,70H74M50,58L70,82M70,58L50,82" stroke="#fff" stroke-opacity=".3" stroke-width=".7"/><ellipse cx="55" cy="62" rx="3.2" ry="5" fill="#fff" opacity=".6" transform="rotate(25 55 62)"/><path d="${poly(starP(60, 41, 5.5, 2.2, 4, -90))}" fill="#f3f0ff"/><circle cx="40" cy="70" r="3" fill="url(#rke-elite-r)" stroke="#35188a" stroke-width=".6"/><circle cx="80" cy="70" r="3" fill="url(#rke-elite-r)" stroke="#35188a" stroke-width=".6"/>`,
  /* 10 Cao Thủ: ngọn lửa + hồng ngọc */ () => `<path d="M60,40C64,50 75,54 75,68C75,79 68,87 60,87C52,87 45,79 45,68C45,60 50,56 52,49C54,56 56,58 58,59C57,52 58,46 60,40Z" fill="url(#rke-fire)" stroke="#7a1804" stroke-width="1"/><path d="M60,58C62,64 68,66 68,73C68,79 64,83 60,83C56,83 52,79 52,73C52,69 55,67 56,63C57,67 58,68 59,68C58,65 59,61 60,58Z" fill="#fff3bf" opacity=".9"/><circle cx="60" cy="76" r="4.4" fill="url(#rke-master-g)" stroke="#7a1804" stroke-width=".8"/>`,
  /* 11 Đại Cao Thủ: tia sét */ () => `<path d="${bolt(58, 40, 1.35)}" fill="url(#rke-grand-g)" stroke="#0b3d7a" stroke-width="1.2" stroke-linejoin="round"/><path d="${bolt(58, 40, 1.35)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".6" transform="translate(-1 -1)"/>`,
  /* 12 Huyền Thoại: sao tám cánh giữa nền tinh tú */ () => `<g fill="#fff">${[[44, 50, 1], [76, 48, .8], [72, 78, 1.1], [46, 76, .7], [60, 40, .6], [82, 64, .6], [38, 64, .7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".85"/>`).join('')}</g><path d="${poly(starP(60, 62, 21, 7.5, 8, -90))}" fill="url(#rke-legend-r)" stroke="#5b2fc0" stroke-width="1" stroke-linejoin="round"/><path d="${poly(starP(60, 62, 12, 4.5, 4, -90))}" fill="#fff" opacity=".9"/><circle cx="60" cy="62" r="4" fill="url(#rke-rainbow)" stroke="#fff" stroke-width=".8"/>`];

/* phần trang trí phía sau / phía trước khiên theo hạng (bản đầy đủ) */
const BACK = [
  () => '',
  () => '',
  () => laurel('#c97f3a', '#6b3a12', 104, 54, 36),
  () => wing('silver', [[-38, 30, 7], [-14, 33, 7], [10, 27, 6]], 80, 58) + laurel('#dfe5ec', '#6b7684', 104, 60, 34),
  () => wing('gold', [[-48, 34, 7.5], [-25, 39, 8], [0, 37, 7.5], [24, 28, 6.5]], 80, 60),
  () => wing('plat', [[-52, 38, 7.5], [-30, 44, 8.5], [-6, 42, 8], [18, 34, 7]], 80, 60) + `<path d="${poly([[60, 2], [65, 12], [60, 20], [55, 12]])}" fill="url(#rke-plat-g)" stroke="#1b625b" stroke-width="1"/>`,
  () => wing('emerald', [[-56, 40, 7.5], [-36, 46, 8.5], [-14, 46, 8.5], [8, 41, 8], [28, 31, 6.5]], 82, 60) + laurel('#f0cf6e', '#7a5900', 106, 56, 38),
  () => crystalWings('diamond', [[-58, 44, 5.5], [-38, 50, 6.5], [-16, 47, 6.5], [6, 40, 6], [26, 30, 5]], 84, 56),
  () => wing('elite', [[-62, 30, 6], [-44, 36, 6.5], [-26, 38, 6.5]], 80, 54, .7) + wing('elite', [[-54, 42, 7.5], [-32, 48, 8.5], [-10, 47, 8.5], [12, 40, 8], [32, 30, 6.5]], 82, 60),
  () => `<g class="fl">${[[30, 40, 26, 7], [40, 30, 34, 8], [50, 24, 30, 7], [60, 22, 42, 9], [70, 24, 30, 7], [80, 30, 34, 8], [90, 40, 26, 7], [24, 64, 22, 6], [96, 64, 22, 6]].map(([x, by, h, w]) => `<path d="${flameP(x, by + 12, h, w)}" fill="url(#rke-fire)"/>`).join('')}</g>` + wing('master', [[-50, 36, 7], [-28, 42, 8], [-6, 40, 7.5], [16, 32, 6.5]], 82, 64),
  () => wing('grand', [[-64, 34, 6.5], [-46, 41, 7], [-28, 44, 7.5]], 82, 54, .75) + wing('grand', [[-54, 44, 8], [-32, 51, 9], [-10, 50, 9], [12, 44, 8], [32, 33, 7]], 84, 60) + sword(-40) + sword(40),
  () => `<circle cx="60" cy="61" r="56" fill="none" stroke="url(#rke-rainbow)" stroke-width="2.4" opacity=".85" class="hl"/><circle cx="60" cy="61" r="52" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="2 5"/>` + wing('legend', [[-66, 34, 6.5], [-48, 42, 7], [-30, 46, 7.5], [-12, 46, 7.5]], 84, 54, .7) + wing('legend', [[-56, 46, 8.5], [-34, 53, 9.5], [-12, 52, 9.5], [10, 46, 8.5], [30, 35, 7]], 86, 60)];
const FRONT = [
  () => '',
  () => ngon(60, CY, 33.5, 6, -90).map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="2.6" fill="url(#rke-rivet)" stroke="#2f353b" stroke-width=".6"/>`).join(''),
  () => '',
  () => '',
  () => `<path d="${poly(starP(60, 17, 8, 3.4))}" fill="url(#rke-gold-r)" stroke="#6e4900" stroke-width="1" stroke-linejoin="round"/>`,
  () => '',
  () => '',
  () => `<path d="${poly(starP(93, 30, 6, 1.6, 4, -90))}" fill="#fff"/><path d="${poly(starP(27, 92, 4.5, 1.2, 4, -90))}" fill="#fff" opacity=".9"/>`,
  () => crown('elite', 3, 24, 28, 14, '#e5dbff'),
  () => crown('master', 3, 17, 30, 15, '#ffe066'),
  () => crown('grand', 5, 18, 42, 18, '#66d9e8') + `<g class="bt" fill="#e3fafc" stroke="#66d9e8" stroke-width=".8"><path d="${bolt(13, 30, .8)}"/><path d="${bolt(104, 54, .7)}"/></g>`,
  () => crown('legend', 5, 15, 44, 19, 'url(#rke-rainbow)')];

/* ---------- định nghĩa dùng chung (gradient, clipPath) — chèn một lần, không dùng display:none để gradient luôn hiện ---------- */
const lin = (id, stops, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const radl = (id, stops, cx = 0.5, cy = 0.35, r = 0.75) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const defs = () => {
  let s = '';
  MATS.forEach(m => {
    const c = PAL[m];
    s += lin(`rke-${m}-r`, [[0, c.r[0]], [0.38, c.r[1]], [0.62, c.r[2]], [0.86, c.r[1]], [1, c.r[3]]], 0.75, 1, 0.25, 0);
    s += radl(`rke-${m}-f`, [[0, c.f[0]], [1, c.f[1]]], 0.5, 0.3, 0.8);
    s += radl(`rke-${m}-g`, [[0, c.g[0]], [0.45, c.g[1]], [1, c.g[2]]], 0.36, 0.3, 0.8);
    s += lin(`rke-${m}-w`, [[0, c.w[0]], [1, c.w[1]]], 0.3, 1, 0, 0);
  });
  s += lin('rke-gloss', [[0, '#fff', 0.7], [0.55, '#fff', 0.12], [1, '#fff', 0]]);
  s += lin('rke-shg', [[0, '#fff', 0], [0.5, '#fff', 0.85], [1, '#fff', 0]], 1, 0.25, 0, 0);
  s += lin('rke-rainbow', [[0, '#ff8787'], [0.2, '#ffd43b'], [0.4, '#69db7c'], [0.6, '#4dabf7'], [0.8, '#b197fc'], [1, '#f783ac']], 1, 1, 0, 0);
  s += lin('rke-fire', [[0, '#fff3bf'], [0.35, '#ffd43b'], [0.65, '#ff922b'], [1, '#e03131']], 0, 0, 0, 1);
  s += lin('rke-blade', [[0, '#f8fbff'], [0.5, '#c5d3e2'], [1, '#7e93a8']], 1, 0, 0, 0);
  s += radl('rke-rivet', [[0, '#ffffff'], [0.5, '#b8c2cc'], [1, '#495057']], 0.35, 0.3, 0.8);
  SHAPE.forEach((d, i) => { s += `<clipPath id="rke-c${i + 1}"><path d="${d}"/></clipPath>`; });
  return s;
};
let defsOk = false;
const ensureDefs = () => {
  if (defsOk && document.getElementById('rkeDefs')) return; defsOk = true;
  if (document.getElementById('rkeDefs') || !document.body) return;
  const w = document.createElement('div'); w.innerHTML = `<svg id="rkeDefs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none" aria-hidden="true" focusable="false"><defs>${defs()}</defs></svg>`;
  document.body.appendChild(w.firstChild);
};

/* ---------- lớp hiệu ứng HTML quanh huy hiệu (bản đầy đủ) ---------- */
const TW = [[14, 18, 13, 0], [86, 22, 11, -0.9], [8, 66, 9, -1.7], [92, 70, 12, -2.3], [50, 0, 10, -1.2], [26, 94, 8, -0.5], [74, 92, 9, -2], [97, 44, 8, -2.7], [3, 40, 8, -1.4], [62, 98, 7, -0.2]];
const PT = [[22, 0], [34, -1.1], [48, -0.5], [60, -1.7], [72, -0.8], [84, -1.4], [40, -2.1], [66, -2.4]];
/* [hào quang, tia sáng, lấp lánh (số), hạt bay (số), quỹ đạo (số), vòng tinh tú] */
const FX = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [1, 0, 3, 0, 0, 0], [1, 1, 4, 0, 0, 0], [1, 1, 5, 0, 0, 0],
  [1, 1, 4, 6, 0, 0], [1, 1, 8, 4, 0, 0], [1, 1, 5, 0, 3, 0], [1, 0, 4, 8, 0, 0], [1, 1, 5, 6, 4, 0], [1, 1, 10, 8, 5, 1]];
const fxBack = lv => { const f = FX[lv - 1]; return (f[5] ? '<i class="rkx cs" aria-hidden="true"></i>' : '') + (f[1] ? '<i class="rkx ry" aria-hidden="true"></i>' : '') + (f[0] ? '<i class="rkx au" aria-hidden="true"></i>' : ''); };
const fxFront = lv => {
  const f = FX[lv - 1]; let s = '';
  if (f[4]) s += `<i class="rkx ob" aria-hidden="true">${Array.from({ length: f[4] }, (_, i) => `<b style="--a:${Math.round(i * 360 / f[4])}deg"></b>`).join('')}</i>`;
  if (f[3]) s += `<i class="rkx pts" aria-hidden="true">${PT.slice(0, f[3]).map(([x, d]) => `<b style="--x:${x}%;--d:${d}s"></b>`).join('')}</i>`;
  if (f[2]) s += `<i class="rkx tws" aria-hidden="true">${TW.slice(0, f[2]).map(([x, y, z, d]) => `<b style="--x:${x}%;--y:${y}%;--z:${z}%;--d:${d}s"></b>`).join('')}</i>`;
  return s;
};

/* A.rankEmblem(hạng 1–12, cỡ px, { fx: 0 tĩnh | 1 chỉ ánh kim | 2 đầy đủ, lock: chưa mở, cls }) */
A.rankEmblem = (lv, size = 64, o = {}) => {
  ensureDefs();
  lv = Math.max(1, Math.min(12, lv | 0 || 1));
  const mini = size < 34, R = RANKS[lv - 1], m = R[5];
  let fx = o.fx != null ? o.fx : mini ? 0 : size >= 72 ? 2 : 1; if (o.lock || mini) fx = 0;
  const svg = mini
    ? `<svg viewBox="${MINIVB[lv - 1]}" aria-hidden="true" focusable="false">${base(lv, m)}${CENTER[lv - 1]()}${gloss(lv)}</svg>`
    : `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">${BACK[lv - 1]()}${base(lv, m, lv === 12 ? 0.72 : 0.78)}${CENTER[lv - 1]()}${gloss(lv)}${fx ? sheen(lv) : ''}${FRONT[lv - 1]()}</svg>`;
  return `<span class="rke L${lv} m-${m}${mini ? ' mini' : ''} fx${fx}${o.lock ? ' lock' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${size}px" aria-hidden="true">${fx === 2 ? fxBack(lv) : ''}${svg}${fx === 2 ? fxFront(lv) : ''}</span>`;
};
A.rankName = lv => (RANKS[Math.max(1, Math.min(12, lv | 0 || 1)) - 1] || RANKS[0])[2];

/* ---------- trang 12 hạng & hiệu ứng (#capbac) ---------- */
A.route('capbac', async view => {
  const R = A.rankOf ? A.rankOf() : { lv: 1, n: 0, total: 0 }, kid = !!R.kid;
  const b = A.page(view, { crumbs: [['home', 'Hôm nay'], ['badges', 'Thành tựu & hạng']], title: '🏆 12 hạng của Lingo Engo', sub: `Hạng dựa trên thành tựu ${kid ? 'của bé' : 'bạn'} mở được và EXP (giờ học thật + nhiệm vụ) · hạng càng cao càng nhiều sao (3, 4 rồi 5 sao) · hạng càng cao huy hiệu càng lộng lẫy` });
  const LD = A.rankLadder ? A.rankLadder(kid) : null;
  b.innerHTML = `<div class="rkgal">${STAGES.map((st, si) => `<section class="rkgs"><h2 class="hubh rkgh">${['🌱', '🛡', '🚀', '👑'][si]} Chặng ${si + 1} · ${esc(st[0])}<small>${esc(st[1])}</small></h2><div class="rkgg">${RANKS.slice(si * 3, si * 3 + 3).map((r, k) => {
    const lv = si * 3 + k + 1, cur = lv === R.lv, got = lv <= R.lv, nx = RANKS[lv];
    return `<article class="rkgc rkm-${r[5]}${cur ? ' cur' : ''}${got ? '' : ' lk'}"><div class="rkgv">${A.rankEmblem(lv, 132, { fx: 2 })}</div><b class="rkgn">${esc(r[2])}</b><span class="rkgt">${esc(r[3])}</span><small>Hạng ${lv}/12 · ${lv === 1 ? 'người mới bắt đầu' : LD ? `từ ${LD[A.rankIdx(lv)].n} thành tựu + ${LD[A.rankIdx(lv)].e.toLocaleString('vi')} EXP` : `từ ${r[0]} thành tựu`}</small><small class="rkgf">✨ ${esc(FXN[lv - 1])}</small>${cur ? `<em class="rkme">${kid ? 'Bé ở đây' : 'Bạn ở đây'}</em>` : got ? '<em class="rkgok">✓ Đã đạt</em>' : ''}</article>`;
  }).join('')}</div></section>`).join('')}</div>
  <p class="small mute rkgnote">Mỗi sao, mỗi hạng cần đủ cả hai: thành tựu mở bằng việc học thật (học bài, ôn từ, luyện nói, giữ chuỗi ngày…) và EXP (1 EXP cho mỗi phút học thật, cộng EXP thưởng khi xong nhiệm vụ). Mở app, xem trang, chọn ảnh, đăng nhập hay để treo app không tính. <a href="#badges">Xem thành tựu của ${kid ? 'bé' : 'bạn'} ›</a> · <a href="#nhiemvu">Nhiệm vụ & EXP ›</a></p>`;
});
})();
