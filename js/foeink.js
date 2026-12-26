// v2.43.0 — the painted finish for the Heaven monsters of the library, Olympus, the long bridges and the wood.
// Same calls as the plain kit (F, O, T2), but every outlined shape gets its own light (upper left) and shadow (lower right), and limbs taper and bend like limbs.
'use strict';
(() => {
  const TAU = Math.PI*2, { F, O, L } = R.bossKit, DARK = 'rgba(26,8,58,', LITE = 'rgba(255,248,224,';
  const trace = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const p = P[i]; p.length === 4 ? c.quadraticCurveTo(p[0], p[1], p[2], p[3]) : c.lineTo(p[0], p[1]); } c.closePath(); };
  const thin = f => typeof f === 'string' && f.startsWith('rgba');   /* glass and glow keep their own look */
  /* inside the outline: a soft band of shadow along the lower right edge, a thinner band of light along the upper left */
  const volume = (c, path, m, k = 1) => { const w = Math.max(0.035, Math.min(0.3, m*0.42)); c.save(); path(); c.clip(); c.lineJoin = 'round';
    c.save(); c.globalCompositeOperation = 'multiply'; c.translate(-w*0.34, -w*0.4); path(); c.strokeStyle = `rgba(186,156,196,${0.5*k})`; c.lineWidth = w*1.5; c.stroke(); c.strokeStyle = `rgba(160,132,196,${0.5*k})`; c.lineWidth = w*0.76; c.stroke(); c.restore();
    c.save(); c.globalCompositeOperation = 'overlay'; c.translate(w*0.2, w*0.24); path(); c.strokeStyle = `rgba(255,244,214,${0.3*k})`; c.lineWidth = w*0.9; c.stroke(); c.strokeStyle = `rgba(255,250,232,${0.42*k})`; c.lineWidth = w*0.4; c.stroke(); c.restore(); c.restore(); };
  const F2 = (c, pts, fill, line, lw = 0.012) => { if (!line || !fill || thin(fill)) return F(c, pts, fill, line, lw); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const x = p[p.length - 2], y = p[p.length - 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const m = Math.min(x1 - x0, y1 - y0); F(c, pts, fill); if (m > 0.09) volume(c, () => trace(c, pts), m, Math.min(1, 0.3 + m*0.9)); trace(c, pts); c.strokeStyle = line; c.lineWidth = lw; c.stroke(); };
  const O2 = (c, x, y, rx, ry, fill, line, lw = 0.012, rot = 0) => { if (!line || !fill || thin(fill) || Math.min(rx, ry) < 0.055) return O(c, x, y, rx, ry, fill, line, lw, rot); const path = () => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }; O(c, x, y, rx, ry, fill); volume(c, path, Math.min(rx, ry)*1.7, Math.min(1, 0.3 + Math.min(rx, ry)*1.5)); path(); c.strokeStyle = line; c.lineWidth = lw; c.stroke(); };
  /* a limb: three or more joints bend softly and thin out toward the end; a two-point one stays a pole */
  const soft = P => { const out = [], N = P.length; for (let i = 0; i < N - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(N - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k/6, s = [0, 1].map(j => { const cr = 0.5*(2*b[j] + (d[j] - a[j])*t + (2*a[j] - 5*b[j] + 4*d[j] - e[j])*t*t + (3*b[j] - a[j] - 3*d[j] + e[j])*t*t*t), ln = b[j] + (d[j] - b[j])*t; return ln + (cr - ln)*0.62; }); out.push(s); } } out.push(P[N - 1]); return out; };
  const T2 = (c, pts, col, w, ln = '#1a1028') => { c.lineJoin = 'round'; c.lineCap = 'round'; const joint = pts.length > 2 && w > 0.07 && pts.every(p => p.length === 2);
    if (!joint) { L(c, pts, ln, w + 0.045); L(c, pts, col, w); if (w > 0.055) { c.save(); c.translate(w*0.17, w*0.15); L(c, pts, DARK + '0.26)', w*0.56); c.restore(); c.save(); c.translate(-w*0.2, -w*0.18); L(c, pts, LITE + '0.36)', w*0.24); c.restore(); } return; }
    const Q = soft(pts), N = Q.length - 1, W = i => w*(1.16 - 0.36*i/N + 0.09*Math.sin(i/N*Math.PI*2)); const run = (col_, k, off, add = 0) => { c.strokeStyle = col_; for (let i = 0; i < N; i++) { const u = W(i); c.lineWidth = u*k + add; c.beginPath(); c.moveTo(Q[i][0] + u*off, Q[i][1] + u*off*0.8); c.lineTo(Q[i + 1][0] + u*off, Q[i + 1][1] + u*off*0.8); c.stroke(); } };
    /* one-piece strokes for the see-through layers, or the overlaps would show */
    const band = (col_, k, off) => { const A = [], B = []; for (let i = 0; i <= N; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1])/l, ny = (b[0] - a[0])/l, u = W(i), s = nx*0.62 + ny*0.78 > 0 ? 1 : -1; const o = u*off*s, h = u*k/2; A.push([Q[i][0] + nx*(o + h), Q[i][1] + ny*(o + h)]); B.push([Q[i][0] + nx*(o - h), Q[i][1] + ny*(o - h)]); } F(c, [...A, ...B.reverse()], col_); };
    run(ln, 1, 0, 0.045); run(col, 1, 0); band(DARK + '0.27)', 0.46, 0.25); band(LITE + '0.34)', 0.24, -0.23); };
  R.foeInk = { F: F2, O: O2, T2, volume, trace };
})();
