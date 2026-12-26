// ===================== v2.27 — the name label above a character: no box, placed over the highest wing, hat or horn =====================
(() => {
  const diamond = (ctx, x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r*0.65, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r*0.65, y); ctx.closePath(); ctx.fill(); };
  /* two-colour lettering with a bright band that slides across (Heaven titles) */
  function shine(ctx, w, x, c1, c2, time){ const g = ctx.createLinearGradient(x - w/2, 0, x + w/2, 0), p = (time*0.45) % 1.6 - 0.3, at = v => Math.max(0, Math.min(1, v));
    g.addColorStop(0, c1); g.addColorStop(at(p - 0.18), c2); g.addColorStop(at(p), '#ffffff'); g.addColorStop(at(p + 0.18), c2); g.addColorStop(1, c1); return g; }

  /* x = middle, bottom = where the last line ends, k = size; o = { name, nick, title, color, c1, c2 (Heaven title), lv, me }; returns the top */
  R.nameTag = (ctx, x, bottom, k, o, time, font) => {
    const hv = !!o.c1, f = (w, s) => `${w} ${Math.round(s*k*10)/10}px ${font}`, top = bottom - ((o.nick ? 12 : 0) + 27)*k;
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.shadowBlur = 0; ctx.lineJoin = 'round'; ctx.lineWidth = 3*k; ctx.strokeStyle = 'rgba(8,6,20,0.82)';
    const put = (txt, tx, y, fill) => { ctx.strokeText(txt, tx, y); ctx.fillStyle = fill; ctx.fillText(txt, tx, y); };   // dark outline instead of a plate
    let y = top;
    if (o.nick) { ctx.font = f('italic 700', 10); put(o.nick, x - ctx.measureText(o.nick).width/2, y + 6*k, '#ffd98a'); y += 12*k; }
    const nameF = f(800, 12), lvF = f(800, 10), lvTxt = o.lv ? 'Lv ' + o.lv : '';
    ctx.font = lvF; const lw = lvTxt ? ctx.measureText(lvTxt).width + 5*k : 0; ctx.font = nameF; const nw = ctx.measureText(o.name).width, x0 = x - (nw + lw)/2;
    put(o.name, x0, y + 7*k, o.me ? '#ffffff' : '#e4e0ee');
    if (lvTxt) { ctx.font = lvF; put(lvTxt, x0 + nw + 5*k, y + 7*k, '#ffe08a'); }
    y += 14*k; ctx.font = f(hv ? 800 : 700, hv ? 11 : 10); const tw = ctx.measureText(o.title).width;
    put(o.title, x - tw/2, y + 6*k, hv ? shine(ctx, tw, x, o.c1, o.c2, time) : o.color);
    if (hv) { ctx.fillStyle = o.c2; diamond(ctx, x - tw/2 - 6*k, y + 6*k, 3.8*k); diamond(ctx, x + tw/2 + 6*k, y + 6*k, 3.8*k); }
    ctx.restore(); return top;
  };
})();
