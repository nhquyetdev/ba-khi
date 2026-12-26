// v2.29.0 — The Veiled Warden: the hooded secret boss beyond the Broken Bridge. Art, attacks, and the chains that hold your side in his fight.
// Same kit as the other city giants (render25/render32). Units inside the drawer: 1 = S, feet at (0,0), up is −y.
'use strict';
(() => {
  const TAU = Math.PI*2, X = R.extra, K = R.bossKit, { part, put, pair, glow, motes, wing, F, O, L, grad, M, ell } = K;
  const Q = R.foeKit, { seg, eIn, eOut, lerp, rnd, rgb, fade, lit, path, glowDot, impact, cracks, pillar, sigil } = Q;
  R.HEAVEN_BOSSES.push({ id: 'h_veiled', vi: 'Vô Diện Thủ Hộ', en: 'The Veiled Warden', zone: 3, el: 'light', k: 1.5, mk: 0.66 });   /* mk: smaller on the map so his hood stays on screen */
  R.bossBox.h_veiled = [2.95, 3.95];

  const GOLD = '#f2c85a', GOLD_D = '#5a3a0a';

  // ---------------- a golden chain along a curve (p0 → control → p1); w = link size ----------------
  function chain(c, p0, cp, p1, w, from = 0, to = 1, alpha = 1){
    const at = t => { const a = 1 - t; return [a*a*p0[0] + 2*a*t*cp[0] + t*t*p1[0], a*a*p0[1] + 2*a*t*cp[1] + t*t*p1[1]]; };
    let len = 0, prev = p0; for (let i = 1; i <= 8; i++) { const q = at(i/8); len += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
    const n = Math.max(2, Math.min(60, Math.round(len/(w*1.45))));
    c.save(); c.globalAlpha *= alpha; c.lineCap = 'round';
    for (let i = 0; i <= n; i++) { const t = i/n; if (t < from || t > to) continue; const [x, y] = at(t), [bx, by] = at(Math.min(1, t + 0.02)), [ax, ay] = at(Math.max(0, t - 0.02)), an = Math.atan2(by - ay, bx - ax);
      if (i % 2) { const dx = Math.cos(an)*w*0.95, dy = Math.sin(an)*w*0.95; for (const [col, k] of [[GOLD_D, 0.82], [GOLD, 0.46]]) { c.strokeStyle = col; c.lineWidth = w*k; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x + dx, y + dy); c.stroke(); } }
      else for (const [col, k] of [[GOLD_D, 0.62], [GOLD, 0.3]]) { c.strokeStyle = col; c.lineWidth = w*k; c.beginPath(); c.ellipse(x, y, w, w*0.66, an, 0, TAU); c.stroke(); } }
    c.restore();
  }
  // a four-pointed star
  const star4 = (c, x, y, r, fill, line, lw) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = -Math.PI/2 + i*Math.PI/4, rr = i % 2 ? r*0.22 : (i % 4 ? r*0.66 : r); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr, y + Math.sin(a)*rr); }
    c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
  // small gold marks like old writing
  const rune = (c, x, y, s, i) => { c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s*(rnd(i) - 0.2), y - s*(rnd(i + 3) - 0.4)); c.lineTo(x - s*0.5, y + s); c.moveTo(x + s*(rnd(i + 5) - 0.5), y - s); c.lineTo(x + s*0.8, y + s*(rnd(i + 7) - 0.2));
    c.strokeStyle = '#c89028'; c.lineWidth = s*0.34; c.stroke(); };

  // ---------------- still parts ----------------
  const ringOut = S => part('vw-ring-a', S, [-1.3, -1.3, 1.3, 1.3], c => {
    for (const [r, w] of [[0.96, 0.075], [0.83, 0.03]]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = M(c, 'gold', -r, r); c.lineWidth = w; c.stroke(); }
    for (let i = 0; i < 16; i++) { c.save(); c.rotate(i*TAU/16); const long = i % 2 === 0, l = long ? 0.3 : 0.15; F(c, [[-0.045, -0.98], [0, -0.98 - l], [0.045, -0.98]], GOLD, GOLD_D, 0.01); if (long) { O(c, 0, -0.9, 0.032, 0.032, '#fff4c8', GOLD_D, 0.008); } c.restore(); } }, { light: 0 });
  const ringIn = S => part('vw-ring-b', S, [-0.85, -0.85, 0.85, 0.85], c => {
    c.beginPath(); c.arc(0, 0, 0.6, 0, TAU); c.strokeStyle = M(c, 'gold', -0.6, 0.6); c.lineWidth = 0.055; c.stroke();
    for (let i = 0; i < 8; i++) { const a = i*TAU/8; star4(c, Math.cos(a)*0.66, Math.sin(a)*0.66, i % 2 ? 0.09 : 0.15, '#ffe79a', GOLD_D, 0.008); } }, { light: 0 });
  const spire = S => part('vw-spire', S, [-0.22, -0.82, 0.22, 0.1], c => {
    F(c, [[-0.05, 0.06], [-0.032, -0.4], [0, -0.78], [0.032, -0.4], [0.05, 0.06]], M(c, 'gold', -0.05, 0.05), GOLD_D, 0.012);
    for (const k of [-1, 1]) F(c, [[0, -0.02], [k*0.19, -0.24], [k*0.08, -0.04]], M(c, 'gold', -0.2, 0.2), GOLD_D, 0.01);
    star4(c, 0, -0.34, 0.11, '#fff8dc', GOLD_D, 0.008); }, { light: 0 });

  // the robe under everything: night-black lining with a ragged hem
  const under = S => part('vw-under', S, [-1.05, -2.3, 1.05, 0.05], c => {
    F(c, [[-0.4, -2.2], [0.4, -2.2], [0.56, -1.4, 0.9, -0.55], [0.72, -0.2], [0.62, -0.5], [0.46, -0.06], [0.3, -0.42], [0.14, 0], [0, -0.36], [-0.16, -0.02], [-0.3, -0.44], [-0.48, -0.08], [-0.6, -0.5], [-0.76, -0.22], [-0.9, -0.55], [-0.56, -1.4, -0.4, -2.2]],
      grad(c, 0, -2.2, 0, 0, ['#2a2240', '#140e26', '#060310']), '#04020a', 0.016);
    for (let i = -3; i <= 3; i++) if (i) L(c, [[i*0.07, -1.5], [i*0.17, -0.9, i*0.2, -0.3]], 'rgba(150,130,220,0.16)', 0.028); });
  // one flaring side panel of the white outer robe (right side; the left one is mirrored). origin = shoulder
  const panel = S => part('vw-panel', S, [-0.2, -0.12, 1.3, 2.1], c => {
    F(c, [[-0.1, 0], [0.3, -0.04], [0.52, 0.55, 0.62, 0.95], [0.82, 1.45, 1.22, 1.78], [0.9, 1.72], [0.86, 2.0], [0.6, 1.74], [0.4, 1.86], [0.32, 1.2, 0.06, 0.62]], grad(c, -0.1, 0, 1.1, 0, ['#bcc2dc', '#ffffff', '#dfe2f2']), '#3a3660', 0.018);
    L(c, [[0.3, -0.04], [0.52, 0.55, 0.62, 0.95], [0.82, 1.45, 1.22, 1.78]], GOLD_D, 0.15); L(c, [[0.3, -0.04], [0.52, 0.55, 0.62, 0.95], [0.82, 1.45, 1.22, 1.78]], '#f6e2a0', 0.11);
    for (const [x, y, i] of [[0.37, 0.2, 1], [0.47, 0.44, 2], [0.56, 0.69, 3], [0.64, 0.95, 4], [0.74, 1.2, 5], [0.87, 1.43, 6], [1.03, 1.62, 7]]) rune(c, x, y, 0.038, i);
    L(c, [[0.12, 0.3], [0.34, 0.95, 0.56, 1.62]], 'rgba(90,100,160,0.4)', 0.03); L(c, [[0.24, 0.2], [0.55, 0.9, 0.8, 1.66]], 'rgba(90,100,160,0.3)', 0.022); });
  // the front: white mantle, black tabard with a gold star, gold belt
  const front = S => part('vw-front', S, [-0.75, -2.4, 0.75, -0.02], c => {
    F(c, [[-0.34, -2.18], [0.34, -2.18], [0.3, -1.55], [0.46, -0.9, 0.5, -0.34], [0.18, -0.46], [-0.18, -0.46], [-0.5, -0.34], [-0.46, -0.9, -0.3, -1.55]], grad(c, -0.5, 0, 0.5, 0, ['#c2c8e0', '#ffffff', '#b8bed8']), '#3a3660', 0.018);
    F(c, [[-0.17, -1.9], [0.17, -1.9], [0.23, -0.34], [0, -0.14], [-0.23, -0.34]], grad(c, -0.23, 0, 0.23, 0, ['#0c0818', '#2c2448', '#0c0818']), GOLD_D, 0.05);
    L(c, [[-0.17, -1.9], [-0.23, -0.34], [0, -0.14], [0.23, -0.34], [0.17, -1.9]], GOLD, 0.028);
    for (let i = 0; i < 5; i++) { rune(c, 0, -1.22 + i*0.19, 0.045, 20 + i); }
    star4(c, 0, -1.55, 0.17, M(c, 'gold', -0.17, 0.17), GOLD_D, 0.012); O(c, 0, -1.55, 0.04, 0.04, '#fff8dc', GOLD_D, 0.008);
    F(c, [[-0.32, -1.43], [0.32, -1.43], [0.33, -1.31], [0, -1.25, -0.33, -1.31]], M(c, 'gold', -0.33, 0.33), GOLD_D, 0.012);
    for (const k of [-1, 1]) { F(c, [[k*0.1, -1.3], [k*0.3, -1.3], [k*0.4, -0.72], [k*0.29, -0.82], [k*0.22, -0.68]], M(c, 'gold', k*0.1, k*0.4), GOLD_D, 0.012); }
    F(c, [[-0.6, -2.02], [-0.3, -2.3, 0, -2.3], [0.3, -2.3, 0.6, -2.02], [0.48, -1.86], [0.3, -1.98], [0, -1.72], [-0.3, -1.98], [-0.48, -1.86]], grad(c, -0.6, 0, 0.6, 0, ['#cfd4ea', '#ffffff', '#c0c6e0']), '#3a3660', 0.018);
    L(c, [[-0.57, -2.0], [-0.48, -1.88], [-0.3, -2.0], [0, -1.75], [0.3, -2.0], [0.48, -1.88], [0.57, -2.0]], GOLD, 0.038); });
  // one arm held out, a wide sleeve and an armoured open hand (right side). origin = shoulder
  const arm = S => part('vw-arm', S, [-0.16, -0.34, 1.68, 0.98], c => {
    F(c, [[-0.06, -0.1], [0.4, -0.12, 0.92, 0.04], [1.02, 0.3], [0.92, 0.88], [0.72, 0.62, 0.55, 0.62], [0.34, 0.34, 0, 0.24]], grad(c, 0, -0.1, 0.3, 0.8, ['#ffffff', '#e6e9f8', '#a8aed0']), '#3a3660', 0.018);
    F(c, [[0.92, 0.1], [1.0, 0.3], [0.92, 0.8], [0.8, 0.42]], '#181030', null);
    L(c, [[0.92, 0.06], [1.03, 0.3], [0.92, 0.88]], GOLD_D, 0.085); L(c, [[0.92, 0.06], [1.03, 0.3], [0.92, 0.88]], '#f6e2a0', 0.055);
    L(c, [[0.1, 0.02], [0.5, 0.14, 0.82, 0.5]], 'rgba(90,100,160,0.4)', 0.03);
    F(c, [[0.92, 0.1], [1.2, 0.09], [1.21, 0.25], [0.95, 0.3]], M(c, 'gold', 0.92, 1.21), GOLD_D, 0.012);           // vambrace
    const skin = '#e4e0ee';
    O(c, 1.27, 0.17, 0.085, 0.078, skin, '#3a3458', 0.014);
    for (const [a, l] of [[-0.95, 0.17], [-0.3, 0.22], [0.02, 0.24], [0.34, 0.21], [0.66, 0.16]]) { const x = 1.29 + Math.cos(a)*0.05, y = 0.17 + Math.sin(a)*0.05, ex = x + Math.cos(a)*l, ey = y + Math.sin(a)*l;
      L(c, [[x, y], [ex, ey]], '#3a3458', 0.052); L(c, [[x, y], [ex, ey]], skin, 0.032); L(c, [[x + Math.cos(a)*l*0.45, y + Math.sin(a)*l*0.45], [x + Math.cos(a)*l*0.6, y + Math.sin(a)*l*0.6]], GOLD, 0.038); }
    F(c, [[-0.14, -0.16], [0.14, -0.26, 0.3, -0.06], [0.16, 0.14], [-0.08, 0.08]], M(c, 'gold', -0.14, 0.3), GOLD_D, 0.014);   // shoulder plate
    star4(c, 0.08, -0.05, 0.08, '#fff8dc', GOLD_D, 0.008); });
  // the hood: white and gold, and nothing at all inside
  const hood = S => part('vw-hood', S, [-0.55, -0.8, 0.55, 0.42], c => {
    F(c, [[-0.36, 0.24], [-0.5, -0.1, -0.38, -0.38], [-0.26, -0.66, 0, -0.74], [0.26, -0.66, 0.38, -0.38], [0.5, -0.1, 0.36, 0.24], [0.16, 0.12], [0, 0.34], [-0.16, 0.12]], grad(c, -0.45, 0, 0.45, 0, ['#c4cae4', '#ffffff', '#b4bad8']), '#3a3660', 0.02);
    F(c, [[-0.245, 0.1], [-0.33, -0.3, 0, -0.56], [0.33, -0.3, 0.245, 0.1], [0, 0.27]], '#04020a', GOLD_D, 0.05);
    L(c, [[0, 0.27], [-0.245, 0.1], [-0.33, -0.3, 0, -0.56], [0.33, -0.3, 0.245, 0.1], [0, 0.27]], GOLD, 0.028);
    L(c, [[-0.36, -0.3], [-0.24, -0.58, 0, -0.66], [0.24, -0.58, 0.36, -0.3]], 'rgba(90,100,160,0.45)', 0.024);
    star4(c, 0, -0.64, 0.085, M(c, 'gold', -0.09, 0.09), GOLD_D, 0.01); });
  const spark = S => part('vw-star', S, [-0.2, -0.2, 0.2, 0.2], c => star4(c, 0, 0, 0.17, '#ffe79a', '#8a5a14', 0.012), { light: 0 });

  // ---------------- the Warden ----------------
  X.h_veiled = (ctx, S, time, v) => {
    const bob = -0.1 + Math.sin(time*0.9)*0.055, breath = Math.sin(time*1.3);
    K.ground(ctx, S, '255,215,130', time*0.4, 1.35);
    glow(ctx, S, 0, -2.3 + bob, 2.3, '255,220,150', 0.36);
    // halo: two spiked rings turning against each other, and one spire
    glow(ctx, S, 0, -2.62 + bob, 1.3, '255,236,180', 0.5);
    put(ctx, ringOut(S), S, 0, -2.6 + bob, time*0.12); put(ctx, ringIn(S), S, 0, -2.6 + bob, -time*0.24); put(ctx, spire(S), S, 0, -3.56 + bob);
    // wings
    pair(ctx, wing(S, 'white'), S, 0.24, -2.12 + bob, -0.1 + breath*0.07, 1.1);
    // long ribbons behind: flat cloth that twists as it falls, with a split tail
    ctx.save(); ctx.scale(S, S); ctx.lineJoin = 'round';
    for (const k of [-1, 1]) for (const [ox, len, ph, w] of [[0.5, 1.95, 0, 0.085], [0.7, 1.3, 2.1, 0.07]]) { const a = [], b = [], N = 16;
      const at = t => [k*(ox + t*t*0.35 + t*0.8 + Math.sin(time*1.5 - t*7 + ph)*0.17*t), -1.98 + bob + t*len + Math.sin(time*1.1 - t*5 + ph)*0.1*t];
      for (let i = 0; i <= N; i++) { const t = i/N, [x, y] = at(t), [x1, y1] = at(t + 0.02), [x0, y0] = at(t - 0.02), d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0)/d, ny = (x1 - x0)/d, ww = w*(0.3 + 0.7*Math.abs(Math.cos(t*5 - time*1.2 + ph)));
        a.push([x + nx*ww, y + ny*ww]); b.push([x - nx*ww, y - ny*ww]); }
      const [mx, my] = at(0.9), tip = a[N], tip2 = b[N];
      ctx.beginPath(); a.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(tip[0] + k*0.03, tip[1] + 0.12); ctx.lineTo(mx, my + 0.03); ctx.lineTo(tip2[0] + k*0.03, tip2[1] + 0.12); for (let i = N; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]); ctx.closePath();
      ctx.fillStyle = '#fbf3dc'; ctx.fill(); ctx.strokeStyle = '#a87c24'; ctx.lineWidth = 0.022; ctx.stroke(); }
    ctx.restore();
    put(ctx, under(S), S, 0, bob);
    for (const k of [-1, 1]) put(ctx, panel(S), S, k*0.27, -2.08 + bob, k*Math.sin(time*1.4 + (k > 0 ? 0 : 1.7))*0.045, k, 1);
    put(ctx, front(S), S, 0, bob);
    for (const k of [-1, 1]) put(ctx, arm(S), S, k*0.42, -2.04 + bob, k*(-0.13 + Math.sin(time*1.05 + (k > 0 ? 0 : 0.9))*0.07), k, 1);
    // silver hair out of the dark
    ctx.save(); ctx.scale(S, S); ctx.lineCap = 'round';
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const s = Math.sin(time*1.5 + i*1.3 + k)*0.05, x0 = k*(0.07 + i*0.032), y0 = -2.56 + bob + i*0.015;
      ctx.strokeStyle = i % 2 ? '#aab4d4' : '#eef2ff'; ctx.lineWidth = 0.024 - i*0.002; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(k*(0.2 + i*0.04), -2.3 + bob, k*(0.14 + i*0.05) + s, -2.0 + bob, k*(0.24 + i*0.07) + s*2, -1.66 + bob - i*0.06); ctx.stroke(); }
    ctx.restore();
    put(ctx, hood(S), S, 0, -2.52 + bob);
    // hair that falls over the hood's edge
    ctx.save(); ctx.scale(S, S); ctx.lineCap = 'round';
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const s = Math.sin(time*1.3 + i*2 + k)*0.035; ctx.strokeStyle = 'rgba(232,238,255,0.9)'; ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(k*(0.2 + i*0.03), -2.5 + bob); ctx.quadraticCurveTo(k*(0.22 + i*0.06), -2.22 + bob, k*(0.17 + i*0.09) + s, -1.98 + bob + i*0.1); ctx.stroke(); }
    // golden chains: across the body, and falling from both hands
    const sw = Math.sin(time*1.2)*0.04;
    chain(ctx, [-0.54, -2.02 + bob], [-0.06, -1.55 + bob + sw], [0.48, -1.12 + bob], 0.05);
    chain(ctx, [0.54, -2.02 + bob], [0.06, -1.55 + bob + sw], [-0.48, -1.12 + bob], 0.05);
    for (const k of [-1, 1]) { const hx = k*1.66, hy = -1.98 + bob - Math.sin(time*1.05 + (k > 0 ? 0 : 0.9))*0.1, sway = Math.sin(time*0.8 + k)*0.16;
      chain(ctx, [hx, hy], [hx + k*0.16 + sway, hy + 0.9], [hx - k*0.04 + sway*1.4, hy + 1.55], 0.046);
      chain(ctx, [hx - k*0.06, hy + 0.03], [k*1.18, -0.72 + bob], [k*0.6, -1.14 + bob], 0.038); }
    ctx.restore();
    for (const k of [-1, 1]) { const hx = k*1.66, hy = -1.98 + bob - Math.sin(time*1.05 + (k > 0 ? 0 : 0.9))*0.1, sway = Math.sin(time*0.8 + k)*0.16;
      glow(ctx, S, hx, hy, 0.26, '255,225,150', 0.6 + 0.3*Math.sin(time*2 + k)); put(ctx, spark(S), S, hx - k*0.04 + sway*1.4, hy + 1.66, 0, 0.9); }
    // floating four-point stars
    for (let i = 0; i < 9; i++) { const a = i*TAU/9 + time*0.11, x = Math.cos(a)*(1.75 + (i % 3)*0.32), y = -1.9 + Math.sin(a)*(1.15 + (i % 2)*0.25) + Math.sin(time*1.7 + i)*0.06, tw = 0.6 + 0.4*Math.sin(time*2.6 + i*1.9);
      glow(ctx, S, x, y, 0.2, '255,230,160', tw*0.7); put(ctx, spark(S), S, x, y, 0, (0.45 + (i % 3)*0.18)*(0.8 + tw*0.25)); }
    motes(ctx, S, time, '255,236,180', 22, 1.6, 3.2, 0.018, 0.12);
  };

  // ---------------- attacks: chains ----------------
  // screen space: a chain that shoots from (x0,y0) to (x1,y1) as k goes 0 → 1, bowed by `bow`
  const lash = (ctx, G, x0, y0, x1, y1, bow, k, al) => { if (k <= 0 || al <= 0) return; const cp = [(x0 + x1)/2, (y0 + y1)/2 + bow];
    lit(ctx, () => { ctx.strokeStyle = rgb('255,200,90', 0.3*al); ctx.lineWidth = 17*G.sc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let i = 1; i <= 14; i++) { const t = k*i/14, a = 1 - t; ctx.lineTo(a*a*x0 + 2*a*t*cp[0] + t*t*x1, a*a*y0 + 2*a*t*cp[1] + t*t*y1); } ctx.stroke(); });
    chain(ctx, [x0, y0], cp, [x1, y1], 7.5*G.sc, 0, k, al); };
  // rings of chain closing round the target
  const wrap = (ctx, G, x, y, r, t, al) => { if (al <= 0) return; for (const [dy, tilt, ph] of [[-r*0.42, 0.28, 0], [r*0.36, -0.24, 2]]) { const a0 = t*5 + ph, pts = [];
      for (let i = 0; i <= 2; i++) pts.push([x + Math.cos(a0 + i*Math.PI*0.55)*r, y + dy + Math.sin(a0 + i*Math.PI*0.55)*r*0.34 + Math.cos(a0 + i*Math.PI*0.55)*r*tilt]);
      for (let h = 0; h < 2; h++) { const flip = h ? -1 : 1, p = (i) => [x + (pts[i][0] - x)*flip, y + dy + (pts[i][1] - y - dy)*flip]; chain(ctx, p(0), [p(1)[0]*1.18 - x*0.18, p(1)[1]*1.18 - (y + dy)*0.18], p(2), 6*G.sc, 0, 1, al); } } };
  const flash4 = (ctx, x, y, r, a) => { if (a <= 0 || r <= 0) return; lit(ctx, () => { glowDot(ctx, x, y, r*0.6, '255,220,140', a); ctx.fillStyle = rgb('255,246,210', a); for (const [w, h] of [[r*0.09, r*1.5], [r*1.5, r*0.09]]) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill(); } }); };
  Q.define('h_veiled', { c: '255,215,120', move: 'cast',
    a(ctx, G, p, hp, n){ const s = G.sc, k = eOut(seg(p, 0.02, hp)), al = fade(p, 0.6), up = n % 2 ? -1 : 1, x0 = G.rx - G.S*1.35, y0 = G.floorY - G.S*1.7;
      lash(ctx, G, x0, y0, G.tx, G.ty, up*130*s, k, al); lash(ctx, G, x0 + 24*s, y0 + 60*s, G.tx + 8*s, G.ty + 26*s, -up*70*s, eOut(seg(p, 0.08, hp + 0.06)), al*0.85);
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 78*s, this.c); flash4(ctx, G.tx, G.ty, 66*s, seg(p, hp - 0.03, hp + 0.03)*(1 - seg(p, hp + 0.06, hp + 0.3)));
      wrap(ctx, G, G.tx, G.ty, 52*s, p, seg(p, hp, hp + 0.06)*(1 - seg(p, 0.66, 0.92))); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.12)*fade(p, 0.7), k = eIn(seg(p, 0.04, hp));
      sigil(ctx, G.tx, G.floorY, 165*s*eOut(seg(p, 0, hp)), p*2.4, this.c, al);
      for (const [dx, dy, bow] of [[-260, -250, 60], [260, -270, 40], [-290, 40, -90], [300, 20, -80]]) { const x0 = G.tx + dx*s, y0 = G.ty + dy*s; lash(ctx, G, x0, y0, G.tx + dx*s*0.08, G.ty + dy*s*0.06, bow*s, k, al); flash4(ctx, x0, y0, 34*s, al*(1 - seg(p, hp, hp + 0.2))); }
      wrap(ctx, G, G.tx, G.ty, lerp(120, 50, eOut(seg(p, hp*0.6, hp + 0.1)))*s, p, seg(p, hp*0.6, hp)*(1 - seg(p, 0.7, 0.96)));
      const t = seg(p, hp, 0.95), up = Math.sin(Math.PI*t); pillar(ctx, G.tx, G.floorY, 100*s*up, this.c, up); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 170*s, this.c);
      flash4(ctx, G.tx, G.ty, 190*s*eOut(seg(p, hp, hp + 0.18)), seg(p, hp - 0.02, hp + 0.02)*(1 - seg(p, hp + 0.05, hp + 0.36))); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 260*s, this.c, fade(p, 0.62)); } });

  // ---------------- his fight: faint chains circle your side; they blaze when they hold you down ----------------
  R.wardBind = (ctx, x, floorY, sc, time, blaze) => {
    const hot = Math.min(1, Math.max(0, blaze || 0)), al = 0.55 + 0.45*hot, cy = floorY - 58*sc;
    ctx.save();
    if (hot > 0) lit(ctx, () => glowDot(ctx, x, cy, 120*sc, '255,205,100', hot*0.8));
    for (const [dy, ph, tilt] of [[-18, 0, 0.2], [22, 2.4, -0.18]]) { const r = (46 - hot*12)*sc, a = Math.sin(time*0.9 + ph)*0.12 + tilt, y = cy + dy*sc;
      chain(ctx, [x - r, y - r*a], [x, y + r*0.62], [x + r, y + r*a], 4.6*sc, 0, 1, al); }
    for (const k of [-1, 1]) chain(ctx, [x + k*34*sc, cy + 6*sc], [x + k*66*sc, cy + 30*sc], [x + k*76*sc, floorY + 6*sc], 4*sc, 0, 1, al*0.9);
    ctx.restore();
  };
})();
