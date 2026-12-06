// GodK Bá Khí v2.10.14 — Tower 141–145 bosses (Thập Bát Tầng Địa Ngục): the wardens of four hells + the Impermanence pair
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
})();
