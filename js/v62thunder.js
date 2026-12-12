// ============================================================================
//  v62：雷閣舊主戰鬥時腳下漏出來的雷
//  ・四隻腳掌旁邊不停竄出短短的電弧，偶爾一道沿著腿往上爬
//  ・地上一圈圈往外散的電紋，還有往上跳的電火花
//  ・浮在半空時（v62adds 把牠往上移），腳掌和地面之間不時劈下一道雷
//  ・身後一層畫地上的電紋，身前一層畫電弧和火花
// ============================================================================
(function () {
  if (typeof BOSS57 === 'undefined') return;
  BOSS57.fx = BOSS57.fx || {};
  const prev = BOSS57.fx._bell62 !== undefined ? BOSS57.fx._bell62 : (BOSS57.fx.bellsoul || null);
  BOSS57.fx._bell62 = prev;
  // 腳掌的位置（設計座標，24 格）、膝蓋，近側的腳 near＝1
  const GROUND = 167;   // 地面的高度（畫面像素）
  const PAWS = [[5.0, 23.0, 7.4, 19.2, 1], [7.2, 22.8, 8.8, 19.2, 0], [19.0, 23.0, 20.6, 19.0, 1], [21.2, 22.8, 21.4, 19.0, 0]];
  const rng = (seed) => { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const px2 = (g, x, y, s = 2) => g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s);
  // 一道電弧：折線，用 2px 的方塊一格一格排
  function arc(g, pts, col, core) {
    for (let j = 1; j < pts.length; j++) {
      const [xa, ya] = pts[j - 1], [xb, yb] = pts[j], n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / 2));
      for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, y = ya + (yb - ya) * i / n; g.fillStyle = col; px2(g, x - 1, y - 1, 4); g.fillStyle = core; px2(g, x, y); }
    }
  }
  function jag(r, xa, ya, xb, yb, segs, jit) {
    const pts = [[xa, ya]], nx = -(yb - ya), ny = xb - xa, nl = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < segs; i++) { const t = i / segs, j = (r() - 0.5) * 2 * jit; pts.push([xa + (xb - xa) * t + nx / nl * j, ya + (yb - ya) * t + ny / nl * j]); }
    pts.push([xb, yb]);
    return pts;
  }
  BOSS57.fx.bellsoul = function (g, x, y, w, t, layer) {
    if (prev) prev(g, x, y, w, t, layer);
    const k = w / 24, tick = Math.floor(t * 14);
    g.save();
    if (layer === 'back') {
      // 腳掌底下一團電光；地上的電紋從腳正下方一圈圈往外散，越散越淡
      PAWS.forEach(([u, v], i) => {
        const px = x + u * k, py = y + (v + 0.5) * k, cx = px, cy = Math.max(py, GROUND);
        for (const [rx, al] of [[1.9, 0.16], [1.2, 0.26]]) { g.globalAlpha = al + 0.06 * Math.sin(t * 9 + i); g.fillStyle = '#70f0ff'; g.beginPath(); g.ellipse(px, py, rx * k, rx * 0.3 * k, 0, 0, Math.PI * 2); g.fill(); }
        if (cy - py > 6) { g.globalAlpha = 0.18; g.fillStyle = '#70f0ff'; g.beginPath(); g.ellipse(cx, cy, 1.6 * k, 0.4 * k, 0, 0, Math.PI * 2); g.fill(); }
        for (let ring = 0; ring < 2; ring++) {
          const ph = (t * 1.5 + i * 0.27 + ring * 0.5) % 1, rx = (1.0 + ph * 3.4) * k, ry = rx * 0.24, n = Math.round(12 + ph * 22);
          g.globalAlpha = (1 - ph) * 0.95; g.fillStyle = ring ? '#ffffff' : '#70f0ff';
          for (let a = 0; a < n; a++) { const q = a / n * Math.PI * 2 + ph; if (a % 3 === 2) continue; px2(g, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry); }
        }
      });
    } else {
      PAWS.forEach(([u, v, ku, kv, near], i) => {
        const r = rng(tick * 131 + i * 977 + 7), cx = x + u * k, cy = y + (v - 0.3) * k;
        // 腳掌旁邊竄出來的短電弧（一閃一閃）
        const n = near ? 3 : 2;
        for (let j = 0; j < n; j++) {
          if (r() < 0.15) continue;
          const q = Math.PI * (0.05 + r() * 0.9) + (r() < 0.5 ? Math.PI : 0) * 0.35, len = (1.6 + r() * 2.2) * k;
          const ex = cx + Math.cos(q) * len * (r() < 0.5 ? -1 : 1), ey = cy + Math.abs(Math.sin(q)) * len * 0.35 - r() * len * 0.5;
          g.globalAlpha = 0.95;
          arc(g, jag(r, cx, cy, ex, ey, 4, 0.55 * k), '#70f0ff', '#ffffff');
        }
        // 浮在空中：腳掌往地面劈下一道雷；站在地上：貼著地面竄到下一隻腳
        if (GROUND - cy > 8) { if (r() < (near ? 0.45 : 0.3)) { g.globalAlpha = 0.9; arc(g, jag(r, cx, cy + 0.3 * k, cx + (r() - 0.5) * 1.6 * k, GROUND, 5, 0.5 * k), '#70f0ff', '#ffffff'); } }
        else if (near && r() < 0.3) { const [u2, v2] = PAWS[(i + 1) % 4]; g.globalAlpha = 0.9; arc(g, jag(r, cx, cy + 0.4 * k, x + u2 * k, y + (v2 + 0.2) * k, 6, 0.4 * k), '#70f0ff', '#ffffff'); }
        // 偶爾一道沿著腿往上爬到膝蓋
        if (r() < (near ? 0.35 : 0.2)) { g.globalAlpha = 0.85; arc(g, jag(r, cx, cy - 0.4 * k, x + ku * k, y + kv * k, 4, 0.6 * k), '#5e70e8', '#c8f8ff'); }
        // 往上跳的電火花
        for (let s = 0; s < 4; s++) {
          const ph = (t * 1.8 + i * 0.31 + s * 0.25) % 1, sx = cx + (Math.sin(i * 3.1 + s * 2.3) * 1.8) * k, sy = cy - ph * 3.2 * k;
          g.globalAlpha = 1 - ph; g.fillStyle = s % 2 ? '#fff098' : '#c8f8ff'; px2(g, sx, sy);
        }
      });
    }
    g.restore();
  };
})();
