// GodK Bá Khí v2.10 — Demon King look (horns from Hall I, bigger with every Hall; tail + cape + stance after Avīci),
// Hell auras become BODY-WRAPPING FLAMES coloured by temperature (red → orange → gold → white → blue → violet → white-hot →
// cyan → nether violet → crimson lotus → black flame). Cosmic shapes are saved for World 2. Pets get aura tiers by level.
'use strict';
(() => {
  const TAU = Math.PI*2, hash = (i, k) => { const x = Math.sin(i*127.1 + k*311.7)*43758.5453; return x - Math.floor(x); };
  const glow = (ctx, x, y, r, c) => { if (r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  // ---------- Demon King stance: floats a little, one hand on the hip, the other raised palm-up holding fire, head slightly lowered ----------
  R.demonPose = (P, time) => { Object.assign(P, { lua: -0.55, lla: 0.95, rua: 1.95, rla: 2.55, lut: -0.22, lls: 0.08, rut: 0.14, rls: -0.12, head: 0.14, float: Math.max(P.float || 0, 22) + Math.sin(time*1.1)*4, bob: 0 }); };

  // cape + tail (drawn behind the body; the character faces right, so "behind" is −x)
  R.demonTail = (ctx, x, y, sc, P, time) => {
    const H = 62*sc, fy = y - (P.float || 0)*sc - (P.bob || 0)*sc, hipY = fy - H*0.46, neckY = fy - H*0.86;
    // tattered cape
    ctx.save(); const cg = ctx.createLinearGradient(0, neckY, 0, fy); cg.addColorStop(0, '#2a0608'); cg.addColorStop(1, '#0a0204'); ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(x - H*0.12, neckY + H*0.04); ctx.lineTo(x + H*0.1, neckY + H*0.04);
    const w = Math.sin(time*1.6)*H*0.05; ctx.quadraticCurveTo(x - H*0.05, hipY, x - H*0.3 + w, fy - H*0.02);
    for (let i = 0; i < 5; i++) ctx.lineTo(x - H*(0.3 - i*0.08) + w*(1 - i*0.2), fy - H*(i % 2 ? 0.1 : 0.0));
    ctx.quadraticCurveTo(x - H*0.2, hipY, x - H*0.12, neckY + H*0.04); ctx.fill(); ctx.strokeStyle = 'rgba(200,20,20,0.7)'; ctx.lineWidth = 1.5*sc; ctx.stroke(); ctx.restore();
    // tail: from the hip, sweeping back and up, ending in a spade
    const sw = Math.sin(time*1.8), p0 = [x - H*0.04, hipY + H*0.02], p1 = [x - H*0.45, hipY + H*0.25 + sw*H*0.05], p2 = [x - H*0.62 + sw*H*0.06, hipY - H*0.18], p3 = [x - H*0.5 + sw*H*0.1, hipY - H*0.38];
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 6*sc; ctx.beginPath(); ctx.moveTo(...p0); ctx.bezierCurveTo(...p1, ...p2, ...p3); ctx.stroke();
    ctx.strokeStyle = '#1a0a0c'; ctx.lineWidth = 3.4*sc; ctx.stroke();
    ctx.save(); ctx.translate(...p3); ctx.rotate(-0.6 + sw*0.25); ctx.fillStyle = '#1a0a0c'; ctx.strokeStyle = '#ff2a1a'; ctx.lineWidth = 1.2*sc;
    ctx.beginPath(); ctx.moveTo(0, -H*0.09); ctx.quadraticCurveTo(H*0.07, -H*0.02, H*0.05, H*0.03); ctx.lineTo(0, 0); ctx.lineTo(-H*0.05, H*0.03); ctx.quadraticCurveTo(-H*0.07, -H*0.02, 0, -H*0.09); ctx.fill(); ctx.stroke(); ctx.restore();
    glow(ctx, p3[0], p3[1], H*0.08, 'rgba(255,40,20,0.6)'); ctx.restore(); };

  // horns: lv 1..11 → longer, curlier; glowing crimson tips from lv 5; a second smaller pair from lv 8
  const horn = (ctx, bx, by, len, dir, curl, w, glowOn) => {
    const tip = [bx + dir*len*0.55, by - len*(0.95 - curl*0.25)], c1 = [bx + dir*len*0.05, by - len*0.55], c2 = [bx + dir*len*(0.6 + curl*0.2), by - len*0.75];
    const g = ctx.createLinearGradient(bx, by, tip[0], tip[1]); g.addColorStop(0, '#1a1416'); g.addColorStop(0.65, '#3a1a1a'); g.addColorStop(1, glowOn ? '#ff3a1a' : '#8a6a5a'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(bx - dir*w, by); ctx.bezierCurveTo(c1[0] - dir*w*0.8, c1[1], c2[0] - dir*w*0.3, c2[1], tip[0], tip[1]); ctx.bezierCurveTo(c2[0] + dir*w*0.6, c2[1] + w, c1[0] + dir*w*1.2, c1[1] + w, bx + dir*w, by); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; for (let i = 1; i < 4; i++) { const t = i/4, rx = bx + (tip[0] - bx)*t*0.8, ry = by + (tip[1] - by)*t*0.8; ctx.beginPath(); ctx.moveTo(rx - w*0.8*(1 - t), ry); ctx.lineTo(rx + w*0.8*(1 - t), ry + w*0.3); ctx.stroke(); } // ridges
    if (glowOn) glow(ctx, tip[0], tip[1], w*3, 'rgba(255,50,20,0.7)'); };
  R.demonHorns = (ctx, g, lv, time) => { const r = g.headR || (g.headY - g.top), hx = g.hx !== undefined ? g.hx : g.headX, hy = g.hy !== undefined ? g.hy : g.headY, len = r*(1.0 + 0.26*lv), w = r*(0.2 + 0.03*lv), curl = Math.min(1, lv/10);
    for (const d of [-1, 1]) horn(ctx, hx + d*r*0.55, hy - r*0.55, len, d, curl, w, lv >= 5);
    if (lv >= 8) for (const d of [-1, 1]) horn(ctx, hx + d*r*0.85, hy - r*0.1, len*0.45, d, 0.3, w*0.6, true);
    if (lv >= 11) glow(ctx, hx, hy - r*1.6, r*1.5, 'rgba(255,30,10,0.35)'); };

  // ---------- Hell flame aura (replaces the celestial shapes): flames hug the body, colour by temperature ----------
  const PAL = [null,
    ['#4a0000', '#ff2a10', '#ffb080'], ['#5a1400', '#ff6a10', '#ffd8a0'], ['#6a3000', '#ffb020', '#fff6d0'], ['#7a5a40', '#ffe8c8', '#ffffff'],
    ['#06205a', '#3a7cff', '#e0f0ff'], ['#200660', '#7a50ff', '#efe6ff'], ['#7890a8', '#eef4ff', '#ffffff'], ['#00405a', '#30dcff', '#e8ffff'],
    ['#30005a', '#b040ff', '#ffd8ff'], ['#5a0030', '#ff3a9a', '#ffe8f4'], ['#000000', '#140608', '#ff7a2a']];
  const tongue = (ctx, x, base, w, h, t, i, col) => { const sway = Math.sin(t*2.2 + i*1.7)*w*0.5, lean = Math.sin(t*1.3 + i)*w*0.3;
    const g = ctx.createLinearGradient(x, base, x, base - h); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - w, base); ctx.bezierCurveTo(x - w*1.2 + lean, base - h*0.45, x - w*0.2 + sway, base - h*0.7, x + sway*1.2, base - h);
    ctx.bezierCurveTo(x + w*0.35 + sway, base - h*0.65, x + w*1.25 + lean, base - h*0.4, x + w, base); ctx.fill(); };
  R.starAura = (ctx, cx, cy, w, h, sc, time, A, back, moving) => { // eslint-disable-line no-param-reassign
    const k = Math.max(1, Math.min(11, A.star)), pal = PAL[k], t = time*0.55, black = k === 11, size = 1 + (k - 1)*0.07, lo = R.lowFx;
    const hb = 62*sc; h = hb*0.5; w = hb*0.2; // body-sized (the realm aura's w/h are far too big for a fire that hugs the body)
    const top = cy - hb*(0.95 + 0.07*k), bot = cy + hb*0.55, W = hb*(0.42 + 0.025*k);
    ctx.save();
    if (back) {
      if (!black) glow(ctx, cx, cy, hb*(0.9 + 0.06*k), rgba(pal[1], 0.3)); else glow(ctx, cx, cy, hb*1.4, 'rgba(255,90,20,0.2)');
      ctx.globalCompositeOperation = black ? 'source-over' : 'lighter'; ctx.globalAlpha = black ? 0.92 : 0.55;
      const n = lo ? 7 : 13; for (let i = 0; i < n; i++) { const u = (i/(n - 1) - 0.5)*2, x = cx + u*W, hh = (bot - top)*(0.75 + 0.35*Math.cos(u*1.4) + 0.15*Math.sin(t*3 + i*2.1));
        tongue(ctx, x, bot, hb*0.15*size, hh, t, i, black ? ['#000000', '#120406', '#3a0a08'] : pal); }
      if (black) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.strokeStyle = 'rgba(255,120,40,0.7)'; ctx.lineWidth = 2*sc; // molten rim around black flames
        for (let i = 0; i < 9; i++) { const u = (i/8 - 0.5)*2, x = cx + u*W, hh = (bot - top)*(0.8 + 0.3*Math.cos(u*1.4) + 0.15*Math.sin(t*3 + i)); ctx.beginPath(); ctx.moveTo(x - w*0.3, bot - hh*0.2); ctx.quadraticCurveTo(x + Math.sin(t*2 + i)*w*0.3, bot - hh*0.7, x + Math.sin(t*2.2 + i*1.7)*w*0.5, bot - hh); ctx.stroke(); } }
    } else if (!lo) {
      // front: thin flames licking over the body + bright hot streaks, like the body is wrapped in fire
      ctx.globalCompositeOperation = black ? 'source-over' : 'lighter';
      for (let i = 0; i < 9; i++) { const ph = (t*0.6 + hash(i, 1)) % 1, x = cx + (hash(i, 2) - 0.5)*w*1.4, base = cy + h*(0.7 - hash(i, 3)*0.9), hh = h*(0.5 + 0.6*hash(i, 4))*(1 - ph*0.4);
        ctx.globalAlpha = (black ? 0.45 : 0.3)*Math.sin(ph*Math.PI); tongue(ctx, x, base, w*0.22, hh*0.6, t, i + 20, black ? ['#000000', '#1a0608', '#ff6a1a'] : pal); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6 + k; i++) { const p = (t*0.45 + hash(i, 7)) % 1, x = cx + (hash(i, 8) - 0.5)*W*1.6 + Math.sin(t*2 + i)*w*0.2, y = bot - p*(bot - top)*1.25;
        ctx.fillStyle = rgba(black ? '#ff8a3a' : pal[2], (1 - p)*0.9); ctx.beginPath(); ctx.arc(x, y, (1.2 + 2*(1 - p))*sc, 0, TAU); ctx.fill(); } // embers rising (slow)
      glow(ctx, cx, cy, hb*0.35, rgba(black ? '#ff5a1a' : pal[2], black ? 0.12 : 0.18));
    }
    ctx.restore(); };

  // ---------- pets: aura tiers by level ----------
  const basePet = R.petField;
  R.petField = (ctx, id, x, y, s, time, lv) => { lv = lv || 1; const P = PETS[id]; if (!P) return; const c = EL_COL[P.el];
    if (!R.lowFx) { const tier = lv >= 1000 ? 5 : lv >= 500 ? 4 : lv >= 200 ? 3 : lv >= 50 ? 2 : 1;
      if (tier >= 3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = time*0.8 + i*TAU/8, d = Math.sin(a); ctx.fillStyle = rgba(c, 0.5 + 0.4*d); ctx.beginPath(); ctx.arc(x + Math.cos(a)*s*0.5, y - s*0.25 + d*s*0.1, s*0.025*(1 + d*0.4), 0, TAU); ctx.fill(); } ctx.restore(); } // orbiting motes
      if (tier >= 4) glow(ctx, x, y - s*0.3, s*1.0, rgba(c, 0.25));                                    // big halo
      if (tier >= 5) { ctx.save(); ctx.strokeStyle = rgba('#ffe8a0', 0.75); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - s*0.78, s*0.18, s*0.05, 0, 0, TAU); ctx.stroke(); ctx.restore(); } // crown halo at Lv 1000
      if (tier >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2 + tier; i++) { const p = (time*0.5 + i/(2 + tier)) % 1; ctx.fillStyle = rgba(c, (1 - p)*0.8); ctx.beginPath(); ctx.arc(x + (hash(i, 3) - 0.5)*s*0.6, y - p*s*0.9, s*0.02, 0, TAU); ctx.fill(); } ctx.restore(); } } // sparks
    basePet(ctx, id, x, y, s*(1 + Math.min(0.25, lv/4000)), time, lv); };
})();

// ---------- v2.10.4 Hell mazes: obsidian walls with glowing lava seams ----------
(() => {
  R.hellMaze = (ctx, w2s, z, m, time, yTop, yBot) => {
    const cs = MAZE.cell, t = MAZE.wall/2, lift = 28*z;
    // floor of the maze (slightly darker basalt with faint grid of cracks)
    { const [ax, ay] = w2s(m.x0 - t, Math.max(m.top - t, yTop)), [bx, by] = w2s(m.x0 + m.C*cs + t, Math.min(m.bot + t, yBot)); if (by > ay) { ctx.fillStyle = 'rgba(30,8,6,0.85)'; ctx.fillRect(ax, ay, bx - ax, by - ay); } }
    const walls = [];
    const r0 = Math.max(0, Math.floor((yTop - m.top)/cs) - 1), r1 = Math.min(m.R - 1, Math.ceil((yBot - m.top)/cs) + 1);
    for (let r = r0; r <= r1; r++) for (let c = 0; c < m.C; c++) {
      const x = m.x0 + c*cs, y = m.top + r*cs;
      if (c === 0) walls.push([x - t, y - t, 2*t, cs + 2*t]);
      if (c === m.C - 1 || m.right[r][c]) walls.push([x + cs - t, y - t, 2*t, cs + 2*t]);
      if (r === 0 && c !== m.mid) walls.push([x - t, y - t, cs + 2*t, 2*t]);
      if ((r === m.R - 1 && c !== m.mid) || (r < m.R - 1 && m.down[r][c])) walls.push([x - t, y + cs - t, cs + 2*t, 2*t]); }
    const pulse = 0.55 + 0.3*Math.sin(time*2);
    for (const [x, y, w, h] of walls) { const [ax, ay] = w2s(x, y), [bx, by] = w2s(x + w, y + h), ww = bx - ax, hh = by - ay;
      ctx.fillStyle = '#120404'; ctx.fillRect(ax, ay - lift + hh, ww, lift);                       // front face
      ctx.fillStyle = '#2e0f0a'; ctx.fillRect(ax, ay - lift, ww, hh);                               // top face
      if (!R.lowFx) { ctx.strokeStyle = `rgba(255,${90 + Math.round(40*Math.sin(time + x*0.01))},20,${pulse})`; ctx.lineWidth = Math.max(1, 1.6*z); ctx.strokeRect(ax + 1, ay - lift + 1, ww - 2, hh - 2); } }
  };
})();
