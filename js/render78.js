// v3.0.4 — easter egg: AlleriaS at home. Her picture (img/allerias.webp, the owner's own artwork) holds three frames side by side: calm, eyes closed, speaking.
(() => {
  const TAU = Math.PI*2, N = 3; let img = null;
  const pic = () => { if (!img) { img = new Image(); img.src = 'img/allerias.webp'; } return img.complete && img.naturalWidth ? img : null; };   /* fetched only when somebody finds her */
  const wrap = (ctx, s, w) => { const out = []; let l = ''; for (const q of s.split(' ')) { const t = l ? l + ' ' + q : q; if (l && ctx.measureText(t).width > w) { out.push(l); l = q; } else l = t; } if (l) out.push(l); return out; };
  /* the corner she made her own: a round rug, a seat for a guest, and a sign with a crossed-out speech bubble */
  R.allerRug = (ctx, sx, sy, z) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z*0.62); for (const [r, c] of [[196, '#6e4a6a'], [186, '#f2c6d4'], [150, '#fff0f4'], [118, '#f2c6d4'], [104, '#fbe0e8']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(190,110,140,.5)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.arc(0, 0, 168, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); };
  R.allerSeat = (ctx, sx, sy, z) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#3a2438';
    ctx.fillStyle = 'rgba(30,16,40,.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 66, 20, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7f9bd0'; ctx.beginPath(); ctx.moveTo(-58, -16); ctx.bezierCurveTo(-64, 12, 64, 12, 58, -16); ctx.bezierCurveTo(60, -44, -60, -44, -58, -16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a9c0ea'; ctx.beginPath(); ctx.ellipse(0, -24, 50, 17, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(58,36,56,.55)'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(6, -24); ctx.moveTo(0, -28); ctx.lineTo(0, -20); ctx.stroke(); ctx.restore(); };
  R.allerSign = (ctx, sx, sy, z) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(30,16,40,.25)'; ctx.beginPath(); ctx.ellipse(0, 2, 30, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.stroke(); ctx.strokeStyle = '#a8794a'; ctx.lineWidth = 7; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#3a2418'; ctx.fillStyle = '#e6c088'; ctx.beginPath(); ctx.moveTo(-42, -122); ctx.lineTo(44, -118); ctx.lineTo(40, -54); ctx.lineTo(-40, -58); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(-22, -106); ctx.lineTo(22, -106); ctx.lineTo(22, -80); ctx.lineTo(-4, -80); ctx.lineTo(-14, -69); ctx.lineTo(-14, -80); ctx.lineTo(-22, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2418'; for (const x of [-10, 0, 10]) { ctx.beginPath(); ctx.arc(x, -93, 2.6, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#d8344a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-27, -70); ctx.lineTo(27, -113); ctx.stroke(); ctx.restore(); };
  /* a = { t: seconds she has been awake, lt: seconds since this line began, line } */
  R.allerias = (ctx, sx, sy, z, time, name, a) => { const p = pic(), h = 176*z, hop = a.line && a.lt < 0.32 ? Math.sin(a.lt/0.32*Math.PI)*9*z : 0, br = 1 + 0.012*Math.sin(time*2.3), talk = a.line && a.lt < Math.min(2, 0.5 + a.line.length*0.045) && Math.floor(a.lt*8) % 2 === 0, k = (time + 0.7) % 3.9, f = k < 0.13 || (k > 0.3 && k < 0.4 && Math.floor(time/3.9) % 3 === 0) ? 1 : talk ? 2 : 0;
    ctx.save(); const gl = ctx.createRadialGradient(sx, sy - h*0.5, 4, sx, sy - h*0.5, h*0.85); gl.addColorStop(0, 'rgba(255,226,238,.42)'); gl.addColorStop(1, 'rgba(255,226,238,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy - h*0.5, h*0.85, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(30,16,40,.28)'; ctx.beginPath(); ctx.ellipse(sx, sy + 1*z, 46*z - hop*0.6, 12*z, 0, 0, TAU); ctx.fill();
    if (p) { const w0 = p.naturalWidth/N, w = h*w0/p.naturalHeight; ctx.save(); ctx.translate(sx, sy + 3*z - hop); ctx.rotate(0.018*Math.sin(time*1.15)); ctx.scale(2 - br, br); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(p, w0*f, 0, w0, p.naturalHeight, -w/2, -h, w, h); ctx.restore(); }
    ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*z)}px system-ui, sans-serif`; ctx.fillStyle = '#ffe3ee'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText(name, sx, sy - h - 10*z); ctx.shadowBlur = 0; ctx.restore(); };
  /* what she says is drawn above everything */
  R.allerSay = (ctx, sx, sy, z, a) => { const h = 176*z; ctx.save(); ctx.textAlign = 'center';
    if (a.line) { const fs = Math.max(13, 15*z); ctx.font = `700 ${fs}px system-ui, sans-serif`; const L = wrap(ctx, a.line, 350*Math.max(1, z*0.9)), bw = Math.max(...L.map(s => ctx.measureText(s).width)) + 26, lh = fs*1.3, bh = L.length*lh + 14, by = sy - h - 10*z - Math.max(11, 13*z) - 15 - bh, k_ = Math.min(1, a.lt/0.16);
      ctx.globalAlpha = k_; ctx.translate(sx, by + bh); ctx.scale(0.85 + 0.15*k_, 0.85 + 0.15*k_); ctx.translate(0, -bh); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2438'; ctx.fillStyle = '#fffafc'; ctx.beginPath(); const r = 12, x = -bw/2; ctx.moveTo(x + r, 0); ctx.arcTo(x + bw, 0, x + bw, bh, r); ctx.arcTo(x + bw, bh, x, bh, r); ctx.lineTo(9, bh); ctx.lineTo(0, bh + 11); ctx.lineTo(-7, bh); ctx.arcTo(x, bh, x, 0, r); ctx.arcTo(x, 0, x + bw, 0, r); ctx.closePath(); ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#3a2438'; ctx.textBaseline = 'middle'; L.forEach((s, i) => ctx.fillText(s, 0, 7 + lh*(i + 0.5))); ctx.textBaseline = 'alphabetic'; }
    ctx.restore(); };
})();
