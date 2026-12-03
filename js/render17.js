// GodK Bá Khí v2.9 — Hell Part 3: Halls VI–X kings + Hall Guardians, two fire mobs, Avīci pit + Fengdu the Great Emperor,
// and celestial auras 6–11 (hypergiant → white dwarf → neutron star → pulsar → quasar → black hole). Original designs.
'use strict';
(() => {
  const TAU = Math.PI*2, X = R.extra, E = R.ELEM, hash = (i, k) => { const x = Math.sin(i*127.1 + k*311.7)*43758.5453; return x - Math.floor(x); };
  const glow = (ctx, x, y, r, c) => { if (r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  // ---------- celestial auras 6–11 (1–5 stay in render16) ----------
  const base = R.starAura;
  R.starAura = (ctx, cx, cy, w, h, sc, time, A, back, moving) => {
    const k = A.star; if (k <= 5) return base(ctx, cx, cy, w, h, sc, time, A, back, moving);
    const t = time*0.35, R0 = Math.max(w, h)*0.75, lo = R.lowFx;
    if (k === 6) { // blue-violet hypergiant: the blue giant, bigger, violet corona, two ejected rings
      base(ctx, cx, cy, w*1.25, h*1.25, sc, time, { star: 5 }, back, moving); if (back) { glow(ctx, cx, cy, R0*3.2, 'rgba(150,80,255,0.25)'); if (!lo) { ctx.save(); ctx.strokeStyle = 'rgba(190,150,255,0.35)'; ctx.lineWidth = 2*sc; ctx.beginPath(); ctx.ellipse(cx, cy, R0*2.4, R0*0.5, -t*0.25, 0, TAU); ctx.stroke(); ctx.restore(); } } return; }
    if (k === 7) { // white dwarf: small, blinding, sharp diffraction spikes
      if (back) { glow(ctx, cx, cy, R0*2.2, 'rgba(220,235,255,0.3)'); glow(ctx, cx, cy, R0*0.9, 'rgba(255,255,255,0.85)'); }
      else if (!lo) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(240,248,255,0.7)'; ctx.lineWidth = 2*sc; for (let i = 0; i < 4; i++) { const a = i*Math.PI/2 + t*0.1, L = R0*(2.2 + 0.3*Math.sin(t*3 + i)); ctx.beginPath(); ctx.moveTo(cx - Math.cos(a)*L, cy - Math.sin(a)*L); ctx.lineTo(cx + Math.cos(a)*L, cy + Math.sin(a)*L); ctx.stroke(); } ctx.restore(); } return; }
    if (k === 8) { // neutron star: tiny dense core, magnetic field loops
      if (back) { glow(ctx, cx, cy, R0*2, 'rgba(120,200,255,0.3)'); if (!lo) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,210,255,0.45)'; ctx.lineWidth = 1.5*sc; for (let i = 1; i <= 4; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s*R0*0.5*i, cy, R0*0.5*i, R0*0.35*i, 0, 0, TAU); ctx.stroke(); } ctx.restore(); } }
      else glow(ctx, cx, cy, R0*0.55, 'rgba(230,245,255,0.95)'); return; }
    if (k === 9) { // pulsar: rotating twin beams sweeping slowly
      if (back) { glow(ctx, cx, cy, R0*2, 'rgba(110,190,255,0.3)'); const a = t*1.2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [0, Math.PI]) { const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a + s)*R0*5, cy + Math.sin(a + s)*R0*5); g.addColorStop(0, 'rgba(200,240,255,0.7)'); g.addColorStop(1, 'rgba(80,160,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a + s - 0.12)*R0*5, cy + Math.sin(a + s - 0.12)*R0*5); ctx.lineTo(cx + Math.cos(a + s + 0.12)*R0*5, cy + Math.sin(a + s + 0.12)*R0*5); ctx.fill(); } ctx.restore(); }
      else glow(ctx, cx, cy, R0*0.5*(1 + 0.3*Math.abs(Math.sin(t*6))), 'rgba(235,248,255,0.95)'); return; }
    if (k === 10) { // quasar: blazing core, accretion disk, vertical jets
      if (back) { glow(ctx, cx, cy, R0*3, 'rgba(255,120,200,0.25)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const dg = ctx.createRadialGradient(cx, cy, R0*0.3, cx, cy, R0*2); dg.addColorStop(0, 'rgba(255,240,200,0.8)'); dg.addColorStop(0.5, 'rgba(255,140,60,0.5)'); dg.addColorStop(1, 'rgba(200,40,120,0)'); ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(cx, cy, R0*2, R0*0.45, 0, 0, TAU); ctx.fill();
        if (!lo) for (const s of [-1, 1]) { const g = ctx.createLinearGradient(cx, cy, cx, cy + s*R0*5); g.addColorStop(0, 'rgba(190,200,255,0.8)'); g.addColorStop(1, 'rgba(120,120,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - R0*0.12, cy); ctx.lineTo(cx - R0*0.04, cy + s*R0*5); ctx.lineTo(cx + R0*0.04, cy + s*R0*5); ctx.lineTo(cx + R0*0.12, cy); ctx.fill(); } ctx.restore(); }
      else glow(ctx, cx, cy, R0*0.6, 'rgba(255,250,235,0.95)'); return; }
    // 11 — black hole (Avīci): a dark disc that swallows light, a slow orange accretion ring and a lensing halo
    if (back) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,170,90,0.35)'; ctx.lineWidth = 3*sc; ctx.beginPath(); ctx.arc(cx, cy, R0*1.55, 0, TAU); ctx.stroke(); // photon ring
      const dg = ctx.createRadialGradient(cx, cy, R0*0.9, cx, cy, R0*2.6); dg.addColorStop(0, 'rgba(255,200,120,0.9)'); dg.addColorStop(0.4, 'rgba(255,110,40,0.55)'); dg.addColorStop(1, 'rgba(120,20,0,0)'); ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(cx, cy, R0*2.6, R0*0.6, 0, Math.PI, TAU); ctx.fill(); ctx.restore(); // far half of the disk
      if (!lo) for (let i = 0; i < 14; i++) { const a = t*0.9 + i*TAU/14, r = R0*(1.3 + 0.9*hash(i, 2)); glow(ctx, cx + Math.cos(a)*r, cy + Math.sin(a)*r*0.25, 4*sc, 'rgba(255,200,140,0.8)'); }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, R0*1.05, 0, TAU); ctx.fill(); } // the event horizon (behind the body)
    else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const dg = ctx.createRadialGradient(cx, cy, R0*0.9, cx, cy, R0*2.6); dg.addColorStop(0, 'rgba(255,220,150,0.9)'); dg.addColorStop(0.4, 'rgba(255,120,40,0.5)'); dg.addColorStop(1, 'rgba(120,20,0,0)'); ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(cx, cy, R0*2.6, R0*0.6, 0, 0, Math.PI); ctx.fill(); ctx.restore(); } // near half in front
  };

  // ---------- the Avīci pit (below Hall X) ----------
  R.aviciPit = (ctx, sx, sy, z, time, open, down, label, sub) => { const r = 300*z;
    ctx.save(); const g = ctx.createRadialGradient(sx, sy, r*0.05, sx, sy, r); g.addColorStop(0, '#000'); g.addColorStop(0.55, '#120202'); g.addColorStop(1, 'rgba(60,8,4,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, r*1.2, r*0.5, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = time*0.3*(1 + i*0.1) + i, rr = r*(0.35 + i*0.12); ctx.strokeStyle = `rgba(255,${60 + i*20},20,${0.35 - i*0.04})`; ctx.lineWidth = 3*z; ctx.beginPath(); ctx.ellipse(sx, sy, rr*1.2, rr*0.5, 0, a, a + 2.4); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = '#ffcf90'; ctx.font = `900 ${Math.max(14, 20*z)}px serif`; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillText('無間地獄', sx, sy - r*0.55 - 120*z);
    ctx.font = `800 ${Math.max(12, 15*z)}px ${FONT}`; ctx.fillStyle = '#ff8a60'; ctx.fillText(label, sx, sy + r*0.62); ctx.font = `600 ${Math.max(10, 12*z)}px ${FONT}`; ctx.fillStyle = open ? '#ffd0b0' : '#a88'; ctx.fillText(sub, sx, sy + r*0.62 + Math.max(14, 17*z)); ctx.shadowBlur = 0; };

  // ---------- shared figures ----------
  const kingBase = (ctx, S, time, robeA, robeB, skin, eyeC, regalia) => { const fl = Math.sin(time*1.2)*S*0.015; ctx.save(); ctx.translate(0, fl);
    const rg = ctx.createLinearGradient(0, -S*0.95, 0, 0); rg.addColorStop(0, robeA); rg.addColorStop(1, robeB); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-S*0.46, 0); ctx.lineTo(-S*0.26, -S*0.95); ctx.lineTo(S*0.26, -S*0.95); ctx.lineTo(S*0.46, 0); ctx.fill();
    ctx.fillStyle = '#d8a030'; ctx.fillRect(-S*0.3, -S*0.55, S*0.6, S*0.05); ctx.strokeStyle = '#d8a030'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(0, -S*0.95); ctx.lineTo(0, 0); ctx.stroke();
    for (const k of [-1, 1]) { ctx.fillStyle = robeA; ctx.beginPath(); ctx.ellipse(k*S*0.3, -S*0.85, S*0.15, S*0.08, k*0.3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, -S*1.05, S*0.15, S*0.17, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0606'; ctx.beginPath(); ctx.moveTo(-S*0.12, -S*0.98); ctx.quadraticCurveTo(0, -S*0.62, S*0.12, -S*0.98); ctx.quadraticCurveTo(0, -S*0.9, -S*0.12, -S*0.98); ctx.fill();
    for (const k of [-1, 1]) { ctx.fillStyle = eyeC; ctx.beginPath(); ctx.ellipse(k*S*0.06, -S*1.08, S*0.03, S*0.014, k*-0.3, 0, TAU); ctx.fill(); glow(ctx, k*S*0.06, -S*1.08, S*0.05, rgba(eyeC, 0.6)); }
    ctx.fillStyle = '#1a0a08'; ctx.fillRect(-S*0.2, -S*1.27, S*0.4, S*0.07); ctx.fillStyle = '#0c0606'; ctx.fillRect(-S*0.26, -S*1.32, S*0.52, S*0.05); ctx.fillStyle = '#ffcf60'; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(-S*0.24 + i*S*0.06, -S*1.26 + j*S*0.035, S*0.01, 0, TAU); ctx.fill(); }
    regalia(); ctx.restore(); };
  const general = (ctx, S, time, armor, trim, eyeC, weapon) => { const st = Math.sin(time*2)*S*0.015; // hulking armoured hell general
    ctx.fillStyle = '#2a1a14'; for (const k of [-1, 1]) ctx.fillRect(k*S*0.15 - S*0.09, -S*0.45, S*0.18, S*0.45);
    const g = ctx.createLinearGradient(-S*0.35, 0, S*0.35, 0); g.addColorStop(0, armor); g.addColorStop(0.5, trim); g.addColorStop(1, armor); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-S*0.38, -S*0.42 + st); ctx.lineTo(-S*0.3, -S*1.05 + st); ctx.lineTo(S*0.3, -S*1.05 + st); ctx.lineTo(S*0.38, -S*0.42 + st); ctx.fill();
    for (const k of [-1, 1]) { ctx.fillStyle = trim; ctx.beginPath(); ctx.ellipse(k*S*0.36, -S*1.0 + st, S*0.17, S*0.09, k*0.4, 0, TAU); ctx.fill(); ctx.fillStyle = armor; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(k*S*(0.3 + i*0.06), -S*1.05 + st); ctx.lineTo(k*S*(0.34 + i*0.06), -S*1.2 + st); ctx.lineTo(k*S*(0.38 + i*0.06), -S*1.05 + st); ctx.fill(); } }
    ctx.fillStyle = armor; ctx.beginPath(); ctx.arc(0, -S*1.2 + st, S*0.17, 0, TAU); ctx.fill(); ctx.fillStyle = '#0a0406'; ctx.fillRect(-S*0.13, -S*1.24 + st, S*0.26, S*0.06); // visor
    for (const k of [-1, 1]) { ctx.fillStyle = eyeC; ctx.beginPath(); ctx.arc(k*S*0.06, -S*1.21 + st, S*0.025, 0, TAU); ctx.fill(); glow(ctx, k*S*0.06, -S*1.21 + st, S*0.07, rgba(eyeC, 0.7)); }
    ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(-S*0.04, -S*1.37 + st); ctx.lineTo(0, -S*1.55 + st); ctx.lineTo(S*0.04, -S*1.37 + st); ctx.fill(); weapon(st); };

  // ---------- Kings VI–X ----------
  X.k_biancheng = (ctx, S, time) => kingBase(ctx, S, time, '#3a3a14', '#121204', '#a89a70', E.thunder.c, () => { // City of the Wrongfully Dead: a walled-city crown + lightning seal
    ctx.fillStyle = '#4a4030'; for (let i = 0; i < 5; i++) ctx.fillRect(-S*0.6 + i*S*0.3, -S*1.95, S*0.18, S*0.32 + (i % 2)*S*0.08); ctx.fillRect(-S*0.62, -S*1.7, S*1.24, S*0.12);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(E.thunder.c, 0.9); ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.arc(S*0.4, -S*0.6, S*0.12, 0, TAU); ctx.stroke(); ctx.restore(); ctx.fillStyle = E.thunder.c; ctx.font = `900 ${S*0.11}px serif`; ctx.textAlign = 'center'; ctx.fillText('雷', S*0.4, -S*0.56); });
  X.k_taishan = (ctx, S, time) => kingBase(ctx, S, time, '#6a1a08', '#200602', '#b06040', '#ffb040', () => { // Mount Tai: a mountain crown, an oil cauldron boiling at his feet
    ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.moveTo(-S*0.5, -S*1.55); ctx.lineTo(-S*0.2, -S*1.95); ctx.lineTo(0, -S*1.7); ctx.lineTo(S*0.25, -S*2.05); ctx.lineTo(S*0.5, -S*1.55); ctx.fill();
    ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.ellipse(-S*0.55, -S*0.15, S*0.22, S*0.16, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.ellipse(-S*0.55, -S*0.15, S*0.2, S*0.05, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 4; i++) { const p = (time*0.8 + i/4) % 1; glow(ctx, -S*0.6 + i*S*0.04, -S*0.2 - p*S*0.4, S*0.06*(1 - p), 'rgba(255,140,30,0.8)'); } });
  X.k_dushi = (ctx, S, time) => kingBase(ctx, S, time, '#7a5a10', '#2a1a04', '#d8b080', '#fff4c8', () => { // City King: a sun disk behind, scales of judgement
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -S*1.2, S*0.6, 'rgba(255,240,170,0.6)'); ctx.restore(); ctx.strokeStyle = '#ffd870'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(S*0.25, -S*0.9); ctx.lineTo(S*0.55, -S*0.9); ctx.moveTo(S*0.4, -S*0.9); ctx.lineTo(S*0.4, -S*0.3); ctx.stroke();
    const tilt = Math.sin(time)*0.05; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(S*0.4 + k*S*0.15, -S*0.9 + k*tilt*S); ctx.lineTo(S*0.4 + k*S*0.15, -S*0.75 + k*tilt*S); ctx.stroke(); ctx.fillStyle = '#ffd870'; ctx.beginPath(); ctx.ellipse(S*0.4 + k*S*0.15, -S*0.73 + k*tilt*S, S*0.07, S*0.02, 0, 0, TAU); ctx.fill(); } });
  X.k_pingdeng = (ctx, S, time) => kingBase(ctx, S, time, '#0a3050', '#020a18', '#90a8b8', E.water.c, () => { // Equality: a level iron net (Thiết Võng) hangs behind
    ctx.strokeStyle = 'rgba(140,160,180,0.55)'; ctx.lineWidth = S*0.008; for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i*S*0.12, -S*2.0); ctx.lineTo(i*S*0.12 + S*0.15, -S*0.3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-S*0.7, -S*2.0 + (i + 5)*S*0.17); ctx.lineTo(S*0.7, -S*2.0 + (i + 5)*S*0.17); ctx.stroke(); }
    ctx.fillStyle = rgba(E.water.c, 0.8); for (let i = 0; i < 5; i++) { const p = (time*0.6 + i/5) % 1; ctx.beginPath(); ctx.arc(-S*0.5 + i*S*0.25, -S*1.9 + p*S*1.6, S*0.015, 0, TAU); ctx.fill(); } });
  X.k_zhuanlun = (ctx, S, time) => kingBase(ctx, S, time, '#3a1050', '#100418', '#c0a0b0', '#ffd870', () => { // the Wheel of Rebirth turning behind him, five coloured lights
    ctx.save(); ctx.translate(0, -S*1.2); ctx.rotate(time*0.35); ctx.strokeStyle = '#d8a030'; ctx.lineWidth = S*0.03; ctx.beginPath(); ctx.arc(0, 0, S*0.75, 0, TAU); ctx.stroke();
    const cols = [E.fire.c, E.thunder.c, E.water.c, E.light.c, E.dark.c]; for (let i = 0; i < 5; i++) { const a = i*TAU/5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a)*S*0.75, Math.sin(a)*S*0.75); ctx.stroke(); glow(ctx, Math.cos(a + TAU/10)*S*0.55, Math.sin(a + TAU/10)*S*0.55, S*0.14, rgba(cols[i], 0.9)); } ctx.restore(); });

  // ---------- Hall Guardians (Hộ Điện) ----------
  X.g_wrongful = (ctx, S, time) => general(ctx, S, time, '#1a3a5a', '#5a8ab8', E.water.l, st => { ctx.fillStyle = 'rgba(30,60,90,0.8)'; ctx.fillRect(-S*0.62, -S*1.0 + st, S*0.22, S*0.7); ctx.fillStyle = '#e8e0c0'; ctx.font = `700 ${S*0.09}px serif`; ctx.textAlign = 'center'; ctx.fillText('冤', -S*0.51, -S*0.6 + st); }); // shield of grievances
  X.g_cauldron = (ctx, S, time) => general(ctx, S, time, '#2a1430', '#6a3a80', E.dark.l, st => { ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = S*0.05; ctx.beginPath(); ctx.moveTo(S*0.45, -S*0.2); ctx.lineTo(S*0.45, -S*1.4); ctx.stroke(); ctx.fillStyle = '#4a4a4a'; ctx.beginPath(); ctx.arc(S*0.45, -S*1.45, S*0.12, 0, TAU); ctx.fill(); glow(ctx, S*0.45, -S*1.45, S*0.2, 'rgba(150,70,255,0.5)'); }); // iron ladle-mace
  X.g_irontree = (ctx, S, time) => general(ctx, S, time, '#3a3a20', '#8a8a50', E.thunder.c, st => { ctx.strokeStyle = '#6a6a6a'; ctx.lineWidth = S*0.035; ctx.beginPath(); ctx.moveTo(S*0.45, -S*0.1); ctx.lineTo(S*0.45, -S*1.5); for (let i = 0; i < 4; i++) { ctx.moveTo(S*0.45, -S*(0.6 + i*0.22)); ctx.lineTo(S*(0.45 + (i % 2 ? 0.15 : -0.15)), -S*(0.75 + i*0.22)); } ctx.stroke(); bolt(ctx, S*0.45, -S*1.6 + st, S*1.6, E.thunder.c); }); // iron-tree blade
  X.g_ironnet = (ctx, S, time) => general(ctx, S, time, '#14243a', '#4a6a8a', E.dark.l, st => { ctx.strokeStyle = 'rgba(160,170,190,0.7)'; ctx.lineWidth = S*0.01; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(S*0.35, -S*(0.4 + i*0.15)); ctx.lineTo(S*0.75, -S*(0.3 + i*0.15)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(S*(0.4 + i*0.08), -S*1.05); ctx.lineTo(S*(0.4 + i*0.08), -S*0.3); ctx.stroke(); } }); // a net held out
  X.g_mengpo = (ctx, S, time) => { const b = Math.sin(time*1.5)*S*0.01; // Lady Meng of the Nại Hà: the old woman of forgetting, bowl of soup
    ctx.fillStyle = '#4a3a5a'; ctx.beginPath(); ctx.moveTo(-S*0.34, 0); ctx.lineTo(-S*0.2, -S*0.85); ctx.lineTo(S*0.2, -S*0.85); ctx.lineTo(S*0.34, 0); ctx.fill(); ctx.fillStyle = '#e8dcd0'; ctx.beginPath(); ctx.arc(0, -S*0.97 + b, S*0.13, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8d0c8'; ctx.beginPath(); ctx.arc(0, -S*1.04 + b, S*0.15, Math.PI, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -S*1.2 + b, S*0.07, 0, TAU); ctx.fill(); // white hair bun
    ctx.strokeStyle = '#5a4a40'; ctx.lineWidth = 1.5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k*S*0.05, -S*0.98 + b, S*0.02, 0, Math.PI); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, -S*0.92 + b, S*0.035, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(S*0.3, -S*0.55, S*0.14, S*0.06, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = 'rgba(150,200,230,0.7)'; ctx.beginPath(); ctx.ellipse(S*0.3, -S*0.55, S*0.12, S*0.025, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(210,230,255,0.5)'; ctx.beginPath(); ctx.moveTo(S*(0.25 + i*0.05), -S*0.58); ctx.quadraticCurveTo(S*(0.2 + i*0.05) + Math.sin(time*2 + i)*S*0.04, -S*0.75, S*(0.26 + i*0.05), -S*0.92); ctx.stroke(); } };
  function bolt(ctx, x, y, s, c){ ctx.fillStyle = c; ctx.beginPath(); [[0.02, -0.12], [-0.05, 0.01], [0, 0.01], [-0.03, 0.12], [0.06, -0.02], [0.01, -0.02], [0.04, -0.12]].forEach(([a, b], i) => i ? ctx.lineTo(x + a*s, y + b*s) : ctx.moveTo(x + a*s, y + b*s)); ctx.fill(); }

  // ---------- two fire mobs ----------
  X.m_oilfiend = (ctx, S, time) => { const b = Math.sin(time*3)*S*0.03; ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.ellipse(0, -S*0.3, S*0.4, S*0.3, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.ellipse(0, -S*0.3, S*0.38, S*0.08, 0, 0, TAU); ctx.fill(); // cauldron
    ctx.fillStyle = '#8a2a10'; ctx.beginPath(); ctx.ellipse(0, -S*0.55 + b, S*0.18, S*0.25, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -S*0.85 + b, S*0.15, 0, TAU); ctx.fill();
    for (const k of [-1, 1]) { ctx.fillStyle = '#ffd040'; ctx.beginPath(); ctx.arc(k*S*0.06, -S*0.87 + b, S*0.03, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a2a10'; ctx.lineWidth = S*0.06; ctx.beginPath(); ctx.moveTo(k*S*0.15, -S*0.6 + b); ctx.lineTo(k*S*0.4, -S*0.85 + b + Math.sin(time*4 + k)*S*0.05); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const p = (time*0.7 + i/5) % 1; glow(ctx, -S*0.3 + i*S*0.15, -S*0.35 - p*S*0.5, S*0.07*(1 - p), 'rgba(255,150,40,0.8)'); } };
  X.m_magmabrute = (ctx, S, time) => { const st = Math.sin(time*1.6)*S*0.02; ctx.fillStyle = '#1e0c08'; for (const k of [-1, 1]) ctx.fillRect(k*S*0.18 - S*0.1, -S*0.45, S*0.2, S*0.45);
    ctx.beginPath(); ctx.ellipse(0, -S*0.8 + st, S*0.42, S*0.42, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(S*0.1, -S*1.25 + st, S*0.16, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,${120 + Math.round(60*Math.sin(time*3))},20,0.95)`; ctx.lineWidth = S*0.025; ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = S*0.08; [[[-0.3, -1.0], [-0.1, -0.8], [-0.2, -0.55]], [[0.1, -1.1], [0.25, -0.85], [0.15, -0.5]], [[0.0, -1.3], [0.18, -1.2]]].forEach(seg => { ctx.beginPath(); seg.forEach(([a, c], i) => i ? ctx.lineTo(a*S, c*S + st) : ctx.moveTo(a*S, c*S + st)); ctx.stroke(); }); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffcf40'; ctx.beginPath(); ctx.arc(S*0.16, -S*1.27 + st, S*0.03, 0, TAU); ctx.fill(); glow(ctx, 0, -S*0.8, S*0.7, 'rgba(255,90,20,0.25)'); };

  // ---------- Fengdu the Great Emperor (final boss, Avīci) ----------
  X.k_fengdu = (ctx, S, time, v) => { const fl = Math.sin(time)*S*0.02; ctx.save(); ctx.translate(0, fl);
    // a colossal black throne-mandorla with a red rim, and a night sky of tiny dying stars inside it
    ctx.fillStyle = '#050102'; ctx.beginPath(); ctx.ellipse(0, -S*1.2, S*0.85, S*1.15, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#a01810'; ctx.lineWidth = S*0.03; ctx.stroke();
    for (let i = 0; i < 24; i++) { const a = hash(i, 1)*TAU, r = S*0.75*Math.sqrt(hash(i, 2)); ctx.fillStyle = `rgba(255,${120 + Math.round(hash(i, 3)*120)},120,${0.3 + 0.5*Math.abs(Math.sin(time + i))})`; ctx.fillRect(Math.cos(a)*r, -S*1.2 + Math.sin(a)*r*1.3, 2, 2); }
    // imperial robe — black with blood-red and gold
    const rg = ctx.createLinearGradient(0, -S*1.0, 0, 0); rg.addColorStop(0, '#1a0406'); rg.addColorStop(1, '#050102'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(-S*0.6, 0); ctx.lineTo(-S*0.3, -S*1.0); ctx.lineTo(S*0.3, -S*1.0); ctx.lineTo(S*0.6, 0); ctx.fill();
    ctx.strokeStyle = '#d8a030'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(-S*0.15, -S*1.0); ctx.lineTo(-S*0.3, 0); ctx.moveTo(S*0.15, -S*1.0); ctx.lineTo(S*0.3, 0); ctx.stroke(); ctx.fillStyle = '#7a0a08'; ctx.fillRect(-S*0.34, -S*0.6, S*0.68, S*0.07);
    for (const k of [-1, 1]) { ctx.fillStyle = '#2a0608'; ctx.beginPath(); ctx.moveTo(k*S*0.25, -S*1.0); ctx.lineTo(k*S*0.62, -S*0.95); ctx.lineTo(k*S*0.55, -S*0.78); ctx.lineTo(k*S*0.25, -S*0.82); ctx.fill(); ctx.strokeStyle = '#d8a030'; ctx.stroke(); }
    // face — grey-blue, calm, ancient; long white beard
    ctx.fillStyle = '#7a8090'; ctx.beginPath(); ctx.ellipse(0, -S*1.12, S*0.16, S*0.18, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8e4e0'; ctx.beginPath(); ctx.moveTo(-S*0.13, -S*1.05); ctx.quadraticCurveTo(0, -S*0.55, S*0.13, -S*1.05); ctx.quadraticCurveTo(0, -S*0.95, -S*0.13, -S*1.05); ctx.fill();
    const ec = (v && v.fx && v.fx.reborn) ? '#ffffff' : '#ff2a1a'; for (const k of [-1, 1]) { ctx.fillStyle = ec; ctx.beginPath(); ctx.ellipse(k*S*0.06, -S*1.15, S*0.032, S*0.012, 0, 0, TAU); ctx.fill(); glow(ctx, k*S*0.06, -S*1.15, S*0.08, 'rgba(255,40,20,0.8)'); }
    // emperor's crown (tongtian guan) — tall, flat-topped, with a black pearl
    ctx.fillStyle = '#0a0404'; ctx.fillRect(-S*0.16, -S*1.55, S*0.32, S*0.26); ctx.fillStyle = '#d8a030'; ctx.fillRect(-S*0.3, -S*1.58, S*0.6, S*0.05); ctx.fillStyle = '#ffcf60'; for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(-S*0.28 + i*S*0.056, -S*1.52 + j*S*0.04, S*0.01, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, -S*1.44, S*0.06, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ff3020'; ctx.lineWidth = S*0.01; ctx.stroke();
    // the Seal of the Underworld in hand
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(S*0.38, -S*0.72, S*0.18, S*0.16); ctx.fillStyle = '#ff5030'; ctx.font = `900 ${S*0.07}px serif`; ctx.textAlign = 'center'; ctx.fillText('酆都', S*0.47, -S*0.61); glow(ctx, S*0.47, -S*0.64, S*0.15, 'rgba(255,40,20,0.5)');
    ctx.restore(); };
})();
