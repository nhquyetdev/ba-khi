// v2.47.0 — the end of Heaven. Zone 6: the Seraphim's gate, six wings of land around one court. Zone 7: the road to Deus, seven lands, one for each day of the making.
// This file: geometry, what can be walked on, levels, foes, words. Drawing: render66.js (the gate), render67.js (the seven days), render68–70.js (foes).
'use strict';

/* ═══════════ the six wings. Units: the gate's own, middle of the court = 0, 0 ═══════════
   An axis bends from the shoulder to the tip; the upper edge is one smooth line, the lower edge ends in feathers. The left side mirrors the right. */
const GATE_COURT = 1180, GATE_WING = [   /* [shoulder, bend, tip, width, look, level, en, vi] — two of each pair, left first */
  [[520, 560], [2700, 900], [4650, 2950], 1500, ['ember', 950000, 'Wing of Embers', 'Cánh Tàn Lửa'], ['veil', 1020000, 'Wing of Veils', 'Cánh Màn Che']],
  [[760, -60], [3000, -760], [5700, 260], 1500, ['song', 1090000, 'Wing of Song', 'Cánh Thánh Ca'], ['eyes', 1160000, 'Wing of Eyes', 'Cánh Vạn Nhãn']],
  [[620, -620], [2300, -2700], [5150, -3350], 1420, ['halo', 1230000, 'Wing of Haloes', 'Cánh Vầng Quang'], ['white', 1300000, 'Wing of White Fire', 'Cánh Bạch Hỏa']],
];
const GATE_WINGS = GATE_WING.flatMap(([A, C, B, w, l, r], n) => [[l, -1], [r, 1]].map(([[k, lv, en, vi], m], j) => {
  const at = t => { const u = 1 - t; return [u*u*A[0] + 2*u*t*C[0] + t*t*B[0], u*u*A[1] + 2*u*t*C[1] + t*t*B[1]]; }, nrm = t => { const dx = 2*(1 - t)*(C[0] - A[0]) + 2*t*(B[0] - C[0]), dy = 2*(1 - t)*(C[1] - A[1]) + 2*t*(B[1] - C[1]), l_ = Math.hypot(dx, dy); return [-dy/l_, dx/l_]; };
  const top = [], low = [], N = 42, F_ = 6; for (let i = 0; i <= N; i++) { const t = i/N, [x, y] = at(t), [nx, ny] = nrm(t), s = Math.pow(1 - Math.pow(t, 3), 0.6), lobe = Math.pow(Math.abs(Math.sin(Math.PI*F_*t)), 0.55), a = w*0.4*s, b = w*(0.36 + 0.3*Math.min(1, t*2.2))*s*(0.66 + 0.5*lobe);
    top.push([m*(x - nx*a), y - ny*a]); low.push([m*(x + nx*b), y + ny*b]); }
  const poly = top.concat(low.reverse()), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), mid = at(0.56);
  return { i: n*2 + j, n, m, k, lv, en, vi, poly, at: t => { const [x, y] = at(t); return [m*x, y]; }, nrm: t => { const [x, y] = nrm(t); return [m*x, y]; }, w, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), mid: [m*mid[0], mid[1]] }; }));
/* the landing where the stairs from the temple arrive */
const GATE_DOOR = [0, -1090];   /* v2.48 the great door, at the back of the court: shut while the Seraphim stands */
const GATE_PIER = [[-430, 700], [430, 700], [330, 1500], [330, 2050], [470, 2300], [330, 2560], [-330, 2560], [-470, 2300], [-330, 2050], [-330, 1500]];
const gateXY = (x, y) => [x - HVN.x - HVN.zones[5].x, y - HVN.y - HVN.zones[5].y], gateWorld = (x, y) => [x + HVN.x + HVN.zones[5].x, y + HVN.y + HVN.zones[5].y];
const gateNear = (x, y) => { const [lx, ly] = gateXY(x, y); return Math.abs(lx) < 6200 && ly > -4600 && ly < 4200; };
/* what is under your feet: 'court', 'pier', a wing, or nothing */
function gateArea(x, y){ const [lx, ly] = gateXY(x, y); if (Math.abs(lx) > 6000 || ly < -4400 || ly > 4000) return null; if (Math.hypot(lx, ly) <= GATE_COURT) return 'court';
  for (const w of GATE_WINGS) if (lx >= w.x0 && lx <= w.x1 && ly >= w.y0 && ly <= w.y1 && olyInPoly(w.poly, lx, ly)) return w; return olyInPoly(GATE_PIER, lx, ly) ? 'pier' : null; }

/* ═══════════ the road: seven lands and the flights between them. Units: Heaven's own (HVN.x, HVN.y = 0, 0) ═══════════ */
const softPoly = (P, n = 5) => { const out = [], N = P.length; for (let i = 0; i < N; i++) { const a = P[(i - 1 + N) % N], b = P[i], c = P[(i + 1) % N], d = P[(i + 2) % N]; for (let k = 0; k < n; k++) { const t = k/n; out.push([0, 1].map(j => 0.5*(2*b[j] + (c[j] - a[j])*t + (2*a[j] - 5*b[j] + 4*c[j] - d[j])*t*t + (3*b[j] - a[j] - 3*c[j] + d[j])*t*t*t))); } } return out; };
const ringPoly = (n, f) => Array.from({ length: n }, (_, k) => { const a = k/n*Math.PI*2, r = f(a, k); return [Math.cos(a)*r, Math.sin(a)*r]; });
const DAY_SHAPE = {
  light: ringPoly(72, () => 1950),
  water: ringPoly(120, a => 1880*(1 + 0.085*Math.cos(a*9))),
  land:  softPoly([[-250, 1950], [-1150, 1780], [-1900, 1320], [-2350, 520], [-1980, -280], [-2280, -960], [-1560, -1560], [-760, -1500], [-180, -1960], [620, -1760], [1240, -1880], [1960, -1240], [1840, -420], [2420, 180], [2140, 1060], [1420, 1360], [900, 1880], [260, 1760]]),
  stars: ringPoly(16, (a, k) => k % 2 ? 1560 : 2360),
  life:  softPoly([[-2550, 60], [-2150, -640], [-1420, -1120], [-560, -1360], [60, -1780], [560, -1640], [620, -1180], [1240, -700], [1600, -420], [2120, -960], [2760, -1360], [2640, -640], [2420, 0], [2640, 680], [2760, 1400], [2120, 1000], [1600, 440], [1240, 740], [420, 1200], [-120, 1330], [-420, 1720], [-820, 1660], [-900, 1260], [-1420, 1080], [-2150, 660]], 4),
  clay:  softPoly([[-620, 2150], [-760, 1500], [-1180, 1020], [-1800, 620], [-2380, 60], [-2540, -260], [-2260, -520], [-1860, -300], [-1330, 60], [-1380, -500], [-1480, -1240], [-1430, -1760], [-1160, -1830], [-980, -1560], [-880, -900], [-740, -640], [-640, -1000], [-620, -1800], [-560, -2260], [-280, -2360], [-60, -2140], [-60, -1400], [30, -720], [140, -720], [220, -1300], [330, -1900], [560, -2100], [810, -1940], [820, -1500], [720, -760], [800, -420], [960, -420], [1140, -900], [1360, -1300], [1640, -1360], [1760, -1100], [1640, -560], [1400, 60], [1330, 760], [1040, 1400], [780, 1720], [680, 2150]], 4),
  rest:  ringPoly(96, () => 2150) };
const DAYS = [   /* [look, x, y, level, way in, way out (own units), en, vi] */
  ['light', 0, -25200, 1600000, [0, 1880], [-300, -1860], 'The First Day', 'Ngày Thứ Nhất'],
  ['water', -3500, -32900, 1720000, [300, 1700], [300, -1700], 'The Second Day', 'Ngày Thứ Hai'],
  ['land', 2700, -40700, 1840000, [-250, 1820], [-180, -1800], 'The Third Day', 'Ngày Thứ Ba'],
  ['stars', -2300, -48900, 1960000, [0, 1500], [0, -1500], 'The Fourth Day', 'Ngày Thứ Tư'],
  ['life', 3100, -56900, 2080000, [-560, 1560], [240, -1560], 'The Fifth Day', 'Ngày Thứ Năm'],
  ['clay', -2100, -65200, 2170000, [0, 2040], [-330, -2180], 'The Sixth Day', 'Ngày Thứ Sáu'],
  ['rest', 0, -73600, 0, [0, 2060], null, 'The Seventh Day', 'Ngày Thứ Bảy'],
].map(([k, x, y, lv, a, b, en, vi], i) => { const poly = DAY_SHAPE[k], r = Math.max(...poly.map(p => Math.hypot(...p))); return { i, k, x, y, lv, a, b, en, vi, poly, r }; });
/* flight i leads up to day i. Climbing one costs what a long walk costs below: all seven together DAY_COST meters */
const DAY_W = 360, DAY_COST = 12000, FLIGHTS = DAYS.map((d, i) => { const p = DAYS[i - 1], a = p ? [p.x + p.b[0], p.y + p.b[1]] : [0, -17650], b = [d.x + d.a[0], d.y + d.a[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { i, a, b, l, ux: (b[0] - a[0])/l, uy: (b[1] - a[1])/l }; });
const DAY_PACE = FLIGHTS.reduce((s, f) => s + f.l, 0)/100/DAY_COST;
const dayAt = (x, y) => { const lx = x - HVN.x, ly = y - HVN.y; if (ly > -23000 || ly < -76000 || Math.abs(lx) > 6400) return null; for (const d of DAYS) if (Math.abs(ly - d.y) <= d.r && Math.abs(lx - d.x) <= d.r && olyInPoly(d.poly, lx - d.x, ly - d.y)) return d; return null; };
const flightAt = (x, y) => { const lx = x - HVN.x, ly = y - HVN.y; if (ly > -17500 || ly < -73000) return null; for (const f of FLIGHTS) { const dx = lx - f.a[0], dy = ly - f.a[1], t = dx*f.ux + dy*f.uy; if (t >= -20 && t <= f.l + 20 && Math.abs(dx*f.uy - dy*f.ux) <= DAY_W/2) return f; } return null; };
/* the throne itself cannot be walked through */
const dayWalk = (x, y) => { const d = dayAt(x, y); if (d) return !(d.i === 6 && Math.abs(x - HVN.x - d.x) < 600 && Math.abs(y - HVN.y - d.y + 300) < 190); return !!flightAt(x, y); };
const dayPace = (x, y) => !dayAt(x, y) && flightAt(x, y) ? DAY_PACE : 1;

/* the sky over the road: [this one, the next one, how much of the next] */
const daySky = (x, y) => { const d = dayAt(x, y); if (d) return ['d_' + d.k, null, 0]; const f = flightAt(x, y); if (!f) return ['gate', null, 0]; const t = Math.max(0, Math.min(1, ((x - HVN.x - f.a[0])*f.ux + (y - HVN.y - f.a[1])*f.uy)/f.l)); return [f.i ? 'd_' + DAYS[f.i - 1].k : 'gate', 'd_' + DAYS[f.i].k, t*t*(3 - 2*t)]; };

/* ═══════════ joining Heaven ═══════════ */
{ const z = HVN.zones[5]; z.port = 1; z.isles = [[0, 0, 0], [0, 2300, 0]]; z.ib = []; z.shape = 1; z.deco = [];   /* v2.48 the great door is drawn by R.hid.door */
  const top = DAYS[6]; HVN.stair = { y0: -17650, y1: top.y }; HVN.top = { dx: top.x, dy: top.y, r: 2150, boss: 'h_deus' }; }
const gatePower = (x, y) => { const a = gateArea(x, y); return !a ? 0 : a === 'pier' ? HV_BRIDGE['1-6'].lv : a.lv || HVN.zones[5].p; };
const dayPower = (x, y) => { const d = dayAt(x, y); if (d) return d.lv || 2300000; const f = flightAt(x, y); return f ? flightPower(f, x, y) : 0; };
/* v2.48 the stairs between the lands climb in level too, from the land behind to the land ahead */
const flightPower = (f, x, y) => { const t = Math.max(0, Math.min(1, ((x - HVN.x - f.a[0])*f.ux + (y - HVN.y - f.a[1])*f.uy)/f.l)), a = f.i ? DAYS[f.i - 1].lv : 1350000, b = DAYS[f.i].lv || 2300000; return Math.round((a + (b - a)*t)/5000)*5000; };

/* the area maps, in the shape openLevelMap() reads (fills: [outline, level]) */
function gateLevelMap(){ const w = P => P.map(([x, y]) => gateWorld(x, y)), court = w(ringPoly(40, () => GATE_COURT)), pier = w(GATE_PIER), [x0, y0] = gateWorld(-6000, -4300), [x1, y1] = gateWorld(6000, 3900);
  return { clip: [], lines: [], cells: GATE_WINGS.map(g => [0, 0, 0, 0, g.lv]), polys: [court, pier, ...GATE_WINGS.map(g => w(g.m < 0 ? [...g.poly].reverse() : g.poly))], fills: [...GATE_WINGS.map(g => [w(g.poly), g.lv]), [pier, HV_BRIDGE['1-6'].lv], [court, 0]], labels: GATE_WINGS.map(g => [...gateWorld(...g.mid), g.lv]), box: [x0, y0, x1, y1] }; }
function dayLevelMap(x, y){ const f = flightAt(x, y), c = dayAt(x, y) || (f ? DAYS[f.i] : DAYS[0]), near = DAYS.filter(d => Math.abs(d.i - c.i) <= 1), W = (d, P) => P.map(([a, b]) => [HVN.x + d.x + a, HVN.y + d.y + b]);
  const xs = near.flatMap(d => [d.x - d.r, d.x + d.r]), ys = near.flatMap(d => [d.y - d.r, d.y + d.r]), way = FLIGHTS.filter(q => near.some(d => d.i === q.i) && (q.i === 0 || near.some(d => d.i === q.i - 1))).map(q => { const nx = -q.uy*DAY_W/2, ny = q.ux*DAY_W/2; return [[q.a[0] + nx, q.a[1] + ny], [q.b[0] + nx, q.b[1] + ny], [q.b[0] - nx, q.b[1] - ny], [q.a[0] - nx, q.a[1] - ny]].map(([a, b]) => [HVN.x + a, HVN.y + b]); }), wayLv = FLIGHTS.filter(q => near.some(d => d.i === q.i) && (q.i === 0 || near.some(d => d.i === q.i - 1))).map(q => DAYS[q.i].lv || 2300000);
  return { clip: [], lines: [], cells: near.map(d => [0, 0, 0, 0, d.lv]), polys: [...way, ...near.map(d => W(d, d.poly))], fills: [...way.map((P, i) => [P, wayLv[i]]), ...near.map(d => [W(d, d.poly), d.lv])], labels: near.filter(d => d.lv).map(d => [HVN.x + d.x, HVN.y + d.y, d.lv]), box: [HVN.x + Math.min(...xs) - 500, HVN.y + Math.min(...ys) - 300, HVN.x + Math.max(...xs) + 500, HVN.y + Math.max(...ys) + 300] }; }

/* ═══════════ the foes: two and a great one for every wing and every day. None is used anywhere else ═══════════ */
const foe47 = (id, en, vi, hue, el, s) => { HV_MOBS[id] = Object.assign({ id, en, vi, hue, el, s }, id[1] === 'e' ? { elite: 1 } : {}); };
foe47('hm_ashswan', 'Ashen Cygnet', 'Thiên Nga Tro', 15, 'fire', [0.9, 1.12, 0.95, 0.06]); foe47('hm_tongs', 'Coal-Bearing Sister', 'Nữ Tu Gắp Than', 8, 'fire', [1.05, 1.05, 1, 0.03]); foe47('he_bush', 'The Burning Bush', 'Bụi Gai Cháy', 25, 'fire', [1.4, 1, 1.1, 0]);
foe47('hm_veildancer', 'Veil Dancer', 'Vũ Công Màn Che', 330, 'light', [0.85, 1.15, 0.9, 0.12]); foe47('hm_silkviper', 'Silk Cobra', 'Hổ Mang Lụa', 285, 'dark', [0.95, 1.12, 0.95, 0.06]); foe47('he_elephant', 'Tabernacle Elephant', 'Voi Lều Thánh', 260, 'water', [1.6, 0.95, 1.2, 0]);
foe47('hm_cymbal', 'Cymbal Monkey', 'Khỉ Chũm Chọe', 45, 'thunder', [0.88, 1.18, 0.92, 0.1]); foe47('hm_cello', 'Cello Heron', 'Diệc Hồ Cầm', 20, 'water', [1.02, 1.06, 1, 0.04]); foe47('he_trisagion', 'The Thrice Holy', 'Tam Thánh Ca', 210, 'light', [1.15, 1.15, 1.05, 0.1]);
foe47('hm_wheeleye', 'Wheel Pup', 'Bánh Xe Con', 50, 'thunder', [0.95, 1.05, 1.15, 0.05]); foe47('hm_sage', 'Blindfolded Sage', 'Hiền Giả Bịt Mắt', 265, 'dark', [0.92, 1.2, 0.92, 0.08]); foe47('he_unblinking', 'The Unblinking', 'Kẻ Không Chớp Mắt', 275, 'dark', [1.3, 1.08, 1.25, 0.04]);
foe47('hm_juggler', 'Halo Juggler', 'Kẻ Tung Vầng Quang', 40, 'light', [0.86, 1.16, 0.9, 0.14]); foe47('hm_scarab', 'Sunwheel Scarab', 'Bọ Hung Nhật Luân', 200, 'fire', [1, 1, 1.35, 0]); foe47('he_giraffe', 'Halo Giraffe', 'Hươu Cao Cổ Vầng Quang', 42, 'light', [1.35, 1.1, 1, 0.05]);
foe47('hm_flamesword', 'The Turning Sword', 'Gươm Lửa Xoay', 205, 'fire', [0.78, 1.3, 0.92, 0.15]); foe47('hm_fencer', 'White-Flame Fencer', 'Kiếm Khách Bạch Hỏa', 200, 'light', [0.88, 1.22, 0.9, 0.14]); foe47('he_youngseraph', 'Young Seraph', 'Tiểu Seraph', 35, 'fire', [1.15, 1.22, 1.05, 0.1]);
foe47('hm_twins', 'Dusk Twins', 'Song Sinh Sáng Tối', 250, 'dark', [1, 1.1, 0.98, 0.06]); foe47('hm_eclipsecat', 'Eclipse Cat', 'Mèo Nhật Thực', 45, 'light', [0.9, 1.16, 0.94, 0.12]); foe47('he_divider', 'The Divider', 'Kẻ Phân Đôi', 230, 'dark', [1.1, 1.28, 1.05, 0.08]);
foe47('hm_diver', 'Bubble Diver', 'Thợ Lặn Bong Bóng', 190, 'water', [1.1, 1.02, 1.05, 0.02]); foe47('hm_yak', 'Cumulus Yak', 'Bò Yak Mây Tích', 215, 'thunder', [1.3, 0.95, 1.12, 0]); foe47('he_leviathan', 'Leviathan’s Calf', 'Con Non Của Leviathan', 195, 'water', [1.3, 1.18, 1.15, 0.04]);
foe47('hm_hillcalf', 'Hill Calf', 'Đồi Con', 100, 'water', [1.32, 0.9, 1.25, 0]); foe47('hm_mandrake', 'Mandrake', 'Nhân Sâm Gào Thét', 60, 'dark', [0.84, 1.25, 0.9, 0.1]); foe47('he_loam', 'Mother Loam', 'Mẹ Đất Mùn', 35, 'fire', [1.5, 1.02, 1.2, 0]);
foe47('hm_sundial', 'Sundial Gnome', 'Lùn Đồng Hồ Nắng', 40, 'light', [0.98, 1.06, 1.15, 0.04]); foe47('hm_comet', 'Comet Ferret', 'Chồn Sao Chổi', 220, 'thunder', [0.82, 1.22, 0.9, 0.14]); foe47('he_lamplighter', 'The Star-Lighter', 'Người Thắp Sao', 235, 'light', [1.12, 1.2, 1.02, 0.1]);
foe47('hm_puffer', 'Puffer Balloon', 'Cá Nóc Khí Cầu', 30, 'water', [1.22, 0.98, 1.05, 0.02]); foe47('hm_dodo', 'The Dodo, Again', 'Dodo Trở Lại', 180, 'light', [1.12, 1.05, 1, 0.04]); foe47('he_shoalking', 'King of the Shoal', 'Vua Đàn Cá', 205, 'water', [1.25, 1.2, 1, 0.08]);
foe47('hm_claychild', 'Unfinished Child', 'Đứa Trẻ Chưa Nặn Xong', 25, 'fire', [1.05, 1.05, 1.05, 0.02]); foe47('hm_draft', 'First Draft', 'Bản Nháp Đầu Tiên', 90, 'thunder', [1.05, 1.14, 0.98, 0.06]); foe47('he_firstman', 'He of Red Earth', 'Người Đất Đỏ', 18, 'dark', [1.4, 1.22, 1.2, 0.04]);
/* v3.0.1 no land is quiet: the arrival isle, the court, the heart of the Broken Sky and the seventh day have their own */
foe47('hm_cloudchick', 'Cloud Chick', 'Gà Con Mây', 50, 'light', [0.95, 1.05, 1, 0]); foe47('hm_doormat', 'Welcome Mat', 'Thảm Chào Mừng', 28, 'fire', [1.1, 0.95, 1, 0]); foe47('he_gategoose', 'The Gate Goose', 'Ngỗng Gác Cổng', 210, 'water', [1.1, 1.15, 1, 0.06]);
foe47('hm_seraphtear', 'Tear of the Seraph', 'Giọt Lệ Seraph', 215, 'water', [1.12, 1.05, 0.98, 0.02]); foe47('hm_sixeye', 'Six-Winged Eye', 'Nhãn Cầu Lục Dực', 25, 'fire', [0.86, 1.18, 0.94, 0.14]); foe47('he_sevenlamps', 'The Seven Lamps', 'Bảy Ngọn Đèn', 35, 'fire', [1.25, 1.18, 1.05, 0.06]);
foe47('hm_umbra', 'Umbra', 'Bóng Nhật Thực', 35, 'dark', [0.84, 1.24, 0.92, 0.14]); foe47('hm_minutehand', 'Stray Minute', 'Phút Đi Lạc', 45, 'thunder', [0.95, 1.14, 0.98, 0.08]); foe47('he_solstice', 'The Solstice', 'Hạ Chí Đông Chí', 260, 'light', [1.2, 1.22, 1.02, 0.1]);
foe47('hm_restlamb', 'Lamb at Rest', 'Cừu Say Ngủ', 45, 'light', [1.35, 0.92, 1.15, 0]); foe47('hm_blankangel', 'Unfinished Angel', 'Thiên Thần Vẽ Dở', 330, 'light', [0.95, 1.16, 0.98, 0.08]); foe47('he_eighth', 'The Eighth Day', 'Ngày Thứ Tám', 50, 'dark', [1.4, 1.2, 1.2, 0.04]);
const QUIET_FOES = { arrival: ['hm_cloudchick', 'hm_doormat', 'he_gategoose'], court: ['hm_seraphtear', 'hm_sixeye', 'he_sevenlamps'], heart: ['hm_umbra', 'hm_minutehand', 'he_solstice'], rest: ['hm_restlamb', 'hm_blankangel', 'he_eighth'] };
const GATE_FOES = { ember: ['hm_ashswan', 'hm_tongs', 'he_bush'], veil: ['hm_veildancer', 'hm_silkviper', 'he_elephant'], song: ['hm_cymbal', 'hm_cello', 'he_trisagion'], eyes: ['hm_wheeleye', 'hm_sage', 'he_unblinking'], halo: ['hm_juggler', 'hm_scarab', 'he_giraffe'], white: ['hm_flamesword', 'hm_fencer', 'he_youngseraph'] };
const DAY_FOES = { light: ['hm_twins', 'hm_eclipsecat', 'he_divider'], water: ['hm_diver', 'hm_yak', 'he_leviathan'], land: ['hm_hillcalf', 'hm_mandrake', 'he_loam'], stars: ['hm_sundial', 'hm_comet', 'he_lamplighter'], life: ['hm_puffer', 'hm_dodo', 'he_shoalking'], clay: ['hm_claychild', 'hm_draft', 'he_firstman'] };
const foePair = l => l ? { mob: l.slice(0, 2), elite: l.slice(2) } : null;
const gatePool = (x, y) => { const a = gateArea(x, y); return a === 'court' ? foePair(QUIET_FOES.court) : a === 'pier' ? foePair2(HV_BRIDGE['1-6']) : foePair(GATE_FOES[(a || {}).k]); };
/* v2.48 on the stairs you meet the foes of the land behind and of the land ahead. v3.0.1 the seventh day is no longer quiet */
const dayPool = (x, y) => { const d = dayAt(x, y); if (d) return foePair(DAY_FOES[d.k] || QUIET_FOES[d.k]); const f = flightAt(x, y); if (!f) return null; const A = f.i ? DAY_FOES[DAYS[f.i - 1].k] : GATE_FOES.white, B = DAY_FOES[DAYS[f.i].k] || A; return { mob: [...new Set([...A.slice(0, 2), ...B.slice(0, 2)])], elite: [...new Set([A[2], B[2]])] }; };
{ const D = HV_DEX.find(z => z.k === 'hz6'); D.mobs = [...D.mobs, ...QUIET_FOES.court, ...GATE_WINGS.flatMap(w => GATE_FOES[w.k])]; HV_POOL[1].areas[1] = QUIET_FOES.arrival; HV_DEX[0].mobs = [...QUIET_FOES.arrival, ...HV_DEX[0].mobs]; { const W = HV_DEX.find(z => z.k === 'hz2'); W.mobs = [...W.mobs, ...QUIET_FOES.heart]; } D.boss = ['h_seraphim']; HV_DEX.push({ k: 'hz7', mobs: DAYS.flatMap(d => DAY_FOES[d.k] || QUIET_FOES[d.k] || []), boss: ['h_deus'] }); }

Object.assign(I18N.en, { hz7: 'The Seven Days', hz7s: 'Every step weighs more here', gCourt: 'The Court of the Seraphim' });
Object.assign(I18N.vi, { hz7: 'Bảy Ngày Sáng Thế', hz7s: 'Ở đây mỗi bước đều nặng hơn', gCourt: 'Sân Chầu Seraphim' });
