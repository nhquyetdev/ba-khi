// v2.17.0 Fight UI: framed HP bars with a damage trail, buff chips, and hit effects.
'use strict';
const FightUI = (() => {
  const TAU = Math.PI*2;
  const grad = (ctx, y0, y1, cols) => { const g = ctx.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => g.addColorStop(i/(cols.length - 1), c)); return g; };
  // a bar outline with cut corners; `tip` is the pointed end that faces the middle of the screen
  function plate(ctx, x, y, w, h, tip){ const c = h*0.5; ctx.beginPath();
    if (tip > 0) { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - c, y + h); ctx.lineTo(x, y + h); }
    else { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + c, y + h); }
    ctx.closePath(); }

  const FLASH = 0.1;   // seconds a bar stays lit after a hit
  // o = { side: 'L'|'R', boss, emblem (icon name), time, dt, hurt }   `st` is a small object kept by the caller
  function hpBar(ctx, st, x, y, w, hp, max, o){
    const k = Math.max(0, Math.min(1, hp/max)) || 0, left = o.side === 'L', tip = left ? 1 : -1, dt = o.dt || 0.016, t = o.time;
    if (st.g === undefined) { st.g = k; st.prev = k; st.wait = 0; st.heal = 0; st.flash = 0; st.hurt = 0; }
    if (o.hurt > st.hurt + 0.001 || k < st.prev - 0.0005) st.flash = FLASH; st.hurt = o.hurt || 0;   // every hit lights the bar up
    if (k < st.prev - 0.0005) st.wait = 0.1; else if (k > st.prev + 0.004) st.heal = 0.6; st.prev = k;
    if (st.wait > 0) st.wait -= dt; else if (st.g > k) st.g = Math.max(k, st.g - dt*(0.9 + (st.g - k)*7)); if (k > st.g) st.g = k; st.heal = Math.max(0, st.heal - dt);
    const h = 20, jx = o.hurt > 0 ? (Math.random() - 0.5)*o.hurt*14 : 0, jy = o.hurt > 0 ? (Math.random() - 0.5)*o.hurt*10 : 0;
    ctx.save(); ctx.translate(jx, jy);
    const bx = left ? x + 16 : x, bw = w - 16, low = k < 0.3;
    // shadow + frame
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; plate(ctx, bx - 2, y + 2, bw + 4, h + 2, tip); ctx.fill();
    plate(ctx, bx - 3, y - 3, bw + 6, h + 6, tip); ctx.fillStyle = grad(ctx, y - 3, y + h + 3, o.boss ? ['#f0c8a0', '#8a2430', '#3a0a12', '#a8505a'] : ['#fff0bc', '#b88a2a', '#4a3208', '#d8b35a']); ctx.fill();
    plate(ctx, bx, y, bw, h, tip); ctx.fillStyle = grad(ctx, y, y + h, ['#07050c', '#1a1424']); ctx.fill();
    ctx.save(); plate(ctx, bx, y, bw, h, tip); ctx.clip();
    const span = v => left ? [bx, bw*v] : [bx + bw*(1 - v), bw*v];   // the right bar empties from the middle too
    if (st.g > k) { const [a, b] = span(st.g); ctx.fillStyle = grad(ctx, y, y + h, ['#fffbe0', '#ffc860', '#c8782a']); ctx.fillRect(a, y, b, h); }
    const [fx, fw] = span(k);
    if (fw > 0) {
      ctx.fillStyle = grad(ctx, y, y + h, low ? ['#ffd8a0', '#ff6a1a', '#8a2000'] : o.boss ? ['#ff9a9a', '#e0203a', '#6a0616'] : ['#b8ffc4', '#2fc860', '#0e6a30']); ctx.fillRect(fx, y, fw, h);
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(fx, y + 1, fw, h*0.36);
      const sw = ((t*0.38 + (left ? 0 : 0.5)) % 1.6)*(bw + 80) - 60;   // a shine running along the bar
      ctx.save(); ctx.beginPath(); ctx.rect(fx, y, fw, h); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(bx + sw, y); ctx.lineTo(bx + sw + 18, y); ctx.lineTo(bx + sw + 6, y + h); ctx.lineTo(bx + sw - 12, y + h); ctx.fill(); ctx.restore();
      if (low) { ctx.fillStyle = `rgba(255,255,200,${0.18 + 0.18*Math.sin(t*9)})`; ctx.fillRect(fx, y, fw, h); }
      const edge = left ? fx + fw : fx; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(edge - 1, y, 2, h);
    }
    if (st.heal > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(90,255,150,${st.heal*0.6})`; ctx.fillRect(fx, y, fw, h); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 1; i < 10; i++) { const nx = bx + bw*i/10, big = o.boss && i === 5; ctx.fillRect(nx - (big ? 1 : 0.5), y, big ? 2 : 1, big ? h : h*0.45); }
    ctx.restore();
    if (st.flash > 0) { const a = Math.min(1, st.flash/FLASH); ctx.save(); ctx.globalCompositeOperation = 'lighter'; plate(ctx, bx - 3, y - 3, bw + 6, h + 6, tip); ctx.fillStyle = `rgba(255,250,225,${0.65*a})`; ctx.fill(); ctx.strokeStyle = `rgba(255,225,150,${0.7*a})`; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); st.flash -= dt; }
    // emblem on the outer end
    const ex = left ? x + 14 : x + w - 4, ey = y + h/2, r = 15;
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.PI/4); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-r*0.72 + 2, -r*0.72 + 2, r*1.44, r*1.44);
    ctx.fillStyle = grad(ctx, -r, r, o.boss ? ['#f0c8a0', '#8a2430', '#3a0a12'] : ['#fff0bc', '#b88a2a', '#4a3208']); ctx.fillRect(-r*0.75, -r*0.75, r*1.5, r*1.5);
    ctx.fillStyle = o.boss ? '#24060e' : '#141024'; ctx.fillRect(-r*0.55, -r*0.55, r*1.1, r*1.1); ctx.restore();
    Icons.draw(ctx, o.emblem, ex, ey, 16);
    ctx.restore();
    return { x: bx, w: bw, h };
  }

  function subBar(ctx, x, y, w, k, col, side, glow){ const bx = side === 'L' ? x + 16 : x, bw = w - 16, v = Math.max(0, Math.min(1, k));
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(bx - 1, y - 1, bw + 2, 9); if (v > 0) { ctx.save(); if (glow) { ctx.shadowColor = col; ctx.shadowBlur = 10; } ctx.fillStyle = col; ctx.fillRect(side === 'L' ? bx : bx + bw*(1 - v), y, bw*v, 7); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(side === 'L' ? bx : bx + bw*(1 - v), y, bw*v, 2); } }

  // a buff / affix chip. align 'left' starts at x, 'right' ends at x
  function chip(ctx, x, y, txt, edge, fill, align, col){ const w = ctx.measureText(txt).width + 22, a = align === 'right' ? x - w : x, top = y - 15, h = 21, r = 6;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(a, top, w, h, r) : ctx.rect(a, top, w, h);
    ctx.fillStyle = fill; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(a + 2, top + 1, w - 4, h*0.45); ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = edge; ctx.fillRect(align === 'right' ? a + w - 4 : a + 1, top + 4, 3, h - 8);
    ctx.fillStyle = col; ctx.textAlign = align; ctx.fillText(txt, align === 'right' ? x - 11 : x + 11, y); }

  // ---------- hit effects ----------
  const rnd = (a, b) => a + Math.random()*(b - a);
  function burst(list, x, y, col, o = {}){ if (list.length > 140) return; const n = o.n || 9, sp = o.sp || 220;
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(0.35, 1)*sp; list.push({ k: 's', x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v - 60, life: rnd(0.25, 0.5), col }); }
    list.push({ k: 'r', x, y, r: o.r || 46, life: 0.3, col: '#fff' }); if (o.crit) { list.push({ k: 'r', x, y, r: (o.r || 46)*2, life: 0.42, col }); list.push({ k: 'x', x, y, r: (o.r || 46)*1.5, a: rnd(0, TAU), life: 0.22, col }); } }
  function rise(list, x, y, col){ if (list.length > 140) return; for (let i = 0; i < 7; i++) list.push({ k: 'p', x: x + rnd(-45, 45), y: y + rnd(-20, 50), vx: 0, vy: -rnd(50, 110), life: rnd(0.5, 0.9), col }); }
  function drawFx(ctx, list, dt){
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; if (p.t0 === undefined) p.t0 = p.life; p.life -= dt; if (p.life <= 0) { list.splice(i, 1); continue; } const k = p.life/p.t0; ctx.globalAlpha = Math.min(1, k*1.5);
      if (p.k === 's') { p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 420*dt; ctx.strokeStyle = p.col; ctx.lineWidth = 1 + 3*k; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx*0.04, p.y - p.vy*0.04); ctx.stroke(); }
      else if (p.k === 'r') { ctx.strokeStyle = p.col; ctx.lineWidth = 5*k; ctx.beginPath(); ctx.arc(p.x, p.y, p.r*(1.1 - k), 0, TAU); ctx.stroke(); }
      else if (p.k === 'x') { ctx.fillStyle = '#fff'; for (let j = 0; j < 4; j++) { const a = p.a + j*Math.PI/2, L = p.r*(j % 2 ? 0.6 : 1)*(1.3 - k), W = 7*k; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a)*L, p.y + Math.sin(a)*L); ctx.lineTo(p.x + Math.cos(a + 1.57)*W, p.y + Math.sin(a + 1.57)*W); ctx.lineTo(p.x + Math.cos(a - 1.57)*W, p.y + Math.sin(a - 1.57)*W); ctx.fill(); } }
      else { p.y += p.vy*dt; ctx.fillStyle = p.col; ctx.fillRect(p.x - 1.5, p.y - 6, 3, 12); ctx.fillRect(p.x - 6, p.y - 1.5, 12, 3); } }
    ctx.restore(); }

  return { hpBar, subBar, chip, burst, rise, drawFx };
})();
