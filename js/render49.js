// v2.35.0 — the hidden one of the Infinite Library: white pages and black ink, no face, four wings that do not match,
// dozens of great hands behind it, a body that will not keep one shape. Units inside the drawer: 1 = S, feet at (0,0), up is −y.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI, X = R.extra, K = R.bossKit, { glow, motes } = K;
  const Q = R.foeKit, { seg, eIn, eOut, lerp, fade, lit, glowDot, impact, cracks, pillar } = Q;
  const sin = Math.sin, cos = Math.cos;
  const h = (a, b = 0) => { const v = Math.sin(a*127.1 + b*311.7)*43758.5453; return v - Math.floor(v); };
  R.HEAVEN_BOSSES.push({ id: 'h_unwritten', vi: 'Vô Tự · Kẻ Chưa Được Viết', en: 'The Unwritten', zone: 5, el: 'dark', k: 1.3, mk: 2.3 });
  R.bossBox.h_unwritten = [2.6, 3.8];
  R.bossFrame.h_unwritten = { pl: 0.46, body: 1, mk: 2.3, face: 2.75, sink: 0.35, hw: 2.55, map: { near: 2000, z: 0.23, pan: 700, reach: 560 } };

  const path = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const stroke = (c, pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  const dot = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const qb = (a, b, c, t) => { const u = 1 - t; return [u*u*a[0] + 2*u*t*b[0] + t*t*c[0], u*u*a[1] + 2*u*t*b[1] + t*t*c[1]]; };
  // a brush stroke that thins to a point
  function brush(c, p0, cp, p1, w0, w1, col){ const A = [], B = [], N = 10; for (let i = 0; i <= N; i++) { const t = i/N, [x, y] = qb(p0, cp, p1, t), [ax, ay] = qb(p0, cp, p1, Math.max(0, t - 0.05)), [bx, by] = qb(p0, cp, p1, Math.min(1, t + 0.05)), d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay)/d, ny = (bx - ax)/d, w = lerp(w0, w1, t)/2; A.push([x + nx*w, y + ny*w]); B.unshift([x - nx*w, y - ny*w]); } path(c, A.concat(B)); c.fillStyle = col; c.fill(); }
  // one written page (marks = 0 leaves it blank)
  function leaf(c, x, y, w, len, a, paper, ink, marks, edge){ c.save(); c.translate(x, y); c.rotate(a); path(c, [[-w/2, 0], [w/2, 0], [w*0.56, len*0.86], [w*0.2, len], [0, len*0.9], [-w*0.25, len*1.04], [-w*0.54, len*0.84]]); c.fillStyle = paper; c.fill(); c.strokeStyle = edge; c.lineWidth = 0.014; c.stroke();
    c.strokeStyle = ink; c.lineWidth = 0.014; c.beginPath(); for (let i = 0; i < marks; i++) { const yy = len*(0.14 + i*0.68/Math.max(1, marks)); c.moveTo(-w*0.34, yy); c.lineTo(w*(0.06 + 0.3*h(x + i, y)), yy + 0.008); } c.stroke(); c.restore(); }
  // a great hand, wrist at (0,0), reaching up; curl 0..1
  function hand(c, s, curl, fill, line){
    c.lineJoin = 'round'; c.lineCap = 'round';
    const finger = (bx, by, a, len, w) => { const a1 = a + curl*0.55*Math.sign(a || 1)*-1, mx = bx + sin(a)*len*0.55, my = by - cos(a)*len*0.55, ex = mx + sin(a1 - curl*0.3)*len*0.5, ey = my - cos(a1 - curl*0.3)*len*(0.5 - curl*0.16);
      for (const [col, ww] of [[line, w + s*0.07], [fill, w]]) { c.strokeStyle = col; c.lineWidth = ww; c.beginPath(); c.moveTo(bx, by); c.lineTo(mx, my); c.stroke(); c.lineWidth = ww*0.72; c.beginPath(); c.moveTo(mx, my); c.lineTo(ex, ey); c.stroke(); } };
    finger(-s*0.3, -s*0.5, -1.15, s*0.62, s*0.19); finger(-s*0.24, -s*0.82, -0.4, s*0.86, s*0.17); finger(-s*0.08, -s*0.9, -0.1, s*1.0, s*0.17); finger(s*0.09, -s*0.89, 0.13, s*0.94, s*0.17); finger(s*0.24, -s*0.8, 0.42, s*0.76, s*0.15);
    path(c, [[-s*0.2, 0], [s*0.2, 0], [s*0.34, -s*0.5], [s*0.3, -s*0.86], [0, -s*0.98], [-s*0.3, -s*0.86], [-s*0.36, -s*0.46]]); c.fillStyle = fill; c.fill(); c.strokeStyle = line; c.lineWidth = s*0.035; c.stroke();
    c.beginPath(); c.moveTo(-s*0.14, -s*0.2); c.quadraticCurveTo(s*0.1, -s*0.45, -s*0.02, -s*0.74); c.stroke(); }

  X.h_unwritten = (ctx, S, time, v) => {
    const inv = v && v.fx && v.fx.inv, PAPER = inv ? '#191422' : '#f7f4ec', INK = inv ? '#f4f1fa' : '#0b0912', SOFT = inv ? '#3b3350' : '#cfc9bf';
    const bob = sin(time*0.9)*0.05;
    glow(ctx, S, 0, -2.2, 2.9, '255,255,255', inv ? 0.42 : 0.26);
    ctx.save(); ctx.scale(S, S); ctx.translate(0, bob); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // the blot it stands in front of
    { const n = 36, pts = []; for (let i = 0; i < n; i++) { const a = i/n*TAU, r = 1.45 + 0.28*sin(a*5 + time*0.7) + 0.2*sin(a*11 - time*1.3) + (i % 3 === 0 ? 0.22*h(i, 3) : 0); pts.push([cos(a)*r, -2.05 + sin(a)*r*0.92]); } path(ctx, pts); ctx.fillStyle = inv ? 'rgba(240,236,255,0.16)' : 'rgba(6,4,14,0.55)'; ctx.fill(); }
    // ---- the hands behind
    for (let ring = 0; ring < 2; ring++) { const n = ring ? 11 : 14, rad = ring ? 1.3 : 1.95, size = ring ? 0.3 : 0.42;
      for (let i = 0; i < n; i++) { const a = -PI - 0.42 + (i + (ring ? 0.5 : 0))/(n - (ring ? 0 : 1))*(PI + 0.84) + sin(time*0.5 + i*1.7 + ring)*0.035, r = rad + sin(time*0.8 + i*2.3)*0.07, cx = 0, cy = -2.15, x = cx + cos(a)*r*1.08, y = cy + sin(a)*r;
        const paper = (i + ring) % 2 === 0; brush(ctx, [cx + cos(a)*0.3, cy + sin(a)*0.3], [cx + cos(a + 0.22)*r*0.6, cy + sin(a + 0.22)*r*0.6], [x, y], 0.2, 0.09, paper ? SOFT : INK);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a + PI/2 + sin(time*0.7 + i)*0.14); hand(ctx, size, 0.5 + 0.5*sin(time*1.1 + i*0.9 + ring*2), paper ? PAPER : INK, paper ? INK : SOFT); ctx.restore(); } }
    // ---- four wings, none alike
    const flap = (root, k, amp, fn) => { ctx.save(); ctx.translate(root[0], root[1]); ctx.rotate(sin(time*1.15 + k*1.9)*amp); ctx.translate(-root[0], -root[1]); fn(); ctx.restore(); };
    // upper left: a great wing of pages
    flap([-0.4, -2.3], 0, 0.05, () => { const p0 = [-0.35, -2.3], cp = [-1.15, -4.25], p1 = [-2.6, -3.6];
      for (let row = 1; row >= 0; row--) for (let i = 0; i <= 13; i++) { const t = (i + row*0.5)/13.5, [x, y] = qb(p0, cp, p1, Math.min(1, t)), len = (row ? 1.35 : 0.72)*(0.55 + 0.6*sin(PI*Math.min(1, t*0.85 + 0.1))); leaf(ctx, x, y, 0.23, len, 0.62 - t*0.28 + sin(time*1.7 + i*0.8)*0.05, row ? SOFT : PAPER, INK, row ? 3 : 5, INK); }
      brush(ctx, p0, cp, p1, 0.2, 0.03, INK); });
    // upper right: a torn wing of ink, dripping
    flap([0.4, -2.3], 1, 0.06, () => { const p0 = [0.35, -2.3], cp = [1.35, -3.75], p1 = [2.55, -3.1];
      for (let i = 0; i <= 15; i++) { const t = i/15, [x, y] = qb(p0, cp, p1, t), len = 0.45 + 0.85*sin(PI*(t*0.8 + 0.12))*(0.6 + h(i, 4)*0.55), sway = sin(time*1.5 + i)*0.06, ex = x + 0.14 + 0.2*t + sway, ey = y + len;
        brush(ctx, [x, y], [x + 0.2, y + len*0.4], [ex, ey], 0.19, 0.012, INK);
        const d = (time*0.45 + h(i, 6)) % 1; if (i % 2 === 0) dot(ctx, ex, ey + d*0.5, 0.022*(1 - d), 0.04*(1 - d), INK); }
      brush(ctx, p0, cp, p1, 0.24, 0.04, INK); stroke(ctx, [qb(p0, cp, p1, 0.08), qb(p0, cp, p1, 0.3), qb(p0, cp, p1, 0.55), qb(p0, cp, p1, 0.8)], SOFT, 0.022); });
    // lower left: a small broken one, pages coming loose
    flap([-0.4, -1.85], 2, 0.09, () => { const p0 = [-0.3, -1.85], cp = [-1.2, -2.2], p1 = [-1.75, -1.45];
      for (let i = 0; i <= 7; i++) { if (i === 4) continue; const t = i/7, [x, y] = qb(p0, cp, p1, t); leaf(ctx, x, y, 0.2, 0.34 + 0.38*h(i, 8), 0.5 + h(i, 9)*0.5 - 0.2 + sin(time*2.1 + i)*0.08, i % 3 ? PAPER : SOFT, INK, 3, INK); }
      brush(ctx, p0, cp, p1, 0.11, 0.02, INK);
      for (let i = 0; i < 4; i++) { const t = (time*0.22 + i/4) % 1; ctx.globalAlpha = 1 - t; leaf(ctx, -1.65 - t*0.5, -1.5 + t*1.1, 0.14, 0.2, t*6 + i, PAPER, INK, 2, INK); ctx.globalAlpha = 1; } });
    // lower right: one long thin reach of ink
    flap([0.4, -1.85], 3, 0.05, () => { const p0 = [0.3, -1.9], cp = [1.85, -2.35], p1 = [2.45, -0.35];
      for (let i = 1; i <= 10; i++) { const t = i/11, [x, y] = qb(p0, cp, p1, t); brush(ctx, [x, y], [x + 0.1, y + 0.35], [x - 0.12 + sin(time*1.3 + i)*0.08, y + 0.45 + 0.4*h(i, 12)], 0.1, 0.008, INK); }
      brush(ctx, p0, cp, p1, 0.19, 0.008, INK); stroke(ctx, [qb(p0, cp, p1, 0.1), qb(p0, cp, p1, 0.35), qb(p0, cp, p1, 0.62)], SOFT, 0.018); });
    // ---- the body: never the same twice
    const L_ = [], R_ = [], tick = Math.floor(time*6);
    for (let i = 0; i <= 14; i++) { const t = i/14, y = -2.45 + t*2.0, base = lerp(0.46, 0.8, t) - 0.24*sin(PI*Math.min(1, t*2.1)), mo = s => base + 0.09*sin(time*2.1 + t*11 + s*2) + 0.05*sin(time*3.7 - t*23 + s) + (h(i + s*40, tick) > 0.93 ? 0.16 : 0);
      L_.push([-mo(1), y]); R_.unshift([mo(2), y]); }
    const body = L_.concat(R_);
    // the tatters under it
    for (let i = 0; i < 26; i++) { const x = -0.78 + i/25*1.56 + h(i, 20)*0.05, len = 0.28 + h(i, 21)*0.5, sw = sin(time*1.6 + i*0.7)*0.11; brush(ctx, [x, -0.62], [x + sw*0.4, -0.45 + len*0.3], [x + sw, -0.5 + len], 0.1, 0.006, i % 4 === 0 ? PAPER : INK); }
    ctx.save(); path(ctx, body); ctx.clip();
    ctx.fillStyle = PAPER; ctx.fillRect(-1.3, -2.6, 2.6, 2.4);
    // the ink that climbs and sinks in it
    { const line = -1.35 + 0.72*sin(time*0.42), pts = [[-1.3, 0]]; for (let i = 0; i <= 18; i++) { const x = -1.3 + i/18*2.6; pts.push([x, line + 0.16*sin(i*1.9 + time*1.7) + (i % 2 ? -0.2*h(i, 25) : 0.06)]); } pts.push([1.3, 0]); path(ctx, pts); ctx.fillStyle = INK; ctx.fill(); }
    // ribs of folded paper across the chest
    for (const k of [-1, 1]) for (let i = 0; i < 7; i++) { const y = -2.22 + i*0.17; brush(ctx, [k*0.03, y + 0.12], [k*0.34, y - 0.14], [k*0.72, y + 0.12 + sin(time*1.4 + i)*0.03], 0.05, 0.008, i < 4 ? INK : PAPER); }
    for (let i = 0; i < 46; i++) { const x = -0.95 + h(i, 30)*1.9, y = -2.3 + ((h(i, 31) + time*0.06*(0.4 + h(i, 32))) % 1)*1.9; stroke(ctx, [[x, y], [x + 0.008, y + 0.1 + h(i, 33)*0.22]], i % 2 ? 'rgba(130,120,140,0.5)' : SOFT, 0.012); }
    ctx.restore();
    path(ctx, body); ctx.strokeStyle = INK; ctx.lineWidth = 0.03; ctx.stroke();
    // ---- the arms: one holds the pen that never wrote it
    const arm = (s, e, w) => { brush(ctx, s, [(s[0] + e[0])/2 + (w[0] < 0 ? -0.28 : 0.28), (s[1] + e[1])/2 - 0.05], e, 0.26, 0.14, INK); brush(ctx, e, [(e[0] + w[0])/2, (e[1] + w[1])/2 + 0.16], w, 0.15, 0.08, INK); stroke(ctx, [s, e, w], SOFT, 0.02); for (let i = 1; i < 6; i++) { const t = i/6, x = lerp(e[0], w[0], t), y = lerp(e[1], w[1], t); stroke(ctx, [[x, y], [x + sin(time + i)*0.03, y + 0.14 + h(i, w[0])*0.2]], INK, 0.022); } };
    const lift = sin(time*0.8)*0.07, wl = [-1.2, -1.3 + lift], wr = [1.28, -1.42 - lift];
    arm([-0.42, -2.18], [-0.95, -1.82 + lift*0.5], wl); arm([0.42, -2.18], [1.0, -1.85 - lift*0.5], wr);
    ctx.save(); ctx.translate(wl[0], wl[1]); ctx.rotate(0.93 + sin(time*0.8)*0.04);   // the great nib, pointing down and away
    brush(ctx, [0, -0.5], [0, 0.1], [0, 0.42], 0.09, 0.09, inv ? '#e8e4f4' : '#2a2236'); for (const y of [-0.34, -0.22, 0.3]) stroke(ctx, [[-0.075, y], [0.075, y]], '#e2b04a', 0.035);
    path(ctx, [[-0.1, 0.4], [0.1, 0.4], [0.26, 0.72], [0.1, 1.0], [0, 1.34], [-0.1, 1.0], [-0.26, 0.72]]); ctx.fillStyle = grad(ctx, -0.26, 0.26); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.028; ctx.stroke(); stroke(ctx, [[0, 0.72], [0, 1.3]], INK, 0.022); dot(ctx, 0, 0.7, 0.055, 0.055, INK);
    for (let i = 0; i < 3; i++) { const d = (time*0.6 + i/3) % 1; dot(ctx, 0.02*i, 1.34 + d*0.42, 0.03*(1 - d*0.7), 0.052*(1 - d*0.7), INK); }
    ctx.restore();
    ctx.save(); ctx.translate(wl[0], wl[1]); ctx.rotate(-0.55); hand(ctx, 0.26, 0.95, INK, SOFT); ctx.restore();
    ctx.save(); ctx.translate(wr[0], wr[1]); ctx.rotate(2.45 + sin(time*1.3)*0.08); hand(ctx, 0.36, 0.3 + 0.3*sin(time*1.3), INK, SOFT); ctx.restore();
    // ---- the head: a hood of paper around nothing
    for (let i = 0; i < 17; i++) { const x = -0.34 + i/16*0.68, up = 0.2 + h(i, 40)*0.5 + 0.1*sin(time*3 + i*1.9); stroke(ctx, [[x, -3.05 + Math.abs(x)*0.5], [x + sin(time*2 + i)*0.012, -3.05 + Math.abs(x)*0.5 - up]], i % 3 ? PAPER : INK, 0.026); }
    path(ctx, [[-0.42, -2.3], [-0.38, -2.92], [-0.25, -3.25], [0, -3.38], [0.25, -3.25], [0.38, -2.92], [0.42, -2.3], [0.2, -2.44], [0, -2.2], [-0.2, -2.44]]); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.028; ctx.stroke();
    path(ctx, [[-0.19, -2.45], [-0.2, -2.92], [-0.11, -3.12], [0, -3.17], [0.11, -3.12], [0.2, -2.92], [0.19, -2.45]]); ctx.fillStyle = INK; ctx.fill();
    for (let i = 0; i < 11; i++) { const x = -0.18 + i*0.036, len = 0.12 + h(i, 45)*0.5 + 0.06*sin(time*2.4 + i); brush(ctx, [x, -2.55], [x, -2.45 + len*0.5], [x + sin(time + i)*0.012, -2.45 + len], 0.045, 0.004, INK); }
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) stroke(ctx, [[k*0.25, -2.98 + i*0.16], [k*0.37, -2.94 + i*0.16]], INK, 0.014);
    // the halo: one hard white line
    const hy = -3.72 + sin(time*1.6)*0.03;
    dot(ctx, 0, hy, 0.78, 0.1, 'rgba(255,255,255,0.28)'); dot(ctx, 0, hy, 0.66, 0.042, '#ffffff'); ctx.strokeStyle = 'rgba(20,14,34,0.5)'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.ellipse(0, hy, 0.66, 0.042, 0, 0, TAU); ctx.stroke();
    // loose pages going round, ink going up
    for (let i = 0; i < 12; i++) { const a = time*0.34*(i % 2 ? 1 : -1) + i*TAU/12, x = cos(a)*(1.25 + (i % 3)*0.3), y = -1.55 + sin(a)*0.5 - (i % 4)*0.34; ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(cos(time*1.7 + i))), 1); leaf(ctx, 0, -0.09, 0.14, 0.19, sin(time + i*2)*0.7, i % 3 ? PAPER : INK, i % 3 ? INK : PAPER, 3, i % 3 ? INK : SOFT); ctx.restore(); }
    for (let i = 0; i < 24; i++) { const t = (time*0.16 + h(i, 50)) % 1, x = -1.7 + h(i, 51)*3.4, y = -0.2 - t*3.4; dot(ctx, x, y, 0.018 + h(i, 52)*0.022, 0.03 + h(i, 53)*0.04, inv ? `rgba(244,241,250,${sin(PI*t)})` : `rgba(11,9,18,${sin(PI*t)})`); }
    // slivers where the picture slips
    for (let i = 0; i < 12; i++) { if (h(i, tick) < 0.45) continue; const y = -3.4 + h(i + 7, tick)*3.2, w = 0.2 + h(i + 13, tick)*0.7, x = (h(i + 19, tick) - 0.5)*1.8 - w/2; ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(8,6,16,0.8)'; ctx.fillRect(x, y, w, 0.014 + h(i, 60)*0.018); }
    ctx.restore();
    motes(ctx, S, time, '255,255,255', 16, 2.0, 3.6, 0.018, 0.12);
  };
  function grad(c, x0, x1){ const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#8a8698'); g.addColorStop(0.45, '#f4f2fa'); g.addColorStop(1, '#6a6478'); return g; }

  // ---------------- its attacks ----------------
  const blot = (ctx, x, y, r, al, col = '#07050e') => { if (r <= 0 || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i <= 22; i++) { const a = i/22*TAU, q = r*(i % 2 ? 0.62 + 0.3*h(i, r | 0) : 1.05); ctx[i ? 'lineTo' : 'moveTo'](x + cos(a)*q, y + sin(a)*q*0.85); } ctx.fill(); ctx.restore(); };
  const spray = (ctx, x, y, t, r, n, s, col) => { if (t <= 0 || t >= 1) return; ctx.save(); ctx.globalAlpha *= 1 - t; ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = i*2.39, d = r*eOut(t)*(0.45 + h(i, 2)*0.7); ctx.beginPath(); ctx.ellipse(x + cos(a)*d, y + sin(a)*d*0.8 + t*t*70*s, (4 + h(i, 3)*9)*s, (4 + h(i, 4)*9)*s, 0, 0, TAU); ctx.fill(); } ctx.restore(); };
  Q.define('h_unwritten', { c: '232,228,255', move: 'cast',
    a(ctx, G, p, hp, n){ const s = G.sc, kind = n % 3;
      if (kind === 1) {   // struck out: three hard strokes of ink across you
        for (let i = 0; i < 3; i++) { const k = eOut(seg(p, i*0.07, hp + i*0.06)); if (k <= 0) continue; const x0 = G.tx - 170*s, x1 = G.tx + 170*s, y0 = G.ty + (i - 1)*62*s + 46*s*(i % 2 ? -1 : 1), y1 = G.ty + (i - 1)*62*s - 46*s*(i % 2 ? -1 : 1);
          ctx.save(); ctx.globalAlpha = fade(p, 0.62); ctx.lineCap = 'round'; brush(ctx, [x0, y0], [(x0 + lerp(x0, x1, k))/2, (y0 + lerp(y0, y1, k))/2 - 14*s], [lerp(x0, x1, k), lerp(y0, y1, k)], 34*s, 4*s, '#f4f1fa'); brush(ctx, [x0, y0], [(x0 + lerp(x0, x1, k))/2, (y0 + lerp(y0, y1, k))/2 - 14*s], [lerp(x0, x1, k), lerp(y0, y1, k)], 22*s, 2*s, '#07050e'); ctx.restore(); }
        spray(ctx, G.tx, G.ty, seg(p, hp, 0.95), 170*s, 18, s, '#07050e'); }
      else if (kind === 2) {   // the hands come for you
        for (let i = 0; i < 4; i++) { const k = eIn(seg(p, i*0.035, hp + i*0.025)), al = seg(p, 0, 0.08)*fade(p, 0.6); const a = -PI*0.5 + (i - 1.5)*1.15, far = lerp(330, 62, k)*s, x = G.tx + cos(a)*far + (1 - k)*120*s, y = G.ty + sin(a)*far*0.85 + 20*s;
          ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(a - PI/2); hand(ctx, 74*s, 0.15 + 0.85*seg(p, hp - 0.08, hp + 0.04), i % 2 ? '#f7f4ec' : '#0b0912', i % 2 ? '#0b0912' : '#cfc9bf'); ctx.restore(); }
        spray(ctx, G.tx, G.ty, seg(p, hp, 0.95), 130*s, 12, s, '#07050e'); }
      else {   // the nib comes down
        const k = eIn(seg(p, 0.06, hp)), y = lerp(G.ty - 460*s, G.ty + 20*s, k), al = seg(p, 0, 0.1)*fade(p, 0.6);
        if (k < 1) lit(ctx, () => glowDot(ctx, G.tx, y - 80*s, 110*s, this.c, al*0.5));
        ctx.save(); ctx.globalAlpha = al; ctx.translate(G.tx, y); path(ctx, [[0, 0], [-22*s, -62*s], [-46*s, -110*s], [-18*s, -170*s], [18*s, -170*s], [46*s, -110*s], [22*s, -62*s]]); ctx.fillStyle = '#e8e6f2'; ctx.fill(); ctx.strokeStyle = '#07050e'; ctx.lineWidth = 6*s; ctx.stroke(); stroke(ctx, [[0, -6*s], [0, -108*s]], '#07050e', 4*s); dot(ctx, 0, -112*s, 10*s, 10*s, '#07050e'); ctx.fillStyle = '#07050e'; ctx.fillRect(-13*s, -300*s, 26*s, 132*s); ctx.restore();
        blot(ctx, G.tx, G.floorY - 6*s, 130*s*eOut(seg(p, hp, hp + 0.18)), 0.85*fade(p, 0.55)); spray(ctx, G.tx, G.ty, seg(p, hp, 0.98), 190*s, 20, s, '#07050e'); }
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 74*s, this.c); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.08), out = 1 - seg(p, hp + 0.16, hp + 0.46);
      // the page is wiped white, from it toward you
      const xw = lerp(G.rx, -60, eIn(seg(p, 0.04, hp*0.82)));
      ctx.save(); ctx.globalAlpha = al*out*0.94; ctx.fillStyle = '#fbfaf6'; ctx.beginPath(); ctx.moveTo(G.W + 30, -30); ctx.lineTo(xw, -30); for (let i = 0; i <= 14; i++) ctx.lineTo(xw + (i % 2 ? 46 : -20)*s + h(i, 70)*30*s, -30 + (G.H + 60)*i/14); ctx.lineTo(G.W + 30, G.H + 30); ctx.closePath(); ctx.fill(); ctx.restore();
      // what was written about you comes off and rises
      for (let i = 0; i < 26; i++) { const t = seg(p, hp*0.3 + h(i, 71)*0.2, 0.95); if (t <= 0 || t >= 1) continue; const x = G.tx + (h(i, 72) - 0.5)*190*s + sin(t*5 + i)*14*s, y = G.ty + 90*s - h(i, 73)*170*s - t*240*s, w = 11*s; ctx.save(); ctx.globalAlpha = 1 - t; ctx.lineCap = 'round'; ctx.strokeStyle = '#07050e'; ctx.lineWidth = 3.2*s; ctx.beginPath(); ctx.moveTo(x - w, y - w*h(i, 74)); ctx.quadraticCurveTo(x, y - w*1.3, x + w*(h(i, 75) - 0.2), y); ctx.moveTo(x - w*h(i, 76), y + 3*s); ctx.lineTo(x + w*h(i, 77), y + w); ctx.stroke(); ctx.restore(); }
      // then the ink hits
      blot(ctx, G.tx, G.ty, 190*s*eOut(seg(p, hp, hp + 0.14)), 0.96*(1 - seg(p, hp + 0.14, hp + 0.42)));
      spray(ctx, G.tx, G.ty, seg(p, hp, 0.98), 300*s, 34, s, '#07050e');
      const u = sin(PI*seg(p, hp, 0.94)); pillar(ctx, G.tx, G.floorY, 110*s*u, this.c, u); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 175*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 280*s, this.c, fade(p, 0.62));
      ctx.save(); for (let i = 0; i < 14; i++) { if (p < hp || p > hp + 0.3) break; const y = h(i, Math.floor(p*40))*G.H; ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.75)' : 'rgba(5,3,12,0.75)'; ctx.fillRect(h(i + 3, Math.floor(p*40))*G.W*0.6, y, G.W*(0.15 + h(i, 80)*0.4), 3*s); } ctx.restore(); } });
})();
