// v2.16 — Heaven bosses, redrawn. Replaces the R.extra drawers of render22 (those stay loaded as a fallback).
// Look: giant heroic shapes, dark outline, light from the top-left (same as the Holy City). Still parts are cached sprites; glows, chains, lightning, motes stay live.
// Units inside every drawer: 1 = S, feet at (0,0), up is −y.
(() => {
  const TAU = Math.PI*2, X = R.extra, lerp = (a, b, t) => a + (b - a)*t;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---------------- sprite cache ----------------
  const CACHE = new Map(), CAP = 16e6; let used = 0;
  function part(key, S, box, draw, opt = {}){
    const q = Math.max(18, Math.min(360, Math.round(S*(R.zoomFix || 1)/6)*6)), id = key + '@' + q; let p = CACHE.get(id);
    if (p) { CACHE.delete(id); CACHE.set(id, p); return p; }
    const lw = opt.line === 0 ? 0 : Math.max(1.3, q*(opt.lw || 0.015)), pad = Math.ceil(lw) + 2, [x0, y0, x1, y1] = box, W = Math.ceil((x1 - x0)*q) + pad*2, H = Math.ceil((y1 - y0)*q) + pad*2;
    const a = cv(W, H), g = a.getContext('2d'); g.translate(pad - x0*q, pad - y0*q); g.scale(q, q); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g);
    if (opt.light !== 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, W*0.7, H); gr.addColorStop(0, 'rgba(255,248,225,0.2)'); gr.addColorStop(0.42, 'rgba(255,248,225,0)'); gr.addColorStop(1, 'rgba(16,8,44,0.36)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    let out = a;
    if (lw) { const sil = cv(W, H), s = sil.getContext('2d'); s.drawImage(a, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = opt.ol || '#140e22'; s.fillRect(0, 0, W, H);
      out = cv(W, H); const o = out.getContext('2d'); for (let i = 0; i < 8; i++) { const t = i/8*TAU; o.drawImage(sil, Math.cos(t)*lw, Math.sin(t)*lw); } o.drawImage(a, 0, 0); }
    p = { c: out, x: x0 - pad/q, y: y0 - pad/q, w: W/q, h: H/q, n: W*H }; CACHE.set(id, p); used += p.n;
    while (used > CAP && CACHE.size > 1) { const [k, v] = CACHE.entries().next().value; CACHE.delete(k); used -= v.n; }
    return p;
  }
  // place a sprite: its (0,0) goes to (x,y) units
  const put = (ctx, p, S, x = 0, y = 0, rot = 0, sx = 1, sy = sx) => { ctx.save(); ctx.translate(x*S, y*S); if (rot) ctx.rotate(rot); ctx.scale(sx*S, sy*S); ctx.drawImage(p.c, p.x, p.y, p.w, p.h); ctx.restore(); };
  // a mirrored pair (negative rot = raised)
  const pair = (ctx, p, S, x, y, rot, sc) => { for (const k of [-1, 1]) put(ctx, p, S, k*x, y, k*rot, k*sc, sc); };

  // ---------------- live light ----------------
  const GS = {};
  const glowSpr = col => GS[col] || (GS[col] = (() => { const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${col},1)`); r.addColorStop(0.35, `rgba(${col},0.45)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })());
  const glow = (ctx, S, x, y, r, col, a = 1) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.max(0, Math.min(1, a)); ctx.drawImage(glowSpr(col), (x - r)*S, (y - r)*S, r*2*S, r*2*S); ctx.restore(); };
  const ell = (ctx, S, x, y, rx, ry, a0 = 0, a1 = TAU) => { ctx.beginPath(); ctx.ellipse(x*S, y*S, rx*S, ry*S, 0, a0, a1); };
  // the seal every giant stands on
  function ground(ctx, S, col, time, r = 1.15){
    ctx.save(); ctx.fillStyle = 'rgba(12,8,30,0.34)'; ell(ctx, S, 0, 0.02, r*0.82, r*0.19); ctx.fill(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${col},0.55)`; ctx.lineWidth = S*0.018; ell(ctx, S, 0, 0.02, r, r*0.24); ctx.stroke(); ctx.lineWidth = S*0.008; ell(ctx, S, 0, 0.02, r*1.14, r*0.275); ctx.stroke();
    for (let i = 0; i < 14; i++) { const a = i/14*TAU + time*0.15; ctx.fillStyle = `rgba(${col},${0.35 + 0.45*Math.max(0, Math.sin(time*2 - i*0.9))})`; ctx.beginPath(); ctx.arc(Math.cos(a)*r*1.07*S, (0.02 + Math.sin(a)*r*0.257)*S, S*0.02, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  const motes = (ctx, S, time, col, n, w, h, size = 0.025, speed = 0.2) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const t = (time*speed + i*0.618) % 1, x = Math.sin(i*2.39 + time*0.3)*w, al = Math.sin(t*Math.PI);
    ctx.fillStyle = `rgba(${col},${al*0.85})`; ctx.beginPath(); ctx.arc(x*S, -t*h*S, size*S*(0.5 + al*0.6), 0, TAU); ctx.fill(); } ctx.restore(); };

  // ---------------- drawing helpers (unit space) ----------------
  const path = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 4 ? c.quadraticCurveTo(p[0], p[1], p[2], p[3]) : c.lineTo(p[0], p[1]); } c.closePath(); };
  const F = (c, pts, fill, line, lw = 0.012) => { path(c, pts); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
  const O = (c, x, y, rx, ry, fill, line, lw = 0.012, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
  const L = (c, pts, col, w) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 4 ? c.quadraticCurveTo(p[0], p[1], p[2], p[3]) : c.lineTo(p[0], p[1]); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const grad = (c, x0, y0, x1, y1, cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((col, i) => g.addColorStop(i/(cols.length - 1), col)); return g; };
  const MET = { gold: ['#7a5010', '#c89028', '#ffe79a', '#e0ac3a', '#8a5c14'], steel: ['#66709a', '#b4bedd', '#ffffff', '#c6cee8', '#707ba6'], bronze: ['#5a2e14', '#a8622a', '#f0b070', '#b8722e', '#64341a'], dark: ['#1a1428', '#3a3054', '#8a7ab4', '#443860', '#1c1630'], white: ['#b8bcd8', '#e8ecfa', '#ffffff', '#e4e8f6', '#aeb2d2'] };
  const M = (c, name, x0, x1) => grad(c, x0, 0, x1, 0, MET[name]);
  // a thick jointed limb with a dark edge and a highlight
  const limb = (c, pts, w, col, hi = 'rgba(255,255,255,0.3)') => { L(c, pts, '#1a1230', w + 0.035); L(c, pts, col, w); c.save(); c.translate(-w*0.16, -w*0.12); L(c, pts, hi, w*0.24); c.restore(); };
  const feather = (c, x, y, ang, len, w, fill, line) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -w*0.45); c.bezierCurveTo(len*0.35, -w*0.72, len*0.82, -w*0.62, len, 0.0); c.bezierCurveTo(len*0.86, w*0.5, len*0.4, w*0.56, 0, w*0.38); c.closePath();
    c.fillStyle = fill; c.fill(); c.strokeStyle = line; c.lineWidth = 0.011; c.stroke(); c.beginPath(); c.moveTo(len*0.08, 0); c.quadraticCurveTo(len*0.5, -w*0.1, len*0.88, 0); c.lineWidth = 0.006; c.stroke(); c.restore(); };

  // ---------------- wings: a leading edge, long flight feathers, two rows of coverts ----------------
  const WP = {
    white:   { a: '#ffffff', b: '#e6ecff', t: '#9db4ee', line: '#6a78b4', ridge: '#ffffff', edge: '#e8c25c' },
    silver:  { a: '#ffffff', b: '#dfe8ff', t: '#7f9cf0', line: '#5866a8', ridge: '#f4f7ff', edge: '#9fc0ff' },
    gold:    { a: '#fff8dc', b: '#f6d88a', t: '#c8861c', line: '#8a5a14', ridge: '#fff2b8', edge: '#fff6c8' },
    black:   { a: '#4a3a5c', b: '#241a32', t: '#7a1030', line: '#b0305a', ridge: '#5a4670', edge: '#ff5a70' },
    blood:   { a: '#8a2030', b: '#4a0c18', t: '#e8303a', line: '#ff6a5a', ridge: '#a82a38', edge: '#ffb070' } };
  const bez = (p0, p1, p2, p3, u) => { const a = 1 - u; return [a*a*a*p0[0] + 3*a*a*u*p1[0] + 3*a*u*u*p2[0] + u*u*u*p3[0], a*a*a*p0[1] + 3*a*a*u*p1[1] + 3*a*u*u*p2[1] + u*u*u*p3[1]]; };
  const ARM = u => bez([0, 0], [0.22, -0.72], [0.82, -0.98], [1.46, -0.66], u);
  function drawWing(c, P, eyes){
    for (let i = 9; i >= 0; i--) { const t = i/9, [x, y] = ARM(0.5 + t*0.5), ang = lerp(1.32, 0.06, Math.pow(t, 0.9)), len = 0.58 + 0.38*Math.sin(t*2.4 + 0.35);       // primaries
      feather(c, x - 0.02, y + 0.03, ang, len, 0.17, grad(c, 0, 0, len, 0, [P.a, P.b, P.t]), P.line); }
    for (let i = 7; i >= 0; i--) { const t = i/7, [x, y] = ARM(0.06 + t*0.48), len = 0.48 + t*0.16;                                                                     // secondaries
      feather(c, x, y + 0.05, lerp(1.74, 1.36, t), len, 0.18, grad(c, 0, 0, len, 0, [P.a, P.a, P.b]), P.line); }
    for (let i = 12; i >= 0; i--) { const t = i/12, [x, y] = ARM(0.02 + t*0.9); feather(c, x, y + 0.07, lerp(1.62, 0.42, t), 0.3 + 0.06*Math.sin(t*3), 0.13, P.a, P.line); }   // coverts
    for (let i = 13; i >= 0; i--) { const t = i/13, [x, y] = ARM(0.0 + t*0.94); feather(c, x, y + 0.035, lerp(1.45, 0.45, t), 0.17, 0.1, P.b, P.line); }
    const ridge = []; for (let k = 0; k <= 14; k++) ridge.push(ARM(k/14)); L(c, ridge, P.line, 0.11); L(c, ridge, P.ridge, 0.082); c.save(); c.translate(-0.005, -0.022); L(c, ridge, P.edge, 0.022); c.restore();
    if (eyes) for (let i = 0; i < 7; i++) { const t = i/7 + 0.06, [x, y] = ARM(0.12 + t*0.78), ex = x + 0.03 + (i % 2)*0.04, ey = y + 0.2 + (i % 2)*0.14; O(c, ex, ey, 0.062, 0.04, '#fffdf4', P.line); O(c, ex, ey, 0.028, 0.032, eyes); O(c, ex, ey, 0.009, 0.024, '#10040a'); O(c, ex - 0.01, ey - 0.012, 0.007, 0.007, '#ffffff'); }
  }
  const wing = (S, name, eyes) => part('wing-' + name + (eyes ? '-' + eyes : ''), S*0.9, [-0.14, -1.0, 2.5, 0.86], c => drawWing(c, WP[name], eyes), { light: 0, lw: 0.018 });

  // ---------------- a giant in plate (feet 0, head about −2) ----------------
  function legs(c, metal, trim){
    for (const k of [-1, 1]) {
      F(c, [[k*0.02, -1.06], [k*0.31, -1.06], [k*0.34, -0.8, k*0.3, -0.58], [k*0.36, -0.36, k*0.33, -0.17], [k*0.44, -0.04], [k*0.43, 0.02], [k*0.09, 0.02], [k*0.11, -0.17], [k*0.07, -0.36, k*0.09, -0.58], [k*0.04, -0.8, k*0.02, -1.06]], M(c, metal, k*0.02, k*0.36), '#2a2040');
      F(c, [[k*0.2, -0.72], [k*0.31, -0.57], [k*0.2, -0.4], [k*0.09, -0.57]], M(c, trim, k*0.09, k*0.31), '#3a2408');       // knee guard
      L(c, [[k*0.1, -0.17], [k*0.22, -0.11], [k*0.34, -0.17]], '#3a2a14', 0.018); L(c, [[k*0.21, -0.4], [k*0.22, -0.13]], 'rgba(40,30,70,0.5)', 0.012);
    }
  }
  function cuirass(c, metal, trim){
    F(c, [[-0.46, -1.74], [-0.2, -1.86, 0, -1.83], [0.2, -1.86, 0.46, -1.74], [0.42, -1.45, 0.3, -1.3], [0.24, -1.1], [0, -1.02, -0.24, -1.1], [-0.3, -1.3], [-0.42, -1.45, -0.46, -1.74]], M(c, metal, -0.46, 0.46), '#2a1a30', 0.016);
    L(c, [[-0.36, -1.53], [-0.2, -1.39, -0.02, -1.5]], 'rgba(60,35,10,0.65)', 0.02); L(c, [[0.36, -1.53], [0.2, -1.39, 0.02, -1.5]], 'rgba(60,35,10,0.65)', 0.02); L(c, [[0, -1.8], [0, -1.08]], 'rgba(60,35,10,0.5)', 0.014);
    for (const y of [-1.3, -1.2]) L(c, [[-0.2, y], [0, y + 0.035, 0.2, y]], 'rgba(60,35,10,0.45)', 0.012);
    F(c, [[-0.2, -1.84], [0, -1.7, 0.2, -1.84], [0.13, -1.93], [0, -1.87, -0.13, -1.93]], M(c, trim, -0.2, 0.2), '#3a2408');       // gorget
    F(c, [[-0.27, -1.16], [0.27, -1.16], [0.28, -1.05], [0, -0.99, -0.28, -1.05]], M(c, trim, -0.28, 0.28), '#3a2408'); O(c, 0, -1.09, 0.05, 0.05, M(c, trim, -0.05, 0.05), '#3a2408');   // belt
  }
  function tassets(c, metal, trim){
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const y = -1.08 + i*0.1, w = 0.3 + i*0.04; F(c, [[k*0.07, y], [k*w, y - 0.015], [k*(w + 0.05), y + 0.13], [k*0.11, y + 0.15]], M(c, metal, k*0.05, k*(w + 0.05)), '#2a2040', 0.01); L(c, [[k*0.11, y + 0.14], [k*(w + 0.045), y + 0.122]], MET[trim][2], 0.016); }
  }
  function pauldron(c, k, metal, trim, spikes){
    const x = k*0.52;
    if (spikes) for (let i = 0; i < 3; i++) { const a = -Math.PI/2 + k*(0.25 + i*0.45); F(c, [[x + Math.cos(a - 0.2)*0.18, -1.7 + Math.sin(a - 0.2)*0.18], [x + Math.cos(a)*0.42, -1.7 + Math.sin(a)*0.42], [x + Math.cos(a + 0.2)*0.18, -1.7 + Math.sin(a + 0.2)*0.18]], M(c, trim, x - 0.2, x + 0.2), '#3a1408'); }
    for (let i = 2; i >= 0; i--) { const y = -1.66 + i*0.085, r = 0.24 - i*0.025; c.beginPath(); c.ellipse(x + k*i*0.035, y, r, r*0.82, k*0.2, Math.PI*0.96, TAU*1.02); c.quadraticCurveTo(x + k*i*0.035, y + 0.07, x + k*i*0.035 - r*0.98, y); c.closePath(); c.fillStyle = M(c, metal, x - r, x + r); c.fill(); c.strokeStyle = '#2a1a30'; c.lineWidth = 0.014; c.stroke();
      L(c, [[x + k*i*0.035 - r*0.9, y + 0.01], [x + k*i*0.035, y + 0.065, x + k*i*0.035 + r*0.9, y + 0.01]], MET[trim][2], 0.022); }
    O(c, x, -1.76, 0.05, 0.05, M(c, trim, x - 0.05, x + 0.05), '#3a2408');
  }
  function cape(c, c1, c2, hem, tatter){
    const pts = [[-0.36, -1.82], [0.36, -1.82], [0.62, -1.2, 0.72, -0.1]];
    if (tatter) { for (let i = 0; i <= 10; i++) { const x = 0.72 - i*0.144; pts.push([x, i % 2 ? -0.24 - (i % 3)*0.05 : -0.02 - (i % 4)*0.02]); } } else pts.push([0.36, 0.04, 0, -0.04], [-0.36, -0.12, -0.72, -0.1]);
    pts.push([-0.72, -0.1], [-0.62, -1.2, -0.36, -1.82]); F(c, pts, grad(c, 0, -1.8, 0, 0, [c1, c1, c2]), '#1a0a18', 0.016);
    for (let i = -3; i <= 3; i++) if (i) L(c, [[i*0.07, -1.7], [i*0.19, -0.9, i*0.21 + 0.02, -0.16]], i % 2 ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.16)', 0.035);
    if (hem && !tatter) { L(c, [[-0.72, -0.13], [-0.36, -0.15, 0, -0.08], [0.36, -0.01, 0.72, -0.13]], hem, 0.035); }
  }

  // ═══════════ Supreme Commander — general of the host: white-gold plate, winged helm, sun tower-shield, war lance, banners ═══════════
  X.h_commander = (ctx, S, time, v) => {
    const br = Math.sin(time*1.4)*0.012;
    ground(ctx, S, '255,215,120', time, 1.3);
    [[-1.36, 2.5, '#2c4cb0'], [1.36, 2.5, '#2c4cb0'], [-0.98, 2.95, '#b02c30'], [0.98, 2.95, '#b02c30']].forEach(([x, h, col], i) => {
      put(ctx, part('cmd-flag' + i, S, [-0.12, -h - 0.16, 0.52, 0.04], c => { const d = x < 0 ? -1 : 1; c.fillStyle = M(c, 'gold', -0.03, 0.03); c.fillRect(-0.022, -h, 0.044, h); O(c, 0, -h - 0.05, 0.05, 0.07, M(c, 'gold', -0.05, 0.05), '#3a2408');
        F(c, [[0.02, -h + 0.04], [0.42, -h + 0.04], [0.4, -h + 0.42, 0.44, -h + 0.82], [0.22, -h + 0.68], [0.02, -h + 0.82]], grad(c, 0, 0, 0.44, 0, [col, col, '#14102a']), '#e8c25c', 0.022);
        for (let k = 0; k < 8; k++) L(c, [[0.21, -h + 0.34], [0.21 + Math.cos(k*TAU/8)*(k % 2 ? 0.09 : 0.14), -h + 0.34 + Math.sin(k*TAU/8)*(k % 2 ? 0.09 : 0.14)]], '#ffe79a', 0.026); O(c, 0.21, -h + 0.34, 0.055, 0.055, '#ffe79a', '#7a5010'); }), S, x, 0, Math.sin(time*1.3 + i*1.7)*0.018);
    });
    glow(ctx, S, 0, -1.7, 1.7, '255,220,140', 0.5);
    put(ctx, part('cmd-halo', S, [-0.82, -0.82, 0.82, 0.82], c => { for (let k = 0; k < 24; k++) { const a = k/24*TAU, r = k % 2 ? 0.62 : 0.78; F(c, [[Math.cos(a - 0.07)*0.44, Math.sin(a - 0.07)*0.44], [Math.cos(a)*r, Math.sin(a)*r], [Math.cos(a + 0.07)*0.44, Math.sin(a + 0.07)*0.44]], '#ffe29a'); }
      c.beginPath(); c.arc(0, 0, 0.47, 0, TAU); c.strokeStyle = '#ffd468'; c.lineWidth = 0.075; c.stroke(); c.beginPath(); c.arc(0, 0, 0.39, 0, TAU); c.strokeStyle = '#fff3c0'; c.lineWidth = 0.022; c.stroke(); }, { light: 0, lw: 0.012, ol: '#8a5a14' }), S, 0, -2.0, time*0.08);
    const w = wing(S, 'white'), fl = Math.sin(time*1.5)*0.045;
    pair(ctx, w, S, 0.2, -1.36, 0.6 + fl*0.6, 0.55); pair(ctx, w, S, 0.2, -1.68, -0.26 - fl, 0.78);
    put(ctx, part('cmd-cape', S, [-0.76, -1.9, 0.76, 0.1], c => cape(c, '#2c4cb0', '#141c58', '#e8c25c')), S, 0, br, Math.sin(time*1.1)*0.012);
    put(ctx, part('cmd-body', S, [-0.86, -2.56, 0.86, 0.06], c => {
      legs(c, 'steel', 'gold'); tassets(c, 'steel', 'gold');
      F(c, [[-0.15, -1.06], [0.15, -1.06], [0.2, -0.52], [0, -0.4], [-0.2, -0.52]], grad(c, -0.2, 0, 0.2, 0, ['#1c2c78', '#3c60d0', '#1c2c78']), '#e8c25c', 0.022); O(c, 0, -0.74, 0.075, 0.075, M(c, 'gold', -0.08, 0.08), '#3a2408');   // tabard
      cuirass(c, 'gold', 'steel');
      limb(c, [[0.46, -1.6], [0.66, -1.34], [0.74, -1.56]], 0.17, '#b4bedd'); limb(c, [[-0.46, -1.6], [-0.66, -1.3], [-0.68, -1.14]], 0.17, '#b4bedd');
      O(c, 0.745, -1.6, 0.095, 0.1, M(c, 'gold', 0.65, 0.84), '#3a2408');                                                     // gauntlet
      pauldron(c, -1, 'gold', 'steel'); pauldron(c, 1, 'gold', 'steel');
      F(c, [[0, -2.34], [-0.34, -2.46, -0.46, -2.14], [-0.52, -1.92, -0.4, -1.8], [-0.34, -2.1, -0.12, -2.16]], grad(c, -0.5, -2.4, 0, -2.1, ['#ff5a4a', '#8a1420']), '#3a0810');   // plume
      F(c, [[-0.19, -1.92], [-0.2, -2.1], [-0.18, -2.3, 0, -2.32], [0.18, -2.3, 0.2, -2.1], [0.19, -1.92], [0.07, -1.84], [0, -1.9], [-0.07, -1.84]], M(c, 'gold', -0.2, 0.2), '#3a2408', 0.016);   // helm
      F(c, [[-0.13, -2.1], [0.13, -2.1], [0.11, -2.04], [0.03, -2.04], [0.025, -1.93], [-0.025, -1.93], [-0.03, -2.04], [-0.11, -2.04]], '#140c24');
      L(c, [[0, -2.31], [0, -2.13]], '#fff2b8', 0.022);
      for (const k of [-1, 1]) for (let i = 0; i < 4; i++) feather(c, k*0.17, -2.12 + i*0.03, k < 0 ? Math.PI + 0.95 - i*0.24 : -0.95 + i*0.24, 0.3 - i*0.045, 0.085, '#ffffff', '#6a78b4');
    }), S, 0, br);
    // lance
    put(ctx, part('cmd-lance', S, [-0.24, -2.0, 0.55, 1.45], c => { c.fillStyle = M(c, 'gold', -0.03, 0.03); c.fillRect(-0.028, -1.45, 0.056, 2.8);
      F(c, [[0.03, -1.3], [0.48, -1.2], [0.28, -1.08], [0.5, -0.94], [0.03, -0.9]], grad(c, 0, 0, 0.5, 0, ['#2c4cb0', '#4a70e0']), '#e8c25c', 0.02);
      F(c, [[0, -1.96], [0.11, -1.68], [0.035, -1.44], [-0.035, -1.44], [-0.11, -1.68]], M(c, 'steel', -0.11, 0.11), '#2a2040'); L(c, [[0, -1.92], [0, -1.48]], '#8ab4ff', 0.018);
      F(c, [[-0.2, -1.5], [-0.06, -1.47], [0, -1.4], [0.06, -1.47], [0.2, -1.5], [0.12, -1.38], [0, -1.34], [-0.12, -1.38]], M(c, 'gold', -0.2, 0.2), '#3a2408'); O(c, 0, 1.36, 0.05, 0.06, M(c, 'gold', -0.05, 0.05), '#3a2408'); }), S, 0.75, -1.56 + br, 0.04);
    // tower shield with the sun
    put(ctx, part('cmd-shield', S, [-0.42, -0.62, 0.42, 0.7], c => { const sh = k => [[0, -0.56*k], [0.34*k, -0.54*k, 0.38*k, -0.4*k], [0.4*k, 0.18*k, 0, 0.64*k], [-0.4*k, 0.18*k, -0.38*k, -0.4*k], [-0.34*k, -0.54*k, 0, -0.56*k]];
      F(c, sh(1), M(c, 'gold', -0.4, 0.4), '#3a2408', 0.02); F(c, sh(0.82), grad(c, -0.3, -0.4, 0.3, 0.4, ['#ffffff', '#c8d4f4', '#8090c8']), '#7a5010', 0.016);
      for (let k = 0; k < 16; k++) { const a = k/16*TAU, r = k % 2 ? 0.2 : 0.31; F(c, [[Math.cos(a - 0.14)*0.11, -0.04 + Math.sin(a - 0.14)*0.11], [Math.cos(a)*r, -0.04 + Math.sin(a)*r], [Math.cos(a + 0.14)*0.11, -0.04 + Math.sin(a + 0.14)*0.11]], '#e0ac3a', '#7a5010', 0.008); }
      O(c, 0, -0.04, 0.12, 0.12, M(c, 'gold', -0.12, 0.12), '#7a5010'); O(c, 0, -0.04, 0.055, 0.055, '#3a6ae0', '#14204a');
      for (const [x, y] of [[-0.3, -0.42], [0.3, -0.42], [-0.24, 0.18], [0.24, 0.18], [0, 0.52]]) O(c, x, y, 0.024, 0.024, '#fff2b8', '#7a5010', 0.008); }), S, -0.72, -1.02 + br, -0.05 + Math.sin(time*0.9)*0.015);
    glow(ctx, S, 0, -2.07 + br, 0.19, '150,210,255', 0.95); glow(ctx, S, -0.72, -1.06 + br, 0.34, '255,235,170', 0.25 + 0.2*Math.sin(time*2));
    // lightning on the lance head
    const tx = 0.75 + 0.075, ty = -3.28 + br; glow(ctx, S, tx - 0.02, ty, 0.42, '170,210,255', 0.75 + 0.25*Math.sin(time*5));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(200,228,255,0.85)'; ctx.lineWidth = S*0.014; for (let n = 0; n < 2; n++) { ctx.beginPath(); let x = tx - 0.02, y = ty + 0.05; ctx.moveTo(x*S, y*S); for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5)*0.24; y += 0.11; ctx.lineTo(x*S, y*S); } ctx.stroke(); } ctx.restore();
    motes(ctx, S, time, '255,232,160', 14, 1.2, 2.4);
  };

  // ═══════════ Ares — war made flesh: black-bronze plate over bare arms, a burning crest, hoplon, a spear still hot ═══════════
  X.h_ares = (ctx, S, time, v) => {
    const br = Math.sin(time*1.8)*0.014, heat = 0.6 + 0.4*Math.sin(time*3.3);
    ground(ctx, S, '255,90,40', time, 1.25);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = i*0.9 + 0.35, ex = Math.cos(a)*1.25, ey = Math.sin(a)*0.27;                  // the ground splits and glows
      ctx.strokeStyle = `rgba(255,${90 + i*12},30,${0.35 + 0.4*heat})`; ctx.lineWidth = S*0.022; ctx.beginPath(); ctx.moveTo(ex*0.28*S, ey*0.28*S); ctx.lineTo((ex*0.6 + 0.08)*S, (ey*0.6 - 0.02)*S); ctx.lineTo(ex*S, ey*S); ctx.stroke(); } ctx.restore();
    glow(ctx, S, 0, -1.4, 1.8, '255,70,30', 0.45 + 0.1*heat);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) { const x = (i - 5)*0.19, h = 1.5 + 0.7*Math.sin(time*2.4 + i*1.9) + (i % 3)*0.2, sway = Math.sin(time*3 + i)*0.12;            // war-fire behind
      const g = ctx.createLinearGradient(0, -0.05*S, 0, -h*S*1.1); g.addColorStop(0, `rgba(255,${60 + (i % 3)*34},20,0.3)`); g.addColorStop(1, 'rgba(255,60,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo((x - 0.17)*S, -0.05*S); ctx.quadraticCurveTo((x - 0.1 + sway)*S, -h*0.6*S, (x + sway)*S, -h*S*1.1); ctx.quadraticCurveTo((x + 0.14)*S, -h*0.55*S, (x + 0.17)*S, -0.05*S); ctx.fill(); } ctx.restore();
    put(ctx, part('ares-cape', S, [-0.8, -1.9, 0.8, 0.1], c => cape(c, '#a8141c', '#3a040c', null, true)), S, 0, br, Math.sin(time*1.5)*0.02, 1.08, 1);
    put(ctx, part('ares-body', S, [-0.95, -2.3, 0.95, 0.06], c => {
      legs(c, 'dark', 'bronze');
      for (let i = 0; i < 9; i++) { const x = -0.32 + i*0.08; F(c, [[x - 0.042, -1.1], [x + 0.042, -1.1], [x + 0.055 + x*0.22, -0.72], [x - 0.055 + x*0.22, -0.72]], i % 2 ? '#5a1418' : '#7a1c1c', '#240408', 0.01); O(c, x + x*0.2, -0.76, 0.022, 0.022, M(c, 'bronze', x - 0.03, x + 0.03)); }   // leather strips
      cuirass(c, 'dark', 'bronze');
      L(c, [[-0.3, -1.66], [-0.1, -1.56, 0, -1.6], [0.1, -1.56, 0.3, -1.66]], MET.bronze[2], 0.028); for (const [x, y] of [[-0.12, -1.3], [0.12, -1.3], [-0.11, -1.2], [0.11, -1.2]]) O(c, x, y, 0.05, 0.035, 'rgba(240,176,112,0.28)');
      const skin = '#c88a64';
      limb(c, [[0.5, -1.56], [0.72, -1.28], [0.74, -1.44]], 0.21, skin); limb(c, [[-0.5, -1.56], [-0.72, -1.28], [-0.7, -1.08]], 0.21, skin);
      for (const k of [-1, 1]) limb(c, k > 0 ? [[0.725, -1.33], [0.74, -1.43]] : [[-0.715, -1.21], [-0.7, -1.1]], 0.23, '#8a4a22');
      O(c, 0.745, -1.52, 0.11, 0.115, skin, '#4a2010');
      pauldron(c, -1, 'dark', 'bronze', true); pauldron(c, 1, 'dark', 'bronze', true);
      // Corinthian helm, the whole face in shadow
      F(c, [[-0.2, -1.88], [-0.23, -2.12], [-0.2, -2.3, 0, -2.31], [0.2, -2.3, 0.23, -2.12], [0.2, -1.88], [0.08, -1.82], [0.05, -1.96], [-0.05, -1.96], [-0.08, -1.82]], M(c, 'bronze', -0.23, 0.23), '#2a0e06', 0.018);
      F(c, [[-0.16, -2.11], [-0.03, -2.07], [0, -2.1], [0.03, -2.07], [0.16, -2.11], [0.12, -2.02], [0.04, -2.02], [0.03, -1.9], [-0.03, -1.9], [-0.04, -2.02], [-0.12, -2.02]], '#160408');
      L(c, [[0, -2.3], [0, -2.11]], MET.bronze[2], 0.03); L(c, [[-0.19, -2.17], [0, -2.12, 0.19, -2.17]], '#3a1808', 0.02);
    }), S, 0, br);
    put(ctx, part('ares-crest', S, [-0.62, -0.5, 0.62, 0.36], c => { F(c, [[-0.5, 0.3], [-0.62, -0.3, -0.18, -0.44], [0.2, -0.56, 0.52, -0.16], [0.6, 0.02, 0.56, 0.3], [0.4, -0.02, 0.2, -0.1], [0, -0.17, -0.2, -0.1], [-0.42, 0, -0.5, 0.3]], grad(c, 0, -0.45, 0, 0.3, ['#ff7a40', '#d81c20', '#6a0410']), '#2a0408', 0.018);
      for (let i = -6; i <= 6; i++) L(c, [[i*0.035, -0.11], [i*0.075, -0.3, i*0.088, -0.36 + i*i*0.006]], 'rgba(60,0,8,0.55)', 0.014); c.fillStyle = M(c, 'bronze', -0.16, 0.16); c.fillRect(-0.16, -0.13, 0.32, 0.07); }), S, 0, -2.26 + br, Math.sin(time*2.6)*0.025);
    // spear
    put(ctx, part('ares-spear', S, [-0.2, -2.0, 0.2, 1.5], c => { c.fillStyle = grad(c, -0.035, 0, 0.035, 0, ['#2a1408', '#8a5a30', '#2a1408']); c.fillRect(-0.034, -1.42, 0.068, 2.86);
      F(c, [[0, -1.98], [0.13, -1.66], [0.05, -1.4], [-0.05, -1.4], [-0.13, -1.66]], M(c, 'steel', -0.13, 0.13), '#2a1010'); L(c, [[0, -1.9], [0, -1.46]], '#ff8a3a', 0.03);
      for (const y of [-1.4, -1.3, 0.1]) { c.fillStyle = M(c, 'bronze', -0.06, 0.06); c.fillRect(-0.055, y, 0.11, 0.055); } L(c, [[-0.05, -1.28], [-0.17, -1.12, -0.13, -0.9]], '#c81820', 0.04); L(c, [[0.05, -1.28], [0.16, -1.1, 0.12, -0.96]], '#c81820', 0.035); }), S, 0.76, -1.5 + br, 0.09);
    glow(ctx, S, 0.93, -3.2 + br, 0.5, '255,120,30', 0.6 + 0.3*heat);
    // hoplon
    put(ctx, part('ares-shield', S, [-0.52, -0.52, 0.52, 0.52], c => { O(c, 0, 0, 0.48, 0.48, M(c, 'bronze', -0.48, 0.48), '#2a0e06', 0.02); O(c, 0, 0, 0.39, 0.39, grad(c, -0.3, -0.3, 0.3, 0.3, ['#4a3c5c', '#1c1428', '#0e0a16']), '#f0b070', 0.02);
      F(c, [[0, -0.3], [0.25, 0.26], [0.13, 0.26], [0, -0.05], [-0.13, 0.26], [-0.25, 0.26]], grad(c, 0, -0.3, 0, 0.26, ['#ff6a4a', '#a00c18']), '#2a0408', 0.016);
      for (let k = 0; k < 14; k++) { const a = k/14*TAU; O(c, Math.cos(a)*0.435, Math.sin(a)*0.435, 0.022, 0.022, '#ffd0a0', '#4a2010', 0.008); }
      L(c, [[-0.3, -0.16], [-0.18, -0.05], [-0.26, 0.08]], 'rgba(255,200,160,0.7)', 0.014); L(c, [[0.2, 0.3], [0.28, 0.16]], 'rgba(255,200,160,0.6)', 0.012); }), S, -0.72, -1.04 + br, -0.08);
    glow(ctx, S, -0.07, -2.06 + br, 0.11, '255,60,30', 0.7 + 0.3*heat); glow(ctx, S, 0.07, -2.06 + br, 0.11, '255,60,30', 0.7 + 0.3*heat);
    motes(ctx, S, time, '255,150,50', 26, 1.3, 2.9, 0.028, 0.34);
  };

  // ═══════════ Hermes — never lands: a storm-blue cloak streaming, winged helm and sandals, the caduceus, letters that follow him ═══════════
  X.h_hermes = (ctx, S, time, v) => {
    const bob = -0.3 + Math.sin(time*2.2)*0.07, flap = Math.sin(time*9)*0.3;
    ground(ctx, S, '150,200,255', time*2, 0.95);
    glow(ctx, S, 0, -1.5 + bob, 1.6, '130,180,255', 0.45);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const t = (time*0.9 + i*0.37) % 1, y = -0.45 - i*0.33 + bob; ctx.strokeStyle = `rgba(190,225,255,${0.5*Math.sin(t*Math.PI)})`; ctx.lineWidth = S*0.022;   // wind
      ctx.beginPath(); ctx.moveTo((1.5 - t*3)*S, y*S); ctx.quadraticCurveTo((1.1 - t*3)*S, (y - 0.09)*S, (0.65 - t*3)*S, (y + 0.02)*S); ctx.stroke(); } ctx.restore();
    put(ctx, part('herm-cloak', S, [-1.75, -0.34, 0.34, 1.2], c => { F(c, [[0.24, -0.04], [-0.2, -0.3, -0.75, -0.08], [-1.2, 0.12, -1.7, -0.02], [-1.42, 0.3], [-1.66, 0.55], [-1.2, 0.62], [-1.34, 1.0], [-0.8, 0.82, -0.52, 1.12], [-0.36, 0.6, 0.06, 0.34]], grad(c, 0.2, 0, -1.6, 0.6, ['#3a6ae0', '#1c348c', '#0e1850']), '#0a0c2a', 0.018);
      for (const [a, b, d] of [[0.05, -1.45, 0.06], [0.14, -1.5, 0.42], [0.18, -1.1, 0.72]]) L(c, [[0.1, a], [-0.6, a - 0.1, b, d]], 'rgba(150,190,255,0.35)', 0.04);
      L(c, [[0.24, -0.04], [-0.2, -0.3, -0.75, -0.08], [-1.2, 0.12, -1.7, -0.02]], '#e8c25c', 0.04); }), S, 0.05, -1.74 + bob, Math.sin(time*3)*0.05, 1, 1 + Math.sin(time*4.2)*0.07);
    const winglet = part('herm-wing', S, [-0.05, -0.34, 0.66, 0.26], c => { for (let i = 4; i >= 0; i--) feather(c, i*0.02, -i*0.005, -0.62 + i*0.22, 0.58 - i*0.055, 0.13, grad(c, 0, 0, 0.6, 0, ['#ffffff', '#cfe0ff']), '#5866a8'); O(c, 0.02, 0.01, 0.06, 0.05, M(c, 'gold', -0.04, 0.08), '#3a2408'); }, { light: 0 });
    put(ctx, part('herm-body', S, [-0.85, -2.45, 0.85, 0.08], c => {
      const skin = '#e8b890';
      limb(c, [[0.1, -1.04], [0.34, -0.66], [0.14, -0.36]], 0.19, skin); limb(c, [[-0.1, -1.04], [-0.18, -0.56], [-0.27, -0.08]], 0.19, skin);    // one knee drawn up
      for (const [a, b] of [[[0.2, -0.45], [0.13, -0.33]], [[-0.24, -0.22], [-0.275, -0.07]]]) limb(c, [a, b], 0.19, '#c8942c');
      for (const [x, y] of [[0.12, -0.31], [-0.28, -0.05]]) F(c, [[x - 0.09, y - 0.02], [x + 0.1, y - 0.04], [x + 0.14, y + 0.07], [x - 0.08, y + 0.08]], M(c, 'gold', x - 0.1, x + 0.14), '#3a2408');
      F(c, [[-0.24, -1.2], [0.24, -1.2], [0.4, -0.86], [0.2, -0.82], [0.12, -0.9], [-0.04, -0.78], [-0.34, -0.84]], grad(c, 0, -1.2, 0, -0.8, ['#ffffff', '#c4cce8']), '#3a3a6a');                            // short tunic
      L(c, [[-0.34, -0.85], [-0.04, -0.79], [0.12, -0.9], [0.2, -0.83], [0.4, -0.87]], '#e0ac3a', 0.035);
      F(c, [[-0.34, -1.74], [0, -1.86, 0.34, -1.74], [0.22, -1.44, 0.21, -1.18], [-0.21, -1.18], [-0.22, -1.44, -0.34, -1.74]], grad(c, -0.3, 0, 0.3, 0, ['#c4cce8', '#ffffff', '#b8c0e0']), '#3a3a6a', 0.016);
      F(c, [[-0.34, -1.74], [-0.18, -1.8], [0.2, -1.22], [0.06, -1.18]], M(c, 'gold', -0.34, 0.2), '#3a2408'); F(c, [[-0.23, -1.23], [0.23, -1.23], [0.23, -1.12], [-0.23, -1.12]], M(c, 'gold', -0.23, 0.23), '#3a2408');   // baldric, belt
      limb(c, [[0.3, -1.68], [0.6, -1.56], [0.66, -1.84]], 0.14, skin); limb(c, [[-0.3, -1.68], [-0.56, -1.46], [-0.48, -1.2]], 0.14, skin); limb(c, [[0.62, -1.66], [0.655, -1.8]], 0.16, '#c8942c'); O(c, 0.665, -1.88, 0.08, 0.085, skin, '#5a3018');
      F(c, [[-0.42, -1.82], [-0.3, -1.88], [-0.2, -1.7], [-0.36, -1.66]], M(c, 'gold', -0.42, -0.2), '#3a2408'); O(c, -0.31, -1.77, 0.05, 0.05, '#3a6ae0', '#14204a');              // clasp
      O(c, 0, -1.99, 0.155, 0.18, skin, '#5a3018', 0.014);
      for (let i = 0; i < 9; i++) { const a = Math.PI*(0.86 + i*0.16); O(c, Math.cos(a)*0.155, -2.02 + Math.sin(a)*0.15, 0.062, 0.062, '#8a4a20', '#3a1808', 0.01); }      // curls
      for (const k of [-1, 1]) { L(c, [[k*0.095, -2.02], [k*0.03, -2.0]], '#4a2410', 0.018); O(c, k*0.062, -1.975, 0.022, 0.016, '#14204a'); } L(c, [[-0.05, -1.89], [0.01, -1.875, 0.07, -1.905]], '#8a3a30', 0.016);   // a smirk
      F(c, [[-0.18, -2.11], [-0.17, -2.31, 0, -2.32], [0.17, -2.31, 0.18, -2.11], [0, -2.17, -0.18, -2.11]], M(c, 'gold', -0.18, 0.18), '#3a2408', 0.016); O(c, 0, -2.13, 0.29, 0.045, M(c, 'gold', -0.29, 0.29), '#3a2408', 0.014);   // winged petasos
    }), S, 0, bob);
    for (const k of [-1, 1]) put(ctx, winglet, S, k*0.17, -2.23 + bob, k*(-0.25 - flap*0.25), k*0.62, 0.62);
    put(ctx, winglet, S, 0.18, -0.34 + bob, -0.4 - flap, 0.55, 0.55); put(ctx, winglet, S, -0.34, -0.07 + bob, 0.4 + flap, -0.55, 0.55);
    put(ctx, part('herm-caduceus', S, [-0.5, -1.62, 0.5, 0.82], c => { c.fillStyle = M(c, 'gold', -0.03, 0.03); c.fillRect(-0.028, -1.25, 0.056, 1.98); O(c, 0, 0.75, 0.045, 0.055, M(c, 'gold', -0.05, 0.05), '#3a2408');
      for (const k of [-1, 1]) { const pts = []; for (let i = 0; i <= 26; i++) { const t = i/26; pts.push([k*Math.sin(t*Math.PI*3.1)*0.15*(1 - t*0.25), 0.05 - t*1.14]); } pts.push([k*0.17, -1.17], [k*0.1, -1.24]); L(c, pts, '#0e3a2a', 0.078); L(c, pts, k < 0 ? '#3ac88a' : '#e0b83a', 0.052); O(c, k*0.1, -1.24, 0.05, 0.038, k < 0 ? '#3ac88a' : '#e0b83a', '#0e3a2a'); O(c, k*0.11, -1.25, 0.012, 0.012, '#ff3030'); }
      for (const k of [-1, 1]) for (let i = 3; i >= 0; i--) feather(c, 0, -1.34 - i*0.01, k < 0 ? Math.PI + 0.75 - i*0.2 : -0.75 + i*0.2, 0.46 - i*0.06, 0.12, '#ffffff', '#5866a8'); O(c, 0, -1.4, 0.085, 0.085, '#bfe4ff', '#2a4a8a'); }, {}), S, 0.67, -1.88 + bob, 0.1, 0.8);
    glow(ctx, S, 0.78, -2.99 + bob, 0.4, '160,215,255', 0.8 + 0.2*Math.sin(time*6));
    for (let k = 0; k < 6; k++) { const a = time*0.9 + k*TAU/6, x = Math.cos(a)*1.15, y = -1.35 + Math.sin(a)*0.4 + Math.sin(time*2 + k)*0.08;                               // letters in orbit
      put(ctx, part('herm-letter', S, [-0.17, -0.12, 0.17, 0.12], c => { F(c, [[-0.15, -0.1], [0.15, -0.1], [0.15, 0.1], [-0.15, 0.1]], '#fbf4dc', '#8a6a30'); L(c, [[-0.15, -0.1], [0, 0.015], [0.15, -0.1]], '#b09050', 0.014); O(c, 0, 0.02, 0.028, 0.028, '#c02030', '#5a0810', 0.008); }), S, x, y + bob*0.5, Math.sin(a)*0.35, 0.82 + Math.sin(a)*0.16); }
    motes(ctx, S, time, '190,225,255', 16, 1.1, 2.6, 0.02, 0.5);
  };

  // ═══════════ Grand Inquisitor — a tower of crimson under a mitre, no face, seven swords of judgement hanging behind ═══════════
  X.h_inquisitor = (ctx, S, time, v) => {
    const br = Math.sin(time*0.9)*0.014;
    ground(ctx, S, '255,200,110', time*0.6, 1.25);
    glow(ctx, S, 0, -1.7, 1.75, '255,190,120', 0.38);
    const sword = part('inq-sword', S, [-0.2, -0.5, 0.2, 0.78], c => { F(c, [[-0.055, -0.14], [0.055, -0.14], [0.045, 0.52], [0, 0.72], [-0.045, 0.52]], M(c, 'steel', -0.055, 0.055), '#2a2040'); L(c, [[0, -0.08], [0, 0.56]], '#8a1420', 0.018);
      F(c, [[-0.17, -0.2], [0.17, -0.2], [0.13, -0.12], [0, -0.09], [-0.13, -0.12]], M(c, 'gold', -0.17, 0.17), '#3a2408'); c.fillStyle = '#4a0c18'; c.fillRect(-0.028, -0.4, 0.056, 0.2); O(c, 0, -0.43, 0.05, 0.05, M(c, 'gold', -0.05, 0.05), '#3a2408'); });
    for (let i = 0; i < 7; i++) { const a = -Math.PI/2 + (i - 3)*0.43, x = Math.cos(a)*1.25, y = -1.72 + Math.sin(a)*1.02 + Math.sin(time*1.2 + i*1.4)*0.045; glow(ctx, S, x, y + 0.2, 0.3, '255,210,130', 0.4); put(ctx, sword, S, x, y, -(i - 3)*0.11, 0.9 - Math.abs(i - 3)*0.04); }
    put(ctx, part('inq-body', S, [-1.05, -2.32, 1.05, 0.08], c => {
      F(c, [[-0.44, -1.76], [0.44, -1.76], [0.62, -1.0, 0.98, 0], [0.5, 0.06, 0, 0], [-0.5, 0.06, -0.98, 0], [-0.62, -1.0, -0.44, -1.76]], grad(c, -0.9, 0, 0.9, 0, ['#3a0610', '#8a1020', '#c42434', '#8a1020', '#340610']), '#1a0208', 0.018);    // outer robe
      for (const k of [-1, 1]) for (const [a, b] of [[0.3, 0.52], [0.4, 0.78]]) L(c, [[k*a*0.8, -1.4], [k*a, -0.8, k*b, -0.06]], 'rgba(30,0,8,0.5)', 0.045);
      F(c, [[-0.24, -1.6], [0.24, -1.6], [0.34, 0], [-0.34, 0]], grad(c, -0.34, 0, 0.34, 0, ['#c8bc9c', '#fffaea', '#c0b494']), '#4a3a18', 0.016);                                                                          // white alb
      for (const k of [-1, 1]) { F(c, [[k*0.12, -1.64], [k*0.26, -1.64], [k*0.36, -0.14], [k*0.2, -0.14]], M(c, 'gold', k*0.12, k*0.36), '#4a2c08'); for (let i = 0; i < 4; i++) { const y = -1.38 + i*0.32, x = k*(0.195 + i*0.024); L(c, [[x, y - 0.06], [x, y + 0.06]], '#8a1020', 0.03); L(c, [[x - 0.045, y - 0.02], [x + 0.045, y - 0.02]], '#8a1020', 0.03); }
        F(c, [[k*0.19, -0.14], [k*0.37, -0.14], [k*0.39, -0.02], [k*0.17, -0.02]], '#8a1020', '#e0ac3a', 0.016); }
      L(c, [[-0.97, -0.03], [-0.5, 0.03, 0, -0.03], [0.5, 0.03, 0.97, -0.03]], '#e0ac3a', 0.04);
      for (const k of [-1, 1]) { F(c, [[k*0.36, -1.72], [k*0.8, -1.3, k*0.82, -0.78], [k*0.56, -0.74], [k*0.44, -1.1, k*0.24, -1.36]], grad(c, k*0.2, 0, k*0.84, 0, ['#5a0a16', '#a81c2c', '#4a0812']), '#1a0208', 0.016); L(c, [[k*0.82, -0.79], [k*0.56, -0.75]], '#e0ac3a', 0.055); O(c, k*0.68, -0.68, 0.085, 0.09, '#1c1018', '#e0ac3a', 0.014); }   // wide sleeves, black gloves
      // spiked mantle
      F(c, [[-0.66, -1.5], [-0.58, -1.86], [-0.38, -1.8], [-0.2, -1.92], [0.2, -1.92], [0.38, -1.8], [0.58, -1.86], [0.66, -1.5], [0.42, -1.56], [0.3, -1.38], [0.14, -1.52], [0, -1.3], [-0.14, -1.52], [-0.3, -1.38], [-0.42, -1.56]], grad(c, -0.6, 0, 0.6, 0, ['#140c1c', '#3a2c50', '#120a1a']), '#e0ac3a', 0.026);
      O(c, 0, -1.56, 0.085, 0.085, M(c, 'gold', -0.09, 0.09), '#3a2408'); O(c, 0, -1.56, 0.045, 0.045, '#d81c30', '#4a0008');
      // hood: nothing inside
      F(c, [[-0.27, -1.78], [-0.32, -2.2, 0, -2.27], [0.32, -2.2, 0.27, -1.78], [0, -1.68, -0.27, -1.78]], grad(c, -0.3, 0, 0.3, 0, ['#4a0812', '#a01828', '#440810']), '#1a0208', 0.018);
      O(c, 0, -1.93, 0.17, 0.21, '#070309', '#e0ac3a', 0.022);
    }), S, 0, br);
    put(ctx, part('inq-mitre', S, [-0.32, -0.82, 0.32, 0.06], c => { F(c, [[-0.21, 0], [-0.27, -0.34], [-0.17, -0.6, 0, -0.76], [0.17, -0.6, 0.27, -0.34], [0.21, 0], [0, -0.05, -0.21, 0]], grad(c, -0.27, 0, 0.27, 0, ['#c8bc9c', '#fffaea', '#b8ac8c']), '#4a3a18', 0.018);
      F(c, [[-0.045, -0.72], [0.045, -0.72], [0.055, -0.03], [-0.055, -0.03]], M(c, 'gold', -0.06, 0.06), '#4a2c08'); F(c, [[-0.23, -0.14], [0.23, -0.14], [0.21, 0], [0, -0.05], [-0.21, 0]], M(c, 'gold', -0.23, 0.23), '#4a2c08'); F(c, [[-0.19, -0.42], [0.19, -0.42], [0.18, -0.35], [-0.18, -0.35]], M(c, 'gold', -0.19, 0.19), '#4a2c08');
      F(c, [[0, -0.47], [0.07, -0.385], [0, -0.3], [-0.07, -0.385]], '#d81c30', '#4a0008', 0.012); }), S, 0, -2.16 + br);
    const blink = Math.sin(time*0.7) > 0.97 ? 0.15 : 1; glow(ctx, S, -0.065, -1.95 + br, 0.11, '200,235,255', blink); glow(ctx, S, 0.065, -1.95 + br, 0.11, '200,235,255', blink);
    // the book of names
    const by = -1.0 + Math.sin(time*1.4)*0.05; glow(ctx, S, -0.82, by - 0.1, 0.6, '255,225,150', 0.4);
    put(ctx, part('inq-book', S, [-0.56, -0.34, 0.56, 0.34], c => { F(c, [[-0.52, -0.22], [0, -0.14], [0.52, -0.22], [0.52, 0.24], [0, 0.32], [-0.52, 0.24]], grad(c, -0.5, 0, 0.5, 0, ['#2a0c10', '#6a1c20', '#2a0c10']), '#e0ac3a', 0.024);
      for (const k of [-1, 1]) { F(c, [[0, -0.18], [k*0.22, -0.3, k*0.47, -0.25], [k*0.47, 0.18], [k*0.22, 0.14, 0, 0.26]], grad(c, 0, 0, k*0.47, 0, ['#c8b890', '#fff8e0', '#e8dcb8']), '#6a4a18', 0.012); for (let i = 0; i < 7; i++) L(c, [[k*0.06, -0.14 + i*0.05], [k*(0.4 - (i % 3)*0.06), -0.18 + i*0.05]], 'rgba(90,50,20,0.7)', 0.013); }
      L(c, [[0, -0.18], [0, 0.27]], '#6a4a18', 0.014); }), S, -0.84, by, -0.14);
    // censer on its chain
    const sw = Math.sin(time*1.6)*0.42, hx = 0.69, hy = -0.66 + br, cx = hx + Math.sin(sw)*0.52, cy = hy + Math.cos(sw)*0.52;
    ctx.save(); ctx.strokeStyle = '#d8a840'; ctx.lineWidth = S*0.014; for (const o of [-0.07, 0, 0.07]) { ctx.beginPath(); ctx.moveTo(hx*S, hy*S); ctx.lineTo((cx + o*Math.cos(sw))*S, (cy - o*Math.sin(sw))*S); ctx.stroke(); } ctx.restore();
    put(ctx, part('inq-censer', S, [-0.2, -0.12, 0.2, 0.32], c => { F(c, [[-0.07, -0.06], [0.07, -0.06], [0.16, 0.08], [-0.16, 0.08]], M(c, 'gold', -0.16, 0.16), '#3a2408'); O(c, 0, 0.14, 0.17, 0.11, M(c, 'gold', -0.17, 0.17), '#3a2408'); F(c, [[-0.06, 0.23], [0.06, 0.23], [0.1, 0.3], [-0.1, 0.3]], M(c, 'gold', -0.1, 0.1), '#3a2408');
      for (let i = -2; i <= 2; i++) O(c, i*0.05, 0.04, 0.014, 0.022, '#ff7a20'); L(c, [[-0.16, 0.12], [0, 0.17, 0.16, 0.12]], '#7a4a10', 0.018); }), S, cx, cy, -sw);
    glow(ctx, S, cx, cy + 0.08, 0.34, '255,150,50', 0.75);
    ctx.save(); for (let i = 0; i < 9; i++) { const t = (time*0.45 + i/9) % 1; ctx.fillStyle = `rgba(210,200,230,${0.3*(1 - t)})`; ctx.beginPath(); ctx.arc((cx + Math.sin(i*2 + time)*0.1*t + t*0.16)*S, (cy - t*1.0)*S, (0.045 + t*0.13)*S, 0, TAU); ctx.fill(); } ctx.restore();
    // chains turning around the hem
    ctx.save(); ctx.strokeStyle = '#8a84a0'; ctx.lineWidth = S*0.022; for (let i = 0; i < 44; i++) { const a = i/44*TAU + time*0.35, x = Math.cos(a)*1.16, y = -0.3 + Math.sin(a)*0.27 + Math.sin(a*3 + time)*0.02; if (Math.sin(a) < -0.2 && Math.abs(x) < 0.8) continue; ctx.beginPath(); ctx.ellipse(x*S, y*S, S*0.048, S*0.026, i % 2 ? 0 : Math.PI/2, 0, TAU); ctx.stroke(); } ctx.restore();
    motes(ctx, S, time, '255,200,120', 12, 1.2, 2.6, 0.022, 0.14);
  };

  // ═══════════ Metatron — the Celestial Scribe: six wings, an indigo-and-white vestment, the cube of creation turning behind, a scroll without end ═══════════
  X.h_metatron = (ctx, S, time, v) => {
    const bob = -0.1 + Math.sin(time*1.1)*0.04;
    ground(ctx, S, '140,190,255', time, 1.2);
    glow(ctx, S, 0, -1.75, 1.85, '120,170,255', 0.45);
    put(ctx, part('meta-cube', S, [-1.56, -1.56, 1.56, 1.56], c => { const P = [[0, 0]]; for (const r of [0.66, 1.32]) for (let k = 0; k < 6; k++) P.push([Math.cos(k*TAU/6)*r, Math.sin(k*TAU/6)*r]);
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) L(c, [P[i], P[j]], 'rgba(150,200,255,0.42)', 0.009);
      for (const [x, y] of P) { c.beginPath(); c.arc(x, y, 0.2, 0, TAU); c.strokeStyle = '#b8dcff'; c.lineWidth = 0.022; c.stroke(); O(c, x, y, 0.045, 0.045, '#ffffff'); } }, { line: 0, light: 0 }), S, 0, -1.7, time*0.06, 0.95);
    const w = wing(S, 'silver'), fl = Math.sin(time*1.3)*0.04;
    pair(ctx, w, S, 0.16, -1.22 + bob, 0.82 + fl*0.5, 0.5); pair(ctx, w, S, 0.2, -1.5 + bob, 0.12 - fl*0.5, 0.72); pair(ctx, w, S, 0.2, -1.74 + bob, -0.6 - fl, 0.68);
    put(ctx, part('meta-body', S, [-0.92, -2.5, 0.92, 0.08], c => {
      F(c, [[-0.36, -1.76], [0.36, -1.76], [0.4, -0.9, 0.7, -0.06], [0.36, 0.06, 0, -0.02], [-0.36, 0.06, -0.7, -0.06], [-0.4, -0.9, -0.36, -1.76]], grad(c, -0.6, 0, 0.6, 0, ['#8890c0', '#e8ecff', '#ffffff', '#dce2fa', '#808abc']), '#2a2a5a', 0.018);
      for (const k of [-1, 1]) for (const [a, b] of [[0.2, 0.34], [0.28, 0.54]]) L(c, [[k*a*0.7, -1.3], [k*a, -0.7, k*b, -0.08]], 'rgba(70,80,160,0.35)', 0.035);
      F(c, [[-0.17, -1.72], [0.17, -1.72], [0.23, -0.02], [-0.23, -0.02]], grad(c, -0.23, 0, 0.23, 0, ['#141c5a', '#2c3ca0', '#141c5a']), '#e0ac3a', 0.026);
      for (let i = 0; i < 7; i++) { const y = -1.3 + i*0.18; L(c, [[-0.09, y], [0.02, y - 0.05], [0.09, y + 0.02]], '#ffe79a', 0.018); L(c, [[-0.02, y - 0.03], [-0.02, y + 0.07], [0.07, y + 0.06]], '#ffe79a', 0.016); O(c, i % 2 ? 0.08 : -0.08, y + 0.07, 0.014, 0.014, '#ffe79a'); }   // script down the stole
      L(c, [[-0.68, -0.09], [-0.36, 0.03, 0, -0.05], [0.36, 0.03, 0.68, -0.09]], '#e0ac3a', 0.04);
      for (const k of [-1, 1]) { F(c, [[k*0.3, -1.74], [k*0.64, -1.52, k*0.86, -1.02], [k*0.62, -0.94], [k*0.54, -1.24, k*0.22, -1.34]], grad(c, k*0.2, 0, k*0.86, 0, ['#b8c0e8', '#ffffff', '#9aa2d0']), '#2a2a5a', 0.016); L(c, [[k*0.86, -1.03], [k*0.62, -0.95]], '#e0ac3a', 0.055); O(c, k*0.76, -0.92, 0.07, 0.078, '#f0d8c8', '#6a4a40'); }
      F(c, [[-0.46, -1.68], [-0.2, -1.86], [0.2, -1.86], [0.46, -1.68], [0.2, -1.6], [0, -1.42], [-0.2, -1.6]], M(c, 'gold', -0.46, 0.46), '#4a2c08', 0.016); O(c, 0, -1.62, 0.06, 0.06, '#5a9aff', '#14307a');
      F(c, [[-0.3, -1.8], [-0.36, -2.12], [-0.16, -1.98], [0.16, -1.98], [0.36, -2.12], [0.3, -1.8], [0, -1.72]], grad(c, 0, -2.1, 0, -1.72, ['#3c50c0', '#141c5a']), '#e0ac3a', 0.024);                                    // high collar
      F(c, [[-0.19, -2.1], [-0.3, -1.6, -0.24, -1.4], [-0.11, -1.56], [-0.12, -1.9], [0.12, -1.9], [0.11, -1.56], [0.24, -1.4], [0.3, -1.6, 0.19, -2.1], [0, -2.26, -0.19, -2.1]], grad(c, -0.25, 0, 0.25, 0, ['#c8d0ee', '#ffffff', '#b8c0e4']), '#5a64a0', 0.012);   // silver hair
      O(c, 0, -2.0, 0.135, 0.17, '#f4ddd0', '#7a5448', 0.012);
      F(c, [[-0.14, -2.04], [-0.14, -2.19, 0, -2.2], [0.14, -2.19, 0.14, -2.04], [0.02, -2.12], [-0.06, -2.06]], '#e6ecff', '#5a64a0', 0.01);
      for (const k of [-1, 1]) L(c, [[k*0.085, -1.985], [k*0.03, -1.978]], '#4a4a80', 0.016); L(c, [[-0.028, -1.9], [0.028, -1.9]], '#a85a60', 0.014);
      F(c, [[-0.17, -2.14], [-0.19, -2.34], [-0.085, -2.25], [0, -2.46], [0.085, -2.25], [0.19, -2.34], [0.17, -2.14], [0, -2.18]], M(c, 'gold', -0.19, 0.19), '#4a2c08', 0.014); O(c, 0, -2.26, 0.035, 0.045, '#5a9aff', '#14307a');   // tall circlet
    }), S, 0, bob);
    glow(ctx, S, -0.055, -1.98 + bob, 0.09, '170,215,255', 0.95); glow(ctx, S, 0.055, -1.98 + bob, 0.09, '170,215,255', 0.95);
    // the scroll, unrolling from his left hand across to the floor
    put(ctx, part('meta-scroll', S, [-0.72, -0.16, 1.1, 1.06], c => { F(c, [[-0.56, 0], [0.04, -0.06], [0.14, 0.3, 0.06, 0.5], [0.02, 0.76, 0.5, 0.82], [0.62, 0.9], [0.5, 0.94], [-0.3, 0.94, -0.5, 0.56], [-0.62, 0.3, -0.56, 0]], grad(c, -0.6, 0, 0.3, 0.9, ['#fff8e0', '#efe0b0', '#c8ae70']), '#7a5a20', 0.014);
      for (let i = 0; i < 9; i++) { const y = 0.09 + i*0.085, x = -0.47 + i*i*0.0058; L(c, [[x, y], [x + 0.13, y - 0.012], [x + 0.2, y + 0.006]], 'rgba(60,40,110,0.75)', 0.018); L(c, [[x + 0.25, y - 0.008], [x + 0.4 - (i % 3)*0.05, y - 0.016]], 'rgba(60,40,110,0.75)', 0.018); }
      for (const [x, y, a] of [[-0.26, -0.03, -0.1], [0.62, 0.89, 0.2]]) { c.save(); c.translate(x, y); c.rotate(a); F(c, [[-0.36, -0.052], [0.36, -0.052], [0.36, 0.052], [-0.36, 0.052]], grad(c, 0, -0.05, 0, 0.05, ['#f8e8b8', '#c8a860', '#8a6a30']), '#4a3008', 0.012); for (const k of [-1, 1]) O(c, k*0.39, 0, 0.045, 0.072, M(c, 'gold', k*0.34, k*0.44), '#3a2408'); c.restore(); } }), S, -0.5, -0.94 + bob, 0, 1);
    // quill writing light
    const qx = 0.86 + Math.sin(time*2.1)*0.1, qy = -1.12 + Math.sin(time*3.3)*0.07 + bob;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(190,220,255,0.75)'; ctx.lineWidth = S*0.016; ctx.beginPath(); for (let k = 0; k < 34; k++) { const t = time - k*0.035, x = 0.86 + Math.sin(t*2.1)*0.1 + k*0.009 + Math.sin(t*9)*0.022, y = -1.12 + Math.sin(t*3.3)*0.07 + bob + Math.cos(t*7)*0.03; k ? ctx.lineTo(x*S, y*S) : ctx.moveTo(x*S, y*S); } ctx.stroke(); ctx.restore();
    put(ctx, part('meta-quill', S, [-0.08, -0.62, 0.34, 0.06], c => { for (let i = 0; i < 5; i++) feather(c, 0.05 + i*0.012, -0.12 - i*0.055, -1.32 + i*0.06, 0.4 - i*0.04, 0.12, grad(c, 0, 0, 0.4, 0, ['#ffffff', '#a8c8ff']), '#4a5aa0'); L(c, [[0, 0.02], [0.14, -0.42]], '#e0ac3a', 0.024); F(c, [[-0.01, 0.04], [0.03, -0.05], [0.055, -0.035]], '#2a2040'); }, { light: 0 }), S, qx - 0.04, qy, -0.2);
    glow(ctx, S, qx - 0.02, qy + 0.02, 0.16, '220,240,255', 1);
    for (let i = 0; i < 6; i++) { const a = time*0.45 + i*TAU/6, x = Math.cos(a)*1.24, y = -1.55 + Math.sin(a)*0.5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,228,255,${0.4 + 0.35*Math.sin(time*2 + i)})`; ctx.lineWidth = S*0.018; ctx.translate(x*S, y*S); ctx.beginPath();   // loose letters
      ctx.moveTo(-0.07*S, -0.05*S); ctx.lineTo((0.02 + (i % 3)*0.02)*S, -0.08*S); ctx.lineTo(0, 0.08*S); ctx.moveTo(-0.06*S, (0.01 + (i % 2)*0.03)*S); ctx.lineTo(0.07*S, 0); ctx.stroke(); ctx.restore(); }
    motes(ctx, S, time, '190,220,255', 16, 1.3, 2.8, 0.022, 0.16);
  };

  R.bossBox = { h_commander: [2.0, 3.5], h_ares: [1.45, 3.55], h_hermes: [1.75, 3.45], h_inquisitor: [1.45, 3.1], h_metatron: [2.0, 3.3] };
  R.bossKit = { part, put, pair, glow, ground, motes, wing, F, O, L, grad, M, MET, limb, feather, legs, cuirass, tassets, pauldron, cape, ell, cacheSize: () => used };
})();
