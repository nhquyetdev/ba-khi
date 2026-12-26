// v2.41.0 — Mount Olympus (zone 4). Six layers climbed one after another, and a hidden one under the mountain.
// Data and geometry only; the pictures are in render56.js (map), render54.js (bosses), render55.js (foes).
// A layer is many floors (what you walk on) over an island (what you only see). Coordinates are the layer's own, centre = `at` (zone-local).
// Layers stand far apart: you cross between them through the great door at the back.
'use strict';

const OLY_UP = [0, -3270], OLY_DOWN = [0, 3430], OLY_FROM_BELOW = [0, 3040], OLY_FROM_ABOVE = [0, -2900], OLY_BOSS = [0, -2450], OLY_BOSS_R = 330, OLY_HOME = [0, 1300];   /* v2.42 the Cloud Gate that opens once the summit is taken */
const OLY_PACE = 2, OLY_STRIDE = 1.35;   /* the mountain is big: a metre lasts twice as long here, and your legs are a little quicker */
/* shapes (all clockwise on screen): box, cut-corner box, ellipse, straight strip from a to b */
const opR = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const opO = (cx, cy, rx, ry, k = 0.3) => [[cx - rx*(1 - k), cy - ry], [cx + rx*(1 - k), cy - ry], [cx + rx, cy - ry*(1 - k)], [cx + rx, cy + ry*(1 - k)], [cx + rx*(1 - k), cy + ry], [cx - rx*(1 - k), cy + ry], [cx - rx, cy + ry*(1 - k)], [cx - rx, cy - ry*(1 - k)]];
const opC = (cx, cy, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => { const a = i/n*Math.PI*2; return [Math.round(cx + Math.cos(a)*rx), Math.round(cy + Math.sin(a)*ry)]; });
const opB = (x0, y0, x1, y1, w) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0)/L*w/2, ny = (x1 - x0)/L*w/2, p = [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]].map(q => q.map(Math.round));
  let area = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % 4]; area += x*v - u*y; }); return area > 0 ? p : p.reverse(); };
/* the three floors every layer shares: the keeper's terrace, the alcove of the great door, the grand stair, and the way in from below */
const OLY_HEAD = [['terrace', opO(0, -2500, 1650, 650, 0.32)], ['door', opR(-340, -3440, 340, -3050)], ['stairs', opR(-560, -1920, 560, -1420)]];
const OLY_FOOTW = [['stairs', opR(-330, 2050, 330, 2560)], ['plaza', opO(0, 3050, 900, 620)]];
const olyFloors = list => OLY_HEAD.concat(list, OLY_FOOTW);
const olyPair = f => [f(-1), f(1)];

/* floors: [style, polygon] · rock: the island (null = each floor floats on its own stone) · water: channels and pools (lava, void by theme)
   holes: solid bits inside a floor · falls: [x, y, width, length] · seed: something small, well out of the way · deco: [type, x, y] */
const OLY = [
  { k: 'gate', at: [0, 0], en: 'Cloud Gate', vi: 'Cổng Mây', boss: 'h_talos', lv: [39000, 42000], split: 550,
    rock: [[-4300, -2000], [-3000, -3750], [-1500, -4050], [1500, -4050], [3000, -3750], [4300, -2100], [5050, -1500], [5150, -400], [4600, 300], [5150, 900], [4400, 1700], [4700, 2600], [4350, 3450], [3200, 3650], [2300, 2500], [1300, 3700], [0, 4000], [-1300, 3700], [-2400, 2600], [-3800, 2500], [-4900, 1800], [-5100, 800], [-4600, 200], [-5000, -700], [-4900, -1500]],
    floors: olyFloors([['court', opO(0, -600, 2500, 960)], ['bridge', opR(-280, 250, 280, 1060)], ['bridge', opR(-2000, 250, -1700, 1060)], ['bridge', opR(1700, 250, 2000, 1060)], ['court', opO(0, 1550, 2350, 620)],
      ['plaza', opO(-4000, -900, 800, 660)], ['bridge', opR(-3300, -1050, -2400, -750)], ['plaza', opO(4000, -900, 800, 660)], ['bridge', opR(2400, -1050, 3300, -750)],
      ['garden', opC(-3700, 1450, 880, 660)], ['path', opR(-3000, 1320, -2200, 1600)], ['path', opB(-4350, 1300, -4830, 960, 170)], ['garden', opC(-4840, 940, 210, 170)],
      ['path', opR(2200, 1420, 3380, 1660)], ['path', opR(3150, 1540, 3380, 2450)], ['garden', opC(3550, 2780, 620, 460)]]),
    water: [opR(-5300, 400, 5300, 900), opC(3550, 2760, 900, 720)], falls: [[-4900, 650, 500, 1100], [4900, 650, 500, 1100], [-4300, 2250, 340, 800]],
    seed: [-4860, 930],
    safe: [[-4500, -900, 700], [4500, -900, 700]],
    deco: [['cypress', -2750, -3050], ['cypress', 2750, -3050], ['statue', -1150, -1750], ['statue', 1150, -1750], ['brazier', -760, -1380], ['brazier', 760, -1380], ['column', -620, -600], ['column', 620, -600], ['column', -620, 0], ['column', 620, 0], ['fountain', 0, -700],
      ['statue', -700, 1180], ['statue', 700, 1180], ['urn', -420, 2000], ['urn', 420, 2000], ['brazier', -520, 2650], ['brazier', 520, 2650], ['olive', -1500, -950], ['olive', 1550, -900], ['olive', -1900, -250], ['olive', 1850, -200], ['brokencol', -2050, -950], ['brokencol', 2000, -750], ['fallenhead', 1300, -50],
      ['olive', -1500, 1450], ['olive', 1600, 1700], ['urn', -1100, 1900], ['urn', 1100, 1900], ['brokencol', -900, 1500], ['column', -4400, -1300], ['column', -3500, -1400], ['column', 4400, -1300], ['column', 3500, -1400],
      ['cypress', -4250, 1100], ['cypress', -4000, 1000], ['urn', -3500, 1800], ['fountain', -3650, 1420], ['cypress', 3150, 2500], ['cypress', 3950, 2500], ['cypress', 3000, 2900], ['cypress', 4100, 2900], ['arch', 3270, 2400]] },

  { k: 'forge', at: [-46000, 24000], en: 'Forge of Hephaestus', vi: 'Lò Rèn Hephaestus', boss: 'h_hephaestus', lv: [55000, 59000], split: 650,
    rock: [[-3300, -3800], [-1500, -4050], [1500, -4050], [3000, -3650], [3600, -1500], [5050, -1300], [5200, 300], [4600, 900], [5100, 1800], [4600, 2900], [3000, 3100], [1500, 2600], [900, 3800], [-900, 3850], [-1600, 2700], [-3500, 2500], [-4900, 2000], [-5050, 700], [-4400, 100], [-5100, -600], [-5000, -2400], [-4100, -2850], [-3000, -2100]],
    floors: olyFloors([['court', [[-2500, 300], [-2500, -700], [-1800, -1500], [1800, -1500], [2500, -700], [2500, 300]]],
      ['bridge', opR(-1780, 180, -1420, 1150)], ['bridge', opR(-180, 180, 180, 1150)], ['bridge', opR(1480, 180, 1840, 1550)],
      ['court', [[-2300, 1050], [800, 1050], [1150, 1400], [2100, 1500], [2100, 2100], [-2300, 2100], [-2750, 1700], [-2750, 1350]]],
      ['planks', opR(-4600, -930, -2400, -600)], ['court', opO(-4050, -2000, 830, 620)], ['planks', opR(-4220, -1500, -3880, -850)],
      ['planks', opR(2400, -520, 3400, -200)], ['court', opO(4050, -450, 880, 720)],
      ['planks', opR(-3200, 1350, -2600, 1680)], ['court', opO(-3900, 1500, 830, 620)],
      ['planks', opB(2000, 1900, 3100, 2200, 280)], ['court', opC(3800, 2250, 850, 520)]]),
    water: [opR(-5300, 370, -2600, 850), opR(-2900, 370, 900, 900), [[500, 370], [2300, 420], [2900, 900], [5300, 900], [5300, 1500], [2500, 1420], [1700, 1100], [500, 900]], opC(-1500, -650, 400, 300), opC(1500, -600, 400, 300)],
    holes: [opC(-1500, -650, 400, 300), opC(1500, -600, 400, 300)], falls: [[-1180, -3420, 300, 700], [1180, -3420, 300, 700], [-5000, 620, 400, 900], [5000, 1200, 400, 900]],
    rails: [[[-5100, -780], [-2350, -780]], [[-5100, 2350], [-1900, 2350], [-1300, 2800], [-1150, 3900]], [[5200, 150], [3200, 150], [2700, -750], [2650, -1900], [3500, -2400]]],
    seed: [4620, -760],
    deco: [['pillar', -1900, -3150], ['pillar', 1900, -3150], ['pillar', -900, -1520], ['pillar', 900, -1520], ['torch', -520, -1380], ['torch', 520, -1380], ['anvil', -700, -300], ['anvil', 650, -950], ['anvil', -900, 1500], ['furnace', -2150, -900], ['furnace', 2150, -900], ['gear', -2350, -100], ['gear', 2350, -50], ['gear', 800, -1250],
      ['chimney', -2050, -2950], ['chimney', 2050, -2950], ['ingots', -300, -850], ['ingots', 1000, 100], ['ingots', -1800, 1750], ['crate', -2100, 1250], ['crate', 500, 1850], ['crate', 750, 1800], ['torch', -420, 2000], ['torch', 420, 2000], ['torch', -520, 2650], ['torch', 520, 2650],
      ['goldpile', 4500, -800], ['goldpile', 4700, -350], ['goldpile', 4300, 100], ['goldpile', 3750, -900], ['crate', 3650, 100], ['pillar', 3500, -900], ['pillar', 3500, 0], ['furnace', -4400, 1200], ['anvil', -3750, 1550], ['ingots', -3500, 1850], ['gear', -4450, -2250], ['crate', -3600, -2350], ['ingots', -4300, -1750],
      ['crystal', 4200, 2000], ['crystal', 3550, 2550], ['crate', 4300, 2400], ['cart', -3300, -780], ['cart', 4300, 2150]] },

  { k: 'sea', at: [-46000, 12000], en: 'Court of the Tides', vi: 'Sân Triều Nước', boss: 'h_poseidon', lv: [75000, 80000], split: 650,
    rock: [[-2200, -4000], [2200, -4000], [3600, -3200], [4700, -2500], [4500, -1200], [5200, 200], [4600, 1500], [5100, 2600], [3600, 3000], [2000, 2700], [1100, 3800], [-1100, 3800], [-2000, 2800], [-3600, 3400], [-4900, 3100], [-4700, 1800], [-5200, 300], [-4500, -1200], [-4750, -2500], [-3600, -3200]],
    floors: olyFloors([['plaza', opC(0, -620, 1400, 960)], ...olyPair(s => ['court', opC(s*2950, -700, 880, 660)]), ...olyPair(s => ['bridge', opR(Math.min(s*2150, s*1250), -830, Math.max(s*2150, s*1250), -570)]),
      ...olyPair(s => ['court', opC(s*3600, -2350, 640, 500)]), ...olyPair(s => ['path', opB(s*3250, -1150, s*3550, -2000, 260)]),
      ['bridge', opR(-280, 250, 280, 1050)], ['plaza', opC(0, 1520, 1180, 720)],
      ...olyPair(s => ['court', opC(s*2650, 1600, 830, 620)]), ...olyPair(s => ['bridge', opR(Math.min(s*1950, s*1050), 1440, Math.max(s*1950, s*1050), 1720)]), ...olyPair(s => ['bridge', opB(s*2900, 1150, s*2900, -200, 240)]),
      ['path', opB(-3050, 2050, -3900, 2720, 170)], ['garden', opC(-4000, 2850, 420, 300)]]),
    water: [[[-2100, -3900], [2100, -3900], [3500, -3100], [4550, -2430], [4350, -1200], [5050, 200], [4450, 1500], [4950, 2500], [3550, 2850], [1950, 2550], [1050, 3650], [-1050, 3650], [-1950, 2650], [-3550, 3250], [-4750, 2950], [-4550, 1750], [-5050, 300], [-4350, -1200], [-4600, -2430], [-3500, -3100]]],
    falls: [[-5050, 300, 620, 1300], [5050, 200, 620, 1300], [-2000, 2750, 420, 900], [2000, 2650, 420, 900], [-4600, -2450, 380, 900], [4600, -2450, 380, 900]],
    seed: [-4150, 2900],
    deco: [['drowned', -1900, -3000], ['drowned', 1900, -3000], ['statue', -1150, -1750], ['statue', 1150, -1750], ['brazier', -760, -1380], ['brazier', 760, -1380], ['fountain', 0, -700], ['drowned', -800, -1200], ['drowned', 800, -1200], ['drowned', -900, -50], ['drowned', 900, -50], ['shell', -550, -200], ['shell', 550, -200],
      ['coral', -3450, -950], ['coral', 3400, -900], ['shell', -2900, -300], ['shell', 2900, -300], ['drowned', -2700, -1100], ['drowned', 2700, -1100], ['jet', -2950, -700], ['jet', 2950, -700], ['coral', -3900, -2450], ['coral', 3850, -2500], ['urn', -3500, -2500], ['urn', 3500, -2500],
      ['shell', -600, 1300], ['shell', 600, 1300], ['fountain', -2650, 1600], ['fountain', 2650, 1600], ['coral', -3150, 1900], ['coral', 3100, 1950], ['urn', -420, 2000], ['urn', 420, 2000], ['coral', -3750, 2700], ['coral', -4250, 2750], ['coral', -3800, 3000], ['drowned', -520, 2700], ['drowned', 520, 2700], ['arch', -3050, 2100]] },

  { k: 'war', at: [-46000, 0], en: 'Hall of War', vi: 'Điện Chiến Tranh', boss: 'h_athena', lv: [100000, 107000], split: 550,
    rock: [[-3200, -3800], [-1500, -4050], [1500, -4050], [3200, -3800], [3600, -1800], [5000, -1750], [5100, 200], [4400, 750], [5050, 800], [5000, 2500], [2900, 2450], [1200, 3700], [-1200, 3700], [-2900, 2400], [-5000, 2450], [-5100, 700], [-4400, 650], [-5100, 200], [-5000, -1750], [-3600, -1800]],
    floors: olyFloors([['court', opR(-2650, -1520, 2650, 320)], ['bridge', opR(-930, 230, -570, 820)], ['bridge', opR(-200, 230, 200, 820)], ['bridge', opR(570, 230, 930, 820)], ['court', opR(-2650, 750, 2650, 2120)],
      ['court', opR(-4700, -1450, -3150, 50)], ['bridge', opR(-3200, -870, -2600, -560)], ['court', opR(3150, -1450, 4700, 50)], ['bridge', opR(2600, -870, 3200, -560)],
      ['plaza', opC(-3950, 1500, 880, 720)], ['path', opR(-3200, 1370, -2600, 1660)], ['court', opR(3200, 920, 4650, 2200)], ['path', opR(2600, 1390, 3250, 1680)]]),
    water: [opR(-5300, 320, 5300, 750)], holes: [opR(-1800, -980, -650, -720), opR(650, -980, 1800, -720), opR(-1800, -180, -950, 60), opR(950, -180, 1800, 60)], falls: [[-4950, 530, 400, 900], [4950, 530, 400, 900]],
    walls: [[-1800, -980, -650, -720], [650, -980, 1800, -720], [-1800, -180, -950, 60], [950, -180, 1800, 60]],
    seed: [-4560, -1330],
    deco: [['soldier', -1900, -3100], ['soldier', 1900, -3100], ['statue', -1150, -1750], ['statue', 1150, -1750], ['brazier', -760, -1380], ['brazier', 760, -1380], ['banner', -560, -1250], ['banner', 560, -1250], ['banner', -560, -350], ['banner', 560, -350], ['banner', -560, 130], ['banner', 560, 130], ['soldier', -2300, -500], ['soldier', 2300, -500], ['soldier', -2300, -1100], ['soldier', 2300, -1100],
      ['banner', -620, 920], ['banner', 620, 920], ['soldier', -1300, 1100], ['soldier', 1300, 1100], ['soldier', -1900, 1100], ['soldier', 1900, 1100], ['rack', -2250, 1850], ['rack', 2250, 1850], ['brazier', -420, 2000], ['brazier', 420, 2000], ['brazier', -520, 2650], ['brazier', 520, 2650],
      ['rack', -4350, -1250], ['rack', -3950, -1250], ['rack', -3550, -1250], ['rack', -4450, -350], ['crate', -3450, -200], ['crate', 3450, -1200], ['crate', 3450, -950], ['banner', 3900, -1300], ['banner', 4400, -1300], ['crate', 4400, -200],
      ['statue', -3950, 1500], ['brazier', -4550, 1100], ['brazier', -3350, 1100], ['brazier', -4550, 1950], ['brazier', -3350, 1950], ['fallenhead', 3900, 1500], ['brokencol', 3450, 1150], ['brokencol', 4400, 1950], ['soldier', 4350, 1150], ['rack', 3550, 2000]] },

  { k: 'storm', at: [-46000, -12000], en: 'Storm Throne', vi: 'Ngai Bão Tố', boss: 'h_zeus', lv: [134000, 142000], split: 600, rock: null,
    floors: olyFloors([['crag', [[-1900, 150], [-2450, -600], [-1550, -1500], [-450, -1420], [500, -1540], [1800, -1320], [2350, -500], [1750, 150], [600, 420], [-700, 300]]],
      ['chain', opB(-1250, 180, -1550, 1150, 250)], ['chain', opB(1150, 250, 1450, 1150, 250)],
      ['crag', [[-2500, 1150], [-1200, 1000], [-200, 1200], [600, 1000], [2200, 1100], [2600, 1700], [1500, 2150], [200, 1980], [-900, 2200], [-2300, 1900]]],
      ['chain', opB(-2200, -700, -3450, -1150, 220)], ['crag', opC(-3900, -1400, 760, 580, 11)],
      ['chain', opB(2150, -550, 3350, -150, 220)], ['crag', opC(3900, 50, 780, 640, 11)],
      ['chain', opB(-2300, 1600, -3500, 1950, 220)], ['crag', opC(-3900, 2100, 650, 500, 9)],
      ['chain', opB(2450, 1650, 3350, 2450, 220)], ['crag', opC(3750, 2750, 640, 480, 9)],
      ['chain', opB(-4050, -1850, -3350, -2950, 150)], ['crag', opC(-3200, -3150, 360, 280, 7)]]),
    water: [], falls: [],
    seed: [-3200, -3230],
    deco: [['spire', -1430, -2880], ['spire', 1430, -2880], ['rod', -1000, -2020], ['rod', 1000, -2020], ['eagle', -700, -1350], ['eagle', 700, -1350], ['spire', -1850, -850], ['spire', 1900, -800], ['rod', -900, -500], ['rod', 900, -500], ['rod', -650, -50], ['rod', 650, -50], ['rock', 300, -900],
      ['spire', -2000, 1400], ['spire', 2100, 1450], ['rod', -500, 1500], ['rod', 500, 1500], ['rock', -1500, 1800], ['rock', 1300, 1900], ['brazier', -420, 2000], ['brazier', 420, 2000], ['eagle', -600, 2800], ['eagle', 600, 2800],
      ['spire', -4350, -1550], ['rod', -3700, -1650], ['rock', -4100, -1050], ['spire', 4300, -250], ['rod', 3650, -100], ['rod', 4200, 350], ['spire', -4250, 2050], ['rock', -3650, 2300], ['spire', 4100, 2650], ['rod', 3500, 2900], ['crystal', -3350, -3200]] },

  { k: 'summit', at: [-46000, -24000], en: 'The Broken Summit', vi: 'Đỉnh Vỡ', boss: 'h_lucifer', lv: [175000, 185000], split: 700, rock: null, noDoor: 1,
    floors: olyFloors([['marble', [[-2650, 380], [-2650, -620], [-1750, -1520], [-170, -1520], [-380, -1100], [-200, -620], [-430, -120], [-210, 380]]],
      ['marble', [[170, -1520], [1750, -1520], [2650, -620], [2650, 380], [190, 380], [-30, -120], [200, -620], [20, -1100]]],
      ['chain', opR(-520, -1010, 380, -790)], ['chain', opR(-500, -130, 330, 110)],
      ['chain', opB(-1500, 320, -1500, 1150, 270)], ['chain', opB(1500, 320, 1500, 1150, 270)], ['marble', opO(0, 1560, 2350, 620)],
      ['chain', opB(-2500, -500, -3450, -950, 220)], ['marble', opC(-4050, -1100, 780, 620, 12)],
      ['chain', opB(2500, -500, 3450, -950, 220)], ['marble', opC(4050, -1100, 780, 620, 12)],
      ['chain', opB(-2150, 1600, -3300, 1950, 220)], ['marble', opC(-3900, 2150, 730, 560, 10)],
      ['chain', opB(2150, 1600, 3300, 1950, 220)], ['marble', opC(3900, 2150, 730, 560, 10)]]),
    water: [], falls: [],
    seed: [4600, -1180],
    deco: [['throne', -1250, -2000], ['throne', 1250, -2000], ['throne', -1900, -1000], ['throne', 1900, -1000], ['throne', -2200, 0], ['throne', 2200, 0], ['plume', -950, -350], ['plume', 900, -200], ['plume', -1500, -1200], ['plume', 1400, -1150], ['brokencol', -1100, 100], ['brokencol', 1100, 120],
      ['brokencol', -1900, 1500], ['brokencol', 1900, 1600], ['fallenhead', 850, 1500], ['plume', -700, 1750], ['urn', -420, 2000], ['urn', 420, 2000], ['brazier', -520, 2700], ['brazier', 520, 2700],
      ['throne', -4050, -1450], ['plume', -4500, -900], ['brokencol', -3600, -750], ['throne', 4200, -1450], ['plume', 3600, -800], ['deadtree', -4100, 1900], ['plume', -3500, 2450], ['statue', 4000, 1900], ['brokencol', 3550, 2350]] },

  { k: 'under', at: [-46000, -36000], en: 'Beneath the Mountain', vi: 'Dưới Lòng Núi', boss: 'h_hades', lv: [1300000, 1300000], split: 600, noDoor: 1,
    rock: [[-3000, -3800], [-1200, -4050], [1200, -4050], [3000, -3800], [3800, -2900], [5100, -2600], [5200, -1500], [4200, -900], [5100, 100], [4700, 1200], [5200, 2200], [3000, 2700], [1400, 3800], [-1400, 3800], [-3000, 2700], [-5200, 2200], [-4700, 1200], [-5100, 100], [-4200, -900], [-5200, -1500], [-5100, -2600], [-3800, -2900]],
    floors: olyFloors([['field', opO(0, -620, 3200, 960, 0.34)], ['bridge', opR(-250, 220, 250, 1000)], ['bridge', opR(-2420, 220, -2080, 1000)], ['bridge', opR(2080, 220, 2420, 1000)], ['field', opO(0, 1550, 3450, 660, 0.34)],
      ['path', opB(-2950, -900, -4200, -1850, 260)], ['field', opC(-4300, -2150, 660, 500)], ['path', opB(2950, -900, 4200, -1850, 260)], ['field', opC(4300, -2150, 660, 500)]]),
    water: [opR(-5300, 370, 5300, 890), opC(-1900, -900, 420, 300), opC(1900, -350, 460, 320)], holes: [opC(-1900, -900, 420, 300), opC(1900, -350, 460, 320)], falls: [],
    deco: [['darkcol', -1700, -3100], ['darkcol', 1700, -3100], ['darkcol', -760, -1600], ['darkcol', 760, -1600], ['darkcol', -760, -750], ['darkcol', 760, -750], ['darkcol', -760, 100], ['darkcol', 760, 100], ['deadtree', -2700, -700], ['deadtree', 2650, -950], ['asphodel', -1300, -300], ['asphodel', 1250, -900], ['asphodel', -2300, -200], ['asphodel', 2350, 0],
      ['asphodel', -1500, 1500], ['asphodel', 1600, 1450], ['asphodel', -2600, 1700], ['asphodel', 2700, 1750], ['asphodel', -600, 1900], ['asphodel', 700, 1250], ['deadtree', -3000, 1400], ['deadtree', 2900, 1300], ['brazier', -420, 2000], ['brazier', 420, 2000],
      ['ferry', -1200, 640], ['deadtree', -4500, -2350], ['asphodel', -4100, -2000], ['darkcol', 4600, -2400], ['darkcol', 4000, -2400], ['crystal', 4300, -1850]] },
];
const OLY_UNDER = 6;   /* index of the hidden layer */
const OLY_STATUE = [3560, 2700];   /* layer 0: she who waits with an empty bowl */
/* what you bump into: a round foot for each kind of thing (none = walk past it) */
const OLY_FOOT = { cloudpillar: 130, column: 50, brokencol: 50, olive: 45, brazier: 40, rock: 90, fallenhead: 130, furnace: 160, anvil: 70, gear: 80, chimney: 90, ingots: 60, drowned: 55, coral: 60, shell: 60, banner: 26, soldier: 55, rack: 80, spire: 110, rod: 36, eagle: 70, throne: 110, plume: 40, darkcol: 60, deadtree: 60,
  statue: 85, urn: 50, fountain: 190, cypress: 45, pillar: 90, torch: 30, crate: 70, goldpile: 90, crystal: 70, cart: 90, ferry: 0, arch: 0 };

(() => {
  const z = HVN.zones[3], zx = z.x, zy = z.y;
  /* the old Ruins isles are gone: isles 1 and 2 stay as the landings where the two bridges arrive (the links name them by number) */
  z.isles = [[0, 0, 0], [-4500, -900, 420], [4500, -900, 420]]; z.ib = []; z.p = 0; z.port = 1; z.deco = []; z.walls = [];
  z.boss = OLY.map(L => [L.boss, L.at[0] + OLY_BOSS[0], L.at[1] + OLY_BOSS[1]]);
  z.solids = []; OLY.forEach(L => { L.deco.forEach(([t, x, y]) => { if (OLY_FOOT[t]) z.solids.push([L.at[0] + x, L.at[1] + y, [OLY_FOOT[t]]]); }); });
  z.solids.push([OLY_STATUE[0], OLY_STATUE[1], [90]]);
  z.polys = true;   /* this zone's ground is its layers' floors (see olyWalk) */
  /* the three hidden feathers lie on the mountain (same places in the list, so ones already found stay found) */
  const F = HVN.feathers.map((f, i) => f[0] === 4 ? i : -1).filter(i => i >= 0), at = [[0, 4500, -1350], [2, 3850, -2300], [4, -4200, 1800]];
  F.forEach((i, n) => { const [li, x, y] = at[n]; HVN.feathers[i] = [4, OLY[li].at[0] + x, OLY[li].at[1] + y]; });
  OLY.forEach((L, i) => { L.i = i; L.cx = HVN.x + zx + L.at[0]; L.cy = HVN.y + zy + L.at[1];
    const turn = P => P.reduce((n, [x, y], k) => { const [u, v] = P[(k + 1) % P.length]; return n + x*v - u*y; }, 0);
    L.floors.forEach(f => { if (turn(f[1]) < 0) f[1] = f[1].slice().reverse(); });   /* all floors wound the same way: walls, rails and maps rely on it */
    L.walk = L.floors.map(([, P]) => ({ P, x0: Math.min(...P.map(p => p[0])), x1: Math.max(...P.map(p => p[0])), y0: Math.min(...P.map(p => p[1])), y1: Math.max(...P.map(p => p[1])) })); });
})();

/* the layer a world point belongs to (by the box round it), or null */
const olyLayerAt = (x, y) => OLY.find(L => Math.abs(x - L.cx) < 6200 && y - L.cy > -5200 && y - L.cy < 5000) || null;
function olyInPoly(P, x, y){ let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) inside = !inside; } return inside; }
/* is the layer's own point (x, y) something to stand on? */
function olyOnFloor(L, x, y){ for (const h of L.holes || []) if (olyInPoly(h, x, y)) return false;
  for (const f of L.walk) if (x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1 && olyInPoly(f.P, x, y)) return true; return false; }
const olyWalk = (x, y) => { const L = olyLayerAt(x, y); return !!L && olyOnFloor(L, x - L.cx, y - L.cy); };
const olyDown = (S, id) => !!(S && S.hv && S.hv.kills && S.hv.kills[id]);   /* has this keeper fallen in this run? */
/* a keeper who still stands cannot be walked through */
function olyBlocked(x, y, S){ const L = olyLayerAt(x, y); return !!L && !olyDown(S, L.boss) && Math.hypot(x - L.cx - OLY_BOSS[0], y - L.cy - OLY_BOSS[1]) < OLY_BOSS_R; }
/* the level of the ground. v2.48 no landing is empty any more: only the isle where a run begins is safe */
function olyPower(x, y){ const L = olyLayerAt(x, y); if (!L) return 0; const lx = x - L.cx, ly = y - L.cy;
  return L.lv[ly >= L.split ? 0 : 1]; }
/* the area map of one layer, in the shape hvnLevelMap() gives */
function olyLevelMap(L){ if (L._lm) return L._lm; const polys = L.walk.map(f => f.P.map(([x, y]) => [L.cx + x, L.cy + y])), sp = L.split;
  const x0 = Math.min(...L.walk.map(f => f.x0)) - 200, x1 = Math.max(...L.walk.map(f => f.x1)) + 200, y0 = Math.min(...L.walk.map(f => f.y0)) - 200, y1 = Math.max(...L.walk.map(f => f.y1)) + 200;
  const box = [L.cx + x0, L.cy + y0, L.cx + x1, L.cy + y1];
  const cells = [[box[0], box[1], box[2], L.cy + sp, L.lv[1]], [box[0], L.cy + sp, box[2], box[3], L.lv[0]]];
  const same = L.lv[0] === L.lv[1];
  return (L._lm = { clip: [], boxes: [], polys, cells, box, lines: same ? [] : [[box[0], L.cy + sp, box[2], L.cy + sp]],
    labels: same ? [[L.cx, L.cy - 600, L.lv[0]]] : [[L.cx, L.cy - 700, L.lv[1]], [L.cx, L.cy + 1550, L.lv[0]]] }); }

// ═══════════ the foes: every area of every layer has its own two (one of them an elite). None is used anywhere else. ═══════════
Object.assign(HV_MOBS, {
  hm_satyr: { id: 'hm_satyr', en: 'Reed Satyr', vi: 'Dã Thần Thổi Sáo', hue: 100, el: 'water', s: [1, 1, 1, 0] },
  he_centaur: { id: 'he_centaur', en: 'Centaur Outrider', vi: 'Nhân Mã Tuần Đồi', hue: 30, el: 'fire', elite: 1, s: [0.95, 1.12, 0.94, 0] },
  hm_harpy: { id: 'hm_harpy', en: 'Nest Harpy', vi: 'Điểu Nữ Giữ Tổ', hue: 200, el: 'thunder', s: [0.8, 1.2, 0.92, 0.08] },
  he_sphinx: { id: 'he_sphinx', en: 'Sphinx of the Stair', vi: 'Nhân Sư Giữ Bậc', hue: 45, el: 'light', elite: 1, s: [1.15, 0.92, 1.06, 0] },
  hm_tripod: { id: 'hm_tripod', en: 'Walking Tripod', vi: 'Đỉnh Đồng Biết Đi', hue: 35, el: 'fire', s: [1.25, 0.8, 1.05, 0] },
  he_bull: { id: 'he_bull', en: 'Colchis Bull', vi: 'Bò Đồng Phun Lửa', hue: 18, el: 'fire', elite: 1, s: [1.1, 1.1, 0.95, 0] },
  hm_maiden: { id: 'hm_maiden', en: 'Golden Handmaid', vi: 'Tỳ Nữ Vàng', hue: 48, el: 'light', s: [0.95, 0.95, 1.15, 0] },
  he_cyclops: { id: 'he_cyclops', en: 'Anvil Cyclops', vi: 'Độc Nhãn Thợ Rèn', hue: 25, el: 'thunder', elite: 1, s: [1.35, 1, 0.82, 0] },
  hm_hippocamp: { id: 'hm_hippocamp', en: 'Foam Hippocamp', vi: 'Hải Mã Bọt Sóng', hue: 185, el: 'water', s: [1.1, 0.95, 0.98, 0] },
  he_scylla: { id: 'he_scylla', en: 'Brood of Scylla', vi: 'Bầy Con Scylla', hue: 265, el: 'dark', elite: 1, s: [1, 1.1, 0.95, 0.05] },
  hm_siren: { id: 'hm_siren', en: 'Shell Siren', vi: 'Ngư Nữ Vỏ Ốc', hue: 320, el: 'water', s: [0.85, 1.05, 0.95, 0.15] },
  he_triton: { id: 'he_triton', en: 'Conch Triton', vi: 'Hải Thần Thổi Ốc', hue: 170, el: 'thunder', elite: 1, s: [1.15, 0.98, 1, 0] },
  hm_spartoi: { id: 'hm_spartoi', en: 'Tooth-Sown Soldier', vi: 'Chiến Binh Răng Rồng', hue: 55, el: 'light', s: [0.9, 1.1, 1, 0] },
  he_horse: { id: 'he_horse', en: 'The Wooden Horse', vi: 'Ngựa Gỗ', hue: 28, el: 'fire', elite: 1, s: [1.45, 0.85, 0.9, 0] },
  hm_aspis: { id: 'hm_aspis', en: 'Living Aspis', vi: 'Khiên Sống', hue: 42, el: 'light', s: [0.95, 0.82, 1.35, 0] },
  he_gorgon: { id: 'he_gorgon', en: 'Gorgon Sentry', vi: 'Xà Nữ Canh Gác', hue: 110, el: 'dark', elite: 1, s: [1, 1.08, 0.98, 0.04] },
  hm_gale: { id: 'hm_gale', en: 'Gale Imp', vi: 'Tiểu Quỷ Gió Lốc', hue: 195, el: 'thunder', s: [0.78, 1.25, 0.92, 0.08] },
  he_hundred: { id: 'he_hundred', en: 'The Hundred-Handed', vi: 'Kẻ Trăm Tay', hue: 230, el: 'thunder', elite: 1, s: [1.3, 0.95, 0.9, 0] },
  hm_eaglet: { id: 'hm_eaglet', en: 'Bolt Eaglet', vi: 'Ưng Non Ngậm Sét', hue: 50, el: 'thunder', s: [0.82, 1.1, 0.9, 0.18] },
  he_chimera: { id: 'he_chimera', en: 'Chimera', vi: 'Quái Thú Ba Đầu', hue: 15, el: 'fire', elite: 1, s: [1.05, 1.18, 0.9, 0.02] },
  hm_idol: { id: 'hm_idol', en: 'Fallen Idol', vi: 'Mặt Tượng Vỡ', hue: 250, el: 'dark', s: [1.15, 0.9, 1.1, 0] },
  he_nike: { id: 'he_nike', en: 'Broken Victory', vi: 'Chiến Thắng Cụt Đầu', hue: 275, el: 'dark', elite: 1, s: [0.95, 1.15, 0.95, 0.05] },
  hm_plume: { id: 'hm_plume', en: 'Black Plume', vi: 'Lông Vũ Hóa Tinh', hue: 280, el: 'dark', s: [0.75, 1.2, 0.95, 0.15] },
  he_titanhand: { id: 'he_titanhand', en: 'Hand of a Titan', vi: 'Bàn Tay Titan', hue: 15, el: 'fire', elite: 1, s: [1.4, 1, 0.85, 0] },
  hm_ker: { id: 'hm_ker', en: 'Ker of the Pit', vi: 'Tử Linh Vực Sâu', hue: 290, el: 'dark', s: [0.85, 1.2, 0.95, 0.05] },
  he_cerberus: { id: 'he_cerberus', en: 'Cerberus', vi: 'Chó Ngao Ba Đầu', hue: 0, el: 'fire', elite: 1, s: [1.2, 1.08, 0.95, 0.02] } });
const OLY_FOES = [   /* [south area, north area] of each layer */
  [['hm_satyr', 'he_centaur'], ['hm_harpy', 'he_sphinx']], [['hm_tripod', 'he_bull'], ['hm_maiden', 'he_cyclops']], [['hm_hippocamp', 'he_scylla'], ['hm_siren', 'he_triton']],
  [['hm_spartoi', 'he_horse'], ['hm_aspis', 'he_gorgon']], [['hm_gale', 'he_hundred'], ['hm_eaglet', 'he_chimera']], [['hm_idol', 'he_nike'], ['hm_plume', 'he_titanhand']], [['hm_ker', 'he_cerberus'], ['hm_ker', 'he_cerberus']]];
HV_POOL[4] = { areas: {} }; OLY.forEach((L, i) => L.lv.forEach((lv, k) => { HV_POOL[4].areas[lv] = OLY_FOES[i][k]; }));
/* the keepers. Levels are a first guess. The last one on top conquers the region; the one below is a secret. */
Object.assign(HV_BOSS, { h_talos: { lv: 52000 }, h_hephaestus: { lv: 72000 }, h_poseidon: { lv: 97000 }, h_athena: { lv: 130000 }, h_zeus: { lv: 170000 }, h_lucifer: { lv: 220000, final: 4, m: 2000 }, h_hades: { lv: 1400000, m: 1000 } });
for (const L of OLY) HV_SECRET[L.boss] = S => !olyDown(S, L.boss);   /* a fallen keeper leaves the mountain until the next run */
Object.assign(I18N.en, { hz4: 'Mount Olympus', olySealed: 'The way up is sealed.', hvConqZ: '{z} conquered', olyBowl0: 'Her bowl is empty.', olyBowl1: 'Her bowl is not yet full.', olyBowl2: 'She does not stir yet.', olyBowl3: 'The ground remembers the way down.', olySeed: 'A small red seed.' });
Object.assign(I18N.vi, { hz4: 'Núi Olympus', olySealed: 'Lối lên vẫn bị phong ấn.', hvConqZ: 'Đã chinh phục {z}', olyBowl0: 'Cái bát của nàng trống không.', olyBowl1: 'Cái bát vẫn chưa đầy.', olyBowl2: 'Nàng vẫn chưa động đậy.', olyBowl3: 'Mặt đất nhớ ra lối đi xuống.', olySeed: 'Một hạt đỏ nhỏ.' });
