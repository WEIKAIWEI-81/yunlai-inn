// ============================================================================
//  v62：圖鑑全身像背後的光環（每隻頭目各自一種）
//  ・只加在 MonArt.sprite（圖鑑、擊倒卡、劇情頭像）；戰場用 MonArt.poseSprite，不受影響
//  ・原本通用的頭目光輪在這裡不畫，換成各自的光環
//  ・圖鑑裡還沒遇過的剪影不加光環
//  ・光環只畫在身體外框的正方形（稍微放大一點）裡，圖鑑裁圖時身體不會縮太多
//  （載入順序：放在 v61dex.js 後面）
// ============================================================================
(function () {
  if (typeof MonArt === 'undefined' || typeof PX === 'undefined' || typeof document === 'undefined') return;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const RGB = {};
  const C = (h) => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const seedOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const rng = (seed) => { let s = seed || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

  // ---------- 一張透明的畫布：一格一格畫，疊色用 over ----------
  function Layer(S, x0, y0, x1, y1) {
    const buf = new Float32Array(S * S * 4), mask = new Uint8Array(S * S);
    const X0 = Math.max(0, Math.floor(x0)), Y0 = Math.max(0, Math.floor(y0)), X1 = Math.min(S, Math.ceil(x1)), Y1 = Math.min(S, Math.ceil(y1));
    const L = { S };
    const blend = (i, c, a) => { const A = buf[i + 3], k = A * (1 - a), o = a + k; if (o <= 0) return; buf[i] = (c[0] * a + buf[i] * k) / o; buf[i + 1] = (c[1] * a + buf[i + 1] * k) / o; buf[i + 2] = (c[2] * a + buf[i + 2] * k) / o; buf[i + 3] = o; };
    L.dot = (x, y, col, a = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < X0 || y < Y0 || x >= X1 || y >= Y1 || a <= 0) return L; blend((y * S + x) * 4, C(col), Math.min(1, a)); return L; };
    const area = (cx, cy, r, fn) => {
      const a = Math.max(X0, Math.floor(cx - r - 1)), b = Math.min(X1, Math.ceil(cx + r + 1)), c = Math.max(Y0, Math.floor(cy - r - 1)), d = Math.min(Y1, Math.ceil(cy + r + 1));
      for (let y = c; y < d; y++) for (let x = a; x < b; x++) fn(x, y, x + 0.5 - cx, y + 0.5 - cy);
    };
    // 光暈：r0 以內一樣亮，往外一階一階變淡到 r1
    L.glow = (cx, cy, r0, r1, col, a, bands = 4) => { area(cx, cy, r1, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d >= r1) return; const q = d <= r0 ? 1 : Math.ceil((1 - (d - r0) / (r1 - r0)) * bands) / bands; L.dot(x, y, col, a * q); }); return L; };
    L.disc = (cx, cy, r, col, a = 1) => { area(cx, cy, r, (x, y, dx, dy) => { if (dx * dx + dy * dy <= r * r) L.dot(x, y, col, a); }); return L; };
    L.ring = (cx, cy, r, th, col, a = 1, test) => { area(cx, cy, r + th, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (Math.abs(d - r) <= th / 2 && (!test || test(Math.atan2(dy, dx)))) L.dot(x, y, col, a); }); return L; };
    const mark = (cx, cy, r) => { area(cx, cy, r, (x, y, dx, dy) => { if (dx * dx + dy * dy <= r * r + 0.02) mask[y * S + x] = 1; }); };
    const flush = (col, a) => { for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const i = y * S + x; if (mask[i]) { mask[i] = 0; L.dot(x, y, col, a); } } return L; };
    L.line = (xa, ya, xb, yb, w, col, a = 1) => { const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) * 2)); for (let i = 0; i <= n; i++) mark(xa + (xb - xa) * i / n, ya + (yb - ya) * i / n, w / 2); return flush(col, a); };
    L.path = (pts, w, col, a = 1) => { for (let j = 1; j < pts.length; j++) { const [xa, ya] = pts[j - 1], [xb, yb] = pts[j], n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) * 2)); for (let i = 0; i <= n; i++) mark(xa + (xb - xa) * i / n, ya + (yb - ya) * i / n, w / 2); } return flush(col, a); };
    // 橢圓的線：rot 是傾斜，test(角度) 決定哪一段要畫
    L.ell = (cx, cy, rx, ry, rot, w, col, a = 1, test) => { const n = Math.ceil((rx + ry) * 4), c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < n; i++) { const t = i / n * TAU; if (test && !test(t)) continue; const u = Math.cos(t) * rx, v = Math.sin(t) * ry; mark(cx + u * c - v * s, cy + u * s + v * c, w / 2); } return flush(col, a); };
    // 半徑跟著角度起伏的圈（浪、雲邊）
    L.wavy = (cx, cy, r, amp, k, ph, w, col, a = 1, test) => { const n = Math.ceil(r * 10); for (let i = 0; i < n; i++) { const t = i / n * TAU; if (test && !test(t)) continue; const rr = r + amp * Math.sin(k * t + ph); mark(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, w / 2); } return flush(col, a); };
    L.tri = (ax, ay, bx, by, cx, cy, col, a = 1) => {
      const xa = Math.max(X0, Math.floor(Math.min(ax, bx, cx))), xb = Math.min(X1, Math.ceil(Math.max(ax, bx, cx))), ya2 = Math.max(Y0, Math.floor(Math.min(ay, by, cy))), yb2 = Math.min(Y1, Math.ceil(Math.max(ay, by, cy)));
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-6) return L;
      for (let y = ya2; y < yb2; y++) for (let x = xa; x < xb; x++) {
        const px = x + 0.5, py = y + 0.5, u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
        if (u >= -0.02 && v >= -0.02 && u + v <= 1.02) L.dot(x, y, col, a);
      }
      return L;
    };
    L.spark = (x, y, s, col, a = 1, core) => { L.line(x - s, y, x + s, y, 1, col, a).line(x, y - s, x, y + s, 1, col, a); if (core) L.dot(x, y, core, 1); return L; };
    L.image = () => { const im = new ImageData(S, S), d = im.data; for (let i = 0; i < S * S * 4; i += 4) { if (!buf[i + 3]) continue; d[i] = buf[i]; d[i + 1] = buf[i + 1]; d[i + 2] = buf[i + 2]; d[i + 3] = Math.round(buf[i + 3] * 255); } return im; };
    return L;
  }

  // ---------- 常用的畫法 ----------
  const pol = (x, y, r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  // 一圈尖刺／光芒：根部寬 hw，從 r0 伸到 r1；alt＞0 時單數根短一點
  function rays(L, x, y, r0, r1, n, hw, col, a, rot = 0, alt = 0, inner) {
    for (let i = 0; i < n; i++) {
      const t = rot + i * TAU / n, len = r1 - (i % 2 ? (r1 - r0) * alt : 0), da = hw / r0;
      const [ax, ay] = pol(x, y, r0, t - da), [bx, by] = pol(x, y, r0, t + da), [tx, ty] = pol(x, y, len, t);
      L.tri(ax, ay, bx, by, tx, ty, col, a);
      if (inner) { const [cx, cy] = pol(x, y, r0, t - da * 0.4), [dx, dy] = pol(x, y, r0, t + da * 0.4), [ux, uy] = pol(x, y, r0 + (len - r0) * 0.7, t); L.tri(cx, cy, dx, dy, ux, uy, inner, a); }
    }
  }
  // 一圈火舌：往外竄、尖端往一邊勾
  function flames(L, x, y, r0, r1, n, col, core, rnd, a = 0.9, curl = 0.16, rot = 0) {
    for (let i = 0; i < n; i++) {
      const t = rot + i * TAU / n + (rnd() - 0.5) * 0.12, len = r0 + (r1 - r0) * (0.6 + rnd() * 0.4), da = (TAU / n) * 0.42;
      const [ax, ay] = pol(x, y, r0 - 2, t - da), [bx, by] = pol(x, y, r0 - 2, t + da), [tx, ty] = pol(x, y, len, t + curl);
      L.tri(ax, ay, bx, by, tx, ty, col, a);
      const [cx, cy] = pol(x, y, r0 - 1, t - da * 0.45), [dx, dy] = pol(x, y, r0 - 1, t + da * 0.45), [ux, uy] = pol(x, y, r0 + (len - r0) * 0.55, t + curl * 0.6);
      L.tri(cx, cy, dx, dy, ux, uy, core, a);
    }
  }
  // 往上燒的小火（狐火、鬼火）
  function wisp(L, x, y, s, col, core, a = 0.95) {
    L.disc(x, y, s, col, a).tri(x - s, y - s * 0.2, x + s, y - s * 0.2, x + s * 0.3, y - s * 2.6, col, a);
    L.disc(x, y + s * 0.15, s * 0.5, core, a).tri(x - s * 0.45, y, x + s * 0.45, y, x + s * 0.15, y - s * 1.4, core, a);
  }
  // 一圈齒輪
  function gear(L, x, y, r, n, tooth, th, col, a, rot = 0) {
    L.ring(x, y, r, th, col, a);
    for (let i = 0; i < n; i++) {
      const t = rot + i * TAU / n, da = (TAU / n) * 0.24;
      const p1 = pol(x, y, r, t - da), p2 = pol(x, y, r, t + da), p3 = pol(x, y, r + tooth, t + da * 0.8), p4 = pol(x, y, r + tooth, t - da * 0.8);
      L.tri(...p1, ...p2, ...p3, col, a).tri(...p1, ...p3, ...p4, col, a);
    }
  }
  // 一把往外指的小劍
  function sword(L, x, y, t, r0, len, col, edge, guard, a = 0.95) {
    const [bx, by] = pol(x, y, r0, t), [tx, ty] = pol(x, y, r0 + len, t), px = -Math.sin(t), py = Math.cos(t), hw = Math.max(1.1, len * 0.09);
    L.tri(bx + px * hw, by + py * hw, bx - px * hw, by - py * hw, tx, ty, col, a);
    L.line(bx, by, bx + (tx - bx) * 0.8, by + (ty - by) * 0.8, 1, edge, a);
    L.line(bx + px * hw * 2.4, by + py * hw * 2.4, bx - px * hw * 2.4, by - py * hw * 2.4, 1.2, guard, a);
    const [hx, hy] = pol(x, y, r0 - len * 0.22, t); L.line(bx, by, hx, hy, 1.2, guard, a);
  }
  // 閃電：折線，往兩邊亂抖
  function bolt(L, xa, ya, xb, yb, segs, jit, w, col, a, rnd, core) {
    const pts = [[xa, ya]], nx = -(yb - ya), ny = xb - xa, nl = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < segs; i++) { const t = i / segs, j = (rnd() - 0.5) * 2 * jit; pts.push([xa + (xb - xa) * t + nx / nl * j, ya + (yb - ya) * t + ny / nl * j]); }
    pts.push([xb, yb]);
    L.path(pts, w, col, a); if (core) L.path(pts, 1, core, a);
    return pts;
  }
  // 一圈散開的小點
  function dots(L, x, y, r0, r1, n, col, a, rnd, size = 1) {
    for (let i = 0; i < n; i++) { const t = rnd() * TAU, r = r0 + (r1 - r0) * rnd(), [px, py] = pol(x, y, r, t); if (size > 1) L.disc(px, py, size / 2 + 0.2, col, a); else L.dot(px, py, col, a); }
  }
  // 雪花：六條枝，枝上再分岔
  function snowflake(L, x, y, r, w, col, a, rot = 0) {
    for (let i = 0; i < 6; i++) {
      const t = rot + i * TAU / 6, [ex, ey] = pol(x, y, r, t); L.line(x, y, ex, ey, w, col, a);
      for (const [f, l] of [[0.5, 0.24], [0.74, 0.17]]) { const [bx, by] = pol(x, y, r * f, t); for (const s of [-1, 1]) { const [cx, cy] = pol(bx, by, r * l, t + s * 58 * D2R); L.line(bx, by, cx, cy, Math.max(1, w * 0.75), col, a); } }
    }
  }
  // 一顆菱形
  const diamond = (L, x, y, rx, ry, col, a = 1) => L.tri(x - rx, y, x + rx, y, x, y - ry, col, a).tri(x - rx, y, x + rx, y, x, y + ry, col, a);
  const dash = (n, on = 0.6, ph = 0) => (t) => (((t + ph) / TAU * n) % 1 + 1) % 1 < on;

  // ====================================================================
  //  每隻頭目的光環：x,y＝中心，R＝身體外框的半邊長，r＝亂數
  // ====================================================================
  const AURA = {
    // 熔岩石魔：一圈裂開的岩漿石環，縫裡透出岩漿，上面冒著熱氣般的短火
    lavagolem(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#ff5a10', 0.32, 5);
      flames(L, x, y, R * 0.9, R * 1.1, 22, '#ff7a1a', '#ffd040', r, 0.85, 0.05);
      L.ring(x, y, R * 0.88, 4, '#3a2a2a', 0.95).ring(x, y, R * 0.88, 2, '#5e443a', 0.95);
      for (let i = 0; i < 14; i++) { const t = i * TAU / 14 + r() * 0.2, [ax, ay] = pol(x, y, R * 0.88 - 2, t), [bx, by] = pol(x, y, R * 0.88 + 2, t + 0.05); L.line(ax, ay, bx, by, 1, '#ff7a1a', 1); }
      dots(L, x, y, R * 0.7, R * 1.1, 18, '#ffe890', 1, r);
    },
    // 殭屍王：金色的王冠環，環上一圈尖角，嵌紅寶石，綠色的鬼火繞著
    zombieking(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#3a8a5a', 0.3, 5);
      rays(L, x, y, R * 0.9, R * 1.12, 12, 2.2, '#a87c1e', 0.95, -Math.PI / 2, 0.45, '#f4d458');
      L.ring(x, y, R * 0.9, 3, '#a87c1e', 1).ring(x, y, R * 0.9, 1, '#f4d458', 1);
      for (let i = 0; i < 6; i++) { const [px, py] = pol(x, y, R * 0.9, -Math.PI / 2 + i * TAU / 6); L.disc(px, py, 1.8, '#8a1a1a', 1).dot(px, py - 1, '#ff4020', 1); }
      for (let i = 0; i < 6; i++) { const [px, py] = pol(x, y, R * 1.02, -Math.PI / 2 + (i + 0.5) * TAU / 6); wisp(L, px, py, 1.6, '#58c88c', '#d8ffe8'); }
    },
    // 玄尾妖狐：紫色的狐火圍成一圈，中間一道斷斷續續的細環
    blackfox(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5a2a8a', 0.34, 5);
      L.ring(x, y, R * 0.86, 1.4, '#c890ff', 0.9, dash(18, 0.55));
      L.ring(x, y, R * 0.96, 1, '#5a2a5a', 0.8);
      for (let i = 0; i < 9; i++) { const [px, py] = pol(x, y, R * 0.96, -Math.PI / 2 + i * TAU / 9); wisp(L, px, py + 1, 2.0, '#a060ff', '#f4e0ff'); }
      dots(L, x, y, R * 0.6, R * 1.1, 10, '#ff3060', 1, r);
    },
    // 偃甲巨像：身後一個大齒輪，裡面一圈青色的機關光
    colossus(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.1, '#40a0b0', 0.26, 5);
      gear(L, x, y, R * 0.88, 18, R * 0.14, 4, '#8a6a3a', 1, 0.1);
      L.ring(x, y, R * 0.88, 1, '#f4cc70', 1).ring(x, y, R * 0.74, 1.6, '#40e0f0', 0.95, dash(12, 0.7));
      for (let i = 0; i < 18; i++) { const [px, py] = pol(x, y, R * 0.88 + R * 0.08, 0.1 + i * TAU / 18); L.dot(px, py, '#d8ffff', 1); }
      for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + 0.35; L.line(...pol(x, y, R * 0.4, t), ...pol(x, y, R * 0.86, t), 2, '#5a4020', 0.9); }
    },
    // 無名劍魄：十二把劍圍成一圈，劍尖朝外
    swordsoul(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#80b0ff', 0.28, 5);
      L.ring(x, y, R * 0.8, 1.2, '#80c0ff', 0.9);
      for (let i = 0; i < 12; i++) sword(L, x, y, -Math.PI / 2 + i * TAU / 12, R * 0.8, R * 0.34, '#c8d8f0', '#ffffff', '#d8b048');
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#ffffff', 1, r);
    },
    // 天狼星獸：一圈星座，左上方一顆大大的天狼星
    skywolf(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.14, '#3a4a9a', 0.36, 5);
      L.ring(x, y, R * 0.9, 1, '#8a98c8', 0.8, dash(28, 0.5));
      const S = []; for (let i = 0; i < 13; i++) { const t = -Math.PI / 2 + i * TAU / 13 + (r() - 0.5) * 0.25; S.push(pol(x, y, R * (0.92 + r() * 0.16), t)); }
      for (let i = 0; i < S.length; i++) { const p = S[i], q = S[(i + 1) % S.length]; L.line(p[0], p[1], q[0], q[1], 1, '#cfe0ff', 0.75); }
      S.forEach(([px, py], i) => { if (i % 3 === 0) L.spark(px, py, 2, '#fff8d0', 1, '#ffffff'); else L.disc(px, py, 1.1, '#fff8d0', 1); });
      const [sx, sy] = pol(x, y, R * 1.0, -135 * D2R); L.spark(sx, sy, 4, '#fff8d0', 1, '#ffffff').line(sx - 2, sy - 2, sx + 2, sy + 2, 1, '#cfe0ff', 0.9).line(sx - 2, sy + 2, sx + 2, sy - 2, 1, '#cfe0ff', 0.9);
    },
    // 霸戟戰魂：紅金相間的戰氣尖芒，身後交叉兩柄長戟
    halberdsoul(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#b02a1a', 0.32, 5);
      rays(L, x, y, R * 0.7, R * 1.14, 16, 2.6, '#e03424', 0.85, -Math.PI / 2, 0.35, '#f0c040');
      for (const s of [-1, 1]) {
        const ax = x - R * 1.05 * s, ay = y + R * 1.05, bx = x + R * 0.95 * s, by = y - R * 0.95;
        L.line(ax, ay, bx, by, 2, '#7a1a10', 1);
        const t = Math.atan2(by - ay, bx - ax), [hx, hy] = pol(bx, by, -R * 0.14, t);
        L.tri(hx, hy, ...pol(hx, hy, R * 0.16, t + 1.9), ...pol(bx, by, R * 0.06, t), '#dfe6f2', 1).tri(...pol(bx, by, -R * 0.05, t), ...pol(bx, by, R * 0.03, t - 0.4), ...pol(bx, by, R * 0.14, t), '#dfe6f2', 1);
        L.line(...pol(hx, hy, R * 0.02, t), ...pol(hx, hy, R * 0.02, t + Math.PI), 2.4, '#f0c040', 1);
      }
      L.ring(x, y, R * 0.7, 1.4, '#ffd880', 0.9);
    },
    // 流霞蛟王：一圈霞色的雲，上半圈三道彩虹
    xiadragon(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#f07aa0', 0.28, 5);
      const up = (t) => Math.sin(t) < 0.15;
      L.ring(x, y, R * 0.98, 2, '#f07aa0', 0.95, up).ring(x, y, R * 0.92, 2, '#ffd040', 0.95, up).ring(x, y, R * 0.86, 2, '#70c8f0', 0.95, up);
      for (let i = 0; i < 12; i++) {
        const t = i * TAU / 12 + 0.26, [px, py] = pol(x, y, R * 1.02, t), s = 2.6 + (i % 3) * 0.6;
        L.disc(px, py, s + 1, '#e83a5a', 0.9).disc(px - 1, py - 1, s, '#ffd0b8', 1).disc(px + s * 0.6, py, s * 0.7, '#ffe0f0', 1);
      }
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#fff080', 1, r, 2);
    },
    // 劍心魔：一輪黑色的尖刺日輪，紅色的裂紋往外竄
    yandemon(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.14, '#a01020', 0.36, 5);
      rays(L, x, y, R * 0.74, R * 1.12, 14, 3.0, '#2a1838', 0.95, -Math.PI / 2, 0.3, '#5a1830');
      L.ring(x, y, R * 0.74, 2, '#ff3040', 1);
      for (let i = 0; i < 7; i++) { const t = i * TAU / 7 + 0.2; bolt(L, ...pol(x, y, R * 0.74, t), ...pol(x, y, R * 1.08, t + 0.15), 4, 2, 1, '#ff5868', 1, r); }
    },
    // 玄溟巨鰲：一圈翻捲的浪，浪花和氣泡
    guiao(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#2a8a8a', 0.28, 5);
      L.wavy(x, y, R * 0.92, R * 0.05, 10, 0, 3, '#3e6a60', 1).wavy(x, y, R * 0.92, R * 0.05, 10, 0, 1, '#60f0d0', 1);
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.25) * TAU / 10 - Math.PI / 2, [px, py] = pol(x, y, R * 0.98, t);
        L.tri(...pol(x, y, R * 0.92, t - 0.12), ...pol(x, y, R * 0.92, t + 0.18), ...pol(x, y, R * 1.1, t + 0.32), '#60f0d0', 0.95);
        L.disc(...pol(x, y, R * 1.08, t + 0.3), 1.2, '#dcfaff', 1);
      }
      for (let i = 0; i < 9; i++) { const [px, py] = pol(x, y, R * (0.7 + r() * 0.4), r() * TAU), s = 1 + r() * 1.4; L.ring(px, py, s, 1, '#60f0d0', 1).dot(px - 0.5, py - 0.5, '#dcfaff', 1); }
    },
    // 千悔魔：碎掉的鏡片繞成一圈，閃著淡淡的紅光
    qianhui(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#582e78', 0.32, 5);
      L.ring(x, y, R * 0.84, 1.2, '#c8d0ec', 0.9, dash(10, 0.75, 0.3));
      for (let i = 0; i < 12; i++) {
        const t = i * TAU / 12 + (r() - 0.5) * 0.2, rr = R * (0.94 + r() * 0.12), [px, py] = pol(x, y, rr, t), s = R * (0.08 + r() * 0.05), q = r() * TAU;
        const A = pol(px, py, s, q), B = pol(px, py, s * 0.8, q + 2.3), D = pol(px, py, s * 1.1, q + 4.0);
        L.tri(...A, ...B, ...D, '#d0c0e0', 1); L.line(...A, ...B, 1, '#a090b8', 1); L.line(...A, ...D, 1, '#f2f8ff', 1);
      }
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#ff3070', 1, r);
    },
    // 燼心地龍：捲著往上竄的龍焰，火裡飛著火星
    emberwyrm(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.15, '#c83a10', 0.36, 5);
      flames(L, x, y, R * 0.8, R * 1.15, 18, '#ff7418', '#ffe24a', r, 0.9, 0.3);
      flames(L, x, y, R * 0.76, R * 0.98, 18, '#c83a10', '#ff9a3a', r, 0.9, 0.3, TAU / 36);
      L.ring(x, y, R * 0.76, 2, '#6a1a08', 1);
      dots(L, x, y, R * 0.7, R * 1.12, 16, '#fff060', 1, r);
    },
    // 冥河擺渡人：一圈飄著的魂火，身後一輪慘白的月
    ferrylord(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#3e5a58', 0.34, 5);
      L.disc(x + R * 0.42, y - R * 0.5, R * 0.36, '#c8e8e0', 0.85).disc(x + R * 0.5, y - R * 0.56, R * 0.3, '#a0c8c0', 0.6);
      L.ring(x, y, R * 0.88, 1, '#40ffc0', 0.7, dash(20, 0.5));
      for (let i = 0; i < 8; i++) { const t = i * TAU / 8 + 0.3, [px, py] = pol(x, y, R * (0.96 + (i % 2) * 0.08), t); wisp(L, px, py + 1, 1.8, '#40ffc0', '#e0fff0'); }
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#c8ffe8', 1, r);
    },
    // 霜尾狐后：身後一朵大雪花，外面一圈冰晶
    frostfox(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5aa0e0', 0.3, 5);
      snowflake(L, x, y, R * 1.08, 2.4, '#3a78c0', 0.9, -Math.PI / 2);
      snowflake(L, x, y, R * 1.06, 1, '#9ad8ff', 1, -Math.PI / 2);
      L.ring(x, y, R * 0.72, 1.4, '#9ad8ff', 0.95);
      for (let i = 0; i < 12; i++) { const [px, py] = pol(x, y, R * 0.94, i * TAU / 12 + TAU / 24); diamond(L, px, py, 1.4, 2.6, '#e0faff', 1); L.dot(px, py, '#3a78c0', 1); }
    },
    // 萬機天樞：三道斜斜的星軌，軌上有星，外面一圈刻度
    tianshu(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#2a8a9a', 0.26, 5);
      for (let i = 0; i < 24; i++) { const t = i * TAU / 24; L.line(...pol(x, y, R * 0.98, t), ...pol(x, y, R * (i % 3 ? 1.05 : 1.12), t), i % 3 ? 1 : 2, '#c8a048', 1); }
      L.ring(x, y, R * 0.98, 1.4, '#7a6028', 1);
      for (let k = 0; k < 3; k++) {
        const rot = -0.5 + k * TAU / 3; L.ell(x, y, R * 1.02, R * 0.34, rot, 1.2, '#f0d070', 0.95);
        const t = 0.9 + k * 1.7, u = Math.cos(t) * R * 1.02, v = Math.sin(t) * R * 0.34; L.disc(x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot), 2, '#60f0ff', 1);
      }
    },
    // 天劍遺鋒：八道又長又利的劍光，中間一圈刻著紅色符紋的環
    skyblade(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#7aa8ff', 0.28, 5);
      rays(L, x, y, R * 0.5, R * 1.16, 8, 2.4, '#a0c8ff', 0.9, -Math.PI / 2, 0, '#ffffff');
      rays(L, x, y, R * 0.6, R * 0.98, 8, 1.6, '#6a7aa8', 0.9, -Math.PI / 2 + TAU / 16, 0, '#c0c8e0');
      L.ring(x, y, R * 0.82, 2, '#4a4a60', 1).ring(x, y, R * 0.82, 1, '#e8faff', 1);
      for (let i = 0; i < 8; i++) { const [px, py] = pol(x, y, R * 0.82, -Math.PI / 2 + (i + 0.5) * TAU / 8); diamond(L, px, py, 1.2, 1.8, '#c8303a', 1); }
    },
    // 隕星天狗：被吃掉一角的黑日，金色的日冕，幾道流星劃過
    meteorhound(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5a329e', 0.34, 5);
      for (let i = 0; i < 28; i++) { const t = i * TAU / 28, len = R * (0.92 + (i % 3 === 0 ? 0.2 : (i % 2) * 0.08)); L.line(...pol(x, y, R * 0.66, t), ...pol(x, y, len, t), i % 3 === 0 ? 2 : 1, '#ffd858', 0.9); }
      L.disc(x, y, R * 0.68, '#120828', 1).ring(x, y, R * 0.68, 2, '#ffd858', 1);
      for (let i = 0; i < 4; i++) { const sx = x + R * (0.3 + i * 0.22), sy = y - R * (1.02 - i * 0.12), L2 = R * 0.3; L.line(sx, sy, sx - L2, sy + L2 * 0.6, 1, '#ffd858', 0.85).disc(sx, sy, 1.3, '#fffaf0', 1); }
    },
    // 破陣鬼將：一圈槍尖，兩面破旗，火星和黑煙
    wargeneral(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#b82018', 0.32, 5);
      L.ring(x, y, R * 0.96, 1, '#241822', 0.8);
      for (let i = 0; i < 12; i++) {
        const t = -Math.PI / 2 + i * TAU / 12; L.line(...pol(x, y, R * 0.82, t), ...pol(x, y, R * 0.96, t), 1.4, '#3a2414', 1);
        L.tri(...pol(x, y, R * 0.96, t - 0.06), ...pol(x, y, R * 0.96, t + 0.06), ...pol(x, y, R * 1.14, t), '#7c8498', 1); L.line(...pol(x, y, R * 0.98, t), ...pol(x, y, R * 1.1, t), 1, '#c8d2e2', 1);
      }
      for (const s of [-1, 1]) { const bx = x + s * R * 0.98, by = y - R * 0.62; L.line(bx, by + R * 0.5, bx, by - R * 0.42, 1.4, '#3a2414', 1); L.tri(bx, by - R * 0.4, bx, by, bx - s * R * 0.32, by - R * 0.26, '#b82018', 1).tri(bx - s * R * 0.32, by - R * 0.26, bx, by, bx - s * R * 0.22, by - R * 0.05, '#ff6030', 0.9); }
      dots(L, x, y, R * 0.6, R * 1.1, 14, '#ffd878', 1, r);
    },
    // 九霄鸞鳥：身後一輪金日，一圈長長的翎羽往外放射
    luanbird(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.15, '#ff9a50', 0.34, 5);
      for (let i = 0; i < 14; i++) {
        const t = -Math.PI / 2 + i * TAU / 14, len = R * (1.02 + (i % 2) * 0.12), da = 0.09;
        L.tri(...pol(x, y, R * 0.66, t - da), ...pol(x, y, R * 0.66, t + da), ...pol(x, y, len, t), '#e8603a', 0.95);
        L.line(...pol(x, y, R * 0.68, t), ...pol(x, y, len - 2, t), 1, '#ffe060', 1);
        L.disc(...pol(x, y, len - R * 0.08, t), 1.8, i % 2 ? '#30b8a8' : '#ffd040', 1).dot(...pol(x, y, len - R * 0.08, t), '#fffbe0', 1);
      }
      L.ring(x, y, R * 0.66, 3, '#ffd040', 1).ring(x, y, R * 0.66, 1, '#fffbe0', 1);
    },
    // 沉淵古鯨：深海的漩渦，三條旋臂往外捲，氣泡往上冒
    deepwhale(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#1a5a8c', 0.32, 5);
      for (let k = 0; k < 3; k++) {
        const pts = [], pts2 = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = k * TAU / 3 + t * TAU * 0.85, rr = R * (0.45 + 0.67 * t); pts.push(pol(x, y, rr, a)); pts2.push(pol(x, y, rr - 2, a + 0.05)); }
        L.path(pts2, 3, '#2d4664', 0.9).path(pts, 1.6, '#68eeff', 0.95);
      }
      for (let i = 0; i < 10; i++) { const [px, py] = pol(x, y, R * (0.75 + r() * 0.35), r() * TAU), s = 0.8 + r() * 1.4; L.ring(px, py, s, 1, '#68eeff', 1).dot(px - 0.5, py - 0.5, '#ecffff', 1); }
    },
    // 無相鏡主：一面完美的圓鏡光環，八片菱形鏡面，鏡光一道道放出去
    wuxiang(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#8a90a8', 0.3, 5);
      rays(L, x, y, R * 0.6, R * 1.12, 16, 1.2, '#b0c0e0', 0.6, -Math.PI / 2 + TAU / 32);
      L.ring(x, y, R * 0.94, 3, '#c8a050', 1).ring(x, y, R * 0.94, 1, '#fff4d0', 1).ring(x, y, R * 0.84, 1, '#dceeff', 1);
      for (let i = 0; i < 8; i++) { const [px, py] = pol(x, y, R * 0.94, -Math.PI / 2 + i * TAU / 8); diamond(L, px, py, 2.6, 3.6, '#5a5a78', 1); diamond(L, px, py, 1.6, 2.6, '#f0f0ff', 1); L.dot(px - 0.5, py - 1, '#ffffff', 1); }
    },
    // 雷閣舊主：金色的雷環，一道道閃電往外劈
    bellsoul(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#384698', 0.34, 5);
      for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * TAU / 10 + 0.1; bolt(L, ...pol(x, y, R * 0.86, t), ...pol(x, y, R * 1.14, t + 0.12), 4, 2.2, 2, '#70f0ff', 1, r, '#ffffff'); }
      L.ring(x, y, R * 0.86, 3, '#f0be40', 1).ring(x, y, R * 0.86, 1, '#fff098', 1);
      for (let i = 0; i < 10; i++) { const [px, py] = pol(x, y, R * 0.86, -Math.PI / 2 + (i + 0.5) * TAU / 10); L.disc(px, py, 2, '#c8281c', 1).dot(px - 0.5, py - 0.5, '#f4e6c0', 1); }
    },
    // 蝕歲龍：裂開的鐘面，羅馬刻度，指針，流沙
    shisuilong(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#e8a038', 0.3, 5);
      const cracked = (t) => { const d = ((t / TAU * 6) % 1 + 1) % 1; return d > 0.08; };
      L.ring(x, y, R * 0.96, 4, '#7a5220', 1, cracked).ring(x, y, R * 0.96, 1.4, '#f0cc6c', 1, cracked);
      for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + i * TAU / 12, w = i % 3 ? 1 : 2; L.line(...pol(x, y, R * 0.8, t), ...pol(x, y, R * 0.9, t), w, '#9a7034', 1); }
      L.line(x, y, ...pol(x, y, R * 1.12, -Math.PI / 2 - 0.5), 2, '#7a5220', 0.95).line(x, y, ...pol(x, y, R * 1.0, 0.35), 2, '#7a5220', 0.95);
      for (let i = 0; i < 14; i++) { const t = r() * TAU, rr = R * (0.98 + r() * 0.14), [px, py] = pol(x, y, rr, t); L.dot(px, py, '#eea82c', 1).dot(px, py + 1, '#f0cc6c', 0.7); }
    },
    // 司歲：金色的時輪，十二道刻度，一串沙沿著環流
    sisui(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#c8a868', 0.32, 5);
      L.ring(x, y, R * 1.0, 3, '#8a6a38', 1).ring(x, y, R * 1.0, 1, '#ffd860', 1).ring(x, y, R * 0.88, 1, '#c8a868', 1);
      for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + i * TAU / 12; L.line(...pol(x, y, R * 0.88, t), ...pol(x, y, R * (i % 3 ? 0.95 : 1.12), t), i % 3 ? 1 : 2, '#8a6a38', 1); }
      for (let i = 0; i < 24; i++) { const t = -Math.PI / 2 + 0.6 + i * 0.07; L.disc(...pol(x, y, R * 0.94, t), Math.max(0.6, 1.6 - i * 0.05), '#ffd860', 1); }
    },
    // 砂衛・昨日：泛黃的舊環，往回倒轉的箭頭，沙往下掉
    shazuo(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#a87a30', 0.28, 5);
      L.ring(x - 2, y, R * 0.94, 1, '#e0b860', 0.45).ring(x, y, R * 0.94, 2, '#a87a30', 1, dash(16, 0.7));
      for (let i = 0; i < 4; i++) { const t = -Math.PI / 2 + i * TAU / 4 + 0.4, [px, py] = pol(x, y, R * 0.94, t); L.tri(...pol(px, py, 3, t - Math.PI / 2 + 0.9), ...pol(px, py, 3, t - Math.PI / 2 - 0.9), ...pol(px, py, 3.4, t + Math.PI / 2 + Math.PI), '#c03020', 1); }
      for (let i = 0; i < 12; i++) { const px = x + (r() - 0.5) * R * 2.0, py = y + (r() - 0.5) * R * 2.0; if (Math.hypot(px - x, py - y) < R * 0.6) continue; L.line(px, py, px, py + 2, 1, '#f8dc80', 1); }
    },
    // 砂衛・此刻：銀藍色、乾乾淨淨的一圈，頂上只亮一格
    shaci(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#4a5a70', 0.28, 5);
      L.ring(x, y, R * 0.96, 2, '#4a5a70', 1).ring(x, y, R * 0.96, 1, '#d8f0ff', 1).ring(x, y, R * 0.84, 1, '#8aa0b8', 0.9);
      for (let i = 0; i < 60; i += 5) { const t = -Math.PI / 2 + i * TAU / 60; L.line(...pol(x, y, R * 0.98, t), ...pol(x, y, R * 1.06, t), 1, '#8aa0b8', 1); }
      L.line(...pol(x, y, R * 0.84, -Math.PI / 2), ...pol(x, y, R * 1.14, -Math.PI / 2), 3, '#e8c860', 1).spark(...pol(x, y, R * 1.08, -Math.PI / 2), 3, '#fff6c8', 1, '#ffffff');
    },
    // 砂衛・來日：淡金色的晨光，光芒往上半邊散開
    shalai(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#e8c878', 0.32, 5);
      for (let i = 0; i < 11; i++) { const t = Math.PI + 0.15 + i * (Math.PI - 0.3) / 10, len = R * (i % 2 ? 1.0 : 1.14); L.tri(...pol(x, y, R * 0.6, t - 0.06), ...pol(x, y, R * 0.6, t + 0.06), ...pol(x, y, len, t), '#e8b850', 0.9); }
      L.ring(x, y, R * 0.66, 2, '#b08840', 1).ring(x, y, R * 0.66, 1, '#fff0a8', 1);
      L.ring(x, y, R * 0.96, 1, '#b08840', 0.8, (t) => Math.sin(t) > -0.1);
      dots(L, x, y, R * 0.7, R * 1.1, 8, '#ffffff', 1, r, 2);
    },
  };

  // ---------- 加到全身像上 ----------
  // 身體方正的，光環要再大一點才露得出來
  const BIG = { lavagolem: 1.14, colossus: 1.12, sisui: 1.04 };
  const memo = new Map();
  function withAura(id, src, frame) {
    const S = src.width, im = src.getContext('2d').getImageData(0, 0, S, S).data;
    let x0 = S, x1 = -1, y0 = S, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (im[(y * S + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return src;
    const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, R = Math.max(x1 - x0 + 1, y1 - y0 + 1) / 2 * (BIG[id] || 1), H = R * 1.14;
    const L = Layer(S, cx - H, cy - H, cx + H, cy + H);
    AURA[id](L, { x: cx, y: cy, R, r: rng(seedOf(id) + (frame | 0) * 7919) });
    const c = PX.canvas(S, S), g = c.getContext('2d');
    g.putImageData(L.image(), 0, 0);
    g.drawImage(src, 0, 0);
    for (const k of Object.keys(src)) c[k] = src[k];   // pad43 等
    return c;
  }
  const sp0 = MonArt._sp62 || MonArt.sprite;
  MonArt._sp62 = sp0;
  MonArt.sprite = function (id, size = 24, frame = 0) {
    if (!AURA[id] || MonArt._noAura62 || typeof MonFx43 === 'undefined' || !(PX.cache instanceof Map)) return sp0.apply(this, arguments);
    const key = id + ':' + size + ':' + frame;
    if (memo.has(key)) return memo.get(key);
    // 不畫通用光輪：這一次不用快取、也不存進快取，戰場那邊的圖不受影響
    const Cm = PX.cache, has0 = Cm.has, set0 = Cm.set, halo0 = MonFx43.drawBossHalo;
    let src;
    Cm.has = function (k) { return /^en43c:/.test(k) ? false : has0.call(this, k); };
    Cm.set = function (k, v) { return /^en43c:/.test(k) ? this : set0.call(this, k, v); };
    MonFx43.drawBossHalo = function () { };
    try { src = sp0.apply(this, arguments); } finally { delete Cm.has; delete Cm.set; if (Cm.has !== has0) Cm.has = has0; if (Cm.set !== set0) Cm.set = set0; MonFx43.drawBossHalo = halo0; }
    let out = src;
    try { if (src && src.getContext && src.pad43) out = withAura(id, src, frame); } catch (e) { out = src; }
    memo.set(key, out);
    return out;
  };
  MonArt.AURA62 = AURA;
  MonArt.aura62Clear = () => memo.clear();
  window.__aura62c = memo;
  // 圖鑑：還沒遇過的剪影、文字裡的小圖示不加光環
  if (typeof Bestiary !== 'undefined' && Bestiary.sprite) {
    const bs0 = Bestiary._bs62 || Bestiary.sprite;
    Bestiary._bs62 = bs0;
    Bestiary.sprite = function (id, scale, dark) {
      if (!dark && scale > 1) return bs0.apply(this, arguments);
      MonArt._noAura62 = 1;
      try { return bs0.apply(this, arguments); } finally { MonArt._noAura62 = 0; }
    };
  }
})();
