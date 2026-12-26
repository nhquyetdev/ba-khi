// v2.44.0 — the Broken Sky: the hidden place beyond the wood, and the new keepers of the wood and the city.
// Five shards of sky stand in a ring, each with an hour of its own. The wheel on a shard turns its own hour and the hours of the two beside it.
// The ways between shards only stand under the right pair of hours. When every shard shows the hour carved on its stone, sun and moon meet.
// This file: geometry, the riddle, levels, foes, words. Drawing: render61.js (place), render62.js (foes), render63.js / render64.js (bosses).
'use strict';

/* in the forest's own units (woodXY / woodWorld) */
const SKY_C = [-5600, -17600], SKY_R = 3750, SKY_PR = 1200, SKY_MID = 1350;
const SKY = [   /* clockwise on the map from the south, where the rainbow lands: look, level, names */
  ['dawn', 1320000, 'Shard of Dawn', 'Mảnh Bình Minh'], ['rain', 1330000, 'Shard of Rain', 'Mảnh Mưa'], ['frost', 1345000, 'Shard of Frost', 'Mảnh Băng'],
  ['star', 1370000, 'Shard of Stars', 'Mảnh Sao'], ['ember', 1355000, 'Shard of Embers', 'Mảnh Tàn Lửa'],
].map(([k, lv, en, vi], i) => { const a = Math.PI/2 + i/5*Math.PI*2; return { i, k, lv, en, vi, a, r: SKY_PR, x: SKY_C[0] + Math.cos(a)*SKY_R, y: SKY_C[1] + Math.sin(a)*SKY_R*1.04 }; });
const SKY_EYE = { i: 5, k: 'eye', lv: 1400000, en: 'Where Sun and Moon Meet', vi: 'Nơi Nhật Nguyệt Gặp Nhau', x: SKY_C[0], y: SKY_C[1], r: SKY_MID };
const SKY_LANDS = [...SKY, SKY_EYE];
SKY_LANDS.forEach(c => { c.poly = []; const n = c.i === 5 ? 24 : 11;   /* a shard is broken glass: straight edges, uneven corners. The middle is a round dial */
  for (let k = 0; k < n; k++) { const a = (k + (c.i === 5 ? 0 : 0.55*(woodH(c.i + 60, k) - 0.5)))/n*Math.PI*2, m = c.r*(c.i === 5 ? 1 : 0.95 + 0.24*woodH(c.i + 40, k)); c.poly.push([c.x + Math.cos(a)*m, c.y + Math.sin(a)*m]); } });
/* the wheel stands a little outside the middle of its shard; the stone with the wanted hour stands at the inner shore */
const SKY_WHEEL = SKY.map(c => [c.x + Math.cos(c.a)*300, c.y + Math.sin(c.a)*300 - 60]);
const SKY_STONE = SKY.map(c => [c.x - Math.cos(c.a)*760 + Math.sin(c.a)*430, c.y - Math.sin(c.a)*760 - Math.cos(c.a)*430]);

/* a way: two ends, softly bent. The five of the ring (0..4: shard i → i + 1), the five to the middle (5..9), the rainbow (10) */
const skyLine = (n, a, b, w, bend, N = 14) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0])/2 - (b[1] - a[1])/L*bend, my = (a[1] + b[1])/2 + (b[0] - a[0])/L*bend, pts = []; for (let k = 0; k <= N; k++) { const t = k/N, u = 1 - t; pts.push([u*u*a[0] + 2*u*t*mx + t*t*b[0], u*u*a[1] + 2*u*t*my + t*t*b[1]]); }
  return { n, w, pts, x0: Math.min(...pts.map(p => p[0])) - w, x1: Math.max(...pts.map(p => p[0])) + w, y0: Math.min(...pts.map(p => p[1])) - w, y1: Math.max(...pts.map(p => p[1])) + w }; };
const SKY_WAYS = [...SKY.map((c, i) => { const d = SKY[(i + 1) % 5]; return Object.assign(skyLine(i, [c.x, c.y], [d.x, d.y], 340, -420), { a: i, b: (i + 1) % 5 }); }),
  ...SKY.map((c, i) => Object.assign(skyLine(5 + i, [c.x, c.y], SKY_C, 340, 0, 6), { a: i, b: 5 }))];
const SKY_BOW_FROM = [WOOD[9].x, WOOD[9].y - 700], SKY_BOW = Object.assign(skyLine(10, SKY_BOW_FROM, [SKY[0].x, SKY[0].y + 300], 400, 0, 24), { a: 'W', b: 0 });
const skyNear = (x, y) => { const [lx, ly] = woodXY(x, y); return lx > SKY_C[0] - 5700 && lx < SKY_C[0] + 5700 && ly > SKY_C[1] - 6000 && ly < -4300; };   /* the island and most of the rainbow */
const skyOnIsle = (x, y) => { const [lx, ly] = woodXY(x, y); return Math.abs(lx - SKY_C[0]) < 5700 && ly > SKY_C[1] - 6000 && ly < SKY[0].y + 1500; };

/* ── the riddle ── what a way asks of the hours at its two ends (0 = day, 1 = night) */
const SKY_ASK = ['s', 'm', 'd'];   /* both by day · both by night · one of each */
const skyAsk = (t, a, b) => t === 0 ? !a && !b : t === 1 ? !!(a && b) : a !== b;
const skyFlip = i => (1 << i) | (1 << ((i + 1) % 5)) | (1 << ((i + 4) % 5));
/* fewest turns of the wheels, and crossings, from the landing to the wanted hours; null when it cannot be done */
function skySolve(ways, from, want, pos = 0){ const D = new Array(160).fill(1e9), P = new Array(160).fill(-1), done = new Array(160).fill(false); D[pos*32 + from] = 0;
  for (;;) { let b = -1, bd = 1e9; for (let s = 0; s < 160; s++) if (!done[s] && D[s] < bd) { bd = D[s]; b = s; } if (b < 0) return null; done[b] = true; const p = b >> 5, h = b & 31;
    if (h === want) { const path = []; for (let s = b; s >= 0; s = P[s]) path.unshift(s); return { turns: Math.floor(bd/100), walks: bd % 100, path }; }
    const go = (n, c) => { if (D[b] + c < D[n]) { D[n] = D[b] + c; P[n] = b; } }; go(p*32 + (h ^ skyFlip(p)), 100);
    const q = (p + 1) % 5, r = (p + 4) % 5; if (skyAsk(ways[p], h >> p & 1, h >> q & 1)) go(q*32 + h, 1); if (skyAsk(ways[r], h >> p & 1, h >> r & 1)) go(r*32 + h, 1); } }
/* every version is checked before it is used: 6 to 8 turns, all three kinds of way. Each turn can be taken back where you stand, so nobody can be shut in */
function skyRiddle(seed){ let n = 0; const rnd = () => woodH(seed*0.137 + 3, 500 + n++), pick = k => Math.min(k - 1, Math.floor(rnd()*k));
  for (let tries = 0; tries < 6000; tries++) { const ways = [0, 1, 2, 3, 4].map(() => pick(3)); if (new Set(ways).size < 3) continue; const from = pick(32), want = pick(32); if (from === want) continue; const s = skySolve(ways, from, want); if (s && s.turns >= 6 && s.turns <= 8 && s.walks >= 7) return { ways, from, want, turns: s.turns, walks: s.walks }; }
  return { ways: [2, 2, 1, 2, 0], from: 31, want: 0, turns: 7, walks: 10 }; }

/* ── this run ── H.still: the great wheels of the wood that stopped halfway · H.sky: { s: seed, h: hours, done } */
let skyMemo = null;
const skyPuz = s => skyMemo && skyMemo.s === s ? skyMemo.p : (skyMemo = { s, p: skyRiddle(s) }).p;
const skyRun = S => S && S.hv && S.hv.sky || null;
const skyStill = S => S && S.hv && S.hv.still ? Object.keys(S.hv.still).length : 0;
const skyCalls = S => woodOpenAll(S) && hvDown(S, 'h_hades');   /* v2.48 the rainbow waits for the one under the mountain */
const skyBowOpen = S => !S || (skyCalls(S) && skyStill(S) >= WOOD_WHEELS.length) || !!skyRun(S);
const skyDone = S => !!(skyRun(S) && skyRun(S).done);
const skyHour = (S, i) => { const r = skyRun(S); return r ? r.h >> i & 1 : 0; };
const skyRight = S => { const r = skyRun(S); if (!r) return 0; const w = skyPuz(r.s).want; let n = 0; for (let i = 0; i < 5; i++) if ((r.h >> i & 1) === (w >> i & 1)) n++; return n; };
const skyWayOpen = (w, S) => { if (!S) return true; if (w.n === 10) return skyBowOpen(S); if (skyDone(S)) return true; if (w.n >= 5) return false; const r = skyRun(S); return !!r && skyAsk(skyPuz(r.s).ways[w.n], r.h >> w.a & 1, r.h >> w.b & 1); };
function skyLandAt(lx, ly){ for (const c of SKY_LANDS) if (Math.abs(lx - c.x) < c.r*1.2 && Math.abs(ly - c.y) < c.r*1.2 && olyInPoly(c.poly, lx, ly)) return c; return null; }
function skyWayAt(lx, ly, S){ for (const p of [SKY_BOW, ...SKY_WAYS]) { if (lx < p.x0 || lx > p.x1 || ly < p.y0 || ly > p.y1 || !skyWayOpen(p, S)) continue;
    for (let k = 0; k < p.pts.length - 1; k++) if (woodSeg(lx, ly, p.pts[k][0], p.pts[k][1], p.pts[k + 1][0], p.pts[k + 1][1]) <= p.w/2) return p; } return null; }
function skyWalk(x, y, S){ if (!skyNear(x, y)) return false; const [lx, ly] = woodXY(x, y);
  for (const [sx, sy] of SKY_WHEEL) if (Math.hypot(lx - sx, ly - sy) < 170) return false; for (const [sx, sy] of SKY_STONE) if (Math.hypot(lx - sx, ly - sy) < 62) return false;
  return !!(skyLandAt(lx, ly) || skyWayAt(lx, ly, S)); }
/* the shard whose ground this is; 'bow' on the rainbow */
function skyArea(x, y, S){ if (!skyNear(x, y)) return null; const [lx, ly] = woodXY(x, y), c = skyLandAt(lx, ly); if (c) return c; const w = skyWayAt(lx, ly, S); if (!w) return null; if (w.n === 10) return 'bow';
  let best = null, bd = 1e9; for (const e of [w.a, w.b]) { const q = SKY_LANDS[e], d = Math.hypot(lx - q.x, ly - q.y) - q.r; if (d < bd) { bd = d; best = q; } } return best; }
const skyPower = (x, y) => { const c = skyArea(x, y, null); return c === 'bow' ? 1310000 : c ? c.lv : 0; };
let skyLM = null;
function skyLevelMap(){ if (skyLM) return skyLM; const [ax, ay] = woodWorld(SKY_C[0] - 5300, SKY_C[1] - 5300), [bx, by] = woodWorld(SKY_C[0] + 5300, SKY_C[1] + 5300), cells = SKY_LANDS.map(c => { const [x, y] = woodWorld(c.x, c.y); return [x - c.r*1.2, y - c.r*1.2, x + c.r*1.2, y + c.r*1.2, c.lv]; });
  return (skyLM = { clip: [], boxes: [], polys: SKY_LANDS.map(c => c.poly.map(([x, y]) => woodWorld(x, y))), cells, box: [ax, ay, bx, by], lines: [], labels: SKY_LANDS.map(c => [...woodWorld(c.x, c.y), c.lv]) }); }

// ═══════════ the foes: each shard has one for its day and one for its night; two shards keep a great one; the rainbow has its own pair. None is used anywhere else. ═══════════
Object.assign(HV_MOBS, {
  hm_chameleon: { id: 'hm_chameleon', en: 'Prism Chameleon', vi: 'Tắc Kè Lăng Kính', hue: 300, el: 'light', s: [1.05, 1.05, 1, 0.08] },
  he_bifrost: { id: 'he_bifrost', en: 'Watcher of the Bridge', vi: 'Kẻ Canh Cầu Vồng', hue: 45, el: 'light', elite: 1, s: [1.25, 1.1, 1.2, 0.02] },
  hm_dawnfoal: { id: 'hm_dawnfoal', en: 'Dawn Foal', vi: 'Kỳ Lân Con Ban Mai', hue: 25, el: 'light', s: [0.95, 1.12, 0.98, 0.08] },
  hm_dreamsheep: { id: 'hm_dreamsheep', en: 'Dream Sheep', vi: 'Cừu Giấc Mộng', hue: 255, el: 'dark', s: [1.3, 0.88, 1.12, 0] },
  hm_umbrella: { id: 'hm_umbrella', en: 'Umbrella Spook', vi: 'Ma Ô Giấy', hue: 5, el: 'water', s: [0.9, 1.14, 0.94, 0.1] },
  hm_tanuki: { id: 'hm_tanuki', en: 'Storm Tanuki', vi: 'Lửng Mây Giông', hue: 225, el: 'thunder', s: [1, 1.12, 0.95, 0.06] },
  hm_yetikin: { id: 'hm_yetikin', en: 'Little Yeti', vi: 'Tuyết Nhân Nhí', hue: 200, el: 'water', s: [1.28, 1, 1.06, 0] },
  hm_auroreel: { id: 'hm_auroreel', en: 'Aurora Eel', vi: 'Lươn Cực Quang', hue: 155, el: 'light', s: [0.88, 1.2, 0.92, 0.1] },
  he_jarl: { id: 'he_jarl', en: 'The Frozen Jarl', vi: 'Tử Vương Băng', hue: 195, el: 'dark', elite: 1, s: [1.35, 1.12, 1.18, 0] },
  hm_salamander: { id: 'hm_salamander', en: 'Kiln Salamander', vi: 'Kỳ Nhông Lò Nung', hue: 14, el: 'fire', s: [1.12, 1.1, 1, 0.04] },
  hm_coalimp: { id: 'hm_coalimp', en: 'Coal Imp', vi: 'Tiểu Quỷ Than Hồng', hue: 8, el: 'fire', s: [0.86, 1.22, 0.92, 0.1] },
  hm_meteordillo: { id: 'hm_meteordillo', en: 'Meteor Armadillo', vi: 'Tê Tê Thiên Thạch', hue: 280, el: 'fire', s: [1.2, 0.98, 1.3, 0] },
  hm_starbear: { id: 'hm_starbear', en: 'Little Dipper', vi: 'Gấu Tinh Tú', hue: 235, el: 'dark', s: [1.25, 1.1, 1.02, 0.03] },
  he_valkyrie: { id: 'he_valkyrie', en: 'Valkyrie of the Broken Sky', vi: 'Nữ Chiến Binh Trời Vỡ', hue: 48, el: 'thunder', elite: 1, s: [1.1, 1.25, 1.02, 0.1] },
});
/* [by day, by night, great one] */
const SKY_FOES = [['hm_dawnfoal', 'hm_dreamsheep'], ['hm_umbrella', 'hm_tanuki'], ['hm_yetikin', 'hm_auroreel', 'he_jarl'], ['hm_meteordillo', 'hm_starbear', 'he_valkyrie'], ['hm_salamander', 'hm_coalimp']];
function skyPool(x, y, S){ const c = skyArea(x, y, S); if (!c) return null; if (c.i === 5) return { mob: QUIET_FOES.heart.slice(0, 2), elite: QUIET_FOES.heart.slice(2) }; if (c === 'bow') return { mob: ['hm_chameleon'], elite: ['he_bifrost'] };
  const [d, n, e] = SKY_FOES[c.i]; return { mob: [skyHour(S, c.i) ? n : d], elite: e ? [e] : [], rate: e ? undefined : 0 }; }

// ═══════════ the keepers. ═══════════
Object.assign(HV_BOSS, { h_mushking: { lv: 300000, m: 300 }, h_hut: { lv: 350000, m: 300 }, h_scarecrow: { lv: 460000, m: 300 }, h_carp: { lv: 500000, m: 300 }, h_moonlady: { lv: 560000, m: 300 }, h_briar: { lv: 650000, m: 300 },
  h_armory: { lv: 620, m: 150 }, h_regent: { lv: 4300, m: 250 },
  h_pilgrim: { lv: 1250000, m: 1000 }, h_skollhati: { lv: 1450000, m: 1000 }, h_seraphim: { lv: 1500000, final: 6, m: 2000 } });
HVN.zones[2].areas[0][3] = 1200000;   /* the isle beyond the Broken Bridge */
/* v2.45 what each keeper is like in a fight: [talents, traits, strength]. The strength evens it out: with its talents every keeper is as hard as its level says (tools/sim/heaven_traits.py) */
const HV_TRAIT = {
  h_cherub: [['multi'], [], 0.76],
  h_hermes: [[], ['twin'], 0.97],
  h_armory: [[], ['crit'], 0.75],
  h_ares: [[], ['enrage'], 0.61],
  h_metatron: [['purify'], [], 0.76],
  h_inquisitor: [['tigerfang'], [], 0.84],
  h_regent: [['multi'], [], 0.79],
  h_commander: [['tigerfang', 'multi'], [], 0.69],
  h_grimoire: [['purify'], [], 0.75],
  h_inkwyrm: [[], ['regen'], 0.63],
  h_hush: [[], ['crit'], 0.76],
  h_foldling: [[], ['twin'], 0.86],
  h_orrery: [[], ['enrage'], 0.58],
  h_raziel: [['eyes'], ['crit'], 0.6],
  h_ophanim: [['multi'], ['regen'], 0.52],
  h_unwritten: [['rebirth'], ['enrage'], 0.54],
  h_talos: [[], ['armor'], 0.84],
  h_hephaestus: [[], ['enrage'], 0.59],
  h_poseidon: [[], ['regen'], 0.62],
  h_athena: [['purify'], ['armor'], 0.62],
  h_zeus: [['eyes'], ['crit'], 0.66],
  h_lucifer: [['multi', 'rebirth'], [], 0.79],
  h_hades: [['rebirth', 'purify'], [], 0.69],
  h_mushking: [[], ['regen'], 0.61],
  h_hut: [[], ['twin'], 0.86],
  h_scarecrow: [['tigerfang'], [], 0.86],
  h_carp: [['multi'], [], 0.79],
  h_moonlady: [['purify'], [], 0.75],
  h_briar: [[], ['enrage'], 0.64],
  h_yggdrasil: [[], ['regen', 'giant'], 0.49],
  h_skollhati: [['multi'], ['enrage'], 0.54],
  h_veiled: [['rebirth', 'purify'], [], 0.68],
  h_seraphim: [['multi', 'tigerfang'], [], 0.67],
  h_deus: [['rebirth', 'multi', 'purify'], [], 0.55],
};
/* where they stand: [clearing, dx, dy] */
const WOOD_KEEP = { h_mushking: [3, 260, -560], h_hut: [5, -330, -620], h_scarecrow: [2, -420, -480], h_carp: [4, -760, -300], h_moonlady: [8, 530, -190], h_briar: [10, 640, 60] };
for (const id in WOOD_KEEP) { const [ci, dx, dy] = WOOD_KEEP[id]; HVN.zones[1].boss.push([id, WOOD[ci].x + dx, WOOD[ci].y + dy]); }
HVN.zones[1].boss.push(['h_skollhati', SKY_C[0], SKY_C[1] - 330]);
HVN.rooms.palace.boss = [['h_regent', 0, -1540]]; HVN.rooms.barracks.boss = [['h_armory', 0, -980]];
/* the five that nobody tells you about: fell them all in one run and the wings take their last form */
/* v2.48 one in every region, and each one's fall wakes the next: start zone → City → Library → Olympus → Wood, all between the World Tree and the Seraphim */
const HV_HIDDEN = ['h_pilgrim', 'h_veiled', 'h_unwritten', 'h_hades', 'h_skollhati'];
const hvWoken = (S, id) => { const i = HV_HIDDEN.indexOf(id); return hvDown(S, i ? HV_HIDDEN[i - 1] : 'h_yggdrasil'); };   /* may this hidden one be found yet? */
Object.assign(HV_SECRET, { h_skollhati: S => skyDone(S) });   /* v2.46 the Seraphim stands at his gate from the first day on, far too strong; he used to vanish with every new run */
/* v2.46 who rules each part of Heaven: no foe comes near the level of the next keeper of the ground it walks on */
const HV_PART = { 1: ['h_principality', 'h_cherub', 'h_virtue', 'h_power', 'h_dominion', 'h_pilgrim'], 2: [...Object.keys(WOOD_KEEP), 'h_yggdrasil', 'h_skollhati'],
  3: ['h_ares', 'h_armory', 'h_metatron', 'h_inquisitor', 'h_regent', 'h_hermes', 'h_commander', 'h_veiled'], 5: [...HVL_KEEPERS, 'h_ophanim', 'h_unwritten'], 6: ['h_seraphim'], 7: ['h_deus'] };
function hvCap(zid, x, y, p, last){ if (zid === 4) { const L = olyLayerAt(x, y); return L ? HV_BOSS[L.boss].lv : Infinity; } const l = (HV_PART[zid] || []).map(id => HV_BOSS[id].lv).sort((a, b) => a - b); if (last) return l.filter(v => v < 1e6).pop() || Infinity; return l.find(v => v > p*1.15) || l.find(v => v > p) || Infinity; }   /* 1.15: the keeper has to be clearly above the ground, or he belongs to a weaker corner */

Object.assign(I18N.en, { skyHold: 'Hold it', wolf1: 'Hati · the Moon Wolf', wolf2: 'Both of them', wingLast: 'THE LAST WINGS', skyName: 'The Broken Sky', skyHalf: 'The wheel stops between sun and moon.', skyBow: 'The colours have become a road.', skyTurn: 'Turn the wheel', skyMeet: 'Sun and moon have found each other. Something was chasing them.' });
Object.assign(I18N.vi, { skyHold: 'Giữ lại', wolf1: 'Hati · Sói Nguyệt', wolf2: 'Cả hai cùng đến', wingLast: 'ĐÔI CÁNH CUỐI CÙNG', skyName: 'Bầu Trời Vỡ', skyHalf: 'Bánh xe dừng lại giữa mặt trời và mặt trăng.', skyBow: 'Sắc màu đã hóa thành đường.', skyTurn: 'Xoay bánh xe', skyMeet: 'Nhật nguyệt đã tìm thấy nhau. Có thứ gì đó vẫn luôn đuổi theo chúng.' });

/* ═══════════ v2.46 the Heaven pages of the Bestiary: region by region, in the order you travel ═══════════ */
const HV_DEX = (() => { const br = k => [HV_BRIDGE[k].mob, HV_BRIDGE[k].elite], areas = z => Object.entries(HV_POOL[z].areas).sort((a, b) => a[0] - b[0]).flatMap(x => x[1]), lv = (a, b) => HV_BOSS[a].lv - HV_BOSS[b].lv, uniq = l => [...new Set(l)];
  return [['hz1', [...areas(1), ...br('1-3')], HV_PART[1]], ['hz3', areas(3), HV_PART[3]], ['hz5', [...br('3-5'), ...Object.values(HVL_POOL).flat()], HV_PART[5]], ['hz4', [...br('4-5'), ...areas(4)], OLY.map(L => L.boss)],
    ['hz2', [...br('2-4'), ...WOOD_FOES.filter(Boolean).flat(), 'hm_chameleon', 'he_bifrost', ...SKY_FOES.flat(), ...br('1-2')], HV_PART[2]], ['hz6', br('1-6'), ['h_seraphim', 'h_deus']]]
    .map(([k, mobs, boss]) => ({ k, mobs: uniq(mobs).filter(id => HV_MOBS[id]), boss: [...boss].sort(lv) })); })();
Object.assign(I18N.en, { bTabHv: 'Heaven' }); Object.assign(I18N.vi, { bTabHv: 'Thiên Giới' });
