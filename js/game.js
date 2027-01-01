// GodK Bá Khí v1.0 — main game
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const mm = $('minimap'), mctx = mm.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  let sharp = 1, pfT = 0, pfN = 0, pfSlow = 0;   /* v2.22 */
  function autoSharp(ms){ if (R.lite || document.hidden || ms > 250) return; pfT += ms; pfN++; if (pfT < 2500) return; const avg = pfT/pfN; pfT = pfN = 0; pfSlow = avg > Math.max(28, 1250/fpsCap()) ? pfSlow + 1 : 0; /* v3.0.6 a chosen limit is not slowness */
    if (pfSlow >= 2 && DPR > 1.01) { pfSlow = 0; sharp *= 0.8; resize(); } }   /* under ~35 fps for 5s: draw a bit less sharp, never below screen size 1x */
  function resize(){ const d = Math.min(2, window.devicePixelRatio || 1); DPR = Math.max(Math.min(1, d), d*sharp); W = innerWidth; H = innerHeight; if (R.lite) DPR = Math.min(1, d, Math.max(0.5, Math.sqrt(R.litePx/(W*H))));   /* v3.0.5 super low */ cv.width = W*DPR; cv.height = H*DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  addEventListener('resize', resize); resize();

  // ---------------- Save ----------------
  const uid = () => 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const DEF = () => ({ v: 1, id: uid(), name: '', lang: (navigator.language||'').startsWith('vi') ? 'vi' : 'en', L: 1, xp: 0, t: 1, R: 0, E: 0, best: 1, stelae: [], wells: [], pvpW: 0, muted: false, vol: { m: 0.5, s: 0.8, a: 0.5 }, roamCD: {}, stats: {}, as: 'realm', sk: 'classic', nk: 'none', unlocks: [], pvpCD: 0, playSec: 0, marks: 0, riftCD: {}, riftSeen: [], buffUntil: 0, buffEv: -1, tv: 2, shards: 0, mirrorCD: 0, bestiary: {}, sanct: {}, sanctCD: {}, sanctMode: 'normal', gear: { slots: { weapon: null, armor: null, charm: null }, inv: [] }, passives: [], nm: {}, xeno: { lv: 0, xp: 0 }, xs: 0, xcd: {}, xenoOpen: 0, eLog: [], trans: 0, transRate: 0, Ef: 0, catchupFx: false }); // v1.11: gear/passives reserved (features off)
  let S;
  function migrate(o){ // v1.5 inserted 50 titles: convert old title numbers (saves without tv:2)
    if (o && !o.tv) { if (typeof o.t === 'number') o.t = OT(o.t); if (typeof o.best === 'number') o.best = OT(o.best); o.tv = 2; } return o; }
  /* v3.0.5 Graphics: 0 full · 1 low · 2 super low (js/lite.js) */
  const gfx = () => +S.fxLow || 0, gfxSync = () => { R.lowFx = !!S.fxLow; const on = gfx() === 2; if (on !== !!R.lite) { R.setLite(on, ctx); resize(); } };
  /* v3.0.6 frame limit (Super low keeps its own, 30 unless changed), FPS counter, one hint for a slow device */
  const FPS_STEPS = [30, 60, 90, 120, 999], fpsKey = () => gfx() === 2 ? 'fpsL' : 'fps', fpsCap = () => FPS_STEPS.includes(S[fpsKey()]) ? S[fpsKey()] : gfx() === 2 ? 30 : 999;   /* 999: as fast as the screen */
  let fDue = 0, fT = 0, fN = 0, slT = 0, slN = 0, slBad = 0, slRow = 0;
  function tooEarly(now){ const c = fpsCap(); if (c > 500) return false; const st = 1000/c, off = now - fDue; if (off < -1.2) return true; fDue = off <= 1.2 || off > st ? now + st : fDue + st; return false; }   /* locks onto the screen when it can, else keeps the average */
  function fpsShow(){ const el = $('fps'); el.style.display = S.fpsOn ? 'block' : 'none'; if (!S.fpsOn) el.textContent = ''; fT = 0; }
  function fpsTick(now){ if (!S.fpsOn) return; if (!fT || now - fT > 3000) { fT = now; fN = 0; return; } fN++; if (now - fT >= 500) { $('fps').textContent = Math.round(fN*1000/(now - fT)) + ' FPS'; fT = now; fN = 0; } }
  function slowWatch(ms){ if (S.slowTip || R.lite || scene === 'lobby' || ms > 3000) { slT = slN = slBad = slRow = 0; return; }
    slT += ms; slN++; if (ms > 40) slBad++; if (slT >= 3000) { slRow = slBad > slN*0.6 ? slRow + 1 : 0; slT = slN = slBad = 0; }
    if (slRow >= (DPR > 1.01 ? 10 : 4) && scene === 'world' && !fly && $('modal').style.display !== 'flex') { S.slowTip = 1; save(); toast(T('slowTip'), 10000); } }   /* under 25 fps for 12 s: autoSharp gets its chance first */
  function load(){ try { const o = migrate(JSON.parse(localStorage.getItem(SAVE_KEY))); S = Object.assign(DEF(), o || {}); } catch(e) { S = DEF(); } towerReset251(); refund27(); cyc2103(); reb2105(); xeno2108(); conq2421(); if (S.wingHQ) hidWing(0); wing313(); }
  /* v3.1.3 everyone who already has wings may trade their pair once (sw). A first choice still open (t) stays that one choice; an unused trade never adds up */
  function wing313(){ if (S.mig313) return; S.mig313 = 1; delete S.mig311; delete S.mig312; const W = S.wing; if (!W) return; delete W.x; if (!W.t) W.sw = 1; }
  /* v2.42.1 a zone boss felled before it counted still conquers its zone */
  function conq2421(){ const e = (S.hv && S.hv.ever) || {}; for (const id in e) { const D = HV_BOSS[id], z = D && (D.final || D.conq); if (z && !(S.hvnZC || {})[z]) { S.hvnZC = S.hvnZC || {}; S.hvnZC[z] = 1; S.hvnConq = Object.keys(S.hvnZC).filter(z => z !== '6').length; /* v2.44 the hidden one never counts for the stair */ } } }
  function xeno2108(){ const X = S.xeno; if (!X) return; if (X.lv > XENO_LV_MAX) { S.comp = S.comp || {}; S.comp.xeno2108 = X.lv; X.lv = XENO_LV_MAX; S.xenoCapMsg = 1; } if (X.lv >= XENO_LV_MAX) X.xp = 0;
    if ((S.comp || {}).xeno2108 > XENO_LV_MAX && !S.comp.xenoE) { S.comp.xenoE = 1; const old = S.comp.xeno2108, E0 = S.E || 0, tgt = xenoCompE(E0, old); if (E0 < tgt) { S.comp.xenoEold = E0; S.E = Math.round(tgt); S.xenoCapMsg = 1; } } } // v2.10.11 compensation // v2.10.8: Xeno level capped at 60 (player decision; old level kept in S.comp)
  function reb2105(){ const H = S.hell; if (!H || S.mig2105) return; S.mig2105 = 1; H.cyc = H.cyc || 0; H.dead = {}; } // v2.10.5: old cycle strength removed; every boss alive again
  function cyc2103(){ const H = S.hell; if (!H || S.mig2103) return; S.mig2103 = 1; H.cycTop = Math.min(HELL_REB.max, Math.max(H.cycTop || 0, H.cyc || 0, H.cl >= HELL_REB.needCl ? 1 : 0)); H.cyc = Math.min(H.cyc || 0, HELL_REB.max); } // old saves: keep reached cycle, clamp to 5
  function refund27(){ if (S.mig27) return; S.mig27 = 1; // v2.7: over-125 players → floor-125 standard Essence + 5 h of Hell farming as Dust (old values kept in S.comp)
    if (S.comp && S.E > REFUND_E) { S.comp.E27 = S.E; S.E = REFUND_E; hellS().dust += REFUND_DUST; S.refundMsg = 1; } }
  const hornLv = () => S.hornOff || !S.hell || !S.hell.cl ? 0 : Math.min(11, S.hell.cl + (S.hell.avici ? 1 : 0)); // v2.10 horns grow with every Hall
  const tailOn = () => !S.tailOff && !!(S.hell && S.hell.avici);
  const petsUnlocked = () => !!(S.hell && Object.keys(S.hell.pets || {}).length);
  function hellS(){ return (S.hell = S.hell || { enc: 0, cl: 0, dust: 0, souls: {}, pets: {}, pet: null, kills: 0 }); }
  function towerReset251(){ // v2.5.1: everyone above floor 125 returns to 125 (once). The old numbers are kept in S.comp for the pet-era compensation.
    if (!S.mig26) { S.mig26 = 1; // v2.6: 'World 1: Game Breaker' for anyone who cleared floor 125 before v2.6 + Essence compensation for the Transcendence cut
      if (S.queenDown || S.best >= MAX_TITLE + QUEEN_FLOOR) S.gb26 = 1;
      const raw = S.trans ? (S.transRate || 0) : 0, lost = raw - transEff(S); if (lost > 0) { const e = Math.round(COMP_HOURS*lost); S.E += e; S.compE = e; S.compMsg = 1; } }
    if (S.mig251) return; S.mig251 = 1; const top = MAX_TITLE + QUEEN_FLOOR; // 425 = floor 125 cleared
    if (S.t > top || S.best > top) { S.comp = { t: S.t, best: S.best, L: S.L, R: S.R, E: S.E, rate: S.transRate || 0, at: Net.now() };
      S.t = Math.min(S.t, S.queenDown ? top : top - 1); S.best = Math.min(S.best, top); S.L = Math.min(S.L, F.levelCap(S.t)); S.xp = 0; S.towerResetMsg = 1; } }
  function save(){ try { markPos(); } catch(e){} try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch(e){} }   /* v2.44.1 the first saves run before the world exists: no place to note yet */
  load(); gfxSync(); fpsShow();
  // v1.8 bestiary backfill: bosses of every gate you already passed count as encountered
  (() => { S.bestiary = S.bestiary || {}; if (S.bfill) return; for (let g = 1; g < Math.min(S.best, MAX_TITLE + 60); g++) { const id = bossFor(g).id; S.bestiary[id] = S.bestiary[id] || { k: 0, w: g >= MAX_TITLE ? 'tower' : 'gate' }; } S.bfill = 1; })();
  save();
  const T = k => (I18N[S.lang] || I18N.en)[k] || k;
  const tn = t => titleName(t, S.lang);
  const htOf = p => Math.max(0, Math.min(HV_TITLES.length, (p && p.ht) | 0));                 // another player's Heaven title rank
  const hvTitle = r => HV_TITLES[r - 1][S.lang === 'vi' ? 1 : 0];
  const hvMark = (r, tag, cls) => `<${tag} class="hvT ${cls || ''}" style="--a:${HV_TITLES[r - 1][2]};--b:${HV_TITLES[r - 1][3]}">✦ ${esc(hvTitle(r))} ✦</${tag}>`;
  const myHv = () => { const r = hvRank(S); return { ht: r, hl: r ? Math.floor((S.hv && S.hv.lv) || 1) : 0 }; };

  // ---------------- Audio (v1.2: js/audio.js) ----------------
  function ac(){ const a = AudioM.ensure(); AudioM.setMuted(S.muted); AudioM.setVol(S.vol); return a; }
  const tone = (...a) => AudioM.tone(...a);
  const snd = (name, synth) => () => { if (!AudioM.sfx(name)) synth(); };
  const synth = (name, ...a) => HvSound.fx(name, ...a); /* v2.17.0 layered effects (audio2.js) */
  const sfx = {
    lvl: snd('levelup', () => synth('lvl')), title: snd('title', () => synth('title')),
    hit: (el, crit) => { if (!AudioM.sfx('hit')) synth('hit', el, crit); }, hurt: snd('hurt', () => synth('hurt')),
    beat(){ synth('beat'); }, win: snd('win', () => synth('win')), lose: snd('lose', () => synth('lose')), transform: snd('transform', () => synth('transform')),
    find: snd('find', () => synth('find')), roads: snd('roads', () => synth('roads')), chains: snd('chains', () => synth('chains')), wrath: snd('wrath', () => synth('wrath')), event: snd('event', () => synth('event')), rebirth: snd('rebirth', () => synth('rebirth')),
  };
  addEventListener('keydown', () => ac(), { once: true }); addEventListener('pointerdown', () => ac(), { once: true });
  addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) synth('ui'); });

  // ---------------- World ----------------
  const DECOR = R.genDecor();
  const GATE = { x: 0, y: -260 };
  const WELLS = [ [2100, 1700], [-2600, 900], [900, -2900], [-1500, -2400], [3300, -600] ];
  const STELAE = (() => { let s = 99; const r = () => (s = (s*16807) % 2147483647) / 2147483647; const out = [];
    for (let i = 0; i < STELAE_LORE.length; i++) { const a = r()*Math.PI*2, d = 900 + r()*2900; out.push([Math.round(Math.cos(a)*d), Math.round(Math.sin(a)*d)]); } return out; })();

  const me = { x: (Math.random() - 0.5)*500, y: 220 + Math.random()*200, face: 1, moving: false, phase: 0, fx: {}, seed: Math.random()*10, shake: 0 };
  const cam = { x: 0, y: 0, z: 1 };
  const others = {}; // id -> {x,y,tx,ty,t,n,l,r,mv,f,fx,phase,seed}
  let scene = 'lobby', time = 0, isHost = false;
  const keys = {};
  const toasts = [];
  let floaters = [];

  // ---------------- Input ----------------
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e') interact();
    if (scene === 'world' && !e.ctrlKey && !e.metaKey) { if (e.key === '+' || e.key === '=') setZoom(userZ()*1.2); else if (e.key === '-' || e.key === '_') setZoom(userZ()/1.2); } });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  // v2.10.15: a key held while the tab/window loses focus never gets its keyup → clear every held key (and the joystick) on blur / tab hide
  const releaseAll = () => { touches.clear(); pinch = null; for (const k in keys) keys[k] = false; if (typeof joy !== 'undefined' && joy.on) { joy.on = false; joy.dx = joy.dy = 0; try { showJoy(); } catch (e) {} } };
  addEventListener('blur', releaseAll); document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
  const joy = { on: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 };
  /* v2.33 zoom in on your character: wheel, two fingers, +/- keys or the buttons; remembered on this device */
  const ZMAX = 1.75, userZ = () => Math.max(1, Math.min(ZMAX, +S.zm || 1)); let zQuick = 0, wheelAcc = 0, pinch = null; const touches = new Map();
  function setZoom(v, keep = true){ S.zm = Math.round(Math.max(1, Math.min(ZMAX, v))*100)/100; zQuick = 0.6; if (keep) save(); zoomBtns(); }
  function zoomBtns(){ const z = userZ(); $('zIn').disabled = z >= ZMAX; $('zOut').disabled = z <= 1; }
  $('zIn').onclick = () => setZoom(userZ()*1.2); $('zOut').onclick = () => setZoom(userZ()/1.2); zoomBtns();
  cv.addEventListener('wheel', e => { if (scene !== 'world') return; e.preventDefault(); wheelAcc += e.deltaY*(e.ctrlKey ? 8 : e.deltaMode === 1 ? 30 : 1);
    if (Math.abs(wheelAcc) < 50) return; setZoom(userZ()*Math.pow(1.12, -Math.sign(wheelAcc))); wheelAcc = 0; }, { passive: false });
  const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  cv.addEventListener('pointerdown', e => {
    ac();
    if (scene !== 'world') return;
    if (e.pointerType === 'touch') { touches.set(e.pointerId, [e.clientX, e.clientY]);
      if (touches.size === 2) { pinch = { d: spread(), z: userZ() }; joy.on = false; joy.dx = joy.dy = 0; showJoy(); return; } if (touches.size > 2) return; }
    const hit = pickPlayer(e.clientX, e.clientY); if (hit) { inspect(hit); return; }
    if (e.pointerType === 'touch' || e.pointerType === 'pen') { joy.on = true; joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.dx = joy.dy = 0; showJoy(); }
  });
  cv.addEventListener('pointermove', e => { if (touches.has(e.pointerId)) { touches.set(e.pointerId, [e.clientX, e.clientY]); if (pinch && touches.size === 2) { setZoom(pinch.z*spread()/pinch.d, false); return; } }
    if (joy.on && e.pointerId === joy.id) { joy.dx = e.clientX - joy.sx; joy.dy = e.clientY - joy.sy; const m = Math.hypot(joy.dx, joy.dy); if (m > 60) { joy.dx *= 60/m; joy.dy *= 60/m; } showJoy(); } });
  const endJoy = e => { touches.delete(e.pointerId); if (pinch && touches.size < 2) { pinch = null; save(); } if (e.pointerId === joy.id) { joy.on = false; joy.dx = joy.dy = 0; showJoy(); } };
  cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
  function showJoy(){ const j = $('joy'); j.style.display = joy.on ? 'block' : 'none'; j.style.left = joy.sx + 'px'; j.style.top = joy.sy + 'px'; $('joyKnob').style.transform = `translate(${joy.dx}px,${joy.dy}px)`; }

  // ---------------- Helpers ----------------
  const mmss = ms => { const t = Math.max(0, Math.ceil(ms/1000)); return Math.floor(t/60) + ':' + String(t%60).padStart(2, '0'); };
  const numSt = () => S.numS === undefined ? 2 : S.numS; /* v2.11.6 damage-number style: 2 Stacked (default) · 0 Classic · 1 Scattered */
  const num = n => String(Math.max(0, Math.floor(+n || 0)));   /* v2.45 Heaven levels and meters are always written out in full */
  const fmt = n => n >= 1e12 && S && S.numT ? (n/1e12).toFixed(2) + 'T' : n >= 1e9 ? (n/1e9).toFixed(2) + 'B' : n >= 1e6 ? (n/1e6).toFixed(2) + 'M' : n >= 1e4 ? (n/1e3).toFixed(1) + 'K' : Math.floor(n).toLocaleString();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  function toast(msg, ms=2600){ const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = msg; $('toasts').appendChild(d); setTimeout(()=>d.classList.add('out'), ms); setTimeout(()=>d.remove(), ms + 600); }
  function zoneTitle(name, top, small){ const el = $('zoneCard'); el.querySelector('.zTop').textContent = top || ''; el.querySelector('.zName').textContent = name; el.classList.toggle('small', !!small); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
  function titleCss(t){ const A = R.auraStyle(t); return A.rainbow ? 'rainbow' : ''; }
  function titleColor(t){ const A = R.auraStyle(t); if (A.void) return `hsl(${A.oh},100%,72%)`; return `hsl(${A.h},${Math.max(40, A.s)}%,${Math.min(80, Math.max(60, A.l))}%)`; }
  const wingMult = () => S.wing ? 1 + HVN.wingBuff*wingLevel() : 1;   /* v3.1.3 the wings carry you: by level, never by how many pairs you own. Not in PvP (snap) */
  const myStats = bare => { const s = F.stats(S.L, S.t, S.E, S.marks, S.shards, sanctBonus(S)), g = gearMult(S), x = xenoMult(S)*(bare === 1 ? 1 : wingMult()); // v2.1: Xeno levels; gear hook (off)
    return { hp: s.hp*g.hp*x, atk: s.atk*g.atk*x, def: s.def*g.def*x, crit: Math.min(0.95, s.crit + g.crit + xenoCrit(S)) }; };
  const buffOn = () => Net.now() < (S.buffUntil || 0); /* v2.12.2: every gameplay clock (events, buffs, cooldowns, daily gift) uses the server-corrected Net.now() — changing the device clock no longer skips cooldowns or summons events */
  const capped = () => S.L >= F.levelCap(S.t);
  function inHv(){ return !!S.wing && hvnOn(me.x, me.y, S); }   /* v2.32 tower messages stay out of Heaven */
  const inWell = () => WELLS.some(([x, y]) => Math.hypot(me.x - x, me.y - y) < 70);

  // ---------------- Lobby ----------------
  function lobbyTexts(){
    $('verNow').textContent = 'v' + GAME_VERSION;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
    document.querySelectorAll('[data-ph]').forEach(el => { el.placeholder = T(el.dataset.ph); });
    $('langBtn').textContent = S.lang === 'vi' ? 'VI 🇻🇳' : 'EN 🇬🇧';
    $('modeNote').textContent = Net.mode === 'firebase' ? '🌐 ' + T('onlineNote') : '💻 ' + T('soloNote');
  }
  $('langBtn').onclick = () => { S.lang = S.lang === 'vi' ? 'en' : 'vi'; save(); lobbyTexts(); refreshHUD(true); };
  $('nameIn').value = S.name || '';
  async function refreshRooms(){
    const list = await Net.listRooms().catch(()=>[]); const el = $('roomList');
    el.innerHTML = list.length ? list.map(r => `<button class="roomItem" data-code="${esc(r.code)}">#${esc(r.code)} · ${esc(r.host)} <span>${r.n}👤</span></button>`).join('') : `<div class="muted">${T('noRooms')}</div>`;
    el.querySelectorAll('.roomItem').forEach(b => b.onclick = () => enterRoom(b.dataset.code, false));
  }
  $('refreshRooms').onclick = refreshRooms;
  $('createBtn').onclick = () => enterRoom(Array.from({length: 5}, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join(''), true);
  $('joinBtn').onclick = () => { const c = $('codeIn').value.trim().toUpperCase(); if (c) enterRoom(c, false); };

  async function enterRoom(code, host){
    const n = $('nameIn').value.trim().slice(0, 16); if (!n) { $('nameIn').focus(); $('nameIn').classList.add('shake'); setTimeout(()=>$('nameIn').classList.remove('shake'), 500); return; }
    S.name = n; save(); isHost = host; ac();
    const ok = await Net.join(code, meNet(), host);
    if (!ok) { toast(T('joinFail')); return; }
    scene = 'world'; $('lobby').style.display = 'none'; $('hud').style.display = 'block'; $('langBtn').style.display = 'none';
    backToPlace(); hvFled(); $('roomCode').textContent = '#' + code; refreshHUD(true); pushLB();
    if (S.xenoCapMsg) { S.xenoCapMsg = 0; save(); setTimeout(() => modal(`<h2>🛸 ${T('xenoMaxT')}</h2><p>${esc(T('xenoMaxD'))}</p>${(S.comp || {}).xenoEold !== undefined ? `<p>${esc(T('xenoCompD').replace('{e}', fmt(S.E)))}</p>` : ''}<div class="row"><button class="btn gold" data-close>OK</button></div>`), 3200); }
    if (S.refundMsg) { S.refundMsg = 0; save(); setTimeout(() => modal(`<h2>⚖ ${T('refundT')}</h2><p>${esc(T('refundD').replace('{e}', fmt(REFUND_E)).replace('{d}', fmt(REFUND_DUST)))}</p><div class="row"><button class="btn gold" data-close>OK</button></div>`), 2600); }
    if (S.compMsg) { S.compMsg = 0; save(); setTimeout(() => toast('🎁 ' + T('gbComp').replace('{e}', fmt(S.compE || 0)), 9000), 3200); }
    setTimeout(dailyCheck, 4500); /* v2.12.1 daily gift (after the server clock offset has loaded) */
    setTimeout(noticeShow, 1500); /* v2.12.3 */
    if (S.towerResetMsg) { S.towerResetMsg = 0; save(); setTimeout(() => modal(`<h2>🗼</h2><p>${esc(T('towerReset'))}</p><div class="row"><button class="btn gold" data-close>OK</button></div>`), 1500); }
    toast(`<b>${esc(T('room'))} #${esc(code)}</b><br><small>${esc(T('controls'))}</small>`, 5000);
  }
  /* v2.44.1 where you stand goes into the save, so reloading the page no longer throws you out of Heaven in the middle of a run */
  let backDone = false;
  function markPos(){ if (scene === 'lobby' || !backDone || fly || rtr || strike || downfall || olyGo || FALLEN.on) return; const A = { x: Math.round(me.x), y: Math.round(me.y), h: room || onHvn() ? 1 : 0 };
    if (room) { A.r = room.kind; if (room.back) A.b = [Math.round(room.back[0]), Math.round(room.back[1])]; if (inMaze()) A.m = { s: maze.seed0, c: maze.cur, e: [...maze.seen], p: maze.paint.solved ? 1 : 0, o: maze.doorOpen ? 1 : 0 }; } S.at = A; }
  function backToPlace(){ if (backDone) return; backDone = true; if (S.hv && S.hv.fallP) { hvReset(); crownBanner(); return; } const A = S.at;   /* v3.0 closed while Heaven was falling */
    if (!A || !Number.isFinite(A.x) || !Number.isFinite(A.y)) return; const high = !!(A.r || A.h);
    if (high && !S.wing) return; if (high) hvS();
    if (A.r === 'maze' && A.m) { mazeEnter(A.b || libDoor(), A.m.s); const M = A.m; M.e.forEach(i => maze.seen.add(i)); if (M.p) maze.paint.solved = true; if (M.o) maze.doorOpen = 1; if (maze.rooms.some(r => r.id === M.c)) { HVL.goto(maze, me, M.c, [A.x, A.y], null); if (!HVL.walk(maze, me.x, me.y)) HVL.settle(maze, me); room.ax = me.x; room.ay = me.y; mazeArrive(); } }
    else if (A.r && HVN.rooms[A.r] && A.r !== 'maze') { room = { kind: A.r, back: A.b || hvnIsleAt(1, 1), armed: false, ax: A.x, ay: A.y }; me.x = A.x; me.y = A.y; }
    else if (canStand(A.x, A.y, high)) { me.x = A.x; me.y = A.y; if (!high && Math.hypot(A.x, A.y) < 1) return; }
    else if (high) [me.x, me.y] = hvnIsleAt(1, 1);   /* that ground is gone: the arrival isle, never out of Heaven */
    cam.x = me.x; cam.y = me.y; hvLast = null; Net.sendMe(meNet(), true); }
  addEventListener('pagehide', () => { if (scene !== 'lobby') save(); });
  $('leaveBtn').onclick = () => { fzLeave(); Net.leave(); for (const k in others) delete others[k]; scene = 'lobby'; $('hud').style.display = 'none'; $('lobby').style.display = 'flex'; $('langBtn').style.display = ''; closeModal(); refreshRooms(); };

  // ---------------- Net glue ----------------
  const meNet = () => ({ ...myHv(), n: S.name, x: Math.round(me.x), y: Math.round(me.y), t: S.t, l: S.L, r: S.R, mv: me.moving ? 1 : 0, f: me.face, host: isHost ? 1 : 0, pw: S.pvpW, sk: S.sk, as: S.as, nk: S.nk, xl: (S.xeno || {}).lv || 0, hn: hornLv(), tl: tailOn() ? 1 : 0, pt: (S.hell || {}).pet || '', pl: (((S.hell || {}).pets || {})[(S.hell || {}).pet] || {}).lv || 0, pd: (((S.hell || {}).pets || {})[(S.hell || {}).pet] || {}).dup || 0, wg: wingK() || '', wl: wingLevel(), wp: wpnOf(S), lf: Math.round(me.lift || 0) });
  Net.on('players', ps => {
    for (const id in ps) { const p = ps[id]; const o = others[id] || (others[id] = { x: p.x, y: p.y, fx: {}, phase: 0, seed: Math.random()*10 });
      Object.assign(o, { ht: p.ht | 0, hl: +p.hl || 0, tx: p.x, ty: p.y, t: p.t || 1, n: p.n || '?', l: p.l || 1, r: p.r || 0, mv: p.mv, f: p.f || 1, host: p.host, pw: p.pw || 0, sk: p.sk || 'classic', as: p.as || 'realm', nk: p.nk || 'none', xl: p.xl || 0 });
      Object.assign(o, { wg: R.WING_KINDS.includes(p.wg) ? p.wg : '', wl: p.wl | 0, hn: p.hn | 0, tl: p.tl ? 1 : 0, wpn: R.WPN_ART[p.wp] ? p.wp : '', lf: +p.lf || 0, pt: PETS[p.pt] ? p.pt : '', pl: p.pl | 0, pd: p.pd | 0 }); } /* v2.16: these were sent but never copied, so others had no wings and were invisible in Heaven */
    for (const id in others) if (!ps[id]) delete others[id];
    renderRoomList();
  });
  let lbData = [];
  Net.on('lb', arr => { lbData = arr; if (lbTab === 'world') renderLB(); });
  let lbBlock = false;
  function pushLB(){ if (lbBlock) return; const M = myHv(); Net.pushLB({ ...M, n: S.name || '?', t: S.t, l: S.L, r: S.R, pl: Math.max(0, ...Object.values((S.hell || {}).pets || {}).map(p => p.lv || 0)), e: S.E, ph: Math.round((S.playSec || 0)/360)/10, tr: Math.round(transEff(S)), s: M.ht*1e9 + S.t*1e6 + S.L, nk: S.nk || 'none' }); }

  // ---------------- HUD ----------------
  let lastHUD = '';
  let hudT = null;
  const setText = (el, v) => { if (el._v !== v) { el._v = v; el.textContent = v; } }, setHtml = (el, v) => { if (el._v !== v) { el._v = v; el.innerHTML = v; } }; /* write only on change */
  function refreshHUD(force){
    if (scene === 'lobby' && !force) return;
    const ht = hvRank(S), key = [S.t, S.L, S.lang, S.R, capped(), ht].join('|');
    if (key !== lastHUD || force) {
      lastHUD = key;
      wingDot();
      const tEl = $('hTitle'); tEl.textContent = ht ? '✦ ' + hvTitle(ht) + ' ✦' : tn(S.t); tEl.style.color = ht ? '' : titleColor(S.t); tEl.className = ht ? 'hvT' : titleCss(S.t); /* v2.26 */
      if (ht) { tEl.style.setProperty('--a', HV_TITLES[ht - 1][2]); tEl.style.setProperty('--b', HV_TITLES[ht - 1][3]); }
      if (hudT !== null && S.t > hudT) { const m_ = $('me'); m_.classList.remove('up'); void m_.offsetWidth; m_.classList.add('up'); } hudT = S.t; /* v2.17.0 flash on a new title */
      $('hTier').textContent = ht ? tn(S.t) : tierName(S.t, S.lang);
      $('hName').textContent = S.name;
      $('hLv').textContent = `${T('level')} ${S.L}` + (S.R ? `  ·  ✦${fmtR(S.R)}` : '');
      $('btnRebirth').style.display = !S.trans && (S.best >= F.REBIRTH_MIN_TITLE || S.R > 0) ? '' : 'none';
      $('btnTalent').style.display = talentVisible() ? '' : 'none'; $('btnPet').style.display = S.hgOpen || S.hell ? '' : 'none';
      document.querySelectorAll('#hud [data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
      renderRoomList(); if (lbTab === 'world') renderLB();
    }
    const need = F.xpNeed(S.L); const pct = capped() ? 100 : Math.min(100, S.xp/need*100);
    $('xpFill').style.width = pct + '%'; $('xpFill').classList.toggle('capped', capped());
    const rate = F.xpRate(S, me.moving, inWell(), buffOn()); gfxSync();
    setText($('hRate'), capped() ? '' : `${fmt(rate)} ${T('auraPerSec')} · ${inWell() ? T('well') : me.moving ? T('moving') : T('standing')}`);
    const bl = (S.buffUntil || 0) - Net.now(); $('hBuff').style.display = bl > 0 ? 'block' : 'none'; if (bl > 0) setText($('hBuff'), `⚡ ${T('buff')} · ${mmss(bl)}`);
    const ev = eventAt(Net.now()); const evOpen = ev.active && S.buffEv !== ev.idx;
    setHtml($('hEvent'), inHv() ? `<span class="muted">⏳ ${esc(zevClock())}</span>` : evOpen ? `✨ ${esc(T('eventLeft').replace('{n}', ev.type[S.lang]).replace('{t}', mmss(ev.endsAt - Net.now())))}` : `<span class="muted">⏳ ${esc(T('eventNext').replace('{t}', mmss(ev.nextAt - Net.now())))}</span>`);
    $('capMsg').style.display = capped() && !inHv() ? 'block' : 'none';
    let capTxt = '';
    if (towerPaused()) { const cap = towerCapOf(S); capTxt = cap >= TOWER_TOP ? (S.wing ? T('hvnCap2') : T('hvnCap')) : cap >= 140 && !(S.hell || {}).avici ? T('towerNeedAv') : cap > QUEEN_FLOOR || (S.hell || {}).cl ? T('towerNeedHall').replace('{n}', cap + 1) : T('towerPaused'); } else if (S.t >= MAX_TITLE) { const fl = queenOwed() ? QUEEN_FLOOR : towerFloor(S.t), bp = towerBossPas(fl, towerBoss(fl)); if (towerFloorEl(fl)) capTxt = `🗼 ${fl} · ${(TOWER_JAIL[fl] || {}).hudIco || EL_ICO[towerFloorEl(fl)]}`; else if (fl === QUEEN_FLOOR) capTxt = '✴ ' + T('towerNext').replace('{n}', fl).replace('{a}', S.lang === 'vi' ? QUEEN.vi : QUEEN.en) + ' · ' + T('qPassive'); else capTxt = (fl >= TOWER_NEW_FROM && fl <= HELL_TO ? '🔥 ' : '🗼 ') + T('towerNext').replace('{n}', fl).replace('{a}', towerAffixes(fl, Net.now()).map(a => a.ico + ' ' + a[S.lang]).join(' · ')) + (bp ? ' · 😈 ' + bp.pas.map(id => PASSIVES[id].ico).join('') + ' ' + ROMAN(bp.rank) : ''); }
    else capTxt = T('capReached');
    setText($('capMsg'), capTxt);
    const tg = scene === 'world' ? nearTarget() : null;
    $('gateBtn').style.display = tg ? 'block' : 'none';
    if (tg) { const hgB = tg.kind === 'hg' || tg.kind === 'hgLock' ? HELL_GATE.guards[tg.i].B() : null;
      const lbl = tg.kind === 'skyw' ? '◐ ' + T('skyTurn') : tg.kind === 'wheel' ? (woodTurn && woodTurn.slow ? '◐ ' + T('skyHold') : woodNight(S) ? '☀ ' + T('wheelDay') : '☾ ' + T('wheelNight')) : tg.kind === 'hev' ? '✦ ' + T('hvEvLbl') : tg.kind === 'paint' ? '✦ ' + T('libPaint') : tg.kind === 'brz' ? `🕯 ${EL_ICO[AV_BRAZIERS[tg.i].el] || '☀🌑'}` : tg.kind === 'avici' ? `🕳 ${T('hgChallenge')} · ${AVICI[S.lang]}` : tg.kind === 'hreb' ? `☸ ${T('hellReb')}` : tg.kind === 'hall' ? `🔥 ${T('hgChallenge')} · ${tg.gd ? HALL_DUO[tg.i].guard[S.lang] : HELL_KINGS[HALLS[tg.i].king][S.lang]}` : tg.kind === 'altar' ? `🕯 ${T('altar')} (${ELEMENTS.reduce((a, e) => a + (hellS().souls[e] || 0), 0)})` : tg.kind === 'hseal' ? '🔒 ' + (hellS().cl >= HELL.halls - 1 ? T('avLock') : T('hallSealed')) : hgB ? (tg.kind === 'hg' ? '☠ ' : '🔒 ') + `${T('hgChallenge')} · ${hgB[S.lang]}` : tg.kind === 'hgDoor' ? '🔥 ' + T('hellEnter') : tg.kind === 'boss' ? '獄 ' + T('gateHint') : tg.kind === 'xeno' ? `🛸 ${T('xenoChallenge')} · ${XENO_BOSSES[tg.i][S.lang]}` : tg.kind === 'sanct' ? (sanctNM() ? `👁 ${T('sanctEnter')} · ${nmBoss(tg.sym)[S.lang]} · ${ROMAN(nmTier(S, tg.sym.id) + 1)}` : `⛩ ${T('sanctEnter')} · ${(sanctCursed() ? symbolBoss(tg.sym, 1) : tg.sym)[S.lang]}`) : tg.kind === 'mirror' ? `🪞 ${T('enterMirror')} · ${T('mirrorChance').replace('{p}', Math.round(mirrorChance(S)*100))}` : tg.kind === 'exile' ? '⚔ ' + T('exileLbl') : tg.kind === 'hgate' ? '⛩ ' + T('hvnGate') : tg.kind === 'hboss' ? '✦ ' + (tg.id === 'h_unwritten' ? '???' : (R.HEAVEN_BOSSES.find(b => b.id === tg.id) || {})[S.lang]) : tg.kind === 'crack' ? T('crackLbl') : tg.kind === 'echo' ? `👻 ${T('echoFight')} · ${(S.bestiary || {})[echo.B.id] ? (S.lang === 'vi' ? echo.B.vi : echo.B.en) : '???'}` : tg.kind === 'roam' ? `☠ ${T('challengeRoam')} · ${S.lang === 'vi' ? tg.r.B.vi : tg.r.B.en}` : `⛩ ${T('enterRift')} · ${RIFT_RANKS[RIFTS[tg.i][2]][S.lang]}`; if ($('gateBtn').textContent !== lbl) $('gateBtn').textContent = lbl;
      $('gateBtn').style.borderColor = tg.kind === 'skyw' ? '#e0b0ff' : tg.kind === 'wheel' ? (woodNight(S) ? '#ffd860' : '#9cc0ff') : tg.kind === 'hev' || tg.kind === 'paint' ? '#c9a0ff' : hgB || ['hall', 'altar', 'hseal', 'hreb', 'avici'].includes(tg.kind) || tg.kind === 'hgDoor' ? '#ff3020' : tg.kind === 'boss' || tg.kind === 'mirror' ? '#ff5060' : tg.kind === 'xeno' ? '#40f0ff' : tg.kind === 'roam' ? '#b060ff' : tg.kind === 'echo' ? '#9fe0ff' : tg.kind === 'exile' || tg.kind === 'hgate' || tg.kind === 'hboss' ? '#ffe08a' : tg.kind === 'crack' ? '#9ab8ff' : tg.kind === 'sanct' ? (sanctNM() ? '#ff1020' : sanctCursed() ? '#ff2a60' : '#ffd040') : RIFT_RANKS[RIFTS[tg.i][2]].c; }
  }

  let lbTab = 'room';
  $('tabRoom').onclick = () => { lbTab = 'room'; $('tabRoom').classList.add('on'); $('tabWorld').classList.remove('on'); renderRoomList(); };
  $('tabWorld').onclick = () => { lbTab = 'world'; $('tabWorld').classList.add('on'); $('tabRoom').classList.remove('on'); renderLB(); };
  function rowHTML(id, n, t, isMe, extra, ht, hl){ return `<div class="lbRow${isMe ? ' me' : ''}" data-id="${esc(id)}"><span class="lbName">${esc(n)}${extra||''}${ht && hl ? ` <small class="hvLvTag">Lv ${num(hl)}</small>` : ''}</span>${ht ? hvMark(ht, 'span', 'lbTitle') : `<span class="lbTitle ${titleCss(t)}" style="color:${titleColor(t)}">${esc(tn(t))}</span>`}</div>`; }
  /* v2.26 Heaven first (title, then Heaven level), everyone else by title and level */
  const lbOrder = (a, b) => (htOf(b) - htOf(a)) || (htOf(a) ? ((+b.hl || 0) - (+a.hl || 0)) : 0) || (b.t - a.t) || ((b.l || 0) - (a.l || 0));
  function renderRoomList(){
    if (lbTab !== 'room') return;
    const arr = [Object.assign({ id: S.id, n: S.name, t: S.t, l: S.L, me: 1, host: isHost }, myHv())].concat(Object.keys(others).map(id => Object.assign({ id }, others[id])));
    arr.sort(lbOrder);
    $('lbList').innerHTML = arr.map((p, i) => rowHTML(p.id, `${i+1}. ${p.n}`, p.t, p.me, p.host ? ' 👑' : '', htOf(p), p.hl)).join('');
    bindRows();
  }
  function renderLB(){
    const mine = Object.assign({ id: S.id, n: S.name, t: S.t, l: S.L, r: S.R }, myHv());
    const arr = lbData.map(x => x.id === S.id ? Object.assign({}, x, myHv()) : x); if (!arr.find(x => x.id === S.id)) arr.push(mine);
    arr.sort(lbOrder);
    $('lbList').innerHTML = arr.slice(0, 50).map((p, i) => rowHTML(p.id, `${i+1}. ${p.n}`, p.t, p.id === S.id, (p.r ? ` <small class="rb">✦${fmtR(p.r)}</small>` : '') + (p.pl && petsUnlocked() ? ` <small class="rb" style="color:#ffb080">🐾${p.pl}</small>` : ''), htOf(p), +p.hl || 0)).join('');
    bindRows();
  }
  function bindRows(){ document.querySelectorAll('.lbRow').forEach(r => r.onclick = () => { const id = r.dataset.id; if (id === S.id) return openStats();
    const o = others[id]; if (o) inspect(Object.assign({ id }, o)); else { const p = lbData.find(x => x.id === id); if (p) inspect(Object.assign({}, p, { offline: 1 })); } }); }

  // ---------------- Modals ----------------
  function modal(html){ $('modalBody').innerHTML = html; $('modal').style.display = 'flex'; }
  function closeModal(){ $('modal').style.display = 'none'; }
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.dataset.close !== undefined) closeModal(); });

  function inspect(p){
    const behind = (p.t - S.t) >= 5;
    const lv = behind ? '????' : (p.l || '?');
    const canDuel = !p.offline && others[p.id] && scene === 'world';
    const ht = htOf(p);
    modal(`${ht ? hvMark(ht, 'h2') : `<h2 class="${titleCss(p.t)}" style="color:${titleColor(p.t)}">${esc(tn(p.t))}</h2>`}
      <div class="muted">${ht ? esc(tn(p.t)) + (+p.hl ? ' · ' + T('hvLv') + ' ' + num(p.hl) : '') : esc(tierName(p.t, S.lang))}</div>
      <div class="big">${esc(p.n)}</div>${p.nk && p.nk !== 'none' ? `<div style="color:#ffd98a;font-style:italic">「${esc(byId(NICKS, p.nk)[S.lang])}」</div>` : ''}
      <table class="st"><tr><td>${T('level')}</td><td>${lv}</td></tr>
      <tr><td>${T('rebirths')}</td><td>${behind ? '????' : fmtR(p.r)}</td></tr>
      ${p.pw !== undefined ? `<tr><td>${T('pvpWins')}</td><td>${behind ? '????' : p.pw}</td></tr>` : ''}</table>
      ${behind ? `<p class="muted"><i>${T('hiddenLv')}</i></p>` : ''}
      <canvas id="prevCv" width="220" height="200"></canvas>
      <div class="row">${canDuel ? (pvpCDLeft() > 0 ? `<button class="btn" disabled>⏳ ${mmss(pvpCDLeft())}</button>` : `<button class="btn red" id="duelBtn">⚔ ${T('challenge')}</button>`) : ''}<button class="btn" data-close>${T('close')}</button></div>`);
    previewChar(p.t, p.sk, p.as);
    if (canDuel) $('duelBtn').onclick = () => { challenge(p.id); closeModal(); };
  }
  let prevRAF = null;
  function previewChar(t, sk, as){ const c = $('prevCv'); if (!c) return; const x = c.getContext('2d'); const ch = { t, moving: false, fx: {}, face: 1, seed: 1, sk, as, horn: hornLv(), tail: tailOn(), wing: wingK(), wingLv: wingLevel(), wpn: wpnOf(S) }; window.__prevCh = ch;
    cancelAnimationFrame(prevRAF); let pT = -1; const loop = () => { if (!document.body.contains(c)) return; if (time === pT) { prevRAF = requestAnimationFrame(loop); return; } pT = time; /* v3.0.6 follows the frame limit */ x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#0a0810'; x.fillRect(0, 0, c.width, c.height);
      const fit = ch.wing && ch.wingLv >= 4 ? Math.min(1.05, (c.width/2 - 4)/152, (c.height - 34)/210) : 1.05;   /* v2.27.1 big wings shrink to fit the window */
      try { x.save(); R.character(x, c.width/2, c.height - 28, fit, ch, time); x.restore(); } catch (e) { console.warn('preview', e); return; } prevRAF = requestAnimationFrame(loop); }; prevRAF = requestAnimationFrame(loop); }   /* v3.0.4 drawn from the next frame on: a picture that fails can never stop the window */

  function openStats(){
    const st = myStats();
    modal(`<h2 class="${titleCss(S.t)}" style="color:${titleColor(S.t)}">${esc(tn(S.t))}</h2><div class="muted">${esc(tierName(S.t, S.lang))}</div>
      <table class="st">
      <tr><td>${T('level')}</td><td>${S.L} / ${F.levelCap(S.t)}</td></tr>
      <tr><td>❤ ${T('hp')}</td><td>${fmt(st.hp)}</td></tr><tr><td>🔥 ${T('atk')}</td><td>${fmt(st.atk)}</td></tr>
      <tr><td>🛡 ${T('def')}</td><td>${fmt(st.def)}</td></tr><tr><td>✴ ${T('crit')}</td><td>${(st.crit*100).toFixed(1)}%</td></tr><tr><td>👟 ${T('speed')}</td><td>${Math.round(F.speed(S.t))}</td></tr>
      ${wingMult() > 1 ? `<tr><td>${T('tabWing')}</td><td>+${Math.round((wingMult() - 1)*100)}%</td></tr>` : ''}
      ${S.R ? `<tr><td>✦ ${T('rebirths')}</td><td>${fmtR(S.R)}</td></tr><tr><td>💠 ${T('essence')}</td><td>${S.E}</td></tr><tr><td>💠 ${T('essBonus')}</td><td>×${F.essMult(S.E).toFixed(2)}</td></tr>` : ''}
      <tr><td>📈 ${T('xpBonus')}</td><td>×${((1 + Math.min(S.R, REBIRTH_SOFT))*(1 + 0.05*S.stelae.length)*(1 + 0.01*(S.marks||0))).toFixed(2)}</td></tr>
      ${S.stelae.length ? `<tr><td>🗿 ${T('stelae')}</td><td>${S.stelae.length} / ${STELAE.length}</td></tr>` : ''}
      ${S.marks ? `<tr><td>⛩ ${T('marks')}</td><td>${S.marks} / ${MAX_MARKS}</td></tr>` : ''}${S.shards ? `<tr><td>🪞 ${T('shards')}</td><td>${S.shards} / ${MAX_SHARDS} (+${Math.round(S.shards*SHARD_BONUS*100)}%)</td></tr>` : ''}${sanctBonus(S) ? `<tr><td>⛩ ${T('sanctBonus')}</td><td>+${Math.round(sanctBonus(S)*100)}%</td></tr>` : ''}${S.best > MAX_TITLE ? `<tr><td>🗼 ${T('towerBest')}</td><td>${S.best - MAX_TITLE}</td></tr>` : ''}${Object.keys(S.nm || {}).length ? `<tr><td>👁 ${T('nmTiers')}</td><td>${SYMBOLS.map(x => SYM_ICO[x.id] + ROMAN(nmTier(S, x.id) || 0 ) ).join(' ')}</td></tr>` : ''}${S.petUnlock && S.hell && Object.keys(S.hell.pets || {}).length ? `<tr><td>${T('petSoon')}</td><td>${Object.keys(S.hell.pets).length} / ${Object.keys(PETS).length}</td></tr>` : ''}${S.trans ? `<tr><td>✧ ${T('trans')}</td><td>+${fmt(transEff(S))}/h</td></tr>` : ''}${(S.xeno || {}).lv ? `<tr><td>🛸 ${T('xenoLv').replace('{n}', S.xeno.lv)}</td><td>+${S.xeno.lv*2}% · ✴+${S.xeno.lv}%</td></tr>` : ''}${activePassives(S).length ? `<tr><td>✦ ${T('talents')}</td><td>${activePassives(S).map(id => PASSIVES[id].ico + ' ' + ROMAN(passiveRank(S, id))).join(' · ')}</td></tr>` : ''}<tr><td>⚔ ${T('pvpWins')}</td><td>${S.pvpW}</td></tr></table>${S.marks ? `<p class="muted small">⛩ ${T('markEffect')}</p>` : ''}
      ${S.stelae.length ? `<div class="lore">${S.stelae.map(i => `<p>🗿 ${esc(STELAE_LORE[i][S.lang])}</p>`).join('')}</div>` : ''}
      <div class="row"><button class="btn" data-close>${T('close')}</button></div>`);
  }
  $('btnStats').onclick = openStats;
  $('repBtn').onclick = () => showRep(); /* v2.12.4 */
  // ---------------- v2.0 Talents (Thiên Phú) ----------------
  const SYM_ICO = { azure: '🐉', tiger: '🐯', phoenix: '🔥', tortoise: '🐢', yellowdragon: '👁' };
  function talentVisible(){ return Object.keys(PASSIVES).some(id => passiveRank(S, id) > 0) || nmOpen(S) || S.best >= MAX_TITLE; }
  function openTalents(){
    S.passives = (S.passives || []).filter(id => passiveRank(S, id) > 0); const slots = passiveSlots(S), eq = S.passives;
    let h = `<h2>✦ ${T('talents')}</h2><div class="muted small">${T('talentHint')}</div><p><b>${T('talentSlots').replace('{a}', Math.min(eq.length, slots)).replace('{b}', slots)}</b></p><div class="wGrid">`;
    for (const id in PASSIVES) { const P = PASSIVES[id]; if (P.hidden) continue; const r = passiveRank(S, id), ok = r > 0, on = eq.includes(id);
      const [k, a] = P.src.split(':'), srcTxt = k === 'sanct' ? T('src_sanct').replace('{n}', nmBoss(SYMBOLS.find(x => x.id === a))[S.lang]) : k === 'xeno' ? '🛸 ' + T('xeno') + ': ' + (S.best >= MAX_TITLE ? XENO_BOSSES[+a][S.lang] : '???') : T('src_' + k);
      const name = ok ? `${P.ico} ${P[S.lang]}` : `🔒 ${(k === 'sanct' && !nmOpen(S)) || (k === 'xeno' && S.best < MAX_TITLE) ? '???' : P[S.lang]}`;
      h += `<button class="wItem${on ? ' on' : ''}${ok ? '' : ' lockedW'}" data-pas="${id}" ${ok ? '' : 'disabled'}><b>${esc(name)}</b>
        <small>${ok ? esc(P.d[S.lang].replace('{v}', P.val(r))) + (k === 'sanct' || P.xrank ? ' · ' + T('talentRank').replace('{r}', r).replace('{m}', PASSIVE_RANK_MAX) : '') : esc((k === 'sanct' && !nmOpen(S)) || (k === 'xeno' && S.best < MAX_TITLE) ? T('talentLocked') : srcTxt)}</small>
        ${ok ? `<small>${on ? '✔ ' + T('equipped') : T('equip')}</small>` : ''}</button>`; }
    h += `</div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`; modal(h);
    document.querySelectorAll('[data-pas]:not([disabled])').forEach(b => b.onclick = () => { const id = b.dataset.pas, i = S.passives.indexOf(id);
      if (i >= 0) S.passives.splice(i, 1); else if (S.passives.length >= passiveSlots(S)) { toast('✦ ' + T('talentFull')); return; } else S.passives.push(id);
      save(); sfx.lvl(); openTalents(); });
  }
  $('btnTalent').onclick = openTalents; $('btnPet').onclick = openPets; $('hellBtn').onclick = hellLeave;
  // ---------------- v2.1 Handbook (Sổ Tay): what every stat / trait / mechanic / talent does + how to deal with it ----------------
  let gTab = 'mech';
  function openGuide(){
    const tabs = [['stats', 'gStats'], ['traits', 'gTraits'], ['mech', 'gMech'], ['talent', 'gTalent']].concat(S.hgOpen || S.hell ? [['elem', 'gElem']] : []);
    let h = `<h2>📘 ${T('guide')}</h2><div class="gTabs tabs">${tabs.map(([k, l]) => `<button data-gt="${k}" class="${gTab === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div><div class="gList">`;
    const item = (title, desc, counter, how) => `<div class="gItem"><b>${title}</b><div>${esc(desc)}</div>${counter ? `<div class="c">💡 ${T('gCounter')}: ${esc(counter)}</div>` : ''}${how ? `<div class="h">🔑 ${T('gHow')}: ${esc(how)}</div>` : ''}</div>`;
    if (gTab === 'elem') { const H = S.hell || {}; h += item(`${ELEMENTS.map(e => EL_ICO[e]).join(' ')} ${esc(T('gElem'))}`, T('elChart')); h += item(`🐾 ${esc(T('pets'))}`, T('gPetD'));
      for (const id in PETS) { const P = PETS[id]; h += (H.pets || {})[id] ? item(`${EL_ICO[P.el]} ${esc(P[S.lang])}`, P.pd[S.lang]) : item(`${EL_ICO[P.el]} ???`, '???'); } }
    if (gTab === 'stats') for (const g of GUIDE_STATS) h += item(`${g.ico} ${esc(T(g.k))}`, g.d[S.lang]);
    if (gTab === 'traits') for (const id in TRAITS) { const t = TRAITS[id], m = t.m; h += item(`${t.ico} ${esc(t[S.lang])}`, `${T('hp')} ×${m[0]} · ${T('atk')} ×${m[1]} · ${T('def')} ×${m[2]}`); }
    if (gTab === 'mech') { h += item(`🔱 ${esc(T('mechTransform').split(':')[0])}`, T('mechTransform').replace('{h}', 15).replace('{a}', 20));
      if (S.best >= MAX_TITLE) h += item(`😈 ${esc(T('bossTalents'))}`, T('bossTalentsD'));
      h += S.best >= MAX_TITLE - 1 + QUEEN_FLOOR - 1 ? item(`✴ ${esc(T('qPassive'))}`, T('qQuote')) : item('✴ ???', '???');
      for (const A of AFFIXES) h += item(`${A.ico} ${esc(A[S.lang])}`, A.d[S.lang]);
      const seenX = S.best >= MAX_TITLE; for (const A of XAFFIXES) h += seenX ? item(`${A.ico} ${esc(A[S.lang])} 🛸`, A.d[S.lang]) : item('🛸 ???', '???'); }
    if (gTab === 'talent') for (const id in PASSIVES) { const P = PASSIVES[id]; if (P.hidden) continue; const r = Math.max(1, passiveRank(S, id)), [k, a] = P.src.split(':'), locked = (k === 'sanct' && !nmOpen(S)) || (k === 'xeno' && S.best < MAX_TITLE);
      const how = k === 'sanct' ? T('src_sanct').replace('{n}', locked ? '???' : nmBoss(SYMBOLS.find(x => x.id === a))[S.lang]) : k === 'xeno' ? '🛸 ' + T('xeno') + ': ' + (locked ? '???' : XENO_BOSSES[+a][S.lang]) : T('src_' + k);
      h += item(`${P.ico} ${esc(locked ? '???' : P[S.lang])}${passiveRank(S, id) ? ' ✔' : ''}`, locked ? '???' : P.d[S.lang].replace('{v}', P.val(r)), '', how); }
    h += `</div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`; modal(h);
    document.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { gTab = b.dataset.gt; openGuide(); });
  }
  $('btnGuide').onclick = openGuide;
  $('fightHelp').onclick = () => { gTab = 'mech'; openGuide(); };

  $('btnCodex').onclick = () => {
    let h = `<h2>📜 ${T('codex')}</h2><div class="codex">`;
    const maxTier = tierOf(Math.min(S.best, MAX_TITLE));
    for (let ti = 0; ti < UNL; ti++) {
      if (ti > maxTier) { h += `<div class="cTier"><b>${T('unknown')}</b></div>`; break; }
      h += `<div class="cTier"><b>${ti+1}. ${esc(TIERS[ti][S.lang])}</b><div class="cGrid">`;
      for (let t = realmStart(ti); t < realmStart(ti) + realmSize(ti); t++) { const known = t <= S.best; const next = t === S.best + 1;
        h += `<div class="cItem${t === S.t ? ' cur' : ''}${known ? '' : ' locked'}" ${known ? `style="color:${titleColor(t)}"` : ''}>${known ? esc(tn(t)) : (next ? '❔ ' + T('next') : T('unknown'))}</div>`; }
      h += '</div></div>';
    }
    if (S.best > MAX_TITLE) { const lo = Math.max(MAX_TITLE + 1, S.best - 11); h += `<div class="cTier"><b>🗼 ${T('towerBest')}: ${S.best - MAX_TITLE}</b><div class="cGrid">${Array.from({ length: S.best - lo + 1 }, (_, i) => `<div class="cItem rainbow">${esc(tn(lo + i))}</div>`).join('')}</div></div>`; }
    h += `</div><div class="row">${S.ended ? `<button class="btn gold" id="replayEnd">🎬 ${T('replayEnding')}</button>` : ''}<button class="btn" data-close>${T('close')}</button></div>`;
    modal(h); if (S.ended) $('replayEnd').onclick = () => { closeModal(); playEnding(); };
  };

  $('btnRebirth').onclick = () => {
    if (S.trans) { toast('✧ ' + T('transLocked')); return; }
    if (S.t < F.REBIRTH_MIN_TITLE) { modal(`<h2>✦ ${T('rebirthTitle')}</h2><p class="muted">${T('rebirthLocked')}</p><div class="row"><button class="btn" data-close>${T('close')}</button></div>`); return; }
    const gain = F.essence(S.t);
    modal(`<h2>✦ ${T('rebirthTitle')}</h2><p>${T('rebirthDesc')}</p>
      <p class="big">💠 +${gain} ${T('essence')}</p>
      <p class="muted">${T('rebirthEffect').replace('{x}', gain).replace('{a}', F.essMult(S.E).toFixed(2)).replace('{b}', F.essMult(S.E + gain).toFixed(2)).replace('{m}', (2 + Math.min(S.R, REBIRTH_SOFT - 1)))}</p>
      <div class="row"><button class="btn gold" id="doRebirth">✦ ${T('rebirthDo')}</button><button class="btn" data-close>${T('close')}</button></div>`);
    $('doRebirth').onclick = () => { if (S.trans) return; S.E += gain; S.R += 1; S.eLog = (S.eLog || []).concat([[Math.round(S.playSec), S.E]]).slice(-300); S.L = 1; S.xp = 0; S.t = 1; save(); pushLB(); closeModal(); flash('#fff', 1.2); sfx.rebirth(); refreshHUD(true);
      bigBanner('✦ ' + T('rebirthTitle').toUpperCase() + ' ✦', `${T('rebirths')}: ${fmtR(S.R)} · 💠 ${S.E}`); };
  };

  $('btnSettings').onclick = () => {
    modal(`<h2>⚙ ${T('settings')}</h2>
      <div class="row"><button class="btn" id="sLang">${T('lang')}: ${S.lang.toUpperCase()}</button><button class="btn" id="sMute">${T('mute')}: ${S.muted ? '🔇' : '🔊'}</button></div>
      <div class="vol"><label>🎵 ${T('music')}<input type="range" id="vM" min="0" max="1" step="0.05" value="${S.vol.m}"></label>
      <label>🔔 ${T('sfxVol')}<input type="range" id="vS" min="0" max="1" step="0.05" value="${S.vol.s}"></label>
      <label>🔥 ${T('auraVol')}<input type="range" id="vA" min="0" max="1" step="0.05" value="${S.vol.a}"></label></div>
      <p class="muted small">${Object.keys(AudioM.files).length ? T('audioFiles').replace('{n}', Object.keys(AudioM.files).length) : T('audioNone')}</p>
      <div class="row"><button class="btn" id="sFxLow">🌫 ${T('auraLow')}: ${T(['auraLowOff', 'auraLowOn', 'auraLowMin'][gfx()])}</button><button class="btn" id="sFps">${T('fpsShow')}: ${T(S.fpsOn ? 'on' : 'off')}</button></div>
      <div class="row fpsRow"><span>${T('fpsCap')}</span>${FPS_STEPS.map(n => `<button class="btn${n === fpsCap() ? ' gold' : ''}" data-fps="${n}">${n > 500 ? T('fpsMax') : n}</button>`).join('')}</div>
      <div class="row"><button class="btn" id="sNumS">🔢 ${T('numStyle')}: ${T('numS' + numSt())}</button><button class="btn" id="sNumT">🔣 ${T('numUnit')}: ${T(S.numT ? 'numU1' : 'numU0')}</button></div>
      <div class="row"><button class="btn" id="sRep">📊 ${T('repAuto')}: ${T(S.repOff ? 'repAuto0' : 'repAuto1')}</button></div>
      <div class="row"><button class="btn" id="sCatch">✨ ${T('catchupFx')}: ${S.catchupFx ? T('on') : T('off')}</button></div>
      <div class="row"><button class="btn" id="sExp">💾 ${T('exportSave')}</button><button class="btn" id="sImp">📥 ${T('importSave')}</button></div>
      <textarea id="sBox" rows="3" style="width:100%;display:none"></textarea>
      <p class="muted small">GodK Bá Khí v${GAME_VERSION} · ${Net.mode}</p>
      <div class="row"><button class="btn red" id="sLeave">${T('leave')}</button><button class="btn" data-close>${T('close')}</button></div>`);
    $('sLang').onclick = () => { S.lang = S.lang === 'vi' ? 'en' : 'vi'; save(); refreshHUD(true); lobbyTexts(); $('btnSettings').onclick(); };
    $('sFxLow').onclick = () => { S.fxLow = (gfx() + 1) % 3; gfxSync(); save(); $('btnSettings').onclick(); };
    $('sFps').onclick = () => { S.fpsOn = S.fpsOn ? 0 : 1; fpsShow(); save(); $('btnSettings').onclick(); };
    document.querySelectorAll('[data-fps]').forEach(b => b.onclick = () => { S[fpsKey()] = +b.dataset.fps; save(); $('btnSettings').onclick(); });
    $('sRep').onclick = () => { S.repOff = S.repOff ? 0 : 1; save(); $('btnSettings').onclick(); }; /* v2.12.8 */
    $('sNumS').onclick = () => { S.numS = (numSt() + 1) % 3; save(); $('btnSettings').onclick(); }; /* v2.11.3 */
    $('sNumT').onclick = () => { S.numT = !S.numT; save(); refreshHUD(true); $('btnSettings').onclick(); };
    $('sCatch').onclick = () => { S.catchupFx = !S.catchupFx; save(); $('btnSettings').onclick(); };
    $('sMute').onclick = () => { S.muted = !S.muted; AudioM.setMuted(S.muted); save(); $('btnSettings').onclick(); };
    [['vM', 'm'], ['vS', 's'], ['vA', 'a']].forEach(([id, k]) => { $(id).oninput = e => { S.vol[k] = +e.target.value; AudioM.setVol(S.vol); }; $(id).onchange = () => { save(); if (k === 's') sfx.lvl(); }; });
    $('sExp').onclick = () => { const b = $('sBox'); b.style.display = 'block'; b.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); b.select(); };
    $('sImp').onclick = () => { const b = $('sBox'); if (b.style.display !== 'block' || !b.value.trim()) { b.style.display = 'block'; b.value = ''; b.placeholder = T('importPrompt'); b.focus(); return; }
      try { const o = migrate(JSON.parse(decodeURIComponent(escape(atob(b.value.trim()))))); if (typeof o.t !== 'number' || typeof o.L !== 'number') throw 0; lbBlock = true; S = Object.assign(DEF(), o); save(); toast(T('importOk')); closeModal(); setTimeout(() => location.reload(), 700); /* v2.11.10: reload so the online id matches the imported save — pushing now would overwrite the PREVIOUS save's leaderboard entry */ } catch(e) { toast(T('importBad')); } };
    $('sLeave').onclick = () => $('leaveBtn').onclick();
  };
  // ---------------- v1.3 Wardrobe & unlocks ----------------
  const COS = { aura: [AURA_SKINS, 'as', 'tabAura'], nick: [NICKS, 'nk', 'tabNick'], skin: [SKINS, 'sk', 'tabSkin'] };
  let wTab = 'skin', unlockT = 0;
  /* v3.0 the two tabs that open after Deus */
  const crownTabs = () => crowned(S) ? `<button data-wt="atk" class="${wTab === 'atk' ? 'on' : ''}">${T('tabAtk')}</button><button data-wt="wpn" class="${wTab === 'wpn' ? 'on' : ''}">${T('tabWpn')}</button>` : '';
  function openCrown(){ const atk = wTab === 'atk', it = (id, nm, on, ok, pic) => `<button class="wItem${on ? ' on' : ''}${ok ? '' : ' lockedW spoil'}${pic ? ' wPic' : ''}" data-id="${id}" ${ok ? '' : 'disabled'}>${pic ? `<canvas width="88" height="88" data-wp="${ok ? id : ''}"></canvas>` : ''}<span><b>${ok ? esc(nm) : '???'}</b><small>${on ? '✔ ' + T('equipped') : ok ? T('equip') : T('lockedS')}</small></span></button>`;
    modal(`<h2>${T('wardrobe')}</h2><canvas id="prevCv" width="420" height="230"></canvas><div class="tabs wtabs">${Object.keys(COS).map(k => `<button data-wt="${k}">${T(COS[k][2])}</button>`).join('')}${S.wing ? `<button data-wt="wing">${T('tabWing')}</button>` : ''}${crownTabs()}</div><div class="wGrid">${atk ? ATK_FX.map(a => it(a.id, a[S.lang], akxOf(S) === a.id, akxGot(S, a.id))).sort((a, b) => a.includes('disabled') - b.includes('disabled')).join('') : it('', T('wpnNone'), !wpnOf(S), true, 1) + WEAPONS.map(w => it(w.id, w[S.lang], wpnOf(S) === w.id, wpnGot(S, w.id), 1)).sort((a, b) => a.includes('disabled') - b.includes('disabled')).join('')}</div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`);
    document.querySelectorAll('[data-wp]').forEach(c => { const id = c.dataset.wp, x = c.getContext('2d'); if (!id) return; const A = R.WPN_ART[id], k = 84/Math.max(A.up + A.dn, A.w)*0.98; x.translate(44, 44); const a = A.mid === 0 ? 0.3 : 0.7, m = (A.up - A.dn)/2*k; R.wpnPut(x, id, -Math.sin(a)*m, Math.cos(a)*m, k, a); });
    strikeShow(); document.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => { wTab = b.dataset.wt; openWardrobe(); });
    document.querySelectorAll('.wItem:not([disabled])').forEach(b => b.onclick = () => { const y = document.querySelector('.wGrid').scrollTop; S[atk ? 'akx' : 'wpn'] = b.dataset.id; save(); Net.sendMe(meNet(), true); openCrown(); document.querySelector('.wGrid').scrollTop = y; }); }
  /* the little stage: you strike a straw target again and again */
  function strikeShow(){ const c = $('prevCv'); if (!c) return; const x = c.getContext('2d'), W_ = c.width, H_ = c.height, fy = H_ - 26, ch = { t: S.t, moving: false, fx: {}, face: 1, seed: 1, sk: S.sk, as: S.as, horn: hornLv(), tail: tailOn(), wing: wingK(), wingLv: wingLevel(), wpn: wpnOf(S), atk: 0, auraDim: 0.6 }, f = { beams: [], pfx: [] }; let next = 0.5, t = 0, l0 = performance.now(), hurt = 0, n = 0; cancelAnimationFrame(prevRAF);
    let pT = -1; const loop = now => { if (!document.body.contains(c)) return; if (time === pT) { prevRAF = requestAnimationFrame(loop); return; } pT = time; const dt = Math.min(0.05, (now - l0)/1000); l0 = now; t += dt; ch.atk = Math.max(0, ch.atk - dt*4); hurt = Math.max(0, hurt - dt*2.4); const id = akxOf(S); if (t > next) { n++; ch.atk = 1; f.beams.push({ from: 'L', life: 0.35, crit: n % 4 === 0 }); next = t + R.atkLife[id] + 0.75; hurt = 1.35; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0c0917'; x.fillRect(0, 0, W_, H_); x.fillStyle = 'rgba(150,130,220,.13)'; x.beginPath(); x.ellipse(W_/2, fy + 6, W_*0.46, 17, 0, 0, 7); x.fill();
      const tx = W_*0.77, k = Math.max(0, Math.min(1, hurt)), sw = Math.sin(t*22)*0.09*k; x.save(); x.translate(tx, fy); x.rotate(sw); x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#1a1026'; x.lineWidth = 15; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -92); x.moveTo(-36, -74); x.lineTo(36, -74); x.stroke(); x.strokeStyle = '#8a6238'; x.lineWidth = 9; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#1a1026'; x.fillStyle = '#d9b46a'; x.beginPath(); x.ellipse(0, -56, 23, 31, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#e8c884'; x.beginPath(); x.arc(0, -106, 18, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#8a3a34'; x.lineWidth = 5; x.beginPath(); x.moveTo(-22, -64); x.lineTo(22, -64); x.moveTo(-21, -46); x.lineTo(21, -46); x.stroke(); x.restore();
      try { R.character(x, W_*0.2, fy, ch.wing && ch.wingLv >= 4 ? 0.8 : 0.95, ch, time);
      R.strikes(x, f, dt, time, () => id, () => ({ x0: W_*0.2 + 14, y0: fy - 48, x1: tx, y1: fy - 66, fy, S: 118, sc: 0.62, col: R.auraColor(S.t, time, null, ch.fx.A) })); f.beams = f.beams.filter(b => (b.life -= dt) > 0); x.save(); x.globalCompositeOperation = 'lighter'; for (const b of f.beams) { x.strokeStyle = R.auraColor(S.t, time, null, ch.fx.A); x.lineWidth = (b.crit ? 11 : 6)*b.life/0.35; x.beginPath(); x.moveTo(W_*0.2 + 14, fy - 48); for (let i = 1; i <= 8; i++) x.lineTo(W_*0.2 + 14 + (tx - W_*0.2 - 14)*i/8, fy - 48 - 18*i/8 + (i < 8 ? (Math.random() - 0.5)*16 : 0)); x.stroke(); x.lineWidth *= 0.35; x.strokeStyle = '#fff'; x.stroke(); } x.restore(); } catch (e) { console.warn('preview', e); return; }
      prevRAF = requestAnimationFrame(loop); }; prevRAF = requestAnimationFrame(loop); }
  function openWardrobe(){
    if (wTab === 'wing' && !S.wing) wTab = 'skin';
    if (wTab === 'atk' || wTab === 'wpn') { if (crowned(S)) { openCrown(); return; } wTab = 'skin'; }
    if (wTab === 'wing') { const g = S.wing.got || [S.wing.k]; /* v2.13 */
      const lv = wingLevel(), one = R.WING_ONE[S.wing.k], pips = one ? '✦' : [1, 2, 3, 4, 5].map(i => i <= lv ? '◆' : '◇').join(' '), next = lv >= 5 ? '' : T('wingNext'); if (S.wing.sw && !S.wing.sn) { S.wing.sn = 1; save(); wingDot(); }
      modal(`<h2>🎭 ${T('wardrobe')}</h2><canvas id="prevCv" width="300" height="244"></canvas><div style="text-align:center;color:#ffe9a0;letter-spacing:3px">${pips}</div>${lv ? `<p style="text-align:center;margin:2px 0;color:#bfe8c8">${wingBuffTxt()}</p>` : ''}${next ? `<p class="muted" style="text-align:center;margin:2px 0 6px">${next}</p>` : ''}<div class="tabs wtabs">${Object.keys(COS).map(k => `<button data-wt="${k}">${T(COS[k][2])}</button>`).join('')}<button data-wt="wing" class="on">${T('tabWing')}</button>${crownTabs()}</div>
        <div class="wGrid">${g.map(k => `<button class="wItem${S.wing.k === k ? ' on' : ''}" data-wk="${k}"><b>${esc((WING_NAMES[k] || {})[S.lang] || k)}</b><small>${S.wing.k === k ? '✔ ' + T('equipped') : T('equip')}</small></button>`).join('')}</div>
        <div class="row">${wingOwed() || S.wing.sw ? `<button class="btn gold" id="wingNew">🪽 ${wingOwed() ? T('wingChoose') + (wingOwed() > 1 ? ' ×' + wingOwed() : '') : T('wingSwap')}</button>` : ''}<button class="btn" id="tgWing">🪽 ${T('wingShow')}: ${S.wing.on === 0 ? T('dOff') : T('dOn')}</button><button class="btn" data-close>${T('close')}</button></div>`);
      previewChar(S.t, S.sk, S.as); document.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => { wTab = b.dataset.wt; openWardrobe(); });
      document.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { S.wing.k = b.dataset.wk; save(); Net.sendMe(meNet(), true); openWardrobe(); });
      if ($('wingNew')) $('wingNew').onclick = openWingPick;
      $('tgWing').onclick = () => { S.wing.on = S.wing.on === 0 ? 1 : 0; save(); Net.sendMe(meNet(), true); openWardrobe(); }; return; }
    const [list, key] = COS[wTab];
    let h = `<h2>🎭 ${T('wardrobe')}</h2><canvas id="prevCv" width="${S.wing ? 300 : 220}" height="${S.wing ? 244 : 210}"></canvas>
      <div class="tabs wtabs">${Object.keys(COS).map(k => `<button data-wt="${k}" class="${k === wTab ? 'on' : ''}">${T(COS[k][2])}</button>`).join('')}${S.wing ? `<button data-wt="wing" class="${wingNews() ? 'hasNew' : ''}">${T('tabWing')}</button>` : ''}${crownTabs()}</div><div class="wGrid">`;
    for (const it of list) { const ok = reqMet(S, it.req), on = S[key] === it.id; const [c, v] = reqProgress(S, it.req); if (it.secret && !ok) continue; // v2.10.10 secrets stay invisible
      // v1.7 no spoilers: title-locked items beyond your current realm and the final-boss reward show as ???
      const k0 = it.req[0], hide = !ok && (k0 === 'finalWins' || (k0 === 'best' && tierOf(it.req[1]) > tierOf(S.best)));
      const nm = hide ? '???' : it[S.lang], rq = k0 === 'best' ? T('reachHidden') : k0 === 'finalWins' ? T('defeatHidden') : reqText(it.req, S.lang);
      h += `<button class="wItem${on ? ' on' : ''}${ok ? '' : ' lockedW'}${hide ? ' spoil' : ''}" data-id="${it.id}" ${ok ? '' : 'disabled'}><b>${ok ? '' : '🔒 '}${esc(nm)}</b>
        <small>${on ? '✔ ' + T('equipped') : ok ? T('equip') : esc(rq) + (k0 !== 'best' && k0 !== 'finalWins' ? ` (${Math.min(c, v) >= 1000 ? Math.floor(Math.min(c, v)/1000) + 'K' : Math.floor(Math.min(c, v))}/${v >= 1000 ? v/1000 + 'K' : v})` : '')}</small></button>`; }
    h += `</div><div class="row">${S.ended ? `<button class="btn gold" id="replayEnd">🎬 ${T('replayEnding')}</button>` : ''}<button class="btn" data-close>${T('close')}</button></div>`;
    if (S.hell && S.hell.cl) h += `<div class="row"><button class="btn" id="tgHorn">😈 ${T('demonHorns')}: ${S.hornOff ? T('dOff') : T('dOn')}</button>${S.hell.avici ? `<button class="btn" id="tgTail">🐉 ${T('demonTail')}: ${S.tailOff ? T('dOff') : T('dOn')}</button>` : ''}</div>`;
    modal(h); if (S.ended) $('replayEnd').onclick = () => { closeModal(); playEnding(); }; previewChar(S.t, S.sk, S.as);
    if ($('tgHorn')) $('tgHorn').onclick = () => { S.hornOff = !S.hornOff; save(); Net.sendMe(meNet(), true); openWardrobe(); }; if ($('tgTail')) $('tgTail').onclick = () => { S.tailOff = !S.tailOff; save(); Net.sendMe(meNet(), true); openWardrobe(); };
    document.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => { wTab = b.dataset.wt; openWardrobe(); });
    document.querySelectorAll('.wItem:not([disabled])').forEach(b => b.onclick = () => { S[key] = b.dataset.id; save(); Net.sendMe(meNet(), true); pushLB(); openWardrobe(); });
  }
  $('btnWardrobe').onclick = openWardrobe;
  const wingNews = () => wingOwed() > 0 || !!(S.wing && S.wing.sw && !S.wing.sn), wingBuffTxt = () => T('wingBuff').replace('{p}', Math.round(HVN.wingBuff*wingLevel()*100)).replace('{s}', [T('hp'), T('atk'), T('def')].join(' · '));
  function wingDot(){ $('btnWardrobe').classList.toggle('hasNew', wingNews()); }   /* v3.1.1 a pair of wings is waiting · v3.1.3 or a trade nobody has looked at yet */
  // ---------------- v1.8 Bestiary ----------------
  const WHERE = { hall: 'hellName', hmob: 'hellName', hg: 'whereHG', sanct: 'whereSanct', gate: 'whereGate', tower: 'whereTower', rift: 'whereRift', roam: 'whereRoam', echo: 'whereEcho', exile: 'whereExile', mirror: 'whereMirror', final: 'whereFinal' };
  function drawBossThumb(c, B, t){ const x = c.getContext('2d'), W_ = c.width, H_ = c.height; x.fillStyle = '#0a0710'; x.fillRect(0, 0, W_, H_);
    if (B.id === 'mirrorself' || B.id === 'finalmirror') { R.character(x, W_/2, H_ - 14, H_/130, { t: B.id === 'finalmirror' ? MAX_TITLE : S.t, sk: S.sk, face: -1, fx: {}, mirror: true, seed: 3 }, t); return; }
    const sz = H_*0.72; x.save(); R.bossAura(x, W_/2, H_ - 10, sz, t, 4, 0); x.restore(); R.boss(x, B.id, W_/2, H_ - 10, sz, t, { hue: B.hue, hurt: 0, atk: 0, g: 100, target: [-200, -40], fx: {} }); }
  let bRAF = null, bTab = 'mon';
  /* v2.33 second tab: the house tales you have met. It only shows once there is one (no spoilers before Heaven) */
  const dexMet = () => { const be = S.bestiary || {}; return HV_DEX.some(z => z.mobs.concat(z.boss).some(id => be[id])); }, dexHas = k => k === 'hv' ? dexMet() : Object.keys(S.hvTales || {}).length > 0;
  const bTabs = () => dexHas('hv') || dexHas('tales') ? `<div class="gTabs tabs">${[['mon', 'bTabMon'], ['hv', 'bTabHv'], ['tales', 'bTabTales']].filter(([k]) => k === 'mon' || dexHas(k)).map(([k, l]) => `<button data-bt="${k}" class="${bTab === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>` : '';
  const wireTabs = () => document.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { bTab = b.dataset.bt; openBestiary(); });
  function openTales(){ const i = S.lang === 'vi' ? 1 : 0, mine = S.hvTales || {}; let found = 0, seen = 0, all = 0, rows = '';
    for (const E of HV_EV) { const got = mine[E[0]], ends = E[3].map((c, n) => c.skip ? null : { c, o: c.slice(3).map((o, k) => [o, n + '.' + k]) }).filter(Boolean); ends.forEach(x => all += x.o.length); if (!got) continue; found++;
      rows += `<div class="gItem tlRow"><b>${esc(E[1][i])}</b>${HV_STORY[E[0]] ? `<p>${esc(HV_STORY[E[0]][i])}</p>` : ''}${ends.map(({ c, o }) => { const had = o.filter(([, k]) => got.includes(k)); seen += had.length;
        return `<div class="tlEnd${had.length ? '' : ' unk'}"><b>${esc(c[i])}</b> · ${had.map(([out]) => esc(out[2 + i])).concat(Array(o.length - had.length).fill('???')).join(' / ')}</div>`; }).join('')}</div>`; }
    modal(`<h2>📖 ${T('bestiary')}</h2>${bTabs()}<div class="muted">${T('tlFound').replace('{a}', found).replace('{b}', HV_EV.length).replace('{c}', seen).replace('{d}', all)}</div><div class="gList">${rows}<div>${'<span class="tlUnk">???</span>'.repeat(HV_EV.length - found)}</div></div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`); wireTabs(); }
  /* v2.46 Heaven's own pages: one region at a time. What you have not met stays a question mark, a region you have not set foot in keeps its name to itself */
  let dexZ = 0;
  function dexOf(id){ const M = HV_MOBS[id]; if (M) return Object.assign({ hv: M.elite ? 1 : 0 }, M); const B = R.HEAVEN_BOSSES.find(b => b.id === id) || {}; return { id, en: B.en, vi: B.vi, hue: 45, el: B.el, hv: 2 }; }
  function dexThumb(c, B, t){ const x = c.getContext('2d'), W_ = c.width, H_ = c.height, col = EL_COL[B.el] || '#ffe0a0', [bw, bh] = (R.bossBox && R.bossBox[B.id]) || [1.3, 3.1], sz = Math.min(H_*0.86/bh, W_*0.46/bw); x.clearRect(0, 0, W_, H_);
    const g = x.createRadialGradient(W_/2, H_*0.52, 4, W_/2, H_*0.52, H_*0.7); g.addColorStop(0, col + '66'); g.addColorStop(0.55, '#2a1f48'); g.addColorStop(1, '#120c20'); x.fillStyle = g; x.fillRect(0, 0, W_, H_); x.save(); x.beginPath(); x.rect(0, 0, W_, H_); x.clip(); x.translate(W_/2, H_*0.94);
    try { R.boss(x, B.id, 0, 0, sz, t, { hue: B.hue, hurt: 0, atk: 0, g: 100, target: [-200, -40], fx: {} }); } catch(e){} x.restore(); }
  function openDex(){ const be = S.bestiary || {}, has = z => z.mobs.concat(z.boss).filter(id => be[id]).length; if (!has(HV_DEX[dexZ])) dexZ = Math.max(0, HV_DEX.findIndex(has)); const Z = HV_DEX[dexZ], ids = Z.mobs.concat(Z.boss), all = HV_DEX.reduce((a, z) => a + z.mobs.length + z.boss.length, 0), got = HV_DEX.reduce((a, z) => a + has(z), 0);
    modal(`<h2>${T('bestiary')}</h2>${bTabs()}<div class="muted">${T('bDiscovered').replace('{a}', got).replace('{b}', all)}</div><div class="cxRow">${HV_DEX.map((z, i) => { const n = has(z), m = z.mobs.length + z.boss.length; return `<button class="cxChip dexZ${n >= m ? ' done' : ''}${i === dexZ ? ' on' : ''}" data-dz="${i}" ${n ? '' : 'disabled'}>${n ? esc(T(z.k)) : '???'} <b>${n}/${m}</b></button>`; }).join('')}</div>
      <div class="bGrid">${ids.map(id => { const e = be[id], B = dexOf(id); return `<button class="bItem dex${B.hv}${e ? '' : ' unk'}" data-di="${id}" ${e ? '' : 'disabled'}>${e ? '<canvas width="96" height="96"></canvas>' : '<div class="dexQ">?</div>'}<b>${e ? esc(B[S.lang]) : '???'}</b>${e ? `<small>× ${e.k}</small>` : ''}</button>`; }).join('')}</div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`); wireTabs();
    document.querySelectorAll('[data-dz]').forEach(b => b.onclick = () => { dexZ = +b.dataset.dz; openDex(); });
    const todo = [...document.querySelectorAll('[data-di]:not([disabled])')]; todo.forEach(el => el.onclick = () => dexPage(el.dataset.di)); const step = () => { const t0 = performance.now(); while (todo.length && performance.now() - t0 < 12) { const el = todo.shift(), c = el.querySelector('canvas'); if (document.body.contains(c)) dexThumb(c, dexOf(el.dataset.di), 1.3); } if (todo.length) requestAnimationFrame(step); }; step(); }
  function dexPage(id){ const B = dexOf(id), e = S.bestiary[id], z = HV_DEX.find(q => q.mobs.includes(id) || q.boss.includes(id));
    modal(`<h2 style="color:${EL_COL[B.el] || '#ffe0a0'}">${esc(B[S.lang])}</h2><canvas id="bCv" width="320" height="320" style="display:block;margin:6px auto;border-radius:12px"></canvas>
      <table class="st"><tr><td>${T('bKills').replace(': {n}', '')}</td><td>${e.k}</td></tr><tr><td>${T('bWhere')}</td><td>${esc(T(z.k))}</td></tr></table><div class="row"><button class="btn" id="bBack">‹ ${T('bestiary')}</button><button class="btn" data-close>${T('close')}</button></div>`);
    $('bBack').onclick = openDex; const c = $('bCv'); cancelAnimationFrame(bRAF); const loop = () => { if (!document.body.contains(c)) return; dexThumb(c, B, time); bRAF = requestAnimationFrame(loop); }; loop(); }
  function openBestiary(){
    if (bTab === 'hv' && dexMet()) return openDex();
    if (bTab === 'tales' && Object.keys(S.hvTales || {}).length) return openTales();
    const list = bestiaryList(), be = S.bestiary || {}, found = list.filter(b => be[b.id]).length;
    let h = `<h2>📖 ${T('bestiary')}</h2>${bTabs()}<div class="muted">${T('bDiscovered').replace('{a}', found).replace('{b}', list.length)}</div>`;
    h += '<div class="cxRow">' + CODEX_CATS.map(c => { const [a, b] = codexProg(S, c.id), met = codexIds(c).some(i => be[i]); return `<span class="cxChip${a >= b ? ' done' : ''}">${met ? c.ico + ' ' + esc(c[S.lang]) : '❔ ???'} <b>${a}/${b}</b>${a >= b ? ' ✓' : ''}</span>`; }).join('') + '</div><div class="bGrid">'; /* v2.12.6 conquest by group */
    list.forEach((B, i) => { const e = be[B.id]; h += `<button class="bItem${e ? '' : ' unk'}" data-bi="${i}" ${e ? '' : 'disabled'}><canvas width="96" height="96"></canvas><b>${e ? esc(B[S.lang]) : '???'}</b>${e ? `<small>⚔ ${e.k}</small>` : ''}</button>`; });
    h += `</div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`; modal(h); wireTabs();
    document.querySelectorAll('.bItem').forEach(el => { const B = list[+el.dataset.bi], c = el.querySelector('canvas');
      if (be[B.id]) drawBossThumb(c, B, 1.3); else { const x = c.getContext('2d'); drawBossThumb(c, B, 1.3); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#000'; x.fillRect(0, 0, 96, 96); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#5a5070'; x.font = `900 34px ${FONT}`; x.textAlign = 'center'; x.fillText('?', 48, 60); }
      if (be[B.id]) el.onclick = () => openBossPage(B); });
  }
  function openBossPage(B){
    const e = S.bestiary[B.id];
    modal(`<h2 style="color:hsl(${B.hue},90%,70%)">${esc(B[S.lang])}</h2><canvas id="bCv" width="300" height="300" style="display:block;margin:6px auto;border-radius:12px"></canvas>
      <div class="lore">${B.intro[S.lang].map(l => `<p>“${esc(l)}”</p>`).join('')}</div>
      <table class="st">${B.trait && TRAITS[B.trait] ? `<tr><td>${T('trait')}</td><td>${TRAITS[B.trait].ico} ${TRAITS[B.trait][S.lang]}</td></tr>` : ''}<tr><td>${T('bKills').replace(': {n}', '')}</td><td>${e.k}</td></tr><tr><td>${T('bWhere')}</td><td>${T(WHERE[e.w] || 'whereGate')}</td></tr></table>
      <div class="row"><button class="btn" id="bBack">‹ ${T('bestiary')}</button><button class="btn" data-close>${T('close')}</button></div>`);
    $('bBack').onclick = openBestiary; const c = $('bCv'); cancelAnimationFrame(bRAF);
    const loop = () => { if (!document.body.contains(c)) return; drawBossThumb(c, B, time); bRAF = requestAnimationFrame(loop); }; loop();
  }
  $('btnBestiary').onclick = openBestiary;
  function unlockTick(){
    if (scene === 'lobby' || Net.now() - unlockT < 2500) return; unlockT = Net.now(); S.unlocks = S.unlocks || [];
    if (!S.unlocks.length) { for (const k in COS) for (const it of COS[k][0]) if (reqMet(S, it.req)) S.unlocks.push(k + ':' + it.id); save(); return; } // first run: no spam
    if (scene !== 'world') return; // don't cover fights / endings
    const fresh = []; for (const k in COS) for (const it of COS[k][0]) { const id = k + ':' + it.id; if (!S.unlocks.includes(id) && reqMet(S, it.req)) { S.unlocks.push(id); fresh.push([k, it]); } }
    if (!fresh.length) return; save(); sfx.find();
    if (fresh.length <= 3) fresh.forEach(([k, it]) => toast(`🎁 ${esc(T('unlockedNew').replace('{n}', it[S.lang]))} <small>(${T(COS[k][2])})</small>`, 5000));
    else toast(`🎁 ${esc(T('unlockedNew').replace('{n}', fresh.slice(0, 3).map(([, it]) => it[S.lang]).join(', ') + ` +${fresh.length - 3}`))} <small>(🎭 ${T('wardrobe')})</small>`, 6000);
  }
  $('btnSupport').onclick = () => modal(`<h2>💖 ${T('support')}</h2><div class="row col">
    <a class="btn gold" href="https://ko-fi.com/lichstream" target="_blank" rel="noopener">☕ Ko-fi — LichStream</a>
    <a class="btn red" href="https://www.youtube.com/@LichStream" target="_blank" rel="noopener">▶ YouTube — @LichStream</a></div>
    <div class="row"><button class="btn" data-close>${T('close')}</button></div>`);

  // ---------------- v1.6 Ending ----------------
  function playEnding(done){
    const el = $('ending'); const lines = ENDING[S.lang] || ENDING.en; el.innerHTML = lines.map((l, i) => `<p style="animation-delay:${0.6 + i*2.2}s" class="${i === lines.length - 1 ? 'last' : ''}">${esc(l)}</p>`).join('') + `<button class="btn" id="endSkip">${T('skip')} ›</button>`;
    el.style.display = 'flex'; sfx.rebirth(); let closed = false;
    const close = () => { if (closed) return; closed = true; el.style.display = 'none'; el.innerHTML = ''; if (done) done(); };
    $('endSkip').onclick = close; setTimeout(close, (lines.length*2.2 + 3.5)*1000);
  }
  // ---------------- Banner / flash ----------------
  let flashA = 0, flashC = '#fff';
  function flash(c, a){ flashC = c; flashA = a; }
  function bigBanner(top, main, color, cls, sub){ const b = $('banner'), L = String(main || '').length, fz = L > 18 ? `font-size:${Math.round(Math.max(18, Math.min(72, innerWidth*0.07, innerWidth*1.6/L)))}px;` : ''; /* v2.11.2: long names shrink instead of filling the screen */
    b.innerHTML = `<div class="bTop">${esc(top)}</div><div class="bMain ${cls||''}" style="color:${color||'#fff'};${fz}">${esc(main)}</div>${sub ? `<div class="bSub">${esc(sub)}</div>` : ''}`;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

  // ---------------- Progress ----------------
  function gainXP(dt){
    if (capped() && S.t >= S.best) { S.xp = 0; return; }
    if (capped()) { if (scene === 'world') tryAutoBreak(); return; }
    const L0 = S.L; addXP(F.xpRate(S, me.moving, inWell(), buffOn()) * dt, scene === 'world');
    if (S.L !== L0) { sfx.lvl(); floaters.push({ x: me.x, y: me.y, txt: `${T('level')} ${S.L}`, c: '#9ff', life: 1.2 });
      if (capped() && S.t >= S.best && !inHv()) toast('⚠ ' + T('capReached')); }
  }
  // v2.2: every source of aura (moving, rifts, roamers, sanctum…) flows through here. Hitting the level cap of a gate you
  // have ALREADY conquered no longer wastes the rest: the gate shatters on the spot and the aura keeps flowing into the next title.
  function addXP(xp, autoTitle = true){
    const t0 = S.t; let ups = 0;
    while (xp > 0) {
      if (capped()) { if (autoTitle && S.t < S.best) { S.t++; continue; } S.xp = 0; break; }
      const need = F.xpNeed(S.L) - S.xp; if (xp >= need) { xp -= need; S.xp = 0; S.L++; ups++; } else { S.xp += xp; xp = 0; }
    }
    if (autoTitle && capped() && S.t < S.best) S.t++;
    if (capped()) S.xp = 0;
    if (S.t !== t0) { if (S.catchupFx) { if (!inHv() && Net.now() - skipToastT > 4000) { skipToastT = Net.now(); toast('💥 ' + T('gateSkip') + (S.t - t0 > 1 ? ` ×${S.t - t0}` : '')); } titleFx(t0, false); } else titleQuiet(); }
    return ups;
  }
  function titleUp(fromGate){
    const t0 = S.t; S.t += 1; if (S.t > S.best) { const first = S.t > MAX_TITLE && S.best <= MAX_TITLE; S.best = S.t; if (first) setTimeout(()=>toast('∞ ' + T('beyondUnlocked'), 6000), 2500); }
    S.xp = 0; titleFx(t0, fromGate);
  }
  function titleFx(t0, fromGate){ const oldTier = tierOf(t0);
    save(); pushLB(); sfx.title(); flash(titleColor(S.t), tierOf(S.t) !== oldTier ? 1 : (fromGate ? 0.5 : 0.2));
    bigBanner(tierOf(S.t) !== oldTier ? `${T('newTitle')} · ${tierName(S.t, S.lang)}` : T('newTitle'), tn(S.t), titleColor(S.t), titleCss(S.t));
    refreshHUD(true); Net.sendMe(meNet(), true);
  }
  // already-conquered gates shatter automatically if you clearly overpower them
  // v1.3 QoL: every Dungeon Gate you have already conquered is passed automatically (no fight)
  let skipToastT = 0;
  function tryAutoBreak(){
    if (S.t >= S.best || !capped()) return;
    if (!S.catchupFx) { S.t += 1; S.xp = 0; titleQuiet(); return; } // v2.2: quiet by default (no banner storm after rebirth)
    if (!inHv() && Net.now() - skipToastT > 4000) { skipToastT = Net.now(); toast('💥 ' + T('gateSkip')); }
    titleUp(false);
  }
  // v2.2: re-passing already-conquered gates is silent; ONE banner when you are back at your highest title (Settings can restore the old effects)
  let quietT = 0;
  function titleQuiet(){ refreshHUD(true); const now = Net.now(), done = S.t >= S.best;
    if (done || now - quietT > 3000) { quietT = now; save(); pushLB(); Net.sendMe(meNet(), true); }
    if (done) { sfx.title(); flash(titleColor(S.t), 0.5); bigBanner(T('caughtUp'), tn(S.t), titleColor(S.t), titleCss(S.t)); } }

  // ---------------- Interact / Gate ----------------
  const riftReady = i => Net.now() >= ((S.riftCD || {})[i] || 0);
  function towerPaused(){ return S.t >= MAX_TITLE && towerFloor(S.t) > towerCapOf(S) && !!S.queenDown; } // v2.4: sealed after the Empress
  function queenOwed(){ return S.t >= MAX_TITLE && towerFloor(S.t) > QUEEN_FLOOR && !S.queenDown; } // v2.4.1: climbed past 125 before v2.4 → the Empress still blocks the gate (no rollback)
  const hgDown = i => !!(S.hg || [])[i];
  function nearTarget(){
    if (fly || FALLEN.on) return null;
    if (onHvn() && room) { for (const [id, x, y, reach] of HVN.rooms[room.kind].boss || []) { const R0 = HVN.rooms[room.kind]; if (hvS().kills[id]) continue; if (Math.hypot(me.x - R0.x - x, me.y - R0.y - y) < (reach || 300)) return { kind: 'hboss', id }; }
      if (inMaze() && maze.cur === maze.ids.paint && !maze.paint.solved) { const r = maze.rooms[maze.cur]; for (let i = 0; i < 4; i++) if (Math.hypot(me.x - maze.paint.xs[i], me.y - (r.y0 + 90)) < 150) return { kind: 'paint', i }; }
      const h = hvHouse(); return h && !h.done && !h.aller && Math.hypot(me.x - h.x, me.y - h.y) < 200 ? { kind: 'hev', id: h.id, key: h.key } : null; } /* v2.13.8 · v2.27 */
    if (onHvn()) { const st = hvS().still || {}; for (let i = 0; i < WOOD_WHEELS.length; i++) { const [ci, dx, dy] = WOOD_WHEELS[i], [x, y] = woodWorld(WOOD[ci].x + dx, WOOD[ci].y + dy); const far = Math.hypot(me.x - x, me.y - y); if (!st[i] && far < 500 && !(!woodTurn && HVN.zones[1].boss.some(([id, bx, by]) => { const [qx, qy] = hvnPt(HVN.zones[1], bx, by), d = Math.hypot(me.x - qx, me.y - qy); return d < far && d < giantReach(id) && !hvS().kills[id] && hvBossShown(id, S); }))) return woodTurn && (woodTurn.hold || woodTurn.miss) ? null : { kind: 'wheel', i }; } }
    if (onHvn() && skyOnIsle(me.x, me.y) && skyRun(S)) { if (skyTurn) return null; if (!skyDone(S)) for (let i = 0; i < 5; i++) { const [x, y] = woodWorld(...SKY_WHEEL[i]); if (Math.hypot(me.x - x, me.y - y) < 380) return { kind: 'skyw', i }; } }
    if (onHvn()) { const z6 = hvnZone(6), [gx, gy] = hvnPt(z6, 0, GATE_DOOR[1] + 160); if (!hvnStairOpen(S) && (hvS().kills.h_seraphim || !hvBossShown('h_seraphim', S)) && Math.hypot(me.x - gx, me.y - gy) < 260) return { kind: 'hgate' }; // v2.13.1
      for (const z of HVN.zones) for (const [id, dx, dy] of z.boss) { const [bx, by] = hvnPt(z, dx, dy); if (hvS().kills[id] || !hvBossShown(id, S)) continue; if (Math.hypot(me.x - bx, me.y - by) < giantReach(id)) return { kind: 'hboss', id }; }
      { const [tx, ty] = [HVN.x + HVN.top.dx, HVN.y + HVN.top.dy - 300]; if (!gone(HVN.top.boss) && Math.hypot(me.x - tx, me.y - ty) < giantReach(HVN.top.boss)) return { kind: 'hboss', id: HVN.top.boss }; } return null; }
    if (S.best >= HVN.need && !S.wing && Math.hypot(me.x - EXILE.x, me.y - EXILE.y) < 170) return { kind: 'exile' };
    if (capped() && !towerPaused() && Math.hypot(me.x - GATE.x, me.y - GATE.y) < 170) return { kind: 'boss' };
    if (Net.now() >= (S.mirrorCD || 0) && Math.hypot(me.x - MIRROR_GATE.x, me.y - MIRROR_GATE.y) < 130) return { kind: 'mirror' };
    if (onHell()) { const H = hellS(); // v2.7 Map 3
      for (let i = 0; i < HELL.open; i++) { if (i > H.cl) break; const [x, y] = hallPos(i); if (!isDead(bossKey(i)) && Math.hypot(me.x - x, me.y - y) < 170) return { kind: 'hall', i };
        if (HALL_DUO[i]) { const [gx, gy] = guardPos(i); if (!isDead(bossKey(i, 1)) && Math.hypot(me.x - gx, me.y - gy) < 170) return { kind: 'hall', i, gd: 1 }; } }
      if (H.cl >= HELL.halls && !isDead('av')) for (let i = 0; i < AV_BRAZIERS.length; i++) { const b = AV_BRAZIERS[i]; if (!(H.avFire || []).includes(b.el) && Math.hypot(me.x - hellMidX(aviciY()) - b.dx, me.y - aviciY() - b.dy) < 110) return { kind: 'brz', i }; } // v2.10.11 puzzle
      { const [ax, ay] = aviPos(); if (Math.hypot(me.x - ax, me.y - ay) < 200) return H.cl >= HELL.halls ? (isDead('av') ? null : { kind: 'avici' }) : { kind: 'hseal' }; }
      { const [x, y] = altarPos(); if (Math.hypot(me.x - x, me.y - y) < 150) return { kind: 'altar' }; }
      { const [x, y] = wheelPos(); if (H.cl >= HELL_REB.needCl && Math.hypot(me.x - x, me.y - y) < 160) return { kind: 'hreb' }; }
      if (H.cl < HELL.halls) { const i = Math.min(HELL.open - 1, H.cl), [x, y] = sealPos(i); if (Math.hypot(me.x - x, me.y - y) < 220) return { kind: 'hseal' }; }
      return null; }
    if (S.best >= MAX_TITLE) { const hg = HELL_GATE; // v2.5 Quỷ Môn Quan
      for (let i = 0; i < hg.guards.length; i++) { const q = hg.guards[i]; if (hgDown(i)) continue; if (Math.hypot(me.x - hg.x - q.dx, me.y - hg.y - q.dy) < 160) return S.queenDown ? (Net.now() >= ((S.hgcd || {})[i] || 0) ? { kind: 'hg', i } : null) : { kind: 'hgLock', i }; }
      if (S.hgOpen && Math.hypot(me.x - hg.x, me.y - hg.y) < 200) return { kind: 'hgDoor' }; }
    if (S.best >= MAX_TITLE && !S.xenoOpen && Math.hypot(me.x - XENO.gate[0], me.y - XENO.gate[1]) < 160 && xenoReady(0)) return { kind: 'xeno', i: 0 };
    if (onXeno()) for (const w of ['core', 'spire']) { const [ax, ay] = xenoAbs(XENO_SPOTS[w]); if (Math.hypot(me.x - ax, me.y - ay) < 170) { const i = xenoTargetIdx(w); if (i >= 0 && xenoReady(i)) return { kind: 'xeno', i }; } }
    if (S.sanctOpen && S.best >= SANCTUM.unlockTitle) for (const sym of SYMBOLS) { if (Math.hypot(me.x - SANCTUM.x - sym.dx, me.y - SANCTUM.y - sym.dy) < (sym.center ? 150 : 120)) { const st = sanctState(sym); if (st === 'ready') return { kind: 'sanct', sym }; } }
    for (let i = 0; i < RIFTS.length; i++) if (riftReady(i) && Math.hypot(me.x - RIFTS[i][0], me.y - RIFTS[i][1]) < 140) return { kind: 'rift', i };
    const pool = unlockedBosses(S.t), now = Net.now();
    for (let i = 0; i < ROAMERS.length; i++) { const r = roamerAt(i, now, pool); if (now >= ((S.roamCD || {})[i] || 0) && Math.hypot(me.x - r.x, me.y - r.y) < 150) return { kind: 'roam', i, r }; }
    if (echo && Math.hypot(me.x - echo.x, me.y - echo.y) < 150) return { kind: 'echo' };
    if ((S.best || 0) >= SPACE_CRACK.need && Math.hypot(me.x - SPACE_CRACK.x, me.y - SPACE_CRACK.y) < 140) return { kind: 'crack' }; /* v2.12.7 */
    return null;
  }
  function interact(){
    if (scene !== 'world') return;
    const tg = nearTarget(); if (!tg) return;
    if (tg.kind === 'hev') return hvEvOpen(tg.id, tg.key);
    if (tg.kind === 'wheel') return woodSpin(tg.i); if (tg.kind === 'skyw') return skySpin(tg.i);
    if (tg.kind === 'paint') { const v = HVL.pick(maze, tg.i); if (v === 'open') { synth('libOpen'); flash('#d0fff0', 0.4); me.shake = Math.max(me.shake || 0, 5); } else if (v === 'wrong') { synth('lock'); flash('#201030', 0.5); me.shake = Math.max(me.shake || 0, 6); } else synth('lock'); return; }
    if (tg.kind === 'hall') return startHall(tg.i, tg.gd); if (tg.kind === 'avici') return startAvici(); if (tg.kind === 'brz') return lightBrazier(tg.i); if (tg.kind === 'aviLock') return toast('🔒 ' + T('avLock'), 4000); if (tg.kind === 'altar') return openAltar(); if (tg.kind === 'hreb') return openWheel(); if (tg.kind === 'hseal') return toast('🔒 ' + (hellS().cl >= HELL.halls - 1 ? T('avLock') : T('hallSealed')), 4000);
    if (tg.kind === 'hg') return startHG(tg.i); if (tg.kind === 'hgLock') return toast('🔒 ' + T('hgLocked'), 4000); if (tg.kind === 'hgDoor') return hellEnter();
    if (tg.kind === 'boss') startBoss(); else if (tg.kind === 'xeno') startXeno(tg.i); else if (tg.kind === 'sanct') startSanct(tg.sym); else if (tg.kind === 'mirror') startMirror(); else if (tg.kind === 'roam') startRoam(tg.r); else if (tg.kind === 'echo') startEcho(); else if (tg.kind === 'exile') startExile(); else if (tg.kind === 'hgate') modal(`<h2>⛩ ${T('hvnGate')}</h2><p style="white-space:pre-line">${esc(T('hvnGateLock').replace('{n}', S.hvnConq || 0).replace('{m}', HVN.conqNeed))}</p><div class="row"><button class="btn" data-close>OK</button></div>`);
    else if (tg.kind === 'hboss') { const D = HV_BOSS[tg.id], H = hvS(), B = tg.id === 'h_unwritten' && !H.kills[tg.id] ? { en: '???', vi: '???' } : R.HEAVEN_BOSSES.find(b => b.id === tg.id) || {};
      if (!D) { modal(`<h2>✦ ${esc(B[S.lang] || '')}</h2><p>${esc(T('hvnBossSoon'))}</p><div class="row">${TESTER ? '<button class="btn red" id="hvTry">TEST fight</button>' : ''}<button class="btn" data-close>OK</button></div>`); if (TESTER) $('hvTry').onclick = () => { closeModal(); startHvBoss(tg.id, true); }; }
      else if (H.kills[tg.id]) modal(`<h2>✦ ${esc(B[S.lang] || '')}</h2><p class="muted">${esc(T('hvFallen'))}</p><div class="row"><button class="btn" data-close>OK</button></div>`);
      else { modal(`<h2>✦ ${esc(B[S.lang] || '')}</h2><p><b>${T('hvBossLv').replace('{n}', tg.id === 'h_unwritten' ? '???' : num(D.lv))}</b></p><div class="row"><button class="btn red" id="hvGo">${T('hvFight')}</button><button class="btn" data-close>${T('close')}</button></div>`);
        $('hvGo').onclick = () => { closeModal(); startHvBoss(tg.id); }; } } else if (tg.kind === 'crack') modal(`<h2>🌌</h2><p style="white-space:pre-line">${esc(T('crackD'))}</p><div class="row"><button class="btn" data-close>OK</button></div>`); else startRift(tg.i);
  }
  $('gateBtn').onclick = interact;
  /* v2.14.0 test mode: only on a local copy (localhost / 127.0.0.1 / a file) or when config.js sets window.GODK_TEST = true and the page comes from a computer in your own network (to test on a phone). v3.0.1 a public address never has it, whatever config.js says */
  const TESTER = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || (window.GODK_TEST === true && /^(192\.168|10\.\d+|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(location.hostname));
  window.GODK_TESTER = TESTER; let tWin = false; /* tester: win every Heaven fight instantly (not saved) */
  /* v3.1.0 the small panel of the fallen Heaven: places to jump to, a faster walk, the way out */
  function fzPanel(){ const b = (k, l) => `<button class="btn" data-fz="${k}">${l}</button>`; modal(`<h2>TEST · Heaven — Collapsed</h2><p class="muted">Nothing here touches your real run. Hold Shift to walk fast.</p><div class="row" style="flex-wrap:wrap;gap:6px">${FL.STOPS.map(([n], i) => b(i, 'Go: ' + n)).join(' ')}</div><div class="row" style="flex-wrap:wrap;gap:6px">${b('spd', 'Speed: x' + tSpd)} ${b('out', 'Back to the whole Heaven')}</div>`);
    document.querySelectorAll('[data-fz]').forEach(x => x.onclick = () => { const k = x.dataset.fz; closeModal(); if (k === 'spd') { tSpd = tSpd === 1 ? 3 : tSpd === 3 ? 6 : 1; fzPanel(); } else if (k === 'out') fzLeave(); else { if (k === '0') fzDone = 0; fzGo(...FL.STOPS[+k][1]); } }); }
  $('hvnTest').onclick = () => { if (FALLEN.on) { fzPanel(); return; } const H = hvS(); const b = (k, l) => `<button class="btn" data-tk="${k}">${l}</button>`;
    modal(`<h2>TEST</h2><p class="muted">Heaven Lv ${Math.floor(H.lv)} · base ${Math.floor(H.base)} · ${Math.ceil(H.m)} m</p><div class="row" style="flex-wrap:wrap;gap:6px">
      <input id="tLv" type="number" min="1" value="${Math.floor(H.lv)}" style="width:110px"> ${b('lv', 'Set Lv')} ${b('m', '+1000 m')} ${b('win', 'Instant win: ' + (tWin ? 'ON' : 'off'))} ${b('end', 'End run now')} ${b('zev', 'Zone event: ' + (zForce ? zForce.id : 'real'))} ${b('zevT', 'Zone events: next 10 min')} ${b('boss', 'Respawn bosses')}
      ${b('br', 'Bridge: ' + (S.hvnBridge ? 'mended' : 'broken'))} ${b('thr', 'Go: Threshold')} ${b('city', 'Go: Holy City')} ${b('isle', 'Go: Hidden isle')} ${b('tree', 'Go: World Tree')} ${b('wood', 'Go: Sun-Moon wood')} ${b('flip', 'Flip day/night')} ${b('bars', 'Lift / drop the two new bars')} ${b('bow', 'Rainbow: tree felled, wheels free')} ${b('bow3', 'Go: Broken Sky (new riddle)')} ${b('sky1', 'Riddle: one step')} ${b('sky9', 'Riddle: solved')} ${b('hid', 'Hidden five: all but the last')} ${b('pil0', 'Start zone: lantern trail')} ${b('pil9', 'Start zone: trail done')} ${b('treef', 'Fight: World Tree')} ${OLY.map((L, i) => b('o' + i, 'Olympus ' + (i < OLY_UNDER ? i + 1 : 'below') + ': ' + L.en)).join(' ')} ${b('opass', 'Fell this layer')} ${b('oseed', 'Give 6 seeds')} ${b('obowl', 'Go: statue')} ${b('g_h_seraphim', 'Go: Seraphim')} ${b('g_h_deus', 'Go: Deus')} ${b('fall', 'Heaven falls (scene)')} ${b('crown', 'After Deus: ' + (S.hvnFall ? 'on' : 'off'))} ${b('wall', 'See all attacks + weapons: ' + (S.crownAll ? 'on' : 'off'))} ${b('hwing', 'Hidden wings')} ${GATE_WINGS.map((w, i) => b('wg' + i, 'Go: ' + w.en)).join(' ')} ${DAYS.map((d, i) => b('dy' + i, 'Go: ' + d.en)).join(' ')} ${b('ser', 'Preview: Seraphim falls')} ${b('reset', 'Reset Heaven')}</div><p class="muted">Heaven — Collapsed (draft, only here in test mode)</p><div class="row" style="flex-wrap:wrap;gap:6px">${b('fz', 'Fly there: from the throne')} ${FL.STOPS.map(([n], i) => b('fz' + i, 'Go: ' + n)).join(' ')}</div><div class="row" style="flex-wrap:wrap;gap:6px"><select id="tEv">${HV_EV.map(e => `<option value="${e[0]}">${e[1][0]}</option>`).join('')}</select>${b('evo', 'Open event')} ${b('evr', 'Reset house events')} ${b('aller', 'Next new house: Allerias')}</div><p class="muted">Cheats (tester only) · hold Shift to run</p><div class="row" style="flex-wrap:wrap;gap:6px">${b('spd', 'Speed: x' + tSpd)} ${b('free', 'Free meters: ' + (tFree ? 'ON' : 'off'))}</div><p class="muted">Library · key: ${H.libKey ? 'yes' : 'no'}</p><div class="row" style="flex-wrap:wrap;gap:6px">${b('lib', 'Go: Library door')} ${b('maze', 'Enter library')} ${[['hub', 'Great hall'], ['paint', 'Paintings'], ['flip', 'Turning room'], ['bridge', 'Lost book'], ['balcony', 'Balcony'], ['long_v', 'Long + stair'], ['star', 'Shy door'], ['dark', 'Dark'], ['clock', 'Clock'], ['ink', 'Ink'], ['heart', 'Ophanim'], ['seal', 'Locked door'], ['path', 'Long path']].map(([k, n]) => b('lz_' + k, n)).join('')} ${b('lkill', 'Fell all library bosses')} ${b('lkey', 'Get key')} ${b('lmap', 'Show map')} ${b('mfight', 'Fight: ???')} ${b('ldone', 'Library finished: ' + ((H.ever || {}).h_ophanim ? 'yes' : 'no'))} ${b('yard', 'Go: Back yard')}</div><p class="muted">Wing level: ${S.wingDev == null ? 'auto (' + wingLevel() + ')' : S.wingDev}</p><div class="row" style="flex-wrap:wrap;gap:6px">${b('wa', 'auto')}${[0, 1, 2, 3, 4, 5].map(i => b('w' + i, i)).join('')}</div><div class="row"><button class="btn" data-close>Close</button></div>`);
    document.querySelectorAll('[data-tk]').forEach(x => x.onclick = () => { const k = x.dataset.tk, pick = $('tEv').value;
      if (/^(thr|city|isle|tree|wood|bow|lib|yard|g_|obowl|o\d)/.test(k)) { room = null; maze = null; }
      if (k === 'wood') { [me.x, me.y] = woodWorld(WOOD[0].x, WOOD[0].y); cam.x = me.x; cam.y = me.y; }
      if (k === 'fall') { S.hvnFall = 1; H.fallP = 1; H.ever.h_deus = 1; setTimeout(fallStart, 300); } if (k === 'crown') { if (S.hvnFall) delete S.hvnFall; else { S.hvnFall = 1; H.ever.h_deus = 1; } } if (k === 'wall') { S.hvnFall = 1; S.crownAll = S.crownAll ? 0 : 1; } if (k === 'hwing') hidWing(); if (k === 'fz') { closeModal(); flyStart('up', 1); return; } if (/^fz\d$/.test(k)) fzGo(...FL.STOPS[+k[2]][1]);
      if (k === 'flip') { H.night = H.night ? 0 : 1; if (woodNear(me.x, me.y) && !woodWalk(me.x, me.y, S)) { const c = woodArea(me.x, me.y, null); if (c) [me.x, me.y] = woodWorld(c.x, c.y); } }
      if (k === 'bow') { H.kills.h_yggdrasil = H.kills.h_hades = 1; H.still = {}; H.sky = null; [me.x, me.y] = woodWorld(WOOD[8].x - 60, WOOD[8].y + 160); cam.x = me.x; cam.y = me.y; }
      if (k === 'bow3') { H.kills.h_yggdrasil = H.kills.h_hades = 1; H.still = { 0: 1, 1: 1, 2: 1 }; skyBegin(); [me.x, me.y] = woodWorld(SKY[0].x, SKY[0].y + 760); cam.x = me.x; cam.y = me.y; }
      if (k === 'pil0' || k === 'pil9') { H.kills.h_yggdrasil = 1; delete H.kills.h_pilgrim; H.pil = { s: 1 + Math.floor(Math.random()*99983), n: k === 'pil9' ? PIL_N : 0 }; room = null; maze = null; [me.x, me.y] = hvnPt(HVN.zones[0], 0, k === 'pil9' ? 5600 : 4600); cam.x = me.x; cam.y = me.y; }
      if (k === 'sky9' && H.sky) { H.sky.h = skyPuz(H.sky.s).want; H.sky.done = 1; }
      if (k === 'sky1' && H.sky && !H.sky.done) { const p = skyPuz(H.sky.s), at = skyLandAt(...woodXY(me.x, me.y)), sol = skySolve(p.ways, H.sky.h, p.want, at && at.i < 5 ? at.i : 0); if (sol && sol.path[1] !== undefined) { const q = sol.path[1] >> 5; if (at && q === at.i) skySpin(q); else { [me.x, me.y] = woodWorld(SKY_WHEEL[q][0], SKY_WHEEL[q][1] + 250); cam.x = me.x; cam.y = me.y; } } }
      if (k === 'hid') for (const id of HV_HIDDEN) if (id !== 'h_skollhati') H.kills[id] = H.ever[id] = 1;
      if (k === 'bars') { const up = !H.ever.h_lucifer; for (const id of ['h_lucifer', 'h_yggdrasil']) { if (up) H.ever[id] = 1; else delete H.ever[id]; } if (up) H.kills.h_yggdrasil = 1; else delete H.kills.h_yggdrasil; }
      if (/^o\d$/.test(k)) { const L = OLY[+k[1]]; me.x = L.cx; me.y = L.cy + OLY_FROM_BELOW[1]; cam.x = me.x; cam.y = me.y; }
      if (k === 'opass') { const L = olyLayerAt(me.x, me.y); if (L) H.kills[L.boss] = 1; }
      if (k === 'oseed') { H.oSeed = {}; for (let i = 0; i < OLY_UNDER; i++) H.oSeed[i] = 1; }
      if (k === 'obowl') { me.x = OLY[0].cx + OLY_STATUE[0]; me.y = OLY[0].cy + OLY_STATUE[1] + 420; cam.x = me.x; cam.y = me.y; }
      if (k === 'spd') tSpd = tSpd === 1 ? 3 : tSpd === 3 ? 6 : 1; if (k === 'free') tFree = !tFree;
      if (k === 'lib') { const [ax, ay] = libDoor(); me.x = ax; me.y = ay + 300; cam.x = me.x; cam.y = me.y; }
      if (k === 'ldone') { if (H.ever.h_ophanim) delete H.ever.h_ophanim; else H.ever.h_ophanim = 1; }
      if (k === 'yard') { yardEnter(); cam.x = me.x; cam.y = me.y; }
      if (k === 'maze') mazeEnter(libDoor());
      if (/^(lz_|lmap)/.test(k)) { if (!inMaze()) mazeEnter(libDoor());
        if (k === 'lmap') maze.rooms.forEach(q => { if (q.cell) maze.seen.add(q.id); });
        else { const q = maze.rooms.find(q => q.type === k.slice(3)), d = q.doors.find(d => d.kind === 'link' && (!q.chasm || d.side !== q.chasm.side)) || q.doors.find(d => d.kind === 'back') || q.doors[0];
          HVL.goto(maze, me, q.id, HVL.inside(q, d.side, d.x), d.side); mazeArrive(); } }
      if (k === 'lkill') LIB_ALL().forEach(id => { H.kills[id] = 1; });
      if (k === 'lkey') H.libKey = 1;
      if (k === 'zev') { zForce = HV_ZEV[zForce ? HV_ZEV.indexOf(zForce) + 1 : 0] || null; if (S.hvZe) S.hvZe.u = {}; } if (k === 'zevT') zShift++; if (k === 'aller') allerNext = 1; if (k === 'evr') { H.ev = {}; H.evd = {}; H.bf = []; H.charm = 0; H.amb = 0; H.evf = null; }
      if (k === 'lv') { H.lv = Math.max(1, +$('tLv').value || 1); H.xp = 0; } if (k === 'm') H.m += 1000; if (k === 'win') tWin = !tWin; if (k === 'boss') H.kills = {}; if (k === 'br') S.hvnBridge = S.hvnBridge ? 0 : 1;
      if (k === 'thr') { const [ax, ay] = hvnIsleAt(1, 1); me.x = ax; me.y = ay; cam.x = ax; cam.y = ay; room = null; reveal = { t: 0 }; }
      if (k === 'city') { const z = hvnZone(3); me.x = HVN.x + z.x - 6400; me.y = HVN.y + z.y + 600; cam.x = me.x; cam.y = me.y; }
      if (k === 'isle') { S.hvnBridge = 1; const z = hvnZone(3); me.x = HVN.x + z.x + 19500; me.y = HVN.y + z.y - 9100; cam.x = me.x; cam.y = me.y; room = null; }
      if (k === 'ser') { S.hvnBridge = 1; hvWhisperIn(200); }
      if (k === 'tree') { [me.x, me.y] = woodWorld(WOOD[11].x, WOOD[11].y + 700); cam.x = me.x; cam.y = me.y; room = null; }
      if (/^wg\d$/.test(k) || /^dy\d$/.test(k)) { const i = +k[2], d = DAYS[i], [x, y] = k[0] === 'w' ? gateWorld(...GATE_WINGS[i].at(0.35)) : [HVN.x + d.x + d.a[0]*0.8, HVN.y + d.y + d.a[1]*0.8]; if (k[0] === "d") S.hvnTop = 1; me.x = x; me.y = y; cam.x = x; cam.y = y; room = null; maze = null; }   /* v2.47 */
      if (k.startsWith('g_')) { const g = giants().find(q => q.id === k.slice(2)); if (g) { if (g.id === HVN.top.boss) S.hvnTop = 1; me.x = g.x; me.y = g.y + 500; cam.x = me.x; cam.y = me.y; room = null; } }
      if (k === 'reset') { delete S.hv; delete S.hvnTop; hvS(); } if (/^w[a0-5]$/.test(k)) { if (k === 'wa') delete S.wingDev; else S.wingDev = +k[1]; Net.sendMe(meNet(), true); } save(); closeModal(); if (k === 'treef') startHvBoss('h_yggdrasil', true); if (k === 'mfight') startHvBoss('h_unwritten', true); if (k === 'end') hvEndRun(); if (k === 'evo') hvEvOpen(pick); }); };
  /* ═══ v2.36 the Infinite Library: rooms joined by doors, placed anew every time you go in ═══ */
  let maze = null, libT = 0;   /* the library you are in · time until the key falls */
  let tSpd = 1, tFree = false;   /* tester cheats (never saved, never on the live site) */
  const inMaze = () => !!room && room.kind === 'maze' && !!maze;
  /* the great door opens once the two great keepers below have fallen at least once */
  const libFree = () => { const e = hvS().ever || {}; return !!(e.h_cherub && e.h_commander); };
  const libDoor = () => hvnPt(hvnZone(5), 0, 0);
  /* v2.38 the great door swings open little by little as you come near (0 shut … 1 open) */
  let libGate = 0, yardGate = 0, yardArmed = 1;
  function libDoorTick(dt){ if (FALLEN.on) { libGate = 0.34; yardGate = 0.2; return; } const [lx, ly] = libDoor(), ease = (at, want) => Math.max(0, Math.min(1, at + Math.max(-dt*0.55, Math.min(dt*0.55, want - at))));
    const near = (x, y, open, was) => { let want = 0; if (onHvn() && !room && open && me.y > y - 60) want = Math.max(0, Math.min(1, (1350 - Math.hypot((me.x - x)*0.8, me.y - y))/900));
      if (want > 0 && was <= 0) { synth('libOpen'); me.shake = Math.max(me.shake || 0, 2); } return want; };
    if (inMaze()) { libGate = yardGate = 1; return; }   /* they stay open behind you */
    libGate = ease(libGate, near(lx, ly, libFree(), libGate));
    yardGate = ease(yardGate, near(lx + LIB_YARD.x, ly + LIB_YARD.y0, libDone(), yardGate)); }
  /* v2.37 the back yard: opens from the heart of the library once Ophanim has ever fallen */
  const libDone = () => !!(hvS().ever || {}).h_ophanim;
  const steering = () => ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k => keys[k]) || (joy.on && Math.hypot(joy.dx, joy.dy) > 8);   /* a direction is being held */
  const inYard = (x = me.x, y = me.y) => { if (room) return false; const [ox, oy] = hvnPt(hvnZone(5), LIB_YARD.x, 0); return Math.abs(x - ox) <= LIB_YARD.hw && y >= oy + LIB_YARD.y0 && y <= oy + LIB_YARD.y1; };
  const libWay = r => [r.cx + 540, r.cy - 430];   /* where the way out stands in the heart room */
  function yardEnter(){ const [ox, oy] = hvnPt(hvnZone(5), LIB_YARD.x, 0); me.x = ox; me.y = oy + LIB_YARD.y0 + 260; room = null; hvLast = null; hvnZ = 5; zoneTitle(T('hvnRm_yard'), '', 1); yardArmed = 0; }
  function yardBack(){ if (!maze) mazeEnter(libDoor()); const h = maze.rooms[maze.heart], [px, py] = libWay(h); HVL.goto(maze, me, h.id, [px, py + 190], null); room = { kind: 'maze', back: libDoor(), armed: false, far: 460, ax: me.x, ay: me.y }; mazeArrive(); }   /* far: walk off the light first, so a held key does not throw you straight out again */
  const mazeBoss = (id, [x, y], reach) => [id, x - HVN.rooms.maze.x, y - HVN.rooms.maze.y, reach];
  const LIB_ALL = () => HVL_KEEPERS.concat('h_ophanim');
  const libPower = r => r.type === 'path' ? HVR.pathP : Math.min(24000, Math.round(5500*Math.pow(1.23, Math.max(0, r.depth - 1))/100)*100);
  /* who stands in this room, and how strong its foes are */
  function mazeRoom(){ const r = maze.rooms[maze.cur], i = maze.keepers.indexOf(maze.cur), list = [];
    if (i >= 0) list.push(mazeBoss(HVL_KEEPERS[i], r.keeper, 300));
    if (maze.cur === maze.heart) list.push(mazeBoss('h_ophanim', r.keeper, 650));
    if (r.type === 'path' && maze.appear && maze.appear.done) list.push(mazeBoss('h_unwritten', [maze.hidden.x, maze.hidden.y - 180], 520));
    HVN.rooms.maze.boss = list; HVN.rooms.maze.p = libPower(r); }
  /* the camera stays with the room: nothing of the others is ever seen */
  function mazeCam(tx, ty, z){ const r = maze.rooms[maze.cur], hw = W/2/z, hh = H/2/(z*R.SQ), ax = r.x0 - 240, bx = r.x1 + 240, ay = r.y0 - 520, by = r.y1 + 230;
    return [(bx - ax)/2 <= hw ? r.cx : Math.max(ax + hw, Math.min(bx - hw, tx)), (by - ay)/2 <= hh ? (ay + by)/2 : Math.max(ay + hh, Math.min(by - hh, ty))]; }
  function mazeArrive(){ mazeRoom(); [cam.x, cam.y] = mazeCam(me.x, me.y, cam.z); hvLast = null; room.armed = false; peek = null; inG = null; R.hvlWarm(maze);
    if (maze.appear && !maze.appear.done && maze.rooms[maze.cur].type !== 'path') maze.appear = null; }
  /* v2.38 beaten on the long way: back to where it starts */
  function pathThrow(){ if (!inMaze() || maze.rooms[maze.cur].type !== 'path') return; const r = maze.rooms[maze.cur], [x, y] = HVL.inside(r, 's'); maze.appear = null; HVL.goto(maze, me, r.id, [x, y - 70], 's'); hvS().enc = 0; mazeArrive(); zoneTitle(T('hvnRm_maze'), '', 1); toast('✦ ' + T('libPushed'), 5000); }
  function mazeEnter(back, seed){ const H_ = hvS(), sd = seed === undefined ? (Math.random()*4294967296) >>> 0 : seed; maze = HVL.build(sd, HVL_KEEPERS.length); maze.seed0 = sd; maze.taken = H_.libTaken || (H_.libTaken = {}); maze.openAt = 0;   /* a chest is found once per run */
    me.x = maze.start[0]; me.y = maze.start[1]; room = { kind: 'maze', back, armed: false, ax: me.x, ay: me.y }; mazeArrive(); zoneTitle(T('hvnRm_maze'), '', 1); }
  /* go through a door of this room */
  function mazeDoor(d){
    if (d.kind === 'seal') {
      if (!maze.doorOpen) { if (!hvS().libKey) { if (time - lockT > 1.8) { lockT = time; synth('lock'); me.shake = Math.max(me.shake || 0, 3); toast('✦ ' + T('libLocked'), 2200); } return; }
        maze.doorOpen = 1; maze.openAt = time + 0.9; synth('libOpen'); me.shake = Math.max(me.shake || 0, 6); return; }
      if (time < maze.openAt) return; }
    synth('door'); roomGo(() => { HVL.pass(maze, me, d); mazeArrive(); if (maze.rooms[maze.cur].type === 'path') hvS().enc = 0; }); }
  function mazeTick(dt){ if (!inMaze() || fight || rtr || strike || fly) return;
    const r = maze.rooms[maze.cur], H_ = hvS(), K = H_.kills, bx = me.x, by = me.y, ev = HVL.tick(maze, dt, me);
    if (hvLast) { hvLast[0] += me.x - bx; hvLast[1] += me.y - by; }   /* being pushed costs no meters */
    if (r.type === 'entry') { const [ex, ey] = maze.exit; if (!room.armed && Math.hypot(me.x - ex, me.y - ey) > 170) room.armed = true;
      if (room.armed && Math.hypot(me.x - ex, (me.y - ey)*1.4) < 95) { const b = room.back; synth('door'); roomGo(() => { me.x = b[0]; me.y = b[1] + 110; room = null; maze = null; hvLast = null; }); return; } }
    if (maze.cur === maze.heart && libDone()) { const [px, py] = libWay(r), d = Math.hypot(me.x - px, (me.y - py)*1.4); if (!room.armed && (!steering() || d > (room.far || 170))) room.armed = true;
      if (room.armed && d < 95) { synth('door'); roomGo(yardEnter); return; } }
    for (const v of ev) {
      if (v.e === 'door') mazeDoor(v.d);
      else if (v.e === 'flip') { synth('libBlank'); me.shake = Math.max(me.shake || 0, 4); }
      else if (v.e === 'book') { synth('libKey'); floaters.push({ x: me.x, y: me.y - 130, txt: '✦', c: '#ffd0b0', life: 1.6 }); }
      else if (v.e === 'bridge') { synth('libBridge'); flash('#fff0c0', 0.3); }
      else if (v.e === 'chest') { H_.m += v.c.m; save(); synth('libKey'); flash('#ffe9a0', 0.3); floaters.push({ x: me.x, y: me.y - 130, txt: '+' + v.c.m + ' ' + T('hvM'), c: '#ffe9a0', life: 2.4 }); }
      else if (v.e === 'key') { H_.libKey = 1; maze.key = null; save(); synth('libKey'); flash('#fff0b0', 0.5); toast('✦ ' + T('libKeyGot'), 4000); }
      else if (v.e === 'shy') synth(v.open ? 'door' : 'lock');
      else if (v.e === 'stair') { synth('door'); roomGo(() => { const R1 = maze.rooms[v.s.to], s1 = R1.stairs[0]; HVL.goto(maze, me, R1.id, [s1.x, s1.y + 130], null); mazeArrive(); }); } }
    /* all seven keepers down: somewhere in the library a key falls */
    if (!H_.libKey && !maze.key && !maze.doorOpen && !K.h_unwritten && LIB_ALL().every(id => K[id]) && hvWoken(S, 'h_unwritten') && $('modal').style.display !== 'flex') { libT += dt; if (libT > 2.5) { libT = 0;
        const cand = maze.rooms.filter(q => q.cell && q.id !== maze.cur && !['entry', 'hub', 'seal'].includes(q.type)), q = cand[Math.floor(Math.random()*cand.length)], [x, y] = HVL.spot(maze, q);
        maze.key = { room: q.id, x, y }; synth('libKey'); flash('#ffe9a0', 0.35); toast('✦ ' + T('libDrop'), 6000); } }
    /* the end of the long way: the one that was never written */
    if (maze.cur === maze.ids.path && !K.h_unwritten && !maze.appear && me.y < maze.hidden.y + 820) { maze.appear = { t: 0 }; synth('libAppear'); flash('#ffffff', 0.9); }
    if (maze.appear) { maze.appear.t += dt; if (maze.appear.t > 6.6 && !maze.appear.done) { maze.appear.done = 1; mazeRoom(); } } }
  /* a dark room: a veil with holes where you (and the crystals) are */
  function mazeVeil(){ const r = maze.rooms[maze.cur]; if (r.type !== 'dark') return; const z = cam.z;
    const [x0, y0] = w2s(r.x0 - 90, r.y0 - 90), [x1, y1] = w2s(r.x1 + 90, r.y1 + 80), [px, py] = w2s(me.x, me.y - 40), lights = [[px, py, 620*z*(1 + 0.02*Math.sin(time*5))]];
    for (const c of r.crystals) { const [sx, sy] = w2s(c.x, c.y - 60); lights.push([sx, sy, c.r*z]); }
    for (const d of r.doors) { const [sx, sy] = w2s(d.x, d.y - (d.side === 'n' ? 150 : 40)); lights.push([sx, sy, 260*z]); }
    for (const [id, x, y] of HVN.rooms.maze.boss) { const [sx, sy] = w2s(HVN.rooms.maze.x + x, HVN.rooms.maze.y + y - 260); if (!hvS().kills[id]) lights.push([sx, sy, 330*z]); }
    R.hvlDark(ctx, W, H, [x0, y0 - 280*z, x1, y1], lights); }
  /* the lines that write themselves as the blank room wakes */
  function mazeLore(){ const a = maze && maze.appear; if (!a || a.t > 9.5 || fight) return; const L = HV_UNWRITTEN_LORE[S.lang === 'vi' ? 1 : 0], fs = W < 700 ? 15 : 22;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = `italic ${fs}px ${FONT}`; ctx.globalAlpha = Math.max(0, Math.min(1, (9.5 - a.t)/1.2, a.t));
    const top = H*(W < 700 ? 0.56 : 0.62), lh = fs*1.75, g = ctx.createLinearGradient(0, top - lh*1.6, 0, top + lh*4.4); g.addColorStop(0, 'rgba(4,2,10,0)'); g.addColorStop(0.3, 'rgba(4,2,10,0.66)'); g.addColorStop(0.7, 'rgba(4,2,10,0.66)'); g.addColorStop(1, 'rgba(4,2,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, top - lh*1.6, W, lh*6);   /* under you, never over its face */
    ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillStyle = '#ffffff';
    L.forEach((line, i) => { const n = Math.max(0, Math.min(line.length, Math.floor((a.t - 0.5 - i*1.5)*34))); ctx.fillText(line.slice(0, n), W/2, top + i*lh); }); ctx.restore(); }
  /* ═══ v2.14.0 Heaven runs ═══ */
  function hvS(){ if (!S.hv || S.hv.lv == null) S.hv = { lv: 1, xp: 0, base: 1, m: HVR.m, enc: 0, on: 1, kills: {}, ever: {}, afkD: '', afkN: 0 }; return S.hv; }
  let lvFx = null;   /* the light of a new level: { t } */
  function hvXp(n, tag){ const H = hvS(), l0 = Math.floor(H.lv); H.xp += n; while (H.xp >= hvNeed(Math.floor(H.lv))) { H.xp -= hvNeed(Math.floor(H.lv)); H.lv = Math.floor(H.lv) + 1; }
    const l1 = Math.floor(H.lv), el = $('lvUp'); if (!(n > 0)) return;   /* v2.46 one clear card: the new level, how many levels, how much EXP */
    el.innerHTML = (l1 > l0 ? `<b>${T('hvLvUp').replace('{n}', num(l1))}</b><i>+${num(l1 - l0)}</i>` : '') + `<span>+${fmt(n)} EXP${tag ? ` <em>${tag}</em>` : ''}</span>`; el.classList.remove('show', 'up'); void el.offsetWidth; el.classList.add('show'); if (l1 > l0) { el.classList.add('up'); lvFx = { t: 0, big: Math.min(1, (l1 - l0)/Math.max(8, l0*0.03)) }; sfx.lvl(); } }
  const hvKillXp = (el, kind) => el*el*(kind === 'gate' ? HVR.xpGate : kind === 'elite' ? HVR.xpElite : kind === 'side' ? HVR.xpSide : kind === 'final' ? HVR.xpFinal : HVR.xpMob);
  /* v2.45 HP, ATK and DEF are the same in Heaven as anywhere. The level gap lives in the blows only: P = what you deal, Q = what you take (blessings and curses work on these two as well), and both sides' chance to crit */
  function hvApplyGap(el){ const f = fight, [P, Q, C, D] = hvGap(hvRatio(hvS().lv, el));
    f.hv = { el, P: P*Math.max(0.5, 1 + hvB('might') - hvB('frail')), Q: Q*Math.max(0.6, 1 - hvB('ward') + hvB('hunted'))/Math.max(0.5, 1 + hvB('vigor') - hvB('thin')) };
    f.L.st = Object.assign({}, f.L.st, { crit: Math.min(1, (f.L.st.crit || 0)*C + hvB('keen')) }); f.Rt.st.crit = Math.min(0.9, (f.Rt.st.crit || 0)*D);
    if (f.petShield) f.petShield /= f.hv.Q;   /* it soaks the same share of your HP whatever the gap */
    if (tWin) { f.Rt.st.hp = f.Rt.hp = 1; f.Rt.el = null; } }
  /* the numbers that fly up say what really landed */
  function hvNums(f){ if (f.hv) for (const n of f.nums) if (!n.gk) { n.gk = 1; if (n.v && !n.heal) n.v *= n.side === 'R' ? f.hv.P : f.hv.Q; } }
  /* the foes that live where you stand (null: nothing lives here) */
  function hvPoolHere(w, zid){
    if (inMaze()) { const type = maze.rooms[maze.cur].type, ids = HVL_POOL[type]; return ids && !(type === 'path' && maze.appear) ? { mob: ids.filter(i => i.startsWith('hm_')), elite: ids.filter(i => i.startsWith('he_')), rate: HVR.eliteLib } : null; }
    if (typeof w === 'object') { const B = !room && HV_BRIDGE[w.link.join('-')]; return B ? foePair2(B) : null; }   /* v2.41 every bridge has its own */
    if (zid === 5) return room ? null : foePair2(HV_BRIDGE[inYard() ? '4-5' : '3-5']);   /* v2.48 the causeway and the back yard share the foes of the bridge they lead to */
    if (zid === 6 || zid === 7) return zid === 6 ? gatePool(me.x, me.y) : dayPool(me.x, me.y);   /* v2.47 */
    if (zid === 2) return room || inYard() ? null : woodPool(me.x, me.y, S);   /* v2.42 one walker by day, another by night */
    return !room && HV_POOL[zid] && hvnPower(me.x, me.y, w) > 0 ? hvFoes(zid, hvnPower(me.x, me.y, w)) : null; }
  /* ═══ v3.0.7 zone events (data: js/hvzone.js) ═══ */
  let zShift = 0, zForce = null, zHere = null, zT = 0, zIn = 0, zTold = '';   /* zShift, zForce: tester only · zHere = { key, e, left } for the ground you stand on */
  const zevNow = () => Net.now() + zShift*ZEV.T, zevWin = () => Math.floor(zevNow()/ZEV.T);
  const zevUsed = () => { const w = zevWin(); if (!S.hvZe || S.hvZe.w !== w) S.hvZe = { w, u: {} }; return S.hvZe.u; };
  /* which small zone is this? every one has an elite of its own, so that names it. A hall with a living boss is one too. Deus stands outside all of this */
  function zevKey(){ if (!onHvn()) return null; const K = hvS().kills, alive = id => !K[id] && !(HV_BOSS[id] || {}).end; if (room && !inMaze()) return (HVN.rooms[room.kind].boss || []).some(b => alive(b[0])) ? ['room:' + room.kind, false] : null;
    if (!room && Math.hypot(me.x - HVN.x - HVN.top.dx, me.y - HVN.y - HVN.top.dy) < ZEV_TOP) return null;
    const w = hvnWhere(me.x, me.y, S), zid = typeof w === 'number' ? w : 0, p = hvPoolHere(w, zid), hunt = !!p && p.elite.length > 0 && p.mob.length > 0;
    if (inMaze()) { if (p) return ['lib:' + maze.rooms[maze.cur].type, hunt]; const r = maze.rooms[maze.cur], q = HVN.rooms.maze, b = (q.boss || []).find(b => alive(b[0]) && Math.abs(q.x + b[1] - r.cx) < r.w/2 && Math.abs(q.y + b[2] - r.cy) < r.h/2); return b ? ['lib:' + b[0], false] : null; }
    if (!p) return null; const c = zid === 2 && !(skyNear(me.x, me.y) && skyArea(me.x, me.y, S)) && woodArea(me.x, me.y, S);   /* other foes by day and by night, still the same clearing */
    return [c ? 'wood:' + c.i : skyNear(me.x, me.y) && zid === 2 ? 'sky:' + ((c => c && c.i != null ? c.i : 'way')(skyArea(me.x, me.y, S))) : (typeof w === 'object' ? w.link.join('-') : zid) + ':' + (p.elite.length ? p.elite : p.mob).join('+') + ((zid === 1 || zid === 3) && !inYard() ? '@' + (hvnLevelMap(hvnZone(zid)).part(me.x, me.y) ?? '') : ''), hunt]; }
  /* the same question for another spot of this region: the nearest ground of that level (a label may stand on a roof) */
  function zevKeyAt(x, y, p){ const x0 = me.x, y0 = me.y, r0 = room; try { room = null; for (const r of [0, 180, 360, 600, 900, 1300]) for (let i = 0; i < (r ? 12 : 1); i++) { me.x = x + Math.cos(i/12*Math.PI*2)*r; me.y = y + Math.sin(i/12*Math.PI*2)*r; const w = hvnWhere(me.x, me.y, S); if (w && (p == null || hvnPower(me.x, me.y, w) === p)) { const k = zevKey(); if (k) return k; } } return null; } finally { me.x = x0; me.y = y0; room = r0; } }
  const zevOpen = () => zevNow() % ZEV.T < ZEV.open;
  function zevHere(k = zevKey()){ if (!k || !zevOpen()) return null; const z = TESTER && zForce ? { e: zForce, n: zForce.k === 'boon' ? 1 : ZEV.max } : zevRoll(k[0], zevWin(), k[1]), left = z ? z.n - (zevUsed()[k[0]] || 0) : 0; return left > 0 ? { key: k[0], e: z.e, left } : null; }
  /* an encounter begins: it takes one, whatever its end */
  function zevTake(boss){ const z = zevHere(); if (!z || (boss && z.e.k === 'elite')) return null; const u = zevUsed(); u[z.key] = (u[z.key] || 0) + 1; zT = 0; return z.e; }
  const zevWeak = (st, z) => { if (z && (z.k === 'hp' || z.k === 'atk')) st[z.k] *= 1 - z.v; };
  function zevWon(z){ if (!z) return; const say = t => { toast('✦ ' + t, 3000); sfx.find(); };
    if (z.k === 'ess') { const e = Math.max(1, Math.round(dailyReward(S)*z.v/60/DAILY.afkH)); S.E += e; say('+' + fmt(e) + ' ' + T('essence')); pushLB(); }   /* the flow you have when you stand still, like the daily gift */
    else if (z.k === 'm') { hvS().m += z.v; say('+' + z.v + ' ' + T('hvM')); }
    else if (z.k === 'boon') { const k = hvGive(hvPickBoon(true))[2]; say(HV_BOON[k].n[hvLang()] + '<br><small>' + hvBoonD(k) + '</small>'); } }
  /* four times a second: what is here? Said once per zone and roll, when you have really arrived */
  function zevTick(dt){ if ((zT -= dt) > 0) return; zT = 0.25; const z = zevHere(), same = z && zHere && z.key === zHere.key && z.e === zHere.e; zIn = same ? zIn + 0.25 : 0; zHere = z;
    const tag = z ? zevWin() + '|' + z.key + z.e.id : ''; if (!z || tag === zTold || zIn < 0.5) return; zTold = tag; sfx.find(); const el = $('hhEv'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  /* where it is written: large under the zone's level (what, how many fights, how long) · the clock in your panel · on the Levels map under every level (v3.0.9) */
  const zevClock = () => { const t = zevNow() % ZEV.T; return zevOpen() ? T('zevEnd').replace('{t}', mmss(ZEV.open - t)) : T('eventNext').replace('{t}', mmss(ZEV.T - t)); };
  function zevHud(){ const on = onHvn() && !fly && !fight && !strike && !downfall, z = on ? zHere : null, el = $('hhEv'), s = z ? 'block' : 'none'; if (el.style.display !== s) el.style.display = s; if (!on) return;
    if (z) { const h = `${z.e.n[hvLang()]}<small>${T(z.left > 1 ? 'hvEvTurns' : 'zevOne').replace('{n}', z.left)} · ${mmss(ZEV.open - zevNow() % ZEV.T)}</small>`; if (el._v !== h) { setHtml(el, h); if (tipAt === el) tipShow(el, tipPin); } }
    const m = $('lvEv'); if (m && $('modal').style.display === 'flex') { setText(m, zevClock()); if (m.dataset.w !== zevWin() + '|' + zevOpen()) openLevelMap(); } }
  function startHvMob(ev){ const w = ev ? ev.zid : hvnWhere(me.x, me.y, S), side = ev ? hvFoes(typeof w === 'number' ? w : 0, ev.P) : hvPoolHere(w, typeof w === 'number' ? w : 0); if (!side) return;   /* ev = a fight from a house event */
    const ze = ev ? null : zevTake(), elite = !side.mob.length || (side.elite.length > 0 && (ev ? ev.elite : (ze && ze.k === 'elite') || Math.random() < (side.rate ?? HVR.eliteRate))), ids = elite ? side.elite : side.mob, M = HV_MOBS[ids[Math.floor(Math.random()*ids.length)]];
    const el = ev ? Math.max(1, Math.round(hvS().lv*ev.mul)) : Math.max(1, Math.round(hvnPower(me.x, me.y, w)*(HVR.lvSpread[0] + Math.random()*(HVR.lvSpread[1] - HVR.lvSpread[0]))*(elite ? HVR.eliteLv : 1))), top_ = ev ? hvCap(w, me.x, me.y, 0, 1) : hvCap(inMaze() ? 5 : typeof w === 'number' ? w : 0, me.x, me.y, inMaze() ? HVN.rooms.maze.p : hvnPower(me.x, me.y, w));
    hvMobFight(M, elite, Math.max(1, Math.min(el, Math.floor(top_*0.95))), ev, ze); if (!tWin) { hvS().fi = ze && ze.k === 'safe' ? 0 : elite ? 2 : 1; save(); } }
  /* how strong the body behind a level is: slowly more the deeper you go (players grow outside Heaven too). The level gap itself is in the blows */
  function hvFoeSt(el, k){ const st = exileSt(), [a0, gp, ex] = HVR.own, g0 = Math.pow(Math.max(1, el/HVR.deep[0]), HVR.deep[1]), g = g0*Math.pow(Math.max(1, myStats().atk/(a0*Math.pow(g0, gp))), ex); st.hp *= k*g; st.atk *= k*g; st.def *= g; return st; }
  function hvMobFight(M, elite, el, ev, ze){ const st = hvFoeSt(el, elite ? HVR.k.elite : HVR.k.mob), [sh, sa, sd, sc] = M.s || [1, 1, 1, 0]; st.hp *= sh; st.atk *= sa; st.def *= sd; st.crit += sc; zevWeak(st, ze);
    const hit = T(ev && ev.owner ? 'hvOwnerHit' : 'encHit'), B = { id: M.id, en: M.en, vi: M.vi, hue: M.hue, intro: { en: [hit], vi: [hit] } };
    beginBossFight({ kind: 'hvmob', g: S.t, B, st, form: elite ? 7 : 6, jump: 0, el: M.el }); fight.transformed = true; fight.mech = null; fight.hvElite = elite; fight.ze = ze; fight.Rt.name = (ev && ev.owner ? T('hvOwner') : M[S.lang]) + ' · ' + T('hvBossLv').replace('{n}', num(el)); hvApplyGap(el);
    if (ev) { const x = ev.win.find(t => /^x\d/.test(t)); fight.evx = x ? +x.slice(1) : 1; fight.evWin = ev.win.filter(t => t !== x); } }
  function startHvBoss(id, practice){ const D = practice ? Object.assign({}, HV_BOSS[id], { lv: Math.max(1, Math.floor(hvS().lv)) }) : HV_BOSS[id], [pas_, aff_, k_] = HV_TRAIT[id] || [[], [], 1], Bd = R.HEAVEN_BOSSES.find(b => b.id === id) || {}, st = hvFoeSt(D.lv, HVR.k.boss); for (const x of ['hp', 'atk', 'def']) st[x] *= k_; const ze = practice || D.end ? null : zevTake(true); zevWeak(st, ze);
    const B = { id, en: Bd.en, vi: Bd.vi, hue: 45, intro: { en: [Bd.en], vi: [Bd.vi] } };
    beginBossFight({ kind: 'hvboss', i: 0, g: S.t, B, st, aff: aff_, bp: pas_.length ? { pas: pas_, prank: Object.fromEntries(pas_.map(x => [x, 5])) } : null, form: 8, jump: 1, el: ELEMENTS.includes(Bd.el) ? Bd.el : 'light' }); fight.hvId = id; fight.ze = ze; fight.practice = !!practice; fight.Rt.name = Bd[S.lang] + ' · ' + T('hvBossLv').replace('{n}', num(D.lv)); hvApplyGap(D.lv);
    if (!practice && !tWin) { hvS().fi = ze && ze.k === 'safe' ? 0 : 2; save(); }   /* v2.46 a fight you walk out of (or reload) is lost */
    if (id === 'h_yggdrasil') { fight.transformed = true; Object.assign(fight.Rt.fx, { ph: 1, crack: 0 }); }   /* v3.0.12 her second face: turnGoddess */
    if (id === 'h_skollhati') { fight.mech = null; fight.transformed = true; fight.wolf = 0; fight.Rt.fx.ph = 0; }   /* v2.44 the two take turns, then come together */
    if (id === 'h_unwritten') { fight.Rt.name = ''; fight.mech = null; fight.transformed = true; fight.introT = 8; fight.intro = HV_UNWRITTEN_LORE[S.lang === 'vi' ? 1 : 0]; } }
  /* v3.0.12 the goddess: cracks run over her face as she nears half her life; then the fight holds its breath while it breaks. Nothing about her strength changes */
  function turnGoddess(f, dt){ const X = f.Rt.fx, k = f.Rt.hp/f.Rt.st.hp; if (X.ph === 2) { if (X.burst < 1) X.burst = Math.min(1, X.burst + dt/1.3); } else X.crack += (Math.max(0, Math.min(1, f.hold ? 1 : (0.72 - k)/0.26)) - X.crack)*Math.min(1, dt*(f.hold ? 6 : 2.5));
    if (!f.hold) return; f.hold -= dt; f.timer = 0; if (X.ph === 1 && f.hold < 1.15) { X.ph = 2; X.burst = 0; X.crack = 0; f.shake = 16; flash('#fff2cc', 0.9); synth('maskBreak'); } if (f.hold <= 0) f.hold = 0; }
  /* v2.35 its name writes itself only when it is half gone, and it turns inside out */
  function unwrittenName(f){ if (f.named) return; f.named = 1; const Bd = R.HEAVEN_BOSSES.find(b => b.id === f.hvId) || {}; f.Rt.name = Bd[S.lang] + ' · ' + T('hvBossLv').replace('{n}', num(f.hv.el)); }
  /* ═══ v2.27 house events: a different one in every house each run, never twice in a run (data: js/hvevents.js) ═══ */
  const HV_HOUSE = ['house', 'town1', 'villa', 'tower1'];
  const hvLang = () => S.lang === 'vi' ? 1 : 0, hvEvById = id => HV_EV.find(e => e[0] === id);
  function hvRun(){ const H = hvS(); H.ev = H.ev || {}; H.evd = H.evd || {}; H.bf = H.bf || []; return H; }
  function hvB(k){ const D = HV_BOON[k]; let n = 0; for (const b of hvS().bf || []) if (b.k === k) n++; return Math.min(D.cap, n*D.v); }
  function hvEvPick(kind){ const H = hvRun(), used = Object.values(H.ev); let seen = S.hvSeen || (S.hvSeen = []);
    const fits = e => !kind || HV_SPOTS[kind][HV_AT[e[0]]];   /* only tales whose object stands in this kind of house */
    let pool = HV_EV.filter(e => fits(e) && !used.includes(e[0]) && !seen.includes(e[0]));   /* ones you have not met in earlier runs come first */
    if (!pool.length) { seen = S.hvSeen = used.slice(); pool = HV_EV.filter(e => fits(e) && !used.includes(e[0])); }
    if (!pool.length) pool = HV_EV.filter(fits);
    let r = Math.random()*pool.reduce((a, e) => a + (e[4] || 1), 0); for (const e of pool) if ((r -= e[4] || 1) <= 0) return e[0]; return pool[pool.length - 1][0]; }
  function hvHouse(){ if (!room || !HV_HOUSE.includes(room.kind)) return null; const H = hvRun(), key = room.back[0] + ',' + room.back[1];
    if (!H.ev[key] && (allerNext || (S.ghostN > 0 && Math.random() < ALLER.p))) { allerNext = 0; H.ev[key] = ALLER.id; save(); }   /* v3.0.4 her own house */
    if (!H.ev[key] || (H.ev[key] !== ALLER.id && !hvEvById(H.ev[key]))) { H.ev[key] = hvEvPick(room.kind); S.hvSeen.push(H.ev[key]); save(); }   /* saved at once: reloading can't reroll */
    const R0 = HVN.rooms[room.kind], [mx, my, lift] = H.ev[key] === ALLER.id ? ALLER.at[room.kind] : hvSpot(room.kind, H.ev[key]); return { key, id: H.ev[key], aller: H.ev[key] === ALLER.id, done: !!H.evd[key], x: R0.x + mx, y: R0.y + my, lift }; }
  /* v3.0.4 AlleriaS at home: she speaks as soon as you are in, the first line said = found (the house is spent for this run), and she stays until you walk out */
  let aller = null, allerNext = 0;   /* aller = { key, t, lt, i, line, bag, met } · allerNext: tester, the next new house is hers */
  const allerHome = () => { const h = hvHouse(); return !!h && h.aller && !h.done; };
  function allerTick(dt){ const k = room && room.back ? room.back[0] + ',' + room.back[1] : ''; if (aller && aller.key !== k) aller = null; const h = room ? hvHouse() : null; if (!h || !h.aller || (h.done && !aller)) return;
    if (!aller) { aller = { key: h.key, t: 0, lt: 0, i: 0, line: '', bag: [], met: 0 }; return; } if (rtr) return;
    const a = aller, L = ALLER_LINES[S.lang] || ALLER_LINES.en, near = Math.hypot(me.x - h.x, me.y - h.y) < ALLER.near; a.t += dt; a.lt += dt; if (a.t < 0.6) return;
    if (a.line && a.lt > ALLER.hold) { a.line = ''; a.lt = 0; if (!a.met) { a.met = 1; const first = !S.allerHv; S.allerHv = (S.allerHv || 0) + 1; hvRun().evd[h.key] = 1; save(); if (first) { flash('#ffd6e6', 0.5); sfx.find(); bigBanner('', byId(NICKS, 'allerheaven')[S.lang], '#ffd0e2'); } } }
    if (!a.line && near && a.lt > (a.i ? ALLER.gap : 0)) { if (!a.bag.length) { a.bag = L.map((_, i) => i).slice(1).sort(() => Math.random() - 0.5); if (a.bag[a.bag.length - 1] === a.last) a.bag.reverse(); } const n = a.i ? a.bag.pop() : 0; a.last = n; a.i++; a.line = L[n].replace('{n}', S.name || '???'); a.lt = 0; } }
  /* v2.33 the door stays shut until the tale in this house is decided */
  const hvLocked = () => { if (!onHvn() || !room) return false; const h = hvHouse(); return !!h && !h.done && !h.aller; }; let lockT = -9;
  function hvRattle(){ if (time - lockT < 1.8) return; lockT = time; synth('lock'); me.shake = Math.max(me.shake || 0, 3); toast(T('hvLocked'), 1600); }
  const hvPickBoon = good => { const l = Object.keys(HV_BOON).filter(k => !!HV_BOON[k].good === good); return l[Math.floor(Math.random()*l.length)]; };
  function hvGive(k){ const H = hvRun(), D = HV_BOON[k], nm = D.n[hvLang()]; H.bf.push(D.good ? { k } : { k, n: HV_CURSE_N });
    return D.good ? ['good', '✦ ' + nm, k] : ['bad', '✖ ' + nm + ' · ' + T('hvEvTurns').replace('{n}', HV_CURSE_N), k]; }
  /* v3.0.7 what a blessing or a curse does, all your stacks together */
  const hvBoonD = k => HV_BOON_D[k][hvLang()].replace('{x}', k === 'toll' ? hvB(k) : Math.round(hvB(k)*100));
  function tipOf(id){ const [t, k] = id.split(':'), H = hvS();
    if (t === 'z') return zHere ? [zHere.e.n[hvLang()], zHere.e.d[hvLang()], T(zHere.left > 1 ? 'zevLeft' : 'zevLeft1').replace('{n}', zHere.left)] : null;
    if (k === 'charm') return H.charm ? [T('hvEvCharm') + (H.charm > 1 ? ' ×' + H.charm : ''), T('bfCharm'), ''] : null;
    const l = (H.bf || []).filter(b => b.k === k), n = Math.max(0, ...l.map(b => b.n || 0)); return l.length ? [HV_BOON[k].n[hvLang()] + (l.length > 1 ? ' ×' + l.length : ''), hvBoonD(k), HV_BOON[k].good ? T('bfRun') : T(n > 1 ? 'bfLeft' : 'bfLeft1').replace('{n}', n)] : null; }
  let tipAt = null, tipPin = false;
  function tipShow(el, pin){ const t = el && tipOf(el.dataset.tip), box = $('tip'); if (!t) { tipAt = null; box.style.display = 'none'; return; } tipAt = el; tipPin = pin;
    box.innerHTML = `<b>${t[0]}</b><span>${t[1]}</span>${t[2] ? `<small>${t[2]}</small>` : ''}`; box.style.display = 'block'; const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width/2 - w/2)) + 'px'; box.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8) + 'px'; }
  const tipFor = e => e.target.closest && e.target.closest('[data-tip]');
  document.addEventListener('pointerover', e => { const el = tipFor(e); if (el && !fight && e.pointerType === 'mouse' && !(tipPin && tipAt === el)) tipShow(el, false); });
  document.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && tipAt && !tipPin && tipFor(e)) tipShow(null); });
  document.addEventListener('pointerdown', e => { const el = !fight && tipFor(e); if (el) tipShow(tipPin && tipAt === el ? null : el, true); else if (tipAt) tipShow(null); });
  const hvGoods = () => hvRun().bf.filter(b => HV_BOON[b.k].good);
  function hvLose(){ const l = hvGoods(); if (!l.length) return null; const H = hvRun(), b = l[Math.floor(Math.random()*l.length)]; H.bf.splice(H.bf.indexOf(b), 1); return T('hvEvLost').replace('{n}', HV_BOON[b.k].n[hvLang()]); }
  function hvFx(fx){ const H = hvRun(), out = [];   /* apply an effect string, return what to show */
    for (const t of fx.split(' ')) {
      if (!t || /^f\d/.test(t) || t.startsWith('w:')) continue;
      if (/^m[+-]/.test(t)) { const n = +t.slice(1); H.m = Math.max(1, H.m + n); out.push([n > 0 ? 'good' : 'bad', (n > 0 ? '+' : '−') + Math.abs(n) + ' m']); }   /* an event alone never ends the run */
      else if (t === '+any' || t === '~any') out.push(hvGive(hvPickBoon(t === '+any')));
      else if (t[0] === '+' || t[0] === '~') out.push(hvGive(t.slice(1)));
      else if (t === 'charm') { H.charm = Math.min(2, (H.charm || 0) + 1); out.push(['good', '✦ ' + T('hvEvCharm'), 'charm']); }
      else if (t === 'clear') { if (H.bf.some(b => !HV_BOON[b.k].good)) { H.bf = hvGoods(); out.push(['good', T('hvEvClear')]); } }
      else if (t === 'purge') { const s = hvLose(); if (s) out.push(['bad', s]); }
      else if (t === 'shuffle') { let n = 0; H.bf = H.bf.map(b => HV_BOON[b.k].good ? (n++, { k: hvPickBoon(true) }) : b); if (n) out.push(['good', T('hvEvSwap')]); }
      else if (t === 'ambush') { H.amb = 1; out.push(['bad', T('hvEvAmbush')]); }
      else if (t === 'calm') { H.enc = 0; out.push(['good', T('hvEvCalm')]); } }
    return out; }
  const hvCan = c => c[2] === 'B' ? hvGoods().length > 0 : !c[2] || hvRun().m > c[2];
  /* v2.33 the tales you have met and the endings you have seen: S.hvTales[id] = ['choice.ending', …] */
  function hvTale(id, end){ const T_ = S.hvTales || (S.hvTales = {}); if (!T_[id]) T_[id] = []; if (end && !T_[id].includes(end)) T_[id].push(end); save(); }
  function hvEvOpen(id, key){ const E = hvEvById(id); if (!E) return; const i = hvLang(); if (!(S.hvTales || {})[id]) sfx.find(); hvTale(id);
    const tag = c => c[2] === 'B' ? `<small>−1 ✦${hvCan(c) ? '' : ' · ' + T('hvEvNoBoon')}</small>` : c[2] ? `<small>−${c[2]} m</small>` : '';
    modal(`<h2 class="evH">${E[1][i]}</h2>${HV_STORY[id] ? `<p class="evStory">${HV_STORY[id][i]}</p>` : ''}<p class="evLine">${E[2][i]}</p><div class="evList">${E[3].map((c, n) => `<button class="btn evBtn" data-ev="${n}" ${hvCan(c) ? '' : 'disabled'}><span>${c[i]}</span>${tag(c)}</button>`).join('')}</div>`);
    document.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => hvEvChoose(E, E[3][+b.dataset.ev], key)); }
  function hvEvChoose(E, c, key){ const H = hvRun(), i = hvLang(), chips = []; if ((key && H.evd[key]) || !hvCan(c)) return;
    if (c[2] === 'B') chips.push(['bad', hvLose()]); else if (c[2]) { H.m -= c[2]; chips.push(['cost', '−' + c[2] + ' m']); }
    const outs = c.slice(3), roll = () => { let r = Math.random()*outs.reduce((a, o) => a + o[0], 0); for (const o of outs) if ((r -= o[0]) <= 0) return o; return outs[outs.length - 1]; };
    let o = roll(); if (/~|purge|ambush|m-/.test(o[1]) && Math.random() < hvB('luck')) o = roll();   /* Fortune: a bad result may be rolled again */
    chips.push(...hvFx(o[1])); hvTale(E[0], E[3].indexOf(c) + '.' + outs.indexOf(o));
    const tk = o[1].split(' '), f = tk.find(t => /^f\d/.test(t));
    if (f) { const [dx, dy] = room ? room.back : [HVN.x, HVN.y], zid = HVN.zones.map(z => [Math.hypot(dx - HVN.x - z.x, dy - HVN.y - z.y), z.id]).sort((a, b) => a[0] - b[0])[0][1];
      H.evf = { mul: parseFloat(f.slice(1)), elite: f.endsWith('e'), owner: tk.includes('owner') ? 1 : 0, win: tk.filter(t => t.startsWith('w:')).map(t => t.slice(2)), zid: HV_POOL[zid] ? zid : 1, P: hvnPower(dx, dy, HV_POOL[zid] ? zid : 1) }; }
    if (key) H.evd[key] = 1; save();
    modal(`<h2 class="evH">${E[1][i]}</h2><p class="evLine">${o[2 + i]}</p><div class="evChips">${chips.map(([k, s]) => `<span class="ev-${k}">${s}</span>`).join('')}</div>${chips.filter(c => c[2]).map(c => { const t = tipOf('b:' + c[2]); return t ? `<div class="evD"><b>${t[0]}</b> ${t[1]}${t[2] ? `<small>${t[2]}</small>` : ''}</div>` : ''; }).join('')}<div class="row"><button class="btn ${f ? 'red' : 'gold'}" data-close>${f ? T('hvEvFight') : 'OK'}</button></div>`); }
  function hvChips(){ const H = hvS(), el = $('hhBf'), c = {}; for (const b of H.bf || []) { const e = c[b.k] || (c[b.k] = [0, 0]); e[0]++; e[1] = Math.max(e[1], b.n || 0); }
    const key = S.lang + JSON.stringify(c) + (H.charm || 0); if (el._k === key) return; el._k = key; if (tipAt && el.contains(tipAt)) setTimeout(() => { const n = el.querySelector(`[data-tip="${tipAt ? tipAt.dataset.tip : ''}"]`); if (tipAt) tipShow(n, tipPin); }, 0);
    el.innerHTML = Object.entries(c).map(([k, [n, left]]) => { const D = HV_BOON[k]; return D.good ? `<span class="ev-good" data-tip="b:${k}">${D.n[hvLang()]}${n > 1 ? ' ×' + n : ''}</span>` : `<span class="ev-bad" data-tip="b:${k}">${D.n[hvLang()]}${n > 1 ? ' ×' + n : ''} · ${left}</span>`; }).join('') + (H.charm ? `<span class="ev-good" data-tip="b:charm">${T('hvEvCharm')}${H.charm > 1 ? ' ×' + H.charm : ''}</span>` : ''); }
  let strike = null; /* the lightning that ends a run */
  function hvEndRun(){ if (strike) return; strike = { t: 0 }; flash('#ffffff', 1); sfx.transform(); }
  /* v3.0 Heaven falls. H.fallP: the scene is still owed (a closed page finds it done). The run ends with it, as every run does, and you wake up below */
  let downfall = null;
  function fallStart(){ if (downfall || !hvS().fallP) return; if (fight || fly || strike || rtr) { setTimeout(fallStart, 500); return; } closeModal(); downfall = { t: 0 }; document.body.classList.add('cine'); sfx.roads(); }
  function fallTick(dt){ if (!downfall) return; const D = downfall, t0 = D.t; D.t += Math.min(dt, 0.1); const at = x => t0 < x && D.t >= x; whisperEnd = Math.max(whisperEnd, performance.now() + 2500);
    if (D.t < R.FALL_T.white) me.shake = Math.max(me.shake || 0, D.t > 2 ? 2 + Math.min(16, (D.t - 2)*1.9) : 0); if (at(2) || at(4.4) || at(7.6)) sfx.wrath(); if (at(3.2) || at(5.6) || at(6.8) || at(8.8)) sfx.chains(); if (at(9.8)) sfx.transform();
    if (!D.done && D.t >= R.FALL_T.white) { D.done = 1; hvReset(); me.shake = 0; } if (at(14.3)) sfx.beat();
    if (D.t >= R.FALL_T.end) { downfall = null; document.body.classList.remove('cine'); crownBanner(); } }
  const crownBanner = () => setTimeout(() => { sfx.title(); flash('#fff4d0', 0.6); bigBanner('✦', T('crownGot'), '#ffe9a0'); }, 900);
  function fallSkip(){ if (downfall && downfall.t > 1.5 && downfall.t < R.FALL_T.white - 0.7) downfall.t = R.FALL_T.white - 0.7; }
  addEventListener('pointerdown', fallSkip); addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') fallSkip(); });
  /* a run is over: keep the share of the levels, everything else starts again, you stand below */
  function hvReset(){ const H = hvS(), a = Math.floor(H.base), nb = Math.max(H.base, H.base + HVR.keep*(H.lv - H.base)); delete H.fallP; H.base = nb; H.lv = Math.floor(nb); H.xp = 0; H.kills = {}; H.m = HVR.m; H.enc = 0; H.libKey = 0; H.libTaken = {}; H.oSeed = {}; H.oOpen = 0; H.night = 0; H.still = {}; H.sky = null; H.pil = null; H.ev = {}; H.evd = {}; H.bf = []; H.charm = 0; H.amb = 0; H.evf = null;
    room = null; maze = null; me.x = EXILE.x; me.y = EXILE.y + 170; cam.x = me.x; cam.y = me.y; save(); Net.sendMe(meNet(), true); return [a, nb]; }
  function hvStrikeTick(dt){ if (!strike) return; strike.t += dt; if (strike.t < 1.1 || strike.done) { if (strike.t > 2.2) strike = null; return; } strike.done = true;
    const [a, nb] = hvReset();
    bigBanner(T('hvStruck'), T('hvKept').replace('{a}', num(a)).replace('{b}', num(nb)), '#bfe0ff'); }
  /* what a lost fight costs: a share of the meters left, never less than the floor, never more than the ceiling (a charm pays once) */
  function hvLost(big, why){ const H = hvRun(), t = why ? why + ' ' : ''; if (H.charm > 0) { H.charm--; toast('✦ ' + t + T('hvEvSaved'), 4000); return; }
    const cut = Math.min(HVR.loseMax, Math.max(big ? HVR.loseBig : HVR.lose, Math.round(H.m*(HVR.losePct[0] + Math.random()*(HVR.losePct[1] - HVR.losePct[0]))))); H.m -= cut; toast(t + '− ' + num(cut) + ' ' + T('hvM'), why ? 5000 : 2500); }
  /* v2.46 the page was closed or reloaded in the middle of a Heaven fight: it counts as lost */
  function hvFled(){ const H = S.hv, big = H && H.fi; if (H) H.bo = 0;   /* Rush never runs by itself on a page you have just opened */ if (!big) return; H.fi = 0; save(); setTimeout(() => { hvLost(big > 1, T('hvFled')); if (H.m <= 0) { H.m = 0; if (onHvn()) hvEndRun(); } save(); }, 1400); }
  let hvLast = null;
  /* v3.0.1 does something find you now? Before, this was asked once a second, so a full bar could stand there and wait. Full = at once; before that the chance grows with the bar, the same per second as it always was */
  const encHit = (enc, dt, k = 1) => enc >= 100 || Math.random() < 1 - Math.pow(1 - Math.min(0.99, Math.pow(enc/100, ENC.pow)*ENC.k*k), dt);
  let hvPwNow = 0, titleT = 0;
  function hvPanel(){ const r = hvRank(S), me_ = $('me'), on = onHvn();   /* v2.48 the level lives in the run bar at the bottom, always the same size */
    me_.classList.toggle('inHv', on); me_.classList.toggle('capd', capped()); if (!r) return;
    const H = hvS(), lv = Math.floor(H.lv), pw = on && !FALLEN.on ? hvPwNow : 0;
    setText($('hhNum'), T('hvLv') + ' ' + num(lv)); { const e = $('hhPw'), sh = pw && !fly && !fight && !strike ? 'block' : 'none'; if (e.style.display !== sh) e.style.display = sh; if (pw) setText(e, T('hvPw').replace('{n}', num(pw))); e.classList.toggle('bad', pw > lv); }
    $('hhFill').style.width = Math.max(0, Math.min(100, H.xp/hvNeed(lv)*100)) + '%'; const nd = hvNeed(lv); setText($('hhXp'), fmt(H.xp) + ' / ' + fmt(nd)); setText($('hhLeft'), T('hvXpLeft').replace('{n}', fmt(Math.max(1, nd - H.xp)))); hvChips(); }
  function hvTitleTick(dt){ if (onHvn() && !fly && !S.hvIn) { S.hvIn = 1; save(); }
    const r = hvRank(S); if (r <= (S.htSeen || 0) || fight || fly || strike || $('modal').style.display === 'flex') { titleT = 0; return; }
    titleT += dt; if (titleT < (r === 1 ? 4.5 : 8)) return;   /* after the arrival card / the victory banners */
    titleT = 0; S.htSeen = r; save(); sfx.title(); flash(HV_TITLES[r - 1][3], 0.45); bigBanner(T('hvTitleNew'), hvTitle(r), HV_TITLES[r - 1][2]); refreshHUD(true); pushLB(); Net.sendMe(meNet(), true); }
  function hvTick(dt){ if (FALLEN.on) { fzTick(dt); return; } hvTitleTick(dt); if (!fight && !fly && !strike) zevTick(dt); if (tipAt && (fight || !tipAt.isConnected || !tipAt.offsetWidth)) tipShow(null); zevHud(); hvPanel();
    if (S.hv && S.hv.evf && onHvn() && !fight && !strike && !fly && $('modal').style.display !== 'flex') { const ev = S.hv.evf; S.hv.evf = null; save(); startHvMob(ev); return; }   /* a house event's fight starts when its card closes */
    const el = $('hvEnc'), on = onHvn() && !fly && !strike; document.body.classList.toggle('hvGauge', on); if (el.style.display !== (on ? 'block' : 'none')) el.style.display = on ? 'block' : 'none';
    { const b = $('lvBtn'), show = on && !room && !inYard(); if (b.style.display !== (show ? 'block' : 'none')) b.style.display = show ? 'block' : 'none'; if (show) { setText(b, T('hvLvBtn')); } }
    if (fight || strike || !onHvn()) $('zoneCard').classList.remove('show');
    if (!onHvn() || fly) { hvLast = null; return; } const H = hvS();
    const w = hvnWhere(me.x, me.y, S), zid = typeof w === 'number' ? w : 0, toll_ = (!room || inMaze()) && !inYard() && !strike && !downfall && !(TESTER && tFree), pace = w === 7 ? dayPace(me.x, me.y) : (w || 0).pace || (olyWalk(me.x, me.y) || woodNear(me.x, me.y) || skyNear(me.x, me.y) ? OLY_PACE : 1), perU = Math.max(0.4, 1 - hvB('feet') + hvB('heavy'))/pace/HVR.u;
    let walked = hvLast ? Math.min(400, Math.hypot(me.x - hvLast[0], me.y - hvLast[1])) : 0;
    if (!fight && toll_ && hvLast) { const d = Math.hypot(me.x - hvLast[0], me.y - hvLast[1]); if (d < 3000) { walked = me.moving ? Math.max(d, me.want || 0) : d; H.m -= walked*perU; } }   /* walking costs meters (rooms are free). v2.46 pushing against a wall is walking too */
    hvLast = [me.x, me.y]; if (fight || strike || downfall || hvS().fallP || woodTurn || skyTurn) return;
    if (H.m <= 0) { H.m = 0; hvEndRun(); return; }
    const pool = performance.now() > whisperOn && !!hvPoolHere(w, zid);
    const popup = $('modal').style.display === 'flex', report = popup && !!$('modalBody').querySelector('.repWrap');
    if (pool && H.amb && me.moving) { H.amb = 0; H.enc = 0; save(); startHvMob(); return; }   /* v2.27 an ambush ignores the encounter switch */
    /* v2.36 walking always fills the bar. Standing still fills it only with AFK fights switched on (the battle report does not stop that) */
    /* v2.46 Rush (after the second region's keeper): the bar fills as if you walked, and it costs the same meters. Walking as well: twice as fast, twice the meters. It lets go before it could end your run */
    if (H.bo && H.m < HVR.rushMin) { H.bo = 0; save(); }
    const rush = !!H.bo && hvRushOk() && pool && toll_ && (!popup || report); if (rush) H.m -= F.speed(S.t)*dt*perU;
    const long_ = inMaze() && maze.rooms[maze.cur].type === 'path';   /* v2.38 on the long way the bar follows your steps, so it always fills before the end */
    if (pool && long_ && me.moving) { H.enc = Math.min(100, H.enc + walked/HVR.pathFill*(rush ? 200 : 100));
      if (encHit(H.enc, dt, 0.5)) { H.enc = 0; if (report) closeModal(); startHvMob(); return; } }
    else if (pool && (me.moving || rush || (H.af && hvAfkLeft(H) > 0 && (!popup || report)))) { const sp = me.moving || rush ? HVR.encFill*(me.moving && rush ? 2 : 1) : HVR.encAfk; H.enc = Math.min(100, H.enc + sp*dt*Math.max(0.2, 1 - hvB('quiet') + hvB('lure')));
      if (encHit(H.enc, dt)) { H.enc = 0; if (report) closeModal(); if (!me.moving && !rush) H.afkN = (H.afkN || 0) + 1; startHvMob(); return; } }
    hvGauge(H); }
  /* v2.45 fights that come to you while you stand still: HVR.afkMax a day (v3.0.10: 0 = no limit). Walking into them never had one */
  function hvAfkLeft(H){ if (!HVR.afkMax) return Infinity; const day = new Date(Net.now()).toISOString().slice(0, 10); if (H.afkD !== day || H.afkN == null) { H.afkD = day; H.afkN = 0; } return HVR.afkMax - H.afkN; }
  const hvRushOk = () => !!(hvS().ever || {}).h_commander;
  function hvGauge(H){ const el = $('hvEnc'), m = Math.ceil(H.m), k = Math.max(0, Math.min(1, H.m/HVR.m)), enc = Math.round(H.enc), afl = hvAfkLeft(H), key = m + '|' + enc + '|' + H.af + '|' + (afl > 0) + '|' + H.bo + hvRushOk() + '|' + S.lang; if (el._k === key) return; el._k = key;
    setText($('hvMnum'), num(m)); setText($('hvMunit'), T('hvM')); $('hvMfill').style.width = k*100 + '%'; el.classList.toggle('low', k <= 0.3 && k > 0.1); el.classList.toggle('crit', k <= 0.1);
    $('hvEfill').style.width = enc + '%'; setText($('hvEpct'), enc + '%'); setText($('hvEncBtn'), H.af ? T(afl > 0 ? 'hvEncOn' : 'hvEncEnd') : T('hvEncOff')); const rb = $('hvBoBtn'); rb.style.display = hvRushOk() ? '' : 'none'; rb.classList.toggle('on', !!H.bo); setText(rb, T(H.bo ? 'hvBoOn' : 'hvBoOff')); }
  $('lvBtn').onclick = openLevelMap;
  $('hvBoBtn').onclick = () => { const H = hvS(); H.bo = H.bo || H.m < HVR.rushMin ? 0 : 1; save(); hvGauge(H); };
  $('hvEncBtn').onclick = () => { const H = hvS(); H.af = H.af ? 0 : 1; save(); hvGauge(H); };


  $('hvnBtn').onclick = () => { if ($('hvnBtn').dataset.d !== 'down') { if (crowned(S)) heavenPick(); else flyStart('up'); return; } if (FALLEN.on) { hvLeaveAsk(); return; } if (hvLocked()) { hvRattle(); return; } hvLeaveAsk(); }; // v2.13 · v2.38 leaving counts as a defeat, so it asks first
  function hvLeaveAsk(){ if (fly || fight || strike) return; if (FALLEN.on) { flyStart('down'); return; }
    modal(`<h2>${T('hvLeaveT')}</h2><p>${T('hvLeaveP')}</p><div class="row"><button class="btn" data-close>${T('hvLeaveNo')}</button><button class="btn red" id="hvLeaveYes">${T('hvLeaveYes')}</button></div>`);
    $('hvLeaveYes').onclick = () => { closeModal(); if (!fight && !fly && onHvn()) hvEndRun(); }; }
  function openTranscend(){ // v2.2 Siêu Thoát
    const c = transCheck(S), after = transStd(Math.max(S.R, TRANS.minR)), ok = c.r && c.x; // v2.10.1: no rebirth-speed log needed any more
    const need = [[c.r, T('transNeedR').replace('{c}', S.R).replace('{v}', TRANS.minR)], [c.x, T('transNeedX')]];
    modal(`<h2>${T('transTitle')}</h2><p>${T('transDesc')}</p>
      <p class="big">💠 ${T('transRate').replace('{b}', fmt(after))}</p>
      ${ok ? '' : `<p class="muted">${T('transNo')}</p><ul style="text-align:left">${need.map(([o, t]) => `<li>${o ? '✔' : '✖'} ${esc(t)}</li>`).join('')}</ul>`}
      <div class="row">${ok ? `<button class="btn gold" id="doTrans">${T('transDo')}</button>` : ''}<button class="btn" data-close>${T('close')}</button></div>`);
    if (ok) $('doTrans').onclick = () => { modal(`<h2>${T('transTitle')}</h2><p class="big">${T('transSure')}</p><div class="row"><button class="btn red" id="doTrans2">${T('transYes')}</button><button class="btn" data-close>${T('close')}</button></div>`);
      $('doTrans2').onclick = () => { S.trans = 1; S.transRate = after; S.transAt = Math.round(S.playSec); S.Ef = 0; save(); pushLB(); closeModal(); refreshHUD(true); sfx.title(); flash('#fff8d8', 1.2);
        bigBanner(T('transTitle'), T('transDone'), '#ffe9a8'); Net.sendMe(meNet(), true); }; };
  }
  $('transBtn').onclick = openTranscend;
  $('xenoBtn').onclick = () => { const m = $('xenoBtn').dataset.m; if (m === 'back') { me.x = XENO.gate[0]; me.y = XENO.gate[1] + 200; } else if (m === 'go') { const [ax, ay] = xenoAbs(XENO_SPOTS.pad); me.x = ax; me.y = ay; }
    sfx.transform(); flash('#7ff8ff', 0.7); Net.sendMe(meNet(), true); };
  $('sanctBtn').onclick = () => { S.sanctMode = S.sanctMode === 'normal' ? 'cursed' : S.sanctMode === 'cursed' && nmOpen(S) ? 'nightmare' : 'normal'; save(); sfx.transform();
    flash(S.sanctMode === 'nightmare' ? '#000' : S.sanctMode === 'cursed' ? '#600020' : '#fff6c0', S.sanctMode === 'nightmare' ? 0.95 : 0.5); if (S.sanctMode === 'nightmare') bigBanner('👁', T('nmSanct'), '#ff3040'); };

  // ---------------- Fights (boss & PvP) ----------------
  let fight = null;
  function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const bossName = (B, fi) => `${S.lang === 'vi' ? B.vi : B.en} · ${BOSS_FORMS[fi][S.lang]}`;
  function startBoss(){ const g = S.t;
    if (g >= MAX_TITLE) { // v1.8 GodK Tower
      const owed = queenOwed(), fl = owed ? QUEEN_FLOOR : towerFloor(g), B = towerBoss(fl), aff = towerAffixes(fl, Net.now()), ids = aff.map(a => a.id), st = Object.assign({}, F.boss(g)), guardian = fl % 10 === 0;
      if (guardian) { st.hp *= 1.3; st.atk *= 1.15; }
      if (fl >= TOWER_NEW_FROM) { st.hp *= TOWER_HELL_M; st.atk *= TOWER_HELL_M; st.def *= TOWER_HELL_M; } // v2.3: talents era
      const tel = !B.queen && towerFloorEl(fl); if (tel) { const m = towerElMult(fl); st.hp *= m; st.atk *= m; st.def *= m; ids.length = 0; } if (B.jail) { st.hp *= B.hpK || JAIL.hpK; st.atk *= B.atkK || JAIL.atkK; } // v2.10.14 // v2.9 elemental floors 126–140
      if (B.queen) { const qm = owed ? QUEEN_CFG.multPast : QUEEN_CFG.mult; st.hp *= qm; st.atk *= qm; st.def *= qm; ids.length = 0; } // v2.4: no weekly affixes — only her own law
      beginBossFight({ kind: 'boss', g, B, st, form: towerForm(fl), jump: 1, bp: B.queen ? null : towerBossPas(fl, B), queen: !!B.queen, el: tel || null, tower: { fl, owed, aff: ids, guardian, hell: !!B.hell, name: towerBossName(B, fl, S.lang) } }); return; }
    beginBossFight({ kind: 'boss', g, B: bossFor(g), st: F.boss(g), form: bossForm(g), jump: isRealmEnd(g) ? 2 : 1 }); }
  function startRift(i){
    const RK = RIFT_RANKS[RIFTS[i][2]], g = S.t, b = F.boss(g), pool = unlockedBosses(g);
    const st = { hp: b.hp*RK.mult, atk: b.atk*RK.mult, def: b.def*RK.mult, crit: b.crit };
    beginBossFight({ kind: 'rift', i, g, B: pool[Math.floor(Math.random()*pool.length)], st, form: Math.min(8, RK.form + Math.floor(tierOf(g)/3)), jump: 1 });
  }
  function startRoam(r){
    const g = S.t, b = F.boss(g); const st = { hp: b.hp*ROAM_MULT, atk: b.atk*ROAM_MULT, def: b.def*ROAM_MULT, crit: b.crit };
    beginBossFight({ kind: 'roam', i: r.i, g, B: r.B, st, form: Math.min(8, 1 + Math.floor(tierOf(g)*0.8)), jump: 1 });
  }
  // ---------------- v1.9 Four Symbols Sanctum ----------------
  const sanctCursed = () => S.sanctMode === 'cursed' && sanctCursedOpen(S);
  const sanctNM = () => S.sanctMode === 'nightmare' && sanctCursedOpen(S) && nmOpen(S); // v2.0
  const sanctBossOf = sym => sanctNM() ? nmBoss(sym) : symbolBoss(sym, sanctCursed());
  const sanctRefOf = sym => sanctNM() ? nmRef(nmTier(S, sym.id) + 1, sym.center) : SANCT_REF[sanctCursed() ? 'cursed' : 'normal'][sym.center ? 1 : 0];
  function sanctState(sym){
    if (sanctNM()) { const k = nmTier(S, sym.id) + 1; if (k > NM_MAX_TIER) return 'done'; if (sym.center && !SYMBOLS.filter(x => !x.center).every(x => nmTier(S, x.id) >= k)) return 'locked';
      return Net.now() < ((S.sanctCD || {})['nm_' + sym.id] || 0) ? 'cd' : 'ready'; }
    const cur = sanctCursed(), key = sym.id + (cur ? '_c' : ''), sn = S.sanct || {};
    if (S.best < SANCTUM.unlockTitle) return 'locked';
    if (sym.center && !SYMBOLS.filter(x => !x.center).every(x => sn[x.id + (cur ? '_c' : '')])) return 'locked';
    if (Net.now() < ((S.sanctCD || {})[key] || 0)) return 'cd'; return sn[key] ? 'done' : 'ready'; }
  function sanctThreat(sym){ // rough win estimate shown on the pedestal (☠☠☠ … ✓)
    const B = sanctBossOf(sym), b = applyTrait(F.boss(sanctRefOf(sym)), B), p = myStats();
    const m = (p.hp / F.dmg(b.atk, p.def)) / (b.hp / (F.dmg(p.atk, b.def)*1.15)); return m < 0.4 ? 0 : m < 0.75 ? 1 : m < 1.1 ? 2 : 3; }
  function startSanct(sym){
    const cur = sanctCursed(), nm = sanctNM(), B = sanctBossOf(sym), ref = sanctRefOf(sym), st = F.boss(ref);
    beginBossFight({ kind: 'sanct', i: sym.id, g: S.t, mechG: ref, B, st, form: nm ? 12 : cur ? 11 : (sym.center ? 10 : 9), jump: 1, nmTier: nm ? nmTier(S, sym.id) + 1 : 0 });
  }
  function startMirror(){
    const p = myStats(); const st = { hp: p.hp*MIRROR_MULT, atk: p.atk*MIRROR_MULT, def: p.def*MIRROR_MULT, crit: p.crit };
    beginBossFight({ kind: 'mirror', g: S.t, B: MIRROR_BOSS, st, form: 0, jump: 0, script: Math.random() < mirrorChance(S) });
  }
  function beginBossFight(o){
    const { g, B } = o; let st = o.st;
    // v1.9: boss trait + mechanics (tower weekly affixes, boss's own affixes)
    const aff = [...new Set([].concat(o.tower ? o.tower.aff : [], o.aff || [], B.aff || []))];
    if (o.kind !== 'mirror') st = applyTrait(st, B); st = Object.assign({}, st);
    if (aff.includes('armor')) st.def *= 2; if (aff.includes('giant')) st.hp *= 1.6; if (aff.includes('crit')) st.crit = 0.35;
    if (o.tower) o.tower.aff = aff;
    const hue = (B.hue + posOf(g)*6) % 360;
    $('whisper').classList.remove('show'); fight = { kind: o.kind, riftI: o.i, g, B, rng: Math.random, hue, form: o.form, jump: o.jump, aBoost: 0, transformed: o.kind === 'mirror' || B.id === 'finalmirror', script: o.script, memPhase: -1,
      L: { name: S.name, t: S.t, st: myStats(), hp: 0, fx: {}, hurt: 0, atk: 0, sk: S.sk, as: S.as, wg: wingK(), wl: wingLevel(), wp: wpnOf(S), ak: akxOf(S), hn: hornLv(), tl: tailOn(), pas: activePassives(S), prank: passiveRanks(S), shards: S.shards || 0 },
      Rt: { name: o.kind === 'mirror' || B.id === 'finalmirror' ? (S.lang === 'vi' ? B.vi : B.en) : bossName(B, o.form), st, hp: 0, hurt: 0, atk: 0, fx: {} },
      phase: 'intro', timer: 0, round: 0, beams: [], nums: [], intro: B.intro[S.lang], result: null, tower: o.tower || null, nmTier: o.nmTier || 0, aff: aff.length ? aff : null, enr: 1 };
    fight.L.hp = fight.L.st.hp; fight.Rt.hp = st.hp;
    if (o.tower) { const tw = o.tower; fight.Rt.name = `${tw.name} · ${BOSS_FORMS[o.form][S.lang]}`; fight.transformed = true; fight.towerBoost = Math.min(1.4, 0.2 + tw.fl/45);
      fight.intro = [T('towerFloor').replace('{n}', tw.fl)].concat(fight.intro);
      if (tw.guardian) setTimeout(() => { if (fight && fight.tower === tw) { bigBanner(T('towerGuardian'), tw.name, `hsl(${B.hue},100%,65%)`); flash('#fff', 0.5); sfx.transform(); } }, 300); }
    if (aff.includes('void')) fight.L.st = Object.assign({}, fight.L.st, { crit: 0 });
    if (B.mech) fight.mech = B.mech; // v2.10.10: a boss can carry its own transformation [heal share, attack ×] in data (any fight kind)
    else if (['boss', 'rift', 'roam', 'sanct', 'xeno'].includes(o.kind) && B.id !== 'finalmirror') fight.mech = F.transformMech(o.mechG || g, o.kind === 'boss' && isRealmEnd(g));
    if (o.bp) { fight.Rt.pas = o.bp.pas.slice(); fight.Rt.prank = o.bp.prank; } // v2.3 Tower boss talents
    if (o.queen) { fight.mech = null; fight.q = { shield: st.hp*QUEEN_CFG.shield, shieldMax: st.hp*QUEEN_CFG.shield, adapt: 0, enr: false, rev: false }; fight.Rt.name = S.lang === 'vi' ? B.vi : B.en; }
    if (aff.includes('mimic') && fight.L.pas.length) { fight.Rt.pas = [fight.L.pas[0]]; fight.Rt.prank = fight.L.prank; fight.Rt.shards = S.shards || 0; } // v2.1 Assimilate
    if (o.kind === 'xeno') fight.Rt.name = S.lang === 'vi' ? B.vi : B.en;
    if (o.kind === 'hmob' || o.kind === 'hall' || o.kind === 'avici' || o.el) { fight.hell = 1; fight.Rt.el = o.el || null; fight.pet = petFight(); fight.pet2 = petFight2(); if (fight.pet && fight.pet.pas === 'curse') fight.Rt.st = Object.assign({}, fight.Rt.st, { atk: fight.Rt.st.atk*0.85 }); /* v2.10.18 Gloom Bat: −15 % attack */ fight.mob = o.mob; if (fight.pet && fight.pet.pas === 'shield') fight.petShield = fight.L.st.hp*0.25; if (fight.pet && fight.pet.pas === 'purge') fight.L.petPurge = true; } // v2.7 elements + pets
    if (B.anti) fight.Rt.anti = B.anti; // v2.10.17
    if (B.jail) { fight.jail = B.jail; // v2.10.14 Tower 141–145 mechanics
      if (B.jail === 'mute' && fight.L.pas.length) fight.muted = fight.L.pas.shift();
      if (B.jail === 'duo') { fight.duo = { i: 0, hp2: st.hp }; fight.Rt.name = B.names[0][S.lang] + ' · ' + B.names[1][S.lang]; }
      if (B.jail === 'blade') fight.bl = { on: 0, sh: 0, max: st.hp*JAIL.bladeSh }; /* v2.11 Blade Mountain */
      if (B.rot) fight.rot = 1; /* v2.11 Oil Cauldron: the oil changes element */
      if (B.jail === 'judge') fight.jd = { ph: 1 }; } /* v2.11.1 Tower 150: the Demon Emperor and his Karma Mirror */
    if (o.kind === 'sanct') fight.Rt.name = (S.lang === 'vi' ? B.vi : B.en) + (o.nmTier ? ' · ' + ROMAN(o.nmTier) : '');
    S.bestiary = S.bestiary || {}; const be = S.bestiary[B.id] || (S.bestiary[B.id] = { k: 0 }); be.w = o.kind === 'echo' && be.w ? be.w : o.tower ? 'tower' : o.kind === 'boss' ? (B.id === 'finalmirror' ? 'final' : 'gate') : o.kind;
    scene = 'fight'; $('hud').classList.add('dim'); $('zoneCard').classList.remove('show'); $('fightUI').style.display = 'block'; $('fightHelp').style.display = 'block'; sfx.beat();
    Net.sendMe(Object.assign(meNet(), { mv: 0 }), true);
  }
  const duelLook = p => ({ wg: R.WING_KINDS.includes(p.wg) ? p.wg : '', wl: Math.min(5, p.wl | 0), wp: R.WPN_ART[p.wp] ? p.wp : '', ak: R.atkFx[p.ak] ? p.ak : 'bolt', hn: p.hn | 0, tl: p.tl ? 1 : 0 }); /* v2.17.1 wings, horns and tail go into a duel too */
  function startPvP(d, myRole){
    let a = d.sa, b = d.sb; if (a.ff && b.ff && d.seed % 2) { [a, b] = [b, a]; myRole = myRole === 'a' ? 'b' : 'a'; }   /* v3.1.3 the left side strikes first and that decides equal duels, so the shared seed picks who stands there (ff: both games know this rule) */
    fight = { kind: 'pvp', rng: mulberry(d.seed), myRole, did: d.id,
      L: { name: a.n, t: a.t, st: a, hp: a.hp, fx: {}, hurt: 0, atk: 0, sk: a.sk, as: a.as, ...duelLook(a), pas: a.pas || [], prank: a.prank || {}, shards: a.shards || 0 },
      Rt: { name: b.n, t: b.t, st: b, hp: b.hp, fx: {}, hurt: 0, atk: 0, sk: b.sk, as: b.as, ...duelLook(b), pas: b.pas || [], prank: b.prank || {}, shards: b.shards || 0 },
      phase: 'intro', timer: 0, round: 0, beams: [], nums: [], intro: [`${a.n}  ⚔  ${b.n}`, T('fightStart') + '!'], result: null , enr: 1 };
    scene = 'fight'; $('hud').classList.add('dim'); $('zoneCard').classList.remove('show'); $('fightUI').style.display = 'block'; closeModal(); sfx.beat();
  }
  // v1.11: passive hooks for either side (no-op while FEATURE_PASSIVES is off: side.pas is empty)
  function pas(f, me, foe, hook, d, crit){ if (!me.pas || !me.pas.length) return hook === 'onDeath' ? false : d; const c = { f, me, foe, crit };
    for (const id of me.pas) { const P = PASSIVES[id]; if (!P || !P[hook]) continue; if (hook === 'onDeath') { if (P.onDeath(c)) return true; } else if (hook === 'onTurn') P.onTurn(c); else d = P[hook](c, d); }
    return hook === 'onDeath' ? false : d; }
  const revFx = (f, me) => { const side = me === f.L ? 'L' : 'R'; (f.revs = f.revs || []).push({ side, life: 1.6 }); f.nums.push({ side, v: me.hp, heal: 1, life: 1.5, ox: 0 }); }; /* v2.11.9: every revival shows a light pillar + 'Revived' + the HP it came back with */
  const dead = (f, me, foe) => { if (me.hp > 0) return false;
    if (f.av && me === f.Rt && !f.av.rev) { f.av.rev = true; me.hp = me.st.hp*AVICI.revive; revFx(f, me); f.av.armor = f.av.armorMax*AVICI.armorRev; bigBanner('🕳', AVICI[S.lang], '#ff3020'); flash('#000', 1); sfx.transform(); return false; } // Phong Đô rises once
    if (f.duo && me === f.Rt && f.duo.i === 0) { f.duo.i = 1; f.noMeter = 1; me.hp = f.duo.hp2; f.noMeter = 0; /* not a revival in the report */ me.el = f.B.duo[1]; me.fx = {}; f.Rt.name = f.B.names[1][S.lang]; bigBanner('⚫', f.B.names[1][S.lang], '#c0c0c0'); flash('#000', 0.7); sfx.transform(); return false; } // v2.10.14: the second Impermanence steps in
    if (f.hvId === 'h_veiled' && me === f.L) { if ((f.pet && f.pet.pas === 'rise') || (me.pas || []).includes('rebirth')) { f.blaze = 2.2; flash('#ffd060', 0.5); sfx.chains(); } return true; } /* v2.29 the Warden's chains: no rising again in his fight */
    if (f.pet && me === f.L && f.pet.pas === 'rise' && !f.petRose) { f.petRose = 1; me.hp = me.st.hp*0.2; revFx(f, me); bigBanner('🔥', PETS[f.pet.id][S.lang], EL_COL.fire); flash('#ffb060', 0.6); return false; } // Tiểu Phượng
    if (f.q && me === f.Rt && !f.q.rev) { f.q.rev = true; me.hp = me.st.hp*QUEEN_CFG.revive; f.q.shield = f.q.shieldMax; // ⑤ the ending is already written
      bigBanner(T('qQuote'), T('qRev'), '#ffe9a8'); flash('#fff', 1); sfx.transform(); revFx(f, me); return false; }
    if (!pas(f, me, foe, 'onDeath')) return true; // v2.3.1: visible feedback when someone revives
    const P = PASSIVES.rebirth; bigBanner('🔥 ' + P[S.lang] + '!', me.name || '', '#ffb040'); flash('#ff8030', 0.5); sfx.transform();
    revFx(f, me); return false; }; /* v2.11.9: shown as a heal (+HP) with the revival effect */
  function xActive(f){ const a = f.aff || []; if (!a.includes('phases')) return a; // v2.1 Nebula Sower: mechanic changes every 25% HP
    const q = Math.min(3, Math.floor((1 - Math.max(0, f.Rt.hp)/f.Rt.st.hp)*4)); if (q !== f.ph4) { f.ph4 = q; if (f.round > 1) { const X_ = XAFFIXES.find(x => x.id === XPHASES[q]); bigBanner('♻', X_.ico + ' ' + X_[S.lang], '#b080ff'); sfx.transform(); } } return a.concat([XPHASES[q]]); }
  function hitCalc(att, def, rng){ let d = F.dmg(att.atk, def.def) * (0.9 + rng()*0.2); const crit = rng() < att.crit; if (crit) d *= 2.5; return [d, crit]; }
  HEAL_HOOK = (f, amt, kind) => { const a = f.Rt.anti; // v2.10.17 anti-heal traits
    if (f.hv && kind === 'leech') amt *= f.hv.P;   /* a share of what was really dealt */
    if (a === 'antileech' && kind === 'leech') return;
    if (a === 'reverse') { f.L.hp -= amt; f.L.hurt = 0.25; f.nums.push({ side: 'L', v: amt, el: 'dark', life: 0.9, ox: -30 }); return; }
    f.L.hp = Math.min(f.L.st.hp, f.L.hp + amt);
    if (a === 'mirrorheal') f.Rt.hp = Math.min(f.Rt.st.hp, f.Rt.hp + amt/f.L.st.hp*f.Rt.st.hp); };
  const jm = (f, id) => f.jail === id || (f.jd && f.jd.m === id); /* v2.11.1: a floor mechanic that is active now (own floor, or the Emperor's judgement) */
  function hitR(f, d){ /* v2.11: every damage to the boss that the Blade Mountain shield can stop */
    if (f.bl && f.bl.sh > 0) { const a = Math.min(d, f.bl.sh); f.bl.sh -= a; d -= a; if (f.bl.sh <= 0) { flash('#fff', 0.6); sfx.transform(); } }
    f.Rt.hp -= d;
    if (f.jd && f.jd.ph === 1 && f.Rt.hp < f.Rt.st.hp*0.5) { f.jd.ph = 2; f.jd.r0 = f.round; f.jd.m = 'avalanche'; f.rot = 1; f.bl = { on: 0, sh: 0, max: f.Rt.st.hp*JAIL.judgeSh }; f.Rt.fx.broken = 1; bigBanner('💥', S.lang === 'vi' ? 'Nghiệt Kính vỡ' : 'The Karma Mirror shatters', '#ff4060'); flash('#ff2040', 0.9); sfx.transform(); } /* v2.11.1 Emperor phase 2 */
    if (f.bl && !f.bl.on && f.Rt.hp < f.Rt.st.hp*JAIL.blade) { f.bl.on = 1; f.Rt.hp = Math.max(1, f.Rt.hp); f.bl.sh = f.bl.max; bigBanner('🛡', f.Rt.name, '#e8f0ff'); flash('#e8f0ff', 0.7); sfx.transform(); } }
  function petStrike(f){ // v2.10.16: main pet (100 %, passive) + sub pet (50 %, no passive)
    let r = 0; if (f.pet) r = petHit(f, f.pet, 1); if (!r && f.pet2) r = petHit(f, f.pet2, PET2.mult); return r; }
  function petHit(f, p, k){ // v2.7: one elemental strike (+ the main pet's passive)
    const main = k === 1; f.src = main ? 'pet' : 'pet2'; f.srcIn = 'recoil';
    if (main && f.jail === 'cut' && f.round % JAIL.cutEvery === 0) { f.nums.push({ side: 'R', v: 0, miss: 1, cut: 1, life: 0.9, ox: 0 }); return 0; } // Scissors Hell cuts the main pet
    const c = f.rng() < f.L.st.crit; let d = k*F.dmg(f.L.st.atk, f.Rt.st.def)*((f.kind === 'hall' || f.kind === 'avici' || f.tower) ? 0.6 + f.rng()*0.8 : 0.9 + f.rng()*0.2)*elRatio(p.lv)*(1 + (p.dup || 0)/100)*elMult(p.el, f.Rt.el);
    if (f.av) { if (f.av.armor > 0) d = 0; d *= 1 - AVICI.phDef*f.av.ph; } if (c) d *= 2.5;
    if (main) { if (p.pas === 'molten' && f.L.hp < f.L.st.hp*0.5) d *= 1.6; if (p.pas === 'first' && f.round <= 3) d *= 2.2; if (p.pas === 'execute' && f.Rt.hp < f.Rt.st.hp*0.15) d *= 3; }
    if (f.q) d *= 1 - f.q.adapt;
    if (jm(f, 'oil') && p.el === f.Rt.el) { d *= JAIL.oil; f.Rt.hp = Math.min(f.Rt.st.hp, f.Rt.hp + d); f.nums.push({ side: 'R', v: d, heal: 1, el: p.el, life: 1.1, ox: (Math.random() - 0.5)*80 + (main ? 0 : 50) }); f.beams.push({ from: 'L', life: 0.3, crit: c, el: p.el }); return 0; } /* v2.11 Oil Cauldron */
    hitR(f, d); f.Rt.hurt = 0.25; f.nums.push({ side: 'R', v: d, crit: c, el: p.el, eff: f.Rt.el ? elMult(p.el, f.Rt.el) : 1, life: 1.1, ox: (Math.random() - 0.5)*80 + (main ? 0 : 50) });
    if (main && (p.pas === 'burn' || p.pas === 'chain')) { const b = d*(p.pas === 'chain' ? 0.5 : 0.3); hitR(f, b); f.nums.push({ side: 'R', v: b, el: p.el, life: 0.9, ox: 40 + Math.random()*20 }); }
    if (main) { const pk = healKeep(f.Rt); // v2.10.11: pet healing respects the boss's Purify
      if (p.pas === 'leech') HEAL_HOOK(f, d*0.25*pk, 'leech'); if (p.pas === 'bless' && c) HEAL_HOOK(f, f.L.st.hp*0.08*pk, 'flat'); if (p.pas === 'heal') HEAL_HOOK(f, f.L.st.hp*0.04*pk, 'flat'); if (f.L.hp <= 0 && dead(f, f.L, f.Rt)) { f.L.hp = 0; return 2; } }
    f.beams.push({ from: 'L', life: 0.3, crit: c, el: p.el }); if (dead(f, f.Rt, f.L)) return 1;
    if (f.jail === 'thornEl' && d > 0) { const td = f.L.st.hp*JAIL.thorn; f.L.hp -= td; f.L.hurt = 0.25; f.nums.push({ side: 'L', v: td, el: 'dark', life: 0.9, ox: 30 }); if (dead(f, f.L, f.Rt)) { f.L.hp = 0; return 2; } } // Iron Tree: thorns answer every elemental strike
    if (f.jd && f.jd.ph === 1 && d > 0 && !(f.pet && f.pet.pas === 'mirror')) { /* v2.11.1 the Karma Mirror sends your pets' blows back — a Holy Eagle's mirror cancels it */
      let rd = d*JAIL.refl*(f.pet && f.pet.pas === 'mist' ? 0.82 : 1)*(f.pet && f.pet.pas === 'curse' ? 0.85 : 1); if (f.petShield > 0) { const a = Math.min(rd, f.petShield); f.petShield -= a; rd -= a; }
      if (rd > 0) { f.L.hp -= rd; f.L.hurt = 0.25; f.nums.push({ side: 'L', v: rd, el: f.Rt.el, life: 0.9, ox: -30 }); if (dead(f, f.L, f.Rt)) { f.L.hp = 0; return 2; } } }
    return 0; }
  /* v2.12.4 battle report: every HP change of both sides is tallied through an accessor; f.src / f.srcIn say who is dealing it right now */
  function attachMeter(f){ const R_ = f.rep = { dealt: {}, taken: {}, healL: 0, healR: 0, revL: 0, revR: 0 }, add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
    for (const [o, side] of [[f.L, 'L'], [f.Rt, 'R']]) { let v = o.hp; Object.defineProperty(o, 'hp', { configurable: true, enumerable: true, get(){ return v; }, set(n){ let d = n - v; if (f.hv && d < 0 && v > 0) { d *= side === 'R' ? f.hv.P : f.hv.Q; n = v + d; }   /* v2.45 Heaven's level gap */
      if (d < 0 && v > 0) { const a = Math.min(-d, v); if (side === 'R') add(R_.dealt, f.src || 'other', a); else add(R_.taken, f.srcIn || 'boss', a); }
      else if (d > 0 && !f.noMeter) { if (v <= 0) R_['rev' + side] += d; else R_['heal' + side] += d; } v = n; } }); } }
  let lastRep = null, repPend = false, repWait = 0, whisperEnd = 0;
  /* v2.29 a far-off sound and one line; the battle report waits until it has passed */
  let whisperOn = 0;   /* v2.48 until when the words are on the screen: nothing jumps out while you read them */
  function hvWhisper(key = 'hvWhisper', wrath = false){ whisperOn = performance.now() + 6600; whisperEnd = Math.max(whisperEnd, whisperOn + 1000); const el = $('whisper'); el.querySelector('.wText').textContent = T(key); el.classList.toggle('wrath', wrath); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); if (wrath) sfx.wrath(); else sfx.roads(); }
  function hvWhisperIn(ms, key, wrath){ whisperEnd = performance.now() + ms + 7600; const go = () => fight ? setTimeout(go, 600) : hvWhisper(key, wrath); setTimeout(go, ms); }   /* v2.48 never over a fight: it waits for the end of it */
  function showRep(){ const r = lastRep; if (!r) return; const nm = { you: T('repYou'), twin: T('repTwin'), pet: r.pet || '🐾', pet2: r.pet2 || '🐾', mirror: T('repMirror'), dot: T('repDot'), other: T('repOther'), boss: T('repBoss'), recoil: T('repRecoil'), env: T('repEnv') };
    const col = { you: '#ffd76a', twin: '#c8b0ff', pet: '#6ad0ff', pet2: '#7af0b0', mirror: '#fff3b0', dot: '#ff9a60', other: '#aaa', boss: '#ff5a5a', recoil: '#ff9ad0', env: '#ffa040' };
    /* v2.14.1 two columns — you on the left, the boss on the right; in each section the biggest value is the full bar, the rest are a share of it; every bar its own colour */
    /* v2.14.2 colours follow the damage type: elements use the game's element colours, plain hits white, damage over time orange, healing green */
    const TYPE = { you: '#e8e8f0', twin: '#b890ff', mirror: '#fff3b0', dot: '#ff9a40', other: '#9a9aa8', recoil: '#ff7a8a', env: '#c8843a', heal: '#4ade80', rev: '#a8f0c0' };
    const colr = k => { if (k === 'dpet') return EL_COL[r.petEl] || '#6ad0ff'; if (k === 'dpet2') return EL_COL[r.pet2El] || '#7af0b0'; if (k === 'tboss') return EL_COL[r.bossEl] || '#ff5a5a';
      if (k[0] === 'h') return TYPE.heal; if (k[0] === 'v') return TYPE.rev; return TYPE[k.slice(1)] || TYPE.other; };
    const rows = o => Object.entries(o).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
    const section = (title, L, Rr) => { const mx = Math.max(1, ...L.map(x => x[1]), ...Rr.map(x => x[1]));
      const side = (list, who) => `<div class="repCol"><div class="repHead">${esc(who)}</div>` + (list.length ? list.map(([k, v, c]) => `<div class="repRow"><b>${esc(k)}</b><div class="repBar"><i style="width:${Math.max(0.6, v/mx*100).toFixed(1)}%;background:${c}"></i></div><span>${fmt(v)}</span></div>`).join('') : `<div class="repRow muted">—</div>`) + '</div>';
      return `<h3 style="margin:12px 0 4px">${title}</h3><div class="repGrid">${side(L, T('repYou'))}${side(Rr, r.name)}</div>`; };
    const dealtL = rows(r.rep.dealt).map(([k, v]) => [nm[k] || k, v, colr('d' + k)]), dealtR = rows(r.rep.taken).map(([k, v]) => [nm[k] || k, v, colr('t' + k)]);
    const healL = [[T('repHeal'), r.rep.healL, colr('hL')], [T('repRev'), r.rep.revL, colr('vL')]].filter(x => x[1] > 0), healR = [[T('repHeal'), r.rep.healR, colr('hR')], [T('repRev'), r.rep.revR, colr('vR')]].filter(x => x[1] > 0);
    modal(`<div class="repWrap"><h2>${T('repT')}</h2><p class="muted">${esc(r.name)} · ${r.win ? '🏆' : '💀'} · ${T('repRounds').replace('{n}', r.rounds)}</p>`
      + section(T('repDealt'), dealtL, dealtR) + section(T('repHealDone'), healL, healR)
      + `<div class="row"><button class="btn gold" data-close>OK</button></div></div>`); }
  function fightStep(dt){ fightRun(dt); if (fight) hvNums(fight); }
  function fightRun(dt){
    const f = fight; if (!f.rep && f.kind !== 'pvp') attachMeter(f); f.timer += dt; f.L.hurt = Math.max(0, f.L.hurt - dt); f.Rt.hurt = Math.max(0, f.Rt.hurt - dt); f.L.atk = Math.max(0, f.L.atk - dt*2); f.Rt.atk = Math.max(0, f.Rt.atk - dt*2);
    for (const n of f.nums) if (n.heal && !n.snd) { n.snd = 1; synth('heal'); }
    if (f.phase === 'intro') { if (f.timer > (f.introT || 3.2)) { f.phase = 'fight'; f.timer = 0; bigBanner('', T('fightStart'), '#f33'); } return; }
    if (f.hvId === 'h_yggdrasil') turnGoddess(f, dt);
    if (f.phase === 'fight') {
      const tick = 0.5;
      while (f.timer >= tick && f.phase === 'fight') {
        if (f.hvId === 'h_yggdrasil' && f.Rt.fx.ph === 1 && f.Rt.hp < f.Rt.st.hp*0.5) { f.hold = 1.9; f.timer = 0; synth('maskCrack'); break; }
        f.timer -= tick; f.round++;
        if (f.jd && f.jd.ph === 2) f.jd.m = ['avalanche', 'blood', 'oil'][Math.floor((f.round - f.jd.r0)/3) % 3]; /* v2.11.1 judgement of the hells */
        if (f.rot && f.round > 1 && (f.round - 1) % 3 === 0) { f.Rt.el = EL_ROT[((f.round - 1)/3) % 5]; f.Rt.fx.el = f.Rt.el; f.nums.push({ side: 'R', v: 0, miss: 1, elc: f.Rt.el, life: 1.2, ox: 0 }); } // Chuyển Luân: the wheel turns
        if (f.av) { const hp = f.Rt.hp/f.Rt.st.hp, ph = hp > 0.75 ? 0 : hp > 0.5 ? 1 : hp > 0.25 ? 2 : 3; if (ph !== f.av.ph) { f.av.ph = ph; bigBanner('🕳 ' + (EL_ICO[AVICI.phases[ph]] || '☀🌑'), AVICI.phaseName[ph][S.lang], '#ff6040'); flash('#400', 0.6); } f.Rt.el = ph === 3 ? (f.round % 2 ? 'light' : 'dark') : AVICI.phases[ph]; }
        const AF = f.aff || [], XA = xActive(f), hk = healKeep(f.L); // v2.4: Purify cuts boss healing by 35–80% (was: blocked)
        // left attacks (v2.1: Twin Shadow = a second, separate hit; Map-2 mechanics apply per hit)
        let over = 0;
        for (const mul of ((f.L.pas || []).includes('multi') ? [1, 0.5] : [1])) {
          f.src = mul === 1 ? 'you' : 'twin'; f.srcIn = 'recoil';
          let [d, c] = hitCalc(f.L.st, f.Rt.st, f.rng); d *= mul; d = pas(f, f.Rt, f.L, 'onTake', pas(f, f.L, f.Rt, 'onDeal', d, c), c);
          if (AF.includes('shield') && f.Rt.hp > f.Rt.st.hp*0.5) d *= 0.5;
          if (XA.includes('quantum') && !c) d = 0;                          // Quantum Shield: only crits land
          if (XA.includes('dmgcap')) d = Math.min(d, f.Rt.st.hp*0.03);      // Damage Cap: ≤3% max HP per hit
          let ad = 0; if (f.av && f.av.armor > 0) { ad = Math.min(d, f.av.armor); f.av.armor -= ad; d = 0; if (f.av.armor <= 0) { bigBanner('🕳', T('avBreak'), '#ffe080'); flash('#fff', 0.8); sfx.transform(); } } // v2.10.6 Avīci Armor: only neutral hits
          else if (f.hell && f.Rt.el) d = 0;                                // v2.7: neutral damage is immune vs elemental foes
          if (f.av) d *= 1 - AVICI.phDef*f.av.ph;
          let sd = null;
          if (f.q) { const Q = QUEEN_CFG, q = f.q;                         // v2.4「Thiên Đạo Bất Khả Nghịch」
            if (f.rng() < Q.dodge) { f.nums.push({ side: 'R', v: 0, miss: 1, life: 1, ox: (Math.random() - 0.5)*80 }); f.L.atk = 1; continue; } // ③ Evasion V
            d *= 1 - q.adapt; q.adapt = Math.min(Q.adaptMax, q.adapt + Q.adaptStep);                          // ② Adaptation
            if (q.shield > 0) { sd = d; const a = Math.min(d, q.shield); q.shield -= a; d -= a;                  // ① Heaven Armor
              if (q.shield <= 0) { q.adapt = 0; bigBanner('⚡', T('qBreak'), '#ffe080'); flash('#fff8d0', 0.7); sfx.transform(); } } }
          if (AF.includes('thorns')) { f.L.hp -= d*0.2; if (dead(f, f.L, f.Rt)) { f.L.hp = 0; over = 2; break; } }
          if (XA.includes('reflect') && !c && d > 0) { f.L.hp -= d*0.5; f.L.hurt = 0.25; if (dead(f, f.L, f.Rt)) { f.L.hp = 0; over = 2; break; } } // Reflector
          if (f.script !== undefined) { d *= f.script ? 1.3 : 0.8; if (!f.script && f.Rt.hp - d <= 0) d = Math.max(0, f.Rt.hp - 1); } f.Rt.hp -= d; f.Rt.hurt = 0.25; f.L.atk = 1;
          if (f.L.hp <= 0 && dead(f, f.L, f.Rt)) { f.L.hp = 0; over = 2; break; } // v2.10.17 Phản Phệ can kill you on your own hit
          f.beams.push({ from: 'L', life: 0.35, crit: c }); f.nums.push({ side: 'R', v: ad ? ad : sd !== null ? sd : d, crit: c, imm: !ad && (sd !== null ? sd : d) === 0, sh: sd !== null || ad > 0, life: 1, ox: (Math.random() - 0.5)*80 }); sfx.hit(me.el, c);
          if (dead(f, f.Rt, f.L)) { over = 1; break; }
          if (f.q && f.q.rev && !f.q.revT) { f.q.revT = 1; break; } // her rebirth ends your combo
          if (XA.includes('absorb')) f.Rt.hp = Math.min(f.Rt.st.hp, f.Rt.hp + d*0.3*hk); // Absorb
        }
        if (!over && (f.pet || f.pet2)) over = petStrike(f);
        if (over) { end(over === 1); break; }
        if (f.q && !f.q.enr && f.Rt.hp < f.Rt.st.hp*0.5) { f.q.enr = true; f.Rt.st = Object.assign({}, f.Rt.st, { atk: f.Rt.st.atk*QUEEN_CFG.enrage }); bigBanner('🔥', T('qEnr'), '#ff6040'); flash('#ff3020', 0.5); } // ④
        if (f.hvId === 'h_unwritten' && !f.named && f.Rt.hp < f.Rt.st.hp*0.5) { unwrittenName(f); f.Rt.fx.inv = 1; f.aBoost = 1; flash('#ffffff', 0.9); synth('libAppear'); bigBanner('', f.Rt.name, '#ffffff'); }
        if (f.hvId === 'h_skollhati' && f.wolf < 2) { const k = f.Rt.hp/f.Rt.st.hp, ph = k > 0.67 ? 0 : k > 0.34 ? 1 : 2; if (ph > f.wolf && f.Rt.hp > 0) { f.wolf = ph; f.Rt.fx.ph = ph; f.aBoost = 1; flash(ph === 1 ? '#4a70ff' : '#ffb040', 0.8); synth(ph === 1 ? 'woodNight' : 'libAppear'); bigBanner('', T('wolf' + ph), ph === 1 ? '#bcd4ff' : '#ffd890'); } }
        if (f.mech && !f.mechDone && f.Rt.hp < f.Rt.st.hp*0.5) { f.mechDone = true; f.Rt.hp = Math.min(f.Rt.st.hp, f.Rt.hp + f.Rt.st.hp*f.mech[0]*hk); f.Rt.st = Object.assign({}, f.Rt.st, { atk: f.Rt.st.atk*f.mech[1] }); f.aBoost = 1;
          if (f.transformed) { flash('#ff4060', 0.5); sfx.transform(); bigBanner(T('awaken'), f.Rt.name, '#ff6a80'); } }
        if (f.kind !== 'pvp' && !f.transformed && f.Rt.hp < f.Rt.st.hp*0.5) { f.transformed = true; f.form = f.form >= FORM_HELL[0] ? f.form : Math.min(FORM_GODK, f.form + f.jump); f.aBoost = 1;
          if (!f.hvId) f.Rt.name = bossName(f.B, f.form) + (f.nmTier ? ' · ' + ROMAN(f.nmTier) : ''); const FF = BOSS_FORMS[f.form]; flash(`hsl(${FF.h},${FF.s}%,${FF.l}%)`, 0.7); sfx.transform();
          bigBanner(T('transform'), f.Rt.name, `hsl(${FF.h},${FF.s}%,${Math.max(60, FF.l)}%)`); }
        if (AF.includes('enrage')) f.enr *= 1.06; if (AF.includes('regen')) f.Rt.hp = Math.min(f.Rt.st.hp, f.Rt.hp + f.Rt.st.hp*0.03*hk);
        if (jm(f, 'blood')) { const h = Math.min(f.Rt.st.hp - f.Rt.hp, f.Rt.st.hp*(f.jd ? JAIL.judgeBlood : JAIL.blood)*hk); if (h > 0) { f.Rt.hp += h; f.nums.push({ side: 'R', v: h, heal: 1, life: 0.9, ox: -40 }); } } /* v2.11 Blood Pool */
        // right attacks (Twin Shadow also works for a PvP opponent)
        let over2 = 0, anyCrit = false; f.src = 'mirror'; f.srcIn = 'boss';
        const stun = f.pet && f.pet.pas === 'stun' && f.rng() < 0.15; if (stun) f.nums.push({ side: 'R', v: 0, miss: 1, stun: 1, life: 1, ox: 0 });
        for (const mul of (stun ? [] : (f.Rt.pas || []).includes('multi') ? [1, 0.5] : [1])) {
          let [d, c] = hitCalc(f.Rt.st, f.L.st, f.rng); d *= mul; if (c && AF.includes('crit')) d *= 1.2; d *= (f.enr || 1); if (f.hell && f.Rt.el && f.pet) d *= elMult(f.Rt.el, f.pet.el); if (f.av) d *= 1 + AVICI.phAtk*f.av.ph; if (f.pet && f.pet.pas === 'mist') d *= 0.82; if (((f.kind === 'hall' && f.riftI > 0) || f.kind === 'avici' || (f.tower && f.Rt.el)) && f.rng() < 0.2) { d *= 2.2; c = true; } // v2.8 Karmic Strike (Halls II+): 20% of hits ×2.2
          if (mul === 1 && jm(f, 'avalanche') && f.round % (f.jd ? 3 : JAIL.avaEvery) === 0) { d *= JAIL.ava; c = true; flash('#dff4ff', 0.6); } /* v2.11 Ice Mountain: the avalanche */
          if (f.petShield > 0) { const a = Math.min(d, f.petShield); f.petShield -= a; d -= a; } if (f.pet && f.pet.pas === 'mirror' && !(f.av && f.av.armor > 0)) { hitR(f, d*0.25); /* v2.10.11 fix: blocked by the Avīci Armor like every elemental hit */ f.nums.push({ side: 'R', v: d*0.25, el: 'light', life: 0.8, ox: 30 }); }
          if (mul === 1 && AF.includes('twin') && f.round % 3 === 0) d *= 2;
          d = pas(f, f.L, f.Rt, 'onTake', pas(f, f.Rt, f.L, 'onDeal', d, c), c);
          if (AF.includes('leech')) f.Rt.hp = Math.min(f.Rt.st.hp, f.Rt.hp + d*0.3*hk*(f.hv ? f.hv.Q : 1));
          if (f.script !== undefined) { d *= f.script ? 0.8 : 1.3; if (f.script && f.L.hp - d <= 0) d = Math.max(0, f.L.hp - 1); } f.L.hp -= d; f.L.hurt = 0.25; f.Rt.atk = 1; anyCrit = anyCrit || c;
          f.beams.push({ from: 'R', life: 0.35, crit: c }); f.nums.push({ side: 'L', v: d, crit: c, eff: f.hell && f.Rt.el && f.pet ? elMult(f.Rt.el, f.pet.el) : 1, life: 1, ox: (Math.random() - 0.5)*80 }); sfx.hurt();
          if (dead(f, f.L, f.Rt)) { over2 = 2; break; }
          if (f.Rt.hp <= 0 && dead(f, f.Rt, f.L)) { over2 = 1; break; } // reflect damage
        }
        if (f.kind !== 'pvp' && anyCrit) flash('#300', 0.6); if (f.tower) f.shake = Math.min(14, 3 + f.tower.fl/8);
        if (over2) { end(over2 === 1); break; }
        if (f.duo && f.duo.i === 0 && !stun) { let [d, c] = hitCalc(f.Rt.st, f.L.st, f.rng); if (f.pet) d *= elMult(f.B.duo[1], f.pet.el); if (f.pet && f.pet.pas === 'mist') d *= 0.82; // the black one strikes too
          if (f.petShield > 0) { const a = Math.min(d, f.petShield); f.petShield -= a; d -= a; } d = pas(f, f.L, f.Rt, 'onTake', d, c); f.L.hp -= d; f.L.hurt = 0.25; f.nums.push({ side: 'L', v: d, crit: c, life: 1, ox: 40 }); f.beams.push({ from: 'R', life: 0.3, crit: c });
          if (dead(f, f.L, f.Rt)) { end(false); break; } }
        if (f.jail === 'steam') { f.srcIn = 'env'; const d = f.L.st.hp*JAIL.steam; f.L.hp -= d; f.nums.push({ side: 'L', v: d, el: 'fire', life: 0.8, ox: -40 }); if (dead(f, f.L, f.Rt)) { end(false); break; } } // Steamer: the heat never stops
        f.src = 'dot'; f.srcIn = 'dot'; pas(f, f.L, f.Rt, 'onTurn'); pas(f, f.Rt, f.L, 'onTurn');
        if (f.round >= 70) { end(f.script !== undefined ? f.script : f.kind === 'pvp' ? (f.L.hp/f.L.st.hp >= f.Rt.hp/f.Rt.st.hp) : false); break; }
      }
      return;
    }
    if (f.phase === 'end' && f.timer > 3.5) finishFight();
  }
  function end(leftWon){
    const f = fight; f.phase = 'end'; f.timer = 0; f.result = leftWon;
    if (f.hvId === 'h_unwritten') { if (leftWon) unwrittenName(f); else if (!f.named) f.Rt.name = '???'; }
    if (f.rep) { const pn = id => id && PETS[id] ? EL_ICO[PETS[id].el] + ' ' + PETS[id][S.lang] : null; lastRep = { rep: f.rep, win: leftWon, rounds: f.round, name: f.Rt.name, pet: f.pet && pn(f.pet.id), pet2: f.pet2 && pn(f.pet2.id), petEl: f.pet && PETS[f.pet.id] && PETS[f.pet.id].el, pet2El: f.pet2 && PETS[f.pet2.id] && PETS[f.pet2.id].el, bossEl: f.Rt.el || null }; $('repBtn').style.display = 'block'; f.repShow = !S.repOff && f.kind !== 'hvmob'; } /* v2.12.4 · v2.12.8 auto-show unless turned off */
    if (f.kind !== 'pvp' && leftWon && f.B && S.bestiary && S.bestiary[f.B.id]) S.bestiary[f.B.id].k++;
    if (f.kind !== 'pvp') { if (leftWon) { sfx.win(); bigBanner(T('victory'), f.Rt.name, '#ffd76a'); } else { sfx.lose(); bigBanner(f.Rt.name, T('defeat'), '#f44', '', f.tower ? T('towerFloor').replace('{n}', f.tower.fl) : f.kind === 'rift' ? T('riftLose') : f.kind === 'roam' ? T('roamCD') : f.kind === 'mirror' ? T('mirrorLose') : f.kind === 'xeno' ? T('xenoLose') : f.hell ? '' : T('bossLoseHint')); } }
    else { const iWon = (f.myRole === 'a') === leftWon; if (iWon) { S.pvpW++; save(); sfx.win(); } else sfx.lose(); bigBanner(iWon ? T('victory') : T('defeat'), `${leftWon ? f.L.name : f.Rt.name} 👑`, iWon ? '#ffd76a' : '#f44'); }
  }
  function finishFight(){
    const f = fight; fight = null; scene = 'world'; repPend = !!f.repShow; repWait = 0; $('hud').classList.remove('dim'); $('fightUI').style.display = 'none'; $('fightHelp').style.display = 'none';
    if (f.kind === 'boss') { me.x = GATE.x; me.y = GATE.y + 200; if (f.result) { S.stats.bossWins = (S.stats.bossWins || 0) + 1; setTimeout(checkTop, 100);
      if (f.B.queen) { const first = !S.queenDown; S.queenDown = 1; S.petUnlock = 1; if (f.tower && f.tower.owed) save(); else titleUp(true); if (first) setTimeout(() => { sfx.title(); flash('#fff8d8', 1.2);
        modal(`<h2 style="color:#ffe9a8">✴\u00a0${T('qDownT')}\u00a0✴</h2><p class="muted"><i>${esc(T('qQuote'))}</i></p><p style="white-space:pre-line">${esc(T('qDown'))}</p><div class="row"><button class="btn gold" data-close>OK</button></div>`); }, 1200); return; }
      if (f.B.id === 'finalmirror') { S.stats.finalWins = (S.stats.finalWins || 0) + 1; const first = !S.ended; S.ended = true; save(); if (first) { playEnding(() => titleUp(true)); return; } }
      titleUp(true); } }
    else if (f.kind === 'avici') { const H = hellS(); const [x, y] = aviPos(); me.x = x; me.y = y + 230;
      if (f.result) { ELEMENTS.forEach(e => H.souls[e] = (H.souls[e] || 0) + SOULS_AVICI); H.dead = H.dead || {}; H.dead.av = 1; H.avFire = []; if (!H.avici) { H.avici = 1; S.as = 'blackhole'; setTimeout(() => bigBanner('🐾', T('subOpen'), '#ffb070'), 9000); setTimeout(() => bigBanner('👑', T('tailGot'), '#ff3020'), 4500); setTimeout(() => { flash('#000', 1.4); sfx.title(); modal(`<h2 style="color:#ff7050">🕳 ${T('avDownT')} 🕳</h2><p style="white-space:pre-line">${esc(T('avDown'))}</p><div class="row"><button class="btn red" data-close>OK</button></div>`); }, 1200); } checkTop(); }
      save(); Net.sendMe(meNet(), true); }
    else if (f.kind === 'hmob' || f.kind === 'hall') { const H = hellS(); me.x = Math.max(me.x, me.x); // v2.7
      if (f.kind === 'hall') { const [x, y] = f.gd ? guardPos(f.riftI) : hallPos(f.riftI); me.x = x; me.y = y + 220; }
      if (f.result) { if (f.kind === 'hmob') { const M = HELL_MOBS[f.mob], n = Math.round(DUST_MOB(M)*ZONE_DUST[f.zone || 0]*(1 + HELL_REB.dust*hellCyc(S))); H.dust += n; H.kills = (H.kills || 0) + 1; floaters.push({ x: me.x, y: me.y, txt: '✨ ' + T('dustGot').replace('{n}', n), c: '#d8b8ff', life: 1.6 }); }
        else { const el = f.B.id === 'k_zhuanlun' ? EL_ROT[Math.floor(Math.random()*EL_ROT.length)] : (f.Rt.el || 'fire'), ns = SOULS_HALL[f.riftI] || 3; /* v2.10.18: King Zhuanlun's souls → random element */ H.dead = H.dead || {}; H.dead[bossKey(f.riftI, f.gd)] = 1; H.souls[el] = (H.souls[el] || 0) + ns; const bd = Math.round(BOSS_DUST*ZONE_DUST[f.riftI]*(1 + HELL_REB.dust*hellCyc(S))); H.dust += bd; floaters.push({ x: me.x, y: me.y, txt: '✨ ' + T('dustGot').replace('{n}', bd), c: '#d8b8ff', life: 2 }); sfx.title(); toast('🔥 ' + T('soulGot').replace('{e}', EL_ICO[el]) + (ns > 1 ? ' ×' + ns : ''), 5000);
          H.hb = H.hb || {}; if (HALL_DUO[f.riftI]) H.hb[f.riftI] = (H.hb[f.riftI] || 0) | (f.gd ? 2 : 1); const done = !HALL_DUO[f.riftI] || H.hb[f.riftI] === 3;
          if (!done && H.cl <= f.riftI) setTimeout(() => toast('⚔ ' + T('hallOneDown').replace('{n}', f.B[S.lang]), 5000), 1500);
          if (done && H.cl <= f.riftI) { H.cl = f.riftI + 1; if (H.cl === 1) setTimeout(() => { bigBanner('😈', T('hornGot'), '#ff4030'); flash('#300', 0.6); }, 4200); const sa = 'star' + H.cl; if (byId(AURA_SKINS, sa)) { S.as = sa; setTimeout(() => toast('✨ ' + T('starGot') + ': ' + byId(AURA_SKINS, sa)[S.lang], 6000), 2600); } setTimeout(() => { flash('#ff6020', 1); bigBanner('🔥 ' + T('hallFirst'), HALLS[f.riftI][S.lang], '#ffb060', '', T('hallCapUp').replace('{n}', petCap(S))); }, 900); } } }
      save(); Net.sendMe(meNet(), true); }
    else if (f.kind === 'hg') { const i = f.riftI, q = HELL_GATE.guards[i]; me.x = HELL_GATE.x + q.dx; me.y = HELL_GATE.y + q.dy - 200;
      if (f.result) { S.hg = S.hg || [0, 0]; S.hg[i] = 1; sfx.title(); toast('☠ ' + T('hgFirst').replace('{n}', f.B[S.lang]) + (S.hg.every(x => x) ? '' : ' ' + T('hgOneLeft')), 6000);
        if (S.hg.every(x => x) && !S.hgOpen) { S.hgOpen = 1; setTimeout(() => { flash('#ff2010', 1); sfx.transform(); bigBanner('🔥', T('hgOpenT'), '#ff5030');
          modal(`<h2 style="color:#ff6040">☠ ${T('hgOpenT')} ☠</h2><p style="white-space:pre-line">${esc(T('hgOpen'))}</p><div class="row"><button class="btn red" data-close>OK</button></div>`); }, 1000); } }
      else { S.hgcd = S.hgcd || {}; S.hgcd[i] = Net.now() + HELL_GATE.cdLose; }
      save(); }
    else if (f.kind === 'xeno') { const i = f.riftI, B = XENO_BOSSES[i]; S.xcd = S.xcd || {}; S.xcd[i] = Net.now() + (f.result ? XENO_CD_WIN : XENO_CD_LOSE);
      if (B.at === 'gate') { me.x = XENO.gate[0]; me.y = XENO.gate[1] + 170; } else { const [ax, ay] = xenoAbs(XENO_SPOTS[B.at]); me.x = ax; me.y = ay + 200; }
      if (f.result && (S.xs || 0) === i) { S.xs = i + 1; const rw = xenoRewardText(B.reward); sfx.title(); flash('#40f0ff', 0.8);
        toast('🛸 ' + T('xenoFirst').replace('{n}', B[S.lang]).replace('{r}', rw), 7000);
        if (B.reward === 'open') { S.xenoOpen = 1; setTimeout(() => bigBanner('🛸 ' + T('xeno'), T('xenoOpen'), '#7ff8ff'), 600); }
        const pid = Object.keys(PASSIVES).find(k => PASSIVES[k].src === 'xeno:' + i); if (pid) { S.passives = S.passives || []; if (!S.passives.includes(pid) && S.passives.length < passiveSlots(S)) S.passives.push(pid); }
        pushLB(); }
      else if (f.result) { const got = F.xpRate(S, true, false, false) * SANCT_XP_SEC; addXP(got); S.xeno = S.xeno || { lv: 0, xp: 0 }; if (S.xeno.lv < XENO_LV_MAX) S.xeno.xp += XENO_REPEAT_PTS; toast('🛸 ' + T('xenoAgain').replace('{x}', fmt(got)), 4500); }
      save(); }
    else if (f.kind === 'sanct' && f.nmTier) { const sym = SYMBOLS.find(x => x.id === f.riftI); me.x = SANCTUM.x + sym.dx*0.6; me.y = SANCTUM.y + sym.dy*0.6 + 90; // v2.0 Nightmare
      S.sanctCD = S.sanctCD || {}; S.nm = S.nm || {}; S.sanctCD['nm_' + sym.id] = Net.now() + (f.result ? SANCT_CD_WIN : SANCT_CD_LOSE);
      if (f.result && f.nmTier > nmTier(S, sym.id)) { S.nm[sym.id] = f.nmTier; const pid = Object.keys(PASSIVES).find(k => PASSIVES[k].src === 'sanct:' + sym.id), P = PASSIVES[pid], pn = P[S.lang];
        const msg = f.nmTier === 1 ? T('nmUnlockPas').replace('{n}', P.ico + ' ' + pn) : f.nmTier <= PASSIVE_RANK_MAX ? T('nmRankUp').replace('{n}', P.ico + ' ' + pn).replace('{r}', f.nmTier) : T('nmRankMax').replace('{n}', P.ico + ' ' + pn);
        if (f.nmTier === 1) { S.passives = S.passives || []; if (!S.passives.includes(pid) && S.passives.length < passiveSlots(S)) S.passives.push(pid); }
        sfx.title(); flash('#300', 0.9); toast('👁 ' + T('nmFirst').replace('{n}', ROMAN(f.nmTier)).replace('{r}', msg), 7000);
        if (sym.center && f.nmTier === 1) setTimeout(() => toast('✦ ' + T('nmSlot'), 6000), 1500);
        const got = F.xpRate(S, true, false, false) * SANCT_XP_SEC; addXP(got); pushLB(); }
      save(); }
    else if (f.kind === 'sanct') { const sym = SYMBOLS.find(x => x.id === f.riftI), key = f.B.id; me.x = SANCTUM.x + sym.dx*0.6; me.y = SANCTUM.y + sym.dy*0.6 + 90;
      S.sanctCD = S.sanctCD || {}; S.sanct = S.sanct || {}; S.sanctCD[key] = Net.now() + (f.result ? SANCT_CD_WIN : SANCT_CD_LOSE);
      if (f.result) { if (!S.sanct[key]) { S.sanct[key] = 1; const pct = Math.round(SANCT_BONUS[f.B.cursed ? 'cursed' : 'normal'][sym.center ? 1 : 0]*100); sfx.title(); toast('⛩ ' + T('sanctFirst').replace('{p}', pct), 6000); }
        else { const got = F.xpRate(S, true, false, false) * SANCT_XP_SEC; addXP(got); toast('⛩ ' + T('sanctAgain').replace('{x}', fmt(got)), 4500); }
        pushLB(); }
      save(); }
    else if (f.kind === 'mirror') { me.x = MIRROR_GATE.x; me.y = MIRROR_GATE.y + 150; S.mirrorCD = Net.now() + (f.result ? MIRROR_CD_WIN : MIRROR_CD_LOSE);
      if (f.result) { S.stats.mirrorWins = (S.stats.mirrorWins || 0) + 1; const got = (S.shards||0) < MAX_SHARDS; if (got) S.shards = (S.shards||0) + 1; toast('🪞 ' + (got ? T('mirrorWin').replace('{p}', Math.round(SHARD_BONUS*100)) : T('mirrorWinMax')), 5000); pushLB(); }
      save(); }
    else if (f.practice) save();   /* v2.30 a tester's practice fight: no rewards, no cost */
    else if (f.kind === 'hvmob' || f.kind === 'hvboss') { const H = hvRun(); H.fi = 0;   /* v2.14.0 */
      const zx = f.ze && f.ze.k === 'xp' ? f.ze.v : 1, xm = Math.max(0.25, 1 + hvB('insight') - hvB('dull'))*(f.evx || 1)*zx, xt = zx > 1 ? '×' + zx : '', toll = hvB('toll'); zT = 0;
      if (f.result) { if (f.hvElite || f.kind === 'hvboss') H.m += toll;
        if (f.evWin) { const got = hvFx(f.evWin.join(' ')).map(c => c[1]); if (f.evx > 1) got.unshift(T('hvEvXp').replace('{n}', f.evx)); if (got.length) setTimeout(() => toast('✦ ' + got.join(' · '), 5000), 900); } }
      H.bf = H.bf.filter(b => HV_BOON[b.k].good || --b.n > 0);   /* curses wear off after a few fights */ if (f.result) zevWon(f.ze);
      if (f.result) { const gotM = f.hvElite ? HVR.eliteM : f.kind === 'hvboss' ? HV_BOSS[f.hvId].m ?? HVR.sideM : 0; if (gotM) { H.m += gotM; toast('+ ' + num(gotM) + ' ' + T('hvM'), f.hvElite ? 1800 : 3500); }   /* v2.45 bosses pay by map */
        if (f.kind === 'hvmob') hvXp(hvKillXp(f.hv.el, f.hvElite ? 'elite' : 'mob')*xm, xt);
        else { const D = HV_BOSS[f.hvId]; H.kills[f.hvId] = 1; bye[f.hvId] = time + 0.5; hvXp((D.xp ? D.lv*D.lv*D.xp : hvKillXp(D.lv, D.final || D.end ? 'final' : D.gate ? 'gate' : 'side'))*xm, xt); const first = !H.ever[f.hvId]; H.ever[f.hvId] = 1;
          if (!S.wingHQ && HV_HIDDEN.every(id => H.kills[id])) { S.wingHQ = 1; hidWing(); setTimeout(() => { sfx.title(); flash('#ffffff', 1); bigBanner('🪽', T('wingLast'), '#ffe9a0'); }, 9000); Net.sendMe(meNet(), true); }   /* v2.44 all five hidden ones in one run */
          if (first) { sfx.title(); flash('#fff4c8', 0.9); } if (first && f.hvId === 'h_commander') setTimeout(() => toast('✦ ' + T('hvBoNew'), 6000), 3500); if (D.end && (first || !S.hvnFall)) { S.hvnFall = 1; S.akx = CROWN.atk[1]; S.wpn = CROWN.wpn[0]; H.fallP = 1; whisperEnd = performance.now() + 25000; setTimeout(() => bigBanner('✦', T('hvClear'), '#ffffff'), 1500); setTimeout(fallStart, 5200); }   /* v3.0 */ if (HV_STIR[f.hvId]) hvWhisperIn(D.final ? 12400 : 4200, HV_STIR[f.hvId], true);   /* v2.48 where the next one stirs */ const zc = D.final || D.conq; if (zc && first) { S.hvnZC = S.hvnZC || {}; if (!S.hvnZC[zc]) { const wl0 = wingLevel(); S.hvnZC[zc] = 1; S.hvnConq = Object.keys(S.hvnZC).filter(z => z !== '6').length; /* v2.44 the hidden one never counts for the stair */ setTimeout(() => bigBanner('✦', T('hvConqZ').replace('{z}', T('hz' + zc)), '#ffe9a0'), 1500); if (wingLevel() > wl0) { setTimeout(() => { bigBanner('🪽', T('wingUp'), '#ffe9a0'); toast('🪽 ' + wingBuffTxt(), 5000); }, 4200); Net.sendMe(meNet(), true); } if (HVN.wingGift.includes(zc) && wingOwed()) setTimeout(() => { wingDot(); toast('🪽 ' + T('wingMore'), 6000); }, 11000); } } } }
      else { if (f.ze && f.ze.k === 'safe') toast('✦ ' + T('zevSaved'), 3500); else hvLost(f.kind === 'hvboss' || f.hvElite);
        flash('#600', 0.5); if (!f.practice) pathThrow(); }
      if (H.m <= 0) { H.m = 0; setTimeout(hvEndRun, 600); } save(); }
    else if (f.kind === 'exile') { me.x = EXILE.x; me.y = EXILE.y + 170; /* v2.13 */
      if (f.result && !S.wing) { S.wing = { k: 'demon', on: 1, got: ['demon'], t: 1 }; save(); /* the Demon pair is lent until a choice is made; the picker can always be opened again from the Wardrobe */ sfx.title(); flash('#fff6d0', 1); bigBanner('🪽', T('exileWin'), '#ffe9a0'); setTimeout(openWingPick, 2600); }
      save(); }
    else if (f.kind === 'echo') { echo = null; S.echoT = Net.now() + (f.result ? ECHO.cd*(1 - ECHO.jitter + Math.random()*ECHO.jitter*2) : ECHO.cdLose); /* v2.12 */
      if (f.result) { const e = echoReward(S, f.echoK || 0.5); S.E += e; S.stats.echoWins = (S.stats.echoWins || 0) + 1; floaters.push({ x: me.x, y: me.y - 90, txt: '+' + fmt(e) + ' ✦', c: '#9fe0ff', life: 2 }); toast('👻 ' + T('echoWin').replace('{e}', fmt(e)) + (f.echoNew ? ' · ' + T('echoNew') : ''), 4500); sfx.lvl(); pushLB(); }
      save(); }
    else if (f.kind === 'roam') { S.roamCD = S.roamCD || {}; S.roamCD[f.riftI] = Net.now() + (f.result ? ROAM_CD : RIFT_CD_LOSE); me.y += 120;
      if (f.result) { S.stats.roamWins = (S.stats.roamWins || 0) + 1; const got = F.xpRate(S, true, false, false) * ROAM_XP_SEC; addXP(got);
        const mark = Math.random() < 0.25 && (S.marks||0) < MAX_MARKS; if (mark) S.marks = (S.marks||0) + 1;
        toast('☠ ' + (mark ? T('roamWinMark') : T('roamWin')).replace('{x}', fmt(got)), 4500); sfx.lvl(); pushLB(); }
      save(); }
    else if (f.kind === 'rift') { const [rx, ry, rk] = RIFTS[f.riftI]; me.x = rx; me.y = ry + 160; S.riftCD = S.riftCD || {};
      S.riftCD[f.riftI] = Net.now() + (f.result ? RIFT_CD_WIN : RIFT_CD_LOSE);
      if (f.result) { S.stats.riftWins = (S.stats.riftWins || 0) + 1; const RK = RIFT_RANKS[rk]; const got = F.xpRate(S, true, false, false) * RK.xpSec; const ups = addXP(got);
        const markGot = (S.marks||0) < MAX_MARKS; if (markGot) S.marks = (S.marks||0) + 1;
        toast('⛩ ' + (markGot ? T('riftWin') : T('riftMaxMarks')).replace('{x}', fmt(got)), 4500); if (ups) sfx.lvl(); pushLB(); }
      save(); }
    else if (f.myRole === 'a') setTimeout(() => Net.duelRemove(f.did), 3000);
    refreshHUD(true);
  }

  // PvP protocol (v1.3: server time, persistent request card, queue while busy, 60s cooldown after refusal)
  const duels = {}; let pendingOut = null; const inbox = {}; let pendingStart = null;
  function snap(){ const s = myStats(1); return { ff: 1, n: S.name, t: S.t, hp: s.hp, atk: s.atk, def: s.def, crit: s.crit, sk: S.sk, as: S.as, wg: wingK() || '', wl: wingLevel(), wp: wpnOf(S), ak: akxOf(S), hn: hornLv(), tl: tailOn() ? 1 : 0, pas: activePassives(S), prank: passiveRanks(S), shards: S.shards || 0 }; }
  const pvpCDLeft = () => Math.max(0, (S.pvpCD || 0) - Net.now());
  function pvpCooldown(msg){ S.pvpCD = Net.now() + PVP_COOLDOWN; save(); if (msg) toast('⏳ ' + msg, 4000); }
  function challenge(targetId){
    if (pvpCDLeft() > 0) { toast('⏳ ' + T('pvpCooldown').replace('{t}', mmss(pvpCDLeft()))); return; }
    if (pendingOut) { toast('⚔ ' + T('pvpWaiting')); return; }
    const id = 'd' + Net.now().toString(36) + Math.random().toString(36).slice(2, 5);
    pendingOut = { id, at: Net.now(), seen: false };
    Net.duelCreate(id, { a: S.id, b: targetId, st: 'req', sa: snap() }); toast('⚔ ' + T('pvpWaiting'));
  }
  function renderPvpCard(){
    const el = $('pvpCard'); const now = Net.now();
    for (const k in inbox) if (now - (inbox[k].ts || now) > PVP_REQ_TTL || duels[k] && duels[k].st !== 'req') delete inbox[k];
    const ids = Object.keys(inbox); if (!ids.length || scene !== 'world') { if (el.style.display !== 'none') el.style.display = 'none'; return; }
    const d = inbox[ids[0]], left = PVP_REQ_TTL - (now - (d.ts || now));
    const key = ids[0] + ':' + Math.ceil(left/1000) + S.lang;
    if (el.dataset.k === key) return; el.dataset.k = key; el.style.display = 'block';
    el.innerHTML = `<div class="pTitle">⚔ PvP</div><div class="big">${esc(T('pvpReq').replace('{n}', d.sa.n || '?'))}</div>
      <div class="${titleCss(d.sa.t)}" style="color:${titleColor(d.sa.t)};font-weight:800">${esc(tn(d.sa.t))}</div><div class="muted small">⏳ ${mmss(left)}</div>
      <div class="row"><button class="btn red" data-acc="${esc(ids[0])}">${T('accept')}</button><button class="btn" data-dec="${esc(ids[0])}">${T('decline')}</button></div>`;
    el.querySelector('[data-acc]').onclick = () => { const id = ids[0]; delete inbox[id]; Net.duelWrite(id, { st: 'acc', sb: snap(), seed: Math.floor(Math.random()*1e9) }); el.style.display = 'none'; el.dataset.k = ''; };
    el.querySelector('[data-dec]').onclick = () => { const id = ids[0]; delete inbox[id]; Net.duelWrite(id, { st: 'dec' }); el.style.display = 'none'; el.dataset.k = ''; };
  }
  function pvpTick(){
    renderPvpCard();
    if (pendingOut && Net.now() - pendingOut.at > PVP_REQ_TTL + 2000) { const id = pendingOut.id; pendingOut = null; Net.duelRemove(id); pvpCooldown(T('pvpTimeout')); }
    if (pendingStart && scene === 'world') { const p = pendingStart; pendingStart = null; if (Net.now() - (p.d.ts || 0) < PVP_REQ_TTL + 60000) startPvP(p.d, p.role); }
  }
  Net.on('duel', (id, d) => {
    if (!d) return; d.id = id; const prev = duels[id]; duels[id] = d;
    if (d.st === 'req' && d.b === S.id && !inbox[id] && (!prev || prev.st !== 'req') && Net.now() - (d.ts || Net.now()) < PVP_REQ_TTL) {
      inbox[id] = d; sfx.find(); Net.duelWrite(id, { seen: 1 });
      if (scene !== 'world') toast('⚔ ' + esc(T('pvpReq').replace('{n}', (d.sa && d.sa.n) || '?')));
    }
    if (d.a === S.id && d.seen && pendingOut && pendingOut.id === id && !pendingOut.seen) { pendingOut.seen = true; const o = others[d.b]; toast('📨 ' + esc(T('pvpSeen').replace('{n}', o ? o.n : '?'))); }
    if (d.st === 'acc' && d.sb && d.sa && (!prev || prev.st !== 'acc')) {
      const role = d.a === S.id ? 'a' : d.b === S.id ? 'b' : null; if (!role) return;
      if (role === 'a') pendingOut = null;
      if (scene === 'world') startPvP(d, role); else pendingStart = { d, role };
    }
    if (d.st === 'dec' && d.a === S.id && pendingOut && pendingOut.id === id) { pendingOut = null; Net.duelRemove(id); pvpCooldown(T('pvpDeclinedCD')); }
  });

  // ---------------- Picking ----------------
  const w2s = (x, y) => [(x - cam.x)*cam.z + W/2, (y - cam.y)*cam.z*R.SQ + H/2];
  function pickPlayer(sx, sy){
    let best = null, bd = 50*cam.z;
    for (const id in others) { const o = others[id]; const [px, py] = w2s(o.x, o.y); const d = Math.hypot(sx - px, sy - (py - 35*cam.z)); if (d < bd) { bd = d; best = Object.assign({ id }, o); } }
    return best;
  }

  // ---------------- Update ----------------
  let echo = null; const echoFx = {}; /* v2.12 memory echo: { B, x, y, k, ph } — lives only in memory; S.echoT = next spawn time */
  function echoTick(){ if ((S.best || 0) < ECHO.from || echo || fight || onHell() || onXeno() || onHvn() || fly) return; const now = Net.now(); if (!S.echoT) { S.echoT = now + ECHO.cd*0.5; return; } if (now < S.echoT) return;
    const pool = echoPool(S); if (!pool.length) return; const fresh = pool.filter(b => !((S.bestiary || {})[b.id] || {}).k); /* never beaten (or never met) first */ const src = fresh.length && Math.random() < ECHO.newBias ? fresh : pool;
    for (let n = 0; n < 24; n++) { const a = Math.random()*Math.PI*2, d = ECHO.dist[0] + Math.random()*(ECHO.dist[1] - ECHO.dist[0]), x = me.x + Math.cos(a)*d, y = me.y + Math.sin(a)*d;
      if (Math.abs(x) > R.WORLD - 200 || Math.abs(y) > R.WORLD - 200 || !canStand(x, y) || xenoOn(x, y) || hellOn(x, y, S)) continue;
      echo = { B: src[Math.floor(Math.random()*src.length)], x, y, x0: x, y0: y, k: ECHO.kMin + Math.random()*(ECHO.kMax - ECHO.kMin), ph: Math.random()*6 }; return; } }
  let dailyShown = '', dailyT_ = 0, topT_ = 0;
  function noticeShow(){ const on = typeof NOTICE !== 'undefined' && S.noticeX !== NOTICE.id && Net.now() < NOTICE.until; $('notice').style.display = on ? 'block' : 'none'; document.body.classList.toggle('noticeOn', on); if (!on) return;
    $('noticeTxt').textContent = T(NOTICE.key); $('notice').onclick = e => { if (e.target.id === 'noticeX') return; $('btnSettings').onclick(); };
    $('noticeX').onclick = e => { e.stopPropagation(); S.noticeX = NOTICE.id; save(); noticeShow(); }; }
  function dailyCheck(){ const day = new Date(Net.now()).toDateString(); if (S.dailyD === day || dailyShown === day || fight || scene !== 'world' || $('modal').style.display === 'flex') return; dailyShown = day; /* shown once per day per session (closing it keeps it for the next visit) */ const e = dailyReward(S);
    modal(`<h2>${T('dailyT')}</h2><p style="font-size:22px;color:#ffd76a"><b>+${fmt(e)}</b> ✦</p><div class="row"><button class="btn gold" id="dailyBtn">${T('dailyGet')}</button></div>`);
    $('dailyBtn').onclick = () => { if (S.dailyD !== day) { S.dailyD = day; S.E += e; save(); pushLB(); sfx.lvl(); flash('#ffd76a', 0.5); toast(T('dailyGot').replace('{e}', fmt(e)), 3500); } closeModal(); }; }
  function startEcho(){ const B0 = echo.B, B = B0.intro ? B0 : Object.assign({}, B0, { intro: { en: ['…'], vi: ['…'] } }), m = myStats(), k = echo.k;
    const st = { hp: m.hp*k*ECHO.hpK, atk: m.atk*k*ECHO.atkK, def: m.def*k, crit: Math.min(0.5, (m.crit || 0)*k) };
    beginBossFight({ kind: 'echo', i: 0, g: S.t, B, st, form: Math.min(8, 1 + Math.round(k*7)), jump: 1 }); fight.echoK = k; fight.echoNew = !(S.bestiary || {})[B.id] || !S.bestiary[B.id].k; }
  let saveT = 0, lbT = 0, announcedEv = -1; const roamFx = {}; const mirrorCh = { fx: {}, seed: 9 };
  // ---------------- v2.1 Hư Tinh Đảo ----------------
  const onXeno = () => S.xenoOpen && xenoOn(me.x, me.y);
  const onHell = () => !!S.hgOpen && hellOn(me.x, me.y, S);
  // ---------------- v2.13 (concept) Heaven · Map 4 ----------------
  const onHvn = () => !!S.wing && hvnOn(me.x, me.y, S);
  /* v2.32 see-through: drawn size of the tall scenery [half width, height, lowest drawn point] in world units, measured from the sprites */
  const DECO_BOX = { angel: [207, 767], halogate: [1555, 2155], colonnade: [360, 660], shrine: [113, 293], cypress: [67, 467], silvertree: [210, 525], oak: [173, 393], firsttemple: [900, 2087], worldsapling: [720, 1593],
    windmill: [453, 1113], belltower: [273, 1467], treehouse: [533, 1260], scales: [453, 1060], megatower: [333, 3293], hall: [500, 667], palace: [1207, 2160], gateP: [80, 440], gateB: [220, 920, 440], airship: [300, 707, 213],
    stall: [167, 267], heavengate: [273, 667], column: [27, 273], shelf: [87, 320] };
  const HOUSE_BOX = [[253, 693], [320, 820], [367, 1127], [207, 540]], DECO_TREE = { silvertree: 1, oak: 1, cypress: 1 };
  function decoBox(t, ex){ if (t === 'house') return HOUSE_BOX[ex[0] || 0]; if (t === 'spire') return [127, 1.3*(ex[0] || 1200) + 40];
    if (t === 'cathedral') { const k = ex[0] || 1; return [640*k, 2875*k]; } if (t === 'dome') { const k = ex[0] || 1; return [213*k, 720*k]; } return DECO_BOX[t]; }
  let fadeAt = 0;
  let hvnZ = 0, hvnPal = false; /* the Heaven zone you are in (for the entry banner) */
  function wingK(){ return S.wing && (S.wing.on !== 0 || fly) ? S.wing.k : null; } /* the wings you wear (always shown while flying) */
  /* v3.1.1 wing level 0..5: one per area whose main boss has ever fallen (HVN.wingZones). S.wingHQ: all five hidden bosses felled in a single run, kept forever (hidWing). S.wingDev: tester preview only */
  /* v3.0.1 the hidden wings: yours after all five hidden bosses in one run. They go on at once; the others stay in the wardrobe */
  function hidWing(on = 1){ if (!S.wing) return; const g = S.wing.got || (S.wing.got = [S.wing.k]); if (g.includes(HVN.wingHid)) return; g.push(HVN.wingHid); if (on) { S.wing.k = HVN.wingHid; S.wing.on = 1; } }
  function wingLevel(){ if (TESTER && S.wingDev != null) return S.wingDev; const Z = S.hvnZC || {}, n = L => L.filter(z => Z[z]).length; return Math.min(5, Math.max(n(HVN.wingZones), n(HVN.wingOld))); }
  /* the pairs you own, and how many you may still choose: one from the Exile, one per area in HVN.wingGift (none for now). S.wing.t = the Demon pair is only lent, the first choice is still to be made */
  const wingHas = () => S.wing.t ? [] : (S.wing.got || [S.wing.k]).filter(k => WING_BASIC.includes(k));
  function wingOwed(){ if (!S.wing) return 0; const Z = S.hvnZC || {}; return Math.max(0, Math.min(WING_BASIC.length, 1 + HVN.wingGift.filter(z => Z[z]).length) - wingHas().length); }
  let fly = null; /* { dir: 'up' | 'down', ph: 'rise' | 'load' | 'land', t } */
  /* v3.0 once Heaven has fallen there are two of them. The fallen one stays shut until the next update */
  function heavenPick(){ if (fly || fight || !S.wing) return; modal(`<h2>${T('hvPick')}</h2><div class="hvPick"><button class="hvCard" id="hvGoA"><canvas id="hvCvA" width="510" height="315"></canvas><b>${T('hvWhole')}</b><small>&nbsp;</small></button><button class="hvCard shut" id="hvGoB" aria-disabled="true"><canvas id="hvCvB" width="510" height="315"></canvas><b>${T('hvBroken')}</b><small>${T('hvBrokenS')}</small></button></div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`);
    const A = $('hvCvA'), B = $('hvCvB'); let rat = 0, l0 = performance.now(); const loop = n => { if (!document.body.contains(A)) return; rat = Math.max(0, rat - (n - l0)/500); l0 = n; R.heavenCard(A, false, time); R.heavenCard(B, true, time, rat); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    $('hvGoA').onclick = () => { closeModal(); flyStart('up'); }; $('hvGoB').onclick = () => { if (TESTER) { closeModal(); flyStart('up', 1); return; } rat = 1; sfx.chains(); }; }   /* v3.1.0 only the test mode may enter the fallen one */
  function flyStart(dir, fallen = 0){ if (fly || fight || !S.wing) return; fly = { dir, ph: 'rise', t: 0, fz: fallen && TESTER ? 1 : 0 }; closeModal(); sfx.transform(); }
  function flyTick(dt){ if (!fly) return; fly.t += dt; const F_ = fly, ease = k => k*k*(3 - 2*k);
    if (F_.ph === 'rise') { me.lift = 420*ease(Math.min(1, F_.t/1.3)); if (F_.t >= 1.3) { F_.ph = 'load'; F_.t = 0; const el = $('hvnLoad'); FALLEN.on = F_.fz; if (!F_.fz) R.fallen.RU.clear(); el.classList.toggle('fz', !!F_.fz); el.querySelector('b').textContent = T(F_.fz ? 'fzT' : F_.dir === 'up' ? 'hvnName' : 'earthName'); el.querySelector('i').textContent = F_.fz ? '' : T(F_.dir === 'up' ? 'hvnLoad' : 'earthLoad'); el.style.display = 'flex';
        if (F_.dir === 'up') { const [ax, ay] = F_.fz ? FL.START : hvnIsleAt(1, 1); me.x = ax; me.y = ay; echo = null; if (F_.fz) { room = null; maze = null; hvnZ = 7; landHere = 'rest'; $('zoneCard').classList.remove('show'); } } else { me.x = EXILE.x; me.y = EXILE.y + 170; room = null; } cam.x = me.x; cam.y = me.y; } }
    else if (F_.ph === 'load') { $('hvnBar').style.width = Math.min(100, F_.t/1.4*100) + '%'; if (F_.t >= 1.4) { F_.ph = 'land'; F_.t = 0; $('hvnLoad').style.display = 'none'; } }
    else { me.lift = 420*(1 - ease(Math.min(1, F_.t/1.4))); if (F_.t >= 1.4) { me.lift = 0; fly = null; if (!FALLEN.on) flash('#fff6d0', 0.6); Net.sendMe(meNet(), true); if (F_.fz) { zoneTitle(T('fzT'), ''); hvnZ = 7; landHere = 'rest'; fzDone = 0; reveal = { t: 0 }; } else if (F_.dir === 'up') { zoneTitle(T('hz1'), T('hvnName')); hvnZ = 1; reveal = { t: 0 }; } } } }
  /* v3.1.0 the fallen Heaven. It has a road of its own: no meters, no encounters, no doors yet, and nothing of it touches your run in the whole one */
  let fzDone = 0; const fzHide = ['hvEnc', 'lvBtn', 'hhEv'];
  function fzTick(dt){ for (const id of fzHide) if ($(id).style.display !== 'none') $(id).style.display = 'none'; document.body.classList.remove('hvGauge'); hvLast = null; hvPanel(); if (!onHvn() || fly || scene === 'lobby') return;
    if (!fzDone && Math.hypot(me.x - FL.END[0], me.y - FL.END[1]) < FL.END[2]) { fzDone = 1; sfx.title(); flash('#fff0c8', 0.8); zoneTitle(T('fzEnd'), T('fzT')); } }
  function fzGo(x, y){ FALLEN.on = 1; room = null; maze = null; [me.x, me.y] = [x, y]; for (let r = 40; r < 1600 && !canStand(me.x, me.y); r += 40) for (let a = 0; a < 6.28; a += 0.4) if (canStand(x + Math.cos(a)*r, y + Math.sin(a)*r)) { me.x = x + Math.cos(a)*r; me.y = y + Math.sin(a)*r; break; } cam.x = me.x; cam.y = me.y; hvLast = null; hvnZ = 0; landHere = ''; woodHere = -1; giant = null; inG = null; peek = null; }
  function fzLeave(){ if (!FALLEN.on) return; FALLEN.on = 0; [me.x, me.y] = hvnIsleAt(1, 1); cam.x = me.x; cam.y = me.y; hvLast = null; }
  // v2.13.5 rooms, Pokémon style: walk into a door → fade to black → you are in the room; step on the mat at the bottom → back outside
  let room = null, rtr = null, lastHw = 1, dangerK = 0, dangerS = 0, dtR = 0.016, lastDT = 0; /* room = { kind, back: [x, y], armed }, rtr = { t, go } fade transition */
  function roomGo(fn){ if (!rtr) rtr = { t: 0, go: fn, done: false }; }
  function roomTick(dt){ allerTick(dt);
    if (rtr) { rtr.t += dt; if (!rtr.done && rtr.t >= 0.28) { rtr.done = true; rtr.go(); cam.x = me.x; cam.y = me.y; if (room) { const R0 = HVN.rooms[room.kind]; if (!R0.maze) { cam.x = R0.x; cam.y = R0.y - R0.h/2; } } } if (rtr.t >= 0.56) rtr = null; return; }
    if (fly || fight || !onHvn() || FALLEN.on) return;
    if (inMaze()) return;   /* the library looks after its own doors (mazeTick) */
    if (room) { const R0 = HVN.rooms[room.kind]; if (!room.armed && (!me.moving || Math.hypot(me.x - room.ax, me.y - room.ay) > 250)) room.armed = true; /* armed once you stop, or walk away from where you arrived */
      if (!room.armed) return;
      if (R0.door && me.vy > 0 && me.y > R0.y - 70 && Math.abs(me.x - R0.x) < R0.door) { if (hvLocked()) { me.y = R0.y - 74; hvRattle(); return; }
        const b = room.back; synth('door'); roomGo(() => { me.x = b[0]; me.y = b[1] + 90; room = null; }); return; }
      const st = R0.stairs; if (st && me.vy < 0 && Math.abs(me.x - R0.x - st[0]) < 110 && me.y < R0.y + st[1] + 30 && me.y > R0.y + st[1] - 120) { const R1 = HVN.rooms[st[2]], s1 = R1.stairs;
        synth('door'); roomGo(() => { room.kind = st[2]; me.x = R1.x + s1[0]; me.y = R1.y + s1[1] + 170; room.ax = me.x; room.ay = me.y; room.armed = false; zoneTitle(T('hvnRm_' + st[2]), '', 1); }); }
      return; }
    if (inYard()) { const [ox, oy] = hvnPt(hvnZone(5), LIB_YARD.x, 0);   /* v2.38 the back yard: the Library's back door to the north, the bridge to the Ruins to the west */
      if (!yardArmed && (!steering() || me.y > oy + LIB_YARD.y0 + 480)) yardArmed = 1;   /* armed once you let go, or walk off */
      if (yardArmed && me.moving && me.vy < 0 && Math.abs(me.x - ox) < 230 && me.y < oy + LIB_YARD.y0 + 80) {
        if (!libDone()) { if (time - lockT > 1.8) { lockT = time; synth('lock'); me.shake = Math.max(me.shake || 0, 3); toast('✦ ' + T('libLocked'), 2200); } }
        else if (yardGate >= 0.85) { synth('door'); roomGo(yardBack); } }
      return; }
    { const [lx, ly] = libDoor(); if (Math.abs(me.x - lx) < 300 && me.y > ly - 10 && me.y < ly + 75 && me.moving && me.vy < 0) {   /* v2.34 the great door */
        if (!libFree()) { if (time - lockT > 1.8) { lockT = time; synth('lock'); me.shake = Math.max(me.shake || 0, 3); toast('✦ ' + T('libLocked'), 2200); } return; }
        if (libGate < 0.85) return;   /* wait for it to open */
        synth('door'); roomGo(() => mazeEnter([lx, ly])); return; } }
    for (const d of hvnDoors()) if (Math.abs(me.x - d.x) < d.w && me.y > d.y - 4 && me.y < d.y + 55 && me.moving && me.vy < 0) { const R0 = HVN.rooms[d.room];
      synth('door'); roomGo(() => { me.x = R0.x; me.y = R0.y - 110; room = { kind: d.room, back: [d.x, d.y], armed: false, ax: me.x, ay: me.y }; zoneTitle(allerHome() ? T('allerHome') : T('hvnRm_' + d.room), '', d.room !== 'palace');
        if (hvLocked()) { synth('lock'); toast(T('hvLockShut'), 2600); } }); return; } }
  const roomBlack = () => !rtr ? 0 : rtr.t < 0.28 ? rtr.t/0.28 : 1 - (rtr.t - 0.28)/0.28;
  const flyWhite = () => !fly ? 0 : fly.ph === 'rise' ? Math.max(0, (fly.t - 0.8)/0.5) : fly.ph === 'load' ? 1 : Math.max(0, 1 - fly.t/0.5);
  function exileSt(){ const g = MAX_TITLE + TOWER_TOP - 1, st = Object.assign({}, F.boss(g)), m = TOWER_HELL_M*towerElMult(TOWER_TOP)*EXILE.mult; /* ≈ the Tower 150 boss block (guardian + hell era + jail), ×EXILE.mult, without its Karma Mirror */
    st.hp *= 1.3*m*JAIL.hpK; st.atk *= 1.15*m*JAIL.atkK; st.def *= m; return st; }
  function startExile(){ beginBossFight({ kind: 'exile', i: 0, g: S.t, B: EXILE, st: exileSt(), form: 8, jump: 1, el: EXILE.el }); fight.Rt.name = S.lang === 'vi' ? EXILE.vi : EXILE.en; }
  function openWingPick(){ const owed = wingOwed(), swap = !owed && !!(S.wing && S.wing.sw); if (!owed && !swap) return; const first = !!S.wing.t, has = wingHas(), left = WING_BASIC.filter(k => !has.includes(k)); let sel = left.includes(S.wing.k) ? S.wing.k : left[0];
    const draw = () => { const ch = window.__prevCh; if (ch) { ch.wing = sel; ch.wingLv = first ? 3 : wingLevel(); } document.querySelectorAll('[data-wk]').forEach(b => b.classList.toggle('on', b.dataset.wk === sel)); };
    modal(`<h2 style="color:#ffe9a0">🪽 ${T('wingPick')}</h2><p class="muted">${T(swap ? 'wingSwapD' : 'wingPickD')}</p><canvas id="prevCv" width="300" height="244"></canvas><div class="wGrid">${left.map(k => `<button class="wItem" data-wk="${k}"><b>${esc((WING_NAMES[k] || {})[S.lang] || k)}</b></button>`).join('')}</div><div class="row"><button class="btn gold" id="wingTake">${T('wingTake')}</button></div>`);
    previewChar(S.t, S.sk, S.as); draw(); document.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { sel = b.dataset.wk; draw(); });
    $('wingTake').onclick = () => { const W = S.wing, own = wingHas(), got = W.got || [W.k]; if (own.includes(sel) || !(swap ? W.sw : wingOwed())) return;
      if (swap) { const old = own.includes(W.k) ? W.k : own[0]; W.got = got.map(k => k === old ? sel : k); delete W.sw; delete W.sn; } else { W.got = [...own, sel, ...got.filter(k => !WING_BASIC.includes(k))]; delete W.t; }
      W.k = sel; W.on = 1; save(); Net.sendMe(meNet(), true); wingDot(); closeModal(); sfx.title(); toast('🪽 ' + T(first ? 'wingGot' : 'wingGot2').replace('{n}', WING_NAMES[sel][S.lang]), first ? 6000 : 3500); if (wingOwed()) openWingPick(); }; }
  let xenoRes = 1;
  function xenoTick(dt){
    if (scene !== 'world' || !onXeno()) return; S.xeno = S.xeno || { lv: 0, xp: 0 };
    let n = 0; for (const id in others) { const o = others[id]; if (xenoOn(o.x, o.y) && Math.hypot(o.x - me.x, o.y - me.y) < 600) n++; }
    xenoRes = 1 + XENO_RATE.resPer*Math.min(XENO_RATE.resMax, n);
    xenoEvTick(dt);
    if (S.xeno.lv >= XENO_LV_MAX) { xeno2108(); return; }
    S.xeno.xp += XENO_RATE.base*(me.moving ? XENO_RATE.moving : 1)*(xenoInCrater(me.x, me.y) ? XENO_RATE.crater : 1)*xenoRes*dt;
    let up = 0; while (S.xeno.lv < XENO_LV_MAX && S.xeno.xp >= XENO_NEED(S.xeno.lv)) { S.xeno.xp -= XENO_NEED(S.xeno.lv); S.xeno.lv++; up++; }
    if (up) { sfx.lvl(); floaters.push({ x: me.x, y: me.y, txt: '🛸 ' + T('xenoLv').replace('{n}', S.xeno.lv), c: '#7ff8ff', life: 1.6 }); toast('🛸 ' + T('xenoUp').replace('{n}', S.xeno.lv), 3000); save(); Net.sendMe(meNet(), true); }
  }
  const xenoAbs = ([a, b]) => [XENO.x + a, XENO.y + b];
  let xevMsgW = -1;
  function xevGive(e){ e = Math.min(e, XENO_EV.cap - S.E - (S.Ef || 0)); if (e > 0) S.Ef = (S.Ef || 0) + e; if (S.Ef >= 1) { const k = Math.floor(S.Ef); S.E += k; S.Ef -= k; } }
  function xenoEvTick(dt){ // v2.10.13 Mưa Sao Hư Tinh
    const ev = xenoEventAt(Net.now()); if (!ev.active) return; const st = xenoEvState(S), rate = Math.max(transEff(S), XENO_EV.base);
    const say = () => { if (xevMsgW !== ev.w) { xevMsgW = ev.w; toast('✦ ' + T(st === 'strong' ? 'xevStrong' : 'xevWeak'), 4500); } };
    if (xenoInCrater(me.x, me.y)) { if (st === 'ok') xevGive(rate*(S.trans ? XENO_EV.mult - 1 : XENO_EV.mult)/3600*dt*(me.moving ? 1 : TRANS.stand)); else say(); }
    if (!S.xMet || S.xMet.w !== ev.w) S.xMet = { w: ev.w, got: [] };
    xenoMeteors(ev.w).forEach((m, i) => { if (ev.t < m.d || S.xMet.got.includes(i) || Math.hypot(me.x - m.x, me.y - m.y) > XENO_EV.reach) return;
      if (st !== 'ok') return say(); S.xMet.got.push(i); const e0 = S.E; xevGive(rate*XENO_EV.crystalMin/60);
      floaters.push({ x: m.x, y: m.y - 30, txt: '✦ +' + fmt(Math.max(0, S.E - e0)), c: '#bff6ff', life: 1.8 }); flash('#9ff0ff', 0.25); sfx.lvl(); save(); }); }
  // ---------------- v2.7 Map 3 · Địa Ngục ----------------
  const hallPos = i => [hellMidX(hallY(i)) + (HALL_DUO[i] ? 170 : 0), hallY(i) - 90], guardPos = i => [hellMidX(hallY(i)) - 200, hallY(i) - 40], aviPos = () => [hellMidX(aviciY()), aviciY() - 90], altarPos = () => [hellMidX(hallY(0)) + 330, hallY(0) + 140], wheelPos = () => [hellMidX(hallY(0)) - 330, hallY(0) + 140], bossKey = (i, gd) => i === 'av' ? 'av' : 'h' + i + (gd ? 'g' : 'k'), isDead = k => !!((S.hell || {}).dead || {})[k],
    aliveConquered = () => { const H = S.hell || {}; let n = 0; for (let i = 0; i < Math.min(H.cl || 0, HELL.halls); i++) { if (!isDead(bossKey(i))) n++; if (HALL_DUO[i] && !isDead(bossKey(i, 1))) n++; } if (H.avici && !isDead('av')) n++; return n; }, sealPos = i => [hellMidX(hallY(i) + HELL.plaza), hallY(i) + HELL.plaza - 30];
  const inPlaza = (x, y) => { for (let i = 0; i < HELL.halls; i++) if (Math.hypot(x - hellMidX(hallY(i)), (y - hallY(i))*1.3) < HELL.plaza + 40) return true; return y < HELL.y0 + 420; }; // safe zones: halls + Nại Hà bridge
  const petPos = { x: 0, y: 0 }, petSt = { v: 0, face: 1, ph: 0 }, PET_FLY = new Set(['p_phoenix', 'p_thawk', 'p_eagle', 'p_bat', 'p_koi']);
  let ghostT = 0, ghostGone = null; // v2.10.10 easter egg
  function ghostTick(dt){ const g = ghostSpot(S, Net.now()); if (!g || S.ghostW === g.w) { ghostT = 0; return; }
    if (Math.hypot(me.x - g.x, me.y - g.y) > GHOST.near) { ghostT = Math.max(0, ghostT - dt); return; }
    ghostT += dt; if (ghostT < GHOST.talk) return;
    ghostT = 0; S.ghostW = g.w; ghostGone = { x: g.x, y: g.y, t: performance.now() }; const first = !S.ghostN; S.ghostN = (S.ghostN || 0) + 1; save();
    if (first) { flash('#9fe8ff', 0.5); bigBanner('👻', T('ghostMet'), '#9fe8ff'); } else toast('👻 ' + T('ghostBye'), 3500); }
  function hellTick(dt){
    const el = $('hEnc'), on = scene === 'world' && onHell(); if (el.style.display !== (on ? 'block' : 'none')) el.style.display = on ? 'block' : 'none';
    if (!on) return; ghostTick(dt); const H = hellS(), safe = inPlaza(me.x, me.y);
    const ev = hellEventAt(Net.now()), em = ev.active ? HELL_EV.mult : 1; // v2.10.4 Huyết Nguyệt: ×5 encounter speed
    if (!safe) H.enc = Math.min(100, H.enc + (me.moving ? ENC.move : ENC.idle)*em*dt);
    if (!safe && encHit(H.enc, dt)) { H.enc = 0; startHellMob(); }
    const w = Math.round(H.enc), html = `⚠ ${T('enc')} <span class="encBar"><i style="width:${w}%"></i></span> ${w}% · ✨ ${fmt(H.dust)}` + (ev.active ? ` · <b style="color:#ff6050">🌕 ${T('hellEv')} ×${HELL_EV.mult} ${mmss(ev.endsAt - Net.now())}</b>` : ` · <small>🌕 ${T('hellEv')} ${mmss(ev.nextAt - Net.now())}</small>`); if (el._h !== html) { el._h = html; el.innerHTML = html; } }
  function hellEnter(){ const H0 = hellS(); if ((H0.cl || 0) > 0 && !hellEnter._pick) { // v2.10.4 waypoints: start at the bridge or any conquered Hall
      let b = `<button class="btn" data-wp="-1">🌉 ${T('wpBridge')}</button>`; for (let i = 0; i < Math.min(H0.cl, HELL.open); i++) b += `<button class="btn" data-wp="${i}">🔥 ${HALLS[i][S.lang]}</button>`;
      modal(`<h2>🔥 ${T('hellName')}</h2><p>${T('wpPick')}</p><div class="row" style="flex-wrap:wrap;gap:6px">${b}</div><div class="row"><button class="btn" data-close>${T('close')}</button></div>`);
      document.querySelectorAll('[data-wp]').forEach(x => x.onclick = () => { closeModal(); hellEnter._pick = 1; hellEnter(); hellEnter._pick = 0; const i = +x.dataset.wp; if (i >= 0) { me.x = HELL.x; me.y = hallY(i) + 200; Net.sendMe(meNet(), true); } }); return; }
    me.x = hellMidX(HELL.y0 + 160); me.y = HELL.y0 + 160; hellS(); sfx.transform(); flash('#ff3010', 0.9); bigBanner('🔥 ' + T('hellName'), T('hellIntro'), '#ff6040'); Net.sendMe(meNet(), true); }
  function hellLeave(){ me.x = HELL_GATE.x; me.y = HELL_GATE.y + 260; sfx.transform(); flash('#ff3010', 0.5); Net.sendMe(meNet(), true); }
  function hellZone(){ let z = 0; for (let i = 0; i < HELL.open; i++) if (me.y > hallY(i) - HELL.gap*0.6) z = i; return z; }
  function petFight2(){ const H = hellS(), id = H.pet2, P = id && PETS[id]; if (!H.avici || !P || id === H.pet) return null; const o = H.pets[id] || { lv: 1, dup: 0 }; return { id, el: P.el, pas: null, lv: o.lv, dup: o.dup, sub: 1 }; } // v2.10.16
  function petFight(){ const H = hellS(), id = H.pet, P = id && PETS[id]; if (!P) return null; const o = H.pets[id] || { lv: 1, dup: 0 }; return { id, el: P.el, pas: P.pas, lv: o.lv, dup: o.dup }; }
  function startHellMob(){ const hall = HALLS[hellZone()],  ids = hall.mobs, M = HELL_MOBS[ids[Math.floor(Math.random()*ids.length)]];
    const st = Object.assign({}, F.boss(HELL_G)); const zi = hellZone(), cy = 1 + HELL_REB.stat*hellCyc(S); for (const k of ['hp', 'atk', 'def']) st[k] *= TOWER_HELL_M*M.k*HALL_MOB_MULT[zi]*HALL_ESS_K[zi]*cy;
    const B = { id: M.id, en: M.en, vi: M.vi, hue: M.hue, intro: { en: [T('encHit')], vi: [T('encHit')] } };
    beginBossFight({ kind: 'hmob', g: S.t, B, st, form: 6, jump: 0, el: M.el || (ELEMENTS.includes(hall.el) ? hall.el : null), mob: M.id }); fight.zone = zi; fight.transformed = true; fight.mech = null; fight.Rt.name = M[S.lang]; }
  function startHall(i, gd){ const hall = HALLS[i], duo = HALL_DUO[i], B = gd ? Object.assign({ hell: 1, hue: 0, intro: { en: [T('hallGuard')], vi: [T('hallGuard')] } }, duo.guard) : HELL_KINGS[hall.king], st = Object.assign({}, F.boss(HELL_G));
    const m = HALL_MULT[i]*HALL_ESS_K[i]*(gd ? GUARD_MULT[i] : 1)*(1 + HELL_REB.stat*hellCyc(S)); for (const k of ['hp', 'atk', 'def']) st[k] *= TOWER_HELL_M*m; const el = gd ? duo.guard.el : hall.el;
    beginBossFight({ kind: 'hall', i, g: S.t, B, st, form: FORM_HELL[i < 5 ? 0 : 1], jump: 1, el: el === 'rot' ? EL_ROT[0] : el, bp: { pas: B.pas.slice(), prank: Object.fromEntries(B.pas.map(k => [k, PASSIVE_RANK_MAX])) } }); fight.gd = !!gd; if (el === 'rot') fight.rot = 1;
    fight.Rt.name = B[S.lang] + (hellCyc(S) ? ' · ' + T('hellCyc').replace('{n}', hellCyc(S)) : ''); fight.intro = [`🔥 ${hall[S.lang]}`].concat(fight.intro); }
  function openAltar(){ const H = hellS(), els = Object.keys(SOUL_POOL).filter(e => (H.souls[e] || 0) > 0 || SOUL_POOL[e].some(id => H.pets[id]));
    const block = e => `<div class="petRow" style="border-color:${EL_COL[e]}"><div style="flex:1;text-align:left"><b style="color:${EL_COL[e]}">${EL_ICO[e]} ${T('soul')}: ${H.souls[e] || 0}</b><br>${SOUL_POOL[e].map(id => `<span class="chip" style="border-color:${EL_COL[e]}">${PETS[id][S.lang]}${H.pets[id] ? ' ✓ +' + (H.pets[id].dup || 0) + '%' : ''}</span>`).join(' · ')}</div>
      ${(H.souls[e] || 0) > 0 ? `<button class="btn gold" data-sum="${e}">${T('summon')} ×1</button>` : ''}</div>`;
    modal(`<h2>🕯 ${T('altar')}</h2>${els.length ? els.map(block).join('') : `<p class="muted">${T('summonNo')}</p>`}<div class="row"><button class="btn" data-close>${T('close')}</button></div>`);
    document.querySelectorAll('[data-sum]').forEach(b => b.onclick = () => { const e = b.dataset.sum; H.souls[e]--; const pool = SOUL_POOL[e], id = pool[Math.floor(Math.random()*pool.length)], P = PETS[id], had = H.pets[id];
      if (had) { const d0 = had.dup || 0; if (d0 >= PET_DUP_MAX) { H.dust += DUP_OVER_DUST; toast('🐾 ' + T('dupMaxed').replace('{n}', P[S.lang]).replace('{d}', fmt(DUP_OVER_DUST)), 5000); } else { const st = dupStep(d0); had.dup = Math.min(PET_DUP_MAX, d0 + st); toast('🐾 ' + T('dupPet').replace('{n}', P[S.lang]).replace('{s}', st).replace('{p}', had.dup), 5000); } }
      else { H.pets[id] = { lv: 1, dup: 0 }; if (!H.pet) H.pet = id; flash('#ffb060', 0.9); sfx.title(); bigBanner('🐾 ' + T('newPet'), `${EL_ICO[P.el]} ${P[S.lang]}`, EL_COL[P.el]); }
      save(); Net.sendMe(meNet(), true); openAltar(); }); }
  function startAvici(){ const st = Object.assign({}, F.boss(HELL_G)); for (const k of ['hp', 'atk', 'def']) st[k] *= TOWER_HELL_M*AVICI.mult*AVICI_ESS_K*(1 + HELL_REB.stat*hellCyc(S))*(k === 'atk' ? AVICI.atkK : k === 'hp' ? AVICI.hpK : 1);
    beginBossFight({ kind: 'avici', g: S.t, B: AVICI, st, form: FORM_HELL[2], jump: 2, el: AVICI.phases[0], bp: { pas: AVICI.pas.slice(), prank: Object.fromEntries(AVICI.pas.map(k => [k, PASSIVE_RANK_MAX])) } });
    const arm = st.hp*AVICI.armor*(avSolved() ? 1 : AV_UNSOLVED_ARMOR); fight.av = { ph: 0, rev: false, armor: arm, armorMax: arm }; fight.Rt.name = AVICI[S.lang]; fight.intro = [`🕳 ${T('avName')}`].concat(fight.intro); }
  const avSolved = () => { const f = (hellS().avFire || []); return f.length === AVICI.phases.length && f.every((e, k) => e === AVICI.phases[k]); };
  function lightBrazier(i){ const H = hellS(), b = AV_BRAZIERS[i]; H.avFire = H.avFire || []; if (H.avFire.includes(b.el)) return;
    if (b.el !== AVICI.phases[H.avFire.length]) { H.avFire = []; flash('#000', 0.8); sfx.lose(); save(); return; } // wrong → every flame dies
    H.avFire.push(b.el); flash(EL_COL[b.el] || '#ff6040', 0.35); sfx.transform(); if (avSolved()) setTimeout(() => { flash('#ff2010', 1); sfx.title(); }, 400); save(); }
  function checkTop(){ // v2.45 the pillar of light: told once in a lifetime, never to someone who already has wings
    if (S.topSeen || S.wing || S.best < HVN.need) return; S.topSeen = GAME_VERSION; save();
    setTimeout(() => { flash('#ffe8a0', 1.2); sfx.title(); modal(`<h2 style="color:#ffe8a0">🏔 ${T('topT')}</h2><p>${esc(T('topD'))}</p><div class="row"><button class="btn gold" data-close>OK</button></div>`); }, 2500); }
  function openWheel(){ const H = hellS(), left = aliveConquered(), n = (H.cyc || 0) + 1, ok = H.cl >= HELL_REB.needCl && left === 0; // v2.10.5: revive defeated bosses only
    modal(`<h2>☸ ${T('hellReb')}</h2><p>${esc(T('rebDesc'))}</p>${H.cyc ? `<p class="muted">${T('hellCyc').replace('{n}', H.cyc)}</p>` : ''}
      <p class="muted small">${H.cl < HELL_REB.needCl ? T('rebNone') : left ? T('rebLeft').replace('{n}', left) : ''}</p><div class="row">${ok ? `<button class="btn red" id="doReb">${T('rebGo').replace('{n}', n)}</button>` : ''}<button class="btn" data-close>${T('close')}</button></div>`);
    if (ok) $('doReb').onclick = () => { H.cyc = n; H.dead = {}; save(); closeModal(); flash('#ff2010', 1); sfx.transform(); bigBanner('☸ ' + T('hellReb'), T('hellCyc').replace('{n}', n), '#ff6040'); Net.sendMe(meNet(), true); }; }
  function openPets(){ const H = hellS(), cap = petCap(S), ids = Object.keys(H.pets);
    const row = id => { const P = PETS[id], o = H.pets[id], need = PET_NEED(o.lv), ttl = petTitle(o.lv)[S.lang];
      return `<div class="petRow" style="border-color:${EL_COL[P.el]}"><canvas class="petCv" data-id="${id}" width="96" height="80"></canvas><div style="flex:1;text-align:left">
        <b style="color:${EL_COL[P.el]}">${EL_ICO[P.el]} ${P[S.lang]}</b> <small class="muted">· ${ttl}</small><br><small>Lv ${o.lv} / ${cap} · ${T('petDup')} +${o.dup || 0}% · ${T('elStrike')} ×${(elRatio(o.lv)*(1 + (o.dup || 0)/100)).toFixed(2)}</small><br>
        <small class="muted">${T('petPas')}: ${esc(P.pd[S.lang])}</small><br>
        <button class="btn" data-use="${id}" ${H.pet === id ? 'disabled' : ''}>${H.pet === id ? T('petUsing') : T('petUse')}</button>${H.avici ? ` <button class="btn" data-sub="${id}" ${H.pet === id ? 'disabled' : ''}>${H.pet2 === id && H.pet !== id ? T('petSubOn') : T('petSubUse')}</button>` : ''}
        <button class="btn gold" data-up="${id}" data-n="1" ${o.lv >= cap || H.dust < need ? 'disabled' : ''}>${T('petUp')} (${fmt(need)} ✨)</button>
        <button class="btn" data-up="${id}" data-n="999" ${o.lv >= cap || H.dust < need ? 'disabled' : ''}>${T('petMax')}</button>${o.lv >= cap ? ` <small class="muted">${T('petCapHit')}</small>` : ''}</div></div>`; };
    const forge = H.avici ? `<p>🔥 ${T('forge')} · ${DUST_ESS} ✨ → 1 💠 <button class="btn" data-forge="${DUST_ESS*10000}" ${H.dust < DUST_ESS*10000 ? 'disabled' : ''}>${T('forgeDo').replace('{n}', fmt(DUST_ESS*10000) + ' ✨')}</button> <button class="btn" data-forge="all" ${H.dust < DUST_ESS ? 'disabled' : ''}>${T('forgeAll')}</button></p>` : '';
    modal(`<h2>🐾 ${T('pets')}</h2>${forge}<p>✨ ${T('dust')}: <b>${fmt(H.dust)}</b> · ${T('soul')}: ${ELEMENTS.filter(e => H.souls[e]).map(e => EL_ICO[e] + ' ' + H.souls[e]).join(' · ') || 0}</p>${ids.length ? ids.map(row).join('') : `<p class="muted">${T('petNone')}</p>`}<div class="row"><button class="btn" data-close>${T('close')}</button></div>`);
    document.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { H.pet = b.dataset.use; if (H.pet2 === H.pet) H.pet2 = null; save(); Net.sendMe(meNet(), true); openPets(); });
    document.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { H.pet2 = H.pet2 === b.dataset.sub ? null : b.dataset.sub; save(); openPets(); });
    document.querySelectorAll('[data-forge]').forEach(b => b.onclick = () => { const n = b.dataset.forge === 'all' ? Math.floor(H.dust/DUST_ESS)*DUST_ESS : +b.dataset.forge; if (n < DUST_ESS || H.dust < n) return;
      H.dust -= n; S.E += n/DUST_ESS; sfx.lvl(); flash('#ff9040', 0.3); save(); pushLB(); openPets(); }); // v2.10.16 Lò Luyện Hồn
    document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const o = H.pets[b.dataset.up]; let n = +b.dataset.n; while (n-- > 0 && o.lv < cap && H.dust >= PET_NEED(o.lv)) { H.dust -= PET_NEED(o.lv); o.lv++; } sfx.lvl(); save(); Net.sendMe(meNet(), true); openPets(); });
    const t0 = performance.now(); const anim = () => { const cvs = document.querySelectorAll('.petCv'); if (!cvs.length) return; cvs.forEach(c => { const x = c.getContext('2d'), o = H.pets[c.dataset.id]; x.clearRect(0, 0, 96, 80); const tt = (performance.now() - t0)/1000; R.petDup(x, c.dataset.id, 48, 74, 50, tt, o.dup, s_ => R.pet(x, c.dataset.id, 48, 72, s_, tt, o.lv)); }); requestAnimationFrame(anim); }; anim(); }
  function xenoTargetIdx(where){ const xs = S.xs || 0; if (where === 'gate') return xs === 0 ? 0 : -1; if (where === 'spire') return xs >= 5 ? 5 : -2; return Math.max(1, Math.min(xs, 4)); }
  const xenoReady = i => Net.now() >= ((S.xcd || {})[i] || 0);
  function xenoRewardText(r){ if (r === 'open') return T('xenoOpen'); if (r === 'slot') return '✦ ' + T('xenoSlot'); if (r === 'aura') return '🎭 ' + byId(AURA_SKINS, 'xenoaura')[S.lang] + ' · ' + byId(NICKS, 'visitor')[S.lang];
    const P = PASSIVES[r]; return P ? T('nmUnlockPas').replace('{n}', P.ico + ' ' + P[S.lang]) : ''; }
  function startHG(i){ // v2.5 Ghost Gate guardian — as hard as the Empress, scaled to the player's floor
    const q = HELL_GATE.guards[i], B = q.B(), g = Math.max(S.t, MAX_TITLE - 1 + QUEEN_FLOOR), m = q.mult*TOWER_HELL_M*(hellPast(g) ? QUEEN_CFG.multPast/QUEEN_CFG.mult : 1);
    const st = Object.assign({}, F.boss(g)); st.hp *= m; st.atk *= m; st.def *= m;
    beginBossFight({ kind: 'hg', i, g: S.t, B, st, form: FORM_HELL[0], jump: 1, bp: { pas: B.pas.slice(), prank: Object.fromEntries(B.pas.map(k => [k, PASSIVE_RANK_MAX])) } });
    fight.Rt.name = `${T('hgGuard')} · ${B[S.lang]}`; fight.intro = [`☠ ${T('hgName')}`].concat(fight.intro); }
  function startXeno(i){ const B = XENO_BOSSES[i], st = F.boss(B.ref);
    beginBossFight({ kind: 'xeno', i, g: S.t, mechG: B.ref, B, st, form: 11, jump: 1 }); }
  function canStand(x, y, free){
    if (S.wing && hvnOn(x, y, S)) return free || !hvnBlocked(x, y); // v2.13 Heaven · v2.22.1 walls and blocks are solid (free: you are already inside one, so walk out)
    if (S.hgOpen && hellOn(x, y, S)) return true; // v2.7 Map 3
    if (Math.abs(x) <= R.WORLD && Math.abs(y) <= R.WORLD) return true;
    if (S.xenoOpen) { if (Math.abs(x - XENO.x) <= XENO.road && y <= -R.WORLD + 200 && y >= XENO.y + 1600) return true; if (xenoOn(x, y)) return true; } // v2.1 bridge + Xeno Isle
    if (!S.sanctOpen) return false;
    if (x >= R.WORLD - 200 && x <= SANCTUM.x && Math.abs(y - SANCTUM.y) <= SANCTUM.road) return true;
    return Math.hypot(x - SANCTUM.x, y - SANCTUM.y) <= SANCTUM.radius;
  }
  let barSaid = 0, reveal = null; /* v2.20 reveal: the first look at Heaven after flying up */
  function updateWorld(dt){
    if ((dailyT_ += dt) > 60) { dailyT_ = 0; dailyCheck(); } /* new day while playing */
    if (!S.topSeen && !S.wing && S.best >= HVN.need && (topT_ += dt) > 8) { topT_ = 0; if (!fight && !fly && $('modal').style.display !== 'flex') checkTop(); } /* v2.13 */
    if (repPend) { if (fight) repPend = false; else if ($('modal').style.display !== 'flex' && $('ending').style.display === 'none' && scene === 'world' && performance.now() > whisperEnd) { if ((repWait += dt) > 0.6) { repPend = false; repWait = 0; showRep(); } } else repWait = 0; } /* v2.12.8 report after the fight, waits for other popups */
    flyTick(dt);
    echoTick(); if (echo) { echo.ph += dt; echo.x = echo.x0 + Math.sin(echo.ph*0.4)*60; echo.y = echo.y0 + Math.cos(echo.ph*0.3)*30; } /* v2.12 */
    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup']) dy -= 1; if (keys['s'] || keys['arrowdown']) dy += 1;
    if (keys['a'] || keys['arrowleft']) dx -= 1; if (keys['d'] || keys['arrowright']) dx += 1;
    if (joy.on && Math.hypot(joy.dx, joy.dy) > 8) { dx = joy.dx/60; dy = joy.dy/60; }
    if (fly || rtr || strike || downfall || olyGo || woodTurn || skyTurn) { dx = 0; dy = 0; }
    me.vy = dy; me.want = 0;
    const m = Math.hypot(dx, dy); me.moving = m > 0.1; const prevX = me.x, prevY = me.y;
    const inM = inMaze(), tk = TESTER && onHvn() ? (keys['shift'] ? Math.max(3, tSpd) : tSpd) : 1;
    const free = !inM && onHvn() && hvnBlocked(prevX, prevY), stand = inM ? (x, y) => HVL.walk(maze, x, y) : (x, y) => canStand(x, y, free);
    if (me.moving) { const stride = !inM && !room && onHvn() ? (olyWalk(me.x, me.y) || ((woodNear(me.x, me.y) || skyNear(me.x, me.y)) && hvnWhere(me.x, me.y, S) === 2) ? (woodHome(me.x, me.y, S) ? 2 : OLY_STRIDE) : Math.min(1.6, hvnWhere(me.x, me.y, S).pace || 1)) : 1;   /* v2.39 the long bridges carry you a little faster */
      const sp = F.speed(S.t)*tk*stride, vx = dx/Math.max(1, m)*sp*dt, vy = dy/Math.max(1, m)*sp*dt; me.want = Math.hypot(vx, vy)/tk; const n = Math.max(1, Math.ceil(Math.hypot(vx, vy)/30));   /* small steps: no slipping through a wall when fast */
      for (let i = 0; i < n; i++) { const px = me.x, py = me.y; me.x += vx/n; me.y += vy/n; if (!stand(me.x, me.y)) { if (stand(me.x, py)) me.y = py; else if (stand(px, me.y)) me.x = px; else { me.x = px; me.y = py; }
          if (me.x === px && me.y === py && !inM && onHvn()) { const sx_ = vx/n, sy_ = vy/n; for (const q of [0.5, 1, 1.6]) { let ok = 0; for (const e of [1, -1]) { const nx = px + sx_*0.7 - sy_*q*e*0.7, ny = py + sy_*0.7 + sx_*q*e*0.7; if (stand(nx, ny)) { me.x = nx; me.y = ny; ok = 1; break; } } if (ok) break; } } } }   /* v2.43 along a slanted bridge you slide on its edge instead of stopping */
      S.stats.dist = (S.stats.dist || 0) + F.speed(S.t)*dt*Math.min(1, m); if (Math.abs(dx) > 0.1) me.face = dx > 0 ? 1 : -1; me.phase += dt*11; }
    else if (inM) HVL.settle(maze, me);
    if (!inM && !canStand(me.x, me.y, free)) { me.x = Math.max(-R.WORLD, Math.min(R.WORLD, me.x)); me.y = Math.max(-R.WORLD, Math.min(R.WORLD, me.y)); }
    const barred = onHvn() && hvnBarred(S, prevX, prevY, me.x, me.y); if (barred) { me.x = prevX; me.y = prevY; if (performance.now() > barSaid) { barSaid = performance.now() + 2500; toast('✦ ' + T(barred.msg || 'hvGuard'), 2000); if (barred.key) sfx.chains(); } } /* v2.20 */
    xenoTick(dt); hellTick(dt);
    if (onHvn()) { const w = hvnWhere(me.x, me.y, S), zid = typeof w === 'number' ? w : 0; if (zid && zid !== hvnZ && zid !== 8) { hvnZ = zid; const oL = zid === 4 && olyLayerAt(me.x, me.y); if (oL && oL.i) zoneTitle(oL[S.lang], T('hz4')); else if (FALLEN.on) zoneTitle(T('fz' + zid), ''); else zoneTitle(T(zid === 5 && inYard() ? 'hvnRm_yard' : 'hz' + zid), zid === 7 ? T('hz7s') : ''); } } else hvnZ = 0; /* v2.13.1 zone title */
    roomTick(dt); if (maze && !room) maze = null; mazeTick(dt); olyTick(dt); woodTick(dt); hvTick(dt); hvStrikeTick(dt); fallTick(dt); /* v2.13.5 doors and rooms · v2.14.0 Heaven runs */
    if (onHvn() && !FALLEN.on) HVN.feathers.forEach(([zf, fx, fy], i) => { S.hvnF = S.hvnF || []; const [px, py] = hvnPt(hvnZone(zf), fx, fy); if (!S.hvnF.includes(i) && Math.hypot(me.x - px, me.y - py) < 70) { S.hvnF.push(i); save(); sfx.find(); toast(T('featherGot').replace('{n}', S.hvnF.length).replace('{m}', HVN.feathers.length)); } });
    { const t = $('hvnTest'), on = TESTER && onHvn() && (!room || inMaze()) && !fight; t.style.display = on ? '' : 'none'; if (on && t.textContent !== 'TEST') t.textContent = 'TEST'; }
    { const b = $('hvnBtn'), hv = onHvn(), show = !!S.wing && !fly && !fight && !room && (hv || (Math.abs(me.x) <= R.WORLD && Math.abs(me.y) <= R.WORLD)), l = hv ? T('flyDown') : T('flyUp');
      if (b.style.display !== (show ? 'block' : 'none')) b.style.display = show ? 'block' : 'none'; if (show && b.textContent !== l) { b.textContent = l; b.dataset.d = hv ? 'down' : 'up'; } }
    gainXP(dt);
    // discoveries
    WELLS.forEach(([x, y], i) => { if (!S.wells.includes(i) && Math.hypot(me.x - x, me.y - y) < 80) { S.wells.push(i); save(); sfx.find(); toast('💧 ' + T('wellFound')); } });
    STELAE.forEach(([x, y], i) => { if (!S.stelae.includes(i) && Math.hypot(me.x - x, me.y - y) < 60) { S.stelae.push(i); save(); sfx.find(); toast(`🗿 ${T('stoneFound')}<br><i>${esc(STELAE_LORE[i][S.lang])}</i>`, 7000); } });
    // v1.1 event gate + rift discovery
    const ev = eventAt(Net.now());
    if (ev.active && S.buffEv !== ev.idx && !onHvn()) {
      if (announcedEv !== ev.idx) { announcedEv = ev.idx; sfx.find(); toast('✨ ' + esc(T('eventSpawn').replace('{n}', ev.type[S.lang])), 6000); }
      if (Math.hypot(me.x - ev.x, me.y - ev.y) < 95) { S.buffEv = ev.idx; S.stats.events = (S.stats.events || 0) + 1; S.buffUntil = Net.now() + ev.type.min*60000; if (ev.type.resetRifts) { S.riftCD = {}; setTimeout(()=>toast('🩸 ' + T('riftsReset')), 1500); }
        save(); sfx.event(); flash(`hsl(${ev.type.h},100%,70%)`, 0.9); bigBanner(ev.type[S.lang], '×5', `hsl(${ev.type.h},100%,70%)`, '', T('eventGot').replace('{m}', ev.type.min)); }
    }
    if (!S.sanctSeen && Math.hypot(me.x - SANCTUM.gate[0], me.y - SANCTUM.gate[1]) < 700) { S.sanctSeen = 1; save(); }
    if (!S.sanctOpen && S.best >= SANCTUM.unlockTitle && Math.hypot(me.x - SANCTUM.gate[0], me.y - SANCTUM.gate[1]) < 110) { S.sanctOpen = 1; save(); sfx.title(); flash('#ffe9a0', 0.8); bigBanner('⛩ ' + T('sanctum'), T('sanctRoad'), '#ffd98a'); }
    { const near = sanctCursedOpen(S) && Math.hypot(me.x - SANCTUM.x, me.y - SANCTUM.y) < 800, el = $('sanctBtn'); if (el.style.display !== (near ? 'block' : 'none')) el.style.display = near ? 'block' : 'none';
      if (near) { if (S.sanctMode === 'nightmare' && !nmOpen(S)) S.sanctMode = 'cursed'; const lbl = S.sanctMode === 'nightmare' ? '👁 ' + T('sanctNM') : '⛩ ' + (S.sanctMode === 'cursed' ? T('sanctCursedOn') : T('sanctNormal')); if (el.textContent !== lbl) el.textContent = lbl; el.classList.toggle('red', S.sanctMode !== 'normal'); } }
    { const on = onXeno(), xl = (S.xeno || {}).lv || 0, el = $('hXeno'), show = S.xenoOpen && (on || xl > 0); if (el.style.display !== (show ? 'block' : 'none')) el.style.display = show ? 'block' : 'none';
      if (show) { const tx = '🛸 ' + (xl >= XENO_LV_MAX ? T('xenoAtMax') : T('xenoLv').replace('{n}', xl)); if ($('hXenoLv').textContent !== tx) $('hXenoLv').textContent = tx;
        const info = on && xl < XENO_LV_MAX ? [xenoInCrater(me.x, me.y) ? T('xenoCrater') : '', xenoRes > 1 ? T('xenoRes').replace('{n}', xenoRes.toFixed(2)) : ''].filter(Boolean).join(' · ') : ''; // v2.10.13: crater/resonance only boost Xeno points → hidden at the cap if ($('hXenoInfo').textContent !== info) $('hXenoInfo').textContent = info;
        $('xenoFill').style.width = Math.min(100, ((S.xeno || {}).xp || 0)/XENO_NEED(xl)*100) + '%'; }
      const offMap = Math.abs(me.x) > R.WORLD || Math.abs(me.y) > R.WORLD, nearGate = S.xenoOpen && Math.hypot(me.x - XENO.gate[0], me.y - XENO.gate[1]) < 260;
      const mode = S.xenoOpen && me.y < -R.WORLD && offMap && !onHvn() && !fly ? 'back' : nearGate ? 'go' : '', b = $('xenoBtn');
      if (b.style.display !== (mode ? 'block' : 'none')) b.style.display = mode ? 'block' : 'none'; if (mode) { const l = mode === 'back' ? T('xenoBack') : T('xenoGo'); if (b.textContent !== l) b.textContent = l; b.dataset.m = mode; } }
    { const b = $('hellBtn'), on = onHell(), cm = $('capMsg'); if (cm.style.visibility !== (on ? 'hidden' : '')) cm.style.visibility = on ? 'hidden' : ''; if (b.style.display !== (on ? 'block' : 'none')) { b.style.display = on ? 'block' : 'none'; b.textContent = '🔥 ' + T('hellBack'); } } // v2.7
    RIFTS.forEach(([x, y], i) => { S.riftSeen = S.riftSeen || []; if (!S.riftSeen.includes(i) && Math.hypot(me.x - x, me.y - y) < 700) { S.riftSeen.push(i); save(); } });
    // others
    for (const id in others) { const o = others[id]; const ox = o.x, oy = o.y; o.x += (o.tx - o.x)*Math.min(1, dt*10); o.y += (o.ty - o.y)*Math.min(1, dt*10);
      o.moving = !!o.mv; o.face = o.f; if (o.moving) o.phase = (o.phase||0) + dt*11; }
    Net.sendMe(meNet());
    if (S.trans && transEff(S) > 0 && !onHvn()) { S.Ef = (S.Ef || 0) + transEff(S)*(buffOn() ? EVENT_ESS : 1)/3600*dt*(me.moving ? 1 : TRANS.stand); /* v2.10.19: ×3 during the Map-1 ×5 aura buff */ if (S.Ef >= 1) { const k = Math.floor(S.Ef); S.E += k; S.Ef -= k; } } // v2.2 Essence flows with aura
    { const k = me.moving ? 1 : TRANS.stand, ev = onXeno() && xenoInCrater(me.x, me.y) && xenoEventAt(Net.now()).active && xenoEvState(S) === 'ok' ? Math.max(transEff(S), XENO_EV.base)*(S.trans ? XENO_EV.mult - 1 : XENO_EV.mult) : 0; // v2.10.13: show the boosted flow during Mưa Sao Hư Tinh
      const rate = (S.trans ? transEff(S)*(buffOn() ? EVENT_ESS : 1) : 0) + ev, el = $('hTrans'), txt = S.trans || ev ? T('transHud').replace('{x}', fmt(rate*k)) + (ev ? ' ✦' : '') + ` · 💠 ${fmt(S.E)}` : ''; if (el.textContent !== txt) { el.textContent = txt; el.style.display = txt ? 'block' : 'none'; } }
    { const [ax, ay] = xenoAbs(XENO_SPOTS.core), show = !S.trans && onXeno() && Math.hypot(me.x - ax, me.y - ay) < 420, b = $('transBtn'); if (b.style.display !== (show ? 'block' : 'none')) { b.style.display = show ? 'block' : 'none'; b.textContent = T('transDo'); } }
    S.playSec += dt; saveT += dt; lbT += dt;
    if (saveT > 5) { saveT = 0; save(); } if (lbT > 20) { lbT = 0; pushLB(); }
  }

  /* v2.30 near a colossus the camera draws back and looks up, so you can take it in (in and out at different distances, so it never flickers) */
  let giant = null, giantSpots = null, panK = 0, panX = 0, peek = null, inG = null; const peekAt = {};
  /* v2.33 a colossus is shown once, from far away, when you first come near; then the view comes back to you */
  function giantPeek(dt){ const g = nearGiant(); if (g !== inG) { if (inG) peekAt[inG.id] = time; if (g && !(time - peekAt[g.id] < 60)) peek = { g, t: 0 }; inG = g; }
    if (peek && ((peek.t += dt) > 2.8 || (room && !inMaze()) || fight || peek.g !== inG)) peek = null; return peek && peek.g; }
  const giantMap = id => R.bossFrame && R.bossFrame[id] && R.bossFrame[id].map, giantReach = id => (giantMap(id) || {}).reach || (id === HVN.top.boss ? 300 : 280);
  function giants(){ if (giantSpots) return giantSpots; giantSpots = []; const add = (id, x, y) => { const m = giantMap(id); if (m) giantSpots.push({ id, x, y, ...m }); };
    for (const z of HVN.zones) for (const [id, dx, dy] of z.boss) add(id, ...hvnPt(z, dx, dy)); add(HVN.top.boss, HVN.x + HVN.top.dx, HVN.y + HVN.top.dy - 300); return giantSpots; }
  /* v2.44.1 a felled keeper fades away and stays gone until the run ends (bye: when it fell, for the fading) */
  const bye = {}, BYE = 2.4, byeK = id => !hvS().kills[id] ? 1 : bye[id] === undefined ? 0 : Math.max(0, 1 - (time - bye[id])/BYE), gone = id => !!FALLEN.on || byeK(id) <= 0;
  function nearGiant(){ if (!onHvn()) return (giant = null);
    if (inMaze()) { const K = hvS().kills;
      for (const [id, rx, ry] of HVN.rooms.maze.boss) { const fr = R.bossFrame && R.bossFrame[id]; if (!fr || !fr.body || K[id]) continue; const x = HVN.rooms.maze.x + rx, y = HVN.rooms.maze.y + ry; if (Math.hypot(me.x - x, me.y - y) < (fr.map.near || 2300)) return (giant = giant && giant.id === id && giant.x === x ? giant : { id, x, y, ...fr.map }); }
      return (giant = null); }
    if (room) return (giant = null); if (giant && !gone(giant.id) && hvBossShown(giant.id, S) && Math.hypot(me.x - giant.x, me.y - giant.y) < giant.near + 350) return giant;
    return (giant = giants().find(g => Math.hypot(me.x - g.x, me.y - g.y) < g.near && !gone(g.id) && hvBossShown(g.id, S)) || null); }

  /* v2.40 Mount Olympus: stairs between the layers. The way up opens once the layer's keeper has fallen in this run */
  let olyGo = null, olyOn = '', olySaid = 0; const OLY_CLIMB = 1.3;
  function olyTick(dt){
    if (!onHvn() || FALLEN.on) { olyGo = null; olyOn = ''; return; }
    if (olyGo) { const G = olyGo; G.t += dt; if (!G.moved && G.t >= OLY_CLIMB/2) { G.moved = 1; const L = OLY[G.to]; me.x = L.cx + G.at[0]; me.y = L.cy + G.at[1]; cam.x = me.x; cam.y = me.y; hvnZ = 4; giant = null; inG = null; peek = null; zoneTitle(L[S.lang], T('hz4')); } if (G.t >= OLY_CLIMB) olyGo = null; return; }
    const L = !room && !fight && !fly && olyLayerAt(me.x, me.y); if (!L) { olyOn = ''; return; }
    const H = hvS(), near = (p, r) => Math.hypot(me.x - L.cx - p[0], me.y - L.cy - p[1]) < r;
    if (L.seed && !(H.oSeed || {})[L.i] && near(L.seed, 150)) { (H.oSeed || (H.oSeed = {}))[L.i] = 1; sfx.find(); toast('✦ ' + T('olySeed'), 2200); save(); }   /* v2.41 */
    const spot = L.i === OLY_UNDER - 1 && olyDown(S, L.boss) && near(OLY_HOME, 150) ? 'home' : L.i < OLY_UNDER - 1 && near(OLY_UP, 200) ? 'up' : L.i > 0 && near(OLY_DOWN, 200) ? 'down' : L.i === 0 && near(OLY_STATUE, 250) ? 'bowl' : '';
    if (spot === olyOn) return; olyOn = spot; if (!spot) return;
    const go = (to, p, up) => { olyGo = { t: 0, to, at: p, up }; sfx.find(); };
    if (spot === 'up') { if (olyDown(S, L.boss)) go(L.i + 1, OLY_FROM_BELOW, true); else if (performance.now() > olySaid) { olySaid = performance.now() + 4000; sfx.chains(); toast('✦ ' + T('olySealed'), 2000); } }
    else if (spot === 'bowl') {   /* v2.41 she opens the way down only for a full bowl, once the summit has been taken */
      const n = Object.keys(H.oSeed || {}).length;
      if (H.oOpen || (n >= OLY_UNDER && olyDown(S, OLY[OLY_UNDER - 1].boss) && hvWoken(S, 'h_hades'))) { if (!H.oOpen) { H.oOpen = 1; save(); flash('#300010', 1); sfx.chains(); toast('✦ ' + T('olyBowl3'), 4000); } go(OLY_UNDER, OLY_FROM_BELOW, false); }
      else toast(T(n === 0 ? 'olyBowl0' : n < OLY_UNDER ? 'olyBowl1' : 'olyBowl2'), 2600); }
    else if (spot === 'home') go(0, OLY_HOME, false);   /* v2.42 the whole mountain in one step */
    else if (L.i === OLY_UNDER) go(0, [OLY_STATUE[0], OLY_STATUE[1] + 420], true);
    else go(L.i - 1, OLY_FROM_ABOVE, false);
  }

  /* v2.42 the Sun-Moon wheel: it turns where you can see it, then the sky goes over and the other ways stand */
  let landHere = "";   /* v2.47 the wing or the day you are on */
  let woodTurn = null, woodHere = -1; const woodT0 = () => woodTurn.slow ? 2.6 : 0.8, woodFlipAt = () => woodTurn.hold ? 0 : (woodTurn.t - woodT0())/2;
  /* how far round the wheel is, 0 day … 1 night. Once the tree has fallen it turns heavily, and a hand on it in the middle can stop it there */
  const woodAt = () => { if (!woodTurn) return null; const W_ = woodTurn, t = Math.min(1, W_.t/(W_.slow ? 2.6 : 1.2)), u = W_.hold ? W_.hold[1] + (0.5 - W_.hold[1])*Math.min(1, W_.t/0.5) : W_.from + (W_.to - W_.from)*(W_.slow ? t : t*t*(3 - 2*t)); return u; };
  function woodSpin(i){ if (woodTurn) { if (woodTurn.slow && !woodTurn.hold && !woodTurn.miss) { const u = woodAt(); if (Math.abs(u - 0.5) < 0.2) { woodTurn.hold = [1, u]; woodTurn.t = 0; synth('libSeal'); me.shake = Math.max(me.shake || 0, 6); } else { woodTurn.miss = 1; synth('lock'); } } return; }
    woodTurn = { t: 0, i, slow: skyCalls(S) ? 1 : 0, from: woodNight(S) ? 1 : 0, to: woodNight(S) ? 0 : 1, done: false }; synth(woodTurn.to ? 'woodNight' : 'woodDay'); me.shake = Math.max(me.shake || 0, 4); }
  function woodStill(i){ const H = hvS(); (H.still || (H.still = {}))[i] = 1; toast('◐ ' + T('skyHalf'), 3200); const n = skyStill(S); flash('#ffe0ff', 0.4 + n*0.12); if (n >= WOOD_WHEELS.length) { skyBegin(); synth('libBridge'); hvWhisperIn(1500, 'skyBow'); } else synth('libOpen'); save(); }
  const skyBegin = () => { const H = hvS(), s = 1 + Math.floor(Math.random()*999983); H.sky = { s, h: skyPuz(s).from, done: 0 }; };   /* a new riddle every run, and never the same as another player's */
  /* v2.44 the Broken Sky: a wheel turns the hour of its own shard and of the two beside it */
  let skyTurn = null, skyHere = -1; const SKY_TURN = 1.9;
  function skySpin(i){ if (skyTurn || !skyRun(S) || skyDone(S)) return; const h = skyRun(S).h; skyTurn = { t: 0, i, from: h, to: h ^ skyFlip(i), done: false }; synth(skyTurn.to >> i & 1 ? 'woodNight' : 'woodDay'); me.shake = Math.max(me.shake || 0, 3); }
  /* v2.48 the lantern in the start zone: reach it and it goes out, and another burns far away. After the last one, someone stands where you first woke */
  let pilGone = null, doorA = 1;
  function pilTick(dt){ if (pilGone && (pilGone.t += dt) > 2.4) pilGone = null; if (!onHvn() || room || fight || !hvWoken(S, 'h_pilgrim') || hvDown(S, 'h_pilgrim')) return; const H = hvS(); if (!H.pil) { H.pil = { s: 1 + Math.floor(Math.random()*99983), n: 0 }; save(); }
    const p = pilNow(S); if (!p || Math.hypot(me.x - p[0], me.y - p[1]) > 190) return; H.pil.n++; pilGone = { x: p[0], y: p[1], t: 0 }; save(); synth(H.pil.n < PIL_N ? 'woodNight' : 'libAppear'); flash('#ffe2a0', 0.35); if (H.pil.n < PIL_N) toast('✦ ' + T('pilOut'), 3200); else hvWhisperIn(900, 'pilLast', true); }
  function skyTick(dt){ if (skyTurn) { const R_ = skyRun(S), G_ = skyTurn; if (!R_) { skyTurn = null; return; } G_.t += dt; if (!G_.done && (G_.t > 0.6 || fight || !onHvn())) { G_.done = true; R_.h = G_.to; save(); }
        if (G_.t >= SKY_TURN) { skyTurn = null; if (!R_.done && R_.h === skyPuz(R_.s).want) { R_.done = 1; save(); flash('#fff0d0', 1); synth('libAppear'); me.shake = 14; hvWhisperIn(1600, 'skyMeet', true); } } }
    if (!onHvn() || room || !skyOnIsle(me.x, me.y)) { skyHere = -1; return; }
    const c = skyLandAt(...woodXY(me.x, me.y)); if (c && c.i !== skyHere && !fly && !skyTurn) { skyHere = c.i; zoneTitle(c[S.lang], T('skyName')); } }
  function woodTick(dt){ if (!FALLEN.on) { skyTick(dt); pilTick(dt); } if (woodTurn && woodTurn.hold) { woodTurn.t += dt; if (woodTurn.t > 1.1 || !onHvn() || fight) { const i = woodTurn.i; woodTurn = null; woodStill(i); } } else if (woodTurn) { if (!onHvn() || fight) { if (!woodTurn.done) { hvS().night = woodTurn.to; save(); } woodTurn = null; } else { woodTurn.t += dt; if (!woodTurn.done && woodFlipAt() >= 0.5) { woodTurn.done = true; hvS().night = woodTurn.to; save(); } if (woodTurn.t >= woodT0() + 2) woodTurn = null; } }
    if (onHvn() && !room && !fly) { const w = hvnWhere(me.x, me.y, S), a = w === 6 ? gateArea(me.x, me.y) : w === 7 ? dayAt(me.x, me.y) : null, k = a && a !== 'pier' ? a.k || a : ''; if (k && k !== landHere) { landHere = k; zoneTitle(k === 'court' ? T('gCourt') : a[S.lang], T((FALLEN.on ? 'fz' : 'hz') + w)); } else if (!w || (w !== 6 && w !== 7)) landHere = ''; }   /* v2.47 the wings and the days have names */
    if (!onHvn() || room || !woodNear(me.x, me.y)) { woodHere = -1; return; }
    const c = woodClearingAt(...woodXY(me.x, me.y)); if (c && c.i !== woodHere && !fly && !woodTurn) { woodHere = c.i; zoneTitle(c[S.lang], T(FALLEN.on ? 'fz2' : 'hz2')); } }

  // ---------------- Draw world ----------------
  const mazeHides = w => me.x > w.x0 - 70 && me.x < w.x1 + 70 && me.y < w.y0 + 20 && (w.y0 - me.y)*R.SQ < w.h + 70;
  function drawWorld(dt){ dtR = Math.min(0.1, dt || 0.016);
    if (reveal && ((reveal.t += dt) > 3.6 || (reveal.t > 0.4 && me.moving) || room || fight || !onHvn())) reveal = null; const rk = reveal ? Math.sin(Math.min(1, reveal.t/3.6)*Math.PI) : 0, rv = Math.min(1, rk*1.7); /* v2.20 pull back and look up at the Halo Gate */
    const G_ = giantPeek(dtR), RM = room && !inMaze() && HVN.rooms[room.kind], U = userZ(); const tz = (inMaze() ? (G_ ? G_.z*0.8 : 0.5*U) : RM ? U*Math.min(0.9, Math.max(0.5, 1250/RM.w), Math.max(0.62, H/((RM.h + 150)*R.SQ + (RM.back || 520)))) /* v2.18 small rooms: zoom out until floor and back wall both fit */ : onHvn() ? (G_ ? G_.z*0.8 : 0.42*U) - ((G_ ? G_.z*0.8 : 0.42*U) - 0.19)*rv : U*Math.max(0.62, 1 - tierOf(S.t)*0.035)) * (W < 700 ? 0.8 : 1); /* v2.13.2: Heaven is seen from far away — the world is vast, you are small */
    /* v2.37 before the Library the view steps back so the building fits, and keeps its door on screen */
    let LF = 0; const [lox, loy] = hvnPt(hvnZone(5), 0, 0); if (onHvn() && !room && !fight) LF = R.libScene.frame(me.x - lox, me.y - loy);
    let tz2 = tz; if (LF > 0) { const far = R.libScene.zoom(me.y - loy, H)*U*(W < 700 ? 0.8 : 1); tz2 = tz + (far - tz)*LF; }
    if (onHvn() && !room && inYard()) tz2 = 0.34*U*(W < 700 ? 0.8 : 1);
    zQuick = Math.max(0, zQuick - dtR); cam.z += (tz2 - cam.z)*Math.min(1, dt*(zQuick ? 10 : 2));
    R.tz = tz2; R.art.newFrame();   /* v2.22 ground tiles are painted for the zoom we are heading to */
    R.libScene.trim(time);   /* v2.37 the big library pictures are dropped after a while away */
    libDoorTick(dtR);
    R.zoomFix = Math.abs(tz2 - cam.z) < 0.004 ? 1 : tz2/cam.z;   /* v2.15.0 while the zoom is easing, building art is cached for the zoom it is heading to */
    panK += ((G_ && G_.look ? me.y - G_.y + G_.look : G_ && G_.y < me.y + 200 ? G_.pan*1.55 : 0) - panK)*Math.min(1, dt*1.6); panX += ((G_ && G_.look ? G_.x - me.x : 0) - panX)*Math.min(1, dt*1.6);   /* v3.0.12 look: the whole of her, from hem to crown, in the middle of the screen */
    { let tx = me.x + panX, ty = me.y - 2300*rv - panK; if (RM) { const R0 = HVN.rooms[room.kind], hw = W/2/cam.z, hh = H/2/(cam.z*R.SQ); /* v2.13.5 rooms: keep the camera inside the room, centre it when the room fits on screen */
        tx = R0.w/2 <= hw ? R0.x : Math.max(R0.x - R0.w/2 + hw, Math.min(R0.x + R0.w/2 - hw, tx)); const top = R0.y - R0.h - (R0.back || 520)/R.SQ, bot = R0.y + 120;
        ty = (bot - top)/2 <= hh ? (top + bot)/2 : Math.max(top + hh, Math.min(bot - hh, ty)); }
      else if (inMaze()) [tx, ty] = mazeCam(tx, ty, cam.z);
      else if (onHvn() && inYard()) ty -= Math.max(0, Math.min(1, (loy + LIB_YARD.y0 + 1100 - me.y)/900))*0.24*H/(cam.z*R.SQ);   /* look up at the back door */
      else if (LF > 0) { const k = cam.z*R.SQ, want = Math.max(me.y - 0.32*H/k, loy - 0.26*H/k); ty += (Math.min(ty, want) - ty)*LF; tx += (lox + (me.x - lox)*0.5 - tx)*LF; }
      cam.x += (tx - cam.x)*Math.min(1, dt*6); cam.y += (ty - cam.y)*Math.min(1, dt*6); }
    let shx = 0, shy = 0; if (me.shake) { shx = (Math.random() - 0.5)*me.shake*2; shy = (Math.random() - 0.5)*me.shake*2; }
    ctx.save(); ctx.translate(shx, shy);
    const hv = onHvn() || (!!S.wing && hvnOn(cam.x, cam.y)); /* v2.13: in Heaven nothing of Maps 1–3 is drawn */
    /* v2.39 the zone drawn is the one you stand in: a camera that looks far off (up at the Library's back door) must not swap the map for a neighbour. Off the ground, go by the camera, then the last zone */
    let hw = hv ? hvnWhere(me.x, me.y, null) : 0; if (hv && !room) { if (!hw || hw === 8) { const cw = hvnWhere(cam.x, cam.y, null); hw = cw && cw !== 8 ? cw : lastHw; } else lastHw = hw; }
    const inRoom = hv && !!room, hzs = !hv || inRoom ? [] : typeof hw === 'object' ? hw.link : hw === 7 ? [6, 7] : hw ? [hw] : [1]; /* v2.13.1 which zones to draw: yours, both ends on a bridge */
    const fz = hv && !!FALLEN.on && !room;   /* v3.1.0 the fallen Heaven: its own sky, its own ruins (render80.js) */
    if (fz) R.fallen.sky(ctx, cam, W, H, time); else if (inRoom && inMaze()) R.libScene.roomSky(ctx, cam, W, H, time); else if (inRoom) { ctx.fillStyle = '#0c0a10'; ctx.fillRect(0, 0, W, H); }
    else if (hv && hw === 4 && olyLayerAt(me.x, me.y) && olyLayerAt(me.x, me.y).i) R.oly.sky(ctx, cam, W, H, time, olyLayerAt(me.x, me.y));
    else if (hv && hw === 2) { const k = R.skyIsle.far(cam.x, cam.y); if (k < 1) R.wood.sky(ctx, cam, W, H, time, woodNight(S)); if (k > 0) R.skyIsle.sky(ctx, cam, W, H, time, k, S); }
    else if (hv && hzs.some(zid => { if (zid === 7) return false; const Z = hvnZone(zid); return (Z.k === 'hub' || Z.k === 'city') && Z.isles.some(([dx, dy, r]) => { const [x, y] = hvnPt(Z, dx, dy), [sx, sy] = w2s(x, y); return R.art.covers(ctx, sx, sy, r*cam.z, r*cam.z*R.SQ); }); })) { /* v2.22 an island fills the screen: no sky to paint */ }
    else if (hv) { const thOf = id => HVN.zones[id - 1].k, lk = typeof hw === 'object' ? hw : null, bt = lk ? lk.t*lk.t*(3 - 2*lk.t) : 0; /* v2.13.5 blend the two skies along a bridge */
      if (hw === 7) { const [a_, b_, t_] = daySky(me.x, me.y); R.hvnSkyBlend(ctx, cam, W, H, time, a_, b_, t_, 0); }   /* v2.47 every day has its own sky */
      else R.hvnSkyBlend(ctx, cam, W, H, time, thOf(hzs[0]), lk ? thOf(lk.link[1]) : null, bt, 0); if (hzs.includes(3)) { const ck = !lk ? 1 : lk.link[0] === 3 ? 1 - bt : bt; ctx.save(); ctx.globalAlpha = ck; /* v2.13.7 far floating cities removed */ /* v2.13.6 sky airships removed */ ctx.restore(); } /* city skyline fades in along the bridge */ } else R.drawGround(ctx, cam, W, H);
    if (inRoom && inMaze() && maze.flipT < 0.6) { ctx.translate(0, H/2); ctx.scale(1, Math.max(0.04, Math.abs(Math.cos(maze.flipT/0.6*Math.PI)))); ctx.translate(0, -H/2); }   /* the room turns over */
    // collect drawables sorted by y
    const list = [];
    const vis = (x, y, pad=300) => !(fz && pad < 1000 && FL.lost(x, y)) && Math.abs(x - cam.x) < W/2/cam.z + pad && Math.abs(y - cam.y) < H/2/cam.z/R.SQ + pad;
    const evw = eventAt(Net.now());
    if (inRoom && inMaze()) { const M = maze, r = M.rooms[M.cur], H_ = hvS(), z = cam.z, at = (x, y, f) => list.push({ y, f: () => { const [sx, sy] = w2s(x, y); f(sx, sy); } });   /* v2.36 one room at a time */
      list.push({ y: -3e9, f: () => { R.hvlFloor(ctx, w2s, z, M, r, time); R.hvlChasm(ctx, w2s, z, M, r, time); for (const u of r.runes) { const [sx, sy] = w2s(u.x, u.y); R.hvlRune(ctx, sx, sy, z, time, M.flip); } } });
      for (const w of r.flipWalls ? r.flipWalls[M.flip] : []) { w.seam = M.flip ? '255,150,200' : '150,200,255'; w.t = time; }   /* the same light as the rune that turns them */
      if (r.type === 'path') list.push({ y: -2e9, f: () => R.hvlPathLife(ctx, w2s, z, r, time, me) });
      for (const w of R.hvlShell(M, r)) list.push({ y: w.s, f: () => R.hvlWall(ctx, w2s, cam.x, z, w, 1) });
      for (const d of r.doors) list.push({ y: d.side === 'n' ? r.y0 - 5e5 : d.side === 's' ? d.y + 90 : d.y, f: () => R.hvlDoor(ctx, w2s, z, M, r, d, time) });
      for (const w of r.walls) if (vis((w.x0 + w.x1)/2, (w.y0 + w.y1)/2, 1400)) list.push({ y: w.y1, f: () => R.hvlWall(ctx, w2s, cam.x, z, w, mazeHides(w) ? 0.34 : 1) });
      for (const w of r.flipWalls ? r.flipWalls[M.flip] : []) list.push({ y: w.y1, f: () => R.hvlWall(ctx, w2s, cam.x, z, w, mazeHides(w) ? 0.75 : 1) });   /* a barrier must never look like something you can walk through */
      for (const w of r.shift) { w.k = w.k == null ? w.on : w.k + (w.on - w.k)*Math.min(1, dtR*5); if (w.k > 0.02 && vis((w.x0 + w.x1)/2, (w.y0 + w.y1)/2, 1400)) list.push({ y: w.y1, f: () => R.hvlWall(ctx, w2s, cam.x, z, w, mazeHides(w) ? 0.34 : 1, w.k) }); }
      for (const c of r.crystals) at(c.x, c.y, (sx, sy) => R.hvlCrystal(ctx, sx, sy, z, time, c.r + c.x));
      for (const b of r.floats) if (vis(b.x, b.y, 500)) list.push({ y: b.y + 40, f: () => { const [sx, sy] = w2s(b.x, b.y); R.hvlBook(ctx, sx, sy, z, time, b.c, b.h, b.p); } });
      M.lit = HVL_KEEPERS.filter(id => H_.kills[id]).length;
      if (maze.cur === maze.heart && libDone()) { const [px, py] = libWay(r); at(px, py, (sx, sy) => { R.libScene.way(ctx, sx, sy, z*1.3, time); }); }
      for (const p of r.props) { const big = p.t === 'bigbook' || p.t === 'fountain'; if (vis(p.x, p.y, 700)) at(p.x, p.y, (sx, sy) => { if (big) R.hvlProp(ctx, p.t, sx, sy, z, time, M); else if (!R.hvlDecor(ctx, p.t, sx, sy, z*1.1, time, p.a) && !R.libScene.prop(ctx, p.t, sx, sy, z*1.15, time)) R.hvnHouseObj(ctx, p.t, sx, sy, z*1.15, time, p.a); }); }
      for (const c of r.chests) if (!M.taken[c.id]) at(c.x, c.y, (sx, sy) => { R.hvlGlowSpot(ctx, sx, sy, z, time, '255,226,150'); R.hvnHouseObj(ctx, 'chest', sx, sy, z*1.3, time, 0); });
      for (const q of r.stairs) at(q.x, q.y - 40, sx => R.hvlStair(ctx, sx, w2s(q.x, q.y)[1], z, time, r.type === 'long_v'));
      if (r.type === 'paint') M.paint.xs.forEach((x, i) => { if (M.paint.solved && i === M.paint.odd) return; const y = r.y0 + 20; at(x, y, (sx, sy) => R.hvlPainting(ctx, sx, sy, z, time, M.paint.scenes[i], i === M.paint.odd, !M.paint.solved && Math.hypot(me.x - x, me.y - (r.y0 + 90)) < 150)); });
      if (r.book && !M.carry && !M.bridged) at(r.book.x, r.book.y, (sx, sy) => { R.hvlGlowSpot(ctx, sx, sy, z, time, '255,170,140'); R.hvlBeam(ctx, sx, sy, z, time, '255,190,150'); R.hvlBook(ctx, sx, sy, z*1.3, time, 0, 40, 0); });
      if (r.lectern) at(r.lectern.x, r.lectern.y, (sx, sy) => { if (M.carry) R.hvlGlowSpot(ctx, sx, sy, z, time, '255,240,180'); R.hvnHouseObj(ctx, 'lectern', sx, sy, z*1.3, time, 1); if (!M.bridged && !M.carry) R.hvlGhostBook(ctx, sx, sy, z, time); });
      if (M.carry) at(me.x, me.y + 1, (sx, sy) => R.hvlBook(ctx, sx, sy - 1, z, time, 0, 250, 0));
      if (M.key && M.key.room === M.cur) at(M.key.x, M.key.y, (sx, sy) => R.hvlKey(ctx, sx, sy, z, time));
      if (r.type === 'entry') at(M.exit[0], M.exit[1] - 60, sx => R.hvlPortal(ctx, sx, w2s(...M.exit)[1], z, time, room && room.armed));
      const R0 = HVN.rooms.maze, waking = r.type === 'path' && M.appear && !M.appear.done && !H_.kills.h_unwritten ? [mazeBoss('h_unwritten', [M.hidden.x, M.hidden.y - 180], 520)] : [];
      for (const [id, rx, ry] of R0.boss.concat(waking)) { if (H_.kills[id]) continue; const x = R0.x + rx, y = R0.y + ry, fr = R.bossFrame && R.bossFrame[id], big = !!(fr && fr.body), B = R.HEAVEN_BOSSES.find(b => b.id === id) || {};
        if (!vis(x, y, big ? 3600 : 900)) continue; const born = id === 'h_unwritten' && M.appear ? Math.max(0, Math.min(1, (M.appear.t - 3.2)/3.4)) : 1;
        list.push({ y, f: () => { if (born <= 0) return; const [sx, sy] = w2s(x, y), sz = 150*z*(B.k || 1.3)*1.35*(big && fr ? fr.mk*0.8 : 1); ctx.save(); ctx.translate(sx, sy + (1 - born)*260*z); ctx.globalAlpha = born;
          if (big) { const u = 202.5*(B.k || 1.3)*fr.mk*0.8; if (me.y < y - 40 && y - me.y < u*3.6/0.62 && Math.abs(me.x - x) < u*fr.hw*0.75) ctx.globalAlpha = 0.38*born; }
          else { ctx.scale(-1, 1); const u = sz/z, d = (y - me.y)*R.SQ; if (d > 20 && d < u*1.5 && Math.abs(me.x - x) < u*0.65) ctx.globalAlpha = 0.45; }
          R.boss(ctx, id, 0, 0, sz, time, { hue: 0, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore();
          if (!big) { ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*z)}px ${FONT}`; ctx.fillStyle = '#ffe9a0'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText('✦ ' + (B[S.lang] || ''), sx, sy + 30*z); ctx.shadowBlur = 0; } } }); } }
    else if (inRoom) { const key = room.kind, R0 = HVN.rooms[key], q = (x, y) => w2s(R0.x + x, R0.y + y), w = R0.w/2, h = R0.h; /* v2.13.6 a room: only the inside is drawn */
      list.push({ y: -1e9, f: () => { const [x0, y0] = q(-w, -h), [x1, y1] = q(w, 0);
        if (R0.floor === 'palace') R.hvnPalaceFloor(ctx, w2s, cam.z, R0.x, R0.y, { x0: -w, x1: w, y0: -h, y1: 0 }, time); else R.hvnRoomFloor(ctx, x0, y0, x1, y1, cam.z, R0.floor);
        const [bl, top, br, by, back] = R.hvnRoomShell(ctx, q, cam.z, R0, key, time); R.hvnRoomWindows(ctx, bl, top, br, by, back, R0.win || 3, cam.z, time, !!R0.glass);
        if (R0.rose) R.hvnRose(ctx, (bl + br)/2, by - back*0.72, back*0.2, time); } });
      for (const [t, x, y, a] of R0.obj) { const flat = t === 'rug';
        list.push({ y: flat ? -1e9 + 1 : R0.y + y, f: () => { const [sx, sy] = q(x, y); if (t.startsWith('p:')) R.hvnPalaceObj(ctx, t.slice(2), sx, sy, cam.z, time, a || 0); else R.hvnHouseObj(ctx, t, sx, sy, cam.z, time, a); } }); }
      for (const [id, x, y] of R0.boss || []) if (!gone(id)) list.push({ y: R0.y + y, f: () => { const [sx, sy] = q(x, y), B = R.HEAVEN_BOSSES.find(b => b.id === id) || {}, sz = 150*cam.z*(B.k || 1.3)*1.15; ctx.save(); ctx.translate(sx, sy); ctx.globalAlpha = Math.min(1, byeK(id)); R.boss(ctx, id, 0, 0, sz, time, { hue: 0, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore();   /* v2.13.8 a boss inside a room */
        ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*cam.z)}px ${FONT}`; ctx.fillStyle = '#ffe9a0'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText('✦ ' + (B[S.lang] || ''), sx, sy + 30*cam.z); ctx.shadowBlur = 0; } });
      if (R0.stairs) { const [x, y, to] = R0.stairs, up = !HVN.rooms[to].door; list.push({ y: R0.y + y - 200, f: () => { const [sx, sy] = q(x, y); R.hvnHouseObj(ctx, 'stairs', sx, sy, cam.z, time, up ? 1 : -1); } }); }
      { const h = hvHouse(); if (h && h.aller && aller) { list.push({ y: -1e9 + 2, f: () => { const [sx, sy] = w2s(h.x, h.y); R.allerRug(ctx, sx, sy, cam.z); } });
          for (const [f, dx, dy] of [['allerSeat', 118, 34], ['allerSign', -124, -26]]) list.push({ y: h.y + dy, f: () => { const [sx, sy] = w2s(h.x + dx, h.y + dy); R[f](ctx, sx, sy, cam.z); } });
          const front = me.y > h.y && me.y - h.y < 150 && Math.abs(me.x - h.x) < 120;   /* your aura must not hide her: she is drawn after you, unless you stand right in front of her */
          list.push({ y: front ? h.y : Math.max(h.y, me.y + 1), f: () => { const [sx, sy] = w2s(h.x, h.y); R.allerias(ctx, sx, sy, cam.z, time, ALLER.name, aller); } });
          list.push({ y: 1e9, f: () => { const [sx, sy] = w2s(h.x, h.y); R.allerSay(ctx, sx, sy, cam.z, aller); } }); }
        if (h && !h.done && !h.aller) { list.push({ y: h.y + 6, f: () => { const [sx, sy] = w2s(h.x, h.y); R.hvEvMark(ctx, sx, sy, cam.z, time, h.lift); } });
          const R1 = HVN.rooms[room.kind]; if (R1.door) list.push({ y: R1.y + 30, f: () => { const [sx, sy] = w2s(R1.x, R1.y); R.hvLock(ctx, sx, sy - 62*cam.z, cam.z, time); } }); } } }
    if (hv && !inRoom && !FALLEN.on) { const done = (S.hv && S.hv.evd) || {}; for (const d of hvnDoors()) if (HV_HOUSE.includes(d.room) && !done[d.x + ',' + d.y] && vis(d.x, d.y, 500)) list.push({ y: d.y + 2, f: () => { const [sx, sy] = w2s(d.x, d.y); R.hvEvDoor(ctx, sx, sy - 190*cam.z, cam.z, time); } }); }
    if (hv && !inRoom) { const BS = R.HEAVEN_BOSSES, bossK = id => (BS.find(b => b.id === id) || {}).k || 1.3;
      const bossAt = (id, x, y, face) => { const fr = R.bossFrame && R.bossFrame[id], huge = !!(fr && fr.body); if (gone(id) || !vis(x, y, huge ? 4200 : 1600)) return; list.push({ y, f: () => { const [sx, sy] = w2s(x, y), sz = 150*cam.z*bossK(id)*1.35*((BS.find(b => b.id === id) || {}).mk || 1), bk = Math.min(1, byeK(id)); ctx.save(); ctx.translate(sx, sy); if (face < 0) ctx.scale(-1, 1);
        if (huge && fr.hw) { const u = 202.5*bossK(id)*fr.mk; if (me.y < y - 40 && y - me.y < u*3.6/0.62 && Math.abs(me.x - x) < u*fr.hw*0.75) ctx.globalAlpha = 0.38; }   /* v2.31 you are behind it: see through */
        else if (!huge) { const u = sz/cam.z, d = (y - me.y)*R.SQ; if (d > 20 && d < u*1.5 && Math.abs(me.x - x) < u*0.65) ctx.globalAlpha = 0.45; }   /* v2.32 the same for the others */
        ctx.globalAlpha *= bk; R.boss(ctx, id, 0, 0, sz, time, { hue: 0, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore();
        ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*cam.z)}px ${FONT}`; ctx.fillStyle = '#ffe9a0'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; if (!huge && bk === 1) ctx.fillText('✦ ' + ((BS.find(b => b.id === id) || {})[S.lang] || ''), sx, sy + 30*cam.z); ctx.shadowBlur = 0; } }); };
      const fadeStep = Math.min(1, Math.max(0, time - fadeAt)*4); fadeAt = time; const shy = [];
      for (const zid of hzs) { if (zid === 7) continue; const z = hvnZone(zid); z.boss.forEach(([id, dx, dy]) => { const fr = R.bossFrame && R.bossFrame[id]; if (gone(id) || !hvBossShown(id, S) || (fr && fr.body)) return; const [x, y] = hvnPt(z, dx, dy); if (Math.hypot(me.x - x, me.y - y) < 1100) shy.push([x, y, 150*bossK(id)*1.35*((BS.find(b => b.id === id) || {}).mk || 1)]); }); }
      for (const sg of hvnSegs()) { const on = sg.link ? hzs.includes(sg.link[0]) || hzs.includes(sg.link[1]) : hzs.includes(sg.z); if (!on) continue;
        let [ca, cb, ta, tb] = hvnClip(sg); /* v2.17.0 structure under the islands, walkway on top of them from rim to rim */
        if (hvnCut(sg, S)) cb = [ca[0] + (cb[0] - ca[0])*0.22, ca[1] + (cb[1] - ca[1])*0.22];   /* only a broken end until the boss has fallen once */
        if (sg.arch) { const fx = hvnBridgeFixed(S); for (const [ly, k] of [['under', 2.5], ['deck', 0.95]]) list.push({ y: -1e9 - k, f: () => R.hvnArch(ctx, w2s, cam.z, sg.a, sg.b, sg.w, time, sg.gap, fx, vis, ta, tb, ly) });
          const L0 = Math.hypot(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1]); for (const p of [ca, cb]) for (const sd of [-1, 1]) { const px = p[0] - (sg.b[1] - sg.a[1])/L0*sd*(sg.w/2 + 60), py = p[1] + (sg.b[0] - sg.a[0])/L0*sd*(sg.w/2 + 60);
            if (vis(px, py, 500)) list.push({ y: py, f: () => { const [sx, sy] = w2s(px, py); R.hvnObelisk(ctx, sx, sy, cam.z, time, sd); } }); } continue; }
        if (ta >= tb) continue; /* the islands already touch */
        if (sg.link) { list.push({ y: -1e9 - 0.95, f: () => R.hvnRope(ctx, w2s, cam.z, ca, cb, sg.w, time, vis, sg.link) }); if (sg.link[0] === 1 && sg.link[1] === 2) R.wood.creep(list, ctx, w2s, cam.z, time, vis, sg, !woodOpenAll(S)); }
        else { const th = HVN.zones[sg.z - 1].k; for (const [ly, k] of [['under', 2.4], ['deck', sg.wide ? 1.5 : 0.95]]) list.push({ y: -1e9 - k, f: () => R.hvnStone(ctx, w2s, cam.z, ca, cb, sg.w, th, time, ly) }); } }
      /* v2.38 the back yard is its own rock: drawn whenever it is in sight, from the yard, the bridge or the Ruins */
      if (hzs.includes(5) || hzs.includes(4)) { const yx = lox + LIB_YARD.x, yy = loy + (LIB_YARD.y0 + LIB_YARD.y1)/2; if (Math.abs(cam.x - yx) < W/2/cam.z + 1900 && Math.abs(cam.y - yy) < H/2/(cam.z*R.SQ) + 3200) {
          const L = R.libScene; list.push({ y: -1e9 - 3, f: () => L.yardBack(ctx, w2s, cam.z, time, yardGate) }); L.yardItems(ctx, list, w2s, cam.z, me, time, vis); } }
      for (const zid of hzs) { if (zid === 7) continue; const z = hvnZone(zid);
        const oL = z.polys ? olyLayerAt(me.x, me.y) || OLY[0] : null; if (oL) { list.push({ y: -1e9 - 1, f: () => R.oly.ground(ctx, w2s, cam.z, time, oL, vis) }); R.oly.items(list, ctx, w2s, cam, time, me, oL, vis, olyDown(S, oL.boss), { held: Object.keys(hvS().oSeed || {}).length, got: hvS().oSeed || {} }); }   /* v2.40 only the layer you are on */
        if (oL && oL.i === OLY_UNDER - 1 && olyDown(S, oL.boss)) { const hx = oL.cx + OLY_HOME[0], hy = oL.cy + OLY_HOME[1]; if (vis(hx, hy - 300, 900)) list.push({ y: hy - 90, f: () => { const [sx, sy] = w2s(hx, hy); R.wood.portal(ctx, sx, sy, cam.z, time);
          ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*cam.z)}px ${FONT}`; ctx.fillStyle = '#ffe9a0'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText('✦ ' + T('olyHome'), sx, sy + 110*cam.z); ctx.shadowBlur = 0; } }); }
        if (zid === 2) { const night = woodNight(S);   /* v2.42 the Wood of Sun and Moon */
          list.push({ y: -1e9 - 5, f: () => R.wood.ground(ctx, w2s, cam.z, night, woodOpenAll(S)) }); list.push({ y: -1e9 - 4.9, f: () => R.wood.falls(ctx, w2s, cam.z, time, vis) });
          R.wood.items(list, ctx, w2s, cam, time, me, vis, { night, S, turn: woodAt(), turnI: woodTurn && woodTurn.slow ? woodTurn.i : null, still: hvS().still || {} });
          R.skyIsle.draw(list, ctx, w2s, cam, time, me, vis, S, skyTurn); }
        if (zid === 5 && hvnGuardUp(S)) { const B = hvnBarLine(1); if (vis(B.x, B.y, 700)) list.push({ y: B.y, f: () => R.hvnWard(ctx, w2s, cam.z, time, 1) }); } /* v2.20 the back way into the City */
        if (zid === 5 && cam.x > HVN.x + z.x - 4800) { const L = R.libScene;   /* v2.37 one picture for the whole isle */
          list.push({ y: -1e9 - 3, f: () => L.back(ctx, w2s, cam.z, cam, time, libGate) }); L.items(ctx, list, w2s, cam.z, me, time, vis); }
        (z.port ? [] : z.isles).forEach(([dx, dy, r], i) => { const [x, y] = hvnPt(z, dx, dy); if (!vis(x, y, r + 400)) return; list.push({ y: -1e9 - 1 + (y - HVN.y)*1e-7, f: () => { const [sx, sy] = w2s(x, y); R.hvnEnt = hvnEntrances(zid, i); R.hvnTag = (z.tag || {})[i] || ''; R.hvnIsle2(ctx, sx, sy, r, cam.z, time, i + zid*7, z.k); R.hvnEnt = null; R.hvnTag = ''; } }); });
        (z.terr || []).forEach(([dx, dy, r, h], i) => { const [x, y] = hvnPt(z, dx, dy); if (!vis(x, y, r + 800)) return; list.push({ y: -1e9 - 0.9 + i*1e-3, f: () => { const [sx, sy] = w2s(x, y), G = (z.terrGaps || [])[i] || []; R.hvnTerrace(ctx, sx, sy, r, cam.z, h, time, i, z.k, a => { const lx = dx + Math.cos(a)*r, ly = dy - h/0.62 + Math.sin(a)*r; return G.some(([x0, y0, x1, y1]) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1); }); } }); });
        const drawDeco = ([t, dx, dy, ...ex], i) => { const item = z.deco[i]; let [x, y] = hvnPt(z, dx, dy); /* v2.13.2–3: big city pieces + flat pieces */
          if (t === 'avenue') { const b = hvnPt(z, ex[0], ex[1]); list.push({ y: -1e9 - 0.5 + i*1e-4, f: () => R.hvnAvenue(ctx, w2s, cam.z, [x, y], b, 300, time) }); return; }
          if (fz && (t === 'npc' || t === 'cherub' || t === 'airship')) return;
          if (t === 'npc') { const [bx, by] = hvnPt(z, ex[0], ex[1]), k = 0.5 - 0.5*Math.cos(time*0.08 + i), kind = ex[2]; x += (bx - x)*k; y += (by - y)*k; if (!vis(x, y, 500)) return;
            list.push({ y, f: () => { const [sx, sy] = w2s(x, y); if (kind === 'cherub') R.hvnCity(ctx, 'cherub', sx, sy, cam.z, time, i, []); else R.hvnDeco(ctx, 'knight', sx, sy, cam.z*1.3, time, i); } }); return; }
          const big = { halogate: 2900, firsttemple: 2500, worldsapling: 2100, silvertree: 800, arrivalring: 700, cathedral: 6500, megatower: 3600, palace: 2600, spire: 1700, gateP: 900, gateB: 1500, angel: 800, airship: 800, colonnade: 700, dome: 900, hall: 900, windmill: 1600, belltower: 2200, treehouse: 1700, scales: 1300 }[t] || 700; if (!vis(x, y, big)) return;
          const flat = ['lake', 'fall', 'plaza', 'gstair', 'garden', 'bigfountain', 'ring', 'yard', 'arrivalring', 'gatering'].includes(t);
          const city = ['spire', 'cathedral', 'angel', 'colonnade', 'dome', 'cypress', 'oak', 'gateP', 'gateB', 'gatestone', 'airship', 'shrine', 'megatower', 'house', 'stall', 'hall', 'palace', 'lamp', 'halogate', 'firsttemple', 'silvertree', 'worldsapling', 'windmill', 'belltower', 'treehouse', 'scales'].includes(t);
          const box = !flat && decoBox(t, ex); let see = 1;   /* v2.32 see-through: whatever stands in front of you, or of a boss you are near, turns faint */
          if (box) { const [bw, up, low = 0] = box, hides = (tx, ty, tw, th, need) => { const d = (y - ty)*R.SQ; return d > 0 && Math.min(up, d + th) - Math.max(low, d) > need && Math.abs(tx - x) < bw*0.85 + tw; };
            let want = 1; if (hides(me.x, me.y, 40, 150, 40)) want = t === 'cathedral' ? (me.y < y - 1400 ? 0.07 : 0.24) : t === 'gateP' || t === 'gateB' ? 0.42 : DECO_TREE[t] ? 0.28 : 0.35;
            else if (shy.some(([bx, by, bz]) => hides(bx, by, bz*0.5, bz*1.7, bz*0.5))) want = 0.3;
            const cur = item.fa === undefined ? want : item.fa; see = item.fa = cur + Math.max(-fadeStep, Math.min(fadeStep, want - cur)); }
          list.push({ y: flat ? -1e9 + i*1e-3 + (t === 'bigfountain' ? 0.5 : 0) : y, f: () => { const [sx, sy] = w2s(x, y), faint = see < 0.995; if (faint) { ctx.save(); ctx.globalAlpha = see; } if (city) R.hvnCity(ctx, t, sx, sy, cam.z, time, i, ex); else if (['plaza', 'gstair', 'garden', 'bigfountain', 'ring', 'yard', 'arrivalring', 'gatering'].includes(t)) R.hvnFlat(ctx, t, sx, sy, cam.z, time, ex); else R.hvnDeco(ctx, t, sx, sy, cam.z, time, i); if (faint) ctx.restore(); } }); };
        if (!z._grid) { const G = z._grid = { cell: 1200, m: new Map(), always: [] }; z.deco.forEach((d, i) => { if (d[0] === 'avenue' || d[0] === 'npc') { G.always.push(i); return; } const key = Math.floor(d[1]/G.cell) + ',' + Math.floor(d[2]/G.cell); if (!G.m.has(key)) G.m.set(key, []); G.m.get(key).push(i); }); } /* v2.13.3 spatial index: only look at decor near the screen */
        { const G = z._grid, ox = cam.x - HVN.x - z.x, oy = cam.y - HVN.y - z.y, hw = W/2/cam.z + 1200, hh = H/2/cam.z/R.SQ, c0 = Math.floor((ox - hw)/G.cell), c1 = Math.floor((ox + hw)/G.cell), r0 = Math.floor((oy - hh - 1500)/G.cell), r1 = Math.floor((oy + hh + 6800)/G.cell);
          G.always.forEach(i => drawDeco(z.deco[i], i)); for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { const L = G.m.get(c + ',' + r); if (L) for (const i of L) drawDeco(z.deco[i], i); } }
        z.boss.forEach(([id, dx, dy, face]) => { if (!hvBossShown(id, S)) return; const [x, y] = hvnPt(z, dx, dy); if (oL && olyLayerAt(x, y) !== oL) return; if (id === 'h_cherub') { if (gone(id)) return; if (hvnGuardUp(S) && vis(x, y, 900)) list.push({ y: y - 1, f: () => R.hvnWard(ctx, w2s, cam.z, time) }); } bossAt(id, x, y, face || -1); }); }
      HVN_BARS.forEach((b, i) => { if (!b.key || !(hzs.includes(b.from[0]) || hzs.includes(b.to[0]))) return; const B = hvnBarLine(i), up = hvnBarUp(b, S); if (!vis(B.x, B.y - 450, 1500)) return;
        list.push({ y: up ? B.y : B.y - 260, f: () => { const [sx, sy] = w2s(B.x, B.y); R.wood[b.art](ctx, sx, sy, cam.z, time, up, B.ux, B.uy); } }); });
      if (hzs.includes(1)) R.hid.trail(list, ctx, w2s, cam.z, time, me, vis, S, pilGone);   /* v2.48 the lantern */
      if (hzs.includes(6)) { R.sgate.draw(list, ctx, w2s, cam, time, me, vis);   /* v2.47 the six wings */
        const [dx, dy] = gateWorld(...GATE_DOOR); if (vis(dx, dy - 900, 1800)) { const op = hvnStairOpen(S), up = me.y < dy && me.y > dy - 1500 && Math.abs(me.x - dx) < 520; doorA += ((up ? 0.3 : 1) - doorA)*0.12; list.push({ y: dy, f: () => { const [sx, sy] = w2s(dx, dy); ctx.save(); ctx.globalAlpha = doorA; R.hid.door(ctx, sx, sy, cam.z, time, op); ctx.restore(); } }); } }   /* v2.48 */
      if (hzs.includes(6) || hzs.includes(7)) { const open = hvnStairOpen(S); if (open) R.days.draw(list, ctx, w2s, cam, time, me, vis);   /* v2.47 the seven days */
        const [tx, ty] = [HVN.x + HVN.top.dx, HVN.y + HVN.top.dy]; if (open && vis(tx, ty, HVN.top.r + 600)) bossAt(HVN.top.boss, tx, ty - 300, -1); }
      HVN.feathers.forEach(([zf, fx, fy], i) => { if (!hzs.includes(zf) || FALLEN.on) return; const [x, y] = hvnPt(hvnZone(zf), fx, fy); if ((S.hvnF || []).includes(i) || !vis(x, y) || (zf === 4 && olyLayerAt(x, y) !== (olyLayerAt(me.x, me.y) || OLY[0]))) return; list.push({ y, f: () => { const [sx, sy] = w2s(x, y); R.hvnFeather(ctx, sx, sy, cam.z, time, i); } }); }); }
    else {
    if (S.best >= HVN.need && vis(EXILE.x, EXILE.y, 600)) list.push({ y: EXILE.y, f: () => { const [sx, sy] = w2s(EXILE.x, EXILE.y); R.lightPillar(ctx, sx, sy, cam.z, time, !S.wing); if (S.wing) return; const sz = 130*cam.z; /* v2.13 the Exiled Archangel */
      ctx.save(); ctx.translate(sx, sy - Math.sin(time*1.2)*5*cam.z); ctx.scale(-1, 1); R.boss(ctx, EXILE.id, 0, 0, sz, time, { hue: EXILE.hue, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore();
      ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*cam.z)}px ${FONT}`; ctx.fillStyle = '#ffe9a0'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText('✦ ' + T('exileLbl'), sx, sy - sz*1.35 - 8); ctx.shadowBlur = 0; } });
    WELLS.forEach(([x, y], i) => { if (vis(x, y)) list.push({ y: y - 60, f: () => { const [sx, sy] = w2s(x, y); R.well(ctx, sx, sy, cam.z, time, S.wells.includes(i)); } }); });
    for (const d of DECOR) if (vis(d.x, d.y)) list.push({ y: d.y, f: () => { const [sx, sy] = w2s(d.x, d.y); R.decor(ctx, d, sx, sy, cam.z, time); } });
    STELAE.forEach(([x, y], i) => { if (vis(x, y)) list.push({ y, f: () => { const [sx, sy] = w2s(x, y); R.stele(ctx, sx, sy, cam.z, time, S.stelae.includes(i), Math.hypot(me.x - x, me.y - y) < 200); } }); });
    RIFTS.forEach(([x, y, rk], i) => { if (vis(x, y, 300)) list.push({ y, f: () => { const [sx, sy] = w2s(x, y); const rd = riftReady(i);
      R.rift(ctx, sx, sy, cam.z, time, rk, rd, `⛩ ${T('riftGate')} · ${RIFT_RANKS[rk][S.lang]}`, rd ? '' : T('riftCD').replace('{t}', mmss(S.riftCD[i] - Net.now()))); } }); });
    if ((S.best || 0) >= SPACE_CRACK.need && vis(SPACE_CRACK.x, SPACE_CRACK.y, 300)) list.push({ y: SPACE_CRACK.y, f: () => { const [sx, sy] = w2s(SPACE_CRACK.x, SPACE_CRACK.y); R.spaceCrack(ctx, sx, sy, cam.z, time); } }); /* v2.12.7 */
    if (echo && vis(echo.x, echo.y, 300)) list.push({ y: echo.y, f: () => { const [sx, sy] = w2s(echo.x, echo.y), sz = 115*cam.z, E_ = echo, known = !!(S.bestiary || {})[E_.B.id]; /* v2.12 memory echo: a faded, flickering ghost */
      ctx.save(); const gl = ctx.createRadialGradient(sx, sy, 0, sx, sy, sz*0.9); gl.addColorStop(0, 'rgba(120,210,255,0.35)'); gl.addColorStop(1, 'rgba(120,210,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(sx, sy, sz*0.9, sz*0.3, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.58 + 0.12*Math.sin(time*3 + E_.ph) + (Math.random() < 0.03 ? -0.3 : 0); ctx.filter = 'grayscale(0.6) hue-rotate(180deg) brightness(1.2)';
      ctx.translate(sx, sy - Math.sin(time*1.4)*6*cam.z); if (Math.cos(E_.ph*0.4) < 0) ctx.scale(-1, 1); R.boss(ctx, E_.B.id, 0, 0, sz, time, { hue: E_.B.hue || 0, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: echoFx }); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let n = 0; n < 8; n++) { const t2 = (time*0.5 + n/8) % 1; ctx.fillStyle = `rgba(150,220,255,${0.5*(1 - t2)})`; ctx.beginPath(); ctx.arc(sx + Math.sin(n*2.1 + time)*sz*0.5, sy - t2*sz*1.3, 2.5*cam.z, 0, Math.PI*2); ctx.fill(); } ctx.restore();
      ctx.textAlign = 'center'; ctx.font = `700 ${Math.max(10, 12*cam.z)}px ${FONT}`; ctx.fillStyle = '#9fe0ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText(`👻 ${known ? (S.lang === 'vi' ? E_.B.vi : E_.B.en) : '???'}`, sx, sy - sz*1.3 - 8); ctx.shadowBlur = 0; } });
    { const pool = unlockedBosses(S.t), now = Net.now(); for (let i = 0; i < ROAMERS.length; i++) { const r = roamerAt(i, now, pool); if (now < ((S.roamCD || {})[i] || 0) || !vis(r.x, r.y, 300)) continue;
      list.push({ y: r.y, f: () => { const [sx, sy] = w2s(r.x, r.y); const sz = 120*cam.z; const fi = Math.min(8, 1 + Math.floor(tierOf(S.t)*0.8));
        ctx.save(); ctx.globalAlpha = 0.92; R.bossAura(ctx, sx, sy, sz, time + i, fi, 0); ctx.translate(sx, sy); if (r.face < 0) ctx.scale(-1, 1);
        R.boss(ctx, r.B.id, 0, 0, sz, time + i*3, { hue: r.B.hue, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: (roamFx[i] = roamFx[i] || {}) }); ctx.restore();
        ctx.textAlign = 'center'; ctx.font = `700 ${Math.max(10, 12*cam.z)}px ${FONT}`; ctx.fillStyle = '#d9a6ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5;
        ctx.fillText(`☠ ${S.lang === 'vi' ? r.B.vi : r.B.en}`, sx, sy - sz*1.25 - 8); ctx.shadowBlur = 0; } }); } }
    mirrorCh.t = S.t; mirrorCh.sk = S.sk; mirrorCh.as = S.as;
    { const xo = S.xenoOpen, [gx, gy] = XENO.gate, nearIsle = vis(XENO.x, XENO.y, 3400); // v2.1 Xeno Isle
      if (xo && nearIsle) list.push({ y: -1e9 - 3, f: () => R.xenoBackdrop(ctx, w2s, cam.z, XENO.x, XENO.y, time, W, H) });
      if (xo && vis(XENO.x, (gy + XENO.y)/2, 3000)) list.push({ y: -1e9 - 2, f: () => R.xenoBridge(ctx, w2s, cam.z, XENO.x, -R.WORLD + 100, XENO.y + 1640, XENO.road, time) });
      if (xo && nearIsle) list.push({ y: -1e9 - 1, f: () => R.xenoIsland(ctx, w2s, cam.z, XENO.x, XENO.y, time) });
      if (xo && nearIsle) { const ev = xenoEventAt(Net.now()); if (ev.active) { // v2.10.13 Mưa Sao Hư Tinh
        list.push({ y: 1e9, f: () => R.xenoMeteorSky(ctx, W, H, time) });
        xenoMeteors(ev.w).forEach((m, i) => { if (ev.t < m.d || !vis(m.x, m.y, 200)) return; const got = S.xMet && S.xMet.w === ev.w && S.xMet.got.includes(i);
          list.push({ y: m.y, f: () => { const [sx, sy] = w2s(m.x, m.y); R.xenoCrystal(ctx, sx, sy, cam.z, time + i, got, Math.min(1, (ev.t - m.d)/1.5)); } }); }); } }
      if (vis(gx, gy, 500)) list.push({ y: gy, f: () => { const [sx, sy] = w2s(gx, gy), st = S.best < MAX_TITLE ? 'locked' : xo ? 'open' : 'ready';
        R.xenoGate(ctx, sx, sy, cam.z, time, st, st === 'locked' ? '🛸 ???' : '🛸 ' + (xo ? T('xeno') : T('xenoGate') + ' · ' + XENO_BOSSES[0][S.lang] + (xenoReady(0) ? '' : ' · ' + T('sanctCD').replace('{t}', mmss(S.xcd[0] - Net.now()))))); } });
      if (xo) for (const w of ['core', 'spire']) { const [ax, ay] = xenoAbs(XENO_SPOTS[w]); if (!vis(ax, ay, 500)) continue;
        list.push({ y: ay, f: () => { const [sx, sy] = w2s(ax, ay), i = xenoTargetIdx(w), xs = S.xs || 0, B = i >= 0 ? XENO_BOSSES[i] : null;
          const st = !B ? 'locked' : !xenoReady(i) ? 'cd' : xs > i ? 'done' : 'ready';
          const sub = !B ? T('xenoSpireLocked') : st === 'cd' ? T('sanctCD').replace('{t}', mmss(S.xcd[i] - Net.now())) : `${B[S.lang]} · ${B.aff.map(id => (XAFFIXES.find(a => a.id === id) || AFFIXES.find(a => a.id === id) || {}).ico || '').join('')}${xs > i ? ' ✔' : ''}`;
          R.xenoSpot(ctx, sx, sy, cam.z, time, w, st, '🛸 ' + T(w === 'core' ? 'xenoCore' : 'xenoSpire'), sub); } }); } }
    { const open = S.best >= SANCTUM.unlockTitle, road = !!S.sanctOpen, cur = sanctNM() ? 2 : sanctCursed(), [gx, gy] = SANCTUM.gate;
      if (road && vis((gx + SANCTUM.x)/2, gy, 1800)) list.push({ y: -1e9, f: () => { R.sanctumRoad(ctx, w2s, cam.z, gx, SANCTUM.x - SANCTUM.radius + 60, gy, time); } });
      if (road && vis(SANCTUM.x, SANCTUM.y, 900)) list.push({ y: -1e9 + 1, f: () => { const [sx, sy] = w2s(SANCTUM.x, SANCTUM.y); R.sanctumFloor(ctx, sx, sy, cam.z, time, cur); } });
      if (vis(gx, gy, 300)) list.push({ y: gy, f: () => { const [sx, sy] = w2s(gx, gy); R.sanctumGate(ctx, sx, sy, cam.z, time, open, open ? `⛩ ${T('sanctum')}` : '⛩ ???'); } });
      for (const sym of SYMBOLS) { const x = SANCTUM.x + sym.dx, y = SANCTUM.y + sym.dy; if (!road || !vis(x, y, 300)) continue;
        list.push({ y, f: () => { const [sx, sy] = w2s(x, y), st = sanctState(sym), B = sanctBossOf(sym), key = cur === 2 ? 'nm_' + sym.id : B.id, nk = nmTier(S, sym.id) + 1;
          const sub = cur === 2 && st === 'done' ? '✓ ' + T('nmAllClear') + ' · ' + T('nmTier').replace('{n}', ROMAN(NM_MAX_TIER)) : cur === 2 && st === 'locked' ? T('nmDragonLocked').replace('{n}', ROMAN(nk)) : st === 'locked' ? (S.best < SANCTUM.unlockTitle ? T('sanctLocked') : T('sanctDragonLocked')) : st === 'cd' ? T('sanctCD').replace('{t}', mmss(S.sanctCD[key] - Net.now())) : (cur === 2 ? '👁 ' + T('nmTier').replace('{n}', ROMAN(nk)) + ' · ' : '') + (B.trait ? TRAITS[B.trait].ico + ' ' + TRAITS[B.trait][S.lang] + ' · ' : '') + ['☠☠☠', '☠☠', '☠', '✓'][sanctThreat(sym)] + ' ' + T('threat')[sanctThreat(sym)];
          R.sanctumPedestal(ctx, sx, sy, cam.z, time, sym.id, st === 'cd' && cur !== 2 && S.sanct[key] ? 'done' : st, B[S.lang], sub, cur); } }); } }
    if (S.hgOpen && cam.y > HELL.y0 - 900) { const lim = hellLimitY(S), H_ = hellS(); // v2.7 Map 3 · Địa Ngục
      list.push({ y: -1e9 - 5, f: () => R.hellBackdrop(ctx, w2s, cam.z, cam.y, time, W, H, lim) });
      { const vt = cam.y - H/cam.z/R.SQ*0.7, vb = cam.y + H/cam.z/R.SQ*0.7; for (let s = 0; s <= HELL.halls; s++) { const m = mazeOf(s); if (m.top > lim || m.bot < vt || m.top > vb) continue; list.push({ y: -1e9 - 4, f: () => R.hellMaze(ctx, w2s, cam.z, m, time, vt, Math.min(vb, lim)) }); } } // v2.10.4 mazes
      { const g = ghostSpot(S, Net.now()); // v2.10.10 the ghost of AlleriaS
        if (g && S.ghostW !== g.w && vis(g.x, g.y, 300)) { const near = Math.hypot(me.x - g.x, me.y - g.y) < GHOST.near, L = GHOST_LINES[S.lang], line = near ? L[Math.floor(time/3.2) % L.length] : '';
          list.push({ y: g.y, f: () => { const [sx, sy] = w2s(g.x, g.y); R.allerGhost(ctx, sx, sy, cam.z, time, GHOST.name, line, 1); } }); }
        if (ghostGone && performance.now() - ghostGone.t < 2500) { const gg = ghostGone, k = 1 - (performance.now() - gg.t)/2500; list.push({ y: gg.y, f: () => { const [sx, sy] = w2s(gg.x, gg.y - (1 - k)*120); R.allerGhost(ctx, sx, sy, cam.z, time, GHOST.name, '', k); } }); } }
      for (let i = 0; i < HELL.halls; i++) { const hy = hallY(i), mx = hellMidX(hy); if (hy - 400 > lim + 500 || !vis(mx, hy, 700)) continue; const hall = HALLS[i], K = HELL_KINGS[hall.king], sealed = i >= HELL.open || i > H_.cl;
        list.push({ y: hy - 330, f: () => { const [sx, sy] = w2s(mx, hy - 330); R.hellThrone(ctx, sx, sy, cam.z, time, hall[S.lang], sealed ? T('hallSealed') : '', sealed); } });
        if (!sealed && HALL_DUO[i]) { const G = HALL_DUO[i].guard, [gx, gy] = guardPos(i), dn = isDead(bossKey(i, 1)); list.push({ y: gy, f: () => { const [sx, sy] = w2s(gx, gy), sz = 125*cam.z; if (!dn) R.elemAura(ctx, sx, sy, sz, time + 1, G.el, false); ctx.save(); ctx.translate(sx, sy); ctx.scale(-1, 1); if (dn) ctx.globalAlpha = 0.3;
          R.boss(ctx, G.id, 0, 0, sz, time + 2, { hue: 0, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore(); ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 12*cam.z)}px ${FONT}`; ctx.fillStyle = EL_COL[G.el]; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText(`${EL_ICO[G.el]} ${G[S.lang]}${dn ? ' · ✝ ' + T('bossDead') : ''}`, sx, sy + 22*cam.z); ctx.shadowBlur = 0; } }); }
        if (!sealed && K) { const [bx, by] = hallPos(i); list.push({ y: by, f: () => { const [sx, sy] = w2s(bx, by), sz = 150*cam.z, hel = hall.el === 'rot' ? EL_ROT[Math.floor(time/3) % 5] : hall.el, kd = isDead(bossKey(i)); if (kd) {} else if (hel && R.elemAura) R.elemAura(ctx, sx, sy, sz, time, hel, true); else R.bossAura(ctx, sx, sy, sz, time, 10, 0); if (kd) ctx.globalAlpha = 0.3; ctx.save(); ctx.translate(sx, sy); ctx.scale(-1, 1);
          R.boss(ctx, K.id, 0, 0, sz, time, { hue: K.hue, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore();
          ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*cam.z)}px ${FONT}`; ctx.globalAlpha = 1; ctx.fillStyle = kd ? '#a88' : '#ff8a60'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText(`🔥 ${K[S.lang]}${kd ? ' · ✝ ' + T('bossDead') : i < H_.cl ? ' · ✓' : ''}`, sx, sy + 24*cam.z); ctx.shadowBlur = 0; } }); } }
      if (H_.cl >= HELL.halls && vis(hellMidX(aviciY()), aviciY(), 1100)) for (const b of AV_BRAZIERS) { const bx = hellMidX(aviciY()) + b.dx, by = aviciY() + b.dy, lit = (H_.avFire || []).includes(b.el); list.push({ y: by, f: () => { const [sx, sy] = w2s(bx, by); R.brazier(ctx, sx, sy, cam.z, time, b.el, lit); } }); } // v2.10.11 puzzle
      { const ay = aviciY(), [ax, aby] = aviPos(); if (vis(hellMidX(ay), ay, 900) && H_.cl >= HELL.halls - 1) list.push({ y: aby, f: () => { const [sx, sy] = w2s(hellMidX(ay), ay); R.aviciPit(ctx, sx, sy, cam.z, time, H_.cl >= HELL.halls, !!H_.avici, `🕳 ${T('avName')}`, H_.cl >= HELL.halls ? AVICI[S.lang] + (H_.avici ? ' · ✓' : '') : T('avLock'));
        if (H_.cl >= HELL.halls) { const [bx, by] = w2s(ax, aby), sz = 175*cam.z; R.elemAura(ctx, bx, by, sz, time, ['water', 'fire', 'thunder', 'dark'][Math.floor(time/2.5) % 4], true); ctx.save(); ctx.translate(bx, by); ctx.scale(-1, 1); if (isDead('av')) ctx.globalAlpha = 0.3; R.boss(ctx, AVICI.id, 0, 0, sz, time, { hue: 0, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore(); ctx.globalAlpha = 1; } } }); }
      { const [wx, wy] = wheelPos(); if (H_.cl >= HELL_REB.needCl && vis(wx, wy)) list.push({ y: wy, f: () => { const [sx, sy] = w2s(wx, wy); R.hellWheel(ctx, sx, sy, cam.z, time, `☸ ${T('hellReb')}${H_.cyc ? ' · ' + T('hellCyc').replace('{n}', H_.cyc) : ''}`); } }); }
      { const [ax, ay] = altarPos(); if (vis(ax, ay)) list.push({ y: ay, f: () => { const [sx, sy] = w2s(ax, ay); const ns = ELEMENTS.reduce((a, e) => a + (H_.souls[e] || 0), 0); R.hellAltar(ctx, sx, sy, cam.z, time, ns, `🕯 ${T('altar')} · ${T('soul')} ${ns}`); } }); }
      if (H_.cl < HELL.halls) { const [cx, cy] = sealPos(Math.min(HELL.open - 1, H_.cl)); if (vis(cx, cy, 900)) list.push({ y: cy + 60, f: () => { const hw = 1250, [l1, ly] = w2s(cx - hw, cy + 40), [r1] = w2s(cx + hw, cy + 40);
        ctx.strokeStyle = '#8a8080'; ctx.lineWidth = 6*cam.z; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(l1, ly + k*16*cam.z); ctx.quadraticCurveTo((l1 + r1)/2, ly + (40 + k*16)*cam.z, r1, ly + k*16*cam.z); ctx.stroke(); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,40,20,${0.35 + 0.2*Math.sin(time*3)})`; ctx.lineWidth = 14*cam.z; ctx.beginPath(); ctx.moveTo(l1, ly + 8*cam.z); ctx.quadraticCurveTo((l1 + r1)/2, ly + 48*cam.z, r1, ly + 8*cam.z); ctx.stroke(); ctx.restore();
        ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(11, 13*cam.z)}px ${FONT}`; ctx.fillStyle = '#c99'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillText('🔒 ' + (H_.cl >= HELL.halls - 1 ? T('avLock') : T('hallSealed')), (l1 + r1)/2, ly + 80*cam.z); ctx.shadowBlur = 0; } }); } }
    if (S.best >= MAX_TITLE && vis(HELL_GATE.x, HELL_GATE.y, 700)) { const hg = HELL_GATE; // v2.5 Quỷ Môn Quan + its two skull-aura guardians
      list.push({ y: hg.y - 60, f: () => { const [sx, sy] = w2s(hg.x, hg.y); R.hellGate(ctx, sx, sy, cam.z, time, !!S.hgOpen, `☠ ${T('hgName')}`, S.hgOpen ? T('hgSoon') : S.queenDown ? T('hgSub') : T('hgLocked')); } });
      hg.guards.forEach((q, i) => { if (hgDown(i)) return; const B = q.B(), x = hg.x + q.dx, y = hg.y + q.dy; list.push({ y, f: () => { const [sx, sy] = w2s(x, y), sz = 135*cam.z;
        R.skullAura(ctx, sx, sy, sz, time + i*1.7, i ? 130 : 0); ctx.save(); ctx.translate(sx, sy); if (q.dx > 0) ctx.scale(-1, 1);
        R.boss(ctx, B.id, 0, 0, sz, time + i*3, { hue: B.hue, hurt: 0, atk: 0, g: S.t, target: [-300, -50], fx: {} }); ctx.restore();
        const cd = ((S.hgcd || {})[i] || 0) - Net.now(); ctx.textAlign = 'center'; ctx.font = `700 ${Math.max(10, 12*cam.z)}px ${FONT}`; ctx.fillStyle = '#ff8070'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5;
        ctx.fillText(`☠ ${B[S.lang]}${cd > 0 ? ' · ' + mmss(cd) : ''}`, sx, sy + 26*cam.z); ctx.shadowBlur = 0; } }); }); }
    if (vis(MIRROR_GATE.x, MIRROR_GATE.y, 300)) list.push({ y: MIRROR_GATE.y, f: () => { const [sx, sy] = w2s(MIRROR_GATE.x, MIRROR_GATE.y); const rd = Net.now() >= (S.mirrorCD || 0);
      R.mirrorGate(ctx, sx, sy, cam.z, time, rd, `🪞 ${T('mirrorGate')}`, rd ? T('mirrorChance').replace('{p}', Math.round(mirrorChance(S)*100)) : T('mirrorCD').replace('{t}', mmss(S.mirrorCD - Net.now())), mirrorCh); } });
    if (evw.active && vis(evw.x, evw.y, 500)) list.push({ y: evw.y, f: () => { const [sx, sy] = w2s(evw.x, evw.y); R.eventGate(ctx, sx, sy, cam.z, time, evw, evw.type[S.lang], S.buffEv === evw.idx); } });
    if (vis(GATE.x, GATE.y, 500)) list.push({ y: GATE.y, f: () => { const [sx, sy] = w2s(GATE.x, GATE.y); R.gate(ctx, sx, sy, cam.z, time, capped()); } });
    } /* end of Maps 1–3 */
    for (const id in others) { const o = others[id]; if (fz || !vis(o.x, o.y) || !o.pt || !petsUnlocked()) continue; /* no pet spoilers before you own one */ const px = o.x - (o.f || 1)*70, py = o.y + 6; list.push({ y: py, f: () => { const [sx, sy] = w2s(px, py); R.petDup(ctx, o.pt, sx, sy, 58*cam.z, time + 2, o.pd, s_ => R.petField(ctx, o.pt, sx, sy, s_, time + 2, o.pl)); } }); } // v2.7 pets
    { const pid = (S.hell || {}).pet; if (pid) { /* v2.11.15 pet follows: keeps a little distance, walks/hops when moving, breathes when idle, faces where it goes (faces you when idle) */
      const tx = me.x - me.face*70, ty = me.y + 6, dx = tx - petPos.x, dy = ty - petPos.y, dist = Math.hypot(dx, dy), P = petSt;
      if (dist > 600) { petPos.x = tx; petPos.y = ty; P.v = 0; }
      else { const go = dist > (P.v > 20 ? 8 : 34); /* small dead zone: it does not twitch on every step of yours */ const sp = go ? Math.min(900, 90 + dist*5) : 0; P.v += (sp - P.v)*Math.min(1, dt*8);
        if (dist > 0.5 && P.v > 1) { const st = Math.min(dist, P.v*dt); petPos.x += dx/dist*st; petPos.y += dy/dist*st; if (Math.abs(dx) > 4) P.face = dx > 0 ? 1 : -1; } }
      if (P.v < 20 && Math.abs(me.x - petPos.x) > 6) P.face = me.x > petPos.x ? 1 : -1;
      P.ph += P.v*dt*0.045; if (P.v > 30) { P.tt = (P.tt || 0) + dt; if (P.tt > 0.05) { P.tt = 0; (P.trail = P.trail || []).push({ x: petPos.x, y: petPos.y }); if (P.trail.length > 14) P.trail.shift(); } } else if (P.trail && P.trail.length) P.trail.shift(); /* golden trail */
      list.push({ y: petPos.y, f: () => { const [sx, sy] = w2s(petPos.x, petPos.y), z = cam.z, mv = Math.min(1, P.v/120), fly = PET_FLY.has(pid);
        const hop = fly ? Math.sin(time*2.6)*5*z + 10*z : -Math.abs(Math.sin(P.ph))*9*z*mv + Math.sin(time*2.2)*1.2*z*(1 - mv), sq = fly ? 1 : 1 + (mv ? 0.07*Math.cos(P.ph*2)*mv : 0.025*Math.sin(time*2.4));
        ctx.save(); ctx.translate(sx, sy); if (fly) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 16*z, 4*z, 0, 0, Math.PI*2); ctx.fill(); }
        ctx.translate(0, -hop); ctx.rotate(fly ? P.face*0.12*mv : P.face*0.05*mv*Math.sin(P.ph*2)); ctx.scale(P.face/Math.sqrt(sq), sq);
        const po = (S.hell.pets || {})[pid] || {}; R.petDup(ctx, pid, 0, 0, 58*z, time, po.dup, s_ => R.petField(ctx, pid, 0, 0, s_, time, po.lv || 1)); ctx.restore();
        if (R.petTier(po.dup || 0) === 4 && P.trail) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; P.trail.forEach((q, i) => { const [tx2, ty2] = w2s(q.x, q.y); ctx.fillStyle = `hsla(${(time*90 + i*25) % 360},100%,70%,${(i + 1)/P.trail.length*0.6})`; ctx.beginPath(); ctx.arc(tx2, ty2 - 18*z, (1 + i/4)*z, 0, Math.PI*2); ctx.fill(); }); ctx.restore(); } } }); } }
    for (const id in others) { const o = others[id]; if (fz || !vis(o.x, o.y) || (!!o.wg && hvnOn(o.x, o.y)) !== hv || (inRoom && (inMaze() || hvnRoomAt(o.x, o.y) !== hvnRoomAt(me.x, me.y)))) continue; list.push({ y: o.y, f: () => { const [sx, sy] = w2s(o.x, o.y); if (o.xl) R.xenoAura(ctx, sx, sy, cam.z*1.25, o.xl, time); o.horn = o.hn || 0; o.tail = !!o.tl; o.wing = o.wg || null; o.wingLv = o.wl | 0; const ly = (o.lf || 0)*cam.z; o.auraDim = inRoom ? 0.75 : hv && hvnWhere(o.x, o.y, S) === 3 ? 0.55 : 0; const sc = cam.z*1.25*(hv ? 1.4 : 1); R.character(ctx, sx, sy - ly, sc, o, time); nameTag(sx, sy - ly, o, sc, o.n, o.t, false, o.nk, htOf(o), hv ? o.hl : 0); } }); }
    list.push({ y: me.y, f: () => { const [sx, sy] = w2s(me.x, me.y); if ((S.xeno || {}).lv) R.xenoAura(ctx, sx, sy, cam.z*1.25, S.xeno.lv, time); const ly = (me.lift || 0)*cam.z; if (ly > 2) { ctx.fillStyle = `rgba(0,0,0,${0.25*Math.max(0, 1 - ly/300)})`; ctx.beginPath(); ctx.ellipse(sx, sy, 22*cam.z, 6*cam.z, 0, 0, Math.PI*2); ctx.fill(); }
      const sc = cam.z*1.25*(hv ? 1.4 : 1); R.character(ctx, sx, sy - ly, sc, Object.assign(me, { t: S.t, sk: S.sk, as: S.as, horn: hornLv(), tail: tailOn(), wing: wingK(), wingLv: wingLevel(), wpn: wpnOf(S), auraDim: inRoom ? 0.75 : fz ? 0.6 : hv && hvnWhere(me.x, me.y, S) === 3 ? 0.55 : 0 }), time); const M = myHv(); nameTag(sx, sy - ly, me, sc, S.name, S.t, true, S.nk, M.ht, hv ? M.hl : 0); } });
    if (fz) R.fallen.items(list, ctx, w2s, cam, time, me, vis, W, H);
    list.sort((a, b) => a.y - b.y); tags = []; if (fz) R.fallen.draw(list, ctx, w2s, cam, time, me, W, H); else list.forEach(o => o.f()); if (inRoom && inMaze()) mazeVeil(); if (hv && !inRoom && !fz && hzs.includes(2) && woodNear(cam.x, cam.y)) { R.wood.ambient(ctx, w2s, cam, time, woodNight(S), W, H); R.wood.air(ctx, W, H, time, woodNight(S)); } if (hv && !inRoom && !fz && hzs.includes(2)) R.skyIsle.air(ctx, w2s, cam, W, H, time, S, skyTurn); drawTags(); if (inRoom && inMaze()) mazeLore();
    if (onHell()) { ctx.restore(); ctx.save(); R.hellOverlay(ctx, W, H, time, hellDepth(me.y)); } // v2.7 heat
    // floaters
    floaters = floaters.filter(f => (f.life -= dt) > 0); ctx.textAlign = 'center'; ctx.font = `bold 14px ${FONT}`;
    for (const f of floaters) { const [sx, sy] = w2s(f.x, f.y), over = myTagTop && Math.abs(f.x - me.x) < 60 && Math.abs(f.y - me.y) < 160; ctx.fillStyle = f.c; ctx.globalAlpha = Math.min(1, f.life); /* yours start above your name */
      ctx.fillText(f.txt, sx, over ? myTagTop - 6 - Math.max(0, 2.2 - f.life)*24 : sy - 110*cam.z - (1.2 - f.life)*40); } ctx.globalAlpha = 1;
    ctx.restore();
    if (lvFx) { lvFx.t += dtR; if (lvFx.t > 1.7 || fight) lvFx = null; else { const [sx, sy] = w2s(me.x, me.y); R.levelLight(ctx, sx, sy, cam.z*1.25*(hv ? 1.4 : 1), lvFx.t/1.7, lvFx.big, H, time); } }
    // vignette
    R.art.vignette(ctx, W, H, '0,0,0', 0.6, 0.35);
    // gate arrow when capped
    const arrow = (wx, wy, col) => { const [gx, gy] = w2s(wx, wy); if (gx >= 0 && gx <= W && gy >= 0 && gy <= H) return; const a = Math.atan2(gy - H/2, gx - W/2); const r = Math.min(W, H)*0.38;
      ctx.save(); ctx.translate(W/2 + Math.cos(a)*r, H/2 + Math.sin(a)*r); ctx.rotate(a); ctx.globalAlpha = 0.6 + Math.sin(time*5)*0.3; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13); ctx.fill(); ctx.restore(); };
    if (!hv && capped() && !(S.best >= SPACE_CRACK.need)) arrow(GATE.x, GATE.y, '#ff3232');   /* v2.45 Heaven opens at floor 140, the Tower still goes on to 150 */
    if (!hv && S.best >= HVN.need && !S.wing) arrow(EXILE.x, EXILE.y, '#ffe08a'); /* v2.13 points to the pillar of light */
    if (!hv && evw.active && S.buffEv !== evw.idx) arrow(evw.x, evw.y, `hsl(${evw.type.h},100%,65%)`);
    if (hv && onHvn() && !fly && !FALLEN.on) { const w = hvnWhere(me.x, me.y, S), pw = room && !inMaze() && room.back && Math.abs(room.back[0] - HVN.x) < 9000 ? hvnPower(room.back[0], room.back[1] + 90, 1) : hvnPower(me.x, me.y, w), lv = Math.floor(hvS().lv), danger = pw > lv, sev = danger ? Math.min(1, Math.log2(pw/Math.max(1, lv))/1.5) : 0; /* v2.13.2 Thần Lực · v2.46 the further above you, the redder */
      dangerS += (sev - dangerS)*Math.min(1, dtR*3);
      dangerK += ((danger ? 1 : 0) - dangerK)*Math.min(1, dtR*3); /* v2.13.7 the red warning eases in/out instead of popping (no blink) */
      if (dangerK > 0.01) R.art.vignette(ctx, W, H, '215,0,12', 0.66*dangerK*(0.86 + 0.06*Math.sin(time*1.2)), 0.3); if (dangerS > 0.01) R.art.vignette(ctx, W, H, '235,0,16', 0.44*dangerS*(0.86 + 0.12*Math.sin(time*2.4)), 0.3);
      hvPwNow = pw; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; const ny = document.body.classList.contains('noticeOn') ? 24 : 0;   /* stay below the news ribbon */
      if (danger) { const f0 = W < 700 ? 14 : 20, room_ = W >= 900 ? W - 580 : W - 24, tx_ = T('hvnDanger'); ctx.font = `900 ${f0}px ${FONT}`; const wide = ctx.measureText(tx_).width + 40, fz = wide > room_ ? Math.max(10, f0*room_/wide) : f0; ctx.font = `900 ${fz}px ${FONT}`; /* v2.26 fits between the side panels */
        const tw = ctx.measureText(tx_).width + 34, y0 = 40 + ny, hh = fz + 14, pg = ctx.createLinearGradient(W/2 - tw/2, 0, W/2 + tw/2, 0); ctx.shadowBlur = 0; pg.addColorStop(0, 'rgba(40,0,8,0)'); pg.addColorStop(0.14, 'rgba(40,0,8,0.88)'); pg.addColorStop(0.86, 'rgba(40,0,8,0.88)'); pg.addColorStop(1, 'rgba(40,0,8,0)'); ctx.fillStyle = pg; ctx.fillRect(W/2 - tw/2, y0, tw, hh);
        ctx.fillStyle = `rgba(255,${Math.round(205 - 85*dangerS)},${Math.round(190 - 90*dangerS)},${0.88 + 0.12*Math.sin(time*4)})`; ctx.fillText(tx_, W/2, y0 + fz + 4); } ctx.shadowBlur = 0; }
    if (strike) { const t = strike.t, a = t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1)/1.1);   /* v2.14.0 struck down */
      if (t < 1.1) { const [px, py] = w2s(me.x, me.y); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(200,230,255,${0.9 - k*0.25})`; ctx.lineWidth = 10 - k*3; ctx.beginPath(); let x = px + (Math.random() - 0.5)*60, y = 0; ctx.moveTo(x, y); while (y < py - 20) { y += 30 + Math.random()*40; x += (Math.random() - 0.5)*70; ctx.lineTo(x, Math.min(y, py - 20)); } ctx.lineTo(px, py - 40); ctx.stroke(); }
        const g = ctx.createRadialGradient(px, py - 40, 0, px, py - 40, 260); g.addColorStop(0, 'rgba(220,240,255,0.9)'); g.addColorStop(1, 'rgba(220,240,255,0)'); ctx.fillStyle = g; ctx.fillRect(px - 260, py - 300, 520, 520); ctx.restore(); }
      ctx.fillStyle = `rgba(255,255,255,${a*(t < 1.1 ? 0.35 + 0.3*Math.random() : 1)})`; ctx.fillRect(0, 0, W, H); }
    { const rb = roomBlack(); if (rb > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, rb)})`; ctx.fillRect(0, 0, W, H); } }
    if (downfall) R.fallScene(ctx, W, H, downfall.t, time, [T('fallA'), T('fallB')]);
    { const wa = flyWhite(); if (wa > 0) { ctx.fillStyle = `rgba(${FALLEN.on || (fly && fly.fz) ? '10,4,10' : '255,252,240'},${Math.min(1, wa)})`; ctx.fillRect(0, 0, W, H); } } /* flight whiteout */
    if (olyGo) R.oly.climb(ctx, W, H, Math.min(1, olyGo.t/OLY_CLIMB), olyGo.up, time);
    if (woodTurn && !woodTurn.hold && woodTurn.t > woodT0()) R.wood.flip(ctx, W, H, Math.min(1, woodFlipAt()), !!woodTurn.to);
    drawMinimap();
  }
  /* v2.27 labels sit above the highest wing, hat or horn, with no box; drawn after all characters */
  let tags = [], myTagTop = 0;
  function nameTag(sx, sy, c, sc, n, t, isMe, nk, ht, hl){
    const H = ht > 0 ? HV_TITLES[ht - 1] : null;
    tags.push({ x: sx, y: sy - sc*(R.lookTop(c) + 4), name: n, me: isMe, lv: hl || 0, nick: nk && nk !== 'none' ? `「${byId(NICKS, nk)[S.lang]}」` : '',
      title: H ? H[S.lang === 'vi' ? 1 : 0] : tn(t), c1: H && H[2], c2: H && H[3], color: H ? H[3] : R.auraStyle(t).rainbow ? `hsl(${(time*90)%360},100%,70%)` : titleColor(t) });
  }
  function drawTags(){ const k = Math.max(0.95, Math.min(1.3, cam.z*1.45)); tags.sort((a, b) => a.me - b.me); for (const o of tags) { const top = R.nameTag(ctx, o.x, o.y, k, o, time, FONT); if (o.me) myTagTop = top; } tags = []; }
  // v2.17.3 — the minimap follows you and draws only what is around you (it used to show the whole map)
  const MM_SPAN = { heaven: 6500, world: 3600 };                                  // world units across
  const MM_BIOME = ['#40321f', '#24384a', '#463c22', '#34264a', '#24423a', '#46262a'];
  const MM_HV = { hub: '#a8946a', garden: '#4f8a60', city: '#8a90a8', ruin: '#8c7a64', library: '#7a66a4', gate: '#b8a050' };
  const MM_DECO = { rock: '#8a8480', tree: '#4f9a58', pillar: '#c8b890', crystal: '#a890ff', torch: '#ff9a40', skull: '#d8d0c0' };
  function mmDot(x, y, r, col){ mctx.fillStyle = col; mctx.beginPath(); mctx.arc(x, y, r, 0, 7); mctx.fill(); }
  function mmDiamond(x, y, r, col){ mctx.fillStyle = col; mctx.beginPath(); mctx.moveTo(x, y - r); mctx.lineTo(x + r, y); mctx.lineTo(x, y + r); mctx.lineTo(x - r, y); mctx.closePath(); mctx.fill(); mctx.strokeStyle = 'rgba(0,0,0,0.7)'; mctx.lineWidth = 1; mctx.stroke(); }
  function mmArch(x, y, col){ mctx.strokeStyle = col; mctx.lineWidth = 2; mctx.beginPath(); mctx.moveTo(x - 3.5, y + 4); mctx.lineTo(x - 3.5, y - 3); mctx.moveTo(x + 3.5, y + 4); mctx.lineTo(x + 3.5, y - 3); mctx.moveTo(x - 6, y - 3.5); mctx.lineTo(x + 6, y - 3.5); mctx.stroke(); }
  // a marker for an important place: stays on the rim, pointing the way, while the place is out of range
  function mmPin(p, x, y, draw){ const s = mm.width, c = s/2, pad = 7; let [a, b] = p(x, y); const m = Math.max(Math.abs(a - c), Math.abs(b - c)); if (m > c - pad) { const f = (c - pad)/m; a = c + (a - c)*f; b = c + (b - c)*f; } draw(a, b); }
  /* v3.0.9 the bosses the Levels map may show: those that stand in the open and can be seen. One in a building only after you have beaten it once in your life, a hidden one never before it shows itself */
  function lvBosses(zid, oL){ const H = hvS(), out = [], add = (id, x, y, hall) => { const D = HV_BOSS[id]; if (!D || !(H.kills[id] || hvBossShown(id, S)) || (hall && !(H.ever || {})[id])) return; out.push({ id, x, y, hall, down: !!H.kills[id] }); };
    if (oL) { add(oL.boss, oL.cx, oL.cy + OLY_BOSS[1]); return out; } if (zid === 7) { const [x, y] = [HVN.x + HVN.top.dx, HVN.y + HVN.top.dy - 300]; add(HVN.top.boss, x, y); return out; }
    const z = hvnZone(zid); for (const [id, dx, dy] of z.boss || []) add(id, ...hvnPt(z, dx, dy));
    for (const d of hvnDoors()) for (const b of (HVN.rooms[d.room] || {}).boss || []) if (Math.hypot(d.x - HVN.x - z.x, d.y - HVN.y - z.y) < 12000 && hvnWhere(d.x, d.y + 150, S) === zid) add(b[0], d.x, d.y, d.room); return out; }
  /* v2.23.0 the area map (like Inflation RPG): the land of this region cut into level areas. Opened by the Levels button only */
  function openLevelMap(){ const w = hvnWhere(me.x, me.y, S), zid = typeof w === 'number' ? w : w.link[w.t < 0.5 ? 0 : 1]; if (!zid || zid > 7) return;
    const z = zid === 7 ? { p: 0 } : hvnZone(zid), oL = z.polys ? olyLayerAt(me.x, me.y) || OLY[0] : null, M = oL ? olyLevelMap(oL) : zid === 2 ? (skyOnIsle(me.x, me.y) ? skyLevelMap() : woodLevelMap()) : zid === 6 ? gateLevelMap() : zid === 7 ? dayLevelMap(me.x, me.y) : hvnLevelMap(z), lv = Math.floor(hvS().lv), [x0, y0, x1, y1] = M.box, bw = x1 - x0, bh = y1 - y0;
    const cw = Math.min(innerWidth*0.94 - 40, 720), k = Math.min(cw/bw, innerHeight*0.7/bh), W2 = Math.round(bw*k), H2 = Math.round(bh*k), dpr = Math.min(2, devicePixelRatio || 1);
    $('zoneCard').classList.remove('show');
    modal(`<div class="lvTitle">${esc(T('hz' + zid) + (oL ? ' · ' + oL[S.lang] : ''))}</div><div id="lvEv" data-w="${zevWin() + '|' + zevOpen()}">${esc(zevClock())}</div><canvas id="lvCanvas" width="${Math.round(W2*dpr)}" height="${Math.round(H2*dpr)}" style="width:${W2}px;height:${H2}px"></canvas><div style="margin-top:8px"><button class="btn" data-close>${T('close')}</button></div>`);
    const c = $('lvCanvas').getContext('2d'), P = (x, y) => [(x - x0)*k, (y - y0)*k], disc = () => { c.beginPath(); for (const [x, y, r] of M.clip) { const [a, b] = P(x, y); c.moveTo(a + r*k, b); c.arc(a, b, r*k, 0, Math.PI*2); } for (const [ax, ay, bx, by] of M.boxes || []) { const [a, b] = P(ax, ay); c.rect(a, b, (bx - ax)*k, (by - ay)*k); } for (const Q_ of M.polys || []) { Q_.forEach(([x, y], i) => { const [a, b] = P(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.closePath(); } };
    c.scale(dpr, dpr); c.fillStyle = '#1a2250'; c.fillRect(0, 0, W2, H2);
    c.strokeStyle = '#c8b080'; c.lineWidth = Math.max(3, HVN.bw*k*0.8); c.beginPath(); const on = q => M.clip.some(([x, y, r]) => Math.hypot(q[0] - x, q[1] - y) < r + 50) || (M.boxes || []).some(([ax, ay, bx, by]) => q[0] > ax - 50 && q[0] < bx + 50 && q[1] > ay - 50 && q[1] < by + 50); for (const s of hvnSegs()) if (s.z === zid && on(s.a) && on(s.b)) { c.moveTo(...P(...s.a)); c.lineTo(...P(...s.b)); } c.stroke();
    disc(); c.strokeStyle = '#f0dca8'; c.lineWidth = 4; c.stroke();   /* coast line: half of it stays outside the fills */
    c.save(); disc(); c.clip();
    const ranks = [...new Set([M.fills ? 0 : z.p, ...(M.cells.map(q => q[4]))])].sort((a, b) => a - b), col = p => { if (!p) return '#dfe7f5'; const i = ranks.filter(v => v > 0).indexOf(p), n = Math.max(1, ranks.filter(v => v > 0).length - 1), t = i/n; return `hsl(${(130 - t*190 + 360) % 360},${42 + t*8}%,${46 - t*14}%)`; };
    c.fillStyle = col(z.p); c.fillRect(0, 0, W2, H2);
    for (const [Q_, p] of M.fills || []) { c.beginPath(); Q_.forEach(([x, y], i) => { const [a, b] = P(x, y); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.closePath(); c.fillStyle = col(p); c.fill(); c.strokeStyle = 'rgba(255,250,225,0.8)'; c.lineWidth = 1.5; c.stroke(); }
    for (const [a0, b0, a1, b1, p] of M.cells) { const [a, b] = P(a0, b0), [d, e] = P(a1, b1); c.fillStyle = col(p); c.fillRect(a, b, d - a + 0.6, e - b + 0.6); }
    c.beginPath(); for (const [a0, b0, a1, b1] of M.lines) { c.moveTo(...P(a0, b0)); c.lineTo(...P(a1, b1)); } c.strokeStyle = 'rgba(176,224,255,0.95)'; c.lineWidth = 1.8; c.stroke(); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const fs = W2 < 420 ? 11 : 15, es = W2 < 420 ? 9 : 12, taken = [], hit = (a, b, w, h) => taken.some(q => Math.abs(a - q[0]) < (w + q[2])/2 && Math.abs(b - q[1]) < (h + q[3])/2);
    /* v3.0.9 find a free place near (a, b), first of all right there */
    const put = (a, b, w, h, tries) => { let r = null; for (const [dx, dy] of tries) { const x = Math.max(w/2 + 3, Math.min(W2 - w/2 - 3, a + dx)), y = Math.max(h/2 + 2, Math.min(H2 - h/2 - 2, b + dy)); if (!r) r = [x, y]; if (!hit(x, y, w, h)) { r = [x, y]; break; } } taken.push([...r, w, h]); return r; };
    const say = (key, a, b, h0, w0) => { const e = zevHere(key); if (!e) return; const t = e.e.n[hvLang()].replace(' · ', ' ') + ' · ' + e.left; c.font = `800 ${es}px ${FONT}`; const w = c.measureText(t).width + 4, d = (h0 + 1)/2 + (es + 2)/2 + 0.5, [x, y] = put(a, b, w, es + 2, [[0, d], [0, -d], [(w + w0)/2 + 4, 0], [-(w + w0)/2 - 4, 0], [0, d + es], [0, -d - es]]); c.strokeStyle = 'rgba(6,14,30,0.92)'; c.lineWidth = 4; c.strokeText(t, x, y); c.fillStyle = '#a8f0ff'; c.fillText(t, x, y); };
    c.font = `900 ${fs}px ${FONT}`; for (const [x, y, p] of M.labels) { const [a, b] = P(x, y); taken.push([a, b, c.measureText(num(p)).width + 4, fs + 1]); }
    for (const q of lvBosses(zid, oL)) { const [a, b] = P(q.x, q.y); if (a < 0 || b < 0 || a > W2 || b > H2) continue; const s = fs*1.45, [x, y] = put(a, b, s, s, [[0, 0], [0, -s], [0, s], [s*1.3, 0], [-s*1.3, 0], [s*1.3, -s], [-s*1.3, -s], [s*2, 0], [-s*2, 0]]); c.save(); if (q.down) c.globalAlpha = 0.4; else { c.fillStyle = '#d01030'; c.strokeStyle = '#ffd9a0'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, s*0.56, 0, 7); c.fill(); c.stroke(); } Icons.draw(c, 'skull', x, y, s*0.8); c.restore(); }
    c.font = `900 ${fs}px ${FONT}`;
    for (const [x, y, p] of M.labels) { const [a, b] = P(x, y), t = num(p); c.strokeStyle = 'rgba(10,8,24,0.85)'; c.lineWidth = 4; c.strokeText(t, a, b); c.fillStyle = p > lv ? '#ffc2bc' : '#ffffff'; c.fillText(t, a, b); }
    for (const [x, y, p] of M.labels) { c.font = `900 ${fs}px ${FONT}`; say(zevKeyAt(x, y, p) || zevKeyAt(x, y), ...P(x, y), fs, c.measureText(num(p)).width); }
    const [mx, my] = P(Math.max(x0, Math.min(x1, me.x)), Math.max(y0, Math.min(y1, me.y))); c.fillStyle = '#ff3050'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(mx, my, 5, 0, Math.PI*2); c.fill(); c.stroke(); }
  function drawMinimap(){
    if (onHvn() && inMaze()) { const K = hvS().kills;
      R.hvlMinimap(mctx, mm.width, maze, me, r => { if (r.type === 'entry') return '#7fd6ff'; const i = maze.keepers.indexOf(r.id);
        return i >= 0 && !K[HVL_KEEPERS[i]] ? '#ff3048' : r.id === maze.heart && !K.h_ophanim ? '#d080ff' : r.id === maze.ids.seal ? (maze.doorOpen ? '#ffffff' : '#ffd040') : null; }); return; }
    if (onHvn() && room) { const s = mm.width; mctx.fillStyle = 'rgba(20,16,24,0.9)'; mctx.fillRect(0, 0, s, s); mctx.strokeStyle = '#e0bc60'; mctx.strokeRect(s*0.15, s*0.2, s*0.7, s*0.6); const R0 = HVN.rooms[room.kind]; mctx.fillStyle = '#ff4060'; mctx.fillRect(s*0.15 + (me.x - R0.x + R0.w/2)/R0.w*s*0.7 - 2.5, s*0.2 + (me.y - R0.y + R0.h)/R0.h*s*0.6 - 2.5, 5, 5); return; }
    if (onHvn() && skyOnIsle(me.x, me.y)) { R.skyIsle.map(mctx, mm.width, me, S, skyTurn, time); return; }   /* v2.44 the whole ring at once */
    const hv = onHvn(), s = mm.width, span = hv ? MM_SPAN.heaven : MM_SPAN.world, k = s/span, p = (x, y) => [s/2 + (x - me.x)*k, s/2 + (y - me.y)*k];
    const near = (x, y, r) => Math.abs(x - me.x) < span/2 + r && Math.abs(y - me.y) < span/2 + r;
    mctx.save(); mctx.clearRect(0, 0, s, s); mctx.fillStyle = hv ? '#22305c' : '#06040a'; mctx.fillRect(0, 0, s, s);
    if (hv) mmHeaven(p, k, near); else mmWorld(p, k, near); if (hv && FALLEN.on) R.fallen.map(mctx, p, k, near, s, time, mmPin);
    for (const id in others) { const o = others[id]; if (FALLEN.on) break; if (!hv === !hvnOn(o.x, o.y, S)) mmPin(p, o.x, o.y, (a, b) => { mctx.fillStyle = titleColor(o.t); mctx.fillRect(a - 2, b - 2, 4, 4); }); }
    mmDot(s/2, s/2, 4.2, '#000'); mmDot(s/2, s/2, 3, hv ? '#ff4060' : '#fff');
    mctx.strokeStyle = 'rgba(255,255,255,0.2)'; mctx.lineWidth = 1; mctx.strokeRect(0.5, 0.5, s - 1, s - 1); mctx.restore();
  }
  // Maps 1–3 share one plane
  function mmWorld(p, k, near){
    const W0 = R.WORLD;
    if (near(0, 0, W0)) {
      const [ax, ay] = p(-W0, -W0), side = W0*2*k, [ox, oy] = p(0, 0);
      mctx.save(); mctx.beginPath(); mctx.rect(ax, ay, side, side); mctx.clip();
      for (let i = 0; i < 6; i++) { const a0 = -Math.PI + i*Math.PI/3; mctx.fillStyle = MM_BIOME[i]; mctx.beginPath(); mctx.moveTo(ox, oy); mctx.arc(ox, oy, W0*3*k, a0, a0 + Math.PI/3 + 0.01); mctx.closePath(); mctx.fill(); }
      const g = mctx.createRadialGradient(ox, oy, 0, ox, oy, 700*k); g.addColorStop(0, 'rgba(190,170,255,0.45)'); g.addColorStop(1, 'rgba(190,170,255,0)'); mctx.fillStyle = g; mctx.fillRect(ox - 700*k, oy - 700*k, 1400*k, 1400*k);
      mctx.globalAlpha = 0.6; for (const d of DECOR) if (near(d.x, d.y, 60)) { const [a, b] = p(d.x, d.y); mctx.fillStyle = MM_DECO[d.ty] || '#6a7a50'; mctx.fillRect(a - 1, b - 1, d.ty === 'grass' ? 1 : 2, d.ty === 'grass' ? 1 : 2); }
      mctx.restore(); mctx.strokeStyle = 'rgba(255,220,150,0.5)'; mctx.lineWidth = 1.5; mctx.strokeRect(ax, ay, side, side);
    }
    if (S.xenoOpen && near(XENO.x, (XENO.y - W0)/2, 4000)) { // Map 2: the road up, then the island
      const box = (x0, y0, x1, y1) => { const [a, b] = p(x0, y0); mctx.fillRect(a, b, (x1 - x0)*k, (y1 - y0)*k); }, oval = (x, y, rx, ry) => { const [a, b] = p(x, y); mctx.beginPath(); mctx.ellipse(a, b, rx*k, ry*k, 0, 0, 7); mctx.fill(); };
      mctx.fillStyle = '#2a7080'; box(XENO.x - XENO.road, XENO.y + 1640, XENO.x + XENO.road, -W0 + 100);
      mctx.fillStyle = '#1f5862'; oval(XENO.x, XENO.y, 720, 720); box(XENO.x - 520, XENO.y + 500, XENO.x + 520, XENO.y + 1650); box(XENO.x - 460, XENO.y - 1750, XENO.x + 460, XENO.y - 500); for (const q of [-1, 1]) oval(XENO.x + q*1150, XENO.y, 720, 500);
      mctx.fillStyle = '#40d8e8'; for (const [x, y] of XENO_SPOTS.craters) oval(XENO.x + x, XENO.y + y, XENO.crater*0.6, XENO.crater*0.6);
      for (const w of ['core', 'spire']) { const [x, y] = xenoAbs(XENO_SPOTS[w]); if (near(x, y, 100)) mmDiamond(...p(x, y), 3.5, '#c0ffff'); }
    }
    if (S.hgOpen && me.y > HELL.y0 - 3000) { // Map 3: the floor only, never the maze walls
      const lim = hellLimitY(S), box = (x0, y0, x1, y1) => { if (y1 <= y0) return; const [a, b] = p(x0, y0); mctx.fillRect(a, b, (x1 - x0)*k, (y1 - y0)*k); }, cw = MAZE.cell/2 - MAZE.wall/2;
      mctx.fillStyle = '#5a2018'; box(HELL.x - HELL.w*0.85, HELL.y0 - 40, HELL.x + HELL.w*0.85, Math.min(lim, HELL.y0 + 520));
      for (let i = 0; i <= HELL.halls; i++) { const lo = i ? hallY(i - 1) : HELL.y0, hi = i < HELL.halls ? hallY(i) : hallY(HELL.halls - 1) + HELL.gap; if (lo > lim || !near(HELL.x, (lo + hi)/2, (hi - lo)/2 + MAZE.cols*MAZE.cell/2)) continue;
        const m = mazeOf(i); mctx.fillStyle = '#44180f'; box(m.x0, m.top, m.x0 + m.C*MAZE.cell, Math.min(lim, m.bot)); mctx.fillStyle = '#5a2018'; box(HELL.x - cw, m.top - 700, HELL.x + cw, Math.min(lim, m.top)); box(HELL.x - cw, m.bot, HELL.x + cw, Math.min(lim, m.bot + 700)); }
      for (let i = 0; i < HELL.halls; i++) { const y = hallY(i); if (y > lim || !near(HELL.x, y, 800)) continue; const [a, b] = p(HELL.x, y), r = (HELL.plaza + 160)*k; mctx.fillStyle = '#8a3020'; mctx.beginPath(); mctx.ellipse(a, b, r, r/1.3, 0, 0, 7); mctx.fill(); mmDiamond(a, b, 3.5, '#ffb060'); }
    }
    if (Math.abs(me.x) > W0 + 500 || Math.abs(me.y) > W0 + 500) return;           // the markers below all belong to Map 1
    for (const i of S.wells) if (near(...WELLS[i], 0)) mmDot(...p(...WELLS[i]), 3, '#6fe');
    for (const i of S.stelae) if (near(...STELAE[i], 0)) { const [a, b] = p(...STELAE[i]); mctx.fillStyle = '#ca6'; mctx.fillRect(a - 2, b - 2, 4, 4); }
    for (const i of S.riftSeen || []) if (near(RIFTS[i][0], RIFTS[i][1], 0)) mmDiamond(...p(RIFTS[i][0], RIFTS[i][1]), 4, riftReady(i) ? RIFT_RANKS[RIFTS[i][2]].c : '#555');
    { const pool = unlockedBosses(S.t), now = Net.now(); for (let i = 0; i < ROAMERS.length; i++) { const r = roamerAt(i, now, pool); if (now >= ((S.roamCD || {})[i] || 0) && near(r.x, r.y, 0) && Math.hypot(r.x - me.x, r.y - me.y) <= 1400) mmDot(...p(r.x, r.y), 3, '#b060ff'); } }
    { const ready = Net.now() >= (S.mirrorCD || 0), put = (a, b) => { mctx.fillStyle = ready ? '#ff6a80' : '#555'; mctx.beginPath(); mctx.ellipse(a, b, 2.5, 4, 0, 0, 7); mctx.fill(); }; if (ready) mmPin(p, MIRROR_GATE.x, MIRROR_GATE.y, put); else if (near(MIRROR_GATE.x, MIRROR_GATE.y, 0)) put(...p(MIRROR_GATE.x, MIRROR_GATE.y)); }
    if (S.sanctSeen) mmPin(p, SANCTUM.gate[0], SANCTUM.gate[1], (a, b) => mmArch(a, b, sanctCursed() ? '#ff2a60' : '#ffd040'));
    if (S.best >= MAX_TITLE) { mmPin(p, HELL_GATE.x, HELL_GATE.y, (a, b) => mmArch(a, b, S.hgOpen ? '#ff3020' : '#a02020')); mmPin(p, XENO.gate[0], XENO.gate[1], (a, b) => mmArch(a, b, '#40f0ff')); }
    const ev = eventAt(Net.now()); if (ev.active && S.buffEv !== ev.idx) mmPin(p, ev.x, ev.y, (a, b) => mmDot(a, b, 4 + Math.sin(time*6)*1.2, `hsl(${ev.type.h},100%,65%)`));
    mmPin(p, GATE.x, GATE.y, (a, b) => { mctx.fillStyle = '#000'; mctx.fillRect(a - 4, b - 4, 8, 8); mctx.fillStyle = '#f33'; mctx.fillRect(a - 3, b - 3, 6, 6); });   // the next boss gate
  }
  // Map 4
  function mmHeaven(p, k, near){
    const poly = (pts, w, col) => { mctx.strokeStyle = col; mctx.lineWidth = w; mctx.lineJoin = 'round'; mctx.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = p(x, y); i ? mctx.lineTo(a, b) : mctx.moveTo(a, b); }); mctx.stroke(); };
    const fixed = hvnBridgeFixed(S), open = hvnStairOpen(S), lerp = (s, t) => [s.a[0] + (s.b[0] - s.a[0])*t, s.a[1] + (s.b[1] - s.a[1])*t];
    for (const s of hvnSegs()) { if (hvnCut(s, S)) continue; const w = Math.max(2, s.w*k), col = '#d8c8a0'; if (s.gap && !fixed) { poly([s.a, lerp(s, s.gap[0])], w, col); poly([lerp(s, s.gap[1]), s.b], w, col); } else poly([s.a, s.b], w, col); }
    { const fill = (P, ox, oy, col) => { mctx.beginPath(); P.forEach(([x, y], i) => { const [a, b] = p(ox + x, oy + y); i ? mctx.lineTo(a, b) : mctx.moveTo(a, b); }); mctx.closePath(); mctx.fillStyle = col; mctx.fill(); mctx.strokeStyle = 'rgba(255,250,225,0.7)'; mctx.lineWidth = 1; mctx.stroke(); };   /* v2.47 */
      if (open) { for (const f of FLIGHTS) if (near(HVN.x + (f.a[0] + f.b[0])/2, HVN.y + (f.a[1] + f.b[1])/2, f.l/2)) poly([[HVN.x + f.a[0], HVN.y + f.a[1]], [HVN.x + f.b[0], HVN.y + f.b[1]]], Math.max(2, DAY_W*k), '#ffe9a0'); for (const d of DAYS) if (near(HVN.x + d.x, HVN.y + d.y, d.r)) fill(d.poly, HVN.x + d.x, HVN.y + d.y, R.days.MM[d.k]); }
      const [gx, gy] = gateWorld(0, 0); if (near(gx, gy, 6000)) { fill(GATE_PIER, gx, gy, '#d8c8a0'); for (const w of GATE_WINGS) fill(w.poly, gx, gy, R.sgate.MM[w.k]); mmDot(...p(gx, gy), GATE_COURT*k, '#fff0c0'); } }
    const oL = olyLayerAt(me.x, me.y) || (near(HVN.x + HVN.zones[3].x, HVN.y + HVN.zones[3].y, 6500) ? OLY[0] : null);
    if (oL) { const shape = P => { mctx.beginPath(); P.forEach(([x, y], i) => { const [a, b] = p(oL.cx + x, oL.cy + y); i ? mctx.lineTo(a, b) : mctx.moveTo(a, b); }); mctx.closePath(); };
      for (const P of oL.water) { shape(P); mctx.fillStyle = oL.k === 'forge' ? '#b0401a' : oL.k === 'under' ? '#0c1c28' : '#2a7898'; mctx.fill(); }
      mctx.strokeStyle = 'rgba(255,244,210,0.85)'; mctx.lineWidth = 2; for (const f of oL.walk) { shape(f.P); mctx.stroke(); }
      mctx.fillStyle = R.oly.TH[oL.k].top; for (const f of oL.walk) { shape(f.P); mctx.fill(); }
      for (const [dy, on] of [[OLY_UP[1], oL.i < OLY_UNDER - 1], [OLY_DOWN[1], oL.i > 0], [OLY_HOME[1], oL.i === OLY_UNDER - 1 && olyDown(S, oL.boss)]]) if (on) mmDot(...p(oL.cx, oL.cy + dy), 3.2, '#ffd86a');
      if (!FALLEN.on && hvBossShown(oL.boss, S) && !hvS().kills[oL.boss]) mmDiamond(...p(oL.cx, oL.cy + OLY_BOSS[1]), 4.5, '#ff3048'); if (oL.i) return; }
    if (skyRun(S) && near(...woodWorld(...SKY_BOW_FROM), 9500)) R.skyIsle.BOW.forEach((c, i) => poly(SKY_BOW.pts.map(([x, y]) => woodWorld(x + (i - 3)*58, y)), Math.max(1, 60*k), c));   /* v2.44 */
    if (near(HVN.x + WOOD_AT[0], HVN.y + WOOD_AT[1], 10000)) { const night = woodNight(S);
      for (const w of WOOD_PATHS) { const can = woodCan(w, S); if (w.when === 'f' && !can) continue; const col = w.when === 'f' ? '#b8f070' : !can ? 'rgba(255,255,255,0.13)' : w.when === 'a' ? '#a88a60' : w.when === 's' ? '#ffd860' : '#8cb4ff'; poly(w.pts.map(([x, y]) => woodWorld(x, y)), Math.max(1.5, w.w*k*(can ? 0.8 : 0.3)), col); }
      for (const c of WOOD) { if (!near(...woodWorld(c.x, c.y), c.r)) continue; mctx.beginPath(); c.poly.forEach(([x, y], i) => { const [a, b] = p(...woodWorld(x, y)); i ? mctx.lineTo(a, b) : mctx.moveTo(a, b); }); mctx.closePath(); mctx.fillStyle = night ? '#2c4a6c' : '#4f8a60'; mctx.fill(); }
      for (const [ci, dx, dy] of WOOD_WHEELS) { const [x, y] = woodWorld(WOOD[ci].x + dx, WOOD[ci].y + dy); if (near(x, y, 200)) { mmDot(...p(x, y), 4, night ? '#9cc0ff' : '#ffd860'); mmDot(...p(x, y), 1.8, '#201408'); } } }
    for (const z of HVN.zones) { const ox = HVN.x + z.x, oy = HVN.y + z.y;
      for (const [x0, y0, x1, y1] of z.rects || []) if (near(ox + (x0 + x1)/2, oy + (y0 + y1)/2, Math.max(x1 - x0, y1 - y0))) { const [a, b] = p(ox + x0, oy + y0); mctx.fillStyle = MM_HV[z.k] || '#8a90a8'; mctx.fillRect(a, b, (x1 - x0)*k, (y1 - y0)*k); }
      if (z.id === 5 && near(ox, oy - 700, 2600)) { const [a, b] = p(ox - 2000, oy - 1300); mctx.fillStyle = '#b9aadc'; mctx.fillRect(a, b, 4000*k, 1300*k); const [c, d] = p(ox, oy - 1900); mctx.beginPath(); mctx.moveTo(a + 1100*k, b); mctx.lineTo(c, d); mctx.lineTo(a + 2900*k, b); mctx.fill(); }
      for (const [dx, dy, r] of z.isles) if (!z.port && near(ox + dx, oy + dy, r)) { const [a, b] = p(ox + dx, oy + dy); mmDot(a, b, r*k + 1, 'rgba(235,240,255,0.75)'); mmDot(a, b, r*k, MM_HV[z.k] || '#8a90a8'); }
      for (const [dx, dy, r] of z.terr || []) if (near(ox + dx, oy + dy, r)) { const [a, b] = p(ox + dx, oy + dy); mmDot(a, b, r*k, 'rgba(255,255,255,0.09)'); mctx.strokeStyle = 'rgba(255,255,255,0.35)'; mctx.lineWidth = 1; mctx.beginPath(); mctx.arc(a, b, r*k, 0, 7); mctx.stroke(); }
      if (z.plan) mmPlan(z, ox, oy, p, k, near, poly);
      for (const [id, dx, dy] of z.polys ? [] : z.boss || []) if (!FALLEN.on && near(ox + dx, oy + dy, 0) && !hvS().kills[id] && hvBossShown(id, S)) mmDiamond(...p(ox + dx, oy + dy), 4.5, '#ff3048');
      mmPin(p, ox, oy, (a, b) => { const s = mm.width; if (Math.min(a, b, s - a, s - b) <= 7.5) { mmDot(a, b, 3.2, '#000'); mmDot(a, b, 2.2, MM_HV[z.k] || '#fff'); } });   // which way the other regions lie
    }
  }
  function mmPlan(z, ox, oy, p, k, near, poly){
    const box = (x, y, w, h, col) => { if (!near(x + w/2, y + h/2, Math.max(w, h)/2)) return; const [a, b] = p(x, y); mctx.fillStyle = col; mctx.fillRect(a, b, Math.max(1.5, w*k), Math.max(1.5, h*k)); };
    const oval = (x, y, rx, ry, col) => { if (!near(x, y, Math.max(rx, ry))) return; const [a, b] = p(x, y); mctx.fillStyle = col; mctx.beginPath(); mctx.ellipse(a, b, Math.max(1, rx*k), Math.max(1, ry*k), 0, 0, 7); mctx.fill(); };
    const COURT = { cobble: '#a89a88', sand: '#c8b078', marble: '#d8d8e0', road: '#b0a48c' };
    for (const [x, y, rx, ry, tex, round] of z.plan.courts) round ? oval(ox + x, oy + y, rx, ry, COURT[tex] || '#b0a48c') : box(ox + x - rx, oy + y - ry, rx*2, ry*2, COURT[tex] || '#b0a48c');
    for (const [x, y, rx, ry] of z.plan.lawns) oval(ox + x, oy + y, rx, ry, '#5c9460');
    for (const [w, ...q] of z.plan.lanes) { const pts = []; for (let i = 0; i + 1 < q.length; i += 2) pts.push([ox + q[i], oy + q[i + 1]]); poly(pts, Math.max(1.5, w*k), '#c8b890'); }
    if (z.id === 3) poly([[ox, oy + 5900], [ox, oy - 3100]], 300*k, '#d8c8a0');                    // the great avenue
    for (const d of z.deco) { const t = d[0], x = ox + d[1], y = oy + d[2]; if (!near(x, y, 1400)) continue;
      if (t === 'house') { const e = HOUSE_W[d[3] || 0]; box(x + e[0], y - 260, e[1] - e[0], 260, '#a8584a'); }
      else if (t === 'cathedral') box(x - 1300, y - 620, 2600, 620, '#e8e0f0'); else if (t === 'hall') box(x - 450, y - 260, 900, 260, '#b86a50');
      else if (t === 'dome') oval(x, y - 120, 190*(d[3] || 1), 150*(d[3] || 1), '#6a8ad8');
      else if (t === 'spire' || t === 'megatower') oval(x, y, t === 'spire' ? 130 : 260, t === 'spire' ? 130 : 260, '#e8e0f0');
      else if (t === 'gateP') oval(x, y, 70, 70, '#e8e0d0'); else if (t === 'colonnade') box(x - 380, y - 90, 760, 90, '#d8d0c0');
      else if (t === 'lake') oval(x, y, 320, 230, '#58b0e8'); else if (t === 'bigfountain' || t === 'fountain') oval(x, y, 180, 180, '#80d0ff');
      else if (t === 'oak' || t === 'cypress') oval(x, y, 60, 60, '#2f6e42'); else if (t === 'silvertree') oval(x, y, 80, 80, '#8fd0c0'); else if (t === 'worldsapling') oval(x, y - 100, 420, 320, '#a8e8d8'); else if (t === 'firsttemple') box(x - 800, y - 380, 1600, 380, '#f4ecd0'); else if (t === 'windmill' || t === 'belltower' || t === 'scales') oval(x, y - 110, 200, 200, '#ffd86a'); else if (t === 'treehouse') oval(x, y - 200, 380, 330, '#7fd8c0'); else if (t === 'halogate') { oval(x - 1000, y, 220, 220, '#ffffff'); oval(x + 1000, y, 220, 220, '#ffffff'); box(x - 780, y - 40, 1560, 80, '#ffe08a'); } else if (t === 'stall') box(x - 80, y - 90, 160, 90, '#e0a850'); else if (t === 'shrine') box(x - 220, y - 220, 440, 220, '#ffe9a0'); }
    const P = z.palace; if (P) { box(ox + P.x0, oy + P.y0, P.x1 - P.x0, P.y1 - P.y0, '#f0e4c0'); }
  }

  // ---------------- Draw fight ----------------
  function drawFight(dt){ R.liteFight = R.lite; try { drawFight_(dt); } finally { R.liteFight = 0; } }
  function drawFight_(dt){
    const f = fight, boss = f.kind !== 'pvp';
    // background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (boss) { bg.addColorStop(0, '#000'); bg.addColorStop(0.6, `hsl(${f.hue},40%,5%)`); bg.addColorStop(1, `hsl(${f.hue},50%,9%)`); }
    else { bg.addColorStop(0, '#07060f'); bg.addColorStop(1, '#1a1530'); }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const floorY = H*0.78;
    ctx.save(); if (f.shake > 0) { ctx.translate((Math.random() - 0.5)*f.shake, (Math.random() - 0.5)*f.shake); f.shake = Math.max(0, f.shake - dt*30); }
    if (f.hvId === 'h_hades' || f.hvId === 'h_skollhati' || f.hvId === 'h_yggdrasil') R.dread(ctx, f.hvId, W, H, floorY, time, f.Rt.fx.ph);   /* v3.0.1 */
    if (f.tower) R.towerArena(ctx, W, H, floorY, f.tower.fl, time, f.tower.guardian);
    // floor perspective lines
    ctx.strokeStyle = boss ? `hsla(${f.hue},60%,30%,0.25)` : 'rgba(150,140,255,0.15)'; ctx.lineWidth = 1;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W/2 + i*30, floorY - 70); ctx.lineTo(W/2 + i*W*0.12, H); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const y = floorY - 70 + Math.pow(i/8, 2)*(H - floorY + 70); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const sc = Math.min(W, H)/520;
    const FR = f.kind === 'hvboss' && R.bossFrame && R.bossFrame[f.B.id] || null, psc = sc*(FR ? FR.pl : 1), body = !!(FR && FR.body); let faceUp = 0, numX = 0;   /* v2.30 giants · faceUp: how high a colossus' face is (px) */
    const lx = W*(body ? 0.2 : 0.24), rx = W*(body ? 0.69 : 0.72);
    let FA = null, G = null;
    // boss / right side
    if (boss) {
      const S0_ = Math.min(H*(f.tower ? 0.72 : 0.62), W*(f.tower ? 0.5 : 0.45)) * (f.tower ? Math.min(1.12, 0.9 + f.tower.fl/150) * (f.tower.guardian ? 1.12 : 1) : (0.85 + subOf(f.g)/20*0.25) * (isRealmEnd(f.g) ? 1.15 : 1));
      let S_ = Math.min(S0_, floorY*0.74)*(f.kind === 'hvboss' ? 0.52 : f.kind === 'hvmob' ? (f.hvElite ? 0.48 : 0.42) : 1); /* v2.14.0 Heaven foes are drawn ~2 S tall */
      const BX = R.bossBox && R.bossBox[f.B.id]; if (body) { S_ = FR.face ? Math.min(floorY*0.66/(FR.face - FR.sink), W*0.44/FR.hw) : Math.min(floorY/3.75, W*0.19); if (FR.face) faceUp = (FR.face - FR.sink)*S_; if (FR.nx) numX = FR.nx*S_; } else if (BX) S_ = Math.min(S_, (floorY - 70)/BX[1], W*0.34/BX[0]); /* v2.16 the redrawn giants are sized to fit the screen · v2.30 a colossus runs off the top */
      // fog
      for (let i = 0; i < 4; i++) { const fx = (time*20*(i + 1) + i*300) % (W + 400) - 200; const g = ctx.createRadialGradient(fx, floorY - 40, 0, fx, floorY - 40, 260); g.addColorStop(0, `hsla(${f.hue},70%,20%,0.18)`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(fx - 260, floorY - 300, 520, 520); }
      /* v2.19 Map 4 foes strike their own way (render32) instead of the zigzag beam; everyone else lunges as before */
      FA = R.foeAtk && R.foeAtk.has(f.B.id) ? R.foeAtk : null;
      if (FA) { FA.frame(f, dt); G = { W, H, floorY, sc, S: S_, rx, tx: lx, ty: floorY - 66*psc, tsc: body ? 0.72 : 1, sx: rx - S_*0.45, sy: floorY - S_*1.12 }; FA.under(ctx, f, G); }
      const lunge = !FA && f.Rt.atk > 0 ? -f.Rt.atk*40 : 0, mo = FA ? FA.motion(f, G) : null;
      const flicker = Math.random() < 0.03 && !(f.hvId === 'h_yggdrasil' && f.Rt.fx.ph === 1) ? 0.2 : 1;   /* v3.0.12 the goddess does not flicker while she is whole */
      ctx.globalAlpha = f.phase === 'intro' ? Math.min(1, f.timer/2.5) * flicker : (f.phase === 'end' && f.result === true ? Math.max(0, 1 - f.timer/1.8) : flicker);
      f.aBoost = Math.max(0, f.aBoost - dt*0.5);
      if (f.B.id === 'finalmirror') { // v1.6: the reflection replays every realm you walked through, one per 10% HP lost
        const ph = Math.max(0, Math.min(9, Math.floor((1 - Math.max(0, f.Rt.hp)/f.Rt.st.hp)*10))), ti = Math.round(ph*UNL/9);
        const tShow = ti >= UNL ? MAX_TITLE + 1 : realmStart(ti) + realmSize(ti) - 1;
        if (ph !== f.memPhase) { f.memPhase = ph; f.Rt.fx = {}; f.memT = 2.2; f.memName = TIERS[ti][S.lang]; if (ph > 0) { flash(titleColor(tShow), 0.6); sfx.transform(); } }
        R.character(ctx, rx + lunge*0.5, floorY, sc*1.45, { t: tShow, sk: S.sk, as: 'realm', wing: f.L.wg || null, wingLv: f.L.wl, wpn: f.L.wp, atk: f.Rt.atk, face: -1, fx: f.Rt.fx, mirror: true, seed: 7, moving: false }, time);
        if (f.memT > 0) { f.memT -= dt; ctx.save(); ctx.globalAlpha = Math.min(1, f.memT); ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(16, 22*sc)}px ${FONT}`; ctx.fillStyle = titleColor(tShow); ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
          ctx.fillText('🪞 ' + T('memory').replace('{r}', f.memName), rx, floorY - 290*sc); ctx.restore(); }
      } else
      if (f.kind === 'mirror') { R.character(ctx, rx + lunge*0.5, floorY, sc*1.3, { t: S.t, sk: S.sk, as: S.as, wing: f.L.wg || null, wingLv: f.L.wl, wpn: f.L.wp, atk: f.Rt.atk, face: -1, fx: f.Rt.fx, mirror: true, seed: 7, moving: false }, time); } else {
      if (mo) { ctx.save(); ctx.translate(rx + mo.dx, floorY + mo.dy); ctx.rotate(mo.rot); ctx.scale(mo.s, mo.s); ctx.translate(-rx, -floorY); }
      ctx.save(); ctx.globalAlpha *= 1; if (!body) R.bossAura(ctx, rx + lunge, floorY, S_, time, f.form, Math.max(f.aBoost, f.towerBoost || 0)); ctx.restore();
      if (f.q) Object.assign(f.Rt.fx, { qs: f.q.shield/f.q.shieldMax, qe: f.q.enr ? 1 : 0, qr: f.q.rev ? 1 : 0 });
      if (f.kind === 'hg') R.skullAura(ctx, rx + lunge, floorY, S_, time, f.riftI ? 130 : 0); // v2.5 skull aura in the fight too
      if (f.hell && f.Rt.el && R.elemAura) R.elemAura(ctx, rx + lunge, floorY, S_, time, f.Rt.el, f.kind === 'hall'); // v2.8
      R.boss(ctx, f.B.id, rx + lunge, floorY + (body && FR.sink || 0)*S_, S_, time, { hue: f.hue, hurt: f.Rt.hurt, atk: f.Rt.atk, g: f.g, target: [lx - rx, -S_*0.3], fx: f.Rt.fx });
      if (mo) ctx.restore(); }
      ctx.globalAlpha = 1;
      if (body) { const g = ctx.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, 'rgba(0,0,0,0.72)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, 170); }   /* keeps the health bars readable over it */
      if (f.Rt.hurt > 0) burn(rx, floorY - S_*0.5, S_*0.3);
      if (f.result === true && f.phase === 'end' && f.timer < 1.8) burn(rx, floorY - S_*0.5, S_*0.5);
    } else {
      R.character(ctx, rx - (f.Rt.atk > 0 ? f.Rt.atk*30 : 0), floorY, sc*1.3, { t: f.Rt.t, moving: false, fx: f.Rt.fx, face: -1, seed: 2, sk: f.Rt.sk, as: f.Rt.as, wing: f.Rt.wg || null, wingLv: f.Rt.wl, wpn: f.Rt.wp, atk: f.Rt.atk, horn: f.Rt.hn, tail: f.Rt.tl }, time);
    }
    // left = player / challenger
    R.character(ctx, lx + (f.L.atk > 0 ? f.L.atk*30 : 0) - (FA ? (f.kb || 0)*18*sc : 0), floorY, psc*1.3, { t: f.L.t, moving: false, fx: f.L.fx, face: 1, seed: 1, sk: f.L.sk, as: f.L.as, wing: f.L.wg || null, wingLv: f.L.wl, wpn: f.L.wp, atk: f.L.atk, horn: f.L.hn, tail: f.L.tl }, time);
    if (f.hvId === 'h_veiled') { R.wardBind(ctx, lx + (f.L.atk > 0 ? f.L.atk*30 : 0) - (FA ? (f.kb || 0)*18*sc : 0), floorY, psc*1.3, time, f.blaze); f.blaze = Math.max(0, (f.blaze || 0) - dt); }
    if (f.pet) R.petDup(ctx, f.pet.id, lx - 95*psc, floorY + 6*psc, 80*psc, time, f.pet.dup, s_ => R.petField(ctx, f.pet.id, lx - 95*psc, floorY + 6*psc, s_, time, f.pet.lv)); // v2.7 pet fights beside you
    if (FA) FA.over(ctx, f, G);
    if (f.L.hurt > 0) { ctx.fillStyle = 'rgba(255,0,0,0.12)'; ctx.fillRect(0, 0, W, H); }
    if (f.revs && f.revs.length) { f.revs = f.revs.filter(r => (r.life -= dt) > 0); /* v2.11.9 revival effect */
      for (const r of f.revs) { const x = r.side === 'L' ? lx : rx, k = r.life/1.6, t = 1 - k, hgt = (r.side === 'R' && boss ? H*0.6 : 280*sc);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, floorY - hgt, 0, floorY); g.addColorStop(0, 'rgba(255,230,140,0)'); g.addColorStop(0.6, `rgba(255,210,110,${0.75*k})`); g.addColorStop(1, `rgba(255,250,220,${0.95*k})`);
        const w = (40 + 50*Math.min(1, t*4))*sc; ctx.fillStyle = g; ctx.fillRect(x - w/2, floorY - hgt, w, hgt);
        ctx.strokeStyle = `rgba(255,220,120,${k})`; ctx.lineWidth = 4*sc; ctx.beginPath(); ctx.ellipse(x, floorY, (40 + t*160)*sc, (10 + t*40)*sc, 0, 0, Math.PI*2); ctx.stroke();
        for (let i = 0; i < 10; i++) { const a = i*0.63 + r.life*3, yy = floorY - ((t*1.6 + i/10) % 1)*hgt; ctx.fillStyle = `rgba(255,240,180,${0.8*k})`; ctx.beginPath(); ctx.arc(x + Math.sin(a)*w*0.6, yy, 3*sc, 0, Math.PI*2); ctx.fill(); }
        ctx.restore(); ctx.save(); ctx.globalAlpha = Math.min(1, k*2); ctx.textAlign = 'center'; ctx.font = `900 ${Math.round(30*Math.max(0.8, sc))}px ${FONT}`; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,20,0,0.9)'; ctx.lineJoin = 'round';
        const ty = floorY - (r.side === 'R' && boss ? H*0.16 : 105*sc) - t*12; /* below the number stack */ ctx.strokeText('✦ ' + T('revived') + ' ✦', x, ty); ctx.fillStyle = '#ffe07a'; ctx.fillText('✦ ' + T('revived') + ' ✦', x, ty); ctx.restore(); } }
    // v3.0 the strike you chose (your own hits; a pet keeps its beam). In a duel the other side brings its own
    R.strikes(ctx, f, dt, time, from => from === 'L' ? f.L.ak : f.kind === 'mirror' || f.B && f.B.id === 'finalmirror' ? f.L.ak : boss ? null : f.Rt.ak, from => { const l = from === 'L', ph = 60*(l ? psc : sc), S1 = l && boss ? Math.min(H*0.44, W*0.36) : 132*sc;
      return { x0: l ? lx + 20 : rx - 20, y0: floorY - ph, x1: l ? rx : lx, y1: floorY - (l && boss ? (faceUp ? Math.min(H*0.34, faceUp*0.62) : H*0.25) : 60*(l ? sc : psc)), fy: floorY, S: S1, sc: Math.max(0.6, sc), col: l ? R.auraColor(f.L.t, time, null, f.L.fx.A) : R.auraColor(f.Rt.t || f.L.t, time, null, f.Rt.fx.A || f.L.fx.A) }; });
    // beams
    f.beams = f.beams.filter(b => (b.life -= dt) > 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const b of f.beams) { if (FA && b.from === 'R') continue; const fromL = b.from === 'L'; const x0 = fromL ? lx + 20 : rx - 20, x1 = fromL ? rx : lx; const y0 = !fromL && faceUp ? floorY - faceUp*0.8 : floorY - 60*(fromL ? psc : sc), y1 = floorY - (fromL && boss ? H*0.25 : 60*(fromL ? sc : psc));
      const col = fromL ? R.auraColor(f.L.t, time, null, f.L.fx.A) : (boss ? `hsl(${f.hue},100%,45%)` : R.auraColor(f.Rt.t, time, null, f.Rt.fx.A)); const w_ = (b.crit ? 14 : 6)*sc*(b.life/0.35);
      ctx.strokeStyle = col; ctx.lineWidth = w_; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let i = 1; i <= 8; i++) ctx.lineTo(x0 + (x1 - x0)*i/8, y0 + (y1 - y0)*i/8 + (i < 8 ? (Math.random() - 0.5)*20*sc : 0)); ctx.stroke();
      ctx.lineWidth = w_*0.35; ctx.strokeStyle = '#fff'; ctx.stroke(); }
    ctx.restore();
    // numbers
    f.nums = f.nums.filter(n => n.wait > 0 ? (n.wait -= dt, true) : (n.life -= dt) > 0); ctx.textAlign = 'center'; /* n.wait: held until the strike lands */
    f.fx = f.fx || []; /* v2.17.0 hit sparks and heal glow */
    for (const n of f.nums) if (!n.fxd && !(n.wait > 0)) { n.fxd = 1; if (n.miss || n.imm || n.stun || n.rev || n.elc) continue; const x = n.side === 'R' ? rx : lx, y = floorY - (n.side === 'R' && boss ? H*0.24 : 62*(n.side === 'L' ? psc : sc));
      if (n.heal) FightUI.rise(f.fx, x, y, '#60ff9a'); else FightUI.burst(f.fx, x + (Math.random() - 0.5)*60*sc, y + (Math.random() - 0.5)*70*sc, n.el ? EL_COL[n.el] : n.crit ? '#ffcc33' : n.side === 'L' ? '#ff5a4a' : '#bfe8ff', { crit: n.crit, r: 40*Math.max(0.7, sc), sp: 230*Math.max(0.7, sc) }); }
    FightUI.drawFx(ctx, f.fx, dt);
    for (const n of f.nums) if (n.ln === undefined) { /* v2.11.2: give each new number its own lane so numbers popping together do not stack */
      n.l0 = n.life; if (numSt() === 1) { n.rx = (Math.random() - 0.5)*190; n.ry = (Math.random() - 0.5)*120; } /* v2.11.3 scattered */
      if (numSt() === 2) { const st = f.nums.filter(o => o !== n && o.side === n.side && o.ln !== undefined && o.l0 - o.life < 0.9); n.ln = st.length ? Math.max(...st.map(o => o.ln)) + 1 : 0; continue; } /* v2.11.3 Maple: each hit of a burst stacks on top of the last */
      const used = new Set(f.nums.filter(o => o !== n && o.side === n.side && o.ln !== undefined && o.l0 - o.life < 0.7).map(o => o.ln)); let k = 0; while (used.has(k) && k < 7) k++; n.ln = k; }
    const LANE = [0, -1, 1, -2, 2, -3, 3, -4];
    for (const n of f.nums) { if (n.wait > 0) continue; const x = n.side === 'R' ? rx + numX : lx, faint = n.imm || n.miss; /* v2.11.2: the many IMMUNE / miss tags are small and faint */ const nz = W < 600 ? 0.72 : 1; /* phones: smaller numbers */ ctx.font = `bold ${(faint ? 14 : n.crit ? 30 : 20)*Math.max(0.8, sc)*nz}px ${FONT}`; ctx.fillStyle = n.heal ? '#60ff90' : n.el ? EL_COL[n.el] : n.crit ? '#ffcc33' : (n.side === 'L' ? '#ff5050' : '#fff');
      ctx.globalAlpha = Math.min(1, n.life*2)*(faint ? 0.55 : 1); const tx = n.elc ? EL_ICO[n.elc] + ' ' + T('elRot') : n.stun ? T('stunned') : n.miss ? T('qMiss') : n.rev ? '🔥 ' + (n.pct !== undefined ? n.pct : Math.round((me_ => me_.hp/me_.st.hp*100)(n.side === 'L' ? f.L : f.Rt))) + '%' : n.imm ? T('immune') : (n.heal ? '+' : '') + (n.el ? EL_ICO[n.el] : '') + (n.crit ? '✴' : '') + fmt(n.v) + (n.eff > 1 ? ' ▲' : n.eff < 1 ? ' ▼' : ''); const hw = ctx.measureText(tx).width/2 + 6;
      const age = n.l0 - n.life, pop = 1 + 0.6*Math.max(0, 1 - age/0.12); let px, py;
      if (numSt() === 1) { px = x + n.rx*sc*nz; py = floorY - 190*sc + n.ry*sc*nz - age*25; }
      else if (numSt() === 2) { const base = floorY - 150*sc, step = 32*sc*nz, mx = Math.max(3, Math.floor((base - 90)/step)); px = x; py = base - (n.ln % mx)*step - age*10; }
      else { px = x + (n.ox||0)*0.3 + (n.ln ? (n.ln % 2 ? 1 : -1)*(40 + 8*n.ln)*sc*nz : 0); py = floorY - 200*sc - (1 - n.life)*35 + (LANE[n.ln] || 0)*36*sc*nz; }
      px = Math.max(hw, Math.min(W - hw, px)); py = Math.max(80, py);
      if (numSt() === 2 && R.dmgSkin && !(n.elc || n.stun || n.rev)) { /* v2.11.4 damage skins: coloured ramp + drawn icon per kind of hit */
        const kd = R.dmgKind(n, n.side), sz = (faint ? 15 : n.crit ? 26 : 22)*Math.max(0.8, sc)*nz, t2 = faint ? (n.imm ? T('immune') : T('qMiss')) : (n.heal ? '+' : '') + fmt(n.v);
        ctx.save(); ctx.translate(px, py); ctx.scale(pop, pop); R.dmgSkin(ctx, t2, kd, sz*(n.eff > 1 ? 1.12 : n.eff < 1 ? 0.9 : 1), n.crit && !faint, n.eff); ctx.restore(); }
      else if (numSt()) { ctx.save(); ctx.translate(px, py); ctx.scale(pop, pop); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineJoin = 'round'; ctx.strokeText(tx, 0, 0); ctx.fillText(tx, 0, 0); ctx.restore(); }
      else ctx.fillText(tx, px, py); } ctx.globalAlpha = 1;
    // vignette + flicker for boss
    if (boss) { const vg = ctx.createRadialGradient(W*0.5, H*0.55, Math.min(W, H)*0.2, W*0.5, H*0.55, Math.max(W, H)*0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.92)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      if (Math.random() < 0.02) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H); }
      if (f.nmTier) { ctx.fillStyle = `rgba(70,0,12,${0.22 + Math.sin(time*0.9)*0.06})`; ctx.fillRect(0, 0, W, H); if (Math.random() < 0.012) { ctx.fillStyle = 'rgba(160,0,20,0.35)'; ctx.fillRect(0, 0, W, H); } } // v2.0 nightmare tint
      // film grain
      for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random()*0.05})`; ctx.fillRect(Math.random()*W, Math.random()*H, 2, 2); }
      if (f.phase === 'fight' && Math.floor(time*1.2) !== f._beat) { f._beat = Math.floor(time*1.2); sfx.beat(); } }
    ctx.restore();
    // v1.8 affix chips
    { const chips = []; if (f.kind !== 'pvp' && f.B && f.B.trait && TRAITS[f.B.trait]) { const TT = TRAITS[f.B.trait]; chips.push([`${TT.ico} ${TT[S.lang]}`, '#ffb020', 'rgba(50,30,0,0.8)']); }
      (f.aff || []).forEach(id => { const A = AFFIXES.find(a => a.id === id) || XAFFIXES.find(a => a.id === id); if (A) chips.push([`${A.ico} ${A[S.lang]}`, XAFFIXES.includes(A) ? '#40f0ff' : '#ff5060', XAFFIXES.includes(A) ? 'rgba(0,25,40,0.8)' : 'rgba(40,0,10,0.75)']); });
      if (f.Rt.anti && ANTI_HEAL[f.Rt.anti]) chips.push([ANTI_HEAL[f.Rt.anti].ico, '#ffb0b0', 'rgba(40,5,5,0.85)']);
      if (f.bl && f.bl.sh > 0) chips.push([`🛡 ${Math.round(f.bl.sh/f.bl.max*100)}%`, '#e8f0ff', 'rgba(20,20,30,0.85)']); /* v2.11 */
      if (f.muted && PASSIVES[f.muted]) chips.push([`🔇 ${PASSIVES[f.muted].ico}`, '#d0c8ff', 'rgba(20,10,40,0.85)']); // v2.10.14 Tongue Hell
      if (f.av && f.av.armor > 0) chips.push([`🛡 ${T('avArmor')} ${Math.round(f.av.armor/f.av.armorMax*100)}%`, '#c8d8ff', 'rgba(10,20,40,0.85)']); if (f.av) chips.push([`🕳 ${AVICI.phaseName[f.av.ph][S.lang]}`, '#ff8060', 'rgba(40,5,0,0.8)']);
      if (f.hell && f.Rt.el && !(f.av && f.av.armor > 0)) chips.push([`${EL_ICO[f.Rt.el]} ${T('petEl')} · ${T('immune')} 👊`, EL_COL[f.Rt.el], 'rgba(0,0,0,0.75)']); // v2.8
      if (f.q) { chips.push([`✴ ${T('qPassive')} · ${T('qName')}`, '#ffd040', 'rgba(50,35,0,0.85)']); chips.push([`🛡 ${T('qShield')} ${Math.round(Math.max(0, f.q.shield/f.q.shieldMax)*100)}%`, '#ffe9a8', 'rgba(40,30,0,0.8)']);
        chips.push([`🧠 ${T('qAdapt').replace('{p}', Math.round(f.q.adapt*100))}`, '#c0a0ff', 'rgba(25,0,40,0.8)']); chips.push([`💨 ${T('qDodge')}`, '#a0e0ff', 'rgba(0,25,40,0.8)']);
        chips.push([`🔥 ${T('qEnr')}${f.q.enr ? ' ✓' : ''}`, '#ff8060', 'rgba(40,10,0,0.8)']); chips.push([`♾ ${T('qRev')}${f.q.rev ? ' ✓' : ''}`, '#ffe9a8', 'rgba(40,30,0,0.8)']); }
      if (f.ph4 !== undefined) { const X_ = XAFFIXES.find(a => a.id === XPHASES[f.ph4]); chips.push([`♻ → ${X_.ico} ${X_[S.lang]}`, '#c080ff', 'rgba(25,0,40,0.8)']); }
      if ((f.Rt.pas || []).length) { const tw = f.tower; f.Rt.pas.forEach(id => { const P = PASSIVES[id]; if (P) chips.push([`${tw ? '😈' : '🧬'} ${P.ico} ${P[S.lang]}${tw ? ' ' + ROMAN((f.Rt.prank || {})[id] || 1) : ''}${id === 'rebirth' && f.Rt.fx.reborn ? ' ✓' : ''}`, tw ? '#ff7040' : '#40f0ff', tw ? 'rgba(40,10,0,0.8)' : 'rgba(0,25,40,0.8)']); }); }
      if (f.mech) chips.push([`🔱 ${T('mechTransform').replace('{h}', Math.round(f.mech[0]*100)).replace('{a}', Math.round((f.mech[1] - 1)*100))}${f.mechDone ? ' ✓' : ''}`, '#c080ff', 'rgba(25,0,40,0.75)']);
      { const lp = f.L.pas || []; ctx.textAlign = 'left'; ctx.font = `600 12px ${FONT}`; lp.forEach((id, i) => { const P = PASSIVES[id]; if (!P) return; const r = (f.L.prank || {})[id] || 1, txt = `${P.ico} ${P[S.lang]} ${ROMAN(r)}${id === 'rebirth' && f.L.fx.reborn ? ' ✓' : ''}`, w = ctx.measureText(txt).width + 16, x = 16, y = (document.body.classList.contains('noticeOn') ? 122 : 108) + i*25;
        FightUI.chip(ctx, x, y, txt, '#60e0ff', 'rgba(0,20,30,0.82)', 'left', '#d8f8ff'); }); }
      ctx.textAlign = 'right'; ctx.font = `600 12px ${FONT}`; chips.forEach(([txt, bc, bg], i) => FightUI.chip(ctx, W - 16, (document.body.classList.contains('noticeOn') ? 122 : 108) + i*25, txt, bc, bg, 'right', '#ffe8d0')); }
    if (f.tower) { const nar = W < 760; /* v2.11.2: on narrow screens the floor title moves above the name row */ ctx.textAlign = 'center'; ctx.font = `900 ${nar ? 13 : Math.max(14, 18*sc)}px ${FONT}`; ctx.fillStyle = `hsl(${(260 + Math.floor((f.tower.fl - 1)/10)*37) % 360},100%,75%)`; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.fillText(f.tower.fl >= TOWER_NEW_FROM && f.tower.fl <= HELL_TO ? '🔥 ' + T('hellFloor').replace('{n}', f.tower.fl) : '🗼 ' + T('towerFloor').replace('{n}', f.tower.fl), W/2, nar ? 15 : 30); ctx.shadowBlur = 0;
      if (f.tower.hell) { const gr = ctx.createLinearGradient(0, H*0.55, 0, H); gr.addColorStop(0, 'rgba(120,10,0,0)'); gr.addColorStop(1, `rgba(200,40,0,${0.35 + Math.sin(time*2)*0.08})`); ctx.fillStyle = gr; ctx.fillRect(0, H*0.55, W, H*0.45);
        for (let i = 0; i < 24; i++) { const ph = (time*0.4 + i/24) % 1; ctx.fillStyle = `rgba(255,${120 + (i % 5)*20},40,${1 - ph})`; ctx.fillRect((i*137) % W, H - ph*H*0.6, 3, 3); } } }
    if (f.ze) { ctx.save(); ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(12, 16*sc)}px ${FONT}`; ctx.fillStyle = '#a8f0ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText(f.ze.n[hvLang()], W/2, W < 640 ? 14 : 30); ctx.restore(); }   /* v3.0.7 the zone event of this fight */
    if (f.kind === 'xeno') { ctx.textAlign = 'center'; ctx.font = `900 ${Math.max(14, 18*sc)}px ${FONT}`; ctx.fillStyle = '#7ff8ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.fillText('🛸 ' + T('xeno') + ' · ' + T(XENO_BOSSES[f.riftI].at === 'gate' ? 'xenoGate' : XENO_BOSSES[f.riftI].at === 'spire' ? 'xenoSpire' : 'xenoCore'), W/2, 30); ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(0,40,60,${0.18 + Math.sin(time*0.7)*0.05})`; ctx.fillRect(0, 0, W, H); }
    if (f.kind === 'sanct') { ctx.textAlign = 'center'; ctx.font = `900 ${Math.max(14, 18*sc)}px ${FONT}`; ctx.fillStyle = f.nmTier ? '#ff3040' : f.B.cursed ? '#ff4a7a' : '#ffd98a'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.fillText(f.nmTier ? '👁 ' + T('nmSanct') + ' · ' + T('nmTier').replace('{n}', ROMAN(f.nmTier)) : '⛩ ' + T('sanctum') + (f.B.cursed ? ' · ' + T('sanctCursedOn') : ''), W/2, 30); ctx.shadowBlur = 0; }
    // intro text
    if (f.phase === 'intro') { ctx.textAlign = 'center'; ctx.font = `italic ${Math.max(16, 22*sc)}px ${FONT}`;
      const un = f.hvId === 'h_unwritten', top = H*(un ? 0.72 : 0.18);   /* v2.35 its lines are written under the two of you, on a dark strip */
      if (un) { const g = ctx.createLinearGradient(0, top - 70*sc, 0, top + 150*sc); g.addColorStop(0, 'rgba(3,2,8,0)'); g.addColorStop(0.25, 'rgba(3,2,8,0.78)'); g.addColorStop(0.75, 'rgba(3,2,8,0.78)'); g.addColorStop(1, 'rgba(3,2,8,0)'); ctx.fillStyle = g; ctx.fillRect(0, top - 70*sc, W, 220*sc); }
      f.intro.forEach((line, i) => { const t0 = i*1.3; const vis_ = Math.max(0, Math.min(line.length, Math.floor((f.timer - t0)*28))); ctx.fillStyle = un ? '#fff' : boss ? '#d8c8c8' : '#fff'; ctx.fillText(line.slice(0, vis_), W/2, top + i*34*sc); }); }
    // bars
    const bar = (x, y, w, hp, max, name, t, isBoss, side, o) => { const sd = side === 'L' ? f.L : f.Rt; if (!sd.ui) sd.ui = {};
      FightUI.hpBar(ctx, sd.ui, x, y, w, hp, max, { side, boss: isBoss, emblem: o, time, dt, hurt: sd.hurt });
      ctx.save(); const lab = isBoss ? (f.kind === 'rift' ? '⛩ ' + RIFT_RANKS[RIFTS[f.riftI][2]][S.lang] : f.kind === 'roam' ? '☠ ' + T('roamName') : f.kind === 'echo' ? '👻 ' + T('echoName') : f.kind === 'mirror' ? '🪞 ' + T('mirrorChance').replace('{p}', Math.round(mirrorChance(S)*100)) : '') : tn(t);
      /* v2.11.2 long names: shrink 13 → 11 px; still too long → drop the trailing " · form" parts (the banner shows them); then shrink to 9 px and add an ellipsis.
         The name always keeps at least 55 % of the bar; the label on the right (title / rank) shrinks or gets cut instead. */
      const fit = (str, room, f0, f1, bold) => { let fs = f0; const fo = () => ctx.font = `${bold ? 'bold ' : ''}${fs}px ${FONT}`; fo(); while (fs > f1 && ctx.measureText(str).width > room) { fs--; fo(); }
        if (ctx.measureText(str).width > room) { while (str.length > 1 && ctx.measureText(str + '…').width > room) str = str.slice(0, -1); str += '…'; } return str; };
      ctx.font = `11px ${FONT}`; const labW = lab ? ctx.measureText(lab).width + 10 : 0, room = Math.max(w*0.55, w - labW);
      let nm = String(name || ''); ctx.font = `bold 11px ${FONT}`; const parts = nm.split(' · ');
      while (parts.length > 1 && ctx.measureText(parts.join(' · ')).width > room) parts.pop(); if (parts.length < nm.split(' · ').length) nm = parts.join(' · ');
      nm = fit(nm, room, 13, 9, true); const nmW = ctx.measureText(nm).width; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; const out = (s_, X, Y) => { ctx.strokeText(s_, X, Y); ctx.fillText(s_, X, Y); };
      ctx.fillStyle = '#fff'; ctx.textAlign = side === 'L' ? 'left' : 'right'; out(nm, side === 'L' ? x + 34 : x + w - 20, y - 8);
      if (lab) { const l2 = fit(lab, w - nmW - 44, 11, 8, false); ctx.textAlign = side === 'L' ? 'right' : 'left'; ctx.fillStyle = isBoss ? '#f88' : titleColor(t); ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3; out(l2, side === 'L' ? x + w : x, y - 8); }
      /* v2.17.3 the numbers sit under the bar, never on it (and under the armor bar when there is one) */
      const under = side === 'R' && ((f.av && f.av.armor > 0) || f.q); ctx.textAlign = 'center'; ctx.font = `800 11.5px ${FONT}`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.fillStyle = '#fff';
      out(`${fmt(Math.max(0, hp))} / ${fmt(max)}`, x + w/2 + (side === 'L' ? 8 : -8), y + 36 + (under ? 10 : 0)); ctx.restore(); };
    const bw = Math.min(320, W*0.4), top = document.body.classList.contains('noticeOn') ? 56 : 42; /* stay clear of the news ribbon */
    bar(14, top, bw, f.L.hp, f.L.st.hp, f.L.name, f.L.t, false, 'L', 'sparkles');
    bar(W - bw - 14, top, bw, f.Rt.hp, f.Rt.st.hp, f.Rt.name, f.Rt.t, boss, 'R', boss ? 'skull' : 'swords');
    if (f.av && f.av.armor > 0) FightUI.subBar(ctx, W - bw - 14, top + 25, bw, f.av.armor/f.av.armorMax, '#c8d8ff', 'R'); // v2.10.6 Avīci Armor bar
    if (f.q) FightUI.subBar(ctx, W - bw - 14, top + 25, bw, f.q.shield/f.q.shieldMax, '#ffe9a8', 'R', true); // armor bar under the HP bar
  }
  function burn(x, y, r){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = Math.random()*7, d = Math.random()*r;
    ctx.fillStyle = `hsla(${20 + Math.random()*30},100%,${50 + Math.random()*30}%,0.6)`; ctx.beginPath(); ctx.arc(x + Math.cos(a)*d, y + Math.sin(a)*d, 3 + Math.random()*8, 0, 7); ctx.fill(); } ctx.restore(); }

  // ---------------- Lobby background ----------------
  const lobbyChar = { moving: false, fx: {}, face: 1, seed: 0 };
  function drawLobby(){
    ctx.fillStyle = '#06050a'; ctx.fillRect(0, 0, W, H);
    const t = Math.max(1, S.best >= 1 ? S.t : 1); lobbyChar.t = t; lobbyChar.sk = S.sk; lobbyChar.as = S.as; lobbyChar.wpn = wpnOf(S);
    R.character(ctx, W > 980 ? W*0.82 : W/2, H*0.9, Math.min(2.4, H/330), lobbyChar, time);
  }

  // ---------------- Heaven sound: where am I? ----------------
  let sndArea = 'hub', sndNext = 'hub', sndSince = 0;
  function hvSound(){ if (scene === 'lobby' || !onHvn()) return null;
    if (room) return { area: inMaze() ? 'library' : 'room', surface: 'wood', bridge: 0, water: 0, bell: 0, fight: scene === 'fight' };
    const w = hvnWhere(me.x, me.y, null); let area = sndArea, bridge = 0, surface = 'stone', water = 0, bell = 0;
    if (w && typeof w === 'object') { bridge = 1; area = HVN.zones[w.link[w.t < 0.5 ? 0 : 1] - 1].k; surface = 'wood'; }
    else if (w === 7) area = (dayAt(me.x, me.y) || {}).i === 6 ? 'summit' : 'gate'; else if (w >= 1 && w <= 6) area = HVN.zones[w - 1].k; if (FALLEN.on) area = 'fallen';
    if (area !== sndNext) { sndNext = area; sndSince = time; } if (sndNext !== sndArea && (time - sndSince > 1.2 || sndArea === 'room')) sndArea = sndNext;   // no flapping at a border
    if (!bridge) surface = sndArea === 'garden' ? 'grass' : sndArea === 'hub' || sndArea === 'gate' || sndArea === 'summit' ? 'cloud' : 'stone';
    const z = HVN.zones.find(z => z.k === sndArea); if (z) { if (!z._water) z._water = z.deco.filter(d => d[0] === 'fountain' || d[0] === 'bigfountain' || d[0] === 'lake' || d[0] === 'fall');
      const lx = me.x - HVN.x - z.x, ly = me.y - HVN.y - z.y; for (const d of z._water) water = Math.max(water, 1 - Math.hypot(lx - d[1], ly - d[2])/(d[0] === 'fountain' ? 650 : 1400));
      if (sndArea === 'city') bell = Math.max(0, 1 - Math.hypot(lx, ly + 4150)/6500); }
    return { area: sndArea, surface, bridge, water: Math.max(0, water), bell, fight: scene === 'fight' }; }

  // ---------------- Main loop ----------------
  let last = performance.now();
  /* v2.44.1 a hidden tab gets no frames at all, so a clock in a worker (which the browser does not slow down) moves the world on instead. Nothing is drawn meanwhile */
  function hiddenStep(){ if (!document.hidden || scene === 'lobby') return; const now = performance.now(); let d = Math.min(90, (now - last)/1000); if (d < 0.09) return; last = now;
    while (d > 0.004) { const dt = Math.min(0.05, d); d -= dt; time += dt; pvpTick(); unlockTick(); if (scene === 'world') updateWorld(dt); else if (scene === 'fight') { fightStep(dt); if (fight) { fight.beams.length = 0; if (fight.nums.length > 60) fight.nums.splice(0, fight.nums.length - 20); if (fight.atks) fight.atks.length = 0; } } else break; }
    floaters.length = 0; flashA = 0; const hs = hvSound(); AudioM.music(scene === 'fight' && fight ? (fight.kind === 'pvp' ? 'pvp' : hs ? 'h_fight' : 'fight') : hs ? 'h_' + hs.area : 't' + Math.min(UNL, tierOf(S.t)));
    if (scene === 'fight') Net.sendMe(Object.assign(meNet(), { mv: 0 })); }
  (() => { try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},100)'], { type: 'text/javascript' }))); w.onmessage = hiddenStep; } catch(e){} setInterval(hiddenStep, 1000); })();   /* the plain timer is the spare one */
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (scene !== 'lobby') save(); } else if (scene !== 'lobby') { cam.x = me.x; cam.y = me.y; refreshHUD(true); } });
  function frame(now){
    requestAnimationFrame(frame); now = Math.max(now, last); if (tooEarly(now)) return; fpsTick(now); slowWatch(now - last);
    if (scene !== 'lobby') autoSharp(now - last); const dt = Math.min(0.05, (now - last)/1000); last = now; time += dt;
    const hs = hvSound(); HvSound.scene(hs); if (hs && me.moving && scene === 'world' && !rtr && !fly) HvSound.walk(hs.surface);
    AudioM.music(scene === 'lobby' ? 'lobby' : scene === 'fight' && fight ? (fight.kind === 'pvp' ? 'pvp' : hs ? 'h_fight' : 'fight') : hs ? 'h_' + hs.area : 't' + Math.min(UNL, tierOf(S.t)));
    AudioM.aura(Math.min(UNL, tierOf(S.t)), me.moving, scene === 'world', hs ? 0.45 : 1);
    pvpTick(); unlockTick();
    if (scene === 'lobby') drawLobby();
    else if (scene === 'world') { updateWorld(dt); drawWorld(dt); refreshHUD(false); }
    else if (scene === 'fight') { fightStep(dt); if (fight) drawFight(dt); else drawWorld(dt); Net.sendMe(Object.assign(meNet(), { mv: 0 })); }
    if (flashA > 0) { ctx.fillStyle = flashC; ctx.globalAlpha = Math.min(1, flashA); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; flashA -= dt*1.5; }
  }

  // ---------------- Boot ----------------
  (async () => {
    lobbyTexts();
    await Net.init(S.id);
    AudioM.probe().catch(()=>{});
    lobbyTexts(); refreshRooms(); setInterval(() => { if (scene === 'lobby') refreshRooms(); }, 5000);
    requestAnimationFrame(frame);
  })();
  addEventListener('beforeunload', () => { save(); Net.leave(); });
})();
