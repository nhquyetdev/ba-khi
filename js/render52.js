// ===================== v2.39 the bridges between the zones: each road has its own look =====================
(() => {
  const TAU = Math.PI*2, rand = (i, s) => { const v = Math.sin(i*127.1 + s*311.7)*43758.5453; return v - Math.floor(v); };
  const quad = (ctx, a, b, c, d, fill) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  const line = (ctx, pts, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  const dot = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const low = (p, h) => [p[0], p[1] + h];
  const glow = (ctx, x, y, r, rgb, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r*2, r*2); ctx.restore(); };
  const lamp = (ctx, p, z, h, rgb, pole) => { line(ctx, [p, [p[0], p[1] - h*z]], pole, 7*z); glow(ctx, p[0], p[1] - h*z, 56*z, rgb, 0.75); dot(ctx, p[0], p[1] - h*z, 9*z, `rgb(${rgb})`); };

  /* B = one bridge: P(distance along, offset across) → screen; each(step) visits only what is in sight */
  const STYLE = {
    // Threshold → Garden: the World Tree's own roots, braided, in blossom
    roots(ctx, B) { const { P, z, hw, L, time, each, near } = B;
      each(200, (d, e) => { quad(ctx, P(d, near*hw), P(e, near*hw), low(P(e, near*hw*0.7), 54*z), low(P(d, near*hw*0.7), 54*z), '#33220f'); quad(ctx, P(d, -hw), P(e, -hw), P(e, hw), P(d, hw), '#5b3f27'); });
      each(400, (d, e) => { for (let k = 0; k < 5; k++) { const pts = []; for (let s = d; s <= e + 1; s += 40) pts.push(P(Math.min(s, L), (k - 2)*hw*0.42 + Math.sin(s*0.011 + k*1.7)*24)); line(ctx, pts, k % 2 ? '#8a6540' : '#6f4e30', 26*z); line(ctx, pts, 'rgba(255,225,170,0.18)', 5*z); }
        for (const s of [-1, 1]) for (const ph of [0, Math.PI]) { const pts = []; for (let q = d; q <= e + 1; q += 30) pts.push(P(Math.min(q, L), s*(hw + 4) + Math.sin(q*0.031 + ph)*16)); line(ctx, pts, ph ? '#4a321d' : '#76522f', 15*z); } });
      each(110, (d, e, i) => { const off = (rand(i, 1) - 0.5)*hw*1.7, [x, y] = P(d + rand(i, 2)*100, off); ctx.fillStyle = 'rgba(105,150,60,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, (14 + rand(i, 3)*26)*z, (7 + rand(i, 3)*10)*z, 0, 0, TAU); ctx.fill();
        if (i % 2) { const [fx, fy] = P(d + 40, (i % 4 > 1 ? 1 : -1)*(hw + 16)), col = ['#ffd6ec', '#fff4c0', '#d8f0ff'][i % 3]; for (let k = 0; k < 5; k++) dot(ctx, fx + Math.cos(k*TAU/5)*9*z, fy + Math.sin(k*TAU/5)*6*z, 6*z, col); dot(ctx, fx, fy, 4*z, '#ffb030'); }
        if (i % 3 === 0) { const [fx, fy] = P(d, Math.sin(time*0.7 + i)*hw*1.4); glow(ctx, fx, fy - (50 + 30*Math.sin(time*1.6 + i*2))*z, 20*z, '210,255,150', 0.8); } }); },
    // Threshold → Holy City: the imperial causeway, white marble and blue silk
    marble(ctx, B) { const { P, z, hw, time, each, near } = B;
      each(200, (d, e) => { quad(ctx, P(d, near*(hw + 18)), P(e, near*(hw + 18)), low(P(e, near*(hw + 18)), 60*z), low(P(d, near*(hw + 18)), 60*z), '#bdb29a'); quad(ctx, P(d, -hw - 18), P(e, -hw - 18), P(e, hw + 18), P(d, hw + 18), '#d9cfb4'); quad(ctx, P(d, -hw), P(e, -hw), P(e, hw), P(d, hw), '#f3efe4'); });
      each(400, (d) => { const a = low(P(d + 60, near*(hw + 18)), 60*z), b = low(P(d + 340, near*(hw + 18)), 60*z); ctx.fillStyle = '#a89c84'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0])/2, (a[1] + b[1])/2 + 120*z, b[0], b[1]); ctx.quadraticCurveTo((a[0] + b[0])/2, (a[1] + b[1])/2 + 44*z, a[0], a[1]); ctx.fill(); });
      each(100, (d) => line(ctx, [P(d, -hw), P(d, hw)], 'rgba(120,105,80,0.22)', 3*z));
      each(200, (d, e) => { quad(ctx, P(d, -44), P(e, -44), P(e, 44), P(d, 44), '#c9a44e'); quad(ctx, P(d, -34), P(e, -34), P(e, 34), P(d, 34), '#33509c'); });
      each(200, (d, e) => { for (const s of [-1, 1]) line(ctx, [low(P(d, s*(hw + 8)), -34*z), low(P(e, s*(hw + 8)), -34*z)], '#e8c870', 6*z); });
      each(80, (d) => { for (const s of [-1, 1]) { const p = P(d, s*(hw + 8)); line(ctx, [p, low(p, -34*z)], '#fbf8ee', 9*z); } });
      each(720, (d, e, i) => { for (const s of [-1, 1]) lamp(ctx, P(d + 120, s*(hw + 26)), z, 130, '255,214,130', '#a8863c'); const [x, y] = P(d + 480, -near*(hw + 26)), w = Math.sin(time*2 + i)*8*z; line(ctx, [[x, y], [x, y - 190*z]], '#a8863c', 7*z); quad(ctx, [x, y - 188*z], [x + 58*z, y - 176*z + w], [x + 52*z, y - 92*z + w], [x, y - 104*z], i % 2 ? '#2f49a0' : '#8c2f3c'); dot(ctx, x, y - 194*z, 9*z, '#ffe7a0'); }); },
    // Threshold → Heaven Gate: steps made of light
    light(ctx, B) { const { P, z, hw, time, each } = B;
      each(200, (d, e) => { quad(ctx, P(d, -hw - 14), P(e, -hw - 14), P(e, hw + 14), P(d, hw + 14), 'rgba(150,100,170,0.42)'); });   /* a dusk ribbon under the steps, so light reads on a bright sky */
      each(90, (d, e, i) => { const k = 0.82 + 0.16*Math.sin(time*2.4 - i*0.55), a = P(d, -hw), b = P(d + 62, -hw), c = P(d + 62, hw), q = P(d, hw); quad(ctx, a, b, c, q, `rgba(255,208,92,${k})`); line(ctx, [a, b, c, q, a], '#a9741c', 6*z); line(ctx, [a, b], '#fffbe6', 5*z); });
      each(200, (d, e) => { for (const s of [-1, 1]) { line(ctx, [P(d, s*(hw + 10)), P(e, s*(hw + 10))], 'rgba(255,214,120,0.35)', 14*z); line(ctx, [P(d, s*(hw + 10)), P(e, s*(hw + 10))], '#ffe27a', 7*z); } });
      each(900, (d, e, i) => { const a = P(d + 450, -hw - 30), b = P(d + 450, hw + 30), cx = (a[0] + b[0])/2, cy = (a[1] + b[1])/2, rx = Math.max(90*z, Math.hypot(b[0] - a[0], b[1] - a[1])/2), tilt = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.save(); ctx.translate(cx, cy - (20 + 8*Math.sin(time + i))*z); ctx.rotate(Math.abs(tilt) > Math.PI/2 ? tilt + Math.PI : tilt);
        ctx.strokeStyle = 'rgba(255,220,130,0.3)'; ctx.lineWidth = 22*z; ctx.beginPath(); ctx.ellipse(0, 0, rx, 170*z, 0, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#f2b733'; ctx.lineWidth = 12*z; ctx.stroke(); ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 4*z; ctx.stroke(); ctx.restore(); });
      each(130, (d, e, i) => { const [x, y] = P(d, (rand(i, 4) - 0.5)*hw*2.6), f = (time*0.25 + rand(i, 5)) % 1; dot(ctx, x, y - f*190*z, (1 - f)*6*z, `rgba(255,248,210,${1 - f})`); }); },
    // Garden → Ruins: broken Olympus stones held together by chains, under the storm
    storm(ctx, B) { const { P, z, hw, time, each, near } = B;
      each(240, (d, e, i) => { const b = Math.sin(time*0.9 + i*1.9)*4*z, up = p => [p[0], p[1] + b], o = e - 10, A = up(P(d, -hw)), C = up(P(o, -hw)), D = up(P(o, hw)), E = up(P(d, hw));
        quad(ctx, up(P(d, near*hw)), up(P(o, near*hw)), low(up(P(o - 40, near*hw*0.6)), (70 + rand(i, 6)*60)*z), low(up(P(d + 40, near*hw*0.6)), (60 + rand(i, 7)*60)*z), '#4d4858');
        quad(ctx, A, C, D, E, i % 2 ? '#9d97a8' : '#8f899b'); line(ctx, [A, C, D, E, A], 'rgba(230,224,240,0.45)', 4*z);
        line(ctx, [up(P(d + 30 + rand(i, 8)*140, -hw)), up(P(d + 90 + rand(i, 9)*60, (rand(i, 10) - 0.5)*hw)), up(P(d + 40 + rand(i, 11)*150, hw*rand(i, 12)))], 'rgba(40,34,55,0.55)', 3.5*z);
        if (i % 4 === 1) { const [x, y] = P(d + 100, -near*(hw + 64)); ctx.fillStyle = '#b9b3c4'; ctx.fillRect(x - 40*z, y - 26*z + b*2, 80*z, 40*z); ctx.fillStyle = '#d4cfdd'; ctx.beginPath(); ctx.ellipse(x, y - 26*z + b*2, 40*z, 16*z, 0, 0, TAU); ctx.fill(); } });
      ctx.lineCap = 'round'; each(56, (d, e, i) => { for (const s of [-1, 1]) { const sag = Math.abs(Math.sin(i*Math.PI/8))*16*z, p = low(P(d + 28, s*(hw + 12)), sag - 24*z); ctx.strokeStyle = '#3d3a48'; ctx.lineWidth = 5*z; ctx.beginPath(); ctx.ellipse(p[0], p[1], 17*z, (i % 2 ? 9 : 5)*z, Math.atan2(B.uy*0.62, B.ux), 0, TAU); ctx.stroke(); } }); ctx.lineCap = 'butt';
      each(448, (d) => { for (const s of [-1, 1]) { const p = P(d + 28, s*(hw + 12)); line(ctx, [low(p, 10*z), low(p, -46*z)], '#4a4658', 14*z); dot(ctx, p[0], p[1] - 50*z, 10*z, '#6d697c'); } });
      each(700, (d, e, i) => { const t = time*0.6 + rand(i, 13)*5, f = t % 1; if (f > 0.16) return; const seed = Math.floor(t)*7 + i, s = seed % 2 ? 1 : -1, pts = []; for (let k = 0; k <= 8; k++) { const p = P(d + 80 + k*65, s*(hw + 30) + (rand(seed + k, 14) - 0.5)*150); pts.push(low(p, -30*z)); }
        line(ctx, pts, 'rgba(140,190,255,0.35)', 16*z); line(ctx, pts, '#eaf6ff', 4*z); glow(ctx, pts[4][0], pts[4][1], 200*z, '150,200,255', 0.3); }); },
    // Holy City → Library: a road of giant open books
    pages(ctx, B) { const { P, z, hw, L, time, each, near } = B;
      const COVER = ['#7a2f3e', '#2f4a7a', '#2f6a55', '#6a3a7a'];
      each(240, (d, e, i) => { const col = COVER[i % 4], o = e - 8;
        quad(ctx, P(d, near*(hw + 14)), P(o, near*(hw + 14)), low(P(o, near*(hw + 14)), 46*z), low(P(d, near*(hw + 14)), 46*z), col); quad(ctx, P(d, -hw - 14), P(o, -hw - 14), P(o, hw + 14), P(d, hw + 14), col);
        quad(ctx, low(P(d + 12, -hw), -5*z), low(P(o - 12, -hw), -5*z), low(P(o - 12, 0), 3*z), low(P(d + 12, 0), 3*z), '#f6ecd2'); quad(ctx, low(P(d + 12, 0), 3*z), low(P(o - 12, 0), 3*z), low(P(o - 12, hw), -5*z), low(P(d + 12, hw), -5*z), '#ecdfbe');
        line(ctx, [P(d + 12, 0), P(o - 12, 0)], 'rgba(90,60,30,0.55)', 6*z); for (const s of [-1, 1]) for (let k = 1; k < 5; k++) line(ctx, [P(d + 34, s*k*hw*0.19), P(d + 34 + (120 + rand(i*9 + k, s)*60), s*k*hw*0.19)], 'rgba(70,50,40,0.4)', 4*z);
        if (i % 3 === 0) line(ctx, [P(o - 60, 0), P(o - 30, near*(hw + 18)), low(P(o - 20, near*(hw + 22)), 74*z)], '#d8434f', 8*z); });
      each(160, (d, e, i) => { const s = i % 2 ? 1 : -1, [x, y] = P(d, s*(hw + 50 + rand(i, 15)*90)), f = (time*0.16 + rand(i, 16)) % 1, yy = y - f*240*z, a = Math.sin(time*1.7 + i*2.3), al = Math.min(1, (1 - f)*1.6)*Math.min(1, f*5);
        ctx.save(); ctx.translate(x + a*30*z, yy); ctx.rotate(a*0.7); ctx.globalAlpha = al; ctx.fillStyle = '#fbf4dc'; ctx.fillRect(-17*z, -12*z, 34*z*Math.max(0.25, Math.abs(Math.cos(time*2 + i))), 24*z); ctx.restore(); });
      ctx.save(); ctx.font = `${Math.max(8, Math.round(38*z))}px serif`; ctx.textAlign = 'center'; each(260, (d, e, i) => { const [x, y] = P(d + 130, (rand(i, 17) - 0.5)*hw*1.8), f = (time*0.2 + rand(i, 18)) % 1; ctx.fillStyle = `rgba(255,226,150,${Math.sin(f*Math.PI)})`; ctx.fillText('✦§¶&ΩΨ∞'[i % 7], x, y - f*150*z); }); ctx.restore();
      each(960, (d) => { for (const s of [-1, 1]) lamp(ctx, P(d + 240, s*(hw + 30)), z, 120, '255,190,110', '#4a3a68'); }); },
    // Ruins → Library yard: one endless scroll, unrolled across the sky
    scroll(ctx, B) { const { P, z, hw, L, time, each, near } = B;
      each(200, (d, e) => { quad(ctx, P(d, near*hw), P(e, near*hw), low(P(e, near*hw), 20*z), low(P(d, near*hw), 20*z), '#b59a68'); quad(ctx, P(d, -hw), P(e, -hw), P(e, hw), P(d, hw), '#ecdcb0'); for (const s of [-1, 1]) { quad(ctx, P(d, s*hw), P(e, s*hw), P(e, s*(hw - 30)), P(d, s*(hw - 30)), '#8c3a32'); line(ctx, [P(d, s*(hw - 38)), P(e, s*(hw - 38))], '#d9b258', 4*z); } });
      each(84, (d, e, i) => { const off = (rand(i, 19) - 0.5)*hw*0.9, a = P(d + 14, off - 26), m = P(d + 30 + rand(i, 20)*30, off + (rand(i, 21) - 0.5)*50), b = P(d + 24 + rand(i, 22)*46, off + 30); line(ctx, [a, m, b], 'rgba(30,22,30,0.55)', (6 + rand(i, 23)*7)*z); if (rand(i, 24) > 0.6) line(ctx, [P(d + 6, off + 8), P(d + 62, off - 4)], 'rgba(30,22,30,0.45)', 5*z); });
      each(640, (d) => { const [x, y] = P(d + 320, hw*0.45), r = 24*z; ctx.fillStyle = 'rgba(176,44,40,0.85)'; ctx.fillRect(x - r, y - r*0.7, r*2, r*1.4); ctx.strokeStyle = '#f4d8c0'; ctx.lineWidth = 3*z; ctx.strokeRect(x - r*0.62, y - r*0.42, r*1.24, r*0.84); });
      each(880, (d) => { const a = P(d + 40, -hw - 34), b = P(d + 40, hw + 34); line(ctx, [low(a, 12*z), low(b, 12*z)], '#3e2416', 40*z); line(ctx, [a, b], '#6d4224', 30*z); line(ctx, [low(a, -8*z), low(b, -8*z)], 'rgba(255,220,170,0.35)', 6*z); for (const p of [a, b]) { dot(ctx, p[0], p[1] + 4*z, 24*z, '#c9a04a'); dot(ctx, p[0], p[1] + 4*z, 11*z, '#f6dc8c'); } });
      each(440, (d, e, i) => { const p = P(d + 220, (i % 2 ? 1 : -1)*(hw + 30)), sw = Math.sin(time*1.4 + i)*5*z; line(ctx, [p, low(p, -130*z), [p[0] + 22*z, p[1] - 130*z]], '#4a2c1a', 7*z); const x = p[0] + 22*z + sw, y = p[1] - 100*z; glow(ctx, x, y, 64*z, '255,160,90', 0.6); ctx.fillStyle = '#e0603c'; ctx.beginPath(); ctx.ellipse(x, y, 17*z, 24*z, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd890'; ctx.fillRect(x - 10*z, y - 28*z, 20*z, 6*z); ctx.fillRect(x - 10*z, y + 22*z, 20*z, 6*z); }); }
  };
  const BY = { '1-2': 'roots', '1-3': 'marble', '1-6': 'light', '2-4': 'storm', '3-5': 'pages', '4-5': 'scroll' };
  const rope = R.hvnRope;
  R.hvnRope = (ctx, w2s, z, a, b, w, time, vis, link) => { const style = link && STYLE[BY[link.join('-')]]; if (!style) return rope(ctx, w2s, z, a, b, w, time, vis);
    const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay); if (L < 1) return; const ux = (bx - ax)/L, uy = (by - ay)/L, hw = w/2;
    const P = (d, off) => w2s(ax + ux*d - uy*off, ay + uy*d + ux*off), near = P(0, 1)[1] >= P(0, -1)[1] ? 1 : -1;
    /* each(step, fn(from, to, index)): the stretches of the bridge that can be seen (with room for what stands on it) */
    const each = (step, fn) => { for (let i = 0, d = 0; d < L; i++, d += step) { const e = Math.min(L, d + step); if (vis && !vis(ax + ux*(d + e)/2, ay + uy*(d + e)/2, step/2 + 340)) continue; fn(d, e, i); } };
    ctx.save(); ctx.lineJoin = 'round'; style(ctx, { P, z, hw, L, ux, uy, near, time, each }); ctx.restore(); };
})();
