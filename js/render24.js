// v2.15.0 · Holy City redraw, part 2: buildings and props. Each is drawn once into a cached sprite (shadow + outline baked in),
// then only the small moving parts (glows, flags, smoke) are drawn every frame.
(() => { const TAU = Math.PI*2, A = R.art, P = A.P, poly = A.poly, grad = A.grad;
  const ell = (g, x, y, rx, ry, fill) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } };
  const rect = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
  const line = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const GOLD = x0 => w => null;
  const gold = (g, x0, x1) => grad(g, x0, x1, P.gold);
  // ── kit ──
  // stone/plaster wall standing on y=base, with block seams, plinth and shade near the ground
  function wall(g, x, w, h, o = {}){ const base = o.base || 0, c = o.c || P.wall, top = base - h; rect(g, x, top, w, h, grad(g, x, x + w, c));
    g.fillStyle = 'rgba(120,90,70,0.16)'; const rh = o.rh || 38; let r = 0; for (let y = base - rh; y > top + 8; y -= rh, r++) { g.fillRect(x, y, w, 3); for (let bx = x + (r % 2 ? 34 : 70); bx < x + w - 10; bx += 92) g.fillRect(bx, y, 3, rh); }
    const ao = g.createLinearGradient(0, base - 80, 0, base); ao.addColorStop(0, 'rgba(70,45,70,0)'); ao.addColorStop(1, 'rgba(70,45,70,0.22)'); g.fillStyle = ao; g.fillRect(x, base - 80, w, 80);
    if (o.plinth !== 0) { rect(g, x - 8, base - 30, w + 16, 30, grad(g, x, x + w, P.stone)); rect(g, x - 8, base - 30, w + 16, 5, '#f1e7d3'); }
    if (o.quoin) for (const qx of [x, x + w - 26]) for (let y = base - 60, i = 0; y > top; y -= 34, i++) rect(g, qx + (qx > x ? (i % 2 ? 6 : 0) : 0), y, i % 2 ? 20 : 26, 26, '#d8c6a4'); }
  const shade = (g, x, y, w, h) => { const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, 'rgba(50,28,64,0.45)'); l.addColorStop(1, 'rgba(50,28,64,0)'); g.fillStyle = l; g.fillRect(x, y, w, h); };
  const band = (g, x, y, w, h = 16) => { rect(g, x - 6, y, w + 12, h, gold(g, x, x + w)); rect(g, x - 6, y + h, w + 12, 6, 'rgba(60,35,50,0.3)'); };
  // roof faces with tile rows
  function tiles(g, pts, col){ poly(g, pts, col); g.save(); poly(g, pts); g.clip(); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let r = 0; for (let y = y0 + 22; y < y1 + 22; y += 22, r++) { rect(g, x0, y - 4, x1 - x0, 4, 'rgba(20,10,30,0.24)'); rect(g, x0, y, x1 - x0, 2, 'rgba(255,240,220,0.14)'); for (let x = x0 + (r % 2 ? 14 : 30); x < x1; x += 32) rect(g, x, y - 22, 3, 18, 'rgba(20,10,30,0.16)'); } g.restore(); }
  // hip roof seen from above-front: front slope, lit left end, shaded right end, back slope
  function hip(g, x0, x1, eave, D, rise, inset, rc){ const back = eave - D, ridge = eave - D*0.5 - rise, ov = 26; x0 -= ov; x1 += ov; const a = x0 + inset, b = x1 - inset;
    tiles(g, [[x0, back], [x1, back], [b, ridge], [a, ridge]], rc[0]); tiles(g, [[x0, eave], [x0, back], [a, ridge]], rc[0]); tiles(g, [[x1, eave], [x1, back], [b, ridge]], rc[2]); tiles(g, [[x0, eave], [x1, eave], [b, ridge], [a, ridge]], rc[1]);
    line(g, [x0, eave, a, ridge, b, ridge, x1, eave], 'rgba(40,20,40,0.5)', 9); line(g, [a, ridge, b, ridge], '#e2b04a', 10); line(g, [a, ridge - 3, b, ridge - 3], '#ffeaa6', 4);
    rect(g, x0, eave - 4, x1 - x0, 14, '#f6ead0'); rect(g, x0, eave + 10, x1 - x0, 7, '#6d5362');
    for (const x of [a, b]) { rect(g, x - 5, ridge - 34, 10, 34, '#97681f'); ell(g, x, ridge - 40, 12, 12, '#ffe08a'); } }
  // front gable: a triangle of wall under two roof slopes running back
  function gable(g, cx, half, eave, rise, D, rc, face){ const ov = 34; tiles(g, [[cx - half - ov, eave], [cx, eave - rise], [cx, eave - rise - D], [cx - half - ov, eave - D]], rc[0]); tiles(g, [[cx + half + ov, eave], [cx, eave - rise], [cx, eave - rise - D], [cx + half + ov, eave - D]], rc[2]);
    poly(g, [[cx - half, eave], [cx, eave - rise + 28], [cx + half, eave]], grad(g, cx - half, cx + half, face || P.wall));
    line(g, [cx - half - ov, eave + 4, cx, eave - rise, cx + half + ov, eave + 4], rc[2], 30); line(g, [cx - half - ov, eave - 8, cx, eave - rise - 12, cx + half + ov, eave - 8], '#f6ead0', 8); line(g, [cx, eave - rise - D, cx, eave - rise], '#e2b04a', 10); ell(g, cx, eave - rise - 14, 16, 16, '#ffe08a'); }
  // arched or square window with stone surround, glass, mullions; optional shutters and flower box
  function win(g, cx, by, w, h, o = {}){ const sq = o.sq, r = w/2; const path = k => { g.beginPath(); g.moveTo(cx - r - k, by + k); if (sq) { g.lineTo(cx - r - k, by - h - k); g.lineTo(cx + r + k, by - h - k); } else { g.lineTo(cx - r - k, by - h + r); g.arc(cx, by - h + r, r + k, Math.PI, 0); } g.lineTo(cx + r + k, by + k); g.closePath(); };
    path(10); g.fillStyle = '#8d7462'; g.fill(); path(7); g.fillStyle = '#f7ecd2'; g.fill();
    const l = g.createLinearGradient(cx - r, by - h, cx + r, by); l.addColorStop(0, o.warm ? '#ffe7a0' : '#7ea6d8'); l.addColorStop(0.5, o.warm ? '#e79a4a' : '#31497e'); l.addColorStop(1, o.warm ? '#9a4a34' : '#1c2650'); path(0); g.fillStyle = l; g.fill();
    g.save(); g.clip(); poly(g, [[cx - r, by - h*0.35], [cx - r, by - h*0.6], [cx + r, by - h*0.95], [cx + r, by - h*0.7]], 'rgba(220,240,255,0.22)'); g.restore();
    line(g, [cx, by, cx, by - h], '#f1e2bc', 5); line(g, [cx - r, by - h*0.55, cx + r, by - h*0.55], '#f1e2bc', 5);
    rect(g, cx - r - 14, by + 4, w + 28, 12, '#efe2c2'); rect(g, cx - r - 14, by + 16, w + 28, 7, 'rgba(50,28,50,0.4)');
    if (o.shut) for (const k of [-1, 1]) { const x = cx + k*(r + 12) - (k < 0 ? 22 : 0); rect(g, x, by - h + r*0.4, 22, h - r*0.4, o.shut); for (let y = by - h + r*0.4 + 10; y < by - 6; y += 14) rect(g, x + 3, y, 16, 4, 'rgba(0,0,0,0.28)'); }
    if (o.box) { rect(g, cx - r - 6, by + 8, w + 12, 20, '#7a4c2a'); for (let k = 0; k < 7; k++) { ell(g, cx - r + k*w/6, by + 8 - (k % 2)*6, 11, 11, k % 2 ? o.box : '#4c8a36'); } } }
  function door(g, cx, w, h, o = {}){ const r = w/2; const path = k => { g.beginPath(); g.moveTo(cx - r - k, 0); g.lineTo(cx - r - k, -h + r); g.arc(cx, -h + r, r + k, Math.PI, 0); g.lineTo(cx + r + k, 0); g.closePath(); };
    path(20); g.fillStyle = '#8d7462'; g.fill(); path(14); g.fillStyle = '#f7ecd2'; g.fill(); path(3); g.fillStyle = '#e2b04a'; g.fill();
    path(0); g.fillStyle = grad(g, cx - r, cx + r, o.c || ['#a5703c', '#7c4c26', '#4e2c18']); g.fill();
    for (let k = -2; k <= 2; k++) rect(g, cx + k*w/5 + w/10, -h + r*0.7, 3, h - r*0.7, 'rgba(0,0,0,0.25)'); rect(g, cx - 2, -h + 4, 4, h - 4, '#3a2010');
    for (const k of [-1, 1]) { ell(g, cx + k*w*0.14, -h*0.42, 7, 7, '#ffd860'); rect(g, cx + k*r - (k > 0 ? w*0.36 : 0), -h*0.68, w*0.36, 7, '#c9962f'); rect(g, cx + k*r - (k > 0 ? w*0.36 : 0), -h*0.22, w*0.36, 7, '#c9962f'); }
    rect(g, cx - r - 30, -8, w + 60, 14, '#efe2c2'); rect(g, cx - r - 30, 6, w + 60, 8, '#9a8670'); }
  // round tower body
  function cyl(g, cx, base, r, h, c = P.wall, windows = 0){ const l = grad(g, cx - r, cx + r, c); g.fillStyle = l; g.beginPath(); g.moveTo(cx - r, base - h); g.lineTo(cx - r, base); g.ellipse(cx, base, r, r*0.3, 0, Math.PI, 0, true); g.lineTo(cx + r, base - h); g.closePath(); g.fill();
    for (let y = base - 46; y > base - h; y -= 46) { g.strokeStyle = 'rgba(120,90,70,0.2)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, y, r, r*0.3, 0, 0, Math.PI); g.stroke(); }
    for (let k = 0; k < windows; k++) { const y = base - h*(k + 0.55)/(windows + 0.1); win(g, cx - r*0.08, y + r*0.55, Math.min(44, r*0.62), Math.min(100, h/windows*0.55)); } }
  const ringBand = (g, cx, y, r, t = 18) => { g.fillStyle = gold(g, cx - r, cx + r); g.beginPath(); g.moveTo(cx - r, y - t); g.lineTo(cx - r, y); g.ellipse(cx, y, r, r*0.3, 0, Math.PI, 0, true); g.lineTo(cx + r, y - t); g.ellipse(cx, y - t, r, r*0.3, 0, 0, Math.PI); g.closePath(); g.fill(); };
  function balcony(g, cx, y, r){ g.fillStyle = 'rgba(50,28,64,0.3)'; g.beginPath(); g.ellipse(cx, y + 26, r*0.94, r*0.3, 0, 0, TAU); g.fill(); ringBand(g, cx, y + 22, r, 22); ell(g, cx, y, r, r*0.3, '#f6ead0');
    for (let k = 1; k < 9; k++) { const a = k/9*Math.PI, x = cx + Math.cos(a)*r*0.94, yy = y + Math.sin(a)*r*0.28; rect(g, x - 4, yy - 34, 8, 34, '#f6ead0'); } g.strokeStyle = '#e2b04a'; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, y - 34, r*0.94, r*0.28, 0, 0, Math.PI); g.stroke(); }
  function cone(g, cx, base, r, h, rc, finial = 1){ const path = () => { g.beginPath(); g.moveTo(cx - r, base); g.quadraticCurveTo(cx - r*0.42, base - h*0.34, cx, base - h); g.quadraticCurveTo(cx + r*0.42, base - h*0.34, cx + r, base); g.ellipse(cx, base, r, r*0.3, 0, 0, Math.PI); g.closePath(); };
    path(); g.fillStyle = grad(g, cx - r, cx + r, rc); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(20,10,30,0.28)'; g.lineWidth = 4; for (let k = 1; k < h/26; k++) { const t = k*26/h, rr = r*(1 - t*0.9); g.beginPath(); g.ellipse(cx, base - k*26, rr, rr*0.34, 0, 0, Math.PI); g.stroke(); } g.restore();
    ringBand(g, cx, base + 6, r*1.02, 14); if (finial) { rect(g, cx - 5, base - h - 60, 10, 66, '#c9962f'); ell(g, cx, base - h - 62, 16, 16, '#ffe08a'); ell(g, cx, base - h - 28, 10, 10, '#ffe08a'); } }
  function dome(g, cx, base, r, rc, o = {}){ const h = r*(o.tall || 1.05); const path = () => { g.beginPath(); g.moveTo(cx - r, base); g.bezierCurveTo(cx - r*1.04, base - h*0.72, cx - r*0.36, base - h, cx, base - h); g.bezierCurveTo(cx + r*0.36, base - h, cx + r*1.04, base - h*0.72, cx + r, base); g.ellipse(cx, base, r, r*0.26, 0, 0, Math.PI); g.closePath(); };
    path(); const l = g.createRadialGradient(cx - r*0.45, base - h*0.66, r*0.05, cx, base - h*0.3, r*1.35); l.addColorStop(0, rc[0]); l.addColorStop(0.55, rc[1]); l.addColorStop(1, rc[2]); g.fillStyle = l; g.fill();
    g.save(); g.clip(); for (let k = -3; k <= 3; k++) { g.strokeStyle = k === 0 || Math.abs(k) === 2 ? '#e2b04a' : 'rgba(255,224,150,0.55)'; g.lineWidth = Math.max(5, r*0.035); g.beginPath(); g.moveTo(cx + k*r*0.3, base + r*0.3); g.quadraticCurveTo(cx + k*r*0.34, base - h*0.7, cx, base - h); g.stroke(); } g.restore();
    ringBand(g, cx, base + 10, r*1.04, Math.max(18, r*0.1)); const lh = r*0.34; rect(g, cx - r*0.13, base - h - lh, r*0.26, lh + 8, grad(g, cx - r*0.13, cx + r*0.13, P.wall)); rect(g, cx - r*0.05, base - h - lh*0.8, r*0.1, lh*0.6, '#34508a'); cone(g, cx, base - h - lh, r*0.19, r*0.3, P.gold); }
  function column(g, x, base, r, h){ rect(g, x - r*1.4, base - 26, r*2.8, 26, '#d9c8a6'); rect(g, x - r*1.4, base - 26, r*2.8, 6, '#f7ecd2'); rect(g, x - r, base - h, r*2, h - 24, grad(g, x - r, x + r, P.wall)); for (const k of [-0.45, 0.05, 0.5]) rect(g, x + k*r - 2, base - h + 24, 4, h - 56, 'rgba(120,90,80,0.22)'); rect(g, x - r*1.35, base - h - 6, r*2.7, 22, gold(g, x - r*1.35, x + r*1.35)); rect(g, x - r*1.55, base - h - 24, r*3.1, 18, '#f1e5c8'); }
  function banner(g, x, y, w, h, c){ rect(g, x - w/2 - 8, y, w + 16, 9, '#c9962f'); poly(g, [[x - w/2, y + 8], [x + w/2, y + 8], [x + w/2, y + h], [x, y + h - w*0.45], [x - w/2, y + h]], grad(g, x - w/2, x + w/2, c)); line(g, [x - w/2 + 6, y + 10, x - w/2 + 6, y + h - 16], '#ffe08a', 4); line(g, [x + w/2 - 6, y + 10, x + w/2 - 6, y + h - 16], '#ffe08a', 4);
    ell(g, x, y + h*0.4, w*0.2, w*0.2, '#ffe08a'); for (let k = 0; k < 8; k++) { const a = k/8*TAU; line(g, [x, y + h*0.4, x + Math.cos(a)*w*0.34, y + h*0.4 + Math.sin(a)*w*0.34], '#ffe08a', 3); } }
  function wing(g, x, y, len, k, c, c2){ g.save(); g.translate(x, y); g.scale(k, 1); for (let f = 0; f < 9; f++) { const L = len*(1 - f*0.075); g.save(); g.rotate(-1.25 + f*0.19); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L*0.5, -L*0.11, L, -L*0.03); g.quadraticCurveTo(L*0.55, L*0.12, 0, L*0.04); g.closePath(); g.fillStyle = f % 2 ? c2 : c; g.fill(); g.strokeStyle = 'rgba(90,60,30,0.45)'; g.lineWidth = 3; g.stroke(); g.restore(); } g.restore(); }
  function leaves(g, clusters, cols, seed){ const r = A.rng(seed); for (const [x, y, rr] of clusters) ell(g, x + rr*0.1, y + rr*0.14, rr*1.04, rr*0.96, cols[0]); for (const [x, y, rr] of clusters) ell(g, x - rr*0.08, y - rr*0.1, rr*0.86, rr*0.8, cols[1]);
    for (const [x, y, rr] of clusters) for (let k = 0; k < rr*0.55; k++) { const a = r()*TAU, d = Math.sqrt(r())*rr*0.92, lx = x + Math.cos(a)*d, ly = y + Math.sin(a)*d*0.9, up = (lx - x) + (ly - y) < -rr*0.15; g.save(); g.translate(lx, ly); g.rotate(r()*3); ell(g, 0, 0, 13, 7, up ? cols[2] : r() < 0.5 ? cols[1] : cols[0]); g.restore(); } }

  // ── townhouses ── (footprints match the walls in data.js: HOUSE_W)
  function house(g, ex){ const st = ex[0] || 0, rc = P.roof[ex[1] || 0], trim = ['#2f5590', '#9c3c26', '#1f6c62'][ex[1] || 0], fl = ['#ff6f91', '#ffd23f', '#ffffff'][ex[1] || 0];
    const chimney = (x, y, h) => { rect(g, x, y - h, 52, h, grad(g, x, x + 52, ['#c98263', '#a75b44', '#713c34'])); for (let k = y - 18; k > y - h; k -= 18) rect(g, x, k, 52, 3, 'rgba(60,20,20,0.3)'); rect(g, x - 8, y - h - 14, 68, 18, '#e6d5b4'); };
    if (st === 3) { chimney(78, -330, 110); wall(g, -165, 330, 250, { quoin: 1 }); shade(g, -165, -250, 330, 70);
      for (const k of [-1, 1]) win(g, k*104, -80, 56, 104, { shut: trim, box: fl }); door(g, 0, 84, 164);
      gable(g, 0, 165, -250, 195, 92, rc); win(g, 0, -282, 50, 74); line(g, [-92, -256, 0, -356, 92, -256], '#8a5a36', 12); return; }
    if (st === 0) { chimney(-190, -520, 150); chimney(130, -540, 120);
      wall(g, -215, 430, 250, { quoin: 1, rh: 42, c: P.stone }); wall(g, -228, 456, 214, { base: -250, plinth: 0 }); band(g, -228, -262, 456);
      for (const x of [-228, -150, -52, 38, 136, 214]) rect(g, x, -462, 14, 200, '#8a5a36'); line(g, [-214, -268, -150, -340], '#8a5a36', 12); line(g, [214, -268, 150, -340], '#8a5a36', 12);
      for (const x of [-132, 132]) { win(g, x, -100, 64, 116, { shut: trim }); win(g, x, -310, 62, 112, { shut: trim, box: fl }); } win(g, 0, -298, 66, 128, { warm: 1 });
      shade(g, -228, -464, 456, 80); door(g, 0, 100, 184); poly(g, [[-92, -196], [92, -196], [64, -234], [-64, -234]], rc[1]); rect(g, -92, -198, 184, 12, '#f6ead0');
      hip(g, -228, 228, -464, 120, 118, 130, rc);
      for (const x of [-108, 108]) { wall(g, x - 46, 92, 92, { base: -486, plinth: 0, rh: 30 }); win(g, x, -498, 44, 62); gable(g, x, 46, -578, 62, 44, rc); } return; }
    if (st === 1) { chimney(-250, -420, 110);
      for (const k of [-1, 1]) { const x0 = k < 0 ? -292 : 132; wall(g, x0, 160, 290, { quoin: 1 }); win(g, x0 + 80, -66, 62, 126, { box: fl }); shade(g, x0, -290, 160, 60); hip(g, x0, x0 + 160, -290, 110, 80, 66, rc); }
      wall(g, -140, 280, 420); band(g, -140, -430, 280); for (const x of [-72, 72]) win(g, x, -250, 62, 118, { shut: trim }); shade(g, -140, -420, 280, 56);
      rect(g, -146, -222, 292, 26, '#f6ead0'); shade(g, -140, -196, 280, 60); door(g, 0, 108, 188); for (const x of [-126, -76, 76, 126]) column(g, x, 0, 15, 186); band(g, -146, -222, 292, 10);
      gable(g, 0, 148, -430, 112, 70, rc); ell(g, 0, -470, 32, 32, '#e2b04a'); ell(g, 0, -470, 23, 23, '#34508a'); dome(g, 0, -598, 84, P.gold); return; }
    chimney(-190, -470, 140); wall(g, -255, 440, 380, { quoin: 1 }); band(g, -255, -206, 440, 12);
    for (const x of [-188, 92]) { win(g, x, -72, 64, 104, { shut: trim, box: fl }); win(g, x, -240, 62, 108, { shut: trim }); } win(g, -52, -238, 62, 112, { warm: 1 });
    shade(g, -255, -380, 440, 70); g.save(); g.translate(-52, 0); door(g, 0, 100, 178); g.restore(); hip(g, -255, 185, -380, 120, 120, 140, rc);
    cyl(g, 262, 0, 84, 640, P.wall, 3); ringBand(g, 262, -200, 88, 14); ringBand(g, 262, -430, 88, 14); balcony(g, 262, -640, 100); cyl(g, 262, -640, 66, 110, P.wall, 1); cone(g, 262, -750, 104, 300, rc); }

  // ── slender and great towers ──
  function spireT(g, H, rc){ const r = 92; cyl(g, 0, 0, r*1.25, 110, P.stone); ringBand(g, 0, -110, r*1.3); door(g, 0, 70, 120); cyl(g, 0, -112, r, H*0.44, P.wall, 2); balcony(g, 0, -112 - H*0.44, r*1.34);
    cyl(g, 0, -112 - H*0.44, r*0.74, H*0.28, P.wall, 2); balcony(g, 0, -112 - H*0.72, r*1.0); cyl(g, 0, -112 - H*0.72, r*0.56, H*0.12, P.wall, 1); cone(g, 0, -112 - H*0.84, r*0.92, H*0.34, rc); }
  function megatower(g){ const H = 3300; for (const k of [-1, 1]) { cyl(g, k*230, -20, 82, 1250, P.stone, 3); balcony(g, k*230, -1270, 104); cyl(g, k*230, -1270, 62, 160, P.wall, 1); cone(g, k*230, -1430, 100, 360, P.roof[0]); }
    cyl(g, 0, 0, 250, 300, P.stone); ringBand(g, 0, -300, 258, 30); door(g, 0, 150, 260); cyl(g, 0, -300, 208, 720, P.wall, 2); balcony(g, 0, -1020, 262); cyl(g, 0, -1020, 164, 660, P.wall, 2); balcony(g, 0, -1680, 214); cyl(g, 0, -1680, 126, 560, P.wall, 2); balcony(g, 0, -2240, 168); cyl(g, 0, -2240, 94, 330, P.wall, 1);
    for (const k of [-1, 1]) wing(g, k*70, -2500, 330, k, '#ffe9ab', '#e2b04a'); cone(g, 0, -2570, 150, 640, P.roof[0]); }

  // ── the grand cathedral (half-width 650, scaled ×2 by the city) ──
  function lancet(g, cx, by, w, h){ const r = w/2; const path = k => { g.beginPath(); g.moveTo(cx - r - k, by + k); g.lineTo(cx - r - k, by - h + w*0.8); g.quadraticCurveTo(cx - r - k, by - h + w*0.15, cx, by - h - k*1.6); g.quadraticCurveTo(cx + r + k, by - h + w*0.15, cx + r + k, by - h + w*0.8); g.lineTo(cx + r + k, by + k); g.closePath(); };
    path(10); g.fillStyle = '#7d6557'; g.fill(); path(6); g.fillStyle = '#f7ecd2'; g.fill(); path(0); g.fillStyle = '#1e2350'; g.fill(); g.save(); g.clip(); const cs = ['#4aa3ff', '#e0485c', '#ffc94a', '#52c98a', '#9a6cff'];
    let i = 0; for (let y = by - 4; y > by - h; y -= 24) for (let x = cx - r; x < cx + r; x += w/3) rect(g, x + 2, y - 21, w/3 - 4, 21, cs[(i++*3 + Math.round(cx)) % 5 < 0 ? 0 : Math.abs(i*3 + Math.round(cx)) % 5]); g.restore(); line(g, [cx, by, cx, by - h + 6], '#2a1f38', 5); }
  function buttress(g, x, h){ poly(g, [[x - 26, 0], [x + 26, 0], [x + 18, -h], [x - 18, -h]], grad(g, x - 26, x + 26, P.stone)); for (const t of [0.38, 0.72]) poly(g, [[x - 30, -h*t], [x + 30, -h*t], [x + 20, -h*t - 34], [x - 20, -h*t - 34]], '#f4e8ca'); cone(g, x, -h, 24, 130, P.roof[0]); }
  function cathedral(g){ // the great central spire, behind everything
    cyl(g, 0, -900, 170, 760, P.wall, 2); balcony(g, 0, -1660, 205); cyl(g, 0, -1660, 128, 500, P.wall, 2); balcony(g, 0, -2160, 160); cyl(g, 0, -2160, 92, 250, P.wall, 1); for (const k of [-1, 1]) wing(g, k*60, -2400, 310, k, '#fff0bc', '#e2b04a'); cone(g, 0, -2410, 130, 380, P.roof[0]);
    // nave roof running back
    tiles(g, [[-300, -780], [0, -1130], [0, -1420], [-300, -1060]], P.roof[0][1]); tiles(g, [[300, -780], [0, -1130], [0, -1420], [300, -1060]], P.roof[0][2]);
    // aisles
    for (const k of [-1, 1]) { const x0 = k < 0 ? -600 : 400; wall(g, x0, 200, 430, { rh: 46 }); lancet(g, x0 + 100, -90, 76, 270); shade(g, x0, -430, 200, 60); hip(g, x0, x0 + 200, -430, 210, 130, 84, P.roof[0]); }
    // twin front towers
    for (const k of [-1, 1]) { const cx = k*340; wall(g, cx - 92, 184, 1100, { quoin: 1, rh: 46 }); band(g, cx - 92, -400, 184); band(g, cx - 92, -760, 184); lancet(g, cx, -100, 72, 230); lancet(g, cx, -450, 66, 250); for (const d of [-42, 42]) { win(g, cx + d, -840, 56, 170); } shade(g, cx - 92, -1100, 184, 60);
      for (const d of [-86, 86]) cone(g, cx + d, -1100, 26, 180, P.roof[0]); band(g, cx - 100, -1112, 200, 22); cyl(g, cx, -1110, 66, 100, P.wall); cone(g, cx, -1210, 98, 520, P.roof[0]); }
    // centre front
    wall(g, -250, 500, 780, { rh: 46, plinth: 1 }); shade(g, -250, -780, 500, 40);
    gable(g, 0, 250, -780, 340, 40, P.roof[0]); ell(g, 0, -900, 54, 54, '#e2b04a'); ell(g, 0, -900, 40, 40, '#34508a'); for (let k = 0; k < 8; k++) line(g, [0, -900, Math.cos(k*TAU/8)*40, -900 + Math.sin(k*TAU/8)*40], '#ffe08a', 5);
    // gallery of saints
    band(g, -250, -580, 500, 14); for (let k = -3; k <= 3; k++) { const x = k*66; poly(g, [[x - 26, -582], [x - 26, -646], [x, -678], [x + 26, -646], [x + 26, -582]], '#5b4a60'); poly(g, [[x - 14, -582], [x - 8, -632], [x + 8, -632], [x + 14, -582]], '#f1e5c8'); ell(g, x, -642, 10, 10, '#f7ecd2'); g.strokeStyle = '#ffd860'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, -656, 11, 4, 0, 0, TAU); g.stroke(); }
    // rose window
    ell(g, 0, -730, 0, 0); ell(g, 0, -735, 118, 118, '#7d6557'); ell(g, 0, -735, 108, 108, '#f7ecd2'); ell(g, 0, -735, 94, 94, '#1e2350'); const cs = ['#4aa3ff', '#e0485c', '#ffc94a', '#52c98a', '#9a6cff', '#4aa3ff'];
    for (let k = 0; k < 12; k++) { const a = k/12*TAU; g.fillStyle = cs[k % 6]; g.beginPath(); g.arc(0, -735, 88, a + 0.04, a + TAU/12 - 0.04); g.arc(0, -735, 40, a + TAU/12 - 0.08, a + 0.08, true); g.fill(); ell(g, Math.cos(a + 0.26)*26, -735 + Math.sin(a + 0.26)*26, 9, 9, cs[(k + 2) % 6]); } ell(g, 0, -735, 12, 12, '#ffe08a');
    // great portal
    for (const [w, c] of [[330, '#8d7462'], [306, '#f7ecd2'], [270, '#a8917a'], [242, '#efe0bd'], [212, '#e2b04a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-w/2, 0); g.lineTo(-w/2, -330); g.quadraticCurveTo(-w/2, -440, 0, -430 - w*0.42); g.quadraticCurveTo(w/2, -440, w/2, -330); g.lineTo(w/2, 0); g.fill(); }
    door(g, 0, 176, 390);
    for (const k of [-1, 1]) { banner(g, k*205, -470, 62, 300, P.red); buttress(g, k*250, 820); buttress(g, k*432, 560); buttress(g, k*612, 520);
      g.strokeStyle = '#d5c3a0'; g.lineWidth = 34; g.beginPath(); g.moveTo(k*610, -520); g.quadraticCurveTo(k*560, -760, k*432, -780); g.stroke(); g.strokeStyle = '#f6ead0'; g.lineWidth = 10; g.stroke(); }
    for (let i = 0; i < 4; i++) { const w = 460 + i*46; rect(g, -w/2, i*11, w, 11, '#efe2c2'); rect(g, -w/2, i*11 + 8, w, 4, '#9a8670'); } }

  // ── the palace of the host (half-width 1100) ──
  function palace(g){ for (const [x, H] of [[-700, 1500], [700, 1500]]) { g.save(); g.translate(x, -200); spireT(g, H, P.roof[0]); g.restore(); }
    for (const k of [-1, 1]) { const x0 = k < 0 ? -1060 : 380; wall(g, x0, 680, 560, { rh: 46 }); band(g, x0, -300, 680, 14); for (let i = 0; i < 5; i++) { const x = x0 + 90 + i*125; lancet(g, x, -60, 62, 190); win(g, x, -340, 64, 150, { warm: i % 2 }); } shade(g, x0, -560, 680, 60); hip(g, x0, x0 + 680, -560, 200, 150, 150, P.roof[0]);
      for (const i of [0.3, 0.72]) { const x = x0 + 680*i; wall(g, x - 48, 96, 100, { base: -610, plinth: 0, rh: 30 }); win(g, x, -626, 48, 66); gable(g, x, 48, -710, 70, 50, P.roof[0]); }
      cyl(g, k*1070, 0, 105, 760, P.wall, 3); ringBand(g, k*1070, -300, 110); balcony(g, k*1070, -760, 130); cyl(g, k*1070, -760, 84, 150, P.wall, 1); cone(g, k*1070, -910, 135, 420, P.roof[0]); }
    wall(g, -400, 800, 820, { rh: 46 }); for (const x of [-290, -180, 180, 290]) { lancet(g, x, -470, 64, 240); } shade(g, -400, -820, 800, 60);
    cyl(g, 0, -880, 270, 200, P.wall); for (let k = -3; k <= 3; k++) win(g, k*72, -905, 40, 110); dome(g, 0, -1080, 330, P.gold, { tall: 1.15 }); for (const k of [-1, 1]) dome(g, k*320, -860, 120, P.roof[0]);
    band(g, -420, -850, 840, 26); gable(g, 0, 310, -470, 190, 30, P.roof[0]); ell(g, 0, -545, 46, 46, '#e2b04a'); ell(g, 0, -545, 30, 30, '#fff3c0'); for (const k of [-1, 1]) wing(g, k*40, -545, 170, k, '#ffe9ab', '#e2b04a');
    rect(g, -330, -470, 660, 34, '#f6ead0'); rect(g, -310, -436, 620, 436, 'rgba(60,35,70,0.30)'); door(g, 0, 210, 380); for (const x of [-290, -200, -140, 140, 200, 290]) column(g, x, 0, 24, 440); band(g, -330, -470, 660, 12); for (const x of [-245, 245]) banner(g, x, -400, 52, 250, P.red);
    for (let i = 0; i < 4; i++) { const w = 720 + i*60; rect(g, -w/2, i*13, w, 13, '#efe2c2'); rect(g, -w/2, i*13 + 9, w, 5, '#9a8670'); } }

  // ── round temple / library (scale ≥1.8 is the solid library, smaller ones are open pavilions) ──
  function domeB(g, open){ if (open) { ell(g, 0, 0, 215, 60, '#d9c8a6'); ell(g, 0, -20, 215, 60, '#f4e8ca'); for (const x of [-150, -60, 60, 150]) column(g, x, -48 + (Math.abs(x) > 100 ? 24 : 0), 17, 250); ell(g, 0, -300, 195, 46, '#8d7462'); rect(g, -195, -332, 390, 32, '#f6ead0'); dome(g, 0, -340, 180, P.roof[0]); return; }
    cyl(g, 0, 0, 178, 290, P.wall); for (const x of [-116, 116]) win(g, x, -80, 46, 130, { warm: 1 }); door(g, 0, 110, 190); for (const x of [-170, -78, 78, 170]) column(g, x, Math.abs(x) > 100 ? 4 : 18, 17, 280);
    ringBand(g, 0, -286, 196, 40); cyl(g, 0, -326, 150, 90, P.stone); for (let k = -2; k <= 2; k++) win(g, k*56, -336, 26, 56); dome(g, 0, -420, 170, P.roof[0]); for (const k of [-1, 1]) cone(g, k*184, -320, 30, 130, P.gold); }
  function hall(g){ for (const k of [-1, 1]) { cyl(g, k*420, 0, 70, 470, P.stone, 2); for (let i = -2; i <= 2; i++) rect(g, k*420 + i*30 - 10, -506 - (i === 0 ? 6 : 0), 20, 36, '#e6dccb'); ringBand(g, k*420, -470, 80); }
    wall(g, -360, 720, 390, { c: P.stone, rh: 40 }); for (const x of [-270, -170, 170, 270]) win(g, x, -130, 52, 140); shade(g, -360, -390, 720, 70);
    hip(g, -360, 360, -390, 170, 140, 190, P.roof[1]); gable(g, 0, 130, -340, 170, 40, P.roof[1], P.stone); ell(g, 0, -398, 42, 42, '#e2b04a'); line(g, [-30, -428, 30, -368], '#8a93a8', 12); line(g, [30, -428, -30, -368], '#8a93a8', 12);
    door(g, 0, 160, 250, { c: ['#8a5a30', '#5e3a1e', '#3a2210'] }); for (const x of [-105, 105, -330, 330]) banner(g, x, -350, 50, 210, P.red); }
  function colonnade(g){ for (let i = 0; i < 4; i++) rect(g, -360 + i*4, -i*12, 720 - i*8, 12, i % 2 ? '#e3d3b0' : '#f4e8ca'); for (let k = 0; k < 6; k++) column(g, -285 + k*114, -36, 27, 370); rect(g, -345, -500, 690, 70, grad(g, -345, 345, P.wall)); band(g, -345, -446, 690, 14); for (let x = -300; x <= 300; x += 75) { rect(g, x - 5, -494, 10, 40, '#b7a08a'); } rect(g, -362, -520, 724, 22, '#f7ecd2');
    gable(g, 0, 190, -520, 110, 30, P.roof[0]); ell(g, 0, -556, 24, 24, '#ffe08a'); const r = A.rng(5); for (let k = 0; k < 46; k++) { const x = -285 + (k % 2 ? 0 : 570) + (r() - 0.5)*70, y = -36 - r()*(k % 2 ? 260 : 170); ell(g, x, y, 14, 9, r() < 0.5 ? '#3f7a30' : '#5c9a42'); } }
  function statue(g){ rect(g, -120, -40, 240, 40, grad(g, -120, 120, P.stone)); rect(g, -96, -170, 192, 132, grad(g, -96, 96, P.wall)); rect(g, -112, -192, 224, 26, gold(g, -112, 112)); rect(g, -60, -150, 120, 80, '#8d7a72'); ell(g, 0, -110, 22, 22, '#ffe08a');
    for (const k of [-1, 1]) wing(g, k*24, -478, 300, k, '#ffeab0', '#dba640'); const c = ['#e3e6ee', '#aeb6c8', '#6d7394'];
    poly(g, [[-44, -500], [44, -500], [62, -360], [84, -190], [-84, -190], [-62, -360]], grad(g, -84, 84, c)); for (const x of [-40, -6, 34]) line(g, [x*0.6, -420, x*1.5, -196], 'rgba(70,75,110,0.4)', 7); rect(g, -50, -430, 100, 18, '#e2b04a'); poly(g, [[-30, -500], [0, -450], [30, -500]], '#e2b04a');
    line(g, [-36, -480, -70, -410, -30, -372], '#c6ccda', 24); line(g, [36, -480, 82, -420, 92, -350], '#c6ccda', 24); ell(g, 0, -536, 36, 38, '#dfe3ec'); ell(g, -4, -548, 38, 30, '#aeb6c8'); g.strokeStyle = '#ffd860'; g.lineWidth = 10; g.beginPath(); g.ellipse(0, -602, 48, 14, 0, 0, TAU); g.stroke();
    line(g, [96, -188, 92, -690], '#8a6a2c', 14); line(g, [93, -188, 89, -690], '#f0d078', 5); poly(g, [[92, -760], [116, -690], [92, -670], [68, -690]], '#ffe9a0'); }
  function cypress(g){ rect(g, -12, -70, 24, 70, '#5e4128'); const r = A.rng(9); const body = (w, c, dx) => { g.beginPath(); g.moveTo(dx, -470); g.bezierCurveTo(dx + w*0.7, -370, dx + w, -200, dx + w*0.5, -70); g.quadraticCurveTo(dx, -40, dx - w*0.5, -70); g.bezierCurveTo(dx - w, -200, dx - w*0.7, -370, dx, -470); g.fillStyle = c; g.fill(); };
    body(72, '#1f4a30', 6); body(54, '#316c3c', -6); body(28, '#4a8c48', -18); for (let k = 0; k < 130; k++) { const t = r(), y = -80 - t*370, w = 62*Math.sin((1 - t)*2.4 + 0.3), x = (r() - 0.5)*2*w; ell(g, x, y, 5, 14, x < -8 ? '#6aad54' : x < 20 ? '#3d7c40' : '#1f4a30'); } }
  function oak(g, ex, seed){ poly(g, [[-30, 0], [-13, -40], [-14, -200], [14, -200], [15, -40], [34, 0]], grad(g, -30, 30, ['#9a7048', '#714d30', '#4a301e'])); line(g, [0, -150, -60, -230], '#714d30', 18); line(g, [0, -170, 56, -250], '#5c3e28', 16);
    const r = A.rng(seed + 11), cl = []; for (let k = 0; k < 7; k++) { const a = k/7*TAU + r()*0.5; cl.push([Math.cos(a)*(78 + r()*28), -270 + Math.sin(a)*(56 + r()*20), 58 + r()*24]); } cl.push([0, -288, 88]); cl.sort((a, b) => a[1] - b[1]);
    const pal = seed % 7 === 3 ? ['#a03e62', '#d0668a', '#ffa8c0'] : ['#245428', '#3f8236', '#86c455']; leaves(g, cl, pal, seed + 2); }
  // ── v2.34 the west gate, after the player's reference: one solid gate set at a slant across the road (it runs left to
  // right), two square pillars joined by one heavy beam with a keystone, so you can read it from the way you walk in. ──
  const GN = [130, -232], GS = [-130, 232];                        // pillar bases, world offsets from the middle of the road
  const GL = Math.hypot(260, 464), GU = [260/GL, -464/GL*R.SQ], GV = [464/GL, 260/GL*R.SQ], GD = 130;   // screen step per unit along the gate / towards you, depth
  const gPt = (s, h, t = GD/2) => [s*GU[0] + t*GV[0], s*GU[1] + t*GV[1] - h];   // s along the gate from this pillar, h up, t through it
  const onFace = (g, t, fn) => { g.save(); g.transform(GU[0], GU[1], 0, -1, t*GV[0], t*GV[1]); fn(); g.restore(); };   // draw flat in (s, h)
  const gPath = (g, pts) => { g.beginPath(); pts.forEach((p, i) => p.length === 6 ? g.bezierCurveTo(...p) : i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
  const sweep = (g, shape, lo, hi) => { for (let t = -GD/2; t < GD/2; t += 5) onFace(g, t, () => { shape(g); const k = g.createLinearGradient(0, 0, 0, 560); k.addColorStop(0, lo); k.addColorStop(1, hi); g.fillStyle = k; g.fill(); }); };
  const gPillar = g => gPath(g, [[-72, 0], [72, 0], [72, 44], [54, 44], [54, 384], [70, 384], [70, 420], [-70, 420], [-70, 384], [-54, 384], [-54, 44], [-72, 44]]);
  function gatePillar(g){
    sweep(g, gPillar, '#8f7f72', '#c3b39c');
    onFace(g, GD/2, () => { gPillar(g); g.fillStyle = grad(g, -72, 72, ['#fdf6e6', '#e9dcc2', '#c9b598']); g.fill(); g.strokeStyle = '#8a7560'; g.lineWidth = 5; g.stroke();
      for (const [h, t] of [[44, 14], [370, 14]]) rect(g, -58, h, 116, t, grad(g, -58, 58, P.gold));
      rect(g, -29, 92, 58, 252, '#7d6a55'); rect(g, -23, 98, 46, 240, grad(g, -23, 23, ['#2a3f78', '#1b2a58', '#141f44']));
      g.strokeStyle = '#7fe6ff'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 318); g.lineTo(13, 298); g.lineTo(-13, 298); g.closePath(); g.stroke();
      g.strokeRect(-11, 236, 22, 34); g.beginPath(); g.arc(0, 196, 13, 0, TAU); g.stroke(); g.strokeRect(-11, 122, 22, 40);
      for (let h = 66; h < 384; h += 80) line(g, [-54, h, -30, h], 'rgba(120,96,76,0.35)', 3), line(g, [30, h + 40, 54, h + 40], 'rgba(120,96,76,0.35)', 3);
      for (let i = 0; i < 26; i++) { const r = A.rng(i + 5), x = (i < 13 ? -1 : 1)*(40 + r()*34), h = r()*r()*(i % 13 < 4 ? 170 : 70); ell(g, x, h + 6, 11 + r()*6, 7 + r()*4, ['#3f8236', '#5fa646', '#86c455'][i % 3]); } });
    poly(g, [gPt(-70, 420), gPt(70, 420), gPt(70, 420, -GD/2), gPt(-70, 420, -GD/2)], '#f6edd8'); }
  const gBeam = g => gPath(g, [[-94, 420], [54, 420], [54, 318], [66, 446, GL - 66, 446, GL - 54, 318], [GL - 54, 420], [GL + 94, 420], [GL + 94, 545], [-94, 545]]);
  function gateBeam(g){
    sweep(g, gBeam, '#86766a', '#c9baa2');
    onFace(g, GD/2, () => { gBeam(g); g.fillStyle = grad(g, -94, GL + 94, ['#fdf6e6', '#eee2ca', '#cdbb9f']); g.fill(); g.strokeStyle = '#8a7560'; g.lineWidth = 5; g.stroke();
      rect(g, -94, 520, GL + 188, 20, grad(g, -94, GL + 94, P.gold)); rect(g, -94, 424, 140, 14, grad(g, -94, 46, P.gold)); rect(g, GL - 46, 424, 140, 14, grad(g, GL - 46, GL + 94, P.gold));
      g.strokeStyle = '#e2b04a'; g.lineWidth = 13; g.beginPath(); g.moveTo(54, 318); g.bezierCurveTo(66, 446, GL - 66, 446, GL - 54, 318); g.stroke();
      for (const s of [46, GL*0.3, GL*0.7, GL - 46]) line(g, [s, 440, s, 520], 'rgba(120,96,76,0.45)', 4);
      for (const s of [-24, GL + 24]) { poly(g, [[s, 505], [s + 24, 478], [s, 451], [s - 24, 478]], '#7d6a55'); poly(g, [[s, 496], [s + 16, 478], [s, 460], [s - 16, 478]], '#7fe6ff'); } });
    // the beam's flat top, then the keystone that stands proud of it
    poly(g, [gPt(-94, 545), gPt(GL + 94, 545), gPt(GL + 94, 545, -GD/2), gPt(-94, 545, -GD/2)], '#f8f0de'); line(g, [...gPt(-94, 545), ...gPt(GL + 94, 545)], '#8a7560', 4);
    const m = GL/2, key = () => gPath(g, [[m - 52, 394], [m + 52, 394], [m + 82, 584], [m - 82, 584]]);
    for (let t = GD/2 - 10; t < GD/2 + 16; t += 4) onFace(g, t, () => { key(); g.fillStyle = '#9a8670'; g.fill(); });
    onFace(g, GD/2 + 16, () => { key(); g.fillStyle = grad(g, m - 82, m + 82, P.gold); g.fill(); g.strokeStyle = '#8d6420'; g.lineWidth = 6; g.stroke(); rect(g, m - 50, 446, 100, 78, '#8d6420'); rect(g, m - 42, 453, 84, 64, grad(g, m - 42, m + 42, ['#e8fbff', '#6fd6ff', '#2a86c8'])); poly(g, [[m, 508], [m + 26, 485], [m, 462], [m - 26, 485]], '#ffffff'); });
    poly(g, [gPt(m - 82, 584, GD/2 + 16), gPt(m + 82, 584, GD/2 + 16), gPt(m + 82, 584, -10), gPt(m - 82, 584, -10)], '#ffeaa6');
    for (const s of [-60, GL + 60]) { const [x, y] = gPt(s, 545, 0); poly(g, [[x, y - 96], [x + 24, y - 44], [x, y - 8], [x - 24, y - 44]], grad(g, x - 26, x + 26, ['#e8f8ff', '#84c8ff', '#3270c4'])); ell(g, x, y - 6, 30, 10, '#e2b04a'); } }
  function gateCrystal(g){ cyl(g, 0, 0, 38, 30, P.stone); ell(g, 0, -30, 38, 13, '#f4ecda'); cyl(g, 0, -30, 24, 26, P.stone); ell(g, 0, -56, 24, 9, '#ffeaa6');
    poly(g, [[0, -150], [24, -104], [0, -62], [-24, -104]], grad(g, -24, 24, ['#e8f8ff', '#6fd6ff', '#2a7ac8'])); poly(g, [[0, -150], [0, -62], [-24, -104]], 'rgba(255,255,255,0.3)'); }
  { const flat0 = R.hvnFlat;   // the round paving under the gate, open where the road passes
    R.hvnFlat = (ctx, t, sx, sy, z, time, ex) => { if (t !== 'gatering') return flat0(ctx, t, sx, sy, z, time, ex);
      ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z*R.SQ); ctx.lineWidth = 7;
      for (const [r0, r1, n, c] of [[300, 372, 26, '#e9dcc2'], [376, 420, 34, '#cdbb9f']]) for (let i = 0; i < n; i++) { const a = i/n*TAU, b = (i + 0.93)/n*TAU, mid = (a + b)/2; if (Math.abs(Math.sin(mid)) < 0.42) continue;
        ctx.beginPath(); ctx.arc(0, 0, r1, a, b); ctx.arc(0, 0, r0, b, a, true); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(120,96,76,0.5)'; ctx.stroke(); }
      ctx.restore(); }; }
  function stall(g, ex){ const k = (ex[0] || 0) % 4, c = [['#e85a54', '#b52f36', '#7a1c2a'], ['#5f8fe0', '#2f5cb0', '#1c367a'], ['#ffc95a', '#e0982a', '#9a6218'], ['#5cc87a', '#2f9452', '#196038']][k];
    rect(g, -100, -190, 12, 190, '#6b4526'); rect(g, 88, -190, 12, 190, '#5a381e'); rect(g, -96, -80, 192, 80, grad(g, -96, 96, ['#b98a52', '#926436', '#634020'])); for (let x = -64; x < 90; x += 32) rect(g, x, -76, 3, 74, 'rgba(0,0,0,0.25)'); rect(g, -108, -92, 216, 16, '#e0bd84');
    for (let i = 0; i < 9; i++) { const x = -78 + i*19; ell(g, x, -100 - (i % 3)*8, 13, 13, [['#e8423a', '#ffb030', '#88c838'], ['#d9a858', '#f0d090', '#b87838'], ['#8a5ad8', '#4aa0e8', '#e85a9a'], ['#f4f0e0', '#ffd860', '#90d0c0']][k][i % 3]); ell(g, x - 4, -105 - (i % 3)*8, 4, 4, 'rgba(255,255,255,0.6)'); }
    for (let i = 0; i < 6; i++) { const x0 = -126 + i*42, col = i % 2 ? '#fff2d6' : c[1]; poly(g, [[x0 + 16, -262], [x0 + 54, -262], [x0 + 42, -186], [x0, -186]], col); ell(g, x0 + 21, -186, 21, 16, i % 2 ? '#e8d8b4' : c[2]); } line(g, [-110, -262, 126 - 16, -262], '#6b4526', 9);
    for (const [x, y] of [[-132, -6], [128, 2]]) { ell(g, x, y, 34, 11, '#5a381e'); rect(g, x - 32, y - 62, 64, 62, grad(g, x - 32, x + 32, ['#b07c46', '#8a5a2e', '#553418'])); ell(g, x, y - 62, 32, 11, '#c89a62'); rect(g, x - 33, y - 46, 66, 6, '#3f3a44'); rect(g, x - 33, y - 18, 66, 6, '#3f3a44'); } }
  function lamp(g){ ell(g, 0, 0, 34, 11, '#6b5a4a'); rect(g, -18, -26, 36, 26, '#8a7660'); rect(g, -8, -250, 16, 228, grad(g, -8, 8, ['#8a92a8', '#59607a', '#353a52'])); for (const y of [-40, -200]) rect(g, -13, y, 26, 10, '#e2b04a');
    poly(g, [[-28, -256], [28, -256], [36, -320], [-36, -320]], '#3f4560'); poly(g, [[-20, -263], [20, -263], [26, -313], [-26, -313]], '#ffe9a0'); line(g, [0, -263, 0, -313], '#3f4560', 5); poly(g, [[-44, -320], [44, -320], [0, -362]], '#e2b04a'); ell(g, 0, -366, 9, 9, '#ffe08a'); }
  function airship(g){ const hull = () => { g.beginPath(); g.moveTo(-270, -70); g.lineTo(300, -86); g.quadraticCurveTo(260, 40, 60, 52); g.lineTo(-130, 52); g.quadraticCurveTo(-240, 30, -270, -70); g.closePath(); };
    line(g, [-20, -70, -20, -440], '#5a381e', 16); line(g, [130, -76, 130, -370], '#5a381e', 14);
    for (const [x, y, w, h] of [[-20, -420, 190, 290], [130, -350, 140, 220]]) { g.beginPath(); g.moveTo(x - w/2, y); g.lineTo(x + w/2, y); g.quadraticCurveTo(x + w*0.82, y + h*0.55, x + w/2, y + h); g.quadraticCurveTo(x + w*0.1, y + h*0.84, x - w/2, y + h); g.quadraticCurveTo(x - w*0.18, y + h*0.5, x - w/2, y); g.fillStyle = grad(g, x - w/2, x + w/2, ['#fffaf0', '#efe2c6', '#b9a48c']); g.fill(); ell(g, x + 12, y + h*0.45, 30, 30, '#e2b04a'); line(g, [x - w/2 - 12, y, x + w/2 + 12, y], '#5a381e', 10); }
    hull(); g.fillStyle = grad(g, -270, 300, ['#c08a52', '#92602f', '#5a381c']); g.fill(); g.save(); g.clip(); for (let y = -46; y < 52; y += 24) rect(g, -280, y, 600, 4, 'rgba(40,20,5,0.35)'); g.restore(); line(g, [-270, -70, 300, -86], '#e2b04a', 18); for (let x = -160; x <= 180; x += 68) { ell(g, x, -26, 14, 14, '#e2b04a'); ell(g, x, -26, 9, 9, '#34508a'); }
    wing(g, -60, -4, 250, -1, '#fff6dc', '#e8d09a'); wing(g, 40, -6, 250, 1, '#fff6dc', '#e8d09a'); poly(g, [[-20, -440], [60, -418], [-20, -396]], '#a62a38'); }
  function fountain(g){ ell(g, 0, 6, 120, 44, 'rgba(40,26,60,0.3)'); ell(g, 0, 0, 108, 40, '#a8917a'); rect(g, -108, -34, 216, 34, grad(g, -108, 108, P.stone)); ell(g, 0, -34, 108, 40, '#f4e8ca'); ell(g, 0, -34, 88, 31, '#3f93cf'); rect(g, -14, -120, 28, 86, grad(g, -14, 14, P.wall)); ell(g, 0, -120, 46, 15, '#f4e8ca'); ell(g, 0, -122, 34, 10, '#5fb0e0'); ell(g, 0, -150, 12, 14, '#ffe08a'); }
  function shrine(g){ for (let i = 0; i < 3; i++) { ell(g, 0, -i*22, 110 - i*24, 36 - i*8, '#a8917a'); ell(g, 0, -i*22 - 16, 110 - i*24, 36 - i*8, '#f1e5c8'); } for (const x of [-52, 52]) column(g, x, -52, 10, 130); gable(g, 0, 66, -200, 64, 30, P.roof[0]); }

  // ── sprite cache ── box = [left, right, up, down] in world units at scale 1; sh = [half width, height] of the cast shadow
  const DEF = {
    house: { box: e => (e[0] === 2 ? [300, 420, 1180, 40] : e[0] === 1 ? [350, 350, 900, 40] : e[0] === 3 ? [240, 240, 600, 40] : [300, 300, 860, 40]), draw: house, sh: e => [[230, 640], [295, 480], [285, 600], [175, 420]][e[0] || 0] },
    spire: { box: e => [190, 190, (e[0] || 1000)*1.18 + 230, 60], draw: (g, e, seed) => spireT(g, e[0] || 1000, P.roof[seed % 5 === 2 ? 2 : 0]), sh: () => [110, 900] },
    megatower: { box: () => [380, 380, 3340, 90], draw: megatower, sh: () => [320, 1600] },
    cathedral: { box: () => [690, 690, 2880, 70], draw: cathedral, sh: () => [620, 1300], scale: e => e[0] || 1 },
    palace: { box: () => [1230, 1230, 2420, 80], draw: palace, sh: () => [1100, 1100] },
    dome: { box: () => [250, 250, 760, 70], draw: (g, e) => domeB(g, (e[0] || 1) < 1.8), sh: () => [190, 420], scale: e => e[0] || 1 },
    hall: { box: () => [520, 520, 760, 50], draw: hall, sh: () => [460, 500] },
    colonnade: { box: () => [390, 390, 700, 40], draw: colonnade, sh: () => [340, 480] },
    angel: { box: () => [340, 340, 800, 40], draw: statue, sh: () => [120, 560] },
    cypress: { box: () => [90, 90, 490, 30], draw: cypress, sh: () => [56, 420] },
    oak: { box: () => [210, 210, 430, 40], draw: oak, sh: () => [120, 340] },
    gateP: { box: () => [160, 160, 500, 70], draw: gatePillar, sh: () => [56, 420] },
    gateB: { box: () => [160, 420, 990, -150], draw: gateBeam, sh: () => null },
    gatestone: { box: () => [50, 50, 165, 20], draw: gateCrystal, sh: () => [28, 120] },
    stall: { box: () => [180, 180, 290, 30], draw: stall, sh: () => [125, 200] },
    lamp: { box: () => [50, 50, 390, 20], draw: lamp, sh: () => [16, 330] },
    airship: { box: () => [340, 340, 470, 80], draw: airship, sh: () => null },
    fountain: { box: () => [130, 130, 180, 60], draw: fountain, sh: () => null },
    shrine: { box: () => [130, 130, 320, 50], draw: shrine, sh: () => [80, 200] } };
  R.hvnDEF = DEF; A.build = { wall, win, door, column, cyl, cone, dome, ringBand, band, leaves, wing };   // v2.20 more buildings live in render33
  const cache = new Map(); let pixels = 0;
  function sprite(t, ex, s, seed){ const D = DEF[t], q = Math.max(0.02, Math.round(s*(R.zoomFix || 1)*50)/50), sv = t === 'oak' ? seed % 14 : t === 'spire' ? (seed % 5 === 2 ? 1 : 0) : 0, key = t + '|' + (ex || []).join(',') + '|' + q + '|' + sv; let c = cache.get(key); if (c) return c;
    const [l, r, u, d] = D.box(ex), o = Math.max(1, q*3), w = Math.ceil((l + r)*q) + 8, h = Math.ceil((u + d)*q) + 8, ax = l*q + 4, ay = u*q + 4;
    const body = document.createElement('canvas'); body.width = w; body.height = h; const a = body.getContext('2d'); a.translate(ax, ay); a.scale(q, q); D.draw(a, ex, t === 'oak' ? sv : sv === 1 ? 2 : 0);
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; const lg = a.createLinearGradient(0, 0, w, h*0.3); lg.addColorStop(0, 'rgba(255,238,190,0.13)'); lg.addColorStop(0.55, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(44,24,88,0.16)'); a.fillStyle = lg; a.fillRect(0, 0, w, h);
    const sil = document.createElement('canvas'); sil.width = w; sil.height = h; const b = sil.getContext('2d'); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, -.7], [.7, .7], [-.7, .7], [.7, -.7]]) b.drawImage(body, dx*o, dy*o); b.globalCompositeOperation = 'source-in'; b.fillStyle = P.line; b.fillRect(0, 0, w, h); b.globalCompositeOperation = 'source-over'; b.drawImage(body, 0, 0);
    c = { cv: sil, ax, ay, q, n: w*h }; if (pixels + c.n > 30e6) { cache.clear(); pixels = 0; } pixels += c.n; cache.set(key, c); return c; }
  function shadow(ctx, x, y, hw, ht, s){ const len = Math.min(ht*0.42, 430)*s, w = hw*s, drop = len*0.5; poly(ctx, [[x - w, y - 4*s], [x + w, y - 4*s], [x + w + len, y + drop], [x - w*0.55 + len, y + drop]], 'rgba(38,22,70,0.27)'); ell(ctx, x, y, w*1.06, Math.max(8*s, w*0.13), 'rgba(38,22,50,0.24)'); }
  function put(ctx, t, x, y, s, ex, seed){ const c = sprite(t, ex, s, seed), k = s/c.q; ctx.drawImage(c.cv, x - c.ax*k, y - c.ay*k, c.cv.width*k, c.cv.height*k); }
  const glow = (ctx, x, y, r, col, a) => { const m = col.match(/[\d.]+/g); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.max(0, Math.min(1, a*(m[3] === undefined ? 1 : +m[3]))); ctx.drawImage(R.art.glowSprite(m.slice(0, 3).join(), 1), x - r, y - r, r*2, r*2); ctx.restore(); };
  const flag = (ctx, x, y, s, time, seed, col) => { ctx.strokeStyle = '#7a6552'; ctx.lineWidth = 6*s; ctx.beginPath(); ctx.moveTo(x, y + 90*s); ctx.lineTo(x, y); ctx.stroke(); const w = Math.sin(time*3 + seed)*14*s; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 45*s, y - 10*s + w, x + 105*s, y + 14*s - w*0.5); ctx.quadraticCurveTo(x + 45*s, y + 30*s + w, x, y + 40*s); ctx.fill(); };

  const city0 = R.hvnCity;
  R.hvnCity = (ctx, t, sx, sy, s, time, seed, ex) => { const D = DEF[t]; if (!D) return city0(ctx, t, sx, sy, s, time, seed, ex); ex = ex || [];
    const k = D.scale ? D.scale(ex) : 1; s *= k; const sd = D.sh(ex);
    if (t === 'airship') { const bob = Math.sin(time*0.8 + seed)*14*s; ell(ctx, sx + 40*s, sy, 240*s, 46*s, 'rgba(38,22,70,0.25)'); put(ctx, t, sx, sy - 260*s + bob, s, ex, seed); return; }
    if (sd) shadow(ctx, sx, sy, sd[0], sd[1], s);
    put(ctx, t, sx, sy, s, t === 'dome' ? [k >= 1.8 ? 2 : 1] : t === 'cathedral' ? [] : ex, seed);
    // moving parts
    if (t === 'lamp') glow(ctx, sx, sy - 290*s, 110*s, 'rgba(255,226,140,0.85)', 0.75 + 0.1*Math.sin(time*3 + seed));
    else if (t === 'cathedral') { glow(ctx, sx, sy - 735*s, 200*s, 'rgba(150,200,255,0.8)', 0.35 + 0.15*Math.sin(time*1.3)); glow(ctx, sx, sy - 2850*s, 260*s, 'rgba(255,240,190,0.95)', 0.8 + 0.15*Math.sin(time*2)); for (const d of [-340, 340]) flag(ctx, sx + d*s, sy - 1830*s, s, time, seed + d, '#a62a38'); }
    else if (t === 'megatower') glow(ctx, sx, sy - 3270*s, 240*s, 'rgba(140,210,255,0.95)', 0.75 + 0.2*Math.sin(time*2 + seed));
    else if (t === 'palace') { glow(ctx, sx, sy - 545*s, 110*s, 'rgba(255,240,180,0.9)', 0.28 + 0.1*Math.sin(time*1.6)); for (const d of [-1070, 1070]) flag(ctx, sx + d*s, sy - 1440*s, s, time, seed + d, '#a62a38'); flag(ctx, sx, sy - 1720*s, s, time, seed, '#3f66b0'); }
    else if (t === 'gateP') { const [x, y] = gPt(0, 210); glow(ctx, sx + x*s, sy + y*s, 110*s, 'rgba(120,225,255,0.9)', 0.35 + 0.18*Math.sin(time*2 + seed)); }
    else if (t === 'gateB') { const [x, y] = gPt(GL/2, 485, GD/2 + 16); glow(ctx, sx + x*s, sy + y*s, 120*s, 'rgba(120,225,255,0.95)', 0.55 + 0.2*Math.sin(time*2.2));
      for (const q of [-60, GL + 60]) { const [a, b] = gPt(q, 595, 0); glow(ctx, sx + a*s, sy + b*s, 60*s, 'rgba(170,220,255,0.95)', 0.6 + 0.2*Math.sin(time*3 + q)); } }
    else if (t === 'gatestone') glow(ctx, sx, sy - 104*s, 62*s, 'rgba(120,215,255,0.9)', 0.6 + 0.25*Math.sin(time*2.4 + seed));
    else if (t === 'shrine') glow(ctx, sx, sy - 120*s, 110*s, 'rgba(255,235,160,0.9)', 0.3 + 0.12*Math.sin(time*2));
    else if (t === 'house' && (ex[0] === 3 || seed % 3 === 0)) { const st = ex[0] || 0, [cx, cy] = [[-164, -670], [-224, -530], [-164, -610], [104, -440]][st]; for (let i = 0; i < 4; i++) { const p = (time*0.22 + i/4 + seed*0.13) % 1; ctx.fillStyle = `rgba(245,240,235,${0.5*(1 - p)})`; ctx.beginPath(); ctx.arc(sx + (cx + p*70 + Math.sin(p*6 + seed)*16)*s, sy + (cy - p*200)*s, (16 + p*34)*s, 0, TAU); ctx.fill(); } } };
  const deco0 = R.hvnDeco;
  R.hvnDeco = (ctx, t, sx, sy, z, time, seed) => { if (t !== 'fountain') return deco0(ctx, t, sx, sy, z, time, seed); put(ctx, t, sx, sy, z, [], 0); ctx.strokeStyle = 'rgba(200,238,255,0.85)'; ctx.lineWidth = 4*z; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx, sy - 160*z); ctx.quadraticCurveTo(sx + k*46*z, sy - (200 + Math.sin(time*4 + seed)*8)*z, sx + k*68*z, sy - 40*z); ctx.stroke(); } };
})();
