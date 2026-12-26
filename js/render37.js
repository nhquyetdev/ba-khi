// v2.22.0 — four landmarks that exist only on Heaven's Threshold: the Feather Mill (village), the Bell of Welcome (near the arrival),
// the Hollow Tree House (silver forest) and the Scales of Judgement (toward the far glade).
// The body of each goes through render24's sprite cache; only the sails, the bell, the lanterns and the scales move.
(() => { const TAU = Math.PI*2, A = R.art, P = A.P, poly = A.poly, grad = A.grad;
  const { wall, win, door, column, cyl, cone, ringBand, leaves } = A.build, { ell: path0 } = A.kit, DEF = R.hvnDEF;
  const ell = (g, x, y, rx, ry, fill) => { path0(g, x, y, rx, ry); if (fill) { g.fillStyle = fill; g.fill(); } };
  const rect = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
  const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const gold = (g, x0, x1) => grad(g, x0, x1, P.gold), MARBLE = ['#fdf9ee', '#e7ddc8', '#ab9c92'], INK = 'rgba(52,34,30,0.85)';
  const glow = (ctx, x, y, r, rgb, a) => { const a0 = ctx.globalAlpha; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0*Math.max(0, Math.min(1, a)); ctx.drawImage(A.glowSprite(rgb), x - r, y - r, r*2, r*2); ctx.restore(); };
  const steps = (g, w, n) => { for (let k = 0; k < n; k++) { const ww = w - k*70, y = -k*34; rect(g, -ww/2, y - 34, ww, 34, grad(g, -ww/2, ww/2, P.stone)); rect(g, -ww/2, y - 34, ww, 10, '#f8f0dc'); } return -n*34; };

  // ── the Feather Mill: a white tower whose sails are angel feathers ──
  const HUB = -800;
  function windmill(g){ const top = steps(g, 620, 3);
    cyl(g, 0, top, 190, 660, P.wall); ringBand(g, 0, top - 250, 206, 26); ringBand(g, 0, top - 640, 204, 30);
    for (const [x, y] of [[-96, -410], [96, -410]]) win(g, x, y, 62, 120, { warm: 1, box: '#ff86a6' });
    g.save(); g.translate(0, top); door(g, 0, 130, 220); g.restore();
    cone(g, 0, top - 668, 232, 330, P.roof[0]); win(g, 0, top - 700, 60, 96, { warm: 1 });
    for (const s of [-1, 1]) { rect(g, s*262 - 38, top - 62, 76, 62, '#9a6a3c'); rect(g, s*262 - 44, top - 74, 88, 16, '#c08a52'); ell(g, s*262 - 18, top - 86, 26, 22, '#fff2c0'); ell(g, s*262 + 16, top - 90, 30, 26, '#ffffff'); } }   // sacks of light
  let sail;
  function sailSprite(){ if (sail) return sail; sail = document.createElement('canvas'); sail.width = 660; sail.height = 300; const g = sail.getContext('2d'); g.translate(20, 70);
    for (let i = 9; i >= 0; i--) { const x = 110 + i*48, L = 100 + i*10 + (i === 9 ? 10 : 0); g.save(); g.translate(x, 6); g.rotate(1.28 - i*0.05);
      g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(L*0.6, -40, L, -4); g.quadraticCurveTo(L*0.6, 30, 0, 14); g.closePath(); g.fillStyle = i % 2 ? '#ffffff' : '#e4eaff'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(70,70,120,0.6)'; g.stroke();
      line(g, [6, 0, L*0.82, -3], 'rgba(120,130,190,0.6)', 4); ell(g, L - 12, -3, 11, 7, '#ffd86a'); g.restore(); }
    line(g, [0, 0, 600, 0], INK, 34); line(g, [0, 0, 600, 0], '#c9962f', 24); line(g, [0, -6, 600, -6], '#ffeaa6', 7); ell(g, 600, 0, 20, 20, '#e2b04a'); return sail; }

  // ── the Bell of Welcome ──
  const PIVOT = -1270;
  function belltower(g){ const top = steps(g, 760, 4), deck = top - 660;
    for (const x of [-305, 305]) { rect(g, x - 34, top - 330, 68, 330, grad(g, x - 34, x + 34, MARBLE)); cone(g, x, top - 330, 52, 110, P.roof[0], 0); }                        // side posts
    wall(g, -215, 430, 660, { base: top, c: MARBLE, plinth: 0, quoin: 1 });
    g.save(); g.translate(0, top); door(g, 0, 170, 270, { c: ['#f0cf72', '#b98a30', '#6e4c14'] }); g.restore();
    for (const x of [-110, 110]) win(g, x, top - 370, 76, 170, { warm: 1 });
    const sy = top - 590; for (let i = 0; i < 12; i++) { const a = i/12*TAU; poly(g, [[Math.cos(a - 0.16)*34, sy + Math.sin(a - 0.16)*34], [Math.cos(a)*(i % 2 ? 56 : 74), sy + Math.sin(a)*(i % 2 ? 56 : 74)], [Math.cos(a + 0.16)*34, sy + Math.sin(a + 0.16)*34]], '#e2b04a'); }
    ell(g, 0, sy, 38, 38, '#ffe9a0');
    rect(g, -262, deck - 34, 524, 40, gold(g, -262, 262)); rect(g, -250, deck + 6, 500, 14, 'rgba(60,35,60,0.3)');
    // the open belfry: dark inside, two great piers and an arch
    g.beginPath(); g.moveTo(-190, deck - 34); g.lineTo(-190, deck - 400); g.arc(0, deck - 400, 190, Math.PI, 0); g.lineTo(190, deck - 34); g.closePath(); g.fillStyle = 'rgba(46,32,86,0.34)'; g.fill();
    for (const x of [-208, 208]) column(g, x, deck - 34, 34, 440);
    g.beginPath(); g.arc(0, deck - 462, 210, Math.PI, 0); g.lineWidth = 64; g.strokeStyle = grad(g, -240, 240, MARBLE); g.stroke(); g.beginPath(); g.arc(0, deck - 462, 178, Math.PI, 0); g.lineWidth = 12; g.strokeStyle = '#e2b04a'; g.stroke();
    rect(g, -268, deck - 700, 536, 44, grad(g, -268, 268, MARBLE)); rect(g, -280, deck - 712, 560, 16, gold(g, -280, 280));
    cone(g, 0, deck - 712, 250, 450, P.roof[0]);
    for (const s of [-1, 1]) { cyl(g, s*262, deck - 700, 30, 80, MARBLE); cone(g, s*262, deck - 780, 40, 120, P.gold, 0); } }
  let bell;
  function bellSprite(){ if (bell) return bell; bell = document.createElement('canvas'); bell.width = 340; bell.height = 360; const g = bell.getContext('2d'); g.translate(170, 6);
    line(g, [0, 0, 0, 58], '#6d4c22', 16); ell(g, 0, 64, 38, 26, '#97681f');
    g.beginPath(); g.moveTo(-62, 78); g.bezierCurveTo(-112, 100, -88, 230, -150, 282); g.lineTo(150, 282); g.bezierCurveTo(88, 230, 112, 100, 62, 78); g.quadraticCurveTo(0, 52, -62, 78); g.closePath();
    g.fillStyle = grad(g, -150, 150, ['#fff0b0', '#e2b04a', '#8a5c14']); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    for (const [y, w] of [[126, 84], [244, 122]]) line(g, [-w, y, 0, y + 14, w, y], 'rgba(110,70,10,0.65)', 12);
    ell(g, 0, 186, 30, 30, '#fff6d0'); ell(g, 0, 186, 15, 15, '#6fc4ff'); line(g, [-64, 110, -92, 236], 'rgba(255,255,255,0.7)', 14);
    ell(g, 0, 292, 158, 24, '#b98a30'); ell(g, 0, 296, 120, 15, '#5c3c10'); ell(g, 0, 318, 26, 26, '#c9962f'); return bell; }

  // ── the Hollow Tree House ──
  const BARK = ['#cbb9a0', '#96806c', '#5e4a42'], LEAF = ['#3f7c7a', '#6fb0a6', '#c8f0e0'];
  const WINDOWS = [[-118, -470, 88], [104, -640, 76], [-60, -830, 66]];
  function treehouse(g){ const bark = grad(g, -300, 300, BARK);
    for (const [x, y, w] of [[-430, 10, 56], [-280, 34, 70], [290, 30, 68], [450, 6, 52]]) poly(g, [[x*0.3 - w, -190], [x*0.66 - w*0.5, -50], [x, y], [x*0.6 + w*0.6, -32], [x*0.3 + w, -170]], bark);   // roots
    g.beginPath(); g.moveTo(-290, -10); g.bezierCurveTo(-190, -260, -270, -620, -170, -960); g.lineTo(150, -960); g.bezierCurveTo(260, -640, 170, -250, 300, -10); g.closePath(); g.fillStyle = bark; g.fill();
    for (const [x, len] of [[-190, 700], [-130, 420], [160, 760], [210, 380], [40, 300]]) line(g, [x, -60, x - 16, -60 - len*0.5, x*0.8, -60 - len], 'rgba(70,52,44,0.4)', 12);
    for (const [a, b, c, d, w] of [[-120, -860, -430, -1130, 90], [110, -880, 440, -1160, 84], [-10, -920, -40, -1260, 76]]) line(g, [a, b, (a + c)/2 - 30, (b + d)/2 + 30, c, d], '#8a7462', w);
    // round door and steps
    ell(g, 0, -150, 112, 140, '#6d5142'); ell(g, 0, -146, 92, 122, grad(g, -92, 92, ['#b9854c', '#8a5a2e', '#54331c'])); line(g, [0, -268, 0, -24], '#3a2010', 8); ell(g, 40, -140, 12, 12, '#ffd860');
    for (let k = 0; k < 3; k++) rect(g, -150 - k*34, -28 + k*22, 300 + k*68, 22, grad(g, -200, 200, P.stone));
    // round windows with little wooden roofs
    for (const [x, y, r] of WINDOWS) { ell(g, x, y, r + 16, r + 16, '#6d5142'); ell(g, x, y, r, r, '#e79a4a'); ell(g, x - r*0.15, y - r*0.2, r*0.62, r*0.62, '#ffe7a0'); line(g, [x - r, y, x + r, y], '#6d5142', 10); line(g, [x, y - r, x, y + r], '#6d5142', 10);
      poly(g, [[x - r - 46, y - r + 4], [x, y - r - 62], [x + r + 46, y - r + 4]], '#a8522f'); line(g, [x - r - 46, y - r + 4, x, y - r - 62, x + r + 46, y - r + 4], '#f6ead0', 9); }
    // wooden deck with a rail, and the rope ladder
    rect(g, -330, -344, 660, 34, grad(g, -330, 330, ['#d9a86c', '#a8763e', '#6e4620'])); rect(g, -330, -310, 660, 12, 'rgba(50,30,30,0.35)');
    for (let x = -318; x <= 318; x += 53) if (Math.abs(x + 118) > 90) rect(g, x - 6, -408, 12, 66, '#8a5a2e');
    line(g, [-318, -408, -214, -408], '#c99a5c', 14); line(g, [-22, -408, 318, -408], '#c99a5c', 14);
    for (const x of [262, 312]) line(g, [x, -310, x + 8, -20], '#cdb48a', 9); for (let y = -270; y < -30; y += 48) line(g, [264 + (y + 310)*0.028, y, 314 + (y + 310)*0.028, y], '#8a5a2e', 12);
    // the crown
    const r = A.rng(77), cl = []; for (let k = 0; k < 13; k++) { const a = k/13*TAU + r()*0.4; cl.push([Math.cos(a)*(380 + r()*120), -1200 + Math.sin(a)*(150 + r()*70), 150 + r()*60]); }
    for (let k = 0; k < 5; k++) cl.push([(k - 2)*170 + r()*50, -1270 - r()*120, 180 + r()*50]); cl.sort((a, b) => a[1] - b[1]); leaves(g, cl, LEAF, 29); }

  // ── the Scales of Judgement ──
  const BEAM = -900;
  function scales(g){ const top = steps(g, 700, 4);
    rect(g, -120, top - 90, 240, 90, grad(g, -120, 120, MARBLE)); rect(g, -136, top - 108, 272, 24, gold(g, -136, 136));
    poly(g, [[-52, top - 108], [-30, BEAM], [30, BEAM], [52, top - 108]], gold(g, -55, 55)); line(g, [-14, top - 130, -8, BEAM + 30], 'rgba(255,255,255,0.6)', 10);
    for (const y of [top - 250, top - 520]) ringBand(g, 0, y, 58, 22);
    // the eye that weighs
    for (let i = 0; i < 16; i++) { const a = i/16*TAU, L = i % 2 ? 108 : 150; poly(g, [[Math.cos(a - 0.12)*70, BEAM - 110 + Math.sin(a - 0.12)*70], [Math.cos(a)*L, BEAM - 110 + Math.sin(a)*L], [Math.cos(a + 0.12)*70, BEAM - 110 + Math.sin(a + 0.12)*70]], '#e2b04a'); }
    ell(g, 0, BEAM - 110, 78, 78, '#ffe9a0'); ell(g, 0, BEAM - 110, 58, 34, '#ffffff'); ell(g, 0, BEAM - 110, 24, 24, '#4668d8'); ell(g, -7, BEAM - 118, 8, 8, '#ffffff'); }

  const SIZE = { windmill: 0.82, belltower: 0.72, treehouse: 0.82, scales: 0.95 };
  Object.assign(DEF, {
    windmill: { box: () => [340, 340, 1260, 60], draw: windmill, sh: () => [230, 900], scale: () => SIZE.windmill },
    belltower: { box: () => [420, 420, 2040, 60], draw: belltower, sh: () => [270, 1500], scale: () => SIZE.belltower },
    treehouse: { box: () => [700, 700, 1520, 80], draw: treehouse, sh: () => [330, 900], scale: () => SIZE.treehouse },
    scales: { box: () => [420, 420, 1100, 60], draw: scales, sh: () => [190, 760], scale: () => SIZE.scales } });

  // ── the moving parts ──
  const city0 = R.hvnCity;
  R.hvnCity = (ctx, t, sx, sy, s, time, seed, ex) => { city0(ctx, t, sx, sy, s, time, seed, ex);
    s *= SIZE[t] || 1;
    if (t === 'windmill') { const y = sy + HUB*s, spr = sailSprite(); ctx.save(); ctx.translate(sx, y); ctx.scale(s, s);
      for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(time*0.28 + k*TAU/4); ctx.drawImage(spr, -20, -70); ctx.restore(); }
      ell(ctx, 0, 0, 66, 66, '#97681f'); ell(ctx, 0, 0, 50, 50, '#ffe08a'); ell(ctx, 0, 0, 22, 22, '#6fc4ff'); ctx.restore();
      glow(ctx, sx, y, 150*s, '255,236,170', 0.55 + 0.15*Math.sin(time*1.4)); }
    else if (t === 'belltower') { const y = sy + PIVOT*s, swing = Math.sin(time*1.15)*0.2;
      glow(ctx, sx, y + 190*s, 300*s, '255,226,140', 0.32 + 0.12*Math.abs(Math.sin(time*1.15)));
      ctx.save(); ctx.translate(sx, y); ctx.scale(s, s); ctx.rotate(swing); ctx.drawImage(bellSprite(), -170, -6); ctx.restore();
      for (let k = 0; k < 2; k++) { const p = (time*0.36 + k*0.5) % 1; ctx.strokeStyle = `rgba(255,236,170,${0.5*(1 - p)})`; ctx.lineWidth = 10*s; ctx.beginPath(); ctx.ellipse(sx, y + 190*s, (230 + p*340)*s, (150 + p*220)*s, 0, 0, TAU); ctx.stroke(); } }   // the sound you can see
    else if (t === 'treehouse') { WINDOWS.forEach(([x, y, r], i) => glow(ctx, sx + x*s, sy + y*s, r*2*s, '255,200,110', 0.3 + 0.08*Math.sin(time*2 + i*2)));
      for (const [x, y, len, ph] of [[-330, -1060, 250, 0], [350, -1080, 320, 2], [-250, -344, 60, 4], [200, -344, 90, 1]]) { const hang = y < -400, dx = Math.sin(time*0.9 + ph)*(hang ? 18 : 6), lx = sx + (x + dx)*s, ly = sy + (y + len)*s;
        ctx.strokeStyle = '#6d5142'; ctx.lineWidth = 6*s; ctx.beginPath(); ctx.moveTo(sx + x*s, sy + y*s); ctx.lineTo(lx, ly); ctx.stroke();
        ell(ctx, lx, ly + 26*s, 26*s, 32*s, '#ffe9a0'); ctx.fillStyle = '#8a5a2e'; ctx.fillRect(lx - 24*s, ly - 6*s, 48*s, 10*s); ctx.fillRect(lx - 18*s, ly + 54*s, 36*s, 10*s); glow(ctx, lx, ly + 26*s, 120*s, '255,214,130', 0.7); }
      for (let i = 0; i < 12; i++) { const a = time*0.3 + i*2.4; glow(ctx, sx + Math.cos(a + i)*(260 + i*26)*s, sy - (300 + i*80 + Math.sin(a*1.7)*60)*s, 24*s, '190,255,220', 0.5 + 0.4*Math.sin(time*2 + i)); } }
    else if (t === 'scales') { const tilt = Math.sin(time*0.55)*0.085, y = sy + BEAM*s; ctx.save(); ctx.translate(sx, y); ctx.scale(s, s);
      const dx = Math.cos(tilt)*350, dy = Math.sin(tilt)*350;
      line(ctx, [-dx, -dy, dx, dy], INK, 36); line(ctx, [-dx, -dy, dx, dy], '#e2b04a', 24); line(ctx, [-dx, -dy - 6, dx, dy - 6], '#ffeaa6', 7); ell(ctx, 0, 0, 30, 30, '#97681f'); ell(ctx, 0, 0, 16, 16, '#ffe08a');
      for (const k of [-1, 1]) { const x = k*dx, yy = k*dy, pan = yy + 360; for (const d of [-112, 0, 112]) line(ctx, [x, yy, x + d, pan], '#b98a30', 7); ell(ctx, x, yy, 18, 18, '#ffe08a');
        ctx.beginPath(); ctx.moveTo(x - 130, pan); ctx.quadraticCurveTo(x, pan + 120, x + 130, pan); ctx.closePath(); ctx.fillStyle = '#c9962f'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ell(ctx, x, pan, 130, 22, '#ffeaa6');
        if (k < 0) { ctx.beginPath(); ctx.moveTo(x - 60, pan - 6); ctx.quadraticCurveTo(x - 30, pan - 130, x + 70, pan - 180); ctx.quadraticCurveTo(x + 46, pan - 60, x - 36, pan - 4); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(90,96,150,0.8)'; ctx.stroke(); line(ctx, [x - 62, pan - 2, x + 58, pan - 164], '#9aa6d0', 7); }   // the feather
        else { ell(ctx, x, pan - 66, 62, 62, '#3a2450'); ell(ctx, x, pan - 66, 40, 40, '#7a3f8e'); ell(ctx, x - 14, pan - 80, 13, 13, '#e8c8ff'); } }                                                                             // the heart
      ctx.restore();
      glow(ctx, sx, y - 110*s, 180*s, '255,236,170', 0.45 + 0.15*Math.sin(time*1.3)); glow(ctx, sx - dx*s, y + (-dy + 270)*s, 150*s, '210,230,255', 0.5); glow(ctx, sx + dx*s, y + (dy + 294)*s, 150*s, '190,120,255', 0.45); } };
})();
