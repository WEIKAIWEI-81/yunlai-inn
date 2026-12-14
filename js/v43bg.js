// ============================================================
//  v43：仙俠山水像素背景重製
//  ・以 320×180 精緻像素美術重新打造全遊戲祕境背景與客棧窗景內裝
//  ・維持仙俠山水像素風格（非寫實）：Bayer 4×4 有序抖動漸層、青綠／水墨
//    層巒疊嶂與皴法明暗、流雲雲海、飛簷翹角古建築、層次林木、水面倒影
//  ・柔和像素氛圍光暈取代舊版生硬同心圓與左右直條暗角
//  ・載入順序：接在 v39floors.js 之後（index.html）
// ============================================================

(function () {
  if (typeof BGX === 'undefined') return;

  // ---------- 1. 像素工具庫（Bayer 抖動、色相偏移明暗、山水造型）----------
  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  // v58：最深處（jl5）沙漏的位置，蝕歲龍的戰場造型要纏在它上面
  window.HG58 = { X: 243, Y0: 28, Y1: 144, YM: 86, P0: 211, P1: 275, posts: [215, 268],
    hw(y) { const d = Math.abs(y - 86) / 58; return Math.round(2 + 22 * Math.min(1, Math.pow(d * 1.15, 0.85))); } };
  const P = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    hex(c) {
      if (!c || c[0] !== '#') return [128, 128, 128];
      const n = parseInt(c.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    rgb(r, g, b) {
      return '#' + [r, g, b].map(v => P.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    },
    mix(a, b, t) {
      const A = P.hex(a), B = P.hex(b);
      t = P.clamp(t, 0, 1);
      return P.rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
    },
    // 像素美術色相偏移：暗部偏冷靛、亮部偏暖象牙（避免死黑死白）
    shade(c, amt) {
      const [r, g, b] = P.hex(c);
      if (amt < 0) {
        const t = -amt;
        return P.rgb(r * (1 - t * 0.85) + 12 * t, g * (1 - t * 0.78) + 14 * t, b * (1 - t * 0.62) + 28 * t);
      }
      const t = amt;
      return P.rgb(r + (252 - r) * t * 0.92, g + (246 - g) * t * 0.88, b + (228 - b) * t * 0.78);
    },
    // 多段色帶 + Bayer 4×4 有序抖動垂直漸層（不出現生硬條紋，保持像素韻味）
    ditherGrad(g, y0, y1, stops) {
      y0 = Math.round(y0); y1 = Math.round(y1);
      const h = Math.max(1, y1 - y0), segs = stops.length - 1;
      for (let y = y0; y < y1; y++) {
        const u = ((y - y0) / h) * segs;
        const i = Math.min(segs - 1, Math.floor(u));
        const f = u - i;
        const c0 = stops[i], c1 = stops[i + 1];
        if (f < 0.06) { g.fillStyle = c0; g.fillRect(0, y, 320, 1); continue; }
        if (f > 0.94) { g.fillStyle = c1; g.fillRect(0, y, 320, 1); continue; }
        const row = BAYER4[y & 3];
        const lv = f * 16;
        g.fillStyle = c0; g.fillRect(0, y, 320, 1);
        g.fillStyle = c1;
        for (let x = 0; x < 320; x++) {
          if (lv > row[x & 3]) g.fillRect(x, y, 1, 1);
        }
      }
    },
    // 柔和山嵐帶（上下雙向羽化，不會在地面或空中留硬邊）
    mistBand(g, y0, y1, color, maxAlpha = 0.42, fromBottom = false) {
      y0 = Math.round(y0); y1 = Math.round(y1);
      const h = Math.max(1, y1 - y0);
      g.save();
      g.fillStyle = color;
      for (let y = y0; y < y1; y++) {
        let t = (y - y0) / h;
        // fromBottom='bell' 做上下雙向漸隱；true 做下濃上淡；false 做上濃下淡
        if (fromBottom === 'bell') t = Math.sin(t * Math.PI);
        else t = fromBottom ? t : (1 - t);
        const density = t * t * maxAlpha * 16;
        if (density < 0.4) continue;
        const row = BAYER4[y & 3];
        g.globalAlpha = Math.min(0.62, 0.22 + t * 0.36);
        for (let x = 0; x < 320; x++) {
          if (density > row[x & 3]) g.fillRect(x, y, 1, 1);
        }
      }
      g.restore();
    },
    // 像素抖動光暈（取代同心圓靶心，保留柔美像素質感）
    ditherGlow(g, cx, cy, rad, color, strength = 0.55) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.round(rad);
      if (rad < 2) return;
      g.save();
      g.fillStyle = color;
      const r2 = rad * rad;
      for (let dy = -rad; dy <= rad; dy++) {
        const y = cy + dy;
        if (y < 0 || y >= 180) continue;
        const row = BAYER4[y & 3];
        const dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
        for (let dx = -dxMax; dx <= dxMax; dx++) {
          const x = cx + dx;
          if (x < 0 || x >= 320) continue;
          const d = Math.sqrt(dx * dx + dy * dy) / rad;
          const fall = (1 - d) * (1 - d) * strength;
          if (fall * 16 > row[x & 3]) {
            g.globalAlpha = Math.min(0.45, 0.16 + fall * 0.35);
            g.fillRect(x, y, 1, 1);
          }
        }
      }
      g.restore();
    },
    // 仙俠層巒疊嶂（桂林／蜀山式尖峭與圓渾交錯山峰 + 皴法明暗 + 山腳薄霧）
    peaks(g, R, baseY, amp, color, opts = {}) {
      const lit = opts.lit || P.shade(color, 0.24);
      const dark = opts.dark || P.shade(color, -0.26);
      const mist = opts.mist || null;
      const mistH = opts.mistH || 14;
      const lightDir = opts.lightDir || 1; // 1: 光從右來, -1: 光從左來
      const sharp = opts.sharp || 1.25;
      const count = opts.count || 5;
      const peaks = [];
      for (let i = 0; i < count; i++) {
        peaks.push({
          cx: (i + 0.2 + R() * 0.6) * (320 / count),
          h: amp * (0.48 + R() * 0.58),
          w: (320 / count) * (0.55 + R() * 0.55),
          crag: 0.7 + R() * 0.6,
        });
      }
      // 小副峰增加自然層次
      for (let i = 0; i < count; i++) {
        peaks.push({
          cx: R() * 320,
          h: amp * (0.25 + R() * 0.38),
          w: 22 + R() * 36,
          crag: 0.8 + R() * 0.5,
        });
      }
      const ys = new Int16Array(320);
      const phase1 = R() * 10, phase2 = R() * 10;
      for (let x = 0; x < 320; x++) {
        let h = 2;
        for (const pk of peaks) {
          const d = Math.abs(x - pk.cx) / pk.w;
          if (d < 1.25) {
            const v = pk.h * Math.pow(Math.max(0, 1 - d * d * 0.72), sharp);
            if (v > h) h = v;
          }
        }
        // 像素山脊小起伏（不規則石稜）
        h += Math.sin(x * 0.14 + phase1) * 1.4 + Math.sin(x * 0.31 + phase2) * 0.7;
        ys[x] = Math.round(baseY - Math.max(2, h));
      }
      // 畫山體與仙俠斜向斧劈皴明暗（不再有垂直條狀梳齒！）
      const midLit = P.mix(color, lit, 0.45);
      const midDark = P.mix(color, dark, 0.55);
      for (let x = 0; x < 320; x++) {
        const top = ys[x];
        const bot = Math.min(180, baseY + (opts.extra || 24));
        g.fillStyle = color;
        g.fillRect(x, top, 1, bot - top);
      }
      // 每個主峰各自沿脊線分出受光面與背光面（真正山水畫山體立體感）
      for (const pk of peaks) {
        if (pk.h < amp * 0.35) continue;
        const cx = Math.round(pk.cx);
        const span = Math.round(pk.w * 0.85);
        for (let dx = -span; dx <= span; dx++) {
          const x = cx + dx;
          if (x < 0 || x >= 320) continue;
          const top = ys[x];
          const bot = Math.min(180, baseY + (opts.extra || 24));
          // 脊線稍微彎曲往下延伸
          const ridgeShift = Math.round(Math.sin(dx * 0.08) * 3);
          const side = (dx - ridgeShift) * lightDir;
          const depth = Math.max(0, Math.round((1 - Math.abs(dx) / (span + 1)) * (baseY - top) * 0.88));
          if (depth < 2) continue;
          if (side < 0) {
            // 受光斜坡
            const hLit = Math.min(bot - top, Math.max(2, Math.round(depth * 0.52)));
            g.fillStyle = midLit;
            g.fillRect(x, top + 1, 1, hLit);
            g.fillStyle = lit;
            g.fillRect(x, top, 1, Math.min(hLit, 3));
          } else {
            // 背光斜坡（帶像素抖動交界）
            const hDk = Math.min(bot - top, Math.max(3, Math.round(depth * 0.72)));
            g.fillStyle = midDark;
            g.fillRect(x, top + 1, 1, hDk);
            if (side > 2) {
              g.fillStyle = dark;
              g.fillRect(x, top + 2, 1, Math.max(1, Math.round(hDk * 0.65)));
            }
          }
        }
      }
      // 覆雪山脊或山脊高光輪廓
      for (let x = 0; x < 320; x++) {
        const top = ys[x];
        const slope = (ys[Math.min(319, x + 2)] - ys[Math.max(0, x - 2)]) * lightDir;
        const bot = Math.min(180, baseY + (opts.extra || 24));
        if (opts.snow) {
          const sh = Math.min(bot - top, Math.max(2, Math.round((baseY - top) * 0.3 + Math.sin(x * 0.22) * 2)));
          g.fillStyle = slope > 0.45 ? P.mix(opts.snow, color, 0.32) : opts.snow;
          g.fillRect(x, top, 1, sh);
          if (sh > 2) {
            g.fillStyle = P.mix(opts.snow, color, 0.52);
            g.fillRect(x, top + sh, 1, (x & 1) ? 2 : 1);
          }
        } else if (slope <= 0.1) {
          g.fillStyle = lit;
          g.fillRect(x, top, 1, 1);
        }
      }
      // 山脊上的遠處剪影松叢或亭子
      if (opts.trees) {
        const tc = P.shade(color, -0.18);
        for (let x = 8; x < 312; x += 6 + Math.floor(R() * 9)) {
          if (ys[x] < baseY - amp * 0.35 && R() < 0.55) {
            const ty = ys[x];
            g.fillStyle = tc;
            g.fillRect(x, ty - 3, 1, 3);
            g.fillRect(x - 1, ty - 2, 3, 1);
            g.fillRect(x - 2, ty - 1, 5, 1);
          }
        }
      }
      if (opts.pavilion && peaks.length) {
        const pk = peaks[Math.floor(R() * Math.min(3, peaks.length))];
        const px = P.clamp(Math.round(pk.cx), 24, 296), py = ys[px];
        const pc = P.shade(color, -0.32);
        g.fillStyle = pc;
        g.fillRect(px - 4, py - 3, 9, 3);
        g.fillRect(px - 6, py - 4, 13, 1);
        g.fillRect(px - 5, py - 5, 11, 1);
        g.fillRect(px - 3, py - 6, 7, 1);
        g.fillRect(px, py - 8, 1, 2);
        if (opts.pavLight) { g.fillStyle = opts.pavLight; g.fillRect(px - 1, py - 2, 3, 1); }
      }
      // 山腳雲嵐薄霧
      if (mist) {
        P.mistBand(g, baseY - mistH, baseY + 3, mist, opts.mistA || 0.42, true);
      }
      return ys;
    },
    // 精緻像素仙俠流雲（修長不對稱祥雲飄帶＋柔和雲團＋長尾雲絲）
    cloud(g, x, y, w, h, cTop, cMid, cBot) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      cMid = cMid || P.shade(cTop, -0.14);
      cBot = cBot || P.shade(cMid, -0.24);
      const puffs = [
        [0.14, 0.56, 0.16, 0.36],
        [0.32, 0.28, 0.24, 0.64],
        [0.52, 0.12, 0.26, 0.84],
        [0.72, 0.34, 0.22, 0.56],
        [0.86, 0.58, 0.15, 0.34],
      ];
      const baseY = y + Math.round(h * 0.42);
      for (let py = y - h; py <= baseY + 2; py++) {
        if (py < 0 || py >= 180) continue;
        for (let px = x - 12; px <= x + w + 14; px++) {
          if (px < 0 || px >= 320) continue;
          let inside = false;
          if (py <= baseY) {
            for (const [fx, fy, frx, fry] of puffs) {
              const pcx = x + w * fx, pcy = baseY - h * (0.04 + (1 - fy) * 0.24);
              const rx = Math.max(3, w * frx), ry = Math.max(2, h * fry * 0.56);
              const dx = (px - pcx) / rx, dy = (py - pcy) / ry;
              if (dx * dx + dy * dy <= 1) { inside = true; break; }
            }
          }
          if (!inside && py >= baseY - 1 && py <= baseY) {
            const edge = Math.abs(px - (x + w * 0.52)) / (w * 0.66);
            if (edge < 1 && ((px + py) % 2 === 0 || edge < 0.72)) inside = true;
          }
          if (!inside) continue;
          const relY = (py - (y - h * 0.48)) / Math.max(1, (baseY - (y - h * 0.48)));
          const row = BAYER4[py & 3];
          let col = cMid;
          if (relY < 0.35) col = (relY * 2.9 * 16 > row[px & 3]) ? cMid : cTop;
          else if (relY > 0.7) col = ((relY - 0.7) * 3.3 * 16 > row[px & 3]) ? cBot : cMid;
          g.fillStyle = col;
          g.fillRect(px, py, 1, 1);
        }
      }
      // 仙俠流雲細長尾絲
      g.fillStyle = cMid;
      g.fillRect(x - 14, baseY, 15, 1);
      g.fillRect(x + w - 2, baseY - 1, 14, 1);
      g.fillStyle = cTop;
      g.fillRect(x - 8, baseY - 1, 8, 1);
      g.fillRect(x + w + 2, baseY - 2, 7, 1);
    },
    // 雲海層（多層綿延起伏的仙俠雲海）
    cloudSea(g, R, baseY, h, cTop, cMid, cBot) {
      const p1 = R() * 10, p2 = R() * 10;
      const topY = new Int16Array(320);
      for (let x = 0; x < 320; x++) {
        // 圓弧形雲團波浪（abs sin 創造飽滿雲頂）
        const billow = Math.abs(Math.sin(x * 0.045 + p1)) * h * 0.48
          + Math.abs(Math.sin(x * 0.11 + p2)) * h * 0.28
          + Math.sin(x * 0.23) * 1.2;
        topY[x] = Math.round(baseY - billow);
      }
      for (let x = 0; x < 320; x++) {
        const ty = topY[x];
        for (let y = ty; y < Math.min(180, baseY + h); y++) {
          const d = y - ty;
          const row = BAYER4[y & 3];
          let col = cMid;
          if (d <= 2) col = cTop;
          else if (d < 6) col = ((d - 2) * 4 > row[x & 3]) ? cMid : cTop;
          else if (d > h * 0.45) col = (((d - h * 0.45) / (h * 0.45)) * 16 > row[x & 3]) ? cBot : cMid;
          g.fillStyle = col;
          g.fillRect(x, y, 1, 1);
        }
      }
    },
    // 精緻像素明月（含像素光暈、月暈陰影與飄過月面的薄雲絲）
    moon(g, x, y, rad, c = '#f6f2dc', halo = '#f8f0d0', veilColor = null) {
      x = Math.round(x); y = Math.round(y); rad = Math.round(rad);
      P.ditherGlow(g, x, y, Math.round(rad * 2.8), halo, 0.52);
      P.ditherGlow(g, x, y, Math.round(rad * 1.55), c, 0.65);
      const hi = P.shade(c, 0.25), cr = P.mix(c, '#8c8674', 0.28), rim = P.mix(c, '#a89e82', 0.2);
      for (let dy = -rad; dy <= rad; dy++) {
        const w = Math.round(Math.sqrt(rad * rad - dy * dy));
        for (let dx = -w; dx <= w; dx++) {
          let col = c;
          if (dx + dy < -rad * 0.45) col = hi;
          else if (dx + dy > rad * 0.65) col = rim;
          // 月海陰影（柔和像素斑紋）
          const d1 = Math.hypot(dx + rad * 0.28, dy + rad * 0.16);
          const d2 = Math.hypot(dx - rad * 0.26, dy - rad * 0.28);
          const d3 = Math.hypot(dx + rad * 0.05, dy - rad * 0.42);
          if (d1 < rad * 0.28 || d2 < rad * 0.2 || d3 < rad * 0.16) col = cr;
          g.fillStyle = col;
          g.fillRect(x + dx, y + dy, 1, 1);
        }
      }
      // 輕拂月緣的極薄雲絲（柔美不切斷明月）
      if (veilColor && rad >= 10) {
        g.save();
        g.fillStyle = P.mix(veilColor, c, 0.35);
        g.globalAlpha = 0.34;
        const vy = y + Math.round(rad * 0.48);
        g.fillRect(x - rad - 10, vy, Math.round(rad * 1.9), 1);
        g.globalAlpha = 0.24;
        g.fillRect(x - rad - 4, vy + 1, Math.round(rad * 2.2), 1);
        g.restore();
      }
    },
    // 多層次繁星（遠星 1px、亮星、十字閃星）
    stars(g, R, n, y1, c = '#c8d0f8', warm = '#ffe8b8') {
      for (let i = 0; i < n; i++) {
        const x = Math.floor(R() * 320), y = Math.floor(R() * y1);
        const k = R();
        if (k < 0.08 && y < y1 * 0.78) {
          // 十字星芒
          g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1);
          g.save(); g.globalAlpha = 0.55; g.fillStyle = R() < 0.3 ? warm : c;
          g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
          g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
          g.restore();
        } else if (k < 0.28) {
          g.fillStyle = R() < 0.25 ? warm : '#ffffff';
          g.fillRect(x, y, 1, 1);
        } else {
          g.save(); g.globalAlpha = 0.45 + R() * 0.4;
          g.fillStyle = c; g.fillRect(x, y, 1, 1);
          g.restore();
        }
      }
    },
    // 有機抖動銀河帶
    milkyWay(g, R, x0, y0, x1, y1, width, c1 = '#7888d8', c2 = '#d8dcff') {
      const steps = 120;
      g.save();
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const cx = x0 + (x1 - x0) * t + Math.sin(t * 5) * 8;
        const cy = y0 + (y1 - y0) * t + Math.cos(t * 4) * 6;
        const w = width * (0.7 + 0.3 * Math.sin(t * Math.PI));
        for (let k = 0; k < 10; k++) {
          const ox = (R() + R() - 1) * w;
          const oy = (R() + R() - 1) * w * 0.65;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (px < 0 || py < 0 || px >= 320 || py >= 180) continue;
          const dist = Math.hypot(ox / w, oy / (w * 0.65));
          g.globalAlpha = Math.max(0.08, (1 - dist) * 0.35);
          g.fillStyle = dist < 0.35 ? c2 : c1;
          g.fillRect(px, py, dist < 0.2 && R() < 0.3 ? 2 : 1, 1);
        }
      }
      g.restore();
    },
    // 有景深與倒影的水面
    water(g, R, y0, y1, cTop, cBot, reflectX = null, reflectCol = '#f4ecc8') {
      y0 = Math.round(y0); y1 = Math.round(y1);
      cBot = cBot || P.shade(cTop, -0.35);
      P.ditherGrad(g, y0, y1, [P.shade(cTop, 0.14), cTop, P.mix(cTop, cBot, 0.55), cBot]);
      // 岸際微光邊線
      g.fillStyle = P.shade(cTop, 0.32);
      g.fillRect(0, y0, 320, 1);
      // 水平細緻水紋（愈近愈寬長）
      const h = Math.max(1, y1 - y0);
      for (let i = 0; i < 52; i++) {
        const t = R();
        const py = y0 + 2 + Math.floor(t * (h - 3));
        const len = Math.round(3 + t * 14 * R());
        const px = Math.floor(R() * (320 - len));
        g.fillStyle = R() < 0.6 ? P.shade(cTop, 0.2 + t * 0.1) : P.shade(cBot, -0.18);
        g.fillRect(px, py, len, 1);
      }
      // 月光或燈火水面倒影柱
      if (reflectX !== null) {
        for (let py = y0 + 1; py < y1 - 1; py += 2) {
          const t = (py - y0) / h;
          const span = Math.round(5 + t * 14 + Math.sin(py * 0.9) * 3);
          const off = Math.round(Math.sin(py * 0.65) * (2 + t * 4));
          g.save();
          g.globalAlpha = 0.72 - t * 0.32;
          g.fillStyle = reflectCol;
          g.fillRect(Math.round(reflectX + off - span / 2), py, span, 1);
          if (t > 0.25 && (py % 4 === 0)) {
            g.globalAlpha = 0.35;
            g.fillRect(Math.round(reflectX - off - span * 0.7), py + 1, Math.round(span * 0.45), 1);
          }
          g.restore();
        }
      }
    },
    // 有透視層次的地面
    ground(g, y, c, c2, R, n = 160, style = 'earth') {
      y = Math.round(y);
      const cFar = P.shade(c, -0.2);
      const cNear = P.shade(c, -0.12);
      P.ditherGrad(g, y, 180, [cFar, c, P.mix(c, c2, 0.25), cNear]);
      // 地平線陰影融合
      g.fillStyle = P.shade(c, -0.35);
      g.fillRect(0, y, 320, 1);
      const h = Math.max(1, 180 - y);
      if (style === 'stone') {
        // 透視石板路
        for (let row = 0, py = y + 3; py < 180; row++) {
          const step = Math.max(4, Math.round(4 + ((py - y) / h) * 8));
          g.fillStyle = P.shade(c, -0.28);
          g.fillRect(0, py, 320, 1);
          g.fillStyle = P.shade(c, 0.14);
          g.fillRect(0, py + 1, 320, 1);
          const tw = Math.round(14 + ((py - y) / h) * 22);
          const off = (row % 2) * Math.round(tw / 2);
          g.fillStyle = P.shade(c, -0.25);
          for (let x = off; x < 320; x += tw) g.fillRect(x, py, 1, step);
          py += step;
        }
      }
      // 碎石／青苔／像素紋理（愈近愈大顆）
      const hi = P.shade(c2, 0.18), lo = P.shade(c, -0.26);
      for (let i = 0; i < n; i++) {
        const t = R();
        const py = y + 2 + Math.floor(t * (h - 3));
        const px = Math.floor(R() * 318);
        const w = t > 0.55 && R() < 0.45 ? 2 + (R() < 0.3 ? 1 : 0) : 1;
        g.fillStyle = R() < 0.55 ? c2 : R() < 0.78 ? lo : hi;
        g.fillRect(px, py, w, 1);
      }
    },
    // 仙俠蒼松（曲幹 + 橫向層疊松針雲片 + 3階明暗）
    pine(g, x, y, h, c = '#1f4038') {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const trunk = '#3a2418', trunkHi = '#5a3a26', trunkLo = '#1e120c';
      const hi = P.shade(c, 0.28), lo = P.shade(c, -0.32);
      // 曲折樹幹與根部
      const lean = ((x * 13) % 5) - 2;
      for (let k = 0; k < h * 0.78; k++) {
        const t = k / (h * 0.78);
        const cx = Math.round(x + Math.sin(t * 2.2) * lean * 1.4);
        const w = Math.max(2, Math.round(3.5 - t * 1.8));
        g.fillStyle = trunk; g.fillRect(cx - (w >> 1), y - k, w, 1);
        g.fillStyle = trunkHi; g.fillRect(cx - (w >> 1), y - k, 1, 1);
        g.fillStyle = trunkLo; g.fillRect(cx - (w >> 1) + w - 1, y - k, 1, 1);
      }
      g.fillStyle = trunkLo; g.fillRect(x - 3, y - 1, 7, 2);
      // 分層松針冠（經典國畫松蓋輪廓）
      const tiers = Math.max(3, Math.round(h / 12));
      for (let i = 0; i < tiers; i++) {
        const t = i / Math.max(1, tiers - 1);
        const py = Math.round(y - h + i * (h * 0.62 / tiers) + 3);
        const hw = Math.round((0.18 + t * 0.28) * h) + (i % 2 ? 2 : 0);
        const ox = Math.round(Math.sin(i * 1.9 + x) * 2.5);
        const ph = Math.max(4, Math.round(h * 0.14));
        // 針葉團塊
        for (let dy = 0; dy < ph; dy++) {
          const u = dy / ph;
          const rw = Math.round(hw * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.75 + 0.25));
          g.fillStyle = dy < 1 ? hi : dy >= ph - 2 ? lo : c;
          g.fillRect(x + ox - rw, py + dy, rw * 2 + 1, 1);
        }
        // 受光頂簇
        g.fillStyle = hi;
        g.fillRect(x + ox - Math.round(hw * 0.7), py, Math.round(hw * 0.9), 1);
        g.fillRect(x + ox - Math.round(hw * 0.4), py - 1, Math.round(hw * 0.7), 1);
      }
    },
    // 像素層次闊葉古樹（多團葉叢＋受光頂面＋深陰影底面＋分枝）
    tree(g, R, x, y, h, trunk = '#3a2418', leaf = '#204a36', leaf2 = '#346848') {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const tHi = P.shade(trunk, 0.22), tLo = P.shade(trunk, -0.35);
      const lHi = P.shade(leaf2, 0.24), lLo = P.shade(leaf, -0.35);
      // 樹幹與分岔
      const tw = Math.max(3, Math.round(h * 0.09));
      for (let k = 0; k < h * 0.68; k++) {
        const t = k / (h * 0.68);
        const w = Math.max(2, Math.round(tw * (1.25 - t * 0.55)));
        const sx = Math.round(x + Math.sin(t * 2.4) * 1.5);
        g.fillStyle = trunk; g.fillRect(sx - (w >> 1), y - k, w, 1);
        g.fillStyle = tHi; g.fillRect(sx - (w >> 1), y - k, 1, 1);
        g.fillStyle = tLo; g.fillRect(sx - (w >> 1) + w - 1, y - k, 1, 1);
      }
      BGX.line(g, x, y - h * 0.55, x - h * 0.26, y - h * 0.8, trunk, 2);
      BGX.line(g, x, y - h * 0.52, x + h * 0.28, y - h * 0.78, trunk, 2);
      // 葉叢團塊（先底影、再中色、最後受光高光）
      const blobs = [];
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + R() * 0.4;
        const dist = (i === 0 ? 0 : (0.16 + R() * 0.24)) * h;
        blobs.push({
          cx: Math.round(x + Math.cos(ang) * dist * 1.2),
          cy: Math.round(y - h * 0.84 + Math.sin(ang) * dist * 0.65),
          r: Math.max(4, Math.round(h * (0.13 + R() * 0.1))),
        });
      }
      for (const b of blobs) BGX.disc(g, b.cx, b.cy + 2, b.r, lLo);
      for (const b of blobs) BGX.disc(g, b.cx, b.cy, b.r, leaf);
      for (const b of blobs) {
        BGX.disc(g, b.cx - 1, b.cy - Math.max(1, Math.round(b.r * 0.28)), Math.max(2, Math.round(b.r * 0.72)), leaf2);
        if (b.cy < y - h * 0.82) {
          BGX.disc(g, b.cx - 1, b.cy - Math.max(2, Math.round(b.r * 0.42)), Math.max(1, Math.round(b.r * 0.4)), lHi);
        }
      }
    },
    // 唯美垂枝細柳（曲斜老幹、伸展柳枝、輕盈四階柳冠、五十餘縷纖細飄逸垂絲）
    willow(g, R, x, y, h = 66) {
      x = Math.round(x); y = Math.round(y);
      const tMid = '#442f20', tLo = '#241710', tHi = '#684b34';
      // 盤根＋向河面微傾的優雅樹幹
      g.fillStyle = tLo; g.fillRect(x - 6, y - 1, 13, 2);
      g.fillStyle = tMid; g.fillRect(x - 4, y - 3, 9, 2);
      for (let k = 0; k < h * 0.78; k++) {
        const t = k / (h * 0.78);
        const cx = Math.round(x + Math.pow(t, 1.35) * 11 + Math.sin(t * 2.4) * 2);
        const w = Math.max(2, Math.round(6.2 - t * 3.6));
        g.fillStyle = tMid; g.fillRect(cx - (w >> 1), y - k, w, 1);
        g.fillStyle = tHi; g.fillRect(cx - (w >> 1), y - k, 1, 1);
        g.fillStyle = tLo; g.fillRect(cx - (w >> 1) + w - 1, y - k, 1, 1);
      }
      const topX = x + 11, topY = y - Math.round(h * 0.8);
      // 伸展的細長主枝（朝河面舒展）
      BGX.line(g, topX - 2, topY + 7, topX - 18, topY - 4, tMid, 2);
      BGX.line(g, topX, topY + 5, topX + 24, topY - 3, tMid, 2);
      BGX.line(g, topX + 6, topY + 2, topX + 34, topY + 2, tLo, 1);
      BGX.line(g, topX - 4, topY + 3, topX + 6, topY - 12, tMid, 1);
      // 輕盈層次柳冠（扁圓交錯雲團，非僵硬圓球）
      const clusters = [
        [-22, 0, 10, 6, '#143022'], [-6, -5, 13, 8, '#163626'], [14, -4, 15, 8, '#143224'], [30, 1, 11, 6, '#143022'],
        [-19, -2, 9, 5, '#204c32'], [-4, -7, 12, 7, '#245436'], [16, -6, 13, 7, '#225236'], [28, -1, 9, 5, '#204c32'],
        [-14, -5, 7, 4, '#367246'], [0, -10, 10, 5, '#3c7c4c'], [18, -9, 10, 5, '#38764a'], [27, -3, 6, 3, '#367246'],
        [-6, -11, 6, 3, '#5aa064'], [12, -11, 7, 3, '#62aa6c'], [22, -9, 5, 2, '#5aa064'],
      ];
      for (const [ox, oy, rx, ry, col] of clusters) {
        for (let dy = -ry; dy <= ry; dy++) {
          const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.1))));
          g.fillStyle = col; g.fillRect(topX + ox - hw, topY + oy + dy, hw * 2 + 1, 1);
        }
      }
      // 纖細飄逸垂柳絲（52 縷長短錯落、隨微風向右輕拂，最長枝梢輕點水面）
      for (let i = 0; i < 52; i++) {
        const u = i / 51;
        const sx = topX - 31 + u * 72 + (R() - 0.5) * 2.5;
        const arch = Math.sin(u * Math.PI);
        const sy = topY - Math.round(arch * 7) + Math.round((R() - 0.3) * 5);
        const isFront = i % 3 === 0;
        const len = Math.round((22 + arch * 26 + R() * 18) * (sx > x + 16 ? 1.08 : 0.88));
        const colMain = isFront ? '#54965a' : (i % 3 === 1 ? '#326a3e' : '#1d442a');
        const colTip = isFront ? '#78bc76' : '#42804c';
        const breeze = 0.0028 + R() * 0.0022;
        const ph = R() * 6;
        for (let k = 0; k < len; k++) {
          const py = sy + k;
          if (py >= y + 2) break;
          const sway = Math.sin(k * 0.13 + ph) * 1.4 + k * k * breeze;
          const px = Math.round(sx + sway);
          // 枝梢輕盈斷續、帶細葉像素點
          if (k > len - 6 && ((k + i) & 1)) continue;
          g.fillStyle = (k % 7 === 0 && isFront) ? colTip : colMain;
          g.fillRect(px, py, 1, 1);
          // 細長柳葉小撇
          if (k > 5 && k < len - 4 && (k % 9 === (i % 9))) {
            g.fillStyle = isFront ? '#6cb26e' : '#2a5a36';
            g.fillRect(px + (i % 2 ? 1 : -1), py, 1, 1);
          }
        }
      }
    },
    // 翠竹（分節竹桿 + 高光邊 + 斜掠竹葉簇）
    bamboo(g, R, x, y, h, c = '#2e5e3c', w = 3) {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const hi = P.shade(c, 0.28), lo = P.shade(c, -0.32), node = P.shade(c, 0.4);
      const tilt = (R() - 0.5) * 0.06;
      for (let k = 0; k < h; k++) {
        const px = Math.round(x + k * tilt);
        const py = y - k;
        if (py < 0 || py >= 180) continue;
        g.fillStyle = c; g.fillRect(px, py, w, 1);
        if (w >= 2) { g.fillStyle = hi; g.fillRect(px, py, 1, 1); }
        if (w >= 3) { g.fillStyle = lo; g.fillRect(px + w - 1, py, 1, 1); }
      }
      // 竹節與竹葉
      for (let k = 10 + Math.floor(R() * 6); k < h - 4; k += 11 + Math.floor(R() * 5)) {
        const px = Math.round(x + k * tilt), py = y - k;
        if (py < 2 || py >= 178) continue;
        g.fillStyle = lo; g.fillRect(px - 1, py, w + 2, 1);
        g.fillStyle = node; g.fillRect(px, py - 1, Math.max(1, w - 1), 1);
        if (R() < 0.72) {
          const dir = R() < 0.5 ? 1 : -1;
          const bx = dir > 0 ? px + w : px;
          // 細枝＋3片斜掠竹葉
          g.fillStyle = lo;
          BGX.line(g, bx, py, bx + dir * 6, py - 3, lo);
          for (let j = 0; j < 3; j++) {
            const lx = bx + dir * (3 + j * 3), ly = py - 2 - j;
            const lc = j === 1 ? hi : c;
            BGX.line(g, lx, ly, lx + dir * (4 + (j & 1)), ly + (j === 2 ? -2 : 2), lc);
          }
        }
      }
    },
    // 仙俠飛簷牌坊（石柱礎、朱柱立體明暗、斗拱、匾額、翹角琉璃瓦頂）
    archway(g, x, y, w, h, c = '#b83228', roof = '#2d3342') {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      const hi = P.shade(c, 0.25), lo = P.shade(c, -0.34);
      const rHi = P.shade(roof, 0.26), rLo = P.shade(roof, -0.32);
      const gold = '#e8be58', stone = '#96948c', stoneLo = '#5e5d58';
      const pw = Math.max(4, Math.round(w * 0.08));
      const lx = x - Math.round(w / 2), rx = x + Math.round(w / 2) - pw;
      // 石柱礎
      for (const px of [lx, rx]) {
        g.fillStyle = stoneLo; g.fillRect(px - 2, y - 4, pw + 4, 4);
        g.fillStyle = stone; g.fillRect(px - 1, y - 5, pw + 2, 3);
        // 立柱（立體受光）
        g.fillStyle = c; g.fillRect(px, y - h, pw, h - 5);
        g.fillStyle = hi; g.fillRect(px, y - h, 1, h - 5);
        g.fillStyle = lo; g.fillRect(px + pw - 1, y - h, 1, h - 5);
      }
      // 橫樑與額枋
      g.fillStyle = c; g.fillRect(lx - 4, y - h + 6, w + 8, 4);
      g.fillStyle = lo; g.fillRect(lx - 4, y - h + 9, w + 8, 1);
      g.fillStyle = gold; g.fillRect(lx, y - h + 7, w, 1);
      g.fillStyle = c; g.fillRect(lx - 6, y - h - 2, w + 12, 5);
      g.fillStyle = lo; g.fillRect(lx - 6, y - h + 2, w + 12, 1);
      // 斗拱細節
      for (let bx = lx + 4; bx < rx; bx += 7) {
        g.fillStyle = gold; g.fillRect(bx, y - h + 3, 3, 2);
        g.fillStyle = lo; g.fillRect(bx + 1, y - h + 5, 1, 1);
      }
      // 中央金字匾額
      const bw = Math.min(24, Math.round(w * 0.34));
      g.fillStyle = '#24140e'; g.fillRect(x - (bw >> 1), y - h + 1, bw, 8);
      g.fillStyle = gold; g.fillRect(x - (bw >> 1) + 1, y - h + 2, bw - 2, 1);
      g.fillRect(x - (bw >> 1) + 1, y - h + 7, bw - 2, 1);
      for (let i = 0; i < 3; i++) g.fillRect(x - 5 + i * 4, y - h + 4, 2, 2);
      // 飛簷翹角大屋頂（瓦楞層次）
      const rw = w + 22, rh = 8;
      for (let k = 0; k < rh; k++) {
        const inset = Math.round(k * 1.45);
        const curW = Math.max(8, rw - inset * 2);
        const ry = y - h - 2 - k;
        g.fillStyle = k === rh - 1 ? gold : k < 2 ? rLo : roof;
        g.fillRect(x - (curW >> 1), ry, curW, 1);
        if (k >= 2 && k < rh - 1) {
          g.fillStyle = rHi;
          for (let vx = x - (curW >> 1) + 2; vx < x + (curW >> 1) - 1; vx += 4) g.fillRect(vx, ry, 1, 1);
        }
      }
      // 兩端飛簷翹角
      for (const s of [-1, 1]) {
        const ex = x + s * (rw >> 1);
        g.fillStyle = roof;
        g.fillRect(ex + (s > 0 ? -1 : -3), y - h - 4, 4, 2);
        g.fillStyle = rHi;
        g.fillRect(ex + (s > 0 ? 1 : -4), y - h - 6, 3, 2);
        g.fillStyle = gold;
        g.fillRect(ex + (s > 0 ? 2 : -4), y - h - 7, 2, 1);
      }
    },
    // 多層飛簷寶塔
    pagoda(g, x, y, c = '#3a2c38', glow = '#ffd880') {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(c, 0.24), lo = P.shade(c, -0.32), gold = '#d8aa4a';
      // 塔基
      g.fillStyle = lo; g.fillRect(x - 18, y - 4, 36, 4);
      g.fillStyle = hi; g.fillRect(x - 16, y - 5, 32, 1);
      for (let i = 0; i < 5; i++) {
        const w = 24 - i * 3;
        const yy = y - 4 - i * 13;
        // 塔身
        g.fillStyle = c; g.fillRect(x - (w >> 1), yy - 9, w, 9);
        g.fillStyle = hi; g.fillRect(x - (w >> 1), yy - 9, 2, 9);
        g.fillStyle = lo; g.fillRect(x + (w >> 1) - 2, yy - 9, 2, 9);
        // 暖光小窗
        if (glow) {
          g.fillStyle = glow;
          g.fillRect(x - 1, yy - 6, 2, 4);
        }
        // 翹角塔簷
        const ew = w + 12;
        g.fillStyle = lo; g.fillRect(x - (ew >> 1), yy - 10, ew, 2);
        g.fillStyle = c; g.fillRect(x - (ew >> 1) + 2, yy - 12, ew - 4, 2);
        g.fillStyle = hi;
        g.fillRect(x - (ew >> 1) - 2, yy - 12, 3, 1);
        g.fillRect(x + (ew >> 1) - 1, yy - 12, 3, 1);
        g.fillRect(x - (ew >> 1) - 3, yy - 13, 2, 1);
        g.fillRect(x + (ew >> 1) + 1, yy - 13, 2, 1);
      }
      // 塔剎寶頂
      const topY = y - 4 - 5 * 13;
      g.fillStyle = gold;
      g.fillRect(x - 2, topY - 2, 4, 2);
      g.fillRect(x - 1, topY - 12, 2, 10);
      g.fillRect(x - 2, topY - 8, 4, 1);
      g.fillRect(x - 2, topY - 5, 4, 1);
    },
    // 仙家水榭涼亭（漢白玉台基、紅／玉柱、重簷飛角、宮燈）
    pavilion(g, x, y, c = '#e8e2ec', roof = '#5a7098') {
      x = Math.round(x); y = Math.round(y);
      const lo = P.shade(c, -0.25), hi = P.shade(c, 0.16);
      const rHi = P.shade(roof, 0.28), rLo = P.shade(roof, -0.32), gold = '#e8c468';
      // 漢白玉台基與石階
      g.fillStyle = lo; g.fillRect(x - 36, y - 5, 72, 5);
      g.fillStyle = hi; g.fillRect(x - 36, y - 6, 72, 2);
      g.fillStyle = c; g.fillRect(x - 10, y - 4, 20, 4);
      g.fillStyle = lo; g.fillRect(x - 10, y - 2, 20, 1);
      // 欄杆與四柱
      g.fillStyle = hi; g.fillRect(x - 32, y - 12, 64, 1);
      for (let rx = x - 30; rx <= x + 30; rx += 5) { g.fillStyle = c; g.fillRect(rx, y - 11, 1, 5); }
      for (const dx of [-26, -10, 10, 26]) {
        g.fillStyle = c; g.fillRect(x + dx - 1, y - 32, 3, 26);
        g.fillStyle = hi; g.fillRect(x + dx - 1, y - 32, 1, 26);
        g.fillStyle = lo; g.fillRect(x + dx + 1, y - 32, 1, 26);
      }
      // 軒簷小燈籠
      for (const dx of [-18, 18]) {
        g.fillStyle = '#3a2218'; g.fillRect(x + dx, y - 30, 1, 3);
        g.fillStyle = '#ff9860'; g.fillRect(x + dx - 1, y - 27, 3, 4);
        g.fillStyle = '#fff4c0'; g.fillRect(x + dx, y - 26, 1, 2);
      }
      // 重簷翹角亭頂
      const drawRoof = (ry, rw, rh) => {
        for (let k = 0; k < rh; k++) {
          const cw = Math.max(4, Math.round(rw * (1 - Math.pow(k / rh, 0.85) * 0.85)));
          g.fillStyle = k === 0 ? gold : k === 1 ? rLo : roof;
          g.fillRect(x - (cw >> 1), ry - k, cw, 1);
          if (k > 1 && k < rh - 1) {
            g.fillStyle = rHi;
            for (let vx = x - (cw >> 1) + 2; vx < x + (cw >> 1) - 1; vx += 4) g.fillRect(vx, ry - k, 1, 1);
          }
        }
        g.fillStyle = rHi;
        g.fillRect(x - (rw >> 1) - 3, ry - 2, 4, 2);
        g.fillRect(x + (rw >> 1) - 1, ry - 2, 4, 2);
        g.fillStyle = gold;
        g.fillRect(x - (rw >> 1) - 4, ry - 3, 2, 1);
        g.fillRect(x + (rw >> 1) + 2, ry - 3, 2, 1);
      };
      drawRoof(y - 31, 74, 8);
      g.fillStyle = lo; g.fillRect(x - 20, y - 41, 40, 3);
      drawRoof(y - 40, 50, 9);
      // 金寶頂
      g.fillStyle = gold; g.fillRect(x - 1, y - 54, 2, 6);
      g.fillStyle = '#fff4c0'; g.fillRect(x - 1, y - 55, 2, 2);
    },
    // 石拱橋（拱洞、石欄望柱、橋底倒影陰影）
    bridge(g, x, y, w, c = '#8a7a68') {
      x = Math.round(x); y = Math.round(y); w = Math.round(w);
      const hi = P.shade(c, 0.25), lo = P.shade(c, -0.35), deep = P.shade(c, -0.58);
      for (let i = 0; i <= w; i++) {
        const t = i / w;
        const arch = Math.sin(t * Math.PI);
        const yy = Math.round(y - arch * 15);
        // 橋拱石塊體
        const thick = Math.round(4 + (1 - arch) * 5);
        g.fillStyle = c; g.fillRect(x + i, yy, 1, thick);
        g.fillStyle = hi; g.fillRect(x + i, yy, 1, 1);
        g.fillStyle = deep; g.fillRect(x + i, yy + thick, 1, 2);
        // 欄杆橫扶手
        g.fillStyle = hi; g.fillRect(x + i, yy - 6, 1, 1);
        g.fillStyle = lo; g.fillRect(x + i, yy - 5, 1, 1);
        g.fillStyle = lo; g.fillRect(x + i, yy - 2, 1, 1);
        // 望柱
        if (i % 10 === 0 || i === w) {
          g.fillStyle = c; g.fillRect(x + i - 1, yy - 8, 2, 8);
          g.fillStyle = hi; g.fillRect(x + i - 1, yy - 9, 2, 1);
        }
      }
    },
    // 像素宮燈（金蓋、發光燈心、流蘇、柔光）
    lantern(g, x, y, c = '#e0422e', halo = true) {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(c, 0.42), lo = P.shade(c, -0.35), core = '#fff4c2', gold = '#e6b84c';
      if (halo) P.ditherGlow(g, x, y, 11, hi, 0.36);
      g.fillStyle = '#2a1810'; g.fillRect(x, y - 7, 1, 3);
      g.fillStyle = gold; g.fillRect(x - 2, y - 4, 5, 1); g.fillRect(x - 2, y + 3, 5, 1);
      g.fillStyle = lo; g.fillRect(x - 3, y - 2, 7, 4);
      g.fillStyle = c; g.fillRect(x - 2, y - 3, 5, 6); g.fillRect(x - 3, y - 1, 7, 2);
      g.fillStyle = hi; g.fillRect(x - 1, y - 2, 3, 4);
      g.fillStyle = core; g.fillRect(x, y - 1, 1, 2);
      // 流蘇
      g.fillStyle = gold; g.fillRect(x, y + 4, 1, 2);
      g.fillStyle = c; g.fillRect(x, y + 6, 1, 2);
    },
    // 雕花石燈籠
    stoneLantern(g, x, y, c = '#8c8c84') {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(c, 0.25), lo = P.shade(c, -0.34);
      P.ditherGlow(g, x, y - 13, 14, '#ffd478', 0.38);
      g.fillStyle = lo; g.fillRect(x - 5, y - 2, 11, 2);
      g.fillStyle = c; g.fillRect(x - 4, y - 3, 9, 1);
      g.fillStyle = c; g.fillRect(x - 1, y - 10, 3, 7);
      g.fillStyle = hi; g.fillRect(x - 1, y - 10, 1, 7);
      g.fillStyle = lo; g.fillRect(x + 1, y - 10, 1, 7);
      // 燈室
      g.fillStyle = lo; g.fillRect(x - 4, y - 11, 9, 1);
      g.fillStyle = c; g.fillRect(x - 3, y - 16, 7, 5);
      g.fillStyle = '#ffe088'; g.fillRect(x - 2, y - 15, 5, 3);
      g.fillStyle = '#fff8dc'; g.fillRect(x - 1, y - 14, 3, 2);
      g.fillStyle = lo; g.fillRect(x, y - 15, 1, 3); // 窗欞
      // 翹角石笠頂
      g.fillStyle = lo; g.fillRect(x - 6, y - 17, 13, 2);
      g.fillStyle = hi; g.fillRect(x - 4, y - 19, 9, 2);
      g.fillStyle = c; g.fillRect(x - 2, y - 20, 5, 1);
      g.fillStyle = hi; g.fillRect(x, y - 22, 1, 2);
    },
    // 多切面岩石（像素岩面受光、裂縫、底影）
    rock(g, x, y, w, h, c = '#78726a') {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      const hi = P.shade(c, 0.28), lo = P.shade(c, -0.32), deep = P.shade(c, -0.5);
      g.fillStyle = deep; g.fillRect(x - (w >> 1) + 1, y - 1, w, 2);
      for (let dy = 0; dy < h; dy++) {
        const t = dy / Math.max(1, h - 1);
        const ww = Math.max(3, Math.round(w * (0.42 + 0.58 * Math.pow(t, 0.52))));
        const ox = Math.round(Math.sin(t * 2.4 + x) * 1.5);
        const rx = x + ox - (ww >> 1), ry = y - h + dy;
        g.fillStyle = c; g.fillRect(rx, ry, ww, 1);
        // 左上受光切面
        if (dy < h * 0.65) {
          g.fillStyle = hi;
          g.fillRect(rx, ry, Math.max(1, Math.round(ww * (0.42 - t * 0.35))), 1);
        }
        // 右側背光切面
        const sw = Math.max(1, Math.round(ww * (0.28 + t * 0.14)));
        g.fillStyle = lo;
        g.fillRect(rx + ww - sw, ry, sw, 1);
      }
      // 岩紋刻痕
      g.fillStyle = deep;
      g.fillRect(x - Math.round(w * 0.12), y - Math.round(h * 0.55), Math.max(2, Math.round(w * 0.25)), 1);
      g.fillRect(x + Math.round(w * 0.08), y - Math.round(h * 0.3), Math.max(2, Math.round(w * 0.2)), 1);
    },
    // 晶瑩多面靈晶
    crystal(g, x, y, h, w, c = '#60d0f0') {
      x = Math.round(x); y = Math.round(y); h = Math.round(h); w = Math.round(w);
      const hi = P.shade(c, 0.48), lo = P.shade(c, -0.35), core = '#ffffff';
      P.ditherGlow(g, x, y - (h >> 1), Math.round(h * 0.65), c, 0.3);
      for (let k = 0; k < h; k++) {
        const t = k / Math.max(1, h);
        const ww = Math.max(1, Math.round(w * (t < 0.28 ? t / 0.28 : 1 - (t - 0.28) * 0.12)));
        const rx = x - (ww >> 1), ry = y - h + k;
        g.fillStyle = c; g.fillRect(rx, ry, ww, 1);
        g.fillStyle = hi; g.fillRect(rx, ry, Math.max(1, Math.round(ww * 0.38)), 1);
        if (ww >= 3) { g.fillStyle = lo; g.fillRect(rx + ww - Math.max(1, Math.round(ww * 0.3)), ry, Math.max(1, Math.round(ww * 0.3)), 1); }
        if (k === Math.round(h * 0.24) && ww >= 3) { g.fillStyle = core; g.fillRect(rx + 1, ry, 1, 2); }
      }
      g.fillStyle = core; g.fillRect(x, y - h, 1, 1);
    },
    // 古鎮飛簷屋舍剪影（馬頭牆、斜坡屋瓦、暖黃窗燈）
    houses(g, R, baseY, c = '#221c2c', winCol = '#f2b858') {
      const hi = P.shade(c, 0.16), lo = P.shade(c, -0.25);
      let x = -8;
      while (x < 328) {
        const w = Math.round(24 + R() * 28), h = Math.round(14 + R() * 18);
        const gable = R() < 0.45;
        // 牆體
        g.fillStyle = c; g.fillRect(x, baseY - h, w, h + 10);
        g.fillStyle = lo; g.fillRect(x + w - 3, baseY - h, 3, h + 10);
        if (gable) {
          // 馬頭牆階梯山牆
          g.fillStyle = c;
          g.fillRect(x - 1, baseY - h - 5, 4, 6);
          g.fillRect(x + w - 3, baseY - h - 5, 4, 6);
          g.fillStyle = hi;
          g.fillRect(x - 2, baseY - h - 6, 5, 1);
          g.fillRect(x + w - 3, baseY - h - 6, 5, 1);
        }
        // 翹角斜屋頂
        for (let k = 0; k < 6; k++) {
          const cw = w + 10 - k * 2;
          g.fillStyle = k === 5 ? hi : lo;
          g.fillRect(x - 5 + k, baseY - h - k, cw, 1);
        }
        g.fillStyle = hi;
        g.fillRect(x - 7, baseY - h - 2, 3, 1);
        g.fillRect(x + w + 4, baseY - h - 2, 3, 1);
        // 窗戶暖光
        if (winCol && R() < 0.72) {
          const wy = baseY - h + 5;
          const wn = w > 34 ? 2 : 1;
          for (let j = 0; j < wn; j++) {
            const wx = Math.round(x + (j + 1) * (w / (wn + 1)) - 3);
            g.fillStyle = lo; g.fillRect(wx - 1, wy - 1, 7, 6);
            g.fillStyle = winCol; g.fillRect(wx, wy, 5, 4);
            g.fillStyle = c; g.fillRect(wx + 2, wy, 1, 4); g.fillRect(wx, wy + 2, 5, 1);
          }
        }
        x += w + Math.round(3 + R() * 8);
      }
    },
    // 仙桃樹（虬枝 + 層次雲霞桃花冠 + 仙桃點綴）
    peachTree(g, R, x, y, h) {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const tMid = '#4c2c22', tHi = '#6e4232', tLo = '#2c1814';
      for (let k = 0; k < h * 0.72; k++) {
        const t = k / (h * 0.72);
        const cx = Math.round(x + Math.sin(t * 2.5 + x) * 2.5);
        const w = Math.max(2, Math.round(4.5 - t * 2));
        g.fillStyle = tMid; g.fillRect(cx - (w >> 1), y - k, w, 1);
        g.fillStyle = tHi; g.fillRect(cx - (w >> 1), y - k, 1, 1);
        g.fillStyle = tLo; g.fillRect(cx - (w >> 1) + w - 1, y - k, 1, 1);
      }
      BGX.line(g, x, y - h * 0.56, x - h * 0.34, y - h * 0.84, tMid, 2);
      BGX.line(g, x, y - h * 0.52, x + h * 0.36, y - h * 0.8, tMid, 2);
      BGX.line(g, x, y - h * 0.65, x + h * 0.08, y - h * 0.94, tMid, 1);
      const blobs = [];
      for (let i = 0; i < 11; i++) {
        const ang = (i / 11) * Math.PI * 2 + R() * 0.4;
        const d = (i < 2 ? 0.08 : 0.2 + R() * 0.25) * h;
        blobs.push({
          cx: Math.round(x + Math.cos(ang) * d * 1.25),
          cy: Math.round(y - h * 0.86 + Math.sin(ang) * d * 0.58),
          r: Math.max(4, Math.round(h * (0.12 + R() * 0.1))),
        });
      }
      for (const b of blobs) BGX.disc(g, b.cx, b.cy + 2, b.r, '#a4486c');
      for (const b of blobs) BGX.disc(g, b.cx, b.cy, b.r, '#e482a4');
      for (const b of blobs) BGX.disc(g, b.cx - 1, b.cy - 2, Math.max(2, Math.round(b.r * 0.72)), '#fcb4cc');
      for (const b of blobs) if (b.cy < y - h * 0.86) BGX.disc(g, b.cx - 1, b.cy - 3, Math.max(1, Math.round(b.r * 0.42)), '#ffe6f0');
      // 垂掛蟠桃與綠葉
      for (let i = 0; i < 5; i++) {
        const px = Math.round(x + (R() - 0.5) * h * 0.72), py = Math.round(y - h * 0.86 + R() * h * 0.24);
        g.fillStyle = '#ff6c82'; g.fillRect(px - 1, py, 3, 2); g.fillRect(px, py - 1, 1, 3);
        g.fillStyle = '#ffd8c4'; g.fillRect(px - 1, py, 1, 1);
        g.fillStyle = '#4e9c52'; g.fillRect(px + 1, py - 2, 2, 1);
      }
    },
    // 前景框景松枝／岩角（只畫在畫面最邊緣，絕不遮擋人物 x=46..130 與敵人 x=200..275）
    frameBoughs(g, c = '#0e1e1c', hi = '#203c36', side = 'both') {
      const drawOne = (sx, dir) => {
        // 樹幹角
        g.fillStyle = '#18100c';
        g.fillRect(sx, 0, dir > 0 ? 4 : -4, 42);
        BGX.line(g, sx, 16, sx + dir * 28, 24, '#1e1410', 2);
        BGX.line(g, sx, 8, sx + dir * 18, 12, '#1e1410', 1);
        for (const [ox, oy, rw] of [[6, 12, 10], [16, 18, 12], [26, 22, 9], [10, 6, 8]]) {
          const cx = sx + dir * ox;
          g.fillStyle = c;
          g.fillRect(cx - rw, oy, rw * 2, 4);
          g.fillRect(cx - rw + 2, oy - 2, rw * 2 - 4, 2);
          g.fillStyle = hi;
          g.fillRect(cx - rw + 3, oy - 2, rw, 1);
        }
      };
      if (side === 'both' || side === 'left') drawOne(0, 1);
      if (side === 'both' || side === 'right') drawOne(319, -1);
    },
    // 前景邊緣岩塊剪影
    frameRocks(g, c = '#141822', hi = '#283244') {
      for (let i = 0; i < 18; i++) {
        const h = Math.max(2, Math.round(14 - i * 0.72 + Math.sin(i * 0.7) * 2));
        g.fillStyle = c; g.fillRect(i, 180 - h, 1, h);
        g.fillStyle = hi; g.fillRect(i, 180 - h, 1, 1);
      }
      for (let i = 0; i < 18; i++) {
        const h = Math.max(2, Math.round(13 - i * 0.68 + Math.cos(i * 0.8) * 2));
        g.fillStyle = c; g.fillRect(319 - i, 180 - h, 1, h);
        g.fillStyle = hi; g.fillRect(319 - i, 180 - h, 1, 1);
      }
    },
    // 像素劍（傾斜角度＋護手＋劍脊高光）
    sword(g, x, y, h, c = '#a4b0c0', tilt = 0) {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const hi = P.shade(c, 0.35), lo = P.shade(c, -0.35), hilt = '#68482c', gold = '#d8b058';
      const tx = Math.round(x + tilt), ty = y - h;
      BGX.line(g, x, y, tx, ty, c, 2);
      BGX.line(g, x, y, tx, ty, hi, 1);
      // 護手與劍柄
      g.fillStyle = gold; g.fillRect(tx - 3, ty + 3, 7, 1);
      g.fillStyle = lo; g.fillRect(tx - 2, ty + 4, 5, 1);
      g.fillStyle = hilt; g.fillRect(tx, ty - 2, 1, 5);
      g.fillStyle = gold; g.fillRect(tx, ty - 3, 1, 1);
    },
    // ---------- 1b. 偃師機關與地宮精細像素工具 ----------
    // 精密像素齒輪（輪齒明暗、雙層輪緣、凹槽、鉚釘、輻條／鏤空圓孔、軸心螺帽或靈核）
    gear(g, cx, cy, rad, col = '#9c743c', opts = {}) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.max(6, Math.round(rad));
      const teeth = opts.teeth || Math.max(8, Math.min(28, Math.round(rad * 0.72)));
      const toothLen = opts.toothLen || Math.max(2, Math.round(rad * 0.19));
      const spokes = opts.spokes != null ? opts.spokes : (rad >= 24 ? 6 : rad >= 14 ? 5 : 4);
      const holeStyle = opts.holes || (rad >= 22 ? 'spokes' : rad >= 13 ? 'spokes' : 'solid');
      const ang0 = opts.rot || 0;
      const hi = P.shade(col, 0.34), mid = col, lo = P.shade(col, -0.32), deep = P.shade(col, -0.56);
      const spec = P.shade(col, 0.56);
      const rimW = Math.max(2, Math.round(rad * 0.22));
      const innerR = Math.max(3, rad - rimW);
      const hubR = Math.max(2, Math.round(rad * (rad >= 24 ? 0.24 : 0.3)));
      const outerR = rad + toothLen;

      // 投影（讓齒輪浮離牆面，有立體層次）
      if (opts.shadow !== false) {
        g.save();
        g.fillStyle = 'rgba(8,5,4,0.42)';
        const shR = rad + Math.max(1, toothLen - 1);
        for (let dy = -shR; dy <= shR; dy++) {
          const w = Math.round(Math.sqrt(Math.max(0, shR * shR - dy * dy)));
          g.fillRect(cx + 2 - w, cy + 2 + dy, w * 2 + 1, 1);
        }
        g.restore();
      }

      // 預計算每個像素是否屬於齒輪本體（確保乾淨像素邊緣、無抗鋸齒糊邊）
      const toothArc = (Math.PI * 2) / teeth;
      const spokeArc = spokes > 0 ? (Math.PI * 2) / spokes : 99;
      const spokeHalfW = Math.max(1.2, rad * 0.085);
      const pad = outerR + 2;
      for (let dy = -pad; dy <= pad; dy++) {
        const py = cy + dy;
        if (py < 0 || py >= 180) continue;
        for (let dx = -pad; dx <= pad; dx++) {
          const px = cx + dx;
          if (px < 0 || px >= 320) continue;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > outerR + 0.4) continue;
          const ang = Math.atan2(dy, dx) - ang0;
          const normA = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          // 頂左受光因子（-1..1）
          const lit = (-dx * 0.68 - dy * 0.73) / Math.max(1, dist);

          // 1. 輪齒區（rad - 0.5 .. outerR）
          if (dist > rad - 0.3) {
            const phase = (normA % toothArc) / toothArc;
            // 梯形齒廓：齒根較寬，齒頂略收窄
            const tFrac = (dist - rad) / Math.max(1, toothLen);
            const halfTooth = 0.26 - tFrac * 0.06;
            if (Math.abs(phase - 0.5) <= halfTooth) {
              if (dist > outerR - 1.1) {
                g.fillStyle = lit > 0.15 ? spec : lit > -0.35 ? hi : lo;
              } else {
                const edgeSide = phase < 0.5 ? -1 : 1;
                const sideLit = lit + edgeSide * 0.2;
                g.fillStyle = sideLit > 0.35 ? hi : sideLit < -0.25 ? deep : mid;
              }
              g.fillRect(px, py, 1, 1);
            }
            continue;
          }

          // 2. 外輪緣（innerR .. rad）
          if (dist >= innerR) {
            if (dist >= rad - 1.15) {
              g.fillStyle = lit > 0.25 ? spec : lit > -0.2 ? hi : deep;
            } else if (dist <= innerR + 1.15) {
              // 內倒角（受光反轉，產生凹陷金屬邊框立體感）
              g.fillStyle = lit > 0.15 ? deep : lit < -0.25 ? hi : lo;
            } else {
              // 輪緣中段（帶雙色金屬質感＋細微暗槽）
              const midRing = Math.abs(dist - (innerR + rad) * 0.5) < 0.7 && rad >= 18;
              if (midRing) g.fillStyle = lo;
              else g.fillStyle = lit > 0.42 ? hi : lit < -0.35 ? lo : mid;
            }
            g.fillRect(px, py, 1, 1);
            continue;
          }

          // 3. 內部次環（大齒輪雙環結構）
          const midRingR = (innerR + hubR) * 0.54;
          const hasMidRing = rad >= 26 && Math.abs(dist - midRingR) <= 1.6;

          // 4. 軸心（<= hubR）
          if (dist <= hubR) {
            if (opts.core && dist <= Math.max(2, hubR * 0.48)) {
              g.fillStyle = dist <= Math.max(1, hubR * 0.24) ? '#e8ffff' : opts.core;
            } else if (dist <= Math.max(1.5, hubR * 0.42)) {
              // 軸孔深暗或六角螺帽
              g.fillStyle = opts.axleCol || deep;
            } else if (dist >= hubR - 1.1) {
              g.fillStyle = lit > 0.2 ? spec : lit < -0.2 ? deep : lo;
            } else {
              g.fillStyle = lit > 0.25 ? hi : lit < -0.3 ? lo : mid;
            }
            g.fillRect(px, py, 1, 1);
            continue;
          }

          // 5. 輻條／實心盤／圓孔
          let drawBody = false;
          let isSpokeEdge = false;
          if (holeStyle === 'solid') {
            drawBody = true;
          } else if (holeStyle === 'holes' && rad >= 16) {
            drawBody = true;
            const hr = rad * 0.16, hDist = (innerR + hubR) * 0.52;
            const nH = spokes || 6;
            for (let i = 0; i < nH; i++) {
              const ha = ang0 + (i / nH) * Math.PI * 2;
              const hx = Math.cos(ha) * hDist, hy = Math.sin(ha) * hDist;
              const hd = Math.sqrt((dx - hx) ** 2 + (dy - hy) ** 2);
              if (hd < hr) { drawBody = false; break; }
              if (hd < hr + 1.2) isSpokeEdge = true;
            }
          } else {
            // 輻條式（露出後方背景）
            if (hasMidRing) {
              drawBody = true;
              if (Math.abs(dist - midRingR) > 0.9) isSpokeEdge = true;
            } else if (spokes > 0) {
              const sPhase = ((normA + spokeArc * 0.5) % spokeArc) - spokeArc * 0.5;
              const perpDist = Math.abs(Math.sin(sPhase)) * dist;
              const halfW = spokeHalfW * (1.15 - 0.25 * (dist / innerR));
              if (perpDist <= halfW) {
                drawBody = true;
                if (perpDist >= halfW - 1.0) isSpokeEdge = true;
              }
            }
          }
          if (drawBody) {
            if (isSpokeEdge) g.fillStyle = lit > 0.1 ? hi : deep;
            else g.fillStyle = holeStyle === 'solid' ? (lit > 0.35 ? mid : lo) : (lit > 0.25 ? hi : lit < -0.25 ? lo : mid);
            g.fillRect(px, py, 1, 1);
          }
        }
      }

      // 輪緣鉚釘與細節高光點
      if (rad >= 14 && opts.rivets !== false) {
        const rivN = Math.max(6, Math.min(16, Math.round(rad * 0.42)));
        const rivR = (rad + innerR) * 0.5;
        for (let i = 0; i < rivN; i++) {
          const a = ang0 + (i / rivN) * Math.PI * 2;
          const rx = Math.round(cx + Math.cos(a) * rivR);
          const ry = Math.round(cy + Math.sin(a) * rivR);
          g.fillStyle = deep; g.fillRect(rx, ry + 1, 1, 1);
          g.fillStyle = spec; g.fillRect(rx, ry, 1, 1);
        }
      }
      // 銅綠斑點（可選）
      if (opts.verdigris && rad >= 14) {
        g.fillStyle = '#3c7a6c';
        for (let i = 0; i < Math.round(rad * 0.4); i++) {
          const a = ang0 + i * 2.1, rr = innerR + (i % 3);
          g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 1, 1);
        }
      }
    },

    // 鉚接金屬蒸汽管（圓管立體高光、法蘭接頭、閥門）
    pipe(g, x0, y0, x1, y1, thick = 5, col = '#7c5c34', opts = {}) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const hi = P.shade(col, 0.38), spec = P.shade(col, 0.58), lo = P.shade(col, -0.34), deep = P.shade(col, -0.58);
      const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
      if (horiz) {
        const ax = Math.min(x0, x1), len = Math.abs(x1 - x0);
        const top = y0 - (thick >> 1);
        g.fillStyle = 'rgba(6,4,4,0.4)'; g.fillRect(ax, top + thick, len, 2);
        g.fillStyle = deep; g.fillRect(ax, top, len, thick);
        g.fillStyle = lo; g.fillRect(ax, top + 1, len, Math.max(1, thick - 2));
        g.fillStyle = col; g.fillRect(ax, top + 1, len, Math.max(1, thick - 3));
        g.fillStyle = hi; g.fillRect(ax, top + 1, len, 1);
        if (thick >= 6) { g.fillStyle = spec; g.fillRect(ax, top + 2, len, 1); }
        // 管箍法蘭與鉚釘
        const step = opts.jointStep || 34;
        for (let x = ax + 14; x < ax + len - 8; x += step) {
          g.fillStyle = deep; g.fillRect(x - 2, top - 1, 5, thick + 2);
          g.fillStyle = col; g.fillRect(x - 1, top - 1, 3, thick + 1);
          g.fillStyle = spec; g.fillRect(x - 1, top, 1, 1); g.fillRect(x - 1, top + thick - 2, 1, 1);
        }
      } else {
        const ay = Math.min(y0, y1), len = Math.abs(y1 - y0);
        const left = x0 - (thick >> 1);
        g.fillStyle = 'rgba(6,4,4,0.35)'; g.fillRect(left + thick, ay, 2, len);
        g.fillStyle = deep; g.fillRect(left, ay, thick, len);
        g.fillStyle = lo; g.fillRect(left + 1, ay, Math.max(1, thick - 2), len);
        g.fillStyle = col; g.fillRect(left + 1, ay, Math.max(1, thick - 3), len);
        g.fillStyle = hi; g.fillRect(left + 1, ay, 1, len);
        const step = opts.jointStep || 28;
        for (let y = ay + 12; y < ay + len - 8; y += step) {
          g.fillStyle = deep; g.fillRect(left - 1, y - 2, thick + 2, 5);
          g.fillStyle = col; g.fillRect(left - 1, y - 1, thick + 1, 3);
          g.fillStyle = spec; g.fillRect(left, y - 1, 1, 1);
        }
      }
      if (opts.valveAt != null) {
        const vx = horiz ? opts.valveAt : x0, vy = horiz ? y0 - (thick >> 1) - 4 : opts.valveAt;
        g.fillStyle = deep; g.fillRect(vx - 1, vy + 2, 3, 4);
        BGX.disc(g, vx, vy, 4, '#9c3224');
        BGX.disc(g, vx, vy, 2, '#241410');
        g.fillStyle = '#e86848'; g.fillRect(vx - 2, vy - 3, 3, 1);
        g.fillStyle = '#d8b058'; g.fillRect(vx, vy, 1, 1);
      }
    },

    // 細緻石磚砌牆（交錯灰縫、倒角亮邊、石質雜點與青銅鑲帶）
    masonryWall(g, R, y0, y1, col = '#322418', opts = {}) {
      const hi = P.shade(col, 0.16), lo = P.shade(col, -0.28), mortar = P.shade(col, -0.48);
      const bh = opts.bh || 11, bw = opts.bw || 26;
      P.ditherGrad(g, y0, y1, [P.shade(col, -0.32), P.shade(col, -0.12), col, P.shade(col, -0.18)]);
      for (let y = y0, row = 0; y < y1; y += bh, row++) {
        g.fillStyle = mortar; g.fillRect(0, y, 320, 1);
        const off = (row % 2) * (bw >> 1);
        for (let x = -off; x < 320; x += bw) {
          const w = bw + ((row * 7 + x) % 5) - 2;
          const v = R();
          if (v < 0.25) { g.fillStyle = lo; g.fillRect(x + 1, y + 1, Math.min(w - 1, 320 - x), bh - 1); }
          else if (v > 0.78) { g.fillStyle = P.shade(col, 0.08); g.fillRect(x + 1, y + 1, Math.min(w - 1, 320 - x), bh - 1); }
          g.fillStyle = hi; g.fillRect(x + 1, y + 1, Math.min(w - 2, 320 - x - 1), 1);
          g.fillStyle = mortar; g.fillRect(x, y, 1, bh);
        }
      }
      // 歲月裂紋與潮漬
      for (let i = 0; i < (opts.specks || 85); i++) {
        const sx = Math.floor(R() * 318), sy = Math.floor(y0 + R() * (y1 - y0));
        g.fillStyle = R() < 0.6 ? mortar : hi;
        g.fillRect(sx, sy, 1 + (R() < 0.3 ? 1 : 0), 1);
      }
      if (opts.trimY) {
        for (const ty of opts.trimY) {
          g.fillStyle = '#24180e'; g.fillRect(0, ty - 1, 320, 6);
          g.fillStyle = '#785a32'; g.fillRect(0, ty, 320, 4);
          g.fillStyle = '#b48a4a'; g.fillRect(0, ty, 320, 1);
          g.fillStyle = '#48341c'; g.fillRect(0, ty + 3, 320, 1);
          for (let rx = 6; rx < 320; rx += 12) { g.fillStyle = '#dec078'; g.fillRect(rx, ty + 1, 2, 1); }
        }
      }
    },

    // 垂直鐵鏈（交替環節）
    chain(g, x, y0, y1, col = '#6a5c4c') {
      x = Math.round(x);
      const hi = P.shade(col, 0.35), lo = P.shade(col, -0.4);
      for (let y = Math.round(y0); y < y1; y += 5) {
        // 寬環
        g.fillStyle = lo; g.fillRect(x - 1, y, 3, 3);
        g.fillStyle = hi; g.fillRect(x - 1, y, 1, 2);
        g.fillStyle = '#120c0a'; g.fillRect(x, y + 1, 1, 1);
        // 窄接環
        g.fillStyle = col; g.fillRect(x, y + 3, 1, 2);
        g.fillStyle = hi; g.fillRect(x, y + 3, 1, 1);
      }
    },

    // 精繪青銅機關傀儡／銅人守衛
    automaton(g, x, y, col = '#9c7844', opts = {}) {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(col, 0.32), lo = P.shade(col, -0.32), deep = P.shade(col, -0.55);
      const core = opts.core || '#4cf0ff';
      // 底座
      g.fillStyle = deep; g.fillRect(x - 9, y - 3, 18, 3);
      g.fillStyle = lo; g.fillRect(x - 8, y - 5, 16, 2);
      g.fillStyle = hi; g.fillRect(x - 8, y - 5, 16, 1);
      // 雙腿裝甲與膝蓋鉚釘
      for (const sx of [-5, 2]) {
        g.fillStyle = lo; g.fillRect(x + sx, y - 16, 4, 11);
        g.fillStyle = col; g.fillRect(x + sx, y - 16, 3, 11);
        g.fillStyle = hi; g.fillRect(x + sx, y - 12, 2, 2);
      }
      // 軀幹胸甲＋核心靈槽
      g.fillStyle = deep; g.fillRect(x - 7, y - 28, 14, 13);
      g.fillStyle = col; g.fillRect(x - 6, y - 27, 12, 11);
      g.fillStyle = hi; g.fillRect(x - 6, y - 27, 4, 10);
      g.fillStyle = lo; g.fillRect(x + 2, y - 27, 4, 10);
      g.fillStyle = deep; g.fillRect(x - 2, y - 25, 4, 5);
      g.fillStyle = core; g.fillRect(x - 1, y - 24, 2, 3);
      // 寬肩甲與關節臂
      for (const s of [-1, 1]) {
        const ax = x + (s < 0 ? -10 : 7);
        g.fillStyle = deep; g.fillRect(ax, y - 28, 4, 5);
        g.fillStyle = s < 0 ? hi : col; g.fillRect(ax, y - 28, 3, 4);
        g.fillStyle = lo; g.fillRect(ax + (s < 0 ? 0 : 1), y - 23, 3, 10);
        g.fillStyle = hi; g.fillRect(ax + 1, y - 19, 1, 2);
      }
      // 頭盔與雙眼
      g.fillStyle = deep; g.fillRect(x - 5, y - 36, 10, 8);
      g.fillStyle = col; g.fillRect(x - 4, y - 35, 8, 7);
      g.fillStyle = hi; g.fillRect(x - 4, y - 35, 3, 6);
      g.fillStyle = hi; g.fillRect(x - 1, y - 39, 2, 4); // 盔纓
      g.fillStyle = core; g.fillRect(x - 3, y - 32, 2, 1); g.fillRect(x + 1, y - 32, 2, 1);
      // 可選長戟
      if (opts.halberd) {
        g.fillStyle = '#5a3a22'; g.fillRect(x + 10, y - 42, 1, 38);
        g.fillStyle = '#c8d4e0'; g.fillRect(x + 10, y - 46, 2, 6);
        g.fillStyle = '#9aa8b8'; g.fillRect(x + 8, y - 43, 2, 4);
      }
    },

    // 偃師掛圖卷軸（含齒輪／傀儡線稿與朱印）
    blueprint(g, x, y, w, h, kind = 0) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      // 卷軸投影
      g.fillStyle = 'rgba(6,4,4,0.42)'; g.fillRect(x + 2, y + 2, w, h);
      // 上下木軸桿與銅軸頭
      g.fillStyle = '#3a2214'; g.fillRect(x - 2, y - 1, w + 4, 2); g.fillRect(x - 2, y + h - 1, w + 4, 2);
      g.fillStyle = '#d4a84e'; g.fillRect(x - 3, y - 1, 1, 2); g.fillRect(x + w + 2, y - 1, 1, 2);
      g.fillRect(x - 3, y + h - 1, 1, 2); g.fillRect(x + w + 2, y + h - 1, 1, 2);
      // 宣紙／羊皮紙底
      g.fillStyle = '#d8c498'; g.fillRect(x, y + 1, w, h - 2);
      g.fillStyle = '#e8d8b0'; g.fillRect(x + 1, y + 2, w - 3, h - 5);
      g.fillStyle = '#b49c70'; g.fillRect(x + w - 2, y + 1, 2, h - 2); g.fillRect(x, y + h - 3, w, 2);
      // 圖紙線稿（六種不重複機關圖樣）
      const ink = '#5a442a';
      g.fillStyle = ink;
      const cx = x + (w >> 1), cy = y + (h >> 1);
      const k = kind % 6;
      if (k === 0) {
        // 嚙合雙齒輪圖
        for (let a = 0; a < Math.PI * 2; a += 0.35) {
          g.fillRect(Math.round(cx - 4 + Math.cos(a) * 5), Math.round(cy + Math.sin(a) * 5), 1, 1);
          g.fillRect(Math.round(cx + 5 + Math.cos(a) * 3), Math.round(cy - 3 + Math.sin(a) * 3), 1, 1);
        }
        g.fillRect(x + 3, y + 4, w - 8, 1); g.fillRect(x + 3, y + h - 5, w - 10, 1);
      } else if (k === 1) {
        // 機關銅人圖
        g.fillRect(cx - 2, y + 4, 4, 3);
        g.fillRect(cx - 4, y + 8, 8, 6);
        g.fillRect(cx - 3, y + 14, 2, 4); g.fillRect(cx + 1, y + 14, 2, 4);
        g.fillRect(x + 3, y + 6, 4, 1); g.fillRect(x + w - 7, y + 10, 4, 1);
      } else if (k === 2) {
        // 機關木鳶圖
        BGX.line(g, x + 4, cy + 2, cx, y + 5, ink);
        BGX.line(g, cx, y + 5, x + w - 5, cy + 2, ink);
        g.fillRect(x + 4, y + h - 6, w - 8, 1);
        g.fillRect(cx - 1, y + 6, 2, 8);
      } else if (k === 3) {
        // 水車結構圖
        for (let a = 0; a < Math.PI * 2; a += 0.3) g.fillRect(Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6), 1, 1);
        g.fillRect(cx - 6, cy, 13, 1); g.fillRect(cx, cy - 6, 1, 13);
        g.fillRect(x + 3, y + h - 4, w - 7, 1);
      } else if (k === 4) {
        // 天樞核心陣圖
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          g.fillRect(Math.round(cx + Math.cos(a) * 7), Math.round(cy + Math.sin(a) * 3), 1, 1);
          g.fillRect(Math.round(cx + Math.cos(a) * 3), Math.round(cy + Math.sin(a) * 7), 1, 1);
        }
        g.fillRect(cx - 1, cy - 1, 2, 2);
      } else {
        // 連弩與發條圖
        g.fillRect(x + 4, cy, w - 9, 1);
        BGX.line(g, cx - 2, cy - 5, cx + 4, cy, ink);
        BGX.line(g, cx - 2, cy + 5, cx + 4, cy, ink);
        g.fillRect(x + 4, y + 4, 7, 1); g.fillRect(x + 4, y + h - 5, 10, 1);
      }
      // 朱紅落款印
      g.fillStyle = '#b83226'; g.fillRect(x + w - 5, y + h - 6, 2, 2);
    },

    // 純像素橢圓環（零抗鋸齒糊邊，適合星環、天樞環、渾天儀）
    pxRing(g, cx, cy, rx, ry, rot, col) {
      const cosR = Math.cos(rot), sinR = Math.sin(rot);
      const steps = Math.max(48, Math.round(Math.max(rx, ry) * 7));
      g.fillStyle = col;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
        const px = Math.round(cx + ex * cosR - ey * sinR);
        const py = Math.round(cy + ex * sinR + ey * cosR);
        g.fillRect(px, py, 1, 1);
      }
    },

    // 精繪木銅雙層水車（用於千機水閘）
    waterwheel(g, cx, cy, rad) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.round(rad);
      const wHi = '#a87842', wMid = '#78522a', wLo = '#462e18', iron = '#5c5854', ironHi = '#9a9690';
      // 陰影
      g.save(); g.fillStyle = 'rgba(6,4,4,0.35)';
      for (let a = 0; a < Math.PI * 2; a += 0.03) {
        g.fillRect(Math.round(cx + 2 + Math.cos(a) * rad), Math.round(cy + 2 + Math.sin(a) * rad), 3, 3);
      }
      g.restore();
      // 輻條（12根，雙層交叉）
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.12;
        const x1 = cx + Math.cos(a) * (rad - 1), y1 = cy + Math.sin(a) * (rad - 1);
        BGX.line(g, cx, cy, x1, y1, wLo, 3);
        BGX.line(g, cx - 1, cy - 1, x1 - 1, y1 - 1, k < 6 ? wMid : wHi, 1);
      }
      // 內外雙木環＋鐵箍
      for (const rr of [rad - 12, rad]) {
        for (let a = 0; a < Math.PI * 2; a += 0.018) {
          const px = Math.round(cx + Math.cos(a) * rr), py = Math.round(cy + Math.sin(a) * rr);
          const lit = -Math.cos(a) * 0.6 - Math.sin(a) * 0.8;
          g.fillStyle = wLo; g.fillRect(px - 2, py - 2, 5, 5);
          g.fillStyle = lit > 0.2 ? wHi : wMid; g.fillRect(px - 1, py - 1, 3, 3);
        }
      }
      // 外緣12個斜斗木葉（迎水側帶水光高光）
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.12;
        const bx = Math.round(cx + Math.cos(a) * (rad + 4)), by = Math.round(cy + Math.sin(a) * (rad + 4));
        const wet = Math.cos(a) < 0.1 && Math.sin(a) > -0.6;
        g.fillStyle = wLo; g.fillRect(bx - 4, by - 3, 9, 7);
        g.fillStyle = wet ? '#5c6e68' : wMid; g.fillRect(bx - 3, by - 2, 7, 5);
        g.fillStyle = wet ? '#a0e4f8' : wHi; g.fillRect(bx - 3, by - 2, 6, 1);
        g.fillStyle = iron; g.fillRect(bx - 3, by, 7, 1);
      }
      // 中心鐵銅齒輪軸心與靈核
      P.gear(g, cx, cy, 12, '#9c7840', { teeth: 10, toothLen: 2, spokes: 4, core: '#54f0ff', shadow: false });
      g.fillStyle = ironHi; g.fillRect(cx - 5, cy - 5, 1, 1); g.fillRect(cx + 4, cy - 5, 1, 1);
    },
  };
  window.BG43 = P;   // v89：後來加的背景（v89bg.js）用同一套畫法

  // ---------- 2. 全面升級 BGX / XGX / HGX 基礎元件（全 66 層自動受惠）----------
  BGX.vgrad = function (g, y0, y1, c0, c1) {
    const mid = P.mix(c0, c1, 0.5);
    P.ditherGrad(g, y0, y1, [c0, P.mix(c0, mid, 0.55), mid, P.mix(mid, c1, 0.55), c1]);
  };
  BGX.glow = function (g, cx, cy, rad, c, a = 0.12) {
    P.ditherGlow(g, cx, cy, rad, c, Math.min(0.65, a * 4.2));
  };
  BGX.stars = function (g, R, n, y1, c = '#c8d0f8') { P.stars(g, R, n, y1, c); };
  BGX.moon = function (g, x, y, rad, c = '#f6f2dc', halo = '#f8f0d0') { P.moon(g, x, y, rad, c, halo, P.mix(c, '#1c2440', 0.65)); };
  BGX.ridge = function (g, R, baseY, amp, c, step = 4, rough = 0.5) {
    P.peaks(g, R, baseY, amp, c, { sharp: 1.15 + rough * 0.4, count: Math.max(4, Math.round(7 - step * 0.4)), mist: P.shade(c, 0.25), mistH: 8, mistA: 0.22 });
  };
  BGX.ground = function (g, y, c, c2, R, n = 160) { P.ground(g, y, c, c2, R, n); };
  BGX.water = function (g, R, y0, y1, c) { P.water(g, R, y0, y1, c); };
  BGX.tree = function (g, R, x, y, h, trunk, leaf, leaf2) { P.tree(g, R, x, y, h, trunk, leaf, leaf2); };
  BGX.pine = function (g, x, y, h, c) { P.pine(g, x, y, h, c); };
  BGX.bamboo = function (g, R, x, y, h, c) { P.bamboo(g, R, x, y, h, c, 3); };
  BGX.willow = function (g, R, x, y) { P.willow(g, R, x, y); };
  BGX.rock = function (g, x, y, w, h, c) { P.rock(g, x, y, w, h, c); };
  BGX.crystal = function (g, x, y, h, w, c) { P.crystal(g, x, y, h, w, c); };
  BGX.lantern = function (g, x, y, c = '#e0422e') { P.lantern(g, x, y, c, true); };
  BGX.stoneLantern = function (g, x, y, c = '#8c8c84') { P.stoneLantern(g, x, y, c); };
  BGX.archway = function (g, x, y, w, h, c, roof) { P.archway(g, x, y, w, h, c, roof); };
  BGX.pagoda = function (g, x, y, c) { P.pagoda(g, x, y, c); };
  BGX.bridge = function (g, x, y, w, c) { P.bridge(g, x, y, w, c); };
  BGX.houses = function (g, R, baseY, c) { P.houses(g, R, baseY, c); };
  P.pillar = function (g, x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const hi = P.shade(c, 0.25), lo = P.shade(c, -0.32), deep = P.shade(c, -0.5);
    g.fillStyle = c; g.fillRect(x - (w >> 1), y - h, w, h);
    g.fillStyle = hi; g.fillRect(x - (w >> 1) + 1, y - h, Math.max(1, w >> 2), h);
    g.fillStyle = lo; g.fillRect(x + (w >> 1) - Math.max(2, w >> 2), y - h, Math.max(2, w >> 2), h);
    g.fillStyle = deep; g.fillRect(x - (w >> 1), y - h, 1, h); g.fillRect(x + (w >> 1) - 1, y - h, 1, h);
    // 柱頭柱礎雕花
    g.fillStyle = lo; g.fillRect(x - (w >> 1) - 2, y - 5, w + 4, 5);
    g.fillStyle = hi; g.fillRect(x - (w >> 1) - 2, y - 5, w + 4, 1);
    g.fillStyle = lo; g.fillRect(x - (w >> 1) - 2, y - h, w + 4, 5);
    g.fillStyle = hi; g.fillRect(x - (w >> 1) - 2, y - h + 4, w + 4, 1);
  };
  BGX.pillar = P.pillar;
  BGX.lava = function (g, R, y0, y1) {
    P.ditherGrad(g, y0, y1, ['#ffde66', '#ff8c28', '#d94214', '#9a200c']);
    g.fillStyle = '#fff2a0'; g.fillRect(0, y0, 320, 1);
    for (let i = 0; i < 48; i++) {
      const py = y0 + 2 + Math.floor(R() * Math.max(1, y1 - y0 - 3));
      const len = Math.round(4 + R() * 14);
      g.fillStyle = R() < 0.45 ? '#ffe070' : R() < 0.75 ? '#ff9830' : '#4a120a';
      g.fillRect(Math.floor(R() * 310), py, len, 1);
    }
  };
  BGX.stall = function (g, x, y, roof, cloth) {
    x = Math.round(x); y = Math.round(y);
    const rLo = P.shade(roof, -0.32), rHi = P.shade(roof, 0.22);
    const cLo = P.shade(cloth, -0.22), wHi = '#7a5234', wLo = '#342014';
    // 陰影
    g.fillStyle = 'rgba(10,6,12,0.35)'; g.fillRect(x - 24, y - 1, 48, 3);
    // 支架
    g.fillStyle = wLo; g.fillRect(x - 21, y - 31, 3, 31); g.fillRect(x + 18, y - 31, 3, 31);
    g.fillStyle = wHi; g.fillRect(x - 20, y - 31, 1, 31); g.fillRect(x + 19, y - 31, 1, 31);
    // 條紋飛簷布棚
    for (let i = 0; i < 8; i++) {
      const rw = 52 - i * 2;
      g.fillStyle = rLo; g.fillRect(x - (rw >> 1), y - 30 - i, rw, 1);
      for (let bx = x - (rw >> 1); bx < x + (rw >> 1); bx += 6) {
        g.fillStyle = ((bx - x) % 12 === 0) ? rHi : roof;
        g.fillRect(bx, y - 30 - i, Math.min(3, x + (rw >> 1) - bx), 1);
      }
    }
    // 棚下小燈籠
    P.lantern(g, x, y - 24, '#f0a838', true);
    // 櫃台與桌布
    g.fillStyle = wHi; g.fillRect(x - 23, y - 13, 46, 3);
    g.fillStyle = wLo; g.fillRect(x - 23, y - 10, 46, 1);
    g.fillStyle = cloth; g.fillRect(x - 20, y - 9, 40, 9);
    g.fillStyle = cLo;
    for (let cx = x - 18; cx < x + 18; cx += 6) g.fillRect(cx, y - 9, 2, 9);
    g.fillStyle = roof; g.fillRect(x - 20, y - 9, 40, 2);
    // 攤上貨物（瓷碗、點心、果物）
    const goods = ['#f4c848', '#e65842', '#74c664', '#f8f2e2', '#d88846'];
    for (let i = 0; i < 5; i++) {
      const gx = x - 17 + i * 8;
      g.fillStyle = '#3a2418'; g.fillRect(gx, y - 14, 6, 1);
      g.fillStyle = goods[i]; g.fillRect(gx + 1, y - 17, 4, 3);
      g.fillStyle = '#fff8e0'; g.fillRect(gx + 1, y - 17, 1, 1);
    }
  };
  BGX.sacredTree = function (g, R, x, y) {
    x = Math.round(x); y = Math.round(y);
    const tMid = '#4c3024', tHi = '#6e4a38', tLo = '#241612';
    // 盤根錯節古樹幹
    for (let k = 0; k < 76; k++) {
      const t = k / 76;
      const w = Math.round(14 - t * 5 + (k < 12 ? (12 - k) * 0.6 : 0));
      const cx = Math.round(x + Math.sin(t * 2.2) * 3);
      g.fillStyle = tMid; g.fillRect(cx - (w >> 1), y - k, w, 1);
      g.fillStyle = tHi; g.fillRect(cx - (w >> 1), y - k, 2, 1);
      g.fillStyle = tLo; g.fillRect(cx + (w >> 1) - 2, y - k, 2, 1);
    }
    BGX.line(g, x, y - 56, x - 34, y - 78, tMid, 3);
    BGX.line(g, x, y - 52, x + 32, y - 74, tMid, 3);
    // 繁茂靈樹冠
    const blobs = [];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + R() * 0.4;
      const rx = 18 + R() * 34, ry = 10 + R() * 18;
      blobs.push({ cx: Math.round(x + Math.cos(ang) * rx), cy: Math.round(y - 84 + Math.sin(ang) * ry), r: 10 + Math.round(R() * 9) });
    }
    for (const b of blobs) BGX.disc(g, b.cx, b.cy + 2, b.r, '#102422');
    for (const b of blobs) BGX.disc(g, b.cx, b.cy, b.r, '#1c3e36');
    for (const b of blobs) BGX.disc(g, b.cx - 1, b.cy - 2, Math.round(b.r * 0.72), '#2e5e4e');
    for (const b of blobs) if (b.cy < y - 86) BGX.disc(g, b.cx - 2, b.cy - 3, Math.round(b.r * 0.38), '#4c8872');
    // 紅綢注連繩與祈願紙垂
    g.fillStyle = '#d42c2c'; g.fillRect(x - 7, y - 48, 14, 3);
    g.fillStyle = '#f4d878'; g.fillRect(x - 7, y - 47, 14, 1);
    for (const dx of [-5, 0, 4]) { g.fillStyle = '#f8f0dc'; g.fillRect(x + dx, y - 45, 2, 4); }
    const L = [];
    for (let i = 0; i < 5; i++) {
      const lx = x - 36 + i * 18, ly = y - 66 + (i % 2) * 11;
      g.fillStyle = '#c83028'; g.fillRect(lx, ly - 10, 1, 10);
      P.lantern(g, lx, ly + 2, '#eb4c34', true);
      L.push({ x: lx, y: ly + 2, c: '#ffb060', r: 9 });
    }
    return L;
  };
  if (typeof XGX !== 'undefined') {
    XGX.clouds = function (g, R, y, n, c, a = 0.85) {
      g.save(); g.globalAlpha = Math.min(1, a + 0.12);
      const top = P.shade(c, 0.22), bot = P.shade(c, -0.24);
      for (let i = 0; i < n; i++) {
        P.cloud(g, R() * 300 - 20, y + (R() - 0.5) * 10, 44 + R() * 44, 12 + R() * 8, top, c, bot);
      }
      g.restore();
    };
    XGX.peachTree = function (g, R, x, y, h) { P.peachTree(g, R, x, y, h); };
    XGX.pavilion = function (g, x, y, c) { P.pavilion(g, x, y, c, '#6476a8'); };
  }
  if (typeof HGX !== 'undefined') {
    HGX.cloud = function (g, x, y, w, c) {
      P.cloud(g, x - w * 0.25, y, Math.max(28, w * 0.9), Math.max(10, w * 0.26), P.shade(c, 0.18), c, P.shade(c, -0.24));
    };
    HGX.sword = function (g, x, y, h, c, tilt) { P.sword(g, x, y, h, c, tilt || 0); };
    HGX.gear = function (g, x, y, rad, c) { P.gear(g, x, y, rad, c || '#8c6838'); };
  }
  if (typeof LGX !== 'undefined') {
    LGX.sword = function (g, x, y, h, c) { P.sword(g, x, y, h, c, ((x * 7) % 5) - 2); };
    LGX.gear = function (g, x, y, rad, c) { P.gear(g, x, y, rad, c || '#8c6838'); };
    LGX.pipe = function (g, x0, x1, y, c) { P.pipe(g, x0, y, x1, y, 5, c || '#785832'); };
  }

  // ---------- 3. 取代舊版生硬的 ArtBg.polish（改成細緻像素邊緣景深與微光）----------
  if (typeof ArtBg !== 'undefined') {
    ArtBg.polish = function (c, id) {
      const g = c.getContext('2d'), W = c.width, H = c.height;
      g.save();
      // 僅在最頂端與最底端用 Bayer 4×4 細緻抖動壓暗一點點，保留明亮天空的通透感
      g.fillStyle = '#080814';
      for (let y = 0; y < 14; y++) {
        const d = (1 - y / 14) * 5.5;
        const row = BAYER4[y & 3];
        g.globalAlpha = 0.22;
        for (let x = 0; x < W; x++) if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
      }
      for (let y = H - 14; y < H; y++) {
        const d = ((y - (H - 14)) / 14) * 6.5;
        const row = BAYER4[y & 3];
        g.globalAlpha = 0.26;
        for (let x = 0; x < W; x++) if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
      }
      // 四角極輕微抖動暗角（不再出現整條垂直黑帶！）
      g.globalAlpha = 0.22;
      for (let y = 0; y < H; y++) {
        const dy = Math.abs(y - H / 2) / (H / 2);
        const row = BAYER4[y & 3];
        for (let x = 0; x < 26; x++) {
          const d = (1 - x / 26) * (0.35 + dy * 0.65) * 6;
          if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
          if (d > row[(W - 1 - x) & 3]) g.fillRect(W - 1 - x, y, 1, 1);
        }
      }
      g.restore();
    };
  }

  // ---------- 4. 核心場景手工重繪（仙俠山水美學全面升級）----------
  if (typeof FLOOR_ART !== 'undefined') Object.assign(FLOOR_ART, {
    // 桃溪河畔：月夜青綠遠山、連通兩岸的斜向透視石拱橋、唯美垂枝細柳、螢火溪岸
    river(g, R) {
      P.ditherGrad(g, 0, 106, ['#080f28', '#111e42', '#1d325c', '#2c4c70', '#3e6480']);
      P.stars(g, R, 64, 78, '#c8d8ff', '#fff0c4');
      P.moon(g, 256, 28, 11, '#faf4dc', '#d8e4ff', '#22365c');
      P.cloud(g, 26, 24, 62, 11, '#4c668c', '#30466a', '#1d2d4e');
      P.cloud(g, 144, 34, 54, 10, '#486086', '#2c4266', '#1c2c4a');
      // 三層青綠遠山＋山間霧帶
      P.peaks(g, R, 98, 34, '#243a5a', { lit: '#3e5e80', dark: '#182842', mist: '#6c90ac', mistH: 14, mistA: 0.38, count: 5, pavilion: true, pavLight: '#ffe088' });
      P.peaks(g, R, 104, 22, '#1a3242', { lit: '#2e5262', dark: '#10202e', mist: '#5a8090', mistH: 10, mistA: 0.32, count: 6, trees: true });
      // 對岸樹林與石階小路（與石橋彼端相連！）
      g.fillStyle = '#132824'; g.fillRect(0, 102, 320, 12);
      for (let x = 0; x < 320; x += 5) {
        if (x > 192 && x < 216) continue; // 留出對岸橋頭小徑缺口
        const th = 4 + Math.floor(R() * 7);
        g.fillStyle = x % 10 === 0 ? '#1e3e34' : '#142e28';
        g.fillRect(x, 104 - th, 5, th);
      }
      // 對岸岸緣與連往遠方的石徑
      g.fillStyle = '#244032'; g.fillRect(0, 109, 320, 4);
      g.fillStyle = '#6c685e'; g.fillRect(196, 106, 16, 7);
      g.fillStyle = '#8c8678'; g.fillRect(198, 107, 12, 5);
      // 月光溪水與倒影（月影映在橋洞左側水面）
      P.water(g, R, 112, 152, '#22486c', '#10243c', 152, '#f2ecc8');
      // 河岸草坡（先畫近岸地面，再把透視石橋穩穩落在兩岸之間）
      P.ground(g, 150, '#22422c', '#325a38', R, 110);
      // 岸邊淺水交界波紋
      g.fillStyle = '#1a362a'; g.fillRect(0, 150, 320, 2);
      for (let x = 8; x < 210; x += 14) { g.fillStyle = '#5c8cb0'; g.fillRect(x, 149, 6, 1); }

      // —— 斜向透視石拱橋（從對岸 x=204,y=111 跨過河面連通至近岸 x=254,y=154）——
      const steps = 64;
      const bX = (t) => 204 + t * 50;                     // 中心線由遠到近向右前延伸
      const bW = (t) => 10 + t * 24;                      // 橋面寬度透視：遠 10px → 近 34px
      const bBaseY = (t) => 111 + t * 43;                 // 水面投影線：對岸 111 → 近岸 154
      const bDeckY = (t) => bBaseY(t) - Math.sin(t * Math.PI) * 11; // 優雅微拱弧度
      // 1. 橋身水面倒影（幽暗弧影＋微光）
      g.save(); g.globalAlpha = 0.28; g.fillStyle = '#081220';
      for (let i = 4; i < steps - 4; i++) {
        const t = i / steps, cx = bX(t), hw = bW(t) * 0.52, by = bBaseY(t);
        if (by < 149) g.fillRect(Math.round(cx - hw - 4), Math.round(by + 1), Math.round(hw * 2 + 6), 3);
      }
      g.restore();
      // 2. 橋側石牆與拱洞（從左側可見石橋立面與拱洞透水）
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = bX(t), hw = bW(t) / 2, dy = bDeckY(t), by = bBaseY(t);
        const lx = Math.round(cx - hw), rx = Math.round(cx + hw);
        const archOpen = Math.sin(t * Math.PI);
        const sideH = Math.max(2, Math.round((by - dy) * (1 - archOpen * 0.55) + 3 + t * 3));
        // 拱腹側壁（左側面較暗，展現石拱厚度）
        if (t > 0.08 && t < 0.92) {
          g.fillStyle = '#4a4642';
          g.fillRect(lx - 2, Math.round(dy), Math.round(hw * 0.55) + 2, sideH);
          g.fillStyle = '#2e2c2a';
          g.fillRect(lx - 2, Math.round(dy + sideH - 1), Math.round(hw * 0.55) + 2, 2);
        }
        // 遠岸與近岸石墩橋台
        if (t <= 0.14 || t >= 0.86) {
          g.fillStyle = '#5c5650';
          g.fillRect(lx - 2, Math.round(dy), Math.round(hw * 2 + 4), Math.max(3, Math.round(by - dy + 3)));
          g.fillStyle = '#3c3834';
          g.fillRect(lx - 2, Math.round(by + 1), Math.round(hw * 2 + 4), 2);
        }
      }
      // 3. 橋面青石階梯（從遠到近逐階鋪設，連接對岸與近岸小路）
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = bX(t), hw = bW(t) / 2, dy = Math.round(bDeckY(t));
        const lx = Math.round(cx - hw), w = Math.round(hw * 2);
        const isStep = (i % Math.max(2, Math.round(2 + t * 3))) === 0;
        const deckCol = P.mix('#827c72', '#a89f90', t);
        g.fillStyle = isStep ? P.shade(deckCol, -0.22) : deckCol;
        g.fillRect(lx, dy, w, 2);
        if (!isStep && (i % 2 === 0)) {
          g.fillStyle = P.shade(deckCol, 0.14);
          g.fillRect(lx + 2, dy, Math.max(2, w - 4), 1);
        }
        // 兩側石欄扶手（隨透視升高加粗）
        const rh = Math.round(4 + t * 5);
        g.fillStyle = P.mix('#68625a', '#968c7e', t);
        g.fillRect(lx - 1, dy - rh, 2, 2);
        g.fillRect(lx + w - 1, dy - rh, 2, 2);
        g.fillStyle = P.mix('#9e9688', '#ccc2b2', t);
        g.fillRect(lx - 1, dy - rh, 2, 1);
        g.fillRect(lx + w - 1, dy - rh, 2, 1);
        // 欄杆望柱
        if (i === 0 || i === 18 || i === 36 || i === 52 || i === steps) {
          const pw = t > 0.65 ? 3 : 2;
          const postC = P.mix('#787268', '#b8ae9e', t);
          g.fillStyle = '#3c3834';
          g.fillRect(lx - 1, dy - rh - 1, pw + 1, rh + 2);
          g.fillRect(lx + w - pw + 1, dy - rh - 1, pw + 1, rh + 2);
          g.fillStyle = postC;
          g.fillRect(lx - 1, dy - rh - 2, pw, rh + 2);
          g.fillRect(lx + w - pw + 1, dy - rh - 2, pw, rh + 2);
          g.fillStyle = '#e0d8c8';
          g.fillRect(lx - 1, dy - rh - 2, pw, 1);
          g.fillRect(lx + w - pw + 1, dy - rh - 2, pw, 1);
        }
      }
      // 4. 橋頭暖燈（對岸遠處一對小燈、近岸橋頭一對明亮宮燈＋水面暖倒影）
      P.lantern(g, 198, 105, '#e86a38', true);
      P.lantern(g, 211, 105, '#e86a38', true);
      P.lantern(g, 236, 141, '#eb4c2e', true);
      P.lantern(g, 273, 141, '#eb4c2e', true);
      // 燈火微光映在水面
      P.ditherGlow(g, 204, 118, 10, '#ffb458', 0.25);
      P.ditherGlow(g, 224, 142, 12, '#ffa850', 0.22);
      // 5. 近岸接橋青石步道（自然向左延伸進戰鬥區草地）
      for (let i = 0; i < 7; i++) {
        const sx = 248 - i * 26 + (i % 2) * 3, sy = 158 + Math.round(Math.sin(i * 0.9) * 4);
        g.fillStyle = '#4e5850'; g.fillRect(sx - 1, sy, 15, 4);
        g.fillStyle = '#7c867c'; g.fillRect(sx, sy, 13, 3);
        g.fillStyle = '#a4aea2'; g.fillRect(sx + 1, sy, 9, 1);
      }
      // 草叢、蘆葦、溪畔巨石與唯美垂枝細柳
      BGX.grass(g, R, 152, 178, '#3f7644', 90);
      BGX.reeds(g, R, 72, 176, 153, '#426e40');
      BGX.reeds(g, R, 286, 318, 154, '#365a36');
      P.willow(g, R, 24, 154, 72);
      // 柳梢輕拂水面的漣漪
      g.fillStyle = '#8cc0d8'; g.fillRect(46, 144, 7, 1); g.fillRect(58, 146, 5, 1);
      P.rock(g, 14, 166, 22, 10, '#3a4a44');
      P.rock(g, 304, 166, 26, 12, '#364642');
      return {
        L: [
          { x: 198, y: 105, c: '#ffb868', r: 8 },
          { x: 236, y: 141, c: '#ffb868', r: 12 },
          { x: 273, y: 141, c: '#ffb868', r: 12 },
        ],
        fx: ['fireflies'],
      };
    },

    // 桃溪夜市：遠山黛影、古鎮飛簷燈火、暖紅燈籠長街、繁華市攤、青石板夜市
    market(g, R) {
      P.ditherGrad(g, 0, 106, ['#0d102a', '#1c183c', '#30224a', '#4a2e4e']);
      P.stars(g, R, 38, 56, '#d8d0ff', '#ffe4a8');
      P.moon(g, 278, 22, 8, '#faf2d8', '#ffd8a8', '#2a2042');
      P.peaks(g, R, 98, 26, '#1c1834', { lit: '#2e284c', dark: '#121024', mist: '#5a3e5e', mistH: 10, mistA: 0.25, count: 4 });
      P.houses(g, R, 108, '#1e162a', '#e8a448');
      P.houses(g, R, 118, '#2c1e30', '#ffc460');
      P.ground(g, 120, '#4e3e38', '#604e46', R, 120, 'stone');
      // 燈籠光暈映在青石板上
      P.ditherGlow(g, 52, 140, 26, '#ff9848', 0.2);
      P.ditherGlow(g, 160, 138, 28, '#ffa850', 0.2);
      P.ditherGlow(g, 268, 140, 26, '#ff9848', 0.2);
      const L = [
        ...BGX.lanternString(g, -6, 326, 26, 15, ['#e8422e', '#f4a836']),
        ...BGX.lanternString(g, 18, 302, 48, 11, ['#f4a836', '#e8422e']),
      ];
      BGX.stall(g, 50, 134, '#bc3a2a', '#ecdcb6');
      BGX.stall(g, 160, 130, '#3a6a9e', '#e4cca0');
      BGX.stall(g, 272, 134, '#46864c', '#ecdcb6');
      return { L, fx: ['lights'] };
    },

    // 客棧前院・比武擂台：晨曦青綠山水、飛簷二層雲來客棧門面、石板武場、彩旗圍觀群眾
    arena(g, R) {
      P.ditherGrad(g, 0, 96, ['#5a92cc', '#7eb4e0', '#b4d6ea', '#e8dfca', '#f6e2bc']);
      P.ditherGlow(g, 270, 26, 26, '#fff4c8', 0.52);
      BGX.disc(g, 270, 26, 9, '#fff9de');
      P.cloud(g, 22, 18, 58, 12, '#ffffff', '#edf4fa', '#c8d8e6');
      P.cloud(g, 186, 22, 50, 10, '#fffdf4', '#f0ece0', '#d0d8e2');
      // 遠處青綠仙山與桃溪鎮屋簷
      P.peaks(g, R, 94, 34, '#7098ae', { lit: '#94bcd0', dark: '#547a92', mist: '#e8e4d4', mistH: 14, mistA: 0.45, count: 5, pavilion: true });
      P.peaks(g, R, 98, 20, '#5a8078', { lit: '#7aa294', dark: '#42645c', mist: '#dce0d0', mistH: 8, mistA: 0.35, count: 6, trees: true });
      P.houses(g, R, 104, '#8a7a6a', null);
      // 雲來客棧氣派二層門樓
      // 二樓閣樓
      g.fillStyle = '#c8a678'; g.fillRect(92, 34, 136, 18);
      g.fillStyle = '#8a5838'; for (let x = 92; x <= 228; x += 22) g.fillRect(x, 34, 2, 18);
      for (const wx of [104, 194]) {
        g.fillStyle = '#4a2c1a'; g.fillRect(wx, 38, 22, 10);
        g.fillStyle = '#f2e4c2'; g.fillRect(wx + 1, 39, 20, 8);
        g.fillStyle = '#6a4228'; g.fillRect(wx + 10, 39, 2, 8); g.fillRect(wx + 1, 43, 20, 1);
      }
      // 二樓飛簷黛瓦頂
      for (let k = 0; k < 10; k++) {
        const cw = 166 - k * 4;
        g.fillStyle = k === 9 ? '#d8aa4a' : k < 2 ? '#2e2426' : '#4a3c3e';
        g.fillRect(160 - (cw >> 1), 35 - k, cw, 1);
        if (k >= 2 && k < 9) {
          g.fillStyle = '#685658';
          for (let vx = 160 - (cw >> 1) + 3; vx < 160 + (cw >> 1) - 2; vx += 5) g.fillRect(vx, 35 - k, 1, 1);
        }
      }
      for (const s of [-1, 1]) {
        g.fillStyle = '#4a3c3e'; g.fillRect(160 + s * 84 - (s > 0 ? 1 : 3), 31, 5, 3);
        g.fillStyle = '#d8aa4a'; g.fillRect(160 + s * 86 - (s > 0 ? 0 : 2), 29, 3, 2);
      }
      // 一樓門面
      g.fillStyle = '#dec092'; g.fillRect(68, 54, 184, 54);
      g.fillStyle = '#b49266'; g.fillRect(68, 54, 184, 3);
      for (let x = 70; x <= 250; x += 22) { g.fillStyle = '#8e2c22'; g.fillRect(x, 54, 3, 54); g.fillStyle = '#be4434'; g.fillRect(x, 54, 1, 54); }
      // 一樓飛簷
      for (let k = 0; k < 7; k++) {
        const cw = 216 - k * 4;
        g.fillStyle = k < 2 ? '#342624' : '#523e3a';
        g.fillRect(160 - (cw >> 1), 54 - k, cw, 1);
      }
      for (const s of [-1, 1]) { g.fillStyle = '#523e3a'; g.fillRect(160 + s * 109 - (s > 0 ? 1 : 3), 50, 5, 3); }
      // 金字匾額「雲來客棧」
      g.fillStyle = '#24140c'; g.fillRect(132, 39, 56, 14);
      g.fillStyle = '#e8be50'; g.fillRect(133, 40, 54, 1); g.fillRect(133, 51, 54, 1); g.fillRect(133, 40, 1, 12); g.fillRect(186, 40, 1, 12);
      for (let i = 0; i < 4; i++) {
        const cx = 139 + i * 11;
        g.fillStyle = '#f8d872'; g.fillRect(cx, 43, 7, 6);
        g.fillStyle = '#24140c'; g.fillRect(cx + 2, 45, 3, 2);
      }
      // 朱漆大門與雕花窗
      g.fillStyle = '#2e1810'; g.fillRect(138, 69, 44, 39);
      g.fillStyle = '#6c241c'; g.fillRect(140, 71, 19, 37); g.fillRect(161, 71, 19, 37);
      g.fillStyle = '#e8be50'; g.fillRect(156, 88, 2, 2); g.fillRect(162, 88, 2, 2);
      for (const wx of [86, 206]) {
        g.fillStyle = '#5a3420'; g.fillRect(wx, 66, 28, 20);
        g.fillStyle = '#f6e8c8'; g.fillRect(wx + 2, 68, 24, 16);
        g.fillStyle = '#6e4228'; g.fillRect(wx + 13, 68, 2, 16); g.fillRect(wx + 2, 75, 24, 2);
      }
      P.lantern(g, 124, 62, '#e23a2a', true);
      P.lantern(g, 196, 62, '#e23a2a', true);
      // 門前石階與石板武場
      g.fillStyle = '#9a8e7c'; g.fillRect(130, 104, 60, 4);
      g.fillStyle = '#c8bca6'; g.fillRect(130, 104, 60, 1);
      P.ground(g, 108, '#b8a890', '#a0907a', R, 110, 'stone');
      // 擂台邊框與旗幟
      BGX.banner(g, 18, 66, 12, 36, '#c83a2a');
      BGX.banner(g, 302, 66, 12, 36, '#386aa4');
      const crowd = ['#5a4a6e', '#7c4838', '#3c624e', '#6e5c3a', '#485072'];
      for (let i = 0; i < 9; i++) {
        const x = i < 5 ? 7 + i * 11 : 262 + (i - 5) * 13, y = 117 + (i % 2) * 4, c = crowd[i % crowd.length];
        g.fillStyle = 'rgba(20,12,8,0.3)'; g.fillRect(x - 3, y, 7, 2);
        g.fillStyle = c; g.fillRect(x - 3, y - 11, 7, 11);
        g.fillStyle = P.shade(c, 0.2); g.fillRect(x - 3, y - 11, 2, 10);
        g.fillStyle = '#ecc49c'; g.fillRect(x - 2, y - 16, 5, 5);
        g.fillStyle = '#282030'; g.fillRect(x - 2, y - 17, 5, 2);
      }
      return { L: [{ x: 124, y: 62, c: '#ffb868', r: 8 }, { x: 196, y: 62, c: '#ffb868', r: 8 }], fx: ['petals'] };
    },

    // 狐仙古林・林口：月映遠山、古林松柏、朱漆山門牌坊、石燈籠青苔古道
    f1(g, R) {
      P.ditherGrad(g, 0, 126, ['#08112c', '#122248', '#1d365c', '#2a4a68']);
      P.stars(g, R, 56, 74, '#cce0ff');
      P.moon(g, 266, 28, 12, '#faf4dc', '#d8e8ff', '#1c3054');
      P.peaks(g, R, 116, 36, '#1a2e48', { lit: '#2e4a6a', dark: '#101e34', mist: '#688ea8', mistH: 14, mistA: 0.35, count: 5 });
      for (let i = 0; i < 6; i++) P.pine(g, 18 + i * 56 + (R() - 0.5) * 20, 122, 34 + R() * 18, '#143028');
      for (const [x, h] of [[38, 52], [96, 46], [228, 48], [286, 54]]) P.tree(g, R, x, 126, h, '#2c1e16', '#163628', '#24523a');
      P.mistBand(g, 108, 128, '#90b8c0', 0.34, true);
      P.ground(g, 126, '#1c3228', '#284434', R, 130);
      // 透視青石古道
      for (let y = 126; y < 180; y++) {
        const t = (y - 126) / 54;
        const w = 18 + t * 92;
        g.fillStyle = P.mix('#364844', '#506458', t);
        g.fillRect(Math.round(160 - w / 2), y, Math.round(w), 1);
        if (y % Math.max(4, Math.round(4 + t * 5)) === 0) {
          g.fillStyle = '#24322e';
          g.fillRect(Math.round(160 - w / 2), y, Math.round(w), 1);
        }
      }
      P.archway(g, 160, 130, 66, 50, '#be342a', '#262432');
      const L = [];
      for (const [x, y] of [[96, 140], [224, 140], [66, 162], [254, 162]]) {
        P.stoneLantern(g, x, y, '#8c948c');
        L.push({ x, y: y - 14, c: '#ffd478', r: 11 });
      }
      BGX.grass(g, R, 130, 178, '#2e583e', 75);
      P.frameBoughs(g, '#0c1c18', '#1c3830');
      return { L, fx: ['lights', 'fireflies'] };
    },

    // 翠竹迷林：三層竹海景深＋月光斜灑林間＋柔和山嵐（徹底移除生硬灰色矩形）
    f2(g, R) {
      P.ditherGrad(g, 0, 152, ['#0a1c18', '#143028', '#224c3e', '#3a6e58']);
      // 遠山竹霧
      P.peaks(g, R, 132, 34, '#1b3e34', { lit: '#2d5c4c', dark: '#102822', mist: '#8cc2b0', mistH: 18, mistA: 0.34, count: 4 });
      // 遠景細竹（朦朧青灰）
      for (let i = 0; i < 24; i++) P.bamboo(g, R, R() * 320, 148, 135 + R() * 25, '#244c3c', 2);
      // 斜灑月光光柱（抖動透光）
      g.save(); g.fillStyle = '#d4f6e4';
      for (const sx of [68, 174, 256]) {
        for (let y = 0; y < 156; y++) {
          const cx = sx + y * 0.24, row = BAYER4[y & 3];
          g.globalAlpha = 0.12 * (1 - y / 180);
          for (let dx = -12; dx <= 12; dx++) {
            const d = (1 - Math.abs(dx) / 13) * 8;
            const px = Math.round(cx + dx);
            if (px >= 0 && px < 320 && d > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      P.mistBand(g, 92, 152, '#b6e0d0', 0.32, true);
      // 中景翠竹
      for (let i = 0; i < 16; i++) P.bamboo(g, R, R() * 320, 156, 156, '#36744c', 3);
      P.ground(g, 148, '#1a3024', '#2a4c36', R, 120);
      // 地面飄落竹葉
      for (let i = 0; i < 36; i++) {
        g.fillStyle = i % 2 ? '#508c5c' : '#3a6a44';
        g.fillRect(Math.floor(R() * 316), 150 + Math.floor(R() * 26), 3, 1);
      }
      // 前景左右兩側粗竹框景（不擋中央戰鬥區）
      for (const bx of [8, 22, 294, 308]) P.bamboo(g, R, bx, 180, 180, '#4c945c', 4);
      P.mistBand(g, 118, 158, '#c0e8d4', 0.22, 'bell');
      P.frameBoughs(g, '#143222', '#2a5a3a');
      return { L: [], fx: ['fogHeavy', 'fireflies'] };
    },

    // 幽泉溪谷：月照峽谷峰巒、幽藍流泉倒影、發光靈花與青苔山岩
    f3(g, R) {
      P.ditherGrad(g, 0, 130, ['#08102c', '#122048', '#203664', '#304e7a']);
      P.stars(g, R, 56, 72, '#cce0ff');
      P.moon(g, 160, 28, 10, '#f4f6fc', '#b8dcff', '#1e345c');
      P.peaks(g, R, 130, 38, '#1a2c48', { lit: '#324e74', dark: '#101c32', mist: '#7ca4cc', mistH: 14, mistA: 0.36, count: 5 });
      // 兩側峽谷石壁（層次肌理）
      for (let y = 26; y < 142; y++) {
        const wl = Math.round(64 - (y - 26) * 0.16 + Math.sin(y * 0.11) * 6);
        const wr = Math.round(64 - (y - 26) * 0.16 + Math.cos(y * 0.13) * 6);
        g.fillStyle = '#141e2e'; g.fillRect(0, y, wl, 1); g.fillRect(320 - wr, y, wr, 1);
        g.fillStyle = '#2a3c56'; g.fillRect(wl - 3, y, 3, 1); g.fillRect(320 - wr, y, 3, 1);
      }
      P.ground(g, 130, '#182838', '#24384c', R, 110);
      // 蜿蜒靈泉溪流
      for (let y = 128; y < 180; y++) {
        const t = (y - 128) / 52;
        const cx = 160 + Math.sin(y * 0.11) * 26, w = 12 + t * 56;
        g.fillStyle = P.mix('#26527e', '#143050', t);
        g.fillRect(Math.round(cx - w / 2), y, Math.round(w), 1);
        if (y % 3 === 0) { g.fillStyle = '#7ec4f4'; g.fillRect(Math.round(cx - w * 0.2), y, Math.round(w * 0.35), 1); }
      }
      P.rock(g, 104, 160, 22, 12, '#2e3c4e'); P.rock(g, 232, 166, 26, 14, '#2e3c4e'); P.rock(g, 58, 146, 18, 10, '#2a384a');
      BGX.flowers(g, R, 0, 320, 134, 178, '#9ec4ff', 42);
      P.pine(g, 20, 118, 38, '#162c34'); P.pine(g, 300, 118, 40, '#162c34');
      return { L: [{ x: 160, y: 152, c: '#70b8ff', r: 18 }], fx: ['wispsBlue', 'fireflies'] };
    },

    // 月下狐祠：大圓明月薄雲掩映、層巒遠山、古樸狐仙石祠、滿坡彼岸花海
    f4(g, R) {
      P.ditherGrad(g, 0, 126, ['#0c102c', '#1a204a', '#2e3468', '#4a4a7c']);
      P.stars(g, R, 52, 74, '#dce0ff');
      P.moon(g, 160, 56, 32, '#faf5e4', '#e8e0ff', '#2e3464');
      P.cloud(g, 28, 42, 62, 12, '#626498', '#424678', '#2a2e58');
      P.cloud(g, 224, 52, 66, 13, '#626498', '#424678', '#2a2e58');
      P.peaks(g, R, 124, 30, '#222648', { lit: '#3e4272', dark: '#141630', mist: '#868cb8', mistH: 14, mistA: 0.36, count: 5, trees: true });
      P.ground(g, 126, '#1e283c', '#2c3a52', R, 110);
      for (const [x, y] of [[24, 144], [116, 138], [186, 140], [296, 146]]) BGX.foxShrine(g, x, y, '#d2cec6');
      for (let i = 0; i < 46; i++) BGX.lily(g, R() * 320, 146 + R() * 32, R() < 0.72 ? '#f4f4fc' : '#e44248');
      P.frameRocks(g, '#101424', '#2a3250');
      return { L: [{ x: 160, y: 56, c: '#f6f0dc', r: 22 }], fx: ['petals'] };
    },

    // 青丘祭壇：紫霄星河、遠峰浮雲、古韻石壇、盤根紅綢靈樹
    f5(g, R) {
      P.ditherGrad(g, 0, 138, ['#100824', '#221444', '#3a2260', '#543474']);
      P.milkyWay(g, R, 10, 88, 290, 14, 24, '#6a4ca4', '#e8d8ff');
      P.stars(g, R, 110, 116, '#e8d8ff', '#ffe8c0');
      P.peaks(g, R, 134, 28, '#201438', { lit: '#3e2a62', dark: '#120a24', mist: '#8e6eb4', mistH: 14, mistA: 0.35, count: 5 });
      P.cloudSea(g, R, 140, 16, '#644888', '#3c285a', '#201438');
      // 透視圓石祭壇廣場
      P.ground(g, 140, '#2a223c', '#3c3252', R, 90, 'stone');
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2;
        const px = Math.round(160 + Math.cos(a) * 72), py = Math.round(148 + Math.sin(a) * 8);
        P.pillar(g, px, py, 6, 18, '#6e6884');
      }
      BGX.altar(g, 160, 160, '#868098');
      const L = BGX.sacredTree(g, R, 272, 152);
      L.push({ x: 160, y: 126, c: '#ffe088', r: 14 });
      return { L, fx: ['lights', 'sparkles', 'petals'] };
    },

    // 孤峰劍冢・雪坡：險峻雪峰層巒（取代長條柱狀圖）、流雲、蒼松、雪地殘劍陣
    j1(g, R) {
      P.ditherGrad(g, 0, 122, ['#0a1024', '#162442', '#263c5e', '#405a7a']);
      P.stars(g, R, 55, 70, '#d0e2ff');
      P.moon(g, 258, 28, 11, '#f4f6fc', '#c8dcff', '#283e60');
      P.cloud(g, 34, 34, 62, 12, '#8098b8', '#526a8a', '#324868');
      // 兩層巍峨雪山仙峰（尖峭岩峰＋覆雪山脊＋山間雲霧）
      P.peaks(g, R, 116, 52, '#5c7290', { lit: '#8ca4c2', dark: '#364864', snow: '#eef4fc', mist: '#a6bcd4', mistH: 16, mistA: 0.44, sharp: 1.55, count: 5 });
      P.peaks(g, R, 122, 28, '#28364e', { lit: '#465c7c', dark: '#162032', snow: '#d0dced', mist: '#8aa0bc', mistH: 10, mistA: 0.32, sharp: 1.35, count: 6, trees: true });
      P.ground(g, 124, '#cad4e2', '#aebcd0', R, 150);
      // 雪坡起伏陰影
      for (let i = 0; i < 5; i++) {
        const sx = 24 + i * 68, sy = 138 + (i % 2) * 14;
        g.fillStyle = '#9aaac0'; g.fillRect(sx, sy, 32, 2);
        g.fillStyle = '#e8f0fa'; g.fillRect(sx + 4, sy - 1, 24, 1);
      }
      // 錯落有致的古劍殘鋒
      for (let i = 0; i < 15; i++) {
        const sx = 14 + i * 21 + Math.round(R() * 6), sy = 140 + Math.round(R() * 34);
        P.sword(g, sx, sy, 13 + Math.round(R() * 12), i % 2 ? '#8c98aa' : '#78685c', Math.round((R() - 0.5) * 6));
      }
      P.pine(g, 26, 142, 46, '#1a3234');
      P.pine(g, 298, 138, 50, '#1a3234');
      P.frameRocks(g, '#202c3e', '#6c7e98');
      return { L: [], fx: ['fog'] };
    },

    // 孤峰劍冢・萬劍林：銀霧劍峽、遠山寒煙、層次遠近萬柄殘劍
    j2(g, R) {
      P.ditherGrad(g, 0, 124, ['#080c1c', '#121b32', '#1e2c48', '#304260']);
      P.stars(g, R, 46, 62, '#c8d8f8');
      P.peaks(g, R, 116, 42, '#223048', { lit: '#3c5070', dark: '#121a2c', snow: '#b8c8dc', mist: '#9ab0cc', mistH: 16, mistA: 0.44, sharp: 1.5, count: 5 });
      P.ground(g, 114, '#1a2232', '#28344a', R, 120);
      // 遠景薄霧殘劍林（淡藍灰）
      for (let i = 0; i < 36; i++) {
        P.sword(g, 6 + R() * 308, 116 + R() * 24, 9 + R() * 8, '#566680', Math.round((R() - 0.5) * 4));
      }
      P.mistBand(g, 92, 134, '#b8cce4', 0.34, 'bell');
      // 中景與近景古劍（錯落有致、角度各異、雪光劍脊）
      for (let i = 0; i < 38; i++) {
        const y = 132 + R() * 44;
        const h = Math.round(12 + (y - 130) * 0.25 + R() * 8);
        P.sword(g, 8 + R() * 304, y, h, i % 3 === 0 ? '#b8c4d6' : '#8c98ac', Math.round((R() - 0.5) * 8));
      }
      P.frameRocks(g, '#101622', '#3a4860');
      return { L: [], fx: ['fogHeavy', 'wispsBlue'] };
    },

    // 洗劍池：雪峰倒映寒潭、洗劍石碑、雪松巨岩、水中斷劍與月影
    j2b(g, R) {
      P.ditherGrad(g, 0, 118, ['#091022', '#14223e', '#243a5a', '#3e5878']);
      P.stars(g, R, 58, 72, '#d4e4ff');
      P.moon(g, 236, 26, 11, '#f4f6fc', '#c8e0ff', '#243a5a');
      P.peaks(g, R, 112, 48, '#5a708e', { lit: '#8aa4c4', dark: '#344662', snow: '#eef4fc', mist: '#9eb6d0', mistH: 14, mistA: 0.42, sharp: 1.5, count: 5 });
      P.peaks(g, R, 116, 24, '#24344c', { lit: '#405676', dark: '#141e30', snow: '#ccd8ea', mist: '#8298b6', mistH: 8, mistA: 0.3, count: 6, trees: true });
      P.ground(g, 116, '#c2ccdc', '#a4b2c6', R, 120);
      // 寒潭橢圓水面＋月光波紋
      for (let y = 128; y < 172; y++) {
        const t = (y - 150) / 22;
        const w = Math.round(134 * Math.sqrt(Math.max(0, 1 - t * t)));
        const col = P.mix('#26527a', '#102642', (y - 128) / 44);
        g.fillStyle = col; g.fillRect(160 - w, y, w * 2, 1);
        g.fillStyle = '#7894b2'; g.fillRect(160 - w, y, 2, 1); g.fillRect(160 + w - 2, y, 2, 1);
        if (y % 4 === 0) {
          g.fillStyle = '#487ea8';
          g.fillRect(160 - Math.round(w * 0.6), y, Math.round(w * 0.35), 1);
        }
      }
      // 月影倒映在池面
      for (let k = 0; k < 8; k++) {
        const rw = Math.max(4, 16 - k * 1.4);
        g.fillStyle = '#dceaff';
        g.fillRect(Math.round(226 - rw / 2 + Math.sin(k * 1.4) * 3), 133 + k * 4, Math.round(rw), 1);
      }
      // 池畔洗劍古碑
      g.fillStyle = '#5c6472'; g.fillRect(148, 100, 24, 28);
      g.fillStyle = '#9aa2b0'; g.fillRect(149, 101, 21, 26);
      g.fillStyle = '#dce4f0'; g.fillRect(148, 99, 24, 2); // 碑頂積雪
      g.fillStyle = '#4a5260'; g.fillRect(156, 106, 8, 15);
      // 水中斷劍
      for (let i = 0; i < 12; i++) P.sword(g, 64 + Math.round(R() * 190), 144 + Math.round(R() * 20), 6 + Math.round(R() * 9), i % 2 ? '#98a6b8' : '#707c8e', Math.round((R() - 0.5) * 4));
      P.rock(g, 32, 152, 42, 22, '#68748a');
      P.rock(g, 290, 148, 44, 24, '#5a667c');
      P.pine(g, 18, 130, 48, '#183032');
      P.pine(g, 304, 126, 52, '#183032');
      return { L: [{ x: 226, y: 148, c: '#a8d0ff', r: 18 }], fx: ['fog', 'wispsBlue'] };
    },

    // 孤峰絕頂：星月雲海、雲中遠峰、峭壁絕頂、巍峨通天巨劍
    j3(g, R) {
      P.ditherGrad(g, 0, 134, ['#080c1c', '#141e3c', '#24365c', '#3c547c']);
      P.stars(g, R, 76, 98, '#d4e2ff', '#fff0c8');
      P.moon(g, 66, 32, 14, '#f8f6e8', '#c8dcff', '#223256');
      // 雲海之上探出的遠峰剪影
      P.peaks(g, R, 130, 38, '#2a3c5c', { lit: '#48628a', dark: '#1a2842', snow: '#d0deef', mist: '#b8cae0', mistH: 14, mistA: 0.5, sharp: 1.6, count: 4 });
      // 翻湧雲海（非重疊圓圈）
      P.cloudSea(g, R, 136, 34, '#e4ecf6', '#a4b6d0', '#5a6e92');
      P.cloudSea(g, R, 154, 28, '#ccd8ea', '#8296b8', '#425478');
      // 左側絕頂險崖（加入岩理裂紋與懸崖雪松）
      for (let y = 128; y < 180; y++) {
        const t = (y - 128) / 52;
        const w = Math.round(208 - t * 38 + Math.sin(y * 0.25) * 4);
        g.fillStyle = P.mix('#464e62', '#1c202c', t);
        g.fillRect(0, y, w, 1);
        g.fillStyle = '#78849e'; g.fillRect(w - 3, y, 2, 1);
        g.fillStyle = '#141822'; g.fillRect(w - 1, y, 2, 1);
      }
      g.fillStyle = '#b4c2d8'; g.fillRect(0, 128, 206, 2);
      g.fillStyle = '#e8f0fa'; g.fillRect(0, 128, 198, 1);
      for (let i = 0; i < 18; i++) {
        g.fillStyle = i % 2 ? '#2c3242' : '#5c667e';
        g.fillRect(Math.floor(R() * 170), 134 + Math.floor(R() * 40), 6 + Math.floor(R() * 14), 1);
      }
      // 通天巨劍遺跡
      P.ditherGlow(g, 126, 80, 34, '#a8d4ff', 0.34);
      g.fillStyle = '#d8e4f2'; g.fillRect(120, 40, 6, 90);
      g.fillStyle = '#f8fcff'; g.fillRect(120, 40, 2, 90);
      g.fillStyle = '#8494ac'; g.fillRect(126, 40, 6, 90);
      g.fillStyle = '#526074'; g.fillRect(131, 40, 1, 90);
      // 劍脊銘文
      for (let sy = 50; sy < 118; sy += 8) { g.fillStyle = '#80d0ff'; g.fillRect(125, sy, 2, 3); }
      // 雕花劍格與劍柄
      g.fillStyle = '#7c623a'; g.fillRect(104, 36, 44, 6);
      g.fillStyle = '#e8c468'; g.fillRect(106, 36, 40, 2); g.fillRect(123, 35, 6, 8);
      g.fillStyle = '#48301e'; g.fillRect(122, 14, 8, 22);
      g.fillStyle = '#d8b058'; for (let hy = 17; hy < 34; hy += 4) g.fillRect(122, hy, 8, 1);
      BGX.disc(g, 126, 12, 5, '#e0b858'); BGX.disc(g, 125, 11, 2, '#fff4c0');
      P.pine(g, 20, 134, 36, '#1a2e34');
      return { L: [{ x: 126, y: 80, c: '#b8dcff', r: 24 }], fx: ['sparkles'] };
    },

    // 流霞仙島・霞光海岸：錦霞夕天、遠處仙島山巒、流雲彩海、珠貝沙灘
    w1(g, R) {
      P.ditherGrad(g, 0, 102, ['#24143e', '#58285c', '#9c426e', '#d86e82', '#f6a892']);
      P.stars(g, R, 34, 44, '#ffe0f0');
      P.moon(g, 70, 28, 10, '#fff6e8', '#ffd4dc', '#6c3464');
      P.cloud(g, 18, 42, 68, 12, '#ffd8c8', '#f298a8', '#984870');
      P.cloud(g, 168, 34, 78, 13, '#ffe0c4', '#f6a89c', '#a85272');
      P.cloud(g, 246, 58, 56, 10, '#ffd8b8', '#ea9294', '#8e446c');
      // 遠海仙島山巒
      P.peaks(g, R, 102, 26, '#7a3c68', { lit: '#be6a84', dark: '#4a2248', mist: '#f4a89c', mistH: 10, mistA: 0.42, count: 4, pavilion: true, pavLight: '#fff0b0' });
      // 流霞碧海與月光倒影
      P.water(g, R, 102, 130, '#b85c86', '#6c3464', 70, '#ffe8d8');
      // 浪花岸緣
      for (let x = 0; x < 320; x += 3) {
        const wy = 128 + Math.round(Math.sin(x * 0.12) * 1.5);
        g.fillStyle = '#fff0ea'; g.fillRect(x, wy, 3, 1);
      }
      P.ground(g, 130, '#ecc2a2', '#d8a084', R, 120);
      for (let i = 0; i < 6; i++) XGX.shell(g, 24 + R() * 272, 152 + R() * 24, 8 + R() * 6, i % 2 ? '#ffd8e4' : '#f8ead0');
      P.rock(g, 38, 142, 32, 18, '#9a687e');
      P.rock(g, 284, 146, 38, 22, '#8a5a74');
      XGX.shell(g, 160, 150, 28, '#ffc4d4');
      return { L: [{ x: 160, y: 140, c: '#ffb8d4', r: 16 }, { x: 70, y: 28, c: '#ffe8f0', r: 18 }], fx: ['sparkles', 'petals'] };
    },

    // 蟠桃仙林（桃花林）：晚霞仙山、遠處花海山丘、落花繽紛的桃花陣與花瓣林間小徑
    w2(g, R) {
      P.ditherGrad(g, 0, 116, ['#221238', '#4c2254', '#863c6e', '#c86a88', '#ec9ca8']);
      P.stars(g, R, 36, 56, '#ffe8f4');
      P.cloud(g, 34, 24, 62, 10, '#ffe4ec', '#f0a4bc', '#9a4c74');
      P.cloud(g, 206, 20, 68, 11, '#ffe4ec', '#f0a4bc', '#9a4c74');
      // 遠處仙山與霧中桃林山坡
      P.peaks(g, R, 112, 34, '#5e325e', { lit: '#9e587c', dark: '#381c42', mist: '#f6c4d4', mistH: 14, mistA: 0.44, count: 5 });
      P.cloudSea(g, R, 118, 14, '#fce4ec', '#e2aec2', '#9c6886');
      // 遠景粉霧花樹剪影（讓整片林子層層疊疊延伸向深處）
      for (let i = 0; i < 9; i++) {
        const bx = 14 + i * 36 + (R() - 0.5) * 14, by = 122 + (i % 2) * 3;
        BGX.disc(g, bx, by - 10, 12, '#be688c');
        BGX.disc(g, bx - 2, by - 12, 8, '#e89cb8');
      }
      P.ground(g, 122, '#4a7a42', '#689c58', R, 120);
      // 蜿蜒落花小徑（鋪滿粉色花瓣的幽徑）
      for (let y = 124; y < 180; y++) {
        const t = (y - 124) / 56;
        const cx = 160 + Math.sin(t * 3.2) * 20, w = 14 + t * 58;
        g.fillStyle = P.mix('#8e7a6c', '#b89e8c', t);
        g.fillRect(Math.round(cx - w / 2), y, Math.round(w), 1);
        // 小徑邊緣堆積的厚厚落櫻花瓣
        if (y % 2 === 0) {
          g.fillStyle = '#ffc8dc';
          g.fillRect(Math.round(cx - w / 2 - 4), y, 5, 1);
          g.fillRect(Math.round(cx + w / 2 - 1), y, 5, 1);
        }
      }
      BGX.grass(g, R, 124, 178, '#7eb064', 75);
      // 地面大片飄落花瓣毯（樹根與草地間落英繽紛，層層粉白花瓣堆）
      const pCols = ['#fff4f8', '#ffc4dc', '#fa96be', '#ffe2ee', '#ffaece'];
      for (let i = 0; i < 190; i++) {
        const px = Math.floor(R() * 316), py = 125 + Math.floor(R() * 53);
        const col = pCols[i % pCols.length];
        g.fillStyle = col;
        if (i % 5 === 0) { g.fillRect(px, py, 3, 1); g.fillStyle = '#fff8fc'; g.fillRect(px + 1, py, 1, 1); }
        else g.fillRect(px, py, i % 2 ? 2 : 1, 1);
      }
      // 中景與前景五株仙桃古樹
      for (const [x, h] of [[22, 70], [82, 58], [242, 62], [302, 74]]) P.peachTree(g, R, x, 134 + (h % 8), h);
      P.peachTree(g, R, 160, 128, 86);
      // 樹根與石燈周圍積聚的粉白落花堆
      for (const rx of [22, 82, 160, 242, 302]) {
        for (let k = 0; k < 20; k++) {
          const px = Math.round(rx + (R() - 0.5) * 28), py = Math.round(132 + R() * 8);
          g.fillStyle = pCols[k % pCols.length];
          g.fillRect(px, py, k % 2 ? 3 : 2, 1);
        }
      }
      P.stoneLantern(g, 114, 160, '#dcd4cc');
      P.stoneLantern(g, 208, 160, '#dcd4cc');
      // —— 漫天飛舞的落花繽紛（隨風翩躚的桃花花瓣雨：細瓣＋立體翻飛雙色花瓣）——
      const drawPetal = (fx, fy, kind) => {
        if (fx < 1 || fx > 317 || fy < 1 || fy > 177) return;
        if (kind === 0) {
          // 翻飛大瓣（清晰辨識的粉白彎瓣）
          g.fillStyle = '#f88cb6'; g.fillRect(fx, fy, 2, 1); g.fillRect(fx + 1, fy + 1, 2, 1);
          g.fillStyle = '#fff4fa'; g.fillRect(fx + 1, fy, 1, 1);
        } else if (kind === 1) {
          // 斜飄小花瓣
          g.fillStyle = '#ffb8d4'; g.fillRect(fx, fy, 2, 1);
          g.fillStyle = '#fff8fc'; g.fillRect(fx, fy - 1, 1, 1);
        } else if (kind === 2) {
          // 柔和玫瑰粉瓣
          g.fillStyle = '#ffc8de'; g.fillRect(fx, fy, 2, 1);
          g.fillStyle = '#e878a4'; g.fillRect(fx + 1, fy + 1, 1, 1);
        } else {
          g.fillStyle = '#ffe8f2'; g.fillRect(fx, fy, 2, 1);
        }
      };
      // 三道隨風斜舞的落英流帶（從樹冠與空中一路飄落至草地）
      for (let s = 0; s < 3; s++) {
        const yOff = 14 + s * 44;
        for (let k = 0; k < 32; k++) {
          const u = k / 31;
          const fx = Math.round(u * 316 + (R() - 0.5) * 18);
          const fy = Math.round(yOff + u * 52 + Math.sin(u * 8 + s * 2.2) * 12 + (R() - 0.5) * 16);
          drawPetal(fx, fy, (k + s) % 4);
        }
      }
      // 額外錯落飄散的落花雨（空中、林間、小徑前）
      for (let i = 0; i < 64; i++) {
        const fx = Math.floor(R() * 316), fy = 6 + Math.floor(R() * 162);
        drawPetal(fx, fy, i % 4);
      }
      return { L: [{ x: 114, y: 146, c: '#ffd480', r: 12 }, { x: 208, y: 146, c: '#ffd480', r: 12 }], fx: ['petals', 'fireflies'] };
    },

    // 飛霞瀑：絕壁層岩、雲頂飛瀉金霞瀑布、霧鎖碧潭、鑿壁仙階、崖上桃松
    w2b(g, R) {
      P.ditherGrad(g, 0, 100, ['#26123c', '#5e285c', '#a84c74', '#ec8e96']);
      P.stars(g, R, 28, 42, '#ffe8f4');
      P.peaks(g, R, 94, 30, '#6c385e', { lit: '#b46682', dark: '#3e1e3e', mist: '#f8c4c8', mistH: 12, mistA: 0.42, count: 4 });
      P.cloud(g, 14, 16, 68, 11, '#ffe4dc', '#f4a8b4', '#a85878');
      P.cloud(g, 212, 14, 72, 11, '#ffe4dc', '#f4a8b4', '#a85878');
      // 瀑布底色只畫在瀑布區域 x=128..192（保留上方紫霞暮空）
      const wfCols = ['#ffd8be', '#f8ae9c', '#ee9490', '#fad0c6'];
      for (let y = 12; y < 152; y++) {
        const u = ((y - 12) / 140) * 3, idx = Math.min(2, Math.floor(u)), f = u - idx;
        const c0 = wfCols[idx], c1 = wfCols[idx + 1], row = BAYER4[y & 3], lv = f * 16;
        g.fillStyle = c0; g.fillRect(128, y, 64, 1);
        g.fillStyle = c1;
        for (let x = 128; x < 192; x++) if (lv > row[x & 3]) g.fillRect(x, y, 1, 1);
      }
      // 左右兩座層理險崖（不規則岩塊、明暗切面、懸岩支撐）
      const drawCliff = (x0, x1, isLeft) => {
        for (let x = x0; x < x1; x++) {
          const edge = isLeft ? (x1 - x) : (x - x0);
          const jag = Math.round(Math.sin(x * 0.13) * 4 + Math.cos(x * 0.27) * 2);
          const top = Math.round((isLeft ? 36 : 28) + jag + edge * 0.1);
          for (let y = top; y < 180; y++) {
            const ledge = Math.floor((y + Math.sin(x * 0.06) * 4) / 22);
            let col = ledge % 2 ? '#543648' : '#462c3e';
            if (edge < 5) col = '#845a6e';
            else if (edge < 11) col = '#6c465a';
            else if (y - top < 3) col = '#966c7c';
            g.fillStyle = col; g.fillRect(x, y, 1, 1);
          }
        }
      };
      drawCliff(0, 128, true);
      drawCliff(192, 320, false);
      // 岩壁橫裂紋與高光
      for (let i = 0; i < 38; i++) {
        const x = i < 19 ? 4 + R() * 108 : 202 + R() * 106, y = 50 + R() * 108;
        g.fillStyle = '#2e1a2a'; g.fillRect(x, y, 10 + R() * 16, 2);
        g.fillStyle = '#7e566a'; g.fillRect(x, y - 1, 8 + R() * 12, 1);
      }
      // 瀑布源頭雲霧與縱向流光水絲
      P.cloud(g, 118, 12, 84, 12, '#fff4ee', '#ffd0c4', '#d88890');
      g.fillStyle = '#d47872'; g.fillRect(128, 12, 2, 138); g.fillRect(190, 12, 2, 138);
      for (let i = 0; i < 86; i++) {
        const wx = 131 + Math.floor(R() * 58), wy = 14 + Math.floor(R() * 134), wh = 10 + Math.floor(R() * 28);
        g.fillStyle = i % 3 === 0 ? '#fff6ee' : i % 3 === 1 ? '#ffd8c4' : '#e68c84';
        g.fillRect(wx, wy, 1, wh);
      }
      // 潭水與雲霧水花
      for (let y = 142; y < 180; y++) {
        const t = (y - 161) / 19;
        const w = Math.round(78 * Math.sqrt(Math.max(0, 1 - t * t)));
        g.fillStyle = P.mix('#ec9ea4', '#9c526e', (y - 142) / 38);
        g.fillRect(160 - w, y, w * 2, 1);
        if (y % 3 === 0) { g.fillStyle = '#ffe8e8'; g.fillRect(160 - Math.round(w * 0.5), y, Math.round(w * 0.4), 1); }
      }
      P.cloud(g, 118, 146, 84, 14, '#fff8f6', '#ffe0e0', '#e6aeb4');
      // 鑿在右壁上的石階（連貫岩壁台基＋欄柱）
      for (let k = 0; k < 10; k++) {
        const sx = 200 + k * 11, sy = 172 - k * 13;
        g.fillStyle = '#301c28'; g.fillRect(sx - 1, sy + 4, 22, 12);
        g.fillStyle = '#8e727c'; g.fillRect(sx, sy + 2, 20, 3);
        g.fillStyle = '#e8dcd6'; g.fillRect(sx, sy, 20, 2);
        if (k % 2 === 0) { g.fillStyle = '#b49ea6'; g.fillRect(sx + 1, sy - 5, 1, 5); }
      }
      P.peachTree(g, R, 36, 62, 42);
      P.peachTree(g, R, 92, 54, 32);
      P.pine(g, 286, 52, 34, '#2a4242');
      return { L: [{ x: 160, y: 148, c: '#ffd4c8', r: 22 }], fx: ['petals', 'sparkles'] };
    },

    // 雲頂瑤池：星月仙山、雲海環抱、白玉瑤池重簷水榭、螢蓮碧波
    w3(g, R) {
      P.ditherGrad(g, 0, 128, ['#100a28', '#22184c', '#3c2a6c', '#62448a']);
      P.stars(g, R, 110, 102, '#f0e8ff', '#ffeec8');
      P.moon(g, 250, 32, 14, '#fffaf0', '#ffe4f8', '#3c2a6c');
      P.peaks(g, R, 124, 32, '#34245a', { lit: '#5e448a', dark: '#20143c', mist: '#d8c4ec', mistH: 14, mistA: 0.45, count: 5 });
      P.cloudSea(g, R, 128, 20, '#f4ecf8', '#d0c0e4', '#8e7ab0');
      // 白玉廣場
      P.ground(g, 132, '#dcd6e6', '#c2bad0', R, 80, 'stone');
      // 瑤池碧潭與亭影
      for (let y = 140; y < 176; y++) {
        const w = Math.max(20, 262 - Math.abs(y - 158) * 5), cx = 176;   // v58：池子往右延伸，蛟王從水裡起身
        g.fillStyle = P.mix('#8ac0ec', '#4a7ab4', (y - 140) / 36);
        g.fillRect(cx - (w >> 1), y, w, 1);
        g.fillStyle = '#f2eef8'; g.fillRect(cx - (w >> 1) - 2, y, 2, 1); g.fillRect(cx + (w >> 1), y, 2, 1);
        if (y % 4 === 0) { g.fillStyle = '#d4eeff'; g.fillRect(cx - Math.round(w * 0.25), y, Math.round(w * 0.5), 1); }
      }
      P.pavilion(g, 160, 134, '#ece8f4', '#6476aa');
      // 靈蓮
      for (const lx of [42, 74, 248, 282]) {
        g.fillStyle = '#2e6a5a'; g.fillRect(lx - 4, 165, 9, 2);
        P.ditherGlow(g, lx, 162, 10, '#80ffd8', 0.42);
        BGX.disc(g, lx, 162, 4, '#6adcc0'); BGX.disc(g, lx, 161, 2, '#f0fff8');
      }
      return { L: [{ x: 160, y: 156, c: '#a4d8ff', r: 22 }, { x: 42, y: 162, c: '#80ffd0', r: 8 }, { x: 282, y: 162, c: '#80ffd0', r: 8 }], fx: ['sparkles'] };
    },

    // 雲海天闕・登天雲階：金霞晴空、懸浮仙山、層疊雲海、白玉登天梯、朱紅南天門
    yq1(g, R) {
      P.ditherGrad(g, 0, 128, ['#3c72c8', '#689ce0', '#a4c8ee', '#e6d8c8', '#fae2b8']);
      P.ditherGlow(g, 72, 34, 38, '#fff2b8', 0.6);
      BGX.disc(g, 72, 34, 13, '#fffbe4');
      // 浮空仙峰剪影
      P.peaks(g, R, 126, 42, '#8ea4c8', { lit: '#d0dcf0', dark: '#6278a4', mist: '#f8f0e8', mistH: 18, mistA: 0.55, lightDir: -1, count: 4, pavilion: true });
      P.cloud(g, 16, 46, 66, 12, '#ffffff', '#f2f0f8', '#ccd4e8');
      P.cloud(g, 124, 34, 58, 11, '#fffdf8', '#f0ecf4', '#d0d0e4');
      // 層疊雲海（無任何黑色斷層！）
      P.cloudSea(g, R, 126, 28, '#ffffff', '#eae6f4', '#b8bed8');
      P.cloudSea(g, R, 148, 34, '#f8f6fc', '#dcd8ec', '#a2acc8');
      // 雲中白玉登天階（帶漢白玉欄杆）
      for (let k = 0; k < 14; k++) {
        const sx = 34 + k * 14, sy = 172 - k * 9;
        g.fillStyle = '#a49eb4'; g.fillRect(sx, sy + 4, 44, 3);
        g.fillStyle = '#ece8f0'; g.fillRect(sx, sy, 44, 4);
        g.fillStyle = '#ffffff'; g.fillRect(sx, sy, 44, 1);
        if (k % 2 === 0) {
          g.fillStyle = '#d4d0e0'; g.fillRect(sx + 2, sy - 7, 2, 7); g.fillRect(sx + 40, sy - 7, 2, 7);
          g.fillStyle = '#ffffff'; g.fillRect(sx + 2, sy - 8, 2, 1); g.fillRect(sx + 40, sy - 8, 2, 1);
        }
      }
      P.ditherGlow(g, 236, 36, 26, '#ffe8a8', 0.34);
      P.archway(g, 236, 56, 58, 42, '#c83a28', '#e0b048');
      return { L: [{ x: 72, y: 34, c: '#fff0c0', r: 24 }, { x: 236, y: 34, c: '#ffe0a0', r: 16 }], fx: ['sparkles', 'petals'] };
    },

    // 雷雲天閣：雷霆風雲、雲中遠峰、紫電破空、飛簷雷閣
    yq2(g, R) {
      P.ditherGrad(g, 0, 180, ['#080a1c', '#141834', '#24264a', '#36345c']);
      P.cloudSea(g, R, 36, 22, '#2e3058', '#1e2040', '#12142a');
      P.peaks(g, R, 148, 38, '#1e203e', { lit: '#363a66', dark: '#101228', mist: '#484a76', mistH: 14, mistA: 0.35, count: 4 });
      // 閃電與雷光
      P.ditherGlow(g, 62, 34, 28, '#fff29c', 0.4);
      P.ditherGlow(g, 266, 28, 24, '#c8dcff', 0.35);
      HGX.bolt(g, R, 62, 0, 96, '#fff6b0');
      HGX.bolt(g, R, 266, 0, 76, '#dceaff');
      P.pagoda(g, 160, 152, '#622e30', '#ffe478');
      for (const px of [96, 224]) P.pillar(g, px, 160, 10, 82, '#3e4064');
      P.cloudSea(g, R, 152, 30, '#30345c', '#1c1e3c', '#0e1024');
      P.lantern(g, 128, 100, '#ffd450', true);
      P.lantern(g, 192, 100, '#ffd450', true);
      return { L: [{ x: 62, y: 40, c: '#fff4a0', r: 22 }, { x: 160, y: 100, c: '#ffe060', r: 18 }], fx: ['sparkles', 'fog'] };
    },

    // 天闕鐘樓：星海遠峰、沉鬱雲波、巨木飛簷鐘樓、鎏金古鐘
    yq3(g, R) {
      P.ditherGrad(g, 0, 180, ['#050510', '#100e26', '#20183e', '#322452']);
      P.stars(g, R, 96, 124, '#e4dcff', '#ffecb8');
      P.moon(g, 56, 34, 11, '#faf4dc', '#e4dcff', '#20183e');
      P.peaks(g, R, 148, 32, '#1c1634', { lit: '#362c5c', dark: '#100c20', mist: '#625288', mistH: 14, mistA: 0.34, count: 5 });
      P.ditherGlow(g, 160, 90, 56, '#ffd270', 0.42);
      // 鐘樓樑柱與飛簷
      for (const px of [98, 222]) P.pillar(g, px, 162, 12, 124, '#5e462e');
      g.fillStyle = '#3a2618'; g.fillRect(86, 36, 148, 8);
      g.fillStyle = '#e0b44e'; g.fillRect(86, 36, 148, 2);
      for (let k = 0; k < 8; k++) {
        const cw = 176 - k * 5;
        g.fillStyle = k === 7 ? '#e0b44e' : k < 2 ? '#241814' : '#4a3222';
        g.fillRect(160 - (cw >> 1), 36 - k, cw, 1);
      }
      HGX.bell(g, 160, 50, 44, '#cfa03c');
      P.cloudSea(g, R, 152, 30, '#443a64', '#2a2244', '#141028');
      return { L: [{ x: 160, y: 90, c: '#ffd070', r: 28 }, { x: 56, y: 34, c: '#f8f4e0', r: 12 }], fx: ['sparkles', 'lights'] };
    },

    // 摘星台・登星白玉階：星海銀河、雲海環繞、層疊白玉階與雕花星燈
    x1(g, R) {
      P.ditherGrad(g, 0, 142, ['#060618', '#100e34', '#201a52', '#342c72']);
      P.milkyWay(g, R, 10, 110, 310, 14, 24, '#6268c8', '#e4e0ff');
      P.stars(g, R, 130, 130, '#e0dcff', '#fff0c0');
      P.peaks(g, R, 142, 32, '#1e1a44', { lit: '#3c3674', dark: '#100e2a', mist: '#8684c4', mistH: 14, mistA: 0.4, count: 5 });
      P.cloudSea(g, R, 148, 34, '#9296cc', '#505288', '#1e1e44');
      for (let i = 0; i < 9; i++) {
        const y = 176 - i * 9, w = 228 - i * 18;
        g.fillStyle = P.mix('#ececf6', '#9896bc', i / 9);
        g.fillRect(160 - (w >> 1), y, w, 9);
        g.fillStyle = '#ffffff'; g.fillRect(160 - (w >> 1), y, w, 1);
        g.fillStyle = '#706e96'; g.fillRect(160 - (w >> 1), y + 8, w, 1);
      }
      const L = [];
      for (const [lx, ly] of [[42, 162], [80, 140], [240, 140], [278, 162]]) {
        P.stoneLantern(g, lx, ly, '#cbc8dc');
        L.push({ x: lx, y: ly - 14, c: '#a4c4ff', r: 10 });
      }
      return { L, fx: ['sparkles'] };
    },

    // 摘星台・星湖：星穹雪峰鏡面湖泊、水天一色星河倒影、湖岸靈晶
    x2(g, R) {
      P.ditherGrad(g, 0, 98, ['#050516', '#0e0e32', '#1c1c54', '#2c2c72']);
      P.milkyWay(g, R, 0, 74, 320, 10, 22, '#6268c8', '#e6e4ff');
      P.stars(g, R, 110, 92, '#dce2ff', '#fff0c4');
      const ys = P.peaks(g, R, 98, 28, '#4c5882', { lit: '#8ca0cc', dark: '#283052', snow: '#e8eefc', mist: '#a6b6e4', mistH: 8, mistA: 0.36, count: 5 });
      // 鏡面星湖（精準對稱倒映上方雪山輪廓＋銀河＋水波微光）
      P.ditherGrad(g, 98, 180, ['#282c68', '#18184a', '#0c0c30', '#06061a']);
      g.save(); g.globalAlpha = 0.32;
      for (let x = 0; x < 320; x++) {
        const rh = Math.max(2, Math.round((98 - ys[x]) * 0.85));
        const wob = Math.round(Math.sin(x * 0.35) * 1);
        g.fillStyle = '#5c6ca0'; g.fillRect(x, 99, 1, rh);
        g.fillStyle = '#b4c4ec'; g.fillRect(x, 99 + Math.max(1, rh - 4) + wob, 1, 3);
      }
      g.restore();
      P.milkyWay(g, R, 0, 122, 320, 176, 20, '#5862b8', '#d0d8ff');
      // 湖面細緻水平波光與星點倒影
      g.fillStyle = '#9ca8dc'; g.fillRect(0, 98, 320, 1);
      for (let i = 0; i < 120; i++) {
        const px = Math.floor(R() * 316), py = 102 + Math.floor(R() * 74);
        g.fillStyle = i % 3 === 0 ? '#ffffff' : '#8ea0ff';
        g.fillRect(px, py, i % 5 === 0 ? 3 : 1, 1);
      }
      for (const [cx, c] of [[58, '#7a8aff'], [152, '#a0f0ff'], [254, '#c0a0ff']]) P.crystal(g, cx, 176, 20 + Math.round(R() * 10), 8, c);
      return { L: [{ x: 152, y: 160, c: '#a0f0ff', r: 18 }], fx: ['sparkles', 'fireflies'] };
    },

    // 天河棧道：壯闊彎曲銀河、深幽崖壁、白玉懸空棧道與星燈
    x2b(g, R) {
      P.ditherGrad(g, 0, 180, ['#050416', '#0e0c30', '#1c184c', '#2c2468']);
      P.stars(g, R, 140, 176, '#dcd8ff', '#ffeec0');
      // 壯觀流暢的銀河天河（不再是直挺挺的長方形條帶！）
      P.milkyWay(g, R, 330, 6, -10, 174, 34, '#6070d4', '#ece8ff');
      P.milkyWay(g, R, 320, 18, 20, 180, 18, '#96a6ff', '#ffffff');
      // 左側幽暗石壁（有岩層肌理）
      for (let y = 0; y < 180; y++) {
        const w = Math.round(48 + Math.sin(y * 0.06) * 9 + (y > 106 ? (y - 106) * 0.45 : 0));
        g.fillStyle = P.mix('#16142c', '#2a244c', y / 180);
        g.fillRect(0, y, w, 1);
        g.fillStyle = '#4c4678'; g.fillRect(w - 2, y, 2, 1);
      }
      // 白玉棧道與斜木支撐
      for (let k = 0; k < 10; k++) {
        const sx = 54 + k * 25, sy = 170 - k * 11;
        BGX.line(g, sx + 4, sy + 6, sx - 8, sy + 18, '#5a567a', 1);
        g.fillStyle = '#9a98bc'; g.fillRect(sx, sy + 4, 32, 3);
        g.fillStyle = '#ececf6'; g.fillRect(sx, sy, 32, 4);
        g.fillStyle = '#ffffff'; g.fillRect(sx, sy, 32, 1);
        g.fillStyle = '#c8c8e0';
        g.fillRect(sx + 2, sy - 8, 1, 8); g.fillRect(sx + 29, sy - 8, 1, 8);
        g.fillRect(sx, sy - 8, 32, 1);
      }
      const L = [];
      for (const k of [1, 5, 8]) {
        const lx = 70 + k * 25, ly = 170 - k * 11;
        P.stoneLantern(g, lx, ly, '#d0cce0');
        L.push({ x: lx, y: ly - 14, c: '#a4c4ff', r: 10 });
      }
      return { L, fx: ['sparkles'] };
    },

    // 摘星絕頂：無垠星海、翻騰雲海、漢白玉星台與鎏金渾天儀
    x3(g, R) {
      P.ditherGrad(g, 0, 146, ['#060418', '#141038', '#281e5a', '#403078']);
      P.milkyWay(g, R, 0, 48, 320, 22, 26, '#7068c8', '#efeaff');
      P.stars(g, R, 150, 128, '#e8e0ff', '#fff0b8');
      P.peaks(g, R, 142, 26, '#241c4c', { lit: '#44387c', dark: '#141030', mist: '#a6a0d8', mistH: 14, mistA: 0.45, count: 5 });
      P.cloudSea(g, R, 146, 36, '#dad6ee', '#9894c2', '#4a467a');
      // 漢白玉觀星台
      for (let y = 138; y < 160; y++) {
        const w = 248 - (y - 138) * 2;
        g.fillStyle = P.mix('#ece8f6', '#b8b2ce', (y - 138) / 22);
        g.fillRect(160 - (w >> 1), y, w, 1);
      }
      g.fillStyle = '#ffffff'; g.fillRect(36, 138, 248, 1);
      P.ditherGlow(g, 160, 98, 42, '#ffe898', 0.36);
      LGX.armillary(g, 160, 98, 34, '#ecc86c');
      return { L: [{ x: 160, y: 98, c: '#fff0a0', r: 24 }], fx: ['sparkles'] };
    },

    // 荒山古墓・墳場入口：陰月殘雲、冷峻墨山、古石牌坊、枯枝古柏、青苔墓碑
    g1(g, R) {
      P.ditherGrad(g, 0, 122, ['#101522', '#20283a', '#343e52', '#4c5668']);
      P.stars(g, R, 24, 52, '#c8d0e0');
      P.moon(g, 60, 30, 10, '#ece8d4', '#c8d0dc', '#2a3448');
      P.cloud(g, 140, 28, 72, 12, '#5a6478', '#3c4658', '#262e3e');
      P.peaks(g, R, 118, 32, '#1e2432', { lit: '#323c4e', dark: '#121620', mist: '#768294', mistH: 16, mistA: 0.4, count: 5, trees: true });
      P.ground(g, 122, '#2a3228', '#384232', R, 150);
      BGX.fence(g, 0, 110, 128, '#383a3c');
      BGX.fence(g, 210, 320, 128, '#383a3c');
      P.archway(g, 160, 132, 74, 54, '#7a7a74', '#34363e');
      BGX.deadTree(g, R, 30, 140, 72, '#161414');
      P.pine(g, 294, 134, 44, '#182420');
      for (const [x, y] of [[90, 146], [118, 152], [228, 148], [258, 156], [292, 146], [72, 166], [200, 170]]) BGX.tomb(g, x, y, R() < 0.5 ? '#8e8e98' : '#7a7a84');
      BGX.grass(g, R, 130, 178, '#3a4a34', 65);
      return { L: [], fx: ['fog'] };
    },

    // 荒山古墓・古塔墳坡：冷月古塔、層巒遠山、殘碑墳塋、幽魂鬼火
    g3(g, R) {
      P.ditherGrad(g, 0, 120, ['#0e1424', '#1a2238', '#2a324a', '#3c445c']);
      P.stars(g, R, 36, 70, '#c8d2ec');
      P.peaks(g, R, 118, 28, '#1a2032', { lit: '#303a52', dark: '#101422', mist: '#66748e', mistH: 12, mistA: 0.34, count: 5, trees: true });
      P.pagoda(g, 268, 120, '#262a3a', '#a8d8ff');
      P.ground(g, 120, '#242a24', '#30382e', R, 150);
      for (const [x, y, w] of [[40, 132, 22], [110, 128, 18], [200, 130, 20], [300, 134, 24]]) BGX.grave(g, x, y, w, '#3a4036', '#82827c');
      for (const [x, y, w] of [[70, 160, 26], [250, 164, 28]]) BGX.grave(g, x, y, w, '#42483e', '#92928a');
      BGX.statue(g, 160, 150, '#72726a');
      BGX.grass(g, R, 124, 178, '#3a4634', 56);
      return { L: [{ x: 268, y: 84, c: '#a0d4ff', r: 14 }], fx: ['wisps'] };
    },

    // 血月亂葬崗：血月妖雲、層疊墨紅險峰、傾斜殘碑、枯木寒鴉、開啟舊棺與赤霧白骨
    g4(g, R) {
      P.ditherGrad(g, 0, 122, ['#140406', '#2c0a0c', '#4c1416', '#6c201e']);
      P.moon(g, 232, 34, 15, '#e85640', '#ff6c48', '#3c0e10');
      P.cloud(g, 118, 34, 78, 12, '#822a26', '#541818', '#2e0c0e');
      P.cloud(g, 22, 46, 54, 9, '#6e2220', '#441414', '#260a0c');
      P.peaks(g, R, 118, 34, '#280e10', { lit: '#541e1e', dark: '#160608', mist: '#8e322a', mistH: 16, mistA: 0.4, count: 5 });
      P.ground(g, 120, '#2a1c16', '#3e2a20', R, 160);
      // 層次起伏土墳丘（帶受光面、暗根陰影與殘破木牌／歪斜墓碑）
      const mounds = [[30, 134, 24, 9], [82, 132, 20, 8], [134, 136, 26, 10], [202, 133, 22, 9], [264, 135, 28, 11], [108, 152, 22, 8], [248, 156, 24, 9]];
      for (const [mx, my, mw, mh] of mounds) {
        for (let dy = 0; dy < mh; dy++) {
          const ww = Math.round(mw * Math.sqrt(1 - (dy / mh) ** 2));
          g.fillStyle = dy < 2 ? '#1a100c' : '#38261c';
          g.fillRect(mx - ww, my - dy, ww * 2, 1);
          g.fillStyle = '#563a2a';
          g.fillRect(mx - ww, my - dy, Math.max(2, Math.round(ww * 0.35)), 1);
        }
        // 歪斜石碑或殘木牌
        if (R() < 0.65) {
          g.fillStyle = '#6c6864'; g.fillRect(mx - 3, my - mh - 9, 6, 9);
          g.fillStyle = '#928e88'; g.fillRect(mx - 3, my - mh - 9, 2, 9);
          g.fillStyle = '#3c3834'; g.fillRect(mx + 2, my - mh - 9, 1, 9);
        } else {
          g.fillStyle = '#4e3424'; g.fillRect(mx - 1, my - mh - 10, 2, 10);
          g.fillStyle = '#6e4c36'; g.fillRect(mx - 4, my - mh - 8, 8, 2);
        }
      }
      // 荒野枯木與棲鴉
      BGX.deadTree(g, R, 34, 136, 84, '#140808');
      BGX.deadTree(g, R, 288, 138, 76, '#140808');
      BGX.deadTree(g, R, 156, 126, 42, '#220e0e');
      BGX.crow(g, 48, 66); BGX.crow(g, 24, 82); BGX.crow(g, 284, 78); BGX.crow(g, 162, 92);
      // 霧氣低垂
      P.mistBand(g, 114, 138, '#963428', 0.34, 'bell');
      // 精緻開啟舊木棺（鐵箍＋傾斜棺蓋）
      g.fillStyle = '#180c08'; g.fillRect(164, 156, 36, 3);
      g.fillStyle = '#3a2016'; g.fillRect(166, 146, 30, 10);
      g.fillStyle = '#563222'; g.fillRect(166, 146, 30, 2);
      g.fillStyle = '#24120c'; g.fillRect(172, 146, 2, 10); g.fillRect(188, 146, 2, 10);
      g.fillStyle = '#4e2c1e'; g.fillRect(172, 139, 28, 4);
      g.fillStyle = '#6c402c'; g.fillRect(172, 139, 28, 1);
      // 殘槍白骨骷髏
      for (const sx of [64, 146, 224]) {
        BGX.line(g, sx, 152, sx + 5, 134, '#4e3628');
        g.fillStyle = '#9aa0a8'; g.fillRect(sx + 5, 131, 2, 4);
      }
      for (let i = 0; i < 9; i++) BGX.bones(g, R, 18 + R() * 284, 144 + R() * 30);
      for (let i = 0; i < 6; i++) BGX.skull(g, 24 + R() * 272, 144 + R() * 30);
      return { L: [{ x: 232, y: 34, c: '#ff5a3a', r: 22 }], fx: ['fogRed'] };
    },

    // 後山礦坑・採石場：暮色山峰、階梯狀開鑿岩壁、木造腳手架、精細木絞車吊臂與石料堆
    q1(g, R) {
      P.ditherGrad(g, 0, 102, ['#1c142e', '#382644', '#5c3c52', '#86585e']);
      P.stars(g, R, 30, 48, '#e8d8f0');
      P.cloud(g, 42, 24, 58, 9, '#986c74', '#6c485c', '#442c44');
      P.peaks(g, R, 98, 36, '#36283a', { lit: '#584256', dark: '#221828', mist: '#9a787e', mistH: 12, mistA: 0.34, count: 5, trees: true });
      // 階梯狀自然削鑿採石崖壁（多層岩階、岩脈裂縫、鑿痕、光影斜面，不再是平面方塊）
      const ledges = [
        [0, 56, 36], [52, 62, 52], [110, 58, 42], [164, 68, 56], [228, 54, 46], [278, 46, 34]
      ];
      for (const [lx, lw, lh] of ledges) {
        const top = 128 - lh;
        // 梯級崖面
        for (let y = top; y < 128; y++) {
          const t = (y - top) / lh;
          const jag = Math.round(Math.sin(y * 0.28 + lx) * 2);
          const x0 = Math.max(0, lx + jag), w = lw - jag;
          const band = Math.floor((y - top) / 11);
          const base = band % 2 ? '#786e66' : '#6c625c';
          g.fillStyle = base; g.fillRect(x0, y, w, 1);
          // 左側受光斜坡與右側岩影
          g.fillStyle = '#9a8e84'; g.fillRect(x0, y, 4 + (band % 2), 1);
          g.fillStyle = '#4c4440'; g.fillRect(x0 + w - 5, y, 5, 1);
          // 橫向岩層縫與鑿孔
          if ((y - top) % 11 === 0) {
            g.fillStyle = '#b4a89c'; g.fillRect(x0, y, w - 3, 1);
            g.fillStyle = '#423a36'; g.fillRect(x0, y + 1, w, 1);
          }
        }
        // 崖頂碎石與枯草
        g.fillStyle = '#b6aaa0'; g.fillRect(lx + 2, top - 1, lw - 6, 2);
        for (let k = 0; k < 5; k++) { g.fillStyle = '#463e38'; g.fillRect(lx + 6 + k * 9, top + 4 + (k % 3) * 8, 2, 3); }
      }
      // 木造採石腳手架與竹梯（左側崖壁前）
      for (const sx of [64, 102]) {
        g.fillStyle = '#3a2414'; g.fillRect(sx, 82, 3, 46);
        g.fillStyle = '#684428'; g.fillRect(sx, 82, 1, 46);
      }
      g.fillStyle = '#5c3c22'; g.fillRect(58, 92, 52, 3); g.fillRect(58, 110, 52, 3);
      g.fillStyle = '#845834'; g.fillRect(58, 92, 52, 1); g.fillRect(58, 110, 52, 1);
      // 梯子
      g.fillStyle = '#4c301c'; g.fillRect(78, 92, 1, 36); g.fillRect(85, 92, 1, 36);
      for (let ty = 96; ty < 126; ty += 5) { g.fillStyle = '#785030'; g.fillRect(79, ty, 6, 1); }
      // 碎石地面與車轍痕
      P.ground(g, 128, '#584e46', '#6e6258', R, 190);
      for (let x = 0; x < 320; x += 2) {
        if ((x >> 2) % 3 !== 0) { g.fillStyle = '#443c36'; g.fillRect(x, 146, 2, 1); g.fillRect(x, 152, 2, 1); }
      }
      // 整齊堆疊的切割石磚塊（右側）
      for (const [bx, by] of [[248, 122], [268, 122], [258, 112]]) {
        g.fillStyle = '#8c8278'; g.fillRect(bx, by, 18, 10);
        g.fillStyle = '#b4aaa0'; g.fillRect(bx, by, 18, 2);
        g.fillStyle = '#5c544e'; g.fillRect(bx + 15, by, 3, 10);
      }
      P.rock(g, 108, 156, 28, 16, '#90867e');
      P.rock(g, 128, 160, 18, 10, '#80766e');
      P.rock(g, 282, 158, 32, 18, '#90867e');
      P.rock(g, 302, 164, 16, 9, '#746a62');
      // 精細木造絞車吊架＋起吊石塊
      const cx = 178, cy = 132;
      g.fillStyle = '#342012'; g.fillRect(cx - 10, cy - 4, 22, 4);
      g.fillStyle = '#5c3c22'; g.fillRect(cx - 3, cy - 72, 6, 70);
      g.fillStyle = '#845834'; g.fillRect(cx - 3, cy - 72, 2, 70);
      BGX.line(g, cx, cy - 68, cx + 48, cy - 76, '#5c3c22', 4);
      BGX.line(g, cx, cy - 69, cx + 48, cy - 77, '#845834', 1);
      BGX.line(g, cx, cy - 42, cx + 26, cy - 70, '#4a301a', 2);
      // 絞盤鼓與繩索
      P.gear(g, cx - 2, cy - 22, 6, '#7a5c38', { teeth: 8, spokes: 4, shadow: false });
      g.fillStyle = '#d4c094'; g.fillRect(cx + 45, cy - 74, 1, 32);
      // 繩網捆綁的方石塊
      g.fillStyle = '#9e948a'; g.fillRect(cx + 38, cy - 42, 15, 11);
      g.fillStyle = '#c4bab0'; g.fillRect(cx + 38, cy - 42, 15, 2);
      g.fillStyle = '#686058'; g.fillRect(cx + 50, cy - 42, 3, 11);
      g.fillStyle = '#c8aa74'; g.fillRect(cx + 38, cy - 37, 15, 1); g.fillRect(cx + 45, cy - 42, 1, 11);
      P.ditherGlow(g, 174, 88, 22, '#ffc058', 0.44);
      P.lantern(g, 174, 88, '#e8a434', true);
      return { L: [{ x: 174, y: 88, c: '#ffc060', r: 12 }], fx: ['dust'] };
    },

    // 後山礦坑・廢棄礦坑（原 OLD -> 全新精繪）：粗木礦道支架、岩脈礦石壁、暖光礦燈、鐵軌礦車
    q2(g, R) {
      // 1. 粗糙鑿岩礦壁＋閃爍銅鐵礦脈
      P.ditherGrad(g, 0, 142, ['#100a06', '#1e150e', '#2c2016', '#38281c']);
      // 岩塊層理紋理
      for (let i = 0; i < 160; i++) {
        const rx = Math.floor(R() * 314), ry = Math.floor(R() * 138);
        const rw = 4 + Math.floor(R() * 12), rh = 2 + Math.floor(R() * 4);
        g.fillStyle = R() < 0.5 ? '#1c140e' : '#3a2b1e';
        g.fillRect(rx, ry, rw, rh);
        if (R() < 0.35) { g.fillStyle = '#4e3b2a'; g.fillRect(rx, ry, rw - 1, 1); }
      }
      // 岩縫裡偶見的金屬礦脈反光
      for (let i = 0; i < 22; i++) {
        const ox = 8 + Math.floor(R() * 304), oy = 18 + Math.floor(R() * 108);
        g.fillStyle = i % 3 === 0 ? '#d8a454' : '#7894a8';
        g.fillRect(ox, oy, 2, 1); g.fillRect(ox + 1, oy + 1, 1, 1);
      }
      // 2. 深邃次層橫向木樑與遠處暗礦洞口
      g.fillStyle = '#0c0806'; g.fillRect(114, 48, 72, 92);
      BGX.disc(g, 150, 52, 36, '#0c0806');
      // 3. 三座厚實木造礦道撐架（帶斜撐、鐵箍與暖光吊燈）
      const L = [];
      for (const fx of [44, 150, 256]) {
        const w = 78, h = 112, top = 140 - h;
        // 立柱投影
        g.fillStyle = 'rgba(6,4,4,0.45)';
        g.fillRect(fx - (w >> 1) + 5, top + 6, 4, h - 6);
        g.fillRect(fx + (w >> 1) - 1, top + 6, 4, h - 6);
        // 左右粗木柱
        for (const px of [fx - (w >> 1), fx + (w >> 1) - 7]) {
          g.fillStyle = '#362214'; g.fillRect(px, top, 7, h);
          g.fillStyle = '#5c3c22'; g.fillRect(px + 1, top, 4, h);
          g.fillStyle = '#7e5432'; g.fillRect(px + 1, top, 1, h);
          // 鐵箍
          for (const iy of [top + 16, top + 64, 132]) { g.fillStyle = '#323034'; g.fillRect(px - 1, iy, 9, 2); }
        }
        // 頂部橫樑與斜角撐木
        g.fillStyle = '#342012'; g.fillRect(fx - (w >> 1) - 5, top - 6, w + 10, 9);
        g.fillStyle = '#684426'; g.fillRect(fx - (w >> 1) - 5, top - 6, w + 10, 6);
        g.fillStyle = '#8e6038'; g.fillRect(fx - (w >> 1) - 5, top - 6, w + 10, 1);
        BGX.line(g, fx - (w >> 1) + 6, top + 16, fx - (w >> 1) + 20, top + 2, '#5a3a20', 3);
        BGX.line(g, fx + (w >> 1) - 6, top + 16, fx + (w >> 1) - 20, top + 2, '#5a3a20', 3);
        // 吊鏈與暖黃礦燈
        g.fillStyle = '#2a2420'; g.fillRect(fx, top + 3, 1, 14);
        P.ditherGlow(g, fx, top + 22, 30, '#ffb448', 0.44);
        P.lantern(g, fx, top + 22, '#eba434', true);
        L.push({ x: fx, y: top + 22, c: '#ffb858', r: 14 });
      }
      // 4. 碎石礦道地面與枕木鐵軌
      P.ground(g, 140, '#34261c', '#483628', R, 150);
      // 枕木與雙鐵軌
      for (let x = 2; x < 320; x += 10) {
        g.fillStyle = '#28180e'; g.fillRect(x, 158, 4, 10);
        g.fillStyle = '#523622'; g.fillRect(x, 158, 3, 8);
      }
      g.fillStyle = '#48484e'; g.fillRect(0, 159, 320, 2); g.fillRect(0, 165, 320, 2);
      g.fillStyle = '#9aa0a8'; g.fillRect(0, 159, 320, 1); g.fillRect(0, 165, 320, 1);
      // 5. 滿載礦石的木鐵礦車（帶輪輻與礦堆）
      const mx = 206, my = 160;
      g.fillStyle = 'rgba(8,5,4,0.45)'; g.fillRect(mx - 17, my - 1, 34, 4);
      // 礦石堆
      P.rock(g, mx - 5, my - 11, 14, 8, '#6c707a');
      P.rock(g, mx + 6, my - 11, 13, 7, '#7c766e');
      g.fillStyle = '#e0b050'; g.fillRect(mx - 3, my - 15, 2, 2); g.fillRect(mx + 5, my - 14, 2, 1);
      // 梯形鐵木車斗
      g.fillStyle = '#362418'; g.fillRect(mx - 15, my - 12, 30, 10);
      g.fillStyle = '#5c4230'; g.fillRect(mx - 14, my - 12, 28, 8);
      g.fillStyle = '#7e5c42'; g.fillRect(mx - 16, my - 13, 32, 2);
      for (const bx of [mx - 12, mx - 2, mx + 9]) { g.fillStyle = '#3c3e44'; g.fillRect(bx, my - 12, 2, 10); }
      for (const wx of [mx - 9, mx + 9]) {
        BGX.disc(g, wx, my - 1, 3, '#2c2e34');
        BGX.disc(g, wx, my - 1, 2, '#646872');
        g.fillStyle = '#aeb4be'; g.fillRect(wx, my - 1, 1, 1);
      }
      // 散落岩堆與倚靠木柱的十字鎬
      P.rock(g, 96, 144, 20, 10, '#5a4a3c');
      P.rock(g, 298, 146, 24, 12, '#5a4a3c');
      BGX.line(g, 16, 144, 24, 128, '#6e4a2a', 1);
      BGX.line(g, 20, 126, 29, 131, '#8c94a0', 2);
      return { L, fx: ['lights', 'drips'] };
    },

    // 後山礦坑・地底暗河（原 OLD -> 全新精繪）：鐘乳岩窟、微光藍綠螢菇叢、幽深倒影地下河
    q3(g, R) {
      // 1. 幽藍深潭洞窟天壁
      P.ditherGrad(g, 0, 124, ['#061016', '#0c1d24', '#122c34', '#183840']);
      // 遠處洞窟天然石拱與岩壁
      P.peaks(g, R, 122, 38, '#0c2026', { lit: '#1c3e46', dark: '#061216', mist: '#347c88', mistH: 14, mistA: 0.34, count: 4 });
      // 洞頂層疊鐘乳石（含濕潤高光與陰影）
      g.fillStyle = '#08141a'; g.fillRect(0, 0, 320, 12);
      for (let x = 2; x < 320; x += 8 + Math.floor(R() * 12)) {
        const len = 12 + Math.round(R() * 34), w = 5 + Math.round(R() * 8);
        for (let k = 0; k < len; k++) {
          const ww = Math.max(1, Math.round(w * (1 - k / len)));
          const sx = Math.round(x - ww / 2);
          g.fillStyle = '#183038'; g.fillRect(sx, k, ww, 1);
          g.fillStyle = '#2e5864'; g.fillRect(sx, k, Math.max(1, Math.round(ww * 0.35)), 1);
          if (ww >= 3) { g.fillStyle = '#0c1c22'; g.fillRect(sx + ww - 1, k, 1, 1); }
        }
        // 水滴微光
        if (R() < 0.35) { g.fillStyle = '#98f4f8'; g.fillRect(Math.round(x), len, 1, 2); }
      }
      // 2. 對岸濕潤岩棚與石筍
      g.fillStyle = '#122628'; g.fillRect(0, 114, 320, 16);
      g.fillStyle = '#204044'; g.fillRect(0, 114, 320, 2);
      P.rock(g, 68, 128, 34, 16, '#203a3e');
      P.rock(g, 250, 128, 42, 18, '#1e363a');
      P.rock(g, 162, 124, 24, 12, '#1a3236');
      // 3. 靜謐地底暗河（含螢菇水面倒影與細緻漣漪）
      P.water(g, R, 128, 152, '#103c4e', '#081e2c');
      // 4. 前景苔岩岸
      P.ground(g, 152, '#182b28', '#243c38', R, 130);
      // 5. 發光藍綠螢光菇叢（大小錯落、柔和像素光暈與水中倒影）
      const drawGlowMush = (mx, my, sz, col) => {
        mx = Math.round(mx); my = Math.round(my);
        const hi = P.shade(col, 0.45), lo = P.shade(col, -0.35);
        const sh = sz === 2 ? 6 : 4, cw = sz === 2 ? 9 : 5;
        P.ditherGlow(g, mx, my - sh - 2, sz === 2 ? 16 : 10, col, 0.38);
        g.fillStyle = '#bfe6e2'; g.fillRect(mx, my - sh, sz === 2 ? 2 : 1, sh);
        g.fillStyle = lo; g.fillRect(mx - (cw >> 1), my - sh - 2, cw, 2);
        g.fillStyle = col; g.fillRect(mx - (cw >> 1) + 1, my - sh - 3, cw - 2, 2);
        g.fillStyle = hi; g.fillRect(mx - (cw >> 1) + 2, my - sh - 4, Math.max(1, cw - 4), 1);
      };
      const L = [];
      const backMush = [[28, 120, 2], [35, 122, 1], [94, 119, 2], [102, 121, 1], [186, 120, 2], [194, 122, 1], [286, 121, 2], [294, 122, 1]];
      for (const [mx, my, sz] of backMush) {
        drawGlowMush(mx, my, sz, '#40e8d8');
        // 水面倒影微光
        if (sz === 2) {
          g.fillStyle = '#38b8b8'; g.fillRect(mx - 3, 132, 7, 1); g.fillRect(mx - 2, 136, 5, 1); g.fillRect(mx - 1, 140, 3, 1);
          L.push({ x: mx, y: my - 6, c: '#60f4e8', r: 9 });
        }
      }
      const frontMush = [[18, 168, 2], [27, 171, 1], [134, 166, 2], [142, 169, 1], [238, 164, 2], [247, 168, 1], [300, 168, 2]];
      for (const [mx, my, sz] of frontMush) {
        drawGlowMush(mx, my, sz, '#4cf0dc');
        if (sz === 2) L.push({ x: mx, y: my - 6, c: '#68f8ec', r: 8 });
      }
      P.frameRocks(g, '#0a181c', '#1c383e');
      return { L, fx: ['lights', 'drips', 'sparkles'] };
    },

    // 後山礦坑・水晶石窟：強化多角度晶簇、岩層洞壁、晶光倒影水窪與透射靈束
    q4(g, R) {
      P.ditherGrad(g, 0, 144, ['#0c071a', '#1a1032', '#2c1a4c', '#3c2460']);
      // 洞頂岩層與鐘乳石
      g.fillStyle = '#120a20'; g.fillRect(0, 0, 320, 10);
      for (let x = 0; x < 320; x += 9 + Math.floor(R() * 12)) {
        const len = 10 + Math.round(R() * 26), w = 5 + Math.round(R() * 7);
        for (let k = 0; k < len; k++) {
          const ww = Math.max(1, Math.round(w * (1 - k / len)));
          g.fillStyle = '#201238'; g.fillRect(Math.round(x - ww / 2), k, ww, 1);
          g.fillStyle = '#382258'; g.fillRect(Math.round(x - ww / 2), k, 1, 1);
        }
      }
      // 抖動透射紫藍靈光束
      g.save(); g.fillStyle = '#c8a8ff';
      for (const sx of [46, 134, 224]) {
        for (let y = 0; y < 142; y++) {
          const cx = sx + y * 0.24, row = BAYER4[y & 3];
          g.globalAlpha = 0.12 * (1 - y / 168);
          for (let dx = -12; dx <= 12; dx++) {
            const px = Math.round(cx + dx);
            if (px >= 0 && px < 320 && (1 - Math.abs(dx) / 13) * 7 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      P.peaks(g, R, 138, 30, '#180e2c', { lit: '#362258', dark: '#0e081a', mist: '#664898', mistH: 12, mistA: 0.28, count: 5 });
      P.ground(g, 140, '#201434', '#32204c', R, 130);
      // 地面反光水窪（倒映紫青晶光）
      for (const [px, py, rx, ry] of [[84, 158, 34, 6], [226, 162, 40, 7]]) {
        for (let dy = -ry; dy <= ry; dy++) {
          const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
          g.fillStyle = dy % 2 === 0 ? '#182448' : '#263664';
          g.fillRect(px - hw, py + dy, hw * 2, 1);
        }
      }
      // 多角度斜生晶簇繪製（含底岩基座、柔光暈與白色晶脊高光）
      const drawCluster = (cx, by, h, c) => {
        P.ditherGlow(g, cx, by - Math.round(h * 0.55), Math.round(h * 0.72), c, 0.36);
        P.rock(g, cx, by + 3, 24, 8, '#1a102c');
        P.crystal(g, cx - 10, by + 2, Math.round(h * 0.56), 6, P.shade(c, -0.18));
        P.crystal(g, cx + 10, by + 2, Math.round(h * 0.62), 6, P.shade(c, 0.1));
        P.crystal(g, cx, by, h, 10, c);
        // 白色晶尖星芒
        g.fillStyle = '#ffffff'; g.fillRect(cx, by - h - 1, 1, 3); g.fillRect(cx - 1, by - h, 3, 1);
      };
      const L = [];
      for (const [c, x, h] of [['#9c5af4', 28, 38], ['#42cce8', 74, 34], ['#c870f4', 124, 32], ['#52e4f4', 198, 42], ['#a464ff', 248, 38], ['#44d4e4', 296, 36]]) {
        const by = 140 + Math.round(R() * 6);
        drawCluster(x, by, h, c);
        L.push({ x, y: by - Math.round(h * 0.55), c, r: 14 });
      }
      // 前景散落細碎小晶簇
      for (let i = 0; i < 12; i++) {
        P.crystal(g, 12 + R() * 296, 166 + R() * 11, 5 + R() * 8, 4, i % 2 ? '#a464ff' : '#4ce0f0');
      }
      return { L, fx: ['lights', 'sparkles'] };
    },

    // 後山礦坑・熔岩深淵：火光洞頂石筍、火山岩脈裂峰、翻湧熔岩河與熾裂黑曜岸
    q5(g, R) {
      P.ditherGrad(g, 0, 124, ['#120304', '#2c0806', '#58160a', '#923012']);
      // 洞頂火光照亮的玄武岩鐘乳石
      g.fillStyle = '#140504'; g.fillRect(0, 0, 320, 8);
      for (let x = 4; x < 320; x += 14 + Math.floor(R() * 16)) {
        const len = 10 + Math.round(R() * 22), w = 6 + Math.round(R() * 7);
        for (let k = 0; k < len; k++) {
          const ww = Math.max(1, Math.round(w * (1 - k / len)));
          g.fillStyle = '#1c0806'; g.fillRect(Math.round(x - ww / 2), k, ww, 1);
          if (k > len - 4) { g.fillStyle = '#9e3412'; g.fillRect(Math.round(x - ww / 2), k, ww, 1); }
        }
      }
      // 遠近兩層火山岩峰＋山壁發光岩漿細脈
      P.peaks(g, R, 120, 50, '#2a0c08', { lit: '#742812', dark: '#140404', mist: '#e45e20', mistH: 16, mistA: 0.38, sharp: 1.65, count: 6 });
      // 山腰流淌的細岩漿瀑
      for (const lx of [58, 212]) {
        for (let y = 92; y < 122; y++) {
          const ox = Math.round(Math.sin(y * 0.25) * 2);
          g.fillStyle = '#e85814'; g.fillRect(lx + ox, y, 3, 1);
          g.fillStyle = '#ffd24c'; g.fillRect(lx + ox + 1, y, 1, 1);
        }
      }
      // 翻湧熔岩長河（加入暗色冷卻玄武岩浮殼與亮金岩漿縫）
      BGX.lava(g, R, 120, 140);
      for (const [ix, iy, iw] of [[42, 126, 20], [116, 132, 26], [204, 125, 22], [274, 131, 24]]) {
        g.fillStyle = '#280e0a'; g.fillRect(ix, iy, iw, 3);
        g.fillStyle = '#5a1e12'; g.fillRect(ix + 1, iy, iw - 2, 1);
      }
      P.ditherGlow(g, 80, 128, 32, '#ff8a34', 0.36);
      P.ditherGlow(g, 160, 128, 36, '#ffa844', 0.42);
      P.ditherGlow(g, 240, 128, 32, '#ff8a34', 0.36);
      // 前景黑曜岩岸＋分叉熾熱地裂
      P.ground(g, 140, '#24100c', '#381a12', R, 150);
      for (const [fx, fy, len] of [[32, 148, 22], [108, 158, 26], [176, 146, 20], [238, 162, 24], [64, 168, 18]]) {
        g.fillStyle = '#120604'; g.fillRect(fx - 1, fy - 1, len + 2, 3);
        g.fillStyle = '#e84c14'; g.fillRect(fx, fy, len, 1);
        g.fillStyle = '#ffd050'; g.fillRect(fx + 3, fy, Math.max(4, len - 8), 1);
      }
      P.rock(g, 148, 154, 34, 14, '#24100c');
      P.rock(g, 298, 164, 38, 16, '#24100c');
      P.rock(g, 16, 156, 26, 12, '#24100c');
      return { L: [{ x: 80, y: 128, c: '#ff8030', r: 18 }, { x: 160, y: 128, c: '#ffa040', r: 22 }, { x: 240, y: 128, c: '#ff8030', r: 18 }], fx: ['lights', 'embers'] };
    },

    // 後山礦坑(深層)・地心熔爐（原 OLD -> 全新獨立深淵地火場景，同時用於 q7）
    q6(g, R) {
      P.ditherGrad(g, 0, 134, ['#160204', '#380806', '#6e1808', '#b43810', '#e8681c']);
      // 熔岩核心熾白遠光
      P.ditherGlow(g, 160, 118, 72, '#ff9830', 0.48);
      P.ditherGlow(g, 160, 124, 38, '#ffe678', 0.5);
      // 巨型不規則玄武岩火山岩柱與洞頂岩拱（自然嶙峋輪廓＋斜向熔岩脈紋）
      g.fillStyle = '#140404'; g.fillRect(0, 0, 320, 8);
      for (let x = 0; x < 320; x += 12) {
        const ch = 6 + Math.round(Math.sin(x * 0.09) * 5 + (x % 3) * 3);
        g.fillStyle = '#180605'; g.fillRect(x, 0, 12, ch);
        g.fillStyle = '#7e240e'; g.fillRect(x + 1, ch - 1, 10, 1);
      }
      for (const [px, w] of [[14, 24], [76, 18], [244, 18], [306, 24]]) {
        for (let y = 0; y < 142; y++) {
          const jag = Math.round(Math.sin(y * 0.14 + px) * 2 + Math.cos(y * 0.27) * 1);
          const half = (w >> 1) + jag;
          const x0 = Math.max(0, px - half), ww = Math.min(320 - x0, half * 2);
          g.fillStyle = '#1a0706'; g.fillRect(x0, y, ww, 1);
          const litX = px < 160 ? (x0 + ww - 3) : x0;
          g.fillStyle = '#a43212'; g.fillRect(litX, y, 3, 1);
          g.fillStyle = '#ff8c2c'; g.fillRect(px < 160 ? litX + 2 : litX, y, 1, 1);
        }
        // 自然斜向地火裂縫（每柱隨機斜裂，不再齊平像梯子）
        for (let c = 0; c < 3; c++) {
          let fx = px - 3 + Math.floor(R() * 6), fy = 18 + c * 36 + Math.floor(R() * 14);
          for (let s = 0; s < 10; s++) {
            g.fillStyle = s % 3 === 0 ? '#ffc848' : '#e44c14';
            g.fillRect(fx, fy, 2, 1);
            fx += (R() < 0.5 ? -1 : 1); fy += 2;
          }
        }
      }
      // 兩道從高處傾瀉而下的熔岩瀑布
      for (const [lx, w] of [[112, 10], [202, 10]]) {
        for (let y = 0; y < 136; y++) {
          const ox = Math.round(Math.sin(y * 0.14 + lx) * 1.5);
          g.fillStyle = '#d43a0c'; g.fillRect(lx + ox, y, w, 1);
          g.fillStyle = '#ff8420'; g.fillRect(lx + ox + 1, y, w - 2, 1);
          if ((y + lx) % 3 !== 0) { g.fillStyle = '#ffe058'; g.fillRect(lx + ox + 3, y, w - 6, 1); }
        }
        P.ditherGlow(g, lx + 5, 134, 22, '#ffc048', 0.46);
      }
      // 沸騰地心岩漿池
      BGX.lava(g, R, 128, 152);
      // 前景黑曜石浮台與燃燒赤晶簇（不再是舊版飄浮粉紅條）
      P.ground(g, 150, '#200a08', '#34120c', R, 120);
      g.fillStyle = '#c83c10'; g.fillRect(0, 150, 320, 1);
      for (const [cx, h] of [[38, 22], [92, 16], [228, 18], [282, 24]]) {
        P.crystal(g, cx, 158, h, 7, '#ff6a28');
        P.crystal(g, cx + 6, 160, Math.round(h * 0.6), 4, '#ffaa40');
      }
      return { L: [{ x: 160, y: 124, c: '#ff9038', r: 32 }, { x: 116, y: 132, c: '#ffb848', r: 16 }, { x: 206, y: 132, c: '#ffb848', r: 16 }], fx: ['embers', 'sparkles'] };
    },

    // 荒山古墓・陰森幽林（原 OLD -> 全新精繪）：月色迷霧枯林、盤根老樹、幽光魔眼與紫光毒菇
    g2(g, R) {
      // 1. 幽綠墨青冷月夜空（拉出樹影對比，不再一片死黑）
      P.ditherGrad(g, 0, 144, ['#081014', '#101f1e', '#1a302b', '#264238']);
      P.moon(g, 164, 28, 11, '#d8e8dc', '#88c4a8', '#142624');
      P.cloud(g, 92, 34, 68, 10, '#36584e', '#203832', '#122220');
      // 遠林暗影山脊與林間冷霧
      P.peaks(g, R, 126, 26, '#0e1c18', { lit: '#1c342c', dark: '#08100e', mist: '#5a8c78', mistH: 18, mistA: 0.36, count: 5 });
      // 2. 遠層霧中枯樹剪影
      for (const [tx, h] of [[24, 88], [76, 74], [128, 92], [198, 84], [254, 78], [298, 90]]) {
        BGX.deadTree(g, R, tx, 134, h, '#14241e');
      }
      P.mistBand(g, 88, 138, '#5a8c76', 0.34, 'bell');
      // 3. 中前景粗壯盤根枯樹（帶樹皮高光與垂掛藤蔓）
      for (const [tx, w, h] of [[44, 10, 116], [278, 10, 112]]) {
        for (let k = 0; k < h; k++) {
          const t = k / h, tw = Math.max(4, Math.round(w - t * 4 + (k < 16 ? (16 - k) * 0.45 : 0)));
          const cx = Math.round(tx + Math.sin(t * 3 + tx) * 2.5);
          g.fillStyle = '#0c1410'; g.fillRect(cx - (tw >> 1), 144 - k, tw, 1);
          g.fillStyle = '#20362c'; g.fillRect(cx - (tw >> 1), 144 - k, 2, 1);
        }
        BGX.branch(g, R, tx, 64, Math.PI * 0.65, 34, 3, '#0c1410', 3);
        BGX.branch(g, R, tx, 56, Math.PI * 0.32, 32, 3, '#0c1410', 3);
      }
      // 林間深處潛伏的紅黃妖瞳（帶微弱暗光）
      const eyesPos = [[88, 86, '#f0d840'], [134, 72, '#e84438'], [182, 94, '#f0d840'], [228, 78, '#e84438'], [246, 104, '#f0d840']];
      for (const [ex, ey, ec] of eyesPos) {
        g.fillStyle = '#060a08'; g.fillRect(ex - 2, ey - 1, 11, 3);
        g.fillStyle = ec; g.fillRect(ex, ey, 2, 1); g.fillRect(ex + 5, ey, 2, 1);
      }
      // 4. 苔蘚林地、傾斜荒碑與發光紫菇
      P.ground(g, 140, '#121d16', '#1e2f24', R, 150);
      P.mistBand(g, 134, 154, '#6a5898', 0.24, 'bell');
      for (const [mx, my] of [[24, 154], [74, 162], [116, 152], [192, 164], [240, 156], [292, 166]]) {
        P.ditherGlow(g, mx, my - 4, 10, '#a464e8', 0.36);
        g.fillStyle = '#d4d0e4'; g.fillRect(mx, my - 4, 1, 4);
        g.fillStyle = '#8c4cd0'; g.fillRect(mx - 3, my - 6, 7, 2);
        g.fillStyle = '#c48cff'; g.fillRect(mx - 2, my - 7, 5, 1);
      }
      BGX.tomb(g, 106, 146, '#58625c');
      BGX.tomb(g, 218, 148, '#505a54');
      return { L: [{ x: 164, y: 28, c: '#a8d8c0', r: 16 }], fx: ['fogPurple', 'fireflies'] };
    },

    // 荒山古墓・將軍陵墓（原 OLD -> 全新精繪）：宏偉條石墓道、雲雷紋石雕帶、兵馬石俑與長明火炬
    g5(g, R) {
      // 1. 巨石砌築墓道石壁
      P.masonryWall(g, R, 0, 134, '#3a3632', { bh: 12, bw: 28, specks: 90 });
      // 頂部石拱樑陰影
      P.ditherGrad(g, 0, 18, ['#0e0c0a', '#1c1816', '#2e2a26']);
      // 中段浮雕回紋／雲雷紋石雕裝飾帶
      g.fillStyle = '#201c18'; g.fillRect(0, 44, 320, 26);
      g.fillStyle = '#5a544c'; g.fillRect(0, 44, 320, 2); g.fillRect(0, 68, 320, 2);
      for (let x = 6; x < 320; x += 24) {
        g.fillStyle = '#48423a'; g.fillRect(x, 48, 18, 18);
        g.fillStyle = '#625c52'; g.fillRect(x, 48, 18, 1); g.fillRect(x, 48, 1, 18);
        g.fillStyle = '#282420'; g.fillRect(x + 4, 52, 10, 10);
        g.fillStyle = '#524c44'; g.fillRect(x + 7, 55, 4, 4);
      }
      // 2. 透視青石板墓道地面
      P.ditherGrad(g, 134, 180, ['#2e2a24', '#24201c', '#1a1614']);
      for (const fy of [136, 144, 154, 166]) {
        g.fillStyle = '#141210'; g.fillRect(0, fy, 320, 1);
        g.fillStyle = '#423c36'; g.fillRect(0, fy + 1, 320, 1);
      }
      for (let i = -4; i <= 4; i++) BGX.line(g, 160 + i * 24, 134, 160 + i * 52, 180, '#161412');
      // 3. 四尊精雕石甲兵馬俑／翁仲守衛
      const drawWarrior = (wx, wy, col, big) => {
        const hi = P.shade(col, 0.24), lo = P.shade(col, -0.32), deep = P.shade(col, -0.52);
        const sc = big ? 1 : 0.85;
        const h = Math.round(36 * sc);
        g.fillStyle = deep; g.fillRect(wx - 9, wy - 3, 18, 3);
        g.fillStyle = lo; g.fillRect(wx - 7, wy - 5, 14, 2);
        // 鎧甲身軀與札甲紋
        g.fillStyle = col; g.fillRect(wx - 6, wy - h + 8, 12, h - 13);
        g.fillStyle = hi; g.fillRect(wx - 6, wy - h + 8, 4, h - 13);
        g.fillStyle = lo; g.fillRect(wx + 3, wy - h + 8, 3, h - 13);
        for (let ay = wy - h + 13; ay < wy - 7; ay += 4) { g.fillStyle = deep; g.fillRect(wx - 5, ay, 10, 1); }
        // 頭盔與長劍／長矛
        g.fillStyle = col; g.fillRect(wx - 4, wy - h, 8, 8);
        g.fillStyle = hi; g.fillRect(wx - 4, wy - h, 3, 7);
        g.fillStyle = deep; g.fillRect(wx - 5, wy - h - 2, 10, 2);
        g.fillStyle = deep; g.fillRect(wx - 2, wy - h + 3, 2, 1); g.fillRect(wx + 1, wy - h + 3, 2, 1);
        // 持戈
        g.fillStyle = '#4c3e32'; g.fillRect(wx + 8, wy - h - 8, 1, h + 4);
        g.fillStyle = '#9aa0a4'; g.fillRect(wx + 8, wy - h - 11, 2, 5);
      };
      drawWarrior(96, 138, '#6c6a62', false);
      drawWarrior(224, 138, '#6c6a62', false);
      drawWarrior(34, 152, '#7e7c74', true);
      drawWarrior(286, 152, '#7e7c74', true);
      // 4. 三座青銅壁燭火炬與暖光暈
      const L = [];
      for (const tx of [64, 160, 256]) {
        P.ditherGlow(g, tx, 82, 28, '#ffa440', 0.42);
        g.fillStyle = '#282018'; g.fillRect(tx - 3, 86, 7, 3); g.fillRect(tx - 1, 89, 3, 10);
        g.fillStyle = '#8e7444'; g.fillRect(tx - 3, 86, 7, 1);
        g.fillStyle = '#e86820'; g.fillRect(tx - 2, 82, 5, 4);
        g.fillStyle = '#ffe078'; g.fillRect(tx - 1, 80, 3, 4);
        L.push({ x: tx, y: 81, c: '#ffa440', r: 16, flame: true });
      }
      return { L, fx: ['lights'] };
    },

    // 荒山古墓・將軍墳堂（原 OLD -> 全新精繪）：朱漆金紋殿柱、階梯玉棺祭台、青銅鬼火鼎與隨葬珍寶
    g6(g, R) {
      // 1. 莊嚴幽深朱紅墓室主殿
      P.ditherGrad(g, 0, 140, ['#0c0406', '#1c0a0c', '#2e1214', '#381618']);
      // 暗處浮雕斗拱橫樑
      g.fillStyle = '#240c0c'; g.fillRect(0, 0, 320, 14);
      g.fillStyle = '#b48a3e'; g.fillRect(0, 12, 320, 2);
      for (let x = 8; x < 320; x += 20) { g.fillStyle = '#5c2018'; g.fillRect(x, 4, 12, 8); }
      // 2. 四根朱紅金箍大殿柱（帶石礎與金紋）
      for (const px of [24, 84, 236, 296]) {
        P.pillar(g, px, 140, 16, 128, '#7a201c');
        for (const by of [28, 124]) { g.fillStyle = '#c89a44'; g.fillRect(px - 8, by, 16, 2); }
      }
      // 3. 兩面破損古軍戰旗（帶流蘇與金繡紋）
      for (const bx of [54, 266]) {
        g.fillStyle = '#3c2414'; g.fillRect(bx - 10, 14, 20, 2);
        g.fillStyle = '#6c1814'; g.fillRect(bx - 8, 16, 16, 56);
        g.fillStyle = '#92241c'; g.fillRect(bx - 7, 16, 10, 54);
        g.fillStyle = '#dcb24c'; g.fillRect(bx - 3, 24, 6, 36);
        g.fillStyle = '#7a1c16'; g.fillRect(bx - 1, 28, 2, 28);
        for (let fx = bx - 8; fx < bx + 8; fx += 4) { g.fillStyle = '#48100c'; g.fillRect(fx, 72, 2, 5); }
      }
      // 4. 墓室石地
      P.ditherGrad(g, 140, 180, ['#201814', '#181210', '#100c0a']);
      for (const fy of [144, 156, 168]) { g.fillStyle = '#0c0806'; g.fillRect(0, fy, 320, 1); g.fillStyle = '#2e221c'; g.fillRect(0, fy + 1, 320, 1); }
      // 5. 三級漢白玉石祭台＋精雕青玉將軍石棺（銅角箍＋黃符）
      g.fillStyle = '#2a221c'; g.fillRect(94, 134, 132, 7); g.fillStyle = '#4c4036'; g.fillRect(94, 134, 132, 1);
      g.fillStyle = '#382e26'; g.fillRect(106, 127, 108, 7); g.fillStyle = '#625448'; g.fillRect(106, 127, 108, 1);
      // 青玉石棺本體
      g.fillStyle = '#264238'; g.fillRect(120, 104, 80, 23);
      g.fillStyle = '#3c6656'; g.fillRect(122, 106, 76, 19);
      g.fillStyle = '#5c947e'; g.fillRect(118, 100, 84, 5); // 棺蓋
      g.fillStyle = '#84baa2'; g.fillRect(119, 100, 82, 1);
      // 青銅棺箍與鎮魂符籙
      for (const cx of [124, 158, 192]) { g.fillStyle = '#b88e42'; g.fillRect(cx, 102, 4, 25); }
      g.fillStyle = '#f0cc5c'; g.fillRect(156, 108, 8, 14);
      g.fillStyle = '#c83424'; g.fillRect(158, 110, 4, 2); g.fillRect(159, 113, 2, 6);
      // 6. 雙座青銅三足鬼火鼎（幽綠磷火光暈）
      for (const bx of [98, 222]) {
        P.ditherGlow(g, bx, 134, 28, '#40ff88', 0.44);
        g.fillStyle = '#2a2a24'; g.fillRect(bx - 6, 142, 2, 8); g.fillRect(bx + 5, 142, 2, 8); g.fillRect(bx - 1, 142, 3, 8);
        g.fillStyle = '#4e5244'; g.fillRect(bx - 8, 136, 17, 6);
        g.fillStyle = '#7e866e'; g.fillRect(bx - 9, 136, 19, 2);
        g.fillStyle = '#38e878'; g.fillRect(bx - 5, 133, 11, 3);
        g.fillStyle = '#b4ffd0'; g.fillRect(bx - 2, 131, 5, 3);
      }
      // 7. 陪葬鎏金寶箱
      BGX.chest(g, 16, 172, '#8a5824'); BGX.chest(g, 36, 176, '#74481e');
      BGX.chest(g, 286, 176, '#8a5824'); BGX.chest(g, 306, 170, '#9c682a');
      return { L: [{ x: 98, y: 132, c: '#40ff88', r: 18, flame: true, fc: '#60ff98' }, { x: 222, y: 132, c: '#40ff88', r: 18, flame: true, fc: '#60ff98' }], fx: ['lights', 'wispsGreen'] };
    },

    // 荒山古墓(深層)・黃泉渡口（原 OLD -> 全新獨立冥河渡口場景，同時用於 g8）
    g7(g, R) {
      // 1. 幽冥寒碧霧空
      P.ditherGrad(g, 0, 116, ['#040c10', '#0a1c22', '#122e36', '#1e424a']);
      P.stars(g, R, 30, 56, '#a4d8d8');
      P.moon(g, 66, 30, 11, '#c8f0e4', '#68d4b8', '#122c30');
      P.peaks(g, R, 114, 28, '#0c2026', { lit: '#1c3e46', dark: '#061216', mist: '#589c94', mistH: 16, mistA: 0.42, count: 5 });
      // 2. 霧中彼岸剪影：鬼門牌坊與彼岸枯柳
      P.archway(g, 248, 114, 48, 36, '#1e3438', '#101e22');
      P.ditherGlow(g, 248, 96, 22, '#48e8c8', 0.3);
      P.willow(g, R, 28, 120);
      // 3. 黃泉冥河水面（含冷月與幽藍魂燈倒影）
      P.water(g, R, 116, 170, '#0c2e38', '#05141c', 66, '#a0e0d4');
      P.mistBand(g, 108, 132, '#5ca89c', 0.36, 'bell');
      // 4. 左側朽木渡口棧橋
      for (let x = 0; x < 92; x += 14) { g.fillStyle = '#241a14'; g.fillRect(x + 4, 146, 3, 22); }
      g.fillStyle = '#3c2c20'; g.fillRect(0, 144, 96, 5);
      g.fillStyle = '#5c4432'; g.fillRect(0, 144, 96, 2);
      for (let x = 6; x < 92; x += 10) { g.fillStyle = '#221810'; g.fillRect(x, 144, 1, 5); }
      // 5. 冥河渡船（彎翹烏篷小舟＋船頭翠綠魂燈）
      const bx = 176, by = 148;
      // 船身倒影
      g.fillStyle = '#06161c'; g.fillRect(bx - 36, by + 4, 72, 4);
      // 弧形船體
      for (let k = 0; k < 10; k++) {
        const w = 78 - k * 4;
        g.fillStyle = k < 2 ? '#543e2c' : '#2e2018';
        g.fillRect(bx - (w >> 1), by - 5 + k, w, 1);
      }
      // 船首船尾微翹
      g.fillStyle = '#483424'; g.fillRect(bx - 42, by - 9, 6, 5); g.fillRect(bx + 36, by - 9, 6, 5);
      // 竹篷船艙
      g.fillStyle = '#1e2828'; g.fillRect(bx - 16, by - 16, 30, 11);
      g.fillStyle = '#324240'; g.fillRect(bx - 14, by - 18, 26, 3);
      // 船頭燈竿與幽翠引魂燈
      g.fillStyle = '#3a2a1c'; g.fillRect(bx + 38, by - 26, 2, 18); g.fillRect(bx + 38, by - 26, 8, 1);
      P.ditherGlow(g, bx + 45, by - 18, 26, '#48ffc4', 0.48);
      P.lantern(g, bx + 45, by - 18, '#38e8b4', true);
      // 燈影映水
      g.fillStyle = '#48e8b8'; g.fillRect(bx + 42, by + 6, 7, 1); g.fillRect(bx + 43, by + 10, 5, 1); g.fillRect(bx + 44, by + 14, 3, 1);
      // 6. 漂浮空中的引魂天燈／水燈
      const L = [{ x: bx + 45, y: by - 18, c: '#60ffd0', r: 18 }];
      for (const [lx, ly, col] of [[42, 66, '#48b8ff'], [114, 52, '#50ffd0'], [158, 78, '#48b8ff'], [216, 60, '#50ffd0'], [284, 72, '#48b8ff'], [134, 134, '#60ffd0'], [258, 138, '#58c0ff']]) {
        P.ditherGlow(g, lx, ly, 10, col, 0.34);
        P.lantern(g, lx, ly, col, true);
        if (ly < 80) L.push({ x: lx, y: ly, c: col, r: 9 });
      }
      P.ground(g, 166, '#0d1e22', '#163036', R, 60);
      return { L, fx: ['wispsBlue', 'fog'] };
    },

    // 狐仙古林(深層)・千狐雪境（原 OLD -> 全新獨立月夜霜雪青丘，同時用於 f7）
    f6(g, R) {
      // 1. 冰藍星穹與極光流帶
      P.ditherGrad(g, 0, 128, ['#081028', '#142248', '#243c6c', '#3c5c8e']);
      P.milkyWay(g, R, 10, 88, 310, 14, 24, '#68b4e8', '#e8f8ff');
      P.stars(g, R, 90, 96, '#d8eeff', '#ffffff');
      P.moon(g, 74, 30, 12, '#f4faff', '#a8dcff', '#1c3460');
      // 2. 冰藍覆雪遠山
      P.peaks(g, R, 126, 38, '#284068', { lit: '#4e72a4', dark: '#182848', snow: '#e8f2fc', mist: '#a8cce8', mistH: 14, mistA: 0.42, count: 5 });
      // 3. 積雪古地與青石階（保留適中明度，不刺眼且人物立得住）
      P.ditherGrad(g, 126, 180, ['#dce8f6', '#c4d6ec', '#a8c0de', '#8ea8cc']);
      for (let i = 0; i < 65; i++) {
        g.fillStyle = i % 2 ? '#f8fcff' : '#96b2d4';
        g.fillRect(Math.floor(R() * 316), 128 + Math.floor(R() * 50), 2 + Math.floor(R() * 6), 1);
      }
      // 4. 覆雪古狐仙祭壇與石燈籠
      g.fillStyle = '#7084a4'; g.fillRect(122, 134, 76, 8); g.fillRect(132, 126, 56, 8);
      g.fillStyle = '#eaf2fc'; g.fillRect(122, 134, 76, 2); g.fillRect(132, 126, 56, 2);
      g.fillStyle = '#98acc8'; g.fillRect(142, 116, 36, 10); g.fillStyle = '#ffffff'; g.fillRect(142, 116, 36, 2);
      P.ditherGlow(g, 160, 106, 32, '#88dcff', 0.46);
      BGX.disc(g, 160, 108, 4, '#d8f4ff');
      P.stoneLantern(g, 104, 140, '#8ea0bc'); P.stoneLantern(g, 216, 140, '#8ea0bc');
      // 5. 右側覆霜古靈樹＋暖紅狐燈（冰藍與暖紅形成絕美仙俠對比）
      const tx = 272, ty = 142;
      g.fillStyle = '#3a3038'; g.fillRect(tx - 6, ty - 72, 12, 72);
      g.fillStyle = '#5a4e58'; g.fillRect(tx - 6, ty - 72, 3, 72);
      for (const [bx, by, r] of [[tx - 26, ty - 84, 16], [tx, ty - 92, 20], [tx + 22, ty - 82, 16], [tx - 12, ty - 74, 14], [tx + 14, ty - 72, 14]]) {
        BGX.disc(g, bx, by + 2, r, '#4c6c94');
        BGX.disc(g, bx, by, r, '#88b4dc');
        BGX.disc(g, bx - 1, by - 3, Math.round(r * 0.72), '#e6f4ff');
      }
      // 樹上垂掛暖紅燈籠與冰稜
      const L = [{ x: 160, y: 108, c: '#a8e4ff', r: 22 }];
      for (const [lx, ly] of [[tx - 32, ty - 66], [tx - 14, ty - 58], [tx + 10, ty - 64], [tx + 28, ty - 58]]) {
        g.fillStyle = '#c83428'; g.fillRect(lx, ly - 10, 1, 10);
        P.lantern(g, lx, ly + 2, '#f04e38', true);
        L.push({ x: lx, y: ly + 2, c: '#ffb868', r: 10 });
      }
      // 空中飄浮冰藍狐火光點
      for (const [fx, fy] of [[42, 92], [86, 78], [134, 84], [202, 76], [236, 98]]) {
        P.ditherGlow(g, fx, fy, 9, '#98e0ff', 0.4);
        g.fillStyle = '#ffffff'; g.fillRect(fx, fy, 2, 2);
      }
      return { L, fx: ['sparkles', 'fog'] };
    },

    // 摘星台(深層)・天河斷岸（原 OLD -> 全新獨立宇宙斷崖與碎裂渾天星台，同時用於 x5）
    x4(g, R) {
      // 1. 深邃星淵宇宙夜空＋璀璨斜向星河
      P.ditherGrad(g, 0, 180, ['#040310', '#0c0826', '#1a1246', '#2a1c64', '#160e38']);
      P.milkyWay(g, R, -10, 152, 330, 10, 38, '#5a68d4', '#f0e8ff');
      P.stars(g, R, 160, 174, '#dce4ff', '#ffe8a8');
      // 2. 拖尾流星雨（精細像素漸淡尾跡，取代舊版四根生硬黃線）
      for (const [mx, my, len] of [[68, 14, 34], [148, 8, 42], [238, 18, 36], [286, 36, 26]]) {
        for (let k = 0; k < len; k++) {
          const t = k / len;
          const px = Math.round(mx - k * 0.72), py = Math.round(my + k * 0.92);
          g.fillStyle = t < 0.15 ? '#ffffff' : t < 0.45 ? '#ffe698' : '#7888d8';
          g.fillRect(px, py, t < 0.2 ? 2 : 1, 1);
        }
        g.fillStyle = '#ffffff'; g.fillRect(mx, my, 2, 2);
      }
      // 3. 懸浮於深淵中的裂紋黃金渾天儀（純像素環）
      P.ditherGlow(g, 160, 82, 48, '#a0c0ff', 0.36);
      P.ditherGlow(g, 160, 82, 24, '#fff2b0', 0.48);
      P.pxRing(g, 160, 82, 34, 34, 0, '#d8b25c');
      P.pxRing(g, 160, 82, 34, 12, 0.24, '#f4d884');
      P.pxRing(g, 160, 82, 12, 34, -0.2, '#b48c40');
      P.pxRing(g, 160, 82, 24, 24, 0, '#8ca8e8');
      BGX.disc(g, 160, 82, 5, '#fff6c8');
      // 4. 斷裂的白玉天河斷岸（主平台＋右側浮空碎岩）
      P.cloudSea(g, R, 154, 28, '#9aa2d4', '#585c94', '#262450');
      // 主斷岸白玉台
      for (let y = 138; y < 164; y++) {
        const t = (y - 138) / 26;
        const left = Math.round(14 + t * 24), right = Math.round(236 - t * 30 + Math.sin(y * 0.4) * 4);
        g.fillStyle = y < 141 ? '#f4f4fc' : y < 146 ? '#cfcce4' : '#7c7aa4';
        g.fillRect(left, y, right - left, 1);
      }
      // 浮空斷裂白玉石塊（右方與左方）
      for (const [fx, fy, fw, fh] of [[254, 134, 34, 10], [276, 118, 22, 8], [244, 152, 18, 7], [20, 122, 20, 7]]) {
        g.fillStyle = '#ececf8'; g.fillRect(fx, fy, fw, 2);
        g.fillStyle = '#b4b2d4'; g.fillRect(fx + 1, fy + 2, fw - 2, fh - 3);
        g.fillStyle = '#686692'; g.fillRect(fx + 3, fy + fh - 1, fw - 6, 2);
      }
      // 斷岸白玉石燈籠
      P.stoneLantern(g, 48, 139, '#d4d2e4');
      P.stoneLantern(g, 214, 139, '#d4d2e4');
      return { L: [{ x: 160, y: 82, c: '#e0d8ff', r: 30 }, { x: 48, y: 126, c: '#a0c8ff', r: 10 }, { x: 214, y: 126, c: '#a0c8ff', r: 10 }], fx: ['sparkles', 'lights'] };
    },

    // 虎牢古關・古關殘道：血月關山、精細殘破磚石城堞、破舊旌旗、拒馬長槍與枯骨
    h1(g, R) {
      P.ditherGrad(g, 0, 124, ['#160508', '#340e12', '#5e1e1a', '#883624']);
      P.moon(g, 244, 32, 12, '#f67c56', '#ff9468', '#421614');
      P.cloud(g, 38, 32, 74, 12, '#8c3c2c', '#5e221c', '#341010');
      P.cloud(g, 168, 44, 52, 9, '#7a3026', '#4c1a16', '#2a0e0e');
      P.peaks(g, R, 122, 44, '#2c1214', { lit: '#5c2822', dark: '#18080a', mist: '#9a442e', mistH: 14, mistA: 0.36, count: 5 });
      // 精細殘破磚石古關城牆（帶堞口、箭垛、崩塌缺口、磚縫與受光頂面）
      const segs = [[0, 62, 52], [62, 44, 32], [106, 68, 56], [174, 38, 22], [212, 62, 48], [274, 46, 38]];
      for (const [sx, sw, sh] of segs) {
        const top = 124 - sh;
        g.fillStyle = '#483028'; g.fillRect(sx, top, sw, sh);
        g.fillStyle = '#6c483a'; g.fillRect(sx, top, sw, 2);
        g.fillStyle = '#2c1c18'; g.fillRect(sx + sw - 3, top, 3, sh);
        // 磚石橫縫與豎縫
        for (let y = top + 7, row = 0; y < 124; y += 7, row++) {
          g.fillStyle = '#301e1a'; g.fillRect(sx, y, sw, 1);
          for (let bx = sx + (row % 2) * 8; bx < sx + sw; bx += 16) g.fillRect(bx, y, 1, 7);
        }
        // 城堞垛口（較高段保留完整堞口）
        if (sh >= 42) {
          for (let cx = sx + 2; cx < sx + sw - 8; cx += 14) {
            g.fillStyle = '#52362c'; g.fillRect(cx, top - 6, 9, 6);
            g.fillStyle = '#785040'; g.fillRect(cx, top - 6, 9, 1);
            g.fillStyle = '#1e1210'; g.fillRect(cx + 4, top - 4, 1, 3); // 箭孔
          }
        }
      }
      // 戰場黃土殘道與碎石
      P.ground(g, 124, '#3c2a1c', '#503a26', R, 170);
      // 殘破軍旗（含旗桿、破口布面、金色紋飾與陰影）
      for (const [bx, by, h] of [[48, 102, 32], [136, 96, 36], [214, 106, 30], [286, 98, 34]]) {
        g.fillStyle = '#3a2216'; g.fillRect(bx - 1, by - 4, 2, h + 18);
        g.fillStyle = '#d4a648'; g.fillRect(bx - 1, by - 6, 2, 2);
        g.fillStyle = '#8e1c14'; g.fillRect(bx + 1, by, 11, h - 6);
        g.fillStyle = '#b62a1e'; g.fillRect(bx + 1, by, 4, h - 8);
        g.fillStyle = '#e8c058'; g.fillRect(bx + 4, by + 5, 4, h - 18);
        // 旗尾撕裂破口
        g.fillStyle = '#64120e'; g.fillRect(bx + 1, by + h - 6, 3, 4); g.fillRect(bx + 6, by + h - 6, 4, 3);
      }
      // 拒馬木樁、折斷長槍與白骨
      for (const rx of [82, 246]) {
        BGX.line(g, rx - 8, 146, rx + 8, 134, '#5a3a24', 2);
        BGX.line(g, rx + 8, 146, rx - 8, 134, '#442a1a', 2);
      }
      BGX.line(g, 170, 152, 182, 134, '#5a3a22', 1); g.fillStyle = '#b4bac2'; g.fillRect(181, 131, 2, 4);
      BGX.bones(g, R, 90, 160); BGX.bones(g, R, 250, 170); BGX.skull(g, 180, 166);
      P.frameRocks(g, '#1c100c', '#4c2e22');
      return { L: [{ x: 244, y: 32, c: '#ff8050', r: 16 }], fx: ['dust', 'fogRed'] };
    },

    // 虎牢古關・烽火台（原 OLD -> 全新精繪）：關山夜幕、石砌雉堞長城、高聳烽燧敵樓與沖天狼煙大火
    h2(g, R) {
      P.ditherGrad(g, 0, 136, ['#160506', '#360e0e', '#621e14', '#94361c']);
      P.stars(g, R, 24, 46, '#ffd8c0');
      // 滾滾狼煙（從烽火台頂部向右上方飄散的像素煙雲）
      P.cloud(g, 164, 10, 84, 16, '#482420', '#2e1616', '#1c0c0e');
      P.cloud(g, 214, 2, 92, 18, '#381c1a', '#241012', '#160a0c');
      // 遠處赤霞峻嶺
      P.peaks(g, R, 128, 42, '#2a1010', { lit: '#5a241a', dark: '#160608', mist: '#a84424', mistH: 14, mistA: 0.36, count: 5 });
      // 高聳烽火台本體（梯形收分石台、木構挑檐、箭窗與火盆台）
      for (let y = 34; y < 140; y++) {
        const t = (y - 34) / 106;
        const hw = Math.round(34 + t * 14);
        g.fillStyle = '#5a3c2c'; g.fillRect(160 - hw, y, hw * 2, 1);
        g.fillStyle = '#7c543e'; g.fillRect(160 - hw, y, 6, 1);
        g.fillStyle = '#36221a'; g.fillRect(160 + hw - 7, y, 7, 1);
        if (y % 9 === 0) { g.fillStyle = '#38241a'; g.fillRect(160 - hw, y, hw * 2, 1); }
      }
      // 台頂木構挑檐與護牆堞口
      g.fillStyle = '#341e14'; g.fillRect(118, 30, 84, 6);
      g.fillStyle = '#7e563c'; g.fillRect(118, 30, 84, 2);
      for (let cx = 120; cx < 200; cx += 12) { g.fillStyle = '#5e3e2c'; g.fillRect(cx, 24, 8, 6); g.fillStyle = '#8e6246'; g.fillRect(cx, 24, 8, 1); }
      // 塔身箭窗與木梯
      g.fillStyle = '#180c0a'; g.fillRect(156, 56, 8, 14); g.fillRect(156, 86, 8, 14);
      g.fillStyle = '#ff9838'; g.fillRect(158, 60, 4, 6); // 內透火光
      // 台頂熊熊狼煙烽火盆＋耀眼火光暈
      P.ditherGlow(g, 160, 18, 46, '#ff8830', 0.52);
      P.ditherGlow(g, 160, 18, 22, '#ffe070', 0.56);
      g.fillStyle = '#2c1c14'; g.fillRect(142, 20, 36, 6);
      g.fillStyle = '#e84814'; g.fillRect(145, 13, 30, 8);
      g.fillStyle = '#ff9624'; g.fillRect(149, 9, 22, 10);
      g.fillStyle = '#ffe868'; g.fillRect(153, 10, 14, 7);
      g.fillStyle = '#fffce0'; g.fillRect(157, 12, 6, 4);
      // 前景關城堞牆（左右延伸）
      for (const [x0, x1] of [[0, 126], [194, 320]]) {
        g.fillStyle = '#482e24'; g.fillRect(x0, 114, x1 - x0, 34);
        g.fillStyle = '#6c4636'; g.fillRect(x0, 114, x1 - x0, 2);
        for (let y = 122; y < 148; y += 8) { g.fillStyle = '#2e1c16'; g.fillRect(x0, y, x1 - x0, 1); }
        for (let cx = x0 + 4; cx < x1 - 8; cx += 16) {
          g.fillStyle = '#523428'; g.fillRect(cx, 106, 10, 8);
          g.fillStyle = '#7c523e'; g.fillRect(cx, 106, 10, 1);
        }
      }
      P.ground(g, 142, '#3a2618', '#4e3422', R, 120);
      return { L: [{ x: 160, y: 16, c: '#ff8a34', r: 34, flame: true, fc: '#ffb848' }], fx: ['embers'] };
    },

    // 虎牢古關・甕城（原 OLD -> 全新精繪）：四面高牆透視包圍、鐵閘拱門、垛口木楯、滿地羽箭殘盾
    h2b(g, R) {
      P.ditherGrad(g, 0, 56, ['#180508', '#380e10', '#5a1c16']);
      P.moon(g, 160, 22, 10, '#f47856', '#ff9068', '#3a1210');
      // 1. 正面高大甕城北牆（磚石紋理＋城堞＋木架箭垛）
      P.masonryWall(g, R, 46, 130, '#402c26', { bh: 9, bw: 22, specks: 65 });
      for (let cx = 44; cx < 276; cx += 14) {
        g.fillStyle = '#48322a'; g.fillRect(cx, 38, 9, 8);
        g.fillStyle = '#6e4c3e'; g.fillRect(cx, 38, 9, 1);
      }
      // 中央鐵閘拱門（深凹石券＋降下的鐵柵門）
      g.fillStyle = '#120808'; g.fillRect(138, 84, 44, 46);
      BGX.disc(g, 160, 84, 22, '#120808');
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.04) {
        g.fillStyle = '#6c4e40'; g.fillRect(Math.round(160 + Math.cos(a) * 23) - 1, Math.round(84 + Math.sin(a) * 23) - 1, 3, 3);
      }
      // 鐵柵格網
      for (let gx = 144; gx <= 176; gx += 6) { g.fillStyle = '#383436'; g.fillRect(gx, 66, 2, 50); g.fillStyle = '#646064'; g.fillRect(gx, 66, 1, 50); }
      for (let gy = 78; gy <= 110; gy += 10) { g.fillStyle = '#383436'; g.fillRect(140, gy, 40, 2); }
      // 2. 左右兩側透視包圍高牆（營造「請君入甕」的深井壓迫感）
      for (let x = 0; x < 68; x++) {
        const t = x / 68, top = Math.round(10 + t * 36), bot = Math.round(176 - t * 46);
        const col = P.mix('#221410', '#3c2822', t);
        g.fillStyle = col; g.fillRect(x, top, 1, bot - top);
        g.fillStyle = '#5c3e32'; g.fillRect(x, top, 1, 2);
        if (x % 12 === 0) { g.fillStyle = '#180c0a'; g.fillRect(x, top + 6, 1, bot - top - 6); }
      }
      for (let x = 252; x < 320; x++) {
        const t = (319 - x) / 68, top = Math.round(10 + t * 36), bot = Math.round(176 - t * 46);
        const col = P.mix('#221410', '#3c2822', t);
        g.fillStyle = col; g.fillRect(x, top, 1, bot - top);
        g.fillStyle = '#5c3e32'; g.fillRect(x, top, 1, 2);
        if (x % 12 === 0) { g.fillStyle = '#180c0a'; g.fillRect(x, top + 6, 1, bot - top - 6); }
      }
      // 側牆箭孔與懸弩架
      for (const [ax, ay] of [[24, 58], [46, 70], [296, 58], [274, 70]]) {
        g.fillStyle = '#0e0606'; g.fillRect(ax - 2, ay - 4, 4, 9);
        g.fillStyle = '#6c4a32'; g.fillRect(ax - 5, ay, 10, 2);
      }
      // 3. 旌旗與城門雙火炬
      BGX.banner(g, 122, 54, 10, 28, '#8a1c14');
      BGX.banner(g, 198, 54, 10, 28, '#8a1c14');
      P.ditherGlow(g, 118, 96, 22, '#ff9038', 0.44);
      P.ditherGlow(g, 202, 96, 22, '#ff9038', 0.44);
      BGX.torch(g, 118, 100); BGX.torch(g, 202, 100);
      // 4. 甕城焦土地面、插滿斜箭、殘盾與骸骨
      P.ground(g, 130, '#3a2a1c', '#4e3824', R, 150);
      for (let i = 0; i < 30; i++) {
        const ax = 66 + R() * 188, ay = 136 + R() * 38;
        const tilt = i % 2 ? -4 : 4;
        BGX.line(g, ax, ay, ax + tilt, ay - 9, '#6a4a2c', 1);
        g.fillStyle = '#e8dcc8'; g.fillRect(Math.round(ax + tilt - 1), Math.round(ay - 11), 3, 2);
      }
      // 殘破木盾
      BGX.disc(g, 92, 158, 6, '#5a3622'); BGX.disc(g, 92, 158, 4, '#8c281c'); g.fillStyle = '#d4b054'; g.fillRect(91, 157, 2, 2);
      BGX.bones(g, R, 116, 162); BGX.skull(g, 212, 168);
      return { L: [{ x: 118, y: 96, c: '#ff9040', r: 14, flame: true }, { x: 202, y: 96, c: '#ff9040', r: 14, flame: true }], fx: ['dust', 'fogRed'] };
    },

    // 虎牢古關・白門樓：赤霞雄關重簷飛角樓、磚石城台與鐵釘大門、鎏金匾額、戰旗烈火
    h3(g, R) {
      P.ditherGrad(g, 0, 122, ['#10060a', '#280e12', '#4c1c1c', '#742e24']);
      P.stars(g, R, 32, 48, '#ffdcc8');
      P.moon(g, 54, 28, 11, '#f4e8ce', '#ffcaa0', '#381416');
      P.peaks(g, R, 118, 42, '#2a1216', { lit: '#542422', dark: '#18080c', mist: '#8e4032', mistH: 14, mistA: 0.34, count: 5 });
      // 1. 雄偉青灰磚石城台（帶收分斜角、堞口與石拱券門）
      g.fillStyle = '#4a3a36'; g.fillRect(32, 74, 256, 66);
      g.fillStyle = '#6a564e'; g.fillRect(32, 74, 256, 3);
      for (let y = 82; y < 140; y += 8) {
        g.fillStyle = '#302220'; g.fillRect(32, y, 256, 1);
        for (let x = 32 + ((y / 8) % 2) * 10; x < 288; x += 20) g.fillRect(x, y, 1, 8);
      }
      // 城台頂部堞口
      for (let cx = 34; cx < 286; cx += 14) {
        if (cx > 56 && cx < 252) continue;
        g.fillStyle = '#56443e'; g.fillRect(cx, 68, 9, 6);
        g.fillStyle = '#78625a'; g.fillRect(cx, 68, 9, 1);
      }
      // 城門拱洞＋厚重朱漆包鐵城門扉
      g.fillStyle = '#120a0a'; g.fillRect(130, 98, 60, 42);
      BGX.disc(g, 160, 98, 30, '#120a0a');
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.03) {
        g.fillStyle = '#78645c'; g.fillRect(Math.round(160 + Math.cos(a) * 31) - 1, Math.round(98 + Math.sin(a) * 31) - 1, 3, 3);
      }
      // 半掩門扉與銅釘
      g.fillStyle = '#381410'; g.fillRect(132, 98, 12, 42); g.fillRect(176, 98, 12, 42);
      for (let my = 104; my < 136; my += 8) { g.fillStyle = '#c89e48'; g.fillRect(136, my, 2, 2); g.fillRect(182, my, 2, 2); }
      // 2. 重簷翹角古關樓（朱紅廊柱、雕欄、飛簷青瓦與鎏金脊獸）
      g.fillStyle = '#5c2018'; g.fillRect(64, 44, 192, 30);
      // 廊柱與欄杆
      for (let x = 68; x <= 252; x += 26) {
        g.fillStyle = '#923426'; g.fillRect(x, 44, 4, 30);
        g.fillStyle = '#c04e38'; g.fillRect(x, 44, 1, 30);
      }
      g.fillStyle = '#843022'; g.fillRect(62, 66, 196, 3); g.fillStyle = '#d4a64a'; g.fillRect(62, 66, 196, 1);
      // 下層主屋簷（弧形飛簷翹角＋瓦壟）
      for (let k = 0; k < 12; k++) {
        const cw = 236 - k * 7;
        const x0 = 160 - (cw >> 1), y = 45 - k;
        g.fillStyle = k === 11 ? '#e2b652' : k < 2 ? '#22100e' : '#3a1e1a';
        g.fillRect(x0, y, cw, 1);
        if (k >= 2 && k < 10) {
          g.fillStyle = '#583028';
          for (let vx = x0 + 4; vx < x0 + cw - 4; vx += 6) g.fillRect(vx, y, 2, 1);
        }
      }
      // 飛簷翹角＋屋脊吻獸
      for (const s of [-1, 1]) {
        g.fillStyle = '#562e26'; g.fillRect(160 + s * 119 - (s > 0 ? 1 : 5), 40, 6, 3);
        g.fillStyle = '#e8be58'; g.fillRect(160 + s * 121 - (s > 0 ? 1 : 2), 38, 3, 2);
        g.fillStyle = '#e8be58'; g.fillRect(160 + s * 76 - 2, 31, 4, 4);
      }
      // 金框「白門樓」匾額
      g.fillStyle = '#24120c'; g.fillRect(134, 48, 52, 15);
      g.fillStyle = '#e4bc5c'; g.fillRect(135, 49, 50, 13);
      g.fillStyle = '#28140e'; g.fillRect(137, 51, 46, 9);
      for (let i = 0; i < 3; i++) {
        const bx = 143 + i * 14;
        g.fillStyle = '#f4d67c'; g.fillRect(bx, 53, 7, 1); g.fillRect(bx + 3, 52, 1, 7); g.fillRect(bx + 1, 56, 5, 1); g.fillRect(bx, 58, 7, 1);
      }
      P.ground(g, 140, '#2a2020', '#3e302e', R, 130, 'stone');
      P.ditherGlow(g, 110, 116, 22, '#ff9038', 0.44);
      P.ditherGlow(g, 210, 116, 22, '#ff9038', 0.44);
      BGX.torch(g, 110, 120); BGX.torch(g, 210, 120);
      BGX.banner(g, 70, 76, 12, 42, '#921e14'); BGX.banner(g, 250, 76, 12, 42, '#921e14');
      return { L: [{ x: 110, y: 116, c: '#ff9040', r: 14, flame: true }, { x: 210, y: 116, c: '#ff9040', r: 14, flame: true }], fx: ['embers'] };
    },

    // 虎牢古關(深層)・萬骨古陣（原 OLD -> 全新獨立血月古戰場戰鼓陣，同時用於 h5）
    h4(g, R) {
      P.ditherGrad(g, 0, 128, ['#120306', '#2e080c', '#581414', '#84241a']);
      P.moon(g, 252, 32, 14, '#f06848', '#ff7850', '#3c0e10');
      P.cloud(g, 52, 28, 76, 12, '#782622', '#4a1414', '#280a0c');
      P.peaks(g, R, 126, 40, '#240c0e', { lit: '#541e1c', dark: '#140608', mist: '#963226', mistH: 16, mistA: 0.4, count: 5 });
      // 遠處斷壁軍營剪影
      for (const [rx, rw, rh] of [[18, 40, 26], [260, 44, 28]]) {
        g.fillStyle = '#220e0e'; g.fillRect(rx, 126 - rh, rw, rh);
        for (let cx = rx; cx < rx + rw - 4; cx += 10) g.fillRect(cx, 126 - rh - 5, 6, 5);
      }
      // 滿地兵戈與骸骨古陣地面
      P.ground(g, 126, '#281814', '#3c241c', R, 160);
      // 環繞古陣的殘破戰旗與插地長戟
      for (const [bx, by, h] of [[28, 78, 36], [76, 70, 42], [116, 74, 34], [204, 74, 34], [244, 70, 42], [292, 78, 36]]) {
        g.fillStyle = '#382014'; g.fillRect(bx, by - 4, 2, h + 26);
        g.fillStyle = '#841610'; g.fillRect(bx + 2, by, 10, h - 6);
        g.fillStyle = '#dcb048'; g.fillRect(bx + 5, by + 6, 3, h - 18);
      }
      for (const sx of [46, 102, 134, 186, 222, 274]) {
        const tilt = sx < 160 ? -5 : 5;
        BGX.line(g, sx, 138, sx + tilt, 106, '#4c3424', 1);
        g.fillStyle = '#aeb6c0'; g.fillRect(sx + tilt - 1, 102, 3, 6);
      }
      // 中央高台巨型古戰鼓（雕木龍架＋舊牛皮鼓面＋朱紅戰紋）
      const gx = 160, gy = 114;
      g.fillStyle = '#2c1810'; g.fillRect(gx - 22, gy + 16, 44, 6);
      g.fillStyle = '#5a321e'; g.fillRect(gx - 20, gy - 14, 4, 34); g.fillRect(gx + 16, gy - 14, 4, 34);
      g.fillStyle = '#7e482a'; g.fillRect(gx - 24, gy - 16, 48, 4);
      // 戰鼓鼓身與鼓面
      BGX.disc(g, gx, gy, 18, '#5a1e16');
      BGX.disc(g, gx, gy, 15, '#c8a878');
      BGX.disc(g, gx, gy, 13, '#e2cc9c');
      // 鼓面古老戰徽與裂痕
      P.pxRing(g, gx, gy, 9, 9, 0, '#9c281c');
      g.fillStyle = '#9c281c'; g.fillRect(gx - 4, gy - 1, 9, 2); g.fillRect(gx - 1, gy - 4, 2, 9);
      // 骸骨丘與雙座青銅戰場火盆
      for (let i = 0; i < 10; i++) BGX.bones(g, R, 24 + R() * 272, 144 + R() * 28);
      for (let i = 0; i < 8; i++) BGX.skull(g, 32 + R() * 256, 142 + R() * 28);
      for (const bx of [72, 248]) {
        P.ditherGlow(g, bx, 142, 26, '#ff7a28', 0.46);
        BGX.brazier(g, bx, 156, '#4e3c2e');
        g.fillStyle = '#ff7020'; g.fillRect(bx - 5, 141, 11, 3);
        g.fillStyle = '#ffe068'; g.fillRect(bx - 3, 139, 7, 3);
      }
      return { L: [{ x: 72, y: 142, c: '#ff8038', r: 18, flame: true }, { x: 248, y: 142, c: '#ff8038', r: 18, flame: true }, { x: 252, y: 32, c: '#ff6848', r: 18 }], fx: ['embers', 'fogRed'] };
    },

    // 歸墟海眼・沉船墓場：深海天光水柱、遠處礁峰、弧形龍骨破沉船（含船肋、破帆、錨鏈）、珊瑚幽燈
    gx1(g, R) {
      P.ditherGrad(g, 0, 134, ['#02101a', '#062432', '#0c3e4c', '#165460']);
      // 深海穿透水面的微光柱
      g.save(); g.fillStyle = '#68d8e0';
      for (const sx of [54, 156, 258]) {
        for (let y = 0; y < 134; y++) {
          const cx = sx + y * 0.16, row = BAYER4[y & 3];
          g.globalAlpha = 0.12 * (1 - y / 150);
          for (let dx = -12; dx <= 12; dx++) {
            const px = Math.round(cx + dx);
            if (px >= 0 && px < 320 && (1 - Math.abs(dx) / 13) * 7 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      P.peaks(g, R, 132, 34, '#082834', { lit: '#164a58', dark: '#041620', mist: '#287680', mistH: 14, mistA: 0.34, count: 4 });
      // 精繪弧形古木沉船殘骸（非平面方盒，含翹首船艏、木板縫、裸露船肋、斷桅與破帆）
      const drawWreck = (cx, baseY, w, h, dir, col) => {
        const hi = P.shade(col, 0.28), lo = P.shade(col, -0.35), deep = P.shade(col, -0.55);
        // 斷裂主桅與斜桅索、殘破船帆
        const mx = cx + dir * Math.round(w * 0.12);
        g.fillStyle = deep; g.fillRect(mx - 2, baseY - h - 54, 4, 58);
        g.fillStyle = hi; g.fillRect(mx - 2, baseY - h - 54, 1, 56);
        // 橫桁與破爛垂帆
        BGX.line(g, mx - 24, baseY - h - 38, mx + 22, baseY - h - 32, col, 2);
        g.save(); g.globalAlpha = 0.65;
        for (let sx = mx - 18; sx <= mx + 16; sx += 2) {
          const slen = 12 + Math.round(Math.sin(sx * 0.35) * 6 + ((sx * 7) & 5));
          g.fillStyle = sx % 4 === 0 ? '#5c7874' : '#3a5454';
          g.fillRect(sx, baseY - h - 35, 2, slen);
        }
        g.restore();
        // 船艏斜桅
        BGX.line(g, cx + dir * (w >> 1), baseY - h + 2, cx + dir * ((w >> 1) + 22), baseY - h - 18, hi, 2);
        // 弧形船體木板
        for (let dy = 0; dy < h; dy++) {
          const t = dy / h; // 0: 船舷頂, 1: 船底龍骨
          const halfW = Math.round((w * 0.5) * (1 - t * t * 0.36));
          const tiltShift = Math.round(dir * t * 5);
          const x0 = cx - halfW + tiltShift, y = baseY - h + dy;
          g.fillStyle = dy % 5 === 0 ? deep : dy < 4 ? hi : col;
          g.fillRect(x0, y, halfW * 2, 1);
          g.fillStyle = lo; g.fillRect(x0 + halfW * 2 - 6, y, 6, 1);
        }
        // 船體破洞與裸露彎曲船肋
        const hx = cx - dir * 10, hy = baseY - Math.round(h * 0.55);
        g.fillStyle = '#05161e'; g.fillRect(hx - 12, hy - 5, 24, 12);
        for (let rx = hx - 9; rx <= hx + 9; rx += 5) {
          g.fillStyle = hi; g.fillRect(rx, hy - 6, 2, 14);
        }
        // 船尾舵樓
        const sx = cx - dir * Math.round(w * 0.34);
        g.fillStyle = col; g.fillRect(sx - 12, baseY - h - 12, 24, 13);
        g.fillStyle = hi; g.fillRect(sx - 14, baseY - h - 13, 28, 2);
        g.fillStyle = '#20484e'; g.fillRect(sx - 6, baseY - h - 8, 4, 4); g.fillRect(sx + 2, baseY - h - 8, 4, 4);
      };
      drawWreck(62, 136, 92, 28, 1, '#4a3422');
      drawWreck(246, 138, 108, 32, -1, '#543a26');
      // 船側鐵錨
      g.fillStyle = '#38464c'; g.fillRect(142, 138, 2, 14); g.fillRect(137, 148, 12, 2); g.fillRect(136, 146, 2, 3); g.fillRect(148, 146, 2, 3);
      // 海床細沙、珊瑚、發光海藻與骸骨
      P.ground(g, 132, '#143438', '#224a4c', R, 150);
      for (let i = 0; i < 8; i++) {
        const kx = 14 + i * 40 + Math.floor(R() * 16), kh = 12 + Math.floor(R() * 14);
        for (let k = 0; k < kh; k++) {
          g.fillStyle = i % 2 ? '#247a6c' : '#1e6664';
          g.fillRect(kx + Math.round(Math.sin(k * 0.45) * 2), 162 - k, 2, 1);
        }
      }
      for (let i = 0; i < 6; i++) AGX.coral(g, R, 18 + R() * 284, 150 + R() * 24, 8 + R() * 10, i % 2 ? '#38a496' : '#d86e7e');
      for (let i = 0; i < 4; i++) BGX.bones(g, R, 30 + R() * 260, 152 + R() * 18);
      P.ditherGlow(g, 96, 98, 20, '#50f0d4', 0.44);
      P.ditherGlow(g, 224, 94, 20, '#50f0d4', 0.44);
      P.lantern(g, 96, 98, '#40e0c0', true); P.lantern(g, 224, 94, '#40e0c0', true);
      return { L: [{ x: 96, y: 98, c: '#60f0d0', r: 14 }, { x: 224, y: 94, c: '#60f0d0', r: 14 }], fx: ['drips', 'wispsBlue'] };
    },

    // 歸墟海眼・逆流水宮（原 OLD -> 全新精繪）：倒掛翡翠龍宮飛簷、逆流而上的星光水簾、雕花玉柱與海扇珊瑚
    gx2(g, R) {
      P.ditherGrad(g, 0, 152, ['#041422', '#082c3e', '#0e4456', '#165a6a']);
      // 逆流向上飄升的細碎水簾與光柱
      g.save(); g.fillStyle = '#70e8f4';
      for (const sx of [68, 160, 252]) {
        for (let y = 0; y < 150; y++) {
          const row = BAYER4[y & 3];
          g.globalAlpha = 0.1 * (y / 150);
          for (let dx = -14; dx <= 14; dx++) {
            const px = sx + dx;
            if ((1 - Math.abs(dx) / 15) * 7 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      // 倒懸於穹頂的古代翡翠宮殿剪影（呼應「倒掛的水宮」劇情！）
      g.fillStyle = '#0c3040'; g.fillRect(0, 0, 320, 14);
      for (const [px, w] of [[160, 96], [62, 56], [258, 56]]) {
        // 倒掛宮殿屋頂（飛簷朝下）
        for (let k = 0; k < 10; k++) {
          const cw = w - k * 5;
          g.fillStyle = k === 0 ? '#48a4b0' : '#184e5e';
          g.fillRect(px - (cw >> 1), 14 + k, cw, 1);
        }
        g.fillStyle = '#123e4e'; g.fillRect(px - (w >> 2), 24, w >> 1, 18);
      }
      // 向上逆流的靈水細線與氣泡
      for (let i = 0; i < 42; i++) {
        const bx = Math.floor(R() * 318), by = Math.floor(R() * 144);
        g.fillStyle = i % 3 === 0 ? '#b8fbff' : '#3a98ac';
        g.fillRect(bx, by, 1, 4 + Math.floor(R() * 8));
      }
      // 四根雕花青玉水宮大柱（倒掛柱頭＋底部柱礎＋藤壺青苔）
      for (const px of [30, 100, 220, 290]) {
        P.pillar(g, px, 150, 14, 150, '#2e727e');
        for (const by of [36, 94, 134]) {
          g.fillStyle = '#58b4be'; g.fillRect(px - 8, by, 16, 2);
          g.fillStyle = '#143c48'; g.fillRect(px - 8, by + 2, 16, 1);
        }
      }
      // 中央發光歸墟水珠祭光
      P.ditherGlow(g, 160, 82, 42, '#60ecff', 0.42);
      P.pxRing(g, 160, 82, 18, 18, 0, '#78e8f8');
      BGX.disc(g, 160, 82, 5, '#b8fcff');
      // 藻石玉磚宮地與絢麗深海珊瑚海扇
      P.ground(g, 150, '#144048', '#225860', R, 110, 'stone');
      for (let i = 0; i < 12; i++) {
        AGX.coral(g, R, 12 + i * 26 + R() * 10, 156 + R() * 16, 10 + R() * 14, i % 3 === 0 ? '#ea6c8c' : i % 3 === 1 ? '#f4a448' : '#4ce0c4');
      }
      for (const [lx, ly] of [[65, 46], [255, 46]]) {
        P.ditherGlow(g, lx, ly, 16, '#ffb878', 0.36);
        P.lantern(g, lx, ly, '#f09448', true);
      }
      return { L: [{ x: 160, y: 82, c: '#80f0ff', r: 22 }, { x: 65, y: 46, c: '#ffb080', r: 10 }, { x: 255, y: 46, c: '#ffb080', r: 10 }], fx: ['wispsBlue', 'sparkles'] };
    },

    // 歸墟海眼・鯨骨迴廊（原 OLD -> 全新精繪）：立體巨鯨肋骨透視拱廊、脊骨穹頂、幽光海藻與盡頭暖光
    gx2b(g, R) {
      P.ditherGrad(g, 0, 152, ['#020a12', '#041a24', '#082c36', '#0c3c44']);
      // 遠方深海盡頭的暖金幽光（指引迴廊深處）
      P.ditherGlow(g, 160, 122, 34, '#ffe898', 0.42);
      P.ditherGlow(g, 160, 122, 14, '#fff8d4', 0.5);
      // 透視巨鯨肋骨拱門（從遠到近6道，帶骨厚、頂部受光、內側暗影與骨縫）
      const drawRib = (rx, ry, thick, col) => {
        const hi = P.shade(col, 0.28), lo = P.shade(col, -0.38);
        const steps = Math.max(90, Math.round(rx * 2.2));
        for (let i = 0; i <= steps; i++) {
          const a = Math.PI + (i / steps) * Math.PI;
          const x = Math.round(160 + Math.cos(a) * rx);
          const y = Math.round(150 + Math.sin(a) * ry);
          if (x < -thick || x > 320 + thick || y < -thick || y > 160) continue;
          const t = Math.round(thick * (0.75 + 0.35 * Math.abs(Math.cos(a))));
          g.fillStyle = lo; g.fillRect(x - (t >> 1), y - (t >> 1), t, t);
          g.fillStyle = col; g.fillRect(x - (t >> 1), y - (t >> 1), Math.max(1, t - 1), Math.max(1, t - 1));
          if (Math.sin(a) < -0.2) { g.fillStyle = hi; g.fillRect(x - (t >> 1), y - (t >> 1), Math.max(1, t - 1), 1); }
        }
      };
      for (let k = 0; k < 6; k++) {
        const s = 0.26 + k * 0.16;
        const col = P.mix('#1c3c42', '#d6ccb4', Math.pow(k / 5, 0.85));
        drawRib(174 * s, 134 * s, 2 + Math.round(k * 1.1), col);
      }
      // 頂部巨鯨脊椎骨列（立體分節、棘突與陰影）
      for (let x = 4; x < 320; x += 14) {
        g.fillStyle = '#7c7868'; g.fillRect(x - 5, 6, 11, 10);
        g.fillStyle = '#c8bfa6'; g.fillRect(x - 4, 7, 9, 7);
        g.fillStyle = '#e8e0cc'; g.fillRect(x - 4, 7, 9, 2);
        g.fillStyle = '#9c9480'; g.fillRect(x - 1, 0, 3, 7); // 棘突
      }
      // 垂掛於肋骨縫間的發光翡翠海藻絲
      const L = [{ x: 160, y: 122, c: '#fff0a0', r: 16 }];
      for (let i = 0; i < 36; i++) {
        const sx = 12 + Math.floor(R() * 296), sy = 24 + Math.floor(R() * 106);
        const len = 6 + Math.floor(R() * 16);
        for (let k = 0; k < len; k++) {
          g.fillStyle = k % 3 === 0 ? '#98ffdf' : '#40d8b0';
          g.fillRect(sx + Math.round(Math.sin(k * 0.5) * 1.2), sy + k, 1, 1);
        }
        if (i % 9 === 0) { P.ditherGlow(g, sx, sy + (len >> 1), 10, '#58f8d0', 0.36); L.push({ x: sx, y: sy + 4, c: '#60f0d0', r: 8 }); }
      }
      P.ground(g, 150, '#0e282c', '#1a3c40', R, 110);
      return { L, fx: ['wispsBlue', 'drips'] };
    },

    // 歸墟海眼(深層)・海眼之底（原 OLD -> 全新獨立深海海眼旋渦絕淵，同時用於 gx5）
    gx4(g, R) {
      P.ditherGrad(g, 0, 156, ['#01030a', '#030c1a', '#061a2e', '#0a2a42']);
      // 兩側聳立的深淵玄武海溝峭壁
      for (let y = 0; y < 160; y++) {
        const wl = Math.round(52 + Math.sin(y * 0.08) * 12 + (y > 90 ? (y - 90) * 0.4 : 0));
        const wr = Math.round(52 + Math.cos(y * 0.09) * 12 + (y > 90 ? (y - 90) * 0.4 : 0));
        g.fillStyle = '#040a12'; g.fillRect(0, y, wl, 1); g.fillRect(320 - wr, y, wr, 1);
        g.fillStyle = '#14384c'; g.fillRect(wl - 2, y, 2, 1); g.fillRect(320 - wr, y, 2, 1);
      }
      // 中央巨型歸墟海眼旋渦（多層螺旋光流＋深邃黑瞳＋發光氣旋）
      P.ditherGlow(g, 160, 82, 68, '#28b4dc', 0.44);
      P.ditherGlow(g, 160, 82, 34, '#88f4ff', 0.5);
      for (let arm = 0; arm < 4; arm++) {
        const a0 = arm * Math.PI * 0.5;
        for (let t = 0; t < 1; t += 0.008) {
          const ang = a0 + t * Math.PI * 3.2;
          const rr = 8 + t * 58;
          const px = Math.round(160 + Math.cos(ang) * rr * 1.15);
          const py = Math.round(82 + Math.sin(ang) * rr * 0.72);
          g.fillStyle = t < 0.25 ? '#c4fcff' : t < 0.6 ? '#46c8e8' : '#185c7e';
          g.fillRect(px, py, t < 0.35 ? 2 : 1, 1);
        }
      }
      BGX.disc(g, 160, 82, 13, '#04121e');
      P.pxRing(g, 160, 82, 14, 14, 0, '#78f2ff');
      BGX.disc(g, 160, 82, 7, '#010408');
      // 懸浮深海螢光浮游微點
      for (let i = 0; i < 48; i++) {
        g.fillStyle = i % 3 === 0 ? '#a8f8ff' : '#3a90b0';
        g.fillRect(Math.floor(R() * 320), Math.floor(R() * 148), 1, 1);
      }
      // 海溝底沉沒古石柱殘骸與幽藍熱泉地裂
      P.ground(g, 152, '#071a26', '#102c3e', R, 100);
      P.pillar(g, 62, 158, 12, 36, '#1c4454');
      P.pillar(g, 260, 158, 12, 42, '#1c4454');
      for (const [fx, fy, w] of [[96, 162, 24], [148, 168, 30], [202, 160, 22]]) {
        g.fillStyle = '#38d8f0'; g.fillRect(fx, fy, w, 1);
        g.fillStyle = '#b4fbff'; g.fillRect(fx + 4, fy, Math.max(4, w - 10), 1);
      }
      return { L: [{ x: 160, y: 82, c: '#80f0ff', r: 28 }], fx: ['wispsBlue', 'drips'] };
    },

    // 流霞仙島(深層)・九霄瑤闕（原 OLD -> 全新獨立雲海丹霞仙宮大門，同時用於 w5）
    w4(g, R) {
      // 1. 瑰麗紫霞金晨天穹與飛鶴
      P.ditherGrad(g, 0, 126, ['#221848', '#4e3068', '#8e4e7a', '#d8827a', '#f6c28e']);
      P.stars(g, R, 34, 48, '#fff0e4');
      P.moon(g, 266, 28, 12, '#fff8e4', '#ffd8a8', '#68406c');
      P.cloud(g, 24, 24, 68, 11, '#ffe4d0', '#f4a8a0', '#a65c78');
      P.cloud(g, 146, 18, 56, 9, '#ffebd8', '#f6b4a4', '#b46a80');
      // 遠處仙島雲峰
      P.peaks(g, R, 122, 34, '#6a4468', { lit: '#be7682', dark: '#3e2648', mist: '#f8ccbe', mistH: 14, mistA: 0.44, count: 5, pavilion: true, pavLight: '#fff0a0' });
      // 翻湧霞光雲海
      P.cloudSea(g, R, 124, 34, '#fff4ec', '#e8c4d0', '#9c789c');
      // 2. 九霄瑤闕正殿仙門（雙重飛簷金瓦、朱紅宮柱、雕花白玉台階與仙光）
      P.ditherGlow(g, 160, 86, 54, '#ffe498', 0.46);
      // 白玉仙階與護欄
      for (let i = 0; i < 6; i++) {
        const y = 152 - i * 4, w = 136 - i * 10;
        g.fillStyle = '#f6f2f8'; g.fillRect(160 - (w >> 1), y, w, 3);
        g.fillStyle = '#b4aac4'; g.fillRect(160 - (w >> 1), y + 3, w, 1);
      }
      // 瑤闕朱紅巨柱（左右雙對）與門洞仙光（只填門洞寬度，完整保留後方紫霞仙山雲海！）
      for (let y = 66; y < 130; y++) {
        const t = (y - 66) / 64;
        g.fillStyle = P.mix('#fff8dc', '#f6c28a', t);
        g.fillRect(128, y, 64, 1);
      }
      P.ditherGlow(g, 160, 96, 36, '#fff4b8', 0.48);
      for (const px of [104, 126, 194, 216]) P.pillar(g, px, 130, 8, 68, '#c83a2a');
      g.fillStyle = '#6c2224'; g.fillRect(108, 66, 14, 64); g.fillRect(198, 66, 14, 64);
      g.fillStyle = '#d4a248'; g.fillRect(112, 74, 6, 46); g.fillRect(202, 74, 6, 46);
      g.fillStyle = '#e8c060'; g.fillRect(104, 64, 112, 4);
      // 第一層飛簷金瓦頂
      for (let k = 0; k < 10; k++) {
        const cw = 148 - k * 7;
        g.fillStyle = k === 9 ? '#fff0a4' : k < 2 ? '#8e5a1e' : '#dfaa3a';
        g.fillRect(160 - (cw >> 1), 64 - k, cw, 1);
      }
      // 上層重簷閣樓與頂部金瓦飛簷
      g.fillStyle = '#a83024'; g.fillRect(126, 38, 68, 17);
      g.fillStyle = '#2a1214'; g.fillRect(142, 42, 36, 10);
      g.fillStyle = '#f4d478'; g.fillRect(144, 44, 32, 6);
      g.fillStyle = '#5c2018'; for (let i = 0; i < 4; i++) g.fillRect(147 + i * 7, 45, 4, 4);
      for (let k = 0; k < 9; k++) {
        const cw = 104 - k * 6;
        g.fillStyle = k === 8 ? '#fff6c0' : k < 2 ? '#9a6422' : '#eab642';
        g.fillRect(160 - (cw >> 1), 38 - k, cw, 1);
      }
      // 翹角飛簷尖
      for (const s of [-1, 1]) {
        g.fillStyle = '#f8d468';
        g.fillRect(160 + s * 74 - (s > 0 ? 1 : 4), 59, 5, 2);
        g.fillRect(160 + s * 52 - (s > 0 ? 1 : 3), 34, 4, 2);
      }
      // 前景白玉廣場地面＋兩側雕欄與仙鶴剪影
      P.ground(g, 152, '#dcd4e4', '#ece8f4', R, 90, 'stone');
      for (const [cx, cy] of [[66, 52], [86, 44], [234, 48]]) {
        g.fillStyle = '#fff8f0'; g.fillRect(cx - 3, cy, 3, 1); g.fillRect(cx + 1, cy, 3, 1); g.fillRect(cx, cy + 1, 1, 1);
      }
      P.stoneLantern(g, 76, 154, '#e0d8e8'); P.stoneLantern(g, 244, 154, '#e0d8e8');
      return { L: [{ x: 160, y: 92, c: '#ffe8a4', r: 30 }, { x: 266, y: 28, c: '#ffe4b4', r: 16 }], fx: ['petals', 'sparkles'] };
    },

    // 鏡淵・碎鏡長廊（原 OLD -> 全新精繪）：幽紫拱廊、雕花銀框高鏡、裂紋鏡面幻影與鏡地倒影
    jy1(g, R) {
      P.ditherGrad(g, 0, 140, ['#0c071a', '#181030', '#261a48', '#34245e']);
      // 長廊石拱背景與立柱
      for (let x = 8; x < 320; x += 62) {
        P.pillar(g, x, 140, 8, 140, '#2a1e46');
      }
      g.fillStyle = '#160e2a'; g.fillRect(0, 0, 320, 14);
      g.fillStyle = '#4e3c78'; g.fillRect(0, 14, 320, 2);
      // 錯落立於長廊中的九面雕花銀框裂鏡（高矮有別、斜紋鏡光、裂痕與淡影）
      const mirrors = [
        [20, 34, 24, 72], [52, 26, 26, 86], [86, 38, 22, 68], [116, 22, 28, 92],
        [152, 30, 26, 82], [186, 24, 28, 88], [222, 36, 22, 70], [252, 26, 26, 84], [286, 34, 22, 74]
      ];
      for (const [mx, my, mw, mh] of mirrors) {
        // 外銀框＋頂部尖飾
        g.fillStyle = '#3c365c'; g.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
        g.fillStyle = '#9aa0cc'; g.fillRect(mx - 1, my - 1, mw + 2, mh + 2);
        g.fillStyle = '#dce0f8'; g.fillRect(mx - 1, my - 1, mw + 2, 1); g.fillRect(mx - 1, my - 1, 1, mh + 2);
        g.fillStyle = '#c8c4e8'; g.fillRect(mx + (mw >> 1) - 3, my - 5, 6, 3);
        // 鏡面漸層反光
        for (let y = my + 1; y < my + mh - 1; y++) {
          const t = (y - my) / mh;
          g.fillStyle = t < 0.35 ? '#7c84bc' : t < 0.7 ? '#5c6296' : '#404474';
          g.fillRect(mx + 1, y, mw - 2, 1);
        }
        // 斜向銀白鏡光與裂紋
        BGX.line(g, mx + 3, my + 8, mx + mw - 4, my + 24, '#d8e0ff');
        BGX.line(g, mx + 3, my + 13, mx + mw - 8, my + 24, '#b8c4f4');
        BGX.line(g, mx + mw - 4, my + mh - 24, mx + 4, my + mh - 8, '#282244');
        if (mx % 2 === 0) BGX.line(g, mx + (mw >> 1), my + (mh >> 1), mx + mw - 3, my + (mh >> 1) + 12, '#241e3e');
      }
      P.ditherGlow(g, 82, 68, 28, '#c8d0ff', 0.32);
      P.ditherGlow(g, 238, 68, 28, '#c8d0ff', 0.32);
      // 倒映鏡光的黑紫鏡面石地與散落碎鏡片
      P.ditherGrad(g, 140, 180, ['#20183c', '#181230', '#100c22']);
      g.fillStyle = '#8890cc'; g.fillRect(0, 140, 320, 1);
      for (const [mx, , mw] of mirrors) {
        g.fillStyle = 'rgba(160,170,230,0.16)'; g.fillRect(mx + 2, 142, mw - 4, 24);
      }
      for (let i = 0; i < 28; i++) {
        g.fillStyle = i % 2 ? '#e4e8ff' : '#96a0dc';
        g.fillRect(Math.floor(R() * 316), 144 + Math.floor(R() * 32), 2 + (i % 2), 1);
      }
      return { L: [{ x: 82, y: 68, c: '#c0c8ff', r: 16 }, { x: 238, y: 68, c: '#c0c8ff', r: 16 }], fx: ['sparkles', 'dust'] };
    },

    // 鏡淵・倒影城：上下完全鏡像的精緻仙俠飛簷鎮＋發光流銀水際＋雕樑雲來客棧剪影
    jy2(g, R) {
      P.ditherGrad(g, 0, 90, ['#140c28', '#2a1c4c', '#4c3672', '#6e5494']);
      P.stars(g, R, 40, 56, '#e2d4ff');
      // 繪製一排精緻古鎮飛簷樓閣的函式（供上下鏡像複用）
      const drawTownRow = (baseY, col, winCol, flip) => {
        g.save();
        if (flip) { g.translate(0, 180); g.scale(1, -1); }
        P.peaks(g, R, baseY - 6, 22, P.shade(col, -0.18), { lit: P.shade(col, 0.22), dark: P.shade(col, -0.35), count: 4 });
        P.houses(g, R, baseY, col, winCol);
        g.restore();
      };
      // 上半倒懸之城
      drawTownRow(150, '#362656', '#ff98bc', true);
      // 流銀鏡面交界線＋薄霧微光
      P.mistBand(g, 80, 90, '#e0d0ff', 0.4, true);
      g.fillStyle = '#f8f0ff'; g.fillRect(0, 89, 320, 2);
      // 下半正影之城
      P.ditherGrad(g, 91, 180, ['#5e4684', '#382658', '#201438', '#100820']);
      drawTownRow(150, '#2a1e44', '#ff98bc', false);
      // 中央精緻二層飛簷客棧小樓（與倒影互映）
      const ix = 160;
      g.fillStyle = '#523428'; g.fillRect(ix - 26, 110, 52, 40);
      g.fillStyle = '#764e3a'; g.fillRect(ix - 26, 110, 4, 40);
      // 門廊與暖光窗格
      g.fillStyle = '#22140e'; g.fillRect(ix - 10, 126, 20, 24);
      g.fillStyle = '#ffbe68'; g.fillRect(ix - 8, 128, 16, 20);
      g.fillStyle = '#4a2c1c'; g.fillRect(ix - 1, 128, 2, 20); g.fillRect(ix - 8, 136, 16, 1);
      // 飛簷翹角雙層屋頂
      for (let k = 0; k < 8; k++) {
        const cw = 68 - k * 5;
        g.fillStyle = k === 7 ? '#e4be64' : k < 2 ? '#221414' : '#3c2420';
        g.fillRect(ix - (cw >> 1), 112 - k, cw, 1);
      }
      g.fillStyle = '#e8c474'; g.fillRect(ix - 14, 114, 28, 7);
      g.fillStyle = '#3c1e16'; for (let i = 0; i < 4; i++) g.fillRect(ix - 11 + i * 6, 116, 4, 3);
      P.ditherGlow(g, ix - 28, 120, 16, '#ff80a8', 0.42);
      P.ditherGlow(g, ix + 28, 120, 16, '#ff80a8', 0.42);
      P.lantern(g, ix - 28, 120, '#e44274', true);
      P.lantern(g, ix + 28, 120, '#e44274', true);
      return { L: [{ x: ix - 28, y: 120, c: '#ff80a8', r: 14 }, { x: ix + 28, y: 120, c: '#ff80a8', r: 14 }], fx: ['fogPurple', 'sparkles'] };
    },

    // 鏡淵・回影戲台（原 OLD -> 全新精繪）：雕樑古戲台、褶皺紅絲幕、裂紋圓月鏡與水袖幽影伶人
    jy2b(g, R) {
      P.ditherGrad(g, 0, 152, ['#0a0514', '#180d28', '#2a183e']);
      // 1. 戲台後方巨型裂紋古銅銀鏡（幽紫月光）
      P.ditherGlow(g, 160, 68, 46, '#c8b4ff', 0.4);
      BGX.disc(g, 160, 68, 37, '#4c3858');
      BGX.disc(g, 160, 68, 34, '#9a94be');
      BGX.disc(g, 160, 68, 31, '#cfd0ea');
      BGX.disc(g, 154, 62, 22, '#e4e4f8');
      AGX.crack(g, R, 160, 68, 6, 30, '#362648');
      // 2. 戲台雕樑金額與朱紅大柱
      g.fillStyle = '#321412'; g.fillRect(18, 8, 284, 14);
      g.fillStyle = '#6c221c'; g.fillRect(20, 10, 280, 10);
      g.fillStyle = '#e0b650'; g.fillRect(20, 20, 280, 3); g.fillRect(20, 10, 280, 1);
      for (let x = 28; x < 292; x += 16) { g.fillStyle = '#d4a442'; g.fillRect(x, 13, 8, 4); }
      P.pillar(g, 28, 124, 12, 102, '#7c1c1c');
      P.pillar(g, 292, 124, 12, 102, '#7c1c1c');
      // 3. 左右立體褶皺紅緞帷幕與金穗流蘇
      for (let x = 34; x < 104; x++) {
        const t = (x - 34) / 70;
        const bot = Math.round(116 - t * 62 + Math.sin(x * 0.45) * 3);
        const fold = Math.sin(x * 0.55);
        g.fillStyle = fold > 0.35 ? '#b4283a' : fold < -0.35 ? '#580e1a' : '#8a1a2c';
        g.fillRect(x, 23, 1, bot - 23);
        g.fillStyle = '#e4bc58'; g.fillRect(x, bot, 1, 2); // 金流蘇邊
      }
      for (let x = 216; x < 286; x++) {
        const t = (285 - x) / 70;
        const bot = Math.round(116 - t * 62 + Math.sin(x * 0.45) * 3);
        const fold = Math.sin(x * 0.55);
        g.fillStyle = fold > 0.35 ? '#b4283a' : fold < -0.35 ? '#580e1a' : '#8a1a2c';
        g.fillRect(x, 23, 1, bot - 23);
        g.fillStyle = '#e4bc58'; g.fillRect(x, bot, 1, 2);
      }
      // 4. 台上三尊幽影古裝戲伶（帶頭冠鳳翎與飄逸水袖剪影＋微紫輪廓光）
      for (const [ax, ah, crown] of [[116, 36, false], [160, 42, true], [204, 34, false]]) {
        const top = 122 - ah;
        // 輪廓光暈
        g.fillStyle = '#5c4680';
        g.fillRect(ax - 5, top + 6, 10, ah - 6);
        // 身體剪影（長袍＋水袖）
        for (let k = 0; k < ah - 7; k++) {
          const hw = Math.round(4 + k * 0.24);
          g.fillStyle = '#120818'; g.fillRect(ax - hw, top + 7 + k, hw * 2, 1);
        }
        // 水袖
        BGX.line(g, ax - 5, top + 12, ax - 13, top + 24, '#160a1e', 2);
        BGX.line(g, ax + 5, top + 12, ax + 13, top + 22, '#160a1e', 2);
        // 頭部與戲曲冠翎
        BGX.disc(g, ax, top + 3, 4, '#120818');
        if (crown) {
          BGX.line(g, ax - 2, top - 1, ax - 11, top - 9, '#2c183c');
          BGX.line(g, ax + 2, top - 1, ax + 11, top - 9, '#2c183c');
          g.fillStyle = '#c89848'; g.fillRect(ax - 3, top - 2, 6, 2);
        }
      }
      // 5. 雕花木戲台台面與台裙木格
      g.fillStyle = '#7e4e34'; g.fillRect(16, 120, 288, 4);
      g.fillStyle = '#a86e48'; g.fillRect(16, 120, 288, 1);
      g.fillStyle = '#48281c'; g.fillRect(18, 124, 284, 28);
      for (let x = 26; x < 292; x += 26) {
        g.fillStyle = '#321a12'; g.fillRect(x, 127, 20, 20);
        g.fillStyle = '#683c28'; g.fillRect(x + 1, 128, 18, 18);
        g.fillStyle = '#3e2216'; g.fillRect(x + 4, 131, 12, 12);
      }
      P.ground(g, 150, '#180e26', '#261838', R, 80);
      P.ditherGlow(g, 72, 36, 18, '#ff7aa0', 0.44);
      P.ditherGlow(g, 248, 36, 18, '#ff7aa0', 0.44);
      P.lantern(g, 72, 36, '#e03c6c', true); P.lantern(g, 248, 36, '#e03c6c', true);
      return { L: [{ x: 72, y: 36, c: '#ff80a0', r: 14 }, { x: 248, y: 36, c: '#ff80a0', r: 14 }, { x: 160, y: 68, c: '#d0c0ff', r: 28 }], fx: ['fogPurple', 'dust'] };
    },

    // 鏡淵・千悔之間（原 OLD -> 全新精繪）：星紫記憶虛空、雕花巨型碎月鏡、懸浮稜晶鏡片與漣漪鏡淵
    jy3(g, R) {
      P.ditherGrad(g, 0, 180, ['#05020c', '#0e061c', '#1a0c32', '#261446', '#100820']);
      P.stars(g, R, 70, 156, '#9c80c4', '#e8d8ff');
      // 虛空記憶同心漣漪環（純像素細環）
      P.pxRing(g, 160, 82, 86, 86, 0, '#2c184c');
      P.pxRing(g, 160, 82, 68, 68, 0, '#442670');
      P.ditherGlow(g, 160, 82, 74, '#b880ff', 0.42);
      P.ditherGlow(g, 160, 82, 42, '#eadcff', 0.46);
      // 雕花古銅銀框巨鏡
      BGX.disc(g, 160, 82, 54, '#362448');
      BGX.disc(g, 160, 82, 51, '#786c9c');
      BGX.disc(g, 160, 82, 48, '#b4b0dc');
      BGX.disc(g, 160, 82, 44, '#e0dcf8');
      BGX.disc(g, 152, 74, 30, '#f4f0ff');
      // 鏡框八方花飾點
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        BGX.disc(g, Math.round(160 + Math.cos(a) * 52), Math.round(82 + Math.sin(a) * 52), 2, '#dcd4f4');
      }
      // 細密蛛網裂紋（從中心向外放射）
      AGX.crack(g, R, 160, 82, 9, 44, '#3a2452');
      P.pxRing(g, 160, 82, 18, 18, 0, '#6c5a90');
      // 懸浮菱形／多邊形碎鏡片（帶反光亮邊）
      for (const [sx, sy, sw, sh] of [[34, 44, 12, 16], [62, 108, 10, 14], [92, 26, 8, 10], [234, 30, 10, 12], [264, 96, 14, 18], [286, 48, 9, 12], [44, 134, 8, 8], [248, 138, 10, 9]]) {
        g.fillStyle = '#5a4e84'; g.fillRect(sx, sy, sw, sh);
        g.fillStyle = '#c4c0ec'; g.fillRect(sx + 1, sy + 1, sw - 2, sh - 2);
        g.fillStyle = '#ffffff'; g.fillRect(sx + 1, sy + 1, sw - 2, 1); g.fillRect(sx + 1, sy + 1, 1, sh - 3);
        BGX.line(g, sx + 2, sy + 3, sx + sw - 3, sy + sh - 3, '#e8e6ff');
      }
      // 下方鏡淵暗面與鏡光倒影
      P.ditherGrad(g, 156, 180, ['#160c28', '#0a0414']);
      g.fillStyle = '#6c5694'; g.fillRect(0, 156, 320, 1);
      P.ditherGlow(g, 160, 164, 42, '#c8a8ff', 0.3);
      return { L: [{ x: 160, y: 82, c: '#e0c8ff', r: 34 }], fx: ['fogPurple', 'wisps'] };
    },

    // 鏡淵(深層)・無鏡之境（原 OLD -> 全新獨立空靈白霧鏡湖之境，同時用於 jy5）
    jy4(g, R) {
      // 空靈銀藍珠光天水一色（保留細微層次，不再一片慘白死灰，讓人物清晰立體）
      P.ditherGrad(g, 0, 128, ['#8e96b8', '#b0b8d4', '#d0d6ea', '#e8ecf6', '#f4f6fc']);
      // 隱約淡入光霧中的遠山幻影
      P.peaks(g, R, 124, 30, '#c2c8de', { lit: '#e0e4f2', dark: '#a2aac8', mist: '#f4f6fc', mistH: 18, mistA: 0.55, count: 5 });
      // 中央純淨無瑕的光輪（不再有裂紋——呼應「無鏡之境」）
      P.ditherGlow(g, 160, 78, 62, '#ffffff', 0.56);
      P.pxRing(g, 160, 78, 42, 42, 0, '#d0d4ec');
      P.pxRing(g, 160, 78, 30, 30, 0, '#e4e6f6');
      BGX.disc(g, 160, 78, 18, '#ffffff');
      // 飄浮半透明光晶微塵
      for (const [px, py, s] of [[42, 46, 4], [88, 68, 3], [228, 52, 4], [274, 76, 3], [116, 36, 3], [202, 92, 4]]) {
        g.fillStyle = '#ffffff'; g.fillRect(px, py, s, s);
        g.fillStyle = '#b4bce0'; g.fillRect(px + s - 1, py + 1, 1, s - 1);
      }
      // 天水相接的明鏡銀湖與細膩倒影漣漪
      g.fillStyle = '#ffffff'; g.fillRect(0, 127, 320, 2);
      P.ditherGrad(g, 129, 180, ['#dce0f0', '#c4cadf', '#aeb6d2', '#9aa4c6']);
      // 水面同心漣漪與光帶
      for (const [rx, ry, rw] of [[160, 142, 48], [160, 152, 72], [76, 162, 26], [248, 158, 30]]) {
        g.fillStyle = '#ffffff'; g.fillRect(rx - (rw >> 1), ry, rw, 1);
        g.fillStyle = '#9aa2c4'; g.fillRect(rx - (rw >> 1) + 4, ry + 1, rw - 8, 1);
      }
      return { L: [{ x: 160, y: 78, c: '#ffffff', r: 34 }], fx: ['sparkles', 'fog'] };
    },

    // 終局迴廊・朱門長廊：星穹紫廊、六扇雕花飛簷朱漆宮門、銅環門釘與第四扇餘燼焦門
    jl1(g, R) {
      P.ditherGrad(g, 0, 142, ['#080616', '#16102e', '#281c46', '#3e2c60']);
      P.stars(g, R, 52, 56, '#d8c8ff', '#ffe8b8');
      P.peaks(g, R, 138, 22, '#18122e', { lit: '#322656', dark: '#0e0a1e', mist: '#6a5290', mistH: 10, mistA: 0.3, count: 4 });
      for (let i = 0; i < 6; i++) {
        const x = 16 + i * 52, h = 76 + (i % 2) * 8, top = 140 - h, burnt = i === 3;
        // 門框陰影與外框
        g.fillStyle = burnt ? '#120a08' : '#3a1014'; g.fillRect(x - 3, top - 2, 38, h + 2);
        // 雙扇雕花門板
        g.fillStyle = burnt ? '#221610' : '#782226'; g.fillRect(x + 1, top + 2, 30, h - 2);
        g.fillStyle = burnt ? '#2e1e16' : '#963034'; g.fillRect(x + 2, top + 3, 13, h - 4);
        // 門板上下浮雕方框與門縫
        g.fillStyle = burnt ? '#160e0a' : '#58181c';
        g.fillRect(x + 4, top + 8, 9, 22); g.fillRect(x + 19, top + 8, 9, 22);
        g.fillRect(x + 4, top + 40, 9, 26); g.fillRect(x + 19, top + 40, 9, 26);
        g.fillStyle = burnt ? '#0a0604' : '#2c0a0c'; g.fillRect(x + 15, top + 2, 2, h - 2);
        // 門頂翹角琉璃小飛簷
        for (let k = 0; k < 5; k++) {
          const ew = 44 - k * 4;
          g.fillStyle = burnt ? '#1a1210' : k === 4 ? '#e8bc54' : '#341a1e';
          g.fillRect(x + 16 - (ew >> 1), top - 2 - k, ew, 1);
        }
        if (burnt) {
          // 燒焦裂口、悶燒餘燼與微煙
          P.ditherGlow(g, x + 16, top + (h >> 1), 20, '#ff5c20', 0.42);
          g.fillStyle = '#0c0604'; g.fillRect(x + 8, top + 20, 14, 24);
          for (let k = 0; k < 22; k++) {
            const ex = Math.round(x + 3 + R() * 26), ey = Math.round(top + 6 + R() * (h - 10));
            g.fillStyle = k % 3 === 0 ? '#ff9830' : k % 3 === 1 ? '#e84414' : '#4a2010';
            g.fillRect(ex, ey, 2, 1);
          }
        } else {
          // 鎏金門釘與雙環獸首門環
          for (const dy of [top + 12, top + 24, top + 56]) {
            g.fillStyle = '#e8c058';
            g.fillRect(x + 6, dy, 1, 1); g.fillRect(x + 10, dy, 1, 1);
            g.fillRect(x + 21, dy, 1, 1); g.fillRect(x + 25, dy, 1, 1);
          }
          g.fillStyle = '#f0cc64'; g.fillRect(x + 10, top + (h >> 1), 3, 3); g.fillRect(x + 19, top + (h >> 1), 3, 3);
          g.fillStyle = '#5c1a1c'; g.fillRect(x + 11, top + (h >> 1) + 1, 1, 1); g.fillRect(x + 20, top + (h >> 1) + 1, 1, 1);
          P.ditherGlow(g, x + 16, top - 10, 12, '#ffb848', 0.36);
          P.lantern(g, x + 16, top - 10, '#f0a838', true);
        }
      }
      P.ground(g, 140, '#1a142a', '#2c2242', R, 110, 'stone');
      return { L: [{ x: 32, y: 54, c: '#ffb040', r: 12 }, { x: 188, y: 100, c: '#ff5824', r: 16 }, { x: 292, y: 54, c: '#ffb040', r: 12 }], fx: ['sparkles', 'dust'] };
    },

    // 終局迴廊・長桌宴席（原 OLD -> 全新精繪）：朱漆華堂、燈火長串、無盡錦緞盛宴滿桌佳餚
    jl2(g, R) {
      P.ditherGrad(g, 0, 142, ['#100812', '#221020', '#381a2c', '#4a2234']);
      // 後牆雕花木屏風隔扇紋理
      for (let x = 8; x < 320; x += 28) {
        g.fillStyle = '#28121e'; g.fillRect(x, 14, 22, 102);
        g.fillStyle = '#482030'; g.fillRect(x + 2, 18, 18, 94);
        g.fillStyle = '#301422'; g.fillRect(x + 5, 24, 12, 40); g.fillRect(x + 5, 70, 12, 36);
      }
      // 四根朱紅金紋大柱
      for (const px of [30, 110, 210, 290]) {
        P.pillar(g, px, 146, 12, 146, '#642428');
        g.fillStyle = '#d4a64a'; g.fillRect(px - 6, 22, 12, 2);
      }
      // 懸掛華堂的暖紅燈籠串
      const L = [{ x: 160, y: 108, c: '#ffa050', r: 32 }];
      for (let x = 22; x < 312; x += 38) {
        const ly = 36 + ((x * 7) % 12);
        g.fillStyle = '#281410'; g.fillRect(x, 0, 1, ly - 5);
        P.ditherGlow(g, x, ly, 16, '#ff9048', 0.38);
        P.lantern(g, x, ly, x % 76 === 22 ? '#f05438' : '#f4a838', true);
        if (x === 60 || x === 250) L.push({ x, y: ly, c: '#ff8848', r: 14 });
      }
      // 華麗無盡宴席長桌（紅金錦緞桌巾＋精繪熱騰騰佳餚碗盤＋酒壺燭台）
      P.ditherGlow(g, 160, 108, 66, '#ffa44c', 0.36);
      g.fillStyle = '#5c301c'; g.fillRect(0, 116, 320, 6);
      g.fillStyle = '#8a5030'; g.fillRect(0, 116, 320, 2);
      // 垂掛刺繡桌布
      g.fillStyle = '#6e1c24'; g.fillRect(0, 122, 320, 18);
      g.fillStyle = '#e0b44e'; g.fillRect(0, 122, 320, 2); g.fillRect(0, 138, 320, 2);
      for (let x = 10; x < 320; x += 24) { g.fillStyle = '#8c2832'; g.fillRect(x, 125, 14, 12); g.fillStyle = '#cfa244'; g.fillRect(x + 5, 128, 4, 6); }
      // 滿桌佳餚（青瓷大碗、紅燒肉、蒸魚、熱湯砂鍋、金燭台、酒壺）
      for (let i = 0; i < 16; i++) {
        const dx = 10 + i * 20;
        if (i % 4 === 2) {
          // 鎏金燭台
          g.fillStyle = '#c89c40'; g.fillRect(dx + 2, 108, 4, 8); g.fillRect(dx, 115, 8, 1);
          g.fillStyle = '#f8f0dc'; g.fillRect(dx + 3, 103, 2, 5);
          g.fillStyle = '#ffe870'; g.fillRect(dx + 3, 100, 2, 3);
        } else if (i % 4 === 0) {
          // 熱氣騰騰砂鍋湯
          g.fillStyle = '#6c3c24'; g.fillRect(dx, 109, 12, 7);
          g.fillStyle = '#f4d484'; g.fillRect(dx + 2, 108, 8, 2);
          g.fillStyle = 'rgba(255,248,236,0.45)'; g.fillRect(dx + 4, 103, 1, 4); g.fillRect(dx + 7, 101, 1, 5);
        } else {
          // 瓷盤菜餚
          g.fillStyle = '#e8eef4'; g.fillRect(dx, 113, 11, 3);
          g.fillStyle = i % 3 === 0 ? '#d84a34' : i % 3 === 1 ? '#64b054' : '#e8a840';
          g.fillRect(dx + 1, 110, 9, 3);
          g.fillStyle = '#fff6dc'; g.fillRect(dx + 3, 109, 4, 1);
        }
      }
      P.ground(g, 140, '#1a0e16', '#2a1824', R, 110, 'stone');
      return { L, fx: ['lights', 'dust'] };
    },

    // 終局迴廊・歲月帳房（原 OLD -> 全新精繪）：頂天立地千輪線裝書架、木梯、書庫盡頭微光窗與書堆
    jl3(g, R) {
      P.ditherGrad(g, 0, 144, ['#080604', '#16100a', '#241a10']);
      // 隱約透出中央書庫盡頭「沒有顏色的光」微光窗（呼應劇情線索！）
      P.ditherGlow(g, 160, 64, 48, '#fff2c8', 0.34);
      const bookCols = ['#7c2e24', '#2e5266', '#84682c', '#3c543e', '#5a325a', '#6c442a', '#2c3c58'];
      // 七座頂天立地高聳實木書架（中間留出窄縫透出暖燈與微光）
      for (let idx = 0; idx < 7; idx++) {
        const sx = 4 + idx * 45;
        g.fillStyle = '#2c1c10'; g.fillRect(sx, 0, 40, 144);
        g.fillStyle = '#48301c'; g.fillRect(sx, 0, 3, 144); g.fillRect(sx + 37, 0, 3, 144);
        g.fillStyle = '#140c06'; g.fillRect(sx + 3, 0, 34, 144);
        for (let y = 4; y < 140; y += 13) {
          g.fillStyle = '#4c321c'; g.fillRect(sx + 2, y + 10, 36, 3);
          g.fillStyle = '#6c4a2a'; g.fillRect(sx + 2, y + 10, 36, 1);
          for (let x = sx + 4; x < sx + 35; x += 3) {
            if (R() < 0.08) continue; // 偶有抽出的空缺
            const bc = bookCols[Math.floor(R() * bookCols.length)];
            const bh = 7 + Math.floor(R() * 4);
            const dim = Math.min(0.45, Math.abs(x - 160) / 360);
            g.fillStyle = P.shade(bc, -dim); g.fillRect(x, y + 10 - bh, 2, bh);
            // 白色線裝書籤條
            if (bh >= 9 && R() < 0.55) { g.fillStyle = '#dfd4b8'; g.fillRect(x, y + 10 - bh + 2, 1, 3); }
          }
        }
      }
      // 倚靠在右側書架的移動木梯
      g.fillStyle = '#6e4a2a';
      BGX.line(g, 232, 146, 246, 18, '#5a3a20', 2);
      BGX.line(g, 246, 146, 260, 18, '#5a3a20', 2);
      for (let ly = 28; ly < 140; ly += 12) {
        const ox = Math.round((146 - ly) * (14 / 128));
        g.fillStyle = '#845a34'; g.fillRect(233 + ox, ly, 13, 2);
      }
      // 木地板與散落疊放的線裝舊帳簿
      P.ditherGrad(g, 144, 180, ['#20160e', '#160f0a', '#0e0a06']);
      for (let y = 148; y < 180; y += 8) { g.fillStyle = '#0c0806'; g.fillRect(0, y, 320, 1); }
      for (const [bx, by, n] of [[34, 166, 4], [92, 160, 3], [218, 168, 5], [274, 162, 3]]) {
        for (let k = 0; k < n; k++) {
          const ox = (k % 2) * 2;
          g.fillStyle = k % 2 ? '#6e5226' : '#782e24'; g.fillRect(bx + ox, by - k * 3, 14, 3);
          g.fillStyle = '#e4d8bc'; g.fillRect(bx + ox + 1, by - k * 3 + 1, 12, 1); // 書頁邊
        }
      }
      // 中央懸掛暖黃長明燈
      g.fillStyle = '#2a1a10'; g.fillRect(160, 0, 1, 54);
      P.ditherGlow(g, 160, 60, 42, '#ffd478', 0.48);
      P.lantern(g, 160, 60, '#f4bc48', true);
      return { L: [{ x: 160, y: 60, c: '#ffd478', r: 26 }], fx: ['dust'] };
    },

    // 終局迴廊・無人之棧（原 OLD -> 全新精繪）：月光斜照的靜謐空蕩雲來客棧、窗欞銀暉、更漏櫃檯與空茶桌
    jl4(g, R) {
      P.ditherGrad(g, 0, 144, ['#121620', '#1c2230', '#262c3c']);
      // 牆面木鑲板與橫樑
      g.fillStyle = '#261e18'; g.fillRect(0, 26, 320, 7);
      g.fillStyle = '#3c3024'; g.fillRect(0, 26, 320, 2);
      g.fillStyle = '#1c1816'; g.fillRect(0, 108, 320, 36);
      g.fillStyle = '#362c22'; g.fillRect(0, 106, 320, 2);
      for (const px of [12, 134, 246, 308]) P.pillar(g, px, 146, 9, 120, '#3a2c22');
      // 兩扇古色雕花木格子窗（窗外冷月清輝與遠山剪影）
      for (const wx of [48, 164]) {
        g.fillStyle = '#281e16'; g.fillRect(wx - 2, 44, 52, 42);
        P.ditherGrad(g, 46, 84, ['#0c1428', '#1a2846', '#283c60']);
        // 只保留窗洞範圍（用牆色切邊）
        g.fillStyle = '#1e2432'; g.fillRect(0, 46, wx, 38); g.fillRect(wx + 48, 46, 320 - (wx + 48), 38);
      }
      // 重繪兩扇窗內月景與窗欞（左窗見明月，右窗見星雲遠山）
      for (const wx of [48, 164]) {
        for (let y = 46; y < 84; y++) {
          g.fillStyle = P.mix('#0c1428', '#2a3e64', (y - 46) / 38);
          g.fillRect(wx, y, 48, 1);
        }
        if (wx === 48) {
          BGX.disc(g, wx + 34, 56, 5, '#eaf0fc');
        } else {
          for (const [sx, sy] of [[8, 52], [18, 49], [31, 54], [40, 50], [26, 60]]) {
            g.fillStyle = '#dce6ff'; g.fillRect(wx + sx, sy, 1, 1);
          }
          g.fillStyle = '#384e78'; g.fillRect(wx + 10, 62, 22, 3); g.fillRect(wx + 14, 60, 14, 2);
        }
        // 窗外遠山微影
        for (let dx = 0; dx < 48; dx++) {
          const mh = Math.round(8 + Math.sin(dx * 0.22 + wx) * 4);
          g.fillStyle = '#16243c'; g.fillRect(wx + dx, 84 - mh, 1, mh);
        }
        // 傳統十字木窗欞
        g.fillStyle = '#382a20';
        g.fillRect(wx - 2, 44, 52, 2); g.fillRect(wx - 2, 84, 52, 2);
        g.fillRect(wx - 2, 44, 2, 42); g.fillRect(wx + 48, 44, 2, 42);
        g.fillRect(wx + 23, 46, 2, 38); g.fillRect(wx, 64, 48, 2);
        g.fillRect(wx + 11, 46, 1, 38); g.fillRect(wx + 36, 46, 1, 38);
        // 窗外斜灑入大堂的冷白月光束（像素抖動）
        g.save(); g.fillStyle = '#b4c8f0';
        for (let y = 48; y < 164; y++) {
          const shift = (y - 48) * 0.28, row = BAYER4[y & 3];
          g.globalAlpha = 0.08 * (1 - (y - 48) / 140);
          for (let dx = 0; dx < 46; dx++) {
            const px = Math.round(wx + dx + shift);
            if (px < 320 && 6 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
        g.restore();
      }
      // 重繪壓在光束前的柱子與櫃檯
      for (const px of [12, 134, 246, 308]) P.pillar(g, px, 146, 9, 120, '#3a2c22');
      // 寂靜空木地板
      P.ditherGrad(g, 144, 180, ['#221e20', '#1a1618', '#121012']);
      for (let y = 148; y < 180; y += 7) { g.fillStyle = '#100e10'; g.fillRect(0, y, 320, 1); }
      // 右側空蕩櫃檯與台上一只孤零零的青銅更漏＋帳簿
      g.fillStyle = '#36261a'; g.fillRect(250, 98, 60, 48);
      g.fillStyle = '#5a422e'; g.fillRect(248, 96, 64, 4);
      g.fillStyle = '#785a40'; g.fillRect(248, 96, 64, 1);
      g.fillStyle = '#241810'; g.fillRect(256, 104, 48, 34);
      // 櫃檯上的更漏與未翻開的帳簿
      g.fillStyle = '#9e7e44'; g.fillRect(264, 86, 8, 10); g.fillStyle = '#d4b468'; g.fillRect(265, 86, 6, 2);
      g.fillStyle = '#8890a4'; g.fillRect(280, 93, 12, 3);
      // 三張空蕩木桌、長凳與孤單的白瓷茶碗
      for (const tx of [36, 106, 176]) {
        g.fillStyle = '#5c4430'; g.fillRect(tx, 120, 38, 4);
        g.fillStyle = '#7a5c42'; g.fillRect(tx, 120, 38, 1);
        g.fillStyle = '#342418'; g.fillRect(tx + 3, 124, 3, 22); g.fillRect(tx + 32, 124, 3, 22);
        g.fillStyle = '#3c2a1c'; g.fillRect(tx - 10, 132, 8, 12); g.fillRect(tx + 40, 132, 8, 12);
        g.fillStyle = '#543c2a'; g.fillRect(tx - 11, 131, 10, 2); g.fillRect(tx + 39, 131, 10, 2);
        // 桌上冷掉的白瓷茶碗與茶壺
        g.fillStyle = '#ccd4e2'; g.fillRect(tx + 14, 117, 6, 3); g.fillRect(tx + 22, 118, 3, 2);
      }
      // 三盞未點亮的暗灰紙燈籠
      for (const lx of [34, 148, 274]) {
        g.fillStyle = '#261e1a'; g.fillRect(lx, 33, 1, 10);
        g.fillStyle = '#3e404c'; g.fillRect(lx - 3, 43, 7, 8);
        g.fillStyle = '#545868'; g.fillRect(lx - 2, 44, 4, 6);
      }
      return { L: [{ x: 82, y: 58, c: '#a8bce0', r: 18 }, { x: 198, y: 58, c: '#a8bce0', r: 18 }], fx: ['dust'] };
    },

    // 歸墟海眼・燈塔漩渦：星海墨濤、遠嶼礁峰、旋流光渦、孤島燈塔光束
    gx3(g, R) {
      P.ditherGrad(g, 0, 106, ['#020612', '#081428', '#102642', '#1a3856']);
      P.stars(g, R, 76, 86, '#cce8ff');
      P.peaks(g, R, 104, 22, '#0e1e34', { lit: '#1c3452', dark: '#061020', mist: '#3a6280', mistH: 8, mistA: 0.3, count: 4 });
      P.water(g, R, 102, 180, '#0c2840', '#040e1c', 262, '#ffe898');
      AGX.swirl(g, 146, 138, 42, '#2c7294');
      P.ditherGlow(g, 146, 138, 28, '#58e0f0', 0.3);
      // 燈塔光束（抖動光錐）
      g.save(); g.fillStyle = '#fff4c0';
      for (let x = 80; x < 260; x++) {
        const t = (260 - x) / 180;
        const cy = 60 - t * 24, half = 2 + t * 20;
        for (let y = Math.round(cy - half); y <= Math.round(cy + half); y++) {
          if (y < 0 || y >= 180) continue;
          const d = (1 - Math.abs(y - cy) / (half + 1)) * (1 - t * 0.65) * 9;
          if (d > BAYER4[y & 3][x & 3]) { g.globalAlpha = 0.22; g.fillRect(x, y, 1, 1); }
        }
      }
      g.restore();
      AGX.tower(g, 262, 150, 84, '#ece8e0');
      P.ditherGlow(g, 262, 60, 44, '#fff2a4', 0.45);
      P.rock(g, 236, 160, 74, 22, '#283840');
      return { L: [{ x: 262, y: 60, c: '#fff0a0', r: 22 }, { x: 146, y: 138, c: '#60e0f0', r: 18 }], fx: ['fog', 'sparkles'] };
    },

    // 漏刻長廊：暮紫雲海仙山、朱漆長廊與滴水銅漏壺
    yq2b(g, R) {
      P.ditherGrad(g, 0, 140, ['#12102e', '#2e2654', '#584476', '#8a688c']);
      P.stars(g, R, 40, 68, '#ece4ff');
      P.peaks(g, R, 136, 36, '#362c58', { lit: '#625088', dark: '#20183c', mist: '#d8c8e8', mistH: 14, mistA: 0.42, count: 5 });
      P.ditherGlow(g, 160, 96, 56, '#ffe0a0', 0.32);
      P.cloudSea(g, R, 148, 34, '#ece4f4', '#c4bad8', '#7a709c');
      g.fillStyle = '#ece4d4'; g.fillRect(0, 132, 320, 10);
      g.fillStyle = '#a89880'; g.fillRect(0, 142, 320, 3);
      for (const px of [20, 90, 160, 230, 300]) P.pillar(g, px, 132, 10, 110, '#be3a2a');
      g.fillStyle = '#3a2a20'; g.fillRect(0, 12, 320, 10);
      g.fillStyle = '#e8ba50'; g.fillRect(0, 22, 320, 3);
      const L = [];
      for (const x of [55, 125, 195, 265]) {
        BGX.r(g, x, 25, 1, 14, '#8a7a5a');
        BGX.r(g, x - 8, 39, 16, 10, '#be8c3e'); BGX.r(g, x - 9, 39, 18, 2, '#ecc468'); BGX.r(g, x + 8, 44, 4, 1, '#be8c3e');
        BGX.r(g, x - 1, 49, 1, 9, '#8a7a5a');
        BGX.r(g, x - 6, 58, 12, 9, '#ae7c34'); BGX.r(g, x - 7, 58, 14, 2, '#e2b258'); BGX.r(g, x + 6, 62, 3, 1, '#ae7c34');
        BGX.r(g, x - 7, 82, 14, 16, '#9e7434'); BGX.r(g, x - 8, 82, 16, 2, '#d0a250'); BGX.r(g, x - 1, 72, 2, 12, '#f0e2b8');
        for (const y of [47, 52, 68, 74]) BGX.r(g, x + (y < 60 ? 11 : 8), y, 1, 2, '#a4dcff');
        L.push({ x, y: 88, c: '#ffe0a0', r: 9 });
      }
      return { L, fx: ['sparkles', 'drips'] };
    },

    // 深層・斷劍深淵（取代舊版生硬垂直黑條，改為裂谷懸劍深淵）
    j4(g, R) {
      P.ditherGrad(g, 0, 180, ['#040610', '#0c1228', '#182442', '#26385c']);
      P.stars(g, R, 72, 96, '#c8dcff');
      P.moon(g, 64, 30, 12, '#eef2fc', '#9cc4ff', '#16223e');
      P.peaks(g, R, 134, 42, '#1e2c48', { lit: '#3a5078', dark: '#10182c', snow: '#b0c2dc', mist: '#7c94bc', mistH: 14, mistA: 0.4, count: 5 });
      P.cloudSea(g, R, 142, 34, '#7a8eb4', '#3c4c70', '#162038');
      // 兩側裂谷斷崖（中間是深不見底的幽藍劍淵）
      for (let y = 78; y < 180; y++) {
        const wl = Math.round(96 - (y - 78) * 0.2 + Math.sin(y * 0.14) * 8);
        const wr = Math.round(96 - (y - 78) * 0.2 + Math.cos(y * 0.16) * 8);
        g.fillStyle = '#0e1422'; g.fillRect(0, y, wl, 1); g.fillRect(320 - wr, y, wr, 1);
        g.fillStyle = '#2a3854'; g.fillRect(wl - 3, y, 3, 1); g.fillRect(320 - wr, y, 3, 1);
      }
      P.ditherGlow(g, 160, 96, 44, '#88d8ff', 0.42);
      // 懸浮於深淵中的靈劍陣
      for (let i = 0; i < 24; i++) {
        const sx = 24 + R() * 272, sy = 44 + R() * 116;
        P.sword(g, sx, sy, 12 + R() * 14, i % 3 === 0 ? '#d0ecff' : '#96acc8', Math.round((R() - 0.5) * 6));
      }
      return { L: [{ x: 160, y: 96, c: '#a0e0ff', r: 24 }], fx: ['wisps', 'sparkles'] };
    },

    // 沙漏之心：星穹雲霧、古韻雕門、璀璨輪迴沙漏與星砂
    jl5(g, R) {
      P.ditherGrad(g, 0, 152, ['#04030c', '#0e0a20', '#1c1438', '#2a1e4c']);
      P.milkyWay(g, R, 10, 146, 310, 18, 24, '#5a4898', '#f0e4ff');
      P.stars(g, R, 120, 148, '#e8e0ff', '#ffe8a8');
      P.peaks(g, R, 148, 22, '#181030', { lit: '#302258', dark: '#0c081a', mist: '#6e5ca4', mistH: 10, mistA: 0.3, count: 5 });
      // v58：門框和沙漏移到右邊，守護靈、蝕歲龍都站在沙漏前（位置見 HG58）
      const H = HG58;
      P.ditherGlow(g, H.X, 84, 84, '#ffe492', 0.44);
      P.ditherGlow(g, H.X, 84, 48, '#fff8d4', 0.48);
      // 飛簷古門框
      g.fillStyle = '#4e3422'; g.fillRect(H.X - 54, 12, 108, 138);
      g.fillStyle = '#7c5636'; g.fillRect(H.X - 54, 12, 7, 138); g.fillRect(H.X + 47, 12, 7, 138);
      g.fillStyle = '#e8be58'; g.fillRect(H.X - 47, 16, 94, 2);
      for (let k = 0; k < 7; k++) { g.fillStyle = k === 6 ? '#e8be58' : '#3a2416'; g.fillRect(H.X - 65 + k * 2, 12 - k, 130 - k * 4, 1); }
      // 門內柔光漸層
      const innerCols = ['#fffdf4', '#fff6d4', '#ffebb0', '#f8dc92'];
      for (let y = 18; y < 150; y++) { g.fillStyle = innerCols[Math.min(3, Math.floor((y - 18) / 33))]; g.fillRect(H.X - 45, y, 90, 1); }
      // 輪迴沙漏：比門框還高，玻璃上半邊裂開了
      g.fillStyle = '#7a5220'; g.fillRect(H.P0, H.Y0 - 6, H.P1 - H.P0, 6); g.fillRect(H.P0, H.Y1, H.P1 - H.P0, 6);
      g.fillStyle = '#f0cc6c'; g.fillRect(H.P0 + 1, H.Y0 - 6, H.P1 - H.P0 - 2, 1); g.fillRect(H.P0 + 1, H.Y1, H.P1 - H.P0 - 2, 1);
      g.fillStyle = '#4e3414'; g.fillRect(H.P0, H.Y0 - 1, H.P1 - H.P0, 1); g.fillRect(H.P0, H.Y1 + 5, H.P1 - H.P0, 1);
      for (const px of H.posts) { g.fillStyle = '#9a7034'; g.fillRect(px, H.Y0, 3, H.Y1 - H.Y0); g.fillStyle = '#d8a850'; g.fillRect(px, H.Y0, 1, H.Y1 - H.Y0); }
      for (let y = H.Y0; y < H.Y1; y++) {
        const hw = H.hw(y), up = y < H.YM;
        const sand = up ? y > 64 : y > 120;
        g.fillStyle = sand ? '#eea82c' : '#e4eef8';
        g.fillRect(H.X - hw, y, hw * 2, 1);
        if (sand && (y % 3 === 0)) { g.fillStyle = '#f8c850'; g.fillRect(H.X - hw + 2, y, Math.max(1, hw * 2 - 4), 1); }
        g.fillStyle = '#fff6d4'; g.fillRect(H.X - hw + 1, y, 1, 1);
        g.fillStyle = '#7a5220'; g.fillRect(H.X - hw - 1, y, 1, 1); g.fillRect(H.X + hw, y, 1, 1);
      }
      g.fillStyle = '#f8d050'; g.fillRect(H.X - 1, H.YM, 2, 120 - H.YM);
      // 裂紋
      g.fillStyle = '#6a4a20';
      for (const [x0, y0, dx, dy, n] of [[H.X + 8, 40, -1, 1, 14], [H.X + 8, 40, 1, 1, 10], [H.X + 8, 40, -1, -0.4, 8], [H.X - 10, 132, 1, -1, 8]]) for (let i = 0; i < n; i++) g.fillRect(Math.round(x0 + dx * i), Math.round(y0 + dy * i), 1, 1);
      P.ground(g, 150, '#120c1c', '#221832', R, 70);
      for (let i = 0; i < 52; i++) {
        g.fillStyle = i % 2 ? '#ffe078' : '#d89c38';
        g.fillRect(Math.round(H.X - 56 + R() * 112), Math.round(150 + R() * 26), 2, 1);
      }
      return { L: [{ x: H.X, y: 84, c: '#fff0a8', r: 30 }], fx: ['sparkles', 'dust'] };
    },

    // ============================================================
    //  偃師地宮 全五層精密機關像素重繪（y1, y2, y2b, y3, y4）
    // ============================================================

    // 偃師地宮・機關迴廊：青銅石砌拱廊、多層嚙合齒輪組、鉚接蒸汽銅管、幽青靈燈、機關石板道
    y1(g, R) {
      // 1. 深邃石磚底牆與青銅飾帶
      P.masonryWall(g, R, 0, 134, '#36271a', { bh: 11, bw: 26, specks: 95, trimY: [10, 126] });
      // 2. 兩座深凹拱門壁龕（露出內部幽暗齒輪機械腔）
      for (const ax of [88, 232]) {
        g.fillStyle = '#18100a'; g.fillRect(ax - 24, 34, 48, 92);
        BGX.disc(g, ax, 36, 24, '#18100a');
        // 拱券石框邊
        for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) {
          const rx = Math.round(ax + Math.cos(a) * 25), ry = Math.round(36 + Math.sin(a) * 25);
          g.fillStyle = '#5c4428'; g.fillRect(rx - 1, ry - 1, 3, 3);
          g.fillStyle = '#927042'; g.fillRect(rx - 1, ry - 1, 1, 1);
        }
        g.fillStyle = '#4e3822'; g.fillRect(ax - 26, 36, 3, 90); g.fillRect(ax + 23, 36, 3, 90);
        g.fillStyle = '#7e5e36'; g.fillRect(ax - 25, 36, 1, 90); g.fillRect(ax + 24, 36, 1, 90);
        // 壁龕內鐵鏈與深處暗齒輪
        P.chain(g, ax - 12, 16, 122, '#5a4a38');
        P.chain(g, ax + 12, 16, 122, '#4e4032');
      }
      // 3. 背景深層暗鐵大齒輪（露出半截營造機械深度）
      P.gear(g, 88, 72, 20, '#4c3a28', { teeth: 14, spokes: 5, shadow: false, rot: 0.2 });
      P.gear(g, 232, 66, 22, '#483828', { teeth: 16, spokes: 6, shadow: false, rot: 0.4 });
      P.gear(g, 162, 24, 17, '#5a442a', { teeth: 12, spokes: 4, rot: 0.15 });
      // 4. 鉚接銅管與紅色閥門（橫向＋縱向連通）
      P.pipe(g, 0, 22, 320, 22, 5, '#6c502e', { jointStep: 42, valveAt: 132 });
      P.pipe(g, 0, 108, 320, 108, 6, '#7c5c34', { jointStep: 38, valveAt: 184 });
      P.pipe(g, 152, 22, 152, 108, 4, '#644a2c', { jointStep: 26 });
      // 5. 前景精密嚙合齒輪組（左側三連齒輪、右側三連齒輪）
      // 左側嚙合組
      P.gear(g, 36, 52, 21, '#9e763c', { teeth: 14, spokes: 6, verdigris: true, rot: 0.1 });
      P.gear(g, 67, 79, 13, '#b88c48', { teeth: 10, spokes: 4, rot: 0.45, core: '#4ce8f8' });
      P.gear(g, 18, 92, 12, '#785a34', { teeth: 10, holes: 'holes', rot: 0.22 });
      // 右側嚙合組
      P.gear(g, 272, 48, 24, '#a67c40', { teeth: 16, spokes: 6, verdigris: true, rot: 0.25 });
      P.gear(g, 298, 86, 14, '#c0944c', { teeth: 11, spokes: 5, rot: 0.08 });
      P.gear(g, 242, 84, 11, '#7c5c34', { teeth: 9, spokes: 4, core: '#4ce8f8', rot: 0.3 });
      // 中央小擒縱齒輪
      P.gear(g, 162, 50, 10, '#b48844', { teeth: 9, spokes: 4, rot: 0.5 });
      // 6. 青銅壁燈架與幽青靈燈
      for (const lx of [118, 202]) {
        g.fillStyle = '#3a2818'; g.fillRect(lx - 4, 62, 9, 3); g.fillRect(lx - 1, 65, 3, 5);
        g.fillStyle = '#b48844'; g.fillRect(lx - 3, 62, 7, 1);
        P.ditherGlow(g, lx, 72, 26, '#48e8f8', 0.42);
        P.lantern(g, lx, 72, '#34d0e4', true);
      }
      // 7. 迴廊石板地與青銅機關軌道、踩踏石板縫
      P.ditherGrad(g, 132, 180, ['#2c2016', '#241a12', '#1c140e', '#160f0a']);
      // 透視地磚橫線與縱線
      for (const fy of [134, 141, 150, 161, 173]) {
        g.fillStyle = '#120c08'; g.fillRect(0, fy, 320, 1);
        g.fillStyle = '#483422'; g.fillRect(0, fy + 1, 320, 1);
      }
      for (let i = -4; i <= 4; i++) {
        const x0 = 160 + i * 24, x1 = 160 + i * 48;
        BGX.line(g, x0, 134, x1, 180, '#160e0a');
      }
      // 青銅嵌軌與鉚釘
      g.fillStyle = '#6c502c'; g.fillRect(0, 146, 320, 2); g.fillRect(0, 165, 320, 2);
      g.fillStyle = '#b88e4a'; g.fillRect(0, 146, 320, 1); g.fillRect(0, 165, 320, 1);
      for (let x = 8; x < 320; x += 20) {
        g.fillStyle = '#48e0f0'; g.fillRect(x, 147, 2, 1);
        g.fillStyle = '#e0bc68'; g.fillRect(x + 10, 165, 2, 1);
      }
      // 8. 邊緣前景石柱微框（不擋人物）
      P.pillar(g, 5, 136, 10, 136, '#5c4226');
      P.pillar(g, 315, 136, 10, 136, '#5c4226');
      return { L: [{ x: 118, y: 72, c: '#60e8f8', r: 14 }, { x: 202, y: 72, c: '#60e8f8', r: 14 }], fx: ['dust'] };
    },

    // 偃師地宮・齒輪大殿：穹頂巨輪天機陣、青銅柱廊、四尊機關銅人、暖焰銅鼎火盆
    y2(g, R) {
      // 1. 宏偉幽深大殿穹壁與青銅立肋
      P.ditherGrad(g, 0, 140, ['#100a06', '#1c120a', '#2c1d10', '#3a2614']);
      // 遠壁拱肋與微弱磚紋
      for (let y = 12; y < 140; y += 14) {
        g.fillStyle = 'rgba(10,6,4,0.35)'; g.fillRect(0, y, 320, 1);
      }
      for (const rx of [68, 114, 206, 252]) {
        g.fillStyle = '#24180e'; g.fillRect(rx - 3, 0, 6, 140);
        g.fillStyle = '#48321c'; g.fillRect(rx - 2, 0, 1, 140);
      }
      // 2. 垂掛鐵鏈與配重銅錘
      for (const cx of [44, 110, 210, 276]) {
        P.chain(g, cx, 0, 110, '#6a5842');
        g.fillStyle = '#463420'; g.fillRect(cx - 3, 106, 7, 10);
        g.fillStyle = '#9e7840'; g.fillRect(cx - 2, 107, 5, 8);
        g.fillStyle = '#d4aa5a'; g.fillRect(cx - 2, 107, 2, 7);
      }
      // 3. 深層巨型背景暗齒輪
      P.gear(g, 114, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.3 });
      P.gear(g, 206, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.1 });
      // 4. 穹頂主齒輪天機組（中央52px雙環主輪＋左右嚙合副輪＋次級小輪）
      P.ditherGlow(g, 160, 28, 52, '#f0b858', 0.22);
      P.gear(g, 160, 26, 46, '#9c7238', { teeth: 24, toothLen: 5, spokes: 8, core: '#4ef0ff', verdigris: true, rot: 0.12 });
      // 左右嚙合大副輪
      P.gear(g, 82, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.38 });
      P.gear(g, 238, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.2 });
      // 下方傳動小齒輪
      P.gear(g, 52, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.15 });
      P.gear(g, 268, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.5 });
      // 橫樑銅管
      P.pipe(g, 20, 96, 300, 96, 5, '#6c4e2c', { jointStep: 46 });
      // 5. 左右兩根雕花青銅巨柱
      for (const px of [18, 302]) {
        P.pillar(g, px, 142, 18, 142, '#6c4e2a');
        // 柱身青銅箍環與靈紋
        for (const by of [30, 68, 106]) {
          g.fillStyle = '#322010'; g.fillRect(px - 10, by, 20, 5);
          g.fillStyle = '#c89c4e'; g.fillRect(px - 10, by + 1, 20, 2);
          g.fillStyle = '#50e8f8'; g.fillRect(px - 4, by + 2, 8, 1);
        }
      }
      // 6. 大殿石板地面（帶中軸青銅儀軌與暖光倒影）
      P.ditherGrad(g, 138, 180, ['#342416', '#281c10', '#1e140c', '#160e08']);
      for (const fy of [140, 148, 158, 170]) {
        g.fillStyle = '#120c08'; g.fillRect(0, fy, 320, 1);
        g.fillStyle = '#4e3824'; g.fillRect(0, fy + 1, 320, 1);
      }
      for (let i = -4; i <= 4; i++) BGX.line(g, 160 + i * 26, 138, 160 + i * 52, 180, '#18100a');
      // 中央青銅圓陣嵌紋
      g.fillStyle = '#6c502c'; g.fillRect(118, 144, 84, 2); g.fillRect(108, 162, 104, 2);
      g.fillStyle = '#b48844'; g.fillRect(122, 144, 76, 1);
      // 7. 四尊精繪青銅機關銅人守衛
      P.automaton(g, 58, 146, '#9e7a44', { halberd: true });
      P.automaton(g, 98, 142, '#8c6a3a', { halberd: false });
      P.automaton(g, 222, 142, '#8c6a3a', { halberd: false });
      P.automaton(g, 262, 146, '#9e7a44', { halberd: true });
      // 8. 雙座精雕青銅火盆與暖橘火光暈
      for (const bx of [136, 184]) {
        P.ditherGlow(g, bx, 142, 28, '#ffa038', 0.44);
        // 鼎足與銅盆
        g.fillStyle = '#322214'; g.fillRect(bx - 6, 148, 2, 8); g.fillRect(bx + 5, 148, 2, 8); g.fillRect(bx - 1, 148, 3, 8);
        g.fillStyle = '#6c5030'; g.fillRect(bx - 8, 142, 17, 6);
        g.fillStyle = '#b48848'; g.fillRect(bx - 9, 142, 19, 2);
        g.fillStyle = '#402c18'; g.fillRect(bx - 7, 147, 15, 2);
        // 炭火
        g.fillStyle = '#e85a1c'; g.fillRect(bx - 6, 140, 13, 2);
        g.fillStyle = '#ffd858'; g.fillRect(bx - 4, 139, 9, 2);
      }
      return { L: [{ x: 136, y: 138, c: '#ffb050', r: 16, flame: true }, { x: 184, y: 138, c: '#ffb050', r: 16, flame: true }, { x: 160, y: 26, c: '#60e8ff', r: 16 }], fx: ['embers', 'dust'] };
    },

    // 偃師地宮・千機水閘：石砌暗河引水渠、飛瀑水霧、雙層木銅大水車、傳動齒輪組與石岸暗渠
    y2b(g, R) {
      // 1. 潮濕青苔石磚地宮牆
      P.masonryWall(g, R, 0, 142, '#2c2218', { bh: 11, bw: 26, specks: 100, trimY: [14] });
      // 牆面水漬與青苔
      for (let i = 0; i < 24; i++) {
        const mx = Math.floor(R() * 316), my = 18 + Math.floor(R() * 116);
        g.fillStyle = R() < 0.5 ? '#26443a' : '#1c322c';
        g.fillRect(mx, my, 2 + Math.floor(R() * 4), 2 + Math.floor(R() * 5));
      }
      // 2. 深處水車拱槽（把水車襯托得更有立體景深）
      BGX.disc(g, 200, 92, 50, '#16110c');
      g.fillStyle = '#16110c'; g.fillRect(150, 92, 100, 56);
      // 拱槽石砌邊框
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.03) {
        const rx = Math.round(200 + Math.cos(a) * 51), ry = Math.round(92 + Math.sin(a) * 51);
        g.fillStyle = '#58442c'; g.fillRect(rx - 1, ry - 1, 3, 3);
      }
      // 3. 左上方暗河引水石渠＋青銅閘門與吊鏈
      g.fillStyle = '#1e1610'; g.fillRect(0, 32, 152, 18);
      g.fillStyle = '#5a442a'; g.fillRect(0, 34, 152, 13);
      g.fillStyle = '#8e6e42'; g.fillRect(0, 34, 152, 2);
      g.fillStyle = '#3a2a1a'; g.fillRect(0, 45, 152, 2);
      // 渠內流動暗河水
      g.fillStyle = '#246684'; g.fillRect(0, 38, 148, 6);
      g.fillStyle = '#54a8c8'; g.fillRect(0, 38, 148, 2);
      for (let x = 6; x < 144; x += 14) { g.fillStyle = '#b4ecff'; g.fillRect(x, 39, 6, 1); }
      // 閘門鐵柵與吊鏈
      P.chain(g, 132, 0, 34, '#7a6850');
      g.fillStyle = '#3c3024'; g.fillRect(126, 26, 12, 16);
      for (let gx = 128; gx <= 136; gx += 3) { g.fillStyle = '#8e744c'; g.fillRect(gx, 27, 1, 14); }
      // 4. 傳動齒輪組（與大水車連動並輸送動力到右側）
      P.pipe(g, 0, 120, 128, 120, 5, '#684e2e', { jointStep: 36, valveAt: 84 });
      P.pipe(g, 254, 118, 320, 118, 5, '#684e2e', { jointStep: 32 });
      P.gear(g, 58, 92, 16, '#8e6a38', { teeth: 12, spokes: 5, verdigris: true, rot: 0.2 });
      P.gear(g, 28, 106, 10, '#725630', { teeth: 9, spokes: 4, rot: 0.5 });
      P.gear(g, 276, 44, 21, '#a47c40', { teeth: 15, spokes: 6, verdigris: true, rot: 0.14 });
      P.gear(g, 299, 80, 13, '#bc924c', { teeth: 10, spokes: 4, rot: 0.42 });
      P.gear(g, 262, 88, 11, '#7a5c32', { teeth: 9, spokes: 4, rot: 0.1 });
      // 5. 雙層木銅大水車
      P.waterwheel(g, 200, 92, 44);
      P.ditherGlow(g, 200, 92, 20, '#48f0ff', 0.4);
      // 6. 傾瀉而下的白練瀑布（沖刷水車左側葉片＋水花霧氣）
      for (let y = 40; y < 152; y++) {
        const w = 11 + Math.round(Math.sin(y * 0.25) * 1.2);
        const lx = 142;
        g.fillStyle = '#287294'; g.fillRect(lx, y, w, 1);
        g.fillStyle = '#4ea6c8'; g.fillRect(lx + 1, y, w - 2, 1);
        if ((y + 1) % 3 !== 0) { g.fillStyle = '#8ad8f4'; g.fillRect(lx + 2, y, 3, 1); g.fillRect(lx + 7, y, 2, 1); }
        if (y % 4 === 0) { g.fillStyle = '#e0faff'; g.fillRect(lx + 3, y, 2, 2); }
      }
      // 瀑布底端水霧與飛沫（含撞擊水車葉片的飛濺水花）
      P.ditherGlow(g, 148, 148, 22, '#c0f4ff', 0.42);
      for (const [sx, sy] of [[154, 78], [156, 86], [153, 98], [158, 108], [152, 118], [156, 126]]) {
        g.fillStyle = '#d8f8ff'; g.fillRect(sx, sy, 2, 1);
        g.fillStyle = '#8ad8f4'; g.fillRect(sx + 2, sy + 1, 2, 1);
      }
      // 7. 幽青靈燈
      for (const lx of [36, 98]) {
        g.fillStyle = '#3a2818'; g.fillRect(lx - 3, 60, 7, 2);
        P.ditherGlow(g, lx, 68, 24, '#44e6f8', 0.4);
        P.lantern(g, lx, 68, '#38d2e6', true);
      }
      // 8. 石岸走道與前景流動暗渠（含水波倒影）
      P.ditherGrad(g, 140, 150, ['#382a1c', '#2a1e14']);
      g.fillStyle = '#785a36'; g.fillRect(0, 148, 320, 2);
      g.fillStyle = '#b48a4c'; g.fillRect(0, 148, 320, 1);
      P.water(g, R, 150, 168, '#1e526e', '#0e2c3e', 148, '#b8f0ff');
      // 飛濺白沫
      for (let i = 0; i < 24; i++) {
        g.fillStyle = i % 2 ? '#e6fbff' : '#8cdcf8';
        g.fillRect(Math.round(126 + R() * 48), Math.round(146 + R() * 10), 2, 1);
      }
      g.fillStyle = '#4c3620'; g.fillRect(0, 168, 320, 12);
      g.fillStyle = '#7c5c36'; g.fillRect(0, 168, 320, 2);
      for (let x = 0; x < 320; x += 28) { g.fillStyle = '#281c12'; g.fillRect(x, 168, 1, 12); }
      return { L: [{ x: 36, y: 68, c: '#60e8f8', r: 12 }, { x: 98, y: 68, c: '#60e8f8', r: 12 }, { x: 200, y: 92, c: '#48f0ff', r: 16 }], fx: ['drips', 'dust'] };
    },

    // 偃師地宮・偃師工坊：掛滿機關圖紙的匠師秘室、半成品銅人工作台、熾火鍛爐與懸浮天機靈核
    y3(g, R) {
      // 1. 磚木工坊牆與頂部橫樑
      P.masonryWall(g, R, 0, 140, '#2e2016', { bh: 11, bw: 24, specks: 80, trimY: [16] });
      // 兩根木樑支撐柱
      P.pillar(g, 14, 142, 10, 142, '#5a3a22');
      P.pillar(g, 306, 142, 10, 142, '#5a3a22');
      // 牆上內嵌小型壁掛齒輪鐘組
      P.gear(g, 160, 44, 14, '#7a5a30', { teeth: 12, spokes: 4, rot: 0.2 });
      P.gear(g, 180, 56, 8, '#9a723a', { teeth: 8, spokes: 4, rot: 0.5 });
      P.pipe(g, 200, 18, 310, 18, 4, '#664a2a', { jointStep: 36 });
      // 2. 掛滿機關圖紙的牆面（6張細緻卷軸，含齒輪／傀儡／木鳶線稿）
      const bpPos = [[28, 28, 28, 24], [64, 24, 30, 26], [102, 30, 26, 22], [192, 28, 28, 24], [228, 24, 30, 26], [266, 30, 26, 22]];
      bpPos.forEach(([bx, by, bw, bh], i) => P.blueprint(g, bx, by, bw, bh, i));
      // 3. 右側磚砌鍛爐與煙囪（熾熱炭火＋鐵柵＋鼓風管）
      // 煙囪罩
      g.fillStyle = '#281a14'; g.fillRect(236, 56, 32, 46);
      g.fillStyle = '#3e2a20'; g.fillRect(238, 56, 28, 46);
      g.fillStyle = '#5c402e'; g.fillRect(239, 56, 4, 46);
      // 爐體
      g.fillStyle = '#302018'; g.fillRect(216, 100, 68, 44);
      g.fillStyle = '#523828'; g.fillRect(218, 102, 64, 40);
      g.fillStyle = '#7c563c'; g.fillRect(215, 100, 70, 3);
      // 爐口拱洞與熾白熔火
      g.fillStyle = '#140806'; g.fillRect(228, 112, 44, 28);
      BGX.disc(g, 250, 114, 22, '#140806');
      P.ditherGlow(g, 250, 128, 34, '#ff7a28', 0.52);
      g.fillStyle = '#c83412'; g.fillRect(232, 126, 36, 12);
      g.fillStyle = '#ff7e24'; g.fillRect(235, 124, 30, 11);
      g.fillStyle = '#ffd24c'; g.fillRect(240, 126, 20, 7);
      g.fillStyle = '#fff8c0'; g.fillRect(245, 128, 10, 4);
      // 鐵爐柵條
      for (let fx = 234; fx <= 266; fx += 6) { g.fillStyle = '#241410'; g.fillRect(fx, 114, 2, 24); }
      // 爐旁鐵砧
      g.fillStyle = '#3a3a42'; g.fillRect(198, 134, 14, 4); g.fillRect(201, 138, 8, 5);
      g.fillStyle = '#6c6e78'; g.fillRect(198, 134, 14, 1);
      // 4. 中央懸浮天機靈核（純像素雙層青銅渾天環＋發光靈晶）
      P.ditherGlow(g, 160, 96, 34, '#44f0ff', 0.48);
      P.pxRing(g, 160, 96, 20, 7, 0.25, '#c89a4a');
      P.pxRing(g, 160, 96, 16, 16, 0, '#9e7438');
      P.pxRing(g, 160, 96, 7, 19, -0.2, '#f0cc78');
      BGX.disc(g, 160, 96, 6, '#28b8d8');
      BGX.disc(g, 160, 96, 4, '#6cf4ff');
      BGX.disc(g, 159, 95, 2, '#ecffff');
      // 底座靈台
      g.fillStyle = '#483420'; g.fillRect(146, 132, 28, 8);
      g.fillStyle = '#8c6838'; g.fillRect(148, 132, 24, 2);
      g.fillStyle = '#48e8f8'; g.fillRect(156, 135, 8, 2);
      // 5. 工坊石磚地板
      P.ditherGrad(g, 140, 180, ['#281d14', '#20160f', '#18100a']);
      for (const fy of [142, 152, 164]) { g.fillStyle = '#120c08'; g.fillRect(0, fy, 320, 1); g.fillStyle = '#3e2c1e'; g.fillRect(0, fy + 1, 320, 1); }
      // 6. 左側厚重匠師工作台＋半成品銅人＋工具零件
      g.fillStyle = '#362214'; g.fillRect(36, 132, 92, 7); // 桌面側厚
      g.fillStyle = '#6c4628'; g.fillRect(34, 128, 96, 5); // 桌面
      g.fillStyle = '#96663e'; g.fillRect(34, 128, 96, 1); // 桌面高光
      g.fillStyle = '#3c2616'; g.fillRect(40, 138, 6, 24); g.fillRect(118, 138, 6, 24);
      g.fillStyle = '#5a3a22'; g.fillRect(40, 138, 2, 24); g.fillRect(118, 138, 2, 24);
      g.fillStyle = '#321e10'; g.fillRect(46, 150, 72, 3); // 桌下橫檔
      // 台上半成品機關銅人
      P.automaton(g, 76, 128, '#a48048', { core: '#4ef0ff' });
      // 桌上零散小齒輪、捲軸、工具與小油燈
      P.gear(g, 48, 124, 6, '#b88e48', { teeth: 8, spokes: 4, shadow: false });
      g.fillStyle = '#d8c494'; g.fillRect(96, 124, 14, 4); // 攤開圖紙
      g.fillStyle = '#a89064'; g.fillRect(98, 125, 10, 1);
      g.fillStyle = '#8c94a0'; g.fillRect(58, 126, 8, 2); // 扳手工具
      P.lantern(g, 118, 122, '#f0a434', true);
      return { L: [{ x: 250, y: 126, c: '#ff8a34', r: 22, flame: true }, { x: 160, y: 96, c: '#48f0ff', r: 24 }, { x: 118, y: 122, c: '#ffc060', r: 10 }], fx: ['embers', 'sparkles'] };
    },

    // 偃師地宮(深層)・天樞機巢（同時用於 y5 深層王）：萬機天樞巨型核心、深淵齒輪壁、靈能導管
    y4(g, R) {
      // 1. 深邃幽暗的青銅深淵背景
      P.ditherGrad(g, 0, 148, ['#07070c', '#100e14', '#1a1410', '#261b12']);
      // 深處背景極巨暗鐵齒輪剪影（製造層層疊疊的機巢深淵感）
      P.gear(g, 28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1 });
      P.gear(g, 292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35 });
      P.gear(g, 100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2 });
      P.gear(g, 224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45 });
      // 垂直懸吊鎖鏈與深淵立柱
      for (const cx of [74, 114, 206, 246]) P.chain(g, cx, 0, 146, '#4c4034');
      // 2. 兩側靈能銅導管（管壁滲出幽藍能量線）
      P.pipe(g, 18, 0, 18, 148, 7, '#5a442c', { jointStep: 26 });
      P.pipe(g, 302, 0, 302, 148, 7, '#5a442c', { jointStep: 26 });
      for (let y = 10; y < 142; y += 14) {
        g.fillStyle = '#48f0ff'; g.fillRect(17, y, 2, 6); g.fillRect(301, y, 2, 6);
      }
      // 橫向天橋與齒輪架
      P.pipe(g, 0, 56, 108, 56, 5, '#6c502e', { jointStep: 30 });
      P.pipe(g, 212, 56, 320, 56, 5, '#6c502e', { jointStep: 30 });
      // 3. 左右中景精密嚙合齒輪群
      P.gear(g, 52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18 });
      P.gear(g, 84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4 });
      P.gear(g, 34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1 });
      P.gear(g, 268, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.32 });
      P.gear(g, 236, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.08 });
      P.gear(g, 286, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.42 });
      // 4. 中央「萬機天樞」巨型核心（雙重齒輪＋渾天靈環＋耀眼青藍天樞核）
      P.ditherGlow(g, 160, 74, 58, '#38d8ff', 0.44);
      P.ditherGlow(g, 160, 74, 30, '#a8faff', 0.52);
      P.gear(g, 160, 74, 42, '#7c5c2e', { teeth: 24, toothLen: 5, spokes: 8, rot: 0.06, verdigris: true });
      P.gear(g, 160, 74, 24, '#cca04e', { teeth: 16, toothLen: 3, spokes: 6, core: '#5cf4ff', rot: 0.25, shadow: false });
      // 天樞星環（純像素銳利雙交環）
      P.pxRing(g, 160, 74, 34, 11, 0.22, '#68f4ff');
      P.pxRing(g, 160, 74, 34, 11, -0.22, '#f2d078');
      BGX.disc(g, 160, 74, 7, '#2ad4f0');
      BGX.disc(g, 160, 74, 4, '#b8ffff');
      g.fillStyle = '#ffffff'; g.fillRect(159, 73, 2, 2);
      // 5. 黑曜石與青銅鑲嵌天樞祭台地板
      P.ditherGrad(g, 144, 180, ['#201a16', '#161212', '#0e0c10']);
      g.fillStyle = '#9e783c'; g.fillRect(0, 144, 320, 2);
      g.fillStyle = '#48341c'; g.fillRect(0, 146, 320, 2);
      // 地面發光靈能導軌
      for (const fy of [154, 168]) {
        g.fillStyle = '#2c2218'; g.fillRect(0, fy, 320, 2);
        for (let x = 14; x < 306; x += 28) { g.fillStyle = '#48e8f8'; g.fillRect(x, fy, 10, 1); }
      }
      for (let i = -3; i <= 3; i++) BGX.line(g, 160 + i * 28, 146, 160 + i * 56, 180, '#2c221a');
      return { L: [{ x: 160, y: 74, c: '#60f0ff', r: 30 }, { x: 84, y: 44, c: '#60e8ff', r: 12 }, { x: 236, y: 44, c: '#60e8ff', r: 12 }], fx: ['dust', 'sparkles'] };
    },

    // v58：天樞中樞（y5）——四周的齒輪都朝這裡轉，正中央的巨核不見了，只剩一座空著的圓台（萬機天樞站在上面）
    y5(g, R) {
      // 1. 深邃幽暗的青銅深淵背景
      P.ditherGrad(g, 0, 148, ['#07070c', '#100e14', '#1a1410', '#261b12']);
      // 深處背景極巨暗鐵齒輪剪影（製造層層疊疊的機巢深淵感）
      P.gear(g, 28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1 });
      P.gear(g, 292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35 });
      P.gear(g, 100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2 });
      P.gear(g, 224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45 });
      // 垂直懸吊鎖鏈與深淵立柱
      for (const cx of [74, 114, 206, 246]) P.chain(g, cx, 0, 146, '#4c4034');
      // 2. 兩側靈能銅導管（管壁滲出幽藍能量線）
      P.pipe(g, 18, 0, 18, 148, 7, '#5a442c', { jointStep: 26 });
      P.pipe(g, 302, 0, 302, 148, 7, '#5a442c', { jointStep: 26 });
      for (let y = 10; y < 142; y += 14) {
        g.fillStyle = '#48f0ff'; g.fillRect(17, y, 2, 6); g.fillRect(301, y, 2, 6);
      }
      // 橫向天橋與齒輪架
      P.pipe(g, 0, 56, 108, 56, 5, '#6c502e', { jointStep: 30 });
      P.pipe(g, 212, 56, 320, 56, 5, '#6c502e', { jointStep: 30 });
      // 3. 左右中景精密嚙合齒輪群
      P.gear(g, 52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18 });
      P.gear(g, 84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4 });
      P.gear(g, 34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1 });
      P.gear(g, 268, 74, 24, '#4a3820', { teeth: 16, spokes: 6, rot: 0.32, shadow: false });
      P.gear(g, 236, 44, 13, '#56422a', { teeth: 10, spokes: 4, rot: 0.08, shadow: false });
      P.gear(g, 286, 118, 16, '#3e2e1c', { teeth: 12, holes: 'holes', rot: 0.42, shadow: false });
      // 4. 中央：拆空的核心座，只剩一圈銅框和斷掉的導管
      P.gear(g, 132, 70, 34, '#3a2c1c', { teeth: 20, toothLen: 4, spokes: 0, rot: 0.06, shadow: false, rivets: false });
      BGX.disc(g, 132, 70, 24, '#120e10');
      P.pxRing(g, 132, 70, 26, 9, 0.18, '#4a3c24');
      // 5. 黑曜石與青銅鑲嵌天樞祭台地板
      P.ditherGrad(g, 144, 180, ['#201a16', '#161212', '#0e0c10']);
      g.fillStyle = '#9e783c'; g.fillRect(0, 144, 320, 2);
      g.fillStyle = '#48341c'; g.fillRect(0, 146, 320, 2);
      // 地面發光靈能導軌
      for (const fy of [154, 168]) {
        g.fillStyle = '#2c2218'; g.fillRect(0, fy, 320, 2);
        for (let x = 14; x < 306; x += 28) { g.fillStyle = '#48e8f8'; g.fillRect(x, fy, 10, 1); }
      }
      for (let i = -3; i <= 3; i++) BGX.line(g, 160 + i * 28, 146, 160 + i * 56, 180, '#2c221a');
      // 空著的圓台：銅邊、石面，邊上一圈靈紋
      P.ditherGlow(g, 248, 150, 50, '#38d8ff', 0.32);
      for (let y = 145; y <= 162; y++) {
        const top = y <= 155, t = top ? (y - 150) / 5 : 1, hw = Math.round(52 * Math.sqrt(Math.max(0, 1 - Math.min(1, t * t))));
        const hw2 = top ? hw : Math.round(52 - (y - 155) * 0.6);
        if (hw2 <= 0) continue;
        g.fillStyle = top ? (y < 150 ? '#6a5236' : '#584430') : '#241a12'; g.fillRect(248 - hw2, y, hw2 * 2, 1);
        g.fillStyle = top ? '#d8b060' : '#3a2a1a'; g.fillRect(248 - hw2, y, 2, 1); g.fillRect(248 + hw2 - 2, y, 2, 1);
      }
      g.fillStyle = '#e8c070'; g.fillRect(200, 155, 96, 1);
      g.fillStyle = '#9e783c'; g.fillRect(202, 158, 92, 1);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = Math.round(248 + Math.cos(a) * 38), y = Math.round(150 + Math.sin(a) * 3.4); g.fillStyle = '#7af4ff'; g.fillRect(x - 1, y, 3, 1); }
      g.fillStyle = '#48e8f8'; for (let x = 206; x < 292; x += 6) g.fillRect(x, 160, 2, 1);
      return { L: [{ x: 248, y: 150, c: '#60f0ff', r: 26 }, { x: 84, y: 44, c: '#60e8ff', r: 12 }], fx: ['dust', 'sparkles'] };
    },
  });

  // ---------- 5. 客棧窗外山水、山水字畫、暖燈光暈精修（低耗能每幀安全）----------
  function drawMiniLandscapeWindow(g, wx, wy, ww, wh, opts) {
    const { min = 600, season = 0, weather, xian } = opts;
    const night = min > 18 * 60 || min < 6 * 60;
    const dusk = !night && (min > 16 * 60 + 30 || min < 7 * 60);
    // 天色漸層（像素分層）
    const skyCols = weather === 'rain' ? ['#5a6c82', '#7a8ea4']
      : weather === 'snow' ? ['#96a4bc', '#c4d0e0']
        : night ? ['#101836', '#24345c']
          : dusk ? ['#3e3a68', '#d87e68']
            : ['#5894cc', '#a8d4ec'];
    const midY = wy + (wh >> 1);
    g.fillStyle = skyCols[0]; g.fillRect(wx, wy, ww, wh >> 1);
    g.fillStyle = skyCols[1]; g.fillRect(wx, midY, ww, wh - (wh >> 1));
    // 像素抖動交界 2px
    g.fillStyle = skyCols[0];
    for (let x = wx; x < wx + ww; x += 2) g.fillRect(x, midY, 1, 1);
    // 日月星辰
    if (weather === 'rain') {
      g.fillStyle = '#c8d8e8';
      const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
      for (let i = 0; i < 6; i++) g.fillRect(wx + ((i * 5 + Math.floor(t * 10)) % ww), wy + ((i * 7 + Math.floor(t * 16)) % Math.max(2, wh - 2)), 1, 2);
    } else if (weather === 'snow') {
      g.fillStyle = '#ffffff';
      const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
      for (let i = 0; i < 7; i++) g.fillRect(wx + ((i * 4 + Math.floor(t * 2)) % ww), wy + ((i * 6 + Math.floor(t * 4)) % Math.max(2, wh - 1)), 1, 1);
    } else if (night) {
      // v102：一排窗戶看出去是同一片天，月亮只在其中一扇（opts.body），星星每扇位置不同
      if (opts.body !== false) { g.fillStyle = '#faf4d0'; g.fillRect(wx + ww - 8, wy + 2, 3, 3); }
      const sx = (wx * 7) % 9;
      g.fillStyle = '#d4e2ff'; g.fillRect(wx + 3 + sx, wy + 3, 1, 1); g.fillRect(wx + 12 + (sx >> 1), wy + 2 + (sx & 1), 1, 1);
    } else if (dusk && opts.body !== false) {
      // v102：太陽只有一個：傍晚落在西邊（最右邊那扇），清早在東邊（最左邊那扇），貼近山頭
      const sunX = min >= 12 * 60 ? wx + ww - 9 : wx + 5;
      g.fillStyle = '#ffd890'; g.fillRect(sunX - 1, wy + wh - Math.round(wh * 0.5) - 1, 5, 4);
      g.fillStyle = '#ffe8a8'; g.fillRect(sunX, wy + wh - Math.round(wh * 0.5) - 2, 3, 6);
    }
    // 窗外青綠遠山剪影（兩層仙俠小峰）
    const mFar = night ? '#1c2c4c' : dusk ? '#6a4a6e' : season === 3 ? '#b0c0d4' : '#6c98a8';
    const mNear = night ? '#142632' : dusk ? '#423048' : season === 0 ? '#5c946e' : season === 2 ? '#8e6c44' : season === 3 ? '#8c9eb4' : '#3c7450';
    for (let dx = 0; dx < ww; dx++) {
      const X = wx + dx;   // v102：用畫面上的位置算山形，幾扇窗看出去是同一排山
      const h1 = Math.max(2, Math.round(wh * 0.28 + Math.sin(X * 0.28 + 1) * (wh * 0.16)));
      const h2 = Math.max(1, Math.round(wh * 0.18 + Math.cos(X * 0.36 + 2) * (wh * 0.1)));
      g.fillStyle = mFar; g.fillRect(wx + dx, wy + wh - h1, 1, h1);
      g.fillStyle = mNear; g.fillRect(wx + dx, wy + wh - h2, 1, h2);
    }
    // 飄浮雲嵐
    const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
    const dx = Math.floor(t * 1.5) % ww;
    g.fillStyle = night ? 'rgba(180,200,236,0.38)' : 'rgba(255,250,242,0.72)';
    const cy = wy + wh - Math.max(3, Math.round(wh * 0.28));
    for (let i = 0; i < (xian ? 3 : 2); i++) {
      const cx = wx + ((i * 13 + dx) % ww);
      g.fillRect(cx, cy + (i & 1), Math.min(8, wx + ww - cx), 1);
    }
    // 窗欞重繪（木框十字格＋玻璃反光）
    g.fillStyle = '#3a2418';
    g.fillRect(wx + (ww >> 1) - 1, wy, 2, wh);
    g.fillRect(wx, wy + (wh >> 1), ww, 2);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(wx, wy, (ww >> 1) - 1, 1); g.fillRect(wx + (ww >> 1) + 1, wy, ww - (ww >> 1) - 1, 1);
  }

  function drawMiniScroll(g, x, y, w, h) {
    // 精緻水墨山水掛軸（軸頭、宣紙底、遠山松樹、朱印）
    g.fillStyle = '#3a2214'; g.fillRect(x - 1, y, w + 2, 2); g.fillRect(x - 1, y + h - 2, w + 2, 2);
    g.fillStyle = '#c8a050'; g.fillRect(x - 2, y, 1, 2); g.fillRect(x + w + 1, y, 1, 2);
    g.fillRect(x - 2, y + h - 2, 1, 2); g.fillRect(x + w + 1, y + h - 2, 1, 2);
    g.fillStyle = '#f2e8d0'; g.fillRect(x + 1, y + 2, w - 2, h - 4);
    // 畫中山水遠峰與雲霧
    const bot = y + h - 3;
    for (let dx = 1; dx < w - 1; dx++) {
      const mh = Math.max(2, Math.round((h - 6) * 0.42 + Math.sin(dx * 0.55) * 3));
      const nh = Math.max(1, Math.round((h - 6) * 0.22 + Math.cos(dx * 0.7) * 2));
      g.fillStyle = '#8aa49c'; g.fillRect(x + dx, bot - mh, 1, mh);
      g.fillStyle = '#48685e'; g.fillRect(x + dx, bot - nh, 1, nh);
    }
    // 落款紅印
    g.fillStyle = '#c83428'; g.fillRect(x + w - 4, y + 4, 2, 2);
  }

  function polishInnFloor(g, opts, isUpstairs) {
    const lv = opts.level || 1, min = opts.min || 600, decor = opts.decor || {};
    const twoF = lv >= 4, night = min > 18 * 60 || min < 6 * 60, dusk = min > 16 * 60 + 30 || min < 7 * 60;
    // 1. 升級窗景為仙俠山水小窗
    // v102：太陽、月亮只畫在其中一扇窗：月亮在最左邊那扇；太陽傍晚在最右邊、清早在最左邊
    const one = (L, i) => { const last = L.length - 1; return night ? i === 0 : min >= 12 * 60 ? i === last : i === 0; };
    if (isUpstairs) {
      [92, 168, 244].forEach((wx, i, L) => drawMiniLandscapeWindow(g, wx, 8, 32, 22, Object.assign({}, opts, { xian: lv >= 6, body: one(L, i) })));
      if (decor.painting) drawMiniScroll(g, 132, 6, 22, 28);
    } else if (!twoF) {
      [96, 160].forEach((wx, i, L) => drawMiniLandscapeWindow(g, wx, 8, 28, 20, Object.assign({}, opts, { body: one(L, i) })));
      if (decor.painting) drawMiniScroll(g, 60, 6, 18, 26);
    } else {
      [94, 158].forEach((wx, i, L) => drawMiniLandscapeWindow(g, wx, 2, 28, 12, Object.assign({}, opts, { body: one(L, i) })));
      if (decor.painting) drawMiniScroll(g, 134, 1, 18, 14);
    }
    // 2. 牆根環境光遮蔽陰影（讓空間更有立體層次）
    g.fillStyle = 'rgba(26,12,4,0.18)'; g.fillRect(0, 40, 320, 3);
    g.fillStyle = 'rgba(26,12,4,0.09)'; g.fillRect(0, 43, 320, 3);
    // 3. 黃昏／入夜的溫暖燭火燈暈（像素暖光感）
    if (night || dusk) {
      const xs = isUpstairs ? [70, 178, 262] : [68, 146, 214];
      const warmCol = (lv >= 6 && isUpstairs) ? 'rgba(150,240,220,' : 'rgba(255,188,88,';
      for (const lx of xs) {
        g.fillStyle = warmCol + (night ? '0.09)' : '0.05)');
        g.fillRect(lx - 18, 42, 37, 26);
        g.fillStyle = warmCol + (night ? '0.08)' : '0.04)');
        g.fillRect(lx - 11, 46, 23, 18);
      }
      // 廚房灶火暖光
      if (!isUpstairs && opts.stoveFire && typeof SCENE !== 'undefined' && SCENE.stoves) {
        for (let i = 0; i < 3; i++) {
          if (!opts.stoveFire[i] || !SCENE.stoves[i]) continue;
          const s = SCENE.stoves[i];
          g.fillStyle = 'rgba(255,140,40,0.12)';
          g.fillRect(s.x - 10, s.y + 4, 22, 12);
        }
      }
    }
  }

  if (typeof drawInnBackground === 'function') {
    const baseInn = drawInnBackground;
    drawInnBackground = function (g, opts) {
      const out = baseInn.apply(this, arguments);
      try { polishInnFloor(g, opts || {}, false); } catch (e) { }
      return out;
    };
  }
  if (typeof drawInnUpstairs === 'function') {
    const baseUp = drawInnUpstairs;
    drawInnUpstairs = function (g, opts) {
      const out = baseUp.apply(this, arguments);
      try { polishInnFloor(g, opts || {}, true); } catch (e) { }
      return out;
    };
  }

  // 清空先前快取（若有）讓新版背景生效
  if (typeof Explore !== 'undefined' && Explore.bg) Explore.bg = {};
  globalThis.PXBG43 = P;
})();
