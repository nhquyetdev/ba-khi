// v2.41.0 — Mount Olympus rebuilt: big layered ground painted into tiles (rock, water, raised floors, walls, railings, the great building
// at the back), and on top of it what moves or stands: falls, shimmer, trees and stones, carts, the great door, the small red seeds.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI, K = R.bossKit, { part, put, F, O, L, grad, glow } = K, A = R.art, TH = R.oly.TH, PROP = R.oly.PROP;
  const H = (i, s = 0) => { const v = Math.sin(i*127.1 + s*311.7 + 5.3)*43758.5453; return v - Math.floor(v); };
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v)*t)).join(',')})`; };
  /* island ground: two tones of earth, the liquid (deep, bright), the bank under the edge */
  const G = {
    gate:   { land: '#6c8650', land2: '#8ba862', water: ['#0f5c70', '#35b6b4'], bank: '#5a566a', brick: '#b7ae98' },
    forge:  { land: '#231a1c', land2: '#3b2b2a', water: ['#c03408', '#ffc040'], bank: '#1a0c0a', brick: '#5c473e' },
    sea:    { land: '#2c6e74', land2: '#48909a', water: ['#0a3466', '#35b4c8'], bank: '#24506a', brick: '#a6c8c4' },
    war:    { land: '#96764a', land2: '#b69260', water: ['#17304e', '#3b7c98'], bank: '#6a4a34', brick: '#c4a878' },
    storm:  { land: '#3c3e58', land2: '#55587a', water: ['#0a0a24', '#2a2c5a'], bank: '#22223c', brick: '#6a6e8c' },
    summit: { land: '#b0a8c0', land2: '#d8d2e4', water: ['#140c28', '#3a2a58'], bank: '#4a4068', brick: '#d4cede' },
    under:  { land: '#1b1832', land2: '#2a2646', water: ['#03020a', '#173440'], bank: '#0e0c1e', brick: '#3c3660' },
  };
  const box = P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const trace = (g, P, dx = 0, dy = 0) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.closePath(); };
  const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); };
  const disc = (g, x, y, rx, ry, fill) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = fill; g.fill(); };
  const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const rect = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
  const lg = (g, x0, y0, x1, y1, cols) => { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i/(cols.length - 1), c)); return gr; };

  // ══════════ the island and what is cut into it ══════════
  function island(g, Lr, V){
    const P = Lr.rock, T = TH[Lr.k], C = G[Lr.k], SQ = R.SQ, [x0, y0, x1, y1] = box(P), cx = (x0 + x1)/2, cy = (y0 + y1)/2, D = 720;
    for (let d = D; d > 0; d -= 12) { const k = d/D, s = 1 - 0.2*k*k; g.globalAlpha = Math.min(1, (1 - k)*2.6); trace(g, P.map(([x, y]) => [cx + (x - cx)*s, cy + (y - cy)*s + d/SQ])); g.fillStyle = mix(T.c0, T.c1, k); g.fill(); }
    g.globalAlpha = 1; g.lineCap = 'round';
    P.forEach(([ax, ay], i) => { const [bx, by] = P[(i + 1) % P.length], n = Math.ceil(Math.hypot(bx - ax, by - ay)/130);
      for (let j = 0; j < n; j++) { const t = (j + H(i, j))/n, x = ax + (bx - ax)*t, y = ay + (by - ay)*t, len = D*(0.2 + H(i*7, j)*0.5)/SQ; if (x < V[0] - 100 || x > V[2] + 100 || y > V[3] || y + len < V[1]) continue;
        line(g, [[x, y], [x + (H(j, i + 2) - 0.5)*50, y + len*0.55], [x + (H(j, i + 4) - 0.5)*80, y + len]], H(j, i) < 0.62 ? 'rgba(8,4,16,0.34)' : 'rgba(255,240,230,0.13)', 9 + H(i, j + 3)*20);
        if (Lr.k === 'forge' && H(j, i + 9) < 0.3) line(g, [[x, y + 30], [x + 40*(H(i, j) - 0.5), y + len*0.4], [x - 30*(H(j, i) - 0.5), y + len*0.7]], 'rgba(255,120,40,0.8)', 9);
        if (Lr.k === 'gate' && H(j, i + 11) < 0.4) for (let n2 = 0; n2 < 4; n2++) disc(g, x + (H(n2, j) - 0.5)*90, y + n2*70, 46 - n2*7, 34 - n2*5, n2 % 2 ? '#4c7040' : '#6a9050'); } });
    trace(g, P); g.fillStyle = C.land; g.fill(); g.save(); trace(g, P); g.clip();
    const S = 230;
    for (let j = Math.floor((V[1] - 200)/S); j*S < V[3] + 200; j++) for (let i = Math.floor((V[0] - 200)/S); i*S < V[2] + 200; i++) { const h = H(i, j + Lr.i*57), x = i*S + H(j, i)*S, y = j*S + H(i + 3, j)*S;
      if (h < 0.55) disc(g, x, y, 70 + H(i, j + 5)*130, 50 + H(j, i + 5)*90, h < 0.3 ? C.land2 : 'rgba(6,4,16,0.16)');
      for (let n = 0; n < 4; n++) { const px = i*S + H(i*3 + n, j)*S, py = j*S + H(j*3 + n, i)*S;
        if (Lr.k === 'gate' || Lr.k === 'war') line(g, [[px - 14, py - 22], [px, py], [px + 14, py - 26]], Lr.k === 'gate' ? 'rgba(190,220,130,0.55)' : 'rgba(90,70,30,0.4)', 7);
        else if (Lr.k === 'under') { line(g, [[px, py], [px + 4, py - 30]], 'rgba(120,200,170,0.3)', 5); disc(g, px + 4, py - 32, 7, 6, 'rgba(210,230,255,0.45)'); }
        else disc(g, px, py, 9 + H(n, i)*14, 6 + H(n, j)*9, n % 2 ? 'rgba(10,4,14,0.4)' : 'rgba(255,235,220,0.14)'); }
      if (Lr.k === 'forge' && h > 0.86) line(g, [[x, y], [x + 80, y + 30], [x + 130, y - 20], [x + 220, y + 10]], 'rgba(255,110,30,0.75)', 9);
      if (Lr.k === 'sea' && h > 0.7) { g.strokeStyle = 'rgba(235,255,250,0.35)'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 60, PI*1.15, PI*1.85); g.stroke(); } }
    g.restore();
    trace(g, P); g.lineJoin = 'round'; g.strokeStyle = 'rgba(14,8,24,0.75)'; g.lineWidth = 26; g.stroke(); trace(g, P, 0, -6); g.strokeStyle = T.rim; g.lineWidth = 9; g.stroke();
  }
  /* liquid lies lower than the ground: its far (north) bank shows as a wall */
  function water(g, Lr, V){
    const C = G[Lr.k], SQ = R.SQ, drop = 100/SQ; if (!Lr.water.length) return;
    g.save(); if (Lr.rock) { trace(g, Lr.rock); g.clip(); }
    for (const P of Lr.water) { const [x0, y0, x1, y1] = box(P); if (x1 < V[0] || x0 > V[2] || y1 < V[1] - 100 || y0 > V[3] + 100) continue;
      g.save(); trace(g, P); g.fillStyle = C.water[0]; g.fill(); g.clip();
      for (let j = Math.floor(V[1]/190); j*190 < V[3]; j++) for (let i = Math.floor(V[0]/260); i*260 < V[2]; i++) { const h = H(i, j + 7); if (h > 0.5) continue; g.globalAlpha = 0.28; disc(g, i*260 + H(j, i)*200, j*190 + H(i, j)*150, 120 + h*240, 30 + h*60, C.water[1]); g.globalAlpha = 1; }
      if (Lr.k === 'forge') for (let j = Math.floor(V[1]/150); j*150 < V[3]; j++) for (let i = Math.floor(V[0]/300) - 1; i*300 < V[2]; i++) { const h = H(i + 3, j), x = i*300 + H(j, i + 1)*260, y = j*150 + H(i, j + 2)*120;
        if (h < 0.55) { g.strokeStyle = h < 0.2 ? '#ffe878' : h < 0.4 ? '#ffa820' : '#ff6a10'; g.lineWidth = 14 + h*44; g.beginPath(); g.moveTo(x - 130, y); g.bezierCurveTo(x - 40, y - 46, x + 40, y + 46, x + 140, y - 6); g.stroke(); }
        else if (h > 0.78) poly(g, [[x - 70, y], [x - 30, y - 34], [x + 46, y - 26], [x + 74, y + 8], [x + 10, y + 34], [x - 50, y + 24]], '#3a1008'); }
      P.forEach(([ax, ay], i) => { const [bx, by] = P[(i + 1) % P.length]; if (bx - ax <= Math.abs(by - ay)*0.35) return;   /* clockwise: the north bank runs left → right */
        poly(g, [[ax, ay], [bx, by], [bx, by + drop], [ax, ay + drop]], C.bank);
        const n = Math.ceil((bx - ax)/160); for (let j = 0; j < n; j++) { const t = (j + 0.5)/n, x = ax + (bx - ax)*t, y = ay + (by - ay)*t; if (x < V[0] - 100 || x > V[2] + 100) continue; line(g, [[x, y + 14], [x, y + drop*0.5]], 'rgba(0,0,0,0.35)', 7); line(g, [[x + 70, y + drop*0.55], [x + 74, y + drop - 8]], 'rgba(0,0,0,0.35)', 7); }
        line(g, [[ax, ay + drop*0.52], [bx, by + drop*0.52]], 'rgba(0,0,0,0.3)', 6); line(g, [[ax, ay + drop], [bx, by + drop]], Lr.k === 'forge' ? '#ffdc80' : 'rgba(225,250,255,0.55)', 13); });
      g.restore();
      trace(g, P); g.strokeStyle = Lr.k === 'forge' ? '#1c0a08' : 'rgba(20,14,34,0.7)'; g.lineWidth = 16; g.stroke(); }
    g.restore();
  }

  // ══════════ the floors ══════════
  const ORDER = { court: 0, plaza: 0, garden: 0, field: 0, marble: 0, crag: 0, bridge: 1, path: 1, planks: 1, chain: 1, terrace: 2, stairs: 3, door: 4 };
  const WALL = { terrace: 270, door: 270, court: 180, plaza: 180, garden: 130, field: 130, marble: 190, crag: 160, bridge: 120, path: 100, planks: 60, chain: 45, stairs: 200 };
  const sorted = Lr => Lr._sf || (Lr._sf = Lr.floors.slice().sort((a, b) => ORDER[a[0]] - ORDER[b[0]]));
  const seen = (P, V, m = 0) => { const [x0, y0, x1, y1] = box(P); return x1 >= V[0] - m && x0 <= V[2] + m && y1 >= V[1] - m && y0 <= V[3] + m; };
  function walls(g, Lr, V){
    const T = TH[Lr.k], C = G[Lr.k], SQ = R.SQ;
    if (!Lr.rock) for (const [st, P] of sorted(Lr)) {   /* floating stone under every floor */
      if (!seen(P, V, 1100)) continue; const [x0, y0, x1, y1] = box(P), cx = (x0 + x1)/2, cy = (y0 + y1)/2;
      if (st === 'chain') { for (const k of [0.25, 0.75]) { const x = x0 + (x1 - x0)*k, y = y0 + (y1 - y0)*(k > 0.5 ? 0.7 : 0.3); for (let n = 0; n < 12; n++) { g.strokeStyle = n % 2 ? '#4a4c6c' : '#8a8eb0'; g.lineWidth = 12; g.beginPath(); g.ellipse(x + (k - 0.5)*n*22, y + 60 + n*52, n % 2 ? 14 : 26, 40, 0, 0, TAU); g.stroke(); } } continue; }
      const D = st === 'door' || st === 'stairs' ? 260 : 520;
      for (let d = D; d > 0; d -= 12) { const k = d/D, s = 1 - 0.5*k*k; g.globalAlpha = Math.min(1, (1 - k)*2.4); trace(g, P.map(([x, y]) => [cx + (x - cx)*s, cy + (y - cy)*s + d/SQ])); g.fillStyle = mix(T.c0, T.c1, k); g.fill(); }
      g.globalAlpha = 1;
      for (let i = 0; i < 22; i++) { const x = x0 + H(i, cx | 0)*(x1 - x0), len = (120 + H(cx | 0, i)*260)/SQ; line(g, [[x, y1 - 60], [x + (H(i, 3) - 0.5)*60, y1 + len*0.5], [x + (H(i, 4) - 0.5)*90, y1 + len]], i % 3 ? 'rgba(8,4,20,0.35)' : 'rgba(200,210,255,0.14)', 12); } }
    for (const [st, P] of sorted(Lr)) { const h = WALL[st], dy = h/SQ; if (!seen(P, V, dy + 60)) continue;
      P.forEach(([ax, ay], i) => { const [bx, by] = P[(i + 1) % P.length]; if (ax - bx <= Math.abs(by - ay)*0.12) return;   /* only faces that look south */
        const len = Math.hypot(bx - ax, by - ay);
        poly(g, [[ax, ay], [bx, by], [bx, by + dy], [ax, ay + dy]], C.brick);
        poly(g, [[ax, ay + dy*0.45], [bx, by + dy*0.45], [bx, by + dy], [ax, ay + dy]], 'rgba(14,8,30,0.3)');
        poly(g, [[ax, ay], [bx, by], [bx, by + dy*0.16], [ax, ay + dy*0.16]], 'rgba(255,248,230,0.28)');
        if (st !== 'planks' && st !== 'chain') { for (const k of [0.34, 0.66]) line(g, [[ax, ay + dy*k], [bx, by + dy*k]], 'rgba(20,12,30,0.4)', 6);
          const n = Math.ceil(len/150); for (let j = 0; j < n; j++) for (let row = 0; row < 3; row++) { const t = (j + (row % 2)*0.5 + 0.25)/n; if (t > 1) continue; const x = ax + (bx - ax)*t, y = ay + (by - ay)*t + dy*row/3; line(g, [[x, y + 6], [x, y + dy/3]], 'rgba(20,12,30,0.35)', 6); } }
        if ((st === 'terrace' || st === 'court' || st === 'plaza' || st === 'marble') && len > 500) { const n = Math.floor(len/430); for (let j = 1; j <= n; j++) { const t = j/(n + 1), x = ax + (bx - ax)*t, y = ay + (by - ay)*t; rect(g, x - 34, y + dy*0.1, 68, dy*0.9, 'rgba(255,248,230,0.25)'); rect(g, x + 18, y + dy*0.1, 16, dy*0.9, 'rgba(14,8,30,0.35)'); rect(g, x - 46, y + dy*0.06, 92, dy*0.1, T.rim);
              if (Lr.k === 'forge') { disc(g, x + 215, y + dy*0.62, 90, dy*0.34, '#0c0604'); for (let c = 0; c < 14; c++) disc(g, x + 160 + H(c, j)*110, y + dy*(0.66 + H(j, c)*0.22), 15, 11, c % 5 ? '#ffc840' : '#fff0a0'); } } }
        if (st === 'bridge') { const n = Math.max(1, Math.floor(len/230)); for (let j = 0; j < n; j++) { const t = (j + 0.5)/n, x = ax + (bx - ax)*t, y = ay + (by - ay)*t + dy; g.fillStyle = 'rgba(8,6,20,0.7)'; g.beginPath(); g.ellipse(x, y, len/n*0.34, dy*0.66, 0, PI, TAU); g.fill(); } }
        if (Lr.k === 'gate' || Lr.k === 'sea') { const n = Math.floor(len/260); for (let j = 0; j < n; j++) { if (H(j, ax | 0) > 0.55) continue; const t = (j + H(ax | 0, j))/n, x = ax + (bx - ax)*t, y = ay + (by - ay)*t; for (let v = 0; v < 5; v++) disc(g, x + Math.sin(v*2 + j)*22, y + v*dy*0.14, 30 - v*4, 20 - v*2, Lr.k === 'gate' ? (v % 2 ? '#4e7a3c' : '#6c9a4c') : (v % 2 ? '#2f7a6a' : '#46a08a')); if (Lr.k === 'gate' && H(j, i) < 0.5) disc(g, x + 12, y + 20, 9, 8, '#d86a8a'); } }
        line(g, [[ax, ay + dy], [bx, by + dy]], 'rgba(14,8,28,0.7)', 12); }); }
  }
  /* slabs on a brick grid, limited to what this tile shows */
  function slabs(g, B, V, w, h, fn){ const x0 = Math.max(B[0], V[0] - w), x1 = Math.min(B[2], V[2] + w), y0 = Math.max(B[1], V[1] - h), y1 = Math.min(B[3], V[3] + h);
    for (let j = Math.floor(y0/h); j*h < y1; j++) for (let i = Math.floor(x0/w) - 1; i*w < x1; i++) fn(i*w + (j & 1)*w/2, j*h, H(i, j), i, j); }
  function top(g, Lr, st, P, V){
    const T = TH[Lr.k], B = box(P), [x0, y0, x1, y1] = B, cx = (x0 + x1)/2, cy = (y0 + y1)/2;
    const stone = (base, hi, w, h, jitter, gap = 'rgba(24,14,36,0.26)') => { rect(g, x0, y0, x1 - x0, y1 - y0, base);
      slabs(g, B, V, w, h, (x, y, r, i, j) => { const d = H(j, i)*jitter; if (r < 0.34) rect(g, x + 8, y + 8 + d*0.3, w - 16, h - 16, hi); else if (r > 0.85) rect(g, x + 8, y + 8, w - 16, h - 16, 'rgba(20,10,40,0.12)');
        g.strokeStyle = gap; g.lineWidth = 9; g.strokeRect(x + d*0.3, y, w, h); if (r > 0.9) line(g, [[x + 30, y + 40], [x + w*0.45, y + h*0.55], [x + w*0.4, y + h - 30]], 'rgba(24,14,36,0.4)', 6);
        if (r < 0.07 && (Lr.k === 'gate' || Lr.k === 'sea')) for (let n = 0; n < 6; n++) disc(g, x + H(n, i)*w, y + H(n, j)*h*0.5, 26 + H(i, n)*24, 17 + H(j, n)*14, Lr.k === 'gate' ? 'rgba(98,140,70,0.75)' : 'rgba(60,150,130,0.55)'); }); };
    const band = (inset, col, w) => { g.strokeStyle = col; g.lineWidth = w; trace(g, P.map(([x, y]) => [x + (cx - x)*inset/Math.max(1, Math.abs(cx - x), Math.abs(cy - y)), y + (cy - y)*inset/Math.max(1, Math.abs(cx - x), Math.abs(cy - y))])); g.stroke(); };
    const meander = (y, a, b, col) => { for (let x = a; x < b; x += 120) { if (x + 120 < V[0] || x > V[2] || y + 80 < V[1] || y - 40 > V[3]) continue; line(g, [[x, y + 36], [x, y - 36], [x + 80, y - 36], [x + 80, y + 10], [x + 40, y + 10], [x + 40, y - 12]], col, 12); line(g, [[x, y + 36], [x + 120, y + 36]], col, 12); } };
    if (st === 'court') { stone(T.top, T.hi, Lr.k === 'war' ? 300 : 250, Lr.k === 'war' ? 220 : 190, Lr.k === 'war' || Lr.k === 'forge' ? 0 : 50); band(120, 'rgba(202,162,74,0.85)', 24); band(170, 'rgba(202,162,74,0.55)', 9); }
    else if (st === 'plaza') { stone(mix(T.top, T.hi, 0.5), T.path, 230, 230, 0); band(100, T.c0, 60); band(100, T.rim, 14); band(190, 'rgba(202,162,74,0.9)', 18);
      const r = Math.min(x1 - x0, y1 - y0)*0.26; disc(g, cx, cy, r, r, T.c0); disc(g, cx, cy, r*0.86, r*0.86, T.path); for (let i = 0; i < 16; i++) { const a = i/16*TAU, b = a + TAU/32; poly(g, [[cx, cy], [cx + Math.cos(a - 0.14)*r*0.34, cy + Math.sin(a - 0.14)*r*0.34], [cx + Math.cos(a)*r*(i % 2 ? 0.52 : 0.8), cy + Math.sin(a)*r*(i % 2 ? 0.52 : 0.8)], [cx + Math.cos(b)*r*0.3, cy + Math.sin(b)*r*0.3]], i % 2 ? '#caa24a' : T.c0); } disc(g, cx, cy, r*0.18, r*0.18, '#caa24a'); }
    else if (st === 'terrace') { stone(T.top, T.hi, 260, 200, 0); meander(y0 + 90, x0 + 300, x1 - 300, '#caa24a'); meander(y1 - 110, x0 + 300, x1 - 300, '#caa24a');
      const [bx, by] = OLY_BOSS; for (const [r, fill] of [[640, 'rgba(24,12,36,0.5)'], [590, T.path], [540, T.top]]) disc(g, bx, by, r, r, fill); for (const [r, w] of [[540, 26], [430, 12], [250, 12]]) { g.strokeStyle = '#caa24a'; g.lineWidth = w; g.beginPath(); g.arc(bx, by, r, 0, TAU); g.stroke(); }
      g.strokeStyle = '#caa24a'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i*3/8*TAU - PI/2; i ? g.lineTo(bx + Math.cos(a)*430, by + Math.sin(a)*430) : g.moveTo(bx + Math.cos(a)*430, by + Math.sin(a)*430); } g.stroke();
      for (let i = 0; i < 24; i++) { const a = i/24*TAU; disc(g, bx + Math.cos(a)*485, by + Math.sin(a)*485, 17, 17, i % 3 ? '#caa24a' : T.rim); } }
    else if (st === 'door') { rect(g, x0, y0, x1 - x0, y1 - y0, T.path); rect(g, x0 + 60, y0, x1 - x0 - 120, y1 - y0, '#9a2a32'); for (const x of [x0 + 90, x1 - 114]) rect(g, x, y0, 24, y1 - y0, '#caa24a'); }
    else if (st === 'stairs') { const n = Math.ceil((y1 - y0)/62); for (let i = 0; i < n; i++) { const y = y0 + i*(y1 - y0)/n, s = (y1 - y0)/n; rect(g, x0, y, x1 - x0, s*0.62, i % 2 ? T.hi : T.path); rect(g, x0, y + s*0.62, x1 - x0, s*0.38 + 1, 'rgba(20,10,36,0.42)'); rect(g, x0, y, x1 - x0, 8, 'rgba(255,250,230,0.6)'); }
      for (const x of [x0, x1 - 50]) { rect(g, x, y0, 50, y1 - y0, T.c0); rect(g, x + 8, y0, 14, y1 - y0, T.rim); } }
    else if (st === 'garden') { rect(g, x0, y0, x1 - x0, y1 - y0, '#769654'); slabs(g, B, V, 150, 130, (x, y, r, i, j) => { if (r < 0.5) disc(g, x + H(j, i)*100, y + H(i, j)*90, 70, 50, r < 0.25 ? '#8db064' : '#5f8044');
          if (r > 0.82) { disc(g, x + 70, y + 60, 74, 50, '#50703a'); for (let n = 0; n < 9; n++) disc(g, x + 20 + H(n, i)*100, y + 25 + H(n, j)*70, 13, 11, n % 3 ? '#a078d8' : '#f2eaff'); } });
      for (let k = -3; k <= 3; k++) disc(g, cx + Math.sin(k*1.7)*50, cy + k*150, 84, 56, T.path); band(70, 'rgba(236,227,200,0.85)', 34); }
    else if (st === 'field') { stone(T.top, T.hi, 340, 260, 130, 'rgba(8,4,20,0.35)'); slabs(g, B, V, 210, 170, (x, y, r, i, j) => { if (r > 0.72) for (let n = 0; n < 6; n++) { const px = x + H(n, i)*180, py = y + H(j, n)*140; line(g, [[px, py], [px, py - 30]], 'rgba(110,190,160,0.6)', 5); disc(g, px, py - 32, 9, 7, '#dfe6ff'); } else if (r < 0.05) disc(g, x, y, 24, 20, '#cfc8b8'); }); band(110, 'rgba(140,235,205,0.35)', 16); }
    else if (st === 'marble') { const dark = Lr.k === 'summit' && cx > 100, base = dark ? '#3c3450' : T.top, hi = dark ? '#4c4264' : T.hi; stone(base, hi, 320, 320, 0, dark ? 'rgba(200,150,255,0.25)' : 'rgba(120,100,150,0.3)');
      slabs(g, B, V, 320, 320, (x, y, r, i, j) => { if (r > 0.55) line(g, [[x + H(i, j)*320, y], [x + H(j, i)*320, y + 130], [x + H(i + 1, j)*320, y + 190], [x + H(j + 1, i)*320, y + 320]], dark ? 'rgba(190,140,255,0.4)' : 'rgba(202,162,74,0.55)', 7); }); band(110, dark ? '#8a5ac0' : '#caa24a', 22); }
    else if (st === 'crag') { stone(T.top, T.hi, 300, 230, 150, 'rgba(6,4,22,0.42)'); slabs(g, B, V, 420, 330, (x, y, r, i, j) => { if (r > 0.62) { let px = x + 200, py = y + 160; for (let n = 0; n < 4; n++) { const a = H(i + n, j)*TAU; line(g, [[px, py], [px + Math.cos(a)*170, py + Math.sin(a)*130]], 'rgba(8,6,26,0.55)', 11); if (r > 0.9) line(g, [[px, py], [px + Math.cos(a)*150, py + Math.sin(a)*115]], 'rgba(160,200,255,0.75)', 4); } } }); band(60, 'rgba(180,200,255,0.3)', 14); }
    else if (st === 'bridge') { stone(T.path, T.hi, 180, 110, 0); const tall = y1 - y0 > x1 - x0; for (const s of [0, 1]) { if (tall) rect(g, s ? x1 - 54 : x0, y0, 54, y1 - y0, T.c0); else rect(g, x0, s ? y1 - 54 : y0, x1 - x0, 54, T.c0); } }
    else if (st === 'path') { rect(g, x0, y0, x1 - x0, y1 - y0, mix(T.top, T.c0, 0.2)); slabs(g, B, V, 92, 70, (x, y, r, i, j) => disc(g, x + 46, y + 35, 42 - H(j, i)*9, 31 - H(i, j)*7, r < 0.5 ? T.path : T.hi)); }
    else if (st === 'planks') { const tall = y1 - y0 > x1 - x0; rect(g, x0, y0, x1 - x0, y1 - y0, '#5a3a22'); slabs(g, B, V, tall ? 1200 : 74, tall ? 74 : 1200, (x, y, r, i, j) => { rect(g, tall ? x0 : i*74, tall ? j*74 : y0, tall ? x1 - x0 : 68, tall ? 68 : y1 - y0, r < 0.5 ? '#80542e' : '#6c4626'); });
      for (const s of [0, 1]) { if (tall) rect(g, s ? x1 - 40 : x0, y0, 40, y1 - y0, '#33202a'); else rect(g, x0, s ? y1 - 40 : y0, x1 - x0, 40, '#33202a'); } }
    else if (st === 'chain') { rect(g, x0, y0, x1 - x0, y1 - y0, mix(T.top, T.c0, 0.45)); slabs(g, B, V, 130, 104, (x, y, r) => { rect(g, x + 7, y + 7, 116, 90, r < 0.5 ? T.path : T.hi); rect(g, x + 7, y + 7, 116, 14, 'rgba(255,255,255,0.25)'); }); }
  }
  function floors(g, Lr, V){
    const T = TH[Lr.k], list = sorted(Lr).filter(([, P]) => seen(P, V, 60)); g.lineJoin = 'round';
    for (const [, P] of list) { trace(g, P); g.strokeStyle = 'rgba(16,8,28,0.85)'; g.lineWidth = 44; g.stroke(); trace(g, P); g.strokeStyle = T.rim; g.lineWidth = 22; g.stroke(); }   /* rims first: where floors meet, the next fill hides them */
    for (const [st, P] of list) { g.save(); trace(g, P); g.clip(); top(g, Lr, st, P, V); g.restore(); }
    for (const h of Lr.walls || []) { const [ax, ay, bx, by] = h, up = 210/R.SQ; if (bx < V[0] - 100 || ax > V[2] + 100 || by < V[1] - 100 || ay - up > V[3]) continue;   /* the inner walls of the Hall of War */
      rect(g, ax, by - up, bx - ax, up, G[Lr.k].brick); rect(g, ax, by - up*0.5, bx - ax, up*0.5, 'rgba(14,8,30,0.28)'); for (let x = ax; x < bx; x += 160) line(g, [[x, by - up], [x, by]], 'rgba(20,12,30,0.4)', 7); rect(g, ax, ay - up, bx - ax, by - ay, T.hi); g.strokeStyle = '#3a2418'; g.lineWidth = 14; g.strokeRect(ax, ay - up, bx - ax, by - ay + up);
      for (let x = ax + 30; x < bx - 90; x += 180) { rect(g, x, ay - up - 120, 100, 130, G[Lr.k].brick); rect(g, x, ay - up - 120, 100, 26, T.hi); g.strokeStyle = '#3a2418'; g.lineWidth = 12; g.strokeRect(x, ay - up - 120, 100, 130); }
      for (let x = ax + 190; x < bx - 100; x += 380) { poly(g, [[x, by - up + 40], [x + 120, by - up + 40], [x + 120, by - 60], [x + 60, by - 120], [x, by - 60]], '#a8242c'); disc(g, x + 60, by - up + 130, 34, 46, '#e0ac3a'); } }
  }
  /* posts and a rail wherever a floor ends in the open */
  function rails(g, Lr, V){
    const T = TH[Lr.k], SQ = R.SQ;
    for (const [st, P] of sorted(Lr)) { if (!['court', 'plaza', 'terrace', 'marble', 'bridge', 'chain', 'planks', 'door'].includes(st) || !seen(P, V, 300)) continue;
      const soft = st === 'chain' || st === 'planks', col = st === 'planks' ? '#3a2416' : st === 'chain' ? '#6a6e94' : mix(T.hi, T.c0, 0.15), cap = st === 'planks' ? '#8a5c30' : T.rim;
      P.forEach(([ax, ay], i) => { const [bx, by] = P[(i + 1) % P.length], len = Math.hypot(bx - ax, by - ay); if (len < 90) return; const nx = (by - ay)/len, ny = -(bx - ax)/len, n = Math.max(1, Math.round(len/(soft ? 210 : 150)));
        let last = null;
        for (let j = 0; j <= n; j++) { const t = j/n, x = ax + (bx - ax)*t - nx*26, y = ay + (by - ay)*t - ny*26;
          const open = !olyOnFloor(Lr, x + nx*75, y + ny*75) && !(Lr.walls && Lr.walls.some(([a, b, c, d]) => x > a - 80 && x < c + 80 && y > b - 80 && y < d + 80));
          if (!open) { last = null; continue; }
          const hgt = (soft ? 80 : 105)/SQ;
          if (x > V[0] - 200 && x < V[2] + 200 && y > V[1] - 100 && y - hgt < V[3] + 100) {
            if (last) { line(g, [[last[0], last[1] - hgt*0.82], [x, y - hgt*0.82]], col, soft ? 14 : 34); line(g, [[last[0], last[1] - hgt*0.9], [x, y - hgt*0.9]], cap, soft ? 6 : 12); if (!soft) line(g, [[last[0], last[1] - hgt*0.3], [x, y - hgt*0.3]], col, 14); }
            disc(g, x + 14, y + 6, 40, 20, 'rgba(10,4,22,0.28)'); rect(g, x - (soft ? 11 : 22), y - hgt, soft ? 22 : 44, hgt, col); rect(g, x + (soft ? 2 : 6), y - hgt, soft ? 9 : 16, hgt, 'rgba(14,8,30,0.3)'); disc(g, x, y - hgt, soft ? 17 : 32, soft ? 14 : 24, cap); }
          last = [x, y]; } }); }
  }
  function tracks(g, Lr, V){
    for (const P of Lr.rails || []) for (let i = 0; i + 1 < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], len = Math.hypot(bx - ax, by - ay), nx = -(by - ay)/len, ny = (bx - ax)/len;
      if (Math.max(ax, bx) < V[0] - 100 || Math.min(ax, bx) > V[2] + 100 || Math.max(ay, by) < V[1] - 100 || Math.min(ay, by) > V[3] + 100) continue;
      for (let d = 20; d < len; d += 74) { const x = ax + (bx - ax)*d/len, y = ay + (by - ay)*d/len; line(g, [[x - nx*86, y - ny*86], [x + nx*86, y + ny*86]], '#2a160c', 30); }
      for (const s of [-52, 52]) { line(g, [[ax + nx*s, ay + ny*s], [bx + nx*s, by + ny*s]], '#1c1418', 24); line(g, [[ax + nx*s, ay + ny*s - 6], [bx + nx*s, by + ny*s - 6]], '#a8968c', 9); } }
  }

  // ══════════ the great building at the back. Upright painting: x in world units, y = height above the ground (negative is up) ══════════
  const DOOR_W = 560, DOOR_H = 760, FRONT = -3430;
  function column(g, x, h, w, c0, c1, c2){ rect(g, x - w*0.7, -34, w*1.4, 34, c0); rect(g, x - w/2, -h, w, h, lg(g, x - w/2, 0, x + w/2, 0, [c0, c2, c1, c0]));
    for (const k of [-0.22, 0, 0.22]) line(g, [[x + k*w, -h + 40], [x + k*w, -44]], 'rgba(30,20,50,0.3)', w*0.07); rect(g, x - w*0.68, -h - 30, w*1.36, 30, c1); rect(g, x - w*0.82, -h - 56, w*1.64, 28, c2); disc(g, x - w*0.55, -h - 14, w*0.17, w*0.17, c2); disc(g, x + w*0.55, -h - 14, w*0.17, w*0.17, c2); }
  function figure(g, x, y, s, col, shade){   /* a stone god or hero on a little plinth */
    rect(g, x - 0.34*s, y - 0.16*s, 0.68*s, 0.16*s, shade); poly(g, [[x - 0.24*s, y - 0.16*s], [x - 0.16*s, y - 0.72*s], [x + 0.16*s, y - 0.72*s], [x + 0.26*s, y - 0.16*s]], col);
    for (const k of [-0.1, 0.03, 0.14]) line(g, [[x + k*s, y - 0.66*s], [x + k*1.5*s, y - 0.2*s]], shade, 0.022*s);
    line(g, [[x - 0.15*s, y - 0.66*s], [x - 0.3*s, y - 0.5*s], [x - 0.22*s, y - 0.38*s]], col, 0.075*s); line(g, [[x + 0.15*s, y - 0.66*s], [x + 0.32*s, y - 0.82*s]], col, 0.075*s); line(g, [[x + 0.34*s, y - 1.14*s], [x + 0.3*s, y - 0.2*s]], shade, 0.03*s); disc(g, x, y - 0.84*s, 0.12*s, 0.13*s, col); disc(g, x - 0.03*s, y - 0.9*s, 0.13*s, 0.08*s, shade); }
  function niche(g, x, y, w, h, back, rim){ g.fillStyle = rim; g.beginPath(); g.moveTo(x - w/2 - 26, y); g.lineTo(x - w/2 - 26, y - h + w/2); g.arc(x, y - h + w/2, w/2 + 26, PI, 0); g.lineTo(x + w/2 + 26, y); g.fill(); g.fillStyle = back; g.beginPath(); g.moveTo(x - w/2, y); g.lineTo(x - w/2, y - h + w/2); g.arc(x, y - h + w/2, w/2, PI, 0); g.lineTo(x + w/2, y); g.fill(); }
  function courses(g, x0, x1, h, fill, bh = 74, bw = 170){ rect(g, x0, -h, x1 - x0, h, fill); for (let j = 0, y = -h; y < -4; y += bh, j++) { line(g, [[x0, y], [x1, y]], 'rgba(30,20,44,0.28)', 6); for (let x = x0 + (j % 2)*bw/2; x < x1; x += bw) line(g, [[x, y], [x, Math.min(0, y + bh)]], 'rgba(30,20,44,0.28)', 6); if (j % 2) rect(g, x0 + H(j, 3)*(x1 - x0 - bw), y, bw, bh, 'rgba(255,250,230,0.14)'); } }
  function doorway(g, ring, dark){ g.fillStyle = ring; g.beginPath(); g.moveTo(-DOOR_W/2 - 80, 0); g.lineTo(-DOOR_W/2 - 80, -DOOR_H + DOOR_W/2); g.arc(0, -DOOR_H + DOOR_W/2, DOOR_W/2 + 80, PI, 0); g.lineTo(DOOR_W/2 + 80, 0); g.fill();
    for (let i = 1; i < 12; i++) { const a = PI + i/12*PI, r = DOOR_W/2; line(g, [[Math.cos(a)*(r + 6), -DOOR_H + r + Math.sin(a)*(r + 6)], [Math.cos(a)*(r + 76), -DOOR_H + r + Math.sin(a)*(r + 76)]], 'rgba(30,20,44,0.4)', 8); }
    g.fillStyle = dark; g.beginPath(); g.moveTo(-DOOR_W/2, 0); g.lineTo(-DOOR_W/2, -DOOR_H + DOOR_W/2); g.arc(0, -DOOR_H + DOOR_W/2, DOOR_W/2, PI, 0); g.lineTo(DOOR_W/2, 0); g.fill(); }
  const FRONTS = {
    gate(g){ const c0 = '#8a8498', c1 = '#cfc6b4', c2 = '#f4efe0', wall = '#bdb19c';
      for (const s of [-1, 1]) { const a = s < 0 ? -2500 : 900, b = s < 0 ? -900 : 2500; courses(g, a, b, 640, wall); rect(g, a, -330, b - a, 40, c2); rect(g, a, -296, b - a, 16, c0);
        for (let x = a + 150; x < b - 60; x += 260) { rect(g, x - 70, -288, 140, 288, '#4c4458'); column(g, x, 230, 62, c0, c1, c2); column(g, x + s*4, 0, 1, c0, c1, c2); }
        for (let x = a + 130; x < b - 60; x += 320) niche(g, x, -370, 130, 230, '#5a5068', c1); for (let x = a + 130; x < b - 60; x += 320) figure(g, x, -380, 190, c2, c0);
        rect(g, a - 30, -690, b - a + 60, 50, c2); for (let x = a + 30; x < b; x += 90) rect(g, x, -760, 34, 72, c1); rect(g, a - 20, -790, b - a + 40, 32, c2);
        for (let x = a + 120; x < b; x += 340) { poly(g, [[x - 38, -790], [x - 56, -870], [x + 56, -870], [x + 38, -790]], '#b8905c'); for (let n = 0; n < 9; n++) disc(g, x + (H(n, x | 0) - 0.5)*170, -880 - H(x | 0, n)*90, 46, 36, n % 2 ? '#4e7a3c' : '#6c9a4c'); }
        for (let i = 0; i < 9; i++) { const x = a + 90 + H(i, a)*(b - a - 180); for (let v = 0; v < 9; v++) disc(g, x + Math.sin(v + i)*26, -650 + v*34 + H(a, i)*60, 34 - v*2, 26 - v, v % 2 ? '#4e7a3c' : '#72a052'); if (i % 3 === 0) for (let v = 0; v < 5; v++) disc(g, x + (H(v, i) - 0.5)*80, -600 + v*44, 13, 12, '#d8607e'); } }
      courses(g, -900, 900, 1080, '#cabfa8'); for (const x of [-760, -470, 470, 760]) column(g, x, 960, 108, c0, c1, c2);
      for (const s of [-1, 1]) { niche(g, s*615, -420, 150, 330, '#463c54', c1); figure(g, s*615, -436, 280, c2, c0); rect(g, s*615 - 170, -230, 340, 230, '#a89c88'); rect(g, s*615 - 180, -250, 360, 34, c2); for (const d of [-96, 0, 96]) figure(g, s*615 + d, -34, 190, c2, '#7c7688'); }
      rect(g, -940, -1090, 1880, 58, c2); rect(g, -900, -1190, 1800, 102, c1); for (let x = -860; x < 860; x += 150) { rect(g, x, -1180, 36, 84, c0); disc(g, x + 94, -1138, 30, 30, c0); disc(g, x + 94, -1138, 14, 14, c2); } rect(g, -960, -1226, 1920, 40, c2);
      poly(g, [[-700, -1226], [0, -1620], [700, -1226]], c2); poly(g, [[-540, -1256], [0, -1555], [540, -1256]], '#9c90a0'); disc(g, 0, -1350, 86, 86, '#caa24a'); disc(g, 0, -1350, 52, 52, '#8ad0ff'); for (let i = 0; i < 12; i++) { const a = i/12*TAU; line(g, [[Math.cos(a)*92, -1350 + Math.sin(a)*92], [Math.cos(a)*140, -1350 + Math.sin(a)*140]], '#caa24a', 14); }
      for (const s of [-1, 1]) { line(g, [[s*640, -1270], [s*430, -1370], [s*250, -1440]], c2, 72); disc(g, s*250, -1470, 46, 50, c2); line(g, [[s*430, -1370], [s*300, -1330], [s*200, -1380]], '#cfc6b4', 34); line(g, [[s*540, -1320], [s*690, -1260]], '#cfc6b4', 40); }
      poly(g, [[-70, -1610], [0, -1760], [70, -1610]], '#caa24a'); disc(g, 0, -1780, 40, 40, '#ffe9a0');
      doorway(g, c2, '#160e24'); },
    forge(g){ const jag = [[-2700, 0]]; for (let i = 0; i <= 22; i++) jag.push([-2500 + i*227, -900 - H(i, 5)*520 - (i > 8 && i < 14 ? 340 : 0)]); jag.push([2700, 0]); poly(g, jag, '#2c2026');
      for (let i = 0; i < 90; i++) { const x = -2400 + H(i, 1)*4800, y = -60 - H(i, 2)*900; poly(g, [[x - 110, y], [x - 30, y - 130], [x + 90, y - 80], [x + 110, y + 20]], i % 2 ? 'rgba(90,66,66,0.45)' : 'rgba(8,2,6,0.4)'); }
      courses(g, -840, 840, 1120, '#57423a', 96, 210); rect(g, -900, -1160, 1800, 60, '#8a6a52'); rect(g, -900, -1115, 1800, 20, '#2a1a14');
      poly(g, [[-330, -1160], [-230, -2000], [230, -2000], [330, -1160]], '#4a3630'); for (const y of [-1350, -1600, -1850]) rect(g, -330 + (-1160 - y)*0.12, y, 660 - (-1160 - y)*0.24, 46, '#9a6a3a'); rect(g, -260, -2060, 520, 70, '#8a6a52'); poly(g, [[-110, -1380], [0, -1540], [110, -1380], [70, -1240], [-70, -1240]], '#8a6a52');
      for (const s of [-1, 1]) { for (const [x, h, w] of [[s*640, 1060, 200], [s*1420, 900, 170]]) { column(g, x, h, w, '#34242a', '#6a504a', '#94766a'); for (let y = -h + 120; y < -120; y += 190) { rect(g, x - w/2, y, w, 90, '#4a342e'); for (let k = -2; k < 2; k++) line(g, [[x + k*w*0.24, y + 12], [x + (k + 1)*w*0.24, y + 78]], '#c8945a', 12); for (let k = -2; k < 2; k++) line(g, [[x + k*w*0.24, y + 78], [x + (k + 1)*w*0.24, y + 12]], '#c8945a', 12); } }
          const gx = s*1030, gy = -760, r = 250; for (let i = 0; i < 14; i++) { const a = i/14*TAU; line(g, [[gx + Math.cos(a)*r*0.8, gy + Math.sin(a)*r*0.8], [gx + Math.cos(a)*r*1.14, gy + Math.sin(a)*r*1.14]], '#8a5c30', 66); } disc(g, gx, gy, r, r, '#8a5c30'); disc(g, gx, gy, r*0.76, r*0.76, '#4a2c18'); for (let i = 0; i < 6; i++) { const a = i/6*TAU; line(g, [[gx, gy], [gx + Math.cos(a)*r*0.8, gy + Math.sin(a)*r*0.8]], '#b07c42', 44); } disc(g, gx, gy, 62, 62, '#c8945a'); disc(g, gx, gy, 24, 24, '#2a160a');
          for (let y = -1400; y < -1000; y += 66) { g.strokeStyle = '#6a5a5a'; g.lineWidth = 17; g.beginPath(); g.ellipse(gx, y, y % 132 ? 16 : 30, 44, 0, 0, TAU); g.stroke(); }
          line(g, [[s*880, -1100], [s*880, -1300], [s*1640, -1300], [s*1640, -380], [s*2050, -380]], '#3a1c10', 96); line(g, [[s*880, -1100], [s*880, -1300], [s*1640, -1300], [s*1640, -380], [s*2050, -380]], '#a8642c', 70); line(g, [[s*890, -1318], [s*1630, -1318]], '#f0b070', 14); for (const [x, y] of [[s*880, -1200], [s*1200, -1300], [s*1640, -900], [s*1640, -500]]) disc(g, x, y, 56, 56, '#6a3a1c');
          disc(g, s*2070, -1000, 190, 120, '#120804'); disc(g, s*2070, -30, 260, 100, '#ff8020'); disc(g, s*2070, -30, 170, 62, '#ffd860');
          niche(g, s*1760, -40, 250, 420, '#140804', '#8a6a52'); disc(g, s*1760, -200, 30, 46, '#ffb040'); }
      doorway(g, '#a07450', '#2a0a04'); poly(g, [[-70, -850], [0, -960], [70, -850], [0, -790]], '#c8945a'); },
    sea(g){ const c0 = '#3a7482', c1 = '#9cd0ca', c2 = '#e8fbf6';
      for (const s of [-1, 1]) { const a = s < 0 ? -2250 : 880, b = s < 0 ? -880 : 2250; courses(g, a, b, 520, '#7ab0b0'); for (let x = a + 130; x < b; x += 270) { niche(g, x, 0, 150, 400, '#0c3a5a', c1); column(g, x + 135, 470, 66, c0, c1, c2); figure(g, x, -20, 230, c2, c0); }
        rect(g, a - 20, -590, b - a + 40, 60, c2); const dx = s*1560; rect(g, dx - 340, -760, 680, 170, c1); g.fillStyle = lg(g, dx - 340, -1200, dx + 340, -760, ['#e8fbf6', '#3aa8b0', '#1c5a70']); g.beginPath(); g.ellipse(dx, -760, 340, 420, 0, PI, TAU); g.fill(); for (let k = -3; k <= 3; k++) { g.strokeStyle = 'rgba(232,251,246,0.45)'; g.lineWidth = 12; g.beginPath(); g.ellipse(dx, -760, Math.abs(k)*105 + 8, 418, 0, PI, TAU); g.stroke(); } line(g, [[dx, -1180], [dx, -1330]], '#caa24a', 26); disc(g, dx, -1340, 34, 34, '#ffe9a0');
        for (let i = 0; i < 6; i++) { const x = a + 90 + H(i, a)*(b - a - 180), y = -10 - H(a, i)*40; for (const [ex, ey] of [[-54, -70], [0, -104], [50, -62]]) { line(g, [[x, y], [x + ex, y + ey]], i % 2 ? '#d86a86' : '#e08a70', 22); disc(g, x + ex, y + ey, 15, 15, i % 2 ? '#ff9cb0' : '#ffbc9c'); } } }
      courses(g, -880, 880, 1040, '#94c6c2'); for (const x of [-750, -470, 470, 750]) column(g, x, 940, 104, c0, c1, c2); for (const s of [-1, 1]) { niche(g, s*610, -200, 170, 520, '#0c3a5a', c1); figure(g, s*610, -230, 330, c2, c0); }
      rect(g, -920, -1070, 1840, 70, c2); for (let i = -6; i <= 6; i++) { g.fillStyle = i % 2 ? '#f4c8d8' : '#ffe4ec'; g.beginPath(); g.moveTo(0, -1080); g.ellipse(0, -1080, 560, 520, 0, PI + (i + 6)/13*PI, PI + (i + 7)/13*PI); g.fill(); } disc(g, 0, -1180, 120, 120, '#caa24a'); disc(g, 0, -1180, 66, 66, '#7fffe4');
      doorway(g, c2, '#04283e'); },
    war(g){ const c0 = '#7a5438', c1 = '#c4a070', c2 = '#f0d8a8', wall = '#b08c60';
      for (const s of [-1, 1]) { const a = s < 0 ? -2550 : 880, b = s < 0 ? -880 : 2550; courses(g, a, b, 700, wall, 92, 200); for (let x = a; x < b - 90; x += 190) rect(g, x, -800, 110, 104, c1);
        for (let x = a + 240; x < b - 100; x += 460) { niche(g, x, -130, 200, 450, '#3a2018', c1); figure(g, x, -150, 320, '#d8ccb0', '#8a7a64'); disc(g, x - 80, -280, 80, 96, '#a86a28'); disc(g, x - 80, -280, 46, 56, '#e0ac3a'); }
        for (let x = a + 470; x < b - 60; x += 460) { rect(g, x - 70, -690, 140, 16, '#e0ac3a'); poly(g, [[x - 62, -674], [x + 62, -674], [x + 62, -260], [x, -340], [x - 62, -260]], '#a8242c'); disc(g, x, -540, 36, 36, '#e0ac3a'); }
        const tx = s*2350; courses(g, tx - 270, tx + 270, 1280, '#a07c54', 92, 180); for (let x = tx - 270; x < tx + 220; x += 150) rect(g, x, -1380, 90, 104, c1); for (const y of [-1060, -760]) niche(g, tx, y + 130, 80, 200, '#2a1408', c1); poly(g, [[tx - 90, -1270], [tx + 90, -1270], [tx + 90, -1150], [tx, -1190], [tx - 90, -1150]], '#a8242c'); }
      courses(g, -880, 880, 1120, '#bc9868', 92, 200); for (const x of [-760, -460, 460, 760]) column(g, x, 960, 120, c0, c1, c2); for (const s of [-1, 1]) { niche(g, s*610, -80, 180, 700, '#3a2018', c1); figure(g, s*610, -110, 470, '#e4d8bc', '#8a7a64'); }
      rect(g, -930, -1150, 1860, 90, c2); for (let x = -880; x < 880; x += 110) rect(g, x, -1134, 34, 58, c0); poly(g, [[-720, -1150], [0, -1540], [720, -1150]], c2); poly(g, [[-560, -1185], [0, -1475], [560, -1185]], '#8a2028');
      disc(g, 0, -1280, 150, 150, '#e0ac3a'); disc(g, 0, -1280, 118, 118, '#8a5c10'); for (const s of [-1, 1]) { disc(g, s*44, -1310, 40, 40, '#ffe9a0'); disc(g, s*44, -1310, 17, 17, '#2a1404'); line(g, [[s*30, -1250], [s*170, -1330], [s*230, -1280]], '#e0ac3a', 34); } poly(g, [[-22, -1270], [22, -1270], [0, -1220]], '#ffe9a0');
      doorway(g, c2, '#1c0a08'); },
    storm(g){ const spire = (x, h, w, c) => { poly(g, [[x - w, 0], [x - w*0.62, -h*0.45], [x - w*0.72, -h*0.5], [x - w*0.2, -h*0.86], [x, -h], [x + w*0.3, -h*0.78], [x + w*0.66, -h*0.46], [x + w*0.56, -h*0.4], [x + w, 0]], c); poly(g, [[x, -h], [x + w*0.3, -h*0.78], [x + w*0.66, -h*0.46], [x + w, 0], [x + w*0.2, 0]], 'rgba(8,6,26,0.4)');
        line(g, [[x - w*0.1, -h*0.85], [x + w*0.06, -h*0.6], [x - w*0.14, -h*0.4], [x + w*0.04, -h*0.12]], 'rgba(170,210,255,0.8)', 11); };
      for (const s of [-1, 1]) { spire(s*2300, 1250, 290, '#34365a'); spire(s*1850, 900, 260, '#474a70'); spire(s*1400, 1550, 300, '#3c3e66'); spire(s*950, 1100, 280, '#54567e'); }
      courses(g, -760, 760, 1060, '#4a4c72', 96, 200); for (const x of [-640, -420, 420, 640]) column(g, x, 930, 96, '#24244a', '#7a7eac', '#b8bce4');
      for (const s of [-1, 1]) { spire(s*760, 1720, 170, '#5a5c88'); niche(g, s*530, -120, 110, 520, '#14142e', '#8a8eb4'); figure(g, s*530, -140, 310, '#c8ccec', '#5a5c88'); }
      rect(g, -800, -1100, 1600, 76, '#8a8eb4'); poly(g, [[-620, -1100], [0, -1500], [620, -1100]], '#6a6e98'); poly(g, [[40, -1420], [-90, -1230], [10, -1240], [-60, -1100], [110, -1290], [6, -1280]], '#ffe9a0');
      for (const s of [-1, 1]) line(g, [[s*110, -1270], [s*300, -1380], [s*430, -1280], [s*560, -1330]], '#caa24a', 40);
      doorway(g, '#a8acd4', '#0a0a22'); },
    summit(g){ const half = (s, wall, col, hi) => { const a = s < 0 ? -2350 : 150, b = s < 0 ? -150 : 2350, P = [[a, 0]]; for (let i = 0; i <= 14; i++) { const x = a + (b - a)*i/14; P.push([x, -340 - H(i, s + 3)*430 - (Math.abs(x) < 800 ? 500 : 0)]); } P.push([b, 0]); poly(g, P, wall);
        for (let y = -90; y > -760; y -= 92) line(g, [[a, y], [b, y]], 'rgba(40,24,60,0.25)', 7);
        for (let i = 0; i < 6; i++) { const x = a + 200 + i*370, h = 420 + H(i, s + 9)*640; column(g, x, h, 110, col, wall, hi); poly(g, [[x - 70, -h - 56], [x - 20, -h - 130], [x + 20, -h - 80], [x + 66, -h - 150], [x + 70, -h - 56]], wall); }
        for (let i = 0; i < 3; i++) { niche(g, a + 400 + i*700, -60, 180, 380, '#1c1030', hi); if (i !== 1) figure(g, a + 400 + i*700, -90, 260, hi, col); } };
      half(-1, '#d8d0e4', '#8a80a8', '#fffaf0'); half(1, '#352a4c', '#181028', '#6a5a94');
      for (let k = 0; k < 2; k++) { g.strokeStyle = k ? '#8a5ac0' : '#e8c060'; g.lineWidth = 64; g.beginPath(); g.ellipse(0, -1220, 560, 560, 0, k ? -PI*0.42 : PI*0.56, k ? PI*0.36 : PI*1.44); g.stroke(); g.strokeStyle = k ? '#d8b0ff' : '#fff8d0'; g.lineWidth = 14; g.stroke(); }
      line(g, [[0, 0], [-60, -260], [40, -520], [-30, -760], [50, -1000]], '#12081e', 80); line(g, [[0, 0], [-60, -260], [40, -520], [-30, -760], [50, -1000]], '#b880ff', 18); },
    under(g){ const jag = [[-2900, 0]]; for (let i = 0; i <= 26; i++) jag.push([-2700 + i*208, -420 - H(i, 15)*560]); jag.push([2900, 0]); poly(g, jag, '#120f26');
      courses(g, -900, 900, 1060, '#1e1a38', 96, 200); for (const x of [-800, -500, 500, 800]) column(g, x, 930, 110, '#08060f', '#2a2450', '#56489a');
      for (const s of [-1, 1]) { niche(g, s*650, -100, 140, 520, '#04020a', '#56489a'); figure(g, s*650, -120, 330, '#8a80b8', '#342c60'); for (const [x, h] of [[s*1300, 760], [s*1850, 560]]) { column(g, x, h, 96, '#08060f', '#2a2450', '#56489a'); disc(g, x, -h - 110, 40, 60, '#5cffc4'); disc(g, x, -h - 90, 20, 30, '#e8fff6'); } }
      rect(g, -960, -1100, 1920, 80, '#3a3066'); poly(g, [[-700, -1100], [0, -1480], [700, -1100]], '#2a2450'); disc(g, 0, -1230, 120, 130, '#cfc8dc'); rect(g, -66, -1140, 132, 74, '#cfc8dc'); for (const s of [-1, 1]) { disc(g, s*48, -1240, 36, 42, '#06020e'); disc(g, s*48, -1236, 12, 14, '#5cffc4'); } for (let x = -42; x < 50; x += 28) line(g, [[x, -1130], [x, -1074]], '#06020e', 8);
      doorway(g, '#56489a', '#02010a'); for (let x = -DOOR_W/2 + 40; x < DOOR_W/2; x += 80) line(g, [[x, 0], [x, -DOOR_H + 180]], '#342c60', 22); for (const y of [-160, -380]) line(g, [[-DOOR_W/2, y], [DOOR_W/2, y]], '#342c60', 20); },
  };
  /* what falls beside the building, in heights: [x, top height, width] */
  const FRONT_FALLS = { gate: [[-2720, 900, 330], [2720, 900, 330]], forge: [[-2070, 1000, 200], [2070, 1000, 200]], sea: [[-2480, 760, 340], [2480, 760, 340], [-1060, 520, 120], [1060, 520, 120]], war: [], storm: [], summit: [], under: [] };
  function front(g, Lr, V){ const SQ = R.SQ, base = FRONT; if (V[3] < base - 2300/SQ || V[1] > base + 200) return; g.save(); g.translate(0, base); g.scale(1, 1/SQ); g.lineCap = 'round'; FRONTS[Lr.k](g); g.restore(); }

  function paint(Lr){ return g => { const m = g.getTransform(), V = [-m.e/m.a, -m.f/m.d, (g.canvas.width - m.e)/m.a, (g.canvas.height - m.f)/m.d]; g.lineCap = 'round'; g.lineJoin = 'round';
    if (Lr.rock) island(g, Lr, V); water(g, Lr, V); walls(g, Lr, V); front(g, Lr, V); floors(g, Lr, V); tracks(g, Lr, V); rails(g, Lr, V); }; }

  // ══════════ what moves on the ground ══════════
  function shimmer(Lr){ if (Lr._shim) return Lr._shim; const out = [];
    for (const P of Lr.water) { const [x0, y0, x1, y1] = box(P); for (let y = y0 + 90; y < y1; y += 190) for (let x = x0 + 120; x < x1; x += 300) { const px = x + H(x | 0, y | 0)*200, py = y + H(y | 0, x | 0)*100;
          if (olyInPoly(P, px, py) && olyInPoly(P, px, py - 150) && !olyOnFloor(Lr, px, py) && !olyOnFloor(Lr, px, py - 120) && (!Lr.rock || olyInPoly(Lr.rock, px, py))) out.push([px, py, H(px | 0, 7)]); } }
    return (Lr._shim = out); }
  function fall(ctx, sx, sy, w, len, z, time, lava, seed){
    const g = ctx.createLinearGradient(0, sy, 0, sy + len); if (lava) { g.addColorStop(0, '#ffe070'); g.addColorStop(0.5, '#ff7818'); g.addColorStop(1, 'rgba(200,40,8,0.1)'); } else { g.addColorStop(0, 'rgba(235,252,255,0.96)'); g.addColorStop(0.55, 'rgba(120,200,230,0.75)'); g.addColorStop(1, 'rgba(190,230,255,0)'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - w*0.42, sy); ctx.lineTo(sx + w*0.42, sy); ctx.lineTo(sx + w*0.56, sy + len); ctx.lineTo(sx - w*0.56, sy + len); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round'; ctx.strokeStyle = lava ? 'rgba(255,245,180,0.75)' : 'rgba(255,255,255,0.8)'; ctx.lineWidth = Math.max(1, w*0.045);
    for (let i = 0; i < 9; i++) { const q = (time*(0.55 + H(i, seed)*0.3) + H(seed, i)) % 1, x = sx + (H(i, seed + 3) - 0.5)*w*0.78; ctx.globalAlpha = Math.sin(q*PI)*0.9; ctx.beginPath(); ctx.moveTo(x, sy + q*len*0.86); ctx.lineTo(x + (H(i, 9) - 0.5)*w*0.04, sy + q*len*0.86 + len*0.12); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = lava ? 'rgba(255,190,80,0.3)' : 'rgba(240,250,255,0.3)';
    for (let i = 0; i < 4; i++) { const q = (time*0.35 + i/4 + seed*0.13) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.ellipse(sx + (i - 1.5)*w*0.28, sy + (lava ? 4*z : len*0.04), w*(0.16 + q*0.3), w*(0.07 + q*0.12), 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function ground(ctx, w2s, z, time, Lr, vis){
    const [ox, oy] = w2s(Lr.cx, Lr.cy); A.tiles(ctx, 'oly' + Lr.i, ox, oy, z, 7800, paint(Lr));
    const lava = Lr.k === 'forge', col = lava ? '255,236,150' : Lr.k === 'under' ? '130,240,210' : '235,252,255';
    ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, 9*z);
    for (const [x, y, p] of shimmer(Lr)) { const wx = Lr.cx + x, wy = Lr.cy + y; if (!vis(wx, wy, 250)) continue; const t = (time*(0.16 + p*0.14) + p) % 1, [sx, sy] = w2s(wx + (lava ? t*140 - 70 : t*90 - 45), wy);
      ctx.strokeStyle = `rgba(${col},${0.6*Math.sin(t*PI)})`; ctx.beginPath(); ctx.moveTo(sx - 70*z, sy); ctx.quadraticCurveTo(sx, sy - (22 + p*16)*z, sx + 70*z, sy); ctx.stroke();
      if (lava && p > 0.6) { ctx.fillStyle = `rgba(255,220,90,${Math.sin(t*PI)})`; ctx.beginPath(); ctx.ellipse(sx + 40*z, sy + 34*z, 26*z*t, 17*z*t, 0, 0, TAU); ctx.fill(); } }
    for (const [x, y, w, len] of Lr.falls) if (vis(Lr.cx + x, Lr.cy + y, len/R.SQ + w)) { const [sx, sy] = w2s(Lr.cx + x, Lr.cy + y); fall(ctx, sx, sy, w*z, len*z, z, time, lava && y < 500 && y > -100 ? true : lava, (x + y) & 63); }
    for (const [x, h, w] of FRONT_FALLS[Lr.k]) if (vis(Lr.cx + x, Lr.cy + FRONT - h/R.SQ/2, h/R.SQ)) { const [sx, sy] = w2s(Lr.cx + x, Lr.cy + FRONT); fall(ctx, sx, sy - h*z, w*z, h*z, z, time, lava, (x*3) & 63); }
  }

  // ══════════ new things that stand on the ground (units of 100 world units, feet at 0,0) ══════════
  const sp = (key, S, b, fn) => part('oly2-' + key, S, b, fn, { lw: 0.022 });
  const Rc = (c, x, y, w, h, fill, ln, lw) => F(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, ln, lw);
  const flame = (ctx, S, x, y, s, t, a, core) => { glow(ctx, S, x, y - s*0.6, s*2, a, 0.75); ctx.save(); ctx.scale(S, S); for (const [k, col] of [[1, `rgba(${a},0.95)`], [0.52, core]]) { const w = Math.sin(t*9 + x*5)*s*0.24*k; F(ctx, [[x - s*0.55*k, y], [x - s*0.5*k, y - s*0.7*k, x + w, y - s*1.7*k], [x + s*0.55*k, y - s*0.6*k, x + s*0.55*k, y]], col); } ctx.restore(); };
  const tree = (c, blobs, dark, light) => { for (const [x, y, rx, ry] of blobs) O(c, x, y, rx, ry, grad(c, 0, y - ry, 0, y + ry, [light, dark]), '#1c2c1c', 0.03); };
  Object.assign(PROP, {
    statue(ctx, S, t, x){ const k = (x >> 3) % 2 ? -1 : 1; ctx.save(); ctx.scale(k, 1); put(ctx, sp('statue', S, [-1.3, -4.6, 1.3, 0.3], c => { const m = grad(c, -0.7, 0, 0.7, 0, ['#8a86a0', '#f8f4ea', '#cfc8d0', '#6c6684']);
        Rc(c, -0.8, -0.3, 1.6, 0.42, m, '#2a2440'); Rc(c, -0.62, -1.15, 1.24, 0.88, m, '#2a2440'); Rc(c, -0.74, -1.32, 1.48, 0.2, m, '#2a2440'); O(c, 0, -0.72, 0.2, 0.24, '#caa24a', '#3a2408', 0.02);
        F(c, [[-0.5, -1.32], [-0.34, -2.6, -0.28, -2.9], [0.28, -2.9], [0.34, -2.6, 0.56, -1.32]], m, '#2a2440', 0.03); for (const d of [-0.2, 0.04, 0.26]) L(c, [[d, -2.55], [d*1.7, -1.42]], '#8a86a0', 0.05);
        L(c, [[-0.3, -2.75], [-0.62, -2.35], [-0.42, -2.0]], '#e4dfe8', 0.15); L(c, [[0.3, -2.75], [0.68, -3.05], [0.7, -3.4]], '#e4dfe8', 0.15); Rc(c, 0.66, -4.45, 0.08, 3.1, '#caa24a', '#3a2408', 0.015); F(c, [[0.7, -4.6], [0.84, -4.3], [0.56, -4.3]], '#ffe9a0', '#3a2408', 0.015);
        O(c, 0, -3.18, 0.25, 0.27, m, '#2a2440', 0.025); F(c, [[-0.28, -3.24], [-0.14, -3.52, 0.12, -3.48], [0.3, -3.26], [0.04, -3.36]], '#b8b0c4', '#2a2440', 0.02); }), S); ctx.restore(); },
    urn(ctx, S, t, x){ put(ctx, sp('urn', S, [-1.0, -2.3, 1.0, 0.2], c => { const m = grad(c, -0.6, 0, 0.6, 0, ['#7a4a24', '#e8b478', '#a86c38', '#4a2a10']); Rc(c, -0.3, -0.14, 0.6, 0.2, m, '#2a1404'); F(c, [[-0.24, -0.12], [-0.68, -0.5, -0.56, -0.9], [-0.3, -1.08], [0.3, -1.08], [0.56, -0.9], [0.68, -0.5, 0.24, -0.12]], m, '#2a1404', 0.028); Rc(c, -0.42, -1.2, 0.84, 0.15, m, '#2a1404');
          for (const [a, b, r] of [[-0.3, -1.45, 0.3], [0.28, -1.42, 0.32], [0, -1.75, 0.34], [-0.52, -1.22, 0.2], [0.55, -1.2, 0.2]]) O(c, a, b, r, r*0.85, grad(c, 0, b - r, 0, b + r, ['#9cc46c', '#3c6434']), '#1c2c1c', 0.022); for (const [a, b] of [[-0.2, -1.66], [0.3, -1.52], [0.06, -1.92], [-0.42, -1.34]]) O(c, a, b, 0.08, 0.08, '#e8708c'); }), S, 0, 0, Math.sin(t*1.2 + x)*0.012); },
    fountain(ctx, S, t, x){ put(ctx, sp('fountain', S, [-2.3, -3.2, 2.3, 0.9], c => { const m = grad(c, -2, 0, 2, 0, ['#8a86a0', '#f8f4ea', '#cfc8d0', '#6c6684']); O(c, 0, 0.05, 2.05, 0.78, m, '#2a2440', 0.035); O(c, 0, -0.12, 1.75, 0.6, '#2a8aa0', '#2a2440', 0.03); O(c, 0, -0.16, 1.3, 0.42, '#4ab8c4');
          Rc(c, -0.22, -1.5, 0.44, 1.35, m, '#2a2440'); O(c, 0, -1.55, 0.95, 0.3, m, '#2a2440', 0.03); O(c, 0, -1.62, 0.76, 0.2, '#4ab8c4'); Rc(c, -0.13, -2.4, 0.26, 0.8, m, '#2a2440'); O(c, 0, -2.45, 0.34, 0.14, m, '#2a2440', 0.025); }), S);
      ctx.lineCap = 'round'; for (let k = 0; k < 10; k++) { const a = k/10*TAU, q = (t*0.8 + k*0.1) % 1, ex = Math.cos(a)*1.25, ey = Math.sin(a)*0.34; ctx.strokeStyle = `rgba(225,250,255,${0.9 - q*0.5})`; ctx.lineWidth = 0.07*S; ctx.beginPath(); ctx.moveTo(ex*q*S, (-2.5 - Math.sin(q*PI)*0.55 + q*(ey + 2.2))*S); const q2 = Math.min(1, q + 0.09); ctx.lineTo(ex*q2*S, (-2.5 - Math.sin(q2*PI)*0.55 + q2*(ey + 2.2))*S); ctx.stroke(); } },
    cypress(ctx, S, t, x){ const k = 0.85 + H(x | 0, 2)*0.35; put(ctx, sp('cypress', S, [-1.0, -5.3, 1.0, 0.2], c => { Rc(c, -0.13, -0.5, 0.26, 0.56, '#5a3a24', '#22140a'); F(c, [[0, -5.15], [0.55, -3.9, 0.7, -2.4], [0.78, -0.9, 0.3, -0.4], [-0.3, -0.4], [-0.78, -0.9, -0.7, -2.4], [-0.55, -3.9, 0, -5.15]], grad(c, -0.7, 0, 0.7, 0, ['#2c5438', '#6c9a5c', '#35603e', '#16301f']), '#0e2014', 0.035);
          for (let i = 0; i < 22; i++) { const y = -0.8 - i*0.17, w = 0.58*Math.sin(Math.min(1, (i + 3)/22)*PI*0.86); L(c, [[(H(i, 4) - 0.6)*w, y], [(H(i, 5) - 0.3)*w, y - 0.22]], i % 2 ? 'rgba(150,200,120,0.5)' : 'rgba(6,24,14,0.5)', 0.07); } }), S, 0, 0, Math.sin(t*0.8 + x)*0.01, k, k); },
    pine(ctx, S, t, x){ const k = 0.8 + H(x | 0, 6)*0.4; put(ctx, sp('pine', S, [-1.9, -4.2, 1.9, 0.2], c => { L(c, [[0, 0.02], [-0.14, -1.3], [0.12, -2.4]], '#22140a', 0.34); L(c, [[0, 0.02], [-0.14, -1.3], [0.12, -2.4]], '#7a5232', 0.24); tree(c, [[-0.8, -2.35, 0.95, 0.52], [0.85, -2.5, 0.9, 0.5], [0.0, -2.8, 1.2, 0.62], [-0.4, -3.3, 0.85, 0.45], [0.5, -3.4, 0.7, 0.4]], '#2c5430', '#8ab460'); }), S, 0, 0, Math.sin(t*0.9 + x)*0.012, k, k); },
    bush(ctx, S, t, x){ const v = (x | 0) % 3, k = 0.75 + H(x | 0, 8)*0.5; put(ctx, sp('bush' + Math.abs(v), S, [-1.3, -1.6, 1.3, 0.4], c => { tree(c, [[-0.55, -0.3, 0.62, 0.48], [0.58, -0.32, 0.6, 0.46], [0, -0.68, 0.74, 0.6], [0.05, -0.12, 0.66, 0.4]], '#38602c', '#a0c870'); if (v) for (let i = 0; i < 16; i++) O(c, (H(i, 3) - 0.5)*1.7, -0.15 - H(3, i)*0.85, 0.085, 0.085, Math.abs(v) === 1 ? '#a078e0' : '#ffffff'); }), S, 0, 0, 0, k, k); },
    pillar(ctx, S){ put(ctx, sp('pillar', S, [-1.2, -6.0, 1.2, 0.3], c => { const m = grad(c, -0.8, 0, 0.8, 0, ['#2c1c20', '#8a6a5c', '#5c4238', '#1c1014']); Rc(c, -1.0, -0.45, 2.0, 0.6, m, '#10060a', 0.035); Rc(c, -0.66, -4.9, 1.32, 4.5, m, '#10060a', 0.035); Rc(c, -0.92, -5.4, 1.84, 0.55, m, '#10060a', 0.035); Rc(c, -1.05, -5.8, 2.1, 0.42, m, '#10060a', 0.035);
          for (const y of [-4.3, -2.6, -0.95]) { Rc(c, -0.66, y - 0.42, 1.32, 0.42, '#3a2620', '#10060a', 0.02); for (let i = -3; i < 3; i++) { L(c, [[i*0.2, y - 0.36], [(i + 1)*0.2, y - 0.06]], '#d0985c', 0.055); L(c, [[i*0.2, y - 0.06], [(i + 1)*0.2, y - 0.36]], '#d0985c', 0.055); } } O(c, 0, -5.12, 0.2, 0.2, '#e0a050', '#2a1404', 0.025); }), S); },
    torch(ctx, S, t, x){ put(ctx, sp('torch', S, [-0.45, -2.4, 0.45, 0.2], c => { Rc(c, -0.2, -0.16, 0.4, 0.22, '#4a3438', '#10060a'); Rc(c, -0.07, -1.8, 0.14, 1.7, '#5a3a24', '#1c0e06'); F(c, [[-0.3, -2.1], [0.3, -2.1], [0.15, -1.72], [-0.15, -1.72]], '#a8642c', '#2a1404', 0.025); }), S); flame(ctx, S, 0, -2.06, 0.34, t + x, '255,140,30', '#fff0a8'); },
    crate(ctx, S, t, x){ const v = (x >> 2) % 2; put(ctx, sp('crate' + Math.abs(v), S, [-1.2, -2.2, 1.2, 0.3], c => { const box2 = (x0, y0, w, h) => { Rc(c, x0, y0, w, h, grad(c, x0, 0, x0 + w, 0, ['#6a4420', '#b07c42', '#7a5028']), '#22140a', 0.03); Rc(c, x0, y0 - h*0.28, w, h*0.28, '#c89458', '#22140a', 0.025); L(c, [[x0 + 0.06, y0 + 0.06], [x0 + w - 0.06, y0 + h - 0.06]], '#4a2c12', 0.09); for (const d of [0.04, w - 0.12]) Rc(c, x0 + d, y0, 0.08, h, '#4a3a40'); };
          box2(-0.9, -0.85, 0.95, 0.9); box2(0.1, -0.75, 0.85, 0.8); if (v) box2(-0.45, -1.62, 0.8, 0.72); }), S); },
    goldpile(ctx, S, t, x){ put(ctx, sp('gold', S, [-1.6, -1.6, 1.6, 0.5], c => { F(c, [[-1.4, 0.1], [-0.8, -0.6, 0, -1.05], [0.8, -0.6, 1.4, 0.1], [0, 0.42, -1.4, 0.1]], grad(c, 0, -1.1, 0, 0.3, ['#ffe680', '#c8881c']), '#4a2c04', 0.03); for (let i = 0; i < 46; i++) { const a = H(i, 2), y = -0.95 + H(i, 3)*1.15, w = 0.25 + (y + 0.95)*0.95; O(c, (a - 0.5)*2*w, y, 0.11, 0.072, i % 4 ? '#ffd040' : '#fff4b0', '#6a4004', 0.016); }
          O(c, -0.4, -0.45, 0.13, 0.13, '#e84858', '#4a0810', 0.02); O(c, 0.5, -0.2, 0.11, 0.11, '#50d8ff', '#08304a', 0.02); F(c, [[0.1, -1.0], [0.55, -1.45], [0.66, -1.34], [0.24, -0.9]], '#e8c060', '#4a2c04', 0.02); }), S); glow(ctx, S, Math.sin(t*1.7 + x)*0.6, -0.5, 0.3, '255,240,160', Math.max(0, Math.sin(t*3 + x))*0.9); },
    crystal(ctx, S, t, x, k){ const forge = k === 'forge' ? 1 : 0; put(ctx, sp('crystal' + Math.abs(forge), S, [-1.2, -2.6, 1.2, 0.3], c => { const cols = forge ? ['#fff0c0', '#ff9a30', '#8a2c08'] : ['#e8fbff', '#6ac8ff', '#2a3a9a']; for (const [bx, h, w, lean] of [[-0.55, 1.2, 0.26, -0.3], [0.5, 1.5, 0.28, 0.32], [0, 2.35, 0.38, 0.02], [-0.2, 0.75, 0.2, -0.05]]) F(c, [[bx - w, 0.05], [bx - w + lean*0.7, -h*0.74], [bx + lean, -h], [bx + w + lean*0.7, -h*0.74], [bx + w, 0.05]], grad(c, bx - w, -h, bx + w, 0, cols), '#14102a', 0.028); }), S);
      glow(ctx, S, 0, -1.1, 1.5, forge ? '255,140,40' : '110,190,255', 0.35 + 0.15*Math.sin(t*2 + x)); },
    cart(ctx, S, t, x){ put(ctx, sp('cart', S, [-1.5, -2.0, 1.5, 0.3], c => { const m = grad(c, -1, 0, 1, 0, ['#3a2a30', '#9a6c48', '#4a3438']); F(c, [[-0.95, -0.35], [-1.15, -1.25], [1.15, -1.25], [0.95, -0.35]], m, '#14080a', 0.035); for (let i = 0; i < 9; i++) O(c, -0.9 + i*0.22, -1.34 - H(i, 4)*0.24, 0.22, 0.17, i % 3 ? '#5a5668' : '#8a86a0', '#1c1a28', 0.022); Rc(c, -1.2, -1.33, 2.4, 0.16, '#b07c42', '#2a1404', 0.025);
          for (const k of [-0.62, 0.62]) { O(c, k, -0.2, 0.28, 0.28, '#2a2028', '#08040a', 0.035); O(c, k, -0.2, 0.09, 0.09, '#a89a9a'); } }), S); },
    ferry(ctx, S, t){ const b = Math.sin(t*0.9)*0.07; ctx.save(); ctx.translate(Math.sin(t*0.12)*2.2*S, b*S); put(ctx, sp('ferry', S, [-3.4, -4.4, 3.4, 0.7], c => { F(c, [[-2.9, -0.9], [-2.2, 0.1, 0, 0.3], [2.2, 0.1, 2.9, -0.9], [2.0, -0.55], [-2.0, -0.55]], grad(c, 0, -0.9, 0, 0.3, ['#6a5a78', '#241c34']), '#0a0614', 0.045); L(c, [[-2.9, -0.9], [-3.15, -1.55]], '#6a5a78', 0.14); L(c, [[2.9, -0.9], [3.15, -1.5]], '#6a5a78', 0.14);
          F(c, [[-0.6, -0.55], [-0.42, -2.1, 0, -2.55], [0.44, -2.1, 0.62, -0.55]], '#1c1430', '#0a0614', 0.035); O(c, 0, -2.4, 0.33, 0.38, '#2a2044', '#0a0614', 0.03); O(c, 0.05, -2.34, 0.18, 0.22, '#05020a'); L(c, [[0.9, -3.9], [1.7, 0.4]], '#8a7a5a', 0.1); L(c, [[0.2, -1.75], [1.15, -2.15]], '#cfc8dc', 0.12); }), S);
        glow(ctx, S, 0.06, -2.34, 0.3, '120,255,200', 0.9); glow(ctx, S, -3.1, -1.6, 0.8, '120,255,200', 0.8); ctx.restore(); },
    arch(ctx, S){ put(ctx, sp('arch', S, [-2.3, -5.0, 2.3, 0.3], c => { const m = grad(c, -2, 0, 2, 0, ['#8a86a0', '#f0ecdf', '#c0b8c4', '#5c5674']); for (const k of [-1, 1]) Rc(c, k*1.55 - 0.34, -3.0, 0.68, 3.1, m, '#2a2440', 0.035); c.beginPath(); c.arc(0, -2.9, 1.9, PI, TAU); c.arc(0, -2.9, 1.2, TAU, PI, true); c.closePath(); c.fillStyle = m; c.fill(); c.strokeStyle = '#2a2440'; c.lineWidth = 0.04; c.stroke();
          for (let i = 0; i < 26; i++) O(c, (H(i, 7) - 0.5)*3.9, -3.2 - H(7, i)*1.4*(1 - Math.abs(H(i, 7) - 0.5)) , 0.2, 0.16, i % 2 ? '#4e7a3c' : '#72a052'); for (let i = 0; i < 9; i++) O(c, -1.75 + H(i, 9)*0.5, -2.9 + i*0.3, 0.17, 0.14, i % 2 ? '#4e7a3c' : '#72a052'); }), S); },
    persephone(ctx, S, t, x, n){ put(ctx, sp('persephone', S, [-2.0, -5.4, 2.0, 0.5], c => { const m = grad(c, -0.9, 0, 0.9, 0, ['#8a86a0', '#f8f4ea', '#cfc8d0', '#6c6684']); O(c, 0, 0.05, 1.5, 0.42, m, '#2a2440', 0.035); Rc(c, -1.0, -0.75, 2.0, 0.8, m, '#2a2440', 0.035); Rc(c, -1.15, -0.95, 2.3, 0.22, m, '#2a2440', 0.035);
          F(c, [[-0.85, -0.95], [-0.5, -2.8, -0.36, -3.55], [0.36, -3.55], [0.5, -2.8, 0.85, -0.95]], m, '#2a2440', 0.035); for (const d of [-0.34, -0.08, 0.2, 0.46]) L(c, [[d*0.6, -2.5], [d*1.45, -1.05]], '#8a86a0', 0.055);
          O(c, 0, -3.92, 0.32, 0.36, m, '#2a2440', 0.03); F(c, [[-0.55, -3.0], [-0.6, -4.2, 0, -4.5], [0.6, -4.2, 0.55, -3.0], [0.3, -3.6], [0.24, -4.0, 0, -4.14], [-0.24, -4.0, -0.3, -3.6]], '#cfc8d8', '#2a2440', 0.03); L(c, [[-0.13, -3.92], [-0.05, -3.9]], '#4a4668', 0.04); L(c, [[0.06, -3.9], [0.14, -3.92]], '#4a4668', 0.04);
          for (const k of [-1, 1]) L(c, [[k*0.36, -3.35], [k*0.66, -2.65], [k*0.26, -2.42]], '#e4dfe8', 0.16); F(c, [[-0.55, -2.55], [-0.45, -2.15, 0, -2.12], [0.45, -2.15, 0.55, -2.55]], grad(c, -0.5, 0, 0.5, 0, ['#8a5c10', '#ffe9a0', '#a87820']), '#3a2408', 0.03); O(c, 0, -2.55, 0.55, 0.13, '#4a2c08', '#3a2408', 0.025); }), S);
      for (let i = 0; i < (n || 0); i++) { const px = -0.3 + (i % 3)*0.3, py = -2.57 - Math.floor(i/3)*0.12; ctx.fillStyle = '#d81838'; ctx.beginPath(); ctx.ellipse(px*S, py*S, 0.1*S, 0.085*S, 0, 0, TAU); ctx.fill(); glow(ctx, S, px, py, 0.3, '255,50,80', 0.6 + 0.3*Math.sin(t*3 + i)); } },
  });

  // ══════════ trees, stones and odds and ends scattered over the ground you cannot walk on ══════════
  const WILD = { gate: ['cypress', 'olive', 'pine', 'bush', 'bush', 'bush', 'rock', 'olive'], forge: ['rock', 'rock', 'crystal', 'rock', 'ingots', 'chimney'], sea: ['coral', 'coral', 'shell', 'rock', 'coral'], war: ['rock', 'cypress', 'banner', 'bush', 'brokencol', 'olive'],
    storm: [], summit: [], under: ['deadtree', 'asphodel', 'crystal', 'rock', 'asphodel', 'deadtree'] };
  const TALL = { cloudpillar: 1150, spire: 850, chimney: 850, pillar: 700, cypress: 600, statue: 520, pine: 480, eagle: 380, throne: 500 };
  function wild(Lr){ if (Lr._wild) return Lr._wild; const out = [], kinds = WILD[Lr.k];
    if (Lr.rock && kinds.length) { const [x0, y0, x1, y1] = box(Lr.rock), step = 330;
      for (let j = 0, y = y0; y < y1; y += step, j++) for (let i = 0, x = x0; x < x1; x += step, i++) { const px = x + H(i, j + Lr.i)*step*0.8, py = y + H(j, i + Lr.i)*step*0.8; if (H(i + 7, j) > 0.72) continue;
          if (!olyInPoly(Lr.rock, px, py) || !olyInPoly(Lr.rock, px - 130, py) || !olyInPoly(Lr.rock, px + 130, py) || !olyInPoly(Lr.rock, px, py + 90)) continue;
          if ([[0, 0], [-210, 0], [210, 0], [0, -150], [0, 180], [0, -430], [-160, -300], [160, -300]].some(([dx, dy]) => olyOnFloor(Lr, px + dx, py + dy))) continue;   /* clear of floors, and never hiding one */
          if (Lr.water.some(P => olyInPoly(P, px, py) || olyInPoly(P, px - 110, py) || olyInPoly(P, px + 110, py))) continue;
          if (py < -2900 && Math.abs(px) < 2900) continue; if ((Lr.rails || []).some(P => P.some((a, n) => n && segD(px, py, { a: P[n - 1], b: a })[0] < 190))) continue;
          out.push([kinds[Math.floor(H(px | 0, py | 0)*kinds.length)], Math.round(px), Math.round(py)]); } }
    return (Lr._wild = out); }

  // ══════════ the great door: shut and chained while the keeper stands ══════════
  function door(ctx, w2s, z, time, Lr, open){
    const [sx, sy] = w2s(Lr.cx, Lr.cy + FRONT), w = DOOR_W*z, h = DOOR_H*z, r = w/2; ctx.save(); ctx.translate(sx, sy);
    const arch = () => { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r, -h + r); ctx.arc(0, -h + r, r, PI, 0); ctx.lineTo(r, 0); ctx.closePath(); };
    if (open) { const g = ctx.createRadialGradient(0, -h*0.4, 0, 0, -h*0.4, h*0.9); g.addColorStop(0, '#fffbe4'); g.addColorStop(0.5, '#ffd870'); g.addColorStop(1, '#7a3c10'); arch(); ctx.fillStyle = g; ctx.fill();
      for (const k of [-1, 1]) { ctx.fillStyle = '#2c6a68'; ctx.beginPath(); ctx.moveTo(k*r, 0); ctx.lineTo(k*r, -h + r); ctx.lineTo(k*r*0.68, -h + r*0.5); ctx.lineTo(k*r*0.68, 34*z); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#caa24a'; ctx.lineWidth = 9*z; ctx.stroke(); }
      ctx.globalCompositeOperation = 'lighter'; const b = ctx.createLinearGradient(0, -h*0.3, 0, 420*z); b.addColorStop(0, `rgba(255,236,170,${0.5 + 0.12*Math.sin(time*2.4)})`); b.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(-r*0.8, -h*0.3); ctx.lineTo(r*0.8, -h*0.3); ctx.lineTo(r*2, 420*z); ctx.lineTo(-r*2, 420*z); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 18; i++) { const q = (time*0.28 + i*0.618) % 1; ctx.fillStyle = `rgba(255,248,210,${1 - q})`; ctx.beginPath(); ctx.arc((H(i, 3) - 0.5)*w*1.5, -q*h*1.4, 11*z, 0, TAU); ctx.fill(); } }
    else { arch(); const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#1f4c50'); g.addColorStop(0.4, '#4a948c'); g.addColorStop(1, '#163438'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#0c2428'; ctx.lineWidth = 9*z; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(0, 0); ctx.stroke(); ctx.strokeStyle = '#caa24a'; ctx.lineWidth = 7*z; for (const k of [-1, 1]) for (const [y, hh] of [[-h*0.62, h*0.24], [-h*0.3, h*0.24]]) { ctx.strokeRect(k*r*0.52 - r*0.32, y, r*0.64, hh); ctx.beginPath(); ctx.arc(k*r*0.52, y + hh/2, r*0.13, 0, TAU); ctx.stroke(); }
      for (const [a, b] of [[[-r, -h*0.72], [r, -h*0.08]], [[r, -h*0.72], [-r, -h*0.08]]]) for (let i = 0; i <= 13; i++) { const t = i/13; ctx.strokeStyle = i % 2 ? '#8a6a20' : '#ffd860'; ctx.lineWidth = 12*z; ctx.beginPath(); ctx.ellipse(a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, 30*z, 19*z, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); ctx.stroke(); }
      glow(ctx, 100*z, 0, -DOOR_H*0.004, 2.4, '255,200,90', 0.55 + 0.25*Math.sin(time*2)); ctx.fillStyle = '#c8942c'; ctx.beginPath(); ctx.arc(0, -h*0.4, 66*z, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a1804'; ctx.beginPath(); ctx.arc(0, -h*0.42, 18*z, 0, TAU); ctx.fill(); ctx.fillRect(-8*z, -h*0.42, 16*z, 34*z); }
    ctx.restore();
  }
  function seed(ctx, S, time){ const p = Math.max(0, Math.sin(time*2.2)); glow(ctx, S, 0, -0.22, 0.7 + p*0.3, '255,40,80', 0.35 + p*0.4); ctx.fillStyle = '#c01030'; ctx.beginPath(); ctx.ellipse(0, -0.18*S, 0.12*S, 0.17*S, 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff90a0'; ctx.beginPath(); ctx.arc(-0.03*S, -0.23*S, 0.035*S, 0, TAU); ctx.fill(); }

  /* everything that stands up, put in the list so it sorts with you and the keeper. sec = { held: seeds you carry, got: {layer: 1} } */
  function items(list, ctx, w2s, cam, time, me, Lr, vis, open, sec){
    const z = cam.z, S = 100*z;
    const add = (t, px, py, extra) => { const x = Lr.cx + px, y = Lr.cy + py, tall = TALL[t] || 320; if (!vis(x, y, tall)) return;
      list.push({ y, f: () => { const [sx, sy] = w2s(x, y); ctx.save(); ctx.translate(sx, sy); const d = (y - me.y)*R.SQ; if (d > 20 && d < tall*0.72 && Math.abs(me.x - x) < 150 && t !== 'asphodel' && t !== 'jet') ctx.globalAlpha = 0.4; PROP[t](ctx, S, time, Math.abs(Math.round(px + py*3)), extra === undefined ? Lr.k : extra); ctx.restore(); } }); };
    for (const [t, x, y] of wild(Lr)) add(t, x, y);
    for (const [t, x, y] of Lr.deco) add(t, x, y);
    if (Lr.i === 0) add('persephone', OLY_STATUE[0], OLY_STATUE[1], sec.held);
    if (!Lr.noDoor && vis(Lr.cx, Lr.cy + FRONT, 1500)) list.push({ y: -1e9, f: () => door(ctx, w2s, z, time, Lr, open) });
    if (Lr.i > 0 && vis(Lr.cx, Lr.cy + OLY_DOWN[1], 1200)) { if (Lr.k === 'under') list.push({ y: Lr.cy + OLY_DOWN[1] - 100, f: () => R.oly.lightShaft(ctx, w2s, z, time, Lr) }); else list.push({ y: -1e9, f: () => R.oly.steps(ctx, w2s, z, Lr, OLY_DOWN[1] - 60, 1, -1, TH[Lr.k]) }); }
    /* the carts that still run */
    (Lr.rails || []).forEach((P, n) => { const lens = []; let total = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); lens.push(l); total += l; }
      for (let k = 0; k < 2; k++) { let d = ((time*230 + k*total*0.55 + n*900) % total + total) % total, i = 0; while (d > lens[i]) d -= lens[i++]; const t = d/lens[i], x = P[i][0] + (P[i + 1][0] - P[i][0])*t, y = P[i][1] + (P[i + 1][1] - P[i][1])*t; add('cart', x, y); } });
    const sd = Lr.seed; if (sd && !sec.got[Lr.i]) { const x = Lr.cx + sd[0], y = Lr.cy + sd[1]; if (Math.hypot(me.x - x, me.y - y) < 750 && vis(x, y, 200)) list.push({ y: y + 1, f: () => { const [sx, sy] = w2s(x, y); ctx.save(); ctx.translate(sx, sy); seed(ctx, S, time); ctx.restore(); } }); }
  }
  Object.assign(R.oly, { ground, items, paint });
})();
