// v2.10.10 — easter egg: the ghost of AlleriaS's lost chat account — a floating, translucent chat-bubble spirit (original design) with a name tag + speech bubble.
(() => {
  R.allerGhost = (ctx, sx, sy, z, time, name, line, k) => {
    const s = 1.15*z, bob = Math.sin(time*1.7)*7*s, a = k*(0.6 + 0.16*Math.sin(time*5.3) + 0.08*Math.sin(time*13.1));
    ctx.save(); ctx.translate(sx, sy + bob - 40*s);
    const gl = ctx.createRadialGradient(0, 0, 4*s, 0, 0, 70*s); gl.addColorStop(0, `rgba(160,235,255,${0.35*k})`); gl.addColorStop(1, 'rgba(160,235,255,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 70*s, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = Math.max(0, a); ctx.shadowColor = '#8fe6ff'; ctx.shadowBlur = 16*s;
    // body: a rounded chat bubble whose bottom frays into a ghost-sheet hem, with a little chat tail on the left
    const w = 30*s, top = -30*s, hem = 18*s;
    ctx.fillStyle = 'rgba(225,248,255,0.9)'; ctx.beginPath(); ctx.moveTo(-w, hem); ctx.lineTo(-w, top + 14*s);
    ctx.quadraticCurveTo(-w, top, -w + 14*s, top); ctx.lineTo(w - 14*s, top); ctx.quadraticCurveTo(w, top, w, top + 14*s); ctx.lineTo(w, hem);
    for (let i = 0; i <= 6; i++) { const x = w - i*(2*w/6), y = hem + (i % 2 ? 9*s : 0) + Math.sin(time*4 + i)*3*s; ctx.lineTo(x, y); }
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-w + 2*s, hem - 6*s); ctx.lineTo(-w - 12*s, hem + 12*s + Math.sin(time*3)*3*s); ctx.lineTo(-w + 14*s, hem); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // hollow eyes + a tiny "…" typing mouth
    ctx.fillStyle = '#163040'; const blink = (time % 4) < 0.12 ? 0.15 : 1;
    ctx.beginPath(); ctx.ellipse(-10*s, -10*s, 4*s, 6*s*blink, 0, 0, Math.PI*2); ctx.ellipse(10*s, -10*s, 4*s, 6*s*blink, 0, 0, Math.PI*2); ctx.fill();
    for (let i = -1; i <= 1; i++) { const on = Math.floor(time*3) % 3 === i + 1; ctx.globalAlpha = Math.max(0, a*(on ? 1 : 0.45)); ctx.beginPath(); ctx.arc(i*7*s, 6*s, 2.3*s, 0, Math.PI*2); ctx.fill(); }
    // name tag
    ctx.globalAlpha = Math.min(1, k*0.95); ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*z)}px system-ui, sans-serif`;
    ctx.fillStyle = '#bff2ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText(name, 0, top - 10*s); ctx.shadowBlur = 0;
    if (line) { ctx.font = `600 ${Math.max(11, 12.5*z)}px system-ui, sans-serif`; const bw = ctx.measureText(line).width + 18, bh = 24*Math.max(1, z*0.9), by = top - 28*s - bh;
      ctx.fillStyle = 'rgba(10,24,34,0.82)'; ctx.strokeStyle = 'rgba(160,235,255,0.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-bw/2, by, bw, bh, 8); else ctx.rect(-bw/2, by, bw, bh); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, by + bh); ctx.lineTo(0, by + bh + 7); ctx.lineTo(6, by + bh); ctx.fill();
      ctx.fillStyle = '#dff8ff'; ctx.textBaseline = 'middle'; ctx.fillText(line, 0, by + bh/2); ctx.textBaseline = 'alphabetic'; }
    ctx.restore(); };
})();
// v2.10.11 — Avīci braziers (puzzle). Cold: dark bowl + a faint glyph of its element. Lit: a tall flame of that element.
(() => {
  const TAU = Math.PI*2;
  R.brazier = (ctx, sx, sy, z, time, el, lit) => {
    const s = z, cols = el === 'ld' ? ['#fff4c8', '#b07aff'] : [EL_COL[el], EL_COL[el]];
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 4*s, 34*s, 10*s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1410'; ctx.fillRect(-6*s, -22*s, 12*s, 24*s); ctx.fillRect(-16*s, -2*s, 32*s, 6*s);
    ctx.fillStyle = '#3a1c14'; ctx.beginPath(); ctx.moveTo(-28*s, -30*s); ctx.lineTo(28*s, -30*s); ctx.lineTo(18*s, -18*s); ctx.lineTo(-18*s, -18*s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#120806'; ctx.lineWidth = 2*s; ctx.stroke();
    if (!lit) { ctx.globalAlpha = 0.25 + 0.1*Math.sin(time*1.5 + sx); ctx.font = `${14*s}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(el === 'ld' ? '☯' : EL_ICO[el], 0, -8*s); ctx.globalAlpha = 1; }
    else { ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const h = (46 + i*10)*s*(1 + 0.08*Math.sin(time*7 + i)), w = (18 - i*4)*s, c = cols[i % 2];
        const g = ctx.createLinearGradient(0, -30*s, 0, -30*s - h); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.globalAlpha = 0.55 - i*0.12;
        ctx.beginPath(); ctx.moveTo(-w, -30*s); ctx.quadraticCurveTo(-w*0.6 + Math.sin(time*5 + i)*4*s, -30*s - h*0.6, Math.sin(time*3 + i)*5*s, -30*s - h); ctx.quadraticCurveTo(w*0.6, -30*s - h*0.6, w, -30*s); ctx.closePath(); ctx.fill(); }
      const gl = ctx.createRadialGradient(0, -40*s, 2, 0, -40*s, 70*s); gl.addColorStop(0, cols[0]); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.25; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -40*s, 70*s, 0, TAU); ctx.fill(); }
    ctx.restore(); };
})();
// v2.10.13 — Mưa Sao Hư Tinh: a cyan meteor shower over Xeno Isle + fallen crystals on the ground.
(() => {
  const TAU = Math.PI*2;
  R.xenoMeteorSky = (ctx, W, H, time) => { ctx.save();
    ctx.fillStyle = 'rgba(40,120,170,0.08)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const p = (time*0.35 + i*0.137) % 1, x = ((i*0.618 + Math.floor(time*0.35 + i*0.137)*0.31) % 1)*W*1.3 - W*0.15 + p*W*0.25, y = p*H*1.1 - H*0.1, L = 60 + (i % 4)*25;
      const g = ctx.createLinearGradient(x, y, x - L*0.5, y - L); g.addColorStop(0, 'rgba(200,250,255,0.9)'); g.addColorStop(1, 'rgba(120,220,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L*0.5, y - L); ctx.stroke(); }
    ctx.restore(); };
  R.xenoCrystal = (ctx, sx, sy, z, time, got, k) => { ctx.save(); ctx.translate(sx, sy); const s = z;
    if (k < 1) { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#cff8ff'; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.moveTo(0, -20*s); ctx.lineTo(-90*s*(1 - k), -400*s*(1 - k)); ctx.stroke(); ctx.globalAlpha = 1; }
    if (got) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#4a7c88'; ctx.beginPath(); ctx.ellipse(0, 0, 16*s, 5*s, 0, 0, TAU); ctx.fill(); ctx.restore(); return; }
    ctx.globalAlpha = k; const pul = 0.75 + 0.25*Math.sin(time*4);
    const gl = ctx.createRadialGradient(0, -14*s, 2, 0, -14*s, 60*s); gl.addColorStop(0, `rgba(150,240,255,${0.55*pul})`); gl.addColorStop(1, 'rgba(150,240,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -14*s, 60*s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9ff0ff'; ctx.strokeStyle = '#eaffff'; ctx.lineWidth = 1.5*s;
    for (const [dx, h, w] of [[0, 34, 9], [-11, 22, 7], [11, 25, 7]]) { ctx.beginPath(); ctx.moveTo(dx*s - w*s, 0); ctx.lineTo(dx*s, -h*s); ctx.lineTo(dx*s + w*s, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore(); };
})();
