// v2.19.0 — Map 4 attacks: every Heaven foe strikes its own way instead of the zigzag beam.
// Each foe has a normal strike `a` and a bigger one `b` (every 4th attack, sometimes on a crit).
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a)*t;
  const seg = (p, a, b) => clamp((p - a)/(b - a));            // 0 → 1 while p goes a → b
  const eIn = t => t*t*t, eOut = t => 1 - (1 - t)*(1 - t)*(1 - t);
  const rnd = i => { const v = Math.sin(i*127.1 + 3.7)*43758.5453; return v - Math.floor(v); };
  const rgb = (c, a) => `rgba(${c},${clamp(a)})`;
  const fade = (p, from = 0.6) => 1 - seg(p, from, 1);

  // ── drawing kit (screen space; no shadowBlur, glow = wide faint strokes) ──
  const add = (ctx, f) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const poly = (ctx, pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); } };
  const path = (ctx, pts, c, w, a) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [k, al, col] of [[3.4, 0.22, c], [1.6, 0.6, c], [0.55, 0.95, '255,255,255']]) { ctx.strokeStyle = rgb(col, al*a); ctx.lineWidth = w*k; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } };
  const glowDot = (ctx, x, y, r, c, a) => { if (r <= 0 || a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgb('255,255,255', a)); g.addColorStop(0.35, rgb(c, a*0.75)); g.addColorStop(1, rgb(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r*2, r*2); };
  // a blade trail: an arc that is thin at the old end and wide at the new one
  function crescent(ctx, x, y, r, a0, a1, w, c, a){ if (a <= 0 || Math.abs(a1 - a0) < 0.02) return;
    const N = 18, band = (rk, wk, col, al) => { const o = [], n = []; for (let i = 0; i <= N; i++) { const t = i/N, an = lerp(a0, a1, t), ww = w*wk*Math.pow(t, 0.8)*(t > 0.93 ? (1 - t)/0.07 : 1);
        o.push([x + Math.cos(an)*r*rk, y + Math.sin(an)*r*rk]); n.push([x + Math.cos(an)*(r*rk - ww), y + Math.sin(an)*(r*rk - ww)]); } poly(ctx, o.concat(n.reverse()), rgb(col, al)); };
    add(ctx, () => { band(1.06, 1.25, c, 0.3*a); band(1, 0.8, c, 0.65*a); band(1, 0.28, '255,255,255', 0.9*a); }); }
  function impact(ctx, x, y, t, r, c){ if (t <= 0 || t >= 1) return; const a = 1 - t, e = eOut(t);
    add(ctx, () => { glowDot(ctx, x, y, r*(0.6 + e*0.7), c, a*0.95);
      ctx.strokeStyle = rgb(c, a); ctx.lineWidth = r*0.1*a + 1; ctx.beginPath(); ctx.arc(x, y, r*(0.25 + e), 0, TAU); ctx.stroke();
      for (let i = 0; i < 10; i++) { const an = i/10*TAU + rnd(i)*0.5, l = r*(0.7 + rnd(i + 9)*0.9), r0 = l*e*0.8, r1 = l*(0.3 + e); poly(ctx, [[x + Math.cos(an)*r0, y + Math.sin(an)*r0], [x + Math.cos(an - 0.06)*(r0 + r1)/2, y + Math.sin(an - 0.06)*(r0 + r1)/2], [x + Math.cos(an)*r1, y + Math.sin(an)*r1], [x + Math.cos(an + 0.06)*(r0 + r1)/2, y + Math.sin(an + 0.06)*(r0 + r1)/2]], rgb('255,255,255', a*0.9)); } }); }
  function cracks(ctx, x, y, grow, r, c, a){ if (a <= 0 || grow <= 0) return; add(ctx, () => { for (let i = 0; i < 9; i++) { const an = i/9*TAU + rnd(i + 3)*0.55, L = r*(0.55 + rnd(i + 17)*0.6)*grow, pts = [[x, y]];
        for (let k = 1; k <= 4; k++) { const j = (rnd(i*7 + k) - 0.5)*0.5; pts.push([x + Math.cos(an + j)*L*k/4, y + Math.sin(an + j)*L*k/4*0.3]); } path(ctx, pts, c, 3*(r/150) + 0.6, a); } }); }
  function pillar(ctx, x, floor, w, c, a){ if (a <= 0 || w <= 0) return; add(ctx, () => { const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, rgb(c, 0)); g.addColorStop(0.32, rgb(c, a*0.45)); g.addColorStop(0.5, rgb('255,255,255', a*0.85)); g.addColorStop(0.68, rgb(c, a*0.45)); g.addColorStop(1, rgb(c, 0));
      ctx.fillStyle = g; ctx.fillRect(x - w, 0, w*2, floor); ctx.fillStyle = rgb(c, a*0.5); ctx.beginPath(); ctx.ellipse(x, floor, w*1.3, w*0.34, 0, 0, TAU); ctx.fill(); }); }
  function motes(ctx, x, y, t, n, r, c, sz, up = 0){ if (t <= 0 || t >= 1) return; add(ctx, () => { for (let i = 0; i < n; i++) { const an = rnd(i + 40)*TAU, d = r*eOut(t)*(0.35 + rnd(i + 71)*0.9); glowDot(ctx, x + Math.cos(an)*d, y + Math.sin(an)*d*0.75 - up*t + t*t*r*0.35, sz*(1 - t*0.6)*(0.6 + rnd(i)), c, 1 - t); } }); }
  function debris(ctx, x, y, t, n, r, sc, col){ if (t <= 0 || t >= 1) return; for (let i = 0; i < n; i++) { const dx = (rnd(i + 5) - 0.5)*2*r*eOut(t), dy = -Math.sin(PI*t)*(40 + rnd(i + 11)*90)*sc + rnd(i)*10*sc, s = (4 + rnd(i + 23)*7)*sc*(1 - t*0.4), an = t*6*(rnd(i + 31) - 0.5);
      ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(an); ctx.globalAlpha = 1 - seg(t, 0.7, 1); poly(ctx, [[-s, -s*0.4], [-s*0.2, -s], [s, -s*0.3], [s*0.5, s*0.8], [-s*0.6, s*0.6]], col, '#3c382e', 1.5); ctx.restore(); } }

  // ── weapons: drawn along +x, hilt at 0, length L ──
  const PAL = { gold: ['#fff6c8', '#f0c448', '#a8701c', '#3a2408'], steel: ['#ffffff', '#c6d4f2', '#6c7cb0', '#1c2448'], stone: ['#f4f1e6', '#bfbbae', '#7c786c', '#302c24'], red: ['#ffe0c8', '#ff8a4a', '#a82a18', '#38080a'], white: ['#ffffff', '#dceaff', '#8ea6e0', '#2a3866'], crimson: ['#fff0f0', '#d8d0dc', '#8a7a90', '#2a1830'] };
  const metal = (ctx, h, p) => { const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, p[0]); g.addColorStop(0.45, p[1]); g.addColorStop(0.55, p[2]); g.addColorStop(1, p[1]); return g; };
  function sword(ctx, L, W, p, glow, a = 1){ ctx.save(); ctx.globalAlpha *= a;
    if (glow) add(ctx, () => poly(ctx, [[L*0.02, -W*1.3], [L*0.86, -W*1.15], [L*1.1, 0], [L*0.86, W*1.15], [L*0.02, W*1.3]], rgb(glow, 0.3)));
    poly(ctx, [[0, -W*0.6], [L*0.82, -W*0.5], [L, 0], [L*0.82, W*0.5], [0, W*0.6]], metal(ctx, W*0.6, p), p[3], Math.max(1.5, W*0.1));
    poly(ctx, [[L*0.05, -W*0.09], [L*0.8, -W*0.05], [L*0.86, 0], [L*0.8, W*0.05], [L*0.05, W*0.09]], 'rgba(255,255,255,0.65)');
    poly(ctx, [[-L*0.035, -W*1.5], [L*0.025, -W*1.15], [L*0.05, 0], [L*0.025, W*1.15], [-L*0.035, W*1.5], [-L*0.02, 0]], metal(ctx, W*1.4, PAL.gold), PAL.gold[3], Math.max(1.5, W*0.09));
    poly(ctx, [[-L*0.2, -W*0.22], [-L*0.02, -W*0.24], [-L*0.02, W*0.24], [-L*0.2, W*0.22]], '#4a2a1a', p[3], 1.5);
    ctx.fillStyle = PAL.gold[1]; ctx.strokeStyle = PAL.gold[3]; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-L*0.22, 0, W*0.34, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  function halberd(ctx, L, sc, a){ ctx.save(); ctx.globalAlpha *= a; const w = 4.5*sc;
    poly(ctx, [[-L*0.25, -w], [L*0.92, -w], [L*0.92, w], [-L*0.25, w]], '#8a5a2c', '#2c1606', 1.5);
    poly(ctx, [[L*0.62, -w], [L*0.6, -L*0.2], [L*0.76, -L*0.26], [L*0.92, -L*0.19], [L*0.82, -w*2]], metal(ctx, L*0.2, PAL.steel), PAL.steel[3], 2);   // axe
    poly(ctx, [[L*0.72, w], [L*0.78, L*0.12], [L*0.84, w]], metal(ctx, L*0.1, PAL.steel), PAL.steel[3], 2);
    poly(ctx, [[L*0.9, -w*1.8], [L*1.14, 0], [L*0.9, w*1.8]], metal(ctx, w*1.8, PAL.steel), PAL.steel[3], 2);
    for (const x of [0.6, 0.86]) poly(ctx, [[L*x, -w*1.6], [L*(x + 0.04), -w*1.6], [L*(x + 0.04), w*1.6], [L*x, w*1.6]], PAL.gold[1], PAL.gold[3], 1); ctx.restore(); }
  function spear(ctx, L, sc, a, fire){ ctx.save(); ctx.globalAlpha *= a; const w = 3.6*sc;
    if (fire) add(ctx, () => { poly(ctx, [[-L*0.55, 0], [L*0.3, -w*3.2], [L*1.08, 0], [L*0.3, w*3.2]], rgb('255,90,20', 0.42)); poly(ctx, [[-L*0.2, 0], [L*0.6, -w*1.8], [L*1.06, 0], [L*0.6, w*1.8]], rgb('255,210,120', 0.55)); });
    poly(ctx, [[0, -w], [L*0.82, -w], [L*0.82, w], [0, w]], '#6a3a14', '#2a1204', 1.5);
    poly(ctx, [[L*0.8, -w*1.4], [L*0.88, -w*3], [L*1.1, 0], [L*0.88, w*3], [L*0.8, w*1.4]], metal(ctx, w*3, PAL.red), PAL.red[3], 2);
    poly(ctx, [[L*0.76, -w*1.8], [L*0.82, -w*1.8], [L*0.82, w*1.8], [L*0.76, w*1.8]], PAL.gold[1], PAL.gold[3], 1); ctx.restore(); }
  function note(ctx, x, y, s, c, a){ add(ctx, () => { ctx.fillStyle = rgb(c, a); ctx.strokeStyle = rgb(c, a); ctx.lineWidth = s*0.16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(x, y, s*0.34, s*0.25, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + s*0.3, y - s*0.05); ctx.lineTo(x + s*0.3, y - s*1.05); ctx.quadraticCurveTo(x + s*0.85, y - s*0.75, x + s*0.62, y - s*0.35); ctx.stroke(); }); }
  function letter(ctx, x, y, s, an, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= a; poly(ctx, [[-s, -s*0.65], [s, -s*0.65], [s, s*0.65], [-s, s*0.65]], '#fff6dc', '#8a6a30', 1.5);
    ctx.strokeStyle = '#b09050'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s, -s*0.65); ctx.lineTo(0, s*0.08); ctx.lineTo(s, -s*0.65); ctx.stroke(); ctx.fillStyle = '#c0283a'; ctx.beginPath(); ctx.arc(0, s*0.1, s*0.22, 0, TAU); ctx.fill(); ctx.restore(); }
  function feather(ctx, x, y, L, an, c, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); add(ctx, () => { poly(ctx, [[-L, 0], [-L*0.4, -L*0.17], [L*0.45, 0], [-L*0.4, L*0.17]], rgb(c, a*0.35)); poly(ctx, [[-L*0.75, 0], [-L*0.3, -L*0.09], [L*0.5, 0], [-L*0.3, L*0.09]], rgb('255,255,255', a*0.95)); }); ctx.restore(); }
  function sigil(ctx, x, y, r, t, c, a){ if (a <= 0 || r <= 0) return; add(ctx, () => { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32); ctx.strokeStyle = rgb(c, a); ctx.lineWidth = 3;
      for (const k of [1, 0.82, 0.42]) { ctx.beginPath(); ctx.arc(0, 0, r*k, 0, TAU); ctx.stroke(); }
      ctx.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const an = t + i*TAU/6; ctx.beginPath(); ctx.moveTo(Math.cos(an)*r*0.82, Math.sin(an)*r*0.82); ctx.lineTo(Math.cos(an + TAU/3)*r*0.82, Math.sin(an + TAU/3)*r*0.82); ctx.stroke(); }
      for (let i = 0; i < 18; i++) { const an = -t*1.4 + i*TAU/18; ctx.save(); ctx.translate(Math.cos(an)*r*0.91, Math.sin(an)*r*0.91); ctx.rotate(an); glyph(ctx, i, r*0.055); ctx.restore(); } ctx.restore(); }); }
  function glyph(ctx, i, s){ ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s*(rnd(i) - 0.3), -s*0.2); ctx.lineTo(-s*0.6, s*(rnd(i + 2) - 0.2)); ctx.moveTo(s*(rnd(i + 4) - 0.5), -s); ctx.lineTo(s*(rnd(i + 6) - 0.5), s); ctx.moveTo(-s*0.7, s); ctx.lineTo(s, s*(0.4 + rnd(i + 8)*0.6)); ctx.stroke(); }
  function bolt(ctx, x0, y0, x1, y1, c, a, seed, w){ const pts = [[x0, y0]]; for (let i = 1; i < 9; i++) pts.push([lerp(x0, x1, i/9) + (rnd(seed + i) - 0.5)*60, lerp(y0, y1, i/9) + (rnd(seed + i + 20) - 0.5)*16]); pts.push([x1, y1]);
    add(ctx, () => { path(ctx, pts, c, w, a); const [mx, my] = pts[4]; path(ctx, [[mx, my], [mx + (rnd(seed + 50) - 0.5)*120, my + 40], [mx + (rnd(seed + 60) - 0.5)*150, my + 95]], c, w*0.5, a*0.8); }); }

  // a swung weapon: it pivots to the right of the player and sweeps through them (dir 1 = from above, -1 = from below)
  function swing(ctx, G, p, hp, L, dir, c, weapon){ const s = G.sc, px = G.tx + L*0.56, py = G.ty - 6*s*dir;
    const from = PI + dir*1.75, to = PI - dir*0.85, k = eIn(seg(p, hp*0.35, hp*1.45)), an = lerp(from, to, k), al = seg(p, 0, hp*0.35)*fade(p, 0.62);
    crescent(ctx, px, py, L*0.98, from, an, L*0.34, c, al*(k > 0 ? 1 : 0)*(1 - seg(p, hp*1.6, 0.92)));
    ctx.save(); ctx.translate(px, py); ctx.rotate(an); weapon(al); ctx.restore(); }
  // a sword that drops point-first from above and sticks in the floor
  function drop(ctx, G, p, hp, x, L, W, pal, c){ const k = eIn(seg(p, 0.02, hp)), tipY = lerp(G.floorY - 330*G.sc, G.floorY + 6*G.sc, k), al = seg(p, 0, hp*0.5)*fade(p, 0.68);
    add(ctx, () => { const g = ctx.createLinearGradient(0, tipY - L*1.9, 0, tipY - L*0.4); g.addColorStop(0, rgb(c, 0)); g.addColorStop(1, rgb(c, 0.55*al*(1 - seg(p, hp, hp + 0.2)))); ctx.fillStyle = g; ctx.fillRect(x - W*0.9, tipY - L*1.9, W*1.8, L*1.5); });
    ctx.save(); ctx.translate(x, tipY - L); ctx.rotate(PI/2); sword(ctx, L, W, pal, c, al); ctx.restore(); }

  // ══════════ the foes ══════════ (p = 0..1 of the move, hp = the moment it lands, n = attack number)
  const FOE = {
    // ── Holy City monsters ──
    hm_sentinel: { c: '150,190,255', move: 'dash',
      a(ctx, G, p, hp, n){ const L = 170*G.sc; swing(ctx, G, p, hp, L, n % 2 ? 1 : -1, this.c, al => halberd(ctx, L, G.sc, al)); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 62*G.sc, this.c); },
      b(ctx, G, p, hp){ const k = eIn(seg(p, 0.02, hp)), x = lerp(G.sx, G.tx + 26*G.sc, k), y = lerp(G.sy, G.ty, k), R_ = 52*G.sc, al = fade(p, 0.55);
        add(ctx, () => { for (let i = 1; i < 5; i++) glowDot(ctx, x + i*34*G.sc*(1 - seg(p, hp, 1)), y, R_*(1 - i*0.16), this.c, al*0.35); });
        ctx.save(); ctx.translate(x, y); ctx.globalAlpha = al; poly(ctx, [[-R_*0.8, -R_], [R_*0.8, -R_], [R_*0.75, R_*0.2], [0, R_*1.2], [-R_*0.75, R_*0.2]], metal(ctx, R_, PAL.steel), PAL.gold[1], 6*G.sc);
        ctx.fillStyle = PAL.gold[0]; for (let i = 0; i < 8; i++) { const an = i*TAU/8; poly(ctx, [[Math.cos(an - 0.2)*R_*0.18, Math.sin(an - 0.2)*R_*0.18], [Math.cos(an)*R_*0.52, Math.sin(an)*R_*0.52], [Math.cos(an + 0.2)*R_*0.18, Math.sin(an + 0.2)*R_*0.18]], PAL.gold[0]); } glowDot(ctx, 0, 0, R_*0.26, '255,220,120', 0.9); ctx.restore();
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 110*G.sc, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 16, 150*G.sc, this.c, 6*G.sc); } },
    hm_lantern: { c: '255,150,50', move: 'cast',
      orb(ctx, G, p, hp, from, to, arc, r){ const k = seg(p, 0.02, hp), al = 1 - seg(p, hp, hp + 0.04);
        add(ctx, () => { for (let i = 9; i >= 0; i--) { const t = clamp(k - i*0.045), x = lerp(from[0], to[0], t), y = lerp(from[1], to[1], t) - Math.sin(PI*t)*arc; glowDot(ctx, x, y + (rnd(i + p*40) - 0.5)*6, r*(1 - i*0.085), i ? '255,90,20' : this.c, al*(1 - i*0.08)); } }); },
      burst(ctx, G, p, hp, x, y, r){ const t = seg(p, hp, hp + 0.5); impact(ctx, x, y, t, r, this.c); if (t > 0 && t < 1) add(ctx, () => { for (let i = 0; i < 9; i++) { const fx = x + (rnd(i + 2) - 0.5)*r*1.6, h = r*(0.7 + rnd(i + 8))*(1 - t); glowDot(ctx, fx, y + r*0.4 - h - eOut(t)*r*0.6, r*0.3*(1 - t), i % 2 ? '255,80,10' : '255,200,80', 1 - t); } }); motes(ctx, x, y, seg(p, hp, 1), 10, r*1.5, this.c, 4*G.sc, 50*G.sc); },
      a(ctx, G, p, hp){ this.orb(ctx, G, p, hp, [G.sx, G.sy], [G.tx, G.ty], 90*G.sc, 26*G.sc); this.burst(ctx, G, p, hp, G.tx, G.ty, 68*G.sc); },
      b(ctx, G, p, hp){ for (const [dy, arc] of [[-30, 190], [0, 40], [24, -60]]) this.orb(ctx, G, p, hp, [G.sx, G.sy], [G.tx, G.ty + dy*G.sc], arc*G.sc, 30*G.sc);
        const t = seg(p, hp, 0.95), al = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 62*G.sc*(0.5 + al*0.5), '255,120,30', al*0.9); this.burst(ctx, G, p, hp, G.tx, G.ty, 120*G.sc); } },
    hm_statue: { c: '130,205,255', move: 'slam',
      a(ctx, G, p, hp){ const s = G.sc; drop(ctx, G, p, hp, G.tx + 4*s, 170*s, 20*s, PAL.stone, this.c); impact(ctx, G.tx, G.ty + 20*s, seg(p, hp, hp + 0.4), 66*s, this.c);
        cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 110*s, this.c, fade(p, 0.55)); debris(ctx, G.tx, G.floorY, seg(p, hp, 1), 8, 100*s, s, '#c8c4b6'); },
      b(ctx, G, p, hp, n){ const s = G.sc; drop(ctx, G, p, hp, G.tx + 6*s, 300*s, 36*s, PAL.stone, this.c); impact(ctx, G.tx, G.floorY - 30*s, seg(p, hp, hp + 0.5), 140*s, this.c);
        cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.25)), 250*s, this.c, fade(p, 0.6)); debris(ctx, G.tx, G.floorY, seg(p, hp, 1), 18, 200*s, s, '#c8c4b6');
        const t = seg(p, hp, hp + 0.3); if (t > 0 && t < 1) for (const k of [-1, 1]) bolt(ctx, G.tx + k*130*s, G.floorY - 250*s, G.tx + k*40*s, G.floorY, this.c, 1 - t, n*9 + k + Math.floor(p*30), 3.4*s); } },
    hm_wisp: { c: '110,220,255', move: 'cast',
      a(ctx, G, p, hp){ const s = G.sc, dx = G.tx - G.sx, dy = G.ty - G.sy, an = Math.atan2(dy, dx);
        add(ctx, () => { for (let i = 0; i < 4; i++) { const k = seg(p, i*0.06, hp + i*0.09); if (k <= 0 || k >= 1) continue; const x = G.sx + dx*k, y = G.sy + dy*k; for (const [w, a] of [[9, 0.25], [3, 0.95]]) { ctx.strokeStyle = rgb(this.c, a*(1 - k*0.4)); ctx.lineWidth = w*s; ctx.beginPath(); ctx.arc(x - Math.cos(an)*26*s, y - Math.sin(an)*26*s, (26 + k*46)*s, an - 0.95, an + 0.95); ctx.stroke(); } } });
        for (let i = 0; i < 4; i++) { const k = seg(p, i*0.07, hp + 0.1 + i*0.08); if (k > 0 && k < 1) note(ctx, G.sx + dx*k, G.sy + dy*k + Math.sin(k*9 + i*2)*34*s, 22*s, i % 2 ? '210,245,255' : this.c, 1 - seg(k, 0.8, 1)); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 60*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, al = fade(p, 0.6);
        add(ctx, () => { for (let i = 0; i < 4; i++) { const k = (seg(p, 0, 1)*1.7 + i*0.25) % 1; ctx.strokeStyle = rgb(this.c, (1 - k)*al); ctx.lineWidth = 4*s; ctx.beginPath(); ctx.ellipse(G.tx, G.floorY, (20 + k*170)*s, (6 + k*50)*s, 0, 0, TAU); ctx.stroke(); } });
        const t = seg(p, hp, 0.92), up = Math.sin(PI*t); if (up > 0) add(ctx, () => { const h = 260*s*up; for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 12; k++) pts.push([G.tx + Math.sin(k*0.7 + p*16 + i*2.1)*(34 - k*1.6)*s, G.floorY - h*k/12]); path(ctx, pts, this.c, 5*s, up*0.85); } });
        for (let i = 0; i < 9; i++) { const k = seg(p, 0.05 + i*0.03, 0.7 + i*0.03); if (k > 0 && k < 1) note(ctx, G.tx + Math.sin(i*2.4 + k*5)*(40 + i*9)*s, G.floorY - 20*s - eOut(k)*230*s, 22*s, i % 2 ? '210,245,255' : this.c, 1 - k); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 105*s, this.c); } },
    he_paladin: { c: '255,200,70', move: 'dash',
      a(ctx, G, p, hp, n){ const L = 190*G.sc; swing(ctx, G, p, hp, L, n % 2 ? 1 : -1, this.c, al => sword(ctx, L, 17*G.sc, PAL.gold, this.c, al)); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 70*G.sc, this.c); },
      b(ctx, G, p, hp){ const s = G.sc; for (const [k, d] of [[1, 0], [-1, 0.08]]) { const t = seg(p, hp - 0.1 + d, hp + 0.08 + d), al = 1 - seg(p, hp + 0.2 + d, 0.9), mid = -PI*0.75*k; if (t > 0) crescent(ctx, G.tx + 118*s, G.ty + 118*s*k, 168*s, mid - 0.9*k, mid - 0.9*k + 1.8*k*eOut(t), 52*s, this.c, al); }
        const t = seg(p, hp, 0.9); pillar(ctx, G.tx, G.floorY, 74*s*Math.sin(PI*t), this.c, Math.sin(PI*t)); drop(ctx, G, p, hp + 0.08, G.tx, 250*s, 30*s, PAL.gold, this.c);
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 125*s, this.c); motes(ctx, G.tx, G.floorY - 30*s, seg(p, hp, 1), 18, 160*s, this.c, 6*s, 90*s); } },
    he_griffin: { c: '255,225,90', move: 'dash',
      claws(ctx, G, p, hp, dir, size, c){ const s = G.sc, t = eOut(seg(p, hp*0.45, hp*1.35)), al = fade(p, 0.5); if (t <= 0) return;
        for (let i = -1; i <= 1; i++) crescent(ctx, G.tx + dir*size*0.62*s + i*24*s*dir, G.ty - size*0.62*s + i*18*s, size*s, PI/2 - dir*0.15, PI/2 - dir*0.15 + dir*lerp(0, 1.55, t), 18*s*size/110, c, al); },
      a(ctx, G, p, hp, n){ this.claws(ctx, G, p, hp, n % 2 ? 1 : -1, 135, this.c); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.4), 62*G.sc, this.c); },
      b(ctx, G, p, hp, n){ const s = G.sc; this.claws(ctx, G, p, hp*0.75, 1, 165, this.c); this.claws(ctx, G, p, hp, -1, 165, '255,170,60');
        const t = seg(p, hp, hp + 0.32); if (t > 0 && t < 1) { for (let i = 0; i < 3; i++) bolt(ctx, G.tx + (i - 1)*90*s, 0, G.tx + (i - 1)*24*s, G.floorY, this.c, 1 - t, n*13 + i*31 + Math.floor(p*36), (i === 1 ? 5.5 : 3)*s); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 130*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 180*s, this.c, fade(p, 0.55)); } },
    // ── the gate: Exiled Archangel ──
    archexile: { c: '170,205,255', move: 'cast',
      a(ctx, G, p, hp, n){ const s = G.sc; for (let i = 0; i < 7; i++) { const d = i*0.022, k = eIn(seg(p, d, hp + d)), x0 = G.sx + (rnd(i + n) - 0.3)*90*s, y0 = G.sy + (rnd(i + n + 9) - 0.6)*150*s, x1 = G.tx + (rnd(i + 14) - 0.5)*34*s, y1 = G.ty + (rnd(i + 19) - 0.5)*90*s;
          if (k > 0) feather(ctx, lerp(x0, x1, k), lerp(y0, y1, k), 40*s, Math.atan2(y1 - y0, x1 - x0), this.c, fade(p, 0.55)); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 58*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, al = fade(p, 0.55); for (const [k, d] of [[1, 0], [-1, 0.07]]) { const t = eOut(seg(p, hp - 0.14 + d, hp + d)); if (t > 0) add(ctx, () => path(ctx, [[G.tx - 170*s, G.ty - 150*s*k], [G.tx - 170*s + 340*s*t, G.ty - 150*s*k + 300*s*k*t]], this.c, 13*s*(1 - seg(p, hp + 0.2, 1)*0.8), al)); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 125*s, this.c); for (let i = 0; i < 20; i++) { const t = seg(p, hp, 1); if (t > 0 && t < 1) { const an = i/20*TAU + rnd(i), d = eOut(t)*(70 + rnd(i + 3)*140)*s; feather(ctx, G.tx + Math.cos(an)*d, G.ty + Math.sin(an)*d*0.7 + t*t*60*s, 22*s, an + t*3, this.c, 1 - t); } } } },
    // ── Heaven's Threshold (v2.20) ──
    hm_ram: { c: '150,200,255', move: 'dash',
      a(ctx, G, p, hp, n){ const s = G.sc, al = Math.sin(PI*seg(p, 0, hp*1.8)); if (al > 0) add(ctx, () => { for (let i = 0; i < 6; i++) { const x = lerp(G.sx, G.tx + 50*s, eOut(seg(p, 0, hp*1.2))) + rnd(i)*80*s, y = G.ty + (rnd(i + 4) - 0.5)*110*s; glowDot(ctx, x, y, (20 - i*2)*s, '255,255,255', al*0.6); } });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 68*s, this.c); const t = seg(p, hp, hp + 0.24); if (t > 0 && t < 1) bolt(ctx, G.tx + (n % 2 ? 40 : -40)*s, G.ty - 150*s, G.tx, G.ty, this.c, 1 - t, n*7 + Math.floor(p*30), 3*s); },
      b(ctx, G, p, hp, n){ const s = G.sc, al = seg(p, 0, 0.16)*fade(p, 0.66), cy = G.ty - 190*s;
        ctx.save(); ctx.globalAlpha = al*0.95; for (const [dx, dy, r] of [[-60, 6, 34], [-24, -10, 44], [18, -4, 40], [56, 8, 32], [0, 14, 42]]) { ctx.fillStyle = '#9aa6d8'; ctx.beginPath(); ctx.arc(G.tx + dx*s, cy + dy*s, r*s, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8eeff'; ctx.beginPath(); ctx.arc(G.tx + dx*s, cy + (dy - 8)*s, r*0.72*s, 0, TAU); ctx.fill(); } ctx.restore();
        for (let i = 0; i < 3; i++) { const t = seg(p, hp + i*0.07, hp + 0.26 + i*0.07); if (t > 0 && t < 1) bolt(ctx, G.tx + (i - 1)*44*s, cy + 20*s, G.tx + (i - 1)*30*s, G.floorY, this.c, 1 - t, n*11 + i*23 + Math.floor(p*36), 4*s); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 112*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 140*s, this.c, fade(p, 0.55)); } },
    hm_dewling: { c: '110,215,255', move: 'cast',
      drip(ctx, x, y, r, an, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= a; ctx.fillStyle = '#c4f0ff'; ctx.strokeStyle = '#2a80c8'; ctx.lineWidth = Math.max(1, r*0.14); ctx.beginPath(); ctx.moveTo(-r*2.1, 0); ctx.quadraticCurveTo(-r*0.4, -r, 0, -r); ctx.arc(0, 0, r, -PI/2, PI/2); ctx.quadraticCurveTo(-r*0.4, r, -r*2.1, 0); ctx.fill(); ctx.stroke(); ctx.restore(); },
      splash(ctx, G, p, hp, r){ const t = seg(p, hp, hp + 0.45); impact(ctx, G.tx, G.ty, t, r, this.c); if (t > 0 && t < 1) for (let i = 0; i < 12; i++) { const an = -PI + i/11*PI, d = r*eOut(t)*(0.8 + rnd(i)*0.8), x = G.tx + Math.cos(an)*d, y = G.ty + Math.sin(an)*d + t*t*r*1.6; this.drip(ctx, x, y, r*0.09*(1 - t*0.5), Math.atan2(Math.sin(an) + t*2.2, Math.cos(an)), 1 - t); } },
      a(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 4; i++) { const k = seg(p, i*0.05, hp + i*0.05); if (k <= 0 || k >= 1) continue; const lift = (90 - i*34)*s, x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) - Math.sin(PI*k)*lift, an = Math.atan2(G.ty - G.sy - Math.cos(PI*k)*PI*lift, G.tx - G.sx); add(ctx, () => glowDot(ctx, x, y, 24*s, this.c, 0.6)); this.drip(ctx, x, y, 12*s, an, 1); }
        this.splash(ctx, G, p, hp, 66*s); },
      b(ctx, G, p, hp){ const s = G.sc, grow = eOut(seg(p, 0.02, hp)), al = 1 - seg(p, hp, hp + 0.06), r = 88*s*grow;
        if (al > 0 && r > 2) { const wob = Math.sin(p*40)*0.04; ctx.save(); ctx.translate(G.tx, G.ty); ctx.scale(1 + wob, 1 - wob); ctx.globalAlpha = al; const g = ctx.createRadialGradient(-r*0.3, -r*0.35, r*0.1, 0, 0, r); g.addColorStop(0, 'rgba(230,252,255,0.18)'); g.addColorStop(0.75, 'rgba(120,210,255,0.3)'); g.addColorStop(1, 'rgba(180,240,255,0.85)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#eaffff'; ctx.lineWidth = 4*s; ctx.beginPath(); ctx.arc(0, 0, r*0.78, -2.6, -1.5); ctx.stroke(); ctx.restore();
          for (let i = 0; i < 6; i++) { const an = i/6*TAU + p*9; this.drip(ctx, G.tx + Math.cos(an)*r*1.25, G.ty + Math.sin(an)*r*0.8, 8*s, an + PI/2, al); } }
        this.splash(ctx, G, p, hp, 125*s); const t = seg(p, hp, 0.95); if (t > 0 && t < 1) add(ctx, () => { for (let i = 0; i < 3; i++) { const k = (t*1.4 + i*0.28) % 1; ctx.strokeStyle = rgb(this.c, (1 - k)*(1 - t)); ctx.lineWidth = 4*s; ctx.beginPath(); ctx.ellipse(G.tx, G.floorY, (30 + k*190)*s, (9 + k*54)*s, 0, 0, TAU); ctx.stroke(); } }); } },
    hm_moth: { c: '255,215,130', move: 'cast',
      a(ctx, G, p, hp){ const s = G.sc; add(ctx, () => { for (let i = 0; i < 34; i++) { const k = seg(p, i*0.006, hp + i*0.008); if (k <= 0 || k >= 1) continue; const an = i*0.9 + k*9, R_ = 46*s*Math.sin(PI*k); glowDot(ctx, lerp(G.sx, G.tx, k) + Math.cos(an)*R_*0.4, lerp(G.sy, G.ty, k) + Math.sin(an)*R_, (5 + rnd(i)*8)*s, i % 3 ? this.c : '210,170,255', 0.95); } });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 62*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 14, 100*s, this.c, 5*s); },
      b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, hp*0.5)*fade(p, 0.62), k = eIn(seg(p, hp*0.3, hp));
        for (const [dx, dy] of [[-70, -100], [70, -100], [-44, 40], [44, 40]]) { const x = G.sx + dx*s, y = G.sy + dy*s; add(ctx, () => { glowDot(ctx, x, y, 26*s, this.c, al); if (k > 0) path(ctx, [[x, y], [lerp(x, G.tx, k), lerp(y, G.ty, k)]], dy < 0 ? this.c : '215,170,255', 7*s*(1 - seg(p, hp + 0.1, hp + 0.34)), al*(1 - seg(p, hp + 0.1, hp + 0.34))); }); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 115*s, this.c); sigil(ctx, G.tx, G.floorY, 150*s*eOut(seg(p, hp, hp + 0.3)), p*4, this.c, fade(p, 0.6));
        for (let i = 0; i < 26; i++) { const t = seg(p, hp + rnd(i)*0.1, 1); if (t > 0 && t < 1) add(ctx, () => glowDot(ctx, G.tx + (rnd(i + 2) - 0.5)*240*s + Math.sin(t*9 + i)*14*s, G.ty - 130*s + rnd(i + 6)*60*s + t*150*s, (4 + rnd(i + 8)*6)*s, i % 2 ? this.c : '215,170,255', 1 - t)); } } },
    hm_sapling: { c: '130,235,190', move: 'slam',
      blade(ctx, x, y, len, an, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= a; ctx.fillStyle = '#a8ecd4'; ctx.strokeStyle = '#1c6a58'; ctx.lineWidth = Math.max(1, len*0.06); ctx.beginPath(); ctx.moveTo(-len/2, 0); ctx.quadraticCurveTo(0, -len*0.38, len/2, 0); ctx.quadraticCurveTo(0, len*0.38, -len/2, 0); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-len*0.4, 0); ctx.lineTo(len*0.4, 0); ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); },
      a(ctx, G, p, hp, n){ const s = G.sc; for (let i = 0; i < 5; i++) { const k = seg(p, i*0.035, hp + i*0.045); if (k <= 0 || k >= 1) continue; const x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) + Math.sin(PI*k)*(i - 2)*46*s; add(ctx, () => glowDot(ctx, x, y, 20*s, this.c, 0.45)); this.blade(ctx, x, y, 30*s, k*13 + i + n, 1); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 62*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, up = eOut(seg(p, hp - 0.14, hp + 0.04))*(1 - seg(p, 0.7, 0.96));
        if (up > 0) for (let i = -2; i <= 2; i++) { const x = G.tx + i*48*s, h = (190 - Math.abs(i)*44)*s*up, lean = -i*26*s;
          for (const [w, col] of [[20, '#2c4a30'], [13, '#7a9c5c'], [4, '#c8e8a0']]) { ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = w*s*(1 - Math.abs(i)*0.14); ctx.beginPath(); ctx.moveTo(x, G.floorY + 6*s); ctx.quadraticCurveTo(x - lean*0.9, G.floorY - h*0.55, x + lean, G.floorY - h); ctx.stroke(); } this.blade(ctx, x + lean*0.5, G.floorY - h*0.62, 26*s, -0.6 + i, up); this.blade(ctx, x + lean, G.floorY - h, 30*s, -PI/2 + i*0.3, up); }
        cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp - 0.14, hp + 0.1)), 190*s, this.c, fade(p, 0.55)); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 105*s, this.c);
        for (let i = 0; i < 18; i++) { const t = seg(p, hp, 1); if (t > 0 && t < 1) { const an = i*0.7 + t*7, R_ = (40 + rnd(i)*110)*s; this.blade(ctx, G.tx + Math.cos(an)*R_, G.floorY - 20*s - t*(90 + rnd(i + 5)*140)*s + Math.sin(an)*R_*0.3, 18*s, an*1.6, 1 - t); } } } },
    he_stag: { c: '190,225,255', move: 'dash',
      a(ctx, G, p, hp, n){ const s = G.sc, t = eOut(seg(p, hp*0.5, hp*1.4)), al = fade(p, 0.5);
        if (t > 0) for (let i = 0; i < 3; i++) crescent(ctx, G.tx + (92 + i*6)*s, G.ty + (i - 1)*40*s, (110 + i*8)*s, PI*0.72, PI*0.72 + 1.7*t, (20 - i*3)*s, i === 1 ? '255,225,130' : this.c, al);
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 72*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 10, 110*s, '255,235,170', 5*s, 40*s); },
      b(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.04, hp)), y = lerp(G.ty - 270*s, G.ty - 30*s, k), al = seg(p, 0, 0.1)*(1 - seg(p, hp, hp + 0.12)), r = 38*s*(0.6 + k*0.6);
        if (al > 0) { add(ctx, () => { glowDot(ctx, G.tx, y, r*2.6, '255,205,100', al); glowDot(ctx, G.tx, y, r, '255,250,220', al); ctx.save(); ctx.translate(G.tx, y); ctx.rotate(p*5); for (let i = 0; i < 12; i++) { ctx.rotate(TAU/12); poly(ctx, [[-r*0.16, -r], [0, -r*(i % 2 ? 1.6 : 2.2)], [r*0.16, -r]], rgb('255,225,140', al*0.85)); } ctx.restore(); }); }
        const t = seg(p, hp, 0.92), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 80*s*up, '255,220,130', up); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 140*s, '255,225,140'); sigil(ctx, G.tx, G.floorY, 160*s*eOut(seg(p, hp, hp + 0.25)), p*3, this.c, fade(p, 0.6));
        motes(ctx, G.tx, G.ty, seg(p, hp, 1), 22, 190*s, this.c, 6*s, 70*s); } },
    he_keeper: { c: '255,225,140', move: 'cast',
      a(ctx, G, p, hp){ const s = G.sc, dx = G.tx - G.sx, dy = G.ty - G.sy, an = Math.atan2(dy, dx);
        add(ctx, () => { for (let i = 0; i < 5; i++) { const k = seg(p, i*0.045, hp + i*0.07); if (k <= 0 || k >= 1) continue; for (const [w, a] of [[10, 0.25], [3.2, 0.95]]) { ctx.strokeStyle = rgb(this.c, a*(1 - k*0.35)); ctx.lineWidth = w*s; ctx.beginPath(); ctx.arc(G.sx + dx*k - Math.cos(an)*30*s, G.sy + dy*k - Math.sin(an)*30*s, (30 + k*40)*s, an - 0.9, an + 0.9); ctx.stroke(); } } });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 66*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.02, hp)), lift = eOut(seg(p, hp + 0.22, 0.9)), y = lerp(G.floorY - 420*s, G.floorY - 180*s, k) - lift*60*s, al = seg(p, 0, hp*0.5)*fade(p, 0.66), w = 92*s;
        ctx.save(); ctx.translate(G.tx, y); ctx.globalAlpha = al; const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#8a5c14'); g.addColorStop(0.4, '#ffe79a'); g.addColorStop(0.62, '#e0ac3a'); g.addColorStop(1, '#7a5010'); ctx.fillStyle = g; ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 4*s;
        ctx.beginPath(); ctx.moveTo(-w*0.34, 0); ctx.lineTo(w*0.34, 0); ctx.bezierCurveTo(w*0.62, w*0.2, w*0.54, w*1.1, w, w*1.55); ctx.quadraticCurveTo(w*1.1, w*1.8, w*0.86, w*1.8); ctx.lineTo(-w*0.86, w*1.8); ctx.quadraticCurveTo(-w*1.1, w*1.8, -w, w*1.55); ctx.bezierCurveTo(-w*0.54, w*1.1, -w*0.62, w*0.2, -w*0.34, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 5*s; ctx.strokeStyle = '#7a5010'; for (const [yy, ww] of [[0.45, 0.52], [1.35, 0.78]]) { ctx.beginPath(); ctx.moveTo(-w*ww, w*yy); ctx.quadraticCurveTo(0, w*(yy + 0.16), w*ww, w*yy); ctx.stroke(); } ctx.restore();
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 120*s, this.c); const t = seg(p, hp, 0.96); if (t > 0 && t < 1) add(ctx, () => { for (let i = 0; i < 3; i++) { const q = (t*1.5 + i*0.3) % 1; ctx.strokeStyle = rgb(this.c, (1 - q)*(1 - t*0.6)); ctx.lineWidth = 7*s*(1 - q) + 1; ctx.beginPath(); ctx.ellipse(G.tx, G.floorY, (40 + q*260)*s, (12 + q*74)*s, 0, 0, TAU); ctx.stroke(); } }); } },
    // ── the guardian of the city bridge ──
    h_cherub: { c: '255,135,45', move: 'dash',
      flame(ctx, x, y, r, t, a){ if (a <= 0) return; add(ctx, () => { for (let i = 0; i < 5; i++) { const q = (t*3 + i*0.2) % 1; glowDot(ctx, x + Math.sin(i*4 + t*30)*r*0.4, y - q*r*1.8, r*(1 - q*0.7), i % 2 ? '255,80,20' : '255,180,60', a*(1 - q)); } }); },
      a(ctx, G, p, hp, n){ const s = G.sc, L = 260*s, dir = n % 2 ? 1 : -1; swing(ctx, G, p, hp, L, dir, this.c, al => { sword(ctx, L, 22*s, PAL.gold, this.c, al); for (let i = 1; i < 5; i++) this.flame(ctx, L*i/5, 0, 24*s, p + i*0.17, al*0.9); });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 90*s, this.c); for (let i = 0; i < 5; i++) { const t = seg(p, hp, 0.92); this.flame(ctx, G.tx + (i - 2)*34*s, G.ty + 60*s, 20*s*(1 - t), p + i*0.3, t > 0 ? 1 - t : 0); } },
      b(ctx, G, p, hp){ const s = G.sc, spin = seg(p, 0.02, 0.8), R_ = lerp(230, 96, eIn(seg(p, 0, hp)))*s, al = seg(p, 0, 0.14)*fade(p, 0.66), L = 120*s;
        for (let i = 0; i < 4; i++) { const an = i*TAU/4 + spin*11, x = G.tx + Math.cos(an)*R_, y = G.ty + Math.sin(an)*R_*0.72;
          crescent(ctx, G.tx, G.ty, R_*1.04, an - 1.05, an, 30*s, i % 2 ? this.c : '255,215,90', al*0.85);
          ctx.save(); ctx.translate(x, y); ctx.rotate(an + PI/2); ctx.translate(-L*0.5, 0); sword(ctx, L, 13*s, PAL.gold, this.c, al); ctx.restore(); this.flame(ctx, x, y, 22*s, p + i*0.25, al); }
        const t = seg(p, hp, 0.95), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 100*s*up, this.c, up); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 165*s, this.c);
        cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 260*s, this.c, fade(p, 0.6)); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 20, 210*s, '255,170,60', 7*s, 50*s); } },
    // ── Holy City bosses ──
    h_hermes: { c: '120,190,255', move: 'dash',
      streaks(ctx, G, p, hp){ const al = Math.sin(PI*seg(p, 0, hp*2)); if (al <= 0) return; add(ctx, () => { for (let i = 0; i < 9; i++) { const y = G.floorY - (20 + rnd(i + 3)*170)*G.sc, x = lerp(G.sx, G.tx + 60*G.sc, eOut(seg(p, 0, hp*1.3))) + rnd(i)*120*G.sc; ctx.fillStyle = rgb(this.c, al*0.55); ctx.fillRect(x, y, (90 + rnd(i + 7)*140)*G.sc, 2.5*G.sc); } }); },
      cut(ctx, G, p, at, an, len, c){ const t = eOut(seg(p, at, at + 0.14)), al = 1 - seg(p, at + 0.16, at + 0.48); if (t <= 0 || al <= 0) return; const dx = Math.cos(an)*len, dy = Math.sin(an)*len;
        add(ctx, () => path(ctx, [[G.tx - dx, G.ty - dy], [G.tx - dx + 2*dx*t, G.ty - dy + 2*dy*t]], c, 6*G.sc*(0.4 + al*0.6), al)); impact(ctx, G.tx, G.ty, seg(p, at + 0.08, at + 0.4), 40*G.sc, c); },
      a(ctx, G, p, hp, n){ this.streaks(ctx, G, p, hp); const o = (n % 3)*0.35; this.cut(ctx, G, p, hp - 0.08, -0.6 + o, 92*G.sc, this.c); this.cut(ctx, G, p, hp + 0.04, 0.75 + o, 92*G.sc, '140,255,200'); this.cut(ctx, G, p, hp + 0.16, -0.05 - o, 110*G.sc, '255,220,120'); },
      b(ctx, G, p, hp){ const s = G.sc; this.streaks(ctx, G, p, hp);
        for (let i = 0; i < 18; i++) { const k = seg(p, i*0.018, hp + i*0.022), x0 = G.sx + (rnd(i + 2) - 0.5)*160*s, y0 = G.sy + (rnd(i + 8) - 0.5)*220*s; if (k <= 0) continue; const an = i*2.4 + p*9, R_ = lerp(130, 24, eIn(seg(p, hp, 0.9)))*s;
          const x = k < 1 ? lerp(x0, G.tx + Math.cos(an)*R_, eOut(k)) : G.tx + Math.cos(an)*R_, y = k < 1 ? lerp(y0, G.ty + Math.sin(an)*R_*0.62, eOut(k)) : G.ty + Math.sin(an)*R_*0.62; letter(ctx, x, y, 14*s, an + 1.4, fade(p, 0.75)); }
        for (let i = 0; i < 6; i++) this.cut(ctx, G, p, hp + i*0.075, i*1.05 + 0.4, 130*s, i % 2 ? '140,255,200' : '255,220,120'); } },
    h_ares: { c: '255,90,40', move: 'dash',
      a(ctx, G, p, hp, n){ const s = G.sc, L = 230*s, k = eIn(seg(p, 0.02, hp)), y = G.ty + [0, -30, 26][n % 3]*s, x = lerp(G.sx + L, G.tx - 40*s + L, k) + seg(p, hp + 0.2, 1)*90*s;
        ctx.save(); ctx.translate(x, y); ctx.rotate(PI); spear(ctx, L, s, fade(p, 0.55), true); ctx.restore(); impact(ctx, G.tx, y, seg(p, hp, hp + 0.42), 72*s, this.c); motes(ctx, G.tx, y, seg(p, hp, 1), 12, 120*s, '255,160,60', 5*s, 40*s); },
      b(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 7; i++) { const x = G.tx + [-96, 84, -44, 40, 4, -130, 124][i]*s, at = hp - 0.1 + i*0.028, k = eIn(seg(p, at - 0.16, at)); if (k <= 0) continue; const an = PI/2 + (x - G.tx)/(520*s), L = (150 + rnd(i + 4)*60)*s, ty = G.floorY + 8*s, d = (1 - k)*360*s;
            ctx.save(); ctx.translate(x - Math.cos(an)*(L*1.05 + d), ty - Math.sin(an)*(L*1.05 + d)); ctx.rotate(an); spear(ctx, L, s, fade(p, 0.7), k < 1 || p < at + 0.2); ctx.restore(); impact(ctx, x, G.floorY, seg(p, at, at + 0.26), 36*s, this.c); }
        const t = seg(p, hp, 0.95); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 240*s, this.c, fade(p, 0.55)); pillar(ctx, G.tx, G.floorY, 58*s*Math.sin(PI*t), '255,80,20', Math.sin(PI*t)*0.8); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 120*s, this.c); } },
    h_metatron: { c: '140,180,255', move: 'cast',
      a(ctx, G, p, hp, n){ const s = G.sc, k = eOut(seg(p, 0.02, hp + 0.14)), al = fade(p, 0.55), flip = n % 2 ? 1 : -1, pts = [], N = 26;
        for (let i = 0; i <= N; i++) { const t = i/N*k; pts.push([G.tx + lerp(115, -105, t)*s + Math.sin(t*TAU*1.5)*26*s, G.ty + flip*(lerp(-95, 80, t)*s + Math.sin(t*TAU)*42*s)]); }
        if (k > 0) { add(ctx, () => path(ctx, pts, this.c, 7*s, al)); const [qx, qy] = pts[pts.length - 1]; add(ctx, () => glowDot(ctx, qx, qy, 22*s, this.c, al*(1 - seg(p, hp + 0.1, hp + 0.3)))); }
        for (let i = 0; i < 6; i++) { const t = seg(p, hp, 1); if (t > 0 && t < 1) add(ctx, () => { ctx.save(); ctx.translate(G.tx + (rnd(i + n) - 0.5)*170*s, G.ty + (rnd(i + n + 4) - 0.5)*130*s - t*40*s); ctx.strokeStyle = rgb('220,235,255', 1 - t); ctx.lineWidth = 2.2*s; glyph(ctx, i + n, 9*s); ctx.restore(); }); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 64*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, hp)*fade(p, 0.68); sigil(ctx, G.tx, G.floorY, (60 + 120*eOut(seg(p, 0, hp)))*s, p*4, this.c, al); sigil(ctx, G.tx, G.floorY - 230*s, 90*s*eOut(seg(p, 0.05, hp)), -p*5, '255,220,130', al);
        const t = seg(p, hp, 0.92), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 76*s*up, this.c, up*0.85);
        if (up > 0) add(ctx, () => { ctx.strokeStyle = rgb('255,255,255', up); ctx.lineWidth = 2.6*s; for (let i = 0; i < 16; i++) { ctx.save(); ctx.translate(G.tx + (rnd(i + 3) - 0.5)*100*s, G.floorY - ((rnd(i + 9) + t*1.4) % 1)*250*s); glyph(ctx, i, 10*s); ctx.restore(); } });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 115*s, this.c); } },
    h_inquisitor: { c: '255,70,90', move: 'cast',
      a(ctx, G, p, hp, n){ const s = G.sc, i = n % 5, x0 = G.sx + (i - 1)*44*s, y0 = G.sy - (110 - Math.abs(i - 2)*24)*s, x1 = G.tx + 6*s, y1 = G.ty, an = Math.atan2(y1 - y0, x1 - x0), L = 130*s;
        const turn = eOut(seg(p, 0, hp*0.45)), k = eIn(seg(p, hp*0.3, hp)), a = lerp(PI/2, an, turn), tipX = lerp(x0 + Math.cos(a)*L, x1, k), tipY = lerp(y0 + Math.sin(a)*L, y1, k), al = seg(p, 0, 0.08)*fade(p, 0.55);
        add(ctx, () => { if (k > 0 && k < 1) path(ctx, [[lerp(x0, tipX, 0.25), lerp(y0, tipY, 0.25)], [tipX - Math.cos(a)*L, tipY - Math.sin(a)*L]], this.c, 5*s, 0.8); });
        ctx.save(); ctx.translate(tipX - Math.cos(a)*L, tipY - Math.sin(a)*L); ctx.rotate(a); sword(ctx, L, 12*s, PAL.crimson, this.c, al); ctx.restore(); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 66*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc;
        for (let i = 0; i < 7; i++) { const an = -PI/2 + (i - 3)*0.44, at = hp - 0.06 + Math.abs(i - 3)*0.02, k = eIn(seg(p, at - 0.14, at)), al = seg(p, 0, 0.12)*fade(p, 0.66), d = lerp(235, 8, k)*s, L = 140*s;
          ctx.save(); ctx.translate(G.tx + Math.cos(an)*(d + L), G.ty + Math.sin(an)*(d + L)); ctx.rotate(an + PI); sword(ctx, L, 13*s, PAL.crimson, this.c, al); ctx.restore(); }
        const c = seg(p, hp - 0.1, hp + 0.12), R_ = lerp(210, 58, eIn(c))*s, al = seg(p, 0.05, 0.2)*fade(p, 0.66);
        ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = '#c8c0d8'; ctx.lineWidth = 3.5*s; for (let i = 0; i < 26; i++) { const a = i/26*TAU + p*2.5; ctx.save(); ctx.translate(G.tx + Math.cos(a)*R_, G.ty + Math.sin(a)*R_*0.36); ctx.rotate(a + PI/2 + (i % 2 ? 0.5 : -0.5)); ctx.beginPath(); ctx.ellipse(0, 0, 10*s, 5*s, 0, 0, TAU); ctx.stroke(); ctx.restore(); } ctx.restore();
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.45), 130*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 18, 170*s, this.c, 6*s); } },
    h_commander: { c: '255,195,60', move: 'dash',
      a(ctx, G, p, hp, n){ const L = 250*G.sc; swing(ctx, G, p, hp, L, n % 2 ? 1 : -1, this.c, al => sword(ctx, L, 22*G.sc, PAL.gold, this.c, al)); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 80*G.sc, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 10, 130*G.sc, this.c, 5*G.sc); },
      b(ctx, G, p, hp, n){ const s = G.sc, L = Math.min(430*s, G.floorY*0.86), t = seg(p, hp, 0.96), up = Math.sin(PI*t);
        sigil(ctx, G.tx, G.floorY, 170*s*eOut(seg(p, 0, hp)), p*3, this.c, seg(p, 0, hp)*fade(p, 0.66)); pillar(ctx, G.tx, G.floorY, 105*s*up, this.c, up);
        drop(ctx, G, p, hp, G.tx, L, 52*s, PAL.gold, this.c); impact(ctx, G.tx, G.floorY - 40*s, seg(p, hp, hp + 0.5), 190*s, this.c);
        cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 300*s, this.c, fade(p, 0.6)); debris(ctx, G.tx, G.floorY, seg(p, hp, 1), 14, 240*s, s, '#f4e8c0');
        const sw = seg(p, hp, hp + 0.3); if (sw > 0 && sw < 1) add(ctx, () => { ctx.strokeStyle = rgb(this.c, 1 - sw); ctx.lineWidth = 16*s*(1 - sw); ctx.beginPath(); ctx.ellipse(G.tx, G.floorY, eOut(sw)*430*s, eOut(sw)*100*s, 0, 0, TAU); ctx.stroke(); }); } },
    // ── the angel ranks of Heaven's Threshold (v2.21) ──
    h_principality: { c: '255,195,100', move: 'slam',
      staff(ctx, L, s, al){ ctx.save(); ctx.globalAlpha *= al; poly(ctx, [[-L*0.3, -5*s], [L*0.84, -5*s], [L*0.84, 5*s], [-L*0.3, 5*s]], '#a86a2c', '#2c1606', 1.5); add(ctx, () => glowDot(ctx, L*0.98, 0, 60*s, '255,180,80', 0.9));
        ctx.fillStyle = '#ffd070'; ctx.strokeStyle = '#6a2a08'; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.ellipse(L*0.98, 0, 27*s, 22*s, 0, 0, TAU); ctx.fill(); ctx.stroke(); for (const k of [-1, 1]) poly(ctx, [[L*0.98 + k*25*s, -9*s], [L*0.98 + k*34*s, -9*s], [L*0.98 + k*34*s, 9*s], [L*0.98 + k*25*s, 9*s]], PAL.gold[1], PAL.gold[3], 1.5); ctx.restore(); },
      tower(ctx, x, floor, h, w, al){ if (h <= 2 || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; poly(ctx, [[x - w, floor], [x - w, floor - h], [x + w, floor - h], [x + w, floor]], '#e8e4f4', '#3a3458', 2.5);
        poly(ctx, [[x - w*1.3, floor - h], [x, floor - h - w*1.6], [x + w*1.3, floor - h]], '#d8702c', '#3a1404', 2.5); ctx.fillStyle = '#ffd060'; ctx.fillRect(x - w*0.2, floor - h*0.78, w*0.4, w*0.6); ctx.fillRect(x - w*0.2, floor - h*0.44, w*0.4, w*0.6); ctx.restore(); },
      a(ctx, G, p, hp, n){ const s = G.sc, L = 190*s; swing(ctx, G, p, hp, L, n % 2 ? 1 : -1, this.c, al => this.staff(ctx, L, s, al)); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 72*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 14, 130*s, this.c, 6*s, 40*s); },
      b(ctx, G, p, hp){ const s = G.sc, up = eOut(seg(p, 0.02, hp*0.75))*(1 - seg(p, 0.76, 0.97));
        for (const [dx, h, w] of [[-175, 165, 24], [-112, 112, 18], [112, 112, 18], [175, 165, 24]]) this.tower(ctx, G.tx + dx*s, G.floorY, h*s*up, w*s, 1);
        const k = eIn(seg(p, hp*0.35, hp)), y = lerp(G.floorY - 430*s, G.floorY - 175*s, k), al = seg(p, hp*0.2, hp*0.55)*fade(p, 0.66), w = 78*s;
        if (al > 0) { ctx.save(); ctx.translate(G.tx, y); ctx.globalAlpha = al;                                   // the village gate comes down
          poly(ctx, [[-w, -20*s], [w, -20*s], [w*0.96, 90*s], [0, 175*s], [-w*0.96, 90*s]], metal(ctx, w, PAL.steel), PAL.gold[1], 7*s);
          ctx.fillStyle = '#fff2c0'; ctx.strokeStyle = PAL.gold[3]; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.moveTo(-w*0.46, 92*s); ctx.lineTo(-w*0.46, 40*s); ctx.quadraticCurveTo(-w*0.46, 6*s, 0, 6*s); ctx.quadraticCurveTo(w*0.46, 6*s, w*0.46, 40*s); ctx.lineTo(w*0.46, 92*s); ctx.closePath(); ctx.fill(); ctx.stroke();
          for (const x of [-0.22, 0, 0.22]) { ctx.beginPath(); ctx.moveTo(w*x, 12*s); ctx.lineTo(w*x, 92*s); ctx.stroke(); } ctx.restore(); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 130*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 230*s, this.c, fade(p, 0.58)); debris(ctx, G.tx, G.floorY, seg(p, hp, 1), 12, 190*s, s, '#d8d0e0'); } },
    h_virtue: { c: '130,240,200', move: 'cast',
      petal(ctx, x, y, len, an, col, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.strokeStyle = '#8a2a58'; ctx.lineWidth = Math.max(1, len*0.05); ctx.beginPath(); ctx.moveTo(-len/2, 0); ctx.quadraticCurveTo(0, -len*0.5, len/2, 0); ctx.quadraticCurveTo(0, len*0.5, -len/2, 0); ctx.fill(); ctx.stroke(); ctx.restore(); },
      bloom(ctx, x, y, r, rot, a, squash){ if (r <= 2 || a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, squash); for (let i = 0; i < 8; i++) { const an = rot + i/8*TAU; this.petal(ctx, Math.cos(an)*r*0.52, Math.sin(an)*r*0.52, r, an, i % 2 ? '#ffc4dc' : '#fff0f6', a); } add(ctx, () => glowDot(ctx, 0, 0, r*0.55, '255,230,130', a)); ctx.restore(); },
      a(ctx, G, p, hp, n){ const s = G.sc; for (let i = 0; i < 11; i++) { const k = seg(p, i*0.017, hp + i*0.02); if (k <= 0 || k >= 1) continue; const an = i*1.7 + k*7, R_ = 60*s*Math.sin(PI*k), x = lerp(G.sx, G.tx, k) + Math.cos(an)*R_*0.35, y = lerp(G.sy, G.ty, k) + Math.sin(an)*R_; add(ctx, () => glowDot(ctx, x, y, 17*s, this.c, 0.5)); this.petal(ctx, x, y, 26*s, an*1.4, i % 3 ? '#ffb8d4' : '#ffffff', 1); }
        const t = seg(p, hp, hp + 0.4); if (t > 0 && t < 1) this.bloom(ctx, G.tx, G.ty, 70*s*eOut(t), n, 1 - t, 1); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 62*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, al = fade(p, 0.66), open = eOut(seg(p, 0.02, hp)); this.bloom(ctx, G.tx, G.floorY, 190*s*open, p*1.6, al*0.95, 0.3);      // a great flower opens under you
        const up = eOut(seg(p, hp - 0.14, hp + 0.04))*(1 - seg(p, 0.72, 0.96));
        if (up > 0) for (const k of [-1, 1]) for (let j = 0; j < 2; j++) { const x = G.tx + k*(130 - j*52)*s, h = (230 - j*60)*s*up; for (const [w, col] of [[17, '#17503f'], [11, '#3c9c78'], [3.5, '#c8f4dc']]) { ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = w*s; ctx.beginPath(); ctx.moveTo(x, G.floorY + 4*s); ctx.bezierCurveTo(x + k*48*s, G.floorY - h*0.35, x - k*62*s, G.floorY - h*0.7, x - k*44*s, G.floorY - h); ctx.stroke(); } this.bloom(ctx, x - k*44*s, G.floorY - h, 30*s*up, p*3 + j, al, 1); }
        const t = seg(p, hp, 0.93), v_ = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 68*s*v_, this.c, v_*0.85); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.48), 120*s, this.c);
        for (let i = 0; i < 22; i++) { const q = seg(p, hp, 1); if (q > 0 && q < 1) { const an = i*0.83 + q*6, R_ = (40 + rnd(i)*150)*s; this.petal(ctx, G.tx + Math.cos(an)*R_, G.floorY - 20*s - q*(110 + rnd(i + 5)*170)*s + Math.sin(an)*R_*0.3, 19*s, an*1.5, i % 3 ? '#ffb8d4' : '#ffffff', 1 - q); } } } },
    h_dominion: { c: '180,145,255', move: 'cast',
      a(ctx, G, p, hp, n){ const s = G.sc; sigil(ctx, G.tx, G.ty - 205*s, 82*s*eOut(seg(p, 0, hp*0.8)), p*5, '255,215,120', seg(p, 0, hp*0.6)*fade(p, 0.55));
        const t = seg(p, hp - 0.04, hp + 0.3); if (t > 0 && t < 1) { bolt(ctx, G.tx + (n % 2 ? 30 : -30)*s, G.ty - 205*s, G.tx, G.ty, this.c, 1 - t, n*17 + Math.floor(p*32), 5*s); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 70*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 12, 120*s, '255,215,120', 5*s); },
      b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, hp*0.45)*fade(p, 0.66); sigil(ctx, G.tx, G.floorY, 185*s*eOut(seg(p, 0, hp)), p*3, this.c, al); sigil(ctx, G.tx, G.floorY - 320*s, 120*s*eOut(seg(p, 0, hp*0.7)), -p*4, '255,215,120', al);
        const k = eIn(seg(p, hp*0.28, hp)), y = lerp(G.floorY - 330*s, G.ty, k), r = 56*s, oa = al*(1 - seg(p, hp, hp + 0.08));
        if (oa > 0) { ctx.save(); ctx.translate(G.tx, y); ctx.globalAlpha = oa; add(ctx, () => glowDot(ctx, 0, 0, r*2.3, this.c, 0.8));                         // the world-orb falls
          const g = ctx.createRadialGradient(-r*0.3, -r*0.35, r*0.1, 0, 0, r); g.addColorStop(0, '#c8dcff'); g.addColorStop(0.6, '#3a62c0'); g.addColorStop(1, '#14206a'); ctx.fillStyle = g; ctx.strokeStyle = PAL.gold[1]; ctx.lineWidth = 5*s; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, 0, r, r*0.26, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, -r - 40*s); ctx.moveTo(-16*s, -r - 27*s); ctx.lineTo(16*s, -r - 27*s); ctx.lineWidth = 7*s; ctx.stroke(); ctx.restore(); }
        const t = seg(p, hp, 0.92), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 90*s*up, this.c, up);
        const t2 = seg(p, hp + 0.02, hp + 0.34); if (t2 > 0 && t2 < 1) for (const k2 of [-1, 1]) bolt(ctx, G.tx + k2*120*s, G.floorY - 320*s, G.tx + k2*150*s, G.floorY, this.c, 1 - t2, k2*31 + Math.floor(p*34), 4*s);
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 150*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.22)), 250*s, this.c, fade(p, 0.6)); } },
    h_power: { c: '255,110,40', move: 'dash',
      glaive(ctx, L, s, al){ ctx.save(); ctx.globalAlpha *= al; poly(ctx, [[-L*0.3, -5*s], [L*0.66, -5*s], [L*0.66, 5*s], [-L*0.3, 5*s]], '#6a3420', '#1a0a04', 1.5);
        add(ctx, () => poly(ctx, [[L*0.55, -26*s], [L*0.92, -40*s], [L*1.2, 2*s], [L*0.9, 28*s], [L*0.6, 14*s]], rgb('255,110,30', 0.4)));
        poly(ctx, [[L*0.64, -7*s], [L*0.7, -30*s], [L*0.9, -26*s], [L*1.14, 4*s], [L*0.9, 17*s], [L*0.66, 8*s]], metal(ctx, 30*s, PAL.steel), PAL.steel[3], 2.5); poly(ctx, [[L*0.7, -2*s], [L*1.04, 1*s], [L*0.7, 4*s]], '#ff9a40');
        poly(ctx, [[L*0.61, -12*s], [L*0.66, -12*s], [L*0.66, 12*s], [L*0.61, 12*s]], PAL.gold[1], PAL.gold[3], 1); ctx.restore(); },
      a(ctx, G, p, hp, n){ const s = G.sc, L = 215*s; swing(ctx, G, p, hp, L, n % 2 ? 1 : -1, this.c, al => this.glaive(ctx, L, s, al)); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 76*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 14, 140*s, '255,160,60', 6*s, 50*s); },
      b(ctx, G, p, hp){ const s = G.sc, al = fade(p, 0.68), wrap = eOut(seg(p, 0.02, hp*0.7)), pull = seg(p, hp*0.55, hp);
        for (let j = 0; j < 3; j++) { const rx = lerp(230, 74 - j*4, wrap)*s, y = G.ty + (j - 1)*(70 - pull*24)*s, N = 26, spin = p*6*(j % 2 ? -1 : 1);      // the chain binds you
          if (wrap <= 0) continue; ctx.save(); ctx.globalAlpha = al*Math.min(1, wrap*2); for (let i = 0; i < N; i++) { const an = i/N*TAU + spin; ctx.beginPath(); ctx.ellipse(G.tx + Math.cos(an)*rx, y + Math.sin(an)*rx*0.3, 11*s, 6*s, i % 2 ? an + PI/2 : an + 0.3, 0, TAU); ctx.strokeStyle = '#201e30'; ctx.lineWidth = 6*s; ctx.stroke(); ctx.strokeStyle = '#c8cce0'; ctx.lineWidth = 2.6*s; ctx.stroke(); } ctx.restore(); }
        const L = Math.min(330*s, G.floorY*0.7); drop(ctx, G, p, hp + 0.02, G.tx, L, 34*s, PAL.red, this.c);
        const t = seg(p, hp, 0.94), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 84*s*up, this.c, up*0.9); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 140*s, this.c);
        cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 240*s, this.c, fade(p, 0.58)); debris(ctx, G.tx, G.floorY, seg(p, hp, 1), 12, 200*s, s, '#c8a890'); } },
    // ── Heaven's Threshold, second set (v2.24) ──
    hm_sparrow: { c: '255,214,110', move: 'cast',
      a(ctx, G, p, hp, n){ const s = G.sc; for (let i = 0; i < 3; i++) { const d = i*0.035, k = eIn(seg(p, d, hp + d)); if (k <= 0 || k >= 1) continue; const x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty + (i - 1)*46*s, k) + Math.sin(PI*k)*(i - 1)*60*s; feather(ctx, x, y, 34*s, Math.atan2(G.ty - G.sy, G.tx - G.sx) + Math.sin(k*9 + i)*0.3, this.c, 1); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 54*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc; add(ctx, () => { for (let i = 0; i < 5; i++) { const k = seg(p, i*0.045, hp + i*0.06); if (k <= 0 || k >= 1) continue; const x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k); ctx.strokeStyle = rgb(this.c, 0.9*(1 - k*0.4)); ctx.lineWidth = 4*s; ctx.beginPath(); ctx.ellipse(x, y, (12 + k*34)*s, (20 + k*54)*s, 0, 0, TAU); ctx.stroke(); } });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 105*s, this.c); for (let i = 0; i < 16; i++) { const t = seg(p, hp + rnd(i)*0.12, 1); if (t > 0 && t < 1) feather(ctx, G.tx + (rnd(i + 2) - 0.5)*230*s + Math.sin(t*8 + i)*16*s, G.ty - 170*s + t*210*s, 22*s, PI/2 + Math.sin(t*7 + i)*0.8, this.c, 1 - t); } } },
    hm_cub: { c: '255,222,150', move: 'slam',
      a(ctx, G, p, hp, n){ const s = G.sc, t = eOut(seg(p, hp*0.55, hp*1.35)), al = fade(p, 0.5), dir = n % 2 ? 1 : -1; if (t > 0) for (let i = -1; i <= 1; i++) crescent(ctx, G.tx + dir*44*s + i*20*s*dir, G.ty - 52*s + i*15*s, 82*s, PI/2 - dir*0.15, PI/2 - dir*0.15 + dir*1.5*t, 13*s, this.c, al);
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.4), 56*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 7; i++) { const k = eIn(seg(p, i*0.02, hp + i*0.02)); if (k <= 0 || k >= 1) continue; const x = G.tx + (rnd(i) - 0.5)*190*s, y = lerp(G.floorY - 330*s, G.ty + (rnd(i + 5) - 0.3)*80*s, k), r = (13 + rnd(i + 9)*13)*s;
          ctx.save(); ctx.translate(x, y); ctx.rotate(p*5 + i); poly(ctx, [[-r, -r*0.4], [-r*0.2, -r], [r*0.9, -r*0.5], [r*0.7, r*0.7], [-r*0.5, r*0.9]], '#d8d4e4', '#4c4666', 2); ctx.restore(); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 112*s, this.c); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 180*s, this.c, fade(p, 0.55)); } },
    hm_koi: { c: '120,200,255', move: 'cast',
      a(ctx, G, p, hp){ const s = G.sc, D = FOE.hm_dewling; for (let i = 0; i < 6; i++) { const k = seg(p, i*0.028, hp + i*0.028); if (k <= 0 || k >= 1) continue; const x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) - Math.sin(PI*k)*70*s, an = Math.atan2(G.ty - G.sy - Math.cos(PI*k)*PI*70*s, G.tx - G.sx); D.drip(ctx, x, y, (11 - i)*s, an, 1); }
        D.splash.call(D, ctx, G, p, hp, 58*s); },
      b(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.04, hp)), al = seg(p, 0, 0.12)*(1 - seg(p, hp + 0.06, hp + 0.3)), x = lerp(G.sx, G.tx - 20*s, k);
        if (al > 0) for (let i = 0; i < 3; i++) crescent(ctx, x + i*34*s, G.floorY, (150 - i*30)*s, -0.1, -PI*0.86, (46 - i*10)*s, i === 1 ? '230,250,255' : this.c, al*(1 - i*0.2));
        FOE.hm_dewling.splash.call(FOE.hm_dewling, ctx, G, p, hp, 118*s); const t = seg(p, hp, 0.95), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 62*s*up, this.c, up*0.85); } },
    hm_puff: { c: '225,238,255', move: 'cast',
      seed(ctx, x, y, r, an, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= a; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, r*0.14); ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(0, 0); for (let k = -2; k <= 2; k++) { ctx.moveTo(0, 0); ctx.lineTo(Math.sin(k*0.55)*r, -Math.cos(k*0.55)*r); } ctx.stroke(); ctx.restore(); },
      a(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 12; i++) { const d = i*0.012, k = seg(p, d, hp + d); if (k <= 0 || k >= 1) continue; const an = i*1.7 + k*7, R_ = 56*s*Math.sin(PI*k), x = lerp(G.sx, G.tx, k) + Math.cos(an)*R_*0.5, y = lerp(G.sy, G.ty, k) + Math.sin(an)*R_; add(ctx, () => glowDot(ctx, x, y, 12*s, this.c, 0.7)); this.seed(ctx, x, y, 14*s, an, 1); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 58*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, al = seg(p, 0, 0.14)*fade(p, 0.62), close = eIn(seg(p, 0.02, hp)), burst = eOut(seg(p, hp, 1));
        for (let i = 0; i < 30; i++) { const an = i/30*TAU*3 + p*7, R_ = (lerp(230, 40, close) + burst*(120 + rnd(i)*130))*s; this.seed(ctx, G.tx + Math.cos(an)*R_, G.ty + Math.sin(an)*R_*0.7, (13 + rnd(i + 3)*8)*s, an + PI/2, al); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 112*s, this.c); motes(ctx, G.tx, G.ty, seg(p, hp, 1), 18, 170*s, this.c, 5*s, 30*s); } },
    he_guardian: { c: '150,200,255', move: 'slam',
      a(ctx, G, p, hp, n){ const s = G.sc, t = eOut(seg(p, hp*0.4, hp*1.1)), al = fade(p, 0.45), y = G.ty + ((n % 3) - 1)*36*s; if (t > 0) add(ctx, () => { path(ctx, [[G.tx + 210*s, y - 8*s], [lerp(G.tx + 210*s, G.tx - 70*s, t), y]], this.c, 10*s, al); poly(ctx, [[lerp(G.tx + 210*s, G.tx - 70*s, t) - 40*s, y], [lerp(G.tx + 210*s, G.tx - 70*s, t) + 6*s, y - 17*s], [lerp(G.tx + 210*s, G.tx - 70*s, t) + 6*s, y + 17*s]], rgb('255,240,190', al)); });
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 72*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, k = eIn(seg(p, 0.04, hp)), al = seg(p, 0, 0.1)*(1 - seg(p, hp + 0.12, hp + 0.3)), y = lerp(G.floorY - 450*s, G.floorY, k);
        for (const [dx, late] of [[-105, 0.08], [105, 0.04], [0, 0]]) { const q = eIn(seg(p, 0.04 + late, hp + late)), a2 = seg(p, late, late + 0.1)*(1 - seg(p, hp + 0.2, hp + 0.42)), yy = lerp(G.floorY - 470*s, G.floorY + 12*s, q);
          if (a2 > 0) add(ctx, () => { path(ctx, [[G.tx + dx*s, yy - 190*s], [G.tx + dx*s, yy - 34*s]], '255,215,110', 9*s, a2); poly(ctx, [[G.tx + dx*s, yy], [G.tx + dx*s - 20*s, yy - 42*s], [G.tx + dx*s + 20*s, yy - 42*s]], rgb('255,248,210', a2)); }); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 135*s, this.c); sigil(ctx, G.tx, G.floorY, 170*s*eOut(seg(p, hp, hp + 0.25)), p*3, '255,220,130', fade(p, 0.6)); cracks(ctx, G.tx, G.floorY, eOut(seg(p, hp, hp + 0.2)), 190*s, this.c, fade(p, 0.55)); } },
    he_peacock: { c: '185,215,255', move: 'cast',
      eyeFeather(ctx, x, y, r, an, a){ ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha *= a; for (const [dx, rx, ry, col] of [[-r*0.9, r*1.6, r*0.34, 'rgba(235,240,255,0.85)'], [0, r*0.75, r*0.56, '#f0c448'], [r*0.04, r*0.48, r*0.38, '#3a78e0'], [r*0.1, r*0.24, r*0.2, '#14206a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(dx, 0, rx, ry, 0, 0, TAU); ctx.fill(); } ctx.restore(); },
      a(ctx, G, p, hp){ const s = G.sc; for (let i = 0; i < 5; i++) { const d = i*0.025, k = eIn(seg(p, d, hp + d)); if (k <= 0 || k >= 1) continue; const lift = (i - 2)*78*s, x = lerp(G.sx, G.tx, k), y = lerp(G.sy, G.ty, k) + Math.sin(PI*k)*lift, an = Math.atan2(G.ty - G.sy + Math.cos(PI*k)*PI*lift, G.tx - G.sx); add(ctx, () => glowDot(ctx, x, y, 26*s, this.c, 0.55)); this.eyeFeather(ctx, x, y, 19*s, an, 1); }
        impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.42), 68*s, this.c); },
      b(ctx, G, p, hp){ const s = G.sc, grow = eOut(seg(p, 0.02, hp*0.8)), al = seg(p, 0, 0.14)*(1 - seg(p, hp + 0.1, hp + 0.34)), fire = eIn(seg(p, hp*0.55, hp));
        for (let i = 0; i < 9; i++) { const an = -PI + 0.18 + i*(PI - 0.36)/8, x = G.tx + Math.cos(an)*230*s*grow, y = G.ty + Math.sin(an)*200*s*grow; if (al <= 0) continue; this.eyeFeather(ctx, x, y, 24*s, an + PI, al); if (fire > 0) add(ctx, () => path(ctx, [[x, y], [lerp(x, G.tx, fire), lerp(y, G.ty, fire)]], i % 2 ? this.c : '255,225,150', 5*s, al)); }
        const t = seg(p, hp, 0.94), up = Math.sin(PI*t); pillar(ctx, G.tx, G.floorY, 88*s*up, this.c, up); impact(ctx, G.tx, G.ty, seg(p, hp, hp + 0.5), 140*s, this.c); sigil(ctx, G.tx, G.floorY, 160*s*eOut(seg(p, hp, hp + 0.25)), p*3, this.c, fade(p, 0.6));
        motes(ctx, G.tx, G.ty, seg(p, hp, 1), 20, 200*s, '255,240,200', 5*s, 50*s); } },
  };

  // ══════════ running an attack ══════════
  const has = id => !!FOE[id];
  // call once per frame, before anything is drawn: turns the foe's new beams into moves and holds the damage numbers until they land
  function frame(f, dt){
    const list = f.atks || (f.atks = []); let made = null;
    for (const b of f.beams) if (b.from === 'R' && !b.fa) { b.fa = 1; if (made) continue;
      const n = f.atkN = (f.atkN || 0) + 1, big = n % 4 === 0 || !!(b.crit && n - (f.atkBig || 0) > 2); if (big) f.atkBig = n;
      made = { n, big, t: 0, dur: big ? 0.8 : 0.48, hp: big ? 0.34 : 0.3 }; list.push(made); }
    if (made) for (const m of f.nums) if (m.side === 'L' && !m.fxd && m.wait === undefined) m.wait = made.dur*made.hp;
    for (const a of list) { a.t += dt; if (!a.shook && a.t >= a.dur*a.hp) { a.shook = 1; f.kb = a.big ? 1 : 0.5; if (a.big) f.shake = Math.max(f.shake || 0, 13); } }
    f.atks = list.filter(a => a.t < a.dur); f.kb = Math.max(0, (f.kb || 0) - dt*4);
  }
  // how the foe's body moves: offsets around its feet
  function motion(f, G){
    const a = f.atks && f.atks[f.atks.length - 1], m = { dx: 0, dy: 0, rot: 0, s: 1 }; if (!a) return m;
    const p = a.t/a.dur, kind = FOE[f.B.id].move, big = a.big ? 1.3 : 1;
    const k = p < a.hp ? eIn(p/a.hp) : 1 - eOut(seg(p, a.hp + 0.12, 1)), gap = G.rx - G.tx;
    if (kind === 'still') return m;   /* v2.30 rooted things do not move */
    if (kind === 'dash') { m.dx = -gap*0.27*big*k; m.rot = -0.055*k; m.dy = -Math.sin(PI*seg(p, 0, a.hp))*14*G.sc; }
    else if (kind === 'slam') { m.dx = -gap*0.14*big*k; m.dy = -Math.sin(PI*seg(p, 0, a.hp))*62*big*G.sc; m.s = 1 + 0.05*k; }
    else { const u = Math.sin(PI*seg(p, 0, 0.85)); m.dy = -u*20*big*G.sc; m.s = 1 + 0.055*big*u; m.dx = u*12*G.sc; }
    return m;
  }
  // behind the fighters: the room dims for a big move and the foe lights up
  function under(ctx, f, G){
    for (const a of f.atks || []) { const p = a.t/a.dur, F_ = FOE[f.B.id];
      if (a.big) { const d = seg(p, 0, 0.18)*(1 - seg(p, 0.7, 1)); ctx.fillStyle = `rgba(4,2,14,${0.5*d})`; ctx.fillRect(-20, -20, G.W + 40, G.H + 40); }
      const u = (1 - seg(p, a.hp, a.hp + 0.3))*seg(p, 0, a.hp*0.6); if (u > 0) add(ctx, () => { ctx.globalAlpha = u*(a.big ? 0.8 : 0.4); glowDot(ctx, G.rx, G.floorY - G.S*1.05, G.S*(a.big ? 1.7 : 1.15), F_.c, 0.75); }); }
  }
  function over(ctx, f, G){
    const F_ = FOE[f.B.id];
    for (const a of f.atks || []) { ctx.save(); (a.big ? F_.b : F_.a).call(F_, ctx, G, a.t/a.dur, a.hp, a.n); ctx.restore(); }
  }
  R.foeAtk = { has, frame, motion, under, over, get ids(){ return Object.keys(FOE); } };
  // v2.25 lets later files add foes with the same drawing kit
  R.foeKit = { TAU, PI, clamp, lerp, seg, eIn, eOut, rnd, rgb, fade, lit: add, poly, path, glowDot, crescent, impact, cracks, pillar, motes, sigil, define: (id, d) => { FOE[id] = d; } };
})();
