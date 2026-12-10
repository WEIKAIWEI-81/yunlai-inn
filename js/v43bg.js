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
  };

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
  }
  if (typeof LGX !== 'undefined') {
    LGX.sword = function (g, x, y, h, c) { P.sword(g, x, y, h, c, ((x * 7) % 5) - 2); };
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
      for (let y = 140; y < 174; y++) {
        const w = Math.max(20, 224 - Math.abs(y - 157) * 5);
        g.fillStyle = P.mix('#8ac0ec', '#4a7ab4', (y - 140) / 34);
        g.fillRect(160 - (w >> 1), y, w, 1);
        g.fillStyle = '#f2eef8'; g.fillRect(160 - (w >> 1) - 2, y, 2, 1); g.fillRect(160 + (w >> 1), y, 2, 1);
        if (y % 4 === 0) { g.fillStyle = '#d4eeff'; g.fillRect(160 - Math.round(w * 0.25), y, Math.round(w * 0.5), 1); }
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

    // 血月亂葬崗：血月妖雲、墨紅險峰、枯木寒鴉、殘塚白骨
    g4(g, R) {
      P.ditherGrad(g, 0, 122, ['#140406', '#2c0a0c', '#4a1416', '#661e1c']);
      P.moon(g, 232, 34, 15, '#e04c3a', '#ff6444', '#380e10');
      P.cloud(g, 128, 36, 70, 11, '#7c2824', '#501818', '#2c0c0e');
      P.peaks(g, R, 118, 28, '#280e10', { lit: '#481a1c', dark: '#160608', mist: '#863028', mistH: 14, mistA: 0.36, count: 5 });
      P.ground(g, 120, '#2a1e18', '#3c2c22', R, 150);
      for (let i = 0; i < 8; i++) {
        const x = 18 + i * 40 + R() * 14, y = 132 + R() * 34, w = 14 + R() * 12, h = 6 + R() * 6;
        for (let dy = 0; dy < h; dy++) BGX.r(g, x - w * Math.sqrt(1 - (dy / h) ** 2), y - dy, 2 * w * Math.sqrt(1 - (dy / h) ** 2), 1, dy < 1 ? '#1e140e' : '#3a2a1e');
      }
      BGX.deadTree(g, R, 38, 132, 78, '#140a0a');
      BGX.deadTree(g, R, 288, 136, 70, '#140a0a');
      BGX.crow(g, 52, 70); BGX.crow(g, 30, 82); BGX.crow(g, 284, 84);
      for (let i = 0; i < 8; i++) BGX.bones(g, R, 16 + R() * 288, 142 + R() * 32);
      for (let i = 0; i < 5; i++) BGX.skull(g, 24 + R() * 272, 142 + R() * 32);
      BGX.coffin(g, 180, 156, '#3e2218', true);
      return { L: [{ x: 232, y: 34, c: '#ff5a3a', r: 20 }], fx: ['fogRed'] };
    },

    // 後山礦坑・採石場：暮色山峰、層岩削壁、木造吊架、燈火石場
    q1(g, R) {
      P.ditherGrad(g, 0, 102, ['#1c142e', '#382644', '#5c3c52', '#82565c']);
      P.stars(g, R, 28, 48, '#e8d8f0');
      P.peaks(g, R, 98, 36, '#36283a', { lit: '#564054', dark: '#221828', mist: '#98767c', mistH: 12, mistA: 0.34, count: 5, trees: true });
      // 削鑿採石崖壁（有切面、鑿痕、頂部受光）
      for (let i = 0; i < 6; i++) {
        const x = i * 56, h = Math.round(28 + R() * 26);
        g.fillStyle = '#7e746c'; g.fillRect(x, 128 - h, 55, h);
        g.fillStyle = '#a49a90'; g.fillRect(x, 128 - h, 55, 3);
        g.fillStyle = '#5c544c'; g.fillRect(x + 52, 128 - h, 4, h);
        for (let y = 128 - h + 8; y < 126; y += 9) {
          g.fillStyle = '#686058'; g.fillRect(x + 2, y, 48, 1);
        }
      }
      P.ground(g, 128, '#5a5048', '#6e6258', R, 190);
      P.rock(g, 108, 156, 28, 16, '#928880');
      P.rock(g, 128, 160, 18, 10, '#827870');
      P.rock(g, 282, 158, 32, 18, '#928880');
      P.rock(g, 302, 164, 16, 9, '#766c64');
      BGX.crane(g, 180, 132);
      P.lantern(g, 176, 88, '#e8a434', true);
      return { L: [{ x: 176, y: 88, c: '#ffc060', r: 12 }], fx: ['dust'] };
    },

    // 後山礦坑・晶洞：紫藍靈光透射、層岩洞頂鐘乳、璀璨多面晶簇與微光水面
    q4(g, R) {
      P.ditherGrad(g, 0, 144, ['#0e081c', '#1c1234', '#2e1c4c', '#3c245e']);
      // 洞頂層岩與鐘乳石
      for (let x = 0; x < 320; x += 9 + Math.floor(R() * 12)) {
        BGX.stal(g, x, 0, 10 + Math.round(R() * 26), 5 + Math.round(R() * 7), '#221436', true);
      }
      // 抖動透射靈光束
      g.save(); g.fillStyle = '#c8a4ff';
      for (const sx of [46, 134, 224]) {
        for (let y = 0; y < 142; y++) {
          const cx = sx + y * 0.25, row = BAYER4[y & 3];
          g.globalAlpha = 0.11 * (1 - y / 170);
          for (let dx = -10; dx <= 10; dx++) {
            const px = Math.round(cx + dx);
            if (px >= 0 && px < 320 && (1 - Math.abs(dx) / 11) * 7 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      P.peaks(g, R, 140, 26, '#1a102e', { lit: '#322052', dark: '#0e081c', count: 5 });
      P.ground(g, 140, '#221636', '#34224e', R, 120);
      const L = [];
      for (const [c, x] of [['#9e5cf4', 30], ['#44cce8', 74], ['#c474f4', 124], ['#52e4f4', 198], ['#a464ff', 248], ['#44d4e4', 298]]) {
        const by = 140 + Math.round(R() * 8);
        P.crystal(g, x, by, 28 + Math.round(R() * 26), 9 + Math.round(R() * 4), c);
        P.crystal(g, x - 9, by + 2, 16 + Math.round(R() * 10), 6, P.shade(c, -0.18));
        P.crystal(g, x + 9, by + 2, 18 + Math.round(R() * 10), 6, P.shade(c, 0.14));
        L.push({ x, y: by - 20, c, r: 12 });
      }
      for (let i = 0; i < 10; i++) P.crystal(g, 10 + R() * 300, 162 + R() * 14, 6 + R() * 7, 4, i % 2 ? '#9e5cf4' : '#44cce8');
      return { L, fx: ['lights', 'sparkles'] };
    },

    // 後山礦坑・地火熔淵：赤黑玄武岩峰、熾熱熔岩河與裂紋黑岩岸
    q5(g, R) {
      P.ditherGrad(g, 0, 124, ['#120304', '#2c0806', '#56160a', '#8c2c10']);
      // 遠處火山玄武岩尖峰
      P.peaks(g, R, 120, 46, '#260b08', { lit: '#642412', dark: '#120404', mist: '#d85820', mistH: 14, mistA: 0.36, sharp: 1.6, count: 6 });
      // 熔岩長河
      BGX.lava(g, R, 120, 138);
      P.ditherGlow(g, 80, 128, 30, '#ff8a34', 0.36);
      P.ditherGlow(g, 160, 128, 34, '#ffa440', 0.4);
      P.ditherGlow(g, 240, 128, 30, '#ff8a34', 0.36);
      P.ground(g, 138, '#26120e', '#381c14', R, 140);
      // 地面熔岩裂縫
      for (let i = 0; i < 8; i++) {
        const fx = 16 + R() * 280, fy = 144 + R() * 30;
        g.fillStyle = '#e85218'; g.fillRect(fx, fy, 10 + R() * 14, 1);
        g.fillStyle = '#ffc850'; g.fillRect(fx + 2, fy, 4 + R() * 6, 1);
      }
      P.rock(g, 150, 152, 32, 13, '#22100c');
      P.rock(g, 298, 162, 36, 15, '#22100c');
      P.rock(g, 18, 154, 24, 11, '#22100c');
      return { L: [{ x: 80, y: 128, c: '#ff8030', r: 18 }, { x: 160, y: 128, c: '#ffa040', r: 20 }, { x: 240, y: 128, c: '#ff8030', r: 18 }], fx: ['lights', 'embers'] };
    },

    // 虎牢古關・殘垣古道：赤月關山、斷壁城牆、破舊旌旗、荒原枯骨
    h1(g, R) {
      P.ditherGrad(g, 0, 122, ['#160508', '#340e12', '#5c1e1a', '#823424']);
      P.moon(g, 244, 32, 12, '#f47856', '#ff9068', '#421614');
      P.cloud(g, 40, 34, 68, 11, '#8c3c2c', '#5c221c', '#341010');
      P.peaks(g, R, 122, 42, '#2c1214', { lit: '#562620', dark: '#18080a', mist: '#96422c', mistH: 14, mistA: 0.34, count: 5 });
      LGX.wall(g, R, 124, '#442c26');
      P.ground(g, 124, '#3c2c1c', '#4e3a26', R, 160);
      for (const x of [50, 140, 210, 290]) BGX.banner(g, x, 100 + Math.round(R() * 16), 10, 30, '#841c14');
      BGX.bones(g, R, 90, 160); BGX.bones(g, R, 250, 170); BGX.skull(g, 180, 166);
      P.frameRocks(g, '#1c100c', '#4a2e22');
      return { L: [{ x: 244, y: 32, c: '#ff8050', r: 16 }], fx: ['dust', 'fogRed'] };
    },

    // 虎牢古關・關樓：赤霞雄關險峰、古磚城樓飛簷、旌旗火炬
    h3(g, R) {
      P.ditherGrad(g, 0, 120, ['#10060a', '#280e12', '#4a1c1c', '#6e2c22']);
      P.stars(g, R, 30, 48, '#ffdcc8');
      P.moon(g, 58, 28, 11, '#f4e8ce', '#ffcaa0', '#381416');
      P.peaks(g, R, 118, 40, '#2a1216', { lit: '#4e2222', dark: '#18080c', mist: '#8a4032', mistH: 14, mistA: 0.34, count: 5 });
      // 城牆磚石
      g.fillStyle = '#4a3a36'; g.fillRect(36, 70, 248, 70);
      for (let y = 76; y < 140; y += 8) {
        g.fillStyle = '#322422'; g.fillRect(36, y, 248, 1);
        for (let x = 36 + ((y / 8) % 2) * 10; x < 284; x += 20) g.fillRect(x, y, 1, 8);
      }
      // 城門洞
      g.fillStyle = '#140c0c'; g.fillRect(130, 96, 60, 44);
      BGX.disc(g, 160, 96, 30, '#140c0c');
      // 城樓飛簷
      g.fillStyle = '#6c2a1e'; g.fillRect(62, 42, 196, 28);
      for (let x = 70; x < 252; x += 26) { g.fillStyle = '#8c3828'; g.fillRect(x, 42, 3, 28); }
      for (let k = 0; k < 9; k++) {
        const cw = 232 - k * 6;
        g.fillStyle = k === 8 ? '#d8aa4a' : k < 2 ? '#241210' : '#40201a';
        g.fillRect(160 - (cw >> 1), 42 - k, cw, 1);
      }
      for (const s of [-1, 1]) { g.fillStyle = '#40201a'; g.fillRect(160 + s * 116 - (s > 0 ? 1 : 3), 38, 5, 3); }
      g.fillStyle = '#24140e'; g.fillRect(136, 48, 48, 14);
      g.fillStyle = '#e0c070'; g.fillRect(138, 50, 44, 10);
      g.fillStyle = '#3a1a12'; for (let i = 0; i < 3; i++) g.fillRect(144 + i * 13, 52, 7, 6);
      P.ground(g, 140, '#2a2020', '#3c2e2c', R, 120, 'stone');
      BGX.torch(g, 110, 120); BGX.torch(g, 210, 120);
      BGX.banner(g, 70, 74, 12, 40, '#8e1e14'); BGX.banner(g, 250, 74, 12, 40, '#8e1e14');
      return { L: [{ x: 110, y: 116, c: '#ff9040', r: 14, flame: true }, { x: 210, y: 116, c: '#ff9040', r: 14, flame: true }], fx: ['embers'] };
    },

    // 歸墟海眼・沉船墓場：深海天光水柱、遠處礁峰、古木沉船殘骸、幽藍鬼燈
    gx1(g, R) {
      P.ditherGrad(g, 0, 134, ['#02101a', '#062432', '#0c3c4a', '#16525e']);
      // 深海穿透水面的微光柱
      g.save(); g.fillStyle = '#68d4dc';
      for (const sx of [54, 156, 258]) {
        for (let y = 0; y < 134; y++) {
          const cx = sx + y * 0.16, row = BAYER4[y & 3];
          g.globalAlpha = 0.11 * (1 - y / 150);
          for (let dx = -12; dx <= 12; dx++) {
            const px = Math.round(cx + dx);
            if (px >= 0 && px < 320 && (1 - Math.abs(dx) / 13) * 7 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      P.peaks(g, R, 132, 32, '#082834', { lit: '#164654', dark: '#041620', mist: '#28727c', mistH: 14, mistA: 0.34, count: 4 });
      AGX.hull(g, 20, 104, 90, 30, '#3e2c1c', 0.08); AGX.mast(g, 70, 104, 70, '#4e3c2a');
      AGX.hull(g, 200, 96, 110, 36, '#4c3422', -0.06); AGX.mast(g, 240, 98, 80, '#5e4632'); AGX.mast(g, 285, 100, 56, '#5e4632');
      P.ground(g, 132, '#163638', '#244c4c', R, 140);
      for (let i = 0; i < 6; i++) AGX.coral(g, R, 18 + R() * 284, 146 + R() * 28, 8 + R() * 10, i % 2 ? '#349a8c' : '#c86878');
      for (let i = 0; i < 4; i++) BGX.bones(g, R, 30 + R() * 260, 150 + R() * 20);
      P.lantern(g, 92, 96, '#40e0c0', true); P.lantern(g, 228, 92, '#40e0c0', true);
      return { L: [{ x: 92, y: 96, c: '#60f0d0', r: 12 }, { x: 228, y: 92, c: '#60f0d0', r: 12 }], fx: ['drips', 'wispsBlue'] };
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

    // 鏡淵・鏡中鎮：上下鏡像倒影仙鎮、流銀水際、幽紫星霧
    jy2(g, R) {
      P.ditherGrad(g, 0, 90, ['#140c28', '#2a1c4c', '#4a3670', '#6a528e']);
      P.stars(g, R, 36, 56, '#e0d0ff');
      g.save(); g.translate(0, 90); g.scale(1, -1);
      P.peaks(g, R, 86, 22, '#2e224a', { lit: '#483670', dark: '#1c1432', count: 4 });
      P.houses(g, R, 64, '#362652', '#ff98b8');
      g.restore();
      // 流銀鏡界線
      P.mistBand(g, 80, 90, '#d8c8f8', 0.38, true);
      g.fillStyle = '#f0e6ff'; g.fillRect(0, 89, 320, 2);
      P.ditherGrad(g, 91, 180, ['#5a4480', '#382658', '#201438', '#100820']);
      P.peaks(g, R, 146, 22, '#22183a', { lit: '#382a5c', dark: '#140e24', count: 4 });
      P.houses(g, R, 150, '#2a1e42', '#ff98b8');
      // 中央鏡像客棧小樓
      g.fillStyle = '#5a3a2c'; g.fillRect(136, 112, 48, 38);
      for (let k = 0; k < 7; k++) { g.fillStyle = k < 2 ? '#261816' : '#3e2620'; g.fillRect(128 + k * 2, 112 - k, 64 - k * 4, 1); }
      g.fillStyle = '#241610'; g.fillRect(150, 124, 20, 26);
      g.fillStyle = '#e0c478'; g.fillRect(146, 114, 28, 7);
      P.lantern(g, 134, 120, '#e04274', true);
      P.lantern(g, 186, 120, '#e04274', true);
      return { L: [{ x: 134, y: 120, c: '#ff80a8', r: 14 }, { x: 186, y: 120, c: '#ff80a8', r: 14 }], fx: ['fogPurple', 'sparkles'] };
    },

    // 碎裂迴廊・朱門長廊：紫宵星廊、兩排朱漆宮門與燒焦焦門、石板倒影
    jl1(g, R) {
      P.ditherGrad(g, 0, 142, ['#080616', '#16102e', '#281c46', '#3c2a5a']);
      P.stars(g, R, 46, 56, '#d4c4ff');
      P.peaks(g, R, 138, 22, '#18122e', { lit: '#302452', dark: '#0e0a1e', mist: '#644c88', mistH: 10, mistA: 0.3, count: 4 });
      for (let i = 0; i < 6; i++) {
        const x = 18 + i * 52, h = 76 + (i % 2) * 8, burnt = i === 3;
        g.fillStyle = burnt ? '#160e0c' : '#4a161a'; g.fillRect(x - 2, 140 - h - 2, 34, h + 2);
        g.fillStyle = burnt ? '#241812' : '#782628'; g.fillRect(x + 2, 140 - h + 2, 26, h - 2);
        g.fillStyle = burnt ? '#0a0604' : '#320e10'; g.fillRect(x + 14, 140 - h + 2, 2, h - 2);
        // 門頂飛簷小瓦
        g.fillStyle = burnt ? '#1a1210' : '#2e1818'; g.fillRect(x - 5, 140 - h - 4, 40, 3);
        if (!burnt) { g.fillStyle = '#e0b44e'; g.fillRect(x - 4, 140 - h - 4, 38, 1); }
        if (burnt) {
          P.ditherGlow(g, x + 15, 140 - h / 2, 16, '#ff5c20', 0.34);
          for (let k = 0; k < 16; k++) BGX.r(g, x + 3 + R() * 24, 140 - h + 6 + R() * (h - 10), 2, 1, R() < 0.5 ? '#ff6420' : '#5e2c12');
        } else {
          g.fillStyle = '#e8be50'; g.fillRect(x + 9, 140 - (h >> 1), 2, 2); g.fillRect(x + 19, 140 - (h >> 1), 2, 2);
          P.lantern(g, x + 15, 140 - h - 8, '#ffb040', true);
        }
      }
      P.ground(g, 140, '#1c162c', '#2e2444', R, 110, 'stone');
      return { L: [{ x: 33, y: 54, c: '#ffb040', r: 12 }, { x: 189, y: 100, c: '#ff5020', r: 14 }, { x: 293, y: 54, c: '#ffb040', r: 12 }], fx: ['sparkles', 'dust'] };
    },

    // 沙漏之心：星穹雲霧、古韻雕門、璀璨輪迴沙漏與星砂
    jl5(g, R) {
      P.ditherGrad(g, 0, 152, ['#04030c', '#0e0a20', '#1c1438', '#2a1e4c']);
      P.milkyWay(g, R, 10, 146, 310, 18, 24, '#5a4898', '#f0e4ff');
      P.stars(g, R, 120, 148, '#e8e0ff', '#ffe8a8');
      P.peaks(g, R, 148, 22, '#181030', { lit: '#302258', dark: '#0c081a', mist: '#6e5ca4', mistH: 10, mistA: 0.3, count: 5 });
      P.ditherGlow(g, 160, 94, 72, '#ffe492', 0.44);
      P.ditherGlow(g, 160, 94, 42, '#fff8d4', 0.48);
      // 飛簷古門框
      g.fillStyle = '#4e3422'; g.fillRect(118, 30, 84, 120);
      g.fillStyle = '#7c5636'; g.fillRect(118, 30, 6, 120); g.fillRect(196, 30, 6, 120);
      g.fillStyle = '#e8be58'; g.fillRect(124, 34, 72, 2);
      for (let k = 0; k < 7; k++) { g.fillStyle = k === 6 ? '#e8be58' : '#3a2416'; g.fillRect(108 + k * 2, 30 - k, 104 - k * 4, 1); }
      // 門內柔光漸層
      const innerCols = ['#fffdf4', '#fff6d4', '#ffebb0', '#f8dc92'];
      for (let y = 36; y < 150; y++) {
        g.fillStyle = innerCols[Math.min(3, Math.floor((y - 36) / 29))];
        g.fillRect(126, y, 68, 1);
      }
      // 輪迴沙漏
      g.fillStyle = '#7a5220'; g.fillRect(140, 46, 40, 4); g.fillRect(140, 138, 40, 4);
      g.fillStyle = '#f0cc6c'; g.fillRect(141, 46, 38, 1); g.fillRect(141, 138, 38, 1);
      g.fillStyle = '#9a7034'; g.fillRect(143, 50, 2, 88); g.fillRect(175, 50, 2, 88);
      for (let y = 50; y < 94; y++) {
        const hw = Math.max(1, Math.round((94 - y) * 0.34));
        g.fillStyle = y > 68 ? '#eea82c' : '#e4eef8';
        g.fillRect(160 - hw, y, hw * 2, 1);
        g.fillStyle = '#fff6d4'; g.fillRect(160 - hw + 1, y, 1, 1);
        g.fillStyle = '#7a5220'; g.fillRect(160 - hw - 1, y, 1, 1); g.fillRect(160 + hw, y, 1, 1);
      }
      g.fillStyle = '#f8d050'; g.fillRect(159, 94, 2, 44);
      for (let y = 94; y < 138; y++) {
        const hw = Math.max(1, Math.round((y - 94) * 0.34));
        g.fillStyle = y > 114 ? '#eea82c' : '#e4eef8';
        g.fillRect(160 - hw, y, hw * 2, 1);
        g.fillStyle = '#7a5220'; g.fillRect(160 - hw - 1, y, 1, 1); g.fillRect(160 + hw, y, 1, 1);
      }
      P.ground(g, 150, '#120c1c', '#221832', R, 70);
      for (let i = 0; i < 44; i++) {
        g.fillStyle = i % 2 ? '#ffe078' : '#d89c38';
        g.fillRect(Math.round(108 + R() * 104), Math.round(150 + R() * 26), 2, 1);
      }
      return { L: [{ x: 160, y: 94, c: '#fff0a8', r: 28 }], fx: ['sparkles', 'dust'] };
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
      g.fillStyle = '#faf4d0'; g.fillRect(wx + ww - 8, wy + 2, 3, 3);
      g.fillStyle = '#d4e2ff'; g.fillRect(wx + 4, wy + 3, 1, 1); g.fillRect(wx + 12, wy + 2, 1, 1);
    } else if (dusk) {
      g.fillStyle = '#ffe8a8'; g.fillRect(wx + ww - 8, wy + 3, 3, 2);
    }
    // 窗外青綠遠山剪影（兩層仙俠小峰）
    const mFar = night ? '#1c2c4c' : dusk ? '#6a4a6e' : season === 3 ? '#b0c0d4' : '#6c98a8';
    const mNear = night ? '#142632' : dusk ? '#423048' : season === 0 ? '#5c946e' : season === 2 ? '#8e6c44' : season === 3 ? '#8c9eb4' : '#3c7450';
    for (let dx = 0; dx < ww; dx++) {
      const h1 = Math.max(2, Math.round(wh * 0.28 + Math.sin(dx * 0.28 + 1) * (wh * 0.16)));
      const h2 = Math.max(1, Math.round(wh * 0.18 + Math.cos(dx * 0.36 + 2) * (wh * 0.1)));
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
    if (isUpstairs) {
      for (const wx of [92, 168, 244]) drawMiniLandscapeWindow(g, wx, 8, 32, 22, Object.assign({}, opts, { xian: lv >= 6 }));
      if (decor.painting) drawMiniScroll(g, 132, 6, 22, 28);
    } else if (!twoF) {
      for (const wx of [96, 160]) drawMiniLandscapeWindow(g, wx, 8, 28, 20, opts);
      if (decor.painting) drawMiniScroll(g, 60, 6, 18, 26);
    } else {
      for (const wx of [94, 158]) drawMiniLandscapeWindow(g, wx, 2, 28, 12, opts);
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
