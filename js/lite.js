// v3.0.5 — Graphics: Super low, for weak phones and old laptops. Everything it does is here, and nothing here runs in the other two modes.
//   fewer pixels (game.js resize) · 30 pictures a second (game.js frame) · no blurred shadows · still skies · a foe in a fight is repainted 12 times a second · plain glows · a quiet page (body.lite in index.html)
(() => {
  const TAU = Math.PI*2, A = R.art; let main = null, want = 0;
  R.lite = 0; R.litePx = 400000;   /* about 850 x 480 */
  R.setLite = (on, ctx) => { main = ctx; R.lite = on ? 1 : 0; document.body.classList.toggle('lite', !!on); pics.clear(); foe.key = '';
    if (!on) { delete ctx.shadowBlur; delete ctx.fillText; return; }
    ctx.shadowBlur = 0; Object.defineProperty(ctx, 'shadowBlur', { configurable: true, get: () => 0, set: v => { want = v; } });
    /* words lean on their shadow to be readable: they get a thin dark edge instead */
    ctx.fillText = function(s, x, y, ...w){ if (want > 0) { const a = [this.strokeStyle, this.lineWidth, this.lineJoin]; this.strokeStyle = 'rgba(0,0,0,.78)'; this.lineWidth = 3; this.lineJoin = 'round'; this.strokeText(s, x, y, ...w); [this.strokeStyle, this.lineWidth, this.lineJoin] = a; } CanvasRenderingContext2D.prototype.fillText.call(this, s, x, y, ...w); }; };
  const sub = (o, k, f) => { const old = o && o[k]; if (typeof old !== 'function') return; o[k] = Object.assign(function(...a){ return R.lite && a[0] === main ? f(old, ...a) : old.apply(this, a); }, old); };

  // ── a sky is a picture: painted from one spot, again only when the place changes or every few seconds ──
  const pics = new Map();
  const still = (id, ctx, cam, W, H, time, key, paint) => { let p = pics.get(id); const w = Math.ceil(ctx.canvas.width*0.7), h = Math.ceil(ctx.canvas.height*0.7), full = w + 'x' + h + '|' + key;
    if (!p) { p = { cv: document.createElement('canvas'), key: '', t: -9, t0: -9 }; pics.set(id, p); }
    const fresh = full !== p.key; if (fresh || !p.cam || Math.hypot(cam.x - p.cam.x, cam.y - p.cam.y) > 7000) { p.cam = { x: cam.x, y: cam.y, z: cam.z }; if (fresh) p.t0 = time; p.key = full; p.t = -9; }
    if (time - p.t > (time - p.t0 < 3 ? 0.2 : 3) || time < p.t) { p.t = time; if (p.cv.width !== w || p.cv.height !== h) { p.cv.width = w; p.cv.height = h; } const g = p.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(w/W, 0, 0, h/H, 0, 0); g.save(); paint(g, p.cam); g.restore(); }
    ctx.drawImage(p.cv, 0, 0, W, H); };
  sub(R, 'hvnSkyBlend', (old, ctx, cam, W, H, time, a, b, t, k) => still('sky', ctx, cam, W, H, time, [a, b, Math.round((t || 0)*8), Math.round((k || 0)*8)].join(), (g, c) => old(g, c, W, H, time, a, b, t, k)));
  sub(R.wood, 'sky', (old, ctx, cam, W, H, time, night) => still('wood', ctx, cam, W, H, time, Math.round((+night || 0)*8), (g, c) => old(g, c, W, H, time, night)));
  sub(R.skyIsle, 'sky', (old, ctx, cam, W, H, time, k, S) => still('isle', ctx, cam, W, H, time, Math.round(k*8), (g, c) => old(g, c, W, H, time, k, S)));
  sub(R.oly, 'sky', (old, ctx, cam, W, H, time, L) => still('oly', ctx, cam, W, H, time, L && L.i, (g, c) => old(g, c, W, H, time, L)));
  sub(R.libScene, 'roomSky', (old, ctx, cam, W, H, time) => still('room', ctx, cam, W, H, time, '', (g, c) => old(g, c, W, H, time)));

  // ── drifting petals, light shafts and dark screen edges stay away; night stays dark, the red warning stays red ──
  sub(R.wood, 'ambient', () => {});
  sub(R.wood, 'air', (old, ctx, W, H, time, night) => { if (!night) return; ctx.fillStyle = 'rgba(5,8,42,.2)'; ctx.fillRect(0, 0, W, H); });
  sub(A, 'vignette', (old, ctx, W, H, rgb, ...a) => { if (rgb !== '0,0,0' && rgb !== '235,0,16') old(ctx, W, H, rgb, ...a); });

  // ── the glow behind a foe: one soft light in the colour of its form ──
  const rgbOf = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h/30) % 12; return Math.round(255*(l - s*Math.min(l, 1 - l)*Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return f(0) + ',' + f(8) + ',' + f(4); };
  sub(R, 'bossAura', (old, ctx, cx, cy, S, time, fi, boost) => { const F = BOSS_FORMS[Math.max(0, Math.min(BOSS_FORMS.length - 1, fi | 0))] || {}, h = F.rainbow || F.corrupt ? Math.round(((time*90) % 360)/10)*10 : F.h || 0, c = A.glowSprite(rgbOf(h, F.s == null ? 90 : F.s, F.l == null ? 55 : F.l)), r = S*(1.25 + 0.05*Math.sin(time*3) + 0.25*(boost || 0));
    ctx.save(); ctx.globalAlpha *= 0.6; ctx.drawImage(c, cx - r, cy - S*0.85 - r*1.15, r*2, r*2.3); ctx.globalAlpha *= 0.7; ctx.drawImage(c, cx - r*0.9, cy - r*0.24, r*1.8, r*0.48); ctx.restore(); });

  // ── one foe in a fight: painted on a sheet of its own, 12 times a second; between two paintings the sheet moves with it ──
  const foe = { cv: null, key: '', t: -9 };
  sub(R, 'boss', (old, ctx, id, x, y, S, time, o) => { if (!R.liteFight) return old(ctx, id, x, y, S, time, o);
    const m = ctx.getTransform(), q = foe, ax = m.a*x + m.c*y + m.e, ay = m.b*x + m.d*y + m.f, w = ctx.canvas.width, h = ctx.canvas.height, pad = Math.round(w*0.08), key = id + '|' + w + 'x' + h, tol = Math.abs(m.a)*0.012;
    const same = key === q.key && time >= q.t && time - q.t < 1/12 && Math.abs(S/q.S - 1) < 0.01 && Math.abs(m.a - q.m.a) < tol && Math.abs(m.b - q.m.b) < tol && Math.abs(m.c - q.m.c) < tol && Math.abs(m.d - q.m.d) < tol && Math.hypot(ax - q.x, ay - q.y) < pad;
    if (!same) { if (!q.cv) q.cv = document.createElement('canvas'); if (q.cv.width !== w + pad*2 || q.cv.height !== h + pad*2) { q.cv.width = w + pad*2; q.cv.height = h + pad*2; } const g = q.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.cv.width, q.cv.height); g.setTransform(m.a, m.b, m.c, m.d, m.e + pad, m.f + pad); g.lineCap = ctx.lineCap; g.lineJoin = ctx.lineJoin; g.save(); old(g, id, x, y, S, time, o); g.restore(); Object.assign(q, { key, t: time, S, m, x: ax, y: ay }); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(q.cv, ax - q.x - pad, ay - q.y - pad); ctx.restore(); });
})();
