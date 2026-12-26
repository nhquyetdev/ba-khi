// v2.16 — Heaven bosses, part 3: Lucifer, Ophanim, Seraphim, Deus. Same kit and look as render25/26.
// The fight flags still work: fx.fallen (Lucifer), fx.closed (Ophanim), fx.ph 1..3 + fx.twisted (Seraphim), fx.form (Deus).
(() => {
  const TAU = Math.PI*2, X = R.extra, lerp = (a, b, t) => a + (b - a)*t;
  const { part, put, glow, ground, motes, wing, F, O, L, grad, M, MET, limb, feather, ell } = R.bossKit;
  const add = (ctx, fn) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
  const side = (ctx, p, S, k, x, y, rot, sc) => put(ctx, p, S, k*x, y, k*rot, k*sc, sc);
  const chain = (ctx, S, time, pts, col, swing, n = 18, r = 0.038) => { const [[x0, y0], [x1, y1], [x2, y2]] = pts; ctx.save(); ctx.lineWidth = S*0.016;
    for (let i = 0; i < n; i++) { const t = i/(n - 1), a = 1 - t, x = a*a*x0 + 2*a*t*x1 + t*t*x2, y = a*a*y0 + 2*a*t*y1 + t*t*y2 + Math.sin(time*1.6 + t*4)*swing*Math.sin(t*Math.PI), an = Math.atan2(2*a*(y1 - y0) + 2*t*(y2 - y1), 2*a*(x1 - x0) + 2*t*(x2 - x1));
      ctx.strokeStyle = '#140e22'; ctx.lineWidth = S*0.026; ctx.beginPath(); ctx.ellipse(x*S, y*S, r*S, r*S*(i % 2 ? 0.3 : 0.62), an, 0, TAU); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = S*0.013; ctx.stroke(); } ctx.restore(); };

  // ═══════════ Lucifer — the Black Seraph: three wings of light, three of night; armour split down the middle, the morning star in his chest ═══════════
  X.h_lucifer = (ctx, S, time, v) => {
    const f = !!(v.fx && v.fx.fallen), br = Math.sin(time*1.3)*0.015, lf = Math.sin(time*1.0)*0.05, K = f ? '-f' : '', fl = Math.sin(time*1.4)*0.045;
    ground(ctx, S, f ? '255,60,90' : '235,225,255', f ? time*1.6 : time*0.7, 1.25);
    glow(ctx, S, -0.7, -2.0, 1.7, f ? '255,30,60' : '255,246,215', 0.42); glow(ctx, S, 0.7, -2.0, 1.7, f ? '255,30,60' : '170,80,230', 0.42);
    const up = -1.95 + br + lf;
    for (const k of [-1, 1]) { const w = wing(S, f ? (k < 0 ? 'blood' : 'black') : (k < 0 ? 'white' : 'black'), f ? '#ff2030' : null);
      side(ctx, w, S, k, 0.16, up + 0.56, 0.78 + fl*0.5, 0.62); side(ctx, w, S, k, 0.2, up + 0.22, 0.12 + fl*0.7, 0.82); side(ctx, w, S, k, 0.14, up, -0.62 - fl, 0.96); }
    put(ctx, part('luc-cape' + K, S, [-0.8, -2.2, 0.8, 0.12], c => { F(c, [[-0.3, -1.85 + -0.1], [0.3, -1.95], [0.55, -1.2, 0.74, -0.04], [0.5, -0.2], [0.42, 0.06], [0.22, -0.14], [0, 0.04], [-0.22, -0.14], [-0.42, 0.06], [-0.5, -0.2], [-0.74, -0.04], [-0.55, -1.2, -0.3, -1.95]], grad(c, 0, -1.9, 0, 0, f ? ['#4a0c14', '#2a060c', '#0c0206'] : ['#3a2c5a', '#201838', '#0a0614']), '#05020a', 0.018);
      for (let i = -3; i <= 3; i++) if (i) L(c, [[i*0.07, -1.75], [i*0.18, -0.95, i*0.2, -0.18]], 'rgba(255,255,255,0.1)', 0.035);
      for (const k of [-1, 1]) F(c, [[k*0.04, -2.12], [k*0.16, -2.2, k*0.3, -2.16], [k*0.34, -1.6, k*0.3, -0.6], [k*0.22, -1.0, k*0.2, -0.5], [k*0.1, -1.3, k*0.04, -1.7]], grad(c, 0, -2.2, 0, -0.5, f ? ['#3a1018', '#14040a'] : ['#ffffff', '#c8cee8']), f ? '#8a1020' : '#8088b0', 0.012); }), S, 0, br + lf*0.5, Math.sin(time*0.9)*0.012);   // cape and long hair
    put(ctx, part('luc-body' + K, S, [-0.86, -2.42, 0.86, 0.06], c => {
      for (const k of [-1, 1]) { const m = f ? 'dark' : (k < 0 ? 'gold' : 'dark'), tr = f ? '#e8203a' : (k < 0 ? '#fff4c0' : '#a878e8');
        F(c, [[k*0.01, -1.12], [k*0.27, -1.12], [k*0.3, -0.82, k*0.24, -0.6], [k*0.3, -0.34, k*0.22, -0.14], [k*0.3, 0.0], [k*0.12, 0.05], [k*0.08, -0.14], [k*0.04, -0.34, k*0.08, -0.6], [k*0.02, -0.86, k*0.01, -1.12]], M(c, m, k*0.01, k*0.3), '#140a20');          // long greaves
        F(c, [[k*0.17, -0.78], [k*0.28, -0.6], [k*0.16, -0.38], [k*0.07, -0.6]], M(c, m, k*0.07, k*0.28), tr, 0.018); L(c, [[k*0.18, -0.38], [k*0.17, -0.1]], tr, 0.014);
        for (let i = 0; i < 3; i++) F(c, [[k*0.05, -1.14 + i*0.13], [k*(0.27 + i*0.05), -1.2 + i*0.13], [k*(0.3 + i*0.07), -0.94 + i*0.13], [k*0.1, -0.98 + i*0.13]], M(c, m, k*0.05, k*(0.3 + i*0.07)), tr, 0.012);   // tassets
        F(c, [[0, -1.9], [k*0.2, -1.94], [k*0.46, -1.78], [k*0.4, -1.5, k*0.24, -1.32], [k*0.2, -1.12], [0, -1.04]], M(c, m, 0, k*0.46), '#140a20', 0.016);                             // cuirass, split
        L(c, [[k*0.36, -1.62], [k*0.2, -1.48, k*0.02, -1.6]], tr, 0.02); for (const y of [-1.34, -1.23]) L(c, [[k*0.19, y - 0.02], [0, y + 0.03]], tr, 0.014);
        limb(c, [[k*0.44, -1.72], [k*0.7, -1.46], [k*0.76, -1.2]], 0.15, f ? '#3a2448' : (k < 0 ? '#e0ac3a' : '#443860')); O(c, k*0.77, -1.14, 0.08, 0.085, '#f0d8cc', '#4a2a28'); O(c, k*0.75, -1.25, 0.09, 0.06, M(c, m, k*0.66, k*0.84), tr, 0.012);
        // swept blade pauldrons
        for (let i = 0; i < 3; i++) F(c, [[k*(0.3 + i*0.02), -1.84 + i*0.11], [k*(0.66 - i*0.03), -2.08 + i*0.2, k*(0.82 - i*0.09), -2.2 + i*0.27], [k*(0.66 - i*0.05), -1.82 + i*0.17, k*(0.46 - i*0.02), -1.62 + i*0.07]], M(c, m, k*0.3, k*0.82), tr, 0.016); }
      L(c, [[0, -1.9], [0, -1.06]], f ? '#ff2040' : '#e8c860', 0.022);
      F(c, [[-0.24, -1.14], [0.24, -1.14], [0.14, -1.04], [0, -0.82], [-0.14, -1.04]], M(c, f ? 'dark' : 'gold', -0.24, 0.24), '#140a20');
      // face, silver hair
      F(c, [[-0.12, -1.98], [0.12, -1.98], [0.09, -1.86], [-0.09, -1.86]], '#e0c4bc', '#4a2a28', 0.01);
      F(c, [[0, -2.42], [-0.22, -2.4, -0.2, -2.12], [-0.21, -1.92, -0.32, -1.7], [-0.14, -1.86, -0.11, -2.04], [0.11, -2.04], [0.14, -1.86, 0.32, -1.7], [0.21, -1.92, 0.2, -2.12], [0.22, -2.4, 0, -2.42]], grad(c, -0.3, -2.4, 0.3, -1.8, f ? ['#3a1a28', '#14060c'] : ['#ffffff', '#c4cae4']), f ? '#8a1020' : '#6a70a0', 0.014);
      F(c, [[-0.13, -2.24], [0.13, -2.24], [0.135, -2.08, 0.07, -1.99], [0, -1.93], [-0.07, -1.99], [-0.135, -2.08, -0.13, -2.24]], grad(c, -0.14, 0, 0.14, 0, ['#e0c0b4', '#fbeae0', '#d0aca4']), '#4a2a28', 0.012);
      for (const k of [-1, 1]) { L(c, [[k*0.115, -2.18], [k*0.02, -2.14]], '#2a1420', 0.018); O(c, k*0.062, -2.11, 0.027, 0.014, f ? '#8a0010' : '#2a3a6a'); }
      L(c, [[0, -2.11], [-0.012, -2.05, 0.012, -2.048]], '#a87868', 0.009); L(c, [[-0.038, -2.0], [0.0, -1.985, 0.04, -2.008]], '#8a3040', 0.013);
      F(c, [[-0.15, -2.28], [-0.1, -2.4, 0.04, -2.38], [0.17, -2.36, 0.15, -2.14], [0.11, -2.27], [0.02, -2.31], [-0.02, -2.19], [-0.08, -2.31]], grad(c, -0.15, -2.4, 0.15, -2.2, f ? ['#3a1a28', '#14060c'] : ['#ffffff', '#cdd3ec']), f ? '#8a1020' : '#6a70a0', 0.012);
    }), S, 0, br + lf);
    // the halo, cracked into thorns
    const hy = -2.62 + br + lf;
    put(ctx, part('luc-halo' + K, S, [-0.46, -0.34, 0.46, 0.2], c => { const col = f ? '#c01830' : '#ffe79a';
      for (const [a0, a1] of [[0.25, 1.35], [1.55, 2.7], [2.85, 6.05]]) { c.beginPath(); c.ellipse(0, 0, 0.32, 0.09, 0, a0, a1); c.strokeStyle = col; c.lineWidth = 0.042; c.stroke(); }
      for (let i = 0; i < 9; i++) { const a = Math.PI*(1.05 + i*0.11), x = Math.cos(a)*0.32, y = Math.sin(a)*0.09, h = 0.1 + (i % 3)*0.06 + (i === 4 ? 0.06 : 0); F(c, [[x - 0.028, y], [x + Math.cos(a)*0.06, y - h], [x + 0.028, y]], col); } }, { light: 0, ol: f ? '#2a0008' : '#8a5a14' }), S, 0, hy);
    glow(ctx, S, 0, hy - 0.06, 0.55, f ? '255,30,50' : '255,240,180', 0.55);
    glow(ctx, S, -0.062, -2.11 + br + lf, 0.1, f ? '255,40,40' : '190,225,255', 1); glow(ctx, S, 0.062, -2.11 + br + lf, 0.1, f ? '255,40,40' : '215,160,255', 1);
    // the morning star
    const sy = -1.52 + br + lf, pu = 0.7 + 0.3*Math.sin(time*3);
    glow(ctx, S, 0, sy, 0.55, f ? '255,30,60' : '255,248,215', pu);
    ctx.save(); ctx.translate(0, sy*S); ctx.rotate(time*0.5); ctx.fillStyle = f ? '#ff3050' : '#fffce8'; ctx.beginPath(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 0.032 : (k % 4 ? 0.085 : 0.17), a = k/16*TAU; ctx.lineTo(Math.cos(a)*r*S, Math.sin(a)*r*S); } ctx.fill(); ctx.restore();
    // the blade of the morning, point down beside him
    const bx = 1.0, by = -1.42 + Math.sin(time*1.7)*0.07;
    glow(ctx, S, bx, by + 0.6, 0.6, f ? '255,40,60' : '255,245,200', 0.5);
    put(ctx, part('luc-blade' + K, S, [-0.3, -0.5, 0.3, 1.5], c => { F(c, [[-0.085, 0], [0.085, 0], [0.07, 0.6, 0.095, 0.9], [0, 1.46], [-0.095, 0.9], [-0.07, 0.6, -0.085, 0]], grad(c, -0.1, 0, 0.1, 0, f ? ['#8a0018', '#ff6a6a', '#5a000c'] : ['#c8d0f0', '#ffffff', '#f0d888']), f ? '#2a0008' : '#5a5a90'); L(c, [[0, 0.08], [0, 1.28]], f ? '#ffd0c0' : '#ffd860', 0.022);
      for (const k of [-1, 1]) F(c, [[0, -0.07], [k*0.14, -0.04, k*0.28, -0.2], [k*0.22, 0.04, k*0.1, 0.09], [0, 0.04]], M(c, f ? 'dark' : 'gold', -0.28, 0.28), '#1a0c14', 0.014);
      c.fillStyle = '#2a1a30'; c.fillRect(-0.03, -0.36, 0.06, 0.3); O(c, 0, -0.41, 0.055, 0.065, M(c, f ? 'dark' : 'gold', -0.06, 0.06), '#1a0c14'); O(c, 0, -0.01, 0.038, 0.045, f ? '#ff2040' : '#8ac8ff', '#1a0c14'); }, { light: 0 }), S, bx, by, -0.1);
    // broken chains
    for (const k of [-1, 1]) chain(ctx, S, time + k, [[k*0.76, -1.23 + br + lf], [k*(0.98 + Math.sin(time*1.2 + k)*0.06), -0.95], [k*(0.82 + Math.sin(time*1.5 + k)*0.1), -0.42]], f ? '#a83a48' : '#b8bcd0', 0.05, 11);
    add(ctx, () => { for (let i = 0; i < 24; i++) { const t = (time*0.16 + i*0.618) % 1, k = i % 2 ? 1 : -1, x = k*(0.35 + ((i*0.37) % 1.7)) + Math.sin(time + i)*0.14; ctx.fillStyle = f ? `rgba(255,60,70,${0.75*Math.sin(t*Math.PI)})` : (k < 0 ? `rgba(255,255,255,${0.75*Math.sin(t*Math.PI)})` : `rgba(160,90,220,${0.75*Math.sin(t*Math.PI)})`);
      ctx.save(); ctx.translate(x*S, (-3.0 + t*3.0)*S); ctx.rotate(time*1.2 + i); ctx.beginPath(); ctx.ellipse(0, 0, S*0.022, S*0.075, 0, 0, TAU); ctx.fill(); ctx.restore(); } });
  };

  // ═══════════ Ophanim — wheels within wheels: thick burning rings studded with eyes around one great eye. fx.closed → every eye shuts ═══════════
  X.h_ophanim = (ctx, S, time, v) => {
    const closed = !!(v.fx && v.fx.closed), cy = -1.75 + Math.sin(time*1.1)*0.07;
    ground(ctx, S, '255,160,60', time*1.3, 1.3);
    glow(ctx, S, 0, cy, 2.1, '255,140,40', 0.45);
    const fw = wing(S, 'gold', '#d83a10'), fl = Math.sin(time*1.3)*0.06;
    for (const k of [-1, 1]) { side(ctx, fw, S, k, 0.25, cy - 0.1, -0.5 - fl, 0.82); side(ctx, fw, S, k, 0.25, cy + 0.2, 0.62 + fl, 0.62); }
    const eyeP = shut => part('oph-eye' + (shut ? '-s' : ''), S*1.3, [-0.15, -0.11, 0.15, 0.11], c => { F(c, [[-0.13, 0], [0, -0.14, 0.13, 0], [0, 0.14, -0.13, 0]], shut ? M(c, 'gold', -0.13, 0.13) : '#fff8e8', '#5a2000', 0.018);
      if (shut) { L(c, [[-0.11, 0], [0, 0.05, 0.11, 0]], '#4a1800', 0.022); for (let i = -2; i <= 2; i++) L(c, [[i*0.04, 0.027], [i*0.05, 0.075]], '#4a1800', 0.012); }
      else { O(c, 0, 0, 0.052, 0.058, '#e04808', '#5a1000', 0.01); O(c, 0, 0, 0.018, 0.048, '#140400'); O(c, -0.018, -0.022, 0.014, 0.014, '#ffffff'); } }, { light: 0 });
    // each ring is split into its far half and its near half so the wheels pass through one another
    const RG = [[0.32, time*0.55, 1.3, 14, 0.13], [-0.72, time*0.42 + 1.3, 1.04, 11, 0.115], [1.3, time*0.72 + 2.2, 0.8, 9, 0.1]];
    const ring = ([tilt, rot, r, n, w], near) => { const ry = r*(Math.abs(Math.cos(rot))*0.8 + 0.12), a0 = near ? 0 : Math.PI, a1 = a0 + Math.PI;
      ctx.save(); ctx.translate(0, cy*S); ctx.rotate(tilt); ctx.lineCap = 'round'; const arc = (col, lw, off = 0) => { ctx.strokeStyle = col; ctx.lineWidth = lw*S; ctx.beginPath(); ctx.ellipse(0, off*S, r*S, ry*S, 0, a0, a1); ctx.stroke(); };
      arc('#2a1000', w + 0.04); arc(near ? '#c8861c' : '#8a5410', w); arc(near ? '#ffd35a' : '#c8902a', w*0.5, -w*0.12); arc('rgba(255,248,200,0.8)', w*0.12, -w*0.28);
      for (let i = 0; i < n; i++) { const a = (i/n*TAU + time*0.28) % TAU, s = Math.sin(a); if ((s >= 0) !== near) continue; const x = Math.cos(a)*r, y = s*ry, shut = closed || Math.sin(time*0.9 + i*1.7 + r*5) > 0.93, sc = near ? 1.08 : 0.82, ang = Math.atan2(ry*Math.cos(a), -r*Math.sin(a)); const p = eyeP(shut);
        ctx.save(); ctx.translate(x*S, y*S); ctx.rotate(Math.cos(ang) < 0 ? ang + Math.PI : ang); ctx.scale(sc*S, sc*S); ctx.drawImage(p.c, p.x, p.y, p.w, p.h); ctx.restore(); }
      ctx.restore();
      add(ctx, () => { ctx.translate(0, cy*S); ctx.rotate(tilt); ctx.strokeStyle = 'rgba(255,110,20,0.22)'; ctx.lineWidth = S*w*2.3; ctx.beginPath(); ctx.ellipse(0, 0, r*S, ry*S, 0, a0, a1); ctx.stroke(); });
      for (let i = 0; i < 4; i++) { const a = a0 + (i + 0.5)/4*Math.PI + Math.sin(time*3 + i)*0.1, x = Math.cos(a)*r, y = Math.sin(a)*ry; glow(ctx, S, x*Math.cos(tilt) - y*Math.sin(tilt), cy + x*Math.sin(tilt) + y*Math.cos(tilt) - 0.08, 0.2 + 0.06*Math.sin(time*9 + i*2 + r), '255,130,30', 0.55); } };
    for (const g of RG) ring(g, false);
    glow(ctx, S, 0, cy, 0.85, closed ? '255,110,30' : '255,225,150', 0.9);
    const bl = closed ? 0.05 : Math.max(0.18, Math.min(1, Math.abs(Math.sin(time*0.4))*1.7)), lx = Math.sin(time*0.7)*0.07;
    ctx.save(); ctx.translate(0, cy*S); ctx.scale(S, S);
    const lid = k => { ctx.beginPath(); ctx.moveTo(-0.52, 0); ctx.quadraticCurveTo(0, -0.6*k, 0.52, 0); ctx.quadraticCurveTo(0, 0.6*k, -0.52, 0); ctx.closePath(); };
    ctx.lineJoin = 'round'; lid(1); ctx.fillStyle = grad(ctx, 0, -0.32, 0, 0.32, ['#ffe79a', '#c8861c', '#7a4a0c']); ctx.fill(); ctx.strokeStyle = '#2a1000'; ctx.lineWidth = 0.075; ctx.stroke(); ctx.strokeStyle = '#ffd35a'; ctx.lineWidth = 0.035; ctx.stroke();
    ctx.save(); lid(bl*0.86); ctx.clip(); ctx.fillStyle = '#fff6e4'; ctx.fillRect(-0.6, -0.4, 1.2, 0.8);
    const ig = ctx.createRadialGradient(lx, 0, 0, lx, 0, 0.23); ig.addColorStop(0, '#fff088'); ig.addColorStop(0.45, '#ff6a08'); ig.addColorStop(1, '#6a0400'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(lx, 0, 0.23, 0, TAU); ctx.fill();
    ctx.fillStyle = '#120000'; ctx.beginPath(); ctx.ellipse(lx, 0, 0.042, 0.18, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx - 0.07, -0.085, 0.038, 0, TAU); ctx.fill(); ctx.restore();
    lid(bl*0.86); ctx.strokeStyle = '#4a1800'; ctx.lineWidth = 0.035; ctx.stroke();
    if (closed) for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i*0.1, 0.02); ctx.lineTo(i*0.13, 0.11); ctx.strokeStyle = '#4a1800'; ctx.lineWidth = 0.025; ctx.stroke(); }
    ctx.restore();
    for (const g of RG) ring(g, true);
    motes(ctx, S, time, '255,150,40', 30, 1.5, 3.2, 0.028, 0.35);
  };

  // ═══════════ Seraphim — five tiers of wings, blindfolded, bound in golden chains. fx.ph 1→3 opens them; fx.twisted turns her crimson ═══════════
  X.h_seraphim = (ctx, S, time, v) => {
    const ph = (v.fx && v.fx.ph) || 1, tw = !!(v.fx && v.fx.twisted), open = ph === 1 ? 0.35 : ph === 2 ? 0.75 : 1, K = tw ? '-t' : '';
    const br = Math.sin(time*1.1)*0.02, hov = -0.22 + Math.sin(time*0.9)*0.05, hy = -2.02 + br + hov;
    ground(ctx, S, tw ? '255,50,60' : '255,235,190', time*(tw ? 1.8 : 0.6), 1.3);
    add(ctx, () => { for (let k = 0; k < 24; k++) { const a = k/24*TAU + time*0.07, Ln = (1.9 + (k % 3)*0.4)*(0.82 + 0.18*Math.sin(time*2 + k)), g = ctx.createLinearGradient(0, hy*S, Math.cos(a)*Ln*S, (hy + Math.sin(a)*Ln)*S);
      g.addColorStop(0, tw ? 'rgba(255,50,50,0.5)' : `hsla(${(k*15 + time*20) % 360},100%,86%,0.42)`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, hy*S); ctx.lineTo(Math.cos(a - 0.035)*Ln*S, (hy + Math.sin(a - 0.035)*Ln)*S); ctx.lineTo(Math.cos(a + 0.035)*Ln*S, (hy + Math.sin(a + 0.035)*Ln)*S); ctx.fill(); } });
    glow(ctx, S, 0, hy, 1.0, tw ? '255,40,40' : '255,250,230', 0.85);
    const name = tw ? 'blood' : 'white', eyes = tw ? '#ff1818' : (ph >= 3 ? '#e0a020' : null), w = wing(S, name, eyes);
    const TI = [[-1.66, -0.96, 0.86], [-1.5, -0.42, 1.0], [-1.34, 0.08, 0.94], [-1.12, 0.6, 0.76], [-0.9, 1.08, 0.6]];                             // height, angle, size
    for (let i = TI.length - 1; i >= 0; i--) { const [y, a, s] = TI[i], folded = 1.25 + i*0.08, ang = lerp(folded, a, open) + Math.sin(time*1.4 + i*0.8)*0.045; for (const k of [-1, 1]) side(ctx, w, S, k, 0.1, y + hov + br*0.5, ang, s*(0.68 + 0.32*open)); }
    if (ph >= 3) add(ctx, () => { for (let i = 0; i < 26; i++) { const t = (time*0.6 + i*0.618) % 1, x = Math.sin(i*2.3)*1.3*(1 - t*0.35); ctx.fillStyle = `rgba(${tw ? '255,40,30' : '255,160,50'},${0.4*(1 - t)})`; ctx.beginPath(); ctx.ellipse(x*S, (-t*3.0)*S, S*(0.085 - t*0.05), S*(0.2 - t*0.11), 0, 0, TAU); ctx.fill(); } });
    const gc = tw ? '#5a3a44' : '#f0c040';
    for (const k of [-1, 1]) { chain(ctx, S, time + k, [[k*0.2, -1.1 + br + hov], [k*0.95, -0.4], [k*1.5, 0.0]], gc, 0.07, 20); chain(ctx, S, time + k + 2, [[k*1.75, -3.25], [k*1.05, -1.9], [k*0.2, -1.4 + br + hov]], gc, 0.05, 22);
      ctx.save(); ctx.translate(k*1.5*S, 0.02*S); ctx.fillStyle = tw ? '#3a2430' : '#c89028'; ctx.strokeStyle = '#140e22'; ctx.lineWidth = S*0.018; ctx.beginPath(); ctx.moveTo(-0.11*S, 0.04*S); ctx.lineTo(-0.06*S, -0.1*S); ctx.lineTo(0.06*S, -0.1*S); ctx.lineTo(0.11*S, 0.04*S); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }   // chains to the anchors
    put(ctx, part('ser-hair' + K, S, [-0.8, -2.36, 0.8, -0.4], c => { for (const k of [-1, 1]) for (let i = 2; i >= 0; i--) F(c, [[k*0.02, -2.3], [k*(0.24 + i*0.08), -2.26, k*(0.2 + i*0.09), -1.92], [k*(0.16 + i*0.12), -1.5, k*(0.38 + i*0.12), -1.16 + i*0.2], [k*(0.42 + i*0.14), -0.82 + i*0.18, k*(0.64 - i*0.02), -0.6 + i*0.14], [k*(0.24 + i*0.1), -0.92 + i*0.14, k*(0.16 + i*0.07), -1.3], [k*(0.04 + i*0.04), -1.62, k*0.08, -1.95]], grad(c, k*0.6, -0.6, 0, -2.3, tw ? ['#5a0c14', '#2a060a', '#4a1016'] : ['#c8861c', '#ffe08a', '#f0c050']), tw ? '#1a0204' : '#8a5a14', 0.012); }), S, 0, br + hov, Math.sin(time*0.8)*0.012);
    put(ctx, part('ser-body' + K, S, [-0.84, -2.36, 0.84, 0.08], c => {
      const skin = tw ? '#c89a9a' : '#f8dcc8', edge = tw ? '#3a1018' : '#9a6a50';
      F(c, [[-0.2, -1.72], [0.2, -1.72], [0.17, -1.45, 0.13, -1.28], [0.26, -0.9, 0.6, -0.1], [0.4, -0.16], [0.3, 0.02], [0.14, -0.1], [0, 0.05], [-0.14, -0.1], [-0.3, 0.02], [-0.4, -0.16], [-0.6, -0.1], [-0.26, -0.9, -0.13, -1.28], [-0.17, -1.45, -0.2, -1.72]], grad(c, -0.55, 0, 0.55, 0, tw ? ['#1c0408', '#6a1420', '#8a1c28', '#4a0c14', '#14020a'] : ['#b8bcd8', '#f4f6ff', '#ffffff', '#dce0f2', '#a8acca']), tw ? '#05000a' : '#7078a8', 0.016);
      for (let i = -3; i <= 3; i++) if (i) L(c, [[i*0.035, -1.22], [i*0.1, -0.7, i*0.16, -0.1]], tw ? 'rgba(255,90,90,0.28)' : 'rgba(110,120,175,0.45)', 0.028);
      F(c, [[-0.15, -1.3], [0.15, -1.3], [0.16, -1.22], [0, -1.16, -0.16, -1.22]], M(c, tw ? 'dark' : 'gold', -0.16, 0.16), '#3a2408');
      F(c, [[-0.05, -1.2], [0.05, -1.2], [0.09, -0.5], [0, -0.38], [-0.09, -0.5]], M(c, tw ? 'dark' : 'gold', -0.09, 0.09), '#3a2408');
      F(c, [[-0.19, -1.74], [0, -1.66, 0.19, -1.74], [0.14, -1.5], [0, -1.45, -0.14, -1.5]], M(c, tw ? 'dark' : 'gold', -0.19, 0.19), '#3a2408'); O(c, 0, -1.56, 0.04, 0.05, tw ? '#ff2030' : '#7ac8ff', '#1a1040');
      for (const k of [-1, 1]) { limb(c, [[k*0.2, -1.68], [k*0.36, -1.38], [k*0.06, -1.36]], 0.095, skin); limb(c, [[k*0.2, -1.68], [k*0.3, -1.53]], 0.12, tw ? '#6a1420' : '#eef0fc'); limb(c, [[k*0.22, -1.375], [k*0.13, -1.37]], 0.11, tw ? '#2a1a30' : '#e0ac3a'); }
      O(c, -0.045, -1.36, 0.06, 0.05, skin, edge); O(c, 0.045, -1.37, 0.06, 0.05, skin, edge);
      for (const [x, y] of [[-0.3, -0.34], [-0.17, -0.48], [0.22, -0.3], [0.34, -0.2], [0.1, -0.2]]) { O(c, x, y, 0.055, 0.048, tw ? '#5a0008' : '#d83048', '#4a0410', 0.01); L(c, [[x - 0.025, y], [x, y - 0.03, x + 0.025, y], [x, y + 0.02, x - 0.008, y]], tw ? '#ff4040' : '#ff8a90', 0.01); }
      F(c, [[-0.05, -1.86], [0.05, -1.86], [0.06, -1.74], [-0.06, -1.74]], skin, edge, 0.01);
      F(c, [[-0.135, -2.12], [0.135, -2.12], [0.14, -1.95, 0.07, -1.87], [0, -1.8], [-0.07, -1.87], [-0.14, -1.95, -0.135, -2.12]], grad(c, -0.14, 0, 0.14, 0, tw ? ['#a87878', '#d8b0ac', '#986868'] : ['#f0c8b0', '#fce8da', '#e4b8a0']), edge, 0.012);
      L(c, [[0, -1.98], [-0.01, -1.93, 0.012, -1.928]], edge, 0.009); F(c, [[-0.042, -1.875], [0, -1.892, 0.042, -1.875], [0, -1.85, -0.042, -1.875]], tw ? '#3a0008' : '#d8485a');
      F(c, [[-0.16, -2.14], [-0.14, -2.36, 0.02, -2.32], [0.18, -2.34, 0.16, -2.12], [0.08, -2.22], [0.01, -2.27], [-0.03, -2.16], [-0.09, -2.24]], grad(c, -0.16, -2.34, 0.16, -2.1, tw ? ['#4a1016', '#2a060a'] : ['#ffe79a', '#e8a830']), tw ? '#1a0204' : '#8a5a14', 0.012);
      F(c, [[-0.145, -2.085], [0, -2.11, 0.145, -2.085], [0.14, -2.015], [0, -2.04, -0.14, -2.015]], tw ? '#2a0408' : '#ffffff', tw ? '#ff4040' : '#7078a8', 0.012);      // the blindfold
      L(c, [[-0.11, -2.06], [0, -2.085, 0.11, -2.06]], tw ? '#8a1018' : '#e0ac3a', 0.012);
      for (let i = -2; i <= 2; i++) F(c, [[i*0.055 - 0.018, -2.24 + Math.abs(i)*0.012], [i*0.075, -2.38 + Math.abs(i)*0.05], [i*0.055 + 0.018, -2.24 + Math.abs(i)*0.012]], M(c, tw ? 'dark' : 'gold', -0.16, 0.16), '#3a2408', 0.008);
    }), S, 0, br + hov);
    if (tw) { ctx.fillStyle = '#ffe0d0'; ell(ctx, S, 0.062, -2.052 + br + hov, 0.035, 0.02); ctx.fill(); glow(ctx, S, 0.062, -2.052 + br + hov, 0.2, '255,20,20', 1); ctx.fillStyle = '#ff1010'; ell(ctx, S, 0.062, -2.052 + br + hov, 0.012, 0.018); ctx.fill(); }   // torn: one red eye
    else add(ctx, () => { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = S*0.025; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k*0.14*S, (-2.05 + br + hov)*S); ctx.bezierCurveTo(k*0.34*S, (-2.0 + hov + Math.sin(time*2 + k)*0.05)*S, k*0.3*S, (-1.75 + hov)*S, k*(0.48 + Math.sin(time*1.6 + k)*0.05)*S, (-1.66 + hov)*S); ctx.stroke(); } });
    for (const k of [-1, 1]) chain(ctx, S, time + k, [[k*0.13, -1.38 + br + hov], [k*0.62, -1.16], [k*0.14, -1.0 + br + hov]], gc, 0.04, 9, 0.034);   // the binding at her wrists and waist
    put(ctx, part('ser-halo' + K, S, [-0.46, -0.16, 0.46, 0.16], c => { c.beginPath(); c.ellipse(0, 0, 0.36, 0.095, 0, 0, TAU); c.strokeStyle = tw ? '#ff3040' : '#fff0b0'; c.lineWidth = 0.05; c.stroke(); for (let i = 0; i < 8; i++) { const a = i/8*TAU; O(c, Math.cos(a)*0.36, Math.sin(a)*0.095, 0.028, 0.028, tw ? '#ff8080' : '#ffffff'); } }, { light: 0, ol: tw ? '#2a0008' : '#8a5a14' }), S, 0, -2.52 + br + hov);
    glow(ctx, S, 0, -2.52 + br + hov, 0.6, tw ? '255,40,40' : '255,240,180', 0.6);
    motes(ctx, S, time, tw ? '255,60,60' : '255,230,170', 18, 1.6, 3.2, 0.024, 0.18);
  };

  // ═══════════ Deus — a colossal throne and a being with no fixed shape: it becomes whatever it needs to be. fx.form picks one ═══════════
  const FORMS = ['fire', 'water', 'thunder', 'light', 'dark'];
  const TINT = { fire: '255,130,40', water: '80,190,255', thunder: '190,180,255', light: '255,240,190', dark: '170,80,255' };
  const IRIS = { fire: '#c02800', water: '#0058b0', thunder: '#4830d0', dark: '#8a20e0', light: '#e0a018' };
  X.h_deus = (ctx, S, time, v) => {
    const form = (v.fx && v.fx.form) || null, k0 = Math.floor(time/4) % 6, auto = form || (k0 < 5 ? FORMS[k0] : null), fade = form ? 1 : Math.max(0, Math.min(1, (time % 4)/0.6, (4 - time % 4)/0.6));
    const tint = TINT[auto] || '255,240,190', cy = -2.15 + Math.sin(time*0.8)*0.05, R0 = 0.82;
    ground(ctx, S, tint, time*0.5, 1.7);
    add(ctx, () => { for (let k = 0; k < 18; k++) { const a = k/18*TAU + time*0.045, g = ctx.createLinearGradient(0, cy*S, Math.cos(a)*3.8*S, (cy + Math.sin(a)*3.8)*S); g.addColorStop(0, `rgba(${tint},0.22)`); g.addColorStop(1, `rgba(${tint},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, cy*S); ctx.lineTo(Math.cos(a - 0.05)*3.8*S, (cy + Math.sin(a - 0.05)*3.8)*S); ctx.lineTo(Math.cos(a + 0.05)*3.8*S, (cy + Math.sin(a + 0.05)*3.8)*S); ctx.fill(); }
      for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(${tint},${0.18 + 0.1*Math.sin(time + i)})`; ctx.lineWidth = S*0.014; ell(ctx, S, 0, cy, 1.15 + i*0.34, 1.15 + i*0.34); ctx.stroke(); } });
    put(ctx, part('deus-throne', S, [-1.9, -3.9, 1.9, 0.14], c => {
      const stone = grad(c, -1.4, 0, 1.4, 0, ['#3a3458', '#8a84b0', '#cac6e4', '#807aa8', '#322c50']), gold = M(c, 'gold', -1.4, 1.4);
      // the back: nested spires
      F(c, [[-1.22, -0.7], [-1.3, -2.4], [-1.12, -3.0], [-0.94, -2.5], [-0.72, -3.3], [-0.5, -2.85], [0, -3.82], [0.5, -2.85], [0.72, -3.3], [0.94, -2.5], [1.12, -3.0], [1.3, -2.4], [1.22, -0.7]], gold, '#3a2408', 0.028);
      F(c, [[-1.06, -0.75], [-1.12, -2.35], [-0.94, -2.3], [-0.72, -3.0], [-0.46, -2.62], [0, -3.48], [0.46, -2.62], [0.72, -3.0], [0.94, -2.3], [1.12, -2.35], [1.06, -0.75]], stone, '#201a3a', 0.022);
      F(c, [[-0.82, -0.85], [-0.82, -2.2], [-0.5, -2.45, 0, -3.14], [0.5, -2.45, 0.82, -2.2], [0.82, -0.85]], grad(c, 0, -3.1, 0, -0.85, ['#141040', '#08041c', '#1a1034']), '#e0ac3a', 0.05);
      let seed = 41; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647; for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5)*1.44, y = -0.95 - rnd()*(2.0 - Math.abs(x)*1.0); O(c, x, y, 0.006 + rnd()*0.012, 0.006 + rnd()*0.012, rnd() > 0.7 ? '#ffe9a0' : '#cfd8ff'); }   // the void inside
      for (const x of [-1.12, -0.72, 0, 0.72, 1.12]) { const y = x === 0 ? -3.66 : Math.abs(x) > 1 ? -2.86 : -3.16; O(c, x, y, 0.055, 0.08, '#8ae0ff', '#1a2a5a', 0.014); }
      for (const k of [-1, 1]) {
        F(c, [[k*1.06, -1.5], [k*1.62, -1.5], [k*1.56, -0.3], [k*1.12, -0.3]], stone, '#201a3a', 0.024); for (let i = 0; i < 4; i++) L(c, [[k*(1.16 + i*0.12), -1.36], [k*(1.19 + i*0.11), -0.42]], 'rgba(20,12,50,0.55)', 0.035);
        F(c, [[k*0.98, -1.68], [k*1.72, -1.68], [k*1.66, -1.48], [k*1.02, -1.48]], gold, '#3a2408', 0.022);
        O(c, k*1.36, -1.88, 0.2, 0.2, M(c, 'gold', k*1.16, k*1.56), '#3a2408', 0.022); O(c, k*1.36, -1.88, 0.12, 0.12, '#181048', '#ffe79a', 0.02); O(c, k*1.32, -1.92, 0.035, 0.035, '#cfe4ff');        // orbs on the arms
        // carved guardians' wings at the foot
        for (let i = 4; i >= 0; i--) feather(c, k*(1.0 + i*0.03), -0.42 - i*0.02, k < 0 ? Math.PI + 0.18 + i*0.2 : -0.18 - i*0.2, 0.82 - i*0.09, 0.16, grad(c, 0, 0, 0.82, 0, ['#8a6418', '#ffeaa0', '#a87820']), '#3a2408'); }
      F(c, [[-1.2, -1.05], [1.2, -1.05], [1.14, -0.82], [-1.14, -0.82]], gold, '#3a2408', 0.022);                                                                                                           // the seat
      F(c, [[-1.02, -0.82], [1.02, -0.82], [0.98, -0.34], [-0.98, -0.34]], stone, '#201a3a', 0.022); for (let i = -3; i <= 3; i++) O(c, i*0.26, -0.58, 0.07, 0.09, '#1c1448', '#e0ac3a', 0.022);
      for (let i = 0; i < 3; i++) { const w = 1.34 + i*0.24, y = -0.34 + i*0.15; F(c, [[-w, y], [w, y], [w + 0.05, y + 0.15], [-w - 0.05, y + 0.15]], stone, '#201a3a', 0.018); L(c, [[-w + 0.06, y + 0.025], [w - 0.06, y + 0.025]], '#ffe79a', 0.022); }   // the steps
      F(c, [[-0.3, -0.34], [0.3, -0.34], [0.46, 0.12], [-0.46, 0.12]], grad(c, -0.46, 0, 0.46, 0, ['#4a0c20', '#a82038', '#3a0818']), '#e0ac3a', 0.022);
    }), S);
    // the being
    glow(ctx, S, 0, cy, 1.5, tint, 0.55*(0.4 + 0.6*fade));
    // a mantle that is always there, so the shapeless one still reads as someone seated
    add(ctx, () => { const g = ctx.createLinearGradient(0, cy*S, 0, -0.9*S); g.addColorStop(0, `rgba(${tint},0.55)`); g.addColorStop(1, `rgba(${tint},0.06)`); ctx.fillStyle = g; ctx.beginPath(); const s = Math.sin(time*1.3)*0.05; ctx.moveTo(-0.22*S, (cy + 0.1)*S); ctx.bezierCurveTo(-0.75*S, (cy + 0.4)*S, (-0.6 + s)*S, -1.3*S, -0.78*S, -0.9*S); ctx.quadraticCurveTo(0, -1.12*S, 0.78*S, -0.9*S); ctx.bezierCurveTo((0.6 + s)*S, -1.3*S, 0.75*S, (cy + 0.4)*S, 0.22*S, (cy + 0.1)*S); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(${tint},0.5)`; ctx.lineWidth = S*0.016; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i*0.05*S, (cy + 0.35)*S); ctx.quadraticCurveTo((i*0.19 + Math.sin(time*1.6 + i)*0.06)*S, -1.45*S, i*0.22*S, -0.95*S); ctx.stroke(); } });
    ctx.save(); ctx.translate(0, cy*S); ctx.scale(S, S); ctx.globalAlpha *= fade; ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const orb = (r, stops) => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); };
    if (auto === 'fire') { for (let L2 = 0; L2 < 3; L2++) for (let i = 0; i < 16; i++) { const a = i/16*TAU + time*(0.3 + L2*0.15)*(L2 % 2 ? -1 : 1), Ln = R0*(1.35 - L2*0.3 + 0.25*Math.sin(time*5 + i*1.7 + L2)), b = R0*(0.66 - L2*0.14); ctx.fillStyle = ['rgba(255,60,10,0.55)', 'rgba(255,140,20,0.6)', 'rgba(255,220,90,0.65)'][L2];
        ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.2)*b, Math.sin(a - 0.2)*b); ctx.quadraticCurveTo(Math.cos(a - 0.05)*Ln*0.9, Math.sin(a - 0.05)*Ln*0.9, Math.cos(a + 0.22)*Ln, Math.sin(a + 0.22)*Ln); ctx.quadraticCurveTo(Math.cos(a + 0.2)*Ln*0.75, Math.sin(a + 0.2)*Ln*0.75, Math.cos(a + 0.2)*b, Math.sin(a + 0.2)*b); ctx.fill(); }
      orb(R0*0.78, [[0, '#fffdf0'], [0.45, 'rgba(255,190,50,0.95)'], [0.8, 'rgba(255,80,10,0.6)'], [1, 'rgba(255,40,0,0)']]); }
    else if (auto === 'water') { orb(R0*0.86, [[0, 'rgba(230,252,255,0.95)'], [0.5, 'rgba(70,180,255,0.8)'], [0.85, 'rgba(20,90,220,0.55)'], [1, 'rgba(10,50,160,0)']]);
      for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(160,230,255,${0.8 - i*0.14})`; ctx.lineWidth = 0.05 - i*0.007; ctx.beginPath(); ctx.ellipse(0, 0, R0*(1 + i*0.17), R0*(0.24 + 0.05*Math.sin(time + i)), time*(0.35 + i*0.18) + i*0.8, 0, TAU); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(220,250,255,0.55)'; ctx.lineWidth = 0.025; ctx.beginPath(); const y = -R0*0.5 + i*R0*0.2, w = Math.sqrt(Math.max(0, R0*R0*0.5 - y*y)); for (let k = 0; k <= 10; k++) { const x = -w + k/10*w*2; ctx.lineTo(x, y + Math.sin(x*9 + time*3 + i)*0.035); } ctx.stroke(); }
      for (let i = 0; i < 18; i++) { const a = i/18*TAU + time*0.6, r = R0*(1.12 + 0.14*Math.sin(time*2 + i)); ctx.fillStyle = 'rgba(200,240,255,0.9)'; ctx.beginPath(); ctx.arc(Math.cos(a)*r, Math.sin(a)*r*0.4, 0.028 + (i % 3)*0.01, 0, TAU); ctx.fill(); } }
    else if (auto === 'thunder') { orb(R0*0.9, [[0, 'rgba(255,255,255,0.95)'], [0.35, 'rgba(160,140,255,0.6)'], [1, 'rgba(60,30,160,0)']]);
      const rot = time*0.5, P = []; for (let i = 0; i < 8; i++) { const x = (i & 1 ? 1 : -1), y = (i & 2 ? 1 : -1), z = (i & 4 ? 1 : -1), xr = x*Math.cos(rot) - z*Math.sin(rot), zr = x*Math.sin(rot) + z*Math.cos(rot), yr = y*Math.cos(rot*0.7) - zr*Math.sin(rot*0.7); P.push([xr*R0*0.56, yr*R0*0.56]); }
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = i ^ j; if (d === 1 || d === 2 || d === 4) { ctx.beginPath(); ctx.moveTo(...P[i]); ctx.lineTo(...P[j]); ctx.strokeStyle = 'rgba(120,100,255,0.5)'; ctx.lineWidth = 0.07; ctx.stroke(); ctx.strokeStyle = 'rgba(235,230,255,0.95)'; ctx.lineWidth = 0.022; ctx.stroke(); } }
      for (let n = 0; n < 7; n++) { const a = n/7*TAU + Math.random()*0.7; let x = 0, y = 0; ctx.strokeStyle = `rgba(225,220,255,${0.55 + 0.45*Math.random()})`; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0, 0); for (let k = 0; k < 6; k++) { x += Math.cos(a)*R0*0.24 + (Math.random() - 0.5)*R0*0.22; y += Math.sin(a)*R0*0.24 + (Math.random() - 0.5)*R0*0.22; ctx.lineTo(x, y); } ctx.stroke(); } }
    else if (auto === 'dark') { ctx.save(); ctx.scale(1, 0.34); ctx.rotate(time*0.5); for (let i = 0; i < 5; i++) { ctx.strokeStyle = `rgba(${190 + i*10},${90 + i*25},255,${0.75 - i*0.1})`; ctx.lineWidth = 0.11 - i*0.012; ctx.beginPath(); ctx.arc(0, 0, R0*(0.62 + i*0.19), i*1.3, i*1.3 + 4.6); ctx.stroke(); } ctx.restore();
      orb(R0*1.0, [[0, 'rgba(170,80,255,0)'], [0.36, 'rgba(220,150,255,0.85)'], [0.6, 'rgba(120,30,220,0.45)'], [1, 'rgba(60,0,130,0)']]); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#04000c'; ctx.beginPath(); ctx.arc(0, 0, R0*0.4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e8c0ff'; ctx.lineWidth = 0.028; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; }
    else { orb(R0*0.95, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,240,200,0.65)'], [1, 'rgba(255,200,120,0)']]);                     // light / formless: geometry that keeps becoming other geometry
      for (let Ly = 0; Ly < 4; Ly++) { const n = 3 + ((Math.floor(time*0.4) + Ly) % 5), r = R0*(1.0 - Ly*0.17)*(1 + 0.08*Math.sin(time*1.7 + Ly)), rot = time*(0.3 + Ly*0.2)*(Ly % 2 ? -1 : 1); ctx.strokeStyle = `rgba(255,${235 - Ly*16},${180 - Ly*28},${0.95 - Ly*0.12})`; ctx.lineWidth = 0.026; ctx.beginPath(); for (let k = 0; k <= n; k++) { const a = rot + k/n*TAU; k ? ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r) : ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r); } ctx.stroke(); ctx.lineWidth = 0.012; for (let k = 0; k < n; k++) { const a = rot + k/n*TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); ctx.stroke(); } } }
    ctx.restore();
    // the one eye, in every form
    const bl = Math.max(0.1, Math.min(1, Math.abs(Math.sin(time*0.35))*1.5)), iris = IRIS[auto] || '#e0a018';
    ctx.save(); ctx.translate(0, cy*S); ctx.scale(S, S); const lid = () => { ctx.beginPath(); ctx.moveTo(-0.3, 0); ctx.quadraticCurveTo(0, -0.34*bl, 0.3, 0); ctx.quadraticCurveTo(0, 0.34*bl, -0.3, 0); ctx.closePath(); };
    lid(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = iris; ctx.beginPath(); ctx.arc(0, 0, 0.105, 0, TAU); ctx.fill(); ctx.fillStyle = '#0a0010'; ctx.beginPath(); ctx.arc(0, 0, 0.048, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-0.04, -0.04, 0.022, 0, TAU); ctx.fill(); ctx.restore(); lid(); ctx.strokeStyle = '#2a1a40'; ctx.lineWidth = 0.03; ctx.stroke(); ctx.restore();
    // two vast hands on the orbs of the throne
    for (const k of [-1, 1]) { add(ctx, () => { ctx.strokeStyle = `rgba(${tint},0.45)`; ctx.lineCap = 'round'; ctx.lineWidth = S*0.09; ctx.beginPath(); ctx.moveTo(k*0.3*S, (cy + 0.3)*S); ctx.quadraticCurveTo(k*1.0*S, (cy + 0.25)*S, k*1.34*S, -2.02*S); ctx.stroke(); ctx.fillStyle = `rgba(${tint},0.75)`; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(k*(1.25 + i*0.072)*S, (-1.99 + Math.abs(i - 1.5)*0.025)*S, S*0.032, S*0.11, k*0.15, 0, TAU); ctx.fill(); } });
      glow(ctx, S, k*1.36, -1.92, 0.42, tint, 0.8); }
    // five lights, one for each shape; the one it wears burns brightest
    FORMS.forEach((fm, i) => { const x = (i - 2)*0.42, y = -3.22 - Math.cos((i - 2)*0.62)*0.56 + 0.3 + Math.sin(time*1.4 + i)*0.03, on = fm === auto; glow(ctx, S, x, y, on ? 0.36 : 0.18, TINT[fm], on ? 1 : 0.55); ctx.fillStyle = `rgb(${TINT[fm]})`; ell(ctx, S, x, y, on ? 0.07 : 0.042, on ? 0.07 : 0.042); ctx.fill(); });
    add(ctx, () => { for (let i = 0; i < 26; i++) { const a = i*2.4 + time*0.2, r = 1.25 + (i % 5)*0.34; ctx.fillStyle = `rgba(${tint},${0.3 + 0.35*Math.sin(time*2 + i)})`; ell(ctx, S, Math.cos(a)*r, cy + Math.sin(a)*r*0.6, 0.018, 0.018); ctx.fill(); } });
  };

  R.bossBox && Object.assign(R.bossBox, { h_lucifer: [2.35, 3.4], h_ophanim: [2.2, 3.35], h_seraphim: [2.3, 3.35], h_deus: [1.95, 3.9] });
})();
