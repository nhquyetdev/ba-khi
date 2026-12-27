// v2.42.0 — the 5th region: the Wood of Sun and Moon (zone 2, where the World Tree stands).
// Twelve clearings on a great lake. Some ways only exist by day, some only by night; three Sun-Moon wheels turn one into the other.
// This file: geometry, what can be walked on, levels, foes, the two bars on the roads. Drawing: render58.js / render59.js.
'use strict';

/* the clearings, in the forest's own units (zone centre = 0, 0): [x, y, radius, look, level, en, vi] */
const WOOD_AT = [-31000, 1000];   /* v2.44.1 further out: the roads into the wood were too short */
const WOOD = [
  [5600, 4800, 1100, 'gate', 225000, 'Root Gate', 'Cổng Rễ'],
  [2200, 4300, 1250, 'lantern', 230000, 'Lantern Glade', 'Trảng Đèn Lồng'],
  [6900, 1200, 1250, 'sunflower', 375000, 'Sunflower Shallows', 'Bãi Hướng Dương'],
  [-1600, 4900, 1150, 'mushroom', 245000, 'Mushroom Hollow', 'Hốc Nấm'],
  [2400, 600, 1500, 'falls', 405000, 'Falls of Ten Colours', 'Thác Mười Sắc'],
  [-5600, 3600, 1300, 'hearth', 280000, 'The Elder Hearth', 'Bếp Lửa Cổ'],
  [-6900, 100, 1200, 'fen', 300000, 'Witchlight Fen', 'Đầm Ma Trơi'],
  [-2200, 1300, 1150, 'amber', 260000, 'Amber Orchard', 'Vườn Hổ Phách'],
  [6000, -2800, 1150, 'moonwell', 455000, 'The Moonwell', 'Giếng Trăng'],
  [-5000, -3400, 1300, 'antler', 330000, 'Antler Deep', 'Rừng Gạc Nai'],
  [1800, -3200, 1150, 'thorn', 530000, 'Thornveil', 'Màn Gai'],
  [-1200, -5400, 1600, 'heart', 640000, 'Heart of the Wood', 'Lõi Rừng'],
].map(([x, y, r, k, lv, en, vi], i) => ({ i, x, y, r, k, lv, en, vi }));
/* where the two bridges arrive: east (the Threshold) and south-east (Olympus) */
const WOOD_LAND = [[9200, -100], [7400, 6300]];   /* v2.43 moved clear of the clearings beside them: they used to sit under each other */

/* ways between the clearings: [a, b, when, look, bend]. when: 'a' always · 's' by day only · 'm' by night only. Ends 'E' / 'S' are the landings.
   The layout was searched by machine: the shortest way to the Heart crosses every clearing and turns all three wheels, and every step can be walked back. */
const WOOD_WAYS = [
  [0, 1, 'a', 'root', 260], [0, 2, 'm', 'caps', 420], [1, 3, 's', 'bloom', -260], [1, 4, 's', 'bloom', 300], [1, 7, 'm', 'moon', -340],
  [2, 4, 'm', 'caps', -380], [2, 8, 's', 'sunbeam', 340], [3, 5, 'm', 'moon', 420], [3, 7, 'a', 'root', -300], [4, 7, 's', 'bloom', -320],
  [4, 8, 'm', 'caps', 260], [5, 6, 'a', 'root', 280], [6, 7, 'm', 'moon', 420], [6, 9, 's', 'sunbeam', -360], [8, 10, 's', 'bloom', 380],
  [9, 10, 'm', 'caps', 520], [9, 11, 'm', 'giant', -220], [7, 9, 's', 'sunbeam', 300], ['E', 2, 'a', 'root', 140], ['S', 0, 'a', 'root', -120],
  [11, 'E', 'f', 'bough', -6200],   /* v2.43 'f': the World Tree's own bough, down across the lake once the tree has fallen in this run: straight to the bridge of the first region */
];
const WOOD_WIDE = { root: 360, bloom: 320, sunbeam: 300, caps: 330, moon: 300, giant: 350, bough: 420 };
/* the wheels stand in three clearings: [clearing, dx, dy] */
const WOOD_WHEELS = [[5, -640, 360], [8, -60, -300], [10, 60, -320]];

/* what stands on the floor and cannot be walked through: [x, y, radius, kind] */
const WOOD_SOLIDS = [];
(() => {
  const at = (i, dx, dy, r, k) => WOOD_SOLIDS.push([WOOD[i].x + dx, WOOD[i].y + dy, r, k]);
  at(4, -120, -860, 430, 'pillar'); at(5, 440, -640, 300, 'elder'); at(5, 40, 250, 110, 'fire'); at(8, 440, 260, 260, 'pool');
  WOOD_WHEELS.forEach(([i, dx, dy]) => at(i, dx, dy, 260, 'wheel'));
})();

/* shapes */
const woodH = (i, s = 0) => { const v = Math.sin(i*127.1 + s*311.7 + 9.7)*43758.5453; return v - Math.floor(v); };
WOOD.forEach(c => { const n = 28; c.poly = []; for (let k = 0; k < n; k++) { const a = k/n*Math.PI*2, m = c.r*(0.9 + 0.16*woodH(c.i, k) + 0.05*Math.sin(a*3 + c.i)); c.poly.push([c.x + Math.cos(a)*m, c.y + Math.sin(a)*m]); } });
const woodEnd = e => e === 'E' ? WOOD_LAND[0] : e === 'S' ? WOOD_LAND[1] : [WOOD[e].x, WOOD[e].y];
const WOOD_PATHS = WOOD_WAYS.map(([a, b, when, look, bend], n) => { const [ax, ay] = woodEnd(a), [bx, by] = woodEnd(b), L = Math.hypot(bx - ax, by - ay), mx = (ax + bx)/2 - (by - ay)/L*bend, my = (ay + by)/2 + (bx - ax)/L*bend, pts = [];
  const N = look === 'bough' ? 40 : 16;
  for (let k = 0; k <= N; k++) { const t = k/N, u = 1 - t; pts.push([u*u*ax + 2*u*t*mx + t*t*bx, u*u*ay + 2*u*t*my + t*t*by]); }
  /* the stretch over open water, between the two shores */
  const out = (e, p) => typeof e === 'number' ? Math.hypot(p[0] - WOOD[e].x, p[1] - WOOD[e].y) > WOOD[e].r*0.96 : Math.hypot(p[0] - woodEnd(e)[0], p[1] - woodEnd(e)[1]) > 400;
  const fine = []; for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < 6; j++) fine.push([pts[k][0] + (pts[k + 1][0] - pts[k][0])*j/6, pts[k][1] + (pts[k + 1][1] - pts[k][1])*j/6]);
  fine.push(pts[N]); const span = fine.filter(p => out(a, p) && out(b, p));
  return { n, a, b, when, look, w: WOOD_WIDE[look], pts, span, x0: Math.min(...pts.map(p => p[0])) - 300, x1: Math.max(...pts.map(p => p[0])) + 300, y0: Math.min(...pts.map(p => p[1])) - 300, y1: Math.max(...pts.map(p => p[1])) + 300 }; });

/* the zone itself: the old garden isles give way to the lake; only the two landings stay as isles (the bridges name them by number: 1 and 4) */
(() => {
  const z = HVN.zones[1]; z.x = WOOD_AT[0]; z.y = WOOD_AT[1];
  z.isles = [[0, 0, 0], [WOOD_LAND[0][0], WOOD_LAND[0][1], 420], [0, 0, 0], [0, 0, 0], [WOOD_LAND[1][0], WOOD_LAND[1][1], 420]]; z.ib = []; z.deco = []; z.p = 0; z.port = 1; z.wood = true;
  const c = WOOD[11], bx = c.x, by = c.y - 560;   /* the World Tree: its trunk and roots are solid, and nobody slips behind it */
  z.boss = [['h_yggdrasil', bx, by]]; z.walls = [[bx - 420, by, bx + 420, by, 340], [bx - 800, by - 500, bx + 800, by - 500, 430]];
  /* the three hidden feathers lie in the wood (same places in the list, so ones already found stay found) */
  const F = HVN.feathers.map((f, i) => f[0] === 2 ? i : -1).filter(i => i >= 0), at = [[6, -620, -640], [8, 700, -420], [3, -640, 520]];
  F.forEach((i, n) => { const [ci, x, y] = at[n]; HVN.feathers[i] = [2, WOOD[ci].x + x, WOOD[ci].y + y]; });
})();
const woodXY = (x, y) => [x - HVN.x - WOOD_AT[0], y - HVN.y - WOOD_AT[1]];       // world → forest
const woodWorld = (x, y) => [x + HVN.x + WOOD_AT[0], y + HVN.y + WOOD_AT[1]];    // forest → world
const woodNear = (x, y) => { const [lx, ly] = woodXY(x, y); return Math.abs(lx) < 10400 && Math.abs(ly) < 8600; };

/* day or night, and whether every way stands open (once the tree god has fallen in this run, sun and moon share the sky) */
const woodNight = S => !!FALLEN.on || !!(S && S.hv && S.hv.night);
const woodOpenAll = S => !!FALLEN.on || !!(S && S.hv && S.hv.kills && S.hv.kills.h_yggdrasil);
const woodCan = (p, S) => p.when === 'a' || !S || woodOpenAll(S) || (p.when !== 'f' && (p.when === 'm') === woodNight(S));
const woodSeg = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax)*dx + (y - ay)*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(x - ax - dx*t, y - ay - dy*t); };
function woodClearingAt(lx, ly){ for (const c of WOOD) if (Math.abs(lx - c.x) < c.r*1.2 && Math.abs(ly - c.y) < c.r*1.2 && olyInPoly(c.poly, lx, ly)) return c; return null; }
function woodPathAt(lx, ly, S){ for (const p of WOOD_PATHS) { if (lx < p.x0 || lx > p.x1 || ly < p.y0 || ly > p.y1 || !woodCan(p, S)) continue;
    for (let k = 0; k < p.pts.length - 1; k++) if (woodSeg(lx, ly, p.pts[k][0], p.pts[k][1], p.pts[k + 1][0], p.pts[k + 1][1]) <= p.w/2) return p; }
  return null; }
function woodWalk(x, y, S){ if (skyWalk(x, y, S)) return true; if (!woodNear(x, y)) return false; const [lx, ly] = woodXY(x, y);
  for (const [sx, sy, r] of WOOD_SOLIDS) if (Math.hypot(lx - sx, ly - sy) < r) return false;
  return !!(woodClearingAt(lx, ly) || woodPathAt(lx, ly, S)); }
/* on the fallen bough: the road home, where you may run */
function woodHome(x, y, S){ if (!woodOpenAll(S)) return false; const [lx, ly] = woodXY(x, y), p = woodClearingAt(lx, ly) ? null : woodPathAt(lx, ly, S); return !!p && p.when === 'f'; }
/* the clearing whose ground this is: the one you stand in, or the nearer end of the way you are on */
function woodArea(x, y, S){ if (!woodNear(x, y)) return null; const [lx, ly] = woodXY(x, y), c = woodClearingAt(lx, ly); if (c) return c;
  const p = woodPathAt(lx, ly, S); if (!p) return null; let best = null, bd = 1e9; for (const e of [p.a, p.b]) if (typeof e === 'number') { const d = Math.hypot(lx - WOOD[e].x, ly - WOOD[e].y) - WOOD[e].r; if (d < bd) { bd = d; best = WOOD[e]; } } return best; }
const woodPower = (x, y) => { const p = skyNear(x, y) ? skyPower(x, y) : 0; if (p) return p; const c = woodArea(x, y, null); return c ? c.lv : woodEdge(x, y) ? HV_BRIDGE[woodEdge(x, y)].lv : 0; };
/* the last steps before a bridge: neither a clearing nor a way */
const woodEdge = (x, y) => { const [lx, ly] = woodXY(x, y); return Math.hypot(lx - WOOD_LAND[0][0], ly - WOOD_LAND[0][1]) < 900 ? '1-2' : Math.hypot(lx - WOOD_LAND[1][0], ly - WOOD_LAND[1][1]) < 900 ? '2-4' : ''; };
/* the area map of the wood, in the shape hvnLevelMap() gives */
let woodLM = null;
function woodLevelMap(){ if (woodLM) return woodLM; const polys = WOOD.map(c => c.poly.map(([x, y]) => woodWorld(x, y)));
  const [ax, ay] = woodWorld(-8900, -7400), [bx, by] = woodWorld(9100, 6600);
  const cells = WOOD.map(c => { const [x, y] = woodWorld(c.x, c.y); return [x - c.r*1.3, y - c.r*1.3, x + c.r*1.3, y + c.r*1.3, c.lv]; });
  const labels = WOOD.filter(c => c.lv).map(c => [...woodWorld(c.x, c.y), c.lv]);
  return (woodLM = { clip: [], boxes: [], polys, cells, box: [ax, ay, bx, by], lines: [], labels }); }

// ═══════════ the foes of the wood: every clearing has one that walks by day and one that walks by night; four also keep a great beast. None is used anywhere else. ═══════════
Object.assign(HV_MOBS, {
  hm_lampsnail: { id: 'hm_lampsnail', en: 'Lantern Snail', vi: 'Ốc Đèn Lồng', hue: 40, el: 'light', s: [1.3, 0.85, 1.2, 0] },
  hm_papermoth: { id: 'hm_papermoth', en: 'Paper Moth', vi: 'Ngài Giấy Đêm', hue: 260, el: 'dark', s: [0.8, 1.15, 0.9, 0.14] },
  hm_sunstalker: { id: 'hm_sunstalker', en: 'Sunflower Stalker', vi: 'Hướng Dương Rình Mồi', hue: 48, el: 'fire', s: [1.05, 1.1, 0.95, 0.04] },
  hm_drowsytoad: { id: 'hm_drowsytoad', en: 'Drowsy Toad', vi: 'Cóc Ngái Ngủ', hue: 130, el: 'water', s: [1.35, 0.9, 1.05, 0] },
  hm_sporepuff: { id: 'hm_sporepuff', en: 'Spore Puff', vi: 'Nấm Bào Tử', hue: 340, el: 'water', s: [1, 1, 1, 0.02] },
  hm_capshaman: { id: 'hm_capshaman', en: 'Mooncap Shaman', vi: 'Pháp Sư Mũ Nấm', hue: 185, el: 'dark', s: [0.95, 1.12, 0.96, 0.06] },
  hm_kingfisher: { id: 'hm_kingfisher', en: 'Rainbow Kingfisher', vi: 'Bói Cá Cầu Vồng', hue: 190, el: 'water', s: [0.82, 1.18, 0.92, 0.12] },
  hm_kelpie: { id: 'hm_kelpie', en: 'Mist Kelpie', vi: 'Thủy Mã Sương', hue: 200, el: 'water', s: [1.15, 1.05, 0.96, 0.03] },
  he_stoneshell: { id: 'he_stoneshell', en: 'Old Stone Shell', vi: 'Rùa Đá Ngàn Năm', hue: 100, el: 'water', elite: 1, s: [1.45, 0.85, 1.3, 0] },
  hm_acorn: { id: 'hm_acorn', en: 'Acorn Knight', vi: 'Hiệp Sĩ Hạt Dẻ', hue: 28, el: 'light', s: [1.05, 0.98, 1.15, 0] },
  hm_emberfox: { id: 'hm_emberfox', en: 'Hearth Fox', vi: 'Cáo Lửa Bếp', hue: 18, el: 'fire', s: [0.85, 1.18, 0.9, 0.1] },
  hm_reedstrider: { id: 'hm_reedstrider', en: 'Reed Strider', vi: 'Cà Kheo Lau Sậy', hue: 90, el: 'thunder', s: [0.95, 1.08, 0.95, 0.08] },
  hm_witchlamp: { id: 'hm_witchlamp', en: 'Witchlight', vi: 'Đèn Ma Trơi', hue: 175, el: 'dark', s: [0.82, 1.2, 0.9, 0.1] },
  he_bogmother: { id: 'he_bogmother', en: 'The Bog Mother', vi: 'Mụ Đầm Lầy', hue: 140, el: 'dark', elite: 1, s: [1.3, 1.05, 1, 0.02] },
  hm_amberbeetle: { id: 'hm_amberbeetle', en: 'Amber Beetle', vi: 'Bọ Hổ Phách', hue: 35, el: 'fire', s: [1.15, 0.92, 1.25, 0] },
  hm_owlet: { id: 'hm_owlet', en: 'Orchard Owlet', vi: 'Cú Con Vườn Quả', hue: 30, el: 'thunder', s: [0.9, 1.08, 0.98, 0.12] },
  hm_petalfae: { id: 'hm_petalfae', en: 'Petal Fae', vi: 'Tiên Cánh Hoa', hue: 320, el: 'light', s: [0.8, 1.2, 0.9, 0.1] },
  hm_moonhare: { id: 'hm_moonhare', en: 'Moon Hare', vi: 'Thỏ Ngọc Giã Trăng', hue: 230, el: 'light', s: [1, 1.08, 1, 0.08] },
  hm_thornboar: { id: 'hm_thornboar', en: 'Bramble Boar', vi: 'Heo Rừng Gai', hue: 20, el: 'fire', s: [1.25, 1.08, 1.05, 0] },
  hm_palestag: { id: 'hm_palestag', en: 'Pale Stag', vi: 'Hươu Bạch Ảnh', hue: 210, el: 'light', s: [1.1, 1.05, 1, 0.06] },
  he_hornhunter: { id: 'he_hornhunter', en: 'The Antlered Hunter', vi: 'Thợ Săn Đội Gạc', hue: 110, el: 'dark', elite: 1, s: [1.15, 1.2, 0.95, 0.05] },
  hm_mantis: { id: 'hm_mantis', en: 'Thorn Mantis', vi: 'Bọ Ngựa Gai', hue: 95, el: 'thunder', s: [0.9, 1.22, 0.92, 0.12] },
  hm_weaver: { id: 'hm_weaver', en: 'Night Weaver', vi: 'Nhện Giăng Đêm', hue: 280, el: 'dark', s: [1.1, 1.05, 1, 0.06] },
  he_blackrose: { id: 'he_blackrose', en: 'Knight of the Black Rose', vi: 'Kỵ Sĩ Hồng Đen', hue: 345, el: 'dark', elite: 1, s: [1.2, 1.15, 1.12, 0.03] },
  he_rootward: { id: 'he_rootward', en: 'Warden of the Roots', vi: 'Hộ Vệ Rễ Thần', hue: 95, el: 'water', elite: 1, s: [1.5, 1.08, 1.15, 0] },
});
/* [by day, by night, great beast] */
const WOOD_FOES = [null, ['hm_lampsnail', 'hm_papermoth'], ['hm_sunstalker', 'hm_drowsytoad'], ['hm_sporepuff', 'hm_capshaman'], ['hm_kingfisher', 'hm_kelpie', 'he_stoneshell'], ['hm_acorn', 'hm_emberfox'],
  ['hm_reedstrider', 'hm_witchlamp', 'he_bogmother'], ['hm_amberbeetle', 'hm_owlet'], ['hm_petalfae', 'hm_moonhare'], ['hm_thornboar', 'hm_palestag', 'he_hornhunter'], ['hm_mantis', 'hm_weaver', 'he_blackrose'], [null, null, 'he_rootward']];
function woodPool(x, y, S){ if (skyNear(x, y) && skyArea(x, y, S)) return skyPool(x, y, S); const c = woodArea(x, y, S); if (!c) return woodEdge(x, y) ? foePair2(HV_BRIDGE[woodEdge(x, y)]) : null; if (!WOOD_FOES[c.i]) return foePair2(HV_BRIDGE['2-4']);   /* v2.48 the first clearing shares the foes of the bridge that brings you there */ const [d, n, e] = WOOD_FOES[c.i], m = woodNight(S) ? n : d;
  return m ? { mob: [m], elite: e ? [e] : [], rate: e ? undefined : 0 } : { mob: [], elite: [e], rate: 1 }; }

/* the last keeper of the wood: the World Tree itself. Felling it takes the region. Level is a first guess. */
HV_BOSS.h_yggdrasil = { lv: 800000, final: 2, m: 20000 };

/* ── the two bars across the roads: the blade lifts for good once its boss has ever fallen; the roots are back every run, for as long as the tree god stands ── */
HVN_BARS.push({ from: [4, 1], to: [2, 4], frac: 0.5, key: 'h_lucifer', run: 1, msg: 'barBlade', art: 'blade' }, { from: [1, 2], to: [2, 1], frac: 0.5, key: 'h_yggdrasil', run: 1, msg: 'barRoots', art: 'roots' });

Object.assign(I18N.en, { hz2: 'The Wood of Sun and Moon', barBlade: 'Lucifer’s blade bars the way.', barRoots: 'The World Tree’s roots bar the way.', wheelDay: 'Turn the wheel: sun', wheelNight: 'Turn the wheel: moon',
  woodWrath: 'Above the last cloud, someone who has never been angry opens his eyes.', olyHome: 'The Cloud Gate' });
Object.assign(I18N.vi, { hz2: 'Rừng Nhật Nguyệt', barBlade: 'Gươm của Lucifer chắn lối.', barRoots: 'Rễ Cây Thế Giới chắn lối.', wheelDay: 'Xoay bánh xe: mặt trời', wheelNight: 'Xoay bánh xe: mặt trăng',
  woodWrath: 'Trên tầng mây cuối cùng, một người chưa từng nổi giận vừa mở mắt.', olyHome: 'Cổng Mây' });
