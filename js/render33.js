// v2.20.0 · Heaven's Threshold (Map 4, island 1): ground, the Halo Gate, the Temple of First Light, silver woods, the guardian's ward.
// Same rules as the Holy City: light from top-left · shadows down-right · three clear values · thin dark outline · planned ground.
// World units, feet at (0,0). Buildings go through render24's sprite cache; only glows and moving light are drawn every frame.
(() => { const TAU = Math.PI*2, A = R.art, P = A.P, poly = A.poly, grad = A.grad;
  const { wall, win, door, column, cyl, cone, dome, ringBand, leaves, wing } = A.build, { lawn, lane, court, ell: path0, seen } = A.kit, DEF = R.hvnDEF;
  const ell = (g, x, y, rx, ry, fill) => { path0(g, x, y, rx, ry); if (fill) { g.fillStyle = fill; g.fill(); } };
  const rect = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
  const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const gold = (g, x0, x1) => grad(g, x0, x1, P.gold), WHITE = ['#ffffff', '#e8e9f4', '#a7aac6'], MARBLE = ['#fdf9ee', '#e7ddc8', '#ab9c92'];
  const glow = (ctx, x, y, r, rgb, a) => { if (r <= 0 || a <= 0) return; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0*Math.min(1, a); ctx.drawImage(R.art.glowSprite(rgb), x - r, y - r, r*2, r*2); ctx.globalAlpha = a0; };
  const lit = (ctx, f) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };

  // ═══════════ the Halo Gate: two colossi holding the ring of Heaven ═══════════
  const RING = { y: -1180, r: 770 }, CX = 1000;
  function colossus(g, k){ const x = k*CX;
    wing(g, x + k*70, -1310, 800, k, '#ffffff', '#b9c4e6'); wing(g, x + k*60, -1010, 560, k, '#eef1ff', '#9aa6d0');       // two pairs, spread outward
    wing(g, x - k*40, -1300, 430, -k, '#e8ecfb', '#98a3cc');
    // plinth, two steps
    rect(g, x - 270, -90, 540, 90, grad(g, x - 270, x + 270, P.stone)); rect(g, x - 270, -90, 540, 14, '#f6efdd'); rect(g, x - 215, -300, 430, 214, grad(g, x - 215, x + 215, MARBLE)); rect(g, x - 232, -326, 464, 34, gold(g, x - 232, x + 232)); rect(g, x - 232, -292, 464, 10, 'rgba(60,35,60,0.3)');
    ell(g, x, -195, 62, 62, '#8d7a72'); ell(g, x, -195, 46, 46, '#ffe08a'); poly(g, [[x, -235], [x + 16, -195], [x, -155], [x - 16, -195]], '#fff6c8');
    // robe
    const hem = [[x - 130, -1190], [x + 130, -1190], [x + 168, -860], [x + 205, -326], [x - 205, -326], [x - 168, -860]];
    poly(g, hem, grad(g, x - 210, x + 210, WHITE)); for (const d of [-118, -52, 26, 98]) line(g, [x + d*0.4, -860, x + d*0.95, -560, x + d*1.35, -340], 'rgba(80,82,130,0.34)', 16);
    for (const d of [-86, 62]) line(g, [x + d*0.5, -840, x + d*1.1, -350], 'rgba(255,255,255,0.75)', 9);
    rect(g, x - 210, -356, 420, 30, gold(g, x - 210, x + 210)); rect(g, x - 172, -905, 344, 44, gold(g, x - 172, x + 172));
    poly(g, [[x - 46, -865], [x + 46, -865], [x + 62, -500], [x, -440], [x - 62, -500]], grad(g, x - 62, x + 62, ['#6a92f0', '#3a56b4', '#1c2a6c'])); ell(g, x, -884, 34, 34, '#4668d8'); ell(g, x - 10, -894, 12, 12, '#cfe0ff');
    // breastplate and collar
    poly(g, [[x - 132, -1190], [x + 132, -1190], [x + 104, -990], [x, -930], [x - 104, -990]], gold(g, x - 132, x + 132)); line(g, [x, -1170, x, -950], 'rgba(120,80,20,0.55)', 12); line(g, [x - 110, -1160, x, -1100, x + 110, -1160], 'rgba(120,80,20,0.5)', 12);
    for (const s of [-1, 1]) { ell(g, x + s*150, -1172, 76, 60, '#c8cde4'); ell(g, x + s*140, -1188, 58, 40, '#ffffff'); ell(g, x + s*150, -1150, 70, 18, '#e2b04a'); }
    // arms reach in and grip the ring
    for (const [hy, ey] of [[-1430, -1310], [-930, -1010]]) { const hx = k*(RING.r - 6) + (hy > -1180 ? k*-18 : k*-14); line(g, [x - k*130, -1150, x - k*190, ey, hx, hy], '#c4c9e0', 78); line(g, [x - k*130, -1160, x - k*188, ey - 12, hx, hy - 12], '#f2f3fb', 40);
      ell(g, hx, hy, 58, 66, '#e6e8f4'); ell(g, hx - 10, hy - 16, 34, 34, '#ffffff'); line(g, [hx - 40, hy + 14, hx + 36, hy + 20], 'rgba(90,92,140,0.45)', 10); }
    // head, hood of hair, crown halo
    ell(g, x, -1330, 108, 122, gold(g, x - 110, x + 110)); ell(g, x - k*14, -1308, 78, 98, grad(g, x - 80, x + 80, ['#ffffff', '#e6e7f2', '#b0b3cc']));
    for (const s of [-1, 1]) line(g, [x - k*14 + s*46 - 18, -1322, x - k*14 + s*46 + 16, -1318], '#6a6c92', 11); line(g, [x - k*14, -1310, x - k*22, -1262], 'rgba(100,102,150,0.6)', 8); line(g, [x - k*14 - 22, -1240, x - k*14 + 18, -1240], 'rgba(100,102,150,0.55)', 8);
    poly(g, [[x - 80, -1420], [x - 46, -1540], [x - 18, -1455], [x, -1575], [x + 18, -1455], [x + 46, -1540], [x + 80, -1420]], gold(g, x - 80, x + 80)); ell(g, x, -1450, 17, 17, '#7fd0ff');
    g.strokeStyle = '#ffe9a0'; g.lineWidth = 22; path0(g, x, -1640, 100, 30); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 7; path0(g, x, -1644, 100, 30); g.stroke(); }
  function halogate(g){ const { y, r } = RING;
    for (let i = 0; i < 28; i++) { const a = i/28*TAU, long = i % 2 ? 90 : 170; if (Math.sin(a) > 0.55) continue; poly(g, [[Math.cos(a - 0.04)*(r + 60), y + Math.sin(a - 0.04)*(r + 60)], [Math.cos(a)*(r + 60 + long), y + Math.sin(a)*(r + 60 + long)], [Math.cos(a + 0.04)*(r + 60), y + Math.sin(a + 0.04)*(r + 60)]], i % 2 ? '#e2b04a' : '#ffdf8a'); }
    g.lineWidth = 132; g.strokeStyle = '#8f611a'; path0(g, 0, y, r, r); g.stroke(); g.lineWidth = 108; g.strokeStyle = gold(g, -r, r); g.stroke(); g.lineWidth = 34; g.strokeStyle = '#fff1b8'; path0(g, 0, y, r - 22, r - 22); g.stroke(); g.lineWidth = 10; g.strokeStyle = '#a8741c'; path0(g, 0, y, r + 26, r + 26); g.stroke();
    for (let i = 0; i < 36; i++) { const a = i/36*TAU; ell(g, Math.cos(a)*(r + 8), y + Math.sin(a)*(r + 8), 13, 13, i % 3 ? '#fff6d0' : '#6fc4ff'); }
    poly(g, [[0, y - r - 210], [62, y - r - 60], [0, y - r + 70], [-62, y - r - 60]], gold(g, -62, 62)); ell(g, 0, y - r - 62, 40, 54, '#6fc4ff'); ell(g, -10, y - r - 80, 14, 20, '#e8f8ff');
    for (const k of [-1, 1]) colossus(g, k); }

  // ═══════════ the Temple of First Light ═══════════
  function temple(g){ const BASE = -150;
    // two towers behind, and the great golden dome
    for (const x of [-750, 750]) { cyl(g, x, BASE, 112, 950, P.stone, 3); ringBand(g, x, BASE - 950, 130, 34); cyl(g, x, BASE - 978, 88, 130, MARBLE, 1); cone(g, x, BASE - 1108, 130, 430, P.roof[0]); }
    cyl(g, 0, -880, 330, 270, MARBLE); for (let i = -3; i <= 3; i++) win(g, i*84, -930, 42, 130, { warm: 1 }); ringBand(g, 0, -1150, 350, 40); dome(g, 0, -1185, 345, P.gold, { tall: 1.12 });
    // the hall behind the columns
    wall(g, -650, 1300, 580, { base: BASE, c: MARBLE, plinth: 0 }); rect(g, -650, BASE - 580, 1300, 90, 'rgba(60,35,80,0.34)');
    for (const x of [-500, -300, 300, 500]) win(g, x, BASE - 130, 76, 290, { warm: 1 });
    g.save(); g.translate(0, BASE); door(g, 0, 250, 390, { c: ['#f0cf72', '#b98a30', '#6e4c14'] }); g.restore();
    for (const x of [-660, -520, -380, -210, 210, 380, 520, 660]) column(g, x, BASE, 40, 590);
    // entablature and pediment
    rect(g, -720, BASE - 680, 1440, 96, grad(g, -720, 720, MARBLE)); rect(g, -736, BASE - 700, 1472, 26, gold(g, -736, 736)); rect(g, -720, BASE - 590, 1440, 14, 'rgba(60,35,60,0.35)');
    for (let x = -690; x < 690; x += 92) rect(g, x, BASE - 662, 40, 62, 'rgba(150,120,100,0.3)');
    poly(g, [[-760, BASE - 700], [0, BASE - 1010], [760, BASE - 700]], grad(g, -760, 760, MARBLE)); line(g, [-770, BASE - 704, 0, BASE - 1018, 770, BASE - 704], '#3f66b0', 44); line(g, [-770, BASE - 726, 0, BASE - 1040, 770, BASE - 726], '#e2b04a', 16);
    const sy = BASE - 820; for (let i = 0; i < 16; i++) { const a = i/16*TAU; poly(g, [[Math.cos(a - 0.12)*66, sy + Math.sin(a - 0.12)*66], [Math.cos(a)*(i % 2 ? 100 : 132), sy + Math.sin(a)*(i % 2 ? 100 : 132)], [Math.cos(a + 0.12)*66, sy + Math.sin(a + 0.12)*66]], '#e2b04a'); }
    ell(g, 0, sy, 70, 70, '#ffdf8a'); ell(g, -14, sy - 16, 34, 34, '#fff8dc');
    // steps
    for (let k = 0; k < 4; k++) { const w = 1700 - k*80, y = -k*38; rect(g, -w/2, y - 38, w, 38, grad(g, -w/2, w/2, P.stone)); rect(g, -w/2, y - 38, w, 12, '#f8f0dc'); rect(g, -110, y - 38, 220, 38, '#8e2432'); rect(g, -110, y - 38, 220, 8, '#c0485a'); }
    for (const x of [-840, 840]) { rect(g, x - 42, -230, 84, 230, grad(g, x - 42, x + 42, MARBLE)); rect(g, x - 56, -252, 112, 30, gold(g, x - 56, x + 56)); poly(g, [[x - 34, -252], [x, -340], [x + 34, -252]], '#ffd870'); ell(g, x, -300, 20, 26, '#fff6c8'); } }

  // ═══════════ silver woods ═══════════
  const LEAF = [['#4f8a86', '#86bdb2', '#d6f4e8'], ['#a8608a', '#dd92b4', '#ffe2ee'], ['#9a7020', '#d8a83e', '#ffe9a0']];
  function silvertree(g, ex){ const v = ex[0] || 0, bark = grad(g, -34, 34, ['#e9e4d8', '#b9b2a8', '#7d766e']);
    poly(g, [[-42, 0], [-18, -44], [-16, -270], [16, -270], [18, -46], [46, 0], [14, -10], [-8, -8]], bark); line(g, [0, -190, -84, -290], '#b9b2a8', 22); line(g, [0, -220, 82, -316], '#948c84', 20);
    for (let y = -60; y > -250; y -= 46) line(g, [-12, y, 4, y - 8], 'rgba(90,80,74,0.6)', 5);
    const r = A.rng(v*7 + 3), cl = []; for (let k = 0; k < 8; k++) { const a = k/8*TAU + r()*0.5; cl.push([Math.cos(a)*(92 + r()*34), -368 + Math.sin(a)*(70 + r()*26), 66 + r()*28]); } cl.push([0, -400, 104]); cl.sort((a, b) => a[1] - b[1]); leaves(g, cl, LEAF[v], v + 5); }
  function worldsapling(g){ const bark = grad(g, -170, 170, ['#ded8c8', '#a89e90', '#6a6058']);
    for (const [x, y, w] of [[-390, 24, 46], [-240, 40, 58], [250, 36, 58], [400, 8, 44], [70, 50, 50]]) { poly(g, [[x*0.18 - w, -170], [x*0.6 - w*0.5, -46], [x, y], [x*0.55 + w*0.6, -30], [x*0.18 + w, -150]], bark); }
    g.fillStyle = bark; g.beginPath(); g.moveTo(-170, -40); g.bezierCurveTo(-90, -300, -130, -520, -96, -760); g.lineTo(96, -760); g.bezierCurveTo(120, -520, 84, -300, 176, -40); g.closePath(); g.fill();
    for (const [a, b, c, d, w] of [[-60, -640, -420, -980, 84], [60, -680, 440, -1030, 78], [-20, -740, -150, -1220, 66], [30, -740, 210, -1240, 62]]) { line(g, [a, b, (a + c)/2 - 40, (b + d)/2 + 20, c, d], '#968c80', w); line(g, [a - 12, b - 10, (a + c)/2 - 52, (b + d)/2 + 10, c - 8, d], '#cfc8b8', w*0.3); }
    for (const [x, len] of [[-70, 560], [-22, 660], [34, 600], [82, 480]]) line(g, [x, -90, x - 14, -90 - len*0.5, x*0.7, -90 - len], 'rgba(70,60,52,0.4)', 12);
    g.fillStyle = '#4a3c34'; g.beginPath(); g.ellipse(6, -330, 42, 78, 0, 0, TAU); g.fill(); ell(g, 6, -318, 24, 50, '#ffe9a0');
    const r = A.rng(41), cl = []; for (let k = 0; k < 16; k++) { const a = k/16*TAU + r()*0.3; cl.push([Math.cos(a)*(430 + r()*150), -1100 + Math.sin(a)*(230 + r()*90), 170 + r()*80]); }
    for (let k = 0; k < 7; k++) cl.push([(k - 3)*150 + r()*60, -1180 - r()*200, 200 + r()*70]); cl.sort((a, b) => a[1] - b[1]); leaves(g, cl, LEAF[0], 17);
    for (let k = 0; k < 40; k++) { const x = (r() - 0.5)*1150, y = -1120 + (r() - 0.5)*520; ell(g, x, y, 13, 16, '#fff0b0'); ell(g, x - 4, y - 5, 5, 6, '#ffffff'); }
    for (let k = 0; k < 11; k++) { const x = (k - 5)*108 + r()*40, y = -900 + r()*90, L = 130 + r()*170; line(g, [x, y, x + 14, y + L*0.5, x, y + L], 'rgba(120,180,165,0.85)', 7); for (let j = 1; j < 6; j++) ell(g, x + (j % 2 ? 16 : -12), y + L*j/6, 17, 9, j % 2 ? '#86bdb2' : '#d6f4e8'); } }

  Object.assign(DEF, {
    halogate: { box: () => [1900, 1900, 2300, 100], draw: halogate, sh: () => null },
    firsttemple: { box: () => [950, 950, 1760, 90], draw: temple, sh: () => [760, 1100] },
    silvertree: { box: () => [220, 220, 540, 40], draw: silvertree, sh: () => [120, 380] },
    worldsapling: { box: () => [820, 820, 1600, 90], draw: worldsapling, sh: () => [260, 1100] } });

  // moving light on top of the sprites
  const city0 = R.hvnCity;
  R.hvnCity = (ctx, t, sx, sy, s, time, seed, ex) => {
    if (t === 'halogate') { const y = sy + RING.y*s, r = RING.r*s;
      for (const k of [-1, 1]) ell(ctx, sx + (k*CX + 60)*s, sy + 6*s, 300*s, 70*s, 'rgba(38,22,70,0.27)');
      lit(ctx, () => { const g = ctx.createRadialGradient(sx, y, r*0.2, sx, y, r); g.addColorStop(0, 'rgba(255,246,210,0.02)'); g.addColorStop(1, `rgba(255,226,140,${0.2 + 0.05*Math.sin(time*1.3)})`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, y, r - 40*s, 0, TAU); ctx.fill(); }); }
    city0(ctx, t, sx, sy, s, time, seed, ex);
    if (t === 'halogate') { const y = sy + RING.y*s, r = RING.r*s;
      lit(ctx, () => { for (let i = 0; i < 3; i++) { const a = time*0.35 + i*TAU/3; ctx.strokeStyle = 'rgba(255,240,170,0.55)'; ctx.lineWidth = 26*s; ctx.beginPath(); ctx.arc(sx, y, r, a, a + 0.5); ctx.stroke(); glow(ctx, sx + Math.cos(a + 0.5)*r, y + Math.sin(a + 0.5)*r, 120*s, '255,238,170', 0.8); }
        for (let i = 0; i < 14; i++) { const k = (time*0.09 + i*0.137) % 1, x = sx + Math.sin(i*5.3)*r*0.8; glow(ctx, x, y + r*0.8 - k*r*1.5, 22*s, '255,244,200', Math.sin(k*Math.PI)*0.9); }
        glow(ctx, sx, y - r - 60*s, 190*s, '130,200,255', 0.55 + 0.2*Math.sin(time*2)); }); }
    else if (t === 'firsttemple') { const y = sy - 1960*s + Math.sin(time*0.9)*16*s;   // the halo that floats over the dome
      lit(ctx, () => { ctx.save(); ctx.translate(sx, y); ctx.scale(1, 0.3); for (const [rr, w, a] of [[430, 40, 0.75], [430, 110, 0.18], [320, 14, 0.6]]) { ctx.strokeStyle = `rgba(255,232,150,${a})`; ctx.lineWidth = w*s; ctx.beginPath(); ctx.arc(0, 0, rr*s, 0, TAU); ctx.stroke(); }
          for (let i = 0; i < 18; i++) { const a = i/18*TAU + time*0.3; glow(ctx, Math.cos(a)*375*s, Math.sin(a)*375*s, 40*s, '255,248,210', 0.9); } ctx.restore();
        glow(ctx, sx, sy - 970*s, 210*s, '255,226,140', 0.3 + 0.1*Math.sin(time*1.7)); }); }
    else if (t === 'worldsapling') lit(ctx, () => { glow(ctx, sx + 6*s, sy - 320*s, 170*s, '255,226,140', 0.55 + 0.2*Math.sin(time*1.8));
      for (let i = 0; i < 22; i++) { const k = (time*0.05 + i*0.091) % 1, x = sx + (Math.sin(i*7.7)*600 + Math.sin(time*0.7 + i)*40)*s; glow(ctx, x, sy - (1150 - k*1050)*s, 26*s, i % 3 ? '190,255,230' : '255,240,170', Math.sin(k*Math.PI)); } }); };

  // ── the arrival ring: where you land ──
  const flat0 = R.hvnFlat;
  R.hvnFlat = (ctx, t, sx, sy, z, time, ex) => { if (t !== 'arrivalring') return flat0(ctx, t, sx, sy, z, time, ex);
    lit(ctx, () => { ctx.save(); ctx.translate(sx, sy); ctx.scale(1, R.SQ); for (const [r, w, a, sp] of [[250, 14, 0.7, 0.4], [360, 6, 0.55, -0.25], [520, 9, 0.35, 0.12]]) { ctx.strokeStyle = `rgba(255,232,150,${a})`; ctx.lineWidth = w*z; ctx.beginPath(); ctx.arc(0, 0, r*z, 0, TAU); ctx.stroke();
          for (let i = 0; i < 12; i++) { const an = i/12*TAU + time*sp; ctx.lineWidth = 4*z; ctx.beginPath(); ctx.moveTo(Math.cos(an)*(r - 34)*z, Math.sin(an)*(r - 34)*z); ctx.lineTo(Math.cos(an + 0.05)*(r + 26)*z, Math.sin(an + 0.05)*(r + 26)*z); ctx.stroke(); } } ctx.restore();
      for (let i = 0; i < 12; i++) { const k = (time*0.22 + i*0.083) % 1, a = i*2.4; glow(ctx, sx + Math.cos(a)*220*z, sy + Math.sin(a)*130*z - k*520*z, 26*z, '255,240,180', Math.sin(k*Math.PI)*0.85); } }); };

  // ═══════════ ground ═══════════
  const scatter = {};
  function bits(i, r){ if (scatter[i]) return scatter[i]; const rnd = A.rng(i*13 + 5), out = [], n = Math.round(r*r/36000); for (let k = 0; k < n; k++) { const a = rnd()*TAU, d = Math.sqrt(rnd())*(r - 90); out.push([Math.cos(a)*d, Math.sin(a)*d, rnd(), rnd()]); } return (scatter[i] = out); }
  function view(g){ const m = g.getTransform(); return [-m.e/m.a - 120, -m.f/m.d - 120, (g.canvas.width - m.e)/m.a + 120, (g.canvas.height - m.f)/m.d + 120]; }
  function dirt(g, pts, w){ g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.strokeStyle = 'rgba(30,48,30,0.55)'; g.lineWidth = w + 56; g.stroke(); g.strokeStyle = '#8f7a52'; g.lineWidth = w + 14; g.stroke(); g.strokeStyle = A.pat(g, 'sand', 300); g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(90,70,40,0.28)'; g.stroke(); }
  function pool(g, x, y, hw, hh){ if (!seen(g, x, y, hw + 60, hh + 60)) return; const box = k => { g.beginPath(); g.roundRect(x - hw - k, y - hh - k, (hw + k)*2, (hh + k)*2, 70 + k); };
    box(34); g.fillStyle = '#8a7660'; g.fill(); box(22); g.fillStyle = '#f2e8cf'; g.fill(); box(0); const l = g.createLinearGradient(x - hw, y - hh, x + hw, y + hh); l.addColorStop(0, '#9fd8f4'); l.addColorStop(0.5, '#4f9ed6'); l.addColorStop(1, '#2f6cae'); g.fillStyle = l; g.fill();
    line(g, [x - hw*0.5, y - hh*0.6, x + hw*0.2, y - hh*0.75], 'rgba(255,255,255,0.6)', 12); line(g, [x - hw*0.2, y + hh*0.3, x + hw*0.55, y + hh*0.2], 'rgba(255,255,255,0.45)', 9); }
  function sunMark(g, x, y, r){ if (!seen(g, x, y, r + 40, r + 40)) return; g.strokeStyle = '#c99a3c'; for (const [k, w] of [[1, 26], [0.86, 8], [0.52, 14]]) { g.lineWidth = w; path0(g, x, y, r*k, r*k); g.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i/12*TAU, b = a + TAU/24, c = a - TAU/24, L = i % 2 ? 0.72 : 0.86; poly(g, [[x + Math.cos(c)*r*0.3, y + Math.sin(c)*r*0.3], [x + Math.cos(a)*r*L, y + Math.sin(a)*r*L], [x + Math.cos(b)*r*0.3, y + Math.sin(b)*r*0.3]], i % 2 ? '#8fb0e8' : '#e2b04a'); }
    ell(g, x, y, r*0.24, r*0.24, '#fff2c8'); }

  R.hvnHubGround = (g, r, seed, gaps, tag) => { const Z = HVN.zones[0], i = seed - 7, isle = Z.isles[i] || [0, 0, r], ix = isle[0], iy = isle[1], PL = Z.plan;
    const wild = tag === 'forest' || tag === 'glade', stone = tag === 'arrival' || tag === 'temple';
    g.fillStyle = stone ? A.pat(g, 'flag', 460) : A.pat(g, 'grass', 420); g.fillRect(-r, -r, r*2, r*2);
    g.fillStyle = stone ? 'rgba(255,246,220,0.34)' : wild ? 'rgba(10,46,52,0.36)' : 'rgba(214,236,130,0.10)'; g.fillRect(-r, -r, r*2, r*2);
    const [vx0, vy0, vx1, vy1] = view(g), B = bits(i, r), inView = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
    if (!stone) for (let k = 0; k < B.length; k += 17) { const [x, y, a, b] = B[k]; if (x > vx0 - 500 && x < vx1 + 500 && y > vy0 - 300 && y < vy1 + 300) ell(g, x, y, 190 + a*260, 130 + b*170, b < 0.5 ? (wild ? 'rgba(0,30,40,0.22)' : 'rgba(40,92,40,0.16)') : (wild ? 'rgba(150,220,190,0.11)' : 'rgba(232,240,150,0.17)')); }
    g.save(); g.translate(-ix, -iy);
    for (const c of PL.courts) court(g, ...c);
    for (const l of PL.lanes) wild ? dirt(g, l.slice(1), l[0]*0.9) : lane(g, l.slice(1), l[0]);
    if (tag === 'meadow') { PL.lawns.forEach((l, k) => lawn(g, l[0], l[1], l[2], l[3], k + 2)); for (const x of [-640, 640]) pool(g, x, 1900, 100, 520); sunMark(g, 0, 800, 330); sunMark(g, 0, 3640, 520); }
    else if (tag === 'arrival') { sunMark(g, 0, 5300, 540); }
    else if (tag === 'temple') { sunMark(g, 0, -5250, 420); for (const x of [-640, 640]) pool(g, x, -5200, 120, 380); }
    else if (tag === 'village') { sunMark(g, 6000, -150, 250); }
    else if (tag === 'glade') { const cx = -7300, cy = 2150; ell(g, cx, cy, 390, 390, 'rgba(120,235,215,0.14)'); g.strokeStyle = 'rgba(190,255,235,0.5)'; g.lineWidth = 10; path0(g, cx, cy, 330, 330); g.stroke();
      for (let k = 0; k < 26; k++) { const a = k/26*TAU, x = cx + Math.cos(a)*330, y = cy + Math.sin(a)*330; rect(g, x - 6, y - 18, 12, 22, '#efe6d0'); ell(g, x, y - 20, 24 + (k % 3)*5, 16, k % 2 ? '#8fe8ff' : '#d9a8ff'); ell(g, x - 7, y - 25, 7, 4, '#ffffff'); } }
    g.restore();
    // small things growing: tufts and flowers, ferns and mushrooms in the woods
    if (!stone) { const paths = PL.lanes, clear = (x, y) => { const X = x + ix, Y = y + iy; for (const l of paths) for (let k = 1; k + 3 < l.length; k += 2) if (segD(X, Y, { a: [l[k], l[k + 1]], b: [l[k + 2], l[k + 3]] })[0] < l[0]/2 + 40) return false; return !PL.courts.some(([cx, cy, rx, ry]) => Math.abs(X - cx) < rx + 40 && Math.abs(Y - cy) < ry + 40); };
      for (const [x, y, a, b] of B) { if (!inView(x, y) || !clear(x, y)) continue;
        if (a < 0.42) { g.strokeStyle = wild ? 'rgba(140,215,180,0.75)' : 'rgba(62,118,40,0.75)'; g.lineWidth = 7; g.beginPath(); for (const d of [-16, 0, 16]) { g.moveTo(x, y); g.lineTo(x + d, y - 22 - b*18 + Math.abs(d)*0.4); } g.stroke(); }
        else if (a < (wild ? 0.52 : 0.66)) { const col = ['#ffffff', '#ffe36a', '#ffa6c4', '#c9a8ff'][(b*4) | 0]; for (const [dx, dy] of [[0, 0], [30, 14], [-22, 20]]) { ell(g, x + dx, y + dy, 11, 9, col); ell(g, x + dx, y + dy, 4, 3, '#c08820'); } }
        else if (wild && a < 0.66) { g.strokeStyle = '#2f7a62'; g.lineWidth = 8; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + k*28, y - 58, x + k*52, y - 22 - b*14); g.stroke(); } }
        else if (wild && a < 0.70) { for (const [dx, k] of [[0, 1], [30, 0.6]]) { rect(g, x + dx - 6*k, y - 30*k, 12*k, 30*k, '#eae2cc'); ell(g, x + dx, y - 32*k, 26*k, 16*k, b < 0.5 ? '#7fdcff' : '#ff9ac4'); ell(g, x + dx - 8*k, y - 37*k, 7*k, 4*k, '#ffffff'); } }
        else if (a > 0.97) { ell(g, x + 8, y + 8, 40, 22, 'rgba(20,30,20,0.3)'); ell(g, x, y - 6, 38, 26, '#a9a6b8'); ell(g, x - 10, y - 14, 20, 12, '#dcdae8'); } } }
    // natural rim: stones and shrubs instead of a balustrade
    if (/forest|glade|village|islet/.test(tag)) { const n = Math.floor(r*TAU/130), open = a => gaps.some(([g0, h]) => Math.abs(Math.atan2(Math.sin(a - g0), Math.cos(a - g0))) < h);
      for (let k = 0; k < n; k++) { const a = k/n*TAU; if (open(a)) continue; const x = Math.cos(a)*(r - 40), y = Math.sin(a)*(r - 40); if (!inView(x, y)) continue; const s = 0.8 + ((k*37) % 11)/16;
        if (k % 3) { ell(g, x + 8, y + 10, 58*s, 34*s, 'rgba(20,30,30,0.3)'); ell(g, x, y - 12*s, 50*s, 44*s, wild ? '#26584e' : '#356a2c'); ell(g, x - 14*s, y - 24*s, 28*s, 22*s, wild ? '#7fc4ac' : '#6aad4c'); }
        else { ell(g, x + 6, y + 8, 56*s, 30*s, 'rgba(20,20,30,0.3)'); poly(g, [[x - 50*s, y + 8], [x - 26*s, y - 40*s], [x + 14*s, y - 46*s], [x + 52*s, y - 8*s], [x + 30*s, y + 14*s]], '#b8b2a4'); poly(g, [[x - 26*s, y - 40*s], [x + 14*s, y - 46*s], [x + 2*s, y - 14*s], [x - 30*s, y - 8*s]], '#e8e3d4'); } } }
    g.lineWidth = 120; g.strokeStyle = 'rgba(70,56,40,0.2)'; path0(g, 0, 0, r, r); g.stroke(); };

  // the temple terrace: the upper layer of the meadow
  R.hvnHubTerraceTop = (g, r) => { g.fillStyle = A.pat(g, 'grass', 420); g.beginPath(); g.ellipse(0, 0, r - 90, r - 90, 0, 0, TAU); g.fill();
    for (const k of [-1, 1]) { lawn(g, k*950, -250, 300, 520, 31 + k); lawn(g, k*560, 850, 240, 260, 37 + k); lawn(g, k*560, -1100, 260, 240, 43 + k); }
    lane(g, [0, -r, 0, r], 330); lane(g, [-900, 320, 900, 320], 150); court(g, 0, -250, 480, 480, 'marble', true, '#e2b04a'); sunMark(g, 0, -250, 360); };

  // ═══════════ the guardian's ward: a wall of light across the bridge while the Cherubim stands ═══════════
  R.hvnWard = (ctx, w2s, z, time, i) => { const B = hvnBarLine(i), [x, y] = w2s(B.x, B.y), rx = 150*z, ry = 430*z, cy = y - ry*0.86;
    ctx.save(); ctx.fillStyle = 'rgba(255,190,80,0.28)'; ctx.beginPath(); ctx.ellipse(x, y, rx*1.5, rx*0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
    lit(ctx, () => { const g = ctx.createRadialGradient(x, cy, rx*0.2, x, cy, ry); g.addColorStop(0, 'rgba(255,214,110,0.10)'); g.addColorStop(0.55, 'rgba(255,170,50,0.22)'); g.addColorStop(1, 'rgba(255,140,30,0.05)');
      ctx.save(); ctx.translate(x, cy); ctx.scale(rx/ry, 1); ctx.translate(-x, -cy); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, cy, ry, 0, TAU); ctx.fill(); ctx.restore();
      for (const [k, w, a] of [[1, 16, 0.22], [1, 5, 0.95], [0.86, 2.5, 0.6]]) { ctx.strokeStyle = `rgba(255,222,130,${a})`; ctx.lineWidth = w*z; ctx.beginPath(); ctx.ellipse(x, cy, rx*k, ry*k, 0, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,240,180,0.85)'; ctx.lineWidth = 4*z; for (let n = 0; n < 10; n++) { const a = n/10*TAU + time*0.5, px = x + Math.cos(a)*rx*0.93, py = cy + Math.sin(a)*ry*0.93; ctx.beginPath(); ctx.moveTo(px - 16*z, py); ctx.lineTo(px, py - 22*z); ctx.lineTo(px + 16*z, py); ctx.lineTo(px, py + 22*z); ctx.closePath(); ctx.stroke(); }
      // the sign of the flaming sword that turns every way
      ctx.save(); ctx.translate(x, cy); ctx.scale(rx/ry*1.6, 1); ctx.rotate(time*0.8); ctx.strokeStyle = 'rgba(255,200,90,0.8)'; ctx.lineWidth = 9*z; for (let n = 0; n < 4; n++) { ctx.rotate(TAU/4); ctx.beginPath(); ctx.moveTo(0, -ry*0.12); ctx.lineTo(0, -ry*0.5); ctx.moveTo(-ry*0.07, -ry*0.2); ctx.lineTo(ry*0.07, -ry*0.2); ctx.stroke(); } ctx.restore();
      for (let n = 0; n < 16; n++) { const t = (time*0.45 + n*0.0625) % 1; glow(ctx, x + Math.sin(n*2.7)*rx*(0.9 - t*0.3), y - t*ry*1.7, 16*z, '255,214,120', 1 - t); } }); };

  // ── sky over the Threshold: one colossal halo across the heavens ──
  const sky0 = R.hvnSkyZ;
  R.hvnSkyZ = (ctx, cam, W, H, time, th, stairK) => { sky0(ctx, cam, W, H, time, th, stairK); if (th !== 'hub') return;
    const cx = W*0.5 - (cam.x - HVN.x)*0.012, cy = H*0.1 - (cam.y - HVN.y)*0.004, r = Math.max(W, H)*0.46;
    lit(ctx, () => { glow(ctx, cx, cy, r*0.9, '255,238,190', 0.22); for (let i = 0; i < 13; i++) { const a = Math.PI*0.05 + i/13*Math.PI*0.95 + Math.sin(time*0.1 + i)*0.03; ctx.fillStyle = 'rgba(255,240,200,0.055)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 0.035)*r*2, cy + Math.sin(a - 0.035)*r*2); ctx.lineTo(cx + Math.cos(a + 0.035)*r*2, cy + Math.sin(a + 0.035)*r*2); ctx.closePath(); ctx.fill(); }
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.34); for (const [k, w, a] of [[1, 0.012, 0.5], [1, 0.05, 0.12], [0.82, 0.004, 0.4]]) { ctx.strokeStyle = `rgba(255,232,150,${a})`; ctx.lineWidth = r*w; ctx.beginPath(); ctx.arc(0, 0, r*k, 0, TAU); ctx.stroke(); }
        for (let i = 0; i < 24; i++) { const a = i/24*TAU + time*0.04; glow(ctx, Math.cos(a)*r*0.91, Math.sin(a)*r*0.91, r*0.03, '255,248,215', 0.7); } ctx.restore(); }); };
})();
