// v2.25.0 — own foes for every level area of Heaven's Threshold, part 1: attack builders + levels 5, 6, 10, 12.
// Drawings: they stand on the right of a fight and face LEFT. Units: 1 = S, feet at (0,0), up is −y.
'use strict';
(() => {
  const Q = R.foeKit, { TAU, PI, clamp, lerp, seg, eIn, eOut, rnd, rgb, fade, lit, poly, path, glowDot, crescent, impact, cracks, pillar, sigil } = Q;
  const fx = Q.motes;   // screen-space sparks of an attack

  // ══════════ attack pieces: little shapes (screen space, pointing along an) ══════════
  const at = (ctx, x, y, an, a, f) => { ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= clamp(a); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; f(); ctx.restore(); };
  const dot = (ctx, x, y, rx, ry, fill, stroke, lw) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); } };
  const SH = {
    drop: (fill, line) => (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { ctx.beginPath(); ctx.moveTo(r, 0); ctx.bezierCurveTo(r, r*0.95, -r*0.4, r*0.75, -r*1.9, 0); ctx.bezierCurveTo(-r*0.4, -r*0.75, r, -r*0.95, r, 0); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = r*0.15; ctx.stroke(); dot(ctx, r*0.3, -r*0.28, r*0.26, r*0.18, 'rgba(255,255,255,0.92)'); }),
    coin: (ctx, x, y, r, an, a) => at(ctx, x, y, 0, a, () => { const w = Math.max(0.22, Math.abs(Math.cos(an*1.7))); dot(ctx, 0, 0, r*w, r, '#f4c448', '#6a4408', r*0.16); dot(ctx, 0, 0, r*0.62*w, r*0.62, '#ffe79a'); poly(ctx, [[0, -r*0.42], [r*0.3*w, 0], [0, r*0.42], [-r*0.3*w, 0]], '#c89028'); }),
    star: (fill, line) => (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { const p = []; for (let i = 0; i < 10; i++) { const t = i/10*TAU - PI/2, q = i % 2 ? r*0.46 : r; p.push([Math.cos(t)*q, Math.sin(t)*q]); } poly(ctx, p, fill, line, r*0.13); }),
    bubble: c => (ctx, x, y, r, an, a) => at(ctx, x, y, 0, a, () => { dot(ctx, 0, 0, r, r, rgb(c, 0.3), rgb(c, 0.95), r*0.15); dot(ctx, -r*0.35, -r*0.35, r*0.24, r*0.17, 'rgba(255,255,255,0.95)'); }),
    shard: (fill, line) => (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { poly(ctx, [[r*1.5, 0], [r*0.1, r*0.46], [-r, r*0.18], [-r, -r*0.18], [r*0.1, -r*0.46]], fill, line, r*0.12); poly(ctx, [[r*1.3, -r*0.02], [r*0.1, -r*0.3], [-r*0.8, -r*0.06]], 'rgba(255,255,255,0.6)'); }),
    petal: (fill, line) => (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r*0.95, r*1.3, 0); ctx.quadraticCurveTo(0, r*0.55, -r, 0); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = r*0.11; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r*0.7, 0); ctx.quadraticCurveTo(0, -r*0.25, r*0.9, 0); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke(); }),
    puff: c => (ctx, x, y, r, an, a) => at(ctx, x, y, 0, a, () => { const P = [[-0.6, 0.15, 0.55], [0.55, 0.2, 0.5], [0, -0.3, 0.7], [0, 0.25, 0.62]]; for (const [dx, dy, k] of P) dot(ctx, dx*r, dy*r, k*r, k*r, rgb(c, 0.95)); for (const [dx, dy, k] of P) dot(ctx, dx*r - r*0.14, dy*r - r*0.14, k*r*0.55, k*r*0.55, 'rgba(255,255,255,0.95)'); }),
    gust: c => (ctx, x, y, r, an, a) => crescent(ctx, x - Math.cos(an)*r, y - Math.sin(an)*r, r*1.5, an - 1.15, an + 1.15, r*0.6, c, a),
    plane: (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { poly(ctx, [[r*1.5, 0], [-r, -r*0.85], [-r*0.45, 0]], '#ffffff', '#5a6ca8', r*0.1); poly(ctx, [[r*1.5, 0], [-r*0.45, 0], [-r, r*0.6]], '#c4d0f4', '#5a6ca8', r*0.1); }),
    flame: (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { for (const [k, col] of [[1, 'rgba(255,110,30,0.9)'], [0.66, 'rgba(255,200,70,0.95)'], [0.34, 'rgba(255,255,220,1)']]) { ctx.beginPath(); ctx.moveTo(r*k, 0); ctx.bezierCurveTo(r*k, r*0.9*k, -r*0.3, r*0.6*k, -r*2.1*k, 0); ctx.bezierCurveTo(-r*0.3, -r*0.6*k, r*k, -r*0.9*k, r*k, 0); ctx.fillStyle = col; ctx.fill(); } }),
    web: (ctx, x, y, r, an, a) => at(ctx, x, y, an*0.3, a, () => { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = r*0.07 + 0.6; ctx.beginPath(); for (let i = 0; i < 8; i++) { const t = i/8*TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t)*r*1.5, Math.sin(t)*r*1.5); } for (const k of [0.45, 0.85, 1.25]) for (let i = 0; i <= 8; i++) { const t = i/8*TAU, q = r*k*(i % 1 ? 1 : 1); i ? ctx.quadraticCurveTo(Math.cos(t - TAU/16)*q*0.82, Math.sin(t - TAU/16)*q*0.82, Math.cos(t)*q, Math.sin(t)*q) : ctx.moveTo(q, 0); } ctx.stroke(); }),
    orb: c => (ctx, x, y, r, an, a) => at(ctx, x, y, 0, a, () => { lit(ctx, () => glowDot(ctx, 0, 0, r*2.1, c, 0.85)); dot(ctx, 0, 0, r*0.75, r*0.75, '#ffffff', rgb(c, 1), r*0.2); }),
  };

  // ══════════ attack patterns (each returns a move; `this.c` is the foe's colour) ══════════
  const volley = (shape, o = {}) => function(ctx, G, p, hp){ const s = G.sc, n = o.n || 5, st = o.st ?? 0.025, arc = o.arc ?? 60, lob = (o.lob || 0)*s, size = (o.size || 18)*s;
    for (let i = 0; i < n; i++) { const d = i*st, k = eIn(seg(p, d, hp + d)); if (k <= 0 || k >= 1) continue; const lift = (i - (n - 1)/2)*arc*s - lob, x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) + Math.sin(PI*k)*lift;
      const an = Math.atan2(G.ty - G.sy + Math.cos(PI*k)*PI*lift, G.tx - G.sx); if (o.glow) lit(ctx, () => glowDot(ctx, x, y, size*2.1, this.c, 0.55)); shape(ctx, x, y, size, an + (o.spin || 0)*k*TAU, 1, i); }
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), (o.imp || 58)*s, this.c); };
  const rain = (shape, o = {}) => function(ctx, G, p, hp){ const s = G.sc, n = o.n || 9, size = (o.size || 18)*s;
    for (let i = 0; i < n; i++) { const d = i*0.016, k = eIn(seg(p, d, hp + d)); if (k <= 0 || k >= 1) continue; const x = G.tx + (rnd(i) - 0.5)*(o.w || 230)*s, y = lerp(G.floorY - (o.h || 350)*s, G.ty + (rnd(i + 5) - 0.3)*80*s, k);
      lit(ctx, () => glowDot(ctx, x, y, size*2, this.c, 0.45)); shape(ctx, x, y, size*(0.75 + rnd(i + 9)*0.5), PI/2 + (o.spin ? p*o.spin*TAU + i : 0), 1, i); }
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), (o.imp || 108)*s, this.c); if (o.cracks) cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 180*s, this.c, fade(p, 0.55)); };
  const erupt = (shape, o = {}) => function(ctx, G, p, hp){ const s = G.sc, n = o.n || 7;
    for (let i = 0; i < n; i++) { const u = i - (n - 1)/2, k = eOut(seg(p, hp*0.55 + Math.abs(u)*0.025, hp + 0.08 + Math.abs(u)*0.025)), a = fade(p, 0.66); if (k <= 0 || a <= 0) continue;
      const h = (o.size || 62)*s*(1 - Math.abs(u)*0.09)*(0.75 + rnd(i + 3)*0.45)*k, x = G.tx + u*(o.w || 230)*s/n; lit(ctx, () => glowDot(ctx, x, G.floorY - h*0.5, h, this.c, 0.4*a)); shape(ctx, x, G.floorY - h*0.5, h*0.62, -PI/2 + u*0.15, a, i); }
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), (o.imp || 70)*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp*0.6, hp + 0.15)), 170*s, this.c, fade(p, 0.55)); };
  const rings = (c, o = {}) => function(ctx, G, p, hp){ const s = G.sc; lit(ctx, () => { for (let i = 0; i < (o.n || 4); i++) { const k = seg(p, i*0.05, hp + i*0.07); if (k <= 0 || k >= 1) continue; const x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k);
        ctx.strokeStyle = rgb(c || this.c, 0.92*(1 - k*0.4)); ctx.lineWidth = 4.5*s; ctx.beginPath(); ctx.ellipse(x, y, (12 + k*34)*s, (20 + k*56)*s, 0, 0, TAU); ctx.stroke(); } });
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), (o.imp || 70)*s, c || this.c); };
  const swirl = (shape, o = {}) => function(ctx, G, p, hp){ const s = G.sc, n = o.n || 20, al = seg(p, 0, 0.14)*fade(p, 0.62), close = eIn(seg(p, 0.02, hp)), burst = eOut(seg(p, hp, 1));
    for (let i = 0; i < n; i++) { const an = i/n*TAU*2 + p*(o.turn || 7), R_ = (lerp(o.r0 || 220, 36, close) + burst*(110 + rnd(i)*120))*s; shape(ctx, G.tx + Math.cos(an)*R_, G.ty + Math.sin(an)*R_*0.7, (o.size || 14)*s*(0.8 + rnd(i + 3)*0.5), an + PI/2, al, i); }
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), (o.imp || 112)*s, this.c); fx(ctx, G.tx, G.ty, seg(p, hp, 1), 16, 170*s, this.c, 5*s, 30*s); };
  const slash = (c, o = {}) => function(ctx, G, p, hp, n){ const s = G.sc, t = eOut(seg(p, hp*0.55, hp*1.35)), al = fade(p, 0.5), dir = (n || 0) % 2 ? 1 : -1, m = o.n || 3;
    if (t > 0) for (let i = 0; i < m; i++) { const u = i - (m - 1)/2; crescent(ctx, G.tx + dir*44*s + u*23*s*dir, G.ty - 52*s + u*18*s, (o.r || 84)*s, PI/2 - dir*0.15, PI/2 - dir*0.15 + dir*1.65*t, (o.w || 14)*s, c || this.c, al); }
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.4), (o.imp || 58)*s, c || this.c); };
  const wave = (c, hi = '245,252,255') => function(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.04, hp)), al = seg(p, 0, 0.12)*(1 - seg(p, hp + 0.06, hp + 0.3)), x = lerp(G.sx, G.tx - 20*s, k);
    if (al > 0) for (let i = 0; i < 3; i++) crescent(ctx, x + i*36*s, G.floorY, (180 - i*34)*s, -0.1, -PI*0.86, (56 - i*12)*s, i === 1 ? hi : c, al*(1 - i*0.2));
    const t = seg(p, hp, 0.95), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 70*s*up, c, up*0.8); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 125*s, c); };
  const beams = (from, shape, o = {}) => function(ctx, G, p, hp){ const s = G.sc, grow = eOut(seg(p, 0.02, hp*0.8)), al = seg(p, 0, 0.14)*(1 - seg(p, hp + 0.1, hp + 0.34)), go = eIn(seg(p, hp*0.55, hp));
    if (al > 0) for (let i = 0; i < from.length; i++) { const x = G.tx + from[i][0]*s*grow, y = G.ty + from[i][1]*s*grow; if (go > 0) lit(ctx, () => path(ctx, [[x, y], [lerp(x, G.tx, go), lerp(y, G.ty, go)]], i % 2 ? this.c : (o.c2 || '255,235,180'), 5*s, al)); shape(ctx, x, y, (o.size || 20)*s, Math.atan2(G.ty - y, G.tx - x), al, i); }
    impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 120*s, this.c); sigil(ctx, G.tx, G.floorY, 150*s*eOut(seg(p, hp, hp + 0.25)), p*3, this.c, fade(p, 0.6)); };
  const burst = (c) => function(ctx, G, p, hp){ const s = G.sc, col = c || this.c, t = seg(p, hp, 0.94), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 84*s*up, col, up);
    sigil(ctx, G.tx, G.floorY, 165*s*eOut(seg(p, hp, hp + 0.25)), p*3, col, fade(p, 0.6)); fx(ctx, G.tx, G.ty, seg(p, hp, 1), 18, 190*s, col, 5*s, 40*s); };
  const both = (...f) => function(...a){ for (const g of f) g.apply(this, a); };
  const def = (id, c, move, a, b) => Q.define(id, { c, move, a, b });
  R.foeMake = { SH, volley, rain, erupt, rings, swirl, slash, wave, beams, burst, both, def, at, dot };

  // ══════════ drawing helpers ══════════
  const X = R.extra, K = R.bossKit, { part, put, glow, motes, F, O, L, grad, M, limb, feather, ell } = K;
  const live = (ctx, S, f) => { ctx.save(); ctx.scale(S, S); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; f(ctx); ctx.restore(); };      // draw in units, moving parts
  const shade = (ctx, S, rx, a = 0.34) => { ctx.fillStyle = `rgba(12,8,30,${a})`; ell(ctx, S, 0, 0.02, rx, rx*0.22); ctx.fill(); };
  const eye = (c, x, y, r, iris) => { O(c, x, y, r, r*1.2, '#2a1a3a'); O(c, x, y + r*0.15, r*0.72, r*0.8, iris); O(c, x - r*0.3, y - r*0.4, r*0.34, r*0.34, '#ffffff'); O(c, x + r*0.3, y + r*0.45, r*0.16, r*0.16, 'rgba(255,255,255,0.8)'); };
  const blush = (c, x, y) => O(c, x, y, 0.05, 0.028, 'rgba(255,100,130,0.5)');
  const smile = (c, x, y, w, col = '#4a2430') => L(c, [[x - w, y], [x, y + w*1.15, x + w, y]], col, 0.018);
  R.foeDraw = { live, shade, eye, blush, smile };

  // ═══════════ Lv 5 · Honey Jar Imp — a clay jar that walked off a village stall ═══════════
  function jarBody(c){ const ln = '#5a2a12', clay = grad(c, -0.44, 0, 0.44, 0, ['#c8743a', '#f0ac68', '#d88648', '#8a4420']);
    for (const k of [-1, 1]) { L(c, [[k*0.26, -0.7], [k*0.6, -0.7, k*0.43, -0.48]], ln, 0.09); L(c, [[k*0.26, -0.7], [k*0.6, -0.7, k*0.43, -0.48]], '#d88648', 0.05); }
    F(c, [[-0.2, -0.08], [-0.5, -0.18, -0.46, -0.44], [-0.43, -0.66, -0.2, -0.73], [0.2, -0.73], [0.43, -0.66, 0.46, -0.44], [0.5, -0.18, 0.2, -0.08]], clay, ln, 0.022);
    F(c, [[-0.455, -0.36], [0, -0.28, 0.455, -0.36], [0.45, -0.22], [0, -0.13, -0.45, -0.22]], '#3f6fd0', '#1c2c70', 0.014); for (let i = 0; i < 5; i++) { const x = -0.3 + i*0.15, y = -0.215 + (1 - Math.abs(i - 2)/2)*0.022; F(c, [[x, y - 0.04], [x + 0.03, y], [x, y + 0.04], [x - 0.03, y]], '#ffe08a'); }
    O(c, 0, -0.76, 0.27, 0.075, '#f0ac68', ln, 0.02); O(c, 0, -0.765, 0.19, 0.045, '#8a4a08');
    F(c, [[-0.23, -0.79], [0.23, -0.79], [0.23, -0.72], [0.17, -0.57, 0.13, -0.69], [0.06, -0.69], [0.02, -0.65, -0.02, -0.69], [-0.14, -0.69], [-0.18, -0.55, -0.23, -0.7]], grad(c, 0, -0.8, 0, -0.56, ['#ffe27a', '#f0a818', '#d07808']), '#8a5008', 0.014);
    for (const x of [-0.19, 0.04]) eye(c, x, -0.52, 0.058, '#c87820'); blush(c, -0.29, -0.43); blush(c, 0.14, -0.43); smile(c, -0.075, -0.44, 0.06);
    L(c, [[0.33, -0.64], [0.41, -0.54, 0.39, -0.42]], 'rgba(255,240,210,0.7)', 0.03); }
  function jarLid(c){ const ln = '#5a1420'; F(c, [[-0.26, 0], [-0.24, -0.2, 0, -0.22], [0.24, -0.2, 0.26, 0], [0.17, 0.06], [0.09, 0.01], [0, 0.07], [-0.09, 0.01], [-0.17, 0.06]], grad(c, -0.2, -0.2, 0.2, 0.05, ['#ff8a8a', '#d83850', '#8a1c34']), ln, 0.018);
    for (const [x, y] of [[-0.13, -0.09], [0.03, -0.14], [0.14, -0.06], [-0.02, -0.04]]) O(c, x, y, 0.022, 0.022, '#fff4e0'); L(c, [[-0.23, -0.02], [0, 0.03, 0.23, -0.02]], '#f0c860', 0.028); O(c, 0, -0.23, 0.055, 0.04, '#c89048', '#5a3208', 0.012); }
  X.hm_honey = (ctx, S, time) => { const up = Math.abs(Math.sin(time*2.8))*0.09, wob = Math.sin(time*2.8)*0.05;
    shade(ctx, S, 0.46 - up);
    live(ctx, S, c => { for (const k of [-1, 1]) { const fy = -0.05 - (k > 0 ? up*0.5 : up*0.8); limb(c, [[k*0.14, -0.12 - up], [k*0.17, fy]], 0.08, '#8a4420'); O(c, k*0.17 - 0.04, fy, 0.11, 0.065, '#5a3218', '#2a1208', 0.016); } });
    ctx.save(); ctx.translate(0, -up*S); ctx.rotate(wob);
    put(ctx, part('honey-jar', S, [-0.62, -0.86, 0.62, -0.04], jarBody, { lw: 0.012 }), S);
    put(ctx, part('honey-lid', S, [-0.3, -0.3, 0.3, 0.1], jarLid, { lw: 0.012 }), S, 0.05 + Math.sin(time*2.8)*0.02, -0.82 - up*0.25, 0.14 + wob);
    live(ctx, S, c => { const a = -0.5 + Math.sin(time*3)*0.25, hx = -0.62, hy = -0.5 + Math.sin(time*3)*0.04; limb(c, [[-0.42, -0.36], [-0.58, -0.34], [hx, hy]], 0.075, '#d88648');
      c.save(); c.translate(hx, hy); c.rotate(a); limb(c, [[0, 0.06], [0, -0.3]], 0.045, '#e8b870'); for (let i = 0; i < 4; i++) O(c, 0, -0.32 - i*0.05, 0.095 - Math.abs(i - 1.5)*0.016, 0.036, '#f0b020', '#6a4008', 0.012); c.restore(); O(c, hx, hy, 0.055, 0.055, '#f0ac68', '#5a2a12', 0.014);
      const t = (time*0.8) % 1; O(c, hx - 0.19, hy - 0.3 + t*t*0.8, 0.028, 0.045*(1 - t*0.3), `rgba(255,190,40,${1 - t})`); });
    ctx.restore(); motes(ctx, S, time, '255,210,90', 7, 0.6, 1.3);
  };
  def('hm_honey', '255,190,60', 'cast', volley(SH.drop('#ffc028', '#8a5008'), { n: 5, lob: 90, arc: 26, size: 17 }), both(rain(SH.drop('#ffc028', '#8a5008'), { n: 13, size: 20 }), wave('255,180,40', '255,240,170')));

  // ═══════════ Lv 5 ELITE · Sky Whale — carries a whole cottage on its back ═══════════
  function whaleBody(c){ const ln = '#1c3470';
    const shape = () => { c.beginPath(); c.moveTo(-1.16, -1.0); c.bezierCurveTo(-1.2, -1.5, -0.6, -1.62, -0.1, -1.6); c.bezierCurveTo(0.4, -1.58, 0.72, -1.36, 1.08, -1.22); c.lineTo(1.08, -1.08); c.bezierCurveTo(0.7, -1.0, 0.45, -0.66, -0.15, -0.58); c.bezierCurveTo(-0.75, -0.52, -1.14, -0.7, -1.16, -1.0); c.closePath(); };
    shape(); c.fillStyle = grad(c, 0, -1.62, 0, -0.55, ['#4a7ce0', '#6aa4f4', '#a8d0ff']); c.fill();
    c.save(); shape(); c.clip(); F(c, [[-1.25, -0.9], [-0.4, -0.98, 0.3, -0.9], [0.8, -0.96, 1.1, -1.15], [1.15, -0.4], [-1.25, -0.4]], grad(c, 0, -0.98, 0, -0.55, ['#ffffff', '#cfdcf8'])); for (let i = 0; i < 4; i++) L(c, [[-1.05 + i*0.06, -0.84 + i*0.085], [-0.4, -0.72 + i*0.07, 0.45 - i*0.08, -0.82 + i*0.08]], 'rgba(100,130,200,0.55)', 0.016);
    for (const [x, y, r] of [[-0.35, -1.42, 0.05], [0.2, -1.34, 0.035], [0.42, -1.2, 0.05], [-0.62, -1.36, 0.03], [0.62, -1.24, 0.03]]) O(c, x, y, r, r*0.8, 'rgba(255,255,255,0.45)'); c.restore();
    shape(); c.strokeStyle = ln; c.lineWidth = 0.026; c.stroke();
    L(c, [[-1.15, -0.96], [-0.86, -0.82, -0.52, -0.92]], ln, 0.022); eye(c, -0.76, -1.09, 0.085, '#2a80d8'); L(c, [[-0.87, -1.25], [-0.76, -1.3, -0.64, -1.23]], ln, 0.022); blush(c, -0.6, -1.0); }
  function whaleHome(c){ const ln = '#2c2040';
    F(c, [[-0.66, -1.52], [-0.45, -1.74, -0.14, -1.68], [0.1, -1.78, 0.34, -1.68], [0.54, -1.66, 0.6, -1.42], [0.2, -1.55, -0.2, -1.54], [-0.5, -1.56, -0.66, -1.52]], grad(c, 0, -1.76, 0, -1.48, ['#b0e870', '#62b050', '#3a7440']), '#24482c', 0.018);
    F(c, [[-0.4, -1.66], [-0.4, -2.03], [0.0, -2.03], [0.0, -1.68]], grad(c, -0.4, 0, 0, 0, ['#fff4dc', '#e8d0a8']), ln, 0.018);
    c.fillStyle = '#c05858'; c.fillRect(-0.08, -2.36, 0.075, 0.18); c.strokeStyle = ln; c.lineWidth = 0.014; c.strokeRect(-0.08, -2.36, 0.075, 0.18);
    F(c, [[-0.49, -2.0], [-0.2, -2.33], [0.09, -2.0], [0.0, -2.03], [-0.4, -2.03]], grad(c, -0.45, -2.3, 0.05, -2.0, ['#ff8a70', '#d84850', '#902c40']), ln, 0.018);
    F(c, [[-0.34, -1.68], [-0.34, -1.83, -0.28, -1.86], [-0.22, -1.83, -0.22, -1.68]], '#8a5428', ln, 0.012); O(c, -0.11, -1.87, 0.058, 0.058, '#ffe070', ln, 0.014); L(c, [[-0.11, -1.93], [-0.11, -1.81]], ln, 0.01); L(c, [[-0.17, -1.87], [-0.05, -1.87]], ln, 0.01);
    limb(c, [[0.3, -1.66], [0.31, -1.9]], 0.05, '#8a5c34'); for (const [x, y, r] of [[0.22, -1.96, 0.13], [0.4, -1.97, 0.12], [0.31, -2.1, 0.14]]) O(c, x, y, r, r, grad(c, x - r, y - r, x + r, y + r, ['#c8f47c', '#5cae4c']), '#2a5a30', 0.016); for (const [x, y] of [[0.24, -2.02], [0.38, -2.1], [0.4, -1.94]]) O(c, x, y, 0.022, 0.022, '#ff9ab8'); }
  function whaleTail(c){ F(c, [[0, 0.07], [0.18, 0.04, 0.3, -0.12], [0.42, -0.42, 0.62, -0.4], [0.56, -0.18, 0.4, -0.02], [0.56, 0.06, 0.64, 0.26], [0.4, 0.28, 0.26, 0.08], [0.16, -0.06, 0, -0.07]], grad(c, 0, -0.4, 0.6, 0.26, ['#6aa4f4', '#3a68c8']), '#1c3470', 0.022); }
  function whaleFin(c){ F(c, [[0, -0.07], [0.36, -0.02, 0.56, 0.34], [0.32, 0.4, 0.06, 0.16], [-0.06, 0.05, 0, -0.07]], grad(c, 0, -0.05, 0.5, 0.35, ['#6aa4f4', '#3a68c8']), '#1c3470', 0.022); for (const k of [0.1, 0.19]) L(c, [[0.08, k - 0.06], [0.3, k + 0.02, 0.45, k + 0.14]], 'rgba(255,255,255,0.4)', 0.012); }
  X.he_whale = (ctx, S0, time) => { const S = S0*0.88, bob = Math.sin(time*1.1)*0.07;
    shade(ctx, S, 0.82, 0.24);
    live(ctx, S, c => { for (const [x, y, r] of [[-0.6, -0.3, 0.19], [-0.35, -0.26, 0.24], [-0.05, -0.32, 0.17], [0.55, -0.34, 0.16], [0.75, -0.3, 0.2]]) O(c, x + Math.sin(time*0.8 + x*4)*0.05, y + bob*0.4, r, r*0.55, 'rgba(235,242,255,0.55)'); });
    ctx.save(); ctx.translate(0, bob*S);
    glow(ctx, S, 0, -1.2, 1.5, '140,190,255', 0.24);
    put(ctx, part('whale-tail', S, [-0.04, -0.46, 0.68, 0.32], whaleTail, { lw: 0.012 }), S, 1.04, -1.15, Math.sin(time*1.8)*0.2);
    put(ctx, part('whale-body', S, [-1.22, -1.66, 1.12, -0.5], whaleBody, { lw: 0.012 }), S);
    put(ctx, part('whale-home', S, [-0.7, -2.4, 0.64, -1.38], whaleHome, { lw: 0.012 }), S);
    put(ctx, part('whale-fin', S, [-0.08, -0.12, 0.6, 0.44], whaleFin, { lw: 0.012 }), S, -0.24, -0.84, Math.sin(time*1.8 + 1)*0.24);
    live(ctx, S, c => { for (let i = 0; i < 3; i++) { const t = (time*0.45 + i/3) % 1; O(c, -0.04 + t*0.3, -2.38 - t*0.45, 0.04 + t*0.07, 0.04 + t*0.06, `rgba(240,244,255,${(1 - t)*0.7})`); }
      for (let i = 0; i < 9; i++) { const t = (time*0.8 + i/9) % 1, k = (i - 4)/4; O(c, -0.84 + k*t*0.3, -1.52 - Math.sin(t*PI*0.8)*0.5 + Math.abs(k)*t*0.2, 0.025, 0.042, `rgba(200,236,255,${1 - t})`); } });
    motes(ctx, S, time, '190,225,255', 12, 1.2, 2.4);
    ctx.restore();
  };
  def('he_whale', '110,180,255', 'slam', volley(SH.bubble('170,220,255'), { n: 6, arc: 44, size: 20, glow: 1 }), both(erupt(SH.drop('#7ac8ff', '#1c5090'), { n: 5, size: 112, w: 270 }), rings('120,190,255', { n: 6 }), burst()));

  // ═══════════ Lv 6 · Treasure Mimic — the market chest that bites ═══════════
  function chestBase(c){ const ln = '#2c1408', wood = grad(c, 0, -0.5, 0, -0.06, ['#b87438', '#8a4c1c', '#5c2e10']), gold = M(c, 'gold', -0.5, 0.5);
    F(c, [[-0.46, -0.52], [0.46, -0.52], [0.43, -0.08], [-0.43, -0.08]], wood, ln, 0.024); for (const y of [-0.37, -0.22]) L(c, [[-0.44, y], [0.44, y]], 'rgba(40,16,4,0.6)', 0.012);
    for (const x of [-0.33, 0.27]) F(c, [[x, -0.52], [x + 0.09, -0.52], [x + 0.085, -0.08], [x + 0.005, -0.08]], gold, '#3a2408', 0.012);
    F(c, [[-0.48, -0.56], [0.48, -0.56], [0.47, -0.47], [-0.47, -0.47]], gold, '#3a2408', 0.014); F(c, [[-0.11, -0.42], [0.07, -0.42], [0.06, -0.24], [-0.02, -0.18], [-0.1, -0.24]], gold, '#3a2408', 0.014); O(c, -0.02, -0.33, 0.028, 0.028, '#1a0c04'); c.fillStyle = '#1a0c04'; c.fillRect(-0.033, -0.32, 0.026, 0.08);
    for (let i = 0; i < 6; i++) { const x = -0.4 + i*0.15; F(c, [[x, -0.555], [x + 0.055, -0.68], [x + 0.11, -0.555]], '#fffdf0', '#5a4a30', 0.01); } }
  function chestLid(c){ const ln = '#2c1408', gold = M(c, 'gold', -0.96, 0);      // hinge at (0,0), the lid reaches left
    F(c, [[-0.95, 0], [-0.97, -0.32, -0.6, -0.36], [-0.2, -0.38, 0.02, -0.2], [0.02, 0]], grad(c, 0, -0.36, 0, 0, ['#c88444', '#8a4c1c', '#6a3614']), ln, 0.024);
    for (const x of [-0.82, -0.23]) F(c, [[x, -0.31], [x + 0.09, -0.33], [x + 0.09, 0], [x, 0]], gold, '#3a2408', 0.012);
    F(c, [[-0.97, -0.05], [0.03, -0.05], [0.02, 0.035], [-0.96, 0.035]], gold, '#3a2408', 0.014);
    for (let i = 0; i < 6; i++) { const x = -0.9 + i*0.15; F(c, [[x, 0.03], [x + 0.055, 0.15], [x + 0.11, 0.03]], '#fffdf0', '#5a4a30', 0.01); } }
  X.hm_mimic = (ctx, S, time) => { const chomp = Math.pow(Math.max(0, Math.sin(time*2.3)), 3), open = 0.56 - chomp*0.34, hop = Math.abs(Math.sin(time*2.3))*0.04;
    shade(ctx, S, 0.62);
    live(ctx, S, c => { for (const [x, y, r] of [[-0.66, -0.03, 0.07], [0.6, -0.05, 0.06], [0.68, 0.01, 0.075], [-0.55, 0.03, 0.055]]) { O(c, x, y, r, r*0.45, '#f4c448', '#6a4408', 0.016); O(c, x - 0.015, y - 0.008, r*0.45, r*0.2, '#fff0a8'); }
      for (const x of [-0.32, 0.3]) O(c, x, -0.04, 0.12, 0.065, '#5c2e10', '#2c1408', 0.018); });
    ctx.save(); ctx.translate(0, -hop*S);
    live(ctx, S, c => { const a = open; F(c, [[-0.46, -0.52], [0.47, -0.53], [0.47 - 0.92*Math.cos(a), -0.53 - 0.92*Math.sin(a)]], '#1c0a22'); for (const x of [-0.14, 0.14]) { O(c, x, -0.66, 0.065, 0.075*(1 - chomp*0.6), '#ffe040'); O(c, x - 0.012, -0.66, 0.022, 0.05*(1 - chomp*0.6), '#5a1408'); } });
    put(ctx, part('mimic-base', S, [-0.52, -0.72, 0.52, -0.04], chestBase, { lw: 0.012 }), S);
    put(ctx, part('mimic-lid', S, [-1.02, -0.42, 0.08, 0.18], chestLid, { lw: 0.012 }), S, 0.47, -0.55, open);
    live(ctx, S, c => { const w = Math.sin(time*4)*0.05; F(c, [[-0.24, -0.58], [-0.6, -0.62, -0.66, -0.36 + w], [-0.7, -0.14 + w, -0.54, -0.16 + w], [-0.5, -0.38, -0.34, -0.42], [-0.18, -0.46, -0.12, -0.55]], '#e8689c', '#6a1c48', 0.022); L(c, [[-0.2, -0.54], [-0.54, -0.52, -0.58, -0.22 + w]], 'rgba(130,30,80,0.6)', 0.014); });
    ctx.restore(); motes(ctx, S, time, '255,224,120', 9, 0.7, 1.3);
  };
  def('hm_mimic', '255,205,80', 'slam', volley(SH.coin, { n: 7, arc: 36, size: 14, st: 0.018, spin: 2 }), both(rain(SH.coin, { n: 18, size: 17 }), slash('255,240,200', { n: 2, r: 100, w: 20 })));

  // ═══════════ Lv 6 ELITE · Golden Scales — weighs every visitor ═══════════
  function scaleCore(c){ const gold = M(c, 'gold', -0.3, 0.3), ln = '#3a2408';
    F(c, [[-0.28, -0.36], [0, -0.52, 0.28, -0.36], [0.16, -0.3], [0, -0.16], [-0.16, -0.3]], gold, ln, 0.018);
    F(c, [[-0.055, -0.46], [-0.04, -1.9], [0.04, -1.9], [0.055, -0.46]], gold, ln, 0.018); for (const y of [-0.62, -1.0, -1.38]) O(c, 0, y, 0.095, 0.05, gold, ln, 0.014);
    F(c, [[-0.15, -1.66], [0.15, -1.66], [0.12, -0.96], [0, -0.86], [-0.12, -0.96]], grad(c, -0.15, 0, 0.15, 0, ['#5a8ae8', '#2c4cb0', '#182878']), '#101c50', 0.016); L(c, [[0, -1.56], [0, -1.05]], '#ffe08a', 0.022); for (const y of [-1.45, -1.2]) F(c, [[0, y - 0.07], [0.055, y], [0, y + 0.07], [-0.055, y]], '#ffe08a'); }
  function scaleEye(c){ const gold = M(c, 'gold', -0.3, 0.3); for (let i = 0; i < 12; i++) { const a = i/12*TAU; F(c, [[Math.cos(a - 0.17)*0.23, Math.sin(a - 0.17)*0.23], [Math.cos(a)*(i % 2 ? 0.32 : 0.39), Math.sin(a)*(i % 2 ? 0.32 : 0.39)], [Math.cos(a + 0.17)*0.23, Math.sin(a + 0.17)*0.23]], gold, '#3a2408', 0.012); }
    O(c, 0, 0, 0.26, 0.26, gold, '#3a2408', 0.02); F(c, [[-0.2, 0], [0, -0.19, 0.2, 0], [0, 0.19, -0.2, 0]], '#ffffff', '#3a2408', 0.016); O(c, -0.02, 0, 0.1, 0.11, '#2a90e8', '#10306a', 0.012); O(c, -0.02, 0, 0.046, 0.06, '#0a1440'); O(c, -0.055, -0.045, 0.028, 0.028, '#ffffff'); }
  function scaleWing(c){ for (let i = 4; i >= 0; i--) feather(c, i*0.02, i*0.035, -0.66 + i*0.27, 0.62 - i*0.07, 0.15, grad(c, 0, 0, 0.6, 0, ['#ffffff', '#f4ecd0', '#e8c870']), '#8a6a28'); }
  X.he_scales = (ctx, S0, time) => { const S = S0*0.9, bob = Math.sin(time*1.4)*0.05, tilt = Math.sin(time*0.9)*0.13;
    shade(ctx, S, 0.5, 0.24);
    ctx.save(); ctx.translate(0, bob*S);
    glow(ctx, S, 0, -1.7, 1.25, '255,220,140', 0.26);
    const w = part('scale-wing', S, [-0.08, -0.52, 0.68, 0.34], scaleWing, { lw: 0.012 }), flap = Math.sin(time*2.6)*0.2; put(ctx, w, S, 0.14, -2.1, -0.15 - flap); put(ctx, w, S, -0.14, -2.1, 0.15 + flap, -1, 1);
    put(ctx, part('scale-core', S, [-0.32, -1.94, 0.32, -0.12], scaleCore, { lw: 0.012 }), S);
    live(ctx, S, c => { const ends = [-1, 1].map(k => [k*0.82*Math.cos(tilt), -1.76 + k*0.82*Math.sin(tilt)]);
      limb(c, [ends[0], [0, -1.8], ends[1]], 0.07, '#e8b848', 'rgba(255,250,210,0.8)');
      ends.forEach(([x, y], i) => { O(c, x, y, 0.06, 0.06, '#ffe79a', '#3a2408', 0.018); const py = y + 0.68; for (const dx of [-0.25, 0.25]) L(c, [[x, y], [x + dx, py]], '#d8a838', 0.018); L(c, [[x, y], [x, py - 0.02]], 'rgba(216,168,56,0.5)', 0.012);
        if (i === 0) { O(c, x, py - 0.12, 0.11, 0.11, '#ff6a80', '#6a1430', 0.018); O(c, x - 0.035, py - 0.155, 0.03, 0.03, '#ffffff'); } else { c.save(); c.translate(x - 0.19, py - 0.05); c.rotate(-0.2); feather(c, 0, 0, 0, 0.42, 0.15, '#ffffff', '#8a90b8'); c.restore(); }
        F(c, [[x - 0.29, py], [x + 0.29, py], [x + 0.2, py + 0.11, x, py + 0.12], [x - 0.2, py + 0.11, x - 0.29, py]], M(c, 'gold', x - 0.3, x + 0.3), '#3a2408', 0.02); }); });
    put(ctx, part('scale-eye', S, [-0.42, -0.42, 0.42, 0.42], scaleEye, { lw: 0.012 }), S, 0, -2.08);
    live(ctx, S, c => { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,230,150,0.8)'; c.lineWidth = 0.022; c.beginPath(); c.ellipse(0, -2.56, 0.26, 0.07, 0, 0, TAU); c.stroke(); });
    motes(ctx, S, time, '255,232,160', 10, 1.0, 2.4);
    ctx.restore();
  };
  def('he_scales', '255,220,120', 'cast', volley(SH.orb('255,210,110'), { n: 2, arc: 150, st: 0.05, size: 17 }), both(beams([[-190, -120], [190, -120], [0, -230], [-150, 70], [150, 70]], SH.orb('255,210,110'), { size: 15 }), burst()));

  // ═══════════ Lv 10 · Cloud Octopus ═══════════
  function octoHead(c){ const ln = '#5a4a90';
    F(c, [[-0.36, 0.1], [-0.46, -0.16, -0.32, -0.36], [-0.16, -0.54, 0.08, -0.5], [0.4, -0.44, 0.42, -0.1], [0.42, 0.14, 0.26, 0.2], [0, 0.26, -0.22, 0.2]], grad(c, -0.3, -0.45, 0.3, 0.25, ['#ffffff', '#e4d8ff', '#a890e0']), ln, 0.022);
    for (const [x, y, r] of [[-0.05, -0.5, 0.11], [0.11, -0.52, 0.085], [-0.17, -0.46, 0.075]]) O(c, x, y, r, r, '#ffffff', 'rgba(90,74,144,0.5)', 0.012);
    for (const x of [-0.22, 0.04]) eye(c, x, -0.07, 0.082, '#7a58d8'); blush(c, -0.34, 0.06); blush(c, 0.18, 0.06); O(c, -0.09, 0.09, 0.035, 0.042, '#8a3870', ln, 0.012);
    for (const [x, y, r] of [[0.2, -0.3, 0.05], [0.3, -0.18, 0.032]]) O(c, x, y, r, r, 'rgba(255,255,255,0.75)'); }
  X.hm_octo = (ctx, S, time) => { const hov = 0.72 + Math.sin(time*1.8)*0.07;
    shade(ctx, S, 0.46, 0.25); glow(ctx, S, 0, -hov, 0.85, '190,160,255', 0.3);
    const arm = (c, i, back) => { const side = i - 2.5, ph = time*2.4 + i*1.3, bx = side*0.11, by = -hov + 0.12, mx = side*0.23 + Math.sin(ph)*0.09, my = -hov + 0.4 + Math.cos(ph)*0.04, ex = side*0.3 + Math.sin(ph + 1)*0.12, ey = -0.1 + Math.cos(ph + 1)*0.06 - (hov - 0.72), curl = side < 0 ? -1 : 1;
      const pts = [[bx, by], [mx, my, ex, ey], [ex + curl*0.12, ey + 0.1, ex + curl*0.15, ey - 0.03]]; limb(c, pts, back ? 0.085 : 0.11, back ? '#a890e0' : '#cdbcf8'); if (!back) for (const t of [0.35, 0.62, 0.86]) { const u = 1 - t, x = u*u*bx + 2*u*t*mx + t*t*ex, y = u*u*by + 2*u*t*my + t*t*ey; O(c, x, y + 0.015, 0.022, 0.018, '#ffd0ec'); } };
    live(ctx, S, c => { for (const i of [1, 4]) arm(c, i, true); for (const i of [0, 2, 3, 5]) arm(c, i, false); });
    put(ctx, part('octo-head', S, [-0.5, -0.66, 0.48, 0.3], octoHead, { lw: 0.012 }), S, 0, -hov, Math.sin(time*1.2)*0.06);
    motes(ctx, S, time, '220,205,255', 8, 0.7, 1.5);
  };
  def('hm_octo', '180,150,255', 'cast', volley(SH.bubble('205,180,255'), { n: 6, arc: 40, size: 17, glow: 1 }), both(swirl(SH.bubble('205,180,255'), { n: 18, size: 17, turn: 6 }), slash('200,170,255', { n: 4, r: 70, w: 16 })));

  // ═══════════ Lv 10 · Star Snail ═══════════
  function snailBody(c){ const ln = '#1c6458';
    F(c, [[-0.7, -0.36], [-0.68, -0.62, -0.46, -0.62], [-0.24, -0.6, -0.22, -0.34], [0.1, -0.24], [0.5, -0.2, 0.76, -0.02], [0.3, 0.02, -0.3, 0.01], [-0.66, 0, -0.7, -0.36]], grad(c, 0, -0.62, 0, 0, ['#e8fff4', '#a8ecd4', '#5cc0a8']), ln, 0.022);
    for (const x of [-0.56, -0.37]) eye(c, x, -0.39, 0.05, '#1c9078'); blush(c, -0.62, -0.28); blush(c, -0.29, -0.28); smile(c, -0.47, -0.27, 0.05);
    for (const [x, y] of [[-0.1, -0.1], [0.22, -0.07], [0.45, -0.06]]) O(c, x, y, 0.05, 0.022, 'rgba(255,255,255,0.55)'); }
  function snailShell(c){ const ln = '#181048';
    O(c, 0, 0, 0.43, 0.42, grad(c, -0.35, -0.38, 0.3, 0.4, ['#7aa0ff', '#4a3cc0', '#241868']), ln, 0.026);
    c.beginPath(); for (let i = 0; i <= 90; i++) { const t = i/90*TAU*2.5, r = 0.035 + t*0.024; const x = Math.cos(t + 1.2)*r + 0.01, y = Math.sin(t + 1.2)*r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = '#ffd868'; c.lineWidth = 0.034; c.stroke();
    for (const [x, y, r] of [[-0.24, -0.26, 0.065], [0.27, -0.2, 0.045], [0.22, 0.27, 0.055], [-0.31, 0.14, 0.038], [0.02, -0.35, 0.034]]) { const p = []; for (let i = 0; i < 10; i++) { const t = i/10*TAU - PI/2, q = i % 2 ? r*0.45 : r; p.push([x + Math.cos(t)*q, y + Math.sin(t)*q]); } F(c, p, '#fff4b0'); }
    L(c, [[-0.3, -0.18], [-0.2, -0.34, -0.02, -0.38]], 'rgba(255,255,255,0.6)', 0.028); }
  X.hm_snail = (ctx, S, time) => { const br = Math.sin(time*1.7)*0.02;
    shade(ctx, S, 0.78);
    live(ctx, S, c => { [[-0.6, -0.98, 0], [-0.36, -1.02, 1.6]].forEach(([tx, ty, ph]) => { const x = tx + Math.sin(time*2 + ph)*0.05, y = ty + br; limb(c, [[tx*0.35 - 0.33, -0.56], [tx - 0.02, -0.74, x, y]], 0.05, '#a8ecd4'); O(c, x, y, 0.085, 0.085, '#ffffff', '#1c6458', 0.02); O(c, x - 0.02, y + 0.005, 0.045, 0.052, '#1c3048'); O(c, x - 0.04, y - 0.02, 0.018, 0.018, '#ffffff'); }); });
    put(ctx, part('snail-body', S, [-0.76, -0.66, 0.8, 0.06], snailBody, { lw: 0.012 }), S, 0, 0);
    glow(ctx, S, 0.18, -0.58, 0.72, '150,150,255', 0.3 + 0.12*Math.sin(time*2.2));
    put(ctx, part('snail-shell', S, [-0.47, -0.46, 0.47, 0.46], snailShell, { lw: 0.012 }), S, 0.16, -0.57 + br*0.5, Math.sin(time*1.3)*0.04);
    live(ctx, S, c => { for (let i = 0; i < 4; i++) { const t = (time*0.35 + i/4) % 1, x = 0.66 + t*0.42, y = -0.03 - t*0.12, r = 0.05*Math.sin(t*PI); c.strokeStyle = `rgba(255,240,170,${1 - t})`; c.lineWidth = 0.016; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); } });
    motes(ctx, S, time, '255,236,160', 6, 0.6, 1.2);
  };
  def('hm_snail', '160,170,255', 'dash', volley(SH.star('#ffe878', '#8a6410'), { n: 3, arc: 70, size: 19, spin: 1.5, glow: 1 }), both(swirl(SH.star('#ffe878', '#8a6410'), { n: 20, size: 15 }), burst()));

  // ═══════════ Lv 10 ELITE · Rainbow Serpent ═══════════
  function serpHead(c){ const ln = '#3a1c58';
    [['#ff6a6a', -0.5], ['#ffb048', -0.22], ['#ffe860', 0.04], ['#60d878', 0.3], ['#58a8ff', 0.56]].forEach(([col, a], i) => feather(c, 0.08, -0.08 + i*0.035, a - 0.3, 0.56 - Math.abs(i - 1.5)*0.04, 0.13, col, ln));
    F(c, [[-0.5, 0.02], [-0.5, -0.16, -0.26, -0.2], [-0.06, -0.3, 0.14, -0.18], [0.26, -0.02, 0.14, 0.14], [-0.1, 0.18, -0.24, 0.1], [-0.46, 0.14, -0.5, 0.02]], grad(c, -0.4, -0.25, 0.2, 0.18, ['#c8fff0', '#60d8c8', '#2c8ab0']), ln, 0.022);
    F(c, [[-0.49, 0.04], [-0.3, 0.08, -0.08, 0.04], [-0.24, 0.12, -0.46, 0.11]], '#fff0d0', ln, 0.012);
    for (const k of [0, 1]) F(c, [[-0.02 + k*0.1, -0.22], [0.14 + k*0.14, -0.44, 0.26 + k*0.14, -0.4], [0.1 + k*0.1, -0.17]], M(c, 'gold', 0, 0.4), '#3a2408', 0.012);
    eye(c, -0.17, -0.07, 0.07, '#e84888'); L(c, [[-0.3, -0.19], [-0.17, -0.2, -0.05, -0.13]], ln, 0.024); O(c, -0.43, -0.05, 0.016, 0.012, ln); }
  X.he_serpent = (ctx, S0, time) => { const S = S0*0.94, sway = Math.sin(time*1.5)*0.09, hx = -0.42 + sway, hy = -1.82 + Math.sin(time*3)*0.035;
    shade(ctx, S, 0.86);
    glow(ctx, S, 0, -1.1, 1.3, '190,160,255', 0.22);
    live(ctx, S, c => { const rain = c.createLinearGradient(-0.8, -1.9, 0.9, 0); ['#60d8c8', '#58a8ff', '#a070ff', '#ff70b8', '#ff8a58', '#ffd048', '#70d870'].forEach((col, i, A) => rain.addColorStop(i/(A.length - 1), col));
      const tube = (draw, w) => { c.beginPath(); draw(); c.strokeStyle = '#2c1848'; c.lineWidth = w + 0.05; c.stroke(); c.strokeStyle = rain; c.lineWidth = w; c.stroke(); c.save(); c.translate(-w*0.12, -w*0.2); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = w*0.2; c.stroke(); c.restore(); };
      const half = (x, y, rx, ry, front) => () => c.ellipse(x, y, rx, ry, 0, front ? 0 : PI, front ? PI : TAU);
      tube(() => { c.moveTo(0.6, -0.3); c.bezierCurveTo(1.12, -0.22, 0.86, -0.72, 1.12 + Math.sin(time*2.2)*0.08, -0.86); }, 0.09);
      tube(half(0.14, -0.22, 0.66, 0.17, false), 0.23); tube(half(0.08, -0.5, 0.5, 0.15, false), 0.22);
      tube(() => { c.moveTo(0.54, -0.52); c.bezierCurveTo(0.84, -1.2, -0.36 + sway, -1.1, hx + 0.08, hy + 0.04); }, 0.21);
      tube(half(0.14, -0.22, 0.66, 0.17, true), 0.24); tube(half(0.08, -0.5, 0.5, 0.15, true), 0.23);
      for (let i = 0; i < 9; i++) { const t = i/9 + 0.08, u = 1 - t, x = u*u*u*0.54 + 3*u*u*t*0.84 + 3*u*t*t*(-0.36 + sway) + t*t*t*(hx + 0.08), y = u*u*u*-0.52 + 3*u*u*t*-1.2 + 3*u*t*t*-1.1 + t*t*t*(hy + 0.04); O(c, x, y, 0.045, 0.03, 'rgba(255,255,255,0.4)'); }
      for (let i = 0; i < 7; i++) O(c, -0.34 + i*0.16, -0.085 - Math.abs(i - 3)*-0.006, 0.042, 0.022, 'rgba(255,255,255,0.45)');
      if (Math.sin(time*2.1) > 0.3) { const tx = hx - 0.5, ty = hy + 0.06; L(c, [[tx, ty], [tx - 0.2, ty + 0.05]], '#ff4a78', 0.026); L(c, [[tx - 0.2, ty + 0.05], [tx - 0.29, ty]], '#ff4a78', 0.018); L(c, [[tx - 0.2, ty + 0.05], [tx - 0.28, ty + 0.12]], '#ff4a78', 0.018); } });
    put(ctx, part('serp-head', S, [-0.56, -0.56, 0.76, 0.34], serpHead, { lw: 0.012 }), S, hx, hy, -0.06 + sway*0.4);
    motes(ctx, S, time, '255,215,245', 12, 1.0, 2.2);
  };
  def('he_serpent', '200,140,255', 'dash', volley(SH.orb('255,130,200'), { n: 6, arc: 34, size: 11, st: 0.03 }), both(beams([[-200, -60], [-130, -170], [0, -225], [130, -170], [200, -60]], SH.petal('#ffd048', '#8a5010'), { c2: '120,220,255', size: 17 }), slash('255,160,220', { n: 3, r: 110, w: 19 })));

  // ═══════════ Lv 12 · Crystal Hedgehog ═══════════
  function hedgeSpines(c){ const cols = [['#d8fcff', '#58c8f0', '#2a5cb0'], ['#ffe4fa', '#f088d8', '#8a389c'], ['#ece4ff', '#a088f8', '#4a3ca8']];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 11 - row; i++) { const a = -PI*1.02 + (i + row*0.5)/10*PI*1.2, len = (row ? 0.44 : 0.56) + (i % 3)*0.05, x = Math.cos(a), y = Math.sin(a), col = cols[(i + row) % 3];
      F(c, [[x*0.2 - y*0.085, y*0.18 + x*0.085], [x*len*0.82 - y*0.06, y*len*0.74 + x*0.06], [x*len, y*len*0.9], [x*len*0.82 + y*0.045, y*len*0.74 - x*0.045], [x*0.2 + y*0.085, y*0.18 - x*0.085]], grad(c, x*0.15, y*0.15, x*len, y*len, col.slice().reverse()), '#241858', 0.016);
      L(c, [[x*0.26, y*0.23], [x*len*0.86, y*len*0.77]], 'rgba(255,255,255,0.75)', 0.012); } }
  function hedgeBody(c){ const ln = '#4a2818';
    O(c, 0.04, -0.3, 0.36, 0.27, grad(c, -0.2, -0.55, 0.2, -0.05, ['#d8a878', '#a06c44', '#6a4028']), ln, 0.022);
    F(c, [[-0.66, -0.26], [-0.5, -0.36, -0.38, -0.55], [-0.14, -0.6, 0.0, -0.4], [0.06, -0.16, -0.16, -0.07], [-0.42, -0.07, -0.66, -0.26]], grad(c, -0.6, -0.55, 0, -0.1, ['#fff6e4', '#ffe4c0', '#e8b888']), ln, 0.022);
    O(c, -0.66, -0.27, 0.052, 0.046, '#3a1c28'); O(c, -0.675, -0.285, 0.016, 0.014, '#ffffff'); eye(c, -0.39, -0.33, 0.06, '#a85828'); blush(c, -0.29, -0.23); smile(c, -0.51, -0.19, 0.045);
    O(c, -0.11, -0.52, 0.085, 0.095, '#c89064', ln, 0.018); O(c, -0.11, -0.51, 0.042, 0.052, '#f0a8b0'); }
  X.hm_hedge = (ctx, S, time) => { const br = Math.sin(time*2.1)*0.018;
    shade(ctx, S, 0.62);
    live(ctx, S, c => { for (const x of [-0.3, -0.08, 0.16, 0.34]) O(c, x, -0.045, 0.09, 0.058, x === -0.08 || x === 0.34 ? '#8a5838' : '#f0c8a0', '#4a2818', 0.018); });
    glow(ctx, S, 0.12, -0.55, 0.8, '160,200,255', 0.25 + 0.12*Math.sin(time*2.6));
    put(ctx, part('hedge-spine', S, [-0.66, -0.68, 0.66, 0.3], hedgeSpines, { lw: 0.012 }), S, 0.12, -0.36 + br, Math.sin(time*1.4)*0.03, 1 + br, 1 + br*1.5);
    put(ctx, part('hedge-body', S, [-0.76, -0.66, 0.44, 0.0], hedgeBody, { lw: 0.012 }), S, 0, br*0.5);
    live(ctx, S, c => { for (let i = 0; i < 4; i++) { const t = (time*0.7 + i*0.27) % 1, a = -2.6 + i*0.75, x = 0.12 + Math.cos(a)*0.54, y = -0.36 + Math.sin(a)*0.5, r = 0.07*Math.sin(t*PI); c.strokeStyle = `rgba(255,255,255,${Math.sin(t*PI)})`; c.lineWidth = 0.018; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); } });
    motes(ctx, S, time, '200,230,255', 6, 0.6, 1.2);
  };
  def('hm_hedge', '140,200,255', 'dash', volley(SH.shard('#8ae0ff', '#1c4c90'), { n: 7, arc: 30, size: 16, st: 0.016 }), both(erupt(SH.shard('#a8ecff', '#2a3c90'), { n: 7, size: 70 }), volley(SH.shard('#ffb0ec', '#7a2880'), { n: 9, arc: 40, size: 14, st: 0.012 })));

  // ═══════════ Lv 12 ELITE · Petal Mantis ═══════════
  function mantisBody(c){ const ln = '#3a1438';
    for (const [x, y, a, len, w, a0, a1] of [[0.14, -0.82, 0.02, 0.92, 0.46, '#ffe4f4', '#e860a8'], [0.14, -0.78, 0.22, 0.98, 0.42, '#ffd0ec', '#c83c94'], [0.12, -0.72, 0.44, 0.8, 0.36, '#f8b8e0', '#902878']]) { c.save(); c.translate(x, y); c.rotate(a); F(c, [[0, 0], [len*0.3, -w*0.62, len, 0], [len*0.3, w*0.62, 0, 0]], grad(c, 0, 0, len, 0, [a0, a1]), ln, 0.02); L(c, [[0.04, 0], [len*0.5, -w*0.04, len*0.86, 0]], 'rgba(255,255,255,0.7)', 0.014); c.restore(); }
    limb(c, [[0.18, -0.78], [-0.08, -1.04], [-0.22, -1.62]], 0.17, '#8ccc58', 'rgba(240,255,200,0.6)'); for (const [x, y] of [[-0.02, -1.0], [-0.1, -1.18], [-0.16, -1.36]]) L(c, [[x - 0.085, y + 0.03], [x, y - 0.02, x + 0.075, y - 0.05]], 'rgba(40,90,30,0.6)', 0.018); }
  function mantisHead(c){ const ln = '#2c4c1c';
    for (const k of [-1, 1]) { L(c, [[k*0.07, -0.16], [k*0.12, -0.46, k*0.36 - 0.12, -0.52]], '#5a8c34', 0.022); O(c, k*0.36 - 0.12, -0.52, 0.042, 0.042, '#ff8ac8', '#6a1450', 0.012); }
    F(c, [[-0.3, -0.16], [-0.1, -0.24, 0, -0.18], [0.1, -0.24, 0.3, -0.16], [0.22, 0.02, 0.05, 0.22], [0, 0.26], [-0.05, 0.22], [-0.22, 0.02, -0.3, -0.16]], grad(c, -0.25, -0.2, 0.2, 0.2, ['#eeffc8', '#a8e068', '#5c9c40']), ln, 0.022);
    for (const k of [-1, 1]) { O(c, k*0.21, -0.09, 0.125, 0.15, grad(c, k*0.21 - 0.1, -0.2, k*0.21 + 0.1, 0.05, ['#ff9ad8', '#b02c90', '#4a1060']), ln, 0.018, k*0.35); O(c, k*0.21 - 0.045, -0.16, 0.04, 0.05, '#ffffff'); O(c, k*0.21 + 0.04, -0.02, 0.018, 0.022, 'rgba(255,255,255,0.8)'); }
    L(c, [[-0.05, 0.14], [0, 0.17, 0.05, 0.14]], ln, 0.016); F(c, [[0, -0.14], [0.04, -0.08], [0, -0.02], [-0.04, -0.08]], '#ffd868', '#6a4808', 0.01); }
  function mantisBlade(c){ const ln = '#4a0c3c';     // the petal scythe: hinge at (0,0), folded upward
    F(c, [[0.07, 0.02], [0.14, -0.34, -0.02, -0.62], [-0.16, -0.84, -0.42, -0.86], [-0.28, -0.72, -0.24, -0.6], [-0.3, -0.56], [-0.19, -0.5], [-0.26, -0.43], [-0.14, -0.38], [-0.2, -0.3], [-0.09, -0.26], [-0.09, -0.02]], grad(c, -0.4, -0.85, 0.1, 0, ['#fff0fa', '#ff78c0', '#c02c88']), ln, 0.022);
    L(c, [[0.02, -0.04], [0.06, -0.42, -0.14, -0.64], [-0.22, -0.74, -0.34, -0.8]], 'rgba(255,255,255,0.85)', 0.018); }
  function mantisWing(c){ F(c, [[0, 0], [0.3, -0.62, 0.92, -0.66], [0.78, -0.2, 0, 0]], grad(c, 0, 0, 0.9, -0.66, ['rgba(255,190,230,0.9)', 'rgba(255,255,255,0.75)']), '#b84c98', 0.016); for (const k of [0.25, 0.5, 0.75]) L(c, [[0, 0], [0.35, -0.45 + k*0.4, 0.45 + (1 - k)*0.4, -0.6 + k*0.45]], 'rgba(180,60,140,0.45)', 0.012); }
  X.he_mantis = (ctx, S0, time) => { const S = S0*0.94, br = Math.sin(time*1.8)*0.025, snap = Math.pow(Math.max(0, Math.sin(time*1.7)), 5);
    shade(ctx, S, 0.8);
    glow(ctx, S, 0, -1.2, 1.25, '255,150,210', 0.22);
    const wg = part('mantis-wing', S, [-0.04, -0.72, 0.96, 0.06], mantisWing, { lw: 0.012 }), buzz = Math.sin(time*14)*0.03;
    put(ctx, wg, S, -0.04, -1.2 + br, -0.28 + buzz, 1.05, 1.05); put(ctx, wg, S, 0.04, -1.06 + br, 0.12 - buzz, 0.9, 0.9);
    live(ctx, S, c => { for (const [a, k, f] of [[[0.0, -0.92], [-0.48, -1.04], [-0.56, -0.02]], [[0.16, -0.86], [0.02, -1.08], [-0.18, -0.02]], [[0.3, -0.8], [0.62, -1.1], [0.48, -0.02]], [[0.36, -0.76], [0.92, -0.92], [0.94, -0.02]]].map(l => [l[0], l[1], l[2]])) { limb(c, [a, [k[0], k[1] + br], f], 0.055, '#6aa844', 'rgba(230,255,190,0.6)'); L(c, [f, [f[0] - 0.1, 0.005]], '#3a6428', 0.04); } });
    put(ctx, part('mantis-body', S, [-0.36, -1.76, 1.14, -0.22], mantisBody, { lw: 0.012 }), S, 0, br);
    const bl = part('mantis-blade', S, [-0.46, -0.9, 0.18, 0.08], mantisBlade, { lw: 0.012 });
    for (const [sx, sy, ex, ey, rot, k] of [[-0.08, -1.34, -0.34, -1.02, 0.12, 0.88], [-0.18, -1.44, -0.6, -1.2, -0.08, 1]]) { live(ctx, S, c => limb(c, [[sx, sy + br], [ex, ey + br]], 0.085, '#8ccc58', 'rgba(240,255,200,0.6)')); put(ctx, bl, S, ex, ey + br, rot - snap*0.75, k, k); }
    put(ctx, part('mantis-head', S, [-0.56, -0.6, 0.4, 0.3], mantisHead, { lw: 0.012 }), S, -0.27, -1.8 + br, Math.sin(time*0.9)*0.1);
    motes(ctx, S, time, '255,190,230', 12, 1.0, 2.2);
  };
  def('he_mantis', '255,120,200', 'dash', slash(null, { n: 2, r: 96, w: 18 }), both(slash('255,170,225', { n: 4, r: 118, w: 20 }), slash('190,255,140', { n: 2, r: 70, w: 14 }), swirl(SH.petal('#ff9cd4', '#902060'), { n: 22, size: 15 })));
})();
