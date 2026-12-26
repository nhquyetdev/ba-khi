// v2.15.0 · Holy City redraw, part 1: drawing kit, textures, ground plan, island cliffs, terraces, bridges, flat pieces.
// Style rules (keep for every zone): light from top-left · shadows fall down-right · walls light, ground mid-tone, roofs saturated (always 3 clear values) ·
// buildings show volume (roof faces, eave shadow, plinth) · thin dark outline · ground is planned (districts), never one flat fill.
(() => { const TAU = Math.PI*2;
  const A = R.art = {};
  A.rng = seed => { let s = (Math.abs(seed|0)*9301 + 49297) % 2147483646 + 1; return () => (s = (s*16807) % 2147483647)/2147483647; };
  A.P = { wall: ['#fff8e6', '#eee0c2', '#b7a08a'], stone: ['#e6dccb', '#c3b29c', '#86766e'], gold: ['#ffeaa6', '#e2b04a', '#97681f'],
    roof: [['#77a4ea', '#3f66b0', '#243a72'], ['#ec8a5c', '#bb4e32', '#7c2b1f'], ['#52b8a8', '#267d74', '#134c48']], red: ['#d8575a', '#a62a38', '#681522'], line: 'rgba(52,34,30,0.85)' };
  A.grad = (g, x0, x1, c) => { const l = g.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, c[0]); l.addColorStop(0.45, c[1]); l.addColorStop(1, c[2]); return l; };
  A.poly = (g, pts, fill) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } };
  // ── tileable textures, drawn once; 256px ──
  const tiles = {};
  function tile(kind){ if (tiles[kind]) return tiles[kind]; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = A.rng(kind.length*131 + kind.charCodeAt(0));
    const stones = (rows, grout, base, vary, minW, maxW) => { g.fillStyle = grout; g.fillRect(0, 0, N, N); const h = N/rows;
      for (let y = 0; y < rows; y++) { let x = -r()*h; const row = []; while (x < N - h*0.3) { const w = h*(minW + r()*(maxW - minW)); row.push([x, w]); x += w; }
        for (const [rx, w] of row) { const d = (r() - 0.5)*vary; for (const ox of [-N, 0, N]) { g.fillStyle = `rgb(${base[0] + d|0},${base[1] + d|0},${base[2] + d*0.9|0})`; g.beginPath(); g.roundRect(rx + ox + 1.5, y*h + 1.5, w - 3, h - 3, 4); g.fill();
          g.fillStyle = 'rgba(255,250,235,0.20)'; g.fillRect(rx + ox + 3, y*h + 2, w - 6, 2); g.fillStyle = 'rgba(60,40,30,0.14)'; g.fillRect(rx + ox + 3, y*h + h - 4, w - 6, 2); } } } };
    if (kind === 'flag') stones(5, '#8f7d68', [178, 163, 139], 22, 0.9, 1.7);
    else if (kind === 'road') stones(8, '#a8957a', [226, 213, 186], 18, 0.8, 1.4);
    else if (kind === 'cobble') stones(10, '#7d6a58', [170, 150, 126], 40, 0.7, 1.2);
    else if (kind === 'marble') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const lt = (x + y) % 2; g.fillStyle = lt ? '#e4dccb' : '#a9b2c6'; g.fillRect(x*64, y*64, 64, 64); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x*64 + 2, y*64 + 2, 60, 2); g.strokeStyle = 'rgba(120,120,150,0.25)'; g.beginPath(); g.moveTo(x*64 + r()*64, y*64); g.lineTo(x*64 + r()*64, y*64 + 64); g.stroke(); } }
    else if (kind === 'grass') { g.fillStyle = '#5c9147'; g.fillRect(0, 0, N, N); for (let k = 0; k < 40; k++) { g.fillStyle = r() < 0.5 ? 'rgba(130,184,80,0.22)' : 'rgba(30,82,40,0.18)'; const x = r()*N, y = r()*N, w = 14 + r()*30; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.beginPath(); g.arc(x + ox, y + oy, w, 0, TAU); g.fill(); } }
      g.lineWidth = 1.6; for (let k = 0; k < 700; k++) { const x = r()*N, y = r()*N, l = 3 + r()*6; g.strokeStyle = r() < 0.5 ? 'rgba(32,80,28,0.6)' : 'rgba(168,218,104,0.6)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5)*4, y - l); g.stroke(); }
      for (let k = 0; k < 10; k++) { g.fillStyle = ['#fff2a0', '#ffffff', '#ffb4cc'][k % 3]; g.beginPath(); g.arc(8 + r()*240, 8 + r()*240, 2.4, 0, TAU); g.fill(); } }
    else if (kind === 'sand') { g.fillStyle = '#cfae74'; g.fillRect(0, 0, N, N); for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? 'rgba(120,86,40,0.28)' : 'rgba(255,236,190,0.35)'; g.fillRect(r()*N, r()*N, 1 + r()*3, 1 + r()*2); } }
    return (tiles[kind] = c); }
  const pats = new WeakMap();
  // pattern in WORLD units (use inside a ctx already scaled to world units); size = world units per tile
  A.pat = (g, kind, size) => { let m = pats.get(g); if (!m) pats.set(g, m = {}); const key = kind + size; if (!m[key]) { m[key] = g.createPattern(tile(kind), 'repeat'); m[key].setTransform(new DOMMatrix([size/256, 0, 0, size/256, 0, 0])); } return m[key]; };
  // run fn in world units around a screen point (ground plane: y squashed)
  A.world = (ctx, sx, sy, z, fn) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z*R.SQ); fn(ctx); ctx.restore(); };
  const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
  const seen = (g, x, y, rx, ry) => { const m = g.getTransform(), X = m.a*x + m.e, Y = m.d*y + m.f, w = Math.abs(m.a*rx), h = Math.abs(m.d*ry); return X + w > 0 && X - w < g.canvas.width && Y + h > 0 && Y - h < g.canvas.height; };

  // ── ground pieces (world units) ──
  function lawn(g, x, y, rx, ry, seed){ if (!seen(g, x, y, rx + 60, ry + 60)) return; const rnd = A.rng(seed);
    g.beginPath(); g.roundRect(x - rx - 26, y - ry - 26, (rx + 26)*2, (ry + 26)*2, Math.min(rx, ry)*0.55 + 26); g.fillStyle = '#e8dcc0'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#7d6a55'; g.stroke();
    g.beginPath(); g.roundRect(x - rx, y - ry, rx*2, ry*2, Math.min(rx, ry)*0.55); g.fillStyle = A.pat(g, 'grass', 340); g.fill();
    g.save(); g.clip(); g.lineWidth = 34; g.strokeStyle = 'rgba(20,50,25,0.28)'; g.stroke(); g.restore(); g.lineWidth = 6; g.strokeStyle = '#3d6a30'; g.stroke();
    // two flower beds
    for (let b = 0; b < 2; b++) { const fx = x + (rnd() - 0.5)*rx*1.1, fy = y + (rnd() - 0.5)*ry*1.1, col = ['#ff86a6', '#ffe36a', '#ffffff', '#b98cff', '#ff9a4a'][(seed + b*2) % 5];
      ell(g, fx, fy, 85, 62); g.fillStyle = '#6b4a2e'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#d8c8a4'; g.stroke();
      for (let k = 0; k < 16; k++) { const a = k*2.4, rr = Math.sqrt((k + 0.5)/16)*66; ell(g, fx + Math.cos(a)*rr, fy + Math.sin(a)*rr*0.7, 11, 11); g.fillStyle = k % 4 ? col : '#4f8a3a'; g.fill(); } } }
  function lane(g, pts, w){ g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.strokeStyle = '#776450'; g.lineWidth = w + 30; g.stroke(); g.strokeStyle = '#efe2c4'; g.lineWidth = w + 14; g.stroke(); g.strokeStyle = A.pat(g, 'road', 330); g.lineWidth = w; g.stroke(); }
  /* v2.17.1 one smooth road across the gate isle, as wide as the stone bridge and carrying its red runner through the arch */
  function gateRoad(g, r, gaps){ const [W, E] = gaps.map(x => x[0]).sort((p, q) => Math.cos(p) - Math.cos(q)), at = (t, d) => [Math.cos(t)*d, Math.sin(t)*d], rc = r - 110;
    const P0 = at(W, rc), P1 = at(W, rc - 300), P2 = at(E, rc - 300), P3 = at(E, rc), pts = [at(W, r - 30)];
    for (let i = 0; i <= 24; i++) { const t = i/24, s = 1 - t; pts.push([0, 1].map(k => s*s*s*P0[k] + 3*s*s*t*P1[k] + 3*s*t*t*P2[k] + t*t*t*P3[k])); }
    pts.push(at(E, r));
    const normal = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1])/l, (b[0] - a[0])/l]; };
    const wide = i => Math.min(200, 128 + Math.max(0, i - 1)*9);   // narrower where it meets the rope bridge
    const ribbon = (k, extra, style) => { const left = [], right = []; pts.forEach((p, i) => { const [nx, ny] = normal(i), h = (wide(i)*k + extra)/2; left.push([p[0] + nx*h, p[1] + ny*h]); right.unshift([p[0] - nx*h, p[1] - ny*h]); });
      g.beginPath(); left.concat(right).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = style; g.fill(); };
    ribbon(1, 36, '#8a745c'); ribbon(1, 24, '#f2e6c8'); ribbon(1, 0, A.pat(g, 'road', 330)); ribbon(1, 0, 'rgba(255,244,214,0.28)'); ribbon(0.4, 0, '#d9a640'); ribbon(0.3, 0, '#8e2432');
    for (const i of [5, 11, 17, 23]) { const [x, y] = pts[i], [nx, ny] = normal(i); A.poly(g, [[x - ny*24, y + nx*24], [x + nx*22, y + ny*22], [x + ny*24, y - nx*24], [x - nx*22, y - ny*22]], '#d9a640'); } }
  function court(g, x, y, rx, ry, kind, round, ring){ if (!seen(g, x, y, rx + 80, ry + 80)) return;
    const path = k => { g.beginPath(); if (round) g.ellipse(x, y, rx + k, ry + k, 0, 0, TAU); else g.roundRect(x - rx - k, y - ry - k, (rx + k)*2, (ry + k)*2, 90 + k); };
    path(34); g.fillStyle = '#7f6c58'; g.fill(); path(20); g.fillStyle = ring || '#ecdfc0'; g.fill(); path(0); g.fillStyle = A.pat(g, kind, kind === 'marble' ? 520 : 340); g.fill();
    g.save(); g.clip(); path(0); g.lineWidth = 60; g.strokeStyle = 'rgba(70,45,30,0.20)'; g.stroke(); g.restore(); }
  A.kit = { lawn, lane, court, ell, seen };   // v2.20 shared with the Threshold (render33)
  // the plan of the main island (zone-local units)
  const PLAN = () => { const z = HVN.zones[2]; return z.plan; };
  function groundPlan(g){ const P = PLAN(); if (!P) return;
    for (const c of P.courts) court(g, ...c);
    for (const l of P.lanes) lane(g, l.slice(1), l[0]);
    P.lawns.forEach((l, i) => lawn(g, l[0], l[1], l[2], l[3], i + 3));
    // barracks yard: fence posts and training circles
    if (seen(g, 3600, 150, 900, 700)) { g.strokeStyle = 'rgba(130,90,45,0.55)'; g.lineWidth = 12; for (const [x, y, rr] of [[3500, 200, 420], [3500, 200, 250]]) { ell(g, x, y, rr, rr*0.8); g.stroke(); }
      for (let k = 0; k < 34; k++) { const a = k/34*TAU; if (k > 14 && k < 20) continue; const x = 3600 + Math.cos(a)*880, y = 150 + Math.sin(a)*690; ell(g, x + 14, y + 12, 26, 14); g.fillStyle = 'rgba(50,30,20,0.35)'; g.fill(); ell(g, x, y, 22, 22); g.fillStyle = '#8a5c32'; g.fill(); ell(g, x - 5, y - 6, 12, 12); g.fillStyle = '#c08a52'; g.fill(); } } }

  // ── islands ──
  const isle0 = R.hvnIsle2;
  const angGap = (a, g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g)));
  R.hvnIsle2 = (ctx, sx, sy, r, z, time, seed, th) => { if (th !== 'city' && th !== 'hub') return isle0(ctx, sx, sy, r, z, time, seed, th);
    const gaps = R.hvnEnt || [], rx = r*z, ry = r*z*R.SQ, dep = Math.min(r*0.55, 900)*z, rnd = A.rng(seed + 5), n = Math.max(12, Math.min(64, Math.round(r/90)));
    const hidden = A.covers(ctx, sx, sy, rx, ry);   // v2.22: standing in the middle of an island, its rim is off screen
    // cliff: faceted rock hanging under the lower rim, two layers
    if (!hidden) for (const [layer, depthK, cols] of [[0, 1, ['#8d7162', '#735a52', '#5d4846']], [1, 0.55, ['#b09078', '#93755f', '#755c50']]]) {
      const top = [], bot = []; for (let k = 0; k <= n; k++) { const a = Math.PI - k/n*Math.PI, x = sx + Math.cos(a)*rx*(layer ? 0.995 : 0.98), y = sy + Math.sin(a)*ry; top.push([x, y]); const taper = 0.25 + Math.pow(Math.sin(k/n*Math.PI), 0.7)*0.75; bot.push([x + (rnd() - 0.5)*rx/n, y + dep*depthK*taper*(k % 2 ? 0.55 + rnd()*0.3 : 0.85 + rnd()*0.45)]); }
      for (let k = 0; k < n; k++) { const lit = k < n*0.33 ? 0 : k < n*0.68 ? 1 : 2, m = [(bot[k][0] + bot[k + 1][0])/2, (bot[k][1] + bot[k + 1][1])/2 + dep*depthK*0.14*rnd()];
        A.poly(ctx, [top[k], top[k + 1], bot[k + 1], m, bot[k]], cols[(lit + (k % 2)) % 3 === 0 && lit === 0 ? 0 : lit]); A.poly(ctx, [top[k], [(top[k][0] + m[0])/2, (top[k][1] + m[1])/2], bot[k]], 'rgba(255,226,190,0.13)'); A.poly(ctx, [top[k + 1], bot[k + 1], m], 'rgba(30,18,32,0.18)'); } }
    const lip = (off, col) => { ctx.fillStyle = col; ell(ctx, sx, sy + off*z, rx, ry); ctx.moveTo(sx + rx - 3, sy); ctx.ellipse(sx, sy, Math.max(1, rx - 3), Math.max(1, ry - 3), 0, 0, TAU); ctx.fill('evenodd'); };   // v2.22: only the sliver that shows
    if (!hidden) { lip(120, '#6b5548'); lip(92, '#a8937a'); lip(34, '#efe2c6'); }                  // masonry rim of the island
    ctx.strokeStyle = 'rgba(70,48,36,0.45)'; ctx.lineWidth = 3*z; if (!hidden) for (let k = 1; k < n*2; k++) { const a = k/(n*2)*Math.PI, x = sx + Math.cos(a)*rx, y = sy + Math.sin(a)*ry; ctx.beginPath(); ctx.moveTo(x, y + 34*z); ctx.lineTo(x, y + 116*z); ctx.stroke(); }
    ctx.save(); ell(ctx, sx, sy, rx, ry); ctx.clip();
    const key = [th, R.hvnTag, seed, r, gaps.map(x => x[0].toFixed(2)).join()].join('|');
    // the warm light across the island, part of the painted ground
    const light = g => { g.save(); g.scale(1, 1/R.SQ); const R2 = r*R.SQ, lg = g.createRadialGradient(-r*0.4, -R2*0.5, 0, 0, 0, r*1.15); lg.addColorStop(0, 'rgba(255,238,190,0.16)'); lg.addColorStop(0.6, 'rgba(255,230,180,0)'); lg.addColorStop(1, 'rgba(60,40,90,0.14)'); g.fillStyle = lg; g.fillRect(-r, -R2, r*2, R2*2); g.restore(); };
    A.tiles(ctx, key, sx, sy, z, r + 8, g => { if (th === 'hub') { R.hvnHubGround(g, r, seed, gaps, R.hvnTag); return light(g); } g.fillStyle = A.pat(g, 'flag', 460); g.fillRect(-r, -r, r*2, r*2);
      if (r === 5100) groundPlan(g);
      else if (R.hvnTag === 'harbour') { lawn(g, -r*0.42, -r*0.1, r*0.28, r*0.34, seed + 2); lawn(g, r*0.42, -r*0.1, r*0.28, r*0.34, seed + 7); lane(g, [0, -r, 0, r], 260); }
      else { const gate = R.hvnTag === 'gate', paths = () => { if (gate && gaps.length > 1) return gateRoad(g, r, gaps); for (const [a] of gaps) lane(g, [Math.cos(a)*r, Math.sin(a)*r, 0, 0], gate ? 260 : 180); };   // v2.17.0 roads run from each bridge to the middle
        if (r > 600) for (let k = 0; k < 4; k++) { const a = TAU*(k/4 + 0.125); if (gate ? k % 2 : !gaps.some(([g0]) => angGap(a, g0) < 0.6)) lawn(g, Math.cos(a)*r*0.64, Math.sin(a)*r*0.64, r*(gate ? 0.17 : 0.2), r*(gate ? 0.13 : 0.18), seed + k); }
        paths(); if (!gate && gaps.length) court(g, 0, 0, r*0.3, r*0.3, 'marble', true, '#e2b04a'); }
      g.lineWidth = 120; g.strokeStyle = 'rgba(80,55,40,0.22)'; ell(g, 0, 0, r, r); g.stroke(); light(g); });
    ctx.restore();
    if (hidden || (th === 'hub' && /forest|glade|village|islet/.test(R.hvnTag))) return;   // natural edges
    // gold kerb and balustrade
    ctx.strokeStyle = '#c99a3c'; ctx.lineWidth = 7*z; ell(ctx, sx, sy, rx, ry); ctx.stroke();
    const np = Math.min(150, Math.floor(r*TAU/170)), pts = []; for (let k = 0; k < np; k++) { const a = k/np*TAU; pts.push([sx + Math.cos(a)*rx*0.985, sy + Math.sin(a)*ry*0.985, a]); }
    const open = a => gaps.some(([g0, h]) => angGap(a, g0) < h);
    ctx.strokeStyle = '#d9caa8'; ctx.lineWidth = 9*z; for (let k = 0; k < np; k++) { const p = pts[k], q = pts[(k + 1) % np]; if (Math.abs(Math.cos(p[2])) > 0.985 || open(p[2]) || open(q[2])) continue; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 42*z); ctx.lineTo(q[0], q[1] - 42*z); ctx.stroke(); }
    for (let k = 0; k < np; k++) { const [x, y, a] = pts[k]; if (open(a) || x < -40 || x > ctx.canvas.width + 40 || y < -40 || y > ctx.canvas.height + 80) continue; const big = k % 6 === 0, w = (big ? 30 : 14)*z, h = (big ? 70 : 42)*z;
      ctx.fillStyle = '#7a6552'; ctx.fillRect(x - w/2 - 2*z, y - h - 2*z, w + 4*z, h + 4*z); ctx.fillStyle = '#f2e8cf'; ctx.fillRect(x - w/2, y - h, w*0.65, h); ctx.fillStyle = '#c3b190'; ctx.fillRect(x + w*0.15, y - h, w*0.35, h); if (big) { ctx.fillStyle = '#e2b04a'; ell(ctx, x, y - h - 8*z, 13*z, 13*z); ctx.fill(); } } };

  // ── raised terraces: arcaded wall, lighter marble top ──
  R.hvnTerrace = (ctx, sx, sy, r, z, wallH, time, seed, th, open) => { const rx = r*z, ry = r*z*R.SQ, h = wallH*z, top = sy - h;
    ctx.fillStyle = 'rgba(40,26,60,0.28)'; ell(ctx, sx + 40*z, sy + 55*z, rx, ry); ctx.moveTo(sx + rx - 3, sy); ctx.ellipse(sx, sy, Math.max(1, rx - 3), Math.max(1, ry - 3), 0, 0, TAU); ctx.fill('evenodd');   // only the part that shows
    ctx.beginPath(); ctx.moveTo(sx - rx, top); ctx.ellipse(sx, top, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(sx + rx, sy); ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = A.grad(ctx, sx - rx, sx + rx, ['#e3d2b0', '#c5ad8c', '#8a7370']); ctx.fill();
    const na = Math.floor(r*Math.PI/260); for (let k = 1; k < na; k++) { const a = k/na*Math.PI, x = sx + Math.cos(a)*rx, y = sy + Math.sin(a)*ry; if (x < -80 || x > ctx.canvas.width + 80 || y < -40 || y > ctx.canvas.height + h) continue; const w = 92*z*Math.max(0.2, Math.sin(a));
      ctx.fillStyle = '#4c3d52'; ctx.beginPath(); ctx.moveTo(x - w/2, y - 8*z); ctx.lineTo(x - w/2, y - h*0.55); ctx.arc(x, y - h*0.55, w/2, Math.PI, 0); ctx.lineTo(x + w/2, y - 8*z); ctx.fill(); ctx.strokeStyle = '#f3e6c6'; ctx.lineWidth = 7*z; ctx.stroke();
      const px = sx + Math.cos(a + Math.PI/na/2)*rx, py = sy + Math.sin(a + Math.PI/na/2)*ry; ctx.fillStyle = '#eadcbc'; ctx.fillRect(px - 13*z, py - h, 26*z, h); ctx.fillStyle = 'rgba(70,45,60,0.35)'; ctx.fillRect(px + 4*z, py - h, 9*z, h); }
    ctx.save(); ell(ctx, sx, top, rx, ry); ctx.clip();
    A.tiles(ctx, ['terr', th, seed, r].join('|'), sx, top, z, r + 8, g => { g.fillStyle = A.pat(g, 'flag', 420); g.fillRect(-r, -r, r*2, r*2); g.fillStyle = 'rgba(255,240,205,0.28)'; g.fillRect(-r, -r, r*2, r*2);
      court(g, 0, 0, r*0.34, r*0.34, 'marble', true, '#e2b04a');
      if (th === 'hub') R.hvnHubTerraceTop(g, r); else if (r > 2500) { for (const k of [-1, 1]) { lawn(g, k*2180, -150, 460, 560, 11 + k); lawn(g, k*1150, 1100, 420, 330, 17 + k); lane(g, [k*300, 450, k*2700, 450], 170); } lane(g, [0, -r, 0, r], 420); }
      else { for (const k of [-1, 1]) lawn(g, k*1150, 250, 300, 480, 23 + k); lane(g, [0, -r, 0, r], 420); }
      g.lineWidth = 110; g.strokeStyle = 'rgba(90,60,40,0.2)'; ell(g, 0, 0, r, r); g.stroke(); });
    ctx.restore();
    ctx.strokeStyle = '#8a6e4e'; ctx.lineWidth = 16*z; ell(ctx, sx, top, rx, ry); ctx.stroke(); ctx.strokeStyle = '#f6ead0'; ctx.lineWidth = 9*z; ell(ctx, sx, top, rx, ry); ctx.stroke(); ctx.strokeStyle = '#d9a640'; ctx.lineWidth = 3*z; ell(ctx, sx, top, rx*0.985, ry*0.985); ctx.stroke();
    // v2.22.1 the edge is solid, so it has a railing, with a gap at each way up
    if (!open) return; const np = Math.floor(r*TAU/200), pts = []; for (let k = 0; k < np; k++) { const a = k/np*TAU; pts.push([sx + Math.cos(a)*rx*0.99, top + Math.sin(a)*ry*0.99, open(a)]); }
    ctx.strokeStyle = '#e9dcbc'; ctx.lineWidth = 9*z; ctx.beginPath(); for (let k = 0; k < np; k++) { const p = pts[k], q = pts[(k + 1) % np]; if (p[2] || q[2]) continue; ctx.moveTo(p[0], p[1] - 42*z); ctx.lineTo(q[0], q[1] - 42*z); } ctx.stroke();
    for (let k = 0; k < np; k++) { const [x, y, gap] = pts[k]; if (gap || x < -40 || x > ctx.canvas.width + 40 || y < -40 || y > ctx.canvas.height + 80) continue; const big = k % 6 === 0, w = (big ? 30 : 14)*z, h = (big ? 70 : 42)*z;
      ctx.fillStyle = '#7a6552'; ctx.fillRect(x - w/2 - 2*z, y - h - 2*z, w + 4*z, h + 4*z); ctx.fillStyle = '#f2e8cf'; ctx.fillRect(x - w/2, y - h, w*0.65, h); ctx.fillStyle = '#c3b190'; ctx.fillRect(x + w*0.15, y - h, w*0.35, h); if (big) { ctx.fillStyle = '#e2b04a'; ell(ctx, x, y - h - 8*z, 13*z, 13*z); ctx.fill(); } } };

  // ── the grand avenue ──
  R.hvnAvenue = (ctx, w2s, z, a, b, w, time) => { const [ox, oy] = w2s(0, 0), [ax, ay] = a, [bx, by] = b;
    A.world(ctx, ox, oy, z, g => { const W = w*1.25, y0 = Math.min(ay, by), h = Math.abs(by - ay), x = ax - W/2;
      g.fillStyle = '#6f5c4a'; g.fillRect(x - 26, y0, W + 52, h); g.fillStyle = '#f4e9cc'; g.fillRect(x - 14, y0, W + 28, h); g.fillStyle = A.pat(g, 'road', 330); g.fillRect(x, y0, W, h);
      g.fillStyle = '#d9a640'; g.fillRect(ax - 80, y0, 160, h); g.fillStyle = '#8e2432'; g.fillRect(ax - 66, y0, 132, h); g.fillStyle = 'rgba(255,215,120,0.30)'; g.fillRect(ax - 44, y0, 8, h); g.fillRect(ax + 36, y0, 8, h);
      const m = g.getTransform(), v0 = (-m.f)/m.d, v1 = (g.canvas.height - m.f)/m.d; for (let y = Math.max(y0, Math.floor(v0/300)*300); y < Math.min(y0 + h, v1 + 300); y += 300) { A.poly(g, [[ax, y - 34], [ax + 30, y], [ax, y + 34], [ax - 30, y]], '#d9a640'); for (const k of [-1, 1]) { g.fillStyle = 'rgba(90,70,120,0.28)'; g.fillRect(ax + k*(W/2 - 60) - 22, y - 22, 44, 44); } } }); };

  // ── flat pieces ──
  const flat0 = R.hvnFlat;
  R.hvnFlat = (ctx, t, sx, sy, z, time, ex) => {
    if (t === 'plaza') return A.world(ctx, sx, sy, z, g => { court(g, 0, 0, 820, 820, 'road', true, '#e2b04a'); ell(g, 0, 0, 640, 640); g.fillStyle = A.pat(g, 'marble', 520); g.fill(); g.lineWidth = 20; g.strokeStyle = '#d9a640'; g.stroke();
      for (let k = 0; k < 16; k++) { const a = k/16*TAU, b = a + TAU/32; A.poly(g, [[Math.cos(a)*330, Math.sin(a)*330], [Math.cos(b)*(k % 2 ? 520 : 620), Math.sin(b)*(k % 2 ? 520 : 620)], [Math.cos(a + TAU/16)*330, Math.sin(a + TAU/16)*330]], k % 2 ? '#3f66b0' : '#d9a640'); }
      ell(g, 0, 0, 340, 340); g.fillStyle = '#efe4c8'; g.fill(); g.stroke(); });
    if (t === 'ring') return A.world(ctx, sx, sy, z, g => { g.lineWidth = 26; g.strokeStyle = '#8a6a44'; ell(g, 0, 0, 430, 430); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#f0e2b8'; ell(g, 0, 0, 380, 380); g.stroke(); });
    if (t === 'garden') return A.world(ctx, sx, sy, z, g => lawn(g, 0, 0, 290, 290, 5));
    if (t === 'yard') { const st = ex && ex[0] || 0, hw = [230, 300, 300, 180][st] + 70; return A.world(ctx, sx, sy, z, g => { g.beginPath(); g.roundRect(-hw, -140, hw*2, 430, 70); g.fillStyle = A.pat(g, 'grass', 300); g.fill(); g.lineWidth = 16; g.strokeStyle = '#e6d9b6'; g.stroke();
      g.fillStyle = A.pat(g, 'road', 220); g.fillRect(-50 + (st === 2 ? -52 : 0), 0, 100, 290);
      for (const k of [-1, 1]) { g.fillStyle = '#6b4a2e'; g.fillRect(k*hw*0.58 - 70, 90, 140, 70); for (let f = 0; f < 10; f++) { ell(g, k*hw*0.58 - 54 + (f % 5)*27, 108 + (f/5 | 0)*32, 13, 16); g.fillStyle = ['#ff86a6', '#ffe36a', '#ffffff', '#b98cff'][(st + k + 5) % 4]; g.fill(); } }
      for (let x = -hw + 30; x <= hw - 30; x += 52) if (Math.abs(x - (st === 2 ? -52 : 0)) > 80) { ell(g, x + 8, 290, 32, 30); g.fillStyle = 'rgba(30,40,30,0.35)'; g.fill(); ell(g, x, 275, 32, 38); g.fillStyle = '#356a2c'; g.fill(); ell(g, x - 8, 264, 18, 22); g.fillStyle = '#66a849'; g.fill(); } }); }
    if (t === 'gstair') { for (let k = 0; k < 9; k++) { const w = (760 - k*24)*z, y = sy - k*24*z; ctx.fillStyle = '#9a8670'; ctx.fillRect(sx - w/2, y - 24*z, w, 24*z); ctx.fillStyle = '#f3e7ca'; ctx.fillRect(sx - w/2, y - 24*z, w, 15*z); ctx.fillStyle = '#8e2432'; ctx.fillRect(sx - 82*z, y - 24*z, 164*z, 24*z); ctx.fillStyle = 'rgba(255,215,140,0.4)'; ctx.fillRect(sx - 82*z, y - 24*z, 164*z, 5*z); }
      for (const k of [-1, 1]) { const x = sx + k*405*z; A.poly(ctx, [[x - 34*z, sy], [x + 34*z, sy], [x + 24*z - k*105*z, sy - 232*z], [x - 24*z - k*105*z, sy - 232*z]], '#e6d5b2'); ctx.strokeStyle = '#7a6552'; ctx.lineWidth = 4*z; ctx.stroke(); ctx.fillStyle = '#e2b04a'; ell(ctx, x, sy - 12*z, 34*z, 34*z); ctx.fill(); ctx.stroke(); } return; }
    if (t === 'bigfountain') { const P = A.P; const disc = (r0, h, y, water) => { const rx = r0*z, ry = r0*z*R.SQ; ctx.fillStyle = A.grad(ctx, sx - rx, sx + rx, P.stone); ctx.beginPath(); ctx.ellipse(sx, y, rx, ry, 0, 0, Math.PI); ctx.ellipse(sx, y - h*z, rx, ry, 0, Math.PI, 0, true); ctx.fill(); ctx.fillStyle = '#f6ecd4'; ell(ctx, sx, y - h*z, rx, ry); ctx.fill(); ctx.strokeStyle = '#7a6552'; ctx.lineWidth = 4*z; ctx.stroke();
        if (water) { ctx.fillStyle = '#3f93cf'; ell(ctx, sx, y - h*z, rx*0.84, ry*0.84); ctx.fill(); ctx.strokeStyle = 'rgba(225,248,255,0.8)'; ctx.lineWidth = 3*z; for (let i = 0; i < 3; i++) { const k = (time*0.45 + i/3) % 1; ctx.globalAlpha = 1 - k; ell(ctx, sx, y - h*z, rx*0.84*(0.25 + k*0.75), ry*0.84*(0.25 + k*0.75)); ctx.stroke(); } ctx.globalAlpha = 1; } };
      ctx.fillStyle = 'rgba(40,26,60,0.3)'; ell(ctx, sx + 30*z, sy + 30*z, 300*z, 300*z*R.SQ); ctx.fill();
      disc(290, 55, sy, true); disc(80, 110, sy - 30*z, false); disc(150, 24, sy - 140*z, true); disc(40, 90, sy - 165*z, false); disc(70, 16, sy - 255*z, true);
      ctx.strokeStyle = 'rgba(190,235,255,0.85)'; ctx.lineWidth = 6*z; ctx.lineCap = 'round'; for (let k = -3; k <= 3; k++) { if (!k) continue; const w2 = Math.sin(time*5 + k)*5*z; ctx.beginPath(); ctx.moveTo(sx + k*8*z, sy - 290*z); ctx.quadraticCurveTo(sx + k*46*z, sy - 370*z + Math.abs(k)*16*z + w2, sx + k*66*z, sy - 165*z); ctx.stroke(); }
      return; }
    return flat0(ctx, t, sx, sy, z, time, ex); };
})();
