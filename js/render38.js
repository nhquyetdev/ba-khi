// v2.24.0 — six more foes for Heaven's Threshold, so every level area has its own mix. Same kit as render34.
// They stand on the right of a fight and face LEFT. Units: 1 = S, feet at (0,0), up is −y.
'use strict';
(() => {
  const TAU = Math.PI*2, X = R.extra, K = R.bossKit, { part, put, pair, glow, motes, wing, F, O, L, grad, M, limb, feather, ell, legs, cuirass, tassets, pauldron, cape } = K;
  const shade = (ctx, S, rx, a = 0.34) => { ctx.fillStyle = `rgba(12,8,30,${a})`; ell(ctx, S, 0, 0.02, rx, rx*0.22); ctx.fill(); };
  const eye = (c, x, y, r, iris) => { O(c, x, y, r, r*1.2, '#2a1a3a'); O(c, x, y + r*0.15, r*0.72, r*0.8, iris); O(c, x - r*0.3, y - r*0.4, r*0.34, r*0.34, '#ffffff'); O(c, x + r*0.3, y + r*0.45, r*0.16, r*0.16, 'rgba(255,255,255,0.8)'); };

  // ═══════════ Harp Sparrow — a little songbird; its two long tail plumes curve into the shape of a lyre ═══════════
  const GOLDS = ['#fff4c0', '#f4bc48', '#b87018'];
  function sparrowTail(c){ const ln = '#6a3a10';
    const plume = (pts, w) => { L(c, pts, ln, w + 0.035); L(c, pts, grad(c, 0, 0.2, 0.55, -0.5, ['#c87a28', '#f8c850', '#fff2b0']), w); L(c, pts, 'rgba(255,255,255,0.55)', w*0.22); };
    for (const x of [0.39, 0.45, 0.51, 0.57]) L(c, [[x, -0.51 + (x - 0.39)*0.4], [x - 0.02, 0.07 - (x - 0.39)*0.25]], 'rgba(255,240,180,0.9)', 0.01);   // the strings
    L(c, [[0.3, -0.45], [0.66, -0.42]], ln, 0.052); L(c, [[0.3, -0.45], [0.66, -0.42]], '#f8c850', 0.024);
    plume([[0, -0.01], [0.3, -0.04, 0.28, -0.26], [0.25, -0.46, 0.44, -0.52], [0.56, -0.54, 0.55, -0.44]], 0.06);
    plume([[0, 0.04], [0.34, 0.18, 0.56, 0.02], [0.72, -0.12, 0.62, -0.28], [0.54, -0.4, 0.7, -0.45]], 0.06);
    for (const [x, y] of [[0.55, -0.43], [0.71, -0.45]]) O(c, x, y, 0.042, 0.042, '#fff0a8', ln, 0.014); }
  function sparrowBody(c){ const ln = '#6a3a10';
    F(c, [[-0.3, -0.32], [-0.12, -0.14, 0.08, -0.15], [0.26, -0.14, 0.34, -0.03], [0.24, 0.14, 0.02, 0.19], [-0.24, 0.2, -0.3, -0.04]], grad(c, -0.2, -0.22, 0.2, 0.2, ['#ffe9a8', '#f4bc48', '#c87a28']), ln, 0.022);
    F(c, [[-0.29, -0.08], [-0.1, -0.04, 0.1, 0.12], [0.0, 0.18, -0.14, 0.16], [-0.27, 0.1, -0.29, -0.08]], grad(c, -0.3, -0.05, 0, 0.2, ['#fffdf4', '#ffeec8']));
    for (const [x, y, a, len] of [[-0.21, -0.39, -1.75, 0.19], [-0.17, -0.39, -1.15, 0.17], [-0.14, -0.36, -0.6, 0.13]]) feather(c, x, y, a, len, 0.08, grad(c, 0, 0, len, 0, ['#f4bc48', '#fff2b0']), ln);
    O(c, -0.21, -0.23, 0.185, 0.175, grad(c, -0.34, -0.38, -0.08, -0.08, ['#fff8dc', '#ffd870', '#eca030']), ln, 0.022);
    O(c, -0.25, -0.16, 0.11, 0.085, '#fffaee');
    F(c, [[-0.37, -0.29], [-0.56, -0.29], [-0.38, -0.21]], '#ffa830', '#7a3808', 0.018); F(c, [[-0.38, -0.19], [-0.52, -0.16], [-0.35, -0.13]], '#e87818', '#7a3808', 0.018);
    eye(c, -0.25, -0.26, 0.056, '#b85018'); O(c, -0.17, -0.17, 0.042, 0.024, 'rgba(255,100,80,0.55)'); }
  function sparrowWing(c){ const ln = '#6a3a10';     // shoulder at (0,0), the tip points back
    F(c, [[-0.02, -0.07], [0.22, -0.17, 0.5, -0.07], [0.34, -0.02], [0.47, 0.05], [0.29, 0.07], [0.37, 0.16], [0.14, 0.14, -0.02, 0.07]], grad(c, 0, -0.08, 0.45, 0.1, GOLDS), ln, 0.022);
    F(c, [[0.0, -0.06], [0.16, -0.11, 0.26, -0.02], [0.2, 0.01], [0.22, 0.05], [0.14, 0.07, 0.0, 0.05]], grad(c, 0, -0.08, 0.24, 0.05, ['#fffaea', '#ffdf88']), ln, 0.014);
    for (const [x, y] of [[0.4, -0.055], [0.36, 0.035], [0.29, 0.11]]) L(c, [[0.2, y*0.3], [x, y]], 'rgba(150,80,20,0.7)', 0.011); }
  const note = (ctx, S, x, y, a) => { ctx.fillStyle = ctx.strokeStyle = `rgba(255,224,130,${a})`; ell(ctx, S, x, y, 0.045, 0.032); ctx.fill(); ctx.lineWidth = S*0.014; ctx.beginPath(); ctx.moveTo((x + 0.042)*S, y*S); ctx.lineTo((x + 0.042)*S, (y - 0.17)*S); ctx.quadraticCurveTo((x + 0.11)*S, (y - 0.15)*S, (x + 0.1)*S, (y - 0.08)*S); ctx.stroke(); };
  X.hm_sparrow = (ctx, S, time) => { const hov = 0.76 + Math.sin(time*3.1)*0.07, flap = Math.sin(time*8);
    shade(ctx, S, 0.34, 0.22); glow(ctx, S, 0, -hov, 0.9, '255,214,130', 0.3);
    ctx.save(); ctx.translate(0.02*S, -hov*S); ctx.scale(1.18, 1.18);
    put(ctx, part('spar2-tail', S, [-0.06, -0.62, 0.8, 0.24], sparrowTail, { lw: 0.012 }), S, 0.27, -0.03, Math.sin(time*2)*0.07);
    const w = part('spar2-wing', S, [-0.08, -0.24, 0.56, 0.22], sparrowWing, { lw: 0.012 });
    put(ctx, w, S, -0.02, -0.11, -1.05 + flap*0.45, 0.85, 0.85);
    for (const x of [-0.06, 0.07]) { ctx.strokeStyle = '#7a3808'; ctx.lineCap = 'round'; ctx.lineWidth = S*0.022; ctx.beginPath(); ctx.moveTo(x*S, 0.16*S); ctx.lineTo((x + 0.02)*S, 0.25*S); ctx.lineTo((x - 0.045)*S, 0.27*S); ctx.moveTo((x + 0.02)*S, 0.25*S); ctx.lineTo((x + 0.02)*S, 0.29*S); ctx.stroke(); }
    put(ctx, part('spar2-body', S, [-0.6, -0.62, 0.38, 0.24], sparrowBody, { lw: 0.012 }), S, 0, 0, Math.sin(time*1.6)*0.05);
    put(ctx, w, S, -0.04, -0.03, -0.45 + flap*0.55);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const t = (time*0.45 + i/3) % 1; note(ctx, S, -0.68 - t*0.35 + Math.sin(t*8 + i)*0.07, -hov - 0.3 - t*0.5 + (i % 2)*0.12, Math.sin(t*Math.PI)*0.95); } ctx.restore();
  };

  // ═══════════ Marble Lion Cub — a little temple lion that stepped off its plinth ═══════════
  const STONE = ['#ffffff', '#e8e6ee', '#b4b0c4'];
  function cubBody(c){ const st = grad(c, -0.45, -0.7, 0.5, 0, STONE), ln = '#4c4666';
    O(c, 0.26, -0.27, 0.34, 0.27, st, ln, 0.02);                                     // haunch
    F(c, [[-0.34, -0.66], [0.02, -0.8, 0.3, -0.54], [0.4, -0.34], [0.14, -0.2], [-0.18, -0.2], [-0.36, -0.42]], st, ln, 0.02);
    for (const x of [-0.29, -0.04]) { limb(c, [[x, -0.44], [x - 0.02, -0.22], [x - 0.02, -0.08]], 0.15, x < -0.1 ? '#e4e2ec' : '#c4c0d2'); O(c, x - 0.05, -0.06, 0.12, 0.072, st, ln, 0.016); for (const k of [-0.05, 0.02]) L(c, [[x - 0.05 + k, -0.04], [x - 0.05 + k, 0.005]], ln, 0.012); }
    O(c, 0.4, -0.07, 0.15, 0.075, st, ln, 0.016);
    L(c, [[-0.02, -0.66], [0.06, -0.55], [0.02, -0.46]], 'rgba(90,80,130,0.5)', 0.012); L(c, [[0.36, -0.36], [0.28, -0.28], [0.34, -0.18]], 'rgba(90,80,130,0.5)', 0.012);
    F(c, [[-0.34, -0.66], [-0.1, -0.56, 0.1, -0.68], [0.06, -0.54], [-0.14, -0.45], [-0.32, -0.52]], M(c, 'gold', -0.34, 0.1), '#3a2408', 0.016); O(c, -0.14, -0.55, 0.045, 0.055, '#58b8ff', '#14407a', 0.012); }
  function cubTail(c){ limb(c, [[0, 0], [0.22, -0.04], [0.26, -0.26], [0.14, -0.38]], 0.07, '#d8d6e2'); for (const [x, y, r] of [[0.12, -0.42, 0.085], [0.06, -0.37, 0.055], [0.17, -0.49, 0.055]]) O(c, x, y, r, r, M(c, 'gold', x - r, x + r), '#5a3c08', 0.012); }
  function cubHead(c){ const ln = '#4c4666', st = grad(c, -0.26, -0.28, 0.24, 0.24, STONE);
    for (let i = 0; i < 15; i++) { const a = -0.2 + i/15*TAU, x = Math.cos(a)*0.31, y = Math.sin(a)*0.29; O(c, x, y, 0.115, 0.115, M(c, 'gold', x - 0.12, x + 0.12), '#5a3c08', 0.014); c.beginPath(); c.arc(x, y, 0.055, a - 2, a + 2.4); c.strokeStyle = 'rgba(122,80,16,0.8)'; c.lineWidth = 0.018; c.stroke(); }
    for (const k of [-1, 1]) { O(c, k*0.22, -0.27, 0.095, 0.095, st, ln, 0.016); O(c, k*0.22, -0.26, 0.048, 0.048, '#d8a8b8'); }
    O(c, 0, 0, 0.29, 0.27, st, ln, 0.02);
    for (const k of [-1, 1]) { eye(c, k*0.115, -0.04, 0.058, '#48b0ff'); L(c, [[k*0.05, -0.14], [k*0.12, -0.17, k*0.19, -0.12]], '#c89028', 0.03); }
    O(c, 0, 0.12, 0.14, 0.095, '#ffffff', ln, 0.01); F(c, [[-0.05, 0.065], [0.05, 0.065], [0, 0.11]], '#6a5c8c'); L(c, [[0, 0.11], [0, 0.14]], ln, 0.012); L(c, [[-0.07, 0.15], [-0.035, 0.18, 0, 0.14], [0.035, 0.18, 0.07, 0.15]], ln, 0.012);
    for (const k of [-1, 1]) F(c, [[k*0.04, 0.17], [k*0.06, 0.215], [k*0.075, 0.165]], '#ffffff', ln, 0.008); }
  X.hm_cub = (ctx, S, time) => { const br = Math.sin(time*2)*0.014, nod = Math.sin(time*1.1)*0.05;
    shade(ctx, S, 0.62);
    put(ctx, part('cub-tail', S, [-0.06, -0.58, 0.36, 0.06], cubTail, { lw: 0.012 }), S, 0.5, -0.2, Math.sin(time*2.4)*0.14);
    put(ctx, part('cub-body', S, [-0.5, -0.86, 0.66, 0.06], cubBody), S, 0, br*0.5);
    put(ctx, part('cub-head', S, [-0.46, -0.44, 0.46, 0.44], cubHead, { lw: 0.012 }), S, -0.24, -0.88 + br, nod);
    glow(ctx, S, -0.14, -0.55 + br*0.5, 0.2, '110,190,255', 0.5 + 0.3*Math.sin(time*3)); motes(ctx, S, time, '255,230,160', 6, 0.6, 1.2);
  };

  // ═══════════ Fountain Koi — swims through the air inside its own ring of fountain water ═══════════
  function koiFin(c){ F(c, [[0, -0.05], [0.2, -0.3, 0.56, -0.36], [0.4, -0.12, 0.38, 0], [0.4, 0.12, 0.56, 0.36], [0.2, 0.3, 0, 0.05]], grad(c, 0, 0, 0.56, 0, ['#ff9a58', '#ffd8c0', '#ffffff']), '#a85028', 0.016); for (const y of [-0.24, -0.09, 0.09, 0.24]) L(c, [[0.03, y*0.12], [0.42, y]], 'rgba(190,80,40,0.55)', 0.01); }
  function koiBody(c){ const ln = '#7a4a58';
    const shape = () => { c.beginPath(); c.moveTo(-0.6, 0.02); c.bezierCurveTo(-0.56, -0.32, -0.1, -0.36, 0.2, -0.22); c.bezierCurveTo(0.36, -0.14, 0.46, -0.08, 0.54, -0.06); c.lineTo(0.54, 0.08); c.bezierCurveTo(0.4, 0.1, 0.2, 0.3, -0.12, 0.29); c.bezierCurveTo(-0.44, 0.28, -0.6, 0.16, -0.6, 0.02); c.closePath(); };
    F(c, [[-0.2, -0.26], [0.02, -0.52, 0.3, -0.42], [0.18, -0.3], [0.2, -0.18]], '#ffb888', '#a85028', 0.016);
    shape(); c.fillStyle = grad(c, 0, -0.32, 0, 0.3, ['#fff4ec', '#ffffff', '#d4dcf4']); c.fill();
    c.save(); shape(); c.clip(); for (const [x, y, rx, ry] of [[-0.42, -0.24, 0.2, 0.15], [0.02, -0.18, 0.2, 0.17], [0.4, 0.02, 0.14, 0.12], [-0.14, 0.2, 0.09, 0.08]]) O(c, x, y, rx, ry, '#ff7a38');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(-0.18 + i*0.15, -0.2 + j*0.13 + (i % 2)*0.065, 0.08, -0.9, 0.9); c.strokeStyle = 'rgba(150,90,120,0.35)'; c.lineWidth = 0.014; c.stroke(); } c.restore();
    shape(); c.strokeStyle = ln; c.lineWidth = 0.022; c.stroke();
    c.beginPath(); c.arc(-0.36, 0.02, 0.22, -0.85, 0.85); c.strokeStyle = 'rgba(150,80,100,0.6)'; c.lineWidth = 0.018; c.stroke();
    eye(c, -0.42, -0.07, 0.066, '#2a90d8');
    L(c, [[-0.59, 0.08], [-0.54, 0.11, -0.49, 0.09]], ln, 0.016); for (const [y, dx] of [[0.04, -0.78], [0.1, -0.68]]) L(c, [[-0.57, y], [-0.72, y + 0.02, dx, y + 0.16]], '#c86848', 0.018); }
  X.hm_koi = (ctx, S, time) => { const hov = 0.82 + Math.sin(time*1.6)*0.08, sw = Math.sin(time*3)*0.22;
    shade(ctx, S, 0.46, 0.22);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const t = (time*0.5 + k/2) % 1; ctx.strokeStyle = `rgba(140,215,255,${(1 - t)*0.55})`; ctx.lineWidth = S*0.014; ell(ctx, S, 0, 0.01, 0.24 + t*0.5, (0.24 + t*0.5)*0.22); ctx.stroke(); } ctx.restore();
    const ring = front => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (const [w, a] of [[0.085, 0.22], [0.026, 0.75]]) { ctx.strokeStyle = `rgba(130,210,255,${a})`; ctx.lineWidth = S*w; ell(ctx, S, 0.02, -hov + 0.14, 0.82, 0.2, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke(); } ctx.restore();
      for (let i = 0; i < 9; i++) { const a = time*1.7 + i*TAU/9; if ((Math.sin(a) > 0) !== front) continue; const x = 0.02 + Math.cos(a)*0.82, y = -hov + 0.14 + Math.sin(a)*0.2; ctx.fillStyle = '#dff6ff'; ell(ctx, S, x, y - 0.03, 0.025 + 0.012*(i % 3), 0.035 + 0.014*(i % 3)); ctx.fill(); } };
    ring(false); glow(ctx, S, 0, -hov, 0.95, '120,200,255', 0.3);
    put(ctx, part('koi-tail', S, [-0.04, -0.4, 0.6, 0.4], koiFin, { lw: 0.012 }), S, 0.5, -hov, sw, 1, 1);
    put(ctx, part('koi-body', S, [-0.82, -0.56, 0.58, 0.34], koiBody, { lw: 0.012 }), S, 0, -hov, Math.sin(time*1.5)*0.05);
    put(ctx, part('koi-tail', S, [-0.04, -0.4, 0.6, 0.4], koiFin, { lw: 0.012 }), S, -0.14, -hov + 0.14, 0.9 + sw*0.8, 0.55, 0.5);
    ring(true); motes(ctx, S, time, '180,230,255', 8, 0.7, 1.4);
  };

  // ═══════════ Dandelion Puff — a seed-head that grew a face and two leaf hands ═══════════
  function puffStem(c){ const green = grad(c, -0.12, 0, 0.14, 0, ['#d8f0a0', '#8cc460', '#4c8438']), ln = '#2c5424';
    limb(c, [[0, -0.46], [-0.02, -0.26], [0.01, -0.1]], 0.085, '#8cc460');
    for (const k of [-1, 1]) { F(c, [[0, -0.1], [k*0.2, -0.16, k*0.32, 0], [k*0.14, 0.04, 0, -0.04]], green, ln, 0.016); L(c, [[k*0.02, -0.07], [k*0.26, -0.02]], 'rgba(255,255,255,0.55)', 0.01); } }
  function puffHand(c){ F(c, [[0, 0], [0.12, -0.14, 0.32, -0.08], [0.2, 0.08, 0, 0]], grad(c, 0, 0, 0.32, -0.08, ['#8cc460', '#d8f0a0']), '#2c5424', 0.016); L(c, [[0.03, -0.01], [0.26, -0.07]], 'rgba(255,255,255,0.6)', 0.01); }
  const seed = (c, x, y, a, len) => { const tx = x + Math.cos(a)*len, ty = y + Math.sin(a)*len; L(c, [[x, y], [tx, ty]], 'rgba(150,150,190,0.75)', 0.008); for (let k = -2; k <= 2; k++) L(c, [[tx, ty], [tx + Math.cos(a + k*0.55)*0.075, ty + Math.sin(a + k*0.55)*0.075]], '#ffffff', 0.011); };
  function puffHead(c){
    const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 0.5); g.addColorStop(0, 'rgba(255,255,255,0.98)'); g.addColorStop(0.62, 'rgba(238,240,255,0.85)'); g.addColorStop(1, 'rgba(210,218,250,0)'); O(c, 0, 0, 0.5, 0.5, g);
    for (let i = 0; i < 38; i++) { const a = i/38*TAU + (i % 2)*0.06; seed(c, Math.cos(a)*0.22, Math.sin(a)*0.22, a, 0.2 + (i % 3)*0.045); }
    O(c, 0, 0.02, 0.24, 0.23, grad(c, -0.24, -0.22, 0.2, 0.26, ['#fffef4', '#fff2c0', '#ecd078']), '#a88828', 0.016);
    for (const x of [-0.13, 0.05]) eye(c, x, -0.01, 0.055, '#48a058');
    O(c, -0.19, 0.09, 0.045, 0.026, 'rgba(255,120,140,0.5)'); O(c, 0.14, 0.09, 0.045, 0.026, 'rgba(255,120,140,0.5)'); L(c, [[-0.09, 0.11], [-0.045, 0.16, 0, 0.11]], '#6a3c20', 0.018); }
  X.hm_puff = (ctx, S, time) => { const hov = 0.2 + Math.abs(Math.sin(time*2.2))*0.12, lean = Math.sin(time*1.4)*0.09;
    shade(ctx, S, 0.36 - (hov - 0.2)*0.5, 0.3);
    ctx.save(); ctx.translate(0, -hov*S);
    put(ctx, part('puff-stem', S, [-0.34, -0.54, 0.34, 0.08], puffStem, { lw: 0.012 }), S, 0, 0);
    const h = part('puff-hand', S, [-0.02, -0.18, 0.36, 0.1], puffHand, { lw: 0.012 }), wave = Math.sin(time*3.2)*0.3;
    put(ctx, h, S, 0.04, -0.32, -0.2 + wave); put(ctx, h, S, -0.04, -0.32, 0.2 - wave*0.4, -1, 1);
    glow(ctx, S, lean*0.3, -0.82, 0.75, '230,236,255', 0.4);
    put(ctx, part('puff-head', S, [-0.56, -0.56, 0.56, 0.56], puffHead, { line: 0, light: 0 }), S, lean*0.3, -0.82, lean);
    ctx.restore();
    ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const t = (time*0.28 + i/6) % 1, x = -0.2 + t*(0.5 + i*0.13)*(i % 2 ? 1 : -1), y = -0.95 - hov - t*0.7 + Math.sin(t*9 + i)*0.08; ctx.strokeStyle = `rgba(255,255,255,${Math.sin(t*Math.PI)})`; ctx.lineWidth = S*0.011; ctx.beginPath(); ctx.moveTo(x*S, y*S); ctx.lineTo(x*S, (y + 0.09)*S); for (let k = -2; k <= 2; k++) { ctx.moveTo(x*S, y*S); ctx.lineTo((x + Math.sin(k*0.6)*0.065)*S, (y - Math.cos(k*0.6)*0.065)*S); } ctx.stroke(); } ctx.restore();
  };

  // ═══════════ ELITE · Temple Guardian — a marble knight with a gate-sized shield ═══════════
  function guardHelm(c){ const ln = '#2a2040';
    F(c, [[-0.2, 0.08], [-0.24, -0.2, -0.14, -0.3], [0, -0.38, 0.14, -0.3], [0.24, -0.2, 0.2, 0.08], [0.1, 0.16], [0, 0.11], [-0.1, 0.16]], M(c, 'white', -0.24, 0.24), ln, 0.018);
    F(c, [[-0.17, -0.1], [0, -0.06, 0.17, -0.1], [0.15, -0.02], [0.02, 0.01], [0.02, 0.1], [-0.02, 0.1], [-0.02, 0.01], [-0.15, -0.02]], '#161038');
    F(c, [[-0.24, -0.2], [0, -0.14, 0.24, -0.2], [0.23, -0.15], [0, -0.085, -0.23, -0.15]], M(c, 'gold', -0.24, 0.24), '#3a2408', 0.012);
    F(c, [[-0.03, -0.34], [-0.05, -0.56, 0.12, -0.62], [0.34, -0.66, 0.42, -0.4], [0.26, -0.5, 0.2, -0.42], [0.14, -0.3], [0.03, -0.36]], grad(c, 0, -0.62, 0.4, -0.3, ['#8ac4ff', '#3a68d0', '#1c2c80']), '#141c50', 0.014);
    F(c, [[-0.05, -0.36], [0, -0.44, 0.05, -0.36], [0.03, -0.14], [-0.03, -0.14]], M(c, 'gold', -0.05, 0.05), '#3a2408', 0.012); }
  function guardShield(c){ const out = [[-0.42, -0.78], [0, -0.92, 0.42, -0.78], [0.44, -0.2, 0.34, 0.24], [0.2, 0.6, 0, 0.78], [-0.2, 0.6, -0.34, 0.24], [-0.44, -0.2, -0.42, -0.78]];
    F(c, out, M(c, 'gold', -0.44, 0.44), '#3a2408', 0.026);
    c.save(); c.scale(0.83, 0.87); F(c, out, grad(c, -0.4, -0.8, 0.3, 0.7, STONE), '#4c4666', 0.02); c.restore();
    for (let i = 0; i < 12; i++) { const a = i/12*TAU, r = i % 2 ? 0.24 : 0.34; L(c, [[Math.cos(a)*0.1, -0.12 + Math.sin(a)*0.1], [Math.cos(a)*r, -0.12 + Math.sin(a)*r]], '#d8a030', 0.03); }
    O(c, 0, -0.12, 0.13, 0.13, M(c, 'gold', -0.13, 0.13), '#3a2408', 0.016); O(c, 0, -0.12, 0.07, 0.07, '#58b8ff', '#14407a', 0.012); O(c, -0.025, -0.145, 0.02, 0.02, '#ffffff');
    for (const [x, y] of [[-0.3, -0.66], [0.3, -0.66], [0, 0.6]]) O(c, x, y, 0.035, 0.035, '#fff0a8', '#3a2408', 0.01); }
  function guardSpear(c){ c.fillStyle = grad(c, -0.03, 0, 0.03, 0, ['#5a3c10', '#f0c860', '#5a3c10']); c.fillRect(-0.028, -2.5, 0.056, 2.5);
    F(c, [[0, -3.02], [0.13, -2.72, 0.05, -2.5], [-0.05, -2.5], [-0.13, -2.72, 0, -3.02]], M(c, 'steel', -0.13, 0.13), '#1c2448', 0.016); L(c, [[0, -2.94], [0, -2.54]], 'rgba(255,255,255,0.9)', 0.016);
    for (const k of [-1, 1]) F(c, [[k*0.04, -2.5], [k*0.19, -2.56, k*0.2, -2.68], [k*0.13, -2.48, k*0.04, -2.42]], M(c, 'gold', k*0.04, k*0.2), '#3a2408', 0.012); }
  X.he_guardian = (ctx, S0, time) => { const S = S0*0.86, br = Math.sin(time*1.3)*0.012;
    shade(ctx, S, 0.72);
    glow(ctx, S, 0, -1.4, 1.2, '170,205,255', 0.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,228,150,0.85)'; ctx.lineWidth = S*0.03; ell(ctx, S, 0.02, -2.36 + br, 0.3, 0.085); ctx.stroke(); ctx.restore();
    put(ctx, part('guard-cape', S, [-0.76, -1.88, 0.76, 0.08], c => cape(c, '#3a58b8', '#14206a', '#e8c25c', 0)), S, 0.06, br, 0.02 + Math.sin(time*1.7)*0.015);
    put(ctx, part('guard-spear', S, [-0.22, -3.06, 0.22, 0.02], guardSpear), S, 0.66, 0);
    put(ctx, part('guard-legs', S, [-0.48, -1.1, 0.48, 0.06], c => legs(c, 'white', 'gold')), S, 0, 0);
    put(ctx, part('guard-tass', S, [-0.44, -1.12, 0.44, -0.68], c => tassets(c, 'white', 'gold')), S, 0, br*0.5);
    put(ctx, part('guard-chest', S, [-0.5, -1.96, 0.5, -0.96], c => cuirass(c, 'white', 'gold')), S, 0, br);
    for (const k of [-1, 1]) put(ctx, part('guard-paul' + k, S, [k*0.52 - 0.3, -1.92, k*0.52 + 0.3, -1.3], c => pauldron(c, k, 'white', 'gold', 0)), S, 0, br);
    put(ctx, part('guard-helm', S, [-0.28, -0.68, 0.46, 0.2], guardHelm), S, -0.02, -2.02 + br, Math.sin(time*0.7)*0.03);
    for (const x of [-0.09, 0.05]) glow(ctx, S, x, -2.08 + br, 0.1, '130,205,255', 0.9);
    limb(ctx, [[0.48*S, (-1.64 + br)*S], [0.72*S, (-1.36 + br)*S], [0.66*S, (-1.14 + br)*S]], 0.14*S, '#e4e2ee'); ctx.fillStyle = '#e0ac3a'; ell(ctx, S, 0.66, -1.13 + br, 0.09, 0.09); ctx.fill();
    put(ctx, part('guard-shield', S, [-0.46, -0.94, 0.46, 0.82], guardShield), S, -0.52, -0.92 + br*1.5, -0.04);
    motes(ctx, S, time, '190,220,255', 10, 0.9, 2.3, 0.022, 0.13);
  };

  // ═══════════ ELITE · White Peacock — a court bird whose tail is a whole sunrise ═══════════
  function tailFeather(c){ for (let i = -3; i <= 3; i++) L(c, [[0, 0], [i*0.03, -0.55, i*0.06, -1.02]], 'rgba(210,218,250,0.65)', 0.016);
    F(c, [[0, -0.22], [-0.09, -0.7, -0.17, -1.0], [-0.2, -1.28, 0, -1.34], [0.2, -1.28, 0.17, -1.0], [0.09, -0.7, 0, -0.22]], grad(c, -0.2, -1.3, 0.16, -0.3, ['#ffffff', '#e8ecff', '#a8b0e0']), '#6a70a8', 0.016);
    L(c, [[0, 0], [0, -0.96]], '#ffffff', 0.02);
    O(c, 0, -1.11, 0.105, 0.125, M(c, 'gold', -0.11, 0.11), '#7a5010', 0.012); O(c, 0, -1.11, 0.07, 0.085, '#3a78e0'); O(c, 0, -1.095, 0.038, 0.048, '#14206a'); O(c, -0.022, -1.14, 0.018, 0.02, '#ffffff'); }
  function peaBody(c){ const ln = '#5a64a0', white = grad(c, -0.35, -1.3, 0.3, -0.4, ['#ffffff', '#eef0ff', '#b4bcdc']);
    F(c, [[-0.18, -0.82], [-0.34, -1.02, -0.28, -1.28], [-0.24, -1.44, -0.36, -1.46], [-0.24, -1.54], [-0.1, -1.46, -0.1, -1.3], [-0.14, -1.04, 0.1, -0.88], [0.34, -0.78, 0.46, -0.58], [0.34, -0.4, 0.06, -0.4], [-0.24, -0.46, -0.18, -0.82]], white, ln, 0.022);
    for (let i = 0; i < 4; i++) feather(c, -0.02 + i*0.05, -0.74 + i*0.055, 0.35 + i*0.08, 0.46 - i*0.06, 0.13, grad(c, 0, 0, 0.45, 0, ['#ffffff', '#c4ccf0']), '#7a84b8');
    for (const [x, y] of [[-0.13, -0.66], [-0.08, -0.56], [0, -0.64]]) L(c, [[x - 0.05, y - 0.02], [x, y + 0.035, x + 0.05, y - 0.02]], 'rgba(120,130,190,0.5)', 0.012);
    F(c, [[-0.34, -1.47], [-0.52, -1.41], [-0.33, -1.39]], M(c, 'gold', -0.52, -0.33), '#3a2408', 0.012);
    eye(c, -0.25, -1.45, 0.04, '#4890e8'); L(c, [[-0.31, -1.51], [-0.24, -1.54, -0.17, -1.49]], '#c89028', 0.016);
    for (const [dx, h] of [[-0.09, 0.2], [0, 0.26], [0.09, 0.22]]) { L(c, [[-0.2, -1.54], [-0.2 + dx*0.5, -1.64, -0.2 + dx, -1.54 - h]], '#8a90c0', 0.012); O(c, -0.2 + dx, -1.54 - h, 0.032, 0.032, M(c, 'gold', -0.24 + dx, -0.16 + dx), '#5a3c08', 0.008); }
    F(c, [[-0.2, -1.1], [-0.11, -1.02, -0.02, -0.94], [-0.13, -0.92, -0.23, -0.99]], M(c, 'gold', -0.23, -0.02), '#3a2408', 0.012); O(c, -0.15, -0.95, 0.03, 0.036, '#58b8ff', '#14407a', 0.01); }
  function peaLegs(c){ for (const x of [-0.08, 0.14]) { limb(c, [[x, -0.46], [x + 0.03, -0.24], [x - 0.01, -0.04]], 0.05, '#e0ac3a'); for (const k of [-0.1, -0.02, 0.08]) L(c, [[x - 0.01, -0.04], [x - 0.01 + k, 0.005]], '#c89028', 0.028); } }
  X.he_peacock = (ctx, S0, time) => { const S = S0*0.92, br = Math.sin(time*1.4)*0.012, open = 1 + Math.sin(time*0.9)*0.05;
    shade(ctx, S, 0.66);
    glow(ctx, S, 0.05, -1.2, 1.5, '200,215,255', 0.25);
    const f = part('pea-feather', S, [-0.22, -1.36, 0.22, 0.02], tailFeather, { lw: 0.012 });
    for (let i = 0; i < 13; i++) { const u = i/12 - 0.5, j = i % 2; put(ctx, f, S, 0.16, -0.72 + br, u*3.35*open + 0.1 + Math.sin(time*1.8 + i)*0.02, j ? 0.82 : 1.08, j ? 0.82 : 1.08); }
    put(ctx, part('pea-legs', S, [-0.22, -0.5, 0.28, 0.04], peaLegs, { lw: 0.012 }), S, 0, 0);
    put(ctx, part('pea-body', S, [-0.56, -1.84, 0.52, -0.36], peaBody, { lw: 0.012 }), S, 0, br);
    for (let i = 0; i < 6; i++) { const a = -1.5 + (i - 2.5)*0.52, x = 0.16 + Math.cos(a)*1.3, y = -0.72 + Math.sin(a)*1.3; glow(ctx, S, x, y, 0.16, '150,200,255', 0.25 + 0.35*Math.max(0, Math.sin(time*2.4 - i*0.9))); }
    motes(ctx, S, time, '215,230,255', 14, 1.1, 2.2, 0.022, 0.15);
  };
})();
