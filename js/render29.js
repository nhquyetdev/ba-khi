// v2.17.0 Heaven backdrop. We look down from the sky islands: a sea of clouds in three depths, sunlight and drifting motes.
// Each layer scrolls by its own depth, so far things move slowly; nothing is pinned to the player.
// Drawn at half size (it is all soft), then stretched once.
(() => { const TAU = Math.PI*2;
  const hash = (i, j, k) => { const s = Math.sin(i*127.1 + j*311.7 + k*74.7)*43758.5453; return s - Math.floor(s); };
  const make = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const blob = (g, x, y, r, rgb, a) => { const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(${rgb},${a})`); l.addColorStop(0.62, `rgba(${rgb},${a*0.8})`); l.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = l; g.fillRect(x - r, y - r, r*2, r*2); };
  // a cumulus: shadowed belly, then bright heads lit from the top left
  const clouds = new Map();
  function cloud(key, lit, shade, v){ const id = key + v; let c = clouds.get(id); if (c) return c;
    c = make(512, 288, g => { const rnd = k => hash(v, k, 3), puffs = []; for (let i = 0; i < 16; i++) { const t = i/15, x = 80 + t*352 + (rnd(i) - 0.5)*46, hump = Math.sin(t*Math.PI), y = 178 - hump*(34 + rnd(i + 40)*52), r = 30 + hump*44 + rnd(i + 80)*18; puffs.push([x, y, r]); }
      for (const [x, y, r] of puffs) blob(g, x + 8, y + 30, r*0.98, shade, 0.85); for (const [x, y, r] of puffs) blob(g, x, y + 4, r*0.9, lit, 0.72); for (const [x, y, r] of puffs) blob(g, x - r*0.18, y - r*0.24, r*0.52, '255,255,255', 0.34); });
    clouds.set(id, c); return c; }
  const glowSpr = new Map(); const glow = rgb => { let c = glowSpr.get(rgb); if (!c) { c = make(128, 128, g => blob(g, 64, 64, 64, rgb, 1)); glowSpr.set(rgb, c); } return c; };
  // sky colours top→bottom, cloud light/shade per depth, sun, motes
  const DAY = { sky: ['#23428c', '#4a74c4', '#8fb2e8', '#e9ddc8'], far: ['172,196,238', '120,148,206'], mid: ['214,226,250', '146,170,220'], near: ['236,240,250', '150,170,220'], sun: '255,240,196', ray: 0.07, mote: '255,246,200' };
  const TH = { city: DAY,
    hub:     { ...DAY, sky: ['#2c4c94', '#5c84cc', '#a4c0ee', '#f6dcb8'], near: ['250,236,224', '170,160,208'] },
    gate:    { sky: ['#4a4c9c', '#8c84c8', '#e2c0dc', '#ffe8b8'], far: ['206,176,220', '150,130,196'], mid: ['244,212,226', '176,152,206'], near: ['255,240,224', '214,172,200'], sun: '255,230,170', ray: 0.11, mote: '255,230,150' },
    garden:  { sky: ['#1f5c8c', '#4f9cb8', '#a8d8d0', '#f4eab4'], far: ['160,206,216', '104,160,190'], mid: ['208,236,226', '130,178,196'], near: ['250,252,232', '164,200,196'], sun: '255,244,180', ray: 0.09, mote: '255,200,220' },
    ruin:    { sky: ['#140f2c', '#362655', '#76486e', '#c07c60'], far: ['92,70,120', '50,38,84'], mid: ['140,100,140', '70,48,98'], near: ['186,134,142', '94,60,108'], sun: '255,140,110', ray: 0.05, mote: '255,150,90', fall: 1 },
    library: { sky: ['#05061a', '#0e1138', '#1d1c54', '#3a2a66'], stars: 1, neb: ['70,80,210', '130,60,180', '40,130,190'], mote: '170,190,255' },
    summit:  { sky: ['#050400', '#120d04', '#2e2208', '#6e5218'], stars: 1, neb: ['200,150,50', '120,90,30', '230,190,90'], sun: '255,225,140', ray: 0.13, mote: '255,220,130' } };
  /* v2.47 a sky for each day of the road to Deus */
  Object.assign(TH, {
    d_light: { sky: ['#1a1630', '#5c5478', '#c8bcc8', '#fff2d8'], far: ['150,140,170', '90,82,120'], mid: ['206,196,210', '120,110,146'], near: ['250,244,240', '160,150,176'], sun: '255,246,220', ray: 0.12, mote: '255,255,255' },
    d_water: { sky: ['#0c3c7c', '#2078b8', '#6cc0e4', '#d8f4f8'], far: ['130,190,226', '70,130,190'], mid: ['186,226,244', '100,164,212'], near: ['236,250,255', '140,196,226'], sun: '220,250,255', ray: 0.09, mote: '210,245,255' },
    d_land:  { sky: ['#2c74a8', '#6cb8d8', '#c0ecd8', '#fff4bc'], far: ['168,216,226', '104,168,196'], mid: ['216,242,232', '136,190,196'], near: ['254,255,240', '176,212,196'], sun: '255,246,180', ray: 0.09, mote: '255,250,190' },
    d_stars: { sky: ['#04041c', '#0c0c40', '#241c6c', '#4c3488'], stars: 1, neb: ['80,90,230', '150,70,200', '220,160,80'], mote: '255,240,180' },
    d_life:  { sky: ['#1c5c94', '#48a8b8', '#ffc4a4', '#ffe8b8'], far: ['190,190,206', '110,140,176'], mid: ['250,206,196', '170,150,180'], near: ['255,240,220', '226,176,170'], sun: '255,226,170', ray: 0.1, mote: '220,255,250' },
    d_clay:  { sky: ['#4c2450', '#a04c58', '#e89460', '#ffdc9c'], far: ['170,96,110', '104,56,92'], mid: ['226,146,116', '140,76,92'], near: ['255,206,160', '196,116,100'], sun: '255,210,140', ray: 0.1, mote: '255,214,170' },
    d_rest:  { sky: ['#e8d8b0', '#f8ecd0', '#fffaf0', '#ffffff'], far: ['250,240,220', '224,208,184'], mid: ['255,250,240', '236,222,204'], near: ['255,255,255', '244,232,216'], sun: '255,250,230', ray: 0.12, mote: '255,240,200' } });
  let bg = null;
  function layer(g, W, H, cam, time, U, par, size, alpha, cols, key, drift, seed, density){
    const cw = 560*size*U, ch = 340*size*U, ox = cam.x*par*0.45 - time*drift, oy = cam.y*par*0.28;
    for (let i = Math.floor(ox/cw) - 1; i <= Math.floor((ox + W)/cw) + 1; i++) for (let j = Math.floor(oy/ch) - 1; j <= Math.floor((oy + H)/ch) + 1; j++) { if (hash(i, j, seed) > density) continue;
      const w = 560*size*U*(0.75 + hash(i, j, seed + 3)*0.65), h = w*0.5625, x = i*cw + hash(i, j, seed + 1)*cw*0.7 - ox, y = j*ch + hash(i, j, seed + 2)*ch*0.7 - oy;
      if (x > W || y > H || x + w < 0 || y + h < 0) continue; g.globalAlpha = alpha; const im = cloud(key, cols[0], cols[1], Math.floor(hash(i, j, seed + 4)*6)); if (hash(i, j, seed + 5) < 0.5) g.drawImage(im, x, y, w, h); else { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); g.restore(); } }
    g.globalAlpha = 1; }
  function paint(g, W, H, cam, time, th, U){
    const T = TH[th] || DAY, sk = g.createLinearGradient(0, 0, 0, H); T.sky.forEach((c, i) => sk.addColorStop(i/(T.sky.length - 1), c)); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    if (T.neb) { g.save(); g.globalCompositeOperation = 'lighter'; const cw = 700*U, ox = cam.x*0.02, oy = cam.y*0.02;
      for (let i = Math.floor(ox/cw) - 1; i <= Math.floor((ox + W)/cw) + 1; i++) for (let j = Math.floor(oy/cw) - 1; j <= Math.floor((oy + H)/cw) + 1; j++) { const h = hash(i, j, 21); if (h > 0.7) continue; const r = (260 + hash(i, j, 22)*320)*U; g.globalAlpha = 0.2; g.drawImage(glow(T.neb[Math.floor(hash(i, j, 23)*3)]), i*cw + hash(i, j, 24)*cw - ox - r, j*cw + hash(i, j, 25)*cw - oy - r*0.6, r*2, r*1.2); }
      g.restore(); }
    if (T.sun) { g.save(); g.globalCompositeOperation = 'lighter'; const sx = th === 'summit' ? W*0.5 : W*0.14, sy = -H*0.04, r = Math.max(W, H)*0.55; g.globalAlpha = th === 'ruin' ? 0.3 : 0.45; g.drawImage(glow(T.sun), sx - r, sy - r, r*2, r*2);
      // slow shafts of light
      for (let k = 0; k < 6; k++) { const a = (th === 'summit' ? 0.75 : 0.3) + k*0.22 + Math.sin(time*0.07 + k*2)*0.04, wd = 0.03 + 0.025*hash(k, 1, 9), L = Math.hypot(W, H); g.globalAlpha = T.ray*(0.7 + 0.3*Math.sin(time*0.23 + k*1.9)); const lg = g.createLinearGradient(sx, sy, sx + Math.cos(a)*L, sy + Math.sin(a)*L); lg.addColorStop(0, `rgba(${T.sun},1)`); lg.addColorStop(1, `rgba(${T.sun},0)`); g.fillStyle = lg; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - wd)*L, sy + Math.sin(a - wd)*L); g.lineTo(sx + Math.cos(a + wd)*L, sy + Math.sin(a + wd)*L); g.fill(); }
      g.restore(); }
    if (T.far) { layer(g, W, H, cam, time, U, 0.05, 0.42, 0.55, T.far, th + 'f', 3, 31, 0.82); layer(g, W, H, cam, time, U, 0.13, 0.75, 0.68, T.mid, th + 'm', 6, 47, 0.6); layer(g, W, H, cam, time, U, 0.3, 1.35, 0.66, T.near, th + 'n', 11, 63, 0.34);
      const hz = g.createLinearGradient(0, H*0.55, 0, H); hz.addColorStop(0, `rgba(${T.near[0]},0)`); hz.addColorStop(1, `rgba(${T.near[0]},0.22)`); g.fillStyle = hz; g.fillRect(0, H*0.55, W, H*0.45); } }
  R.hvnSkyZ = (ctx, cam, W, H, time, th, stairK) => { const k = 0.5, w = Math.ceil(W*k), h = Math.ceil(H*k), U = Math.max(0.55, Math.min(1.5, W/1280));
    if (!bg) bg = document.createElement('canvas'); if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; }
    const g = bg.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); paint(g, W, H, cam, time, th, U); ctx.drawImage(bg, 0, 0, W, H);
    const T = TH[th] || DAY, A0 = ctx.globalAlpha;
    if (T.stars || stairK > 0.5) { ctx.save(); for (let L = 0; L < 2; L++) { const par = 0.015 + L*0.03, n = L ? 40 : 110; for (let i = 0; i < n; i++) { const x = ((hash(i, L, 5)*W - cam.x*par) % W + W) % W, y = ((hash(i, L, 6)*H - cam.y*par*0.62) % H + H) % H, tw = 0.45 + 0.55*Math.abs(Math.sin(time*(0.6 + hash(i, L, 7)) + i)); ctx.globalAlpha = A0*tw*(L ? 0.95 : 0.6); ctx.fillStyle = th === 'summit' ? '#ffeebb' : '#e6ecff'; const s = L ? 2.2 : 1.3; ctx.fillRect(x, y, s, s); } }
      const m = (time*0.11) % 1, sn = Math.floor(time*0.11); if (m < 0.09) { const x = hash(sn, 1, 8)*W*0.8 + m*2600, y = hash(sn, 2, 8)*H*0.5 + m*900, lg = ctx.createLinearGradient(x - 90, y - 32, x, y); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0.9)'); ctx.globalAlpha = A0*(1 - m/0.09); ctx.strokeStyle = lg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 90, y - 32); ctx.lineTo(x, y); ctx.stroke(); }
      ctx.restore(); }
    // drifting motes of light (petals in the garden, embers in the ruin)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const spr = glow(T.mote);
    for (let i = 0; i < 34; i++) { const dep = 0.35 + hash(i, 3, 2)*0.75, span = H + 80, v = (T.fall ? 16 : -11)*dep, x = ((hash(i, 1, 2)*(W + 80) - cam.x*dep*0.42 + Math.sin(time*0.4 + i)*22) % (W + 80) + W + 80) % (W + 80) - 40, y = ((hash(i, 2, 2)*span - cam.y*dep*0.26 + time*v) % span + span) % span - 40, r = (3 + 6*hash(i, 4, 2))*dep;
      ctx.globalAlpha = A0*(0.25 + 0.35*Math.abs(Math.sin(time*0.9 + i*2.1))); ctx.drawImage(spr, x - r, y - r, r*2, r*2); }
    ctx.restore();
    if (stairK > 0) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, stairK*0.9)})`; ctx.fillRect(0, 0, W, H); const sg = ctx.createRadialGradient(W/2, 0, 0, W/2, 0, H); sg.addColorStop(0, `rgba(255,235,170,${0.5*stairK})`); sg.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
})();
