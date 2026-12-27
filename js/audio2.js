// v2.17.0 Heaven soundscape: composed music per area, living ambience, footsteps and richer effects.
// Everything is synthesised here; a file in /audio still wins (bgm/heaven, bgm/heaven_<area>, sfx/<name>).
'use strict';
const HvSound = (() => {
  let K = null, ac = null, amb = null, fxBus = null, rev = null, nodes = null, nb = null, timer = null;
  const n2f = n => 440*Math.pow(2, (n - 69)/12), rnd = (a, b) => a + Math.random()*(b - a);
  function init(){
    if (K) return true; const k = AudioM.kit(); if (!k) return false; K = k; ac = k.ac; nb = k.noiseBuf;
    amb = ac.createGain(); amb.gain.value = 0.6; amb.connect(k.sfxBus); fxBus = ac.createGain(); fxBus.gain.value = 0.9; fxBus.connect(k.sfxBus);
    const conv = ac.createConvolver(), len = Math.floor(ac.sampleRate*1.8), buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random()*2 - 1)*Math.pow(1 - i/len, 3); }
    conv.buffer = buf; rev = ac.createGain(); rev.gain.value = 0.5; rev.connect(conv); const out = ac.createGain(); out.gain.value = 0.55; conv.connect(out); out.connect(k.sfxBus);
    timer = setInterval(tick, 90); return true; }

  // ---------- building blocks ----------
  function env(t, a, peak, h, r){ const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + h); g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + r); return g; }
  function filt(type, f, q){ const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; return x; }
  // one oscillator note. o = { a, h, r, v, lp, slide, det, vib, out: [nodes] }
  function osc(type, f, t, o){ const s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.slide) s.frequency.exponentialRampToValueAtTime(Math.max(20, f*o.slide), t + (o.a || 0.005) + (o.h || 0) + (o.r || 0.3)); if (o.det) s.detune.value = o.det;
    const end = t + (o.a || 0.005) + (o.h || 0) + (o.r || 0.3) + 0.05;
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.1; lg.gain.value = o.vib; l.connect(lg); lg.connect(s.detune); l.start(t); l.stop(end); }
    const g = env(t, o.a || 0.005, o.v, o.h || 0, o.r || 0.3); let x = s; if (o.lp) { const fl = filt('lowpass', o.lp); s.connect(fl); x = fl; } x.connect(g); o.out.forEach(n => g.connect(n)); s.start(t); s.stop(end); }
  function noise(t, o){ const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const f = filt(o.type || 'bandpass', o.f, o.q); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.a || 0.005) + (o.r || 0.2)); const g = env(t, o.a || 0.004, o.v, o.h || 0, o.r || 0.2); s.connect(f); f.connect(g); o.out.forEach(n => g.connect(n)); s.start(t, Math.random()*1.5); s.stop(t + (o.a || 0.004) + (o.h || 0) + (o.r || 0.2) + 0.05); }

  // ---------- instruments (music) ----------
  const M = () => [K.musicBus, K.revIn], ME = () => [K.musicBus, K.revIn, K.delayIn];
  const I = {
    harp: (f, t, d, v) => { osc('triangle', f, t, { r: 1.5, v, out: M(), lp: 3200 }); osc('sine', f*2, t, { r: 0.6, v: v*0.3, out: M() }); },
    celesta: (f, t, d, v) => { osc('sine', f*2, t, { r: 1.3, v: v*0.8, out: ME() }); osc('sine', f*8, t, { r: 0.25, v: v*0.1, out: M() }); },
    bell: (f, t, d, v) => { for (const [k, a, r] of [[1, 1, 3.2], [2, 0.4, 2], [2.76, 0.3, 1.3], [5.4, 0.1, 0.5]]) osc('sine', f*k, t, { a: 0.004, r, v: v*a, out: M() }); },
    flute: (f, t, d, v) => { osc('sine', f, t, { a: 0.09, h: Math.max(0.05, d - 0.15), r: 0.5, v, vib: 12, out: M() }); osc('triangle', f, t, { a: 0.12, h: Math.max(0.05, d - 0.2), r: 0.4, v: v*0.18, vib: 12, out: M() }); noise(t, { f: f*2, q: 6, a: 0.05, r: 0.2, v: v*0.12, out: M() }); },
    brass: (f, t, d, v) => { const a = ac.createOscillator(), b = ac.createOscillator(), fl = filt('lowpass', 420, 1), g = env(t, 0.09, v*0.55, Math.max(0.05, d - 0.15), 0.5); a.type = b.type = 'sawtooth'; a.frequency.value = b.frequency.value = f; a.detune.value = -6; b.detune.value = 6; fl.frequency.setValueAtTime(420, t); fl.frequency.linearRampToValueAtTime(2100, t + 0.18); fl.frequency.linearRampToValueAtTime(1100, t + d); a.connect(fl); b.connect(fl); fl.connect(g); M().forEach(n => g.connect(n)); a.start(t); b.start(t); a.stop(t + d + 0.7); b.stop(t + d + 0.7); },
    cello: (f, t, d, v) => { for (const det of [-7, 7]) osc('sawtooth', f, t, { a: 0.25, h: Math.max(0.05, d - 0.3), r: 0.8, v: v*0.4, det, vib: 9, lp: 1000, out: M() }); },
    choir: (f, t, d, v) => { const mix = ac.createGain(), a = filt('bandpass', 760, 3.5), b = filt('bandpass', 1180, 5), g = env(t, 1.1, v*2.4, Math.max(0.05, d - 1.1), 1.8); mix.connect(a); mix.connect(b); a.connect(g); b.connect(g); M().forEach(n => g.connect(n));
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = rnd(4.4, 5.4); lg.gain.value = 11; lfo.connect(lg); lfo.start(t); lfo.stop(t + d + 2);
      for (const det of [-9, 9]) { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = det; lg.connect(s.detune); s.connect(mix); s.start(t); s.stop(t + d + 2); } },
    strings: (f, t, d, v) => { for (const det of [-11, 0, 11]) osc('sawtooth', f, t, { a: 0.7, h: Math.max(0.05, d - 0.7), r: 1.2, v: v*0.34, det, lp: 1500, out: M() }); },
    organ: (f, t, d, v) => { for (const [k, a] of [[1, 1], [2, 0.45], [3, 0.25], [4, 0.14], [6, 0.06]]) osc('sine', f*k, t, { a: 0.25, h: Math.max(0.05, d - 0.3), r: 1, v: v*a, out: M() }); },
    pizz: (f, t, d, v) => { osc('sawtooth', f, t, { a: 0.004, r: 0.22, v: v*0.7, lp: 1500, out: M() }); },
    bass: (f, t, d, v) => { osc('sine', f, t, { a: 0.03, h: Math.max(0.05, d*0.5), r: 0.7, v, out: [K.musicBus] }); },
    timp: (f, t, d, v) => { osc('sine', f, t, { r: 0.9, v, slide: 0.62, out: M() }); noise(t, { type: 'lowpass', f: 240, r: 0.16, v: v*0.8, out: [K.musicBus] }); },
  };

  // ---------- songs ----------  chords: semitones from root, one per bar; melody: 8 eighths per bar (. = hold)
  const _ = null, bars = s => s.split('|').map(b => b.trim().split(/\s+/).map(x => x === '.' ? _ : +x));
  const SONGS = {
    hub:     { bpm: 66, root: 65, chords: [[0,4,7,11], [2,6,9,14], [-3,0,4,7], [4,7,11,14]], arp: ['harp', [0,1,2,3,4,3,2,1], 0.045], pad: ['choir', 0.02], mel: ['celesta', 0.05], bass: 0.1,
               melody: bars('12 . . . . . 11 . | 14 . . . . . . . | 12 . . . 9 . . . | 11 . . . . . . . | 16 . . . . . 14 . | 18 . . . 14 . . . | 16 . . . 12 . . . | 11 . . . . . . .') },
    city:    { bpm: 76, root: 62, chords: [[0,4,7], [7,11,14], [9,12,16], [5,9,12], [0,4,7], [7,11,14], [5,9,12], [7,11,14]], arp: ['harp', [0,1,2,3,2,1,2,1], 0.04], pad: ['strings', 0.03], mel: ['brass', 0.05], dbl: 'celesta', bass: 0.12, timp: [0], bellEvery: 8,
               melody: bars('12 . . . 16 . 14 12 | 11 . . . 7 . . . | 9 . 12 . 16 . 14 . | 12 . . . 9 . . . | 12 . 16 . 19 . . . | 19 . 16 . 14 . 11 . | 9 . 12 . 17 . 16 . | 14 . . . 11 . . .') },
    garden:  { bpm: 84, root: 67, chords: [[0,4,7], [5,9,12], [-3,0,4], [-5,-1,2]], arp: ['harp', [0,2,1,2,3,2,1,2], 0.045], pad: ['strings', 0.016], mel: ['flute', 0.06], bass: 0.09,
               melody: bars('7 . 9 12 . . 9 . | 9 . 7 . 4 . . . | 4 . 7 9 . . 12 . | 14 . . . . . . . | 16 . 14 12 . 9 . . | 12 . 9 . 7 . . . | 4 . 2 4 . 7 . . | 2 . . . . . . .') },
    ruin:    { bpm: 54, root: 57, chords: [[0,3,7], [-4,0,3], [-7,-4,0], [-5,-1,2]], arp: ['harp', [0,_,_,_,2,_,_,_], 0.03], pad: ['strings', 0.035], mel: ['cello', 0.075], bass: 0.11, timp: [0], timpBars: 2,
               melody: bars('12 . . . . . 15 . | 14 . . . 12 . . . | 8 . . . 12 . . . | 11 . . . . . . . | 12 . . . . . 19 . | 17 . . . 15 . . . | 14 . . . 12 . . . | 11 . . . . . . .') },
    library: { bpm: 62, root: 64, chords: [[0,3,7,14], [5,9,12,16], [9,12,15,19], [7,10,14,17]], arp: ['celesta', [0,2,1,3,2,1,3,2], 0.032], pad: ['choir', 0.014], mel: ['bell', 0.028], bass: 0.09,
               melody: bars('19 . . . . . . . | . . . . 17 . . . | 15 . . . . . . . | . . . . . . . . | 14 . . . . . . . | . . . . 12 . . . | 10 . . . 14 . . . | . . . . . . . .') },
    gate:    { bpm: 56, root: 58, chords: [[0,4,7], [5,9,12], [9,12,16], [7,11,14]], arp: ['harp', [0,1,2,3,4,3,2,1], 0.035], pad: ['choir', 0.034], organ: 0.022, mel: ['flute', 0.05], bass: 0.11,
               melody: bars('12 . . . 16 . . . | 17 . . . . . 14 . | 16 . . . 19 . . . | 18 . . . . . . . | 19 . . . 16 . . . | 21 . . . . . 17 . | 16 . . . 14 . . . | 14 . . . . . . .') },
    summit:  { bpm: 60, root: 50, chords: [[0,3,7], [-4,0,3], [-2,2,5], [-5,-1,2]], pad: ['choir', 0.036], organ: 0.038, mel: ['brass', 0.05], bass: 0.14, timp: [0,6], bellEvery: 4,
               melody: bars('12 . . . . . . . | 15 . . . 12 . . . | 17 . . . . . 14 . | 13 . . . . . . . | 19 . . . . . . . | 20 . . . 15 . . . | 17 . . . 14 . . . | 19 . . . . . . .') },
    /* v3.1.0 the first song of Heaven, slow and in a minor key, with one voice left */
    fallen:  { bpm: 48, root: 53, chords: [[0,3,7], [-4,0,3], [-7,-4,0], [-5,-2,2]], arp: ['harp', [0,_,_,_,_,2,_,_], 0.022], pad: ['choir', 0.024], mel: ['cello', 0.06], bass: 0.12, timp: [0], timpBars: 4, bellEvery: 8,
               melody: bars('12 . . . . . 10 . | 14 . . . . . . . | 12 . . . 8 . . . | 10 . . . . . . . | . . . . . . . . | 15 . . . . . 14 . | 12 . . . 8 . . . | 7 . . . . . . .') },
    fight:   { bpm: 112, root: 50, chords: [[0,3,7], [0,3,7], [-4,0,3], [-2,2,5]], ost: [0,0,1,0,2,0,1,0], pad: ['choir', 0.026], mel: ['brass', 0.055], bass: 0.13, timp: [0,3,6],
               melody: bars('12 . . . 15 . 14 . | 12 . . . . . . . | 17 . . . 15 . 12 . | 14 . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . .') },
    room:    { bpm: 60, root: 62, chords: [[0,4,7], [7,11,14], [9,12,16], [5,9,12]], arp: ['celesta', [0,_,1,_,2,_,1,_], 0.028], mel: ['celesta', 0.03], bass: 0.05,
               melody: bars('12 . . . 16 . 14 . | 11 . . . . . . . | 9 . 12 . 16 . . . | 12 . . . . . . .') } };

  let song = null, songKey = '', step = 0, nextT = 0;
  function musicTick(){
    const key = AudioM.key || ''; const name = key.startsWith('h_') && !AudioM.fileActive() ? key.slice(2) : '';
    if (name !== songKey) { songKey = name; song = SONGS[name] || null; step = 0; nextT = ac.currentTime + 0.25; }
    if (!song || K.muted() || K.vol.m <= 0.001) { nextT = ac.currentTime + 0.1; return; }
    const S = song, e = 60/S.bpm/2;
    if (nextT < ac.currentTime - 0.5) nextT = ac.currentTime + 0.05;   // the tab slept: don't replay what we missed
    while (nextT < ac.currentTime + 0.35) {
      const t = nextT, bar = Math.floor(step/8), i = step % 8, ch = S.chords[bar % S.chords.length];
      const tone = k => n2f(S.root + (k < ch.length ? ch[k] : ch[k - ch.length] + 12));
      if (i === 0) {
        if (S.pad) for (const k of ch.slice(0, 3)) I[S.pad[0]](n2f(S.root + k - (S.pad[0] === 'choir' ? 0 : 12)), t, e*8, S.pad[1]);
        if (S.organ) for (const k of ch.slice(0, 3)) I.organ(n2f(S.root + k - 12), t, e*8, S.organ);
        if (S.bass) I.bass(n2f(S.root + ch[0] - 24), t, e*7, S.bass);
        if (S.bellEvery && bar % S.bellEvery === 0) I.bell(n2f(S.root + ch[0] + 12), t, 1, 0.035);
      }
      if (S.arp) { const p = S.arp[1][i]; if (p !== null) I[S.arp[0]](tone(p), t, e, S.arp[2]*(i === 0 ? 1.25 : 1)*rnd(0.85, 1.1)); }
      if (S.ost) I.pizz(n2f(S.root + ch[S.ost[i] % ch.length] - 12), t, e, i % 4 ? 0.075 : 0.11);
      if (S.timp && S.timp.includes(i) && (!S.timpBars || bar % S.timpBars === 0)) I.timp(n2f(S.root - 24), t, 0.9, i ? 0.13 : 0.2);
      const mb = S.melody[bar % S.melody.length], m = mb[i];
      if (m !== null && m !== undefined) { let len = 1; for (let j = i + 1; j < 8 && mb[j] === null; j++) len++; I[S.mel[0]](n2f(S.root + m), t + rnd(0, 0.012), len*e, S.mel[1]); if (S.dbl && i === 0) I[S.dbl](n2f(S.root + m + 12), t, len*e, S.mel[1]*0.45); }
      nextT += e; step++;
    }
  }

  // ---------- ambience ----------
  const AREA = { fallen: { wind: 0.22, rumble: 0.1, ember: 0.6, thunder: 16 }, hub: { wind: 0.1 }, city: { wind: 0.07, bird: 6 }, garden: { wind: 0.05, bird: 1.8 }, ruin: { wind: 0.17, rumble: 0.07, ember: 0.5, thunder: 18 }, library: { wind: 0.025, hum: 0.05, page: 6, chime: 7 }, gate: { wind: 0.09, chime: 6, shimmer: 0.02 }, summit: { wind: 0.2, rumble: 0.09, shimmer: 0.026, chime: 8 }, room: { wind: 0, fire: 0.16 } };
  let S = null, gust = 1, ev = {};
  function loops(){ const mk = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const fl = filt(type, f, q), g = ac.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(amb); s.start(0, Math.random()); return { fl, g }; };
    const tones = list => { const g = ac.createGain(); g.gain.value = 0; g.connect(amb); for (const [f, v] of list) { const o = ac.createOscillator(), x = ac.createGain(); o.frequency.value = f; x.gain.value = v; o.connect(x); x.connect(g); o.start(); } return g; };
    nodes = { wind: mk('bandpass', 420, 0.7), whistle: mk('bandpass', 950, 9), water: mk('bandpass', 1300, 0.6), spray: mk('highpass', 3800, 0.5), rumble: mk('lowpass', 110, 0.7), hum: tones([[55, 1], [55.45, 1], [110.2, 0.25]]), shimmer: tones([[1046.5, 0.4], [1568, 0.3], [2093.7, 0.2], [1050, 0.4]]) }; }
  const set = (p, v, tc = 0.6) => p.setTargetAtTime(v, ac.currentTime, tc);
  function chirp(){ const t = ac.currentTime + 0.02, base = rnd(2400, 4200), n = 2 + Math.floor(Math.random()*4), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (pan.pan) pan.pan.value = rnd(-0.8, 0.8); pan.connect(amb); pan.connect(rev);
    for (let i = 0; i < n; i++) osc('sine', base*rnd(0.9, 1.15), t + i*rnd(0.07, 0.12), { a: 0.008, r: 0.07, v: rnd(0.025, 0.05), slide: Math.random() < 0.5 ? 1.35 : 0.75, out: [pan] }); }
  const chime = () => { const f = n2f([74, 77, 79, 81, 84, 86][Math.floor(Math.random()*6)]); I.bell(f, ac.currentTime + 0.02, 1, 0.012); };
  const cathedralBell = v => { const t = ac.currentTime + 0.02; for (let n = 0; n < 3; n++) for (const [k, a] of [[0.5, 0.7], [1, 1], [1.19, 0.6], [1.5, 0.35], [2, 0.5], [2.74, 0.25]]) osc('sine', 196*k, t + n*1.7, { a: 0.006, r: 3.6, v: 0.07*v*a, out: [amb, rev] }); };
  function every(name, sec, fn){ const now = ac.currentTime; if (!ev[name]) ev[name] = now + rnd(0.3, sec); else if (now >= ev[name]) { ev[name] = now + sec*rnd(0.55, 1.45); fn(); } }
  function ambienceTick(){
    if (!S && !nodes) return; if (!nodes) loops();
    const A = S ? AREA[S.area] || AREA.hub : {}, on = S && !K.muted() ? 1 : 0;
    gust += (rnd(0.5, 1.5) - gust)*0.08; const wind = on*((A.wind || 0) + (S && S.bridge ? 0.14 : 0))*gust*(S && S.fight ? 0.4 : 1);
    set(nodes.wind.g.gain, wind, 0.8); set(nodes.wind.fl.frequency, 300 + gust*260, 1.2); set(nodes.whistle.g.gain, wind*wind*0.5, 1); set(nodes.whistle.fl.frequency, 700 + gust*500, 1.5);
    const w = on ? (S.water || 0)*(S.fight ? 0.3 : 1) : 0;   /* S is null once you have left Heaven */ set(nodes.water.g.gain, w*0.2*rnd(0.85, 1.15), 0.12); set(nodes.spray.g.gain, w*0.07*rnd(0.7, 1.3), 0.08);
    set(nodes.rumble.g.gain, on*(A.rumble || 0)*2.2*gust, 1.5); set(nodes.hum.gain, on*(A.hum || 0), 1.5); set(nodes.shimmer.gain, on*(A.shimmer || 0)*(0.6 + 0.4*Math.sin(ac.currentTime*0.7)), 0.5);
    if (!on || S.fight) return;
    if (A.bird) every('bird', A.bird, chirp);
    if (A.chime) every('chime', A.chime, chime);
    if (S.area === 'city' && S.bell > 0.05) every('bell', 24, () => cathedralBell(S.bell));
    if (A.page) every('page', A.page, () => { const t = ac.currentTime; for (let i = 0; i < 4; i++) noise(t + i*rnd(0.05, 0.09), { f: rnd(2500, 5000), q: 1.5, a: 0.02, r: 0.07, v: 0.05, out: [amb, rev] }); });
    if (A.thunder) every('thunder', A.thunder, () => { const t = ac.currentTime; noise(t, { type: 'lowpass', f: 420, to: 60, a: 0.15, r: 2.8, v: 0.3, out: [amb, rev] }); });
    if (A.ember) every('ember', A.ember, () => noise(ac.currentTime, { f: rnd(1500, 4000), q: 3, r: 0.03, v: rnd(0.02, 0.06), out: [amb] }));
    if (A.fire) { if (Math.random() < 0.55) noise(ac.currentTime + rnd(0, 0.09), { f: rnd(900, 3200), q: 2.5, r: rnd(0.012, 0.05), v: rnd(0.03, A.fire), out: [amb] }); every('flame', 0.5, () => noise(ac.currentTime, { type: 'lowpass', f: 320, a: 0.2, r: 0.5, v: 0.09, out: [amb] })); }
  }
  function tick(){ if (!ac || ac.state !== 'running') return; musicTick(); ambienceTick(); }

  // ---------- footsteps ----------
  let stepT = 0, foot = 0;
  function walk(surface){ if (!init() || K.muted()) return; const t = ac.currentTime; if (t < stepT) return; stepT = t + 0.31; foot ^= 1; const k = foot ? 1.08 : 0.94, out = [amb];
    if (surface === 'grass') { noise(t, { f: 1900*k, q: 0.8, a: 0.015, r: 0.09, v: 0.07, out }); }
    else if (surface === 'cloud') { noise(t, { type: 'lowpass', f: 900*k, a: 0.02, r: 0.1, v: 0.08, out }); }
    else if (surface === 'wood') { osc('triangle', 190*k, t, { r: 0.09, v: 0.09, slide: 0.6, out }); noise(t, { f: 900, q: 2, r: 0.035, v: 0.05, out }); }
    else { noise(t, { f: 2600*k, q: 1.6, r: 0.035, v: 0.06, out }); osc('sine', 120*k, t, { r: 0.07, v: 0.1, slide: 0.55, out }); } }

  // ---------- effects ----------
  const F = () => [fxBus], FR = () => [fxBus, rev];
  const chordFx = (notes, t, gap, inst) => notes.forEach((n, i) => inst(n2f(n), t + i*gap));
  const ping = (f, t, v = 0.07, r = 0.9) => { osc('sine', f, t, { r, v, out: FR() }); osc('sine', f*2.01, t, { r: r*0.5, v: v*0.35, out: FR() }); };
  const horn = (f, t, d, v = 0.06) => { for (const det of [-7, 7]) osc('sawtooth', f, t, { a: 0.04, h: d, r: 0.5, v: v*0.6, det, lp: 1900, out: FR() }); };
  const boom = (t, v = 0.3) => { osc('sine', 110, t, { r: 0.7, v, slide: 0.32, out: FR() }); noise(t, { type: 'lowpass', f: 700, to: 80, r: 0.6, v: v*0.8, out: FR() }); };
  const ELEM = {
    fire: t => { noise(t, { f: 900, to: 3400, q: 0.9, a: 0.02, r: 0.22, v: 0.16, out: FR() }); noise(t + 0.06, { type: 'lowpass', f: 500, r: 0.25, v: 0.1, out: F() }); },
    water: t => { for (let i = 0; i < 3; i++) osc('sine', 420 + i*170, t + i*0.035, { r: 0.12, v: 0.06, slide: 2.1, out: FR() }); noise(t, { type: 'highpass', f: 3000, r: 0.18, v: 0.05, out: F() }); },
    thunder: t => { osc('square', 1500, t, { r: 0.09, v: 0.035, slide: 0.12, out: F() }); for (let i = 0; i < 4; i++) noise(t + i*0.028, { type: 'highpass', f: 2600, r: 0.025, v: 0.13, out: FR() }); },
    light: t => { ping(1568, t, 0.045, 0.5); ping(2349, t + 0.04, 0.03, 0.45); },
    dark: t => { osc('sawtooth', 240, t, { r: 0.3, v: 0.08, slide: 0.25, lp: 900, out: FR() }); noise(t, { f: 300, to: 90, q: 2, a: 0.05, r: 0.3, v: 0.14, out: F() }); } };
  const FX = {
    hit: (t, el, crit) => { const p = rnd(0.9, 1.12); osc('sine', 165*p, t, { r: 0.13, v: 0.22, slide: 0.35, out: F() }); noise(t, { f: 2100*p, q: 0.9, r: 0.05, v: 0.14, out: F() }); if (ELEM[el]) ELEM[el](t); else osc('triangle', 780*p, t, { r: 0.07, v: 0.04, slide: 0.6, out: F() });
      if (crit) { boom(t, 0.18); ping(1760*p, t + 0.015, 0.05, 0.35); ping(2637*p, t + 0.05, 0.03, 0.3); } },
    hurt: t => { osc('sine', 105, t, { r: 0.22, v: 0.26, slide: 0.4, out: F() }); noise(t, { type: 'lowpass', f: 900, to: 200, r: 0.16, v: 0.2, out: F() }); osc('sawtooth', 150, t, { r: 0.12, v: 0.05, slide: 0.55, lp: 800, out: F() }); },
    lvl: t => chordFx([72, 76, 79, 84], t, 0.055, (f, at) => ping(f, at, 0.06, 0.6)),
    title: t => { chordFx([60, 64, 67], t, 0.11, (f, at) => horn(f, at, 0.14)); horn(n2f(72), t + 0.34, 0.6, 0.08); horn(n2f(67), t + 0.34, 0.6, 0.05); boom(t + 0.34, 0.2); chordFx([84, 88, 91], t + 0.4, 0.07, (f, at) => ping(f, at, 0.04, 1.2)); },
    beat: t => { boom(t, 0.4); boom(t + 0.2, 0.3); noise(t + 0.2, { f: 1400, q: 0.7, r: 0.12, v: 0.08, out: FR() }); },
    win: t => { chordFx([67, 72, 76], t, 0.13, (f, at) => horn(f, at, 0.1)); for (const n of [72, 76, 79]) horn(n2f(n), t + 0.42, 0.75, 0.05); boom(t + 0.42, 0.18); chordFx([84, 88, 91, 96], t + 0.5, 0.09, (f, at) => ping(f, at, 0.035, 1.3)); },
    lose: t => { chordFx([62, 58, 55, 50], t, 0.22, (f, at) => osc('sawtooth', f, at, { a: 0.06, h: 0.12, r: 0.7, v: 0.05, lp: 900, out: FR() })); boom(t + 0.66, 0.2); },
    transform: t => { noise(t, { f: 200, to: 5200, q: 2.5, a: 0.55, r: 0.2, v: 0.16, out: FR() }); osc('sawtooth', 70, t, { a: 0.5, r: 0.3, v: 0.09, slide: 3.4, lp: 1400, out: F() }); boom(t + 0.62, 0.42); chordFx([76, 83, 88], t + 0.64, 0.03, (f, at) => ping(f, at, 0.03, 1.4)); },
    find: t => chordFx([81, 85, 88, 93], t, 0.07, (f, at) => ping(f, at, 0.05, 0.8)),
    event: t => chordFx([76, 79, 83, 86, 88, 91], t, 0.075, (f, at) => ping(f, at, 0.045, 0.9)),
    rebirth: t => { chordFx([48, 55, 60, 64, 67, 72], t, 0.09, (f, at) => horn(f, at, 0.7, 0.035)); chordFx([72, 76, 79, 84, 88, 91], t + 0.45, 0.1, (f, at) => ping(f, at, 0.045, 1.6)); boom(t + 0.55, 0.3); },
    /* v2.29 the Seraphim's fall: a deep toll, a breath drawn backwards, a far choir, links of chain, a few notes that do not quite resolve */
    roads: t => { const toll = (at, f, v) => { for (const [k, a, r] of [[1, 1, 4.8], [2.01, 0.5, 3.4], [2.76, 0.32, 2.4], [4.07, 0.14, 1.3]]) osc('sine', f*k, at, { a: 0.006, r, v: v*a, out: FR() }); };
      noise(t, { f: 260, to: 2600, q: 5, a: 1.3, r: 0.12, v: 0.11, out: FR() }); toll(t + 1.35, n2f(38), 0.2); boom(t + 1.35, 0.16);
      for (const [n, det] of [[50, -8], [62, 6], [69, -6], [76, 9]]) osc('sawtooth', n2f(n), t + 1.5, { a: 1.3, h: 1.2, r: 2.6, v: 0.016, det, lp: 1100, vib: 8, out: FR() });
      for (let i = 0; i < 9; i++) { const at = t + 1.75 + i*0.085 + Math.random()*0.04; noise(at, { type: 'highpass', f: 4200, r: 0.03, v: 0.05 - i*0.004, out: FR() }); osc('square', rnd(2300, 4100), at, { r: 0.05, v: 0.012, out: FR() }); }
      [[86, 2.6], [92, 3.15], [81, 3.75], [93, 4.5]].forEach(([n, at]) => ping(n2f(n), t + at, 0.035, 2.2)); toll(t + 4.6, n2f(45), 0.085); },
    /* v2.42 the wheel of the wood: stone grinding over stone, then the light that answers */
    woodDay: t => { noise(t, { f: 190, q: 3, a: 0.35, r: 1.1, v: 0.13, out: FR() }); osc('sine', 72, t, { a: 0.2, r: 1.4, v: 0.14, slide: 1.25, out: FR() }); for (let i = 0; i < 7; i++) noise(t + i*0.16, { f: 900, q: 6, a: 0.003, r: 0.05, v: 0.07, out: FR() }); [60, 64, 67, 72, 76, 79].forEach((n, i) => ping(n2f(n + 12), t + 1.3 + i*0.11, 0.04, 1.6)); },
    woodNight: t => { noise(t, { f: 190, q: 3, a: 0.35, r: 1.1, v: 0.13, out: FR() }); osc('sine', 90, t, { a: 0.2, r: 1.4, v: 0.14, slide: 0.7, out: FR() }); for (let i = 0; i < 7; i++) noise(t + i*0.16, { f: 700, q: 6, a: 0.003, r: 0.05, v: 0.07, out: FR() }); [84, 79, 75, 72, 68].forEach((n, i) => ping(n2f(n), t + 1.3 + i*0.16, 0.04, 2.2)); osc('sine', n2f(45), t + 1.5, { a: 0.8, r: 2, v: 0.06, out: FR() }); },
    /* v2.42 someone above the last cloud is angry: two bells that do not agree, a low choir a tritone apart, thunder, and one thin high note that stays */
    wrath: t => { const bell = (at, f, v) => { for (const [k, a, r] of [[1, 1, 5], [1.19, 0.55, 4], [2.76, 0.34, 2.6], [4.07, 0.18, 1.4]]) osc('sine', f*k, at, { a: 0.006, r, v: v*a, out: FR() }); };
      noise(t, { f: 90, to: 1500, q: 3, a: 1.2, r: 0.2, v: 0.16, out: FR() }); boom(t + 1.2, 0.34); bell(t + 1.2, n2f(36), 0.2); bell(t + 2.5, n2f(42), 0.14);
      for (const [n, det] of [[36, -10], [42, 8], [48, -5], [54, 11]]) osc('sawtooth', n2f(n), t + 1.3, { a: 0.9, h: 2, r: 3, v: 0.026, det, lp: 700, vib: 9, out: FR() });
      for (const [at, f, r] of [[2.0, 240, 0.9], [3.3, 150, 1.4], [4.4, 100, 1.8]]) noise(t + at, { type: 'lowpass', f, a: 0.02, r, v: 0.2, out: FR() });
      osc('sine', n2f(97), t + 3.2, { a: 1.4, h: 0.8, r: 2.4, v: 0.012, vib: 6, out: FR() }); bell(t + 5, n2f(30), 0.16); },
    /* v3.0.12 the goddess: fine cracks running through porcelain; then it breaks, and what is under it breathes out */
    maskCrack: t => { for (let i = 0; i < 9; i++) { const at = t + i*0.075 + Math.random()*0.04; noise(at, { type: 'highpass', f: 3000 + i*260, a: 0.001, r: 0.03, v: 0.05 + i*0.007, out: FR() }); osc('triangle', rnd(1700, 3300), at, { r: 0.05, v: 0.03, out: FR() }); } osc('sine', n2f(81), t, { a: 0.6, r: 0.4, v: 0.022, vib: 9, out: FR() }); },
    maskBreak: t => { noise(t, { type: 'highpass', f: 2600, a: 0.001, r: 0.42, v: 0.2, out: FR() }); for (let i = 0; i < 16; i++) { const at = t + i*0.04 + Math.random()*0.05; ping(rnd(1500, 4600), at, 0.05*(1 - i/20), 0.5); } boom(t, 0.42); osc('sawtooth', 58, t + 0.1, { a: 0.5, h: 0.5, r: 1.8, v: 0.075, slide: 0.7, lp: 520, out: FR() }); for (const [n, det] of [[45, -8], [51, 7], [57, -5]]) osc('sawtooth', n2f(n), t + 0.35, { a: 0.7, h: 0.5, r: 2, v: 0.02, det, lp: 900, vib: 8, out: FR() }); noise(t + 0.3, { f: 240, q: 2, a: 0.8, r: 1.3, v: 0.12, out: FR() }); },
    chains: t => { for (let i = 0; i < 10; i++) { const at = t + i*0.038 + Math.random()*0.02; noise(at, { type: 'highpass', f: 3600, r: 0.035, v: 0.12, out: FR() }); osc('square', rnd(1500, 3400), at, { r: 0.07, v: 0.028, out: FR() }); }
      osc('sine', 82, t + 0.3, { r: 0.8, v: 0.24, slide: 0.55, out: FR() }); ping(n2f(75), t + 0.32, 0.04, 1.2); ping(n2f(81), t + 0.32, 0.03, 1.2); },
    heal: t => chordFx([72, 79, 84], t, 0.07, (f, at) => osc('sine', f, at, { a: 0.05, r: 0.5, v: 0.045, slide: 1.02, out: FR() })),
    ui: t => { osc('sine', 880, t, { r: 0.05, v: 0.045, slide: 1.3, out: F() }); },
    libKey: t => { [[0, 69, 0.075], [0.55, 76, 0.06], [1.15, 72, 0.055], [1.9, 83, 0.04], [2.0, 71, 0.05]].forEach(([d, n, v]) => ping(n2f(n), t + d, v, 2.6)); osc('sine', 55, t, { a: 0.7, r: 3.2, v: 0.12, out: FR() }); osc('sine', 82.6, t + 0.4, { a: 0.9, r: 2.8, v: 0.06, out: FR() }); noise(t + 0.2, { f: 5200, q: 6, a: 0.8, r: 1.6, v: 0.018, out: FR() }); },
    libOpen: t => { osc('sine', 62, t, { a: 0.1, r: 1.6, v: 0.2, slide: 0.7, out: FR() }); noise(t, { f: 380, q: 2, a: 0.2, r: 1.1, v: 0.1, out: FR() }); [64, 71, 76, 83].forEach((n, i) => ping(n2f(n), t + 0.35 + i*0.13, 0.045, 1.8)); },
    libSeal: t => { [69, 76, 81, 88].forEach((n, i) => ping(n2f(n), t + i*0.09, 0.06, 2.2)); osc('sine', 110, t, { a: 0.05, r: 1.4, v: 0.1, out: FR() }); },
    libBridge: t => { for (let i = 0; i < 14; i++) noise(t + i*0.11, { type: 'highpass', f: 2200 + i*180, a: 0.004, r: 0.09, v: 0.05, out: FR() }); [50, 57, 62, 66, 69].forEach((n, i) => osc('sine', n2f(n), t + 0.3 + i*0.22, { a: 0.3, r: 2.2, v: 0.055, out: FR() })); boom(t + 1.7, 0.16); },
    libBlank: t => { noise(t, { f: 6000, to: 900, q: 5, a: 1.1, r: 0.7, v: 0.05, out: FR() }); [88, 84, 91].forEach((n, i) => ping(n2f(n), t + 1.1 + i*0.5, 0.035, 2.8)); osc('sine', 41, t, { a: 1.2, r: 2.6, v: 0.14, out: FR() }); },
    libAppear: t => { boom(t, 0.34); osc('sawtooth', 55, t, { a: 0.9, h: 0.6, r: 2.4, v: 0.07, lp: 500, out: FR() }); osc('sine', 77.8, t + 0.2, { a: 1.2, r: 2.6, v: 0.09, out: FR() }); noise(t, { type: 'highpass', f: 4200, a: 0.01, r: 2.2, v: 0.035, out: FR() }); [63, 62, 58, 51].forEach((n, i) => ping(n2f(n), t + 0.8 + i*0.55, 0.05, 2.4)); },
    lock: t => { osc('square', 330, t, { r: 0.07, v: 0.07, slide: 0.55, lp: 1700, out: FR() }); noise(t + 0.09, { f: 2700, q: 9, a: 0.002, r: 0.09, v: 0.1, out: FR() }); osc('square', 170, t + 0.11, { r: 0.14, v: 0.09, slide: 0.5, lp: 1100, out: FR() }); },
    door: t => { osc('triangle', 130, t, { r: 0.18, v: 0.14, slide: 0.6, out: FR() }); noise(t, { f: 620, q: 3, a: 0.05, r: 0.25, v: 0.07, out: FR() }); osc('sine', 90, t + 0.22, { r: 0.15, v: 0.16, slide: 0.5, out: FR() }); } };
  const last = {}, GAP = { hit: 0.05, hurt: 0.09, heal: 0.25, transform: 0.3, ui: 0.04 };   // bursts would only be noise
  function fx(name, a, b){ if (!init() || K.muted() || !FX[name]) return; const t = ac.currentTime + 0.01; if (GAP[name]) { if (t - (last[name] || 0) < GAP[name]) return; last[name] = t; } FX[name](t, a, b); }

  return { fx, walk, scene(s){ S = s; if (s) init(); }, get area(){ return S && S.area; }, SONGS };
})();
