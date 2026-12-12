// ============================================================================
//  v62：怪物的血條平常淡一點，不搶畫面、不擋臉
//  ・平常：細一條、半透明，看得出還剩多少，臉和身體透得過去
//  ・剛被打到（或剛補血、剛出場）：亮起來、加上外框，掉的那一段先留一截淺色再慢慢縮掉
//    過一下子又淡回去
//  ・頭目、小兵、一般怪、擂台的對手都一樣
//  ・作法：畫戰鬥畫面的時候，認出「黑框→暗紅底→紅色血量」這三筆，換成這裡的畫法
//    （explore.js 本身沒動）
// ============================================================================
(function () {
  if (typeof Explore === 'undefined' || !Explore.draw || Explore.draw._bar62) return;
  const REST = 0.5;           // 平常的濃淡（1 = 原本那麼明顯）
  const HOLD = 1.3, FADE = 0.6;   // 亮著幾秒、幾秒淡回去
  const FILL = { '#e04040': 1, '#e06040': 1, '#e08050': 1 };
  const rect0 = CanvasRenderingContext2D.prototype.fillRect;
  let seen = new Map(), owner = null;

  function bar(g, x, y, w, h, fw, col) {
    const now = performance.now() / 1000, key = Math.round(x) + ':' + Math.round(w) + ':' + h, r = w > 0 ? fw / w : 0;
    let s = seen.get(key);
    if (!s) seen.set(key, s = { r, chip: r, at: now, t: now });
    else if (Math.abs(r - s.r) > 0.0005) { if (r < s.r) s.chip = Math.max(s.chip, s.r); else s.chip = r; s.r = r; s.at = now; }
    const dt = now - s.at;
    if (dt > 0.35 && s.chip > s.r) s.chip = Math.max(s.r, s.chip - 0.9 * Math.min(0.1, now - s.t));
    s.t = now;
    const lit = dt < HOLD ? 1 : Math.max(0, 1 - (dt - HOLD) / FADE), a = REST + (1 - REST) * lit;
    const hh = h >= 3 ? 2 : h, a0 = g.globalAlpha;
    if (lit > 0) { g.globalAlpha = a0 * 0.85 * lit; g.fillStyle = '#1a1010'; rect0.call(g, x - 1, y - 1, w + 2, hh + 2); }
    g.globalAlpha = a0 * a * 0.55; g.fillStyle = '#2a1414'; rect0.call(g, x, y, w, hh);
    if (s.chip > r) { g.globalAlpha = a0 * a; g.fillStyle = '#f4dca8'; rect0.call(g, x + fw, y, Math.round((s.chip - r) * w), hh); }
    g.globalAlpha = a0 * a; g.fillStyle = col; rect0.call(g, x, y, fw, hh);
    g.globalAlpha = a0;
  }

  function hook(g) {
    let st = 0, pa = null, pb = null;   // 0：沒事；1：剛畫了黑框；2：黑框＋暗紅底
    g.fillRect = function (x, y, w, h) {
      const fs = g.fillStyle;
      if (st === 1) {
        if (fs === '#4a1a1a' && x === pa[0] + 1 && y === pa[1] + 1 && h === pa[3] - 2) { pb = [x, y, w, h]; st = 2; return; }
        { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = f; pa = null; st = 0; }
      } else if (st === 2) {
        if (FILL[fs] && x === pb[0] && y === pb[1] && h === pb[3]) { const b = pb; pa = pb = null; st = 0; bar(g, b[0], b[1], b[2], b[3], w, fs); return; }
        { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = '#4a1a1a'; rect0.apply(g, pb); g.fillStyle = f; pa = pb = null; st = 0; }
      }
      if (fs === '#1a1010' && (h === 5 || h === 4) && w >= 22) { pa = [x, y, w, h]; st = 1; return; }
      return rect0.call(g, x, y, w, h);
    };
    return () => {
      if (st === 1) { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = f; }
      else if (st === 2) { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = '#4a1a1a'; rect0.apply(g, pb); g.fillStyle = f; }
      delete g.fillRect;
    };
  }

  const d0 = Explore.draw;
  Explore.draw = function (g) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !g || typeof g.fillRect !== 'function' || Object.prototype.hasOwnProperty.call(g, 'fillRect')) return d0.apply(this, arguments);
    if (owner !== b) { owner = b; seen = new Map(); }
    const done = hook(g);
    try { return d0.apply(this, arguments); } finally { done(); }
  };
  Explore.draw._bar62 = true;
  Object.keys(d0).forEach(k => { if (!(k in Explore.draw)) Explore.draw[k] = d0[k]; });
  Explore.bar62 = { REST, HOLD, FADE, reset: () => { seen = new Map(); } };
})();
