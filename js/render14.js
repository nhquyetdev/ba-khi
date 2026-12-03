// GodK Bá Khí — v2.6 preview art for World 1 · Map 3 (Hell): feature icons + the first three Fire pets.
// Not used by the game yet (pets/elements arrive with Map 3). R.icon(ctx, id, x, y, s, time) · R.pet(ctx, id, x, y, s, time, lv)
'use strict';
(() => {
  const TAU = Math.PI*2;
  const glow = (ctx, x, y, r, c) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); };
  const ELEM = { // colours shared by icons, pets and the future "x (+y)" stat colouring
    water:   { c: '#3fb8ff', d: '#0a4a8a', l: '#bff0ff' }, fire:  { c: '#ff6a1a', d: '#8a1a00', l: '#ffe08a' },
    thunder: { c: '#ffe23a', d: '#7a5a00', l: '#fffbd0' }, light: { c: '#fff4c8', d: '#c9a24a', l: '#ffffff' },
    dark:    { c: '#9a4dff', d: '#1a0533', l: '#e0c8ff' } };
  R.ELEM = ELEM;
  const disc = (ctx, x, y, s, e) => { const g = ctx.createRadialGradient(x - s*0.15, y - s*0.2, s*0.05, x, y, s*0.5); g.addColorStop(0, e.d); g.addColorStop(1, '#07040c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s*0.48, 0, TAU); ctx.fill(); ctx.strokeStyle = e.c; ctx.lineWidth = s*0.035; ctx.stroke(); };
  const flame = (ctx, x, y, w, h, t, c1, c2) => { const g = ctx.createLinearGradient(x, y + h*0.4, x, y - h*0.6); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y + h*0.4);
    ctx.bezierCurveTo(x - w*0.6, y + h*0.3, x - w*0.55, y - h*0.1, x - w*0.1 + Math.sin(t*5)*w*0.05, y - h*0.6); ctx.bezierCurveTo(x + w*0.05, y - h*0.25, x + w*0.25, y - h*0.35, x + w*0.2, y - h*0.45); ctx.bezierCurveTo(x + w*0.6, y - h*0.1, x + w*0.6, y + h*0.3, x, y + h*0.4); ctx.fill(); };

  const ICONS = {
    el_water: (ctx, x, y, s, t) => { const e = ELEM.water; disc(ctx, x, y, s, e); glow(ctx, x, y, s*0.4, 'rgba(60,180,255,0.5)');
      ctx.fillStyle = e.c; ctx.beginPath(); ctx.moveTo(x, y - s*0.3); ctx.bezierCurveTo(x + s*0.22, y - s*0.02, x + s*0.2, y + s*0.24, x, y + s*0.24); ctx.bezierCurveTo(x - s*0.2, y + s*0.24, x - s*0.22, y - s*0.02, x, y - s*0.3); ctx.fill();
      ctx.strokeStyle = e.l; ctx.lineWidth = s*0.03; ctx.beginPath(); ctx.arc(x - s*0.05, y + s*0.08, s*0.09, Math.PI*0.9, Math.PI*1.5); ctx.stroke(); },
    el_fire: (ctx, x, y, s, t) => { const e = ELEM.fire; disc(ctx, x, y, s, e); glow(ctx, x, y, s*0.42, 'rgba(255,110,20,0.55)'); flame(ctx, x, y + s*0.02, s*0.5, s*0.62, t, e.c, e.l); flame(ctx, x, y + s*0.1, s*0.24, s*0.32, t + 1, '#fff2a0', '#ffffff'); },
    el_thunder: (ctx, x, y, s, t) => { const e = ELEM.thunder; disc(ctx, x, y, s, e); glow(ctx, x, y, s*0.4, 'rgba(255,230,60,0.5)');
      ctx.fillStyle = e.c; ctx.beginPath(); [[0.08,-0.32],[-0.14,0.04],[0.0,0.04],[-0.08,0.32],[0.16,-0.06],[0.02,-0.06],[0.12,-0.32]].forEach(([a, b], i) => i ? ctx.lineTo(x + a*s, y + b*s) : ctx.moveTo(x + a*s, y + b*s)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = e.l; ctx.lineWidth = s*0.02; ctx.stroke(); },
    el_light: (ctx, x, y, s, t) => { const e = ELEM.light; disc(ctx, x, y, s, e); glow(ctx, x, y, s*0.45, 'rgba(255,245,200,0.6)');
      ctx.fillStyle = e.l; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i*TAU/16 + t*0.3, r = i % 2 ? s*0.12 : s*0.32; ctx.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } ctx.closePath(); ctx.fill(); ctx.fillStyle = e.d; ctx.beginPath(); ctx.arc(x, y, s*0.07, 0, TAU); ctx.fill(); },
    el_dark: (ctx, x, y, s, t) => { const e = ELEM.dark; disc(ctx, x, y, s, e); glow(ctx, x, y, s*0.4, 'rgba(150,70,255,0.45)');
      ctx.fillStyle = e.c; ctx.beginPath(); ctx.arc(x, y, s*0.28, 0, TAU); ctx.fill(); ctx.fillStyle = '#07040c'; ctx.beginPath(); ctx.arc(x + s*0.11, y - s*0.07, s*0.25, 0, TAU); ctx.fill();
      ctx.fillStyle = e.l; for (let i = 0; i < 3; i++) { const a = t + i*2.1; ctx.beginPath(); ctx.arc(x + s*0.08 + Math.cos(a)*s*0.1, y - s*0.05 + Math.sin(a)*s*0.1, s*0.018, 0, TAU); ctx.fill(); } },
    dust: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#2a1650', c: '#c8a0ff' }); // Spirit Dust (Bụi Tinh Linh)
      ctx.fillStyle = '#e8d4ff'; ctx.beginPath(); ctx.ellipse(x, y + s*0.18, s*0.24, s*0.07, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 14; i++) { const a = i*2.4, r = s*(0.05 + (i % 5)*0.045), px = x + Math.cos(a)*r, py = y + s*0.12 - (i % 7)*s*0.05 - Math.sin(t*2 + i)*s*0.02; glow(ctx, px, py, s*0.05, `hsla(${260 + i*8},100%,75%,0.9)`); }
      ctx.fillStyle = '#fff'; [[-0.12,-0.18],[0.14,-0.24],[0.02,-0.3]].forEach(([a, b]) => { ctx.save(); ctx.translate(x + a*s, y + b*s); ctx.rotate(t); ctx.fillRect(-s*0.04, -s*0.006, s*0.08, s*0.012); ctx.fillRect(-s*0.006, -s*0.04, s*0.012, s*0.08); ctx.restore(); }); },
    soul: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#0d2a3a', c: '#8af6ff' }); glow(ctx, x, y - s*0.02, s*0.36, 'rgba(120,240,255,0.55)'); // Pet Soul (Linh Hồn Thú)
      ctx.fillStyle = 'rgba(200,250,255,0.95)'; ctx.beginPath(); ctx.arc(x, y - s*0.06, s*0.16, Math.PI, 0); ctx.lineTo(x + s*0.16, y + s*0.12);
      for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x + s*(0.12 - i*0.08), y + s*(0.24 + Math.sin(t*4 + i)*0.03), x + s*(0.08 - i*0.08), y + s*0.12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0d2a3a'; ctx.beginPath(); ctx.arc(x - s*0.06, y - s*0.06, s*0.03, 0, TAU); ctx.arc(x + s*0.06, y - s*0.06, s*0.03, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8af6ff'; ctx.lineWidth = s*0.015; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k*s*0.1, y - s*0.2); ctx.lineTo(x + k*s*0.17, y - s*0.3); ctx.lineTo(x + k*s*0.06, y - s*0.22); ctx.stroke(); } }, // little ears = a beast's soul
    encounter: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#3a0a0a', c: '#ff4a3a' }); // Encounter gauge
      const k = (Math.sin(t*0.8)*0.5 + 0.5); ctx.lineWidth = s*0.07; ctx.strokeStyle = '#2a0808'; ctx.beginPath(); ctx.arc(x, y, s*0.3, Math.PI*0.75, Math.PI*2.25); ctx.stroke();
      const g = ctx.createLinearGradient(x - s*0.3, 0, x + s*0.3, 0); g.addColorStop(0, '#ffd23a'); g.addColorStop(1, '#ff2a1a'); ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(x, y, s*0.3, Math.PI*0.75, Math.PI*(0.75 + 1.5*k)); ctx.stroke();
      ctx.fillStyle = '#ffd0c0'; ctx.beginPath(); ctx.arc(x, y + s*0.02, s*0.11, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a0a0a'; ctx.beginPath(); ctx.ellipse(x, y + s*0.02, s*0.03, s*0.09, 0, 0, TAU); ctx.fill(); // watching eye
      ctx.fillStyle = '#ff6a50'; ctx.font = `900 ${s*0.13}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('!', x, y + s*0.34); },
    hellrebirth: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#3a0612', c: '#ff3a5a' }); // Hell Rebirth (Luân Hồi Địa Ngục)
      ctx.save(); ctx.translate(x, y); ctx.rotate(-t*0.8); ctx.strokeStyle = '#ff6a7a'; ctx.lineWidth = s*0.05;
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(0, 0, s*0.27, i*Math.PI + 0.3, i*Math.PI + Math.PI - 0.3); ctx.stroke(); const a = i*Math.PI + Math.PI - 0.3; ctx.fillStyle = '#ff6a7a'; ctx.beginPath(); ctx.moveTo(Math.cos(a)*s*0.36, Math.sin(a)*s*0.36); ctx.lineTo(Math.cos(a)*s*0.18, Math.sin(a)*s*0.18); ctx.lineTo(Math.cos(a + 0.35)*s*0.27, Math.sin(a + 0.35)*s*0.27); ctx.fill(); }
      ctx.restore(); R.skull ? R.skull(ctx, x, y - s*0.02, s*0.11, 1, 350, true) : 0; },
    gacha: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#1a1030', c: '#ffcf60' }); // Soul Altar (summon pets)
      ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.moveTo(x - s*0.26, y + s*0.28); ctx.lineTo(x + s*0.26, y + s*0.28); ctx.lineTo(x + s*0.18, y + s*0.12); ctx.lineTo(x - s*0.18, y + s*0.12); ctx.fill();
      ctx.fillStyle = '#8a6030'; ctx.fillRect(x - s*0.2, y + s*0.08, s*0.4, s*0.05);
      const eg = ctx.createRadialGradient(x - s*0.04, y - s*0.1, s*0.02, x, y - s*0.05, s*0.18); eg.addColorStop(0, '#fffbe0'); eg.addColorStop(0.6, '#ffcf60'); eg.addColorStop(1, '#c87a10'); ctx.fillStyle = eg;
      ctx.beginPath(); ctx.ellipse(x, y - s*0.06 + Math.sin(t*2)*s*0.02, s*0.13, s*0.17, 0, 0, TAU); ctx.fill(); glow(ctx, x, y - s*0.06, s*0.3, 'rgba(255,210,100,0.45)');
      ctx.strokeStyle = '#8a4a00'; ctx.lineWidth = s*0.015; ctx.beginPath(); ctx.moveTo(x - s*0.06, y - s*0.16); ctx.lineTo(x - s*0.01, y - s*0.08); ctx.lineTo(x + s*0.05, y - s*0.13); ctx.stroke(); }, // a crack = about to hatch
    hellmap: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#2a0505', c: '#ff5a2a' }); // World 1 · Map 3 Hell
      ctx.fillStyle = '#140404'; ctx.beginPath(); ctx.moveTo(x - s*0.38, y + s*0.2); [[-0.28,-0.05],[-0.18,0.08],[-0.08,-0.22],[0.04,0.0],[0.14,-0.12],[0.24,0.06],[0.36,-0.02],[0.38,0.2]].forEach(([a, b]) => ctx.lineTo(x + a*s, y + b*s)); ctx.fill();
      for (let i = 0; i < 5; i++) flame(ctx, x - s*0.24 + i*s*0.12, y + s*0.2, s*0.12, s*(0.2 + 0.06*Math.sin(t*4 + i)), t + i, '#ff3a10', '#ffd060');
      ctx.fillStyle = '#ffd0a0'; ctx.font = `900 ${s*0.14}px serif`; ctx.textAlign = 'center'; ctx.fillText('地獄', x, y - s*0.2); },
    petslot: (ctx, x, y, s, t) => { disc(ctx, x, y, s, { d: '#1a2a10', c: '#a0ff70' }); // Pet / companion
      ctx.fillStyle = '#c8ffa8'; ctx.beginPath(); ctx.ellipse(x, y + s*0.08, s*0.13, s*0.11, 0, 0, TAU); ctx.fill();
      [[-0.15,-0.08],[-0.05,-0.18],[0.07,-0.18],[0.17,-0.08]].forEach(([a, b]) => { ctx.beginPath(); ctx.ellipse(x + a*s, y + b*s, s*0.055, s*0.07, a, 0, TAU); ctx.fill(); }); },
  };
  R.ICON_IDS = Object.keys(ICONS);
  R.icon = (ctx, id, x, y, s, time) => { if (ICONS[id]) ICONS[id](ctx, x, y, s, time || 0); };

  // ---------- the three Fire pets (gacha after clearing Hall 1) ----------
  const eye = (ctx, x, y, r, c) => { ctx.fillStyle = '#1a0800'; ctx.beginPath(); ctx.ellipse(x, y, r, r*1.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + r*0.25, y - r*0.35, r*0.38, 0, TAU); ctx.fill(); };
  const ART = {
    // Hỏa Hồ — Ember Fox: slim fox, three flame tails that grow with level
    p_emberfox: (ctx, s, t, lv) => {
      const tails = 1 + Math.min(2, Math.floor(lv/2)), b = Math.sin(t*3)*s*0.02;
      for (let i = 0; i < tails; i++) { ctx.save(); ctx.translate(-s*0.22, -s*0.22); ctx.rotate(-0.9 + (i - (tails - 1)/2)*0.45 + Math.sin(t*2 + i)*0.1); flame(ctx, 0, -s*0.12, s*0.2, s*0.42, t + i, '#ff5a10', '#ffe08a'); ctx.restore(); }
      ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.ellipse(-s*0.02, -s*0.2 + b, s*0.24, s*0.13, -0.1, 0, TAU); ctx.fill(); // body
      ctx.fillStyle = '#fff0d8'; ctx.beginPath(); ctx.ellipse(s*0.06, -s*0.15 + b, s*0.12, s*0.07, -0.2, 0, TAU); ctx.fill(); // chest
      ctx.strokeStyle = '#c84a10'; ctx.lineWidth = s*0.05; ctx.lineCap = 'round'; for (const [a, k] of [[-0.14, 0], [-0.04, 1], [0.1, 0], [0.18, 1]]) { ctx.beginPath(); ctx.moveTo(s*a, -s*0.12 + b); ctx.lineTo(s*a + Math.sin(t*6 + k*3)*s*0.02, -s*0.01); ctx.stroke(); }
      const hx = s*0.22, hy = -s*0.32 + b; ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.moveTo(hx - s*0.1, hy - s*0.02); ctx.quadraticCurveTo(hx, hy - s*0.13, hx + s*0.1, hy - s*0.02); ctx.lineTo(hx + s*0.2, hy + s*0.04); ctx.quadraticCurveTo(hx + s*0.02, hy + s*0.1, hx - s*0.1, hy - s*0.02); ctx.fill(); // head + snout
      for (const k of [-1, 1]) { ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.moveTo(hx + k*s*0.06 - s*0.02, hy - s*0.08); ctx.lineTo(hx + k*s*0.05 - s*0.04, hy - s*0.22); ctx.lineTo(hx + k*s*0.06 + s*0.04, hy - s*0.1); ctx.fill(); flame(ctx, hx + k*s*0.05 - s*0.035, hy - s*0.22, s*0.05, s*0.08, t + k, '#ff5a10', '#fff0a0'); } // ears tipped with fire
      eye(ctx, hx + s*0.04, hy - s*0.02, s*0.022, '#ffe08a'); ctx.fillStyle = '#3a1000'; ctx.beginPath(); ctx.arc(hx + s*0.19, hy + s*0.035, s*0.015, 0, TAU); ctx.fill(); },
    // Tiểu Phượng — Phoenix Chick: round, fluffy, ember crest; wings flap
    p_phoenix: (ctx, s, t, lv) => {
      const hop = Math.abs(Math.sin(t*3))*s*0.05, y0 = -s*0.2 - hop;
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-s*0.16, y0 + s*0.04); ctx.rotate(-1.9 - i*0.25 + Math.sin(t*2 + i)*0.08); flame(ctx, 0, -s*0.1, s*0.08, s*(0.24 + 0.04*Math.min(lv, 5)), t + i*0.7, '#ff4a1a', '#ffd040'); ctx.restore(); } // tail plumes
      const g = ctx.createRadialGradient(-s*0.03, y0 - s*0.05, s*0.02, 0, y0, s*0.2); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.6, '#ffaa30'); g.addColorStop(1, '#e8501a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, y0, s*0.18, 0, TAU); ctx.fill();
      const fl = Math.sin(t*10)*0.35; for (const k of [-1, 1]) { ctx.save(); ctx.translate(k*s*0.13, y0 + s*0.02); ctx.rotate(k*(0.5 + fl)); ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.ellipse(k*s*0.05, 0, s*0.08, s*0.045, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      for (let i = 0; i < 3; i++) flame(ctx, -s*0.04 + i*s*0.04, y0 - s*0.16, s*0.06, s*(0.12 + i % 2*0.04), t*1.3 + i, '#ff3a10', '#fff2a0'); // crest
      eye(ctx, -s*0.06, y0 - s*0.03, s*0.026, '#fff'); eye(ctx, s*0.06, y0 - s*0.03, s*0.026, '#fff');
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(-s*0.03, y0 + s*0.02); ctx.lineTo(s*0.03, y0 + s*0.02); ctx.lineTo(0, y0 + s*0.07); ctx.fill();
      ctx.strokeStyle = '#c84a10'; ctx.lineWidth = s*0.025; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k*s*0.06, y0 + s*0.17); ctx.lineTo(k*s*0.06, -hop*0.3); ctx.stroke(); } },
    // Dung Nham Long — Magma Whelp: stocky baby dragon, cracked obsidian hide with glowing lava seams
    p_magma: (ctx, s, t, lv) => {
      const br = Math.sin(t*2)*s*0.01;
      ctx.fillStyle = '#2a1410'; ctx.beginPath(); ctx.moveTo(-s*0.2, -s*0.16); ctx.quadraticCurveTo(-s*0.42, -s*0.12, -s*0.44, -s*0.28 + Math.sin(t*2)*s*0.03); ctx.quadraticCurveTo(-s*0.36, -s*0.1, -s*0.18, -s*0.08); ctx.fill(); // tail
      flame(ctx, -s*0.44, -s*0.3 + Math.sin(t*2)*s*0.03, s*0.08, s*0.14, t, '#ff4a10', '#ffd060');
      for (const k of [-1, 1]) { ctx.save(); ctx.translate(-s*0.02, -s*0.28 + br); ctx.rotate(k*0.3 - 0.4 + Math.sin(t*4)*0.1*k); ctx.fillStyle = '#3a1a14'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s*0.18, -s*0.2); ctx.lineTo(-s*0.04, -s*0.12); ctx.lineTo(-s*0.12, -s*0.04); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ff6a1a'; ctx.lineWidth = s*0.008; ctx.stroke(); ctx.restore(); } // wings
      const body = ctx.createRadialGradient(0, -s*0.2, s*0.02, 0, -s*0.18, s*0.24); body.addColorStop(0, '#5a2a1a'); body.addColorStop(1, '#1e0c08'); ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -s*0.18 + br, s*0.2, s*0.16, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(255,${120 + Math.round(60*Math.sin(t*3))},20,0.95)`; ctx.lineWidth = s*0.014; ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = s*0.05; // lava seams
      [[[-0.12,-0.24],[-0.04,-0.18],[-0.08,-0.08]],[[0.04,-0.3],[0.08,-0.2],[0.02,-0.12],[0.1,-0.06]],[[-0.16,-0.14],[-0.1,-0.12]]].forEach(seg => { ctx.beginPath(); seg.forEach(([a, b], i) => i ? ctx.lineTo(a*s, b*s + br) : ctx.moveTo(a*s, b*s + br)); ctx.stroke(); }); ctx.shadowBlur = 0;
      ctx.fillStyle = '#2a1410'; for (const k of [-1, 1]) ctx.fillRect(k*s*0.1 - s*0.04, -s*0.06, s*0.08, s*0.06); // legs
      const hx = s*0.17, hy = -s*0.32 + br; ctx.fillStyle = '#2e1610'; ctx.beginPath(); ctx.ellipse(hx, hy, s*0.13, s*0.1, 0.15, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffcf60'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx - s*0.04 + k*s*0.04, hy - s*0.08); ctx.lineTo(hx - s*0.08 + k*s*0.05, hy - s*0.18); ctx.lineTo(hx + k*s*0.04, hy - s*0.09); ctx.fill(); } // horns
      eye(ctx, hx + s*0.05, hy - s*0.02, s*0.022, '#ff8a2a'); glow(ctx, hx + s*0.05, hy - s*0.02, s*0.05, 'rgba(255,120,20,0.6)');
      if (Math.sin(t*1.5) > 0.6) flame(ctx, hx + s*0.2, hy + s*0.02, s*0.1, s*0.08, t*2, '#ff4a10', '#fff2a0'); }, // little puff of fire
  };
  R.PET_IDS = Object.keys(ART); R.PET_ART = ART;
  R.pet = (ctx, id, x, y, s, time, lv) => { if (!ART[id]) return; const ec = (typeof PETS !== 'undefined' && PETS[id] && ELEM[PETS[id].el]) ? ELEM[PETS[id].el].c : '#ff6a1a'; ctx.save(); ctx.translate(x, y);
    ctx.globalAlpha = 0.5; glow(ctx, 0, -s*0.2, s*0.5*(1 + 0.1*Math.min(lv || 1, 10)), ec); ctx.globalAlpha = 1; // pet aura grows with level
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, s*0.28, s*0.06, 0, 0, TAU); ctx.fill();
    ART[id](ctx, s, time || 0, lv || 1); ctx.restore(); };
})();
