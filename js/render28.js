// v2.17.0 · Heaven bridges. Drawn in two layers so the deck always meets the island:
//   'under' (before the islands): piers, arches, side faces — the island rock may hide them
//   'deck'  (after the islands):  walkway and parapets, starting ON the island rim
(() => { const TAU = Math.PI*2;
  const quad = (ctx, a, b, c, d, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); };
  const line = (ctx, a, b, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  const up = (p, h) => [p[0], p[1] - h];
  const lantern = (ctx, x, y, z, time, seed) => { // y = top of the post
    ctx.fillStyle = '#4a4660'; ctx.fillRect(x - 9*z, y - 22*z, 18*z, 22*z); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(x - 6*z, y - 19*z, 12*z, 16*z);
    ctx.fillStyle = '#e2b04a'; ctx.beginPath(); ctx.moveTo(x - 14*z, y - 22*z); ctx.lineTo(x + 14*z, y - 22*z); ctx.lineTo(x, y - 36*z); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = (50 + 4*Math.sin(time*3 + seed))*z, a0 = ctx.globalAlpha; ctx.globalAlpha = a0*0.55; ctx.drawImage(R.art.glowSprite('255,220,130'), x - r, y - 12*z - r, r*2, r*2); ctx.restore(); };
  // a fading stone pier hanging under a bridge; lit from the left
  const pier = (ctx, x, y, w, h, z) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e6d9bc'); g.addColorStop(0.45, 'rgba(204,190,166,0.75)'); g.addColorStop(1, 'rgba(190,190,205,0)');
    ctx.fillStyle = g; ctx.fillRect(x - w/2, y, w, h); const s = ctx.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(80,60,80,0.28)'); s.addColorStop(1, 'rgba(80,60,80,0)'); ctx.fillStyle = s; ctx.fillRect(x + w*0.08, y, w*0.42, h);
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(x - w/2 - 10*z, y, w + 20*z, 16*z); ctx.fillStyle = '#d9a640'; ctx.fillRect(x - w/2 - 10*z, y + 16*z, w + 20*z, 8*z); };

  // ── stone bridges: paved deck, runner, parapets with lanterns; colours follow the zone ──
  //              side near/far, rim, lip, deck, runner edge, runner, face in, face in far, cap, gold
  const PAL = { city:    ['#a08a6e', '#8d7a66', '#8a745c', '#f2e6c8', '#ddd0b2', '#d9a640', '#8e2432', '#d5c29e', '#eee0c0', '#fbf3de', '#c99a3c'],
    hub:     ['#a9a4b4', '#938ea2', '#8f8898', '#f8f4ea', '#e6e0d2', '#e0bc60', '#4a68b8', '#d6d0c2', '#efeade', '#ffffff', '#d9b050'],
    gate:    ['#b09a7a', '#9a8468', '#9a8058', '#fff4d8', '#f0e4c4', '#e8c060', '#c89030', '#e2d0a6', '#f6e8c4', '#fffaf0', '#e0b448'],
    garden:  ['#7f8a6a', '#6c775a', '#6e7856', '#e4e2c6', '#cfccae', '#c8b060', '#4f8a4a', '#bcb896', '#d8d4b4', '#eeecd4', '#b89c48'],
    ruin:    ['#4e485c', '#433e52', '#46404e', '#a8a0b0', '#8c8496', '#8a6a90', '#4c3058', '#7a7286', '#948c9e', '#b4acbc', '#8a6a90'],
    library: ['#20203c', '#1a1a32', '#1c1c38', '#6a6aa8', '#44447a', '#8a90e8', '#242450', '#4c4c86', '#5c5c9a', '#8484c4', '#9aa0ff'] };
  R.hvnStone = (ctx, w2s, z, a, b, w, th, time, layer) => { const C = PAL[th] || PAL.hub, [sideN, sideF, rim, lip, deck, redge, run, faceN, faceF, cap, gold] = C;
    const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay); if (L < 1) return; const ux = (bx - ax)/L, uy = (by - ay)/L, nx = -uy, ny = ux, hw = w/2;
    const P = (d, off) => w2s(ax + ux*d + nx*off, ay + uy*d + ny*off);
    const near = P(0, 1)[1] >= P(0, -1)[1] ? 1 : -1, strip = (o0, o1, fill, h = 0) => quad(ctx, up(P(0, o0), h), up(P(L, o0), h), up(P(L, o1), h), up(P(0, o1), h), fill);
    if (layer === 'under') {
      for (const s of [-near, near]) quad(ctx, P(0, s*(hw + 16)), P(L, s*(hw + 16)), up(P(L, s*(hw + 16)), -96*z), up(P(0, s*(hw + 16)), -96*z), s === near ? sideN : sideF);
      const n = Math.floor(L/520); for (let i = 0; i < n; i++) { const [x, y] = P(L*(i + 0.5)/n, 0); pier(ctx, x, y + 60*z, 100*z, 900*z, z); }
      return; }
    // deck
    strip(-hw - 18, hw + 18, rim); strip(-hw - 12, hw + 12, lip);
    const p = [P(0, -hw), P(L, -hw), P(L, hw), P(0, hw)]; ctx.save(); quad(ctx, p[0], p[1], p[2], p[3], deck); ctx.clip();
    if (th === 'city') { const [ox, oy] = w2s(0, 0); R.art.world(ctx, ox, oy, z, g => { g.fillStyle = R.art.pat(g, 'road', 330); g.fillRect(Math.min(ax, bx) - w, Math.min(ay, by) - w, Math.abs(bx - ax) + w*2, Math.abs(by - ay) + w*2); }); strip(-hw, hw, 'rgba(255,244,214,0.28)'); }
    else for (let d = 0, i = 0; d < L; d += 110, i++) { line(ctx, P(d, -hw), P(d, hw), 'rgba(40,30,70,0.16)', 2.5*z); for (const o of i % 2 ? [-hw*0.62, hw*0.62] : [-hw*0.8, hw*0.8]) line(ctx, P(d, o), P(Math.min(L, d + 110), o), 'rgba(40,30,70,0.13)', 2*z); }
    ctx.restore();
    strip(-40, 40, redge); strip(-30, 30, run); strip(-19, -14, 'rgba(255,215,130,0.45)'); strip(14, 19, 'rgba(255,215,130,0.45)');
    for (let d = 160; d < L - 80; d += 260) quad(ctx, P(d - 24, 0), P(d, 22), P(d + 24, 0), P(d, -22), redge);
    if (th === 'library') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; strip(-22, 22, `rgba(120,140,255,${0.12 + 0.08*Math.sin(time*1.6)})`); ctx.restore(); }
    // parapets
    const H = 34*z; for (const s of [-near, near]) { const i0 = s*(hw - 4), o0 = s*(hw + 24);
      quad(ctx, P(0, i0), P(L, i0), up(P(L, i0), H), up(P(0, i0), H), s === near ? faceN : faceF);
      quad(ctx, P(0, o0), P(L, o0), up(P(L, o0), H), up(P(0, o0), H), s === near ? sideN : faceN);
      strip(i0, o0, cap, H); line(ctx, up(P(0, i0), H), up(P(L, i0), H), gold, 3*z); line(ctx, up(P(0, o0), H), up(P(L, o0), H), rim, 2.5*z);
      const n = Math.max(1, Math.round(L/230)); for (let i = 0; i <= n; i++) { const [x, y] = P(L*i/n, s*(hw + 10)); if (x < -60 || x > ctx.canvas.width + 60 || y < -80 || y > ctx.canvas.height + 80) continue;
        ctx.fillStyle = rim; ctx.fillRect(x - 15*z, y - 60*z, 30*z, 60*z); ctx.fillStyle = cap; ctx.fillRect(x - 12*z, y - 58*z, 16*z, 56*z); ctx.fillStyle = faceN; ctx.fillRect(x + 4*z, y - 58*z, 8*z, 56*z); ctx.fillStyle = cap; ctx.fillRect(x - 18*z, y - 68*z, 36*z, 10*z);
        if (i % 2 === 0 && !(th === 'ruin' && i % 4)) lantern(ctx, x, y - 68*z, z, time, i + s); else if (th !== 'ruin') { ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(x, y - 76*z, 9*z, 0, TAU); ctx.fill(); } } } };

  // ── the Broken Bridge: a long white viaduct; ta/tb = where it meets the two islands ──
  R.hvnArch = (ctx, w2s, z, a, b, w, time, gap, fixed, vis, ta = 0, tb = 1, layer) => { const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax)/L, uy = (by - ay)/L, nx = -uy, ny = ux, hw = w/2;
    const P = (t, off) => w2s(ax + (bx - ax)*t + nx*off, ay + (by - ay)*t + ny*off), at = t => [ax + (bx - ax)*t, ay + (by - ay)*t];
    const near = P(0.5, 1)[1] > P(0.5, -1)[1] ? 1 : -1, seen = (t, pad) => !vis || vis(...at(t), pad);
    const runs = fixed ? [[ta, tb]] : [[ta, gap[0]], [gap[1], tb]], jag = k => Math.sin(k*91.7)*0.0035, drop = 76*z;
    const each = (t0, t1, step, pad, f) => { const s = step/L; for (let i = Math.ceil((t0 - ta)/s); ta + i*s <= t1 + 1e-9; i++) { const t = ta + i*s; if (seen(t, pad)) f(t, i); } };
    for (const [t0, t1] of runs) {
      const strip = (o0, o1, fill, h = 0) => quad(ctx, up(P(t0, o0), h), up(P(t1, o0), h), up(P(t1, o1), h), up(P(t0, o1), h), fill);
      if (layer === 'under') {
        const step = 900, s = step/L, edge = near*(hw + 16);
        const spans = []; for (let t = t0; t < t1 - 1e-9; t += s) spans.push([t, Math.min(t1, t + s)]);
        for (const [u0, u1] of spans) { if (!seen((u0 + u1)/2, 1800)) continue; const [x1, y1] = P(u0, edge), [x2, y2] = P(u1, edge), cy = (y1 + y2)/2 + drop*1.1, foot = drop*4;
          ctx.fillStyle = '#e4d8bd'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 + foot); ctx.quadraticCurveTo((x1 + x2)/2, cy, x1, y1 + foot); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#c9ab72'; ctx.lineWidth = 12*z; ctx.beginPath(); ctx.moveTo(x2, y2 + foot); ctx.quadraticCurveTo((x1 + x2)/2, cy, x1, y1 + foot); ctx.stroke(); ctx.strokeStyle = '#f6eed8'; ctx.lineWidth = 5*z; ctx.stroke();
          for (let k = 1; k < 8; k++) { const q = k/8, mx = (1 - q)*(1 - q)*x1 + 2*(1 - q)*q*(x1 + x2)/2 + q*q*x2, my = (1 - q)*(1 - q)*(y1 + foot) + 2*(1 - q)*q*cy + q*q*(y2 + foot); line(ctx, [mx, my - 6*z], [mx + (q - 0.5)*30*z, my - 34*z], 'rgba(120,96,70,0.4)', 3*z); }
          const kx = (x1 + x2)/2, ky = (y1 + y2)/2 + drop*1.55; ctx.fillStyle = '#e2b04a'; ctx.beginPath(); ctx.arc(kx, ky, 20*z, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.arc(kx - 4*z, ky - 4*z, 8*z, 0, TAU); ctx.fill(); }
        for (const [u0] of spans.concat([[t1]])) { if (!seen(u0, 1800)) continue; const [x, y] = P(u0, edge); pier(ctx, x, y + drop*3.4, 130*z, 1500*z, z); ctx.fillStyle = '#ece0c4'; ctx.fillRect(x - 56*z, y + drop*0.6, 112*z, drop*3); ctx.fillStyle = 'rgba(90,70,90,0.2)'; ctx.fillRect(x + 8*z, y + drop*0.6, 48*z, drop*3); }
        const e0 = P(t0, edge), e1 = P(t1, edge); quad(ctx, e0, e1, up(e1, -drop), up(e0, -drop), '#d6c7a6'); line(ctx, up(e0, -drop), up(e1, -drop), '#9c8566', 4*z); line(ctx, up(e0, -drop*0.55), up(e1, -drop*0.55), '#d9a640', 5*z);
        each(t0, t1, 90, 300, t => { const [x, y] = P(t, edge); ctx.fillStyle = '#f2e8cf'; ctx.fillRect(x - 10*z, y + 6*z, 20*z, 18*z); });
        continue; }
      // ── deck ──
      strip(-hw - 18, hw + 18, '#c9b690'); strip(-hw - 8, hw + 8, '#f8f0da');
      const g0 = P(t0, -hw*near), g1 = P(t0, hw*near), g = ctx.createLinearGradient(g0[0], g0[1], g1[0], g1[1]); g.addColorStop(0, '#e6dabb'); g.addColorStop(0.5, '#fbf5e4'); g.addColorStop(1, '#ddceac'); strip(-hw, hw, g);
      each(t0, t1, 170, 300, (t, i) => { line(ctx, P(t, -hw), P(t, hw), 'rgba(160,135,95,0.32)', 2.5*z); const t2 = Math.min(t1, t + 170/L); for (const off of i % 2 ? [-hw*0.62, hw*0.62] : [-hw*0.8, hw*0.8]) line(ctx, P(t, off), P(t2, off), 'rgba(160,135,95,0.24)', 2*z); });
      strip(-58, 58, '#d9a640'); strip(-46, 46, '#8e2432'); strip(-32, -25, 'rgba(255,215,130,0.45)'); strip(25, 32, 'rgba(255,215,130,0.45)');
      each(t0, t1, 560, 400, t => { if (t < t0 + 60/L || t > t1 - 60/L) return; const [x, y] = P(t, 0); ctx.fillStyle = '#e2b04a'; ctx.beginPath(); ctx.ellipse(x, y, 66*z, 66*z*R.SQ, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3f66b0'; ctx.beginPath(); ctx.ellipse(x, y, 46*z, 46*z*R.SQ, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff0c0'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const an = k/8*TAU, r = (k % 2 ? 14 : 42)*z; ctx.lineTo(x + Math.cos(an)*r, y + Math.sin(an)*r*R.SQ); } ctx.fill(); });
      for (const s of [-near, near]) { const o = s*(hw + 4), H = 56*z;
        quad(ctx, P(t0, o), P(t1, o), up(P(t1, o), 14*z), up(P(t0, o), 14*z), s === near ? '#cbb794' : '#e4d5b4');
        each(t0, t1, 58, 200, t => { const [x, y] = P(t, o); ctx.fillStyle = '#a8926e'; ctx.fillRect(x - 8*z, y - H, 16*z, H - 12*z); ctx.fillStyle = '#fbf4e2'; ctx.fillRect(x - 6*z, y - H, 8*z, H - 12*z); });
        quad(ctx, up(P(t0, o - 10), H), up(P(t1, o - 10), H), up(P(t1, o + 10), H), up(P(t0, o + 10), H), '#fbf4e2'); line(ctx, up(P(t0, o), H + 2*z), up(P(t1, o), H + 2*z), '#d9a640', 5*z); line(ctx, up(P(t0, o), H - 10*z), up(P(t1, o), H - 10*z), '#b9a47e', 4*z);
        each(t0, t1, 560, 300, (t, i) => { const [x, y] = P(t, o); ctx.fillStyle = '#8a745c'; ctx.fillRect(x - 18*z, y - 108*z, 36*z, 108*z); ctx.fillStyle = '#f6ecd0'; ctx.fillRect(x - 15*z, y - 105*z, 19*z, 103*z); ctx.fillStyle = '#d3bf98'; ctx.fillRect(x + 4*z, y - 105*z, 11*z, 103*z); ctx.fillStyle = '#e2b04a'; ctx.fillRect(x - 22*z, y - 116*z, 44*z, 10*z); lantern(ctx, x, y - 116*z, z, time, i + s); }); }
      // the broken ends: ragged slabs and loose blocks
      if (!fixed) for (const [end, dir] of [[t1, 1], [t0, -1]]) { if (!(end === gap[0] && dir === 1) && !(end === gap[1] && dir === -1)) continue; if (!seen(end, 500)) continue;
        ctx.fillStyle = '#efe5cb'; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const q = P(end + dir*Math.abs(jag(k + dir*3))*(k % 2 ? 2.2 : 0.5), -hw + w*k/8); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } const e1 = P(end - dir*0.002, hw), e0 = P(end - dir*0.002, -hw); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e0[0], e0[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8a745c'; ctx.lineWidth = 3*z; ctx.stroke();
        for (let k = 0; k < 7; k++) { const [x, y] = P(end + dir*(20 + (k*53 % 130))/L, -hw + (k*97 % w)), bob = Math.sin(time*0.9 + k)*10*z, s = (14 + k*31 % 22)*z, yy = y + (40 + k*29 % 90)*z + bob; ctx.fillStyle = '#e3d6b8'; ctx.fillRect(x - s, yy - s*0.6, s*2, s*1.2); ctx.fillStyle = '#a8926e'; ctx.fillRect(x - s, yy + s*0.6, s*2, s*0.6); } } } };

  // two lantern obelisks where a great bridge leaves an island
  R.hvnObelisk = (ctx, x, y, z, time, seed) => { ctx.fillStyle = 'rgba(40,26,60,0.3)'; ctx.beginPath(); ctx.ellipse(x + 14*z, y + 6*z, 48*z, 22*z, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a745c'; ctx.fillRect(x - 40*z, y - 30*z, 80*z, 30*z); ctx.fillStyle = '#f2e6c8'; ctx.fillRect(x - 37*z, y - 28*z, 46*z, 26*z); ctx.fillStyle = '#cdb893'; ctx.fillRect(x + 9*z, y - 28*z, 28*z, 26*z);
    ctx.fillStyle = '#f6ecd0'; ctx.beginPath(); ctx.moveTo(x - 26*z, y - 30*z); ctx.lineTo(x - 18*z, y - 190*z); ctx.lineTo(x + 5*z, y - 190*z); ctx.lineTo(x + 5*z, y - 30*z); ctx.fill();
    ctx.fillStyle = '#cbb590'; ctx.beginPath(); ctx.moveTo(x + 5*z, y - 30*z); ctx.lineTo(x + 5*z, y - 190*z); ctx.lineTo(x + 18*z, y - 190*z); ctx.lineTo(x + 26*z, y - 30*z); ctx.fill();
    ctx.fillStyle = '#e2b04a'; ctx.fillRect(x - 26*z, y - 200*z, 52*z, 12*z); ctx.fillRect(x - 24*z, y - 100*z, 48*z, 8*z); lantern(ctx, x, y - 200*z, z*1.5, time, seed); };
})();
