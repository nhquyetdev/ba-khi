// v2.17.0 Drawn icons. Every emoji listed here is shown as our own vector icon, in menus and on the canvas.
// The character stays in the text (hidden), so the code that reads button labels keeps working.
'use strict';
const Icons = (() => {
  const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
  const E = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0z`;
  const star = (x, y, n, R, r, rot = -90) => { let d = ''; for (let i = 0; i < n*2; i++) { const a = (rot + i*180/n)*Math.PI/180, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (x + Math.cos(a)*q).toFixed(2) + ' ' + (y + Math.sin(a)*q).toFixed(2); } return d + 'z'; };
  const gear = () => { let d = ''; for (let i = 0; i < 8; i++) for (const [o, q] of [[-13, 8], [-8, 11], [8, 11], [13, 8]]) { const a = (i*45 + o)*Math.PI/180; d += (d ? 'L' : 'M') + (12 + Math.cos(a)*q).toFixed(2) + ' ' + (12 + Math.sin(a)*q).toFixed(2); } return d + 'z' + C(12, 12, 3.6); };
  const K = '#1a1026', W = '#f4f2ff', GOLD = '#ffd35a';
  const spark4 = (x, y, s) => `M${x} ${y - s}q${s*0.18} ${s*0.82} ${s} ${s}q${-s*0.82} ${s*0.18} ${-s} ${s}q${-s*0.18} ${-s*0.82} ${-s} ${-s}q${s*0.82} ${-s*0.18} ${s} ${-s}z`;
  const HEART = 'M12 21C5 16 2 12.5 2 8.5C2 5.5 4.3 3.3 7 3.3c2 0 4 1.2 5 3c1-1.8 3-3 5-3c2.7 0 5 2.2 5 5.2C22 12.5 19 16 12 21z';
  const DROP = 'M12 2c3 5 7 8.5 7 13a7 7 0 0 1-14 0c0-4.5 4-8 7-13z';
  const FLAME = 'M12 2c1 4 6 6 7 11c.8 5-3 9-7 9s-7.5-3-7-8c.3-2.5 1.5-4 3-5c0 2 .8 3 2 3.5C9.5 8 11 5 12 2z';
  const BOOK = 'M2 5c4-2 7-1 10 1c3-2 6-3 10-1v14c-4-2-7-1-10 1c-3-2-6-3-10-1z';
  const book = c => [[BOOK, c], ['M11.3 6.5h1.4v13h-1.4z', K], ['M4.5 8.2c2-.5 3.5 0 5 .7v1.4c-1.5-.7-3-1.1-5-.7zM4.5 12c2-.5 3.5 0 5 .7v1.4c-1.5-.7-3-1.1-5-.7zM19.5 8.2c-2-.5-3.5 0-5 .7v1.4c1.5-.7 3-1.1 5-.7zM19.5 12c-2-.5-3.5 0-5 .7v1.4c1.5-.7 3-1.1 5-.7z', 'rgba(26,16,38,.55)']];
  const person = (x, y, s, c) => [[C(x, y - 4*s, 4*s), c], [`M${x - 7*s} ${y + 10*s}c0-5 ${3*s} ${-7*s} ${7*s} ${-7*s}s${7*s} ${2*s} ${7*s} ${7*s}z`, c]];
  const DEF = {
    talent: [[star(12, 12.6, 5, 11.5, 5), GOLD], [star(12, 12.6, 5, 5.5, 2.6), '#fff2c0']],
    rebirth: [['M12 2a10 10 0 1 1-9.500 13h3.400A6.800 6.800 0 1 0 7.500 7L10 9.500H2.5V2l2.800 2.800A10 10 0 0 1 12 2z', '#ffe9a8'], [spark4(12, 12, 5), '#ffb020']],
    bars: [['M3 13h4.5v8H3z', '#5ad0ff'], ['M9.8 8h4.5v13H9.8z', GOLD], ['M16.6 3h4.5v18h-4.5z', '#ff6a7a']],
    mask: [['M4 3.5c5 2 11 2 16 0V11c0 6-4 9.5-8 10.5C8 20.5 4 17 4 11z', '#c79bff'], ['M6.8 9.6c1.2-1.8 3.4-1.8 4.6 0c-1.2 1.2-3.4 1.2-4.6 0zM12.6 9.6c1.2-1.8 3.4-1.8 4.6 0c-1.2 1.2-3.4 1.2-4.6 0zM7.5 14c2.5 3.5 6.500 3.5 9 0c-2.5 1.2-6.500 1.2-9 0z', K]],
    book: book('#f0dca8'), bookBlue: book('#6ab8ff'),
    paw: [['M12 12.5c3.2 0 6.5 3.4 6.500 6c0 2.200-2.200 3-3.400 2.400c-1-.5-2-.9-3.100-.9s-2.100.4-3.100.9c-1.2.6-3.400-.2-3.400-2.4c0-2.6 3.300-6 6.500-6z', '#ffb06a'], [C(4.6, 11, 2.4) + C(8.6, 5.6, 2.5) + C(15.4, 5.6, 2.5) + C(19.4, 11, 2.4), '#ffb06a']],
    sparkles: [[spark4(10, 13, 9), GOLD], [spark4(18.5, 6, 5), '#fff2b8']],
    star8: [[star(12, 12, 8, 11, 5), '#ffb020'], [C(12, 12, 3), '#fff2c0']],
    gear: [[gear(), '#b8c4dc']],
    heart: [[HEART, '#ff5060'], [E(7.6, 8, 2.2, 1.6), 'rgba(255,255,255,.55)']], heartPink: [[HEART, '#ff6ab0'], [spark4(17, 6.500, 4), '#fff']], heartGreen: [[HEART, '#50e080'], ['M10.8 8h2.4v2.8H16v2.4h-2.8V16h-2.4v-2.8H8v-2.4h2.8z', W]],
    scroll: [['M7 3h11.5a2.500 2.500 0 0 1 2.500 2.500V8h-3.500v11a2.500 2.500 0 0 1-2.500 2.500H5.500A2.500 2.500 0 0 1 3 19v-2h4z', '#f0dca0'], ['M9 7h6v1.5H9zM9 10.5h6V12H9zM9 14h4v1.5H9z', '#8a6a30']],
    fire: [[FLAME, '#ff7a1a'], ['M12 12c1 2.500 3.500 3.5 3.500 6c0 2-1.500 3-3.500 3s-3.500-1-3.500-3c0-2 2.500-3.500 3.500-6z', '#ffd94a']],
    drop: [[DROP, '#3fb8ff'], [E(9.2, 14, 1.4, 2.6), 'rgba(255,255,255,.6)']], blood: [[DROP, '#e0203a'], [E(9.2, 14, 1.4, 2.6), 'rgba(255,255,255,.45)']],
    bolt: [['M13.5 1L4 14h6l-1.5 9L20 9h-6.5z', '#ffe23a']],
    sun: [[star(12, 12, 10, 11.5, 7), '#ff9a20'], [C(12, 12, 5.5), '#ffe26a']],
    moonDark: [[C(12, 12, 9.5), '#4a3080'], ['M12 2.5a9.500 9.500 0 0 1 0 19a12 12 0 0 0 0-19z', '#b07aff']],
    moonFull: [[C(12, 12, 9.5), '#ffeeb0'], [C(9, 9, 2.2) + C(15, 13, 1.7) + C(10, 16, 1.3), '#d8c070']],
    orbDark: [[C(12, 12, 9), '#22182e'], [E(9, 8.5, 3, 2), 'rgba(255,255,255,.35)']],
    skull: [['M12 2a9 8.500 0 0 1 9 8.500c0 2.800-1.300 4.900-3.300 6V20a1.500 1.500 0 0 1-1.500 1.500H7.8A1.500 1.500 0 0 1 6.300 20v-3.500C4.300 15.400 3 13.300 3 10.500A9 8.500 0 0 1 12 2z', '#ece4d2'], [C(8.4, 11, 2.500) + C(15.6, 11, 2.500) + 'M12 13.500l1.6 3h-3.200zM9 19h1.2v2.500H9zM11.4 19h1.200v2.500h-1.200zM13.8 19H15v2.500h-1.200z', K]],
    ufo: [['M7.5 11.5a4.500 5.500 0 0 1 9 0z', '#9ffcff'], ['M1.500 14.5c0-2.500 4.700-4 10.500-4s10.500 1.500 10.500 4s-4.700 4.500-10.500 4.500S1.500 17 1.500 14.5z', '#8aa0c8'], [C(6, 15, 1.200) + C(12, 16, 1.200) + C(18, 15, 1.200), GOLD]],
    torii: [['M2 3.5c6 2 14 2 20 0l-.6 3.700c-6 1.500-12.800 1.500-18.8 0z', '#f04a38'], ['M6 8h2.600v14H6zM15.400 8H18v14h-2.600z', '#e03a30'], ['M4 11h16v2.6H4z', '#c82a22']],
    swords: [['M3 3h3.500L18.5 15L16 17.5L4 5.500z', '#dfe6f5'], ['M21 3h-3.500L5.500 15L8 17.500L20 5.500z', '#c3cce0'], ['M14.500 18l3.500-3.500l1 2.500l2.500 2.500l-2 2l-2.500-2.500zM9.500 18L6 14.500L5 17l-2.500 2.500l2 2L7 19z', '#e0a030']],
    dagger: [['M20 2.5L21.500 4L11 16l-3-3z', '#dfe6f5'], ['M6 11.500l6.500 6.500l-1.8 1.200l-2-1.200L5 21.500L2.500 19L6 15.300L4.800 13.300z', '#e0a030']],
    shield: [['M12 2l9 3v6c0 6-4 9.500-9 11c-5-1.500-9-5-9-11V5z', '#7aa0d8'], ['M12 5.500v13c3-1.200 5.500-3.700 5.500-7.700V7.300z', '#dfeaff']],
    tower: [['M7.500 22l2-13.500h5l2 13.500z', '#c9a0ff'], ['M7.500 8.500h9v2h-9z', '#8a60c8'], ['M9 8.500L12 1.500l3 7z', GOLD], ['M10.800 17a1.2 1.2 0 0 1 2.400 0v5h-2.400z', K]],
    castle: [['M3 22V8h2V5.500h2V8h2V5.500h2V8h2V5.500h2V8h2V5.500h2V8h2v14z', '#c8c0d8'], ['M10 22v-5a2 2 0 0 1 4 0v5z', K]],
    eye: [['M1.500 12C5 6 8.500 4.500 12 4.500S19 6 22.500 12C19 18 15.500 19.500 12 19.500S5 18 1.500 12z', W], [C(12, 12, 4.8), '#c0304a'], [C(12, 12, 2.1), K]],
    hole: [[E(12, 14, 10.500, 6.500), '#7a4ac8'], [E(12, 14.500, 7.500, 4), '#0a0512']],
    gem: [['M12 2l9 10l-9 10l-9-10z', '#30c8ff'], ['M12 6l5 6l-5 6l-5-6z', '#bff2ff']],
    lock: [['M6.800 11V8a5.200 5.200 0 0 1 10.400 0v3h-2.600V8a2.600 2.600 0 0 0-5.200 0v3z', '#cfd5e5'], ['M4.500 10.500h15v11h-15z', '#e0a030'], [C(12, 15, 1.800) + 'M11.200 16h1.600v3h-1.600z', K]],
    hourglass: [['M5.500 2h13v2.500H17c0 3.500-3.500 5.500-3.500 7.500s3.500 4 3.500 7.500h1.500V22h-13v-2.500H7c0-3.500 3.500-5.500 3.500-7.500S7 8 7 4.500H5.500z', '#e8d8b0'], ['M8.500 19.500c1-2.500 6-2.500 7 0zM10 7.500h4l-2 3z', '#ffb030']],
    devil: [['M5 9L3 1.500l6.500 4.500zM19 9l2-7.500L14.500 6z', '#ff5070'], [C(12, 13, 8.500), '#a050e0'], ['M7 10.500l4 1.500v1.300H8zM17 10.500L13 12v1.300h3zM7.500 15.500c2 4.500 7 4.500 9 0c-3 1.200-6 1.200-9 0z', K]],
    mirror: [['M10.800 17h2.400v5.500h-2.400z', '#b8862a'], [E(12, 9.500, 7.500, 8.500), '#d8a840'], [E(12, 9.500, 5.400, 6.400), '#bfe8ff'], ['M9 8l4-4l1.200 1.2l-4 4z', W]],
    ghost: [['M4 22V11a8 8.500 0 0 1 16 0v11l-2.700-2.200l-2.600 2.200l-2.700-2.200L9.300 22l-2.600-2.200z', '#eef2ff'], [E(9, 11, 1.6, 2.4) + E(15, 11, 1.6, 2.4), K]],
    wing: [['M2.500 20C3.500 9 11 3 22.500 3c-1 4-3 6-6 7c2 .2 3.200 0 4.200-.5c-1 3.5-3.700 5.500-7.2 6c1.500.5 2.700.5 3.700.3c-2 3-6.500 4.500-14.700 4.200z', W], ['M5 17c2-5 6-8.500 12-10c-5 3-8.500 6-10 10z', '#c8c0f0']],
    feather: [['M20 3c-9 0-14 7-14 15l-2.500 3.500l1.500 1L7.500 19C15 19 20 12 20 3z', '#a8e8ff'], ['M6.5 20L18 5.5l.8.8L8 20z', '#3a90b8']],
    candle: [['M9 11h6v11H9z', '#f0e0c0'], ['M12 2c2 3 3.500 4.500 3.500 6.500a3.500 3.500 0 0 1-7 0C8.500 6.500 10 5 12 2z', '#ffb030']],
    wheel: [[C(12, 12, 10) + C(12, 12, 7), GOLD], ['M11 3h2v18h-2zM3 11h18v2H3z', '#e0a030'], [C(12, 12, 3.2), '#fff0b0']],
    crown: [['M3 8l5 4l4-7.500l4 7.500l5-4l-2 11H5z', GOLD], ['M5 19h14v2.5H5z', '#e0a030'], [C(3, 7.500, 1.700) + C(12, 3.800, 1.700) + C(21, 7.500, 1.700), '#ff6a7a']],
    gift: [['M3.5 10.500h17V22h-17z', '#e04860'], ['M2 7h20v4.500H2z', '#f06078'], ['M10.600 7h2.800v15h-2.800zM12 7C9 1 4 4 8 7zM12 7c3-6 8-3 4 0z', GOLD]],
    stone: [['M8 2.5h8l2.500 6L17 22H7L5.500 8.500z', '#9aa3b4'], ['M7 9h10v2H7zM11 11h2v5.500h-2zM9 18h6v1.500H9z', '#4a5264']],
    burst: [[star(12, 12, 9, 11.500, 6), '#ff8a20'], [star(12, 12, 9, 6.500, 3.2, -70), '#ffe26a']],
    claw: [['M5 3c5 4 7 10 6 18c-1-7-3-12-8-15zM11 2c6 4 8 10 7 18c-1-7-3.500-12-9-15zM18 2c4 3 5 7 4.500 12c-1-4-2.500-7-6-9z', '#40e0b0']],
    trident: [['M12 1l2.500 4.500h-1.300V12h2c1.800 0 2.800-1.300 2.800-3.500V6.500h-1.3L19 3l2.500 3.500H20v2.2c0 3.8-2 5.8-5 5.800h-1.800V23h-2.400v-8.500H9c-3 0-5-2-5-5.800V6.500H2.500L5 3l2.300 3.5H6v2C6 10.700 7 12 8.800 12h2V5.500H9.500z', '#6ad0ff']],
    question: [[C(12, 12, 10), '#7a60c8'], ['M8.500 9.200C8.500 7 10 5.500 12.2 5.500s3.800 1.400 3.800 3.400c0 3-2.800 3-2.8 5.3h-2.400c0-3.200 2.700-3.400 2.700-5.200c0-.8-.6-1.4-1.500-1.400s-1.500.7-1.500 1.600zM10.800 16h2.6v2.600h-2.600z', W]],
    clapper: [['M3 10h18v11H3z', '#e8ecf8'], ['M3 4.500h18V9H3z', '#333a50'], ['M5 4.500h3L6.500 9h-3zM11 4.500h3L12.500 9h-3zM17 4.500h3L18.5 9h-3z', W]],
    speaker: [['M3 9h4l6-5v16l-6-5H3z', '#dfe6f5'], ['M15.500 8.500c2 2 2 5 0 7l1.200 1.300c2.800-2.800 2.800-6.800 0-9.600zM18 5.500c3.800 3.800 3.800 9.200 0 13l1.300 1.300c4.500-4.500 4.500-11.100 0-15.6z', '#5ad0ff']],
    mute: [['M3 9h4l6-5v16l-6-5H3z', '#b8c0d0'], ['M15 9l1.500-1.500L19 10l2.500-2.500L23 9l-2.500 2.500L23 14l-1.500 1.500L19 13l-2.500 2.500L15 14l2.500-2.500z', '#ff5060']],
    note: [['M9 4l11-2v13.500a3 2.600 0 1 1-2-2.400V6.500L11 7.800V18a3 2.600 0 1 1-2-2.4z', '#8ae0ff']],
    bell: [['M12 2a1.600 1.600 0 0 1 1.600 1.600c3 .7 4.9 3.400 4.900 6.900c0 5 1.500 6 2.5 7.500H3c1-1.500 2.500-2.500 2.500-7.500c0-3.500 1.900-6.200 4.900-6.900A1.600 1.600 0 0 1 12 2z', GOLD], [C(12, 20.500, 2), '#e0a030']],
    warning: [['M12 2L23 21H1z', '#ffc020'], ['M10.800 9h2.4v6h-2.4zM10.800 16.500h2.4v2.5h-2.4z', K]],
    cycle: [['M12 3.500a8.500 8.500 0 0 1 7.6 4.700L22 7l-1 7l-6-3.5l2.200-1.100A5.500 5.500 0 0 0 7.600 8.700L5.300 6.700A8.500 8.500 0 0 1 12 3.500z', '#60e098'], ['M12 20.500a8.500 8.500 0 0 1-7.6-4.700L2 17l1-7l6 3.500l-2.2 1.100a5.500 5.500 0 0 0 9.600.7l2.3 2a8.500 8.500 0 0 1-6.700 3.200z', '#40c0e0']],
    cross: [['M10 2h4v6h6v4h-6v10h-4V12H4V8h6z', '#ffe9a8']],
    globe: [[C(12, 12, 10), '#3a90e0'], ['M3 11h18v2H3zM11 2.500h2v19h-2z', '#bfe4ff'], ['M7 5c3 3 3 11 0 14h1.800c2.800-3.500 2.800-10.500 0-14zM17 5c-3 3-3 11 0 14h-1.8c-2.800-3.500-2.800-10.500 0-14z', '#bfe4ff']],
    monitor: [['M2.500 3.500h19v13h-19z', '#8aa0c8'], ['M4.500 5.500h15v9h-15z', '#10243a'], ['M9 17h6l1 3.5H8z', '#8aa0c8']],
    person: person(12, 11, 1.150, '#8ac8ff'), people: [...person(8, 11, 0.9, '#8ac8ff'), ...person(16.500, 13, 0.85, '#c79bff')],
    scales: [['M11 3h2v17h-2zM6 20h12v2H6zM3 6h18v1.800H3z', GOLD], ['M1.500 13.500L4.500 7l3 6.500a3 3 0 0 1-6 0zM16.500 13.500L19.500 7l3 6.500a3 3 0 0 1-6 0z', '#e0a030']],
    shoe: [['M3 9l6-1c1 4 4 5 7 5.500c4 .5 6 1.500 6 4.500H3z', '#5ad0ff'], ['M2.500 18h20v3h-20z', W]],
    chart: [['M3 3h2v16h16v2H3z', '#b8c4dc'], ['M6 15l5-6l3 3l4-5.5l-2-.5l6-2v6l-2-1.5l-5.800 8L11 12.500l-3.500 4z', '#50e080']],
    tiger: [['M4 3l5 3h6l5-3l-.5 7c1.500 2 2 4 1 6c-2 4-5 5.500-8.500 5.500S5.500 20 3.500 16c-1-2-.5-4 1-6z', '#ffa030'], ['M11 6.500h2V11h-2zM4 12l4 1l-.5 1.300L4 14zM20 12l-4 1l.5 1.300l3.500-.3zM7 10l3 1.5l-.8 1.200zM17 10l-3 1.500l.8 1.200zM12 16l-2-1.500h4z', K]],
    turtle: [[C(19.500, 12, 3) + C(6, 19, 2.200) + C(16, 19, 2.2), '#8ae070'], ['M2 17c0-6 4-10 9-10s9 4 9 10z', '#2aa060'], ['M11 9l4 3v5h-8v-5z', '#70d890']],
    bulb: [['M12 2a7 7 0 0 1 4 12.800V17H8v-2.200A7 7 0 0 1 12 2z', '#ffe26a'], ['M8.500 18h7v2h-7zM10 21h4v1.800h-4z', '#b8c4dc']],
    key: [[C(7.500, 8, 5.500) + C(7.500, 8, 2.200), GOLD], ['M10 12l2-2l10 10v3h-3v-2.500h-2.500V18H14z', GOLD]],
    fog: [['M3 6c3-2 5 2 9 0s6 1 9 0v2.500c-3 1-5-2-9 0s-6-2-9 0zM3 11.500c3-2 5 2 9 0s6 1 9 0V14c-3 1-5-2-9 0s-6-2-9 0zM3 17c3-2 5 2 9 0s6 1 9 0v2.500c-3 1-5-2-9 0s-6-2-9 0z', '#c8d0e8']],
    hash: [['M3 3h18v18H3z', '#3a3460'], [C(8, 8, 1.800) + C(16, 8, 1.800) + C(12, 12, 1.800) + C(8, 16, 1.800) + C(16, 16, 1.800), W]],
    disk: [['M3 3h15l3 3v15H3z', '#5a80d8'], ['M7 3h9v6H7zM6 13h12v8H6z', '#e8ecf8'], ['M13 4h2v4h-2z', K]],
    inbox: [['M3 13h5l1.500 3h5l1.500-3h5v8H3z', '#8aa0c8'], ['M10 3h4v6h3l-5 6l-5-6h3z', '#50e080']],
    cup: [['M17 10h2a3.500 3.500 0 0 1 0 7h-2v-2h2a1.500 1.500 0 0 0 0-3h-2z', '#e8d0b0'], ['M4 8h14v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z', '#f0e0c8'], ['M8 2c2 2-1 3 0 5H6.500C5.500 5 8 4 6.500 2zM13 2c2 2-1 3 0 5h-1.500c-1-2 1.500-3 0-5z', '#c8d0e8']],
    galaxy: [[C(12, 12, 10), '#2a1c58'], [spark4(8, 9, 4) + spark4(15, 15, 3.5), W], [C(16, 8, 1.200) + C(8, 16, 1), '#8ae0ff']],
    trophy: [['M6 3h12v6a6 6 0 0 1-12 0z', GOLD], ['M3 5h3v2H5c0 2 1 3 2 3.500l-.5 2C4 11.500 3 9.500 3 7zM21 5h-3v2h1c0 2-1 3-2 3.500l.5 2c2.500-1 3.500-3 3.500-5.500zM11 15h2v3h3v3H8v-3h3z', '#e0a030']],
    envelope: [['M2 5.500h20v14H2z', '#f0f4ff'], ['M2 5.500l10 8l10-8v2.800l-10 8l-10-8z', '#5a90d8']],
    bridge: [['M1.500 9h21v3h-1.500v9h-3.500v-4a5.500 5.500 0 0 0-11 0v4H3v-9H1.500z', '#e8dcc0'], ['M1.500 6.500h21V8h-21z', GOLD]],
    mountain: [['M1.500 21L9 6l4 7l2.500-3.500L22.500 21z', '#7a90b8'], ['M9 6l2.700 4.700L10 10l-1 1.700L7.500 10L6.600 10.800z', W]],
    fist: [['M5 9a2 2 0 0 1 3.500-1.300A2 2 0 0 1 12 7a2 2 0 0 1 3.500.3A2 2 0 0 1 19 9v6c0 4-3 6.500-6.500 6.500S5 19 5 15z', '#ffc890'], ['M8.500 8v5H9.800V8zM12 7.500V13h1.300V7.500zM15.500 8v5h1.300V8z', '#a86a40']],
    brain: [['M9 3.500c2 0 3 1 3 2c0-1 1-2 3-2c2.500 0 4 2 3.500 4c2 .5 3 2.500 2 4.500c1.500 2 .5 5-2 5.500c0 2-2 3.500-4 3c-1 1-2.500.5-2.500-1c0 1.500-1.500 2-2.500 1c-2 .5-4-1-4-3c-2.500-.5-3.500-3.500-2-5.5c-1-2 0-4 2-4.500C5 5.500 6.500 3.500 9 3.500z', '#ff8ab8'], ['M11.400 6h1.2v13h-1.2zM6 11c2-1 3 0 4 1v1.500c-1-1-2.500-2-4-1zM18 11c-2-1-3 0-4 1v1.500c1-1 2.500-2 4-1z', '#c04a80']],
    wind: [['M2 8h11a2 2 0 1 0-2-2h2.2a.6.6 0 1 1-.2 2H2zM2 11.500h16a3 3 0 1 0-3-3h2.2a1 1 0 1 1 .8 1.5H2zM2 14h12a3 3 0 1 1-3 3h2.2a1 1 0 1 0 .8-1.500H2z', '#bfe8ff']],
    infinity: [['M7 7c2.200 0 3.600 1.500 5 3.200C13.400 8.500 14.800 7 17 7a5 5 0 0 1 0 10c-2.200 0-3.600-1.500-5-3.200C10.600 15.500 9.200 17 7 17A5 5 0 0 1 7 7zm0 2.800a2.200 2.200 0 0 0 0 4.400c1.200 0 2-1 3.200-2.200C9 10.800 8.200 9.800 7 9.8zm10 0c-1.200 0-2 1-3.200 2.2c1.200 1.200 2 2.2 3.2 2.200a2.200 2.200 0 0 0 0-4.4z', '#c79bff']],
    dna: [['M6 2c0 6 12 8 12 14v6h-2.500c0-6-12-8-12-14V2z', '#40d8ff'], ['M18 2c0 6-12 8-12 14v6h2.500c0-6 12-8 12-14V2z', '#ff6ab0'], ['M8 6h8v1.500H8zM8 16.500h8V18H8z', W]],
    spiral: [['M12 2a10 10 0 1 1-10 10h3a7 7 0 1 0 7-7a5 5 0 0 0-5 5a4 4 0 0 0 4 4a2.500 2.500 0 0 0 2.500-2.500a1.500 1.500 0 0 0-1.5-1.5v-2a3.500 3.500 0 0 1 3.500 3.500a4.500 4.500 0 0 1-4.5 4.5a6 6 0 0 1-6-6a7 7 0 0 1 7-7z', '#60c8ff']],
    cactus: [['M10 3.500a2 2 0 0 1 4 0V22h-4zM4 8a1.500 1.500 0 0 1 3 0v4h3v3H6a2 2 0 0 1-2-2zM17 6a1.500 1.500 0 0 1 3 0v6a2 2 0 0 1-2 2h-4v-3h3z', '#3ac870']],
    target: [[C(12, 12, 10.500), '#ff5060'], [C(12, 12, 7.500), W], [C(12, 12, 4.500), '#ff5060'], [C(12, 12, 1.700), W]],
    noentry: [[C(12, 12, 10), '#e03040'], ['M5.500 10.500h13v3h-13z', W]],
    yinyang: [[C(12, 12, 10.500), W], ['M12 1.500a10.500 10.500 0 0 1 0 21a5.25 5.25 0 0 1 0-10.500a5.25 5.25 0 0 0 0-10.500z', K], [C(12, 6.750, 1.600), K], [C(12, 17.250, 1.600), W]],
    flask: [['M9 2h6v2h-1v5l6 10a2 2 0 0 1-1.800 3H5.800A2 2 0 0 1 4 19l6-10V4H9z', '#dff4ff'], ['M7.500 15h9l2.500 4.500H5z', '#50e0a0']],
    bricks: [['M2 4h9v5H2zM13 4h9v5h-9zM2 10.500h4v5H2zM8 10.500h9v5H8zM19 10.500h3v5h-3zM2 17h9v5H2zM13 17h9v5h-9z', '#d8704a']],
  };
  const MAP = { '🌟': 'talent', '🔆': 'rebirth', '📊': 'bars', '🎭': 'mask', '📖': 'book', '📘': 'bookBlue', '🐾': 'paw', '✨': 'sparkles', '✴': 'star8', '⚙': 'gear', '💖': 'heartPink', '❤': 'heart', '💚': 'heartGreen', '📜': 'scroll', '🔥': 'fire', '💧': 'drop', '🩸': 'blood', '⚡': 'bolt', '☀': 'sun', '🌑': 'moonDark', '🌕': 'moonFull', '⚫': 'orbDark',
    '☠': 'skull', '💀': 'skull', '🛸': 'ufo', '⛩': 'torii', '⚔': 'swords', '🗡': 'dagger', '🛡': 'shield', '🗼': 'tower', '🏰': 'castle', '🏯': 'castle', '👁': 'eye', '🕳': 'hole', '💠': 'gem', '🔷': 'gem', '💎': 'gem', '🔒': 'lock', '⏳': 'hourglass', '😈': 'devil', '🪞': 'mirror', '👻': 'ghost', '🪽': 'wing', '🪶': 'feather', '🕯': 'candle', '☸': 'wheel', '👑': 'crown', '🎁': 'gift', '🗿': 'stone', '💥': 'burst', '🐉': 'claw', '🔱': 'trident', '❔': 'question', '🎬': 'clapper', '🔊': 'speaker', '🔇': 'mute', '🎵': 'note', '🔔': 'bell', '⚠': 'warning', '♻': 'cycle', '🔄': 'cycle', '🔁': 'cycle', '✝': 'cross', '🌐': 'globe', '💻': 'monitor', '👤': 'person', '👥': 'people', '⚖': 'scales', '👟': 'shoe', '📈': 'chart', '🐯': 'tiger', '🐢': 'turtle', '💡': 'bulb', '🔑': 'key', '🌫': 'fog', '🔢': 'hash', '🔣': 'hash', '💾': 'disk', '📥': 'inbox', '☕': 'cup', '🌌': 'galaxy', '🏆': 'trophy', '📨': 'envelope', '🌉': 'bridge', '🏔': 'mountain', '👊': 'fist', '🧠': 'brain', '💨': 'wind', '♾': 'infinity', '🧬': 'dna', '🌀': 'spiral', '🌵': 'cactus', '🎯': 'target', '⛔': 'noentry', '☯': 'yinyang', '🧪': 'flask', '🧱': 'bricks' };
  const keys = Object.keys(MAP).join('|'), TEST = new RegExp(`(?:${keys})`, 'u'), SPLIT = new RegExp(`((?:${keys})\uFE0F?)`, 'u');
  const nameOf = ch => MAP[ch.replace('\uFE0F', '')];

  // ---------- canvas ----------
  const paths = {};
  function draw(ctx, name, cx, cy, size){
    const def = DEF[name]; if (!def) return; const p = paths[name] || (paths[name] = def.map(l => [new Path2D(l[0]), l[1]]));
    ctx.save(); ctx.translate(cx - size/2, cy - size/2); ctx.scale(size/24, size/24); ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(14,8,22,0.8)';
    p.forEach(([path, col], i) => { if (i === 0 || col !== K) ctx.stroke(path); ctx.fillStyle = col; ctx.fill(path, 'evenodd'); });
    ctx.restore();
  }
  if (window.CanvasRenderingContext2D) {
    const P = CanvasRenderingContext2D.prototype, nFill = P.fillText, nStroke = P.strokeText;
    const mixed = (ctx, native, icons, text, x, y) => {
      const parts = text.split(SPLIT), total = ctx.measureText(text).width, al = ctx.textAlign, base = ctx.textBaseline;
      const fs = +(/(\d+(?:\.\d+)?)px/.exec(ctx.font) || [0, 14])[1];
      let cur = al === 'center' ? x - total/2 : al === 'right' || al === 'end' ? x - total : x, prefix = ''; const x0 = cur; ctx.textAlign = 'left';
      const cy = base === 'middle' ? y : base === 'top' || base === 'hanging' ? y + fs*0.5 : base === 'bottom' ? y - fs*0.5 : y - fs*0.36;
      parts.forEach((s, i) => { if (!s) return; const at = x0 + ctx.measureText(prefix).width; prefix += s; if (i % 2) { if (icons) draw(ctx, nameOf(s), at + ctx.measureText(s).width/2, cy, fs*1.16); } else native.call(ctx, s, at, y); });
      ctx.textAlign = al; };
    P.fillText = function(t, x, y, m){ if (typeof t === 'string' && TEST.test(t)) return mixed(this, nFill, true, t, x, y); return m === undefined ? nFill.call(this, t, x, y) : nFill.call(this, t, x, y, m); };
    P.strokeText = function(t, x, y, m){ if (typeof t === 'string' && TEST.test(t)) return mixed(this, nStroke, false, t, x, y); return m === undefined ? nStroke.call(this, t, x, y) : nStroke.call(this, t, x, y, m); };
  }

  // ---------- page ----------
  const svg = name => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.2 -1.2 26.4 26.4" width="64" height="64">${DEF[name].map(([d, c], i) => `<path d="${d}" fill="${c}" fill-rule="evenodd"${i === 0 || c !== K ? ' stroke="rgba(14,8,22,0.8)" stroke-width="2.2" stroke-linejoin="round" paint-order="stroke"' : ''}/>`).join('')}</svg>`;
  const css = () => { const s = document.createElement('style'); s.textContent = '.ic{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.24em;background:center/contain no-repeat;pointer-events:none;font-style:normal}.ic>b{font-size:0}' + Object.keys(DEF).map(n => `.ic-${n}{background-image:url("data:image/svg+xml,${encodeURIComponent(svg(n))}")}`).join(''); document.head.appendChild(s); };
  const SKIP = '.ic,option,select,textarea,input,script,style,[data-noic]';
  function swap(node){
    const s = node.nodeValue, par = node.parentNode; if (!s || !par || !TEST.test(s) || !par.closest || par.closest(SKIP)) return;
    const frag = document.createDocumentFragment();
    s.split(SPLIT).forEach((part, i) => { if (!part) return; if (i % 2) { const el = document.createElement('i'); el.className = 'ic ic-' + nameOf(part); const b = document.createElement('b'); b.textContent = part; el.appendChild(b); frag.appendChild(el); } else frag.appendChild(document.createTextNode(part)); });
    par.replaceChild(frag, node);
  }
  function scan(root){ if (root.nodeType === 3) return swap(root); if (root.nodeType !== 1) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode); list.forEach(swap); }
  function start(){ css(); scan(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') swap(m.target); else m.addedNodes.forEach(scan); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  return { draw, DEF, MAP, has: ch => !!nameOf(ch) };
})();
