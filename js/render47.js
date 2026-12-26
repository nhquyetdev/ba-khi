// v2.34.0 — The Infinite Library, part 1: its six keepers (art and attacks). Same kit as the other giants (render25/render32).
// Units inside a drawer: 1 = S, feet at (0,0), up is −y. They face the viewer, a little to the left.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI, X = R.extra, K = R.bossKit, { part, put, pair, glow, ground, motes, wing, F, O, L, grad, M } = K;
  const Q = R.foeKit, { seg, eIn, eOut, lerp, rnd, rgb, fade, lit, path, glowDot, impact, cracks, pillar, sigil } = Q;
  const sin = Math.sin, cos = Math.cos;
  R.HEAVEN_BOSSES.push(
    { id: 'h_grimoire', vi: 'Ma Thư · Cuốn Sách Đói', en: 'Grimoire · the Hungry Tome', zone: 5, el: 'fire', k: 1.15 },
    { id: 'h_inkwyrm', vi: 'Mực Long · Chữ Tràn', en: 'Inkwyrm · the Spilled Word', zone: 5, el: 'water', k: 1.2 },
    { id: 'h_hush', vi: 'Thủ Thư Câm Lặng', en: 'The Hushed Librarian', zone: 5, el: 'thunder', k: 1.2 },
    { id: 'h_foldling', vi: 'Thiên Chỉ Hạc · Thiên Sứ Giấy', en: 'Thousandfold · the Paper Seraph', zone: 5, el: 'light', k: 1.2 },
    { id: 'h_orrery', vi: 'Thiên Nghi · Kẻ Giữ Giờ', en: 'Astrolabe · Keeper of Hours', zone: 5, el: 'thunder', k: 1.25 },
    { id: 'h_raziel', vi: 'Raziel · Người Giữ Bí Mật', en: 'Raziel · Keeper of Secrets', zone: 5, el: 'light', k: 1.3 });
  Object.assign(R.bossBox, { h_grimoire: [1.75, 3.45], h_inkwyrm: [1.55, 3.4], h_hush: [1.45, 3.4], h_foldling: [2.25, 3.55], h_orrery: [1.7, 3.6], h_raziel: [2.3, 3.55] });

  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const scaled = (ctx, S, fn) => { ctx.save(); ctx.scale(S, S); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; fn(); ctx.restore(); };
  // a chain of oval links along a curve (live)
  function links(c, p0, cp, p1, w, col = '#c8a860', dk = '#3a2c10'){
    const at = t => { const a = 1 - t; return [a*a*p0[0] + 2*a*t*cp[0] + t*t*p1[0], a*a*p0[1] + 2*a*t*cp[1] + t*t*p1[1]]; };
    const n = Math.max(3, Math.min(26, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])*1.25/(w*1.5))));
    for (let i = 0; i <= n; i++) { const [x, y] = at(i/n), [bx, by] = at(Math.min(1, i/n + 0.03)), [ax, ay] = at(Math.max(0, i/n - 0.03)), an = Math.atan2(by - ay, bx - ax);
      for (const [cc, k] of [[dk, 0.7], [col, 0.34]]) { c.strokeStyle = cc; c.lineWidth = w*k; c.beginPath(); c.ellipse(x, y, w, i % 2 ? w*0.22 : w*0.62, an, 0, TAU); c.stroke(); } }
  }
  // one loose page, turning in the air
  const page = (c, x, y, s, a, flip, al = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(Math.max(0.12, Math.abs(cos(flip))), 1); c.globalAlpha *= al;
    poly(c, [[-s, -s*1.25], [s*0.8, -s*1.3], [s, s*1.2], [-s*0.9, s*1.3]]); c.fillStyle = cos(flip) > 0 ? '#f8f0da' : '#e2d6b8'; c.fill(); c.strokeStyle = '#8a7450'; c.lineWidth = s*0.1; c.stroke();
    c.strokeStyle = 'rgba(70,50,40,0.55)'; c.lineWidth = s*0.11; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-s*0.65, -s*0.85 + i*s*0.34); c.lineTo(s*(0.35 + 0.3*((i*7) % 3)/3), -s*0.87 + i*s*0.34); c.stroke(); } c.restore(); };
  // a mark of writing
  const glyph = (c, x, y, s, i, col, al = 1) => { c.save(); c.globalAlpha *= al; c.strokeStyle = col; c.lineWidth = s*0.24; c.beginPath(); const h = k => ((Math.sin(i*97.3 + k*41.7)*43758.5453) % 1 + 1) % 1;
    c.moveTo(x - s, y - s*h(1)); c.quadraticCurveTo(x, y - s*(1 + h(2)*0.4), x + s*(h(3) - 0.2), y); c.moveTo(x - s*h(4), y + s*0.2); c.lineTo(x + s*h(5), y + s); c.moveTo(x + s*(h(6) - 0.5), y - s*0.6); c.lineTo(x - s*(h(7) - 0.5), y + s*0.7); c.stroke(); c.restore(); };

  // ═══════════ 1 · Grimoire: a great book that opens like a mouth ═══════════
  const LEATHER = ['#8e2f2c', '#6a1c24', '#430e18'];
  const gLid = S => part('lb-grim-lid', S, [-1.5, -1.3, 1.5, 0.3], c => {
    F(c, [[-1.36, 0], [-1.12, -1.12], [0, -1.24, 1.12, -1.12], [1.36, 0], [0, -0.1, -1.36, 0]], grad(c, -1.3, -1.2, 1.3, 0, LEATHER), '#1c040a', 0.03);
    L(c, [[-1.16, -0.1], [-0.97, -1.0], [0, -1.11, 0.97, -1.0], [1.16, -0.1], [0, -0.2, -1.16, -0.1]], '#e2b04a', 0.035);
    for (const k of [-1, 1]) { F(c, [[k*1.36, 0], [k*1.24, -0.56], [k*0.92, -0.04]], M(c, 'gold', -0.3, 1.3*k), '#3a2408', 0.015); F(c, [[k*1.12, -1.12], [k*0.72, -1.17], [k*1.19, -0.76]], M(c, 'gold', k*0.6, k*1.2), '#3a2408', 0.015); }
    O(c, 0, -0.62, 0.52, 0.36, M(c, 'gold', -0.52, 0.52), '#3a2408', 0.02); O(c, 0, -0.62, 0.42, 0.28, '#1c040a');
    for (let i = 0; i < 10; i++) { const a = i/10*TAU; O(c, cos(a)*0.47, -0.62 + sin(a)*0.32, 0.03, 0.03, '#fff0b8', '#3a2408', 0.008); }
    for (const [x, y] of [[-0.78, -0.45], [0.8, -0.78], [-0.7, -0.92]]) L(c, [[x, y], [x + 0.1, y + 0.08], [x + 0.06, y + 0.2]], 'rgba(20,0,0,0.5)', 0.02); });
  const gJaw = S => part('lb-grim-jaw', S, [-1.45, -0.55, 1.45, 0.5], c => {
    F(c, [[-1.3, -0.02], [1.3, -0.02], [1.08, 0.38], [0, 0.46, -1.08, 0.38]], grad(c, -1.3, 0, 1.3, 0.4, LEATHER), '#1c040a', 0.03);
    F(c, [[-1.24, -0.3], [1.24, -0.3], [1.3, -0.02], [0, 0.08, -1.3, -0.02]], grad(c, 0, -0.3, 0, 0.05, ['#fff6dc', '#c8b48a']), '#6a5434', 0.014);
    for (let y = -0.24; y < 0; y += 0.055) L(c, [[-1.25, y], [0, y + 0.07, 1.25, y]], 'rgba(100,74,44,0.45)', 0.009);
    L(c, [[-1.1, 0.33], [0, 0.42, 1.1, 0.33]], '#e2b04a', 0.03); for (const k of [-1, 1]) F(c, [[k*1.3, -0.02], [k*1.1, 0.37], [k*0.9, 0.05]], M(c, 'gold', k*0.8, k*1.3), '#3a2408', 0.015);
    O(c, 0, 0.24, 0.11, 0.09, M(c, 'gold', -0.11, 0.11), '#3a2408', 0.014); });
  const tooth = (c, x, y, w, h) => { poly(c, [[x - w, y], [x + w*0.1, y + h], [x + w, y]]); c.fillStyle = '#fbf2d8'; c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 0.014; c.stroke(); };
  X.h_grimoire = (ctx, S, time, v) => {
    const bob = sin(time*1.5)*0.07, open = 0.1 + 0.09*sin(time*2.3) + (v.atk ? 0.12 : 0), lidY = -1.98 + bob - open, jawY = -0.92 + bob + open*0.5;
    ground(ctx, S, '255,140,70', time*0.4, 1.25); glow(ctx, S, 0, -1.5 + bob, 1.9, '255,110,50', 0.32);
    scaled(ctx, S, () => {
      // the maw, and the page blocks that hinge the two covers at the back
      const g = ctx.createRadialGradient(0, (lidY + jawY)/2, 0.05, 0, (lidY + jawY)/2, 1.15); g.addColorStop(0, '#ffb060'); g.addColorStop(0.25, '#a01820'); g.addColorStop(1, '#14020a');
      poly(ctx, [[-1.3, lidY], [1.3, lidY], [1.24, jawY - 0.3], [-1.24, jawY - 0.3]]); ctx.fillStyle = g; ctx.fill();
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k*1.32, lidY); ctx.quadraticCurveTo(k*1.62, (lidY + jawY)/2 - 0.15, k*1.25, jawY - 0.28); ctx.lineTo(k*1.02, jawY - 0.3); ctx.quadraticCurveTo(k*1.3, (lidY + jawY)/2 - 0.15, k*1.08, lidY); ctx.closePath(); ctx.fillStyle = '#ecdcb4'; ctx.fill(); ctx.strokeStyle = '#6a5434'; ctx.lineWidth = 0.02; ctx.stroke();
        ctx.strokeStyle = 'rgba(100,74,44,0.5)'; ctx.lineWidth = 0.008; for (let i = 1; i < 5; i++) { const x = 1.32 - i*0.05; ctx.beginPath(); ctx.moveTo(k*x, lidY + 0.01); ctx.quadraticCurveTo(k*(x + 0.29), (lidY + jawY)/2 - 0.15, k*(x - 0.06), jawY - 0.29); ctx.stroke(); } } });
    put(ctx, gJaw(S), S, 0, jawY);
    scaled(ctx, S, () => { for (let i = 0; i < 9; i++) { const x = -1.08 + i*0.27; tooth(ctx, x, jawY - 0.29, 0.085, -(0.2 + (i % 2)*0.11)); } });
    put(ctx, gLid(S), S, 0, lidY);
    scaled(ctx, S, () => {
      // page edge under the lid, and its teeth
      poly(ctx, [[-1.36, lidY], [1.36, lidY], [1.26, lidY + 0.16], [-1.26, lidY + 0.16]]); ctx.fillStyle = '#ecdcb4'; ctx.fill(); ctx.strokeStyle = '#6a5434'; ctx.lineWidth = 0.018; ctx.stroke();
      for (let i = 0; i < 10; i++) { const x = -1.17 + i*0.26; tooth(ctx, x, lidY + 0.15, 0.085, 0.22 + ((i + 1) % 2)*0.12); }
      // the eye set in the cover
      const ey = lidY - 0.62, blink = sin(time*0.9) > 0.97 ? 0.12 : 1, lx = -0.09 + sin(time*0.7)*0.08;
      O(ctx, 0, ey, 0.36, 0.24*blink, '#ffe6a0', '#1c040a', 0.025); O(ctx, lx, ey, 0.17, 0.19*blink, '#e0481c'); O(ctx, lx, ey, 0.045, 0.17*blink, '#14020a'); O(ctx, lx - 0.06, ey - 0.07*blink, 0.035, 0.035*blink, '#fff');
      // the bookmark: a long red tongue
      const sw = sin(time*1.7)*0.14, t0 = [0.05, jawY - 0.42], m = [0.25 + sw, jawY + 0.15], e = [0.12 + sw*1.8, jawY + 0.62 + sin(time*2.1)*0.06];
      for (const [col, w] of [['#3a040c', 0.24], ['#c8202c', 0.18], ['#ff6a70', 0.045]]) L(ctx, [t0, [m[0], m[1], e[0], e[1]]], col, w);
      poly(ctx, [[e[0] - 0.1, e[1] - 0.03], [e[0] - 0.08, e[1] + 0.3], [e[0], e[1] + 0.14], [e[0] + 0.1, e[1] + 0.3], [e[0] + 0.11, e[1] - 0.02]]); ctx.fillStyle = '#c8202c'; ctx.fill(); ctx.strokeStyle = '#3a040c'; ctx.lineWidth = 0.025; ctx.stroke();
      // chains from the corners, and a broken lock
      const s2 = sin(time*1.3)*0.1; links(ctx, [-1.3, lidY - 0.08], [-1.75 + s2, lidY + 0.7], [-1.45 + s2*1.6, lidY + 1.45], 0.085); links(ctx, [1.3, lidY - 0.08], [1.72 - s2, lidY + 0.5], [1.5 - s2*1.6, lidY + 1.05], 0.085);
      const lkx = 1.5 - s2*1.6, lky = lidY + 1.12; ctx.strokeStyle = '#8a6a20'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(lkx, lky + 0.05, 0.11, PI, TAU*0.97); ctx.stroke(); O(ctx, lkx, lky + 0.2, 0.17, 0.16, '#d8a83c', '#3a2408', 0.02); O(ctx, lkx, lky + 0.18, 0.04, 0.04, '#2a1804');
      for (let i = 0; i < 7; i++) { const a = time*0.5 + i*TAU/7, x = cos(a)*(1.55 + (i % 3)*0.12), y = -1.75 + sin(a)*0.75 + bob; page(ctx, x, y, 0.11, sin(time + i*2)*0.6, time*2.2 + i*1.7, 0.95); } });
    motes(ctx, S, time, '255,170,90', 18, 1.3, 2.9, 0.02, 0.18);
  };

  // ═══════════ 2 · Inkwyrm: the ink that got out of its well ═══════════
  X.h_inkwyrm = (ctx, S, time, v) => {
    ground(ctx, S, '130,120,255', time*0.4, 1.25); glow(ctx, S, 0, -1.6, 1.8, '90,70,220', 0.3);
    const spine = t => [0.62*sin(t*PI*2.1 + 0.5 + sin(time*1.2)*0.25)*(1 - t*0.45) + 0.12 - t*0.25, -0.06 - 2.62*t + sin(time*1.6 + t*5)*0.04*t];
    const wid = t => lerp(0.62, 0.3, t) + 0.03*sin(t*30);
    scaled(ctx, S, () => {
      // the pool and the tipped inkwell
      O(ctx, 0.05, 0.02, 1.15, 0.26, '#0c0a26', '#4a40a0', 0.02); O(ctx, -0.3, -0.02, 0.34, 0.07, 'rgba(150,140,255,0.45)');
      ctx.save(); ctx.translate(-1.02, -0.22); ctx.rotate(1.0);
      F(ctx, [[-0.26, -0.3], [0.26, -0.3], [0.34, -0.1, 0.34, 0.1], [0.34, 0.34, 0.14, 0.36], [-0.14, 0.36], [-0.34, 0.34, -0.34, 0.1], [-0.34, -0.1, -0.26, -0.3]], grad(ctx, -0.34, 0, 0.34, 0, ['#203a78', '#5a8ae0', '#162458']), '#0a0a22', 0.025);
      F(ctx, [[-0.17, -0.47], [0.17, -0.47], [0.2, -0.3], [-0.2, -0.3]], M(ctx, 'gold', -0.2, 0.2), '#3a2408', 0.02); O(ctx, 0, -0.47, 0.17, 0.055, '#0c0a26', '#e2b04a', 0.02); L(ctx, [[-0.2, -0.18], [-0.24, 0.16]], 'rgba(220,240,255,0.6)', 0.045); ctx.restore();
      // the body: fins behind, then the thick coil, then its bands
      const N = 26, A = [], B = [], P = [];
      for (let i = 0; i <= N; i++) { const t = i/N, [x, y] = spine(t), [x1, y1] = spine(Math.min(1, t + 0.02)), [x0, y0] = spine(Math.max(0, t - 0.02)), d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0)/d, ny = (x1 - x0)/d, w = wid(t)/2;
        A.push([x + nx*w, y + ny*w]); B.push([x - nx*w, y - ny*w]); P.push([x, y, nx, ny, w]); }
      for (let i = 3; i < N - 1; i += 2) { const [x, y, nx, ny, w] = P[i], fl = 0.22 + 0.05*sin(time*3 + i); poly(ctx, [[x + nx*w*0.7 - ny*0.09, y + ny*w*0.7 + nx*0.09], [x + nx*(w + fl), y + ny*(w + fl) - 0.08], [x + nx*w*0.7 + ny*0.09, y + ny*w*0.7 - nx*0.09]]); ctx.fillStyle = '#5a3ac8'; ctx.fill(); ctx.strokeStyle = '#1a1050'; ctx.lineWidth = 0.02; ctx.stroke(); }
      poly(ctx, A.concat(B.slice().reverse())); ctx.fillStyle = grad(ctx, -0.8, 0, 0.8, 0, ['#2a2468', '#171244', '#0a0824']); ctx.fill(); ctx.strokeStyle = '#6a58d8'; ctx.lineWidth = 0.03; ctx.stroke();
      for (let i = 2; i < N; i += 1) { const [x, y, nx, ny, w] = P[i]; ctx.strokeStyle = 'rgba(150,130,255,0.34)'; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(x - nx*w*0.85, y - ny*w*0.85); ctx.quadraticCurveTo(x + ny*0.09, y - nx*0.09, x + nx*w*0.2, y + ny*w*0.2); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(210,200,255,0.6)'; ctx.lineWidth = 0.04; ctx.beginPath(); P.forEach(([x, y, nx, ny, w], i) => i ? ctx.lineTo(x + nx*w*0.55, y + ny*w*0.55) : ctx.moveTo(x + nx*w*0.55, y + ny*w*0.55)); ctx.stroke();
      // the head, mane of quills swept back
      const [hx, hy] = spine(1), nod = sin(time*1.4)*0.05;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(nod);
      for (let i = 0; i < 7; i++) { const a = -2.5 + i*0.42 + sin(time*2 + i)*0.05, len = 0.72 - Math.abs(i - 4)*0.06; ctx.save(); ctx.translate(0.08, -0.08); ctx.rotate(a);
        F(ctx, [[0.05, 0], [len*0.45, -0.14, len, -0.02], [len*0.55, 0.11, 0.05, 0]], i % 2 ? '#eef0ff' : '#c8c4f4', '#2a2468', 0.02); L(ctx, [[0, 0], [len*0.96, -0.02]], '#5a4aa8', 0.016); poly(ctx, [[len*0.98, -0.05], [len + 0.16, -0.015], [len*0.98, 0.02]]); ctx.fillStyle = '#e2b04a'; ctx.fill(); ctx.restore(); }
      F(ctx, [[0.3, -0.16], [0.1, -0.38, -0.2, -0.28], [-0.52, -0.16], [-0.78, -0.02], [-0.72, 0.08], [-0.34, 0.06], [-0.1, 0.16], [0.24, 0.18, 0.3, -0.16]], grad(ctx, -0.7, -0.3, 0.3, 0.2, ['#3a3088', '#201a58', '#0e0a30']), '#8a78f0', 0.028);
      F(ctx, [[-0.66, 0.14], [-0.32, 0.14], [-0.04, 0.2], [0.14, 0.2], [-0.02, 0.4, -0.34, 0.36], [-0.58, 0.28]], '#171244', '#8a78f0', 0.025);
      for (let i = 0; i < 5; i++) { tooth(ctx, -0.68 + i*0.11, 0.05, 0.028, 0.1 - i*0.008); tooth(ctx, -0.55 + i*0.11, 0.17, 0.025, -0.075); }
      O(ctx, -0.2, -0.14, 0.085, 0.055, '#aef6ff', '#0a0824', 0.018, -0.3); O(ctx, -0.215, -0.14, 0.018, 0.045, '#0a0824');
      for (const k of [0, 1]) L(ctx, [[-0.6, -0.04 + k*0.02], [-0.92, -0.2 + k*0.3 + sin(time*2.4 + k*2)*0.08, -1.0, 0.14 + k*0.34]], '#8a78f0', 0.028);
      ctx.restore();
      // drops that fall from the jaw
      for (let i = 0; i < 6; i++) { const p = (time*0.6 + i/6) % 1, x = hx - 0.55 + (i % 3)*0.16 + sin(i*7)*0.05, y = lerp(hy + 0.28, 0, p*p); O(ctx, x, y, 0.035, 0.05 + p*0.03, '#2a2070', '#8a78f0', 0.012); }
      for (let i = 0; i < 9; i++) { const a = time*0.35 + i*TAU/9; glyph(ctx, cos(a)*(1.1 + (i % 3)*0.16), -1.5 + sin(a*1.3)*1.0, 0.085, i + 3, '#b8a8ff', 0.5 + 0.4*sin(time*2 + i)); } });
    glow(ctx, S, spine(1)[0] - 0.2, spine(1)[1] - 0.14, 0.24, '150,240,255', 0.8);
    motes(ctx, S, time, '150,140,255', 16, 1.2, 2.8, 0.02, 0.15);
  };

  // ═══════════ 3 · The Hushed Librarian: tall, porcelain-faced, a finger to the lips ═══════════
  const hRobe = S => part('lb-hush-robe', S, [-1.05, -2.75, 1.05, 0.1], c => {
    F(c, [[-0.34, -2.34], [0.34, -2.34], [0.58, -1.7, 0.62, -1.0], [0.72, -0.4, 0.92, 0.02], [0.66, -0.08], [0.48, 0.04], [0.26, -0.09], [0, 0.03], [-0.26, -0.09], [-0.48, 0.04], [-0.66, -0.08], [-0.92, 0.02], [-0.72, -0.4, -0.62, -1.0], [-0.58, -1.7, -0.34, -2.34]],
      grad(c, -0.8, 0, 0.8, 0, ['#2c6a72', '#1c4854', '#0c2834']), '#04141c', 0.024);
    F(c, [[-0.19, -2.2], [0.19, -2.2], [0.27, -0.12], [0, 0.0], [-0.27, -0.12]], grad(c, -0.27, 0, 0.27, 0, ['#2a1c40', '#4a3468', '#1c1030']), '#04141c', 0.015);
    for (const k of [-1, 1]) { L(c, [[k*0.2, -2.2], [k*0.28, -0.12]], '#d8b058', 0.04); L(c, [[k*0.46, -1.9], [k*0.54, -1.0, k*0.7, -0.1]], 'rgba(150,220,220,0.22)', 0.04); L(c, [[k*0.34, -1.3], [k*0.38, -0.7, k*0.46, -0.06]], 'rgba(0,10,20,0.5)', 0.05); }
    for (let i = 0; i < 7; i++) { const y = -1.95 + i*0.27; poly(c, [[0, y - 0.07], [0.06, y], [0, y + 0.07], [-0.06, y]]); c.fillStyle = '#d8b058'; c.fill(); }
    F(c, [[-0.34, -1.42], [0.34, -1.42], [0.36, -1.28], [-0.36, -1.28]], M(c, 'gold', -0.36, 0.36), '#3a2408', 0.014);
    F(c, [[-0.58, -2.12], [-0.3, -2.46, 0, -2.44], [0.3, -2.46, 0.58, -2.12], [0.3, -2.02], [0, -2.16], [-0.3, -2.02]], grad(c, -0.6, 0, 0.6, 0, ['#3a8088', '#24545e', '#123440']), '#04141c', 0.02);
    L(c, [[-0.55, -2.11], [-0.3, -2.04], [0, -2.18], [0.3, -2.04], [0.55, -2.11]], '#d8b058', 0.03); });
  const hHead = S => part('lb-hush-head', S, [-0.62, -0.95, 0.62, 0.45], c => {
    F(c, [[-0.38, 0.3], [-0.52, -0.2, -0.3, -0.48], [-0.14, -0.68, 0.08, -0.9], [0.14, -0.62], [0.42, -0.4, 0.46, -0.08], [0.48, 0.16, 0.38, 0.3], [0, 0.18]], grad(c, -0.5, -0.8, 0.5, 0.3, ['#2c6a72', '#163c48', '#0a222c']), '#04141c', 0.024);
    O(c, 0, -0.08, 0.27, 0.36, '#0a0614');
    F(c, [[-0.22, -0.2], [-0.18, -0.42, 0, -0.42], [0.18, -0.42, 0.22, -0.2], [0.23, 0.04, 0.1, 0.22], [0, 0.3, -0.1, 0.22], [-0.23, 0.04, -0.22, -0.2]], grad(c, -0.24, -0.3, 0.24, 0.2, ['#ffffff', '#f0ece4', '#c4bcc4']), '#4a3c58', 0.016);
    for (const k of [-1, 1]) { L(c, [[k*0.04, -0.14], [k*0.11, -0.085, k*0.17, -0.14]], '#2a1c38', 0.022); for (let i = 0; i < 3; i++) L(c, [[k*(0.065 + i*0.04), -0.11], [k*(0.07 + i*0.05), -0.07]], '#2a1c38', 0.01); L(c, [[k*0.05, -0.24], [k*0.12, -0.27, k*0.18, -0.22]], 'rgba(60,40,80,0.6)', 0.012); }
    L(c, [[-0.05, 0.1], [0, 0.085, 0.05, 0.1]], '#a0485a', 0.022); L(c, [[0.06, -0.4], [0.1, -0.3], [0.07, -0.24], [0.13, -0.17]], '#d8a840', 0.013);
    L(c, [[-0.36, 0.26], [-0.46, -0.2, -0.28, -0.44], [-0.12, -0.62, 0.07, -0.82]], '#d8b058', 0.028); });
  X.h_hush = (ctx, S, time, v) => {
    const bob = -0.1 + sin(time*1.0)*0.05, sw = sin(time*1.15)*0.18;
    ground(ctx, S, '150,235,220', time*0.25, 1.15); glow(ctx, S, 0, -2.0 + bob, 1.9, '90,200,200', 0.26);
    // closed books circle behind
    const book = (i, front) => { const a = time*0.42 + i*TAU/6, z = sin(a); if ((z > 0) !== front) return; const x = cos(a)*1.25, y = -1.55 + bob + z*0.26 + sin(time*1.4 + i)*0.06, k = 0.85 + z*0.15, col = ['#8e2f2c', '#2a5a8a', '#3a7a48', '#7a4a90'][i % 4];
      ctx.save(); ctx.translate(x, y); ctx.rotate(sin(time*0.8 + i*2)*0.25); ctx.scale(k, k); poly(ctx, [[-0.16, -0.21], [0.16, -0.23], [0.18, 0.21], [-0.14, 0.23]]); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#0a0410'; ctx.lineWidth = 0.022; ctx.stroke();
      L(ctx, [[-0.09, -0.2], [-0.08, 0.21]], '#e2b04a', 0.022); poly(ctx, [[0.16, -0.23], [0.22, -0.19], [0.23, 0.22], [0.18, 0.21]]); ctx.fillStyle = '#f0e4c4'; ctx.fill(); O(ctx, 0.05, -0.01, 0.05, 0.065, '#e2b04a'); ctx.restore(); };
    scaled(ctx, S, () => { for (let i = 0; i < 6; i++) book(i, false); });
    put(ctx, hRobe(S), S, 0, bob);
    put(ctx, hHead(S), S, 0, -2.6 + bob, sin(time*0.6)*0.045);
    scaled(ctx, S, () => {
      // right arm bent up, one white finger across the lips
      const lip = -2.5 + bob;
      L(ctx, [[0.45, -2.14 + bob], [0.78, -1.82 + bob, 0.56, -1.62 + bob]], '#04141c', 0.33); L(ctx, [[0.45, -2.14 + bob], [0.78, -1.82 + bob, 0.56, -1.62 + bob]], '#24545e', 0.28);
      L(ctx, [[0.56, -1.62 + bob], [0.24, -1.94 + bob]], '#04141c', 0.24); L(ctx, [[0.56, -1.62 + bob], [0.24, -1.94 + bob]], '#2c6a72', 0.19); L(ctx, [[0.3, -1.93 + bob], [0.2, -1.82 + bob]], '#d8b058', 0.035);
      O(ctx, 0.14, -2.08 + bob, 0.12, 0.14, '#f4f0ec', '#3a2c48', 0.02, -0.4);
      for (let i = 0; i < 3; i++) L(ctx, [[0.19 - i*0.01, -2.02 + bob - i*0.055], [0.06, -2.04 + bob - i*0.06]], '#f4f0ec', 0.045);
      L(ctx, [[0.09, -2.12 + bob], [0.0, lip + 0.08]], '#3a2c48', 0.085); L(ctx, [[0.09, -2.12 + bob], [0.0, lip + 0.08]], '#fbf8f4', 0.055);
      // left arm held out with a lantern on a chain
      L(ctx, [[-0.45, -2.14 + bob], [-0.86, -1.96 + bob, -1.02, -1.62 + bob]], '#04141c', 0.34); L(ctx, [[-0.45, -2.14 + bob], [-0.86, -1.96 + bob, -1.02, -1.62 + bob]], '#2c6a72', 0.29);
      F(ctx, [[-1.18, -1.64 + bob], [-0.88, -1.7 + bob], [-0.84, -1.28 + bob], [-1.04, -1.42 + bob], [-1.22, -1.3 + bob]], '#1c4854', '#04141c', 0.022);
      O(ctx, -1.05, -1.56 + bob, 0.085, 0.085, '#f4f0ec', '#3a2c48', 0.02);
      const lx = -1.05 + sw, ly = -0.92 + bob; links(ctx, [-1.05, -1.52 + bob], [-1.05 + sw*0.3, -1.26 + bob], [lx, ly - 0.2], 0.05);
      F(ctx, [[lx - 0.19, ly - 0.14], [lx, ly - 0.3], [lx + 0.19, ly - 0.14]], '#d8a83c', '#3a2408', 0.022); poly(ctx, [[lx - 0.15, ly - 0.14], [lx + 0.15, ly - 0.14], [lx + 0.11, ly + 0.22], [lx - 0.11, ly + 0.22]]); ctx.fillStyle = '#fff2b8'; ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 0.03; ctx.stroke();
      L(ctx, [[lx, ly - 0.14], [lx, ly + 0.22]], '#3a2408', 0.02); F(ctx, [[lx - 0.14, ly + 0.22], [lx + 0.14, ly + 0.22], [lx + 0.08, ly + 0.31], [lx - 0.08, ly + 0.31]], '#d8a83c', '#3a2408', 0.02);
      // the ring of keys at the belt
      const kx = 0.36, ky = -1.22 + bob; ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(kx, ky, 0.13, 0, TAU); ctx.stroke();
      for (let i = 0; i < 3; i++) { const a = PI/2 + (i - 1)*0.42 + sin(time*1.6 + i)*0.1, x0 = kx + cos(a)*0.13, y0 = ky + sin(a)*0.13, x1 = x0 + cos(a)*0.34, y1 = y0 + sin(a)*0.34;
        L(ctx, [[x0, y0], [x1, y1]], '#3a2408', 0.062); L(ctx, [[x0, y0], [x1, y1]], '#e2b04a', 0.034); L(ctx, [[x1, y1], [x1 + 0.08, y1 - 0.02]], '#e2b04a', 0.034); L(ctx, [[x1 - cos(a)*0.08, y1 - sin(a)*0.08], [x1 - cos(a)*0.08 + 0.07, y1 - sin(a)*0.08 - 0.01]], '#e2b04a', 0.03); }
      for (let i = 0; i < 6; i++) book(i, true); });
    glow(ctx, S, -1.05 + sw, -0.88 + bob, 0.62, '255,220,130', 0.75 + 0.1*sin(time*7));
    motes(ctx, S, time, '170,240,225', 16, 1.3, 3.0, 0.018, 0.1);
  };

  // ═══════════ 4 · Thousandfold: an angel folded out of paper ═══════════
  const INKS = ['#fffdf4', '#efe6d2', '#d8cfc2', '#c4c0dc'];
  const facet = (c, pts, i, lw = 0.014) => { poly(c, pts); c.fillStyle = INKS[i]; c.fill(); c.strokeStyle = '#7a6a78'; c.lineWidth = lw; c.stroke(); };
  const crane = (c, x, y, s, flap, face) => { c.save(); c.translate(x, y); c.scale(face*s, s); const up = sin(flap)*0.6;
    facet(c, [[-0.1, 0], [-0.55, -0.5 - up], [0.18, -0.05]], 2, 0.05); facet(c, [[-0.5, 0.02], [0, -0.14], [0.45, 0.04], [0, 0.18]], 1, 0.05); facet(c, [[-0.5, 0.02], [-0.92, -0.3], [-0.34, -0.04]], 1, 0.05);
    facet(c, [[0.32, -0.02], [0.72, -0.42], [0.95, -0.26], [0.74, -0.3], [0.45, 0.06]], 0, 0.05); facet(c, [[-0.05, 0.02], [0.3, -0.7 - up*0.8], [0.34, 0.05]], 0, 0.05); c.restore(); };
  X.h_foldling = (ctx, S, time, v) => {
    const bob = -0.14 + sin(time*1.1)*0.07;
    ground(ctx, S, '255,240,200', time*0.3, 1.2); glow(ctx, S, 0, -2.1 + bob, 2.2, '255,240,210', 0.3);
    const halo = (front) => { for (let i = 0; i < 11; i++) { const a = time*0.5 + i*TAU/11, z = sin(a); if ((z > 0) !== front) continue; crane(ctx, cos(a)*1.0, -3.3 + bob + z*0.2, 0.2 + z*0.035, time*7 + i*2, sin(a) > 0 ? -1 : 1); } };
    scaled(ctx, S, () => {
      halo(false);
      // three pairs of folded wings: fans of long triangles
      for (const k of [-1, 1]) for (const [y0, ang, len, n, ph] of [[-2.05, -0.62, 2.05, 6, 0], [-1.85, 0.08, 1.85, 5, 1.1], [-1.6, 0.72, 1.35, 4, 2.2]]) {
        ctx.save(); ctx.translate(k*0.22, y0 + bob); ctx.scale(k, 1); ctx.rotate(ang + sin(time*1.5 + ph)*0.09);
        for (let i = n - 1; i >= 0; i--) { const a = -0.1 + i*0.17, l = len*(1 - i*0.085), tip = [cos(a)*l, sin(a)*l], side = [cos(a - 0.14)*l*0.6, sin(a - 0.14)*l*0.6], low = [cos(a + 0.2)*l*0.55, sin(a + 0.2)*l*0.55];
          facet(ctx, [[0, 0], side, tip], i % 2 ? 1 : 0); facet(ctx, [[0, 0], tip, low], i % 2 ? 3 : 2); }
        ctx.restore(); }
      // the folded body: a long kite that ends in a point above the floor
      const Y = y => y + bob;
      facet(ctx, [[-0.2, Y(-1.5)], [-0.62, Y(-0.42)], [-0.1, Y(-0.55)]], 2); facet(ctx, [[0.2, Y(-1.5)], [0.62, Y(-0.42)], [0.1, Y(-0.55)]], 3);
      facet(ctx, [[-0.34, Y(-1.55)], [0, Y(-1.45)], [0, Y(-0.12)]], 0); facet(ctx, [[0.34, Y(-1.55)], [0, Y(-1.45)], [0, Y(-0.12)]], 2);
      facet(ctx, [[-0.42, Y(-2.2)], [0, Y(-2.34)], [0, Y(-1.45)]], 0); facet(ctx, [[0.42, Y(-2.2)], [0, Y(-2.34)], [0, Y(-1.45)]], 1);
      facet(ctx, [[-0.42, Y(-2.2)], [-0.34, Y(-1.55)], [0, Y(-1.45)]], 1); facet(ctx, [[0.42, Y(-2.2)], [0.34, Y(-1.55)], [0, Y(-1.45)]], 3);
      // arms: two folded blades held low
      for (const k of [-1, 1]) { const s = sin(time*1.3 + (k > 0 ? 0 : 1.4))*0.06; facet(ctx, [[k*0.4, Y(-2.14)], [k*0.86, Y(-1.7 + s)], [k*0.52, Y(-1.82)]], k > 0 ? 2 : 1); facet(ctx, [[k*0.86, Y(-1.7 + s)], [k*1.14, Y(-0.9 + s)], [k*0.66, Y(-1.56 + s)]], k > 0 ? 3 : 0); }
      // head: a folded diamond with one red seal
      facet(ctx, [[0, Y(-3.02)], [-0.26, Y(-2.66)], [0, Y(-2.6)]], 0); facet(ctx, [[0, Y(-3.02)], [0.26, Y(-2.66)], [0, Y(-2.6)]], 1); facet(ctx, [[-0.26, Y(-2.66)], [0, Y(-2.36)], [0, Y(-2.6)]], 1); facet(ctx, [[0.26, Y(-2.66)], [0, Y(-2.36)], [0, Y(-2.6)]], 3);
      poly(ctx, [[0, Y(-2.75)], [0.085, Y(-2.66)], [0, Y(-2.55)], [-0.085, Y(-2.66)]]); ctx.fillStyle = '#c8243a'; ctx.fill(); ctx.strokeStyle = '#5a0814'; ctx.lineWidth = 0.018; ctx.stroke();
      // the seal on its chest, and a red cord
      O(ctx, 0, Y(-1.86), 0.14, 0.14, '#c8243a', '#5a0814', 0.022); glyph(ctx, 0, Y(-1.86), 0.072, 11, '#ffe0c0');
      for (const k of [-1, 1]) L(ctx, [[k*0.04, Y(-1.73)], [k*0.2 + sin(time*1.8 + k)*0.08, Y(-1.2), k*0.14 + sin(time*1.5 + k)*0.14, Y(-0.7)]], '#c8243a', 0.028);
      halo(true);
      for (let i = 0; i < 6; i++) { const t = (time*0.09 + i/6) % 1; crane(ctx, sin(i*2.4 + time*0.3)*1.7, -0.3 - t*2.8, 0.11, time*9 + i, i % 2 ? 1 : -1); } });
    glow(ctx, S, 0, -2.66 + bob, 0.34, '255,120,130', 0.6 + 0.25*sin(time*2.4));
    motes(ctx, S, time, '255,245,220', 20, 1.7, 3.1, 0.016, 0.1);
  };

  // ═══════════ 5 · Astrolabe: the keeper of hours ═══════════
  const oClock = S => part('lb-orr-clock', S, [-1.45, -1.45, 1.45, 1.45], c => {
    for (const [r, w] of [[1.3, 0.11], [1.02, 0.04]]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = M(c, 'gold', -r, r); c.lineWidth = w; c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i/12*TAU; c.save(); c.rotate(a); F(c, [[-0.035, -1.25], [0.035, -1.25], [0.02, -1.07], [-0.02, -1.07]], '#fff2bc', '#3a2408', 0.01); for (let k = 0; k <= (i % 3); k++) O(c, (k - (i % 3)/2)*0.05, -1.41, 0.018, 0.018, '#e2b04a'); c.restore(); }
    for (let i = 0; i < 60; i++) { const a = i/60*TAU; L(c, [[cos(a)*1.06, sin(a)*1.06], [cos(a)*1.1, sin(a)*1.1]], '#c89028', 0.012); } }, { light: 0 });
  const oBase = S => part('lb-orr-base', S, [-1.05, -1.65, 1.05, 0.12], c => {
    for (const k of [-1, 1]) { L(c, [[0, -1.1], [k*0.66, -0.66, k*0.7, -0.04]], '#2a1808', 0.2); L(c, [[0, -1.1], [k*0.66, -0.66, k*0.7, -0.04]], M(c, 'bronze', -0.7, 0.7), 0.13); F(c, [[k*0.56, 0.04], [k*0.7, -0.16], [k*0.9, 0.04]], M(c, 'gold', k*0.5, k*0.9), '#3a2408', 0.015); O(c, k*0.49, -0.66, 0.085, 0.085, M(c, 'gold', k*0.4, k*0.58), '#3a2408', 0.014); }
    L(c, [[0, -1.1], [0, 0.0]], '#2a1808', 0.22); L(c, [[0, -1.1], [0, 0.0]], M(c, 'bronze', -0.1, 0.1), 0.15);
    for (const y of [-0.82, -0.42]) O(c, 0, y, 0.15, 0.065, M(c, 'gold', -0.15, 0.15), '#3a2408', 0.014);
    F(c, [[-0.46, -1.42], [0.46, -1.42], [0.24, -1.1], [0.1, -0.98], [-0.1, -0.98], [-0.24, -1.1]], M(c, 'bronze', -0.46, 0.46), '#2a1808', 0.022);
    F(c, [[-0.52, -1.5], [0.52, -1.5], [0.48, -1.4], [-0.48, -1.4]], M(c, 'gold', -0.52, 0.52), '#3a2408', 0.015);
    O(c, 0, -1.22, 0.1, 0.1, '#6fd6ff', '#e2b04a', 0.03); });
  X.h_orrery = (ctx, S, time, v) => {
    const bob = sin(time*1.2)*0.06, cy = -2.2 + bob;
    ground(ctx, S, '255,205,110', time*0.3, 1.2); glow(ctx, S, 0, cy, 2.1, '255,200,110', 0.26);
    put(ctx, oClock(S), S, 0, cy);
    scaled(ctx, S, () => { for (const [sp, len, w] of [[0.55, 0.96, 0.05], [0.06, 0.7, 0.085]]) { const a = time*sp - PI/2; L(ctx, [[-cos(a)*0.2, cy - sin(a)*0.2], [cos(a)*len, cy + sin(a)*len]], '#3a2408', w + 0.035); L(ctx, [[-cos(a)*0.2, cy - sin(a)*0.2], [cos(a)*len, cy + sin(a)*len]], '#ffe7a0', w); } });
    put(ctx, oBase(S), S, 0, 0);
    scaled(ctx, S, () => {
      const rings = [[0.82, 0.35, 0.7, 0], [0.94, -0.62, 0.5, 2.1], [0.7, 1.35, 0.9, 4.0]];
      const half = front => { for (const [r, rot, sp, ph] of rings) { const ry = Math.max(0.07, Math.abs(sin(time*sp*0.6 + ph)))*r; ctx.save(); ctx.translate(0, cy); ctx.rotate(rot + time*0.07);
          for (const [col, w] of [['#3a2408', 0.085], ['#e8b84c', 0.052], ['#fff2bc', 0.016]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, front ? 0 : PI, front ? PI : TAU); ctx.stroke(); }
          const a = time*sp*1.3 + ph; if ((sin(a) > 0) === front) O(ctx, cos(a)*r, sin(a)*ry, 0.075, 0.075, ['#ff9a5a', '#8ad0ff', '#c8a0ff'][Math.round(ph/2) % 3], '#2a1808', 0.018); ctx.restore(); } };
      half(false);
      const g = ctx.createRadialGradient(-0.17, cy - 0.2, 0.03, 0, cy, 0.54); g.addColorStop(0, '#8ac8ff'); g.addColorStop(0.45, '#2a4aa8'); g.addColorStop(1, '#0a1040'); ctx.beginPath(); ctx.arc(0, cy, 0.5, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#e8b84c'; ctx.lineWidth = 0.035; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(0, cy, 0.49, 0, TAU); ctx.clip(); const stars = []; for (let i = 0; i < 14; i++) { const lon = i*2.4 + time*0.3, lat = sin(i*5.7)*1.1; stars.push([sin(lon)*cos(lat)*0.48, cy + sin(lat)*0.46, cos(lon)*cos(lat)]); }
      ctx.strokeStyle = 'rgba(255,224,140,0.5)'; ctx.lineWidth = 0.012; for (let i = 1; i < stars.length; i++) if (stars[i][2] > 0 && stars[i - 1][2] > 0) { ctx.beginPath(); ctx.moveTo(stars[i - 1][0], stars[i - 1][1]); ctx.lineTo(stars[i][0], stars[i][1]); ctx.stroke(); }
      for (const [x, y, z] of stars) if (z > 0) O(ctx, x, y, 0.022*z + 0.008, 0.022*z + 0.008, '#fff6c8'); ctx.restore();
      // the one eye of the globe
      const blink = sin(time*0.8) > 0.975 ? 0.12 : 1; poly(ctx, [[-0.27, cy], [0, cy - 0.15*blink], [0.27, cy], [0, cy + 0.15*blink]]); ctx.fillStyle = '#fff2bc'; ctx.fill(); ctx.strokeStyle = '#8a5a14'; ctx.lineWidth = 0.02; ctx.stroke(); O(ctx, -0.04, cy, 0.075, 0.1*blink, '#ff9a20'); O(ctx, -0.045, cy, 0.022, 0.07*blink, '#1a0a00');
      half(true);
      // two floating gauntlets: an hourglass in one, a compass in the other
      for (const k of [-1, 1]) { const hx = k*1.38, hy = -1.18 + bob + sin(time*1.5 + (k > 0 ? 0 : 2))*0.09;
        F(ctx, [[hx - k*0.14, hy + 0.1], [hx + k*0.12, hy + 0.06], [hx + k*0.3, hy + 0.34], [hx + k*0.02, hy + 0.42]], M(ctx, 'bronze', hx - 0.3, hx + 0.3), '#2a1808', 0.02);
        O(ctx, hx, hy, 0.19, 0.15, M(ctx, 'gold', hx - 0.19, hx + 0.19), '#3a2408', 0.022); for (let i = 0; i < 4; i++) L(ctx, [[hx - 0.13 + i*0.085, hy - 0.08], [hx - 0.15 + i*0.095, hy - 0.26 + Math.abs(i - 1.5)*0.03]], '#c89028', 0.055);
        if (k > 0) { const t = hy - 0.62; for (const yy of [t - 0.27, t + 0.27]) F(ctx, [[hx - 0.19, yy - 0.035], [hx + 0.19, yy - 0.035], [hx + 0.19, yy + 0.035], [hx - 0.19, yy + 0.035]], '#c89028', '#3a2408', 0.016);
          F(ctx, [[hx - 0.14, t - 0.24], [hx + 0.14, t - 0.24], [hx + 0.02, t], [hx + 0.14, t + 0.24], [hx - 0.14, t + 0.24], [hx - 0.02, t]], 'rgba(190,230,255,0.45)', '#8ab0d8', 0.016); const p = (time*0.18) % 1;
          poly(ctx, [[hx - 0.11*(1 - p), t - 0.2*(1 - p) - 0.02], [hx + 0.11*(1 - p), t - 0.2*(1 - p) - 0.02], [hx, t]]); ctx.fillStyle = '#ffd060'; ctx.fill(); poly(ctx, [[hx - 0.12, t + 0.23], [hx + 0.12, t + 0.23], [hx, t + 0.23 - 0.17*p]]); ctx.fill(); L(ctx, [[hx, t], [hx, t + 0.22]], '#ffd060', 0.012); }
        else { const t = hy - 0.6; O(ctx, hx, t, 0.27, 0.27, M(ctx, 'gold', hx - 0.27, hx + 0.27), '#3a2408', 0.022); O(ctx, hx, t, 0.19, 0.19, '#14204a', '#fff2bc', 0.014); const a = sin(time*0.9)*1.6 - PI/2; L(ctx, [[hx - cos(a)*0.14, t - sin(a)*0.14], [hx + cos(a)*0.14, t + sin(a)*0.14]], '#ff6a50', 0.035); O(ctx, hx, t, 0.035, 0.035, '#fff2bc'); } } });
    glow(ctx, S, 0, cy, 0.75, '120,180,255', 0.4);
    motes(ctx, S, time, '255,220,140', 18, 1.6, 3.2, 0.017, 0.12);
  };

  // ═══════════ 6 · Raziel: the blindfolded keeper of secrets ═══════════
  const zRobe = S => part('lb-raz-robe', S, [-1.0, -2.5, 1.0, 0.05], c => {
    F(c, [[-0.34, -2.2], [0.34, -2.2], [0.56, -1.5, 0.6, -0.9], [0.72, -0.4, 0.86, -0.08], [0.56, -0.18], [0.3, -0.02], [0, -0.16], [-0.3, -0.02], [-0.56, -0.18], [-0.86, -0.08], [-0.72, -0.4, -0.6, -0.9], [-0.56, -1.5, -0.34, -2.2]], grad(c, -0.7, -2, 0.7, 0, ['#2c3a78', '#18214e', '#0a0e28']), '#04061a', 0.022);
    for (let i = 0; i < 46; i++) { const h = k => ((Math.sin(i*91.7 + k*37.1)*43758.5453) % 1 + 1) % 1, y = -0.15 - h(1)*1.5, x = (h(2) - 0.5)*(1.3 - (-y)*0.35); O(c, x, y, 0.008 + h(3)*0.014, 0.008 + h(3)*0.014, h(4) < 0.3 ? '#ffe8a0' : '#dfe8ff'); }
    F(c, [[-0.16, -2.15], [0.16, -2.15], [0.24, -0.2], [0, -0.1], [-0.24, -0.2]], grad(c, -0.24, 0, 0.24, 0, ['#c8ccdc', '#ffffff', '#b4b8cc']), '#4a5078', 0.015);
    for (const k of [-1, 1]) L(c, [[k*0.18, -2.15], [k*0.27, -0.2]], '#e2b04a', 0.035); for (let i = 0; i < 6; i++) glyph(c, 0, -1.1 + i*0.16, 0.052, i + 21, '#3a4a98');
    F(c, [[-0.56, -2.04], [-0.28, -2.32, 0, -2.3], [0.28, -2.32, 0.56, -2.04], [0.34, -1.9], [0, -2.0], [-0.34, -1.9]], grad(c, -0.56, 0, 0.56, 0, ['#c8ccdc', '#ffffff', '#b4b8cc']), '#4a5078', 0.018); L(c, [[-0.53, -2.03], [-0.34, -1.92], [0, -2.02], [0.34, -1.92], [0.53, -2.03]], '#e2b04a', 0.03); });
  const zHead = S => part('lb-raz-head', S, [-0.55, -0.62, 0.55, 0.5], c => {
    F(c, [[-0.36, 0.36], [-0.48, -0.06, -0.34, -0.3], [-0.2, -0.56, 0, -0.56], [0.2, -0.56, 0.34, -0.3], [0.48, -0.06, 0.36, 0.36], [0.18, 0.22], [0, 0.34], [-0.18, 0.22]], grad(c, -0.45, 0, 0.45, 0, ['#3a4a90', '#202c64', '#10163a']), '#04061a', 0.024);
    F(c, [[-0.21, -0.14], [-0.18, -0.34, 0, -0.34], [0.18, -0.34, 0.21, -0.14], [0.2, 0.08, 0.08, 0.22], [0, 0.27, -0.08, 0.22], [-0.2, 0.08, -0.21, -0.14]], grad(c, -0.2, -0.3, 0.2, 0.2, ['#fff4ea', '#f0d8cc', '#c8a8b0']), '#5a3c58', 0.014);
    L(c, [[-0.06, 0.12], [0, 0.14, 0.06, 0.12]], '#a0586a', 0.022);
    F(c, [[-0.24, -0.16], [0, -0.21, 0.24, -0.16], [0.235, -0.02], [0, -0.07, -0.235, -0.02]], M(c, 'steel', -0.24, 0.24), '#2a3060', 0.016); O(c, 0, -0.105, 0.035, 0.05, '#6fd6ff', '#2a3060', 0.012);
    for (const k of [-1, 1]) L(c, [[k*0.22, -0.3], [k*0.2, -0.02, k*0.3, 0.3]], '#dfe4f4', 0.05);
    L(c, [[-0.34, 0.3], [-0.44, -0.06, -0.3, -0.28], [-0.17, -0.5, 0, -0.5], [0.17, -0.5, 0.3, -0.28], [0.44, -0.06, 0.34, 0.3]], '#e2b04a', 0.028); });
  const zBook = S => part('lb-raz-book', S, [-0.58, -0.48, 0.58, 0.48], c => {
    F(c, [[-0.46, -0.36], [0.46, -0.36], [0.46, 0.36], [-0.46, 0.36]], grad(c, -0.46, -0.36, 0.46, 0.36, ['#4a3a68', '#2a1e48', '#140c2a']), '#04020a', 0.025);
    F(c, [[0.46, -0.36], [0.54, -0.3], [0.54, 0.42], [0.46, 0.36]], '#f0e4c4', '#6a5434', 0.012); F(c, [[-0.46, 0.36], [0.46, 0.36], [0.54, 0.42], [-0.38, 0.42]], '#e4d4ac', '#6a5434', 0.012);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) F(c, [[sx*0.46, sy*0.36], [sx*0.24, sy*0.36], [sx*0.46, sy*0.16]], M(c, 'steel', -0.46, 0.46), '#2a3060', 0.012);
    for (const y of [-0.19, 0.19]) { L(c, [[-0.46, y], [0.46, y]], '#2a2408', 0.07); L(c, [[-0.46, y], [0.46, y]], '#c8a860', 0.035); }
    O(c, 0, 0, 0.17, 0.17, M(c, 'gold', -0.17, 0.17), '#3a2408', 0.02); O(c, 0, -0.035, 0.05, 0.05, '#0a0410'); F(c, [[-0.028, -0.02], [0.028, -0.02], [0.05, 0.1], [-0.05, 0.1]], '#0a0410', null); });
  X.h_raziel = (ctx, S, time, v) => {
    const bob = -0.12 + sin(time*0.95)*0.06, br = sin(time*1.35);
    ground(ctx, S, '190,205,255', time*0.3, 1.25); glow(ctx, S, 0, -2.2 + bob, 2.3, '170,190,255', 0.3);
    pair(ctx, wing(S, 'silver'), S, 0.22, -2.1 + bob, -0.3 + br*0.08, 0.98); pair(ctx, wing(S, 'white'), S, 0.18, -1.6 + bob, 0.46 + br*0.05, 0.74);
    scaled(ctx, S, () => { // a ring of seven small keys behind the head
      ctx.strokeStyle = 'rgba(226,176,74,0.85)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(0, -2.62 + bob, 0.66, 0, TAU); ctx.stroke();
      for (let i = 0; i < 7; i++) { const a = i*TAU/7 + time*0.2, x = cos(a)*0.66, y = -2.62 + bob + sin(a)*0.66; ctx.save(); ctx.translate(x, y); ctx.rotate(a); L(ctx, [[0, 0], [0.24, 0]], '#e2b04a', 0.035); L(ctx, [[0.2, 0], [0.2, 0.07]], '#e2b04a', 0.03); L(ctx, [[0.15, 0], [0.15, 0.055]], '#e2b04a', 0.03); ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 0.028; ctx.beginPath(); ctx.arc(-0.045, 0, 0.05, 0, TAU); ctx.stroke(); ctx.restore(); }
      for (const k of [-1, 1]) L(ctx, [[k*0.2, -2.7 + bob], [k*0.7 + sin(time*1.4 + k)*0.1, -2.5 + bob, k*0.9 + sin(time*1.2 + k*2)*0.18, -1.9 + bob]], '#dfe4f4', 0.05); });
    put(ctx, zRobe(S), S, 0, bob); put(ctx, zHead(S), S, 0, -2.52 + bob);
    const bk = -1.48 + bob + sin(time*1.6)*0.035;
    scaled(ctx, S, () => { for (const k of [-1, 1]) { L(ctx, [[k*0.44, -2.04 + bob], [k*0.86, -1.6 + bob, k*0.56, bk + 0.14]], '#04061a', 0.29); L(ctx, [[k*0.44, -2.04 + bob], [k*0.86, -1.6 + bob, k*0.56, bk + 0.14]], '#26346c', 0.24); L(ctx, [[k*0.66, bk + 0.02], [k*0.56, bk + 0.22]], '#e2b04a', 0.045); } });
    put(ctx, zBook(S), S, 0, bk, sin(time*0.9)*0.03);
    scaled(ctx, S, () => { for (const k of [-1, 1]) { O(ctx, k*0.48, bk + 0.09, 0.085, 0.085, '#f4ded0', '#5a3c58', 0.018); for (let i = 0; i < 3; i++) L(ctx, [[k*0.48, bk + 0.05 + i*0.045], [k*0.37, bk + 0.05 + i*0.05]], '#f4ded0', 0.038); }
      for (let i = 0; i < 4; i++) { const a = time*0.3 + i*PI/2, x = cos(a)*1.45, y = -1.25 + bob + sin(a)*0.55; ctx.save(); ctx.translate(x, y); ctx.rotate(sin(time + i)*0.3 - 0.2);
          F(ctx, [[-0.2, -0.13], [0.2, -0.13], [0.2, 0.13], [-0.2, 0.13]], '#f4e8c8', '#8a7450', 0.016); for (const xx of [-0.22, 0.22]) { L(ctx, [[xx, -0.17], [xx, 0.17]], '#6a4a2a', 0.075); L(ctx, [[xx, -0.17], [xx, 0.17]], '#c89858', 0.04); } for (let j = -1; j <= 1; j++) glyph(ctx, j*0.1, 0, 0.042, i*3 + j + 40, '#4a3a68'); ctx.restore(); } });
    glow(ctx, S, 0, bk, 0.45, '255,225,150', 0.55 + 0.3*sin(time*2.2)); glow(ctx, S, 0, -2.625 + bob, 0.18, '120,220,255', 0.9);
    motes(ctx, S, time, '210,220,255', 22, 1.8, 3.2, 0.016, 0.11);
  };

  // ═══════════ their attacks ═══════════
  const burst = (ctx, G, p, hp, c, r) => impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), r*G.sc, c);
  const mouthShut = (ctx, x, y, r, gap, al) => { for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = al; const base = y + s*(r*0.55 + gap); ctx.fillStyle = '#7a1c20'; ctx.beginPath(); ctx.moveTo(x - r, base); ctx.quadraticCurveTo(x, base + s*r*0.6, x + r, base); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fbf2d8'; for (let i = 0; i < 7; i++) { const tx = x - r*0.84 + i*r*0.28; ctx.beginPath(); ctx.moveTo(tx - r*0.11, base); ctx.lineTo(tx, base - s*r*(0.36 + (i % 2)*0.18)); ctx.lineTo(tx + r*0.11, base); ctx.closePath(); ctx.fill(); } ctx.restore(); } };
  Q.define('h_grimoire', { c: '255,140,80', move: 'slam',
    a(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 6; i++) { const d = i*0.028, k = eIn(seg(p, d, hp + d*0.6)); if (k <= 0 || k >= 1) continue; const x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) + sin(PI*k)*(i - 2.5)*56*s; lit(ctx, () => glowDot(ctx, x, y, 30*s, this.c, 0.45)); page(ctx, x, y, 14*s, p*14 + i, p*22 + i*1.3); }
      burst(ctx, G, p, hp, this.c, 74); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.14)*fade(p, 0.72), shut = eIn(seg(p, hp*0.45, hp));
      sigil(ctx, G.tx, G.floorY, 150*s*eOut(seg(p, 0, hp)), p*2, this.c, al); mouthShut(ctx, G.tx, G.ty, 120*s, lerp(130, -52, shut)*s, al);
      burst(ctx, G, p, hp, this.c, 165); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 230*s, this.c, fade(p, 0.62));
      for (let i = 0; i < 16; i++) { const t = seg(p, hp, 1); if (t <= 0) break; const a = i*TAU/16, d = eOut(t)*240*s; page(ctx, G.tx + cos(a)*d, G.ty + sin(a)*d*0.7 + t*t*60*s, 10*s, i + p*9, p*18 + i, 1 - t); } } });
  const blob = (ctx, x, y, r, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#161048'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a78f0'; ctx.lineWidth = r*0.16; ctx.stroke(); ctx.fillStyle = 'rgba(200,190,255,0.7)'; ctx.beginPath(); ctx.arc(x - r*0.3, y - r*0.32, r*0.22, 0, TAU); ctx.fill(); ctx.restore(); };
  const splash = (ctx, x, y, t, r, n) => { if (t <= 0 || t >= 1) return; for (let i = 0; i < n; i++) { const a = -PI + (i + 0.5)/n*PI, d = r*eOut(t)*(0.6 + (i % 3)*0.25); blob(ctx, x + cos(a)*d, y + sin(a)*d + r*t*t*0.9, r*0.11*(1 - t*0.6), 1 - t); } };
  Q.define('h_inkwyrm', { c: '140,120,255', move: 'dash',
    a(ctx, G, p, hp){ const s = G.sc, k = seg(p, 0.02, hp); if (k < 1) for (let i = 4; i >= 0; i--) { const q = Math.max(0, k - i*0.055), x = lerp(G.sx, G.tx, q), y = lerp(G.sy, G.ty, q) - sin(PI*q)*90*s; blob(ctx, x, y, (24 - i*3.6)*s, 1 - i*0.14); }
      splash(ctx, G.tx, G.ty, seg(p, hp, 0.9), 110*s, 11); burst(ctx, G, p, hp, this.c, 66); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.14)*fade(p, 0.7), up = eOut(seg(p, hp*0.55, hp + 0.08))*(1 - seg(p, 0.7, 0.98));
      ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = '#120c38'; ctx.beginPath(); ctx.ellipse(G.tx, G.floorY, 170*s*eOut(seg(p, 0, hp*0.6)), 30*s*eOut(seg(p, 0, hp*0.6)), 0, 0, TAU); ctx.fill(); ctx.restore();
      for (let j = -2; j <= 2; j++) { const h = (230 - Math.abs(j)*55)*s*up, x = G.tx + j*52*s; if (h <= 0) continue; ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = '#1a1254'; ctx.strokeStyle = '#8a78f0'; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.moveTo(x - 30*s, G.floorY); ctx.quadraticCurveTo(x - 10*s, G.floorY - h*0.5, x + sin(p*20 + j)*16*s, G.floorY - h); ctx.quadraticCurveTo(x + 16*s, G.floorY - h*0.45, x + 30*s, G.floorY); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); blob(ctx, x + sin(p*20 + j)*16*s, G.floorY - h - 12*s, 11*s, al); }
      splash(ctx, G.tx, G.ty, seg(p, hp, 0.98), 190*s, 17); burst(ctx, G, p, hp, this.c, 160); } });
  const keyShape = (ctx, x, y, len, a, al) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = al; ctx.strokeStyle = '#f0cc68'; ctx.lineCap = 'round'; ctx.lineWidth = len*0.11; ctx.beginPath(); ctx.moveTo(-len*0.5, 0); ctx.lineTo(len*0.5, 0); ctx.moveTo(len*0.46, 0); ctx.lineTo(len*0.46, len*0.2); ctx.moveTo(len*0.28, 0); ctx.lineTo(len*0.28, len*0.15); ctx.stroke(); ctx.beginPath(); ctx.arc(-len*0.66, 0, len*0.16, 0, TAU); ctx.stroke(); ctx.restore(); };
  const ring = (ctx, x, y, r, c, w, a) => { if (r <= 0 || a <= 0) return; lit(ctx, () => { ctx.strokeStyle = rgb(c, a); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }); };
  Q.define('h_hush', { c: '150,235,220', move: 'cast',
    a(ctx, G, p, hp, n){ const s = G.sc; for (let i = 0; i < 3; i++) { const t = seg(p, i*0.05, hp + i*0.02); if (t > 0 && t < 1) ring(ctx, G.tx, G.ty, lerp(170, 12, eIn(t))*s, this.c, (3 + i*2)*s, 0.4 + t*0.5); }
      const k = eIn(seg(p, 0.06, hp)); if (k < 1) for (let i = 0; i < 3; i++) { const an = -PI/2 + (i - 1)*0.9 + (n % 2 ? 0.45 : -0.45), d = lerp(230, 20, k)*s; keyShape(ctx, G.tx + cos(an)*d, G.ty + sin(an)*d, 46*s, an + PI, seg(p, 0, 0.1)); }
      burst(ctx, G, p, hp, this.c, 78); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.12)*fade(p, 0.68), k = eIn(seg(p, hp*0.3, hp));
      ctx.save(); ctx.fillStyle = `rgba(0,10,16,${0.45*al})`; ctx.fillRect(-20, -20, G.W + 40, G.H + 40); ctx.restore();
      sigil(ctx, G.tx, G.floorY, 160*s*eOut(seg(p, 0, hp)), -p*2, this.c, al);
      for (let i = 0; i < 8; i++) { const an = i*TAU/8 + p*2.6*(1 - k), d = lerp(220, 26, k)*s; if (p < hp + 0.12) keyShape(ctx, G.tx + cos(an)*d, G.ty + sin(an)*d*0.85, 56*s, an + PI, al); }
      for (let i = 0; i < 3; i++) ring(ctx, G.tx, G.ty, eOut(seg(p, hp + i*0.07, hp + 0.34 + i*0.07))*(150 + i*80)*s, this.c, (8 - i*2)*s, 1 - seg(p, hp + i*0.07, hp + 0.34 + i*0.07));
      burst(ctx, G, p, hp, this.c, 165); } });
  const dart = (ctx, x, y, s, a, al) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = al; for (const [pts, col] of [[[[s, 0], [-s, -s*0.62], [-s*0.55, 0]], '#fffdf4'], [[[s, 0], [-s, s*0.62], [-s*0.55, 0]], '#d8cfc2']]) { ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#7a6a78'; ctx.lineWidth = s*0.06; ctx.stroke(); } ctx.restore(); };
  Q.define('h_foldling', { c: '255,240,205', move: 'cast',
    a(ctx, G, p, hp, n){ const s = G.sc; for (let i = 0; i < 7; i++) { const d = i*0.018, k = eIn(seg(p, d, hp + d)); if (k <= 0 || k >= 1) continue; const lift = ((i % 2 ? 1 : -1)*(30 + i*16))*s, x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) + sin(PI*k)*lift, an = Math.atan2(G.ty - G.sy + cos(PI*k)*PI*lift, G.tx - G.sx); lit(ctx, () => glowDot(ctx, x, y, 22*s, this.c, 0.4)); dart(ctx, x, y, 22*s, an, 1); }
      burst(ctx, G, p, hp, this.c, 68); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.12)*fade(p, 0.72), k = eIn(seg(p, hp*0.4, hp));
      sigil(ctx, G.tx, G.floorY, 165*s*eOut(seg(p, 0, hp)), p*2.2, this.c, al);
      if (p < hp + 0.1) { const y = lerp(G.ty - 420*s, G.ty - 40*s, k); lit(ctx, () => glowDot(ctx, G.tx, y, 110*s, this.c, al*0.7)); dart(ctx, G.tx, y, 110*s, PI/2, al); }
      for (let i = 0; i < 22; i++) { const t = seg(p, hp, 1); if (t <= 0) break; const a = i*2.39, d = eOut(t)*(120 + (i % 5)*42)*s; dart(ctx, G.tx + cos(a)*d, G.ty + sin(a)*d*0.75 + t*t*80*s, (9 + i % 3*4)*s, a + p*6, 1 - t); }
      const u = sin(PI*seg(p, hp, 0.94)); pillar(ctx, G.tx, G.floorY, 92*s*u, this.c, u); burst(ctx, G, p, hp, this.c, 165); } });
  const planet = (ctx, x, y, r, col) => { lit(ctx, () => glowDot(ctx, x, y, r*2.4, '255,220,150', 0.35)); const g = ctx.createRadialGradient(x - r*0.35, y - r*0.35, r*0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, '#1a1040'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  Q.define('h_orrery', { c: '255,205,110', move: 'cast',
    a(ctx, G, p, hp){ const s = G.sc; ['#ff8a4a', '#6ab8ff', '#c08aff'].forEach((col, i) => { const k = eIn(seg(p, i*0.045, hp + i*0.03)); if (k <= 0 || k >= 1) return; const sp = k*9 + i*2.1, x = lerp(G.sx, G.tx, k) + cos(sp)*70*s*(1 - k), y = lerp(G.sy, G.ty, k) + sin(sp)*70*s*(1 - k); planet(ctx, x, y, (20 - i*3)*s, col); });
      burst(ctx, G, p, hp, this.c, 74); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.12)*fade(p, 0.72), r = 135*s*eOut(seg(p, 0, hp*0.5));
      ring(ctx, G.tx, G.ty, r, this.c, 6*s, al); ring(ctx, G.tx, G.ty, r*0.82, this.c, 2*s, al*0.8);
      lit(ctx, () => { ctx.strokeStyle = rgb(this.c, al); ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i*TAU/12; ctx.lineWidth = 4*s; ctx.beginPath(); ctx.moveTo(G.tx + cos(a)*r*0.84, G.ty + sin(a)*r*0.84); ctx.lineTo(G.tx + cos(a)*r*0.98, G.ty + sin(a)*r*0.98); ctx.stroke(); }
        const t = eIn(seg(p, 0.08, hp)); for (const [turns, len, w] of [[3, 0.92, 4], [1, 0.62, 9]]) { const a = -PI/2 + t*TAU*turns; ctx.lineWidth = w*s; ctx.beginPath(); ctx.moveTo(G.tx, G.ty); ctx.lineTo(G.tx + cos(a)*r*len, G.ty + sin(a)*r*len); ctx.stroke(); } });
      const m = eIn(seg(p, hp*0.55, hp)); if (m > 0 && m < 1) planet(ctx, lerp(G.tx + 260*s, G.tx, m), lerp(G.ty - 340*s, G.ty, m), 52*s, '#ffb040');
      const u = sin(PI*seg(p, hp, 0.95)); pillar(ctx, G.tx, G.floorY, 100*s*u, this.c, u); burst(ctx, G, p, hp, this.c, 175); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 250*s, this.c, fade(p, 0.62)); } });
  const blade = (ctx, x, y, len, a, al, s) => { lit(ctx, () => { path(ctx, [[x - cos(a)*len, y - sin(a)*len], [x, y]], '190,205,255', 12*s, al*0.5); path(ctx, [[x - cos(a)*len*0.7, y - sin(a)*len*0.7], [x, y]], '255,255,255', 4*s, al); }); };
  const seal = (ctx, x, y, r, spin, al) => { if (r <= 0 || al <= 0) return; lit(ctx, () => { ctx.strokeStyle = rgb('255,220,140', al); ctx.lineWidth = r*0.07; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= 7; i++) { const a = spin + i*3*TAU/7; ctx[i ? 'lineTo' : 'moveTo'](x + cos(a)*r*0.9, y + sin(a)*r*0.9); } ctx.stroke(); ctx.lineWidth = r*0.05; ctx.beginPath(); ctx.arc(x, y, r*0.28, 0, TAU); ctx.stroke(); }); };
  Q.define('h_raziel', { c: '190,205,255', move: 'cast',
    a(ctx, G, p, hp, n){ const s = G.sc, k = eIn(seg(p, 0.05, hp)), al = fade(p, 0.55);
      for (let i = 0; i < 4; i++) { const a = PI/2 + (i - 1.5)*0.5 + (n % 2 ? 0.2 : -0.2), d = lerp(280, 0, k)*s; blade(ctx, G.tx - cos(a)*d, G.ty - sin(a)*d, 110*s, a, al, s); }
      seal(ctx, G.tx, G.ty, 62*s*eOut(seg(p, hp - 0.06, hp + 0.12)), p*4, fade(p, 0.5)*seg(p, hp - 0.06, hp)); burst(ctx, G, p, hp, this.c, 74); },
    b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.12)*fade(p, 0.72), open = eOut(seg(p, 0.02, hp*0.6)), by = G.ty - 250*s;
      ctx.save(); ctx.globalAlpha = al; for (const k of [-1, 1]) { ctx.save(); ctx.translate(G.tx, by); ctx.scale(k*Math.max(0.05, open), 1); ctx.fillStyle = '#2a1e48'; ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 4*s; ctx.beginPath(); ctx.moveTo(0, -46*s); ctx.quadraticCurveTo(70*s, -78*s, 150*s, -50*s); ctx.lineTo(150*s, 46*s); ctx.quadraticCurveTo(70*s, 20*s, 0, 52*s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f4ead0'; ctx.beginPath(); ctx.moveTo(4*s, -36*s); ctx.quadraticCurveTo(70*s, -66*s, 138*s, -40*s); ctx.lineTo(138*s, 34*s); ctx.quadraticCurveTo(70*s, 10*s, 4*s, 40*s); ctx.closePath(); ctx.fill(); for (let i = 0; i < 8; i++) glyph(ctx, (26 + (i % 4)*30)*s, (-24 + Math.floor(i/4)*30)*s, 9*s, i + 60 + k, '#4a3a68'); ctx.restore(); } ctx.restore();
      sigil(ctx, G.tx, G.floorY, 170*s*eOut(seg(p, 0, hp)), p*1.8, this.c, al);
      const f = seg(p, hp*0.7, hp); if (f > 0) for (let i = -2; i <= 2; i++) { const u = f*(1 - seg(p, hp + 0.2, 0.92)); lit(ctx, () => path(ctx, [[G.tx + i*24*s, by + 20*s], [G.tx + i*66*s*f, lerp(by + 20*s, G.floorY, f)]], i % 2 ? '255,225,150' : this.c, (16 - Math.abs(i)*4)*s, u*0.85)); }
      seal(ctx, G.tx, G.ty, 130*s*eOut(seg(p, hp, hp + 0.18)), p*3, seg(p, hp - 0.02, hp + 0.02)*(1 - seg(p, hp + 0.12, hp + 0.4))); burst(ctx, G, p, hp, this.c, 170); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 240*s, this.c, fade(p, 0.62)); } });
})();
