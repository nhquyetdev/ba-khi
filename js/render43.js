// v2.28.0 — Holy City foes, part 2: east garden (160), barracks (350), academy (700), first tier (1100).
'use strict';
(() => {
  const Q = R.foeKit, { TAU, PI, clamp, lerp, seg, eOut, rnd, lit, glowDot, path, cracks, fade, poly } = Q;
  const { SH, volley, rain, erupt, rings, swirl, slash, wave, beams, burst, both, def, at, dot } = R.foeMake;
  const X = R.extra, K = R.bossKit, { part, put, pair, glow, ground, motes, wing, F, O, L, grad, M, limb, feather, ell } = K, { live, shade, eye } = R.foeDraw;
  const bob = (time, k, a) => Math.sin(time*k)*a;
  const sp = (key, S, box, fn) => part('c3-' + key, S, box, fn, { lw: 0.012 });
  const LN = '#2a2040', GL = '#3a2408';
  const gem = (c, x, y, r, col, dk) => { O(c, x, y, r, r*1.2, col, dk, 0.012); O(c, x - r*0.3, y - r*0.45, r*0.3, r*0.3, 'rgba(255,255,255,0.9)'); };
  const marble = (c, x0, x1) => grad(c, x0, 0, x1, 0, ['#9a9cb8', '#eef0fa', '#ffffff', '#d4d6ea', '#8486a4']);

  SH.leaf = (fill, line) => (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r*0.85, r*1.25, 0); ctx.quadraticCurveTo(0, r*0.85, -r, 0); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = r*0.13; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r*0.8, 0); ctx.stroke(); });
  SH.arrow = (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = r*0.22; ctx.beginPath(); ctx.moveTo(-r*1.5, 0); ctx.lineTo(r*1.2, 0); ctx.stroke(); poly(ctx, [[r*1.9, 0], [r*0.95, -r*0.42], [r*0.95, r*0.42]], '#e8eeff', '#3a4478', r*0.1); for (const k of [-1, 1]) poly(ctx, [[-r*1.5, 0], [-r*2.0, k*r*0.55], [-r*1.2, k*r*0.5], [-r*0.8, 0]], '#e83048', '#5a0810', r*0.08); });
  SH.page = (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { poly(ctx, [[-r*0.8, -r], [r*0.8, -r*0.8], [r*0.9, r], [-r*0.7, r*0.85]], '#fff8e0', '#6a4a18', r*0.1); ctx.strokeStyle = 'rgba(80,50,140,0.75)'; ctx.lineWidth = r*0.1; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(-r*0.45, i*r*0.3); ctx.lineTo(r*0.5, i*r*0.3 + r*0.05); } ctx.stroke(); });
  SH.shield = (ctx, x, y, r, an, a) => at(ctx, x, y, an*0.2, a, () => { dot(ctx, 0, 0, r, r, '#c8303c', '#3a0810', r*0.14); dot(ctx, 0, 0, r*0.66, r*0.66, '#fff4dc'); dot(ctx, 0, 0, r*0.34, r*0.34, '#e8bc50', '#5a3a08', r*0.08); });

  // ═══════════ Lv 160 · Holy Watering Urn — waters the garden whether it wants it or not ═══════════
  function urnBody(c){ const ln = '#3a3c64';
    const h = [[0.3, -1.12], [0.82, -1.14, 0.74, -0.76], [0.68, -0.48, 0.38, -0.46]]; L(c, h, '#5a3a08', 0.13); L(c, h, '#e8bc50', 0.085);
    F(c, [[-0.32, -0.66], [-0.56, -0.82, -0.72, -1.2], [-0.92, -1.12], [-0.72, -1.24], [-0.82, -1.34], [-0.62, -1.26], [-0.5, -0.98, -0.3, -0.92]], marble(c, -0.9, -0.3), ln, 0.022);
    O(c, -0.77, -1.24, 0.11, 0.075, M(c, 'gold', -0.88, -0.66), GL, 0.016, -0.7);
    F(c, [[-0.2, -0.18], [0.2, -0.18], [0.3, -0.06], [-0.3, -0.06]], M(c, 'gold', -0.3, 0.3), GL, 0.018);
    F(c, [[-0.14, -0.22], [-0.52, -0.36, -0.48, -0.68], [-0.46, -0.96, -0.2, -1.04], [-0.17, -1.16], [-0.28, -1.28], [0.28, -1.28], [0.17, -1.16], [0.2, -1.04], [0.46, -0.96, 0.48, -0.68], [0.52, -0.36, 0.14, -0.22]], marble(c, -0.5, 0.5), ln, 0.024);
    for (const [y, w] of [[-1.28, 0.3], [-1.05, 0.23], [-0.42, 0.42]]) { F(c, [[-w, y - 0.04], [w, y - 0.04], [w, y + 0.035], [-w, y + 0.035]], M(c, 'gold', -w, w), GL, 0.012); }
    L(c, [[-0.46, -0.6], [-0.2, -0.5, 0, -0.6], [0.2, -0.5, 0.46, -0.6]], '#4668d8', 0.04); gem(c, 0, -0.55, 0.05, '#5ad0ff', '#0a5078');
    for (const x of [-0.2, 0.08]) { F(c, [[x - 0.09, -0.8], [x, -0.87, x + 0.09, -0.8], [x, -0.74, x - 0.09, -0.8]], '#8ae8ff', '#14307a', 0.016); O(c, x - 0.01, -0.805, 0.018, 0.032, '#14307a'); } }
  function urnLily(c){ L(c, [[0, 0], [0.02, -0.2, -0.04, -0.34]], '#2c7a3c', 0.045); for (const [a, len] of [[-2.5, 0.3], [-0.6, 0.3]]) { c.save(); c.translate(0, -0.08); c.rotate(a); F(c, [[0, 0], [len*0.5, -len*0.3, len, 0], [len*0.5, len*0.24, 0, 0]], '#66b850', '#1c4a24', 0.012); c.restore(); }
    for (const a of [-2.55, -0.6, -2.05, -1.1, -1.57]) { c.save(); c.translate(-0.04, -0.34); c.rotate(a); F(c, [[0, 0], [0.13, -0.11, 0.34, -0.02], [0.17, 0.08, 0, 0]], grad(c, 0, 0, 0.34, 0, ['#ffe8b0', '#ffffff', '#f4f0ff']), '#6a5a90', 0.012); c.restore(); } for (const [x, y] of [[-0.09, -0.46], [-0.04, -0.5], [0.02, -0.46]]) O(c, x, y, 0.022, 0.022, '#ffc830', '#7a5010', 0.008); }
  X.hm_urn = (ctx, S, time) => { const rock = bob(time, 2.0, 0.06), up = Math.abs(Math.sin(time*2.0))*0.05;
    shade(ctx, S, 0.52);
    live(ctx, S, c => { for (const k of [-1, 1]) { const fy = -0.045 - (k > 0 ? up*0.4 : up); limb(c, [[k*0.16, -0.14 - up], [k*0.19, fy]], 0.09, '#d4d6ea'); O(c, k*0.19 - 0.04, fy, 0.12, 0.06, '#e8bc50', GL, 0.016); } });
    ctx.save(); ctx.translate(0, -up*S); ctx.rotate(rock);
    put(ctx, sp('urn-lily', S, [-0.42, -0.76, 0.36, 0.04], urnLily), S, 0, -1.28, bob(time, 1.4, 0.08));
    put(ctx, sp('urn', S, [-0.98, -1.4, 0.9, -0.02], urnBody), S);
    ctx.save(); ctx.strokeStyle = 'rgba(150,220,255,0.75)'; ctx.lineCap = 'round'; for (const [w, a] of [[0.07, 0.35], [0.028, 0.9]]) { ctx.globalAlpha = a; ctx.lineWidth = w*S; ctx.beginPath(); ctx.moveTo(-0.84*S, -1.28*S); ctx.quadraticCurveTo((-1.14 + bob(time, 3, 0.02))*S, -1.2*S, -1.12*S, -0.1*S); ctx.stroke(); } ctx.restore();
    live(ctx, S, c => { for (let i = 0; i < 6; i++) { const t = (time*1.3 + i/6) % 1; O(c, -1.12 + (rnd(i) - 0.5)*0.24*t, -0.08 - Math.sin(t*PI)*0.2, 0.022, 0.03, `rgba(190,236,255,${1 - t})`); } });
    ctx.restore(); motes(ctx, S, time, '170,225,255', 9, 0.8, 1.8);
  };
  def('hm_urn', '120,200,255', 'cast', volley(SH.drop('#8ad4ff', '#1c5090'), { n: 6, lob: 80, arc: 18, size: 17 }), both(rain(SH.drop('#8ad4ff', '#1c5090'), { n: 17, size: 18 }), rings('140,210,255', { n: 5 }), wave('110,190,255', '235,250,255')));

  // ═══════════ Lv 160 · Topiary Hound — clipped into shape, and it remembers ═══════════
  function clump(c, x, y, r, seed){ O(c, x, y, r, r*0.94, grad(c, x - r, y - r, x + r, y + r, ['#a4e468', '#4c9c48', '#1c5c34']));
    for (let i = 0; i < 16; i++) { const a = i/16*TAU + seed, q = r*0.96; c.save(); c.translate(x + Math.cos(a)*q, y + Math.sin(a)*q*0.94); c.rotate(a); F(c, [[-0.04, -0.035], [0.055, 0], [-0.04, 0.035]], i % 2 ? '#5cac4c' : '#3c8840'); c.restore(); }
    for (let i = 0; i < 9; i++) { const a = rnd(i + seed*9)*TAU, q = rnd(i + seed*3 + 7)*r*0.72; c.save(); c.translate(x + Math.cos(a)*q, y + Math.sin(a)*q); c.rotate(a*2); F(c, [[-0.05, 0], [0, -0.028, 0.05, 0], [0, 0.028, -0.05, 0]], rnd(i + seed) > 0.45 ? '#b8f078' : '#2c7038'); c.restore(); } }
  function blossom(c, x, y, r){ for (let i = 0; i < 5; i++) O(c, x + Math.cos(i*TAU/5)*r, y + Math.sin(i*TAU/5)*r, r*0.75, r*0.75, '#ffffff'); O(c, x, y, r*0.6, r*0.6, '#ffd040', '#8a5a14', 0.006); }
  function hedgeBody(c){ for (const x of [-0.3, -0.04, 0.34, 0.58]) { L(c, [[x, -0.52], [x - 0.04, -0.12]], '#4a2c10', 0.12); L(c, [[x, -0.52], [x - 0.04, -0.12]], '#8a5c34', 0.075); clump(c, x - 0.06, -0.11, 0.13, x*7 + 3); }
    clump(c, 0.42, -0.68, 0.34, 1); clump(c, 0.08, -0.7, 0.32, 2); clump(c, -0.24, -0.78, 0.35, 3);
    for (const [x, y] of [[0.5, -0.82], [0.18, -0.54], [-0.36, -0.62], [0.34, -0.5]]) blossom(c, x, y, 0.036); }
  function hedgeHead(c){ clump(c, 0.02, 0, 0.29, 4); clump(c, -0.27, 0.09, 0.19, 5); for (const [x, y] of [[0.12, -0.33], [0.3, -0.2]]) { clump(c, x, y, 0.12, x*11); clump(c, x + 0.05, y - 0.12, 0.085, x*13); }
    O(c, -0.45, 0.07, 0.065, 0.055, '#2a1a10', '#0c0804', 0.01); L(c, [[-0.42, 0.18], [-0.28, 0.25, -0.12, 0.2]], '#0c2c18', 0.026); for (const x of [-0.36, -0.22]) F(c, [[x, 0.19], [x + 0.07, 0.2], [x + 0.035, 0.28]], '#fffdf0', '#5a4a30', 0.008);
    for (const x of [-0.19, 0.05]) { F(c, [[x - 0.085, -0.075], [x + 0.085, -0.03], [x + 0.04, 0.045], [x - 0.06, 0.025]], '#ffb820', '#3a1c04', 0.016); O(c, x, -0.008, 0.016, 0.035, '#2a0c04'); } blossom(c, 0.12, -0.18, 0.042); }
  function hedgeTail(c){ L(c, [[0, 0], [0.18, -0.04, 0.2, -0.28]], '#4a2c10', 0.085); L(c, [[0, 0], [0.18, -0.04, 0.2, -0.28]], '#8a5c34', 0.05); clump(c, 0.21, -0.37, 0.17, 6); }
  X.hm_topiary = (ctx, S0, time) => { const S = S0*1.05, br = bob(time, 2.2, 0.018);
    shade(ctx, S, 0.72);
    put(ctx, sp('hedge-tail', S, [-0.06, -0.58, 0.44, 0.06], hedgeTail), S, 0.66, -0.82, bob(time, 6, 0.24));
    put(ctx, sp('hedge-body', S, [-0.66, -1.18, 0.82, 0.04], hedgeBody), S);
    live(ctx, S, c => { L(c, [[-0.46, -1.02], [-0.3, -0.84, -0.06, -0.96]], '#5a3a08', 0.09); L(c, [[-0.46, -1.02], [-0.3, -0.84, -0.06, -0.96]], '#ffd860', 0.058); O(c, -0.29, -0.85, 0.065, 0.065, '#ffe79a', '#5a3a08', 0.016); });
    put(ctx, sp('hedge-head', S, [-0.56, -0.58, 0.52, 0.34], hedgeHead), S, -0.42, -1.18 + br, bob(time, 1.3, 0.05));
    glow(ctx, S, -0.61, -1.19 + br, 0.15, '255,180,40', 0.8); glow(ctx, S, -0.37, -1.19 + br, 0.15, '255,180,40', 0.8);
    live(ctx, S, c => { for (let i = 0; i < 5; i++) { const t = (time*0.35 + i/5) % 1; c.save(); c.translate(-0.5 + rnd(i)*1.2 + Math.sin(t*7 + i)*0.1, -1.3 + t*1.25); c.rotate(t*8 + i); F(c, [[-0.05, 0], [0, -0.03, 0.05, 0], [0, 0.03, -0.05, 0]], `rgba(160,230,100,${Math.sin(t*PI)})`); c.restore(); } });
  };
  def('hm_topiary', '130,230,110', 'dash', slash('190,255,140', { n: 3, r: 92, w: 17 }), both(erupt(SH.leaf('#7ccc58', '#1c5030'), { n: 9, size: 84, w: 280 }), swirl(SH.leaf('#a8e868', '#2c6030'), { n: 18, size: 13, turn: 11 })));

  // ═══════════ Lv 160 ELITE · Orchid Dryad — the garden itself, and its patience has ended ═══════════
  function petal(c, x, y, a, len, w, c0, c1, line){ c.save(); c.translate(x, y); c.rotate(a); F(c, [[0, 0], [len*0.45, -w, len*0.82, -w*0.62], [len*1.04, -w*0.1], [len, 0], [len*1.04, w*0.1], [len*0.82, w*0.62], [len*0.45, w, 0, 0]], grad(c, 0, 0, len, 0, [c0, c1]), line || '#5a2c78', 0.016);
    for (const k of [-0.4, 0, 0.4]) L(c, [[len*0.08, 0], [len*0.5, w*k*0.9, len*0.8, w*k]], 'rgba(130,50,160,0.35)', 0.01); c.restore(); }
  function dryadWing(c){ for (const [a, len] of [[-2.55, 1.0], [-2.05, 1.14], [-3.05, 0.86]]) petal(c, 0, 0, a, len, 0.26, '#c8f4a0', '#4c9c60', '#1c4a30'); }
  function dryadSkirt(c){
    for (const [a, len, w, c0] of [[2.45, 0.98, 0.25, '#c890f0'], [0.7, 0.98, 0.25, '#c890f0'], [2.1, 1.2, 0.28, '#e0b0ff'], [1.05, 1.2, 0.28, '#e0b0ff']]) petal(c, 0, -1.08, a, len, w, '#8a48c0', c0);
    petal(c, -0.04, -1.1, 1.82, 1.12, 0.29, '#a860d8', '#f4e4ff'); petal(c, 0.04, -1.1, 1.32, 1.12, 0.29, '#a860d8', '#f4e4ff'); petal(c, 0, -1.08, 1.57, 0.92, 0.22, '#c878e8', '#ffffff');
    for (const [a, len] of [[2.7, 0.46], [0.44, 0.46], [2.0, 0.54], [1.14, 0.54]]) petal(c, 0, -1.12, a, len, 0.13, '#ffd040', '#fff8d0', '#8a5a14'); }
  function dryadTorso(c){ const skin = grad(c, -0.3, -1.9, 0.3, -1.1, ['#f4fff0', '#d4f0d4', '#98c8a8']), ln = '#2c5c48';
    F(c, [[-0.2, -1.72], [0.2, -1.72], [0.1, -1.4, 0.14, -1.08], [-0.14, -1.08], [-0.1, -1.4, -0.2, -1.72]], skin, ln, 0.018);
    F(c, [[-0.21, -1.66], [0, -1.54, 0.21, -1.66], [0.14, -1.36], [0, -1.42, -0.14, -1.36]], grad(c, -0.2, 0, 0.2, 0, ['#8a48c0', '#e8ccff', '#8a48c0']), '#5a2c78', 0.016);
    L(c, [[-0.15, -1.16], [0, -1.08, 0.15, -1.16]], '#ffd860', 0.035); gem(c, 0, -1.11, 0.04, '#e860c0', '#6a1050');
    for (const k of [-1, 1]) { petal(c, k*0.04, -2.05, PI/2 - k*0.28, 0.66, 0.15, '#e8ccff', '#8a48c0'); petal(c, k*0.14, -2.02, PI/2 - k*0.72, 0.42, 0.11, '#e8ccff', '#a860d8'); }
    O(c, 0, -2.0, 0.19, 0.22, skin, ln, 0.018);
    for (const x of [-0.13, 0.04]) { L(c, [[x - 0.055, -2.0], [x, -1.955, x + 0.055, -2.0]], '#2c3c50', 0.022); L(c, [[x - 0.045, -1.985], [x - 0.07, -1.955]], '#2c3c50', 0.012); } L(c, [[-0.08, -1.875], [-0.045, -1.86, -0.01, -1.875]], '#a83c70', 0.022); }
  function orchid(c, x, y, r){ for (const [a, k] of [[-PI/2, 1.15], [0.35, 1], [PI - 0.35, 1], [PI*0.35, 0.8], [PI*0.65, 0.8]]) petal(c, x, y, a, r*k, r*0.42, '#f8d0ff', '#ffffff'); O(c, x, y + r*0.14, r*0.24, r*0.2, '#e850b0', '#6a1050', 0.008); O(c, x, y, r*0.13, r*0.13, '#ffd840'); }
  function dryadCrown(c){ orchid(c, -0.26, -0.02, 0.2); orchid(c, 0.26, -0.02, 0.2); orchid(c, 0, -0.14, 0.27); }
  X.he_dryad = (ctx, S0, time) => { const S = S0*0.96, br = bob(time, 1.3, 0.022), sway = bob(time, 0.9, 0.03);
    ground(ctx, S, '200,130,255', time, 1.0); glow(ctx, S, 0, -1.5, 1.45, '190,140,255', 0.3);
    const w = sp('dryad-wing', S, [-1.2, -1.2, 0.08, 0.2], dryadWing); pair(ctx, w, S, 0.06, -1.5 + br, -(bob(time, 1.6, 0.07)), 1);
    put(ctx, sp('dryad-skirt', S, [-0.86, -1.2, 0.86, 0.14], dryadSkirt), S, 0, br*0.4);
    live(ctx, S, c => { for (const k of [-1, 1]) { const hx = k*(0.72 + bob(time, 1.1 + k*0.2, 0.05)), hy = -1.36 + Math.sin(time*1.5 + k)*0.1, v = [[k*0.19, -1.64 + br], [k*0.48, -1.2, hx, hy]]; L(c, v, '#1c4a30', 0.11); L(c, v, '#7ccc80', 0.072); L(c, v, 'rgba(230,255,220,0.6)', 0.02);
        for (let i = -1; i <= 1; i++) L(c, [[hx, hy], [hx + k*0.11, hy - 0.03 + i*0.08, hx + k*0.15, hy - 0.08 + i*0.11]], '#4c9c60', 0.028); O(c, hx + k*0.02, hy - 0.02, 0.055, 0.055, '#e8ccff', '#5a2c78', 0.014); } });
    put(ctx, sp('dryad-torso', S, [-0.42, -2.28, 0.42, -1.02], dryadTorso), S, 0, br, sway*0.4);
    put(ctx, sp('dryad-crown', S, [-0.5, -0.48, 0.5, 0.22], dryadCrown), S, sway*0.3, -2.22 + br, sway);
    live(ctx, S, c => { for (let i = 0; i < 9; i++) { const t = (time*0.22 + i*0.618) % 1, a = i*2.4 + time*0.5; c.save(); c.translate(Math.cos(a)*(0.55 + rnd(i)*0.55), -0.2 - t*2.2 + Math.sin(a)*0.12); c.rotate(a*2); F(c, [[-0.07, 0], [0, -0.05, 0.08, 0], [0, 0.04, -0.07, 0]], `rgba(${i % 2 ? '240,200,255' : '255,255,255'},${Math.sin(t*PI)*0.9})`); c.restore(); } });
  };
  def('he_dryad', '210,140,255', 'cast', swirl(SH.petal('#e8ccff', '#6a2c90'), { n: 16, size: 17, turn: 8 }), both(erupt(SH.leaf('#7ccc80', '#1c4a30'), { n: 9, size: 118, w: 300 }), swirl(SH.petal('#ffffff', '#8a48c0'), { n: 24, size: 17, turn: -11, r0: 250 }), burst()));

  // ═══════════ Lv 350 · War Drum — the barracks still marches to it ═══════════
  function drumStand(c){ for (const k of [-1, 1]) { L(c, [[k*0.52, 0], [-k*0.2, -0.62]], '#2a1404', 0.14); L(c, [[k*0.52, 0], [-k*0.2, -0.62]], '#8a5428', 0.095); O(c, k*0.52, -0.01, 0.1, 0.055, M(c, 'gold', k*0.42, k*0.62), GL, 0.016); } O(c, 0, -0.29, 0.07, 0.07, M(c, 'gold', -0.07, 0.07), GL); }
  function drumBody(c){ const ln = '#3a0810';
    F(c, [[-0.06, -0.57], [0.3, -0.56], [0.78, -0.62, 0.74, -0.04], [0.78, 0.6, 0.3, 0.56], [-0.06, 0.57]], grad(c, 0, -0.6, 0, 0.6, ['#f0606a', '#b81c30', '#5a0814']), ln, 0.026);
    for (const x of [0.26, 0.5]) L(c, [[x, -0.55], [x + 0.19, 0, x, 0.55]], '#e8bc50', 0.045);
    O(c, -0.06, 0, 0.5, 0.57, M(c, 'gold', -0.56, 0.44), '#4a2c08', 0.024); O(c, -0.06, 0, 0.42, 0.485, grad(c, -0.45, -0.45, 0.3, 0.45, ['#fffbec', '#f0e0b8', '#c8ac78']), '#6a4a18', 0.016);
    for (let i = 0; i < 16; i++) { const a = i/16*TAU; O(c, -0.06 + Math.cos(a)*0.462, Math.sin(a)*0.53, 0.026, 0.026, '#fff0a8', '#5a3a08', 0.008); }
    for (let k = 0; k < 3; k++) { const a = k*TAU/3 - 0.4; const pts = []; for (let i = 0; i <= 10; i++) { const t = i/10, an = a + t*2.3, r = 0.29*(1 - t*0.7); pts.push([-0.06 + Math.cos(an)*r, 0.12 + Math.sin(an)*r*0.9]); } L(c, pts, '#c8303c', 0.085*1); }
    for (const x of [-0.24, 0.1]) { F(c, [[x - 0.11, -0.25], [x + 0.11, -0.19], [x + 0.06, -0.09], [x - 0.08, -0.11]], '#ffb820', '#3a0c04', 0.02); O(c, x - 0.005, -0.155, 0.018, 0.042, '#2a0c04'); } }
  function drumStick(c){ L(c, [[0, 0], [0, -0.5]], '#2a1404', 0.09); L(c, [[0, 0], [0, -0.5]], '#c88c48', 0.056); O(c, 0, -0.56, 0.11, 0.12, grad(c, -0.11, -0.67, 0.11, -0.45, ['#ff8a90', '#a81428']), '#3a0810', 0.018); L(c, [[-0.09, -0.48], [0, -0.45, 0.09, -0.48]], '#e8bc50', 0.035); }
  X.hm_drum = (ctx, S, time) => { const beat = Math.pow(Math.abs(Math.sin(time*3)), 8), side = Math.sin(time*3) > 0, br = beat*0.035;
    shade(ctx, S, 0.68);
    put(ctx, sp('drum-stand', S, [-0.66, -0.7, 0.66, 0.08], drumStand), S);
    live(ctx, S, c => { c.fillStyle = '#3a2408'; c.fillRect(0.14, -1.92, 0.045, 0.4); const w = Math.sin(time*4)*0.06; F(c, [[0.18, -1.92], [0.46, -1.95 + w, 0.76, -1.82 - w], [0.58, -1.76], [0.72, -1.65 + w], [0.42, -1.72 - w, 0.18, -1.66]], '#3c5cc8', '#141c58', 0.018); O(c, 0.163, -1.94, 0.04, 0.04, '#ffd860', GL, 0.012); });
    put(ctx, sp('drum-body', S, [-0.64, -0.66, 0.84, 0.66], drumBody), S, 0, -1.0 + br, 0, 1 + beat*0.045, 1 - beat*0.035);
    const stick = sp('drum-stick', S, [-0.14, -0.7, 0.14, 0.06], drumStick);
    for (const k of [-1, 1]) { const hit = (k < 0) === side ? beat : 0; put(ctx, stick, S, k*0.82 - 0.04, -0.86 - (1 - hit)*0.14, -k*(0.55 + hit*0.75)); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const t = (time*0.95 + i*0.5) % 1; ctx.strokeStyle = `rgba(255,150,100,${(1 - t)*0.55})`; ctx.lineWidth = S*0.022; ell(ctx, S, -0.06, -1.0, 0.56 + t*0.55, 0.63 + t*0.55); ctx.stroke(); } ctx.restore();
    motes(ctx, S, time, '255,180,110', 8, 0.9, 1.8);
  };
  def('hm_drum', '255,130,80', 'slam', rings('255,150,100', { n: 4 }), both(rings('255,110,80', { n: 8, imp: 100 }), erupt(SH.shield, { n: 5, size: 66, w: 250 }), burst()));

  // ═══════════ Lv 350 · Training Dummy — has been hit ten thousand times; kept count ═══════════
  function dummyPost(c){ for (const k of [-1, 1]) { L(c, [[k*0.4, 0], [0, -0.26]], '#2a1404', 0.13); L(c, [[k*0.4, 0], [0, -0.26]], '#8a5428', 0.085); } L(c, [[0, -0.1], [0, -0.66]], '#2a1404', 0.17); L(c, [[0, -0.1], [0, -0.66]], '#a86c34', 0.12); L(c, [[-0.03, -0.14], [-0.03, -0.62]], 'rgba(255,220,160,0.4)', 0.025); }
  function straw(c, x, y, dir, n){ for (let i = 0; i < n; i++) L(c, [[x, y + (i - n/2)*0.022], [x + dir*(0.14 + rnd(i + x*9)*0.12), y + (i - n/2)*0.075]], i % 2 ? '#ffe28a' : '#d8a030', 0.022); }
  function dummyBody(c){ const ln = '#5a3808';
    L(c, [[-0.66, -1.3], [0.66, -1.3]], '#2a1404', 0.14); L(c, [[-0.66, -1.3], [0.66, -1.3]], '#a86c34', 0.095);
    straw(c, 0, -0.62, -1, 4); straw(c, 0, -0.62, 1, 4); straw(c, -0.56, -1.3, -1, 4); straw(c, 0.56, -1.3, 1, 4);
    F(c, [[-0.26, -1.44], [0.26, -1.44], [0.42, -1.14, 0.32, -0.78], [0.36, -0.6], [0, -0.55, -0.36, -0.6], [-0.32, -0.78], [-0.42, -1.14, -0.26, -1.44]], grad(c, -0.4, 0, 0.4, 0, ['#a8782c', '#f4cc6c', '#dcae48', '#8a5c18']), ln, 0.022);
    for (let i = 0; i < 18; i++) { const x = -0.29 + rnd(i)*0.58, y = -1.38 + rnd(i + 30)*0.72; L(c, [[x, y], [x + 0.02, y + 0.11]], i % 2 ? 'rgba(255,240,170,0.8)' : 'rgba(120,80,10,0.55)', 0.014); }
    for (const y of [-1.3, -0.8]) { L(c, [[-0.35, y], [0, y + 0.05, 0.35, y]], '#3a2408', 0.06); L(c, [[-0.35, y], [0, y + 0.05, 0.35, y]], '#8a6438', 0.032); }
    L(c, [[-0.13, -1.14], [0.09, -0.92]], '#5a3008', 0.028); L(c, [[0.09, -1.14], [-0.13, -0.92]], '#5a3008', 0.028);
    for (const [x, y, a] of [[0.14, -1.1, -0.5], [0.2, -0.9, 0.12]]) { c.save(); c.translate(x, y); c.rotate(a); L(c, [[0, 0], [0.42, 0]], '#2a1404', 0.04); L(c, [[0, 0], [0.42, 0]], '#c88c48', 0.02); for (const k of [-1, 1]) F(c, [[0.42, 0], [0.54, k*0.09], [0.38, k*0.08], [0.3, 0]], '#e83048', '#5a0810', 0.01); c.restore(); } }
  function dummyHead(c){ const ln = '#5a3808';
    F(c, [[-0.2, -0.02], [-0.28, -0.38, 0, -0.42], [0.28, -0.38, 0.2, -0.02], [0, 0.05, -0.2, -0.02]], grad(c, -0.26, -0.4, 0.2, 0, ['#f4cc6c', '#c89438']), ln, 0.02);
    F(c, [[-0.29, -0.27], [-0.3, -0.6, 0, -0.6], [0.3, -0.6, 0.29, -0.27], [0.1, -0.31], [0, -0.22], [-0.1, -0.31]], M(c, 'steel', -0.3, 0.3), LN, 0.022); L(c, [[0, -0.59], [0, -0.3]], M(c, 'gold', -0.03, 0.03), 0.045); L(c, [[0.1, -0.52], [0.18, -0.44], [0.13, -0.38]], '#2a2c48', 0.016);
    F(c, [[-0.02, -0.6], [-0.05, -0.82, 0.18, -0.82], [0.36, -0.74, 0.28, -0.56], [0.18, -0.68, 0.06, -0.62]], '#e83048', '#5a0810', 0.014);
    O(c, -0.13, -0.17, 0.062, 0.062, '#1a0c04'); L(c, [[0.04, -0.2], [0.13, -0.12]], '#3a1c04', 0.026); L(c, [[0.13, -0.2], [0.04, -0.12]], '#3a1c04', 0.026); for (let i = 0; i < 4; i++) L(c, [[-0.16 + i*0.08, -0.07], [-0.13 + i*0.08, -0.015]], '#3a1c04', 0.014); L(c, [[-0.17, -0.045], [0.13, -0.04]], '#3a1c04', 0.016); }
  function dummySword(c){ F(c, [[-0.05, -0.08], [-0.05, -0.66], [0, -0.8], [0.05, -0.66], [0.05, -0.08]], grad(c, -0.05, 0, 0.05, 0, ['#8a5428', '#e8b870', '#a86c34']), '#2a1404', 0.016); F(c, [[-0.15, -0.11], [0.15, -0.11], [0.15, -0.045], [-0.15, -0.045]], '#8a5428', '#2a1404', 0.014); L(c, [[0, -0.045], [0, 0.14]], '#2a1404', 0.08); L(c, [[0, -0.045], [0, 0.14]], '#6a4428', 0.048); }
  function dummyShield(c){ O(c, 0, 0, 0.3, 0.32, M(c, 'steel', -0.3, 0.3), LN, 0.022); O(c, 0, 0, 0.23, 0.245, '#e83048', '#5a0810', 0.014); O(c, 0, 0, 0.15, 0.16, '#fff4dc'); O(c, 0, 0, 0.075, 0.08, '#e83048'); L(c, [[-0.2, -0.13], [-0.06, -0.02]], '#3a0810', 0.02); L(c, [[0.02, 0.1], [0.14, 0.2]], '#3a0810', 0.018); for (let i = 0; i < 6; i++) { const a = i*TAU/6; O(c, Math.cos(a)*0.265, Math.sin(a)*0.282, 0.02, 0.02, '#ffe79a', GL, 0.006); } }
  X.hm_dummy = (ctx, S, time) => { const wob = bob(time, 2.4, 0.075) + bob(time, 5.3, 0.02), head = bob(time, 2.4, 0.09);
    shade(ctx, S, 0.56);
    put(ctx, sp('dummy-post', S, [-0.5, -0.76, 0.5, 0.08], dummyPost), S);
    ctx.save(); ctx.translate(0, -0.5*S); ctx.rotate(wob); ctx.translate(0, 0.5*S);
    put(ctx, sp('dummy-body', S, [-0.86, -1.52, 0.86, -0.46], dummyBody), S);
    put(ctx, sp('dummy-head', S, [-0.34, -0.86, 0.4, 0.08], dummyHead), S, 0, -1.44, head);
    put(ctx, sp('dummy-shield', S, [-0.33, -0.35, 0.33, 0.35], dummyShield), S, 0.66, -1.24, bob(time, 1.9, 0.08));
    put(ctx, sp('dummy-sword', S, [-0.18, -0.84, 0.18, 0.2], dummySword), S, -0.66, -1.31, -0.62 + bob(time, 3.1, 0.3));
    glow(ctx, S, -0.13, -1.61, 0.16, '255,90,60', 0.75 + 0.25*Math.sin(time*5));
    ctx.restore(); motes(ctx, S, time, '255,220,130', 7, 0.8, 1.9);
  };
  def('hm_dummy', '255,190,100', 'dash', slash('255,225,160', { n: 2, r: 104, w: 22 }), both(rain(SH.arrow, { n: 16, size: 17, cracks: 1 }), slash('255,120,90', { n: 3, r: 110, w: 18 })));

  // ═══════════ Lv 700 · Snapping Tome — an overdue book that collects in person ═══════════
  function tomeCover(c){ const ln = '#1c0c30';      // hinge at (0,0), the cover reaches left
    F(c, [[0.04, -0.13], [-1.02, -0.17], [-1.08, -0.03], [-1.02, 0.07], [0.04, 0.09]], grad(c, -1.0, 0, 0, 0, ['#8a5ae0', '#4c2ca0', '#2c1860']), ln, 0.026);
    for (const x of [-1.04, -0.14]) F(c, [[x, -0.165], [x + 0.13, -0.16], [x + 0.13, 0.075], [x, 0.065]], M(c, 'gold', x, x + 0.13), GL, 0.012);
    F(c, [[-0.58, -0.13], [-0.45, -0.04], [-0.58, 0.05], [-0.71, -0.04]], M(c, 'gold', -0.71, -0.45), GL, 0.012); gem(c, -0.58, -0.04, 0.04, '#e83048', '#5a0810'); }
  function tomePages(c){ F(c, [[-0.02, -0.02], [-0.92, -0.04], [-0.95, 0.09], [-0.02, 0.06]], grad(c, 0, -0.04, 0, 0.09, ['#fffdf0', '#e4d4a4']), '#6a4a18', 0.012); for (const y of [0.018, 0.048]) L(c, [[-0.9, y], [-0.08, y]], 'rgba(140,110,50,0.6)', 0.008);
    for (let i = 0; i < 7; i++) { const x = -0.9 + i*0.11; F(c, [[x, 0.075], [x + 0.045, 0.21 - (i % 2)*0.04], [x + 0.095, 0.075]], '#ffffff', '#5a4a30', 0.01); } }
  X.hm_tome = (ctx, S0, time) => { const S = S0*1.05, chomp = Math.pow(Math.max(0, Math.sin(time*2.4)), 4), open = 0.44 - chomp*0.3, hov = 0.24 + bob(time, 2.0, 0.07);
    shade(ctx, S, 0.55, 0.22); glow(ctx, S, -0.1, -1.0, 1.1, '170,130,255', 0.32);
    ctx.save(); ctx.translate(0.06*S, (-hov - 0.02)*S); ctx.rotate(bob(time, 1.3, 0.045));
    const cov = sp('tome-cover', S, [-1.14, -0.24, 0.1, 0.16], tomeCover), pg = sp('tome-pages', S, [-1.0, -0.08, 0.02, 0.26], tomePages), hx = 0.46, hy = -0.72;
    live(ctx, S, c => F(c, [[hx, hy], [hx - 0.92*Math.cos(open), hy - 0.92*Math.sin(open)], [hx - 0.92*Math.cos(open), hy + 0.92*Math.sin(open)]], '#180a2c'));
    put(ctx, pg, S, hx, hy, open, 1, 1); put(ctx, pg, S, hx, hy, -open, 1, -1);
    live(ctx, S, c => { const w = Math.sin(time*4.5)*0.09; F(c, [[0.22, hy + 0.02], [-0.3, hy - 0.04, -0.62, hy + 0.12 + w], [-0.86, hy + 0.3 + w, -0.98, hy + 0.14 + w], [-0.8, hy + 0.2 + w], [-0.62, hy + 0.24, -0.34, hy + 0.1], [0.0, hy + 0.14, 0.24, hy + 0.08]], '#e8485a', '#5a0c18', 0.022); });
    put(ctx, cov, S, hx, hy - 0.02, open + 0.1, 1, 1); put(ctx, cov, S, hx, hy + 0.02, -open - 0.1, 1, -1);
    live(ctx, S, c => { L(c, [[hx + 0.02, hy - 0.16], [hx + 0.16, hy, hx + 0.02, hy + 0.16]], '#1c0c30', 0.14); L(c, [[hx + 0.02, hy - 0.16], [hx + 0.16, hy, hx + 0.02, hy + 0.16]], '#4c2ca0', 0.095);
      c.save(); c.translate(hx, hy - 0.02); c.rotate(open + 0.1); for (const x of [-0.74, -0.36]) { O(c, x, -0.2, 0.085, 0.095, '#ffd030', '#3a1c04', 0.018); O(c, x - 0.015, -0.2, 0.022, 0.07, '#2a0c04'); L(c, [[x - 0.13, -0.33 + (x < -0.5 ? -0.02 : 0.04)], [x + 0.1, -0.29 - (x < -0.5 ? -0.06 : 0.0)]], '#1c0c30', 0.035); } c.restore(); });
    ctx.restore();
    live(ctx, S, c => { for (let i = 0; i < 5; i++) { const a = time*0.9 + i*TAU/5; c.save(); c.translate(Math.cos(a)*0.95, -0.95 - hov + Math.sin(a)*0.34); c.rotate(Math.sin(a*2 + i)*0.6); F(c, [[-0.07, -0.09], [0.07, -0.08], [0.075, 0.09], [-0.065, 0.085]], 'rgba(255,248,224,0.95)', '#6a4a18', 0.01); for (let k = -1; k <= 1; k++) L(c, [[-0.04, k*0.035], [0.045, k*0.035]], 'rgba(90,60,160,0.8)', 0.012); c.restore(); } });
    motes(ctx, S, time, '210,180,255', 9, 0.8, 1.9);
  };
  def('hm_tome', '180,130,255', 'cast', volley(SH.page, { n: 6, arc: 50, size: 17, spin: 1 }), both(swirl(SH.page, { n: 26, size: 17, turn: 10 }), burst()));

  // ═══════════ Lv 700 · Ink Spirit — everything the academy crossed out ═══════════
  function inkPot(c){ const ln = '#3a2408';
    F(c, [[-0.34, -0.36], [-0.48, -0.3, -0.46, -0.04], [0.46, -0.04], [0.48, -0.3, 0.34, -0.36]], M(c, 'gold', -0.48, 0.48), ln, 0.024); O(c, 0, -0.37, 0.34, 0.09, M(c, 'gold', -0.34, 0.34), ln, 0.02); O(c, 0, -0.375, 0.26, 0.055, '#0c0828');
    L(c, [[-0.45, -0.17], [0, -0.08, 0.45, -0.17]], '#8a5c14', 0.022); gem(c, 0, -0.15, 0.055, '#8a6aff', '#2c1460'); }
  function inkQuill(c){ L(c, [[0.5, 0.1], [-0.5, -0.1]], '#3a2408', 0.055); L(c, [[0.5, 0.1], [-0.5, -0.1]], '#e8bc50', 0.03); F(c, [[-0.48, -0.1], [-0.72, -0.15], [-0.52, -0.04]], M(c, 'steel', -0.72, -0.48), LN, 0.014);
    for (let i = 0; i < 5; i++) feather(c, 0.16 + i*0.08, 0.035 + i*0.016, -0.62 + i*0.13, 0.44 - i*0.03, 0.14, grad(c, 0, 0, 0.44, 0, ['#ffffff', '#aebcf0']), '#3a4478'); }
  X.hm_ink = (ctx, S, time) => { const br = bob(time, 2.1, 0.035);
    shade(ctx, S, 0.55);
    live(ctx, S, c => { const w = time*2.6, shape = () => { c.beginPath(); c.moveTo(-0.22, -0.38); c.bezierCurveTo(-0.34, -0.7, -0.58 + Math.sin(w)*0.05, -0.86, -0.46, -1.16 + br); c.bezierCurveTo(-0.46, -1.74 + br, 0.42, -1.82 + br, 0.42, -1.2 + br); c.bezierCurveTo(0.56 + Math.sin(w + 2)*0.05, -0.92, 0.34, -0.72, 0.22, -0.38); c.closePath(); };
      shape(); c.fillStyle = grad(c, -0.5, -1.7, 0.4, -0.4, ['#8a7ae8', '#3c2c98', '#14103c']); c.fill(); c.strokeStyle = '#0c0828'; c.lineWidth = 0.028; c.stroke();
      for (let i = 0; i < 4; i++) { const x = -0.3 + i*0.19, t = (time*0.6 + i*0.31) % 1; O(c, x, -0.8 + t*0.45, 0.038*(1 - t*0.4), 0.075*(1 - t*0.4), '#1c1458'); }
      L(c, [[-0.33, -1.42 + br], [-0.2, -1.63 + br, 0.04, -1.6 + br]], 'rgba(255,255,255,0.5)', 0.05);
      for (const x of [-0.25, 0.04]) { O(c, x, -1.28 + br, 0.085, 0.11, '#ffffff', '#0c0828', 0.016); O(c, x - 0.028, -1.27 + br, 0.04, 0.058, '#1c1458'); O(c, x - 0.042, -1.3 + br, 0.015, 0.015, '#ffffff'); }
      L(c, [[-0.2, -1.07 + br], [-0.11, -1.12 + br, -0.02, -1.07 + br]], '#d8d0ff', 0.022);
      for (const [x, y, r] of [[-0.66, -0.42, 0.055], [0.58, -0.56, 0.045], [0.66, -1.34, 0.038]]) { const k = y + Math.sin(time*2 + x*9)*0.09; O(c, x, k, r, r*1.15, '#2c1c80', '#0c0828', 0.014); O(c, x - r*0.3, k - r*0.35, r*0.3, r*0.25, 'rgba(255,255,255,0.6)'); } });
    put(ctx, sp('ink-pot', S, [-0.56, -0.52, 0.56, 0.02], inkPot), S);
    put(ctx, sp('ink-quill', S, [-0.78, -0.62, 0.9, 0.22], inkQuill), S, -0.36, -0.74 + br, -0.06 + bob(time, 1.7, 0.09));
    live(ctx, S, c => { O(c, -0.36, -0.74 + br, 0.095, 0.085, '#4c3ca8', '#0c0828', 0.02); });
    motes(ctx, S, time, '170,150,255', 9, 0.8, 1.9);
  };
  def('hm_ink', '130,110,255', 'cast', volley(SH.drop('#4c3cb8', '#d8d0ff'), { n: 6, arc: 34, size: 19, glow: 1 }), both(erupt(SH.drop('#3c2c98', '#d8d0ff'), { n: 9, size: 96, w: 300 }), rain(SH.drop('#4c3cb8', '#d8d0ff'), { n: 14, size: 17 })));

  // ═══════════ Lv 700 ELITE · Owl Magister — headmaster; no one has left its class ═══════════
  function owlBooks(c){ const B = [[-0.62, 0.6, -0.17, '#c8303c', '#6a0c18'], [-0.54, 0.66, -0.32, '#3c5cc8', '#141c58'], [-0.58, 0.54, -0.46, '#3ca068', '#0c4028']];
    for (const [x0, x1, y, a, b] of B) { F(c, [[x0, y], [x1, y], [x1, y + 0.16], [x0, y + 0.16]], grad(c, 0, y, 0, y + 0.16, [a, b]), '#1c0c10', 0.018); F(c, [[x0 + 0.04, y + 0.035], [x0 + 0.17, y + 0.035], [x0 + 0.17, y + 0.125], [x0 + 0.04, y + 0.125]], '#fff4dc', '#6a4a18', 0.008); for (const k of [0.3, 0.38]) L(c, [[x1 - k, y], [x1 - k, y + 0.16]], '#e8bc50', 0.024); } }
  function owlBody(c){ const ln = '#3a2414', fur = grad(c, -0.6, -1.9, 0.6, -0.5, ['#ffffff', '#f4ecdc', '#b89c78']);
    F(c, [[-0.5, -1.56], [-0.7, -1.0, -0.42, -0.62], [-0.2, -0.46], [0.22, -0.46], [0.46, -0.62], [0.72, -1.0, 0.5, -1.56], [0, -1.8, -0.5, -1.56]], fur, ln, 0.026);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4 + (r % 2); i++) { const x = -0.26 + i*0.15 - (r % 2)*0.075, y = -1.14 + r*0.15; L(c, [[x - 0.05, y], [x, y + 0.07, x + 0.05, y]], '#a8845c', 0.022); }
    for (const k of [-1, 1]) { for (let i = 0; i < 5; i++) feather(c, k*(0.46 - i*0.012), -1.3 + i*0.1, PI/2 - k*(0.36 - i*0.07), 0.6 - i*0.03, 0.17, i % 2 ? '#c8a47c' : '#e4ccac', ln); }
    F(c, [[-0.56, -1.58], [0.56, -1.58], [0.72, -1.16, 0.7, -0.7], [0.48, -0.86], [0.4, -1.24, 0.16, -1.34], [0, -1.28], [-0.16, -1.34], [-0.4, -1.24, -0.48, -0.86], [-0.7, -0.7], [-0.72, -1.16, -0.56, -1.58]], grad(c, -0.7, 0, 0.7, 0, ['#14206a', '#4a68d8', '#101a58']), '#e0ac3a', 0.034);
    O(c, 0, -1.34, 0.085, 0.085, M(c, 'gold', -0.09, 0.09), GL); gem(c, 0, -1.34, 0.045, '#5ad0ff', '#0a5078');
    for (const x of [-0.2, 0.2]) { for (const d of [-0.07, 0, 0.07]) L(c, [[x, -0.55], [x + d, -0.44]], '#7a5010', 0.05); for (const d of [-0.07, 0, 0.07]) L(c, [[x, -0.55], [x + d, -0.44]], '#ffc840', 0.028); } }
  function owlHead(c){ const ln = '#3a2414', fur = grad(c, -0.5, -0.5, 0.4, 0.3, ['#ffffff', '#f0e6d4', '#bc9c74']);
    for (const k of [-1, 1]) F(c, [[k*0.2, -0.3], [k*0.62, -0.62], [k*0.56, -0.4], [k*0.66, -0.34], [k*0.46, -0.08]], '#c8a47c', ln, 0.022);
    O(c, 0, 0, 0.47, 0.4, fur, ln, 0.026); for (const x of [-0.2, 0.17]) O(c, x, 0, 0.22, 0.23, '#fffaf0', '#c8a47c', 0.022);
    for (const x of [-0.2, 0.17]) { O(c, x - 0.01, 0.0, 0.125, 0.14, '#ffb020', '#3a1c04', 0.02); O(c, x - 0.02, 0.005, 0.06, 0.075, '#1c0c04'); O(c, x - 0.06, -0.045, 0.028, 0.028, '#ffffff'); }
    for (const [x, k] of [[-0.2, 1], [0.17, -1]]) F(c, [[x - 0.2, -0.17 - k*0.07], [x + 0.2, -0.17 + k*0.07], [x + 0.17, -0.1 + k*0.06], [x - 0.17, -0.1 - k*0.06]], '#a8845c', ln, 0.014);
    F(c, [[-0.085, 0.12], [0.05, 0.12], [-0.02, 0.29]], M(c, 'gold', -0.09, 0.05), GL, 0.016);
    c.beginPath(); c.arc(-0.21, 0.005, 0.17, 0, TAU); c.strokeStyle = '#8a5c14'; c.lineWidth = 0.038; c.stroke(); c.strokeStyle = '#ffd860'; c.lineWidth = 0.02; c.stroke(); L(c, [[-0.34, 0.11], [-0.46, 0.3, -0.3, 0.42]], '#e8bc50', 0.014);
    F(c, [[-0.26, -0.34], [0.26, -0.34], [0.22, -0.47], [-0.22, -0.47]], '#1c2458', '#0c0c28', 0.018); F(c, [[-0.52, -0.52], [0, -0.68], [0.52, -0.52], [0, -0.4]], grad(c, -0.5, -0.6, 0.5, -0.45, ['#4a68d8', '#14206a']), '#0c0c28', 0.022);
    L(c, [[0, -0.54], [0.4, -0.5, 0.42, -0.24]], '#ffd860', 0.022); O(c, 0.42, -0.2, 0.045, 0.075, '#ffd860', GL, 0.012); O(c, 0, -0.54, 0.038, 0.026, '#ffd860', GL, 0.01); }
  function owlStaff(c){ c.fillStyle = M(c, 'gold', -0.035, 0.035); c.fillRect(-0.03, -1.86, 0.06, 1.8); c.strokeStyle = GL; c.lineWidth = 0.012; c.strokeRect(-0.03, -1.86, 0.06, 1.8);
    for (const y of [-1.84, -0.9, -0.1]) { O(c, 0, y, 0.065, 0.05, M(c, 'gold', -0.07, 0.07), GL); } L(c, [[-0.18, -2.12], [-0.22, -1.86, 0, -1.86], [0.22, -1.86, 0.18, -2.12]], '#5a3a08', 0.065); L(c, [[-0.18, -2.12], [-0.22, -1.86, 0, -1.86], [0.22, -1.86, 0.18, -2.12]], '#ffd860', 0.036); }
  X.he_owl = (ctx, S0, time) => { const S = S0*0.95, br = bob(time, 1.6, 0.018), tilt = bob(time, 0.7, 0.09);
    ground(ctx, S, '150,190,255', time, 1.05); glow(ctx, S, 0, -1.5, 1.4, '150,180,255', 0.28);
    put(ctx, sp('owl-books', S, [-0.66, -0.5, 0.7, 0.02], owlBooks), S);
    put(ctx, sp('owl-body', S, [-0.76, -1.82, 0.76, -0.4], owlBody), S, 0, br);
    put(ctx, sp('owl-head', S, [-0.7, -0.72, 0.7, 0.46], owlHead), S, 0, -1.84 + br, tilt);
    put(ctx, sp('owl-staff', S, [-0.3, -2.18, 0.3, -0.02], owlStaff), S, -0.9, br*0.6, bob(time, 1.1, 0.03));
    live(ctx, S, c => { limb(c, [[-0.52, -1.38 + br], [-0.74, -1.14 + br], [-0.9, -1.08 + br]], 0.16, '#3c54b8'); O(c, -0.9, -1.07 + br, 0.09, 0.095, '#e4ccac', '#3a2414', 0.02);
      const ox = -0.9, oy = -2.1 + br; for (const [rx, ry, a, sp_] of [[0.2, 0.075, 0.4, 1.3], [0.2, 0.075, -0.9, -1.8]]) { c.save(); c.translate(ox, oy); c.rotate(a + Math.sin(time*0.6*sp_)*0.3); c.strokeStyle = '#ffd860'; c.lineWidth = 0.022; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke(); const t = time*sp_; O(c, Math.cos(t)*rx, Math.sin(t)*ry, 0.035, 0.035, '#ffffff'); c.restore(); } O(c, ox, oy, 0.075, 0.075, '#8ae0ff', '#14589c', 0.014); });
    glow(ctx, S, -0.9, -2.1 + br, 0.34, '120,210,255', 0.85);
    motes(ctx, S, time, '190,215,255', 12, 1.0, 2.5);
  };
  def('he_owl', '140,190,255', 'cast', volley(SH.star('#ffe79a', '#8a5c14'), { n: 5, arc: 62, size: 18, spin: 2, glow: 1 }), both(beams([[-250, -190], [-90, -280], [90, -280], [250, -190]], SH.page, { size: 24 }), swirl(SH.star('#cfe8ff', '#1c4a90'), { n: 16, size: 14, turn: -9 }), burst()));

  // ═══════════ Lv 1100 · White Gargoyle — carved to keep evil out; it has widened the definition ═══════════
  function gargWing(c){ const ln = '#4a4c70';
    F(c, [[0, 0], [0.18, -0.62, 0.62, -0.92], [1.08, -0.98], [0.94, -0.74], [1.1, -0.44], [0.86, -0.46, 0.82, -0.22], [0.66, -0.3, 0.52, -0.02], [0.4, -0.16, 0.14, 0.14]], grad(c, 0, -0.9, 0.9, 0, ['#f4f6ff', '#c4c8e0', '#8a8eb0']), ln, 0.026);
    for (const [x, y] of [[1.06, -0.97], [1.08, -0.45], [0.82, -0.23], [0.52, -0.04]]) L(c, [[0.04, -0.04], [0.3, -0.5, 0.6, -0.86]], '#7a7ea4', 0.02), L(c, [[0.6, -0.86], [x, y]], '#7a7ea4', 0.024);
    const arm = [[0, 0], [0.18, -0.62, 0.62, -0.92], [1.08, -0.98]]; L(c, arm, ln, 0.11); L(c, arm, '#eef0fc', 0.072); L(c, arm, '#e8bc50', 0.022); F(c, [[0.58, -0.92], [0.62, -1.12], [0.7, -0.92]], M(c, 'gold', 0.58, 0.7), GL, 0.012); }
  function gargPed(c){ F(c, [[-0.66, -0.02], [-0.6, -0.16], [0.6, -0.16], [0.66, -0.02]], marble(c, -0.66, 0.66), LN, 0.022); F(c, [[-0.5, -0.16], [0.5, -0.16], [0.46, -0.38], [-0.46, -0.38]], marble(c, -0.5, 0.5), LN, 0.022); F(c, [[-0.58, -0.38], [0.58, -0.38], [0.6, -0.48], [-0.6, -0.48]], M(c, 'gold', -0.6, 0.6), GL, 0.016);
    for (let i = -2; i <= 2; i++) F(c, [[i*0.18, -0.33], [i*0.18 + 0.05, -0.27], [i*0.18, -0.21], [i*0.18 - 0.05, -0.27]], '#e8bc50', GL, 0.008); }
  function gargBody(c){ const ln = '#3c3e62', st = grad(c, -0.6, -1.4, 0.6, -0.4, ['#ffffff', '#d8dcf0', '#8a8eb0']);
    F(c, [[0.02, -1.08], [0.52, -1.14, 0.62, -0.76], [0.66, -0.5], [0.3, -0.46], [0.02, -0.66]], st, ln, 0.026);
    F(c, [[-0.34, -1.28], [0.02, -1.42, 0.3, -1.1], [0.34, -0.74, 0.04, -0.66], [-0.34, -0.7, -0.44, -1.0], [-0.46, -1.2, -0.34, -1.28]], st, ln, 0.026);
    for (const y of [-1.02, -0.9, -0.79]) L(c, [[-0.36, y], [-0.22, y + 0.045, -0.06, y]], 'rgba(70,74,120,0.55)', 0.018);
    O(c, 0.38, -0.66, 0.24, 0.21, st, ln, 0.024); limb(c, [[0.48, -0.64], [0.32, -0.54], [0.22, -0.46]], 0.12, '#c8cce4');
    for (const x of [-0.36, -0.08]) { limb(c, [[x + 0.04, -1.08], [x - 0.08, -0.8], [x - 0.06, -0.52]], 0.15, '#dce0f4'); O(c, x - 0.08, -0.5, 0.11, 0.07, st, ln, 0.018); for (const d of [-0.07, 0, 0.07]) F(c, [[x - 0.11 + d, -0.49], [x - 0.085 + d, -0.38], [x - 0.05 + d, -0.49]], M(c, 'gold', x - 0.18, x), GL, 0.008); }
    L(c, [[-0.34, -1.26], [-0.1, -1.1, 0.14, -1.28]], '#5a3a08', 0.075); L(c, [[-0.34, -1.26], [-0.1, -1.1, 0.14, -1.28]], '#ffd860', 0.045); gem(c, -0.11, -1.14, 0.055, '#5ad0ff', '#0a5078'); }
  function gargHead(c){ const ln = '#3c3e62', st = grad(c, -0.4, -0.4, 0.3, 0.2, ['#ffffff', '#dce0f4', '#9296b8']);
    for (const [x, tx, ty] of [[0.02, 0.28, -0.56], [0.18, 0.5, -0.42]]) F(c, [[x - 0.08, -0.18], [x + 0.04, -0.44, tx, ty], [x + 0.14, -0.3, x + 0.1, -0.14]], M(c, 'gold', x - 0.1, tx), GL, 0.018);
    F(c, [[0.14, -0.14], [0.46, -0.24], [0.3, -0.02], [0.4, 0.06], [0.18, 0.1]], '#c4c8e0', ln, 0.02);
    F(c, [[-0.2, -0.22], [0.08, -0.34, 0.24, -0.1], [0.28, 0.14, 0.06, 0.2], [-0.16, 0.2], [-0.44, 0.14], [-0.46, -0.04], [-0.3, -0.08]], st, ln, 0.026);
    F(c, [[-0.43, 0.08], [-0.08, 0.1], [-0.16, 0.19], [-0.4, 0.15]], '#1c1838'); for (const x of [-0.39, -0.29, -0.19]) F(c, [[x, 0.085], [x + 0.03, 0.155], [x + 0.06, 0.09]], '#ffffff'); O(c, -0.44, -0.015, 0.028, 0.022, '#4a4c70');
    F(c, [[-0.27, -0.12], [-0.04, -0.08], [-0.1, -0.01], [-0.23, -0.04]], '#8ae8ff', '#14307a', 0.018); L(c, [[-0.34, -0.19], [-0.04, -0.12]], ln, 0.042); }
  X.hm_gargoyle = (ctx, S0, time) => { const S = S0*1.02, br = bob(time, 1.5, 0.02), flap = bob(time, 1.9, 0.1);
    shade(ctx, S, 0.74);
    const w = sp('garg-wing', S, [-0.06, -1.18, 1.18, 0.2], gargWing);
    put(ctx, w, S, 0.12, -1.16 + br, -0.12 + flap, 0.95); put(ctx, w, S, -0.2, -1.2 + br, -0.34 - flap, -0.8, 0.8);
    put(ctx, sp('garg-ped', S, [-0.7, -0.52, 0.7, 0.02], gargPed), S);
    live(ctx, S, c => { const t = bob(time, 2.2, 0.09), v = [[0.5, -0.6], [1.0, -0.52, 0.96, -0.86 + t], [0.9, -1.04 + t, 1.06, -1.12 + t]]; L(c, v, '#3c3e62', 0.12); L(c, v, '#d8dcf0', 0.076); F(c, [[1.02, -1.08 + t], [1.2, -1.26 + t], [1.14, -1.02 + t]], '#e8bc50', GL, 0.012); });
    put(ctx, sp('garg-body', S, [-0.62, -1.46, 0.72, -0.34], gargBody), S, 0, br);
    put(ctx, sp('garg-head', S, [-0.52, -0.6, 0.56, 0.24], gargHead), S, -0.36, -1.42 + br, bob(time, 0.9, 0.06));
    glow(ctx, S, -0.52, -1.49 + br, 0.2, '130,220,255', 0.9);
    motes(ctx, S, time, '210,225,255', 8, 0.85, 1.9);
  };
  def('hm_gargoyle', '170,200,255', 'dash', slash('220,235,255', { n: 3, r: 90, w: 15 }), both(erupt(SH.shard('#dce0f4', '#3c3e62'), { n: 9, size: 98, w: 290 }), slash('150,220,255', { n: 4, r: 116, w: 18 })));

  // ═══════════ Lv 1100 ELITE · Sun Chariot — still making its daily round; you are in the lane ═══════════
  function chSun(c){ for (let i = 0; i < 20; i++) { const a = i/20*TAU, r = i % 2 ? 0.46 : 0.6; F(c, [[Math.cos(a - 0.1)*0.3, Math.sin(a - 0.1)*0.3], [Math.cos(a)*r, Math.sin(a)*r], [Math.cos(a + 0.1)*0.3, Math.sin(a + 0.1)*0.3]], i % 2 ? '#ffd860' : '#ff9a30'); } O(c, 0, 0, 0.33, 0.33, grad(c, -0.3, -0.3, 0.3, 0.3, ['#fffbe0', '#ffd040', '#f08018']), '#a85008', 0.024); }
  function chHorse(c){ const ln = '#4a3a5a', coat = grad(c, -1.1, -1.8, 0.1, -0.7, ['#ffffff', '#f4f0fa', '#b8acd0']);
    F(c, [[-0.62, -1.08], [-0.82, -1.34, -0.9, -1.6], [-1.02, -1.6], [-1.24, -1.42], [-1.32, -1.48], [-1.3, -1.62], [-1.12, -1.84], [-1.04, -1.98], [-0.96, -1.84], [-0.82, -1.78], [-0.58, -1.52, -0.36, -1.12]], coat, ln, 0.024);
    O(c, -0.36, -0.95, 0.42, 0.28, coat, ln, 0.024);
    F(c, [[-1.16, -1.62], [-1.24, -1.42], [-1.32, -1.48], [-1.3, -1.62]], '#b0a2c8', ln, 0.016); O(c, -1.265, -1.54, 0.028, 0.02, '#3a2a4a'); L(c, [[-1.29, -1.48], [-1.2, -1.49]], ln, 0.018);
    O(c, -1.08, -1.7, 0.072, 0.082, '#14102a'); O(c, -1.085, -1.69, 0.045, 0.052, '#ffa820'); O(c, -1.09, -1.695, 0.018, 0.04, '#2a0c04'); O(c, -1.115, -1.73, 0.022, 0.022, '#ffffff'); L(c, [[-1.19, -1.79], [-1.08, -1.82, -0.99, -1.74]], ln, 0.034); F(c, [[-1.0, -1.83], [-0.93, -2.04], [-0.88, -1.8]], '#e4def0', ln, 0.018);
    L(c, [[-1.14, -1.82], [-1.0, -1.62, -1.2, -1.46]], '#ffd860', 0.032); L(c, [[-1.04, -1.64], [-0.88, -1.4]], '#ffd860', 0.028); O(c, -1.01, -1.64, 0.035, 0.035, '#e83048', '#5a0810', 0.01);
    L(c, [[-0.7, -1.14], [-0.5, -0.82, -0.16, -0.74]], '#5a3a08', 0.09); L(c, [[-0.7, -1.14], [-0.5, -0.82, -0.16, -0.74]], '#ffd860', 0.058); gem(c, -0.52, -0.89, 0.055, '#e83048', '#5a0810'); }
  function chCar(c){ const ln = '#5a3a08';
    F(c, [[0.02, -1.34], [0.2, -1.36, 0.24, -1.12], [0.62, -1.04, 1.04, -1.2], [1.14, -0.8, 0.86, -0.54], [0.42, -0.4], [0.08, -0.56, 0.02, -1.34]], M(c, 'gold', 0.02, 1.14), ln, 0.028);
    F(c, [[0.18, -1.02], [0.6, -0.92, 0.96, -1.04], [0.96, -0.82, 0.78, -0.66], [0.46, -0.56], [0.22, -0.68, 0.18, -1.02]], grad(c, 0.18, -1.0, 0.96, -0.6, ['#f05060', '#8a0c20']), ln, 0.018);
    L(c, [[0.02, -1.34], [0.2, -1.36, 0.24, -1.12], [0.62, -1.04, 1.04, -1.2]], '#fff4b8', 0.026); }
  function chWheel(c){ c.beginPath(); c.arc(0, 0, 0.36, 0, TAU); c.strokeStyle = '#4a2c08'; c.lineWidth = 0.14; c.stroke(); c.strokeStyle = M(c, 'gold', -0.43, 0.43); c.lineWidth = 0.098; c.stroke();
    for (let i = 0; i < 8; i++) { const a = i/8*TAU; L(c, [[0, 0], [Math.cos(a)*0.33, Math.sin(a)*0.33]], '#4a2c08', 0.072); L(c, [[0, 0], [Math.cos(a)*0.33, Math.sin(a)*0.33]], '#ffd860', 0.042); O(c, Math.cos(a)*0.45, Math.sin(a)*0.45, 0.028, 0.028, '#ffe79a', '#5a3a08', 0.008); } O(c, 0, 0, 0.11, 0.11, M(c, 'gold', -0.11, 0.11), '#4a2c08'); gem(c, 0, 0, 0.05, '#5ad0ff', '#0a5078'); }
  function flameAt(c, x, y, a, len, w){ c.save(); c.translate(x, y); c.rotate(a); for (const [k, col] of [[1, 'rgba(255,100,24,0.92)'], [0.66, 'rgba(255,190,50,0.96)'], [0.36, 'rgba(255,248,200,1)']]) F(c, [[0, -w*k], [len*k*0.45, -w*k*1.1, len*k, 0], [len*k*0.4, w*k*0.2, 0, w*k]], col); c.restore(); }
  X.he_chariot = (ctx, S0, time) => { const S = S0*0.94, run = time*7, hop = Math.abs(Math.sin(time*7))*0.035;
    ground(ctx, S, '255,190,70', time, 1.15); glow(ctx, S, 0.55, -1.75, 1.0, '255,180,60', 0.55);
    put(ctx, sp('ch-sun', S, [-0.62, -0.62, 0.62, 0.62], chSun), S, 0.62, -1.76, time*0.4);
    ctx.save(); ctx.translate(0, -hop*S);
    const legs = (front) => live(ctx, S, c => { for (const [x, ph, back] of [[-0.6, 0, false], [-0.12, 2.1, false], [-0.52, 3.1, true], [-0.04, 5.2, true]]) { if (back === front) continue; const s = Math.sin(run + ph), kx = x + s*0.14, ky = -0.5 - Math.max(0, Math.cos(run + ph))*0.14, fx = x + s*0.3 - 0.04, fy = -0.04 - Math.max(0, Math.cos(run + ph))*0.3; limb(c, [[x, -0.86], [kx, ky], [fx, fy]], 0.105, back ? '#c4bcd8' : '#f4f0fa'); O(c, fx - 0.02, fy + 0.005, 0.085, 0.055, '#e8ac34', GL, 0.016); } });
    live(ctx, S, c => { for (let i = 0; i < 5; i++) flameAt(c, -0.06, -1.06 + i*0.03, -0.5 + i*0.24 + Math.sin(time*9 + i)*0.12, 0.42 - i*0.025, 0.07); });
    legs(false);
    live(ctx, S, c => { for (let i = 0; i < 6; i++) { const t = i/5; flameAt(c, -0.98 + t*0.46, -1.86 + t*0.62, -0.62 + t*0.5 + Math.sin(time*10 + i*2)*0.15, 0.62 - t*0.12, 0.1); } });   /* the mane sits behind the head, so the face stays readable */
    put(ctx, sp('ch-horse', S, [-1.36, -2.02, 0.1, -0.64], chHorse), S);
    legs(true);
    live(ctx, S, c => { L(c, [[-1.16, -1.5], [-0.5, -1.0, 0.3, -1.22]], '#8a1420', 0.028); });
    ctx.restore();
    put(ctx, sp('ch-car', S, [-0.04, -1.42, 1.2, -0.34], chCar), S, 0, -hop*0.6);
    put(ctx, sp('ch-wheel', S, [-0.5, -0.5, 0.5, 0.5], chWheel), S, 0.6, -0.48, -time*4);
    glow(ctx, S, -0.55, -1.7, 0.55, '255,120,30', 0.3); glow(ctx, S, 0.62, -1.76, 0.4, '255,250,200', 0.7);
    motes(ctx, S, time, '255,180,80', 14, 1.15, 2.4);
  };
  def('he_chariot', '255,170,50', 'dash', wave('255,140,40', '255,240,180'), both(rain(SH.flame, { n: 16, size: 22, cracks: 1 }), erupt(SH.flame, { n: 7, size: 96, w: 270 }), wave('255,110,30', '255,230,150')));
})();
