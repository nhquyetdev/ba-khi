// v2.22.0 — speed. The look stays the same, the work per frame gets smaller:
// island ground is painted once into tiles and reused · the sky is repainted a few times a second instead of every frame ·
// soft glows are stored pictures instead of a new gradient each time.
(() => { const TAU = Math.PI*2, A = R.art;

  // ── ground tiles ──
  const T = 512, cache = new Map(); let frame = 0, lastWant = 0, wantNow = 0;
  A.newFrame = () => { frame++; lastWant = wantNow; };
  function tile(id, q, i, j, paint, max){ let c = cache.get(id);
    if (c) { cache.delete(id); cache.set(id, c); c.used = frame; return c; }
    if (cache.size >= max) { const [k0, c0] = cache.entries().next().value; if (c0.used !== frame) { cache.delete(k0); c = c0; } }   // reuse the oldest canvas
    if (!c) c = document.createElement('canvas'); c.width = c.height = T + 2; c.used = frame;                                        // 1px bleed on each side: no seams
    const g = c.getContext('2d'); g.setTransform(q, 0, 0, q*R.SQ, 1 - i*T, 1 - j*T); paint(g); cache.set(id, c); return c; }
  // paint(g) draws in world units around (0, 0); (sx, sy) is where that point is on screen; ext = how far paint() reaches.
  // The caller clips to the shape first.
  A.tiles = (ctx, key, sx, sy, z, ext, paint) => {
    const m = ctx.getTransform(), want = (R.tz || z)*m.a; wantNow = want;
    // while the zoom is animating, paint at a few fixed sizes and stretch; once it rests, paint at the exact size
    const steady = Math.abs(want - lastWant) < want*0.001, q = steady ? Math.round(want*2000)/2000 : Math.pow(2, Math.round(Math.log2(want)*4)/4);
    const k = z*m.a/q, one = Math.abs(k - 1) < 0.003, s = one ? 1 : k, step = T*s;
    let ox = m.a*sx + m.e, oy = m.d*sy + m.f; if (one) { ox = Math.round(ox); oy = Math.round(oy); }
    const W = ctx.canvas.width, H = ctx.canvas.height, nx = Math.ceil(ext*q/T), ny = Math.ceil(ext*q*R.SQ/T);
    const i0 = Math.max(Math.floor(-ox/step), -nx), i1 = Math.min(Math.floor((W - ox)/step), nx - 1), j0 = Math.max(Math.floor(-oy/step), -ny), j1 = Math.min(Math.floor((H - oy)/step), ny - 1);
    const max = Math.max(90, (Math.ceil(W/T) + 1)*(Math.ceil(H/T) + 1)*4), id = (i, j) => key + '|' + q + '|' + i + '|' + j; let painted = 0;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const n = id(i, j); if (!cache.has(n)) painted++; ctx.drawImage(tile(n, q, i, j, paint, max), ox + i*step - s, oy + j*step - s, (T + 2)*s, (T + 2)*s); }
    ctx.restore();
    // nothing new this frame: prepare one tile just off screen, so walking does not stutter
    if (!painted && steady) ahead: for (let j = Math.max(j0 - 1, -ny); j <= Math.min(j1 + 1, ny - 1); j++) for (let i = Math.max(i0 - 1, -nx); i <= Math.min(i1 + 1, nx - 1); i++) { const n = id(i, j); if (!cache.has(n)) { tile(n, q, i, j, paint, max); break ahead; } } };

  // does this ellipse hide the whole screen? (then nothing under it, and none of its own rim, can be seen)
  A.covers = (ctx, sx, sy, rx, ry) => { const m = ctx.getTransform(), X = m.a*sx + m.e, Y = m.d*sy + m.f, a = rx*m.a - 4, b = ry*m.d - 4, W = ctx.canvas.width, H = ctx.canvas.height;
    if (a <= 0 || b <= 0) return false; const u = Math.max(Math.abs(X), Math.abs(W - X))/a, v = Math.max(Math.abs(Y), Math.abs(H - Y))/b; return u*u + v*v < 1; };

  // ── stored glows ──  dark = fade toward black (the older glow helpers did that)
  const glows = new Map();
  A.glowSprite = (rgb, dark) => { const id = rgb + (dark ? 'd' : ''); let c = glows.get(id); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(1, dark ? 'rgba(0,0,0,0)' : `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    if (glows.size > 80) glows.clear(); glows.set(id, c); return c; };

  // ── screen edges darkening (and the red warning) ──
  const edges = new Map();
  A.vignette = (ctx, W, H, rgb, alpha, inner) => { const id = W + 'x' + H + rgb + inner; let c = edges.get(id);
    if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(W/4); c.height = Math.ceil(H/4); const g = c.getContext('2d'); g.scale(c.width/W, c.height/H);
      const r = g.createRadialGradient(W/2, H/2, Math.min(W, H)*inner, W/2, H/2, Math.max(W, H)*0.75); r.addColorStop(0, `rgba(${rgb},0)`); r.addColorStop(1, `rgba(${rgb},1)`); g.fillStyle = r; g.fillRect(0, 0, W, H);
      if (edges.size > 6) edges.clear(); edges.set(id, c); }
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0*Math.max(0, Math.min(1, alpha)); ctx.drawImage(c, 0, 0, W, H); ctx.globalAlpha = a0; };

  // ── sky: kept as a picture, repainted about 12 times a second (more often while the clouds are sliding) ──
  const sky0 = R.hvnSkyBlend, sky = { cv: null, key: '', t: -9, x: 0, y: 0 };
  R.hvnSkyBlend = (ctx, cam, W, H, time, a, b, t, stairK) => {
    const k = stairK > 0 || /library|summit/.test(a + ' ' + b) ? 1 : 0.67, w = Math.ceil(W*k), h = Math.ceil(H*k), key = [w, h, a, b, Math.round(t*30), Math.round(stairK*60)].join();   // stars stay sharp
    if (!sky.cv) sky.cv = document.createElement('canvas');
    if (key !== sky.key || time - sky.t > 1/12 || Math.hypot(cam.x - sky.x, cam.y - sky.y)*0.135 > 2) { const c = sky.cv; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const g = c.getContext('2d'); g.save(); g.setTransform(k, 0, 0, k, 0, 0); sky0(g, cam, W, H, time, a, b, t, stairK); g.restore(); Object.assign(sky, { key, t: time, x: cam.x, y: cam.y }); }
    ctx.drawImage(sky.cv, 0, 0, W, H); };
})();
