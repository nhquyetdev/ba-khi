// v2.28.0 — Holy City foes, part 3: second tier (1800), temple (2400), palace (3000), hidden isle (6000).
'use strict';
(() => {
  const Q = R.foeKit, { TAU, PI, clamp, lerp, seg, eOut, rnd, lit, glowDot, path, cracks, fade, poly } = Q;
  const { SH, volley, rain, erupt, rings, swirl, slash, wave, beams, burst, both, def, at, dot } = R.foeMake;
  const X = R.extra, K = R.bossKit, { part, put, pair, glow, ground, motes, wing, F, O, L, grad, M, limb, feather, ell } = K, { live, shade, eye } = R.foeDraw;
  const bob = (time, k, a) => Math.sin(time*k)*a;
  const sp = (key, S, box, fn, opt) => part('c4-' + key, S, box, fn, opt || { lw: 0.012 });
  const LN = '#2a2040', GL = '#3a2408';
  const gem = (c, x, y, r, col, dk) => { O(c, x, y, r, r*1.2, col, dk, 0.012); O(c, x - r*0.3, y - r*0.45, r*0.3, r*0.3, 'rgba(255,255,255,0.9)'); };
  const marble = (c, x0, x1) => grad(c, x0, 0, x1, 0, ['#9a9cb8', '#eef0fa', '#ffffff', '#d4d6ea', '#8486a4']);

  SH.note = (fill, line) => (ctx, x, y, r, an, a) => at(ctx, x, y, 0, a, () => { ctx.strokeStyle = line; ctx.lineWidth = r*0.4; ctx.beginPath(); ctx.moveTo(r*0.42, r*0.3); ctx.lineTo(r*0.42, -r*1.3); ctx.quadraticCurveTo(r*1.3, -r*0.9, r*0.95, -r*0.2); ctx.stroke(); ctx.strokeStyle = fill; ctx.lineWidth = r*0.2; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, r*0.42, r*0.62, r*0.45, -0.4, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = r*0.13; ctx.stroke(); });
  SH.bead = (ctx, x, y, r, an, a) => at(ctx, x, y, 0, a, () => { dot(ctx, 0, 0, r, r, '#4cbc84', '#0c3a2c', r*0.14); dot(ctx, -r*0.32, -r*0.34, r*0.32, r*0.24, 'rgba(255,255,255,0.85)'); dot(ctx, 0, 0, r*0.28, r*0.28, '#ffd860'); });
  SH.crown = (ctx, x, y, r, an, a) => at(ctx, x, y, an*0.2, a, () => poly(ctx, [[-r, r*0.5], [-r*1.15, -r*0.7], [-r*0.5, -r*0.1], [0, -r], [r*0.5, -r*0.1], [r*1.15, -r*0.7], [r, r*0.5]], '#ffd860', '#5a3a08', r*0.14));

  // ═══════════ Lv 1800 · Stained-Glass Angel — stepped out of the great window ═══════════
  const GLASS = [['#ff8a9a', '#c81c48'], ['#ffd860', '#d0800c'], ['#8ee8a0', '#178c58'], ['#78d0ff', '#145cb8'], ['#c4a0ff', '#5828b8']];
  const pane = (c, pts, i, y0, y1) => { F(c, pts, grad(c, -0.3, y0, 0.3, y1, GLASS[i % 5]), '#1c1430', 0.042); const n = pts.length, x = pts.reduce((a, p) => a + p[0], 0)/n, y = pts.reduce((a, p) => a + p[1], 0)/n; L(c, [[pts[0][0]*0.72 + x*0.28, pts[0][1]*0.72 + y*0.28], [pts[1][0]*0.72 + x*0.28, pts[1][1]*0.72 + y*0.28]], 'rgba(255,255,255,0.6)', 0.022); };
  function glassWing(c){ const tips = [[0.62, -0.78], [0.98, -0.54], [1.14, -0.14], [1.02, 0.26], [0.72, 0.52], [0.4, 0.62]];
    for (let i = 0; i < 5; i++) pane(c, [[0.04*i*0.3, -0.04 + i*0.03], tips[i], tips[i + 1]], i + 1, -0.8, 0.6);
    for (let i = 0; i < 6; i++) O(c, tips[i][0], tips[i][1], 0.035, 0.035, M(c, 'gold', tips[i][0] - 0.04, tips[i][0] + 0.04), GL); }
  function glassBody(c){
    pane(c, [[-0.2, -1.44], [0, -1.56], [0.02, -1.0], [-0.3, -0.96]], 3, -1.5, -0.9); pane(c, [[0, -1.56], [0.2, -1.44], [0.3, -0.96], [0.02, -1.0]], 4, -1.5, -0.9);
    pane(c, [[-0.3, -0.96], [0.02, -1.0], [-0.14, -0.06], [-0.56, -0.12]], 0, -1.0, 0); pane(c, [[0.02, -1.0], [0.3, -0.96], [0.56, -0.12], [0.14, -0.06]], 2, -1.0, 0); pane(c, [[0.02, -1.0], [0.14, -0.06], [-0.14, -0.06]], 1, -1.0, 0);
    for (const y of [-0.62, -0.34]) L(c, [[-0.46 + (y + 0.34)*0.5, y], [0, y + 0.06], [0.46 - (y + 0.34)*0.5, y]], '#1c1430', 0.034);
    F(c, [[-0.32, -1.0], [0.32, -1.0], [0.32, -0.92], [-0.32, -0.92]], M(c, 'gold', -0.32, 0.32), GL, 0.014);
    for (let i = 0; i < 8; i++) { const a = i*TAU/8; F(c, [[0, -1.22], [Math.cos(a - 0.3)*0.1, -1.22 + Math.sin(a - 0.3)*0.1], [Math.cos(a)*0.15, -1.22 + Math.sin(a)*0.15], [Math.cos(a + 0.3)*0.1, -1.22 + Math.sin(a + 0.3)*0.1]], '#fff0b0', '#1c1430', 0.016); } O(c, 0, -1.22, 0.05, 0.05, '#ff5a70', '#1c1430', 0.018); }
  function glassHead(c){ for (let i = 0; i < 10; i++) { const a = i/10*TAU - PI/2, b = a + TAU/10; F(c, [[Math.cos(a)*0.2, Math.sin(a)*0.2], [Math.cos(a)*0.42, Math.sin(a)*0.42], [Math.cos(b)*0.42, Math.sin(b)*0.42], [Math.cos(b)*0.2, Math.sin(b)*0.2]], GLASS[i % 5][i % 2], '#1c1430', 0.034); }
    c.beginPath(); c.arc(0, 0, 0.44, 0, TAU); c.strokeStyle = '#ffd860'; c.lineWidth = 0.04; c.stroke();
    O(c, 0, 0.01, 0.19, 0.22, '#fff4e0', '#1c1430', 0.036); L(c, [[0, -0.21], [0, -0.07]], '#1c1430', 0.022); L(c, [[-0.19, -0.04], [0, -0.09, 0.19, -0.04]], '#1c1430', 0.022);
    for (const x of [-0.11, 0.05]) L(c, [[x - 0.045, 0.03], [x, 0.07, x + 0.045, 0.03]], '#1c1430', 0.024); L(c, [[-0.07, 0.13], [-0.03, 0.14, 0.0, 0.12]], '#a82848', 0.02); }
  X.hm_glass = (ctx, S, time) => { const hov = 0.18 + bob(time, 1.5, 0.055), br = bob(time, 1.5, 0.008);
    shade(ctx, S, 0.45, 0.24); ctx.save(); ctx.translate(0, -hov*S);
    glow(ctx, S, 0, -1.3, 1.25, `${200 + Math.round(bob(time, 0.9, 50))},170,${225 + Math.round(bob(time, 1.3, 28))}`, 0.34);
    pair(ctx, sp('glass-wing', S, [-0.06, -0.86, 1.22, 0.68], glassWing), S, 0.14, -1.28 + br, bob(time, 1.8, 0.09), 0.95);
    put(ctx, sp('glass-body', S, [-0.62, -1.6, 0.62, -0.02], glassBody), S);
    put(ctx, sp('glass-head', S, [-0.48, -0.48, 0.48, 0.48], glassHead), S, 0, -1.82 + br, bob(time, 0.8, 0.04));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sx = ((time*0.55) % 2.4 - 1.2); const g = ctx.createLinearGradient((sx - 0.25)*S, 0, (sx + 0.25)*S, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-0.3*S, -1.5*S); ctx.lineTo(0.3*S, -1.5*S); ctx.lineTo(0.52*S, -0.12*S); ctx.lineTo(-0.52*S, -0.12*S); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore(); motes(ctx, S, time, '230,200,255', 11, 0.95, 2.3);
  };
  def('hm_glass', '220,160,255', 'cast', volley(SH.shard('#78d0ff', '#1c1430'), { n: 7, arc: 34, size: 20, st: 0.018, glow: 1 }), both(erupt(SH.shard('#ffd860', '#1c1430'), { n: 7, size: 100, w: 260 }), swirl(SH.shard('#ff8a9a', '#1c1430'), { n: 18, size: 17, turn: 10 }), burst()));

  // ═══════════ Lv 1800 · Organ Spirit — the cathedral organ, out for a walk ═══════════
  const PIPES = [[-0.6, -1.5], [-0.42, -1.74], [-0.22, -2.0], [0, -2.24], [0.22, -2.0], [0.42, -1.74], [0.6, -1.5]];
  function orgPipes(c){ for (const [x, top] of PIPES) { F(c, [[x - 0.085, -0.82], [x - 0.085, top], [x + 0.085, top], [x + 0.085, -0.82]], M(c, 'gold', x - 0.085, x + 0.085), GL, 0.016); O(c, x, top, 0.085, 0.032, '#4a2c08', '#ffe79a', 0.016); F(c, [[x - 0.05, -1.12], [x + 0.05, -1.12], [x + 0.035, -1.03], [x - 0.035, -1.03]], '#2a1404'); L(c, [[x - 0.085, -1.2], [x + 0.085, -1.2]], '#8a5c14', 0.02); }
    L(c, [[-0.7, -1.4], [-0.42, -1.66, -0.22, -1.62], [0, -1.86, 0.22, -1.62], [0.42, -1.66, 0.7, -1.4]], '#e8bc50', 0.04); }
  function orgBase(c){ const ln = '#2c1408', wood = grad(c, 0, -0.9, 0, -0.2, ['#c87848', '#8a3c20', '#54180c']);
    F(c, [[-0.78, -0.86], [0.78, -0.86], [0.72, -0.2], [-0.72, -0.2]], wood, ln, 0.026); F(c, [[-0.82, -0.94], [0.82, -0.94], [0.8, -0.84], [-0.8, -0.84]], M(c, 'gold', -0.82, 0.82), GL, 0.016);
    F(c, [[-0.66, -0.43], [0.66, -0.43], [0.66, -0.27], [-0.66, -0.27]], '#fffdf4', '#3a2414', 0.016); for (let i = 1; i < 14; i++) L(c, [[-0.66 + i*0.094, -0.43], [-0.66 + i*0.094, -0.27]], '#8a7a68', 0.01); for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) { c.fillStyle = '#1c1020'; c.fillRect(-0.595 + i*0.094, -0.43, 0.05, 0.095); }
    for (const x of [-0.22, 0.14]) { F(c, [[x - 0.11, -0.74], [x + 0.13, -0.68], [x + 0.07, -0.56], [x - 0.08, -0.58]], '#ffd040', '#2a0c04', 0.022); O(c, x, -0.64, 0.022, 0.048, '#2a0c04'); }
    for (const k of [-1, 1]) { O(c, k*0.6, -0.65, 0.09, 0.09, M(c, 'gold', k*0.6 - 0.09, k*0.6 + 0.09), GL); O(c, k*0.6, -0.65, 0.04, 0.04, '#54180c'); }
    F(c, [[-0.76, -0.23], [0.76, -0.23], [0.76, -0.16], [-0.76, -0.16]], M(c, 'gold', -0.76, 0.76), GL, 0.012); }
  X.hm_organ = (ctx, S, time) => { const step = Math.sin(time*2.6), br = Math.abs(step)*0.025;
    shade(ctx, S, 0.85);
    live(ctx, S, c => { for (const [x, k] of [[-0.56, 1], [0.56, -1]]) { const up = Math.max(0, step*k)*0.07; limb(c, [[x, -0.22], [x + k*-0.04, -0.12 - up*0.5], [x, -0.04 - up]], 0.11, '#8a3c20'); O(c, x - 0.04, -0.04 - up, 0.14, 0.065, M(c, 'gold', x - 0.18, x + 0.1), GL, 0.016); } });
    ctx.save(); ctx.translate(0, -br*S); ctx.rotate(step*0.022);
    put(ctx, sp('org-pipes', S, [-0.74, -2.3, 0.74, -0.78], orgPipes), S);
    put(ctx, sp('org-base', S, [-0.86, -0.98, 0.86, -0.14], orgBase), S);
    live(ctx, S, c => { for (let i = 0; i < 5; i++) { const t = (time*0.6 + i/5) % 1, p_ = PIPES[(i*3) % 7], x = p_[0] + Math.sin(t*6 + i)*0.14, y = p_[1] - 0.08 - t*0.55; c.save(); c.translate(x, y); c.globalAlpha = Math.sin(t*PI); O(c, 0, 0, 0.065, 0.048, '#fff0b0', '#5a3a08', 0.012, -0.4); L(c, [[0.055, -0.01], [0.055, -0.19]], '#fff0b0', 0.026); L(c, [[0.055, -0.19], [0.15, -0.14, 0.11, -0.07]], '#fff0b0', 0.03); c.restore(); } });
    ctx.restore(); glow(ctx, S, -0.22, -0.64 - br, 0.18, '255,200,60', 0.7); glow(ctx, S, 0.14, -0.64 - br, 0.18, '255,200,60', 0.7); motes(ctx, S, time, '255,224,130', 7, 0.9, 2.2);
  };
  def('hm_organ', '255,210,100', 'slam', rings('255,220,130', { n: 6 }), both(rain(SH.note('#fff0b0', '#5a3a08'), { n: 16, size: 17 }), rings('255,190,90', { n: 8, imp: 105 }), wave('255,200,90', '255,248,210')));

  // ═══════════ Lv 1800 ELITE · Marble Pegasus — the statue above the stairs, no longer above them ═══════════
  function pegBody(c){ const ln = '#3c3e62', st = grad(c, -0.9, -2.0, 0.6, -0.4, ['#ffffff', '#e4e8f8', '#9296bc']);
    for (const [v, col] of [[[[0.28, -0.96], [0.6, -0.56], [0.36, -0.08]], '#c4c8e2'], [[[0.48, -1.04], [0.86, -0.62], [0.72, -0.08]], '#f0f2fc']]) { limb(c, v, 0.15, col); O(c, v[2][0] - 0.03, v[2][1] + 0.015, 0.11, 0.075, M(c, 'gold', v[2][0] - 0.14, v[2][0] + 0.08), GL, 0.018); }
    F(c, [[-0.34, -1.6], [0.04, -1.56, 0.36, -1.28], [0.74, -1.16, 0.66, -0.86], [0.48, -0.72, 0.22, -0.8], [-0.1, -0.84, -0.34, -1.12], [-0.48, -1.36, -0.34, -1.6]], st, ln, 0.026);
    F(c, [[-0.42, -1.44], [-0.56, -1.74, -0.62, -1.94], [-0.74, -1.94], [-0.94, -1.74], [-1.03, -1.8], [-1.02, -1.95], [-0.86, -2.14], [-0.74, -2.3], [-0.66, -2.16], [-0.52, -2.12], [-0.24, -1.9, -0.1, -1.5], [-0.26, -1.36, -0.42, -1.44]], st, ln, 0.026);
    F(c, [[-0.74, -2.24], [-0.66, -2.44], [-0.6, -2.19]], '#e4e8f8', ln, 0.018); F(c, [[-0.86, -1.98], [-0.93, -1.8], [-1.02, -1.86], [-1.0, -1.98]], '#b4b8da', ln, 0.012); O(c, -0.975, -1.87, 0.022, 0.018, '#3c3e62');
    O(c, -0.77, -2.04, 0.062, 0.072, '#14102a'); O(c, -0.775, -2.035, 0.04, 0.048, '#48c8f0'); O(c, -0.795, -2.065, 0.02, 0.02, '#ffffff'); L(c, [[-0.87, -2.13], [-0.77, -2.16, -0.68, -2.09]], ln, 0.03);
    L(c, [[-0.73, -2.2], [-0.62, -2.0], [-0.84, -1.84]], '#ffd860', 0.03); L(c, [[-0.98, -2.02], [-0.86, -1.82]], '#ffd860', 0.034); gem(c, -0.72, -2.2, 0.035, '#48c8f0', '#0a5078');
    L(c, [[-0.46, -1.6], [-0.3, -1.32, 0.0, -1.3]], '#5a3a08', 0.09); L(c, [[-0.46, -1.6], [-0.3, -1.32, 0.0, -1.3]], '#ffd860', 0.056); gem(c, -0.3, -1.4, 0.055, '#5ad0ff', '#0a5078'); }
  function pegMane(c){ for (let i = 0; i < 7; i++) { const t = i/6, x = -0.62 + t*0.54, y = -2.18 + t*0.66; feather(c, x, y, -0.5 + t*0.75, 0.5 - Math.abs(t - 0.4)*0.14, 0.17, grad(c, 0, 0, 0.5, 0, ['#fff2a0', '#f0b838', '#b87418']), '#6a4408'); } }
  function pegTail(c){ for (let i = 0; i < 6; i++) feather(c, i*0.012, i*0.02, -0.34 + i*0.27, 0.72 - Math.abs(i - 2)*0.06, 0.18, grad(c, 0, 0, 0.7, 0, ['#fff2a0', '#f0b838', '#b87418']), '#6a4408'); }
  X.he_pegasus = (ctx, S0, time) => { const S = S0*0.94, rear = bob(time, 1.8, 0.045), flap = bob(time, 2.6, 0.13);
    ground(ctx, S, '190,215,255', time, 1.1); glow(ctx, S, 0, -1.6, 1.5, '190,215,255', 0.3);
    const w = wing(S, 'white'); put(ctx, w, S, 0.14, -1.46, -0.5 - flap, 0.72);
    put(ctx, sp('peg-tail', S, [-0.06, -0.4, 0.82, 0.86], pegTail), S, 0.62, -1.1, bob(time, 2.2, 0.14));
    ctx.save(); ctx.translate(0.5*S, -0.9*S); ctx.rotate(rear*0.6); ctx.translate(-0.5*S, 0.9*S);
    put(ctx, sp('peg-mane', S, [-0.72, -2.66, 0.5, -1.1], pegMane), S, bob(time, 3, 0.012), 0);
    put(ctx, sp('peg-body', S, [-1.12, -2.5, 1.0, 0.04], pegBody), S);
    live(ctx, S, c => { for (const [hx, hy, ph, col] of [[-0.2, -1.08, 2.4, '#c4c8e2'], [-0.36, -1.18, 0, '#f4f6ff']]) { const s = Math.sin(time*3.2 + ph)*0.12, kx = hx - 0.42, ky = hy + 0.02 - s, fx = kx + 0.06 + s*0.5, fy = ky + 0.36; limb(c, [[hx, hy], [kx, ky], [fx, fy]], 0.14, col); O(c, fx, fy + 0.03, 0.095, 0.075, M(c, 'gold', fx - 0.1, fx + 0.1), GL, 0.018); } });
    ctx.restore();
    put(ctx, w, S, 0.02, -1.38, -0.22 - flap, 0.82);
    motes(ctx, S, time, '220,235,255', 13, 1.15, 2.6);
  };
  def('he_pegasus', '190,220,255', 'dash', wave('200,225,255', '255,255,255'), both(rain(SH.plume('#ffffff', '#3a4478'), { n: 20, size: 21 }), erupt(SH.shard('#ffe79a', '#8a5008'), { n: 5, size: 92, w: 230 }), burst()));

  // ═══════════ Lv 2400 · Prayer Beads — counted so many prayers it started answering ═══════════
  function beadOne(c){ O(c, 0, 0, 0.15, 0.15, grad(c, -0.15, -0.15, 0.1, 0.15, ['#d4fce0', '#4cbc84', '#14684a']), '#0c3a2c', 0.022); O(c, -0.05, -0.055, 0.042, 0.032, 'rgba(255,255,255,0.85)'); c.beginPath(); c.arc(0, 0, 0.09, 0.3, 2.4); c.strokeStyle = '#ffd860'; c.lineWidth = 0.018; c.stroke(); }
  function beadBig(c){ O(c, 0, 0, 0.2, 0.2, M(c, 'gold', -0.2, 0.2), '#4a2c08', 0.024); gem(c, 0, 0, 0.085, '#e83048', '#5a0810'); }
  function beadCore(c){ const lot = (a, len, w, c0, c1) => { c.save(); c.translate(0, 0.14); c.rotate(a); F(c, [[0, 0], [len*0.4, -w, len, 0], [len*0.4, w, 0, 0]], grad(c, 0, 0, len, 0, [c0, c1]), '#6a3c08', 0.014); c.restore(); };
    for (const a of [PI + 0.15, -0.15, PI + 0.65, -0.65]) lot(a, 0.5, 0.15, '#c8861c', '#ffe79a'); for (const a of [-PI/2 - 0.55, -PI/2 + 0.55]) lot(a, 0.52, 0.15, '#e8a030', '#fff4c0');
    O(c, 0, -0.08, 0.25, 0.27, grad(c, -0.25, -0.35, 0.2, 0.2, ['#fffdf0', '#ffe8a8', '#d8a848']), '#6a3c08', 0.022);
    for (const x of [-0.14, 0.06]) L(c, [[x - 0.06, -0.09], [x, -0.04, x + 0.06, -0.09]], '#6a3c08', 0.028); L(c, [[-0.09, 0.05], [-0.04, 0.085, 0.01, 0.05]], '#a8542c', 0.022); gem(c, -0.04, -0.23, 0.032, '#e83048', '#5a0810'); lot(PI/2 + 0.55, 0.32, 0.12, '#e8a030', '#fff4c0'); lot(PI/2 - 0.55, 0.32, 0.12, '#e8a030', '#fff4c0'); lot(PI/2, 0.28, 0.13, '#f0b840', '#fff8d8'); }
  function beadTassel(c){ L(c, [[0, 0], [0, 0.14]], '#5a0810', 0.04); O(c, 0, 0.17, 0.085, 0.07, M(c, 'gold', -0.085, 0.085), GL, 0.014); F(c, [[-0.08, 0.2], [0.08, 0.2], [0.14, 0.56], [0.06, 0.5], [0, 0.58], [-0.06, 0.5], [-0.14, 0.56]], grad(c, -0.14, 0, 0.14, 0, ['#f05060', '#a01428', '#e83048']), '#4a0810', 0.016); for (let i = -2; i <= 2; i++) L(c, [[i*0.025, 0.23], [i*0.045, 0.5]], 'rgba(255,200,200,0.45)', 0.01); }
  X.hm_beads = (ctx, S, time) => { const cy = -1.12 + bob(time, 1.7, 0.05), spin = time*0.55, N = 16;
    shade(ctx, S, 0.55, 0.22); glow(ctx, S, 0, cy, 1.15, '150,255,200', 0.28);
    const one = sp('bead', S, [-0.17, -0.17, 0.17, 0.17], beadOne), big = sp('bead-big', S, [-0.22, -0.22, 0.22, 0.22], beadBig);
    const ring = front => { for (let i = 0; i < N; i++) { const a = i/N*TAU + spin, s = Math.sin(a); if ((s > 0) !== front) continue; put(ctx, i ? one : big, S, Math.cos(a)*0.76, cy + s*0.5 + Math.cos(a)*0.16, 0, 0.82 + (s + 1)*0.12); } };
    ring(false);
    put(ctx, sp('bead-core', S, [-0.56, -0.5, 0.56, 0.5], beadCore), S, 0, cy, bob(time, 1.1, 0.05));
    ring(true);
    const a = spin, tx = Math.cos(a)*0.76, ty = cy + Math.sin(a)*0.5 + Math.cos(a)*0.16; put(ctx, sp('bead-tassel', S, [-0.16, -0.04, 0.16, 0.62], beadTassel), S, tx, ty + 0.12, bob(time, 2.6, 0.22));
    glow(ctx, S, -0.04, cy - 0.23, 0.2, '255,230,140', 0.7); motes(ctx, S, time, '190,255,215', 10, 0.95, 2.1);
  };
  def('hm_beads', '130,240,180', 'cast', volley(SH.bead, { n: 9, arc: 22, size: 15, st: 0.016, glow: 1 }), both(swirl(SH.bead, { n: 22, size: 17, turn: 9 }), rings('160,255,200', { n: 6 }), burst('255,225,120')));

  // ═══════════ Lv 2400 ELITE · Temple Dragon — coiled round the temple bell for a thousand years ═══════════
  const DR = [[0.62, -0.14], [1.2, -0.5], [0.86, -1.0], [0.3, -0.86], [-0.34, -0.66], [-0.62, -1.14], [-0.2, -1.42], [0.34, -1.68], [0.3, -2.14], [-0.34, -2.12]];
  const drAt = u => { const n = (DR.length - 1)/3, k = Math.min(n - 1, Math.floor(u*n)), t = u*n - k, a = 1 - t, [p0, p1, p2, p3] = [DR[k*3], DR[k*3 + 1], DR[k*3 + 2], DR[k*3 + 3]]; return [a*a*a*p0[0] + 3*a*a*t*p1[0] + 3*a*t*t*p2[0] + t*t*t*p3[0], a*a*a*p0[1] + 3*a*a*t*p1[1] + 3*a*t*t*p2[1] + t*t*t*p3[1]]; };
  function drHead(c){ const ln = '#4a3a6a', st = grad(c, -0.6, -0.4, 0.3, 0.2, ['#ffffff', '#f4f0fa', '#bcb0d8']);
    for (const [x, tx, ty] of [[0.06, 0.56, -0.62], [0.2, 0.68, -0.36]]) { const v = [[x, -0.18], [x + 0.14, -0.48, tx, ty]]; L(c, v, '#5a3a08', 0.11); L(c, v, '#ffd860', 0.068); L(c, [[x + 0.16, -0.4], [x + 0.12, -0.6]], '#5a3a08', 0.08); L(c, [[x + 0.16, -0.4], [x + 0.12, -0.6]], '#ffd860', 0.044); }
    for (let i = 0; i < 5; i++) feather(c, 0.1, -0.12 + i*0.07, -0.55 + i*0.32, 0.46 - i*0.02, 0.14, grad(c, 0, 0, 0.45, 0, ['#fff2a0', '#e8ac34', '#a86c14']), '#6a4408');
    F(c, [[-0.5, 0.14], [-0.14, 0.16, 0.14, 0.12], [0.06, 0.3, -0.18, 0.32], [-0.46, 0.3]], '#e4def0', ln, 0.022); F(c, [[-0.46, 0.15], [-0.06, 0.15], [-0.18, 0.24], [-0.4, 0.23]], '#8a1428'); for (const x of [-0.42, -0.3]) F(c, [[x, 0.145], [x + 0.03, 0.215], [x + 0.065, 0.15]], '#ffffff');
    F(c, [[-0.1, -0.24], [0.2, -0.3, 0.24, -0.04], [0.24, 0.16, 0.02, 0.16], [-0.3, 0.12], [-0.6, 0.15], [-0.66, 0.0], [-0.52, -0.1], [-0.38, -0.06], [-0.24, -0.2, -0.1, -0.24]], st, ln, 0.026);
    for (const x of [-0.5, -0.4]) F(c, [[x, 0.135], [x + 0.03, 0.205], [x + 0.06, 0.135]], '#ffffff', ln, 0.008); O(c, -0.56, -0.02, 0.032, 0.022, '#4a3a6a');
    F(c, [[-0.25, -0.13], [-0.1, -0.19, 0.04, -0.1], [-0.08, -0.03, -0.21, -0.05]], '#ffd030', '#4a2408', 0.018); O(c, -0.11, -0.105, 0.018, 0.055, '#2a0c04');
    L(c, [[-0.32, -0.16], [-0.14, -0.29, 0.1, -0.17]], '#e8ac34', 0.055); gem(c, 0.06, -0.21, 0.04, '#e83048', '#5a0810'); }
  X.he_dragon = (ctx, S0, time) => { const S = S0*0.95, N = 58, und = (u, i) => { const [x, y] = drAt(u); return [x + Math.sin(time*1.7 - u*9)*0.035*(1 - u*0.5), y + Math.cos(time*1.7 - u*9)*0.03]; }, wid = u => 0.05 + 0.17*Math.sin(Math.min(1, u*1.25)*PI*0.62);
    ground(ctx, S, '255,225,140', time, 1.1); glow(ctx, S, 0, -1.35, 1.5, '255,235,180', 0.28);
    const pts = []; for (let i = 0; i <= N; i++) { const u = i/N; pts.push([...und(u), wid(u), u]); }
    live(ctx, S, c => { for (let i = 2; i < N - 1; i += 3) { const [x, y, w] = pts[i], [nx, ny] = pts[i + 1], an = Math.atan2(ny - y, nx - x) + PI/2; c.save(); c.translate(x + Math.cos(an)*w*0.85, y + Math.sin(an)*w*0.85); c.rotate(an); F(c, [[-0.03, -0.075], [w*0.95, 0.02], [-0.03, 0.085]], '#ffc840', '#6a4408', 0.014); c.restore(); }
      const claw = (i, dx, dy) => { const [x, y] = pts[i]; limb(c, [[x, y], [x + dx*0.6, y + dy*0.4], [x + dx, y + dy]], 0.11, '#e4def0'); feather(c, x + dx*0.6, y + dy*0.4, dx < 0 ? 0.1 : PI - 0.1, 0.26, 0.09, '#f0b838', '#6a4408'); O(c, x + dx, y + dy, 0.1, 0.085, '#eee8f8', '#4a3a6a', 0.022); for (const d of [-0.08, 0, 0.08]) F(c, [[x + dx + d - 0.035, y + dy], [x + dx + d*1.6, y + dy + 0.13], [x + dx + d + 0.03, y + dy + 0.02]], '#ffd860', '#6a4408', 0.01); };
      claw(16, 0.16, 0.3);
      for (const [x, y, w] of pts) O(c, x, y, w + 0.024, w + 0.024, '#4a3a6a'); for (const [x, y, w] of pts) O(c, x, y, w, w, '#eee8f8');
      for (let i = 3; i < N; i += 2) { const [x, y, w] = pts[i], [px, py] = pts[i - 1], an = Math.atan2(y - py, x - px); c.save(); c.translate(x, y); c.rotate(an); c.beginPath(); c.arc(0, 0, w*0.68, -1.15, 1.15); c.strokeStyle = '#b4a4d4'; c.lineWidth = 0.02; c.stroke(); F(c, [[-w*0.5, w*0.45], [w*0.5, w*0.45], [w*0.45, w*0.9], [-w*0.45, w*0.9]], '#ffe08a'); c.restore(); }
      claw(42, -0.34, 0.22);
      const [tx, ty] = pts[0]; for (let i = 0; i < 4; i++) feather(c, tx, ty, PI - 0.75 + i*0.42 + Math.sin(time*2.4 + i)*0.1, 0.42, 0.13, grad(c, 0, 0, 0.4, 0, ['#fff2a0', '#e8ac34']), '#6a4408'); });
    const [hx, hy] = pts[N];
    put(ctx, sp('dr-head', S, [-0.72, -0.7, 0.72, 0.48], drHead), S, hx - 0.04, hy, bob(time, 1.2, 0.05));
    live(ctx, S, c => { for (const [dy, k] of [[0.02, 1], [0.1, -1]]) { const w = Math.sin(time*2.3 + k)*0.09; L(c, [[hx - 0.56, hy + dy], [hx - 0.86, hy + dy - 0.1*k + w, hx - 0.78, hy + dy + 0.34], [hx - 0.72, hy + dy + 0.52 + w, hx - 0.92, hy + dy + 0.54]], '#e8ac34', 0.03); } });
    const ox = -0.86, oy = -1.52 + bob(time, 2.0, 0.07); glow(ctx, S, ox, oy, 0.55, '150,230,255', 0.9);
    live(ctx, S, c => { O(c, ox, oy, 0.15, 0.15, grad(c, ox - 0.15, oy - 0.15, ox + 0.1, oy + 0.15, ['#ffffff', '#b8ecff', '#4898e0']), '#14589c', 0.016); O(c, ox - 0.05, oy - 0.05, 0.045, 0.035, '#ffffff');
      for (let i = 0; i < 3; i++) { const a = time*2.4 + i*TAU/3; L(c, [[ox + Math.cos(a)*0.21, oy + Math.sin(a)*0.21], [ox + Math.cos(a + 0.5)*0.27, oy + Math.sin(a + 0.5)*0.27, ox + Math.cos(a + 1.0)*0.22, oy + Math.sin(a + 1.0)*0.22]], 'rgba(255,224,130,0.95)', 0.028); }
      for (const [x, y, r, k] of [[-0.55, -0.12, 0.22, 0], [0.0, -0.05, 0.3, 1], [0.95, -0.12, 0.2, 2]]) O(c, x + Math.sin(time*0.7 + k)*0.06, y, r, r*0.46, 'rgba(238,242,255,0.66)'); });
    motes(ctx, S, time, '255,230,150', 13, 1.2, 2.6);
  };
  def('he_dragon', '160,225,255', 'cast', volley(SH.orb('150,230,255'), { n: 4, arc: 78, size: 22, st: 0.04, imp: 76 }), both(wave('140,220,255', '255,255,255'), beams([[-240, -230], [0, -320], [240, -230]], SH.orb('255,220,130'), { size: 22 }), burst('255,225,130')));

  // ═══════════ Lv 3000 · Hollow Crown — the king left; the crown did not ═══════════
  function crownTop(c){ F(c, [[-0.32, 0], [-0.42, -0.36], [-0.22, -0.16], [-0.16, -0.48], [0, -0.22], [0.16, -0.48], [0.22, -0.16], [0.42, -0.36], [0.32, 0], [0, 0.06, -0.32, 0]], M(c, 'gold', -0.42, 0.42), '#4a2c08', 0.022);
    F(c, [[-0.32, -0.08], [0, -0.02, 0.32, -0.08], [0.32, 0.01], [0, 0.07, -0.32, 0.01]], '#ffe79a', '#8a5c14', 0.012); for (const [x, y] of [[-0.42, -0.38], [-0.16, -0.51], [0.16, -0.51], [0.42, -0.38]]) O(c, x, y, 0.045, 0.045, '#ffffff', '#8a7a4a', 0.012);
    gem(c, 0, -0.1, 0.06, '#e83048', '#5a0810'); gem(c, -0.2, -0.07, 0.035, '#5ad0ff', '#0a5078'); gem(c, 0.2, -0.07, 0.035, '#5ad0ff', '#0a5078'); }
  function crownCollar(c){ F(c, [[-0.52, -0.02], [-0.34, -0.22, 0, -0.14], [0.34, -0.22, 0.52, -0.02], [0.46, 0.18], [0.2, 0.1, 0, 0.26], [-0.2, 0.1, -0.46, 0.18]], grad(c, -0.5, 0, 0.5, 0, ['#c4c0d8', '#ffffff', '#b4b0cc']), '#3a3458', 0.022);
    for (const [x, y] of [[-0.36, 0.0], [-0.2, -0.06], [0.2, -0.06], [0.36, 0.0], [-0.28, 0.1], [0.28, 0.1], [0, 0.1]]) F(c, [[x, y - 0.045], [x + 0.022, y + 0.035], [x - 0.022, y + 0.035]], '#1c1830'); O(c, 0, -0.01, 0.075, 0.075, M(c, 'gold', -0.08, 0.08), GL); gem(c, 0, -0.01, 0.036, '#e83048', '#5a0810'); }
  function crownHand(c){ F(c, [[-0.11, -0.08], [0.02, -0.13, 0.11, -0.06], [0.13, 0.08], [-0.02, 0.13, -0.11, 0.07]], M(c, 'gold', -0.11, 0.13), GL, 0.018); for (let i = 0; i < 3; i++) L(c, [[-0.1, -0.035 + i*0.055], [-0.02, -0.03 + i*0.055]], '#6a4408', 0.016); F(c, [[0.09, -0.1], [0.2, -0.12], [0.22, 0.12], [0.11, 0.12]], grad(c, 0.09, 0, 0.22, 0, ['#f05060', '#8a0c20']), '#3a0810', 0.016); }
  function crownScepter(c){ L(c, [[0, 0.5], [0, -0.56]], '#4a2c08', 0.075); L(c, [[0, 0.5], [0, -0.56]], '#ffd860', 0.044); O(c, 0, 0.53, 0.05, 0.06, M(c, 'gold', -0.05, 0.05), GL, 0.012); O(c, 0, -0.68, 0.13, 0.13, grad(c, -0.13, -0.81, 0.1, -0.55, ['#ffffff', '#ff6a80', '#a81030']), '#4a0810', 0.02); L(c, [[-0.13, -0.68], [0, -0.63, 0.13, -0.68]], '#ffd860', 0.028); L(c, [[0, -0.81], [0, -0.93]], '#ffd860', 0.028); L(c, [[-0.05, -0.88], [0.05, -0.88]], '#ffd860', 0.028); }
  X.hm_crown = (ctx, S, time) => { const hov = 0.1 + bob(time, 1.4, 0.06), w = time*2.4;
    shade(ctx, S, 0.55, 0.24); ctx.save(); ctx.translate(0, -hov*S);
    glow(ctx, S, 0, -1.3, 1.2, '255,120,110', 0.24);
    live(ctx, S, c => { const robe = () => { c.beginPath(); c.moveTo(-0.34, -1.5); c.lineTo(0.34, -1.5); c.bezierCurveTo(0.5, -1.0, 0.62, -0.6, 0.78, -0.16 + Math.sin(w)*0.07); c.quadraticCurveTo(0.56, -0.3, 0.42, -0.04 + Math.sin(w + 1.4)*0.07); c.quadraticCurveTo(0.2, -0.28, 0, -0.06 + Math.sin(w + 2.8)*0.07); c.quadraticCurveTo(-0.2, -0.28, -0.42, -0.04 + Math.sin(w + 4.2)*0.07); c.quadraticCurveTo(-0.56, -0.3, -0.78, -0.16 + Math.sin(w + 5.6)*0.07); c.bezierCurveTo(-0.62, -0.6, -0.5, -1.0, -0.34, -1.5); c.closePath(); };
      robe(); c.fillStyle = grad(c, -0.8, -1.5, 0.8, -0.1, ['#f0485c', '#b0142c', '#4a0614']); c.fill(); c.save(); robe(); c.clip();
      F(c, [[-0.17, -1.5], [0.17, -1.5], [0.3 + Math.sin(w)*0.04, -0.06], [-0.3 + Math.sin(w)*0.04, -0.06]], grad(c, 0, -1.5, 0, -0.1, ['#05020c', '#1c0828']), '#e8bc50', 0.034); for (const x of [-0.5, 0.5]) L(c, [[x*0.7, -1.35], [x + Math.sin(w + x*5)*0.05, -0.75, x*1.35, -0.12]], 'rgba(40,0,12,0.45)', 0.06); c.restore(); robe(); c.strokeStyle = '#2a0410'; c.lineWidth = 0.026; c.stroke();
      F(c, [[-0.27, -1.56], [-0.3, -1.98, 0, -2.0], [0.3, -1.98, 0.27, -1.56]], '#08040f'); for (const x of [-0.13, 0.05]) { F(c, [[x - 0.075, -1.765], [x, -1.81, x + 0.075, -1.755], [x, -1.72, x - 0.075, -1.765]], '#ffe070'); } });
    glow(ctx, S, -0.13, -1.765, 0.18, '255,200,60', 0.9); glow(ctx, S, 0.05, -1.765, 0.18, '255,200,60', 0.9);
    put(ctx, sp('crown-collar', S, [-0.56, -0.26, 0.56, 0.3], crownCollar), S, 0, -1.47);
    put(ctx, sp('crown-top', S, [-0.5, -0.6, 0.5, 0.1], crownTop), S, bob(time, 1.1, 0.02), -2.04 + bob(time, 2.1, 0.035), bob(time, 0.9, 0.07));
    const hand = sp('crown-hand', S, [-0.14, -0.16, 0.25, 0.16], crownHand), ly = -0.92 + bob(time, 2.0, 0.07);
    put(ctx, sp('crown-scepter', S, [-0.17, -0.96, 0.17, 0.62], crownScepter), S, -0.82, ly, -0.14 + bob(time, 1.3, 0.05)); put(ctx, hand, S, -0.83, ly);
    put(ctx, hand, S, 0.72, -0.86 + bob(time, 2.0, 0.07), bob(time, 1.6, 0.18), -1, 1);
    ctx.restore(); motes(ctx, S, time, '255,215,120', 10, 0.95, 2.1);
  };
  def('hm_crown', '255,190,80', 'cast', slash('255,215,120', { n: 2, r: 108, w: 24 }), both(rain(SH.crown, { n: 10, size: 22 }), beams([[-220, -220], [0, -300], [220, -220]], SH.crown, { size: 24 }), burst('240,60,90')));

  // ═══════════ Lv 3000 · Trumpet Herald — announces you, so everything else knows ═══════════
  function herBody(c){ const skin = grad(c, -0.2, -1.9, 0.15, -1.55, ['#ffe6d4', '#f4bc9c']), ln = '#8a5444';
    for (const k of [-1, 1]) { limb(c, [[k*0.12, -0.6], [k*0.15, -0.3], [k*0.17, -0.07]], 0.13, '#f0f0fc'); O(c, k*0.17 - 0.05, -0.045, 0.12, 0.065, M(c, 'gold', k*0.17 - 0.17, k*0.17 + 0.07), GL, 0.016); }
    F(c, [[-0.24, -1.5], [0.24, -1.5], [0.3, -1.0, 0.42, -0.52], [0.14, -0.58, 0, -0.48], [-0.14, -0.58, -0.42, -0.52], [-0.3, -1.0, -0.24, -1.5]], marble(c, -0.42, 0.42), LN, 0.022);
    F(c, [[-0.16, -1.46], [0.16, -1.46], [0.22, -0.56], [0, -0.44], [-0.22, -0.56]], grad(c, -0.22, 0, 0.22, 0, ['#14206a', '#4060d0', '#14206a']), '#e8bc50', 0.028);
    for (let k = 0; k < 8; k++) L(c, [[0, -1.12], [Math.cos(k*TAU/8)*(k % 2 ? 0.075 : 0.12), -1.12 + Math.sin(k*TAU/8)*(k % 2 ? 0.075 : 0.12)]], '#ffe79a', 0.024); O(c, 0, -1.12, 0.048, 0.048, '#ffe79a', '#7a5010');
    F(c, [[-0.3, -0.9], [0.3, -0.9], [0.3, -0.81], [-0.3, -0.81]], M(c, 'gold', -0.3, 0.3), GL, 0.012);
    O(c, 0, -1.74, 0.22, 0.22, skin, ln, 0.018);
    F(c, [[-0.22, -1.78], [-0.26, -2.04, 0.02, -2.02], [0.32, -2.02, 0.28, -1.66], [0.3, -1.54, 0.2, -1.52], [0.18, -1.78], [0.02, -1.9], [-0.12, -1.85]], grad(c, -0.25, -2.0, 0.3, -1.6, ['#fff0b0', '#f0c050', '#b87c20']), '#6a4408', 0.018);
    for (const x of [-0.13, 0.03]) L(c, [[x - 0.045, -1.75], [x, -1.71, x + 0.045, -1.75]], '#3a1c10', 0.026); O(c, -0.14, -1.655, 0.055, 0.045, 'rgba(255,100,110,0.55)');
    for (let i = 0; i < 4; i++) { feather(c, -0.04 - i*0.06, -1.96 + i*0.012, PI + 0.55 - i*0.12, 0.14, 0.07, '#ffd860', '#7a5010'); feather(c, 0.04 + i*0.06, -1.96 + i*0.012, -0.55 + i*0.12, 0.14, 0.07, '#ffd860', '#7a5010'); } }
  function herHorn(c){ const ln = '#4a2c08';
    F(c, [[0, -0.04], [-0.82, -0.055], [-1.02, -0.11, -1.16, -0.24], [-1.16, 0.24], [-1.02, 0.11, -0.82, 0.055], [0, 0.04]], grad(c, 0, -0.2, 0, 0.2, ['#fff4b8', '#e8ac34', '#8a5c14']), ln, 0.022); O(c, -1.16, 0, 0.065, 0.24, M(c, 'gold', -1.23, -1.09), ln, 0.022); O(c, -1.17, 0, 0.035, 0.17, '#5a3208');
    for (const x of [-0.14, -0.46, -0.78]) { c.fillStyle = M(c, 'gold', x - 0.035, x + 0.035); c.fillRect(x - 0.035, -0.07, 0.07, 0.14); c.strokeStyle = ln; c.lineWidth = 0.012; c.strokeRect(x - 0.035, -0.07, 0.07, 0.14); } O(c, 0.02, 0, 0.035, 0.065, '#ffe79a', ln, 0.012); }
  function herFlag(c){ F(c, [[0, 0], [0.4, 0], [0.42, 0.52], [0.2, 0.38], [0, 0.52]], grad(c, 0, 0, 0.4, 0, ['#f05060', '#a01428', '#e83048']), '#e8bc50', 0.026); for (let i = 0; i < 10; i++) { const a = i/10*TAU, r = i % 2 ? 0.055 : 0.11; L(c, [[0.21, 0.2], [0.21 + Math.cos(a)*r, 0.2 + Math.sin(a)*r]], '#ffe79a', 0.022); } O(c, 0.21, 0.2, 0.042, 0.042, '#ffe79a', '#7a5010', 0.01); }
  X.hm_herald = (ctx, S0, time) => { const S = S0*1.0, br = bob(time, 1.8, 0.015), blow = Math.pow(Math.max(0, Math.sin(time*1.6)), 2);
    shade(ctx, S, 0.5);
    pair(ctx, wing(S, 'white'), S, 0.16, -1.36 + br, -0.14 - bob(time, 2.0, 0.08), 0.52);
    put(ctx, sp('her-body', S, [-0.46, -2.1, 0.46, 0.04], herBody), S, 0, br*0.5);
    const hx = -0.14, hy = -1.66 + br, ang = 0.26 + bob(time, 1.6, 0.035);
    const c0 = Math.cos(ang), s0 = Math.sin(ang), fx = hx - 0.86*c0, fy = hy - 0.86*s0;
    put(ctx, sp('her-flag', S, [-0.04, -0.04, 0.46, 0.56], herFlag), S, fx, fy + 0.05, bob(time, 3, 0.09));
    put(ctx, sp('her-horn', S, [-1.28, -0.28, 0.08, 0.28], herHorn), S, hx, hy, ang, 1 + blow*0.03);
    live(ctx, S, c => { limb(c, [[-0.24, -1.38 + br], [-0.46, -1.3 + br], [hx - 0.4*c0, hy - 0.4*s0 + 0.08]], 0.11, '#c6cae6'); O(c, hx - 0.42*c0, hy - 0.42*s0 + 0.03, 0.068, 0.068, '#f4bc9c', '#8a5444', 0.014); limb(c, [[0.24, -1.38 + br], [0.18, -1.3 + br], [hx - 0.1, hy + 0.1]], 0.11, '#c6cae6'); O(c, hx - 0.14, hy + 0.04, 0.065, 0.065, '#f4bc9c', '#8a5444', 0.014); });
    const mx = hx - 1.2*c0, my = hy - 1.2*s0; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const t = (time*0.9 + i/3) % 1; ctx.strokeStyle = `rgba(255,224,130,${(1 - t)*blow*0.85})`; ctx.lineWidth = S*0.028; ell(ctx, S, mx - t*0.14, my - t*0.05, 0.08 + t*0.2, 0.22 + t*0.3, PI - 0.9, PI + 0.9); ctx.stroke(); } ctx.restore();
    motes(ctx, S, time, '255,224,140', 8, 0.95, 2.1);
  };
  def('hm_herald', '255,215,100', 'cast', rings('255,225,130', { n: 5 }), both(rings('255,200,80', { n: 9, imp: 110 }), swirl(SH.note('#fff0b0', '#5a3a08'), { n: 16, size: 17, turn: 8 }), burst()));

  // ═══════════ Lv 6000 · Moon Mirror — shows you as you were, then breaks that one ═══════════
  function mirrorFrame(c){ const sil = M(c, 'steel', -0.7, 0.7), ln = '#2a2c58';
    F(c, [[-0.6, -1.86], [-0.52, -2.3, 0, -2.3], [0.52, -2.3, 0.6, -1.86], [0.34, -2.08, 0, -2.1], [-0.34, -2.08, -0.6, -1.86]], M(c, 'gold', -0.6, 0.6), GL, 0.022);
    O(c, 0, -1.2, 0.66, 0.86, sil, ln, 0.028); O(c, 0, -1.2, 0.56, 0.76, '#8a6418'); O(c, 0, -1.2, 0.52, 0.72, grad(c, -0.4, -1.9, 0.4, -0.5, ['#0c1244', '#24408c', '#5a8cd8']), '#0a0c2c', 0.016);
    for (let i = 0; i < 12; i++) { const a = i/12*TAU; O(c, Math.cos(a)*0.61, -1.2 + Math.sin(a)*0.81, 0.042, 0.042, M(c, 'gold', -0.05 + Math.cos(a)*0.61, 0.05 + Math.cos(a)*0.61), GL, 0.008); }
    for (const [x, y] of [[0, -2.02], [-0.68, -1.2], [0.68, -1.2], [0, -0.36]]) gem(c, x, y, 0.08, '#8ae0ff', '#14589c');
    F(c, [[-0.1, -0.34], [0.1, -0.34], [0.06, -0.14], [0, -0.04], [-0.06, -0.14]], sil, ln, 0.018); }
  function mirrorMoon(c){ c.beginPath(); c.arc(0, 0, 0.23, 0.55, TAU - 0.55); c.quadraticCurveTo(-0.14, 0, Math.cos(0.55)*0.23, Math.sin(0.55)*0.23); c.closePath(); c.fillStyle = grad(c, -0.23, -0.23, 0.1, 0.23, ['#fffef0', '#ffe8a0']); c.fill(); }
  X.hm_mirror = (ctx, S, time) => { const hov = 0.14 + bob(time, 1.3, 0.06), tilt = bob(time, 0.9, 0.045);
    shade(ctx, S, 0.48, 0.22); ctx.save(); ctx.translate(0, -hov*S);
    glow(ctx, S, 0, -1.2, 1.25, '160,200,255', 0.34);
    const ribbon = k => live(ctx, S, c => { const w = Math.sin(time*2.2 + k)*0.12; L(c, [[k*0.56, -1.56], [k*1.06, -1.34 + w, k*0.82, -0.86], [k*0.62, -0.42 - w, k*1.02, -0.22 + w]], 'rgba(200,225,255,0.85)', 0.075); L(c, [[k*0.56, -1.56], [k*1.06, -1.34 + w, k*0.82, -0.86], [k*0.62, -0.42 - w, k*1.02, -0.22 + w]], '#ffffff', 0.022); });
    ribbon(-1); ribbon(1);
    ctx.save(); ctx.translate(0, -1.2*S); ctx.rotate(tilt); ctx.translate(0, 1.2*S);
    put(ctx, sp('mirror', S, [-0.78, -2.36, 0.78, 0.02], mirrorFrame), S);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -1.2*S, 0.51*S, 0.71*S, 0, 0, TAU); ctx.clip();
    put(ctx, sp('mirror-moon', S, [-0.26, -0.26, 0.26, 0.26], mirrorMoon, { line: 0, light: 0 }), S, 0.12, -1.52, -0.3); glow(ctx, S, 0.08, -1.52, 0.42, '255,235,170', 0.6);
    live(ctx, S, c => { for (let i = 0; i < 11; i++) O(c, (rnd(i) - 0.5)*0.9, -1.85 + rnd(i + 20)*1.2, 0.012 + 0.012*Math.abs(Math.sin(time*2 + i*1.7)), 0.012 + 0.012*Math.abs(Math.sin(time*2 + i*1.7)), '#ffffff');
      for (const x of [-0.19, 0.11]) { const blink = Math.sin(time*0.8) > 0.96 ? 0.15 : 1; F(c, [[x - 0.12, -1.14], [x, -1.14 - 0.17*blink, x + 0.12, -1.13], [x, -1.14 + 0.13*blink, x - 0.12, -1.14]], '#e8fcff', '#0a0c2c', 0.016); O(c, x - 0.005, -1.14, 0.036, 0.062*blink, '#14307a'); O(c, x - 0.018, -1.17, 0.013, 0.015*blink, '#ffffff'); }
      const sx = ((time*0.4) % 2) - 1; F(c, [[sx - 0.12, -2.0], [sx + 0.02, -2.0], [sx - 0.3, -0.4], [sx - 0.44, -0.4]], 'rgba(255,255,255,0.18)'); });
    ctx.restore(); ctx.restore();
    ctx.restore(); motes(ctx, S, time, '200,225,255', 12, 0.95, 2.2);
  };
  def('hm_mirror', '170,210,255', 'cast', beams([[-230, -180], [0, -280], [230, -180]], SH.shard('#cfe8ff', '#1c3c80'), { size: 24 }), both(swirl(SH.shard('#e8f6ff', '#3c5cb0'), { n: 24, size: 19, turn: 10, r0: 250 }), beams([[-260, -120], [-150, -260], [150, -260], [260, -120]], SH.shard('#cfe8ff', '#1c3c80'), { size: 26 }), burst()));

  // ═══════════ Lv 6000 · Dream Lotus — do not wake it (you already have) ═══════════
  function lotPetal(c, x, y, a, len, w, c0, c1){ c.save(); c.translate(x, y); c.rotate(a); F(c, [[0, 0], [len*0.3, -w*1.05, len*0.72, -w*0.66], [len*0.94, -w*0.2, len, 0], [len*0.94, w*0.2, len*0.72, w*0.66], [len*0.3, w*1.05, 0, 0]], grad(c, 0, 0, len, 0, [c0, c1]), '#8a3c68', 0.016); L(c, [[len*0.1, 0], [len*0.82, 0]], 'rgba(180,60,120,0.3)', 0.014); c.restore(); }
  function lotBack(c){ for (const [a, len] of [[PI + 0.2, 0.9], [-0.2, 0.9], [PI + 0.7, 0.96], [-0.7, 0.96], [-PI/2 - 0.3, 1.02], [-PI/2 + 0.3, 1.02]]) lotPetal(c, 0, 0, a, len, 0.23, '#c85c98', '#ffd4ec'); }
  function lotFront(c){ for (const [x, a, len] of [[-0.12, PI - 0.02, 0.76], [0.12, 0.02, 0.76], [-0.1, PI + 0.48, 0.66], [0.1, -0.48, 0.66], [-0.05, PI/2 + 0.9, 0.42], [0.05, PI/2 - 0.9, 0.42]]) lotPetal(c, x, 0.02, a, len, 0.21, '#ff9cc8', '#ffffff'); }
  function lotSleeper(c){ const ln = '#8a5444';
    O(c, 0, -0.14, 0.3, 0.2, grad(c, -0.3, -0.34, 0.3, 0.06, ['#ffffff', '#d8ccf4']), '#6a5a90', 0.018);
    O(c, -0.03, -0.42, 0.25, 0.24, grad(c, -0.25, -0.66, 0.2, -0.2, ['#ffe6d4', '#ffd0b4', '#e8a488']), ln, 0.018);
    F(c, [[-0.28, -0.42], [-0.34, -0.74, 0, -0.7], [0.32, -0.72, 0.25, -0.34], [0.18, -0.54], [0.04, -0.48], [-0.08, -0.58], [-0.18, -0.5]], grad(c, -0.3, -0.7, 0.3, -0.4, ['#e8d8ff', '#9878d8']), '#4a3480', 0.018); O(c, 0.14, -0.72, 0.1, 0.09, '#b898e8', '#4a3480', 0.016); O(c, 0.14, -0.72, 0.045, 0.04, '#ffd860', GL, 0.01);
    for (const x of [-0.14, 0.05]) L(c, [[x - 0.055, -0.4], [x, -0.35, x + 0.055, -0.4]], '#4a2418', 0.026); for (const x of [-0.19, 0.11]) O(c, x, -0.32, 0.045, 0.028, 'rgba(255,100,130,0.45)'); O(c, -0.045, -0.3, 0.022, 0.028, '#a83c48');
    for (const x of [-0.17, 0.13]) O(c, x, -0.2, 0.07, 0.055, '#ffd0b4', ln, 0.012); }
  function lilypad(c, x, y, r){ c.save(); c.translate(x, y); c.scale(1, 0.34); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, 0.5, TAU - 0.1); c.closePath(); c.fillStyle = grad(c, -r, -r, r, r, ['#a8e888', '#3c9058', '#1c5c44']); c.fill(); c.strokeStyle = '#0c3c2c'; c.lineWidth = 0.05; c.stroke(); for (let i = 0; i < 6; i++) L(c, [[0, 0], [Math.cos(0.9 + i)*r*0.8, Math.sin(0.9 + i)*r*0.8]], 'rgba(200,255,190,0.45)', 0.026); c.restore(); }
  X.hm_lotus = (ctx, S, time) => { const hov = 0.06 + bob(time, 1.1, 0.04), open = bob(time, 1.1, 0.04);
    live(ctx, S, c => { O(c, 0, -0.02, 1.02, 0.24, 'rgba(100,170,230,0.45)'); for (let i = 0; i < 2; i++) { const t = (time*0.35 + i*0.5) % 1; c.beginPath(); c.ellipse(0, -0.02, 0.45 + t*0.75, 0.11 + t*0.18, 0, 0, TAU); c.strokeStyle = `rgba(210,240,255,${(1 - t)*0.75})`; c.lineWidth = 0.018; c.stroke(); } lilypad(c, -0.76, -0.04, 0.32); lilypad(c, 0.72, 0.04, 0.27); });
    glow(ctx, S, 0, -0.85 - hov, 1.15, '255,170,220', 0.32);
    ctx.save(); ctx.translate(0, -hov*S);
    put(ctx, sp('lot-back', S, [-1.0, -1.08, 1.0, 0.16], lotBack), S, 0, -0.42, 0, 1, 1 - open);
    put(ctx, sp('lot-sleeper', S, [-0.4, -0.84, 0.36, 0.08], lotSleeper), S, 0, -0.5 + bob(time, 1.6, 0.025), bob(time, 0.8, 0.09));
    put(ctx, sp('lot-front', S, [-0.94, -0.42, 0.94, 0.52], lotFront), S, 0, -0.42, 0, 1 + open, 1);
    ctx.restore();
    live(ctx, S, c => { for (let i = 0; i < 3; i++) { const t = (time*0.3 + i/3) % 1; c.save(); c.translate(0.26 + t*0.45 + Math.sin(t*5 + i)*0.08, -1.3 - hov - t*0.8); c.scale(0.6 + t*0.8, 0.6 + t*0.8); c.globalAlpha = Math.sin(t*PI); L(c, [[-0.07, -0.08], [0.07, -0.08], [-0.07, 0.08], [0.07, 0.08]], '#1c1458', 0.06); L(c, [[-0.07, -0.08], [0.07, -0.08], [-0.07, 0.08], [0.07, 0.08]], '#e8e0ff', 0.028); c.restore(); } });
    motes(ctx, S, time, '255,200,235', 12, 1.0, 2.0);
  };
  def('hm_lotus', '255,150,210', 'cast', volley(SH.petal('#ffd4ec', '#a83c78'), { n: 6, arc: 40, size: 19, glow: 1 }), both(swirl(SH.petal('#ff9cc8', '#8a2c60'), { n: 28, size: 17, turn: 10, r0: 260 }), erupt(SH.petal('#ffd4ec', '#a83c78'), { n: 7, size: 92, w: 260 }), burst()));

  // ═══════════ Lv 6000 ELITE · White Qilin — appears only where no one should ever have come ═══════════
  function qlFlame(c, x, y, a, len, w){ c.save(); c.translate(x, y); c.rotate(a); for (const [k, col] of [[1, 'rgba(60,170,240,0.9)'], [0.68, 'rgba(150,232,255,0.96)'], [0.36, 'rgba(255,255,255,1)']]) F(c, [[0, -w*k], [len*k*0.45, -w*k*1.15, len*k, -w*0.1], [len*k*0.5, w*k*0.2, 0, w*k]], col); c.restore(); }
  function qlBody(c){ const ln = '#2c4470', st = grad(c, -0.6, -1.6, 0.6, -0.6, ['#ffffff', '#eaf4ff', '#9cb4dc']);
    F(c, [[-0.34, -1.3], [0.08, -1.42, 0.46, -1.26], [0.78, -1.12, 0.7, -0.86], [0.52, -0.68, 0.18, -0.74], [-0.2, -0.68, -0.42, -0.92], [-0.52, -1.14, -0.34, -1.3]], st, ln, 0.026);
    F(c, [[-0.4, -1.08], [-0.62, -1.38, -0.68, -1.62], [-0.4, -1.78], [-0.14, -1.5, -0.08, -1.3], [-0.18, -1.0, -0.4, -1.08]], st, ln, 0.024);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - (r % 2); i++) { const x = -0.2 + i*0.15 + (r % 2)*0.075, y = -1.2 + r*0.14; L(c, [[x - 0.06, y], [x, y + 0.085, x + 0.06, y]], '#7ca0d0', 0.02); }
    F(c, [[-0.4, -0.96], [-0.1, -0.76, 0.32, -0.78], [0.3, -0.72], [-0.14, -0.68, -0.42, -0.9]], M(c, 'gold', -0.42, 0.32), GL, 0.014);
    for (const [x, y] of [[-0.3, -0.98], [0.46, -0.98]]) { O(c, x, y, 0.16, 0.17, st, ln, 0.022); L(c, [[x - 0.08, y - 0.03], [x + 0.02, y - 0.11, x + 0.07, y - 0.02], [x + 0.08, y + 0.06, x - 0.01, y + 0.04]], '#e8ac34', 0.028); } }
  function qlHead(c){ const ln = '#2c4470', st = grad(c, -0.5, -0.3, 0.2, 0.2, ['#ffffff', '#eaf4ff', '#a4bce0']);
    for (const [x, k] of [[0.02, 0], [0.16, 1]]) { const v = [[x, -0.18], [x + 0.06, -0.48, x + 0.3 + k*0.08, -0.64 + k*0.1]]; L(c, v, '#5a3a08', 0.1); L(c, v, '#ffd860', 0.06); for (const [a, b, d, e] of [[0.08, -0.4, -0.02, -0.62], [0.18, -0.53, 0.2, -0.74]]) { L(c, [[x + a, b + k*0.05], [x + d, e + k*0.06]], '#5a3a08', 0.072); L(c, [[x + a, b + k*0.05], [x + d, e + k*0.06]], '#ffd860', 0.038); } }
    F(c, [[0.12, -0.14], [0.42, -0.3], [0.28, -0.02]], '#eaf4ff', ln, 0.018);
    F(c, [[-0.44, 0.12], [-0.12, 0.12, 0.1, 0.1], [0.02, 0.24, -0.18, 0.26], [-0.4, 0.24]], '#d4e4f8', ln, 0.02); F(c, [[-0.4, 0.13], [-0.08, 0.125], [-0.18, 0.19], [-0.36, 0.185]], '#1c6ca8');
    F(c, [[-0.08, -0.22], [0.2, -0.26, 0.22, -0.02], [0.2, 0.14, 0.0, 0.14], [-0.26, 0.1], [-0.52, 0.13], [-0.57, -0.01], [-0.44, -0.09], [-0.3, -0.06], [-0.2, -0.2, -0.08, -0.22]], st, ln, 0.026); O(c, -0.49, -0.02, 0.028, 0.02, '#2c4470');
    F(c, [[-0.22, -0.11], [-0.08, -0.18, 0.06, -0.09], [-0.06, -0.01, -0.19, -0.03]], '#48d0ff', '#0a3858', 0.018); O(c, -0.09, -0.09, 0.018, 0.052, '#0a2448'); O(c, -0.12, -0.12, 0.016, 0.016, '#ffffff'); L(c, [[-0.28, -0.14], [-0.1, -0.27, 0.12, -0.15]], '#e8ac34', 0.048); gem(c, -0.02, -0.24, 0.038, '#48c8f0', '#0a5078'); }
  X.he_qilin = (ctx, S0, time) => { const S = S0*1.05, step = time*2.0, br = bob(time, 2.0, 0.02);
    ground(ctx, S, '120,220,255', time, 1.1); glow(ctx, S, 0, -1.3, 1.5, '130,215,255', 0.34);
    live(ctx, S, c => { for (let i = 0; i < 4; i++) qlFlame(c, 0.66, -1.06 + i*0.03, -1.15 + i*0.34 + Math.sin(time*6 + i*1.7)*0.14, 0.74 - Math.abs(i - 1)*0.1, 0.11); });
    const leg = (x, ph, col, lift) => live(ctx, S, c => { const up = Math.max(0, Math.sin(step + ph))*lift, kx = x + 0.04 - up*0.5, ky = -0.46 - up*0.35, fx = x - 0.02 - up*0.3, fy = -0.11 - up; limb(c, [[x, -0.88 + br], [kx, ky], [fx, fy]], 0.11, col); O(c, fx - 0.02, fy + 0.01, 0.085, 0.06, '#ffc840', GL, 0.016); O(c, fx - 0.02, fy + 0.085, 0.16, 0.06, 'rgba(225,244,255,0.82)'); O(c, fx + 0.09, fy + 0.07, 0.09, 0.048, 'rgba(225,244,255,0.82)'); });
    leg(-0.16, 1.8, '#c4d4f0', 0.08); leg(0.62, 3.9, '#c4d4f0', 0.05);
    put(ctx, sp('ql-body', S, [-0.76, -1.84, 0.84, -0.62], qlBody), S, 0, br);
    leg(-0.34, 0, '#f4f8ff', 0.24); leg(0.44, 2.9, '#f4f8ff', 0.06);
    live(ctx, S, c => { for (let i = 0; i < 6; i++) { const t = i/5; qlFlame(c, -0.5 + t*0.46, -1.86 + t*0.56 + br, -0.7 + t*0.6 + Math.sin(time*7 + i*1.9)*0.16, 0.6 - t*0.1, 0.1); } });
    const hx = -0.66, hy = -1.82 + br*1.3;
    put(ctx, sp('ql-head', S, [-0.64, -0.92, 0.68, 0.32], qlHead), S, hx, hy, bob(time, 1.1, 0.05));
    live(ctx, S, c => { for (const k of [0, 1]) { const w = Math.sin(time*2.4 + k*2)*0.08; L(c, [[hx - 0.44, hy + 0.0 + k*0.07], [hx - 0.74, hy - 0.08 + w + k*0.2, hx - 0.62, hy + 0.24 + k*0.16], [hx - 0.56, hy + 0.38 + w, hx - 0.76, hy + 0.42 + k*0.1]], '#e8ac34', 0.026); } qlFlame(c, hx - 0.14, hy + 0.2, 1.9 + Math.sin(time*5)*0.12, 0.36, 0.08); });
    glow(ctx, S, hx - 0.09, hy - 0.09, 0.11, '90,220,255', 0.6); motes(ctx, S, time, '180,235,255', 16, 1.2, 2.7);
  };
  def('he_qilin', '110,220,255', 'dash', slash('180,240,255', { n: 3, r: 112, w: 22 }), both(erupt(SH.shard('#b8ecff', '#14589c'), { n: 9, size: 122, w: 310 }), beams([[-260, -200], [-90, -300], [90, -300], [260, -200]], SH.orb('150,232,255'), { size: 24 }), burst('255,255,255'), slash('255,230,150', { n: 2, r: 130, w: 24 })));
  /* the tall ones are shrunk a little so their heads stay under the health bars */
  R.bossBox && Object.assign(R.bossBox, { he_keybearer: [1.06, 3.23], he_weathercock: [1.25, 2.81], he_fortune: [1.16, 2.75], he_galleon: [1.12, 3.00], he_dryad: [0.90, 2.98], he_owl: [1.10, 2.77], he_pegasus: [1.60, 2.94], he_dragon: [1.11, 3.10], he_qilin: [1.39, 3.14], hm_glass: [1.26, 2.89], hm_organ: [0.90, 3.14], hm_crown: [1.09, 3.17], hm_mirror: [0.92, 2.88] });
})();
