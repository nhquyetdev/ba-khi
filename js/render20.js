// GodK Bá Khí v2.10.14/v2.11 — Tower 141–150 bosses (Thập Bát Tầng Địa Ngục): the wardens of four hells + the Impermanence pair
'use strict';
(() => {
  const TAU = Math.PI*2, X = R.extra;
  const glowEye = (ctx, x, y, r, c) => { ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = r*4; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); };
  // v2.10.15: furious face — heavy V brow, slanted slit eyes burning in deep sockets, snarl with fangs
  const angryFace = (ctx, S, time, eyeC, atk) => {
    const y = -S*1.0, pulse = 0.75 + 0.25*Math.sin(time*6);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k*S*0.048, y + S*0.004, S*0.04, S*0.026, k*0.35, 0, TAU); ctx.fill(); } // sockets
    for (const k of [-1, 1]) { ctx.save(); ctx.translate(k*S*0.048, y); ctx.rotate(k*0.42); ctx.shadowColor = eyeC; ctx.shadowBlur = S*0.06*pulse; ctx.fillStyle = eyeC;
      ctx.beginPath(); ctx.moveTo(-S*0.032, 0); ctx.quadraticCurveTo(0, -S*0.016, S*0.032, 0); ctx.quadraticCurveTo(0, S*0.012, -S*0.032, 0); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#fff8e0'; ctx.fillRect(-S*0.003, -S*0.009, S*0.006, S*0.018); ctx.restore(); } // slit pupils
    ctx.strokeStyle = '#0a0503'; ctx.lineWidth = S*0.022; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-S*0.1, y - S*0.045); ctx.lineTo(-S*0.012, y - S*0.012); ctx.moveTo(S*0.1, y - S*0.045); ctx.lineTo(S*0.012, y - S*0.012); ctx.stroke(); // brows
    ctx.lineWidth = S*0.006; ctx.beginPath(); ctx.moveTo(-S*0.014, y - S*0.03); ctx.lineTo(-S*0.006, y - S*0.055); ctx.moveTo(S*0.014, y - S*0.03); ctx.lineTo(S*0.006, y - S*0.055); ctx.stroke(); // furrow
    const my = -S*0.925, mh = S*0.018 + atk*S*0.025; ctx.fillStyle = '#1a0000'; ctx.beginPath(); ctx.moveTo(-S*0.06, my + S*0.014); ctx.quadraticCurveTo(0, my - mh*0.9, S*0.06, my + S*0.014); ctx.quadraticCurveTo(0, my + mh*0.7, -S*0.06, my + S*0.014); ctx.fill(); // snarl (corners down)
    ctx.fillStyle = '#f0e8d0'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k*S*0.034, my + S*0.004); ctx.lineTo(k*S*0.024, my + S*0.032 + atk*S*0.01); ctx.lineTo(k*S*0.014, my); ctx.fill(); } }; // fangs
  // hulking warden body shared by the four jailers: hunched torso, horned head, robe/apron, heavy arms
  const warden = (ctx, S, time, v, c) => {
    const br = Math.sin(time*1.3)*S*0.012, atk = v.atk > 0 ? 1 : 0;
    ctx.save(); ctx.translate(0, br);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, S*0.32, S*0.05, 0, 0, TAU); ctx.fill();
    // legs
    ctx.fillStyle = c.dark; ctx.fillRect(-S*0.16, -S*0.32, S*0.12, S*0.32); ctx.fillRect(S*0.04, -S*0.32, S*0.12, S*0.32);
    // robe / apron
    ctx.fillStyle = c.robe; ctx.beginPath(); ctx.moveTo(-S*0.26, -S*0.78); ctx.lineTo(S*0.26, -S*0.78); ctx.lineTo(S*0.3, -S*0.22); ctx.lineTo(-S*0.3, -S*0.22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.trim; ctx.fillRect(-S*0.3, -S*0.3, S*0.6, S*0.05); ctx.fillRect(-S*0.04, -S*0.78, S*0.08, S*0.5);
    // shoulders + head
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.ellipse(0, -S*0.8, S*0.3, S*0.1, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -S*0.98, S*0.12, S*0.14, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = c.horn; ctx.lineWidth = S*0.03; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-S*0.08, -S*1.08); ctx.quadraticCurveTo(-S*0.2, -S*1.2, -S*0.16, -S*1.3); ctx.moveTo(S*0.08, -S*1.08); ctx.quadraticCurveTo(S*0.2, -S*1.2, S*0.16, -S*1.3); ctx.stroke();
    angryFace(ctx, S, time, c.eye, atk);
    // arms (left arm reaches when attacking)
    ctx.strokeStyle = c.skin; ctx.lineWidth = S*0.08;
    ctx.beginPath(); ctx.moveTo(-S*0.26, -S*0.78); ctx.lineTo(-S*0.36 - atk*S*0.12, -S*0.5 - atk*S*0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(S*0.26, -S*0.78); ctx.lineTo(S*0.36, -S*0.48); ctx.stroke();
    ctx.restore(); return { lx: -S*0.36 - atk*S*0.12, ly: -S*0.5 - atk*S*0.1 + br, rx: S*0.36, ry: -S*0.48 + br };
  };
  // 141 · Tongue-Pulling Hell — chains, iron hook, a long tongue on the hook; thunder crackle
  X.j_tongue = (ctx, S, time, v) => {
    const h = warden(ctx, S, time, v, { dark: '#1c1a10', robe: '#3a3414', trim: '#c8b040', skin: '#6a6040', horn: '#2a2410', eye: '#ffe23a' });
    ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = S*0.012;
    for (let i = 0; i < 9; i++) { const t = i/8, x = h.lx + (-S*0.5 - h.lx)*t, y = h.ly + (-S*0.9 - h.ly)*t + Math.sin(t*Math.PI)*S*0.12; ctx.beginPath(); ctx.ellipse(x, y, S*0.016, S*0.01, t*2, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = '#c8c8c8'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.arc(-S*0.5, -S*0.86, S*0.05, Math.PI*0.2, Math.PI*1.4); ctx.stroke();
    ctx.fillStyle = '#c02030'; ctx.beginPath(); ctx.moveTo(-S*0.54, -S*0.84); ctx.quadraticCurveTo(-S*0.6, -S*0.6 + Math.sin(time*3)*S*0.03, -S*0.52, -S*0.5); ctx.quadraticCurveTo(-S*0.47, -S*0.62, -S*0.5, -S*0.84); ctx.fill();
    if (Math.sin(time*9) > 0.6) { ctx.strokeStyle = '#ffe23a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(h.rx, h.ry); for (let i = 1; i < 5; i++) ctx.lineTo(h.rx + (Math.random() - 0.3)*S*0.15, h.ry - i*S*0.08); ctx.stroke(); }
  };
  // 142 · Scissors Hell — giant shears that open/close; dripping water
  X.j_scissors = (ctx, S, time, v) => {
    const h = warden(ctx, S, time, v, { dark: '#0c1820', robe: '#163a50', trim: '#7ad0ff', skin: '#4a6a78', horn: '#0c2a3a', eye: '#3fb8ff' });
    const open = 0.25 + 0.2*Math.sin(time*(v.atk > 0 ? 10 : 2));
    ctx.save(); ctx.translate(h.lx, h.ly); ctx.rotate(-0.5);
    for (const k of [-1, 1]) { ctx.save(); ctx.rotate(k*open); ctx.fillStyle = '#d8e4ea'; ctx.strokeStyle = '#5a6a72'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-S*0.5, k*S*0.03); ctx.lineTo(-S*0.52, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#2a3a42'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.ellipse(S*0.07, k*S*0.04, S*0.05, S*0.03, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#334'; ctx.beginPath(); ctx.arc(0, 0, S*0.018, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(63,184,255,0.8)'; for (let i = 0; i < 3; i++) { const y = ((time*0.8 + i*0.33) % 1)*S*0.5; ctx.beginPath(); ctx.ellipse(h.lx - S*0.3 + i*S*0.05, h.ly + y, S*0.01, S*0.018, 0, 0, TAU); ctx.fill(); }
  };
  // 143 · Iron-Tree Hell — a body of iron bark, branches of blades sprouting from the back
  X.j_irontree = (ctx, S, time, v) => {
    ctx.save(); ctx.strokeStyle = '#3a3048'; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = -Math.PI/2 + (i - 3)*0.38 + Math.sin(time*0.8 + i)*0.03, L = S*(0.45 + (i % 3)*0.1);
      ctx.lineWidth = S*0.03; ctx.beginPath(); ctx.moveTo(0, -S*0.85); const ex = Math.cos(a)*L, ey = -S*0.85 + Math.sin(a)*L; ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = '#b8b0c8'; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a + 0.5)*S*0.09, ey + Math.sin(a + 0.5)*S*0.09); ctx.lineTo(ex + Math.cos(a)*S*0.14, ey + Math.sin(a)*S*0.14); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    warden(ctx, S, time, v, { dark: '#120c18', robe: '#2a2030', trim: '#8a70b0', skin: '#3a3444', horn: '#120c18', eye: '#b07aff' });
    ctx.strokeStyle = 'rgba(176,122,255,0.4)'; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-S*0.2 + i*S*0.1, -S*0.75); ctx.lineTo(-S*0.22 + i*S*0.1, -S*0.3); ctx.stroke(); }
  };
  // 144 · Steamer Hell — a body built from stacked bamboo steamers, hot steam rising
  X.j_steamer = (ctx, S, time, v) => {
    const h = warden(ctx, S, time, v, { dark: '#200a04', robe: '#5a2a10', trim: '#ff8a30', skin: '#8a4a28', horn: '#2a0e04', eye: '#ff6a1a' });
    for (let i = 0; i < 3; i++) { const y = -S*0.36 - i*S*0.14; ctx.fillStyle = i % 2 ? '#a07840' : '#b88a4a'; ctx.beginPath(); ctx.ellipse(S*0.5, y, S*0.14, S*0.05, 0, 0, TAU); ctx.fill(); ctx.fillRect(S*0.36, y - S*0.06, S*0.28, S*0.06); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 1; ctx.strokeRect(S*0.36, y - S*0.06, S*0.28, S*0.06); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const t = (time*0.5 + i/6) % 1, x = S*0.5 + Math.sin(time*2 + i)*S*0.06, y = -S*0.75 - t*S*0.6; ctx.fillStyle = `rgba(255,220,200,${0.25*(1 - t)})`; ctx.beginPath(); ctx.arc(x, y, S*(0.04 + t*0.08), 0, TAU); ctx.fill(); }
    ctx.restore();
  };
  // 145 · Black and White Impermanence — DEFORMED: stretched bodies, broken necks, arms to the floor, the white one's tongue to its knees, the black one's split face of eyes
  X.j_wuchang = (ctx, S, time, v) => {
    const glitch = Math.sin(time*13) > 0.93 ? (Math.random() - 0.5)*S*0.05 : 0, atk = v.atk > 0 ? 1 : 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -S*0.7, S*0.05, 0, -S*0.7, S*0.9); g.addColorStop(0, 'rgba(180,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -S*0.7, S*0.9, 0, TAU); ctx.fill(); ctx.restore();
    for (const [k, robe, face, edge] of [[-1, '#ecebe4', '#f4f1ea', '#9a978c'], [1, '#0e0e10', '#1c1c20', '#3a3a44']]) {
      const sway = Math.sin(time*0.9 + k*1.7), x = k*S*0.24 + glitch*k, tilt = k*(0.45 + 0.12*sway); ctx.save(); ctx.translate(x, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(0, 0, S*0.16, S*0.035, 0, 0, TAU); ctx.fill();
      // long ragged robe
      ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-S*0.05, -S*1.02); ctx.lineTo(S*0.05, -S*1.02); ctx.lineTo(S*0.13, -S*0.04);
      for (let i = 1; i <= 7; i++) ctx.lineTo(S*0.13 - i*S*0.26/7, -S*0.04 + (i % 2 ? S*0.05 : -S*0.01) + Math.sin(time*2 + i)*S*0.008); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke();
      // arms hanging to the floor, long claws
      ctx.strokeStyle = robe; ctx.lineWidth = S*0.03; ctx.lineCap = 'round';
      for (const a of [-1, 1]) { const reach = a === -k && atk ? -S*0.18 : 0; ctx.beginPath(); ctx.moveTo(a*S*0.05, -S*0.98); ctx.quadraticCurveTo(a*S*0.2, -S*0.6, a*S*0.16 + reach*k, -S*0.08 + Math.sin(time*1.3 + a)*S*0.02); ctx.stroke();
        ctx.strokeStyle = k < 0 ? '#d8d4c8' : '#2a2a30'; ctx.lineWidth = S*0.008; for (let f = -1; f <= 1; f++) { const fx = a*S*0.16 + reach*k, fy = -S*0.08; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + f*S*0.025, fy + S*0.07); ctx.stroke(); } ctx.strokeStyle = robe; ctx.lineWidth = S*0.03; }
      // broken neck → head hanging sideways
      ctx.save(); ctx.translate(0, -S*1.02); ctx.rotate(tilt); ctx.strokeStyle = face; ctx.lineWidth = S*0.03; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -S*0.16); ctx.stroke(); ctx.translate(0, -S*0.24);
      ctx.fillStyle = face; ctx.beginPath(); ctx.ellipse(0, 0, S*0.07, S*0.095, 0, 0, TAU); ctx.fill();
      // torn tall hat
      ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-S*0.075, -S*0.06); ctx.lineTo(S*0.075, -S*0.06); ctx.lineTo(S*0.045, -S*0.42); ctx.lineTo(S*0.01, -S*0.36); ctx.lineTo(-S*0.03, -S*0.44); ctx.closePath(); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = k < 0 ? '#7a0000' : '#a00000'; ctx.font = `700 ${S*0.03}px ${FONT}`; ctx.textAlign = 'center'; const words = k < 0 ? '一見生財' : '天下太平'; for (let i = 0; i < 4; i++) ctx.fillText(words[i], 0, -S*(0.12 + i*0.065));
      // cracks
      ctx.strokeStyle = k < 0 ? 'rgba(60,0,0,0.7)' : 'rgba(255,40,40,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(S*0.02, -S*0.09); ctx.lineTo(S*0.035, -S*0.03); ctx.lineTo(S*0.015, S*0.01); ctx.lineTo(S*0.04, S*0.06); ctx.stroke();
      if (k < 0) { // white: hollow black eyes, black tears, the endless tongue
        ctx.fillStyle = '#000'; for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(e*S*0.025, -S*0.015, S*0.017, S*0.024, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e*S*0.025 + Math.sin(time*3)*S*0.004, -S*0.012, S*0.004, 0, TAU); ctx.fill(); ctx.fillStyle = '#000';
          ctx.fillRect(e*S*0.025 - S*0.003, -S*0.0, S*0.006, S*0.06 + Math.sin(time + e)*S*0.01); }
        ctx.fillStyle = '#1a0000'; ctx.beginPath(); ctx.ellipse(0, S*0.05, S*0.03, S*0.022 + atk*S*0.015, 0, 0, TAU); ctx.fill();
        ctx.restore(); ctx.save(); ctx.translate(0, -S*1.02); ctx.rotate(tilt); ctx.translate(0, -S*0.24 + S*0.06);
        ctx.fillStyle = '#b0101c'; const tl = S*(0.55 + 0.05*Math.sin(time*2)) + atk*S*0.15, sw = Math.sin(time*1.8)*S*0.05;
        ctx.beginPath(); ctx.moveTo(-S*0.015, 0); ctx.bezierCurveTo(-S*0.02 + sw, tl*0.4, S*0.03 - sw, tl*0.7, sw*0.6, tl); ctx.lineTo(S*0.012 + sw*0.6, tl - S*0.01); ctx.bezierCurveTo(S*0.04 - sw, tl*0.7, S*0.01 + sw, tl*0.4, S*0.015, 0); ctx.closePath(); ctx.fill();
      } else { // black: face split open — a column of red eyes and a jagged grin ear to ear
        ctx.strokeStyle = '#000'; ctx.lineWidth = S*0.01; ctx.beginPath(); ctx.moveTo(0, -S*0.09); ctx.lineTo(0, S*0.09); ctx.stroke();
        for (const [ex, ey, r] of [[-S*0.03, -S*0.03, 0.013], [S*0.03, -S*0.03, 0.013], [0, -S*0.06, 0.009], [-S*0.012, 0.0, 0.007], [S*0.014, S*0.005, 0.007]]) glowEye(ctx, ex, ey, S*r*(0.8 + 0.3*Math.sin(time*5 + ex)), '#ff2020');
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(-S*0.065, S*0.03); ctx.quadraticCurveTo(0, S*0.1 + atk*S*0.03, S*0.065, S*0.03); ctx.quadraticCurveTo(0, S*0.06, -S*0.065, S*0.03); ctx.fill();
        ctx.fillStyle = '#d8d0c0'; for (let t = -5; t <= 5; t++) { const tx = t*S*0.011, ty = S*0.045 + Math.abs(t)*-S*0.001; ctx.beginPath(); ctx.moveTo(tx - S*0.004, ty); ctx.lineTo(tx, ty + S*0.016); ctx.lineTo(tx + S*0.004, ty); ctx.fill(); }
      }
      ctx.restore();
      // chains around the body
      ctx.strokeStyle = 'rgba(140,140,150,0.8)'; ctx.lineWidth = 1.4; for (let c = 0; c < 8; c++) { ctx.beginPath(); ctx.ellipse(-S*0.06 + c*S*0.018, -S*0.55 + Math.sin(c + time)*S*0.01 + c*S*0.012, S*0.01, S*0.006, c, 0, TAU); ctx.stroke(); }
      ctx.restore(); }
  };
  // ==================== v2.11 Tower 146–150 ====================
  // 146 · Ice Mountain Hell — frost-cracked warden, an icicle crown, a glacier slab on its back that sheds snow
  X.j_icehill = (ctx, S, time, v) => {
    ctx.save(); ctx.fillStyle = '#cfe8f4'; ctx.strokeStyle = '#7ab0c8'; ctx.lineWidth = 1.5; // glacier on the back
    ctx.beginPath(); ctx.moveTo(-S*0.42, -S*0.3); ctx.lineTo(-S*0.36, -S*1.15); ctx.lineTo(-S*0.12, -S*1.42); ctx.lineTo(S*0.14, -S*1.3); ctx.lineTo(S*0.38, -S*1.1); ctx.lineTo(S*0.44, -S*0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,150,180,0.7)'; ctx.beginPath(); for (let i = 0; i < 5; i++) { ctx.moveTo(-S*0.3 + i*S*0.15, -S*0.4); ctx.lineTo(-S*0.25 + i*S*0.12, -S*1.0 - (i % 2)*S*0.15); } ctx.stroke(); ctx.restore();
    const h = warden(ctx, S, time, v, { dark: '#0a1a24', robe: '#1e4a60', trim: '#bff0ff', skin: '#6a8a9a', horn: '#d8f4ff', eye: '#9ff0ff' });
    ctx.fillStyle = '#e8f8ff'; for (let i = -3; i <= 3; i++) { const x = i*S*0.035; ctx.beginPath(); ctx.moveTo(x - S*0.015, -S*1.1); ctx.lineTo(x, -S*1.1 - S*(0.07 + (i % 2 ? 0 : 0.05))); ctx.lineTo(x + S*0.015, -S*1.1); ctx.fill(); } // icicle crown
    ctx.fillStyle = '#e8f8ff'; ctx.beginPath(); ctx.moveTo(h.lx - S*0.05, h.ly); ctx.lineTo(h.lx - S*0.02, h.ly + S*0.22); ctx.lineTo(h.lx + S*0.03, h.ly); ctx.fill(); // ice claw
    ctx.fillStyle = 'rgba(240,250,255,0.85)'; for (let i = 0; i < 14; i++) { const t = (time*0.25 + i/14) % 1, x = Math.sin(i*7.3 + time*0.5)*S*0.6; ctx.beginPath(); ctx.arc(x, -S*1.5 + t*S*1.5, S*0.008 + (i % 3)*S*0.004, 0, TAU); ctx.fill(); } // snowfall
    if (v.atk > 0) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-S*0.4, -S*0.2, S*0.4, S*0.2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  };
  // 147 · Blade Mountain Hell — a body pierced by a forest of upturned blades; a ring of blades ready to become a shield
  X.j_bladehill = (ctx, S, time, v) => {
    ctx.save(); ctx.fillStyle = '#5a5040'; ctx.beginPath(); ctx.moveTo(-S*0.6, 0); ctx.lineTo(-S*0.2, -S*0.5); ctx.lineTo(0, -S*0.35); ctx.lineTo(S*0.25, -S*0.55); ctx.lineTo(S*0.6, 0); ctx.closePath(); ctx.fill(); // the mountain
    for (let i = 0; i < 11; i++) { const x = -S*0.55 + i*S*0.11, y = -S*(0.05 + 0.4*Math.sin(Math.PI*i/10)), L = S*(0.16 + (i % 3)*0.04);
      ctx.fillStyle = '#d8dce0'; ctx.strokeStyle = '#6a6a70'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - S*0.012, y); ctx.lineTo(x, y - L); ctx.lineTo(x + S*0.012, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(160,0,0,0.75)'; ctx.fillRect(x - S*0.004, y - L*0.5, S*0.008, L*0.25); } ctx.restore(); // bloodied blades
    const h = warden(ctx, S, time, v, { dark: '#201a0c', robe: '#4a3c18', trim: '#ffe6a0', skin: '#7a6a4a', horn: '#d8d0b0', eye: '#fff0a0' });
    ctx.fillStyle = '#e4e8ec'; for (let i = 0; i < 5; i++) { const a = -0.9 + i*0.45, x = Math.cos(a)*S*0.18, y = -S*0.6 + Math.sin(a)*S*0.18; ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI/2); ctx.beginPath(); ctx.moveTo(-S*0.01, 0); ctx.lineTo(0, -S*0.14); ctx.lineTo(S*0.01, 0); ctx.fill(); ctx.restore(); } // blades through the chest
    ctx.save(); ctx.globalAlpha = 0.5 + 0.3*Math.sin(time*3); ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 1.2; // halo of hovering blades
    for (let i = 0; i < 12; i++) { const a = time*0.6 + i*TAU/12, x = Math.cos(a)*S*0.5, y = -S*0.7 + Math.sin(a)*S*0.18; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a + 1.57)*S*0.08, y + Math.sin(a + 1.57)*S*0.08); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(h.lx, h.ly); ctx.lineTo(h.lx - S*0.32, h.ly - S*0.32); ctx.stroke(); // great blade
    ctx.fillStyle = '#eef0f2'; ctx.beginPath(); ctx.moveTo(h.lx - S*0.05, h.ly - S*0.03); ctx.lineTo(h.lx - S*0.42, h.ly - S*0.44); ctx.lineTo(h.lx - S*0.02, h.ly - S*0.08); ctx.fill();
  };
  // 148 · Blood Pool Hell — half sunk in a pool of blood that keeps flowing up its body; drowned hands reach out of the pool
  X.j_bloodpool = (ctx, S, time, v) => {
    const h = warden(ctx, S, time, v, { dark: '#1a0206', robe: '#4a0810', trim: '#ff3048', skin: '#6a1a22', horn: '#2a0408', eye: '#ff2030' });
    ctx.save(); const g = ctx.createRadialGradient(0, -S*0.02, 0, 0, -S*0.02, S*0.7); g.addColorStop(0, '#9a0010'); g.addColorStop(1, '#300004'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -S*0.04, S*0.7, S*0.16 + Math.sin(time*2)*S*0.01, 0, 0, TAU); ctx.fill(); // the pool
    ctx.fillStyle = 'rgba(160,0,16,0.85)'; for (let i = 0; i < 6; i++) { const t = (time*0.35 + i/6) % 1, x = -S*0.22 + i*S*0.09; ctx.beginPath(); ctx.ellipse(x, -S*0.1 - t*S*0.6, S*0.012, S*0.03, 0, 0, TAU); ctx.fill(); } // blood rising
    ctx.strokeStyle = '#5a1018'; ctx.lineWidth = S*0.025; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const x = -S*0.55 + i*S*0.33 + (i > 1 ? S*0.1 : 0), up = (Math.sin(time*1.7 + i*2) + 1)*0.5; ctx.beginPath(); ctx.moveTo(x, -S*0.04); ctx.lineTo(x + Math.sin(i)*S*0.04, -S*0.1 - up*S*0.18); ctx.stroke(); // drowned arms
      for (let k = -1; k <= 1; k++) { ctx.lineWidth = S*0.008; ctx.beginPath(); ctx.moveTo(x + Math.sin(i)*S*0.04, -S*0.1 - up*S*0.18); ctx.lineTo(x + Math.sin(i)*S*0.04 + k*S*0.02, -S*0.14 - up*S*0.18); ctx.stroke(); } ctx.lineWidth = S*0.025; }
    ctx.fillStyle = '#c00018'; ctx.beginPath(); ctx.moveTo(-S*0.05, -S*0.93); ctx.quadraticCurveTo(-S*0.06, -S*0.8, -S*0.04, -S*0.72); ctx.lineTo(-S*0.03, -S*0.93); ctx.fill(); // blood from the mouth
    ctx.restore();
  };
  // 149 · Oil Cauldron Hell — a cauldron-bellied warden; the boiling oil glows in the colour of its current element
  X.j_cauldron = (ctx, S, time, v) => {
    const el = (v.fx && v.fx.el) || 'fire', col = (typeof EL_COL !== 'undefined' && EL_COL[el]) || '#ff7020';
    const h = warden(ctx, S, time, v, { dark: '#140a04', robe: '#2a1a0a', trim: '#b08040', skin: '#5a3a20', horn: '#1a0e04', eye: col });
    ctx.save(); ctx.fillStyle = '#1a1410'; ctx.strokeStyle = '#6a5040'; ctx.lineWidth = 2; // the cauldron
    ctx.beginPath(); ctx.moveTo(-S*0.36, -S*0.62); ctx.quadraticCurveTo(-S*0.42, -S*0.12, 0, -S*0.08); ctx.quadraticCurveTo(S*0.42, -S*0.12, S*0.36, -S*0.62); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, -S*0.62, S*0.36, S*0.07, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const t = (time*0.9 + i/7) % 1, x = -S*0.28 + i*S*0.09; ctx.fillStyle = col; ctx.globalAlpha = 0.6*(1 - t); ctx.beginPath(); ctx.arc(x, -S*0.64 - t*S*0.25, S*(0.012 + t*0.03), 0, TAU); ctx.fill(); } // boiling bubbles
    ctx.restore(); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = S*0.02; ctx.beginPath(); ctx.moveTo(h.lx, h.ly); ctx.lineTo(h.lx - S*0.1, h.ly + S*0.3); ctx.stroke(); // ladle
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(h.lx - S*0.1, h.ly + S*0.32, S*0.04, 0, TAU); ctx.fill();
  };
  // 150 · Karma Mirror — the great mirror of sins behind your corrupted reflection (the reflection itself is drawn with R.character)
  R.karmaMirror = (ctx, x, y, S, time, el) => {
    const col = (el && typeof EL_COL !== 'undefined' && EL_COL[el]) || '#ff2030', r = S*0.5, cy = y - S*0.62;
    ctx.save(); ctx.translate(x, cy);
    ctx.fillStyle = '#100608'; ctx.beginPath(); ctx.arc(0, 0, r*1.12, 0, TAU); ctx.fill(); // frame
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = S*0.035; ctx.beginPath(); ctx.arc(0, 0, r*1.08, 0, TAU); ctx.stroke();
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(60,0,10,0.9)'); g.addColorStop(1, 'rgba(10,0,4,0.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.25; ctx.strokeStyle = col; ctx.lineWidth = 2; // swirl of past sins
    for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let a = 0; a < TAU*1.5; a += 0.2) { const rr = r*(0.1 + a/(TAU*1.5)*0.9); ctx.lineTo(Math.cos(a + time*0.4 + i*1.25)*rr, Math.sin(a + time*0.4 + i*1.25)*rr); } ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); // cracks
    for (const [a, L] of [[0.4, 0.9], [2.2, 0.7], [3.9, 0.85], [5.2, 0.6]]) { ctx.moveTo(0, 0); let px = 0, py = 0; for (let k = 1; k <= 4; k++) { px = Math.cos(a + Math.sin(k*3 + a)*0.25)*r*L*k/4; py = Math.sin(a + Math.sin(k*3 + a)*0.25)*r*L*k/4; ctx.lineTo(px, py); } } ctx.stroke();
    ctx.font = `900 ${S*0.13}px serif`; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.globalAlpha = 0.7; ctx.fillText('孽', 0, -r*0.82 + S*0.05); ctx.fillText('鏡', 0, r*0.95);
    ctx.restore();
  };
  // 150 · Cửu U Ma Hoàng — the Demon Emperor of the Nine Netherworlds: bone wings, horned golden crown, three burning eyes,
  // a rune greatsword and the Karma Mirror as his halo. When the mirror shatters (fx.broken) its shards orbit him.
  X.j_emperor = (ctx, S, time, v) => {
    S *= 0.8; /* drawn tall: crown and wings stay on screen */
    const br = v.fx && v.fx.broken, eye = br ? '#ff3050' : '#c060ff', b = Math.sin(time*1.6)*S*0.01, atk = v.atk > 0 ? 1 : 0;
    ctx.save();
    // ground: a seal of the eighteen hells
    ctx.save(); ctx.translate(0, -S*0.01); ctx.scale(1, 0.22); ctx.rotate(time*0.15); ctx.strokeStyle = br ? 'rgba(255,40,70,0.55)' : 'rgba(170,80,255,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, S*0.78, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, S*0.62, 0, TAU); ctx.stroke();
    for (let k = 0; k < 18; k++) { const a = k*TAU/18; ctx.beginPath(); ctx.moveTo(Math.cos(a)*S*0.62, Math.sin(a)*S*0.62); ctx.lineTo(Math.cos(a + 0.6)*S*0.78, Math.sin(a + 0.6)*S*0.78); ctx.stroke(); } ctx.restore();
    // the Karma Mirror halo / its shards
    if (!br) R.karmaMirror(ctx, 0, -S*0.42, S*0.95, time, 'dark');
    else { for (let k = 0; k < 9; k++) { const a = time*0.9 + k*TAU/9, rr = S*(0.55 + 0.06*Math.sin(time*2 + k)), x = Math.cos(a)*rr, y = -S*1.0 + Math.sin(a)*rr*0.45;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a*1.7); ctx.fillStyle = 'rgba(40,0,12,0.9)'; ctx.strokeStyle = '#ff6080'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -S*0.07); ctx.lineTo(S*0.04, S*0.03); ctx.lineTo(-S*0.03, S*0.05); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    // bone wings (three pairs)
    for (const sd of [-1, 1]) for (let w = 0; w < 3; w++) {
      const fl = Math.sin(time*1.3 + w*0.7)*0.08, ang = -0.35 - w*0.32 + fl, L = S*(0.95 - w*0.12), rx = sd*S*0.12, ry = -S*1.05;
      const ex = rx + sd*Math.cos(ang)*L, ey = ry + Math.sin(ang)*L;
      const g = ctx.createLinearGradient(rx, ry, ex, ey); g.addColorStop(0, br ? 'rgba(120,0,24,0.85)' : 'rgba(60,10,90,0.85)'); g.addColorStop(1, 'rgba(10,0,10,0.1)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(ex, ey); ctx.quadraticCurveTo(ex - sd*S*0.1, ey + S*0.35, rx + sd*S*0.1, ry + S*0.35 - w*S*0.05); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d8ccb8'; ctx.lineWidth = S*0.012; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = '#e8dcc8'; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + sd*S*0.05, ey - S*0.06); ctx.lineTo(ex + sd*S*0.015, ey + S*0.02); ctx.fill(); }
    // tattered cape
    ctx.fillStyle = br ? '#3a0410' : '#1c0830'; ctx.beginPath(); ctx.moveTo(-S*0.2, -S*1.05);
    for (let k = 0; k <= 8; k++) { const x = -S*0.36 + k*S*0.09, y = -S*0.02 - (k % 2)*S*0.08 + Math.sin(time*2.2 + k)*S*0.02; ctx.lineTo(x, y); }
    ctx.lineTo(S*0.2, -S*1.05); ctx.closePath(); ctx.fill();
    ctx.translate(0, b);
    // legs + greaves
    ctx.fillStyle = '#120a18'; ctx.fillRect(-S*0.13, -S*0.45, S*0.1, S*0.45); ctx.fillRect(S*0.03, -S*0.45, S*0.1, S*0.45);
    ctx.fillStyle = '#b08a30'; ctx.fillRect(-S*0.14, -S*0.12, S*0.12, S*0.03); ctx.fillRect(S*0.02, -S*0.12, S*0.12, S*0.03);
    // armored torso
    const tg = ctx.createLinearGradient(0, -S*1.1, 0, -S*0.4); tg.addColorStop(0, '#2c1840'); tg.addColorStop(1, '#0c0612'); ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(-S*0.22, -S*1.08); ctx.lineTo(S*0.22, -S*1.08); ctx.lineTo(S*0.16, -S*0.42); ctx.lineTo(-S*0.16, -S*0.42); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d4a840'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -S*1.04); ctx.lineTo(0, -S*0.46); ctx.moveTo(-S*0.17, -S*0.62); ctx.lineTo(S*0.17, -S*0.62); ctx.stroke();
    ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 14; ctx.fillStyle = eye; ctx.beginPath(); ctx.moveTo(0, -S*0.92); ctx.lineTo(S*0.05, -S*0.84); ctx.lineTo(0, -S*0.76); ctx.lineTo(-S*0.05, -S*0.84); ctx.closePath(); ctx.fill(); ctx.restore(); // heart gem
    // spiked pauldrons with skulls
    for (const sd of [-1, 1]) { ctx.fillStyle = '#20122c'; ctx.beginPath(); ctx.ellipse(sd*S*0.25, -S*1.04, S*0.11, S*0.07, sd*0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#d4a840'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#d4a840'; for (let k = 0; k < 3; k++) { const x = sd*S*(0.19 + k*0.05); ctx.beginPath(); ctx.moveTo(x - S*0.015, -S*1.09); ctx.lineTo(x + sd*S*0.02, -S*1.2 + k*S*0.02); ctx.lineTo(x + S*0.015, -S*1.09); ctx.fill(); }
      ctx.fillStyle = '#e0d6c4'; ctx.beginPath(); ctx.arc(sd*S*0.25, -S*1.01, S*0.03, 0, TAU); ctx.fill(); ctx.fillStyle = '#000'; ctx.fillRect(sd*S*0.25 - S*0.017, -S*1.015, S*0.012, S*0.01); ctx.fillRect(sd*S*0.25 + S*0.005, -S*1.015, S*0.012, S*0.01); }
    // left arm raised: netherflame
    ctx.strokeStyle = '#1a0e24'; ctx.lineWidth = S*0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(S*0.26, -S*1.0); ctx.lineTo(S*0.42, -S*0.82); ctx.lineTo(S*0.5, -S*1.05 - atk*S*0.05); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { const t = (time*1.4 + k/6) % 1; ctx.fillStyle = br ? `rgba(255,60,80,${0.5*(1 - t)})` : `rgba(180,90,255,${0.5*(1 - t)})`; ctx.beginPath(); ctx.arc(S*0.5 + Math.sin(k*2 + time*3)*S*0.03, -S*1.12 - t*S*0.25, S*(0.07 - t*0.05), 0, TAU); ctx.fill(); } ctx.restore();
    // right arm: rune greatsword
    ctx.strokeStyle = '#1a0e24'; ctx.lineWidth = S*0.06; ctx.beginPath(); ctx.moveTo(-S*0.26, -S*1.0); ctx.lineTo(-S*0.4, -S*0.7); ctx.lineTo(-S*0.36, -S*0.5); ctx.stroke();
    ctx.save(); ctx.translate(-S*0.36, -S*0.5); ctx.rotate(-0.25 - atk*0.6);
    ctx.fillStyle = '#d4a840'; ctx.fillRect(-S*0.1, -S*0.015, S*0.2, S*0.03); ctx.fillStyle = '#2a1a10'; ctx.fillRect(-S*0.015, 0, S*0.03, S*0.12);
    const sg = ctx.createLinearGradient(0, 0, 0, -S*1.0); sg.addColorStop(0, '#2a2030'); sg.addColorStop(1, '#0a0610'); ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(-S*0.045, -S*0.02); ctx.lineTo(-S*0.035, -S*0.9); ctx.lineTo(0, -S*1.0); ctx.lineTo(S*0.035, -S*0.9); ctx.lineTo(S*0.045, -S*0.02); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 10; ctx.fillStyle = eye; ctx.font = `900 ${S*0.045}px serif`; ctx.textAlign = 'center';
    ['獄', '業', '罰', '冥'].forEach((ch, k) => { ctx.globalAlpha = 0.6 + 0.4*Math.sin(time*3 + k); ctx.fillText(ch, 0, -S*(0.18 + k*0.18)); }); ctx.restore(); ctx.restore();
    // head: long white hair, mask, three eyes, horned crown
    ctx.fillStyle = '#e8e4f0'; ctx.beginPath(); ctx.moveTo(-S*0.1, -S*1.24); for (let k = 0; k <= 6; k++) ctx.lineTo(-S*0.14 + k*S*0.047, -S*0.92 + Math.sin(time*2 + k)*S*0.02 + (k % 2)*S*0.04); ctx.lineTo(S*0.1, -S*1.24); ctx.fill();
    ctx.fillStyle = '#3a2a48'; ctx.beginPath(); ctx.ellipse(0, -S*1.2, S*0.095, S*0.11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c8b8d8'; ctx.beginPath(); ctx.moveTo(-S*0.08, -S*1.24); ctx.lineTo(S*0.08, -S*1.24); ctx.lineTo(S*0.05, -S*1.12); ctx.lineTo(0, -S*1.09); ctx.lineTo(-S*0.05, -S*1.12); ctx.closePath(); ctx.fill(); // bone mask
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-S*0.06, -S*1.215); ctx.lineTo(-S*0.015, -S*1.2); ctx.moveTo(S*0.06, -S*1.215); ctx.lineTo(S*0.015, -S*1.2); ctx.stroke();
    glowEye(ctx, -S*0.035, -S*1.195, S*0.013 + atk*S*0.004, eye); glowEye(ctx, S*0.035, -S*1.195, S*0.013 + atk*S*0.004, eye);
    ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 12; ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(0, -S*1.255, S*0.008, S*0.022, 0, 0, TAU); ctx.fill(); ctx.restore(); // third eye
    ctx.fillStyle = '#f0e8d8'; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k*S*0.014 - S*0.006, -S*1.12); ctx.lineTo(k*S*0.014, -S*1.095); ctx.lineTo(k*S*0.014 + S*0.006, -S*1.12); ctx.fill(); } // fangs
    ctx.fillStyle = '#d4a840'; ctx.strokeStyle = '#7a5810'; ctx.lineWidth = 1; // crown
    ctx.beginPath(); ctx.moveTo(-S*0.1, -S*1.27); ctx.lineTo(S*0.1, -S*1.27); ctx.lineTo(S*0.09, -S*1.31); ctx.lineTo(-S*0.09, -S*1.31); ctx.closePath(); ctx.fill(); ctx.stroke();
    [[-0.09, 0.22, -0.5], [-0.045, 0.14, -0.2], [0, 0.2, 0], [0.045, 0.14, 0.2], [0.09, 0.22, 0.5]].forEach(([x, h, a]) => { ctx.save(); ctx.translate(x*S, -S*1.3); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-S*0.015, 0); ctx.quadraticCurveTo(-S*0.01, -h*S*0.6, 0, -h*S); ctx.quadraticCurveTo(S*0.01, -h*S*0.6, S*0.015, 0); ctx.fill(); ctx.stroke(); ctx.restore(); });
    ctx.save(); ctx.shadowColor = eye; ctx.shadowBlur = 10; ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(0, -S*1.29, S*0.012, 0, TAU); ctx.fill(); ctx.restore();
    // drifting chains of the damned
    ctx.strokeStyle = 'rgba(150,140,160,0.55)'; ctx.lineWidth = 2; for (const sd of [-1, 1]) { ctx.beginPath(); for (let k = 0; k < 12; k++) { const x = sd*S*(0.2 + k*0.045), y = -S*0.55 + Math.sin(time*1.5 + k*0.5)*S*0.04 + k*S*0.03; ctx.moveTo(x, y); ctx.arc(x, y, S*0.012, 0, TAU); } ctx.stroke(); }
    // embers
    ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 16; k++) { const t = (time*0.4 + k/16) % 1, x = Math.sin(k*5.1 + time*0.6)*S*0.7; ctx.fillStyle = br ? `rgba(255,70,90,${0.7*(1 - t)})` : `rgba(190,110,255,${0.7*(1 - t)})`; ctx.beginPath(); ctx.arc(x, -t*S*1.6, S*0.008, 0, TAU); ctx.fill(); }
    ctx.restore();
  };

  // ==================== v2.11.4 damage skins (stacked "Maple" style) ====================
  // Each kind of hit gets its own colour ramp and a drawn badge icon (cached on small canvases).
  const DPAL = {
    hit: ['#ffffff', '#dfe6f5', '#7a88a8'], crit: ['#fff6c0', '#ffb020', '#d02000'], hurt: ['#ffd6d6', '#ff4a4a', '#7a0008'],
    heal: ['#eaffea', '#66ff96', '#00803a'], imm: ['#f0f0f0', '#b8bcc8', '#5a5e6a'],
    fire: ['#fff3a0', '#ff8a00', '#c01800'], water: ['#e6fcff', '#3cc8ff', '#0048b8'], thunder: ['#ffffe0', '#ffe030', '#b07800'],
    light: ['#ffffff', '#ffe9a8', '#d09a18'], dark: ['#f2d6ff', '#a848ff', '#36006a'] };
  const icoCache = {};
  const glyph = (c, k, r) => { // drawn around (0,0), radius r
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (k === 'fire') { c.beginPath(); c.moveTo(0, r*0.9); c.bezierCurveTo(-r*0.9, r*0.6, -r*0.6, -r*0.2, -r*0.05, -r*0.95); c.bezierCurveTo(0, -r*0.4, r*0.35, -r*0.35, r*0.3, -r*0.6); c.bezierCurveTo(r*0.9, -r*0.1, r*0.8, r*0.6, 0, r*0.9); c.fill();
      c.fillStyle = '#fff6b0'; c.beginPath(); c.moveTo(0, r*0.75); c.bezierCurveTo(-r*0.4, r*0.55, -r*0.3, r*0.05, 0, -r*0.25); c.bezierCurveTo(r*0.3, r*0.1, r*0.4, r*0.55, 0, r*0.75); c.fill(); }
    else if (k === 'water') { c.beginPath(); c.moveTo(0, -r*0.95); c.bezierCurveTo(r*0.2, -r*0.5, r*0.75, 0, r*0.7, r*0.35); c.arc(0, r*0.35, r*0.7, 0, Math.PI); c.bezierCurveTo(-r*0.75, 0, -r*0.2, -r*0.5, 0, -r*0.95); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-r*0.28, r*0.3, r*0.12, r*0.25, 0.3, 0, Math.PI*2); c.fill(); }
    else if (k === 'thunder') { c.beginPath(); c.moveTo(r*0.25, -r*0.95); c.lineTo(-r*0.55, r*0.12); c.lineTo(-r*0.02, r*0.12); c.lineTo(-r*0.25, r*0.95); c.lineTo(r*0.6, -r*0.18); c.lineTo(r*0.05, -r*0.18); c.closePath(); c.fill(); }
    else if (k === 'light') { c.beginPath(); c.arc(0, 0, r*0.42, 0, Math.PI*2); c.fill(); c.lineWidth = r*0.16; for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; c.beginPath(); c.moveTo(Math.cos(a)*r*0.6, Math.sin(a)*r*0.6); c.lineTo(Math.cos(a)*r*0.92, Math.sin(a)*r*0.92); c.stroke(); } }
    else if (k === 'dark') { c.beginPath(); c.arc(0, 0, r*0.85, 0, Math.PI*2); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(r*0.38, -r*0.25, r*0.7, 0, Math.PI*2); c.fill(); c.globalCompositeOperation = 'source-over'; }
    else if (k === 'heal') { const w = r*0.34; c.fillRect(-w, -r*0.85, w*2, r*1.7); c.fillRect(-r*0.85, -w, r*1.7, w*2); }
    else if (k === 'hurt') { c.beginPath(); c.moveTo(0, r*0.85); c.bezierCurveTo(-r*1.1, 0, -r*0.6, -r*0.95, 0, -r*0.4); c.bezierCurveTo(r*0.6, -r*0.95, r*1.1, 0, 0, r*0.85); c.fill();
      c.strokeStyle = '#2a0004'; c.lineWidth = r*0.14; c.beginPath(); c.moveTo(0, -r*0.4); c.lineTo(-r*0.15, -r*0.05); c.lineTo(r*0.12, r*0.2); c.lineTo(-r*0.05, r*0.55); c.stroke(); }
    else if (k === 'crit') { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i*Math.PI/8 - Math.PI/2, rr = i % 2 ? r*0.42 : r*0.98; c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); } c.closePath(); c.fill(); }
    else if (k === 'imm') { c.beginPath(); c.moveTo(0, -r*0.9); c.lineTo(r*0.75, -r*0.55); c.quadraticCurveTo(r*0.7, r*0.5, 0, r*0.95); c.quadraticCurveTo(-r*0.7, r*0.5, -r*0.75, -r*0.55); c.closePath(); c.fill(); }
    else { c.lineWidth = r*0.22; c.beginPath(); c.moveTo(-r*0.7, r*0.7); c.lineTo(r*0.7, -r*0.7); c.stroke(); c.lineWidth = r*0.12; c.beginPath(); c.moveTo(-r*0.35, -r*0.1); c.lineTo(r*0.1, r*0.35); c.stroke(); } // hit: a slash
  };
  R.dmgIcon = k => { // 64×64 badge: dark disc, coloured ring, white-ish glyph tinted by the kind
    if (icoCache[k]) return icoCache[k];
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), P = DPAL[k] || DPAL.hit;
    c.translate(32, 32); const g = c.createRadialGradient(-6, -8, 2, 0, 0, 30); g.addColorStop(0, P[2]); g.addColorStop(1, '#0a0a12');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 29, 0, Math.PI*2); c.fill(); c.lineWidth = 4; c.strokeStyle = P[1]; c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.arc(0, 0, 31, 0, Math.PI*2); c.stroke();
    const gg = c.createLinearGradient(0, -18, 0, 18); gg.addColorStop(0, P[0]); gg.addColorStop(1, P[1]); c.fillStyle = gg; c.strokeStyle = gg;
    c.shadowColor = P[1]; c.shadowBlur = 8; glyph(c, k, 18); return icoCache[k] = cv; };
  const critImg = new Image(); critImg.src = 'img/crit.png'; /* v2.11.6 crit badge (the user's own artwork) */
  let critRed = null; /* v2.11.8: red copy for the boss's crits on you (colours shifted to red, black outline/shadow kept) */
  critImg.onload = () => { try { const c = document.createElement('canvas'); c.width = critImg.naturalWidth; c.height = critImg.naturalHeight; const x = c.getContext('2d'); x.drawImage(critImg, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const m = Math.max(a[i], a[i + 1], a[i + 2]); if (m < 40) continue; a[i] = Math.min(255, m*1.05); a[i + 1] = a[i + 1]*0.2; a[i + 2] = a[i + 2]*0.25; }
    x.putImageData(d, 0, 0); critRed = c; } catch(e) { critRed = null; } };
  R.dmgKind = (n, side) => n.heal ? 'heal' : n.imm || n.miss ? 'imm' : n.el ? n.el : side === 'L' ? 'hurt' : n.crit ? 'crit' : 'hit';
  // draws one damage-skin number centred at (0,0) on an already translated/scaled ctx
  R.dmgSkin = (ctx, txt, kind, size, crit, eff) => { /* eff: element multiplier (>1 counter ▲, <1 resisted ▼) */
    const P = DPAL[kind] || DPAL.hit; ctx.font = `900 ${size}px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(txt).width, ic = size*1.05, gap = size*0.12, showIco = kind !== 'hit' && kind !== 'imm' && kind !== 'crit' && kind !== 'hurt', /* v2.11.7/8: neutral crit, immune and hits on you: no badge */ showCrit = crit && critImg.complete && critImg.naturalWidth,
      ci = size*1.25, arr = !showIco && eff && eff !== 1, ar0 = size*0.36, wIco = (showCrit ? ci*0.82 : 0) + (showIco ? ic + gap : 0) + (arr ? ar0*2 + gap : 0), x0 = -(tw + wIco)/2;
    let cx = x0;
    if (showCrit) { ctx.drawImage(kind === 'hurt' && critRed ? critRed : critImg, cx - ci*0.12, -ci*0.55, ci, ci); cx += ci*0.82; }
    /* v2.11.9: the arrow for hits on you is drawn after the number (below) */ /* v2.11.6: crit = the burst icon; neutral / immune = no icon */
    if (showIco) { ctx.drawImage(R.dmgIcon(kind), cx, -ic/2, ic, ic);
      if (eff && eff !== 1) { const up = eff > 1, ax = cx + ic*0.86, ay = -ic*0.36, ar = ic*0.24; ctx.save(); ctx.fillStyle = up ? '#ff3a2a' : '#6a7080'; ctx.strokeStyle = '#0a0610'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); const d = up ? -1 : 1; ctx.moveTo(ax, ay + d*ar*0.6); ctx.lineTo(ax - ar*0.55, ay - d*ar*0.35); ctx.lineTo(ax + ar*0.55, ay - d*ar*0.35); ctx.closePath(); ctx.fill(); ctx.restore(); } /* counter / resisted badge */
      cx += ic + gap; }
    const tx = cx, g = ctx.createLinearGradient(0, -size*0.5, 0, size*0.5); g.addColorStop(0, P[0]); g.addColorStop(0.55, P[1]); g.addColorStop(1, P[2]);
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size*0.2); ctx.strokeStyle = 'rgba(10,6,16,0.92)'; ctx.strokeText(txt, tx, 0);
    ctx.lineWidth = Math.max(1, size*0.06); ctx.strokeStyle = P[2]; ctx.strokeText(txt, tx, 0);
    ctx.fillStyle = g; ctx.fillText(txt, tx, 0);
    ctx.globalAlpha *= 0.5; ctx.fillStyle = '#fff'; ctx.save(); ctx.beginPath(); ctx.rect(tx, -size*0.5, tw, size*0.28); ctx.clip(); ctx.fillText(txt, tx, 0); ctx.restore(); // top gloss
    if (arr) { const up = eff > 1, ax = tx + tw + gap + ar0, ay = 0; ctx.save(); ctx.globalAlpha = Math.min(1, ctx.globalAlpha*2); ctx.fillStyle = up ? '#2ecc60' : '#ff3a2a'; ctx.strokeStyle = '#0a0610'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax, ay, ar0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); const dd = up ? -1 : 1; ctx.moveTo(ax, ay + dd*ar0*0.6); ctx.lineTo(ax - ar0*0.55, ay - dd*ar0*0.35); ctx.lineTo(ax + ar0*0.55, ay - dd*ar0*0.35); ctx.closePath(); ctx.fill(); ctx.restore(); } /* hits on you: ▲ green (it counters you) / ▼ red (you resist) */
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'; };

  // ==================== v2.12.5 pet looks by duplicates (no stats) ====================
  // 25 %: glow of its element · 50 %: + orbiting sparks · 75 %: +10 % size, thicker aura, a mark above the brow · 100 %: Golden — gold glow, rainbow sparks (trail drawn by the caller)
  R.petTier = d => d >= 100 ? 4 : d >= 75 ? 3 : d >= 50 ? 2 : d >= 25 ? 1 : 0;
  R.petDup = (ctx, id, x, y, size, time, dup, draw) => {
    const tr = R.petTier(dup || 0); if (!tr) { draw(size); return; }
    const el = (typeof PETS !== 'undefined' && PETS[id] || {}).el, base = (typeof EL_COL !== 'undefined' && EL_COL[el]) || '#ffffff', gold = '#ffd76a', col = tr === 4 ? gold : base, sz = tr >= 3 ? size*1.1 : size, cy = y - sz*0.42;
    const ring = (rx, ry, c, w, rot) => { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash([sz*0.12, sz*0.06]); ctx.lineDashOffset = -rot*sz; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore(); };
    ctx.save(); ctx.globalAlpha = 0.85; ctx.shadowColor = col; ctx.shadowBlur = 8; /* ground rune ring(s) */
    ring(sz*0.55, sz*0.16, col, Math.max(1.5, sz*0.025), time*0.6); if (tr >= 3) ring(sz*0.7, sz*0.2, col, Math.max(1, sz*0.015), -time*0.4); ctx.restore();
    draw(sz);
    if (tr >= 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const n = tr === 4 ? 10 : 4 + tr;
      for (let i = 0; i < n; i++) { const a = time*1.6 + i*Math.PI*2/n, px = x + Math.cos(a)*sz*0.6, py = cy + Math.sin(a)*sz*0.25, front = Math.sin(a) > 0;
        ctx.fillStyle = tr === 4 ? `hsl(${(time*90 + i*36) % 360},100%,72%)` : base; ctx.globalAlpha = front ? 1 : 0.45; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(px, py, Math.max(1.6, sz*(front ? 0.04 : 0.028)), 0, Math.PI*2); ctx.fill(); }
      ctx.restore(); }
    if (tr >= 3) { const mx = x, my = y - sz*1.05 - Math.sin(time*2)*sz*0.03, r = sz*0.075; ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillStyle = tr === 4 ? '#fff6cc' : col; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(mx, my - r*1.5); ctx.lineTo(mx + r, my); ctx.lineTo(mx, my + r*1.5); ctx.lineTo(mx - r, my); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (tr === 4) { ctx.save(); ctx.strokeStyle = gold; ctx.lineWidth = Math.max(2, sz*0.035); ctx.shadowColor = gold; ctx.shadowBlur = 14; ctx.beginPath(); ctx.ellipse(x, y - sz*1.28, sz*0.22, sz*0.06, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore(); } };

  // v2.12.7 the crack in space (teaser of World 2): a jagged tear, dark core, white-blue rim, motes pulled inward
  R.spaceCrack = (ctx, x, y, z, time) => {
    const H = 210*z, W = 46*z, pts = []; for (let i = 0; i <= 14; i++) { const t = i/14, w = Math.sin(t*Math.PI)*W*(0.75 + 0.25*Math.sin(i*2.7 + time*1.5)); pts.push([t, w, ((i*37) % 7 - 3)*z*2.2]); }
    const path = () => { ctx.beginPath(); pts.forEach(([t, w, j], i) => { const yy = y - H*t; i ? ctx.lineTo(x + w + j, yy) : ctx.moveTo(x, yy); }); for (let i = pts.length - 1; i >= 0; i--) { const [t, w, j] = pts[i]; ctx.lineTo(x - w*0.8 + j, y - H*t); } ctx.closePath(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - H/2, 0, x, y - H/2, H*0.75); g.addColorStop(0, 'rgba(120,150,255,0.35)'); g.addColorStop(1, 'rgba(60,40,160,0)'); ctx.fillStyle = g; ctx.fillRect(x - H, y - H*1.25, H*2, H*1.5); ctx.restore();
    ctx.save(); path(); const cg = ctx.createLinearGradient(x, y - H, x, y); cg.addColorStop(0, '#05030f'); cg.addColorStop(0.5, '#120a35'); cg.addColorStop(1, '#05030f'); ctx.fillStyle = cg; ctx.fill(); ctx.clip();
    for (let i = 0; i < 26; i++) { const a = (i*1.7 + time*0.25) % 1; ctx.fillStyle = `rgba(${180 + (i % 3)*25},${200 + (i % 2)*40},255,${0.7*(1 - a)})`; ctx.fillRect(x + Math.sin(i*5.3)*W*0.6*(1 - a), y - H*(0.1 + 0.8*((i*0.37) % 1)), 1.5*z, 1.5*z); } // distant stars inside
    ctx.restore();
    ctx.save(); path(); ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 2.2*z; ctx.shadowColor = '#7ab0ff'; ctx.shadowBlur = 18*z; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const a = (time*0.35 + i/18) % 1, ang = i*2.4, r = (1 - a)*H*0.7; // motes pulled into the tear
      ctx.fillStyle = `rgba(160,200,255,${a*0.8})`; ctx.beginPath(); ctx.arc(x + Math.cos(ang)*r, y - H/2 + Math.sin(ang)*r*0.6, 2*z, 0, Math.PI*2); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 2*z, W*1.4, 8*z, 0, 0, Math.PI*2); ctx.fill(); ctx.restore(); };
})();
