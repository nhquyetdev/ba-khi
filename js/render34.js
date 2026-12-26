// v2.20.0 — Heaven's Threshold: the six weak foes of the first island. Same kit as the Holy City monsters.
// They stand on the right of a fight and face LEFT. Units: 1 = S, feet at (0,0), up is −y.
(() => {
  const TAU = Math.PI*2, X = R.extra, K = R.bossKit, { part, put, pair, glow, motes, wing, F, O, L, grad, M, limb, feather, ell } = K;
  const shade = (ctx, S, rx, a = 0.34) => { ctx.fillStyle = `rgba(12,8,30,${a})`; ell(ctx, S, 0, 0.02, rx, rx*0.22); ctx.fill(); };
  const eye = (c, x, y, r, iris) => { O(c, x, y, r, r*1.2, '#2a1a3a'); O(c, x, y + r*0.15, r*0.72, r*0.8, iris); O(c, x - r*0.3, y - r*0.4, r*0.34, r*0.34, '#ffffff'); O(c, x + r*0.3, y + r*0.45, r*0.16, r*0.16, 'rgba(255,255,255,0.8)'); };
  const leaf = (c, x, y, ang, len, w, fill, line) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len*0.45, -w, len, 0); c.quadraticCurveTo(len*0.45, w, 0, 0); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 0.012; c.stroke(); } L(c, [[len*0.08, 0], [len*0.82, 0]], 'rgba(255,255,255,0.6)', 0.01); c.restore(); };
  // one soft cloud silhouette from many circles: every rim first, then every fill on top
  const puffs = (c, list, rim, c0, c1) => { for (const [x, y, r] of list) O(c, x, y, r + 0.025, r + 0.025, rim);
    for (const [x, y, r] of list) O(c, x, y, r, r, grad(c, x - r*0.4, y - r, x + r*0.3, y + r, [c0, c0, c1])); };
  const zap = (ctx, S, x, y, len, seed, a) => { ctx.strokeStyle = `rgba(190,225,255,${a})`; ctx.lineWidth = S*0.016; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x*S, y*S); let px = x, py = y;
    for (let k = 0; k < 4; k++) { const v = Math.sin((seed + k)*91.7)*4375.85, j = v - Math.floor(v) - 0.5; px += len*0.25; py += j*len*0.55; ctx.lineTo(px*S, py*S); } ctx.stroke(); };

  // ═══════════ Cloud Ram — a sheep made of storm-washed cloud, with horns of gold ═══════════
  function ramLegs(c, back){ for (const x of back ? [-0.22, 0.34] : [-0.36, 0.2]) { limb(c, [[x, -0.42], [x - 0.02, -0.22], [x, -0.08]], 0.11, back ? '#8f88b0' : '#b8b2d8'); F(c, [[x - 0.075, -0.09], [x + 0.065, -0.09], [x + 0.08, 0], [x - 0.09, 0]], M(c, 'gold', x - 0.09, x + 0.08), '#3a2408', 0.014); } }
  const WOOL = [[-0.28, -0.6, 0.23], [0.02, -0.56, 0.27], [0.34, -0.6, 0.23], [0.5, -0.76, 0.17], [-0.2, -0.86, 0.22], [0.08, -0.9, 0.27], [0.34, -0.88, 0.22], [0.06, -0.7, 0.3], [-0.38, -0.74, 0.17]];
  function ramBody(c){ puffs(c, WOOL, '#6a74ac', '#ffffff', '#c2cdf2'); puffs(c, [[0.66, -0.78, 0.09], [0.71, -0.86, 0.065]], '#6a74ac', '#ffffff', '#ccd6f6');
    for (const [x, y, r] of [[-0.12, -0.7, 0.11], [0.2, -0.86, 0.12], [0.32, -0.62, 0.1], [0.02, -0.5, 0.09], [-0.18, -0.92, 0.08]]) { c.beginPath(); c.arc(x, y, r, 0.5, 3.6); c.strokeStyle = 'rgba(120,135,200,0.5)'; c.lineWidth = 0.022; c.stroke(); } }
  function ramHorn(c, k){ const pts = []; for (let i = 0; i <= 22; i++) { const t = i/22, a = -1.9 + t*4.9, r = 0.21*(1 - t*0.62); pts.push([k*(0.06 + Math.cos(a)*r + 0.1), Math.sin(a)*r]); }
    for (let i = 0; i < 22; i++) { const w = 0.13*(1 - i/22*0.75); L(c, [pts[i], pts[i + 1]], '#4a2c08', w + 0.028); } for (let i = 0; i < 22; i++) { const w = 0.13*(1 - i/22*0.75); L(c, [pts[i], pts[i + 1]], i % 3 ? '#e8b440' : '#a86c14', w); }
    L(c, pts.slice(2, 14), 'rgba(255,240,180,0.8)', 0.02); }
  function ramHead(c){ const sk = grad(c, -0.2, -0.22, 0.2, 0.24, ['#8c84b8', '#6a6098', '#4a4074']), ln = '#2a2050';
    for (const k of [-1, 1]) { c.save(); c.translate(k*0.19, -0.04); c.rotate(k*0.45); O(c, k*0.07, 0, 0.12, 0.055, sk, ln, 0.012); O(c, k*0.08, 0.005, 0.07, 0.028, '#c89ac0'); c.restore(); }
    F(c, [[-0.19, -0.1], [-0.2, -0.24, 0, -0.24], [0.2, -0.24, 0.19, -0.1], [0.17, 0.1, 0.09, 0.22], [0, 0.29, -0.09, 0.22], [-0.17, 0.1, -0.19, -0.1]], sk, ln, 0.016);
    O(c, 0, 0.17, 0.1, 0.075, '#b8aedc', ln, 0.01); for (const k of [-1, 1]) O(c, k*0.035, 0.15, 0.014, 0.022, '#2a2050'); L(c, [[-0.04, 0.21], [0, 0.235, 0.04, 0.21]], ln, 0.012);
    for (const k of [-1, 1]) { eye(c, k*0.09, -0.02, 0.048, '#58c8ff'); L(c, [[k*0.035, -0.11], [k*0.15, -0.085]], ln, 0.022); }
    puffs(c, [[-0.09, -0.22, 0.09], [0.09, -0.22, 0.09], [0, -0.28, 0.11]], '#6a74ac', '#ffffff', '#c8d2f4'); }
  X.hm_ram = (ctx, S, time) => { const br = Math.sin(time*2.1)*0.016, nod = Math.sin(time*1.3)*0.04;
    shade(ctx, S, 0.66);
    put(ctx, part('ram-blegs', S, [-0.34, -0.5, 0.48, 0.04], c => ramLegs(c, true)), S, 0, 0);
    put(ctx, part('ram-legs', S, [-0.48, -0.5, 0.34, 0.04], c => ramLegs(c, false)), S, 0, 0);
    put(ctx, part('ram-body', S, [-0.62, -1.24, 0.84, -0.24], ramBody, { line: 0 }), S, 0, br);
    for (const k of [-1, 1]) put(ctx, part('ram-horn' + k, S, [-0.42, -0.34, 0.42, 0.34], c => ramHorn(c, k), { lw: 0.012 }), S, -0.4 + k*0.1, -0.93 + br*1.4, nod);
    put(ctx, part('ram-head', S, [-0.4, -0.42, 0.4, 0.32], ramHead, { lw: 0.012 }), S, -0.42, -0.82 + br*1.4, nod);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const t = (time*1.6 + i*0.37) % 1; if (t < 0.28) zap(ctx, S, [-0.95, -0.2, 0.36][i], [-1.02, -1.18, -1.02][i], 0.34, Math.floor(time*1.6 + i*0.37) + i*7, 0.95*(1 - t/0.28)); }
    ctx.restore(); glow(ctx, S, -0.4, -0.95, 0.5, '130,190,255', 0.25 + 0.15*Math.sin(time*3)); motes(ctx, S, time, '190,220,255', 8, 0.7, 1.2);
  };

  // ═══════════ Dew Sprite — one bright drop of morning water that woke up ═══════════
  function dewBody(c){
    F(c, [[0, -0.78], [0.08, -0.56, 0.24, -0.42], [0.44, -0.24, 0.42, 0.02], [0.4, 0.36, 0, 0.36], [-0.4, 0.36, -0.42, 0.02], [-0.44, -0.24, -0.24, -0.42], [-0.08, -0.56, 0, -0.78]], grad(c, -0.3, -0.6, 0.25, 0.4, ['#e8fcff', '#8adcf8', '#3a92e0']), '#1c5898', 0.022);
    F(c, [[-0.31, 0.12], [-0.2, 0.33, 0.05, 0.31], [0.3, 0.29, 0.36, 0.06], [0.2, 0.2, 0, 0.21], [-0.2, 0.2, -0.31, 0.12]], 'rgba(200,250,255,0.6)');
    O(c, -0.25, -0.2, 0.055, 0.12, 'rgba(255,255,255,0.85)', null, 0, 0.5); O(c, -0.29, -0.03, 0.028, 0.034, 'rgba(255,255,255,0.8)');
    for (const x of [-0.19, 0.08]) eye(c, x, -0.03, 0.075, '#2a78d8');
    O(c, -0.29, 0.09, 0.055, 0.03, 'rgba(255,130,160,0.45)'); O(c, 0.2, 0.09, 0.055, 0.03, 'rgba(255,130,160,0.45)');
    F(c, [[-0.1, 0.1], [-0.06, 0.09, -0.01, 0.1], [-0.03, 0.17, -0.06, 0.17], [-0.09, 0.17, -0.1, 0.1]], '#14407a');
  }
  X.hm_dewling = (ctx, S, time) => { const hov = 0.5 + Math.sin(time*2.3)*0.07, sq = Math.sin(time*4.6)*0.025;
    shade(ctx, S, 0.34, 0.24);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const t = (time*0.6 + k/2) % 1; ctx.strokeStyle = `rgba(150,225,255,${(1 - t)*0.55})`; ctx.lineWidth = S*0.014; ell(ctx, S, 0, 0.01, 0.2 + t*0.45, (0.2 + t*0.45)*0.22); ctx.stroke(); } ctx.restore();
    const orbit = front => { for (let i = 0; i < 6; i++) { const a = time*1.4 + i*TAU/6; if ((Math.sin(a) > 0) !== front) continue; const x = Math.cos(a)*0.7, y = -hov - 0.12 + Math.sin(a)*0.2, r = 0.04 + 0.018*(i % 3);
        ctx.fillStyle = '#bfefff'; ctx.beginPath(); ctx.moveTo(x*S, (y - r*1.9)*S); ctx.quadraticCurveTo((x + r)*S, (y - r*0.5)*S, (x + r)*S, y*S); ctx.arc(x*S, y*S, r*S, 0, Math.PI); ctx.quadraticCurveTo((x - r)*S, (y - r*0.5)*S, x*S, (y - r*1.9)*S); ctx.fill(); glow(ctx, S, x, y, r*3, '110,200,255', 0.6); } };
    orbit(false);
    glow(ctx, S, 0, -hov - 0.1, 0.8, '110,205,255', 0.45);
    put(ctx, part('dew-body', S, [-0.46, -0.82, 0.46, 0.4], dewBody, { lw: 0.012, ol: '#123a6a', light: 0 }), S, 0, -hov, 0, 1 + sq, 1 - sq);
    for (const k of [-1, 1]) put(ctx, part('dew-hand', S, [-0.11, -0.11, 0.11, 0.11], c => { O(c, 0, 0, 0.09, 0.085, grad(c, -0.09, -0.09, 0.09, 0.09, ['#e8fcff', '#5ab4ec']), '#1c5898', 0.016); O(c, -0.03, -0.03, 0.02, 0.025, '#ffffff'); }), S, k*0.52, -hov + 0.08 + Math.sin(time*3 + k)*0.05);
    put(ctx, part('dew-leaf', S, [-0.36, -0.28, 0.36, 0.08], c => { leaf(c, 0, 0, -2.75, 0.34, 0.12, grad(c, -0.34, -0.2, 0, 0, ['#e8fff6', '#66c8b0']), '#1c6a5c'); leaf(c, 0, 0, -0.55, 0.3, 0.11, grad(c, 0, 0, 0.3, -0.18, ['#66c8b0', '#e8fff6']), '#1c6a5c'); O(c, 0, -0.02, 0.035, 0.035, '#fff2b0', '#b8862c', 0.01); }), S, 0, -hov - 0.76 - sq*0.6, Math.sin(time*1.8)*0.12);
    orbit(true); motes(ctx, S, time, '170,230,255', 7, 0.55, 1.3);
  };

  // ═══════════ Halo Moth — a soft bright moth with eyes of light on its wings ═══════════
  function mothUpper(c){ F(c, [[0.04, 0], [0.3, -0.62, 0.86, -0.72], [1.16, -0.74, 1.08, -0.46], [1.14, -0.2, 0.9, -0.08], [0.6, 0.12, 0.04, 0.08]], grad(c, 0, 0, 1.0, -0.7, ['#fff8dc', '#ffe4a0', '#c8a8f0', '#8a78d8']), '#5a3c8c', 0.022);
    for (const [x, y] of [[0.5, -0.42], [0.8, -0.54], [0.92, -0.34], [0.72, -0.14], [0.45, -0.02]]) L(c, [[0.08, 0.02], [x*0.55, y*0.75, x, y]], 'rgba(255,255,255,0.7)', 0.014);
    O(c, 0.72, -0.4, 0.17, 0.17, '#5a3c9c'); O(c, 0.72, -0.4, 0.12, 0.12, '#ffd860'); O(c, 0.72, -0.4, 0.065, 0.065, '#3a2468'); O(c, 0.69, -0.44, 0.028, 0.028, '#ffffff');
    for (let i = 0; i < 6; i++) O(c, 1.05 - i*0.02 - (i > 3 ? (i - 3)*0.08 : 0), -0.6 + i*0.095, 0.022, 0.022, '#fffdf0'); }
  function mothLower(c){ F(c, [[0.03, 0], [0.5, -0.04, 0.72, 0.22], [0.82, 0.46, 0.56, 0.52], [0.46, 0.74, 0.3, 0.56], [0.08, 0.42, 0.03, 0]], grad(c, 0, 0, 0.7, 0.6, ['#fff6d8', '#f8c8e0', '#9a80d8']), '#5a3c8c', 0.022);
    for (const [x, y] of [[0.58, 0.24], [0.5, 0.42], [0.32, 0.48]]) L(c, [[0.06, 0.04], [x*0.5, y*0.6, x, y]], 'rgba(255,255,255,0.7)', 0.013);
    O(c, 0.44, 0.26, 0.085, 0.085, '#5a3c9c'); O(c, 0.44, 0.26, 0.05, 0.05, '#ffd860'); O(c, 0.42, 0.24, 0.018, 0.018, '#ffffff'); }
  function mothBody(c){
    for (let i = 4; i >= 0; i--) O(c, 0.02 + i*0.012, 0.14 + i*0.11, 0.13 - i*0.016, 0.085, grad(c, -0.12, 0, 0.14, 0, ['#fff0b8', '#e8b848', '#a87820']), '#6a4410', 0.012);
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) limb(c, [[k*0.06, -0.02 + i*0.08], [k*(0.2 + i*0.03), 0.04 + i*0.12], [k*(0.16 + i*0.04), 0.16 + i*0.13]], 0.022, '#7a5ca8');
    puffs(c, [[-0.1, 0, 0.11], [0.1, 0, 0.11], [0, -0.06, 0.13], [0, 0.07, 0.11]], '#8a74b8', '#ffffff', '#e8dcf8');
    O(c, -0.02, -0.25, 0.17, 0.15, grad(c, -0.17, -0.4, 0.17, -0.1, ['#ffffff', '#f4ecff', '#c8b4e4']), '#6a548c', 0.014);
    for (const x of [-0.11, 0.06]) eye(c, x, -0.24, 0.058, '#8a58e0');
    for (const k of [-1, 1]) { const tip = [k*0.44, -0.74]; L(c, [[k*0.06 - 0.02, -0.38], [k*0.14, -0.72, tip[0], tip[1]]], '#5a3c8c', 0.022); for (let i = 1; i < 7; i++) { const t = i/7, u = 1 - t, x = u*u*(k*0.06 - 0.02) + 2*u*t*k*0.14 + t*t*tip[0], y = u*u*(-0.38) + 2*u*t*(-0.72) + t*t*tip[1]; L(c, [[x, y], [x + k*0.08, y + 0.03]], '#8a6cc0', 0.012); L(c, [[x, y], [x - k*0.01, y - 0.075]], '#8a6cc0', 0.012); } O(c, tip[0], tip[1], 0.03, 0.03, '#ffe080', '#8a5a14', 0.008); } }
  X.hm_moth = (ctx, S, time) => { const hov = 0.92 + Math.sin(time*1.9)*0.09, beat = Math.sin(time*7), f = 0.84 + 0.16*beat, f2 = 0.86 + 0.14*Math.sin(time*7 - 0.7);
    shade(ctx, S, 0.4, 0.22);
    glow(ctx, S, 0, -hov, 1.25, '255,225,150', 0.3);
    const up = part('moth-up', S*0.95, [-0.02, -0.82, 1.2, 0.16], mothUpper, { light: 0, lw: 0.012 }), lo = part('moth-lo', S*0.95, [-0.02, -0.06, 0.86, 0.72], mothLower, { light: 0, lw: 0.012 });
    for (const k of [-1, 1]) { put(ctx, lo, S, k*0.05, -hov + 0.02, k*-0.08*beat, k*f2*0.95, 0.95); put(ctx, up, S, k*0.06, -hov - 0.04, k*-0.14*beat, k*f*0.95, 0.95); }
    put(ctx, part('moth-body', S, [-0.56, -0.82, 0.56, 0.72], mothBody, { lw: 0.012 }), S, 0, -hov, Math.sin(time*1.1)*0.04);
    for (const k of [-1, 1]) { glow(ctx, S, k*0.68, -hov - 0.42, 0.24, '255,215,110', 0.5 + 0.35*Math.sin(time*3 + k)); glow(ctx, S, k*0.42, -hov + 0.26, 0.14, '255,190,220', 0.4); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,170,0.95)'; ctx.lineWidth = S*0.026; ell(ctx, S, -0.02, -hov - 0.56 + Math.sin(time*2.4)*0.015, 0.16, 0.045); ctx.stroke(); ctx.restore();
    motes(ctx, S, time, '255,230,150', 14, 0.9, 1.7, 0.022, 0.16);
  };

  // ═══════════ Silverleaf Sprout — a young tree of the silver forest that walks ═══════════
  function sproutTrunk(c){ const bark = grad(c, -0.26, 0, 0.26, 0, ['#c8c4d8', '#fbfaff', '#dcd8ea', '#9c96b4']), ln = '#4e4668';
    for (const [k, x] of [[-1, -0.16], [1, 0.16], [-1, -0.04]]) limb(c, [[x*0.5, -0.3], [x*1.6, -0.14], [x*1.9 + k*0.06, -0.01]], 0.1, '#bcb4d0');
    F(c, [[-0.2, -0.82], [0.2, -0.82], [0.24, -0.5, 0.2, -0.3], [0.18, -0.16, 0, -0.18], [-0.18, -0.16, -0.2, -0.3], [-0.26, -0.52, -0.2, -0.82]], bark, ln, 0.018);
    for (const [x, y, w] of [[0.06, -0.3, 0.09], [-0.02, -0.74, 0.11], [0.1, -0.62, 0.07]]) L(c, [[x, y], [x + w*0.5, y - 0.018, x + w, y]], 'rgba(78,70,104,0.6)', 0.018);
    for (const x of [-0.12, 0.05]) eye(c, x, -0.56, 0.055, '#38b898');
    O(c, -0.17, -0.47, 0.04, 0.024, 'rgba(255,130,150,0.45)'); O(c, 0.11, -0.47, 0.04, 0.024, 'rgba(255,130,150,0.45)'); L(c, [[-0.07, -0.46], [-0.035, -0.425, 0, -0.46]], ln, 0.016); }
  const LEAVES = ['#2c7c70', '#4eac98', '#86d4c0', '#c8f4e4'];
  function sproutCrown(c){ const blob = [[-0.34, -0.14, 0.24], [0.34, -0.14, 0.24], [-0.16, -0.34, 0.27], [0.18, -0.36, 0.26], [0, -0.14, 0.3], [0, -0.48, 0.2]];
    puffs(c, blob, '#14504a', '#8ad8c4', '#2c7c70');
    for (let i = 0; i < 44; i++) { const v = Math.sin(i*53.3)*9871.3, a = v - Math.floor(v), w = Math.sin(i*17.9)*5231.7, b = w - Math.floor(w), x = (a - 0.5)*0.92, y = -0.3 + (b - 0.5)*0.5 + Math.abs(x)*0.2; leaf(c, x, y, a*2 - 2.4 + (x > 0 ? 0.9 : -0.3), 0.13, 0.055, LEAVES[1 + i % 3]); }
    for (const [x, y] of [[-0.36, -0.08], [0.3, -0.3], [0.04, -0.52]]) { O(c, x, y, 0.065, 0.072, grad(c, x - 0.06, y - 0.07, x + 0.06, y + 0.07, ['#fffce0', '#ffd860', '#d89020']), '#7a5010', 0.012); O(c, x - 0.022, y - 0.026, 0.016, 0.02, '#ffffff'); } }
  function sproutArm(c){ limb(c, [[0, 0], [0.16, 0.02], [0.26, -0.1]], 0.075, '#cac4dc'); limb(c, [[0.16, 0.02], [0.28, 0.08]], 0.05, '#cac4dc'); leaf(c, 0.26, -0.1, -1.2, 0.2, 0.08, '#86d4c0', '#14504a'); leaf(c, 0.26, -0.1, -0.3, 0.17, 0.07, '#4eac98', '#14504a'); }
  X.hm_sapling = (ctx, S, time) => { const br = Math.sin(time*1.8)*0.012, sway = Math.sin(time*1.4)*0.06, wave = Math.sin(time*2.7)*0.16;
    shade(ctx, S, 0.5);
    const arm = part('sprout-arm', S, [-0.06, -0.36, 0.48, 0.14], sproutArm);
    put(ctx, arm, S, 0.18, -0.58 + br, 0.1 + wave*0.5); put(ctx, arm, S, -0.18, -0.6 + br, -0.15 - wave, -1, 1);
    put(ctx, part('sprout-trunk', S, [-0.44, -0.86, 0.44, 0.06], sproutTrunk), S, 0, br*0.6);
    put(ctx, part('sprout-crown', S, [-0.66, -0.74, 0.66, 0.2], sproutCrown, { lw: 0.012 }), S, 0, -0.84 + br, sway);
    for (const [x, y] of [[-0.36, -0.92], [0.3, -1.14], [0.04, -1.36]]) glow(ctx, S, x + sway*0.3, y + br, 0.22, '255,220,120', 0.55 + 0.3*Math.sin(time*2.6 + x*9));
    for (let i = 0; i < 4; i++) { const t = (time*0.24 + i*0.27) % 1; ctx.save(); ctx.translate((-0.45 + i*0.3 + Math.sin(t*7 + i)*0.14)*S, (-1.1 + t*1.08)*S); ctx.rotate(t*6 + i); ctx.globalAlpha = Math.sin(t*Math.PI); ctx.fillStyle = '#b8ecdc'; ctx.beginPath(); ctx.ellipse(0, 0, S*0.055, S*0.024, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    motes(ctx, S, time, '190,255,230', 8, 0.7, 1.5);
  };

  // ═══════════ ELITE · Silver Stag — keeper of the western wood, a small sun held in its antlers ═══════════
  const COAT = ['#8c94be', '#dfe4f8', '#ffffff', '#c6cce8', '#7e86b2'];
  function stagLeg(c, x, hipY, bend, col){ limb(c, [[x, hipY], [x + bend, -0.5], [x + bend*0.3, -0.12]], 0.105, col); F(c, [[x + bend*0.3 - 0.06, -0.13], [x + bend*0.3 + 0.055, -0.13], [x + bend*0.3 + 0.065, 0], [x + bend*0.3 - 0.08, 0]], M(c, 'steel', x - 0.1, x + 0.1), '#2a2858', 0.014); }
  function stagBack(c){ stagLeg(c, -0.2, -0.9, -0.05, '#aab0d4'); stagLeg(c, 0.52, -0.95, 0.16, '#aab0d4'); }
  function stagBody(c){ const coat = grad(c, -0.1, -1.4, 0.2, -0.7, ['#ffffff', '#dfe4f8', '#98a0c8']), ln = '#4a5084';
    F(c, [[-0.42, -1.28], [-0.1, -1.36, 0.2, -1.26], [0.52, -1.34, 0.68, -1.12], [0.76, -0.9, 0.56, -0.8], [0.2, -0.74, -0.14, -0.76], [-0.42, -0.78, -0.5, -0.98], [-0.54, -1.18, -0.42, -1.28]], coat, ln, 0.018);
    F(c, [[0.62, -1.2], [0.82, -1.3, 0.86, -1.12], [0.78, -1.02, 0.68, -1.04]], '#ffffff', ln, 0.014);
    F(c, [[-0.04, -1.32], [0.18, -1.28, 0.34, -1.3], [0.36, -0.86], [0.16, -0.94, -0.08, -0.88]], grad(c, -0.08, 0, 0.36, 0, ['#2a3c8c', '#4668d8', '#2a3c8c']), '#e8c25c', 0.028);
    for (let k = 0; k < 8; k++) L(c, [[0.14, -1.09], [0.14 + Math.cos(k*TAU/8)*(k % 2 ? 0.055 : 0.1), -1.09 + Math.sin(k*TAU/8)*(k % 2 ? 0.055 : 0.1)]], '#ffe29a', 0.018);
    stagLeg(c, -0.34, -0.94, -0.1, '#e4e8fa'); stagLeg(c, 0.4, -0.98, 0.2, '#e4e8fa');
    F(c, [[-0.52, -1.12], [-0.7, -1.4, -0.72, -1.7], [-0.46, -1.76], [-0.4, -1.48, -0.18, -1.3], [-0.24, -1.14, -0.3, -0.96], [-0.4, -1.04, -0.42, -0.9], [-0.46, -1.02, -0.56, -0.94], [-0.52, -1.12]], coat, ln, 0.018);
    for (const [x, y, x2, y2] of [[-0.5, -1.34, -0.42, -1.04], [-0.4, -1.32, -0.32, -1.1], [-0.56, -1.5, -0.5, -1.2]]) L(c, [[x, y], [x + 0.01, (y + y2)/2, x2, y2]], 'rgba(120,128,180,0.45)', 0.018);
    L(c, [[-0.66, -1.5], [-0.5, -1.38, -0.34, -1.46]], '#e8c25c', 0.04); O(c, -0.5, -1.4, 0.04, 0.048, '#7ad8ff', '#7a5010', 0.012); }
  function stagHead(c){ const coat = grad(c, -0.3, -0.2, 0.15, 0.2, ['#ffffff', '#e4e8fa', '#98a0c8']), ln = '#4a5084';
    for (const [x, a] of [[0.1, -0.55], [-0.04, -1.2]]) { c.save(); c.translate(x, -0.13); c.rotate(a); F(c, [[0, -0.045], [0.14, -0.09, 0.27, 0], [0.14, 0.08, 0, 0.045]], '#e8ecfc', ln, 0.014); F(c, [[0.05, -0.02], [0.14, -0.045, 0.21, 0], [0.14, 0.035, 0.05, 0.02]], '#e8b0c8'); c.restore(); }
    F(c, [[0.14, -0.08], [0.08, -0.2, -0.06, -0.18], [-0.18, -0.12, -0.38, 0.1], [-0.42, 0.2, -0.32, 0.23], [-0.2, 0.24, -0.06, 0.16], [0.14, 0.12, 0.14, -0.08]], coat, ln, 0.018);
    O(c, -0.36, 0.15, 0.052, 0.045, '#8890bc', ln, 0.01, -0.6); L(c, [[-0.34, 0.2], [-0.24, 0.2, -0.17, 0.17]], ln, 0.012);
    eye(c, -0.1, -0.02, 0.046, '#48b8f8'); L(c, [[-0.17, -0.08], [-0.1, -0.11, -0.03, -0.085]], ln, 0.018);
    F(c, [[-0.03, -0.17], [0.015, -0.11], [-0.03, -0.05], [-0.075, -0.11]], '#ffe07a', '#8a5a14', 0.01); }
  const TINES = [[[0, 0], [0.1, -0.24], [0.3, -0.42], [0.42, -0.66]], [[0.1, -0.24], [0.04, -0.46], [0.08, -0.62]], [[0.3, -0.42], [0.55, -0.5], [0.68, -0.68]], [[0.2, -0.33], [0.3, -0.56], [0.24, -0.76]], [[0.04, -0.1], [-0.08, -0.26], [-0.04, -0.4]]];
  const TIPS = [[0.42, -0.66], [0.08, -0.62], [0.68, -0.68], [0.24, -0.76], [-0.04, -0.4]];
  function antler(c){ for (const [i, t] of TINES.entries()) { const w = i ? 0.04 : 0.07; L(c, t, '#6a4408', w + 0.026); } for (const [i, t] of TINES.entries()) { const w = i ? 0.04 : 0.07; L(c, t, '#f0cc60', w); L(c, t, 'rgba(255,250,215,0.85)', w*0.3); }
    for (const [x, y] of TIPS) { for (let k = 0; k < 5; k++) O(c, x + Math.cos(k*TAU/5)*0.04, y + Math.sin(k*TAU/5)*0.04, 0.032, 0.032, '#ffffff', '#c890b0', 0.006); O(c, x, y, 0.024, 0.024, '#ffd860'); } }
  X.he_stag = (ctx, S0, time) => { const S = S0*0.84, br = Math.sin(time*1.5)*0.012, nod = Math.sin(time*1.0)*0.035;
    ctx.save(); ctx.translate(S*0.16, 0);
    shade(ctx, S, 0.72);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(190,225,255,0.4)'; ctx.lineWidth = S*0.014; ell(ctx, S, 0, 0.02, 0.86, 0.2); ctx.stroke(); ctx.restore();
    const hx = -0.68, hy = -1.76 + br*1.6;
    // the little sun between the antlers
    glow(ctx, S, hx + 0.08, hy - 0.62, 0.75, '255,222,140', 0.6 + 0.18*Math.sin(time*2));
    ctx.save(); ctx.translate((hx + 0.08)*S, (hy - 0.62)*S); ctx.rotate(time*0.35); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,150,0.55)'; for (let i = 0; i < 12; i++) { ctx.rotate(TAU/12); ctx.beginPath(); ctx.moveTo(-0.025*S, -0.15*S); ctx.lineTo(0, -(i % 2 ? 0.25 : 0.34)*S); ctx.lineTo(0.025*S, -0.15*S); ctx.fill(); } ctx.fillStyle = '#fff6cc'; ctx.beginPath(); ctx.arc(0, 0, 0.11*S, 0, TAU); ctx.fill(); ctx.restore();
    const ant = part('stag-antler', S, [-0.14, -0.84, 0.76, 0.06], antler, { lw: 0.012 });
    put(ctx, ant, S, hx - 0.04, hy - 0.13, -0.12 + nod, -0.95, 0.95); put(ctx, ant, S, hx + 0.1, hy - 0.13, 0.04 + nod);
    put(ctx, part('stag-back', S, [-0.4, -1.0, 0.8, 0.04], stagBack), S, 0, 0);
    put(ctx, part('stag-body', S, [-0.8, -1.82, 0.9, 0.04], stagBody), S, 0, br*0.5);
    put(ctx, part('stag-head', S, [-0.46, -0.44, 0.38, 0.28], stagHead, { lw: 0.012 }), S, hx, hy, nod);
    for (const [x, y] of TIPS) { glow(ctx, S, hx + 0.1 + x, hy - 0.13 + y, 0.13, '255,240,190', 0.55 + 0.4*Math.sin(time*3 + x*11)); glow(ctx, S, hx - 0.04 - x*0.95, hy - 0.13 + y*0.95, 0.13, '255,240,190', 0.55 + 0.4*Math.sin(time*3 + y*11)); }
    glow(ctx, S, hx - 0.1, hy - 0.02, 0.12, '130,210,255', 0.8);
    motes(ctx, S, time, '210,235,255', 16, 1.0, 2.4, 0.022, 0.15);
    ctx.restore();
  };

  // ═══════════ ELITE · Bell Keeper — a tall hooded warden who rings the village hours ═══════════
  function keeperRobe(c){ const ln = '#4a3c70';
    F(c, [[-0.24, -1.62], [0.24, -1.62], [0.34, -1.0, 0.5, -0.06], [0.3, -0.12], [0.18, 0], [0, -0.1], [-0.18, 0], [-0.3, -0.12], [-0.5, -0.06], [-0.34, -1.0, -0.24, -1.62]], grad(c, -0.5, 0, 0.5, 0, ['#b8b0d8', '#ffffff', '#ece8fa', '#9c94c0']), ln, 0.02);
    for (const [x, k] of [[-0.26, -1], [-0.15, -1], [0.16, 1], [0.27, 1]]) L(c, [[x*0.55, -1.2], [x + k*0.03, -0.6, x*1.45, -0.1]], 'rgba(100,88,150,0.4)', 0.028);
    F(c, [[-0.13, -1.56], [0.13, -1.56], [0.16, -0.3], [0, -0.18], [-0.16, -0.3]], grad(c, -0.16, 0, 0.16, 0, ['#1c2c70', '#3c58b8', '#1c2c70']), '#e8c25c', 0.032);
    for (const y of [-1.2, -0.86, -0.52]) { O(c, 0, y, 0.055, 0.055, M(c, 'gold', -0.055, 0.055), '#3a2408', 0.012); O(c, 0, y, 0.022, 0.022, '#fff4c0'); }
    F(c, [[-0.3, -1.34], [0.3, -1.34], [0.29, -1.22], [0, -1.14, -0.29, -1.22]], M(c, 'gold', -0.3, 0.3), '#3a2408', 0.016);
    F(c, [[-0.34, -1.72], [-0.14, -1.84, 0, -1.82], [0.14, -1.84, 0.34, -1.72], [0.4, -1.5, 0.36, -1.42], [0.18, -1.52], [0, -1.4], [-0.18, -1.52], [-0.36, -1.42], [-0.4, -1.5, -0.34, -1.72]], grad(c, -0.4, -1.84, 0.4, -1.4, ['#ffffff', '#f4d888', '#c89028']), '#5a3c10', 0.018); }
  function keeperHood(c){ F(c, [[0, -0.34], [0.32, -0.28, 0.3, 0.02], [0.3, 0.2, 0.22, 0.3], [0, 0.18, -0.22, 0.3], [-0.3, 0.2, -0.3, 0.02], [-0.32, -0.28, 0, -0.34]], grad(c, -0.3, -0.34, 0.3, 0.3, ['#ffffff', '#e8e4f8', '#a89cc8']), '#4a3c70', 0.02);
    O(c, -0.01, 0.01, 0.18, 0.21, '#141032');
    F(c, [[-0.13, -0.09], [-0.01, -0.15, 0.11, -0.09], [0.13, 0.05, 0.04, 0.15], [-0.01, 0.19, -0.06, 0.15], [-0.15, 0.05, -0.13, -0.09]], grad(c, -0.14, -0.14, 0.12, 0.18, ['#ffffff', '#f0ecfc', '#c4bce0']), '#6a5c94', 0.012);
    for (const k of [-1, 1]) L(c, [[-0.01 + k*0.09, -0.015], [-0.01 + k*0.055, 0.02, -0.01 + k*0.025, 0.005]], '#3a2c60', 0.018); L(c, [[-0.01, -0.13], [-0.01, -0.06]], '#c89028', 0.022); O(c, -0.01, -0.045, 0.018, 0.018, '#c89028'); L(c, [[-0.045, 0.09], [-0.01, 0.105, 0.025, 0.09]], '#8a7cb0', 0.01);
    L(c, [[-0.24, -0.14], [-0.16, -0.29, 0, -0.29], [0.16, -0.29, 0.24, -0.14]], '#e8c25c', 0.028); }
  function bell(c){ L(c, [[0, 0], [0, 0.08]], '#8a6418', 0.03); F(c, [[-0.09, 0.08], [0.09, 0.08], [0.13, 0.1, 0.14, 0.2], [0.17, 0.42, 0.28, 0.5], [0.3, 0.57, 0.24, 0.57], [-0.24, 0.57], [-0.3, 0.57, -0.28, 0.5], [-0.17, 0.42, -0.14, 0.2], [-0.13, 0.1, -0.09, 0.08]], M(c, 'gold', -0.28, 0.28), '#3a2408', 0.022);
    for (const y of [0.19, 0.45]) L(c, [[-0.16 - (y - 0.2)*0.3, y], [0, y + 0.035, 0.16 + (y - 0.2)*0.3, y]], '#7a5010', 0.022); L(c, [[-0.1, 0.15], [-0.11, 0.34, -0.19, 0.49]], 'rgba(255,250,210,0.85)', 0.035); }
  function keeperStaff(c){ c.fillStyle = grad(c, -0.035, 0, 0.035, 0, ['#4a2c10', '#c89458', '#4a2c10']); c.fillRect(-0.033, -2.16, 0.066, 2.16);
    for (const y of [-2.16, -1.2, -0.3]) { c.fillStyle = M(c, 'gold', -0.06, 0.06); c.fillRect(-0.06, y, 0.12, 0.07); }
    L(c, [[0, -2.14], [-0.06, -2.4, -0.28, -2.36], [-0.46, -2.3, -0.42, -2.08]], '#3a2408', 0.085); L(c, [[0, -2.14], [-0.06, -2.4, -0.28, -2.36], [-0.46, -2.3, -0.42, -2.08]], '#e8b440', 0.056); O(c, 0.0, -2.24, 0.06, 0.075, '#7ad8ff', '#7a5010', 0.016); }
  X.he_keeper = (ctx, S0, time) => { const S = S0*0.9, br = Math.sin(time*1.25)*0.012, sw = Math.sin(time*2.2)*0.2, fl = Math.sin(time*1.5)*0.05;
    shade(ctx, S, 0.64);
    glow(ctx, S, 0, -1.5, 1.2, '255,220,140', 0.22);
    pair(ctx, wing(S*0.8, 'gold'), S*0.8, 0.22, -1.92 + br, -0.34 - fl, 0.52);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,232,150,0.9)'; ctx.lineWidth = S*0.028; ctx.beginPath(); ctx.ellipse(0, (-1.98 + br)*S, 0.42*S, 0.42*S, 0, 0, TAU); ctx.stroke(); ctx.lineWidth = S*0.008; for (let i = 0; i < 12; i++) { const a = i/12*TAU + time*0.2; ctx.beginPath(); ctx.moveTo(Math.cos(a)*0.45*S, (-1.98 + br + Math.sin(a)*0.45)*S); ctx.lineTo(Math.cos(a)*0.53*S, (-1.98 + br + Math.sin(a)*0.53)*S); ctx.stroke(); } ctx.restore();
    put(ctx, part('keep-robe', S, [-0.54, -1.88, 0.54, 0.04], keeperRobe), S, 0, br);
    put(ctx, part('keep-hood', S, [-0.34, -0.38, 0.34, 0.34], keeperHood, { lw: 0.012 }), S, 0, -1.93 + br, -0.03 + Math.sin(time*0.8)*0.025);
    const sx = -0.66;
    put(ctx, part('keep-staff', S, [-0.52, -2.46, 0.1, 0.02], keeperStaff), S, sx, 0);
    put(ctx, part('keep-bell', S, [-0.32, -0.02, 0.32, 0.6], bell, { lw: 0.012 }), S, sx - 0.42, -2.09, sw);
    const bx = sx - 0.42 - Math.sin(sw)*0.55, by = -2.09 + Math.cos(sw)*0.55;
    O_live(ctx, S, bx, by + 0.02);
    // each swing sends out a ring of sound
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const t = (time*0.7 + k/3) % 1; ctx.strokeStyle = `rgba(255,228,150,${(1 - t)*0.6})`; ctx.lineWidth = S*0.016; for (const d of [0, Math.PI]) { ctx.beginPath(); ctx.arc(bx*S, (by - 0.22)*S, (0.34 + t*0.55)*S, d - 0.6, d + 0.6); ctx.stroke(); } } ctx.restore();
    for (const [x, y] of [[0.3, -1.3], [-0.6, -1.18]]) { limb_live(ctx, S, x > 0 ? [[0.3, -1.66 + br], [0.46, -1.28 + br], [0.2, -1.16 + br]] : [[-0.3, -1.66 + br], [-0.5, -1.3 + br], [-0.66, -1.2]]); }
    motes(ctx, S, time, '255,226,150', 14, 1.0, 2.5, 0.022, 0.14);
  };
  // the bell's clapper and the sleeves are drawn live (they follow the swing and the breath)
  function O_live(ctx, S, x, y){ ctx.fillStyle = '#5a3c10'; ctx.beginPath(); ctx.arc(x*S, y*S, 0.055*S, 0, TAU); ctx.fill(); glow(ctx, S, x, y - 0.14, 0.3, '255,220,130', 0.55); }
  function limb_live(ctx, S, pts){ ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, col] of [[0.19, '#3a2c60'], [0.155, '#e4e0f6']]) { ctx.strokeStyle = col; ctx.lineWidth = w*S; ctx.beginPath(); ctx.moveTo(pts[0][0]*S, pts[0][1]*S); ctx.quadraticCurveTo(pts[1][0]*S, pts[1][1]*S, pts[2][0]*S, pts[2][1]*S); ctx.stroke(); }
    const [x, y] = pts[2]; ctx.fillStyle = '#e0ac3a'; ctx.beginPath(); ctx.arc(x*S, y*S, 0.085*S, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 0.018*S; ctx.stroke(); }
})();
