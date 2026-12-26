// v2.21 — the four angel ranks that were missing from Heaven: Principality, Virtue, Dominion, Power.
// Colours live in TINT, so a later "Fallen Heaven" can reuse the same bodies with other colours.
'use strict';
(() => {
  const TAU = Math.PI*2, X = R.extra, K = R.bossKit, { part, put, pair, glow, ground, motes, wing, F, O, L, grad, M, MET, limb, feather, legs, cuirass, tassets, pauldron, cape, ell } = K;
  const TINT = {
    principality: { light: '255,205,120', wing: 'white', robe: ['#3a5ca8', '#7aa6e8', '#a8ccff', '#6a94da', '#2e4a8c'], line: '#142048', fold: 'rgba(16,28,80,0.5)', sash: ['#c8bc9c', '#fffaea', '#c0b494'], sleeve: '#5a84cc', shield: ['#1c3470', '#3a66c0', '#182c60'], skin: ['#d8a478', '#fbe0c4', '#c89066'], hair: ['#b8781c', '#5a3408'] },
    virtue: { light: '150,255,210', robe: ['#8ab8a8', '#e8fff4', '#ffffff', '#cfeee0', '#7aa696'], line: '#245a48', mantle: ['#1e6a54', '#48b088', '#1c5c4a'], sleeve: '#cdeee0', leafA: ['#f4fff8', '#c8f4dc', '#8ad8b4'], leafB: ['#e8fff2', '#8fe0bc', '#2e9c80'], vein: '#17503f', bark: '#b9c8c4', antler: '#f2ead8', bloom: ['#ffc4dc', '#b04878'], petal: '#ffb8d4', skin: ['#d8ac8c', '#ffe8d4', '#caa084'], hair: ['#dcf4ea', '#4a8a78'] },
    dominion: { light: '190,160,255', robe: ['#2a1458', '#5a32a4', '#7a4cc8', '#4e2a92', '#221048'], line: '#10062a', cape: ['#4a1060', '#1c0a3a'], sleeve: '#5a32a4', gem: '#3ad0ff', orb: ['#2a1a70', '#b8a0ff', '#3a1c80'], globe: ['#1c3c90', '#8ac0ff', '#122868'], skin: ['#c8987c', '#f4d8c0', '#b8846a'], hair: ['#eef0fa', '#6a6a88'] },
    power: { light: '255,120,50', wing: 'silver', cape: ['#a81c24', '#4a0810'], arm: '#8890b4', gem: '#ff6a20' } };
  const add = (ctx, f) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); };
  const halo = (ctx, S, y, rx, col, w = 0.03) => add(ctx, () => { ctx.strokeStyle = col; ctx.lineWidth = S*w; ell(ctx, S, 0, y, rx, rx*0.24); ctx.stroke(); });
  const eyes = (ctx, S, y, col, a = 1) => { glow(ctx, S, -0.058, y, 0.09, col, a); glow(ctx, S, 0.058, y, 0.09, col, a); };
  // a calm angel face centred at (0, y)
  function face(c, y, skin, hair){ O(c, 0, y, 0.15, 0.185, grad(c, -0.15, 0, 0.15, 0, skin), '#4a2814');
    F(c, [[-0.16, y - 0.01], [-0.18, y - 0.22, 0, y - 0.22], [0.18, y - 0.22, 0.16, y - 0.01], [0.09, y - 0.1], [0, y - 0.07], [-0.09, y - 0.1]], hair[0], hair[1]);
    for (const k of [-1, 1]) L(c, [[k*0.1, y - 0.015], [k*0.03, y]], '#5a3418', 0.02); L(c, [[0, y + 0.01], [-0.012, y + 0.075, 0.016, y + 0.075]], '#a86a48', 0.01); L(c, [[-0.045, y + 0.12], [0, y + 0.128, 0.045, y + 0.12]], '#8a3a30', 0.015); }
  const flower = (c, x, y, r, col) => { for (let i = 0; i < 5; i++) { const a = i/5*TAU - Math.PI/2; O(c, x + Math.cos(a)*r*0.62, y + Math.sin(a)*r*0.62, r*0.58, r*0.42, col[0], col[1], 0.008, a); } O(c, x, y, r*0.32, r*0.32, '#ffe070', '#8a5a00', 0.006); };
  const leaf = (c, x, y, ang, len, w, fill, line) => { c.save(); c.translate(x, y); c.rotate(ang); F(c, [[0, 0], [len*0.36, -w*0.78, len, 0], [len*0.36, w*0.78, 0, 0]], fill, line, 0.012); L(c, [[len*0.08, 0], [len*0.82, 0]], line, 0.006); c.restore(); };

  // ═══════════ Principality — Warden of the Village: a crown of town walls, the village gate as a shield, a lantern staff ═══════════
  X.h_principality = (ctx, S, time, v) => {
    const T = TINT.principality, br = Math.sin(time*1.1)*0.014;
    ground(ctx, S, T.light, time*0.5, 1.25); glow(ctx, S, 0, -1.6, 1.7, T.light, 0.36);
    const w = wing(S, T.wing), fl = Math.sin(time*1.15)*0.04; pair(ctx, w, S, 0.22, -1.55 + br, -0.16 - fl, 0.82);
    const lampArt = c => { L(c, [[0, -0.18], [0, -0.11]], '#5a3a10', 0.014); F(c, [[-0.055, -0.11], [0.055, -0.11], [0.045, -0.075], [-0.045, -0.075]], '#c89028', '#3a2408', 0.008); O(c, 0, 0.012, 0.092, 0.1, grad(c, -0.09, 0, 0.09, 0, ['#e06a20', '#ffe090', '#e06a20']), '#6a2a08'); for (const x of [-0.035, 0.035]) L(c, [[x, -0.075], [x*1.7, 0.012, x, 0.1]], 'rgba(140,50,0,0.55)', 0.008); F(c, [[-0.045, 0.1], [0.045, 0.1], [0.025, 0.14], [-0.025, 0.14]], '#c89028', '#3a2408', 0.008); L(c, [[0, 0.14], [0, 0.19]], '#c0283a', 0.022); };
    const lamp = part('prn-lamp', S, [-0.12, -0.2, 0.12, 0.2], lampArt, { light: 0 });
    const drift = front => { for (let i = 0; i < 6; i++) { const a = time*0.22 + i*TAU/6; if ((Math.sin(a) >= 0) !== front) continue; const x = Math.cos(a)*1.38, y = -1.15 + Math.sin(a)*0.45 + Math.sin(time*1.3 + i*2)*0.07; glow(ctx, S, x, y, 0.28, '255,170,80', 0.55); put(ctx, lamp, S, x, y, Math.sin(time + i)*0.1); } };
    drift(false);
    put(ctx, part('prn-body', S, [-0.82, -2.22, 0.82, 0.08], c => {
      F(c, [[-0.34, -1.6], [0.34, -1.6], [0.44, -0.9, 0.64, 0], [0.24, 0.06, 0, -0.02], [-0.24, 0.06, -0.64, 0], [-0.44, -0.9, -0.34, -1.6]], grad(c, -0.64, 0, 0.64, 0, T.robe), T.line, 0.018);
      for (const k of [-1, 1]) { L(c, [[k*0.2, -1.0], [k*0.26, -0.5, k*0.44, -0.04]], T.fold, 0.035); L(c, [[k*0.08, -0.9], [k*0.11, -0.4, k*0.19, -0.02]], T.fold, 0.025); }
      F(c, [[-0.14, -1.14], [0.14, -1.14], [0.18, -0.2], [0, -0.08], [-0.18, -0.2]], grad(c, -0.18, 0, 0.18, 0, T.sash), '#4a3a18', 0.012);
      for (const [x, h] of [[-0.09, 0.1], [0, 0.18], [0.09, 0.13]]) F(c, [[x - 0.036, -0.3], [x - 0.036, -0.3 - h], [x, -0.35 - h], [x + 0.036, -0.3 - h], [x + 0.036, -0.3]], '#e0ac3a', '#5a3a08', 0.008);   // the village, stitched
      L(c, [[-0.62, -0.04], [-0.3, 0.02, 0, -0.04], [0.3, 0.02, 0.62, -0.04]], MET.gold[3], 0.05);
      for (const k of [-1, 1]) limb(c, [[k*0.48, -1.64], [k*0.74, -1.32], [k*0.7, -1.08]], 0.16, T.sleeve);
      cuirass(c, 'gold', 'white'); pauldron(c, -1, 'gold', 'white'); pauldron(c, 1, 'gold', 'white');
      face(c, -1.98, T.skin, T.hair);
    }), S, 0, br);
    put(ctx, part('prn-crown', S, [-0.36, -0.6, 0.36, 0.06], c => {   // the mural crown: a town wall with three towers
      for (const [x, h, wd] of [[-0.2, 0.34, 0.062], [0.2, 0.34, 0.062], [0, 0.45, 0.08]]) { F(c, [[x - wd, -0.1], [x - wd, -h], [x + wd, -h], [x + wd, -0.1]], M(c, 'white', x - wd, x + wd), '#4a3a18', 0.012);
        F(c, [[x - wd - 0.028, -h], [x, -h - 0.12], [x + wd + 0.028, -h]], grad(c, x - wd, 0, x + wd, 0, ['#c8601c', '#ff9a48', '#a84810']), '#3a1404', 0.012); O(c, x, -h + 0.095, 0.022, 0.036, '#ffd060', '#5a2a00', 0.008); }
      F(c, [[-0.24, 0], [-0.26, -0.15], [0.26, -0.15], [0.24, 0]], M(c, 'gold', -0.26, 0.26), '#3a2408');
      for (let i = -3; i <= 3; i++) F(c, [[i*0.072 - 0.023, -0.15], [i*0.072 - 0.023, -0.21], [i*0.072 + 0.023, -0.21], [i*0.072 + 0.023, -0.15]], M(c, 'gold', -0.26, 0.26), '#3a2408', 0.008);
      F(c, [[-0.05, 0], [-0.05, -0.065], [0, -0.115], [0.05, -0.065], [0.05, 0]], '#4a2408', '#2a1404', 0.008);
    }), S, 0, -2.13 + br);
    eyes(ctx, S, -1.978 + br, '170,220,255'); halo(ctx, S, -2.88 + br, 0.3, 'rgba(255,225,130,0.9)');
    const sy = -0.9 + br + Math.sin(time*1.4)*0.02;
    put(ctx, part('prn-shield', S, [-0.44, -0.82, 0.44, 0.78], c => {
      F(c, [[-0.38, -0.56], [-0.38, -0.72], [-0.23, -0.72], [-0.23, -0.62], [-0.08, -0.62], [-0.08, -0.76], [0.08, -0.76], [0.08, -0.62], [0.23, -0.62], [0.23, -0.72], [0.38, -0.72], [0.38, -0.56], [0.37, 0.36, 0, 0.73], [-0.37, 0.36, -0.38, -0.56]], M(c, 'steel', -0.38, 0.38), '#1c2448', 0.022);
      F(c, [[-0.29, -0.49], [0.29, -0.49], [0.27, 0.28, 0, 0.59], [-0.27, 0.28, -0.29, -0.49]], grad(c, -0.29, 0, 0.29, 0, T.shield), '#0a1a40', 0.02);
      F(c, [[-0.18, 0.27], [-0.18, -0.12], [-0.18, -0.34, 0, -0.34], [0.18, -0.34, 0.18, -0.12], [0.18, 0.27]], '#fff2c0', MET.gold[0], 0.035);      // the village gate
      for (const x of [-0.09, 0, 0.09]) L(c, [[x, -0.27], [x, 0.25]], MET.gold[1], 0.018); L(c, [[-0.18, 0.02], [0.18, 0.02]], MET.gold[1], 0.024);
      for (const [x, y] of [[-0.3, -0.53], [0.3, -0.53], [0, 0.63]]) O(c, x, y, 0.03, 0.03, '#ffe79a', '#5a3a08', 0.008);
    }), S, -0.86, sy, -0.07);
    glow(ctx, S, -0.86, sy - 0.04, 0.32, '255,225,150', 0.5);
    put(ctx, part('prn-staff', S, [-0.2, -2.75, 0.24, 0.08], c => { L(c, [[0, 0], [0, -2.4]], '#2a1404', 0.088); L(c, [[0, 0], [0, -2.4]], '#a86a2c', 0.054); for (const y of [-0.1, -0.96, -1.2, -2.36]) L(c, [[-0.058, y], [0.058, y]], MET.gold[2], 0.046);
      L(c, [[0, -2.4], [0.0, -2.66, 0.18, -2.62], [0.19, -2.5]], '#3a2408', 0.07); L(c, [[0, -2.4], [0.0, -2.66, 0.18, -2.62], [0.19, -2.5]], MET.gold[3], 0.042); F(c, [[-0.06, -0.01], [0.06, -0.01], [0, 0.07]], MET.gold[3], '#3a2408'); }), S, 0.76, br);
    const hx = 0.95 + Math.sin(time*1.2)*0.02, hy = -2.14 + br; glow(ctx, S, hx, hy, 0.75, '255,180,80', 0.8 + Math.sin(time*7)*0.08); put(ctx, part('prn-biglamp', S*2, [-0.12, -0.2, 0.12, 0.2], lampArt, { light: 0 }), S, hx, hy, Math.sin(time*1.2)*0.07, 2.0);
    put(ctx, part('prn-fist', S, [-0.12, -0.13, 0.12, 0.13], c => { O(c, 0, 0, 0.092, 0.102, M(c, 'gold', -0.1, 0.1), '#3a2408', 0.016); for (const y of [-0.045, 0, 0.045]) L(c, [[-0.072, y], [0.072, y]], 'rgba(90,50,10,0.6)', 0.012); }), S, 0.75, -1.08 + br);
    drift(true); motes(ctx, S, time, '255,205,120', 12, 1.3, 2.4, 0.022, 0.14);
  };

  // ═══════════ Virtue — Keeper of the Silverwood: leaf wings, a robe that ends in roots, flowering antlers, the seed of life ═══════════
  X.h_virtue = (ctx, S, time, v) => {
    const T = TINT.virtue, br = Math.sin(time*0.85)*0.022;
    ground(ctx, S, T.light, time*0.4, 1.3); glow(ctx, S, 0, -1.6, 1.85, T.light, 0.32);
    const wg = part('vir-wing', S*0.9, [-0.12, -1.05, 2.2, 0.85], c => { const arm = u => [u*1.5, -Math.sin(u*2.15)*0.56];
      for (let i = 10; i >= 0; i--) { const t = i/10, [x, y] = arm(0.1 + t*0.9), ang = 1.45 - t*1.4, len = 0.46 + 0.34*Math.sin(t*2.6 + 0.3); leaf(c, x, y + 0.03, ang, len, 0.21, grad(c, 0, 0, len, 0, T.leafB), T.vein); }
      for (let i = 9; i >= 0; i--) { const t = i/9, [x, y] = arm(t*0.9); leaf(c, x, y + 0.02, 1.55 - t*1.05, 0.33, 0.16, grad(c, 0, 0, 0.33, 0, T.leafA), T.vein); }
      const r = []; for (let k = 0; k <= 12; k++) r.push(arm(k/12)); L(c, r, T.vein, 0.1); L(c, r, T.bark, 0.066); for (const u of [0.3, 0.62, 0.92]) { const [x, y] = arm(u); flower(c, x, y, 0.07, T.bloom); } }, { light: 0, lw: 0.018 });
    const fl = Math.sin(time*0.9)*0.05; pair(ctx, wg, S, 0.14, -1.6 + br, -0.38 - fl, 0.95); pair(ctx, wg, S, 0.12, -1.22 + br, 0.46 + fl, 0.74);
    put(ctx, part('vir-body', S, [-0.98, -2.22, 0.98, 0.16], c => {
      for (const [x, y] of [[0.9, 0.03], [0.56, 0.09], [0.22, 0.11]]) for (const k of [-1, 1]) { const pts = [[k*0.08, -0.5], [k*x*0.42, -0.08, k*x, y]]; L(c, pts, T.vein, 0.1); L(c, pts, T.bark, 0.06); }
      F(c, [[-0.26, -1.62], [0.26, -1.62], [0.3, -1.0, 0.52, -0.22], [0.32, -0.36], [0.19, -0.1], [0, -0.34], [-0.19, -0.1], [-0.32, -0.36], [-0.52, -0.22], [-0.3, -1.0, -0.26, -1.62]], grad(c, -0.52, 0, 0.52, 0, T.robe), T.line, 0.018);
      for (const k of [-1, 1]) L(c, [[k*0.16, -1.1], [k*0.2, -0.7, k*0.34, -0.28]], 'rgba(30,100,80,0.4)', 0.03);
      L(c, [[0.16, -1.54], [-0.22, -1.2, 0.04, -0.9], [0.26, -0.62, -0.1, -0.38]], T.vein, 0.032); for (const [x, y, r] of [[0.0, -1.34, 0.055], [0.04, -0.9, 0.075], [0.02, -0.5, 0.05]]) flower(c, x, y, r, T.bloom);
      F(c, [[-0.34, -1.74], [0, -1.56, 0.34, -1.74], [0.2, -1.36], [0, -1.22], [-0.2, -1.36]], grad(c, -0.34, 0, 0.34, 0, T.mantle), T.line, 0.016);
      for (const k of [-1, 1]) { F(c, [[k*0.13, -2.02], [k*0.34, -1.74, k*0.26, -1.3], [k*0.17, -1.62, k*0.11, -1.84]], T.hair[0], T.hair[1], 0.01);
        limb(c, [[k*0.26, -1.62], [k*0.46, -1.22], [k*0.15, -1.1]], 0.12, T.sleeve); O(c, k*0.11, -1.1, 0.055, 0.078, T.skin[1], '#4a2814', 0.01, k*0.55); }
      face(c, -1.91, T.skin, T.hair);
    }), S, 0, br);
    put(ctx, part('vir-crown', S, [-0.66, -0.66, 0.66, 0.12], c => { const twig = (pts, wd) => { L(c, pts, T.vein, wd + 0.028); L(c, pts, T.antler, wd); };
      for (const k of [-1, 1]) { twig([[k*0.09, 0], [k*0.32, -0.08, k*0.37, -0.34], [k*0.41, -0.48, k*0.35, -0.58]], 0.042); twig([[k*0.27, -0.13], [k*0.48, -0.14, k*0.56, -0.31]], 0.03); twig([[k*0.36, -0.3], [k*0.25, -0.4, k*0.19, -0.49]], 0.022);
        for (const [x, y, r] of [[0.35, -0.58, 0.062], [0.56, -0.32, 0.05], [0.19, -0.5, 0.045]]) flower(c, k*x, y, r, T.bloom); }
      L(c, [[-0.16, 0.035], [0, -0.04, 0.16, 0.035]], T.antler, 0.038); flower(c, 0, -0.035, 0.055, T.bloom); }), S, 0, -2.07 + br);
    eyes(ctx, S, -1.908 + br, '150,255,220'); halo(ctx, S, -2.86 + br, 0.27, 'rgba(180,255,220,0.85)', 0.022);
    const py = -1.17 + br + Math.sin(time*2)*0.02; glow(ctx, S, 0, py, 0.55, T.light, 0.85 + Math.sin(time*2.4)*0.12); glow(ctx, S, 0, py, 0.15, '255,255,255', 1);
    add(ctx, () => { for (let i = 0; i < 6; i++) { const a = time*0.9 + i*TAU/6; ctx.fillStyle = `rgba(190,235,255,${0.75 + 0.25*Math.sin(a)})`; ctx.beginPath(); ctx.ellipse(Math.cos(a)*0.36*S, (py + Math.sin(a)*0.13)*S, S*0.024, S*0.034, 0, 0, TAU); ctx.fill(); } });
    for (let i = 0; i < 18; i++) { const t = (time*0.11 + i*0.618) % 1, x = Math.sin(i*2.39)*1.6 + Math.sin(time*0.8 + i)*0.18, y = -2.9 + t*2.9; ctx.save(); ctx.translate(x*S, y*S); ctx.rotate(time + i); ctx.globalAlpha *= Math.sin(t*Math.PI); ctx.fillStyle = i % 3 ? T.petal : '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, S*0.04, S*0.019, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  };

  // ═══════════ Dominion — Lord of the First Temple: an old king of angels before a disc of rule, sceptre and world-orb ═══════════
  X.h_dominion = (ctx, S, time, v) => {
    const T = TINT.dominion, br = Math.sin(time*0.8)*0.012, hov = -0.16 + Math.sin(time*1.05)*0.04;
    ground(ctx, S, T.light, time*0.35, 1.35); glow(ctx, S, 0, -1.75, 2.1, T.light, 0.34);
    add(ctx, () => { ctx.save(); ctx.translate(0, (-1.8 + hov)*S); ctx.rotate(time*0.08); ctx.strokeStyle = 'rgba(255,210,110,0.7)'; ctx.lineWidth = S*0.022; for (const r of [1.0, 1.1]) { ctx.beginPath(); ctx.arc(0, 0, r*S, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,200,90,0.45)'; for (let i = 0; i < 24; i++) { ctx.rotate(TAU/24); ctx.beginPath(); ctx.moveTo(-0.04*S, -1.1*S); ctx.lineTo(0, -(i % 2 ? 1.27 : 1.46)*S); ctx.lineTo(0.04*S, -1.1*S); ctx.fill(); } ctx.restore(); });
    const w = wing(S, 'gold'), fl = Math.sin(time*0.95)*0.035; pair(ctx, w, S, 0.24, -1.62 + hov, -0.42 - fl, 0.76); pair(ctx, w, S, 0.2, -1.14 + hov, 0.38 + fl, 0.66);
    put(ctx, part('dom-body', S, [-1.02, -2.3, 1.02, 0.12], c => {
      cape(c, T.cape[0], T.cape[1], '#e0ac3a');
      F(c, [[-0.36, -1.66], [0.36, -1.66], [0.46, -0.9, 0.68, 0], [0.24, 0.07, 0, 0], [-0.24, 0.07, -0.68, 0], [-0.46, -0.9, -0.36, -1.66]], grad(c, -0.68, 0, 0.68, 0, T.robe), T.line, 0.018);
      F(c, [[-0.16, -1.6], [0.16, -1.6], [0.25, -0.02], [-0.25, -0.02]], M(c, 'gold', -0.25, 0.25), '#4a2c08', 0.016);
      for (let i = 0; i < 5; i++) { const y = -1.3 + i*0.28; F(c, [[0, y - 0.08], [0.058, y], [0, y + 0.08], [-0.058, y]], i % 2 ? '#ffffff' : T.gem, '#3a2408', 0.01); }
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) L(c, [[k*(0.3 + i*0.02), -1.05 + i*0.06], [k*(0.38 + i*0.06), -0.6, k*(0.5 + i*0.06), -0.06]], 'rgba(220,200,255,0.2)', 0.022);
      L(c, [[-0.66, -0.04], [-0.3, 0.03, 0, -0.02], [0.3, 0.03, 0.66, -0.04]], MET.gold[3], 0.065);
      for (const k of [-1, 1]) { limb(c, [[k*0.44, -1.6], [k*0.76, -1.3], [k*0.68, -1.1]], 0.2, T.sleeve); O(c, k*0.68, -1.08, 0.078, 0.088, '#ffffff', '#4a3a60', 0.012); }
      F(c, [[-0.58, -1.66], [-0.3, -1.92, 0, -1.8], [0.3, -1.92, 0.58, -1.66], [0.34, -1.4, 0, -1.34], [-0.34, -1.4, -0.58, -1.66]], grad(c, -0.58, 0, 0.58, 0, ['#c8ccd8', '#ffffff', '#c4c8d4']), '#4a4a60', 0.016);    // ermine
      for (const [x, y] of [[-0.43, -1.65], [-0.23, -1.53], [0, -1.47], [0.23, -1.53], [0.43, -1.65], [-0.14, -1.68], [0.14, -1.68]]) F(c, [[x, y - 0.038], [x + 0.024, y + 0.022], [x, y + 0.048], [x - 0.024, y + 0.022]], '#20182c');
      face(c, -2.0, T.skin, T.hair);
      F(c, [[-0.13, -1.91], [-0.05, -1.87, 0, -1.89], [0.05, -1.87, 0.13, -1.91], [0.15, -1.72, 0.04, -1.56], [0, -1.66], [-0.04, -1.56], [-0.15, -1.72, -0.13, -1.91]], '#f2f4ff', '#6a6a88', 0.01);                // beard
    }), S, 0, hov + br);
    put(ctx, part('dom-crown', S, [-0.34, -0.62, 0.34, 0.06], c => { F(c, [[-0.2, -0.12], [-0.23, -0.43, 0, -0.43], [0.23, -0.43, 0.2, -0.12]], grad(c, -0.2, 0, 0.2, 0, ['#4a1060', '#7a2c98', '#3a0c50']), '#10062a', 0.01);
      for (const k of [-1, 1]) L(c, [[k*0.2, -0.13], [k*0.25, -0.45, 0, -0.43]], MET.gold[1], 0.055); L(c, [[0, -0.13], [0, -0.43]], MET.gold[2], 0.045);
      F(c, [[-0.22, 0], [-0.24, -0.15], [0.24, -0.15], [0.22, 0]], M(c, 'gold', -0.24, 0.24), '#3a2408');
      for (const [x, col] of [[-0.14, '#3a8aff'], [0, '#d81c30'], [0.14, '#3a8aff']]) O(c, x, -0.072, 0.033, 0.044, col, '#2a0a10', 0.008); for (const x of [-0.19, -0.096, 0, 0.096, 0.19]) O(c, x, -0.17, 0.024, 0.024, '#fff6c8', '#5a3a08', 0.006);
      O(c, 0, -0.47, 0.046, 0.046, M(c, 'gold', -0.05, 0.05), '#3a2408'); L(c, [[0, -0.5], [0, -0.6]], MET.gold[2], 0.03); L(c, [[-0.04, -0.56], [0.04, -0.56]], MET.gold[2], 0.028); }), S, 0, -2.14 + hov + br);
    eyes(ctx, S, -1.998 + hov + br, '210,180,255'); halo(ctx, S, -2.95 + hov + br, 0.3, 'rgba(255,225,130,0.9)');
    const rx = 0.74, ry = -1.08 + hov;
    put(ctx, part('dom-sceptre', S, [-0.46, -1.86, 0.46, 0.9], c => { L(c, [[0, 0.74], [0, -1.36]], '#3a2408', 0.09); L(c, [[0, 0.74], [0, -1.36]], MET.gold[3], 0.055); for (const y of [0.7, 0.12, -0.14, -1.2]) L(c, [[-0.062, y], [0.062, y]], MET.gold[2], 0.05);
      for (const k of [-1, 1]) for (let i = 3; i >= 0; i--) feather(c, k*0.06, -1.4 - i*0.035, k < 0 ? Math.PI - 0.05 + i*0.24 : 0.05 - i*0.24, 0.36 - i*0.028, 0.095, grad(c, 0, 0, 0.36, 0, ['#fff8dc', '#f6d88a', '#c8861c']), '#8a5a14');
      O(c, 0, -1.52, 0.145, 0.145, grad(c, -0.14, -0.08, 0.14, 0.08, T.orb), '#1a0a3a', 0.018); L(c, [[-0.145, -1.52], [0, -1.485, 0.145, -1.52]], MET.gold[3], 0.028); L(c, [[0, -1.68], [0, -1.82]], MET.gold[2], 0.036); L(c, [[-0.052, -1.76], [0.052, -1.76]], MET.gold[2], 0.032); F(c, [[-0.055, 0.74], [0.055, 0.74], [0, 0.86]], MET.gold[3], '#3a2408'); }), S, rx, ry, 0.07);
    const ox = rx + 0.106, oy = ry - 1.516; glow(ctx, S, ox, oy, 0.6, '190,150,255', 0.75 + Math.sin(time*6)*0.1);
    add(ctx, () => { ctx.strokeStyle = 'rgba(215,195,255,0.85)'; ctx.lineWidth = S*0.013; for (let i = 0; i < 3; i++) { const a = time*1.7 + i*TAU/3; ctx.beginPath(); ctx.moveTo(ox*S, oy*S); for (let k = 1; k <= 4; k++) { const r = k*0.078; ctx.lineTo((ox + Math.cos(a)*r + Math.sin(time*23 + k*5 + i)*0.035)*S, (oy + Math.sin(a)*r + Math.cos(time*19 + k*7 + i)*0.035)*S); } ctx.stroke(); } });
    put(ctx, part('dom-fist', S, [-0.12, -0.13, 0.12, 0.13], c => { O(c, 0, 0, 0.085, 0.095, '#ffffff', '#4a3a60', 0.014); for (const y of [-0.042, 0, 0.042]) L(c, [[-0.066, y], [0.066, y]], 'rgba(90,70,130,0.55)', 0.012); }), S, rx, ry);
    const gx = -0.74, gy = -1.26 + hov + Math.sin(time*1.6)*0.025; glow(ctx, S, gx, gy, 0.48, '255,215,120', 0.65);
    put(ctx, part('dom-globe', S, [-0.22, -0.36, 0.22, 0.22], c => { O(c, 0, 0, 0.18, 0.18, grad(c, -0.18, -0.1, 0.18, 0.1, T.globe), '#102050', 0.018); L(c, [[-0.18, 0], [0, 0.045, 0.18, 0]], MET.gold[1], 0.034); L(c, [[0, -0.18], [0.06, 0, 0, 0.18]], MET.gold[1], 0.026); L(c, [[0, -0.18], [0, -0.33]], MET.gold[2], 0.034); L(c, [[-0.06, -0.27], [0.06, -0.27]], MET.gold[2], 0.03); }), S, gx, gy);
    motes(ctx, S, time, '255,215,130', 16, 1.3, 2.8, 0.022, 0.13);
  };

  // ═══════════ Power — Warden of the Far Glade: a closed helm with a burning plume, a flaming glaive, the chain that binds ═══════════
  X.h_power = (ctx, S, time, v) => {
    const T = TINT.power, br = Math.sin(time*1.3)*0.012;
    ground(ctx, S, T.light, time*0.8, 1.3); glow(ctx, S, 0, -1.5, 1.8, T.light, 0.32);
    const w = wing(S, T.wing), fl = Math.sin(time*1.3)*0.045; pair(ctx, w, S, 0.26, -1.58 + br, -0.22 - fl, 0.92);
    put(ctx, part('pow-cape', S, [-0.85, -1.9, 0.85, 0.12], c => cape(c, T.cape[0], T.cape[1], '#e0ac3a', true)), S, Math.sin(time*1.4)*0.02, br);
    put(ctx, part('pow-body', S, [-0.9, -2.42, 0.9, 0.08], c => {
      legs(c, 'steel', 'bronze'); tassets(c, 'steel', 'bronze');
      for (const k of [-1, 1]) limb(c, [[k*0.48, -1.66], [k*0.74, -1.34], [k*0.68, -1.08]], 0.19, T.arm);
      cuirass(c, 'steel', 'bronze'); F(c, [[0, -1.68], [0.11, -1.51], [0, -1.27], [-0.11, -1.51]], T.gem, '#3a0800', 0.016);
      pauldron(c, -1, 'steel', 'bronze', true); pauldron(c, 1, 'steel', 'bronze', true);
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) feather(c, k*0.19, -2.04 + i*0.035, k < 0 ? Math.PI + 1.0 - i*0.24 : -1.0 + i*0.24, 0.4 - i*0.05, 0.09, grad(c, 0, 0, 0.4, 0, ['#ffffff', '#dfe8ff', '#7f9cf0']), '#5866a8');   // helm wings
      F(c, [[-0.2, -1.86], [-0.23, -2.16, 0, -2.23], [0.23, -2.16, 0.2, -1.86], [0.08, -1.77], [0, -1.73], [-0.08, -1.77]], M(c, 'steel', -0.23, 0.23), '#1c2448', 0.018);
      F(c, [[-0.17, -2.01], [-0.02, -1.965], [0.02, -1.965], [0.17, -2.01], [0.165, -1.945], [0.028, -1.9], [0.026, -1.8], [-0.026, -1.8], [-0.028, -1.9], [-0.165, -1.945]], '#180408', '#0a0204', 0.008);
      F(c, [[-0.215, -2.09], [0, -2.035, 0.215, -2.09], [0.2, -2.135], [0, -2.085, -0.2, -2.135]], M(c, 'bronze', -0.21, 0.21), '#3a1404', 0.01);
    }), S, 0, br);
    for (let i = 0; i < 11; i++) { const t = i/11, x = t*0.44 + Math.sin(time*7 + i)*0.028*t, y = -2.25 - Math.sin(t*2.7)*0.3 + t*0.14 + br; glow(ctx, S, x, y, 0.17*(1 - t*0.5), i % 2 ? '255,80,30' : '255,170,60', 0.95 - t*0.35); }
    eyes(ctx, S, -1.968 + br, '255,150,60');
    const gx = 0.7, gy = -1.06 + br, lean = 0.11;
    put(ctx, part('pow-glaive', S, [-0.3, -1.98, 0.3, 1.1], c => { L(c, [[0, 0.88], [0, -1.2]], '#1a0a04', 0.092); L(c, [[0, 0.88], [0, -1.2]], '#6a3420', 0.056); for (const y of [0.82, 0.18, -0.17, -1.12]) L(c, [[-0.068, y], [0.068, y]], MET.gold[2], 0.056);
      F(c, [[-0.065, -1.18], [-0.22, -1.42], [-0.08, -1.5], [0, -1.96], [0.17, -1.62, 0.18, -1.36], [0.065, -1.18]], M(c, 'steel', -0.22, 0.18), '#1c2448', 0.022); L(c, [[0, -1.22], [0.025, -1.76]], '#ff8a30', 0.032);
      F(c, [[-0.18, -1.21], [0.18, -1.21], [0.11, -1.11], [-0.11, -1.11]], M(c, 'gold', -0.18, 0.18), '#3a2408'); F(c, [[-0.065, 0.86], [0.065, 0.86], [0, 1.06]], M(c, 'steel', -0.065, 0.065), '#1c2448'); }, { light: 0 }), S, gx, gy, lean);
    for (let i = 0; i < 9; i++) { const u = 1.18 + i*0.1, x = gx + Math.sin(lean)*u + Math.sin(time*9 + i*2)*0.035, y = gy - Math.cos(lean)*u - Math.sin(time*6 + i)*0.025; glow(ctx, S, x, y, 0.25 - i*0.013, i % 2 ? '255,90,30' : '255,180,70', 0.5); }
    const fist = part('pow-fist', S, [-0.13, -0.14, 0.13, 0.14], c => { O(c, 0, 0, 0.1, 0.11, M(c, 'steel', -0.1, 0.1), '#1c2448', 0.016); for (const y of [-0.047, 0, 0.047]) L(c, [[-0.078, y], [0.078, y]], 'rgba(30,30,70,0.6)', 0.012); }); put(ctx, fist, S, gx, gy);
    // the chain that binds: from the left fist to the ground, then round its feet
    ctx.save(); const link = (x, y, i) => { ctx.beginPath(); ctx.ellipse(x*S, y*S, S*0.055, S*0.03, i % 2 ? 0.35 : 1.75, 0, TAU); ctx.strokeStyle = '#201e30'; ctx.lineWidth = S*0.042; ctx.stroke(); ctx.strokeStyle = '#c8cce0'; ctx.lineWidth = S*0.018; ctx.stroke(); };
    const sw = Math.sin(time*1.5)*0.07;
    for (let i = 0; i <= 17; i++) { const t = i/17; link(-0.68 - Math.sin(t*Math.PI)*0.24 + sw*Math.sin(t*Math.PI) - t*0.4, -1.0 + br*(1 - t) + t*1.02, i); }
    for (let i = 0; i < 20; i++) { const a = Math.PI*0.97 - i/20*Math.PI*1.05; link(Math.cos(a)*1.1, 0.03 + Math.sin(a)*0.2, i); }
    ctx.restore(); put(ctx, fist, S, -gx + 0.01, gy);
    motes(ctx, S, time, '255,140,50', 20, 1.2, 2.6, 0.024, 0.3);
  };

  Object.assign(R.bossBox, { h_principality: [2.1, 3.1], h_virtue: [2.1, 3.05], h_dominion: [2.1, 3.3], h_power: [2.4, 3.3] });
  R.HEAVEN_BOSSES.push(
    { id: 'h_principality', vi: 'Lãnh Thần · Người Hộ Làng', en: 'Principality · Warden of the Village', zone: 1, el: 'light', k: 1.0 },
    { id: 'h_virtue', vi: 'Dũng Thần · Người Giữ Rừng Bạc', en: 'Virtue · Keeper of the Silverwood', zone: 1, el: 'water', k: 1.05 },
    { id: 'h_dominion', vi: 'Quản Thần · Chủ Đền Đầu Tiên', en: 'Dominion · Lord of the First Temple', zone: 1, el: 'thunder', k: 1.2 },
    { id: 'h_power', vi: 'Quyền Thần · Kẻ Trấn Trảng Xa', en: 'Power · Warden of the Far Glade', zone: 1, el: 'fire', k: 1.05 });
})();
