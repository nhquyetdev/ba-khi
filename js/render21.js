// v2.16 — Back pieces ("cánh"): wings, floating swords, spirit hands… drawn behind the stickman.
// R.wings(ctx, geo, kind, level 0..5, time). geo comes from stickman() (facing-right space, behind = -x).
// Six levels: 0 basic · 1 ridge lights up · 2 glow + falling motes · 3 a lower pair + ornaments · 4 a rune crest behind · 5 (hidden quests) a third pair, ground seal, stars.
(() => {
  const TAU = Math.PI*2;
  const SIZE = [0.46, 0.62, 0.76, 0.9, 1.02, 1.14];
  R.WING_KINDS = ['demon', 'seraph', 'swords', 'hands', 'phoenix', 'crystal', 'bone', 'astral'];
  R.WING_ONE = { astral: 1 }; // single-level wings (hidden achievement): always full size
  R.WING_MAX = 5;
  const TINT = { demon: '255,80,30', seraph: '150,200,255', swords: '120,220,255', hands: '255,190,80', phoenix: '255,190,60', crystal: '200,140,255', bone: '180,80,235', astral: '90,160,255' };

  // the arch of a feathered wing (local space: +x outward, -y up)
  const arch = u => { const a = 1 - u; return [a*a*4 + 2*a*u*30 + u*u*80, a*a*(-2) + 2*a*u*(-62) + u*u*(-38)]; };
  /* v2.27.2 the third (top) pair: its own up-and-out arch from the same root as the main pair. a0 → a1 = feather angle from root to tip */
  const bez = (s, u) => { const a = 1 - u; return [a*a*s.p0[0] + 2*a*u*s.p1[0] + u*u*s.p2[0], a*a*s.p0[1] + 2*a*u*s.p1[1] + u*u*s.p2[1]]; };
  const TOP = { sc: 0.86, p0: [3, -4], p1: [8, -58], p2: [60, -78], a0: 1.0, a1: -0.55 };
  const TOP_BONE = { sc: 0.86, el: [9, -30], wr: [20, -54], tips: [[52, -86], [68, -61], [58, -37], [36, -23]], end: [5, -3] };
  const feather = (ctx, L, w, rag) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L*0.45, -w, L, 0);
    if (rag) { ctx.lineTo(L*0.86, w*0.35); ctx.lineTo(L*0.93, w*0.6); ctx.lineTo(L*0.74, w*0.7); } ctx.quadraticCurveTo(L*0.45, w, 0, 0); ctx.closePath(); };

  // ---- feathered wings (demon / seraph / phoenix / astral). sub = one of the extra lower/upper pairs: no ornaments ----
  function feathered(ctx, kind, lv, time, sub, sh){
    const t = Math.max(1, lv), at = sh ? u => bez(sh, u) : arch;
    const rows = [ { n: lv ? 7 + lv : 6, len: [20, lv >= 5 && kind !== 'astral' ? 57 : 50], w: 4.6, off: 0 },   // primaries (back)
                   { n: lv ? 6 + lv : 5, len: [13, 30], w: 4.2, off: 0.04 } ];                                // secondaries
    if (lv >= 1) rows.push({ n: 7, len: [7, 14], w: 3.6, off: 0.08 });                                        // coverts (front, on the arch)
    rows.forEach((r, ri) => { for (let i = 0; i < r.n; i++) {
      const u = 0.06 + (i/(r.n - 1))*0.9, [ax, ay] = at(Math.min(1, u + r.off*0.3)), sway = Math.sin(time*2.2 + i*0.7 + ri)*0.05;
      const ang = (sh ? sh.a0 + (sh.a1 - sh.a0)*u : 1.75 - u*1.45) + sway - ri*0.12, flick = kind === 'phoenix' || kind === 'astral' ? 1 + Math.sin(time*9 + i*1.7)*0.08 : 1;
      const L = (r.len[0] + (r.len[1] - r.len[0])*u)*flick*(ri === 2 ? 1 : 0.86 + t*0.035);
      ctx.save(); ctx.translate(ax, ay + ri*2); ctx.rotate(ang);
      if (kind === 'demon') { const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, ri === 2 ? '#2e1620' : '#1a1018'); g.addColorStop(0.7, '#08060a'); g.addColorStop(1, lv >= 4 && ri === 0 ? '#8a1c08' : '#050407'); ctx.fillStyle = g; feather(ctx, L, r.w, ri < 2 && lv > 0); ctx.fill();
        ctx.strokeStyle = lv ? 'rgba(255,100,45,0.5)' : 'rgba(176,160,215,0.5)'; ctx.lineWidth = 0.65; ctx.stroke(); }   // the rim keeps black wings readable on dark ground
      else if (kind === 'seraph') { const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, ri === 2 ? '#e8f4ff' : '#eef6ff'); g.addColorStop(1, lv >= 4 && ri === 0 ? '#ffd368' : ri === 0 ? '#8fc8ff' : '#c4e2ff'); ctx.fillStyle = g; feather(ctx, L, r.w, false); ctx.fill();
        ctx.strokeStyle = 'rgba(90,140,230,0.45)'; ctx.lineWidth = 0.5; ctx.stroke(); }
      else if (kind === 'astral') { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(235,250,255,0.95)'); g.addColorStop(0.35, 'rgba(90,180,255,0.85)'); g.addColorStop(0.75, 'rgba(40,90,255,0.55)'); g.addColorStop(1, 'rgba(30,40,220,0)'); ctx.fillStyle = g; feather(ctx, L*1.08, r.w*1.1, false); ctx.fill(); }
      else { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,250,215,0.95)'); g.addColorStop(0.35, 'rgba(255,205,80,0.85)'); g.addColorStop(0.75, 'rgba(255,130,25,0.55)'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; feather(ctx, L*1.08, r.w*1.1, false); ctx.fill(); }
      ctx.restore(); } });
    // bone / ridge along the arch
    ctx.beginPath(); for (let k = 0; k <= 16; k++) { const [x, y] = at(k/16); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    const curl = (col, gem) => { const [x, y] = arch(0.5); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const a = k*0.42, r = 7 - k*0.3; k ? ctx.lineTo(x + Math.cos(a)*r, y - 3 + Math.sin(a)*r) : ctx.moveTo(x + r, y - 3); } ctx.stroke(); ctx.fillStyle = gem; ctx.beginPath(); ctx.ellipse(x, y - 3, 1.8, 2.6, 0.5, 0, TAU); ctx.fill(); };
    const tip = col => { const [x, y] = arch(0.95), p = 0.5 + 0.5*Math.sin(time*2), gr = ctx.createRadialGradient(x, y, 0, x, y, 30); gr.addColorStop(0, `rgba(${col},${0.4*p})`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(x - 30, y - 30, 60, 60); };
    if (kind === 'demon') { ctx.strokeStyle = '#0a0608'; ctx.lineWidth = lv ? 5 : 4; ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const p = 0.55 + 0.45*Math.sin(time*2.4);
      if (lv) { ctx.strokeStyle = `rgba(255,${120 + 60*p | 0},30,${0.45 + 0.35*p})`; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = `rgba(255,230,140,${0.55*p})`; ctx.lineWidth = 0.8; ctx.stroke(); }
      else { ctx.strokeStyle = 'rgba(176,160,215,0.55)'; ctx.lineWidth = 0.8; ctx.stroke(); }
      if (lv >= 3 && !sub) { const [x, y] = arch(0.52); const g = ctx.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, `rgba(255,220,120,${0.9*p})`); g.addColorStop(0.4, `rgba(255,120,20,${0.5*p})`); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 12, y - 12, 24, 24);
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1c0c0a'; ctx.strokeStyle = 'rgba(255,120,40,0.85)'; ctx.lineWidth = 0.7; for (const [u, hgt] of lv >= 5 ? [[0.3, 7], [0.52, 12], [0.72, 8]] : [[0.52, 10]]) { const [hx, hy] = arch(u); ctx.beginPath(); ctx.moveTo(hx - 3, hy - 1); ctx.quadraticCurveTo(hx - 2, hy - hgt, hx + 3, hy - hgt - 2); ctx.quadraticCurveTo(hx + 1, hy - hgt*0.5, hx + 3.5, hy); ctx.closePath(); ctx.fill(); ctx.stroke(); } }   // horn-claws on the wrist
      ctx.restore(); }
    else if (kind === 'phoenix') { ctx.save(); ctx.strokeStyle = '#a86a10'; ctx.lineWidth = lv ? 4.2 : 2.6; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,215,110,0.95)'; ctx.lineWidth = lv ? 2 : 1; ctx.stroke(); if (lv) { ctx.strokeStyle = 'rgba(90,230,220,0.7)'; ctx.lineWidth = 0.7; ctx.stroke(); } /* gold ridge, teal inlay */
      if (lv >= 3 && !sub) curl('rgba(255,220,120,0.95)', 'rgba(90,240,230,0.95)'); if (lv >= 4 && !sub) tip('255,235,160');
      ctx.restore(); }
    else if (kind === 'astral') { ctx.save(); ctx.strokeStyle = '#1b3f8a'; ctx.lineWidth = 4.2; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(170,215,255,0.95)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(120,255,250,0.7)'; ctx.lineWidth = 0.7; ctx.stroke();
      if (lv >= 5) { curl('rgba(190,230,255,0.95)', 'rgba(255,255,255,0.95)'); tip('170,220,255'); }
      ctx.restore(); }
    else if (kind === 'seraph') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; if (lv) { ctx.strokeStyle = 'rgba(120,190,255,0.7)'; ctx.lineWidth = 2.4; ctx.stroke(); } ctx.strokeStyle = 'rgba(230,245,255,0.9)'; ctx.lineWidth = 0.9; ctx.stroke();
      if (lv >= 3 && !sub) for (const u of lv >= 4 ? [0.22, 0.42, 0.62] : [0.3, 0.55]) { const [x, y] = arch(u); ctx.fillStyle = lv >= 4 ? 'rgba(255,214,110,0.95)' : 'rgba(140,200,255,0.9)'; ctx.beginPath(); ctx.ellipse(x, y + 3, 2.2, 3.4, 0.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 0.6, y + 1.8, 0.8, 0, TAU); ctx.fill(); }
      if (lv >= 4 && !sub) tip('255,230,170'); ctx.restore(); }
  }

  // ---- Vạn Kiếm: a 150° fan of swords low on the back, always turning right; a sword fades out at the right end and fades back in on the left ----
  const SW_STYLE = [ { n: 3, len: 34, st: 'iron' }, { n: 4, len: 40, st: 'ice' }, { n: 5, len: 44, st: 'azure' }, { n: 6, len: 48, st: 'amethyst' }, { n: 7, len: 52, st: 'crimson' }, { n: 8, len: 56, st: 'sovereign' } ];
  const SW_PAL = { iron:     { a: '#d2d8e0', b: '#737d8c', grip: '#2a2018', guard: '#98a2ae', glow: '190,200,215', gem: '#e4eaf2' },
                   azure:    { a: '#7fa6ff', b: '#2d4fb8', grip: '#14204a', guard: '#c9d6ff', glow: '140,180,255', gem: '#e8f0ff' },
                   amethyst: { a: '#c89cff', b: '#6a34b8', grip: '#2a1444', guard: '#e2c8ff', glow: '200,130,255', gem: '#ffe0ff' },
                   crimson:  { a: '#ff7a7a', b: '#a8142a', grip: '#3a0810', guard: '#ffd28a', glow: '255,70,70',  gem: '#ffe6b0' },
                   sovereign:{ a: '#fff8dc', b: '#e6ac2a', grip: '#4a3208', guard: '#ffffff', glow: '255,225,120', gem: '#8fe8ff' } };
  function iceSword(ctx, L, a){                 // drawn along +x: pommel at 0, tip at L
    const g0 = L*0.2, w = L*0.075;
    ctx.fillStyle = '#3d8fb4'; ctx.fillRect(0, -w*0.35, g0, w*0.7);
    ctx.beginPath(); ctx.moveTo(-w*0.6, 0); ctx.lineTo(0, -w*0.5); ctx.lineTo(w*0.3, 0); ctx.lineTo(0, w*0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5fb3d6'; ctx.beginPath(); ctx.moveTo(g0, -w*1.9); ctx.lineTo(g0 + w*0.9, -w*1.2); ctx.lineTo(g0 + w*0.5, 0); ctx.lineTo(g0 + w*0.9, w*1.2); ctx.lineTo(g0, w*1.9); ctx.lineTo(g0 - w*0.5, 0); ctx.closePath(); ctx.fill();
    const n = 4, seg = (L*0.78 - g0)/n, top = [], bot = [];
    for (let k = 0; k <= n; k++) { const x = g0 + w*0.6 + k*seg, ww = w*(1 - k*0.06); top.push([x, -ww], [x + seg*0.55, -ww*1.35]); bot.push([x + seg*0.3, ww*0.9], [x + seg*0.8, ww*1.25]); }
    const tx = L*0.78, tip = [[tx, -w*1.6], [L, 0], [tx, w*1.6], [tx + w*0.4, w*0.6]];
    ctx.beginPath(); ctx.moveTo(g0 + w*0.6, 0); top.forEach(p => ctx.lineTo(...p)); ctx.lineTo(tx + w*0.4, -w*0.6); ctx.lineTo(...tip[0]); ctx.lineTo(...tip[1]); ctx.lineTo(g0 + w*0.6, 0); ctx.closePath(); ctx.fillStyle = '#8fd8f2'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(g0 + w*0.6, 0); ctx.lineTo(...tip[1]); ctx.lineTo(...tip[2]); ctx.lineTo(...tip[3]); for (let k = bot.length - 1; k >= 0; k--) ctx.lineTo(...bot[k]); ctx.closePath(); ctx.fillStyle = '#4ba6cc'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(170,240,255,${0.35 + 0.4*a})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(g0 + w, 0); ctx.lineTo(L*0.95, 0); ctx.stroke(); ctx.restore();
  }
  function proSword(ctx, st, L, a, seed, time){  // a proper sword: pommel, grip, crossguard, straight double-edged blade with a glowing fuller
    const P = SW_PAL[st], w = L*0.07, g0 = L*0.19, tb = L*0.84;
    ctx.fillStyle = P.grip; ctx.fillRect(0, -w*0.38, g0, w*0.76); ctx.strokeStyle = P.guard; ctx.lineWidth = 0.5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k*g0/4, -w*0.38); ctx.lineTo(k*g0/4 + 1.2, w*0.38); ctx.stroke(); } // wrapped grip
    ctx.fillStyle = P.guard; ctx.beginPath(); ctx.moveTo(-w*0.9, 0); ctx.lineTo(0, -w*0.6); ctx.lineTo(w*0.4, 0); ctx.lineTo(0, w*0.6); ctx.closePath(); ctx.fill();                      // pommel
    ctx.beginPath(); if (st === 'crimson' || st === 'sovereign') { ctx.moveTo(g0, 0); ctx.quadraticCurveTo(g0 - w*0.3, -w*1.5, g0 - w*1.3, -w*2.3); ctx.quadraticCurveTo(g0 + w*0.5, -w*1.7, g0 + w*1.0, -w*0.6); ctx.lineTo(g0 + w*1.0, w*0.6); ctx.quadraticCurveTo(g0 + w*0.5, w*1.7, g0 - w*1.3, w*2.3); ctx.quadraticCurveTo(g0 - w*0.3, w*1.5, g0, 0); } // winged guard
    else { ctx.moveTo(g0 - w*0.4, -w*0.5); ctx.lineTo(g0 - w*0.9, -w*2.6); ctx.lineTo(g0 + w*0.5, -w*1.6); ctx.lineTo(g0 + w*1.0, -w*0.6); ctx.lineTo(g0 + w*1.0, w*0.6); ctx.lineTo(g0 + w*0.5, w*1.6); ctx.lineTo(g0 - w*0.9, w*2.6); ctx.lineTo(g0 - w*0.4, w*0.5); }
    ctx.closePath(); ctx.fill(); ctx.fillStyle = P.gem; ctx.beginPath(); ctx.arc(g0 + w*0.3, 0, w*0.38, 0, TAU); ctx.fill();
    const b0 = g0 + w*1.0;
    ctx.beginPath(); ctx.moveTo(b0, -w); ctx.lineTo(tb, -w*0.82); ctx.lineTo(L, 0); ctx.lineTo(b0, 0); ctx.closePath(); ctx.fillStyle = P.a; ctx.fill();                             // light facet
    ctx.beginPath(); ctx.moveTo(b0, 0); ctx.lineTo(L, 0); ctx.lineTo(tb, w*0.82); ctx.lineTo(b0, w); ctx.closePath(); ctx.fillStyle = P.b; ctx.fill();                                // dark facet
    ctx.strokeStyle = 'rgba(10,5,20,0.55)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(b0, -w); ctx.lineTo(tb, -w*0.82); ctx.lineTo(L, 0); ctx.lineTo(tb, w*0.82); ctx.lineTo(b0, w); ctx.stroke();
    if (st === 'azure') { ctx.save(); ctx.beginPath(); ctx.rect(b0, -w, L - b0, w*2); ctx.clip(); ctx.globalCompositeOperation = 'lighter';           // stars inside the blade
      for (let i = 0; i < 7; i++) { const x = b0 + ((seed*5 + i*0.143) % 1)*(tb - b0), y = (((seed*3 + i*0.57) % 1) - 0.5)*w*1.4, tw = 0.5 + 0.5*Math.sin(time*4 + i + seed*9); ctx.fillStyle = `rgba(230,240,255,${0.35 + 0.6*tw})`; ctx.fillRect(x - 0.5, y - 0.5, 1, 1); } ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${P.glow},${0.4 + 0.45*a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(b0 + w, 0); ctx.lineTo(tb, 0); ctx.stroke();    // fuller
    if (st === 'amethyst' || st === 'sovereign') { ctx.fillStyle = st === 'sovereign' ? `rgba(255,255,255,${0.4 + 0.5*a})` : `rgba(240,200,255,${0.4 + 0.5*a})`; for (let k = 0; k < 3; k++) { const x = b0 + w*2 + k*(tb - b0 - w*3)/3; ctx.beginPath(); ctx.moveTo(x, -w*0.45); ctx.lineTo(x + w*0.5, 0); ctx.lineTo(x, w*0.45); ctx.lineTo(x - w*0.5, 0); ctx.closePath(); ctx.fill(); } } // runes
    if (st === 'crimson' || st === 'sovereign') { ctx.strokeStyle = `rgba(${st === 'sovereign' ? '255,230,130' : '255,120,90'},${0.25 + 0.35*a})`; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(b0, -w); ctx.lineTo(tb, -w*0.82); ctx.lineTo(L, 0); ctx.lineTo(tb, w*0.82); ctx.lineTo(b0, w); ctx.stroke(); } // burning edge
    ctx.restore();
  }
  function swordFan(ctx, lv, time){
    const S = SW_STYLE[lv], span = 150*Math.PI/180, a0 = -Math.PI/2 - span/2, spd = 0.05, col = S.st === 'ice' ? '150,225,255' : SW_PAL[S.st].glow;
    const fan = (n, R0, len, st, off, alpha) => { for (let i = 0; i < n; i++) { const u = (i/n + off + time*spd) % 1, a = a0 + u*span, fade = u < 0.14 ? u/0.14 : u > 0.86 ? (1 - u)/0.14 : 1;   // fade in at the left end, fade out at the right end
      const sh = 0.5 + 0.5*Math.sin(time*2.4 - i*0.9), br = Math.sin(time*1.6 + i*1.3)*1.2;
      ctx.save(); ctx.rotate(a); ctx.translate(R0 + br, 0); ctx.globalAlpha = fade*fade*(3 - 2*fade)*alpha; if (st === 'ice') iceSword(ctx, len, sh); else proSword(ctx, st, len, sh, i*0.37 + 0.1, time); ctx.restore(); } };
    if (lv >= 5) fan(9, 50, 40, 'azure', 0.06, 0.82);                       // last form: a second, farther rank of blades
    if (lv >= 3) fan(S.n - 1, 12, S.len*0.55, S.st, 0.5/S.n, 0.75);        // lv 3+: short blades between the long ones
    fan(S.n, 16, S.len, S.st, 0, 1);
    if (!lv) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2 + lv; i++) { const ph = (time*0.3 + i/(2 + lv)) % 1, a = a0 + ((i*0.618) % 1)*span, r = 28 + ph*S.len, al = Math.sin(ph*Math.PI);
      ctx.fillStyle = `rgba(${col},${al*0.7})`; ctx.beginPath(); ctx.arc(Math.cos(a)*r, Math.sin(a)*r, 1.1, 0, TAU); ctx.fill(); } ctx.restore();
  }

  // ---- Thiên Thủ (v2.17.2): a golden fan of arms, mirrored left and right, every hand holding its own gesture, before a segmented halo ----
  // Each arm is painted once into a sprite with its glow baked in; after that it is only turned, so many arms stay cheap.
  const ARM_K = 3.5, armCache = new Map();
  const GOLD = [ { skin: '#f4b222', lo: '#5c2c04', hi: '#fff3ae', edge: '#3c1c00', glow: 'rgba(255,196,50,0.75)' },     // front row
                 { skin: '#c57c0a', lo: '#351603', hi: '#eeb23c', edge: '#220e00', glow: 'rgba(255,150,10,0.6)' } ];   // the row behind
  // gestures: each finger is [x, y, angle, length, bend, width]
  const MUDRA = {
    palm:  [[5.5,-2.5,-0.24,6,0.1], [6,-0.8,-0.07,7.2,0.06], [6,0.9,0.11,6.8,0.04], [5.5,2.5,0.3,5.4,0], [1.5,-3,-1,5.4,0.45,2.2]],
    blade: [[5.8,-2.3,-0.02,6.6,0], [6,-0.8,0,8,0], [6,0.8,0.01,7.6,0], [5.8,2.3,0.03,6,0], [2,-3,-0.42,5.8,0.3,2.1]],
    point: [[5.8,-2.4,-0.14,9,-0.08], [5.6,-0.6,0.1,4.4,2.5], [5.4,1.1,0.22,4.2,2.5], [5,2.6,0.36,3.8,2.5], [2,-2.6,-0.55,5.2,1.5,2.2]],
    pinch: [[5,-2.6,-0.8,6,1.7], [6,-0.6,-0.06,7.2,0.08], [6,1.1,0.22,6.8,0.06], [5.4,2.6,0.5,5.4,0.04], [1.4,-2.8,-1.2,6.2,1.55,2.2]],
    fist:  [[5.8,-2.4,0.05,4.6,2.6], [6,-0.7,0.08,4.8,2.6], [6,1,0.12,4.6,2.6], [5.6,2.6,0.18,4.2,2.6], [1.8,-2.8,0.1,5.6,0.75,2.3]],
    claw:  [[5.4,-2.6,-0.4,6.4,-0.75], [6,-0.8,-0.14,7.2,-0.8], [6,1,0.14,6.8,-0.8], [5.4,2.6,0.44,5.6,-0.75], [1.4,-2.8,-1.3,5.4,0.5,2.2]] };
  function armSprite(pose, reach, bend, back){
    const key = pose + '|' + reach + '|' + bend + '|' + back; let cv = armCache.get(key); if (cv) return cv;
    const C = GOLD[back], W = reach + 30, H = 76; cv = document.createElement('canvas'); cv.width = Math.ceil(W*ARM_K); cv.height = Math.ceil(H*ARM_K);
    const g = cv.getContext('2d'); g.scale(ARM_K, ARM_K); g.translate(8, H/2); g.lineCap = 'round'; g.lineJoin = 'round';
    const ex = reach*0.5, wx = ex + Math.cos(bend)*reach*0.37, wy = Math.sin(bend)*reach*0.37;
    const limb = (ax, ay, bx, by, w0, w1, belly) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, mx = ax + dx*0.36, my = ay + dy*0.36;
      g.beginPath(); g.moveTo(ax + nx*w0, ay + ny*w0); g.quadraticCurveTo(mx + nx*belly, my + ny*belly, bx + nx*w1, by + ny*w1); g.lineTo(bx - nx*w1, by - ny*w1); g.quadraticCurveTo(mx - nx*belly, my - ny*belly, ax - nx*w0, ay - ny*w0); g.closePath(); };
    const palm = () => { g.beginPath(); g.moveTo(-0.6, -1.8); g.quadraticCurveTo(3, -4.4, 6.8, -3.3); g.quadraticCurveTo(7.9, 0, 6.8, 3.3); g.quadraticCurveTo(3, 4, -0.6, 1.8); g.closePath(); };
    const finger = ([x, y, an, len, bd, w = 1.9], grow) => { const x1 = x + Math.cos(an)*len*0.56, y1 = y + Math.sin(an)*len*0.56; g.lineWidth = w + grow; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x1 + Math.cos(an + bd)*len*0.44, y1 + Math.sin(an + bd)*len*0.44); g.stroke(); };
    const arm = f => { limb(0, 0, ex, 0, 3, 2.1, 4.4); f(); limb(ex, 0, wx, wy, 2.4, 1.45, 3.4); f(); g.beginPath(); g.arc(ex, 0, 2.3, 0, TAU); f(); };
    // 1) outline and glow of the whole silhouette
    g.fillStyle = g.strokeStyle = C.edge; g.shadowColor = C.glow; g.shadowBlur = 3*ARM_K;
    arm(() => { g.lineWidth = 1.3; g.stroke(); g.fill(); });
    g.save(); g.translate(wx, wy); g.rotate(bend); palm(); g.lineWidth = 1.3; g.stroke(); g.fill(); for (const d of MUDRA[pose]) finger(d, 1.3); g.restore();
    g.shadowBlur = 0;
    // 2) gold skin, dim at the shoulder and bright at the hand
    const skin = g.createLinearGradient(0, 0, reach + 10, 0); skin.addColorStop(0, C.lo); skin.addColorStop(0.3, C.lo); skin.addColorStop(0.72, C.skin); skin.addColorStop(1, back ? C.skin : '#ffe27a');
    g.fillStyle = skin; arm(() => g.fill());
    g.strokeStyle = C.hi; g.lineWidth = 0.7; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(3, -2.5); g.quadraticCurveTo(ex*0.45, -3.9, ex - 2, -1.5); g.stroke();
    g.beginPath(); g.moveTo(ex + (wx - ex)*0.15, wy*0.15 - 1.7); g.quadraticCurveTo(ex + (wx - ex)*0.45, wy*0.45 - 2.7, wx - (wx - ex)*0.12, wy*0.88 - 0.9); g.stroke(); g.globalAlpha = 1;
    const band = (x, y, an, half) => { g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = C.edge; g.fillRect(-2, -half - 0.6, 4, half*2 + 1.2); g.fillStyle = C.hi; g.fillRect(-1.3, -half, 2.6, half*2); g.fillStyle = C.lo; g.fillRect(-0.25, -half, 0.6, half*2); g.restore(); };
    band(ex*0.56, 0, 0, 3); band(wx - Math.cos(bend)*1.2, wy - Math.sin(bend)*1.2, bend, 2.1);
    g.save(); g.translate(wx, wy); g.rotate(bend); g.fillStyle = back ? C.skin : '#ffd24a'; palm(); g.fill();
    for (const d of MUDRA[pose]) { g.strokeStyle = C.edge; finger(d, 0.9); g.strokeStyle = back ? C.skin : '#ffd24a'; finger(d, -0.1); }
    g.strokeStyle = C.hi; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1.2, -0.6); g.quadraticCurveTo(3.6, 1, 6, -0.4); g.stroke();
    if (pose === 'palm' || pose === 'blade') { g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(3.4, 0.2, 1.05, 0, TAU); g.fill(); }
    g.restore();
    armCache.set(key, cv); return cv; }
  // per level, one side: [angle°, reach, gesture, elbow bend, 1 = row behind]. 2 → 3 → 5 → 7 → 9 → 12 arms a side
  const HAND_FAN = [
    [[-54,36,'palm',-0.45,0], [10,34,'claw',0.2,0]],
    [[-62,42,'blade',-0.4,1], [-16,42,'palm',-0.2,0], [30,38,'pinch',0.3,0]],
    [[-66,48,'blade',-0.36,1], [-24,50,'palm',-0.15,1], [20,48,'pinch',0.12,1], [-45,36,'point',-0.45,0], [-1,36,'claw',0.1,0]],
    [[-68,50,'blade',-0.36,1], [-34,52,'point',-0.2,1], [1,53,'palm',-0.05,1], [36,48,'pinch',0.22,1], [-52,37,'pinch',-0.5,0], [-17,38,'claw',-0.25,0], [19,37,'palm',0.3,0]],
    [[-69,53,'blade',-0.36,1], [-39,54,'point',-0.22,1], [-8,56,'palm',-0.1,1], [23,54,'pinch',0.08,1], [52,48,'point',0.28,1], [-54,37,'pinch',-0.5,0], [-23,40,'palm',-0.36,0], [8,40,'fist',0.12,0], [38,37,'claw',0.38,0]],
    [[-71,58,'blade',-0.34,1], [-47,57,'claw',-0.26,1], [-23,59,'point',-0.16,1], [2,61,'palm',-0.08,1], [27,58,'pinch',0.1,1], [51,51,'point',0.3,1], [-59,39,'pinch',-0.5,0], [-35,42,'palm',-0.42,0], [-11,43,'fist',-0.2,0], [14,42,'claw',0.2,0], [39,38,'palm',0.4,0]] ];
  function handHalo(ctx, lv, time){
    ctx.save(); ctx.translate(0, -7);
    if (lv >= 3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -10, 0, 0, -10, 32); g.addColorStop(0, 'rgba(255,230,160,0.32)'); g.addColorStop(0.45, 'rgba(255,190,50,0.16)'); g.addColorStop(1, 'rgba(255,170,30,0)'); ctx.fillStyle = g; ctx.fillRect(-32, -42, 64, 64);
      ctx.strokeStyle = 'rgba(255,215,100,0.35)'; ctx.lineWidth = 0.6; ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = time*0.1 + i/20*TAU, r = i % 2 ? 24 : 30; ctx.moveTo(Math.cos(a)*11, -10 + Math.sin(a)*11); ctx.lineTo(Math.cos(a)*r, -10 + Math.sin(a)*r); } ctx.stroke(); ctx.restore(); }
    if (lv >= 5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(time*0.07); ctx.fillStyle = 'rgba(255,205,80,0.17)'; for (let i = 0; i < 14; i++) { const a = i/14*TAU, r = 78 + (i % 2)*12; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.05)*48, Math.sin(a - 0.05)*48); ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); ctx.lineTo(Math.cos(a + 0.05)*48, Math.sin(a + 0.05)*48); ctx.fill(); } ctx.restore(); }
    if (lv >= 3) { const r0 = lv >= 4 ? 44 : 40, r1 = r0 + (lv >= 5 ? 9 : 7), n = lv >= 4 ? 16 : 12;
      for (let i = 0; i < n; i++) { const q = time*0.12 + i/n*TAU, w = TAU/n*0.85; ctx.beginPath(); ctx.arc(0, 0, r1, q, q + w); ctx.arc(0, 0, r0, q + w, q, true); ctx.closePath(); ctx.fillStyle = 'rgba(54,22,100,0.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,208,80,0.95)'; ctx.lineWidth = 0.9; ctx.stroke(); } }
    ctx.globalCompositeOperation = 'lighter';
    if (lv >= 2) for (const [r, w, al] of lv >= 4 ? [[38, 1.4, 0.8], [lv >= 5 ? 58 : 55, 0.7, 0.6]] : [[37, 1.2, 0.65]]) { ctx.strokeStyle = `rgba(255,200,70,${al*0.35})`; ctx.lineWidth = w*3.5; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = `rgba(255,232,140,${al})`; ctx.lineWidth = w; ctx.stroke(); }
    if (lv >= 4) for (let i = 0; i < (lv >= 5 ? 7 : 4); i++) { const L = 10 + 5*Math.sin(time*7 + i*2.3); for (const k of [-1, 1]) { const a = -Math.PI/2 + k*(0.2 + i*0.38), r = lv >= 5 ? 55 : 52, x = Math.cos(a)*r, y = Math.sin(a)*r;   // flames lick up from the ring, alike on both sides
          ctx.fillStyle = 'rgba(255,200,50,0.6)'; ctx.beginPath(); ctx.moveTo(x - 3, y + 1); ctx.quadraticCurveTo(x - 2, y - L*0.5, x + k*2, y - L); ctx.quadraticCurveTo(x + 4, y - L*0.35, x + 3, y + 1); ctx.fill(); } }
    ctx.restore(); }
  function thousandHands(ctx, lv, time){
    handHalo(ctx, lv, time);
    for (const row of [1, 0]) HAND_FAN[lv].forEach(([deg, reach, pose, bend, back], i) => { if (back !== row) return; const spr = armSprite(pose, reach, bend, back), a = deg*Math.PI/180 + Math.sin(time*1.25 + i*0.55)*0.035, w = spr.width/ARM_K, h = spr.height/ARM_K;
      for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.translate(2, -1); ctx.rotate(a); ctx.translate(6, 0); ctx.drawImage(spr, -8, -h/2, w, h); ctx.restore(); } });   // same angle and sway on both sides
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const n = lv ? 3 + lv : 0; for (let i = 0; i < n; i++) { const ph = (time*0.35 + i/n) % 1, x = 12 + (i*17) % 46, al = Math.sin(ph*Math.PI);
      ctx.fillStyle = `rgba(255,224,110,${al})`; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k*x, 22 - ph*80, 1.3, 0, TAU); ctx.fill(); } } ctx.restore();
  }
  // Thiên Thủ lv 5: a golden lotus under the feet
  function lotus(ctx, x, y, sc, time){
    ctx.save(); ctx.translate(x, y + 1.5*sc); ctx.scale(sc, sc);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.scale(1, 0.38); const gl = ctx.createRadialGradient(0, 8, 4, 0, 8, 46); gl.addColorStop(0, `rgba(255,220,90,${0.55 + 0.1*Math.sin(time*2)})`); gl.addColorStop(1, 'rgba(255,180,40,0)'); ctx.fillStyle = gl; ctx.fillRect(-46, -38, 92, 92); ctx.restore();
    const petal = (px, py, w, h, tilt, tip) => { ctx.save(); ctx.translate(px, py); ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-w*1.25, -h*0.3, 0, -h); ctx.quadraticCurveTo(w*1.25, -h*0.3, 0, 2);
      const g = ctx.createLinearGradient(0, -h, 0, 2); g.addColorStop(0, tip); g.addColorStop(0.55, '#f0a41c'); g.addColorStop(1, '#8a4c06'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#7a4004'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); };
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) petal(i*7.6, Math.abs(i)*0.7 - 1, 5.4, 13 - Math.abs(i)*0.8, i*0.3, '#ffd964');
    ctx.fillStyle = '#b4700c'; ctx.beginPath(); ctx.ellipse(0, 3, 22, 4.5, 0, 0, TAU); ctx.fill();
    for (const i of [-2.5, 2.5, -1.5, 1.5, -0.5, 0.5]) petal(i*8.6, 8 - Math.abs(i)*1.2, 5.8, 9, i*0.42, '#fff0a8');
    ctx.restore(); }

  // ---- crystal butterfly ----
  function shard(ctx, x, y, h, w, rot, hue, al){ ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = `hsla(${hue},95%,86%,${al})`; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `hsla(${hue + 25},90%,62%,${al})`; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function crystal(ctx, lv, time){
    const flut = Math.sin(time*5)*0.12, h = (time*20) % 360;
    ctx.save(); ctx.scale(1 - Math.abs(flut), 1); ctx.globalCompositeOperation = 'lighter';
    const lobe = (sx, sy, rx, ry, rot, hu) => { ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); const g = ctx.createRadialGradient(0, 0, 1, rx*0.4, 0, rx); g.addColorStop(0, `hsla(${hu},90%,75%,0.15)`); g.addColorStop(0.7, `hsla(${hu + 40},95%,65%,0.45)`); g.addColorStop(1, `hsla(${hu + 80},100%,70%,0.85)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(rx*0.55, 0, rx*0.6, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = `hsla(${hu + 80},100%,85%,0.9)`; ctx.lineWidth = lv ? 0.9 : 0.6; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.strokeStyle = `hsla(${hu},100%,90%,0.3)`; ctx.lineWidth = 0.5; if (lv >= 1) for (let v = -2; v <= 2; v++) { ctx.beginPath(); ctx.moveTo(rx*0.02, 0); ctx.quadraticCurveTo(rx*0.45, v*ry*0.22, rx*0.95, v*ry*0.38); ctx.stroke(); } /* veins stay inside the wing */
      if (lv >= 3) for (let i = 0; i < 4; i++) shard(ctx, rx*(0.45 + i*0.17), ((i % 2) - 0.5)*ry*0.8, ry*0.42, ry*0.2, 1.35 - i*0.12, hu + i*30, 0.3); // cut facets
      if (lv >= 2) for (let i = 0; i < 1 + lv; i++) { const ph = (time*0.5 + i*0.37) % 1, a = i*2.4, d = 0.25 + ((i*0.29) % 0.6), x = rx*0.55 + Math.cos(a)*rx*0.6*d, y = Math.sin(a)*ry*d, al = Math.sin(ph*Math.PI), z = 1.6 + al*1.4;
        ctx.fillStyle = `hsla(${(hu + i*50) % 360},100%,92%,${al*0.35})`; ctx.beginPath(); ctx.arc(x, y, z, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x, y, z*0.35, 0, TAU); ctx.fill(); } /* soft twinkles inside the lobe */
      ctx.restore(); ctx.restore(); };
    if (lv >= 5) {   /* v2.27.3 the last level is a real butterfly: a shaped fore wing and a tailed hind wing, nothing sticking up on top */
      const pane = (path, rad, hu, ends) => { ctx.save(); path(); const g = ctx.createRadialGradient(2, 0, 2, 2, 0, rad); g.addColorStop(0, `hsla(${hu},90%,75%,0.15)`); g.addColorStop(0.62, `hsla(${hu + 40},95%,65%,0.45)`); g.addColorStop(1, `hsla(${hu + 80},100%,70%,0.85)`);
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = `hsla(${hu + 80},100%,86%,0.95)`; ctx.lineWidth = 1; ctx.stroke(); ctx.clip(); ctx.strokeStyle = `hsla(${hu},100%,92%,0.4)`; ctx.lineWidth = 0.6;
        for (const [x, y] of ends) { ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(x*0.4, y*0.66, x, y); ctx.stroke(); }   // veins
        for (const [x, y] of ends) shard(ctx, x*0.7, y*0.7, 9, 3.4, Math.atan2(y, x) + Math.PI/2, hu + 30, 0.34);   // cut facets
        for (let i = 0; i < ends.length*2; i++) { const [x, y] = ends[i % ends.length], f = 0.4 + ((i*0.37) % 0.55), ph = (time*0.5 + i*0.37) % 1, al = Math.sin(ph*Math.PI), z = 1.4 + al*1.6;
          ctx.fillStyle = `rgba(255,255,255,${al*0.3})`; ctx.beginPath(); ctx.arc(x*f, y*f, z, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x*f, y*f, z*0.38, 0, TAU); ctx.fill(); }   // twinkles
        ctx.restore(); };
      const fore = () => { ctx.beginPath(); ctx.moveTo(2, -4); ctx.bezierCurveTo(8, -46, 36, -78, 74, -76); ctx.bezierCurveTo(68, -62, 74, -48, 62, -38); ctx.bezierCurveTo(64, -26, 54, -17, 43, -18); ctx.bezierCurveTo(32, -7, 15, -1, 2, -4); ctx.closePath(); };
      const hind = () => { ctx.beginPath(); ctx.moveTo(2, 0); ctx.bezierCurveTo(22, -14, 52, -10, 51, 7); ctx.bezierCurveTo(51, 18, 43, 23, 34, 22); ctx.bezierCurveTo(34, 32, 46, 37, 43, 47); ctx.bezierCurveTo(33, 44, 25, 34, 23, 24); ctx.bezierCurveTo(10, 23, 2, 12, 2, 0); ctx.closePath(); };
      pane(hind, 56, 190 + h*0.1, [[47, 4], [32, 17], [40, 43]]);
      pane(fore, 100, 260 + h*0.1, [[70, -72], [64, -46], [52, -24], [28, -48]]);
      lobe(2, 7, 34, 6.5, 1.3, 160 + h*0.1);
      shard(ctx, 43.5, 48, 5, 2.4, 0.4, 190 + h*0.1, 0.9);
    } else {
      lobe(2, -4, 52, 22, -0.75, 260 + h*0.1);
      if (lv >= 1) lobe(2, 2, 34, 14, 0.55, 190 + h*0.1);
      if (lv >= 3) lobe(2, 7, lv >= 4 ? 36 : 28, 6.5, 1.12, 160 + h*0.1);
    }
    if (lv >= 4) { const far = lv >= 5 ? [[15, -76], [42, -92], [88, -62], [82, -34], [68, 0], [60, 36]] : null;
      for (let i = 0; i < (far ? 6 : 4); i++) { const b = Math.sin(time*1.7 + i*2.1)*3, a = -1.45 + i*0.55, q = far && far[i], x = q ? q[0] + b*0.5 : Math.cos(a)*(67 + b), y = q ? q[1] + b : Math.sin(a)*(67 + b) - 2;
        shard(ctx, x, y, 7 - (i % 2)*2, 2.6, (q ? Math.atan2(q[1], q[0]) : a) + Math.PI/2, 200 + i*28 + h*0.1, 0.85); } } // free crystals
    ctx.restore();
  }

  // ---- bone / void (bat) ----
  function bone(ctx, lv, time, sub, sh){
    const el = sh ? sh.el : [21, -30], wr = sh ? sh.wr : [38, -38], tips = sh ? sh.tips : [[79, -45], [83, -15], [66, 11], [43, 20]], end = sh ? sh.end : [9, 13];
    const limb = (a, b, w0, w1) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L; ctx.beginPath(); ctx.moveTo(a[0] + nx*w0, a[1] + ny*w0); ctx.lineTo(b[0] + nx*w1, b[1] + ny*w1); ctx.lineTo(b[0] - nx*w1, b[1] - ny*w1); ctx.lineTo(a[0] - nx*w0, a[1] - ny*w0); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    const skin = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(...el); ctx.lineTo(...wr); ctx.lineTo(...tips[0]); let prev = tips[0]; for (const q of [...tips.slice(1), end]) { const mx = (prev[0] + q[0])/2, my = (prev[1] + q[1])/2; ctx.quadraticCurveTo(mx + (wr[0] - mx)*0.36, my + (wr[1] - my)*0.36, q[0], q[1]); prev = q; } ctx.closePath(); };
    skin(); const g = ctx.createRadialGradient(wr[0], wr[1], 2, wr[0], wr[1], 62); g.addColorStop(0, lv ? 'rgba(132,44,170,0.95)' : 'rgba(92,70,110,0.6)'); g.addColorStop(0.6, lv ? 'rgba(62,16,92,0.92)' : 'rgba(52,38,70,0.5)'); g.addColorStop(1, lv ? 'rgba(24,6,42,0.9)' : 'rgba(34,24,50,0.4)'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = lv >= 2 ? 'rgba(206,120,255,0.85)' : 'rgba(170,150,190,0.55)'; ctx.lineWidth = 0.8; ctx.stroke();
    if (lv >= 1) { ctx.save(); skin(); ctx.clip(); ctx.strokeStyle = 'rgba(196,110,240,0.32)'; ctx.lineWidth = 0.6; for (const t of tips) { const mx = (t[0] + wr[0])/2, my = (t[1] + wr[1])/2; ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(mx - 3, my + 9, mx - 11, my + 13); ctx.stroke(); }  // veins
      ctx.fillStyle = 'rgba(12,2,22,0.55)'; for (const [x, y, r] of [[60, -4, 3.2], [42, 4, 2.2], [68, -24, 1.8]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r*1.6, 0.6, 0, TAU); ctx.fill(); } ctx.restore(); }  // old tears
    ctx.fillStyle = '#e6dcc6'; ctx.strokeStyle = '#46344f'; ctx.lineWidth = 0.7;
    for (const t of tips) { const m = [wr[0] + (t[0] - wr[0])*0.52, wr[1] + (t[1] - wr[1])*0.52 - 3]; limb(wr, m, 1.9, 1.2); limb(m, t, 1.35, 0.35); ctx.beginPath(); ctx.arc(m[0], m[1], 1.7, 0, TAU); ctx.fill(); ctx.stroke(); }
    limb([0, 0], el, 3.6, 2.6); limb(el, wr, 2.9, 2.1);
    for (const [x, y, r] of [[el[0], el[1], 3.4], [wr[0], wr[1], 3]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(wr[0] - 2, wr[1] - 1); ctx.quadraticCurveTo(wr[0] - 1, wr[1] - 12, wr[0] + 8, wr[1] - 13); ctx.quadraticCurveTo(wr[0] + 3, wr[1] - 8, wr[0] + 3, wr[1] - 1); ctx.fill(); ctx.stroke(); // thumb claw
    if (lv >= 4 && !sub) for (let i = 0; i < 4; i++) { const u = 0.22 + i*0.2, x = el[0]*u*1.05, y = el[1]*u*1.05; ctx.beginPath(); ctx.moveTo(x - 2, y + 1); ctx.lineTo(x - 7 - i, y - 7 - i*1.5); ctx.lineTo(x + 2, y - 2.5); ctx.closePath(); ctx.fill(); ctx.stroke(); } // spines
    if (lv >= 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const p = 0.6 + 0.4*Math.sin(time*3);
      for (const t of lv >= 2 ? [el, wr, ...tips] : [wr]) { ctx.fillStyle = `rgba(200,110,255,${0.35*p})`; ctx.beginPath(); ctx.arc(t[0], t[1], 4.2, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(236,200,255,${0.85*p})`; ctx.beginPath(); ctx.arc(t[0], t[1], 1.4, 0, TAU); ctx.fill(); }
      if (lv >= 4) for (let i = 0; i < 9; i++) { const k = i % 3, a = tips[k], b = tips[k + 1], u = (i % 3)/3 + 0.2, x = a[0] + (b[0] - a[0])*u, y = a[1] + (b[1] - a[1])*u, L = 7 + 5*Math.abs(Math.sin(time*4 + i*1.9)); ctx.fillStyle = 'rgba(170,60,255,0.45)'; ctx.beginPath(); ctx.moveTo(x - 2.4, y); ctx.quadraticCurveTo(x + L*0.3, y + L*0.5, x + 2 + Math.sin(time*3 + i)*2, y + L); ctx.quadraticCurveTo(x + L*0.1, y + L*0.35, x + 2.4, y - 1); ctx.fill(); } // void fire
      ctx.restore(); }
  }


  // ---- Astral (hidden achievement, one level): phoenix-style feathered wing in sapphire blue, plus two lower wing tiers ----
  function astral(ctx, time){
    [[0.62, 0.56, 2.2, 15], [0.32, 0.76, 1.1, 7]].forEach(([rot, sc, ph, dy]) => { ctx.save(); ctx.translate(0, dy); ctx.rotate(rot + Math.sin(time*1.8 + ph)*0.05); ctx.scale(sc, sc); feathered(ctx, 'astral', 4, time + ph); ctx.restore(); }); // lower tiers (behind)
    feathered(ctx, 'astral', 5, time);
  }

  // ---- drifting extras, drawn in each wing's own space so both sides get the same spread ----
  function drift(ctx, kind, lv, time, k){
    if (lv < 2 || kind === 'crystal') return; const n = kind === 'astral' ? 8 : 1 + lv;
    ctx.save(); ctx.globalCompositeOperation = kind === 'demon' ? 'source-over' : 'lighter';
    for (let j = 0; j < n; j++) { const u = 0.15 + ((j*0.618) % 1)*0.8, ph = (time*(kind === 'phoenix' ? 0.55 : 0.28) + j/n + (k > 0 ? 0.5/n : 0)) % 1, al = Math.sin(ph*Math.PI);
      let [x, y] = arch(u); if (kind === 'swords' || kind === 'hands') { const a = -1.75 + u*1.65, r = 22 + u*34; x = Math.cos(a)*r; y = Math.sin(a)*r; }
      if (kind === 'demon') { ctx.save(); ctx.translate(x + Math.sin(time*1.3 + j)*5, y + 18 + ph*70); ctx.rotate(time*1.5 + j); ctx.fillStyle = `rgba(20,12,16,${al*0.85})`; feather(ctx, 9, 2, false); ctx.fill(); ctx.restore(); }
      else if (kind === 'phoenix') { ctx.fillStyle = `rgba(255,${190 + (j*23) % 60},70,${al})`; ctx.beginPath(); ctx.arc(x + Math.sin(time*3 + j)*3, y + 30 - ph*55, 1.6, 0, TAU); ctx.fill(); }
      else if (kind === 'seraph') { const yy = y + 12 + ph*40; ctx.fillStyle = `rgba(220,240,255,${al*0.35})`; ctx.beginPath(); ctx.arc(x, yy, 2.6, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x, yy, 1, 0, TAU); ctx.fill(); }
      else if (kind === 'astral') { const yy = y + 35 - ph*60, c = j % 2 ? '200,150,255' : '150,210,255'; ctx.fillStyle = `rgba(${c},${al*0.3})`; ctx.beginPath(); ctx.arc(x, yy, 3, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(x, yy, 1.1, 0, TAU); ctx.fill(); }
      else if (kind === 'swords' || kind === 'hands') { ctx.fillStyle = kind === 'swords' ? `rgba(150,230,255,${al*0.85})` : `rgba(255,200,90,${al*0.85})`; ctx.beginPath(); ctx.arc(x*(1 + ph*0.25), y*(1 + ph*0.25), 1.5, 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = `rgba(170,90,220,${al*0.65})`; ctx.beginPath(); ctx.arc(x, y + 10 + ph*45, 2, 0, TAU); ctx.fill(); } }
    ctx.restore();
  }

  const star = (ctx, x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };
  // lv 4+: a rune crest behind the shoulders. Always an open arc (swords and hands stay within 150°).
  function sigil(ctx, tint, lv, time, narrow){
    const span = (narrow ? 150 : 230)*Math.PI/180, a0 = -Math.PI/2 - span/2; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [r, w, al] of lv >= 5 ? [[46, 1.6, 0.65], [56, 0.8, 0.45], [narrow ? 96 : 66, 1.1, 0.3]] : [[48, 1.2, 0.4]]) { ctx.strokeStyle = `rgba(${tint},${al})`; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + span); ctx.stroke(); }
    const n = lv >= 5 ? 15 : 9, r = lv >= 5 ? 51 : 48;
    for (let i = 0; i < n; i++) { const u = i/(n - 1), a = a0 + u*span, p = 0.45 + 0.55*Math.max(0, Math.sin(time*2.2 - i*0.7));
      ctx.save(); ctx.rotate(a); ctx.translate(r, 0); ctx.fillStyle = `rgba(${tint},${p})`; ctx.beginPath(); ctx.moveTo(-3.4, 0); ctx.lineTo(0, -1.3); ctx.lineTo(3.4, 0); ctx.lineTo(0, 1.3); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (lv >= 5) for (let i = 0; i < 5; i++) { const a = a0 + (i/4)*span, rr = narrow ? 56 : 66; ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.35*Math.sin(time*3 + i)})`; star(ctx, Math.cos(a)*rr, Math.sin(a)*rr, i === 2 ? 7 : 4.5); }
    ctx.restore();
  }
  // lv 5: a seal turning under the feet
  function seal(ctx, tint, x, y, sc, time){
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc*0.34); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 40); g.addColorStop(0, `rgba(${tint},0.3)`); g.addColorStop(1, `rgba(${tint},0)`); ctx.fillStyle = g; ctx.fillRect(-40, -40, 80, 80);
    ctx.strokeStyle = `rgba(${tint},0.85)`; ctx.lineWidth = 1.4; for (const r of [27, 35]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
    ctx.lineWidth = 0.9; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const a = time*0.35 + i*3*TAU/8, px = Math.cos(a)*27, py = Math.sin(a)*27; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    for (let i = 0; i < 16; i++) { const a = -time*0.5 + i/16*TAU; ctx.fillStyle = `rgba(255,255,255,${i % 2 ? 0.35 : 0.8})`; ctx.fillRect(Math.cos(a)*31 - 1, Math.sin(a)*31 - 1.6, 2, 3.2); }
    ctx.restore();
  }

  R.wings = (ctx, g, kind, level, time) => {
    const one = R.WING_ONE[kind], lv = one ? 5 : Math.max(0, Math.min(5, level | 0)), blade = kind === 'swords' || kind === 'hands', feathers = kind === 'demon' || kind === 'seraph' || kind === 'phoenix';
    const sz = (one ? 0.82 : SIZE[lv])*g.sc, ax = g.x - 1.5*g.sc, ay = g.shY + 3*g.sc, tint = TINT[kind] || '255,255,255';
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (lv >= 5 && !one && g.fy != null) { if (kind === 'hands') lotus(ctx, g.x, g.fy, g.sc, time); else seal(ctx, tint, g.x, g.fy, g.sc, time); }
    if (lv >= 2) { const r = 70*sz, gl = ctx.createRadialGradient(ax, ay - 14*sz, 0, ax, ay - 14*sz, r); gl.addColorStop(0, `rgba(${tint},${0.08 + lv*0.035})`); gl.addColorStop(1, `rgba(${tint},0)`);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gl; ctx.fillRect(ax - r, ay - 14*sz - r, r*2, r*2); ctx.restore(); }
    if (lv >= 4 && !one && kind !== 'hands' && (!blade || lv >= 5)) { ctx.save(); ctx.translate(ax, ay - (blade ? 2 : 12)*sz); ctx.scale(sz, sz); sigil(ctx, tint, lv, time, blade); ctx.restore(); }
    const flap = kind === 'crystal' || one ? 0 : Math.sin(time*1.8)*0.07, lift = Math.sin(time*1.8)*1.5*sz;
    if (blade) { const z = g.sc*(kind === 'swords' ? 0.8 + lv*0.045 : 0.82 + lv*0.052); ctx.save(); ctx.translate(ax, ay + (kind === 'swords' ? 10 : -2)*g.sc - lift*0.5); ctx.scale(z, z); kind === 'swords' ? swordFan(ctx, lv, time) : thousandHands(ctx, lv, time); ctx.restore(); }  /* whole-circle pieces: no mirrored halves */
    else for (const k of [-1, 1]) { ctx.save(); ctx.translate(ax, ay - lift); ctx.scale(k*sz*(k > 0 ? 0.82 : 1), sz); ctx.rotate(-flap);   // +x side sits behind the turned body → a little narrower
      const extra = (rot, sc, dy, ph, sh) => { ctx.save(); ctx.translate(0, dy); ctx.rotate(rot + Math.sin(time*1.8 + ph)*0.05); ctx.scale(sc, sc); if (kind === 'bone') bone(ctx, lv, time + ph, true, sh); else feathered(ctx, kind, Math.min(lv, 4), time + ph, true, sh); ctx.restore(); };
      if (feathers || kind === 'bone') { if (lv >= 5) { const sh = kind === 'bone' ? TOP_BONE : TOP; extra(0, sh.sc, 0, 2.2, sh); } if (lv >= 3) extra(0.66, lv >= 4 ? 0.64 : 0.5, 13, 1.1); }
      if (kind === 'crystal') crystal(ctx, lv, time); else if (kind === 'bone') bone(ctx, lv, time); else if (kind === 'astral') astral(ctx, time); else feathered(ctx, kind, lv, time);
      drift(ctx, kind, lv, time, k); ctx.restore(); }
    if (lv >= 5 && !one) { ctx.save(); ctx.translate(ax, ay); ctx.scale(g.sc, g.sc); ctx.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 6; j++) { const ph = (time*0.24 + j/6) % 1, al = Math.sin(ph*Math.PI), x = 24 + ((j*31) % 62), y = -58 + ((j*41) % 74) - ph*9; ctx.fillStyle = `rgba(255,255,255,${al*0.9})`; for (const k of [-1, 1]) star(ctx, k*x, y, 2 + al*3); } ctx.restore(); }   // stars rise on both sides alike
    ctx.restore();
  };
})();

// ===================== v2.13 (concept) Heaven · Map 4 visuals + the Exiled Archangel =====================
(() => {
  const TAU = Math.PI*2;
  let cloudSpr = null; const cloud = () => { if (cloudSpr) return cloudSpr; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.55, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (cloudSpr = c); };
  // sky: drawn in screen space instead of the Map-1 ground
  R.hvnSky = (ctx, cam, W, H, time) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c4a94'); g.addColorStop(0.5, '#6f90cf'); g.addColorStop(1, '#d9bd88'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sg = ctx.createRadialGradient(W*0.72, H*0.08, 0, W*0.72, H*0.08, H*0.7); sg.addColorStop(0, 'rgba(255,240,200,0.7)'); sg.addColorStop(0.25, 'rgba(255,225,160,0.22)'); sg.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const a = -0.5 + k*0.17 + Math.sin(time*0.2 + k)*0.02; ctx.fillStyle = `rgba(255,245,210,${0.05 + 0.02*Math.sin(time*0.7 + k*2)})`;
      ctx.beginPath(); ctx.moveTo(W*0.72, H*0.05); ctx.lineTo(W*0.72 + Math.cos(a + 1.5)*H*2 - 40, H*0.05 + Math.sin(a + 1.5)*H*2); ctx.lineTo(W*0.72 + Math.cos(a + 1.5)*H*2 + 40, H*0.05 + Math.sin(a + 1.5)*H*2); ctx.fill(); } ctx.restore(); // god rays
    const spr = cloud(); for (let L = 0; L < 3; L++) { const par = 0.04 + L*0.05, sz = (90 + L*70)*Math.max(0.6, cam.z), n = 9 - L*2; ctx.globalAlpha = 0.18 + L*0.1;
      for (let i = 0; i < n; i++) { const span = W + sz*3, x = (((i*397 + L*131) - cam.x*par + time*(6 + L*4)) % span + span) % span - sz*1.5, y = H*(0.15 + ((i*0.37 + L*0.23) % 1)*0.85) - ((cam.y*par*0.6) % H);
        const yy = ((y % (H + sz)) + H + sz) % (H + sz) - sz*0.5; ctx.drawImage(spr, x - sz, yy - sz*0.45, sz*2, sz*0.9); } } ctx.globalAlpha = 1;
  };
  R.hvnBridge = (ctx, w2s, z, a, b, bw, time) => {
    const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay), nx = -(by - ay)/L*bw/2, ny = (bx - ax)/L*bw/2;
    const p = [w2s(ax + nx, ay + ny), w2s(bx + nx, by + ny), w2s(bx - nx, by - ny), w2s(ax - nx, ay - ny)];
    ctx.beginPath(); ctx.moveTo(...p[0]); p.slice(1).forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fillStyle = 'rgba(232,214,160,0.72)'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,215,120,0.85)'; ctx.lineWidth = 2*z; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.moveTo(...p[3]); ctx.lineTo(...p[2]); ctx.stroke();
    const n = Math.max(3, Math.floor(L/180)); for (let i = 0; i < n; i++) { const t = ((i + time*0.25) / n) % 1, [sx, sy] = w2s(ax + (bx - ax)*t, ay + (by - ay)*t); ctx.fillStyle = `rgba(255,235,160,${0.7*Math.sin(t*Math.PI)})`; ctx.beginPath(); ctx.arc(sx, sy, 3*z, 0, TAU); ctx.fill(); }
    ctx.restore();
  };
  R.hvnIsle = (ctx, sx, sy, r, z, time, seed) => {
    const rx = r*z, ry = r*z*R.SQ, dep = r*z*0.55;
    // floating underside
    const ug = ctx.createLinearGradient(0, sy, 0, sy + ry + dep); ug.addColorStop(0, '#9fb0d8'); ug.addColorStop(1, 'rgba(90,110,170,0)');
    ctx.fillStyle = ug; ctx.beginPath(); ctx.moveTo(sx - rx, sy); for (let k = 0; k <= 12; k++) { const t = k/12, x = sx - rx + t*rx*2, d = Math.sin(t*Math.PI)*(ry + dep)*(0.8 + 0.2*Math.sin(k*1.7 + seed)); ctx.lineTo(x, sy + d); } ctx.closePath(); ctx.fill();
    // top surface
    const tg = ctx.createRadialGradient(sx, sy - ry*0.2, 0, sx, sy, rx); tg.addColorStop(0, '#e9e6de'); tg.addColorStop(0.7, '#d9d2c0'); tg.addColorStop(1, '#bfae84'); ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(225,185,90,0.7)'; ctx.lineWidth = 1.6*z; ctx.stroke();
    ctx.fillStyle = 'rgba(236,238,246,0.9)'; for (let k = 0; k < 26; k++) { const a = k/26*TAU, pr = r*z*(0.045 + 0.02*Math.sin(k*2.3 + seed)); ctx.beginPath(); ctx.arc(sx + Math.cos(a)*rx, sy + Math.sin(a)*ry + pr*0.3, pr, 0, TAU); ctx.fill(); } // cloud rim
  };
  const label = (ctx, sx, sy, z, txt, col) => { ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*z)}px system-ui, sans-serif`; ctx.fillStyle = col || '#7a5a14'; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 6; ctx.fillText(txt, sx, sy); ctx.shadowBlur = 0; };
  R.hvnMark = (ctx, sx, sy, z, time, k, txt) => {
    if (k === 'arrive') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [rr, al] of [[150, 0.55], [110, 0.35]]) { ctx.strokeStyle = `rgba(255,210,110,${al})`; ctx.lineWidth = 2.5*z; ctx.beginPath(); ctx.ellipse(sx, sy, rr*z, rr*z*R.SQ, 0, 0, TAU); ctx.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i/12*TAU + time*0.15; ctx.fillStyle = 'rgba(255,220,130,0.75)'; ctx.beginPath(); ctx.arc(sx + Math.cos(a)*130*z, sy + Math.sin(a)*130*z*R.SQ, 2.6*z, 0, TAU); ctx.fill(); } ctx.restore(); label(ctx, sx, sy - 40*z, z, txt); return; }
    if (k === 'gate') { const h = 300*z, w = 170*z; ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(sx, sy + 4*z, w*1.3, 22*z, 0, 0, TAU); ctx.fill();
      for (const sg of [-1, 1]) { const px = sx + sg*w; const pg = ctx.createLinearGradient(px - 22*z, 0, px + 22*z, 0); pg.addColorStop(0, '#d8c08a'); pg.addColorStop(0.5, '#fff6dc'); pg.addColorStop(1, '#c8a868'); ctx.fillStyle = pg; ctx.fillRect(px - 20*z, sy - h, 40*z, h); ctx.fillStyle = '#e8c870'; ctx.fillRect(px - 26*z, sy - h - 14*z, 52*z, 14*z); ctx.fillRect(px - 26*z, sy - 12*z, 52*z, 12*z); }
      ctx.strokeStyle = '#e8c870'; ctx.lineWidth = 12*z; ctx.beginPath(); ctx.arc(sx, sy - h, w, Math.PI, 0); ctx.stroke();
      const dg = ctx.createLinearGradient(0, sy - h, 0, sy); dg.addColorStop(0, '#f5e2a8'); dg.addColorStop(1, '#c99a40'); ctx.fillStyle = dg; ctx.fillRect(sx - w + 20*z, sy - h + 10*z, (w - 20*z)*2, h - 22*z); // closed doors
      ctx.strokeStyle = '#a8782a'; ctx.lineWidth = 2*z; ctx.beginPath(); ctx.moveTo(sx, sy - h + 10*z); ctx.lineTo(sx, sy - 12*z); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(sx, sy - h*0.6, 0, sx, sy - h*0.6, w*1.6); gl.addColorStop(0, `rgba(255,240,180,${0.35 + 0.1*Math.sin(time*1.5)})`); gl.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - w*1.6, sy - h*1.6, w*3.2, h*1.8); ctx.restore();
      label(ctx, sx, sy - h - 40*z, z, txt); return; }
    if (k === 'garden') { for (const [dx, dy, s] of [[-140, -40, 1], [120, -70, 0.85], [10, 60, 1.15]]) { const x = sx + dx*z, y = sy + dy*z*R.SQ, hh = 95*z*s; ctx.fillStyle = '#c8b080'; ctx.fillRect(x - 4*z, y - hh, 8*z, hh);
        const cg = ctx.createRadialGradient(x, y - hh, 0, x, y - hh, 48*z*s); cg.addColorStop(0, 'rgba(255,255,235,1)'); cg.addColorStop(0.6, 'rgba(255,236,170,0.85)'); cg.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y - hh, 48*z*s, 0, TAU); ctx.fill(); }
      label(ctx, sx, sy - 190*z, z, txt); return; }
    if (k === 'lake') { const rx = 190*z, ry = rx*R.SQ, lg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rx); lg.addColorStop(0, '#f4fbff'); lg.addColorStop(0.6, '#a8d8ff'); lg.addColorStop(1, '#7fb8f0'); ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2*z; for (let i = 0; i < 3; i++) { const t = (time*0.3 + i/3) % 1; ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.ellipse(sx, sy, rx*t, ry*t, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
      label(ctx, sx, sy - ry - 26*z, z, txt); return; }
    for (const [dx, dy, h] of [[-80, -10, 120], [60, -40, 70], [20, 50, 95]]) { const x = sx + dx*z, y = sy + dy*z*R.SQ, hh = h*z; ctx.fillStyle = '#ece2c8'; ctx.fillRect(x - 13*z, y - hh, 26*z, hh); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(x - 13*z, y - hh, 7*z, hh);
      ctx.beginPath(); ctx.moveTo(x - 13*z, y - hh); ctx.lineTo(x - 4*z, y - hh - 10*z); ctx.lineTo(x + 5*z, y - hh + 2*z); ctx.lineTo(x + 13*z, y - hh - 6*z); ctx.lineTo(x + 13*z, y - hh); ctx.fillStyle = '#ece2c8'; ctx.fill(); } // broken tops
    label(ctx, sx, sy - 150*z, z, txt);
  };
  R.hvnFeather = (ctx, sx, sy, z, time, seed) => { const b = Math.sin(time*2 + seed)*5*z; ctx.save(); ctx.translate(sx, sy - 30*z + b); ctx.rotate(0.5 + Math.sin(time + seed)*0.15);
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 22*z); g.addColorStop(0, 'rgba(255,240,170,0.7)'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(-22*z, -22*z, 44*z, 44*z); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(0, -14*z); ctx.quadraticCurveTo(7*z, -2*z, 0, 14*z); ctx.quadraticCurveTo(-7*z, -2*z, 0, -14*z); ctx.fill(); ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 1*z; ctx.beginPath(); ctx.moveTo(0, -12*z); ctx.lineTo(0, 16*z); ctx.stroke(); ctx.restore(); };
  // a pillar of light falling from the sky (marks the Exiled Archangel; stays after it is beaten)
  R.lightPillar = (ctx, sx, sy, z, time, strong) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const w = (strong ? 70 : 40)*z, a = strong ? 0.5 : 0.28;
    const g = ctx.createLinearGradient(sx - w, 0, sx + w, 0); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(0.5, `rgba(255,245,210,${a + 0.1*Math.sin(time*2)})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(sx - w, sy - 2000, w*2, 2000);
    ctx.strokeStyle = `rgba(255,225,140,${a + 0.2})`; ctx.lineWidth = 3*z; ctx.beginPath(); ctx.ellipse(sx, sy, w*1.6, w*1.6*R.SQ, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 10; i++) { const t = (time*0.4 + i/10) % 1; ctx.fillStyle = `rgba(255,240,180,${1 - t})`; ctx.fillRect(sx + Math.sin(i*2.3)*w*0.7, sy - t*300*z, 2*z, 6*z); } ctx.restore(); };
  // the boss: the Archangel of Ruin, drained of colour, wings torn, halo cracked, chained
  const X = R.extra;
  let exileBuf = null;
  X.archexile = (ctx, S, time, v) => {
    /* v2.19 the pale recolour is applied once to the finished figure; filtering every shape ran the fight at ~2 fps without a graphics chip */
    const W = ctx.canvas.width, H = ctx.canvas.height, o = exileBuf || (exileBuf = document.createElement('canvas'));
    if (o.width !== W || o.height !== H) { o.width = W; o.height = H; }
    const g = o.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(ctx.getTransform()); g.save(); X.archwrath(g, S, time, v); g.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); try { ctx.filter = 'saturate(0.25) brightness(1.08) hue-rotate(175deg)'; } catch (e) {} ctx.drawImage(o, 0, 0); ctx.restore();
    const hy = -S*1.12; ctx.save(); ctx.strokeStyle = 'rgba(235,240,255,0.9)'; ctx.lineWidth = S*0.03; ctx.beginPath(); ctx.ellipse(0, hy, S*0.2, S*0.06, 0, 0.3, Math.PI*0.9); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, hy, S*0.2, S*0.06, 0, Math.PI*1.1, Math.PI*1.85); ctx.stroke(); ctx.restore(); // cracked halo
    ctx.save(); ctx.strokeStyle = '#6a6f80'; ctx.lineWidth = S*0.018; for (const sg of [-1, 1]) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const t = k/10, x = sg*(S*0.22 + t*S*0.35), y = -S*0.5 + t*S*0.5 + Math.sin(t*Math.PI)*S*0.12 + Math.sin(time*1.3 + k)*S*0.008; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore(); // chains
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const t = (time*0.3 + i/8) % 1; ctx.fillStyle = `rgba(230,240,255,${0.8*(1 - t)})`; ctx.save(); ctx.translate(Math.sin(i*2.2)*S*0.6, -S*0.9 + t*S*0.95); ctx.rotate(time + i);
      ctx.beginPath(); ctx.ellipse(0, 0, S*0.018, S*0.05, 0, 0, TAU); ctx.fill(); ctx.restore(); } ctx.restore(); // falling feathers
  };
})();

// ===================== v2.13.1 Heaven zones: themed isles, bridges, decor, the stair =====================
(() => {
  const TAU = Math.PI*2;
  const TH = { hub:     { top: ['#ece8de', '#d9d0bc', '#bfae84'], under: '#9fb0d8', rim: 'rgba(236,238,246,0.9)', edge: 'rgba(225,185,90,0.7)', sky: ['#2c4a94', '#6f90cf', '#d9bd88'] },
               garden:  { top: ['#d8ecb0', '#a8cc78', '#c8a850'], under: '#8aa0b8', rim: 'rgba(230,245,215,0.9)', edge: 'rgba(230,200,90,0.75)', sky: ['#3a6aa8', '#8fc0d8', '#f0dca0'] },
               city:    { top: ['#f6f4ee', '#e2ddd0', '#c8bc98'], under: '#a8b4d0', rim: 'rgba(250,250,250,0.9)', edge: 'rgba(230,190,90,0.8)', sky: ['#3a5aa8', '#90aee0', '#f4e4b8'] },
               ruin:    { top: ['#b8b0b8', '#8c8494', '#6a6070'], under: '#5a5470', rim: 'rgba(170,165,185,0.85)', edge: 'rgba(150,120,170,0.6)', sky: ['#1c1838', '#4a3a6a', '#b07a6a'] },
               library: { top: ['#4a4a78', '#34345c', '#262646'], under: '#202040', rim: 'rgba(120,120,190,0.7)', edge: 'rgba(160,170,255,0.6)', sky: ['#0a0c24', '#1c2050', '#4a4070'] },
               gate:    { top: ['#fffaf0', '#f4e6c0', '#d8b870'], under: '#c8b8a0', rim: 'rgba(255,250,235,0.95)', edge: 'rgba(255,210,110,0.85)', sky: ['#5a6ab8', '#d8c8e8', '#fff0c8'] },
               summit:  { top: ['#fff8e0', '#ffe8a8', '#d8a840'], under: '#806040', rim: 'rgba(255,240,200,0.9)', edge: 'rgba(255,220,120,0.9)', sky: ['#000000', '#1a1408', '#5a4a20'] } };
  R.HVN_THEME = TH;
  R.hvnSkyZ = (ctx, cam, W, H, time, th, stairK) => {
    const T = TH[th] || TH.hub; let c = T.sky;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (th === 'library' || th === 'summit' || th === 'ruin') { ctx.save(); for (let i = 0; i < 70; i++) { const x = ((i*397.3 - cam.x*0.02) % W + W) % W, y = ((i*211.7 - cam.y*0.02) % H + H) % H, tw = 0.4 + 0.6*Math.abs(Math.sin(time*1.3 + i)); ctx.fillStyle = `rgba(230,235,255,${tw*(th === 'ruin' ? 0.4 : 0.8)})`; ctx.fillRect(x, y, 1.6, 1.6); } ctx.restore(); } // stars
    if (stairK > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(0.85, stairK*0.9)})`; ctx.fillRect(0, 0, W, H); const sg = ctx.createRadialGradient(W/2, 0, 0, W/2, 0, H); sg.addColorStop(0, `rgba(255,235,170,${0.5*stairK})`); sg.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); } // the stair climbs out of the sky into the void
    else if (th !== 'library') R.hvnSky.__clouds(ctx, cam, W, H, time, th === 'ruin' ? 0.12 : 0.22);
  };
  { const spr = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.55, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
    R.hvnSky.__clouds = (ctx, cam, W, H, time, a) => { for (let L = 0; L < 3; L++) { const par = 0.04 + L*0.05, sz = (90 + L*70)*Math.max(0.6, cam.z), n = 9 - L*2; ctx.globalAlpha = a + L*0.08;
      for (let i = 0; i < n; i++) { const span = W + sz*3, x = (((i*397 + L*131) - cam.x*par + time*(6 + L*4)) % span + span) % span - sz*1.5, y = H*(0.15 + ((i*0.37 + L*0.23) % 1)*0.85) - ((cam.y*par*0.6) % H); const yy = ((y % (H + sz)) + H + sz) % (H + sz) - sz*0.5; ctx.drawImage(spr, x - sz, yy - sz*0.45, sz*2, sz*0.9); } } ctx.globalAlpha = 1; }; }
  R.hvnIsle2 = (ctx, sx, sy, r, z, time, seed, th) => {
    const T = TH[th] || TH.hub, rx = r*z, ry = r*z*R.SQ, dep = r*z*(th === 'garden' || th === 'ruin' ? 0.8 : 0.55);
    if (!R.art.covers(ctx, sx, sy, rx, ry)) { const ug = ctx.createLinearGradient(0, sy, 0, sy + ry + dep); ug.addColorStop(0, T.under); ug.addColorStop(1, 'rgba(40,50,90,0)'); ctx.fillStyle = ug;
    ctx.beginPath(); ctx.moveTo(sx - rx, sy); for (let k = 0; k <= 14; k++) { const t = k/14, x = sx - rx + t*rx*2, d = Math.sin(t*Math.PI)*(ry + dep)*(th === 'hub' || th === 'gate' ? 0.85 + 0.15*Math.sin(k*1.7 + seed) : 0.6 + 0.4*Math.abs(Math.sin(k*2.3 + seed))); ctx.lineTo(x, sy + d); } ctx.closePath(); ctx.fill(); } // rocky / cloudy underside
    const tg = ctx.createRadialGradient(sx, sy - ry*0.2, 0, sx, sy, rx); tg.addColorStop(0, T.top[0]); tg.addColorStop(0.7, T.top[1]); tg.addColorStop(1, T.top[2]); ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = T.edge; ctx.lineWidth = 1.6*z; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, TAU); ctx.clip();
    if (th === 'city') { ctx.strokeStyle = 'rgba(214,184,110,0.45)'; ctx.lineWidth = 3*z; for (const f of [0.93, 0.6, 0.3]) { ctx.beginPath(); ctx.ellipse(sx, sy, rx*f, ry*f, 0, 0, TAU); ctx.stroke(); } ctx.lineWidth = 1*z; ctx.strokeStyle = 'rgba(190,175,140,0.25)'; for (let k = 0; k < 24; k++) { const a = k/24*TAU; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a)*rx*0.3, sy + Math.sin(a)*ry*0.3); ctx.lineTo(sx + Math.cos(a)*rx*0.93, sy + Math.sin(a)*ry*0.93); ctx.stroke(); } } // marble inlay
    else if (th === 'gate') { ctx.strokeStyle = 'rgba(180,165,130,0.35)'; ctx.lineWidth = 1*z; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(sx + k*rx/6, sy - ry); ctx.lineTo(sx + k*rx/6, sy + ry); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx - rx, sy + k*ry/6); ctx.lineTo(sx + rx, sy + k*ry/6); ctx.stroke(); } } // marble tiles
    else if (th === 'ruin') { ctx.strokeStyle = 'rgba(50,40,60,0.45)'; ctx.lineWidth = 1.6*z; for (let k = 0; k < 9; k++) { const a = k*2.3 + seed, rr = 0.15 + ((k*0.41 + seed*0.13) % 0.7), x0 = sx + Math.cos(a)*rx*rr, y0 = sy + Math.sin(a)*ry*rr, d = Math.min(rx, 260*z)*0.18;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + d*0.5, y0 + d*0.15); ctx.lineTo(x0 + d*0.8, y0 - d*0.1); ctx.lineTo(x0 + d*1.2, y0 + d*0.08); ctx.moveTo(x0 + d*0.5, y0 + d*0.15); ctx.lineTo(x0 + d*0.6, y0 + d*0.4); ctx.stroke(); } } // short cracks
    else if (th === 'library') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(140,150,255,${0.25 + 0.15*Math.sin(time*1.5 + seed)})`; ctx.lineWidth = 1.5*z; for (const f of [0.7, 0.5]) { ctx.beginPath(); ctx.ellipse(sx, sy, rx*f, ry*f, 0, 0, TAU); ctx.stroke(); }
      for (let k = 0; k < 12; k++) { const a = k/12*TAU + time*0.05; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a)*rx*0.5, sy + Math.sin(a)*ry*0.5); ctx.lineTo(sx + Math.cos(a)*rx*0.7, sy + Math.sin(a)*ry*0.7); ctx.stroke(); } } // rune circles
    else if (th === 'garden') { ctx.fillStyle = 'rgba(90,140,60,0.4)'; for (let k = 0; k < 40; k++) { const a = k*2.4, rr = ((k*0.37) % 1)*0.9; ctx.fillRect(sx + Math.cos(a)*rx*rr, sy + Math.sin(a)*ry*rr, 2*z, 5*z); } ctx.fillStyle = 'rgba(255,240,160,0.8)'; for (let k = 0; k < 14; k++) { const a = k*1.9 + seed, rr = ((k*0.53) % 1)*0.85; ctx.beginPath(); ctx.arc(sx + Math.cos(a)*rx*rr, sy + Math.sin(a)*ry*rr, 2.2*z, 0, TAU); ctx.fill(); } } // grass + flowers
    ctx.restore();
    if (th === 'city' && rx > 60) { const n = Math.min(90, Math.floor(r/40)); ctx.fillStyle = '#efe8d6'; for (let k = 0; k < n; k++) { const a2 = k/n*TAU; if (Math.sin(a2) < -0.2) continue; const x = sx + Math.cos(a2)*rx*0.985, y = sy + Math.sin(a2)*ry*0.985; ctx.fillRect(x - 4*z, y - 26*z, 8*z, 26*z); } ctx.strokeStyle = '#e0c070'; ctx.lineWidth = 4*z; ctx.beginPath(); ctx.ellipse(sx, sy - 26*z, rx*0.985, ry*0.985, 0, 0.2, Math.PI - 0.2); ctx.stroke(); } // balustrade along the front edge
    if (th === 'hub' || th === 'gate' || th === 'garden') { ctx.fillStyle = T.rim; for (let k = 0; k < 28; k++) { const a = k/28*TAU, pr = r*z*(0.04 + 0.02*Math.sin(k*2.3 + seed)); ctx.beginPath(); ctx.arc(sx + Math.cos(a)*rx, sy + Math.sin(a)*ry + pr*0.3, pr, 0, TAU); ctx.fill(); } } // cloud rim
  };
  // white stone bridge (inside a zone)
  R.hvnStone = (ctx, w2s, z, a, b, w, th, time) => { const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay), nx = -(by - ay)/L*w/2, ny = (bx - ax)/L*w/2, T = TH[th] || TH.hub;
    const p = [w2s(ax + nx, ay + ny), w2s(bx + nx, by + ny), w2s(bx - nx, by - ny), w2s(ax - nx, ay - ny)];
    ctx.beginPath(); ctx.moveTo(...p[0]); p.slice(1).forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fillStyle = th === 'library' ? '#3a3a68' : th === 'ruin' ? '#8a8292' : '#f0ece2'; ctx.fill();
    ctx.strokeStyle = T.edge; ctx.lineWidth = 2*z; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.moveTo(...p[3]); ctx.lineTo(...p[2]); ctx.stroke();
    const n = Math.max(2, Math.floor(L/220)); ctx.fillStyle = th === 'library' ? '#6a6ab0' : '#d8ccb0'; for (let i = 0; i <= n; i++) for (const s of [1, -1]) { const t = i/n, [sx, sy] = w2s(ax + (bx - ax)*t + s*nx, ay + (by - ay)*t + s*ny); ctx.fillRect(sx - 3*z, sy - 16*z, 6*z, 16*z); } }; // balusters
  // suspension bridge between zones: planks, two ropes that sag between posts, a gentle sway
  R.hvnRope = (ctx, w2s, z, a, b, w, time, vis) => { const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax)/L, uy = (by - ay)/L, nx = -uy*w/2, ny = ux*w/2, n = Math.floor(L/40), sw = Math.sin(time*0.8)*6;
    for (let i = 0; i < n; i++) { const t = i/n, x = ax + (bx - ax)*t, y = ay + (by - ay)*t; if (vis && !vis(x, y, 200)) continue; const sag = Math.sin(t*Math.PI)*sw, [p1x, p1y] = w2s(x + nx + sag, y + ny), [p2x, p2y] = w2s(x - nx + sag, y - ny);
      ctx.strokeStyle = i % 2 ? '#a8885a' : '#94744a'; ctx.lineWidth = 14*z*Math.max(0.3, Math.abs(ux)*0.6 + 0.4); ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke(); }
    const seg = 600; for (const s of [1, -1]) { ctx.strokeStyle = '#6a5030'; ctx.lineWidth = 2.5*z; ctx.beginPath(); let started = false;
      for (let d = 0; d <= L; d += 30) { const t = d/L, x = ax + (bx - ax)*t + s*nx, y = ay + (by - ay)*t + s*ny, hang = 28 - Math.abs(Math.sin((d % seg)/seg*Math.PI))*18; if (vis && !vis(x, y, 300)) { started = false; continue; } const [sx, sy] = w2s(x + Math.sin(t*Math.PI)*sw, y); started ? ctx.lineTo(sx, sy - hang*z) : (ctx.moveTo(sx, sy - hang*z), started = true); } ctx.stroke();
      for (let d = 0; d <= L; d += seg) { const t = d/L, x = ax + (bx - ax)*t + s*nx, y = ay + (by - ay)*t + s*ny; if (vis && !vis(x, y, 200)) continue; const [sx, sy] = w2s(x, y); ctx.fillStyle = '#5a4028'; ctx.fillRect(sx - 3*z, sy - 32*z, 6*z, 32*z); } } };
  // the endless stair above the Heaven Gate
  R.hvnStair = (ctx, w2s, z, x, y0, y1, w, vis, time) => { for (let y = y0; y >= y1; y -= 70) { if (!vis(x, y, 300)) continue; const [l, sy] = w2s(x - w/2, y), [r] = w2s(x + w/2, y), k = (y0 - y)/(y0 - y1);
      const g = ctx.createLinearGradient(0, sy - 10*z, 0, sy + 8*z); g.addColorStop(0, `rgb(${255},${248 - k*30},${225 - k*80})`); g.addColorStop(1, `rgb(${200 - k*60},${180 - k*70},${140 - k*80})`); ctx.fillStyle = g; ctx.fillRect(l, sy - 10*z, r - l, 18*z);
      ctx.strokeStyle = `rgba(255,220,130,${0.5 + 0.3*k})`; ctx.lineWidth = 1.2*z; ctx.beginPath(); ctx.moveTo(l, sy - 10*z); ctx.lineTo(r, sy - 10*z); ctx.stroke();
      if (((y0 - y)/70) % 12 === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [l - 10*z, r + 10*z]) { const gg = ctx.createRadialGradient(s, sy - 30*z, 0, s, sy - 30*z, 30*z); gg.addColorStop(0, 'rgba(255,230,160,0.8)'); gg.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = gg; ctx.fillRect(s - 30*z, sy - 60*z, 60*z, 60*z); } ctx.restore(); } } }; // lamps along the way
  // decor
  R.hvnDeco = (ctx, t, sx, sy, z, time, seed) => { const s = z;
    switch (t) {
      case 'arch': { ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 16*s; ctx.beginPath(); ctx.arc(sx, sy - 160*s, 110*s, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#efe6d0'; ctx.fillRect(sx - 122*s, sy - 160*s, 24*s, 160*s); ctx.fillRect(sx + 98*s, sy - 160*s, 24*s, 160*s);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,190,${0.15 + 0.08*Math.sin(time*2 + seed)})`; ctx.beginPath(); ctx.arc(sx, sy - 160*s, 98*s, Math.PI, 0); ctx.lineTo(sx + 98*s, sy); ctx.lineTo(sx - 98*s, sy); ctx.fill(); ctx.restore(); break; }
      case 'altar': { ctx.fillStyle = '#e8dcc0'; ctx.fillRect(sx - 70*s, sy - 40*s, 140*s, 40*s); ctx.fillStyle = '#f8f0dc'; ctx.fillRect(sx - 80*s, sy - 50*s, 160*s, 12*s); R.wings(ctx, { x: sx, shY: sy - 90*s, sc: s*1.3 }, 'seraph', 2, time); break; }
      case 'lantern': { ctx.fillStyle = '#c8a860'; ctx.fillRect(sx - 3*s, sy - 70*s, 6*s, 70*s); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - 78*s, 0, sx, sy - 78*s, 30*s); g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 30*s, sy - 108*s, 60*s, 60*s); ctx.restore(); break; }
      case 'dock': { ctx.fillStyle = '#c8a878'; ctx.fillRect(sx - 120*s, sy - 8*s, 240*s, 16*s); for (const d of [-110, 110]) { ctx.fillStyle = '#a88858'; ctx.fillRect(sx + d*s - 4*s, sy - 50*s, 8*s, 50*s); } break; }
      case 'cloudpine': { ctx.fillStyle = '#c8b890'; ctx.fillRect(sx - 6*s, sy - 90*s, 12*s, 90*s); ctx.fillStyle = 'rgba(250,252,255,0.95)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(sx, sy - 90*s - k*28*s, (60 - k*12)*s, 18*s, 0, 0, TAU); ctx.fill(); } break; }
      case 'goldtree': { ctx.fillStyle = '#7a5a34'; ctx.fillRect(sx - 8*s, sy - 120*s, 16*s, 120*s); for (let k = 0; k < 7; k++) { const a = k*0.9 + seed, x = sx + Math.cos(a)*40*s, y = sy - 140*s + Math.sin(a)*25*s, rr = (40 + (k % 3)*10)*s; const g = ctx.createRadialGradient(x, y - rr*0.3, 0, x, y, rr); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.6, '#e8b830'); g.addColorStop(1, 'rgba(200,140,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const f = (time*0.3 + k/4 + seed) % 1; ctx.fillStyle = `rgba(255,220,90,${1 - f})`; ctx.fillRect(sx + Math.sin(k*2 + seed)*60*s, sy - 150*s + f*150*s, 4*s, 2*s); } ctx.restore(); break; }
      case 'lake': { const rx = 330*s, ry = rx*R.SQ, g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rx); g.addColorStop(0, '#f4fbff'); g.addColorStop(0.6, '#8fd0ff'); g.addColorStop(1, '#5aa0e0'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2*s; for (let i = 0; i < 3; i++) { const t2 = (time*0.3 + i/3) % 1; ctx.globalAlpha = 1 - t2; ctx.beginPath(); ctx.ellipse(sx, sy, rx*t2, ry*t2, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; break; }
      case 'fall': { const g = ctx.createLinearGradient(0, sy, 0, sy + 500*s); g.addColorStop(0, 'rgba(200,235,255,0.85)'); g.addColorStop(1, 'rgba(200,235,255,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 40*s, sy, 80*s, 500*s);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2*s; for (let k = 0; k < 5; k++) { const yy = ((time*200 + k*100) % 500)*s; ctx.beginPath(); ctx.moveTo(sx - 30*s + k*15*s, sy + yy); ctx.lineTo(sx - 30*s + k*15*s, sy + yy + 40*s); ctx.stroke(); } break; } // waterfall into the void
      case 'deer': case 'bird': { const bob = Math.sin(time*2 + seed)*3*s; ctx.save(); ctx.translate(sx, sy + bob); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -30*s, 0, 0, -30*s, 40*s); g.addColorStop(0, 'rgba(255,250,220,0.6)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(-40*s, -70*s, 80*s, 80*s); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#fffaf0'; if (t === 'deer') { ctx.beginPath(); ctx.ellipse(0, -30*s, 26*s, 14*s, 0, 0, TAU); ctx.fill(); ctx.fillRect(-20*s, -30*s, 4*s, 30*s); ctx.fillRect(16*s, -30*s, 4*s, 30*s); ctx.beginPath(); ctx.ellipse(26*s, -48*s, 8*s, 7*s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#f0d070'; ctx.lineWidth = 2*s; ctx.beginPath(); ctx.moveTo(26*s, -54*s); ctx.lineTo(20*s, -72*s); ctx.lineTo(14*s, -76*s); ctx.moveTo(30*s, -54*s); ctx.lineTo(36*s, -72*s); ctx.lineTo(42*s, -76*s); ctx.stroke(); }
        else { ctx.translate(0, -60*s); for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.rotate(Math.sin(time*5 + seed)*0.4); ctx.beginPath(); ctx.ellipse(18*s, 0, 20*s, 6*s, -0.3, 0, TAU); ctx.fill(); ctx.restore(); } ctx.beginPath(); ctx.ellipse(0, 0, 8*s, 6*s, 0, 0, TAU); ctx.fill(); } ctx.restore(); break; }
      case 'wall': { ctx.fillStyle = '#f2eee4'; ctx.fillRect(sx - 260*s, sy - 120*s, 520*s, 120*s); ctx.fillStyle = '#e0d8c4'; for (let k = 0; k < 13; k++) ctx.fillRect(sx - 260*s + k*40*s, sy - 140*s, 24*s, 20*s); ctx.strokeStyle = 'rgba(200,170,90,0.7)'; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.moveTo(sx - 260*s, sy - 60*s); ctx.lineTo(sx + 260*s, sy - 60*s); ctx.stroke(); break; }
      case 'tower': { ctx.fillStyle = '#f4f0e6'; ctx.fillRect(sx - 45*s, sy - 300*s, 90*s, 300*s); ctx.fillStyle = '#d8b860'; ctx.beginPath(); ctx.moveTo(sx - 55*s, sy - 300*s); ctx.lineTo(sx, sy - 400*s); ctx.lineTo(sx + 55*s, sy - 300*s); ctx.fill(); ctx.fillStyle = 'rgba(255,230,160,0.8)'; ctx.fillRect(sx - 8*s, sy - 250*s, 16*s, 30*s); ctx.fillRect(sx - 8*s, sy - 160*s, 16*s, 30*s); break; }
      case 'banner': { ctx.fillStyle = '#b89a50'; ctx.fillRect(sx - 3*s, sy - 220*s, 6*s, 220*s); ctx.fillStyle = seed % 2 ? '#2848a8' : '#a82828'; ctx.beginPath(); ctx.moveTo(sx, sy - 215*s); for (let k = 0; k <= 6; k++) ctx.lineTo(sx + 70*s + Math.sin(time*2.6 + k + seed)*4*s, sy - 215*s + k*16*s); ctx.lineTo(sx, sy - 110*s); ctx.fill(); break; }
      case 'fountain': { ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.ellipse(sx, sy, 110*s, 110*s*R.SQ, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(sx, sy, 95*s, 95*s*R.SQ, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8e2d4'; ctx.fillRect(sx - 10*s, sy - 80*s, 20*s, 80*s);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(200,240,255,0.8)'; ctx.lineWidth = 2*s; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx, sy - 80*s); ctx.quadraticCurveTo(sx + k*50*s, sy - 120*s, sx + k*80*s, sy - 10*s); ctx.stroke(); } ctx.restore(); break; }
      case 'knight': { ctx.fillStyle = '#e8d090'; ctx.fillRect(sx - 14*s, sy - 90*s, 28*s, 60*s); ctx.fillRect(sx - 12*s, sy - 30*s, 10*s, 30*s); ctx.fillRect(sx + 2*s, sy - 30*s, 10*s, 30*s); ctx.beginPath(); ctx.arc(sx, sy - 102*s, 13*s, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4f4f4'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx + k*30*s, sy - 90*s, 26*s, 8*s, k*0.6, 0, TAU); ctx.fill(); } ctx.fillStyle = '#c0c4d0'; ctx.fillRect(sx + 18*s, sy - 160*s, 4*s, 150*s); break; } // a winged knight standing guard
      case 'column': case 'broken': { const h = (t === 'broken' ? 110 : 260)*s; ctx.fillStyle = '#c8c0cc'; ctx.fillRect(sx - 22*s, sy - h, 44*s, h); ctx.fillStyle = '#a8a0b0'; ctx.fillRect(sx - 22*s, sy - h, 10*s, h); ctx.fillStyle = '#d8d0dc'; ctx.fillRect(sx - 30*s, sy - 14*s, 60*s, 14*s);
        if (t === 'column') ctx.fillRect(sx - 30*s, sy - h - 14*s, 60*s, 14*s); else { ctx.beginPath(); ctx.moveTo(sx - 22*s, sy - h); ctx.lineTo(sx - 8*s, sy - h - 18*s); ctx.lineTo(sx + 6*s, sy - h + 2*s); ctx.lineTo(sx + 22*s, sy - h - 10*s); ctx.lineTo(sx + 22*s, sy - h); ctx.fill(); ctx.fillStyle = '#b8b0bc'; ctx.fillRect(sx + 30*s, sy - 18*s, 60*s, 18*s); } break; }
      case 'statue': { ctx.fillStyle = '#9a92a4'; ctx.fillRect(sx - 40*s, sy - 30*s, 80*s, 30*s); ctx.fillStyle = '#b8b0c0'; ctx.fillRect(sx - 18*s, sy - 150*s, 36*s, 120*s); ctx.beginPath(); ctx.arc(sx, sy - 165*s, 16*s, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a5268'; ctx.beginPath(); ctx.moveTo(sx - 18*s, sy - 120*s); ctx.lineTo(sx + 4*s, sy - 100*s); ctx.lineTo(sx - 18*s, sy - 90*s); ctx.fill(); break; } // a broken statue
      case 'shelf': { ctx.fillStyle = '#3a2418'; ctx.fillRect(sx - 90*s, sy - 320*s, 180*s, 320*s); for (let r = 0; r < 7; r++) { ctx.fillStyle = '#2a1810'; ctx.fillRect(sx - 90*s, sy - 320*s + r*45*s, 180*s, 5*s); for (let b = 0; b < 9; b++) { ctx.fillStyle = ['#7a2a2a', '#2a4a7a', '#6a5a2a', '#3a6a4a', '#5a3a6a'][(b + r + seed) % 5]; ctx.fillRect(sx - 84*s + b*19*s, sy - 312*s + r*45*s, 15*s, 36*s); } } break; }
      case 'lectern': { ctx.fillStyle = '#4a2a18'; ctx.fillRect(sx - 8*s, sy - 70*s, 16*s, 70*s); ctx.fillStyle = '#f4ecd0'; ctx.beginPath(); ctx.moveTo(sx - 40*s, sy - 80*s); ctx.lineTo(sx + 40*s, sy - 80*s); ctx.lineTo(sx + 30*s, sy - 95*s); ctx.lineTo(sx - 30*s, sy - 95*s); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - 100*s, 0, sx, sy - 100*s, 60*s); g.addColorStop(0, 'rgba(180,200,255,0.6)'); g.addColorStop(1, 'rgba(150,170,255,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 60*s, sy - 160*s, 120*s, 120*s); ctx.restore(); break; }
      case 'book': { const bob = Math.sin(time*1.5 + seed)*10*s, fl = Math.sin(time*4 + seed)*0.5; ctx.save(); ctx.translate(sx, sy - 120*s + bob); ctx.fillStyle = '#6a2a2a'; ctx.fillRect(-18*s, -4*s, 36*s, 8*s); ctx.fillStyle = '#f8f0d8'; for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.rotate(-0.3 - fl*0.3); ctx.fillRect(0, -16*s, 22*s, 14*s); ctx.restore(); } ctx.restore(); break; } // floating open book
      case 'eye': { const bl = Math.max(0.1, Math.abs(Math.sin(time*0.6 + seed))); ctx.save(); ctx.translate(sx, sy - 160*s + Math.sin(time + seed)*8*s); ctx.fillStyle = '#fff6e8'; ctx.beginPath(); ctx.ellipse(0, 0, 40*s, 22*s*bl, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#d04010'; ctx.beginPath(); ctx.arc(Math.sin(time*0.7)*10*s, 0, 12*s*bl, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.arc(0, 0, 55*s, 0, TAU); ctx.stroke(); ctx.restore(); break; }
      case 'heavengate': R.hvnMark(ctx, sx, sy, z*1.4, time, 'gate', ''); break;
    } };
})();

// ===================== v2.13.2 Holy City pieces (big, detailed: the character should feel small) =====================
(() => {
  const TAU = Math.PI*2;
  const marble = (ctx, x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#d8d0bc'); g.addColorStop(0.45, '#fffdf6'); g.addColorStop(1, '#c8bea6'); return g; };
  const goldG = (ctx, x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#9a7020'); g.addColorStop(0.5, '#ffe7a0'); g.addColorStop(1, '#9a7020'); return g; };
  const glowRect = (ctx, x, y, w, h, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x, y + h, x, y); g.addColorStop(0, `rgba(90,190,255,${a})`); g.addColorStop(1, `rgba(200,240,255,${a})`); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore(); };
  const archWin = (ctx, x, y, w, h, a) => { ctx.save(); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w/2); ctx.arc(x + w/2, y + w/2, w/2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip(); glowRect(ctx, x, y, w, h, a); ctx.restore(); };
  function spire(ctx, sx, sy, s, H, time, seed){                      // a white tower with gold bands, blue windows, a gold needle roof
    const w = Math.max(90, H*0.13)*s, h = H*s;
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, w*0.9, w*0.25, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = marble(ctx, sx - w/2, sx + w/2); ctx.beginPath(); ctx.moveTo(sx - w/2, sy); ctx.lineTo(sx - w*0.42, sy - h*0.72); ctx.lineTo(sx + w*0.42, sy - h*0.72); ctx.lineTo(sx + w/2, sy); ctx.fill();
    ctx.fillStyle = goldG(ctx, sx - w/2, sx + w/2); for (const t of [0.04, 0.3, 0.55, 0.72]) ctx.fillRect(sx - w*0.5*(1 - t*0.15), sy - h*t - 8*s, w*(1 - t*0.15), 10*s);
    for (let k = 0; k < 4; k++) archWin(ctx, sx - w*0.12, sy - h*(0.12 + k*0.15) - w*0.5, w*0.24, w*0.45, 0.55 + 0.2*Math.sin(time*1.3 + seed + k));
    ctx.fillStyle = marble(ctx, sx - w*0.55, sx + w*0.55); ctx.fillRect(sx - w*0.55, sy - h*0.74, w*1.1, 16*s);                                               // balcony
    ctx.fillStyle = goldG(ctx, sx - w*0.4, sx + w*0.4); ctx.beginPath(); ctx.moveTo(sx - w*0.4, sy - h*0.74); ctx.lineTo(sx, sy - h); ctx.lineTo(sx + w*0.4, sy - h*0.74); ctx.fill();       // needle roof
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - h, 0, sx, sy - h, 40*s); g.addColorStop(0, 'rgba(255,245,200,0.9)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 40*s, sy - h - 40*s, 80*s, 80*s); ctx.restore();
  }
  R.hvnCity = (ctx, t, sx, sy, s, time, seed, ex) => {
    switch (t) {
      case 'spire': spire(ctx, sx, sy, s, ex[0] || 1000, time, seed); break;
      case 'cathedral': {                                                // the grand cathedral: a facade 1300 wide, a central spire ~2700 tall crowned with golden wings
        s *= ex[0] || 1; const W2 = 650*s, Hb = 760*s;
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(sx, sy, W2*1.25, 120*s, 0, 0, TAU); ctx.fill();
        for (const [dx, H] of [[-560, 1500], [560, 1500], [-330, 1900], [330, 1900]]) spire(ctx, sx + dx*s, sy - 40*s, s, H, time, seed + dx);
        ctx.fillStyle = marble(ctx, sx - W2, sx + W2); ctx.fillRect(sx - W2, sy - Hb, W2*2, Hb);                                                              // nave front
        ctx.fillStyle = goldG(ctx, sx - W2, sx + W2); for (const t2 of [0, 0.35, 0.7, 1]) ctx.fillRect(sx - W2, sy - Hb*t2 - 10*s, W2*2, 14*s);
        for (let k = -4; k <= 4; k++) { if (Math.abs(k) < 1) continue; archWin(ctx, sx + k*130*s - 30*s, sy - Hb*0.62, 60*s, 220*s, 0.5 + 0.25*Math.sin(time + k)); archWin(ctx, sx + k*130*s - 25*s, sy - Hb*0.28, 50*s, 150*s, 0.45); }
        ctx.fillStyle = marble(ctx, sx - 260*s, sx + 260*s); ctx.beginPath(); ctx.moveTo(sx - 260*s, sy - Hb); ctx.lineTo(sx, sy - Hb - 380*s); ctx.lineTo(sx + 260*s, sy - Hb); ctx.fill(); // gable
        ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 10*s; ctx.stroke();
        { const rr = 120*s, cx = sx, cy = sy - Hb - 120*s; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(230,250,255,0.95)'); g.addColorStop(1, 'rgba(80,170,255,0.4)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.fill(); ctx.restore(); // rose window
          ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 6*s; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke(); for (let k = 0; k < 12; k++) { const a = k/12*TAU + time*0.05; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a)*rr, cy + Math.sin(a)*rr); ctx.stroke(); } }
        archWin(ctx, sx - 110*s, sy - 520*s, 220*s, 520*s, 0.75 + 0.15*Math.sin(time*1.5));                                                                // great portal
        ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 12*s; ctx.beginPath(); ctx.moveTo(sx - 110*s, sy); ctx.lineTo(sx - 110*s, sy - 410*s); ctx.arc(sx, sy - 410*s, 110*s, Math.PI, 0); ctx.lineTo(sx + 110*s, sy); ctx.stroke();
        const cw = 170*s, ch = 2750*s, by = sy - Hb - 300*s;                                                                                               // central spire
        ctx.fillStyle = marble(ctx, sx - cw, sx + cw); ctx.beginPath(); ctx.moveTo(sx - cw, by); ctx.lineTo(sx - cw*0.5, sy - ch*0.85); ctx.lineTo(sx + cw*0.5, sy - ch*0.85); ctx.lineTo(sx + cw, by); ctx.fill();
        for (let k = 0; k < 6; k++) { const y = by - k*(by - (sy - ch*0.85))/6, ww = cw*(1 - k*0.08); ctx.fillStyle = goldG(ctx, sx - ww, sx + ww); ctx.fillRect(sx - ww, y - 10*s, ww*2, 12*s); archWin(ctx, sx - 25*s, y - 180*s, 50*s, 150*s, 0.6 + 0.25*Math.sin(time*1.2 + k)); }
        ctx.fillStyle = goldG(ctx, sx - cw*0.5, sx + cw*0.5); ctx.beginPath(); ctx.moveTo(sx - cw*0.5, sy - ch*0.85); ctx.lineTo(sx, sy - ch); ctx.lineTo(sx + cw*0.5, sy - ch*0.85); ctx.fill();
        for (const k of [-1, 1]) { ctx.save(); ctx.translate(sx, sy - ch*0.88); ctx.scale(k, 1); ctx.fillStyle = '#ffe9a8'; for (let f = 0; f < 7; f++) { ctx.save(); ctx.rotate(-1.1 + f*0.16 + Math.sin(time*0.8)*0.03); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo((260 - f*20)*s*0.45, -20*s, (260 - f*20)*s, 0); ctx.quadraticCurveTo((260 - f*20)*s*0.45, 20*s, 0, 0); ctx.fill(); ctx.restore(); } ctx.restore(); } // golden wings on the crown
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - ch, 0, sx, sy - ch, 260*s); g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 260*s, sy - ch - 260*s, 520*s, 520*s); ctx.restore();
        break; }
      case 'angel': {                                                      // a great winged statue on a pedestal, holding a spear
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(sx, sy, 110*s, 30*s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = marble(ctx, sx - 90*s, sx + 90*s); ctx.fillRect(sx - 90*s, sy - 120*s, 180*s, 120*s); ctx.fillStyle = goldG(ctx, sx - 100*s, sx + 100*s); ctx.fillRect(sx - 100*s, sy - 130*s, 200*s, 16*s); ctx.fillRect(sx - 100*s, sy - 12*s, 200*s, 12*s);
        const by = sy - 130*s; for (const k of [-1, 1]) { ctx.save(); ctx.translate(sx + k*20*s, by - 300*s); ctx.scale(k, 1); ctx.fillStyle = '#f4efe2'; for (let f = 0; f < 8; f++) { ctx.save(); ctx.rotate(-1.35 + f*0.17); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo((300 - f*18)*s*0.45, -22*s, (300 - f*18)*s, 0); ctx.quadraticCurveTo((300 - f*18)*s*0.45, 22*s, 0, 0); ctx.fill(); ctx.strokeStyle = 'rgba(180,160,120,0.5)'; ctx.lineWidth = 1.5*s; ctx.stroke(); ctx.restore(); } ctx.restore(); }
        ctx.fillStyle = marble(ctx, sx - 60*s, sx + 60*s); ctx.beginPath(); ctx.moveTo(sx - 45*s, by - 330*s); ctx.lineTo(sx + 45*s, by - 330*s); ctx.lineTo(sx + 75*s, by); ctx.lineTo(sx - 75*s, by); ctx.fill();                    // robed body
        ctx.beginPath(); ctx.arc(sx, by - 370*s, 38*s, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 6*s; ctx.beginPath(); ctx.ellipse(sx, by - 430*s, 45*s, 12*s, 0, 0, TAU); ctx.stroke(); // head + halo
        ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 8*s; ctx.beginPath(); ctx.moveTo(sx + 55*s, by - 20*s); ctx.lineTo(sx + 75*s, by - 560*s); ctx.stroke(); ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.moveTo(sx + 75*s, by - 620*s); ctx.lineTo(sx + 92*s, by - 555*s); ctx.lineTo(sx + 60*s, by - 555*s); ctx.fill(); break; }
      case 'colonnade': { const n = 6, sp = 110*s, h = 420*s; ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(sx - sp*n/2, sy - 10*s, sp*n, 20*s);
        for (let k = 0; k < n; k++) { const x = sx - sp*(n - 1)/2 + k*sp; ctx.fillStyle = marble(ctx, x - 26*s, x + 26*s); ctx.fillRect(x - 24*s, sy - h, 48*s, h); ctx.fillStyle = goldG(ctx, x - 34*s, x + 34*s); ctx.fillRect(x - 34*s, sy - h - 14*s, 68*s, 16*s); ctx.fillRect(x - 32*s, sy - 14*s, 64*s, 14*s); }
        ctx.fillStyle = marble(ctx, sx - sp*n/2, sx + sp*n/2); ctx.fillRect(sx - sp*n/2 - 20*s, sy - h - 70*s, sp*n + 40*s, 56*s); ctx.fillStyle = goldG(ctx, sx - sp*n/2, sx + sp*n/2); ctx.fillRect(sx - sp*n/2 - 20*s, sy - h - 40*s, sp*n + 40*s, 8*s); break; }
      case 'dome': { s *= ex[0] || 1; const r = 190*s, h = 300*s; ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, r*1.2, 40*s, 0, 0, TAU); ctx.fill();
        for (let k = 0; k < 6; k++) { const a = Math.PI*(0.1 + k*0.16), x = sx + Math.cos(a)*r*-1; ctx.fillStyle = marble(ctx, x - 16*s, x + 16*s); ctx.fillRect(x - 16*s, sy - h, 32*s, h); }
        ctx.fillStyle = marble(ctx, sx - r, sx + r); ctx.fillRect(sx - r*1.08, sy - h - 30*s, r*2.16, 34*s);
        ctx.fillStyle = goldG(ctx, sx - r, sx + r); ctx.beginPath(); ctx.arc(sx, sy - h - 30*s, r, Math.PI, 0); ctx.fill(); ctx.fillRect(sx - 8*s, sy - h - 30*s - r - 60*s, 16*s, 60*s); break; }
      case 'cypress': { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, 50*s, 14*s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a4428'; ctx.fillRect(sx - 8*s, sy - 60*s, 16*s, 60*s);
        const g = ctx.createLinearGradient(sx - 60*s, 0, sx + 60*s, 0); g.addColorStop(0, '#2a5a30'); g.addColorStop(0.5, '#4a8a48'); g.addColorStop(1, '#1e4424'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy - 230*s, 58*s, 200*s, 0, 0, TAU); ctx.fill(); break; }
      case 'oak': { ctx.fillStyle = '#5a4428'; ctx.fillRect(sx - 14*s, sy - 160*s, 28*s, 160*s); for (let k = 0; k < 6; k++) { const a = k*1.1 + seed, x = sx + Math.cos(a)*70*s, y = sy - 220*s + Math.sin(a)*45*s, rr = (75 + (k % 3)*15)*s;
          const g = ctx.createRadialGradient(x, y - rr*0.3, 0, x, y, rr); g.addColorStop(0, '#8fd080'); g.addColorStop(0.7, '#3a7a40'); g.addColorStop(1, 'rgba(30,70,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); } break; }
      case 'citygate': { for (const k of [-1, 1]) spire(ctx, sx + k*330*s, sy, s, 1100, time, seed + k);
        ctx.fillStyle = marble(ctx, sx - 300*s, sx + 300*s); ctx.fillRect(sx - 300*s, sy - 620*s, 600*s, 120*s); ctx.fillStyle = goldG(ctx, sx - 300*s, sx + 300*s); ctx.fillRect(sx - 300*s, sy - 510*s, 600*s, 14*s);
        ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 18*s; ctx.beginPath(); ctx.moveTo(sx - 230*s, sy); ctx.lineTo(sx - 230*s, sy - 300*s); ctx.arc(sx, sy - 300*s, 230*s, Math.PI, 0); ctx.lineTo(sx + 230*s, sy); ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,190,${0.12 + 0.06*Math.sin(time*2)})`; ctx.beginPath(); ctx.moveTo(sx - 220*s, sy); ctx.lineTo(sx - 220*s, sy - 300*s); ctx.arc(sx, sy - 300*s, 220*s, Math.PI, 0); ctx.lineTo(sx + 220*s, sy); ctx.fill(); ctx.restore(); break; }
      case 'airship': { const bob = Math.sin(time*0.8 + seed)*12*s; ctx.save(); ctx.translate(sx, sy - 260*s + bob); ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.beginPath(); ctx.ellipse(0, 260*s - bob, 260*s, 40*s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#8a6030'; ctx.beginPath(); ctx.moveTo(-260*s, 0); ctx.quadraticCurveTo(0, 110*s, 300*s, -10*s); ctx.lineTo(240*s, -40*s); ctx.lineTo(-230*s, -40*s); ctx.closePath(); ctx.fill(); ctx.fillStyle = goldG(ctx, -260*s, 300*s); ctx.fillRect(-235*s, -48*s, 475*s, 12*s);
        for (const x of [-100, 80]) { ctx.fillStyle = '#6a4a20'; ctx.fillRect(x*s - 5*s, -300*s, 10*s, 260*s); ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(x*s + 5*s, -290*s); ctx.quadraticCurveTo(x*s + 130*s, -200*s, x*s + 5*s, -70*s); ctx.fill(); }
        for (const k of [-1, 1]) { ctx.save(); ctx.translate(-20*s, -20*s); ctx.scale(k, 1); ctx.fillStyle = '#f4efe2'; for (let f = 0; f < 5; f++) { ctx.save(); ctx.rotate(0.2 + f*0.12 + Math.sin(time*1.5 + seed)*0.06); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(110*s, -14*s, 220*s - f*20*s, 0); ctx.quadraticCurveTo(110*s, 14*s, 0, 0); ctx.fill(); ctx.restore(); } ctx.restore(); } ctx.restore(); break; }

      case 'megatower': {                                                  // a landmark tower seen from anywhere in the city (~3300 tall)
        const H = 3300*s, w = 260*s; ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(sx, sy, w*1.4, w*0.35, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = marble(ctx, sx - w, sx + w); ctx.beginPath(); ctx.moveTo(sx - w, sy); ctx.lineTo(sx - w*0.55, sy - H*0.8); ctx.lineTo(sx + w*0.55, sy - H*0.8); ctx.lineTo(sx + w, sy); ctx.fill();
        for (let k = 0; k < 9; k++) { const y = sy - k*H*0.09, ww = w*(1 - k*0.05); ctx.fillStyle = goldG(ctx, sx - ww, sx + ww); ctx.fillRect(sx - ww, y - 12*s, ww*2, 14*s); archWin(ctx, sx - 30*s, y - H*0.075, 60*s, H*0.055, 0.5 + 0.25*Math.sin(time*1.1 + k + seed)); }
        for (const k of [-1, 1]) { ctx.fillStyle = marble(ctx, sx + k*w*0.9 - 40*s, sx + k*w*0.9 + 40*s); ctx.fillRect(sx + k*w*0.9 - 40*s, sy - H*0.45, 80*s, H*0.45); ctx.fillStyle = goldG(ctx, sx + k*w*0.9 - 50*s, sx + k*w*0.9 + 50*s); ctx.beginPath(); ctx.moveTo(sx + k*w*0.9 - 50*s, sy - H*0.45); ctx.lineTo(sx + k*w*0.9, sy - H*0.58); ctx.lineTo(sx + k*w*0.9 + 50*s, sy - H*0.45); ctx.fill(); } // flanking towers
        ctx.fillStyle = goldG(ctx, sx - w*0.55, sx + w*0.55); ctx.beginPath(); ctx.moveTo(sx - w*0.55, sy - H*0.8); ctx.lineTo(sx, sy - H); ctx.lineTo(sx + w*0.55, sy - H*0.8); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - H, 0, sx, sy - H, 200*s); g.addColorStop(0, `rgba(160,220,255,${0.7 + 0.2*Math.sin(time*2 + seed)})`); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 200*s, sy - H - 200*s, 400*s, 400*s); ctx.restore(); break; }
      case 'house': {                                                       // v2.13.5 three townhouse styles: 0 tall townhouse, 1 domed villa with porch, 2 house with a round tower
        const st = ex[0] || 0, sh = (x, y, w, h) => { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, TAU); ctx.fill(); };
        const RF = [['#22385e', '#4a6aa8'], ['#7a2e1c', '#c8603c'], ['#1c4a48', '#3a8a82']][ex[1] || 0], slate = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, RF[0]); g.addColorStop(0.5, RF[1]); g.addColorStop(1, RF[0]); return g; };   // v2.14.3 roof colours: blue, terracotta, teal
        const wall = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#e6d4b4'); g.addColorStop(0.4, '#fbf3e2'); g.addColorStop(1, '#d8c29c'); return g; };   // warm plaster walls
        const door = (x, w, h) => { ctx.fillStyle = '#6a4a20'; ctx.beginPath(); ctx.moveTo(x - w/2, sy); ctx.lineTo(x - w/2, sy - h + w/2); ctx.arc(x, sy - h + w/2, w/2, Math.PI, 0); ctx.lineTo(x + w/2, sy); ctx.fill();
          ctx.strokeStyle = '#e8c060'; ctx.lineWidth = 6*s; ctx.stroke(); ctx.fillStyle = '#ffd860'; ctx.beginPath(); ctx.arc(x + w*0.25, sy - h*0.45, 5*s, 0, TAU); ctx.fill(); };
        if (st === 3) { const w = 180*s, h = 260*s; sh(sx, sy, w*1.2, 34*s);                                                                                       // v2.13.6 small cottage
          ctx.fillStyle = wall(sx - w, sx + w); ctx.fillRect(sx - w, sy - h, w*2, h); ctx.fillStyle = goldG(ctx, sx - w, sx + w); ctx.fillRect(sx - w - 4*s, sy - 12*s, w*2 + 8*s, 12*s);
          for (const k of [-1, 1]) { archWin(ctx, sx + k*w*0.58 - 24*s, sy - h*0.78, 48*s, 100*s, 0.42); ctx.fillStyle = '#7ab060'; ctx.fillRect(sx + k*w*0.58 - 30*s, sy - h*0.36, 60*s, 12*s); ctx.fillStyle = '#f0a0b8'; for (let f = 0; f < 4; f++) { ctx.beginPath(); ctx.arc(sx + k*w*0.58 - 22*s + f*15*s, sy - h*0.38, 5*s, 0, TAU); ctx.fill(); } }
          ctx.fillStyle = slate(sx - w*1.15, sx + w*1.15); ctx.beginPath(); ctx.moveTo(sx - w*1.15, sy - h); ctx.lineTo(sx, sy - h - 170*s); ctx.lineTo(sx + w*1.15, sy - h); ctx.fill(); ctx.fillStyle = goldG(ctx, sx - w, sx + w); ctx.fillRect(sx - w*1.17, sy - h - 6*s, w*2.34, 9*s);
          ctx.fillStyle = wall(sx + w*0.4, sx + w*0.7); ctx.fillRect(sx + w*0.42, sy - h - 150*s, 40*s, 90*s); door(sx, 64*s, 130*s); break; }
        if (st === 0) { const w = 230*s, h = 520*s; sh(sx, sy, w*1.15, 40*s);
          ctx.fillStyle = wall(sx - w, sx + w); ctx.fillRect(sx - w, sy - h, w*2, h); ctx.fillStyle = goldG(ctx, sx - w, sx + w); ctx.fillRect(sx - w, sy - h*0.52, w*2, 12*s); ctx.fillRect(sx - w - 6*s, sy - 14*s, w*2 + 12*s, 14*s);
          for (const k of [-1, 1]) { archWin(ctx, sx + k*w*0.55 - 28*s, sy - h*0.45, 56*s, 140*s, 0.42); archWin(ctx, sx + k*w*0.55 - 28*s, sy - h*0.93, 56*s, 150*s, 0.42); ctx.fillStyle = '#7ab060'; ctx.fillRect(sx + k*w*0.55 - 34*s, sy - h*0.3, 68*s, 14*s); }
          archWin(ctx, sx - 30*s, sy - h*0.93, 60*s, 170*s, 0.5);
          ctx.fillStyle = wall(sx - w*0.6, sx + w*0.6); ctx.fillRect(sx - w*0.55, sy - h*0.56, w*1.1, 18*s); ctx.strokeStyle = '#e0bc60'; ctx.lineWidth = 3*s; for (let k = -5; k <= 5; k++) { ctx.beginPath(); ctx.moveTo(sx + k*w*0.1, sy - h*0.56); ctx.lineTo(sx + k*w*0.1, sy - h*0.66); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(sx - w*0.55, sy - h*0.66); ctx.lineTo(sx + w*0.55, sy - h*0.66); ctx.stroke(); // balcony
          ctx.fillStyle = slate(sx - w*1.05, sx + w*1.05); ctx.beginPath(); ctx.moveTo(sx - w*1.08, sy - h); ctx.lineTo(sx - w*0.7, sy - h - 230*s); ctx.lineTo(sx + w*0.7, sy - h - 230*s); ctx.lineTo(sx + w*1.08, sy - h); ctx.fill(); // mansard roof
          ctx.fillStyle = goldG(ctx, sx - w*0.7, sx + w*0.7); ctx.fillRect(sx - w*0.72, sy - h - 238*s, w*1.44, 10*s); ctx.fillRect(sx - w*1.1, sy - h - 6*s, w*2.2, 10*s);
          for (const k of [-1, 0, 1]) { const x = sx + k*w*0.55; ctx.fillStyle = wall(x - 30*s, x + 30*s); ctx.fillRect(x - 28*s, sy - h - 170*s, 56*s, 90*s); ctx.fillStyle = slate(x - 34*s, x + 34*s); ctx.beginPath(); ctx.moveTo(x - 36*s, sy - h - 170*s); ctx.lineTo(x, sy - h - 215*s); ctx.lineTo(x + 36*s, sy - h - 170*s); ctx.fill(); archWin(ctx, x - 14*s, sy - h - 160*s, 28*s, 60*s, 0.5); } // dormers
          door(sx, 70*s, 150*s); break; }
        if (st === 1) { const w = 300*s, h = 360*s; sh(sx, sy, w*1.15, 45*s);
          ctx.fillStyle = wall(sx - w, sx + w); ctx.fillRect(sx - w, sy - h, w*2, h); ctx.fillStyle = goldG(ctx, sx - w, sx + w); ctx.fillRect(sx - w - 8*s, sy - h - 16*s, w*2 + 16*s, 18*s);
          for (const k of [-2, -1, 1, 2]) archWin(ctx, sx + k*w*0.38 - 26*s, sy - h*0.82, 52*s, 150*s, 0.42);
          ctx.fillStyle = wall(sx - w*0.6, sx + w*0.6); ctx.fillRect(sx - w*0.55, sy - h*0.62, w*1.1, 22*s);                                                        // porch roof
          for (let k = 0; k < 4; k++) { const x = sx - w*0.45 + k*w*0.3; ctx.fillStyle = wall(x - 14*s, x + 14*s); ctx.fillRect(x - 12*s, sy - h*0.6, 24*s, h*0.6); ctx.fillStyle = goldG(ctx, x - 18*s, x + 18*s); ctx.fillRect(x - 18*s, sy - h*0.62, 36*s, 10*s); }
          ctx.fillStyle = goldG(ctx, sx - w*0.45, sx + w*0.45); ctx.beginPath(); ctx.arc(sx, sy - h - 16*s, w*0.45, Math.PI, 0); ctx.fill(); ctx.fillRect(sx - 6*s, sy - h - 16*s - w*0.45 - 70*s, 12*s, 70*s); // gold dome
          ctx.fillStyle = slate(sx - w, sx - w*0.5); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx + k*w, sy - h - 16*s); ctx.lineTo(sx + k*w*0.62, sy - h - 120*s); ctx.lineTo(sx + k*w*0.5, sy - h - 16*s); ctx.fill(); }
          door(sx, 80*s, 160*s); break; }
        { const w = 260*s, h = 400*s, tx = sx + w*0.95; sh(sx, sy, w*1.4, 45*s);                                                                                    // house with a round corner tower
          ctx.fillStyle = wall(sx - w, sx + w); ctx.fillRect(sx - w, sy - h, w*2, h); ctx.fillStyle = goldG(ctx, sx - w, sx + w); ctx.fillRect(sx - w, sy - h*0.5, w*2, 10*s);
          for (const k of [-1, 0.2]) { archWin(ctx, sx + k*w*0.6 - 26*s, sy - h*0.44, 52*s, 120*s, 0.42); archWin(ctx, sx + k*w*0.6 - 26*s, sy - h*0.92, 52*s, 130*s, 0.42); }
          ctx.fillStyle = slate(sx - w*1.05, sx + w*1.05); ctx.beginPath(); ctx.moveTo(sx - w*1.06, sy - h); ctx.lineTo(sx, sy - h - 210*s); ctx.lineTo(sx + w*1.06, sy - h); ctx.fill(); ctx.fillStyle = goldG(ctx, sx - w, sx + w); ctx.fillRect(sx - w*1.08, sy - h - 6*s, w*2.16, 10*s);
          ctx.fillStyle = wall(tx - 90*s, tx + 90*s); ctx.fillRect(tx - 85*s, sy - 680*s, 170*s, 680*s); ctx.fillStyle = goldG(ctx, tx - 90*s, tx + 90*s); for (const t2 of [0.35, 0.7]) ctx.fillRect(tx - 90*s, sy - 680*s*t2 - 10*s, 180*s, 10*s);
          for (let k = 0; k < 3; k++) archWin(ctx, tx - 20*s, sy - 160*s - k*190*s, 40*s, 110*s, 0.45);
          ctx.fillStyle = slate(tx - 110*s, tx + 110*s); ctx.beginPath(); ctx.moveTo(tx - 110*s, sy - 680*s); ctx.lineTo(tx, sy - 960*s); ctx.lineTo(tx + 110*s, sy - 680*s); ctx.fill(); ctx.fillStyle = '#ffd860'; ctx.beginPath(); ctx.arc(tx, sy - 970*s, 12*s, 0, TAU); ctx.fill();
          door(sx - w*0.2, 72*s, 150*s); } break; }
      case 'stall': { const c = ['#c83838', '#2858b8', '#e8b030', '#3a9a58'][(ex[0] || 0) % 4]; ctx.fillStyle = '#8a6a40'; ctx.fillRect(sx - 70*s, sy - 120*s, 8*s, 120*s); ctx.fillRect(sx + 62*s, sy - 120*s, 8*s, 120*s); ctx.fillStyle = '#d8c09a'; ctx.fillRect(sx - 70*s, sy - 50*s, 140*s, 50*s);
        for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fbf6ea' : c; ctx.beginPath(); ctx.moveTo(sx - 80*s + k*27*s, sy - 120*s); ctx.lineTo(sx - 53*s + k*27*s, sy - 120*s); ctx.lineTo(sx - 53*s + k*27*s, sy - 95*s + Math.sin(time*2 + k)*2*s); ctx.lineTo(sx - 80*s + k*27*s, sy - 95*s); ctx.fill(); }
        ctx.fillStyle = ['#ffd060', '#ff9080', '#a0e0ff'][(ex[0] || 0) % 3]; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(sx - 45*s + k*30*s, sy - 58*s, 9*s, 0, TAU); ctx.fill(); } break; }
      case 'hall': { const w = 900*s, h = 420*s; ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(sx - w/2, sy - 10*s, w, 20*s); ctx.fillStyle = marble(ctx, sx - w/2, sx + w/2); ctx.fillRect(sx - w/2, sy - h, w, h);
        for (let k = -3; k <= 3; k++) archWin(ctx, sx + k*120*s - 25*s, sy - h*0.8, 50*s, h*0.45, 0.45); ctx.fillStyle = '#9a1c24'; ctx.fillRect(sx - 60*s, sy - h*0.55, 120*s, h*0.55);
        ctx.fillStyle = goldG(ctx, sx - w*0.55, sx + w*0.55); ctx.beginPath(); ctx.moveTo(sx - w*0.55, sy - h); ctx.lineTo(sx, sy - h - 220*s); ctx.lineTo(sx + w*0.55, sy - h); ctx.fill(); break; }
      case 'palace': { const W2 = 1100*s, Hb = 900*s; ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(sx, sy, W2*1.2, 150*s, 0, 0, TAU); ctx.fill();   // the palace of the host, behind the cathedral
        for (const [dx, H] of [[-1000, 1800], [1000, 1800], [-650, 2300], [650, 2300]]) spire(ctx, sx + dx*s, sy - 30*s, s, H, time, seed + dx);
        ctx.fillStyle = marble(ctx, sx - W2, sx + W2); ctx.fillRect(sx - W2, sy - Hb, W2*2, Hb); ctx.fillStyle = goldG(ctx, sx - W2, sx + W2); for (const t2 of [0, 0.5, 1]) ctx.fillRect(sx - W2, sy - Hb*t2 - 12*s, W2*2, 16*s);
        for (let k = -6; k <= 6; k++) { if (!k) continue; archWin(ctx, sx + k*150*s - 30*s, sy - Hb*0.85, 60*s, 260*s, 0.5 + 0.2*Math.sin(time + k)); archWin(ctx, sx + k*150*s - 30*s, sy - Hb*0.4, 60*s, 260*s, 0.45); }
        for (const dx of [-450, 0, 450]) { const r = (dx ? 220 : 380)*s; ctx.fillStyle = goldG(ctx, sx + dx*s - r, sx + dx*s + r); ctx.beginPath(); ctx.arc(sx + dx*s, sy - Hb, r, Math.PI, 0); ctx.fill(); ctx.fillRect(sx + dx*s - 10*s, sy - Hb - r - 120*s, 20*s, 120*s); } // gold domes
        archWin(ctx, sx - 160*s, sy - 560*s, 320*s, 560*s, 0.8); break; }
      case 'lamp': { ctx.fillStyle = '#c8a860'; ctx.fillRect(sx - 6*s, sy - 260*s, 12*s, 260*s); ctx.fillStyle = goldG(ctx, sx - 30*s, sx + 30*s); ctx.fillRect(sx - 30*s, sy - 270*s, 60*s, 12*s);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - 300*s, 0, sx, sy - 300*s, 70*s); g.addColorStop(0, 'rgba(255,245,200,0.95)'); g.addColorStop(1, 'rgba(255,225,140,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 70*s, sy - 370*s, 140*s, 140*s); ctx.restore(); break; }
      case 'cherub': { const fl = Math.sin(time*8 + seed)*0.6; ctx.save(); ctx.translate(sx, sy - 260*s + Math.sin(time*2 + seed)*20*s); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 60*s); g.addColorStop(0, 'rgba(255,250,220,0.7)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(-60*s, -60*s, 120*s, 120*s); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#fffaf0'; for (const k of [-1, 1]) { ctx.save(); ctx.scale(k, 1); ctx.rotate(-0.3 - fl*0.5); ctx.beginPath(); ctx.ellipse(30*s, 0, 32*s, 10*s, -0.3, 0, TAU); ctx.fill(); ctx.restore(); } ctx.fillStyle = '#ffe8d0'; ctx.beginPath(); ctx.arc(0, 0, 14*s, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#ffd860'; ctx.lineWidth = 3*s; ctx.beginPath(); ctx.ellipse(0, -22*s, 14*s, 4*s, 0, 0, TAU); ctx.stroke(); ctx.restore(); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.ellipse(sx, sy, 30*s, 8*s, 0, 0, TAU); ctx.fill(); break; }
      case 'shrine': { ctx.fillStyle = marble(ctx, sx - 70*s, sx + 70*s); ctx.fillRect(sx - 70*s, sy - 40*s, 140*s, 40*s); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy - 120*s, 0, sx, sy - 120*s, 110*s); g.addColorStop(0, `rgba(255,240,180,${0.6 + 0.3*Math.sin(time*2)})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 110*s, sy - 230*s, 220*s, 220*s); ctx.restore(); break; } // a lone glow on the hidden isle
    }
  };
  // flat city pieces (drawn just over the isles)
  R.hvnAvenue = (ctx, w2s, z, a, b, w, time) => { const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay), nx = -(by - ay)/L*w/2, ny = (bx - ax)/L*w/2, q = (x, y) => w2s(x, y);
    const P = [q(ax + nx, ay + ny), q(bx + nx, by + ny), q(bx - nx, by - ny), q(ax - nx, ay - ny)]; ctx.beginPath(); ctx.moveTo(...P[0]); P.slice(1).forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fillStyle = '#f6f1e4'; ctx.fill();
    ctx.strokeStyle = '#e0bc60'; ctx.lineWidth = 5*z; ctx.beginPath(); ctx.moveTo(...P[0]); ctx.lineTo(...P[1]); ctx.moveTo(...P[3]); ctx.lineTo(...P[2]); ctx.stroke();
    const c = [q(ax + nx*0.15, ay + ny*0.15), q(bx + nx*0.15, by + ny*0.15), q(bx - nx*0.15, by - ny*0.15), q(ax - nx*0.15, ay - ny*0.15)]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(...c[0]); c.slice(1).forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fillStyle = `rgba(90,190,255,${0.35 + 0.1*Math.sin(time*1.5)})`; ctx.fill(); ctx.restore(); // glowing water channel
    ctx.strokeStyle = 'rgba(200,170,100,0.35)'; ctx.lineWidth = 1.5*z; for (let d = 0; d < L; d += 120) { const t = d/L, [x1, y1] = q(ax + (bx - ax)*t + nx, ay + (by - ay)*t + ny), [x2, y2] = q(ax + (bx - ax)*t - nx, ay + (by - ay)*t - ny); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); } };
  R.hvnFlat = (ctx, t, sx, sy, z, time) => { const s = z;
    if (t === 'plaza') { const r = 700*s, ry = r*R.SQ; ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.ellipse(sx, sy, r, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e0bc60'; for (const [f, lw] of [[1, 6], [0.82, 3], [0.55, 4], [0.32, 3]]) { ctx.lineWidth = lw*s; ctx.beginPath(); ctx.ellipse(sx, sy, r*f, ry*f, 0, 0, TAU); ctx.stroke(); }
      ctx.lineWidth = 2*s; for (let k = 0; k < 16; k++) { const a = k/16*TAU; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a)*r*0.32, sy + Math.sin(a)*ry*0.32); ctx.lineTo(sx + Math.cos(a)*r*0.82, sy + Math.sin(a)*ry*0.82); ctx.stroke(); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(110,200,255,${0.3 + 0.15*Math.sin(time*1.2)})`; ctx.lineWidth = 8*s; ctx.beginPath(); ctx.ellipse(sx, sy, r*0.68, ry*0.68, 0, 0, TAU); ctx.stroke(); ctx.restore(); return; }
    if (t === 'gstair') { for (let k = 0; k < 10; k++) { const w = (700 - k*25)*s, y = sy - k*22*s; ctx.fillStyle = k % 2 ? '#efe8d8' : '#fbf6ea'; ctx.fillRect(sx - w/2, y - 22*s, w, 22*s); ctx.fillStyle = '#e0bc60'; ctx.fillRect(sx - w/2, y - 22*s, w, 3*s); } return; }
    if (t === 'ring') { const r = 480*s, ry = r*R.SQ; ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(sx, sy, r, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d0a850'; ctx.lineWidth = 6*s; ctx.stroke(); ctx.lineWidth = 2*s; ctx.beginPath(); ctx.ellipse(sx, sy, r*0.6, ry*0.6, 0, 0, TAU); ctx.stroke(); return; }
    if (t === 'garden') { const r = 280*s, ry = r*R.SQ; ctx.fillStyle = '#7ab060'; ctx.beginPath(); ctx.ellipse(sx, sy, r, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e0bc60'; ctx.lineWidth = 4*s; ctx.stroke();
      for (let k = 0; k < 30; k++) { const a = k*2.4, rr = ((k*0.37) % 1)*0.85; ctx.fillStyle = ['#fff0a0', '#ffb0c0', '#ffffff'][k % 3]; ctx.beginPath(); ctx.arc(sx + Math.cos(a)*r*rr, sy + Math.sin(a)*ry*rr, 5*s, 0, TAU); ctx.fill(); } return; }
    if (t === 'bigfountain') { const r = 260*s, ry = r*R.SQ; ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.ellipse(sx, sy, r, ry, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7fc8ff'; ctx.beginPath(); ctx.ellipse(sx, sy, r*0.86, ry*0.86, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2*s; for (let i = 0; i < 3; i++) { const t2 = (time*0.4 + i/3) % 1; ctx.globalAlpha = 1 - t2; ctx.beginPath(); ctx.ellipse(sx, sy, r*0.86*t2, ry*0.86*t2, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; }
  };
  // airships drifting far off in the city sky
  R.hvnAirships = (ctx, cam, W, H, time) => { for (let i = 0; i < 3; i++) { const sp = W + 600, x = ((i*700 - cam.x*0.03 + time*(12 + i*6)) % sp + sp) % sp - 300, y = H*(0.12 + i*0.1) - (cam.y*0.02 % 40), s = 0.25 + i*0.08; ctx.save(); ctx.globalAlpha = 0.55; R.hvnCity(ctx, 'airship', x, y + 260*s, s, time, i, []); ctx.restore(); } };
})();

// v2.13.3 raised terrace (marble wall in front) + far-off floating cities in the city sky
(() => { const TAU = Math.PI*2;
  R.hvnTerrace = (ctx, sx, sy, r, z, wallH, time, seed) => { const rx = r*z, ry = r*z*R.SQ, h = wallH*z, top = sy - h;
    const wg = ctx.createLinearGradient(0, top, 0, sy + ry); wg.addColorStop(0, '#fbf8ef'); wg.addColorStop(1, '#cfc4a8'); ctx.fillStyle = wg;          // the front wall
    ctx.beginPath(); ctx.moveTo(sx - rx, top); ctx.ellipse(sx, top, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(sx + rx, sy); ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(190,160,90,0.5)'; ctx.lineWidth = 2*z; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.ellipse(sx, top + h*k/3, rx, ry, 0, 0, Math.PI); ctx.stroke(); }
    const tg = ctx.createRadialGradient(sx, top - ry*0.2, 0, sx, top, rx); tg.addColorStop(0, '#fbf8f0'); tg.addColorStop(0.75, '#ece5d4'); tg.addColorStop(1, '#d8c9a0'); ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(sx, top, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e0bc60'; ctx.lineWidth = 6*z; ctx.beginPath(); ctx.ellipse(sx, top, rx, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(214,184,110,0.4)'; ctx.lineWidth = 3*z; for (const f of [0.8, 0.5]) { ctx.beginPath(); ctx.ellipse(sx, top, rx*f, ry*f, 0, 0, TAU); ctx.stroke(); } };
  R.hvnFarCities = (ctx, cam, W, H, time) => { const L = [[0.015, 0.33, 0.9, 'rgba(255,245,225,0.35)'], [0.03, 0.42, 1.3, 'rgba(250,240,215,0.45)']];
    for (const [par, yk, sc, col] of L) for (let i = 0; i < 3; i++) { const span = W*1.6, x = ((i*W*0.55 - cam.x*par + time*2) % span + span) % span - W*0.3, y = H*yk + Math.sin(time*0.3 + i)*6, s = sc*(0.8 + (i % 2)*0.4)*Math.min(1.2, W/1300);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 160*s, 26*s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 140*s, y); ctx.quadraticCurveTo(x, y + 120*s, x + 140*s, y); ctx.fill();          // floating rock
      for (let k = 0; k < 7; k++) { const tx = x - 110*s + k*36*s, th = (40 + ((k*37 + i*11) % 5)*28)*s; ctx.fillRect(tx - 7*s, y - th, 14*s, th); ctx.beginPath(); ctx.moveTo(tx - 9*s, y - th); ctx.lineTo(tx, y - th - 26*s); ctx.lineTo(tx + 9*s, y - th); ctx.fill(); } } };
})();

// v2.13.5 sky blending on bridges (the room interiors that used to follow are now in render30.js)
(() => {
  // sky: blend two zone skies while crossing a bridge
  R.hvnSkyBlend = (ctx, cam, W, H, time, a, b, t, stairK) => { R.hvnSkyZ(ctx, cam, W, H, time, a, stairK); if (b && b !== a && t > 0.001) { ctx.save(); ctx.globalAlpha = Math.min(1, t); R.hvnSkyZ(ctx, cam, W, H, time, b, stairK); ctx.restore(); } };
})();
