// v2.25.0 — own foes for every level area of Heaven's Threshold, part 2: levels 14, 16, 18, 20, 25, 30.
'use strict';
(() => {
  const Q = R.foeKit, { TAU, PI, lerp, seg, eOut, rnd, lit, glowDot, path, cracks, fade } = Q;
  const { SH, volley, rain, erupt, rings, swirl, slash, wave, beams, burst, both, def } = R.foeMake;
  const X = R.extra, K = R.bossKit, { part, put, glow, motes, F, O, L, grad, M, limb, feather, ell } = K, { live, shade, eye, blush, smile } = R.foeDraw;
  const bob = (time, k, a) => Math.sin(time*k)*a;

  // ═══════════ Lv 14 · Pinwheel Imp — from the windmill islet ═══════════
  const PIN = [['#ff8a8a', '#c83048'], ['#ffd860', '#d08a10'], ['#8ee870', '#2c9040'], ['#70d8ff', '#1c74c0'], ['#a898ff', '#4c38b8'], ['#ff9ce0', '#b8308c']];
  function pinBlades(c){ PIN.forEach(([a, b], i) => { c.save(); c.rotate(i/6*TAU); F(c, [[0, 0], [0.04, -0.3, 0.02, -0.56], [0.24, -0.5, 0.36, -0.34], [0.18, -0.24, 0.1, -0.06]], a, '#2a1848', 0.018); F(c, [[0.02, -0.56], [0.24, -0.5, 0.36, -0.34], [0.18, -0.36, 0.02, -0.56]], b); L(c, [[0.04, -0.12], [0.09, -0.4]], 'rgba(255,255,255,0.7)', 0.016); c.restore(); }); }
  function pinFace(c){ O(c, 0, 0, 0.2, 0.2, grad(c, -0.2, -0.2, 0.15, 0.2, ['#fffef4', '#ffeab0', '#e8bc60']), '#6a4410', 0.022); for (const x of [-0.1, 0.05]) eye(c, x, -0.04, 0.044, '#2a90d8'); blush(c, -0.14, 0.05); blush(c, 0.11, 0.05); smile(c, -0.025, 0.06, 0.055); }
  X.hm_pinwheel = (ctx, S, time) => { const hop = Math.abs(Math.sin(time*3.4))*0.08, lean = bob(time, 1.7, 0.09);
    shade(ctx, S, 0.34, 0.3);
    ctx.save(); ctx.translate(0, -hop*S);
    live(ctx, S, c => { for (const k of [-1, 1]) { limb(c, [[0.02, -0.3], [k*0.13 + 0.02, -0.05 + (k > 0 ? hop*0.4 : hop*0.7)]], 0.05, '#c89058'); const fy = -0.04 + (k > 0 ? hop*0.4 : hop*0.7); F(c, [[k*0.13 - 0.12, fy + 0.02], [k*0.13 - 0.03, fy - 0.09, k*0.13 + 0.09, fy - 0.01], [k*0.13 - 0.02, fy + 0.06, k*0.13 - 0.12, fy + 0.02]], '#62b050', '#24482c', 0.016); }
      limb(c, [[0.02, -0.28], [lean*0.6, -0.96]], 0.07, '#d8a064');
      for (const k of [-1, 1]) { const hx = k*0.36, hy = -0.52 + Math.sin(time*5 + k)*0.09; limb(c, [[0.01, -0.5], [k*0.2, -0.42, hx, hy]], 0.042, '#c89058'); O(c, hx, hy, 0.05, 0.05, '#fff0d8', '#6a4410', 0.016); }
      const w = Math.sin(time*6)*0.07; F(c, [[0.02, -0.66], [0.3, -0.74 + w, 0.56, -0.62 - w], [0.46, -0.58], [0.54, -0.5 - w], [0.28, -0.56 + w, 0.02, -0.58]], '#e84860', '#6a1428', 0.018); O(c, 0.0, -0.62, 0.1, 0.055, '#e84860', '#6a1428', 0.018); });
    glow(ctx, S, lean*0.6, -1.04, 0.75, '255,230,180', 0.25);
    put(ctx, part('pin-blades', S, [-0.6, -0.6, 0.6, 0.6], pinBlades, { lw: 0.012 }), S, lean*0.6, -1.04, -time*2.6);
    put(ctx, part('pin-face', S, [-0.24, -0.24, 0.24, 0.24], pinFace, { lw: 0.012 }), S, lean*0.6, -1.04, lean*0.5);
    ctx.restore(); motes(ctx, S, time, '220,245,255', 8, 0.7, 1.6);
  };
  def('hm_pinwheel', '255,160,200', 'dash', volley(SH.gust('255,190,220'), { n: 4, arc: 70, size: 30, st: 0.035 }), both(swirl(SH.petal('#ffd860', '#a86808'), { n: 14, size: 15, turn: 10 }), swirl(SH.petal('#70d8ff', '#1c64a8'), { n: 12, size: 15, turn: -9, r0: 170 })));

  // ═══════════ Lv 14 · Cloud Bunny ═══════════
  function bunnyBody(c){ const ln = '#5a5a90', fur = grad(c, -0.3, -0.62, 0.3, 0, ['#ffffff', '#f4f4ff', '#c0c4e8']);
    for (const [x, y, r] of [[0.44, -0.26, 0.11], [0.52, -0.19, 0.085], [0.45, -0.15, 0.09], [0.51, -0.31, 0.07]]) O(c, x, y, r, r, '#ffffff', ln, 0.018);
    O(c, 0.14, -0.27, 0.31, 0.26, fur, ln, 0.022); O(c, -0.1, -0.35, 0.23, 0.28, fur, ln, 0.022); O(c, -0.12, -0.3, 0.13, 0.17, '#ffffff');
    c.beginPath(); c.arc(0.17, -0.22, 0.17, -2.6, -0.3); c.strokeStyle = 'rgba(100,100,160,0.55)'; c.lineWidth = 0.018; c.stroke();
    for (const x of [-0.25, -0.05]) { O(c, x, -0.06, 0.085, 0.065, '#ffffff', ln, 0.018); for (const k of [-0.025, 0.025]) L(c, [[x + k, -0.035], [x + k, -0.005]], ln, 0.012); } O(c, 0.24, -0.045, 0.16, 0.058, '#ffffff', ln, 0.018); }
  function bunnyHead(c){ const ln = '#5a5a90';
    O(c, 0, 0, 0.29, 0.26, grad(c, -0.26, -0.25, 0.22, 0.25, ['#ffffff', '#f6f6ff', '#c8ccee']), ln, 0.022);
    for (const x of [-0.16, 0.06]) eye(c, x, -0.03, 0.065, '#e85888'); blush(c, -0.22, 0.09); blush(c, 0.15, 0.09);
    F(c, [[-0.085, 0.06], [-0.025, 0.06], [-0.055, 0.1]], '#ff88a8', '#8a3058', 0.01); L(c, [[-0.1, 0.13], [-0.075, 0.155, -0.055, 0.115], [-0.035, 0.155, -0.01, 0.13]], ln, 0.013); F(c, [[-0.075, 0.14], [-0.035, 0.14], [-0.055, 0.19]], '#ffffff', ln, 0.008);
    for (const k of [-1, 1]) L(c, [[-0.055 + k*0.12, 0.09], [-0.055 + k*0.27, 0.09 + 0.02]], 'rgba(90,90,144,0.5)', 0.008); }
  function bunnyEar(c){ F(c, [[-0.06, 0], [-0.17, -0.34, -0.06, -0.6], [0.02, -0.68, 0.09, -0.58], [0.16, -0.3, 0.07, 0]], grad(c, -0.12, 0, 0.12, 0, ['#ffffff', '#f4f4ff', '#c4c8ea']), '#5a5a90', 0.022); F(c, [[-0.025, -0.07], [-0.09, -0.34, -0.02, -0.55], [0.07, -0.34, 0.045, -0.07]], '#ffb8d0'); }
  X.hm_bunny = (ctx, S, time) => { const t = (time*0.9) % 1, hop = t < 0.45 ? Math.sin(t/0.45*PI)*0.2 : 0, flop = bob(time, 2.3, 0.1) - hop*0.9;
    shade(ctx, S, 0.55 - hop*0.6);
    ctx.save(); ctx.translate(0, -hop*S);
    glow(ctx, S, 0, -0.6, 0.85, '210,220,255', 0.25);
    put(ctx, part('bunny-body', S, [-0.4, -0.68, 0.66, 0.04], bunnyBody, { lw: 0.012 }), S);
    const ear = part('bunny-ear', S, [-0.2, -0.72, 0.2, 0.04], bunnyEar, { lw: 0.012 });
    put(ctx, ear, S, -0.1, -0.94, 0.5 - flop, 1, 1); put(ctx, ear, S, -0.27, -0.96, -0.2 + flop*0.8, 1.05, 1.05);
    put(ctx, part('bunny-head', S, [-0.34, -0.3, 0.34, 0.3], bunnyHead, { lw: 0.012 }), S, -0.2, -0.79, bob(time, 1.4, 0.05));
    live(ctx, S, c => { for (const k of [-1, 1]) F(c, [[-0.14, -0.52], [-0.14 + k*0.15, -0.62, -0.14 + k*0.17, -0.5], [-0.14 + k*0.15, -0.42, -0.14, -0.5]], '#58a0f0', '#1c3c80', 0.018); O(c, -0.14, -0.51, 0.045, 0.045, '#ffd868', '#6a4808', 0.014); });
    ctx.restore(); motes(ctx, S, time, '235,240,255', 7, 0.7, 1.2);
  };
  def('hm_bunny', '225,230,255', 'slam', volley(SH.puff('225,232,255'), { n: 4, lob: 130, arc: 24, size: 24, st: 0.04 }), both(rain(SH.puff('225,232,255'), { n: 12, size: 27, imp: 130 }), slash('255,190,215', { n: 2, r: 66, w: 14 })));

  // ═══════════ Lv 14 ELITE · Wind Genie ═══════════
  const SKIN = ['#c0f8ec', '#5cd0c0', '#2c8c94'];
  function genieTorso(c){ const ln = '#0c4450';
    F(c, [[-0.2, -1.02], [-0.3, -1.32, -0.52, -1.66], [-0.5, -1.82, -0.24, -1.82], [0, -1.9, 0.24, -1.82], [0.5, -1.82, 0.52, -1.66], [0.3, -1.32, 0.2, -1.02]], grad(c, -0.45, -1.8, 0.35, -1.0, SKIN), ln, 0.026);
    L(c, [[0, -1.66], [0, -1.16]], 'rgba(10,70,80,0.5)', 0.02); for (const k of [-1, 1]) L(c, [[k*0.04, -1.6], [k*0.2, -1.5, k*0.38, -1.63]], 'rgba(10,70,80,0.55)', 0.022); for (const y of [-1.38, -1.24]) L(c, [[-0.12, y], [0, y + 0.035, 0.12, y]], 'rgba(10,70,80,0.4)', 0.016);
    F(c, [[-0.24, -1.1], [0, -1.02, 0.24, -1.1], [0.23, -0.97], [0, -0.86, -0.23, -0.97]], M(c, 'gold', -0.24, 0.24), '#3a2408', 0.018); O(c, 0, -0.98, 0.06, 0.07, '#ff5a80', '#6a1430', 0.014); F(c, [[-0.06, -0.92], [0.06, -0.92], [0.13, -0.6], [-0.01, -0.68], [-0.13, -0.56]], '#e85878', '#6a1430', 0.018);
    L(c, [[-0.24, -1.8], [0, -1.6, 0.24, -1.8]], '#e8b440', 0.045); O(c, 0, -1.68, 0.055, 0.065, '#ffe070', '#6a4808', 0.012); }
  function genieHead(c){ const ln = '#0c4450', hair = '#f4fbff';
    F(c, [[-0.04, -0.3], [0.02, -0.56, 0.26, -0.56], [0.44, -0.52, 0.46, -0.3], [0.3, -0.44, 0.18, -0.36], [0.1, -0.26]], hair, '#5a80a0', 0.018); O(c, 0.01, -0.28, 0.075, 0.05, '#e8b440', '#3a2408', 0.014);
    for (const k of [-1, 1]) { F(c, [[k*0.17, -0.1], [k*0.36, -0.2], [k*0.19, 0.04]], '#5cd0c0', ln, 0.018); c.beginPath(); c.arc(k*0.24, 0.06, 0.045, 0, TAU); c.strokeStyle = '#e8b440'; c.lineWidth = 0.022; c.stroke(); }
    O(c, 0, -0.06, 0.21, 0.24, grad(c, -0.2, -0.28, 0.16, 0.18, SKIN), ln, 0.022);
    for (const k of [-1, 1]) { F(c, [[k*0.03 - 0.02, -0.07], [k*0.11 - 0.02, -0.14, k*0.16 - 0.02, -0.08], [k*0.09 - 0.02, -0.04]], '#ffffff', ln, 0.012); L(c, [[k*0.02 - 0.02, -0.13], [k*0.1 - 0.02, -0.22, k*0.18 - 0.02, -0.14]], hair, 0.04); }
    L(c, [[-0.03, -0.06], [-0.07, 0.03, -0.02, 0.04]], ln, 0.016);
    F(c, [[-0.02, 0.06], [-0.2, 0.04, -0.3, 0.2], [-0.16, 0.13, -0.02, 0.12], [0.12, 0.13, 0.26, 0.2], [0.16, 0.04, -0.02, 0.06]], hair, '#5a80a0', 0.016);
    F(c, [[-0.11, 0.14], [-0.08, 0.34, -0.03, 0.46], [0.02, 0.3, 0.08, 0.14], [-0.01, 0.18]], hair, '#5a80a0', 0.016); }
  X.he_genie = (ctx, S0, time) => { const S = S0*0.95, up = bob(time, 1.5, 0.06);
    shade(ctx, S, 0.55, 0.25);
    glow(ctx, S, 0, -1.3, 1.3, '130,240,230', 0.24);
    const swirls = (c, front) => { for (let i = 0; i < 10; i++) { const t = i/9, y = -0.08 - t*0.92 + up*t, rx = 0.07 + t*t*0.34 + t*0.08, x = Math.sin(time*3 - i*0.8)*0.12*(1 - t);
          c.beginPath(); c.ellipse(x, y, rx, rx*0.27, 0, front ? 0 : PI, front ? PI : TAU); c.strokeStyle = front ? `rgba(150,245,230,${0.55 + t*0.35})` : 'rgba(40,140,150,0.6)'; c.lineWidth = 0.085; c.stroke(); if (front) { c.beginPath(); c.ellipse(x, y - 0.02, rx*0.85, rx*0.2, 0, (time*4 + i) % PI, (time*4 + i) % PI + 0.8); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.028; c.stroke(); } } };
    live(ctx, S, c => { swirls(c, false); swirls(c, true); });
    ctx.save(); ctx.translate(0, up*S);
    live(ctx, S, c => { limb(c, [[0.44, -1.7], [0.72, -1.38], [0.34, -1.2]], 0.17, '#3ca8a4'); O(c, 0.32, -1.2, 0.09, 0.085, '#3ca8a4', '#0c4450', 0.022); limb(c, [[0.66, -1.34], [0.56, -1.29]], 0.19, '#e8b440'); });
    put(ctx, part('genie-torso', S, [-0.58, -1.94, 0.58, -0.54], genieTorso, { lw: 0.012 }), S);
    put(ctx, part('genie-head', S, [-0.42, -0.62, 0.52, 0.5], genieHead, { lw: 0.012 }), S, -0.04, -2.04, bob(time, 1.1, 0.04));
    const ox = -0.86, oy = -1.74 + bob(time, 2.2, 0.05);
    live(ctx, S, c => { limb(c, [[-0.44, -1.7], [-0.74, -1.34], [ox + 0.04, oy + 0.24]], 0.17, '#5cd0c0'); limb(c, [[-0.75, -1.38], [-0.79, -1.46]], 0.19, '#e8b440'); O(c, ox + 0.04, oy + 0.22, 0.1, 0.075, '#5cd0c0', '#0c4450', 0.022);
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(ox, oy, 0.09 + i*0.065, time*(6 - i) + i*2, time*(6 - i) + i*2 + 3.8); c.strokeStyle = `rgba(200,255,245,${0.95 - i*0.25})`; c.lineWidth = 0.04 - i*0.008; c.stroke(); } });
    glow(ctx, S, ox, oy, 0.34, '150,250,235', 0.8);
    ctx.restore(); motes(ctx, S, time, '190,255,240', 12, 1.0, 2.3, 0.022, 0.3);
  };
  def('he_genie', '130,240,220', 'cast', volley(SH.gust('140,245,225'), { n: 3, arc: 105, size: 46, st: 0.04 }), both(swirl(SH.gust('140,245,225'), { n: 14, size: 24, turn: 11 }), wave('90,220,210'), burst()));

  // ═══════════ Lv 16 · Pearl Clam ═══════════
  const SHELL = ['#fff0fc', '#e8b8f0', '#9c78d0'];
  function clamShellPath(c, dir){ c.beginPath(); c.moveTo(-0.58, 0); for (let i = 0; i < 6; i++) { const a0 = PI + i/6*PI, a1 = PI + (i + 1)/6*PI, am = (a0 + a1)/2; c.quadraticCurveTo(Math.cos(am)*0.69, dir*-Math.sin(am)*-0.52, Math.cos(a1)*0.58, dir*-Math.sin(a1)*-0.44); } c.quadraticCurveTo(0, dir*0.14, -0.58, 0); c.closePath(); }
  function clamTop(c){ clamShellPath(c, 1); c.fillStyle = grad(c, -0.4, -0.55, 0.3, 0, SHELL); c.fill(); c.strokeStyle = '#4c2c78'; c.lineWidth = 0.024; c.stroke(); for (let i = 1; i < 6; i++) { const a = PI + i/6*PI; L(c, [[Math.cos(a)*0.08, 0.02], [Math.cos(a)*0.33, Math.sin(a)*0.24, Math.cos(a)*0.55, Math.sin(a)*0.42]], 'rgba(90,50,140,0.5)', 0.018); } L(c, [[-0.4, -0.22], [-0.26, -0.4, -0.04, -0.45]], 'rgba(255,255,255,0.8)', 0.03); }
  function clamBottom(c){ clamShellPath(c, -1); c.fillStyle = grad(c, 0, 0, 0, 0.5, ['#f4d0fc', '#c090e0', '#6c48a8']); c.fill(); c.strokeStyle = '#4c2c78'; c.lineWidth = 0.024; c.stroke(); for (let i = 1; i < 6; i++) { const a = PI + i/6*PI; L(c, [[Math.cos(a)*0.08, 0.04], [Math.cos(a)*0.33, -Math.sin(a)*0.24, Math.cos(a)*0.55, -Math.sin(a)*0.42]], 'rgba(60,30,110,0.5)', 0.018); }
    O(c, 0, 0.01, 0.56, 0.085, '#ffb0d0', '#8a3070', 0.022); O(c, 0, 0.0, 0.42, 0.05, '#ff88b8'); }
  function clamPearl(c){ const g = c.createRadialGradient(-0.09, -0.1, 0.02, 0, 0, 0.29); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#eef4ff'); g.addColorStop(0.85, '#c8d8ff'); g.addColorStop(1, '#d8b8f0'); O(c, 0, 0, 0.27, 0.27, g, '#6a5ca8', 0.018); for (const x of [-0.11, 0.07]) eye(c, x, -0.02, 0.055, '#48a0d8'); blush(c, -0.17, 0.07); blush(c, 0.15, 0.07); smile(c, -0.02, 0.09, 0.045); O(c, -0.13, -0.17, 0.055, 0.03, '#ffffff', null, 0, -0.6); }
  X.hm_clam = (ctx, S, time) => { const open = 0.5 + 0.5*Math.sin(time*1.6);
    shade(ctx, S, 0.7);
    put(ctx, part('clam-top', S, [-0.68, -0.6, 0.68, 0.12], clamTop, { lw: 0.012 }), S, 0.03, -0.66 - open*0.2, bob(time, 1.6, 0.03), 1.04, 1.04);
    glow(ctx, S, 0, -0.55, 0.8, '220,235,255', 0.35 + open*0.3);
    put(ctx, part('clam-bottom', S, [-0.68, -0.1, 0.68, 0.56], clamBottom, { lw: 0.012 }), S, 0, -0.4);
    put(ctx, part('clam-pearl', S, [-0.3, -0.3, 0.3, 0.3], clamPearl, { lw: 0.012 }), S, 0, -0.62 - open*0.05 + bob(time, 2.4, 0.02));
    live(ctx, S, c => { for (let i = 0; i < 7; i++) { const t = (time*0.3 + i/7) % 1, x = Math.sin(i*2.1)*0.55 + Math.sin(t*7 + i)*0.05, y = -0.45 - t*1.0, r = 0.028 + (i % 3)*0.012; c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = `rgba(200,235,255,${Math.sin(t*PI)*0.9})`; c.lineWidth = 0.012; c.stroke(); O(c, x - r*0.35, y - r*0.35, r*0.25, r*0.2, `rgba(255,255,255,${Math.sin(t*PI)})`); } });
  };
  def('hm_clam', '210,200,255', 'slam', volley(SH.orb('200,215,255'), { n: 1, arc: 0, size: 30, imp: 70 }), both(rain(SH.orb('210,200,255'), { n: 10, size: 17 }), rings('255,190,230', { n: 5 })));

  // ═══════════ Lv 16 ELITE · Garden Turtle — a whole courtyard grows on its shell ═══════════
  function turtleShell(c){ const ln = '#3a2408';
    const dome = () => { c.beginPath(); c.moveTo(-0.66, -0.55); c.bezierCurveTo(-0.66, -1.16, -0.2, -1.4, 0.16, -1.38); c.bezierCurveTo(0.62, -1.36, 0.92, -1.02, 0.94, -0.55); c.closePath(); };
    dome(); c.fillStyle = grad(c, -0.4, -1.35, 0.5, -0.55, ['#f0d080', '#b88838', '#7a5220']); c.fill(); c.save(); dome(); c.clip();
    for (const [x, y, r] of [[-0.42, -0.74, 0.19], [0.05, -0.8, 0.24], [0.55, -0.76, 0.21], [-0.22, -1.1, 0.2], [0.32, -1.12, 0.22], [0.83, -0.95, 0.15]]) { const p = []; for (let i = 0; i < 6; i++) { const a = i/6*TAU; p.push([x + Math.cos(a)*r, y + Math.sin(a)*r*0.82]); } F(c, p, 'rgba(255,235,160,0.32)', 'rgba(90,56,10,0.85)', 0.028); } c.restore(); dome(); c.strokeStyle = ln; c.lineWidth = 0.028; c.stroke();
    F(c, [[-0.72, -0.6], [0.14, -0.66, 1.0, -0.6], [0.98, -0.48], [0.14, -0.43, -0.7, -0.48]], M(c, 'gold', -0.72, 1.0), ln, 0.022); for (let i = 0; i < 6; i++) O(c, -0.52 + i*0.27, -0.54, 0.032, 0.032, '#fff0a8', ln, 0.01); }
  function turtleGarden(c){ const ln = '#24482c';
    F(c, [[-0.48, -1.2], [-0.3, -1.46, 0.02, -1.42], [0.3, -1.52, 0.52, -1.38], [0.68, -1.32, 0.72, -1.17], [0.42, -1.3, 0.14, -1.29], [-0.18, -1.3, -0.48, -1.2]], grad(c, 0, -1.5, 0, -1.2, ['#c0ec78', '#62b050', '#3a7440']), ln, 0.02);
    for (const [x, y, k] of [[-0.3, -1.4, 1], [0.48, -1.38, 0.85]]) { limb(c, [[x, y], [x + 0.02, y - 0.24*k]], 0.055, '#8a5c34'); for (const [dx, dy, r] of [[-0.1, -0.3, 0.13], [0.1, -0.31, 0.12], [0, -0.43, 0.14]]) O(c, x + dx*k, y + dy*k, r*k, r*k, grad(c, x + dx - r, y + dy - r, x + dx + r, y + dy + r, ['#ffe4f0', '#ffa8c8', '#d8689c']), '#8a3460', 0.018); for (const [dx, dy] of [[-0.11, -0.34], [0.05, -0.47], [0.11, -0.3]]) O(c, x + dx*k, y + dy*k, 0.022, 0.022, '#ffffff'); }
    F(c, [[-0.07, -1.4], [0.21, -1.4], [0.17, -1.52], [-0.03, -1.52]], '#eeeaf6', '#4c4666', 0.018); O(c, 0.07, -1.52, 0.17, 0.045, '#ffffff', '#4c4666', 0.018); O(c, 0.07, -1.525, 0.12, 0.026, '#68c8ff'); limb(c, [[0.07, -1.52], [0.07, -1.68]], 0.035, '#eeeaf6'); O(c, 0.07, -1.69, 0.065, 0.026, '#ffffff', '#4c4666', 0.014);
    F(c, [[0.64, -1.22], [0.66, -1.42], [0.62, -1.42], [0.72, -1.52], [0.82, -1.42], [0.78, -1.42], [0.8, -1.22]], '#d8d4e4', '#4c4666', 0.016); O(c, 0.72, -1.34, 0.038, 0.045, '#ffe070'); }
  function turtleHead(c){ const ln = '#1c4424', skin = grad(c, -0.25, -0.28, 0.2, 0.22, ['#d8f8b0', '#8cd070', '#4c9048']);
    F(c, [[-0.34, -0.02], [-0.34, -0.26, -0.08, -0.3], [0.18, -0.3, 0.22, -0.06], [0.2, 0.16, -0.06, 0.18], [-0.3, 0.2, -0.34, -0.02]], skin, ln, 0.024);
    eye(c, -0.14, -0.08, 0.062, '#a87828'); L(c, [[-0.29, -0.13], [-0.17, -0.25, 0.01, -0.14]], '#ffffff', 0.055); L(c, [[0.0, -0.14], [0.07, -0.09, 0.09, -0.01]], '#ffffff', 0.032); O(c, -0.3, -0.04, 0.014, 0.01, ln); L(c, [[-0.33, 0.05], [-0.22, 0.09, -0.1, 0.05]], ln, 0.018);
    F(c, [[-0.26, 0.11], [-0.34, 0.3, -0.24, 0.52], [-0.2, 0.34], [-0.12, 0.46], [-0.1, 0.28], [-0.02, 0.36], [-0.02, 0.15], [-0.14, 0.1]], '#f8fbff', '#7a8ca8', 0.018); }
  function turtleLeg(c){ F(c, [[-0.13, -0.36], [0.13, -0.36], [0.17, -0.07], [0.18, 0.0], [-0.19, 0.0], [-0.17, -0.07]], grad(c, -0.18, 0, 0.18, 0, ['#c0ec98', '#7cbc64', '#43804a']), '#1c4424', 0.022); for (const x of [-0.11, 0, 0.11]) O(c, x, -0.025, 0.04, 0.032, '#fff4d8', '#6a5428', 0.01); O(c, -0.02, -0.2, 0.05, 0.04, 'rgba(40,100,50,0.4)'); }
  X.he_turtle = (ctx, S0, time) => { const S = S0*1.02, br = bob(time, 1.1, 0.015);
    shade(ctx, S, 1.0);
    const leg = part('turtle-leg', S, [-0.22, -0.4, 0.22, 0.04], turtleLeg, { lw: 0.012 });
    put(ctx, leg, S, -0.16, -0.1, 0, 0.9, 0.95); put(ctx, leg, S, 0.72, -0.1, 0, 0.9, 0.95);
    live(ctx, S, c => F(c, [[0.88, -0.56], [1.1, -0.5, 1.18, -0.36], [1.0, -0.42, 0.86, -0.42]], '#7cbc64', '#1c4424', 0.022));
    live(ctx, S, c => { limb(c, [[-0.48, -0.62 + br], [-0.82, -0.62, -0.88, -0.92 + br]], 0.24, '#8cd070'); });
    put(ctx, leg, S, -0.46, 0.01, 0, 1.08, 1.08); put(ctx, leg, S, 0.46, 0.01, 0, 1.08, 1.08);
    put(ctx, part('turtle-garden', S, [-0.56, -2.02, 0.86, -1.14], turtleGarden, { lw: 0.012 }), S, 0, br);
    put(ctx, part('turtle-shell', S, [-0.76, -1.44, 1.04, -0.4], turtleShell, { lw: 0.012 }), S, 0, br);
    put(ctx, part('turtle-head', S, [-0.4, -0.34, 0.28, 0.56], turtleHead, { lw: 0.012 }), S, -0.92, -1.02 + br*2, bob(time, 0.8, 0.05));
    live(ctx, S, c => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const t = (time*0.9 + i/10) % 1, k = i % 2 ? 1 : -1; O(c, 0.07 + k*t*0.16, -1.72 - Math.sin(t*PI*0.85)*0.2 + t*0.12 + br, 0.018, 0.028, `rgba(170,225,255,${1 - t*0.7})`); }
      for (let i = 0; i < 6; i++) { const t = (time*0.2 + i/6) % 1; O(c, -0.3 + (i % 2)*0.78 - t*0.5 + Math.sin(t*9 + i)*0.08, -1.75 + t*1.5, 0.03, 0.018, `rgba(255,170,205,${Math.sin(t*PI)*0.85})`, null, 0, t*9); } });
  };
  def('he_turtle', '150,230,150', 'slam', volley(SH.petal('#ffa8c8', '#8a2858'), { n: 7, arc: 34, size: 15, st: 0.018 }), both(erupt(SH.shard('#c8a868', '#4a3010'), { n: 7, size: 72 }), wave('90,190,255'), swirl(SH.petal('#ffa8c8', '#8a2858'), { n: 18, size: 14 })));

  // ═══════════ Lv 18 · Paper Crane — a folded prayer that came alive ═══════════
  const CRANE = '#5a6ca8';
  function craneBody(c){ F(c, [[-0.28, -0.02], [-0.68, -0.68], [-0.38, -0.14]], '#eef2ff', CRANE, 0.018); F(c, [[-0.38, -0.14], [-0.68, -0.68], [-0.52, -0.08]], '#b4c4f4', CRANE, 0.018);
    F(c, [[-0.68, -0.68], [-0.99, -0.49], [-0.66, -0.53]], '#ffffff', CRANE, 0.018); F(c, [[-0.99, -0.49], [-0.86, -0.52], [-0.84, -0.49]], '#e8a830');
    F(c, [[0.22, -0.02], [0.94, -0.62], [0.46, 0.05]], '#eef2ff', CRANE, 0.018); F(c, [[0.22, -0.02], [0.94, -0.62], [0.3, -0.1]], '#b4c4f4', CRANE, 0.018);
    F(c, [[-0.38, -0.14], [0.0, -0.08], [0.34, -0.1], [0.46, 0.05], [0.02, 0.3], [-0.4, 0.06]], '#ffffff', CRANE, 0.02); F(c, [[-0.4, 0.06], [0.02, 0.3], [0.02, 0.0]], '#ccd8fa', CRANE, 0.012); F(c, [[0.02, 0.3], [0.46, 0.05], [0.02, 0.0]], '#a8b8ec', CRANE, 0.012);
    O(c, -0.69, -0.61, 0.03, 0.036, '#1c1c48'); O(c, -0.698, -0.624, 0.011, 0.011, '#ffffff'); }
  function craneWing(c){ F(c, [[-0.2, 0], [0.24, -0.76], [0.28, 0.02]], '#ffffff', CRANE, 0.02); F(c, [[0.24, -0.76], [0.28, 0.02], [0.04, -0.02]], '#c4d2fc', CRANE, 0.014); F(c, [[0.24, -0.76], [0.13, -0.57], [0.248, -0.54]], '#f0c448', '#7a5010', 0.012);
    O(c, 0.11, -0.22, 0.075, 0.075, '#e03848', '#7a1020', 0.012); L(c, [[0.078, -0.22], [0.142, -0.22]], '#ffd8d0', 0.016); L(c, [[0.11, -0.252], [0.11, -0.188]], '#ffd8d0', 0.016); }
  X.hm_crane = (ctx, S, time) => { const hov = 0.78 + bob(time, 2.2, 0.08), flap = Math.sin(time*4.4);
    shade(ctx, S, 0.46, 0.2); glow(ctx, S, 0, -hov, 0.95, '200,215,255', 0.28);
    const w = part('crane-wing', S, [-0.26, -0.82, 0.34, 0.08], craneWing, { lw: 0.012 });
    put(ctx, w, S, 0.2, -hov - 0.06, 0.55 + flap*0.2, 0.82, 0.84*(0.72 + flap*0.28));
    put(ctx, part('crane-body', S, [-1.04, -0.74, 0.98, 0.36], craneBody, { lw: 0.012 }), S, 0, -hov, bob(time, 1.3, 0.05));
    put(ctx, w, S, -0.08, -hov, -0.25 + flap*0.15, 0.96, 0.66 + flap*0.34);   /* v3.0.2 the near wing never folds quite flat */
    live(ctx, S, c => { for (let i = 0; i < 6; i++) { const t = (time*0.3 + i/6) % 1, x = 0.45 + t*0.55, y = -hov + 0.2 + Math.sin(t*8 + i*2)*0.18 + t*0.25; c.save(); c.translate(x, y); c.rotate(t*9 + i); c.globalAlpha = Math.sin(t*PI); F(c, [[-0.05, -0.03], [0.05, -0.02], [0.0, 0.05]], i % 2 ? '#ffffff' : '#ffd878', CRANE, 0.01); c.restore(); } });
  };
  def('hm_crane', '190,210,255', 'dash', volley(SH.plane, { n: 5, arc: 58, size: 19, st: 0.025 }), both(rain(SH.plane, { n: 16, size: 20 }), slash('220,230,255', { n: 3, r: 92, w: 9 })));

  // ═══════════ Lv 18 · Hourglass Sprite ═══════════
  function glassBulbs(c){ const bulb = () => { c.beginPath(); c.moveTo(-0.3, -0.62); c.bezierCurveTo(-0.36, -0.3, -0.04, -0.16, -0.05, 0); c.bezierCurveTo(-0.04, 0.16, -0.36, 0.3, -0.3, 0.55); c.lineTo(0.3, 0.55); c.bezierCurveTo(0.36, 0.3, 0.04, 0.16, 0.05, 0); c.bezierCurveTo(0.04, -0.16, 0.36, -0.3, 0.3, -0.62); c.closePath(); };
    bulb(); c.fillStyle = 'rgba(170,210,255,0.55)'; c.fill(); c.strokeStyle = '#2c3c80'; c.lineWidth = 0.024; c.stroke(); }
  function glassFrame(c){ const gold = M(c, 'gold', -0.42, 0.42), ln = '#3a2408';
    for (const x of [-0.37, 0.37]) { limb(c, [[x, -0.64], [x, 0.56]], 0.05, '#e0ac3a'); for (const y of [-0.34, 0.26]) O(c, x, y, 0.045, 0.06, '#ffe79a', ln, 0.012); }
    for (const [y0, y1] of [[-0.76, -0.62], [0.54, 0.68]]) F(c, [[-0.43, y0], [0.43, y0], [0.4, y1], [-0.4, y1]], gold, ln, 0.022);
    F(c, [[-0.2, -0.76], [0, -0.96, 0.2, -0.76]], gold, ln, 0.018); O(c, 0, -0.9, 0.05, 0.05, '#68d0ff', '#14407a', 0.012); for (const x of [-0.24, 0.24]) O(c, x, 0.72, 0.065, 0.045, gold, ln, 0.014); }
  function glassFace(c){ for (const x of [-0.11, 0.08]) eye(c, x, 0, 0.06, '#e89828'); blush(c, -0.18, 0.09); blush(c, 0.15, 0.09); smile(c, -0.015, 0.09, 0.048, '#2c2458'); }
  X.hm_hourglass = (ctx, S, time) => { const hov = 0.92 + bob(time, 1.6, 0.07), t = (time*0.16) % 1;
    shade(ctx, S, 0.42, 0.22);
    ctx.save(); ctx.translate(0, -hov*S);
    glow(ctx, S, 0, 0, 0.95, '255,220,150', 0.26);
    live(ctx, S, c => { c.strokeStyle = 'rgba(255,224,130,0.75)'; c.lineWidth = 0.024; c.beginPath(); c.ellipse(0, 0, 0.6, 0.15, -0.12, PI, TAU); c.stroke(); });
    put(ctx, part('glass-bulbs', S, [-0.38, -0.66, 0.38, 0.6], glassBulbs, { lw: 0.012 }), S);
    live(ctx, S, c => { const top = 1 - t*0.75; F(c, [[-0.23*top, -0.06 - top*0.3], [0, -0.1 - top*0.3, 0.23*top, -0.06 - top*0.3], [0.04, -0.06], [0, -0.02], [-0.04, -0.06]], '#ffcc50');
      F(c, [[-0.27, 0.52], [-0.2, 0.42 - t*0.2, 0, 0.45 - t*0.3], [0.2, 0.42 - t*0.2, 0.27, 0.52]], '#ffcc50'); L(c, [[0, -0.02], [0, 0.45 - t*0.25]], 'rgba(255,214,90,0.95)', 0.022); for (let i = 0; i < 5; i++) { const k = (time*1.6 + i/5) % 1; O(c, Math.sin(i*5 + time*9)*0.025, k*(0.42 - t*0.25), 0.012, 0.016, '#fff0a8'); }
      L(c, [[-0.25, -0.52], [-0.27, -0.4, -0.16, -0.27]], 'rgba(255,255,255,0.85)', 0.035); L(c, [[0.24, 0.36], [0.25, 0.44, 0.22, 0.5]], 'rgba(255,255,255,0.7)', 0.03); });
    put(ctx, part('glass-face', S, [-0.26, -0.1, 0.24, 0.18], glassFace, { line: 0, light: 0 }), S, 0, -0.44);
    put(ctx, part('glass-frame', S, [-0.48, -1.0, 0.48, 0.8], glassFrame, { lw: 0.012 }), S);
    live(ctx, S, c => { c.strokeStyle = 'rgba(255,238,170,0.95)'; c.lineWidth = 0.03; c.beginPath(); c.ellipse(0, 0, 0.6, 0.15, -0.12, 0, PI); c.stroke(); const a = time*1.8; O(c, Math.cos(a)*0.6, Math.sin(a)*0.15 - Math.cos(a)*0.072, 0.05, 0.05, '#fff8d0', '#8a6008', 0.014);
      for (const k of [-1, 1]) { const x = k*0.66, y = 0.08 + Math.sin(time*2.6 + k)*0.09; O(c, x, y, 0.095, 0.085, '#ffffff', '#2c2458', 0.022); O(c, x - k*0.075, y - 0.055, 0.038, 0.048, '#ffffff', '#2c2458', 0.018, k*0.6); L(c, [[x - 0.07, y + 0.08], [x + 0.07, y + 0.08]], '#e8b440', 0.045); } });
    ctx.restore(); motes(ctx, S, time, '255,224,140', 8, 0.6, 1.5);
  };
  def('hm_hourglass', '255,210,110', 'cast', volley(SH.orb('255,205,90'), { n: 9, arc: 13, size: 8, st: 0.022 }), both(swirl(SH.star('#ffe79a', '#8a6008'), { n: 24, size: 10, turn: -8 }), rings('255,215,120', { n: 6, imp: 120 })));

  // ═══════════ Lv 18 ELITE · Crystal Golem ═══════════
  const CY = ['#e8feff', '#68d8f8', '#2c6cc0'], VI = ['#f4e8ff', '#a888f8', '#4c34a8'];
  const gem = (c, pts, cols, x0, y0, x1, y1) => { F(c, pts, grad(c, x0, y0, x1, y1, cols), '#141450', 0.024); };
  function golemTorso(c){ gem(c, [[-0.3, -0.86], [-0.56, -1.5], [-0.34, -1.84], [0.1, -1.92], [0.48, -1.74], [0.56, -1.44], [0.28, -0.86], [0, -0.74]], CY, -0.5, -1.85, 0.45, -0.8);
    gem(c, [[-0.34, -1.84], [0.1, -1.92], [-0.02, -1.54]], ['#ffffff', '#a8ecff'], -0.3, -1.9, 0.1, -1.55); gem(c, [[0.48, -1.74], [0.56, -1.44], [0.2, -1.4], [-0.02, -1.54]], VI, 0, -1.75, 0.55, -1.4); gem(c, [[-0.3, -0.86], [-0.02, -1.2], [0, -0.74]], VI, -0.3, -1.2, 0.05, -0.75);
    for (const [a, b] of [[[-0.56, -1.5], [-0.02, -1.54]], [[-0.02, -1.54], [-0.02, -1.2]], [[-0.02, -1.2], [0.56, -1.44]], [[-0.02, -1.2], [-0.56, -1.5]]]) L(c, [a, b], 'rgba(255,255,255,0.65)', 0.016);
    F(c, [[-0.02, -1.54], [0.14, -1.37], [-0.02, -1.2], [-0.18, -1.37]], '#fffbe0', '#8a6008', 0.018);
    gem(c, [[-0.24, -0.86], [0.24, -0.86], [0.18, -0.66], [-0.18, -0.66]], VI, -0.2, -0.86, 0.2, -0.66); }
  function golemLeg(c){ gem(c, [[-0.11, -0.72], [0.13, -0.72], [0.2, -0.3], [0.25, 0.0], [-0.25, 0.0], [-0.19, -0.34]], CY, -0.2, -0.7, 0.2, 0); gem(c, [[0.13, -0.72], [0.2, -0.3], [0.25, 0.0], [0.04, -0.34]], VI, 0, -0.7, 0.25, 0); L(c, [[-0.19, -0.34], [0.04, -0.34]], 'rgba(255,255,255,0.7)', 0.018); }
  function golemShoulder(c){ for (const [x, a, len, w, cols] of [[-0.14, -2.25, 0.46, 0.11, VI], [0.0, -1.64, 0.62, 0.14, CY], [0.15, -1.0, 0.4, 0.1, VI]]) { c.save(); c.translate(x, 0); c.rotate(a); gem(c, [[0, -w], [len*0.72, -w*0.7], [len, 0], [len*0.72, w*0.7], [0, w]], cols, 0, -w, len, w); L(c, [[0.04, -w*0.2], [len*0.82, 0]], 'rgba(255,255,255,0.75)', 0.016); c.restore(); }
    gem(c, [[-0.27, -0.02], [-0.14, -0.18], [0.16, -0.18], [0.29, 0.0], [0.14, 0.19], [-0.16, 0.18]], CY, -0.25, -0.18, 0.2, 0.2); }
  function golemFist(c){ gem(c, [[-0.2, -0.2], [0.12, -0.24], [0.28, -0.04], [0.22, 0.22], [-0.06, 0.3], [-0.27, 0.14]], CY, -0.25, -0.2, 0.25, 0.3); gem(c, [[0.12, -0.24], [0.28, -0.04], [0.22, 0.22], [0.02, 0.0]], VI, 0, -0.2, 0.3, 0.2); for (const y of [-0.06, 0.09]) L(c, [[-0.24, y], [-0.06, y + 0.035]], 'rgba(20,20,80,0.7)', 0.02); L(c, [[-0.18, -0.17], [0.08, -0.2]], 'rgba(255,255,255,0.8)', 0.022); }
  function golemHead(c){ gem(c, [[-0.21, 0.08], [-0.24, -0.16], [-0.05, -0.34], [0.2, -0.22], [0.22, 0.04], [0.06, 0.15], [-0.08, 0.15]], CY, -0.2, -0.3, 0.2, 0.15); gem(c, [[-0.05, -0.34], [0.07, -0.52], [0.13, -0.27]], VI, -0.05, -0.52, 0.13, -0.27); F(c, [[-0.2, -0.1], [0.15, -0.12], [0.11, 0.03], [-0.16, 0.04]], '#101040'); O(c, -0.045, -0.04, 0.075, 0.052, '#ffe870'); O(c, -0.07, -0.055, 0.024, 0.018, '#ffffff'); }
  X.he_golem = (ctx, S0, time) => { const S = S0*0.95, br = bob(time, 1.2, 0.025), swing = bob(time, 1.2, 0.07);
    shade(ctx, S, 0.82);
    glow(ctx, S, 0, -1.35, 1.35, '140,200,255', 0.22);
    live(ctx, S, c => { for (let i = 0; i < 7; i++) { const a = time*0.7 + i*TAU/7; if (Math.sin(a) > 0) continue; const x = Math.cos(a)*0.98, y = -1.35 + Math.sin(a)*0.32 + Math.sin(time*2 + i)*0.06; F(c, [[x, y - 0.09], [x + 0.045, y], [x, y + 0.09], [x - 0.045, y]], i % 2 ? '#8cc8ec' : '#a898e0', '#141450', 0.014); } });
    const leg = part('golem-leg', S, [-0.3, -0.76, 0.3, 0.04], golemLeg, { lw: 0.012 }); put(ctx, leg, S, -0.3, 0); put(ctx, leg, S, 0.3, 0, 0, -1, 1);
    put(ctx, part('golem-torso', S, [-0.62, -1.96, 0.62, -0.6], golemTorso, { lw: 0.012 }), S, 0, br);
    glow(ctx, S, -0.02, -1.37 + br, 0.32, '255,240,170', 0.6 + 0.3*Math.sin(time*3));
    const sh = part('golem-shoulder', S, [-0.56, -0.66, 0.48, 0.22], golemShoulder, { lw: 0.012 }), fist = part('golem-fist', S, [-0.3, -0.28, 0.32, 0.34], golemFist, { lw: 0.012 });
    put(ctx, sh, S, -0.6, -1.66 + br); put(ctx, sh, S, 0.6, -1.66 + br, 0, -1, 1);
    put(ctx, fist, S, -0.82 - swing*0.4, -0.98 - br + swing, -0.1, 1.2, 1.2); put(ctx, fist, S, 0.82 + swing*0.4, -0.98 - br - swing, 0.1, -1.2, 1.2);
    for (const k of [-1, 1]) live(ctx, S, c => limb(c, [[k*0.66, -1.54 + br], [k*0.78, -1.32 + br]], 0.14, '#5ca8e0', 'rgba(230,250,255,0.8)'));
    put(ctx, part('golem-head', S, [-0.3, -0.58, 0.28, 0.2], golemHead, { lw: 0.012 }), S, -0.04, -2.05 + br*1.5, bob(time, 0.8, 0.05));
    glow(ctx, S, -0.08, -2.09 + br*1.5, 0.2, '255,230,110', 0.8);
    live(ctx, S, c => { for (let i = 0; i < 7; i++) { const a = time*0.7 + i*TAU/7; if (Math.sin(a) <= 0) continue; const x = Math.cos(a)*0.98, y = -1.35 + Math.sin(a)*0.32 + Math.sin(time*2 + i)*0.06; F(c, [[x, y - 0.11], [x + 0.055, y], [x, y + 0.11], [x - 0.055, y]], i % 2 ? '#c8f4ff' : '#d8ccff', '#141450', 0.014); } });
    motes(ctx, S, time, '190,230,255', 9, 1.0, 2.3);
  };
  def('he_golem', '120,200,255', 'slam', erupt(SH.shard('#a8ecff', '#1c3c90'), { n: 5, size: 80 }), both(erupt(SH.shard('#c8b0ff', '#2c1878'), { n: 9, size: 105, w: 320 }), rain(SH.shard('#a8ecff', '#1c3c90'), { n: 10, size: 22, imp: 140 })));

  // ═══════════ Lv 20 · Censer Spirit — the temple's incense that woke up ═══════════
  function censerBowl(c){ const gold = M(c, 'gold', -0.44, 0.44), ln = '#3a2408';
    for (const x of [-0.27, 0, 0.27]) F(c, [[x - 0.055, 0.22], [x + 0.055, 0.22], [x + 0.08 + x*0.3, 0.44], [x - 0.06 + x*0.3, 0.44]], gold, ln, 0.018);
    F(c, [[-0.44, -0.06], [0.44, -0.06], [0.42, 0.28, 0, 0.3], [-0.42, 0.28, -0.44, -0.06]], gold, ln, 0.024);
    F(c, [[-0.44, 0.04], [0, 0.11, 0.44, 0.04], [0.42, 0.13], [0, 0.2, -0.42, 0.13]], grad(c, -0.44, 0, 0.44, 0, ['#d84850', '#a02838', '#701c30']), ln, 0.014); for (let i = 0; i < 5; i++) O(c, -0.28 + i*0.14, 0.125 + (1 - Math.abs(i - 2)/2)*0.025, 0.026, 0.026, '#ffe79a');
    O(c, 0, -0.07, 0.47, 0.085, gold, ln, 0.022); F(c, [[-0.36, -0.09], [-0.3, -0.3, 0, -0.32], [0.3, -0.3, 0.36, -0.09]], gold, ln, 0.022); for (const [x, y] of [[-0.19, -0.19], [0, -0.23], [0.19, -0.19]]) O(c, x, y, 0.045, 0.03, '#3a1808'); O(c, 0, -0.35, 0.065, 0.05, gold, ln, 0.016); }
  function censerSoul(c){ F(c, [[-0.06, 0.34], [-0.26, 0.22, -0.3, -0.02], [-0.34, -0.3, -0.06, -0.34], [0.02, -0.5, 0.2, -0.44], [0.12, -0.38, 0.16, -0.3], [0.36, -0.2, 0.3, 0.02], [0.22, 0.24, 0.02, 0.28], [0.08, 0.36, -0.06, 0.34]], grad(c, -0.2, -0.45, 0.15, 0.35, ['#ffffff', '#e8e4ff', 'rgba(184,170,236,0.75)']), '#6a5ca8', 0.018);
    for (const k of [-1, 1]) L(c, [[-0.03 + k*0.12 - 0.06, -0.11], [-0.03 + k*0.12, -0.17, -0.03 + k*0.12 + 0.06, -0.11]], '#4c3c80', 0.026); blush(c, -0.21, -0.02); blush(c, 0.15, -0.02); O(c, -0.03, 0.03, 0.038, 0.048, '#6a4c98'); }
  X.hm_censer = (ctx, S, time) => { const sw = bob(time, 1.4, 0.13), px = 0, py = -1.9;
    shade(ctx, S, 0.46, 0.25);
    live(ctx, S, c => { c.strokeStyle = 'rgba(255,224,140,0.9)'; c.lineWidth = 0.028; c.beginPath(); c.arc(px, py - 0.08, 0.075, 0, TAU); c.stroke(); });
    ctx.save(); ctx.translate(px*S, py*S); ctx.rotate(sw); ctx.translate(0, 1.35*S);
    live(ctx, S, c => { for (const x of [-0.4, 0.05, 0.4]) { L(c, [[0, -1.33], [x, -0.1]], '#7a5010', 0.03); L(c, [[0, -1.33], [x, -0.1]], '#e8b848', 0.012); } for (const x of [-0.4, 0.05, 0.4]) for (let i = 0; i <= 11; i++) { const t = i/11, cx = x*t, cy = -1.33 + t*1.23; c.beginPath(); c.ellipse(cx, cy, 0.024, 0.04, -x*0.9 + (i % 2)*1.3, 0, TAU); c.strokeStyle = x === 0.05 ? '#a87820' : '#e8b848'; c.lineWidth = 0.017; c.stroke(); } });
    glow(ctx, S, 0, -0.4, 0.7, '255,200,120', 0.3);
    put(ctx, part('censer-bowl', S, [-0.52, -0.42, 0.52, 0.48], censerBowl, { lw: 0.012 }), S, 0, 0);
    live(ctx, S, c => { for (let i = 0; i < 5; i++) { const t = (time*0.55 + i/5) % 1; O(c, Math.sin(t*7 + i)*0.11 + (i % 3 - 1)*0.13, -0.26 - t*0.35, 0.04 + t*0.07, 0.04 + t*0.07, `rgba(235,230,255,${(1 - t)*0.6})`); } });
    glow(ctx, S, -0.04, -0.72, 0.56, '200,190,255', 0.5);
    put(ctx, part('censer-soul', S, [-0.4, -0.54, 0.4, 0.4], censerSoul, { lw: 0.012, ol: '#3c3070' }), S, -0.04 - sw*0.3, -0.68 + bob(time, 2.6, 0.03), -sw*0.6);
    ctx.restore(); motes(ctx, S, time, '215,205,255', 9, 0.6, 1.9, 0.026, 0.18);
  };
  def('hm_censer', '200,180,255', 'cast', volley(SH.puff('195,180,240'), { n: 5, arc: 46, size: 21, st: 0.035 }), both(swirl(SH.puff('195,180,240'), { n: 16, size: 24, turn: 5 }), burst('255,200,120')));

  // ═══════════ Lv 20 · Candle Choir — three little singers ═══════════
  function choirCandles(c){ const ln = '#6a4a30';
    F(c, [[-0.62, -0.2], [0.62, -0.2], [0.5, -0.08, 0, -0.07], [-0.5, -0.08, -0.62, -0.2]], M(c, 'gold', -0.62, 0.62), '#3a2408', 0.022); O(c, 0, -0.2, 0.62, 0.075, M(c, 'gold', -0.62, 0.62), '#3a2408', 0.022); for (const x of [-0.34, 0.34]) F(c, [[x - 0.06, -0.09], [x + 0.06, -0.09], [x + 0.09, 0.0], [x - 0.09, 0.0]], M(c, 'gold', x - 0.1, x + 0.1), '#3a2408', 0.016);
    for (const [x, h, col] of [[-0.36, 0.56, '#58a0f0'], [0.36, 0.42, '#58b868'], [0.02, 0.86, '#e85878']]) { const top = -0.2 - h;
      F(c, [[x - 0.14, -0.2], [x - 0.135, top], [x + 0.135, top], [x + 0.14, -0.2], [x, -0.16]], grad(c, x - 0.14, 0, x + 0.14, 0, ['#fffaf0', '#fff0d0', '#d8b890']), ln, 0.022); O(c, x, top, 0.135, 0.04, '#fff6dc', ln, 0.018);
      F(c, [[x - 0.135, top], [x - 0.15, top + 0.17, x - 0.1, top + 0.15], [x - 0.07, top + 0.04], [x + 0.02, top + 0.03], [x + 0.06, top + 0.11, x + 0.09, top + 0.03], [x + 0.135, top]], '#fffaec', ln, 0.012);
      F(c, [[x - 0.14, -0.33], [x, -0.29, x + 0.14, -0.33], [x + 0.14, -0.27], [x, -0.23, x - 0.14, -0.27]], col, '#2c1c38', 0.012);
      const ey = top + 0.23; for (const k of [-1, 1]) L(c, [[x - 0.02 + k*0.06 - 0.032, ey], [x - 0.02 + k*0.06, ey - 0.04, x - 0.02 + k*0.06 + 0.032, ey]], '#3a2038', 0.018); blush(c, x - 0.11, ey + 0.05); blush(c, x + 0.07, ey + 0.05); L(c, [[x, top - 0.01], [x + 0.008, top - 0.07]], '#3a2408', 0.018); } }
  X.hm_candles = (ctx, S, time) => { const sway = bob(time, 2.4, 0.03);
    shade(ctx, S, 0.68);
    const CD = [[-0.36, 0.56, 0.0], [0.02, 0.86, 2.1], [0.36, 0.42, 4.2]];
    for (const [x, h, ph] of CD) glow(ctx, S, x, -0.36 - h, 0.45, '255,190,90', 0.45 + 0.12*Math.sin(time*9 + ph));
    put(ctx, part('choir', S, [-0.68, -1.14, 0.68, 0.04], choirCandles, { lw: 0.012 }), S, 0, 0);
    live(ctx, S, c => { for (const [x, h, ph] of CD) { const y = -0.27 - h, fl = Math.sin(time*11 + ph)*0.025; for (const [k, col] of [[1, '#ff7a20'], [0.66, '#ffc040'], [0.34, '#fffbd0']]) F(c, [[x + fl*1.6, y - 0.24*k], [x + 0.095*k, y - 0.06, x + 0.06*k, y], [x, y + 0.04*k, x - 0.06*k, y], [x - 0.095*k, y - 0.06, x + fl*1.6, y - 0.24*k]], col); }
      for (const [x, h, ph] of CD) { const open = 0.5 + 0.5*Math.sin(time*5 + ph*1.7); O(c, x - 0.02, -0.2 - h + 0.32, 0.03 + open*0.008, 0.018 + open*0.035, '#5a1c38'); }
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const t = (time*0.45 + i/4) % 1, x = -0.42 - t*0.45 + Math.sin(t*7 + i)*0.09, y = -0.85 - t*0.75 + (i % 2)*0.2, a = Math.sin(t*PI)*0.95; O(c, x, y, 0.045, 0.032, `rgba(255,224,140,${a})`); L(c, [[x + 0.042, y], [x + 0.042, y - 0.16], [x + 0.12, y - 0.13, x + 0.1, y - 0.07]], `rgba(255,224,140,${a})`, 0.016); } });
    motes(ctx, S, time + sway, '255,205,120', 8, 0.6, 1.6);
  };
  def('hm_candles', '255,170,70', 'cast', volley(SH.flame, { n: 3, arc: 76, size: 19, st: 0.045, glow: 1 }), both(rain(SH.flame, { n: 14, size: 19 }), rings('255,220,140', { n: 5 })));

  // ═══════════ Lv 25 · Glow Mushroom ═══════════
  function shroomStem(c){ const ln = '#7a5a48';
    F(c, [[-0.22, -0.6], [-0.22, -0.36, -0.31, -0.14], [-0.32, -0.02, 0, -0.03], [0.32, -0.02, 0.31, -0.14], [0.22, -0.36, 0.22, -0.6]], grad(c, -0.3, 0, 0.3, 0, ['#fffaec', '#ffefd4', '#d0ac90']), ln, 0.024);
    for (const x of [-0.14, 0.07]) eye(c, x, -0.34, 0.062, '#58b8a0'); blush(c, -0.21, -0.23); blush(c, 0.15, -0.23); smile(c, -0.035, -0.22, 0.055);
    for (const k of [-1, 1]) O(c, k*0.16, -0.035, 0.12, 0.062, '#d8b098', ln, 0.018); }
  function shroomCap(c){ const ln = '#1c1458';
    O(c, 0, 0, 0.6, 0.12, grad(c, -0.6, 0, 0.6, 0, ['#e8d8ff', '#b8a0e8', '#7c64b8']), ln, 0.022); for (let i = -6; i <= 6; i++) L(c, [[i*0.03, 0.0], [i*0.085, 0.085 - Math.abs(i)*0.005]], 'rgba(60,40,120,0.55)', 0.012);
    F(c, [[-0.66, 0.0], [-0.66, -0.4, -0.3, -0.56], [0, -0.72, 0.3, -0.56], [0.66, -0.4, 0.66, 0.0], [0.3, -0.09, 0, -0.08], [-0.3, -0.09, -0.66, 0.0]], grad(c, -0.3, -0.62, 0.25, 0, ['#a8fff0', '#48b8e8', '#6a48c8', '#3c2480']), ln, 0.028);
    for (const [x, y, rx, ry] of [[-0.35, -0.29, 0.1, 0.085], [0.06, -0.46, 0.12, 0.085], [0.36, -0.24, 0.085, 0.08], [-0.05, -0.2, 0.055, 0.045], [-0.5, -0.11, 0.05, 0.038], [0.52, -0.09, 0.042, 0.034], [-0.2, -0.5, 0.045, 0.032]]) { O(c, x, y, rx, ry, '#f0fffc'); O(c, x + 0.012, y + 0.012, rx*0.62, ry*0.62, '#a8fff0'); } }
  X.hm_shroom = (ctx, S, time) => { const sq = Math.sin(time*2.3)*0.04;
    shade(ctx, S, 0.55);
    glow(ctx, S, 0, -0.85, 1.0, '120,230,255', 0.3 + 0.12*Math.sin(time*2.3));
    put(ctx, part('shroom-stem', S, [-0.38, -0.66, 0.38, 0.06], shroomStem, { lw: 0.012 }), S, 0, 0, 0, 1 - sq*0.5, 1 + sq);
    put(ctx, part('shroom-cap', S, [-0.72, -0.72, 0.72, 0.16], shroomCap, { lw: 0.012 }), S, 0, -0.58 - sq*0.6, bob(time, 1.3, 0.05), 1 + sq, 1 - sq);
    for (const [x, y, r] of [[-0.35, -0.87, 0.2], [0.06, -1.04, 0.24], [0.36, -0.82, 0.17]]) glow(ctx, S, x, y - sq*0.5, r, '190,255,240', 0.3 + 0.25*Math.sin(time*2.6 + x*7));
    live(ctx, S, c => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const t = (time*0.22 + i*0.083) % 1, x = Math.sin(i*2.7)*0.7 + Math.sin(t*6 + i)*0.09, y = -0.55 - ((i % 3)*0.15) - t*0.85, r = (0.018 + (i % 3)*0.008); O(c, x, y, r*2.2, r*2.2, `rgba(120,240,220,${Math.sin(t*PI)*0.25})`); O(c, x, y, r, r, `rgba(225,255,245,${Math.sin(t*PI)})`); } });
  };
  def('hm_shroom', '110,230,220', 'slam', volley(SH.orb('110,240,220'), { n: 8, arc: 30, lob: 60, size: 10, st: 0.022 }), both(erupt(SH.drop('#7cf0e0', '#1c6c78'), { n: 7, size: 62 }), swirl(SH.orb('150,200,255'), { n: 26, size: 9, turn: 4 })));

  // ═══════════ Lv 25 · Silk Spider ═══════════
  function spiderBody(c){ const ln = '#4a4478', fur = grad(c, -0.3, -0.3, 0.4, 0.3, ['#ffffff', '#eeeaff', '#ada4d8']);
    O(c, 0.2, -0.09, 0.34, 0.3, fur, ln, 0.022); for (let i = 0; i < 9; i++) { const a = -2.6 + i*0.5; L(c, [[0.2 + Math.cos(a)*0.31, -0.09 + Math.sin(a)*0.27], [0.2 + Math.cos(a)*0.39, -0.09 + Math.sin(a)*0.35]], '#ffffff', 0.024); }
    F(c, [[0.24, -0.02], [0.08, -0.16, 0.16, -0.22], [0.23, -0.24, 0.24, -0.17], [0.25, -0.24, 0.32, -0.22], [0.4, -0.16, 0.24, -0.02]], M(c, 'gold', 0.08, 0.4), '#6a4808', 0.014);
    O(c, -0.17, 0.05, 0.245, 0.22, fur, ln, 0.022);
    for (const x of [-0.29, -0.09]) eye(c, x, 0.03, 0.078, '#8858d8'); for (const x of [-0.25, -0.13]) eye(c, x, -0.11, 0.032, '#8858d8'); blush(c, -0.34, 0.15); blush(c, -0.02, 0.15); for (const k of [-1, 1]) F(c, [[-0.19 + k*0.045 - 0.02, 0.17], [-0.19 + k*0.045 + 0.02, 0.17], [-0.19 + k*0.04, 0.23]], '#ffffff', ln, 0.01); }
  X.hm_spider = (ctx, S, time) => { const hy = -0.86 + bob(time, 1.5, 0.14), sw = bob(time, 0.9, 0.06);
    shade(ctx, S, 0.55, 0.22);
    live(ctx, S, c => { const g = c.createLinearGradient(0, -2.3, 0, hy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, '#ffffff'); L(c, [[0, -2.3], [sw*0.3, (-2.3 + hy)/2, sw + 0.16, hy - 0.3]], g, 0.022); });
    glow(ctx, S, sw, hy, 0.85, '200,190,255', 0.26);
    live(ctx, S, c => { c.translate(sw, hy); for (let back = 1; back >= 0; back--) for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const j = back*2 + i, wig = Math.sin(time*3.4 + j*1.6 + k)*0.05, rx = (k < 0 ? -0.2 : 0.22), ry = -0.04 + i*0.1, kx = rx + k*(0.24 + j*0.075), ky = -0.42 + j*0.19 + wig, ex = rx + k*(0.44 + j*0.05), ey = 0.02 + j*0.17 - wig;
          limb(c, [[rx, ry], [kx, ky], [ex, ey], [ex + k*0.06, ey + 0.09]], 0.048, back ? '#b4a8e0' : '#e8e4ff'); O(c, kx, ky, 0.032, 0.032, '#ffd878', '#6a4808', 0.008); } });
    put(ctx, part('spider-body', S, [-0.46, -0.52, 0.64, 0.3], spiderBody, { lw: 0.012 }), S, sw, hy, sw*0.8);
    motes(ctx, S, time, '235,230,255', 8, 0.8, 1.8);
  };
  def('hm_spider', '215,205,255', 'dash', volley(SH.web, { n: 3, arc: 78, size: 21, st: 0.045 }), both(beams([[-210, -90], [-90, -200], [90, -200], [210, -90], [190, 80], [-190, 80]], SH.web, { c2: '255,255,255', size: 17 }), volley(SH.web, { n: 1, arc: 0, size: 58, imp: 100 })));

  // ═══════════ Lv 25 ELITE · Moss Bear — old guardian of the deep grove ═══════════
  const FUR = ['#c89870', '#8a5c40', '#54342a'];
  function bearBody(c){ const ln = '#2a140c';
    O(c, 0.04, -0.96, 0.6, 0.68, grad(c, -0.5, -1.55, 0.45, -0.35, FUR), ln, 0.028); O(c, -0.07, -0.82, 0.34, 0.44, grad(c, -0.3, -1.2, 0.2, -0.4, ['#fff0d4', '#e8c8a0', '#bc946c']));
    for (const [x, y] of [[-0.2, -0.9], [-0.04, -0.7], [0.08, -0.98]]) L(c, [[x - 0.07, y - 0.03], [x, y + 0.05, x + 0.07, y - 0.03]], 'rgba(120,80,50,0.55)', 0.018);
    F(c, [[-0.62, -1.3], [-0.6, -1.66, -0.2, -1.66], [0.1, -1.76, 0.44, -1.62], [0.72, -1.5, 0.68, -1.14], [0.55, -1.22], [0.5, -1.02], [0.36, -1.22], [0.24, -1.14], [0.12, -1.3], [-0.04, -1.2], [-0.14, -1.33], [-0.3, -1.24], [-0.38, -1.36], [-0.52, -1.2]], grad(c, 0, -1.75, 0, -1.05, ['#c8ec70', '#6aa838', '#38641c']), '#1c3810', 0.024);
    for (const [x, y] of [[-0.42, -1.45], [0.4, -1.42], [0.56, -1.3], [-0.18, -1.5]]) { for (let i = 0; i < 5; i++) { const a = i/5*TAU; O(c, x + Math.cos(a)*0.042, y + Math.sin(a)*0.042, 0.035, 0.035, x > 0 ? '#ffffff' : '#ffb0d0'); } O(c, x, y, 0.026, 0.026, '#ffd040'); }
    F(c, [[0.5, -1.62], [0.51, -1.76], [0.57, -1.76], [0.58, -1.61]], '#fff4dc', '#5a4028', 0.012); F(c, [[0.42, -1.74], [0.54, -1.9, 0.66, -1.74], [0.54, -1.71, 0.42, -1.74]], '#e84848', '#6a1418', 0.014); O(c, 0.52, -1.8, 0.018, 0.014, '#ffffff'); }
  function bearHead(c){ const ln = '#2a140c';
    for (const k of [-1, 1]) { O(c, k*0.29, -0.27, 0.13, 0.13, '#8a5c40', ln, 0.022); O(c, k*0.29, -0.26, 0.065, 0.065, '#e8a890'); }
    O(c, 0, 0, 0.38, 0.34, grad(c, -0.35, -0.32, 0.3, 0.3, FUR), ln, 0.026);
    O(c, -0.09, 0.12, 0.2, 0.15, grad(c, -0.3, 0, 0.1, 0.25, ['#fff4dc', '#e8c8a0']), ln, 0.016); O(c, -0.12, 0.055, 0.075, 0.052, '#2a140c'); O(c, -0.145, 0.04, 0.022, 0.014, '#ffffff'); L(c, [[-0.12, 0.1], [-0.12, 0.17]], ln, 0.016); L(c, [[-0.21, 0.17], [-0.165, 0.23, -0.12, 0.17], [-0.075, 0.23, -0.03, 0.17]], ln, 0.018);
    for (const x of [-0.19, 0.08]) eye(c, x, -0.08, 0.058, '#c88820'); for (const k of [-1, 1]) L(c, [[-0.055 + k*0.07, -0.21], [-0.055 + k*0.21, -0.19]], '#4a2818', 0.045);
    for (let i = 0; i < 5; i++) { const x = -0.2 + i*0.11, y = -0.33 - (2 - Math.abs(i - 2))*0.022; c.save(); c.translate(x, y); c.rotate((i - 2)*0.3); F(c, [[0, 0.02], [-0.075, -0.07, 0, -0.17], [0.075, -0.07, 0, 0.02]], i % 2 ? '#c8ec70' : '#6aa838', '#1c3810', 0.014); c.restore(); } }
  function bearPaw(c){ O(c, 0, 0, 0.17, 0.16, grad(c, -0.15, -0.15, 0.15, 0.15, FUR), '#2a140c', 0.024); O(c, -0.02, 0.025, 0.075, 0.06, '#e8a890'); for (const [x, y] of [[-0.11, -0.06], [-0.04, -0.105], [0.04, -0.105]]) O(c, x, y, 0.03, 0.03, '#e8a890'); for (const [x, y, a] of [[-0.14, -0.1, -2.4], [-0.06, -0.15, -1.9], [0.04, -0.155, -1.45], [0.12, -0.11, -0.9]]) F(c, [[x - 0.03, y + 0.02], [x + Math.cos(a)*0.11, y + Math.sin(a)*0.11], [x + 0.03, y + 0.02]], '#fffaf0', '#5a4028', 0.01); }
  X.he_bear = (ctx, S0, time) => { const S = S0*1.0, br = bob(time, 1.2, 0.022), raise = bob(time, 1.5, 0.08);
    shade(ctx, S, 0.82);
    glow(ctx, S, 0, -1.3, 1.3, '170,240,140', 0.18);
    live(ctx, S, c => { for (const k of [-1, 1]) { const x = k*0.3 + 0.03; limb(c, [[k*0.26, -0.55], [x, -0.16]], 0.3, '#7a4c36'); O(c, x - 0.04, -0.09, 0.23, 0.105, '#8a5c40', '#2a140c', 0.026); for (const j of [-0.17, -0.09, -0.01]) O(c, x + j, -0.04, 0.03, 0.022, '#fffaf0'); } });
    const paw = part('bear-paw', S, [-0.2, -0.28, 0.2, 0.2], bearPaw, { lw: 0.012 });
    live(ctx, S, c => limb(c, [[0.52, -1.34 + br], [0.82, -1.06], [0.76, -0.76]], 0.27, '#6e4432')); put(ctx, paw, S, 0.76, -0.72, PI*0.9);
    put(ctx, part('bear-body', S, [-0.68, -1.96, 0.78, -0.24], bearBody, { lw: 0.012 }), S, 0, br);
    put(ctx, part('bear-head', S, [-0.46, -0.56, 0.46, 0.36], bearHead, { lw: 0.012 }), S, -0.12, -1.83 + br*1.5, bob(time, 0.8, 0.05));
    const px = -0.88, py = -1.42 + raise;
    live(ctx, S, c => limb(c, [[-0.46, -1.3 + br], [-0.82, -1.04], [px, py + 0.1]], 0.27, '#8a5c40')); put(ctx, paw, S, px, py, -0.25 + raise, 1.12, 1.12);
    live(ctx, S, c => { for (let i = 0; i < 6; i++) { const t = (time*0.18 + i/6) % 1; c.save(); c.translate(Math.sin(i*2.3)*0.95 + Math.sin(t*7 + i)*0.1, -2.2 + t*2.1); c.rotate(t*8 + i); c.globalAlpha = Math.sin(t*PI); F(c, [[-0.06, 0], [0, -0.05, 0.06, 0], [0, 0.05, -0.06, 0]], i % 2 ? '#c8ec70' : '#8cc848', '#2c5418', 0.01); c.restore(); } });
    motes(ctx, S, time, '210,255,150', 9, 0.9, 2.1);
  };
  def('he_bear', '190,240,110', 'slam', slash('255,235,190', { n: 3, r: 104, w: 21 }), both(slash('200,250,120', { n: 5, r: 128, w: 22 }), erupt(SH.shard('#c8a070', '#3a2008'), { n: 7, size: 66 }), burst()));

  // ═══════════ Lv 30 · Aurora Jellyfish ═══════════
  function jellyBell(c){ const g = grad(c, -0.45, -0.55, 0.4, 0.15, ['rgba(190,255,236,0.96)', 'rgba(110,200,255,0.92)', 'rgba(170,130,250,0.9)', 'rgba(255,150,220,0.9)']);
    c.beginPath(); c.moveTo(-0.5, 0.06); c.bezierCurveTo(-0.56, -0.38, -0.3, -0.56, 0, -0.56); c.bezierCurveTo(0.3, -0.56, 0.56, -0.38, 0.5, 0.06); for (let i = 5; i >= 0; i--) { const x1 = -0.5 + i/6, xm = x1 + 1/12; c.quadraticCurveTo(xm, 0.2, x1, 0.06); } c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#3c2c88'; c.lineWidth = 0.024; c.stroke();
    O(c, 0, -0.16, 0.34, 0.27, 'rgba(255,255,255,0.28)'); L(c, [[-0.36, -0.22], [-0.3, -0.44, -0.08, -0.48]], 'rgba(255,255,255,0.9)', 0.038); O(c, -0.39, -0.13, 0.022, 0.03, 'rgba(255,255,255,0.9)');
    for (const x of [-0.18, 0.08]) eye(c, x, -0.13, 0.072, '#3870d8'); blush(c, -0.29, -0.02); blush(c, 0.2, -0.02); smile(c, -0.05, -0.02, 0.05, '#2c2458'); }
  X.hm_jelly = (ctx, S, time) => { const puls = Math.sin(time*2.2), hov = 1.02 + bob(time, 1.1, 0.09) + puls*0.03;
    shade(ctx, S, 0.45, 0.2);
    glow(ctx, S, 0, -hov, 1.0, '130,220,255', 0.32);
    live(ctx, S, c => { const cols = ['rgba(150,255,226,0.85)', 'rgba(130,190,255,0.85)', 'rgba(255,160,224,0.85)', 'rgba(180,150,255,0.85)', 'rgba(150,255,226,0.85)'];
      for (let i = 0; i < 5; i++) { const x0 = (i - 2)*0.19, len = 0.66 + (i % 2)*0.18, pts = []; for (let k = 0; k <= 10; k++) { const t = k/10; pts.push([x0*(1 + t*0.35) + Math.sin(time*2.6 - t*5 + i*1.3)*0.11*t, -hov + 0.08 + t*len]); } L(c, pts, cols[i], 0.055 - (i % 2)*0.014); L(c, pts, 'rgba(255,255,255,0.6)', 0.013); O(c, pts[10][0], pts[10][1], 0.032, 0.032, '#ffffff'); } });
    put(ctx, part('jelly-bell', S, [-0.6, -0.62, 0.6, 0.18], jellyBell, { lw: 0.012 }), S, 0, -hov, bob(time, 0.9, 0.07), 1 + puls*0.045, 1 - puls*0.05);
    motes(ctx, S, time, '190,240,255', 10, 0.8, 1.9);
  };
  def('hm_jelly', '140,220,255', 'cast', volley(SH.bubble('150,240,230'), { n: 4, arc: 66, size: 22, st: 0.04, glow: 1 }), both(beams([[-150, -200], [-50, -230], [50, -230], [150, -200]], SH.bubble('220,170,255'), { c2: '150,255,230', size: 20 }), rings('255,170,230', { n: 5, imp: 110 })));

  // ═══════════ Lv 30 · Little Star — fell from the ceiling of Heaven ═══════════
  function starBody(c){ const p = []; for (let i = 0; i < 10; i++) { const a = i/10*TAU - PI/2, r = i % 2 ? 0.27 : 0.56; p.push([Math.cos(a)*r, Math.sin(a)*r]); }
    c.beginPath(); c.moveTo((p[9][0] + p[0][0])/2, (p[9][1] + p[0][1])/2); for (let i = 0; i < 10; i++) { const n = p[(i + 1) % 10]; c.arcTo(p[i][0], p[i][1], n[0], n[1], i % 2 ? 0.08 : 0.07); } c.closePath();
    c.fillStyle = grad(c, -0.35, -0.45, 0.3, 0.45, ['#fffce0', '#ffe060', '#f0a820', '#c87810']); c.fill(); c.strokeStyle = '#6a3c08'; c.lineWidth = 0.028; c.stroke();
    O(c, 0, 0.02, 0.24, 0.22, 'rgba(255,248,190,0.55)'); for (const x of [-0.13, 0.08]) eye(c, x, -0.04, 0.068, '#d86818'); blush(c, -0.21, 0.08); blush(c, 0.17, 0.08); smile(c, -0.025, 0.08, 0.06, '#6a2c10'); L(c, [[-0.04, -0.45], [-0.12, -0.24]], 'rgba(255,255,255,0.85)', 0.032); }
  X.hm_star = (ctx, S, time) => { const hov = 0.86 + bob(time, 2, 0.11), rot = bob(time, 1.3, 0.2);
    shade(ctx, S, 0.42, 0.2);
    live(ctx, S, c => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const g = c.createLinearGradient(0.1, -hov, 0.95, -hov - 0.8); g.addColorStop(0, `rgba(255,220,110,${0.6 - i*0.12})`); g.addColorStop(1, 'rgba(160,190,255,0)'); c.strokeStyle = g; c.lineWidth = 0.16 - i*0.04; c.beginPath(); c.moveTo(0.12, -hov - 0.12 + i*0.14); c.quadraticCurveTo(0.6, -hov - 0.36 + i*0.18 + Math.sin(time*4 + i)*0.08, 0.98 - i*0.08, -hov - 0.82 + i*0.32); c.stroke(); }
      for (let i = 0; i < 8; i++) { const t = (time*0.8 + i/8) % 1, x = 0.2 + t*0.85, y = -hov - 0.08 - t*0.7 + Math.sin(i*4.1)*0.2, r = 0.06*(1 - t); c.strokeStyle = `rgba(255,248,200,${1 - t})`; c.lineWidth = 0.018; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); } });
    glow(ctx, S, 0, -hov, 0.95, '255,210,100', 0.45);
    live(ctx, S, c => { for (const k of [-1, 1]) { const w = Math.sin(time*5 + k*1.5)*0.1, hx = k*0.55, hy = -hov + 0.12 + w*k; limb(c, [[k*0.28, -hov + 0.06], [k*0.42, -hov + 0.2, hx, hy]], 0.075, '#f8c838'); O(c, hx, hy, 0.06, 0.06, '#ffe060', '#6a3c08', 0.02); } });
    put(ctx, part('star-body', S, [-0.62, -0.62, 0.62, 0.55], starBody, { lw: 0.012 }), S, 0, -hov, rot);
    motes(ctx, S, time, '255,236,150', 9, 0.8, 1.8);
  };
  def('hm_star', '255,220,100', 'dash', volley(SH.star('#ffe060', '#8a5008'), { n: 4, arc: 54, size: 20, spin: 2, glow: 1 }), both(rain(SH.star('#ffe060', '#8a5008'), { n: 15, size: 21, spin: 1.5 }), burst()));
})();
