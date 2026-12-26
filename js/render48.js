// v2.36.0 — The Infinite Library, part 2: the rooms (one at a time), their doors and puzzles, the key and the way out (the outside of the Library is in render51.js).
// A room's floor never changes, so it is painted once. Shelves and moving things are drawn live, sorted by depth.
'use strict';
(() => {
  const TAU = Math.PI*2, A = R.art, P = A.P, poly = A.poly, grad = A.grad, B = A.build;
  const H = (x, y, k = 0) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
  const BOOKS = ['#7a4a5c', '#9a7450', '#4e5e88', '#7c5a86', '#5a7476', '#a8855c', '#6a5aa0', '#8a4a4a', '#c2ac88'];
  const ring = (g, x, y, r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
  const disc = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const star = (g, x, y, r, n, col, rot = 0, in_ = 0.42) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n*2; i++) { const a = rot + i*Math.PI/n, q = i % 2 ? r*in_ : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*q, y + Math.sin(a)*q); } g.closePath(); g.fill(); };
  // stripes of boards or tiles over a box, inside the current clip
  function boards(g, b, w, h, c0, c1, line){ const [x0, y0, x1, y1] = b; for (let y = Math.floor(y0/h); y*h < y1; y++) for (let x = Math.floor(x0/w) - 1; x*w < x1; x++) { const ox = (y & 1)*w/2; g.fillStyle = H(x, y, 3) < 0.5 ? c0 : c1; g.fillRect(x*w + ox, y*h, w + 1, h + 1); if (line) { g.fillStyle = line; g.fillRect(x*w + ox, y*h, w, 5); g.fillRect(x*w + ox, y*h, 5, h); } } }
  function marble(g, b, base, vein, tile = 300){ const [x0, y0, x1, y1] = b; g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = vein; g.lineWidth = 4; for (let j = Math.floor(y0/tile); j*tile < y1; j++) for (let i = Math.floor(x0/tile); i*tile < x1; i++) { if (H(i, j, 11) < 0.5) continue; const x = i*tile + H(i, j, 1)*tile, y = j*tile + H(i, j, 2)*tile; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + 20 + H(i, j, 4)*60, x + 90 + H(j, i, 5)*130, y + 40 + H(j, i, 6)*90); g.stroke(); }
    g.lineWidth = 3; g.beginPath(); for (let x = Math.ceil(x0/tile)*tile; x < x1; x += tile) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = Math.ceil(y0/tile)*tile; y < y1; y += tile) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke(); }
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const quad = (ctx, a, b, c, d, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); };
  const SKIN = { scroll: { side: '#4a3428', front: '#2c1d18', top: '#a8865c', edge: '#e0b860', shelf: '#8a6844', books: ['#efe2bc', '#d8c496', '#f4ecd0'], scroll: 1 },
    cab: { side: '#2c3a48', front: '#182430', top: '#6a8a96', edge: '#c9a468', shelf: '#3c5866', books: ['#54727e', '#4a6672', '#5e8088'], cab: 1 }, wood: { side: '#3c3462', front: '#251f42', top: '#8a7cb0', edge: '#c9a468', shelf: '#62588c', books: BOOKS },
    ink: { side: '#241838', front: '#160e26', top: '#3c2a60', edge: '#a878f0', shelf: '#4a3670', books: ['#2c1c50', '#3a2668', '#1c1234', '#5a3a98', '#c8b8f0', '#241640'] } };
  R.hvlWall = (ctx, w2s, camX, z, w, alpha, rise = 1) => {
    const K = SKIN[w.st] || SKIN.wood, SQ = R.SQ, h = w.h*z*rise; if (h <= 1) return;
    const [x0, y0] = w2s(w.x0, w.y0), [x1, y1] = w2s(w.x1, w.y1), lean = ((w.x0 + w.x1)/2 - camX)*0.055*(w.h/200)*z*rise, T = (x, y) => [x + lean, y - h];
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = 'rgba(14,6,28,0.3)'; ctx.fillRect(x0 - 8*z, y1 - 6*z, x1 - x0 + 16*z, 34*z);
    const fine = z > 0.22, rows = Math.max(1, Math.round(w.h/78));
    // the side you can see
    if (Math.abs(lean) > 1) { const sx = lean > 0 ? x0 : x1; quad(ctx, [sx, y0], [sx, y1], T(sx, y1), T(sx, y0), K.side);
      if (fine) for (let r = 0; r < rows; r++) { const k0 = (r + 0.14)/rows, k1 = (r + 0.82)/rows, P_ = (y, k) => [sx + lean*k, y - h*k], n = Math.max(1, Math.round((y1 - y0)/(34*z)));
          for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0)*(i + 0.12)/n, b = y0 + (y1 - y0)*(i + 0.82)/n; if (H(w.v + i, r, 5) < 0.14) continue; quad(ctx, P_(a, k0), P_(b, k0), P_(b, k1), P_(a, k1), K.books[(H(w.v + i, r, 6)*K.books.length) | 0]); }
          quad(ctx, P_(y0, r/rows), P_(y1, r/rows), P_(y1, (r + 0.1)/rows), P_(y0, (r + 0.1)/rows), K.shelf); } }
    // the front
    quad(ctx, [x0, y1], [x1, y1], T(x1, y1), T(x0, y1), K.front);
    { const P_ = (x, k) => [x + lean*k, y1 - h*k]; if (w.h < 100) { quad(ctx, P_(x0, 0.3), P_(x1, 0.3), P_(x1, 0.55), P_(x0, 0.55), K.shelf); }
      else if (K.cab) { for (let r = 0; r < rows; r++) { const n = Math.max(1, Math.round((x1 - x0)/((fine ? 74 : 150)*z))); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0)*(i + 0.07)/n, b = x0 + (x1 - x0)*(i + 0.93)/n, k0 = (r + 0.1)/rows, k1 = (r + 0.9)/rows, mx = (a + b)/2, mk = (k0 + k1)/2;
          quad(ctx, P_(a, k0), P_(b, k0), P_(b, k1), P_(a, k1), K.books[(H(w.v + i, r, 3)*K.books.length) | 0]); if (fine) { quad(ctx, P_(mx - 9*z, mk), P_(mx + 9*z, mk), P_(mx + 9*z, mk + 0.12/rows), P_(mx - 9*z, mk + 0.12/rows), '#f2cf7a'); quad(ctx, P_(mx - 14*z, mk + 0.2/rows), P_(mx + 14*z, mk + 0.2/rows), P_(mx + 14*z, mk + 0.34/rows), P_(mx - 14*z, mk + 0.34/rows), '#efe6cc'); } } } }
      else if (K.scroll) { for (let r = 0; r < rows; r++) { const n = Math.max(1, Math.round((x1 - x0)/((fine ? 34 : 80)*z))); for (let i = 0; i < n; i++) { if (H(w.v + i, r, 1) < 0.14) continue; const [px, py] = P_(x0 + (x1 - x0)*(i + 0.5)/n, (r + 0.42 + H(w.v + i, r, 2)*0.12)/rows), q = (x1 - x0)/n*0.4;
          disc(ctx, px, py, q, K.books[(H(w.v + i, r, 3)*K.books.length) | 0]); if (fine) { disc(ctx, px, py, q*0.55, '#b89868'); disc(ctx, px, py, q*0.22, '#5a3c22'); if (H(w.v + i, r, 4) < 0.2) { ctx.fillStyle = '#b03848'; ctx.fillRect(px - q*0.2, py, q*0.4, q*1.5); } } }
          quad(ctx, P_(x0, r/rows), P_(x1, r/rows), P_(x1, (r + 0.1)/rows), P_(x0, (r + 0.1)/rows), K.shelf); } }
      else for (let r = 0; r < rows; r++) { const n = Math.max(1, Math.round((x1 - x0)/((fine ? 24 : 70)*z)));
          for (let i = 0; i < n; i++) { if (H(w.v + i, r, 1) < 0.1) continue; const a = x0 + (x1 - x0)*(i + 0.08)/n, b = x0 + (x1 - x0)*(i + 0.92)/n, k0 = (r + 0.12)/rows, k1 = (r + 0.62 + H(w.v + i, r, 2)*0.3)/rows; quad(ctx, P_(a, k0), P_(b, k0), P_(b, k1), P_(a, k1), K.books[(H(w.v + i, r, 3)*K.books.length) | 0]); if (fine) quad(ctx, P_(a, k0 + 0.06), P_(b, k0 + 0.06), P_(b, k0 + 0.09), P_(a, k0 + 0.09), 'rgba(255,230,160,0.7)'); }
          quad(ctx, P_(x0, r/rows), P_(x1, r/rows), P_(x1, (r + 0.1)/rows), P_(x0, (r + 0.1)/rows), K.shelf); } }
    if (w.back && w.h > 200 && x1 - x0 > 120*z) { const P_ = (x, k) => [x + lean*k, y1 - h*k], mx = (x0 + x1)/2, pick = H(w.v, 9);
      if (pick < 0.34) { const [wx, wy] = P_(mx, 0.5), ww = 96*z, wh = 190*z;   /* an arched window */
        const arch = (g_, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(wx - ww/2 - g_, wy + wh/2 + g_); ctx.lineTo(wx - ww/2 - g_, wy - wh/2 + ww/2); ctx.arc(wx, wy - wh/2 + ww/2, ww/2 + g_, Math.PI, 0); ctx.lineTo(wx + ww/2 + g_, wy + wh/2 + g_); ctx.closePath(); ctx.fill(); };
        arch(16*z, '#62588c'); arch(7*z, '#c9a468'); arch(0, '#ffd488'); ctx.fillStyle = '#fff0c4'; ctx.fillRect(wx - ww*0.22, wy - wh*0.22, ww*0.44, wh*0.66); ctx.fillStyle = '#6a4424'; ctx.fillRect(wx - 3*z, wy - wh/2, 6*z, wh); ctx.fillRect(wx - ww/2, wy, ww, 6*z);
        ctx.globalCompositeOperation = 'lighter'; glow(ctx, wx, wy, 210*z, '255,190,100', 0.34); ctx.globalCompositeOperation = 'source-over'; }
      else if (pick > 0.7) { const [lx, ly] = P_(mx, 0.66); ctx.fillStyle = '#7a5c34'; ctx.fillRect(lx - 3*z, ly - 80*z, 6*z, 50*z); ctx.fillStyle = '#c9a468'; ctx.fillRect(lx - 30*z, ly - 36*z, 60*z, 10*z); ctx.fillRect(lx - 24*z, ly + 40*z, 48*z, 10*z); ctx.fillStyle = '#ffdc92'; ctx.fillRect(lx - 22*z, ly - 26*z, 44*z, 66*z); ctx.fillStyle = '#7a5c34'; ctx.fillRect(lx - 3*z, ly - 26*z, 6*z, 66*z);
        ctx.globalCompositeOperation = 'lighter'; glow(ctx, lx, ly, 170*z, '255,196,108', 0.55); ctx.globalCompositeOperation = 'source-over'; } }
    // the top
    const a = T(x0, y0), b = T(x1, y0), c = T(x1, y1), d = T(x0, y1); quad(ctx, a, b, c, d, K.top);
    ctx.strokeStyle = K.edge; ctx.lineWidth = Math.max(1, 9*z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.stroke();
    if (w.seam) { const p = 0.55 + 0.35*Math.sin((w.t || 0)*3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${w.seam},${p})`; ctx.lineWidth = Math.max(1.5, 16*z); ctx.stroke(); ctx.lineWidth = Math.max(2, 44*z); ctx.strokeStyle = `rgba(${w.seam},${p*0.28})`; ctx.stroke(); ctx.restore(); }
    if (fine && w.h > 100 && H(w.v, 7) < 0.3) { const mx = (a[0] + c[0])/2, my = (a[1] + c[1])/2; ctx.fillStyle = K.books[(H(w.v, 8)*K.books.length) | 0]; ctx.fillRect(mx - 26*z, my - 16*z, 52*z, 22*z); ctx.fillStyle = '#efe6cc'; ctx.fillRect(mx - 22*z, my - 10*z, 44*z, 7*z); }
    ctx.restore(); };

  // ---------------- what moves and what glows ----------------
  const glow = (ctx, x, y, r, rgb_, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb_},${a})`); g.addColorStop(1, `rgba(${rgb_},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r*2, r*2); };
  const el = (ctx, x, y, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); ctx.fill(); };
  let shade = null;   /* the darkness, drawn small and stretched */
  R.hvlDark = (ctx, W, Hh, box, lights) => { const [bx0, by0, bx1, by1] = box; if (bx1 < 0 || bx0 > W || by1 < 0 || by0 > Hh) return;
    const D = 4, w = Math.ceil(W/D), h = Math.ceil(Hh/D); if (!shade || shade.width !== w || shade.height !== h) shade = make(w, h);
    const g = shade.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    for (const [grow, a] of [[20, 0.35], [8, 0.6], [-6, 0.96]]) { g.save(); g.beginPath(); g.rect((bx0 - grow*D)/D, (by0 - grow*D)/D, (bx1 - bx0 + grow*2*D)/D, (by1 - by0 + grow*2*D)/D); g.clip(); g.clearRect(0, 0, w, h); g.fillStyle = `rgba(5,2,14,${a})`; g.fillRect(0, 0, w, h); g.restore(); }
    g.globalCompositeOperation = 'destination-out';
    for (const [sx, sy, rx] of lights) { if (sx + rx < 0 || sx - rx > W || sy + rx < 0 || sy - rx > Hh) continue; g.save(); g.translate(sx/D, sy/D); g.scale(1, R.SQ); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx/D); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.92)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx/D, 0, TAU); g.fill(); g.restore(); }
    g.globalCompositeOperation = 'source-over'; ctx.drawImage(shade, 0, 0, w*D, h*D); };
  R.hvlProp = (ctx, t, sx, sy, z, time, M) => { const SQ = R.SQ; ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z);
    if (t === 'bigbook') { el(ctx, 0, 0, 330, 330*SQ, 'rgba(30,16,50,0.3)'); el(ctx, 0, -24, 300, 300*SQ, '#8a6a28'); el(ctx, 0, -56, 290, 290*SQ, '#d8ccb0'); el(ctx, 0, -70, 260, 260*SQ, '#f0e6cc');
      for (const k of [-1, 1]) { poly(ctx, [[0, -62], [k*230, -92], [k*238, -268], [0, -238]], '#7a4a1c'); poly(ctx, [[0, -76], [k*214, -104], [k*220, -262], [0, -238]], '#fff8e4'); ctx.strokeStyle = 'rgba(120,90,50,0.6)'; ctx.lineWidth = 7; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(k*26, -214 + i*24); ctx.lineTo(k*186, -238 + i*24); ctx.stroke(); } }
      ctx.fillStyle = '#e2b04a'; ctx.fillRect(-9, -240, 18, 180); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -190, 330, '255,226,150', 0.35);
      const lit = M.lit || 0; for (let k = 0; k < 6; k++) { const a = time*0.35 + k*TAU/6, on = k < lit, x = Math.cos(a)*300, y = -250 + Math.sin(a)*100; glow(ctx, x, y, on ? 90 : 46, on ? '130,220,255' : '190,170,230', on ? 0.9 : 0.35); el(ctx, x, y, on ? 22 : 13, on ? 22 : 13, on ? '#eafaff' : '#7a6aa0'); } }
    else if (t === 'fountain') { el(ctx, 0, 8, 220, 220*SQ, 'rgba(30,16,50,0.3)'); el(ctx, 0, -16, 200, 200*SQ, '#b8aacd'); el(ctx, 0, -40, 196, 196*SQ, '#efe9f6'); el(ctx, 0, -42, 166, 166*SQ, '#3a78c8'); el(ctx, 0, -42, 120, 120*SQ, '#5aa0e8'); ctx.fillStyle = '#d8d0e8'; ctx.fillRect(-26, -200, 52, 160); el(ctx, 0, -200, 76, 76*SQ, '#efe9f6'); el(ctx, 0, -205, 58, 58*SQ, '#5aa0e8');
      ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const t_ = (time*0.8 + i/16) % 1, a = i*2.4; el(ctx, Math.cos(a)*t_*130, -250 - Math.sin(t_*Math.PI)*90 + t_*t_*190 + Math.sin(a)*t_*60, 7, 9, `rgba(190,230,255,${1 - t_})`); } glow(ctx, 0, -220, 120, '150,210,255', 0.4); }
    ctx.restore(); };
  /* a book that is wanted here: only its shape, waiting */
  R.hvlGhostBook = (ctx, sx, sy, z, time) => { const bob = Math.sin(time*2)*10; ctx.save(); ctx.translate(sx, sy - (215 + bob)*z); ctx.scale(z, z); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -8, 130, '255,224,150', 0.28 + 0.14*Math.sin(time*3));
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -time*22; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,238,190,0.95)'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(k*66, -2); ctx.lineTo(k*64, -48); ctx.lineTo(0, -28); ctx.closePath(); ctx.stroke(); } ctx.restore(); };
  R.hvlBeam = (ctx, sx, sy, z, time, col) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g_ = ctx.createLinearGradient(0, sy, 0, sy - 640*z); g_.addColorStop(0, `rgba(${col},${0.34 + 0.1*Math.sin(time*3)})`); g_.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g_; ctx.beginPath(); ctx.moveTo(sx - 56*z, sy); ctx.lineTo(sx - 22*z, sy - 640*z); ctx.lineTo(sx + 22*z, sy - 640*z); ctx.lineTo(sx + 56*z, sy); ctx.fill(); ctx.restore(); };
  // the things a room is furnished with, by its theme. true when it drew one
  const box_ = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const DECOR = {
    stack: (c, t, v) => { let y = 0; for (let i = 0; i < 11 - v; i++) { const w = 92 - (i % 3)*12, h = 17 + (i*7 + v*5) % 9, x = -w/2 + Math.sin(i*2.1 + v)*13; y -= h; box_(c, x, y, w, h, BOOKS[(i*3 + v*2) % BOOKS.length]); box_(c, x + w - 16, y + 3, 16, h - 6, '#cdbf9c'); box_(c, x + 12, y + 2, 7, h - 4, '#e0b860'); box_(c, x, y + h - 3, w, 3, 'rgba(10,4,20,0.45)'); } poly(c, [[-30, y - 4], [2, y - 16], [34, y - 6], [2, y + 2]], '#f6eed4'); },
    candles: (c, t, v) => { box_(c, -7, -150, 14, 150, '#c9a468'); el(c, 0, 0, 36, 13, '#8a6a30'); box_(c, -52, -152, 104, 11, '#c9a468'); for (const k of [-44, 0, 44]) { const h = k ? 40 : 58; box_(c, k - 7, -152 - h, 14, h, '#f4ecd8'); const f = Math.sin(t*9 + k + v)*4; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, k, -166 - h, 62, '255,190,100', 0.5); c.restore(); poly(c, [[k - 7, -154 - h], [k + f*0.6, -182 - h], [k + 7, -154 - h]], '#ffd070'); } },
    scrollrack: (c, t, v) => { box_(c, -86, -190, 172, 190, '#5a3a22'); box_(c, -86, -198, 172, 14, '#c89a5c'); for (let r = 0; r < 4; r++) { box_(c, -76, -176 + r*44, 152, 34, '#22140c'); for (let i = 0; i < 5; i++) { if ((r*3 + i + v) % 7 === 0) continue; const x = -60 + i*30; disc(c, x, -159 + r*44, 14, i % 2 ? '#efe2bc' : '#d8c496'); disc(c, x, -159 + r*44, 5, '#7a5a34'); } } box_(c, 50, -84, 8, 46, '#b03848'); },
    cabinet: (c, t, v) => { box_(c, -96, -176, 192, 176, '#4a2e20'); box_(c, -102, -188, 204, 16, '#b8884c'); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const x = -88 + i*45, y = -166 + r*40, out = (r*4 + i) === (v*5 + 3) % 16; box_(c, x, y + (out ? 8 : 0), 40, 34, out ? '#a87a48' : '#80542e'); box_(c, x + 13, y + 9 + (out ? 8 : 0), 14, 8, '#efe6cc'); box_(c, x + 16, y + 22 + (out ? 8 : 0), 8, 5, '#f2cf7a'); } poly(c, [[-40, -188], [-22, -214], [16, -210], [2, -188]], '#f6eed4'); },
    ladder: (c, t, v) => { c.strokeStyle = '#8a5a30'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-42, 0); c.lineTo(-18, -300); c.moveTo(42, 0); c.lineTo(20, -300); c.stroke(); c.lineWidth = 8; c.beginPath(); for (let i = 1; i < 8; i++) { const y = -i*37, k = i*37/300; c.moveTo(-42 + 24*k, y); c.lineTo(42 - 22*k, y); } c.stroke(); for (const x of [-42, 42]) { disc(c, x, 2, 11, '#2a1c14'); disc(c, x*0.45, -300, 8, '#c9a468'); } },
    papertree: (c, t, v) => { el(c, 0, 0, 74, 26, '#3c345e'); poly(c, [[-22, 0], [-9, -90], [-44, -160], [-28, -164], [2, -112], [10, -190], [24, -188], [16, -92], [44, -138], [54, -130], [22, -60], [26, 0]], '#4a3448'); const leaf = ['#f6f2ff', '#e0d8fa', '#cabef0', '#fff6dc'];
      for (let i = 0; i < 46; i++) { const a = H(i, v, 71)*TAU, q = Math.sqrt(H(i, v, 72)), x = Math.cos(a)*q*112, y = -196 + Math.sin(a)*q*70; c.save(); c.translate(x + Math.sin(t*1.2 + i)*3, y); c.rotate(H(i, v, 73)*3); box_(c, -13, -17, 26, 34, leaf[i % 4]); box_(c, -8, -8, 16, 3, 'rgba(90,70,130,0.45)'); c.restore(); } },
    bench: (c, t, v) => { for (const x of [-70, 70]) box_(c, x - 9, -40, 18, 40, '#3c2a1c'); box_(c, -90, -62, 180, 24, '#a87a48'); box_(c, -90, -62, 180, 7, '#d0a060'); box_(c, -90, -118, 180, 34, '#80542e'); for (const x of [-60, 60]) box_(c, x - 6, -86, 12, 26, '#3c2a1c'); poly(c, [[-34, -64], [-6, -80], [28, -70], [0, -56]], '#f6eed4'); },
    statue: (c, t, v) => { box_(c, -52, -52, 104, 52, '#8a80a8'); box_(c, -60, -62, 120, 14, '#c8c0dc'); for (const k of [-1, 1]) poly(c, [[k*14, -170], [k*84, -232], [k*96, -150], [k*62, -168], [k*66, -120], [k*30, -140]], '#d8d0ea'); poly(c, [[-44, -62], [-20, -178], [20, -178], [44, -62]], '#e8e2f4'); poly(c, [[-44, -62], [-20, -178], [-6, -178], [-16, -62]], '#b8b0d0'); disc(c, 0, -200, 25, '#e8e2f4'); ring(c, 0, -236, 22, 6, '#f2cf7a'); poly(c, [[-38, -128], [0, -114], [38, -128], [36, -154], [0, -140], [-36, -154]], '#f2cf7a'); },
    press: (c, t, v) => { box_(c, -98, -52, 196, 52, '#4a2e20'); box_(c, -104, -66, 208, 16, '#a87a48'); for (const x of [-84, 70]) box_(c, x, -218, 16, 156, '#5a3a26'); box_(c, -90, -236, 180, 26, '#80542e'); const d = Math.pow(Math.max(0, Math.sin(t*1.5 + v)), 3)*44; box_(c, -8, -210, 16, 50 + d, '#8a8ea8'); box_(c, -54, -164 + d, 108, 22, '#5a5e78'); box_(c, -48, -84, 96, 18, '#f6eed4'); for (let i = 0; i < 3; i++) box_(c, -36, -81 + i*5, 72, 2, '#6a5a70'); disc(c, 0, -242, 13, '#c9a468'); },
    inkpot: (c, t, v) => { el(c, 0, 2, 66, 22, 'rgba(8,4,18,0.75)'); poly(c, [[-48, 0], [-58, -62], [-26, -92], [26, -92], [58, -62], [48, 0]], '#1c1440'); poly(c, [[-48, 0], [-58, -62], [-36, -82], [-30, 0]], '#3a2c78'); box_(c, -28, -108, 56, 20, '#c9a468'); el(c, 0, -108, 28, 9, '#08040f'); c.strokeStyle = '#8a7048'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -108); c.lineTo(46, -210); c.stroke(); poly(c, [[22, -150], [40, -238], [78, -262], [66, -208], [40, -170]], '#f4f8ff'); },
    mapstand: (c, t, v) => { for (const x of [-74, 62]) box_(c, x, -90, 12, 90, '#4a2e20'); poly(c, [[-108, -84], [-88, -164], [92, -164], [112, -84]], '#80542e'); poly(c, [[-94, -92], [-78, -155], [82, -155], [98, -92]], '#e8d8ac'); c.strokeStyle = '#8a6a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(-62, -104); c.quadraticCurveTo(-20, -150, 10, -120); c.quadraticCurveTo(40, -96, 74, -138); c.stroke(); for (const [x, y] of [[-62, -104], [10, -120], [74, -138]]) disc(c, x, y, 7, '#b03848'); disc(c, -34, -128, 15, '#5a78a8'); },
    telescope: (c, t, v) => { c.strokeStyle = '#5a3a26'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); for (const x of [-56, 0, 56]) { c.moveTo(0, -130); c.lineTo(x, x ? 0 : 14); } c.stroke(); c.save(); c.translate(0, -148); c.rotate(-0.55 + Math.sin(t*0.3 + v)*0.12); box_(c, -76, -22, 152, 44, '#c89a3c'); box_(c, -76, -22, 152, 13, '#f2cf7a'); for (const x of [-76, -14, 58]) box_(c, x, -27, 16, 54, '#8a6428'); el(c, 80, 0, 9, 22, '#a8e0ff'); box_(c, -100, -10, 26, 20, '#4a3420'); c.restore(); },
    hourglass: (c, t, v) => { el(c, 0, 0, 52, 18, '#80542e'); for (const x of [-40, 34]) box_(c, x, -190, 7, 190, '#c9a468'); poly(c, [[-32, -180], [32, -180], [4, -96], [32, -12], [-32, -12], [-4, -96]], 'rgba(200,230,255,0.45)'); const k = (t*0.08 + v*0.3) % 1; poly(c, [[-26*(1 - k), -96 - 72*(1 - k)], [26*(1 - k), -96 - 72*(1 - k)], [3, -96], [-3, -96]], '#f2cf7a'); poly(c, [[-30, -14], [30, -14], [0, -14 - 66*k]], '#f2cf7a'); box_(c, -2, -96, 4, 80, '#ffe9a0'); el(c, 0, -188, 50, 17, '#80542e'); el(c, 0, -192, 50, 17, '#a87a48'); },
    fallen: (c, t, v) => { c.save(); c.translate(0, -38); c.rotate(v % 2 ? 0.16 : -0.16); box_(c, -122, -42, 244, 84, '#3a2a22'); box_(c, -122, -52, 244, 14, '#a8865c'); for (let i = 0; i < 12; i++) { if ((i + v) % 5 === 0) continue; box_(c, -114 + i*19, -34, 15, 62 - (i*11 + v*7) % 18, BOOKS[(i + v*3) % BOOKS.length]); } c.restore(); for (let i = 0; i < 6; i++) { const x = -130 + H(i, v, 74)*260, y = 4 + H(i, v, 75)*34; c.save(); c.translate(x, y); c.rotate(H(i, v, 76)*3); box_(c, -20, -12, 40, 24, BOOKS[(i*2) % BOOKS.length]); box_(c, -16, -8, 32, 14, '#efe6cc'); c.restore(); } },
    brokenstair: (c, t, v) => { box_(c, -12, -210, 24, 210, '#4a2c1a'); poly(c, [[-12, -210], [-4, -236], [3, -214], [12, -240], [12, -210]], '#4a2c1a'); for (let i = 0; i < 5; i++) { const a = i*0.72, x = Math.cos(a)*68, y = -i*32 - 8; el(c, x, y + 11, 54, 21, '#5a3620'); el(c, x, y, 54, 21, i % 2 ? '#a88050' : '#987244'); } for (const [x, y, q] of [[-92, 6, 0.7], [84, 18, -0.5], [40, 34, 0.2]]) { c.save(); c.translate(x, y); c.rotate(q); el(c, 0, 0, 40, 14, '#8a6840'); c.restore(); } } };
  R.hvlDecor = (ctx, t, sx, sy, z, time, v) => { const fn = DECOR[t]; if (!fn) return false; ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); if (t !== 'inkpot') el(ctx, 0, 6, 80, 24, 'rgba(14,6,28,0.3)'); fn(ctx, time, v || 0); ctx.restore(); return true; };

  R.hvlCrystal = (ctx, sx, sy, z, time, i) => { const bob = Math.sin(time*1.4 + i)*10; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, sx, sy - (110 + bob)*z, 150*z, '170,110,255', 0.7); ctx.globalCompositeOperation = 'source-over';
    el(ctx, sx, sy, 34*z, 12*z, 'rgba(6,2,16,0.5)'); poly(ctx, [[sx, sy - (170 + bob)*z], [sx + 30*z, sy - (110 + bob)*z], [sx, sy - (56 + bob)*z], [sx - 30*z, sy - (110 + bob)*z]], '#b88aff'); poly(ctx, [[sx, sy - (170 + bob)*z], [sx + 30*z, sy - (110 + bob)*z], [sx, sy - (100 + bob)*z]], '#ead8ff'); ctx.restore(); };

  // a book that hangs in the air
  R.hvlBook = (ctx, sx, sy, z, time, c, h, p) => { const bob = Math.sin(time*1.1 + p)*16, flap = Math.sin(time*2.6 + p*2), col = BOOKS[c];
    ctx.save(); ctx.fillStyle = 'rgba(20,6,30,0.22)'; ctx.beginPath(); ctx.ellipse(sx, sy, 30*z, 8*z, 0, 0, TAU); ctx.fill(); ctx.translate(sx + Math.sin(time*0.4 + p)*26*z, sy - (h + bob)*z); ctx.rotate(Math.sin(time*0.7 + p)*0.18); ctx.scale(z, z);
    for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); poly(ctx, [[0, 14], [42, 2 - flap*18], [40, -28 - flap*18], [0, -14]], col); poly(ctx, [[0, 8], [36, -3 - flap*17], [34, -27 - flap*17], [0, -16]], '#f6eed4'); ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(6, -8 + i*6); ctx.lineTo(29, -15 - flap*13 + i*6); ctx.stroke(); } ctx.restore(); }
    ctx.restore(); };

  // the golden key
  R.hvlKey = (ctx, sx, sy, z, time) => { const bob = Math.sin(time*2)*14;
    ctx.save(); ctx.fillStyle = 'rgba(20,6,30,0.3)'; ctx.beginPath(); ctx.ellipse(sx, sy, 46*z, 13*z, 0, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(sx, sy - 90*z, 0, sx, sy - 90*z, 170*z); gl.addColorStop(0, 'rgba(255,230,150,0.75)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - 170*z, sy - 260*z, 340*z, 340*z);
    ctx.fillStyle = `rgba(255,240,180,${0.16 + 0.08*Math.sin(time*3)})`; ctx.beginPath(); ctx.moveTo(sx - 46*z, sy); ctx.lineTo(sx - 16*z, sy - 520*z); ctx.lineTo(sx + 16*z, sy - 520*z); ctx.lineTo(sx + 46*z, sy); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.translate(sx, sy - (96 + bob)*z); ctx.rotate(0.55 + Math.sin(time*1.3)*0.14); ctx.scale(z*Math.max(0.35, Math.abs(Math.cos(time*1.1))), z); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [col, w] of [['#5a3a0a', 26], ['#f2c85a', 16], ['#fff6c8', 5]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, -52, 25, 0, TAU); ctx.moveTo(0, -27); ctx.lineTo(0, 66); ctx.moveTo(0, 44); ctx.lineTo(26, 44); ctx.moveTo(0, 64); ctx.lineTo(32, 64); ctx.stroke(); }
    ctx.fillStyle = '#6fd6ff'; ctx.beginPath(); ctx.arc(0, -52, 9, 0, TAU); ctx.fill(); ctx.restore(); };

  // the way back out: a ring of light with pages going up
  R.hvlPortal = (ctx, sx, sy, z, time, on) => { const SQ = R.SQ;
    ctx.save(); ctx.translate(sx, sy); ctx.globalCompositeOperation = 'lighter'; const a = on ? 1 : 0.45;
    const gl = ctx.createLinearGradient(0, 0, 0, -330*z); gl.addColorStop(0, `rgba(130,220,255,${0.4*a})`); gl.addColorStop(1, 'rgba(130,220,255,0)'); ctx.fillStyle = gl; ctx.fillRect(-95*z, -330*z, 190*z, 330*z);
    for (const [rad, w, al] of [[115, 9, 0.9], [88, 4, 0.7], [140, 3, 0.45]]) { ctx.strokeStyle = `rgba(160,230,255,${al*a})`; ctx.lineWidth = w*z; ctx.beginPath(); ctx.ellipse(0, 0, rad*z, rad*z*SQ, 0, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 10; i++) { const t = (time*0.35 + i/10) % 1, an = i*2.4 + time; ctx.fillStyle = `rgba(230,248,255,${Math.sin(t*Math.PI)*a})`; ctx.save(); ctx.translate(Math.cos(an)*80*z*(1 - t*0.5), -t*300*z + Math.sin(an)*40*z*SQ); ctx.rotate(an); ctx.fillRect(-7*z, -9*z, 14*z, 18*z); ctx.restore(); }
    ctx.restore(); };


  // ═══════════ the rooms ═══════════
  const FQ = 0.55;   /* floor paintings are kept at this size */
  const BASE = { wood: ['#645a8c', '#5c5282'], hall: '#bcb3d8', sanct: '#232a60', keep: '#352a58', gallery: ['#4c3a72', '#453468'], board: ['#726696', '#685c8a'],
    marble: '#aea6cc', dark: ['#2b2440', '#262038'], stone: '#8c869c', clock: '#c6bad6', night: '#161a40', gold: '#c8a050', path: '#171338' };
  const paths = (g, r, col, edge) => { g.lineCap = 'butt'; for (const d of r.doors) { if (d.kind === 'shy' || d.kind === 'vault') continue;
      const tx = d.side === 'n' || d.side === 's' ? d.x : r.cx, ty = d.side === 'n' || d.side === 's' ? r.cy : d.y;
      for (const [w, c] of [[250, edge], [214, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(tx, ty); g.lineTo(r.cx, r.cy); g.stroke(); } } };
  const flags = (g, x0, y0, x1, y1, t, c0, c1, line) => { for (let j = 0; y0 + j*t < y1; j++) for (let i = 0; x0 + i*t < x1; i++) { g.fillStyle = H(i, j, 81) < 0.5 ? c0 : c1; g.fillRect(x0 + i*t, y0 + j*t, Math.min(t, x1 - x0 - i*t), Math.min(t, y1 - y0 - j*t)); g.fillStyle = line; g.fillRect(x0 + i*t, y0 + j*t, Math.min(t, x1 - x0 - i*t), 6); g.fillRect(x0 + i*t, y0 + j*t, 6, Math.min(t, y1 - y0 - j*t)); } };
  const blot = (g, x, y, r, col, k) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i/18*TAU, q = r*(0.62 + H(k, i, 91)*0.6); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*q, y + Math.sin(a)*q*0.8); } g.fill();
    for (let i = 0; i < 6; i++) { const a = H(k, i, 92)*TAU, q = r*(1.15 + H(k, i, 93)*0.8); disc(g, x + Math.cos(a)*q, y + Math.sin(a)*q*0.8, r*(0.05 + H(k, i, 94)*0.1), col); } };

  /* what lies on the floor this time */
  const TINT = { scrolls: 'rgba(214,140,50,0.2)', garden: 'rgba(30,150,120,0.26)', chapel: 'rgba(160,36,60,0.18)', atlas: 'rgba(24,48,150,0.26)', ruin: 'rgba(70,66,74,0.3)', catalog: 'rgba(20,120,140,0.2)', bindery: 'rgba(90,40,120,0.14)' };
  function floorTheme(g, r){
    const { x0, y0, x1, y1, cx, cy, w, h } = r, t = r.theme, at = (i, k) => [x0 + 120 + H(r.v, i, k)*(w - 240), y0 + 220 + H(r.v, i, k + 1)*(h - 340)];
    if (TINT[t]) { g.fillStyle = TINT[t]; g.fillRect(x0, y0, w, h); }
    const page = (x, y, a, col = 'rgba(246,238,212,0.85)') => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.fillRect(-22, -30, 44, 60); g.fillStyle = 'rgba(90,70,110,0.4)'; for (let q = 0; q < 4; q++) g.fillRect(-14, -18 + q*11, 28, 4); g.restore(); };
    const rug = (x, y, rw, rh, c0, c1) => { g.fillStyle = c1; g.fillRect(x - rw/2, y - rh/2, rw, rh); g.fillStyle = c0; g.fillRect(x - rw/2 + 22, y - rh/2 + 22, rw - 44, rh - 44); g.strokeStyle = c1; g.lineWidth = 8; g.strokeRect(x - rw/2 + 48, y - rh/2 + 48, rw - 96, rh - 96); star(g, x, y, Math.min(rw, rh)*0.3, 8, c1, 0, 0.55); star(g, x, y, Math.min(rw, rh)*0.16, 4, c0); };
    if (t === 'stacks') for (let i = 0; i < 46; i++) { const [x, y] = at(i, 201); if (i % 4 === 0) { g.save(); g.translate(x, y); g.rotate(H(r.v, i, 203)*3); g.fillStyle = BOOKS[i % BOOKS.length]; g.fillRect(-34, -24, 68, 48); g.fillStyle = '#efe6cc'; g.fillRect(-28, -18, 56, 36); g.restore(); } else page(x, y, H(r.v, i, 204)*6); }
    else if (t === 'scrolls') { rug(cx, cy, 760, 560, '#8a2c34', '#d8aa50'); for (let i = 0; i < 9; i++) { const [x, y] = at(i, 211); g.save(); g.translate(x, y); g.rotate(H(r.v, i, 213)*3); g.fillStyle = '#efe2bc'; g.fillRect(-90, -24, 180, 48); g.fillStyle = '#b89868'; g.fillRect(-100, -30, 18, 60); g.fillRect(82, -30, 18, 60); g.restore(); } }
    else if (t === 'catalog') { g.strokeStyle = 'rgba(232,192,104,0.55)'; for (const [rr, ww] of [[430, 16], [300, 8], [180, 8]]) { g.lineWidth = ww; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); } for (let i = 0; i < 26; i++) { const [x, y] = at(i, 221); g.save(); g.translate(x, y); g.rotate(H(r.v, i, 223)*6); g.fillStyle = '#efe6cc'; g.fillRect(-30, -19, 60, 38); g.fillStyle = 'rgba(140,50,60,0.7)'; g.fillRect(-30, -19, 60, 8); g.restore(); } }
    else if (t === 'garden') for (let i = 0; i < 9; i++) { const [x, y] = at(i, 231), q = 110 + H(r.v, i, 233)*130; blot(g, x, y, q, 'rgba(38,96,88,0.6)', i + r.v); for (let k = 0; k < 14; k++) { const fx = x + (H(i, k, 234) - 0.5)*q*1.5, fy = y + (H(i, k, 235) - 0.5)*q; star(g, fx, fy, 15, 5, k % 3 ? '#e4dcff' : '#fff0b8'); } }
    else if (t === 'chapel') { rug(cx, cy, 420, h - 420, '#6a1430', '#d8aa50'); for (let i = 0; i < 7; i++) { const [x, y] = at(i, 241), col = ['255,120,140', '120,170,255', '255,214,120', '150,255,210'][i % 4]; g.fillStyle = `rgba(${col},0.2)`; g.beginPath(); g.ellipse(x, y, 130, 190, 0.3, 0, TAU); g.fill(); ring(g, x, y, 80, 6, `rgba(${col},0.35)`); } }
    else if (t === 'bindery') { for (let i = 0; i < 12; i++) { const [x, y] = at(i, 251); blot(g, x, y, 26 + H(r.v, i, 253)*60, 'rgba(22,10,58,0.75)', i + r.v); } for (let i = 0; i < 20; i++) { const [x, y] = at(i, 254); page(x, y, H(r.v, i, 256)*6); } }
    else if (t === 'atlas') { ring(g, cx, cy, 470, 14, '#c89a3c'); ring(g, cx, cy, 430, 5, '#8a9ae0'); star(g, cx, cy, 440, 4, 'rgba(232,192,104,0.75)', -Math.PI/2, 0.16); star(g, cx, cy, 300, 4, 'rgba(160,180,255,0.7)', -Math.PI/4, 0.18); g.setLineDash([34, 26]); g.strokeStyle = 'rgba(220,230,255,0.4)'; g.lineWidth = 7; g.beginPath(); let [px, py] = at(0, 261); g.moveTo(px, py); for (let i = 1; i < 7; i++) { const [x, y] = at(i, 261); g.quadraticCurveTo((px + x)/2 + 120, (py + y)/2 - 100, x, y); px = x; py = y; } g.stroke(); g.setLineDash([]); for (let i = 1; i < 7; i++) { const [x, y] = at(i, 261); disc(g, x, y, 18, '#f2cf7a'); } }
    else if (t === 'ruin') { g.strokeStyle = 'rgba(16,8,28,0.65)'; for (let i = 0; i < 16; i++) { let [x, y] = at(i, 271); g.lineWidth = 4 + H(r.v, i, 273)*7; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (H(i, k, 274) - 0.5)*190; y += (H(i, k, 275) - 0.5)*160; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 16; i++) { const [x, y] = at(i, 276); page(x, y, H(r.v, i, 278)*6, 'rgba(200,190,168,0.6)'); } }
  }
  function paintRoom(g, r, flip){
    const { x0, y0, x1, y1, cx, cy, w, h } = r, st = r.floor, c = BASE[st] || BASE.wood, box = [x0, y0, x1, y1];
    if (flip) {   /* turned over: you stand on the ceiling */
      boards(g, box, 520, 130, '#3a2a4a', '#342644', 'rgba(8,4,20,0.55)'); g.fillStyle = '#1e1430'; for (let y = y0 + 260; y < y1; y += 420) g.fillRect(x0, y, w, 74); for (let x = x0 + 300; x < x1; x += 560) g.fillRect(x, y0, 64, h);
      for (let i = 0; i < 4; i++) { const x = x0 + (i % 2 ? 0.72 : 0.27)*w, y = y0 + (i < 2 ? 0.3 : 0.72)*h; ring(g, x, y, 150, 22, '#c89a3c'); ring(g, x, y, 90, 12, '#c89a3c'); for (let k = 0; k < 8; k++) { const a = k/8*TAU; disc(g, x + Math.cos(a)*150, y + Math.sin(a)*150, 26, '#ffe9a0'); } disc(g, x, y, 50, '#efe2c2'); }
      return; }
    if (st === 'path') {
      const gr = g.createLinearGradient(0, y1, 0, y0 + 1500); gr.addColorStop(0, '#241c3a'); gr.addColorStop(0.45, '#4c4668'); gr.addColorStop(0.75, '#b8b4c8'); gr.addColorStop(1, '#fbfaf6');
      g.fillStyle = gr; for (const [a, b, d, e] of r.floors) g.fillRect(a, b, d - a, e - b);
      for (let i = 0; i < 160; i++) { const t = H(i, 3, 95), y = y0 + 1900 + t*(h - 2000), side = H(i, 4, 96) < 0.5 ? -1 : 1; blot(g, cx + side*(180 + H(i, 5, 97)*150), y, 20 + H(i, 6, 98)*70, `rgba(8,4,18,${0.35 + 0.5*(1 - t)})`, i); }
      for (let i = 0; i < 46; i++) { const a = H(i, 7, 99)*TAU, d = 500 + H(i, 8, 99)*520; blot(g, cx + Math.cos(a)*d, y0 + 1000 + Math.sin(a)*d*0.9, 34 + H(i, 9, 99)*120, '#0a0614', i + 200); }
      ring(g, cx, y0 + 1000, 470, 14, 'rgba(10,6,20,0.8)'); ring(g, cx, y0 + 1000, 420, 6, 'rgba(10,6,20,0.6)');
      return; }
    if (st === 'wood' || st === 'gallery' || st === 'board' || st === 'dark') { flags(g, x0, y0, x1, y1, st === 'dark' ? 240 : 220, c[0], c[1], 'rgba(24,14,52,0.4)'); if (st !== 'dark') { g.fillStyle = 'rgba(230,220,255,0.14)'; for (let y = y0 + 6; y < y1; y += 220) g.fillRect(x0, y, w, 5); } }
    else if (st === 'stone') flags(g, x0, y0, x1, y1, 260, '#8c869c', '#847e94', 'rgba(30,24,50,0.45)');
    else if (st === 'night') { flags(g, x0, y0, x1, y1, 300, '#171c46', '#141840', 'rgba(140,160,255,0.16)'); for (let k = 0; k < 7; k++) { let px = x0 + H(k, 1, 82)*w, py = y0 + H(k, 2, 82)*h; g.strokeStyle = 'rgba(190,210,255,0.35)'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { const nx = px + (H(k, i, 83) - 0.5)*380, ny = py + (H(k, i, 84) - 0.5)*300; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); star(g, px, py, 24, 4, '#e8f0ff'); px = nx; py = ny; } } }
    else if (st === 'gold') flags(g, x0, y0, x1, y1, 200, '#c8a050', '#bc9444', 'rgba(90,60,10,0.4)');
    else if (st === 'sanct') { g.fillStyle = c; g.fillRect(x0, y0, w, h); }
    else marble(g, box, st === 'clock' ? '#d8ccb0' : typeof c === 'string' ? c : c[0], 'rgba(120,104,160,0.42)', 250);
    if (st === 'hall') { paths(g, r, '#34327a', '#c9a468'); disc(g, cx, cy, 640, '#d6cfec'); ring(g, cx, cy, 630, 40, '#c89a3c'); ring(g, cx, cy, 560, 60, '#2c3c7c'); ring(g, cx, cy, 500, 16, '#c89a3c'); star(g, cx, cy, 480, 16, 'rgba(200,154,60,0.55)', 0, 0.62); disc(g, cx, cy, 340, '#d6cfec'); }
    else if (st === 'sanct') { for (const [rr, ww, col] of [[1150, 46, '#c89a3c'], [1000, 14, '#8a9ae0'], [720, 26, '#c89a3c'], [430, 16, '#8a9ae0']]) ring(g, cx, cy + 170, rr, ww, col); g.strokeStyle = 'rgba(232,192,104,0.5)'; g.lineWidth = 10; g.beginPath(); for (let k = 0; k <= 16; k++) { const a = k*7*TAU/16; g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a)*1000, cy + 170 + Math.sin(a)*1000); } g.stroke(); star(g, cx, cy + 170, 420, 8, 'rgba(232,192,104,0.4)'); paths(g, r, '#3a1c5c', '#d8aa50'); }
    else if (st === 'keep') { paths(g, r, '#5a1c34', '#c89a3c'); disc(g, cx, cy - 130, 470, '#2a2040'); for (const [rr, ww] of [[460, 20], [380, 8], [250, 8]]) ring(g, cx, cy - 130, rr, ww, '#b890ff'); for (let k = 0; k < 12; k++) { const a = k/12*TAU; star(g, cx + Math.cos(a)*420, cy - 130 + Math.sin(a)*420, 30, 4, '#e8d8ff'); } }
    else if (st === 'wood') paths(g, r, '#34327a', '#c9a468');
    else if (st === 'gallery') { paths(g, r, '#1e3a6a', '#e0b860'); if (r.gallery !== undefined) { g.fillStyle = 'rgba(255,240,210,0.22)'; g.fillRect(x0, y0, w, r.gallery - y0); flags(g, x0, y0, x1, r.gallery, 180, '#8c80b0', '#8276a6', 'rgba(24,14,52,0.35)'); g.fillStyle = 'rgba(12,4,20,0.45)'; g.fillRect(x0, r.gallery + 26, w, 100); } }
    else if (st === 'board') paths(g, r, '#3a2a6a', '#c89a3c');
    else if (st === 'marble') paths(g, r, '#1e5a48', '#d8c080');
    else if (st === 'stone') paths(g, r, '#3c2446', '#b89050');
    else if (st === 'night') paths(g, r, '#232a68', '#8a9ae0');
    else if (st === 'dark') { for (let k = 0; k < 34; k++) blot(g, x0 + H(r.v, k, 85)*w, y0 + H(r.v, k, 86)*h, 26 + H(r.v, k, 87)*64, 'rgba(6,2,14,0.6)', k); }
    else if (st === 'clock') { disc(g, cx, cy, 620, '#f4ead2'); ring(g, cx, cy, 600, 46, '#b8862c'); ring(g, cx, cy, 520, 10, '#6a4a18'); g.strokeStyle = '#4a3010'; for (let k = 0; k < 60; k++) { const a = k/60*TAU, q = k % 5 ? 540 : 490; g.lineWidth = k % 5 ? 8 : 22; g.beginPath(); g.moveTo(cx + Math.cos(a)*q, cy + Math.sin(a)*q); g.lineTo(cx + Math.cos(a)*570, cy + Math.sin(a)*570); g.stroke(); } paths(g, r, '#4a2a5a', '#b8862c'); disc(g, cx, cy, 90, '#b8862c'); }
    else if (st === 'gold') { ring(g, cx, cy - 110, 300, 24, '#fff0b0'); star(g, cx, cy - 110, 270, 12, 'rgba(255,240,180,0.55)'); }
    if (r.theme) floorTheme(g, r);
    for (const p of r.pools) { g.fillStyle = 'rgba(20,10,40,0.35)'; g.beginPath(); g.ellipse(p.x, p.y, p.rx + 34, p.ry + 30, 0, 0, TAU); g.fill(); g.fillStyle = '#0c0820'; g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(110,90,220,0.35)'; g.beginPath(); g.ellipse(p.x - p.rx*0.22, p.y - p.ry*0.25, p.rx*0.5, p.ry*0.34, 0, 0, TAU); g.fill(); }
    const edge = g.createLinearGradient(0, y0, 0, y0 + 220); edge.addColorStop(0, 'rgba(10,4,24,0.5)'); edge.addColorStop(1, 'rgba(10,4,24,0)'); g.fillStyle = edge; g.fillRect(x0, y0, w, 220);   /* the shadow of the back wall */
  }
  function floorOf(M, r, flip){
    const store = M._floor || (M._floor = new Map()), key = r.id + ':' + flip;
    let c = store.get(key); if (c) return c;
    if (store.size > 3) store.delete(store.keys().next().value);
    c = make(Math.ceil(r.w*FQ), Math.ceil(r.h*FQ*R.SQ)); const g = c.getContext('2d'); g.setTransform(FQ, 0, 0, FQ*R.SQ, -r.x0*FQ, -r.y0*FQ*R.SQ); paintRoom(g, r, flip); store.set(key, c); return c; }
  R.hvlWarm = (M) => { floorOf(M, M.rooms[M.cur], M.flip); };
  R.hvlFloor = (ctx, w2s, z, M, r, time) => {
    const SQ = R.SQ, [sx, sy] = w2s(r.x0, r.y0), cv = floorOf(M, r, M.flip);
    if (r.type !== 'path') { ctx.fillStyle = '#1a1028'; for (const [a, b, c, d] of r.floors) { const [px, py] = w2s(a, d); ctx.fillRect(px - 90*z, py - 2, (c - a + 180)*z, 170*z*SQ); } }
    ctx.drawImage(cv, sx, sy, r.w*z, r.h*z*SQ);
    ctx.save();
    if (r.floor === 'clock') { const [px, py] = w2s(r.cx, r.cy); ctx.lineCap = 'round'; for (const [len, wd, sp] of [[440, 34, 0.5], [320, 52, 0.04]]) { const a = M.t*sp - 1.57; ctx.strokeStyle = '#3a2408'; ctx.lineWidth = wd*z; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a)*len*z, py + Math.sin(a)*len*z*SQ); ctx.stroke(); } }
    for (const p of r.pools) { const [px, py] = w2s(p.x, p.y); ctx.strokeStyle = 'rgba(170,150,255,0.35)'; ctx.lineWidth = Math.max(1, 6*z); for (let i = 0; i < 2; i++) { const t = (time*0.22 + i/2 + p.p) % 1; ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.ellipse(px, py, p.rx*t*z, p.ry*t*z*SQ, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; }
    ctx.restore(); };

  // ---------------- the walls round a room, with a gap at every door you can see ----------------
  R.hvlShell = (M, r) => {
    const key = r.doors.map(d => d.shut ? 'x' : d.side + Math.round(d.x)).join();
    if (r._shellKey === key) return r._shell;
    const out = [], { x0, y0, x1, y1 } = r;
    const run = (a, b, gaps, fn) => { let at = a; for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0]).concat([[b, b]])) { const end = Math.min(g0, b); if (end - at > 20) { const n = Math.ceil((end - at)/440); for (let i = 0; i < n; i++) out.push(fn(at + (end - at)*i/n, at + (end - at)*(i + 1)/n, out.length)); } at = Math.max(at, g1); } };
    const gaps = side => r.doors.filter(d => d.side === side && !d.shut).map(d => { const c = side === 'n' || side === 's' ? d.x : d.y; return [c - 150, c + 150]; });
    const st = r.floor === 'dark' || r.floor === 'night' || r.floor === 'keep' ? 'ink' : r.shellSt || 'wood';
    if (r.type !== 'path') {
      run(x0 - 90, x1 + 90, gaps('n'), (a, b, i) => ({ x0: a, y0: y0 - 90, x1: b, y1: y0, h: r.type === 'vault' || r.type === 'alcove' ? 240 : 300, st, v: r.v + i*13, back: 1, s: y0 - 1e6 }));
      run(x0 - 90, x1 + 90, gaps('s'), (a, b, i) => ({ x0: a, y0: y1, x1: b, y1: y1 + 70, h: 56, st, v: r.v + i*17, s: y1 + 70 }));
      for (const [side, a, b] of [['w', x0 - 90, x0], ['e', x1, x1 + 90]]) run(y0, y1, gaps(side), (p, q, i) => ({ x0: a, y0: p, x1: b, y1: q, h: 150, st, v: r.v + i*29, back: 1, s: q - 1e6 }));
    }
    r._shellKey = key; return (r._shell = out); };

  // ---------------- doors ----------------
  const post = (ctx, x, y, w, h, c0, c1) => { ctx.fillStyle = c0; ctx.fillRect(x - w/2, y - h, w, h); ctx.fillStyle = c1; ctx.fillRect(x - w/2, y - h, w*0.34, h); };
  R.hvlDoor = (ctx, w2s, z, M, r, d, time) => {
    const SQ = R.SQ, [sx, sy] = w2s(d.x, d.y), kind = d.kind;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z);
    const lit = kind === 'loop' ? '190,140,255' : kind === 'seal' ? '255,255,255' : kind === 'shy' || kind === 'vault' ? '170,255,220' : kind === 'back' ? '130,220,255' : '255,226,160';
    if (d.side === 'n') {
      if (kind === 'vault') { glow(ctx, 0, -130, 250, lit, 0.55); ctx.fillStyle = '#0a1418'; ctx.fillRect(-105, -250, 210, 250); const g = ctx.createLinearGradient(0, -250, 0, 0); g.addColorStop(0, 'rgba(170,255,220,0.15)'); g.addColorStop(1, 'rgba(170,255,220,0.7)'); ctx.fillStyle = g; ctx.fillRect(-105, -250, 210, 250);
        ctx.strokeStyle = '#d8aa50'; ctx.lineWidth = 18; ctx.strokeRect(-112, -258, 224, 258); }
      else if (d.shut) {   /* the door that will not be watched: only an outline and an eye on the shelves */
        const open = M.shy.facing === undefined || M.shy.facing > -0.4, wake = Math.min(1, M.shy.t/1.3);
        ctx.globalAlpha = 0.5 + wake*0.5; ctx.strokeStyle = 'rgba(170,255,220,0.8)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-110, -6); ctx.lineTo(-110, -200); ctx.quadraticCurveTo(0, -300, 110, -200); ctx.lineTo(110, -6); ctx.stroke(); ctx.globalAlpha = 1;
        if (open) { poly(ctx, [[-56, -170], [-20, -202], [20, -202], [56, -170], [20, -140], [-20, -140]], '#e8fff4', '#123024', 7); el(ctx, 0, -171, 22, 26, '#1c6048'); el(ctx, 0, -171, 9, 14, '#04100c'); }
        else { ctx.strokeStyle = '#e8fff4'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-56, -170); ctx.quadraticCurveTo(0, -132, 56, -170); ctx.stroke(); for (const k of [-34, 0, 34]) { ctx.beginPath(); ctx.moveTo(k, -152 + Math.abs(k)*-0.18); ctx.lineTo(k*1.3, -126); ctx.stroke(); } } }
      else {
        const big = kind === 'seal', W2 = big ? 165 : 150, T = big ? 420 : 320;
        if (big && !M.doorOpen) {
          ctx.fillStyle = '#1c1024'; ctx.fillRect(-W2, -T, W2*2, T); for (const k of [-1, 1]) { ctx.fillStyle = '#5a2c3c'; ctx.fillRect(k < 0 ? -W2 + 14 : 6, -T + 18, W2 - 20, T - 22); ctx.strokeStyle = '#d8aa50'; ctx.lineWidth = 9; ctx.strokeRect(k < 0 ? -W2 + 36 : 30, -T + 46, W2 - 66, T*0.34); ctx.strokeRect(k < 0 ? -W2 + 36 : 30, -T*0.45, W2 - 66, T*0.34); }
          ctx.strokeStyle = '#9a9ab0'; ctx.lineWidth = 16; ctx.setLineDash([26, 14]); ctx.beginPath(); ctx.moveTo(-W2, -T*0.72); ctx.lineTo(W2, -T*0.22); ctx.moveTo(W2, -T*0.72); ctx.lineTo(-W2, -T*0.22); ctx.stroke(); ctx.setLineDash([]);
          el(ctx, 0, -T*0.47, 46, 52, '#e2b04a'); el(ctx, 0, -T*0.5, 13, 13, '#1c1024'); poly(ctx, [[-8, -T*0.49], [8, -T*0.49], [15, -T*0.4], [-15, -T*0.4]], '#1c1024'); }
        else { ctx.fillStyle = '#0c0616'; ctx.fillRect(-W2, -T, W2*2, T); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, -T, 0, 0); g.addColorStop(0, `rgba(${lit},0.05)`); g.addColorStop(1, `rgba(${lit},0.5)`); ctx.fillStyle = g; ctx.fillRect(-W2 + 10, -T + 10, W2*2 - 20, T - 10); ctx.globalCompositeOperation = 'source-over';
          if (kind === 'loop') for (let i = 0; i < 3; i++) { const t = (time*0.3 + i/3) % 1; ctx.strokeStyle = `rgba(210,170,255,${Math.sin(t*Math.PI)*0.7})`; ctx.lineWidth = 6; ctx.strokeRect(-W2*(1 - t*0.8), -T*(1 - t*0.55), W2*2*(1 - t*0.8), T*(1 - t)); } }
        for (const k of [-1, 1]) { post(ctx, k*(W2 + 20), 4, 58, T + 14, '#62588c', '#8a7cb0'); el(ctx, k*(W2 + 20), 4, 40, 14, '#3c345e'); ctx.fillStyle = '#c9a468'; ctx.fillRect(k*(W2 + 20) - 29, -T + 18, 58, 10); ctx.fillRect(k*(W2 + 20) - 29, -34, 58, 10); }
        ctx.strokeStyle = big ? '#e2b04a' : '#8a7cb0'; ctx.lineWidth = big ? 52 : 40; ctx.beginPath(); ctx.moveTo(-W2 - 20, -T); ctx.quadraticCurveTo(0, -T - (big ? 190 : 120), W2 + 20, -T); ctx.stroke(); el(ctx, 0, -T - (big ? 92 : 58), 24, 28, `rgb(${lit})`); }
    } else {
      const flat = d.side === 's';
      ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.scale(flat ? 1 : 0.5, flat ? 0.42 : 1.1*SQ); glow(ctx, 0, 0, 230, lit, 0.7); ctx.restore(); ctx.globalCompositeOperation = 'source-over';
      for (const k of [-1, 1]) { const px = flat ? k*170 : 0, py = flat ? 0 : k*170*SQ; el(ctx, px, py + 4, 38, 16, 'rgba(12,6,20,0.4)'); post(ctx, px, py, 46, 130, '#62588c', '#8a7cb0'); ctx.fillStyle = '#c9a468'; ctx.fillRect(px - 23, py - 122, 46, 9); el(ctx, px, py - 140, 20, 24, `rgb(${lit})`); }
    }
    ctx.restore(); };

  // ---------------- the things that react ----------------
  R.hvlPainting = (ctx, sx, sy, z, time, scene, odd, near) => {
    ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z);
    el(ctx, 0, 6, 130, 20, 'rgba(12,6,20,0.35)');
    if (near) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -175, 240, '255,226,150', 0.5); ctx.restore(); }
    ctx.fillStyle = '#c89a3c'; ctx.fillRect(-138, -280, 276, 210); ctx.fillStyle = '#6a4a14'; ctx.fillRect(-124, -266, 248, 182);
    const dusk = scene >= 4, kind = scene % 4, sky = ctx.createLinearGradient(0, -260, 0, -90); sky.addColorStop(0, dusk ? '#3a1c48' : '#101a48'); sky.addColorStop(1, dusk ? '#b86050' : '#3c5a9a'); ctx.fillStyle = sky; ctx.fillRect(-116, -258, 232, 166);
    for (let i = 0; i < 9; i++) el(ctx, -100 + H(kind, i, 61)*200, -250 + H(kind, i, 62)*70, 2.5, 2.5, '#dfe8ff');
    if (!odd) { el(ctx, 66, -224, 23, 23, '#fff4c8'); el(ctx, 77, -231, 21, 21, dusk ? '#5c2c4e' : '#1a2858'); }
    const dk = dusk ? '#2a1020' : '#0c1430';
    if (kind === 0) { poly(ctx, [[-116, -92], [-50, -190], [-4, -130], [44, -176], [116, -92]], dk); poly(ctx, [[-66, -166], [-50, -190], [-32, -163]], '#e8eeff'); }
    else if (kind === 1) { ctx.fillStyle = dusk ? '#4a2038' : '#16306a'; ctx.fillRect(-116, -146, 232, 54); ctx.strokeStyle = '#8ab0e8'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-90 + i*30, -132 + i*14); ctx.quadraticCurveTo(-60 + i*30, -142 + i*14, -30 + i*30, -132 + i*14); ctx.stroke(); } poly(ctx, [[20, -144], [44, -190], [44, -144]], '#e8e0d0'); poly(ctx, [[0, -142], [66, -142], [52, -130], [14, -130]], dk); }
    else if (kind === 2) { ctx.fillStyle = dk; ctx.fillRect(-116, -114, 232, 22); ctx.fillRect(-30, -170, 16, 60); el(ctx, -22, -186, 52, 38, dk); el(ctx, -54, -166, 30, 24, dk); el(ctx, 14, -168, 32, 24, dk); }
    else { ctx.fillStyle = dk; ctx.fillRect(-116, -110, 232, 18); ctx.fillRect(-44, -206, 46, 100); poly(ctx, [[-52, -204], [-21, -244], [10, -204]], dk); el(ctx, -21, -176, 7, 10, '#ffd870'); el(ctx, -21, -140, 7, 10, '#ffd870'); }
    ctx.restore(); };
  R.hvlRune = (ctx, sx, sy, z, time, flip) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z*R.SQ); const col = flip ? '255,150,200' : '150,200,255';
    ctx.globalCompositeOperation = 'lighter'; { ctx.save(); ctx.scale(1, 1/R.SQ); const g_ = ctx.createLinearGradient(0, 0, 0, -520); g_.addColorStop(0, `rgba(${col},0.42)`); g_.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g_; ctx.fillRect(-58, -520, 116, 520); ctx.restore(); }
    for (let i = 0; i < 2; i++) { const a0 = -time*1.6 + i*Math.PI; ctx.strokeStyle = `rgba(${col},0.95)`; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(0, 0, 138, a0, a0 + 2.2); ctx.stroke(); const hx = Math.cos(a0 + 2.2)*138, hy = Math.sin(a0 + 2.2)*138, ha = a0 + 2.2 + Math.PI/2; poly(ctx, [[hx + Math.cos(ha)*44, hy + Math.sin(ha)*44], [hx + Math.cos(ha + 2.3)*34, hy + Math.sin(ha + 2.3)*34], [hx + Math.cos(ha - 2.3)*34, hy + Math.sin(ha - 2.3)*34]], `rgba(${col},0.95)`); }
    glow(ctx, 0, 0, 190, col, 0.55); ctx.strokeStyle = `rgba(${col},0.95)`; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 76, time, time + 4.4); ctx.stroke();
    for (const k of [-1, 1]) poly(ctx, [[k*26 - 22, k*-12], [k*26, k*-58], [k*26 + 22, k*-12], [k*26 + 8, k*-12], [k*26 + 8, k*44], [k*26 - 8, k*44], [k*26 - 8, k*-12]], `rgba(${col},0.95)`);
    ctx.restore(); };
  // the gap in the floor, and the bridge of pages that the lost book writes over it
  R.hvlChasm = (ctx, w2s, z, M, r, time) => { const c = r.chasm; if (!c) return; const SQ = R.SQ, [ax, ay] = w2s(c.x0, c.y0), [bx, by] = w2s(c.x1, c.y1), wd = bx - ax, ht = by - ay;
    ctx.save(); ctx.fillStyle = '#07040f'; ctx.fillRect(ax, ay, wd, ht);
    const g = c.vert ? ctx.createLinearGradient(ax, 0, bx, 0) : ctx.createLinearGradient(0, ay, 0, by); g.addColorStop(0, 'rgba(90,60,150,0.55)'); g.addColorStop(0.3, 'rgba(20,10,40,0)'); g.addColorStop(0.7, 'rgba(20,10,40,0)'); g.addColorStop(1, 'rgba(90,60,150,0.55)'); ctx.fillStyle = g; ctx.fillRect(ax, ay, wd, ht);
    for (let i = 0; i < 14; i++) { const t = (time*0.05 + H(i, r.v, 63)) % 1, x = ax + (c.vert ? H(i, 2, 64) : t)*wd, y = ay + (c.vert ? t : H(i, 3, 65))*ht; ctx.fillStyle = `rgba(200,190,255,${0.3*Math.sin(t*Math.PI)})`; ctx.fillRect(x, y, 16*z, 12*z); }
    ctx.strokeStyle = '#d8aa50'; ctx.lineWidth = Math.max(1, 14*z); ctx.strokeRect(ax, ay, wd, ht);
    const n = 9, len = c.vert ? c.x1 - c.x0 : c.y1 - c.y0, sign = c.side === 'n' || c.side === 'w' ? -1 : 1;
    for (let i = 0; i < n; i++) { const k = M.bridged ? Math.max(0, Math.min(1, M.bridgeT*5 - i)) : 0, t = sign > 0 ? (i + 0.5)/n : 1 - (i + 0.5)/n, wx = c.vert ? c.x0 + len*t : c.at, wy = c.vert ? c.at : c.y0 + len*t;
      const [px, py] = w2s(wx, wy), pw = (c.vert ? len/n + 6 : 220)*z, ph = (c.vert ? 220 : len/n + 6)*z*SQ;
      if (k > 0) { const dy = (1 - k)*-160*z; ctx.globalAlpha = k; ctx.fillStyle = '#8a7048'; ctx.fillRect(px - pw/2, py - ph/2 + dy + 14*z, pw, ph); ctx.fillStyle = i % 2 ? '#fff4d8' : '#f4e6c0'; ctx.fillRect(px - pw/2, py - ph/2 + dy, pw, ph); ctx.fillStyle = 'rgba(110,80,40,0.45)'; for (let q = 0; q < 3; q++) ctx.fillRect(px - pw*0.36, py - ph*0.28 + q*ph*0.26 + dy, pw*0.72, Math.max(1, 5*z)); ctx.globalAlpha = 1; }
      else if (!M.bridged) { const a = 0.22 + 0.16*Math.sin(time*2 - i*0.7); ctx.fillStyle = `rgba(255,236,180,${a*0.6})`; ctx.fillRect(px - pw*0.4, py - ph*0.4, pw*0.8, ph*0.8); ctx.strokeStyle = `rgba(255,240,196,${a + 0.3})`; ctx.lineWidth = Math.max(1, 5*z); ctx.setLineDash([14*z, 10*z]); ctx.strokeRect(px - pw*0.4, py - ph*0.4, pw*0.8, ph*0.8); ctx.setLineDash([]); } }
    ctx.restore(); };
  R.hvlStair = (ctx, sx, sy, z, time, up) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); el(ctx, 0, 8, 130, 46, 'rgba(12,6,20,0.4)');
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(-12, -330, 24, 330);
    for (let i = 0; i < 9; i++) { const t = up ? i : 8 - i, a = t*0.72, x = Math.cos(a)*78, y = -i*30 - 8; el(ctx, x, y + 12, 62, 24, '#5a3620'); el(ctx, x, y, 62, 24, i % 2 ? '#c89a5c' : '#b8884c'); }
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -290, 130, '255,226,160', 0.55); for (let i = 0; i < 3; i++) { const t = (time*0.6 + i/3) % 1, y = up ? -290 - t*90 : -380 + t*90; poly(ctx, [[-24, y + (up ? 14 : -14)], [0, y + (up ? -14 : 14)], [24, y + (up ? 14 : -14)]], `rgba(255,240,200,${Math.sin(t*Math.PI)})`); }
    ctx.restore(); };
  R.hvlGlowSpot = (ctx, sx, sy, z, time, col) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy); ctx.scale(1, R.SQ); glow(ctx, 0, 0, 170*z*(1 + 0.08*Math.sin(time*3)), col, 0.6); ctx.restore(); };
  // the long way: pages lifting off, and hands of ink reaching in from both sides
  R.hvlPathLife = (ctx, w2s, z, r, time, me) => { const SQ = R.SQ;
    ctx.save();
    for (let i = 0; i < 16; i++) { const y = r.y1 - 700 - i*520, side = i % 2 ? -1 : 1, near = Math.max(0, 1 - Math.abs(me.y - y)/900), reach_ = 80 + near*200 + Math.sin(time*1.4 + i)*26; if (y < r.y0 + 2000) break;
      const [sx, sy] = w2s(r.cx + side*430, y); ctx.save(); ctx.translate(sx, sy - 40*z); ctx.scale(-side*z, z); ctx.lineCap = 'round'; ctx.strokeStyle = '#08040f';
      ctx.lineWidth = 74; ctx.beginPath(); ctx.moveTo(-190, 60); ctx.quadraticCurveTo(-60, -40, reach_ - 40, 0); ctx.stroke();
      for (let f = 0; f < 5; f++) { const a = -0.9 + f*0.45, l = 90 + Math.sin(time*2.2 + f + i)*14; ctx.lineWidth = 24 - Math.abs(f - 2)*2; ctx.beginPath(); ctx.moveTo(reach_ - 40, 0); ctx.quadraticCurveTo(reach_ + Math.cos(a)*l*0.6, Math.sin(a)*l*0.6 - 20, reach_ + Math.cos(a + 0.3)*l, Math.sin(a + 0.3)*l); ctx.stroke(); }
      ctx.restore(); }
    for (let i = 0; i < 110; i++) { const t = (time*(0.03 + H(i, 1, 66)*0.04) + H(i, 2, 67)) % 1, y = r.y0 + 300 + H(i, 3, 68)*(r.h - 500), x = r.cx + (H(i, 4, 69) - 0.5)*700, [sx, sy] = w2s(x, y - t*500); if (sx < -40 || sy < -40 || sx > ctx.canvas.width || sy > ctx.canvas.height) continue;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(time + i); ctx.fillStyle = `rgba(255,255,250,${Math.sin(t*Math.PI)*0.9})`; ctx.fillRect(-16*z, -22*z, 32*z, 44*z); ctx.restore(); }
    ctx.restore(); };

  // ---------------- the little map: only the rooms you have stood in (and a mark for each door out of them) ----------------
  R.hvlMinimap = (g, s, M, me, info) => {
    g.save(); g.fillStyle = '#120e24'; g.fillRect(0, 0, s, s);
    const cell = s/5.6, at = r => [s/2 + (r.cell[0] - 2)*cell, s/2 + (r.cell[1] - 2)*cell], here = M.rooms[M.cur], box = cell*0.62;
    g.strokeStyle = 'rgba(200,180,255,0.55)'; g.lineWidth = Math.max(1, s*0.014);
    for (const i of M.seen) { const r = M.rooms[i]; if (!r.cell) continue; for (const d of r.doors) if (d.kind === 'link') { const [ax, ay] = at(r), [bx, by] = at(M.rooms[d.to]); g.beginPath(); g.moveTo(ax, ay); g.lineTo(M.seen.has(d.to) ? bx : (ax + bx)/2, M.seen.has(d.to) ? by : (ay + by)/2); g.stroke(); } }
    for (const r of M.rooms) { if (!r.cell || !M.seen.has(r.id)) continue; const [x, y] = at(r);   /* only rooms you have stood in; a short stub shows where a door leads */
      g.fillStyle = r.type === 'hub' ? '#8a78c0' : '#544880'; g.fillRect(x - box/2, y - box/2, box, box);
      const m = info(r); if (m) { g.fillStyle = m; g.beginPath(); g.arc(x, y, box*0.24, 0, TAU); g.fill(); } }
    if (here.cell) { const [x, y] = at(here); g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1.5, s*0.022); g.strokeRect(x - box/2 - 1, y - box/2 - 1, box + 2, box + 2);
      g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x + (me.x - here.cx)/here.w*box, y + (me.y - here.cy)/here.h*box, Math.max(2, s*0.02), 0, TAU); g.fill(); }
    else { g.fillStyle = '#aaffdc'; g.font = `bold ${Math.round(s*0.2)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✦', s/2, s/2); }
    g.restore(); };

})();
