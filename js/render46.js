// v2.30.0 — Yggdrasil redrawn as a colossus, its own attacks, and how giants are framed in a fight.
// Same kit as the other giants (render25/render32). Units inside the drawer: 1 = S, the foot of the trunk at (0,0), up is −y.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI, X = R.extra, K = R.bossKit, { part, put, glow, motes, F, O, L, grad } = K;
  const Q = R.foeKit, { seg, eIn, eOut, lerp, rnd, fade, lit, poly, glowDot, impact, cracks, pillar, rgb } = Q;
  const rand = seed => () => (seed = (seed*16807) % 2147483647)/2147483647;

  // the giants. pl = size of your side in a fight · body = colossal: too big to fit, only the body is shown
  // (face = height of its face over its foot, sink = how much goes under the floor, hw = half width, in art units)
  // mk = size on the map · map = how the camera draws back there (near = from how far, z = zoom, pan = looking up, reach = fight button)
  R.bossFrame = {
    h_yggdrasil: { pl: 0.5,  body: 1, mk: 1.65, map: { near: 2300, z: 0.26, pan: 750, reach: 600 } },
    h_zeus:      { pl: 0.5,  body: 1, mk: 1.9,  face: 2.3,  sink: 0.45, hw: 1.6,  map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_poseidon:  { pl: 0.5,  body: 1, mk: 1.85, face: 2.25, sink: 0.45, hw: 1.95, map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_ophanim:   { pl: 0.5,  body: 1, mk: 2.1,  face: 1.75, sink: 0.2,  hw: 2.2,  map: { near: 2300, z: 0.24, pan: 660, reach: 650 } },
    h_seraphim:  { pl: 0.5,  body: 1, mk: 2.2,  face: 2.15, sink: 0.45, hw: 2.3,  map: { near: 1900, z: 0.25, pan: 620, reach: 600 } },
    h_deus:      { pl: 0.46, body: 1, mk: 2.5,  face: 2.25, sink: 0.5,  hw: 1.95, map: { near: 2100, z: 0.22, pan: 760, reach: 650 } },
    h_veiled: { pl: 0.72 }, h_lucifer: { pl: 0.74 }, h_commander: { pl: 0.74 }, h_metatron: { pl: 0.74 }, h_cherub: { pl: 0.76 } };
  for (const b of R.HEAVEN_BOSSES) { const f = R.bossFrame[b.id]; if (f && f.mk) b.mk = f.mk; }

  let puffSpr = null;   // a soft cloud puff, painted once
  const puff = () => puffSpr || (puffSpr = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,252,255,1)'); r.addColorStop(0.55, 'rgba(255,252,255,0.7)'); r.addColorStop(1, 'rgba(255,252,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })());
  // a colossus is told apart by what is small beside it: birds around it, cloud about its feet (not in the little codex pictures)
  function beside(ctx, S, time, f, cloud){
    ctx.save(); ctx.scale(S, S);
    if (cloud) { const a0 = ctx.globalAlpha; for (let i = 0; i < 7; i++) { const t = (time*0.012 + i/7) % 1, x = (t - 0.5)*f.hw*2.5, y = -0.08 - (i % 3)*0.13; ctx.globalAlpha = a0*0.5*Math.sin(Math.PI*t);
        for (const [dx, dy, rx, ry] of [[0, 0, 0.66, 0.2], [-0.34, 0.04, 0.42, 0.15], [0.36, -0.03, 0.46, 0.16], [0.05, -0.1, 0.3, 0.17]]) ctx.drawImage(puff(), x + dx - rx, y + dy - ry, rx*2, ry*2); } ctx.globalAlpha = a0; }
    ctx.strokeStyle = '#2c2440'; ctx.lineWidth = 0.013; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = time*(0.17 + (i % 3)*0.04) + i*0.83, x = Math.cos(a)*f.hw*(0.72 + (i % 3)*0.2), y = -f.face*(0.55 + (i % 4)*0.17) + Math.sin(a)*0.22, w = 0.05, up = Math.sin(time*8 + i*2)*0.028;
      ctx.beginPath(); ctx.moveTo(x - w, y - up); ctx.quadraticCurveTo(x - w*0.4, y - 0.022, x, y); ctx.quadraticCurveTo(x + w*0.4, y - 0.022, x + w, y - up); ctx.stroke(); }
    ctx.restore();
  }
  for (const [id, cloud] of [['h_zeus', 0], ['h_poseidon', 0], ['h_ophanim', 1], ['h_seraphim', 1], ['h_deus', 1]]) { const art = X[id], f = R.bossFrame[id]; X[id] = (ctx, S, time, v) => { art(ctx, S, time, v); if (S > 100) beside(ctx, S, time, f, cloud); }; }
  // ---------------- a tapered bough or root along a curve ----------------
  const qb = (a, b, c, t) => { const u = 1 - t; return [u*u*a[0] + 2*u*t*b[0] + t*t*c[0], u*u*a[1] + 2*u*t*b[1] + t*t*c[1]]; };
  function taper(c, p0, cp, p1, w0, w1, fill, line, lw = 0.03){
    const L_ = [], R_ = [], N = 18;
    for (let i = 0; i <= N; i++) { const t = i/N, [x, y] = qb(p0, cp, p1, t), [ax, ay] = qb(p0, cp, p1, Math.max(0, t - 0.03)), [bx, by] = qb(p0, cp, p1, Math.min(1, t + 0.03)), d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay)/d, ny = (bx - ax)/d,
      w = lerp(w0, w1, t)*(1 + 0.07*Math.sin(t*19 + p0[0]*7))/2; L_.push([x + nx*w, y + ny*w]); R_.unshift([x - nx*w, y - ny*w]); }
    F(c, L_.concat(R_), fill, line, lw);
    for (const [off, col, wd] of [[-0.22, 'rgba(255,214,150,0.3)', 0.09], [0.14, 'rgba(22,10,2,0.45)', 0.11], [0.3, 'rgba(22,10,2,0.3)', 0.05]]) { const pts = [];
      for (let i = 0; i <= N; i++) { const t = i/N*0.94, [x, y] = qb(p0, cp, p1, t); pts.push([x, y + lerp(w0, w1, t)*off]); } L(c, pts, col, lerp(w0, w1, 0.5)*wd); }
  }
  const BARK = c => grad(c, -2.4, 0, 2.4, 0, ['#8a6236', '#a67a48', '#6e4a28', '#4c3018', '#2a180a']);

  // ---------------- leaves ----------------
  const LEAF = [[['#3f4c10', '#53621a'], ['#8d7416', '#a5891c'], ['#c9a426', '#ddb830']], [['#57621a', '#6c7a1e'], ['#c8941c', '#e2b02a'], ['#ffd650', '#fff0a0']], [['#4e5a16', '#66701c'], ['#b4901a', '#d0a824'], ['#f4cc42', '#ffe884']]];
  const clump = (S, k) => part('yg2-leaf' + k, S*0.6, [-1.55, -1.08, 1.55, 1.08], c => { const r = rand(31 + k*113), tone = LEAF[k];
    O(c, 0, 0, 0.98, 0.6, tone[0][0]);
    for (let i = 0; i < 120; i++) { const a = i/120*TAU + r()*0.06, x = Math.cos(a)*(0.96 + r()*0.3), y = Math.sin(a)*(0.6 + r()*0.22); c.save(); c.translate(x, y); c.rotate(a + (r() - 0.5)*1.1); const l = 0.12 + r()*0.08; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l*0.62, l, 0); c.quadraticCurveTo(0, l*0.62, -l, 0); c.fillStyle = tone[i % 3 ? 0 : 1][i % 2]; c.fill(); c.restore(); }
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 150; i++) { const a = r()*TAU, d = Math.sqrt(r()), x = Math.cos(a)*d*(1.2 - layer*0.2), y = Math.sin(a)*d*(0.76 - layer*0.14) - layer*0.11;
      c.save(); c.translate(x, y); c.rotate(r()*TAU); const l = 0.1 + r()*0.045; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l*0.7, l, 0); c.quadraticCurveTo(0, l*0.7, -l, 0); c.fillStyle = tone[layer][i % 2]; c.fill(); c.restore(); }
    for (let i = 0; i < 14; i++) { const x = (r() - 0.5)*1.5, y = -0.25 - r()*0.35; O(c, x, y, 0.022, 0.022, '#fffbe0'); } }, { lw: 0.009, ol: '#3c2c06', light: 0 });
  const BACK = [[-4.7, -5.15, 1.45, 0], [4.7, -5.2, 1.5, 0], [-3.35, -6.25, 1.6, 0], [3.45, -6.35, 1.6, 0], [-1.7, -7.0, 1.7, 0], [1.8, -7.1, 1.65, 0], [0, -6.1, 2.0, 0], [-2.6, -5.0, 1.2, 0], [2.6, -5.05, 1.2, 0]];
  const FRONT = [[-5.35, -4.7, 1.05, 2], [5.45, -4.75, 1.1, 2], [-3.9, -5.45, 1.25, 1], [4.0, -5.55, 1.2, 1], [-2.45, -6.3, 1.3, 2], [2.55, -6.4, 1.3, 2], [-0.95, -6.95, 1.3, 1], [1.05, -7.0, 1.25, 1], [0, -7.7, 1.45, 1], [-4.75, -4.25, 0.62, 1], [4.85, -4.3, 0.66, 1]];
  const canopy = (c, S, list) => list.forEach(([x, y, s, k]) => put(c, clump(S, k), 1, x, y, 0, s));   // (unit context: used inside a cached sheet)

  // ---------------- the great boughs ----------------
  const limbs = S => part('yg2-limbs', S*0.6, [-5.6, -7.4, 5.6, -3.4], c => { const b = BARK(c), ln = '#1c0f04';
    for (const k of [-1, 1]) {
      taper(c, [k*0.9, -3.9], [k*2.6, -5.5], [k*5.2, -4.85], 1.0, 0.14, b, ln); taper(c, [k*3.0, -5.02], [k*3.5, -5.8], [k*4.4, -6.1], 0.32, 0.06, b, ln); taper(c, [k*3.9, -5.0], [k*4.4, -4.6], [k*5.0, -4.2], 0.22, 0.05, b, ln);
      taper(c, [k*0.65, -4.4], [k*1.5, -5.9], [k*3.4, -6.5], 0.9, 0.12, b, ln); taper(c, [k*2.0, -5.85], [k*1.9, -6.6], [k*2.45, -7.2], 0.28, 0.05, b, ln);
      taper(c, [k*0.25, -4.6], [k*0.4, -6.0], [k*1.25, -7.15], 0.8, 0.1, b, ln); }
    taper(c, [0, -4.7], [-0.15, -6.0], [0.05, -7.3], 0.55, 0.08, b, ln);
  }, { lw: 0.012 });

  // ---------------- the trunk ----------------
  const OUT = [[-2.55, 0.06], [-1.8, -0.32, -1.66, -1.05], [-1.42, -1.8, -1.45, -2.45], [-1.6, -2.8, -1.4, -3.15], [-1.32, -3.8, -1.72, -4.55], [-1.15, -4.5, -0.85, -4.95], [-0.42, -4.62, 0, -5.05], [0.42, -4.62, 0.85, -4.95], [1.15, -4.5, 1.75, -4.62],
    [1.33, -3.9, 1.38, -3.2], [1.62, -2.85, 1.45, -2.5], [1.38, -1.8, 1.66, -1.05], [1.82, -0.34, 2.55, 0.06], [1.7, 0.02, 1.2, 0.3], [0.8, 0.02, 0.3, 0.24], [-0.2, 0.0, -0.75, 0.3], [-1.3, 0.0, -2.55, 0.06]];
  const trace = c => { c.beginPath(); c.moveTo(OUT[0][0], OUT[0][1]); for (let i = 1; i < OUT.length; i++) { const p = OUT[i]; p.length === 4 ? c.quadraticCurveTo(p[0], p[1], p[2], p[3]) : c.lineTo(p[0], p[1]); } c.closePath(); };
  const trunk = S => part('yg2-trunk', S*0.85, [-2.75, -5.35, 2.75, 0.45], c => { const r = rand(7);
    trace(c); c.fillStyle = BARK(c); c.fill();
    c.save(); trace(c); c.clip();
    for (let k = 0; k < 34; k++) { const x0 = -2.3 + k*0.14 + (r() - 0.5)*0.08, w = () => (r() - 0.5)*0.22;
      const pts = [[x0*1.04, 0.3], [x0*0.66 + w(), -1.0, x0*0.62 + w(), -1.9], [x0*0.6 + w(), -2.9, x0*0.6 + w(), -3.6], [x0*0.66 + w(), -4.4, x0*0.72 + w(), -5.2]];
      L(c, pts, 'rgba(20,9,2,0.55)', 0.035 + r()*0.035); c.save(); c.translate(-0.045, 0); L(c, pts, 'rgba(255,208,140,0.2)', 0.022); c.restore(); }
    for (let i = 0; i < 150; i++) { const x = (r() - 0.5)*3.8, y = -r()*5.0, l = 0.04 + r()*0.13; L(c, [[x - l, y], [x, y + (r() - 0.5)*0.07, x + l, y + (r() - 0.5)*0.05]], r() < 0.6 ? 'rgba(18,8,2,0.5)' : 'rgba(255,220,160,0.18)', 0.018); }
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5)*3.4, y = -r()*4.6; for (let k = 0; k < 9; k++) O(c, x + (r() - 0.5)*0.26, y + (r() - 0.5)*0.16, 0.025 + r()*0.04, 0.018 + r()*0.025, k % 3 ? 'rgba(108,134,40,0.8)' : 'rgba(168,188,70,0.75)'); }   // moss
    const sh = grad(c, -2.2, 0, 2.2, 0, ['rgba(255,214,140,0.22)', 'rgba(255,214,140,0)', 'rgba(10,4,20,0)', 'rgba(10,4,20,0.5)']); c.fillStyle = sh; c.fillRect(-3, -6, 6, 7);
    const up = grad(c, 0, -5.2, 0, -3.9, ['rgba(16,8,2,0.62)', 'rgba(16,8,2,0)']); c.fillStyle = up; c.fillRect(-3, -6, 6, 2.2);   // under the canopy
    c.restore();
    trace(c); c.strokeStyle = '#1a0c02'; c.lineWidth = 0.035; c.stroke();
    for (const [x, y, s] of [[-1.05, -4.15, 0.17], [1.02, -1.75, 0.12], [-1.2, -1.35, 0.1]]) { O(c, x, y, s*1.35, s*1.55, '#6e4a26', '#1a0c02', 0.025); O(c, x, y, s*0.85, s*1.1, '#120802', '#8a6438', 0.022); }   // hollows
    for (const [x, y, s] of [[-1.52, -2.15, 0.2], [-1.6, -1.9, 0.14], [-1.43, -3.55, 0.17], [1.5, -0.85, 0.17]]) { F(c, [[x - s, y], [x - s*0.7, y - s*0.55, x, y - s*0.55], [x + s*0.7, y - s*0.55, x + s, y], [x, y + s*0.2, x - s, y]], grad(c, 0, y - s*0.5, 0, y + s*0.2, ['#f0c890', '#b0703a']), '#4a2408', 0.018); }   // shelf fungi
  }, { lw: 0.01 });

  // ---------------- roots that grip the island ----------------
  const roots = S => part('yg2-roots', S*0.7, [-4.6, -1.55, 4.6, 1.1], c => { const b = grad(c, 0, -1.2, 0, 0.9, ['#8a6236', '#5c3c1e', '#2c1a0a']), ln = '#190b02';
    for (const k of [-1, 1]) { taper(c, [k*1.45, -1.05], [k*2.5, -0.3], [k*4.3, 0.3], 0.72, 0.07, b, ln); taper(c, [k*2.6, -0.28], [k*2.9, 0.25], [k*3.55, 0.72], 0.24, 0.05, b, ln);
      taper(c, [k*1.25, -0.7], [k*1.7, 0.1], [k*2.75, 0.62], 0.66, 0.08, b, ln); taper(c, [k*0.62, -0.45], [k*0.75, 0.3], [k*1.55, 0.86], 0.52, 0.07, b, ln); }
    taper(c, [-0.02, -0.3], [0.12, 0.35], [-0.2, 0.9], 0.42, 0.06, b, ln);
  }, { lw: 0.012 });

  // ---------------- small things people built on it: they are what tells you how big it is ----------------
  const STAIRS = [[[-1.72, -0.55], [-0.2, -0.22], [1.56, -1.12]], [[-1.36, -3.3], [-0.1, -3.45], [1.38, -4.1]]];
  const LANTERNS = []; for (const [a, b, d] of STAIRS) for (let i = 1; i < 8; i += 2) { const [x, y] = qb(a, b, d, i/8); LANTERNS.push([x, y - 0.17]); }
  const DOORS = [[-1.25, -0.42], [1.14, -1.34], [-0.98, -3.68], [0.86, -4.34]];
  const village = S => part('yg2-village', S, [-3.7, -6.35, 3.7, 0.2], c => {
    for (const [a, b, d] of STAIRS) { const rail = [];
      for (let i = 0; i <= 34; i++) { const [x, y] = qb(a, b, d, i/34); F(c, [[x - 0.055, y], [x + 0.055, y - 0.012], [x + 0.05, y + 0.038], [x - 0.05, y + 0.05]], i % 2 ? '#d8b078' : '#c29660', '#3a2008', 0.009);
        if (i % 4 === 0) { L(c, [[x, y], [x, y - 0.13]], '#5a3814', 0.018); rail.push([x, y - 0.12]); } if (i % 6 === 3) L(c, [[x, y + 0.04], [x - 0.03, y + 0.15]], '#4a2c10', 0.02); }
      L(c, rail, '#e8d4a8', 0.01); }
    for (const [x, y] of DOORS) { F(c, [[x - 0.075, y + 0.1], [x - 0.075, y - 0.03], [x - 0.07, y - 0.11, x, y - 0.11], [x + 0.07, y - 0.11, x + 0.075, y - 0.03], [x + 0.075, y + 0.1]], '#ffd060', '#4a2408', 0.022); L(c, [[x, y - 0.1], [x, y + 0.1]], '#7a4a14', 0.012); L(c, [[x - 0.07, y], [x + 0.07, y]], '#7a4a14', 0.012); }
    for (const [x, y, k] of [[-2.95, -5.0, 1], [2.55, -5.78, 0.86], [-1.5, -6.05, 0.7]]) {   // huts on the boughs
      c.save(); c.translate(x, y); c.scale(k, k); F(c, [[-0.34, 0.03], [0.34, 0.03], [0.34, 0.09], [-0.34, 0.09]], '#b8905a', '#2a1604', 0.012); F(c, [[-0.2, 0.03], [-0.2, -0.22], [0.2, -0.22], [0.2, 0.03]], '#f4e4c0', '#4a3010', 0.014);
      F(c, [[-0.29, -0.2], [0, -0.45], [0.29, -0.2]], '#c4483c', '#4a1008', 0.016); c.fillStyle = '#ffd060'; c.fillRect(-0.13, -0.16, 0.09, 0.09); c.fillRect(0.04, -0.16, 0.09, 0.09); L(c, [[-0.33, 0.03], [-0.33, -0.08], [0.33, -0.08], [0.33, 0.03]], '#5a3814', 0.012); c.restore(); }
    // a little gate at its feet
    for (const k of [-1, 1]) L(c, [[-0.02 + k*0.17, 0.14], [-0.02 + k*0.16, -0.16]], '#b83828', 0.045); L(c, [[-0.27, -0.17], [-0.02, -0.21, 0.23, -0.17]], '#c84430', 0.055); L(c, [[-0.2, -0.085], [0.16, -0.085]], '#b83828', 0.028);
  }, { lw: 0.006, light: 0 });

  // ---------------- the old face in the bark ----------------
  const EY = -2.42;
  const face = S => part('yg2-face', S, [-1.55, -3.58, 1.55, 0], c => { const hi = grad(c, 0, -3.2, 0, -2.3, ['#c69a5e', '#6e4a26']), ln = '#190b02';
    for (const k of [-1, 1]) {
      taper(c, [k*0.07, -2.58], [k*0.5, -3.08], [k*1.3, -2.92], 0.36, 0.05, hi, ln, 0.022); taper(c, [k*0.16, -2.84], [k*0.55, -3.24], [k*1.0, -3.3], 0.13, 0.02, hi, ln, 0.016);
      F(c, [[k*0.16, EY + 0.02], [k*0.46, EY - 0.22, k*0.92, EY - 0.1], [k*0.62, EY + 0.19, k*0.16, EY + 0.02]], '#100602', '#8a6436', 0.035);
      for (let i = 0; i < 3; i++) L(c, [[k*(0.22 + i*0.06), EY + 0.17 + i*0.085], [k*(0.55 + i*0.08), EY + 0.33 + i*0.1, k*(0.95 + i*0.07), EY + 0.1 + i*0.09]], 'rgba(18,8,2,0.6)', 0.038 - i*0.008);
      for (let i = 0; i < 3; i++) L(c, [[k*(0.1 + i*0.05), -2.98 - i*0.17], [k*0.45, -3.07 - i*0.19, k*(0.82 - i*0.1), -3.0 - i*0.2]], 'rgba(18,8,2,0.5)', 0.028);
    }
    F(c, [[-0.09, -2.72], [0.09, -2.72], [0.15, -2.1], [0.27, -1.92, 0.14, -1.82], [0, -1.73, -0.14, -1.82], [-0.27, -1.92, -0.15, -2.1]], grad(c, -0.24, 0, 0.24, 0, ['#c09458', '#8a6034', '#3a2410']), ln, 0.024);
    for (const k of [-1, 1]) O(c, k*0.12, -1.86, 0.055, 0.038, '#140802');
    F(c, [[-0.52, -1.55], [-0.2, -1.69, 0, -1.6], [0.2, -1.69, 0.52, -1.55], [0.34, -1.24, 0, -1.2], [-0.34, -1.24, -0.52, -1.55]], '#0e0501', '#8a6436', 0.035);
    for (let i = 0; i < 17; i++) { const t = i/16 - 0.5, x = t*1.15, len = 0.55 + (1 - Math.abs(t)*1.6)*0.5 + (i % 3)*0.09; taper(c, [x*0.82, -1.27], [x*1.1, -1.0], [x*1.3 + Math.sin(i*2)*0.07, -1.27 + len], 0.09, 0.012, i % 3 ? grad(c, 0, -1.3, 0, -0.3, ['#8a6a3c', '#5a7028']) : grad(c, 0, -1.3, 0, -0.3, ['#6a4c28', '#8a9c44']), '#241404', 0.012); }   // beard of roots
    for (const k of [-1, 1]) { taper(c, [k*0.06, -1.74], [k*0.72, -1.86], [k*1.22, -0.98], 0.3, 0.03, grad(c, 0, -1.85, 0, -1.0, ['#c89c60', '#6a4a24']), ln, 0.022); taper(c, [k*0.3, -1.68], [k*0.82, -1.5], [k*0.86, -0.82], 0.15, 0.02, grad(c, 0, -1.7, 0, -0.9, ['#b88c54', '#5a3c1c']), ln, 0.016); }
  }, { lw: 0.009 });

  // ---------------- baked sheets: a thing this big is drawn as two pictures a frame, not twenty (no lag) ----------------
  const body = S => part('yg2-body', S, [-7.3, -11.4, 7.3, 1.15], c => {
    glow(c, 1, 0, -5.7, 5.6, '255,226,130', 0.3); glow(c, 1, 0, -2.2, 3.0, '255,214,120', 0.22);
    canopy(c, S, BACK); put(c, limbs(S), 1); put(c, roots(S), 1); put(c, trunk(S), 1); put(c, village(S), 1); put(c, face(S), 1);
  }, { line: 0, light: 0 });
  const crown = S => part('yg2-crown', S*0.7, [-7.3, -9.4, 7.3, -3.3], c => canopy(c, S, FRONT), { line: 0, light: 0 });

  // ---------------- the World Tree ----------------
  X.h_yggdrasil = (ctx, S, time, v) => {
    put(ctx, body(S), S);
    // water pouring out of a hollow high on its side
    ctx.save(); ctx.scale(S, S); ctx.lineCap = 'round';
    ctx.fillStyle = '#6e4a26'; ctx.beginPath(); ctx.ellipse(1.14, -3.0, 0.17, 0.15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#10200c'; ctx.beginPath(); ctx.ellipse(1.16, -3.0, 0.11, 0.095, 0, 0, TAU); ctx.fill();
    const wg = ctx.createLinearGradient(0, -3.1, 0, 0); wg.addColorStop(0, 'rgba(232,248,255,0.95)'); wg.addColorStop(0.55, 'rgba(160,212,255,0.7)'); wg.addColorStop(1, 'rgba(235,248,255,0.85)');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(1.12, -2.95); ctx.bezierCurveTo(1.55, -2.9, 1.6, -2.4, 1.6, -1.8); ctx.quadraticCurveTo(1.62, -0.8, 1.6, -0.04); ctx.lineTo(2.04, -0.04); ctx.quadraticCurveTo(1.9, -0.9, 1.84, -1.9); ctx.bezierCurveTo(1.82, -2.7, 1.65, -3.09, 1.14, -3.07); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    for (let k = 0; k < 5; k++) { const u = (k + 0.5)/5; ctx.lineWidth = 0.016 + (k % 2)*0.012; ctx.setLineDash([0.16 + (k % 3)*0.08, 0.2 + (k % 2)*0.16]); ctx.lineDashOffset = -((time*(1.7 + (k % 3)*0.35) + k*0.37) % 8.64);
      ctx.beginPath(); ctx.moveTo(1.15, -2.96 - u*0.09); ctx.bezierCurveTo(1.55 + u*0.14, -2.95 - u*0.1, 1.62 + u*0.19, -2.4, 1.62 + u*0.21, -1.8); ctx.quadraticCurveTo(1.64 + u*0.24, -0.9, 1.63 + u*0.38, -0.08); ctx.stroke(); }
    ctx.setLineDash([]);
    for (let i = 0; i < 7; i++) { const t = (time*0.45 + i/7) % 1; ctx.fillStyle = `rgba(236,248,255,${0.5*(1 - t)})`; ctx.beginPath(); ctx.ellipse(1.82 + (i - 3)*0.1 + (i - 3)*0.05*t, -0.02 - t*0.3, 0.1 + t*0.17, 0.06 + t*0.1, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // eyes, the breath in its mouth, the mark on its brow
    const op = 0.7 + 0.3*Math.sin(time*0.9), blink = Math.sin(time*0.37) > 0.965 ? 0.12 : 1, ey = EY;
    for (const k of [-1, 1]) { glow(ctx, S, k*0.5, ey, 0.55, '190,255,120', op*0.75*blink); ctx.save(); ctx.scale(S, S); ctx.fillStyle = `rgba(240,255,180,${op})`; ctx.beginPath(); ctx.ellipse(k*0.5, ey, 0.17, 0.062*blink, -k*0.12, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(k*0.47, ey - 0.008, 0.03*blink, 0, TAU); ctx.fill(); ctx.restore(); }
    glow(ctx, S, 0, -1.4, 0.55, '255,190,90', 0.28 + 0.22*Math.sin(time*0.55));
    ctx.save(); ctx.scale(S, S); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(180,255,160,${0.45 + 0.3*Math.sin(time*1.3)})`; ctx.lineWidth = 0.035; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -3.52, 0.19, 0, TAU); ctx.moveTo(0, -3.34); ctx.lineTo(0, -3.72); ctx.moveTo(0, -3.56); ctx.lineTo(-0.13, -3.68); ctx.moveTo(0, -3.56); ctx.lineTo(0.13, -3.68); ctx.moveTo(0, -3.42); ctx.lineTo(-0.11, -3.35); ctx.moveTo(0, -3.42); ctx.lineTo(0.11, -3.35); ctx.stroke(); ctx.restore();
    LANTERNS.forEach(([x, y], i) => { glow(ctx, S, x, y, 0.17, '255,200,90', 0.75 + 0.25*Math.sin(time*3 + i*2)); ctx.fillStyle = '#ffe9a0'; ctx.fillRect((x - 0.02)*S, (y - 0.025)*S, 0.04*S, 0.05*S); });
    for (const [x, y] of DOORS) glow(ctx, S, x, y, 0.2, '255,190,80', 0.4);
    // vines and golden fruit hanging from the boughs
    ctx.save(); ctx.scale(S, S); ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const k = i % 2 ? 1 : -1, x = k*(1.55 + (i*0.43) % 3.3), y0 = -4.95 + (i % 3)*0.16, len = 0.65 + (i*0.57) % 1.35, sway = Math.sin(time*0.75 + i)*0.11, ex = x + sway, ey2 = y0 + len;
      ctx.strokeStyle = i % 3 ? '#5c7a24' : '#7c962c'; ctx.lineWidth = 0.028; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + sway*0.35, y0 + len*0.6, ex, ey2); ctx.stroke();
      for (let j = 1; j < 4; j++) { const t = j/4; ctx.fillStyle = '#8aa830'; ctx.beginPath(); ctx.ellipse(x + sway*t*t + (j % 2 ? 0.05 : -0.05), y0 + len*t, 0.05, 0.025, j % 2 ? 0.6 : -0.6, 0, TAU); ctx.fill(); }
      if (i % 3 !== 2) { ctx.fillStyle = '#ffd040'; ctx.beginPath(); ctx.ellipse(ex, ey2 + 0.06, 0.062, 0.072, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(ex - 0.02, ey2 + 0.04, 0.02, 0, TAU); ctx.fill(); } }
    ctx.restore();
    for (let i = 0; i < 18; i++) if (i % 3 !== 2 && i % 2 === 0) { const k = -1, x = k*(1.55 + (i*0.43) % 3.3) + Math.sin(time*0.75 + i)*0.11; glow(ctx, S, x, -4.95 + (i % 3)*0.16 + 0.65 + (i*0.57) % 1.35 + 0.06, 0.24, '255,220,100', 0.6); }
    put(ctx, crown(S), S, Math.sin(time*0.42)*0.04, Math.sin(time*0.6)*0.025);
    // thin cloud drifting across the trunk, birds that look like specks beside it
    ctx.save(); ctx.scale(S, S);
    for (const [y, sp, ph, al] of [[-4.0, 0.05, 0, 0.2], [-0.95, 0.035, 0.5, 0.15], [-5.6, 0.025, 0.8, 0.14]]) { const x = ((time*sp + ph) % 1)*11 - 5.5, a = al*Math.sin(((time*sp + ph) % 1)*PI);
      ctx.fillStyle = `rgba(255,252,240,${a})`; for (const [dx, dy, rx, ry] of [[0, 0, 0.9, 0.16], [-0.5, 0.05, 0.6, 0.12], [0.55, -0.06, 0.65, 0.13], [0.1, -0.1, 0.45, 0.14]]) { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, ry, 0, 0, TAU); ctx.fill(); } }
    ctx.strokeStyle = '#3a2c3c'; ctx.lineWidth = 0.022; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = time*(0.16 + (i % 3)*0.035) + i*0.74, x = Math.cos(a)*(2.3 + (i % 4)*0.5), y = -3.0 - (i % 5)*0.55 + Math.sin(a)*0.4, w = 0.085, f = Math.sin(time*7 + i*2)*0.05;
      ctx.beginPath(); ctx.moveTo(x - w, y - f); ctx.quadraticCurveTo(x - w*0.4, y - 0.035, x, y); ctx.quadraticCurveTo(x + w*0.4, y - 0.035, x + w, y - f); ctx.stroke(); }
    ctx.restore();
    lit(ctx, () => { for (let i = 0; i < 46; i++) { const t = (time*0.055 + i*0.618) % 1, x = Math.sin(i*3.1)*5.2 + Math.sin(time*0.6 + i)*0.25, y = -5.2 + t*5.7; ctx.fillStyle = `rgba(255,218,90,${0.8*(1 - t*0.55)})`; ctx.save(); ctx.translate(x*S, y*S); ctx.rotate(time*1.4 + i); ctx.beginPath(); ctx.ellipse(0, 0, S*0.06, S*0.026, 0, 0, TAU); ctx.fill(); ctx.restore(); } });
    motes(ctx, S, time, '170,255,190', 20, 2.6, 3.8, 0.022, 0.09);
  };

  // ══════════ attacks: the ground is its body ══════════
  // a root that bursts out of the floor; h = height now, lean = where the tip bends to
  function spike(ctx, x, floor, h, w, lean, a = 1){
    if (h < 3 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#b0844c'); g.addColorStop(0.5, '#6e4a26'); g.addColorStop(1, '#2c1a0a');
    ctx.beginPath(); ctx.moveTo(x - w, floor + 6); ctx.bezierCurveTo(x - w*0.7, floor - h*0.45, x + lean*0.2 - w*0.5, floor - h*0.75, x + lean, floor - h); ctx.bezierCurveTo(x + lean*0.3 + w*0.5, floor - h*0.65, x + w*0.6, floor - h*0.35, x + w, floor + 6); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1c0e02'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(190,255,130,0.55)'; ctx.lineWidth = Math.max(1, w*0.11); ctx.beginPath(); ctx.moveTo(x - w*0.25, floor); ctx.quadraticCurveTo(x - w*0.2, floor - h*0.55, x + lean*0.85, floor - h*0.9); ctx.stroke(); ctx.restore();
    lit(ctx, () => glowDot(ctx, x, floor, w*2.4, '180,235,100', 0.4*a));
  }
  const leafBurst = (ctx, x, y, t, n, r, sc) => { if (t <= 0 || t >= 1) return; for (let i = 0; i < n; i++) { const an = rnd(i + 3)*TAU, d = r*eOut(t)*(0.4 + rnd(i + 9)); ctx.save(); ctx.translate(x + Math.cos(an)*d, y + Math.sin(an)*d*0.7 + t*t*40*sc); ctx.rotate(an + t*7); ctx.globalAlpha *= 1 - t;
    ctx.fillStyle = i % 3 ? '#ffd040' : '#8ab830'; ctx.beginPath(); ctx.ellipse(0, 0, 8*sc, 3.6*sc, 0, 0, TAU); ctx.fill(); ctx.restore(); } };
  Q.define('h_yggdrasil', { c: '190,235,110', move: 'still',
    a(ctx, G, p, hp, n){ const s = G.sc*(G.tsc || 1), up = eOut(seg(p, hp*0.45, hp))*(1 - eIn(seg(p, 0.62, 0.98))), k = n % 2 ? 1 : -1;
      cracks(ctx, G.tx, G.floorY, eOut(seg(p, 0, hp*0.7)), 130*s, this.c, fade(p, 0.6));
      for (const [dx, h, w, lean, d] of [[-42, 120, 13, 30, 0.03], [34, 100, 12, -28, 0.06], [0, 165, 16, 12*k, 0]]) spike(ctx, G.tx + dx*s, G.floorY + 4*s, h*s*up*seg(p, d, hp + d), w*s, lean*s);
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 68*s, this.c); leafBurst(ctx, G.tx, G.ty, seg(p, hp, 1), 14, 130*s, s); },
    b(ctx, G, p, hp){ const s = G.sc*(G.tsc || 1), x0 = G.rx - G.S*1.5, N = 9, gone = 1 - eIn(seg(p, 0.74, 1));
      cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp*0.6, hp + 0.1)), 300*s, this.c, fade(p, 0.66));
      for (let i = 0; i < N; i++) { const t = i/N, at = lerp(0.02, hp*0.85, t), up = eOut(seg(p, at, at + 0.12))*(1 - eIn(seg(p, at + 0.3, at + 0.55))); spike(ctx, lerp(x0, G.tx + 70*s, t), G.floorY + (i % 2 ? 14 : -4)*s, (60 + t*90)*s*up, (12 + t*8)*s, (i % 2 ? -26 : -44)*s); }   // the roots travel to you
      const up = eOut(seg(p, hp*0.72, hp + 0.02))*gone;
      for (const [dx, h, w, lean] of [[-105, 215, 24, 98], [105, 225, 24, -100], [-58, 260, 18, 56], [62, 250, 18, -58], [-12, 300, 14, 14]]) spike(ctx, G.tx + dx*s, G.floorY + 6*s, h*s*up, w*s, lean*s);
      const t = seg(p, hp, 0.95), q = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 56*s*q, this.c, q*0.55); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 165*s, this.c); leafBurst(ctx, G.tx, G.ty - 30*s, seg(p, hp, 1), 34, 300*s, s); } });
})();
