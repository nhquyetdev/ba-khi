// v2.37.0 — The Library isle, seen from the south: a sea of cloud, bookshelf towers, the great gate, one long causeway and its forecourt;
// and behind the building the scholars' back yard. Every big piece is painted once at a fixed size; only small things move.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI;
  const H = (i, j = 0, k = 0) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(k | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
  const Q = 0.6;   /* world unit → sprite pixel (the wings and the deck use less) */
  const BIG = 1.32;   /* v2.38 the front of the Library: gate, door, rotunda and wings */
  const GOLD = '#c9a468', GOLD2 = '#f0d59a', GOLDD = '#7a5c34', DEEP = '#1c1632';
  const BOOKS = ['#7a4a5c', '#9a7450', '#4e5e88', '#7c5a86', '#5a7476', '#a8855c', '#6a5aa0', '#8a4a4a', '#c2ac88', '#465078'];
  const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v)*t).toString(16).padStart(2, '0')).join(''); };
  const SHADE = BOOKS.map(c => Array.from({ length: 8 }, (_, k) => mix(c, '#14102a', k/8*0.85)));

  // ---------------- small drawing tools ----------------
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const poly = (g, p, c, line, lw) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 4; g.stroke(); } };
  const ell = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); g.fill(); };
  const ring = (g, x, y, rx, ry, c, w, a0 = 0, a1 = TAU) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0, a1); g.stroke(); };
  const line = (g, a, b, c, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  const lg = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => gr.addColorStop(i/(stops.length - 1), s)); return gr; };
  const glow = (ctx, x, y, r, rgb, a) => { if (r < 1) return; const m = ctx.globalAlpha; ctx.globalAlpha = m*Math.max(0, Math.min(1, a)); ctx.drawImage(R.art.glowSprite(rgb, 1), x - r, y - r, r*2, r*2); ctx.globalAlpha = m; };
  const lit = (ctx, fn) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
  const star = (g, x, y, r, n, c, inr = 0.3, rot = -PI/2) => { const p = []; for (let i = 0; i < n*2; i++) { const a = rot + i*PI/n, q = i % 2 ? r*inr : r; p.push([x + Math.cos(a)*q, y + Math.sin(a)*q]); } poly(g, p, c); };
  const diamond = (g, x, y, w, h, c, edge = GOLDD) => { poly(g, [[x, y - h], [x + w, y], [x, y + h], [x - w, y]], c, edge, 6); poly(g, [[x, y - h*0.55], [x + w*0.4, y], [x, y]], 'rgba(255,255,255,0.55)'); };

  // ---------------- the cache of big pictures ----------------
  const cache = new Map(); let used = 0;
  function sprite(key, x0, y0, x1, y1, draw, q = Q){ let s = cache.get(key); if (s) return s;
    const c = make(Math.ceil((x1 - x0)*q), Math.ceil((y1 - y0)*q)), g = c.getContext('2d'); g.setTransform(q, 0, 0, q, -x0*q, -y0*q); draw(g); cache.set(key, s = { c, x0, y0, w: x1 - x0, h: y1 - y0 }); return s; }
  const blit = (ctx, s, sx, sy, z) => { const x = sx + s.x0*z, y = sy + s.y0*z, w = s.w*z, h = s.h*z; if (x > ctx.canvas.width || y > ctx.canvas.height || x + w < 0 || y + h < 0) return; ctx.drawImage(s.c, x, y, w, h); };

  // ---------------- clouds ----------------
  let puff = null;
  const cloudPic = () => { if (puff) return puff; puff = [0, 1, 2].map(v => { const c = make(512, 256), g = c.getContext('2d');
      const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.62, `rgba(${col},${a*0.82})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); };
      for (let i = 0; i < 16; i++) { const t = i/15, x = 70 + t*372 + (H(i, v, 1) - 0.5)*30, r = 34 + Math.sin(t*PI)*46 + H(i, v, 2)*16, y = 178 - Math.sin(t*PI)*46 - H(i, v, 3)*24; blob(x, y + 14, r, '132,120,184', 0.85); blob(x - 4, y - 6, r*0.84, '186,174,226', 0.8); blob(x - 9, y - 18, r*0.5, '232,224,252', 0.75); }
      return c; }); return puff; };
  const cloud = (ctx, x, y, w, v, a) => { const c = cloudPic()[v % 3], h = w*0.5; if (x + w/2 < 0 || x - w/2 > ctx.canvas.width || y + h/2 < 0 || y - h/2 > ctx.canvas.height) return; const m = ctx.globalAlpha; ctx.globalAlpha = m*a; ctx.drawImage(c, x - w/2, y - h/2, w, h); ctx.globalAlpha = m; };

  // ---------------- books on a flat shelf wall ----------------
  function shelf(g, x0, y0, x1, y1, seed, dim = 0, rowH = 112){
    rect(g, x0, y0, x1 - x0, y1 - y0, mix('#221a3c', '#14102a', dim/8));
    const rows = Math.max(1, Math.round((y1 - y0)/rowH)), rh = (y1 - y0)/rows;
    for (let r = 0; r < rows; r++) { const base = y0 + (r + 1)*rh - 10; let x = x0 + 8, k = 0;
      while (x < x1 - 14) { const bw = 13 + H(seed, r, k)*13, bh = rh*(0.55 + H(seed + 7, r, k)*0.3), col = SHADE[(H(seed + 3, r, k)*SHADE.length) | 0][Math.min(7, dim + (H(seed, k, r) < 0.3 ? 2 : 0))];
        if (H(seed + 9, r, k) < 0.07) { x += bw*1.6; k++; continue; }   /* a gap */
        if (H(seed + 11, r, k) < 0.06) { poly(g, [[x, base], [x + bh*0.5, base - bh*0.82], [x + bh*0.5 + bw, base - bh*0.7], [x + bw, base]], col); x += bh*0.5 + bw; k++; continue; }   /* one leaning */
        rect(g, x, base - bh, Math.min(bw - 2, x1 - x), bh, col); if (dim < 4) { rect(g, x, base - bh + 9, bw - 2, 4, 'rgba(240,213,154,0.45)'); rect(g, x, base - 14, bw - 2, 4, 'rgba(240,213,154,0.3)'); } x += bw; k++; }
      rect(g, x0, base, x1 - x0, 12, mix('#6a5e92', '#1c1632', dim/8)); rect(g, x0, base, x1 - x0, 3, `rgba(214,196,240,${0.45 - dim*0.05})`); rect(g, x0, base - rh + 10, x1 - x0, 16, 'rgba(8,4,20,0.35)'); } }

  // ═══════════ the gate front ═══════════
  const archPath = (g, hw, spring, apex, base = 0) => { g.beginPath(); g.moveTo(-hw, base); g.lineTo(-hw, spring); g.bezierCurveTo(-hw, spring - (spring - apex)*0.62, -hw*0.55, apex, 0, apex); g.bezierCurveTo(hw*0.55, apex, hw, spring - (spring - apex)*0.62, hw, spring); g.lineTo(hw, base); g.closePath(); };
  const arch = (g, hw, spring, apex, fill, base) => { archPath(g, hw, spring, apex, base); g.fillStyle = fill; g.fill(); };
  function cornice(g, x0, x1, y, t = 56){ rect(g, x0, y + t, x1 - x0, 26, 'rgba(8,4,20,0.4)'); rect(g, x0, y, x1 - x0, t, lg(g, 0, y, 0, y + t, ['#8d80b4', '#5a5082', '#3c345e'])); rect(g, x0, y, x1 - x0, 6, '#b7a9d8'); rect(g, x0, y + t*0.62, x1 - x0, 5, GOLD);
    for (let x = x0 + 30; x < x1 - 20; x += 74) rect(g, x, y + t - 4, 30, 20, '#4a416e'); }
  function banner(g, cx, top, bot, w){
    rect(g, cx - w/2 - 26, top - 16, w + 52, 18, GOLD); ell(g, cx - w/2 - 26, top - 7, 13, 13, GOLD2); ell(g, cx + w/2 + 26, top - 7, 13, 13, GOLD2);
    const shape = [[cx - w/2, top], [cx + w/2, top], [cx + w/2, bot - w*0.6], [cx, bot], [cx - w/2, bot - w*0.6]];
    poly(g, shape.map(([x, y]) => [x + 16, y + 20]), 'rgba(8,4,20,0.45)');
    poly(g, shape, lg(g, cx - w/2, 0, cx + w/2, 0, ['#241f5c', '#46409a', '#2c2670']), GOLD, 12);
    const k = 0.82; poly(g, [[cx - w/2*k, top + 30], [cx + w/2*k, top + 30], [cx + w/2*k, bot - w*0.66], [cx, bot - w*0.17], [cx - w/2*k, bot - w*0.66]], null, 'rgba(240,213,154,0.55)', 4);
    const my = top + (bot - top)*0.4; line(g, cx, top + 70, cx, bot - w*0.42, GOLD, 7); ring(g, cx, my, w*0.24, w*0.24, GOLD, 9); star(g, cx, my, w*0.4, 4, GOLD2, 0.2); star(g, cx, my, w*0.25, 4, GOLD, 0.25, -PI/4); ell(g, cx, my, 12, 12, DEEP); diamond(g, cx, top + 74, 15, 26, GOLD2); diamond(g, cx, bot - w*0.38, 13, 22, GOLD2); }
  function lanternBox(g, x, y, s = 1){ rect(g, x - 8*s, y + 62*s, 16*s, 40*s, GOLDD); poly(g, [[x - 44*s, y - 58*s], [x, y - 104*s], [x + 44*s, y - 58*s]], '#8a6a3c', GOLD2, 4*s);
    rect(g, x - 34*s, y - 58*s, 68*s, 112*s, '#ffdc92'); rect(g, x - 20*s, y - 46*s, 40*s, 88*s, '#fff4cc'); for (const k of [-34, 0, 34]) rect(g, x + k*s - 4*s, y - 58*s, 8*s, 112*s, GOLDD); rect(g, x - 44*s, y + 52*s, 88*s, 16*s, GOLD); rect(g, x - 44*s, y - 64*s, 88*s, 12*s, GOLD); }
  function paintGate(g){
    // the wall behind, stone courses
    rect(g, -960, -2620, 1920, 2620, lg(g, 0, -2620, 0, 0, ['#332a52', '#463c6a', '#4e4474', '#3a3158']));
    for (let y = -2600, r = 0; y < 0; y += 96, r++) { line(g, -960, y, 960, y, 'rgba(14,8,32,0.35)', 4); for (let x = -960 + (r % 2)*90; x < 960; x += 180) line(g, x, y, x, y + 96, 'rgba(14,8,32,0.28)', 4); }
    // bookshelf bays
    const bay = (x0, y0, x1, y1, seed) => { rect(g, x0 - 22, y0 - 26, x1 - x0 + 44, y1 - y0 + 44, '#5c5284'); rect(g, x0 - 22, y0 - 26, x1 - x0 + 44, 10, '#9d8fc4'); shelf(g, x0, y0, x1, y1, seed, 1); rect(g, x0 - 6, y0 - 6, x1 - x0 + 12, 8, GOLDD); };
    for (const k of [-1, 1]) { const [a, b] = k < 0 ? [-880, -590] : [590, 880]; bay(a, -2260, b, -1720, 40 + k); bay(a, -1540, b, -900, 60 + k); bay(a, -740, b, -130, 80 + k); }
    bay(-350, -2260, -40, -1730, 11); bay(40, -2260, 350, -1730, 12);
    cornice(g, -960, 960, -1660); cornice(g, -960, 960, -2400, 70);
    // the roof point
    poly(g, [[-620, -2400], [0, -2830], [620, -2400]], lg(g, 0, -2830, 0, -2400, ['#6a5f94', '#3a315c']), GOLD, 16); poly(g, [[-440, -2430], [0, -2735], [440, -2430]], '#2c2450', GOLDD, 8); star(g, 0, -2540, 92, 4, GOLD2, 0.22); ring(g, 0, -2540, 62, 62, GOLD, 8); diamond(g, 0, -2852, 26, 44, GOLD2);
    // the two great piers
    for (const k of [-1, 1]) { const cx = k*478;
      rect(g, cx - 108, -1520, 216, 1520, lg(g, cx - 108*k, 0, cx + 108*k, 0, ['#8779ac', '#665a8c', '#463d68', '#342c52']));
      for (const dx of [-52, -10, 32]) { rect(g, cx + dx, -1380, 20, 1180, 'rgba(14,8,32,0.3)'); rect(g, cx + dx + 20, -1380, 6, 1180, 'rgba(196,180,232,0.25)'); }
      for (const [y, w, h] of [[-90, 260, 90], [-150, 240, 60], [-1440, 240, 46], [-1560, 270, 60]]) { rect(g, cx - w/2, y, w, h, lg(g, 0, y, 0, y + h, ['#998bc0', '#5c5284'])); rect(g, cx - w/2, y, w, 8, '#c4b6e4'); rect(g, cx - w/2 + 10, y + h - 14, w - 20, 7, GOLD); }
      diamond(g, cx, -1180, 46, 62, '#dfe8ff', GOLD2); ring(g, cx, -1180, 70, 92, GOLD, 8);
      poly(g, [[cx - 110, -1560], [cx, -1700], [cx + 110, -1560]], '#5c5284', GOLD, 10); diamond(g, cx, -1728, 24, 40, GOLD2);
      rect(g, cx - 14, -640, 28, 46, GOLDD); lanternBox(g, cx, -600, 1.05); }
    // banners
    for (const k of [-1, 1]) banner(g, k*735, -1500, -470, 220);
    // the great arch, one ring inside the other
    arch(g, 392, -470, -985, lg(g, -392, 0, 392, 0, ['#4c426e', '#8577aa', '#4c426e'])); arch(g, 362, -475, -945, GOLD); arch(g, 344, -478, -922, '#6a5e92');
    archPath(g, 336, -478, -912); g.strokeStyle = 'rgba(196,180,232,0.5)'; g.lineWidth = 6; g.stroke(); arch(g, 318, -485, -885, GOLDD); arch(g, 306, -488, -870, lg(g, 0, -870, 0, 0, ['#8a7cb0', '#544a7a'])); arch(g, 282, -495, -835, GOLD2); arch(g, 270, -497, -820, '#140e24');
    for (let i = 1; i < 12; i++) { const t = i/12, a = PI + t*PI, x = Math.cos(a)*352, y = -500 + Math.sin(a)*420; ell(g, x, y, 9, 9, GOLD2); }
    diamond(g, 0, -932, 46, 78, '#e8ecff', GOLD2); for (const k of [-1, 1]) { poly(g, [[k*46, -930], [k*190, -1000], [k*120, -930], [k*200, -902], [k*60, -900]], GOLD, GOLDD, 5); }
    // the compass seal above the door
    const cy = -1285;
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) poly(g, [[k*200, cy - 70 + i*62], [k*(372 - i*34), cy - 170 + i*108], [k*(286 - i*20), cy - 40 + i*66], [k*196, cy - 20 + i*62]], i % 2 ? GOLD2 : GOLD, GOLDD, 5);
    ell(g, 0, cy, 300, 300, '#3a315c'); ring(g, 0, cy, 288, 288, GOLD, 26); ring(g, 0, cy, 262, 262, GOLDD, 8); ring(g, 0, cy, 232, 232, GOLD2, 7); ell(g, 0, cy, 214, 214, lg(g, 0, cy - 214, 0, cy + 214, ['#1a1648', '#3a2c78', '#1a1648']));
    for (let i = 0; i < 24; i++) { const a = i/24*TAU, q = i % 6 ? 238 : 212; line(g, Math.cos(a)*q, cy + Math.sin(a)*q, Math.cos(a)*258, cy + Math.sin(a)*258, GOLD2, i % 6 ? 5 : 11); }
    ring(g, 0, cy, 150, 150, GOLD, 12); star(g, 0, cy, 208, 4, GOLD, 0.16); star(g, 0, cy, 140, 4, GOLD2, 0.2, -PI/4); ell(g, 0, cy, 62, 62, '#6a50c8'); star(g, 0, cy, 118, 4, '#fff6d8', 0.18);
    diamond(g, 0, cy - 330, 40, 66, '#e8ecff', GOLD2); diamond(g, 0, cy + 318, 24, 36, GOLD2);
    // the plinth
    rect(g, -960, -60, 590, 60, '#3c345e'); rect(g, 370, -60, 590, 60, '#3c345e'); rect(g, -960, -60, 590, 8, '#8d80b4'); rect(g, 370, -60, 590, 8, '#8d80b4');
  }

  // ═══════════ v2.38 the great rotunda that stands behind the gate: tiers of shelves, a dome and a spire ═══════════
  function paintCrown(g){
    const tier = (hw, y0, y1, seed, n) => {   /* one storey: y0 top, y1 foot */
      rect(g, -hw, y0, hw*2, y1 - y0, lg(g, -hw, 0, hw, 0, ['#1f1838', '#443a66', '#5a4f82', '#443a66', '#1b1532']));
      const bw = hw*2/n; for (let i = 0; i < n; i++) { const x = -hw + i*bw, cx = x + bw/2, edge = Math.abs(cx)/hw, top = y0 + 96, bot = y1 - 34, ww = bw*(0.58 - edge*0.16);
        g.fillStyle = '#62588a'; g.beginPath(); g.moveTo(cx - ww/2 - 20, bot); g.lineTo(cx - ww/2 - 20, top + ww/2); g.arc(cx, top + ww/2, ww/2 + 20, PI, 0); g.lineTo(cx + ww/2 + 20, bot); g.closePath(); g.fill();
        g.save(); g.beginPath(); g.moveTo(cx - ww/2, bot); g.lineTo(cx - ww/2, top + ww/2); g.arc(cx, top + ww/2, ww/2, PI, 0); g.lineTo(cx + ww/2, bot); g.closePath(); g.clip();
        if (i % 2) { shelf(g, cx - ww/2, top - 10, cx + ww/2, bot, seed + i, 1 + Math.round(edge*3), 96); }
        else { rect(g, cx - ww/2, top - 10, ww, bot - top + 20, lg(g, 0, top, 0, bot, ['#fff0c0', '#ffc46a', '#8a4a52'])); rect(g, cx - 5, top - 10, 10, bot - top + 20, '#5a3c34'); for (let y = top + ww/2; y < bot - 30; y += 110) rect(g, cx - ww/2, y, ww, 8, '#5a3c34'); }
        g.restore();
        rect(g, x - 13, y0 + 40, 26, y1 - y0 - 40, mix('#8779ac', '#241c3e', edge*0.8)); rect(g, x - 13, y0 + 40, 8, y1 - y0 - 40, `rgba(206,190,240,${0.5 - edge*0.35})`);
        rect(g, x - 24, y0 + 56, 48, 22, mix('#998bc0', '#342c52', edge)); rect(g, x - 24, y1 - 44, 48, 44, mix('#7c70a4', '#2c2448', edge)); }
      rect(g, hw - 13, y0 + 40, 26, y1 - y0 - 40, '#241c3e');
      cornice(g, -hw - 40, hw + 40, y0 - 10, 52);
      for (let x = -hw; x <= hw; x += 96) rect(g, x - 7, y0 - 68, 14, 60, '#776a9e'); rect(g, -hw - 20, y0 - 78, hw*2 + 40, 16, '#a597ca'); rect(g, -hw - 20, y0 - 84, hw*2 + 40, 6, GOLD); };
    const spire = (cx, foot, top, rad) => {
      rect(g, cx - rad, foot - 900, rad*2, 900 + 300, lg(g, cx - rad, 0, cx + rad, 0, ['#2a2244', '#6a5e92', '#241c3e']));
      for (let y = foot - 800; y < foot + 200; y += 220) { g.fillStyle = '#ffcf7a'; g.beginPath(); g.moveTo(cx - 24, y + 100); g.lineTo(cx - 24, y + 24); g.arc(cx, y + 24, 24, PI, 0); g.lineTo(cx + 24, y + 100); g.closePath(); g.fill(); rect(g, cx - rad - 14, y + 128, rad*2 + 28, 22, '#8a7cb0'); rect(g, cx - rad - 14, y + 146, rad*2 + 28, 7, GOLD); }
      rect(g, cx - rad - 26, foot - 930, rad*2 + 52, 46, '#998bc0'); rect(g, cx - rad - 26, foot - 892, rad*2 + 52, 9, GOLD);
      poly(g, [[cx - rad - 20, foot - 928], [cx, top], [cx + rad + 20, foot - 928]], lg(g, cx - rad, 0, cx + rad, 0, ['#1c1a44', '#5a56a8', '#262260']), GOLDD, 8); line(g, cx, foot - 928, cx, top, 'rgba(240,213,154,0.5)', 6); diamond(g, cx, top - 40, 22, 46, GOLD2); };
    spire(-1010, -3030, -4620, 116); spire(1010, -3030, -4620, 116);
    tier(890, -3150, -2360, 700, 9);
    tier(640, -3800, -3200, 760, 7);
    // the drum and the great dome
    tier(430, -4180, -3860, 820, 5);
    const dy = -4235, dr = 500;
    g.fillStyle = lg(g, -dr, 0, dr, 0, ['#181640', '#45429a', '#7a76d0', '#45429a', '#141236']); g.beginPath(); g.ellipse(0, dy, dr, 620, 0, PI, TAU); g.fill();
    for (const k of [-0.82, -0.52, -0.18, 0.18, 0.52, 0.82]) ring(g, 0, dy, dr*Math.abs(k), 620, 'rgba(240,213,154,0.6)', 10, k < 0 ? PI : PI*1.5, k < 0 ? PI*1.5 : TAU);
    ring(g, 0, dy, dr, 620, GOLD, 16, PI, TAU);
    for (let i = -3; i <= 3; i++) { const x = i*128, y = dy - Math.sqrt(1 - (x/dr)**2)*330; ell(g, x, y, 30 - Math.abs(i)*3, 42, '#4a3a70'); ell(g, x, y, 20 - Math.abs(i)*2, 30, '#ffdc92'); }
    rect(g, -dr - 30, dy - 16, dr*2 + 60, 56, '#8a7cb0'); rect(g, -dr - 30, dy + 24, dr*2 + 60, 10, GOLD);
    // the lantern on top, with the star window
    const ly = dy - 615;
    rect(g, -140, ly - 190, 280, 210, lg(g, -140, 0, 140, 0, ['#4a416c', '#8a7cb0', '#342c52'])); for (const x of [-92, 0, 92]) { g.fillStyle = '#ffe4a8'; g.beginPath(); g.moveTo(x - 26, ly - 10); g.lineTo(x - 26, ly - 120); g.arc(x, ly - 120, 26, PI, 0); g.lineTo(x + 26, ly - 10); g.closePath(); g.fill(); }
    rect(g, -170, ly - 220, 340, 40, '#a597ca'); rect(g, -170, ly - 188, 340, 9, GOLD);
    poly(g, [[-150, ly - 218], [0, ly - 560], [150, ly - 218]], lg(g, -150, 0, 150, 0, ['#232050', '#6660b8', '#1c1a44']), GOLD, 10);
    star(g, 0, ly - 600, 92, 4, GOLD2, 0.2); ell(g, 0, ly - 600, 20, 20, '#ffffff'); }
  const CROWN_TOP = -5455;   /* gate units: where the star on the spire is */
  // ═══════════ a round tower of bookshelves ═══════════
  function tower(g, cx, rad, top, bot, seed, o = {}){
    const ry = rad*0.17, X = a => cx + Math.sin(a)*rad, Y = (y, a, k = 1) => y + Math.cos(a)*ry*k, A0 = -PI/2, A1 = PI/2, N = 26;
    const band = (y0, y1, col, r_ = rad, k = 1) => { g.beginPath(); for (let i = 0; i <= N; i++) { const a = A0 + (A1 - A0)*i/N; g[i ? 'lineTo' : 'moveTo'](cx + Math.sin(a)*r_, y0 + Math.cos(a)*ry*k); } for (let i = N; i >= 0; i--) { const a = A0 + (A1 - A0)*i/N; g.lineTo(cx + Math.sin(a)*r_, y1 + Math.cos(a)*ry*k); } g.closePath(); g.fillStyle = col; g.fill(); };
    const round = (stops, r_ = rad) => lg(g, cx - r_, 0, cx + r_, 0, stops);
    band(top, bot, round(['#1a1430', '#40365e', '#554a7a', '#3a3056', '#181228']));
    const TH = 440; let tier = 0;
    for (let y = bot - TH; y > top - TH*0.5; y -= TH, tier++) { const y0 = Math.max(top, y), y1 = y + TH;
      // shelves: three rows of books bent round the drum
      for (let row = 0; row < 3; row++) { const base = y0 + 150 + row*105; if (base > y1 - 16) continue;
        band(base - 88, base, round(['#120d24', '#2a2144', '#2e254a', '#241c3e', '#100b20']));
        let a = A0 + 0.04, k = 0; while (a < A1 - 0.05) { const da = (12 + H(seed, tier*3 + row, k)*13)/rad, c = Math.cos(a + da/2), hgt = 50 + H(seed + 5, tier*3 + row, k)*30, lv = Math.min(7, Math.round((1 - c)*7 + (H(seed + 8, row, k + tier) < 0.3 ? 1 : 0)));
            if (H(seed + 2, tier*3 + row, k) > 0.06) { poly(g, [[X(a), Y(base - 4, a)], [X(a + da*0.86), Y(base - 4, a + da*0.86)], [X(a + da*0.86), Y(base - 4 - hgt, a + da*0.86)], [X(a), Y(base - 4 - hgt, a)]], SHADE[(H(seed + 4, tier*3 + row, k)*SHADE.length) | 0][lv]); if (c > 0.55 && H(seed + 6, row, k) < 0.5) line(g, X(a), Y(base - hgt + 8, a), X(a + da*0.86), Y(base - hgt + 8, a + da*0.86), 'rgba(240,213,154,0.55)', 3); }
            a += da; k++; }
        band(base, base + 14, round(['#2a2244', '#6a5e92', '#8376ac', '#5a507e', '#221a3a'])); }
      // stone ribs and lamp-lit windows cut into the shelves
      for (let i = 0; i < 4; i++) { const a = -1.15 + i*0.76 + (tier % 2)*0.3; if (a > 1.35) continue; const w = 0.075;
        poly(g, [[X(a - w), Y(y1 - 20, a - w)], [X(a + w), Y(y1 - 20, a + w)], [X(a + w), Y(y0 + 40, a + w)], [X(a - w), Y(y0 + 40, a - w)]], mix('#62588a', '#1c1632', (1 - Math.cos(a))*0.9)); line(g, X(a - w), Y(y0 + 40, a - w), X(a - w), Y(y1 - 20, a - w), 'rgba(196,180,232,0.35)', 5);
        if (H(seed, tier, i + 40) < 0.5) { const wx = X(a), wy = Y(y0 + 250, a), ww = 62*Math.cos(a) + 8; g.fillStyle = '#4a3f6c'; g.beginPath(); g.moveTo(wx - ww/2 - 12, wy + 76); g.lineTo(wx - ww/2 - 12, wy - 40); g.arc(wx, wy - 40, ww/2 + 12, PI, 0); g.lineTo(wx + ww/2 + 12, wy + 76); g.closePath(); g.fill();
            g.fillStyle = lg(g, 0, wy - 70, 0, wy + 70, ['#fff0c0', '#ffc86a', '#b86a3a']); g.beginPath(); g.moveTo(wx - ww/2, wy + 66); g.lineTo(wx - ww/2, wy - 40); g.arc(wx, wy - 40, ww/2, PI, 0); g.lineTo(wx + ww/2, wy + 66); g.closePath(); g.fill(); rect(g, wx - 3, wy - 68, 6, 134, '#6a4424'); rect(g, wx - ww/2, wy - 2, ww, 6, '#6a4424');
            g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(wx, wy, 0, wx, wy, 130); gr.addColorStop(0, 'rgba(255,190,100,0.35)'); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(wx - 130, wy - 130, 260, 260); g.restore(); } }
      // the ledge between floors, and on every other floor a railed walk
      band(y0 + 36, y0 + 74, 'rgba(8,4,22,0.45)', rad + 8);
      band(y0 - 8, y0 + 40, round(['#261e42', '#6e6296', '#9486be', '#5e5486', '#201838'], rad + 26), rad + 26);
      band(y0 - 8, y0 - 1, round(['#4a4070', '#b3a4d4', '#cdbfea', '#8a7cb0', '#3a3058'], rad + 26), rad + 26); band(y0 + 26, y0 + 32, round([GOLDD, GOLD, GOLD2, GOLD, GOLDD], rad + 26), rad + 26);
      if (tier % 2 === 0) { const rr = rad + 74; band(y0 + 2, y0 + 30, round(['#1e1836', '#50466e', '#6a5e90', '#3e355e', '#181230'], rr), rr, 1.1);
        for (let a = A0 + 0.05; a < A1; a += 62/rad) rect(g, cx + Math.sin(a)*rr - 6*Math.max(0.3, Math.cos(a)), y0 + Math.cos(a)*ry*1.1 - 82, 12*Math.max(0.3, Math.cos(a)), 86, mix('#8a7eb2', '#241c40', (1 - Math.cos(a))*0.9));
        ring(g, cx, y0 - 84, rr, ry*1.1, '#a798cc', 13, 0, PI); ring(g, cx, y0 - 90, rr, ry*1.1, 'rgba(240,213,154,0.6)', 4, 0, PI);
        for (const a of [-0.9, 0.15 + (seed % 3)*0.3, 1.0]) { const lx = cx + Math.sin(a)*rr, ly = y0 + Math.cos(a)*ry*1.1 - 124; lanternBox(g, lx, ly, 0.42); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 105); gr.addColorStop(0, 'rgba(255,200,110,0.4)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(lx - 105, ly - 105, 210, 210); g.restore(); } }
    }
    if (o.roof) { const rr = rad + 40; band(top - 40, top + 10, round(['#2a2248', '#8578ac', '#4a406e'], rr), rr);
      if (o.roof === 'dome') { g.fillStyle = round(['#1c1a44', '#5a5ab0', '#7a78cc', '#3a3880', '#141236'], rr); g.beginPath(); g.ellipse(cx, top - 34, rr - 30, rr*0.78, 0, PI, TAU); g.fill(); for (const k of [-0.6, -0.2, 0.2, 0.6]) ring(g, cx, top - 34, (rr - 30)*Math.abs(k), rr*0.78, 'rgba(240,213,154,0.55)', 7, k < 0 ? PI : PI*1.5, k < 0 ? PI*1.5 : TAU); rect(g, cx - 8, top - 34 - rr*0.78 - 110, 16, 118, GOLD); diamond(g, cx, top - 34 - rr*0.78 - 140, 26, 46, GOLD2); }
      else { poly(g, [[cx - rr, top - 36], [cx, top - rr*2.1], [cx + rr, top - 36]], round(['#1c1a44', '#5450a0', '#2a2760'], rr)); line(g, cx - rr, top - 36, cx, top - rr*2.1, GOLDD, 7); line(g, cx + rr, top - 36, cx, top - rr*2.1, GOLDD, 7); diamond(g, cx, top - rr*2.1 - 30, 20, 38, GOLD2); } }
  }
  const haze = (g, a, x0, y0, x1, y1) => { g.save(); g.globalCompositeOperation = 'source-atop'; rect(g, x0, y0, x1 - x0, y1 - y0, `rgba(128,112,182,${a})`); g.restore(); };
  // k = -1 west wing, 1 east wing
  function paintWing(g, k){
    const x0 = k < 0 ? -4300 : 800, x1 = k < 0 ? -800 : 4300;
    tower(g, k*3900, 300, -2500, 800, 130 + k, { roof: 'cone' }); haze(g, 0.62, x0, -3600, x1, 1300);
    tower(g, k*3240, 320, -1960, 900, 20 + k, { roof: 'cone' }); haze(g, 0.45, x0, -3200, x1, 1300);
    tower(g, k*2540, 460, -2280, 1100, 50 + k, { roof: 'dome' }); haze(g, 0.2, x0, -3200, x1, 1300);
    tower(g, k*1470, 570, -2700, 1200, 90 + k*7, { roof: 'dome' });
    if (k > 0) walkway(g, 1760, -700, 2620, -1010); else walkway(g, -2700, -1540, -1900, -1360);
    const fade = g.createLinearGradient(0, 120, 0, 1200); fade.addColorStop(0, 'rgba(110,98,160,0)'); fade.addColorStop(1, 'rgba(150,136,198,0.92)'); g.save(); g.globalCompositeOperation = 'source-atop'; rect(g, x0, 120, x1 - x0, 1100, fade); g.restore();
  }
  function walkway(g, ax, ay, bx, by){
    poly(g, [[ax, ay + 30], [bx, by + 30], [bx, by + 120], [ax, ay + 120]], '#322a50'); poly(g, [[ax, ay], [bx, by], [bx, by + 34], [ax, ay + 34]], '#8578ac', '#b7a9d8', 5);
    g.strokeStyle = '#322a50'; g.lineWidth = 26; g.beginPath(); g.moveTo(ax, ay + 110); g.quadraticCurveTo((ax + bx)/2, (ay + by)/2 + 330, bx, by + 110); g.stroke();
    for (let t = 0.03; t < 1; t += 0.075) { const x = ax + (bx - ax)*t, y = ay + (by - ay)*t; rect(g, x - 6, y - 92, 12, 94, '#7a6ea2'); }
    line(g, ax, ay - 92, bx, by - 92, '#a798cc', 16); line(g, ax, ay - 100, bx, by - 100, GOLD, 5);
    for (const t of [0.3, 0.72]) { const x = ax + (bx - ax)*t, y = ay + (by - ay)*t - 150; lanternBox(g, x, y, 0.5); } }

  // ═══════════ the island: one piece of stone over the clouds ═══════════
  // the same boxes the player can walk on (zone 5 rects in data.js)
  const DECK = [[-1500, 0, 1500, 1300], [-360, 1300, 360, 3100], [-850, 3100, 850, 3950]];
  const OUTLINE = [[-1500, 0], [1500, 0], [1500, 1300], [360, 1300], [360, 3100], [850, 3100], [850, 3950], [-850, 3950], [-850, 3100], [-360, 3100], [-360, 1300], [-1500, 1300]];
  function cliff(g, x0, x1, y, depth, seed){   /* y is already squashed */
    rect(g, x0, y, x1 - x0, depth, lg(g, 0, y, 0, y + depth, ['#4a416c', '#2c2448', '#1c1632']));
    for (let x = x0 + 40, i = 0; x + 190 < x1 - 20; x += 250, i++) { rect(g, x - 14, y + 60, 218, 170, '#5a5082'); shelf(g, x, y + 72, x + 190, y + 218, seed + i, 3, 74); }
    for (let x = x0, i = 0; x <= x1; x += 250, i++) rect(g, Math.min(x, x1 - 40), y, 40, depth, lg(g, x, 0, x + 40, 0, ['#6e629a', '#3a315a']));
    rect(g, x0, y, x1 - x0, 26, '#8a7cb0'); rect(g, x0, y + 26, x1 - x0, 8, GOLD); rect(g, x0, y + 42, x1 - x0, 14, 'rgba(8,4,22,0.4)'); rect(g, x0, y + depth - 40, x1 - x0, 40, '#4a416c'); }
  function paintDeck(g){
    const S = R.SQ;
    // piers that carry the causeway down into the cloud
    for (const y of [1750, 2300, 2850]) for (const k of [-1, 1]) { const x = k*410, sy = y*S; rect(g, x - 85, sy - 20, 170, 560, lg(g, x - 85, 0, x + 85, 0, ['#5a5082', '#3c345c', '#241e3c'])); shelf(g, x - 56, sy + 70, x + 56, sy + 290, y + k, 3, 74); rect(g, x - 100, sy - 30, 200, 44, '#8a7cb0'); rect(g, x - 100, sy + 14, 200, 8, GOLD); }
    cliff(g, -1500, -360, 1300*S, 420, 100); cliff(g, 360, 1500, 1300*S, 420, 140); cliff(g, -850, 850, 3950*S, 460, 180);
    g.save(); g.scale(1, S);
    // the paving
    g.beginPath(); OUTLINE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fillStyle = '#8c83ae'; g.fill(); g.save(); g.clip();
    for (let j = 0; j < 20; j++) for (let i = -7; i < 7; i++) { const h = H(i, j, 300); rect(g, i*220, j*220, 220, 220, h < 0.33 ? '#958cb8' : h < 0.66 ? '#857ca6' : '#8c83ae'); rect(g, i*220, j*220, 220, 7, 'rgba(40,28,74,0.3)'); rect(g, i*220, j*220, 7, 220, 'rgba(40,28,74,0.3)'); rect(g, i*220 + 7, j*220 + 7, 213, 5, 'rgba(230,220,255,0.18)'); }
    // the diamond road
    rect(g, -270, 150, 540, 3800, '#776ea4');
    for (let y = 150; y < 3950; y += 270) for (const x of [-135, 135]) { poly(g, [[x, y], [x + 135, y + 135], [x, y + 270], [x - 135, y + 135]], '#a89fcc', '#cfc6ee', 8); poly(g, [[x, y + 70], [x + 65, y + 135], [x, y + 200], [x - 65, y + 135]], '#6a6096'); }
    for (const x of [-270, 270]) { rect(g, x - 18, 150, 36, 3800, '#3c345e'); rect(g, x - 5, 150, 10, 3800, GOLD); }
    // the great compass in the middle of the forecourt
    const cy = 700;
    ell(g, 0, cy, 520, 520, '#3c345e'); ring(g, 0, cy, 505, 505, GOLD, 22); ring(g, 0, cy, 470, 470, '#8a7cb0', 30); ring(g, 0, cy, 430, 430, GOLD, 9); ell(g, 0, cy, 420, 420, '#2e2860');
    for (let i = 0; i < 32; i++) { const a = i/32*TAU; line(g, Math.cos(a)*(i % 4 ? 385 : 350), cy + Math.sin(a)*(i % 4 ? 385 : 350), Math.cos(a)*420, cy + Math.sin(a)*420, GOLD, i % 4 ? 7 : 16); }
    ring(g, 0, cy, 300, 300, 'rgba(240,213,154,0.6)', 8); star(g, 0, cy, 400, 4, GOLD, 0.17); star(g, 0, cy, 290, 4, '#a89ad0', 0.2, -PI/4); star(g, 0, cy, 220, 4, GOLD2, 0.2); ell(g, 0, cy, 70, 70, DEEP); ring(g, 0, cy, 70, 70, GOLD2, 12);
    for (let i = 0; i < 4; i++) { const a = i/4*TAU + PI/4; ell(g, Math.cos(a)*350, cy + Math.sin(a)*350, 34, 34, GOLD); ell(g, Math.cos(a)*350, cy + Math.sin(a)*350, 18, 18, '#7a6ad8'); }
    // two small seals on the sides, one on the landing
    for (const [x, y, q] of [[-1000, 650, 190], [1000, 650, 190], [0, 3525, 260]]) { ell(g, x, y, q, q, '#3c345e'); ring(g, x, y, q - 12, q - 12, GOLD, 12); ring(g, x, y, q*0.62, q*0.62, 'rgba(240,213,154,0.6)', 7); star(g, x, y, q*0.85, 4, GOLD, 0.16); star(g, x, y, q*0.55, 4, '#a89ad0', 0.2, -PI/4); }
    // a darker band round the edge
    g.beginPath(); OUTLINE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.strokeStyle = '#3a325a'; g.lineWidth = 210; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 150; g.stroke(); g.strokeStyle = '#4a4274'; g.lineWidth = 128; g.stroke();
    g.restore();
    g.beginPath(); OUTLINE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.strokeStyle = '#8a7cb0'; g.lineWidth = 16; g.stroke();
    g.restore();
    // the steps up to the door
    for (let i = 0; i < 3; i++) { const w = 730 - i*76, y = (210 - i*70)*S; rect(g, -w, y - 26, w*2, 26, '#332c54'); rect(g, -w, y - 58, w*2, 34, i % 2 ? '#7c70a4' : '#8b7fb4'); rect(g, -w, y - 58, w*2, 7, '#c4b6e4'); rect(g, -w, y - 26, w*2, 5, GOLD); }
    // the low walls along every edge
    const wallH = (x0, x1, y) => { const sy = y*S; rect(g, x0, sy, x1 - x0, 22, 'rgba(20,12,44,0.35)'); rect(g, x0, sy - 62, x1 - x0, 62, lg(g, 0, sy - 62, 0, sy, ['#544a7c', '#2e2650'])); rect(g, x0 - 6, sy - 84, x1 - x0 + 12, 28, '#b4a7d8'); rect(g, x0 - 6, sy - 84, x1 - x0 + 12, 8, '#e6dcff'); rect(g, x0, sy - 56, x1 - x0, 5, GOLDD); for (let x = x0 + 70; x < x1 - 40; x += 130) { rect(g, x, sy - 42, 44, 30, '#211a3c'); } };
    const wallV = (x, y0, y1) => { const a = y0*S, b = y1*S; rect(g, x - 26, a - 60, 52, b - a + 60, '#564c7c'); rect(g, x - 34, a - 74, 68, b - a + 20, '#998bc0'); rect(g, x - 34, a - 74, 9, b - a + 20, '#d0c2ee'); rect(g, x + 26, a - 74, 8, b - a + 20, '#4a416c'); for (let y = a + 90; y < b - 40; y += 160) rect(g, x - 34, y - 74, 68, 9, '#4a416c'); };
    wallH(-1500, -900, 0); wallH(900, 1500, 0); wallV(-1476, 0, 1300); wallV(1476, 0, 1300); wallH(-1500, -360, 1300); wallH(360, 1500, 1300); wallV(-338, 1300, 3100); wallV(338, 1300, 3100);
    wallH(-850, -360, 3100); wallH(360, 850, 3100); wallV(-826, 3100, 3950); wallV(826, 3100, 3360); wallV(826, 3700, 3950); wallH(-850, 850, 3950);
  }

  // ═══════════ things that stand on the island ═══════════
  function paintPedestal(g){
    rect(g, -150, -40, 300, 56, '#453c66'); rect(g, -150, -40, 300, 10, '#998bc0');
    rect(g, -112, -320, 224, 282, lg(g, -112, 0, 112, 0, ['#776a9e', '#554a7c', '#342c52'])); shelf(g, -78, -290, 78, -70, 500, 2, 74); rect(g, -86, -298, 172, 9, GOLD); rect(g, -86, -68, 172, 9, GOLD);
    for (const [y, w, h] of [[-352, 280, 34], [-386, 230, 36], [-414, 150, 30]]) { rect(g, -w/2, y, w, h, lg(g, -w/2, 0, w/2, 0, ['#a597ca', '#6a5e92', '#403760'])); rect(g, -w/2, y, w, 7, '#d0c2ee'); rect(g, -w/2 + 8, y + h - 10, w - 16, 5, GOLD); }
    diamond(g, 0, -335, 24, 30, GOLD2); poly(g, [[-70, -414], [70, -414], [40, -470], [-40, -470]], GOLD, GOLDD, 6); }
  function paintLamp(g){ rect(g, -44, -26, 88, 34, '#453c66'); rect(g, -44, -26, 88, 9, '#998bc0'); rect(g, -26, -130, 52, 108, lg(g, -26, 0, 26, 0, ['#8a7cb0', '#453c66'])); rect(g, -36, -150, 72, 24, '#a597ca'); rect(g, -32, -130, 64, 6, GOLD); lanternBox(g, 0, -216, 0.82); diamond(g, 0, -316, 11, 20, GOLD2); }
  function paintLampV(g){ rect(g, -44, -26, 88, 34, '#453c66'); rect(g, -44, -26, 88, 9, '#998bc0'); rect(g, -26, -130, 52, 108, lg(g, -26, 0, 26, 0, ['#8a7cb0', '#453c66'])); rect(g, -36, -150, 72, 24, '#a597ca');
    poly(g, [[-34, -262], [0, -306], [34, -262]], '#5a5a9a', GOLD, 4); rect(g, -28, -262, 56, 100, '#a8a4ff'); rect(g, -15, -250, 30, 76, '#e8e6ff'); for (const k of [-28, 28]) rect(g, k - 4, -262, 8, 100, '#4a3f78'); rect(g, -36, -166, 72, 14, GOLD); rect(g, -36, -268, 72, 10, GOLD); }
  function paintLectern(g){ rect(g, -90, -20, 180, 30, '#453c66'); rect(g, -26, -150, 52, 134, lg(g, -26, 0, 26, 0, ['#8a7cb0', '#453c66'])); rect(g, -32, -96, 64, 8, GOLD);
    poly(g, [[-120, -160], [120, -160], [100, -126], [-100, -126]], '#6a5e92', GOLD, 5);
    for (const k of [-1, 1]) { poly(g, [[0, -150], [k*128, -172], [k*134, -250], [0, -228]], '#5a2c48'); poly(g, [[0, -162], [k*118, -184], [k*122, -246], [0, -228]], '#f4ecd6'); for (let i = 0; i < 4; i++) line(g, k*16, -212 + i*13, k*104, -229 + i*13, 'rgba(90,70,110,0.55)', 4); } rect(g, -4, -230, 8, 76, GOLD2); }
  // a square tower of stone standing up out of the cloud below
  function paintPillar(g){
    const w = 150; rect(g, -w, 0, w*2, 760, lg(g, -w, 0, w, 0, ['#665a8e', '#463d68', '#2a2344'])); for (let y = 90; y < 640; y += 210) shelf(g, -w + 34, y, w - 34, y + 150, y + 900, 3, 74);
    for (const y of [56, 270, 480]) { rect(g, -w - 12, y, w*2 + 24, 26, '#7c70a4'); rect(g, -w - 12, y, w*2 + 24, 6, '#b3a4d4'); }
    poly(g, [[-w - 22, 0], [-w + 40, -74], [w - 40, -74], [w + 22, 0]], '#8a7cb0', '#c4b6e4', 6); rect(g, -w - 22, 0, w*2 + 44, 32, '#5a5082'); rect(g, -w - 22, 32, w*2 + 44, 8, GOLD);
    const fade = g.createLinearGradient(0, 320, 0, 760); fade.addColorStop(0, 'rgba(150,136,198,0)'); fade.addColorStop(1, 'rgba(150,136,198,1)'); g.save(); g.globalCompositeOperation = 'source-atop'; rect(g, -w - 30, 320, w*2 + 60, 460, fade); g.restore(); }

  const PROPS = LIB_PROPS;
  const PILLARS = [[-1900, 2050, 1], [1930, 1900, 1.1], [-1150, 2750, 0.8], [1200, 2900, 0.9], [-2500, 3100, 1.2], [2450, 3200, 0.95], [-1500, 3900, 1], [1650, 4150, 1.15], [-2900, 1750, 0.85], [2950, 2100, 0.9]];
  const BOOKS_AIR = [[-1150, 1650, 260], [-1480, 1850, 120], [1180, 1700, 230], [1560, 2050, 320], [-760, 2400, 180], [820, 2500, 140], [-2100, 900, 520], [2150, 800, 470], [-650, 800, 640], [720, 1000, 600], [-1350, 3300, 300], [1400, 3450, 210]];

  const sph = (ctx, x, y, r, time, k) => {   /* the turning brass sky over each pedestal */
    lit(ctx, () => glow(ctx, x, y, r*2.3, '255,208,130', 0.55 + 0.08*Math.sin(time*2 + k)));
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = r*0.11;
    for (const [rot, sq, sp, col] of [[0.35, 0.34, 0.5, GOLD2], [-0.7, 0.55, -0.35, GOLD], [1.35, 0.25, 0.7, '#e0bc78']]) { ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r, r*(sq + 0.14*Math.sin(time*sp + k)), rot + time*sp*0.18, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = GOLDD; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = r*0.05; ctx.strokeStyle = GOLD2; ctx.beginPath(); ctx.arc(0, 0, r*1.02, 0, TAU); ctx.stroke();
    star(ctx, 0, 0, r*0.68, 4, '#fff2c8', 0.22, time*0.25 + k); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r*0.14, 0, TAU); ctx.fill(); ctx.restore(); };

  const gatePic = () => sprite('gate', -1000, -2900, 1000, 0, paintGate);
  // the door itself: two iron leaves with a line of gold. k: 0 shut … 1 wide open (they swing in as you come near)
  const leafClip = ctx => { ctx.beginPath(); ctx.moveTo(-270, 0); ctx.lineTo(-270, -497); ctx.bezierCurveTo(-270, -697, -148, -820, 0, -820); ctx.bezierCurveTo(148, -820, 270, -697, 270, -497); ctx.lineTo(270, 0); ctx.closePath(); };
  function paintLeaves(g){
    g.save(); leafClip(g); g.clip(); g.fillStyle = '#1a1230'; g.fillRect(-270, -830, 540, 830);
    const glw = g.createRadialGradient(0, -300, 0, 0, -300, 330); glw.addColorStop(0, 'rgba(255,200,110,0.42)'); glw.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = glw; g.fillRect(-270, -630, 540, 630);
    g.strokeStyle = '#6a5640'; g.lineWidth = 15; g.beginPath(); for (let x = -225; x <= 225; x += 75) { if (!x) continue; g.moveTo(x, 0); g.lineTo(x, -830); } for (const y of [-60, -330, -520]) { g.moveTo(-270, y); g.lineTo(270, y); } g.stroke();
    g.lineWidth = 9; g.beginPath(); for (const x of [-150, 0, 150]) { g.moveTo(x + 74, -640); g.arc(x, -640, 74, 0, TAU); } for (const k of [-1, 1]) for (let y = -150; y > -320; y -= 80) { g.moveTo(k*40, y); g.lineTo(k*130, y - 50); g.lineTo(k*220, y); } g.stroke();
    g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); for (const x of [-150, 150]) { g.moveTo(x + 40, -430); g.arc(x, -430, 40, 0, TAU); } g.stroke(); for (const k of [-1, 1]) { g.fillStyle = GOLD2; g.beginPath(); g.arc(k*52, -330, 20, 0, TAU); g.fill(); }
    g.restore(); }
  function door(ctx, sx, sy, z, time, k){
    const e = k*k*(3 - 2*k);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z);
    ctx.save(); leafClip(ctx); ctx.clip();
    if (e > 0.001) { const gr = ctx.createRadialGradient(0, -200, 40, 0, -250, 620); gr.addColorStop(0, '#fff6d4'); gr.addColorStop(0.35, '#ffcf7c'); gr.addColorStop(1, '#4a2c58'); ctx.fillStyle = gr; ctx.fillRect(-270, -830, 540, 830);
      for (let i = 0; i < 4; i++) { const w = 250 - i*48, h = 640 - i*120; ctx.strokeStyle = `rgba(90,48,66,${0.55 - i*0.1})`; ctx.lineWidth = 24 - i*4; ctx.strokeRect(-w, -h, w*2, h); for (let y = -h + 70; y < -30; y += 90) { ctx.fillStyle = 'rgba(90,48,66,0.25)'; ctx.fillRect(-w, y, 46 - i*8, 9); ctx.fillRect(w - 46 + i*8, y, 46 - i*8, 9); } } }
    /* each leaf turns on its outer hinge: it gets narrower, its free edge falls away, and it darkens */
    const pic = sprite('leaves', -270, -830, 270, 0, paintLeaves), W = 270*(1 - 0.84*e), rise = 70*e;
    for (const side of [-1, 1]) { const hinge = side*270; ctx.save(); ctx.translate(hinge, 0); ctx.transform(W/270, side*rise/270, 0, 1 - 0.07*e, 0, 0);
        ctx.beginPath(); ctx.rect(side < 0 ? 0 : -270, -840, 270, 860); ctx.clip(); ctx.drawImage(pic.c, -270 - hinge, -830, 540, 830);
        if (e > 0.001) { ctx.fillStyle = `rgba(10,4,24,${0.5*e})`; ctx.fillRect(side < 0 ? 0 : -270, -840, 270, 860); const ex = side < 0 ? 262 : -270; ctx.fillStyle = `rgba(255,214,140,${0.85*e})`; ctx.fillRect(ex, -840, 8, 860); }
        ctx.restore(); }
    /* the light between them */
    const gap = 270 - W;
    lit(ctx, () => { const wide = 60 + gap, g2 = ctx.createLinearGradient(-wide, 0, wide, 0); g2.addColorStop(0, 'rgba(255,190,90,0)'); g2.addColorStop(0.5, `rgba(255,236,180,${(0.9 + 0.1*Math.sin(time*2.3))*(1 - e*0.6)})`); g2.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g2; ctx.fillRect(-wide, -830, wide*2, 830); });
    if (e < 0.98) { ctx.fillStyle = '#fff8dc'; ctx.globalAlpha = 1 - e; ctx.fillRect(-4, -830, 8, 830); ctx.globalAlpha = 1; }
    ctx.restore(); ctx.restore(); }

  // ---------------- the furniture of the rooms inside, cut from the same stone ----------------
  function paintColumn(g){ rect(g, -74, -44, 148, 56, '#453c66'); rect(g, -74, -44, 148, 10, '#998bc0'); rect(g, -44, -650, 88, 610, lg(g, -44, 0, 44, 0, ['#8779ac', '#665a8c', '#342c52'])); for (const x of [-26, -2, 22]) { rect(g, x, -620, 9, 550, 'rgba(14,8,32,0.3)'); rect(g, x + 9, -620, 3, 550, 'rgba(196,180,232,0.3)'); }
    for (const [y, w, h] of [[-90, 118, 46], [-690, 118, 40], [-724, 146, 34]]) { rect(g, -w/2, y, w, h, '#7c70a4'); rect(g, -w/2, y, w, 7, '#c4b6e4'); rect(g, -w/2 + 8, y + h - 11, w - 16, 6, GOLD); } diamond(g, 0, -756, 20, 34, GOLD2); }
  function paintDesk(g){ for (const x of [-124, 92]) rect(g, x, -84, 32, 92, '#342c52'); rect(g, -112, -84, 224, 60, lg(g, 0, -84, 0, -24, ['#655a8c', '#453c66'])); rect(g, -60, -70, 120, 30, '#342c52'); ell(g, 0, -55, 9, 9, GOLD2);
    rect(g, -146, -116, 292, 34, '#8a7cb0'); rect(g, -146, -116, 292, 8, '#d0c2ee'); rect(g, -146, -88, 292, 6, GOLD);
    poly(g, [[-92, -116], [-6, -128], [-6, -150], [-92, -142]], '#f4ecd6', '#7a4a5c', 4); poly(g, [[-6, -128], [80, -116], [80, -142], [-6, -150]], '#e8dcc0', '#7a4a5c', 4); for (let i = 0; i < 3; i++) { line(g, -80, -135 + i*7, -18, -143 + i*7, 'rgba(90,70,110,0.55)', 3); }
    rect(g, 96, -172, 12, 56, '#f4ecd6'); ell(g, 102, -182, 9, 15, '#ffd870'); ell(g, 102, -180, 4, 8, '#fff6d0'); rect(g, 86, -122, 32, 8, GOLD); }
  function paintStack(g){ const pile = (x, base, n, w, seed) => { let y = base; for (let i = 0; i < n; i++) { const h = 21 + H(seed, i)*8, d = (H(i, seed, 3) - 0.5)*18, ww = w - H(seed, i, 7)*16; rect(g, x + d - ww/2, y - h, ww, h, BOOKS[(seed + i*3) % BOOKS.length]); rect(g, x + d - ww/2 + 10, y - h + 5, ww - 10, h - 10, '#f4ecd6'); rect(g, x + d - ww/2, y - h, 10, h, BOOKS[(seed + i*3) % BOOKS.length]); rect(g, x + d - ww/2, y - h, ww, 4, 'rgba(240,213,154,0.55)'); y -= h; } };
    pile(-40, -6, 5, 82, 2); pile(46, 8, 3, 74, 5); }
  function paintStand(g){ rect(g, -70, -20, 140, 30, '#453c66'); rect(g, -70, -20, 140, 8, '#998bc0'); rect(g, -20, -96, 40, 80, lg(g, -20, 0, 20, 0, ['#8a7cb0', '#453c66'])); rect(g, -44, -114, 88, 20, '#a597ca'); rect(g, -40, -98, 80, 6, GOLD); }

  // ---------------- what the game calls ----------------
  const L = R.libScene = {};
  /* the way out to the back yard: a standing door of warm light */
  function paintWay(g){ const arch = (hw, top, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-hw, 10); g.lineTo(-hw, top + hw); g.arc(0, top + hw, hw, PI, 0); g.lineTo(hw, 10); g.closePath(); g.fill(); };
    arch(132, -372, '#453c66'); arch(122, -362, '#7c70a4'); arch(100, -340, GOLD); arch(88, -328, lg(g, 0, -328, 0, 10, ['#fff8dc', '#ffe0a0', '#f0a860']));
    for (const x of [-116, 116]) { rect(g, x - 18, -40, 36, 52, '#453c66'); rect(g, x - 18, -40, 36, 8, '#c4b6e4'); diamond(g, x, -150, 10, 18, GOLD2); }
    line(g, 0, -325, 0, 8, 'rgba(255,255,255,0.7)', 5); diamond(g, 0, -386, 22, 36, GOLD2); rect(g, -150, 8, 300, 20, '#998bc0'); rect(g, -150, 8, 300, 5, '#d0c2ee'); }
  L.way = (ctx, sx, sy, z, time) => { used = time;
    lit(ctx, () => { glow(ctx, sx, sy - 150*z, 330*z, '255,196,108', 0.5 + 0.06*Math.sin(time*2.4)); glow(ctx, sx, sy + 40*z, 220*z, '255,214,140', 0.4); });
    blit(ctx, sprite('way', -160, -430, 160, 34, paintWay), sx, sy, z);
    for (let i = 0; i < 9; i++) { const t = (time*0.3 + i/9) % 1; ctx.save(); ctx.translate(sx + Math.sin(i*2.6 + time*0.6)*(150 - 120*t)*z, sy + (150*(1 - t) - 170*t)*z); ctx.rotate(time + i*1.7); ctx.fillStyle = `rgba(255,246,218,${Math.sin(t*PI)*0.9})`; ctx.fillRect(-7*z, -9*z, 14*z, 18*z); ctx.restore(); } };

  /* one piece of room furniture; false when it is not one of ours */
  L.prop = (ctx, t, sx, sy, z, time) => {
    const S_ = { lamp: ['lamp', -60, -350, 60, 16, paintLamp], lectern: ['lectern', -150, -270, 150, 20, paintLectern], pillar: ['column', -90, -800, 90, 20, paintColumn], desk: ['desk', -160, -205, 160, 16, paintDesk], books: ['stack', -100, -180, 100, 20, paintStack] }[t];
    if (t === 'globe' || t === 'orrery') { blit(ctx, sprite('stand', -80, -130, 80, 14, paintStand), sx, sy, z); sph(ctx, sx, sy - (t === 'orrery' ? 208 : 186)*z, (t === 'orrery' ? 96 : 74)*z, time, sx*0.001); return true; }
    if (!S_) return false; const [key, x0, y0, x1, y1, fn] = S_;
    ctx.fillStyle = 'rgba(14,6,32,0.28)'; ctx.beginPath(); ctx.ellipse(sx, sy, Math.max(1, (x1 - x0)*0.36*z), Math.max(1, (x1 - x0)*0.11*z), 0, 0, TAU); ctx.fill();
    blit(ctx, sprite(key, x0, y0, x1, y1, fn), sx, sy, z);
    if (t === 'lamp') lit(ctx, () => { glow(ctx, sx, sy - 216*z, 190*z, '255,196,108', 0.62 + 0.06*Math.sin(time*4 + sx)); glow(ctx, sx, sy - 10*z, 150*z, '255,196,108', 0.2); });
    return true; };
  /* behind the rooms: deep violet, far shelves going up out of sight, a few loose pages */
  let far = null;
  L.roomSky = (ctx, cam, W, Hh, time) => { used = time;
    if (!far || far.width !== Math.ceil(W/3) || far.height !== Math.ceil(Hh/3)) { far = make(Math.ceil(W/3), Math.ceil(Hh/3)); const g = far.getContext('2d'), w = far.width, h = far.height;
      rect(g, 0, 0, w, h, lg(g, 0, 0, 0, h, ['#0d0a20', '#1b1438', '#2a2150']));
      for (let i = 0, x = -10; x < w; i++) { const tw = 24 + H(i, 1, 900)*40, top = H(i, 2, 900)*h*0.45; rect(g, x, top, tw, h - top, 'rgba(58,46,100,0.34)'); for (let y = top + 10; y < h; y += 15) { rect(g, x, y, tw, 2, 'rgba(120,104,176,0.28)'); if (H(i, y | 0, 901) < 0.07) rect(g, x + 4 + H(i, y | 0, 902)*(tw - 12), y - 9, 4, 7, 'rgba(255,200,120,0.55)'); } x += tw + 8 + H(i, 3, 900)*26; }
      const v = g.createRadialGradient(w/2, h/2, h*0.2, w/2, h/2, h*0.95); v.addColorStop(0, 'rgba(6,3,16,0)'); v.addColorStop(1, 'rgba(6,3,16,0.75)'); rect(g, 0, 0, w, h, v); }
    ctx.drawImage(far, 0, 0, W, Hh);
    for (let i = 0; i < 16; i++) { const t = (time*(0.012 + H(i, 4, 903)*0.02) + H(i, 5, 903)) % 1; ctx.save(); ctx.translate(((H(i, 6, 903)*W - cam.x*0.04) % W + W) % W, Hh*(1.05 - t*1.1)); ctx.rotate(time*0.5 + i); ctx.fillStyle = `rgba(232,228,255,${0.28*Math.sin(t*PI)})`; ctx.fillRect(-4, -5.5, 8, 11); ctx.restore(); } };
  L.props = PROPS;
  // how much the camera should frame the building: 0 far away, 1 on the causeway or in the forecourt
  L.zoom = (ly, Hh) => Math.max(0.12, Math.min(0.25, 0.82*Hh/(3900 + Math.max(0, ly)*R.SQ)));
  L.whole = Hh => Math.min(0.11, 0.78*Hh/8100);   /* v2.38 the one long look: all of it, to the star on the spire */
  L.frame = (lx, ly) => { const s = t => { t = Math.max(0, Math.min(1, t)); return t*t*(3 - 2*t); }; return s((4900 - ly)/1100)*s((2700 - Math.abs(lx))/800)*(ly > -200 ? 1 : 0); };
  L.back = (ctx, w2s, z, cam, time, open) => {   /* everything under your feet, in one go */
    used = time; const [ox, oy] = hvnPt(hvnZone(5), 0, 0), [sx, sy] = w2s(ox, oy), S = R.SQ, W = ctx.canvas.width, Hh = ctx.canvas.height;
    const air = (x, y, w, v, a, sp) => { const drift = Math.sin(time*0.05*sp + x)*180, [px, py] = w2s(ox + x + drift, oy + y); if (FALLEN.on) R.fallen.puffAt(ctx, px, py, w*z*0.62, v, a); else cloud(ctx, px, py, w*z, v, a); };
    // cloud far below
    for (let i = 0; i < 26; i++) air(-3600 + H(i, 1, 400)*7200, -500 + H(i, 2, 400)*5600, 1500 + H(i, 3, 400)*1300, i, 0.55, 0.6 + H(i, 4, 400));
    // the building behind everything
    const zb = z*BIG;   /* v2.38 the whole front stands a third bigger */
    blit(ctx, sprite('crown', -1180, -5580, 1180, -2000, paintCrown, 0.45), sx, sy, zb);
    lit(ctx, () => { const hy = sy + CROWN_TOP*zb; glow(ctx, sx, hy, 520*z, '210,190,255', 0.5 + 0.1*Math.sin(time*1.4)); glow(ctx, sx, sy - 5050*zb, 300*z, '255,214,140', 0.7); });
    ctx.strokeStyle = 'rgba(240,213,154,0.75)'; ctx.lineWidth = Math.max(1, 12*zb); for (const [rx_, ry_, tilt, sp] of [[330, 74, -0.14, 0.4], [250, 112, 0.42, -0.3]]) { ctx.beginPath(); ctx.ellipse(sx, sy + CROWN_TOP*zb, rx_*zb, ry_*zb*(0.85 + 0.15*Math.sin(time*sp)), tilt + Math.sin(time*sp)*0.08, 0, TAU); ctx.stroke(); }
    blit(ctx, sprite('wingW', -4300, -3600, -800, 1200, g => paintWing(g, -1), 0.45), sx, sy, zb); blit(ctx, sprite('wingE', 800, -3600, 4300, 1200, g => paintWing(g, 1), 0.45), sx, sy, zb);
    for (let i = 0; i < 16; i++) { const k = i % 2 ? 1 : -1; air(k*(1700 + H(i, 5, 401)*3300), 900 + H(i, 6, 401)*900, 1100 + H(i, 7, 401)*700, i + 1, 0.92, 1); }
    const pil = sprite('pillar', -190, -90, 190, 780, paintPillar);
    for (const [x, y, k] of PILLARS) { const [px, py] = w2s(ox + x, oy + y); blit(ctx, pil, px, py, z*k); air(x + 60, y + 900*k, 1000*k, x & 3, 0.85, 1.3); }
    for (let i = 0; i < 12; i++) air(-1300 + H(i, 8, 402)*2600, 1900 + H(i, 9, 402)*2600, 900 + H(i, 10, 402)*700, i, 0.8, 1.6);
    blit(ctx, sprite('deck', -1700, -130, 1700, 3950*S + 560, paintDeck, 0.55), sx, sy, z);
    blit(ctx, gatePic(), sx, sy, zb); door(ctx, sx, sy, zb, time, open);
    // the seal breathes, its ring turns (faster as the door opens), the lanterns burn
    const cyy = sy - 1285*zb, spin = time*0.5 + open*6;
    lit(ctx, () => { glow(ctx, sx, cyy, 420*zb, '190,160,255', 0.5 + 0.14*Math.sin(time*1.3) + open*0.2); glow(ctx, sx, cyy, 170*zb, '255,226,160', 0.85 + 0.15*Math.sin(time*2.1));
      for (const k of [-1, 1]) glow(ctx, sx + k*478*zb, sy - 600*zb, 230*zb, '255,190,100', 0.7 + 0.08*Math.sin(time*6 + k*2)); });
    ctx.save(); ctx.translate(sx, cyy); ctx.strokeStyle = GOLD2; ctx.lineWidth = Math.max(1, 15*zb); ctx.beginPath(); ctx.ellipse(0, 0, 366*zb, 96*zb, -0.12 + Math.sin(time*0.3)*0.05 + open*0.5, 0, TAU); ctx.stroke(); ctx.lineWidth = Math.max(1, 7*zb); ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.ellipse(0, 0, 330*zb, 150*zb*(0.8 + 0.2*Math.sin(time*0.5)), 0.5 - open*0.5, 0, TAU); ctx.stroke();
    for (let i = 0; i < 2; i++) { const a = spin + i*PI; ctx.fillStyle = '#fff4cc'; ctx.beginPath(); ctx.arc(Math.cos(a)*366*zb, Math.sin(a)*96*zb, 17*zb, 0, TAU); ctx.fill(); } star(ctx, 0, 0, (100 + 10*Math.sin(time*2.1) + open*60)*zb, 4, '#ffffff', 0.14, -PI/2); ctx.restore();
    // warm light lying on the steps, spreading as the door opens
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sp = ctx.createLinearGradient(0, sy, 0, sy + 760*z*S); sp.addColorStop(0, `rgba(255,206,130,${0.32 + 0.22*open})`); sp.addColorStop(1, 'rgba(255,206,130,0)'); ctx.fillStyle = sp; const far_ = (330 + 330*open)*zb, near_ = 250*zb; ctx.beginPath(); ctx.moveTo(sx - near_, sy); ctx.lineTo(sx + near_, sy); ctx.lineTo(sx + far_, sy + 760*z*S); ctx.lineTo(sx - far_, sy + 760*z*S); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  // things standing up, sorted with the players
  L.items = (ctx, list, w2s, z, me, time, vis) => {
    const [ox, oy] = hvnPt(hvnZone(5), 0, 0);
    const pics = { lb_ped: () => sprite('ped', -170, -490, 170, 30, paintPedestal), lb_lamp: () => sprite('lamp', -60, -350, 60, 16, paintLamp), lb_lampv: () => sprite('lampv', -60, -320, 60, 16, paintLampV), lb_lectern: () => sprite('lectern', -150, -270, 150, 20, paintLectern) };
    PROPS.forEach(([t, lx, ly], i) => { const x = ox + lx, y = oy + ly; if (!vis(x, y, 700)) return;
      list.push({ y, f: () => { const [sx, sy] = w2s(x, y), big = t === 'lb_ped' || t === 'lb_lectern', hides = big && me.y < y - 10 && y - me.y < (t === 'lb_ped' ? 700 : 340) && Math.abs(me.x - x) < 190;
          ctx.save(); if (hides) ctx.globalAlpha = 0.4; blit(ctx, pics[t](), sx, sy, z);
          if (t === 'lb_ped') sph(ctx, sx, sy - 585*z, 128*z, time, i);
          else if (t === 'lb_lamp') lit(ctx, () => glow(ctx, sx, sy - 216*z, 170*z, '255,196,108', 0.62 + 0.07*Math.sin(time*5 + i*2)));
          else if (t === 'lb_lampv') lit(ctx, () => glow(ctx, sx, sy - 212*z, 190*z, '160,150,255', 0.7 + 0.08*Math.sin(time*3 + i)));
          ctx.restore(); } }); });
    BOOKS_AIR.forEach(([lx, ly, h], i) => { const x = ox + lx, y = oy + ly; if (!vis(x, y, 900)) return; list.push({ y, f: () => { const [sx, sy] = w2s(x, y); R.hvlBook(ctx, sx, sy, z*1.5, time, i % 9, h/1.5, i*1.7); } }); });
  };

  // ═══════════ the back yard ═══════════
  // v2.38: a garden on its own rock west of the Library. North: the Library's back door. West: a bridge to the Ruins.
  // Coordinates are from the yard's centre line (x) and the zone (y); data.js LIB_YARD and zone 5 rects say the same.
  const YARD = L.yard = LIB_YARD, TREE = [760, -1480], PED = [800, -200], BACKDOOR = 0.72;
  function paintYardDeck(g){
    const S = R.SQ, w = YARD.hw, h = YARD.y1 - YARD.y0, py = YARD.pool - YARD.y0, by = YARD.by - YARD.y0;
    cliff(g, -w, w, h*S, 420, 700);
    g.save(); g.scale(1, S);
    rect(g, -w, 0, w*2, h, '#5d5484'); for (let j = 0; j*160 < h; j++) for (let i = -9; i < 9; i++) { const q = H(i, j, 500); rect(g, i*160, j*160, 160, Math.min(160, h - j*160), q < 0.33 ? '#625989' : q < 0.66 ? '#584f7e' : '#5d5484'); g.strokeStyle = 'rgba(24,16,48,0.4)'; g.lineWidth = 6; g.strokeRect(i*160, j*160, 160, 160); }
    // beds of blue night grass with pale flowers
    for (const [x0, y0, x1, y1] of [[-1180, 170, -560, 700], [520, 170, 1180, 620], [-1180, 1560, -520, 1950], [520, 1220, 1180, 1620]]) { rect(g, x0 - 36, y0 - 36, x1 - x0 + 72, y1 - y0 + 72, '#998bc0'); rect(g, x0 - 18, y0 - 18, x1 - x0 + 36, y1 - y0 + 36, '#453c66'); rect(g, x0, y0, x1 - x0, y1 - y0, lg(g, x0, y0, x1, y1, ['#2e4a6a', '#3c5c7c', '#27405e']));
      for (let i = 0; i < 110; i++) { const x = x0 + 20 + H(i, x0, 501)*(x1 - x0 - 40), y = y0 + 20 + H(i, y0, 502)*(y1 - y0 - 40); line(g, x, y, x + 4, y - 16, 'rgba(120,170,190,0.55)', 5); if (H(i, x0 + y0, 503) < 0.3) { const c = H(i, 1, 504) < 0.5 ? '#d8ccff' : '#fff0c0'; for (let k = 0; k < 5; k++) ell(g, x + Math.cos(k*1.26)*11, y - 16 + Math.sin(k*1.26)*11, 8, 8, c); ell(g, x, y - 16, 6, 6, GOLD); } } }
    // two straight roads: from the back door to the pool, and from the pool out to the bridge in the west
    const road = (x0, y0, x1, y1) => { rect(g, x0, y0, x1 - x0, y1 - y0, '#6a609a'); if (x1 - x0 < y1 - y0) { rect(g, x0 - 8, y0, 16, y1 - y0, GOLD); rect(g, x1 - 8, y0, 16, y1 - y0, GOLD); } else { rect(g, x0, y0 - 8, x1 - x0, 16, GOLD); rect(g, x0, y1 - 8, x1 - x0, 16, GOLD); } };
    road(-190, 0, 190, py - 440); road(-w, by - 190, -320, by + 190);
    for (let y = 20; y < py - 640; y += 250) poly(g, [[0, y], [125, y + 125], [0, y + 250], [-125, y + 125]], '#5a5188', '#9082bc', 7);
    for (let x = -w + 40; x < -620; x += 250) poly(g, [[x, by], [x + 125, by - 125], [x + 250, by], [x + 125, by + 125]], '#5a5188', '#9082bc', 7);
    // the round pool under the brass sky
    ell(g, 0, py, 540, 540, '#998bc0'); ell(g, 0, py, 500, 500, '#3c345e'); ell(g, 0, py, 465, 465, lg(g, 0, py - 465, 0, py + 465, ['#1c2458', '#344a90', '#1c2458'])); ring(g, 0, py, 465, 465, GOLD, 12); for (const q of [380, 290]) ring(g, 0, py, q, q, 'rgba(190,200,255,0.3)', 8); ell(g, 0, py, 220, 220, '#453c66'); ring(g, 0, py, 210, 210, '#998bc0', 20);
    g.strokeStyle = GOLD; g.lineWidth = 14; g.strokeRect(-w + 30, 30, w*2 - 60, h - 60); g.restore();
    const wallH = (x0, x1, y) => { const sy = y*S; rect(g, x0, sy - 62, x1 - x0, 62, lg(g, 0, sy - 62, 0, sy, ['#6c6096', '#453c66'])); rect(g, x0 - 6, sy - 80, x1 - x0 + 12, 24, '#998bc0'); rect(g, x0 - 6, sy - 80, x1 - x0 + 12, 6, '#d0c2ee'); for (let x = x0 + 70; x < x1 - 40; x += 130) rect(g, x, sy - 46, 44, 32, '#342c52'); };
    const wallV = (x, a, b) => { rect(g, x - 34, a*S - 74, 68, (b - a)*S + 14, '#998bc0'); rect(g, x - 34, a*S - 74, 9, (b - a)*S + 14, '#d0c2ee'); };
    wallV(-w + 24, 0, by - 210); wallV(-w + 24, by + 210, h); wallV(w - 24, 0, h); wallH(-w, w, h);
  }
  // the back of the Library: a tall shelved wall with the door you came out by
  function paintBack(g){
    const w = YARD.hw;
    tower(g, -w + 40, 250, -1500, 40, 310, { roof: 'dome' }); tower(g, w - 40, 250, -1500, 40, 320, { roof: 'dome' });
    rect(g, -1040, -1420, 2080, 1420, lg(g, 0, -1420, 0, 0, ['#332a52', '#4a4070', '#3a3158']));
    for (let y = -1400, r = 0; y < 0; y += 96, r++) { line(g, -1040, y, 1040, y, 'rgba(14,8,32,0.35)', 4); for (let x = -1040 + (r % 2)*90; x < 1040; x += 180) line(g, x, y, x, Math.min(0, y + 96), 'rgba(14,8,32,0.28)', 4); }
    const bay = (x0, y0, x1, y1, seed) => { rect(g, x0 - 20, y0 - 24, x1 - x0 + 40, y1 - y0 + 40, '#5c5284'); rect(g, x0 - 20, y0 - 24, x1 - x0 + 40, 9, '#9d8fc4'); shelf(g, x0, y0, x1, y1, seed, 1); rect(g, x0 - 6, y0 - 6, x1 - x0 + 12, 8, GOLDD); };
    for (const k of [-1, 1]) { const at = (a, b) => k < 0 ? [-b, -a] : [a, b]; let [a, b] = at(350, 560); bay(a, -640, b, -110, 700 + k); [a, b] = at(690, 920); bay(a, -640, b, -110, 720 + k); [a, b] = at(350, 920); bay(a, -1240, b, -880, 740 + k); }
    for (const x of [-190, 0, 190]) { const top = x ? -1180 : -1240; g.fillStyle = '#62588a'; g.beginPath(); g.moveTo(x - 72, -840); g.lineTo(x - 72, top + 62); g.arc(x, top + 62, 72, PI, 0); g.lineTo(x + 72, -840); g.closePath(); g.fill(); g.fillStyle = lg(g, 0, top, 0, -860, ['#fff0c0', '#ffc46a', '#a05a52']); g.beginPath(); g.moveTo(x - 52, -860); g.lineTo(x - 52, top + 62); g.arc(x, top + 62, 52, PI, 0); g.lineTo(x + 52, -860); g.closePath(); g.fill(); rect(g, x - 4, top + 10, 8, -870 - top, '#6a4434'); rect(g, x - 52, top + 130, 104, 7, '#6a4434'); }
    cornice(g, -1060, 1060, -800, 52); cornice(g, -1060, 1060, -1480, 60);
    poly(g, [[-520, -1480], [0, -1800], [520, -1480]], lg(g, 0, -1800, 0, -1480, ['#6a5f94', '#3a315c']), GOLD, 14); poly(g, [[-360, -1505], [0, -1724], [360, -1505]], '#2c2450', GOLDD, 7); star(g, 0, -1590, 66, 4, GOLD2, 0.22); diamond(g, 0, -1822, 22, 38, GOLD2);
    for (const k of [-1, 1]) banner(g, k*625, -760, -330, 80);
    // the door frame: the same arch as the great gate, smaller
    const q = BACKDOOR; arch(g, 392*q, -470*q, -985*q, lg(g, -282, 0, 282, 0, ['#4c426e', '#8577aa', '#4c426e'])); arch(g, 362*q, -475*q, -945*q, GOLD); arch(g, 344*q, -478*q, -922*q, '#6a5e92'); arch(g, 306*q, -488*q, -870*q, '#544a7a'); arch(g, 282*q, -495*q, -835*q, GOLD2); arch(g, 270*q, -497*q, -820*q, '#140e24');
    diamond(g, 0, -932*q, 30, 50, '#e8ecff', GOLD2);
    for (const k of [-1, 1]) { rect(g, k*330 - 34, -520, 68, 520, lg(g, k*330 - 34, 0, k*330 + 34, 0, ['#8779ac', '#665a8c', '#342c52'])); rect(g, k*330 - 48, -548, 96, 30, '#998bc0'); rect(g, k*330 - 48, -40, 96, 40, '#7c70a4'); lanternBox(g, k*330, -300, 0.62); }
  }
  // the tree whose leaves are pages
  function paintTree(g){
    g.lineCap = 'round';
    const limb = (ax, ay, bx, by, w0) => { g.strokeStyle = '#3c2a48'; g.lineWidth = w0; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax, (ay + by)/2, bx, by); g.stroke(); g.strokeStyle = '#6a4e74'; g.lineWidth = w0*0.34; g.beginPath(); g.moveTo(ax - w0*0.2, ay); g.quadraticCurveTo(ax - w0*0.2, (ay + by)/2, bx - w0*0.1, by); g.stroke(); };
    for (const k of [-1, 1]) { limb(k*30, -60, k*150, 14, 62); limb(0, -20, k*70, 30, 46); }
    limb(0, 0, 0, -380, 150); limb(0, -300, -270, -590, 70); limb(0, -320, 260, -640, 72); limb(0, -370, -40, -760, 66); limb(-150, -470, -430, -620, 34); limb(150, -500, 450, -680, 32); limb(-30, -620, 160, -840, 30);
    const clump = (x, y, r, seed) => { for (let i = 0; i < r*0.75; i++) { const a = H(seed, i, 601)*TAU, q = Math.sqrt(H(seed, i, 602))*r, px = x + Math.cos(a)*q, py = y + Math.sin(a)*q*0.72, t = (py - y)/(r*0.72), rot = (H(seed, i, 603) - 0.5)*2.2;
          g.save(); g.translate(px, py); g.rotate(rot); rect(g, -17, -23, 34, 46, t > 0.3 ? '#8a82b8' : t > -0.2 ? '#c4bce4' : H(seed, i, 604) < 0.14 ? '#ffe9b0' : '#f4f0ff'); rect(g, -10, -11, 20, 4, 'rgba(70,50,110,0.45)'); rect(g, -10, 1, 20, 4, 'rgba(70,50,110,0.45)'); g.restore(); } };
    clump(-290, -640, 230, 1); clump(290, -690, 240, 2); clump(-30, -850, 290, 3); clump(-450, -590, 140, 4); clump(470, -640, 140, 5); clump(150, -920, 190, 6); clump(-210, -910, 180, 7); }
  function paintBench(g){ for (const k of [-1, 1]) rect(g, k*110 - 16, -62, 32, 70, '#453c66'); rect(g, -150, -82, 300, 30, '#998bc0'); rect(g, -150, -56, 300, 10, '#453c66'); rect(g, -150, -82, 300, 7, '#d0c2ee'); rect(g, -60, -104, 90, 22, '#7a4a5c'); rect(g, -56, -98, 84, 7, '#f4ecd6'); }
  L.yardBack = (ctx, w2s, z, time, open) => {
    used = time; const [ox, oy] = hvnPt(hvnZone(5), LIB_YARD.x, 0), S = R.SQ, [sx, sy] = w2s(ox, oy + YARD.y0), h = YARD.y1 - YARD.y0;
    const air = (x, y, w, v, a) => { const [px, py] = w2s(ox + x + Math.sin(time*0.06 + x)*160, oy + y); cloud(ctx, px, py, w*z, v, a); };
    for (let i = 0; i < 26; i++) air(-3000 + H(i, 1, 700)*6000, YARD.y0 - 400 + H(i, 2, 700)*4200, 1400 + H(i, 3, 700)*1100, i, 0.6);
    blit(ctx, sprite('yardBackWall', -YARD.hw - 280, -2250, YARD.hw + 280, 80, paintBack, 0.55), sx, sy, z);
    blit(ctx, sprite('yardDeck', -YARD.hw - 40, -130, YARD.hw + 40, h*S + 460, paintYardDeck), sx, sy, z);
    door(ctx, sx, sy, z*BACKDOOR, time, open);
    lit(ctx, () => { for (const k of [-1, 1]) glow(ctx, sx + k*330*z, sy - 300*z, 190*z, '255,196,108', 0.7); ctx.save(); ctx.translate(sx, sy + 120*z); ctx.scale(1, S); glow(ctx, 0, 0, 420*z, '255,206,130', 0.25 + 0.3*open); ctx.restore(); });
    for (let i = 0; i < 6; i++) air(-2400 + i*950, YARD.y1 + 1700 + (i % 2)*300, 1300, i, 0.9);
    // the light in the pool
    const [tx, ty] = w2s(ox, oy + YARD.pool);
    lit(ctx, () => { ctx.save(); ctx.translate(tx, ty); ctx.scale(1, S); glow(ctx, 0, 0, 620*z, '130,150,255', 0.3 + 0.06*Math.sin(time*1.1)); ctx.restore(); });
    ctx.strokeStyle = 'rgba(200,210,255,0.45)'; ctx.lineWidth = Math.max(1, 6*z); for (let i = 0; i < 3; i++) { const t = (time*0.12 + i/3) % 1; ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.ellipse(tx, ty, (230 + t*220)*z, (230 + t*220)*z*S, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
  };
  L.yardItems = (ctx, list, w2s, z, me, time, vis) => {
    const [ox, oy] = hvnPt(hvnZone(5), LIB_YARD.x, 0);
    const at = (lx, ly, f) => { const x = ox + lx, y = oy + ly; if (vis(x, y, 1200)) list.push({ y, f: () => { const [sx, sy] = w2s(x, y); f(sx, sy, x, y); } }); };
    at(0, YARD.pool, (sx, sy, x, y) => { ctx.save(); if (me.y < y - 30 && y - me.y < 900 && Math.abs(me.x - x) < 300) ctx.globalAlpha = 0.3; sph(ctx, sx, sy - (340 + Math.sin(time*0.8)*26)*z, 165*z, time, 7); ctx.restore(); });   /* a brass sky hangs over the pool */
    at(PED[0], PED[1], (sx, sy) => { blit(ctx, sprite('ped', -170, -490, 170, 30, paintPedestal), sx, sy, z); sph(ctx, sx, sy - 585*z, 128*z, time, 3); });
    at(TREE[0], TREE[1], (sx, sy, x, y) => { ctx.save(); if (me.y < y - 20 && y - me.y < 1000 && Math.abs(me.x - x) < 520) ctx.globalAlpha = 0.35; blit(ctx, sprite('tree', -640, -1150, 640, 60, paintTree), sx, sy, z*0.8); lit(ctx, () => glow(ctx, sx, sy - 610*z, 500*z, '200,190,255', 0.22 + 0.04*Math.sin(time*0.9))); ctx.restore();
      for (let i = 0; i < 12; i++) { const t = (time*0.07 + i/12) % 1, px = sx + (Math.sin(i*2.4)*440 + Math.sin(time + i)*60)*z, py = sy - (680 - t*680)*z; ctx.save(); ctx.translate(px, py); ctx.rotate(time*1.3 + i); ctx.globalAlpha = Math.sin(t*PI)*0.95; rect(ctx, -12*z, -17*z, 24*z, 34*z, '#f4f0ff'); ctx.restore(); } });
    for (const [bx, by] of [[-330, 90], [330, 90]]) at(bx, by, (sx, sy) => blit(ctx, sprite('bench', -170, -120, 170, 20, paintBench), sx, sy, z));
    const lamp = () => sprite('lamp', -60, -350, 60, 16, paintLamp);
    for (const [lx, ly] of [[-320, -1480], [320, -1480], [-1200, YARD.by - 250], [-1200, YARD.by + 250], [1200, -950]]) at(lx, ly, (sx, sy) => { blit(ctx, lamp(), sx, sy, z); lit(ctx, () => glow(ctx, sx, sy - 216*z, 170*z, '255,196,108', 0.62 + 0.07*Math.sin(time*5 + lx))); });
    for (let i = 0; i < 6; i++) { const x = ox - 900 + i*330, y = oy - 1600 + H(i, 3, 620)*1600; if (vis(x, y, 900)) list.push({ y, f: () => { const [sx, sy] = w2s(x, y); R.hvlBook(ctx, sx, sy, z*1.5, time, i % 5, 150 + H(i, 4, 620)*220, i*1.7); } }); }
  };

  // ═══════════ the sky over the Library ═══════════
  const sky0 = R.hvnSkyZ;
  R.hvnSkyZ = (ctx, cam, W, Hh, time, th, stairK) => { if (th !== 'library') return sky0(ctx, cam, W, Hh, time, th, stairK);
    const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#2a2456'); g.addColorStop(0.5, '#59508c'); g.addColorStop(1, '#8f82c0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 60; i++) { const x = ((H(i, 1, 800)*W - cam.x*0.015) % W + W) % W, y = H(i, 2, 800)*Hh*0.7; ctx.fillStyle = `rgba(232,228,255,${0.25 + 0.55*Math.abs(Math.sin(time*0.9 + i))})`; ctx.fillRect(x, y, 2, 2); }
    for (let i = 0; i < 9; i++) { const sp = W + 700, x = ((H(i, 3, 801)*sp - cam.x*0.04 + time*5) % sp + sp) % sp - 350, y = Hh*(0.3 + H(i, 4, 801)*0.75); cloud(ctx, x, y, 420 + H(i, 5, 801)*320, i, 0.4); } };

  // give the big pictures back to the machine once you have been away for a while
  L.trim = time => { if (cache.size && time - used > 25) cache.clear(); };
  L.open = () => cache.size;
})();
