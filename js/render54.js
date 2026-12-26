// v2.40.0 — the gods of Olympus: three new colossi (Talos, Hephaestus, Hades), and attacks of their own for all seven keepers of the mountain.
// Same kits as the other giants (render25 art, render32/39 attacks). Units inside a drawer: 1 = S, feet at (0,0), up is −y.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI, X = R.extra, K = R.bossKit, { part, put, ground, glow, motes, F, O, L, grad, M, limb } = K;
  const Q = R.foeKit, { seg, eIn, eOut, lerp, rnd, fade, lit, poly, path, glowDot, crescent, impact, cracks, pillar, sigil, rgb } = Q;
  const { SH, volley, rain, erupt, rings, swirl, slash, wave, beams, burst, both, def, at, dot } = R.foeMake;
  const ell = (ctx, x, y, rx, ry, fill) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };
  const zig = (ctx, x0, y0, x1, y1, w, col, a, seed, spread = 60) => { if (a <= 0) return; lit(ctx, () => { const p = [[x0, y0]]; for (let i = 1; i < 9; i++) { const t = i/9; p.push([lerp(x0, x1, t) + (rnd(seed + i) - 0.5)*spread, lerp(y0, y1, t)]); } p.push([x1, y1]); path(ctx, p, col, w*2.6, a*0.35); path(ctx, p, '245,250,255', w*0.8, a); }); };

  // ═══════════ Talos — the bronze guardian. One vein of fire runs from his neck to the nail in his heel. ═══════════
  X.h_talos = (ctx, S, time, v) => {
    const br = Math.sin(time*1.1)*0.014, pulse = 0.7 + 0.3*Math.sin(time*2.4), line = '#1c0c02';
    ground(ctx, S, '255,160,60', time*0.6, 1.3); glow(ctx, S, 0, -1.7, 1.9, '255,150,60', 0.34);
    put(ctx, part('tal-legs', S, [-0.85, -1.5, 0.85, 0.1], c => { for (const s of [-1, 1]) { F(c, [[s*0.08, -1.3], [s*0.46, -1.34], [s*0.55, -0.72], [s*0.2, -0.66]], M(c, 'bronze', -0.55, 0.55), line, 0.026); F(c, [[s*0.22, -0.7], [s*0.54, -0.74], [s*0.66, -0.12], [s*0.3, -0.1]], M(c, 'bronze', -0.66, 0.66), line, 0.026);
          O(c, s*0.38, -0.7, 0.17, 0.15, M(c, 'gold', s*0.38 - 0.17, s*0.38 + 0.17), line, 0.022); F(c, [[s*0.24, -0.14], [s*0.7, -0.16], [s*0.82, 0.04], [s*0.22, 0.05]], M(c, 'bronze', -0.82, 0.82), line, 0.026); }
      F(c, [[-0.5, -1.42], [0.5, -1.42], [0.4, -1.06], [0.14, -1.14], [0, -0.92], [-0.14, -1.14], [-0.4, -1.06]], M(c, 'gold', -0.5, 0.5), line, 0.024); for (let i = -4; i <= 4; i++) L(c, [[i*0.1, -1.38], [i*0.11, -1.14]], 'rgba(60,30,0,0.55)', 0.02); }), S);
    put(ctx, part('tal-torso', S, [-1.0, -2.75, 1.0, -1.25], c => { F(c, [[-0.66, -2.42], [-0.3, -2.62, 0, -2.56], [0.3, -2.62, 0.66, -2.42], [0.56, -1.96], [0.4, -1.4], [0, -1.32], [-0.4, -1.4], [-0.56, -1.96]], M(c, 'bronze', -0.66, 0.66), line, 0.03);
      for (const s of [-1, 1]) { F(c, [[s*0.04, -2.4], [s*0.4, -2.44, s*0.54, -2.24], [s*0.44, -2.02, s*0.08, -1.98]], 'rgba(255,220,150,0.22)', 'rgba(60,24,0,0.8)', 0.022); for (let i = 0; i < 3; i++) L(c, [[s*0.04, -1.86 + i*0.15], [s*0.2, -1.83 + i*0.15, s*0.32, -1.88 + i*0.15]], 'rgba(60,24,0,0.75)', 0.026); }
      for (const [x, y] of [[-0.56, -2.34], [0.56, -2.34], [-0.34, -1.46], [0.34, -1.46], [0, -2.5]]) O(c, x, y, 0.035, 0.035, '#f8d080', line, 0.012); L(c, [[-0.5, -2.1], [-0.36, -1.9], [-0.44, -1.72]], 'rgba(40,120,100,0.55)', 0.04); }), S, 0, br);
    // arms: the left hangs with a fist, the right holds a boulder ready to throw
    put(ctx, part('tal-armL', S, [-1.35, -2.75, -0.35, -0.9], c => { limb(c, [[-0.66, -2.3], [-0.98, -1.84], [-0.96, -1.34]], 0.26, '#a8622a'); O(c, -0.68, -2.34, 0.26, 0.22, M(c, 'gold', -0.94, -0.42), line, 0.028); O(c, -0.99, -1.8, 0.13, 0.13, M(c, 'gold', -1.12, -0.86), line); F(c, [[-1.14, -1.5], [-0.78, -1.5], [-0.76, -1.16], [-1.14, -1.18]], M(c, 'gold', -1.14, -0.76), line, 0.022); O(c, -0.95, -1.08, 0.18, 0.17, M(c, 'bronze', -1.13, -0.77), line, 0.028); }), S, 0, br);
    const lift = Math.sin(time*0.9)*0.05;
    put(ctx, part('tal-armR', S, [0.35, -3.3, 1.55, -1.7], c => { limb(c, [[0.66, -2.3], [1.14, -2.08], [1.08, -2.66]], 0.25, '#a8622a'); O(c, 0.68, -2.34, 0.26, 0.22, M(c, 'gold', 0.42, 0.94), line, 0.028); O(c, 1.15, -2.08, 0.13, 0.13, M(c, 'gold', 1.02, 1.28), line);
      F(c, [[0.7, -2.82], [0.62, -3.1], [0.94, -3.28], [1.3, -3.2], [1.46, -2.92], [1.28, -2.66], [0.9, -2.62]], grad(c, 0.62, -3.28, 1.46, -2.62, ['#c8c0b4', '#7a7480', '#3c3848']), '#14101c', 0.03); L(c, [[0.86, -3.12], [1.02, -2.94], [0.98, -2.74]], '#2a2434', 0.028); O(c, 1.06, -2.66, 0.16, 0.12, M(c, 'bronze', 0.9, 1.22), line, 0.024); }), S, 0, br + lift);
    put(ctx, part('tal-head', S, [-0.5, -3.55, 0.5, -2.45], c => { F(c, [[-0.18, -2.56], [0.18, -2.56], [0.16, -2.72], [-0.16, -2.72]], M(c, 'bronze', -0.18, 0.18), line);
      F(c, [[-0.06, -3.14], [-0.14, -3.46, 0.2, -3.44], [0.46, -3.4, 0.44, -3.06], [0.3, -3.24], [0.08, -3.2]], grad(c, 0, -3.46, 0, -3.06, ['#ff8a48', '#c02c18', '#5a0c08']), line, 0.022);
      F(c, [[-0.27, -2.74], [-0.31, -3.06, -0.14, -3.18], [0, -3.22, 0.14, -3.18], [0.31, -3.06, 0.27, -2.74], [0.12, -2.62], [-0.12, -2.62]], M(c, 'gold', -0.31, 0.31), line, 0.028);
      F(c, [[-0.21, -2.98], [-0.03, -2.92], [-0.04, -2.86], [-0.2, -2.88]], '#2a0c02'); F(c, [[0.21, -2.98], [0.03, -2.92], [0.04, -2.86], [0.2, -2.88]], '#2a0c02'); L(c, [[0, -3.14], [0, -2.82]], '#7a4a10', 0.03); L(c, [[-0.12, -2.73], [0, -2.76, 0.12, -2.73]], '#3a1404', 0.026); for (const s of [-1, 1]) L(c, [[s*0.24, -2.92], [s*0.14, -2.68]], 'rgba(90,50,0,0.7)', 0.02); }), S, 0, br);
    for (const s of [-1, 1]) glow(ctx, S, s*0.11, -2.92 + br, 0.13, '255,200,90', 1);
    // the vein of ichor
    const vein = [[0.08, -2.64], [0.18, -2.4], [0.02, -2.16], [0.14, -1.9], [-0.02, -1.62], [0.12, -1.36], [0.34, -1.02], [0.34, -0.72], [0.48, -0.44], [0.46, -0.1]];
    ctx.save(); ctx.scale(S, S); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[0.13, 0.22], [0.045, 0.9]]) { ctx.strokeStyle = `rgba(255,150,40,${a*pulse})`; ctx.lineWidth = w; ctx.beginPath(); vein.forEach(([x, y], i) => i ? ctx.lineTo(x, y + (y < -1.3 ? br : 0)) : ctx.moveTo(x, y + br)); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { const q = (time*0.5 + i/3) % 1, j = Math.min(vein.length - 2, q*(vein.length - 1) | 0), t = q*(vein.length - 1) - j; ctx.fillStyle = 'rgba(255,240,190,0.95)'; ctx.beginPath(); ctx.arc(lerp(vein[j][0], vein[j + 1][0], t), lerp(vein[j][1], vein[j + 1][1], t), 0.035, 0, TAU); ctx.fill(); } ctx.restore();
    O(ctx, 0.47*S, -0.1*S, 0.07*S, 0.07*S, '#e8e8f4', '#2a2c44', 0.02*S); glow(ctx, S, 0.47, -0.1, 0.3, '255,190,80', 0.7*pulse);
    motes(ctx, S, time, '255,170,70', 12, 1.2, 3.0, 0.028, 0.14);
  };

  // ═══════════ Hephaestus — broad and bowed over his work: leather, a red beard, a hammer as big as a cart, iron still glowing in the tongs ═══════════
  X.h_hephaestus = (ctx, S, time, v) => {
    const br = Math.sin(time*1.25)*0.012, hit = Math.pow(Math.max(0, Math.sin(time*2.1)), 8), line = '#1a0a04', skin = '#d89868';
    ground(ctx, S, '255,110,40', time*0.7, 1.3); glow(ctx, S, -0.2, -1.4, 2.0, '255,110,30', 0.4);
    put(ctx, part('heph-legs', S, [-0.95, -1.25, 0.95, 0.1], c => { for (const s of [-1, 1]) { limb(c, [[s*0.26, -1.15], [s*0.46, -0.66], [s*0.44, -0.1]], 0.29, '#5a3420'); F(c, [[s*0.26, -0.24], [s*0.62, -0.26], [s*0.76, 0.05], [s*0.24, 0.05]], '#3a2014', line, 0.028); }
      for (const y of [-0.82, -0.6, -0.38]) { L(c, [[0.29, y], [0.62, y - 0.02]], '#e0ac3a', 0.07); O(c, 0.6, y - 0.02, 0.035, 0.035, '#fff0b0', '#3a2408', 0.012); } L(c, [[0.64, -0.88], [0.6, -0.3]], '#c89028', 0.05); }), S);
    put(ctx, part('heph-torso', S, [-1.05, -2.6, 1.05, -0.45], c => { F(c, [[-0.8, -2.14], [-0.5, -2.44, 0, -2.4], [0.5, -2.44, 0.8, -2.14], [0.6, -1.6], [0.52, -1.1], [-0.52, -1.1], [-0.6, -1.6]], grad(c, -0.8, 0, 0.8, 0, ['#9a5c38', '#f0b888', '#c88458', '#6a3820']), line, 0.03); for (const s of [-1, 1]) L(c, [[s*0.06, -1.9], [s*0.3, -1.84, s*0.52, -2.02]], 'rgba(90,40,16,0.65)', 0.028);
      F(c, [[-0.4, -1.86], [0.4, -1.86], [0.5, -1.2], [0.66, -0.52], [0.2, -0.62], [0, -0.5], [-0.2, -0.62], [-0.66, -0.52], [-0.5, -1.2]], grad(c, -0.66, 0, 0.66, 0, ['#3a2010', '#8a5430', '#5a3418', '#24120a']), line, 0.03); for (const s of [-1, 1]) L(c, [[s*0.36, -1.86], [s*0.56, -2.24]], '#4a2810', 0.08); L(c, [[-0.52, -1.22], [0.52, -1.22]], '#2a1408', 0.12); F(c, [[-0.1, -1.3], [0.1, -1.3], [0.1, -1.13], [-0.1, -1.13]], M(c, 'gold', -0.1, 0.1), line, 0.018); for (const x of [-0.34, 0.34]) L(c, [[x, -1.14], [x, -0.82]], '#c8c8d8', 0.05); for (const [x, y] of [[-0.3, -1.76], [0.3, -1.76]]) O(c, x, y, 0.04, 0.04, '#e0ac3a', line, 0.012); }), S, 0, br);
    // left arm with the tongs and the glowing bar
    put(ctx, part('heph-armL', S, [-1.6, -2.4, -0.35, -0.7], c => { limb(c, [[-0.72, -2.02], [-1.04, -1.56], [-0.96, -1.18]], 0.27, skin); L(c, [[-1.08, -1.32], [-0.9, -1.24]], '#4a2810', 0.14); for (const d of [-0.05, 0.05]) L(c, [[-0.96, -1.14 + d], [-1.34, -1.0 + d*0.3]], '#3c3c50', 0.055); O(c, -0.95, -1.14, 0.14, 0.13, skin, line, 0.022); }), S, 0, br);
    ctx.save(); ctx.scale(S, S); L(ctx, [[-1.3, -1.0 + br], [-1.56, -0.9 + br]], '#ffcc60', 0.11); L(ctx, [[-1.34, -0.99 + br], [-1.52, -0.92 + br]], '#fff6d8', 0.05); ctx.restore(); glow(ctx, S, -1.44, -0.95 + br, 0.55, '255,140,30', 0.85);
    // right arm, hammer over the shoulder
    const sw = hit*0.12;
    put(ctx, part('heph-hammer', S, [-0.75, -1.5, 0.75, 0.55], c => { L(c, [[0, 0.45], [0, -1.02]], line, 0.15); L(c, [[0, 0.45], [0, -1.02]], '#8a5c30', 0.1); for (let i = 0; i < 5; i++) L(c, [[-0.05, 0.12 + i*0.07], [0.05, 0.07 + i*0.07]], '#3a2010', 0.025); F(c, [[-0.66, -1.42], [0.5, -1.42], [0.7, -1.16], [0.5, -0.92], [-0.66, -0.92]], M(c, 'steel', -0.66, 0.7), '#14142a', 0.032); for (const x of [-0.5, 0.28]) F(c, [[x, -1.46], [x + 0.14, -1.46], [x + 0.14, -0.88], [x, -0.88]], M(c, 'gold', x, x + 0.14), '#3a2408', 0.018); }), S, 0.96, -2.02 + br, 0.34 - sw);
    put(ctx, part('heph-armR', S, [0.4, -2.5, 1.3, -1.45], c => { limb(c, [[0.72, -2.02], [1.06, -1.62], [0.9, -1.98]], 0.27, skin); O(c, 0.92, -2.0, 0.15, 0.15, skin, line, 0.024); L(c, [[0.96, -1.76], [1.1, -1.66]], '#4a2810', 0.13); }), S, 0, br);
    for (const s of [-1, 1]) put(ctx, part('heph-pad', S, [-0.34, -0.3, 0.34, 0.24], c => { F(c, [[-0.3, 0.1], [-0.28, -0.24, 0, -0.24], [0.28, -0.24, 0.3, 0.1], [0, 0.2]], M(c, 'bronze', -0.3, 0.3), line, 0.028); L(c, [[-0.24, 0.06], [0, 0.14, 0.24, 0.06]], '#f0c060', 0.035); O(c, 0, -0.08, 0.05, 0.05, '#ffe79a', line, 0.014); }), S, s*0.72, -2.14 + br);
    put(ctx, part('heph-head', S, [-0.5, -3.0, 0.5, -1.62], c => { O(c, 0, -2.52, 0.24, 0.27, grad(c, -0.24, 0, 0.24, 0, ['#a86840', '#f4c098', '#b0704a']), line, 0.026);
      F(c, [[-0.26, -2.56], [-0.34, -2.9, -0.06, -2.82], [0.02, -2.98, 0.16, -2.82], [0.36, -2.88, 0.26, -2.54], [0.18, -2.68], [-0.18, -2.68]], grad(c, -0.34, 0, 0.36, 0, ['#5a1c08', '#c04c18', '#4a1406']), line, 0.022);
      F(c, [[-0.24, -2.46], [-0.42, -2.1, -0.28, -1.92], [-0.18, -2.0], [-0.14, -1.72], [0, -1.86], [0.14, -1.72], [0.18, -2.0], [0.28, -1.92], [0.42, -2.1, 0.24, -2.46], [0.1, -2.36], [0, -2.4], [-0.1, -2.36]], grad(c, 0, -2.46, 0, -1.72, ['#e86820', '#a83410', '#5a1c08']), line, 0.026);
      for (let i = -3; i <= 3; i++) L(c, [[i*0.05, -2.28], [i*0.085, -2.1, i*0.06, -1.92]], 'rgba(60,14,0,0.6)', 0.022); for (const s of [-1, 1]) { L(c, [[s*0.02, -2.38], [s*0.14, -2.42, s*0.22, -2.3]], '#d85818', 0.07); L(c, [[s*0.15, -2.63], [s*0.04, -2.58]], '#4a1406', 0.045); ell(c, s*0.09, -2.54, 0.032, 0.022, '#2a1000'); } L(c, [[0, -2.56], [-0.02, -2.45, 0.04, -2.44]], '#8a4a2a', 0.024); }), S, 0, br);
    for (const s of [-1, 1]) glow(ctx, S, s*0.09, -2.54 + br, 0.09, '255,170,60', 0.9);
    if (hit > 0.5) { ctx.save(); ctx.scale(S, S); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = -PI*(0.1 + 0.8*rnd(i + 3)), d = 0.15 + (1 - hit)*1.4 + rnd(i)*0.25; ctx.strokeStyle = `rgba(255,${180 + rnd(i + 5)*70 | 0},80,${hit})`; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(-1.45 + Math.cos(a)*d, -0.95 + Math.sin(a)*d); ctx.lineTo(-1.45 + Math.cos(a)*(d + 0.1), -0.95 + Math.sin(a)*(d + 0.1)); ctx.stroke(); } ctx.restore(); }
    motes(ctx, S, time, '255,140,50', 18, 1.35, 3.0, 0.03, 0.24);
  };

  // ═══════════ Hades — tall and still: a robe that ends in shadow, the bident, a crown of black iron, and the souls that circle him ═══════════
  X.h_hades = (ctx, S, time, v) => {
    const br = Math.sin(time*0.9)*0.014, line = '#05030c';
    ground(ctx, S, '110,240,200', time*0.45, 1.3); glow(ctx, S, 0, -1.6, 2.0, '110,60,200', 0.42);
    const soul = (i, front) => { const a = time*0.55 + i*TAU/5, z = Math.sin(a); if ((z > 0) !== front) return; const x = Math.cos(a)*1.3, y = -1.55 + z*0.35 + Math.sin(time*1.7 + i*2)*0.14; glow(ctx, S, x, y, 0.3, '130,255,215', 0.75);
      ctx.save(); ctx.scale(S, S); ctx.translate(x, y); ctx.rotate(-Math.sin(a)*0.5); ctx.fillStyle = 'rgba(220,255,245,0.85)'; ctx.beginPath(); ctx.arc(0, 0, 0.09, PI, 0); ctx.quadraticCurveTo(0.09, 0.16, 0.02 + Math.sin(time*6 + i)*0.05, 0.3); ctx.quadraticCurveTo(-0.08, 0.14, -0.09, 0); ctx.fill(); ell(ctx, -0.03, 0, 0.018, 0.028, '#0c2430'); ell(ctx, 0.035, 0, 0.018, 0.028, '#0c2430'); ctx.restore(); };
    for (let i = 0; i < 5; i++) soul(i, false);
    put(ctx, part('had-cape', S, [-1.3, -2.55, 1.3, 0.15], c => { F(c, [[-0.5, -2.3], [-1.0, -1.7, -0.92, -1.0], [-1.22, -0.1], [-0.92, -0.26], [-0.8, 0.08], [-0.52, -0.16], [-0.3, 0.06], [0, -0.14], [0.3, 0.06], [0.52, -0.16], [0.8, 0.08], [0.92, -0.26], [1.22, -0.1], [0.92, -1.0], [1.0, -1.7, 0.5, -2.3]], grad(c, -1.2, 0, 1.2, 0, ['#0a0614', '#2c1c4c', '#160c2a', '#06030e']), line, 0.03); for (const x of [-0.7, -0.46, 0.5, 0.72]) L(c, [[x*0.7, -1.9], [x, -1.0, x*1.15, -0.2]], 'rgba(140,100,220,0.3)', 0.035); }), S, 0, br, Math.sin(time*0.7)*0.012);
    put(ctx, part('had-robe', S, [-0.75, -2.5, 0.75, 0.1], c => { F(c, [[-0.34, -2.3], [0.34, -2.3], [0.4, -1.4], [0.62, -0.02], [0.24, -0.1], [0, 0.04], [-0.24, -0.1], [-0.62, -0.02], [-0.4, -1.4]], grad(c, -0.62, 0, 0.62, 0, ['#14102a', '#4a3878', '#2a1c4c', '#0c0818']), line, 0.028);
      F(c, [[-0.11, -2.1], [0.11, -2.1], [0.19, -0.3], [0, -0.16], [-0.19, -0.3]], grad(c, -0.19, 0, 0.19, 0, ['#2a0c34', '#6a2868', '#220826']), '#b8942c', 0.022); for (let i = 0; i < 6; i++) { O(c, 0, -1.9 + i*0.29, 0.04, 0.05, '#c8a040', line, 0.012); }
      L(c, [[-0.4, -1.45], [0, -1.32, 0.4, -1.45]], '#b8942c', 0.07); O(c, 0, -1.34, 0.1, 0.11, M(c, 'gold', -0.1, 0.1), line, 0.02); O(c, 0, -1.34, 0.05, 0.055, '#38d8b0', line, 0.012);
      for (const s of [-1, 1]) { F(c, [[s*0.28, -2.34], [s*0.72, -2.28], [s*0.86, -1.96], [s*0.54, -2.02], [s*0.36, -1.9]], M(c, 'dark', -0.86, 0.86), line, 0.026); for (let i = 0; i < 3; i++) F(c, [[s*(0.44 + i*0.14), -2.32 + i*0.03], [s*(0.6 + i*0.17), -2.66 + i*0.16], [s*(0.58 + i*0.14), -2.28 + i*0.04]], '#1c1430', '#8a78b8', 0.016); O(c, s*0.56, -2.16, 0.08, 0.08, '#d8d4e4', line, 0.02); for (const k of [-1, 1]) ell(c, s*0.56 + k*0.028, -2.17, 0.018, 0.022, '#0c0818'); } }), S, 0, br);
    // bident in his right hand
    put(ctx, part('had-bident', S, [-0.4, -2.3, 0.4, 1.7], c => { L(c, [[0, 1.6], [0, -1.62]], line, 0.11); L(c, [[0, 1.6], [0, -1.62]], '#3c3460', 0.065); for (const s of [-1, 1]) F(c, [[s*0.02, -1.56], [s*0.3, -1.66], [s*0.3, -1.98], [s*0.22, -2.26], [s*0.18, -1.94], [s*0.17, -1.76], [s*0.02, -1.7]], M(c, 'steel', -0.3, 0.3), line, 0.022); for (const y of [-1.6, -1.45, 0.3]) { L(c, [[-0.07, y], [0.07, y]], '#c8a040', 0.06); } O(c, 0, -1.72, 0.08, 0.08, '#38d8b0', line, 0.018); }), S, 0.96, -1.6 + br, 0.05);
    put(ctx, part('had-arms', S, [-1.1, -2.3, 1.1, -0.9], c => { for (const s of [-1, 1]) { F(c, [[s*0.4, -2.14], [s*0.8, -1.9], [s*1.0, -1.34], [s*0.86, -1.3], [s*0.72, -1.44], [s*0.58, -1.6], [s*0.34, -1.8]], grad(c, -1, 0, 1, 0, ['#160c2a', '#3c2c64', '#160c2a']), line, 0.026); L(c, [[s*0.99, -1.35], [s*0.73, -1.45]], '#b8942c', 0.05); } O(c, 0.96, -1.32, 0.11, 0.12, '#cfc8dc', line, 0.022); O(c, -0.94, -1.26, 0.1, 0.11, '#cfc8dc', line, 0.022); }), S, 0, br);
    glow(ctx, S, -0.94, -1.44 + br, 0.45, '130,255,215', 0.85 + 0.15*Math.sin(time*4));
    ctx.save(); ctx.scale(S, S); ctx.translate(-0.94, -1.46 + br); for (const [k, col] of [[1, 'rgba(80,230,190,0.9)'], [0.55, 'rgba(225,255,245,1)']]) { const w = Math.sin(time*9)*0.05*k; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-0.1*k, 0.04); ctx.quadraticCurveTo(-0.14*k, -0.16*k, w, -0.36*k); ctx.quadraticCurveTo(0.14*k, -0.16*k, 0.1*k, 0.04); ctx.quadraticCurveTo(0, 0.12, -0.1*k, 0.04); ctx.fill(); } ctx.restore();
    put(ctx, part('had-head', S, [-0.55, -3.45, 0.55, -1.86], c => { F(c, [[-0.34, -2.2], [-0.52, -2.66], [-0.3, -2.56], [-0.24, -2.36], [0.24, -2.36], [0.3, -2.56], [0.52, -2.66], [0.34, -2.2]], M(c, 'dark', -0.52, 0.52), line, 0.024);
      F(c, [[-0.2, -2.72], [-0.32, -2.4, -0.3, -2.24], [-0.16, -2.34], [0.16, -2.34], [0.3, -2.24], [0.32, -2.4, 0.2, -2.72]], '#0c0818', line, 0.02);
      O(c, 0, -2.57, 0.18, 0.23, grad(c, -0.18, 0, 0.18, 0, ['#8a86a8', '#e4e0f0', '#9a94b4']), line, 0.022);
      F(c, [[-0.16, -2.46], [-0.2, -2.2, -0.06, -2.06], [0, -1.92], [0.06, -2.06], [0.2, -2.2, 0.16, -2.46], [0.06, -2.4], [0, -2.43], [-0.06, -2.4]], grad(c, 0, -2.46, 0, -1.92, ['#2c2444', '#100a20']), line, 0.02);
      for (const s of [-1, 1]) { L(c, [[s*0.14, -2.66], [s*0.03, -2.6]], '#141024', 0.04); ell(c, s*0.075, -2.57, 0.036, 0.02, '#141024'); L(c, [[s*0.03, -2.43], [s*0.13, -2.44, s*0.17, -2.36]], '#1c1430', 0.035); } L(c, [[0, -2.6], [-0.018, -2.49, 0.028, -2.48]], '#6a6488', 0.018);
      F(c, [[-0.21, -2.72], [-0.3, -3.04], [-0.17, -2.9], [-0.14, -3.2], [-0.06, -2.94], [0, -3.38], [0.06, -2.94], [0.14, -3.2], [0.17, -2.9], [0.3, -3.04], [0.21, -2.72], [0, -2.78]], grad(c, 0, -3.38, 0, -2.72, ['#8a78b8', '#241a40', '#0c0818']), '#c8a040', 0.022); O(c, 0, -2.86, 0.045, 0.06, '#38d8b0', line, 0.012); }), S, 0, br);
    for (const s of [-1, 1]) glow(ctx, S, s*0.075, -2.57 + br, 0.1, '130,255,215', 1); glow(ctx, S, 0.97, -3.5 + br, 0.5, '130,255,215', 0.7 + 0.3*Math.sin(time*2.6));
    for (let i = 0; i < 5; i++) soul(i, true);
    // the mist at his feet
    ctx.save(); ctx.scale(S, S); for (let i = 0; i < 9; i++) { const q = (time*0.05 + i/9) % 1, x = (q - 0.5)*3.0; ctx.fillStyle = `rgba(90,200,180,${0.2*Math.sin(PI*q)})`; ell(ctx, x, -0.04 - (i % 3)*0.07, 0.5, 0.13, ctx.fillStyle); } ctx.restore();
    motes(ctx, S, time, '150,110,255', 12, 1.2, 3.2, 0.028, 0.12);
  };

  // ═══════════ how the keepers fight ═══════════
  const boulder = (ctx, x, y, r, an, a) => at(ctx, x, y, an, a, () => { poly(ctx, [[r, 0], [r*0.5, r*0.82], [-r*0.55, r*0.75], [-r, r*0.05], [-r*0.5, -r*0.85], [r*0.55, -r*0.7]], '#8a8490', '#1c1828', r*0.12); poly(ctx, [[r*0.55, -r*0.7], [-r*0.5, -r*0.85], [-r*0.1, -r*0.15]], 'rgba(255,255,255,0.35)'); });
  def('h_talos', '255,150,50', 'dash',
    function(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.02, hp)), x = lerp(G.sx, G.tx, k), y = lerp(G.sy - 60*s, G.ty, k) - Math.sin(PI*k)*190*s; if (k < 1) boulder(ctx, x, y, 66*s, p*11, 1);
      for (let i = 0; i < 9; i++) { const t = seg(p, hp, 0.95); if (t > 0 && t < 1) boulder(ctx, G.tx + (rnd(i) - 0.5)*360*s*t, G.ty - Math.sin(PI*t)*(70 + rnd(i + 3)*130)*s + t*80*s, (9 + rnd(i + 6)*16)*s, t*9 + i, 1 - t); }
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 120*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 200*s, this.c, fade(p, 0.6)); },
    function(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.05, hp)), y = lerp(G.floorY - 460*s, G.floorY - 34*s, k), a = seg(p, 0, hp*0.5)*fade(p, 0.66), w = 64*s;
      at(ctx, G.tx, y, 0, a, () => { const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#5a2e14'); g.addColorStop(0.4, '#f0b070'); g.addColorStop(1, '#64341a'); poly(ctx, [[-w*0.7, -w*4.2], [w*0.7, -w*4.2], [w*0.6, -w*1.2], [-w*0.6, -w*1.2]], g, '#1c0c02', 4*s); poly(ctx, [[-w, -w*1.2], [w, -w*1.2], [w*1.08, 0], [w*0.55, w*0.4], [-w*0.55, w*0.4], [-w*1.08, 0]], g, '#1c0c02', 4*s);
          for (let i = -1; i <= 1; i++) { ctx.strokeStyle = '#3a1c08'; ctx.lineWidth = 5*s; ctx.beginPath(); ctx.moveTo(i*w*0.5, -w*0.5); ctx.lineTo(i*w*0.5, w*0.36); ctx.stroke(); } lit(ctx, () => path(ctx, [[0, -w*4], [w*0.14, -w*2.6], [-w*0.1, -w*1.5], [0, -w*0.4]], '255,160,40', 9*s, 0.9)); });
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 175*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 300*s, this.c, fade(p, 0.6)); const t = seg(p, hp, 0.94); pillar(ctx, G.tx, G.floorY, 110*s*Math.sin(PI*t), this.c, Math.sin(PI*t)*0.8); });
  const hammer = (ctx, L_, s, a) => at(ctx, 0, 0, 0, a, () => { ctx.strokeStyle = '#2a1404'; ctx.lineWidth = 17*s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L_, 0); ctx.stroke(); ctx.strokeStyle = '#8a5c30'; ctx.lineWidth = 10*s; ctx.stroke();
    const g = ctx.createLinearGradient(0, -62*s, 0, 62*s); g.addColorStop(0, '#707ba6'); g.addColorStop(0.45, '#ffffff'); g.addColorStop(1, '#66709a'); poly(ctx, [[L_ - 34*s, -66*s], [L_ + 34*s, -66*s], [L_ + 40*s, 0], [L_ + 34*s, 66*s], [L_ - 34*s, 66*s]], g, '#14142a', 4*s); for (const y of [-40, 40]) poly(ctx, [[L_ - 40*s, (y - 8)*s], [L_ + 40*s, (y - 8)*s], [L_ + 40*s, (y + 8)*s], [L_ - 40*s, (y + 8)*s]], '#e0ac3a', '#3a2408', 2*s); });
  def('h_hephaestus', '255,120,30', 'dash',
    function(ctx, G, p, hp, n){ const s = G.sc, dir = n % 2 ? 1 : -1, L_ = 200*s, k = eIn(seg(p, 0.06, hp)), px = G.tx + dir*150*s, py = G.ty - 90*s, to = dir > 0 ? PI - 0.45 : 0.45, an = lerp(-PI/2, to, k);
      ctx.save(); ctx.translate(px, py); ctx.rotate(an); hammer(ctx, L_, s, seg(p, 0, 0.08)*fade(p, 0.6)); ctx.restore();
      const t = seg(p, hp, 0.9); if (t > 0 && t < 1) lit(ctx, () => { for (let i = 0; i < 22; i++) { const a = -PI*rnd(i + n), d = (40 + rnd(i + 5)*170)*s*eOut(t); ctx.strokeStyle = rgb(i % 2 ? '255,230,120' : '255,130,30', 1 - t); ctx.lineWidth = 3*s; ctx.beginPath(); ctx.moveTo(G.tx + Math.cos(a)*d, G.ty + Math.sin(a)*d + t*t*90*s); ctx.lineTo(G.tx + Math.cos(a)*(d + 22*s), G.ty + Math.sin(a)*(d + 22*s) + t*t*90*s); ctx.stroke(); } });
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 110*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 200*s, this.c, fade(p, 0.55)); },
    both(erupt(SH.flame, { n: 9, w: 320, size: 92, imp: 150 }), function(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 10; i++) { const d = i*0.03, k = seg(p, hp*0.4 + d, hp + 0.25 + d); if (k <= 0 || k >= 1) continue; const x = G.tx + (rnd(i + 11) - 0.5)*380*s, y = lerp(G.floorY - 380*s, G.floorY - 10*s, eIn(k)); SH.drop('#ff9a28', '#5a1800')(ctx, x, y, 15*s, PI/2, 1); } }));
  def('h_poseidon', '70,190,255', 'cast',
    function(ctx, G, p, hp, n){ const s = G.sc, k = eIn(seg(p, 0.04, hp)), x = lerp(G.sx, G.tx - 30*s, k), y = lerp(G.sy - 40*s, G.ty, k), an = Math.atan2(G.ty - G.sy + 40*s, G.tx - G.sx), a = seg(p, 0, 0.1)*fade(p, 0.58);
      lit(ctx, () => path(ctx, [[lerp(G.sx, x, 0.4), lerp(G.sy - 40*s, y, 0.4)], [x, y]], this.c, 26*s, a*0.55));
      at(ctx, x, y, an, a, () => { const g = '#e8c060'; ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 17*s; ctx.beginPath(); ctx.moveTo(-230*s, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.strokeStyle = g; ctx.lineWidth = 10*s; ctx.stroke(); for (const d of [-1, 0, 1]) poly(ctx, [[-10*s, d*40*s - 9*s], [(d ? 62 : 92)*s, d*40*s], [-10*s, d*40*s + 9*s]], g, '#3a2408', 2.5*s); poly(ctx, [[-22*s, -52*s], [-4*s, -52*s], [-4*s, 52*s], [-22*s, 52*s]], g, '#3a2408', 2.5*s); });
      rings('200,245,255', { n: 3, imp: 0 }).call(this, ctx, G, p, hp); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 100*s, this.c); const t = seg(p, hp, 0.96); if (t > 0 && t < 1) for (let i = 0; i < 12; i++) SH.drop('#bfefff', '#1c6a9a')(ctx, G.tx + (rnd(i + n) - 0.5)*260*s*t, G.ty - Math.sin(PI*t)*(60 + rnd(i + 2)*120)*s + t*60*s, 11*s, t*8 + i, 1 - t); },
    both(wave('40,150,235', '215,250,255'), rain(SH.drop('#8fd8ff', '#0c4a7a'), { n: 14, w: 340, imp: 130 })));
  def('h_athena', '255,225,140', 'dash',
    function(ctx, G, p, hp, n){ const s = G.sc, y = G.ty + [-24, 22, -2][n % 3]*s, k = eIn(seg(p, 0.02, hp)), x = lerp(G.sx, G.tx + 24*s, k) - seg(p, hp + 0.18, 1)*-120*s, a = seg(p, 0, 0.08)*fade(p, 0.52);
      at(ctx, x, y, PI, a, () => { ctx.strokeStyle = '#3a2008'; ctx.lineWidth = 14*s; ctx.beginPath(); ctx.moveTo(-60*s, 0); ctx.lineTo(-290*s, 0); ctx.stroke(); ctx.strokeStyle = '#c89a50'; ctx.lineWidth = 8*s; ctx.stroke(); });
      at(ctx, x, y, PI, a, () => poly(ctx, [[40*s, 0], [-24*s, -22*s], [-64*s, 0], [-24*s, 22*s]], '#eef2ff', '#2a2c54', 2.5*s));
      lit(ctx, () => path(ctx, [[x + 40*s, y], [x + 300*s, y]], this.c, 5*s, a*0.6)); impact(ctx, G.tx, y, seg(p, hp, hp + 0.42), 76*s, this.c); },
    function(ctx, G, p, hp){ const s = G.sc, a = seg(p, 0, 0.16)*fade(p, 0.66), k = eOut(seg(p, 0.02, hp*0.8)), x = lerp(G.sx, G.tx + 250*s, k), y = G.ty - 120*s, r = 96*s;
      at(ctx, x, y, 0, a, () => { dot(ctx, 0, 0, r, r, '#c89028', '#3a2408', 6*s); dot(ctx, 0, 0, r*0.8, r*0.8, '#8a4a22', '#f8e0a0', 4*s); for (let i = 0; i < 11; i++) { const an = i/11*TAU; ctx.strokeStyle = '#4a8a2a'; ctx.lineWidth = 7*s; ctx.beginPath(); ctx.moveTo(Math.cos(an)*r*0.3, Math.sin(an)*r*0.3); ctx.quadraticCurveTo(Math.cos(an + 0.5)*r*0.62, Math.sin(an + 0.5)*r*0.62, Math.cos(an + Math.sin(p*14 + i)*0.25)*r*0.75, Math.sin(an + Math.sin(p*14 + i)*0.25)*r*0.75); ctx.stroke(); }
          dot(ctx, 0, 0, r*0.34, r*0.38, '#d8c8a0', '#3a2408', 3*s); for (const q of [-1, 1]) dot(ctx, q*r*0.13, -r*0.06, r*0.075, r*0.055, '#f0fff0'); ctx.strokeStyle = '#3a1808'; ctx.lineWidth = 4*s; ctx.beginPath(); ctx.arc(0, r*0.2, r*0.12, PI*1.15, PI*1.85); ctx.stroke(); });
      const g = seg(p, hp*0.75, hp + 0.3), ga = Math.sin(PI*g); if (ga > 0) lit(ctx, () => { ctx.fillStyle = `rgba(190,255,150,${0.34*ga})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(G.tx - 110*s, G.ty - 110*s); ctx.lineTo(G.tx - 110*s, G.floorY); ctx.closePath(); ctx.fill(); for (const q of [-1, 1]) glowDot(ctx, x + q*r*0.13, y - r*0.06, 36*s, '200,255,160', ga); });
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 130*s, this.c); sigil(ctx, G.tx, G.floorY, 170*s*eOut(seg(p, hp, hp + 0.25)), p*3, this.c, fade(p, 0.6)); Q.motes(ctx, G.tx, G.ty, seg(p, hp, 1), 14, 170*s, this.c, 5*s, 30*s); });
  def('h_zeus', '150,180,255', 'cast',
    function(ctx, G, p, hp, n){ const s = G.sc, a = seg(p, hp - 0.06, hp)*(1 - seg(p, hp + 0.14, hp + 0.34)), c = eOut(seg(p, 0, hp)), top = G.floorY - 520*s; lit(ctx, () => glowDot(ctx, G.tx, top, (60 + c*110)*s, this.c, c*fade(p, 0.55)));
      zig(ctx, G.tx + (rnd(n) - 0.5)*130*s, top, G.tx, G.ty, 13*s, this.c, a*(0.6 + 0.4*Math.sin(p*90)), 11 + n*7 + (p*30 | 0), 130*s); for (const q of [-1, 1]) zig(ctx, G.tx, G.ty - 110*s, G.tx + q*130*s, G.floorY, 5*s, this.c, a*0.8, 31 + q + n, 50*s);
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 105*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.18)), 180*s, this.c, fade(p, 0.55)); },
    function(ctx, G, p, hp){ const s = G.sc, top = G.floorY - 540*s; sigil(ctx, G.tx, top + 60*s, 210*s*eOut(seg(p, 0, hp*0.7)), p*5, this.c, fade(p, 0.66));
      for (let i = 0; i < 7; i++) { const at_ = hp - 0.14 + i*0.065, a = seg(p, at_ - 0.03, at_)*(1 - seg(p, at_ + 0.07, at_ + 0.2)), x = G.tx + [-180, 130, -60, 200, -120, 60, 0][i]*s; zig(ctx, x + (rnd(i) - 0.5)*90*s, top, x, G.floorY, (i === 6 ? 20 : 8)*s, this.c, a, 50 + i*9, (i === 6 ? 150 : 90)*s); impact(ctx, x, G.floorY, seg(p, at_, at_ + 0.24), (i === 6 ? 150 : 46)*s, this.c); }
      const t = seg(p, hp + 0.25, 0.97); pillar(ctx, G.tx, G.floorY, 120*s*Math.sin(PI*t), this.c, Math.sin(PI*t)*0.7); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp + 0.2, hp + 0.4)), 280*s, this.c, fade(p, 0.66)); });
  const darkFeather = SH.petal('#1c1030', '#b890ff');
  def('h_lucifer', '180,100,255', 'dash',
    both(slash('235,225,255', { n: 4, r: 122, w: 19, imp: 90 }), function(ctx, G, p, hp){ const s = G.sc; const t = seg(p, hp, 0.97); if (t > 0 && t < 1) for (let i = 0; i < 12; i++) darkFeather(ctx, G.tx + (rnd(i) - 0.5)*330*s*eOut(t), G.ty - Math.sin(PI*t)*(50 + rnd(i + 2)*110)*s + t*90*s, 17*s, t*6 + i, 1 - t); }),
    both(swirl(darkFeather, { n: 34, r0: 290, size: 22, turn: 9, imp: 150 }), function(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, hp*0.4, hp)), t = seg(p, hp, 0.95), up = Math.sin(PI*t);
      if (k > 0 && k < 1) lit(ctx, () => glowDot(ctx, G.tx, lerp(G.floorY - 480*s, G.ty, k), 80*s, '255,240,200', 1)); pillar(ctx, G.tx, G.floorY, 130*s*up, '120,50,220', up); pillar(ctx, G.tx, G.floorY, 46*s*up, '255,235,190', up*0.9); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 320*s, this.c, fade(p, 0.66)); sigil(ctx, G.tx, G.floorY, 200*s*eOut(seg(p, hp, hp + 0.25)), -p*3, this.c, fade(p, 0.6)); }));
  def('h_hades', '110,240,200', 'cast',
    function(ctx, G, p, hp, n){ const s = G.sc, k = eIn(seg(p, 0.04, hp)), x = lerp(G.sx, G.tx - 20*s, k), y = lerp(G.sy - 40*s, G.ty, k) + Math.sin(PI*k)*(n % 2 ? 60 : -60)*s, a = seg(p, 0, 0.1)*fade(p, 0.56);
      lit(ctx, () => { for (let i = 1; i < 8; i++) glowDot(ctx, lerp(G.sx, x, 1 - i*0.09), lerp(G.sy - 40*s, y, 1 - i*0.09) + Math.sin(i + p*20)*12*s, (46 - i*4)*s, i % 2 ? '130,90,230' : this.c, a*(1 - i*0.11)); });
      at(ctx, x, y, Math.atan2(G.ty - G.sy, G.tx - G.sx), a, () => { ctx.strokeStyle = '#05030c'; ctx.lineWidth = 16*s; ctx.beginPath(); ctx.moveTo(-200*s, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.strokeStyle = '#6a5c9c'; ctx.lineWidth = 9*s; ctx.stroke(); for (const d of [-1, 1]) poly(ctx, [[-6*s, d*8*s], [30*s, d*36*s], [112*s, d*22*s], [44*s, d*18*s], [16*s, d*4*s]], '#e4e8ff', '#1c1430', 2.5*s); });
      impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 110*s, this.c); Q.motes(ctx, G.tx, G.ty, seg(p, hp, 1), 14, 150*s, this.c, 5*s, 40*s); },
    function(ctx, G, p, hp){ const s = G.sc, a = seg(p, 0, 0.14)*fade(p, 0.68);
      at(ctx, G.tx, G.floorY, 0, a, () => { dot(ctx, 0, 0, 230*s, 58*s, 'rgba(8,2,18,0.88)', 'rgba(130,240,200,0.8)', 4*s); });
      for (let i = 0; i < 7; i++) { const u = i - 3, k = eOut(seg(p, hp*0.35 + Math.abs(u)*0.03, hp + 0.05)) - eIn(seg(p, 0.78, 0.98)); if (k <= 0) continue; const x = G.tx + u*54*s, h = (130 - Math.abs(u)*16)*s*k;
        at(ctx, x, G.floorY, u*0.06 + Math.sin(p*18 + i)*0.05, a, () => { ctx.strokeStyle = '#1c1030'; ctx.lineCap = 'round'; ctx.lineWidth = 21*s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke(); ctx.strokeStyle = '#7ce8c8'; ctx.lineWidth = 9*s; ctx.stroke(); for (const f of [-1, 0, 1]) { ctx.strokeStyle = '#a8ffe4'; ctx.lineWidth = 6*s; ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(f*26*s, -h - 34*s, f*14*s - u*4*s, -h - 56*s*k); ctx.stroke(); } }); }
      swirl(SH.orb('170,255,225'), { n: 16, r0: 260, size: 15, turn: 6, imp: 130 }).call(this, ctx, G, p, hp); });

  // ═══════════ names and framing ═══════════
  Object.assign(R.bossFrame, {
    h_talos:      { pl: 0.5,  body: 1, mk: 1.85, face: 2.9,  sink: 0.45, hw: 1.6,  map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_hephaestus: { pl: 0.5,  body: 1, mk: 1.85, face: 2.5,  sink: 0.45, hw: 1.7,  map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_athena:     { pl: 0.5,  body: 1, mk: 1.85, face: 2.1,  sink: 0.45, hw: 1.5,  map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_hades:      { pl: 0.48, body: 1, mk: 1.95, face: 2.6,  sink: 0.45, hw: 1.7,  map: { near: 1700, z: 0.24, pan: 660, reach: 620 } },
    h_lucifer:    { pl: 0.72, mk: 1.75, map: { near: 1300, z: 0.32, pan: 420, reach: 560 } } });
  const BS = R.HEAVEN_BOSSES, before = (id, ...b) => BS.splice(BS.findIndex(x => x.id === id), 0, ...b);
  before('h_zeus', { id: 'h_talos', vi: 'Người Đồng Khổng Lồ', en: 'The Bronze Giant', zone: 4, el: 'fire', k: 1.4 }, { id: 'h_hephaestus', vi: 'Thần Lò Rèn', en: 'God of the Forge', zone: 4, el: 'fire', k: 1.4 });
  before('h_ophanim', { id: 'h_hades', vi: 'Thần Âm Phủ', en: 'God of the Underworld', zone: 4, el: 'dark', k: 1.4 });
  for (const b of BS) { const f = R.bossFrame[b.id]; if (f && f.mk && b.zone === 4) b.mk = f.mk; }
  if (R.bossBox) Object.assign(R.bossBox, { h_talos: [1.55, 3.55], h_hephaestus: [1.7, 3.2], h_hades: [1.45, 3.6] });
})();
