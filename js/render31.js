// v2.18.0 — Holy City monsters, redrawn with the same kit as the Heaven bosses (replaces the drawers that used to sit in render22).
// They stand on the right side of a fight, so anything with a direction faces LEFT (toward the player).
// Units: 1 = S, feet at (0,0), up is −y.
(() => {
  const TAU = Math.PI*2, X = R.extra, K = R.bossKit, { part, put, pair, glow, ground, motes, wing, F, O, L, grad, M, MET, limb, feather, legs, cuirass, tassets, pauldron, cape, ell } = K;
  const shade = (ctx, S, rx, a = 0.34) => { ctx.fillStyle = `rgba(12,8,30,${a})`; ell(ctx, S, 0, 0.02, rx, rx*0.22); ctx.fill(); };
  const eye = (c, x, y, r, iris) => { O(c, x, y, r, r*1.2, '#2a1a3a'); O(c, x, y + r*0.15, r*0.72, r*0.8, iris); O(c, x - r*0.3, y - r*0.4, r*0.34, r*0.34, '#ffffff'); O(c, x + r*0.3, y + r*0.45, r*0.16, r*0.16, 'rgba(255,255,255,0.8)'); };
  const note = (ctx, S, x, y, s, a, two) => { ctx.save(); ctx.translate(x*S, y*S); ctx.scale(s*S, s*S); ctx.globalAlpha *= a; ctx.fillStyle = ctx.strokeStyle = '#e4f8ff'; ctx.lineWidth = 0.14; const head = (hx, hy) => { ctx.beginPath(); ctx.ellipse(hx, hy, 0.3, 0.22, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(hx + 0.26, hy - 0.05); ctx.lineTo(hx + 0.26, hy - 1.1); ctx.stroke(); };
    head(0, 0); if (two) { head(0.75, -0.12); ctx.lineWidth = 0.24; ctx.beginPath(); ctx.moveTo(0.26, -1.08); ctx.lineTo(1.01, -1.2); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(0.26, -1.1); ctx.quadraticCurveTo(0.8, -0.85, 0.6, -0.45); ctx.stroke(); } ctx.restore(); };

  // ═══════════ Sentinel of the Wall — a winged foot-soldier: great helm, blue tabard, sun kite-shield, halberd ═══════════
  function sentinelBody(c){
    legs(c, 'steel', 'gold'); tassets(c, 'steel', 'gold');
    F(c, [[-0.17, -1.07], [0.17, -1.07], [0.23, -0.5], [0, -0.36], [-0.23, -0.5]], grad(c, -0.23, 0, 0.23, 0, ['#1c2c78', '#4668d8', '#1c2c78']), '#e8c25c', 0.026); for (let k = 0; k < 8; k++) L(c, [[0, -0.72], [Math.cos(k*TAU/8)*(k % 2 ? 0.07 : 0.11), -0.72 + Math.sin(k*TAU/8)*(k % 2 ? 0.07 : 0.11)]], '#ffe79a', 0.022); O(c, 0, -0.72, 0.045, 0.045, '#ffe79a', '#7a5010');
    cuirass(c, 'steel', 'gold');
    limb(c, [[0.46, -1.6], [0.66, -1.34], [0.62, -1.12]], 0.18, '#b4bedd'); limb(c, [[-0.46, -1.6], [-0.68, -1.36], [-0.66, -1.2]], 0.18, '#b4bedd');
    O(c, 0.62, -1.09, 0.1, 0.1, M(c, 'gold', 0.52, 0.72), '#3a2408'); O(c, -0.66, -1.17, 0.1, 0.1, M(c, 'gold', -0.76, -0.56), '#3a2408');
    pauldron(c, -1, 'steel', 'gold'); pauldron(c, 1, 'steel', 'gold');
    F(c, [[-0.24, -1.9], [-0.25, -2.14], [-0.22, -2.34, 0, -2.36], [0.22, -2.34, 0.25, -2.14], [0.24, -1.9], [0, -1.82, -0.24, -1.9]], M(c, 'steel', -0.25, 0.25), '#2a2040', 0.018);
    F(c, [[-0.19, -2.13], [0.19, -2.13], [0.18, -2.06], [0.035, -2.06], [0.028, -1.9], [-0.028, -1.9], [-0.035, -2.06], [-0.18, -2.06]], '#141028');
    L(c, [[0, -2.36], [0, -2.15]], MET.gold[2], 0.035); L(c, [[-0.24, -2.19], [0, -2.15, 0.24, -2.19]], MET.gold[1], 0.035); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) O(c, k*(0.08 + i*0.04), -1.98 + (i % 2)*0.04, 0.012, 0.012, '#141028');
    F(c, [[0, -2.34], [-0.05, -2.66, 0.24, -2.64], [0.5, -2.56, 0.46, -2.22], [0.34, -2.44, 0.14, -2.4]], grad(c, 0, -2.66, 0.5, -2.2, ['#6a92f0', '#1c2c78']), '#14102a', 0.016);   // crest
  }
  X.hm_sentinel = (ctx, S, time) => { const s = S*0.72, br = Math.sin(time*1.7)*0.014, fl = Math.sin(time*2.2)*0.07;
    shade(ctx, S, 0.55); const w = wing(s, 'white'); pair(ctx, w, s, 0.22, -1.6, -0.16 - fl, 0.55);
    put(ctx, part('sen-cape', s, [-0.76, -1.9, 0.76, 0.1], c => cape(c, '#3a5cc0', '#141c58', '#e8c25c')), s, 0, br, Math.sin(time*1.2)*0.015);
    put(ctx, part('sen-halberd', s, [-0.45, -1.75, 0.3, 1.25], c => { c.fillStyle = grad(c, -0.035, 0, 0.035, 0, ['#3a2008', '#b07c40', '#3a2008']); c.fillRect(-0.032, -1.5, 0.064, 2.66);
      F(c, [[0, -1.72], [0.09, -1.46], [0.03, -1.34], [-0.03, -1.34], [-0.09, -1.46]], M(c, 'steel', -0.09, 0.09), '#2a2040');
      F(c, [[-0.03, -1.34], [-0.4, -1.46, -0.42, -1.2], [-0.4, -0.94, -0.03, -1.02], [-0.16, -1.18, -0.03, -1.34]], M(c, 'steel', -0.42, 0), '#2a2040', 0.016); F(c, [[0.03, -1.26], [0.24, -1.19], [0.03, -1.1]], M(c, 'steel', 0, 0.24), '#2a2040');
      for (const y of [-1.34, -1.04, 1.1]) { c.fillStyle = M(c, 'gold', -0.06, 0.06); c.fillRect(-0.055, y, 0.11, 0.06); } L(c, [[0.04, -1.02], [0.16, -0.86, 0.1, -0.66]], '#c8303c', 0.045); }), s, 0.66, -1.12 + br, 0.05);
    put(ctx, part('sen-body', s, [-0.9, -2.72, 0.9, 0.06], sentinelBody), s, 0, br);
    put(ctx, part('sen-shield', s, [-0.4, -0.52, 0.4, 0.66], c => { const sh = k => [[-0.34*k, -0.44*k], [0, -0.54*k, 0.34*k, -0.44*k], [0.36*k, 0.14*k, 0, 0.6*k], [-0.36*k, 0.14*k, -0.34*k, -0.44*k]];
      F(c, sh(1), M(c, 'gold', -0.36, 0.36), '#3a2408', 0.022); F(c, sh(0.82), grad(c, -0.3, -0.4, 0.3, 0.45, ['#7a9cf0', '#3654b8', '#1c2a6c']), '#7a5010', 0.018);
      for (let k = 0; k < 12; k++) { const a = k/12*TAU, r = k % 2 ? 0.14 : 0.23; F(c, [[Math.cos(a - 0.17)*0.08, -0.04 + Math.sin(a - 0.17)*0.08], [Math.cos(a)*r, -0.04 + Math.sin(a)*r], [Math.cos(a + 0.17)*0.08, -0.04 + Math.sin(a + 0.17)*0.08]], '#ffe29a'); } O(c, 0, -0.04, 0.09, 0.09, M(c, 'gold', -0.09, 0.09), '#7a5010'); }), s, -0.62, -1.08 + br, -0.08 + Math.sin(time*1.1)*0.02);
    glow(ctx, s, 0, -2.095 + br, 0.24, '140,200,255', 0.85 + 0.15*Math.sin(time*3));
    motes(ctx, S, time, '190,215,255', 6, 0.6, 1.5);
  };

  // the palace guard is the same sentinel, standing at attention (flip = which side of the throne)
  R.hvnGuard = (ctx, sx, sy, z, time, a) => { ctx.save(); ctx.translate(sx, sy); if (a === 1) ctx.scale(-1, 1); X.hm_sentinel(ctx, 150*z, time + a*1.3); ctx.restore(); };

  // ═══════════ Lantern Cherub — a chubby winged child bobbing in the air with a living flame ═══════════
  function cherubBody(c){
    const skin = grad(c, -0.25, -0.8, 0.25, -0.1, ['#ffe6d4', '#ffd0b4', '#e8a488']), ln = '#9a5a48';
    for (const k of [-1, 1]) { limb(c, [[k*0.1, -0.28], [k*0.17, -0.14], [k*0.13, -0.04]], 0.1, '#ffd0b4'); O(c, k*0.13, -0.02, 0.07, 0.05, skin, ln, 0.01, k*0.3); }
    O(c, 0, -0.42, 0.21, 0.23, skin, ln, 0.012);
    F(c, [[-0.2, -0.56], [0.06, -0.54], [0.22, -0.36], [0.26, -0.18, 0.18, -0.14], [0, -0.28, -0.24, -0.2], [-0.24, -0.4, -0.2, -0.56]], grad(c, -0.24, -0.56, 0.24, -0.14, ['#ffffff', '#f0ecfa', '#c4bce0']), '#8a7ab4', 0.012);
    for (const x of [-0.13, -0.02, 0.1]) L(c, [[x, -0.48], [x + 0.07, -0.34, x + 0.06, -0.24]], 'rgba(120,100,170,0.35)', 0.018);
    L(c, [[-0.19, -0.53], [0.02, -0.44, 0.2, -0.32]], '#e8bc50', 0.04); O(c, -0.16, -0.52, 0.045, 0.045, M(c, 'gold', -0.2, -0.12), '#7a5010');
    O(c, 0, -0.8, 0.25, 0.23, skin, ln, 0.013);
    const curl = (x, y, r) => { O(c, x, y, r, r, grad(c, x - r, y - r, x + r, y + r, ['#fff0b0', '#f0c050', '#b87c20']), '#8a5a14', 0.01); L(c, [[x - r*0.4, y], [x - r*0.3, y - r*0.55, x + r*0.3, y - r*0.3]], 'rgba(255,255,220,0.8)', 0.014); };
    for (const [x, y, r] of [[-0.24, -0.86, 0.09], [0.24, -0.86, 0.09], [-0.19, -0.98, 0.1], [0.19, -0.98, 0.1], [-0.07, -1.03, 0.11], [0.08, -1.03, 0.1], [-0.25, -0.75, 0.065], [0.25, -0.75, 0.065], [0, -0.96, 0.08]]) curl(x, y, r);
    eye(c, -0.1, -0.79, 0.045, '#4a90e0'); eye(c, 0.07, -0.79, 0.045, '#4a90e0');
    O(c, -0.17, -0.71, 0.045, 0.028, 'rgba(255,110,120,0.45)'); O(c, 0.15, -0.71, 0.045, 0.028, 'rgba(255,110,120,0.45)'); L(c, [[-0.055, -0.685], [-0.015, -0.645, 0.025, -0.685]], '#9a3a40', 0.014);
    limb(c, [[0.16, -0.52], [0.26, -0.42], [0.2, -0.34]], 0.08, '#ffd0b4'); limb(c, [[-0.16, -0.52], [-0.32, -0.44], [-0.4, -0.5]], 0.085, '#ffd0b4'); O(c, -0.41, -0.51, 0.055, 0.055, skin, ln, 0.01);
  }
  X.hm_lantern = (ctx, S, time) => { const s = S*1.02, hov = 0.3 + Math.sin(time*2.8)*0.05, fl = Math.sin(time*6)*0.14;
    shade(ctx, s, 0.3, 0.24); ctx.save(); ctx.translate(0, -hov*s);
    glow(ctx, s, 0, -0.65, 0.9, '255,190,100', 0.3);
    pair(ctx, wing(s, 'white'), s, 0.12, -0.52, -0.3 - fl, 0.32);
    put(ctx, part('che-body', s, [-0.52, -1.18, 0.4, 0.08], cherubBody), s, 0, 0, Math.sin(time*1.4)*0.03);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,236,160,0.95)'; ctx.lineWidth = s*0.028; ell(ctx, s, 0, -1.2 + Math.sin(time*2)*0.015, 0.17, 0.045); ctx.stroke(); ctx.restore();
    const sw = Math.sin(time*2.1)*0.12, lx = -0.42, ly = -0.5;
    put(ctx, part('che-lantern', s, [-0.19, -0.04, 0.19, 0.46], c => { L(c, [[0, 0], [0, 0.09]], '#8a6418', 0.018); F(c, [[-0.12, 0.14], [0, 0.06], [0.12, 0.14]], M(c, 'gold', -0.12, 0.12), '#3a2408'); F(c, [[-0.1, 0.14], [0.1, 0.14], [0.12, 0.33], [-0.12, 0.33]], 'rgba(255,214,130,0.85)', '#7a5010'); for (const x of [-0.04, 0.04]) L(c, [[x, 0.14], [x*1.2, 0.33]], '#8a6418', 0.012);
      F(c, [[-0.14, 0.33], [0.14, 0.33], [0.09, 0.39], [-0.09, 0.39]], M(c, 'gold', -0.14, 0.14), '#3a2408'); O(c, 0, 0.41, 0.028, 0.028, M(c, 'gold', -0.03, 0.03), '#3a2408'); }), s, lx, ly, sw);
    const fx = lx - Math.sin(sw)*0.27, fy = ly + Math.cos(sw)*0.27, f = 1 + 0.18*Math.sin(time*13);
    ctx.fillStyle = '#ff8a28'; ell(ctx, s, fx, fy - 0.012, 0.038, 0.062*f); ctx.fill(); ctx.fillStyle = '#fff4b0'; ell(ctx, s, fx, fy + 0.008, 0.019, 0.032*f); ctx.fill(); glow(ctx, s, fx, fy, 0.34, '255,170,70', 0.8);
    ctx.restore(); motes(ctx, S, time, '255,200,120', 8, 0.6, 1.4);
  };

  // ═══════════ Waking Statue — a marble guardian angel come alive: stone wings, broken sword, lightning in its cracks ═══════════
  const ST = ['#8c887c', '#d4d0c4', '#faf8f0', '#c2beb2', '#86827a'], stone = (c, x0, x1) => grad(c, x0, 0, x1, 0, ST), SL = '#4a4640';
  function stoneWing(c){ const arm = u => [0.95*u, -0.75*Math.sin(u*2.5)];
    for (let i = 8; i >= 0; i--) { const t = i/8, [x, y] = arm(0.35 + t*0.65); feather(c, x, y + 0.03, 1.45 - t*0.55, 0.62 + 0.34*Math.sin(t*2.6 + 0.4), 0.19, i % 2 ? '#bcb8ac' : '#cac6ba', SL); }
    for (let i = 9; i >= 0; i--) { const t = i/9, [x, y] = arm(t*0.92); feather(c, x, y + 0.04, 1.62 - t*0.55, 0.36, 0.15, '#dcd8cc', SL); }
    const r = []; for (let k = 0; k <= 10; k++) r.push(arm(k/10)); L(c, r, SL, 0.12); L(c, r, '#e8e4d8', 0.09); c.save(); c.translate(0, -0.022); L(c, r, '#fffcf2', 0.022); c.restore(); }
  function statueBody(c){
    F(c, [[-0.25, -1.38], [0.25, -1.38], [0.32, -0.9, 0.42, -0.36], [0.26, -0.42], [0.14, -0.33], [0, -0.41], [-0.15, -0.32], [-0.28, -0.42], [-0.42, -0.36], [-0.32, -0.9, -0.25, -1.38]], stone(c, -0.42, 0.42), SL, 0.016);
    for (const [x, k] of [[-0.2, -1], [-0.07, -1], [0.08, 1], [0.21, 1]]) { L(c, [[x*0.6, -1.05], [x + k*0.04, -0.7, x*1.35, -0.42]], 'rgba(70,64,54,0.5)', 0.035); L(c, [[x*0.6 + 0.03, -1.05], [x + k*0.04 + 0.03, -0.7, x*1.35 + 0.03, -0.43]], 'rgba(255,252,240,0.6)', 0.014); }
    F(c, [[-0.28, -1.12], [0.28, -1.12], [0.27, -1.03], [0, -0.97, -0.27, -1.03]], '#b4b0a4', SL, 0.012);
    F(c, [[-0.3, -1.46], [-0.12, -1.56, 0, -1.54], [0.12, -1.56, 0.3, -1.46], [0.22, -1.1], [0, -1.04, -0.22, -1.1]], stone(c, -0.3, 0.3), SL, 0.014);
    limb(c, [[0.28, -1.42], [0.34, -1.14], [0.06, -1.14]], 0.15, '#d4d0c4'); limb(c, [[-0.28, -1.42], [-0.34, -1.14], [-0.06, -1.17]], 0.15, '#d4d0c4');
    F(c, [[-0.2, -1.62], [-0.26, -1.98, 0, -2.02], [0.26, -1.98, 0.2, -1.62], [0.27, -1.46, 0.3, -1.38], [0, -1.56, -0.3, -1.38], [-0.27, -1.46, -0.2, -1.62]], stone(c, -0.3, 0.3), SL, 0.016);
    O(c, 0, -1.74, 0.13, 0.16, grad(c, -0.13, -1.9, 0.13, -1.6, ['#fffcf4', '#d8d4c8', '#a8a498']), SL, 0.012);
    for (const k of [-1, 1]) L(c, [[k*0.085, -1.76], [k*0.052, -1.738, k*0.022, -1.76]], '#3a3630', 0.014); L(c, [[0, -1.75], [-0.012, -1.69], [0.01, -1.69]], 'rgba(90,84,70,0.7)', 0.01); L(c, [[-0.035, -1.645], [0, -1.655, 0.035, -1.645]], '#6a6458', 0.012);
    c.fillStyle = stone(c, -0.05, 0.05); c.fillRect(-0.045, -1.12, 0.09, 0.62); F(c, [[-0.045, -0.5], [0.01, -0.56], [0.045, -0.46], [0.045, -0.5]], '#c2beb2', SL, 0.01);   // the sword, snapped
    F(c, [[-0.21, -1.17], [0.21, -1.17], [0.17, -1.09], [-0.17, -1.09]], '#c8c4b8', SL, 0.012); c.fillStyle = stone(c, -0.03, 0.03); c.fillRect(-0.028, -1.36, 0.056, 0.2); O(c, 0, -1.38, 0.05, 0.05, '#dcd8cc', SL, 0.01);
    for (const k of [-1, 1]) O(c, k*0.04, -1.22, 0.065, 0.055, '#e0dcd0', SL, 0.01);
  }
  const CRACKS = [[[-0.14, -0.46], [-0.06, -0.66], [-0.17, -0.84], [-0.08, -1.0]], [[0.3, -0.5], [0.16, -0.7], [0.21, -0.88]], [[0.2, -1.44], [0.08, -1.32], [0.17, -1.2]], [[0.04, -1.98], [-0.03, -1.88], [0.02, -1.82], [-0.07, -1.74]]];
  X.hm_statue = (ctx, S, time) => { const br = Math.sin(time*1.1)*0.008, pulse = 0.55 + 0.45*Math.abs(Math.sin(time*3.4)), sw = Math.sin(time*0.9)*0.035;
    shade(ctx, S, 0.62);
    pair(ctx, part('statue-wing', S*0.95, [-0.16, -0.92, 1.62, 1.05], stoneWing, { lw: 0.02 }), S, 0.14, -1.36, -0.08 - sw, 0.95);
    put(ctx, part('statue-base', S, [-0.56, -0.4, 0.56, 0.06], c => { F(c, [[-0.5, 0], [-0.46, -0.1], [0.46, -0.1], [0.5, 0]], stone(c, -0.5, 0.5), SL, 0.016); F(c, [[-0.4, -0.1], [-0.38, -0.34], [-0.12, -0.37], [-0.04, -0.27], [0.08, -0.36], [0.38, -0.34], [0.4, -0.1]], stone(c, -0.4, 0.4), SL, 0.016);
      L(c, [[-0.36, -0.29], [-0.14, -0.3]], 'rgba(255,252,240,0.8)', 0.02); c.fillStyle = '#c89c3c'; c.fillRect(-0.2, -0.23, 0.4, 0.075); for (const x of [-0.13, -0.045, 0.04, 0.125]) O(c, x, -0.19, 0.018, 0.022, '#6a4a10'); L(c, [[0.24, -0.34], [0.2, -0.22], [0.27, -0.14]], SL, 0.012);
      for (const [x, y, r] of [[-0.48, -0.02, 0.05], [0.49, -0.03, 0.04]]) O(c, x, y, r, r*0.7, '#bcb8ac', SL, 0.01); }), S, 0, 0);
    put(ctx, part('statue-body', S, [-0.48, -2.08, 0.48, -0.26], statueBody), S, 0, br);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (const [i, pts] of CRACKS.entries()) { for (const [w, a] of [[0.045, 0.25], [0.012, 0.95]]) { ctx.strokeStyle = `rgba(130,200,255,${a*pulse})`; ctx.lineWidth = S*w; ctx.beginPath(); pts.forEach(([x, y], k) => ctx[k ? 'lineTo' : 'moveTo'](x*S, (y + br)*S)); ctx.stroke(); }
      if (Math.sin(time*2.3 + i*1.9) > 0.86) { const [x, y] = pts[pts.length - 1]; ctx.strokeStyle = 'rgba(210,235,255,0.9)'; ctx.lineWidth = S*0.01; ctx.beginPath(); ctx.moveTo(x*S, y*S); let px = x, py = y; for (let k = 0; k < 4; k++) { px += (Math.random() - 0.5)*0.22; py -= Math.random()*0.11; ctx.lineTo(px*S, py*S); } ctx.stroke(); } } ctx.restore();
    for (const k of [-1, 1]) glow(ctx, S, k*0.053, -1.755 + br, 0.11, '140,205,255', 0.75 + 0.25*Math.sin(time*4));
    const rock = part('statue-rock', S, [-0.09, -0.09, 0.09, 0.09], c => F(c, [[-0.07, -0.02], [-0.02, -0.07], [0.06, -0.04], [0.07, 0.03], [0, 0.07], [-0.05, 0.04]], grad(c, -0.07, -0.07, 0.07, 0.07, ['#eae6da', '#9a968a']), SL, 0.012));
    [[-0.66, -0.72, 1], [0.7, -0.98, 0.75], [-0.58, -1.42, 0.55], [0.55, -0.42, 0.9]].forEach(([x, y, sc], i) => { const yy = y + Math.sin(time*1.7 + i*1.8)*0.06; glow(ctx, S, x, yy, 0.13*sc, '120,190,255', 0.5); put(ctx, rock, S, x, yy, time*0.5*(i % 2 ? 1 : -1) + i, sc); });
  };

  // ═══════════ Choir Wisp — a singing spirit of light and water, holding its songbook ═══════════
  X.hm_wisp = (ctx, S, time) => { const bob = Math.sin(time*1.9)*0.06, sway = Math.sin(time*2.6)*0.06;
    shade(ctx, S, 0.34, 0.2); ctx.save(); ctx.translate(0, bob*S);
    glow(ctx, S, 0, -1.1, 1.05, '110,200,255', 0.5);
    const veil = (w, top, len, col, a, ph) => { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createLinearGradient(0, top*S, 0, (top + len)*S); g.addColorStop(0, col); g.addColorStop(0.55, col); g.addColorStop(1, 'rgba(90,170,240,0)'); ctx.fillStyle = g; const s = Math.sin(time*2.4 + ph)*0.09, y1 = top + len;
      ctx.beginPath(); ctx.moveTo(0, top*S); ctx.bezierCurveTo(w*S, (top + 0.04)*S, w*0.82*S, (top + len*0.55)*S, (w*0.92 + s)*S, (y1 - 0.08)*S); ctx.quadraticCurveTo((w*0.52)*S, (y1 - 0.34)*S, (w*0.34 + s)*S, (y1 + 0.02)*S); ctx.quadraticCurveTo(s*0.4*S, (y1 - 0.3)*S, (-w*0.3 + s)*S, (y1 + 0.06)*S); ctx.quadraticCurveTo(-w*0.55*S, (y1 - 0.34)*S, (-w*0.94 + s)*S, (y1 - 0.12)*S); ctx.bezierCurveTo(-w*0.82*S, (top + len*0.55)*S, -w*S, (top + 0.04)*S, 0, top*S); ctx.fill(); ctx.restore(); };
    veil(0.6, -1.55, 1.45, '#5ab4f0', 0.4, 0); veil(0.46, -1.68, 1.42, '#96dcff', 0.6, 1.7); veil(0.33, -1.78, 1.3, '#dcf6ff', 0.82, 3.1);
    put(ctx, part('wisp-hood', S, [-0.36, -0.4, 0.36, 0.34], c => { F(c, [[0, -0.36], [0.33, -0.3, 0.3, 0.06], [0.28, 0.26, 0.16, 0.3], [0, 0.18, -0.16, 0.3], [-0.28, 0.26, -0.3, 0.06], [-0.33, -0.3, 0, -0.36]], grad(c, -0.3, -0.36, 0.3, 0.3, ['#f4fdff', '#b4e4ff', '#62a8e4']), '#3a78b8', 0.014);
      O(c, 0, 0.0, 0.19, 0.22, grad(c, 0, -0.22, 0, 0.22, ['#06122e', '#143a6a'])); L(c, [[-0.2, -0.1], [-0.16, -0.25, 0, -0.25], [0.16, -0.25, 0.2, -0.1]], '#ffffff', 0.022); O(c, 0, -0.29, 0.035, 0.035, '#fff2b0', '#b8862c', 0.01); }, { lw: 0.012, ol: '#1c4a80', light: 0 }), S, 0, -1.55, sway*0.5);
    for (const k of [-1, 1]) { ctx.fillStyle = '#eafcff'; ell(ctx, S, k*0.07, -1.58, 0.036, 0.022 + 0.008*Math.sin(time*3)); ctx.fill(); glow(ctx, S, k*0.07, -1.58, 0.09, '150,225,255', 0.95); }
    ctx.fillStyle = '#bfefff'; ell(ctx, S, 0, -1.45, 0.032, 0.03 + 0.028*Math.abs(Math.sin(time*3.2))); ctx.fill(); glow(ctx, S, 0, -1.45, 0.1, '150,225,255', 0.7);
    put(ctx, part('wisp-book', S, [-0.36, -0.2, 0.36, 0.18], c => { F(c, [[-0.3, -0.12], [-0.12, -0.15, 0, -0.07], [0.12, -0.15, 0.3, -0.12], [0.3, 0.09], [0.12, 0.05, 0, 0.13], [-0.12, 0.05, -0.3, 0.09]], '#2c4a9a', '#14204a', 0.016); F(c, [[-0.27, -0.13], [-0.11, -0.16, 0, -0.09], [0, 0.09], [-0.11, 0.02, -0.27, 0.05]], '#fffaf0', '#8a7ab4', 0.008); F(c, [[0.27, -0.13], [0.11, -0.16, 0, -0.09], [0, 0.09], [0.11, 0.02, 0.27, 0.05]], '#f0eadc', '#8a7ab4', 0.008);
      for (let i = 0; i < 3; i++) for (const k of [-1, 1]) L(c, [[k*0.05, -0.08 + i*0.04], [k*0.23, -0.09 + i*0.04]], 'rgba(60,70,140,0.6)', 0.008); for (const k of [-1, 1]) O(c, k*0.3, 0.02, 0.055, 0.065, grad(c, k*0.3 - 0.05, -0.05, k*0.3 + 0.05, 0.08, ['#ffffff', '#a8dcff']), '#3a78b8', 0.01); }), S, sway*0.3, -1.12);
    glow(ctx, S, sway*0.3, -1.14, 0.28, '255,245,200', 0.35);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const t = (time*0.45 + k/3) % 1; ctx.strokeStyle = `rgba(170,230,255,${(1 - t)*0.6})`; ctx.lineWidth = S*0.012; ell(ctx, S, 0, -0.55, 0.3 + t*0.5, (0.3 + t*0.5)*0.24); ctx.stroke(); } ctx.restore();
    for (let k = 0; k < 6; k++) { const t = (time*0.32 + k/6) % 1, side = k % 2 ? 1 : -1; note(ctx, S, side*(0.22 + t*0.5) + Math.sin(k*2 + time)*0.08, -1.45 - t*0.62, 0.09 + 0.02*(k % 3), Math.sin(t*Math.PI), k % 3 === 0); }
    ctx.restore(); motes(ctx, S, time, '170,230,255', 10, 0.65, 1.8);
  };

  // ═══════════ ELITE · Paladin of the Dawn — a tall golden knight, six wings, a greatsword of dawn-light planted before him ═══════════
  function paladinBody(c){
    legs(c, 'gold', 'white'); tassets(c, 'gold', 'white');
    F(c, [[-0.17, -1.07], [0.17, -1.07], [0.24, -0.44], [0, -0.28], [-0.24, -0.44]], grad(c, -0.24, 0, 0.24, 0, ['#c8c0e0', '#ffffff', '#c8c0e0']), '#e8c25c', 0.028);
    cuirass(c, 'gold', 'white');
    limb(c, [[0.47, -1.6], [0.6, -1.26], [0.14, -1.24]], 0.19, '#e0ac3a'); limb(c, [[-0.47, -1.6], [-0.6, -1.26], [-0.14, -1.3]], 0.19, '#e0ac3a');
    pauldron(c, -1, 'gold', 'white', true); pauldron(c, 1, 'gold', 'white', true);
    F(c, [[-0.21, -1.9], [-0.23, -2.12], [-0.22, -2.3, 0, -2.36], [0.22, -2.3, 0.23, -2.12], [0.21, -1.9], [0.08, -1.82], [0, -1.86], [-0.08, -1.82]], M(c, 'gold', -0.23, 0.23), '#3a2408', 0.018);
    F(c, [[-0.16, -2.1], [0.16, -2.1], [0.12, -2.03], [0.028, -2.03], [0.022, -1.9], [-0.022, -1.9], [-0.028, -2.03], [-0.12, -2.03]], '#1a0c24');
    L(c, [[0, -2.36], [0, -2.13]], '#fffaf0', 0.035); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) feather(c, k*0.2, -2.13 + i*0.035, k < 0 ? Math.PI + 1.05 - i*0.25 : -1.05 + i*0.25, 0.4 - i*0.06, 0.1, '#ffffff', '#b08a3a');
    O(c, 0, -2.24, 0.035, 0.045, '#d8303c', '#7a5010', 0.01);
  }
  X.he_paladin = (ctx, S, time) => { const s = S*0.84, br = Math.sin(time*1.3)*0.012, fl = Math.sin(time*1.5)*0.05;
    ground(ctx, s, '255,215,130', time, 0.95); glow(ctx, s, 0, -1.6, 1.5, '255,215,130', 0.55);
    put(ctx, part('pal-halo', s, [-0.78, -0.78, 0.78, 0.78], c => { for (let k = 0; k < 20; k++) { const a = k/20*TAU, r = k % 2 ? 0.56 : 0.76; F(c, [[Math.cos(a - 0.09)*0.4, Math.sin(a - 0.09)*0.4], [Math.cos(a)*r, Math.sin(a)*r], [Math.cos(a + 0.09)*0.4, Math.sin(a + 0.09)*0.4]], '#ffe29a'); }
      c.beginPath(); c.arc(0, 0, 0.43, 0, TAU); c.strokeStyle = '#ffd468'; c.lineWidth = 0.07; c.stroke(); }, { light: 0, lw: 0.012, ol: '#8a5a14' }), s, 0, -2.08, time*0.12);
    const ww = wing(s, 'white'), wg = wing(s, 'gold');
    pair(ctx, wg, s, 0.2, -1.2, 0.78 + fl*0.5, 0.46); pair(ctx, ww, s, 0.22, -1.48, 0.2 + fl*0.7, 0.6); pair(ctx, ww, s, 0.2, -1.72, -0.34 - fl, 0.72);
    put(ctx, part('pal-cape', s, [-0.76, -1.9, 0.76, 0.1], c => cape(c, '#c0242c', '#560810', '#e8c25c')), s, 0, br, Math.sin(time*1.1)*0.014, 1.05, 1);
    put(ctx, part('pal-body', s, [-0.9, -2.6, 0.9, 0.06], paladinBody), s, 0, br);
    const pulse = 0.7 + 0.3*Math.sin(time*2.4);
    put(ctx, part('pal-sword', s, [-0.34, -1.58, 0.34, 0.06], c => { F(c, [[-0.09, -0.96], [0.09, -0.96], [0.065, -0.16], [0, 0.0], [-0.065, -0.16]], grad(c, -0.09, 0, 0.09, 0, ['#ffd860', '#ffffff', '#ffc848']), '#a87418', 0.016); L(c, [[0, -0.92], [0, -0.12]], '#ffb830', 0.022);
      F(c, [[-0.32, -1.08], [-0.1, -1.02], [0, -1.08], [0.1, -1.02], [0.32, -1.08], [0.22, -0.96], [0, -0.92], [-0.22, -0.96]], M(c, 'gold', -0.32, 0.32), '#3a2408', 0.016); O(c, 0, -1.0, 0.055, 0.055, '#d8303c', '#3a2408');
      c.fillStyle = '#5a2a10'; c.fillRect(-0.035, -1.4, 0.07, 0.33); for (let i = 0; i < 5; i++) L(c, [[-0.035, -1.36 + i*0.06], [0.035, -1.33 + i*0.06]], '#e8bc50', 0.014); O(c, 0, -1.47, 0.075, 0.075, M(c, 'gold', -0.08, 0.08), '#3a2408'); O(c, 0, -1.47, 0.03, 0.03, '#fff6c0'); }), s, 0, br*0.4);
    for (const [y, k] of [[-1.26, 1], [-1.34, -1]]) put(ctx, part('pal-hand' + k, s, [-0.13, -0.11, 0.13, 0.11], c => { O(c, 0, 0, 0.11, 0.09, M(c, 'gold', -0.11, 0.11), '#3a2408', 0.014); for (const x of [-0.045, 0, 0.045]) L(c, [[x, -0.05], [x, 0.05]], 'rgba(90,50,10,0.6)', 0.012); }), s, k*0.04, y + br);
    glow(ctx, s, 0, -0.5 + br, 0.55, '255,225,140', 0.45*pulse); glow(ctx, s, 0, -2.065 + br, 0.22, '255,245,190', 0.95);
    motes(ctx, s, time, '255,232,160', 14, 1.1, 2.3);
  };

  // ═══════════ ELITE · Sun Griffin — eagle head and golden wings, lion haunches, a mane of sunlight; faces the player ═══════════
  const FUR = ['#f8d488', '#dca040', '#a86c20'], fur = (c, x0, y0, x1, y1) => grad(c, x0, y0, x1, y1, FUR), FL = '#6a3c10';
  function griffinBody(c){
    const talon = (x, y) => { for (const [dx, a] of [[-0.11, -0.5], [-0.02, -0.15], [0.07, 0.2]]) { L(c, [[x + 0.02, y - 0.07], [x + dx, y - 0.04, x + dx - 0.03, y]], '#e8a828', 0.06); L(c, [[x + dx - 0.03, y - 0.01], [x + dx - 0.08, y + 0.012]], '#2a1808', 0.024); } };
    const paw = (x, y) => { O(c, x, y - 0.055, 0.12, 0.065, fur(c, x - 0.12, y - 0.1, x + 0.12, y), FL, 0.012); for (const d of [-0.05, 0.02]) L(c, [[x + d, y - 0.04], [x + d, y + 0.004]], FL, 0.012); };
    // far legs (darker)
    limb(c, [[-0.3, -0.78], [-0.24, -0.45], [-0.3, -0.12]], 0.14, '#c8961c'); talon(-0.3, -0.01); limb(c, [[0.4, -0.72], [0.34, -0.42], [0.46, -0.1]], 0.16, '#96601c'); paw(0.44, -0.01);
    // tail
    L(c, [[0.74, -0.85], [1.2, -0.82, 1.14, -1.24], [1.1, -1.5, 0.92, -1.46]], FL, 0.115); L(c, [[0.74, -0.85], [1.2, -0.82, 1.14, -1.24], [1.1, -1.5, 0.92, -1.46]], '#dca040', 0.082);
    for (let i = 0; i < 5; i++) feather(c, 0.93, -1.46, 2.6 + i*0.28, 0.24, 0.09, i % 2 ? '#ffe9a0' : '#e8a830', FL);
    // body and haunch
    F(c, [[-0.46, -1.08], [-0.1, -1.24, 0.3, -1.1], [0.86, -1.16, 0.84, -0.76], [0.8, -0.5, 0.5, -0.56], [0.1, -0.46, -0.24, -0.56], [-0.56, -0.66, -0.46, -1.08]], fur(c, -0.3, -1.2, 0.5, -0.5), FL, 0.016);
    O(c, 0.56, -0.8, 0.28, 0.3, fur(c, 0.3, -1.1, 0.85, -0.5), FL, 0.014, -0.3); limb(c, [[0.62, -0.68], [0.76, -0.4], [0.62, -0.12]], 0.18, '#dca040'); paw(0.6, -0.0);
    L(c, [[0.0, -0.72], [0.18, -0.66, 0.34, -0.74]], 'rgba(120,70,10,0.4)', 0.02);
    // near foreleg with feathered thigh
    limb(c, [[-0.46, -0.76], [-0.56, -0.44], [-0.52, -0.12]], 0.15, '#f0b830'); talon(-0.52, 0.0);
    for (let i = 0; i < 6; i++) feather(c, -0.58 + i*0.055, -0.82, 1.75 - i*0.07, 0.34, 0.11, i % 2 ? '#fff0c0' : '#f8dc90', '#a8741c');
    for (let i = 0; i < 5; i++) L(c, [[-0.57, -0.4 + i*0.055], [-0.49, -0.385 + i*0.055]], '#a8741c', 0.012);
    // neck and breast
    F(c, [[-0.7, -1.62], [-0.44, -1.72, -0.22, -1.42], [-0.06, -1.14], [-0.24, -0.74, -0.52, -0.74], [-0.8, -0.96, -0.7, -1.3], [-0.64, -1.46, -0.7, -1.62]], grad(c, -0.8, -1.7, -0.1, -0.8, ['#fffdf0', '#fff0c4', '#e8c468']), '#a8741c', 0.014);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) feather(c, -0.68 + i*0.14 + (row % 2)*0.06, -1.3 + row*0.13, 1.6 - i*0.12, 0.17, 0.11, row % 2 ? '#fff8dc' : '#ffedb8', '#c08c2c');
  }
  function griffinHead(c){   // origin at the neck, beak to the left
    for (let i = 0; i < 9; i++) { const a = -1.5 + i*0.33; feather(c, 0.02, -0.04, a, 0.5 + (i % 2)*0.1 - Math.abs(i - 3)*0.015, 0.13, i % 2 ? '#ffd860' : '#f0a828', '#9a5a10'); }   // sun mane
    for (const [a, l] of [[-1.35, 0.4], [-1.02, 0.34]]) feather(c, -0.1, -0.22, a, l, 0.09, '#fff6d8', '#a8741c');   // ear tufts
    O(c, -0.12, -0.1, 0.24, 0.22, grad(c, -0.36, -0.32, 0.12, 0.1, ['#ffffff', '#fff4d0', '#ecc870']), '#a8741c', 0.014);
    F(c, [[-0.31, -0.2], [-0.56, -0.24, -0.66, -0.06], [-0.7, 0.05, -0.62, 0.12], [-0.6, 0.02, -0.52, 0.01], [-0.42, 0.03, -0.3, 0.0], [-0.26, -0.1, -0.31, -0.2]], grad(c, -0.66, -0.2, -0.3, 0.1, ['#ffd040', '#f0a020', '#b86c08']), '#5a3000', 0.016);
    F(c, [[-0.52, 0.03], [-0.42, 0.05, -0.3, 0.03], [-0.34, 0.11, -0.5, 0.09]], '#d88810', '#5a3000', 0.012); O(c, -0.45, -0.13, 0.022, 0.014, '#5a3000');
    F(c, [[-0.32, -0.2], [-0.2, -0.24, -0.06, -0.16], [-0.14, -0.09, -0.27, -0.1]], '#2a1808'); O(c, -0.2, -0.14, 0.047, 0.044, '#ffb818'); O(c, -0.205, -0.138, 0.017, 0.034, '#1a0c04'); O(c, -0.222, -0.152, 0.012, 0.012, '#ffffff');
    L(c, [[-0.35, -0.2], [-0.2, -0.24, -0.02, -0.17]], '#c8881c', 0.032);
  }
  X.he_griffin = (ctx, S0, time) => { const S = S0*0.9, flap = Math.sin(time*2.3)*0.12, br = Math.sin(time*2.3 + 1)*0.018;
    ground(ctx, S, '255,220,110', time, 1.0); glow(ctx, S, 0, -1.15, 1.5, '255,215,110', 0.45);
    const w = wing(S, 'gold');
    put(ctx, w, S, 0.1, -1.06 + br, -0.62 - flap, -0.62, 0.62); put(ctx, w, S, 0.06, -1.04 + br, -0.34 - flap, 0.66);   // far wing pair, behind
    put(ctx, part('grf-body', S, [-0.92, -1.76, 1.3, 0.06], griffinBody), S, 0, br*0.4);
    put(ctx, part('grf-collar', S, [-0.24, -0.16, 0.24, 0.2], c => { F(c, [[-0.2, -0.1], [0.02, 0.04, 0.22, -0.08], [0.18, 0.06], [-0.02, 0.17, -0.2, 0.05]], M(c, 'gold', -0.2, 0.22), '#3a2408', 0.014); O(c, 0, 0.07, 0.048, 0.055, '#3a78e0', '#14204a', 0.012); }), S, -0.5, -1.34 + br, -0.18);
    put(ctx, part('grf-head', S, [-0.74, -0.66, 0.6, 0.46], griffinHead), S, -0.46, -1.55 + br*1.6, Math.sin(time*1.3)*0.045);
    put(ctx, w, S, 0.04, -1.02 + br, -0.02 - flap*1.35, 0.7);   // near wing, over the back
    glow(ctx, S, -0.66, -1.69 + br*1.6, 0.13, '255,200,60', 0.9);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { if (Math.sin(time*5 + i*2.4) < 0.3) continue; let x = [1.25, -0.45, 0.8][i], y = [-1.7, -2.05, -2.0][i]; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5)*0.3; y += 0.05 + Math.random()*0.12; pts.push([x, y]); }
      for (const [lw, col] of [[0.04, 'rgba(120,180,255,0.3)'], [0.011, 'rgba(235,245,255,0.95)']]) { ctx.strokeStyle = col; ctx.lineWidth = S*lw; ctx.beginPath(); pts.forEach(([px, py], k) => ctx[k ? 'lineTo' : 'moveTo'](px*S, py*S)); ctx.stroke(); } } ctx.restore();
    motes(ctx, S, time, '255,232,150', 12, 1.2, 2.1);
  };
})();
