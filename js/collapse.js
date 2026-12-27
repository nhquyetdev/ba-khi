// v3.1.0 — Heaven, Collapsed: the Heaven everybody knows, broken, walked from its end back to its beginning.
// The land is the old land. This file only says what is gone (CUTS) and what fell across the gaps (WAYS). FALLEN.on (data.js) switches it on.
// Drawing: render80.js. Not open to players yet: only the test mode can go there (game.js, heavenPick).
// You wake where Deus sat (day 7) → the seven days, downwards → the Gate → the Wood → Olympus → the Library → the City → the place where you first arrived.
'use strict';
const hvnWhere0 = hvnWhere;   /* the whole Heaven */
hvnWhere = (x, y, S) => FALLEN.on && y > -150000 ? FL.where(x, y) : hvnWhere0(x, y, S);
const FL = (() => {
  const H = (a, b = 1) => { const s = Math.sin(a*127.1 + b*311.7)*43758.5453; return s - Math.floor(s); };
  const CUTS = [], WAYS = []; let seed = 1;
  const add = (P, land, o = {}) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); CUTS.push({ P: P.map(([x, y]) => [HVN.x + x, HVN.y + y]), land, hole: !!o.hole, r: o.r || null, x0: HVN.x + Math.min(...xs), x1: HVN.x + Math.max(...xs), y0: HVN.y + Math.min(...ys), y1: HVN.y + Math.max(...ys) }); };
  /* a piece missing from a straight road a→b of width w, between t0 and t1. side 0: all of it · −1 / 1: only that half, so you cross over to the other one */
  const gone = (a, b, w, t0, t1, side = 0, m = 70) => { const s = seed++, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0])/L, uy = (b[1] - a[1])/L, o0 = side > 0 ? -w*0.04 : -w/2 - m, o1 = side < 0 ? w*0.04 : w/2 + m, at = (d, o) => [a[0] + ux*d - uy*o, a[1] + uy*d + ux*o], P = [], land = [];
    const n = Math.max(3, Math.round((o1 - o0)/55)), d0 = t0*L, d1 = t1*L, jag = Math.min(90, (d1 - d0)*0.2); for (let i = 0; i <= n; i++) { P.push(at(d0 + (H(i, s) - 0.5)*jag, o0 + (o1 - o0)*i/n)); land.push(i < n ? 1 : side < 0 ? 2 : 0); }
    if (side < 0) for (let k = 1, q = Math.round((d1 - d0)/120); k < q; k++) { P.push(at(d0 + (d1 - d0)*k/q, o1 + (H(k, s + 5) - 0.5)*w*0.1)); land.push(2); }
    for (let i = n; i >= 0; i--) { P.push(at(d1 + (H(i, s + 9) - 0.5)*jag, o0 + (o1 - o0)*i/n)); land.push(i > 0 ? 1 : side > 0 ? 2 : 0); }
    if (side > 0) for (let q = Math.round((d1 - d0)/120), k = q - 1; k > 0; k--) { P.push(at(d0 + (d1 - d0)*k/q, o0 + (H(k, s + 5) - 0.5)*w*0.1)); land.push(2); }
    add(P, land, { r: { a, ux, uy, w, side } }); };
  /* a chasm torn through open ground, along a line of points [x, y, half width] */
  const chasm = Q => { const s = seed++, A = [], B = []; for (let i = 0; i < Q.length - 1; i++) { const [x0, y0, w0] = Q[i], [x1, y1, w1] = Q[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L/110)), nx = -(y1 - y0)/L, ny = (x1 - x0)/L; for (let k = 0; k < n + (i === Q.length - 2 ? 1 : 0); k++) { const t = k/n, w = w0 + (w1 - w0)*t, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t, j = i*31 + k; A.push([x + nx*w*(0.75 + 0.5*H(j, s)), y + ny*w*(0.75 + 0.5*H(j, s))]); B.push([x - nx*w*(0.75 + 0.5*H(j, s + 3)), y - ny*w*(0.75 + 0.5*H(j, s + 3))]); } }
    const P = A.concat(B.reverse()); add(P, P.map(() => 1), { hole: 1 }); };
  /* something that fell across. o: z (the zone it counts as) or link [a, b], look, w */
  const way = (pts, o) => { const S = [], n = pts.length, g = j => pts[Math.max(0, Math.min(n - 1, j))]; for (let i = 0; i < n - 1; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1])/90)); for (let k = 0; k < m; k++) { const t = k/m, t2 = t*t, t3 = t2*t; S.push([0, 1].map(q => 0.5*(2*b[q] + (c[q] - a[q])*t + (2*a[q] - 5*b[q] + 4*c[q] - d[q])*t2 + (3*b[q] - a[q] - 3*c[q] + d[q])*t3))); } } S.push(pts[n - 1].slice(0, 2));
    const P = S.map(([x, y]) => [HVN.x + x, HVN.y + y]), w = o.w || 250, xs = P.map(p => p[0]), ys = P.map(p => p[1]); WAYS.push({ i: WAYS.length, P, w, look: o.look || 'rock', z: o.z || 0, link: o.link || null, x0: Math.min(...xs) - w, x1: Math.max(...xs) + w, y0: Math.min(...ys) - w, y1: Math.max(...ys) + w }); };
  /* a bridge that is gone in the middle, and the stones that hang beside it. s: which side they are on */
  const around = (a, b, w, t0, t1, s, out, o) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0])/L, uy = (b[1] - a[1])/L, at = (t, k) => [a[0] + ux*L*t - uy*k*s, a[1] + uy*L*t + ux*k*s], e = 520/L; gone(a, b, w, t0, t1); way([at(t0 - e, w*0.2), at(t0 - e*0.35, w*0.5 + out*0.55), at((t0 + t1)/2, w*0.5 + out), at(t1 + e*0.35, w*0.5 + out*0.55), at(t1 + e, w*0.2)], o); };

  // ═══════════ the seven days, from the empty throne down ═══════════
  { const F = i => [FLIGHTS[i].b, FLIGHTS[i].a, DAY_W], D = DAYS;
    gone(...F(6), 0.2, 0.32, 1); gone(...F(6), 0.46, 0.58, -1); gone(...F(6), 0.72, 0.84, 1);
    around(...F(5), 0.36, 0.6, 1, 620, { z: 7 });
    gone(...F(4), 0.18, 0.3, -1); gone(...F(4), 0.42, 0.54, 1); gone(...F(4), 0.68, 0.8, -1);
    /* the way down from the stars is lost: leave them by another point of the star */
    gone(...F(3), 0.1, 0.9); way([[D[3].x - 1900, D[3].y + 40], [D[3].x - 2700, D[3].y + 700], [-5000, -45600], [-2900, -42900], [-300, -41500], [D[2].x - 1700, D[2].y - 120]], { z: 7, w: 270 });
    gone(...F(2), 0.22, 0.36, 1); gone(...F(2), 0.56, 0.7, -1);
    around(...F(1), 0.36, 0.62, -1, 560, { z: 7 });
    chasm([[-2150, D[0].y - 380, 170], [-900, D[0].y - 60, 150], [200, D[0].y - 220, 130], [760, D[0].y + 40, 40]]);   /* the first day is torn open: walk round its end */
    gone(...F(0), 0.2, 0.34, -1); gone(...F(0), 0.52, 0.66, 1); }
  // ═══════════ the Gate: the stairs home are gone. One wing broke off and lies all the way to the wood ═══════════
  { const G = [0, HVN.zones[5].y]; gone([0, G[1] + 700], [0, G[1] + 2560], 940, 0.42, 0.76); gone([0, -14300], [0, -5900], HVN.zw, 0.04, 0.3); gone([0, -14300], [0, -5900], HVN.zw, 0.38, 0.72);
    way([[-3900, G[1] + 2350], [-5200, G[1] + 3500], [-8600, -11300], [-13200, -10100], [-17800, -8300], [-21700, -5500], [WOOD_AT[0] + WOOD[8].x + 500, WOOD_AT[1] + WOOD[8].y - 640]], { link: [6, 2], look: 'feather', w: 330 }); }
  // ═══════════ the Wood: night for good. Some of its ways have sunk ═══════════
  { const cut = (a, b, k0 = 6, k1 = 10) => { const p = WOOD_PATHS.find(q => q.a === a && q.b === b), at = k => [WOOD_AT[0] + p.pts[k][0], WOOD_AT[1] + p.pts[k][1]]; gone(at(k0), at(k1), p.w, 0, 1, 0, 130); };
    cut(0, 2); cut(2, 8); cut(1, 4); cut(9, 11, 5, 10); cut(11, 'E', 16, 22); 
    const a = [-6200, -300], b = [WOOD_AT[0] + WOOD_LAND[0][0], WOOD_AT[1] + WOOD_LAND[0][1]]; gone(a, b, HVN.zw, 0.16, 0.42); gone(a, b, HVN.zw, 0.5, 0.86);   /* you can see the first land from here, and not reach it */
    const c = [WOOD_AT[0] + WOOD_LAND[1][0], WOOD_AT[1] + WOOD_LAND[1][1]], d = [-13500, 12100]; gone(c, d, HVN.zw, 0.16, 0.24, 1); around(c, d, HVN.zw, 0.4, 0.56, -1, 520, { link: [2, 4] }); gone(c, d, HVN.zw, 0.74, 0.82, -1); }
  // ═══════════ Olympus: the straight way across is gone. Down on one side, up on the other ═══════════
  { const O = (x, y) => [-9000 + x, 13000 + y]; gone(O(2360, -900), O(3340, -900), 300, 0.12, 0.88); gone(O(0, 250), O(0, 1060), 560, 0.12, 0.88); gone(O(1850, 250), O(1850, 1060), 300, 0.12, 0.88);
    way([O(3260, 1560), O(4050, 1240), O(4520, 560), O(4420, -40), O(4150, -560)], { z: 4, w: 260 });
    const a = [-4500, 12100], b = [180, 12100]; gone(a, b, HVN.zw, 0.22, 0.38, 1); gone(a, b, HVN.zw, 0.58, 0.74, -1); }
  // ═══════════ the Library: nobody goes in any more. Its books carry you past ═══════════
  { way([[2480, 12250], [3500, 13250], [5000, 14250], [6500, 14300], [7800, 13850]], { z: 5, look: 'book', w: 300 });
    gone([9000, 14210], [9000, 16180], 590, 0.14, 0.36, -1); gone([9000, 14210], [9000, 16180], 590, 0.58, 0.8, 1);
    const a = [9780, 16525], b = [22000, 10100]; gone(a, b, HVN.zw, 0.13, 0.2, 1); around(a, b, HVN.zw, 0.36, 0.54, 1, 620, { link: [5, 3], look: 'book' }); gone(a, b, HVN.zw, 0.7, 0.77, -1); }
  // ═══════════ the City: torn in two. A tower fell across ═══════════
  { const C = (x, y, w) => [22000 + x, 4000 + y, w]; chasm([C(-2050, 4900, 210), C(-1780, 3900, 170), C(-2080, 2900, 190), C(-1880, 1900, 160), C(-2300, 1100, 150), C(-3150, 200, 140), C(-3620, -1100, 150), C(-3560, -2500, 160), C(-3250, -4200, 200)]); way([C(-1350, 1560), C(-2050, 1480), C(-2800, 1560)], { z: 3, look: 'tower', w: 230 });
    chasm([C(3400, 3700, 50), C(2900, 2900, 150), C(3350, 2050, 130), C(3150, 1350, 30)]);
    const a = [15600, 4600], b = [6000, -300]; gone(a, b, HVN.zw, 0.16, 0.25, -1); around(a, b, HVN.zw, 0.42, 0.6, -1, 640, { link: [3, 1] }); gone(a, b, HVN.zw, 0.78, 0.86, 1);
    const s = HVN.zones[2], A = [22000 + s.isles[s.arch.a][0], 4000 + s.isles[s.arch.a][1]], B = [22000 + s.isles[s.arch.b][0], 4000 + s.isles[s.arch.b][1]]; gone(A, B, 300, 0.2, 0.56, 0, 160); }
  // ═══════════ the first land: the little isle where everyone arrives has drifted off. In front of it, a gap; the way round starts on the other side of the forest ═══════════
  chasm([[-1500, 4230, 60], [-700, 4260, 190], [0, 4270, 230], [700, 4260, 190], [1500, 4230, 60]]); chasm([[3300, 2100, 40], [2400, 1750, 150], [1900, 900, 130], [2350, 200, 40]]); chasm([[-3600, 1500, 40], [-2700, 1200, 130], [-2300, 300, 40]]);
  way([[-7150, 2600], [-6700, 3500], [-5300, 4500], [-3300, 5250], [-1700, 5450], [-560, 5380]], { z: 1, w: 270 });

  const START = [HVN.x + DAYS[6].x, HVN.y + DAYS[6].y + 420], END = [HVN.x, HVN.y + 5300, 800];
  const segD2 = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0])*dx + (y - a[1])*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(x - a[0] - dx*t, y - a[1] - dy*t); };
  const cutAt = (x, y) => { for (const c of CUTS) if (x >= c.x0 && x <= c.x1 && y >= c.y0 && y <= c.y1 && olyInPoly(c.P, x, y)) return c; return null; };
  /* is the thing that stands here gone with the ground? Where only one half of a road broke off, what stands in its middle stays */
  const lost = (x, y) => { const c = cutAt(x, y); if (!c) return false; const q = c.r; return !q || !q.side || (q.ux*(y - HVN.y - q.a[1]) - q.uy*(x - HVN.x - q.a[0]))*q.side > q.w*0.2; };
  const wayAt = (x, y) => { for (const w of WAYS) { if (x < w.x0 || x > w.x1 || y < w.y0 || y > w.y1) continue; for (let k = 0; k < w.P.length - 1; k++) if (segD2(x, y, w.P[k], w.P[k + 1]) <= w.w/2) return { w, t: k/(w.P.length - 1) }; } return null; };
  /* ruins that stand on the land. Placed once, the first time anybody goes there: [kind, x, y, size, foot, n]. foot > 0: you walk round it */
  const KIND = { 1: ['column', 'grave', 'grave', 'rubble', 'halo', 'column', 'fire', 'plume'], 2: ['tree', 'tree', 'plume', 'rubble', 'grave', 'tree', 'fire', 'tree'], 3: ['rubble', 'grave', 'fire', 'angel', 'bell', 'rubble', 'column', 'grave'], 4: ['column', 'column', 'shield', 'rubble', 'fire', 'column', 'angel', 'grave'],
    5: ['books', 'books', 'fire', 'rubble', 'books', 'column', 'books', 'grave'], 6: ['plume', 'grave', 'halo', 'plume', 'column', 'fire', 'angel', 'plume'], 7: ['rubble', 'column', 'halo', 'angel', 'grave', 'plume', 'rubble', 'fire'] };
  const FOOT = { column: 46, angel: 92, bell: 96, tree: 40, halo: 0, grave: 0, rubble: 0, fire: 0, plume: 0, shield: 0, books: 70, throne: 420 };
  let PR = null, GR = null; const G = 600, cell = (x, y) => Math.floor(x/G) + ',' + Math.floor(y/G);
  function props(){ if (PR) return PR; const out = [], st = 470, ring = (x, y, r) => { for (let k = 0; k < 8; k++) { const a = k*Math.PI/4, v = base(x + Math.cos(a)*r, y + Math.sin(a)*r); if (!v || typeof v === 'object') return false; } return true; };
    for (let j = 0; j < Math.ceil(101000/st); j++) for (let i = 0; i < Math.ceil(92000/st); i++) { const h = H(i, j); if (h > 0.56) continue;   /* the City and the first land are full already */ const x = HVN.x - 46000 + (i + H(i + 7, j)*0.8)*st, y = HVN.y - 77000 + (j + H(i, j + 7)*0.8)*st, v = base(x, y); if (h > 0.4) { if (v && typeof v !== 'object' && v < 8 && v !== 2 && ring(x, y, 210)) out.push(['crack', x, y, 0.8 + H(j, i)*0.6, 0, out.length]); continue; } if (!v || typeof v === 'object' || v > 7 || !KIND[v] || ((v === 3 || v === 1) && h > 0.24) || hvnBlocked(x, y) || !ring(x, y, 150)) continue;
      let k = KIND[v][Math.floor(H(i*3 + 1, j*5 + 2)*8)], open = ring(x, y, 330); if (FOOT[k] && (!open || out.some(p => p[4] && Math.abs(p[1] - x) < 760 && Math.abs(p[2] - y) < 620))) k = 'rubble'; if (Math.hypot(x - START[0], y - START[1]) < 1050 || Math.hypot(x - END[0], y - END[1]) < 420) continue; out.push([k, x, y, 0.8 + H(j, i)*0.5, FOOT[k], out.length]); }
    out.push(['throne', HVN.x + DAYS[6].x, HVN.y + DAYS[6].y - 260, 1, FOOT.throne, 0]); PR = out; GR = new Map(); for (const p of out) if (p[4]) { const R0 = p[4]*p[3]; for (let gx = Math.floor((p[1] - R0)/G); gx <= Math.floor((p[1] + R0)/G); gx++) for (let gy = Math.floor((p[2] - R0)/G); gy <= Math.floor((p[2] + R0)/G); gy++) { const k = gx + ',' + gy; if (!GR.has(k)) GR.set(k, []); GR.get(k).push(p); } } return PR; }
  const solid = (x, y) => { props(); const L = GR.get(cell(x, y)); if (L) for (const p of L) if (p[0] === 'throne' ? Math.abs(x - p[1]) < 460 && y > p[2] - 300 && y < p[2] + 150 : Math.hypot((x - p[1]), (y - p[2] + p[4]*0.2)*1.5) < p[4]*p[3]) return p; return null; };
  /* where are you, in the fallen Heaven? The same answers as hvnWhere */
  const base = (x, y) => { const a = wayAt(x, y); if (a) return { link: a.w.link || [a.w.z, a.w.z], t: a.t, pace: 1.6, z: a.w.z }; const v = hvnWhere0(x, y, null); return v && !cutAt(x, y) ? v : 0; };
  const where = (x, y) => { const v = base(x, y); return v && v.z ? v.z : v && solid(x, y) ? 0 : v; };
  /* places to jump to while testing */
  const STOPS = [['Throne', START], ['Gate', [HVN.x, HVN.y - 16600 - 300]], ['Wood', woodWorld(WOOD[8].x + 300, WOOD[8].y - 420)], ['Olympus', [HVN.x - 13300, HVN.y + 12100]], ['Library', [HVN.x + 700, HVN.y + 12100]], ['City', [HVN.x + 22000, HVN.y + 10100]], ['First land', [HVN.x + 6000, HVN.y - 200]]];
  return { CUTS, WAYS, START, END, STOPS, cutAt, lost, wayAt, where, props, solid };
})();
Object.assign(I18N.en, { fzT: 'Heaven — Collapsed', fz1: 'The Broken Threshold', fz2: 'The Wood Without a Sun', fz3: 'The Empty City', fz4: 'Olympus in Pieces', fz5: 'The Burnt Library', fz6: 'The Gate', fz7: 'The Seven Days', fzEnd: 'The First Place' });
Object.assign(I18N.vi, { fzT: 'Thiên Giới — Sụp Đổ', fz1: 'Thềm Trời Vỡ', fz2: 'Rừng Không Còn Mặt Trời', fz3: 'Thành Không Người', fz4: 'Olympus Vỡ Vụn', fz5: 'Thư Viện Cháy', fz6: 'Thiên Môn', fz7: 'Bảy Ngày', fzEnd: 'Nơi Đầu Tiên' });
