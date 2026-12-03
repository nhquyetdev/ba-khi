// GodK Bá Khí v2.7 — World 1 · Map 3: ĐỊA NGỤC. A red-hot canyon descending south: Cầu Nại Hà, then the Ten Halls.
// Colours get hotter with depth (hellDepth). Also: Hall I king (Tần Quảng Vương) + three Hall-I mobs, pets on the field.
'use strict';
(() => {
  const TAU = Math.PI*2, X = R.extra, hash = (i, k) => { const x = Math.sin(i*127.1 + k*311.7)*43758.5453; return x - Math.floor(x); };
  const glow = (ctx, x, y, r, c) => { if (r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); };
  const lerp = (a, b, t) => a + (b - a)*t;
  const half = y => HELL.w*(0.8 + 0.2*Math.sin((y - HELL.y0)/620));

  // ---------- the abyss + canyon floor ----------
  R.hellBackdrop = (ctx, w2s, z, camY, time, W, H, limitY) => {
    const d = hellDepth(camY); // screen-wide abyss: black → blood red with depth
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgb(${Math.round(lerp(14, 40, d))},2,2)`); g.addColorStop(1, `rgb(${Math.round(lerp(40, 90, d))},${Math.round(lerp(6, 14, d))},2)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const yTop = camY - H/z/R.SQ*0.7, yBot = camY + H/z/R.SQ*0.7, step = 70;
    // lava sea far below the cliffs
    for (let i = 0; i < 26; i++) { const x = HELL.x + (hash(i, 2) - 0.5)*5200, y = camY + (hash(i, 3) - 0.5)*3200; const [sx, sy] = w2s(x, y); glow(ctx, sx, sy, (260 + hash(i, 4)*380)*z, `rgba(255,${60 + Math.round(40*d)},10,${0.10 + 0.08*Math.sin(time*0.8 + i)})`); }
    // canyon body (cliff side)
    for (let y = Math.max(HELL.y0 - 60, Math.floor(yTop/step)*step); y < Math.min(limitY + 40, yBot); y += step) {
      const y2 = Math.min(y + step, limitY + 40), m1 = hellMidX(y), m2 = hellMidX(y2), h1 = half(y), h2 = half(y2);
      const [ax, ay] = w2s(m1 - h1, y), [bx, by] = w2s(m1 + h1, y), [cx, cy] = w2s(m2 + h2, y2), [dx, dy] = w2s(m2 - h2, y2), cl = 50*z, dd = hellDepth(y);
      ctx.fillStyle = `rgb(${Math.round(lerp(34, 60, dd))},${Math.round(lerp(12, 8, dd))},8)`; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy + cl); ctx.lineTo(dx, dy + cl); ctx.fill(); // cliff face below
      const fg = ctx.createLinearGradient(ax, 0, bx, 0); const c0 = `rgb(${Math.round(lerp(26, 52, dd))},${Math.round(lerp(10, 6, dd))},8)`, c1 = `rgb(${Math.round(lerp(44, 92, dd))},${Math.round(lerp(14, 12, dd))},8)`;
      fg.addColorStop(0, c0); fg.addColorStop(0.5, c1); fg.addColorStop(1, c0); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.lineTo(dx, dy); ctx.fill(); // basalt floor
      ctx.strokeStyle = `rgba(255,${90 + Math.round(60*Math.sin(time*2 + y))},20,0.75)`; ctx.lineWidth = 3*z; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(dx, dy); ctx.moveTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke(); // glowing rims
    }
    // plazas (Ten Halls) — round obsidian platforms
    for (let i = 0; i < HELL.halls; i++) { const hy = hallY(i); if (hy - HELL.plaza > yBot || hy + HELL.plaza < yTop || hy - HELL.plaza > limitY + 600) continue; const [sx, sy] = w2s(hellMidX(hy), hy), r = (HELL.plaza + 160)*z;
      ctx.fillStyle = '#1a0806'; ctx.beginPath(); ctx.ellipse(sx, sy + 40*z, r, r*R.SQ/1.3, 0, 0, TAU); ctx.fill();
      const pg = ctx.createRadialGradient(sx, sy, r*0.1, sx, sy, r); pg.addColorStop(0, '#3a0e08'); pg.addColorStop(1, '#200806'); ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(sx, sy, r, r*R.SQ/1.3, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,110,30,0.8)'; ctx.lineWidth = 3*z; ctx.stroke(); ctx.strokeStyle = 'rgba(255,170,60,0.35)'; ctx.lineWidth = 1.5*z; ctx.beginPath(); ctx.ellipse(sx, sy, r*0.7, r*0.7*R.SQ/1.3, 0, 0, TAU); ctx.stroke(); }
    // glowing cracks (deterministic per cell)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let cy0 = Math.floor(yTop/180); cy0*180 < Math.min(yBot, limitY); cy0++) for (let k = 0; k < 3; k++) { const y = cy0*180 + hash(cy0, k)*180; if (y < HELL.y0 + 380) continue;
      const x = hellMidX(y) + (hash(cy0, k + 7) - 0.5)*half(y)*1.6, [sx, sy] = w2s(x, y), a = 0.35 + 0.35*Math.sin(time*1.7 + cy0 + k);
      ctx.strokeStyle = `rgba(255,${100 + Math.round(80*hash(cy0, k + 3))},20,${a})`; ctx.lineWidth = (1.5 + hash(cy0, k + 9)*2)*z; ctx.beginPath(); ctx.moveTo(sx, sy); let px = sx, py = sy;
      for (let j = 0; j < 4; j++) { px += (hash(cy0*7 + j, k) - 0.5)*60*z; py += (hash(cy0*3 + j, k + 1) - 0.3)*22*z; ctx.lineTo(px, py); } ctx.stroke(); }
    ctx.restore();
    // Nại Hà river + bridge at the top
    { const ry = HELL.y0 + 260, [lx, ly] = w2s(hellMidX(ry) - half(ry) - 80, ry), [rx] = w2s(hellMidX(ry) + half(ry) + 80, ry), bh = 90*z*R.SQ;
      const lg = ctx.createLinearGradient(0, ly - bh, 0, ly + bh); lg.addColorStop(0, '#5a0a04'); lg.addColorStop(0.5, `rgb(255,${100 + Math.round(30*Math.sin(time*2))},20)`); lg.addColorStop(1, '#5a0a04'); ctx.fillStyle = lg; ctx.fillRect(lx, ly - bh, rx - lx, bh*2);
      for (let i = 0; i < 12; i++) { const fx = lx + ((time*40 + i*97) % (rx - lx)); glow(ctx, fx, ly + Math.sin(time + i)*bh*0.5, 30*z, 'rgba(255,200,80,0.35)'); }
      const [bx] = w2s(hellMidX(ry), ry), bw = 230*z; ctx.fillStyle = '#2a1812'; ctx.fillRect(bx - bw/2, ly - bh - 6*z, bw, bh*2 + 12*z); // stone bridge
      ctx.strokeStyle = '#6a3a28'; ctx.lineWidth = 2*z; for (let j = 0; j < 7; j++) { const yy = ly - bh + j*bh*2/6; ctx.beginPath(); ctx.moveTo(bx - bw/2, yy); ctx.lineTo(bx + bw/2, yy); ctx.stroke(); }
      ctx.fillStyle = '#4a2a1e'; for (const k of [-1, 1]) ctx.fillRect(bx + k*bw/2 - (k > 0 ? 10*z : 0), ly - bh - 26*z, 10*z, bh*2 + 32*z); // rails
      ctx.fillStyle = '#ffcf90'; ctx.font = `800 ${Math.max(11, 15*z)}px ${FONT}`; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText('奈何橋 · Cầu Nại Hà', bx, ly - bh - 34*z); ctx.shadowBlur = 0; }
  };
  // screen-space heat: embers drifting up, heat haze vignette (drawn on top)
  R.hellOverlay = (ctx, W, H, time, depth) => { if (R.lowFx) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 44; i++) { const p = (time*(0.05 + hash(i, 1)*0.08) + hash(i, 2)) % 1, x = hash(i, 3)*W + Math.sin(time*0.7 + i)*30, y = H*(1 - p); ctx.fillStyle = `rgba(255,${120 + Math.round(hash(i, 4)*100)},40,${(1 - p)*0.8})`; ctx.beginPath(); ctx.arc(x, y, 1.2 + hash(i, 5)*2.4, 0, TAU); ctx.fill(); }
    ctx.restore(); const v = ctx.createRadialGradient(W/2, H/2, Math.min(W, H)*0.35, W/2, H/2, Math.max(W, H)*0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(${Math.round(60 + 80*depth)},0,0,${0.35 + 0.25*depth})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); };

  // ---------- Hall throne (behind the king) ----------
  R.hellThrone = (ctx, sx, sy, z, time, label, sub, sealed) => { const S = 160*z;
    ctx.fillStyle = '#140504'; ctx.fillRect(sx - S*0.75, sy - S*1.7, S*1.5, S*1.7); ctx.strokeStyle = '#8a1a10'; ctx.lineWidth = 3*z; ctx.strokeRect(sx - S*0.75, sy - S*1.7, S*1.5, S*1.7);
    ctx.fillStyle = '#2a0a06'; ctx.beginPath(); ctx.moveTo(sx - S*0.95, sy - S*1.7); ctx.lineTo(sx, sy - S*2.05); ctx.lineTo(sx + S*0.95, sy - S*1.7); ctx.fill(); // roof
    ctx.fillStyle = '#5a0a08'; ctx.fillRect(sx - S*0.32, sy - S*1.95, S*0.64, S*0.2); ctx.strokeStyle = '#d8a030'; ctx.lineWidth = 2*z; ctx.strokeRect(sx - S*0.32, sy - S*1.95, S*0.64, S*0.2);
    ctx.fillStyle = '#ffcf60'; ctx.font = `900 ${S*0.13}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label.split(' · ')[0], sx, sy - S*1.85); ctx.textBaseline = 'alphabetic';
    for (const k of [-1, 1]) { glow(ctx, sx + k*S*0.62, sy - S*1.2, S*0.3, 'rgba(255,90,20,0.5)'); ctx.fillStyle = '#ffb040'; ctx.beginPath(); ctx.ellipse(sx + k*S*0.62, sy - S*1.2 + Math.sin(time*6 + k)*2, S*0.05, S*0.1, 0, 0, TAU); ctx.fill(); }
    if (sealed) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(sx - S*0.75, sy - S*1.7, S*1.5, S*1.7); ctx.strokeStyle = '#6a6060'; ctx.lineWidth = 5*z; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx - S*0.75, sy - S*(0.9 + k*0.4)); ctx.lineTo(sx + S*0.75, sy - S*(0.9 - k*0.4)); ctx.stroke(); } }
    ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; if (sealed) { ctx.font = `800 ${Math.max(12, 15*z)}px ${FONT}`; ctx.fillStyle = '#a88'; ctx.fillText(label, sx, sy + 30*z); }
    if (sub) { ctx.font = `600 ${Math.max(10, 12*z)}px ${FONT}`; ctx.fillStyle = '#e0b0a0'; ctx.fillText(sub, sx, sy + 30*z + Math.max(14, 16*z)); } ctx.shadowBlur = 0; };
  // Soul Altar
  R.hellAltar = (ctx, sx, sy, z, time, n, label) => { R.icon(ctx, 'gacha', sx, sy - 60*z, 120*z, time); if (n > 0) glow(ctx, sx, sy - 70*z, 90*z*(1 + 0.15*Math.sin(time*3)), 'rgba(255,200,90,0.5)');
    ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*z)}px ${FONT}`; ctx.fillStyle = '#ffd890'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText(label, sx, sy + 14*z); ctx.shadowBlur = 0; };

  // ---------- pets on the field: a small elemental aura + the pet ----------
  R.petField = (ctx, id, x, y, s, time, lv) => { const P = PETS[id]; if (!P) return; const c = EL_COL[P.el], k = 1 + Math.min(1.5, (lv || 1)/120);
    if (!R.lowFx) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const h = s*(0.36 + i*0.09)*k, w = s*(0.24 - i*0.045)*k; // v2.10: smaller than the player's aura
        ctx.fillStyle = c; ctx.globalAlpha = 0.16 + i*0.06; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w*1.1, y - h*0.6, x + Math.sin(time*4 + i)*w*0.3, y - h); ctx.quadraticCurveTo(x + w*1.1, y - h*0.6, x + w, y); ctx.fill(); } ctx.restore(); }
    R.pet(ctx, id, x, y, s, time, lv); };

  // ---------- Hall I mobs ----------
  X.m_lost = (ctx, S, time) => { const b = Math.sin(time*2)*S*0.05; ctx.save(); ctx.globalAlpha = 0.85; // Vong Hồn: a pale, drifting soul
    const g = ctx.createLinearGradient(0, -S*1.2, 0, 0); g.addColorStop(0, '#e8fbff'); g.addColorStop(1, 'rgba(120,210,255,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -S*0.85 + b, S*0.3, Math.PI, 0); ctx.lineTo(S*0.3, -S*0.3 + b); for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(S*(0.24 - i*0.15), -S*(0.05 + 0.08*Math.sin(time*4 + i)) + b, S*(0.18 - i*0.15), -S*0.25 + b); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0a1a2a'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k*S*0.1, -S*0.88 + b, S*0.05, S*0.08, 0, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.ellipse(0, -S*0.7 + b, S*0.05, S*0.07, 0, 0, TAU); ctx.fill(); // wailing mouth
    ctx.strokeStyle = 'rgba(200,240,255,0.6)'; ctx.lineWidth = S*0.03; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k*S*0.28, -S*0.65 + b); ctx.quadraticCurveTo(k*S*0.5, -S*0.6 + b, k*S*0.45, -S*0.4 + b + Math.sin(time*3 + k)*S*0.05); ctx.stroke(); } ctx.restore(); };
  X.m_bailiff = (ctx, S, time) => { const sw = Math.sin(time*3)*0.15; // Quỷ Sai: ghost bailiff, tall black hat, iron chain
    ctx.fillStyle = '#1a1414'; ctx.beginPath(); ctx.moveTo(-S*0.3, 0); ctx.lineTo(-S*0.22, -S*0.9); ctx.lineTo(S*0.22, -S*0.9); ctx.lineTo(S*0.3, 0); ctx.fill(); // robe
    ctx.fillStyle = '#7a1010'; ctx.fillRect(-S*0.22, -S*0.55, S*0.44, S*0.06);
    ctx.fillStyle = '#d8e4d0'; ctx.beginPath(); ctx.ellipse(0, -S*1.0, S*0.14, S*0.16, 0, 0, TAU); ctx.fill(); // pale face
    ctx.fillStyle = '#100'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k*S*0.055, -S*1.02, S*0.03, S*0.018, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#a01010'; ctx.fillRect(-S*0.02, -S*0.93, S*0.04, S*0.12); // long red tongue
    ctx.fillStyle = '#0c0808'; ctx.fillRect(-S*0.14, -S*1.5, S*0.28, S*0.36); ctx.fillRect(-S*0.2, -S*1.16, S*0.4, S*0.04); // tall hat
    ctx.fillStyle = '#e0d0a0'; ctx.font = `700 ${S*0.09}px serif`; ctx.textAlign = 'center'; ctx.fillText('拘', 0, -S*1.3);
    ctx.save(); ctx.translate(S*0.22, -S*0.6); ctx.rotate(sw); ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = S*0.025; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(S*0.06 + i*S*0.06, S*0.04*Math.sin(i + time*3), S*0.035, S*0.02, 0, 0, TAU); ctx.stroke(); } ctx.restore(); };
  X.m_jailer = (ctx, S, time) => { const st = Math.sin(time*2)*S*0.02; // Ngục Tốt: hulking jailer with a trident
    ctx.fillStyle = '#5a2a1a'; for (const k of [-1, 1]) ctx.fillRect(k*S*0.14 - S*0.08, -S*0.4, S*0.16, S*0.4);
    ctx.fillStyle = '#7a3a22'; ctx.beginPath(); ctx.ellipse(0, -S*0.75 + st, S*0.34, S*0.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-S*0.34, -S*0.62 + st, S*0.68, S*0.1); // belt of iron
    ctx.fillStyle = '#8a4a2a'; ctx.beginPath(); ctx.arc(0, -S*1.2 + st, S*0.18, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd040'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k*S*0.07, -S*1.22 + st, S*0.03, 0, TAU); ctx.fill(); } glow(ctx, 0, -S*1.22 + st, S*0.12, 'rgba(255,200,40,0.4)');
    ctx.fillStyle = '#e8e0c0'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k*S*0.12, -S*1.32 + st); ctx.lineTo(k*S*0.2, -S*1.5 + st); ctx.lineTo(k*S*0.05, -S*1.36 + st); ctx.fill(); } // horns
    ctx.strokeStyle = '#6a6a70'; ctx.lineWidth = S*0.04; ctx.beginPath(); ctx.moveTo(-S*0.4, -S*0.1); ctx.lineTo(-S*0.4, -S*1.6); ctx.stroke(); ctx.lineWidth = S*0.03;
    for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(-S*0.4 + k*S*0.1, -S*1.45); ctx.lineTo(-S*0.4 + k*S*0.1, -S*1.72); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-S*0.52, -S*1.45); ctx.lineTo(-S*0.28, -S*1.45); ctx.stroke(); };

  // ---------- Hall I · Tần Quảng Vương: judge king with the Mirror of Karma (Nghiệt Kính) ----------
  X.k_qinguang = (ctx, S, time, v) => { const fl = Math.sin(time*1.2)*S*0.015;
    ctx.save(); ctx.translate(0, fl);
    // Nghiệt Kính: a great round mirror floating behind him, showing a swirl of past lives
    const my = -S*1.35; ctx.fillStyle = '#2a1a0a'; ctx.beginPath(); ctx.arc(0, my, S*0.55, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d8a030'; ctx.lineWidth = S*0.04; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, my, S*0.5, 0, TAU); ctx.clip(); const mg = ctx.createRadialGradient(0, my, 0, 0, my, S*0.5); mg.addColorStop(0, '#fff2d0'); mg.addColorStop(1, '#6a3a1a'); ctx.fillStyle = mg; ctx.fillRect(-S*0.5, my - S*0.5, S, S);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = time*0.6 + i*1.25; ctx.strokeStyle = `rgba(255,${160 + i*15},80,0.4)`; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.arc(Math.cos(a)*S*0.12, my + Math.sin(a)*S*0.12, S*(0.12 + i*0.07), a, a + 2.5); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = '#ffcf60'; ctx.font = `900 ${S*0.09}px serif`; ctx.textAlign = 'center'; ctx.fillText('孽鏡臺', 0, my + S*0.68);
    // robe
    const rg = ctx.createLinearGradient(0, -S*0.95, 0, 0); rg.addColorStop(0, '#7a0e0a'); rg.addColorStop(1, '#2a0404'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-S*0.44, 0); ctx.lineTo(-S*0.26, -S*0.95); ctx.lineTo(S*0.26, -S*0.95); ctx.lineTo(S*0.44, 0); ctx.fill();
    ctx.strokeStyle = '#d8a030'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(0, -S*0.95); ctx.lineTo(0, 0); ctx.stroke(); ctx.fillStyle = '#d8a030'; ctx.fillRect(-S*0.3, -S*0.55, S*0.6, S*0.05); // gold trim + belt
    for (const k of [-1, 1]) { ctx.fillStyle = '#5a0a08'; ctx.beginPath(); ctx.ellipse(k*S*0.3, -S*0.85, S*0.14, S*0.08, k*0.3, 0, TAU); ctx.fill(); } // shoulders
    // face: stern, dark-red skin, long black beard
    ctx.fillStyle = '#a84a3a'; ctx.beginPath(); ctx.ellipse(0, -S*1.05, S*0.15, S*0.17, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0c0606'; ctx.beginPath(); ctx.moveTo(-S*0.13, -S*1.0); ctx.quadraticCurveTo(0, -S*0.55, S*0.13, -S*1.0); ctx.quadraticCurveTo(0, -S*0.9, -S*0.13, -S*1.0); ctx.fill(); // beard
    const ey = (v && v.fx && v.fx.reborn) ? '#ff2a1a' : '#ffd040'; for (const k of [-1, 1]) { ctx.fillStyle = ey; ctx.beginPath(); ctx.ellipse(k*S*0.06, -S*1.08, S*0.03, S*0.014, k*-0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#0c0606'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(k*S*0.02, -S*1.12); ctx.lineTo(k*S*0.11, -S*1.15); ctx.stroke(); }
    // judge's hat (mianguan) with bead strings
    ctx.fillStyle = '#1a0a08'; ctx.fillRect(-S*0.2, -S*1.27, S*0.4, S*0.07); ctx.fillStyle = '#0c0606'; ctx.fillRect(-S*0.26, -S*1.32, S*0.52, S*0.05);
    ctx.fillStyle = '#ffcf60'; for (let i = 0; i < 9; i++) { const x = -S*0.24 + i*S*0.06; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(x, -S*1.26 + j*S*0.035 + Math.sin(time*2 + i)*S*0.004, S*0.01, 0, TAU); ctx.fill(); } }
    // writing brush of judgement (right hand) + ledger of life & death (left hand)
    ctx.save(); ctx.translate(S*0.34, -S*0.6); ctx.rotate(-0.5 + (v && v.atk > 0 ? -0.6 : 0)); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-S*0.015, -S*0.4, S*0.03, S*0.4); ctx.fillStyle = '#0c0606'; ctx.beginPath(); ctx.moveTo(-S*0.03, -S*0.4); ctx.lineTo(S*0.03, -S*0.4); ctx.lineTo(0, -S*0.52); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-S*0.46, -S*0.66, S*0.2, S*0.14); ctx.fillStyle = '#6a0a08'; ctx.font = `700 ${S*0.05}px serif`; ctx.fillText('生死簿', -S*0.36, -S*0.57);
    ctx.restore(); };
})();
