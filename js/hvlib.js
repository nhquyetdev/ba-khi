// ===================== v2.36 — The Infinite Library: rooms joined by doors =====================
// Every time you enter, the rooms are placed anew on a 5 × 5 plan. You only ever see the one you stand in.
// The great hall is in the middle and the chamber of the last keeper is right under it. Many ways lead to the middle.
// This file: the plan, walking, doors and the things in the rooms that react. Drawing is in render48.js, hooks in game.js.
'use strict';
const HVL = (() => {
  const X0 = 300000, Y0 = -420000, W = 4600, H = 10800, CX = X0 + W/2, CY = Y0 + H/2, COLS = 5;
  const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }, OPP = { n: 's', s: 'n', w: 'e', e: 'w' };
  const rngOf = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // width, height, floor
  const KIND = {
    entry: [1700, 1400, 'wood'], hub: [2600, 2000, 'hall'], heart: [2800, 2600, 'sanct'], keeper: [2400, 1900, 'keep'],
    paint: [2200, 1500, 'gallery'], flip: [2200, 1800, 'board'], bridge: [2200, 2000, 'marble'], balcony: [2300, 2100, 'gallery'],
    dark: [2200, 1800, 'dark'], long_v: [1300, 3600, 'board'], long_h: [3800, 1200, 'wood'], ink: [2100, 1700, 'stone'],
    clock: [2200, 1900, 'clock'], star: [2000, 1600, 'night'], scribe: [2000, 1600, 'wood'], seal: [2200, 1900, 'stone'],
    vault: [1200, 1000, 'gold'], alcove: [1100, 950, 'night'], path: [2200, 10400, 'path'],
  };

  // ---------------- the plan: which cells hold a room, and which doors join them ----------------
  function plan(rnd){
    const key = (i, j) => j*COLS + i, at = c => [c % COLS, (c/COLS) | 0], HUB = key(2, 2), HEART = key(2, 3);
    const step = (c, d) => { const [i, j] = at(c), k = i + DIRS[d][0], l = j + DIRS[d][1]; return k < 0 || l < 0 || k >= COLS || l >= COLS ? -1 : key(k, l); };
    const cells = new Set([HUB, key(2, 1), key(1, 2), key(3, 2)]);
    while (cells.size < 20) { const front = []; for (const c of cells) for (const d in DIRS) { const k = step(c, d); if (k >= 0 && k !== HEART && !cells.has(k)) front.push(k); } cells.add(front[Math.floor(rnd()*front.length)]); }
    const link = new Map([...cells, HEART].map(c => [c, {}]));
    const join = (a, d) => { const b = step(a, d); link.get(a)[d] = b; link.get(b)[OPP[d]] = a; };
    const up = new Map([...cells].map(c => [c, c])), root = c => { while (up.get(c) !== c) c = up.get(c); return c; }, unite = (a, b) => up.set(root(a), root(b));
    for (const d of ['n', 'w', 'e']) { join(HUB, d); unite(HUB, step(HUB, d)); }
    const pairs = []; for (const c of cells) for (const d of ['e', 's']) { const k = step(c, d); if (k >= 0 && cells.has(k) && c !== HUB && k !== HUB) pairs.push([c, d, k]); }
    const spare = [];
    for (const [c, d, k] of shuffle(pairs, rnd)) { if (root(c) === root(k)) spare.push([c, d]); else { join(c, d); unite(c, k); } }
    for (const [c, d] of spare.slice(0, 6)) join(c, d);                                  // loops: more than one way to the middle
    join(HUB, 's');
    return { cells: [...cells, HEART], link, HUB, HEART, at, step };
  }
  function distFrom(P, s){ const dist = new Map([[s, 0]]), q = [s]; for (let i = 0; i < q.length; i++) for (const n of Object.values(P.link.get(q[i]))) if (!dist.has(n)) { dist.set(n, dist.get(q[i]) + 1); q.push(n); } return dist; }
  // wall up the north side of a room, if the rest stays reachable without that door
  function freeNorth(P, c){ const b = P.link.get(c).n; if (b === undefined) return true; if (b === P.HUB) return false;
    delete P.link.get(c).n; delete P.link.get(b).s; if (distFrom(P, P.HUB).size === P.cells.length) return true;
    P.link.get(c).n = b; P.link.get(b).s = c; return false; }

  // which room is what; returns null when this plan cannot hold them all (then another is drawn)
  function assign(rnd){
    const P = plan(rnd), type = new Map([[P.HUB, 'hub'], [P.HEART, 'heart']]), deg = c => Object.keys(P.link.get(c)).length;
    const free = () => shuffle(P.cells.filter(c => !type.has(c)), rnd);
    let d = distFrom(P, P.HUB);
    const far = free().filter(c => d.get(c) >= 2); if (!far.length) return null;
    const entry = far[0]; type.set(entry, 'entry');
    const seal = free().sort((a, b) => d.get(b) - d.get(a)).find(c => freeNorth(P, c)); if (seal === undefined) return null; type.set(seal, 'seal');
    for (const t of ['paint', 'balcony', 'star']) { const c = free().find(c => freeNorth(P, c)); if (c === undefined) return null; type.set(c, t); }
    d = distFrom(P, P.HUB);
    // a keeper at the end of a dead end, with the chasm room in front of it
    const lone = free().filter(c => deg(c) === 1 && !type.has(Object.values(P.link.get(c))[0]));
    if (!lone.length) return null;
    const behind = lone[0], front = Object.values(P.link.get(behind))[0]; type.set(behind, 'keeper'); type.set(front, 'bridge');
    const rest = free().sort((a, b) => (deg(a) === 1 ? 0 : 1) - (deg(b) === 1 ? 0 : 1) || d.get(b) - d.get(a));
    for (const c of rest.slice(0, 5)) type.set(c, 'keeper');
    const left = free(), others = ['flip', 'dark', 'long_v', 'long_h', 'ink', 'clock', 'scribe'];
    if (left.length !== others.length) return null;
    left.forEach((c, i) => type.set(c, others[i]));
    return { P, type, entry, gated: [front, behind] };
  }

  /* v2.38 what a room is like this time: its shelves, what stands in it and what lies on its floor. [wall style, things that stand there] */
  const THEMES = {
    stacks: ['wood', [['stack', 55], ['stack', 55], ['candles', 32]]], scrolls: ['scroll', [['scrollrack', 90], ['candles', 32], ['stack', 55]]],
    catalog: ['cab', [['cabinet', 100], ['ladder', 45], ['stack', 55]]], garden: ['wood', [['papertree', 60], ['papertree', 60], ['bench', 80]]],
    chapel: ['wood', [['statue', 70], ['candles', 32], ['candles', 32]]], bindery: ['wood', [['press', 100], ['inkpot', 60], ['stack', 55]]],
    atlas: ['cab', [['mapstand', 105], ['telescope', 60], ['hourglass', 45]]], ruin: ['scroll', [['fallen', 120], ['stack', 55], ['candles', 32]]] };

  // ---------------- one room ----------------
  function makeRoom(rnd, type, id, cell){
    const [w, h, floor] = KIND[type], x0 = CX - w/2, y0 = CY - h/2, x1 = CX + w/2, y1 = CY + h/2;
    const r = { id, type, cell, w, h, floor, x0, y0, x1, y1, cx: CX, cy: CY, floors: [[x0, y0, x1, y1]], doors: [], walls: [], shift: [], flipWalls: null, props: [], floats: [], crystals: [], pools: [], chests: [], stairs: [], runes: [], v: Math.floor(rnd()*997) };
    return r;
  }
  const doorAt = (r, side) => side === 'n' ? [r.cx, r.y0] : side === 's' ? [r.cx, r.y1] : side === 'w' ? [r.x0, r.cy] : [r.x1, r.cy];
  function addDoor(r, side, kind, to, x, y){ const [dx, dy] = doorAt(r, side); const d = { side, kind, to, x: x === undefined ? dx : x, y: y === undefined ? dy : y }; r.doors.push(d); return d; }
  // where you stand after coming in by this side
  const inside = (r, side, x) => side === 'n' ? [x === undefined ? r.cx : x, r.y0 + 190] : side === 's' ? [x === undefined ? r.cx : x, r.y1 - 190] : side === 'w' ? [r.x0 + 210, r.cy] : [r.x1 - 210, r.cy];

  function furnish(rnd, M, r){
    const { x0, y0, x1, y1, cx, cy, w, h } = r, mk = (a, b, c, d, hh, st, o) => ({ x0: a, y0: b, x1: c, y1: d, h: hh, st: st || 'wood', v: Math.floor(rnd()*997), ...o });
    const wall = (...a) => r.walls.push(mk(...a));
    const prop = (t, x, y, rad, o) => r.props.push({ t, x, y, rad, a: Math.floor(rnd()*3), ...o });
    // shelves stand in the four quarters only; the lanes from each door to the middle stay clear
    const pat = Math.floor(rnd()*5);   /* how the shelves stand this time: scattered · rows · columns · corners · blocks */
    const quarters = (n, hh, st, lane = 210, keep = () => true) => {
      for (const qx of [0, 1]) for (const qy of [0, 1]) { const ax = qx ? cx + lane : x0 + 190, bx = qx ? x1 - 190 : cx - lane, ay = qy ? cy + lane : y0 + 320, by = qy ? y1 - 230 : cy - lane, made = [];
        if (pat && n > 1) { const qw = bx - ax, qh = by - ay, mx = (ax + bx)/2, my = (ay + by)/2, L = Math.min(qw, 460), D = Math.min(qh, 360);
          const boxes = pat === 1 && qh >= 300 ? [[mx - L/2, ay, mx + L/2, ay + 70], [mx - L/2, by - 70, mx + L/2, by]]
            : pat === 2 && qw >= 300 ? [[ax, my - D/2, ax + 80, my + D/2], [bx - 80, my - D/2, bx, my + D/2]]
            : pat === 3 ? [[qx ? bx - L : ax, qy ? by - 70 : ay, qx ? bx : ax + L, qy ? by : ay + 70], [qx ? bx - 80 : ax, qy ? by - D : ay + 70, qx ? bx : ax + 80, qy ? by - 70 : ay + D]]
            : [[mx - Math.min(qw, 320)/2, my - Math.min(qh, 190)/2, mx + Math.min(qw, 320)/2, my + Math.min(qh, 190)/2]];
          let put = 0; for (const box of boxes) if (box[2] - box[0] >= 60 && box[3] - box[1] >= 60 && keep(box)) { wall(...box, hh, st); put++; }
          if (put) continue; }
        for (let k = 0; k < 30 && made.length < n; k++) { const flat = rnd() < 0.62, len = 260 + rnd()*300, ww = flat ? Math.min(len, bx - ax) : 80, dd = flat ? 70 : Math.min(len*0.8, by - ay); if (ww > bx - ax || dd > by - ay || ww < 60 || dd < 60) continue;
          const a = ax + rnd()*(bx - ax - ww), b = ay + rnd()*(by - ay - dd), box = [a, b, a + ww, b + dd];
          if (made.some(q => box[0] < q[2] + 130 && box[2] > q[0] - 130 && box[1] < q[3] + 130 && box[3] > q[1] - 130) || !keep(box)) continue; made.push(box); wall(...box, hh, st); } } };
    const dress = (n, types) => { for (let k = 0; k < 40 && n > 0; k++) { const x = x0 + 160 + rnd()*(w - 320), y = y0 + 260 + rnd()*(h - 420); if (Math.abs(x - cx) < 260 || Math.abs(y - cy) < 250) continue;
        if (r.walls.some(q => x > q.x0 - 110 && x < q.x1 + 110 && y > q.y0 - 110 && y < q.y1 + 110) || r.pools.some(p => Math.hypot(x - p.x, y - p.y) < p.rx + 90) || r.props.some(p => Math.hypot(x - p.x, y - p.y) < 200)) continue;
        const [t, rad] = types[Math.floor(rnd()*types.length)]; prop(t, x, y, rad); n--; } };
    const STUDY = [['lamp', 26], ['books', 42], ['lectern', 42], ['desk', 70], ['globe', 46]];
    const books = n => { for (let i = 0; i < n; i++) r.floats.push({ x: x0 + 120 + rnd()*(w - 240), y: y0 + 240 + rnd()*(h - 360), h: 150 + rnd()*210, p: rnd()*6.283, c: Math.floor(rnd()*5) }); };

    switch (r.type) {
      case 'entry': M.exit = [cx - 430, cy + 290]; M.start = [cx - 160, cy + 170]; prop('desk', cx + 420, cy - 260, 75); prop('books', cx + 560, cy - 190, 42); prop('lamp', cx - 520, cy - 300, 26); prop('lectern', cx - 320, cy - 320, 42); books(5); break;
      case 'hub': prop('bigbook', cx, cy - 20, 300);
        for (let k = 0; k < 4; k++) { const a = Math.PI/4 + k*Math.PI/2; prop('pillar', cx + Math.cos(a)*850, cy + Math.sin(a)*640, 70); prop('lamp', cx + Math.cos(a)*520, cy + Math.sin(a)*440, 28); }
        prop('globe', x0 + 330, y0 + 420, 46); prop('orrery', x1 - 340, y0 + 440, 75); prop('desk', x0 + 360, y1 - 330, 75); prop('desk', x1 - 360, y1 - 330, 75); books(12); break;
      case 'heart': for (let k = 0; k < 10; k++) { const a = k/10*6.283;   /* v3.0.2 turned a little: nothing stands in the line from the door */
        prop(k % 2 ? 'lamp' : 'lectern', cx + Math.cos(a)*1020, cy + 180 + Math.sin(a)*820, k % 2 ? 28 : 42); } books(8); break;
      case 'keeper':
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) prop('pillar', cx + sx*600, cy + sy*430, 70);
        for (const sx of [-1, 1]) { const a = sx < 0 ? x0 + 150 : x1 - 230; wall(a, y0 + 360, a + 80, cy - 260, 200, 'ink'); wall(a, cy + 260, a + 80, y1 - 260, 200, 'ink'); }
        prop('lamp', cx - 330, cy - 470, 28); prop('lamp', cx + 330, cy - 470, 28); books(6); break;
      case 'paint':
        quarters(2, 170, 'wood', 240, b => b[1] > y0 + 470); dress(3, STUDY); books(4);
        M.paint = { loops: 0, odd: -1, solved: 0, scenes: shuffle([0, 1, 2, 3], rnd), xs: [-600, -305, 305, 600].map(k => cx + k) }; break;
      case 'flip': {
        const bx = cx + w*0.18, by = cy + h*0.18;
        r.flipWalls = [[mk(x0, by - 40, x1, by + 40, 190, 'ink')], [mk(bx - 45, y0 + 10, bx + 45, y1 - 10, 190, 'ink')]];
        r.runes = [{ x: x0 + 420, y: y0 + 470 }, { x: x0 + 420, y: y1 - 250 }, { x: x1 - 230, y: y1 - 250 }];
        quarters(1, 150, 'wood', 240, b => !(b[1] < by + 190 && b[3] > by - 190) && !(b[0] < bx + 190 && b[2] > bx - 190) && !r.runes.some(u => u.x > b[0] - 200 && u.x < b[2] + 200 && u.y > b[1] - 200 && u.y < b[3] + 200));
        books(9); break; }
      case 'bridge': break;   // laid once the doors are known (below)
      case 'balcony': {
        r.gallery = y0 + 440; wall(x0, r.gallery - 26, x1, r.gallery + 26, 96, 'wood', { rail: 1 });
        quarters(2, 180, 'wood', 220, b => b[1] > r.gallery + 170); dress(3, STUDY); books(5);
        r.stairs.push({ x: x1 - 290, y: y0 + 230, armed: false, to: 'long_v' }); r.chests.push({ x: x0 + 320, y: y0 + 230, id: 'gallery', m: 150 });
        prop('books', cx - 260, y0 + 160, 42); prop('lamp', cx + 260, y0 + 160, 26); prop('brokenstair', cx - 520, y0 + 540, 80); break; }
      case 'dark':
        quarters(3, 190, 'ink', 210);
        for (let i = 0; i < r.walls.length; i += 3) { const q = r.walls.splice(i, 1)[0]; if (!q) break; q.on = 1; q.cd = 1 + rnd()*4; r.shift.push(q); }
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) r.crystals.push({ x: cx + sx*(w*0.34), y: cy + sy*(h*0.3), r: 300 });
        dress(3, STUDY); break;
      case 'long_v': { let side = rnd() < 0.5 ? 0 : 1;
        for (let y = y0 + 700; y < y1 - 500; y += 520) { if (Math.abs(y - cy) < 330) continue; const len = w*0.62, a = side ? x1 - len : x0; wall(a, y - 40, a + len, y + 40, 200, 'wood'); prop('lamp', side ? x0 + 200 : x1 - 200, y, 26); side ^= 1; }
        r.stairs.push({ x: x0 + 240, y: y0 + 300, armed: false, to: 'balcony' }); books(10); break; }
      case 'long_h': { let side = rnd() < 0.5 ? 0 : 1;
        for (let x = x0 + 640; x < x1 - 480; x += 540) { if (Math.abs(x - cx) < 360) continue; const len = h*0.6, b = side ? y1 - len : y0; wall(x - 45, b, x + 45, b + len, 210, 'wood'); prop(rnd() < 0.5 ? 'lamp' : 'books', x, side ? y0 + 260 : y1 - 190, 30); side ^= 1; }
        books(12); break; }
      case 'ink':
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const rx = 220 + rnd()*110, ry = 150 + rnd()*80; r.pools.push({ x: cx + sx*(220 + rx + rnd()*Math.max(10, w/2 - 2*rx - 430)), y: cy + sy*(220 + ry + rnd()*Math.max(10, h/2 - 2*ry - 420)), rx, ry, p: rnd()*6.283 }); }
        dress(4, [['lamp', 26], ['books', 42], ['lectern', 42]]); books(6); break;
      case 'clock':
        quarters(2, 170, 'wood', 230);
        r.walls.splice(0).forEach((q, i) => r.shift.push({ ...q, grp: i % 2, on: i % 2 }));
        prop('orrery', cx - 620, cy - 120, 75); prop('lamp', cx + 640, cy + 120, 26); books(6); break;
      case 'star':
        quarters(2, 160, 'ink', 240, b => b[1] > y0 + 420); dress(3, [['orrery', 75], ['globe', 46], ['lamp', 26]]); books(7); break;
      case 'scribe':
        for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { const x = cx + sx*520, y = y0 + 430 + j*360 + (j > 1 ? 90 : 0); prop('desk', x - 150, y, 75); prop('desk', x + 150, y, 75); if (j === 1) prop('lamp', x, y - 90, 26); }
        wall(x0 + 160, y0 + 180, x0 + 240, cy - 230, 200, 'wood'); wall(x1 - 240, y0 + 180, x1 - 160, cy - 230, 200, 'wood'); books(8); break;
      case 'seal':
        for (const sx of [-1, 1]) { for (let j = 0; j < 3; j++) prop('pillar', cx + sx*420, y0 + 420 + j*430, 70); }
        quarters(1, 170, 'ink', 600); prop('lamp', cx - 260, y0 + 170, 26); prop('lamp', cx + 260, y0 + 170, 26); books(5); break;
      case 'vault': r.chests.push({ x: cx, y: cy - 110, id: 'vault', m: 200 }); prop('pillar', cx - 380, cy - 230, 70); prop('pillar', cx + 380, cy - 230, 70); prop('lamp', cx - 220, cy + 80, 26); prop('lamp', cx + 220, cy + 80, 26); break;
      case 'alcove': r.chests.push({ x: cx, y: cy - 100, id: 'alcove', m: 100 }); prop('lamp', cx - 260, cy - 180, 26); prop('books', cx + 270, cy - 170, 42); break;
      case 'path':
        r.floors = [[x0, y0, x1, y0 + 2100], [cx - 330, y0 + 1900, cx + 330, y1]];
        M.hidden = { x: cx, y: y0 + 1000 };
        for (let y = y1 - 900; y > y0 + 2500; y -= 1300) for (const sx of [-1, 1]) prop('candles', cx + sx*280, y, 30);
        break;
    }
  }
  // the chasm: between the main floor and the door that leads to the keeper behind it
  function cleave(rnd, r, side){
    const { x0, y0, x1, y1, cx, cy, w, h } = r, vert = side === 'w' || side === 'e', sign = side === 'n' || side === 'w' ? -1 : 1, HALF = 125;
    const mid = vert ? cx + sign*w*0.2 : cy + sign*h*0.2;
    const c = vert ? { x0: mid - HALF, y0, x1: mid + HALF, y1, vert, side } : { x0, y0: mid - HALF, x1, y1: mid + HALF, vert, side };
    const off = (rnd() < 0.5 ? -1 : 1)*(vert ? h : w)*0.24;
    c.at = vert ? cy + off : cx + off;                                                   // where the pages will lie
    r.chasm = c;
    r.lectern = vert ? { x: mid - sign*(HALF + 90), y: c.at - 210 } : { x: c.at - 210, y: mid - sign*(HALF + 90) };
    // the missing book: somewhere in a far corner of the main floor
    const bx = vert ? cx - sign*w*(0.2 + rnd()*0.16) : cx + (rnd() < 0.5 ? -1 : 1)*w*(0.2 + rnd()*0.16);
    const by = vert ? cy + (rnd() < 0.5 ? -1 : 1)*h*(0.2 + rnd()*0.16) : cy - sign*h*(0.2 + rnd()*0.16);
    r.book = { x: bx, y: by };
    for (let k = 0; k < 60 && r.walls.length < 6; k++) { const flat = rnd() < 0.6, ww = flat ? 300 + rnd()*260 : 80, dd = flat ? 70 : 260 + rnd()*220, a = x0 + 190 + rnd()*(w - 380 - ww), b = y0 + 300 + rnd()*(h - 500 - dd), box = [a, b, a + ww, b + dd];
      const hits = (p, q, pad) => box[0] < p + pad && box[2] > p - pad && box[1] < q + pad && box[3] > q - pad;
      if (Math.abs((box[0] + box[2])/2 - cx) < 210 + ww/2 || Math.abs((box[1] + box[3])/2 - cy) < 210 + dd/2) continue;
      if (box[0] < c.x1 + 170 && box[2] > c.x0 - 170 && box[1] < c.y1 + 170 && box[3] > c.y0 - 170) continue;
      if (hits(r.book.x, r.book.y, 190) || hits(r.lectern.x, r.lectern.y, 220) || r.walls.some(q => box[0] < q.x1 + 130 && box[2] > q.x0 - 130 && box[1] < q.y1 + 130 && box[3] > q.y0 - 130)) continue;
      r.walls.push({ x0: box[0], y0: box[1], x1: box[2], y1: box[3], h: 170, st: 'wood', v: Math.floor(rnd()*997) }); }
    for (let i = 0; i < 7; i++) r.floats.push({ x: x0 + 120 + rnd()*(w - 240), y: y0 + 240 + rnd()*(h - 360), h: 150 + rnd()*210, p: rnd()*6.283, c: Math.floor(rnd()*5) });
  }

  /* things that belong to the room's theme, placed only where they can never close a way */
  function decorate(rnd, M, r){
    const T = THEMES[r.theme]; if (!T) return; const [wst, things] = T, { x0, y0, cx, cy, w, h } = r;
    r.shellSt = wst; for (const q of r.walls.concat(r.shift)) if (q.st === 'wood' && !q.rail) q.st = wst;
    const boxes = r.walls.concat(r.shift, r.flipWalls ? r.flipWalls[0].concat(r.flipWalls[1]) : [], r.chasm ? [r.chasm] : []);
    const spots = [r.book, r.lectern, r.type === 'entry' ? { x: M.start[0], y: M.start[1] } : null, r.type === 'entry' ? { x: M.exit[0], y: M.exit[1] } : null, r.keeper ? { x: r.keeper[0], y: r.keeper[1], far: 620 } : null].concat(r.runes, r.stairs, r.chests).filter(Boolean);
    const top = r.type === 'balcony' ? r.gallery + 200 : r.type === 'paint' ? y0 + 520 : y0 + 260;
    let want = 3 + Math.floor(rnd()*3) + Math.floor(w*h/2600000);
    for (let k = 0; k < 140 && want > 0; k++) { const [t, rad] = things[Math.floor(rnd()*things.length)], x = x0 + 150 + rad + rnd()*Math.max(1, w - 300 - rad*2), y = top + rnd()*Math.max(1, r.y1 - 200 - top);
      const lx = r.type === 'long_v' ? 0 : 250 + rad, ly = r.type === 'long_h' ? 0 : 240 + rad*0.7;
      if (Math.abs(x - cx) < lx || Math.abs(y - cy) < ly) continue;
      if (boxes.some(q => x > q.x0 - rad - 130 && x < q.x1 + rad + 130 && y > q.y0 - rad - 110 && y < q.y1 + rad + 110)) continue;
      if (r.props.some(p => Math.hypot(x - p.x, y - p.y) < p.rad + rad + 140) || r.pools.some(p => Math.hypot(x - p.x, y - p.y) < p.rx + rad + 110)) continue;
      if (spots.some(p => Math.hypot(x - p.x, y - p.y) < (p.far || 190 + rad)) || r.doors.some(d => Math.hypot(x - d.x, y - d.y) < 340 + rad)) continue;
      r.props.push({ t, x, y, rad, a: Math.floor(rnd()*3) }); want--; }
  }

  // ---------------- one library ----------------
  function build(seed, nKeep = 6){
    const rnd = rngOf(seed);
    let A = null; for (let k = 0; k < 500 && !A; k++) A = assign(rnd);
    const { P, type, entry, gated } = A;
    const M = { seed, t: 0, rooms: [], seen: new Set(), cur: 0, hold: null, flip: 0, flipT: 9, carry: 0, bridged: 0, bridgeT: 0, taken: {}, doorOpen: 0, key: null, shy: { open: 0, t: 0, left: 0, dx: 0, dy: 1 }, secret: 0, appear: null };
    const index = new Map();
    for (const c of P.cells) { const r = makeRoom(rnd, type.get(c), M.rooms.length, P.at(c)); index.set(c, r.id); M.rooms.push(r); }
    for (const c of P.cells) { const r = M.rooms[index.get(c)]; for (const [side, to] of Object.entries(P.link.get(c))) addDoor(r, side, 'link', index.get(to)); }
    const off = t => { const r = makeRoom(rnd, t, M.rooms.length, null); M.rooms.push(r); return r; };
    const vault = off('vault'), alcove = off('alcove'), path = off('path');
    for (const r of M.rooms) furnish(rnd, M, r);
    const of = t => M.rooms.find(r => r.type === t);
    const br = M.rooms[index.get(gated[0])], behind = index.get(gated[1]);
    cleave(rnd, br, br.doors.find(d => d.to === behind).side);
    const paint = of('paint'), star = of('star'), seal = of('seal'), balcony = of('balcony'), longV = of('long_v');
    addDoor(paint, 'n', 'loop', paint.id);
    addDoor(vault, 's', 'back', paint.id);
    addDoor(star, 'n', 'shy', alcove.id).shut = 1;
    addDoor(alcove, 's', 'back', star.id);
    addDoor(seal, 'n', 'seal', path.id);
    addDoor(path, 's', 'back', seal.id);
    balcony.stairs[0].to = longV.id; longV.stairs[0].to = balcony.id;
    M.ids = { vault: vault.id, alcove: alcove.id, path: path.id, seal: seal.id, paint: paint.id, star: star.id };
    // the keepers: the weaker wait nearer to where you wake
    const d = distFrom(P, entry);
    M.keepers = P.cells.filter(c => type.get(c) === 'keeper').sort((a, b) => d.get(a) - d.get(b)).map(c => index.get(c)).slice(0, nKeep);
    M.heart = of('heart').id; M.hub = of('hub').id;
    M.keepers.forEach(i => { const r = M.rooms[i]; r.keeper = [r.cx, r.cy - 130]; });
    of('heart').keeper = [CX, CY + 170];
    for (const r of M.rooms) r.depth = r.cell ? d.get(P.cells[r.id]) : 3;
    const mix = shuffle(Object.keys(THEMES), rnd); let n = 0;
    for (const r of shuffle(M.rooms.filter(q => q.cell && q.type !== 'hub' && q.type !== 'heart'), rnd)) r.theme = mix[n++ % mix.length];
    for (const r of M.rooms) decorate(rnd, M, r);
    M.cur = index.get(entry); M.seen.add(M.cur);
    return M;
  }

  // ---------------- walking ----------------
  const room = M => M.rooms[M.cur];
  const inWall = (w, x, y) => x > w.x0 - 30 && x < w.x1 + 30 && y > w.y0 - 14 && y < w.y1 + 22;
  function onBridge(c, x, y){ return c.vert ? Math.abs(y - c.at) < 100 : Math.abs(x - c.at) < 100; }
  function walkIn(M, r, x, y){
    if (!r.floors.some(([a, b, c, d]) => x > a + 30 && x < c - 30 && y > b + 30 && y < d - 30)) return false;
    for (const w of r.walls) if (inWall(w, x, y)) return false;
    for (const w of r.shift) if (w.on && inWall(w, x, y)) return false;
    if (r.flipWalls) for (const w of r.flipWalls[M.flip]) if (inWall(w, x, y)) return false;
    for (const p of r.props) { const dx = x - p.x, dy = y - p.y; if (dx*dx + dy*dy*2.2 < p.rad*p.rad) return false; }
    for (const p of r.pools) { const dx = (x - p.x)/p.rx, dy = (y - p.y)/p.ry; if (dx*dx + dy*dy < 1) return false; }
    const c = r.chasm; if (c && x > c.x0 - 12 && x < c.x1 + 12 && y > c.y0 - 12 && y < c.y1 + 12 && !(M.bridged && onBridge(c, x, y))) return false;
    return true;
  }
  const walk = (M, x, y) => walkIn(M, room(M), x, y);
  // put someone who is no longer standing on anything back on the nearest ground
  function settle(M, me){
    if (walk(M, me.x, me.y)) return;
    for (let r = 12; r <= 480; r += 12) for (let k = 0; k < 16; k++) { const x = me.x + Math.cos(k*Math.PI/8)*r, y = me.y + Math.sin(k*Math.PI/8)*r; if (walk(M, x, y)) { me.x = x; me.y = y; return; } }
    const [x, y] = inside(room(M), room(M).doors[0].side); me.x = x; me.y = y;
  }
  // every spot of a room that can be walked to from a place in it (on a 60-wide grid)
  function reach(M, r, from){
    const STEP = 60, seen = new Set(), out = [], q = [[Math.round((from[0] - r.x0)/STEP), Math.round((from[1] - r.y0)/STEP)]];
    seen.add(q[0][0] + ',' + q[0][1]);
    for (let n = 0; n < q.length && n < 20000; n++) { const [i, j] = q[n];
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i + di, l = j + dj, key = k + ',' + l; if (seen.has(key)) continue; const x = r.x0 + k*STEP, y = r.y0 + l*STEP; if (!walkIn(M, r, x, y)) continue; seen.add(key); q.push([k, l]); out.push([x, y]); } }
    return out;
  }
  // a place in a room where something can lie: reachable, and away from the doors
  function spot(M, r, rnd = Math.random){
    const from = r.doors.find(d => d.kind === 'link' && (!r.chasm || d.side !== r.chasm.side)) || r.doors[0], all = reach(M, r, inside(r, from.side, from.x));
    const good = all.filter(([x, y]) => r.doors.every(d => Math.hypot(x - d.x, y - d.y) > 330) && r.runes.every(u => Math.hypot(x - u.x, y - u.y) > 200) && (r.gallery === undefined || y > r.gallery + 100));
    return good.length ? good[Math.floor(rnd()*good.length)] : inside(r, from.side, from.x);
  }

  // ---------------- going through ----------------
  // step into another room, at a place; `hold` is a door that must not take you back until you have walked away from it
  function goto(M, me, to, at, hold){
    M.cur = to; const r = room(M); me.x = at[0]; me.y = at[1]; M.hold = hold ? r.doors.find(d => d.side === hold && (hold !== 'n' || Math.abs(d.x - at[0]) < 130)) || null : null;
    M.holdT = 0; M.flip = 0; M.flipT = 9; Object.assign(M.shy, { open: 0, t: 0, dx: 0, dy: 0, facing: 0, px: at[0], py: at[1] }); const sd = r.doors.find(d => d.kind === 'shy'); if (sd) sd.shut = 1;
    for (const u of r.runes) u.on = 1; for (const s of r.stairs) s.armed = false;
    if (r.cell) M.seen.add(to);
    settle(M, me);
    return r;
  }
  // through a door of the room you are in
  function pass(M, me, d){
    const from = room(M);
    if (d.kind === 'loop') { loop(M); return goto(M, me, from.id, inside(from, 's'), 's'); }
    if (d.kind === 'link') { const side = OPP[d.side]; return goto(M, me, d.to, inside(M.rooms[d.to], side), side); }
    if (d.kind === 'vault' || d.kind === 'shy' || d.kind === 'seal') return goto(M, me, d.to, inside(M.rooms[d.to], 's'), 's');
    // back out of a hidden room: in front of the door you came by
    const dest = M.rooms[d.to], door = dest.doors.find(q => q.to === from.id), x = door.x;
    if (door.kind === 'shy') return goto(M, me, d.to, [dest.cx, dest.y0 + 330], null);
    return goto(M, me, d.to, inside(dest, 'n', x), 'n');
  }
  const doorZone = (r, d, x, y) => d.side === 'n' ? Math.abs(x - d.x) < 110 && y < d.y + 56 : d.side === 's' ? Math.abs(x - d.x) < 120 && y > d.y - 56 : d.side === 'w' ? Math.abs(y - d.y) < 120 && x < d.x + 56 : Math.abs(y - d.y) < 120 && x > d.x - 56;

  // ---------------- the puzzles ----------------
  // going round the corridor: one painting changes each time, and from the second time on one of them does not belong
  function loop(M){
    const q = M.paint; if (q.solved) return; q.loops++;
    if (q.loops < 2) { const i = Math.floor(Math.random()*4); q.scenes[i] = q.scenes[i] % 4 + 4; return; }
    let i = Math.floor(Math.random()*4); if (i === q.odd) i = (i + 1) % 4; q.odd = i;
  }
  // a painting is touched: 'open' · 'wrong' · 'none'
  function pick(M, i){
    const q = M.paint, r = M.rooms[M.ids.paint];
    if (q.solved) return 'none';
    if (q.odd < 0) return 'none';
    if (i === q.odd) { q.solved = 1; addDoor(r, 'n', 'vault', M.ids.vault, q.xs[i]); return 'open'; }
    q.loops = 0; q.odd = -1; q.scenes = q.scenes.map(s => s % 4); return 'wrong';
  }

  // one frame. Returns what happened
  function tick(M, dt, me){
    const ev = [], r = room(M), near = (p, d) => Math.hypot(me.x - p.x, me.y - p.y) < d;
    M.t += dt; M.flipT += dt; if (M.bridged) M.bridgeT += dt;
    // shelves that move
    for (const w of r.shift) {
      if (w.grp !== undefined) { const on = (Math.floor(M.t/3.2) % 2) === w.grp ? 1 : 0; if (on !== w.on && (!on || !inWall({ x0: w.x0 - 40, y0: w.y0 - 40, x1: w.x1 + 40, y1: w.y1 + 40 }, me.x, me.y))) w.on = on; }
      else if ((w.cd -= dt) <= 0) { w.cd = 2.5 + Math.random()*4; if (Math.hypot(me.x - (w.x0 + w.x1)/2, me.y - (w.y0 + w.y1)/2) > 560 && Math.random() < 0.6) w.on = w.on ? 0 : 1; } }
    // the rune that turns the room over
    for (const u of r.runes) { const on = near(u, 105); if (on && !u.on) { M.flip ^= 1; M.flipT = 0; ev.push({ e: 'flip' }); settle(M, me); } u.on = on; }
    // the missing book
    if (r.book && !M.carry && !M.bridged && near(r.book, 100)) { M.carry = 1; ev.push({ e: 'book' }); }
    if (r.lectern && M.carry && !M.bridged && near(r.lectern, 170)) { M.carry = 0; M.bridged = 1; M.bridgeT = 0; ev.push({ e: 'bridge' }); }
    for (const c of r.chests) if (!M.taken[c.id] && near(c, 115)) { M.taken[c.id] = 1; ev.push({ e: 'chest', c }); }
    if (M.key && M.key.room === M.cur && near(M.key, 100)) ev.push({ e: 'key' });
    // the door that will not be watched: it opens while you stand with your back to it, and closes while you walk at it
    const sd = r.doors.find(d => d.kind === 'shy');
    if (sd) { const S = M.shy, mx = me.x - (S.px === undefined ? me.x : S.px), my = me.y - (S.py === undefined ? me.y : S.py), l = Math.hypot(mx, my);
      if (l > 0.5 && l < 120) { S.dx = mx/l; S.dy = my/l; }
      const tx = sd.x - me.x, ty = sd.y - me.y, d = Math.hypot(tx, ty) || 1, facing = (S.dx*tx + S.dy*ty)/d, moving = l > 0.5;
      S.facing = facing;
      if (!S.open) { if (!moving && facing < -0.4 && d > 480) { S.t += dt; if (S.t > 1.3) { S.open = 1; S.left = 3.2; sd.shut = 0; ev.push({ e: 'shy', open: 1 }); } } else S.t = 0; }
      else { S.left = moving && facing > 0.3 ? S.left - dt : Math.min(3.2, S.left + dt*2); if (S.left <= 0) { S.open = 0; S.t = 0; sd.shut = 1; ev.push({ e: 'shy', open: 0 }); } } }
    M.shy.px = me.x; M.shy.py = me.y;
    for (const s of r.stairs) { if (!near(s, 160)) s.armed = true; else if (s.armed && near(s, 95)) ev.push({ e: 'stair', s }); }
    // doors
    M.holdT = (M.holdT || 0) + dt; if (M.hold && (M.holdT > 0.7 || Math.hypot(me.x - M.hold.x, me.y - M.hold.y) > 250)) M.hold = null;   /* v3.0.2 turn round at once and the door still takes you back */
    for (const d of r.doors) { if (d === M.hold || d.shut || !doorZone(r, d, me.x, me.y)) continue; ev.push({ e: 'door', d }); break; }
    settle(M, me);
    return ev;
  }
  return { X0, Y0, W, H, rngOf, build, walk, walkIn, settle, tick, reach, spot, goto, pass, pick, loop, inside, onBridge, doorAt };
})();
// the library is one very big "room": anywhere inside this box counts as being indoors
if (typeof HVN !== 'undefined') HVN.rooms.maze = { x: HVL.X0 + HVL.W/2, y: HVL.Y0 + HVL.H, w: HVL.W + 80, h: HVL.H + 100, p: 4200, maze: 1, door: 0, obj: [], boss: [] };
