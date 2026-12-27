// v2.30.0 — how giants are framed in a fight. (Yggdrasil herself: render79)
// Same kit as the other giants (render25/render32). Units inside the drawer: 1 = S, the foot of the trunk at (0,0), up is −y.
'use strict';
(() => {
  const TAU = Math.PI*2, PI = Math.PI, X = R.extra, K = R.bossKit, { part, put, glow, motes, F, O, L, grad } = K;
  const Q = R.foeKit, { seg, eIn, eOut, lerp, rnd, fade, lit, poly, glowDot, impact, cracks, pillar, rgb } = Q;
  const rand = seed => () => (seed = (seed*16807) % 2147483647)/2147483647;

  // the giants. pl = size of your side in a fight · body = colossal: too big to fit, only the body is shown
  // (face = height of its face over its foot, sink = how much goes under the floor, hw = half width, in art units)
  // mk = size on the map · map = how the camera draws back there (near = from how far, z = zoom, pan = looking up, reach = fight button)
  R.bossFrame = {
    h_zeus:      { pl: 0.5,  body: 1, mk: 1.9,  face: 2.3,  sink: 0.45, hw: 1.6,  map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_poseidon:  { pl: 0.5,  body: 1, mk: 1.85, face: 2.25, sink: 0.45, hw: 1.95, map: { near: 1600, z: 0.24, pan: 620, reach: 620 } },
    h_ophanim:   { pl: 0.5,  body: 1, mk: 2.1,  face: 1.75, sink: 0.2,  hw: 2.2,  map: { near: 2300, z: 0.24, pan: 660, reach: 650 } },
    h_seraphim:  { pl: 0.5,  body: 1, mk: 2.2,  face: 2.15, sink: 0.45, hw: 2.3,  map: { near: 1900, z: 0.25, pan: 620, reach: 600 } },
    h_deus:      { pl: 0.46, body: 1, mk: 2.5,  face: 2.25, sink: 0.5,  hw: 1.95, map: { near: 2100, z: 0.22, pan: 760, reach: 650 } },
    h_veiled: { pl: 0.72 }, h_lucifer: { pl: 0.74 }, h_commander: { pl: 0.74 }, h_metatron: { pl: 0.74 }, h_cherub: { pl: 0.76 } };
  for (const b of R.HEAVEN_BOSSES) { const f = R.bossFrame[b.id]; if (f && f.mk) b.mk = f.mk; }

  let puffSpr = null;   // a soft cloud puff, painted once
  const puff = () => puffSpr || (puffSpr = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,252,255,1)'); r.addColorStop(0.55, 'rgba(255,252,255,0.7)'); r.addColorStop(1, 'rgba(255,252,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })());
  // a colossus is told apart by what is small beside it: birds around it, cloud about its feet (not in the little codex pictures)
  function beside(ctx, S, time, f, cloud){
    ctx.save(); ctx.scale(S, S);
    if (cloud) { const a0 = ctx.globalAlpha; for (let i = 0; i < 7; i++) { const t = (time*0.012 + i/7) % 1, x = (t - 0.5)*f.hw*2.5, y = -0.08 - (i % 3)*0.13; ctx.globalAlpha = a0*0.5*Math.sin(Math.PI*t);
        for (const [dx, dy, rx, ry] of [[0, 0, 0.66, 0.2], [-0.34, 0.04, 0.42, 0.15], [0.36, -0.03, 0.46, 0.16], [0.05, -0.1, 0.3, 0.17]]) ctx.drawImage(puff(), x + dx - rx, y + dy - ry, rx*2, ry*2); } ctx.globalAlpha = a0; }
    ctx.strokeStyle = '#2c2440'; ctx.lineWidth = 0.013; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = time*(0.17 + (i % 3)*0.04) + i*0.83, x = Math.cos(a)*f.hw*(0.72 + (i % 3)*0.2), y = -f.face*(0.55 + (i % 4)*0.17) + Math.sin(a)*0.22, w = 0.05, up = Math.sin(time*8 + i*2)*0.028;
      ctx.beginPath(); ctx.moveTo(x - w, y - up); ctx.quadraticCurveTo(x - w*0.4, y - 0.022, x, y); ctx.quadraticCurveTo(x + w*0.4, y - 0.022, x + w, y - up); ctx.stroke(); }
    ctx.restore();
  }
  for (const [id, cloud] of [['h_zeus', 0], ['h_poseidon', 0], ['h_ophanim', 1], ['h_seraphim', 1], ['h_deus', 1]]) { const art = X[id], f = R.bossFrame[id]; X[id] = (ctx, S, time, v) => { art(ctx, S, time, v); if (S > 100) beside(ctx, S, time, f, cloud); }; }
})();
