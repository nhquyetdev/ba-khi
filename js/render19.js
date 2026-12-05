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
