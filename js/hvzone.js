// v3.0.7 — Heaven's zone events. Every 15 minutes (v3.0.9, was 10) every small zone (the ground of one set of foes) rolls for itself: half the time nothing, half the time one of these.
// It lasts 1-5 encounters in that zone (a monster or a boss takes one, won or lost) and never past the first 10 of the 15 minutes; then all is quiet until the next roll. The Levels map shows what waits in the region you are in.
// The roll comes from the clock and the zone alone: the same for every player, and a reload can't change it. Only what you used up is saved (S.hvZe).
const ZEV = { T: 15*60000, open: 10*60000, chance: 0.5, max: 5 };
const ZEV_TOP = 2600;   /* around Deus: no event */
const HV_ZEV = [   // id, weight (all together 100), kind, value, [name EN, VI], [what it does EN, VI]
  ['x2',    20, 'xp',    2,   ['EXP ×2', 'EXP ×2'], ['Heaven EXP ×2 for each win here', 'Mỗi trận thắng ở đây: Thiên EXP ×2']],
  ['x3',    10, 'xp',    3,   ['EXP ×3', 'EXP ×3'], ['Heaven EXP ×3 for each win here', 'Mỗi trận thắng ở đây: Thiên EXP ×3']],
  ['x5',     4, 'xp',    5,   ['EXP ×5', 'EXP ×5'], ['Heaven EXP ×5 for each win here', 'Mỗi trận thắng ở đây: Thiên EXP ×5']],
  ['e10',   13, 'ess',   10,  ['Essence · 10 min', 'Tinh hoa · 10 phút'], ['Each win here gives 10 minutes of Essence', 'Mỗi trận thắng ở đây cho Tinh hoa của 10 phút']],
  ['e30',    1, 'ess',   30,  ['Essence · 30 min', 'Tinh hoa · 30 phút'], ['Each win here gives 30 minutes of Essence', 'Mỗi trận thắng ở đây cho Tinh hoa của 30 phút']],
  ['m50',   12, 'm',     50,  ['+50 m', '+50 m'], ['Each win here gives 50 m', 'Mỗi trận thắng ở đây cho 50 m']],
  ['elite',  6, 'elite', 1,   ['Elite Hunt', 'Săn Tinh Anh'], ['Only elites appear here', 'Ở đây chỉ gặp tinh anh']],
  ['boon',   8, 'boon',  1,   ['Blessing', 'Ban Phúc'], ['Win here for a random blessing', 'Thắng ở đây để nhận một phúc ngẫu nhiên']],
  ['safe',  10, 'safe',  1,   ['Safe Ground', 'Đất Lành'], ['Losing here costs no meters', 'Thua ở đây không mất quãng đường']],
  ['hp30',   5, 'hp',    0.3, ['Foe HP −30%', 'Máu địch −30%'], ['Foes here have 30% less HP', 'Địch ở đây ít hơn 30% máu']],
  ['hp50',   3, 'hp',    0.5, ['Foe HP −50%', 'Máu địch −50%'], ['Foes here have 50% less HP', 'Địch ở đây ít hơn 50% máu']],
  ['atk30',  5, 'atk',   0.3, ['Foe ATK −30%', 'Công địch −30%'], ['Foes here have 30% less ATK', 'Địch ở đây ít hơn 30% công']],
  ['atk50',  3, 'atk',   0.5, ['Foe ATK −50%', 'Công địch −50%'], ['Foes here have 50% less ATK', 'Địch ở đây ít hơn 50% công']],
].map(([id, w, k, v, n, d]) => ({ id, w, k, v, n, d }));
/* a die of its own for every zone and every 10 minutes */
const zevDie = str => { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0)/4294967296; }; };
/* elites: does this ground have any? (a boss's hall has none, so no hunt there) */
function zevRoll(key, win, elites){ const r = zevDie(win + '|' + key); r(); if (r() >= ZEV.chance) return null;
  const L = HV_ZEV.filter(e => elites || e.k !== 'elite'); let q = r()*L.reduce((a, e) => a + e.w, 0); const n = 1 + Math.floor(r()*ZEV.max); for (const e of L) if ((q -= e.w) < 0) return { e, n: e.k === 'boon' ? 1 : n }; return { e: L[0], n }; }

/* what each house blessing and curse does ({x} = all your stacks together) */
const HV_BOON_D = {
  might: ['+{x}% damage dealt', 'Gây thêm {x}% sát thương'], ward: ['−{x}% damage taken', 'Nhận ít hơn {x}% sát thương'], vigor: ['Like having {x}% more HP', 'Như có thêm {x}% máu'],
  keen: ['+{x}% critical chance', '+{x}% tỉ lệ chí mạng'], insight: ['+{x}% Heaven EXP', '+{x}% Thiên EXP'], feet: ['Walking costs {x}% fewer meters', 'Đi bộ tốn ít hơn {x}% mét'],
  quiet: ['Monsters find you {x}% slower', 'Quái tìm thấy bạn chậm hơn {x}%'], lure: ['Monsters find you {x}% faster', 'Quái tìm thấy bạn nhanh hơn {x}%'], toll: ['+{x} m for each elite or boss beaten', '+{x} m mỗi khi hạ tinh anh hoặc boss'],
  luck: ['A bad result in a house: {x}% chance to roll again', 'Kết quả xấu trong nhà: {x}% cơ hội gieo lại'],
  frail: ['−{x}% damage dealt', 'Gây ít hơn {x}% sát thương'], hunted: ['+{x}% damage taken', 'Nhận thêm {x}% sát thương'], heavy: ['Walking costs {x}% more meters', 'Đi bộ tốn thêm {x}% mét'],
  dull: ['−{x}% Heaven EXP', '−{x}% Thiên EXP'], thin: ['Like having {x}% less HP', 'Như bị bớt {x}% máu'],
};
Object.assign(I18N.en, { zevEnd: 'Events end in {t}', zevOne: '1 fight', zevLeft: '{n} fights left, this zone only', zevLeft1: '1 fight left, this zone only', bfRun: 'Until this run ends', bfLeft: '{n} fights left', bfLeft1: '1 fight left', bfCharm: 'Your next defeat costs no meters', zevSaved: 'Safe Ground: no meters lost' });
Object.assign(I18N.vi, { zevEnd: 'Sự kiện hết sau {t}', zevOne: '1 trận', zevLeft: 'Còn {n} trận, chỉ ở vùng này', zevLeft1: 'Còn 1 trận, chỉ ở vùng này', bfRun: 'Đến hết lượt này', bfLeft: 'Còn {n} trận', bfLeft1: 'Còn 1 trận', bfCharm: 'Lần thua tới không mất quãng đường', zevSaved: 'Đất Lành: không mất quãng đường' });
