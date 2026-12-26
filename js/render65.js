// v2.46 — the light of a new Heaven level: a column, two rings on the ground, rising sparks. Drawn around the character, never over the level card.
'use strict';
(() => {
  const TAU = Math.PI*2, H = (i, k) => { const s = Math.sin(i*127.1 + k*311.7)*43758.5453; return s - Math.floor(s); }, ease = t => 1 - Math.pow(1 - t, 3);
  /* s: size of the character on screen · t: 0 → 1 · big: 0 a small step, 1 a leap of many levels */
  R.levelLight = (ctx, sx, sy, s, t, big, Hh, time) => {
    const a = t < 0.12 ? t/0.12 : Math.pow(1 - (t - 0.12)/0.88, 1.3), w = (58 + 70*big)*s*(t < 0.12 ? 0.4 + 5*t : 1 - 0.55*(t - 0.12)), r = (150 + 130*big)*s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    /* column */
    const g = ctx.createLinearGradient(sx - w, 0, sx + w, 0); g.addColorStop(0, 'rgba(255,190,70,0)'); g.addColorStop(0.3, `rgba(255,200,90,${0.2*a})`); g.addColorStop(0.5, `rgba(255,246,206,${0.62*a})`); g.addColorStop(0.7, `rgba(255,200,90,${0.2*a})`); g.addColorStop(1, 'rgba(255,190,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - w*1.25, 0); ctx.lineTo(sx + w*1.25, 0); ctx.lineTo(sx + w*0.72, sy); ctx.ellipse(sx, sy, w*0.72, w*0.24, 0, 0, Math.PI); ctx.lineTo(sx - w*0.72, sy); ctx.closePath(); ctx.fill();
    /* rings */
    for (const [d, k] of [[0, 1], [0.13, 0.72]]) { const u = (t - d)/0.62; if (u <= 0 || u >= 1) continue; const q = r*k*ease(u); ctx.strokeStyle = `rgba(255,222,130,${0.85*(1 - u)})`; ctx.lineWidth = Math.max(1, (9*(1 - u) + 1.5)*s*0.8); ctx.beginPath(); ctx.ellipse(sx, sy, q, q*0.62, 0, 0, TAU); ctx.stroke(); }
    /* short rays on the ground */
    if (t < 0.5) { const u = t/0.5; ctx.strokeStyle = `rgba(255,240,190,${0.7*(1 - u)})`; ctx.lineWidth = Math.max(1, 3*s); ctx.beginPath(); for (let i = 0; i < 12; i++) { const an = i/12*TAU + 0.2, q0 = r*(0.25 + 0.5*u), q1 = r*(0.42 + 0.72*u); ctx.moveTo(sx + Math.cos(an)*q0, sy + Math.sin(an)*q0*0.62); ctx.lineTo(sx + Math.cos(an)*q1, sy + Math.sin(an)*q1*0.62); } ctx.stroke(); }
    /* sparks */
    const n = 14 + Math.round(16*big); for (let i = 0; i < n; i++) { const u = t*1.25 - H(i, 1)*0.35; if (u <= 0 || u >= 1) continue; const x = sx + (H(i, 2) - 0.5)*w*2.6 + Math.sin(time*3 + i)*6*s, y = sy - ease(u)*(150 + H(i, 3)*230)*s, z = (2.4 + H(i, 4)*3.6)*s*(1 - u*0.6);
      ctx.fillStyle = `rgba(255,${226 + (H(i, 5)*28 | 0)},${150 + (H(i, 6)*90 | 0)},${0.95*(1 - u)})`; ctx.beginPath(); ctx.moveTo(x, y - z*2); ctx.lineTo(x + z*0.7, y); ctx.lineTo(x, y + z*2); ctx.lineTo(x - z*0.7, y); ctx.closePath(); ctx.fill(); }
    ctx.restore(); };
})();
